import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Stage } from '../../lib/grid';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { NUNITO } from '../../lib/fonts';
import { ThumbFrame } from '../../lib/Thumb';
import SEGS from './segs.json';

export const SLUG = '2026-11-19-angle-chase-44';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const VIO = C.violet;
const BLU = C.blue;
const AMB = '#f59f0a';
const RED = C.red;
const GOOD = C.green;
const INK = C.ink;
const GREY = '#c9c9c9';
const GREYT = '#8a91a0';

// ---------- timing from the WAVs: voiced segments per line (segs.json), phrase position by character share ----------
const SG = SEGS as unknown as Record<string, [number, number][]>;
const clean = (t: string) => t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').toLowerCase();
/** Scene-relative frame where `phrase` starts being spoken in line i (estimate, slightly late on purpose). */
const wf = (s: Scene, i: number, phrase: string, off = 4) => {
  const t = clean(s.lines[i].text);
  const k = t.indexOf(phrase.toLowerCase());
  if (k < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  const segs = SG[`${s.id}:${i}`];
  const V = segs.reduce((a, [x, y]) => a + (y - x), 0);
  let target = (k / t.length) * V;
  for (const [a, b] of segs) {
    if (target <= b - a) return s.lines[i].from + a + target + off;
    target -= b - a;
  }
  return s.lines[i].from + segs[segs.length - 1][1];
};
/** Start of the k-th voiced segment of line i (use after a <short pause>). */
const segStart = (s: Scene, i: number, k: number, off = 3) => s.lines[i].from + SG[`${s.id}:${i}`][k][0] + off;
/** Frame just after the last voiced sound of line i (chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const segs = SG[`${s.id}:${i}`];
  return s.lines[i].from + segs[segs.length - 1][1] + 2;
};

// ---------- geometry ----------
type P = [number, number];
type K = 'A' | 'B' | 'C' | 'D' | 'E';
type Pts = Record<K, P>;
const VB_F: Record<K, P> = { A: [160, 35], B: [21.5, 332], C: [298.5, 332], D: [209.9, 141.9], E: [121.2, 118.2] }; // drawn A = 50 deg, BD ~ 0.97 BC (labels say 44)
const VB_V: Record<K, P> = { A: [160, 35], B: [27.8, 332], C: [292.2, 332], D: [204.7, 135.5], E: [100.1, 169.4] }; // drawn A = 48 deg (label says 40)
const place = (vb: Record<K, P>, s: number, ox: number, oy: number): Pts => {
  const o = {} as Pts;
  (Object.keys(vb) as K[]).forEach((k) => (o[k] = [ox + vb[k][0] * s, oy + vb[k][1] * s]));
  return o;
};
const FP = place(VB_F, 2.15, 170, 95);
const VP = place(VB_V, 2.15, 170, 95);

const unit = (v: P, p: P): P => { const dx = p[0] - v[0], dy = p[1] - v[1], L = Math.hypot(dx, dy); return [dx / L, dy / L]; };
const mid = (a: P, b: P): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const bis = (v: P, a: P, b: P, d: number): P => {
  const ua = unit(v, a), ub = unit(v, b);
  const sx = ua[0] + ub[0], sy = ua[1] + ub[1], L = Math.hypot(sx, sy);
  return [v[0] + (sx / L) * d, v[1] + (sy / L) * d];
};
const bump = (f: number, s: number, d = 26) => (f >= s && f < s + d ? Math.sin(((f - s) / d) * Math.PI) : 0);
const bumpMax = (f: number, ss: number[]) => ss.reduce((m, s) => Math.max(m, bump(f, s)), 0);
const vis = (f: number, start: number, end: number) => ease(f, start, 10) * (1 - ease(f, end - 8, 8));

// ---------- small building blocks (HTML) ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; size?: number; color?: string; border?: string; minH?: number; children: React.ReactNode }> = ({ x, y, w, start, end = INF, size = 46, color = C.ink, border, minH, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, minHeight: minH, boxSizing: 'border-box', background: C.card, borderRadius: 26, padding: '16px 28px', fontSize: size, fontWeight: 800, lineHeight: 1.26, color, border: border ? `5px solid ${border}` : 'none', boxShadow: '0 6px 22px rgba(30,40,80,0.09)', ...fadeUp(f, start), opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number; d?: number }> = ({ x, y, value, start, d = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.42, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const CheckMark: React.FC<{ x: number; y: number; start: number; color?: string; size?: number }> = ({ x, y, start, color = C.green, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const CrossMark: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }} width={size} height={size} viewBox="0 0 54 54">
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};
const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 8, borderRadius: 5, background: RED }} />;
};
const NotToScale: React.FC<{ start: number }> = ({ start }) => (
  <Chip x={1450} y={106} start={start} color={RED} size={34} soft>
    not drawn to scale
  </Chip>
);

/** A row of maths built in parts; each part (tex, start frame, optional color) appears on its own word. */
type Part = [string, number, string?];
type RowDef = { parts: Part[]; size?: number };
const Rows: React.FC<{ x: number; y: number; gap: number; rows: RowDef[]; max?: number; end?: number }> = ({ x, y, gap, rows, max = 5, end = INF }) => {
  const f = useCurrentFrame();
  let off = 0;
  rows.forEach((r, j) => { if (j >= max) off += ease(f, r.parts[0][1], 14); });
  return (
    <>
      {rows.map((r, i) => {
        const st = r.parts[0][1];
        if (f < st || f >= end) return null;
        const slot = i - off;
        const op = ease(f, st, 10) * Math.max(0, Math.min(1, slot + 1)) * (1 - ease(f, end - 7, 7));
        if (op <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + slot * gap + (1 - ease(f, st, 12)) * 16, display: 'flex', gap: 16, alignItems: 'center', whiteSpace: 'nowrap', opacity: op }}>
            {r.parts.map(([tex, ps, col], k) => (
              <div key={k} style={{ opacity: ease(f, ps, 8), transform: `translateY(${(1 - ease(f, ps, 10)) * 12}px)` }}>
                <Tex tex={tex} size={r.size ?? 58} color={col ?? C.ink} />
              </div>
            ))}
          </div>
        );
      })}
    </>
  );
};

