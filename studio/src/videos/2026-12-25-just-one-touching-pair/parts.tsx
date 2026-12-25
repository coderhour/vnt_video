import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-just-one-touching-pair';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const T = String.raw;
export const NEVER = 1e9;
export const INK = C.ink;
export const GRN = C.primary; // AD
export const VIO = C.violet; // EF
export const AMB = C.amber;
export const RED = C.red;
export const OK = C.green;
export const BLU = '#3c83f6';
export const TEAL = '#0891b2';
export const PINK = '#e0529c';
export const DKG = '#087f56';
export const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
export const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
export const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;

export const tg = (s: string) => T`{\color{#0cc281}${s}}`;
export const tv = (s: string) => T`{\color{#7b61ff}${s}}`;
export const tr = (s: string) => T`{\color{#ef4343}${s}}`;
export const ta = (s: string) => T`{\color{#d98200}${s}}`;

export type Pt = [number, number];
export const lp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const pts = (a: readonly Pt[]) => a.map((p) => p.join(',')).join(' ');

export type View = { tx: number; ty: number; s: number };

export const Fig: React.FC<{ v: View; opacity?: number; children: (u: number) => React.ReactNode }> = ({ v, opacity = 1, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={1920} height={1080}>
    <g transform={`translate(${v.tx} ${v.ty}) scale(${v.s})`}>{children(1 / v.s)}</g>
  </svg>
);

export const Poly: React.FC<{ u: number; p: readonly Pt[]; fill?: string; fo?: number; stroke?: string; sw?: number; dash?: boolean; start: number; end?: number; dx?: number; dy?: number; op?: number }> = ({
  u, p, fill, fo = 0.3, stroke, sw = 7, dash, start, end, dx = 0, dy = 0, op = 1,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end) * op;
  if (o <= 0) return null;
  return (
    <polygon points={pts(p)} transform={`translate(${dx} ${dy})`} fill={fill ?? 'none'} fillOpacity={o * fo} stroke={stroke ?? 'none'} strokeOpacity={o} strokeWidth={sw * u}
      strokeDasharray={dash ? `${16 * u} ${11 * u}` : undefined} strokeLinejoin="round" />
  );
};

export const Seg: React.FC<{ u: number; a: Pt; b: Pt; color: string; w?: number; dash?: boolean; start: number; end?: number; dur?: number; op?: number }> = ({
  u, a, b, color, w = 8, dash, start, end, dur = 14, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1 || (end !== undefined && f >= end)) return null;
  const e = lp(a, b, ease(f, start, dur));
  const o = (end === undefined ? 1 : 1 - ease(f, end - 8, 8)) * op;
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w * u} strokeLinecap="round" strokeDasharray={dash ? `${15 * u} ${11 * u}` : undefined} opacity={o} />;
};

export const Tx: React.FC<{ u: number; p: Pt; t: string; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; start: number; end?: number; weight?: number; pulse?: boolean }> = ({
  u, p, t, size = 50, color = INK, anchor = 'middle', start, end, weight = 900, pulse,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = Math.min(1.2, pop(f, start)) * (pulse ? 1 + 0.1 * Math.sin(f / 5) : 1);
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      <text x={0} y={0} textAnchor={anchor} dominantBaseline="central" fontSize={size * u} fontWeight={weight} fill={color} stroke="#f6f7fb" strokeWidth={9 * u} paintOrder="stroke" strokeLinejoin="round">{t}</text>
    </g>
  );
};

