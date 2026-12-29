import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-four-points-three-gaps';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const RED = C.red;
const MET = '#8d9ab3';
const GREY = '#9aa3ad';
/** Point colours: A dark, B violet, C orange, D green. */
const PA = C.ink, PB = C.violet, PC = '#f07f13', PD = C.primary;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (its nth match, `skip` words in, plus `off`). Throws if it isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (match ${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const sg = (v: number) => (v < 0 ? `−${-v}` : `${v}`);
/** 0 → 1 → 0 bump of `d` frames from `s`. */
const bump = (f: number, s: number, d: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- building blocks ----------
type Part = [string, number];
/** KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, lastColor = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: 'translateX(-50%)', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ opacity: ease(f, s, 8) }}><Tex tex={t} size={size} color={i === parts.length - 1 ? lastColor : C.ink} /></span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; left?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 52, left = false, solid = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${left ? '0' : '-50%'}) scale(${pop(f, start)})`, transformOrigin: left ? '0 50%' : '50% 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start = -100, end = INF, size = 48, color = C.ink, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: 'center', transform: 'translateX(-50%)', whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - w / 2, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dim?: number; dimTo?: number; children: React.ReactNode }> = ({ from = -100, to = INF, dim = INF, dimTo = 0.25, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - (1 - dimTo) * ease(f, dim, 10)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x - 90, top: y - 90, width: 180, height: 180, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 12px 30px rgba(33, 196, 93, 0.35)' }}>{value}</div>;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);

/** A round point with its letter inside. */
const Pt: React.FC<{ x: number; y: number; t: string; c: string; r?: number; s?: number; o?: number }> = ({ x, y, t, c, r = 32, s = 1, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: c, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1, transform: `scale(${s})`, opacity: o, boxShadow: '0 3px 10px rgba(30,40,80,0.25)' }}>{t}</div>
);

// ---------- the number line (true scale, only after the pause) ----------
const U = 48;
const X = (v: number) => 960 + U * v;
type Lb = { v: number; c: string; from: number; to?: number };
/** Odd numbers, and far numbers that would touch a neighbour, are written one row lower. */
const low = (v: number) => v % 2 !== 0 || (v % 4 !== 0 && Math.abs(v) > 9);
/** Ticks at every whole number, grey numbers at the multiples of 4; `lab` colours (or adds) a number when it is said. */
const NL: React.FC<{ y: number; lab?: Lb[]; start?: number; bare?: boolean }> = ({ y, lab = [], start = -100, bare = false }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = lab.filter((l) => f >= l.from && f < (l.to ?? INF));
  const base = bare ? [0] : [-16, -12, -8, -4, 0, 4, 8, 12, 16];
  const all = [...new Set([...base, ...on.map((l) => l.v)])];
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 14) }}>
      <Svg>
        <line x1={64} x2={1856} y1={y} y2={y} stroke={MET} strokeWidth={8} strokeLinecap="round" />
        {!bare && Array.from({ length: 37 }, (_, i) => i - 18).map((v) => (
          <line key={v} x1={X(v)} x2={X(v)} y1={y - (v % 4 ? 11 : 18)} y2={y + (v % 4 ? 11 : 18)} stroke={MET} strokeWidth={4} />
        ))}
      </Svg>
      {all.map((v) => {
        const l = [...on].reverse().find((q) => q.v === v);
        return <div key={v} style={{ position: 'absolute', left: X(v) - 80, width: 160, top: y + (low(v) ? 82 : 32), textAlign: 'center', fontSize: 48, lineHeight: 1.2, fontWeight: l ? 900 : 700, color: l ? l.c : MET, opacity: l ? ease(f, l.from, 6) : 1 }}>{sg(v)}</div>;
      })}
    </div>
  );
};

/** One jump: an arc from number a to number b, height h, arrowhead at the landing; `n` = its length, written on top. `m` mirrors it (1 → −1). */
const Arc: React.FC<{ a: number; b: number; y: number; h: number; c: string; start: number; end?: number; n?: number; nEnd?: number; m?: number; r?: number; lift?: number; head?: boolean; dash?: boolean }> = ({ a, b, y, h, c, start, end = INF, n, nEnd = INF, m = 1, r = 34, lift = 0, head = true, dash = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const x1 = X(a * m), x2 = X(b * m), cx = (x1 + x2) / 2, y1 = y - r, y2 = y - r - lift, cy = y - r - 2 * h;
  const L = Math.hypot(x2 - cx, y2 - cy), dx = (x2 - cx) / L, dy = (y2 - cy) / L;
  const bx = head ? x2 - dx * 24 : x2, by = head ? y2 - dy * 24 : y2;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      <Svg>
        <path d={`M ${x1} ${y1} Q ${cx} ${cy} ${bx} ${by}`} fill="none" stroke={c} strokeWidth={8} strokeLinecap="round" {...(dash ? { opacity: p } : { pathLength: 1, strokeDasharray: '1 2', strokeDashoffset: 1 - p })} />
        {head && p > 0.9 && <polygon points={`${x2},${y2} ${x2 - dx * 32 - dy * 17},${y2 - dy * 32 + dx * 17} ${x2 - dx * 32 + dy * 17},${y2 - dy * 32 - dx * 17}`} fill={c} />}
      </Svg>
      {n !== undefined && f < nEnd && <div style={{ position: 'absolute', left: cx - 60, width: 120, top: y - r - h - 66 - lift / 2, textAlign: 'center', fontSize: 52, lineHeight: 1.1, fontWeight: 900, color: c, opacity: ease(f, start + 6, 8) * (1 - ease(f, nEnd - 7, 7)) }}>{n}</div>}
    </div>
  );
};

