import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import type { Scene } from '../../lib/Explainer';
import WORDS from './words.json';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-three-shares-of-one-half';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const ON = -30; // "already there at frame 0"
export const GR = C.primary; // a
export const PU = C.violet; // b
export const AM = C.amber; // c
export const RED = C.red;
export const OK = C.green;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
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
  <Ab x={x} y={y} start={start} end={end} align={align} style={style}>
    <Tex tex={tex} size={size} color={color} />
  </Ab>
);

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'center'; weight?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, align = 'left', weight = 800, style, children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2, ...style }}>{children}</Ab>
);

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, align = 'left', children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>{children}</Ab>
);

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, bg = '#fff', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '12px 30px', fontSize: 48, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)`, ...style }}>{children}</div>
  );
};

/** Red strike over a box of the given size at (x, y), drawn from frame `start`. */
export const Cross: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; slash?: boolean }> = ({ x, y, start, end, size = 56, slash }) => {
  const f = useCurrentFrame();
  const p = win(f, start, end);
  if (p <= 0) return null;
  return (
    <Svg>
      <g stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={p}>
        {!slash && <line x1={x - size / 2} y1={y - size / 2} x2={x + size / 2} y2={y + size / 2} />}
        <line x1={x + size / 2} y1={y - size / 2} x2={x - size / 2} y2={y + size / 2} />
      </g>
    </Svg>
  );
};

/** Answer choices A-E (10, 36, 45, 46, 60). show(i) = fade-in frame; glow(i) = [from, to] violet window; mark(i) = [frame, colour] border. */
export const CH = ['10', '36', '45', '46', '60'];
export const Choices: React.FC<{ x: number; y: number; size?: number; show: (i: number) => number; glow?: (i: number) => [number, number]; mark?: (i: number) => [number, string] | null }> = ({ x, y, size = 52, show, glow = () => [NEVER, NEVER], mark = () => null }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap' }}>
      {CH.map((c, i) => {
        const o = ease(f, show(i), 12);
        const g = win(f, glow(i)[0], glow(i)[1]);
        const m = mark(i);
        const mc = m && f >= m[0] ? m[1] : null;
        return (
          <div key={i} style={{ opacity: o, transform: `scale(${1 + 0.06 * g})`, background: mc ? `${mc}22` : '#fff', border: `5px solid ${mc ?? (g > 0.3 ? PU : C.line)}`, borderRadius: 20, padding: '4px 26px', display: 'flex', alignItems: 'center', gap: 14, fontSize: size, fontWeight: 900, color: mc ?? C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: mc ?? (g > 0.3 ? PU : C.muted) }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Underline-sweep highlight for words in the question. */
export const Under: React.FC<{ on: number; block?: boolean; children: React.ReactNode }> = ({ on, block, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ display: block ? 'inline-block' : undefined, backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 900 : 700 }}>{children}</span>;
};

/** The four numbers on screen tabs: "a = 3" ... */
export const TABS = [3, 4, 5, 6];
export const TabStrip: React.FC<{ x: number; y: number; active: [number, number][]; start?: number }> = ({ x, y, active, start = ON }) => {
  const f = useCurrentFrame();
  const cur = active.reduce((k, [t, i]) => (f >= t ? i : k), -1);
  const o = win(f, start);
  return (
    <div style={{ opacity: o }}>
      {TABS.map((a, i) => {
        const on = cur === i;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * 205, top: y, width: 190, height: 66, boxSizing: 'border-box', borderRadius: 18, background: on ? GR : '#fff', color: on ? '#fff' : C.ink, border: `5px solid ${on ? GR : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <i style={{ marginRight: 10 }}>a</i> = {a}
          </div>
        );
      })}
    </div>
  );
};
/** Running count of sorted triples per a, one pill each, down the right-hand side. */
export const Tally: React.FC<{ items: [number, number, number][]; end?: number }> = ({ items, end }) => (
  <>
    {items.map(([a, n, t], k) => (
      <Chip key={a} x={1420} y={126 + k * 91} start={t} end={end} color={OK} solid size={48}>a = {a}: {n} sorted</Chip>
    ))}
  </>
);

/** Horizontal table: header b values, "left" fractions, c values. col frames in the arrays. */
export type Col = { b: string; left?: string; c?: string; bad?: boolean; tb?: number; tl?: number; tc?: number };
export const TableH: React.FC<{ y: number; cols: Col[]; x0?: number; dx?: number; active?: number; lblX?: number }> = ({ y, cols, x0 = 300, dx = 125, lblX = 100 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {([['b', 12], ['left', 87], ['c', 246]] as [string, number][]).map(([l, dy]) => (
        <Lbl key={l} x={lblX} y={y + dy + (l === 'left' ? 28 : 0)} start={ON} size={48} color={C.muted}>{l === 'left' ? 'left' : <i>{l}</i>}</Lbl>
      ))}
      {cols.map((c, i) => {
        const x = x0 + i * dx;
        return (
          <div key={i}>
            <TexAt x={x} y={y} start={c.tb ?? ON} tex={c.b} size={56} align="center" />
            {c.left && <TexAt x={x} y={y + 87} start={c.tl ?? ON} tex={c.left} size={52} align="center" color={c.bad ? RED : C.ink} />
            }
            {c.c && <TexAt x={x} y={y + 234} start={c.tc ?? ON} tex={c.c} size={56} align="center" color={c.bad ? RED : OK} />}
            {c.bad && c.tc !== undefined && f >= c.tc && <Svg><line x1={x - 66} y1={y + 298} x2={x + 66} y2={y + 250} stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={ease(f, c.tc, 8)} /></Svg>}
          </div>
        );
      })}
    </>
  );
};

