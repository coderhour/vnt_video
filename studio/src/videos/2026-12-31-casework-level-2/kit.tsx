import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-31-casework-level-2';
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md

export const LIVE = C.primary; // a live case
export const TWIN = C.violet; // twins, ×n
export const RED = C.red;
export const BLUE = '#3b82f6';
export const OK = C.green;
export const GREY = '#aeb4c2';
export const DK = '#15803d'; // green text on white
export const GOLD = '#f5b301';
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
/** Tween along keys [frame, ...numbers]: moves to each key from its frame on. */
export const tw = (f: number, keys: number[][], d = 14): number[] => {
  let v = keys[0].slice(1);
  for (const [t, ...k] of keys.slice(1)) { const p = ease(f, t, d); if (p > 0) v = v.map((a, i) => a + (k[i] - a) * p); }
  return v;
};
/** Index of the last of `ts` already reached (-1 = none). */
export const at = (f: number, ts: number[]) => ts.filter((t) => f >= t).length - 1;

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
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; col?: string }> = ({ x1, y1, x2, y2, p, col = C.muted }) => {
  if (p <= 0.15) return null;
  const a = Math.atan2(y2 - y1, x2 - x1), x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p;
  const h = (d: number) => `L ${x - 24 * Math.cos(a + d)} ${y - 24 * Math.sin(a + d)}`;
  return <path d={`M ${x1} ${y1} L ${x} ${y} ${h(0.5)} M ${x} ${y} ${h(-0.5)}`} stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
};
/** One line of text in parts [text, opacity, colour?]; every part keeps its place before it appears. */
export const P: React.FC<{ x: number; y: number; s?: number; o?: number; a?: 'middle' | 'start' | 'end'; ps: [string, number, string?][] }> = ({ x, y, s = 56, o = 1, a = 'middle', ps }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={s} opacity={o} textAnchor={a} dominantBaseline="central" style={{ whiteSpace: 'pre' }}>
      {ps.map(([t, p, c = C.ink], i) => <tspan key={i} fill={c} fillOpacity={p}>{t}</tspan>)}
    </text>
  );

// ---------- cases: alive = green outline, dead = grey + stamp, twins = a stack + "×n" ----------
export const Stamp: React.FC<{ x: number; y: number; p: number; s?: number }> = ({ x, y, p, s = 1 }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(-9) scale(${s * (1.9 - 0.9 * p)})`} opacity={p}>
      <rect x={-105} y={-42} width={210} height={84} rx={14} fill="#fff" stroke={RED} strokeWidth={9} /><Lb x={0} y={3} s={62} col={RED}>DEAD</Lb>
    </g>
  );
export const Badge: React.FC<{ x: number; y: number; n: number; p: number; s?: number }> = ({ x, y, n, p, s = 1 }) =>
  p <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s * (0.4 + 0.6 * p)})`} opacity={p}><rect x={-58} y={-38} width={116} height={76} rx={38} fill={TWIN} stroke="#fff" strokeWidth={5} /><Lb x={0} y={3} s={54} col="#fff">{`×${n}`}</Lb></g>
  );
