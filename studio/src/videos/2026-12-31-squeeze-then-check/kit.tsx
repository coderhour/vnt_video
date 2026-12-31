import { createContext, useContext } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import type { Scene } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-31-squeeze-then-check';
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md

// One colour per role, in figures and equations.
export const BLUE = C.blue; // the trapped number
export const AMB = '#d97f06'; // waiting for its test
export const RED = C.red;
export const OK = '#17a34a';
export const GREY = '#aeb4c2';

export const Chime: React.FC<{ at: number; v?: number }> = ({ at, v = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={staticFile(`${SLUG}/sfx/fs-541985.mp3`)} volume={v} />
  </Sequence>
);

/** Soft click of a wall that lands. */
const Thud: React.FC<{ at: number }> = ({ at }) => <Sequence from={at} durationInFrames={20} layout="none"><Audio src={staticFile('brand/sfx/fs-528561.mp3')} volume={0.3} /></Sequence>;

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

// ---------- maths rows ----------
/** The trapped letter of the scene: blue in every formula. */
export const Trap = createContext('');
const tint = (tex: string, letter: string) => (letter ? tex.replace(/\\text\{[^}]*\}|\\[a-zA-Z]+|[a-zA-Z]/g, (m) => (m === letter ? `\\textcolor{${BLUE}}{${m}}` : m)) : tex);

const Size = createContext(60);
/** A row of maths on one baseline (`mid`: centred, for rows with a Frac); its parts keep their place before they appear. */
export const Row: React.FC<{ x: number; y: number; s?: number; o?: number; c?: boolean; mid?: boolean; children: React.ReactNode }> = ({ x, y, s = 60, o = 1, c, mid, children }) =>
  o <= 0 ? null : (
    <Size.Provider value={s}>
      <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: mid ? 'center' : 'baseline', gap: s * 0.27, whiteSpace: 'nowrap', opacity: o, transform: c ? 'translateX(-50%)' : undefined }}>{children}</div>
    </Size.Provider>
  );
/** Part of a Row: shown from frame a. hl = [from, to]: soft green behind the part being talked about. */
export const P: React.FC<{ t: string; a?: number; col?: string; o?: number; hl?: [number, number]; k?: number }> = ({ t, a = -99, col, o = 1, hl, k = 1 }) => {
  const s = useContext(Size);
  const letter = useContext(Trap);
  const f = useCurrentFrame();
  const h = hl ? ease(f, hl[0], 8) * (1 - ease(f, hl[1], 8)) : 0;
  return <span style={{ opacity: ease(f, a, 8) * o, borderRadius: 14, boxShadow: h ? `0 0 0 8px rgba(12,194,129,${0.2 * h})` : undefined, background: h ? `rgba(12,194,129,${0.2 * h})` : undefined, transform: `scale(${k})` }}><Tex tex={col ? t : tint(t, letter)} size={s} color={col ?? C.ink} /></span>;
};
/** Stacked fraction inside a `mid` Row; top, bar and bottom come one by one. */
export const Frac: React.FC<{ t: string; b: string; a?: number; ab?: number; col?: string; s?: number }> = ({ t, b, a = -99, ab = a, col, s }) => {
  const size = useContext(Size);
  const letter = useContext(Trap);
  const f = useCurrentFrame();
  const z = s ?? size;
  const part = (x: string, at: number) => <span style={{ opacity: ease(f, at, 8), lineHeight: 1.25 }}><Tex tex={col ? x : tint(x, letter)} size={z} color={col ?? C.ink} /></span>;
  return (
    <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
      {part(t, a)}
      <span style={{ alignSelf: 'stretch', height: Math.max(4, z * 0.07), borderRadius: 4, margin: '2px -6px', background: col ?? C.ink, opacity: ease(f, ab - 6, 8) }} />
      {part(b, ab)}
    </span>
  );
};

// ---------- text ----------
type Kind = 'chip' | 'solid' | 'dash';
export const T: React.FC<{ x: number; y: number; s?: number; o?: number; col?: string; c?: boolean; w?: number; k?: Kind; children: React.ReactNode }> = ({ x, y, s = 50, o = 1, col = C.ink, c, w, k, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `${c ? 'translateX(-50%) ' : ''}translateY(${(1 - o) * 14}px)`, fontSize: s, fontWeight: 900, lineHeight: 1.25, whiteSpace: w ? 'normal' : 'nowrap', color: k === 'solid' ? '#fff' : col, ...(k && { background: k === 'solid' ? col : '#fff', border: `5px ${k === 'dash' ? 'dashed' : 'solid'} ${col}`, borderRadius: 20, padding: '4px 24px' }) }}>{children}</div>
  );