/** Calc line shown for one line of narration then swapped. */
export const Calc: React.FC<{ y: number; x?: number; items: { t: number; e?: number; tex: string; color?: string }[]; size?: number }> = ({ y, x = 100, items, size = 52 }) => (
  <>
    {items.map((it, i) => <TexAt key={i} x={x} y={y} start={it.t} end={it.e} tex={it.tex} size={size} color={it.color} />)}
  </>
);

// ------------------------------------------------------------------ spoken-word timing (words.json)
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = Object.entries(WORDS).find(([k]) => k === `${s.id}:${i}`)?.[1];
  if (!raw) throw new Error(`no words for ${s.id}:${i}`);
  return raw.flatMap(([w, fr]) => {
    if (typeof w !== 'string' || typeof fr !== 'number') throw new Error(`bad words entry in ${s.id}:${i}`);
    return w.split('-').map((q): [string, number] => [q, fr]);
  });
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (skip = which word of the phrase, nth = which occurrence). Throws when it is not there. */
export const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

/** Parts of one equation on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
export const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; align?: 'left' | 'center'; color?: string; end?: number }> = ({ x, y, parts, size = 56, align = 'left', color = C.ink, end }) => {
  const f = useCurrentFrame();
  const o = win(f, parts[0][1], end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${align === 'center' ? '-50%' : '0'})`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', opacity: end === undefined ? 1 : o }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={/^(=|<|\+|\\times)/.test(t) ? `{}${t}` : t} size={size} color={color} />
        </span>
      ))}
    </div>
  );
};

// ------------------------------------------------------------------ the share bar: a piece 1/n is exactly U/n px wide
export type Piece = { n: number; col: string; t?: number; lab?: string | false };
export const Bar: React.FC<{ x: number; y: number; U: number; tot: number; pieces: Piece[]; h?: number; start?: number; end?: number; labSize?: number; over?: boolean }> = ({ x, y, U, tot, pieces, h = 90, start = ON, end, labSize = 48, over }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const W = U / tot;
  const sum = pieces.reduce((a, p) => a + U / p.n, 0);
  if (!over && sum > W + 0.5) throw new Error(`bar pieces ${sum} px do not fit ${W} px`);
  let acc = 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: h, opacity: o }}>
      <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', border: `5px solid ${C.ink}`, borderRadius: 14, background: '#fff' }} />
      {pieces.map((p, i) => {
        const w = U / p.n, l = acc;
        acc += w;
        const po = ease(f, p.t ?? ON, 10);
        if (po <= 0) return null;
        const lab = p.lab === undefined ? String.raw`\dfrac{1}{${p.n}}` : p.lab;
        return (
          <div key={i} style={{ opacity: po }}>
            <div style={{ position: 'absolute', left: l, top: 0, width: w, height: h, boxSizing: 'border-box', background: `${p.col}73`, border: `5px solid ${p.col}`, borderRadius: 14 }} />
            {lab !== false && <div style={{ position: 'absolute', left: l + w / 2, top: h + 14, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}><Tex tex={lab} size={labSize} color={p.col} /></div>}
          </div>
        );
      })}
    </div>
  );
};
/** The bar of the latest triple whose frame has come: seq = [from-frame, [a, b, c]][]. */
export const BarSeq: React.FC<{ x: number; y: number; U: number; tot: number; seq: [number, number[]][]; end?: number; h?: number; noLab?: number }> = ({ x, y, U, tot, seq, end, h, noLab = 0 }) => {
  const f = useCurrentFrame();
  const cur = seq.reduce<[number, number[]] | null>((k, q) => (f >= q[0] ? q : k), null);
  if (!cur) return null;
  const cols = [GR, PU, AM, OK];
  return <Bar key={cur[0]} x={x} y={y} U={U} tot={tot} h={h} start={cur[0]} end={end} pieces={cur[1].map((n, i) => ({ n, col: cols[i], t: cur[0], lab: U / n < noLab ? false : undefined }))} />;
};

/** A triple "(a, b, c)", each number in its own colour (default ink; `sum` = the colour of its position in the bar). */
export const Tri: React.FC<{ t: number[]; cols?: string[]; sum?: boolean }> = ({ t, cols, sum }) => {
  const cs = cols ?? (sum ? [GR, PU, AM] : t.map(() => C.ink));
  return (
    <span>
      (
      {t.map((n, i) => <span key={i} style={{ color: cs[i] }}>{n}{i < t.length - 1 ? <span style={{ color: C.ink }}>,{'\u00a0'}</span> : null}</span>)}
      )
    </span>
  );
};
