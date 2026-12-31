import { Audio, interpolateColors, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { type P2, PAINT } from './geo';
import WORDS from './words.json';

export const SLUG = '2026-12-31-count-something-easier';
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md

// Purple = the hard thing (what we want), green = the easy thing (what we count). Red / blue = teams or paint.
export const PUR = '#7b61ff';
export const PUR_T = '#e6e1ff';
export const GRN = '#0cc281';
export const GRN_T = '#d0f2e5';
export const DKG = '#0a9f6a'; // green text
export const RED = C.red;
export const BLU = '#3b82f6';
export const GREY = '#94a3b8';
export const LOST = '#cfd5df';
export const DARK = '#334155';

export const Chime: React.FC<{ at: number; v?: number }> = ({ at, v = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={staticFile(`${SLUG}/sfx/fs-541985.mp3`)} volume={v} />
  </Sequence>
);

// ---------- timing ----------
/** w(line, phrase, skip) = scene frame at which word `skip` of the phrase is spoken. A phrase not found THROWS. */
export const wordsOf = (s: Scene) => (i: number, phrase: string, skip = 0) => {
  const raw = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  if (!raw) throw new Error(`no words for ${s.id}:${i}`);
  const ws = raw.flatMap(([t, f]) => t.split('-').map((p): [string, number] => [p, f]));
  const t = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + t.length <= ws.length; k++) if (t.every((x, j) => ws[k + j][0] === x)) return s.lines[i].from + ws[k + skip][1];
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Opacity: in at a, out at b. */
export const vis = (f: number, a: number, b?: number, d = 8) => ease(f, a, d) * (b === undefined ? 1 : 1 - ease(f, b, d));
/** 0 → 1 → 0 bump of d frames from t. */
export const bump = (f: number, t: number, d = 24) => (f <= t || f >= t + d ? 0 : Math.sin((Math.PI * (f - t)) / d));
export const lerp = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const mix = (p: number, a: string, b: string) => interpolateColors(p, [0, 1], [a, b]);
export const path = (pts: P2[], close = true) => `M ${pts.map((p) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`).join(' L ')}${close ? ' Z' : ''}`;

// ---------- text ----------
export const T: React.FC<{ x: number; y: number; s?: number; o?: number; col?: string; c?: boolean; w?: number; k?: 'chip' | 'solid' | 'dash'; children: React.ReactNode }> = ({ x, y, s = 52, o = 1, col = C.ink, c, w, k, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)`, fontSize: s, fontWeight: 900, lineHeight: 1.25, textAlign: c ? 'center' : 'left', whiteSpace: w ? 'normal' : 'nowrap', color: k === 'solid' ? '#fff' : col, ...(k && { background: k === 'solid' ? col : '#fff', border: `5px ${k === 'dash' ? 'dashed' : 'solid'} ${col}`, borderRadius: 20, padding: '4px 24px' }) }}>{children}</div>
  );
