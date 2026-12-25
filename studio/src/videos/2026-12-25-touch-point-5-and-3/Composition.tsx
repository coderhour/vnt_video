import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { ThumbFrame } from '../../lib/Thumb';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-touch-point-5-and-3';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Pt = [number, number];
const INK = '#333333', BG = '#7d8ba8', GRN = '#0cc281', VIO = C.violet, AMB = C.amber, RED = C.red, BLU = C.blue, TEAL = '#14b8a6', GREY = '#9aa3b5';
const PX = 1000;
const T = String.raw;
// Uppercase 2-3 letter names (ABQ, FE …) are set upright.
const m = (s: string) => s.replace(/\b[A-Z]{2,3}\b/g, (w) => T`\mathrm{${w}}`);
const pts = (...p: Pt[]) => p.map((q) => q.join(',')).join(' ');
const mid = (a: Pt, b: Pt, t = 0.5): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cen = (...p: Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const op = (f: number, s: number, e?: number) => ease(f, s, 12) * (e === undefined ? 1 : 1 - ease(f, e, 12));
const L = (scene: Scene, i: number, t = 0) => at(scene, i, t);
const END = (scene: Scene, i: number) => at(scene, i, 1);

// ---------------------------------------------------------------- svg primitives
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
const Fx: React.FC<{ s?: number; e?: number; children: React.ReactNode }> = ({ s = -99, e, children }) => {
  const o = op(useCurrentFrame(), s, e);
  return o > 0.005 ? <g opacity={o}>{children}</g> : null;
};
const Poly: React.FC<{ p: Pt[]; color: string; s?: number; e?: number; o?: number; stroke?: string; sw?: number; pulse?: boolean; dash?: string }> = ({ p, color, s, e, o = 0.25, stroke, sw = 7, pulse, dash }) => {
  const f = useCurrentFrame();
  const fo = pulse ? o + 0.14 * Math.sin(f / 4) : o;
  return (
    <Fx s={s} e={e}>
      <polygon points={pts(...p)} fill={color} fillOpacity={color === 'none' ? 0 : fo} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} />
    </Fx>
  );
};
const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; s?: number; e?: number; dash?: string; dur?: number }> = ({ a, b, color = INK, w = 6, s = -99, e, dash, dur = 16 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, dur);
  const o = e === undefined ? 1 : 1 - ease(f, e, 10);
  if (p <= 0 || o <= 0.005) return null;
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
const Dot: React.FC<{ p: Pt; color?: string; r?: number; s?: number; e?: number }> = ({ p, color = INK, r = 11, s, e }) => (
  <Fx s={s} e={e}><circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} /></Fx>
);
const Ring: React.FC<{ p: Pt; color: string; r?: number; s?: number; e?: number }> = ({ p, color, r = 26, s, e }) => (
  <Fx s={s} e={e}><circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={6} /></Fx>
);
const Tx: React.FC<{ x: number; y: number; children: React.ReactNode; s?: number; e?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ x, y, children, s, e, size = 48, color = INK, anchor = 'middle', weight = 900 }) => (
  <Fx s={s} e={e}>
    <text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} stroke="#fff" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">{children}</text>
  </Fx>
);
const Tk: React.FC<{ a: Pt; b: Pt; n?: number; color?: string; s?: number; e?: number; len?: number; t?: number }> = ({ a, b, n = 1, color = INK, s, e, len = 15, t = 0.5 }) => {
  const c = mid(a, b, t);
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const nr = [-u[1], u[0]];
  const offs = n === 1 ? [0] : [-6, 6];
  return (
    <Fx s={s} e={e}>
      {offs.map((o, i) => (
        <line key={i} x1={c[0] + u[0] * o + nr[0] * len} y1={c[1] + u[1] * o + nr[1] * len} x2={c[0] + u[0] * o - nr[0] * len} y2={c[1] + u[1] * o - nr[1] * len} stroke={color} strokeWidth={5} strokeLinecap="round" />
      ))}
    </Fx>
  );
};
const Br: React.FC<{ x1: number; x2: number; y: number; label: string; color: string; s?: number; e?: number }> = ({ x1, x2, y, label, color, s, e }) => {
  const cx = (x1 + x2) / 2, w = label.length * 25 + 36;
  return (
    <Fx s={s} e={e}>
      <path d={`M${x1},${y - 14} V${y} H${x2} V${y - 14}`} fill="none" stroke={color} strokeWidth={7} strokeLinejoin="round" />
      <rect x={cx - w / 2} y={y - 32} width={w} height={62} rx={31} fill="#fff" stroke={color} strokeWidth={5} />
      <text x={cx} y={y + 14} fontSize={44} fontWeight={900} fill={color} textAnchor="middle">{label}</text>
    </Fx>
  );
};
const Par: React.FC<{ a: Pt; b: Pt; color?: string; s?: number; e?: number; t?: number }> = ({ a, b, color = VIO, s, e, t = 0.5 }) => {
  const c = mid(a, b, t);
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return (
    <Fx s={s} e={e}>
      <g transform={`translate(${c[0]} ${c[1]}) rotate(${ang})`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
        <path d="M-12,-14 L2,0 L-12,14" /><path d="M2,-14 L16,0 L2,14" />
      </g>
    </Fx>
  );
};
const Ang: React.FC<{ v: Pt; p1: Pt; p2: Pt; r?: number; n?: number; color?: string; s?: number; e?: number }> = ({ v, p1, p2, r = 46, n = 1, color = RED, s, e }) => {
  const un = (q: Pt) => { const d = Math.hypot(q[0] - v[0], q[1] - v[1]); return [(q[0] - v[0]) / d, (q[1] - v[1]) / d]; };
  const u1 = un(p1), u2 = un(p2);
  const sweep = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
  return (
    <Fx s={s} e={e}>
      {Array.from({ length: n }, (_, k) => {
        const rr = r + k * 13;
        return <path key={k} d={`M${v[0] + u1[0] * rr},${v[1] + u1[1] * rr} A${rr},${rr} 0 0 ${sweep} ${v[0] + u2[0] * rr},${v[1] + u2[1] * rr}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </Fx>
  );
};

// ---------------------------------------------------------------- html primitives
const Rw: React.FC<{ x?: number; y: number; tex: string; s?: number; e?: number; size?: number; color?: string }> = ({ x = PX, y, tex, s = -99, e, size = 56, color = INK }) => {
  const f = useCurrentFrame();
  const o = op(f, s, e);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - ease(f, s, 12)) * 18}px)`, whiteSpace: 'nowrap', color }}>
      <Tex tex={m(tex)} size={size} color={color} />
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; s?: number; e?: number; color?: string; size?: number; children: React.ReactNode; light?: boolean }> = ({ x, y, s = -99, e, color = VIO, size = 44, children, light }) => {
  const f = useCurrentFrame();
  const o = op(f, s, e);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - ease(f, s, 12)) * 18}px)`, whiteSpace: 'nowrap', background: light ? '#fff' : color, color: light ? color : '#fff', border: light ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{children}</div>
  );
};
const Note: React.FC<{ x: number; y: number; w?: number; s?: number; e?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, w = 760, s = -99, e, size = 42, color = INK, children }) => {
  const f = useCurrentFrame();
  const o = op(f, s, e);
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, fontSize: size, fontWeight: 800, lineHeight: 1.3, color }}>{children}</div>;
};


// ---------------------------------------------------------------- maths (coordinates only: the value of x is never shown)
type Mp = (p: Pt) => Pt;
const mk = (s: number, ox: number, oy: number): Mp => (p) => [ox + s * p[0], oy - s * p[1]];
const sc = (M: Mp) => M([1, 0])[0] - M([0, 0])[0];
const sub = (a: Pt, b: Pt): Pt => [a[0] - b[0], a[1] - b[1]];
const add = (a: Pt, d: Pt): Pt => [a[0] + d[0], a[1] + d[1]];

type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; I: Pt; r: number; F: Pt; G: Pt };
const makeGeo = (ad: number, db: number, ca: number, cb: number): Geo => {
  const ab = ad + db;
  const cosA = (ab * ab + ca * ca - cb * cb) / (2 * ab * ca);
  const C: Pt = [ca * cosA, ca * Math.sqrt(1 - cosA * cosA)];
  const r = (ab * C[1]) / (ab + ca + cb);
  return { A: [0, 0], B: [ab, 0], C, D: [ad, 0], I: [ad, r], r, F: [(C[0] * ad) / ca, (C[1] * ad) / ca], G: [ab + ((C[0] - ab) * db) / cb, (C[1] * db) / cb] };
};
const X1 = Math.sqrt(61) - 4; // x^2 + 8x = 45
const X2 = Math.sqrt(97) - 5; // x^2 + 10x = 72
const MAINg = makeGeo(5, 3, 5 + X1, 3 + X1);
const VARg = makeGeo(6, 4, 6 + X2, 4 + X2);
const { A: Am, B: Bm, C: Cm, D: Dm, I: Im } = MAINg;
const CAL = 5 + X1; // |CA|
const CBL = 3 + X1; // |CB|
// FLAT: CB on the x axis (C at the origin), height AH drawn down to H
const Cf: Pt = [0, 0], Bf: Pt = [CBL, 0], Af: Pt = [CAL / 2, (CAL * Math.sqrt(3)) / 2], Hf: Pt = [CAL / 2, 0], Cmir: Pt = [CAL, 0];
// RING
const O: Pt = [4, 4 * Math.sqrt(3)];
const rot = (p: Pt, deg: number, o: Pt = O): Pt => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), dx = p[0] - o[0], dy = p[1] - o[1];
  return [o[0] + dx * c - dy * s, o[1] + dx * s + dy * c];
};
const K6 = [0, 1, 2, 3, 4, 5];
const cp = (k: number): Pt[] => [Am, Bm, Cm].map((p) => rot(p, 60 * k));
const holeM = K6.map((k) => rot(Cm, 60 * k));
const outerM = K6.map((k) => rot(Am, 60 * k));
const TINT = [VIO, GRN, VIO, GRN, VIO, GRN];
const hexPts = (cx: number, cy: number, R: number): Pt[] => K6.map((k) => [cx + R * Math.cos((k * Math.PI) / 3), cy + R * Math.sin((k * Math.PI) / 3)]);

const col = (c: string, s: string) => T`{\color{${c}}${s}}`;
const cP = (s: string) => col('#7b61ff', s), cG = (s: string) => col('#0cc281', s), cA = (s: string) => col('#f59f0a', s), cR = (s: string) => col('#ef4343', s);

// ---------------------------------------------------------------- shared figure parts
const outward = (M: Mp, a: Pt, b: Pt, d: Pt): Pt => add(mid(M(a), M(b)), d);

const Tri: React.FC<{ g: Geo; M: Mp; ls?: number; s?: number; e?: number }> = ({ g, M, ls = 48, s, e }) => {
  const A = M(g.A), B = M(g.B), Cc = M(g.C);
  return (
    <Fx s={s} e={e}>
      <polygon points={pts(A, B, Cc)} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <Tx x={A[0] - 30} y={A[1] + 50} anchor="end" size={ls}>A</Tx>
      <Tx x={B[0] + 30} y={B[1] + 50} anchor="start" size={ls}>B</Tx>
      <Tx x={Cc[0]} y={Cc[1] - 24} size={ls}>C</Tx>
    </Fx>
  );
};
const Circ: React.FC<{ g: Geo; M: Mp; s?: number; sDots?: number; e?: number }> = ({ g, M, s, sDots, e }) => {
  const I = M(g.I), r = g.r * sc(M);
  return (
    <>
      <Fx s={s} e={e}><circle cx={I[0]} cy={I[1]} r={r} fill={BLU} fillOpacity={0.1} stroke={BLU} strokeWidth={6} /></Fx>
      {[g.D, g.F, g.G].map((q, i) => <Dot key={i} p={M(q)} s={sDots ?? s} e={e} r={10} />)}
    </>
  );
};
const NumLab: React.FC<{ g: Geo; M: Mp; s?: number; ls?: number; d?: boolean; txt: [string, string]; e?: number }> = ({ g, M, s, ls = 48, d = true, txt, e }) => {
  const y = 62 * (ls / 48);
  return (
    <>
      <Tx x={M([g.D[0] / 2, 0])[0]} y={M(g.A)[1] + y} s={s} e={e} size={ls} color={VIO}>{txt[0]}</Tx>
      <Tx x={M([(g.D[0] + g.B[0]) / 2, 0])[0]} y={M(g.A)[1] + y} s={s} e={e} size={ls} color={GRN}>{txt[1]}</Tx>
      {d && <Tx x={M(g.D)[0]} y={M(g.A)[1] + y} s={s} e={e} size={ls}>D</Tx>}
    </>
  );
};
const Arc60: React.FC<{ g: Geo; M: Mp; s?: number; e?: number; ls?: number }> = ({ g, M, s, e, ls = 48 }) => {
  const r = Math.max(34, sc(M) * 0.6);
  const Cc = M(g.C);
  return (
    <>
      <Ang v={Cc} p1={M(g.A)} p2={M(g.B)} r={r} color={RED} s={s} e={e} />
      <Tx x={Cc[0]} y={Cc[1] + r * 3} s={s} e={e} size={ls * 0.82} color={RED}>60°</Tx>
    </>
  );
};
const QMarks: React.FC<{ g: Geo; M: Mp; s?: number; e?: number; ls?: number }> = ({ g, M, s, e, ls = 54 }) => {
  const a = outward(M, g.A, g.C, [-48, -4]), b = outward(M, g.B, g.C, [50, 16]);
  return (
    <>
      <Tx x={a[0]} y={a[1] + 18} anchor="end" s={s} e={e} size={ls} color={GREY}>?</Tx>
      <Tx x={b[0]} y={b[1] + 18} anchor="start" s={s} e={e} size={ls} color={GREY}>?</Tx>
    </>
  );
};
const Cards: React.FC<{ x: number; y: number; w?: number; s?: number; size?: number; text: string }> = ({ x, y, w = 820, s = -99, size = 40, text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 24, padding: '22px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, s) }}>{text.replace(/ = /g, '\u00a0=\u00a0')}</div>
  );
};
const CH = [T`\dfrac{15\sqrt3}{2}`, '15', T`15\sqrt3`, T`16\sqrt3`, '30'];
const ChoiceGrid: React.FC<{ x: number; y: number; start: (i: number) => number; hl?: number }> = ({ x, y, start, hl }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => (
        <div key={i} style={{ position: 'absolute', left: x + (i % 3) * 276, top: y + Math.floor(i / 3) * 156, width: 256, height: 140, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'center', background: hl === i ? 'rgba(33,196,93,0.16)' : C.card, border: hl === i ? `5px solid ${C.green}` : '5px solid transparent', borderRadius: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start(i), 10) }}>
          <span style={{ color: C.muted, fontSize: 36, fontWeight: 800 }}>{'ABCDE'[i]}</span>
          <Tex tex={c} size={48} />
        </div>
      ))}
    </>
  );
};
const Badge: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode; chime?: boolean }> = ({ x, y, start, end, children, chime = true }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <>
      {chime && <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>}
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', display: 'flex', alignItems: 'center', gap: 14 }}>{children}</div>
      )}
    </>
  );
};
const Fold: React.FC<{ M: Mp; s: number; e?: number }> = ({ M, s, e }) => {
  const f = useCurrentFrame();
  const p = ease(f, s + 14, 40);
  const n = Math.hypot(Im[0], Im[1]);
  const u: Pt = [Im[0] / n, Im[1] / n];
  const dd = Dm[0] * u[0] + Dm[1] * u[1];
  const P: Pt = [dd * u[0], dd * u[1]];
  const k = Math.cos(Math.PI * p);
  const Dp: Pt = [P[0] + (Dm[0] - P[0]) * k, P[1] + (Dm[1] - P[1]) * k];
  return <Poly p={[Am, Dp, Im].map(M)} color={AMB} o={0.35} stroke={AMB} sw={5} s={s} e={e} />;
};
const Fly: React.FC<{ from: Pt; to: Pt; s: number; dur?: number; e?: number; children: React.ReactNode }> = ({ from, to, s, dur = 20, e, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, dur);
  const o = op(f, s, e);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p, opacity: o, background: GRN, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};
const Row2: React.FC<{ x?: number; y: number; s?: number; e?: number; children: React.ReactNode }> = ({ x = PX, y, s = -99, e, children }) => {
  const f = useCurrentFrame();
  const o = op(f, s, e);
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - ease(f, s, 12)) * 18}px)`, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>{children}</div>;
};
const TriIcon: React.FC<{ w: number; label: string }> = ({ w, label }) => {
  const h = (w * Math.sqrt(3)) / 2;
  return (
    <svg width={w + 40} height={h + 56} viewBox={`-20 -8 ${w + 40} ${h + 56}`}>
      <polygon points={`0,${h} ${w},${h} ${w / 2},0`} fill={VIO} fillOpacity={0.2} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <text x={w / 2} y={h + 44} fontSize={44} fontWeight={900} fill={INK} textAnchor="middle">{label}</text>
    </svg>
  );
};

// ================================================================ scenes
const MM = mk(90, 150, 765); // main figure, left
const PROMPT = 'The circle inscribed in triangle ABC touches AB at D, with AD = 5 and DB = 3. If angle ACB = 60°, what is the area of triangle ABC?';
const PROMPT2 = 'A circle inscribed in triangle ABC touches AB at D, with AD = 6 and DB = 4. The angle at C is still 60°. What is the area of triangle ABC?';

const RotCopy: React.FC<{ k: number; M: Mp; s: number; e?: number }> = ({ k, M, s, e }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 16);
  const o = Math.min(1, p * 3) * (e === undefined ? 1 : 1 - ease(f, e, 12));
  if (o < 0.005) return null;
  const q = [Am, Bm, Cm].map((v) => M(rot(v, 60 * (k - 1) + 60 * p)));
  return <polygon points={pts(...q)} fill={TINT[k]} fillOpacity={0.18} stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={o} />;
};

