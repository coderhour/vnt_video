import React from 'react';
import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, range } from '../../lib/anim';
import { at as lineAt, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import WORDS from './words.json';

export const SLUG = '2026-12-24-odd-twelve-factors';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const PINK = '#ec4899';
export const TEAL = '#14b8a6';
export const PCOL: Record<number, string> = { 2: C.blue, 3: C.amber, 5: PINK, 7: TEAL };
/** KaTeX text in a prime's colour. */
export const pc = (p: number, txt: string = String(p)) => T`\textcolor{${PCOL[p]}}{${txt}}`;
export const cl = (c: string, txt: string) => T`\textcolor{${c}}{${txt}}`;
export const V = C.violet;
export const OK = C.green;
export const RED = C.red;

// ---------- voice timing: word frames of every line (words.json, frames relative to the line start) ----------
type Words = Record<string, [string, number][]>;
const WJ = WORDS as unknown as Words;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = WJ[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.toLowerCase().split('-').map((p): [string, number] => [p, f]));
};
const SEGS = (s: Scene, i: number) => {
  const g = WJ[`${s.id}:${i}:segs`] as unknown as [number, number][];
  if (!g) throw new Error(`no segs for ${s.id}:${i}`);
  return g;
};
/** Scene-relative frame where `phrase` starts (end: where the next word starts) in line i; throws if the phrase is not spoken there. */
export const wf = (s: Scene, i: number, phrase: string, end = false, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      if (!end) return s.lines[i].from + ws[k][1];
      const j = k + toks.length;
      return s.lines[i].from + (j < ws.length ? ws[j][1] : SEGS(s, i).slice(-1)[0][1]);
    }
  }
  throw new Error(`"${phrase}" not in ${s.id}:${i}`);
};
/** Scene-relative frame where line i's last voiced sound ends (answer chimes go here). */
export const lend = (s: Scene, i: number) => s.lines[i].from + SEGS(s, i).slice(-1)[0][1];
/** Start of the k-th voiced chunk of line i. */
export const sstart = (s: Scene, i: number, k: number) => s.lines[i].from + SEGS(s, i)[k][0];
export const nextStart = (s: Scene, i: number) => (s.lines[i + 1] ? s.lines[i + 1].from : s.frames);
export { lineAt };

// ---------- small building blocks ----------
/** Absolutely positioned item: fades up at `at`, fades out from `out`. */
export const A: React.FC<{ at: number; out?: number; x: number; y: number; w?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, out, x, y, w, style, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 12);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translateY(${(1 - p) * 18}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};

export const Tile: React.FC<{ p: number; size?: number; label?: string }> = ({ p, size = 100, label }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.2, background: PCOL[p], color: '#fff', fontSize: size * 0.6, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 10px rgba(30,40,80,0.12)' }}>
    {label ?? p}
  </div>
);

export const Slot: React.FC<{ size?: number }> = ({ size = 100 }) => (
  <div style={{ width: size, height: size, borderRadius: size * 0.2, border: `5px dashed ${C.muted}`, boxSizing: 'border-box' }} />
);

export const Tag: React.FC<{ color?: string; solid?: boolean; size?: number; children: React.ReactNode }> = ({ color = V, solid = true, size = 48, children }) => (
  <span style={{ display: 'inline-block', background: solid ? color : C.card, color: solid ? '#fff' : color, border: solid ? 'none' : `4px solid ${color}`, borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900 }}>{children}</span>
);