export const Dot: React.FC<{ u: number; p: Pt; r?: number; color?: string; start: number; ring?: boolean; end?: number }> = ({ u, p, r = 9, color = INK, start, ring, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const s = Math.min(1.25, pop(f, start));
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`} opacity={o}>
      {ring && <circle r={(r + 8) * u} fill="#fff" fillOpacity={0.7} stroke={color} strokeWidth={4 * u} />}
      <circle r={r * u} fill={color} />
    </g>
  );
};

export const Pulse: React.FC<{ u: number; p: Pt; start: number; color?: string }> = ({ u, p, start, color = RED }) => {
  const f = useCurrentFrame();
  const k = (f - start) / 40;
  if (k < 0 || k > 2) return null;
  const kk = k % 1;
  return <circle cx={p[0]} cy={p[1]} r={(14 + 56 * kk) * u} fill="none" stroke={color} strokeWidth={6 * u} opacity={(1 - kk) * 0.9} />;
};

export const Cross: React.FC<{ u: number; p: Pt; start: number; size?: number; color?: string; end?: number }> = ({ u, p, start, size = 26, color = RED, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const k = ease(f, start, 10);
  const s = size * u * (0.5 + 0.5 * k);
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <circle r={s * 1.35} fill="#fff" fillOpacity={0.9} />
      <path d={`M${-s} ${-s} L${s} ${s} M${s} ${-s} L${-s} ${s}`} stroke={color} strokeWidth={9 * u} strokeLinecap="round" />
    </g>
  );
};

/** Hash marks (perpendicular strokes) at fractions of a->b. */
export const Ticks: React.FC<{ u: number; a: Pt; b: Pt; at: number[]; start: number; end?: number; color?: string; len?: number; n?: number }> = ({ u, a, b, at: ts, start, end, color = INK, len = 24, n = 1 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
  const nx = -uy, ny = ux;
  return (
    <g opacity={o}>
      {ts.flatMap((t, i) => {
        const c = lp(a, b, t);
        return Array.from({ length: n }, (_, k) => {
          const off = (k - (n - 1) / 2) * 12 * u;
          const cx = c[0] + ux * off, cy = c[1] + uy * off;
          return <line key={`${i}-${k}`} x1={cx - nx * len * u} y1={cy - ny * len * u} x2={cx + nx * len * u} y2={cy + ny * len * u} stroke={color} strokeWidth={7 * u} strokeLinecap="round" />;
        });
      })}
    </g>
  );
};

// ---------------------------------------------------------------- html overlay helpers
export const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; center?: boolean; weight?: number; children: React.ReactNode }> = ({
  x, y, start, end, color = INK, size = 50, w, center = false, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: center && w ? x - w / 2 : x, top: y, width: w, textAlign: center ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translateY(${(1 - o) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 48, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${Math.min(1.12, pop(f, start))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w, start, end, color = C.line, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 26, padding: '12px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>;
};

/** A KaTeX row; `box` outlines it. */
export const Row: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string; glow?: number }> = ({ x, y, tex, start, end, size = 56, color, box, glow }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const g = glow === undefined ? 0 : Math.sin(Math.min(1, Math.max(0, (f - glow) / 30)) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px) scale(${1 + 0.05 * g})`, transformOrigin: '0 50%', ...(box ? { border: `6px solid ${box}`, borderRadius: 22, padding: '6px 24px', background: '#fff' } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: 900 }}>{children}</span>;
};

export const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

export const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 80 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 150, top: y - 110, width: 300, height: 220, borderRadius: 60, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------------------------------------------------------------- tiles (screen px, y down)
export const CH = ['84', '168', '252', '369', '495'];
export type Kind = 'plain' | 'pair' | 'loner' | 'blocked' | 'free' | 'blank';
export type Geo = { x0: number; dx: number; size: number; y: number };
export const BIG: Geo = { x0: 190, dx: 140, size: 120, y: 380 };
export const SMALL: Geo = { x0: 360, dx: 120, size: 100, y: 450 };
export const CHAIRS: Geo = { x0: 285, dx: 150, size: 110, y: 450 };
export const cx = (g: Geo, k: number) => g.x0 + g.dx * (k - 1);
const GLUE = '#4b34c9';
const KC: Record<Kind, { fill: string; stroke?: string; text: string }> = {
  plain: { fill: '#e6e9f1', text: INK },
  pair: { fill: VIO, text: '#fff' },
  loner: { fill: AMB, text: '#fff' },
  blocked: { fill: '#fde3e3', stroke: RED, text: '#b45454' },
  free: { fill: '#fff', stroke: OK, text: INK },
  blank: { fill: '#d5d9e4', text: INK },
};

