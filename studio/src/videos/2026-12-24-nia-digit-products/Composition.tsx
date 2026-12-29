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

export const SLUG = '2026-12-24-nia-digit-products';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const RED = C.red;
const MET = '#8d9ab3';
const INK = C.ink;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A run of tokens ("1, 4, 4") that each show when spoken. */
const Seq: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, items, size = 52, color = C.ink, end = INF }) => {
  const f = useCurrentFrame();
  if (f < items[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap: 14, whiteSpace: 'nowrap', fontSize: Math.max(48, size), fontWeight: 900, color, opacity: 1 - ease(f, end - 7, 7) }}>
      {items.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 6), transform: `scale(${0.7 + 0.3 * Math.min(1, pop(f, s))})` }}>{t}{i < items.length - 1 ? ',' : ''}</span>)}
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.42, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Dot: React.FC<{ x: number; y: number; value: string; start: number; color: string; size?: number; end?: number }> = ({ x, y, value, start, color, size = 120, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.58, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 6px 18px rgba(30,40,80,0.18)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const lerp = (a: number, b: number, k: number, n: number) => Math.round(a + ((b - a) * k) / Math.max(1, n));

// ---------- the digit grid: row r = front digit (row 0 = the one-digit numbers), column c = last digit ----------
const GX = 134, CWp = 98, CWd = 96, GY = 194, RHp = 64, RHd = 60;
const gx = (c: number) => GX + c * CWp;
const gy = (r: number) => GY + r * RHp;
const RLAB = ['1–9', '10s', '20s', '30s', '40s', '50s', '60s', '70s', '80s', '90s'];
type Cell = { at: number; hi?: number; pre?: number; col?: string };
type Tag = { r: number; at: number; until?: number; txt: string; color?: string };
type Ol = { r0: number; c0: number; r1: number; c1: number; at: number; until?: number; color: string; dash?: boolean; fill?: boolean };
const Grid: React.FC<{ cell: (r: number, c: number) => Cell | null; tags?: Tag[]; ol?: Ol[]; end?: number }> = ({ cell, tags = [], ol = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 8, 8) }}>
      {range(0, 9).map((c) => (
        <div key={`h${c}`} style={{ position: 'absolute', left: gx(c), top: 130, width: CWd, height: 58, textAlign: 'center', fontSize: 48, fontWeight: 900, lineHeight: '58px', color: MET, opacity: ease(f, 2 + c, 8) }}>{c}</div>
      ))}
      {range(0, 9).map((r) => (
        <div key={`l${r}`} style={{ position: 'absolute', left: 14, top: gy(r), width: 112, height: RHd, textAlign: 'right', fontSize: 48, fontWeight: 900, lineHeight: `${RHd}px`, color: VIO, opacity: ease(f, 4 + r, 8) }}>{RLAB[r]}</div>
      ))}
      {range(0, 9).flatMap((r) =>
        range(0, 9).map((c) => {
          const dead = r === 0 && c === 0;
          const k = dead ? null : cell(r, c);
          const on = k ? ease(f, k.at, 8) : 0;
          const pre = k && k.pre !== undefined ? ease(f, k.pre, 10) : 0;
          return (
            <div key={`${r}-${c}`} style={{ position: 'absolute', left: gx(c), top: gy(r), width: CWd, height: RHd, boxSizing: 'border-box', borderRadius: 12, border: `3px solid ${dead ? '#eceef5' : on > 0.5 ? (k?.col ?? '#b9c0d6') : '#dde1ee'}`, background: dead ? '#eceef5' : on > 0.1 ? '#fff' : 'rgba(255,255,255,0.5)', opacity: ease(f, 6 + c + r, 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: INK, whiteSpace: 'nowrap', letterSpacing: -2 }}>
              {k && (
                <span style={{ opacity: on }}>
                  {r === 0 ? (
                    <>
                      <span style={{ display: 'inline-block', color: VIO, width: 56 * pre, opacity: pre, overflow: 'hidden', transform: `translateX(${(1 - pre) * -40}px)`, verticalAlign: 'bottom' }}>1×</span>
                      {c}
                    </>
                  ) : (
                    <>
                      <span style={{ color: k.hi !== undefined && f >= k.hi ? VIO : INK }}>{r}×</span>
                      {c}
                    </>
                  )}
                </span>
              )}
            </div>
          );
        }),
      )}
      {ol.map((o, i) => f >= o.at && (o.until === undefined || f < o.until) && (
        <div key={`o${i}`} style={{ position: 'absolute', left: gx(o.c0) - 5, top: gy(o.r0) - 5, width: gx(o.c1) - gx(o.c0) + CWd + 10, height: gy(o.r1) - gy(o.r0) + RHd + 10, boxSizing: 'border-box', border: `7px ${o.dash ? 'dashed' : 'solid'} ${o.color}`, borderRadius: 16, background: o.fill ? 'rgba(239,67,67,0.10)' : 'none', opacity: ease(f, o.at, 8) * (o.until === undefined ? 1 : 1 - ease(f, o.until - 6, 6)) }} />
      ))}
      {tags.map((t, i) => f >= t.at && (t.until === undefined || f < t.until) && (
        <div key={`t${i}`} style={{ position: 'absolute', left: 1122, top: gy(t.r) - 2, height: 64, boxSizing: 'border-box', padding: '0 18px', borderRadius: 999, border: `4px solid ${t.color ?? VIO}`, background: '#fff', color: t.color ?? VIO, fontSize: 48, fontWeight: 900, lineHeight: '56px', whiteSpace: 'nowrap', transform: `scale(${Math.min(1.1, pop(f, t.at))})`, transformOrigin: '0 50%' }}>{t.txt}</div>
      ))}
    </div>
  );
};
const PX = 1310;

