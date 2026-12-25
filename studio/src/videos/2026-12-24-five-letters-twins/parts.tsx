import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-five-letters-twins';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const AMB = C.amber;

// ---------- letter data ----------
export const rowsOf = (s: string): string[] => {
  const out = new Set<string>();
  const go = (rest: string, acc: string) => {
    if (!rest) { out.add(acc); return; }
    for (let i = 0; i < rest.length; i++) go(rest.slice(0, i) + rest.slice(i + 1), acc + rest[i]);
  };
  go(s, '');
  return [...out].sort();
};
export const pairsOf = (s: string) => s.split('').filter((c, i) => i > 0 && s[i - 1] === c).length;
export const groupOf = (s: string) => Math.min(2, pairsOf(s));

// ---------- tiles ----------
const TC: Record<string, { bg: string; bd: string; fg: string }> = {
  A: { bg: 'rgba(12,194,129,0.20)', bd: '#0cc281', fg: '#087a54' },
  B: { bg: 'rgba(123,97,255,0.17)', bd: '#7b61ff', fg: '#5238e0' },
  C: { bg: 'rgba(245,159,10,0.30)', bd: '#f59f0a', fg: '#a35f00' },
  D: { bg: 'rgba(37,99,235,0.15)', bd: '#2563eb', fg: '#1d4ed8' },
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

export type RowP = {
  x: number; y: number; s?: number; gap?: number; l: string; k?: number; o?: number; bars?: number;
  start?: number; stag?: number; drop?: { idx: number; at: number }; ring?: number[];
};
/** A row of letter tiles; red link bars under touching equal letters; optional C that drops in at `drop.idx` (letters left of it). */
export const Row: React.FC<RowP> = ({ x, y, s = 80, gap = 10, l, k = 1, o = 1, bars = 0, start, stag = 4, drop, ring = [] }) => {
  const f = useCurrentFrame();
  const e = drop ? ease(f, drop.at, 14) : 0;
  const d = drop ? ease(f, drop.at, 10) : 0;
  const n = l.length;
  const pitch = s + gap;
  const xs = l.split('').map((_, j) => j * pitch + (drop && j >= drop.idx ? e * pitch : 0));
  const W = (n + (drop ? 1 : 0)) * pitch - gap;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: s, transformOrigin: '0 0', transform: `scale(${k})`, opacity: o }}>
      {l.split('').map((ch, j) => {
        const ap = start === undefined ? 1 : ease(f, start + j * stag, 8);
        return <Tile key={j} x={xs[j]} y={(1 - ap) * 14} s={s} l={ch} o={ap} ring={ring.includes(j) ? C.violet : undefined} />;
      })}
      {drop && <Tile x={drop.idx * pitch} y={-(1 - d) * s * 1.8} s={s} l="C" o={d} />}
      {bars > 0 &&
        l.split('').map((ch, i) => {
          if (i === 0 || l[i - 1] !== ch) return null;
          const split = drop && drop.idx === i;
          const a = i - 1;
          const x0 = xs[a] + s / 2 + s * 0.1;
          const w = xs[i] - xs[a] - s * 0.2;
          const thick = Math.max(8, s * 0.13);
          return (
            <div key={`b${i}`}>
              <div style={{ position: 'absolute', left: x0, width: w, top: s + s * 0.08, height: thick, borderRadius: thick, background: ERR, opacity: bars * (split ? 1 - e : 1) }} />
              {s >= 70 && (
                <div style={{ position: 'absolute', left: x0 + w / 2 - s * 0.2, width: s * 0.4, top: s + s * 0.08 + thick, textAlign: 'center', fontSize: s * 0.42, fontWeight: 900, color: ERR, lineHeight: 1, opacity: bars * (split ? 1 - e : 1) }}>
                  ✕
                </div>
              )}
            </div>
          );
        })}
    </div>
  );
};

/** Row with gaps wide enough for dashed "spots"; `slotW` is the width between tiles (end spots included). */
export const SlotRow: React.FC<{ x: number; y: number; s?: number; slotW: number; l: string; slots?: number; nums?: (k: number) => number; o?: number; bad?: number[]; badAt?: number; sk?: number; start?: number }> = ({
  x, y, s = 76, slotW, l, slots = 0, nums, o = 1, bad = [], badAt = 0, sk, start,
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
        const so = slots * (sk === undefined || k <= sk ? 1 : 0);
        const isBad = bad.includes(k);
        const bo = isBad ? ease(f, badAt, 10) : 0;
        const nm = nums ? nums(k) : 0;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: cx - Math.min(slotW, 40) / 2 + 3, width: Math.min(slotW, 40) - 6, top: (s - sh) / 2, height: sh, borderRadius: 10, border: `4px dashed ${isBad && bo > 0.5 ? ERR : '#b8bfcc'}`, boxSizing: 'border-box', background: isBad ? `rgba(239,67,67,${0.15 * bo})` : 'rgba(255,255,255,0.7)', opacity: so }} />
            {isBad && bo > 0 && <div style={{ position: 'absolute', left: cx - 20, top: s * 0.12, width: 40, textAlign: 'center', fontSize: s * 0.6, fontWeight: 900, color: ERR, opacity: bo }}>✕</div>}
            {nm > 0 && (
              <div style={{ position: 'absolute', left: cx - 30, width: 60, top: s + 10, textAlign: 'center', fontSize: 44, fontWeight: 900, color: k === 0 || k === n ? AMB : VIO, opacity: nm, transform: `translateY(${(1 - nm) * 10}px)` }}>
                {k === 0 || k === n ? 'end' : k}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

// ---------- boxes, text, equations ----------
export const Bin: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; label?: string; ls?: number; fs?: number }> = ({ x, y, w, h, color, start, label, ls = 0, fs = 38 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const lp = label ? ease(f, ls, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, border: `5px dashed ${color}`, background: `${color}10`, opacity: p }}>
      {label && <div style={{ position: 'absolute', left: 16, top: 6, fontSize: fs, fontWeight: 900, color, whiteSpace: 'nowrap', opacity: lp, transform: `translateY(${(1 - lp) * 8}px)` }}>{label}</div>}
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

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, center, children }) => {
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

export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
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

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at, volume = 0.3 }) => (
  <Sequence from={at} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

export const VALS = ['6', '12', '18', '24', '30'];
