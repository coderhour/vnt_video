import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-31-pick-an-easy-number';
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md

// Gold = the picked number and nothing else.
export const GOLD = '#f59e0b';
export const TEAL = '#14b8a6';
export const PUR = '#7b61ff';
export const RED = C.red;
export const OK = C.green;
export const GREY = '#aeb4c2';
export const HL = C.blue; // glow on sides / cut
const TEAL_L = '#d3f3ef';
const PUR_L = '#e6e1ff';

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
/** A row of maths; each part [tex, opacity, colour?] keeps its place before it appears. */
export const Eq: React.FC<{ x: number; y: number; s?: number; c?: boolean; o?: number; col?: string; ps: [string, number, string?][] }> = ({ x, y, s = 62, c, o = 1, col = C.ink, ps }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: s * 0.27, whiteSpace: 'nowrap', opacity: o, transform: c ? 'translateX(-50%)' : undefined }}>
      {ps.map(([t, p, k], i) => <span key={i} style={{ opacity: p }}><Tex tex={t} size={s} color={k ?? col} /></span>)}
    </div>
  );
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
    <Fr n={n} d={d} />
  </div>
);

// ---------- the pick ----------
export const Coin: React.FC<{ n: React.ReactNode; s?: number }> = ({ n, s = 100 }) => (
  <div style={{ width: s, height: s, borderRadius: '50%', background: GOLD, color: '#fff', border: '5px solid #fff', boxSizing: 'border-box', boxShadow: `0 0 0 4px ${GOLD}, 0 8px 18px rgba(30,40,80,0.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * (String(n).length > 2 ? 0.42 : 0.56), fontWeight: 900, flex: 'none' }}>{n}</div>
);
/** Signature motion: a dashed "?" slot with its unit; the gold coin drops onto it at `t`. */
export const Pick: React.FC<{ x: number; y: number; n: React.ReactNode; unit?: React.ReactNode; pre?: React.ReactNode; show: number; t: number; out?: number; s?: number }> = ({ x, y, n, unit, pre, show, t, out, s = 100 }) => {
  const f = useCurrentFrame();
  const o = ease(f, show, 8) * (out === undefined ? 1 : 1 - ease(f, out, 8));
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', display: 'flex', alignItems: 'center', gap: 16, opacity: o, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', color: f >= t ? C.ink : C.muted }}>
      {pre}
      <div style={{ position: 'relative', width: s, height: s }}>
        <div style={{ position: 'absolute', inset: 0, boxSizing: 'border-box', borderRadius: '50%', border: `5px dashed ${GREY}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.56, color: C.muted }}>?</div>
        {f >= t && <div style={{ position: 'absolute', inset: 0, opacity: ease(f, t, 4), transform: `translateY(${-190 * (1 - pop(f, t))}px)` }}><Coin n={n} s={s} /></div>}
      </div>
      {unit}
    </div>
  );
};

// ---------- drawings ----------
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>{children}</svg>
);
export const Lb: React.FC<{ x: number; y: number; s?: number; col?: string; o?: number; a?: 'middle' | 'start' | 'end'; rot?: number; children: React.ReactNode }> = ({ x, y, s = 54, col = C.ink, o = 1, a = 'middle', rot = 0, children }) => (
  <text transform={`translate(${x} ${y}) rotate(${rot})`} fontFamily={NUNITO} fontWeight={900} fontSize={s} fill={col} opacity={o} textAnchor={a} dominantBaseline="central">{children}</text>
);
export const Kid: React.FC<{ x: number; y: number; col?: string; s?: number; o?: number; ring?: number }> = ({ x, y, col = '#3b4256', s = 1, o = 1, ring = 0 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o} fill={col} stroke={ring > 0 ? GOLD : 'none'} strokeWidth={ring * 6} paintOrder="stroke">
      <circle cy={-14} r={12} />
      <path d="M-20 28 Q-20 2 0 2 Q20 2 20 28 Z" />
    </g>
  );
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; col?: string }> = ({ x1, y1, x2, y2, p, col = C.muted }) => {
  if (p <= 0.15) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p;
  const h = (d: number) => `L ${x - 24 * Math.cos(a + d)} ${y - 24 * Math.sin(a + d)}`;
  return <path d={`M ${x1} ${y1} L ${x} ${y} ${h(0.5)} M ${x} ${y} ${h(-0.5)}`} stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
};

