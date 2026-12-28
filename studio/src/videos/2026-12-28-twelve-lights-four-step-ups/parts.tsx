import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-twelve-lights-four-step-ups';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = (s: Scene, i: number, t = 0) => at(s, i, t);

export const ONC = '#fbbf24', OFFC = '#64748b', GRN = '#0cc281', PUR = '#7b61ff', RED = C.red, NEU = '#b6bcc9';
/** Rows are strings of 0 (off) and 1 (on). */
export const EX = '011010001101';
export const PADEX = `1${EX}0`;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const pulse = (f: number, a: number, d = 22) => ease(f, a, d / 2) * (1 - ease(f, a + d / 2, d / 2));

/** Tile centres (i = 1..n) and gap centres (j = 1..) of a strip. `gap` for padded strips counts the extra gaps. */
export type Lay = { tile: (i: number) => number; gap: (j: number) => number };
export const LAY: Lay = { tile: (i) => 322 + 116 * (i - 1), gap: (i) => 380 + 116 * (i - 1) };
export const PAD: Lay = { tile: LAY.tile, gap: (j) => 264 + 116 * (j - 1) };
export const VLAY: Lay = { tile: (i) => 554 + 116 * (i - 1), gap: (j) => 496 + 116 * (j - 1) };

/** Switches of a row: gap g (1-based) where the light changes; 'up' = off then on, 'down' = on then off. */
export type Kind = 'up' | 'down';
export const switches = (s: string): { g: number; kind: Kind }[] => range(s.length - 1).filter((i) => s[i] !== s[i + 1]).map((i) => ({ g: i + 1, kind: s[i] === '0' ? 'up' : 'down' }));
const kcol = (k: Kind) => (k === 'up' ? GRN : PUR);
/** Bold arrow (the font's arrow glyph is too thin to read on video). */
export const Arr: React.FC<{ kind: Kind; size: number; color: string }> = ({ kind, size, color }) => (
  <svg width={size * 0.7} height={size} viewBox="0 0 40 56" style={{ display: 'block', transform: kind === 'down' ? 'rotate(180deg)' : undefined }}>
    <path d="M20 52 V14 M6 28 L20 10 L34 28" stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Tile: React.FC<{ cx: number; cy: number; ch?: string; w?: number; h?: number; bulb?: boolean; dashed?: boolean; o?: number; sx?: number; ring?: string; ringSw?: number }> = ({ cx, cy, ch, w = 100, h = w * 1.5, bulb = true, dashed, o = 1, sx = 1, ring, ringSw = 8 }) => {
  const on = ch === '1';
  const word = ch === undefined ? '' : on ? 'on' : 'off';
  const base = ch === undefined ? NEU : on ? ONC : OFFC;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, opacity: o, transform: `scaleX(${sx})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, lineHeight: 1,
      background: dashed || ch === undefined ? '#fff' : base, color: dashed ? (on ? '#b45309' : OFFC) : on ? '#3b2a00' : '#fff', border: dashed ? `6px dashed ${base}` : ch === undefined ? `4px solid ${NEU}` : 'none', outline: ring ? `${ringSw}px solid ${ring}` : undefined, outlineOffset: 4 }}>
      {ch !== undefined && bulb && <div style={{ width: w * 0.46, height: w * 0.46, borderRadius: '50%', background: on ? '#fff7c2' : '#334155', boxShadow: on && !dashed ? '0 0 26px 8px rgba(255,247,194,0.8)' : 'none', border: dashed ? `4px solid ${base}` : 'none', boxSizing: 'border-box' }} />}
      <div style={{ fontSize: 48, fontWeight: 900 }}>{word}</div>
    </div>
  );
};

/** A row of tiles for string s; `reveal(i)` (0-based) = frame where tile i shows its light (before: blank). */
export const Strip: React.FC<{ s: string; lay?: Lay; cy: number; first?: number; reveal?: (i: number) => number; o?: number; ringFirstLast?: string }> = ({ s, lay = LAY, cy, first = 1, reveal, o = 1, ringFirstLast }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[...s].map((ch, i) => {
        const shown = !reveal || f >= reveal(i);
        return <Tile key={i} cx={lay.tile(first + i)} cy={cy} ch={shown ? ch : undefined} o={o} ring={ringFirstLast && (i === 0 || i === s.length - 1) ? ringFirstLast : undefined} />;
      })}
    </>
  );
};

/** One switch bar in a gap: drops in at `start`, grey until `colorAt`, then green arrow up (step up) or purple arrow down (step down). */
export const Bar: React.FC<{ cx: number; cy: number; kind: Kind; start: number; colorAt?: number; hot?: number | number[]; red?: boolean; end?: number }> = ({ cx, cy, kind, start, colorAt, hot, red, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const kc = red ? RED : kcol(kind);
  const col = colorAt === undefined ? kc : interpolateColors(ease(f, colorAt, 8), [0, 1], [NEU, kc]);
  const lo = colorAt === undefined ? 1 : ease(f, colorAt, 8);
  const p = hot === undefined ? 0 : Math.max(...[hot].flat().map((h) => pulse(f, h, 16)));
  return (
    <>
      <div style={{ position: 'absolute', left: cx - 5 - 3 * p, top: cy - 100 + (1 - o) * -50, width: 10 + 6 * p, height: 200, borderRadius: 6, background: col, opacity: o }} />
      <div style={{ position: 'absolute', left: cx - 55, top: cy - 184, width: 110, display: 'flex', justifyContent: 'center', opacity: o * lo }}><Arr kind={kind} size={66 + 10 * p} color={kc} /></div>
    </>
  );
};

export type BarSpec = { g: number; kind: Kind; start: number; colorAt?: number; hot?: number | number[]; red?: boolean };
export const Bars: React.FC<{ list: BarSpec[]; lay?: Lay; cy: number; end?: number }> = ({ list, lay = LAY, cy, end }) => (
  <>{list.map((b) => <Bar key={b.g} cx={lay.gap(b.g)} cy={cy} kind={b.kind} start={b.start} colorAt={b.colorAt} hot={b.hot} red={b.red} end={end} />)}</>
);

/** Gap markers 1..n: plain when counted, filled (switch) at `swAt`, dashed red hollow (left out) at `outAt`. */
export const Markers: React.FC<{ n: number; lay?: Lay; cy: number; start: (j: number) => number; sw?: { g: number; kind: Kind }[]; swAt?: number; outAt?: number; end?: number }> = ({ n, lay = LAY, cy, start, sw = [], swAt, outAt, end }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((k) => {
        const j = k + 1;
        const o = win(f, start(j), end);
        if (o <= 0) return null;
        const s = sw.find((x) => x.g === j);
        const filled = s && swAt !== undefined ? ease(f, swAt, 8) : 0;
        const out = !s && outAt !== undefined ? ease(f, outAt, 8) : 0;
        const kc = s ? kcol(s.kind) : NEU;
        return (
          <div key={j} style={{ position: 'absolute', left: lay.gap(j) - 42, top: cy - 42, width: 84, height: 84, boxSizing: 'border-box', borderRadius: '50%', opacity: o, transform: `scale(${0.7 + 0.3 * o})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900,
            background: filled > 0.5 ? kc : '#fff', color: filled > 0.5 ? '#fff' : out > 0.5 ? RED : C.muted, border: out > 0.5 ? `5px dashed ${RED}` : `4px solid ${filled > 0.5 ? kc : NEU}` }}>{j}</div>
        );
      })}
    </>
  );
};