// ---------- svg pieces ----------
const Tx: React.FC<{ x: number; y: number; size?: number; color?: string; op?: number; children: React.ReactNode }> = ({ x, y, size = 48, color = C.ink, op = 1, children }) => (
  <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={color} opacity={op}>{children}</text>
);
const Poly: React.FC<{ pts: P[]; fill: string; start: number; end?: number; op?: number }> = ({ pts, fill, start, end = INF, op = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end) * op;
  if (o <= 0) return null;
  return <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={fill} opacity={o} />;
};
/** Glowing / drawn-on line from a to b (used to highlight a side). */
const Ln: React.FC<{ a: P; b: P; color: string; w?: number; start?: number; dur?: number; end?: number; dash?: string; op?: number }> = ({ a, b, color, w = 14, start = 0, dur = 20, end = INF, dash, op = 0.6 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur), o = (1 - ease(f, end - 8, 8)) * op;
  if (p <= 0 || o <= 0) return null;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
/** Dashed arrow from p to q that draws itself on, arrowhead at q. */
const Arrow: React.FC<{ a: P; b: P; color: string; start: number; end?: number }> = ({ a, b, color, start, end = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 22), o = 1 - ease(f, end - 8, 8);
  if (p <= 0 || o <= 0) return null;
  const u = unit(a, b), n: P = [-u[1], u[0]];
  const e: P = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const h = 20;
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={6} strokeDasharray="14 10" strokeLinecap="round" />
      {p > 0.95 && <path d={`M ${b[0]} ${b[1]} L ${b[0] - u[0] * h + n[0] * h * 0.6} ${b[1] - u[1] * h + n[1] * h * 0.6} L ${b[0] - u[0] * h - n[0] * h * 0.6} ${b[1] - u[1] * h - n[1] * h * 0.6} Z`} fill={color} />}
    </g>
  );
};

// ---------- angle arcs ----------
type Ph = { from: number; color: string; text?: string; ring?: string };
type ArcDef = { k: string; ph: Ph[]; pulses?: number[]; lr?: number; shift?: P; r?: number };
const SPEC: Record<string, { v: K; a: K; b: K; r: number; lr: number; off?: P; from?: 'a' | 'b' }> = {
  '1': { v: 'A', a: 'B', b: 'C', r: 56, lr: 122, off: [122, 26], from: 'b' }, // angle A
  '2': { v: 'E', a: 'A', b: 'D', r: 48, lr: 100, off: [-140, -46], from: 'a' }, // AED
  '3': { v: 'D', a: 'A', b: 'E', r: 48, lr: 100, off: [112, -62], from: 'a' }, // ADE
  '4': { v: 'E', a: 'D', b: 'B', r: 48, lr: 135 }, // BED
  '5': { v: 'B', a: 'A', b: 'D', r: 42, lr: 150 }, // EBD
  '6': { v: 'D', a: 'E', b: 'B', r: 48, lr: 92 }, // x = BDE
  '7': { v: 'B', a: 'D', b: 'C', r: 52, lr: 108 }, // DBC
  '8': { v: 'D', a: 'B', b: 'C', r: 48, lr: 96 }, // BDC
  '9': { v: 'C', a: 'B', b: 'A', r: 52, lr: 110 }, // angle C
  B: { v: 'B', a: 'A', b: 'C', r: 92, lr: 200 }, // whole angle B
};
const Ag: React.FC<{ p: Pts; def: ArcDef; scale?: number; size?: number }> = ({ p, def, scale = 1, size = 48 }) => {
  const f = useCurrentFrame();
  const sp = SPEC[def.k];
  const v = p[sp.v], a = p[sp.a], b = p[sp.b];
  let cur: Ph | undefined;
  for (const q of def.ph) if (q.from <= f && (!cur || q.from >= cur.from)) cur = q;
  if (!cur) return null;
  const bp = bumpMax(f, def.pulses ?? []);
  const rr = (def.r ?? sp.r) * scale * (1 + 0.3 * bp);
  const ua = unit(v, a), ub = unit(v, b), cr = ua[0] * ub[1] - ua[1] * ub[0];
  const arcAt = (r: number) => {
    const p1 = [v[0] + ua[0] * r, v[1] + ua[1] * r], p2 = [v[0] + ub[0] * r, v[1] + ub[1] * r];
    return { p1, p2, d: `A ${r} ${r} 0 0 ${cr > 0 ? 1 : 0} ${p2[0]} ${p2[1]}` };
  };
  const m = arcAt(rr);
  const grey = cur.color === GREY;
  const col = grey ? GREYT : cur.color;
  const o = cur.from < 0 ? 1 : Math.max(ease(f, cur.from, 8), 0.0);
  const L: P = sp.off ? [v[0] + sp.off[0] * scale, v[1] + sp.off[1] * scale] : bis(v, a, b, (def.lr ?? sp.lr) * scale);
  const sh = def.shift ?? [0, 0];
  let lead: P[] | null = null;
  if (sp.off && cur.text) {
    const u = sp.from === 'b' ? ub : ua;
    const s0: P = [v[0] + u[0] * rr, v[1] + u[1] * rr];
    const dl = unit(s0, L), dist = Math.hypot(L[0] - s0[0], L[1] - s0[1]);
    const cut = Math.min(dist - 6, 40 * scale);
    lead = [s0, [L[0] - dl[0] * cut, L[1] - dl[1] * cut]];
  }
  const ps = cur.from < 0 ? 1 : 0.6 + 0.4 * Math.min(1, pop(f, cur.from));
  const rg = cur.ring ? arcAt(rr + 9) : null;
  return (
    <g opacity={o}>
      <path d={`M ${v[0]} ${v[1]} L ${m.p1[0]} ${m.p1[1]} ${m.d} Z`} fill={grey ? GREY : cur.color} fillOpacity={grey ? 0.4 : 0.3 + 0.25 * bp} stroke={grey ? GREY : cur.color} strokeWidth={4 + 3 * bp} strokeLinejoin="round" />
      {rg && <path d={`M ${rg.p1[0]} ${rg.p1[1]} ${rg.d}`} fill="none" stroke={cur.ring} strokeWidth={7} strokeLinecap="round" />}
      {lead && <line x1={lead[0][0]} y1={lead[0][1]} x2={lead[1][0]} y2={lead[1][1]} stroke={col} strokeWidth={3} strokeLinecap="round" />}
      {cur.text && (
        <g transform={`translate(${L[0] + sh[0]} ${L[1] + sh[1]}) scale(${ps * (1 + 0.3 * bp)})`}>
          <text x={0} y={0} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={col} stroke={C.bg} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">{cur.text}</text>
        </g>
      )}
    </g>
  );
};

