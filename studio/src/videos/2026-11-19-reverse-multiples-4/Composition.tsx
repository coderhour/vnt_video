import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Stage } from '../../lib/grid';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import SEGS from './segs.json';

export const SLUG = '2026-11-19-reverse-multiples-4';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const GT = 'rgba(12, 194, 129, 0.34)';
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const RED = C.red;
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;

// ---------- timing from the WAVs: voiced segments per line (segs.json), phrase position by character share ----------
const SG = SEGS as unknown as Record<string, [number, number][]>;
const clean = (t: string) => t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').toLowerCase();
/** Scene-relative frame where `phrase` starts being spoken in line i (estimate, slightly late on purpose). */
const wf = (s: Scene, i: number, phrase: string, off = 4) => {
  const t = clean(s.lines[i].text);
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  const segs = SG[`${s.id}:${i}`];
  const V = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let target = (k / t.length) * V;
  for (const [a, b] of segs) {
    if (target <= b - a) return s.lines[i].from + a + target + off;
    target -= b - a;
  }
  return s.lines[i].from + segs[segs.length - 1][1];
};
/** Start of the k-th voiced segment of line i (use after a <short pause>). */
const segStart = (s: Scene, i: number, k: number, off = 3) => s.lines[i].from + SG[`${s.id}:${i}`][k][0] + off;
/** Frame just after the last voiced sound of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const segs = SG[`${s.id}:${i}`];
  return s.lines[i].from + segs[segs.length - 1][1] + 2;
};


// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 62, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A row built piece by piece: each part appears at its own frame. */
const Build: React.FC<{ x: number; y: number; parts: [string, number][]; end?: number; size?: number; gap?: number; color?: string }> = ({ x, y, parts, end = INF, size = 64, gap = 22, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f >= end || f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([tex, st], i) => (
        <div key={i} style={{ opacity: ease(f, st, 8), transform: `translateY(${(1 - ease(f, st, 10)) * 14}px)` }}>
          <Tex tex={tex} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; rot?: number; pulse?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, rot = 0, pulse, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const bump = pulse === undefined ? 0 : Math.max(0, Math.sin(((f - pulse) / 26) * Math.PI)) * (f >= pulse && f < pulse + 26 ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg) scale(${1 + 0.28 * bump})`, whiteSpace: w ? 'normal' : 'nowrap', textAlign: center ? 'center' : 'left', lineHeight: 1.25, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 48, color = C.ink, border, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '20px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.28, color, border: border ? `5px solid ${border}` : 'none', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CheckMark: React.FC<{ x: number; y: number; start: number; color?: string; size?: number }> = ({ x, y, start, color = C.green, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

// ---------- extra building blocks ----------
const bumpAt = (f: number, p: number) => (f >= p && f < p + 26 ? Math.max(0, Math.sin(((f - p) / 26) * Math.PI)) : 0);
const GREY = '#8a91a0';
const XMark: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 70 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

const Panel: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; bg?: string; border?: string; op?: number; children?: React.ReactNode }> = ({ x, y, w, h, start, end = INF, bg = C.card, border, op = 1, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, border: border ? `5px solid ${border}` : 'none', opacity: op * ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

// digit tiles: ends green, middle(s) purple; flip = the end tiles swap over/under the middle
const slotX = (cx: number, n: number, size: number, gap: number, i: number) => cx + (i - (n - 1) / 2) * (size + gap);
type FlipP = { cx: number; cy: number; labels: string[]; start: number; flipAt?: number; dur?: number; end?: number; size?: number; gap?: number; dx?: number; flag?: { i: number; at: number }; pulse?: { i: number; at: number } };
const Flip: React.FC<FlipP> = ({ cx, cy, labels, start, flipAt, dur = 28, end = INF, size = 120, gap = 24, dx, flag, pulse }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const n = labels.length;
  const op = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const e = flipAt === undefined ? 0 : ease(f, flipAt, dur);
  const X = (i: number) => slotX(cx, n, size, gap, i);
  const col = (i: number) => (i === 0 || i === n - 1 ? GRN : VIO);
  const arc = (i: number) => {
    const d = n - 1 - 2 * i;
    return -Math.sign(d) * Math.sin(Math.PI * e) * size * (0.4 + 0.2 * Math.abs(d));
  };
  const tile = (i: number, x: number, y: number, key: string, o: number, clone: boolean) => {
    const bad = clone && flag !== undefined && flag.i === i && f >= flag.at;
    const shake = bad && f < flag.at + 26 ? Math.sin((f - flag.at) * 1.5) * 12 * (1 - (f - flag.at) / 26) : 0;
    const bump = pulse && pulse.i === i ? bumpAt(f, pulse.at) : 0;
    const up = n - 1 - 2 * i > 0 && e > 0 && e < 1;
    return (
      <div key={key} style={{ position: 'absolute', left: x - size / 2 + shake, top: y - size / 2, width: size, height: size, borderRadius: size * 0.2, background: bad ? RED : col(i), color: '#fff', fontSize: size * 0.62, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 22px rgba(30,40,80,0.18)', opacity: o, zIndex: up ? 5 : 1, transform: `scale(${(clone ? 1 : pop(f, start + i * 3)) * (1 + 0.22 * bump)})` }}>
        {labels[i]}
      </div>
    );
  };
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: op, pointerEvents: 'none' }}>
      {labels.map((_, i) =>
        dx === undefined ? tile(i, X(i) + (X(n - 1 - i) - X(i)) * e, cy + arc(i), `o${i}`, 1, true) : tile(i, X(i), cy, `o${i}`, 1, false),
      )}
      {dx !== undefined && flipAt !== undefined && f >= flipAt &&
        labels.map((_, i) => tile(i, X(i) + (X(n - 1 - i) + dx - X(i)) * e, cy + arc(i), `c${i}`, ease(f, flipAt, 4), true))}
    </div>
  );
};

/** Bracket under tiles `from..to` of a set centred at cx, with a label. */
const Br: React.FC<{ cx: number; cy: number; n: number; from: number; to: number; size?: number; gap?: number; start: number; end?: number; label: string; glow?: number; labelColor?: string }> = ({ cx, cy, n, from, to, size = 120, gap = 24, start, end = INF, label, glow, labelColor }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const x1 = slotX(cx, n, size, gap, from) - size / 2;
  const w = slotX(cx, n, size, gap, to) + size / 2 - x1;
  const g = glow !== undefined && f >= glow;
  const b = glow !== undefined ? bumpAt(f, glow) : 0;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: x1, top: cy + size / 2 + 14, width: w, opacity: o }}>
      <svg width={w} height={34} style={{ display: 'block' }}>
        <path d={`M4 0 V24 H${w - 4} V0`} stroke={g ? GRN : GREY} strokeWidth={g ? 9 : 6} fill="none" strokeLinecap="round" />
      </svg>
      <div style={{ textAlign: 'center', fontSize: 54, fontWeight: 900, color: labelColor ?? (g ? GRN : C.ink), transform: `scale(${1 + 0.2 * b})`, whiteSpace: 'nowrap' }}>{label}</div>
    </div>
  );
};

// ---------- ending table ----------
const ENDS = [['04', '08'], ['12', '16'], ['24', '28'], ['32', '36'], ['44', '48'], ['52', '56'], ['64', '68'], ['72', '76'], ['84', '88'], ['92', '96']];
const TCOL = [130, 700];
const TY0 = 270;
const TRH = 104;
const tpos = (t: number) => ({ x: TCOL[t < 5 ? 0 : 1], y: TY0 + (t % 5) * TRH });
const TRow: React.FC<{ t: number; x: number; y: number; s?: number; cellAt: number; chipAt?: [number, number]; end?: number; op?: number; tag?: number; bump?: [number, number]; cell?: string }> = ({ t, x, y, s = 1, cellAt, chipAt, end = INF, op = 1, tag, bump = [-1, -1], cell = VIO }) => {
  const f = useCurrentFrame();
  if (f < cellAt || f >= end) return null;
  const ca = chipAt ?? [cellAt, cellAt];
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 0', display: 'flex', alignItems: 'center', gap: 16, opacity: op * ease(f, cellAt, 8) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap' }}>
      <div style={{ width: 84, height: 84, borderRadius: 22, background: cell, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{t}</div>
      {[0, 1].map((k) => (
        <div key={k} style={{ height: 84, boxSizing: 'border-box', padding: '0 22px', borderRadius: 24, background: '#fff', border: `5px solid ${GRN}`, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', opacity: f >= ca[k] ? ease(f, ca[k], 6) : 0, transform: `scale(${f >= ca[k] ? pop(f, ca[k]) * (1 + 0.18 * bumpAt(f, bump[k])) : 0})` }}>
          {ENDS[t][k]}
        </div>
      ))}
      {tag !== undefined && <div style={{ fontSize: 56, fontWeight: 900, color: VIO, opacity: ease(f, tag, 8) }}>×2</div>}
    </div>
  );
};

// ---------- prompt card and choices ----------
const CH = ['16', '20', '32', '40', '45'];
const QCard: React.FC<{ w?: number; size?: number; m?: number[] }> = ({ w = 1500, size = 54, m = [INF, INF, INF, INF] }) => (
  <Card x={100} y={170} w={w} start={0} size={size} color={C.ink}>
    <span style={{ fontWeight: 600 }}>
      For how many three-digit numbers whose <Mark on={m[0]}>last digit is not 0</Mark> are <Mark on={m[1]}>both</Mark> the number and the number with its digits <Mark on={m[2]}>reversed</Mark> <Mark on={m[3]}>multiples of 4</Mark>?
    </span>
  </Card>
);
const ChoiceRow: React.FC<{ x: number; y: number; lit?: number[]; win?: number; winAt?: number; size?: number; gap?: number; start?: number }> = ({ x, y, lit = [], win, winAt = INF, size = 60, gap = 20, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 12) }}>
      {CH.map((c, i) => {
        const b = lit[i] !== undefined ? bumpAt(f, lit[i]) : 0;
        const w = win === i && f >= winAt;
        return (
          <div key={i} style={{ background: w ? C.green : C.card, color: w ? '#fff' : C.ink, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: w ? '0 8px 26px rgba(33,196,93,0.45)' : '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${b > 0 ? C.primary : 'transparent'}`, transform: `scale(${1 + 0.14 * b + (w ? 0.08 : 0)})` }}>
            <span style={{ color: w ? '#fff' : C.muted, fontSize: size * 0.68, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Small digit chip (dial / middle digits). */
const Dig: React.FC<{ x: number; y: number; d: string; start: number; end?: number; color?: string; lit?: number; dim?: boolean; struck?: boolean; size?: number }> = ({ x, y, d, start, end = INF, color = GRN, lit, dim, struck, size = 76 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const on = lit !== undefined && f >= lit;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', borderRadius: 20, background: on ? color : '#fff', color: on ? '#fff' : dim ? GREY : C.ink, border: `4px solid ${on ? color : dim ? '#cfd5e3' : '#cfd5e3'}`, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * (dim ? 0.55 : 1), transform: `scale(${pop(f, start) * (1 + 0.2 * (lit !== undefined ? bumpAt(f, lit) : 0))})` }}>
      {d}
      {struck && <div style={{ position: 'absolute', left: -4, right: -4, top: size / 2 - 5, height: 8, borderRadius: 4, background: RED }} />}
    </div>
  );
};

const TrapPill: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end = INF }) => (
  <Chip x={120} y={175} start={start} end={end} color={RED} size={60}>
    <span style={{ opacity: 0.85 }}>Choice {letter}</span> {val}
  </Chip>
);

const T3 = (s: string) => s;

const Win: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  return f >= a && f < b ? <>{children}</> : null;
};
const mk = (scene: Scene) => ({
  w: (i: number, p: string, o = 0) => wf(scene, i, p, o),
  e: (i: number) => at(scene, i + 1),
});

