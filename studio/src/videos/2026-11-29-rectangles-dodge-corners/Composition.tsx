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

export const SLUG = '2026-11-29-rectangles-dodge-corners';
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

/** "ALL = 100" chip kept top-right through Solution 1. */
const AllChip: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => (
  <Chip x={1440} y={125} start={start} end={end} color={BLU} size={56}>ALL = 100</Chip>
);

/** A small "whole grid" icon: outer box with the two grey corners. */
const Icon: React.FC<{ x: number; y: number; start: number; end?: number; hop?: number }> = ({ x, y, start, end = INF, hop = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const h = ease(f, hop, 18);
  return (
    <svg width={72} height={72} style={{ position: 'absolute', left: x + h * -70, top: y - h * 90, opacity: ease(f, start, 8) * (1 - h), transform: `scale(${pop(f, start)})` }} viewBox="0 0 72 72">
      <rect x={4} y={4} width={64} height={64} fill="rgba(239,67,67,0.25)" stroke={RED} strokeWidth={6} />
      <rect x={4} y={44} width={20} height={20} fill={GREY} stroke={RED} strokeWidth={3} />
      <rect x={48} y={8} width={20} height={20} fill={GREY} stroke={RED} strokeWidth={3} />
    </svg>
  );
};

// ---------- the grid ----------
type GD = { x0: number; yb: number; cell: number; cols: number; rows: number };
type R = [number, number, number, number]; // column lines a<b, row lines c<d (from the bottom)
const gx = (g: GD, i: number) => g.x0 + g.cell * i;
const gy = (g: GD, j: number) => g.yb - g.cell * j;
const G4 = (x0: number, yb: number, cell: number): GD => ({ x0, yb, cell, cols: 4, rows: 4 });
const GM: GD = G4(120, 720, 130); // main solution grid
const GQ: GD = G4(150, 770, 150); // question grid
const SH4: [number, number][] = [[0, 0], [3, 3]];
const SHV: [number, number][] = [[0, 0], [4, 0]];

const FS: React.CSSProperties = { position: 'absolute', left: 0, top: 0 };

/** Grid lines + shaded squares; `redAt` = frame the shaded squares get their red outline; `pulses` = [which square, frame]. */
const Board: React.FC<{ g: GD; shade?: [number, number][]; shadeAt?: number; redAt?: number; pulses?: [number, number][]; end?: number }> = ({ g, shade = SH4, shadeAt = 0, redAt = INF, pulses = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const cellRect = (c: number, r: number) => ({ x: gx(g, c), y: gy(g, r + 1), w: g.cell, h: g.cell });
  return (
    <svg width={1920} height={1080} style={{ ...FS, opacity: 1 - ease(f, end - 7, 7) }}>
      <rect x={gx(g, 0)} y={gy(g, g.rows)} width={g.cell * g.cols} height={g.cell * g.rows} fill="#fff" />
      {shade.map(([c, r], i) => {
        const q = cellRect(c, r);
        const red = ease(f, redAt, 10);
        return <rect key={i} x={q.x} y={q.y} width={q.w} height={q.h} fill={GREY} opacity={ease(f, shadeAt, 10)} stroke={RED} strokeOpacity={red} strokeWidth={8} />;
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
const Stepper: React.FC<{ g: GD; rects: R[]; t0: number; t1: number; color?: string; cx: number; cy: number; end?: number; counter?: boolean }> = ({ g, rects, t0, t1, color = RED, cx, cy, end = INF, counter = true }) => {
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
          return <rect key={i} x={q.x} y={q.y} width={q.w} height={q.h} fill={color} fillOpacity={0.05} />;
        })}
        <rect x={cur.x} y={cur.y} width={cur.w} height={cur.h} fill={color} fillOpacity={0.3} stroke={color} strokeWidth={6} />
      </svg>
      {counter && <div style={{ position: 'absolute', left: cx, top: cy, opacity: op, fontSize: 60, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{'×'}{k + 1}</div>}
    </>
  );
};

const anchorBL = (nb: number, nd: number): R[] => { const o: R[] = []; for (let d = 1; d <= nd; d++) for (let b = 1; b <= nb; b++) o.push([0, b, 0, d]); return o; };
const anchorTR = (cols: number, rows: number, nb: number, nd: number): R[] => { const o: R[] = []; for (let d = 1; d <= nd; d++) for (let b = 1; b <= nb; b++) o.push([cols - b, cols, rows - d, rows]); return o; };
const anchorBR = (cols: number, nb: number, nd: number): R[] => { const o: R[] = []; for (let d = 1; d <= nd; d++) for (let b = 1; b <= nb; b++) o.push([cols - b, cols, 0, d]); return o; };

// ---------- question card and the five choice chips ----------
const CHOICES = ['36', '68', '69', '70', '84'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 820, y = 160, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      In a {mk(m1, '4 by 4 grid')}, the two shaded squares are at {mk(m2, 'opposite corners')}. How many rectangles in the grid {mk(m3, 'contain neither shaded square')}? {mk(m4, '(A square counts as a rectangle.)')}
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
  const dodge = wf(scene, 0, 'dodge');
  const both = wf(scene, 0, 'both');
  return (
    <>
      <Board g={g} />
      <Rc g={g} r={[1, 3, 1, 3]} color={OK} start={dodge} />
      <Rc g={g} r={[0, 2, 0, 2]} color={RED} start={both} end={both + 40} />
      <Chip x={1230} y={420} start={wf(scene, 0, 'how many')} color={GRN} size={88}>How many?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const a: GD = G4(400, 790, 160);
  const g: GD = G4(a.x0 + (GQ.x0 - a.x0) * k, a.yb + (GQ.yb - a.yb) * k, a.cell + (GQ.cell - a.cell) * k);
  const pulses = [wf(scene, 3, 'thirty-six'), wf(scene, 3, 'sixty-eight'), wf(scene, 3, 'sixty-nine'), wf(scene, 3, 'seventy'), wf(scene, 3, 'eighty-four')];
  return (
    <>
      <Board g={g} pulses={[[0, wf(scene, 1, 'two shaded')], [1, wf(scene, 1, 'two shaded') + 8]]} />
      <QCard w={1040} m1={wf(scene, 1, 'four by four')} m2={wf(scene, 1, 'opposite corners')} m3={wf(scene, 2, 'contain neither')} m4={wf(scene, 2, 'a square counts')} />
      <ChoiceRow x={820} y={545} pulses={pulses} />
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
      <ChoiceRow x={820} y={545} />
      <Rc g={GQ} r={[1, 2, 2, 3]} color={VIO} start={one} end={up} />
      <Rc g={GQ} r={[1, 3, 0, 3]} color={VIO} start={up} end={whole} />
      <Rc g={GQ} r={[0, 4, 0, 4]} color={VIO} start={whole} end={L2} fa={0.12} />
      <Rc g={GQ} r={[1, 3, 0, 3]} color={OK} start={L2 + wf(scene, 1, 'counts') - L2} />
      <Rc g={GQ} r={[0, 4, 0, 4]} color={RED} start={wf(scene, 1, 'inside')} fa={0.15} />
      <Note x={820} y={650} w={1040} start={wf(scene, 1, 'only counts')} color={GRN}>Counts only if NEITHER shaded square is inside</Note>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1240} />
    <ChoiceRow x={60} y={510} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: all minus bad ----------
const LINE_T = (n: number, t0: number, dt: number) => Array.from({ length: n }, (_, i) => t0 + i * dt);

const Total: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const vt = LINE_T(5, wf(scene, 1, 'between'), 14);
  const ht = LINE_T(5, at(scene, 3, 0) + 3, 8);
  const pairAt = wf(scene, 2, 'each pair');
  return (
    <>
      <Board g={GM} redAt={wf(scene, 0, 'bad ones')} />
      <Chip x={800} y={190} start={wf(scene, 0, 'count all')} end={L3} color={BLU} size={64}>ALL {'−'} bad</Chip>
      {vt.map((t, i) => <Hi key={`v${i}`} g={GM} kind="v" i={i} start={t} color={VIO} />)}
      {vt.map((t, i) => <Label key={`n${i}`} x={gx(GM, i)} y={GM.yb + 22} center start={t + 4} size={52} color={VIO} weight={900}>{i + 1}</Label>)}
      <Label x={800} y={330} start={wf(scene, 1, 'two of')} end={L3} size={60} color={VIO} weight={900}>pick 2 lines</Label>
      <Label x={800} y={420} start={wf(scene, 1, 'five up-and-down')} end={L3} size={60} color={VIO} weight={900}>5 lines</Label>
      <EqSplit x={800} y={290} end={L4} parts={[[T`5 \times`, wf(scene, 2, 'five')], [T`4 =`, wf(scene, 2, 'four')], [T`20`, wf(scene, 2, 'twenty')]]} />
      <EqSplit x={800} y={400} end={L4} parts={[[T`20 \div 2 =`, wf(scene, 2, 'twice')], [T`10`, wf(scene, 2, 'ten')], [W('pairs'), wf(scene, 2, 'pairs')]]} />
      {/* the same pair, counted twice */}
      <Win from={pairAt} to={L4}>
        {[[800, '1', '3'], [1060, '3', '1']].map(([x, a, b], k) => (
          <div key={k} style={{ position: 'absolute', left: Number(x), top: 540, display: 'flex', gap: 10, alignItems: 'center' }}>
            {[a, b].map((n, j) => <div key={j} style={{ width: 72, height: 72, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>)}
          </div>
        ))}
        <div style={{ position: 'absolute', left: 985, top: 545, fontSize: 64, fontWeight: 900 }}>=</div>
        <div style={{ position: 'absolute', left: 1230, top: 553, fontSize: 52, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>same pair</div>
      </Win>
      {/* L4: across lines */}
      {ht.map((t, i) => <Hi key={`h${i}`} g={GM} kind="h" i={i} start={t} color={BLU} />)}
      <Label x={800} y={260} start={wf(scene, 3, 'give ten')} size={60} color={BLU} weight={900}>5 lines {'→'} 10 pairs</Label>
      <EqSplit x={800} y={390} parts={[[T`${vc(10)} \times`, wf(scene, 3, 'ten', 0, 0, 1)], [T`${bc(10)} =`, wf(scene, 3, 'ten', 0, 0, 2)], [T`100`, wf(scene, 3, 'hundred', 0, 6)]]} lastColor={BLU} />
      <AllChip start={wf(scene, 3, 'hundred', 0, 6)} />
    </>
  );
};

const Corner: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const bl = anchorBL(4, 4);
  const tr = anchorTR(4, 4, 4, 4);
  const six = wf(scene, 2, 'sixteen');
  return (
    <>
      <Board g={GM} redAt={0} pulses={[[0, wf(scene, 0, 'bottom-left')]]} />
      <AllChip start={0} />
      {/* L2 */}
      <Rc g={GM} r={[0, 2, 0, 2]} color={RED} start={L2} end={L3} />
      <Hi g={GM} kind="v" i={0} start={wf(scene, 1, 'left edge', 1)} end={L4} color={RED} w={16} />
      <Hi g={GM} kind="h" i={0} start={wf(scene, 1, 'bottom edge', 1)} end={L4} color={RED} w={16} />
      <Label x={800} y={260} start={wf(scene, 1, 'its left')} end={L3} size={56}>left side = left edge</Label>
      <Label x={800} y={370} start={wf(scene, 1, 'bottom side')} end={L3} size={56}>bottom side = bottom edge</Label>
      {/* L3 */}
      <Stepper g={GM} rects={bl} t0={wf(scene, 2, 'right side')} t1={six} cx={800} cy={470} end={L4} />
      <Label x={800} y={560} start={wf(scene, 2, 'four choices')} end={L4} size={56} color={VIO} weight={900}>4 choices each</Label>
      <EqSplit x={800} y={260} parts={[[T`4 \times`, wf(scene, 2, 'four', 0, 0, 1)], [T`4 =`, wf(scene, 2, 'four', 0, 0, 2)], [rc('16'), six]]} />
      {/* L4 */}
      <Hi g={GM} kind="v" i={4} start={L4} color={RED} w={16} />
      <Hi g={GM} kind="h" i={4} start={L4} color={RED} w={16} />
      <Stepper g={GM} rects={tr} t0={L4} t1={wf(scene, 3, 'sixteen')} cx={800} cy={520} />
      <Label x={800} y={440} start={wf(scene, 3, 'top-right')} size={52} color={C.muted}>from the top-right square</Label>
      <EqSplit x={800} y={340} parts={[[rc('16'), wf(scene, 3, 'sixteen')]]} />
    </>
  );
};

const Overlap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  return (
    <>
      <Board g={GM} redAt={0} pulses={[[0, wf(scene, 0, 'both')], [1, wf(scene, 0, 'both') + 6]]} />
      <AllChip start={0} end={L5} />
      {/* L1 */}
      <EqSplit x={800} y={260} end={L3} parts={[[T`100 -`, wf(scene, 0, 'take')], [T`(16 +`, wf(scene, 0, 'sixteen')], [T`16)`, wf(scene, 0, 'sixteen', 0, 0, 1)], [ac('?'), wf(scene, 0, 'careful')]]} />
      <Chip x={800} y={370} start={wf(scene, 0, 'both')} end={L3} color={AMB} size={60}>BOTH</Chip>
      {/* L2: all four edges, the whole grid */}
      <Hi g={GM} kind="v" i={0} start={wf(scene, 1, 'left')} end={L3} color={RED} w={16} />
      <Hi g={GM} kind="h" i={0} start={wf(scene, 1, 'bottom')} end={L3} color={RED} w={16} />
      <Hi g={GM} kind="v" i={4} start={wf(scene, 1, 'right')} end={L3} color={RED} w={16} />
      <Hi g={GM} kind="h" i={4} start={wf(scene, 1, 'top')} end={L3} color={RED} w={16} />
      <Rc g={GM} r={[0, 4, 0, 4]} color={RED} start={wf(scene, 1, 'whole grid')} end={L3} fa={0.15} />
      <Chip x={800} y={480} start={wf(scene, 1, 'just one')} end={L3 + 40} color={RED} size={60}>just 1</Chip>
      {/* L3: two lists, add back once */}
      <Win from={L3} to={L5}>
        <Label x={800} y={235} start={L3 + 2} size={56} color={RED} weight={900}>BL: 16</Label>
        <Label x={1180} y={235} start={L3 + 2} size={56} color={RED} weight={900}>TR: 16</Label>
        <Icon x={1005} y={240} start={wf(scene, 2, 'both lists')} />
        <Icon x={1385} y={240} start={wf(scene, 2, 'both lists') + 4} hop={wf(scene, 2, 'add')} />
        <Label x={1300} y={335} start={wf(scene, 2, 'twice')} end={wf(scene, 2, 'add')} size={56} color={RED} weight={900}>{'×'}2</Label>
        <Label x={800} y={335} start={wf(scene, 2, 'add')} size={52} color={GRN} weight={900}>add back once</Label>
        <EqSplit x={800} y={410} parts={[[T`16 +`, wf(scene, 2, 'sixteen')], [T`16 -`, wf(scene, 2, 'sixteen', 0, 0, 1)], [T`1 =`, wf(scene, 2, 'one', 0, -4)], [T`31`, wf(scene, 2, 'thirty-one')]]} lastColor={RED} />
      </Win>
      {/* L4 */}
      <EqSplit x={800} y={540} end={L5} parts={[[T`100 -`, wf(scene, 3, 'hundred')], [T`31 =`, wf(scene, 3, 'thirty-one')], [ac('?'), wf(scene, 3, 'leaves')]]} />
      {/* L5 */}
      <EqSplit x={800} y={470} parts={[[T`100 - 31 =`, L5], [<Tex key="a" tex="69" size={150} color={OK} />, L5 + 2]]} />
      <Confetti x={1500} y={560} start={L5 + 2} seed={7} />
      <ChoiceRow x={800} y={740} greenAt={L5 + 2} start={L5 - 2} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: sort by the sides ----------
const COLW = [330, 170, 340, 240];
const TX = 780, TY = 150, HH = 120, RH = 100;
const Table: React.FC<{ scene: Scene; end?: number }> = ({ scene, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const heads = ['left / right sides', 'how many', 'top / bottom choices', 'total'];
  // rows in the order the narration lists them: only left, only right, both, neither
  const rows: { label: string; la: number; n: string; na: number; tb?: string; tba?: number; tot?: string; tota?: number }[] = [
    { label: 'only left', la: wf(scene, 1, 'three touch'), n: '3', na: wf(scene, 1, 'three touch'), tb: '6', tba: wf(scene, 3, 'six'), tot: '18', tota: wf(scene, 3, 'eighteen') },
    { label: 'only right', la: wf(scene, 1, 'three only'), n: '3', na: wf(scene, 1, 'three', 0, 0, 1), tb: '6', tba: wf(scene, 4, 'six'), tot: '18', tota: wf(scene, 4, 'eighteen') },
    { label: 'both', la: wf(scene, 1, 'one both'), n: '1', na: wf(scene, 1, 'one both'), tb: '3', tba: wf(scene, 5, 'three ways'), tot: '3', tota: wf(scene, 5, 'three ways', 0, 20) },
    { label: 'neither', la: wf(scene, 1, 'three neither'), n: '3', na: wf(scene, 1, 'three neither'), tb: '10', tba: wf(scene, 2, 'ten'), tot: '30', tota: wf(scene, 2, 'thirty') },
  ];
  const hot: [number, number, number][] = [[3, at(scene, 2), at(scene, 3)], [0, at(scene, 3), at(scene, 4)], [1, at(scene, 4), at(scene, 5)], [2, at(scene, 5), at(scene, 6)]];
  const cells = (r: number): (string | undefined)[] => [rows[r].label, rows[r].n, rows[r].tb, rows[r].tot];
  const starts = (r: number): (number | undefined)[] => [rows[r].la, rows[r].na, rows[r].tba, rows[r].tota];
  return (
    <div style={{ position: 'absolute', left: TX, top: TY, ...fadeUp(f, 0, 10), opacity: ease(f, 0, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ display: 'flex', height: HH, background: C.violetSoft, borderRadius: '24px 24px 0 0' }}>
        {heads.map((h, i) => <div key={i} style={{ width: COLW[i], display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.05, color: VIO, padding: '0 10px', boxSizing: 'border-box' }}>{h}</div>)}
      </div>
      {rows.map((_, r) => {
        const h = hot.find(([i]) => i === r);
        const on = h && f >= h[1] && f < h[2];
        return (
          <div key={r} style={{ display: 'flex', height: RH, background: on ? 'rgba(245,159,10,0.16)' : '#fff', borderTop: `3px solid ${C.line}`, borderBottom: r === 3 ? `3px solid ${C.line}` : undefined, outline: on ? `4px solid ${AMB}` : undefined }}>
            {cells(r).map((t, i) => {
              const s = starts(r)[i];
              return (
                <div key={i} style={{ width: COLW[i], display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: i === 3 ? OK : i === 0 ? C.ink : VIO, opacity: s === undefined ? 0 : ease(f, s, 8), transform: `scale(${s === undefined || !t ? 1 : 0.8 + 0.2 * ease(f, s, 10)})` }}>{t}</div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const gl = LINE_T(5, wf(scene, 0, 'where'), 11);
  const by = GM.yb + 36;
  const sumAt = [wf(scene, 5, 'thirty'), wf(scene, 5, 'plus'), wf(scene, 5, 'plus', 0, 0, 1), wf(scene, 5, 'plus', 0, 0, 2), wf(scene, 5, 'sixty-nine')];
  const end = lineEnd(scene, 5);
  return (
    <>
      <Board g={GM} redAt={0} />
      {gl.map((t, i) => <Hi key={i} g={GM} kind="v" i={i} start={t} end={L2} color={VIO} />)}
      <Table scene={scene} end={L7} />
      {/* L2: brackets under the grid, one per kind */}
      {[
        { a: 0, b: 2, c: wf(scene, 1, 'three touch'), n: wf(scene, 1, 'three only'), h0: L4, h1: L5 },
        { a: 2, b: 4, c: wf(scene, 1, 'three only'), n: wf(scene, 1, 'one both'), h0: L5, h1: L6 },
        { a: 0, b: 4, c: wf(scene, 1, 'one both'), n: wf(scene, 1, 'three neither'), h0: L6, h1: L7 },
        { a: 1, b: 3, c: wf(scene, 1, 'three neither'), n: L3, h0: L3, h1: L4 },
      ].map((q, i) => (
        <React.Fragment key={i}>
          <Bracket g={GM} a={q.a} b={q.b} y={by} start={q.c} end={q.n} />
          <Bracket g={GM} a={q.a} b={q.b} y={by} start={q.h0} end={q.h1} />
        </React.Fragment>
      ))}
      <Chip x={800} y={705} start={wf(scene, 1, 'ten side')} end={L3} color={VIO} soft size={52}>10 side pairs</Chip>
      {/* L3 neither */}
      <Rc g={GM} r={[1, 3, 1, 3]} color={OK} start={L3} end={L4} />
      <EqSplit x={800} y={705} end={L4} parts={[[T`3 \times 10 =`, wf(scene, 2, 'ten')], [T`30`, wf(scene, 2, 'thirty')]]} lastColor={OK} />
      {/* L4 only left */}
      <Rc g={GM} r={[0, 2, 1, 3]} color={OK} start={L4} end={L5} />
      <Hi g={GM} kind="h" i={0} start={wf(scene, 3, 'bottom edge')} end={L5} color={RED} w={14} dash />
      <EqSplit x={800} y={705} end={L5} parts={[[T`3 \times`, wf(scene, 3, 'three times')], [T`6 =`, wf(scene, 3, 'six', 0, 0, 1)], [T`18`, wf(scene, 3, 'eighteen')]]} lastColor={OK} />
      {/* L5 only right */}
      <Label x={1220} y={712} start={wf(scene, 3, 'four lines')} end={L5} size={52} color={VIO} weight={900}>4 lines left {'→'} 6 pairs</Label>
      <Rc g={GM} r={[2, 4, 0, 3]} color={OK} start={L5} end={L6} />
      <Hi g={GM} kind="h" i={4} start={wf(scene, 4, 'top edge')} end={L6} color={RED} w={14} dash />
      <EqSplit x={800} y={705} end={L6} parts={[[T`3 \times 6 =`, wf(scene, 4, 'three times')], [T`18`, wf(scene, 4, 'eighteen')]]} lastColor={OK} />
      {/* L6 both, the sum */}
      <Rc g={GM} r={[0, 4, 1, 3]} color={OK} start={L6} end={L7} />
      <Hi g={GM} kind="h" i={0} start={wf(scene, 5, 'bottom')} end={L7} color={RED} w={14} dash />
      <Hi g={GM} kind="h" i={4} start={wf(scene, 5, 'top')} end={L7} color={RED} w={14} dash />
      <EqSplit x={800} y={705} parts={[[T`30 +`, sumAt[0]], [T`18 +`, sumAt[1]], [T`18 +`, sumAt[2]], [T`3 =`, sumAt[3]], [T`69`, sumAt[4]]]} lastColor={OK} />
      <Chime start={end} />
      {/* L7 */}
      <Win from={L7} to={INF}>
        <Note x={800} y={190} w={1060} start={L7 + 4} color={GRN} size={56}>When to use it</Note>
        <Note x={800} y={310} w={1060} start={wf(scene, 6, 'when overlaps')} color={VIO} size={52}>overlaps confusing {'→'} each rectangle in exactly one pile</Note>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const e = scene.frames;
  const CX = 740, CW = 1130;
  const hdr = (v: string, s: number, end: number) => <Chip x={CX + 30} y={170} start={s} end={end} color={RED} size={64}>{v}</Chip>;
  const hot: [number, number, number][] = [[1, L[0], L[2]], [3, L[2], L[5]], [4, L[5], L[6]], [0, L[6], e]];
  const strike = { 1: wf(scene, 1, 'only go'), 3: wf(scene, 4, 'seventy'), 4: wf(scene, 5, 'forgot'), 0: wf(scene, 7, 'too few') };
  return (
    <>
      <Board g={GM} redAt={0} />
      <ChoiceRow x={CX} y={740} hot={hot} strike={strike} />
      {/* 68 */}
      <Card x={CX} y={150} w={CW} h={540} start={0} end={L[2]} />
      {hdr('68', 0, L[2])}
      <EqSplit x={CX + 30} y={290} end={L[2]} parts={[[T`\text{ALL} - 16`, wf(scene, 0, 'sixteen')], [T`- 16 =`, wf(scene, 0, 'twice')], [T`68`, wf(scene, 0, 'back')]]} />
      <EqSplit x={CX + 30} y={400} end={L[2]} parts={[[T`100 -`, wf(scene, 1, 'hundred')], [T`32`, wf(scene, 1, 'thirty-two')]]} />
      <Icon x={CX + 30} y={525} start={wf(scene, 1, 'whole grid')} end={L[2]} />
      <Icon x={CX + 120} y={525} start={wf(scene, 1, 'taken away', 0, 0)} end={L[2]} />
      <Label x={CX + 215} y={528} start={wf(scene, 1, 'twice')} end={L[2]} size={52} color={RED} weight={900}>taken away twice</Label>
      {/* 70 */}
      <Card x={CX} y={150} w={CW} h={540} start={L[2]} end={L[5]} />
      {hdr('70', L[2], L[5])}
      <Label x={CX + 30} y={270} w={CW - 60} start={wf(scene, 2, 'only')} end={L[5]} size={52}>took away only the ones holding exactly one shaded square</Label>
      <Stepper g={GM} rects={[[0, 1, 0, 1], [0, 2, 0, 1], [0, 1, 0, 2], [3, 4, 3, 4], [2, 4, 3, 4], [3, 4, 2, 4]]} t0={wf(scene, 2, 'only')} t1={L[3]} cx={0} cy={0} counter={false} end={wf(scene, 3, 'includes')} />
      <EqSplit x={CX + 30} y={405} end={L[4]} size={60} parts={[[T`16 - 1 =`, wf(scene, 3, 'sixteen')], [T`15`, wf(scene, 3, 'fifteen')]]} />
      <Chip x={CX + 460} y={400} start={wf(scene, 3, 'thirty')} end={L[5]} color={RED} soft size={64}>{'×'}2 = 30</Chip>
      <Rc g={GM} r={[0, 4, 0, 4]} color={RED} start={wf(scene, 4, 'whole grid')} end={L[5]} fa={0.12} dash />
      <Label x={CX + 30} y={520} start={wf(scene, 4, 'holds both')} end={L[5]} size={50} color={RED} weight={900}>whole grid holds BOTH: slips through</Label>
      <EqSplit x={CX + 30} y={595} end={L[5]} size={60} parts={[[T`100 -`, wf(scene, 4, 'hundred')], [T`30 =`, wf(scene, 4, 'thirty')], [T`70`, wf(scene, 4, 'seventy')]]} />
      {/* 84 */}
      <Card x={CX} y={150} w={CW} h={540} start={L[5]} end={L[6]} />
      {hdr('84', L[5], L[6])}
      <EqSplit x={CX + 30} y={290} end={L[6]} parts={[[T`\text{ALL} -`, wf(scene, 5, 'took')], [T`16 =`, wf(scene, 5, 'sixteen')], [T`84`, wf(scene, 5, 'forgot')]]} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <TrCircle g={GM} start={wf(scene, 5, 'forgot')} end={L[6]} />
      </svg>
      <Label x={CX + 30} y={410} start={wf(scene, 5, 'forgot')} end={L[6]} size={56} color={RED} weight={900}>forgot this one</Label>
      {/* 36 */}
      <Card x={CX} y={150} w={CW} h={540} start={L[6]} />
      {hdr('36', L[6], INF)}
      <Rc g={GM} r={[0, 3, 1, 4]} color={OK} start={wf(scene, 6, 'top-left')} />
      <Label x={CX + 30} y={290} start={wf(scene, 6, 'three by three')} size={60} weight={900}>only the 3 by 3 block</Label>
      <Label x={CX + 30} y={400} w={CW - 60} start={wf(scene, 6, 'misses')} size={52}>the top-left block misses both corners</Label>
      <Rc g={GM} r={[1, 3, 0, 1]} color={VIO} start={wf(scene, 7, 'bottom row')} />
      <Chip x={CX + 30} y={540} start={wf(scene, 7, 'like this')} color={RED} size={60}>missed!</Chip>
    </>
  );
};
/** A dashed ring around the top-right shaded square. */
const TrCircle: React.FC<{ g: GD; start: number; end: number }> = ({ g, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={gx(g, 3.5)} cy={gy(g, 3.5)} r={g.cell * 0.78 * ease(f, start, 10)} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="20 12" />;
};

// ---------- variant ----------
const GV: GD = { x0: 360, yb: 640, cell: 120, cols: 5, rows: 3 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = ease(f, 0, 30);
  return (
    <>
      <Chip x={60} y={125} start={0} color={GRN} size={56}>Your turn!</Chip>
      <div style={{ opacity: draw }}><Board g={GV} shade={SHV} shadeAt={wf(scene, 1, 'shaded squares')} /></div>
      <Label x={gx(GV, 0) - 190} y={gy(GV, 1.5) - 34} start={wf(scene, 0, 'three rows')} size={52} color={VIO} weight={900}>3 rows</Label>
      <Label x={gx(GV, 2.5)} y={GV.yb + 26} start={wf(scene, 0, 'five columns')} size={52} color={VIO} weight={900} center>5 columns</Label>
      <Chip x={1000} y={400} start={wf(scene, 1, 'how many')} color={GRN} size={54}>How many contain neither?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Note x={60} y={235} w={1240} start={0} color={GRN} size={52}>Shaded: the bottom-left and bottom-right squares. How many rectangles contain neither?</Note>
    <Board g={{ x0: 360, yb: 780, cell: 100, cols: 5, rows: 3 }} shade={SHV} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const GVA: GD = { x0: 120, yb: 640, cell: 100, cols: 5, rows: 3 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const vt = LINE_T(6, wf(scene, 0, 'six'), 6);
  const ht = LINE_T(4, wf(scene, 1, 'four across'), 7);
  return (
    <>
      <Board g={GVA} shade={SHV} redAt={0} />
      {/* L1 */}
      {vt.map((t, i) => <Hi key={`v${i}`} g={GVA} kind="v" i={i} start={t} end={L2} color={VIO} />)}
      {ht.map((t, i) => <Hi key={`h${i}`} g={GVA} kind="h" i={i} start={t} end={L2} color={BLU} />)}
      <EqSplit x={700} y={200} end={L2} parts={[[T`6 \times 5 \div 2 =`, wf(scene, 0, 'six times')], [T`15`, wf(scene, 0, 'fifteen')]]} lastColor={VIO} />
      <Label x={700} y={305} start={wf(scene, 0, 'six')} end={L2} size={56} color={VIO} weight={900}>6 lines {'→'} 15 pairs</Label>
      <Label x={700} y={395} start={wf(scene, 1, 'four across')} end={L2} size={56} color={BLU} weight={900}>4 lines {'→'} 6 pairs</Label>
      <EqSplit x={700} y={485} end={L2} parts={[[T`15 \times`, wf(scene, 1, 'fifteen')], [T`6 =`, wf(scene, 1, 'six', 0, 0, 1)], [T`90`, wf(scene, 1, 'ninety')]]} lastColor={BLU} />
      {/* L2 */}
      <Stepper g={GVA} rects={anchorBL(5, 3)} t0={wf(scene, 2, 'right side')} t1={wf(scene, 2, 'fifteen')} cx={700} cy={420} end={wf(scene, 2, 'bottom-right')} />
      <Stepper g={GVA} rects={anchorBR(5, 5, 3)} t0={wf(scene, 2, 'bottom-right')} t1={wf(scene, 2, 'fifteen', 0, 0, 1)} cx={700} cy={420} end={L3} />
      <EqSplit x={700} y={230} end={L3} parts={[[T`5 \times`, wf(scene, 2, 'five')], [T`3 =`, wf(scene, 2, 'three')], [rc('15'), wf(scene, 2, 'fifteen')]]} />
      <EqSplit x={700} y={320} end={L3} parts={[[T`${rc('15')}`, wf(scene, 2, 'fifteen', 0, 0, 1)]]} />
      {/* L3 */}
      <Hi g={GVA} kind="v" i={0} start={wf(scene, 3, 'left')} end={L4} color={RED} w={16} />
      <Hi g={GVA} kind="v" i={5} start={wf(scene, 3, 'right')} end={L4} color={RED} w={16} />
      <Hi g={GVA} kind="h" i={0} start={wf(scene, 3, 'bottom')} end={L4} color={RED} w={16} />
      <Stepper g={GVA} rects={[[0, 5, 0, 1], [0, 5, 0, 2], [0, 5, 0, 3]]} t0={wf(scene, 3, 'top')} t1={wf(scene, 3, 'three')} cx={700} cy={300} end={L4} />
      {/* L4 */}
      <Win from={L4} to={L5}>
        <Chip x={700} y={200} start={wf(scene, 4, 'three')} color={AMB} size={56}>add back 3, not 1</Chip>
        <EqSplit x={700} y={320} parts={[[T`15 +`, wf(scene, 4, 'fifteen')], [T`15 -`, wf(scene, 4, 'fifteen', 0, 0, 1)], [T`${ac('3')} =`, wf(scene, 4, 'three', 0, 0, 1)], [T`27`, wf(scene, 4, 'twenty-seven')]]} lastColor={RED} />
        <EqSplit x={700} y={450} parts={[[T`90 -`, wf(scene, 4, 'ninety')], [T`27 =`, wf(scene, 4, 'twenty-seven', 0, 0, 1)], [ac('?'), wf(scene, 4, 'is')]]} />
      </Win>
      {/* L5 */}
      <EqSplit x={700} y={420} parts={[[T`90 - 27 =`, L5], [<Tex key="a" tex="63" size={150} color={OK} />, L5 + 2]]} />
      <Confetti x={1450} y={500} start={L5 + 2} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Note x={160} y={250} w={1600} start={wf(scene, 0, 'when the')} end={L2} color={GRN} size={64}>Good ones messy to list? Count ALL, take away the bad ones.</Note>
      <Note x={160} y={250} w={1600} start={wf(scene, 1, 'if a')} end={L3 + 400} color={VIO} size={56}>In two bad lists? Add it back once. Check how many!</Note>
      <Chip x={960} y={500} center start={wf(scene, 1, 'two bad')} end={L3 + 400} color={RED} size={60}>{'×'}2 {'→'} add back once</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Have fun!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-total': Total,
  'sol1-corner': Corner,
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

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 4x4 grid, grey corners, one green rectangle. No answer, no choices.
export const Thumb: React.FC = () => {
  const g: GD = G4(20, 540, 125);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Avoid the', <span key="u" style={{ color: RED }}>Shade?</span>]}>
      <svg width={560} height={560} viewBox="0 0 560 560">
        <rect x={g.x0} y={gy(g, 4)} width={500} height={500} fill="#fff" />
        {SH4.map(([c, r], i) => <rect key={i} x={gx(g, c)} y={gy(g, r + 1)} width={g.cell} height={g.cell} fill={GREY} stroke={RED} strokeWidth={8} />)}
        <rect x={gx(g, 1)} y={gy(g, 3)} width={250} height={250} fill={OK} fillOpacity={0.3} stroke={OK} strokeWidth={10} />
        {Array.from({ length: 5 }, (_, i) => <line key={`v${i}`} x1={gx(g, i)} x2={gx(g, i)} y1={gy(g, 0)} y2={gy(g, 4)} stroke="#333" strokeWidth={4} />)}
        {Array.from({ length: 5 }, (_, j) => <line key={`h${j}`} x1={gx(g, 0)} x2={gx(g, 4)} y1={gy(g, j)} y2={gy(g, j)} stroke="#333" strokeWidth={4} />)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