/** Case card; children are drawn in card coordinates. dead, drop (falls off the bottom) and tp (twins stack) run 0..1. */
export const CC: React.FC<{ x: number; y: number; w: number; h: number; title?: string; tO?: number; s?: number; o?: number; dead?: number; drop?: number; n?: number; tp?: number; hot?: number; st?: [number, number, number]; children?: React.ReactNode }> = ({ x, y, w, h, title, tO = 1, s = 50, o = 1, dead = 0, drop = 0, n, tp = 0, hot = 0, st, children }) =>
  o <= 0 || drop >= 1 ? null : (
    <g opacity={o * (1 - drop)} transform={`translate(${x} ${y + 500 * drop * drop}) rotate(${7 * drop} ${w / 2} ${h / 2})`}>
      {tp > 0 && [2, 1].map((k) => <rect key={k} x={k * 11 * tp} y={-k * 11 * tp} width={w} height={h} rx={22} fill="#fff" stroke={TWIN} strokeWidth={5} opacity={tp} />)}
      <g opacity={1 - 0.45 * dead}>
        <rect width={w} height={h} rx={22} fill={dead > 0.5 ? '#eceef2' : '#fff'} stroke={dead > 0.5 ? GREY : LIVE} strokeWidth={6 + 8 * hot} />
        <g style={{ filter: dead > 0 ? `grayscale(${dead})` : undefined }}>
          {title && <Lb x={30} y={46} s={s} a="start" o={tO}>{title}</Lb>}
          {children}
        </g>
      </g>
      <Stamp x={st?.[0] ?? w / 2} y={st?.[1] ?? h / 2} s={st?.[2] ?? 1} p={dead} />
      {n && <Badge x={w - 26} y={2} n={n} p={tp} />}
    </g>
  );
/** Elbow lines from one point down to several. */
export const Fork: React.FC<{ x: number; y: number; to: [number, number][]; p: number }> = ({ x, y, to, p }) =>
  p <= 0 ? null : <g>{to.map(([a, b], i) => <path key={i} d={`M ${x} ${y} V ${(y + b) / 2} H ${a} V ${b}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={C.muted} strokeWidth={7} strokeLinejoin="round" />)}</g>;

// ---------- dice ----------
const PIP: Record<number, [number, number][]> = {
  1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
export type DC = 'r' | 'w' | 'b' | 'n'; // red, white, blue; n = no special die (a number, not a throw)
/** A die centred on (x, y); v = 0 shows "?". */
export const Die: React.FC<{ v: number; x: number; y: number; s: number; c?: DC; o?: number; rot?: number; hot?: number; ring?: string }> = ({ v, x, y, s, c = 'n', o = 1, rot = 0, hot = 0, ring }) => {
  const bg = { r: RED, w: '#fff', b: BLUE, n: '#fff7dc' }[c], fg = c === 'r' || c === 'b' ? '#fff' : C.ink;
  return o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 + 0.18 * hot})`} opacity={o}>
      <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.19} fill={bg} stroke={ring ?? (c === 'w' ? '#8f97a8' : c === 'n' ? '#d3a93a' : bg)} strokeWidth={ring ? s * 0.09 : Math.max(1.5, s * 0.035)} />
      {v === 0 ? <Lb x={0} y={s * 0.03} s={s * 0.62} col={fg}>?</Lb> : PIP[v].map(([a, b], i) => <circle key={i} cx={a * s * 0.26} cy={b * s * 0.26} r={s * 0.09} fill={fg} />)}
    </g>
  );
};
const RWB: DC[] = ['r', 'w', 'b'];
/** Red, white, blue in a row, centred on x. */
export const Roll: React.FC<{ v: number[]; x: number; y: number; s: number; step?: number; o?: number; ring?: string; hot?: number[] }> = ({ v, x, y, s, step = s * 1.12, o = 1, ring, hot }) =>
  o <= 0 ? null : <g opacity={o}>{v.map((d, i) => <Die key={i} v={d} x={x + (i - 1) * step} y={y} s={s} c={RWB[i]} ring={ring} hot={hot?.[i]} />)}</g>;
/** A tumbling face: changes every 4 frames, the same in every render. */
export const face = (f: number, i: number) => 1 + ((Math.floor(f / 4) * 5 + i * 3 + (Math.floor(f / 4) % 3) * i) % 6);

