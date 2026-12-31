import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import G from './graphs.json';
import WORDS from './words.json';

export const SLUG = '2026-12-31-states-first-steps';
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md

// One colour per letter: p, w purple; x blue; y amber; z pink. Ends: goal green, other end red.
export const PUR = '#7b61ff';
export const BLU = '#3b82f6';
export const AMB = '#e98b00';
export const PNK = '#ec4899';
export const RED = C.red;
export const OK = C.green;
export const OK_D = '#15803d'; // green text
export const GREY = '#aeb4c2';
export const LC: Record<string, string> = { p: PUR, w: PUR, x: BLU, y: AMB, z: PNK };
/** TeX with every state letter in its colour: tx('x=\\dfrac23 y') */
export const tx = (s: string) => s.replace(/\\[a-zA-Z]+|[pwxyz]/g, (m) => (LC[m] ? `\\textcolor{${LC[m]}}{${m}}` : m));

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

// ---------- text ----------
type Kind = 'chip' | 'solid' | 'dash';
export const T: React.FC<{ x: number; y: number; s?: number; o?: number; col?: string; c?: boolean; w?: number; k?: Kind; rot?: number; children: React.ReactNode }> = ({ x, y, s = 52, o = 1, col = C.ink, c, w, k, rot = 0, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px) rotate(${rot}deg)`, fontSize: s, fontWeight: 900, lineHeight: 1.25, whiteSpace: w ? 'normal' : 'nowrap', color: k === 'solid' ? '#fff' : col, ...(k && { background: k === 'solid' ? col : '#fff', border: `5px ${k === 'dash' ? 'dashed' : 'solid'} ${col}`, borderRadius: 20, padding: '4px 24px' }) }}>{children}</div>
  );
/** Stacked fraction inside running text. */
export const Fr: React.FC<{ n: React.ReactNode; d: React.ReactNode }> = ({ n, d }) => (
  <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', verticalAlign: 'middle', lineHeight: 1, fontSize: '0.86em', margin: '0 0.12em' }}>
    <span style={{ padding: '0 0.1em' }}>{n}</span>
    <span style={{ borderTop: '0.08em solid currentColor', padding: '0.03em 0.1em 0', alignSelf: 'stretch', textAlign: 'center' }}>{d}</span>
  </span>
);
/** A row of maths (KaTeX draws 1.21x its font size, hence the 0.8); each part [tex, opacity, highlight 0..1] keeps its place before it appears. State letters are coloured. */
export const Eq: React.FC<{ x: number; y: number; s?: number; c?: boolean; o?: number; ps: [string, number, number?][] }> = ({ x, y, s = 58, c, o = 1, ps }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, height: 0, display: 'flex', alignItems: 'center', gap: s * 0.24, whiteSpace: 'nowrap', opacity: o, transform: c ? 'translateX(-50%)' : undefined }}>
      {ps.map(([t, p, h = 0], i) => <span key={i} style={{ opacity: p, background: `rgba(255, 214, 90, ${0.55 * h})`, borderRadius: 12, padding: '4px 6px', margin: '0 -6px' }}><Tex tex={tx(t)} size={s * 0.8} /></span>)}
    </div>
  );
/** Final value in a green box; pops in at `t` with a chime. */
export const Ans: React.FC<{ x: number; y: number; s?: number; t: number; tex: string; o?: number }> = ({ x, y, s = 62, t, tex, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {f >= t && o > 0 && <div style={{ position: 'absolute', left: x, top: y, opacity: o * ease(f, t, 5), transform: `translateY(-50%) scale(${0.8 + 0.2 * pop(f, t)})`, background: '#e4f8ec', border: `6px solid ${OK}`, borderRadius: 22, padding: '10px 26px', whiteSpace: 'nowrap' }}><Tex tex={tx(tex)} size={s * 0.8} /></div>}
      <Chime at={t} />
    </>
  );
};
export const Mk: React.FC<{ x: number; y: number; ok?: boolean; o: number; s?: number }> = ({ x, y, ok, o, s = 60 }) =>
  o <= 0 ? null : (
    <svg width={s} height={s} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
export const Card: React.FC<{ x?: number; y?: number; w?: number; h?: number; s?: number; o?: number; bar?: string; children?: React.ReactNode }> = ({ x = 100, y = 130, w = 1720, h, s = 50, o = 1, bar, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o, background: C.card, borderRadius: 26, borderLeft: bar ? `18px solid ${bar}` : undefined, padding: '18px 36px', fontSize: s, fontWeight: 800, lineHeight: 1.28, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{children}</div>
  );
/** Highlighter sweep. */
export const Hi: React.FC<{ at: number; tall?: boolean; children: React.ReactNode }> = ({ at, tall, children }) => {
  const p = ease(useCurrentFrame(), at, 16);
  return <span style={{ backgroundImage: 'linear-gradient(#cdeedd, #cdeedd)', backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: tall ? '0.3em 0' : 0 }}>{children}</span>;
};

// ---------- answer choices ----------
export const Chs: React.FC<{ x: number; y: number; items: [string, string][]; w?: number; s?: number; o?: number; right?: number; ri?: number }> = ({ x, y, items, w, s = 50, o = 1, right, ri }) => {
  const f = useCurrentFrame();
  const p = right === undefined ? 0 : ease(f, right, 8);
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, opacity: o }}>
      {items.map(([n, d], i) => <Choice key={i} i={i} n={n} d={d} s={s} state={p > 0.5 ? (i === ri ? 'ok' : 'dim') : undefined} />)}
    </div>
  );
};
export const Choice: React.FC<{ i: number; n: string; d: string; s?: number; state?: 'ok' | 'dim' | 'red' }> = ({ i, n, d, s = 50, state }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: state === 'ok' ? OK : state === 'dim' ? '#e3e6ec' : state === 'red' ? '#fde8e8' : C.card, color: state === 'ok' ? '#fff' : state === 'dim' ? '#7d8493' : state === 'red' ? RED : C.ink, border: `4px solid ${state === 'red' ? RED : 'transparent'}`, borderRadius: 18, padding: '4px 20px', fontSize: s, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
    <span style={{ opacity: 0.65, fontSize: 48 }}>{'ABCDE'[i]}</span>
    {d ? <Fr n={n} d={d} /> : <span style={{ lineHeight: 1.6 }}>{n}</span>}
  </div>
);

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>{children}</svg>
);
export const Lb: React.FC<{ x: number; y: number; s?: number; col?: string; o?: number; a?: 'middle' | 'start' | 'end'; rot?: number; children: React.ReactNode }> = ({ x, y, s = 54, col = C.ink, o = 1, a = 'middle', rot = 0, children }) => (
  <text transform={`translate(${x} ${y}) rotate(${rot})`} fontFamily={NUNITO} fontWeight={900} fontSize={s} fill={col} opacity={o} textAnchor={a} dominantBaseline="central">{children}</text>
);

// ---------- maps ----------
export type P = [number, number];
type Graph = { letter: Record<string, string>; ends: Record<string, number>; pos: Record<string, P>; steps: Record<string, [string, string][]> };
export const g = G as unknown as Record<'coin' | 'zoe' | 'pyr' | 'dots' | 'chain', Graph>; // checked by verify.py
export const POS3 = G.pyr.pos3d as unknown as Record<string, P>;
export const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const mapPos = (p: Record<string, P>, k: (q: P) => P) => Object.fromEntries(Object.entries(p).map(([n, q]) => [n, k(q)])) as Record<string, P>;

/** Point t of the line a → b, bowed k px to the left of its direction (so a → b and b → a never share a line). */
const curve = (a: P, b: P, k: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  const nx = dy / l, ny = -dx / l;
  return { n: [nx, ny] as P, at: (t: number): P => [a[0] + dx * t + nx * k * 4 * t * (1 - t), a[1] + dy * t + ny * k * 4 * t * (1 - t)] };
};
/** The part of the line outside both beads. */
const trim = (a: P, b: P, k: number, ra: number, rb: number) => {
  const { at } = curve(a, b, k);
  const ts = range(201).map((i) => i / 200);
  const far = (q: P, c: P) => Math.hypot(q[0] - c[0], q[1] - c[1]);
  return [ts.find((t) => far(at(t), a) >= ra) ?? 0, [...ts].reverse().find((t) => far(at(t), b) >= rb) ?? 1];
};

/** A chance, as a small stacked fraction on a background plate; `pre` = H or T. */
export const Ch: React.FC<{ x: number; y: number; v: string; s?: number; col?: string; o?: number; pre?: string }> = ({ x, y, v, s = 38, col = C.ink, o = 1, pre }) => {
  const [n, d] = v.split('/');
  const w = (d ? 0.75 : 0.7) * s, q = pre ? s * 1.2 : 0;
  return o <= 0 ? null : (
    <g transform={`translate(${x} ${y})`} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={s} fill={col} textAnchor="middle" dominantBaseline="central">
      <rect x={-(w + q) / 2 - 5} y={d ? -s * 1.02 : -s * 0.6} width={w + q + 10} height={d ? s * 2.04 : s * 1.2} rx={12} fill={C.bg} fillOpacity={0.94} />
      {pre && <text x={-w / 2}>{pre}</text>}
      <g transform={`translate(${q / 2} 0)`}>
        {d ? <><text y={-s * 0.5}>{n}</text><line x1={-w / 2} x2={w / 2} stroke={col} strokeWidth={4} /><text y={s * 0.58}>{d}</text></> : <text>{n}</text>}
      </g>
    </g>
  );
};

export type Way = { k?: number; side?: number; at?: number; pre?: string };
/** Arrow a → b drawn up to p, with its chance. side = px from the line to the middle of the chance (sign = side). */
export const Go: React.FC<{ a: P; b: P; p: number; v?: string; way?: Way; col?: string; ra?: number; rb?: number; w?: number; glow?: number; s?: number; o?: number; cross?: number }> = ({ a, b, p, v, way = {}, col = C.ink, ra = 50, rb = 56, w = 7, glow = 0, s, o = 1, cross = 0 }) => {
  if (p <= 0.02 || o <= 0) return null;
  const { k = 0, side = 44, at = 0.5, pre } = way;
  const c = curve(a, b, k);
  const [t0, t1] = trim(a, b, k, ra, rb);
  const te = t0 + (t1 - t0) * p;
  const pts = range(25).map((i) => c.at(t0 + ((te - t0) * i) / 24));
  const e = pts[24], q = pts[22], an = Math.atan2(e[1] - q[1], e[0] - q[0]);
  const h = (d: number) => `${e[0] - 22 * Math.cos(an + d)} ${e[1] - 22 * Math.sin(an + d)}`;
  const m = c.at(at), lx = m[0] + c.n[0] * side, ly = m[1] + c.n[1] * side;
  const d = `M ${pts.map((r) => r.join(' ')).join(' L ')}`;
  return (
    <g opacity={o} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {glow > 0 && <path d={d} stroke={col} strokeWidth={w + 16} opacity={0.28 * glow} />}
      <path d={`${d} M ${h(0.5)} L ${e.join(' ')} L ${h(-0.5)}`} stroke={col} strokeWidth={w} />
      {v && <Ch x={lx} y={ly} v={v} pre={pre} col={col} s={s} o={ease(p, 0.45, 0.4)} />}
      {cross > 0 && <path d={`M ${lx - 30} ${ly + 36} L ${lx - 30 + 60 * cross} ${ly + 36 - 72 * cross}`} stroke={RED} strokeWidth={8} />}
    </g>
  );
};
/** ALL first steps from state s (so the chances always add up to 1); p[i] = how far arrow i is drawn, in the order of graphs.json. */
export const First: React.FC<{ m: Graph; s: string; p: number[]; ways?: Record<string, Way>; pos?: Record<string, P>; col?: string; glow?: number[]; o?: number; ra?: number; rb?: number; fs?: number }> = ({ m, s, p, ways = {}, pos = m.pos, col, glow, o, ra, rb, fs }) => (
  <>{m.steps[s].map(([t, v], i) => <Go key={t} a={pos[s]} b={pos[t]} p={p[i]} v={v} way={ways[`${s}>${t}`]} col={col ?? LC[m.letter[s]] ?? '#5b6478'} glow={glow?.[i]} o={o} ra={ra} rb={rb} s={fs} />)}</>
);

export const Bead: React.FC<{ at: P; l?: string; col?: string; r?: number; o?: number; glow?: number; t?: number }> = ({ at, l, col, r = 42, o = 1, glow = 0, t }) => {
  const f = useCurrentFrame();
  const c = col ?? (l ? LC[l] : undefined) ?? '#7b8496';
  const k = t === undefined ? 1 : f < t ? 0 : pop(f, t);
  return o <= 0 || k <= 0 ? null : (
    <g transform={`translate(${at[0]} ${at[1]}) scale(${k})`} opacity={o}>
      {glow > 0 && <circle r={r + 16} fill={c} opacity={0.3 * glow} />}
      <circle r={r} fill={c} stroke="#fff" strokeWidth={5} />
      {l && <text fontFamily={/[a-z]/.test(l) ? 'KaTeX_Math' : NUNITO} fontStyle={/[a-z]/.test(l) ? 'italic' : undefined} fontWeight={900} fontSize={r * (/[a-z]/.test(l) ? 1.45 : 1.1)} fill="#fff" textAnchor="middle" y={r * (/[a-z]/.test(l) ? 0.36 : 0.4)}>{l}</text>}
    </g>
  );
};
/** An end: rounded square with its value. */
export const End: React.FC<{ at: P; v?: React.ReactNode; col: string; r?: number; o?: number; vo?: number; glow?: number }> = ({ at, v, col, r = 42, o = 1, vo = 1, glow = 0 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${at[0]} ${at[1]})`} opacity={o}>
      {glow > 0 && <rect x={-r - 14} y={-r - 14} width={2 * r + 28} height={2 * r + 28} rx={26} fill={col} opacity={0.3 * glow} />}
      <rect x={-r} y={-r} width={2 * r} height={2 * r} rx={16} fill={col} stroke="#fff" strokeWidth={5} />
      <text fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.3} fill="#fff" textAnchor="middle" y={r * 0.45} opacity={vo}>{v}</text>
    </g>
  );
