import { createContext, useContext } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-31-parity-and-remainders';
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md

export const RED = C.red;
export const OK = '#17a34a';
export const GREY = '#aeb4c2';
export const DARK = '#39415a'; // sieve, dials, step numbers: no remainder colour, no right/wrong colour
/** One colour per remainder, everywhere; 3 and 7 neutral. */
export const RC = ['#3b82f6', '#f59e0b', '#7b61ff', DARK, '#ec4899', '#14b8a6', '#14b8a6', DARK];

export const Chime: React.FC<{ at: number; v?: number }> = ({ at, v = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={staticFile(`${SLUG}/sfx/fs-541985.mp3`)} volume={v} />
  </Sequence>
);

// ---------- word timing ----------
/** wf(line, phrase, skip) = scene frame at which word `skip` of the phrase is spoken. A phrase not found THROWS. */
export const wordsOf = (s: Scene) => (i: number, phrase: string, skip = 0) => {
  const raw = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  if (!raw) throw new Error(`no words for ${s.id}:${i}`);
  const ws = raw.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
  const t = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + t.length <= ws.length; k++) if (t.every((x, j) => ws[k + j][0] === x)) return s.lines[i].from + ws[k + skip][1];
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** on(a, b?) = opacity: fades in at a, out at b. */
export const useOn = () => {
  const f = useCurrentFrame();
  return (a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));
};
/** 0..1..0 pulse of `n` beats from t. */
export const beat = (f: number, t: number, n = 2, d = 16) => (f < t || f > t + n * d ? 0 : Math.sin((Math.PI * ((f - t) % d)) / d));

// ---------- maths rows ----------
const Size = createContext(60);
/** A row of maths on one baseline; its parts keep their place before they appear. */
export const Row: React.FC<{ x: number; y: number; s?: number; o?: number; c?: boolean; children: React.ReactNode }> = ({ x, y, s = 60, o = 1, c, children }) =>
  o <= 0 ? null : (
    <Size.Provider value={s}>
      <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', gap: s * 0.27, whiteSpace: 'nowrap', opacity: o, transform: c ? 'translateX(-50%)' : undefined }}>{children}</div>
    </Size.Provider>
  );
/** Part of a Row: shown from frame a. */
export const P: React.FC<{ t: string; a?: number; col?: string; o?: number }> = ({ t, a = -99, col = C.ink, o = 1 }) => {
  const s = useContext(Size);
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 8) * o }}><Tex tex={t} size={s} color={col} /></span>;
};
/** Plain words inside a Row. */
export const W: React.FC<{ a?: number; col?: string; k?: number; children: React.ReactNode }> = ({ a = -99, col = C.ink, k = 0.95, children }) => {
  const s = useContext(Size);
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 8), color: col, fontSize: s * k, fontWeight: 900 }}>{children}</span>;
};

// ---------- remainder beads, number cards, the sieve ----------
/** Remainder bead: inline, or centred on (x, y). It pops in at frame a. */
export const Bd: React.FC<{ r: number; a?: number; s?: number; x?: number; y?: number; o?: number }> = ({ r, a = -99, s = 64, x, y, o = 1 }) => {
  const f = useCurrentFrame();
  const p = f < a ? 0 : a < 0 ? 1 : pop(f, a);
  return (
    <span style={{ ...(x !== undefined && y !== undefined && { position: 'absolute', left: x - s / 2, top: y - s / 2 }), width: s, height: s, borderRadius: '50%', background: RC[r], color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.7, fontWeight: 900, lineHeight: 1, flex: 'none', opacity: p > 0 ? o : 0, transform: `scale(${p})` }}>{r}</span>
  );
};
type St = 'grey' | 'maybe' | 'ok' | 'no';
/** A number card centred on (x, y). `r` = its remainder bead, from frame ra (omit r: no bead place). strike 0..1 = red strike. */
export const NC: React.FC<{ x: number; y: number; w?: number; h?: number; n?: React.ReactNode; s?: number; r?: number; ra?: number; st?: St; strike?: number; o?: number; k?: number }> = ({ x, y, w = 210, h = 150, n, s = 62, r, ra = -99, st, strike = 0, o = 1, k = 1 }) => {
  if (o <= 0) return null;
  const col = st === 'ok' ? OK : st === 'no' ? RED : st === 'maybe' ? '#8a91a0' : 'transparent';
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, background: st === 'grey' ? '#e3e6ec' : st === 'no' ? '#fde8e8' : '#fff', border: `6px ${st === 'maybe' ? 'dashed' : 'solid'} ${col}`, boxShadow: '0 6px 18px rgba(30,40,80,0.13)', color: st === 'grey' ? '#8d94a3' : C.ink, fontSize: s, fontWeight: 900, lineHeight: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: o, transform: `scale(${k})`, whiteSpace: 'nowrap' }}>
      {n !== undefined && <span>{n}</span>}
      {r !== undefined && <span style={{ position: 'relative', width: 60, height: 60, borderRadius: '50%', opacity: st === 'grey' ? 0.65 : 1 }}><Bd r={r} a={ra} s={60} x={30} y={30} /></span>}
      {strike > 0 && <svg width={w} height={h} style={{ position: 'absolute', left: -6, top: -6, overflow: 'visible' }}><line x1={-8} y1={h - 14} x2={-8 + (w + 16) * strike} y2={h - 14 - (h - 28) * strike} stroke={RED} strokeWidth={w < 120 ? 6 : 9} strokeLinecap="round" /></svg>}
    </div>
  );
};
/** The chosen divisor. */
export const Dial: React.FC<{ x: number; y: number; d: React.ReactNode; s?: number; col?: string; o?: number; k?: number }> = ({ x, y, d, s = 64, col = DARK, o = 1, k = 1 }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, opacity: o, background: col, color: '#fff', borderRadius: s * 0.4, padding: `${s * 0.12}px ${s * 0.42}px`, fontSize: s, fontWeight: 900, lineHeight: 1.2, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.22)' }}>÷ {d}</div>
  );