// ---------- the 3 × 3 board ----------
export type Sq = [number, number]; // column, row
export const SQ: Sq[] = range(9).map((i) => [i % 3, Math.floor(i / 3)]);
export const same = (a: Sq, b: Sq) => a[0] === b[0] && a[1] === b[1];
export const touch = (a: Sq, b: Sq) => !same(a, b) && Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1;
export const Ctr: React.FC<{ x: number; y: number; l: 'R' | 'B'; s?: number; o?: number }> = ({ x, y, l, s = 170, o = 1 }) =>
  o <= 0 ? null : <g transform={`translate(${x} ${y})`} opacity={o}><circle r={s * 0.33} fill={l === 'R' ? RED : BLUE} stroke="#fff" strokeWidth={5} /><Lb x={0} y={2} s={s * 0.36} col="#fff">{l}</Lb></g>;
/** Board centred on (x, y). red = R's square; tp marks the squares it touches (red ×), fp lights the ones left for blue. */
export const Board: React.FC<{ x: number; y: number; q?: number; red?: Sq; ro?: number; tp?: number | ((k: number) => number); fp?: number | ((k: number) => number); fill?: (s: Sq) => string | undefined; label?: (s: Sq) => string | undefined; lo?: number; cut?: number; rot?: number; o?: number; children?: React.ReactNode }> = ({ x, y, q = 170, red, ro = 1, tp = 0, fp = 0, fill, label, lo = 1, cut = 0, rot = 0, o = 1, children }) => {
  if (o <= 0) return null;
  const pick = (v: number | ((k: number) => number), k: number) => (typeof v === 'number' ? v : v(k));
  const live = SQ.filter((s) => !(cut > 0 && same(s, [0, 0])));
  const near = red ? live.filter((s) => touch(red, s)) : [], free = red ? live.filter((s) => !touch(red, s) && !same(red, s)) : [];
  const X = (s: Sq) => (s[0] - 1) * q, Y = (s: Sq) => (s[1] - 1) * q;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      {SQ.map((s, i) => {
        const gone = cut > 0 && same(s, [0, 0]);
        return <rect key={i} x={X(s) - q / 2} y={Y(s) - q / 2 + (gone ? 300 * cut * cut : 0)} opacity={gone ? 1 - cut : 1} width={q} height={q} fill={fill?.(s) ?? '#fff'} stroke="#8f97a8" strokeWidth={5} />;
      })}
      {near.map((s, k) => { const p = pick(tp, k); return p > 0 && <g key={`n${s}`} opacity={p} transform={`translate(${X(s)} ${Y(s)})`}><rect x={-q / 2 + 3} y={-q / 2 + 3} width={q - 6} height={q - 6} fill="#fbd0d0" /><path d={`M${-q * 0.16} ${-q * 0.16} L${q * 0.16} ${q * 0.16} M${q * 0.16} ${-q * 0.16} L${-q * 0.16} ${q * 0.16}`} stroke={RED} strokeWidth={q * 0.06} strokeLinecap="round" /></g>; })}
      {free.map((s, k) => { const p = pick(fp, k); return p > 0 && <g key={`f${s}`} opacity={p} transform={`translate(${X(s)} ${Y(s)}) rotate(${-rot})`}><rect x={-q / 2 + 3} y={-q / 2 + 3} width={q - 6} height={q - 6} fill="#cfe1ff" /><circle r={q * 0.24} fill="none" stroke={BLUE} strokeWidth={q * 0.035} strokeDasharray={`${q * 0.09} ${q * 0.06}`} /></g>; })}
      {label && SQ.map((s, i) => <Lb key={i} x={X(s)} y={Y(s) + 3} s={q * 0.4} o={lo}>{label(s)}</Lb>)}
      {red && <g transform={`translate(${X(red)} ${Y(red)}) rotate(${-rot})`}><Ctr x={0} y={0} l="R" s={q} o={ro} /></g>}
      {children}
    </g>
  );
};

