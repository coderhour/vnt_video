import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import type { Scene } from '../../lib/Explainer';
import WORDS from './words.json';

export const SLUG = '2026-12-28-eight-letters-two-c-tiles';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const AMB = C.amber;
export const GREY = '#8a91a0';

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (throws if it is not there). */
export const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of single words in order (other words in between are skipped). */
export const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
export const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- letter data ----------
export const rowsOf = (s: string): string[] => {
  const out = new Set<string>();
  const go = (rest: string, acc: string) => {
    if (!rest) { out.add(acc); return; }
    for (let i = 0; i < rest.length; i++) go(rest.slice(0, i) + rest.slice(i + 1), acc + rest[i]);
  };
  go(s, "");
  return [...out].sort();
};
export const pairsOf = (s: string) => s.split('').filter((c, i) => i > 0 && s[i - 1] === c).length;
/** bin index: 0, 1, 2 touching pairs, 3 = three or more */
export const groupOf = (s: string) => Math.min(3, pairsOf(s));

// ---------- tiles ----------
const TC: Record<string, { bg: string; bd: string; fg: string }> = {
  A: { bg: 'rgba(12,194,129,0.20)', bd: '#0cc281', fg: '#087a54' },
  B: { bg: 'rgba(123,97,255,0.17)', bd: '#7b61ff', fg: '#5238e0' },
  C: { bg: 'rgba(245,159,10,0.30)', bd: '#f59f0a', fg: '#a35f00' },
  '?': { bg: 'transparent', bd: '#b8bfcc', fg: '#8a91a0' },
};

export const Tile: React.FC<{ x: number; y: number; s?: number; l: string; o?: number; sc?: number; glow?: number; dashed?: boolean; h?: number; ring?: string }> = ({
  x, y, s = 84, l, o = 1, sc = 1, glow = 0, dashed, h, ring,
}) => {
  const c = TC[l] ?? TC.A;
  dashed = dashed || l === '?';
  return (
    <div
      style={{
        position: 'absolute', left: x, top: y, width: s, height: h ?? s, boxSizing: 'border-box',
        borderRadius: s * 0.22, background: dashed ? 'transparent' : c.bg,
        border: `${Math.max(2, s * 0.05)}px ${dashed ? 'dashed' : 'solid'} ${c.bd}`, color: c.fg,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.62, fontWeight: 900,
        opacity: o, transform: `scale(${sc})`,
        boxShadow: glow > 0 ? `0 0 ${glow * 36}px ${glow * 10}px rgba(245,159,10,${0.55 * glow})` : ring ? `0 0 0 ${Math.max(4, s * 0.07)}px ${ring}` : undefined,
      }}
    >
      {l}
    </div>
  );
};

export type Drop = { idx: number; at: number; ring?: string };
export type RowP = {
  x: number; y: number; s?: number; gap?: number; l: string; k?: number; o?: number; bars?: number;
  start?: number; stag?: number; drop?: Drop | Drop[]; ring?: number[]; ccBars?: number; green?: boolean;
};
/** A row of letter tiles; red bars under touching equal letters; C tiles that drop in at `drop.idx` (letters left of it).
 *  `green`: a pair that a C splits keeps a green bar and a check instead of vanishing. `ccBars`: red bar under two C tiles dropped into one spot. */
export const Row: React.FC<RowP> = ({ x, y, s = 80, gap = 10, l, k = 1, o = 1, bars = 0, start, stag = 4, drop, ring = [], ccBars = 0, green }) => {
  const f = useCurrentFrame();
  const ds = (drop === undefined ? [] : Array.isArray(drop) ? drop : [drop]).slice().sort((a, b) => a.idx - b.idx || a.at - b.at);
  const es = ds.map((d) => ease(f, d.at, 14));
  const n = l.length;
  const pitch = s + gap;
  const shift = (j: number) => ds.reduce((a, d, m) => a + (j >= d.idx ? es[m] : 0), 0);
  const xs = l.split('').map((_, j) => (j + shift(j)) * pitch);
  const W = (n + ds.length) * pitch - gap;
  const ap = (j: number) => (start === undefined ? 1 : ease(f, start + j * stag, 8));
  const dropX = (m: number) => (ds[m].idx + es.slice(0, m).reduce((a, e) => a + e, 0)) * pitch;
  const thick = Math.max(8, s * 0.13);
  const bar = (x0: number, w: number, a: number, key: string, col: string, mark: string) => (
    <div key={key}>
      <div style={{ position: 'absolute', left: x0, width: w, top: s + s * 0.08, height: thick, borderRadius: thick, background: col, opacity: a }} />
      {s >= 70 && (
        <div style={{ position: 'absolute', left: x0 + w / 2 - s * 0.2, width: s * 0.4, top: s + s * 0.08 + thick, textAlign: 'center', fontSize: s * 0.42, fontWeight: 900, color: col, lineHeight: 1, opacity: a }}>{mark}</div>
      )}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: s, transformOrigin: '0 0', transform: `scale(${k})`, opacity: o }}>
      {l.split('').map((ch, j) => {
        return <Tile key={j} x={xs[j]} y={(1 - ap(j)) * 14} s={s} l={ch} o={ap(j)} ring={ring.includes(j) ? C.violet : undefined} />;
      })}
      {ds.map((d, m) => {
        const dd = ease(f, d.at, 10);
        return <Tile key={`c${m}`} x={dropX(m)} y={-(1 - dd) * s * 1.8} s={s} l="C" o={dd} ring={d.ring} />;
      })}
      {bars > 0 &&
        l.split('').map((ch, i) => {
          if (i === 0 || l[i - 1] !== ch) return null;
          const m = ds.findIndex((d) => d.idx === i);
          const a = i - 1;
          const x0 = xs[a] + s / 2 + s * 0.1;
          const w = xs[i] - xs[a] - s * 0.2;
          if (m >= 0 && green) return bar(x0, w, ap(i) * bars * es[m], `b${i}`, OK, '✓');
          return bar(x0, w, ap(i) * bars * (m >= 0 ? 1 - es[m] : 1), `b${i}`, ERR, '✕');
        })}
      {ccBars > 0 && ds.length === 2 && ds[0].idx === ds[1].idx && bar(dropX(0) + s / 2 + s * 0.1, pitch - s * 0.2, ccBars, 'cc', ERR, '✕')}
    </div>
  );
};