/** A point on the number line: with its letter, or a small dot. `ring` frames = amber halo pulses. */
const Dot: React.FC<{ v: number; y: number; t?: string; c: string; start?: number; end?: number; r?: number; ring?: number[]; ringFor?: number }> = ({ v, y, t = '', c, start = -100, end = INF, r = 32, ring = [], ringFor = 24 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const g = Math.max(0, ...ring.map((s) => bump(f, s, ringFor)));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 7, 7) }}>
      {g > 0.01 && <div style={{ position: 'absolute', left: X(v) - r - 12, top: y - r - 12, width: 2 * r + 24, height: 2 * r + 24, borderRadius: '50%', boxSizing: 'border-box', border: `9px solid ${C.amber}`, opacity: g }} />}
      <Pt x={X(v)} y={y} t={t} c={c} r={r} s={pop(f, start) * (1 + 0.15 * g)} />
    </div>
  );
};

// ---------- the tree of jumps ----------
type Path = [number, number, number];
const paths = (x: number, y: number, z: number): Path[] =>
  [-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [-1, 1].map((k): Path => [i * x, i * x + j * y, i * x + j * y + k * z])));
const PATHS = paths(5, 7, 4); // left jump on the left: D = −16, −8, −2, 6, −6, 2, 8, 16
const LX = (k: number) => 225 + 210 * k;
const ROW = [0, 90, 180, 280];
type TreeP = { y: number; bAt?: number; cAt?: number; dAt?: (d: number) => number; glow?: (k: number) => number; dimLeft?: number; hot?: number; use?: [number, number, number][] };
/** A → B → C → D as pills, left jump to the left. `glow(k)` 0..1 lights leaf k; `hot` = one whole path; `use` = [C value, from, to] being worked on. */
const Tree: React.FC<TreeP> = ({ y, bAt = -100, cAt = -100, dAt = () => -100, glow = () => 0, dimLeft = 1, hot, use = [] }) => {
  const f = useCurrentFrame();
  const node = (key: string, x: number, row: number, v: number, c: string, start: number, ks: number[], extra = 0) => {
    if (f < start) return null;
    const isHot = hot !== undefined && ks.includes(hot);
    const o = (hot !== undefined && !isHot ? 0.25 : 1) * (ks.every((k) => k < 4) ? dimLeft : 1);
    const g = Math.max(extra, isHot ? 1 : 0);
    return <div key={key} style={{ position: 'absolute', left: x - 65, top: y + ROW[row], width: 130, height: 64, boxSizing: 'border-box', borderRadius: 999, background: c, border: '4px solid #fff', outline: g > 0.01 ? `8px solid rgba(245,159,10,${g})` : 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, opacity: o, transform: `scale(${pop(f, start) * (1 + 0.08 * g)})` }}>{row === 0 ? 'A: 0' : sg(v)}</div>;
  };
  const edge = (key: string, x1: number, r1: number, x2: number, r2: number, c: string, start: number, ks: number[]) => {
    const p = ease(f, start - 10, 12);
    if (p <= 0) return null;
    const isHot = hot !== undefined && ks.includes(hot);
    const o = (hot !== undefined && !isHot ? 0.2 : 1) * (ks.every((k) => k < 4) ? dimLeft : 1);
    const ya = y + ROW[r1] + 56, yb = y + ROW[r2] + 8;
    return <line key={key} x1={x1} y1={ya} x2={x1 + (x2 - x1) * p} y2={ya + (yb - ya) * p} stroke={c} strokeWidth={isHot ? 12 : 7} strokeLinecap="round" opacity={o} />;
  };
  const Bx = (i: number) => LX(4 * i + 1.5), Cx = (j: number) => LX(2 * j + 0.5);
  const kB = (i: number) => [0, 1, 2, 3].map((q) => 4 * i + q), kC = (j: number) => [2 * j, 2 * j + 1];
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Svg>
        {[0, 1].map((i) => edge(`b${i}`, 960, 0, Bx(i), 1, PB, bAt, kB(i)))}
        {[0, 1, 2, 3].map((j) => edge(`c${j}`, Bx(j >> 1), 1, Cx(j), 2, PC, cAt, kC(j)))}
        {PATHS.map((p, k) => edge(`d${k}`, Cx(k >> 1), 2, LX(k), 3, PD, dAt(p[2]), [k]))}
      </Svg>
      {node('a', 960, 0, 0, PA, -100, [0, 1, 2, 3, 4, 5, 6, 7])}
      {[0, 1].map((i) => node(`b${i}`, Bx(i), 1, PATHS[4 * i][0], PB, bAt, kB(i)))}
      {[0, 1, 2, 3].map((j) => {
        const v = PATHS[2 * j][1];
        const u = use.find((q) => q[0] === v);
        return node(`c${j}`, Cx(j), 2, v, PC, cAt, kC(j), u ? ease(f, u[1], 8) * (1 - ease(f, u[2] - 8, 8)) : 0);
      })}
      {PATHS.map((p, k) => node(`d${k}`, LX(k), 3, p[2], PD, dAt(p[2]), [k], glow(k)))}
      {([['B', 1, PB, bAt], ['C', 2, PC, cAt], ['D', 3, PD, Math.min(...PATHS.map((p) => dAt(p[2])))]] as const).map(([t, r, c, s]) => (
        <Label key={t} x={95} y={y + ROW[r] + 3} start={s} color={c} size={50}>{t}</Label>
      ))}
    </div>
  );
};