/** Arrow for running text (Nunito has no → glyph). */
export const To: React.FC = () => (
  <svg viewBox="0 0 60 40" style={{ width: '0.95em', height: '0.63em', margin: '0 0.12em', verticalAlign: '-0.02em' }}><path d="M4 20 H54 M38 5 L54 20 L38 35" fill="none" stroke="currentColor" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const OP = /^(=|-|\+|\\times|\\div)/; // a part that starts with an operator needs an empty term before it
type Part = [string | React.ReactElement, number, string?];
/** A row of maths, part by part: [tex or element, frame it appears, colour]. Parts keep their place before they show. */
export const Eq: React.FC<{ x: number; y: number; s?: number; c?: boolean; out?: number; col?: string; ps: Part[] }> = ({ x, y, s = 60, c, out, col = C.ink, ps }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 8);
  return o <= 0 || ps.every((p) => f < p[1]) ? null : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: o, transform: c ? 'translateX(-50%)' : undefined, fontSize: s, fontWeight: 900, lineHeight: 1.2 }}>
      {ps.map(([t, at, k], i) => <span key={i} style={{ opacity: ease(f, at, 8), color: k ?? col, marginLeft: i === 0 || (typeof t === 'string' && OP.test(t)) ? 0 : s * 0.27 }}>{typeof t === 'string' ? <Tex tex={i > 0 && OP.test(t) ? `{}${t}` : t} size={s} /> : t}</span>)}
    </div>
  );
};
export const Card: React.FC<{ x?: number; y?: number; w?: number; h?: number; s?: number; o?: number; bar?: string; pad?: string; children?: React.ReactNode }> = ({ x = 100, y = 130, w = 1720, h, s = 50, o = 1, bar, pad = '18px 36px', children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o, background: C.card, borderRadius: 26, border: bar ? `6px solid ${bar}` : undefined, padding: pad, fontSize: s, fontWeight: 800, lineHeight: 1.28, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{children}</div>
  );
/** Highlighter sweep. */
export const Hi: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => (
  <span style={{ backgroundImage: 'linear-gradient(#ffe08a, #ffe08a)', backgroundSize: `${ease(useCurrentFrame(), at, 16) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>
);
/** Text that a red line strikes at `at`. */
export const Strike: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => (
  <span style={{ position: 'relative', display: 'inline-block' }}>
    {children}
    <span style={{ position: 'absolute', left: -8, top: '48%', height: 10, borderRadius: 5, background: RED, width: `calc(${ease(useCurrentFrame(), at, 12) * 100}% + ${useCurrentFrame() > at ? 16 : 0}px)` }} />
  </span>
);

// ---------- answer choices ----------
export type Ch = { n: string; start?: number; right?: number; dim?: number; red?: number };
const Choice: React.FC<{ i: number; c: Ch; s: number }> = ({ i, c, s }) => {
  const f = useCurrentFrame();
  const on = (t?: number) => t !== undefined && f >= t + 4;
  const st = on(c.right) ? [C.green, '#fff', C.green] : on(c.dim) ? ['#e3e6ec', '#7d8493', '#e3e6ec'] : on(c.red) ? ['#fde8e8', RED, RED] : [C.card, C.ink, C.card];
  return (
    <div style={{ opacity: ease(f, c.start ?? -20, 10), display: 'inline-flex', alignItems: 'center', gap: 12, background: st[0], color: st[1], border: `5px solid ${st[2]}`, borderRadius: 18, padding: '0 20px', fontSize: s, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${c.right === undefined ? 1 : 1 + 0.12 * bump(f, c.right, 20)})` }}>
      <span style={{ opacity: 0.65, fontSize: s * 0.7 }}>{'ABCDE'[i]}</span>{c.n}
    </div>
  );
};
/** Choices in a row, or in a column with `pitch`. */
export const Chs: React.FC<{ x: number; y: number; items: Ch[]; s?: number; pitch?: number; o?: number; gap?: number }> = ({ x, y, items, s = 52, pitch, o = 1, gap = 14 }) =>
  o <= 0 ? null : pitch ? (
    <>{items.map((c, i) => <div key={i} style={{ position: 'absolute', left: x, top: y + i * pitch, opacity: o }}><Choice i={i} c={c} s={s} /></div>)}</>
  ) : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o, whiteSpace: 'nowrap' }}>{items.map((c, i) => <Choice key={i} i={i} c={c} s={s} />)}</div>
  );
/** One big choice chip (the checks). */
export const Big: React.FC<{ x: number; y: number; i: number; n: string; o: number }> = ({ x, y, i, n, o }) =>
  o <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, opacity: o }}><Choice i={i} c={{ n, red: -99 }} s={72} /></div>;

// ---------- svg ----------
export const Svg = Stage;
export const Lb: React.FC<{ x: number; y: number; s?: number; col?: string; o?: number; children: React.ReactNode }> = ({ x, y, s = 52, col = C.ink, o = 1, children }) =>
  o <= 0 ? null : <text x={x} y={y} fontWeight={900} fontSize={s} fill={col} opacity={o} textAnchor="middle" dominantBaseline="central">{children}</text>;