/** Row with gaps wide enough for dashed "spots"; `slotW` is the width between tiles (end spots included). `lit`: spots tinted green. */
export const SlotRow: React.FC<{ x: number; y: number; s?: number; slotW: number; l: string; slots?: number; nums?: (k: number) => string | null; o?: number; start?: number; lit?: (k: number) => number; used?: number[]; numSize?: number }> = ({
  x, y, s = 76, slotW, l, slots = 0, nums, o = 1, start, lit, used = [], numSize = 52,
}) => {
  const f = useCurrentFrame();
  const n = l.length;
  const pitch = s + slotW;
  const sh = s * 0.7;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      {l.split('').map((ch, j) => {
        const ap = start === undefined ? 1 : ease(f, start + j * 4, 8);
        return <Tile key={j} x={slotW + j * pitch} y={(1 - ap) * 14} s={s} l={ch} o={ap} />;
      })}
      {Array.from({ length: n + 1 }, (_, k) => {
        const cx = k * pitch + slotW / 2;
        const w = Math.min(slotW, 56);
        const lt = lit ? lit(k) : 0;
        const u = used.includes(k);
        const nm = nums ? nums(k) : null;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: cx - w / 2, width: w, top: (s - sh) / 2, height: sh, borderRadius: 10, border: `4px dashed ${lt > 0.5 ? GRN : u ? GREY : '#b8bfcc'}`, boxSizing: 'border-box', background: u ? 'rgba(138,145,160,0.35)' : lt > 0 ? `rgba(12,194,129,${0.35 * lt})` : 'rgba(255,255,255,0.7)', opacity: slots }} />
            {nm && (
              <div style={{ position: 'absolute', left: cx - 40, width: 80, top: s + 10, textAlign: 'center', fontSize: numSize, fontWeight: 900, color: nm === 'end' ? AMB : VIO }}>{nm}</div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- boxes, text, equations ----------
export const Bin: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; label?: string; ls?: number; fs?: number; lo?: number; hot?: number }> = ({ x, y, w, h, color, start, label, ls = 0, fs = 48, lo = 1, hot = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const lp = label ? ease(f, ls, 12) * lo : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, border: `${5 + 3 * hot}px dashed ${color}`, background: `${color}${hot > 0.5 ? '28' : '10'}`, opacity: p }}>
      {label && <div style={{ position: 'absolute', left: 16, top: 2, fontSize: fs, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: lp, transform: `translateY(${(1 - lp) * 8}px)` }}>{label}</div>}
    </div>
  );
};

export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: ease(f, start, 14), ...style }}>
      {children}
    </div>
  );
};

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 48, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 48, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 64, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** An equation built from parts [tex, frame, color?]: each part fades in at its own frame (a total shows only when said). */
export const Eqn: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; center?: boolean }> = ({ x, y, parts, size = 72, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'baseline', gap: size * 0.1, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      {parts.map(([t, st, col], i) => (
        <div key={i} style={{ opacity: ease(f, st, 10), transform: `translateY(${(1 - ease(f, st, 10)) * 12}px)` }}>
          <Tex tex={/^(\+|\\times|=)/.test(t) ? `{}${t}` : t} size={size} color={col} />
        </div>
      ))}
    </div>
  );
};

export const MarkIcon: React.FC<{ ok: boolean; size?: number; x?: number; y?: number; start?: number }> = ({ ok, size = 54, x, y, start = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <svg width={size} height={size} viewBox="0 0 54 54" style={{ position: x !== undefined ? 'absolute' : undefined, left: x, top: y, opacity: p, flex: '0 0 auto' }}>
      <circle cx={27} cy={27} r={27} fill={ok ? OK : ERR} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

/** Green check + 48 px label. */
export const Ok: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, fontSize: 52, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <MarkIcon ok size={60} />
      {children}
    </div>
  );
};

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.25 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** Round-rect answer badge with chime. */
export const Badge: React.FC<{ x: number; y: number; text: string; start: number }> = ({ x, y, text, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime at={start} volume={0.3} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 60, padding: '10px 50px', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{text}</div>
      )}
    </>
  );
};

export const VALS = ['42', '66', '70', '74', '148'];
