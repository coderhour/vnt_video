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

export const SLUG = '2026-12-24-frog-first-reaches-thirty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // odd jumps (right)
const OK = C.green;
const VIO = C.violet; // even jumps (left)
const BLU = C.blue; // the target flag
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const MET = '#333333';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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
    const toks = tok(after);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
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

// ---------- text building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 62, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 20, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size * 0.92} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = INK, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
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
// ---------- the frog ----------
const FrogSvg: React.FC<{ x: number; y: number; size: number; flip?: boolean; s?: number }> = ({ x, y, size, flip = false, s = 1 }) => {
  const k = (size / 70) * s;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`}>
      <ellipse cx={-26} cy={-4} rx={12} ry={6} fill="#2fa84c" />
      <ellipse cx={26} cy={-4} rx={12} ry={6} fill="#2fa84c" />
      <ellipse cx={0} cy={-24} rx={33} ry={23} fill="#44c35f" stroke="#27903f" strokeWidth={3} />
      <ellipse cx={0} cy={-15} rx={20} ry={12} fill="#a5e6b3" />
      <circle cx={-15} cy={-45} r={12} fill="#fff" stroke="#27903f" strokeWidth={3} />
      <circle cx={15} cy={-45} r={12} fill="#fff" stroke="#27903f" strokeWidth={3} />
      <circle cx={-12} cy={-45} r={5.5} fill="#222" />
      <circle cx={18} cy={-45} r={5.5} fill="#222" />
      <path d="M -13 -28 Q 0 -17 13 -28" stroke="#1f6f33" strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ---------- the number line ----------
/** `far` = the target flag: at its own x behind a break mark (not to scale), or at its true spot when `scale` is set. */
type Cfg = { cx: number; y: number; ppu: number; lo: number; hi: number; hs?: number; far?: { v: number; x: number }; flags?: number[]; flagLeft?: boolean };
const X = (c: Cfg, v: number) => (c.far && v === c.far.v ? c.far.x : c.cx + v * c.ppu);
const AH = (c: Cfg, len: number) => Math.min(260, 90 * Math.sqrt(len)) * (c.hs ?? 1);
const pos = (n: number) => (n % 2 ? (n + 1) / 2 : -n / 2);
const mn = (v: number) => (v < 0 ? `−${-v}` : `${v}`);
const col = (n: number) => (n % 2 ? GRN : VIO);

type DotS = { v: number; t: number; c: string; end?: number; dimAt?: number; glow?: number; ring?: string };
type ArcS = { a: number; b: number; t: number; d?: number; c: string; end?: number; dimAt?: number };
type LabS = { v: number; t: number; text?: string; c?: string; end?: number; dx?: number };
/** d: 0 = the frog is simply shown there (many jumps later), no hop drawn. */
type Stop = { v: number; t: number; d?: number; len?: number };
type Steps = { a: number; b: number; t: number; c: string; end?: number };

const frogAt = (c: Cfg, stops: Stop[], f: number) => {
  let x = X(c, stops[0].v), yo = 0, dir = 1;
  for (let i = 1; i < stops.length; i++) {
    const s = stops[i], d = s.d ?? 14;
    if (f < s.t) break;
    const prev = stops[i - 1].v;
    dir = s.v >= prev ? 1 : -1;
    if (f >= s.t + d) { x = X(c, s.v); yo = 0; continue; }
    const e = (f - s.t) / d;
    x = X(c, prev) + (X(c, s.v) - X(c, prev)) * e;
    yo = AH(c, s.len ?? 1) * Math.sqrt(Math.max(0, 1 - (2 * e - 1) ** 2));
    break;
  }
  return { x, yo, dir };
};

const Flag: React.FC<{ x: number; y: number; text: string; s?: number; left?: boolean }> = ({ x, y, text, s = 1, left = false }) => {
  const w = text.length > 2 ? 124 : 96;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-4} y={-160} width={8} height={172} rx={4} fill={MET} />
      <rect x={left ? -w : 0} y={-160} width={w} height={66} rx={8} fill={BLU} />
      <text x={left ? -w / 2 : w / 2} y={-109} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff">{text}</text>
    </g>
  );
};

const Fig: React.FC<{
  c: Cfg; dots?: DotS[]; arcs?: ArcS[]; labs?: LabS[]; steps?: Steps[]; stops?: Stop[]; frogSize?: number; pulse?: number[]; flagPulse?: number[];
  start?: number; end?: number; children?: React.ReactNode;
}> = ({ c, dots = [], arcs = [], labs = [], steps = [], stops, frogSize = 70, pulse = [], flagPulse = [], start = -99, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start - 1) return null;
  const y = c.y, y2 = y - 12;
  const bump = (ts: number[]) => ts.reduce((m, p) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 26)))), 0);
  const fr = stops ? frogAt(c, stops, f) : null;
  const x0 = X(c, c.lo) - 40, x1 = X(c, c.hi) + 40;
  const right = c.far && c.far.x > c.cx;
  // break mark: two slashes in a gap of the line
  const gap = c.far ? (right ? [x1, x1 + 44] : [x0 - 44, x0]) : null;
  const fade = (e?: number) => (e !== undefined ? 1 - ease(f, e, 8) : 1);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <rect x={x0} y={y - 3} width={x1 - x0} height={6} rx={3} fill={MET} />
      {c.far && gap && (
        <>
          {right ? <rect x={gap[1]} y={y - 3} width={c.far.x + 60 - gap[1]} height={6} rx={3} fill={MET} /> : <rect x={c.far.x - 60} y={y - 3} width={gap[0] - c.far.x + 60} height={6} rx={3} fill={MET} />}
          {gap.map((g) => <line key={g} x1={g - 10} x2={g + 10} y1={y + 24} y2={y - 24} stroke={MET} strokeWidth={6} strokeLinecap="round" />)}
        </>
      )}
      {Array.from({ length: c.hi - c.lo + 1 }, (_, k) => <rect key={k} x={X(c, c.lo + k) - 2} y={y - 13} width={4} height={26} rx={2} fill={MET} />)}
      <text x={X(c, 0)} y={y + 62} textAnchor="middle" fontSize={48} fontWeight={900} fill={INK}>0</text>
      {c.far && <Flag x={c.far.x} y={y} text={mn(c.far.v)} s={1 + 0.18 * bump(flagPulse)} />}
      {(c.flags ?? []).map((v) => <Flag key={v} x={X(c, v)} y={y} text={mn(v)} left={c.flagLeft} s={1 + 0.18 * bump(flagPulse)} />)}
      {arcs.map((a, i) => {
        if (f < a.t || (a.end !== undefined && f >= a.end + 8)) return null;
        const p = ease(f, a.t, a.d ?? 14), xa = X(c, a.a), xb = X(c, a.b);
        return (
          <g key={i} opacity={0.9 * (1 - 0.8 * ease(f, a.dimAt ?? INF, 10)) * fade(a.end)}>
            <path d={`M ${xa} ${y2} A ${Math.abs(xb - xa) / 2} ${AH(c, Math.abs(a.b - a.a))} 0 0 ${xb > xa ? 1 : 0} ${xb} ${y2}`} fill="none" stroke={a.c} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
            {p > 0.985 && <polygon points={`${xb},${y - 15} ${xb - 11},${y - 36} ${xb + 11},${y - 36}`} fill={a.c} />}
          </g>
        );
      })}
      {dots.map((d, i) => {
        if (f < d.t || (d.end !== undefined && f >= d.end + 8)) return null;
        const r = 11 * Math.min(1.15, pop(f, d.t)), x = X(c, d.v);
        return (
          <g key={i} opacity={(1 - 0.8 * ease(f, d.dimAt ?? INF, 10)) * fade(d.end)}>
            {d.glow !== undefined && f >= d.glow && <circle cx={x} cy={y} r={r + 11} fill={d.c} opacity={0.35 * ease(f, d.glow, 8)} />}
            <circle cx={x} cy={y} r={r} fill={d.c} />
            {d.ring && <circle cx={x} cy={y} r={r + 11} fill="none" stroke={d.ring} strokeWidth={6} />}
          </g>
        );
      })}
      {steps.map((s, i) => {
        if (f < s.t || (s.end !== undefined && f >= s.end + 8)) return null;
        const dir = s.b > s.a ? 1 : -1, xa = X(c, s.a) + dir * 8, xb = xa + (X(c, s.b) - dir * 8 - xa) * ease(f, s.t, 10);
        return (
          <g key={i} opacity={fade(s.end)}>
            <line x1={xa} x2={xb - dir * 14} y1={y + 90} y2={y + 90} stroke={s.c} strokeWidth={8} strokeLinecap="round" />
            <polygon points={`${xb},${y + 90} ${xb - dir * 22},${y + 76} ${xb - dir * 22},${y + 104}`} fill={s.c} opacity={ease(f, s.t + 6, 4)} />
          </g>
        );
      })}
      {labs.map((l, i) => {
        if (f < l.t || (l.end !== undefined && f >= l.end + 8)) return null;
        return <text key={i} x={X(c, l.v) + (l.dx ?? 0)} y={y + 62} textAnchor="middle" fontSize={48} fontWeight={900} fill={l.c ?? INK} opacity={ease(f, l.t, 8) * fade(l.end)}>{l.text ?? mn(l.v)}</text>;
      })}
      {children}
      {fr && <FrogSvg x={fr.x} y={y - 14 - fr.yo} size={frogSize} flip={fr.dir < 0} s={1 + 0.3 * bump(pulse)} />}
    </svg>
  );
};

// Before the pause the flag is NOT to scale: verify.py reads the F_ lines below and checks that measuring them gives nothing.
const F_INTRO: Cfg = { cx: 520, y: 700, ppu: 100, lo: -3, hi: 4, far: { v: 30, x: 1680 } };
const F_Q: Cfg = { cx: 440, y: 745, ppu: 75, lo: -4, hi: 4, hs: 0.8, far: { v: 30, x: 1640 } };
const F_P: Cfg = { cx: 380, y: 755, ppu: 70, lo: -4, hi: 4, hs: 0.7, far: { v: 30, x: 1140 } };
const F_V: Cfg = { cx: 1420, y: 745, ppu: 75, lo: -4, hi: 4, far: { v: -24, x: 260 } };
const F_VP: Cfg = { cx: 1050, y: 755, ppu: 55, lo: -4, hi: 4, far: { v: -24, x: 260 } };
const C_T: Cfg = { cx: 1330, y: 725, ppu: 120, lo: -4, hi: 4 };
const C_FAR: Cfg = { cx: 1000, y: 725, ppu: 75, lo: -1, hi: 4, far: { v: 30, x: 1660 } };
const C_S2: Cfg = { cx: 540, y: 710, ppu: 110, lo: -4, hi: 4, far: { v: 30, x: 1660 } };
const C_TRAP: Cfg = { cx: 940, y: 730, ppu: 27, lo: -31, hi: 31, hs: 0.5, flags: [30], flagLeft: true };
const C_VA: Cfg = { cx: 960, y: 730, ppu: 33, lo: -25, hi: 25, flags: [-24] };
const C_RE: Cfg = { cx: 940, y: 640, ppu: 27, lo: -31, hi: 31, flags: [-24, 30] };

/** Arcs, dots, labels and frog stops for jumps 1..n, with arrival frames `land[k]`. */
const hops = (land: number[], d = 14) => ({
  arcs: land.map((t, i): ArcS => ({ a: pos(i), b: pos(i + 1), t: t - d, d, c: col(i + 1) })),
  dots: land.map((t, i): DotS => ({ v: pos(i + 1), t, c: col(i + 1) })),
  labs: land.map((t, i): LabS => ({ v: pos(i + 1), t, c: col(i + 1) })),
  stops: [{ v: 0, t: 0 }, ...land.map((t, i): Stop => ({ v: pos(i + 1), t: t - d, d, len: i + 1 }))],
});
const DONE4 = hops([-100, -100, -100, -100], 1);
const DONE6 = hops([-100, -100, -100, -100, -100, -100], 1);

// ---------- question card and the five choices ----------
const Hi: React.FC<{ on?: number; c?: string; children: React.ReactNode }> = ({ on = INF, c = 'rgba(12, 194, 129, 0.2)', children }) => {
  const f = useCurrentFrame();
  const p = on >= INF ? 0 : ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${c}, ${c})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone' }}>{children}</span>;
};
const VCOL = 'rgba(123, 97, 255, 0.2)';
const BCOL = 'rgba(60, 131, 246, 0.22)';
const cardStyle = (w: number, y: number): React.CSSProperties => ({ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 700 });
const QCard: React.FC<{ w: number; m?: number[] }> = ({ w, m = [] }) => (
  <div style={{ ...cardStyle(w, 128), fontSize: 48, lineHeight: 1.3 }}>
    A frog <Hi on={m[0]}>starts at 0</Hi> on a number line. It jumps <Hi on={m[1]}>1 unit right</Hi>, then <Hi on={m[2]} c={VCOL}>2 units left</Hi>, then <Hi on={m[3]}>3 units right</Hi>, then <Hi on={m[4]} c={VCOL}>4 units left</Hi>, and so on, each jump <Hi on={m[5]} c="rgba(245, 159, 10, 0.25)">1 unit longer</Hi> than the one before. After <Hi on={m[6]} c={BCOL}>which jump</Hi> is the frog <Hi on={m[7]} c={BCOL}>at 30 for the first time</Hi>?
  </div>
);
const CH = ['30', '58', '59', '60', '61'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, pulses = [], greenAt = INF, start = -30 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '3px 24px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const z = wf(scene, 0, 'zigzag');
  const g = hops([z + 8, z + 26, z + 44], 14);
  return (
    <>
      <Chip x={960} y={170} center start={0} color={GRN} soft size={64}>How many zigzag jumps?</Chip>
      <Fig c={F_INTRO} {...g} frogSize={96} flagPulse={[wf(scene, 0, 'thirty')]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const m = [w(1, 'starts at zero'), w(2, 'one unit right'), w(2, 'two units left'), w(2, 'three units right'), w(2, 'four units left'), w(3, 'one unit longer'), w(4, 'which jump'), w(4, 'at thirty')];
  const g = hops([m[1] + 18, m[2] + 18, m[3] + 18, m[4] + 18]);
  return (
    <>
      <QCard w={1800} m={m} />
      <ChoiceRow x={60} y={385} pulses={sq(scene, 5, 'thirty fifty-eight fifty-nine sixty sixty-one')} />
      <Fig c={F_Q} {...g} pulse={[w(1, 'zero')]} flagPulse={[m[7]]} />
      {['1 →', '← 2', '3 →', '← 4'].map((t, i) => <Chip key={t} x={1010 + i * 170} y={385} start={m[i + 1]} color={col(i + 1)} soft>{t}</Chip>)}
      <Chip x={1010} y={483} start={m[5]} color={AMB} soft>each jump: 1 longer</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const t = w(0, 'where the frog');
  return (
    <>
      <QCard w={1800} m={[INF, INF, INF, INF, INF, INF, w(1, 'jump number'), w(0, 'exactly on thirty')]} />
      <ChoiceRow x={60} y={385} />
      <Fig c={F_Q} {...hops([t + 14, t + 32, t + 50, t + 68])} flagPulse={[w(0, 'thirty'), w(1, 'spot')]} />
      <Chip x={1010} y={385} start={w(1, 'jump number')} color={GRN}>the answer: a jump number</Chip>
      <Chip x={1010} y={483} start={w(1, 'spot')} color={BLU} soft>30: the spot</Chip>
    </>
  );
};

// ---------- try1 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1330} />
    <ChoiceRow x={60} y={496} />
    <Fig c={F_P} {...DONE4} frogSize={56} />
    <Countdown scene={scene} seconds={5} x={1645} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the table ----------
const ROW_Y = (n: number) => 200 + (n - 1) * 102;
const MOVE = ['+1', '−2', '+3', '−4', '+5', '−6'];
type RowT = { j: number; m: number; l: number };
const FULL: RowT[] = Array.from({ length: 6 }, () => ({ j: -100, m: -100, l: -100 }));
const Table: React.FC<{ rows?: RowT[]; head?: number; dimEven?: number; glow?: number[] }> = ({ rows = FULL, head = -100, dimEven = INF, glow = [] }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 128, width: 620, display: 'flex', fontSize: 48, fontWeight: 900, color: C.muted, opacity: ease(f, head, 10) }}>
        <div style={{ width: 176, paddingLeft: 24 }}>jump</div>
        <div style={{ width: 180 }}>move</div>
        <div style={{ whiteSpace: 'nowrap' }}>lands on</div>
      </div>
      {rows.map((r, i) => {
        const n = i + 1;
        if (f < r.j) return null;
        const g = ease(f, glow[i] ?? INF, 12);
        return (
          <div key={i} style={{ position: 'absolute', left: 60, top: ROW_Y(n), width: 620, height: 90, boxSizing: 'border-box', display: 'flex', alignItems: 'center', fontSize: 60, fontWeight: 900, opacity: ease(f, r.j, 8) * (n % 2 ? 1 : 1 - 0.7 * ease(f, dimEven, 10)), background: C.card, borderRadius: 18, boxShadow: '0 3px 10px rgba(30,40,80,0.06)' }}>
            <div style={{ width: 176, paddingLeft: 24, boxSizing: 'border-box', color: INK }}>{n}</div>
            <div style={{ width: 180, color: col(n), opacity: ease(f, r.m, 8) }}>{MOVE[i]}</div>
            <div style={{ width: 170, color: col(n), opacity: ease(f, r.l, 8), borderRadius: 14, paddingLeft: 24, boxSizing: 'border-box', background: `rgba(${n % 2 ? '12,194,129' : '123,97,255'},${0.2 * g})`, boxShadow: g > 0.01 ? `0 0 0 ${5 * g}px ${col(n)}` : 'none' }}>{mn(pos(n))}</div>
          </div>
        );
      })}
    </>
  );
};
/** Bracket right of the table from row a to row b, with its own tag. */
const Bracket: React.FC<{ a: number; b: number; t: number; tagT: number; end?: number; text: string; c: string; mid?: boolean }> = ({ a, b, t, tagT, end = INF, text, c, mid = false }) => {
  const f = useCurrentFrame();
  if (f < t || f >= end) return null;
  const y0 = ROW_Y(a) + (mid ? 52 : 8), y1 = ROW_Y(b) + (mid ? 38 : 82);
  return (
    <div style={{ opacity: ease(f, t, 10) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M 690 ${y0} L 712 ${y0} L 712 ${y1} L 690 ${y1}`} fill="none" stroke={c} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 724, top: (y0 + y1) / 2 - 36, fontSize: 56, lineHeight: '72px', fontWeight: 900, color: c, opacity: ease(f, tagT, 8) }}>{text}</div>
    </div>
  );
};

