import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-31-count-with-restrictions';
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md

export const GLUE = C.primary; // glue outline, taken gap
export const GOLD = '#f5b301'; // the fussy one
export const RED = C.red;
export const OK = C.green;
export const GREY = '#aeb4c2';
export const DK = '#15803d'; // green text on white
export const GRID: Record<string, string> = { B: '#3b82f6', O: '#f59e0b', P: '#7b61ff' };

export const Snd: React.FC<{ at: number; src?: string; v?: number }> = ({ at, src = staticFile(`${SLUG}/sfx/fs-541985.mp3`), v = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none"><Audio src={src} volume={v} /></Sequence>
);

// ---------- timing ----------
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
/** Position along keys [frame, x, y]: slides (or hops) to each key from its frame on. */
export const mv = (f: number, keys: [number, number, number][], d = 14, hop = 0): [number, number] => {
  let [, x, y] = keys[0];
  for (const [t, kx, ky] of keys.slice(1)) {
    const p = ease(f, t, d);
    if (p <= 0) break;
    x += (kx - x) * p;
    y += (ky - y) * p - hop * Math.sin(Math.PI * p);
  }
  return [x, y];
};

// ---------- text ----------
export const T: React.FC<{ x: number; y: number; s?: number; o?: number; col?: string; c?: boolean; w?: number; k?: 'chip' | 'solid'; children: React.ReactNode }> = ({ x, y, s = 52, o = 1, col = C.ink, c, w, k, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)`, fontSize: s, fontWeight: 900, lineHeight: 1.25, whiteSpace: w ? 'normal' : 'nowrap', color: k === 'solid' ? '#fff' : col, ...(k && { background: k === 'solid' ? col : '#fff', border: `5px solid ${col}`, borderRadius: 20, padding: '4px 24px' }) }}>{children}</div>
  );
/** A row of maths; each part [tex, opacity, colour?] keeps its place before it appears. */
export const Eq: React.FC<{ x: number; y: number; s?: number; c?: boolean; o?: number; col?: string; ps: [string, number, string?][] }> = ({ x, y, s = 64, c, o = 1, col = C.ink, ps }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: s * 0.27, whiteSpace: 'nowrap', opacity: o, transform: c ? 'translateX(-50%)' : undefined }}>
      {ps.map(([t, p, k], i) => <span key={i} style={{ opacity: p }}><Tex tex={t} size={s} color={k ?? col} /></span>)}
    </div>
  );
export const Card: React.FC<{ x?: number; y?: number; w?: number; h?: number; s?: number; o?: number; bar?: string; children?: React.ReactNode }> = ({ x = 100, y = 125, w = 1720, h, s = 50, o = 1, bar, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o, background: C.card, borderRadius: 26, borderLeft: bar ? `18px solid ${bar}` : undefined, padding: '18px 36px', fontSize: s, fontWeight: 800, lineHeight: 1.28, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{children}</div>
  );
/** Highlighter sweep. */
export const Hi: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const p = ease(useCurrentFrame(), at, 16);
  return <span style={{ backgroundImage: 'linear-gradient(#cdeedd, #cdeedd)', backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
/** Answer choices. right = [index, frame]; red = index -> [from, to]. */
export const Chs: React.FC<{ x?: number; y: number; items: string[]; s?: number; o?: number; gap?: number; right?: [number, number]; red?: Record<number, [number, number]> }> = ({ x = 960, y, items, s = 54, o = 1, gap = 24, right, red }) => {
  const f = useCurrentFrame();
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', gap, opacity: o }}>
      {items.map((t, i) => {
        const won = right !== undefined && f >= right[1];
        const ok = won && i === right[0], dim = won && !ok, bad = red?.[i] && f >= red[i][0] && f < red[i][1];
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: ok ? OK : dim ? '#e3e6ec' : bad ? '#fde8e8' : C.card, color: ok ? '#fff' : dim ? '#7d8493' : bad ? RED : C.ink, border: `5px solid ${bad ? RED : 'transparent'}`, borderRadius: 18, padding: '4px 24px', fontSize: s, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ opacity: 0.6, marginRight: 14 }}>{'ABCDE'[i]}</span>{t}
          </div>
        );
      })}
    </div>
  );
};

// ---------- SVG ----------
export const Svg: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) =>
  o <= 0 ? null : <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</svg>;
export const Lb: React.FC<{ x: number; y: number; s?: number; col?: string; o?: number; a?: 'middle' | 'start' | 'end'; children: React.ReactNode }> = ({ x, y, s = 48, col = C.ink, o = 1, a = 'middle', children }) =>
  o <= 0 ? null : <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={s} fill={col} opacity={o} textAnchor={a} dominantBaseline="central">{children}</text>;
export const Mk: React.FC<{ x: number; y: number; ok?: boolean; o: number; s?: number }> = ({ x, y, ok, o, s = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <circle r={30} fill={ok ? OK : RED} stroke="#fff" strokeWidth={4} />
      <path d={ok ? 'M-13 1 L-3 11 L14 -9' : 'M-11 -11 L11 11 M11 -11 L-11 11'} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
export const Star: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) =>
  o <= 0 ? null : (
    <path transform={`translate(${x} ${y}) scale(${s * (0.5 + 0.5 * o)})`} opacity={o} fill={GOLD} stroke="#fff" strokeWidth={5} strokeLinejoin="round" d={`M ${range(10).map((i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 16 : 36; return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; }).join(' L ')} Z`} />
  );
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; col?: string }> = ({ x1, y1, x2, y2, p, col = C.muted }) => {
  if (p <= 0.15) return null;
  const a = Math.atan2(y2 - y1, x2 - x1), x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p;
  const h = (d: number) => `L ${x - 24 * Math.cos(a + d)} ${y - 24 * Math.sin(a + d)}`;
  return <path d={`M ${x1} ${y1} L ${x} ${y} ${h(0.5)} M ${x} ${y} ${h(-0.5)}`} stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
};
/** Glue outline round a block. */
export const Glue: React.FC<{ x: number; y: number; w: number; h: number; o: number; col?: string }> = ({ x, y, w, h, o, col = GLUE }) =>
  o <= 0 ? null : <rect x={x - (1 - o) * 25} y={y - (1 - o) * 25} width={w + (1 - o) * 50} height={h + (1 - o) * 50} rx={26} fill="none" stroke={col} strokeWidth={9} opacity={o} />;

// ---------- animals and gaps ----------
export const Cat: React.FC<{ x: number; y: number; s?: number; o?: number; l?: string; hot?: number }> = ({ x, y, s = 1, o = 1, l, hot = 0 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.16 * hot)})`} opacity={o}>
      <g fill="#8b95ab" stroke="#5c657a" strokeWidth={5} strokeLinejoin="round">
        <path d="M-54 -8 L-50 -70 L-10 -44 Z M54 -8 L50 -70 L10 -44 Z" /><ellipse rx={58} ry={50} />
      </g>
      <g fill="#1f2636"><ellipse cx={-22} cy={-8} rx={7} ry={11} /><ellipse cx={22} cy={-8} rx={7} ry={11} /></g>
      <path d="M-7 10 H7 L0 18 Z" fill="#f29bab" />
      <path d="M0 18 Q-10 30 -20 22 M0 18 Q10 30 20 22 M-32 12 L-66 6 M-32 20 L-64 26 M32 12 L66 6 M32 20 L64 26" stroke="#3f475a" strokeWidth={4} fill="none" strokeLinecap="round" />
      {l && <Lb x={0} y={98} s={50}>{l}</Lb>}
    </g>
  );