// ---------- tick marks ----------
type TickDef = { a: K; b: K; n: number; pulses?: number[]; start?: number; hop?: { a: K; b: K; at: number }; color?: string };
const Tk: React.FC<{ p: Pts; def: TickDef; w?: number }> = ({ p, def, w = 6 }) => {
  const f = useCurrentFrame();
  const st = def.start ?? -100;
  const o = vis(f, st, INF);
  if (o <= 0) return null;
  let a = p[def.a], b = p[def.b];
  if (def.hop) { const t = ease(f, def.hop.at, 26); a = lerp(a, p[def.hop.a], t); b = lerp(b, p[def.hop.b], t); }
  const bp = bumpMax(f, def.pulses ?? []);
  const m = mid(a, b), u = unit(a, b), nx = -u[1], ny = u[0];
  const half = 17 * (1 + 0.6 * bp);
  return (
    <g opacity={o} stroke={def.color ?? INK} strokeWidth={w + 4 * bp} strokeLinecap="round">
      {range(def.n).map((i) => {
        const t = (i - (def.n - 1) / 2) * 16;
        return <line key={i} x1={m[0] + u[0] * t - nx * half} y1={m[1] + u[1] * t - ny * half} x2={m[0] + u[0] * t + nx * half} y2={m[1] + u[1] * t + ny * half} />;
      })}
    </g>
  );
};
type TickKey = 'AB' | 'AC' | 'BD' | 'BC' | 'EA' | 'ED';
const ticksF = (pul: Partial<Record<TickKey, number[]>> = {}): TickDef[] => [
  { a: 'A', b: 'B', n: 1, pulses: pul.AB },
  { a: 'A', b: 'C', n: 1, pulses: pul.AC },
  { a: 'B', b: 'D', n: 2, pulses: pul.BD },
  { a: 'B', b: 'C', n: 2, pulses: pul.BC },
  { a: 'E', b: 'A', n: 3, pulses: pul.EA },
  { a: 'E', b: 'D', n: 3, pulses: pul.ED },
];

// ---------- the figure ----------
const Outline: React.FC<{ p: Pts; w?: number }> = ({ p, w = 6 }) => (
  <g fill="none" stroke={INK} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round">
    <path d={`M ${p.A.join(' ')} L ${p.B.join(' ')} L ${p.C.join(' ')} Z`} />
    <path d={`M ${p.B.join(' ')} L ${p.D.join(' ')} L ${p.E.join(' ')}`} />
  </g>
);
const Letters: React.FC<{ p: Pts }> = ({ p }) => (
  <>
    <Tx x={p.A[0] - 46} y={p.A[1] - 12}>A</Tx>
    <Tx x={p.B[0] - 44} y={p.B[1] + 8}>B</Tx>
    <Tx x={p.C[0] + 44} y={p.C[1] + 8}>C</Tx>
    <Tx x={p.D[0] + 46} y={p.D[1] + 40}>D</Tx>
    <Tx x={p.E[0] - 48} y={p.E[1] + 40}>E</Tx>
  </>
);
const Figure: React.FC<{ p: Pts; arcs: ArcDef[]; ticks: TickDef[]; under?: React.ReactNode; over?: React.ReactNode }> = ({ p, arcs, ticks, under, over }) => (
  <Stage>
    {under}
    <Outline p={p} />
    {arcs.map((d) => <Ag key={d.k} p={p} def={d} />)}
    {ticks.map((t, i) => <Tk key={i} p={p} def={t} />)}
    <Letters p={p} />
    {over}
  </Stage>
);

const gq = (from = -1): Ph => ({ from, color: GREY, text: '?' });
const XPH: Ph = { from: -1, color: INK, text: 'x°' };
const A1PH: Ph = { from: -1, color: VIO, text: '44°' };
/** The nine arcs; `over[k]` replaces the default state of arc k (default: arc 1 = 44°, arc 6 = x°, the rest grey ?). */
const nine = (over: Record<string, Ph[]> = {}, pulses: Record<string, number[]> = {}, extra: Record<string, Partial<ArcDef>> = {}): ArcDef[] => {
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const out: ArcDef[] = keys.map((k) => ({ k, ph: over[k] ?? (k === '1' ? [A1PH] : k === '6' ? [XPH] : [gq()]), pulses: pulses[k], ...(extra[k] ?? {}) }));
  if (over.B) out.push({ k: 'B', ph: over.B, pulses: pulses.B, ...(extra.B ?? {}) });
  return out;
};
const arcsOnly = (over: Record<string, Ph[]>, pulses: Record<string, number[]> = {}, extra: Record<string, Partial<ArcDef>> = {}): ArcDef[] =>
  Object.keys(over).map((k) => ({ k, ph: over[k], pulses: pulses[k], ...(extra[k] ?? {}) }));

// Persistent states of the arcs across the story
const KN = {
  1: { from: -1, color: VIO, text: '44°' } as Ph,
  3: { from: -1, color: VIO, text: '44°' } as Ph,
  8: { from: -1, color: AMB, text: '68°' } as Ph,
  9: { from: -1, color: GRN, text: '68°' } as Ph,
  B: { from: -1, color: GRN, text: '68°' } as Ph,
};
// After solution 2 every arc is known (for traps).
const ALL: Record<string, Ph[]> = {
  '1': [{ from: -1, color: VIO, text: '44°' }],
  '2': [{ from: -1, color: VIO, text: '92°' }],
  '3': [{ from: -1, color: VIO, text: '44°' }],
  '4': [{ from: -1, color: BLU, text: '88°' }],
  '5': [{ from: -1, color: BLU, text: '24°' }],
  '6': [{ from: -1, color: INK, text: 'x°' }],
  '7': [{ from: -1, color: AMB, text: '44°' }],
  '8': [{ from: -1, color: AMB, text: '68°' }],
  '9': [{ from: -1, color: GRN, text: '68°' }],
};

// ---------- right panel: prompt card, choices ----------
const PX = 960;
const PW = 920;
const CH = ['24°', '44°', '64°', '68°', '88°'];
const Prompt: React.FC<{ start: number; end?: number; mark?: number; y?: number; size?: number; variant?: boolean }> = ({ start, end = INF, mark, y = 190, size = 40, variant }) => {
  const f = useCurrentFrame();
  const mkk = (p: number) => ({ background: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, p, 16) * 100}% 100%`, backgroundRepeat: 'no-repeat' as const, borderRadius: 8, padding: '0 4px' });
  return (
    <Card x={PX} y={y} w={PW} start={start} end={end} size={size}>
      {variant ? (
        <>Now ∠A = 40°. BD = BC, and DA = DE with E on AB. <span style={mkk(mark ?? INF)}>What is x = ∠BDE?</span></>
      ) : (
        <>In triangle ABC, AB = AC and ∠A = 44°. Point D is on AC with BD = BC, and point E is on AB with EA = ED. <span style={mkk(mark ?? INF)}>What is the value of x?</span></>
      )}
    </Card>
  );
};
const ChoiceRow: React.FC<{ y: number; start: number; lit?: number[]; green?: number; end?: number }> = ({ y, start, lit = [], green, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <>
      {CH.map((c, i) => {
        const b = lit[i] === undefined ? 0 : bump(f, lit[i]);
        const g = green !== undefined && i === 3 && f >= green;
        const dim = green !== undefined && i !== 3 && f >= green ? 0.45 : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: PX + i * 186, top: y, width: 172, boxSizing: 'border-box', textAlign: 'center', ...fadeUp(f, start + i * 2, 10), opacity: ease(f, start + i * 2, 10) * dim, background: g ? C.green : C.card, color: g ? '#fff' : C.ink, borderRadius: 20, padding: '10px 6px', fontSize: 42, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${g ? C.green : b > 0 ? VIO : 'transparent'}`, transform: `scale(${(1 + 0.12 * b) * (g ? 1 + 0.12 * Math.max(0, 1 - (f - green!) / 18) : 1)})` }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </>
  );
};