const Intro: SceneComponent = ({ scene }) => {
  const M = mk(48, 768, 815);
  const l = (i: number, t = 0) => L(scene, i, t);
  const sk = (k: number) => l(0, 0.1 + 0.12 * (k - 1));
  return (
    <>
      <Svg>
        {[1, 2, 3, 4, 5].map((k) => (
          <Fx key={k} e={sk(k) + 6}><polygon points={pts(...cp(k).map(M))} fill="none" stroke={GREY} strokeWidth={4} strokeDasharray="10 10" opacity={0.6} /></Fx>
        ))}
        <Poly p={cp(0).map(M)} color={VIO} o={0.18} stroke={INK} sw={5} />
        {[1, 2, 3, 4, 5].map((k) => <RotCopy key={k} k={k} M={M} s={sk(k)} e={l(1, 0.05)} />)}
        <Poly p={holeM.map(M)} color={AMB} o={0.4} pulse stroke={AMB} sw={6} s={l(0, 0.8)} e={l(1, 0.05)} />
      </Svg>
      <Chip x={1290} y={600} size={64} color={GRN} s={l(1, 0.35)}>Area = ?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const M = mk(80, 1100, 700);
  const l = (i: number, t = 0) => L(scene, i, t);
  const q = M([5, 2.25]);
  return (
    <>
      <Svg>
        <Tri g={MAINg} M={M} />
        <Circ g={MAINg} M={M} s={l(0, 0.25)} sDots={l(0, 0.55)} />
        <Tx x={M(Dm)[0]} y={M(Am)[1] + 62} s={l(1, 0.1)}>D</Tx>
        <NumLab g={MAINg} M={M} s={l(1, 0.5)} d={false} txt={['5', '3']} />
        <Arc60 g={MAINg} M={M} s={l(2, 0.1)} />
        <Poly p={[Am, Bm, Cm].map(M)} color={GRN} o={0.14} pulse s={l(2, 0.55)} />
        <Tx x={q[0]} y={q[1] + 20} s={l(2, 0.55)} size={64} color={GRN}>?</Tx>
      </Svg>
      <Cards x={60} y={110} text={PROMPT} />
      <ChoiceGrid x={60} y={440} start={(i) => (i < 3 ? l(3, 0.1 + 0.3 * i) : l(4, 0.1 + 0.4 * (i - 3)))} />
      <Chip x={60} y={780} s={l(5, 0.1)} color={C.primary}>Hi, I'm Vantee!</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Svg>
        <Tri g={MAINg} M={MM} />
        <Circ g={MAINg} M={MM} />
        <Tx x={MM(Dm)[0]} y={MM(Am)[1] + 62}>D</Tx>
        <NumLab g={MAINg} M={MM} d={false} txt={['5', '3']} />
        <Arc60 g={MAINg} M={MM} />
        <Seg a={MM(Am)} b={MM(Bm)} color={AMB} w={14} s={l(0, 0.05)} e={l(1, 0)} />
        <QMarks g={MAINg} M={MM} s={l(1, 0.6)} />
      </Svg>
      <Rw y={150} tex={T`AB = 5 + 3 = 8`} size={68} s={l(0, 0.3)} />
      <Chip x={PX} y={290} s={l(1, 0.1)} color={RED}>angle C = 60°</Chip>
      <Chip x={PX} y={400} s={l(1, 0.55)} color={GREY}>CA = ?   CB = ?</Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const M = mk(45, 930, 450);
  return (
    <>
      <Svg>
        <Tri g={MAINg} M={M} ls={40} />
        <Circ g={MAINg} M={M} />
        <NumLab g={MAINg} M={M} d={false} ls={40} txt={['5', '3']} />
        <Arc60 g={MAINg} M={M} ls={40} />
      </Svg>
      <Cards x={60} y={125} size={32} text={PROMPT} />
      <ChoiceGrid x={60} y={390} start={() => -99} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------------------------------------------------------------- solution 1
const Sol1Sides: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const M = MM, Fm = MAINg.F, Gm = MAINg.G;
  const pc = (a: Pt, b: Pt, c: string, w: number, s: number, e?: number) => <Seg a={M(a)} b={M(b)} color={c} w={w} s={s} e={e} dur={10} />;
  const lf = outward(M, Am, Fm, [-46, -4]), lg = outward(M, Bm, MAINg.G, [50, 14]);
  const xf = outward(M, Fm, Cm, [-46, -4]), xg = outward(M, Gm, Cm, [50, 10]);
  return (
    <>
      <Svg>
        <Tri g={MAINg} M={M} />
        <Circ g={MAINg} M={M} />
        <Dot p={M(Im)} r={8} />
        <Tx x={M(Dm)[0]} y={M(Am)[1] + 62}>D</Tx>
        <Arc60 g={MAINg} M={M} />
        {/* line 0: at each corner in turn, its two pieces glow */}
        {pc(Am, Dm, VIO, 16, l(0, 0.08), l(0, 0.38))}{pc(Am, Fm, VIO, 16, l(0, 0.08), l(0, 0.38))}
        {pc(Bm, Dm, GRN, 16, l(0, 0.4), l(0, 0.68))}{pc(Bm, Gm, GRN, 16, l(0, 0.4), l(0, 0.68))}
        {pc(Cm, Fm, AMB, 16, l(0, 0.7), l(1, 0))}{pc(Cm, Gm, AMB, 16, l(0, 0.7), l(1, 0))}
        {/* line 1: fold along AI */}
        <Seg a={M(Am)} b={M(Im)} color={INK} w={5} dash="12 10" s={l(1, 0.08)} e={l(2, 0)} />
        <Fold M={M} s={l(1, 0.22)} e={l(2, 0)} />
        {/* line 2: equal pieces from A and B */}
        {pc(Am, Dm, VIO, 10, l(2, 0.05))}{pc(Am, Fm, VIO, 10, l(2, 0.05))}
        {pc(Bm, Dm, GRN, 10, l(2, 0.5))}{pc(Bm, Gm, GRN, 10, l(2, 0.5))}
        <NumLab g={MAINg} M={M} d={false} s={l(2, 0.1)} txt={['5', '3']} />
        <Tx x={lf[0]} y={lf[1] + 18} anchor="end" s={l(2, 0.3)} color={VIO}>5</Tx>
        <Tx x={lg[0]} y={lg[1] + 18} anchor="start" s={l(2, 0.65)} color={GRN}>3</Tx>
        {/* line 3: x from C */}
        {pc(Cm, Fm, AMB, 10, l(3, 0.05))}{pc(Cm, Gm, AMB, 10, l(3, 0.05))}
        <QMarks g={MAINg} M={M} s={l(2, 0.9)} e={l(3, 0.3)} />
        <Tx x={xf[0]} y={xf[1] + 18} anchor="end" s={l(3, 0.15)} color={AMB}>x</Tx>
        <Tx x={xg[0]} y={xg[1] + 18} anchor="start" s={l(3, 0.15)} color={AMB}>x</Tx>
      </Svg>
      <Chip x={PX} y={130} size={46} s={l(0, 0.05)} color={BLU}>from each corner: two equal pieces</Chip>
      <Rw y={260} tex={T`CA = ${cP('5')} + ${cA('x')}`} size={64} s={l(3, 0.45)} />
      <Rw y={370} tex={T`CB = ${cG('3')} + ${cA('x')}`} size={64} s={l(3, 0.75)} />
    </>
  );
};

const FM = mk(75, 110, 760); // flat, large
const Sol1Height: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const M = FM;
  const A = M(Af), Cc = M(Cf), B = M(Bf), H = M(Hf), Cx = M(Cmir);
  const hk = 30;
  const t0 = l(0, 0.3);
  return (
    <>
      <Svg>
        <Fx e={t0}>
          <Tri g={MAINg} M={MM} />
          <Circ g={MAINg} M={MM} />
          <Arc60 g={MAINg} M={MM} />
        </Fx>
        <Fx s={t0}>
          <polygon points={pts(A, Cc, B)} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <Tx x={A[0]} y={A[1] - 24}>A</Tx>
          <Tx x={Cc[0] - 28} y={Cc[1] + 50} anchor="end">C</Tx>
          <Tx x={B[0] + 28} y={B[1] + 50} anchor="start">B</Tx>
          <Ang v={Cc} p1={B} p2={A} r={50} color={RED} />
        </Fx>
        <Tx x={Cc[0] + 118} y={Cc[1] - 30} s={t0} size={44} color={RED}>60°</Tx>
        <Poly p={[A, H, Cc]} color={BLU} o={0.25} s={l(1, 0.1)} />
        <Seg a={A} b={H} color={INK} w={5} dash="12 10" s={l(0, 0.55)} />
        <Fx s={l(0, 0.75)}><path d={`M${H[0]},${H[1] - hk} L${H[0] + hk},${H[1] - hk} L${H[0] + hk},${H[1]}`} fill="none" stroke={INK} strokeWidth={5} /></Fx>
        <Tx x={H[0]} y={H[1] + 50} s={l(0, 0.8)}>H</Tx>
        <Ang v={A} p1={H} p2={Cc} r={64} color={BLU} s={l(1, 0.25)} />
        <Tx x={A[0] - 130} y={A[1] + 120} s={l(1, 0.3)} size={44} color={BLU}>30°</Tx>
        <Tx x={H[0] + 74} y={H[1] - 40} s={l(1, 0.35)} size={44} color={INK}>90°</Tx>
        <Poly p={[A, H, Cx]} color="none" stroke={GREY} dash="12 10" sw={5} s={l(1, 0.5)} e={l(2, 0)} />
        <Seg a={H} b={B} color={GRN} w={14} s={l(3, 0.1)} />
      </Svg>
      <Chip x={PX} y={120} size={44} s={l(1, 0.55)} e={l(2, 0)} color={VIO}>half of an equilateral triangle</Chip>
      <Rw y={110} size={52} tex={T`CH = \dfrac{5+x}{2}`} s={l(2, 0.15)} />
      <Rw y={260} size={52} tex={T`AH = \dfrac{\sqrt3}{2}(5+x)`} s={l(2, 0.55)} />
      <Rw y={410} size={52} tex={T`HB = (3+x) - \dfrac{5+x}{2}`} s={l(3, 0.3)} />
      <Rw y={570} size={52} tex={T`= \dfrac{6+2x}{2} - \dfrac{5+x}{2}`} s={l(4, 0.05)} e={l(4, 0.5)} />
      <Rw y={570} size={52} tex={T`= \dfrac{6+2x}{2} - \dfrac{5+x}{2} = ${col('#21c45d', '\\dfrac{1+x}{2}')}`} s={l(4, 0.5)} />
    </>
  );
};

const GM = mk(60, 120, 700); // flat, small
const FlatSmall: React.FC<{ s?: number; labelsH?: boolean }> = ({ s, labelsH }) => {
  const M = GM;
  const A = M(Af), Cc = M(Cf), B = M(Bf), H = M(Hf);
  return (
    <>
      <polygon points={pts(A, Cc, B)} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <Tx x={A[0]} y={A[1] - 22}>A</Tx>
      <Tx x={Cc[0] - 26} y={Cc[1] + 50} anchor="end">C</Tx>
      <Tx x={B[0] + 26} y={B[1] + 50} anchor="start">B</Tx>
      <Seg a={A} b={H} color={INK} w={5} dash="12 10" s={s} />
      <path d={`M${H[0]},${H[1] - 26} L${H[0] + 26},${H[1] - 26} L${H[0] + 26},${H[1]}`} fill="none" stroke={INK} strokeWidth={5} />
      {labelsH && <Tx x={H[0]} y={H[1] + 50}>H</Tx>}
    </>
  );
};

const Sol1Equation: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const M = GM;
  const A = M(Af), B = M(Bf), H = M(Hf);
  const ab = outward(M, Af, Bf, [54, -4]);
  return (
    <>
      <Svg>
        <FlatSmall labelsH />
        <Poly p={[A, H, B]} color={GRN} o={0.28} s={l(0, 0.1)} />
        <Tx x={A[0] - 18} y={(A[1] + H[1]) / 2 + 16} anchor="end" s={l(0, 0.2)} size={46} color={VIO}>AH</Tx>
        <Tx x={(H[0] + B[0]) / 2} y={H[1] - 18} s={l(0, 0.2)} size={46} color={GRN}>HB</Tx>
        <Tx x={ab[0]} y={ab[1] + 18} anchor="start" s={l(0, 0.5)} size={52}>8</Tx>
      </Svg>
      <Rw y={100} size={50} tex={T`AH^2 + HB^2 = 8^2`} s={l(0, 0.3)} />
      <Rw y={170} size={50} tex={T`\dfrac34(5+x)^2 + \dfrac14(1+x)^2 = 64`} s={l(0, 0.7)} />
      <Rw y={305} size={50} tex={T`3(5+x)^2 + (1+x)^2 = 256`} s={l(1, 0.3)} />
      <Rw y={380} size={44} tex={T`3x^2+30x+75 + x^2+2x+1 = 256`} s={l(2, 0.15)} />
      <Rw y={455} size={50} tex={T`4x^2 + 32x + 76 = 256`} s={l(2, 0.6)} />
      <Rw y={530} size={50} tex={T`x^2 + 8x + 19 = 64`} s={l(3, 0.15)} />
      <Rw y={615} size={56} tex={T`\boxed{x^2 + 8x = 45}`} s={l(3, 0.6)} color={C.green} />
      <Chip x={PX} y={750} size={44} s={l(4, 0.1)} color={AMB}>
        <span>x = ?</span>
        <span style={{ display: 'inline-block', width: 10, height: 34, background: '#fff', margin: '0 4px 0 22px', verticalAlign: 'middle' }} />
        <span style={{ display: 'inline-block', width: 10, height: 34, background: '#fff', verticalAlign: 'middle' }} />
      </Chip>
    </>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const M = GM;
  const A = M(Af), Cc = M(Cf), B = M(Bf), H = M(Hf);
  return (
    <>
      <Svg>
        <FlatSmall />
        <Seg a={Cc} b={B} color={GRN} w={14} s={l(0, 0.35)} />
        <Seg a={A} b={H} color={VIO} w={14} s={l(0, 0.5)} />
        <Br x1={Cc[0]} x2={B[0]} y={Cc[1] + 84} label="CB" color={GRN} s={l(0, 0.35)} />
        <Tx x={A[0] - 18} y={(A[1] + H[1]) / 2 + 16} anchor="end" s={l(0, 0.5)} size={50} color={VIO}>AH</Tx>
      </Svg>
      <Rw y={70} size={54} tex={T`\boxed{x^2 + 8x = 45}`} color={C.green} />
      <Rw y={185} size={52} tex={T`\text{Area} = \dfrac12\cdot CB\cdot AH`} s={l(0, 0.25)} e={l(1, 0.05)} />
      <Rw y={335} size={52} tex={T`= \dfrac12(3+x)\cdot\dfrac{\sqrt3}{2}(5+x)`} s={l(0, 0.6)} e={l(1, 0.05)} />
      <Rw y={490} size={52} tex={T`= \dfrac{\sqrt3}{4}(3+x)(5+x)`} s={l(0, 0.85)} e={l(1, 0.05)} />
      <Rw y={185} size={52} tex={T`\text{Area} = \dfrac{\sqrt3}{4}(3+x)(5+x)`} s={l(1, 0.05)} />
      <Rw y={345} size={54} tex={T`(3+x)(5+x) = x^2+8x+15`} s={l(1, 0.3)} e={l(2, 0.1)} />
      <Rw y={345} size={54} tex={T`(3+x)(5+x) = ${cG('x^2+8x')}+15`} s={l(2, 0.1)} />
      <Fly from={[1030, 90]} to={[1050, 430]} s={l(2, 0.3)} dur={22} e={l(2, 0.7)}>45</Fly>
      <Rw y={430} size={56} tex={T`= 45 + 15 = 60`} s={l(2, 0.7)} />
      <Rw y={520} size={56} tex={T`\text{Area} = \dfrac{\sqrt3}{4}\cdot 60`} s={l(3, 0.1)} />
      <Rw y={675} size={60} tex={T`= 15\sqrt3`} s={l(3, 0.5)} color={C.green} />
      <Badge x={PX} y={790} start={END(scene, 3)}>Answer C</Badge>
    </>
  );
};

// ---------------------------------------------------------------- solution 2
const Sol2Gap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const M = MM;
  const ca = outward(M, Am, Cm, [-46, -4]), cb = outward(M, Bm, Cm, [50, 16]);
  return (
    <>
      <Svg>
        <Tri g={MAINg} M={M} />
        <Arc60 g={MAINg} M={M} />
        <Tx x={ca[0]} y={ca[1] + 18} anchor="end" color={VIO}>5+x</Tx>
        <Tx x={cb[0]} y={cb[1] + 18} anchor="start" color={GRN}>3+x</Tx>
        <Ang v={M(Am)} p1={M(Bm)} p2={M(Cm)} r={78} color={VIO} s={l(1, 0.4)} />
        <Ang v={M(Bm)} p1={M(Am)} p2={M(Cm)} r={66} color={GRN} s={l(1, 0.4)} />
      </Svg>
      <Rw y={120} tex={T`(5+x) - (3+x)`} size={60} s={l(0, 0.1)} e={l(0, 0.4)} />
      <Rw y={120} tex={T`(5+\cancel{x}) - (3+\cancel{x})`} size={60} s={l(0, 0.4)} e={l(0, 0.7)} />
      <Rw y={120} tex={T`(5+\cancel{x}) - (3+\cancel{x}) = 2`} size={60} s={l(0, 0.7)} />
      <Rw y={260} tex={T`A + B + C = 180^\circ`} size={60} s={l(1, 0.1)} />
      <Rw y={370} tex={T`A + B = 180^\circ - 60^\circ = 120^\circ`} size={54} s={l(1, 0.55)} color={C.green} />
    </>
  );
};

const Sol2Ring: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const M = mk(48, 560, 770);
  const Bs = M(Bm), C0s = M(Cm), C1s = M(rot(Cm, 60)), As = M(Am), Os = M(O);
  const z1 = ease(f, l(3, 0.02), 20) * (1 - ease(f, l(4, 0.02), 18));
  const z2 = ease(f, l(5, 0.02), 20);
  const st = z2 > 0 ? { k: 1 + 1.4 * z2, Fp: C0s, T: add(C0s, [(720 - C0s[0]) * z2, (480 - C0s[1]) * z2]) } : { k: 1 + 0.6 * z1, Fp: Bs, T: add(Bs, [(800 - Bs[0]) * z1, (790 - Bs[1]) * z1]) };
  const Zp = (p: Pt): Pt => [st.T[0] + st.k * (p[0] - st.Fp[0]), st.T[1] + st.k * (p[1] - st.Fp[1])];
  const tr = `translate(${st.T[0] - st.k * st.Fp[0]} ${st.T[1] - st.k * st.Fp[1]}) scale(${st.k})`;
  const Dim: React.FC<{ a: Pt; b: Pt; side: 1 | -1; color: string; label: string; s: number; e?: number }> = ({ a, b, side, color, label, s, e }) => {
    const za = Zp(a), zb = Zp(b);
    const d = Math.hypot(zb[0] - za[0], zb[1] - za[1]);
    const u = [(zb[0] - za[0]) / d, (zb[1] - za[1]) / d];
    const n: Pt = [u[1] * side, -u[0] * side];
    const o = 46;
    const p1: Pt = [za[0] + n[0] * o, za[1] + n[1] * o], p2: Pt = [zb[0] + n[0] * o, zb[1] + n[1] * o];
    const lab = [(p1[0] + p2[0]) / 2 + n[0] * 62, (p1[1] + p2[1]) / 2 + n[1] * 62 + 16];
    return (
      <Fx s={s} e={e}>
        <line x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} stroke={color} strokeWidth={7} strokeLinecap="round" />
        {[p1, p2].map((q, i) => <line key={i} x1={q[0] - n[0] * 16} y1={q[1] - n[1] * 16} x2={q[0] + n[0] * 16} y2={q[1] + n[1] * 16} stroke={color} strokeWidth={7} strokeLinecap="round" />)}
        <text x={lab[0]} y={lab[1]} fontSize={52} fontWeight={900} fill={color} textAnchor="middle" stroke="#fff" strokeWidth={9} paintOrder="stroke">{label}</text>
      </Fx>
    );
  };
  return (
    <>
      <Svg>
        <g transform={tr}>
          <Poly p={cp(0).map(M)} color={VIO} o={0.18} stroke={INK} sw={5} />
          <RotCopy k={1} M={M} s={l(0, 0.25)} />
          {[2, 3, 4, 5].map((k) => <RotCopy key={k} k={k} M={M} s={l(2, 0.05 + 0.17 * (k - 2))} />)}
          <Poly p={holeM.map(M)} color={AMB} o={0.3} stroke={AMB} sw={6} s={l(4, 0.1)} />
          <Poly p={outerM.map(M)} color="none" stroke={INK} sw={11} s={l(2, 0.65)} />
          <Seg a={C0s} b={C1s} color={AMB} w={13} s={l(3, 0.55)} e={l(4, 0)} />
        </g>
        {/* line 1: the two corners at B */}
        <Ang v={Zp(Bs)} p1={Zp(As)} p2={Zp(C0s)} r={58} color={GRN} s={l(1, 0.1)} e={l(2, 0.3)} />
        <Ang v={Zp(Bs)} p1={Zp(C0s)} p2={Zp(M(rot(Bm, 60)))} r={58} color={VIO} s={l(1, 0.1)} e={l(2, 0.3)} />
        <Ang v={Zp(Bs)} p1={Zp(As)} p2={Zp(M(rot(Bm, 60)))} r={96} color={AMB} s={l(1, 0.35)} e={l(2, 0.3)} />
        <Tx x={Bs[0] - 40} y={Bs[1] - 118} s={l(1, 0.35)} e={l(2, 0.3)} size={52} color={AMB}>120°</Tx>
        {/* lines 0-1: vertex letters on the first triangle and the turned copy */}
        {(() => {
          const t1 = [Am, Bm, Cm], t2 = [Am, Bm, Cm].map((v) => rot(v, 60));
          const out = (t: Pt[], i: number): Pt => { const q = M(t[i]), c = cen(...t.map(M)), d = Math.hypot(q[0] - c[0], q[1] - c[1]); return [q[0] + ((q[0] - c[0]) / d) * 46, q[1] + ((q[1] - c[1]) / d) * 46 + 17]; };
          const ls = 48, s0 = l(0, 0.3), e0 = l(2, 0);
          return (
            <>
              <Tx x={out(t1, 0)[0]} y={out(t1, 0)[1]} s={s0} e={e0} size={ls} color={VIO}>A</Tx>
              <Tx x={Bs[0] - 8} y={Bs[1] + 60} anchor="end" s={s0} e={e0} size={ls} color={VIO}>B</Tx>
              <Tx x={M(Cm)[0] - 30} y={M(Cm)[1] - 4} anchor="end" s={s0} e={e0} size={ls} color={VIO}>C</Tx>
              <Tx x={Bs[0] + 8} y={Bs[1] + 60} anchor="start" s={s0} e={e0} size={ls} color={GRN}>A</Tx>
              <Tx x={out(t2, 1)[0]} y={out(t2, 1)[1]} s={s0} e={e0} size={ls} color={GRN}>B</Tx>
              <Tx x={out(t2, 2)[0]} y={out(t2, 2)[1]} s={s0} e={e0} size={ls} color={GRN}>C</Tx>
            </>
          );
        })()}
        {/* line 2: outer sides 8 */}
        {K6.map((k) => {
          const a = outerM[k], b = outerM[(k + 1) % 6];
          const mp = M([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
          const dv: Pt = [mp[0] - Os[0], mp[1] - Os[1]];
          const dn = Math.hypot(dv[0], dv[1]);
          return <Tx key={k} x={mp[0] + (dv[0] / dn) * 40} y={mp[1] + (dv[1] / dn) * 40 + 17} s={l(2, 0.72)} e={l(3, 0)} size={52} color={INK}>8</Tx>;
        })}
        {/* line 3: the seam */}
        <Dim a={Bs} b={C0s} side={1} color={GRN} label="3+x" s={l(3, 0.2)} e={l(4, 0.05)} />
        <Dim a={Bs} b={C1s} side={-1} color={VIO} label="5+x" s={l(3, 0.35)} e={l(4, 0.05)} />
        <Dim a={C0s} b={C1s} side={1} color={AMB} label="2" s={l(3, 0.6)} e={l(4, 0)} />
        {/* line 4: all six extra pieces */}
        {K6.map((k) => {
          const a = holeM[k], b = holeM[(k + 1) % 6];
          const mp = M([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]);
          const hc2 = M([O[0], O[1]]);
          const dv: Pt = [mp[0] - hc2[0], mp[1] - hc2[1]];
          const dn = Math.hypot(dv[0], dv[1]);
          const zp = Zp([mp[0] + (dv[0] / dn) * 44, mp[1] + (dv[1] / dn) * 44]);
          return <Tx key={k} x={zp[0]} y={zp[1] + 17} s={l(4, 0.3 + 0.05 * k)} e={l(5, 0)} size={52} color={AMB}>2</Tx>;
        })}
        {/* line 5: corners at C */}
        <Ang v={Zp(C0s)} p1={Zp(Bs)} p2={Zp(As)} r={66} color={VIO} s={l(5, 0.2)} />
        <Tx x={Zp(C0s)[0]} y={Zp(C0s)[1] + 150} s={l(5, 0.25)} size={52} color={VIO}>60°</Tx>
        <Ang v={Zp(C0s)} p1={Zp(C1s)} p2={Zp(As)} r={110} color={AMB} s={l(5, 0.45)} />
        <Tx x={Zp(C0s)[0] - 150} y={Zp(C0s)[1] - 10} anchor="end" s={l(5, 0.5)} size={52} color={AMB}>120°</Tx>
      </Svg>
      <Chip x={1230} y={330} size={42} s={l(1, 0.55)} e={l(2, 0.1)} color={GRN}>a corner of a regular hexagon</Chip>
      <Chip x={1230} y={330} size={42} s={l(2, 0.6)} e={l(3, 0.1)} color={INK}>regular hexagon, side 8</Chip>
      <Chip x={1230} y={330} size={42} s={l(4, 0.3)} e={l(5, 0.1)} color={AMB}>hole: 6 sides, each 2</Chip>
      <Chip x={1230} y={300} size={42} s={l(5, 0.6)} light color={C.green}><Tex tex={T`180^\circ - 60^\circ = 120^\circ`} size={50} color={C.green} /></Chip>
    </>
  );
};

const Sol2Area: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const hb = hexPts(330, 480, 205), hs = hexPts(800, 480, 51);
  const tri = (hx: Pt[], c: Pt, k: number): Pt[] => [c, hx[k], hx[(k + 1) % 6]];
  return (
    <>
      <Svg>
        {K6.map((k) => <Poly key={k} p={tri(hb, [330, 480], k)} color={TINT[k]} o={0.22} stroke={INK} sw={4} s={l(0, 0.3 + 0.08 * k)} />)}
        <polygon points={pts(...hb)} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        {K6.map((k) => <Poly key={k} p={tri(hs, [800, 480], k)} color={AMB} o={0.3} stroke={INK} sw={3} s={l(1, 0.5 + 0.04 * k)} />)}
        <Fx s={l(1, 0.5)}><polygon points={pts(...hs)} fill="none" stroke={AMB} strokeWidth={6} strokeLinejoin="round" /></Fx>
        <Tx x={(hb[5][0] + hb[0][0]) / 2 + 40} y={(hb[5][1] + hb[0][1]) / 2 + 28} s={l(1, 0.1)} size={52}>8</Tx>
        <Tx x={(hs[5][0] + hs[0][0]) / 2 + 32} y={(hs[5][1] + hs[0][1]) / 2 + 22} s={l(1, 0.6)} size={46}>2</Tx>
        <Tx x={642} y={510} s={l(1, 0.5)} size={80}>−</Tx>
        <Tx x={330} y={742} s={l(1, 0.3)} size={46}>6 × side 8</Tx>
        <Tx x={800} y={640} s={l(1, 0.75)} size={46}>6 × side 2</Tx>
      </Svg>
      <Chip x={PX} y={130} size={44} s={l(0, 0.8)} e={l(2, 0)} color={VIO}>6 equilateral triangles</Chip>
      <Row2 y={110} s={l(2, 0.15)} e={l(3, 0)}>
        <Tex tex={T`6 \text{ copies} = 6\times`} size={50} /><TriIcon w={130} label="8" /><Tex tex={T`-\ 6\times`} size={50} /><TriIcon w={36} label="2" />
      </Row2>
      <Chip x={PX} y={290} size={44} s={l(2, 0.45)} e={l(3, 0)} color={BLU}>÷ 6</Chip>
      <Row2 y={380} s={l(2, 0.65)} e={l(3, 0)}>
        <Tex tex={T`1 \text{ copy} =`} size={50} /><TriIcon w={130} label="8" /><Tex tex={T`-`} size={50} /><TriIcon w={36} label="2" />
      </Row2>
      <Rw y={110} size={58} tex={T`\text{Area} = \dfrac{\sqrt3}{4}\cdot \text{side}^2`} s={l(3, 0.2)} e={l(5, 0)} />
      <Rw y={265} size={54} tex={T`\dfrac{\sqrt3}{4}\cdot 64 - \dfrac{\sqrt3}{4}\cdot 4`} s={l(4, 0.1)} e={l(5, 0)} />
      <Rw y={425} size={58} tex={T`= 16\sqrt3 - \sqrt3 = 15\sqrt3`} s={l(4, 0.5)} e={l(5, 0)} color={C.green} />
      <Badge x={PX} y={550} start={END(scene, 4) - 25}><Tex tex={T`15\sqrt3`} size={64} color="#fff" /></Badge>
      <Chip x={PX} y={200} size={46} s={l(5, 0.2)} color={VIO}>Solution 1: algebra, steady</Chip>
      <Chip x={PX} y={330} size={46} s={l(5, 0.55)} color={GRN}>Solution 2: 60° + side gap → ring</Chip>
    </>
  );
};