const SolTable: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0) => wf(scene, i, p, sk);
  const rows: RowT[] = [
    { j: w(1, 'jump one'), m: w(1, 'right one'), l: w(1, 'to one', 1) },
    { j: w(1, 'jump two'), m: w(1, 'left two'), l: w(1, 'to minus one', 1) },
    { j: w(2, 'jump three'), m: w(2, 'right three'), l: w(2, 'to two', 1) },
    { j: w(2, 'jump four'), m: w(2, 'left four'), l: w(2, 'to minus two', 1) },
    { j: w(3, 'jump five'), m: w(3, 'five'), l: w(3, 'lands on three', 2) },
    { j: w(3, 'jump six'), m: w(3, 'six'), l: w(3, 'on minus three', 1) },
  ];
  return (
    <>
      <Table rows={rows} head={w(0, 'table')} />
      <Fig c={C_T} {...hops(rows.map((r) => r.l))} />
      <Chip x={1330} y={230} center start={w(3, 'spot the pattern')} color={AMB} size={60}>Spot the pattern?</Chip>
    </>
  );
};

// ---------- solution 1: even jumps ----------
const RX = 860;
const SolEven: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const step = w(0, 'moves');
  const left = w(2, 'left of zero'), odd = w(2, 'only');
  return (
    <>
      <Table glow={[odd, w(1, 'minus half'), odd, w(1, 'minus half'), odd, w(1, 'minus half')]} dimEven={odd} />
      {[0, 1, 2].map((p) => <Bracket key={p} a={2 * p + 1} b={2 * p + 2} t={w(0, 'pair up', 0, p * 8)} tagT={step + p * 6} end={L3} text="−1" c={VIO} />)}
      <Fig c={C_T} arcs={DONE6.arcs.map((a, i) => ({ ...a, dimAt: i % 2 ? odd : INF }))} dots={DONE6.dots.map((d, i) => ({ ...d, glow: i % 2 ? left : odd }))} labs={DONE6.labs} stops={[{ v: 3, t: 0 }, { v: -3, t: 0, d: 0 }]}
        steps={[0, 1, 2].map((p) => ({ a: -p, b: -p - 1, t: step + p * 8, c: VIO, end: L2 }))} />
      <EqSplit x={RX} y={145} end={L2} parts={[[T`+1 - 2 = -1`, w(0, 'then left')]]} color={VIO} size={70} />
      <EqSplit x={RX} y={240} end={L2} parts={[[T`+3 - 4 = -1`, w(0, 'then left', 0, 10)]]} color={VIO} size={70} />
      <EqSplit x={RX} y={335} end={L2} parts={[[T`+5 - 6 = -1`, w(0, 'then left', 0, 20)]]} color={VIO} size={70} />
      <Chip x={1330} y={240} start={step} end={L2} color={VIO} soft>one step left</Chip>
      <Label x={RX} y={140} center={false} start={w(1, 'after an even')} end={left} color={VIO} weight={900} size={56}>After an even jump:</Label>
      <Label x={RX} y={235} center={false} start={w(1, 'minus half')} end={odd} size={56}>spot = −(jump number ÷ 2)</Label>
      <EqSplit x={RX} y={335} end={odd} parts={[[W('jump 6:'), w(1, 'jump six')], [T`-(6 \div 2)`, w(1, 'jump six')], [T`= -3`, w(1, 'minus three')]]} lastColor={VIO} size={70} />
      <Chip x={RX} y={130} start={left} color={VIO} size={54}>even jumps: always left of 0</Chip>
      <Chip x={RX} y={250} start={odd} color={GRN} size={54}>to reach 30: an odd jump</Chip>
    </>
  );
};

