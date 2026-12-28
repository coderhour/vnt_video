import React from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-two-by-five-unshaded-boxes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const BLU = C.blue;
const AMB = C.amber;
const RED = C.red;
const GREY = '#d9d9d9';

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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** KaTeX sets a trailing or leading operator tight; pad it so split rows read like one equation. */
const spaced = (t: string) => t.replace(/^\s*([+\-]|\\times|\\div)/, '$1\\;').replace(/([+\-]|\\times|\\div)\s*$/, '\\;$1\\;');
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={spaced(t)} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A bordered note card with wrapping text. */
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color = GRN, size = 52, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${color}`, borderRadius: 28, padding: '12px 32px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the grid ----------
type GD = { x0: number; yb: number; cell: number; cols: number; rows: number };
type R = [number, number, number, number]; // column lines a<b, row lines c<d (from the bottom)
const gx = (g: GD, i: number) => g.x0 + g.cell * i;
const gy = (g: GD, j: number) => g.yb - g.cell * j;
const G5 = (x0: number, yb: number, cell: number): GD => ({ x0, yb, cell, cols: 5, rows: 2 });
const GM: GD = G5(80, 580, 160); // main solution grid
const GQ: GD = G5(60, 590, 140); // question grid
const SHQ: [number, number][] = [[1, 1], [3, 0]]; // second on top, fourth at the bottom
const SHV: [number, number][] = [[2, 1], [3, 0]];

const FS: React.CSSProperties = { position: 'absolute', left: 0, top: 0 };
/** Grid lines + shaded squares; `redAt` = red outline on the shaded squares; `pulses` = [which square, frame];
 *  `turnAt` = the board makes a half-turn (shrinking on the way so it stays inside the stage); `tintAt` = the bottom row (or, with `tintSquare`,
 *  only its shaded square) is painted amber, so you can see it land on top. */
const Board: React.FC<{ g: GD; shade?: [number, number][]; shadeAt?: number[]; redAt?: number; pulses?: [number, number][]; end?: number; turnAt?: number; tintAt?: number; tintEnd?: number; tintSquare?: boolean }> = ({
  g, shade = SHQ, shadeAt = [0, 0], redAt = INF, pulses = [], end = INF, turnAt = INF, tintAt = INF, tintEnd = INF, tintSquare = false,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const sq = (c: number, r: number) => ({ x: gx(g, c), y: gy(g, r + 1), width: g.cell, height: g.cell });
  const turn = ease(f, turnAt, 55);
  const tint = ease(f, tintAt, 8) * (1 - ease(f, tintEnd - 8, 8));
  const red = ease(f, redAt, 10);
  return (
    <svg width={1920} height={1080} style={{ ...FS, opacity: 1 - ease(f, end - 7, 7), overflow: 'visible', transformOrigin: `${gx(g, g.cols / 2)}px ${gy(g, g.rows / 2)}px`, transform: `rotate(${180 * turn}deg) scale(${1 - 0.34 * Math.sin(Math.PI * turn)})` }}>
      <rect x={gx(g, 0)} y={gy(g, g.rows)} width={g.cell * g.cols} height={g.cell * g.rows} fill="#fff" />
      {!tintSquare && tint > 0 && <rect x={gx(g, 0)} y={gy(g, 1)} width={g.cell * g.cols} height={g.cell} fill={AMB} opacity={0.28 * tint} />}
      {shade.map(([c, r], i) => <rect key={i} {...sq(c, r)} fill={GREY} opacity={ease(f, shadeAt[i], 10)} stroke={RED} strokeOpacity={red} strokeWidth={8} />)}
      {tintSquare && tint > 0 && <rect {...sq(shade[1][0], shade[1][1])} fill={AMB} opacity={0.6 * tint} />}
      {range(g.cols + 1).map((i) => <line key={`v${i}`} x1={gx(g, i)} x2={gx(g, i)} y1={gy(g, 0)} y2={gy(g, g.rows)} stroke="#333" strokeWidth={3} />)}
      {range(g.rows + 1).map((j) => <line key={`h${j}`} x1={gx(g, 0)} x2={gx(g, g.cols)} y1={gy(g, j)} y2={gy(g, j)} stroke="#333" strokeWidth={3} />)}
      {pulses.map(([si, t], k) => {
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 26)));
        if (p <= 0.01) return null;
        const q = sq(shade[si][0], shade[si][1]);
        return <rect key={k} x={q.x - 6 * p} y={q.y - 6 * p} width={q.width + 12 * p} height={q.height + 12 * p} fill="none" stroke={AMB} strokeWidth={10} opacity={p} />;
      })}
    </svg>
  );
};

/** One rectangle snapped to grid lines (translucent fill + 6 px outline). */
const Rc: React.FC<{ g: GD; r: R; color: string; start: number; end?: number; sw?: number; fa?: number }> = ({ g, r, color, start, end = INF, sw = 6, fa = 0.3 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [a, b, c, d] = r;
  return (
    <svg width={1920} height={1080} style={{ ...FS, opacity: ease(f, start, 6) * (1 - ease(f, end - 6, 6)) }}>
      <rect x={gx(g, a)} y={gy(g, d)} width={(b - a) * g.cell} height={(d - c) * g.cell} fill={color} fillOpacity={fa} stroke={color} strokeWidth={sw} />
    </svg>
  );
};

/** Highlight one whole grid line (kind v = vertical, h = horizontal). */
const Hi: React.FC<{ g: GD; kind: 'v' | 'h'; i: number; start: number; end?: number; color?: string; w?: number }> = ({ g, kind, i, start, end = INF, color = VIO, w = 12 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const e = ease(f, start, 10);
  const x1 = kind === 'v' ? gx(g, i) : gx(g, 0);
  const x2 = kind === 'v' ? gx(g, i) : gx(g, 0) + g.cols * g.cell * e;
  const y1 = kind === 'v' ? gy(g, 0) : gy(g, i);
  const y2 = kind === 'v' ? gy(g, 0) - g.rows * g.cell * e : gy(g, i);
  return (
    <svg width={1920} height={1080} style={{ ...FS, opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" />
    </svg>
  );
};

/** A bracket above the top row spanning column lines a..b (one run). */
const Bracket: React.FC<{ g: GD; a: number; b: number; y: number; start: number; end?: number; color?: string }> = ({ g, a, b, y, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const e = ease(f, start, 12);
  return (
    <svg width={1920} height={1080} style={{ ...FS, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={`M ${gx(g, a)} ${y + 16} V ${y} H ${gx(g, a) + (gx(g, b) - gx(g, a)) * e} ${e > 0.98 ? `V ${y + 16}` : ''}`} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** One rectangle stepping through `rects` (rects[k] shows from times[k]), leaving faint ghosts, with an optional "×n" counter. */
const Stepper: React.FC<{ g: GD; rects: R[]; times: number[]; color?: string; cx?: number; cy?: number; end?: number }> = ({ g, rects, times, color = OK, cx, cy = 0, end = INF }) => {
  const f = useCurrentFrame();
  const t0 = times[0];
  if (f < t0 || f >= end) return null;
  const k = times.filter((t) => f >= t).length - 1;
  const op = ease(f, t0, 6) * (1 - ease(f, end - 7, 7));
  const box = (r: R) => ({ x: gx(g, r[0]), y: gy(g, r[3]), w: (r[1] - r[0]) * g.cell, h: (r[3] - r[2]) * g.cell });
  const cur = box(rects[k]);
  return (
    <>
      <svg width={1920} height={1080} style={{ ...FS, opacity: op }}>
        {rects.slice(0, k).map((r, i) => {
          const q = box(r);
          return <rect key={i} x={q.x} y={q.y} width={q.w} height={q.h} fill={color} fillOpacity={0.05} />;
        })}
        <rect x={cur.x} y={cur.y} width={cur.w} height={cur.h} fill={color} fillOpacity={0.3} stroke={color} strokeWidth={6} />
      </svg>
      {cx !== undefined && <div style={{ position: 'absolute', left: cx, top: cy, opacity: op, fontSize: 60, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{'×'}{k + 1}</div>}
    </>
  );
};

// ---------- question card and the five choice chips ----------
const CHOICES = ['13', '15', '17', '19', '28'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 820, y = 160, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      In the grid shown, with {mk(m1, '2 rows and 5 columns')}, {mk(m2, 'two squares are shaded')}. How many rectangles of any size {mk(m3, 'contain neither shaded square')}? {mk(m4, '(Squares count as rectangles.)')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; strike?: Record<number, number>; hot?: [number, number, number][]; start?: number }> = ({
  x, y, size = 48, pulses = [], greenAt = INF, strike = {}, hot = [], start = 0,
}) => {
  const f = useCurrentFrame();
  const active = hot.find(([, a, b]) => f >= a && f < b)?.[0];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const isHot = active === i;
        const dim = active !== undefined && !isHot ? 0.4 : 1;
        const sk = strike[i] !== undefined ? ease(f, strike[i], 10) : 0;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : isHot ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: dim, whiteSpace: 'nowrap', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
            {green ? ' ✓' : ''}
            {sk > 0 && <div style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${sk * 100}% + 12px)`, height: 8, marginTop: -4, borderRadius: 4, background: RED }} />}
          </div>
        );
      })}
    </div>
  );
};