export const Tile: React.FC<{ x: number; y: number; size: number; kind: Kind; label?: string | number; op?: number; lab?: number }> = ({ x, y, size, kind, label, op = 1, lab = 1 }) => {
  const c = KC[kind];
  const r = size * 0.18;
  return (
    <g opacity={op}>
      <rect x={x - size / 2} y={y - size / 2} width={size} height={size} rx={r} fill={c.fill} stroke={c.stroke ?? 'none'} strokeWidth={c.stroke ? 6 : 0} strokeDasharray={kind === 'blocked' ? '12 8' : undefined} />
      {label !== undefined && lab > 0 && (
        <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={size * 0.5} fontWeight={900} fill={c.text} opacity={lab}>{label}</text>
      )}
      {kind === 'blocked' && (
        <g transform={`translate(${x + size * 0.34} ${y - size * 0.34})`}>
          <circle r={size * 0.17} fill="#fff" stroke={RED} strokeWidth={4} />
          <path d={`M${-size * 0.08} ${-size * 0.08} L${size * 0.08} ${size * 0.08} M${size * 0.08} ${-size * 0.08} L${-size * 0.08} ${size * 0.08}`} stroke={RED} strokeWidth={5} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** Tiles 1..n of a strip; `kinds(k)` gives each tile's state this frame. */
export const Strip: React.FC<{ g?: Geo; n?: number; kinds: (k: number) => Kind; op?: number; dy?: (k: number) => number; labels?: boolean }> = ({ g = BIG, n = 12, kinds, op = 1, dy, labels = true }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
    {Array.from({ length: n }, (_, i) => i + 1).map((k) => (
      <Tile key={k} x={cx(g, k)} y={g.y + (dy ? dy(k) : 0)} size={g.size} kind={kinds(k)} label={labels ? k : undefined} op={op} />
    ))}
  </svg>
);

/** Arc over neighbours k, k+1 (a touching pair). */
export const Arc: React.FC<{ g?: Geo; k: number; start: number; end?: number; color?: string; dy?: number }> = ({ g = BIG, k, start, end, color = RED, dy = 0 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const a = cx(g, k), b = cx(g, k + 1), y = g.y + dy - g.size / 2 - 6;
  const p = ease(f, start, 10);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <path d={`M${a} ${y} Q${(a + b) / 2} ${y - g.size * 0.75} ${b} ${y}`} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 2`} />
    </svg>
  );
};

/** Bar gluing tiles k, k+1 into one block (grows from start). */
export const Glue: React.FC<{ g?: Geo; k: number; start: number; dy?: number }> = ({ g = BIG, k, start, dy = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  const a = cx(g, k), b = cx(g, k + 1), m = (a + b) / 2;
  const w = (b - a - g.size + 44) * p;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <rect x={m - w / 2} y={g.y + dy - g.size * 0.22} width={w} height={g.size * 0.44} rx={14} fill={GLUE} stroke="#fff" strokeWidth={4} />
    </svg>
  );
};

/** A tick / cross mark in a circle. */
export const Mark: React.FC<{ x: number; y: number; ok: boolean; start: number; end?: number; size?: number }> = ({ x, y, ok, start, end, size = 40 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const c = ok ? OK : RED;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <g transform={`translate(${x} ${y}) scale(${Math.min(1.15, pop(f, start))})`}>
        <circle r={size} fill={c} />
        <path d={ok ? `M${-size * 0.45} 0 L${-size * 0.1} ${size * 0.38} L${size * 0.5} ${-size * 0.35}` : `M${-size * 0.38} ${-size * 0.38} L${size * 0.38} ${size * 0.38} M${size * 0.38} ${-size * 0.38} L${-size * 0.38} ${size * 0.38}`}
          fill="none" stroke="#fff" strokeWidth={size * 0.2} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
};

/** Centered pill (x = centre). */
export const Pill: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 52, solid, children }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateX(-50%) scale(${Math.min(1.1, pop(f, start))})`, whiteSpace: 'nowrap', background: solid ? color : '#fff', color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900 }}>
      {children}
    </div>
  );
};

/** Bracket under tiles a..b of a strip, with a label. */
export const Bracket: React.FC<{ g?: Geo; a: number; b: number; start: number; end?: number; color?: string; label?: string; dy?: number; size?: number }> = ({ g = BIG, a, b, start, end, color = OK, label, dy = 84, size = 48 }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const x1 = cx(g, a) - g.size / 2, x2 = cx(g, b) + g.size / 2, y = g.y + dy;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
        <path d={`M${x1} ${y - 16} L${x1} ${y} L${x2} ${y} L${x2} ${y - 16}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label && <Lbl x={(x1 + x2) / 2} y={y + 12} w={900} center size={size} color={color} start={start}>{label}</Lbl>}
    </>
  );
};

/** Result card: rows of text, each with its own start. */
export const Table: React.FC<{ x: number; y: number; w: number; rows: { t: string; start: number }[]; end?: number }> = ({ x, y, w, rows, end }) => {
  const f = useCurrentFrame();
  const o = win(f, Math.min(...rows.map((r) => r.start)), end);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.line}`, borderRadius: 26, padding: '10px 28px', opacity: o, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      {rows.map((r, i) => (
        <div key={i} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.4, whiteSpace: 'nowrap', ...fadeUp(f, r.start, 10) }}>{r.t}</div>
      ))}
    </div>
  );
};

