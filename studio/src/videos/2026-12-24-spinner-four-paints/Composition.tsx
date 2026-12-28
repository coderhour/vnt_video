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

export const SLUG = '2026-12-24-spinner-four-paints';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const TEAL = '#14a3a8';
const HR = '#f2555a';
const HB = '#4a7cf6';
const HG = '#2fb36b';
const HY = '#f5b82e';
const HV = '#a06bff';
const P4 = [HR, HB, HG, HY];
const P5 = [...P4, HV];
const EDGE = '#475069';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the spoken word `word` (nth occurrence) in line i. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, t] of ws) {
    if (w === word && seen++ === nth) return s.lines[i].from + t + off;
  }
  throw new Error(`word "${word}"#${nth} not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, from = 0) => {
  const ws = WS(s, i);
  let k = 0;
  while (k < ws.length && s.lines[i].from + ws[k][1] < from) k++;
  return words.split(' ').map((w) => {
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    return s.lines[i].from + ws[k++][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
const rc = (s: string) => T`\textcolor{#ef4343}{${s}}`;

// ---------- text building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color: C.ink }}>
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
  x, y, start, end = INF, size = 56, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the spinner: equal sectors that can unroll into a row of squares ----------
type Pt = [number, number];
type Pose = { x: number; y: number; a: number; k: number }; // centre, turn in degrees, 0 = sector … 1 = square
type Piece = {
  num?: string | number;
  col?: string; colAt?: number;
  ring?: string; ringAt?: number;
  opts?: string[]; optsAt?: number; optsEnd?: number;
  q?: boolean; pose?: Pose; op?: number;
};
type Border = { i: number; at?: number; end?: number; color?: string; pulse?: number[] }; // between piece i and the next one
const LET: Record<string, string> = { [HR]: 'R', [HB]: 'B', [HG]: 'G', [HY]: 'Y', [HV]: 'V' };
const mix = (p: number, q: number, t: number) => p + (q - p) * t;
const HALF = 60; // half side of a square
const DC = 0.62; // sector centre, as a fraction of the radius

const sector = (i: number, n: number, c: Pt, r: number): Pose => {
  const a = (360 / n) * i;
  const t = (a * Math.PI) / 180;
  return { x: c[0] + DC * r * Math.sin(t), y: c[1] - DC * r * Math.cos(t), a: a > 180 ? a - 360 : a, k: 0 };
};
const square = (p: Pt): Pose => ({ x: p[0], y: p[1], a: 0, k: 1 });

/** The ring of n pieces bent open by k (0 = closed circle … 1 = flat row): distance of the piece centres from the bend's centre, and the angle between neighbours. */
const GAP = 160; // centre to centre in the row
const bend = (r: number, n: number, k: number) => {
  const step = ((2 * Math.PI) / n) * (1 - Math.min(k, 0.9999));
  return { R: mix((DC * r * 2 * Math.PI) / n, GAP, k) / step, step };
};
/** Piece i while the ring opens at the cut before piece 1: always in order and side by side. `p` = piece 1's place in the row. */
const chain = (i: number, n: number, c: Pt, r: number, p: Pt, k: number, lift = 0): Pose => {
  const { R, step } = bend(r, n, k);
  const t = i * step;
  return { x: mix(c[0], p[0], k) + R * Math.sin(t), y: mix(c[1] - DC * r, p[1], k) - lift * Math.sin(Math.PI * k) + R * (1 - Math.cos(t)), a: (t * 180) / Math.PI, k };
};

/** Outline in the piece's own frame (rim up): a sector at k = 0, a square at k = 1, a piece of a wider ring in between. */
const outline = (r: number, n: number, k: number) => {
  const { R, step } = bend(r, n, k);
  const h = (step / 2) * mix(1, (2 * HALF) / GAP, k);
  const edge = (v: number, dir: number) => Array.from({ length: 25 }, (_, j) => {
    const t = dir * h * (j / 12 - 1);
    return `${(R + v) * Math.sin(t)},${R - (R + v) * Math.cos(t)}`;
  });
  return [...edge(mix((1 - DC) * r, HALF, k), 1), ...edge(-mix(DC * r, HALF, k), -1)].join(' ');
};

const Spinner: React.FC<{
  c: Pt; r: number; n: number; pieces: Piece[]; borders?: Border[]; rim?: number; arrow?: number; letters?: boolean; vb?: [number, number, number, number];
}> = ({ c, r, n, pieces, borders = [], rim = 1, arrow = 50, letters = true, vb = [0, 0, 1920, 1080] }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} viewBox={vb.join(' ')}>
      {rim > 0 && <circle cx={c[0]} cy={c[1]} r={r + 4} fill="none" stroke={EDGE} strokeWidth={9} opacity={rim} />}
      {pieces.map((s, i) => {
        const op = s.op ?? 1;
        if (op <= 0) return null;
        const { x, y, a, k } = s.pose ?? sector(i, n, c, r);
        const pts = outline(r, n, k);
        const t = (a * Math.PI) / 180;
        const put = (ly: number): Pt => [x - Math.sin(t) * ly, y + Math.cos(t) * ly];
        const N = put(mix((DC - 0.79) * r, -27, k));
        const M = put(mix((DC - 0.46) * r, 27, k));
        const fs = mix(Math.max(48, r * 0.2), 48, k);
        const co = s.col ? ease(f, s.colAt ?? -30, 8) : 0;
        const optOn = s.opts && f >= (s.optsAt ?? 0) && f < (s.optsEnd ?? INF);
        return (
          <g key={i} opacity={op}>
            <g transform={`translate(${x} ${y}) rotate(${a})`}>
              <polygon points={pts} fill="#fff" stroke={EDGE} strokeWidth={5} strokeLinejoin="round" />
              {co > 0 && <polygon points={pts} fill={s.col} stroke={EDGE} strokeWidth={5} strokeLinejoin="round" opacity={co} />}
              {s.ring && f >= (s.ringAt ?? 0) && <polygon points={pts} transform={`scale(${mix(0.9, 0.97, k)})`} fill="none" stroke={s.ring} strokeWidth={mix(13, 8, k)} strokeLinejoin="round" opacity={ease(f, s.ringAt ?? 0, 8)} />}
            </g>
            {s.num !== undefined && (
              <>
                {co > 0 && <circle cx={N[0]} cy={N[1]} r={fs * 0.58} fill="#fff" opacity={co} />}
                <text x={N[0]} y={N[1] + fs * 0.35} textAnchor="middle" fontSize={fs} fontWeight={900} fill={C.ink}>{s.num}</text>
              </>
            )}
            {letters && s.col && co > 0 && <text x={M[0]} y={M[1] + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill={s.col === HY ? C.ink : '#fff'} opacity={co}>{LET[s.col]}</text>}
            {s.q && <text x={x} y={y + r * 0.13} textAnchor="middle" fontSize={r * 0.38} fontWeight={900} fill={VIO}>?</text>}
            {optOn && s.opts!.map((oc, j) => {
              const off = (j - (s.opts!.length - 1) / 2) * r * 0.2;
              return <circle key={oc} cx={M[0] + Math.cos(t) * off} cy={M[1] + Math.sin(t) * off} r={r * 0.083} fill={oc} stroke="rgba(0,0,0,0.3)" strokeWidth={3} opacity={ease(f, (s.optsAt ?? 0) + j * 4, 8)} />;
            })}
          </g>
        );
      })}
      {borders.map((b, j) => {
        const s = b.at ?? -30;
        if (f < s || f >= (b.end ?? INF)) return null;
        const t = ((360 / n) * (b.i + 0.5) * Math.PI) / 180;
        const pu = Math.max(0, ...(b.pulse ?? []).map((p0) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - p0) / 30)))));
        return <line key={j} x1={c[0] + 0.14 * r * Math.sin(t)} y1={c[1] - 0.14 * r * Math.cos(t)} x2={c[0] + (r + 8) * Math.sin(t)} y2={c[1] - (r + 8) * Math.cos(t)} stroke={b.color ?? C.amber} strokeWidth={14 + 14 * pu} strokeLinecap="round" opacity={ease(f, s, 8)} />;
      })}
      {rim > 0 && (
        <g transform={`translate(${c[0]} ${c[1]}) rotate(${arrow})`} opacity={rim}>
          <polygon points={`${-r * 0.035},${r * 0.12} ${r * 0.035},${r * 0.12} ${r * 0.035},${-r * 0.18} ${r * 0.085},${-r * 0.18} 0,${-r * 0.32} ${-r * 0.085},${-r * 0.18} ${-r * 0.035},${-r * 0.18}`} fill={C.ink} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
          <circle r={r * 0.075} fill={C.ink} stroke="#fff" strokeWidth={3} />
        </g>
      )}
    </svg>
  );
};