// ---------- the question card, the choices, the loose figure ----------
type Gaps = [number, number, number];
const MAIN: Gaps = [5, 7, 4];
const VAR: Gaps = [2, 9, 7];
/** The prompt. `on` = frames at which the start / "A is at 0" / each distance / the question appear (the variant reads them out). */
const QCard: React.FC<{ gaps?: Gaps; on?: [number, number, number, number, number, number] }> = ({ gaps = MAIN, on = [-100, -100, -100, -100, -100, -100] }) => {
  const f = useCurrentFrame();
  const S = (i: number, node: React.ReactNode) => <span style={{ opacity: ease(f, on[i], 8) }}>{node}</span>;
  const m = (t: string) => <Tex tex={t} size={48} />;
  return (
    <div style={{ position: 'absolute', left: 60, top: 122, width: 1800, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36 }}>
      {S(0, <>Four different points {m('A')}, {m('B')}, {m('C')}, {m('D')} lie on a number line, not necessarily in that order. </>)}
      {S(1, <>{m('A')} is at {m('0')}, </>)}
      {S(2, <>{m(`AB=${gaps[0]}`)}, </>)}
      {S(3, <>{m(`BC=${gaps[1]}`)}, </>)}
      {S(4, <>and {m(`CD=${gaps[2]}`)}. </>)}
      {S(5, <>How many different numbers could be at {m('D')}?</>)}
    </div>
  );
};

const CHOICES = ['4', '6', '7', '8', '16'];
const ChoiceRow: React.FC<{ pulses?: number[] }> = ({ pulses }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 382, display: 'flex', gap: 26, whiteSpace: 'nowrap' }}>
      {CHOICES.map((c, i) => {
        const pv = pulses ? bump(f, pulses[i], 26) : 0;
        return (
          <div key={c} style={{ background: C.card, border: `4px solid ${pv > 0.01 ? C.violet : 'transparent'}`, borderRadius: 18, padding: '4px 28px', fontSize: 52, fontWeight: 900, boxShadow: '0 3px 12px rgba(30,40,80,0.10)', transform: `scale(${1 + 0.08 * pv})` }}>
            <span style={{ color: MET, fontWeight: 700, fontSize: 48 }}>({'ABCDE'[i]})</span> {c}
          </div>
        );
      })}
    </div>
  );
};