/** Choice row; `green` = index lit green from `greenT`; `red(i)` = [start, end] frames a pill is outlined red; `hi(f,i)` = 0..1 pulse. */
export const Choices: React.FC<{ x: number; y: number; w?: number; size?: number; start?: number; green?: number; greenT?: number; red?: (i: number) => [number, number] | null; hi?: (f: number, i: number) => number }> = ({
  x, y, w = 300, size = 50, start = -99, green, greenT = NEVER, red, hi,
}) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <>
      {CH.map((c, i) => {
        const isG = green === i && g > 0;
        const rr = red?.(i);
        const isR = !!rr && f >= rr[0] && f < rr[1];
        const h = hi ? hi(f, i) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (w + 30), top: y, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', ...fadeUp(f, start, 10), background: isG ? OK : '#fff', color: isG ? '#fff' : INK, borderRadius: 22, fontWeight: 900,
            boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? OK : isR ? RED : h > 0.05 ? VIO : C.line}`, transform: `${fadeUp(f, start, 10).transform} scale(${1 + 0.08 * h})` }}>
            <span style={{ color: isG ? '#fff' : isR ? RED : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: size }}>{c}</span>
          </div>
        );
      })}
    </>
  );
};

/** The full question card. */
export const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; hl?: number }> = ({ x = 100, y = 130, w = 1720, size = 42, hl = NEVER }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    How many 4-element subsets of {'{1, 2, 3, …, 12}'} contain <Hl on={hl}>exactly one pair of consecutive integers</Hl>? For example, <span style={{ whiteSpace: 'nowrap' }}>{'{2, 3, 7, 10}'}</span> counts, but <span style={{ whiteSpace: 'nowrap' }}>{'{2, 3, 4, 9}'}</span> and <span style={{ whiteSpace: 'nowrap' }}>{'{2, 3, 7, 8}'}</span> do not.
  </div>
);

// ---------------------------------------------------------------- gap board + morph
export type Piece = { g: number; t: 'B' | 'L' };
export type BoardGeo = { bx0: number; bdx: number; by: number; hy: number; size: number; nb: number };
export const B12: BoardGeo = { bx0: 260, bdx: 200, by: 420, hy: 270, size: 110, nb: 8 };
export const B10: BoardGeo = { bx0: 360, bdx: 200, by: 420, hy: 270, size: 110, nb: 7 };
export const caretX = (b: BoardGeo, g: number) => b.bx0 - 100 + b.bdx * g;

type El = { kind: Kind; bx: number; by: number; k: number; piece: boolean };
/** The 12 (or 10) tiles: blanks on the board / pieces hovering at their gaps, and where each lands in the closed-up strip. */
export const layout = (b: BoardGeo, ps: Piece[]): El[] => {
  const out: El[] = [];
  let k = 1;
  for (let g = 0; g <= b.nb; g++) {
    for (const p of ps.filter((q) => q.g === g)) {
      const c = caretX(b, g);
      if (p.t === 'B') {
        out.push({ kind: 'pair', bx: c - 70, by: b.hy, k: k++, piece: true });
        out.push({ kind: 'pair', bx: c + 70, by: b.hy, k: k++, piece: true });
      } else out.push({ kind: 'loner', bx: c, by: b.hy, k: k++, piece: true });
    }
    if (g < b.nb) out.push({ kind: 'blank', bx: b.bx0 + b.bdx * g, by: b.by, k: k++, piece: false });
  }
  return out;
};

/** Board (p = 0) closing up into the numbered strip (p = 1). */
export const Morph: React.FC<{ b: BoardGeo; ps: Piece[]; s: Geo; p: number; lab?: number; op?: number; dropY?: number }> = ({ b, ps, s, p, lab = 0, op = 1, dropY = 0 }) => {
  const els = layout(b, ps);
  const bl = els.findIndex((e) => e.kind === 'pair');
  const q = Math.min(1, Math.max(0, p));
  const size = b.size + (s.size - b.size) * q;
  const pos = els.map((e) => {
    const by = e.by + (e.piece ? dropY : 0);
    return { x: e.bx + (cx(s, e.k) - e.bx) * q, y: by + (s.y - by) * q };
  });
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {bl >= 0 && <rect x={(pos[bl].x + pos[bl + 1].x) / 2 - (pos[bl + 1].x - pos[bl].x - size + 30) / 2} y={pos[bl].y - size * 0.3} width={pos[bl + 1].x - pos[bl].x - size + 30} height={size * 0.6} rx={14} fill={GLUE} opacity={op} />}
      {els.map((e, i) => <Tile key={i} x={pos[i].x} y={pos[i].y} size={size} kind={e.kind} label={e.k} op={op} lab={lab} />)}
    </svg>
  );
};

/** Dashed gap carets with numbers under them. */
export const Carets: React.FC<{ b: BoardGeo; gs: number[]; start: (g: number) => number; glow?: number[]; glowT?: number; nums?: boolean; s?: number; ty?: number }> = ({ b, gs, start, glow = [], glowT = NEVER, nums = true, s = 50 }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {gs.map((g) => {
        const o = ease(f, start(g), 10);
        if (o <= 0) return null;
        const on = glow.includes(g) ? ease(f, glowT, 10) : 0;
        const x = caretX(b, g);
        return (
          <g key={g} opacity={o}>
            <path d={`M${x} ${b.by - 78} L${x} ${b.by + 78}`} stroke={on > 0 ? OK : GRN} strokeWidth={6 + 5 * on} strokeDasharray="14 10" strokeLinecap="round" />
            {nums && <text x={x} y={b.by + 130} textAnchor="middle" fontSize={s} fontWeight={900} fill={on > 0 ? OK : C.muted}>{g + 1}</text>}
          </g>
        );
      })}
    </svg>
  );
};
