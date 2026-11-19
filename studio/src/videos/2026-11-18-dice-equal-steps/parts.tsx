import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { type Scene, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-18-dice-equal-steps';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const OK = C.green;
export const ERR = C.red;
export const VIO = C.violet;
export const GRN = C.primary;
export const GREYC = '#c3c9d4';

/** Frame (in the scene) where `word` is spoken, estimated from its position in the line's text. */
export const W = (scene: Scene, i: number, word: string, off = 0) => {
  const t = scene.lines[i].text;
  return at(scene, i, Math.min(0.97, Math.max(0, t.indexOf(word) / t.length + off)));
};

export const Vis: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = -1, b = 1e9, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 8)) * (1 - ease(f, b, 8));
  if (o < 0.002) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

export const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: o, ...style }}>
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

export const Chime: React.FC<{ at: number; volume?: number }> = ({ at: a, volume = 0.3 }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={volume} />
  </Sequence>
);

/** Round answer badge (no sound: the chime is placed separately, at the end of the line). */
export const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- dice ----------
export const AMB = '#f5a524';
export const DC = [C.primary, C.violet, AMB];
export const DARKG = '#0aa56d';
export const seqv = <T,>(f: number, s: [number, T][]): T => {
  let v = s[0][1];
  for (const [a, x] of s) if (f >= a) v = x;
  return v;
};
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
/** Six-sided die with pips, centered at (x, y), `s` px wide. `v` = 0 draws an empty slot. */
export const Die: React.FC<{ x: number; y: number; s?: number; v: number; color?: string; o?: number; sc?: number; start?: number; outline?: boolean }> = ({ x, y, s = 150, v, color = C.primary, o = 1, sc = 1, start, outline }) => {
  const f = useCurrentFrame();
  const oo = o * (start === undefined ? 1 : ease(f, start, 12));
  if (oo < 0.003) return null;
  const k = s * 0.26;
  return (
    <g opacity={oo} transform={`translate(${x} ${y}) scale(${sc})`}>
      {v === 0 || outline ? (
        <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.18} fill={v === 0 ? '#fff' : color} fillOpacity={v === 0 ? 0.6 : 1} stroke={color} strokeWidth={7} strokeDasharray={v === 0 ? '14 10' : undefined} />
      ) : (
        <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.18} fill={color} />
      )}
      {v > 0 && <rect x={-s / 2 + 5} y={-s / 2 + 5} width={s - 10} height={s - 10} rx={s * 0.15} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={3} />}
      {v > 0 && PIPS[v].map(([a, b], i) => <circle key={i} cx={a * k} cy={b * k} r={s * 0.085} fill="#fff" />)}
    </g>
  );
};
/** Eight-sided die silhouette (hexagon with facet lines) with a digit. */
export const D8: React.FC<{ x: number; y: number; s?: number; label: string; color: string; start?: number }> = ({ x, y, s = 170, label, color, start }) => {
  const f = useCurrentFrame();
  const o = start === undefined ? 1 : ease(f, start, 12);
  const r = s / 2;
  const pts = [0, 1, 2, 3, 4, 5].map((i) => [Math.cos(((i * 60 - 90) * Math.PI) / 180) * r, Math.sin(((i * 60 - 90) * Math.PI) / 180) * r]);
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} stroke={color} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M${pts[0][0]} ${pts[0][1]} L${pts[2][0]} ${pts[2][1]} L${pts[4][0]} ${pts[4][1]} Z`} fill="none" stroke="#fff" strokeOpacity={0.4} strokeWidth={4} />
      <text x={0} y={s * 0.02} fill="#fff" fontSize={s * 0.4} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{label}</text>
    </g>
  );
};

/** A number chip (HTML), centered at (x, y). */
export const Chip: React.FC<{ x: number; y: number; n: string | number; size?: number; color?: string; bg?: string; o?: number; ring?: string }> = ({ x, y, n, size = 92, color = C.ink, bg = '#fff', o = 1, ring }) => (
  <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: 24, background: bg, border: `5px solid ${ring ?? color}`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.66, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: o, boxSizing: 'border-box' }}>{n}</div>
);

/** Step chain: three chips with hop arcs. Position by tick (`xs`) or fixed x's. `seq` = [frame, nums] jumps (dot to dot). */
export const Chain: React.FC<{ seq: [number, number[]][]; y: number; xs?: (n: number) => number; fixed?: number[]; end?: number; max?: number; size?: number; labels?: boolean }> = ({ seq, y, xs, fixed, end, max = 6, size = 92, labels = true }) => {
  const f = useCurrentFrame();
  if (f < seq[0][0]) return null;
  const nums = seqv(f, seq);
  const o = ease(f, seq[0][0], 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  const px = nums.map((n, i) => (fixed ? fixed[i] : xs!(n)));
  const d1 = nums[1] - nums[0];
  const d2 = nums[2] - nums[1];
  const eq = d1 === d2;
  const hc = eq ? DARKG : ERR;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {[0, 1].map((i) => {
          const a = px[i] + size * 0.3;
          const b = px[i + 1] - size * 0.3;
          const ty = y - size / 2 - 6;
          return <path key={i} d={`M ${a} ${ty} Q ${(a + b) / 2} ${ty - 70} ${b} ${ty - 4}`} fill="none" stroke={hc} strokeWidth={6} strokeLinecap="round" markerEnd="url(#none)" />;
        })}
      </svg>
      {labels && [0, 1].map((i) => (
        <div key={i} style={{ position: 'absolute', left: (px[i] + px[i + 1]) / 2 - 60, width: 120, top: y - size / 2 - 112, textAlign: 'center', fontSize: 48, fontWeight: 900, color: hc }}>+{nums[i + 1] - nums[i]}</div>
      ))}
      {nums.map((n, i) => (
        <Chip key={i} x={px[i]} y={y} n={n} size={size} color={n > max ? ERR : C.ink} ring={n > max ? ERR : eq ? DARKG : C.line} bg={n > max ? '#fde2e2' : '#fff'} />
      ))}
    </div>
  );
};

/** Number line 1..max with ticks; `ghost` = [from, to] frames for a red ghost tick at max+1. */
export const NLine: React.FC<{ x0: number; y: number; dx: number; max: number; start?: number; end?: number; tint?: (n: number, f: number) => string | undefined; ghost?: [number, number]; ghostLabel?: string; o?: number }> = ({ x0, y, dx, max, start = -1000, end, tint, ghost, ghostLabel, o = 1 }) => {
  const f = useCurrentFrame();
  const op = o * ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (op < 0.003) return null;
  const g = ghost ? ease(f, ghost[0], 8) * (1 - ease(f, ghost[1], 10)) : 0;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: op }}>
      <line x1={x0 - 50} y1={y} x2={x0 + (max - 1) * dx + 50} y2={y} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
      {Array.from({ length: max }, (_, i) => {
        const n = i + 1;
        const t = tint?.(n, f);
        return (
          <g key={n}>
            {t && <circle cx={x0 + i * dx} cy={y + 52} r={34} fill={t} fillOpacity={0.22} />}
            <line x1={x0 + i * dx} y1={y - 16} x2={x0 + i * dx} y2={y + 16} stroke={C.muted} strokeWidth={6} />
            <text x={x0 + i * dx} y={y + 56} fill={t ?? C.ink} fontSize={46} fontWeight={800} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{n}</text>
          </g>
        );
      })}
      {g > 0.01 && (
        <g opacity={g * 0.75}>
          <line x1={x0 + max * dx} y1={y - 16} x2={x0 + max * dx} y2={y + 16} stroke={ERR} strokeWidth={6} />
          <text x={x0 + max * dx} y={y + 56} fill={ERR} fontSize={46} fontWeight={800} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{ghostLabel ?? max + 1}</text>
        </g>
      )}
    </svg>
  );
};

// ---------- the shelf of sets ----------
const R1 = ['1 2 3', '2 3 4', '3 4 5', '4 5 6'];
const R2 = ['1 3 5', '2 4 6'];
const R0 = ['1 1 1', '2 2 2', '3 3 3', '4 4 4', '5 5 5', '6 6 6'];
export const SHELF_X = 1260;
export type ShelfT = { r1?: number[]; r2?: number[]; r0?: number[]; c1?: number; c2?: number; c0?: number; h?: [number, number, number]; dim?: Partial<Record<0 | 1 | 2, [number, number]>>; pulse?: Partial<Record<0 | 1 | 2, [number, number]>>; fake?: number; end?: number; x?: number; y?: number; tick?: number[] };
export const Shelf: React.FC<ShelfT> = ({ r1 = [-1000, -1000, -1000, -1000], r2 = [-1000, -1000], r0 = [-1000, -1000, -1000, -1000, -1000, -1000], c1 = -1000, c2 = -1000, c0 = -1000, h = [-1000, -1000, -1000], dim = {}, pulse = {}, fake, end, x = SHELF_X, y = 170, tick }) => {
  const f = useCurrentFrame();
  const gray = (g: 0 | 1 | 2) => (dim[g] === undefined ? 0 : ease(f, dim[g]![0], 12) * (1 - ease(f, dim[g]![1], 12)));
  const pl = (g: 0 | 1 | 2) => (pulse[g] ? ease(f, pulse[g]![0], 8) * (1 - ease(f, pulse[g]![1], 10)) : 0);
  const col = (g: 0 | 1 | 2) => [AMB, DARKG, C.violet][g];
  const head = (g: 0 | 1 | 2, yy: number, label: string, cstart: number, count: string, hs: number) => (
    <div style={{ position: 'absolute', left: 0, top: yy, opacity: ease(f, hs, 10), whiteSpace: 'nowrap', fontSize: 40, fontWeight: 900, color: col(g) }}>
      {label}
      <span style={{ opacity: ease(f, cstart, 10), color: C.ink, fontWeight: 800 }}>: {count}</span>
    </div>
  );
  const row = (g: 0 | 1 | 2, text: string, yy: number, xx: number, s: number, key: string, fakeRow = false) => {
    const p = ease(f, s, 10);
    return (
      <div key={key} style={{ position: 'absolute', left: xx, top: yy, opacity: p, transform: `translateX(${(1 - p) * 40}px)`, background: fakeRow ? '#fde2e2' : '#fff', border: `4px solid ${fakeRow ? ERR : col(g)}`, borderRadius: 14, padding: '0 18px', fontSize: 44, fontWeight: 900, color: fakeRow ? ERR : C.ink, letterSpacing: 5, whiteSpace: 'nowrap', boxShadow: pl(g) > 0.01 ? `0 0 0 ${pl(g) * 8}px ${col(g)}55` : undefined }}>{text}</div>
    );
  };
  const w = (g: 0 | 1 | 2) => 1 - 0.8 * gray(g);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 580, opacity: end === undefined ? 1 : 1 - ease(f, end, 10) }}>
      <div style={{ opacity: w(1), filter: gray(1) > 0.5 ? 'grayscale(1)' : undefined }}>
        {head(1, 0, 'step 1', c1, '4 sets', h[0])}
        {R1.map((t, i) => row(1, t, 58 + i * 58, 0, r1[i], 'a' + i))}
      </div>
      <div style={{ opacity: w(2), filter: gray(2) > 0.5 ? 'grayscale(1)' : undefined }}>
        {head(2, 300, 'step 2', c2, '2 sets', h[1])}
        {R2.map((t, i) => row(2, t, 358 + i * 58, 0, r2[i], 'b' + i))}
        {fake !== undefined && row(2, '3 5 7', 358, 200, fake, 'fake', true)}
      </div>
      <div style={{ opacity: w(0), filter: gray(0) > 0.5 ? 'grayscale(1)' : undefined }}>
        {head(0, 482, 'step 0', c0, '6 sets', h[2])}
        {R0.map((t, i) => row(0, t, 540 + Math.floor(i / 3) * 58, (i % 3) * 196, r0[i], 'c' + i))}
      </div>
      {tick && [...R1.map((_, i) => 58 + i * 58), ...R2.map((_, i) => 358 + i * 58)].map((yy, i) => (
        <div key={i} style={{ position: 'absolute', left: 190, top: yy + 2, opacity: ease(f, tick[i] ?? 1e9, 8) }}><MarkIcon ok size={42} start={tick[i] ?? 1e9} /></div>
      ))}
    </div>
  );
};
