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

export const SLUG = '2026-12-01-frog-zigzag-hops';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // odd jumps (right)
const OK = C.green;
const VIO = C.violet; // even jumps (left)
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const MET = '#333333';
const GREY = '#9aa3b5';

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
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = INK, center = false,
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 62, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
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
const Tick: React.FC<{ at: number[] }> = ({ at: ts }) => (
  <>
    {ts.map((t, i) => (
      <Sequence key={i} from={Math.round(t)} durationInFrames={10} layout="none">
        <Audio src={TICK} volume={0.15} />
      </Sequence>
    ))}
  </>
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
type Cfg = { cx: number; y: number; ppu: number; lo: number; hi: number; b: number; gt?: boolean; hs?: number; bandTop?: number; pad?: number };
const X = (c: Cfg, v: number) => c.cx + v * c.ppu;
const AH = (c: Cfg, len: number) => Math.min(260, 90 * Math.sqrt(len)) * (c.hs ?? 1);
const pos = (n: number) => (n <= 0 ? 0 : n % 2 ? (n + 1) / 2 : -n / 2);
const mn = (v: number) => (v < 0 ? `−${-v}` : `${v}`);

type DotS = { v: number; t: number; c: string; r?: number; ring?: string; ringT?: number; glow?: number; glowC?: string; hollow?: boolean; end?: number; dimAt?: number };
type ArcS = { a: number; b: number; t: number; d?: number; c: string; w?: number; end?: number; dimAt?: number; op?: number };
type LabS = { v: number; t: number; text?: string; c?: string; row?: number; up?: number; end?: number };
type Stop = { v: number; t: number; d?: number; len?: number; hp?: number };

const frogAt = (c: Cfg, stops: Stop[], f: number) => {
  let x = X(c, stops[0].v);
  let yo = 0;
  let dir = 1;
  for (let i = 1; i < stops.length; i++) {
    const s = stops[i];
    const d = s.d ?? 12;
    if (f < s.t) break;
    const prev = stops[i - 1].v;
    dir = s.v >= prev ? 1 : -1;
    if (f >= s.t + d) { x = X(c, s.v); yo = 0; continue; }
    const e = (f - s.t) / d;
    x = X(c, prev) + (X(c, s.v) - X(c, prev)) * e;
    const h = s.len != null ? AH(c, s.len) : s.hp ?? 30;
    yo = h * Math.sqrt(Math.max(0, 1 - (2 * e - 1) ** 2));
    break;
  }
  return { x, yo, dir };
};

const Fig: React.FC<{
  c: Cfg; dots?: DotS[]; arcs?: ArcS[]; labs?: LabS[]; stops?: Stop[]; frogFrom?: number; frogSize?: number; pulse?: number[];
  bandOn?: number; bandLabel?: string | null; bndLabel?: boolean; zeroLabel?: boolean; end?: number; start?: number; thick?: number; children?: React.ReactNode;
}> = ({ c, dots = [], arcs = [], labs = [], stops, frogFrom = 0, frogSize = 70, pulse = [], bandOn = INF, bandLabel, bndLabel = true, zeroLabel = true, end = INF, start = -99, thick = 6, children }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start - 1) return null;
  const y = c.y;
  const y2 = y - 12;
  const top = c.bandTop ?? 150;
  const pad = c.pad ?? 90;
  const bx = X(c, c.b);
  const bandX0 = c.gt ? bx : X(c, c.lo) - pad;
  const bandX1 = c.gt ? X(c, c.hi) + pad : bx;
  const boost = ease(f, bandOn, 14);
  const lbl = bandLabel === undefined ? (c.gt ? `greater than ${c.b}` : `less than −${-c.b}`) : bandLabel;
  const vis = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const fr = stops ? frogAt(c, stops, f) : null;
  const pl = pulse.reduce((m, p) => Math.max(m, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p) / 26)))), 0);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: vis }}>
      {/* boundary band */}
      <rect x={bandX0} y={y - top} width={bandX1 - bandX0} height={top + 56} fill={RED} opacity={0.08 + 0.16 * boost} />
      {lbl && (
        <text x={c.gt ? bx + 110 : bx + 30} y={y - top - 14} textAnchor={c.gt ? 'start' : 'end'} fontSize={48} fontWeight={800} fill={RED}>{lbl}</text>
      )}
      {/* axis and ticks */}
      <rect x={X(c, c.lo)} y={y - thick / 2} width={(c.hi - c.lo) * c.ppu} height={thick} rx={thick / 2} fill={MET} />
      {Array.from({ length: c.hi - c.lo + 1 }, (_, k) => (
        <rect key={k} x={X(c, c.lo + k) - 2} y={y - 13} width={4} height={26} rx={2} fill={MET} />
      ))}
      <line x1={bx} x2={bx} y1={y - top} y2={y + 56} stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
      {bndLabel && <text x={bx} y={y + 62} textAnchor="middle" fontSize={48} fontWeight={900} fill={RED}>{mn(c.b)}</text>}
      {zeroLabel && <text x={X(c, 0)} y={y + 62} textAnchor="middle" fontSize={48} fontWeight={900} fill={INK}>0</text>}
      {/* jump arcs */}
      {arcs.map((a, i) => {
        if (f < a.t || (a.end !== undefined && f >= a.end + 8)) return null;
        const d = a.d ?? 12;
        const p = ease(f, a.t, d);
        const xa = X(c, a.a);
        const xb = X(c, a.b);
        const h = AH(c, Math.abs(a.b - a.a));
        const op = (a.op ?? 0.9) * (1 - 0.8 * ease(f, a.dimAt ?? INF, 10)) * (a.end !== undefined ? 1 - ease(f, a.end, 8) : 1);
        const w = a.w ?? (c.ppu < 40 ? 5 : 7);
        return (
          <g key={i} opacity={op}>
            <path d={`M ${xa} ${y2} A ${Math.abs(xb - xa) / 2} ${h} 0 0 ${xb > xa ? 1 : 0} ${xb} ${y2}`} fill="none" stroke={a.c} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
            {p > 0.92 && <polygon points={`${xb},${y - 15} ${xb - 11},${y - 36} ${xb + 11},${y - 36}`} fill={a.c} />}
          </g>
        );
      })}
      {/* landing dots */}
      {dots.map((d, i) => {
        if (f < d.t || (d.end !== undefined && f >= d.end + 8)) return null;
        const r = (d.r ?? 11) * Math.min(1.15, pop(f, d.t));
        const op = (1 - 0.8 * ease(f, d.dimAt ?? INF, 10)) * (d.end !== undefined ? 1 - ease(f, d.end, 8) : 1);
        const cx = X(c, d.v);
        return (
          <g key={i} opacity={op}>
            {d.glow !== undefined && f >= d.glow && <circle cx={cx} cy={y} r={r + 11} fill={d.glowC ?? AMB} opacity={0.35 * ease(f, d.glow, 8)} stroke={d.glowC ?? AMB} strokeWidth={4} />}
            <circle cx={cx} cy={y} r={r} fill={d.hollow ? '#fff' : d.c} stroke={d.hollow ? d.c : 'none'} strokeWidth={5} />
            {d.ring && f >= (d.ringT ?? d.t) && <circle cx={cx} cy={y} r={(r + 12) * (1 + 0.3 * (1 - ease(f, d.ringT ?? d.t, 10)))} fill="none" stroke={d.ring} strokeWidth={6} />}
          </g>
        );
      })}
      {/* labels */}
      {labs.map((l, i) => {
        if (f < l.t || (l.end !== undefined && f >= l.end + 8)) return null;
        const op = ease(f, l.t, 8) * (l.end !== undefined ? 1 - ease(f, l.end, 8) : 1);
        const ty = l.up !== undefined ? y - 92 - l.up * 56 : y + 62 + (l.row ?? 0) * 56;
        return <text key={i} x={X(c, l.v)} y={ty} textAnchor="middle" fontSize={48} fontWeight={900} fill={l.c ?? INK} opacity={op}>{l.text ?? mn(l.v)}</text>;
      })}
      {children}
      {fr && f >= frogFrom && (
        <FrogSvg x={fr.x} y={y - 14 - fr.yo} size={frogSize} flip={fr.dir < 0} s={(1 + 0.3 * pl) * Math.min(1.1, pop(f, frogFrom))} />
      )}
    </svg>
  );
};

