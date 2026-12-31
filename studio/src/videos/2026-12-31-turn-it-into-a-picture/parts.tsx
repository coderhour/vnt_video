import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import WORDS from './words.json';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-31-turn-it-into-a-picture';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const Chime: React.FC<{ at: number; v?: number }> = ({ at, v = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={v} />
  </Sequence>
);

// ---------- HTML helpers ----------
/** x purple, y amber (the axis colours) in a KaTeX string. */
export const col = (tex: string) => tex.replace(/(?<![a-zA-Z\\])([xy])(?![a-zA-Z])/g, (v) => `\\textcolor{${v === 'x' ? '#7b61ff' : '#f59e0b'}}{${v}}`);

/** KaTeX draws at 1.21 × the font size; Row undoes it, so `size` is the real height. */
const KX = 1.21;
export type Pc = { t: string; at: number; c?: string; strike?: number; hi?: number };
/** A row of maths whose pieces appear one by one without moving it; a piece can be highlighted or struck out. */
export const Row: React.FC<{ x: number; y: number; ps: Pc[]; size?: number; out?: number; o?: number; w?: number; ghost?: number }> = ({ x, y, ps, size = 56, out, o = 1, w, ghost = 0 }) => {
  const f = useCurrentFrame();
  const op = o * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0 || (!ghost && f < Math.min(...ps.map((p) => p.at)))) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, justifyContent: w ? 'center' : undefined, display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap', opacity: op }}>
      {ps.map((p, i) => {
        const s = p.strike === undefined ? 0 : ease(f, p.strike, 12);
        const h = p.hi === undefined ? 0 : ease(f, p.hi, 10) * (1 - ease(f, p.hi + 55, 14));
        return (
          <span key={i} style={{ position: 'relative', opacity: Math.max(ghost, ease(f, p.at, 9)) * (1 - 0.35 * s), background: `rgba(255,224,138,${h * (1 - s)})`, borderRadius: 8 }}>
            <Tex tex={p.c ? p.t : col(p.t)} size={size / KX} color={p.c ?? C.ink} />
            {s > 0 && <span style={{ position: 'absolute', left: 0, top: '52%', width: `${100 * s}%`, height: 7, borderRadius: 4, background: C.red, transform: 'rotate(-9deg)', transformOrigin: 'center' }} />}
          </span>
        );
      })}
    </div>
  );
};
/** | ||x| − 2| − 1 | = x/2, each part lit at its own time (before that it shows at `ghost` opacity). */
export type ZT = { abs?: number; m2?: number; b1?: number; m1?: number; b2?: number; half?: number };
export const EqZ: React.FC<{ x: number; y: number; t?: ZT; size?: number; ghost?: number; out?: number; o?: number; w?: number; left?: string; bars?: string[]; hi?: ZT }> = ({ x, y, t = {}, size = 64, ghost, out, o, w, left, bars = [], hi = {} }) => (
  <Row x={x} y={y} size={size} ghost={ghost} out={out} o={o} w={w} ps={[
    { t: '\\Big|', at: t.b2 ?? -20, c: bars[2] ?? left, hi: hi.b2 },
    { t: '\\big|', at: t.b1 ?? -20, c: bars[1] ?? left, hi: hi.b1 },
    { t: '|', at: t.abs ?? -20, c: bars[0] ?? left, hi: hi.abs },
    { t: 'x', at: t.abs ?? -20, hi: hi.abs },
    { t: '|', at: t.abs ?? -20, c: bars[0] ?? left, hi: hi.abs },
    { t: '{}-2', at: t.m2 ?? -20, c: left, hi: hi.m2 },
    { t: '\\big|', at: t.b1 ?? -20, c: bars[1] ?? left, hi: hi.b1 },
    { t: '{}-1', at: t.m1 ?? -20, c: left, hi: hi.m1 },
    { t: '\\Big|', at: t.b2 ?? -20, c: bars[2] ?? left, hi: hi.b2 },
    { t: '{}={}', at: t.half ?? -20 },
    { t: '\\dfrac{x}{2}', at: t.half ?? -20, hi: hi.half },
  ]} />
);

export const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number; bg?: boolean }> = ({ y, tex, start, x = 940, size = 56, color = C.ink, out, bg }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  const op = (s.opacity as number) * o;
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: op, ...(bg && { background: C.card, borderRadius: 22, padding: '8px 28px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }) }}>
      <Tex tex={color === C.ink ? col(tex) : tex} size={size} color={color} />
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; out?: number; w?: number; size?: number; color?: string; weight?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, out, w = 900, size = 50, color = C.ink, weight = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const op = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, ...s, opacity: op }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; out?: number; size?: number }> = ({ x, y, ok, start, out, size = 54 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.primary : C.red} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Question card (centred or strip). */
export const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; o?: number; pad?: string; children: React.ReactNode }> = ({ x = 160, y = 180, w = 1600, size = 52, o = 1, pad = '34px 44px', children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, background: C.card, borderRadius: 26, padding: pad, fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{children}</div>
);

/** Highlighter sweep that keeps the text's weight (lib `Mark` changes it, which moves the line). */
export const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const p = ease(useCurrentFrame(), on, 18);
  return <span style={{ backgroundImage: 'linear-gradient(#ffe08a, #ffe08a)', backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};

// ---------- spoken-word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of a spoken phrase in line i (throws if it is not there). */
export const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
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
/** Soft click when a piece lands. */
export const Snap: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={20} layout="none">
    <Audio src={TICK} volume={0.18} />
  </Sequence>
);