// ------------------------------------------------------------------ text bits
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 900, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 52, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>{children}</div>;
};

export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 60, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; children: React.ReactNode }> = ({ x, y, w, start, end, border, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '22px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: border ? `6px solid ${border}` : undefined, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, fontSize: 48, fontWeight: 700, lineHeight: 1.3 }}>{children}</div>;
};

/** Thick line under tiles a..b of a strip. */
export const Under: React.FC<{ a: number; b: number; cy: number; start: number; end?: number; color: string }> = ({ a, b, cy, start, end, color }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x0 = LAY.tile(a) - 50;
  return <div style={{ position: 'absolute', left: x0, top: cy - 7, width: LAY.tile(b) + 50 - x0, height: 14, borderRadius: 7, background: color, opacity: o }} />;
};

/** Rounded outline around `n` adjacent tiles starting at tile a (1-based) of a strip. */
export const PairBox: React.FC<{ a: number; cy: number; start: number; end?: number; color?: string; lay?: Lay; n?: number; h?: number }> = ({ a, cy, start, end, color = GRN, lay = LAY, n = 2, h = 192 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x0 = lay.tile(a) - 66, x1 = lay.tile(a + n - 1) + 66;
  return <div style={{ position: 'absolute', left: x0, top: cy - h / 2, width: x1 - x0, height: h, boxSizing: 'border-box', borderRadius: 34, border: `9px solid ${color}`, opacity: o, transform: `scale(${1 + 0.15 * (1 - o)})` }} />;
};

export const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0.01 && <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '12px 52px', fontSize: 100, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{text}</div>}
    </>
  );
};

