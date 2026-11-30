import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-confetti-strip-cuts';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const TEAL = '#0cc281';
const PAPER = '#fff4d6';
const EDGE = '#e0b85c';
const TINTS = ['#ff6fa5', '#ffc83d', '#3cc8e8', '#a98bff', '#4ddc9a'];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (words.json: whisper timestamps snapped to the WAV's pauses). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- small building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number; gap?: number }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, end = INF, gap = 22,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={color} />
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Drifting confetti bits (deterministic). */
const Bits: React.FC<{ n?: number; seed?: number; speed?: number; x0?: number; x1?: number }> = ({ n = 24, seed = 1, speed = 1.1, x0 = 0, x1 = 1920 }) => {
  const f = useCurrentFrame();
  const rand = mulberry32(seed);
  return (
    <Svg>
      {range(n).map((i) => {
        const bx = x0 + rand() * (x1 - x0);
        const by = rand() * 900;
        const sp = 0.6 + rand() * 0.8;
        const rot = rand() * 360;
        const w = 16 + rand() * 14;
        const y = ((by + f * speed * sp) % 980) + 60;
        const x = bx + Math.sin(f / 28 + i) * 26;
        return <rect key={i} x={x} y={y} width={w} height={w * 0.55} rx={3} fill={TINTS[i % 5]} opacity={0.75} transform={`rotate(${rot + f * 3 * sp} ${x} ${y})`} />;
      })}
    </Svg>
  );
};

/** Scissors glyph for inside an <svg>; tips point along +x before `rot` (90 = tips point down). */
const Scissors: React.FC<{ x: number; y: number; rot?: number; s?: number; open?: number }> = ({ x, y, rot = 90, s = 1, open = 12 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[open, -open].map((a, i) => (
      <g key={i} transform={`rotate(${a})`}>
        <path d="M-8 -9 L150 -2 L150 2 L-8 9 Z" fill="#d4dae8" stroke="#8d9ab3" strokeWidth={3} strokeLinejoin="round" />
        <path d="M0 0 L-72 0" stroke={i ? VIO : '#ff6fa5'} strokeWidth={12} strokeLinecap="round" />
        <circle cx={-100} cy={0} r={27} fill="none" stroke={i ? VIO : '#ff6fa5'} strokeWidth={12} />
      </g>
    ))}
    <circle r={9} fill="#8d9ab3" />
  </g>
);

/** A dashed cut line that draws downward. */
const CutLine: React.FC<{ x: number; y0: number; y1: number; start: number; end?: number; color?: string; draw?: number }> = ({ x, y0, y1, start, end = INF, color = VIO, draw = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, draw);
  return (
    <Svg>
      <line x1={x} x2={x} y1={y0} y2={y0 + (y1 - y0) * p} stroke={color} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)} />
    </Svg>
  );
};

// ---------- the folding strip (top view) ----------
const NSL = 80;
/** The paper strip folded in half n times (x0..x0+1600 open); fold k starts at folds[k] and unfolds at unfold[k]. A solid packet when done. */
const FoldStrip: React.FC<{ x0?: number; y: number; folds: number[]; unfold?: number[]; dur?: number; h?: number }> = ({ x0 = 160, y, folds, unfold, dur = 24, h = 80 }) => {
  const f = useCurrentFrame();
  const n = folds.length;
  const ps = folds.map((s, k) => ease(f, s, dur) * (unfold ? 1 - ease(f, unfold[k], dur) : 1));
  const pos = (u: number) => {
    let x = u, rank = 0, lift = 0;
    for (let k = 0; k < n; k++) {
      const c = 1600 / 2 ** (k + 1);
      if (x > c + 1e-6) {
        rank += ps[k];
        lift += 16 * Math.sin(Math.PI * ps[k]);
        x = c + (x - c) * Math.cos(Math.PI * ps[k]);
      }
    }
    return { x, rank, lift };
  };
  const sl = range(NSL).map((i) => {
    const a = pos(i * 20).x, b = pos(i * 20 + 20).x, m = pos(i * 20 + 10);
    return { i, x: Math.min(a, b), w: Math.abs(a - b), rank: m.rank, lift: m.lift };
  }).filter((s) => s.w > 0.3).sort((p, q) => p.rank - q.rank || p.i - q.i);
  const tot = ps.reduce((p, q) => p + q, 0);
  const maxX = Math.max(...sl.map((s) => s.x + s.w));
  const t = 8 * tot;
  return (
    <Svg>
      {t > 0.5 && <rect x={x0 + t} y={y + t * 0.6} width={maxX} height={h} rx={6} fill={EDGE} />}
      {sl.map((s) => (
        <rect key={s.i} x={x0 + s.x} y={y - s.lift} width={s.w + 0.8} height={h} fill={`hsl(43 100% ${92 - 3.5 * s.rank}%)`} />
      ))}
      <rect x={x0} y={y} width={1600} height={h} rx={6} fill="none" stroke={EDGE} strokeWidth={4} opacity={1 - Math.min(1, tot * 4)} />
      {t > 0.5 && <rect x={x0} y={y} width={maxX} height={h} rx={6} fill="none" stroke={EDGE} strokeWidth={4} opacity={Math.min(1, tot * 4)} />}
    </Svg>
  );
};

