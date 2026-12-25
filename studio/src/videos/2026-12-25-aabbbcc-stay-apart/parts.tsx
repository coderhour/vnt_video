import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-aabbbcc-stay-apart';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const AMB = C.amber;
export const GREY = '#8a91a0';

// ---------- tiles (centre-based) ----------
const TC: Record<string, { bg: string; bd: string; fg: string }> = {
  A: { bg: 'rgba(12,194,129,0.20)', bd: '#0cc281', fg: '#087a54' },
  B: { bg: 'rgba(123,97,255,0.17)', bd: '#7b61ff', fg: '#5238e0' },
  C: { bg: 'rgba(245,159,10,0.30)', bd: '#f59f0a', fg: '#7a4700' },
};

export const Tile: React.FC<{ cx: number; cy: number; s?: number; l: string; o?: number; sc?: number; glow?: number; ring?: string }> = ({ cx, cy, s = 120, l, o = 1, sc = 1, glow = 0, ring }) => {
  const c = TC[l];
  if (o < 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute', left: cx - s / 2, top: cy - s / 2, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.22, background: c.bg,
        border: `${Math.max(2, s * 0.05)}px solid ${c.bd}`, color: c.fg, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: s * 0.68, fontWeight: 900, opacity: o, transform: `scale(${sc})`,
        boxShadow: glow > 0 ? `0 0 ${glow * 36}px ${glow * 10}px ${c.bd}88` : ring ? `0 0 0 ${Math.max(4, s * 0.07)}px ${ring}` : undefined,
      }}
    >
      {l}
    </div>
  );
};

/** Red bracket under a horizontal span (x0..x1 at y); `ok` turns it green. */
export const Brk: React.FC<{ x0: number; x1: number; y: number; o?: number; ok?: number; h?: number; size?: number }> = ({ x0, x1, y, o = 1, ok = 0, h = 16, size = 6 }) => {
  if (o < 0.01) return null;
  const col = ok > 0.5 ? OK : ERR;
  return <div style={{ position: 'absolute', left: x0, width: x1 - x0, top: y, height: h, borderBottom: `${size}px solid ${col}`, borderLeft: `${size}px solid ${col}`, borderRight: `${size}px solid ${col}`, borderRadius: '0 0 10px 10px', boxSizing: 'border-box', opacity: o }} />;
};

export type Tf = { dx?: number; dy?: number; o?: number; sc?: number };
/** A finished row of tiles side by side, centred on cx; brackets under every touching equal pair. */
export const FRow: React.FC<{ cx: number; cy: number; l: string; s?: number; o?: number; bars?: number; ok?: number; start?: number; stag?: number; tf?: (i: number, ch: string) => Tf; ring?: number[]; only?: number[] }> = ({ cx, cy, l, s = 120, o = 1, bars = 0, ok = 0, start, stag = 4, tf, ring = [] }) => {
  const f = useCurrentFrame();
  const n = l.length;
  const pitch = s + s / 6;
  const xs = l.split('').map((_, i) => cx + pitch * (i - (n - 1) / 2));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o, pointerEvents: 'none' }}>
      {l.split('').map((ch, i) => {
        const ap = start === undefined ? 1 : ease(f, start + i * stag, 8);
        const t = tf ? tf(i, ch) : {};
        return <Tile key={i} cx={xs[i] + (t.dx ?? 0)} cy={cy + (1 - ap) * 14 + (t.dy ?? 0)} s={s} l={ch} o={ap * (t.o ?? 1)} sc={t.sc ?? 1} ring={ring.includes(i) ? VIO : undefined} />;
      })}
      {bars > 0 && l.split('').map((ch, i) => (i > 0 && l[i - 1] === ch ? <Brk key={i} x0={xs[i - 1] - s * 0.42} x1={xs[i] + s * 0.42} y={cy + s / 2 + 8} o={bars} ok={ok} h={Math.max(10, s * 0.14)} size={Math.max(4, s * 0.05)} /> : null))}
    </div>
  );
};