// ---------- Intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const xs = w(0, 'trap');
  const p = ease(f, xs, 12);
  return (
    <>
      <Flip cx={960} cy={560} labels={['?', '?', '?']} start={0} flipAt={w(0, 'the reversed')} size={190} gap={34} />
      <Chip x={960} y={210} center start={w(0, 'twenty')} color={RED} soft size={110}>20?</Chip>
      <svg style={{ position: 'absolute', left: 960 - 230, top: 175, opacity: f >= xs ? 1 : 0 }} width={460} height={230} viewBox="0 0 460 230">
        <path d="M60 130 L400 108" stroke={RED} strokeWidth={14} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - p)} />
      </svg>
    </>
  );
};

// ---------- Question ----------
const Question: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  const m = [w(0, 'last digit', 0), w(1, 'both', 0), w(1, 'reverse', 0), w(1, 'multiples', 0)];
  return (
    <>
      <QCard m={m} />
      <ChoiceRow x={100} y={520} lit={['sixteen', 'twenty', 'thirty-two', 'forty,', 'forty-five'].map((p) => w(2, p, 0))} />
    </>
  );
};

// ---------- Asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const { w, e } = mk(scene);
  const flip2 = w(2, 'it flips');
  return (
    <>
      <Flip cx={520} cy={300} labels={['4', '1', '2']} start={0} flipAt={w(0, 'flips to')} dx={880} end={e(1)} />
      <Eq x={520} y={430} center start={w(1, 'four hundred twelve')} end={e(1)} tex={T`412 = 4 \times 103`} size={72} />
      <Win a={w(1, 'one hundred three', 20)} b={e(1)}><CheckMark x={485} y={560} start={w(1, 'one hundred three', 20)} /></Win>
      <Eq x={1400} y={430} center start={w(1, 'two hundred fourteen')} end={e(1)} tex={T`214 \div 4\ \text{leaves}\ 2`} size={64} />
      <Win a={w(1, 'so it fails')} b={e(1)}><XMark x={1365} y={560} start={w(1, 'so it fails')} /></Win>
      <Label x={960} y={680} start={w(1, 'so it fails')} end={e(1)} size={64} color={RED} weight={900}>412 doesn't count</Label>

      <Flip cx={520} cy={300} labels={['4', '8', '0']} start={w(2, 'try')} flipAt={flip2} dx={880} flag={{ i: 2, at: flip2 + 24 }} />
      <Label x={1400} y={480} start={flip2 + 24} size={58} color={RED} weight={900}>not a three-digit number</Label>
    </>
  );
};

