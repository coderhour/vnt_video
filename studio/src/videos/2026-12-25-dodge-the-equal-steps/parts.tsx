import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-dodge-the-equal-steps';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const ON = -30;
export const PU = C.violet;
export const GR = C.primary;
export const RD = C.red;
export const OR = C.amber;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const pulse = (f: number, t: number, amp = 0.1) => 1 + amp * Math.sin(Math.min(1, Math.max(0, (f - t) / 22)) * Math.PI);

/** A list of [start, end?] windows: the item is "on" inside any of them. */
export type Win = [number, number?][];
export const op = (f: number, w?: Win) => (w ? Math.max(0, ...w.map(([a, b]) => win(f, a, b))) : 0);
export const add = (m: Record<number, Win>, n: number, w: [number, number?]) => {
  (m[n] ??= []).push(w);
};

/** tile n (1..10) centre x for the standard 10-row (and the 8-row variant). */
export const tx = (n: number) => 285 + 150 * (n - 1);
export const tx8 = (n: number) => 435 + 150 * (n - 1);
export const TY = 560;

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

export const Ab: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, align = 'left', style, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translate(${align === 'center' ? '-50%' : '0'}, ${(1 - o) * 14}px)`, whiteSpace: 'nowrap', ...style }}>{children}</div>
  );
};

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'center'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 52, align = 'center', weight = 800, children }) => (
  <Ab x={x} y={y} start={start} end={end} align={align} style={{ fontSize: size, fontWeight: weight, color, lineHeight: 1.2 }}>{children}</Ab>
);

export const Card: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; border?: string; bg?: string; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, start, end, border, bg = '#fff', style, children }) => (
  <Ab x={x} y={y} w={w} start={start} end={end} style={{ boxSizing: 'border-box', height: h, background: bg, borderRadius: 28, padding: '12px 30px', fontSize: 48, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'normal', ...style }}>{children}</Ab>
);

export const Cross: React.FC<{ x: number; y: number; s: number; start: number; end?: number }> = ({ x, y, s, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 10);
  return (
    <svg width={s} height={s} viewBox="0 0 10 10" style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, opacity: o }}>
      <path d={`M1 1 L${1 + 8 * Math.min(1, p * 2)} ${1 + 8 * Math.min(1, p * 2)}`} stroke={RD} strokeWidth={1.1} strokeLinecap="round" />
      <path d={`M9 1 L${9 - 8 * Math.max(0, p * 2 - 1)} ${1 + 8 * Math.max(0, p * 2 - 1)}`} stroke={RD} strokeWidth={1.1} strokeLinecap="round" />
    </svg>
  );
};

/** A ticket tile: neutral / green (chosen) / blocked (grey + small red cross) / purple (trio) / open (dashed outline). */
export const Tile: React.FC<{ n: number | string; x: number; y: number; s?: number; g?: Win; b?: Win; p?: Win; o?: Win; bob?: number; blank?: boolean; start?: number; end?: number; scale?: number }> = ({ n, x, y, s = 120, g, b, p, o, bob, blank, start = ON, end, scale = 1 }) => {
  const f = useCurrentFrame();
  const vis = win(f, start, end);
  if (vis <= 0) return null;
  const gO = op(f, g), bO = op(f, b), pO = op(f, p), oO = op(f, o);
  const fill = Math.max(gO, pO);
  const dy = bob === undefined ? 0 : -s * 0.18 * Math.sin(Math.min(1, Math.max(0, (f - bob) / 18)) * Math.PI);
  const r = s * 0.17;
  return (
    <div style={{ position: 'absolute', left: x - s / 2, top: y - s / 2 + dy, width: s, height: s, opacity: vis, transform: `scale(${scale})`, boxSizing: 'border-box', borderRadius: r, background: '#fff', border: `${Math.max(3, s * 0.03)}px solid ${oO > 0.01 ? GR : C.line}`, borderStyle: oO > 0.01 ? 'dashed' : 'solid', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', fontFamily: 'inherit' }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: r, background: GR, opacity: gO }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: r, background: PU, opacity: pO }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: r, background: '#e3e5ec', opacity: bO }} />
      {[0, 1].map((k) => <div key={k} style={{ position: 'absolute', top: s / 2 - s * 0.06, [k ? 'right' : 'left']: -s * 0.06, width: s * 0.12, height: s * 0.12, borderRadius: '50%', background: C.bg }} />)}
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.53, fontWeight: 900, color: fill > 0.5 ? '#fff' : bO > 0.5 ? '#9aa1b3' : blank ? PU : C.ink }}>{blank ? '?' : n}</div>
      {bO > 0.01 && (
        <svg width={s * 0.4} height={s * 0.4} viewBox="0 0 10 10" style={{ position: 'absolute', right: s * 0.04, top: s * 0.04, opacity: bO }}>
          <path d="M2 2 L8 8 M8 2 L2 8" stroke={RD} strokeWidth={1.6} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** The row of tiles; per-tile state maps. */
export const TileRow: React.FC<{ ids?: number[]; xf?: (n: number) => number; y?: number; s?: number; g?: Record<number, Win>; b?: Record<number, Win>; p?: Record<number, Win>; o?: Record<number, Win>; bob?: (n: number) => number | undefined; start?: number; end?: number; scale?: number }> = ({ ids = range(10).map((i) => i + 1), xf = tx, y = TY, s = 120, g, b, p, o, bob, start, end, scale }) => (
  <>
    {ids.map((n) => <Tile key={n} n={n} x={xf(n)} y={y} s={s} g={g?.[n]} b={b?.[n]} p={p?.[n]} o={o?.[n]} bob={bob?.(n)} start={start} end={end} scale={scale} />)}
  </>
);

/** Two equal arcs a→b→c above the tiles; both labelled with the step. top = tile top y. */
export const Trio: React.FC<{ a: number; b: number; c: number; xf?: (n: number) => number; top?: number; hs?: number; start: number; end?: number; label?: string; color?: string; sw?: number; ls?: number }> = ({ a, b, c, xf = tx, top = TY - 60, hs = 1, start, end, label, color = PU, sw = 10, ls = 48 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = ease(f, start, 16);
  const arc = (n1: number, n2: number, k: number) => {
    const x1 = xf(n1), x2 = xf(n2), w = x2 - x1, h = hs * (40 + 0.35 * w);
    return (
      <g key={k}>
        <path d={`M${x1} ${top} Q${(x1 + x2) / 2} ${top - 2 * h} ${x2} ${top}`} stroke={color} strokeWidth={sw} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        {label && <text x={(x1 + x2) / 2} y={top - h + ls * 0.95 + 6} textAnchor="middle" fontSize={ls} fontWeight={900} fill={color} opacity={p}>{label}</text>}
      </g>
    );
  };
  return <g opacity={o}>{arc(a, b, 0)}{arc(b, c, 1)}</g>;
};

/** Choice row A..E (all the same colour). hl: window of the highlighted one; tick: frame C turns green. */
export const ChRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulseAt?: (i: number) => number | undefined; hl?: (i: number) => Win | undefined; tick?: number; size?: number }> = ({ x, y, start, pulseAt, hl, tick = NEVER, size = 44 }) => {
  const f = useCurrentFrame();
  const vals = [4, 5, 6, 7, 8];
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {vals.map((v, i) => {
        const t = ease(f, tick, 10);
        const h = op(f, hl?.(i));
        const pa = pulseAt?.(i);
        const sc = pa === undefined ? 1 : 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - pa) / 20)) * Math.PI);
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), transform: `${fadeUp(f, start(i), 10).transform} scale(${sc})`, display: 'flex', alignItems: 'center', gap: 10, background: i === 2 && t > 0.5 ? GR : '#fff', color: i === 2 && t > 0.5 ? '#fff' : C.ink, border: `5px solid ${i === 2 && t > 0.5 ? GR : h > 0.3 ? PU : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: i === 2 && t > 0.5 ? '#fff' : C.muted, fontSize: size * 0.72, marginRight: 4 }}>{'ABCDE'[i]}</span>
            {v}
            {i === 2 && t > 0.5 && <span style={{ fontSize: size * 0.9 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

/** A row of digit cells (null = empty dashed cell). br = [i, j] index ranges bracketed underneath. */
export const DRow: React.FC<{ d: (number | null)[]; x: number; y: number; s?: number; br?: [number, number][]; start: number; end?: number; at?: number[]; note?: string; noteSize?: number; color?: string; dim?: boolean; brStart?: number }> = ({ d, x, y, s = 72, br = [], start, end, at, note, noteSize = 48, color = C.ink, brStart, dim }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const gap = 8;
  const bs = brStart ?? start + 6;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, opacity: o * (dim ? 0.35 : 1) }}>
      {d.map((v, i) => {
        const t = at ? ease(f, at[i], 12) : 1;
        const empty = v === null || t <= 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (s + gap), top: y + (1 - t) * -50, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.16, border: `${empty ? 4 : 3}px ${empty ? 'dashed' : 'solid'} ${empty ? C.muted : C.line}`, background: empty ? 'transparent' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.7, fontWeight: 900, color: v === 1 ? OR : color, boxShadow: empty ? undefined : '0 3px 10px rgba(30,40,80,0.07)' }}>
            {empty ? '' : v}
          </div>
        );
      })}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, bs, 10) }}>
        {br.map(([i, j], k) => {
          const x1 = x + i * (s + gap) + 3, x2 = x + j * (s + gap) + s - 3, yy = y + s + 12;
          return <path key={k} d={`M${x1} ${yy - 10} L${x1} ${yy} L${x2} ${yy} L${x2} ${yy - 10}`} stroke={PU} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
        })}
      </svg>
      {note && <div style={{ position: 'absolute', left: x + d.length * (s + gap) + 14, top: y + s / 2 - noteSize * 0.65, fontSize: noteSize, fontWeight: 800, color: PU, whiteSpace: 'nowrap', opacity: ease(f, bs, 10) }}>{note}</div>}
    </div>
  );
};

