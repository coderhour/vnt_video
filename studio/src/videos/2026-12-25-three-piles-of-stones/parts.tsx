import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type Scene } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-three-piles-of-stones';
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

// ---------------------------------------------------------------- piles of stones (design space: piles at x 260/620/980, tray y 756)
export const PC = [VIO, AMB, GRN];
export const CX = [260, 620, 980];
export const FLY = 20;
export type Tri = [number, number, number];
export type Move = { t: number; g?: number; set?: Tri };
export const stonePos = (i: number, n: number): Pt => [CX[i] + 72 * ((n % 3) - 1), 716 - 72 * Math.floor(n / 3)];
const sm = (k: number) => k * k * (3 - 2 * k);

export const sim = (init: Tri, moves: Move[], f: number) => {
  let cnt: Tri = [...init] as Tri;
  let fl: { g: number; t: number; cnt: Tri } | null = null;
  let started = 0;
  for (const m of moves) {
    if (f < m.t) break;
    if (m.set) { cnt = [...m.set] as Tri; continue; }
    started++;
    const g = m.g as number;
    if (f >= m.t + FLY) cnt = cnt.map((c, i) => c + (i === g ? 2 : -1)) as Tri;
    else fl = { g, t: m.t, cnt: [...cnt] as Tri };
  }
  return { cnt, fl, started };
};

export const SvgChip: React.FC<{ x: number; y: number; t: string; color: string; size?: number; w?: number; o?: number }> = ({ x, y, t, color, size = 44, w = 120, o = 1 }) => (
  <g opacity={o}>
    <rect x={x - w / 2} y={y - 30} width={w} height={60} rx={30} fill="#fff" stroke={color} strokeWidth={5} />
    <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fill={color}>{t}</text>
  </g>
);

/** The three piles as svg <g> (design space). `rowsAt`: frames when each pile's full rows dim and leftovers glow. */
export const PileG: React.FC<{ init: Tri; moves?: Move[]; pulse?: number; rowsAt?: Tri; counts?: boolean; dimAll?: number }> = ({ init, moves = [], pulse, rowsAt, counts = true, dimAll = 1 }) => {
  const f = useCurrentFrame();
  const { cnt, fl } = sim(init, moves, f);
  const st = cnt.map((c, i) => c - (fl && i !== fl.g ? 1 : 0));
  const flying: { from: Pt; to: Pt; k: number; a: number; b: number }[] = [];
  if (fl) {
    const k = Math.min(1, (f - fl.t) / FLY);
    let j = 0;
    for (let i = 0; i < 3; i++) if (i !== fl.g) { flying.push({ from: stonePos(i, fl.cnt[i] - 1), to: stonePos(fl.g, fl.cnt[fl.g] + j), k, a: i, b: fl.g }); j++; }
  }
  const chipsOn = moves.some((m) => m.g !== undefined && f >= m.t - 4 && f <= m.t + FLY + 14);
  const chipG = moves.find((m) => m.g !== undefined && f >= m.t - 4 && f <= m.t + FLY + 14)?.g;
  return (
    <g opacity={dimAll}>
      {[0, 1, 2].map((i) => {
        const n = st[i];
        const full = rowsAt ? 3 * Math.floor(n / 3) : 0;
        const rp = rowsAt ? ease(f, rowsAt[i], 12) : 0;
        const pp = pulse === undefined ? 0 : (() => { const x = (f - (pulse + 12 * i)) / 20; return x > 0 && x < 1 ? Math.sin(x * Math.PI) : 0; })();
        return (
          <g key={i}>
            <line x1={CX[i] - 116} y1={756} x2={CX[i] + 116} y2={756} stroke={PC[i]} strokeWidth={8} strokeLinecap="round" strokeDasharray={cnt[i] === 0 ? '4 22' : undefined} />
            {rowsAt && Array.from({ length: Math.floor(n / 3) }, (_, r) => (
              <rect key={r} x={CX[i] - 112} y={716 - 72 * r - 42} width={224} height={84} rx={18} fill="none" stroke={PC[i]} strokeWidth={5} strokeDasharray="14 10" opacity={rp * 0.9} />
            ))}
            {Array.from({ length: n }, (_, s) => {
              const [x, y] = stonePos(i, s);
              const left = s >= full;
              return (
                <g key={s}>
                  {rowsAt && left && rp > 0 && <circle cx={x} cy={y} r={32 + 9 * rp} fill="none" stroke={RED} strokeWidth={6} opacity={rp * 0.8} />}
                  <circle cx={x} cy={y} r={32} fill={PC[i]} stroke="#fff" strokeWidth={4} opacity={rowsAt && !left ? 1 - 0.62 * rp : 1} />
                </g>
              );
            })}
            {counts && (
              <text x={CX[i]} y={806} textAnchor="middle" dominantBaseline="central" fontSize={56 * (1 + 0.28 * pp)} fontWeight={900} fill={PC[i]}>{cnt[i]}</text>
            )}
          </g>
        );
      })}
      {flying.map((q, j) => {
        const k = sm(q.k);
        const x = q.from[0] + (q.to[0] - q.from[0]) * k;
        const y = q.from[1] + (q.to[1] - q.from[1]) * k - 150 * Math.sin(Math.PI * q.k);
        return <circle key={j} cx={x} cy={y} r={32} fill={PC[q.k < 0.5 ? q.a : q.b]} stroke="#fff" strokeWidth={4} />;
      })}
      {chipsOn && [0, 1, 2].map((i) => <SvgChip key={i} x={CX[i]} y={205} t={i === chipG ? '+2' : '−1'} color={i === chipG ? OK : RED} />)}
    </g>
  );
};