// ---------- question card, choices, little number cards ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const br = w >= 1800 ? <br /> : ' '; // wide card: one sentence per line, so highlights never re-wrap it
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For each whole number {mk(m1, 'from 1 to 99')}, Nia finds {mk(m2, 'the product of its digits')}.{br}For a one-digit number, {mk(m3, 'the product is the number itself')}.{br}What is {mk(m4, 'the sum of all 99 products')}?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const VAL = ['2025', '2034', '2070', '2079', '4050'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, 0, 8) }}>
      {VAL.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{LET[i]}</span> {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
/** A little number card. */
const NumCard: React.FC<{ x: number; y: number; start: number; end?: number; txt: string; w?: number; color?: string; size?: number }> = ({ x, y, start, end = INF, txt, w = 110, color = VIO, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${color}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size), fontWeight: 900, color: INK, transform: `scale(${Math.min(1.08, pop(f, start))})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{txt}</div>
  );
};
/** An empty box (a blank digit slot). */
const Slot: React.FC<{ x: number; y: number; start: number; fill?: boolean }> = ({ x, y, start, fill }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 70, height: 90, boxSizing: 'border-box', borderRadius: 14, border: `6px solid ${VIO}`, background: fill ? VT : '#fff', transform: `scale(${Math.min(1.08, pop(f, start))})` }} />;
};
const Sym: React.FC<{ x: number; y: number; start: number; t: string }> = ({ x, y, start, t }) => (
  <Label x={x} y={y} start={start} size={64} weight={900} color={INK}>{t}</Label>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tProd = wf(scene, 0, 'products');
  const tAdd = wf(scene, 0, 'add');
  return (
    <>
      {range(0, 11).map((i) => {
        const x = 1000 - i * 190 + 6.5 * f;
        const fade = 1 - ease(x, 1180, 130);
        const sc = 1 - 0.5 * ease(x, 1180, 130);
        if (x < -130 || fade <= 0.01) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: 470, width: 120, height: 110, boxSizing: 'border-box', borderRadius: 22, border: `5px solid ${VIO}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: INK, opacity: fade * ease(f, 0, 6), transform: `scale(${sc})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{i + 1}</div>
        );
      })}
      <Dot x={1560} y={525} value="+" start={10} color={VIO} size={220} />
      <Label x={1790} y={430} start={tAdd} size={150} weight={900} color={RED}>?</Label>
      <Label x={560} y={290} start={4} end={tProd} size={80} weight={900}>99 numbers</Label>
      <Label x={560} y={290} start={tProd} size={80} weight={900} color={VIO}>99 products</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 5, 'twenty five'), wf(scene, 5, 'thirty four'), wf(scene, 5, 'seventy'), wf(scene, 5, 'seventy nine'), wf(scene, 5, 'fifty')];
  const c1 = wf(scene, 1, 'from one', 1);
  const t99 = wf(scene, 1, 'ninety nine');
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const xs = [120, 260, 400, 540];
  return (
    <>
      <QCard w={1800} sz={50} m1={c1} m2={wf(scene, 2, 'product')} m3={wf(scene, 3, 'the product')} m4={wf(scene, 4, 'sum')} />
      <ChoiceRow x={60} y={430} size={56} pulses={pulses} />
      {['1', '2', '3', '4'].map((t, i) => <NumCard key={t} x={xs[i]} y={565} start={c1 + i * 4} txt={t} />)}
      <Label x={715} y={575} start={c1 + 16} size={64} weight={900} color={MET}>…</Label>
      <NumCard x={820} y={565} start={t99} txt="99" w={130} />
      {/* L2: a number card with two blank slots, its product a blank times a blank */}
      <Slot x={130} y={730} start={L2 + 4} />
      <Slot x={208} y={730} start={L2 + 4} />
      <Sym x={340} y={735} start={L2 + 12} t="→" />
      <Slot x={430} y={730} start={L2 + 16} />
      <Sym x={540} y={735} start={L2 + 20} t="×" />
      <Slot x={590} y={730} start={L2 + 24} />
      {/* L3: a one-digit card maps to itself */}
      <Slot x={900} y={730} start={L3 + 4} fill />
      <Sym x={1040} y={735} start={L3 + 12} t="→" />
      <Slot x={1100} y={730} start={L3 + 16} fill />
      <Label x={1290} y={740} start={wf(scene, 3, 'itself')} center={false} size={52} color={VIO}>the same</Label>
      {/* L4 */}
      <Chip x={1060} y={575} start={L4 + 6} color={VIO} size={64}>sum of all 99 = ?</Chip>
    </>
  );
};

// ---------- asked ----------
const Examples: React.FC<{ x: number; y: number; a?: number[]; b?: number[]; c?: number[]; size?: number; step?: number }> = ({ x, y, a, b, c, size = 64, step = 110 }) => (
  <>
    {a && <EqSplit x={x} y={y} size={size} parts={[[T`47 \to`, a[0]], [T`4 \times 7`, a[1]], [T`= 28`, a[2]]]} />}
    {b && <EqSplit x={x} y={y + step} size={size} parts={[[T`20 \to`, b[0]], [T`2 \times 0`, b[1]], [T`= 0`, b[2]]]} />}
    {c && <EqSplit x={x} y={y + 2 * step} size={size} parts={[[T`6 \to`, c[0]], [T`6`, c[1]]]} />}
  </>
);
const Asked: SceneComponent = ({ scene }) => {
  const a = sq(scene, 0, 'forty four times twenty eight', 'multiply');
  const b = sq(scene, 1, 'twenty two times zero zero');
  const c = sq(scene, 1, 'six six', 'and');
  return (
    <>
      <QCard w={1800} sz={48} />
      <ChoiceRow x={60} y={415} size={48} />
      <Examples x={160} y={545} a={[a[0], a[1], a[3]]} b={[b[0], b[1], b[3]]} c={[c[0], c[1]]} step={105} />
      <Chip x={960} y={555} start={wf(scene, 0, 'means')} color={VIO} soft size={52}>product means multiply</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={160} w={1240} sz={48} />
    <ChoiceRow x={60} y={500} size={48} />
    <Examples x={100} y={625} a={[0, 0, 0]} b={[0, 0, 0]} size={60} step={85} />
    <EqSplit x={760} y={625} size={60} parts={[[T`6 \to`, 0], [T`6`, 0]]} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: rows ----------
const Rows: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const one = sq(scene, 1, 'one two three', 'numbers');
  const t9 = sq(scene, 1, 'nine', 'up')[0];
  const pr = sq(scene, 2, 'one nine two eight three seven four six', 'up');
  const fe = sq(scene, 2, 'four tens plus five forty five', 'six');
  const tw = sq(scene, 3, 'zero one two two nine', 'twenties');
  const t2 = wf(scene, 4, 'two times');
  const f5 = sq(scene, 5, 'forty five twenties make two forty');
  const cell = (r: number, c: number): Cell | null => {
    if (r === 0) return { at: c === 1 ? one[0] : c === 2 ? one[1] : c === 3 ? one[2] : c === 9 ? t9 : lerp(one[2], t9, c - 3, 6) };
    if (r === 2) return { at: c === 0 ? tw[0] : c === 1 ? tw[1] : c === 2 ? tw[3] : c === 9 ? tw[4] : lerp(tw[3], tw[4], c - 2, 7), hi: wf(scene, 4, 'two in it') };
    return null;
  };
  const arcs: [number, number, number, number, number][] = [[1, 9, pr[1], pr[0], 150], [2, 8, pr[3], pr[2], 118], [3, 7, pr[5], pr[4], 86], [4, 6, pr[7], pr[6], 54]];
  const y0 = gy(0) + RHd;
  return (
    <>
      <Grid
        cell={cell}
        ol={[...arcs.flatMap(([a, b, s, sa]): Ol[] => [{ r0: 0, c0: a, r1: 0, c1: a, at: sa, until: L[3], color: GRN }, { r0: 0, c0: b, r1: 0, c1: b, at: s, until: L[3], color: GRN }]), { r0: 0, c0: 5, r1: 0, c1: 5, at: fe[3], until: L[3], color: VIO }]}
        tags={[{ r: 0, at: fe[5], txt: '45', color: OK }, { r: 2, at: f5[5], txt: '2×45', color: OK }]}
      />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {arcs.map(([a, b, s, , d], i) => {
          if (f < s || f >= L[3]) return null;
          const x1 = gx(a) + CWd / 2, x2 = gx(b) + CWd / 2, p = ease(f, s, 14);
          return <path key={i} d={`M ${x1} ${y0 + 4} C ${x1} ${y0 + d}, ${x2} ${y0 + d}, ${x2} ${y0 + 4}`} pathLength={1} fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={1 - ease(f, L[3] - 8, 8)} />;
        })}
      </svg>
      <EqSplit x={PX} y={200} end={L[4]} size={56} parts={[[T`1 + 2 + \cdots + 9`, one[0]]]} />
      <EqSplit x={PX} y={310} end={L[4]} size={60} parts={[[T`4 \times 10 + 5`, fe[0]], [T`= 45`, fe[4]]]} />
      <EqSplit x={PX} y={200} size={56} parts={[[T`2 \times (0 + \cdots + 9)`, t2]]} />
      <EqSplit x={PX} y={440} size={60} parts={[[T`0 + 1 + \cdots + 9`, f5[0] - 8]]} />
      <EqSplit x={PX} y={530} size={64} parts={[[T`= 45`, f5[0]]]} />
      <EqSplit x={PX} y={290} size={64} parts={[[T`= 2 \times 45`, f5[4]]]} />
    </>
  );
};

// ---------- solution 1: total ----------
const Total: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const w = sq(scene, 0, 'single forty thirties three forty nineties nine forty');
  const h = sq(scene, 1, 'one two three nine forty five', 'that');
  const f2 = wf(scene, 2, 'forty five');
  const f2b = wf(scene, 2, 'two thousand');
  const t4 = wf(scene, 4, 'two thousand');
  const end = lineEnd(scene, 4);
  const cell = (r: number, c: number): Cell | null => ({ at: r === 0 || r === 2 ? -99 : 6 + r * 3 + (c % 3) });
  const tags: Tag[] = [
    { r: 0, at: -99, txt: '45', color: OK },
    { r: 2, at: -99, txt: '2×45', color: OK },
    { r: 1, at: w[1], txt: '1×45', color: OK },
    { r: 3, at: w[4], txt: '3×45', color: OK },
    { r: 9, at: w[7], txt: '9×45', color: OK },
    ...[4, 5, 6, 7, 8].map((r): Tag => ({ r, at: w[7] + 26 + (r - 4) * 5, txt: `${r}×45`, color: OK })),
  ];
  return (
    <>
      <Grid cell={cell} tags={tags} />
      <EqSplit x={PX} y={320} size={60} parts={[[T`1 + 2 + \cdots + 9`, h[0]]]} />
      <EqSplit x={PX} y={410} size={64} parts={[[T`= 45`, h[4]]]} />
      <EqSplit x={PX} y={520} size={64} parts={[[T`45 \times 45`, f2], [T`= 2025`, f2b]]} />
      <EqSplit x={PX} y={630} size={58} end={t4} parts={[[T`2025 + 45 =\;?`, wf(scene, 3, 'two thousand')]]} />
      <EqSplit x={PX} y={630} size={58} lastColor={OK} parts={[[T`2025 + 45 =`, t4 - 1], [T`2070`, t4]]} />
      <Chip x={PX} y={745} start={wf(scene, 4, 'choice')} color={OK} size={56}>C  2070 ✓</Chip>
      <Confetti x={1600} y={745} start={t4} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const RU = 440 / 45, RX = 250, RY = 235;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const six = sq(scene, 0, 'six one times six', 'think');
  const slide = wf(scene, 1, 'front digit');
  const l2 = sq(scene, 2, 'one one nine forty six', 'extra');
  const gEnd = wf(scene, 3, 'whole sum');
  const l3 = sq(scene, 3, 'forty six times forty five', 'sum');
  const rect = gEnd;
  const t40 = wf(scene, 4, 'forty');
  const e4a = sq(scene, 4, 'one thousand', 'is');
  const t6 = wf(scene, 4, 'and six', 1);
  const e4b = wf(scene, 4, 'two hundred');
  const t5 = sq(scene, 5, 'together two thousand');
  const cell = (r: number, c: number): Cell | null => (r === 0 ? { at: -99, pre: slide + c * 3 } : { at: -99 });
  const tags: Tag[] = [
    { r: 0, at: -99, until: L[3], txt: '45', color: OK },
    { r: 0, at: L[3], txt: '1×45', color: OK },
    ...range(1, 9).map((r): Tag => ({ r, at: -99, txt: `${r}×45`, color: OK })),
  ];
  const hr = RU * 46;
  const topH = RU * 40;
  const o = ease(f, rect, 10);
  return (
    <>
      <Grid cell={cell} tags={tags} end={gEnd} />
      <EqSplit x={PX} y={300} end={L[2]} size={64} parts={[[T`6 =`, six[0]], [T`1 \times 6`, six[1]]]} />
      <EqSplit x={PX} y={300} end={gEnd} size={56} parts={[[T`1`, l2[0]], [T`+\;(1 + \cdots + 9)`, l2[1]]]} />
      <EqSplit x={PX} y={410} end={gEnd} size={64} parts={[[T`= 46`, l2[3]]]} />
      {/* one big rectangle: 46 rows of 45 */}
      <div style={{ position: 'absolute', left: RX, top: RY, width: 440, height: hr, boxSizing: 'border-box', border: `6px solid ${VIO}`, borderRadius: 10, background: VT, opacity: o }} />
      {f >= t40 && <div style={{ position: 'absolute', left: RX, top: RY + topH, width: 440, height: hr - topH, boxSizing: 'border-box', border: `6px solid ${OK}`, borderRadius: 10, background: 'rgba(33,196,93,0.22)', opacity: ease(f, t40, 8) }} />}
      <Label x={RX + 220} y={RY - 70} start={rect} size={56} color={VIO}>45</Label>
      <Label x={RX - 60} y={RY + hr / 2 - 34} start={rect} end={t40} size={56} color={VIO}>46</Label>
      <Label x={RX - 60} y={RY + topH / 2 - 34} start={t40} size={56} color={VIO}>40</Label>
      <Label x={RX - 50} y={RY + topH + (hr - topH) / 2 - 34} start={t6} size={56} color={OK}>6</Label>
      <EqSplit x={800} y={235} size={84} parts={[[T`46 \times 45`, l3[0]]]} />
      <EqSplit x={800} y={370} size={68} parts={[[T`40 \times 45`, t40], [T`= 1800`, e4a[0]]]} />
      <EqSplit x={800} y={480} size={68} parts={[[T`6 \times 45`, t6], [T`= 270`, e4b]]} />
      <EqSplit x={800} y={600} size={72} lastColor={OK} parts={[[T`1800 + 270`, t5[0]], [T`= 2070`, t5[1]]]} />
      <Chip x={780} y={730} start={wf(scene, 6, 'every row')} color={VIO} soft size={52}>every row = a number × the same sum</Chip>
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const cards: [string, string, string, number, number, number, number][] = [
    ['A', '2025', 'one-digit row left out', wf(scene, 0, 'choice a'), wf(scene, 0, 'two thousand'), wf(scene, 0, 'leaves'), lineEnd(scene, 0) - 40],
    ['B', '2034', 'only 9: 2025 + 9', wf(scene, 1, 'choice b'), wf(scene, 1, 'two thousand'), wf(scene, 1, 'just the nine'), lineEnd(scene, 1) - 40],
    ['D', '2079', '9 twice: 2070 + 9', wf(scene, 2, 'choice d'), wf(scene, 2, 'two thousand'), wf(scene, 2, 'counts'), lineEnd(scene, 2) - 40],
    ['E', '4050', 'rows twice: 2 × 2025', wf(scene, 3, 'choice e'), wf(scene, 3, 'four thousand'), wf(scene, 3, 'counts'), lineEnd(scene, 3) - 40],
  ];
  const nine = sq(scene, 2, 'nine', 'digit')[0];
  return (
    <>
      <Grid
        cell={(r, c) => ((r === 0 && c === 0) ? null : { at: -99 })}
        ol={[
          { r0: 0, c0: 0, r1: 0, c1: 9, at: cards[0][5], until: L[1], color: RED, dash: true, fill: true },
          { r0: 0, c0: 9, r1: 0, c1: 9, at: cards[1][5], until: L[2], color: RED },
          { r0: 0, c0: 1, r1: 0, c1: 8, at: wf(scene, 1, 'not one'), until: L[2], color: OK, dash: true },
          { r0: 0, c0: 9, r1: 0, c1: 9, at: nine, until: L[3], color: RED },
          { r0: 1, c0: 0, r1: 9, c1: 9, at: cards[3][5], color: RED, fill: true },
          { r0: 0, c0: 0, r1: 0, c1: 9, at: wf(scene, 3, 'leaves'), color: RED, dash: true, fill: true },
        ]}
      />
      {cards.map(([ch, v, d, s0, s1, s2, sk], i) => {
        const y = 138 + i * 172;
        const strike = ease(f, sk, 10);
        return (
          <React.Fragment key={ch}>
            <Card x={1180} y={y} w={700} h={164} start={s0} />
            <Label x={1215} y={y + 18} center={false} start={s0} size={56} color={C.violet}>{ch}</Label>
            <Label x={1285} y={y + 18} center={false} start={s1} size={56} color={INK}>{v}</Label>
            <div style={{ position: 'absolute', left: 1205, top: y + 52, width: 270 * strike, height: 8, borderRadius: 4, background: RED, opacity: f >= sk ? 1 : 0 }} />
            <Label x={1215} y={y + 94} center={false} start={s2} size={50} color={INK} weight={700}>{d}</Label>
          </React.Fragment>
        );
      })}
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ w: number; sz: number; x: number; y: number; t0?: number; t1: number; t2: number }> = ({ w, sz, x, y, t0, t1, t2 }) => {
  const f = useCurrentFrame();
  return (
  <>
    <Card x={x} y={y} w={w} h={sz * 3.4} start={0} color="#cfd4e2" />
    <Label x={x + 40} y={y + 20} center={false} start={t0 ?? t1} size={sz} w={w - 80} weight={900}>Same rule, <span style={{ opacity: ease(f, t1, 8) }}>but stop at 59.</span></Label>
    <Label x={x + 40} y={y + 20 + sz * 1.45} center={false} start={t2} size={sz} w={w - 80} weight={700}>What is the sum of all 59 products?</Label>
  </>
  );
};
const Cards59: React.FC<{ x: number; y: number; start: number; last: number }> = ({ x, y, start, last }) => (
  <>
    {['1', '2', '3'].map((t, i) => <NumCard key={t} x={x + i * 130} y={y} start={start + i * 8} txt={t} w={110} />)}
    <Label x={x + 400} y={y + 10} center={false} start={start + 26} size={64} weight={900} color={MET}>…</Label>
    <NumCard x={x + 500} y={y} start={last} txt="59" w={130} />
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const t0 = wf(scene, 0, 'same');
  const t1 = wf(scene, 0, 'stops at');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={120} y={260} w={1680} sz={60} t0={t0} t1={t1} t2={at(scene, 1) + 2} />
      <Cards59 x={300} y={560} start={t0 + 10} last={wf(scene, 0, 'fifty nine')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard x={60} y={260} w={1240} sz={50} t1={0} t2={0} />
    <Cards59 x={160} y={540} start={-60} last={-60} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const w0 = wf(scene, 0, 'single');
  const w1 = sq(scene, 1, 'one two three four five fifteen', 'ten');
  const tn = wf(scene, 1, 'ten');
  const w2 = sq(scene, 2, 'sixteen sixteen times', 'have');
  const t3 = wf(scene, 3, 'seven hundred');
  const t4 = sq(scene, 4, 'six hundred seventy five', 'get');
  const labs = ['1–9', '10s', '20s', '30s', '40s', '50s'];
  const ex = ['1', '1', '2', '3', '4', '5'];
  const at_ = [w0, w1[0], w1[1], w1[2], w1[3], w1[4]];
  return (
    <>
      {labs.map((l, i) => (
        <React.Fragment key={l}>
          <Label x={70} y={150 + i * 100} center={false} start={i === 0 ? 0 : tn} size={56} color={VIO}>{l}</Label>
          <EqSplit x={290} y={136 + i * 100} size={64} parts={[[`${ex[i]} \\times 45`, at_[i]]]} />
        </React.Fragment>
      ))}
      <div style={{ position: 'absolute', left: 50, top: 138, width: 600, height: 84, boxSizing: 'border-box', border: `7px dashed ${RED}`, borderRadius: 18, opacity: ease(useCurrentFrame(), t4[0], 8) }} />
      <EqSplit x={900} y={200} size={64} parts={[[T`1`, w1[0]], ...[2, 3, 4, 5].map((n, i): Part => [`+\\;${n}`, w1[i + 1]]), [T`= 15`, w1[5]]]} />
      <EqSplit x={900} y={320} size={64} parts={[[T`15 + 1`, w2[0] - 12], [T`= 16`, w2[0]]]} />
      <EqSplit x={900} y={440} size={68} end={t3} parts={[[T`16 \times 45 =\;?`, w2[2]]]} />
      <EqSplit x={900} y={440} size={68} parts={[[T`16 \times 45 =`, t3 - 1]]} />
      <Badge x={1470} y={470} value="720" start={t3} size={230} />
      <Confetti x={1470} y={470} start={t3} seed={9} />
      <EqSplit x={900} y={650} size={64} color={RED} parts={[[T`15 \times 45 = 675`, t4[0]]]} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const a = sq(scene, 0, 'front digit pull multiply once', 'idea');
  const tiles = range(0, 8);
  return (
    <>
      <EqSplit x={960} y={200} center end={L1 + 6} size={64} parts={[[T`3 \times 0 + 3 \times 1 + \cdots + 3 \times 9`, a[0]]]} />
      <EqSplit x={960} y={330} center end={L1 + 6} size={68} parts={[[T`= 3 \times (0 + 1 + \cdots + 9)`, a[2]]]} />
      <EqSplit x={960} y={460} center end={L1 + 6} size={72} lastColor={OK} parts={[[T`= 3 \times 45`, a[4]]]} />
      {tiles.map((i) => (
        <NumCard key={i} x={660 + (i % 3) * 210} y={230 + Math.floor(i / 3) * 150} start={L1 + 4 + i * 5} txt={i === 8 ? '…' : '45'} w={180} color={OK} size={64} />
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-rows': Rows,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): two number cards turning into products, a "+" pile with "?". No answer, no grid, no 45.
const TCard: React.FC<{ a: string; b: string }> = ({ a, b }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
    <div style={{ width: 150, height: 130, borderRadius: 26, border: `7px solid ${VIO}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: INK }}>{a}</div>
    <div style={{ fontSize: 80, fontWeight: 900, color: MET }}>→</div>
    <div style={{ width: 230, height: 130, borderRadius: 26, border: `7px solid ${GRN}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: INK }}>{b}</div>
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['99 Little', <span key="p" style={{ color: RED }}>Products</span>]}>
    <div style={{ width: 640, display: 'flex', flexDirection: 'column', gap: 34, alignItems: 'flex-start' }}>
      <TCard a="47" b="4 × 7" />
      <TCard a="20" b="2 × 0" />
      <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
        <div style={{ width: 130, height: 130, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900 }}>+</div>
        <div style={{ fontSize: 150, fontWeight: 900, color: RED }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
