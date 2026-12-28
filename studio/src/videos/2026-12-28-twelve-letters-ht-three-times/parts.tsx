import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import WORDS from './words.json';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-twelve-letters-ht-three-times';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const L = (s: Scene, i: number, t = 0) => at(s, i, t);

export const HC = '#fbbf24', TC = '#64748b', GRN = '#0cc281', PUR = '#7b61ff', RED = C.red, NEU = '#b6bcc9';
export const EX = 'HHTHTTTHHHTT';
export const PADEX = 'T' + EX + 'H';
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const pulse = (f: number, a: number, d = 22) => ease(f, a, d / 2) * (1 - ease(f, a + d / 2, d / 2));

/** Tile centres (i = 1..n) and gap centres (j = 1..) of a strip. `gap` for padded strips counts the extra gaps. */
export type Lay = { tile: (i: number) => number; gap: (j: number) => number };
export const LAY: Lay = { tile: (i) => 154 + 124 * i, gap: (i) => 216 + 124 * i };
export const PAD: Lay = { tile: LAY.tile, gap: (j) => 92 + 124 * j };
// variant strip (8 tiles, pitch 136); tile 0 / 9 = the extra letters, gap j = padded gap
export const VLAY: Lay = { tile: (i) => 348 + 136 * i, gap: (j) => 280 + 136 * j };

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene frame of a spoken phrase in line i (words.json); throws when the phrase is not in the line. */
export const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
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
export const tcol = (ch: string) => (ch === 'H' ? HC : TC);

/** Gaps (1-based) where the string changes, with the kind of switch. */
export const switches = (s: string) => range(s.length - 1).filter((i) => s[i] !== s[i + 1]).map((i) => ({ g: i + 1, kind: s[i] === 'H' ? 'HT' : 'TH' }));