/** Full-frame svg with the piles (placed by tx/ty/s), a "Move n" chip, and overlays (design space) as children. */
export const Piles: React.FC<{
  init: Tri; moves?: Move[]; tx?: number; ty?: number; s?: number; pulse?: number; rowsAt?: Tri; moveBase?: number; showMove?: boolean; dimAll?: number; counts?: boolean; children?: React.ReactNode;
}> = ({ init, moves = [], tx = 0, ty = 0, s = 1, pulse, rowsAt, moveBase = 0, showMove, dimAll, counts, children }) => {
  const f = useCurrentFrame();
  const n = moveBase + sim(init, moves, f).started;
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <g transform={`translate(${tx} ${ty}) scale(${s})`}>
          <PileG init={init} moves={moves} pulse={pulse} rowsAt={rowsAt} dimAll={dimAll} counts={counts} />
          {children}
        </g>
      </svg>
      {showMove && n > 0 && (
        <div style={{ position: 'absolute', left: 690, top: 118, background: '#fff', border: `5px solid ${C.line}`, borderRadius: 999, padding: '2px 26px', fontSize: 44, fontWeight: 900, color: INK }}>Move {n}</div>
      )}
    </>
  );
};

/** Rows of text, one per move, appearing at their start frame. */
export const Log: React.FC<{ x: number; y: number; rows: { t: string; start: number; color?: string }[]; dy?: number; size?: number }> = ({ x, y, rows, dy = 56, size = 48 }) => (
  <>
    {rows.map((r, i) => <Lbl key={i} x={x} y={y + dy * i} start={r.start} size={size} color={r.color ?? INK}>{r.t}</Lbl>)}
  </>
);

/** Number line, value v at x0 + 90 v. */
export const NLine: React.FC<{ y: number; vmin: number; vmax: number; x0?: number; start: number; ring?: number; label?: boolean }> = ({ y, vmin, vmax, x0 = 960, start, ring = 0, label = true }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const X = (v: number) => x0 + 90 * v;
  return (
    <g opacity={o}>
      <line x1={X(vmin) - 30} y1={y} x2={X(vmax) + 30} y2={y} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {Array.from({ length: vmax - vmin + 1 }, (_, i) => vmin + i).map((v) => (
        <g key={v}>
          <line x1={X(v)} y1={y - 12} x2={X(v)} y2={y + 12} stroke={INK} strokeWidth={5} />
          {label && <text x={X(v)} y={y + 52} textAnchor="middle" dominantBaseline="central" fontSize={48} fontWeight={800} fill={v === ring ? RED : INK}>{v < 0 ? `−${-v}` : v}</text>}
        </g>
      ))}
      <circle cx={X(ring)} cy={y} r={26} fill="none" stroke={RED} strokeWidth={7} />
    </g>
  );
};