// ---------- open row: 4 letters, 5 gaps ----------
export const GX = [400, 680, 960, 1240, 1520];
export const LX = [540, 820, 1100, 1380];
export const OY = 400;

export const LockIcon: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string }> = ({ x, y, o = 1, size = 56, color = GREY }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: o }}>
    <rect x={5} y={11} width={14} height={10} rx={2.5} fill={color} />
    <path d="M8 11 V8 a4 4 0 0 1 8 0 V11" stroke={color} strokeWidth={2.4} fill="none" />
  </svg>
);

export type SlotEv = { g: number; kind: 'open' | 'inside' | 'end' | 'x' | 'lock' | 'none'; at: number };
export type BEv = { g: number; at: number; hide?: number };
export type BrkEv = { i: number; at: number; ok?: number; hide?: number };

/** Open row: letters (4), the 5 gaps with their states, B tiles dropping into gaps, brackets under touching letters. */
export const OpenRow: React.FC<{ letters: string; y?: number; o?: number; spread?: number; slots?: SlotEv[]; bs?: BEv[]; brk?: BrkEv[]; bsz?: number; only?: boolean }> = ({ letters, y = OY, o = 1, spread = 1, slots = [], bs = [], brk = [] }) => {
  const f = useCurrentFrame();
  const lx = (i: number) => 960 + (i - 1.5) * 140 + (LX[i] - (960 + (i - 1.5) * 140)) * spread;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {GX.map((gx, k) => {
        const evs = slots.filter((e) => e.g === k + 1 && f >= e.at);
        const e = evs[evs.length - 1];
        if (!e || e.kind === 'none') return null;
        const p = ease(f, e.at, 10);
        const filled = bs.some((b) => b.g === k + 1 && f >= b.at && (b.hide === undefined || f < b.hide));
        const col = e.kind === 'inside' ? VIO : e.kind === 'end' ? AMB : '#b8bfcc';
        return (
          <div key={k} style={{ opacity: p }}>
            {e.kind !== 'lock' && !filled && (
              <div style={{ position: 'absolute', left: gx - 48, top: y - 60, width: 96, height: 120, borderRadius: 16, boxSizing: 'border-box', border: `${e.kind === 'x' ? 4 : 5}px ${e.kind === 'x' ? 'solid' : 'dashed'} ${col}`, background: e.kind === 'x' ? 'rgba(138,145,160,0.18)' : e.kind === 'open' ? 'rgba(255,255,255,0.7)' : `${col}22` }} />
            )}
            {e.kind === 'x' && !filled && <div style={{ position: 'absolute', left: gx - 40, top: y - 40, width: 80, textAlign: 'center', fontSize: 70, fontWeight: 900, color: GREY, lineHeight: '80px' }}>✗</div>}
            {e.kind === 'lock' && <LockIcon x={gx} y={y - 100} />}
          </div>
        );
      })}
      {letters.split('').map((ch, i) => <Tile key={i} cx={lx(i)} cy={y} l={ch} />)}
      {bs.map((b, j) => {
        const p = ease(f, b.at, 14);
        const h = b.hide === undefined ? 1 : 1 - ease(f, b.hide, 8);
        return <Tile key={j} cx={GX[b.g - 1]} cy={y - (1 - p) * 230} l="B" o={p * h} />;
      })}
      {brk.map((e, j) => {
        const p = ease(f, e.at, 10) * (e.hide === undefined ? 1 : 1 - ease(f, e.hide, 8));
        return <Brk key={j} x0={lx(e.i) - 52} x1={lx(e.i + 1) + 52} y={y + 70} o={p} ok={e.ok !== undefined ? ease(f, e.ok, 8) : 0} />;
      })}
    </div>
  );
};

