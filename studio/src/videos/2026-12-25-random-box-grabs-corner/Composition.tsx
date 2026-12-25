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

export const SLUG = '2026-12-25-random-box-grabs-corner';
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
const INK = C.ink;
const SHADE = '#d7d0ee';

/** Frame (scene-relative) where `phrase` starts in line i, estimated from its position in the text. */
const wf = (s: Scene, i: number, phrase: string, off = 0) => {
  const l = s.lines[i];
  const txt = l.text.toLowerCase();
  const k = txt.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return l.from + Math.round((l.frames * 0.92 * k) / txt.length) + off;
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const bc = (s: string | number) => T`\textcolor{#3c83f6}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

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

// ---------- the grid: columns x 0..cols left to right, rows y 0..rows TOP to bottom ----------
type GD = { x0: number; y0: number; cell: number; cols: number; rows: number };
type R = [number, number, number, number]; // column lines a<b, row lines c<d (from the top)
const gx = (g: GD, i: number) => g.x0 + g.cell * i;
const gy = (g: GD, j: number) => g.y0 + g.cell * j;
const GM: GD = { x0: 120, y0: 140, cell: 160, cols: 4, rows: 4 };
const GI: GD = { x0: 300, y0: 150, cell: 160, cols: 4, rows: 4 };
const FULL: R = [0, 4, 0, 4];
const corners = (g: GD): [number, number][] => [[0, 0], [g.cols - 1, 0], [0, g.rows - 1], [g.cols - 1, g.rows - 1]]; // TL TR BL BR
const FS: React.CSSProperties = { position: 'absolute', left: 0, top: 0 };
const pls = (f: number, t: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / 26)));

const Board: React.FC<{ g: GD; pulses?: number[]; dim?: [number, number]; end?: number }> = ({ g, pulses = [], dim = [INF, INF], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <svg width={1920} height={1080} style={{ ...FS, opacity: 1 - ease(f, end - 7, 7) }}>
      <rect x={gx(g, 0)} y={gy(g, 0)} width={g.cell * g.cols} height={g.cell * g.rows} fill="#fff" />
      {corners(g).map(([c, r], i) => (
        <rect key={i} x={gx(g, c)} y={gy(g, r)} width={g.cell} height={g.cell} fill={SHADE} opacity={i > 0 && f >= dim[0] && f < dim[1] ? 0.3 : 1} />
      ))}
      {Array.from({ length: g.cols + 1 }, (_, i) => <line key={`v${i}`} x1={gx(g, i)} x2={gx(g, i)} y1={gy(g, 0)} y2={gy(g, g.rows)} stroke={INK} strokeWidth={3} />)}
      {Array.from({ length: g.rows + 1 }, (_, j) => <line key={`h${j}`} x1={gx(g, 0)} x2={gx(g, g.cols)} y1={gy(g, j)} y2={gy(g, j)} stroke={INK} strokeWidth={3} />)}
      {pulses.map((t, k) => {
        const p = pls(f, t);
        if (p <= 0.01) return null;
        const [c, r] = corners(g)[k % 4];
        return <rect key={k} x={gx(g, c) - 6 * p} y={gy(g, r) - 6 * p} width={g.cell + 12 * p} height={g.cell + 12 * p} fill="none" stroke={AMB} strokeWidth={10} opacity={p} />;
      })}
    </svg>
  );
};

/** One rectangle snapped to grid lines. */
const Rc: React.FC<{ g: GD; r: R; color?: string; start: number; end?: number; dash?: boolean; fa?: number; sw?: number }> = ({ g, r, color = INK, start, end = INF, dash = false, fa = 0.18, sw = 8 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [a, b, c, d] = r;
  return (
    <svg width={1920} height={1080} style={{ ...FS, opacity: ease(f, start, 6) * (1 - ease(f, end - 6, 6)) }}>
      <rect x={gx(g, a)} y={gy(g, c)} width={(b - a) * g.cell} height={(d - c) * g.cell} fill={color} fillOpacity={fa} stroke={color} strokeWidth={sw} strokeDasharray={dash ? '18 12' : undefined} />
    </svg>
  );
};
/** A tint block (no outline). */
const Tint: React.FC<{ g: GD; r: R; color: string; start: number; end?: number }> = ({ g, r, color, start, end = INF }) => (
  <Rc g={g} r={r} color={color} start={start} end={end} fa={0.28} sw={0.01} />
);

/** Highlight one whole grid line (v = up-and-down, h = across). */
const Hi: React.FC<{ g: GD; kind: 'v' | 'h'; i: number; start: number; end?: number; color?: string; w?: number; dash?: boolean }> = ({ g, kind, i, start, end = INF, color = VIO, w = 12, dash = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const e = ease(f, start, 10);
  const x1 = kind === 'v' ? gx(g, i) : gx(g, 0);
  const x2 = kind === 'v' ? gx(g, i) : gx(g, 0) + g.cols * g.cell * e;
  const y1 = gy(g, kind === 'v' ? 0 : i);
  const y2 = kind === 'v' ? gy(g, 0) + g.rows * g.cell * e : gy(g, i);
  return (
    <svg width={1920} height={1080} style={{ ...FS, opacity: 1 - ease(f, end - 7, 7) }}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '22 16' : undefined} />
    </svg>
  );
};

/** One rectangle stepping through `rects`, leaving faint ghosts, with an optional "×n" counter. Lands on the last at t1. */
const Stepper: React.FC<{ g: GD; rects: R[]; t0: number; t1: number; color?: string; cx?: number; cy?: number; end?: number; counter?: boolean }> = ({ g, rects, t0, t1, color = RED, cx = 0, cy = 0, end = INF, counter = true }) => {
  const f = useCurrentFrame();
  if (f < t0 || f >= end) return null;
  const n = rects.length;
  const dt = Math.max(1, (t1 - t0) / Math.max(1, n - 1));
  const k = Math.min(n - 1, Math.max(0, Math.floor((f - t0) / dt)));
  const op = ease(f, t0, 6) * (1 - ease(f, end - 7, 7));
  const box = (r: R) => ({ x: gx(g, r[0]), y: gy(g, r[2]), w: (r[1] - r[0]) * g.cell, h: (r[3] - r[2]) * g.cell });
  const cur = box(rects[k]);
  return (
    <>
      <svg width={1920} height={1080} style={{ ...FS, opacity: op }}>
        {rects.slice(Math.max(0, k - 4), k).map((r, i) => {
          const q = box(r);
          return <rect key={i} x={q.x} y={q.y} width={q.w} height={q.h} fill={color} fillOpacity={0.05} />;
        })}
        <rect x={cur.x} y={cur.y} width={cur.w} height={cur.h} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={8} />
      </svg>
      {counter && <div style={{ position: 'absolute', left: cx, top: cy, opacity: op, fontSize: 60, fontWeight: 900, color, whiteSpace: 'nowrap' }}>{'×'}{k + 1}</div>}
    </>
  );
};

/** A small icon of the 4x4 grid with some corners lit (0 TL, 1 TR, 2 BL, 3 BR). */
const Icon: React.FC<{ x: number; y: number; lit: number[]; start: number; end?: number; color?: string; size?: number }> = ({ x, y, lit, start, end = INF, color = RED, size = 96 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const q = size / 4;
  const pos = [[0, 0], [3, 0], [0, 3], [3, 3]];
  return (
    <svg width={size} height={size} style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})` }} viewBox={`0 0 ${size} ${size}`}>
      <rect x={2} y={2} width={size - 4} height={size - 4} fill="#fff" stroke={INK} strokeWidth={3} />
      {pos.map(([c, r], i) => <rect key={i} x={c * q + 2} y={r * q + 2} width={q - 1} height={q - 1} fill={lit.includes(i) ? color : SHADE} />)}
    </svg>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, color = INK, size = 56, children }) => (
  <Label x={x} y={y} start={start} end={end} size={size} color={color} weight={900}>{children}</Label>
);