// ---------- Pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1200} size={50} />
    <ChoiceRow x={100} y={560} size={56} gap={16} />
    <Countdown scene={scene} seconds={5} x={1560} y={450} tick={TICK} />
  </>
);

// ---------- Solution 1: test ----------
const Sol1Test: SceneComponent = ({ scene }) => {
  const { w, e } = mk(scene);
  const bx = (k: number) => 960 + (k - 1) * 150 - 55;
  const bs = (k: number) => ({ position: 'absolute' as const, left: bx(k), top: 520, width: 110, height: 110, borderRadius: 24, boxSizing: 'border-box' as const });
  return (
    <>
      <Card x={480} y={190} w={960} start={w(0, 'a quick test')} end={e(1)} size={66}><div style={{ textAlign: 'center' }}>A quick test for 4</div></Card>
      <Eq x={960} y={330} center start={w(1, 'one hundred')} end={e(1)} tex={T`100 = 4 \times 25`} size={90} />
      <Box3 start={w(1, 'the hundreds')} end={e(1)} bx={bx} bs={bs} lit={w(1, 'only the last')} />
      <Label x={1110} y={660} start={w(1, 'only the last')} end={e(1)} size={56} color={GRN} weight={900}>last 2 digits</Label>

      <Flip cx={520} cy={290} labels={['a', 'b', 'c']} start={w(2, 'call the digits')} flipAt={w(2, 'the reverse ends')} dx={880} pulse={{ i: 1, at: w(3, 'the middle digit') }} />
      <Br cx={520} cy={290} n={3} from={1} to={2} start={w(2, 'ends in b, c')} label="b c" glow={w(3, 'both endings')} />
      <Br cx={1400} cy={290} n={3} from={1} to={2} start={w(2, 'ends in b, a')} label="b a" glow={w(3, 'both endings')} />
      <Label x={960} y={600} start={w(3, 'the middle digit')} size={70} color={VIO} weight={900}>b is in both!</Label>
    </>
  );
};
const Box3: React.FC<{ start: number; end: number; bx: (k: number) => number; bs: (k: number) => React.CSSProperties; lit: number }> = ({ start, end, bs, lit }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const on = f >= lit;
  return (
    <div style={{ opacity: o }}>
      <div style={{ ...bs(0), background: '#e3e6ee', border: '5px solid #cfd5e3' }} />
      <div style={{ ...bs(1), background: on ? 'rgba(12,194,129,0.22)' : '#fff', border: `5px solid ${on ? GRN : '#cfd5e3'}` }} />
      <div style={{ ...bs(2), background: on ? 'rgba(12,194,129,0.22)' : '#fff', border: `5px solid ${on ? GRN : '#cfd5e3'}` }} />
    </div>
  );
};