// ---------- Intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t9 = wf(scene, 0, 'nine angles', 0), t1 = wf(scene, 0, 'just one', 0), tAll = wf(scene, 0, 'find them all', 0);
  const pul: Record<string, number[]> = {};
  range(9).forEach((i) => (pul[String(i + 1)] = [t9 + i * 6]));
  pul['1'] = [t9, t1];
  const n = Math.max(0, Math.min(9, Math.floor((f - t9) / 6) + 1));
  return (
    <>
      <Figure p={FP} arcs={nine({}, pul)} ticks={ticksF()} />
      {f >= t9 && (
        <div style={{ position: 'absolute', left: 1270, top: 250, width: 300, height: 300, borderRadius: '50%', background: C.card, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900, color: VIO, transform: `scale(${pop(f, t9)})` }}>{n}</div>
      )}
      <Chip x={1420} y={600} start={tAll} color={VIO} size={60} center>
        9 angles · 1 clue
      </Chip>
    </>
  );
};

// ---------- Question ----------
const Question: SceneComponent = ({ scene }) => {
  const q = wf(scene, 3, 'what is x', 0);
  const lit = [wf(scene, 3, 'twenty-four', 0), wf(scene, 3, 'forty-four', 0), wf(scene, 3, 'sixty-four', 0), wf(scene, 3, 'sixty-eight', 0), wf(scene, 3, 'eighty-eight', 0)];
  const L = (i: number) => at(scene, i) + 6;
  return (
    <>
      <Figure
        p={FP}
        arcs={nine({}, { '1': [L(0) + 40], '6': [q] })}
        ticks={ticksF({ AB: [L(0)], AC: [L(0) + 10], BD: [L(1)], BC: [L(1) + 10], EA: [L(2)], ED: [L(2) + 10] })}
        under={
          <>
            <Ln a={FP.A} b={FP.B} color={GRN} start={L(0)} end={L(0) + 40} />
            <Ln a={FP.A} b={FP.C} color={GRN} start={L(0) + 6} end={L(0) + 46} />
            <Ln a={FP.B} b={FP.D} color={AMB} start={L(1)} end={L(1) + 40} />
            <Ln a={FP.B} b={FP.C} color={AMB} start={L(1) + 6} end={L(1) + 46} />
            <Ln a={FP.E} b={FP.A} color={VIO} start={L(2)} end={L(2) + 40} />
            <Ln a={FP.E} b={FP.D} color={VIO} start={L(2) + 6} end={L(2) + 46} />
          </>
        }
      />
      <Prompt start={0} mark={q} />
      <ChoiceRow y={458} start={4} lit={lit} />
    </>
  );
};

// ---------- Asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const m = wf(scene, 1, 'matching tick marks', 0), w = wf(scene, 1, 'watch for them', 0);
  const g = wf(scene, 2, 'our goal is x', 0), tD = wf(scene, 2, 'between d e', 0), tNot = wf(scene, 2, 'not drawn', 0);
  const L1 = at(scene, 1);
  return (
    <>
      <Figure
        p={FP}
        arcs={nine({}, { '6': [g, tD] })}
        ticks={ticksF({ AB: [m, w + 30], AC: [m + 8, w + 38], BD: [m + 40, w + 70], BC: [m + 48, w + 78], EA: [m + 80, w + 110], ED: [m + 88, w + 118] })}
        under={
          <>
            <Ln a={FP.D} b={FP.E} color={BLU} w={18} start={g} op={0.55} />
            <Ln a={FP.D} b={FP.B} color={BLU} w={18} start={tD} op={0.55} />
          </>
        }
      />
      <Card x={PX} y={200} w={PW} start={L1} size={54} border={GRN}>
        same marks = equal sides
      </Card>
      <Chip x={PX} y={380} start={g} color={BLU} size={60}>
        x = ∠BDE
      </Chip>
      <NotToScale start={tNot} />
    </>
  );
};

// ---------- Pause cards ----------
const PauseWrap: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', left: 1195, top: 555, width: 460, height: 500, transform: 'scale(0.58)', transformOrigin: '0 0' }}>
    <Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} />
  </div>
);
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Figure p={FP} arcs={nine()} ticks={ticksF()} />
    <Prompt start={0} />
    <ChoiceRow y={458} start={0} />
    <NotToScale start={0} />
    <PauseWrap scene={scene} />
  </>
);

// ---------- Solution 1 ----------
const Sol1Big: SceneComponent = ({ scene }) => {
  const tTri = wf(scene, 0, 'start with the big triangle', 0), tEq = wf(scene, 0, 'a b equals a c', 0), tM = wf(scene, 0, 'angles at b and c', 0);
  const tAdd = wf(scene, 1, 'all three', 0), t180 = wf(scene, 1, 'one hundred eighty', 0), tMinus = wf(scene, 1, 'minus', 0), t136 = wf(scene, 1, 'one hundred thirty-six', 0);
  const tHalf = wf(scene, 2, 'split', 0), t68 = wf(scene, 2, 'sixty-eight', 0);
  const rows: RowDef[] = [
    { parts: [[T`44^\circ + \angle B + \angle C`, tAdd], [T`= 180^\circ`, t180]] },
    { parts: [[T`180^\circ - 44^\circ`, tMinus], [T`= 136^\circ`, t136]] },
    { parts: [[T`136^\circ \div 2`, tHalf], [T`= 68^\circ`, t68, GRN]] },
  ];
  return (
    <>
      <Figure
        p={FP}
        arcs={nine(
          { '9': [gq(), { from: tM, color: GRN, text: '?' }, { from: t68, color: GRN, text: '68°' }], B: [{ from: tM, color: GRN, text: '?' }, { from: t68, color: GRN, text: '68°' }] },
          { '9': [tM], B: [tM] }
        )}
        ticks={ticksF({ AB: [tEq], AC: [tEq + 8] })}
        under={<Poly pts={[FP.A, FP.B, FP.C]} fill="rgba(12,194,129,0.14)" start={tTri} />}
        over={
          <>
            <Ln a={FP.A} b={FP.B} color={GRN} start={tTri} dur={26} />
            <Ln a={FP.B} b={FP.C} color={GRN} start={tTri + 8} dur={26} />
            <Ln a={FP.C} b={FP.A} color={GRN} start={tTri + 16} dur={26} />
          </>
        }
      />
      <Card x={PX} y={200} w={PW} start={tM} size={50} border={GRN}>
        equal sides → matching angles
      </Card>
      <Rows x={PX} y={400} gap={120} rows={rows} />
      <NotToScale start={0} />
    </>
  );
};