// ---------- question card, choices ----------
const CH = [['9', '25'], ['47', '100'], ['49', '100'], ['13', '25'], ['16', '25']];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; mark?: number }> = ({ x = 860, y = 150, w, sz = 44, mark = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 0, 8) }}>
      A rectangle is chosen at random from all the rectangles in a 4 × 4 grid of unit squares. Squares count as rectangles. What is the probability that it contains {mark >= INF ? 'at least one' : <Mark on={mark}>at least one</Mark>} of the four corner squares?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; greenAt?: number; size?: number }> = ({ x, y, start = 0, pulses = [], greenAt = INF, size = 52 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 8) }}>
      {CH.map(([n, d], i) => {
        const p = pulses[i] === undefined ? 0 : pls(f, pulses[i]);
        const green = i === 2 && f >= greenAt;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 16px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={T`\dfrac{${n}}{${d}}`} size={size} color={green ? '#fff' : INK} />
          </div>
        );
      })}
    </div>
  );
};

const PX = 880; // right panel left edge
const PW = 1000;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const spots: R[] = [[1, 3, 1, 3], [0, 2, 0, 3], [1, 4, 1, 2], [2, 4, 2, 4]];
  const t0 = at(scene, 0, 0.3), dt = (L1 - t0) / 4;
  return (
    <>
      <Board g={GI} />
      {spots.map((r, i) => <Rc key={i} g={GI} r={r} start={i === 0 ? 0 : t0 + (i - 1) * dt + dt * 0.4} end={t0 + i * dt + dt * 0.4} sw={10} />)}
      <Chip x={1180} y={250} start={wf(scene, 1, 'make your')} color={GRN} size={64}>Guess!</Chip>
      <Chip x={1180} y={380} start={wf(scene, 0, 'will it')} color={OK} size={80}>CATCH</Chip>
      <Label x={1230} y={500} start={wf(scene, 0, 'or miss')} size={88} color={C.muted} weight={900}>?</Label>
      <Chip x={1180} y={620} start={wf(scene, 0, 'or miss')} color={RED} size={80}>MISS</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 2), L3 = at(scene, 3);
  const ex: R[] = [[0, 2, 1, 3], [1, 4, 0, 2], [2, 3, 2, 3]];
  const pul = [wf(scene, 1, 'corner squares'), wf(scene, 1, 'corner squares', 5), wf(scene, 1, 'corner squares', 10), wf(scene, 1, 'corner squares', 15)];
  const t = (k: number) => L2 + Math.round(((L3 - L2) * k) / 3);
  return (
    <>
      <Board g={GM} pulses={pul} />
      <QCard w={PW} mark={wf(scene, 3, 'at least one')} />
      <Label x={gx(GM, 2) - 12} y={gy(GM, 0) - 62} start={wf(scene, 1, 'four by four')} end={L2} size={52} color={VIO} weight={900}>4</Label>
      <Label x={gx(GM, 0) - 50} y={gy(GM, 2) - 30} start={wf(scene, 1, 'four by four')} end={L2} size={52} color={VIO} weight={900}>4</Label>
      {ex.map((r, i) => <Rc key={i} g={GM} r={r} start={t(i)} end={t(i + 1) - 4} />)}
      <Label x={PX + 40} y={620} start={t(2)} end={L3} size={56} color={VIO} weight={900}>a 1 × 1 square counts too</Label>
      <ChoiceRow x={PX} y={560} start={wf(scene, 4, 'is it')} pulses={[wf(scene, 4, 'nine over'), wf(scene, 4, 'forty-seven'), wf(scene, 4, 'forty-nine'), wf(scene, 5, 'thirteen'), wf(scene, 5, 'sixteen')]} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const t0 = at(scene, 0, 0.12), t1 = at(scene, 0, 0.5), t2 = at(scene, 0, 0.62), t3 = at(scene, 0, 0.76);
  return (
    <>
      <Board g={GM} />
      {Array.from({ length: 5 }, (_, i) => <Hi key={`v${i}`} g={GM} kind="v" i={i} start={t0 + i * 3} end={t1} color={VIO} w={8} />)}
      {Array.from({ length: 5 }, (_, i) => <Hi key={`h${i}`} g={GM} kind="h" i={i} start={t0 + 15 + i * 3} end={t1} color={BLU} w={8} />)}
      <Rc g={GM} r={[0, 2, 0, 2]} color={OK} start={t1} end={t2} />
      <Rc g={GM} r={[0, 4, 0, 2]} color={OK} start={t2} end={t3} />
      <Rc g={GM} r={FULL} color={OK} start={t3} end={L1} fa={0.1} />
      <Chip x={PX} y={200} end={L1} start={t1} color={GRN} size={60}>1 corner</Chip>
      <Chip x={PX} y={320} end={L1} start={t2} color={GRN} size={60}>2 corners</Chip>
      <Chip x={PX} y={440} end={L1} start={t3} color={GRN} size={60}>all 4 corners</Chip>
      <Win from={L1}>
        <Note x={PX} y={230} w={PW} start={L1 + 6} color={VIO} size={48}>probability = catchers / all rectangles</Note>
        <div style={{ position: 'absolute', left: PX + 120, top: 410 }}>
          <Tex tex={T`\dfrac{\text{catchers}}{\text{all rectangles}} = \dfrac{?}{?}`} size={80} color={INK} />
        </div>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1300} />
    <Board g={{ x0: 100, y0: 430, cell: 100, cols: 4, rows: 4 }} />
    <ChoiceRow x={580} y={620} size={44} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const TL = (n: number, t0: number, dt: number) => Array.from({ length: n }, (_, i) => t0 + i * dt);
const AllChip: React.FC<{ start: number; end?: number }> = ({ start, end = INF }) => (
  <Chip x={1500} y={125} start={start} end={end} color={BLU} size={52}>ALL = 100</Chip>
);

const Total: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const vt = TL(5, wf(scene, 0, 'every rectangle'), 12);
  const pairs: R[] = [[0, 1, 0, 4], [0, 2, 0, 4], [0, 3, 0, 4], [0, 4, 0, 4]];
  const ht = TL(5, wf(scene, 2, 'five across'), 7);
  return (
    <>
      <Board g={GM} />
      {vt.map((t, i) => <Hi key={`v${i}`} g={GM} kind="v" i={i} start={t} end={L2} color={VIO} />)}
      {vt.map((t, i) => <Label key={`n${i}`} x={gx(GM, i) - 14} y={gy(GM, 4) + 10} start={t + 4} end={L2} size={52} color={VIO} weight={900} >{i + 1}</Label>)}
      <Rc g={GM} r={[1, 3, 0, 4]} color={VIO} start={wf(scene, 0, 'two of')} end={L1} />
      {[0, 1, 2, 3].map((k) => {
        const t = [wf(scene, 1, 'four'), wf(scene, 1, 'plus three'), wf(scene, 1, 'plus two'), wf(scene, 1, 'plus one')];
        return pairs.slice(0, 4 - k).map((_, j) => <Rc key={`p${k}${j}`} g={GM} r={[k, k + 1 + j, 0, 4]} color={VIO} fa={0.18} start={t[k] + j * 4} end={k < 3 ? t[k + 1] : L2} />);
      })}
      <EqSplit x={PX} y={250} end={L2} parts={[[T`4`, wf(scene, 1, 'four')], [T`+ 3`, wf(scene, 1, 'plus three')], [T`+ 2`, wf(scene, 1, 'plus two')], [T`+ 1`, wf(scene, 1, 'plus one')], [T`=`, wf(scene, 1, 'ten pairs') - 8], [vc(10), wf(scene, 1, 'ten pairs')]]} />
      {ht.map((t, i) => <Hi key={`h${i}`} g={GM} kind="h" i={i} start={t} color={BLU} />)}
      <EqSplit x={PX} y={250} parts={[[T`${bc(10)} \text{ pairs}`, wf(scene, 2, 'make ten')]]} />
      <EqSplit x={PX} y={400} parts={[[T`${vc(10)} \times`, wf(scene, 2, 'ten times')], [T`${bc(10)} =`, wf(scene, 2, 'ten times', 14)], [T`100`, wf(scene, 2, 'one hundred')]]} lastColor={BLU} />
      <AllChip start={wf(scene, 2, 'one hundred')} />
    </>
  );
};