// ---------- Solution 1: the list ----------
const Sol1List: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w } = mk(scene);
  const base = w(3, 'keep going');
  const f92 = w(3, 'ninety-two');
  const step = (f92 - base) / 6;
  const chipAt = (t: number): [number, number] => {
    if (t === 0) return [w(2, 'four and eight'), w(2, 'and eight')];
    if (t === 1) return [w(2, 'twelve'), w(2, 'sixteen')];
    if (t === 2) return [w(2, 'twenty-four'), w(2, 'twenty-eight')];
    if (t === 9) return [f92, w(3, 'and ninety-six')];
    const s = base + (t - 3) * step;
    return [s, s + 5];
  };
  const tagAt = w(3, 'exactly two');
  return (
    <>
      <Label x={TCOL[0]} y={185} center={false} start={4} size={46} color={VIO} weight={900}>tens digit → endings</Label>
      <Label x={TCOL[1]} y={185} center={false} start={4} size={46} color={VIO} weight={900}>tens digit → endings</Label>
      {ENDS.map((_, t) => {
        const p = tpos(t);
        return <TRow key={t} t={t} x={p.x} y={p.y} cellAt={8 + t * 4} chipAt={chipAt(t)} tag={tagAt + t * 2} />;
      })}
      <Chip x={1330} y={270} start={w(1, 'zero at the end')} color={GREY} soft size={56}>_0</Chip>
      <Chip x={1480} y={270} start={w(1, 'like sixty')} color={GREY} soft size={56}>60</Chip>
      <Chip x={1630} y={270} start={w(1, 'and eighty')} color={GREY} soft size={56}>80</Chip>
      <Strike x={1470} y={313} w={112} start={w(1, 'like sixty', 14)} />
      <Strike x={1620} y={313} w={112} start={w(1, 'and eighty', 14)} />
      <Label x={1575} y={400} start={w(1, 'no end digit')} size={50} color={RED} weight={900} w={520}>no zero at the end</Label>
    </>
  );
};