const Sol1Small: SceneComponent = ({ scene }) => {
  const tT = wf(scene, 0, 'triangle b d c', 0), tEq = wf(scene, 0, 'b d equals b c', 0), tAcross = wf(scene, 0, 'across from them', 0);
  const t68 = wf(scene, 1, 'sixty-eight', 0);
  const tTop = wf(scene, 2, 'top triangle', 0), tEq2 = wf(scene, 2, 'e a equals e d', 0), tAt = wf(scene, 2, 'at a and at d', 0);
  const t44 = wf(scene, 3, 'forty-four', 0);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const rows: RowDef[] = [
    { parts: [[T`\angle BDC = \angle C`, L1 + 8], [T`= 68^\circ`, t68, AMB]] },
    { parts: [[T`\angle ADE = \angle A`, L3 + 8], [T`= 44^\circ`, t44, VIO]] },
  ];
  const mBD = mid(FP.B, FP.D), mBC = mid(FP.B, FP.C), mED = mid(FP.E, FP.D), mEA = mid(FP.E, FP.A);
  const a9 = bis(FP.C, FP.B, FP.A, 50), a8 = bis(FP.D, FP.B, FP.C, 48), a1 = bis(FP.A, FP.B, FP.C, 52), a3 = bis(FP.D, FP.A, FP.E, 46);
  return (
    <>
      <Figure
        p={FP}
        arcs={nine(
          {
            '1': [KN[1]],
            '9': [KN[9], { ...KN[9], from: tAcross, ring: AMB }],
            '8': [gq(), { from: tAcross, color: AMB, text: '?', ring: AMB }, { from: t68, color: AMB, text: '68°', ring: AMB }],
            '3': [gq(), { from: tAt, color: VIO, text: '?' }, { from: t44, color: VIO, text: '44°' }],
            B: [KN.B],
          },
          { '8': [tAcross], '9': [tAcross + 10], '1': [tAt + 10], '3': [tAt] }
        )}
        ticks={ticksF({ BD: [tEq], BC: [tEq + 10], EA: [tEq2], ED: [tEq2 + 10] })}
        under={
          <>
            <Poly pts={[FP.B, FP.D, FP.C]} fill="rgba(245,159,10,0.14)" start={tT} end={L2} />
            <Poly pts={[FP.A, FP.E, FP.D]} fill="rgba(123,97,255,0.14)" start={tTop} />
            <Arrow a={mBD} b={a9} color={AMB} start={tAcross} end={L2} />
            <Arrow a={mBC} b={a8} color={AMB} start={tAcross + 14} end={L2} />
            <Arrow a={mED} b={a1} color={VIO} start={tAt} end={L3 + 20} />
            <Arrow a={mEA} b={a3} color={VIO} start={tAt + 14} end={L3 + 20} />
          </>
        }
      />
      <Card x={PX} y={200} w={PW} start={tAcross} end={L2} size={50} border={AMB}>
        across from equal sides
      </Card>
      <Card x={PX} y={200} w={PW} start={tAt} size={50} border={VIO}>
        across from equal sides
      </Card>
      <Rows x={PX} y={400} gap={120} rows={rows} />
      <NotToScale start={0} />
    </>
  );
};