const Corner: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const steps: R[] = [];
  for (let d = 1; d <= 4; d++) for (let b = 1; b <= 4; b++) steps.push([0, b, 0, d]);
  const gm = GM;
  const cs = corners(gm);
  const tags = [wf(scene, 3, 'every corner'), wf(scene, 3, 'sixteen for'), wf(scene, 3, 'each'), wf(scene, 3, 'adds up')];
  return (
    <>
      <Board g={gm} dim={[0, L1]} pulses={[wf(scene, 0, 'top-left')]} />
      <AllChip start={0} />
      <Rc g={gm} r={[0, 2, 0, 2]} color={OK} start={L1} end={L3} />
      <Hi g={gm} kind="v" i={0} start={wf(scene, 1, 'left side')} end={L3} color={RED} w={16} />
      <Hi g={gm} kind="h" i={0} start={wf(scene, 1, 'top side')} end={L3} color={RED} w={16} />
      <Chip x={PX} y={230} start={wf(scene, 1, 'left side')} end={L2} color={RED} soft size={52}>{'🔒'} left side stuck</Chip>
      <Chip x={PX} y={350} start={wf(scene, 1, 'top side')} end={L2} color={RED} soft size={52}>{'🔒'} top side stuck</Chip>
      <Stepper g={gm} rects={steps} t0={wf(scene, 2, 'right side')} t1={lineEnd(scene, 2) - 14} color={OK} cx={PX} cy={470} end={L3} />
      <Label x={PX} y={250} start={wf(scene, 2, 'right side')} end={L3} size={56} color={VIO} weight={900}>right side: 4 places</Label>
      <Label x={PX} y={350} start={wf(scene, 2, 'and so does')} end={L3} size={56} color={VIO} weight={900}>bottom side: 4 places</Label>
      <EqSplit x={PX} y={570} end={L3} parts={[[T`4 \times 4 =`, wf(scene, 2, 'four times four')], [gc(16), wf(scene, 2, 'sixteen')]]} />
      {cs.map(([c, r], i) => <Chip key={i} x={gx(gm, c) + 14} y={gy(gm, r) + 48} start={tags[i]} color={OK} size={52}>16</Chip>)}
      <EqSplit x={PX} y={230} parts={[[gc(16) + T`+`, tags[0]], [gc(16) + T`+`, tags[1]], [gc(16) + T`+`, tags[2]], [gc(16) + T`=`, tags[3]], [T`64`, wf(scene, 3, 'sixty-four')]]} />
    </>
  );
};

