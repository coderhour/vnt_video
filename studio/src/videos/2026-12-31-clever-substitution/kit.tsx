import { createContext, useContext } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-31-clever-substitution';
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md

// One colour per letter, in figures and equations.
export const BLUE = C.blue; // x, y
export const PUR = '#7b61ff'; // t (and s)
export const TEAL = '#0d9f91'; // u (and p)
export const AMB = '#d97f06'; // n
export const RED = C.red;
export const OK = '#17a34a';
export const GREY = '#aeb4c2';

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
const LETTER: Record<string, string> = { x: BLUE, y: BLUE, t: PUR, s: PUR, u: TEAL, p: TEAL, n: AMB };
/** Colours the variables of a TeX string; commands and \text{…} stay as they are. */
const tint = (tex: string) => tex.replace(/\\text\{[^}]*\}|\\[a-zA-Z]+|[xytsupn]/g, (m) => (LETTER[m] ? `\\textcolor{${LETTER[m]}}{${m}}` : m));

const Size = createContext(60);
/** A row of maths on one baseline; its parts keep their place before they appear. */
export const Row: React.FC<{ x: number; y: number; s?: number; o?: number; c?: boolean; children: React.ReactNode }> = ({ x, y, s = 60, o = 1, c, children }) =>
  o <= 0 ? null : (
    <Size.Provider value={s}>
      <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', gap: s * 0.27, whiteSpace: 'nowrap', opacity: o, transform: c ? 'translateX(-50%)' : undefined }}>{children}</div>
    </Size.Provider>
  );
/** Part of a Row: shown from frame a. `sup` closes the gap to the part before it. `raw` = no letter colours. */
export const P: React.FC<{ t: string; a?: number; sup?: boolean; col?: string; raw?: boolean; o?: number }> = ({ t, a = -99, sup, col, raw, o = 1 }) => {
  const s = useContext(Size);
  const f = useCurrentFrame();
  return <span style={{ opacity: ease(f, a, 8) * o, marginLeft: sup ? -s * 0.24 : 0 }}><Tex tex={raw || col ? t : tint(t)} size={s} color={col ?? C.ink} /></span>;
};
/**
 * Signature motion, "the name tag": the messy piece gets a coloured block (hl), shrinks into its letter (at), opens up again (back).
 * w / w2 = widths of the piece and of the letter in KaTeX ems.
 */
export const Block: React.FC<{ from: string; to: string; w: number; w2?: number; col?: string; a?: number; hl?: number; at?: number; back?: number; off?: number }> = ({ from, to, w, w2 = 0.6, col = PUR, a = -99, hl = 1e6, at = 1e6, back = 1e6, off = 1e6 }) => {
  const s = useContext(Size);
  const f = useCurrentFrame();
  const h = ease(f, hl, 10) * (1 - ease(f, off, 10));
  const q = ease(f, at, 16) * (1 - ease(f, back, 16));
  const em = s * 1.21;
  const letter = Math.max(0, (q - 0.5) * 2);
  const cell = { gridArea: '1 / 1' } as const;
  return (
    <span style={{ position: 'relative', display: 'inline-grid', gridTemplateColumns: `${(w + (w2 - w) * q) * em + s * (0.02 + 0.28 * h)}px`, alignItems: 'baseline', justifyItems: 'center', opacity: ease(f, a, 8) }}>
      <span style={{ position: 'absolute', inset: `${-s * 0.06}px 0`, borderRadius: s * 0.24, border: `5px solid ${col}`, background: `${col}22`, opacity: h }} />
      <span style={{ position: 'absolute', inset: `${-s * 0.06}px 0`, borderRadius: s * 0.24, background: col, opacity: q * h, boxShadow: '0 6px 16px rgba(30,40,80,0.22)' }} />
      <span style={{ ...cell, position: 'relative', opacity: q > 0.75 ? 0 : 1 - q, transform: `scale(${1 - 0.8 * q})` }}><Tex tex={tint(from)} size={s} color={C.ink} /></span>
      <span style={{ ...cell, position: 'relative', opacity: letter, transform: `scale(${letter * (1 + 0.5 * Math.sin(Math.PI * letter))})` }}><Tex tex={to} size={s} color={h > 0.5 ? '#fff' : col} /></span>
    </span>
  );
};