type MarkSpec = { x: number; color: string; start: number };
const CUT1 = [230, 490, 630, 890, 1030, 1290, 1430, 1690];
const CUT2 = [310, 410, 710, 810, 1110, 1210, 1510, 1610];
const CREASES = [360, 560, 760, 960, 1160, 1360, 1560];

/** The open strip with creases, cut marks and (optional) tinted pieces. x in 160..1760 coordinates, scaled to w. */
const OpenStrip: React.FC<{ x0?: number; y: number; w?: number; h?: number; creases?: number; marks?: MarkSpec[]; bounds?: number[]; tints?: number; show?: number }> = ({
  x0 = 160, y, w = 1600, h = 80, creases = INF, marks = [], bounds = [], tints = INF, show = -99,
}) => {
  const f = useCurrentFrame();
  if (f < show) return null;
  const sx = (x: number) => x0 + ((x - 160) / 1600) * w;
  const bs = [160, ...[...bounds].sort((p, q) => p - q), 1760];
  return (
    <Svg>
      <rect x={x0} y={y} width={w} height={h} rx={6} fill={PAPER} stroke={EDGE} strokeWidth={4} />
      {tints < INF && bs.slice(0, -1).map((b, i) => (
        <rect key={i} x={sx(b)} y={y} width={sx(bs[i + 1]) - sx(b)} height={h} fill={TINTS[i % 5]} opacity={0.6 * ease(f, tints + i * 3, 8)} />
      ))}
      {CREASES.map((c) => (
        <line key={c} x1={sx(c)} x2={sx(c)} y1={y + 4} y2={y + h - 4} stroke="#9aa3b5" strokeWidth={3} strokeDasharray="8 7" opacity={ease(f, creases, 10)} />
      ))}
      {marks.map((m, i) => {
        if (f < m.start) return null;
        const p = Math.min(1, pop(f, m.start));
        const cx = sx(m.x);
        return <line key={i} x1={cx} x2={cx} y1={y - 12 * p} y2={y + h + 12 * p} stroke={m.color} strokeWidth={w < 800 ? 5 : 7} strokeLinecap="round" />;
      })}
    </Svg>
  );
};