const Sol1Line: SceneComponent = ({ scene }) => {
  const tLine = wf(scene, 0, 'a, d and c', 0), tThree = wf(scene, 0, 'three angles at d', 0), t180a = wf(scene, 0, 'make one hundred', 0);
  const t44 = wf(scene, 1, 'forty-four', 0), tPx = wf(scene, 1, 'plus x', 0), t68 = wf(scene, 1, 'sixty-eight', 0), tEq = wf(scene, 1, 'equals', 0);
  const t44b = wf(scene, 2, 'forty-four', 0), t112 = wf(scene, 2, 'is one hundred twelve', 0), tSo = wf(scene, 2, 'so x is', 0), t112b = wf(scene, 2, 'minus one hundred twelve', 0);
  const reveal = segStart(scene, 4, 0, 0), end3 = lineEnd(scene, 4);
  const rows: RowDef[] = [
    { parts: [[T`44^\circ`, t44], [T`{}+ x`, tPx], [T`{}+ 68^\circ`, t68], [T`= 180^\circ`, tEq]] },
    { parts: [[T`44^\circ + 68^\circ`, t44b], [T`= 112^\circ`, t112]] },
    { parts: [[T`x = 180^\circ`, tSo], [T`{}- 112^\circ`, t112b], [T`= 68^\circ`, reveal, GOOD]], size: 62 },
  ];
  return (
    <>
      <Figure
        p={FP}
        arcs={nine(
          {
            '1': [KN[1]],
            '3': [KN[3]],
            '8': [KN[8]],
            '6': [{ from: -1, color: INK, text: 'x°' }, { from: reveal, color: GOOD, text: '68°' }],
            '9': [KN[9]],
            B: [KN.B],
          },
          { '3': [tThree], '6': [tThree + 8, reveal], '8': [tThree + 16] }
        )}
        ticks={ticksF()}
        over={<Ln a={FP.A} b={FP.C} color={GRN} w={18} start={tLine} dur={30} op={0.5} />}
      />
      <Card x={PX} y={200} w={PW} start={tLine} size={50} border={GRN}>
        straight line: 180°
      </Card>
      <ChoiceRow y={330} start={0} green={reveal} />
      <Rows x={PX} y={430} gap={100} rows={rows} />
      <Confetti x={1770} y={815} start={reveal} seed={44} />
      <Badge x={1770} y={815} value="68°" start={reveal} d={180} />
      <Chime start={end3} />
      {t180a < 0 && null}
      <NotToScale start={0} />
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const t0 = wf(scene, 0, 'triangle e b d', 0), t0b = wf(scene, 0, 'angles at b and e', 0);
  const t1a = wf(scene, 1, 'sixty-eight', 0), t1b = wf(scene, 1, 'one hundred thirty-six', 0);
  const t2m = wf(scene, 2, 'minus', 0), t2a = wf(scene, 2, 'forty-four', 0);
  const t3a = wf(scene, 3, 'the whole angle', 0), t3b = wf(scene, 3, 'take away', 0), t3c = wf(scene, 3, 'twenty-four', 0);
  const t4a = wf(scene, 4, 'two angles', 0), t4b = wf(scene, 4, 'eighty-eight', 0);
  const t5m = wf(scene, 5, 'minus', 0), t5a = wf(scene, 5, 'ninety-two', 0);
  const t6l = wf(scene, 6, 'a, e and b', 0), t6m = wf(scene, 6, 'minus', 0), t6a = wf(scene, 6, 'eighty-eight', 0);
  const t7a = wf(scene, 7, 'twenty-four', 0), t7b = wf(scene, 7, 'eighty-eight', 0), t7c = wf(scene, 7, 'one hundred twelve', 0);
  const t8m = wf(scene, 8, 'minus', 0), t8a = wf(scene, 8, 'sixty-eight', 0);
  const t9 = wf(scene, 9, 'all nine', 0), t9b = wf(scene, 9, 'double-checks', 0);
  const rows: RowDef[] = [
    { parts: [[T`68^\circ + 68^\circ`, L(1) + 6], [T`= 136^\circ`, t1b]] },
    { parts: [[T`\angle DBC = 180^\circ - 136^\circ`, t2m - 10], [T`= 44^\circ`, t2a, AMB]] },
    { parts: [[T`\angle EBD = 68^\circ - 44^\circ`, t3b], [T`= 24^\circ`, t3c, BLU]] },
    { parts: [[T`44^\circ + 44^\circ`, t4a], [T`= 88^\circ`, t4b]] },
    { parts: [[T`\angle AED = 180^\circ - 88^\circ`, t5m - 10], [T`= 92^\circ`, t5a, VIO]] },
    { parts: [[T`\angle BED = 180^\circ - 92^\circ`, t6m - 10], [T`= 88^\circ`, t6a, BLU]] },
    { parts: [[T`24^\circ + 88^\circ`, t7a], [T`= 112^\circ`, t7c]] },
    { parts: [[T`x = 180^\circ - 112^\circ`, t8m - 10], [T`= 68^\circ`, t8a, GOOD]], size: 62 },
  ];
  const nPulse = 9;
  const pr = (i: number) => t9 + i * 7;
  const pul: Record<string, number[]> = {
    '5': [t0b], '4': [t0b + 8, pr(3)], '8': [L(1) + 6, pr(7)], '9': [L(1) + 14, pr(8)], '1': [L(4) + 4, pr(0)], '3': [L(4) + 14, pr(2)], '2': [t6l + 20, pr(1)],
    B: [t3a], '6': [pr(5)], '7': [pr(6)],
  };
  pul['5'].push(pr(4));
  const n = Math.max(0, Math.min(nPulse, 1 + Math.floor((useCurrentFrame() - t9) / 7)));
  return (
    <>
      <Figure
        p={FP}
        arcs={nine(
          {
            '1': [KN[1]],
            '3': [KN[3]],
            '8': [KN[8]],
            '9': [KN[9]],
            B: [KN.B],
            '7': [gq(), { from: t2a, color: AMB, text: '44°' }],
            '5': [gq(), { from: t3c, color: BLU, text: '24°' }],
            '2': [gq(), { from: t5a, color: VIO, text: '92°' }],
            '4': [gq(), { from: t6a, color: BLU, text: '88°' }],
            '6': [{ from: -1, color: INK, text: 'x°' }, { from: t8a, color: GOOD, text: '68°' }],
          },
          pul
        )}
        ticks={ticksF()}
        under={<Poly pts={[FP.E, FP.B, FP.D]} fill="rgba(60,131,246,0.14)" start={t0} end={L(8) + 400} />}
        over={
          <>
            <Ln a={FP.A} b={FP.B} color={GRN} w={18} start={t6l} dur={26} end={L(7)} op={0.5} />
            <Ln a={FP.E} b={FP.B} color={BLU} w={14} start={L(7) + 6} dur={22} end={L(8)} op={0.6} />
            <Ln a={FP.B} b={FP.D} color={BLU} w={14} start={L(7) + 12} dur={22} end={L(8)} op={0.6} />
            <Ln a={FP.D} b={FP.E} color={BLU} w={14} start={L(7) + 18} dur={22} end={L(8)} op={0.6} />
          </>
        }
      />
      <Rows x={PX} y={200} gap={105} rows={rows} max={5} />
      <Chip x={PX} y={742} start={t9} color={GOOD} size={48}>
        {n} / 9 angles
      </Chip>
      <Chip x={PX + 400} y={742} start={t9b} color={GRN} size={48} soft>
        double-check ✓
      </Chip>
      <NotToScale start={0} />
    </>
  );
};

// ---------- Traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const aA = wf(scene, 0, 'choice a', 0), aM = wf(scene, 0, 'sixty-eight minus', 0), aB = wf(scene, 0, 'angle b d c', 0), aC = wf(scene, 0, 'minus angle a', 0);
  const b1 = wf(scene, 1, 'twenty-four is', 0), b2 = wf(scene, 1, 'angle e b d', 0), b3 = wf(scene, 1, 'not x', 0);
  const cB = wf(scene, 2, 'choice b', 0), cN = wf(scene, 2, 'neighbor', 0), cX = wf(scene, 2, 'mixed up x', 0);
  const dC = wf(scene, 3, 'choice c', 0), dU = wf(scene, 3, 'used ninety-two', 0);
  const e1 = wf(scene, 4, 'but ninety-two', 0), e2 = wf(scene, 4, 'the other piece', 0), e3 = wf(scene, 4, 'eighty-eight', 0);
  const fE = wf(scene, 5, 'choice e', 0), fC = wf(scene, 5, 'corner e', 0), fD = wf(scene, 5, 'not d', 0);
  const f = useCurrentFrame();
  return (
    <>
      <Figure
        p={FP}
        arcs={nine(
          ALL,
          { '8': [aB, aM], '1': [aC], '5': [b1], '3': [cX], '6': [cX + 8, cN], '2': [e1], '4': [e3, fC] },
          {}
        )}
        ticks={ticksF()}
      />
      {/* card A */}
      <Card x={PX} y={190} w={PW} start={aA} size={46} border={RED}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <span style={{ color: RED }}>A  24°</span>
          <Tex tex={T`68^\circ - 44^\circ = 24^\circ`} size={50} />
        </div>
        <div style={{ fontSize: 36, color: C.muted, marginTop: 2, opacity: ease(f, aB, 10) }}>∠BDC − ∠A</div>
        <div style={{ fontSize: 36, color: C.muted, marginTop: 2, opacity: ease(f, b2, 10), display: 'flex', alignItems: 'center', gap: 14 }}>
          <span>∠EBD: at corner B, not x</span>
          <svg width={40} height={40} viewBox="0 0 54 54" style={{ transform: `scale(${pop(f, b3)})` }}>
            <path d="M10 10 L44 44 M44 10 L10 44" stroke={RED} strokeWidth={9} fill="none" strokeLinecap="round" />
          </svg>
        </div>
      </Card>
      {/* card B */}
      <Card x={PX} y={440} w={PW} start={cB} size={46} border={RED}>
        <span style={{ color: RED }}>B  44°</span> <span style={{ fontSize: 40, color: C.muted, marginLeft: 20 }}>neighbor, not x</span>
      </Card>
      {/* card C */}
      <Card x={PX} y={535} w={PW} start={dC} size={46} border={RED} minH={166}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <span style={{ color: RED }}>C  64°</span>
          <span style={{ position: 'relative', display: 'inline-block' }}>
            <Tex tex={T`180^\circ - 24^\circ - 92^\circ = 64^\circ`} size={48} color={RED} />
            <span style={{ position: 'absolute', left: -6, top: '50%', height: 8, borderRadius: 5, background: RED, width: `calc(${ease(f, e1, 12) * 100}% + 12px)`, opacity: ease(f, e1, 4) }} />
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginTop: 14, marginLeft: 150, opacity: ease(f, e3, 10) }}>
          <Tex tex={T`180^\circ - 24^\circ - 88^\circ`} size={48} color={GOOD} />
          <svg width={50} height={50} viewBox="0 0 54 54" style={{ transform: `scale(${pop(f, e3 + 14)})` }}>
            <circle cx={27} cy={27} r={27} fill={C.green} />
            <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </Card>
      {/* card E */}
      <Card x={PX} y={724} w={PW} start={fE} size={46} border={RED}>
        <span style={{ color: RED }}>E  88°</span> <span style={{ fontSize: 40, color: C.muted, marginLeft: 20 }}>corner E, not corner D</span>
      </Card>
      <NotToScale start={0} />
      {[dU, fD, L(0)].length < 0 && null}
    </>
  );
};