/** A letter or formula inside running text. */
export const In: React.FC<{ t: string; s?: number; col?: string }> = ({ t, s = 44, col }) => {
  const letter = useContext(Trap);
  return <Tex tex={col ? t : tint(t, letter)} size={s} color={col ?? C.ink} />;
};
export const Mk: React.FC<{ x?: number; y?: number; ok?: boolean; o: number; s?: number; inline?: boolean }> = ({ x, y, ok, o, s = 60, inline }) =>
  o <= 0 && !inline ? null : (
    <svg width={s} height={s} viewBox="0 0 54 54" style={{ position: inline ? 'static' : 'absolute', left: x, top: y, opacity: o, flex: 'none' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
      <path d={ok ? 'M15 28 L24 37 L40 19' : 'M17 17 L37 37 M37 17 L17 37'} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
export const Card: React.FC<{ x?: number; y: number; w?: number; h: number; o?: number; bar?: string; children?: React.ReactNode }> = ({ x = 100, y, w = 1720, h, o = 1, bar, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o, background: C.card, borderRadius: 26, borderLeft: bar ? `18px solid ${bar}` : undefined, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }}>{children}</div>
  );
export const Num: React.FC<{ n: React.ReactNode; col: string; s?: number }> = ({ n, col, s = 72 }) => (
  <span style={{ width: s, height: s, borderRadius: '50%', background: col, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.68, fontWeight: 900, flex: 'none' }}>{n}</span>
);
export const Head: React.FC<{ x?: number; y: number; n: number; col: string; o?: number; children: React.ReactNode }> = ({ x = 140, y, n, col, o = 1, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}><Num n={n} col={col} />{children}</div>
);

// ---------- answer choices ----------
export const Choice: React.FC<{ l: string; v: React.ReactNode; s?: number; state?: 'ok' | 'dim' | 'red'; vo?: number }> = ({ l, v, s = 56, state, vo = 1 }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, background: state === 'ok' ? OK : state === 'dim' ? '#e3e6ec' : state === 'red' ? '#fde8e8' : C.card, color: state === 'ok' ? '#fff' : state === 'dim' ? '#7d8493' : state === 'red' ? RED : C.ink, border: `4px solid ${state === 'red' ? RED : 'transparent'}`, borderRadius: 18, padding: '0 24px', fontSize: s, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
    <span style={{ opacity: 0.65, fontSize: s * 0.86 }}>{l}</span><span style={{ opacity: vo }}>{v}</span>
  </div>
);
export const Chs: React.FC<{ x: number; y: number; items: string[]; o?: number; right?: number; ri?: number; gap?: number; s?: number }> = ({ x, y, items, o = 1, right = 1e6, ri, gap = 30, s }) => {
  const f = useCurrentFrame();
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: o }}>
      {items.map((v, i) => <Choice key={i} l={'ABCDE'[i]} v={v} s={s} state={f >= right ? (i === ri ? 'ok' : 'dim') : undefined} />)}
    </div>
  );
};