// ------------------------------------------------------------------ the case table
export const ROWS = [
  { e: 'off … on', sw: 7, lo: 4, n: 330 },
  { e: 'off … off', sw: 8, lo: 3, n: 165 },
  { e: 'on … on', sw: 8, lo: 3, n: 165 },
  { e: 'on … off', sw: 9, lo: 2, n: 55 },
];
export const COLS = [0, 275, 500, 850];
/** The four-row table. `cell(r, c)` = frame a cell (c: 1 switches, 2 left out, 3 rows) appears at (undefined = blank). */
export const Table: React.FC<{ x: number; y: number; scale?: number; start: number; cell?: (r: number, c: number) => number | undefined; lit?: [number, number, number?][]; endsPulse?: number; strPulse?: number }> = ({ x, y, scale = 1, start, cell, lit = [], endsPulse, strPulse }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const head = ['ends', 'switches', 'left out of 11', 'rows'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${scale})`, transformOrigin: 'top left', width: 960 }}>
      {head.map((h, c) => <div key={c} style={{ position: 'absolute', left: COLS[c] + 4, top: 0, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', lineHeight: 1.1 }}>{h}</div>)}
      {ROWS.map((r, i) => {
        const lo = Math.max(0, ...lit.filter((l) => l[0] === i).map((l) => win(f, l[1], l[2])));
        const ep = endsPulse === undefined ? 0 : pulse(f, endsPulse, 24);
        const sp = strPulse === undefined ? 0 : pulse(f, strPulse, 24);
        return (
          <div key={i} style={{ position: 'absolute', left: -14, top: 60 + i * 60, width: 970, height: 58, borderRadius: 16, background: `rgba(12,194,129,${0.2 * lo})`, border: lo > 0 ? `4px solid rgba(12,194,129,${lo})` : '4px solid transparent', boxSizing: 'border-box' }}>
            {[r.e, r.sw, r.lo, r.n].map((v, c) => {
              const at0 = c === 0 ? 0 : cell?.(i, c);
              if (at0 === undefined) return null;
              const co = c === 0 ? 1 : ease(f, at0, 8);
              const big = c === 0 ? 1 + 0.12 * ep : c === 3 ? 1 + 0.15 * sp : 1;
              return <div key={c} style={{ position: 'absolute', left: COLS[c] + 14, top: -2, lineHeight: 1.1, fontSize: 48, fontWeight: 900, opacity: co, whiteSpace: 'nowrap', transform: `scale(${big})`, transformOrigin: 'left center', color: c === 0 ? (ep > 0.3 ? PUR : C.ink) : c === 3 ? C.green : C.ink }}>{v}</div>;
            })}
          </div>
        );
      })}
    </div>
  );
};

/** The padded strip: 14 tiles (extra on at x0, extra off at x1, dashed). `reveal(k)` / `blankAt` blank and refill the lights; `fadeAt` fades the extras. */
export const PStrip: React.FC<{ s: string; cy: number; lay?: Lay; x0?: number; x1?: number; reveal?: (k: number) => number; blankAt?: number; fadeAt?: number; slide0?: number; slide1?: number }> = ({ s, cy, lay = LAY, x0 = 206, x1 = 1714, reveal, blankAt, fadeAt, slide0, slide1 }) => {
  const f = useCurrentFrame();
  const last = s.length - 1;
  return (
    <>
      {[...s].map((ch, k) => {
        const ext = k === 0 || k === last;
        const shown = !reveal || blankAt === undefined || f < blankAt || f >= reveal(k);
        let x = ext ? (k === 0 ? x0 : x1) : lay.tile(k), o = 1;
        if (ext) {
          const st = k === 0 ? slide0 : slide1;
          if (st !== undefined) { const p = ease(f, st, 16); x = k === 0 ? x0 - 170 + 170 * p : x1 + 170 - 170 * p; o = p; }
          if (fadeAt !== undefined) o *= 1 - ease(f, fadeAt, 14);
        }
        if (o <= 0) return null;
        return <Tile key={k} cx={x} cy={cy} ch={shown ? ch : undefined} dashed={ext} o={o} />;
      })}
    </>
  );
};

/** One slot of a step chain: dashed grey when empty, coloured arrow when filled. */
export const Slot: React.FC<{ cx: number; cy: number; kind: Kind; fillAt?: number; emptyAt?: number; showAt?: number; dash?: string }> = ({ cx, cy, kind, fillAt = 0, emptyAt, showAt = 0, dash = NEU }) => {
  const f = useCurrentFrame();
  const o = win(f, showAt);
  const fill = ease(f, fillAt, 8) * (emptyAt === undefined ? 1 : 1 - ease(f, emptyAt, 8));
  const col = kcol(kind);
  return (
    <div style={{ position: 'absolute', left: cx - 75, top: cy - 55, width: 150, height: 110, boxSizing: 'border-box', borderRadius: 28, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', 
      background: fill > 0.5 ? col : '#fff', border: fill > 0.5 ? `6px solid ${col}` : `6px dashed ${dash}` }}><Arr kind={kind} size={70} color={fill > 0.5 ? '#fff' : 'transparent'} /></div>
  );
};