// ---------- the four friends ----------
export const FR = ['N', 'O', 'R', 'T'];
export const NAME: Record<string, string> = { N: 'Nora', O: 'Omar', R: 'Ruby', T: 'Theo' };
const FC: Record<string, string> = { N: '#f59e0b', O: '#3b82f6', R: '#ec4899', T: '#16a34a' };
export const Tok: React.FC<{ n: string; x: number; y: number; r?: number; o?: number; hot?: number; grey?: number }> = ({ n, x, y, r = 42, o = 1, hot = 0, grey = 0 }) =>
  o <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${1 + 0.18 * hot})`} opacity={o}><circle r={r} fill={FC[n]} stroke="#fff" strokeWidth={4} />{grey > 0 && <circle r={r} fill="#8f97a8" stroke="#fff" strokeWidth={4} opacity={grey} />}<Lb x={0} y={2} s={r * 1.15} col="#fff">{n}</Lb></g>;
/** A pair of friends in a small box. */
export const Pair: React.FC<{ v: string; x: number; y: number; r?: number; o?: number; bad?: boolean; dash?: boolean; hot?: number }> = ({ v, x, y, r = 30, o = 1, bad, dash, hot = 0 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${1 + 0.12 * hot})`} opacity={o}>
      <rect x={-r * 2.5} y={-r * 1.45} width={r * 5} height={r * 2.9} rx={r * 0.6} fill={bad ? '#fde8e8' : '#fff'} stroke={bad ? RED : LIVE} strokeWidth={5} strokeDasharray={dash ? '14 10' : undefined} />
      <Tok n={v[0]} x={-r * 1.12} y={0} r={r} /><Tok n={v[1]} x={r * 1.12} y={0} r={r} />
    </g>
  );
export type Cell = { n: string; d: number; p: number; bad?: boolean; hot?: number; fade?: boolean }; // friend, day 0–3, how far it has dropped in (0..1); fade = appears in place
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday'];
/** The schedule: rows = days, columns = friends. */
export const Chart: React.FC<{ x: number; cx: number[]; y: number; rh: number; cells: Cell[]; o?: number; fo?: (i: number) => number; dO?: (i: number) => number; grey?: number; hot?: number; row?: number; done?: Record<string, number> }> = ({ x, cx, y, rh, cells, o = 1, fo = () => 1, dO = () => 1, grey = 0, hot = 0, row = -1, done = {} }) => {
  const right = cx[3] + 85, head = y - rh / 2 - 60;
  return o <= 0 ? null : (
    <g opacity={o}>
      {DAYS.map((d, i) => (
        <g key={d} opacity={dO(i)}>
          <rect x={x - 20} y={y + (i - 0.5) * rh + 4} width={right - x + 20} height={rh - 8} rx={16} fill={i === row ? '#dcf7ec' : '#fff'} stroke={i === row ? LIVE : C.line} strokeWidth={5} />
          <Lb x={x} y={y + i * rh + 2} s={44} a="start">{d}</Lb>
        </g>
      ))}
      {FR.map((n, i) => (
        <g key={n} opacity={fo(i)}>
          {(done[n] ?? 0) > 0 && <rect x={cx[i] - 56} y={y - rh / 2} width={112} height={rh * 4} rx={16} fill="#9aa1b0" opacity={0.3 * done[n]} />}
          <Tok n={n} x={cx[i]} y={head - 28} r={34} grey={grey} hot={hot} /><Lb x={cx[i]} y={head + 34} s={40}>{NAME[n]}</Lb>
        </g>
      ))}
      {cells.map((c) => {
        const i = FR.indexOf(c.n), y1 = y + c.d * rh, y2 = c.fade ? y1 : head + (y1 - head) * c.p, r = Math.min(38, rh * 0.38);
        return <g key={`${c.n}${c.d}`}>{c.bad && <circle cx={cx[i]} cy={y2} r={r + 5} fill="none" stroke={RED} strokeWidth={9} opacity={c.p} />}<Tok n={c.n} x={cx[i]} y={y2} r={c.bad ? r - 3 : r} o={c.p} hot={c.hot} /></g>;
      })}
    </g>
  );
};
