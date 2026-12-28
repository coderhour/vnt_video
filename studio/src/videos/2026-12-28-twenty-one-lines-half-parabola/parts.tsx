import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { type Scene } from '../../lib/Explainer';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-twenty-one-lines-half-parabola';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const ON = -30; // "already there at frame 0"
export const GR = C.primary; // curve
export const PU = C.violet; // line
export const RD = C.red; // traps
export const OK = C.green; // window / answer
export const BL = C.blue;
export const OR = C.amber;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const pulse = (f: number, t: number, amp = 0.07) => 1 + amp * Math.sin(Math.min(1, Math.max(0, (f - t) / 22)) * Math.PI);
export const lerp = (f: number, a: number, b: number, t: number, dur = 18) => a + (b - a) * ease(f, t, dur);
export const tc = (col: string, tex: string) => String.raw`\textcolor{${col}}{${tex}}`;
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** Absolutely positioned fade-in (and optional fade-out) box. `align=center` centres on x. */
export const Ab: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translate(${align === 'center' ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};
export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; align?: 'left' | 'center'; style?: React.CSSProperties }> = ({ x, y, start, end, tex, size = 56, color = C.ink, align = 'left', style }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={style}><Tex tex={tex} size={size} color={color} /></Ab>
);
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, align = 'left', weight = 800, children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2 }}>{children}</Ab>
);
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, align = 'left', children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</Ab>
);
export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '12px 30px', fontSize: 44, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...style }}>{children}</div>
  );
};
/** Highlight sweep behind its children from frame `on`. */
export const Hl: React.FC<{ on: number; color?: string; children: React.ReactNode }> = ({ on, color = C.primarySoft, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${color}, ${color})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};


// ---------- spoken-word timing (words.json) ----------
type Pairs = [string, number][];
const isPairs = (x: unknown): x is Pairs => Array.isArray(x) && x.every((p) => Array.isArray(p) && typeof p[0] === 'string' && typeof p[1] === 'number');
const WJ: Record<string, unknown> = WORDS;
const WS = (s: Scene, i: number): Pairs => {
  const a = WJ[`${s.id}:${i}`];
  if (!isPairs(a)) throw new Error(`no words for ${s.id}:${i}`);
  return a.flatMap(([w, f]): Pairs => w.split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene frame of word `skip` of the nth match of `phrase` in line i. Throws when the phrase isn't spoken there. */
export const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i), t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** Piecewise-linear value over frames: pts = [[frame, value], …] (frames ascending), clamped at both ends. */
export const ramp = (f: number, pts: [number, number][]) => interpolate(f, pts.map((p) => p[0]), pts.map((p) => p[1]), { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

export const CH = ['9', '10', '11', '20', '21'];
/** Choice chips A-E wrapping in `w`. show(i) = fade-in frame; mark(i) = [frame, colour] border. */
export const Choices: React.FC<{ x: number; y: number; w?: number; show: (i: number) => number; end?: number; mark?: (i: number) => [number, string] | null }> = ({ x, y, w = 890, show, end, mark = () => null }) => {
  const f = useCurrentFrame();
  const fade = end === undefined ? 1 : 1 - ease(f, end, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, whiteSpace: 'nowrap', opacity: fade }}>
      {CH.map((c, i) => {
        const m = mark(i);
        const mc = m && f >= m[0] ? m[1] : null;
        return (
          <div key={i} style={{ opacity: ease(f, show(i), 12), background: '#fff', border: `5px solid ${mc ?? C.line}`, borderRadius: 20, padding: '8px 20px', display: 'flex', alignItems: 'center', gap: 12, fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: mc ?? C.muted }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
          </div>
        );
      })}
    </div>
  );
};

export type TileLook = { bg?: string; bd?: string; fg?: string; scale?: number; strike?: boolean };
/** The 21 integer tiles −10…10 in three rows of seven. `look(k, f)` = colours at frame f. */
export const Tiles: React.FC<{ x: number; y: number; per?: number; tw?: number; th?: number; gap?: number; size?: number; show: number; look?: (k: number, f: number) => TileLook }> = ({ x, y, per = 7, tw = 118, th = 72, gap = 6, size = 48, show, look = (): TileLook => ({}) }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: per * (tw + gap), display: 'flex', flexWrap: 'wrap', gap, opacity: o }}>
      {Array.from({ length: 21 }, (_, i) => {
        const k = i - 10, l = look(k, f);
        return (
          <div key={k} style={{ width: tw, height: th, boxSizing: 'border-box', borderRadius: 16, background: l.bg ?? '#fff', border: `4px solid ${l.bd ?? C.line}`, color: l.fg ?? C.muted, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${l.scale ?? 1})`, textDecoration: l.strike ? 'line-through' : 'none', textDecorationThickness: 6 }}>
            {k < 0 ? `−${-k}` : k}
          </div>
        );
      })}
    </div>
  );
};

export type BinItem = { bin: 0 | 1 | 2; text: string; at: number; color: string; cross?: number };
/** Three bins none / one / two (right panel, y..y+150); each item is a text chip dropped in at its frame. */
export const Bins: React.FC<{ y: number; from: number; items: BinItem[]; x0?: number; w?: number; h?: number }> = ({ y, from, items, x0 = 1000, w = 270, h = 150 }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12);
  if (o <= 0) return null;
  const names = ['none', 'one', 'two'];
  return (
    <>
      {names.map((n, b) => (
        <div key={n} style={{ position: 'absolute', left: x0 + (w + 30) * b, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px solid ${C.line}`, background: '#fff', borderRadius: 24, opacity: o, fontSize: 48, fontWeight: 900, color: C.muted, textAlign: 'center', paddingTop: 4 }}>
          {n}
          {items.filter((it) => it.bin === b).map((it) => {
            const p = ease(f, it.at, 12), x = it.cross !== undefined && f >= it.cross;
            return <div key={it.text} style={{ opacity: p, transform: `translateY(${(1 - p) * -30}px)`, fontSize: 52, fontWeight: 900, color: x ? RD : it.color, textDecoration: x ? 'line-through' : 'none', textDecorationThickness: 6, whiteSpace: 'nowrap' }}>{it.text}</div>;
          })}
        </div>
      ))}
    </>
  );
};

/** Empty groups at a part's edges keep KaTeX's spacing round = + - when an equation is split. */
const edge = (t: string, i: number) => `${i ? '{}' : ''}${t}${/[=:]$/.test(t) ? '{}' : ''}`;
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
export const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; color?: string; end?: number }> = ({ x, y, parts, size = 56, color = C.ink, end = NEVER }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 3, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}><Tex tex={edge(t, i)} size={size} color={color} /></span>)}
    </div>
  );
};