/** A hopping dot: stops[i] is reached at frame times[i]; arcs between stops. */
export const Hopper: React.FC<{ y: number; stops: number[]; times: number[]; x0?: number; color?: string; arc?: number }> = ({ y, stops, times, x0 = 960, color = AMB, arc = 110 }) => {
  const f = useCurrentFrame();
  if (f < times[0]) return null;
  let v = stops[0], h = 0;
  for (let i = 1; i < stops.length; i++) {
    const k = Math.min(1, Math.max(0, (f - times[i - 1] - 10) / (times[i] - times[i - 1] - 10)));
    if (k > 0 && k < 1) { v = stops[i - 1] + (stops[i] - stops[i - 1]) * sm(k); h = arc * Math.sin(Math.PI * k); break; }
    if (k >= 1) v = stops[i];
  }
  const o = ease(f, times[0], 8);
  return <circle cx={x0 + 90 * v} cy={y - 24 - h} r={22} fill={color} stroke="#fff" strokeWidth={6} opacity={o} />;
};

// ---------------------------------------------------------------- the mod-3 clock
export type Tok = { color: string; idx: number; evs?: { a: number; b: number; d: number }[]; n: number };
export const Clock: React.FC<{ cx: number; cy: number; R?: number; start: number; arrows?: number; toks?: Tok[]; end?: number }> = ({ cx, cy, R = 170, start, arrows, toks = [], end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const rad = (d: number) => (d * Math.PI) / 180;
  const ang = (k: number) => -90 + 120 * k;
  const sp = (k: number): Pt => [cx + R * Math.cos(rad(ang(k))), cy + R * Math.sin(rad(ang(k)))];
  const ar = arrows ?? start;
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={C.line} strokeWidth={10} />
      {[0, 1, 2].map((k) => {
        const a0 = ang(k) + 34, a1 = ang(k) + 86, e = ease(f, ar + 8 * k, 14);
        const P = (a: number): Pt => [cx + R * Math.cos(rad(a)), cy + R * Math.sin(rad(a))];
        const p0 = P(a0), p1 = P(a0 + (a1 - a0) * e), tip = P(a1), tang = rad(a1 + 90);
        return (
          <g key={k} opacity={e}>
            <path d={`M${p0[0]} ${p0[1]} A${R} ${R} 0 0 1 ${p1[0]} ${p1[1]}`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
            <polygon points={`${tip[0] + 22 * Math.cos(tang)},${tip[1] + 22 * Math.sin(tang)} ${tip[0] + 18 * Math.cos(tang + 2.2)},${tip[1] + 18 * Math.sin(tang + 2.2)} ${tip[0] + 18 * Math.cos(tang - 2.2)},${tip[1] + 18 * Math.sin(tang - 2.2)}`} fill={INK} />
          </g>
        );
      })}
      {[2, 1, 0].map((r, k) => {
        const [x, y] = sp(k);
        return (
          <g key={r} opacity={ease(f, start + 4 * k, 10)}>
            <circle cx={x} cy={y} r={R * 0.3} fill="#fff" stroke={INK} strokeWidth={6} />
            <text x={x} y={y + 2} textAnchor="middle" dominantBaseline="central" fontSize={Math.round(R * 0.34)} fontWeight={900} fill={INK}>{r}</text>
          </g>
        );
      })}
      {toks.map((t, j) => {
        let k = t.idx;
        for (const e of t.evs ?? []) k += e.d * sm(Math.min(1, Math.max(0, (f - e.a) / (e.b - e.a))));
        const a = rad(ang(k));
        const oR = R * 1.5, tr = R * 0.17;
        const tx = cx + oR * Math.cos(a) - Math.sin(a) * tr * 2.2 * (t.n - 1);
        const ty = cy + oR * Math.sin(a) + Math.cos(a) * tr * 2.2 * (t.n - 1);
        return <circle key={j} cx={tx} cy={ty} r={tr * 1.15} fill={t.color} stroke="#fff" strokeWidth={5} />;
      })}
    </g>
  );
};