/** White veil over the bottom row, so only the top row counts. */
const Veil: React.FC<{ g: GD; start: number; end?: number }> = ({ g, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: gx(g, 0) - 4, top: gy(g, 1) + 3, width: g.cell * g.cols + 8, height: g.cell + 4, background: C.bg, opacity: 0.8 * ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A bracket over a run of the top row, with its label on top. */
const Run: React.FC<{ g: GD; a: number; b: number; start: number; end?: number; label?: string; labelAt?: number }> = ({ g, a, b, start, end = INF, label, labelAt = start }) => (
  <>
    <Bracket g={g} a={a + 0.06} b={b - 0.06} y={gy(g, 2) - 32} start={start} end={end} />
    {label && <Label x={gx(g, (a + b) / 2)} y={gy(g, 2) - 112} center start={labelAt} end={end} size={56} color={VIO} weight={900}>{label}</Label>}
  </>
);

/** The three piles: rows used, and the count once it is spoken. */
const PILES = ['top row only', 'bottom row only', 'both rows'];
const Piles: React.FC<{ at3: number[]; vals?: [string, number][]; end?: number }> = ({ at3, vals = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ opacity: 1 - ease(f, end - 7, 7) }}>
      {PILES.map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: 960, top: 140 + i * 134, width: 900, height: 116, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.line}`, borderRadius: 26, padding: '0 40px 0 30px', display: 'flex', alignItems: 'center', gap: 30, ...fadeUp(f, at3[i], 10) }}>
          <svg width={100} height={76}>
            {[0, 1].map((r) => <rect key={r} x={3} y={3 + r * 35} width={94} height={35} fill={i === 2 || i === r ? VIO : '#fff'} stroke="#333" strokeWidth={4} />)}
          </svg>
          <span style={{ fontSize: 56, fontWeight: 800, flex: 1, whiteSpace: 'nowrap' }}>{t}</span>
          {vals[i] && <span style={{ fontSize: 80, fontWeight: 900, color: GRN, opacity: ease(f, vals[i][1], 6), transform: `scale(${pop(f, vals[i][1])})` }}>{vals[i][0]}</span>}
        </div>
      ))}
    </div>
  );
};

/** Column numbers under the grid; `bad` columns turn red, `good` ones green. */
const ColNums: React.FC<{ g: GD; start: number; tone: Record<number, [string, number]>; end?: number }> = ({ g, start, tone, end = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(g.cols).map((i) => <Label key={i} x={gx(g, i + 0.5)} y={gy(g, 0) + 14} center start={start} end={end} size={56} weight={900} color={tone[i] && f >= tone[i][1] ? tone[i][0] : C.muted}>{i + 1}</Label>)}
    </>
  );
};

// ---------- intro ----------
const GI: GD = G5(140, 640, 200);
const Intro: SceneComponent = ({ scene }) => {
  const how = wf(scene, 0, 'how many');
  return (
    <>
      <Board g={GI} pulses={[[0, wf(scene, 0, 'shaded')], [1, wf(scene, 0, 'shaded') + 6]]} />
      <Rc g={GI} r={[0, 3, 1, 2]} color={RED} start={wf(scene, 0, 'block')} end={how + 4} />
      <Rc g={GI} r={[2, 4, 1, 2]} color={OK} start={wf(scene, 0, 'rectangles')} />
      <Chip x={1240} y={375} start={how} color={GRN} size={88}>How many?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const g: GD = G5(GI.x0 + (GQ.x0 - GI.x0) * k, GI.yb + (GQ.yb - GI.yb) * k, GI.cell + (GQ.cell - GI.cell) * k);
  const L3 = at(scene, 2);
  return (
    <>
      <Board g={g} pulses={[[0, wf(scene, 1, 'two of')], [1, wf(scene, 1, 'two of') + 8], [0, wf(scene, 2, 'second')], [1, wf(scene, 2, 'fourth')], [0, wf(scene, 3, 'neither')], [1, wf(scene, 3, 'neither') + 8]]} />
      <QCard w={1040} m1={wf(scene, 1, 'two rows')} m2={wf(scene, 1, 'two of')} m3={wf(scene, 3, 'contain neither')} m4={wf(scene, 3, 'squares count')} />
      <ChoiceRow x={830} y={590} pulses={['thirteen', 'fifteen', 'seventeen', 'nineteen', 'twenty-eight'].map((w) => wf(scene, 4, w))} />
      <Label x={170} y={620} center start={wf(scene, 1, 'two rows')} end={L3} size={52} color={VIO} weight={900}>2 rows</Label>
      <Label x={540} y={620} center start={wf(scene, 1, 'five columns')} end={L3} size={52} color={VIO} weight={900}>5 columns</Label>
      <Label x={410} y={240} center start={wf(scene, 2, 'second')} end={wf(scene, 2, 'fourth')} size={52} color={AMB} weight={900}>2nd on top</Label>
      <Label x={410} y={620} center start={wf(scene, 2, 'fourth')} end={at(scene, 3)} size={52} color={AMB} weight={900}>4th on the bottom</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const one = wf(scene, 0, 'one little');
  const strip = wf(scene, 0, 'square');
  const whole = wf(scene, 0, 'whole grid');
  const ok = wf(scene, 1, 'counts');
  const nei = wf(scene, 1, 'neither');
  const ins = wf(scene, 1, 'inside');
  return (
    <>
      <Board g={GQ} />
      <QCard w={1040} />
      <ChoiceRow x={830} y={590} />
      <Rc g={GQ} r={[0, 1, 0, 1]} color={VIO} start={one} end={strip + 12} />
      <Rc g={GQ} r={[0, 3, 0, 1]} color={VIO} start={strip + 12} end={whole} />
      <Rc g={GQ} r={[0, 5, 0, 2]} color={VIO} start={whole} end={L2} fa={0.12} />
      <Rc g={GQ} r={[0, 1, 0, 1]} color={OK} start={ok} end={nei} />
      <Rc g={GQ} r={[0, 3, 0, 1]} color={OK} start={nei} end={ins} />
      <Rc g={GQ} r={[0, 5, 0, 2]} color={RED} start={ins} fa={0.15} />
      <Note x={60} y={715} w={1800} start={ok} color={GRN}>Counts only if NEITHER shaded square is inside it</Note>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1240} />
    <ChoiceRow x={60} y={455} />
    <Board g={G5(285, 822, 130)} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: sort by the rows ----------
const SolRows: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const top = wf(scene, 0, 'top row'), bot = wf(scene, 0, 'bottom row'), both = wf(scene, 0, 'both');
  const cut = wf(scene, 1, 'cuts');
  const s1 = wf(scene, 3, 'three single'), s2 = wf(scene, 3, 'two pairs'), s3 = wf(scene, 3, 'all three'), six = wf(scene, 3, 'six');
  const land = wf(scene, 5, 'takes');
  return (
    <>
      <Board g={GM} redAt={L2} pulses={[[0, wf(scene, 1, 'shaded')]]} turnAt={L6 + 6} tintAt={L6} />
      <Rc g={GM} r={[2, 5, 1, 2]} color={OK} start={top} end={bot} />
      <Rc g={GM} r={[0, 3, 0, 1]} color={OK} start={bot} end={both} />
      <Rc g={GM} r={[2, 3, 0, 2]} color={OK} start={both} end={L2 + 6} />
      <Piles at3={[top, bot, both]} vals={[['7', wf(scene, 4, 'seven')], ['7', wf(scene, 5, 'seven')]]} />
      <Veil g={GM} start={wf(scene, 1, 'top row')} end={L6 + 4} />
      <Run g={GM} a={0} b={1} start={cut} end={L6} label="1" labelAt={wf(scene, 2, 'one rectangle')} />
      <Run g={GM} a={2} b={5} start={cut + 8} end={L6} label="6" labelAt={six} />
      <Label x={480} y={620} center start={wf(scene, 1, 'two pieces')} end={L3} size={56} color={VIO} weight={900}>two pieces</Label>
      <Rc g={GM} r={[0, 1, 1, 2]} color={OK} start={wf(scene, 2, 'one lone')} end={L4} />
      {/* L4: 3 singles, 2 pairs, 1 triple */}
      <Stepper g={GM} rects={[[2, 3, 1, 2], [3, 4, 1, 2], [4, 5, 1, 2]]} times={[s1, s1 + 14, s1 + 28]} end={s2} />
      <Stepper g={GM} rects={[[2, 4, 1, 2], [3, 5, 1, 2]]} times={[s2, s2 + 16]} end={s3} />
      <Rc g={GM} r={[2, 5, 1, 2]} color={OK} start={s3} end={L5} />
      <Label x={80} y={610} start={s1} end={s2} size={56} color={OK} weight={900}>3 single squares</Label>
      <Label x={80} y={610} start={s2} end={s3} size={56} color={OK} weight={900}>2 pairs</Label>
      <Label x={80} y={610} start={s3} end={L5} size={56} color={OK} weight={900}>1 with all three</Label>
      <EqSplit x={80} y={710} end={L5} size={72} parts={[[T`3`, s1], [T`+ 2`, s2], [T`+ 1`, s3], [T`=`, six - 4], [T`6`, six]]} lastColor={VIO} />
      <EqSplit x={80} y={650} end={L6} size={80} parts={[[T`1`, wf(scene, 4, 'one')], [T`+ 6`, wf(scene, 4, 'six')], [T`=`, wf(scene, 4, 'seven') - 4], [T`7`, wf(scene, 4, 'seven')]]} lastColor={GRN} />
      {/* L6: the half-turn */}
      <Label x={480} y={620} center start={land} size={56} color={AMB} weight={900}>bottom row, now on top</Label>
      <Run g={GM} a={0} b={1} start={wf(scene, 5, 'place')} label="1" />
      <Run g={GM} a={2} b={5} start={wf(scene, 5, 'place') + 6} label="6" />
    </>
  );
};

const SolBoth: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const c2 = wf(scene, 0, 'second'), c4 = wf(scene, 0, 'fourth');
  const g1 = wf(scene, 1, 'first'), g3 = wf(scene, 1, 'third'), g5 = wf(scene, 1, 'fifth');
  const three = wf(scene, 2, 'three');
  return (
    <>
      <Board g={GM} redAt={0} />
      <Piles at3={[-20, -20, -20]} vals={[['7', -40], ['7', -40], ['3', three]]} />
      <ColNums g={GM} start={0} tone={{ 0: [OK, g1], 1: [RED, c2], 2: [OK, g3], 3: [RED, c4], 4: [OK, g5] }} />
      <Rc g={GM} r={[1, 2, 0, 2]} color={RED} start={c2} />
      <Rc g={GM} r={[3, 4, 0, 2]} color={RED} start={c4} />
      <Rc g={GM} r={[0, 1, 0, 2]} color={OK} start={g1} sw={0} fa={0.16} />
      <Rc g={GM} r={[2, 3, 0, 2]} color={OK} start={g3} sw={0} fa={0.16} />
      <Rc g={GM} r={[4, 5, 0, 2]} color={OK} start={g5} sw={0} fa={0.16} />
      <Label x={480} y={700} center start={wf(scene, 1, 'no two')} end={wf(scene, 2, 'single')} size={56} weight={900}>no two side by side</Label>
      <Stepper g={GM} rects={[[0, 1, 0, 2], [2, 3, 0, 2], [4, 5, 0, 2]]} times={[wf(scene, 2, 'single'), wf(scene, 2, 'wide') + 4, three]} cx={430} cy={700} />
      <EqSplit x={960} y={600} size={76} parts={[[T`7`, wf(scene, 3, 'seven')], [T`+ 7`, wf(scene, 3, 'seven', 0, 0, 1)], [T`+ 3`, wf(scene, 3, 'three')], [T`=`, wf(scene, 3, 'gives')]]} end={L5} />
      <EqSplit x={960} y={550} size={76} parts={[[T`7 + 7 + 3 =`, L5 - 8], [<Tex key="a" tex="17" size={150} color={OK} />, L5]]} />
      <Confetti x={1660} y={620} start={L5 + 2} seed={7} />
      <ChoiceRow x={940} y={765} greenAt={wf(scene, 4, 'choice')} start={L4} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: all minus bad ----------
/** One of the two lists of bad rectangles, with the shared four inside. */
const ListCard: React.FC<{ x: number; title: string; start: number; end: number; shareAt: number; dropAt?: number }> = ({ x, title, start, end, shareAt, dropAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const d = ease(f, dropAt, 16);
  return (
    <div style={{ position: 'absolute', left: x, top: 245, width: 435, height: 235, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 26, padding: '14px 26px', ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{title} <span style={{ color: RED }}>16</span></div>
      <div style={{ display: 'inline-block', marginTop: 18, background: AMB, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, shareAt, 8) * (1 - d), transform: `translateY(${d * 60}px)` }}>shared 4</div>
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L = range(10).map((i) => at(scene, i));
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const each = w(1, 'each pair');
  const lines6 = range(6).map((i) => L[1] + 2 + i * 9);
  const four = w(7, 'those four');
  const right7 = w(6, 'two', 1);
  return (
    <>
      <Board g={GM} redAt={w(0, 'bad ones')} pulses={[[0, w(3, 'top shaded')], [0, w(6, 'cover both')], [1, w(6, 'cover both') + 6]]} turnAt={L[5] + 4} tintAt={L[5]} tintEnd={L[6]} tintSquare />
      <EqSplit x={960} y={200} end={L[1]} size={80} parts={[[<span key="a" style={{ fontSize: 80, fontWeight: 900, color: BLU }}>ALL</span>, w(0, 'all')], [<span key="b" style={{ fontSize: 80, fontWeight: 900, color: RED }}>{'−'} bad ones</span>, w(0, 'take')]]} />
      {/* L2: side lines */}
      {lines6.map((t, i) => <Hi key={i} g={GM} kind="v" i={i} start={t} end={L[2]} />)}
      {lines6.map((t, i) => <Label key={`n${i}`} x={gx(GM, i)} y={596} center start={t + 3} end={L[2]} size={52} color={VIO} weight={900}>{i + 1}</Label>)}
      <EqSplit x={960} y={200} end={L[3]} size={72} parts={[[T`6`, w(1, 'six', 1)], [T`\times 5`, w(1, 'five')], [T`\div 2`, w(1, 'halved')], [T`=`, w(1, 'fifteen') - 5], [T`15`, w(1, 'fifteen')], [W('pairs'), w(1, 'pairs')]]} />
      <Label x={960} y={480} start={w(1, 'six', 1)} end={L[2]} size={56} color={VIO} weight={900}>first line: 6 choices</Label>
      <Label x={960} y={565} start={w(1, 'five')} end={L[2]} size={56} color={VIO} weight={900}>second line: 5 left</Label>
      <Win from={each} to={L[2]}>
        {[[960, '1', '3'], [1210, '3', '1']].map(([x, a, b]) => (
          <div key={x} style={{ position: 'absolute', left: Number(x), top: 360, display: 'flex', gap: 10 }}>
            {[a, b].map((n) => <div key={n} style={{ width: 76, height: 76, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>)}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 1147, top: 354, fontSize: 64, fontWeight: 900 }}>=</div>
        <div style={{ position: 'absolute', left: 1410, top: 362, fontSize: 52, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>same pair</div>
      </Win>
      {/* L3: across lines */}
      {range(3).map((j) => <Hi key={j} g={GM} kind="h" i={2 - j} start={L[2] + 4 + j * 8} end={L[3]} color={BLU} />)}
      <Stepper g={GM} rects={[[0, 5, 1, 2], [0, 5, 0, 1], [0, 5, 0, 2]]} times={[w(2, 'three pairs'), w(2, 'three pairs') + 18, w(2, 'three pairs') + 36]} color={BLU} end={w(2, 'three', 2)} />
      <Label x={960} y={320} start={w(2, 'three')} end={L[3]} size={60} color={BLU} weight={900}>3 lines</Label>
      <Label x={1190} y={320} start={w(2, 'three pairs')} end={L[3]} size={60} color={BLU} weight={900}>{'→'} 3 pairs</Label>
      <EqSplit x={960} y={430} end={L[3]} size={80} parts={[[T`15`, w(2, 'fifteen')], [T`\times 3`, w(2, 'three', 2)], [T`=`, w(2, 'forty-five') - 5], [T`45`, w(2, 'forty-five')]]} lastColor={BLU} />
      <Chip x={960} y={135} start={L[3]} end={L[9]} color={BLU} size={56}>ALL = 45</Chip>
      {/* L4: columns around the top square */}
      <Rc g={GM} r={[0, 3, 1, 2]} color={RED} start={w(3, 'cover')} end={w(3, 'two lines')} />
      {[0, 1].map((i) => <Hi key={`l${i}`} g={GM} kind="v" i={i} start={w(3, 'two lines') + i * 10} end={L[4]} />)}
      {range(4).map((i) => <Hi key={`r${i}`} g={GM} kind="v" i={2 + i} start={w(3, 'four') + i * 8} end={L[4]} color={BLU} />)}
      <Label x={960} y={260} start={w(3, 'two lines')} end={L[4]} size={56} color={VIO} weight={900}>left side: 2 lines</Label>
      <Label x={960} y={345} start={w(3, 'four')} end={L[4]} size={56} color={BLU} weight={900}>right side: 4 lines</Label>
      <EqSplit x={960} y={470} end={L[5]} size={72} parts={[[T`2`, w(3, 'two lines')], [T`\times 4`, w(3, 'four')], [T`=`, w(3, 'eight') - 5], [T`8`, w(3, 'eight')], [W('ways'), w(3, 'ways')]]} />
      {/* L5: rows */}
      <Rc g={GM} r={[0, 3, 1, 2]} color={RED} start={w(4, 'top row')} end={w(4, 'both rows')} />
      <Rc g={GM} r={[0, 3, 0, 2]} color={RED} start={w(4, 'both rows')} end={L[5]} />
      <Label x={960} y={260} start={w(4, 'top row')} end={L[5]} size={56} weight={900}>1. top row alone</Label>
      <Label x={960} y={345} start={w(4, 'both rows')} end={L[5]} size={56} weight={900}>2. both rows</Label>
      <EqSplit x={960} y={590} end={L[5]} size={72} parts={[[T`8`, w(4, 'eight')], [T`\times 2`, w(4, 'two')], [T`=`, w(4, 'sixteen') - 5], [T`16`, w(4, 'sixteen')]]} lastColor={RED} />
      {/* L6 on: the two lists */}
      <Label x={480} y={620} center start={w(5, 'sixteen')} end={L[6]} size={56} color={AMB} weight={900}>bottom square, now on top</Label>
      <ListCard x={960} title="top:" start={L[5]} end={L[9]} shareAt={w(7, 'both lists')} />
      <ListCard x={1425} title="bottom:" start={w(5, 'sixteen')} end={L[9]} shareAt={w(7, 'both lists') + 5} dropAt={w(7, 'once')} />
      {/* L7: the overlap */}
      <Rc g={GM} r={[1, 4, 0, 2]} color={RED} start={w(6, 'some')} end={w(6, 'two lines')} />
      {[0, 1].map((i) => <Hi key={`ol${i}`} g={GM} kind="v" i={i} start={w(6, 'two lines') + i * 10} end={L[7]} />)}
      {[0, 1].map((i) => <Hi key={`or${i}`} g={GM} kind="v" i={4 + i} start={right7 + i * 10} end={L[7]} color={BLU} />)}
      <Label x={gx(GM, 0.5)} y={605} center start={w(6, 'two lines')} end={L[7]} size={52} color={VIO} weight={900}>left</Label>
      <Label x={gx(GM, 4.5)} y={605} center start={right7} end={L[7]} size={52} color={BLU} weight={900}>right</Label>
      <EqSplit x={960} y={530} end={w(7, 'sixteen')} size={72} parts={[[T`2`, w(6, 'two lines')], [T`\times 2`, right7], [T`=`, w(6, 'four') - 5], [T`4`, w(6, 'four')], [W('cover both'), w(6, 'four') + 4]]} />
      {/* L8: once, not twice */}
      <Stepper g={GM} rects={[[0, 4, 0, 2], [0, 5, 0, 2], [1, 4, 0, 2], [1, 5, 0, 2]]} times={range(4).map((i) => four + i * 20)} color={RED} cx={430} cy={620} end={L[8]} />
      <EqSplit x={960} y={530} end={L[9]} size={72} parts={[[T`16`, w(7, 'sixteen')], [T`+ 16`, w(7, 'sixteen', 1)], [T`- 4`, w(7, 'minus')], [T`=`, w(7, 'twenty-eight') - 4], [rc('28'), w(7, 'twenty-eight')], [W('bad'), w(7, 'bad')]]} />
      {/* L9 */}
      <EqSplit x={960} y={635} end={L[9]} size={80} parts={[[T`45`, w(8, 'forty-five')], [T`- 28`, w(8, 'minus')], [T`=`, w(8, 'seventeen') - 4], [T`17`, w(8, 'seventeen')]]} lastColor={OK} />
      <Win from={L[8]} to={L[9]}><ChoiceRow x={940} y={760} greenAt={w(8, 'seventeen')} start={L[8]} /></Win>
      <Chime start={lineEnd(scene, 8)} />
      {/* L10 */}
      <Note x={960} y={200} w={900} start={w(9, 'when')} color={GRN} size={56}>When to use it</Note>
      <Note x={960} y={330} w={900} start={w(9, 'when', 1)} color={VIO} size={56}>Bigger grid, and the good ones are too messy to list</Note>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = range(6).map((i) => at(scene, i));
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const X = 975;
  const cards: [string, number, number][] = [['28', 0, L[1]], ['13', L[1], L[3]], ['19', L[3], L[5]], ['15', L[5], INF]];
  const hot: [number, number, number][] = [[4, 0, L[1]], [0, L[1], L[3]], [3, L[3], L[5]], [1, L[5], scene.frames]];
  const strike = { 4: w(0, 'forgot'), 0: w(2, 'twice'), 3: w(4, 'those'), 1: w(5, 'squares') };
  const all = w(3, 'all five');
  const lone = w(5, 'lone');
  return (
    <>
      <Board g={GM} redAt={0} />
      <ChoiceRow x={940} y={740} hot={hot} strike={strike} />
      {cards.map(([v, a, b]) => (
        <React.Fragment key={v}>
          <Card x={940} y={150} w={930} h={540} start={a} end={b} />
          <Chip x={X} y={175} start={a} end={b} color={RED} size={64}>{v}</Chip>
        </React.Fragment>
      ))}
      {/* E 28 */}
      <Rc g={GM} r={[1, 4, 0, 2]} color={RED} start={w(0, 'counted')} end={L[1]} />
      <Label x={X} y={310} start={w(0, 'counted')} end={L[1]} size={56}>28 is the number of BAD ones</Label>
      <Label x={X} y={420} start={w(0, 'forgot')} end={L[1]} size={56} color={RED} weight={900}>forgot the last step:</Label>
      <EqSplit x={X} y={520} end={L[1]} size={76} parts={[[T`45 - 28`, w(0, 'take')]]} />
      {/* A 13 */}
      <EqSplit x={X} y={300} end={L[3]} size={72} parts={[[T`45`, w(1, 'took')], [T`- 16`, w(1, 'sixteen')], [T`- 16`, w(1, 'twice')]]} />
      <EqSplit x={X} y={400} end={L[3]} size={72} parts={[[T`45`, w(1, 'forty-five')], [T`- 32`, w(1, 'minus')], [T`= 13`, w(1, 'thirty-two') + 8]]} />
      <Stepper g={GM} rects={[[0, 4, 0, 2], [0, 5, 0, 2], [1, 4, 0, 2], [1, 5, 0, 2]]} times={range(4).map((i) => w(2, 'four') + i * 16)} color={RED} cx={430} cy={620} end={L[3]} />
      <Label x={X} y={510} start={w(2, 'taken')} end={L[3]} size={56} color={RED} weight={900}>these 4: taken away twice</Label>
      <Label x={X} y={590} start={w(2, 'should')} end={L[3]} size={56} color={GRN} weight={900}>should go only once</Label>
      {/* D 19 */}
      <Stepper g={GM} rects={range(5).map((i): R => [i, i + 1, 0, 2])} times={range(5).map((i) => all + i * 14)} color={VIO} cx={430} cy={700} end={L[4]} />
      <ColNums g={GM} start={L[3]} end={L[5]} tone={{ 1: [RED, w(4, 'second')], 3: [RED, w(4, 'fourth')] }} />
      <Label x={X} y={310} start={all} end={L[5]} size={56}>all 5 columns, two rows tall?</Label>
      <EqSplit x={X} y={410} end={L[5]} size={76} parts={[[T`7`, w(3, 'seven')], [T`+ 7`, w(3, 'seven', 1)], [T`+ 5`, w(3, 'five', 1)], [T`= 19`, w(3, 'five', 1) + 8]]} />
      <Rc g={GM} r={[1, 2, 0, 2]} color={RED} start={w(4, 'second')} end={L[5]} />
      <Rc g={GM} r={[3, 4, 0, 2]} color={RED} start={w(4, 'fourth')} end={L[5]} />
      <Label x={X} y={540} start={w(4, 'those')} end={L[5]} size={56} color={RED} weight={900}>columns 2 and 4 are out</Label>
      {/* B 15 */}
      <Rc g={GM} r={[0, 1, 1, 2]} color={OK} start={lone} />
      <Rc g={GM} r={[4, 5, 0, 1]} color={OK} start={lone + 14} />
      <Label x={X} y={310} start={w(5, 'skipped')} size={56}>skipped the two lone squares</Label>
      <EqSplit x={X} y={410} size={76} parts={[[T`17`, w(5, 'end')], [T`- 2`, w(5, 'end') + 8], [T`= 15`, w(5, 'end') + 16]]} />
      <Chip x={X} y={550} start={w(5, 'squares')} color={RED} size={60}>missed!</Chip>
    </>
  );
};

// ---------- variant ----------
const G6 = (x0: number, yb: number, cell: number): GD => ({ x0, yb, cell, cols: 6, rows: 2 });
const GV: GD = G6(120, 600, 135);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const th = wf(scene, 1, 'third'), fo = wf(scene, 1, 'fourth');
  return (
    <>
      <Chip x={60} y={135} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ opacity: ease(f, 0, 30) }}><Board g={GV} shade={SHV} shadeAt={[th, fo]} pulses={[[0, th], [1, fo], [0, wf(scene, 2, 'neither')], [1, wf(scene, 2, 'neither') + 8]]} /></div>
      <Label x={960} y={430} start={wf(scene, 0, 'two rows')} size={56} color={VIO} weight={900}>2 rows</Label>
      <Label x={gx(GV, 3)} y={625} center start={wf(scene, 0, 'six columns')} size={56} color={VIO} weight={900}>6 columns</Label>
      <Note x={1200} y={330} w={660} start={wf(scene, 2, 'how many')} color={GRN} size={56}>How many rectangles contain neither shaded square?</Note>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={135} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Note x={60} y={250} w={1240} start={0} color={GRN} size={52}>2 rows, 6 columns. How many rectangles contain neither shaded square?</Note>
    <Board g={G6(230, 790, 150)} shade={SHV} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const GVA: GD = G6(80, 565, 135);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = range(6).map((i) => at(scene, i));
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const r2 = w(0, 'run of two'), r3 = w(0, 'run of three');
  const nine2 = w(2, 'nine');
  const ways = w(3, 'three');
  const single = w(1, 'two single');
  return (
    <>
      <Board g={GVA} shade={SHV} redAt={0} turnAt={L[2] + 4} tintAt={L[2]} tintEnd={L[3]} />
      <Piles at3={[0, 4, 8]} vals={[['9', w(1, 'nine')], ['9', nine2], ['6', w(3, 'six')]]} />
      <Veil g={GVA} start={0} end={L[2] + 4} />
      <Run g={GVA} a={0} b={2} start={r2} end={L[2]} label="run of 2" />
      <Run g={GVA} a={3} b={6} start={r3} end={L[2]} label="run of 3" />
      {/* L2 */}
      <Stepper g={GVA} rects={[[0, 1, 1, 2], [1, 2, 1, 2], [0, 2, 1, 2]]} times={[single, single + 18, w(1, 'one pair')]} end={w(1, 'run', 1)} />
      <Rc g={GVA} r={[3, 6, 1, 2]} color={OK} start={w(1, 'run', 1)} end={L[2]} />
      <EqSplit x={80} y={610} end={L[2]} size={68} parts={[[T`2`, single], [T`+ 1`, w(1, 'one pair')], [T`=`, w(1, 'three') - 5], [T`3`, w(1, 'three')]]} lastColor={VIO} />
      <EqSplit x={80} y={715} end={L[2]} size={68} parts={[[T`3 + 2 + 1`, w(1, 'three', 1)], [T`=`, w(1, 'six') - 5], [T`6`, w(1, 'six')]]} lastColor={VIO} />
      <EqSplit x={960} y={590} end={L[2]} size={76} parts={[[T`3 + 6 =`, w(1, "that's")], [T`9`, w(1, 'nine')]]} lastColor={GRN} />
      {/* L3 */}
      <Label x={gx(GVA, 3)} y={605} center start={w(2, 'bottom')} end={L[3]} size={56} color={AMB} weight={900}>bottom row, now on top</Label>
      <Run g={GVA} a={0} b={2} start={w(2, 'bottom')} end={L[3]} label="3" labelAt={w(2, 'gives')} />
      <Run g={GVA} a={3} b={6} start={w(2, 'bottom') + 6} end={L[3]} label="6" labelAt={w(2, 'gives')} />
      {/* L4 */}
      <ColNums g={GVA} start={L[3]} tone={{ 0: [OK, w(3, 'two')], 1: [OK, w(3, 'two')], 2: [RED, w(3, 'third')], 3: [RED, w(3, 'fourth')], 4: [OK, w(3, 'two')], 5: [OK, w(3, 'two')] }} />
      <Rc g={GVA} r={[2, 3, 0, 2]} color={RED} start={w(3, 'third')} />
      <Rc g={GVA} r={[3, 4, 0, 2]} color={RED} start={w(3, 'fourth')} />
      <Rc g={GVA} r={[0, 2, 0, 2]} color={OK} start={w(3, 'two')} sw={0} fa={0.16} />
      <Rc g={GVA} r={[4, 6, 0, 2]} color={OK} start={w(3, 'two')} sw={0} fa={0.16} />
      <Stepper g={GVA} rects={[[0, 1, 0, 2], [1, 2, 0, 2], [0, 2, 0, 2]]} times={[ways - 28, ways - 14, ways]} />
      <Stepper g={GVA} rects={[[4, 5, 0, 2], [5, 6, 0, 2], [4, 6, 0, 2]]} times={[ways - 28, ways - 14, ways]} />
      <EqSplit x={gx(GVA, 3)} y={690} center size={76} parts={[[T`3`, ways], [T`+ 3`, w(3, 'each', 1)], [T`=`, w(3, 'six') - 5], [T`6`, w(3, 'six')]]} lastColor={GRN} />
      {/* L5, L6 */}
      <EqSplit x={960} y={620} end={L[5]} size={76} parts={[[T`9`, w(4, 'nine')], [T`+ 9`, w(4, 'nine', 1)], [T`+ 6`, w(4, 'six')], [T`=`, w(4, 'gives')]]} />
      <EqSplit x={960} y={570} size={76} parts={[[T`9 + 9 + 6 =`, L[5] - 8], [<Tex key="a" tex="24" size={150} color={OK} />, L[5]]]} />
      <Confetti x={1660} y={640} start={L[5] + 2} seed={11} />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const rows = wf(scene, 0, 'rows'), one = wf(scene, 0, 'exactly one');
  const cut = wf(scene, 1, 'cut');
  return (
    <>
      <Board g={GM} redAt={0} end={L3} />
      <Piles at3={[rows, rows + 10, rows + 20]} end={L3} />
      <Rc g={GM} r={[2, 5, 1, 2]} color={OK} start={rows} end={rows + 24} />
      <Rc g={GM} r={[0, 3, 0, 1]} color={OK} start={rows + 24} end={rows + 48} />
      <Rc g={GM} r={[2, 3, 0, 2]} color={OK} start={rows + 48} end={L2} />
      <Label x={960} y={580} start={one} end={L3} size={56} color={GRN} weight={900}>each one in exactly one pile</Label>
      <Veil g={GM} start={L2} end={L3} />
      <Run g={GM} a={0} b={1} start={cut} end={L3} label="run" labelAt={wf(scene, 1, 'runs')} />
      <Run g={GM} a={2} b={5} start={cut + 8} end={L3} label="run" labelAt={wf(scene, 1, 'runs')} />
      <Label x={480} y={620} center start={wf(scene, 1, 'count')} end={L3} size={56} color={VIO} weight={900}>count inside every run</Label>
      <Win from={L3} to={wf(scene, 2, 'and')}><Board g={G5(460, 640, 200)} shade={[[0, 0], [3, 1]]} shadeAt={[wf(scene, 2, 'two'), wf(scene, 2, 'two') + 10]} /></Win>
      <SignOff start={wf(scene, 2, 'and')} text="Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rows': SolRows,
  'sol1-both': SolBoth,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail (`<slug>-thumb`): the 2 by 5 grid, two grey squares, one dashed rectangle with a "?". No counts.
export const Thumb: React.FC = () => {
  const g: GD = G5(10, 266, 128);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['What', 'Still', <span key="u" style={{ color: GRN }}>Fits?</span>]}>
      <svg width={660} height={276} viewBox="0 0 660 276">
        <rect x={g.x0} y={gy(g, 2)} width={640} height={256} fill="#fff" />
        {SHQ.map(([c, r]) => <rect key={c} x={gx(g, c)} y={gy(g, r + 1)} width={g.cell} height={g.cell} fill="#b9bdc7" />)}
        {range(6).map((i) => <line key={`v${i}`} x1={gx(g, i)} x2={gx(g, i)} y1={gy(g, 0)} y2={gy(g, 2)} stroke="#333" strokeWidth={5} />)}
        {range(3).map((j) => <line key={`h${j}`} x1={gx(g, 0)} x2={gx(g, 5)} y1={gy(g, j)} y2={gy(g, j)} stroke="#333" strokeWidth={5} />)}
        <rect x={gx(g, 2)} y={gy(g, 2)} width={256} height={128} fill="#d9f6ea" stroke={GRN} strokeWidth={12} strokeDasharray="24 14" />
        <text x={gx(g, 3)} y={gy(g, 1.5) + 6} fontSize={120} fontWeight={900} fill={GRN} textAnchor="middle" dominantBaseline="middle">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