const cfgA = (k = 0): Cfg => ({ cx: 960, y: 640 + 80 * k, ppu: 62 - 18.6 * k, lo: -12, hi: 12, b: -10, hs: 1 - 0.3 * k, bandTop: 150 - 45 * k });
const A_BIG = cfgA(0);
const A_Q = cfgA(1);
const A_T: Cfg = { cx: 960, y: 760, ppu: 62, lo: -12, hi: 12, b: -10, hs: 0.62, bandTop: 120 };
const CFG_B: Cfg = { cx: 960, y: 600, ppu: 38, lo: -21, hi: 21, b: -10, bandTop: 270 };
const CFG_M: Cfg = { cx: 960, y: 775, ppu: 38, lo: -21, hi: 21, b: -10, bandTop: 118 };
const CFG_C: Cfg = { cx: 960, y: 600, ppu: 30, lo: -26, hi: 26, b: 7, gt: true, bandTop: 120 };
const A_P: Cfg = { cx: 760, y: 735, ppu: 36, lo: -12, hi: 12, b: -10, hs: 0.5, bandTop: 90 };
const C_P: Cfg = { cx: 700, y: 740, ppu: 22, lo: -26, hi: 26, b: 7, gt: true, bandTop: 110 };
const col = (n: number) => (n % 2 ? GRN : VIO);

/** Arcs, dots, labels and frog stops for jumps 1..3 (landings 1, -1, 2), with arrival frames `land[k]`. */
const first3 = (land: number[], d = 12, labs = true, end?: number) => {
  const arcs: ArcS[] = [1, 2, 3].map((n) => ({ a: pos(n - 1), b: pos(n), t: land[n - 1] - d, d, c: col(n), end }));
  const dots: DotS[] = [1, 2, 3].map((n) => ({ v: pos(n), t: land[n - 1], c: col(n), end }));
  const ls: LabS[] = labs ? [1, 2, 3].map((n) => ({ v: pos(n), t: land[n - 1], c: col(n), end, row: n === 2 ? 1 : 0 })) : [];
  const stops: Stop[] = [{ v: 0, t: 0 }, ...[1, 2, 3].map((n) => ({ v: pos(n), t: land[n - 1] - d, d, len: n }))];
  return { arcs, dots, ls, stops };
};
const STATIC3 = first3([-100, -100, -100], 1);

