import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-biggest-at-most-double';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
export const NEVER = 1e9;
export const Svg = Stage;
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
/** index of the last time in `ts` that is <= f, or -1 */
export const seg = (f: number, ts: number[]) => ts.reduce((r, t, i) => (f >= t ? i : r), -1);

export const Chime: React.FC<{ at: number }> = ({ at }) => (
  <Sequence from={at} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; align?: 'left' | 'center' | 'right'; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.ink, size = 48, w = 800, align = 'left', weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const left = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  return <div style={{ position: 'absolute', left, top: y, width: w, textAlign: align, fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const TexAt: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; w?: number; align?: 'left' | 'center' }> = ({ x, y, start, end, tex, size = 64, color = C.ink, w = 1200, align = 'center' }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, textAlign: align, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `4px solid ${color}`, borderRadius: 999, padding: '4px 26px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 64 }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (s <= 0.01) return null;
  const col = ok ? C.green : C.red;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={col} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M16 16 L38 38 M38 16 L16 38" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; border?: string; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, border, bg = '#fff', size = 44, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, border: border ? `5px solid ${border}` : undefined, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- the number strip
export type TS = 'idle' | 'anchor' | 'join' | 'off' | 'bad';
export const px = (x0: number, n: number) => x0 + 120 * (n - 1);
const TILE: Record<TS, { fill: string; stroke: string; text: string; op: number }> = {
  idle: { fill: '#fff', stroke: '#b8bdcc', text: C.ink, op: 1 },
  anchor: { fill: C.violet, stroke: C.violet, text: '#fff', op: 1 },
  join: { fill: 'rgba(12,194,129,0.22)', stroke: C.primary, text: C.ink, op: 1 },
  off: { fill: '#d9dce5', stroke: '#b8bdcc', text: C.muted, op: 0.35 },
  bad: { fill: 'rgba(239,67,67,0.14)', stroke: C.red, text: C.red, op: 1 },
};
/** Tiles 1..N, 104 px, centre x = x0 + 120(n-1), y = 300. `st(n)` gives each tile's state this frame. */
export const Strip: React.FC<{ x0: number; N: number; st: (n: number) => TS }> = ({ x0, N, st }) => (
  <>
    {range(N).map((i) => {
      const n = i + 1;
      const t = TILE[st(n)];
      return (
        <g key={n} opacity={t.op}>
          <rect x={px(x0, n) - 52} y={248} width={104} height={104} rx={18} fill={t.fill} stroke={t.stroke} strokeWidth={5} />
          <text x={px(x0, n)} y={302} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={t.text}>{n}</text>
        </g>
      );
    })}
  </>
);

/** Limit arc from tile a to tile b (b may be a half or ghost position), dashed line at `dash`, solid wall at `wall`, ghost tile. */
export const Arc: React.FC<{ x0: number; a: number; b: number; label: string; start: number; end?: number; dash?: number; wall?: number; ghost?: { n: number; text: string }; color?: string; size?: number }> = ({ x0, a, b, label, start, end, dash, wall, ghost, color = C.violet, size = 52 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const xa = px(x0, a), xb = px(x0, b), m = (xa + xb) / 2;
  const p = ease(f, start, 16);
  return (
    <g opacity={o}>
      {ghost && (
        <g opacity={0.7}>
          <rect x={px(x0, ghost.n) - 52} y={248} width={104} height={104} rx={18} fill="none" stroke={C.muted} strokeWidth={4} strokeDasharray="10 8" />
          <text x={px(x0, ghost.n)} y={302} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={C.muted}>{ghost.text}</text>
        </g>
      )}
      <path d={`M ${xa} 240 Q ${m} 130 ${xb} 240`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      <circle cx={xb} cy={240} r={10} fill={color} opacity={p} />
      <text x={m} y={170} textAnchor="middle" fontSize={size} fontWeight={900} fill={color}>{label}</text>
      {dash !== undefined && <line x1={px(x0, dash)} x2={px(x0, dash)} y1={212} y2={388} stroke={C.ink} strokeWidth={6} strokeDasharray="12 9" opacity={ease(f, start + 8, 10)} />}
      {wall !== undefined && <line x1={px(x0, wall)} x2={px(x0, wall)} y1={200} y2={400} stroke={C.ink} strokeWidth={12} strokeLinecap="round" opacity={ease(f, start + 8, 10)} />}
    </g>
  );
};

/** In / out toggles under tiles `tiles`; `isIn(n)` this frame. */
export const Toggles: React.FC<{ x0: number; tiles: number[]; isIn: (n: number) => boolean; start: number; end?: number; y?: number }> = ({ x0, tiles, isIn, start, end, y = 410 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {tiles.map((n) => {
        const on = isIn(n);
        return (
          <g key={n}>
            <circle cx={px(x0, n)} cy={y} r={30} fill={on ? C.green : '#fff'} stroke={on ? C.green : C.muted} strokeWidth={5} />
            {on ? <path d={`M ${px(x0, n) - 13} ${y + 1} L ${px(x0, n) - 3} ${y + 12} L ${px(x0, n) + 15} ${y - 10}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d={`M ${px(x0, n) - 12} ${y} H ${px(x0, n) + 12}`} stroke={C.muted} strokeWidth={7} strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  );
};

/** The tally row under the strip (y = 560): `items` = [column, value, startFrame]. */
export const Tally: React.FC<{ x0: number; N: number; items: [number, number | string, number][]; show: number; end?: number; color?: (col: number) => string }> = ({ x0, N, items, show, end, color }) => {
  const f = useCurrentFrame();
  const o = win(f, show, end);
  if (o <= 0) return null;
  return (
    <g>
      <rect x={px(x0, 1) - 62} y={516} width={120 * (N - 1) + 124} height={88} rx={20} fill="#fff" stroke={C.line} strokeWidth={3} opacity={o} />
      <text x={px(x0, 1) - 130} y={560} textAnchor="middle" dominantBaseline="central" fontSize={42} fontWeight={800} fill={C.muted} opacity={o}>sets</text>
      {items.map(([c, v, t]) => {
        const e = ease(f, t, 10);
        return e > 0 ? <text key={`${c}`} x={px(x0, c)} y={560 + (1 - e) * 14} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={color ? color(c) : C.ink} opacity={e * o}>{v}</text> : null;
      })}
    </g>
  );
};

/** Bracket under columns from..to at y. */
export const Bracket: React.FC<{ x0: number; from: number; to: number; y?: number; start: number; end?: number; color?: string }> = ({ x0, from, to, y = 616, start, end, color = C.violet }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const a = px(x0, from) - 50, b = px(x0, to) + 50;
  return <path d={`M ${a} ${y} v 18 H ${b} v -18`} stroke={color} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={o} />;
};

/** "smallest = 4" label to the left of the strip. */
export const Head: React.FC<{ x0: number; word: string; val?: number; start: number; end?: number }> = ({ x0, word, val, start, end }) => (
  <>
    <Lbl x={px(x0, 1) - 180} y={250} w={236} align="center" size={44} color={C.muted} start={start} end={end}>{word}</Lbl>
    {val !== undefined && <Lbl x={px(x0, 1) - 180} y={296} w={236} align="center" size={56} color={C.violet} start={start} end={end}>= {val}</Lbl>}
  </>
);

export const smallestState = (s: number, m = 2, N = 12) => (n: number): TS => (n === s ? 'anchor' : n > s && n <= m * s && n <= N ? 'join' : 'off');
export const largestState = (l: number, m = 2) => (n: number): TS => (n === l ? 'anchor' : n < l && n * m >= l ? 'join' : 'off');

export const QUESTION = 'How many nonempty subsets of {1, 2, 3, …, 12} have their largest element at most twice their smallest element?';
const VALS = ['63', '126', '177', '188', '189'];
/** Choice chips A–E; chip i fades in at show(i); `green` = frame chip E turns green. */
export const Ch5: React.FC<{ x: number; y: number; w?: number; show: (i: number) => number; green?: number }> = ({ x, y, w = 1720, show, green = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 22 }}>
      {VALS.map((v, i) => {
        const o = ease(f, show(i), 12);
        const g = i === 4 ? ease(f, green, 10) : 0;
        return (
          <div key={i} style={{ opacity: o, transform: `scale(${1 + 0.07 * g})`, background: g > 0 ? 'rgba(33,196,93,0.18)' : '#fff', border: `5px solid ${g > 0 ? C.green : C.line}`, borderRadius: 20, padding: '8px 28px', display: 'flex', alignItems: 'center', gap: 16, fontSize: 60, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: g > 0 ? C.green : C.muted, fontSize: 44 }}>{'ABCDE'[i]}</span>{v}
          </div>
        );
      })}
    </div>
  );
};