// ---------- solution 1: odd jumps ----------
const SolOdd: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), dbl = w(3, 'double it');
  const t = [w(0, 'lands on one', 2), w(0, 'three on two', 2), w(0, 'five on three', 2)];
  const gain = w(1, 'gains');
  return (
    <>
      <Confetti x={1330} y={600} start={L5} seed={59} />
      <Table glow={[t[0], INF, t[1], INF, t[2], INF]} dimEven={-100} />
      <Bracket a={1} b={3} mid t={w(1, 'goes left')} tagT={gain} end={L4} text="+1" c={GRN} />
      <Bracket a={3} b={5} mid t={w(1, 'goes left', 0, 8)} tagT={gain + 8} end={L4} text="+1" c={GRN} />
      <Fig c={C_T} end={L4} arcs={DONE6.arcs.map((a, i) => ({ ...a, dimAt: i === 0 || i === 5 ? -100 : INF }))} dots={DONE6.dots.map((d, i) => ({ ...d, dimAt: i % 2 ? -100 : INF, glow: i % 2 ? undefined : t[i / 2] }))} labs={DONE6.labs.filter((_, i) => i % 2 === 0)} stops={[{ v: 3, t: 0 }]}
        steps={[1, 2].map((v) => ({ a: v, b: v + 1, t: gain + v * 8 - 8, c: GRN }))} />
      {['jump 1 → 1', 'jump 3 → 2', 'jump 5 → 3'].map((s, i) => <Label key={s} x={RX} y={140 + i * 85} center={false} start={t[i]} end={w(1, 'then right')} size={58} weight={900} color={GRN}>{s}</Label>)}
      <EqSplit x={RX} y={160} end={L3} parts={[[T`-2 + 3 = +1`, w(1, 'then right')]]} color={GRN} size={72} />
      <EqSplit x={RX} y={265} end={L3} parts={[[T`-4 + 5 = +1`, w(1, 'then right', 0, 10)]]} color={GRN} size={72} />
      <Chip x={1330} y={210} start={gain} end={L3} color={GRN} soft>one step right</Chip>
      <Label x={RX} y={140} center={false} start={w(2, 'to find')} end={dbl} color={GRN} weight={900} size={56}>After an odd jump:</Label>
      <Label x={RX} y={235} center={false} start={w(2, 'add one')} end={dbl} size={56}>spot = (jump number + 1) ÷ 2</Label>
      <EqSplit x={RX} y={335} end={dbl} parts={[[W('jump 5:'), w(2, 'jump five')], [T`(5 + 1) \div 2`, w(2, 'half of six')], [T`= 3`, w(2, 'is three')]]} lastColor={GRN} size={70} />
      {/* backwards from 30 */}
      <Fig c={C_FAR} start={L4} dots={[{ v: 30, t: L5, c: GRN, glow: L5 }]} labs={[{ v: 30, t: L5, text: 'jump 59', c: GRN }]} stops={[{ v: 0, t: 0 }, { v: 30, t: L5, d: 0 }]} pulse={[L5]} flagPulse={[w(3, 'thirty')]} />
      <EqSplit x={RX} y={140} parts={[[T`30 \times 2`, w(3, 'double it')], [T`= 60`, w(3, 'sixty')]]} size={76} />
      <EqSplit x={RX} y={245} end={L5} parts={[[T`60 - 1`, w(3, 'take away')], [T`=\ ?`, w(3, 'to reach')]]} size={76} />
      <EqSplit x={RX} y={245} parts={[[T`60 - 1 =`, L5 - 1], [T`59`, L5]]} size={76} lastColor={OK} />
      <Chip x={1440} y={170} start={L5} color={OK} size={76}>59 jumps</Chip>
      <ChoiceRow x={RX} y={385} start={dbl} greenAt={w(4, 'choice c')} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L3 = at(scene, 2), L6 = at(scene, 5), M = w(4, 'middle');
  const land = [w(0, 'puts the frog', 0, 14), w(1, 'left two', 1, 14), w(1, 'right three', 1, 14), w(1, 'left four', 1, 14), w(1, 'right five', 1, 14)];
  const g = hops(land);
  const gain = w(1, 'gains');
  const mid = w(4, 'left jumps');
  const f59 = w(3, 'fifty-nine');
  return (
    <>
      <Fig c={C_S2} arcs={g.arcs.map((a) => ({ ...a, dimAt: L3 }))} dots={[...g.dots, { v: 30, t: f59, c: GRN }, { v: -1, t: mid, c: VIO, glow: mid }, { v: -2, t: mid + 6, c: VIO, glow: mid + 6 }, { v: -3, t: mid + 12, c: VIO, glow: mid + 12 }]}
        labs={[...g.labs, { v: -3, t: mid + 12, c: VIO }, { v: 30, t: w(2, 'twenty-nine steps'), text: '29 steps', c: AMB, dx: -330, end: f59 - 8 }, { v: 30, t: f59, text: 'jump 59', c: GRN }]}
        steps={[{ a: 1, b: 2, t: gain, c: GRN, end: L3 }, { a: 2, b: 3, t: gain + 8, c: GRN, end: L3 }, { a: 1, b: 30, t: w(2, 'from one'), c: AMB, end: f59 - 8 }]}
        stops={[...g.stops, { v: 30, t: f59, d: 0 }]} pulse={[f59]} flagPulse={[w(2, 'thirty')]} />
      <Chip x={60} y={140} start={w(0, 'first jump')} end={M} color={GRN}>jump 1 → 1</Chip>
      <Label x={560} y={135} center={false} start={w(1, 'pair the rest')} end={L3} weight={900} size={56}>then pairs:</Label>
      <EqSplit x={900} y={140} end={L3} parts={[[T`-2`, w(1, 'left two')], [T`+\,3`, w(1, 'right three')], [T`= +1`, gain]]} color={GRN} size={70} />
      <EqSplit x={900} y={240} end={L3} parts={[[T`-4`, w(1, 'left four')], [T`+\,5`, w(1, 'right five')], [T`= +1`, gain + 8]]} color={GRN} size={70} />
      <Chip x={1360} y={185} start={gain} end={L3} color={GRN} soft>one step right</Chip>
      <EqSplit x={560} y={140} end={M} parts={[[T`30 - 1 = 29`, w(2, 'twenty-nine steps')], [W('steps'), w(2, 'steps')], [W('→ 29 pairs'), w(2, 'twenty-nine pairs')]]} size={72} />
      <EqSplit x={560} y={240} end={M} parts={[[T`2 \times 29 =`, w(3, "that's")], [T`58`, w(3, 'fifty-eight')], [W('jumps'), w(3, 'jumps')]]} size={72} />
      <EqSplit x={560} y={340} end={M} parts={[[T`58 + 1`, w(3, 'add back')], [T`= 59`, f59], [W('✓'), f59 + 6]]} lastColor={OK} size={72} />
      <Label x={960} y={150} start={M} end={L6} weight={900} size={56}>30 in the middle of a pair?</Label>
      <Chip x={960} y={260} center start={mid} end={L6} color={VIO} size={54}>−1, −2, −3, …: all left of 0 ✗</Chip>
      <Label x={960} y={145} start={L6} color={GRN} weight={900} size={60}>When to use it</Label>
      <Chip x={960} y={250} center start={w(5, 'when each')} color={GRN} size={54}>each pair carries you closer to the target</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; letter: string; val: string; a0: number; a1?: number; strikeAt: number; rows: [string, number, string?][] }> = ({ x, y, letter, val, a0, a1 = INF, strikeAt, rows }) => {
  const f = useCurrentFrame();
  const act = 0.45 + 0.55 * ease(f, a0, 8) * (1 - ease(f, a1, 8));
  return (
    <div style={{ opacity: act }}>
      <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 200, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: x + 36, top: y + 52, fontSize: 70, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{letter} <span style={{ color: INK }}>{val}</span></div>
      <Strike x={x + 100} y={y + 96} w={96} start={strikeAt} />
      {rows.map(([t, s, c], i) => <Label key={t} x={x + 260} y={y + 28 + i * 74} center={false} start={s} size={52} weight={900} color={c ?? INK}>{t}</Label>)}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const [L2, L3, L4] = [1, 2, 3].map((i) => at(scene, i));
  const c = C_TRAP;
  const tA = w(0, 'minus fifteen'), tB = w(1, 'minus twenty-nine'), tD = w(2, 'minus thirty'), tE = w(3, 'lands on thirty-one', 2), t30 = w(3, 'already');
  const my = c.y + 90, mt = w(2, 'right distance');
  const mo = ease(f, mt, 10) * (1 - ease(f, L4 - 4, 8));
  return (
    <>
      <TrapCard x={60} y={124} letter="A" val="30" a0={0} a1={L2} strikeAt={w(0, 'mixes up')} rows={[['30 is the spot', w(0, 'spot')], ['jump 30 → −15', tA, RED]]} />
      <TrapCard x={990} y={124} letter="B" val="58" a0={L2} a1={L3} strikeAt={w(1, 'too early')} rows={[['1 jump too early', w(1, 'one jump')], ['jump 58 → −29', tB, RED]]} />
      <TrapCard x={60} y={335} letter="D" val="60" a0={L3} a1={L4} strikeAt={tD} rows={[['double 30', w(2, 'double')], ['jump 60 → −30', tD, RED]]} />
      <TrapCard x={990} y={335} letter="E" val="61" a0={L4} strikeAt={w(3, 'two jumps')} rows={[['jump 61 → 31', tE, RED], ['jump 59 → 30: first!', t30, OK]]} />
      <Fig c={c} frogSize={52} stops={[{ v: 0, t: 0 }, { v: -15, t: tA, d: 0 }, { v: -29, t: tB, d: 0 }, { v: -30, t: tD, d: 0 }, { v: 31, t: tE - 24, d: 24, len: 61 }]} arcs={[{ a: -30, b: 31, t: tE - 24, d: 24, c: GRN }]} pulse={[tA, tB, tD, tE]} flagPulse={[w(0, 'spot'), t30]}
        dots={[{ v: -15, t: tA, c: VIO, end: tB - 8 }, { v: -29, t: tB, c: VIO, end: tD - 8 }, { v: -30, t: tD, c: VIO, end: tE - 8 }, { v: 31, t: tE, c: GRN }, { v: 30, t: t30, c: GRN, ring: OK }]}
        labs={[{ v: -15, t: tA, c: VIO, end: tB - 8 }, { v: -29, t: tB, c: VIO, end: tD - 8 }, { v: -30, t: tD, c: VIO, end: tE - 8 }, { v: 30, t: mt, c: BLU, end: L4 - 4 }, { v: 31, t: tE, c: GRN, dx: 26 }, { v: 30, t: t30, c: OK, dx: -26 }]}>
        {/* which jump brought the frog here; 61 names the arc, the one hop really drawn */}
        {([[30, -15, tA, tB], [58, -29, tB, tD], [60, -30, tD, tE - 24], [61, 0, tE - 24, INF]] as const).map(([n, v, t, e]) => f >= t && f < e && (
          <text key={n} x={Math.max(140, X(c, v))} y={c.y - 80} textAnchor="middle" fontSize={48} fontWeight={900} fill={col(n)} opacity={ease(f, t, 8)}>{`jump ${n}`}</text>
        ))}
        <g opacity={mo}>
          <line x1={X(c, -30) + 16} x2={X(c, 30) - 16} y1={my} y2={my} stroke={AMB} strokeWidth={7} strokeDasharray="18 12" />
          {[-1, 1].map((s) => <polygon key={s} points={`${X(c, 30 * s)},${my} ${X(c, 30 * s) - s * 24},${my - 14} ${X(c, 30 * s) - s * 24},${my + 14}`} fill={AMB} />)}
          <rect x={X(c, 0) - 3} y={my - 14} width={6} height={28} fill={AMB} />
        </g>
      </Fig>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; on?: number }> = ({ w, on }) => (
  <div style={{ ...cardStyle(w, 230), fontSize: 52, lineHeight: 1.32 }}>
    Same frog, same rules: from 0 it jumps 1 right, 2 left, 3 right, 4 left, and so on. After which jump is the frog <Hi on={on} c={BCOL}>at −24 for the first time</Hi>?
  </div>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard w={1800} on={wf(scene, 1, 'at minus')} />
    <Fig c={F_V} stops={[{ v: 0, t: 0 }]} frogSize={90} flagPulse={[wf(scene, 0, 'target'), wf(scene, 1, 'minus')]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={130} start={-30} color={GRN} size={52}>Your turn!</Chip>
    <VCard w={1290} />
    <Fig c={F_VP} stops={[{ v: 0, t: 0 }]} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const odd = w(0, 'odd jumps'), even = w(0, 'even jump');
  const t47 = w(4, 'plus twenty-four');
  return (
    <>
      <Confetti x={960} y={600} start={L4} seed={48} />
      <Chip x={60} y={140} start={even} color={VIO} size={54}>← even jumps: left</Chip>
      <Win from={odd}><div style={{ opacity: 0.55 }}><Chip x={1200} y={140} start={odd} color={GRN} soft size={54}>odd jumps: right →</Chip></div></Win>
      <Label x={60} y={250} center={false} start={w(1, 'after an even')} weight={800} size={56}>even jump: spot = −(jump number ÷ 2)</Label>
      <EqSplit x={60} y={360} end={L4} parts={[[T`2 \times 24`, w(2, 'double')], [T`=\ ?`, w(2, 'that takes')]]} size={80} />
      <EqSplit x={60} y={360} parts={[[T`2 \times 24 =`, L4 - 1], [T`48`, L4]]} size={80} lastColor={OK} />
      <Chip x={600} y={352} start={L4} color={OK} size={76}>48 jumps</Chip>
      <Label x={1230} y={360} center={false} start={w(4, 'jump forty-seven')} size={56} weight={900} color={RED}>jump 47 → <Win0 t={t47}>+24 ✗</Win0></Label>
      <Fig c={C_VA} flagPulse={[w(0, 'minus twenty-four')]} pulse={[L4]} stops={[{ v: 0, t: 0 }, { v: -24, t: L4, d: 0 }]}
        dots={[...[1, 2, 3, 4, 5].map((v, i): DotS => ({ v, t: odd + i * 4, c: GRN, dimAt: L2 })), ...[1, 2, 3, 4, 5].map((v, i): DotS => ({ v: -v, t: even + i * 4, c: VIO })), { v: -24, t: L4, c: VIO, glow: L4 }, { v: 24, t: t47, c: GRN, ring: RED }]}
        labs={[{ v: -24, t: L4, text: 'jump 48', c: VIO, dx: 40 }, { v: 24, t: t47, text: '+24', c: GRN }]} />
      <Chime start={lineEnd(scene, 3)} />
      <Label x={1230} y={440} center={false} start={w(4, 'wrong side')} size={52} weight={900} color={RED}>wrong side</Label>
    </>
  );
};
const Win0: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => <span style={{ opacity: ease(useCurrentFrame(), t, 8) }}>{children}</span>;

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L2 = at(scene, 1);
  const pr = w(0, 'pairs');
  return (
    <>
      <Chip x={960} y={170} center start={w(0, 'when moves')} end={L2} color={VIO} size={64}>Zigzag? Take the moves in pairs.</Chip>
      <Fig c={{ ...C_T, cx: 960, y: 660, ppu: 150 }} end={L2} {...DONE6} stops={[{ v: 0, t: 0 }, { v: -3, t: 0, d: 0 }]} frogSize={84} steps={[0, 1, 2].map((p) => ({ a: -p, b: -p - 1, t: pr + p * 10, c: VIO }))} />
      <Chip x={960} y={160} center start={w(1, 'first landing')} color={BLU} size={60}>Find the first landing on your target</Chip>
      <Chip x={960} y={280} center start={w(1, 'check which')} color={GRN} soft size={60}>Check: which side of 0?</Chip>
      <Fig c={C_RE} start={L2} stops={[{ v: 0, t: 0 }]} flagPulse={[w(1, 'target'), w(1, 'which side')]}>
        <SideText t={w(1, 'which side')} />
      </Fig>
      <SignOff start={at(scene, 2, 0.1)} text="Hop to it!" />
    </>
  );
};
const SideText: React.FC<{ t: number }> = ({ t }) => {
  const o = ease(useCurrentFrame(), t, 10);
  return (
    <g fontSize={52} fontWeight={900} textAnchor="middle" opacity={o}>
      <text x={520} y={C_RE.y + 90} fill={VIO}>← even jumps</text>
      <text x={1360} y={C_RE.y + 90} fill={GRN}>odd jumps →</text>
    </g>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-table': SolTable,
  'sol1-even': SolEven,
  'sol1-odd': SolOdd,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the first three hops, the frog in the air on the third, and the far-away flag.
const F_TH: Cfg = { cx: 150, y: 430, ppu: 95, lo: -1, hi: 2, hs: 1.15, far: { v: 30, x: 520 } };
export const Thumb: React.FC = () => {
  const arcs = hops([1, 1, 1], 1).arcs;
  const a = 0.5; // the frog at the top of hop 3
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Which', <span key="j" style={{ color: RED }}>Jump?</span>]}>
      <svg width={660} height={600} viewBox="0 0 660 600">
        <rect x={20} y={F_TH.y - 5} width={375} height={10} rx={5} fill={MET} />
        <rect x={435} y={F_TH.y - 5} width={205} height={10} rx={5} fill={MET} />
        {[395, 435].map((g) => <line key={g} x1={g - 12} x2={g + 12} y1={F_TH.y + 30} y2={F_TH.y - 30} stroke={MET} strokeWidth={9} strokeLinecap="round" />)}
        {arcs.map((r, i) => {
          const xa = X(F_TH, r.a), xb = X(F_TH, r.b);
          return <path key={i} d={`M ${xa} ${F_TH.y - 12} A ${Math.abs(xb - xa) / 2} ${AH(F_TH, i + 1)} 0 0 ${xb > xa ? 1 : 0} ${xb} ${F_TH.y - 12}`} fill="none" stroke={r.c} strokeWidth={11} strokeLinecap="round" />;
        })}
        {[0, 1, -1, 2].map((v) => <circle key={v} cx={X(F_TH, v)} cy={F_TH.y} r={14} fill={v === 0 ? MET : v > 0 ? GRN : VIO} />)}
        <text x={X(F_TH, 0)} y={F_TH.y + 84} textAnchor="middle" fontSize={76} fontWeight={900} fill={INK}>0</text>
        <g transform={`translate(${F_TH.far!.x} ${F_TH.y}) scale(1.55)`}><Flag x={0} y={0} text="30" left={false} s={0.85} /></g>
        <FrogSvg x={X(F_TH, -1) + 3 * F_TH.ppu * a} y={F_TH.y - 12 - AH(F_TH, 3) + 14} size={130} />
      </svg>
    </ThumbFrame>
  );
};