const BIG = { c: [560, 470] as Pt, r: 280, n: 5 };
const SM = { c: [420, 470] as Pt, r: 210, n: 5 };
const mkP = (n: number, fn?: (i: number) => Piece): Piece[] => Array.from({ length: n }, (_, i) => ({ num: i + 1, ...(fn ? fn(i) : {}) }));
const painted = (cols: string[], from = -30, step = 0): Piece[] => cols.map((col, i) => ({ num: i + 1, col, colAt: from + i * step }));
const MIX5 = [HR, HB, HG, HY, HB];

/** The circle is cut between the last piece and piece 1 (`cut`), then unrolls into a row (`st`). */
const CutFig: React.FC<{ n: number; c: Pt; r: number; row: (i: number) => Pt; cut: number; st: number }> = ({ n, c, r, row, cut, st }) => {
  const k = ease(useCurrentFrame(), st, 40);
  return (
    <Spinner c={c} r={r} n={n} rim={Math.max(0, 1 - k * 25)} borders={[{ i: n - 1, at: cut, end: st + 2, color: RED, pulse: [cut] }]}
      pieces={mkP(n, (i) => ({ pose: chain(i, n, c, r, row(0), k, 100) }))} />
  );
};

/** A row whose two ends match: the last piece slides under the row onto piece 1 (`g0`), then the rest curls into a circle one shorter (`g1`). */
const GlueFig: React.FC<{ cols: string[]; c: Pt; r: number; row: (i: number) => Pt; colAt: number; ringAt: number; g0: number; g1: number }> = ({ cols, c, r, row, colAt, ringAt, g0, g1 }) => {
  const f = useCurrentFrame();
  const n = cols.length;
  const m = ease(f, g0, 30);
  const cur = ease(f, g1, 36);
  const A = row(0), Z = row(n - 1);
  const pose = (i: number): Pose => (i < n - 1
    ? chain(i, n - 1, c, r, A, 1 - cur)
    : square([mix(Z[0], A[0], m), Z[1] + 160 * Math.min(1, 2.2 * Math.sin(Math.PI * m))]));
  const p0 = pose(0);
  return (
    <>
      <Spinner c={c} r={r} n={n - 1} rim={Math.max(0, cur * 25 - 24)} pieces={cols.map((col, i) => ({
        num: i + 1, col, colAt, pose: pose(i),
        op: i === n - 1 ? 1 - ease(f, g0 + 28, 6) : 1,
        ring: i === 0 || i === n - 1 ? C.ink : undefined, ringAt,
      }))} />
      <Label x={p0.x} y={p0.y - 150} start={g0 + 30} size={56} weight={900} color={VIO}>{`1 = ${n}`}</Label>
    </>
  );
};