export const Dog: React.FC<{ x: number; y: number; s?: number; o?: number; l?: string; hot?: number }> = ({ x, y, s = 1, o = 1, l, hot = 0 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.16 * hot)})`} opacity={o}>
      <ellipse rx={48} ry={54} fill="#c98a4b" stroke="#7a4a1e" strokeWidth={5} />
      <g fill="#7a4a1e"><ellipse cx={-50} cy={-6} rx={17} ry={42} transform="rotate(12 -50 -6)" /><ellipse cx={50} cy={-6} rx={17} ry={42} transform="rotate(-12 50 -6)" /></g>
      <ellipse cy={22} rx={27} ry={22} fill="#f3dcc0" />
      <g fill="#1f2636"><circle cx={-18} cy={-14} r={8} /><circle cx={18} cy={-14} r={8} /><ellipse cy={12} rx={12} ry={9} /></g>
      <path d="M0 20 V28 M-12 28 Q0 38 12 28" stroke="#1f2636" strokeWidth={4} fill="none" strokeLinecap="round" />
      {l && <Lb x={0} y={98} s={50} col="#7a4a1e">{l}</Lb>}
    </g>
  );
/** A gap: dashed grey, green when lit or taken. */
export const Gap: React.FC<{ x: number; y: number; n?: number; lit?: number; o?: number; hot?: number; s?: number; bad?: number }> = ({ x, y, n, lit = 0, o = 1, hot = 0, s = 1, bad = 0 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.14 * hot)})`} opacity={o}>
      <rect x={-78} y={-82} width={156} height={150} rx={24} fill={lit > 0.5 ? '#dcf7ec' : '#fff'} stroke={bad > 0.5 ? RED : lit > 0.5 ? GLUE : GREY} strokeWidth={7} strokeDasharray="20 13" />
      {n && <Lb x={0} y={-114} s={46} col={lit > 0.5 ? DK : C.muted}>{`gap ${n}`}</Lb>}
    </g>
  );