// ---------- question card and choices ----------
const CARD: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontWeight: 600, lineHeight: 1.4 };
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...CARD, left: x, top: y, width: w, fontSize: sz, ...fadeUp(f, 0, 8) }}>
      A long strip of paper is folded in half 3 times. Then straight cuts are made across the folded strip, each through all the layers. What is the {mk(m1, 'smallest number of cuts')} that gives {mk(m2, 'at least 60 pieces')} after unfolding?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y: number; w: number; sz: number; m1?: number; m2?: number }> = ({ x = 60, y, w, sz, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...CARD, left: x, top: y, width: w, fontSize: sz, ...fadeUp(f, 0, 8) }}>
      Fold a long strip in half {mk(m1, '4 times')}. Then cut straight across through every layer. What is the smallest number of cuts that gives {mk(m2, 'at least 81 pieces')}?
    </div>
  );
};
const CHOICES = ['7', '8', '9', '10', '15'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const chipAt = wf(scene, 0, 'sixty');
  const open = 6 + 8 * Math.abs(Math.sin(f / 9));
  return (
    <>
      <Bits n={22} seed={3} />
      <FoldStrip y={470} folds={[40]} dur={32} />
      <Svg>
        <Scissors x={560} y={300 + 8 * Math.sin(f / 12)} rot={90} s={1.5} open={open} />
      </Svg>
      <CutLine x={560} y0={410} y1={600} start={30} />
      <div style={{ position: 'absolute', left: 1180, top: 440, opacity: ease(f, chipAt, 10), transform: `scale(${0.9 + 0.1 * ease(f, chipAt, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 90, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>≥ 60 pieces?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const fs = [L2 + 36, L2 + 66, L2 + 94];
  const pulses = ['seven', 'eight', 'nine', 'ten', 'fifteen'].map((w) => wf(scene, 4, w));
  void f;
  return (
    <>
      <FoldStrip y={140} folds={fs} />
      {fs.map((s, k) => (
        <Chip key={k} x={1000} y={132} start={s + 20} end={k < 2 ? fs[k + 1] + 20 : INF} color={VIO} soft size={52}>fold {k + 1}</Chip>
      ))}
      <CutLine x={220} y0={112} y1={250} start={wf(scene, 2, 'cuts')} />
      <CutLine x={310} y0={112} y1={250} start={wf(scene, 2, 'through')} />
      <QCard y={290} w={1800} sz={50} m1={wf(scene, 3, 'smallest')} m2={wf(scene, 3, 'at least')} />
      <ChoiceRow x={120} y={660} size={54} pulses={pulses} />
      <div style={{ display: 'none' }}>{L3}</div>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <QCard w={1800} sz={48} y={125} />
      <ChoiceRow x={60} y={455} size={52} />
      <FoldStrip y={640} folds={[-99, -99, -99]} />
      <Svg>
        <Scissors x={270} y={668} rot={90} s={0.55} open={9} />
      </Svg>
      <CutLine x={270} y0={630} y1={780} start={wf(scene, 0, 'across')} color={VIO} />
      <Label x={560} y={650} center={false} start={wf(scene, 0, 'edge')} end={L2} size={52} color={VIO}>edge to edge, through every layer</Label>
      <Chip x={560} y={640} start={wf(scene, 1, 'fewest')} color={GRN} soft size={52}>fewest cuts → 60 or more pieces, opened flat</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={140} />
    <ChoiceRow x={60} y={560} size={52} />
    <FoldStrip y={700} folds={[-99, -99, -99]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: layers (side view) ----------
const Layers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sp = [0, wf(scene, 1, 'one fold'), wf(scene, 1, 'two folds'), wf(scene, 1, 'two folds'), wf(scene, 1, 'three folds'), wf(scene, 1, 'three folds'), wf(scene, 1, 'three folds'), wf(scene, 1, 'three folds')];
  const cutAt = wf(scene, 2, 'snip');
  const base = 650, pitch = 32, cx = 620, lw = 720;
  return (
    <>
      <Label x={960} y={160} start={wf(scene, 0, 'each fold')} size={64} weight={900}>each fold doubles the layers</Label>
      <Svg>
        {range(8).map((j) => {
          if (f < sp[j]) return null;
          const p = ease(f, sp[j] + j * 2, 16);
          const y = base - j * pitch;
          return <rect key={j} x={cx - lw / 2 + (1 - p) * 300} y={y - (1 - p) * 60} width={lw} height={22} rx={11} fill={`hsl(43 100% ${92 - 2.5 * j}%)`} stroke={EDGE} strokeWidth={4} opacity={p} />;
        })}
      </Svg>
      <Label x={cx} y={base + 76} start={20} size={48} color={C.muted}>the strip, seen from the side</Label>
      <Label x={1180} y={340} center={false} start={wf(scene, 1, 'two', 0)} size={64} weight={900}>1 fold: 2</Label>
      <Label x={1180} y={430} center={false} start={wf(scene, 1, 'four')} size={64} weight={900}>2 folds: 4</Label>
      <Label x={1180} y={520} center={false} start={wf(scene, 1, 'eight')} size={64} weight={900} color={GRN}>3 folds: 8</Label>
      <CutLine x={cx + 120} y0={base - 8 * pitch - 40} y1={base + 40} start={cutAt} draw={22} />
      <Svg>
        {f >= cutAt - 10 && <Scissors x={cx + 120} y={220 + 320 * ease(f, cutAt, 22)} rot={90} s={0.9} open={10} />}
      </Svg>
      <Chip x={1180} y={620} start={wf(scene, 2, 'eight')} color={GRN} size={56}>8 layers per cut</Chip>
    </>
  );
};

// ---------- solution 1: one cut ----------
const OneCut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 470;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const mStart = L2 + 90;
  const marks: MarkSpec[] = CUT1.map((x, i) => ({ x, color: VIO, start: mStart + i * 8 }));
  const nMarks = marks.filter((m) => f >= m.start).length;
  const s1 = wf(scene, 2, 'one slice'), s2 = wf(scene, 2, 'each extra');
  const gap1 = ease(f, s1 + 20, 12), gap2 = ease(f, s2 + 20, 12);
  const pieces = [[1100, 1380, 0], [1380, 1520, 1], [1520, 1660, 2]];
  const dx = (i: number) => (i === 0 ? -14 * gap1 : i === 1 ? 14 * gap1 - 12 * gap2 : 14 * gap1 + 12 * gap2);
  const loafO = ease(f, L3 - 4, 10) * (1 - ease(f, L4, 8));
  return (
    <>
      <FoldStrip y={Y} folds={[-99, -99, -99]} unfold={[78, 64, 50]} />
      {f < 50 && (
        <>
          <Svg>
            {f > 4 && <Scissors x={230} y={400 + 40 * ease(f, 6, 14)} rot={90} s={0.9} open={9} />}
          </Svg>
          <CutLine x={230} y0={420} y1={600} start={8} end={48} />
        </>
      )}
      <OpenStrip y={Y} show={102} creases={104} marks={marks} tints={wf(scene, 3, 'nine')} bounds={CUT1} />
      {/* the open strip is drawn over the folding strip once everything is unfolded */}
      <Label x={160} y={360} center={false} start={mStart} end={L3} size={56} weight={900} color={VIO}>marks: {nMarks}</Label>
      <div style={{ position: 'absolute', inset: 0, opacity: loafO }}>
        <Svg>
          <rect x={1100} y={190} width={560} height={120} rx={46} fill="#00000000" />
          {pieces.map(([a, b], i) => (
            <rect key={i} x={a + dx(i)} y={190} width={b - a} height={120} rx={i === 0 ? 46 : i === 2 ? 46 : 8} fill="#e6b068" stroke="#b97d34" strokeWidth={5} opacity={i === 1 && f < s1 ? 0 : 1} />
          ))}
          {f < s1 && <rect x={1100} y={190} width={560} height={120} rx={46} fill="#e6b068" stroke="#b97d34" strokeWidth={5} />}
          <rect x={1130} y={204} width={500} height={22} rx={11} fill="#f3cd97" opacity={0.7} />
        </Svg>
        <Label x={1380} y={335} start={wf(scene, 2, 'two')} size={52} weight={900}>1 slice → 2 chunks</Label>
      </div>
      <EqSplit x={960} y={640} center size={64} parts={[
        ['8', wf(scene, 3, 'eight')],
        ['+\\,1', wf(scene, 3, 'plus')],
        ['=\\,9\\ \\text{pieces}', wf(scene, 3, 'nine')],
      ]} />
    </>
  );
};

// ---------- solution 1: many cuts ----------
const PIECES = [9, 17, 25, 33, 41, 49, 57, 65];
const COLX = (i: number) => 420 + 190 * i;
const Many: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 125;
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const t2 = wf(scene, 0, 'eight');
  const marks: MarkSpec[] = [
    ...CUT1.map((x) => ({ x, color: VIO, start: -99 })),
    ...CUT2.map((x, i) => ({ x, color: TEAL, start: t2 + i * 5 })),
  ];
  const nMarks = 8 + CUT2.filter((_, i) => f >= t2 + i * 5).length;
  // [cut cell, pieces cell] appearance frames
  const cellT: [number, number][] = [
    [0, 0],
    [wf(scene, 0, 'second'), wf(scene, 0, 'seventeen')],
    [wf(scene, 1, 'twenty-five', 0, -4), wf(scene, 1, 'twenty-five')],
    [wf(scene, 1, 'thirty-three', 0, -4), wf(scene, 1, 'thirty-three')],
    [wf(scene, 1, 'forty-one', 0, -4), wf(scene, 1, 'forty-one')],
    [wf(scene, 1, 'forty-nine', 0, -4), wf(scene, 1, 'forty-nine')],
    [wf(scene, 2, 'seven'), wf(scene, 2, 'fifty-seven')],
    [wf(scene, 3, 'one more'), wf(scene, 3, 'sixty-five')],
  ];
  const cuts = ['1', '2', '3', '4', '5', '6', '7', '?'];
  const reveal = L6;
  // bar value: step up to each pieces cell
  const barV = interpolate(f, [0, ...cellT.slice(1).flatMap(([, pt]) => [pt, pt + 16])], [9, ...PIECES.slice(1).flatMap((v, i) => [PIECES[i], v])], clamp);
  const X60 = 300 + 60 * 17;
  const cell = (i: number, row: 0 | 1) => {
    const s = cellT[i][row];
    if (f < s) return null;
    const p = pop(f, s);
    const bad = i === 6 && row === 0 && f >= wf(scene, 3, 'aren\'t');
    const q = i === 7 && row === 0;
    const showEight = q && f >= reveal;
    const col = bad ? RED : showEight ? OK : q ? VIO : C.ink;
    return (
      <div key={`${i}-${row}`} style={{ position: 'absolute', left: COLX(i) - 80, top: row === 0 ? 310 : 392, width: 160, height: 70, boxSizing: 'border-box', borderRadius: 18, background: showEight ? 'rgba(33,196,93,0.16)' : '#fff', border: `4px solid ${bad ? RED : showEight ? OK : q ? VIO : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: col, transform: `scale(${Math.min(1.1, p)})`, opacity: ease(f, s, 6), boxShadow: showEight ? `0 0 ${24 * Math.sin(Math.PI * Math.min(1, (f - reveal) / 30))}px ${OK}` : undefined }}>
          {showEight ? '8' : row === 0 ? cuts[i] : String(PIECES[i])}
          {bad && row === 0 ? ' ✗' : ''}
        </div>
      );
  };
  const glow = f >= L5 && f < reveal ? 0.5 + 0.5 * Math.sin((f - L5) / 5) : 0;
  return (
    <>
      <OpenStrip y={Y} creases={-99} marks={marks} />
      <Label x={160} y={225} center={false} start={t2} size={52} weight={900} color={TEAL}>marks: {nMarks}</Label>
      <Chip x={720} y={218} start={wf(scene, 1, 'adds eight')} color={GRN} soft size={52}>+8 per cut</Chip>
      <Label x={70} y={318} center={false} start={0} size={48} color={C.muted}>cuts</Label>
      <Label x={70} y={400} center={false} start={0} size={48} color={C.muted}>pieces</Label>
      {range(8).map((i) => [cell(i, 0), cell(i, 1)])}
      {glow > 0 && <div style={{ position: 'absolute', left: COLX(7) - 94, top: 296, width: 188, height: 98, borderRadius: 26, border: `6px solid ${AMB}`, opacity: glow, background: 'rgba(245,159,10,0.14)' }} />}
      <EqSplit x={960} y={478} center size={60} end={L4} parts={[
        ['8 \\times 7', wf(scene, 2, 'eight')],
        ['=\\,56', wf(scene, 2, 'fifty-six')],
        ['\\Rightarrow\\; 56 + 1', wf(scene, 2, 'plus')],
        ['=\\,57', wf(scene, 2, 'fifty-seven')],
      ]} />
      <EqSplit x={960} y={478} center size={60} parts={[
        ['57', wf(scene, 3, 'fifty-seven')],
        ['+\\,8', wf(scene, 3, 'eight', 1)],
        ['=\\,65', wf(scene, 3, 'sixty-five')],
      ]} />
      {f >= L3 && (
        <Svg>
          <rect x={300} y={640} width={1200} height={44} rx={22} fill="#e8eaf1" />
          <rect x={300} y={640} width={Math.max(8, barV * 17)} height={44} rx={22} fill={barV > 60 ? OK : GRN} />
          {f >= wf(scene, 2, 'sixty') && <line x1={X60} x2={X60} y1={620} y2={704} stroke={RED} strokeWidth={6} />}
        </Svg>
      )}
      <Label x={X60} y={566} start={wf(scene, 2, 'sixty')} size={52} weight={900} color={RED}>60</Label>
      <Label x={1296} y={696} start={wf(scene, 2, 'three')} end={L5} size={52} weight={900} color={RED}>3 short</Label>
      <ChoiceRow x={300} y={740} size={54} start={L5} greenAt={wf(scene, 5, 'choice')} />
      {f >= reveal && <Confetti x={COLX(7)} y={345} start={reveal} seed={5} />}
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- solution 2 ----------
const AX = (v: number) => 175 + 25 * v; // right edge of the v-th piece
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const b0 = wf(scene, 2, 'seven');
  const blocks = range(7).map((i) => b0 + i * 5);
  const one = wf(scene, 3, 'one');
  return (
    <>
      <Svg>
        <line x1={AX(0) - 10} x2={1850} y1={510} y2={510} stroke="#8d9ab3" strokeWidth={6} strokeLinecap="round" />
        {f >= wf(scene, 0, 'one piece') - 4 && (
          <rect x={AX(0)} y={430} width={25 * ease(f, wf(scene, 0, 'one piece') - 4, 10)} height={70} fill={TINTS[0]} stroke="#fff" strokeWidth={2} />
        )}
        {blocks.map((s, i) => f >= s && (
          <g key={i} transform={`translate(0 ${-(1 - Math.min(1, pop(f, s))) * 40})`} opacity={ease(f, s, 6)}>
            <rect x={AX(1) + 200 * i + 2} y={430} width={196} height={70} rx={8} fill={TINTS[(i + 1) % 5]} />
          </g>
        ))}
        {f >= one && (
          <g opacity={ease(f, one, 8)} transform={`translate(0 ${-(1 - Math.min(1, pop(f, one))) * 40})`}>
            <rect x={AX(1) + 1400 + 2} y={430} width={196} height={70} rx={8} fill={OK} />
          </g>
        )}
        {f >= wf(scene, 0, 'sixty') && <line x1={AX(60)} x2={AX(60)} y1={380} y2={530} stroke={RED} strokeWidth={6} />}
        {f >= wf(scene, 1, 'fifty-nine') && (
          <g opacity={ease(f, wf(scene, 1, 'fifty-nine'), 10)}>
            <path d={`M${AX(1)} 410 V395 H${AX(60)} V410`} fill="none" stroke={VIO} strokeWidth={5} />
          </g>
        )}
        {f >= wf(scene, 2, 'three') && (
          <path d={`M${AX(57)} 545 V560 H${AX(60)} V545`} fill="none" stroke={RED} strokeWidth={5} opacity={ease(f, wf(scene, 2, 'three'), 10)} />
        )}
      </Svg>
      {blocks.map((s, i) => (
        <Label key={i} x={AX(1) + 200 * i + 100} y={437} start={s + 4} size={48} weight={900} color="#fff">+8</Label>
      ))}
      <Label x={AX(1) + 1500} y={437} start={one + 4} size={48} weight={900} color="#fff">+8</Label>
      <Label x={AX(60)} y={316} start={wf(scene, 0, 'sixty')} size={56} weight={900} color={RED}>60</Label>
      <Label x={940} y={318} start={wf(scene, 1, 'fifty-nine')} size={52} weight={900} color={VIO}>need 59 more</Label>
      <Label x={175} y={525} center={false} start={wf(scene, 0, 'one piece')} size={48} color={C.muted}>1 piece (no cuts)</Label>
      <Chip x={175} y={235} start={wf(scene, 1, 'adds')} color={GRN} soft size={52}>+8 per cut</Chip>
      <EqSplit x={500} y={585} center size={60} parts={[
        ['7 \\times 8', wf(scene, 2, 'eights')],
        ['=\\,56', wf(scene, 2, 'fifty-six')],
      ]} />
      <Label x={1600} y={575} start={wf(scene, 2, 'three')} size={52} weight={900} color={RED}>3 short of 59</Label>
      <EqSplit x={1050} y={585} center size={60} end={L5} parts={[
        ['7', wf(scene, 3, 'seven')],
        ['+\\,1', wf(scene, 3, 'plus')],
        ['=\\,8\\ \\text{cuts}', wf(scene, 3, 'eight')],
      ]} />
      <Label x={960} y={668} start={L5} size={52} weight={900} color={C.muted}>When to use it</Label>
      <Chip x={960} y={738} center start={wf(scene, 4, 'target')} color={VIO} soft size={52}>big target: skip the table, work backwards</Chip>
      <div style={{ display: 'none' }}>{L4}</div>
    </>
  );
};

// ---------- traps ----------
const BH = 170;
const Band: React.FC<{ y: number; start: number; dimAt?: number; fadeAt: number; letter: string; value: string; strikeAt?: number; children: React.ReactNode }> = ({ y, start, dimAt = INF, fadeAt, letter, value, strikeAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= fadeAt + 10) return null;
  const o = ease(f, start, 10) * (1 - 0.6 * ease(f, dimAt, 10)) * (1 - ease(f, fadeAt, 10));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: 60, top: y, width: 1800, height: BH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 90, top: y + 46, borderRadius: 18, border: `5px solid ${RED}`, padding: '2px 20px', fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 48, marginRight: 12 }}>{letter}</span>{value}
      </div>
      <Strike x={80} y={y + 80} w={170} start={strikeAt} />
      {children}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number) => at(scene, i);
  const X = 330;
  const yA = 120, yC = 300, yD = 480, yE = 660;
  const fadeAt = l(7);
  return (
    <>
      <Band y={yA} start={l(0)} dimAt={l(2)} fadeAt={fadeAt} letter="A" value="7" strikeAt={wf(scene, 1, 'only')}>
        <EqSplit gap={64} x={X} y={yA + 14} end={l(1)} parts={[
          ['60 \\div 8', wf(scene, 0, 'sixty')],
          ['8 \\times 7 = 56', wf(scene, 0, 'fifty-six')],
          ['4 \\text{ left over}', wf(scene, 0, 'four')],
        ]} />
        <Label x={X} y={yA + 94} center={false} end={l(1)} start={wf(scene, 0, 'over')} size={50} weight={800} color={RED}>→ 7 (rounded down)</Label>
        <EqSplit gap={64} x={X} y={yA + 14} parts={[
          ['7 \\text{ cuts} \\to 57 \\text{ pieces}', wf(scene, 1, 'fifty-seven')],
          ['57 < 60', wf(scene, 1, 'pieces')],
        ]} />
        <Label x={X} y={yA + 94} center={false} start={wf(scene, 1, 'check')} size={50} weight={800} color={RED}>check the pieces, not just the division</Label>
      </Band>
      <Band y={yC} start={l(2)} dimAt={l(4)} fadeAt={fadeAt} letter="C" value="9" strikeAt={wf(scene, 3, 'but')}>
        <Label x={X} y={yC + 54} center={false} end={l(3)} start={wf(scene, 2, 'added')} size={52} weight={800} color={RED}>if each cut added 7 pieces</Label>
        <EqSplit gap={64} x={X} y={yC + 14} parts={[
          ['7 \\times 8 + 1 = 57', wf(scene, 3, 'fifty-seven')],
          ['7 \\times 9 + 1 = 64', wf(scene, 3, 'sixty-four')],
        ]} />
        <OpenStrip show={wf(scene, 3, 'new marks') - 6} x0={X} y={yC + 102} w={520} h={40} marks={CUT2.map((x, i) => ({ x, color: TEAL, start: wf(scene, 3, 'new marks') + i * 3 }))} />
        <Label x={X + 570} y={yC + 98} center={false} start={wf(scene, 3, 'add')} size={52} weight={900} color={OK}>+8, not +7</Label>
      </Band>
      <Band y={yD} start={l(4)} dimAt={l(6)} fadeAt={fadeAt} letter="D" value="10" strikeAt={wf(scene, 5, 'but')}>
        <EqSplit gap={64} x={X} y={yD + 14} end={l(5)} parts={[
          ['2 \\text{ layers per fold}', wf(scene, 4, 'two')],
          ['\\times 3 \\text{ folds}', wf(scene, 4, 'three')],
          ['= 6', wf(scene, 4, 'six')],
        ]} />
        <Strike x={X} y={yD + 52} w={880} start={wf(scene, 4, 'six', 0, 2)} end={l(5)} />
        <EqSplit gap={64} x={X} y={yD + 14} parts={[
          ['6 \\times 9 + 1 = 55', wf(scene, 5, 'fifty-five')],
          ['6 \\times 10 + 1 = 61', wf(scene, 5, 'sixty-one')],
        ]} />
        <Eq x={X} y={yD + 90} start={wf(scene, 5, 'doubles')} tex={'\\text{doubling: } 2 \\to 4 \\to 8'} size={56} color={OK} />
      </Band>
      <Band y={yE} start={l(6)} fadeAt={fadeAt} letter="E" value="15" strikeAt={wf(scene, 6, 'fifteen', 1)}>
        <EqSplit gap={64} x={X} y={yE + 14} parts={[
          ['2 \\text{ folds}', wf(scene, 6, 'two')],
          ['\\to 4 \\text{ layers}', wf(scene, 6, 'four')],
        ]} />
        <Eq x={X} y={yE + 90} start={wf(scene, 6, 'sixty-one')} tex={'4 \\times 15 + 1 = 61'} size={56} />
      </Band>
      <div style={{ position: 'absolute', left: 160, top: 280, width: 1600, height: 400, boxSizing: 'border-box', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 34, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, fontWeight: 900, fontSize: 80, textAlign: 'center', opacity: ease(useCurrentFrame(), fadeAt + 6, 12) }}>
        <div style={{ color: GRN }}>Layers: double.</div>
        <div>Pieces: count on the OPEN strip.</div>
      </div>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const fs = [40, 72, 104, 136];
  return (
    <>
      <FoldStrip y={140} folds={fs} />
      <VCard y={300} w={1800} sz={54} m1={wf(scene, 0, 'four')} m2={wf(scene, 1, 'at least')} />
      <Chip x={960} y={650} center start={wf(scene, 1, 'eighty-one')} color={VIO} soft size={60}>≥ 81 pieces? Fewest cuts?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard w={1240} sz={48} y={150} />
    <FoldStrip y={640} folds={[-99, -99, -99, -99]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(scene, i);
  const reveal = l(4);
  const BX = 300, PX = 14, TX = BX + 81 * PX;
  const v = interpolate(f, [l(1) + 110, l(1) + 150, l(2) + 90, l(2) + 140], [0, 65, 65, 81], clamp);
  const glow = f >= l(3) && f < reveal ? 0.5 + 0.5 * Math.sin((f - l(3)) / 5) : 0;
  const q = f >= reveal;
  return (
    <>
      <EqSplit x={160} y={140} size={64} parts={[
        ['\\text{layers: } 2', wf(scene, 0, 'two')],
        ['\\to 4', wf(scene, 0, 'four', 1)],
        ['\\to 8', wf(scene, 0, 'eight')],
        ['\\to 16', wf(scene, 0, 'sixteen')],
      ]} />
      <Chip x={1330} y={134} start={wf(scene, 0, 'each')} color={GRN} size={56}>+16 per cut</Chip>
      <EqSplit x={160} y={270} size={60} parts={[
        ['16 \\times 4', wf(scene, 1, 'sixteen')],
        ['=\\,64', wf(scene, 1, 'sixty-four')],
        ['\\Rightarrow\\; 64 + 1', wf(scene, 1, 'plus')],
        ['=\\,65', wf(scene, 1, 'sixty-five')],
      ]} />
      {f >= l(1) && <Svg>
        <rect x={BX} y={440} width={90 * PX} height={44} rx={22} fill="#e8eaf1" />
        <rect x={BX} y={440} width={Math.max(8, v * PX)} height={44} rx={22} fill={v >= 81 ? OK : GRN} />
        <line x1={TX} x2={TX} y1={420} y2={504} stroke={RED} strokeWidth={6} />
      </Svg>}
      <Label x={TX} y={366} start={wf(scene, 1, 'not')} size={52} weight={900} color={RED}>81</Label>
      <Label x={TX} y={510} start={wf(scene, 2, 'exactly')} size={52} weight={900} color={OK}>exactly!</Label>
      {f >= wf(scene, 2, 'one more') && (
        <div style={{ position: 'absolute', left: 300, top: 590, width: 110, height: 90, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${q ? OK : VIO}`, background: q ? 'rgba(33,196,93,0.16)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: q ? OK : VIO, transform: `scale(${q ? Math.min(1.15, pop(f, reveal)) : pop(f, wf(scene, 2, 'one more'))})`, boxShadow: glow ? `0 0 ${30 * glow}px ${AMB}` : undefined }}>
          {q ? '5' : '?'}
        </div>
      )}
      <EqSplit x={450} y={596} size={60} parts={[
        ['65\\,+\\,16', wf(scene, 2, 'sixty-five')],
        ['=\\,81', wf(scene, 2, 'eighty-one')],
      ]} />
      {glow > 0 && <div style={{ position: 'absolute', left: 290, top: 580, width: 130, height: 110, borderRadius: 28, border: `6px solid ${AMB}`, opacity: glow, background: 'rgba(245,159,10,0.14)' }} />}
      <Label x={355} y={538} start={wf(scene, 2, 'one more')} size={48} color={C.muted}>cuts</Label>
      <Chip x={1330} y={594} start={reveal} color={OK} size={64}>5 cuts</Chip>
      {q && <Confetti x={1480} y={640} start={reveal} seed={7} />}
      <EqSplit x={300} y={730} size={56} color={C.muted} parts={[
        ['\\text{without } {+}1', wf(scene, 5, 'plus')],
        ['\\to 6', wf(scene, 5, 'six')],
      ]} />
      <Strike x={296} y={766} w={470} start={wf(scene, 5, 'six', 0, 8)} />
      <Chip x={1100} y={724} start={wf(scene, 5, 'decides')} color={OK} soft size={52}>+ 1 decides it</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Bits n={14} seed={11} speed={0.8} />
      <div style={{ ...CARD, left: 160, top: 250, width: 1600, fontSize: 72, fontWeight: 900, textAlign: 'center', opacity: ease(f, wf(scene, 0, 'each'), 12) * (1 - ease(f, L2 - 6, 8)), border: `6px solid ${GRN}` }}>
        Each cut through all the layers adds one piece per layer.
      </div>
      <Eq x={960} y={290} center start={L2 + 4} end={L3 + 400} size={78} tex={'\\text{pieces} = \\text{layers} \\times \\text{cuts} + 1'} />
      <Chip x={960} y={470} center start={wf(scene, 1, 'fewest')} end={L3 + 400} color={VIO} soft size={60}>fewest cuts that reach the target</Chip>
      <Eq x={960} y={600} center start={wf(scene, 1, 'target')} end={L3 + 400} size={64} color={C.muted} tex={'\\text{pieces} \\ge \\text{target}'} />
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the party!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-layers': Layers,
  'sol1-onecut': OneCut,
  'sol1-many': Many,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the folded packet, scissors, confetti, "≥ 60". No answer.
export const Thumb: React.FC = () => {
  const rand = mulberry32(21);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Snips?</span>]}>
      <svg width={660} height={560} viewBox="0 0 660 560">
        <rect x={150 + 24} y={360 + 14} width={300} height={130} rx={10} fill={EDGE} />
        <rect x={150} y={360} width={300} height={130} rx={10} fill={PAPER} stroke={EDGE} strokeWidth={6} />
        <line x1={240} x2={240} y1={250} y2={520} stroke={VIO} strokeWidth={10} strokeDasharray="22 14" strokeLinecap="round" />
        <Scissors x={240} y={205} rot={90} s={1.5} open={11} />
        {range(16).map((i) => {
          const x = 300 + rand() * 330, y = 40 + rand() * 330, w = 24 + rand() * 18;
          return <rect key={i} x={x} y={y} width={w} height={w * 0.55} rx={4} fill={TINTS[i % 5]} transform={`rotate(${rand() * 360} ${x} ${y})`} />;
        })}
        <g transform="rotate(-6 500 470)">
          <rect x={380} y={410} width={250} height={110} rx={55} fill={AMB} />
          <text x={505} y={487} fontSize={80} fontWeight={900} textAnchor="middle" fill="#fff">≥ 60</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