export const DChip: React.FC<{ n: string; w?: number; color?: string }> = ({ n, w = 110, color = V }) => (
  <div style={{ width: w, height: 96, borderRadius: 22, background: C.card, border: `4px solid ${color}`, color, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>{n}</div>
);

/** The red line is drawn left to right from frame `at`. */
export const Strike: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const p = ease(useCurrentFrame(), at, 10);
  return (
    <div style={{ position: 'relative', display: 'inline-block', opacity: 1 - 0.2 * p }}>
      {children}
      <div style={{ position: 'absolute', left: -14, right: -14, top: '52%', height: 7, borderRadius: 4, background: RED, transform: `scaleX(${p})`, transformOrigin: 'left' }} />
    </div>
  );
};

export const RuleCard: React.FC<{ at: number }> = ({ at }) => (
  <A at={at} x={1220} y={112} w={640} style={{ whiteSpace: 'normal' }}>
    <div style={{ background: C.card, border: `4px solid ${V}`, borderRadius: 24, padding: '12px 24px', fontSize: 48, fontWeight: 800, lineHeight: 1.2, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <span style={{ color: V }}>Recipe:</span> power + 1 for each prime, then multiply
    </div>
  </A>
);

// ---------- shape cards (Figure C) ----------
export type CardSpec = [string, number];
export const SHAPES12: CardSpec[] = [['12', 200], ['6 × 2', 270], ['4 × 3', 270], ['3 × 2 × 2', 370]];
export const SHAPES8: CardSpec[] = [['8', 200], ['4 × 2', 270], ['2 × 2 × 2', 370]];
export const cardX = (arr: CardSpec[], i: number) => 165 + arr.slice(0, i).reduce((a, [, w]) => a + w + 20, 0);

export const ShapeCard: React.FC<{ arr: CardSpec[]; i: number; at: number; y: number; h?: number; color?: string; dim?: boolean }> = ({ arr, i, at, y, h = 110, color = V, dim }) => (
  <A at={at} x={cardX(arr, i)} y={y}>
    <div style={{ width: arr[i][1], height: h, borderRadius: 24, background: C.violetSoft, border: `4px solid ${color}`, color, fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: dim ? 0.45 : 1 }}>
      {arr[i][0]}
    </div>
  </A>
);

// ---------- the question ----------
export const CHOICES = ['225', '315', '405', '675', '945'];

export const ChoiceChips: React.FC<{ x: number; y: number; size?: number; at?: number; pulses?: (number | undefined)[]; lit?: number; litAt?: number; gap?: number; out?: number }> = ({ x, y, size = 60, at = -100, pulses = [], lit, litAt = 0, gap = 26, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, at, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o }}>
      {CHOICES.map((c, i) => {
        const pl = pulses[i];
        const k = pl === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pl) / 18)));
        const isLit = lit === i && f >= litAt;
        return (
          <div key={i} style={{ transform: `scale(${1 + 0.12 * k})`, background: isLit ? OK : k > 0.05 ? C.primarySoft : C.card, color: isLit ? '#fff' : C.ink, borderRadius: 20, padding: `${size * 0.16}px ${size * 0.42}px`, fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
            <span style={{ color: isLit ? '#fff' : C.muted, fontSize: Math.max(48, size * 0.7), marginRight: size * 0.2 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

export const QText: React.FC<{ size: number; marks?: (number | undefined)[] }> = ({ size, marks }) => {
  const m = (k: number, t: string) => (marks && marks[k] !== undefined ? <Mark on={marks[k] as number}>{t}</Mark> : t);
  return (
    <div style={{ fontSize: size, fontWeight: marks ? 600 : 700, lineHeight: 1.3, whiteSpace: 'normal' }}>
      What is the {m(0, 'smallest')} {m(1, 'odd')} whole number that has {m(2, 'exactly 12')} positive factors?
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; pad?: number; children: React.ReactNode; border?: string; style?: React.CSSProperties }> = ({ x, y, w, pad = 36, children, border, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: pad, boxShadow: '0 8px 28px rgba(30,40,80,0.09)', border: border ? `4px solid ${border}` : undefined, ...style }}>{children}</div>
);

/** Frame count between two chosen moments, spread items evenly. */
export const spread = (a: number, b: number, k: number, n: number) => Math.round(a + ((b - a) * k) / Math.max(1, n - 1));

export { clamp, ease, fadeUp, range, Tex, C, Mark };
