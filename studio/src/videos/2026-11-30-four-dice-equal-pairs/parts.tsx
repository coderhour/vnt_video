import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { type Scene, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-30-four-dice-equal-pairs';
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
export const DC = ['#e8575a', '#3c83f6', C.primary, AMB];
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


// ---------- pairings ----------
export const LIGHT_G = '#d9f5e3';
export const LIGHT_R = '#fde2e2';
export const NEUT = '#9aa3b5';
export const PAIRS: [[number, number], [number, number]][] = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];

/** A bracket under dice `a` and `b` (x positions) hanging `d` below `yb`, with a sum bubble at its bottom. */
export const Arc: React.FC<{ xa: number; xb: number; yb: number; d: number; color: string; label?: string; fill?: string; fs: number; o?: number; part?: 'line' | 'bubble' }> = ({ xa, xb, yb, d, color, label, fill = '#fff', fs, o = 1, part }) => {
  const r = Math.min(18, d * 0.6);
  const y0 = yb + 8;
  const y1 = yb + d;
  const mid = (xa + xb) / 2;
  const bw = fs * 1.5 + (label && label.length > 2 ? fs * 0.5 : 0);
  const bh = fs * 1.3;
  return (
    <g opacity={o}>
      {part !== 'bubble' && <path d={`M ${xa} ${y0} L ${xa} ${y1 - r} Q ${xa} ${y1} ${xa + r} ${y1} L ${xb - r} ${y1} Q ${xb} ${y1} ${xb} ${y1 - r} L ${xb} ${y0}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />}
      {part !== 'line' && label !== undefined && (
        <g>
          <rect x={mid - bw / 2} y={y1 - bh / 2} width={bw} height={bh} rx={bh * 0.3} fill={fill} stroke={color} strokeWidth={5} />
          <text x={mid} y={y1 + 2} fill={color === NEUT ? C.ink : color} fontSize={fs} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{label}</text>
        </g>
      )}
    </g>
  );
};

/**
 * Four dice (red, blue, green, gold) centred on cx with one of the three pairings (`p`) drawn as brackets.
 * `sums` = frames when each bracket's sum bubble appears (omit for no sums). Bubbles go green if both
 * sums are equal and showing, red if not, violet while only one shows. `neutral` keeps them grey.
 */
export const Pairing: React.FC<{ cx: number; y: number; s: number; vals: number[]; p: number; sums?: [number, number]; neutral?: boolean; o?: number; start?: number; dim?: boolean; bare?: boolean }> = ({ cx, y, s, vals, p, sums, neutral, o = 1, start, dim, bare }) => {
  const f = useCurrentFrame();
  const sp = s * 1.3;
  const xs = [0, 1, 2, 3].map((i) => cx + (i - 1.5) * sp);
  const fs = Math.max(48, s * 0.3);
  const bh = fs * 1.3;
  const d1 = bh * 0.7;
  const dOf = (i: number) => ((p === 2 && i === 0) || (p === 1 && i === 1) ? d1 + bh + 12 : d1);
  const yb = y + s / 2;
  const oo = o * (start === undefined ? 1 : ease(f, start, 12));
  if (oo < 0.003) return null;
  const pr = PAIRS[p];
  const sv = pr.map(([a, b]) => vals[a] + vals[b]);
  const show = pr.map((_, i) => sums !== undefined && f >= sums[i]);
  const both = show[0] && show[1];
  const eq = sv[0] === sv[1];
  const col = neutral ? NEUT : both ? (eq ? C.green : C.red) : show.some(Boolean) ? C.violet : NEUT;
  const fill = neutral ? '#eef0f5' : both ? (eq ? LIGHT_G : LIGHT_R) : '#fff';
  return (
    <g opacity={oo}>
      {!bare && (['line', 'bubble'] as const).map((part) => pr.map(([a, b], i) => <Arc key={part + i} part={part} xa={xs[a]} xb={xs[b]} yb={yb} d={dOf(i)} color={col} fs={fs} fill={fill} label={show[i] ? String(sv[i]) : undefined} o={dim ? 0.5 : 1} />))}
      {vals.map((v, i) => <Die key={i} x={xs[i]} y={y} s={s} v={v} color={DC[i]} />)}
    </g>
  );
};

/** Four-sided die (triangle) showing "1–4". */
export const D4: React.FC<{ x: number; y: number; s?: number; color: string; start?: number }> = ({ x, y, s = 190, color, start }) => {
  const f = useCurrentFrame();
  const o = start === undefined ? 1 : ease(f, start, 12);
  const r = s * 0.62;
  const pts = [0, 1, 2].map((i) => [Math.cos(((i * 120 - 90) * Math.PI) / 180) * r, Math.sin(((i * 120 - 90) * Math.PI) / 180) * r + r * 0.12]);
  return (
    <g opacity={o} transform={`translate(${x} ${y})`}>
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} stroke={color} strokeWidth={12} strokeLinejoin="round" />
      <text x={0} y={r * 0.3} fill="#fff" fontSize={s * 0.3} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">1–4</text>
    </g>
  );
};