export const Tile: React.FC<{ cx: number; cy: number; ch?: string; w?: number; dashed?: boolean; o?: number; sx?: number; ring?: string; ringSw?: number }> = ({ cx, cy, ch, w = 108, dashed, o = 1, sx = 1, ring, ringSw = 8 }) => (
  <div style={{ position: 'absolute', left: cx - w / 2, top: cy - w / 2, width: w, height: w, boxSizing: 'border-box', borderRadius: 24, opacity: o, transform: `scaleX(${sx})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: w * 0.66, fontWeight: 900, lineHeight: 1,
    background: dashed ? '#fff' : ch ? tcol(ch) : '#fff', color: dashed ? tcol(ch ?? 'T') : ch === 'H' ? '#3b2a00' : '#fff', border: dashed ? `6px dashed ${ch ? tcol(ch) : NEU}` : ch ? 'none' : `4px solid ${NEU}`, outline: ring ? `${ringSw}px solid ${ring}` : undefined, outlineOffset: 4 }}>
    {ch ?? ''}
  </div>
);

/** A row of tiles for string s; `reveal(i)` (0-based) = frame where tile i shows its letter (before: blank). */
export const Strip: React.FC<{ s: string; lay?: Lay; cy: number; first?: number; reveal?: (i: number) => number; o?: number; dashEnds?: boolean; ringFirstLast?: string }> = ({ s, lay = LAY, cy, first = 1, reveal, o = 1, dashEnds, ringFirstLast }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[...s].map((ch, i) => {
        const dash = dashEnds && (i === 0 || i === s.length - 1);
        const shown = !reveal || f >= reveal(i);
        return <Tile key={i} cx={lay.tile(first + i)} cy={cy} ch={shown ? ch : undefined} dashed={dash} o={dash ? o * 0.9 : o} ring={ringFirstLast && (i === 0 || i === s.length - 1) ? ringFirstLast : undefined} />;
      })}
    </>
  );
};

/** One switch bar in a gap: drops in at `start`, grey until `colorAt`, then green (HT) or purple (TH) with its label. */
export const Bar: React.FC<{ cx: number; cy: number; kind: string; start: number; colorAt?: number; hot?: number; red?: boolean; label?: boolean; end?: number }> = ({ cx, cy, kind, start, colorAt, hot, red, label = true, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const kc = red ? RED : kind === 'HT' ? GRN : PUR;
  const col = colorAt === undefined ? kc : interpolateColors(ease(f, colorAt, 8), [0, 1], [NEU, kc]);
  const lo = colorAt === undefined ? 1 : ease(f, colorAt, 8);
  const p = hot === undefined ? 0 : pulse(f, hot, 16);
  return (
    <>
      <div style={{ position: 'absolute', left: cx - 5 - 3 * p, top: cy - 85 + (1 - o) * -50, width: 10 + 6 * p, height: 170, borderRadius: 6, background: col, opacity: o }} />
      {label && <div style={{ position: 'absolute', left: cx - 55, top: cy - 150, width: 110, textAlign: 'center', fontSize: 48 + 8 * p, fontWeight: 900, color: kc, opacity: o * lo, whiteSpace: 'nowrap' }}>{kind}</div>}
    </>
  );
};

export type BarSpec = { g: number; kind: string; start: number; colorAt?: number; hot?: number; red?: boolean };
export const Bars: React.FC<{ list: BarSpec[]; lay?: Lay; cy: number; end?: number; label?: boolean }> = ({ list, lay = LAY, cy, end, label = true }) => (
  <>{list.map((b) => <Bar key={b.g} cx={lay.gap(b.g)} cy={cy} kind={b.kind} start={b.start} colorAt={b.colorAt} hot={b.hot} red={b.red} end={end} label={label} />)}</>
);

/** Gap markers 1..n: plain when counted, filled (switch) at `swAt`, dashed red hollow (left out) at `outAt`. */
export const Markers: React.FC<{ n: number; lay?: Lay; cy: number; start: (j: number) => number; sw?: { g: number; kind: string }[]; swAt?: number; outAt?: number; end?: number }> = ({ n, lay = LAY, cy, start, sw = [], swAt, outAt, end }) => {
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
        const kc = s ? (s.kind === 'HT' ? GRN : PUR) : NEU;
        return (
          <div key={j} style={{ position: 'absolute', left: lay.gap(j) - 36, top: cy - 36, width: 72, height: 72, boxSizing: 'border-box', borderRadius: '50%', opacity: o, transform: `scale(${0.7 + 0.3 * o})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900,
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
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '22px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: border ? `6px solid ${border}` : undefined, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, fontSize: 46, fontWeight: 700, lineHeight: 1.3 }}>{children}</div>;
};

/** Green rounded outline around tiles a..b (1-based, adjacent) of a strip. */
export const PairBox: React.FC<{ a: number; cy: number; start: number; end?: number; color?: string; lay?: Lay; n?: number; h?: number }> = ({ a, cy, start, end, color = GRN, lay = LAY, n = 2, h = 140 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x0 = lay.tile(a) - 62, x1 = lay.tile(a + n - 1) + 62;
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
  { e: 'H … T', sw: 5, lo: 6, n: 462 },
  { e: 'T … T', sw: 6, lo: 5, n: 462 },
  { e: 'H … H', sw: 6, lo: 5, n: 462 },
  { e: 'T … H', sw: 7, lo: 4, n: 330 },
];
export const COLS = [0, 200, 440, 800];
/** The four-row table. `cell(r, c)` = frame a cell (c: 1 switches, 2 left out, 3 strings) appears at (undefined = blank). */
export const Table: React.FC<{ x: number; y: number; scale?: number; start: number; cell?: (r: number, c: number) => number | undefined; lit?: [number, number, number?][]; endsPulse?: number; strPulse?: number }> = ({ x, y, scale = 1, start, cell, lit = [], endsPulse, strPulse }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const head = ['ends', 'switches', 'left out of 11', 'strings'];
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${scale})`, transformOrigin: 'top left', width: 1000 }}>
      {head.map((h, c) => <div key={c} style={{ position: 'absolute', left: COLS[c], top: 0, fontSize: 48, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{h}</div>)}
      {ROWS.map((r, i) => {
        const lo = Math.max(0, ...lit.filter((l) => l[0] === i).map((lt) => ease(f, lt[1], 8) * (lt[2] === undefined ? 1 : 1 - ease(f, lt[2], 8))));
        const ep = endsPulse === undefined ? 0 : pulse(f, endsPulse, 24);
        const sp = strPulse === undefined ? 0 : pulse(f, strPulse, 24);
        return (
          <div key={i} style={{ position: 'absolute', left: -14, top: 66 + i * 64, width: 1010, height: 60, borderRadius: 16, background: `rgba(12,194,129,${0.2 * lo})`, border: lo > 0 ? `4px solid rgba(12,194,129,${lo})` : '4px solid transparent', boxSizing: 'border-box' }}>
            {[r.e, r.sw, r.lo, r.n].map((v, c) => {
              const at0 = c === 0 ? 0 : cell?.(i, c);
              if (at0 === undefined) return null;
              const co = c === 0 ? 1 : ease(f, at0, 8);
              const big = c === 0 ? 1 + 0.12 * ep : c === 3 ? 1 + 0.15 * sp : 1;
              return <div key={c} style={{ position: 'absolute', left: COLS[c] + 14, top: 2, lineHeight: 1, fontSize: 48, fontWeight: 900, opacity: co, whiteSpace: 'nowrap', transform: `scale(${big})`, transformOrigin: 'left center', color: c === 0 ? (ep > 0.3 ? PUR : C.ink) : c === 3 ? C.green : C.ink }}>{v}</div>;
            })}
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ lamps (porch light)
export const Lamp: React.FC<{ cx: number; cy: number; on: boolean; o?: number; sx?: number; label?: string; w?: number }> = ({ cx, cy, on, o = 1, sx = 1, label, w = 100 }) => (
  <>
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - w * 0.7, width: w, height: w * 1.4, boxSizing: 'border-box', borderRadius: 24, background: '#1e293b', opacity: o, transform: `scaleX(${sx})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: w * 0.56, height: w * 0.56, borderRadius: '50%', background: on ? '#fde047' : '#334155', boxShadow: on ? '0 0 40px 14px rgba(253,224,71,0.55)' : 'none' }} />
    </div>
    {label && <div style={{ position: 'absolute', left: cx - 110, top: cy + w * 0.7 + 30, width: 220, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, opacity: o, whiteSpace: 'nowrap' }}>{label}</div>}
  </>
);