export const CX = [560, 960, 1360]; // cats
export const GX = [360, 760, 1160, 1560]; // gaps

// ---------- slot row ----------
export type Slot = { l?: string; v: string; at: number };
/** Boxes, one per step; each count drops in at its frame. hot = frames at which box i pulses. */
export const Slots: React.FC<{ x: number; y: number; items: Slot[]; o?: number; total?: string; tAt?: number; hot?: number[]; step?: number; w?: number }> = ({ x, y, items, o = 1, total, tAt = 1e6, hot, step = 220, w = 130 }) => {
  const f = useCurrentFrame();
  const end = x + (items.length - 1) * step + w / 2;
  return o <= 0 ? null : (
    <g opacity={o}>
      {items.map((it, i) => {
        const p = ease(f, it.at, 7), cx = x + i * step;
        return (
          <g key={i}>
            <g transform={`translate(${cx} ${y}) scale(${1 + 0.18 * (hot ? beat(f, hot[i], 1) : 0)})`}>
              <rect x={-w / 2} y={-48} width={w} height={96} rx={18} fill={p > 0.5 ? '#dcf7ec' : '#fff'} stroke={p > 0.5 ? GLUE : '#c3c8d4'} strokeWidth={6} />
              <Lb x={0} y={3 - 70 * (1 - pop(f, it.at))} s={66} o={p}>{it.v}</Lb>
            </g>
            {it.l && <Lb x={cx} y={y - 74} s={42} col="#6b7280">{it.l}</Lb>}
            {i > 0 && <Lb x={cx - step / 2} y={y} s={60} col={C.muted}>×</Lb>}
          </g>
        );
      })}
      {total && <Lb x={end + 34} y={y + 3} s={84} col={DK} a="start" o={ease(f, tAt, 6)}>{`= ${total}`}</Lb>}
    </g>
  );
};

