import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-growing-chain-divides-to-100';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); THROWS when the phrase is not there. */
export const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of single words said in this order in line i. */
export const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Just after the last spoken word of line i (answer chimes go here). */
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

export const CA = '#0cc281'; // a, first
export const CB = '#7b61ff'; // b, middle
export const CC = '#f5a524'; // c, last
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 900, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number }> = ({ x, y, ok, start, size = 56 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Highlight sweep behind inline text, starting at frame `on`. */
export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 12);
  return <span style={{ background: `linear-gradient(90deg, rgba(245,165,36,0.38) ${p * 100}%, transparent ${p * 100}%)`, borderRadius: 8, padding: '0 6px' }}>{children}</span>;
};

export const CHOICES = ['9', '10', '11', '13', '16'];
/** The five choices; each fades in at show(i) and lights up at light(i). `markC` = frame the green mark lands on C. */
export const Choices5: React.FC<{ x: number; y: number; size?: number; w?: number; gap?: number; show: (i: number) => number; light: (i: number) => number; markC?: number }> = ({ x, y, size = 64, w = 1700, gap = 22, show, light, markC = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CHOICES.map((c, i) => {
        const o = ease(f, show(i), 12);
        const lit = ease(f, light(i), 8);
        const mk = i === 2 ? ease(f, markC, 10) : 0;
        const col = mk > 0 ? C.green : C.violet;
        return (
          <div key={i} style={{ opacity: (0.45 + 0.55 * Math.max(lit, mk)) * o, transform: `scale(${1 + 0.05 * lit + 0.05 * mk})`, background: mk > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${lit > 0 ? col : C.line}`, borderRadius: 20, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: lit > 0 ? col : C.muted, fontSize: 48, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

/** The question card in the bank's words. `t` = [how many, positive integers, a<b<c, equation, a|b, b|c]. */
export const QCard: React.FC<{ x: number; y: number; w: number; size?: number; total?: number; from?: number; t: number[] }> = ({ x, y, w, size = 52, total = 100, from = 0, t }) => {
  const f = useCurrentFrame();
  const k = size + 6;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, from) }}>
      <div><Hl on={t[0]}>How many</Hl> ordered triples <Tex tex="(a,b,c)" size={k} /> of</div>
      <div><Hl on={t[1]}>positive integers</Hl> with <Hl on={t[2]}><Tex tex="a<b<c" size={k} /></Hl></div>
      <div>satisfy <Hl on={t[3]}><Tex tex={`a+b+c=${total}`} size={k} /></Hl>, where</div>
      <div><Hl on={t[4]}><Tex tex="a" size={k} /> divides <Tex tex="b" size={k} /></Hl> and <Hl on={t[5]}><Tex tex="b" size={k} /> divides <Tex tex="c" size={k} /></Hl>?</div>
    </div>
  );
};

export type Seg = { v: number; color: string; name?: string; stripe?: boolean; label?: string };
/** Total bar to scale: u px per unit from x0. Narrow pieces (< 110 px) put their number ABOVE with a leader line. */
export const Bar: React.FC<{ segs: Seg[]; x0?: number; y?: number; u?: number; h?: number; start: number; end?: number; size?: number; hideNums?: boolean }> = ({ segs, x0 = 260, y = 560, u = 14, h = 90, start, end, size = 52, hideNums }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  let x = x0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, pointerEvents: 'none' }}>
      {segs.map((s, i) => {
        const w = s.v * u;
        const left = x;
        x += w;
        const narrow = w < 110;
        const bg = s.stripe ? `repeating-linear-gradient(135deg, ${CB} 0 22px, ${CC} 22px 44px)` : s.color;
        return (
          <div key={i}>
            <div style={{ position: 'absolute', left, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, border: '3px solid #fff', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: size, fontWeight: 900 }}>
              {!narrow && !hideNums && (s.label ?? s.v)}
            </div>
            {narrow && !hideNums && (
              <>
                <div style={{ position: 'absolute', left: left + w / 2 - 2, top: y - 26, width: 4, height: 26, background: s.color }} />
                <div style={{ position: 'absolute', left: left + w / 2 - 60, top: y - 26 - 62, width: 120, textAlign: 'center', color: s.color, fontSize: size, fontWeight: 900 }}>{s.label ?? s.v}</div>
              </>
            )}
            {s.name && <div style={{ position: 'absolute', left: left + w / 2 - 40, top: y + h + 8, width: 80, textAlign: 'center', color: s.color, fontSize: 48, fontWeight: 900 }}>{s.name}</div>}
          </div>
        );
      })}
    </div>
  );
};

/** White cut lines across a bar at the given x positions, each appearing at its own frame. */
export const Cuts: React.FC<{ xs: number[]; t0: number; t1: number; y?: number; h?: number }> = ({ xs, t0, t1, y = 560, h = 90 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {xs.map((x, i) => {
        const o = ease(f, t0 + ((t1 - t0) * i) / Math.max(1, xs.length), 8);
        return o > 0 ? <div key={i} style={{ position: 'absolute', left: x - 3, top: y - 6, width: 6, height: h + 12, background: '#fff', borderRadius: 3, opacity: o, boxShadow: '0 0 0 1.5px rgba(51,51,51,0.35)' }} /> : null;
      })}
    </>
  );
};

export type Item = { v: string; t: number; grey?: number; strike?: number; green?: number; ring?: number };
/** A row of boxed numbers. */
export const Items: React.FC<{ x: number; y: number; pitch?: number; size?: number; items: Item[] }> = ({ x, y, pitch = 112, size = 52, items }) => {
  const f = useCurrentFrame();
  return (
    <>
      {items.map((it, i) => {
        const o = ease(f, it.t, 8);
        if (o <= 0) return null;
        const g = ease(f, it.grey ?? NEVER, 10);
        const s = ease(f, it.strike ?? NEVER, 10);
        const gr = ease(f, it.green ?? NEVER, 10);
        const r = ease(f, it.ring ?? NEVER, 10);
        const col = s > 0 ? C.red : gr > 0 ? C.green : C.ink;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * pitch, top: y, width: pitch - 12, height: 74, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 16, background: gr > 0 ? 'rgba(33,196,93,0.14)' : '#fff', border: `4px solid ${s > 0 ? C.red : gr > 0 || r > 0 ? C.green : C.line}`, boxShadow: r > 0 ? `0 0 0 ${6 * r}px rgba(33,196,93,0.35)` : undefined, color: col, fontSize: size, fontWeight: 900, opacity: o * (1 - 0.65 * g), transform: `translateY(${(1 - o) * 12}px)` }}>
            {it.v}
            {s > 0 && <div style={{ position: 'absolute', left: 8, right: 8, top: 35, height: 6, borderRadius: 3, background: C.red, transform: `scaleX(${s})` }} />}
          </div>
        );
      })}
    </>
  );
};

export const STARTS = [1, 2, 4, 5, 10, 20, 25, 50, 100];
export const COUNTS = [4, 1, 5, 0, 1, 0, 0, 0, 0];
/** Running table of solution 1 (right side, x 1240-1800). `t0` = start column, `ct[i]` = when row i's count appears. */
export const RunTable: React.FC<{ t0: number; stagger?: number; rt?: number[]; ct?: Record<number, number>; hi?: [number, number]; out?: number }> = ({ t0, stagger = 4, rt, ct = {}, hi, out = NEVER }) => {
  const f = useCurrentFrame();
  const fo = 1 - ease(f, out, 14);
  const hdr = ease(f, t0, 10) * fo;
  return (
    <>
      <div style={{ position: 'absolute', left: 1210, top: 104, width: 620, textAlign: 'center', whiteSpace: 'nowrap', fontSize: 48, fontWeight: 900, color: C.violet, opacity: hdr }}>a → how many</div>
      {STARTS.map((a, i) => {
        const o = ease(f, rt ? rt[i] : t0 + 6 + i * stagger, 8) * fo;
        const c = ease(f, ct[i] ?? NEVER, 8);
        const glow = hi && hi[0] === i ? Math.sin(Math.min(1, Math.max(0, (f - hi[1]) / 45)) * Math.PI) : 0;
        return (
          <div key={a} style={{ position: 'absolute', left: 1240, top: 170 + 72 * i, width: 560, height: 64, borderRadius: 12, background: glow > 0 ? `rgba(245,165,36,${0.12 + 0.3 * glow})` : i % 2 ? '#fff' : '#f0f2f8', opacity: o, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 800 }}>
            <span style={{ width: 250, textAlign: 'center', color: CA }}>a = {a}</span>
            <span style={{ width: 60, textAlign: 'center', color: C.muted }}>→</span>
            <span style={{ width: 250, textAlign: 'center', color: CB, fontWeight: 900, opacity: c, transform: `scale(${0.8 + 0.2 * c})` }}>{COUNTS[i]}</span>
          </div>
        );
      })}
    </>
  );
};
void range;

/** Tex (width `w`, left-aligned at x) with a red strike line through it from frame `strike`. */
export const StrikeTex: React.FC<{ x: number; y: number; w: number; start: number; strike: number; tex: string; size?: number; color?: string }> = ({ x, y, w, start, strike, tex, size = 64, color = C.red }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const s = ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
      <div style={{ position: 'absolute', left: -8, top: size * 0.78, width: w + 16, height: 7, borderRadius: 4, background: C.red, transform: `scaleX(${s})`, transformOrigin: 'left' }} />
    </div>
  );
};

/** Pieces on one baseline (KaTeX strings), each fading in at its own frame; `end` fades the whole row. */
export const Pieces: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; gap?: number; end?: number }> = ({ x, y, parts, size = 64, color = C.ink, gap = 16, end }) => {
  const f = useCurrentFrame();
  const fo = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (f < parts[0][1] || fo <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, alignItems: 'center', whiteSpace: 'nowrap', opacity: fo }}>
      {parts.map(([t, s], i) => {
        const o = ease(f, s, 8);
        return <span key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 12}px)`, display: 'inline-block' }}><Tex tex={t} size={size} color={color} /></span>;
      })}
    </div>
  );
};