/** The padded strip: 14 tiles (extra T at 154, extra H at 1766, dashed). `reveal(k)` / `blankAt` blank and refill the letters; `fadeAt` fades the extras. */
export const padX = (k: number) => LAY.tile(k);
export const PStrip: React.FC<{ s: string; cy: number; reveal?: (k: number) => number; blankAt?: number; fadeAt?: number; slideT?: number; slideH?: number }> = ({ s, cy, reveal, blankAt, fadeAt, slideT, slideH }) => {
  const f = useCurrentFrame();
  return (
    <>
      {[...s].map((ch, k) => {
        const ext = k === 0 || k === 13;
        const shown = !reveal || blankAt === undefined || f < blankAt || f >= reveal(k);
        let x = padX(k), o = 1;
        if (ext) {
          const st = k === 0 ? slideT : slideH;
          if (st !== undefined) { const p = ease(f, st, 16); x = k === 0 ? 40 + (154 - 40) * p : 1880 + (1766 - 1880) * p; o = p; }
          if (fadeAt !== undefined) o *= 1 - ease(f, fadeAt, 14);
        }
        if (o <= 0) return null;
        return <Tile key={k} cx={x} cy={cy} ch={shown ? ch : undefined} dashed={ext} o={o} />;
      })}
    </>
  );
};

/** One slot of an HT / TH chain: dashed grey when empty, coloured when filled. */
export const Slot: React.FC<{ cx: number; cy: number; kind: string; fillAt?: number; emptyAt?: number; showAt?: number; dash?: string; faint?: boolean }> = ({ cx, cy, kind, fillAt = 0, emptyAt, showAt = 0, dash = NEU }) => {
  const f = useCurrentFrame();
  const o = win(f, showAt);
  const fill = ease(f, fillAt, 8) * (emptyAt === undefined ? 1 : 1 - ease(f, emptyAt, 8));
  const col = kind === 'HT' ? GRN : PUR;
  return (
    <div style={{ position: 'absolute', left: cx - 110, top: cy - 55, width: 220, height: 110, boxSizing: 'border-box', borderRadius: 28, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 66, fontWeight: 900,
      background: fill > 0.5 ? col : '#fff', color: fill > 0.5 ? '#fff' : 'transparent', border: fill > 0.5 ? `6px solid ${col}` : `6px dashed ${dash}` }}>{kind}</div>
  );
};

/** Answer chime at frame `at`. */
export const Chime: React.FC<{ at: number }> = ({ at }) => <Sequence from={at} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>;