// ---------- question card and the five choices ----------
const Hi: React.FC<{ on: number; c?: string; children: React.ReactNode }> = ({ on, c = 'rgba(12, 194, 129, 0.2)', children }) => {
  const f = useCurrentFrame();
  const p = on >= INF ? 0 : ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${c}, ${c})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>
      {children}
    </span>
  );
};
const VCOL = 'rgba(123, 97, 255, 0.2)';
const Ni = () => <i>n</i>;
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; start?: number; m?: number[] }> = ({ x = 60, y = 110, w, sz = 48, start = -30, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, start, 8) }}>
      A frog starts at <Hi on={g(0)}>0 on a number line</Hi>. On <Hi on={g(1)}>jump number <Ni />, it moves <Ni /> units</Hi>: <Hi on={g(2)}>right on odd-numbered jumps</Hi> and <Hi on={g(3)} c={VCOL}>left on even-numbered jumps</Hi>. So it goes to <Hi on={g(4)}>1, then {'−'}1, then 2</Hi>, and so on. Of its <Hi on={g(5)}>first 40 jumps</Hi>, how many land on a number <Hi on={g(6)}>less than {'−'}10</Hi>?
    </div>
  );
};
const CH = ['9', '10', '11', '19', '20'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = -30, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 26px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 160, 26);
  const z = wf(scene, 0, 'zigzag');
  const g = first3([z + 10, z + 24, z + 38], 12, false, 170);
  const stops: Stop[] = [...g.stops, { v: 0, t: 172, d: 10, hp: 34 }];
  return (
    <>
      <Fig c={cfgA(k)} arcs={g.arcs} dots={g.dots} stops={stops} />
      <Chip x={960} y={200} center start={0} end={160} color={GRN} soft size={56}>Pip the frog</Chip>
      <Chip x={960} y={310} center start={wf(scene, 0, 'guess')} end={160} color={VIO} size={60}>Guess!</Chip>
      <QCard w={1800} start={160} />
      <ChoiceRow x={60} y={432} start={162} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const g = first3([wf(scene, 3, 'one'), wf(scene, 3, 'minus one', 1), wf(scene, 3, 'two')]);
  const m = [wf(scene, 1, 'starts at zero'), wf(scene, 2, 'jump number n'), wf(scene, 2, 'right on odd'), wf(scene, 2, 'left on even'), wf(scene, 3, 'goes to'), wf(scene, 4, 'first forty'), wf(scene, 4, 'less than minus ten')];
  const pulses = sq(scene, 4, 'nine ten eleven nineteen twenty', 'less than minus ten');
  void f;
  return (
    <>
      <QCard w={1800} m={m} />
      <ChoiceRow x={60} y={432} pulses={pulses} />
      <Chip x={640} y={535} start={m[2]} end={L4} color={GRN} soft>odd jumps: right</Chip>
      <Chip x={1190} y={535} start={m[3]} end={L4} color={VIO} soft>even jumps: left</Chip>
      <Fig c={A_Q} arcs={g.arcs.map((a) => ({ ...a, t: a.t - 0 }))} dots={g.dots} labs={g.ls} stops={g.stops} pulse={[wf(scene, 1, 'zero')]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const far = wf(scene, 1, 'farther left');
  const onT = wf(scene, 1, 'landing right on');
  return (
    <>
      <Label x={60} y={130} center={false} start={0} weight={900}>What we know</Label>
      <Chip x={60} y={205} start={wf(scene, 0, 'follow')} color={GRN} soft>Follow every landing spot, check each one</Chip>
      <Chip x={60} y={300} start={wf(scene, 1, 'less than')} color={VIO} soft>Less than {'−'}10 means farther left</Chip>
      <Fig c={A_BIG} arcs={STATIC3.arcs} dots={[...STATIC3.dots, { v: -10, t: onT, c: RED, hollow: true, r: 14 }]} stops={[{ v: 2, t: 0 }]} bandOn={far} bandLabel={null}>
        {scene.frames > 0 && <AskedBandLabel far={far} />}
      </Fig>
      <Chip x={420} y={500} start={wf(scene, 1, 'is not less')} color={RED} size={48}>on {'−'}10: not less {'✗'}</Chip>
    </>
  );
};
const AskedBandLabel: React.FC<{ far: number }> = ({ far }) => {
  const f = useCurrentFrame();
  const o = ease(f, far, 10);
  return <text x={60} y={640 - 150 - 14} fontSize={48} fontWeight={900} fill={OK} opacity={o}>{'farther left than −10 ✓'}</text>;
};

// ---------- try1 / try2 ----------
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1280} y={110} />
    <ChoiceRow x={60} y={482} />
    <Fig c={A_P} arcs={STATIC3.arcs} dots={STATIC3.dots} stops={[{ v: 2, t: 0 }]} frogSize={56} thick={5} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: table ----------
const ROW_Y = (n: number) => 200 + (n - 1) * 64;
const MOVE = ['+1', '−2', '+3', '−4', '+5', '−6'];
const LAND = ['1', '−1', '2', '−2', '3', '−3'];
type RowT = { j: number; m: number; l: number };
const Table: React.FC<{ rows: RowT[]; head: number; dimOdd?: number; glow?: number; ring?: number }> = ({ rows, head, dimOdd = INF, glow = INF, ring = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 640, height: 64, display: 'flex', fontSize: 48, fontWeight: 900, color: C.muted, opacity: ease(f, head, 10) }}>
        <div style={{ width: 150, paddingLeft: 14 }}>jump</div>
        <div style={{ width: 190 }}>move</div>
        <div style={{ width: 300, paddingLeft: 14 }}>lands on</div>
      </div>
      {rows.map((r, i) => {
        const n = i + 1;
        const o = ease(f, r.j, 8);
        if (f < r.j) return null;
        const odd = n % 2 === 1;
        const dim = odd ? 1 - 0.75 * ease(f, dimOdd, 10) : 1;
        const gl = ease(f, glow, 14);
        const rg = odd ? ease(f, ring, 10) : 0;
        const cc = col(n);
        return (
          <div key={i} style={{ position: 'absolute', left: 60, top: ROW_Y(n), width: 640, height: 60, display: 'flex', alignItems: 'center', fontSize: 56, fontWeight: 900, opacity: o * dim, background: C.card, borderRadius: 16, boxShadow: '0 3px 10px rgba(30,40,80,0.06)' }}>
            <div style={{ width: 150, paddingLeft: 14, color: INK }}>{n}</div>
            <div style={{ width: 190, color: cc, opacity: ease(f, r.m, 8) }}>{MOVE[i]}</div>
            <div style={{ width: 240, marginLeft: 0, color: cc, opacity: ease(f, r.l, 8), background: `rgba(${odd ? '12,194,129' : '123,97,255'},${0.16 * gl})`, borderRadius: 12, paddingLeft: 14, border: `${odd ? 5 * rg : 0}px solid ${GRN}`, boxSizing: 'border-box' }}>{LAND[i]}</div>
          </div>
        );
      })}
    </>
  );
};

const SolTable: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const rows: RowT[] = [
    { j: w(1, 'jump one'), m: w(1, 'right one', 1), l: w(1, 'to one', 1) },
    { j: w(1, 'jump two', 1), m: w(1, 'left two', 1), l: w(1, 'to minus one') },
    { j: w(2, 'jump three'), m: w(2, 'right three', 1), l: w(2, 'to two', 1) },
    { j: w(2, 'jump four'), m: w(2, 'left four', 1), l: w(2, 'to minus two') },
    { j: w(3, 'jump five'), m: w(3, 'jump five', 1), l: w(3, 'lands on three', 2) },
    { j: w(3, 'jump six'), m: w(3, 'jump six', 1), l: w(3, 'on minus three', 1) },
  ];
  const land = [w(1, 'to one', 1), w(1, 'to minus one', 2), w(2, 'to two', 1), w(2, 'to minus two', 2), w(3, 'lands on three', 2), w(3, 'on minus three', 2)];
  const arcs: ArcS[] = land.map((t, i) => ({ a: pos(i), b: pos(i + 1), t: t - 14, d: 14, c: col(i + 1) }));
  const dots: DotS[] = land.map((t, i) => ({ v: pos(i + 1), t, c: col(i + 1) }));
  const stops: Stop[] = [{ v: 0, t: 0 }, ...land.map((t, i) => ({ v: pos(i + 1), t: t - 14, d: 14, len: i + 1 }))];
  const pat = w(3, 'spot the pattern', 0);
  return (
    <>
      <Table rows={rows} head={w(0, 'table')} glow={pat} />
      <Fig c={A_T} arcs={arcs} dots={dots} stops={stops} />
      <Chip x={1480} y={300} center start={pat} color={AMB} size={52}>Spot the pattern?</Chip>
    </>
  );
};

