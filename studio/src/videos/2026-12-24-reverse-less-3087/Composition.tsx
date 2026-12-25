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

export const SLUG = '2026-12-24-reverse-less-3087';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // outer pair
const OK = C.green;
const VIO = C.violet; // inner pair
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, fr]) => w.split('-').filter(Boolean).map((p) => [p, fr] as [string, number]));

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', marginLeft: i > 0 && typeof t === 'string' && t.startsWith('=') ? 8 : 0, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

/** One KaTeX piece at a fixed x (so a strike or box can sit on it). */
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: boolean }> = ({ x, y, w, h, start, end = INF, color = OK, fill = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 18, background: fill ? 'rgba(33,196,93,0.10)' : 'transparent', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number; dimAt?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1, dimAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = dimAt < INF ? 1 - (1 - dim) * ease(f, dimAt, 10) : 1;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * o }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (dimAt < INF ? 1 - 0.55 * ease(f, dimAt, 10) : 1);
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the subtraction board ----------
const TW = 140, PITCH = 250, ROWP = 160, SUMY = 336, BH = 476, BW = 3 * PITCH + TW;
const TOPC = [GRN, VIO, VIO, GRN];
const HEADS = ['thousands', 'hundreds', 'tens', 'ones'];
const geo = (cx: number, y: number, sc: number) => ({
  left: cx - (BW * sc) / 2,
  right: cx + (BW * sc) / 2,
  col: (i: number) => cx - (BW * sc) / 2 + (i * PITCH + TW / 2) * sc,
  row: (r: number) => y + ([0, ROWP, SUMY][r] + TW / 2) * sc,
  top: (r: number) => y + [0, ROWP, SUMY][r] * sc,
  bottom: y + BH * sc,
  t: TW * sc,
});
type Hl = { c: number; r?: number; s: number; e?: number; color?: string };
/** Borrow tag above a column: "−1" (lent) or "+10" (borrowing). */
type Tag = { c: number; v: '−1' | '+10'; s: number; e?: number };
type Ghost = { c: number; r: number; d: string; s: number; e?: number };

/** Which digit sits in a tile (a name, never a value). */
const ORD = ['1st', '2nd', '3rd', 'last'];

const Board: React.FC<{
  cx: number; y: number; sc?: number; start?: number; end?: number; revAt?: number; sumAt?: number; sum?: string;
  q?: boolean; cols?: Hl[]; tiles?: Hl[]; ghosts?: Ghost[]; tags?: Tag[]; plain?: boolean; heads?: boolean;
}> = ({ cx, y, sc = 1, start = 0, end = INF, revAt = -999, sumAt = INF, sum = '3087', q = false, cols = [], tiles = [], ghosts = [], tags = [], plain = false, heads = false }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const revP = ease(f, revAt, 26);
  const drop = ease(f, revAt, 12), swap = ease(f, revAt + 10, 16);
  const lineAt = Math.min(sumAt, revAt + 24);
  const tile = (i: number, left: number, top: number, extra: React.CSSProperties) => (
    <div style={{ position: 'absolute', left, top, width: TW, height: TW, borderRadius: 24, background: TOPC[i], display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: q ? `0 0 ${10 + 12 * Math.sin(f / 6 + i)}px ${TOPC[i]}` : '0 4px 12px rgba(30,40,80,0.16)', ...extra }}>
      {q ? <span style={{ color: '#fff', fontSize: 110, fontWeight: 900 }}>?</span> : plain ? null : <span style={{ color: '#fff', fontSize: 60, fontWeight: 900 }}>{ORD[i]}</span>}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: cx - (BW * sc) / 2, top: y, width: BW, height: BH, transformOrigin: '0 0', transform: `scale(${sc})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {cols.filter((h) => f >= h.s && f < (h.e ?? INF)).map((h, k) => (
        <div key={k} style={{ position: 'absolute', left: h.c * PITCH - 24, top: -14, width: TW + 48, height: BH + 28, boxSizing: 'border-box', border: `7px solid ${h.color ?? AMB}`, borderRadius: 30, background: 'rgba(245,159,10,0.10)', opacity: ease(f, h.s, 8) }} />
      ))}
      {[0, 1, 2, 3].map((i) => <React.Fragment key={'t' + i}>{tile(i, i * PITCH, 0, { opacity: ease(f, start + i * 4, 6), transform: `scale(${Math.min(1, pop(f, start + i * 4))})` })}</React.Fragment>)}
      {f >= revAt - 2 && (
        <>
          <div style={{ position: 'absolute', left: -74, top: ROWP + 4, fontSize: 110, fontWeight: 900, color: C.muted, opacity: revP }}>−</div>
          {[0, 1, 2, 3].map((i) => <React.Fragment key={'r' + i}>{tile(i, i * PITCH + (3 - 2 * i) * PITCH * swap, ROWP * drop, { opacity: Math.min(1, revP * 3) * (revP < 1 ? 0.92 : 1) })}</React.Fragment>)}
        </>
      )}
      {f >= lineAt - 2 && f >= revAt + 12 && (
        <div style={{ position: 'absolute', left: -74, top: ROWP + TW + 8, width: (BW + 74) * ease(f, Math.max(lineAt - 2, revAt + 12), 14), height: 8, borderRadius: 4, background: C.ink }} />
      )}
      {f >= sumAt && [0, 1, 2, 3].map((i) => (
        <div key={'s' + i} style={{ position: 'absolute', left: i * PITCH, top: SUMY, width: TW, height: TW, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 124, fontWeight: 900, color: C.ink, opacity: ease(f, sumAt, 8), transform: `scale(${0.8 + 0.2 * ease(f, sumAt, 10)})` }}>{sum[i]}</div>
      ))}
      {ghosts.filter((h) => f >= h.s && f < (h.e ?? INF)).map((h, k) => (
        <div key={'g' + k} style={{ position: 'absolute', left: h.c * PITCH, top: [0, ROWP][h.r], width: TW, height: TW, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, color: RED, background: '#fff', opacity: ease(f, h.s, 8), border: `8px dashed ${RED}`, borderRadius: 24, boxSizing: 'border-box' }}>{h.d}</div>
      ))}
      {tiles.filter((h) => f >= h.s && f < (h.e ?? INF)).map((h, k) => (
        <div key={'h' + k} style={{ position: 'absolute', left: h.c * PITCH - 8, top: [0, ROWP, SUMY][h.r ?? 0] - 8, width: TW + 16, height: TW + 16, boxSizing: 'border-box', border: `9px solid ${h.color ?? AMB}`, borderRadius: 30, opacity: ease(f, h.s, 8) }} />
      ))}
      {tags.filter((h) => f >= h.s && f < (h.e ?? INF)).map((h, k) => (
        <div key={'b' + k} style={{ position: 'absolute', left: h.c * PITCH + (h.v === '+10' ? 66 : -44), top: -84, width: h.v === '+10' ? 120 : 98, textAlign: 'center', borderRadius: 999, background: h.v === '+10' ? AMB : C.ink, color: '#fff', fontSize: 52, fontWeight: 900, opacity: ease(f, h.s, 6), transform: `scale(${Math.min(1, pop(f, h.s))})` }}>{h.v}</div>
      ))}
      {heads && HEADS.map((t, i) => (
        <div key={t} style={{ position: 'absolute', left: i * PITCH + TW / 2, top: BH + 14, transform: 'translateX(-50%)', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, Math.max(start, 0) + 6, 10) }}>{t}</div>
      ))}
    </div>
  );
};

// ---------- question card and the answer chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      How many {mk(m1, 'four-digit numbers with ones digit not 0')} are {mk(m3, 'exactly 3087 more')} than the number formed by {mk(m2, 'reversing their digits')}?
    </div>
  );
};
const CHOICES = ['48', '54', '60', '63', '70'];
const LET = ['A', 'B', 'C', 'D', 'E'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            {LET[i]} {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- pair chips and lists ----------
const PairChip: React.FC<{ x: number; y: number; a: number; b: number; start: number; color: string; end?: number; red?: boolean; ghost?: boolean }> = ({ x, y, a, b, start, color, end = INF, red = false, ghost = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6), background: red || ghost ? '#fff' : color, border: red ? `5px solid ${RED}` : ghost ? `5px dashed ${color}` : 'none', color: red ? RED : ghost ? color : '#fff', borderRadius: 18, padding: '0 22px', height: 60, boxSizing: 'border-box', display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 3px 10px rgba(30,40,80,0.16)' }}>
      {a} · {b}
    </div>
  );
};
const PP = 62;
const PairList: React.FC<{ x: number; y: number; pairs: [number, number][]; starts: number[]; color: string; end?: number; red?: boolean; ghost?: number[] }> = ({ x, y, pairs, starts, color, end = INF, red = false, ghost = [] }) => (
  <>
    {pairs.map(([a, b], k) => <PairChip key={k} x={x} y={y + k * PP} a={a} b={b} start={starts[k]} color={color} end={end} red={red} ghost={ghost.includes(k)} />)}
  </>
);
/** Digit pairs with a fixed gap, bigger digit first; `lo` = smallest smaller digit. */
const pairs = (gap: number, lo: number): [number, number][] => Array.from({ length: 10 - gap - lo }, (_, k) => [lo + k + gap, lo + k] as [number, number]);
/** Start frames for n chips: first at t0, last at t1, even in between. */
const spread = (n: number, t0: number, t1: number) => Array.from({ length: n }, (_, k) => Math.round(t0 + ((t1 - t0) * k) / Math.max(1, n - 1)));

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const many = wf(scene, 0, 'which numbers');
  return (
    <>
      <Board cx={700} y={260} q revAt={-999} sumAt={0} />
      <div style={{ position: 'absolute', left: 1300, top: 450, opacity: ease(f, many + 10, 10), transform: `scale(${0.9 + 0.1 * ease(f, many + 10, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 40px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>Which?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 16);
  const pulses = ['forty eight', 'fifty four', 'sixty', 'sixty three', 'seventy'].map((p) => wf(scene, 3, p));
  return (
    <>
      <Board cx={700 + 950 * k} y={260 - 90 * k} sc={1 - 0.57 * k} start={-100} revAt={-999} sumAt={-1} q={k < 0.5} plain />
      <QCard y={160} w={1300} sz={56} start={14} m1={wf(scene, 1, 'four digit number')} m2={wf(scene, 2, 'reversing its digits')} m3={wf(scene, 2, 'three thousand')} />
      <ChoiceRow x={60} y={520} size={56} pulses={pulses} start={14} />
    </>
  );
};

// ---------- asked ----------
const DigTile: React.FC<{ x: number; y: number; d: string; color: string; start: number }> = ({ x, y, d, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 96, height: 96, borderRadius: 20, background: color, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, start, 6), transform: `scale(${Math.min(1, pop(f, start))})` }}>{d}</div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const becomes = wf(scene, 0, 'becomes');
  const seq = [0, 1, 2, 3].map((i) => wf(scene, 0, 'one two three four', i));
  const rev = [0, 1, 2, 3].map((i) => wf(scene, 0, 'four three two one', i));
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={355} size={48} />
      {[0, 1, 2, 3].map((i) => <DigTile key={'a' + i} x={470 + i * 110} y={520} d={String(i + 1)} color={TOPC[i]} start={seq[i]} />)}
      <Label x={965} y={535} size={64} color={C.muted} start={becomes}>→</Label>
      {[0, 1, 2, 3].map((i) => <DigTile key={'b' + i} x={1030 + i * 110} y={520} d={String(4 - i)} color={TOPC[3 - i]} start={rev[i]} />)}
      <EqSplit x={960} y={690} center size={72} parts={[[T`\text{number}`, wf(scene, 1, 'the number')], [T`-\ \text{reverse}`, wf(scene, 1, 'minus')], [T`= 3087`, wf(scene, 1, 'three thousand')]]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1260} sz={48} y={160} />
    <ChoiceRow x={60} y={510} size={48} />
    <Board cx={700} y={620} sc={0.46} start={-100} revAt={-999} sumAt={-1} plain />
    <Countdown scene={scene} seconds={5} x={1600} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: column by column ----------
const BX = 560, BY = 260;
const SG = geo(BX, BY, 1);
const RXX = 1130;

const Outer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const oc = wf(scene, 1, 'outer pair'), ic = wf(scene, 1, 'inner pair');
  const beat = wf(scene, 2, 'must beat');
  const bor = wf(scene, 3, 'borrow ten');
  const gap = wf(scene, 4, 'three more');
  return (
    <>
      <Board cx={BX} y={BY} start={-2} heads revAt={wf(scene, 0, 'stack')} sumAt={wf(scene, 0, 'subtract')}
        cols={[{ c: 0, s: L3 + 4, e: L4 }, { c: 3, s: L4 + 2 }]}
        tiles={[
          { c: 0, s: oc, e: ic - 4 }, { c: 3, s: oc, e: ic - 4 },
          { c: 1, s: ic, e: L3 }, { c: 2, s: ic, e: L3 },
        ]}
        tags={[{ c: 3, v: '+10', s: bor }, { c: 2, v: '−1', s: bor + 8 }]} />
      <Chip x={RXX} y={BY + 20} start={oc} end={L3} color={GRN} size={56}>outer pair: first, last</Chip>
      <Chip x={RXX} y={BY + 180} start={ic} end={L3} color={VIO} size={56}>inner pair: second, third</Chip>
      <Eq x={RXX} y={BY + 10} start={beat} end={L5} tex={T`\text{first} > \text{last}`} size={64} />
      <Label x={RXX} y={BY + 190} center={false} start={wf(scene, 3, 'small minus big')} end={L5} size={52}>Ones: small minus big</Label>
      <Chip x={RXX} y={BY + 290} start={bor} end={L5} color={AMB} size={52}>borrow 10</Chip>
      <Eq x={RXX} y={BY + 40} start={L5} tex={T`10 + \text{last} - \text{first}`} size={56} />
      <Eq x={RXX + 485} y={BY + 40} start={wf(scene, 4, 'leaves seven', 1)} tex={T`= 7`} size={56} />
      <Eq x={RXX + 40} y={BY + 210} start={gap} tex={gc(T`\text{first} = \text{last} + 3`)} size={64} />
      <Box x={RXX} y={BY + 180} w={574} h={130} start={gap} />
    </>
  );
};

const Inner: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const bor = wf(scene, 1, 'borrow ten');
  const nine = wf(scene, 2, 'nine more');
  const zero = wf(scene, 2, 'second digit is zero');
  const hund = wf(scene, 3, 'zero minus nine');
  const out = wf(scene, 3, "that's out");
  const hund2 = wf(scene, 5, 'one minus');
  const works = wf(scene, 5, 'it works');
  return (
    <>
      <Board cx={BX} y={BY} start={-100} heads sumAt={-1}
        cols={[{ c: 2, s: 0, e: L4 }, { c: 1, s: L4, e: L5 }, { c: 1, s: L6, e: hund2 + 60 }]}
        ghosts={[
          { c: 2, r: 0, d: '9', s: nine, e: L5 }, { c: 1, r: 1, d: '9', s: nine + 6, e: L5 },
          { c: 1, r: 0, d: '0', s: zero, e: L5 }, { c: 2, r: 1, d: '0', s: zero + 6, e: L5 },
        ]}
        tags={[
          { c: 3, v: '+10', s: -1 }, { c: 2, v: '−1', s: -1 },
          { c: 2, v: '+10', s: bor, e: L3 }, { c: 1, v: '−1', s: bor + 8, e: L3 },
          { c: 1, v: '+10', s: wf(scene, 3, 'borrow ten'), e: L5 }, { c: 0, v: '−1', s: wf(scene, 3, 'borrow ten') + 8, e: L5 },
          { c: 2, v: '+10', s: L6 }, { c: 1, v: '−1', s: L6 + 4 },
        ]}
        tiles={[{ c: 0, r: 2, s: wf(scene, 5, 'thousands'), color: OK }]} />
      {/* L1-L2 */}
      <Win from={0} to={L3}>
        <Label x={RXX} y={180} center={false} start={wf(scene, 0, 'tens column')} size={52} color={AMB}>Tens column</Label>
        <Eq x={RXX} y={260} start={wf(scene, 0, 'third digit')} tex={T`\text{third} - \text{second} - 1`} size={56} />
        <Chip x={RXX} y={360} start={wf(scene, 0, 'need eight')} color={AMB} soft size={52}>we need 8</Chip>
        <Chip x={RXX} y={490} start={wf(scene, 1, 'second digit')} color={VIO} size={52}>second = third + 1</Chip>
        <EqSplit x={RXX} y={610} size={60} parts={[[T`10 - 1`, wf(scene, 1, 'ten minus one')], [T`{}-1`, wf(scene, 1, 'minus one', 0, 0, 1)], [T`= 8`, wf(scene, 1, 'is eight')]]} />
        <Chip x={RXX + 400} y={605} start={wf(scene, 1, 'is eight') + 8} color={OK} size={56}>✓</Chip>
      </Win>
      {/* L3-L4 */}
      <Win from={L3} to={L5}>
        <Chip x={RXX} y={185} start={nine} color={RED} soft size={52}>third 9, second 0?</Chip>
        <EqSplit x={RXX} y={320} size={56} parts={[[T`\text{tens: } 9 - 0 - 1`, wf(scene, 2, 'nine minus zero')], [T`= 8`, wf(scene, 2, 'is eight')]]} />
        <EqSplit x={RXX} y={440} size={56} parts={[[T`\text{hundreds: } 0 - 9`, hund], [T`{}+10`, wf(scene, 3, 'borrow ten')], [T`= 1`, wf(scene, 3, 'one is left')]]} />
        <Chip x={RXX} y={570} start={wf(scene, 3, 'need zero')} color={AMB} soft size={52}>we need 0</Chip>
        <Chip x={RXX} y={680} start={out} color={RED} size={56}>✗ that case is out</Chip>
      </Win>
      {/* L5-L6 */}
      <Win from={L5}>
        <Eq x={RXX + 40} y={225} start={wf(scene, 4, 'one more')} tex={vc(T`\text{second} = \text{third} + 1`)} size={60} />
        <Box x={RXX} y={195} w={670} h={130} start={wf(scene, 4, 'one more')} />
        <EqSplit x={RXX - 36} y={400} size={56} parts={[[T`\text{hundreds: } 1 - 1`, hund2], [T`= 0`, wf(scene, 5, 'zero')]]} />
        <EqSplit x={RXX - 36} y={520} size={56} parts={[[T`\text{thousands: first} - \text{last}`, wf(scene, 5, 'thousands')], [T`= 3`, wf(scene, 5, 'give three', 1)]]} />
        <Chip x={RXX} y={640} start={works} color={OK} size={56}>✓ it works</Chip>
      </Win>
      <Box x={SG.left - 30} y={SG.top(2) - 14} w={SG.right - SG.left + 60} h={SG.t + 28} start={works} />
    </>
  );
};

// ---------- solution 1: counting ----------
const LX = 100, RX2 = 1210, LY = 255;
const Count: SceneComponent = ({ scene }) => {
  const outer = pairs(3, 1); // 4·1 .. 9·6
  const inner = pairs(1, 0); // 1·0 .. 9·8
  const oStarts = [wf(scene, 1, 'four and one'), ...spread(5, wf(scene, 1, 'five and two'), wf(scene, 1, 'nine and six'))];
  const iStarts = spread(9, wf(scene, 2, 'one and zero'), wf(scene, 2, 'nine and eight'));
  const end = lineEnd(scene, 4);
  const got = wf(scene, 4, 'fifty four');
  return (
    <>
      <Label x={LX} y={165} center={false} size={56} color={GRN} start={wf(scene, 0, 'three more')}>first = last + 3</Label>
      <Chip x={LX + 510} y={158} start={wf(scene, 0, "can't be zero")} color={RED} soft size={48}>last ≠ 0</Chip>
      <PairList x={LX} y={LY} pairs={outer} starts={oStarts} color={GRN} />
      <Chip x={LX + 220} y={LY + 3} start={wf(scene, 1, 'six outer pairs')} color={GRN} soft size={52}>6 pairs</Chip>
      <Label x={RX2} y={165} center={false} size={56} color={VIO} start={wf(scene, 2, 'second digit')}>second = third + 1</Label>
      <PairList x={RX2} y={LY} pairs={inner} starts={iStarts} color={VIO} />
      <Chip x={RX2 + 220} y={LY + 110} start={wf(scene, 2, 'zero is fine')} color={OK} soft size={48}>0 is fine</Chip>
      <Chip x={RX2 + 220} y={LY + 3} start={wf(scene, 2, 'nine pairs')} color={VIO} soft size={52}>9 pairs</Chip>
      <Eq x={640} y={450} start={wf(scene, 3, 'six times nine')} tex={T`6 \times 9 =`} size={80} />
      <Box x={990} y={440} w={150} h={120} start={wf(scene, 3, 'six times nine')} end={got} color={MET} />
      <Eq x={1002} y={450} start={got} tex="54" size={80} color={OK} />
      <ChoiceRow x={230} y={730} size={48} start={wf(scene, 3, 'any outer')} greenAt={end} />
      <Confetti x={760} y={560} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: place value ----------
const S2X = 380, S2Y = 250, S2S = 0.6;
const S2G = geo(S2X, S2Y, S2S);
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const W1 = wf(scene, 0, 'a thousand');
  const W2 = wf(scene, 0, 'just one');
  const inner = wf(scene, 2, 'second minus third');
  return (
    <>
      <Board cx={S2X} y={S2Y} sc={S2S} start={-100} sumAt={-1} plain
        tiles={[
          { c: 0, r: 0, s: W1, e: L(2), color: AMB }, { c: 3, r: 1, s: W2, e: L(2), color: AMB },
          { c: 1, r: 0, s: inner, e: L(3), color: AMB }, { c: 2, r: 1, s: inner + 8, e: L(3), color: AMB },
        ]} />
      <Chip x={S2G.col(0) - 70} y={S2G.top(0) - 84} start={W1} end={L(2)} color={AMB} size={52}>× 1000</Chip>
      <Chip x={S2G.right + 30} y={S2G.row(1) - 40} start={W2} end={L(2)} color={AMB} size={52}>× 1</Chip>
      <Label x={880} y={180} center={false} size={52} color={GRN} start={wf(scene, 1, 'outer gap')}>outer gap = first − last</Label>
      <EqSplit x={880} y={260} size={60} color={GRN} parts={[[T`1000 - 1`, wf(scene, 1, 'one thousand minus')], [T`= 999`, scene.lines[1].from + 209]]} />
      <Label x={880} y={370} center={false} size={52} color={VIO} start={inner}>inner gap = second − third</Label>
      <EqSplit x={880} y={450} size={60} color={VIO} parts={[[T`100 - 10`, wf(scene, 2, 'one hundred minus')], [T`= 90`, wf(scene, 2, 'ninety')]]} />
      <Win from={L(3)} to={L(4)}>
        <EqSplit x={100} y={590} size={64} parts={[[T`3 \times 999`, wf(scene, 3, 'three outer')], [T`= 2997`, wf(scene, 3, 'two thousand')]]} />
        <EqSplit x={100} y={710} size={64} parts={[[T`2997 + 90`, wf(scene, 3, 'add one')], [T`= 3087`, wf(scene, 3, 'three thousand')]]} />
        <Chip x={760} y={705} start={wf(scene, 3, 'exactly')} color={OK} size={56}>✓</Chip>
      </Win>
      <Win from={L(4)} to={L(6)}>
        <EqSplit x={100} y={590} size={60} parts={[[T`2 \times 999 + 9 \times 90`, wf(scene, 4, 'two outer')], [T`= 2808`, wf(scene, 4, 'two thousand')]]} />
        <Chip x={1100} y={585} start={wf(scene, 4, 'two thousand') + 10} color={RED} soft size={52}>too small</Chip>
        <EqSplit x={100} y={710} size={60} parts={[[T`4 \times 999 - 9 \times 90`, wf(scene, 5, 'four are')], [T`= 3186`, wf(scene, 5, 'three thousand')]]} />
        <Chip x={1100} y={705} start={wf(scene, 5, 'three thousand') + 10} color={RED} soft size={52}>too big</Chip>
      </Win>
      <Win from={L(6)} to={wf(scene, 7, 'pick')}>
        <Chip x={100} y={590} start={wf(scene, 6, 'three and one')} color={OK} soft size={56}>outer gap 3 · inner gap 1</Chip>
        <EqSplit x={100} y={710} size={72} parts={[[T`6 \times 9`, wf(scene, 6, 'six times nine')], [T`= 54`, wf(scene, 6, 'fifty four')]]} lastColor={OK} />
        <Chip x={520} y={710} start={wf(scene, 6, 'fifty four') + 8} color={OK} size={56}>✓</Chip>
      </Win>
      <Chip x={960} y={600} center start={wf(scene, 7, 'pick')} color={VIO} size={56}>When to use it</Chip>
      <Label x={960} y={710} start={wf(scene, 7, 'any time')} size={56} weight={900}>A number meets its own reverse</Label>
    </>
  );
};

// ---------- traps ----------
const CW = 880, CH = 300;
const CPOS = [[50, 150], [990, 150], [50, 470], [990, 470]];
const TrapHead: React.FC<{ x: number; y: number; start: number; val: string; strike?: number; dimAt?: number }> = ({ x, y, start, val, strike = INF, dimAt = INF }) => (
  <>
    <Chip x={x + 28} y={y + 24} start={start} color={RED} size={56}>{val}</Chip>
    <Strike x={x + 20} y={y + 58} w={180} start={strike} end={dimAt} color={C.ink} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const [P1, P2, P3, P4] = CPOS;
  const zero = wf(scene, 1, 'bans zero');
  const t63 = wf(scene, 0, 'sixty three'), t48 = wf(scene, 2, 'forty eight'), t60 = wf(scene, 4, 'sixty'), t70 = wf(scene, 6, 'seventy');
  const nd = wf(scene, 5, 'not a digit');
  return (
    <>
      {/* D 63 */}
      <Card x={P1[0]} y={P1[1]} w={CW} h={CH} start={t63} dimAt={L(2)} dim={0.45} />
      <Win from={t63} dimAt={L(2)}>
        <TrapHead x={P1[0]} y={P1[1]} start={t63} val="D 63" strike={zero} />
        <Label x={P1[0] + 320} y={P1[1] + 34} center={false} size={52} color={RED} start={zero}>ones digit ≠ 0</Label>
        <Chip x={P1[0] + 28} y={P1[1] + 120} start={wf(scene, 0, 'letting the last')} color={GRN} soft size={48}>one more outer pair</Chip>
        <PairChip x={P1[0] + 580} y={P1[1] + 122} a={3} b={0} start={wf(scene, 0, 'three and zero')} color={GRN} red />
        <Strike x={P1[0] + 570} y={P1[1] + 156} w={150} start={zero + 8} color={C.ink} />
        <EqSplit x={P1[0] + 28} y={P1[1] + 200} size={60} parts={[[T`7 \times 9`, wf(scene, 1, 'seven outer')], [T`= 63`, wf(scene, 1, 'sixty three')]]} />
      </Win>
      {/* A 48 */}
      <Card x={P2[0]} y={P2[1]} w={CW} h={CH} start={t48} dimAt={L(4)} dim={0.45} />
      <Win from={t48} dimAt={L(4)}>
        <TrapHead x={P2[0]} y={P2[1]} start={t48} val="A 48" strike={wf(scene, 3, 'is fine')} />
        <Chip x={P2[0] + 28} y={P2[1] + 120} start={wf(scene, 2, 'missed the inner')} color={VIO} soft size={48}>missed inner pair</Chip>
        <PairChip x={P2[0] + 560} y={P2[1] + 122} a={1} b={0} start={wf(scene, 2, 'one and zero')} color={VIO} ghost />
        <Win from={0} to={L(3)}>
          <EqSplit x={P2[0] + 28} y={P2[1] + 200} size={60} parts={[[T`6 \times 8`, wf(scene, 2, 'six times eight')], [T`= 48`, wf(scene, 2, 'eight', 0, 10)]]} />
        </Win>
        <Eq x={P2[0] + 28} y={P2[1] + 200} start={wf(scene, 3, 'four thousand')} tex={T`4101 - 1014 = 3087`} size={60} color={OK} />
        <Chip x={P2[0] + 710} y={P2[1] + 200} start={wf(scene, 3, 'works')} color={OK} size={56}>✓</Chip>
      </Win>
      {/* C 60 */}
      <Card x={P3[0]} y={P3[1]} w={CW} h={CH} start={t60} dimAt={L(6)} dim={0.45} />
      <Win from={t60} dimAt={L(6)}>
        <TrapHead x={P3[0]} y={P3[1]} start={t60} val="C 60" strike={nd} />
        <Label x={P3[0] + 320} y={P3[1] + 34} center={false} size={52} color={RED} start={nd}>10 is not a digit</Label>
        <Chip x={P3[0] + 28} y={P3[1] + 120} start={wf(scene, 4, 'ten options')} color={VIO} soft size={48}>10 inner options</Chip>
        <Strike x={P3[0] + 20} y={P3[1] + 156} w={470} start={nd} color={C.ink} />
        <PairChip x={P3[0] + 560} y={P3[1] + 122} a={10} b={9} start={wf(scene, 5, 'be ten')} color={VIO} red />
        <EqSplit x={P3[0] + 28} y={P3[1] + 200} size={60} parts={[[T`6 \times 10`, wf(scene, 4, 'six times ten')], [T`= 60`, wf(scene, 4, 'six times ten', 2, 12)]]} />
      </Win>
      {/* E 70 */}
      <Card x={P4[0]} y={P4[1]} w={CW} h={CH} start={t70} />
      <Win from={t70}>
        <TrapHead x={P4[0]} y={P4[1]} start={t70} val="E 70" strike={wf(scene, 6, 'inner pairs', 0, 30)} />
        <Label x={P4[0] + 320} y={P4[1] + 34} center={false} size={52} color={RED} start={wf(scene, 6, 'both slips')}>both slips</Label>
        <PairChip x={P4[0] + 28} y={P4[1] + 122} a={3} b={0} start={wf(scene, 6, 'seven outer')} color={GRN} red />
        <PairChip x={P4[0] + 240} y={P4[1] + 122} a={10} b={9} start={wf(scene, 6, 'ten inner')} color={VIO} red />
        <EqSplit x={P4[0] + 28} y={P4[1] + 200} size={60} parts={[[T`7 \times 10`, wf(scene, 6, 'times ten')], [T`= 70`, wf(scene, 6, 'inner pairs', 0, 12)]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const HowMany: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: 420, top: 168, opacity: ease(f, start, 10), background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: 64, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>How many?</div>;
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Board cx={600} y={300} sc={0.9} start={0} revAt={wf(scene, 0, 'four digit')} sumAt={wf(scene, 1, 'five thousand')} sum="5175" plain />
    <Chip x={880} y={176} start={wf(scene, 0, 'ones digit not zero')} color={RED} soft size={52}>ones digit ≠ 0</Chip>
    <HowMany start={wf(scene, 1, 'how many')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Board cx={600} y={300} sc={0.9} start={-100} sumAt={-1} sum="5175" plain />
    <Chip x={880} y={176} start={0} color={RED} soft size={52}>ones digit ≠ 0</Chip>
    <HowMany start={-100} />
    <Countdown scene={scene} seconds={5} x={1600} y={650} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 5);
  const got = wf(scene, 5, 'thirty two');
  const outerStarts = [...spread(4, wf(scene, 2, 'six and one'), wf(scene, 2, 'nine and four'))];
  const innerStarts = spread(8, wf(scene, 3, 'two and zero'), wf(scene, 3, 'nine and seven'));
  return (
    <>
      <Win from={0} to={L3}>
        <Board cx={560} y={200} sc={0.65} start={-100} sumAt={-1} sum="5175" plain />
        <EqSplit x={360} y={580} size={64} parts={[[T`5 \times 999`, wf(scene, 0, 'five outer')], [T`= 4995`, wf(scene, 0, 'four thousand')]]} />
        <EqSplit x={360} y={710} size={64} parts={[[T`5175 - 4995 = 180`, at(scene, 1)], [T`= 2 \times 90`, wf(scene, 1, 'two inner')]]} />
      </Win>
      <Win from={L3}>
        <Label x={LX} y={165} center={false} size={56} color={GRN} start={L3}>outer gap 5</Label>
        <PairList x={LX} y={LY} pairs={pairs(5, 1)} starts={outerStarts} color={GRN} />
        <Chip x={LX + 220} y={LY + 110} start={wf(scene, 2, 'no zeros')} color={RED} soft size={48}>no zeros</Chip>
        <Chip x={LX + 220} y={LY + 3} start={wf(scene, 2, 'four pairs')} color={GRN} soft size={52}>4 pairs</Chip>
      </Win>
      <Win from={at(scene, 3)}>
        <Label x={RX2} y={165} center={false} size={56} color={VIO} start={at(scene, 3)}>inner gap 2</Label>
        <PairList x={RX2} y={LY} pairs={pairs(2, 0)} starts={innerStarts} color={VIO} />
        <Chip x={RX2 + 220} y={LY + 3} start={wf(scene, 3, 'eight pairs')} color={VIO} soft size={52}>8 pairs</Chip>
      </Win>
      <EqSplit x={780} y={390} center size={80} parts={[[T`4 \times 8 =`, wf(scene, 4, 'four outer pairs')]]} />
      <Badge x={780} y={640} value="32" start={got} />
      <Confetti x={780} y={640} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={165} start={0} size={60} weight={900}>Number − its reverse</Label>
    <Label x={960} y={250} start={wf(scene, 0, 'team up')} size={56} color={GRN}>the digits team up in pairs</Label>
    <Board cx={960} y={340} sc={0.75} start={-100} sumAt={-1} plain />
    <Chip x={960} y={735} center start={wf(scene, 1, 'fixed gap')} color={VIO} soft size={48}>fixed gap per pair → count the pairs → multiply</Chip>
    <SignOff start={at(scene, 2, 0.1)} text="Happy reversing!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-outer': Outer,
  'sol1-inner': Inner,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: the subtraction board with "?" tiles. No answer, no choices.
export const Thumb: React.FC = () => {
  const tile = (c: string, k: string | number) => (
    <div key={k} style={{ width: 108, height: 108, borderRadius: 20, background: c, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>?</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Minus Its', <span key="u" style={{ color: RED }}>Mirror?</span>]}>
      <div style={{ position: 'relative', width: 580, height: 600, paddingLeft: 40, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <div style={{ display: 'flex', gap: 14 }}>{TOPC.map((c, i) => tile(c, i))}</div>
        <div style={{ fontSize: 80, color: AMB, fontWeight: 900, lineHeight: 0.8 }}>⇅</div>
        <div style={{ display: 'flex', gap: 14, position: 'relative' }}>
          <span style={{ position: 'absolute', left: -70, top: -14, fontSize: 100, fontWeight: 900, color: C.ink }}>−</span>
          {[...TOPC].reverse().map((c, i) => tile(c, i))}
        </div>
        <div style={{ width: 540, height: 8, background: C.ink, borderRadius: 4 }} />
        <div style={{ fontSize: 120, fontWeight: 900, letterSpacing: 14, color: C.ink, lineHeight: 1 }}>3087</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