// ---------- text ----------
type Kind = 'chip' | 'solid' | 'dash';
export const T: React.FC<{ x: number; y: number; s?: number; o?: number; col?: string; c?: boolean; w?: number; k?: Kind; children: React.ReactNode }> = ({ x, y, s = 50, o = 1, col = C.ink, c, w, k, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)`, fontSize: s, fontWeight: 900, lineHeight: 1.25, whiteSpace: w ? 'normal' : 'nowrap', color: k === 'solid' ? '#fff' : col, ...(k && { background: k === 'solid' ? col : '#fff', border: `5px ${k === 'dash' ? 'dashed' : 'solid'} ${col}`, borderRadius: 20, padding: '4px 24px' }) }}>{children}</div>
  );
/** A letter or formula inside running text. */
export const In: React.FC<{ t: string; s?: number; col?: string }> = ({ t, s = 44, col }) => <Tex tex={col ? t : tint(t)} size={s} color={col ?? C.ink} />;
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

export type Val = { v: number; at: number; ok?: number; no?: number };
/** The gate: "allowed: …" over a ruler (to scale). Green = allowed, red = not. Values drop onto it and get a tick or a strike. */
export const Gate: React.FC<{ x?: number; y?: number; w?: number; tex: string; col: string; a: number; b: number; lo: number; hi: number; edge: number; edge2?: number; vals?: Val[]; o?: number }> = ({ x = 1350, y = 250, w = 490, tex, col, a, b, lo, hi, edge, edge2, vals = [], o = 1 }) => {
  const f = useCurrentFrame();
  const X = (v: number) => x + 20 + ((v - lo) / (hi - lo)) * (w - 40);
  const ry = y + 250;
  const g = ease(f, b, 14);
  const end = edge2 === undefined ? x + w : X(edge2);
  const oo = o * ease(f, a, 8);
  if (oo <= 0) return null;
  return (
    <div style={{ opacity: oo }}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: 104, boxSizing: 'border-box', border: `6px solid ${col}`, borderRadius: 24, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: edge2 === undefined ? 16 : 0, fontSize: 46, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ color: col }}>{edge2 === undefined && 'allowed:'}</span><span style={{ position: 'relative' }}><span style={{ opacity: g }}><Tex tex={tint(tex)} size={46} color={C.ink} /></span>{edge2 === undefined && <span style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - g }}><Tex tex={tint(`${tex[0]}=\\text{?}`)} size={46} color={C.ink} /></span>}</span>
      </div>
      <Svg>
        <line x1={x} x2={x + w} y1={ry} y2={ry} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
        <g opacity={g}>
          <line x1={x} x2={x + w} y1={ry} y2={ry} stroke="#f4a3a3" strokeWidth={16} strokeLinecap="round" />
          <line x1={X(edge)} x2={X(edge) + (end - X(edge)) * g} y1={ry} y2={ry} stroke={OK} strokeWidth={16} strokeLinecap="round" />
          {[edge, edge2].map((e) => e !== undefined && (
            <g key={e}><line x1={X(e)} x2={X(e)} y1={ry - 20} y2={ry + 20} stroke={C.ink} strokeWidth={6} strokeLinecap="round" /><Lb x={X(e)} y={ry + 54} s={46}>{String(e).replace('-', '−')}</Lb></g>
          ))}
        </g>
        {vals.map(({ v, at, ok = 1e6, no = 1e6 }) => {
          if (f < at) return null;
          const c = f >= no ? RED : f >= ok ? OK : col;
          const label = String(v).replace('-', '−');
          const hw = 26 + label.length * 13;
          const bx = Math.max(x + hw - 10, X(v)); // chip stays over its point
          return (
            <g key={v} opacity={ease(f, at, 5)} transform={`translate(0 ${-70 * (1 - pop(f, at))})`}>
              <path d={`M ${X(v)} ${ry - 6} L ${X(v)} ${ry - 32}`} stroke={c} strokeWidth={7} />
              <circle cx={X(v)} cy={ry} r={12} fill={c} stroke="#fff" strokeWidth={4} />
              <rect x={bx - hw} y={ry - 98} width={hw * 2} height={68} rx={18} fill={f >= no ? '#fde8e8' : c} stroke={c} strokeWidth={4} />
              <Lb x={bx} y={ry - 62} s={48} col={f >= no ? RED : '#fff'}>{label}</Lb>
              {f >= no && <path d={`M ${bx - hw - 12} ${ry - 26} L ${bx - hw - 12 + (hw * 2 + 24) * ease(f, no, 10)} ${ry - 26 - 76 * ease(f, no, 10)}`} stroke={RED} strokeWidth={6} opacity={0.75} strokeLinecap="round" />}
              {f >= ok && <g transform={`translate(${bx + hw + 4} ${ry - 100}) scale(${pop(f, ok)})`}><circle r={22} fill="#fff" /><circle r={19} fill={OK} /><path d="M-9 0 L-3 7 L9 -6" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>}
            </g>
          );
        })}
      </Svg>
    </div>
  );
};

/** Two points spread evenly around a middle (ex2, signals). Labels are drawn by the caller. */
export const Balance: React.FC<{ x1: number; x2: number; y: number; pr: number; pl: number; pm: number; pb: number; two?: boolean }> = ({ x1, x2, y, pr, pl, pm, pb, two }) => {
  const m = (x1 + x2) / 2;
  return (
    <g>
      <line x1={x1 - 110} x2={x2 + 110} y1={y} y2={y} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
      {[x1, x2].map((x) => (
        <g key={x} opacity={pb}>
          <path d={`M ${m} ${y - 18} V ${y - 40} H ${m + (x - m) * pb} V ${y - 18}`} fill="none" stroke={C.muted} strokeWidth={6} strokeLinejoin="round" />
          {two && <Lb x={(m + x) / 2} y={y - 74} s={52}>2</Lb>}
        </g>
      ))}
      <line x1={m} x2={m} y1={y - 26} y2={y + 26} stroke={PUR} strokeWidth={10} strokeLinecap="round" opacity={pm} />
      <circle cx={x1} cy={y} r={18 * pl} fill={BLUE} /><circle cx={x2} cy={y} r={18 * pr} fill={BLUE} />
    </g>
  );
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