// ---------- Variant ----------
const vTicks = (hopAt: number, start: number, extra: Partial<Record<'AB' | 'AC' | 'BD' | 'BC' | 'DA' | 'DE', number[]>> = {}): TickDef[] => [
  { a: 'A', b: 'B', n: 1, pulses: extra.AB },
  { a: 'A', b: 'C', n: 1, pulses: extra.AC },
  { a: 'B', b: 'D', n: 2, start, pulses: extra.BD },
  { a: 'B', b: 'C', n: 2, start, pulses: extra.BC },
  { a: 'E', b: 'A', n: 3, start: hopAt - 24, hop: { a: 'D', b: 'A', at: hopAt }, pulses: extra.DA },
  { a: 'E', b: 'D', n: 3, start: hopAt - 24, pulses: extra.DE },
];
const Variant: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  const tB = wf(scene, 1, 'b d equal', 0), tNow = wf(scene, 1, 'but now', 0), tDA = wf(scene, 1, 'd a equal', 0);
  const tQ = wf(scene, 2, 'what is', 0), t40 = wf(scene, 0, 'forty degrees', 0);
  return (
    <>
      <Figure
        p={VP}
        arcs={arcsOnly({ '1': [{ from: -1, color: VIO, text: '40°' }], '6': [{ from: tQ, color: INK, text: 'x°' }] }, { '1': [t40], '6': [tQ + 6] }, { '6': { lr: 165 } })}
        ticks={vTicks(tDA, tB, { DA: [tDA + 30], DE: [tDA + 36] })}
        under={<Ln a={VP.D} b={VP.E} color={BLU} w={18} start={tQ} op={0.0} />}
      />
      <Chip x={PX} y={200} start={at(scene, 0)} color={VIO} size={54}>
        ∠A = 40°
      </Chip>
      <Chip x={PX} y={330} start={tB} color={AMB} size={54}>
        BD = BC
      </Chip>
      <Chip x={PX} y={460} start={tNow} color={RED} size={54} soft>
        new: DA = DE
      </Chip>
      <Chip x={PX} y={600} start={tQ} color={BLU} size={60}>
        x = ∠BDE
      </Chip>
      <NotToScale start={0} />
      {L1 < 0 && null}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Figure
      p={VP}
      arcs={arcsOnly({ '1': [{ from: -1, color: VIO, text: '40°' }], '6': [{ from: -1, color: INK, text: 'x°' }] }, {}, { '6': { lr: 165 } })}
      ticks={vTicks(-10, -100)}
    />
    <Prompt start={0} variant />
    <NotToScale start={0} />
    <PauseWrap scene={scene} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const t180 = wf(scene, 0, 'one hundred eighty minus', 0), t140 = wf(scene, 0, 'one hundred forty', 0), tHalf = wf(scene, 0, 'half is seventy', 0), tBC = wf(scene, 0, 'at b and at c', 0);
  const t70 = wf(scene, 1, 'seventy again', 0), t70a = wf(scene, 0, 'seventy', 0);
  const tDA = wf(scene, 2, 'now d a', 0), tAE = wf(scene, 2, 'at a and at e', 0), t40 = wf(scene, 2, 'forty each', 0);
  const t100a = wf(scene, 3, 'that makes', 0), t100 = wf(scene, 3, 'hundred.', 0);
  const t4a = wf(scene, 4, 'at d', 0), t170 = wf(scene, 4, 'is one hundred seventy', 0), tSo = wf(scene, 4, 'so x is', 0);
  const reveal = segStart(scene, 6, 0, 0), end5 = lineEnd(scene, 6);
  const rows: RowDef[] = [
    { parts: [[T`180^\circ - 40^\circ`, t180], [T`= 140^\circ`, t140]] },
    { parts: [[T`140^\circ \div 2`, tHalf], [T`= 70^\circ`, t70a, GRN]] },
    { parts: [[T`\angle BDC = \angle C`, L(1) + 6], [T`= 70^\circ`, t70, AMB]] },
    { parts: [[T`\angle ADE = 180^\circ - 40^\circ - 40^\circ`, t100a], [T`= 100^\circ`, t100, VIO]], size: 50 },
    { parts: [[T`100^\circ + 70^\circ`, t4a], [T`= 170^\circ`, t170]] },
    { parts: [[T`x = 180^\circ - 170^\circ`, tSo], [T`= 10^\circ`, reveal, GOOD]], size: 62 },
  ];
  const mDE = mid(VP.D, VP.E), mDA = mid(VP.D, VP.A);
  const a1 = bis(VP.A, VP.B, VP.C, 52), a2 = bis(VP.E, VP.A, VP.D, 46);
  return (
    <>
      <Figure
        p={VP}
        arcs={arcsOnly(
          {
            '1': [{ from: -1, color: VIO, text: '40°' }],
            B: [gq(tBC), { from: tBC, color: GRN, text: '70°' }],
            '9': [gq(tBC), { from: tBC, color: GRN, text: '70°' }],
            '8': [gq(L(1)), { from: t70, color: AMB, text: '70°' }],
            '2': [gq(tAE), { from: t40, color: VIO, text: '40°' }],
            '3': [gq(t100a), { from: t100, color: VIO, text: '100°' }],
            '6': [{ from: -1, color: INK, text: 'x°' }, { from: reveal, color: GOOD, text: '10°' }],
          },
          { '1': [tAE], '2': [tAE + 10], '9': [t70 - 10], '8': [t70], '3': [t100a + 20], '6': [t4a + 40, reveal] },
          { '6': { lr: 165 }, B: { lr: 170 } }
        )}
        ticks={vTicks(-10, -100, { DA: [tDA], DE: [tDA + 8] })}
        under={
          <>
            <Poly pts={[VP.A, VP.E, VP.D]} fill="rgba(123,97,255,0.14)" start={tDA} end={L(4)} />
            <Arrow a={mDE} b={a1} color={VIO} start={tAE} end={L(3)} />
            <Arrow a={mDA} b={a2} color={VIO} start={tAE + 14} end={L(3)} />
          </>
        }
        over={
          <>
            <Ln a={VP.A} b={VP.C} color={GRN} w={18} start={L(4)} dur={26} op={0.5} />
          </>
        }
      />
      <Rows x={PX} y={190} gap={92} rows={rows} max={6} />
      <Confetti x={1760} y={810} start={reveal} seed={10} />
      <Badge x={1760} y={810} value="10°" start={reveal} d={190} />
      <Chime start={end5} />
      <NotToScale start={0} />
    </>
  );
};