export type Slot = { x: number; r?: number; w?: number; a?: number; shut?: number };
/** Signature figure: a bar with one hole per ALLOWED remainder. A slot with `shut` is a remainder that is never allowed: crossed from that frame. */
export const Sieve: React.FC<{ y?: number; h?: number; x1?: number; x2?: number; d: React.ReactNode; slots: Slot[]; o?: number; col?: string; dk?: number }> = ({ y = 560, h = 70, x1 = 260, x2 = 1660, d, slots, o = 1, col, dk }) => {
  const f = useCurrentFrame();
  return o <= 0 ? null : (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: x1, top: y - h / 2, width: x2 - x1, height: h, borderRadius: 18, background: '#c3c9d8' }} />
      {slots.map(({ x, r, w = 236, a = -99, shut }, i) => {
        const p = ease(f, a, 10);
        return shut === undefined ? (
          <div key={i} style={{ position: 'absolute', left: x - (w * p) / 2, top: y - h / 2 - 4, width: w * p, height: h + 8, boxSizing: 'border-box', background: C.bg, borderLeft: `10px solid ${r === undefined ? DARK : RC[r]}`, borderRight: `10px solid ${r === undefined ? DARK : RC[r]}`, opacity: p }}>
            {r !== undefined && <Bd r={r} s={56} x={(w * p) / 2 - 10} y={h / 2 + 4} a={a} />}
          </div>
        ) : (
          <div key={i} style={{ opacity: p }}>
            <Bd r={r ?? 3} s={66} x={x} y={y} a={a} />
            <svg width={90} height={90} viewBox="-45 -45 90 90" style={{ position: 'absolute', left: x - 45, top: y - 45, opacity: ease(f, shut, 8) }}><path d="M-40 34 L40 -34" stroke={RED} strokeWidth={6} strokeLinecap="round" /></svg>
          </div>
        );
      })}
      <Dial x={x1 + 60} y={y} d={d} s={62} col={col} k={dk} />
    </div>
  );
};
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
/** From (x0, y0) down to the bar, along it to the hole hx, through it to y1, then aside to lx: 38 frames from t. */
export const through = (f: number, t: number, x0: number, y0: number, hx: number, top: number, y1: number, lx = hx) => {
  return { x: mix(mix(x0, hx, ease(f, t + 5, 10)), lx, ease(f, t + 27, 11)), y: mix(mix(y0, top, ease(f, t, 8)), y1, ease(f, t + 15, 13)) };
};
/** From (x0, y0) down to the bar, along it to hx (frame t + 15: blocked), and back the same way. */
export const bounce = (f: number, t: number, x0: number, y0: number, hx: number, top: number) => {
  return { x: mix(x0, hx, ease(f, t + 5, 10) * (1 - ease(f, t + 17, 9))), y: mix(y0, top, ease(f, t, 8) * (1 - ease(f, t + 24, 9))) };
};
// ---------- text ----------
type Kind = 'chip' | 'solid' | 'dash';
export const T: React.FC<{ x: number; y: number; s?: number; o?: number; col?: string; c?: boolean; w?: number; k?: Kind; children: React.ReactNode }> = ({ x, y, s = 50, o = 1, col = C.ink, c, w, k, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)`, fontSize: s, fontWeight: 900, lineHeight: 1.25, whiteSpace: w ? 'normal' : 'nowrap', color: k === 'solid' ? '#fff' : col, ...(k && { background: k === 'solid' ? col : '#fff', border: `5px ${k === 'dash' ? 'dashed' : 'solid'} ${col}`, borderRadius: 20, padding: '4px 24px' }) }}>{children}</div>
  );
export const In: React.FC<{ t: string; s?: number; col?: string }> = ({ t, s = 44, col = C.ink }) => <Tex tex={t} size={s} color={col} />;
/** Arrow and ≠ in running text (the caption font has only thin fallback glyphs). */
export const To: React.FC<{ s?: number }> = ({ s = 50 }) => <In t="\to" s={s} />;
export const Ne: React.FC<{ s?: number; col?: string }> = ({ s = 50, col }) => <In t="\pmb{\neq}" s={s} col={col} />;
export const Mk: React.FC<{ x?: number; y?: number; ok?: boolean; o: number; s?: number; inline?: boolean }> = ({ x, y, ok, o, s = 60, inline }) =>
  o <= 0 && !inline ? null : (
    <svg width={s} height={s} viewBox="0 0 54 54" style={{ position: inline ? 'static' : 'absolute', left: x, top: y, opacity: o, flex: 'none' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
export const Card: React.FC<{ x?: number; y: number; w?: number; h: number; o?: number; bar?: string; children?: React.ReactNode }> = ({ x = 100, y, w = 1720, h, o = 1, bar, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o, background: C.card, borderRadius: 26, borderLeft: bar ? `18px solid ${bar}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{children}</div>
  );