// ---------- ten/six mini strips of five gap cells ----------
/** `cells`: per gap 'B' | 'x' | 'L' (locked, holds B). */
export const Strip: React.FC<{ x: number; y: number; cells: string; s?: number; o?: number; hl?: number }> = ({ x, y, cells, s = 40, o = 1, hl = 0 }) => {
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, display: 'flex', gap: 4, padding: 4, borderRadius: 10, background: hl > 0 ? 'rgba(123,97,255,0.14)' : undefined }}>
      {cells.split('').map((c, i) =>
        c === 'x' ? (
          <div key={i} style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.22, background: 'rgba(138,145,160,0.2)', border: '3px solid #b8bfcc', color: GREY, fontSize: s * 0.7, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✗</div>
        ) : (
          <div key={i} style={{ width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.22, background: TC.B.bg, border: `${c === 'L' ? 5 : 3}px solid ${c === 'L' ? C.ink : TC.B.bd}`, color: TC.B.fg, fontSize: s * 0.68, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>B</div>
        ),
      )}
    </div>
  );
};

// ---------- three-lane board (full) + compact strip ----------
export const LANES = [['ACAC', 'CACA'], ['ACCA', 'CAAC'], ['AACC', 'CCAA']];
export const LANE_NAMES = ['0 touching', '1 touching', '2 touching'];
const FULL = (j: number, r: number) => ({ cx: 820 + r * 520, cy: 260 + j * 200, s: 100 });
const STRIP = (j: number, r: number) => ({ cx: [400, 920, 1440][j], cy: 712 + r * 74, s: 50 });

/** `m`: frame the full board shrinks into the bottom strip (-1 = already a strip, 1e9 = stays full). `lab`: frames the "N each" labels appear. */
export const Board: React.FC<{ from?: number; stag?: number; m?: number; lab?: [number, number, number]; o?: number; labels?: string[]; full?: boolean }> = ({ from = 0, stag = 5, m = -1, lab = [1e9, 1e9, 1e9], o = 1, labels = ['10 each', '6 each', '3 each'] }) => {
  const f = useCurrentFrame();
  const mp = m < 0 ? 1 : ease(f, m, 26);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {LANES.map((rows, j) => {
        const full = FULL(j, 0);
        return (
          <div key={j}>
            {rows.map((l, r) => {
              const a = FULL(j, r);
              const b = STRIP(j, r);
              const ap = m < 0 ? 1 : ease(f, from + (j * 2 + r) * stag, 10);
              const cx = a.cx + (b.cx - 70 - a.cx) * mp;
              const cy = a.cy + (b.cy - a.cy) * mp;
              const s = a.s + (b.s - a.s) * mp;
              return <FRow key={r} cx={cx} cy={cy + (1 - ap) * -60} l={l} s={s} o={ap} bars={1} />;
            })}
            <div style={{ position: 'absolute', left: 90, top: full.cy - 28, fontSize: 48, fontWeight: 900, color: j === 0 ? GRN : j === 1 ? AMB : ERR, opacity: (1 - mp) * (m < 0 ? 0 : 1) * ease(f, from + j * stag * 2, 10), whiteSpace: 'nowrap' }}>{LANE_NAMES[j]}</div>
            <div style={{ position: 'absolute', left: [400, 920, 1440][j] - 70 - 110, width: 220, top: 632, textAlign: 'center', fontSize: 34, fontWeight: 800, color: GREY, opacity: mp * (m < 0 ? 1 : ease(f, m + 10, 10)) }}>{LANE_NAMES[j]}</div>
            <div style={{ position: 'absolute', left: [400, 920, 1440][j] + 70, top: 722, fontSize: 52, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', opacity: ease(f, lab[j], 12), transform: `translateX(${(1 - ease(f, lab[j], 12)) * -14}px)` }}>{labels[j]}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- text helpers ----------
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
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 48, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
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

export const VALS = ['30', '38', '42', '60', '210'];