// ---------- Recap ----------
const IconTri: React.FC<{ cx: number; cy: number; start: number; arrows: number }> = ({ cx, cy, start, arrows }) => {
  const f = useCurrentFrame();
  const A: P = [cx, cy - 150], B: P = [cx - 170, cy + 120], Cc: P = [cx + 170, cy + 120];
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, start, 12) }} viewBox="0 0 1920 1080">
      <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`} fill="rgba(12,194,129,0.12)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {[mid(A, B), mid(A, Cc)].map((m, i) => {
        const u = unit(i ? A : A, i ? Cc : B), nx = -u[1], ny = u[0];
        return <line key={i} x1={m[0] - nx * 18} y1={m[1] - ny * 18} x2={m[0] + nx * 18} y2={m[1] + ny * 18} stroke={INK} strokeWidth={7} strokeLinecap="round" />;
      })}
      <path d={`M ${B[0] + 64} ${B[1]} A 64 64 0 0 0 ${B[0] + 64 * Math.cos(Math.atan2(150 + 120, 170))} ${B[1] - 64 * Math.sin(Math.atan2(270, 170))} L ${B[0]} ${B[1]} Z`} fill="rgba(245,159,10,0.35)" stroke={AMB} strokeWidth={4} />
      <path d={`M ${Cc[0] - 64} ${Cc[1]} A 64 64 0 0 1 ${Cc[0] - 64 * Math.cos(Math.atan2(270, 170))} ${Cc[1] - 64 * Math.sin(Math.atan2(270, 170))} L ${Cc[0]} ${Cc[1]} Z`} fill="rgba(245,159,10,0.35)" stroke={AMB} strokeWidth={4} />
      <Arrow a={mid(A, B)} b={[Cc[0] - 70, Cc[1] - 30]} color={VIO} start={arrows} />
      <Arrow a={mid(A, Cc)} b={[B[0] + 70, B[1] - 30]} color={VIO} start={arrows + 14} />
    </svg>
  );
};
const IconLine: React.FC<{ cx: number; cy: number; start: number }> = ({ cx, cy, start }) => {
  const f = useCurrentFrame();
  const P0: P = [cx, cy + 100];
  const ray = (deg: number): P => [P0[0] + 230 * Math.cos((deg * Math.PI) / 180), P0[1] - 230 * Math.sin((deg * Math.PI) / 180)];
  const sec = (a: number, b: number, col: string) => {
    const p1: P = [P0[0] + 80 * Math.cos((a * Math.PI) / 180), P0[1] - 80 * Math.sin((a * Math.PI) / 180)];
    const p2: P = [P0[0] + 80 * Math.cos((b * Math.PI) / 180), P0[1] - 80 * Math.sin((b * Math.PI) / 180)];
    return <path d={`M ${P0.join(' ')} L ${p1.join(' ')} A 80 80 0 0 0 ${p2.join(' ')} Z`} fill={col} fillOpacity={0.35} stroke={col} strokeWidth={4} />;
  };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, start, 12) }} viewBox="0 0 1920 1080">
      <line x1={cx - 250} y1={P0[1]} x2={cx + 250} y2={P0[1]} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <line x1={P0[0]} y1={P0[1]} x2={ray(125)[0]} y2={ray(125)[1]} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <line x1={P0[0]} y1={P0[1]} x2={ray(55)[0]} y2={ray(55)[1]} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {sec(0, 55, AMB)}
      {sec(55, 125, GRN)}
      {sec(125, 180, VIO)}
    </svg>
  );
};
const IconTriangle3: React.FC<{ cx: number; cy: number; start: number }> = ({ cx, cy, start }) => {
  const f = useCurrentFrame();
  const A: P = [cx - 40, cy - 140], B: P = [cx - 200, cy + 110], Cc: P = [cx + 210, cy + 110];
  const sec = (v: P, a: P, b: P, col: string) => {
    const ua = unit(v, a), ub = unit(v, b), cr = ua[0] * ub[1] - ua[1] * ub[0];
    const p1 = [v[0] + ua[0] * 62, v[1] + ua[1] * 62], p2 = [v[0] + ub[0] * 62, v[1] + ub[1] * 62];
    return <path d={`M ${v.join(' ')} L ${p1.join(' ')} A 62 62 0 0 ${cr > 0 ? 1 : 0} ${p2.join(' ')} Z`} fill={col} fillOpacity={0.35} stroke={col} strokeWidth={4} />;
  };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, start, 12) }} viewBox="0 0 1920 1080">
      <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {sec(A, B, Cc, VIO)}
      {sec(B, Cc, A, GRN)}
      {sec(Cc, A, B, AMB)}
    </svg>
  );
};
const Recap: SceneComponent = ({ scene }) => {
  const tEq = wf(scene, 0, 'two equal sides', 0), tAng = wf(scene, 0, 'two equal angles', 0);
  const tLine = wf(scene, 1, 'on a straight line', 0), tTri = wf(scene, 1, 'inside a triangle', 0);
  const CY = 400;
  return (
    <>
      <IconTri cx={330} cy={CY} start={tEq} arrows={tAng} />
      <IconLine cx={960} cy={CY} start={tLine} />
      <IconTriangle3 cx={1590} cy={CY} start={tTri} />
      <Card x={50} y={620} w={560} start={tAng} size={40} border={VIO}>
        equal sides → equal angles across from them
      </Card>
      <Card x={680} y={620} w={560} start={tLine} size={44} border={GRN}>
        straight line: 180°
      </Card>
      <Card x={1310} y={620} w={560} start={tTri} size={44} border={AMB}>
        triangle: 180°
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Spot the tick marks!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  's1-big': Sol1Big,
  's1-small': Sol1Small,
  's1-line': Sol1Line,
  s2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale figure, 44° at A, x° glowing at D, the other seven arcs grey ?. No answer, no choices.
export const Thumb: React.FC = () => {
  const p = place(VB_F, 1.78, 40, 18);
  const sc = 1.15;
  const arcs = nine({ '6': [{ from: -1, color: VIO, text: 'x°' }] }, {}, { '6': { r: 70 }, '1': { r: 64 } });
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['9 Angles.', '1 Clue.']}>
      <div style={{ position: 'relative', width: 640, height: 660 }}>
        <svg width={640} height={660} viewBox="0 0 640 660" style={{ position: 'absolute', left: 0, top: 0 }}>
          <Outline p={p} w={9} />
          {arcs.map((d) => <Ag key={d.k} p={p} def={d} scale={sc} size={56} />)}
          {ticksF().map((t, i) => <Tk key={i} p={p} def={t} w={9} />)}
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