/** Undirected lines of a map, each once. */
export const linesOf = (m: Graph): [string, string][] => {
  const seen = new Set<string>();
  return Object.entries(m.steps).flatMap(([a, out]) => out.flatMap(([b]): [string, string][] => {
    const key = [a, b].sort().join();
    if (seen.has(key)) return [];
    seen.add(key);
    return [[a, b]];
  }));
};
export const Lines: React.FC<{ m: Graph; pos?: Record<string, P>; o?: number; w?: number; hot?: (a: string, b: string) => string | undefined }> = ({ m, pos = m.pos, o = 1, w = 7, hot }) =>
  o <= 0 ? null : <g opacity={o}>{linesOf(m).map(([a, b]) => <line key={a + b} x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]} stroke={hot?.(a, b) ?? '#c3c9d6'} strokeWidth={hot?.(a, b) ? w + 5 : w} strokeLinecap="round" />)}</g>;

// ---------- what walks ----------
export const Bug: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`} stroke="#2f3547" strokeWidth={4} strokeLinecap="round" fill="none">
    {[-12, 0, 12].map((x) => <path key={x} d={`M ${x} -10 l ${x / 3} -14 M ${x} 10 l ${x / 3} 14`} />)}
    <path d="M 26 -5 q 8 -10 16 -9 M 26 5 q 8 10 16 9" />
    <circle cx={22} r={10} fill="#2f3547" />
    <ellipse rx={22} ry={16} fill="#a0522d" />
    <path d="M -22 0 H 20" strokeWidth={3} />
    <circle cx={-6} cy={-8} r={2.5} fill="#2f3547" /><circle cx={-6} cy={8} r={2.5} fill="#2f3547" /><circle cx={7} cy={-7} r={2.5} fill="#2f3547" /><circle cx={7} cy={7} r={2.5} fill="#2f3547" />
  </g>
);
export const Disc: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}><circle r={24} fill="#f7d154" stroke="#a87b12" strokeWidth={5} /><circle r={13} fill="none" stroke="#a87b12" strokeWidth={4} /></g>
);
/** Walks along the drawn lines: legs = [start frame, from, to]. hide = shown only while moving (when the spots are beads with letters). */
export const Walk: React.FC<{ legs: [number, string, string][]; pos: Record<string, P>; ways?: Record<string, Way>; from?: number; to?: number; d?: number; hide?: boolean; s?: number; children: React.ReactNode }> = ({ legs, pos, ways = {}, from = -99, to = 1e9, d = 14, hide, s = 1, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const i = Math.max(0, legs.filter(([t]) => f >= t).length - 1);
  const [t, a, b] = legs[i];
  const u = ease(f, t, d);
  if (hide && (f < t || f > t + d)) return null;
  const c = curve(pos[a], pos[b], ways[`${a}>${b}`]?.k ?? 0);
  const q = c.at(u), r = c.at(Math.min(1, u + 0.02)), l = c.at(Math.max(0, u - 0.02));
  const hop = Math.sin(Math.PI * u);
  return <g transform={`translate(${q[0]} ${q[1]}) rotate(${(Math.atan2(r[1] - l[1], r[0] - l[0]) * 180) / Math.PI}) scale(${s * (1 + 0.18 * hop)})`}>{children}</g>;
};

export const Flip: React.FC<{ x: number; y: number; r: number; face: 'H' | 'T'; turn?: number; o?: number }> = ({ x, y, r, face, turn = 0, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y - 0.6 * r * Math.sin(Math.PI * turn)}) scale(${Math.max(0.06, Math.abs(Math.cos(Math.PI * 3 * turn)))} 1)`} opacity={o}>
      <circle r={r} fill="#f7d154" stroke="#a87b12" strokeWidth={r * 0.07} />
      <circle r={r * 0.8} fill="none" stroke="#a87b12" strokeWidth={r * 0.03} />
      <text fontFamily={NUNITO} fontWeight={900} fontSize={r * 1.05} fill="#6b4e08" textAnchor="middle" y={r * 0.37}>{face}</text>
    </g>
  );

// bows and label sides, shared by every scene that draws the map
export const W_COIN: Record<string, Way> = { 'you>W': { side: 52, pre: 'H' }, 'you>friend': { k: 26, side: 56, pre: 'T' }, 'friend>L': { side: 52, pre: 'H' }, 'friend>you': { k: 120, side: 56, pre: 'T' } };
export const W_ZOE: Record<string, Way> = { '1>2': { k: 46, side: 54 }, '2>3': { k: 46, side: 54 }, '1>0': { k: 46, side: 54 }, '2>1': { k: 46, side: 54 } };
export const W_CHAIN: Record<string, Way> = { 'w>x': { k: 24, side: 38 }, 'x>y': { k: 24, side: 48 }, 'y>z': { k: 24, side: 48 }, 'z>G': { k: 24, side: 48 }, 'x>w': { k: 24, side: 48 }, 'y>x': { k: 24, side: 48 }, 'z>y': { k: 24, side: 48 } };
export const W_PYR: Record<string, Way> = { 'A>B': { side: 50 }, 'A>D': { side: 46 }, 'A>T': { side: 44, at: 0.55 }, 'B>C': { side: -46 }, 'B>T': { side: -44, at: 0.55 }, 'B>A': { side: -50 } };