export const Num: React.FC<{ n: React.ReactNode; col: string; s?: number }> = ({ n, col, s = 72 }) => (
  <span style={{ width: s, height: s, borderRadius: '50%', background: col, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.68, fontWeight: 900, flex: 'none' }}>{n}</span>
);
export const Head: React.FC<{ x?: number; y: number; n: number; col: string; o?: number; children: React.ReactNode }> = ({ x = 140, y, n, col, o = 1, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}><Num n={n} col={col} />{children}</div>
);

// ---------- answer choices ----------
export const Choice: React.FC<{ l: string; v: React.ReactNode; s?: number; state?: 'ok' | 'dim' | 'red'; vo?: number }> = ({ l, v, s = 56, state, vo = 1 }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: state === 'ok' ? OK : state === 'dim' ? '#e3e6ec' : state === 'red' ? '#fde8e8' : C.card, color: state === 'ok' ? '#fff' : state === 'dim' ? '#7d8493' : state === 'red' ? RED : C.ink, border: `4px solid ${state === 'red' ? RED : 'transparent'}`, borderRadius: 18, padding: '0 24px', fontSize: s, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
    <span style={{ opacity: 0.65, fontSize: s * 0.86 }}>{l}</span><span style={{ opacity: vo }}>{v}</span>
  </div>
);
export const Chs: React.FC<{ x: number; y: number; items: string[]; o?: number; right?: number; ri?: number; gap?: number; s?: number }> = ({ x, y, items, o = 1, right = 1e6, ri, gap = 30, s }) => {
  const f = useCurrentFrame();
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o }}>
      {items.map((v, i) => <Choice key={i} l={'ABCDE'[i]} v={v} s={s} state={f >= right ? (i === ri ? 'ok' : 'dim') : undefined} />)}
    </div>
  );
};

// ---------- drawings ----------
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>{children}</svg>
);
export const Lb: React.FC<{ x: number; y: number; s?: number; col?: string; o?: number; children: React.ReactNode }> = ({ x, y, s = 44, col = C.ink, o = 1, children }) => (
  <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={s} fill={col} opacity={o} textAnchor="middle" dominantBaseline="central">{children}</text>
);
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; col?: string }> = ({ x1, y1, x2, y2, p, col = C.muted }) => {
  if (p <= 0.15) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p;
  const h = (d: number) => `L ${x - 24 * Math.cos(a + d)} ${y - 24 * Math.sin(a + d)}`;
  return <path d={`M ${x1} ${y1} L ${x} ${y} ${h(0.5)} M ${x} ${y} ${h(-0.5)}`} stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
};

/** One wrong choice: letter and value, how you get it, why it is wrong. */
export const Wrong: React.FC<{ y: number; h?: number; l: string; v: string; a: number; av: number; children?: React.ReactNode }> = ({ y, h = 160, l, v, a, av, children }) => {
  const on = useOn();
  return (
    <>
      <Card y={y} h={h} o={on(a)} bar={RED} />
      <div style={{ position: 'absolute', left: 150, top: y + h / 2 - 41, opacity: on(a) }}><Choice l={l} v={v} state="red" vo={on(av)} /></div>
      {children}
    </>
  );
};

/** The nine digit tiles. perms[k] starts to become perms[k + 1] at times[k]; right-movers arc over, left-movers under. */
export const DigitRow: React.FC<{ perms: string[]; times: number[]; y: number; o?: number; d?: number }> = ({ perms, times, y, o = 1, d = 26 }) => {
  const f = useCurrentFrame();
  const k = times.filter((t) => f >= t).length;
  const from = perms[Math.max(0, k - 1)], to = perms[k];
  const p = k ? ease(f, times[k - 1], d) : 1;
  return o <= 0 ? null : (
    <div style={{ opacity: o }}>
      {[...'123456789'].map((c) => {
        const a = 400 + 140 * from.indexOf(c), b = 400 + 140 * to.indexOf(c);
        const arc = a === b ? 0 : Math.sin(Math.PI * p) * 95 * (b > a ? -1 : 1);
        return <div key={c} style={{ position: 'absolute', left: mix(a, b, p) - 55, top: y - 65 + arc, width: 110, height: 130, borderRadius: 22, background: '#fff', border: `5px solid ${DARK}`, boxSizing: 'border-box', boxShadow: '0 8px 20px rgba(30,40,80,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900 }}>{c}</div>;
      })}
    </div>
  );
};
