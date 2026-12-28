import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-twelve-times-divisor-count';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const PINK = '#ec4899';
export const PRIME: Record<number, string> = { 2: C.blue, 3: C.amber, 5: PINK };

// ---------- show/hide window ----------
export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, transform: `translateY(${(1 - o) * 24}px)`, ...style, opacity: o }}>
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

export const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>
  );
};

/** KaTeX line at (x, y); `center` puts x at the middle. */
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

/** Answer reveal badge (rounded, wider than lib Answer so "D: 240" fits). Chime is separate (end of the line). */
export const Badge: React.FC<{ x: number; y: number; start: number; text: string }> = ({ x, y, start, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 215, top: y - 100, width: 430, height: 200, borderRadius: 48, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 112, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

// ---------- prime tiles ----------
export const Tile: React.FC<{ x: number; y: number; p: number; start: number; end?: number; size?: number; blank?: boolean; dashed?: boolean }> = ({ x, y, p, start, end, size = 100, blank, dashed }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: size * 0.2, background: dashed ? 'transparent' : PRIME[p], border: dashed ? `4px dashed ${C.muted}` : undefined, boxSizing: 'border-box', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, size * 0.62), fontWeight: 900, opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
      {!blank && !dashed ? p : ''}
    </div>
  );
};

/** A row of prime tiles: ps = [2,2,3,...]; tile k appears at at[k]. Returns the width used via `step`. */
export const TileRow: React.FC<{ x: number; y: number; ps: number[]; at: (k: number) => number; size?: number; gap?: number; end?: number }> = ({ x, y, ps, at: a, size = 100, gap = 12, end }) => (
  <>
    {ps.map((p, k) => <Tile key={k} x={x + k * (size + gap)} y={y} p={p} start={a(k)} size={size} end={end} />)}
  </>
);

// ---------- target table ----------
export type TRow = { c: number; needAt?: number; need?: number; has?: number; hasAt?: number; ok?: boolean; mark?: boolean; okGlowAt?: number };
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** Choice | needs | has. p = 0 big and centred, p = 1 small in the top-right corner. */
export const TargetTable: React.FC<{ rows: TRow[]; hdr: string; p: number; showAt: number; hdrSwapAt: number; markAt?: number; instant?: boolean }> = ({ rows, hdr, p, showAt, hdrSwapAt, markAt = 1e9, instant }) => {
  const f = useCurrentFrame();
  const left = lerp(680, 1380, p);
  const top = lerp(190, 110, p);
  const rowH = lerp(92, 64, p);
  const fs = lerp(60, 48, p);
  const hh = lerp(64, 58, p);
  const wc = lerp(260, 170, p);
  const wn = lerp(300, 170, p);
  const wh = lerp(0, 150, p);
  const total = wc + wn + wh;
  const hs = 48;
  const sw = ease(f, hdrSwapAt, 10);
  return (
    <>
      <div style={{ position: 'absolute', left, top, width: total, height: hh, display: 'flex', alignItems: 'center', fontSize: hs, fontWeight: 800, color: C.muted, opacity: instant ? 1 : ease(f, showAt, 10) }}>
        <div style={{ width: wc, textAlign: 'center' }}>choice</div>
        <div style={{ width: wn, textAlign: 'center', position: 'relative', color: VIO, height: hh }}>
          <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 1 - sw }}>{hdr}</span>
          <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: sw }}>needs</span>
        </div>
        <div style={{ width: wh, textAlign: 'center', opacity: p, overflow: 'hidden', whiteSpace: 'nowrap' }}>has</div>
      </div>
      {rows.map((r, i) => {
        const o = instant ? 1 : ease(f, showAt + i * 4, 10);
        const nO = ease(f, r.needAt ?? 1e9, 10);
        const hO = ease(f, r.hasAt ?? 1e9, 10);
        const test = r.mark ? ease(f, markAt, 10) : 0;
        const green = r.ok && hO > 0.5;
        const glow = r.okGlowAt === undefined ? 0 : ease(f, r.okGlowAt, 12);
        return (
          <div key={i} style={{ position: 'absolute', left, top: top + hh + i * rowH, width: total, height: rowH - 8, boxSizing: 'border-box', display: 'flex', alignItems: 'center', background: C.card, borderRadius: 16, border: green ? `5px solid ${OK}` : test > 0.5 ? `5px solid ${C.ink}` : `3px solid ${C.line}`, boxShadow: green ? `0 0 ${24 * glow}px rgba(33,196,93,${0.5 * glow})` : undefined, opacity: o, fontSize: fs, fontWeight: 900 }}>
            <div style={{ width: wc, textAlign: 'center' }}>{r.c}</div>
            <div style={{ width: wn, textAlign: 'center', color: VIO, opacity: nO }}>{r.need}</div>
            <div style={{ width: wh, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: r.ok ? OK : ERR, opacity: hO * p, overflow: 'hidden' }}>
              {r.has}
              <MarkIcon ok={!!r.ok} size={fs * 0.7} start={r.hasAt ?? 1e9} />
            </div>
          </div>
        );
      })}
      {markAt < 1e9 && (
        <div style={{ position: 'absolute', left: left + total + 24, top: top + hh + 3 * rowH + rowH / 2 - 28, fontSize: 48, fontWeight: 800, color: C.ink, whiteSpace: 'nowrap', opacity: ease(f, markAt, 10) * (1 - p) }}>test first</div>
      )}
    </>
  );
};