// ---------- colour grid ----------
/** One square centred on (x, y); c = B / O / P or '' = empty. */
export const Sq: React.FC<{ x: number; y: number; s: number; c?: string; o?: number; ring?: string; q?: boolean }> = ({ x, y, s, c = '', o = 1, ring, q }) => (
  <g>
    <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.13} fill="#fff" stroke={GREY} strokeWidth={s > 60 ? 5 : 2} />
    {q && !c && <Lb x={x} y={y} s={s * 0.6} col={C.muted}>?</Lb>}
    {c && <g opacity={o}><rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.13} fill={GRID[c]} />{s > 60 && <Lb x={x} y={y + 2} s={s * 0.5} col="#fff">{c}</Lb>}</g>}
    {ring && <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.13} fill="none" stroke={ring} strokeWidth={12} />}
  </g>
);
/** A column (top + bottom) centred on (x, y): v = e.g. "OP", "B " = bottom still empty. */
export const Col: React.FC<{ x: number; y: number; s: number; v: string; o?: number; gap?: number; dy?: number }> = ({ x, y, s, v, o = 1, gap = 10, dy = 0 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(0 ${dy})`}>
      <Sq x={x} y={y - (s + gap) / 2} s={s} c={v[0]?.trim()} /><Sq x={x} y={y + (s + gap) / 2} s={s} c={v[1]?.trim()} />
    </g>
  );
/** The 2 x 5 grid centred on (x, y); show(c) = opacity of column c's colours. */
export const Grid: React.FC<{ x: number; y: number; s: number; v?: string[]; show?: (c: number) => number; gap?: number; o?: number }> = ({ x, y, s, v, show = () => 1, gap = 10, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {range(10).map((i) => { const c = i % 5, r = Math.floor(i / 5); return <Sq key={i} x={x + (c - 2) * (s + gap)} y={y + (r - 0.5) * (s + gap)} s={s} c={v?.[c][r]} o={show(c)} />; })}
    </g>
  );

// ---------- parade floats ----------
const FC: Record<string, string> = { band: '#ef6f6c', dragon: '#22a05a', ship: '#8a5a32', clown: '#e25fa8', rocket: '#4b8df0', castle: '#7f89a0', robot: '#1fa5a5' };
const ICON: Record<string, React.ReactNode> = {
  band: <g stroke="#7d2422" strokeWidth={5}><rect x={-38} y={-38} width={76} height={56} fill="#ef6f6c" /><ellipse cy={-38} rx={38} ry={13} fill="#fff" /><path d="M-38 -14 L-19 12 L0 -14 L19 12 L38 -14" fill="none" stroke="#fff" /><path d="M-46 -80 L-10 -42 M46 -80 L10 -42" strokeLinecap="round" /></g>,
  dragon: <g stroke="#14753f" strokeWidth={5} strokeLinejoin="round"><path d="M50 18 Q66 -26 28 -34 L34 -58 L14 -46 L10 -72 L-8 -50 L-28 -40 L-62 -28 L-62 -8 L-24 -6 Q-2 -2 -6 18 Z" fill="#35c46f" /><circle cx={-14} cy={-32} r={6} fill="#14391f" stroke="none" /><path d="M-62 -18 H-36" /></g>,
  ship: <g><path d="M-58 -10 H58 L40 18 H-40 Z" fill="#8a5a32" stroke="#54341a" strokeWidth={5} strokeLinejoin="round" /><path d="M0 -10 V-82" stroke="#54341a" strokeWidth={6} /><path d="M-34 -72 H34 L40 -22 H-40 Z" fill="#2b3040" /><circle cy={-50} r={11} fill="#fff" /><path d="M-13 -32 L13 -38 M13 -32 L-13 -38" stroke="#fff" strokeWidth={5} strokeLinecap="round" /></g>,
  clown: <g><circle cx={-34} cy={-24} r={18} fill="#ff8a3d" /><circle cx={34} cy={-24} r={18} fill="#ff8a3d" /><circle cy={-18} r={35} fill="#ffe6d1" stroke="#b9805a" strokeWidth={4} /><path d="M-22 -46 L0 -88 L22 -46 Z" fill="#7b61ff" /><circle cx={-13} cy={-26} r={5} fill="#1f2636" /><circle cx={13} cy={-26} r={5} fill="#1f2636" /><circle cy={-14} r={9} fill="#ef4343" /><path d="M-17 -2 Q0 14 17 -2" stroke="#ef4343" strokeWidth={5} fill="none" strokeLinecap="round" /></g>,
  rocket: <g stroke="#27549b" strokeWidth={5} strokeLinejoin="round"><path d="M-22 -4 L-42 18 H42 L22 -4" fill="#ef4343" /><path d="M-22 18 V-42 Q-20 -72 0 -88 Q20 -72 22 -42 V18 Z" fill="#fff" /><circle cy={-38} r={10} fill="#4b8df0" /></g>,
  castle: <path d="M-54 18 V-60 H-40 V-48 H-30 V-60 H-16 V-30 H16 V-60 H30 V-48 H40 V-60 H54 V18 H14 V0 Q0 -18 -14 0 V18 Z" fill="#b4bccd" stroke="#5c657a" strokeWidth={5} strokeLinejoin="round" />,
  robot: <g stroke="#0c6666" strokeWidth={5}><path d="M0 -58 V-78" /><circle cy={-80} r={6} fill="#f5b301" /><rect x={-36} y={-58} width={72} height={50} rx={10} fill="#7fdede" /><rect x={-24} y={-8} width={48} height={26} fill="#4fc4c4" /><g fill="#0c3c3c" stroke="none"><circle cx={-15} cy={-38} r={7} /><circle cx={15} cy={-38} r={7} /><rect x={-14} y={-22} width={28} height={5} /></g></g>,
};
/** A float on wheels; (x, y) = its middle, 160 wide at s = 1. name = label under it. */
export const Float: React.FC<{ k: string; x: number; y: number; s?: number; o?: number; name?: boolean; hot?: number }> = ({ k, x, y, s = 1, o = 1, name = true, hot = 0 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.12 * hot)})`} opacity={o}>
      {ICON[k]}
      <rect x={-78} y={18} width={156} height={34} rx={10} fill={FC[k]} />
      <g fill="#333a4d"><circle cx={-46} cy={56} r={15} /><circle cx={46} cy={56} r={15} /></g>
      {name && <Lb x={0} y={100} s={48}>{k}</Lb>}
    </g>
  );
/** Three floats in a row, step px apart, centred on (x, y). */
export const Trio: React.FC<{ v: string[]; x: number; y: number; s: number; step: number; o?: number; name?: boolean; hot?: string }> = ({ v, x, y, s, step, o = 1, name, hot }) =>
  o <= 0 ? null : <g opacity={o}>{v.map((k, i) => <Float key={k} k={k} x={x + (i - 1) * step} y={y} s={s} name={name} hot={hot === k ? 1 : 0} />)}</g>;