/** Pizza of `n` equal slices. ana / ben = 0..1 slide of the first n/3 and the next n/6 slices. */
export const Pizza: React.FC<{ cx: number; cy: number; r: number; n: number; cut?: number; ana?: number; ben?: number; o?: number; end?: number }> = ({ cx, cy, r, n, cut = 1, ana = 0, ben = 0, o = 1, end = 0 }) => {
  const st = 360 / n;
  const pt = (d: number, k = r) => [k * Math.cos((d * Math.PI) / 180), k * Math.sin((d * Math.PI) / 180)];
  const nA = n / 3, nB = n / 6;
  if (o <= 0) return null;
  return (
    <g transform={`translate(${cx} ${cy})`} opacity={o}>
      {cut < 1 && <circle r={r} fill="#e9ebf1" stroke={GREY} strokeWidth={12} opacity={1 - cut} />}
      {range(n).map((i) => {
        const g = i < nA ? 'a' : i < nA + nB ? 'b' : 'l';
        const p = g === 'a' ? ana : g === 'b' ? ben : 0;
        const [dx, dy] = pt(g === 'a' ? -60 : 30, 34 * p); // each group slides out as one piece
        const [x1, y1] = pt(-120 + i * st), [x2, y2] = pt(-120 + (i + 1) * st);
        return <path key={i} transform={`translate(${dx} ${dy})`} d={`M 0 0 L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`} opacity={cut} fill={p > 0.3 ? (g === 'a' ? TEAL : PUR) : end > 0.5 && g === 'l' ? '#bff0cf' : '#fbe6cb'} stroke={p > 0.3 ? '#fff' : '#b9824a'} strokeWidth={6} strokeLinejoin="round" />;
      })}
    </g>
  );
};

/** Singers (5 blocks of 3 kids) over dancers (4 blocks of 2 kids); u = px per kid. They line up over the 6 kids who do both. */
export const Bars: React.FC<{ x?: number; u?: number; y1?: number; y2?: number; h?: number; sS?: number; sD?: number; kS?: (i: number) => number; kD?: (i: number) => number; o?: number; hot?: number }> = ({ x = 450, u = 60, y1 = 330, y2 = 560, h = 100, sS = 1, sD = 1, kS, kD, o = 1, hot = 0 }) => {
  const block = (x0: number, y: number, kids: number, i: number, both: number, col: string, light: string, k?: (i: number) => number) => (
    <g key={`${y}-${i}`}>
      <rect x={x0} y={y} width={kids * u} height={h} fill={light} stroke={col} strokeWidth={5} />
      {both > 0 && <rect x={x0} y={y} width={kids * u} height={h} fill="url(#bothStripes)" stroke={col} strokeWidth={5} opacity={both} />}
      {k && range(kids).map((j) => <Kid key={j} x={x0 + (j + 0.5) * u} y={y + h / 2 - 5} o={k(i)} />)}
    </g>
  );
  return (
    <g opacity={o}>
      <defs>
        <pattern id="bothStripes" width={32} height={32} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={16} height={32} fill="#8fdfd5" /><rect x={16} width={16} height={32} fill="#c4b8ff" />
        </pattern>
      </defs>
      {range(4).map((i) => block(x + (9 + 2 * i) * u, y2, 2, i, i < 3 ? sD : 0, PUR, PUR_L, kD))}
      {range(5).map((i) => block(x + 3 * i * u, y1, 3, i, i > 2 ? sS : 0, TEAL, TEAL_L, kS))}
      {([[y1, sS], [y2, sD]]).map(([y, p], i) => <rect key={i} x={x + 9 * u} y={y} width={6 * u} height={h} fill="none" stroke={GOLD} strokeWidth={9 + 8 * hot} opacity={p} />)}
    </g>
  );
};

/** The cut square: x 220–780, y 240–800 unless moved. */
export const Square: React.FC<{ cut: number; x?: number; y?: number; s?: number; o?: number }> = ({ cut, x = 220, y = 240, s = 560, o = 1 }) => (
  <g opacity={o}>
    <rect x={x} y={y} width={cut - x} height={s} fill="#a9e6df" />
    <rect x={cut} y={y} width={x + s - cut} height={s} fill={PUR_L} />
    <rect x={x} y={y} width={s} height={s} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    <line x1={cut} y1={y} x2={cut} y2={y + s} stroke={C.ink} strokeWidth={8} />
  </g>
);

/** Jar of `size` cups, u px per cup, standing on y. base = cups at first, add = cups poured on top (0..3). */
export const Jar: React.FC<{ x: number; y: number; size: number; u: number; w?: number; base: number; add: number; ticks?: boolean; o?: number }> = ({ x, y, size, u, w = 190, base, add, ticks = true, o = 1 }) => (
  <g opacity={o}>
    <rect x={x - w / 2} y={y - size * u} width={w} height={size * u} fill="#fff" />
    <rect x={x - w / 2} y={y - base * u} width={w} height={base * u} fill="#a9cdfb" />
    <rect x={x - w / 2} y={y - (base + add) * u} width={w} height={add * u} fill={C.blue} />
    {ticks && range(size - 1).map((i) => <line key={i} x1={x - w / 2} x2={x + w / 2} y1={y - (i + 1) * u} y2={y - (i + 1) * u} stroke="#7f8aa3" strokeWidth={3} />)}
    <path d={`M ${x - w / 2 - 12} ${y - size * u} H ${x - w / 2} V ${y} H ${x + w / 2} V ${y - size * u} H ${x + w / 2 + 12}`} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
  </g>
);