const PAIRS: [string, number[]][] = [['top', [0, 1]], ['bottom', [2, 3]], ['left', [0, 2]], ['right', [1, 3]], ['diag1', [0, 3]], ['diag2', [1, 2]]];
const Overlap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const ix = (i: number) => PX + i * 150;
  const four: R[] = [1, 2, 3, 4].map((d) => [0, 4, 0, d] as R);
  const end = lineEnd(scene, 4);
  return (
    <>
      <Board g={GM} />
      {/* L0 */}
      <Rc g={GM} r={[0, 4, 0, 2]} color={RED} start={wf(scene, 0, 'a rectangle with')} end={L1} />
      <Chip x={PX} y={440} start={wf(scene, 0, 'counted twice')} end={L1} color={RED} soft size={60}>counted 2×</Chip>
      {PAIRS.map(([, lit], i) => <Icon key={i} x={ix(i)} y={250} lit={lit} start={wf(scene, 0, 'six pairs') + i * 5} end={i < 4 ? L3 : L4} />)}
      {/* L1 */}
      <Hi g={GM} kind="v" i={0} start={L1} end={L2} color={RED} w={14} />
      <Hi g={GM} kind="h" i={0} start={L1} end={L2} color={RED} w={14} />
      <Hi g={GM} kind="v" i={4} start={L1} end={L2} color={RED} w={14} />
      <Stepper g={GM} rects={four} t0={wf(scene, 1, 'only move')} t1={wf(scene, 1, 'four rectangles') - 6} color={RED} cx={PX} cy={480} end={L2} />
      <Chip x={ix(0)} y={380} start={wf(scene, 1, 'four rectangles')} end={L2} color={AMB} size={52}>top pair: 4</Chip>
      {/* L2 */}
      {[0, 1, 2, 3].map((i) => <Tag key={i} x={ix(i) + 32} y={355} start={wf(scene, 2, 'four edges') + i * 8} end={L3} color={RED}>4</Tag>)}
      <EqSplit x={PX} y={480} end={L3} parts={[[T`4 \times 4 =`, wf(scene, 2, 'four rectangles')], [rc(16), wf(scene, 2, 'sixteen')]]} />
      {/* L3 */}
      <Rc g={GM} r={FULL} color={RED} start={L3} end={L4} fa={0.12} />
      {[4, 5].map((i) => <Tag key={i} x={ix(i) + 40} y={355} start={wf(scene, 3, 'one each') + (i - 4) * 10} end={L4} color={RED}>1</Tag>)}
      {/* L4 */}
      <EqSplit x={PX} y={480} parts={[[rc(16) + T`+ 2 =`, wf(scene, 4, 'sixteen plus')], [rc(18), wf(scene, 4, 'eighteen')]]} />
      <EqSplit x={PX} y={600} parts={[[T`64 - 18 =`, wf(scene, 4, 'sixty-four minus')], [gc(46), wf(scene, 4, 'forty-six')]]} />
    </>
  );
};