// ---------- drawings ----------
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>{children}</svg>
);
export const Lb: React.FC<{ x: number; y: number; s?: number; col?: string; o?: number; children: React.ReactNode }> = ({ x, y, s = 44, col = C.ink, o = 1, children }) => (
  <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={s} fill={col} opacity={o} textAnchor="middle" dominantBaseline="central">{children}</text>
);
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number; col?: string }> = ({ x1, y1, x2, y2, p, col = C.muted }) => {
  if (p <= 0.15) return null;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const x = x1 + (x2 - x1) * p, y = y1 + (y2 - y1) * p;
  const h = (d: number) => `L ${x - 24 * Math.cos(a + d)} ${y - 24 * Math.sin(a + d)}`;
  return <path d={`M ${x1} ${y1} L ${x} ${y} ${h(0.5)} M ${x} ${y} ${h(-0.5)}`} stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
};
// ---------- the squeeze ----------
/** Tile: a = appears, la = its label appears, wait = left between the walls (amber), ok / no = its test. */
export type Tile = { x: number; t?: string; a?: number; la?: number; wait?: number; ok?: number; no?: number };
/** Wall: slides from s to x at `at` (18 frames), back out at `out`. */
export type Wall = { side: 'l' | 'r'; x: number; at: number; out?: number; s?: number };
/** Number tiles on a rail. A tile a wall has passed turns grey and drops. half = half the tile spacing. lens = [frame, x] stops. */
export const Rail: React.FC<{ y: number; x1?: number; x2?: number; w?: number; h?: number; s?: number; half?: number; wh?: number; tiles: Tile[]; walls?: Wall[]; lens?: [number, number][]; lensOut?: number; lensGap?: [number, number]; o?: number }> = ({ y, x1 = 60, x2 = 1860, w = 90, h = 90, s = 50, half = 60, wh = 150, tiles, walls = [], lens = [], lensOut = 1e6, lensGap, o = 1 }) => {
  const f = useCurrentFrame();
  const letter = useContext(Trap);
  if (o <= 0) return null;
  const pos = walls.map((q) => { const st = q.s ?? (q.side === 'l' ? -20 : 1940); return st + (q.x - st) * ease(f, q.at, 18) * (1 - ease(f, q.out ?? 1e6, 24)); });
  const lx = lens.reduce((p, [t, x], i) => (i ? p + (x - p) * ease(f, t - 6, 10) : x), 0);
  const lo = lens.length ? ease(f, lens[0][0] - 4, 8) * (1 - ease(f, lensOut, 8)) * (lensGap ? 1 - ease(f, lensGap[0], 8) * (1 - ease(f, lensGap[1], 8)) : 1) : 0;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: x1, width: x2 - x1, top: y + h / 2 + 4, height: 6, borderRadius: 3, background: '#d5d9e3' }} />
      {tiles.map(({ x, t = '', a = -99, la = a, wait = 1e6, ok = 1e6, no = 1e6 }) => {
        const g = Math.max(0, ...walls.map((q, i) => Math.min(1, ((q.side === 'l' ? pos[i] - x : x - pos[i]) + 4) / half)));
        const st = f >= ok ? 'ok' : f >= no ? 'no' : f >= wait ? 'wait' : '';
        const mark = Math.min(ok, no);
        const bg = { ok: OK, no: '#fde8e8', wait: '#fff3dc', '': '#fff' }[st];
        const col = { ok: '#fff', no: RED, wait: AMB, '': g > 0.5 ? '#6d7484' : BLUE }[st];
        const up = -20 * beat(f, wait, 1, 14) + 30 * g;
        return (
          <div key={x} style={{ position: 'absolute', left: x - w / 2, top: y - h / 2 + up, width: w, height: h, boxSizing: 'border-box', borderRadius: Math.min(20, w * 0.22), background: bg, border: `${w < 70 ? 4 : 5}px solid ${st ? (st === 'ok' ? OK : col) : g > 0.5 ? '#c9cedb' : '#b9cffa'}`, opacity: ease(f, a, 6) * (1 - 0.6 * g), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {t && <span style={{ opacity: ease(f, la, 6) }}><Tex tex={st || g > 0.5 ? t : tint(t, letter)} size={s} color={col} /></span>}
            {f >= mark && <div style={{ position: 'absolute', right: w < 70 ? -2 : -8, top: w < 70 ? -12 : -24, transform: `scale(${pop(f, mark)})` }}><Mk inline ok={ok <= no} o={1} s={w < 70 ? 30 : 38} /></div>}
          </div>
        );
      })}
      {walls.map((q, i) => <div key={i} style={{ position: 'absolute', left: pos[i] - 7, top: y - wh / 2, width: 14, height: wh, borderRadius: 7, background: C.ink, opacity: ease(f, q.at, 4) * (1 - ease(f, (q.out ?? 1e6) + 10, 12)), boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }} />)}
      {walls.map((q, i) => <Thud key={i} at={q.at + 13} />)}
      {lo > 0 && (
        <svg width={64} height={64} viewBox="0 0 64 64" style={{ position: 'absolute', left: lx - 28, top: y - h / 2 - 86, opacity: lo }}>
          <circle cx={26} cy={26} r={19} fill="#fff" stroke={C.ink} strokeWidth={7} /><path d="M41 41 L57 57" stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};
/** The opening question's three unknown numbers. */
export const Boxes: React.FC<{ v?: (number | string)[]; s?: number; col?: string; sum?: React.ReactNode }> = ({ v = ['?', '?', '?'], s = 110, col = C.ink, sum = 100 }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: s * 0.24, fontSize: s, fontWeight: 900, lineHeight: 1, whiteSpace: 'nowrap', color: C.ink }}>
    {v.map((n, i) => (
      <span key={i} style={{ display: 'contents' }}>
        {i > 0 && <span>+</span>}
        <span style={{ width: s * 1.45, height: s * 1.35, borderRadius: s * 0.24, background: '#fff', border: `${s * 0.05}px solid ${GREY}`, boxSizing: 'border-box', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: col }}>{n}</span>
      </span>
    ))}
    <span>=</span><span>{sum}</span>
  </div>
);

/** One wrong choice: letter and value, how you get it, why it is wrong. */
export const Wrong: React.FC<{ y: number; h?: number; l: string; v: string; a: number; av: number; children?: React.ReactNode }> = ({ y, h = 160, l, v, a, av, children }) => {
  const on = useOn();
  return (
    <>
      <Card y={y} h={h} o={on(a)} bar={RED} />
      <div style={{ position: 'absolute', left: 150, top: y + h / 2 - 41, opacity: on(a) }}><Choice l={l} v={v} state="red" vo={on(av)} /></div>
      {children}
    </>
  );
};