// ---------------------------------------------------------------- traps
const RIGHT = { A: [0, 0] as Pt, B: [8, 0] as Pt, C: [5.392, 3.75] as Pt, I: [5, 1.568] as Pt, r: 1.568 };
const EQ = { A: [0, 0] as Pt, B: [8, 0] as Pt, C: [4, 4 * Math.sqrt(3)] as Pt, I: [4, 8 / (2 * Math.sqrt(3))] as Pt, r: 8 / (2 * Math.sqrt(3)) };
type MiniT = { A: Pt; B: Pt; C: Pt; I: Pt; r: number };
const Mini: React.FC<{ t: MiniT; sc0: number; touch: Pt[]; mark?: 'right'; ls?: number; labels?: React.ReactNode }> = ({ t, sc0, touch, mark, labels }) => {
  const M = mk(sc0, 50, 185);
  const [A, B, Cc, I] = [t.A, t.B, t.C, t.I].map(M);
  return (
    <svg width={340} height={280} viewBox="0 0 340 280" style={{ position: 'absolute', left: 14, top: 76 }}>
      <polygon points={pts(A, B, Cc)} fill="#fff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <circle cx={I[0]} cy={I[1]} r={t.r * sc0} fill={BLU} fillOpacity={0.1} stroke={BLU} strokeWidth={5} />
      {touch.map((q, i) => <circle key={i} cx={M(q)[0]} cy={M(q)[1]} r={7} fill={INK} />)}
      {mark === 'right' && (() => { const un = (q: Pt): Pt => { const d = Math.hypot(q[0] - Cc[0], q[1] - Cc[1]); return [(q[0] - Cc[0]) / d * 12, (q[1] - Cc[1]) / d * 12]; }; const u1 = un(A), u2 = un(B); return <path d={`M${Cc[0] + u1[0]},${Cc[1] + u1[1]} L${Cc[0] + u1[0] + u2[0]},${Cc[1] + u1[1] + u2[1]} L${Cc[0] + u2[0]},${Cc[1] + u2[1]}`} fill="none" stroke={RED} strokeWidth={4} />; })()}
      {labels}
    </svg>
  );
};
const TrapCard: React.FC<{ x: number; y: number; s: number; name: string; fig: React.ReactNode; children: React.ReactNode }> = ({ x, y, s, name, fig, children }) => {
  const f = useCurrentFrame();
  const o = op(f, s);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 340, boxSizing: 'border-box', background: '#fff', border: `5px solid ${RED}`, borderRadius: 26, opacity: o, transform: `translateY(${(1 - ease(f, s, 12)) * 20}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ position: 'absolute', left: 22, top: 16, background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 40, fontWeight: 900 }}>{name}</div>
      {fig}
      <div style={{ position: 'absolute', left: 380, top: 92, display: 'flex', flexDirection: 'column', gap: 14, whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <TrapCard x={60} y={110} s={l(0, 0.1)} name="Choice D" fig={
        <Mini t={EQ} sc0={25} touch={[[4, 0]]} labels={<>
          <text x={50 + 2 * 25} y={185 + 38} fontSize={40} fontWeight={900} fill={RED} textAnchor="middle">4</text>
          <text x={50 + 6 * 25} y={185 + 38} fontSize={40} fontWeight={900} fill={RED} textAnchor="middle">4</text></>} />}>
        <Tex tex={T`\dfrac{\sqrt3}{4}\cdot 8^2 = 16\sqrt3`} size={46} />
        <Tex tex={T`${cR('4 \\text{ and } 4')}\ \text{not } 5 \text{ and } 3`} size={44} />
      </TrapCard>
      <TrapCard x={980} y={110} s={l(1, 0.1)} name="Choice B" fig={<Mini t={RIGHT} sc0={34} touch={[[5, 0]]} mark="right" />}>
        <Tex tex={T`5 \cdot 3 = 15`} size={50} />
        <Tex tex={T`90^\circ ?\ ${cR('\\text{No, } 60^\\circ')}`} size={46} />
      </TrapCard>
      <TrapCard x={60} y={480} s={l(2, 0.1)} name="Choice E" fig={<Mini t={RIGHT} sc0={34} touch={[[5, 0]]} mark="right" />}>
        <Tex tex={T`5 \cdot 3 \cdot 2 = 30`} size={46} />
        <Tex tex={T`\text{legs multiply to } 30`} size={42} />
        <Tex tex={T`\text{area} = \tfrac12 \cdot 30 = 15`} size={42} />
      </TrapCard>
      <TrapCard x={980} y={480} s={l(3, 0.1)} name="Choice A" fig={<Mini t={{ A: Am, B: Bm, C: Cm, I: Im, r: MAINg.r }} sc0={30} touch={[Dm]} />}>
        <Tex tex={T`\text{area is already } 15\sqrt3`} size={42} />
        <Tex tex={T`${cR('\\tfrac12')} \cdot 15\sqrt3 = \dfrac{15\sqrt3}{2}`} size={44} />
      </TrapCard>
    </>
  );
};

// ---------------------------------------------------------------- variant
const VM = mk(66, 1130, 720);
const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const q = VM([6, 2.85]);
  return (
    <>
      <Svg>
        <Tri g={VARg} M={VM} />
        <Circ g={VARg} M={VM} s={l(0, 0.3)} sDots={l(0, 0.5)} />
        <Tx x={VM(VARg.D)[0]} y={VM(VARg.A)[1] + 62} s={l(0, 0.5)}>D</Tx>
        <NumLab g={VARg} M={VM} d={false} s={l(0, 0.6)} txt={['6', '4']} />
        <Arc60 g={VARg} M={VM} s={l(0, 0.8)} />
        <Poly p={[VARg.A, VARg.B, VARg.C].map(VM)} color={GRN} o={0.14} pulse s={l(1, 0.1)} />
        <Tx x={q[0]} y={q[1] + 20} s={l(1, 0.1)} size={64} color={GRN}>?</Tx>
      </Svg>
      <Cards x={60} y={130} text={PROMPT2} size={44} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => {
  const M = mk(46, 900, 520);
  return (
    <>
      <Svg>
        <Tri g={VARg} M={M} ls={40} />
        <Circ g={VARg} M={M} />
        <NumLab g={VARg} M={M} d={false} ls={40} txt={['6', '4']} />
        <Arc60 g={VARg} M={M} ls={40} />
      </Svg>
      <Cards x={60} y={100} w={800} size={40} text={PROMPT2} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};
const VX = 830;
const VarSol: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const M = mk(60, 110, 720);
  return (
    <>
      <Svg>
        <Tri g={VARg} M={M} />
        <Circ g={VARg} M={M} />
        <Tx x={M(VARg.D)[0]} y={M(VARg.A)[1] + 62}>D</Tx>
        <NumLab g={VARg} M={M} d={false} txt={['6', '4']} />
        <Arc60 g={VARg} M={M} />
      </Svg>
      <Rw x={VX} y={80} size={54} tex={T`AB = 6 + 4 = 10`} s={l(0, 0.2)} e={l(3, 0)} />
      <Rw x={VX} y={155} size={54} tex={T`(6+x) - (4+x) = 2`} s={l(0, 0.6)} e={l(3, 0)} />
      <Rw x={VX} y={245} size={50} tex={T`\dfrac{\sqrt3}{4}\cdot 10^2 = 25\sqrt3`} s={l(1, 0.15)} e={l(3, 0)} />
      <Rw x={VX} y={390} size={50} tex={T`\dfrac{\sqrt3}{4}\cdot 2^2 = \sqrt3`} s={l(1, 0.6)} e={l(3, 0)} />
      <Rw x={VX} y={545} size={64} tex={T`25\sqrt3 - \sqrt3 = 24\sqrt3`} s={l(2, 0.2)} e={l(3, 0)} color={C.green} />
      <Badge x={VX} y={650} start={END(scene, 2) - 20} end={l(3, 0)}>24√3</Badge>
      <Rw x={VX} y={110} size={58} tex={T`6 \cdot 4 = 24 \;\to\; 24\sqrt3`} s={l(3, 0.15)} />
      <Rw x={VX} y={190} size={58} tex={T`5 \cdot 3 = 15 \;\to\; 15\sqrt3`} s={l(3, 0.55)} />
      <Chip x={VX} y={270} size={40} s={l(4, 0.1)} color={BLU}>m = AD, n = DB</Chip>
      <Rw x={VX} y={345} size={56} tex={T`(m+n)^2 - (m-n)^2 = 4mn`} s={l(4, 0.3)} />
      <Rw x={VX} y={430} size={56} tex={T`10^2 - 2^2 = 96 = 4\cdot 6\cdot 4`} s={l(4, 0.65)} />
      <Rw x={VX} y={510} size={56} tex={T`\text{Area} = \dfrac{\sqrt3}{4}\cdot 4mn = \sqrt3\cdot mn`} s={l(5, 0.2)} />
      <Rw x={VX} y={690} size={54} tex={T`= \sqrt3 \cdot AD \cdot DB`} s={l(5, 0.6)} color={C.green} />
      <Chip x={VX + 560} y={702} size={36} s={l(5, 0.65)} color={RED}>only when C = 60°</Chip>
    </>
  );
};

// ---------------------------------------------------------------- recap
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const M = MM, Fm = MAINg.F, Gm = MAINg.G;
  return (
    <>
      <Svg>
        <Tri g={MAINg} M={M} />
        <Circ g={MAINg} M={M} />
        <Seg a={M(Am)} b={M(Dm)} color={VIO} w={14} s={l(0, 0.1)} /><Seg a={M(Am)} b={M(Fm)} color={VIO} w={14} s={l(0, 0.1)} />
        <Seg a={M(Bm)} b={M(Dm)} color={GRN} w={14} s={l(0, 0.4)} /><Seg a={M(Bm)} b={M(Gm)} color={GRN} w={14} s={l(0, 0.4)} />
        <Seg a={M(Cm)} b={M(Fm)} color={AMB} w={14} s={l(0, 0.7)} /><Seg a={M(Cm)} b={M(Gm)} color={AMB} w={14} s={l(0, 0.7)} />
      </Svg>
      <Chip x={PX} y={120} size={44} s={l(1, 0.1)} color={BLU}>side equation</Chip>
      <Rw y={200} size={58} tex={T`${cA('x^2 + 8x')} + 19 = 64`} s={l(1, 0.3)} />
      <Chip x={PX} y={340} size={44} s={l(1, 0.45)} color={VIO}>area</Chip>
      <Rw y={420} size={58} tex={T`\dfrac{\sqrt3}{4}\left(${cA('x^2 + 8x')} + 15\right)`} s={l(1, 0.6)} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-sides': Sol1Sides,
  'sol1-height': Sol1Height,
  'sol1-equation': Sol1Equation,
  'sol1-area': Sol1Area,
  'sol2-gap': Sol2Gap,
  'sol2-ring': Sol2Ring,
  'sol2-area': Sol2Area,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: the figure with 5 and 3 on AB, the 60° at C and "?" on the two missing sides. No area, no ring, no choices. */
export const Thumb: React.FC = () => {
  const M = mk(72, 40, 520);
  const A = M(Am), B = M(Bm), Cc = M(Cm), I = M(Im), D = M(Dm);
  const ca = outward(M, Am, Cm, [-44, -2]), cb = outward(M, Bm, Cm, [46, 16]);
  const t = (x: number, y: number, s: string, c: string, anchor: 'start' | 'middle' | 'end' = 'middle', size = 84) => (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={c} textAnchor={anchor} stroke="#fff" strokeWidth={12} paintOrder="stroke" strokeLinejoin="round">{s}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Two sides</span>, <span key="b" style={{ color: RED }}>missing!</span>]}>
      <svg width={660} height={600} viewBox="0 0 660 600">
        <polygon points={pts(A, B, Cc)} fill="#fff" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <circle cx={I[0]} cy={I[1]} r={MAINg.r * 72} fill={BLU} fillOpacity={0.25} stroke={BLU} strokeWidth={9} />
        <circle cx={D[0]} cy={D[1]} r={11} fill={INK} />
        <Ang v={Cc} p1={A} p2={B} r={52} color={RED} />
        {t(M([2.5, 0])[0], A[1] + 78, '5', VIO)}
        {t(M([6.5, 0])[0], A[1] + 78, '3', GRN)}
        {t(ca[0], ca[1] + 28, '?', INK, 'end')}
        {t(cb[0], cb[1] + 28, '?', INK, 'start')}
      </svg>
    </ThumbFrame>
  );
};