// ---------- Solution 1: count ----------
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w, e } = mk(scene);
  const T0 = w(0, 'picks one row', 0);
  const lift = ease(f, T0, 22);
  const p5 = tpos(5);
  const rx = p5.x + (150 - p5.x) * lift, ry = p5.y + (210 - p5.y) * lift, rs = 1 + 0.12 * lift;
  const fade = 1 - ease(f, T0, 14);
  const t40 = segStart(scene, 5, 0);
  const arrow = (x1: number, y1: number, x2: number, y2: number, at: number) => {
    const p = ease(f, at, 16);
    return (
      <path d={`M${x1} ${y1} C ${x1} ${y1 + 110}, ${x2} ${y2 - 120}, ${x2} ${y2}`} stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - p)} />
    );
  };
  const tc = w(1, 'the last digit c'), ta = w(1, 'the first digit a');
  return (
    <>
      {ENDS.map((_, t) => {
        if (t === 5) return null;
        const p = tpos(t);
        return <TRow key={t} t={t} x={p.x} y={p.y} cellAt={0} op={fade} />;
      })}
      <TRow t={5} x={rx} y={ry} s={rs} cellAt={0} bump={[w(2, 'fifty-two'), w(2, 'fifty-six')]} />
      <Label x={620} y={225} center={false} start={w(0, 'ten rows')} size={64} color={VIO} weight={900}>10 rows</Label>

      <Flip cx={760} cy={520} labels={['a', 'b', 'c']} start={tc - 6} end={e(1)} />
      <Stage>{f >= tc && f < e(1) && <path d="M150 308 L150 322 L550 322 L550 308" stroke={GRN} strokeWidth={6} fill="none" strokeLinecap="round" />}{f >= tc && f < e(1) && arrow(350, 330, 904, 450, tc)}{f >= ta && f < e(1) && arrow(350, 330, 616, 450, ta)}</Stage>
      <Label x={904} y={620} start={w(1, 'two choices')} end={e(1)} size={56} color={GRN} weight={900}>2 choices</Label>
      <Label x={616} y={620} start={w(1, 'same row: two', 12)} end={e(1)} size={56} color={GRN} weight={900}>2 choices</Label>

      <Flip cx={760} cy={520} labels={['2', '5', '6']} start={w(2, 'so two hundred fifty-six')} flipAt={w(2, 'its reverse')} end={e(2)} />
      <Br cx={760} cy={520} n={3} from={1} to={2} start={w(2, 'so two hundred fifty-six')} end={w(2, 'its reverse')} label="56" />
      <Br cx={760} cy={520} n={3} from={1} to={2} start={w(2, 'its reverse', 22)} end={e(2)} label="52" />
      <Win a={w(2, 'works')} b={w(2, 'its reverse')}><CheckMark x={1040} y={500} start={w(2, 'works')} /></Win>
      <Win a={w(2, 'six hundred fifty-two')} b={e(2)}><CheckMark x={1040} y={500} start={w(2, 'six hundred fifty-two')} /></Win>

      <Build x={470} y={450} size={112} gap={22} parts={[[T`10`, w(3, 'ten rows')], [T`\times 2`, w(3, 'times two,')], [T`\times 2`, w(3, 'times two.')], [T`=`, w(3, 'times two.', 14)], [T`\textcolor{#21c45d}{40}`, t40]]} />
      <ChoiceRow x={120} y={730} start={w(4, 'the answer')} win={3} winAt={segStart(scene, 5, 1)} size={56} gap={16} />
      <Confetti x={1640} y={540} start={t40 - 6} seed={11} />
      <Badge x={1640} y={540} value="40" start={t40 + 2} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- Solution 2 ----------
const EV = [0, 2, 4, 6, 8];
const OD = [1, 3, 5, 7, 9];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w, e } = mk(scene);
  const tL = w(0, 'split');
  const g = ease(f, tL, 30);
  const gpos = (t: number) => {
    const k = Math.floor(t / 2);
    return { x: (t % 2 === 0 ? 220 : 1060), y: 300 + k * 100 };
  };
  const tEnd = at(scene, 1);
  const cx = (k: number, x0: number) => x0 + k * 165;
  return (
    <>
      <Panel x={110} y={175} w={730} h={640} start={tL} end={tEnd} bg="rgba(60,131,246,0.09)" />
      <Panel x={950} y={175} w={730} h={640} start={tL} end={tEnd} bg="rgba(245,159,10,0.11)" />
      <Label x={475} y={195} start={tL} end={tEnd} size={56} color={BLU} weight={900}>even middle</Label>
      <Label x={1315} y={195} start={tL} end={tEnd} size={56} color={AMB} weight={900}>odd middle</Label>
      {ENDS.map((_, t) => {
        const a = tpos(t);
        const gp = gpos(t);
        return <TRow key={t} t={t} x={a.x + (gp.x - a.x) * g} y={a.y + (gp.y - a.y) * g} cellAt={0} end={tEnd + 8} />;
      })}

      {/* even panel */}
      <Panel x={80} y={165} w={880} h={650} start={tEnd} bg="rgba(60,131,246,0.08)" />
      <Label x={520} y={180} start={w(1, 'even middle')} size={56} color={BLU} weight={900}>even middle</Label>
      {[0, 20, 40, 60, 80].map((v, k) => (
        <Chip key={v} x={cx(k, 120)} y={265} start={w(1, 'the tens part') + k * 5} color={BLU} soft={v !== 40 || f < w(1, 'forty')} size={54}>{v}</Chip>
      ))}
      <Win a={w(1, 'already a multiple')} b={INF}>
        <CheckMark x={120} y={365} start={w(1, 'already a multiple')} size={60} />
      </Win>
      <Label x={200} y={365} center={false} start={w(1, 'already a multiple')} size={50} color={GRN} weight={900}>multiple of 4</Label>
      <Eq x={120} y={430} start={w(1, 'forty is four')} tex={T`40 = 4 \times 10`} size={80} />
      {range(10).map((d) => (
        <Dig key={d} x={110 + d * 84} y={565} d={String(d)} start={w(2, 'the last digit') + d * 2} dim={d === 0 && f >= w(2, "zero isn't")} struck={d === 0 && f >= w(2, "zero isn't")} lit={d === 4 ? w(2, 'four or') : d === 8 ? w(2, 'or eight') : undefined} />
      ))}
      <Label x={110} y={655} center={false} start={w(2, "zero isn't")} size={52} color={RED} weight={900}>0: not allowed</Label>

      {/* odd panel */}
      <Panel x={990} y={165} w={850} h={650} start={w(3, 'odd middle')} bg="rgba(245,159,10,0.10)" />
      <Label x={1415} y={180} start={w(3, 'odd middle')} size={56} color={AMB} weight={900}>odd middle</Label>
      {[10, 30, 50, 70, 90].map((v, k) => (
        <Chip key={v} x={cx(k, 1020)} y={265} start={w(3, 'the tens part') + k * 5} color={AMB} soft={v !== 30 || f < w(3, 'like thirty')} size={54}>{v}</Chip>
      ))}
      {[8, 28, 48, 68, 88].map((v, k) => (
        <Eq key={v} x={cx(k, 1020) + 55} y={355} center start={w(3, 'two more') + k * 5} tex={T`${v}\!+\!2`} size={44} color={C.ink} />
      ))}
      <Eq x={1020} y={430} start={w(3, 'thirty is twenty-eight')} tex={T`30 = 28 + 2`} size={80} />
      {range(9).map((d) => (
        <Dig key={d} x={1015 + d * 90} y={565} d={String(d + 1)} start={w(4, 'the last digit') + d * 2} lit={d === 1 ? w(4, 'two or six') : d === 5 ? w(4, 'or six') : undefined} />
      ))}
      <Eq x={1020} y={655} start={w(4, 'two plus two is four')} tex={T`2 + 2 = 4`} size={60} />
      <Eq x={1020} y={725} start={w(4, 'six plus two')} tex={T`6 + 2 = 8`} size={60} />
    </>
  );
};