/** Paint dots with their letters. */
const Dots: React.FC<{ x: number; y: number; starts: number[]; cols?: string[]; gap?: number }> = ({ x, y, starts, cols = P4, gap = 120 }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%' }} viewBox="0 0 1920 1080">
      {cols.map((col, i) => f >= starts[i] && (
        <g key={i} transform={`translate(${x + i * gap} ${y}) scale(${pop(f, starts[i])})`}>
          <circle r={44} fill={col} stroke={EDGE} strokeWidth={4} />
          <text y={17} textAnchor="middle" fontSize={48} fontWeight={900} fill={col === HY ? C.ink : '#fff'}>{LET[col]}</text>
        </g>
      ))}
    </svg>
  );
};
const all = (n: number, s: number, step = 0) => Array.from({ length: n }, (_, i) => s + i * step);

/** Small row of numbered squares; `cols` paints some; `gap` draws the missing 5–1 border as a dashed arc. */
const Strip: React.FC<{ x: number; y: number; n: number; start: number; cols?: (string | undefined)[]; gapAt?: number }> = ({ x, y, n, start, cols = [], gapAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const w = 72;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: ease(f, start, 8) }} viewBox="0 0 1920 1080">
      {Array.from({ length: n }, (_, i) => (
        <g key={i}>
          <rect x={x + i * w} y={y} width={w} height={w} rx={8} fill={cols[i] ?? '#fff'} stroke={EDGE} strokeWidth={5} />
          <text x={x + i * w + w / 2} y={y + w / 2 + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill={cols[i] ? '#fff' : C.ink}>{i + 1}</text>
        </g>
      ))}
      {f >= gapAt && <path d={`M ${x + w / 2} ${y - 6} C ${x + w} ${y - 60}, ${x + (n - 1) * w} ${y - 60}, ${x + (n - 0.5) * w} ${y - 6}`} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="4 14" strokeLinecap="round" opacity={ease(f, gapAt, 8)} />}
    </svg>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A spinner has {mk(m1, '5 sections in a circle, numbered 1 to 5')}. Each section is painted {mk(m2, 'one of 4 colors')}, and {mk(m3, 'sections that touch must be different colors')}. How many ways can the spinner be painted?
    </div>
  );
};
const CHOICES = ['180', '240', '243', '324', '972'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 16px', whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', transform: `scale(${(1 + 0.1 * p) * (green ? pop(f, greenAt) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12, fontWeight: 900 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro and question ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = wd(scene, 0, 'guess');
  const t = wd(scene, 0, 'touching');
  return (
    <>
      <Spinner {...BIG} pieces={painted(MIX5, 4, 5)} arrow={72 + 720 * ease(f, wd(scene, 0, 'spinner') - 6, 60) - 720}
        borders={[0, 1, 2, 3, 4].map((i) => ({ i, at: t + i * 7, end: t + i * 7 + 34, pulse: [t + i * 7] }))} />
      <Dots x={1200} y={330} starts={all(4, wd(scene, 0, 'four'), 4)} />
      <Chip x={1380} y={470} center start={g} color={VIO} size={72}>How many ways?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const n1 = wd(scene, 1, 'one');
  const touch = wd(scene, 2, 'touch');
  const pulses = [wd(scene, 3, 'one'), wd(scene, 3, 'two'), wd(scene, 3, 'forty-three'), wd(scene, 3, 'three'), wd(scene, 3, 'nine')];
  const f = useCurrentFrame();
  return (
    <>
      <Spinner {...BIG} pieces={mkP(5, (i) => (f < n1 + 60 ? { ring: C.amber, ringAt: n1 + i * 6 } : {}))} borders={[{ i: 0, at: touch, pulse: [touch] }]} />
      <Label x={758} y={150} start={wd(scene, 2, 'different')} size={80} weight={900} color={RED}>≠</Label>
      <QCard x={900} y={130} w={960} m1={wd(scene, 1, 'five')} m2={wd(scene, 2, 'one')} m3={wd(scene, 2, 'sections')} />
      <ChoiceRow x={900} y={615} start={20} pulses={pulses} />
      <Dots x={1200} y={775} starts={all(4, wd(scene, 2, 'four'), 5)} />
    </>
  );
};

const TURN_A = [HR, HB, HG, HR, HB];
const TURN_B = [HB, HR, HB, HG, HR]; // TURN_A turned by one section
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const five = wd(scene, 0, 'five'), one = wd(scene, 0, 'one');
  const turned = wd(scene, 1, 'turned');
  return (
    <>
      {f < L2 ? (
        <>
          <Spinner {...BIG} pieces={mkP(5, (i) => (i === 4 ? { ring: VIO, ringAt: five } : i === 0 ? { ring: VIO, ringAt: one } : {}))} borders={[{ i: 4, at: five, pulse: [five, wd(scene, 0, 'touches'), one] }]} />
          <Chip x={1380} y={735} center start={one} color={VIO} size={56}>5 touches 1, too</Chip>
        </>
      ) : (
        <>
          <Spinner c={[245, 400]} r={185} n={5} pieces={painted(TURN_A, L2, 3)} />
          {f >= turned && <div style={{ opacity: ease(f, turned, 10) }}><Spinner c={[660, 400]} r={185} n={5} arrow={122} pieces={painted(TURN_B)} /></div>}
          <Chip x={452} y={640} center start={wd(scene, 1, 'new')} color={VIO} size={56}>2 different ways</Chip>
          <Chip x={1380} y={735} center start={wd(scene, 1, 'skip')} color={GRN} size={56}>skipping a color is OK</Chip>
        </>
      )}
      <QCard x={900} y={130} w={960} />
      <ChoiceRow x={900} y={615} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Spinner c={[250, 480]} r={185} n={5} pieces={mkP(5)} />
    <QCard x={475} y={140} w={900} />
    <ChoiceRow x={475} y={660} />
    <Countdown scene={scene} seconds={5} x={1650} y={520} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const EX = 820;
const SplitScene: SceneComponent = ({ scene }) => {
  const w = (l: number, s: string, nth = 0) => wd(scene, l, s, nth);
  const t = w(1, 'touch');
  return (
    <>
      <Spinner {...SM} pieces={mkP(5, (i) => [
        { ring: VIO, ringAt: w(0, 'one') }, { ring: TEAL, ringAt: w(1, 'two') }, { ring: VIO, ringAt: w(0, 'three') },
        { ring: TEAL, ringAt: w(1, 'four') }, { ring: TEAL, ringAt: w(1, 'five') }][i])} borders={[{ i: 3, at: t, pulse: [t, t + 32] }]} />
      <Chip x={EX} y={190} start={w(0, 'first')} color={VIO} size={56}>first: sections 1 and 3</Chip>
      <Chip x={EX} y={310} start={w(0, "don't")} color={VIO} soft size={52}>they don't touch</Chip>
      <Chip x={EX} y={420} start={w(0, 'match')} color={VIO} soft size={52}>2 cases: match or differ</Chip>
      <Chip x={EX} y={560} start={w(1, 'between')} color={TEAL} soft size={52}>2 is between 1 and 3</Chip>
      <Chip x={EX} y={670} start={t} color={TEAL} soft size={52}>4 and 5 touch each other</Chip>
    </>
  );
};

const MatchScene: SceneComponent = ({ scene }) => {
  const w = (l: number, s: string, nth = 0) => wd(scene, l, s, nth);
  const red = w(0, 'match');
  const s5 = w(2, 'section', 1);
  const t = sq(scene, 3, 'four three three two seventy-two');
  const row = (y: number, a: number, txt: string, b: number, v: string) => (
    <EqSplit x={EX} y={y} size={64} parts={[[W(txt), a], [v, b]]} lastColor={VIO} />
  );
  return (
    <>
      <Spinner {...SM} pieces={mkP(5, (i) => [
        { col: HR, colAt: red },
        { opts: [HB, HG, HY], optsAt: w(1, 'three') },
        { col: HR, colAt: red },
        { opts: [HB, HG, HY], optsAt: w(2, 'three'), optsEnd: s5, col: HB, colAt: s5 },
        { opts: [HG, HY], optsAt: w(2, 'two') }][i])} />
      <Label x={EX} y={150} start={w(0, 'case')} center={false} size={60} weight={900}>Case 1: 1 and 3 match</Label>
      {row(265, w(0, 'pick'), 'color of 1 and 3:', w(0, 'four'), '4')}
      {row(355, w(1, 'section'), 'section 2:', w(1, 'three'), '3')}
      {row(445, w(2, 'section'), 'section 4:', w(2, 'three'), '3')}
      {row(535, s5, 'section 5:', w(2, 'two'), '2')}
      <EqSplit x={EX} y={670} size={72} parts={[['4', t[0]], [T`\times 3`, t[1]], [T`\times 3`, t[2]], [T`\times 2`, t[3]], [T`= 72`, t[4]]]} lastColor={OK} />
    </>
  );
};

const DifferScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (l: number, s: string, nth = 0) => wd(scene, l, s, nth);
  const red4 = w(2, 'red'), grn4 = w(3, 'one'), yel4 = w(3, 'two', 2);
  const red = w(1, 'red'), blue = w(1, 'blue');
  const four: Piece = f < grn4 ? { col: HR, colAt: red4 } : f < yel4 ? { col: HG, colAt: grn4 } : { col: HY, colAt: yel4 };
  const five: Piece = f < grn4 ? { opts: [HB, HG, HY], optsAt: w(2, 'three') } : f < yel4 ? { opts: [HB, HY], optsAt: w(3, 'two', 1) } : { opts: [HB, HG], optsAt: yel4 };
  const p = sq(scene, 0, 'four three twelve', w(0, "that's"));
  const m = sq(scene, 3, 'two two four', w(3, 'choices') + 1);
  const a = sq(scene, 4, 'three four seven', w(4, 'have'));
  const t = sq(scene, 5, 'twelve two seven one');
  return (
    <>
      <Spinner {...SM} pieces={mkP(5, (i) => [
        f < red ? { ring: VIO, ringAt: w(0, 'one') } : { col: HR, colAt: red },
        { opts: [HG, HY], optsAt: w(1, 'two', 1) },
        f < blue ? { ring: VIO, ringAt: w(0, 'three') } : { col: HB, colAt: blue },
        four, five][i])} />
      <Label x={EX} y={140} start={w(0, 'case')} center={false} size={60} weight={900}>Case 2: 1 and 3 differ</Label>
      <EqSplit x={EX} y={235} size={64} parts={[[W('1 and 3:'), p[0]], ['4', p[0]], [T`\times 3`, p[1]], [T`= 12`, p[2]]]} lastColor={VIO} />
      <EqSplit x={EX} y={325} size={64} parts={[[W('section 2:'), w(1, 'section', 2)], ['2', w(1, 'two', 1)]]} lastColor={VIO} />
      <EqSplit x={EX} y={425} size={64} parts={[[W('4 is red → section 5:'), red4], ['3', w(2, 'three')]]} lastColor={TEAL} />
      <EqSplit x={EX} y={515} size={64} parts={[[W('4 is green or yellow:'), grn4], ['2', m[0]], [T`\times 2`, m[1]], [T`= 4`, m[2]]]} lastColor={TEAL} />
      <EqSplit x={EX} y={605} size={64} parts={[[W('4 and 5 together:'), w(4, 'sections')], ['3', a[0]], [T`+\,4`, a[1]], [T`= 7`, a[2]]]} lastColor={VIO} />
      <EqSplit x={EX} y={725} size={72} parts={[['12', t[0]], [T`\times 2`, t[1]], [T`\times 7`, t[2]], [T`= 168`, t[3]]]} lastColor={OK} />
    </>
  );
};

const TotalScene: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const a = wd(scene, 0, 'seventy-two'), b = wd(scene, 0, 'one');
  const s = wd(scene, 1, 'two');
  return (
    <>
      <Spinner c={[290, 300]} r={120} n={5} letters={false} pieces={[{ col: HR }, {}, { col: HR }, {}, {}]} />
      <Spinner c={[290, 590]} r={120} n={5} letters={false} pieces={[{ col: HR }, {}, { col: HB }, {}, {}]} />
      <EqSplit x={460} y={250} size={72} parts={[[W('match:'), 0], ['72', a]]} />
      <EqSplit x={460} y={540} size={72} parts={[[W('differ:'), 0], ['168', b]]} />
      <EqSplit x={960} y={180} size={84} end={L2} parts={[['72', a], ['+', wd(scene, 0, 'plus')], ['168', b], [T`=\ ?`, wd(scene, 0, 'makes')]]} />
      <EqSplit x={960} y={180} size={84} parts={[['72 + 168', L2 - 4], [T`= 240`, s]]} lastColor={OK} />
      <Confetti x={1350} y={490} start={s} seed={3} />
      <Badge x={1350} y={490} value="240" start={s} />
      <ChoiceRow x={440} y={735} size={56} start={L2 - 20} greenAt={wd(scene, 1, 'b')} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const rowPos = (i: number): Pt => [560 + 160 * i, 335];
const RowScene: SceneComponent = ({ scene }) => {
  const st = wd(scene, 0, 'straighten');
  const e = sq(scene, 2, 'four three three');
  const c4 = wd(scene, 1, 'four'), c3 = wd(scene, 1, 'three');
  return (
    <>
      <CutFig {...SM} row={rowPos} cut={wd(scene, 0, 'cut')} st={st} />
      <Chip x={880} y={135} center start={st + 34} color={RED} soft size={52}>5 and 1 don't touch now</Chip>
      {[0, 1, 2, 3, 4].map((i) => (
        <Label key={i} x={rowPos(i)[0]} y={420} start={i === 0 ? c4 : c3 + (i - 1) * 6} size={72} weight={900} color={i === 0 ? VIO : GRN}>{i === 0 ? 4 : 3}</Label>
      ))}
      <Label x={1320} y={435} start={c4} center={false} size={52} color={C.muted}>choices</Label>
      <EqSplit x={880} y={580} size={84} center parts={[['4', e[0]], [T`\times 3^{4}`, e[1]], [T`= 324`, e[2]], [W('rows'), wd(scene, 2, 'rows')]]} />
    </>
  );
};

const GlueScene: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const g1 = wd(scene, 1, 'leaves');
  const q = 60;
  return (
    <>
      <GlueFig cols={[HR, HB, HG, HB, HR]} c={SM.c} r={SM.r} row={rowPos} colAt={wd(scene, 0, 'rows')} ringAt={wd(scene, 0, 'match')} g0={wd(scene, 1, 'glue')} g1={g1} />
      <Chip x={880} y={490} center start={wd(scene, 0, "can't")} end={L2 + 10} color={RED} size={56}>✗ can't close into a circle</Chip>
      <Chip x={420} y={730} center start={wd(scene, 1, 'four')} color={TEAL} size={56}>circle of 4</Chip>
      <EqSplit x={EX} y={320} size={q} parts={[[T`\mathrm{circle}(5)`, wd(scene, 2, 'circles')]]} />
      <EqSplit x={EX} y={420} size={q} parts={[[T`=\ \mathrm{row}(5)`, wd(scene, 2, 'rows')], [T`-\ \mathrm{circle}(4)`, wd(scene, 2, 'take')]]} lastColor={TEAL} />
    </>
  );
};

const ChainScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const n = f < L[1] ? 3 : f < L[2] ? 4 : 5;
  const cols = { 3: [HR, HB, HG], 4: [HR, HB, HG, HB], 5: MIX5 }[n];
  const a = sq(scene, 0, 'four three two twenty-four', wd(scene, 0, 'touch'));
  const r4 = sq(scene, 1, 'four cubed one minus twenty-four eighty-four', wd(scene, 1, 'four', 1));
  const b = sq(scene, 2, 'three minus eighty-four is');
  const lab = (k: number, s: number, y: number) => <Label x={600} y={y} start={s} center={false} size={56} weight={900} color={VIO}>{`circle(${k})`}</Label>;
  return (
    <>
      <Spinner c={[320, 470]} r={210} n={n} pieces={painted(cols, L[n - 3], 4)} />
      {lab(3, wd(scene, 0, 'circle'), 170)}
      <EqSplit x={880} y={160} size={64} parts={[['4', a[0]], [T`\times 3`, a[1]], [T`\times 2`, a[2]], [T`= 24`, a[3]]]} />
      {lab(4, L[1], 310)}
      <EqSplit x={880} y={300} size={64} parts={[[W('row(4):'), r4[0]], ['4', r4[0]], [T`\times 3^{3}`, r4[1]], [T`= 108`, r4[2]]]} />
      <EqSplit x={880} y={400} size={64} parts={[['108', r4[3] - 4], [T`-\ 24`, r4[3]], [T`= 84`, r4[5]]]} />
      {lab(5, L[2], 580)}
      <Label x={948} y={500} start={b[0]} size={48} color={C.muted}>row(5)</Label>
      <Label x={1175} y={500} start={b[1]} size={48} color={C.muted}>circle(4)</Label>
      <EqSplit x={880} y={565} size={76} end={L[3]} parts={[['324', b[0]], [T`-\ 84`, b[1]], [T`=\ ?`, b[3]]]} />
      <EqSplit x={880} y={565} size={76} parts={[['324', L[3] - 4], [T`-\ 84`, L[3] - 4], [T`= 240`, L[3]]]} lastColor={OK} />
      <Chip x={880} y={705} start={wd(scene, 3, 'again')} color={OK} size={56}>240 again ✓</Chip>
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

const WhenScene: SceneComponent = ({ scene }) => (
  <>
    <Spinner c={[480, 470]} r={270} n={8} pieces={mkP(8)} />
    <Chip x={920} y={270} start={wd(scene, 0, 'when')} color={GRN} size={64}>When to use it</Chip>
    <Chip x={920} y={420} start={wd(scene, 0, 'more')} color={VIO} soft size={60}>more sections</Chip>
    <Chip x={920} y={560} start={wd(scene, 0, 'cases')} color={VIO} soft size={60}>too many cases</Chip>
  </>
);

// ---------- traps ----------
const TrapsScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = [0, 1, 3, 4].map((i) => at(scene, i));
  const w = (l: number, s: string, nth = 0) => wd(scene, l, s, nth);
  const box: Pt[] = [[40, 130], [980, 130], [40, 490], [980, 490]];
  const card = (k: number, head: string, el: (x: number, y: number) => React.ReactNode) => (
    <div style={{ position: 'absolute', inset: 0, opacity: k < 3 ? 1 - 0.5 * ease(f, S[k + 1], 10) : 1 }}>
      <Card x={box[k][0]} y={box[k][1]} w={900} h={345} start={S[k]} />
      <Label x={box[k][0] + 36} y={box[k][1] + 18} start={S[k] + 2} center={false} size={60} weight={900} color={RED}>{head}</Label>
      {el(box[k][0] + 36, box[k][1])}
    </div>
  );
  const note = (x: number, y: number, s: number, t: string, color = RED) => <Label x={x} y={y} start={s} center={false} size={50} color={color}>{t}</Label>;
  return (
    <>
      {card(0, 'D  324', (x, y) => <>
        <Strip x={x + 400} y={y + 64} n={5} start={w(0, 'counts')} gapAt={w(0, 'five')} />
        <EqSplit x={x} y={y + 160} size={64} parts={[[T`4 \times 3^{4} = 324`, w(0, 'row')]]} />
        {note(x, y + 258, w(0, 'five'), 'forgets that 5 and 1 touch')}
      </>)}
      {card(1, 'C  243', (x, y) => <>
        <EqSplit x={x} y={y + 95} size={60} parts={[[T`${rc('3')} \times 3 \times 3 \times 3 \times 3`, w(1, 'three')], [T`= 3^{5}`, w(2, 'fifth')]]} />
        {note(x, y + 187, w(2, 'four'), 'section 1 has 4 choices')}
        {note(x, y + 260, w(2, 'fit'), 'section 5 has to fit both sides')}
      </>)}
      {card(2, 'E  972', (x, y) => <>
        <EqSplit x={x} y={y + 90} size={64} parts={[[T`4 \times 3^{5} = 972`, w(3, 'multiplied')]]} />
        <EqSplit x={x} y={y + 175} size={60} parts={[[T`4 \times 3 \times 3 \times 3 \times 3`, w(3, 'three')], [rc(T`\cancel{\times 3}`), w(3, 'once')]]} />
        {note(x, y + 260, w(3, 'too'), 'one × 3 too many')}
      </>)}
      {card(3, 'A  180', (x, y) => <>
        <Strip x={x + 480} y={y + 24} n={4} start={w(4, 'sections')} />
        <EqSplit x={x} y={y + 90} size={60} parts={[[T`4 \times 3^{3} = 108`, w(4, 'one', 1)]]} />
        {note(x, y + 172, w(5, 'least'), 'section 5: at least 2 choices', TEAL)}
        <EqSplit x={x} y={y + 243} size={60} parts={[[T`108 \times 2 = 216`, w(5, 'two', 2)]]} />
        <EqSplit x={x + 500} y={y + 243} size={60} parts={[[T`180 < 216`, w(5, 'two', 2) + 12]]} color={RED} />
      </>)}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const fv = wd(scene, 0, 'five');
  return (
    <>
      <Spinner c={[520, 470]} r={270} n={4} pieces={mkP(4)} />
      <Chip x={980} y={130} start={0} color={GRN} size={60}>Your turn!</Chip>
      <Chip x={980} y={245} start={wd(scene, 0, 'four')} color={VIO} soft size={56}>4 numbered sections</Chip>
      <Chip x={980} y={355} start={fv} color={VIO} soft size={56}>5 paints</Chip>
      <Dots x={1030} y={515} cols={P5} starts={all(5, fv + 4, 5)} />
      <Chip x={980} y={590} start={wd(scene, 1, 'touch')} color={RED} size={56}>touching sections differ</Chip>
      <Chip x={980} y={705} start={wd(scene, 1, 'how')} color={GRN} size={56}>How many ways?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Spinner c={[330, 480]} r={220} n={4} pieces={mkP(4)} />
    <Label x={640} y={200} start={0} center={false} size={56}>4 numbered sections</Label>
    <Label x={640} y={300} start={0} center={false} size={56}>5 paints to choose from</Label>
    <Dots x={690} y={450} cols={P5} starts={all(5, 0)} />
    <Label x={640} y={540} start={0} center={false} size={56} color={RED}>touching sections differ</Label>
    <Label x={640} y={640} start={0} center={false} size={56} color={VIO}>How many ways?</Label>
    <Countdown scene={scene} seconds={5} x={1630} y={540} tick={TICK} />
  </>
);

const rowV = (i: number): Pt => [150 + 160 * i, 400];
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (l: number, s: string, nth = 0) => wd(scene, l, s, nth);
  const L2 = at(scene, 1);
  const V = { c: [390, 470] as Pt, r: 210, row: rowV };
  const a = sq(scene, 0, 'five four cubed three');
  const b = sq(scene, 2, 'five four three sixty');
  const s = w(4, 'two');
  return (
    <>
      {f < L2
        ? <CutFig n={4} {...V} cut={w(0, 'cut')} st={w(0, 'open') + 8} />
        : <GlueFig {...V} cols={[HR, HB, HG, HR]} colAt={w(1, 'rows')} ringAt={w(1, 'match')} g0={w(1, 'glue')} g1={w(1, 'get')} />}
      <Label x={880} y={150} start={w(0, 'row')} center={false} size={56} weight={900}>row of 4</Label>
      <EqSplit x={880} y={225} size={68} parts={[['5', a[0]], [T`\times 4^{3}`, a[1]], [T`= 320`, a[3]]]} lastColor={VIO} />
      <Label x={880} y={360} start={w(1, 'circle')} center={false} size={56} weight={900}>ends match: circle of 3</Label>
      <EqSplit x={880} y={435} size={68} parts={[['5', b[0]], [T`\times 4`, b[1]], [T`\times 3`, b[2]], [T`= 60`, b[3]]]} lastColor={VIO} />
      <EqSplit x={880} y={590} size={80} end={s} parts={[['320', w(3, 'three')], [T`-\ 60`, w(3, 'minus')], [T`=\ ?`, w(3, 'is')]]} />
      <EqSplit x={880} y={590} size={80} parts={[['320', s - 4], [T`-\ 60`, s - 4], [T`= 260`, s]]} lastColor={OK} />
      <Chip x={880} y={720} start={w(4, 'ways')} color={OK} size={60}>260 ways ✓</Chip>
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (s: string, nth = 0) => wd(scene, 0, s, nth);
  return (
    <>
      <Spinner c={[380, 470]} r={220} n={5} pieces={painted(MIX5)} />
      <Chip x={820} y={190} start={w('big')} color={VIO} size={60}>Big idea</Chip>
      <Label x={820} y={330} start={w('count')} center={false} size={60} weight={900}>count the row</Label>
      <Strip x={1420} y={328} n={5} start={w('row')} />
      <Label x={820} y={480} start={w('take')} center={false} size={60} weight={900} color={RED}>− ends that match</Label>
      <Strip x={1420} y={478} n={5} start={w('rows')} cols={[HR, undefined, undefined, undefined, HR]} />
      <SignOff start={at(scene, 1, 0.1)} text="Your turn to spin!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': SplitScene,
  'sol1-match': MatchScene,
  'sol1-differ': DifferScene,
  'sol1-total': TotalScene,
  'sol2-row': RowScene,
  'sol2-glue': GlueScene,
  'sol2-chain': ChainScene,
  'sol2-when': WhenScene,
  traps: TrapsScene,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two painted sections, three "?" and the four paints. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Only', 'Four', <span key="c" style={{ color: RED }}>Colors?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <Spinner c={[0, 0]} r={245} n={5} letters={false} vb={[-330, -270, 660, 640]} pieces={[{ col: HR }, { col: HB }, { q: true }, { q: true }, { q: true }]} />
      <svg style={{ position: 'absolute', inset: 0 }} viewBox="-330 -270 660 640" width={660} height={640}>
        {P4.map((col, i) => <circle key={col} cx={-165 + i * 110} cy={316} r={42} fill={col} stroke={EDGE} strokeWidth={5} />)}
      </svg>
    </div>
  </ThumbFrame>
);