const Fix: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const end = lineEnd(scene, 5);
  const three = [[1, 2, 3], [0, 2, 3], [0, 1, 3], [0, 1, 2]];
  return (
    <>
      <Board g={GM} pulses={[wf(scene, 0, 'all four'), wf(scene, 0, 'all four') + 4, wf(scene, 0, 'all four') + 8, wf(scene, 0, 'all four') + 12]} />
      <Label x={PX} y={150} start={0} end={L[5]} size={48} color={C.muted} weight={800}>whole grid counted:</Label>
      <Rc g={GM} r={FULL} color={RED} start={0} end={L[5]} fa={0.1} />
      {/* L1 */}
      <EqSplit x={PX} y={225} end={L[2]} parts={[[T`4`, wf(scene, 1, 'four times')], [T`- 6`, wf(scene, 1, 'six times')], [rc('= -2'), wf(scene, 1, "that's minus")]]} />
      {/* L2 */}
      <EqSplit x={PX} y={225} end={L[3]} parts={[[T`4 - 6`, L[2]], [T`+ 4`, wf(scene, 2, 'add four')]]} />
      {three.map((lit, i) => <Icon key={i} x={PX + i * 130} y={330} lit={lit} start={wf(scene, 2, 'four groups') + i * 8} end={L[3]} color={VIO} />)}
      {three.map((_, i) => <Tag key={i} x={PX + i * 130 + 34} y={440} start={wf(scene, 2, 'only the whole') + i * 6} end={L[3]} color={VIO}>1</Tag>)}
      {/* L3 */}
      <EqSplit x={PX} y={225} end={L[4]} parts={[[T`4 - 6 + 4`, L[3]], [T`- 1`, wf(scene, 3, 'take away')]]} />
      <Icon x={PX} y={330} lit={[0, 1, 2, 3]} start={wf(scene, 3, 'all four')} end={L[4]} color={VIO} />
      <Tag x={PX + 120} y={345} start={wf(scene, 3, 'take away')} end={L[4]} color={VIO} size={60}>one group, −1</Tag>
      {/* L4 */}
      <EqSplit x={PX} y={225} end={L[5]} parts={[[T`4 - 6 + 4 - 1 =`, L[4] + 4], [gc(1), wf(scene, 4, 'exactly once')]]} />
      <Chip x={PX} y={350} start={wf(scene, 4, 'exactly once')} end={L[5]} color={OK} size={60}>{'✓'} counted once</Chip>
      {/* L5 */}
      <EqSplit x={PX} y={260} end={L[6]} parts={[[T`46 + 4 - 1 =`, L[5] + 4], [<Tex key="a" tex="49" size={150} color={OK} />, wf(scene, 5, 'forty-nine')]]} />
      <Chime start={end} />
      {/* L6 */}
      <Win from={L[6]}>
        <EqSplit x={PX} y={170} parts={[[T`\dfrac{49}{100}`, L[6] + 2]]} lastColor={OK} size={96} />
        <ChoiceRow x={PX} y={470} start={L[6] + 6} greenAt={L[6] + 8} />
        <Confetti x={1500} y={300} start={L[6] + 8} seed={5} />
        <div style={{ position: 'absolute', left: PX, top: 640, width: 980, height: 70, display: 'flex', borderRadius: 14, overflow: 'hidden', }}>
          <BarSeg w={490} color={OK} start={wf(scene, 6, 'fifty-one') - 40}>catch 49</BarSeg>
          <BarSeg w={490} color={RED} start={wf(scene, 6, 'fifty-one')}>miss 51</BarSeg>
        </div>
      </Win>
    </>
  );
};
const BarSeg: React.FC<{ w: number; color: string; start: number; children: React.ReactNode }> = ({ w, color, start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ width: w * ease(f, start, 12), background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', overflow: 'hidden' }}>{children}</div>;
};

// ---------- solution 2 ----------
const BLOCKS: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 2], [1, 3], [2, 4], [0, 3], [1, 4], [0, 4]];
const inside = ([a, b]: [number, number]) => a > 0 && b < 4;
/** Ten block bars: each a strip of 4 cells with the block filled. horiz = sideways (columns). */
const Bars: React.FC<{ x: number; y: number; t0: number; dt: number; redAt?: number; greenAt?: number; horiz?: boolean; end?: number }> = ({ x, y, t0, dt, redAt = INF, greenAt = INF, horiz = false, end = INF }) => {
  const f = useCurrentFrame();
  if (f < t0 || f >= end) return null;
  const cell = horiz ? 52 : 36;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: 1 - ease(f, end - 7, 7) }}>
      {BLOCKS.map((b, i) => {
        const ins = inside(b);
        const col = ins && f >= redAt ? RED : !ins && f >= greenAt ? OK : BLU;
        const s = t0 + i * dt;
        const pos = horiz ? { left: 0, top: i * 40 } : { left: i * 100, top: 0 };
        return (
          <div key={i} style={{ position: 'absolute', ...pos, display: 'flex', flexDirection: horiz ? 'row' : 'column', border: `3px solid ${INK}`, background: '#fff', opacity: ease(f, s, 8), transform: `scale(${0.8 + 0.2 * ease(f, s, 10)})` }}>
            {[0, 1, 2, 3].map((k) => <div key={k} style={{ width: horiz ? cell : 64, height: horiz ? 30 : cell, background: k >= b[0] && k < b[1] ? col : 'transparent', borderTop: !horiz && k ? `2px solid ${C.line}` : undefined, borderLeft: horiz && k ? `2px solid ${C.line}` : undefined }} />)}
          </div>
        );
      })}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const bx = GM;
  const pl = pls;
  const f = useCurrentFrame();
  void pl; void f;
  return (
    <>
      <Board g={bx} pulses={[wf(scene, 1, 'corner square'), wf(scene, 1, 'corner square', 6), wf(scene, 1, 'corner square', 12), wf(scene, 1, 'corner square', 18)]} />
      <Tint g={bx} r={[0, 4, 1, 4]} color={BLU} start={wf(scene, 0, 'block of rows')} end={L2} />
      <Tint g={bx} r={[2, 4, 0, 4]} color={AMB} start={wf(scene, 0, 'block of columns')} end={L2} />
      <Rc g={bx} r={[2, 4, 1, 4]} color={INK} start={wf(scene, 0, 'crossed')} end={L1} />
      <Label x={PX} y={200} start={wf(scene, 0, 'block of rows')} end={L1} size={56} color={BLU} weight={900}>rows 2–4</Label>
      <Label x={PX} y={300} start={wf(scene, 0, 'block of columns')} end={L1} size={56} color={AMB} weight={900}>columns 3–4</Label>
      {/* L1 */}
      <Chip x={gx(bx, 4) + 20} y={gy(bx, 0) + 50} end={L2} start={wf(scene, 1, 'outside row')} color={BLU} soft size={44}>outside</Chip>
      <Chip x={gx(bx, 4) + 20} y={gy(bx, 3) + 50} end={L2} start={wf(scene, 1, 'outside row') + 6} color={BLU} soft size={44}>outside</Chip>
      <Chip x={gx(bx, 0) + 4} y={gy(bx, 1.5) - 20} end={L2} start={wf(scene, 1, 'outside column')} color={AMB} soft size={44}>outside</Chip>
      <Chip x={gx(bx, 3) + 4} y={gy(bx, 1.5) - 20} end={L2} start={wf(scene, 1, 'outside column') + 6} color={AMB} soft size={44}>outside</Chip>
      {/* L2 */}
      <Note x={PX} y={200} w={PW} end={L3} start={L2 + 6} color={GRN} size={52}>catches a corner =</Note>
      <Note x={PX} y={310} w={PW} end={L3} start={wf(scene, 2, 'both')} color={BLU} size={52}>rows reach the outside</Note>
      <Chip x={PX + 20} y={440} end={L3} start={wf(scene, 2, 'both')} color={VIO} size={56}>AND</Chip>
      <Note x={PX} y={540} w={PW} end={L3} start={wf(scene, 2, 'both') + 10} color={AMB} size={52}>columns reach the outside</Note>
      {/* L3 */}
      <Tint g={bx} r={[0, 4, 1, 4]} color={BLU} start={L3} />
      <Tint g={bx} r={[2, 4, 0, 4]} color={AMB} start={L3} />
      <Rc g={bx} r={[0, 4, 3, 4]} color={BLU} start={wf(scene, 3, 'bottom')} fa={0.2} />
      <Rc g={bx} r={[3, 4, 0, 4]} color={AMB} start={wf(scene, 3, 'right')} fa={0.2} />
      <Rc g={bx} r={[3, 4, 3, 4]} color={OK} start={wf(scene, 3, 'cross')} fa={0.5} />
      <Chip x={PX} y={250} start={wf(scene, 3, 'cross')} color={OK} size={64}>{'✓'} catches a corner</Chip>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const end3 = lineEnd(scene, 3);
  return (
    <>
      <Board g={GM} />
      <Bars x={PX} y={200} t0={wf(scene, 0, 'ten')} dt={7} redAt={wf(scene, 1, 'row two')} greenAt={L2 + 20} end={L3} />
      <Label x={PX} y={370} start={wf(scene, 0, 'ten')} end={L3} size={56} color={BLU} weight={900}>row blocks: 10</Label>
      <Label x={PX} y={450} start={wf(scene, 1, 'just three')} end={L2} size={56} color={RED} weight={900}>inside: 3</Label>
      <EqSplit x={PX} y={450} end={L3} parts={[[T`10 - 3 =`, wf(scene, 2, 'ten minus')], [gc(7), wf(scene, 2, 'seven')]]} />
      <Label x={PX} y={560} start={wf(scene, 2, 'reach')} end={L3} size={52} color={OK} weight={900}>7 reach the outside</Label>
      <Bars x={PX} y={190} t0={L3} dt={5} horiz greenAt={L3} end={L4} />
      <EqSplit x={PX + 290} y={190} end={L4} parts={[[gc(7), wf(scene, 3, 'seven again')]]} />
      <EqSplit x={PX + 290} y={300} end={L4} parts={[[T`7 \times 7 =`, wf(scene, 3, 'seven times')], [gc(49), wf(scene, 3, 'forty-nine')]]} />
      <EqSplit x={PX + 290} y={420} end={L4} parts={[[T`\dfrac{49}{100}`, wf(scene, 3, 'out of one hundred')]]} size={80} lastColor={OK} />
      <Chip x={PX + 290} y={650} start={end3 - 10} end={L4} color={OK} size={56}>{'✓'}</Chip>
      <Chime start={end3} />
      <Note x={PX} y={240} w={PW} start={L4 + 6} color={GRN} size={56}>rows and columns chosen separately</Note>
      <EqSplit x={PX} y={430} parts={[[T`\text{rows} \times \text{columns}`, wf(scene, 4, 'separately')]]} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const f = useCurrentFrame();
  const CX = PX - 30, CW = PW + 30;
  const hdr = (v: string, s: number, end: number) => <Chip x={CX + 30} y={170} start={s} end={end} color={RED} size={60}>{v}</Chip>;
  const rows = [['A', T`\dfrac{9}{25} = \dfrac{36}{100}`], ['B', T`\dfrac{47}{100}`], ['C', T`\dfrac{49}{100}`], ['D', T`\dfrac{13}{25} = \dfrac{52}{100}`], ['E', T`\dfrac{16}{25} = \dfrac{64}{100}`]];
  return (
    <>
      <Board g={GM} />
      {/* L0 table */}
      <Win from={0} to={L[1]}>
        {rows.map(([l, t], i) => (
          <div key={i} style={{ position: 'absolute', left: CX, top: 140 + i * 134, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, i * 12 + 6, 8) }}>
            <span style={{ fontSize: 56, fontWeight: 900, color: C.muted, width: 60 }}>{l}</span>
            <Tex tex={t} size={44} />
          </div>
        ))}
      </Win>
      {/* E */}
      <Card x={CX} y={150} w={CW} h={540} start={L[1]} end={L[2]} />
      {hdr('E', L[1], L[2])}
      <EqSplit x={CX + 30} y={290} end={L[2]} size={60} parts={[[T`16 + 16 + 16 + 16 =`, wf(scene, 1, 'sixty-four')], [rc(64), wf(scene, 1, 'sixty-four') + 6]]} />
      <Chip x={CX + 30} y={430} start={wf(scene, 1, 'never fixes')} end={L[2]} color={RED} soft size={52}>overlaps not fixed</Chip>
      {/* A, first reading */}
      <Card x={CX} y={150} w={CW} h={540} start={L[2]} end={L[4]} />
      {hdr('A', L[2], L[4])}
      <EqSplit x={CX + 30} y={290} end={L[3]} size={60} parts={[[T`100 - 64 =`, wf(scene, 2, 'take that')], [rc(36), wf(scene, 2, 'thirty-six')]]} />
      {/* A, second reading: exactly one corner */}
      <Stepper g={GM} rects={[[0, 1, 0, 1], [0, 2, 0, 1], [0, 3, 0, 1], [0, 1, 0, 2], [0, 2, 0, 2], [0, 3, 0, 2], [0, 1, 0, 3], [0, 2, 0, 3], [0, 3, 0, 3]]} t0={L[3] + 6} t1={wf(scene, 3, 'bigger')} cx={0} cy={0} counter={false} end={L[4]} />
      <Label x={CX + 30} y={290} w={CW - 60} start={L[3] + 4} end={L[4]} size={52}>exactly 1 corner: the right side stops at 1, 2 or 3, and so does the bottom</Label>
      <EqSplit x={CX + 30} y={465} end={L[4]} size={60} parts={[[T`4 \times 9 =`, wf(scene, 3, 'exactly one')], [rc(36), wf(scene, 3, 'exactly one') + 10]]} />
      <Rc g={GM} r={[0, 4, 0, 2]} color={RED} dash start={wf(scene, 3, 'bigger')} end={L[4]} fa={0.08} />
      <Rc g={GM} r={FULL} color={RED} dash start={wf(scene, 3, 'bigger') + 12} end={L[4]} fa={0.08} />
      <Label x={CX + 30} y={565} start={wf(scene, 3, 'bigger')} end={L[4]} size={52} color={RED} weight={900}>2 corners, the whole grid: left out</Label>
      {/* B */}
      <Card x={CX} y={150} w={CW} h={540} start={L[4]} end={L[6]} />
      {hdr('B', L[4], L[6])}
      <EqSplit x={CX + 30} y={290} end={L[5]} size={60} parts={[[T`64 - 18 + 1 =`, wf(scene, 4, 'put')], [rc(47), wf(scene, 4, 'forty-seven')]]} />
      <Rc g={GM} r={FULL} color={RED} start={wf(scene, 4, 'whole grid')} end={L[6]} fa={0.1} />
      <EqSplit x={CX + 30} y={290} end={L[6]} size={60} parts={[[T`{-2} + 3 = 1`, wf(scene, 5, 'minus two')]]} />
      <EqSplit x={CX + 30} y={430} end={L[6]} size={60} parts={[[T`46 + 3 =`, wf(scene, 5, 'three times')], [gc(49), wf(scene, 5, 'three times') + 14]]} />
      {/* D */}
      <Card x={CX} y={150} w={CW} h={540} start={L[6]} />
      {hdr('D', L[6], INF)}
      <EqSplit x={CX + 150} y={175} end={L[7]} size={60} parts={[[rc(52), wf(scene, 6, 'fifty-two')]]} />
      <Label x={CX + 30} y={290} w={CW - 60} start={wf(scene, 6, 'twelve')} end={L[7]} size={50}>exactly 2 corners: 4 edges × 3 (each edge's 4, minus the whole grid)</Label>
      <EqSplit x={CX + 30} y={440} end={L[7]} size={60} parts={[[T`4 \times 3 =`, wf(scene, 6, 'exactly two')], [rc(12), wf(scene, 6, 'exactly two') + 6]]} />
      <EqSplit x={CX + 30} y={550} end={L[7]} size={60} parts={[[T`64 - 12 =`, wf(scene, 6, 'exactly two') + 28], [rc(52), wf(scene, 6, 'exactly two') + 36]]} />
      <Rc g={GM} r={FULL} color={RED} start={wf(scene, 7, 'whole grid')} fa={0.1} />
      <Chip x={CX + 30} y={290} start={wf(scene, 7, 'four times')} color={RED} soft size={56}>whole grid still 4×</Chip>
      <EqSplit x={CX + 30} y={425} size={60} parts={[[T`52 - 3 =`, wf(scene, 7, 'take away')], [gc(49), wf(scene, 7, 'forty-nine')]]} />
    </>
  );
};

// ---------- variant ----------
const GV: GD = { x0: 80, y0: 240, cell: 150, cols: 5, rows: 3 };
const GVA: GD = { x0: 100, y0: 250, cell: 100, cols: 5, rows: 3 };
const GVP: GD = { x0: 120, y0: 430, cell: 100, cols: 5, rows: 3 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Chip x={60} y={125} start={0} color={GRN} size={52}>Your turn!</Chip>
      <div style={{ opacity: ease(f, 0, 24) }}><Board g={GV} /></div>
      <Label x={gx(GV, 5) + 24} y={gy(GV, 1.5) - 34} start={wf(scene, 0, 'three rows')} size={52} color={VIO} weight={900}>3 rows</Label>
      <Label x={gx(GV, 2.5)} y={gy(GV, 3) + 20} start={wf(scene, 0, 'five columns')} size={52} color={VIO} weight={900} center>5 columns</Label>
      <Note x={900} y={130} w={980} start={wf(scene, 1, 'what is')} color={GRN} size={44}>probability that a random rectangle contains at least one corner square</Note>
      <Chip x={900} y={560} start={wf(scene, 1, 'what is') + 20} color={GRN} size={56}>probability = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={125} start={0} color={GRN} size={52}>Your turn!</Chip>
    <Note x={60} y={220} w={1300} start={0} color={GRN} size={46}>3 rows, 5 columns, a random rectangle. Probability it contains at least one corner square?</Note>
    <Board g={GVP} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const end = lineEnd(scene, 5);
  const g = GVA, X = 720;
  return (
    <>
      <Board g={g} />
      {TL(4, wf(scene, 0, 'four across'), 8).map((t, i) => <Hi key={`h${i}`} g={g} kind="h" i={i} start={t} end={L[2]} color={BLU} dash />)}
      <EqSplit x={X} y={190} end={L[2]} parts={[[T`3 + 2 + 1 =`, wf(scene, 0, 'plus one') - 14], [bc(6), wf(scene, 0, 'six blocks')]]} />
      <Rc g={g} r={[0, 5, 1, 2]} color={RED} start={wf(scene, 1, 'middle row')} end={L[2]} />
      <EqSplit x={X} y={320} end={L[2]} parts={[[T`6 - 1 =`, wf(scene, 1, 'five row')], [gc(5), wf(scene, 1, 'five row') + 8]]} />
      {TL(6, wf(scene, 2, 'six up'), 7).map((t, i) => <Hi key={`v${i}`} g={g} kind="v" i={i} start={t} end={L[4]} color={VIO} dash />)}
      <EqSplit x={X} y={190} end={L[3]} parts={[[T`5 + 4 + 3 + 2 + 1 =`, wf(scene, 2, 'plus two')], [vc(15), wf(scene, 2, 'fifteen')]]} />
      <Rc g={g} r={[1, 4, 0, 3]} color={RED} start={wf(scene, 3, 'six of')} end={L[4]} />
      <EqSplit x={X} y={190} end={L[4]} parts={[[T`3 + 2 + 1 =`, wf(scene, 3, 'six of')], [rc('6') + T`\text{ inside}`, wf(scene, 3, 'six of') + 10]]} />
      <EqSplit x={X} y={320} end={L[4]} parts={[[T`15 - 6 =`, wf(scene, 3, 'fifteen minus')], [gc(9), wf(scene, 3, 'nine')]]} />
      <EqSplit x={X} y={190} end={L[5]} parts={[[T`5 \times 9 =`, wf(scene, 4, 'five times')], [gc(45), wf(scene, 4, 'forty-five')]]} />
      <EqSplit x={X} y={320} end={L[5]} parts={[[T`6 \times 15 =`, wf(scene, 4, 'six times')], [bc(90), wf(scene, 4, 'ninety')]]} />
      <EqSplit x={X} y={190} parts={[[T`\dfrac{45}{90} =`, L[5] + 4], [<Tex key="a" tex={T`\dfrac{1}{2}`} size={100} color={OK} />, wf(scene, 5, 'catch or')]]} />
      <Confetti x={1500} y={300} start={wf(scene, 5, 'catch or')} seed={9} />
      <Chime start={wf(scene, 5, 'catch or')} />
      <Win from={wf(scene, 5, 'catch or')}>
        <div style={{ position: 'absolute', left: X, top: 640, width: 1100, height: 70, display: 'flex', borderRadius: 14, overflow: 'hidden' }}>
          <BarSeg w={550} color={OK} start={wf(scene, 5, 'catch or') + 12}>catch 45</BarSeg>
          <BarSeg w={550} color={RED} start={wf(scene, 5, 'catch or') + 20}>miss 45</BarSeg>
        </div>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const ix = (i: number) => PX + 40 + i * 190;
  return (
    <>
      <Board g={GM} end={L2} />
      <EqSplit x={PX} y={170} end={L1} parts={[[T`64`, wf(scene, 0, 'add the singles')], [T`- 18`, wf(scene, 0, 'take away the pairs')], [T`+ 4`, wf(scene, 0, 'add back')], [T`- 1`, wf(scene, 0, 'group of four')]]} />
      <Icon x={ix(0)} y={320} lit={[0]} start={wf(scene, 0, 'add the singles')} end={L1} />
      <Icon x={ix(1)} y={320} lit={[0, 1]} start={wf(scene, 0, 'take away the pairs')} end={L1} />
      <Icon x={ix(2)} y={320} lit={[0, 1, 2]} start={wf(scene, 0, 'add back')} end={L1} />
      <Icon x={ix(3)} y={320} lit={[0, 1, 2, 3]} start={wf(scene, 0, 'group of four')} end={L1} />
      <Tint g={GM} r={[0, 4, 1, 4]} color={BLU} start={L1} end={L2} />
      <Tint g={GM} r={[2, 4, 0, 4]} color={AMB} start={L1} end={L2} />
      <Label x={PX} y={200} start={L1 + 6} end={L2} size={56} color={BLU} weight={900}>rows reach the outside</Label>
      <Label x={PX} y={290} start={L1 + 12} end={L2} size={56} color={AMB} weight={900}>columns reach the outside</Label>
      <EqSplit x={PX} y={400} end={L2} parts={[[T`7 \times 7 =`, wf(scene, 1, 'rows and')], [gc(49), wf(scene, 1, 'nothing')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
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
  'sol1-fix': Fix,
  'sol2-blocks': Sol2,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-ans': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 4x4 grid, shaded corners, one rectangle that just misses them, a "?". No numbers.
export const Thumb: React.FC = () => {
  const g: GD = { x0: 30, y0: 30, cell: 125, cols: 4, rows: 4 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: VIO }}>Fair</span>, 'Bet?']}>
      <svg width={560} height={560} viewBox="0 0 560 560">
        <rect x={gx(g, 0)} y={gy(g, 0)} width={500} height={500} fill="#fff" />
        {corners(g).map(([c, r], i) => <rect key={i} x={gx(g, c)} y={gy(g, r)} width={g.cell} height={g.cell} fill={SHADE} />)}
        <rect x={gx(g, 1)} y={gy(g, 1)} width={375} height={250} fill={INK} fillOpacity={0.15} stroke={INK} strokeWidth={14} />
        {Array.from({ length: 5 }, (_, i) => <line key={`v${i}`} x1={gx(g, i)} x2={gx(g, i)} y1={gy(g, 0)} y2={gy(g, 4)} stroke={INK} strokeWidth={4} />)}
        {Array.from({ length: 5 }, (_, j) => <line key={`h${j}`} x1={gx(g, 0)} x2={gx(g, 4)} y1={gy(g, j)} y2={gy(g, j)} stroke={INK} strokeWidth={4} />)}
        <text x={gx(g, 2.5)} y={gy(g, 2) + 40} textAnchor="middle" fontSize={130} fontWeight={900} fill={RED} fontFamily="Nunito, sans-serif">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