// ---------- Solution 2: count ----------
const Sol2Count: SceneComponent = ({ scene }) => {
  const { w, e } = mk(scene);
  const t3 = at(scene, 3);
  return (
    <>
      <Flip cx={560} cy={290} labels={['c', 'b', 'a']} start={0} end={e(0)} />
      <Br cx={560} cy={290} n={3} from={1} to={2} start={w(0, 'the reverse ends')} end={e(0)} label="b a" glow={w(0, 'same rule')} />
      <Card x={1000} y={210} w={830} start={w(0, 'same rule')} end={e(0)} size={56} border={GRN}>
        even b → 4 or 8<br />odd b → 2 or 6
      </Card>

      <Build x={160} y={250} size={96} end={t3} color={BLU} parts={[[T`5`, w(1, 'five even')], [T`\times 2`, w(1, 'times two, times')], [T`\times 2`, w(1, 'times two, make')], [T`= 20`, w(1, 'make twenty')]]} />
      <Label x={940} y={270} center={false} start={w(1, 'zero to eight')} end={t3} size={54} color={BLU} weight={900}>even middles 0 to 8</Label>
      <Build x={160} y={410} size={96} end={t3} color={AMB} parts={[[T`5`, w(2, 'five odd')], [T`\times 2`, w(2, 'one to nine')], [T`\times 2`, w(2, 'one to nine', 14)], [T`= 20`, w(2, 'make twenty')]]} />
      <Label x={940} y={430} center={false} start={w(2, 'one to nine')} end={t3} size={54} color={AMB} weight={900}>odd middles 1 to 9</Label>
      <Build x={320} y={600} size={110} end={t3} parts={[[T`20`, w(2, 'twenty plus')], [T`+ 20`, w(2, 'plus twenty')], [T`\textcolor{#21c45d}{= 40}`, w(2, 'is forty')]]} />

      <Panel x={170} y={290} w={700} start={t3} bg={C.card} border={BLU}><div style={{ padding: '36px 20px', textAlign: 'center', fontSize: 66, fontWeight: 900 }}>Make a list</div></Panel>
      <Panel x={1050} y={290} w={700} start={t3} bg={C.card} border={VIO}><div style={{ padding: '36px 20px', textAlign: 'center', fontSize: 66, fontWeight: 900 }}>Odd or even middle</div></Panel>
      <Label x={960} y={520} start={w(3, 'when digits')} size={62} color={C.ink} weight={900}>flipped digits → find a rule</Label>
    </>
  );
};