// ---------- pair ladder ----------
export type Pair = { col: number; a: number; b: number; at: number; small?: boolean; flashAt?: number; dim?: number; cross?: number; color?: string; noX?: boolean };
export const Ladder: React.FC<{ pairs: Pair[]; x0?: number; y0?: number; dx?: number; dy?: number; r?: number; rs?: number; glowAt?: number; glowEnd?: number }> = ({ pairs, x0 = 150, y0 = 340, dx = 120, dy = 180, r = 48, rs = 22, glowAt, glowEnd }) => {
  const f = useCurrentFrame();
  const g = glowAt === undefined ? 0 : ease(f, glowAt, 12) * (glowEnd === undefined ? 1 : 1 - ease(f, glowEnd, 12));
  return (
    <>
      {g > 0.01 && (
        <div style={{ position: 'absolute', left: x0 - r - 20, top: y0 + dy - r - 18, width: dx * 9 + 2 * r + 40, height: 2 * r + 36, borderRadius: 40, background: `rgba(60,131,246,${0.12 * g})`, border: `4px solid rgba(60,131,246,${0.7 * g})` }} />
      )}
      <Stage>
        {pairs.map((q, k) => {
          const o = ease(f, q.at, 10);
          if (o < 0.01) return null;
          const x = x0 + q.col * dx;
          const rr = q.small ? rs : r;
          const fl = q.flashAt === undefined ? 0 : ease(f, q.flashAt, 8);
          const stroke = q.color ?? (fl > 0.5 ? OK : '#8a91a0');
          const dim = q.dim === undefined ? 0 : ease(f, q.dim, 10);
          const cr = q.cross === undefined ? 0 : ease(f, q.cross, 10);
          const yA = y0;
          const yB = y0 + dy;
          return (
            <g key={k} opacity={o * (1 - 0.55 * dim)}>
              <line x1={x} y1={yA + rr} x2={x} y2={yB - rr} stroke={stroke} strokeWidth={fl > 0.5 ? 8 : 5} strokeDasharray={q.color ? '10 8' : undefined} />
              {!q.small && !q.noX && <text x={x} y={(yA + yB) / 2 + 16} textAnchor="middle" fontSize={48} fontWeight={800} fill={stroke} stroke={C.bg} strokeWidth={8} paintOrder="stroke">×</text>}
              {[[yA, q.a], [yB, q.b]].map(([yy, v], j) => (
                <g key={j}>
                  <circle cx={x} cy={yy} r={rr} fill={dim > 0.5 ? '#e9ecf3' : '#fff'} stroke={stroke} strokeWidth={fl > 0.5 ? 7 : 5} />
                  {!q.small && <text x={x} y={yy + 17} textAnchor="middle" fontSize={48} fontWeight={900} fill={dim > 0.5 ? C.muted : C.ink}>{v}</text>}
                </g>
              ))}
              {cr > 0 && (
                <g opacity={cr} stroke={ERR} strokeWidth={9} strokeLinecap="round">
                  <path d={`M${x - rr - 8} ${yA - rr - 8} L${x + rr + 8} ${yB + rr + 8}`} />
                  <path d={`M${x + rr + 8} ${yA - rr - 8} L${x - rr - 8} ${yB + rr + 8}`} />
                </g>
              )}
            </g>
          );
        })}
      </Stage>
    </>
  );
};

// ---------- misc ----------
export const ChoiceRow: React.FC<{ x: number; y: number; items: (string | number)[]; letters?: boolean; start: (i: number) => number; pulse?: (i: number) => number; size?: number; gap?: number }> = ({ x, y, items, letters = true, start, pulse, size = 44, gap = 22 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {items.map((c, i) => {
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 8, 14)) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pu > 0.02 ? `4px solid rgba(12,194,129,${pu})` : '4px solid transparent', transform: `${fadeUp(f, start(i), 10).transform} scale(${1 + 0.08 * pu})` }}>
            {letters && <span style={{ color: C.muted, fontSize: size, marginRight: 12 }}>{'ABCDE'[i]}</span>}
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** A pill showing a choice (like "A 144") for the trap cards. */
export const ChoiceChip: React.FC<{ x: number; y: number; letter: string; value: number; start: number; end?: number; size?: number }> = ({ x, y, letter, value, start, end, size = 64 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: ERR, color: '#fff', borderRadius: 24, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', opacity: o }}>
      <span style={{ opacity: 0.8, fontSize: size, marginRight: 14 }}>{letter}</span>
      {value}
    </div>
  );
};

export { range };