export const Ln: React.FC<{ a: P2; b: P2; p?: number; col?: string; w?: number; o?: number; dash?: string }> = ({ a, b, p = 1, col = PUR, w = 8, o = 1, dash }) => {
  if (p <= 0 || o <= 0) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={col} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
export const Dot: React.FC<{ p: P2; r?: number; col?: string; o?: number; ring?: string }> = ({ p, r = 18, col = GRN, o = 1, ring = '#fff' }) =>
  o <= 0 || r <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={col} stroke={ring} strokeWidth={4} opacity={o} />;
export const Ar: React.FC<{ a: P2; b: P2; p?: number; col?: string; w?: number; o?: number }> = ({ a, b, p = 1, col = C.muted, w = 8, o = 1 }) => {
  if (p <= 0.12 || o <= 0) return null;
  const n = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const e = lerp(a, b, p);
  const h = (d: number): P2 => [e[0] - 24 * Math.cos(n + d), e[1] - 24 * Math.sin(n + d)];
  return <path d={`${path([a, e], false)} ${path([h(0.55), e, h(-0.55)], false)}`} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};
export const X: React.FC<{ p: P2; r?: number; o: number; ok?: boolean }> = ({ p, r = 30, o, ok }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${(r / 27) * (0.6 + 0.4 * o)})`} opacity={o}>
      <circle r={27} fill={ok ? C.green : RED} stroke="#fff" strokeWidth={3} />
      <path d={ok ? 'M-12 1 L-3 10 L13 -8' : 'M-10 -10 L10 10 M10 -10 L-10 10'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
/** Count badge "×n" that pops at t. */
export const Stamp: React.FC<{ p: P2; n: number; t: number; r?: number; col?: string }> = ({ p, n, t, r = 30, col = DKG }) => {
  const f = useCurrentFrame();
  return f < t ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${pop(f, t)})`}>
      <circle r={r} fill={col} stroke="#fff" strokeWidth={4} />
      <text fontSize={r * 1.08} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">×{n}</text>
    </g>
  );
};
export const Crown: React.FC<{ p: P2; s?: number; o?: number }> = ({ p, s = 1, o = 1 }) =>
  o <= 0 ? null : <path transform={`translate(${p[0]} ${p[1]}) scale(${s})`} d="M-26 12 L-30 -18 L-13 -4 L0 -26 L13 -4 L30 -18 L26 12 Z" fill="#f59e0b" stroke="#fff" strokeWidth={4} strokeLinejoin="round" opacity={o} />;

