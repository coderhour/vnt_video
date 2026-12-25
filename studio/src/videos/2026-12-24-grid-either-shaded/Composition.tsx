import React from 'react';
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

export const SLUG = '2026-12-24-grid-either-shaded';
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const bc = (s: string | number) => T`\textcolor{#3c83f6}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** KaTeX sets a trailing or leading operator tight; pad it so split rows read like one equation. */
const spaced = (t: string) => t.replace(/^\s*([+\-]|\\times|\\div)/, '\\;$1\\;').replace(/([+\-]|\\times|\\div)\s*$/, '\\;$1\\;');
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
const G4 = (x0: number, yb: number, cell: number): GD => ({ x0, yb, cell, cols: 4, rows: 4 });
const GM: GD = G4(120, 720, 130); // main solution grid
const GQ: GD = G4(150, 770, 150); // question grid
const SH4: [number, number][] = [[1, 2], [2, 1]]; // left, right (col, row from the bottom)
const SHV: [number, number][] = [[1, 1], [0, 0]]; // centre, bottom-left corner
const G3 = (x0: number, yb: number, cell: number): GD => ({ x0, yb, cell, cols: 3, rows: 3 });

const FS: React.CSSProperties = { position: 'absolute', left: 0, top: 0 };

/** Grid lines + shaded squares; `pulses` = [which square, frame]. */
const Board: React.FC<{ g: GD; shade?: [number, number][]; shadeAt?: number; pulses?: [number, number][] }> = ({ g, shade = SH4, shadeAt = 0, pulses = [] }) => {
  const f = useCurrentFrame();
  const cellRect = (c: number, r: number) => ({ x: gx(g, c), y: gy(g, r + 1), w: g.cell, h: g.cell });
  return (
    <svg width={1920} height={1080} style={FS}>
      <rect x={gx(g, 0)} y={gy(g, g.rows)} width={g.cell * g.cols} height={g.cell * g.rows} fill="#fff" />
      {shade.map(([c, r], i) => {
        const q = cellRect(c, r);
        return <rect key={i} x={q.x} y={q.y} width={q.w} height={q.h} fill={GREY} opacity={ease(f, shadeAt, 10)} />;
      })}
      {Array.from({ length: g.cols + 1 }, (_, i) => <line key={`v${i}`} x1={gx(g, i)} x2={gx(g, i)} y1={gy(g, 0)} y2={gy(g, g.rows)} stroke="#333" strokeWidth={3} />)}
      {Array.from({ length: g.rows + 1 }, (_, j) => <line key={`h${j}`} x1={gx(g, 0)} x2={gx(g, g.cols)} y1={gy(g, j)} y2={gy(g, j)} stroke="#333" strokeWidth={3} />)}
      {pulses.map(([si, t], k) => {
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 26)));
        if (p <= 0.01) return null;
        const q = cellRect(shade[si][0], shade[si][1]);
        return <rect key={k} x={q.x - 6 * p} y={q.y - 6 * p} width={q.w + 12 * p} height={q.h + 12 * p} fill="none" stroke={AMB} strokeWidth={10} opacity={p} />;
      })}
    </svg>
  );
};

/** One rectangle snapped to grid lines (translucent fill + 6 px outline). */
const Rc: React.FC<{ g: GD; r: R; color: string; start: number; end?: number; dash?: boolean; fa?: number }> = ({ g, r, color, start, end = INF, dash = false, fa = 0.3 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [a, b, c, d] = r;
  return (
    <svg width={1920} height={1080} style={{ ...FS, opacity: ease(f, start, 6) * (1 - ease(f, end - 6, 6)) }}>
      <rect x={gx(g, a)} y={gy(g, d)} width={(b - a) * g.cell} height={(d - c) * g.cell} fill={color} fillOpacity={fa} stroke={color} strokeWidth={6} strokeDasharray={dash ? '18 12' : undefined} />
    </svg>
  );
};

/** Highlight one whole grid line (kind v = vertical, h = horizontal). */
const Hi: React.FC<{ g: GD; kind: 'v' | 'h'; i: number; start: number; end?: number; color?: string; w?: number; dash?: boolean }> = ({ g, kind, i, start, end = INF, color = VIO, w = 12, dash = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const e = ease(f, start, 10);
  const x1 = kind === 'v' ? gx(g, i) : gx(g, 0);
  const x2 = kind === 'v' ? gx(g, i) : gx(g, 0) + g.cols * g.cell * e;
  const y1 = kind === 'v' ? gy(g, 0) : gy(g, i);
  const y2 = kind === 'v' ? gy(g, 0) - g.rows * g.cell * e : gy(g, i);
  return (
    <svg width={1920} height={1080} style={{ ...FS, opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '22 16' : undefined} />
    </svg>
  );
};

/** A bar under the grid spanning column lines a..b (purple bracket). */
const Bracket: React.FC<{ g: GD; a: number; b: number; y: number; start: number; end?: number; color?: string }> = ({ g, a, b, y, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const e = ease(f, start, 12);
  return (
    <svg width={1920} height={1080} style={{ ...FS, opacity: 1 - ease(f, end - 7, 7) }}>
      <path d={`M ${gx(g, a)} ${y - 16} V ${y} H ${gx(g, a) + (gx(g, b) - gx(g, a)) * e} ${e > 0.98 ? `V ${y - 16}` : ''}`} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

/** One rectangle stepping line by line through `rects`, leaving faint ghosts, with a "×n" counter. The last one lands at t1. */
const Stepper: React.FC<{ g: GD; rects: R[]; t0: number; t1: number; color?: string; cx: number; cy: number; end?: number; counter?: boolean }> = ({ g, rects, t0, t1, color = OK, cx, cy, end = INF, counter = true }) => {
  const f = useCurrentFrame();
  if (f < t0 || f >= end) return null;
  const n = rects.length;
  const dt = Math.max(1, (t1 - t0) / (n - 1));
  const k = Math.min(n - 1, Math.max(0, Math.floor((f - t0) / dt)));
  const op = ease(f, t0, 6) * (1 - ease(f, end - 7, 7));
  const box = (r: R) => ({ x: gx(g, r[0]), y: gy(g, r[3]), w: (r[1] - r[0]) * g.cell, h: (r[3] - r[2]) * g.cell });
  const cur = box(rects[k]);
  return (
    <>
      <svg width={1920} height={1080} style={{ ...FS, opacity: op }}>
        {rects.slice(0, k).map((r, i) => {
          const q = box(r);
          return <rect key={i} x={q.x} y={q.y} width={q.w} height={q.h} fill={color} fillOpacity={0.15 / n} />;
        })}
        <rect x={cur.x} y={cur.y} width={cur.w} height={cur.h} fill={color} fillOpacity={0.3} stroke={color} strokeWidth={6} />
      </svg>
      {counter && <div style={{ position: 'absolute', left: cx, top: cy, opacity: op, fontSize: 60, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{'×'}{k + 1}</div>}
    </>
  );
};

/** All rectangles with left line in a, right in b, bottom in c, top in d (lines counted from 0). */
const rects = (a: number[], b: number[], c: number[], d: number[]): R[] => {
  const o: R[] = [];
  for (const x of a) for (const y of b) for (const z of c) for (const w of d) o.push([x, y, z, w]);
  return o;
};
const LEFT36 = rects([0, 1], [2, 3, 4], [0, 1, 2], [3, 4]);
const BOTH16 = rects([0, 1], [3, 4], [0, 1], [3, 4]);

/** A violet ring round the centre of cell (c, r); `turn` moves it half a turn about the grid centre. */
const Ring: React.FC<{ g: GD; c: number; r: number; start: number; end?: number; turn?: number; color?: string }> = ({ g, c, r, start, end = INF, turn = 0, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cx = gx(g, c + 0.5), cy = gy(g, r + 0.5), ox = gx(g, g.cols / 2), oy = gy(g, g.rows / 2);
  return (
    <svg width={1920} height={1080} style={{ ...FS, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      <circle cx={cx} cy={cy} r={g.cell * 0.4} fill="none" stroke={color} strokeWidth={10} transform={`rotate(${180 * turn} ${ox} ${oy})`} />
    </svg>
  );
};

// ---------- question card and the five choice chips ----------
const CHOICES = ['16', '44', '56', '72', '100'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 820, y = 160, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      In the {mk(m1, '4 × 4 grid')} shown, two squares are shaded. {m2 < INF ? <Mark on={m2}>How many rectangles</Mark> : 'How many rectangles'} of any size {mk(m3, 'contain at least one shaded square')}? {mk(m4, '(Squares count as rectangles.)')}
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

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g: GD = G4(400, 790, 160);
  const two = wf(scene, 0, 'two shaded');
  return (
    <>
      <Board g={g} pulses={[[0, two], [1, two + 10]]} />
      <Rc g={g} r={[0, 1, 0, 2]} color={VIO} dash fa={0.12} start={wf(scene, 0, 'rectangles')} />
      <Chip x={1230} y={420} start={wf(scene, 0, 'at least')} color={GRN} size={80}>at least one?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const a: GD = G4(400, 790, 160);
  const g: GD = G4(a.x0 + (GQ.x0 - a.x0) * k, a.yb + (GQ.yb - a.yb) * k, a.cell + (GQ.cell - a.cell) * k);
  const pulses = [wf(scene, 4, 'sixteen'), wf(scene, 4, 'forty-four'), wf(scene, 4, 'fifty-six'), wf(scene, 4, 'seventy-two'), wf(scene, 4, 'hundred')];
  const touch = wf(scene, 1, 'touch');
  const dot = pop(f, touch);
  return (
    <>
      <Board g={g} pulses={[[0, wf(scene, 1, 'two shaded')], [1, wf(scene, 1, 'two shaded') + 8]]} />
      {f >= touch && f < at(scene, 2) && <svg width={1920} height={1080} style={FS}><circle cx={gx(g, 2)} cy={gy(g, 2)} r={18 * dot} fill={AMB} /></svg>}
      <QCard w={1040} m1={wf(scene, 1, 'four by four')} m3={wf(scene, 2, 'contain at least')} m2={wf(scene, 2, 'how many')} m4={wf(scene, 3, 'a square counts')} />
      <ChoiceRow x={820} y={590} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const one = wf(scene, 0, 'one little');
  const up = wf(scene, 0, 'up to');
  const whole = wf(scene, 0, 'whole grid');
  return (
    <>
      <Board g={GQ} />
      <QCard w={1040} />
      <ChoiceRow x={820} y={590} />
      <Rc g={GQ} r={[3, 4, 3, 4]} color={VIO} start={one} end={up} />
      <Rc g={GQ} r={[0, 2, 0, 3]} color={VIO} start={up} end={whole} />
      <Rc g={GQ} r={[0, 4, 0, 4]} color={VIO} start={whole} end={L2} fa={0.12} />
      <Rc g={GQ} r={[0, 2, 2, 4]} color={OK} start={wf(scene, 1, 'one shaded')} end={wf(scene, 1, 'or both')} />
      <Rc g={GQ} r={[1, 3, 1, 3]} color={OK} start={wf(scene, 1, 'or both')} />
      <Chip x={820} y={720} start={wf(scene, 1, 'holds')} color={GRN} size={56}>one or both</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Board g={G4(60, 720, 100)} />
    <QCard x={500} y={160} w={860} />
    <ChoiceRow x={500} y={600} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: add, then fix ----------
const SideChips: React.FC<{ l: [string, number]; r: [string, number]; y: number; end?: number }> = ({ l, r, y, end }) => (
  <>
    <Chip x={800} y={y} start={l[1]} end={end} color={VIO} size={52}>{l[0]}</Chip>
    <Chip x={1180} y={y} start={r[1]} end={end} color={BLU} size={52}>{r[0]}</Chip>
  </>
);
const Glow: React.FC<{ g: GD; kind: 'v' | 'h'; lo: number[]; hi: number[]; t0: number; t1: number; end?: number }> = ({ g, kind, lo, hi, t0, t1, end }) => (
  <>
    {lo.map((i, k) => <Hi key={`l${i}`} g={g} kind={kind} i={i} start={t0 + k * 5} end={end} color={VIO} />)}
    {hi.map((i, k) => <Hi key={`r${i}`} g={g} kind={kind} i={i} start={t1 + k * 5} end={end} color={BLU} />)}
  </>
);

const One: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const turn = ease(f, wf(scene, 5, 'turn'), wf(scene, 5, 'takes') - wf(scene, 5, 'turn'));
  const edge = wf(scene, 1, 'edge');
  const out = ease(f, wf(scene, 1, 'farther'), 14);
  const g = GM;
  const a = g.cell;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: `${gx(g, 2)}px ${gy(g, 2)}px`, transform: `rotate(${180 * turn}deg)` }}><Board g={g} /></div>
      {/* L2: the four edges, arrows outward */}
      {f >= edge && f < L3 && (
        <svg width={1920} height={1080} style={{ ...FS, opacity: ease(f, edge, 8) * (1 - ease(f, L3 - 7, 7)) }}>
          <rect x={gx(g, 1)} y={gy(g, 3)} width={a} height={a} fill="none" stroke={VIO} strokeWidth={14} />
          {[[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dy], i) => {
            const mx = gx(g, 1.5) + dx * a * 0.5, my = gy(g, 2.5) + dy * a * 0.5, len = 90 * out;
            const tx = mx + dx * len, ty = my + dy * len;
            return out > 0.05 ? <path key={i} d={`M ${mx} ${my} L ${tx} ${ty} M ${tx - 18 * dx - 16 * dy} ${ty - 18 * dy - 16 * dx} L ${tx} ${ty} L ${tx - 18 * dx + 16 * dy} ${ty - 18 * dy + 16 * dx}`} fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /> : null;
          })}
        </svg>
      )}
      {/* L3, L4: which lines work */}
      <Glow g={g} kind="v" lo={[0, 1]} hi={[2, 3, 4]} t0={wf(scene, 2, 'two lines')} t1={wf(scene, 2, 'three for')} end={L4} />
      <SideChips l={['left 2', wf(scene, 2, 'two lines')]} r={['right 3', wf(scene, 2, 'three for')]} y={220} end={L5} />
      <Glow g={g} kind="h" lo={[3, 4]} hi={[0, 1, 2]} t0={wf(scene, 3, 'two lines')} t1={wf(scene, 3, 'three for')} end={L5} />
      <SideChips l={['top 2', wf(scene, 3, 'two lines')]} r={['bottom 3', wf(scene, 3, 'three for')]} y={340} end={L5} />
      {/* L5 */}
      <Label x={800} y={215} start={L5} size={52} color={VIO} weight={900}>left square</Label>
      <EqSplit x={800} y={290} parts={[[T`2 \times`, wf(scene, 4, 'two times')], [T`3 \times`, wf(scene, 4, 'three')], [T`2 \times`, wf(scene, 4, 'two', 0, 0, 1)], [T`3 =`, wf(scene, 4, 'three', 0, 0, 1)], [gc('36'), wf(scene, 4, 'thirty-six')]]} />
      <Stepper g={g} rects={LEFT36} t0={L5 + 4} t1={wf(scene, 4, 'thirty-six')} cx={800} cy={420} end={L6} />
      <Ring g={g} c={1} r={2} start={wf(scene, 0, 'left shaded')} turn={turn} />
      {/* L6 */}
      <Label x={800} y={500} start={wf(scene, 5, 'right shaded')} size={52} color={VIO} weight={900}>right square</Label>
      <EqSplit x={800} y={575} parts={[[gc('36'), wf(scene, 5, 'thirty-six')], [W('more'), wf(scene, 5, 'more')]]} />
    </>
  );
};

/** A list card with the shared 16 inside. */
const ListCard: React.FC<{ x: number; y: number; title: string; start: number; inner: number; hop?: number }> = ({ x, y, title, start, inner, hop = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const h = ease(f, hop, 20);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 440, height: 210, boxSizing: 'border-box', background: '#fff', border: `5px solid ${VIO}`, borderRadius: 28, padding: '14px 28px', opacity: ease(f, start, 8), fontSize: 52, fontWeight: 900 }}>
      {title}
      <div style={{ position: 'absolute', left: 28, top: 104, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 28px', opacity: ease(f, inner, 8) * (1 - 0.85 * h), transform: `translateY(${h * 90}px)` }}>both: 16</div>
    </div>
  );
};

const Overlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const end = lineEnd(scene, 6);
  const band = (from: number, to: number, v: boolean) => f >= from && f < to && (
    <svg width={1920} height={1080} style={{ ...FS, opacity: ease(f, from, 10) * (1 - ease(f, to - 7, 7)) }}>
      <rect x={v ? gx(GM, 1) : gx(GM, 0)} y={v ? gy(GM, 4) : gy(GM, 3)} width={GM.cell * (v ? 2 : 4)} height={GM.cell * (v ? 4 : 2)} fill={AMB} fillOpacity={0.3} />
    </svg>
  );
  return (
    <>
      <Board g={GM} pulses={[[0, wf(scene, 0, 'both')], [1, wf(scene, 0, 'both') + 6]]} />
      <EqSplit x={800} y={260} end={L2} parts={[[T`36 +`, wf(scene, 0, 'thirty-six')], [T`36`, wf(scene, 0, 'thirty-six', 0, 0, 1)], [ac('?'), wf(scene, 0, 'careful')]]} />
      <Chip x={800} y={400} start={wf(scene, 0, 'both')} end={L2} color={AMB} size={60}>BOTH</Chip>
      {band(wf(scene, 1, 'middle columns'), L3, true)}
      <Glow g={GM} kind="v" lo={[0, 1]} hi={[3, 4]} t0={wf(scene, 1, 'two lines')} t1={wf(scene, 1, 'two for')} end={L3} />
      <SideChips l={['left 2', wf(scene, 1, 'two lines')]} r={['right 2', wf(scene, 1, 'two for')]} y={240} end={L4} />
      {band(wf(scene, 2, 'middle rows'), L4, false)}
      <Glow g={GM} kind="h" lo={[0, 1]} hi={[3, 4]} t0={wf(scene, 2, 'two lines')} t1={wf(scene, 2, 'two for')} end={L4} />
      <SideChips l={['bottom 2', wf(scene, 2, 'two lines')]} r={['top 2', wf(scene, 2, 'two for')]} y={360} end={L4} />
      <EqSplit x={800} y={260} end={L5} parts={[[T`2 \times`, wf(scene, 3, 'two times')], [T`2 \times`, wf(scene, 3, 'two', 0, 0, 1)], [T`2 \times`, wf(scene, 3, 'two', 0, 0, 2)], [T`2 =`, wf(scene, 3, 'two', 0, 0, 3)], [ac('16'), wf(scene, 3, 'sixteen')]]} />
      <Label x={800} y={370} start={wf(scene, 3, 'hold both')} end={L5} size={56} color={AMB} weight={900}>hold both</Label>
      <Stepper g={GM} rects={BOTH16} t0={L4 + 4} t1={wf(scene, 3, 'sixteen')} color={AMB} cx={800} cy={480} end={L5} />
      <Win from={L5} to={L6}>
        <ListCard x={800} y={210} title="left: 36" start={L5 + 2} inner={wf(scene, 4, 'both lists')} />
        <ListCard x={1340} y={210} title="right: 36" start={L5 + 2} inner={wf(scene, 4, 'both lists') + 4} hop={wf(scene, 4, 'take it')} />
        <Chip x={800} y={480} start={wf(scene, 4, 'twice')} end={wf(scene, 4, 'take it')} color={RED} size={56}>counted twice</Chip>
        <Chip x={800} y={480} start={wf(scene, 4, 'take it')} color={GRN} size={56}>take it away once</Chip>
      </Win>
      <EqSplit x={800} y={260} parts={[[T`36 +`, L6], [T`36 =`, wf(scene, 5, 'plus')], [T`72`, wf(scene, 5, 'seventy-two')]]} />
      <EqSplit x={800} y={390} parts={[[T`72 -`, wf(scene, 5, 'and seventy-two', 1)], [T`16 =`, wf(scene, 5, 'sixteen')]]} />
      <EqSplit x={1200} y={342} parts={[[<Tex key="a" tex="56" size={130} color={OK} />, wf(scene, 6, 'fifty-six')]]} />
      <Confetti x={1400} y={420} start={wf(scene, 6, 'fifty-six')} seed={7} />
      <ChoiceRow x={800} y={740} greenAt={wf(scene, 6, 'choice')} start={L7 - 2} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: sort by the columns ----------
const COLW = [400, 200, 280, 180];
const TX = 780, TY = 150, HH = 130, RH = 100;
type Cell = [string, number] | null;
const Table: React.FC<{ scene: Scene; end: number }> = ({ scene, end }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const heads = ['columns covered', 'side pairs', 'top / bottom', 'total'];
  const miss = wf(scene, 2, 'miss');
  const two = wf(scene, 3, 'two pairs'), six = wf(scene, 4, 'six ways');
  const cover3 = wf(scene, 5, 'covering'), more = wf(scene, 5, 'twelve more');
  const four = wf(scene, 6, 'four pairs'), eight = wf(scene, 7, 'eight work');
  const rows: Cell[][] = [
    [['1st or 4th only', miss], ['2', miss], null, ['0', wf(scene, 2, 'nothing')]],
    [['2nd, not 3rd', two], ['2', two], ['6', six], ['12', wf(scene, 4, 'twelve')]],
    [['3rd, not 2nd', cover3], ['2', cover3 + 6], ['6', more], ['12', more]],
    [['2nd and 3rd', four], ['4', four], ['8', eight], ['32', wf(scene, 7, 'thirty-two')]],
  ];
  const hot: [number, number][] = [2, 3, 5, 6].map((l, r) => [at(scene, l), at(scene, r === 1 ? 5 : r === 3 ? 8 : l + 1)]);
  return (
    <div style={{ position: 'absolute', left: TX, top: TY, ...fadeUp(f, 0, 10), opacity: ease(f, 0, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ display: 'flex', height: HH, background: C.violetSoft, borderRadius: '24px 24px 0 0' }}>
        {heads.map((h, i) => <div key={i} style={{ width: COLW[i], display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.05, color: VIO, padding: '0 10px', boxSizing: 'border-box' }}>{h}</div>)}
      </div>
      {rows.map((row, r) => {
        const on = f >= hot[r][0] && f < hot[r][1];
        return (
          <div key={r} style={{ display: 'flex', height: RH, background: on ? 'rgba(245,159,10,0.16)' : '#fff', borderTop: `3px solid ${C.line}`, borderBottom: r === 3 ? `3px solid ${C.line}` : undefined, outline: on ? `4px solid ${AMB}` : undefined }}>
            {row.map((c, i) => (
              <div key={i} style={{ width: COLW[i], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', color: i === 3 ? OK : i === 0 ? C.ink : VIO, opacity: c ? ease(f, c[1], 8) : 0 }}>{c?.[0]}</div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8), L10 = at(scene, 9);
  const five = wf(scene, 1, 'five up-and-down');
  const by = GM.yb + 30;
  const br = (a: number, b: number, k: number, start: number, end: number, color = VIO) => <Bracket key={`${a}${b}${start}`} g={GM} a={a} b={b} y={by + k * 28} start={start} end={end} color={color} />;
  const sum = wf(scene, 8, 'twelve');
  return (
    <>
      <Board g={GM} />
      {[0, 1, 2, 3, 4].map((i) => <Hi key={i} g={GM} kind="v" i={i} start={five + i * 5} end={L3} color={VIO} />)}
      <Table scene={scene} end={L10} />
      <EqSplit x={800} y={720} end={L4} size={60} parts={[[T`5 \times`, wf(scene, 1, 'five times')], [T`4 \div 2 =`, wf(scene, 1, 'halved')], [T`10`, wf(scene, 1, 'ten')]]} />
      <Chip x={1360} y={720} start={wf(scene, 1, 'order')} end={L4} color={VIO} soft size={48}>same pair, 2 orders</Chip>
      {br(0, 1, 0, wf(scene, 2, 'first column'), L4, RED)}
      {br(3, 4, 0, wf(scene, 2, 'last'), L4, RED)}
      {br(1, 2, 0, wf(scene, 3, 'second column'), L6)}
      {br(0, 2, 1, wf(scene, 3, 'second column') + 8, L6)}
      <Rc g={GM} r={[1, 2, 1, 4]} color={OK} start={wf(scene, 3, 'left square')} end={wf(scene, 4, 'two lines')} />
      <Glow g={GM} kind="h" lo={[3, 4]} hi={[0, 1, 2]} t0={wf(scene, 4, 'two lines')} t1={wf(scene, 4, 'three on')} end={L6} />
      <EqSplit x={800} y={720} end={L6} parts={[[T`2 \times 6 =`, wf(scene, 4, 'two times')], [gc('12'), wf(scene, 4, 'twelve')]]} />
      {br(2, 3, 0, L6 + 4, L7)}
      {br(2, 4, 1, L6 + 12, L7)}
      <Rc g={GM} r={[2, 3, 0, 3]} color={OK} start={wf(scene, 5, 'same way')} end={L7} />
      {br(1, 3, 0, wf(scene, 6, 'four pairs'), L9)}
      {br(1, 4, 1, wf(scene, 6, 'four pairs') + 5, L9)}
      {br(0, 3, 2, wf(scene, 6, 'four pairs') + 10, L9)}
      {br(0, 4, 3, wf(scene, 6, 'four pairs') + 15, L9)}
      <Rc g={GM} r={[0, 4, 1, 3]} color={OK} start={wf(scene, 6, 'middle row')} end={wf(scene, 7, 'two miss')} />
      <Rc g={GM} r={[0, 4, 3, 4]} color={RED} start={wf(scene, 7, 'two miss')} end={wf(scene, 7, 'eight work')} />
      <Rc g={GM} r={[0, 4, 0, 1]} color={RED} start={wf(scene, 7, 'two miss') + 8} end={wf(scene, 7, 'eight work')} />
      <Rc g={GM} r={[0, 4, 1, 3]} color={OK} start={wf(scene, 7, 'eight work')} end={L9} />
      <EqSplit x={800} y={720} end={L9} size={60} parts={[[T`10 -`, wf(scene, 7, 'ten')], [T`2 =`, wf(scene, 7, 'two', 0, 0, 0)], [T`8`, wf(scene, 7, 'eight')]]} />
      <EqSplit x={1300} y={720} end={L9} size={60} parts={[[T`4 \times 8 =`, wf(scene, 7, 'four times')], [gc('32'), wf(scene, 7, 'thirty-two')]]} />
      <EqSplit x={800} y={720} end={L10 + 30} parts={[[T`12 +`, sum], [T`12 +`, wf(scene, 8, 'twelve', 0, 0, 1)], [T`32 =`, wf(scene, 8, 'thirty-two')], [gc('56'), wf(scene, 8, 'fifty-six')]]} />
      <Chime start={lineEnd(scene, 8)} />
      <Win from={L10}>
        <Note x={800} y={190} w={1060} start={L10 + 4} color={GRN} size={56}>When to use it</Note>
        <Note x={800} y={310} w={1060} start={wf(scene, 9, 'when overlaps')} color={VIO} size={52}>overlaps confusing {'→'} each rectangle in exactly one pile</Note>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const e = scene.frames;
  const CX = 740, CW = 1130;
  const hdr = (v: string, s: number, end: number) => <Chip x={CX + 30} y={180} start={s} end={end} color={RED} size={64}>{v}</Chip>;
  const hot: [number, number, number][] = [[0, L[0], L[1]], [3, L[1], L[2]], [4, L[2], L[3]], [1, L[3], e]];
  const strike = { 0: wf(scene, 0, 'enough'), 3: wf(scene, 1, 'counted twice'), 4: wf(scene, 2, 'miss'), 1: wf(scene, 4, "don't want") };
  return (
    <>
      <Board g={GM} />
      <ChoiceRow x={CX} y={740} hot={hot} strike={strike} />
      {/* A 16 */}
      <Card x={CX} y={150} w={CW} h={540} start={0} end={L[1]} />
      {hdr('16', 0, L[1])}
      <Rc g={GM} r={[1, 3, 1, 3]} color={AMB} start={wf(scene, 0, 'both shaded')} end={wf(scene, 0, 'just one')} />
      <Label x={CX + 30} y={310} start={wf(scene, 0, 'both shaded')} end={L[1]}>16 = both squares only</Label>
      <Rc g={GM} r={[1, 2, 2, 3]} color={OK} start={wf(scene, 0, 'just one')} end={L[1]} />
      <Chip x={CX + 30} y={450} start={wf(scene, 0, 'just one')} end={L[1]} color={OK} size={56}>just one: counts too!</Chip>
      {/* D 72 */}
      <Card x={CX} y={150} w={CW} h={540} start={L[1]} end={L[2]} />
      {hdr('72', L[1], L[2])}
      <EqSplit x={CX + 30} y={310} end={L[2]} parts={[[T`36 + 36 =`, wf(scene, 1, 'adds')], [T`72`, wf(scene, 1, 'lists')]]} />
      <Rc g={GM} r={[1, 3, 1, 3]} color={AMB} start={wf(scene, 1, 'hold both')} end={L[2]} />
      <Label x={CX + 30} y={450} start={wf(scene, 1, 'counted twice')} end={L[2]} color={RED} weight={900}>16 counted twice</Label>
      {/* E 100 */}
      <Card x={CX} y={150} w={CW} h={540} start={L[2]} end={L[3]} />
      {hdr('100', L[2], L[3])}
      <Label x={CX + 30} y={300} start={wf(scene, 2, 'every rectangle')} end={L[3]}>every rectangle in the grid</Label>
      <EqSplit x={CX + 30} y={400} end={L[3]} parts={[[T`10 \times`, wf(scene, 2, 'ten times')], [T`10 =`, wf(scene, 2, 'ten', 0, 0, 1)], [T`100`, wf(scene, 2, 'ten', 0, 12, 1)]]} />
      <Rc g={GM} r={[0, 1, 0, 1]} color={RED} start={wf(scene, 2, 'miss')} end={L[3]} />
      <Label x={CX + 30} y={540} start={wf(scene, 2, 'miss')} end={L[3]} color={RED} weight={900}>some miss both</Label>
      {/* B 44 */}
      <Card x={CX} y={150} w={CW} h={540} start={L[3]} />
      {hdr('44', L[3], INF)}
      <Rc g={GM} r={[0, 1, 0, 2]} color={RED} start={wf(scene, 3, 'miss both')} />
      <Label x={CX + 30} y={300} start={wf(scene, 3, 'miss both')} color={RED} weight={900}>44 = rectangles that miss both</Label>
      <EqSplit x={CX + 30} y={400} parts={[[T`100 -`, wf(scene, 4, 'one hundred')], [T`56 =`, wf(scene, 4, 'fifty-six')], [T`44`, wf(scene, 4, 'forty-four')]]} />
      <Label x={CX + 30} y={540} start={wf(scene, 4, "don't want")}>the ones we don't want</Label>
    </>
  );
};

// ---------- variant ----------
const GV: GD = G3(440, 700, 160);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={125} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ opacity: ease(f, 0, 20) }}><Board g={GV} shade={SHV} shadeAt={wf(scene, 1, 'shaded squares')} /></div>
      <Label x={gx(GV, 0) - 220} y={gy(GV, 1.5) - 34} start={wf(scene, 0, 'three rows')} size={52} color={VIO} weight={900}>3 rows</Label>
      <Label x={gx(GV, 1.5)} y={GV.yb + 26} start={wf(scene, 0, 'three columns')} size={52} color={VIO} weight={900} center>3 columns</Label>
      <Note x={1040} y={360} w={800} start={wf(scene, 2, 'how many')} size={56}>How many rectangles contain at least one shaded square?</Note>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Note x={560} y={260} w={800} start={0} size={52}>Shaded: the center square and the bottom-left corner square. How many rectangles contain at least one of them?</Note>
    <Board g={G3(60, 720, 150)} shade={SHV} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const GVA: GD = G3(120, 700, 160);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const sides = wf(scene, 0, 'four sides');
  return (
    <>
      <Board g={GVA} shade={SHV} />
      <Ring g={GVA} c={1} r={1} start={wf(scene, 0, 'center one')} end={L2} />
      <Ring g={GVA} c={0} r={0} start={wf(scene, 1, 'corner one')} end={L4} />
      <Glow g={GVA} kind="v" lo={[0, 1]} hi={[2, 3]} t0={wf(scene, 0, 'two lines')} t1={wf(scene, 0, 'two lines') + 14} end={L2} />
      <Glow g={GVA} kind="h" lo={[0, 1]} hi={[2, 3]} t0={sides} t1={sides + 14} end={L2} />
      <Label x={800} y={205} start={wf(scene, 0, 'center one')} color={VIO} weight={900}>center</Label>
      <EqSplit x={1140} y={190} parts={[[T`2 \times`, wf(scene, 0, 'two', 0, 0, 1)], [T`2 \times`, wf(scene, 0, 'two', 0, 0, 2)], [T`2 \times`, wf(scene, 0, 'two', 0, 0, 3)], [T`2 =`, wf(scene, 0, 'two', 0, 0, 4)], [gc('16'), wf(scene, 0, 'sixteen')]]} />
      <Glow g={GVA} kind="v" lo={[0]} hi={[1, 2, 3]} t0={wf(scene, 1, 'left and')} t1={wf(scene, 1, 'right and')} end={L3} />
      <Glow g={GVA} kind="h" lo={[0]} hi={[1, 2, 3]} t0={wf(scene, 1, 'bottom sides')} t1={wf(scene, 1, 'top get')} end={L3} />
      <Label x={800} y={345} start={wf(scene, 1, 'corner one')} color={VIO} weight={900}>corner</Label>
      <EqSplit x={1140} y={330} parts={[[T`3 \times`, wf(scene, 1, 'three lines')], [T`3 =`, wf(scene, 1, 'each')], [gc('9'), wf(scene, 1, 'nine')]]} />
      <Glow g={GVA} kind="v" lo={[0]} hi={[2, 3]} t0={wf(scene, 2, 'starts')} t1={wf(scene, 2, 'right and')} end={L4} />
      <Glow g={GVA} kind="h" lo={[0]} hi={[2, 3]} t0={wf(scene, 2, 'starts')} t1={wf(scene, 2, 'top get')} end={L4} />
      <Stepper g={GVA} rects={rects([0], [2, 3], [0], [2, 3])} t0={wf(scene, 2, 'two each')} t1={wf(scene, 2, 'four')} color={AMB} cx={300} cy={740} end={L4} />
      <Label x={800} y={485} start={wf(scene, 2, 'both')} color={AMB} weight={900}>both</Label>
      <EqSplit x={1140} y={470} parts={[[T`2 \times`, wf(scene, 2, 'two each')], [T`2 =`, wf(scene, 2, 'two each', 1)], [ac('4'), wf(scene, 2, 'four')]]} />
      <EqSplit x={800} y={625} parts={[[T`16 + 9 =`, L4 + 2], [T`25`, wf(scene, 3, 'twenty-five')]]} />
      <EqSplit x={800} y={745} parts={[[T`25 -`, wf(scene, 3, 'take away')], [T`${ac('4')} =`, wf(scene, 3, 'four')]]} />
      <EqSplit x={1150} y={702} parts={[[<Tex key="a" tex="21" size={120} color={OK} />, L5 + 2]]} />
      <Confetti x={1240} y={740} start={L5 + 2} seed={11} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const lens = ease(f, wf(scene, 1, 'overlap'), 12);
  return (
    <>
      <Win to={L3 + 4}>
        <svg width={1920} height={1080} style={FS}>
          <defs><clipPath id="lc"><circle cx={800} cy={450} r={270} /></clipPath></defs>
          <circle cx={800} cy={450} r={270} fill={VIO} fillOpacity={0.14} stroke={VIO} strokeWidth={8} opacity={ease(f, wf(scene, 0, 'one thing'), 10)} />
          <circle cx={1120} cy={450} r={270} fill={BLU} fillOpacity={0.14} stroke={BLU} strokeWidth={8} opacity={ease(f, wf(scene, 0, 'another'), 10)} />
          <circle cx={1120} cy={450} r={270} fill={OK} fillOpacity={0.6} clipPath="url(#lc)" opacity={lens} />
        </svg>
        <Label x={660} y={410} center start={wf(scene, 0, 'one thing')} size={72} color={VIO} weight={900}>this</Label>
        <Label x={1260} y={410} center start={wf(scene, 0, 'another')} size={72} color={BLU} weight={900}>that</Label>
        <Label x={960} y={400} center start={wf(scene, 0, 'add')} end={wf(scene, 1, 'overlap')} size={100} weight={900}>+</Label>
        <Chip x={960} y={740} center start={wf(scene, 1, 'overlap')} color={OK} size={56}>{'−'} overlap, once</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-one': One,
  'sol1-overlap': Overlap,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// Thumbnail: the 4x4 grid, two grey squares (falling diagonal), one dashed rectangle that holds neither. No counts, no choices.
export const Thumb: React.FC = () => {
  const g: GD = G4(20, 540, 125);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['At Least', <span key="u" style={{ color: GRN }}>One!</span>]}>
      <svg width={560} height={560} viewBox="0 0 560 560">
        <rect x={g.x0} y={gy(g, 4)} width={500} height={500} fill="#fff" />
        {SH4.map(([c, r], i) => <rect key={i} x={gx(g, c)} y={gy(g, r + 1)} width={g.cell} height={g.cell} fill={GREY} />)}
        {Array.from({ length: 5 }, (_, i) => <line key={`v${i}`} x1={gx(g, i)} x2={gx(g, i)} y1={gy(g, 0)} y2={gy(g, 4)} stroke="#333" strokeWidth={4} />)}
        {Array.from({ length: 5 }, (_, j) => <line key={`h${j}`} x1={gx(g, 0)} x2={gx(g, 4)} y1={gy(g, j)} y2={gy(g, j)} stroke="#333" strokeWidth={4} />)}
        <rect x={gx(g, 0)} y={gy(g, 2)} width={125} height={250} fill="none" stroke={VIO} strokeWidth={10} strokeDasharray="24 14" />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