/** Before the pause: three loose bars, all the SAME length (not to scale), and an unmarked line with A at 0; B, C, D float above it. */
const FL = 1090; // where A sits
const Fig: React.FC<{ gaps?: Gaps; drop?: number; bars?: Gaps; dPulse?: number }> = ({ gaps = MAIN, drop = -100, bars = [-100, -100, -100], dPulse = INF }) => {
  const f = useCurrentFrame();
  const d = ease(f, drop, 16);
  const bob = (k: number) => 6 * Math.sin(f / 18 + k * 1.7);
  const names = [['A', PA, 'B', PB], ['B', PB, 'C', PC], ['C', PC, 'D', PD]];
  const dp = bump(f, dPulse, 40);
  return (
    <>
      {names.map(([p, cp, q, cq], i) => {
        if (f < bars[i]) return null;
        const y = 548 + 104 * i;
        return (
          <div key={i} style={{ position: 'absolute', inset: 0, opacity: ease(f, bars[i], 8) }}>
            <div style={{ position: 'absolute', left: 110, top: y - 5, width: 420, height: 10, background: MET }} />
            <Pt x={110} y={y} t={p} c={cp} /><Pt x={530} y={y} t={q} c={cq} />
            <div style={{ position: 'absolute', left: 275, top: y - 36, width: 90, height: 72, borderRadius: 18, background: C.card, border: `4px solid ${MET}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900 }}>{gaps[i]}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 790, top: 736, width: 600, height: 8, borderRadius: 4, background: MET }} />
      <Pt x={FL - 260 * (1 - d)} y={590 + 150 * d + bob(0) * (1 - d)} t="A" c={PA} />
      <Pt x={970} y={590 + bob(1)} t="B" c={PB} />
      <Pt x={1110} y={590 + bob(2)} t="C" c={PC} />
      <Pt x={1250} y={590 + bob(3)} t="D" c={PD} s={1 + 0.35 * dp} />
      <Label x={1322} y={556} size={60} color={PD}>?</Label>
      <Label x={FL} y={776} start={drop + 12} size={52}>0</Label>
    </>
  );
};

// ---------- intro, question, asked, pauses ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 0, 'where');
  const pts: [string, string][] = [['A', PA], ['B', PB], ['C', PC], ['D', PD]];
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 676, width: 1400, height: 10, borderRadius: 5, background: MET }} />
      {pts.map(([t, c], k) => (
        <div key={t} style={{ position: 'absolute', left: 480 + 320 * k, top: 500 + 12 * Math.sin(f / 16 + k * 1.7), transform: `scale(${2 * Math.min(1.1, pop(f, k * 5)) * (k === 3 ? 1 + 0.12 * bump(f, q, 40) : 1)})` }}><Pt x={0} y={0} t={t} c={c} /></div>
      ))}
      <Label x={1565} y={440} start={q} size={110} color={PD}>?</Label>
      <Label x={960} y={220} start={q} size={92}>Where could <span style={{ color: PD }}>D</span> be?</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <ChoiceRow pulses={['four', 'six', 'seven', 'eight', 'sixteen'].map((w) => wf(scene, 4, w))} />
    <Fig drop={wf(scene, 2, 'a is')} bars={[wf(scene, 3, 'five'), wf(scene, 3, 'seven'), wf(scene, 3, 'four')]} dPulse={wf(scene, 4, 'at d', 1)} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const f = useCurrentFrame();
  const a = wf(scene, 0, 'how');
  return (
    <>
      <QCard /><ChoiceRow />
      <Fig dPulse={wf(scene, 1, 'd')} />
      <Win from={0} to={L1}>
        <div style={{ position: 'absolute', left: 1480, top: 595, width: 340 * ease(f, a, 18), height: 12, background: C.amber }} />
        <Svg><circle cx={1480} cy={601} r={20} fill={GREY} /><circle cx={1820} cy={601} r={20} fill={GREY} /></Svg>
        <Label x={1650} y={640} start={a} color={C.amber} size={52}>how far apart</Label>
      </Win>
      <Label x={1650} y={570} start={wf(scene, 1, 'different')} w={400} size={56} color={PD}>How many places for D?</Label>
    </>
  );
};

/** The countdown, a little smaller so it stays clear of a two-line caption. */
const Ring: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.86)', transformOrigin: '1640px 380px' }}><Countdown scene={scene} seconds={5} x={1640} y={644} tick={TICK} /></div>
);
const Pause1: SceneComponent = ({ scene }) => (
  <><QCard /><ChoiceRow /><Fig /><Ring scene={scene} /></>
);
const Pause2: SceneComponent = ({ scene }) => (
  <><QCard gaps={VAR} /><YourTurn /><Fig gaps={VAR} /><Ring scene={scene} /></>
);

// ---------- solution 1 ----------
const HB = 80, HC = 170, HD = 64; // arc heights
const Tree1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 650;
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const b1 = wf(scene, 1, 'at five', 1), b2 = wf(scene, 1, 'negative five');
  const c1 = wf(scene, 2, 'twelve'), c2 = wf(scene, 2, 'negative two'), c3 = wf(scene, 3, 'two'), c4 = wf(scene, 3, 'negative twelve');
  const l = wf(scene, 0, 'left'), r = wf(scene, 0, 'right');
  const side = (d: number, s: number) => {
    const p = ease(f, s, 12), x = 960 + d * (50 + 230 * p);
    return f < s ? null : <Svg><line x1={960 + d * 50} x2={x - d * 24} y1={Y - 80} y2={Y - 80} stroke={PB} strokeWidth={12} strokeLinecap="round" /><polygon points={`${x},${Y - 80} ${x - d * 36},${Y - 102} ${x - d * 36},${Y - 58}`} fill={PB} /></Svg>;
  };
  const gap = (k: number, t: string, c: string, on: number, off: number) => {
    const g = ease(f, on, 8) * (1 - ease(f, off, 8));
    return <div style={{ position: 'absolute', left: 560 + 400 * k, top: 140, transform: `translateX(-50%) scale(${1 + 0.12 * g})`, background: C.card, border: `5px solid ${g > 0.01 ? c : C.line}`, borderRadius: 22, padding: '4px 30px' }}><Tex tex={t} size={56} color={g > 0.5 ? c : C.ink} /></div>;
  };
  return (
    <>
      {gap(0, 'AB=5', PB, wf(scene, 1, 'five'), L2)}
      {gap(1, 'BC=7', PC, wf(scene, 2, 'seven'), INF)}
      {gap(2, 'CD=4', PD, INF, INF)}
      <NL y={Y} start={wf(scene, 0, 'start')} lab={[{ v: 0, c: PA, from: wf(scene, 0, 'start') }, { v: 5, c: PB, from: b1 }, { v: -5, c: PB, from: b2 }, { v: 12, c: PC, from: c1 }, { v: -2, c: PC, from: c2 }, { v: 2, c: PC, from: c3 }, { v: -12, c: PC, from: c4 }]} />
      <Win to={b1 - 10}>
        {side(-1, l)}{side(1, r)}
        <Label x={820} y={Y - 170} start={l} size={56} color={PB}>left</Label>
        <Label x={1100} y={Y - 170} start={r} size={56} color={PB}>right</Label>
      </Win>
      <Win dim={L2}>
        <Arc a={0} b={5} y={Y} h={HB} c={PB} start={b1 - 12} n={5} nEnd={L2} />
        <Arc a={0} b={-5} y={Y} h={HB} c={PB} start={b2 - 12} n={5} nEnd={L2} />
      </Win>
      <Win dim={L3}>
        <Arc a={5} b={12} y={Y} h={HC} c={PC} start={c1 - 12} n={7} nEnd={L3} />
        <Arc a={5} b={-2} y={Y} h={HC} c={PC} start={c2 - 12} n={7} nEnd={L3} />
      </Win>
      <Arc a={-5} b={2} y={Y} h={HC} c={PC} start={c3 - 12} n={7} />
      <Arc a={-5} b={-12} y={Y} h={HC} c={PC} start={c4 - 12} n={7} />
      <Dot v={0} y={Y} t="A" c={PA} start={wf(scene, 0, 'start')} />
      <Dot v={5} y={Y} t="B" c={PB} start={b1} ring={[wf(scene, 2, 'if')]} ringFor={50} />
      <Dot v={-5} y={Y} t="B" c={PB} start={b2} ring={[L3 + 2]} ringFor={50} />
      {([[12, c1], [-2, c2], [2, c3], [-12, c4]] as const).map(([v, s]) => <Dot key={v} v={v} y={Y} t="C" c={PC} start={s} ring={[wf(scene, 3, 'four')]} ringFor={40} />)}
      <Chip x={960} y={274} start={wf(scene, 3, 'four')} color={PC} solid size={56}>C: 4 possible places</Chip>
    </>
  );
};

const List1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 684;
  const L = (i: number) => at(scene, i);
  const dT: Record<number, number> = {
    16: wf(scene, 0, 'sixteen'), 8: wf(scene, 0, 'eight'), 2: wf(scene, 1, 'at two', 1), [-6]: wf(scene, 1, 'negative six'),
    6: wf(scene, 2, 'six'), [-2]: wf(scene, 2, 'negative two'), [-8]: wf(scene, 3, 'negative eight'), [-16]: wf(scene, 3, 'negative sixteen'),
  };
  const use: [number, number, number][] = [[12, wf(scene, 0, 'twelve'), L(1)], [-2, wf(scene, 1, 'negative two'), L(2)], [2, wf(scene, 2, 'two'), L(3)], [-12, wf(scene, 3, 'negative twelve'), L(4)]];
  const sorted = PATHS.map((p) => p[2]).sort((a, b) => a - b);
  const m0 = wf(scene, 4, 'two of');
  const pAt = (d: number) => m0 + 11 * sorted.indexOf(d);
  // line 5: the path 0, 5, 12, 8 first, then the other seven
  const h0 = wf(scene, 5, 'a b'), h1 = wf(scene, 5, 'so'), hEnd = L(6);
  const order = [6, 7, 5, 4, 3, 2, 1, 0];
  const hot = f < h0 || f >= hEnd ? undefined : f < h1 ? 6 : order[Math.min(7, 1 + Math.floor((f - h1) / 8))];
  const hp = hot === undefined ? [] : [0, ...PATHS[hot]];
  const hc = [PA, PB, PC, PD];
  const ans = L(7), end = lineEnd(scene, 7);
  return (
    <>
      <Tree y={136} dAt={(d) => dT[d]} use={use} hot={hot} glow={(k) => bump(f, pAt(PATHS[k][2]), 22)} />
      <NL y={Y} lab={[{ v: 0, c: PA, from: -100 }, ...[5, -5].map((v) => ({ v, c: PB, from: -100 })), ...[12, -2, 2, -12].map((v) => ({ v, c: PC, from: -100 })), ...Object.entries(dT).map(([v, from]) => ({ v: Number(v), c: PD, from }))]} />
      {use.map(([c, , to], i) => (
        <Win key={c} to={to + (i === 3 ? 20 : 4)}>
          {[4, -4].map((s) => <Arc key={s} a={c} b={c + s} y={Y} h={HD} c={PD} start={dT[c + s] - 12} n={4} r={26} />)}
        </Win>
      ))}
      <Dot v={0} y={Y} c={PA} r={18} />
      {[5, -5].map((v) => <Dot key={v} v={v} y={Y} c={PB} r={18} />)}
      {[12, -2, 2, -12].map((v) => <Dot key={v} v={v} y={Y} c={PC} r={24} />)}
      {sorted.map((v) => <Dot key={v} v={v} y={Y} c={PD} r={16} start={dT[v]} ring={[pAt(v)]} ringFor={22} />)}
      {hp.map((v, i) => <Pt key={i} x={X(v)} y={Y - 66} t={'ABCD'[i]} c={hc[i]} />)}
      <Chip x={60} y={122} left start={L(6)} end={ans} color={PD}>places for D: ?</Chip>
      <Chip x={60} y={122} left start={ans} color={OK} solid>choice D ✓</Chip>
      <Confetti x={1740} y={215} start={end} seed={14} />
      <Badge x={1762} y={215} value="8" start={ans} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 650;
  const L = (i: number) => at(scene, i);
  const flip = wf(scene, 0, 'flip');
  const m = Math.cos(Math.PI * ease(f, flip, 42));
  const one: [string, string, number, number, number, number][] = [['B', PB, 0, 5, HB, 5], ['C', PC, 5, 12, HC, 7], ['D', PD, 12, 8, HD, 4]];
  const bAt = wf(scene, 1, 'five');
  const cAt = wf(scene, 2, 'b');
  const ds: [number, number, number, number][] = [ // C, D, frame, frame of its distance
    [12, 16, wf(scene, 2, 'sixteen'), wf(scene, 3, 'sixteen')], [12, 8, wf(scene, 2, 'eight'), wf(scene, 3, 'eight')],
    [-2, 2, wf(scene, 2, 'two'), wf(scene, 3, 'two')], [-2, -6, wf(scene, 2, 'negative six'), wf(scene, 3, 'six')],
  ];
  const fl = wf(scene, 4, 'flipped');
  const same = wf(scene, 0, 'every');
  const tip = wf(scene, 5, 'when', 0, 0, 1);
  return (
    <>
      <Win to={tip}>
        <NL y={Y} lab={[{ v: 0, c: PA, from: -100 }, { v: 5, c: PB, from: bAt, to: L(4) + 8 }, { v: 12, c: PC, from: cAt, to: L(4) + 8 }, { v: -2, c: PC, from: cAt + 6, to: L(4) + 8 }, ...ds.map((d) => ({ v: d[1], c: PD, from: d[2] })), ...ds.map((d, i) => ({ v: -d[1], c: PD, from: fl + 7 * i }))]} />
        <Win to={L(1)}>
          <Svg><line x1={960} x2={960} y1={300} y2={600} stroke={C.violet} strokeWidth={7} strokeDasharray="18 14" opacity={ease(f, flip, 10)} /></Svg>
          {[1, m].map((k, i) => (
            <div key={i} style={{ position: 'absolute', inset: 0, opacity: i === 0 ? 0.35 : 1 }}>
              {one.map(([t, c, a, b, h, n]) => <Arc key={t} a={a} b={b} y={Y} h={h} c={c} start={-100} m={k} n={i === 1 && Math.abs(m) < 0.95 ? undefined : n} />)}
              {one.map(([t, c, , b]) => <Pt key={t} x={X(b * k)} y={Y} t={t} c={c} />)}
            </div>
          ))}
          <Chip x={960} y={150} start={flip} color={C.violet}>flip the line around 0</Chip>
          <Chip x={960} y={256} start={same} color={OK} solid>same distances: 5, 7, 4 ✓</Chip>
        </Win>
        <Chip x={960} y={150} start={wf(scene, 1, 'count')} end={L(3)} color={PD}>1. count the places for D</Chip>
        <Chip x={960} y={256} start={wf(scene, 1, 'then')} end={L(3)} color={C.violet}>2. flip them</Chip>
        <Win to={L(4) + 8} dim={L(3)}>
          <Arc a={0} b={5} y={Y} h={HB} c={PB} start={bAt - 12} />
          <Arc a={5} b={12} y={Y} h={HC} c={PC} start={cAt - 12} />
          <Arc a={5} b={-2} y={Y} h={HC} c={PC} start={cAt - 6} />
          {ds.map(([c, d, s]) => <Arc key={d} a={c} b={d} y={Y} h={HD} c={PD} start={s - 12} />)}
        </Win>
        <Dot v={0} y={Y} t="A" c={PA} />
        <Dot v={5} y={Y} t="B" c={PB} start={bAt} end={L(4) + 8} />
        {[12, -2].map((v, i) => <Dot key={v} v={v} y={Y} t="C" c={PC} start={cAt + 6 * i} end={L(4) + 8} />)}
        {ds.map(([, d, s, q]) => <Dot key={d} v={d} y={Y} t="D" c={PD} start={s} ring={[q]} ringFor={34} />)}
        {ds.map(([, d], i) => <Dot key={d} v={-d} y={Y} t="D" c="#0a8f60" start={fl + 7 * i} />)}
        <Win from={L(3)} to={wf(scene, 4, 'is')}>
          <Label x={480} y={158} size={56}>Distance from 0:</Label>
          {ds.map(([, d, , q], i) => <Chip key={d} x={840 + 170 * i} y={150} start={q} color={PD} size={56}>{Math.abs(d)}</Chip>)}
          <Chip x={700} y={266} start={wf(scene, 3, 'all')} color={OK} solid>all different ✓</Chip>
          <Chip x={1220} y={266} start={wf(scene, 3, 'none')} color={OK} solid>none is 0 ✓</Chip>
        </Win>
        <EqSplit x={960} y={170} size={96} lastColor={OK} parts={[[T`4`, wf(scene, 4, 'four')], [T`{}\times 2`, wf(scene, 4, 'times')], [T`{}={}`, wf(scene, 4, 'is', 0, 0, 1)], [T`8`, wf(scene, 4, 'eight')]]} />
        <Chip x={960} y={330} start={wf(scene, 4, 'the same')} color={OK} solid>same count ✓</Chip>
      </Win>
      <Win from={tip}>
        <Label x={960} y={190} size={60} color={C.violet}>When to use the mirror</Label>
        <Svg>
          {[-1, 1].map((d) => {
            const p = ease(f, wf(scene, 5, d < 0 ? 'left' : 'right'), 12), x = 960 + d * (60 + 340 * p);
            return p > 0 && <g key={d}><line x1={960 + d * 60} x2={x - d * 26} y1={400} y2={400} stroke={PB} strokeWidth={14} strokeLinecap="round" /><polygon points={`${x},400 ${x - d * 42},374 ${x - d * 42},426`} fill={PB} /></g>;
          })}
        </Svg>
        <Pt x={960} y={400} t="A" c={PA} />
        <Chip x={960} y={500} start={wf(scene, 5, 'work')} color={PB} size={56}>left and right work the same way</Chip>
        <Chip x={960} y={620} start={wf(scene, 5, 'same')} color={OK} solid size={56}>count with B on the right, then double</Chip>
      </Win>
      <Chime start={wf(scene, 4, 'count')} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr: [string, string, number][] = [['A', '4', wf(scene, 0, 'b can')], ['B', '6', wf(scene, 1, 'but')], ['C', '7', wf(scene, 2, "can't")], ['E', '16', wf(scene, 3, 'but')]];
  const left = wf(scene, 0, 'b can');
  const br = wf(scene, 1, 'every');
  const pr = wf(scene, 2, 'flipped');
  const two = wf(scene, 3, 'two places');
  // chip and picture switch together, on the spoken number of the choice
  const T1 = wf(scene, 1, 'six'), T2 = wf(scene, 2, 'seven'), T3 = wf(scene, 3, 'sixteen');
  const on = [0, T1, T2, T3, INF];
  const HP: [number, number][] = [[2, 40], [6, 105], [8, 165], [16, 240]];
  return (
    <>
      {tr.map(([l, v, no], i) => {
        const act = f >= on[i] && f < on[i + 1];
        return (
          <div key={l} style={{ position: 'absolute', left: 465 + 330 * i, top: 132, transform: `translateX(-50%) scale(${act ? 1.08 : 0.95})`, opacity: act ? 1 : 0.35, whiteSpace: 'nowrap', background: C.card, border: `5px solid ${RED}`, borderRadius: 22, padding: '2px 26px', fontSize: 58, fontWeight: 900, color: RED }}>
            <span style={{ fontSize: 48, fontWeight: 700, color: MET }}>({l})</span> {v}{f >= no ? ' ✗' : ''}
          </div>
        );
      })}
      <Win to={T1}>
        <Tree y={350} dimLeft={0.12 + 0.88 * ease(f, left, 14)} glow={(k) => (k > 3 ? bump(f, wf(scene, 0, 'only') + 6 * (k - 4), 40) : bump(f, left + 6 * k, 40))} />
        <Chip x={1560} y={258} start={wf(scene, 0, 'right')} color={RED} size={50}>B right: 4 spots</Chip>
        <Chip x={360} y={258} start={left} color={OK} solid size={50}>B left: 4 more</Chip>
      </Win>
      <Win from={T1} to={T2}>
        <Tree y={250} glow={() => 0} bAt={br} cAt={wf(scene, 1, 'place')} dAt={() => wf(scene, 1, 'branches')} />
        <Label x={560} y={618} start={T1 + 6} size={50}>2 ways each: <span style={{ color: PB }}>B</span>, <span style={{ color: PC }}>C</span>, <span style={{ color: PD }}>D</span></Label>
        <EqSplit x={560} y={680} size={88} parts={[[T`2`, wf(scene, 1, 'two')], [T`{}+2`, wf(scene, 1, 'plus')], [T`{}+2`, wf(scene, 1, 'plus', 0, 0, 1)]]} />
        <Strike x={560} y={754} w={460} start={wf(scene, 1, 'but')} />
        <EqSplit x={1360} y={680} size={88} lastColor={OK} parts={[[T`2\times2\times2`, wf(scene, 1, 'branches')], [T`{}={}`, wf(scene, 1, 'so', 0, -14)], [T`8`, wf(scene, 1, 'so', 0, -14)]]} />
      </Win>
      <Win from={T2} to={T3}>
        <NL y={650} lab={[{ v: 0, c: PA, from: -100 }, ...HP.flatMap(([v]) => [v, -v].map((q) => ({ v: q, c: PD, from: -100 })))]} />
        {HP.map(([v, h], i) => <Arc key={v} a={-v} b={v} y={650} h={h} c={[C.violet, PC, C.blue, C.amber][i]} start={pr - 6 + 8 * i} r={26} head={false} dash />)}
        <Dot v={0} y={650} t="A" c={PA} ring={[wf(scene, 2, 'none')]} ringFor={50} />
        {HP.flatMap(([v]) => [v, -v]).map((v) => <Dot key={v} v={v} y={650} c={PD} r={20} />)}
        <Chip x={700} y={252} start={wf(scene, 2, 'pairs')} color={PD}>flipped pairs</Chip>
        <Chip x={1180} y={252} start={wf(scene, 2, 'count')} color={OK} solid>even count, not 7</Chip>
      </Win>
      <Win from={T3}>
        <NL y={650} bare lab={[{ v: 0, c: PA, from: -100 }]} />
        <EqSplit x={960} y={270} size={84} parts={[[T`2\times2\times2\times2=16`, two]]} />
        <Dot v={0} y={650} t="A" c={PA} ring={[wf(scene, 3, 'stays')]} ringFor={50} />
        {[-7, 7].map((v) => f >= two && (
          <div key={v}>
            <div style={{ position: 'absolute', left: X(v) - 40, top: 610, width: 80, height: 80, borderRadius: '50%', boxSizing: 'border-box', border: `6px dashed ${GREY}`, background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: GREY, opacity: ease(f, two, 8) }}>A</div>
            <Label x={X(v)} y={500} start={wf(scene, 3, 'but')} size={80} color={RED}>✗</Label>
          </div>
        ))}
        <Chip x={960} y={440} start={wf(scene, 3, 'a stays')} color={OK} solid size={56}>A stays at 0</Chip>
      </Win>
    </>
  );
};

// ---------- your turn ----------
const YourTurn: React.FC = () => <Chip x={60} y={384} left start={-100} color={C.primary} solid size={56}>Your turn!</Chip>;
const Variant: SceneComponent = ({ scene }) => {
  const g: Gaps = [wf(scene, 1, 'two'), wf(scene, 1, 'nine'), wf(scene, 1, 'seven')];
  const a = wf(scene, 0, 'a is');
  return (
    <>
      <QCard gaps={VAR} on={[wf(scene, 0, 'again'), a, ...g, at(scene, 2)]} />
      <YourTurn />
      <Fig gaps={VAR} drop={a} bars={g} dPulse={wf(scene, 2, 'd')} />
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 650;
  const L = (i: number) => at(scene, i);
  const b = wf(scene, 0, 'two'), c1 = wf(scene, 0, 'eleven'), c2 = wf(scene, 0, 'negative seven');
  const ds: [number, number, number][] = [[11, 18, wf(scene, 1, 'eighteen')], [11, 4, wf(scene, 1, 'four')], [-7, 0, wf(scene, 1, 'zero')], [-7, -14, wf(scene, 1, 'negative fourteen')]];
  const no = wf(scene, 2, 'taken'), cross = wf(scene, 2, 'cross');
  const fl = wf(scene, 3, 'flip');
  const mir: [number, number][] = [[-18, fl], [-4, fl + 14], [14, fl + 28]];
  const ans = L(5), end = lineEnd(scene, 5);
  const keep = [wf(scene, 3, 'eighteen'), wf(scene, 3, 'four'), 0, wf(scene, 3, 'negative fourteen')];
  const pAt = (k: number) => wf(scene, 4, 'none') + 7 * k;
  const zeroGone = L(3);
  const slot = (i: number, v: number, s: number, dead = false) => {
    if (f < s) return null;
    const g = Math.max(bump(f, pAt(i > 2 ? i - 1 : i), 20), i < 4 ? bump(f, keep[i], 26) : 0) * (dead ? 0 : 1);
    return (
      <div key={v} style={{ position: 'absolute', left: 390 + 190 * i - 75, top: 150, width: 150, height: 80, boxSizing: 'border-box', borderRadius: 22, background: dead && f >= cross ? '#fff' : i > 3 ? '#0a8f60' : PD, border: dead && f >= cross ? `5px solid ${RED}` : '4px solid #fff', color: dead && f >= cross ? RED : '#fff', outline: g > 0.01 ? `8px solid rgba(245,159,10,${g})` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, transform: `scale(${pop(f, s)})` }}>
        {sg(v)}
        {dead && f >= cross && <div style={{ position: 'absolute', left: 5, top: 30, width: 130 * ease(f, cross, 10), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-20deg)' }} />}
      </div>
    );
  };
  return (
    <>
      <NL y={Y} lab={[{ v: 0, c: PA, from: -100 }, { v: 2, c: PB, from: b, to: fl }, { v: 11, c: PC, from: c1, to: fl }, { v: -7, c: PC, from: c2, to: fl }, ...ds.filter((d) => d[1]).map((d) => ({ v: d[1], c: PD, from: d[2] })), ...mir.map(([v, from]) => ({ v, c: PD, from }))]} />
      <Win to={L(1) + 8}>
        <Arc a={0} b={2} y={Y} h={50} c={PB} start={b - 12} n={2} nEnd={c1 - 4} />
        <Arc a={2} b={11} y={Y} h={190} c={PC} start={c1 - 12} n={9} nEnd={L(1)} />
        <Arc a={2} b={-7} y={Y} h={190} c={PC} start={c2 - 12} n={9} nEnd={L(1)} />
      </Win>
      <Win to={fl}>
        {ds.map(([c, d, s]) => <Arc key={d} a={c} b={d} y={Y} h={d === 0 ? 125 : 95} c={PD} start={s - 12} end={d === 0 ? zeroGone : INF} n={7} lift={d === 0 ? 68 : 0} />)}
      </Win>
      <Label x={215} y={156} start={ds[0][2]} size={56} color={PD}>D:</Label>
      <Dot v={0} y={Y} t="A" c={PA} ring={[no]} ringFor={60} />
      <Dot v={2} y={Y} t="B" c={PB} start={b} end={fl} />
      <Dot v={11} y={Y} t="C" c={PC} start={c1} end={fl} />
      <Dot v={-7} y={Y} t="C" c={PC} start={c2} end={fl} />
      {ds.map(([, d, s], i) => d === 0
        ? <Dot key={d} v={0} y={Y - 66} t="D" c={PD} start={s} end={zeroGone} />
        : <Dot key={d} v={d} y={Y} t="D" c={PD} start={s} ring={[keep[i], pAt(i > 2 ? i - 1 : i)]} />)}
      {mir.map(([v, s], i) => <Dot key={v} v={v} y={Y} t="D" c="#0a8f60" start={s} ring={[pAt(3 + i)]} />)}
      <Label x={X(0) + 78} y={Y - 148} start={no} end={zeroGone} size={92} color={RED}>✗</Label>
      <Chip x={960} y={262} start={no} end={zeroGone} color={RED} size={52}>A is already at 0</Chip>
      {ds.map(([, d, s], i) => slot(i, d, s, d === 0))}
      {mir.map(([v, s], i) => slot(4 + i, v, s))}
      <Chip x={1340} y={262} start={fl} end={ans} color={C.violet} size={52}>flipped: 3 more</Chip>
      <Confetti x={960} y={400} start={end} seed={7} />
      <Badge x={960} y={400} value="6" start={ans} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const e = wf(scene, 0, 'each');
  const d = wf(scene, 0, 'two');
  const f = useCurrentFrame();
  return (
    <>
      {([['A', PA, 'B', PB], ['B', PB, 'C', PC], ['C', PC, 'D', PD]] as const).map(([p, cp, q, cq], i) => (
        <Win key={p} from={e + 6 * i}>
          <div style={{ position: 'absolute', left: 390 + 460 * i, top: 246, width: 220, height: 10, background: MET }} />
          <Pt x={390 + 460 * i} y={251} t={p} c={cp} /><Pt x={610 + 460 * i} y={251} t={q} c={cq} />
          <Label x={500 + 460 * i} y={310} start={d + 5 * i} size={56} color={cq}>left / right</Label>
        </Win>
      ))}
      <EqSplit x={960} y={420} size={110} parts={[[T`2\times2\times2`, wf(scene, 0, 'multiply')]]} />
      <Chip x={960} y={620} start={wf(scene, 0, 'check')} color={OK} solid size={60}>then check every spot {f >= wf(scene, 0, 'spot') ? '✓' : ''}</Chip>
      <SignOff start={at(scene, 1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Pause1,
  'sol1-tree': Tree1, 'sol1-list': List1, sol2: Sol2, traps: Traps,
  variant: Variant, try2: Pause2, 'variant-answer': VarAnswer, recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

/** YouTube thumbnail: A fixed at 0, D floating with a "?". No jumps, no places. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How many', <span key="s" style={{ color: RED }}>spots?</span>]}>
    <svg width={640} height={560} viewBox="0 0 640 560" fontWeight={900} textAnchor="middle">
      <line x1={20} x2={620} y1={400} y2={400} stroke={MET} strokeWidth={14} strokeLinecap="round" />
      <circle cx={190} cy={400} r={66} fill={PA} /><text x={190} y={432} fontSize={92} fill="#fff">A</text>
      <text x={190} y={550} fontSize={92} fill={C.ink}>0</text>
      <circle cx={400} cy={150} r={92} fill={PD} /><text x={400} y={194} fontSize={128} fill="#fff">D</text>
      <text x={555} y={215} fontSize={190} fill={RED}>?</text>
    </svg>
  </ThumbFrame>
);