/** The match line: a → b drawn at `go`, then a pulse b → a at `back`; badge "1 ↔ 1" at `badge`; `fail` = the pulse back breaks half way. */
export const Match: React.FC<{ a: P2; b: P2; go: number; back?: number; badge?: number; fail?: number; o?: number }> = ({ a, b, go, back, badge, fail, o = 1 }) => {
  const f = useCurrentFrame();
  const m = lerp(a, b, 0.5);
  const q = back === undefined ? 0 : ease(f, back, 22) * (fail === undefined ? 1 : 0.42);
  const two = back !== undefined && fail === undefined ? ease(f, back + 18, 6) : 0;
  return o <= 0 ? null : (
    <g opacity={o}>
      <Ar a={a} b={b} p={ease(f, go, 16)} col={C.ink} w={7} />
      {two > 0 && <Ar a={b} b={a} col={C.ink} w={7} o={two} />}
      {back !== undefined && f >= back && (fail !== undefined || q < 1) && <circle cx={lerp(b, a, q)[0]} cy={lerp(b, a, q)[1]} r={15} fill={fail === undefined ? '#f59e0b' : RED} stroke="#fff" strokeWidth={4} />}
      {fail !== undefined && <X p={lerp(b, a, 0.42)} r={34} o={ease(f, fail, 8)} />}
      {badge !== undefined && f >= badge && (
        <g transform={`translate(${m[0]} ${m[1]}) scale(${pop(f, badge)})`}>
          <rect x={-82} y={-36} width={164} height={72} rx={36} fill={DARK} stroke="#fff" strokeWidth={5} />
          <text x={-54} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">1</text>
          <text x={54} fontSize={48} fontWeight={900} fill="#fff" textAnchor="middle" dominantBaseline="central">1</text>
          <path d="M-28 1 H28 M-18 -9 L-28 1 L-18 11 M18 -9 L28 1 L18 11" fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

// ---------- kids ----------
const SKIN = ['#f7d3b0', '#c98e62', '#f1c39a', '#8d5a3b', '#f7d3b0', '#dca67b'];
const HAIR: [string, string][] = [
  ['#4a3428', 'M-47 -8 Q-44 -52 0 -52 Q44 -52 47 -8 Q20 -30 -47 -8 Z'],
  ['#1f2937', 'M-48 12 Q-60 -52 0 -54 Q60 -52 48 12 Q38 -22 0 -26 Q-38 -22 -48 12 Z'],
  ['#d97706', 'M-47 -4 Q-54 -50 -10 -56 Q42 -60 47 -8 Q32 -34 0 -30 Q-30 -28 -47 -4 Z'],
  ['#111827', 'M-46 -14 A18 18 0 0 1 -38 -44 A20 20 0 0 1 -10 -56 A20 20 0 0 1 22 -54 A18 18 0 0 1 44 -34 A16 16 0 0 1 46 -12 Q0 -36 -46 -14 Z'],
  ['#b45309', 'M-46 -10 Q-40 -50 0 -50 Q40 -50 46 -10 Q0 -34 -46 -10 Z M-42 -40 a13 13 0 1 1 -16 -12 Z M42 -40 a13 13 0 1 0 16 -12 Z'],
  ['#6b4f3a', 'M-47 -4 Q-50 -52 6 -52 Q50 -48 47 -4 Q34 -14 22 -34 Q-6 -14 -47 -4 Z'],
];
/** Kid i (always the same face); `ring` = the team colour. */
export const Kid: React.FC<{ i: number; p: P2; r?: number; ring?: string; o?: number; bench?: boolean }> = ({ i, p, r = 56, ring = GREY, o = 1, bench }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${r / 60})`} opacity={o}>
      <circle r={60} fill="#fff" stroke={ring} strokeWidth={11} strokeDasharray={bench ? '16 13' : undefined} />
      <circle r={46} fill={SKIN[i]} />
      <path d={HAIR[i][1]} fill={HAIR[i][0]} />
      <circle cx={-16} cy={2} r={5} fill="#222" /><circle cx={16} cy={2} r={5} fill="#222" />
      <path d="M-15 18 Q0 32 15 18" fill="none" stroke="#222" strokeWidth={5} strokeLinecap="round" />
    </g>
  );
/** A team box with its kids. `name` shows the colour name. */
export const Team: React.FC<{ x: number; y: number; w?: number; h?: number; kids: number[]; col: string; r?: number; o?: number; name?: string; dash?: boolean }> = ({ x, y, w = 330, h = 150, kids, col, r = 50, o = 1, name, dash }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x} y={y} width={w} height={h} rx={28} fill={col} fillOpacity={0.13} stroke={col} strokeWidth={6} strokeDasharray={dash ? '16 13' : undefined} />
      {kids.map((k, j) => <Kid key={k} i={k} r={r} ring={col} p={[x + w / 2 + (j - (kids.length - 1) / 2) * r * 2.5, y + h / 2]} />)}
      {name && <Lb x={x + w / 2} y={y - 34} s={48} col={col}>{name}</Lb>}
    </g>
  );

// ---------- painted square ----------
/** Square k of PAINT, centre p, half side h, turned by `deg`. */
export const Painted: React.FC<{ k: number; p: P2; h?: number; deg?: number; o?: number }> = ({ k, p, h = 60, deg = 0, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${deg})`} opacity={o}>
      <rect x={-h} y={-h} width={2 * h} height={2 * h} fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      {PAINT[k].c.map((c, i) => <circle key={i} cx={[-h, h, h, -h][i]} cy={[-h, -h, h, h][i]} r={h * 0.36} fill={c ? RED : BLU} stroke="#fff" strokeWidth={4} />)}
    </g>
  );