/** A dot on the number line with a number in it. */
export const Dot: React.FC<{ x: number; y: number; n?: number | string; start: number; end?: number; r?: number }> = ({ x, y, n, start, end, r = 42 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const p = Math.min(1, ease(f, start, 14));
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r - (1 - p) * 70, width: 2 * r, height: 2 * r, borderRadius: '50%', background: n === undefined ? C.muted : GR, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: r * 1.15, fontWeight: 900 }}>{n}</div>
  );
};

/** Orange-outline gap chip centred at x. */
export const Gap: React.FC<{ x: number; y: number; w: number; v?: number | string; start: number; end?: number; h?: number }> = ({ x, y, w, v, start, end, h = 76 }) => (
  <Ab x={x} y={y - h / 2} start={start} end={end} align="center" style={{ width: w, height: h, boxSizing: 'border-box', border: `5px ${v === undefined ? 'dashed' : 'solid'} ${OR}`, borderRadius: 18, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: OR }}>{v}</Ab>
);

/** Purple bracket under [x1, x2] at y with a label below. */
export const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; label: string; ls?: number }> = ({ x1, x2, y, start, end, label, ls = 52 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
        <path d={`M${x1} ${y - 14} L${x1} ${y} L${x2} ${y} L${x2} ${y - 14}`} stroke={PU} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <Lbl x={(x1 + x2) / 2} y={y + 8} start={start} end={end} size={ls} color={PU} weight={900}>{label}</Lbl>
    </>
  );
};