// ---------- solution 1: pairs ----------
const PAIR_Y = [232, 360, 488];
const SolPairs: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const rows: RowT[] = [0, 1, 2, 3, 4, 5].map(() => ({ j: -100, m: -100, l: -100 }));
  const dimOdd = w(3, 'only');
  const arcs: ArcS[] = [1, 2, 3, 4, 5, 6].map((n) => ({ a: pos(n - 1), b: pos(n), t: -100, d: 1, c: col(n), dimAt: n % 2 ? dimOdd : INF }));
  const dots: DotS[] = [1, 2, 3, 4, 5, 6].map((n) => ({ v: pos(n), t: -100, c: col(n), dimAt: n % 2 ? dimOdd : INF, glow: n % 2 && n < 6 ? w(2, 'positive') : undefined, glowC: GRN }));
  const stepT = [w(0, 'one step', 0, -2), w(0, 'one step', 0, 6), w(0, 'one step', 0, 14)];
  const pairT = [w(0, 'right then'), w(0, 'left and'), w(0, 'each pair')];
  const bT = [w(0, 'pair', 0), w(0, 'pair', 0, 8), w(0, 'pair', 0, 16)];
  const RX = 800;
  const ex = w(1, 'jump six', 1);
  return (
    <>
      <Table rows={rows} head={-100} dimOdd={dimOdd} ring={w(2, 'positive')} />
      <Fig c={A_T} arcs={arcs} dots={dots} stops={[{ v: -3, t: 0 }]}>
        {[0, 1, 2].map((p) => <StepArrow key={p} x1={X(A_T, -p) - (p === 0 ? 28 : 0)} x2={X(A_T, -p - 1)} y={A_T.y + 34} t={stepT[p]} end={L4} />)}
      </Fig>
      {/* L1: pair brackets and tags */}
      {[0, 1, 2].map((p) => (
        <Win key={p} from={bT[p]} to={L2}>
          <div style={{ position: 'absolute', left: 716, top: ROW_Y(2 * p + 1) + 4, width: 14, height: 120, borderRadius: 7, background: VIO, opacity: 0.85 }} />
        </Win>
      ))}
      <EqSplit x={748} y={PAIR_Y[0]} end={L2} parts={[[T`1 - 2 = -1`, pairT[0] + 60]]} />
      <EqSplit x={748} y={PAIR_Y[1]} end={L2} parts={[[T`3 - 4 = -1`, pairT[1] + 60]]} />
      <EqSplit x={748} y={PAIR_Y[2]} end={L2} parts={[[T`5 - 6 = -1`, pairT[2] + 20]]} />
      <Chip x={1280} y={360} start={w(0, 'one step')} end={L2} color={VIO} soft>one step left</Chip>
      {/* L2: even rule */}
      <Win from={w(1, 'after')} to={INF}>
        <div style={{ position: 'absolute', left: RX, top: 225, width: 1060, height: 262, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      </Win>
      <Label x={RX + 30} y={235} center={false} start={w(1, 'even jump')} color={VIO} weight={900}>after an even jump:</Label>
      <EqSplit x={RX + 30} y={298} parts={[[W('lands on'), w(1, 'frog sits')], [T`-\dfrac{n}{2}`, w(1, 'minus half')], [W('(n = jump number)'), w(1, 'jump number')]]} />
      <EqSplit x={RX + 30} y={415} parts={[[W('jump 6 →'), ex], [T`-3`, w(1, 'minus three')]]} lastColor={VIO} />
      {/* L3: odd rule */}
      <Win from={w(2, 'after')} to={INF}>
        <div style={{ position: 'absolute', left: RX, top: 502, width: 1060, height: 92, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      </Win>
      <Label x={RX + 30} y={518} center={false} start={w(2, 'odd jump')} color={GRN} weight={900}>after an odd jump: positive</Label>
      {/* L4 banner */}
      <Chip x={RX} y={130} start={w(3, 'only')} color={VIO} size={52}>only even jumps can land below {'−'}10</Chip>
    </>
  );
};
const StepArrow: React.FC<{ x1: number; x2: number; y: number; t: number; end?: number }> = ({ x1, x2, y, t, end = INF }) => {
  const f = useCurrentFrame();
  if (f < t || f >= end) return null;
  const p = ease(f, t, 10);
  const xe = x1 + (x2 - x1) * p;
  return (
    <g opacity={0.95}>
      <line x1={x1} x2={xe} y1={y} y2={y} stroke={VIO} strokeWidth={8} strokeLinecap="round" />
      <polygon points={`${xe - 20},${y - 13} ${xe - 20},${y + 13} ${xe - 38},${y}`} fill={VIO} opacity={p > 0.8 ? 1 : 0} transform={`translate(${(x2 > x1 ? 1 : -1) * 0},0)`} />
    </g>
  );
};

// ---------- solution 1: count ----------
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const c = CFG_B;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end6 = lineEnd(scene, 5);
  const a20 = w(0, 'lands on minus', 2, -14);
  const a22 = w(1, 'lands on minus', 2, -17);
  const l3 = [-12, -13];
  const t3: number[] = [w(2, 'twenty-four'), w(2, 'twenty-six')];
  for (let k = 14; k <= 19; k++) t3.push(w(2, 'and so on') + (k - 14) * 4);
  t3.push(w(2, 'forty'));
  const v3 = [-12, -13, -14, -15, -16, -17, -18, -19, -20];
  void l3;
  const stops: Stop[] = [
    { v: 10, t: 0 },
    { v: -10, t: a20, d: 14, len: 20 },
    { v: 11, t: L2 - 14, d: 12, hp: 40 },
    { v: -11, t: a22, d: 17, len: 22 },
    ...v3.map((v, i) => ({ v, t: t3[i] - 6, d: 6, hp: 30 })),
  ];
  const dots: DotS[] = [
    { v: -10, t: a20 + 14, c: VIO },
    { v: -11, t: a22 + 17, c: VIO, ring: OK, ringT: w(1, 'first one below') },
    ...v3.map((v, i) => ({ v, t: t3[i], c: VIO })),
  ];
  const tk = Array.from({ length: 9 }, (_, i) => L5 + 10 + i * 6.5);
  const hot: DotS[] = tk.map((t, i) => ({ v: -11 - i, t, c: VIO, glow: t, glowC: AMB }));
  hot.push({ v: -20, t: L6 + 2, c: VIO, glow: L6 + 2, glowC: OK });
  const labs: LabS[] = [
    { v: -11, t: w(1, 'eleven'), c: VIO, row: 1, end: L4 + 40 },
    { v: -12, t: t3[0], text: '24', c: VIO, up: 1, end: L4 },
    { v: -13, t: t3[1], text: '26', c: VIO, up: 2, end: L4 },
    { v: -20, t: t3[8], text: '40', c: VIO, up: 1, end: L4 },
    { v: -20, t: w(2, 'minus twenty'), c: VIO, row: 0 },
  ];
  const cnt = tk.filter((t) => f >= t).length;
  const x1 = X(c, -20) - 8, x2 = X(c, -11) + 8;
  const bt = w(3, 'minus eleven');
  const oB = f >= L6 ? pop(f, L6) : 0;
  return (
    <>
      <ChoiceRow x={330} y={125} size={50} greenAt={w(5, 'choice b')} />
      <Fig c={c} arcs={[{ a: 10, b: -10, t: a20, d: 14, c: VIO, end: L2 }, { a: 11, b: -11, t: a22, d: 17, c: VIO, end: L3 }]} dots={[...dots, ...hot]} labs={labs} stops={stops} frogFrom={a20} frogSize={58} />
      <Label x={960} y={268} start={a20} end={L2 + 6} color={VIO} size={52} weight={900}>jump 20</Label>
      <Label x={960} y={268} start={a22} end={L3} color={VIO} size={52} weight={900}>jump 22</Label>
      <Chip x={330} y={725} start={w(0, 'not less')} end={L2} color={RED} size={48}>{'−10'} is not less than {'−10'} {'✗'}</Chip>
      <Chip x={380} y={730} start={w(1, 'first one below')} end={L3} color={OK} soft size={48}>first one below!</Chip>
      {/* L4: bracket + tag */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, bt, 10) * (1 - ease(f, L5 + 40, 10)) }}>
        <path d={`M ${x1} ${c.y + 140} L ${x1} ${c.y + 156} L ${x2} ${c.y + 156} L ${x2} ${c.y + 140}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinejoin="round" />
      </svg>
      <EqSplit x={(x1 + x2) / 2} y={c.y + 166} center end={L5 + 40} parts={[[W('−11,'), bt], [W('−12, …,'), w(3, 'twelve')], [W('−20'), w(3, 'twenty')]]} color={VIO} />
      {/* L5/L6: counter */}
      <Win from={L5} to={INF}>
        <div style={{ position: 'absolute', left: 1250, top: 250, width: 480, height: 230, boxSizing: 'border-box', background: '#fff', border: `6px solid ${f >= L6 ? OK : AMB}`, borderRadius: 32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: f >= L6 ? OK : INK, fontSize: f >= L6 ? 190 : 150, transform: f >= L6 ? `scale(${Math.min(1.12, oB)})` : undefined }}>
          {f >= L6 ? '10' : f >= L5 + 72 ? '…?' : cnt > 0 ? cnt : ''}
        </div>
      </Win>
      <Tick at={tk} />
      <Confetti x={1490} y={360} start={L6} seed={7} />
      <Chime start={end6} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const c = CFG_B;
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const pt: number[] = [];
  for (let v = 4; v <= 19; v++) pt[v] = w(1, 'all the way') + (v - 4) * 2.3;
  const posDots: DotS[] = [
    { v: 1, t: w(1, 'one'), c: GRN }, { v: 2, t: w(1, 'two'), c: GRN }, { v: 3, t: w(1, 'three'), c: GRN },
    ...Array.from({ length: 16 }, (_, i) => ({ v: i + 4, t: pt[i + 4], c: GRN })),
    { v: 20, t: w(1, 'to twenty', 1), c: GRN },
  ];
  const nt: number[] = [];
  for (let v = 3; v <= 19; v++) nt[v] = w(2, 'all the way') + (v - 3) * 2.3;
  const negDots: DotS[] = [
    { v: -1, t: w(2, 'minus one'), c: VIO }, { v: -2, t: w(2, 'minus two'), c: VIO },
    ...Array.from({ length: 17 }, (_, i) => ({ v: -(i + 3), t: nt[i + 3], c: VIO})),
    { v: -20, t: w(2, 'to minus twenty', 2), c: VIO },
  ];
  const posAll = posDots;
  const glowD: DotS[] = Array.from({ length: 10 }, (_, i) => ({ v: -11 - i, t: w(3, 'count the spots') + i, c: VIO, glow: w(3, 'count the spots') + i, glowC: AMB }));
  const dimD: DotS[] = Array.from({ length: 10 }, (_, i) => ({ v: -1 - i, t: w(4, 'take away'), c: GREY, r: 12 }));
  const labs: LabS[] = [
    { v: 1, t: posAll[0].t, c: GRN, row: 1 }, { v: 2, t: posAll[1].t, c: GRN, row: 2 }, { v: 3, t: posAll[2].t, c: GRN, row: 1 },
    { v: 20, t: posAll[posAll.length - 1].t, c: GRN },
    { v: -1, t: negDots[0].t, c: VIO, row: 1, end: L5 }, { v: -2, t: negDots[1].t, c: VIO, row: 2, end: L5 },
    { v: -20, t: negDots[negDots.length - 1].t, c: VIO, row: 0 },
  ];
  const b1 = [X(c, -20) - 8, X(c, -11) + 8];
  const b2 = [X(c, -10) - 8, X(c, -1) + 8];
  const bt4 = w(3, 'from minus');
  const bt5 = w(4, 'from minus');
  const fo = (a: number, to: number) => ease(f, a, 10) * (1 - ease(f, to, 10));
  return (
    <>
      <Fig c={c} dots={[...posAll, ...negDots, ...glowD, ...dimD]} labs={labs} stops={[{ v: 0, t: 0 }]} frogSize={58} />
      <EqSplit x={960} y={140} center end={L6} parts={[[W('Every landing spot:'), w(0, 'mark')], [W('all 40'), w(0, 'forty')]]} />
      <Chip x={960} y={235} center start={w(3, 'exactly once')} end={L5} color={OK} soft>each spot hit exactly once</Chip>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path opacity={fo(bt4, L5)} d={`M ${b1[0]} ${c.y + 140} L ${b1[0]} ${c.y + 156} L ${b1[1]} ${c.y + 156} L ${b1[1]} ${c.y + 140}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
        <path opacity={fo(bt5, L6)} d={`M ${b2[0]} ${c.y + 140} L ${b2[0]} ${c.y + 156} L ${b2[1]} ${c.y + 156} L ${b2[1]} ${c.y + 140}`} fill="none" stroke={GREY} strokeWidth={7} strokeLinejoin="round" />
      </svg>
      <EqSplit x={(b1[0] + b1[1]) / 2} y={c.y + 166} center end={L5} parts={[[W('−11'), w(3, 'minus eleven')], [W('to −20'), w(3, 'to minus twenty', 0)]]} color={INK} />
      <EqSplit x={(b2[0] + b2[1]) / 2} y={c.y + 166} center end={L6} parts={[[W('−1'), w(4, 'minus one')], [W('to −10'), w(4, 'to minus ten')]]} color={GREY} />
      <EqSplit x={1150} y={230} end={L6} parts={[[W('20 spots left of 0'), w(4, 'twenty spots')]]} />
      <EqSplit x={1150} y={320} end={L6} parts={[[T`20 - 10 =`, w(4, 'take away the ten')], [T`10`, w(4, 'ten again', 0)]]} lastColor={OK} />
      <Chip x={1150} y={410} start={w(4, 'again')} end={L6} color={OK} size={56}>10 again!</Chip>
      <Label x={960} y={175} start={L6} color={GRN} weight={900} size={56}>When to use it</Label>
      <Chip x={960} y={270} center start={w(5, 'when each')} color={GRN} soft>each spot hit just once</Chip>
      <Chip x={960} y={375} center start={w(5, 'count spots')} color={VIO}>{'→'} count spots, not jumps</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; letter: string; val: string; a0: number; a1?: number; strikeAt?: number }> = ({ x, y, letter, val, a0, a1 = INF, strikeAt = INF }) => {
  const f = useCurrentFrame();
  const act = ease(f, a0, 8) * (1 - ease(f, a1, 8));
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 870, height: 215, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: 0.35 + 0.65 * act, ...fadeUp(f, 0, 10) }} />
      <div style={{ position: 'absolute', left: x + 30, top: y + 24, fontSize: 64, fontWeight: 900, color: RED, opacity: 0.4 + 0.6 * act, whiteSpace: 'nowrap' }}>{letter} <span style={{ color: INK }}>{val}</span></div>
      <Strike x={x + 105} y={y + 62} w={val.length * 36 + 18} start={strikeAt} />
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const c = CFG_M;
  const [L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const CX = [60, 990], CY = [120, 350];
  // base spots
  const base: DotS[] = [...Array.from({ length: 20 }, (_, i) => ({ v: i + 1, t: -100, c: '#c6ccda', r: 8 })), ...Array.from({ length: 20 }, (_, i) => ({ v: -(i + 1), t: -100, c: '#c6ccda', r: 8 }))];
  // L2 layer: all even jumps
  const e0 = w(1, 'every even');
  const evenDots: DotS[] = Array.from({ length: 20 }, (_, i) => ({ v: -(i + 1), t: e0 + i * 1.6, c: VIO, end: L3 }));
  const greyD: DotS[] = Array.from({ length: 10 }, (_, i) => ({ v: -(i + 1), t: w(1, 'minus one') + i, c: GREY, r: 12, end: L3 }));
  // L3 layer: spots of jumps 22..40
  const d0 = w(2, 'twenty-two');
  const d1 = w(2, 'forty');
  const jDots: DotS[] = [];
  for (let n = 22; n <= 40; n++) {
    const t = d0 + ((n - 22) / 18) * (d1 - d0);
    jDots.push({ v: pos(n), t, c: col(n), end: L5 });
  }
  const gl = w(3, 'way over');
  const gD: DotS[] = Array.from({ length: 9 }, (_, i) => ({ v: 12 + i, t: gl + i, c: GRN, glow: gl + i, glowC: GRN, end: L5 }));
  // fence
  const fx = (k: number) => 200 + k * 110;
  const f0 = w(5, 'dividing');
  return (
    <>
      <TrapCard x={CX[0]} y={CY[0]} letter="C" val="11" a0={0} a1={L2} strikeAt={w(0, "isn't")} />
      <TrapCard x={CX[1]} y={CY[0]} letter="E" val="20" a0={L2} a1={L3} strikeAt={-1 + INF} />
      <TrapCard x={CX[0]} y={CY[1]} letter="D" val="19" a0={L3} a1={L5} />
      <TrapCard x={CX[1]} y={CY[1]} letter="A" val="9" a0={L5} strikeAt={w(5, 'add one')} />
      {/* C */}
      <EqSplit x={CX[0] + 250} y={CY[0] + 24} end={INF} parts={[[W('includes jump 20'), w(0, 'includes')]]} size={64} />
      <EqSplit x={CX[0] + 250} y={CY[0] + 112} parts={[[W('✗ not less than −10'), w(0, 'minus ten')]]} color={RED} size={64} />
      {/* E */}
      <EqSplit x={CX[1] + 250} y={CY[0] + 26} parts={[[W('20 even jumps'), w(1, 'twenty')]]} size={56} />
      <Strike x={CX[1] + 245} y={CY[0] + 62} w={270} start={w(1, 'but')} />
      <EqSplit x={CX[1] + 250} y={CY[0] + 82} parts={[[W('first 10 even jumps'), w(1, 'first ten')]]} size={64} />
      <EqSplit x={CX[1] + 250} y={CY[0] + 146} parts={[[W('−1 to −10: not below'), w(1, 'minus one')]]} size={62} color={RED} />
      {/* D */}
      <EqSplit x={CX[0] + 250} y={CY[1] + 30} parts={[[W('jumps'), w(2, 'from')], [W('22'), w(2, 'twenty-two')], [W('to'), w(2, 'to')], [W('40'), w(2, 'forty')], [W('= 19 jumps'), w(2, 'odd ones')]]} size={62} />
      <Strike x={CX[0] + 245} y={CY[1] + 66} w={560} start={w(3, 'positive')} />
      <EqSplit x={CX[0] + 250} y={CY[1] + 118} parts={[[W('odd jumps: positive'), w(3, 'odd')]]} color={OK} size={64} />
      {/* A */}
      <EqSplit x={CX[1] + 250} y={CY[1] + 18} parts={[[T`40`, w(4, 'forty')], [T`- 22`, w(4, 'twenty-two')], [T`= 18`, w(4, 'eighteen')]]} />
      <EqSplit x={CX[1] + 250} y={CY[1] + 108} parts={[[T`18 \div 2 =`, w(4, 'halved')], [T`9`, w(4, 'it')]]} />
      {/* miniature line */}
      <Fig c={c} dots={[...base, ...evenDots, ...greyD, ...jDots, ...gD]} end={L6} bndLabel zeroLabel stops={undefined} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(0, 'lands right') + 0, 8) * (1 - ease(f, L2, 8)) }}>
        <circle cx={X(c, -10)} cy={c.y} r={24} fill="none" stroke={RED} strokeWidth={6} />
        <circle cx={X(c, -10)} cy={c.y} r={12} fill={VIO} />
      </svg>
      <Label x={X(c, -10) + 150} y={c.y - 108} start={w(0, 'jump twenty')} end={L2} color={VIO} size={52} weight={900}>jump 20</Label>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(1, 'only reach'), 8) * (1 - ease(f, L3, 8)) }}>
        <path d={`M ${X(c, -10) - 8} ${c.y - 20} L ${X(c, -10) - 8} ${c.y - 38} L ${X(c, -1) + 8} ${c.y - 38} L ${X(c, -1) + 8} ${c.y - 20}`} fill="none" stroke={GREY} strokeWidth={7} strokeLinejoin="round" />
      </svg>
      {/* fence picture (A) */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L6, 10) }}>
        {Array.from({ length: 10 }, (_, k) => {
          const t = f0 + k * 4;
          const p = f >= t ? pop(f, t) : 0;
          const extra = k === 0 ? ease(f, w(5, 'add one'), 10) : 0;
          return (
            <g key={k} opacity={Math.min(1, p)}>
              <rect x={fx(k) - 8} y={770 - 90 * Math.min(1, p)} width={16} height={90 * Math.min(1, p)} rx={6} fill={k === 0 && extra > 0 ? OK : VIO} />
              {k > 0 && f >= w(5, 'gaps') + (k - 1) * 3 && <path d={`M ${fx(k - 1) + 14} 666 Q ${(fx(k - 1) + fx(k)) / 2} 622 ${fx(k) - 14} 666`} fill="none" stroke={GREY} strokeWidth={5} strokeLinecap="round" />}
            </g>
          );
        })}
        <rect x={fx(0) - 60} y={776} width={fx(9) - fx(0) + 120} height={6} rx={3} fill={MET} />
        <text x={fx(0)} y={836} textAnchor="middle" fontSize={48} fontWeight={900} fill={INK} opacity={ease(f, f0, 8)}>22</text>
        <text x={fx(9)} y={836} textAnchor="middle" fontSize={48} fontWeight={900} fill={INK} opacity={ease(f, f0 + 30, 8)}>40</text>
      </svg>
      <Chip x={1330} y={700} start={w(5, 'add one')} color={OK} size={50}>+1 for jump 22</Chip>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x?: number; y?: number; w: number; m?: number[] }> = ({ x = 60, y = 150, w, m = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, -30, 8) }}>
      Same frog, same rules. Of its <Hi on={m[0] ?? INF}>first 50 jumps</Hi>, how many land on a number <Hi on={m[1] ?? INF}>greater than 7</Hi>?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard y={240} w={1800} m={[wf(scene, 0, 'fifty'), wf(scene, 1, 'greater than')]} />
    <Fig c={CFG_C} stops={[{ v: 0, t: 0 }]} frogSize={60} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VCard y={240} w={1260} />
    <Fig c={C_P} stops={[{ v: 0, t: 0 }]} frogSize={56} thick={5} />
    <Countdown scene={scene} seconds={5} x={1620} y={620} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const c = CFG_C;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const t13 = w(2, 'seven', 0, 0), t15 = w(2, 'eight');
  const t1 = [w(1, 'on one', 1), w(1, 'on two', 1), w(1, 'on three', 1)];
  const dots: DotS[] = [
    ...[1, 2, 3].map((v, i) => ({ v, t: t1[i], c: GRN })),
    { v: 7, t: t13, c: GRN, ring: RED, ringT: w(2, "doesn't") },
    { v: 8, t: t15, c: GRN, ring: OK, ringT: t15 + 4 },
  ];
  const d0 = w(3, 'forty-nine');
  const d1 = w(3, 'twenty-five');
  const dots4: DotS[] = Array.from({ length: 16 }, (_, i) => ({ v: 9 + i, t: d0 + ((i + 1) / 17) * (d1 - d0 - 6) , c: GRN }));
  dots4.push({ v: 25, t: d1, c: GRN });
  const labs: LabS[] = [
    { v: 1, t: t1[0], c: GRN, row: 1 }, { v: 2, t: t1[1], c: GRN, row: 2 }, { v: 3, t: t1[2], c: GRN, row: 1 },
    { v: 8, t: t15, c: GRN, row: 1 },
    { v: 25, t: d1, c: GRN, row: 0 },
  ];
  const b0 = X(c, 8) - 8, b1 = X(c, 25) + 8;
  const bt = w(3, 'from eight');
  const half = ease(f, w(0, 'negative'), 14) * (1 - ease(f, L2, 10));
  return (
    <>
      <Fig c={c} dots={[...dots, ...dots4]} labs={labs} stops={[{ v: 0, t: 0 }]} frogSize={56} bandOn={t15} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={0} y={460} width={X(c, 0) - 30} height={230} fill={C.bg} opacity={0.75 * half} />
        <path d={`M ${b0} ${c.y + 140} L ${b0} ${c.y + 156} L ${b1} ${c.y + 156} L ${b1} ${c.y + 140}`} fill="none" stroke={GRN} strokeWidth={7} strokeLinejoin="round" opacity={ease(f, bt, 10) * (1 - ease(f, L5, 8))} />
        <text x={X(c, 7) - 14} y={c.y - 92} textAnchor="end" fontSize={48} fontWeight={900} fill={GRN} opacity={ease(f, t13 - 2, 8) * (1 - ease(f, L4, 8))}>jump 13</text>
        <text x={X(c, 8) + 14} y={c.y - 92} textAnchor="start" fontSize={48} fontWeight={900} fill={GRN} opacity={ease(f, w(2, 'fifteen'), 8) * (1 - ease(f, L4, 8))}>jump 15</text>
        <text x={X(c, 25) + 20} y={c.y - 40} textAnchor="end" fontSize={48} fontWeight={900} fill={GRN} opacity={ease(f, d1, 8) * (1 - ease(f, L5, 8))}>jump 49 {'→'} 25</text>
      </svg>
      <EqSplit x={60} y={150} end={L2} parts={[[W('even jumps → negative numbers,'), w(0, 'even')], [W('only odd jumps can work'), w(0, 'only')]]} size={64} color={VIO} />
      {/* L2 rows */}
      <Win from={L2} to={L4}>
        <EqSplit x={100} y={150} parts={[[W('jump 1 →'), w(1, 'jump one')], [W('1'), t1[0]]]} />
        <EqSplit x={100} y={235} parts={[[W('jump 3 →'), w(1, 'jump three')], [W('2'), t1[1]]]} />
        <EqSplit x={100} y={320} parts={[[W('jump 5 →'), w(1, 'jump five')], [W('3'), t1[2]]]} />
        <EqSplit x={960} y={150} parts={[[W('add 1:'), w(1, 'add one')], [T`n + 1`, w(1, 'add one', 0, 10)]]} />
        <EqSplit x={960} y={235} parts={[[W('halve:'), w(1, 'halve')], [T`\dfrac{n + 1}{2}`, w(1, 'halve', 0, 8)]]} />
      </Win>
      <Chip x={560} y={500} start={w(2, "doesn't")} end={L4} color={RED} size={48}>{'✗'} not greater</Chip>
      <Chip x={1330} y={330} start={t15 + 6} end={L4} color={OK} soft size={48}>first one inside!</Chip>
      <EqSplit x={(b0 + b1) / 2} y={c.y + 166} center end={L5} parts={[[W('8'), w(3, 'from eight')], [W('to 25'), w(3, 'to twenty-five')]]} color={GRN} />
      {/* L5 / L6 */}
      <EqSplit x={960} y={200} center end={L6} parts={[[T`25 -`, wf(scene, 4, 'twenty-five', 0, 0, 1)], [T`7`, wf(scene, 4, 'seven', 0, 0, 1)], [T`= \,?`, w(4, 'gives')]]} />
      <EqSplit x={960} y={300} center end={L6} parts={[[W('1 to 25, minus 1 to 7'), w(4, 'spots')]]} size={72} color={GREY} />
      <EqSplit x={960} y={200} center parts={[[T`25 - 7 =`, L6 - 1], [T`18`, L6 + 1]]} lastColor={OK} />
      <Chip x={1500} y={255} center start={L6 + 1} color={OK} size={92}>18 jumps</Chip>
      <Confetti x={1500} y={360} start={L6 + 1} seed={18} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <FrogSvg x={300} y={520} size={220} />
      </svg>
      <Label x={1110} y={190} start={wf(scene, 0, 'take a zigzag')} end={L2} size={64} weight={900}>Zigzag in pairs of jumps</Label>
      <Chip x={1110} y={330} center start={wf(scene, 0, 'a simple pattern')} end={L2} color={GRN} size={56}>a simple pattern pops out</Chip>
      <Label x={1110} y={190} start={wf(scene, 1, 'then check')} end={L3 + 400} size={64} weight={900} color={RED}>Check the edge</Label>
      <Chip x={1110} y={330} center start={wf(scene, 1, 'less than minus ten')} end={L3 + 400} color={RED} soft size={56}>less than {'−'}10: not {'−'}10 itself</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Leap on over to the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-table': SolTable,
  'sol1-pairs': SolPairs,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the frog's first five hops and the red -10 wall with a "?".
const TC: Cfg = { cx: 480, y: 330, ppu: 36, lo: -11, hi: 5, b: -10, hs: 0.8, bandTop: 220, pad: 60 };
export const Thumb: React.FC = () => {
  const arcs: ArcS[] = [1, 2, 3, 4, 5].map((n) => ({ a: pos(n - 1), b: pos(n), t: -100, d: 1, c: col(n), w: 9 }));
  const dots: DotS[] = [1, 2, 3, 4, 5].map((n) => ({ v: pos(n), t: -100, c: col(n), r: 13 }));
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Right,', 'Left,', 'Right\u2026']}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <svg width={660} height={600} viewBox="0 0 660 600" style={{ position: 'absolute', left: 0, top: 0 }}>
          <rect x={10} y={110} width={X(TC, -10) - 10} height={280} fill={RED} opacity={0.16} />
          <line x1={X(TC, -10)} x2={X(TC, -10)} y1={110} y2={390} stroke={RED} strokeWidth={9} strokeDasharray="20 14" />
          <text x={62} y={300} textAnchor="middle" fontSize={190} fontWeight={900} fill={RED}>?</text>
          <text x={X(TC, -10)} y={TC.y + 100} textAnchor="middle" fontSize={84} fontWeight={900} fill={RED}>{'\u221210'}</text>
          <rect x={10} y={TC.y - 5} width={640} height={10} rx={5} fill={MET} />
          {arcs.map((a, i) => {
            const xa = X(TC, a.a), xb = X(TC, a.b);
            return <path key={i} d={`M ${xa} ${TC.y - 12} A ${Math.abs(xb - xa) / 2} ${AH(TC, Math.abs(a.b - a.a))} 0 0 ${xb > xa ? 1 : 0} ${xb} ${TC.y - 12}`} fill="none" stroke={a.c} strokeWidth={9} strokeLinecap="round" />;
          })}
          {dots.map((d, i) => <circle key={i} cx={X(TC, d.v)} cy={TC.y} r={d.r} fill={d.c} />)}
          <FrogSvg x={X(TC, 3) + 10} y={TC.y - 18} size={110} />
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void ease;