// ---------- Traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w, e } = mk(scene);
  const dx = (k: number) => 220 + k * 150;
  const rowStart = w(1, 'middle digit');
  const eq = (tex: string, x: number, y: number, st: number, end: number) => <Eq x={x} y={y} start={st} end={end} tex={tex} size={100} />;
  const unstrike = w(2, 'zero in the middle');
  return (
    <>
      {/* B 20 */}
      <TrapPill letter="B" val="20" start={w(0, 'choice b')} end={e(0)} />
      <Panel x={120} y={330} w={780} h={235} start={w(0, 'stopped')} end={e(0)} border={BLU}>
        <div style={{ padding: '14px 28px', fontSize: 50, fontWeight: 900, color: BLU }}>even middles</div>
        <div style={{ padding: '0 28px' }}><Tex tex={T`5 \times 2 \times 2 = 20`} size={84} /></div>
      </Panel>
      <Panel x={1020} y={330} w={780} h={235} start={w(0, 'odd middles')} end={e(0)} op={0.4}>
        <div style={{ padding: '14px 28px', fontSize: 50, fontWeight: 900, color: AMB }}>odd middles</div>
        <div style={{ padding: '0 28px', fontSize: 84, fontWeight: 900, color: GREY }}>?</div>
      </Panel>
      <Label x={1410} y={600} start={w(0, 'odd middles count')} end={e(0)} size={70} color={RED} weight={900}>count too!</Label>

      {/* A 16 */}
      <TrapPill letter="A" val="16" start={w(1, 'choice a')} end={e(2)} />
      {[0, 2, 4, 6, 8].map((d, k) => (
        <Chip key={d} x={dx(d)} y={335} start={rowStart + k * 4} end={e(2)} color={d === 0 && f < unstrike ? RED : GRN} soft size={56}>{d}</Chip>
      ))}
      <Strike x={dx(0) - 6} y={378} w={100} start={w(1, 'threw out zero', 10)} end={unstrike} />
      {eq(T`4 \times 4 = 16`, 300, 470, w(1, 'four middles'), e(1))}
      <Label x={960} y={620} start={w(1, 'four middles', 8)} end={e(1)} size={54} color={RED} weight={900}>4 middles × 4 end pairs</Label>
      <Flip cx={640} cy={560} labels={['4', '0', '4']} start={w(2, 'four hundred four')} end={e(2)} />
      <Eq x={900} y={510} start={w(2, 'four times one')} end={e(2)} tex={T`404 = 4 \times 101`} size={84} />
      <Win a={w(2, 'one hundred one')} b={e(2)}><CheckMark x={1620} y={520} start={w(2, 'one hundred one')} /></Win>

      {/* C 32 */}
      <TrapPill letter="C" val="32" start={w(3, 'choice c')} end={e(4)} />
      {[1, 2, 3, 4, 5, 6, 7, 8].map((d, k) => (
        <Chip key={d} x={dx(d)} y={395} start={w(3, 'middle digits as') + k * 5} end={e(4)} color={GRN} soft size={56}>{d}</Chip>
      ))}
      {[0, 9].map((d, k) => (
        <Chip key={d} x={dx(d)} y={395} start={w(4, 'zero and nine') + k * 14} end={e(4)} color={RED} soft size={56}>{d}</Chip>
      ))}
      <Label x={dx(0) + 43} y={300} start={w(4, 'zero and nine')} end={e(4)} size={50} color={RED} weight={900}>missed!</Label>
      <Label x={dx(9) + 43} y={300} start={w(4, 'and nine', 4)} end={e(4)} size={50} color={RED} weight={900}>missed!</Label>
      <Build x={500} y={525} size={100} end={e(4)} parts={[[T`8`, w(4, 'eight middles')], [T`\times 4`, w(4, 'times four')], [T`= 32`, w(4, 'thirty-two')]]} />
      <Label x={960} y={685} start={w(4, 'eight middles')} end={e(4)} size={54} color={RED} weight={900}>8 middles × 4 end pairs</Label>
      <Strike x={490} y={590} w={560} start={lineEnd(scene, 4)} end={e(4)} />

      {/* E 45 */}
      <TrapPill letter="E" val="45" start={w(5, 'choice e')} />
      <Flip cx={640} cy={470} labels={['a', 'b', 'a']} start={w(5, 'read the same')} end={e(5)} />
      <Label x={1000} y={445} center={false} start={w(5, 'read the same')} end={e(5)} size={62} color={C.ink} weight={900}>reads the same both ways</Label>
      <Eq x={380} y={440} start={w(6, 'nine matching end digits')} tex={T`9`} size={110} />
      <Eq x={500} y={440} start={w(6, 'times five')} tex={T`\times 5`} size={110} />
      <Eq x={700} y={440} start={w(6, 'forty-five')} tex={T`= 45`} size={110} />
      <Label x={408} y={600} start={w(6, 'nine matching end digits')} size={50} color={GRN} weight={900}>end digits 1 to 9</Label>
      <Label x={620} y={680} start={w(6, 'times five')} size={50} color={VIO} weight={900}>even middles</Label>
      <Chip x={1100} y={300} start={w(6, 'no test')} color={RED} soft size={56}>no test for 4</Chip>
      <Strike x={370} y={500} w={620} start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- Variant ----------
const VTiles: React.FC<{ start: number; q?: number }> = ({ start }) => (
  <>
    <Flip cx={700} cy={400} labels={['?', '?', '?', '?']} start={start} size={130} gap={26} />
  </>
);
const VCard: React.FC<{ start: number }> = ({ start }) => (
  <Card x={100} y={600} w={1200} start={start} size={46} color={C.ink}>
    <span style={{ fontWeight: 600 }}>
      How many <b>four-digit</b> numbers whose last digit is not 0 are both the number and the number with its digits reversed multiples of 4?
    </span>
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const { w } = mk(scene);
  return (
    <>
      <Card x={440} y={185} w={520} start={w(0, 'your turn')} size={64}><div style={{ textAlign: 'center' }}>Four digits!</div></Card>
      <VTiles start={w(0, 'your turn')} />
      <Label x={934} y={520} start={w(0, 'last digit')} size={56} color={RED} weight={900}>last digit ≠ 0</Label>
      <VCard start={w(1, 'how many')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={440} y={185} w={520} start={0} size={64}><div style={{ textAlign: 'center' }}>Four digits!</div></Card>
    <VTiles start={0} />
    <Label x={934} y={520} start={0} size={56} color={RED} weight={900}>last digit ≠ 0</Label>
    <VCard start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={450} tick={TICK} />
  </>
);

// ---------- Variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { w, e } = mk(scene);
  const t400 = segStart(scene, 4, 0);
  const G = 52;
  return (
    <>
      <Flip cx={520} cy={250} labels={['a', 'b', 'c', 'd']} start={0} flipAt={w(0, 'the reverse ends')} dx={880} size={110} gap={20} />
      <Br cx={520} cy={250} n={4} from={2} to={3} size={110} gap={20} start={w(0, 'ends in c')} label="c d" />
      <Br cx={1400} cy={250} n={4} from={2} to={3} size={110} gap={20} start={w(0, 'ends in b')} label="b a" />
      <Label x={960} y={450} start={w(1, 'no digit')} end={e(1)} size={64} color={RED} weight={900}>no shared digit!</Label>
      {range(10).map((c) => range(2).map((r) => {
        const st = w(1, 'any ending') + c * 3;
        return <Win key={`${c}-${r}`} a={st} b={e(1)}><div style={{ position: 'absolute', left: 250 + c * G, top: 580 + r * G, width: G - 8, height: G - 8, borderRadius: 12, background: GRN, opacity: ease(f, st, 8) * (1 - ease(f, e(1) - 7, 7)) }} /></Win>;
      }))}
      <Build x={900} y={555} size={90} end={e(1)} parts={[[T`10`, w(1, 'ten rows')], [T`\times 2`, w(1, 'times two')], [T`= 20`, w(1, 'twenty.')]]} />
      <Label x={1560} y={580} center={false} start={w(1, 'twenty.')} end={e(1)} size={54} color={GRN} weight={900}>endings</Label>

      <Build x={540} y={520} size={120} parts={[[T`20`, w(2, 'twenty endings')], [T`\times 20`, w(2, 'times twenty')], [T`=`, w(2, 'times twenty', 14)], [T`\textcolor{#21c45d}{400}`, t400]]} />
      <Label x={612} y={680} start={w(2, 'twenty endings')} size={52} color={GRN} weight={900}>c d</Label>
      <Label x={893} y={680} start={w(2, 'times twenty')} size={52} color={GRN} weight={900}>b a</Label>
      <Confetti x={1660} y={600} start={t400 - 6} seed={23} />
      <Badge x={1660} y={600} value="400" start={t400 + 2} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- Recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const { w, e } = mk(scene);
  const bx = (k: number) => 960 + (k - 1) * 150 - 55;
  const bs = (k: number) => ({ position: 'absolute' as const, left: bx(k), top: 470, width: 110, height: 110, borderRadius: 24, boxSizing: 'border-box' as const });
  return (
    <>
      <Card x={360} y={200} w={1200} start={w(0, 'the big idea')} end={e(0)} size={62}><div style={{ textAlign: 'center' }}>Multiple of 4? Look at the last 2 digits.</div></Card>
      <Box3 start={w(0, 'look only')} end={e(0)} bx={bx} bs={bs} lit={w(0, 'the last two')} />

      <Flip cx={520} cy={290} labels={['a', 'b', 'c']} start={w(1, 'flip a')} flipAt={w(1, 'flip a', 40)} dx={880} end={e(1)} pulse={{ i: 1, at: w(1, 'sits in both') }} />
      <Br cx={520} cy={290} n={3} from={1} to={2} start={w(1, 'flip a')} end={e(1)} label="b c" glow={w(1, 'sits in both')} />
      <Br cx={1400} cy={290} n={3} from={1} to={2} start={w(1, 'flip a', 40)} end={e(1)} label="b a" glow={w(1, 'sits in both')} />
      <Label x={960} y={600} start={w(1, 'so sort')} end={e(1)} size={70} color={VIO} weight={900}>sort by the middle digit</Label>

      <Label x={960} y={500} start={w(2, 'with no zero')} end={e(2)} size={56} color={RED} weight={900}>no zero at the ends</Label>
      <Card x={120} y={240} w={800} start={w(2, 'an even middle')} end={e(2)} size={58} border={BLU}><div style={{ textAlign: 'center' }}>even middle<br />→ ends 4 or 8</div></Card>
      <Card x={1000} y={240} w={800} start={w(2, 'an odd middle')} end={e(2)} size={58} border={AMB}><div style={{ textAlign: 'center' }}>odd middle<br />→ ends 2 or 6</div></Card>
      <SignOff start={at(scene, 3, 0.1)} text="Flip a few yourself!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-test': Sol1Test,
  'sol1-list': Sol1List,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: three "?" tiles flipped, both numbers tagged "multiple of 4". No digits, no answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (c: string, k: number) => (
    <div key={k} style={{ width: 150, height: 150, borderRadius: 32, background: c, color: '#fff', fontSize: 96, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 26px rgba(30,40,80,0.2)' }}>?</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Forwards', 'AND', <span key="b" style={{ fontSize: 86 }}>Backwards?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 560 }}>
        <div style={{ position: 'absolute', left: 60, top: 40, display: 'flex', gap: 30 }}>{[GRN, VIO, GRN].map(tile)}</div>
        <div style={{ position: 'absolute', left: 60, top: 350, display: 'flex', gap: 30 }}>{[GRN, VIO, GRN].map(tile)}</div>
        <svg width={640} height={560} viewBox="0 0 640 560" style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M135 215 C 135 300, 135 300, 135 345 M135 345 l-18 -26 M135 345 l18 -26" stroke={AMB} strokeWidth={0} fill="none" />
          <path d="M135 205 C 40 270, 40 290, 135 345" stroke={AMB} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M120 322 L138 348 L162 326" stroke={AMB} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M565 345 C 660 290, 660 270, 565 205" stroke={AMB} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M583 228 L563 203 L541 226" stroke={AMB} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div style={{ position: 'absolute', left: 60, top: 200, width: 540, textAlign: 'center', fontSize: 48, fontWeight: 900, color: GRN }}>multiple of 4</div>
        <div style={{ position: 'absolute', left: 60, top: 510, width: 540, textAlign: 'center', fontSize: 48, fontWeight: 900, color: GRN }}>multiple of 4</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
