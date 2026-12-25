import { staticFile, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-five-roots-climbing';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const RED = C.red, OK = C.green;
/** Letter colours (red/green are kept for traps and the answer). */
export const COL: Record<string, string> = { a: C.blue, b: C.violet, c: C.amber, d: '#d6489b', e: '#0fa5a5' };
export const KEYS = ['a', 'b', 'c', 'd', 'e'];
/** n-th root of m, as LaTeX. */
export const rt = (n: number, m: number) => (n === 2 ? `\\sqrt{${m}}` : `\\sqrt[${n}]{${m}}`);
export const ROOT: Record<string, [number, number]> = { a: [2, 2], b: [3, 3], c: [4, 5], d: [5, 6], e: [6, 7] };

/** Absolutely placed things visible from `from` until `to` (frames in the scene). */
export const Show: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = NEVER, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (1 - ease(f, to, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o }}>{children}</div>;
};

export const Lab: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, w = 800, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, textAlign: align, lineHeight: 1.2, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};

export const Eq: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string }> = ({ x, y, start, tex, size = 80, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={color} /></div>;
};

export const PillB: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode }> = ({ x, y, start, color, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: C.card, border: `6px solid ${color}`, borderRadius: 999, padding: '8px 34px', fontSize: 52, fontWeight: 900, color, whiteSpace: 'nowrap', transform: `translateY(${(1 - o) * 12}px)` }}>{children}</div>;
};

/** A root card: letter chip + the root (index ≥ 50 px). `ring` = border colour, `pulse` = frame of a short pulse, `glow` = frame it turns on, `mark` draws ✗ / ✓. */
export const RootCard: React.FC<{
  k?: string; tex?: string; x: number; y: number; w?: number; h?: number; start?: number; size?: number; ring?: string; fill?: string;
  glow?: number; pulse?: number; dim?: number; mark?: 'x' | 'ok'; markAt?: number; instant?: boolean; letter?: string; to?: number;
}> = ({ k, tex, x, y, w = 300, h = 200, start = 0, size = 110, ring, fill, glow = NEVER, pulse = NEVER, dim = NEVER, mark, markAt = NEVER, instant, letter, to = NEVER }) => {
  const f = useCurrentFrame();
  const o = (instant ? 1 : ease(f, start, 14)) * (1 - ease(f, to, 10));
  if (o <= 0) return null;
  const g = ease(f, glow, 14);
  const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 22)));
  const col = k ? COL[k] : C.violet;
  const t = tex ?? (k ? rt(...ROOT[k]) : '');
  const m = mark ? ease(f, markAt, 10) : 0;
  const bc = m > 0 ? (mark === 'x' ? RED : OK) : ring ?? (g > 0 ? col : C.line);
  const dm = 1 - 0.65 * ease(f, dim, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', opacity: o * dm, transform: `translateY(${instant ? 0 : (1 - o) * 16}px) scale(${1 + 0.07 * (g > 0 ? 1 : 0) + 0.1 * pl})`, background: fill ?? (m > 0 ? (mark === 'x' ? 'rgba(239,67,67,0.1)' : 'rgba(33,196,93,0.14)') : C.card), border: `7px solid ${bc}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>
      {(letter ?? k) && <div style={{ position: 'absolute', left: 16, top: 6, fontSize: 52, fontWeight: 900, color: m > 0 && mark === 'x' ? RED : col }}>{letter ?? k}</div>}
      <Tex tex={t} size={size} color={m > 0 && mark === 'x' ? RED : C.ink} />
      {m > 0 && mark === 'x' && (
        <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', right: -20, top: -24 }}>
          <circle cx={27} cy={27} r={27} fill={RED} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
        </svg>
      )}
      {m > 0 && mark === 'ok' && (
        <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', right: -20, top: -24 }}>
          <circle cx={27} cy={27} r={27} fill={OK} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

/** Five equal cards in one level row. */
export const FiveRow: React.FC<{ y: number; start?: (i: number) => number; instant?: boolean; glow?: (i: number) => number; pulse?: number; dim?: (i: number) => number; ring?: (i: number) => string | undefined; mark?: (i: number) => 'x' | 'ok' | undefined; markAt?: number }> = ({ y, start = () => 0, instant, glow, pulse = NEVER, dim, ring, mark, markAt }) => (
  <>
    {KEYS.map((k, i) => (
      <RootCard key={k} k={k} x={90 + i * 350} y={y} start={start(i)} instant={instant} glow={glow?.(i)} pulse={pulse + i * 3} dim={dim?.(i)} ring={ring?.(i)} mark={mark?.(i)} markAt={markAt} />
    ))}
  </>
);

/**
 * `n` copies of a card as tiles in a row (2 rows when n = 20). From `groupAt` they gather into groups of `g`;
 * from `resAt` each group shows `= res` (the whole number under the root).
 */
export const Tiles: React.FC<{ x0?: number; y0: number; n: number; g: number; letter: string; start: number; groupAt: number; resAt: number; res: string }> = ({ x0 = 90, y0, n, g, letter, start, groupAt, resAt, res }) => {
  const f = useCurrentFrame();
  const col = COL[letter];
  const S = 78, GAP = 36;
  const rows = n > 12 ? 2 : 1;
  const per = rows === 2 ? n / 2 : n;
  const p = ease(f, groupAt, 24);
  const gy = y0 + (rows === 2 ? 40 : 0);
  const ng = n / g;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const ix = x0 + (i % per) * S, iy = y0 + Math.floor(i / per) * 84;
        const gx = x0 + Math.floor(i / g) * (g * S + GAP) + (i % g) * S;
        const o = ease(f, start + i * 3, 8);
        return (
          <div key={i} style={{ position: 'absolute', left: ix + (gx - ix) * p, top: iy + (gy - iy) * p, width: 72, height: 72, boxSizing: 'border-box', opacity: o, transform: `scale(${0.6 + 0.4 * o})`, background: C.card, border: `5px solid ${col}`, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: col }}>{letter}</div>
        );
      })}
      {Array.from({ length: ng }, (_, j) => {
        const gx = x0 + j * (g * S + GAP);
        const ro = ease(f, resAt + j * 5, 10);
        return (
          <div key={j}>
            <div style={{ position: 'absolute', left: gx - 8, top: gy - 8, width: g * S - 6 + 16, height: 88, boxSizing: 'border-box', border: `5px dashed ${col}`, borderRadius: 22, opacity: p }} />
            {ro > 0 && <div style={{ position: 'absolute', left: gx - 8, top: gy + 92, width: g * S + 10, textAlign: 'center', fontSize: 64, fontWeight: 900, color: col, opacity: ro, transform: `translateY(${(1 - ro) * 10}px)` }}>= {res}</div>}
          </div>
        );
      })}
    </>
  );
};
