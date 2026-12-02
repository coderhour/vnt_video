import { Audio, AbsoluteFill, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Line, type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Poly, Stage, Step, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-01-eighteen-gon-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // angle at A (BAE)
const VIO = C.violet; // angle at B (ABP)
const AMB = C.amber; // angle at P
const RED = C.red; // traps
const OK = C.green; // answers
const BLUE = C.blue; // arcs
const PINK = '#d6336c'; // the triangle's angles
const INK = C.ink;
const FONT = 'Nunito, sans-serif';
const SOFT_G = 'rgba(12, 194, 129, 0.2)';
const SOFT_V = 'rgba(123, 97, 255, 0.2)';
const SOFT_A = 'rgba(245, 159, 10, 0.22)';

const ang = (V: Pt, P: Pt) => Math.atan2(P[1] - V[1], P[0] - V[0]);
const lerpP = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cen3 = (a: Pt, b: Pt, c: Pt): Pt => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
const vis = (f: number, start: number, end?: number) => ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
const pulse = (f: number, at_: number) => 1 + 0.25 * Math.max(0, 1 - Math.abs(f - at_ - 8) / 10);

// ---------- svg pieces ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, p = 1, o = 1, dash }) =>
  p <= 0.001 || o <= 0.001 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />
  );

/** n tick marks across the middle of a segment ("these sides are equal"). */
const Ticks: React.FC<{ a: Pt; b: Pt; n?: number; color: string; o?: number; len?: number }> = ({ a, b, n = 1, color, o = 1, len = 26 }) => {
  if (o <= 0.001) return null;
  const m = lerpP(a, b, 0.5);
  const th = ang(a, b);
  const ux = Math.cos(th);
  const uy = Math.sin(th);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const off = (i - (n - 1) / 2) * 15;
        const cx = m[0] + ux * off;
        const cy = m[1] + uy * off;
        return <line key={i} x1={cx - uy * len / 2} y1={cy + ux * len / 2} x2={cx + uy * len / 2} y2={cy - ux * len / 2} />;
      })}
    </g>
  );
};

/** Angle arc at V from ray VP to ray VQ (the smaller sweep), growing with p. */
const Ang: React.FC<{ V: Pt; P: Pt; Q: Pt; r: number; color: string; w?: number; p?: number; o?: number; dash?: string }> = ({ V, P, Q, r, color, w = 9, p = 1, o = 1, dash }) => {
  if (p <= 0.01 || o <= 0.001) return null;
  const a1 = ang(V, P);
  let d = ang(V, Q) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const a2 = a1 + d * p;
  const x1 = V[0] + r * Math.cos(a1);
  const y1 = V[1] + r * Math.sin(a1);
  const x2 = V[0] + r * Math.cos(a2);
  const y2 = V[1] + r * Math.sin(a2);
  return <path d={`M${x1} ${y1} A${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${x2} ${y2}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

/** Label on the bisector of the angle at V between P and Q. */
const AngLab: React.FC<{ V: Pt; P: Pt; Q: Pt; r: number; color: string; size?: number; o?: number; s?: number; dx?: number; dy?: number; children: React.ReactNode }> = ({ V, P, Q, r, color, size = 52, o = 1, s = 1, dx = 0, dy = 0, children }) => {
  if (o <= 0.001) return null;
  const a1 = ang(V, P);
  let d = ang(V, Q) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const m = a1 + d / 2;
  const x = V[0] + r * Math.cos(m);
  const y = V[1] + r * Math.sin(m);
  return <Lab x={x + dx} y={y + dy} color={color} size={size} o={o} s={s}>{children}</Lab>;
};

const Lab: React.FC<{ x: number; y: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; o?: number; s?: number; children: React.ReactNode }> = ({ x, y, color = INK, size = 52, anchor = 'middle', o = 1, s = 1, children }) =>
  o <= 0.001 ? null : (
    <text transform={`translate(${x} ${y}) scale(${s})`} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={o} fontFamily={FONT} stroke="#fff" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );

const Dot: React.FC<{ at: Pt; color: string; r?: number; o?: number }> = ({ at: p, color, r = 13, o = 1 }) => (o <= 0.001 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={4} opacity={o} />);


// ---------- html pieces ----------
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, ...fadeUp(f, start), opacity: vis(f, start, end), ...style }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 46, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 30px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>
  );
};
const Txt: React.FC<{ x: number; y: number; start: number; end?: number; w?: number; size?: number; color?: string; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, end, w = 800, size = 52, color = INK, align = 'left', children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: 800, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>{children}</div>;
};
const TexAt: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; box?: string }> = ({ x, y, tex, start, end, size = 64, color = INK, box }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)`, ...(box ? { border: `6px solid ${box}`, borderRadius: 20, padding: '2px 22px', background: C.card } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Round answer badge, placed after Confetti. */
const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 92 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
      )}
    </>
  );
};

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;


// ---------- geometry: regular n-gon, vertex k (1-based) at 90° − 360°/n·(k−1), clockwise from the top ----------
type G = { n: number; cx: number; cy: number; R: number };
const G18: G = { n: 18, cx: 520, cy: 485, R: 300 };
const G12: G = { n: 12, cx: 520, cy: 485, R: 300 };
const th = (g: G, k: number) => ((90 - (360 / g.n) * (k - 1)) * Math.PI) / 180;
const vk = (g: G, k: number, s = 1): Pt => [g.cx + g.R * s * Math.cos(th(g, k)), g.cy - g.R * s * Math.sin(th(g, k))];
const LN: Record<number, [number, number][]> = { 18: [[1, 6], [2, 11], [4, 16]], 12: [[1, 5], [2, 9], [3, 11]] };
const LC = [GREEN, VIO, AMB];
const meet = (a: Pt, b: Pt, c: Pt, d: Pt): Pt => {
  const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]);
  const t = ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / den;
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
};
const ends = (g: G, i: number): [Pt, Pt] => [vk(g, LN[g.n][i][0]), vk(g, LN[g.n][i][1])];
const XS = (g: G) => {
  const [l1, l2, l3] = [0, 1, 2].map((i) => ends(g, i));
  return { x12: meet(l1[0], l1[1], l2[0], l2[1]), x13: meet(l1[0], l1[1], l3[0], l3[1]), x23: meet(l2[0], l2[1], l3[0], l3[1]) };
};
const A_: React.FC<{ k: number | string }> = ({ k }) => (
  <>A<sub style={{ fontSize: '0.68em' }}>{k}</sub></>
);
const wp = (l: Line, w: string, off = 0) => Math.min(0.97, Math.max(0, l.text.indexOf(w)) / Math.max(1, l.text.length) + off);

/** Main figure: polygon, circle, dots, the three lines, shaded triangle, key labels. */
const Fig: React.FC<{
  g?: G; p?: number; circ?: number; dots?: number; labels?: number[]; labelO?: number[] | number; nums?: boolean; lp?: number[]; lo?: number[]; tri?: number;
  lw?: number; lsize?: number; children?: React.ReactNode;
}> = ({ g = G18, p = 1, circ = 0.3, dots = 1, labels = [], labelO = 1, nums = false, lp = [0, 0, 0], lo = [1, 1, 1], tri = 0, lw = 6, lsize = 46, children }) => {
  const pts = range(g.n).map((k) => vk(g, k + 1));
  const c = XS(g);
  return (
    <>
      <Poly pts={pts} progress={p} color={INK} width={6} fill="#cfd6e6" fillOpacity={0.3} />
      <circle cx={g.cx} cy={g.cy} r={g.R} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="12 10" opacity={circ} />
      {range(g.n).map((k) => <circle key={k} cx={vk(g, k + 1)[0]} cy={vk(g, k + 1)[1]} r={7} fill={INK} opacity={dots * Math.min(1, p * 3)} />)}
      {[0, 1, 2].map((i) => {
        const [a, b] = ends(g, i);
        return <Seg key={i} a={lerpP(a, b, -0.06)} b={lerpP(a, b, 1.06)} color={LC[i]} w={lw} p={lp[i]} o={lo[i]} />;
      })}
      {tri > 0.01 && <Poly pts={[c.x12, c.x13, c.x23]} progress={tri} color={PINK} width={3} fill={PINK} fillOpacity={0.45} />}
      {children}
      {labels.map((k, j) => {
        const p2 = vk(g, k, 1.13);
        const o = Array.isArray(labelO) ? labelO[j] : labelO;
        return <Lab key={k} x={p2[0]} y={p2[1]} size={lsize} o={o}>{nums ? String(k) : `A${k}`}</Lab>;
      })}
    </>
  );
};

/** Arc of the circle from vertex k1 clockwise to k2. */
const arcPath = (g: G, k1: number, k2: number, rs = 1) => {
  const s = (((k2 - k1) % g.n) + g.n) % g.n;
  const A = vk(g, k1, rs), B = vk(g, k2, rs);
  return `M${A[0]} ${A[1]} A${g.R * rs} ${g.R * rs} 0 ${s > g.n / 2 ? 1 : 0} 1 ${B[0]} ${B[1]}`;
};
const ArcHi: React.FC<{ g?: G; k1: number; k2: number; color: string; p?: number; o?: number; w?: number; rs?: number }> = ({ g = G18, k1, k2, color, p = 1, o = 1, w = 16, rs = 1 }) =>
  p <= 0.01 || o <= 0.01 ? null : (
    <path d={arcPath(g, k1, k2, rs)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={o} />
  );
const ArcLab: React.FC<{ g?: G; k1: number; k2: number; rs?: number; color?: string; o?: number; s?: number; dx?: number; dy?: number; size?: number; children: React.ReactNode }> = ({ g = G18, k1, k2, rs = 1.2, color = BLUE, o = 1, s = 1, dx = 0, dy = 0, size = 52, children }) => {
  const st = (((k2 - k1) % g.n) + g.n) % g.n;
  const t = th(g, k1) - (st / 2) * ((2 * Math.PI) / g.n);
  return <Lab x={g.cx + g.R * rs * Math.cos(t) + dx} y={g.cy - g.R * rs * Math.sin(t) + dy} color={color} size={size} o={o} s={s}>{children}</Lab>;
};

// ---------- zoom inset: the small triangle blown up ----------
type Ins = { x: number; y: number; w: number; h: number; u0: number; v0: number; S: number };
const I18: Ins = { x: 1090, y: 120, w: 730, h: 500, u0: 0.285, v0: 0.6, S: 1800 };
const I12: Ins = { x: 1090, y: 110, w: 730, h: 450, u0: 0.21, v0: 0.55, S: 2700 };
const mapper = (g: G, b: Ins) => (p: Pt): Pt => {
  const u = (p[0] - g.cx) / g.R, v = -(p[1] - g.cy) / g.R;
  return [b.x + b.w / 2 + (u - b.u0) * b.S, b.y + b.h / 2 - (v - b.v0) * b.S];
};
const Inset: React.FC<{ g?: G; b?: Ins; o?: number; lo?: number[]; tri?: number; children?: (m: (p: Pt) => Pt) => React.ReactNode }> = ({ g = G18, b, o = 1, lo = [1, 1, 1], tri = 1, children }) => {
  const bb = b ?? (g.n === 18 ? I18 : I12);
  const m = mapper(g, bb);
  const c = XS(g);
  if (o <= 0.01) return null;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <defs><clipPath id="insclip"><rect x={bb.x} y={bb.y} width={bb.w} height={bb.h} rx={28} /></clipPath></defs>
      <rect x={bb.x} y={bb.y} width={bb.w} height={bb.h} rx={28} fill={C.card} stroke={C.line} strokeWidth={5} />
      <g clipPath="url(#insclip)">
        {[0, 1, 2].map((i) => {
          const [a, bq] = ends(g, i);
          const ma = m(a), mb = m(bq);
          return <Seg key={i} a={lerpP(ma, mb, -3)} b={lerpP(ma, mb, 4)} color={LC[i]} w={8} o={lo[i]} />;
        })}
        {tri > 0.01 && <Poly pts={[m(c.x12), m(c.x13), m(c.x23)]} progress={tri} color={PINK} width={3} fill={PINK} fillOpacity={0.3} />}
        {children?.(m)}
      </g>
    </svg>
  );
};

/** Angle mark at one corner of the triangle (inside the triangle, or `out` = the partner outside beside the L2/L3 corner). */
const CM: React.FC<{ g?: G; m: (p: Pt) => Pt; which: '12' | '13' | '23'; out?: boolean; color?: string; label: React.ReactNode; p?: number; o?: number; s?: number; k?: number; w?: number; lr?: number }> = ({ g = G18, m, which, out = false, color = PINK, label, p = 1, o = 1, s = 1, k = 1, w = 10, lr: lrOv }) => {
  const c = XS(g);
  const X = { '12': m(c.x12), '13': m(c.x13), '23': m(c.x23) };
  const V = X[which];
  let P: Pt, Q: Pt, lr: number;
  if (which === '12') { P = X['13']; Q = X['23']; lr = 125 * k; }
  else if (which === '13') { P = X['12']; Q = X['23']; lr = 150 * k; }
  else { P = X['12']; Q = X['13']; lr = 110 * k; }
  if (out) { Q = [V[0] - 200, V[1]]; lr = 125 * k; }
  if (lrOv) lr = lrOv;
  return (
    <>
      <Ang V={V} P={P} Q={Q} r={(out ? 70 : 56) * k} color={color} w={w} p={p} o={o} />
      <AngLab V={V} P={P} Q={Q} r={lr} color={color} size={54} o={Math.min(o, p > 0.5 ? 1 : 0)} s={s}>{label}</AngLab>
    </>
  );
};
const CornerDots: React.FC<{ g?: G; m: (p: Pt) => Pt; o?: number; at_?: number[] }> = ({ g = G18, m, o = 1, at_ }) => {
  const f = useCurrentFrame();
  const c = XS(g);
  return (
    <>
      {[c.x12, c.x13, c.x23].map((p, i) => <Dot key={i} at={m(p)} color={INK} r={13 * (at_ ? pulse(f, at_[i]) : 1)} o={o} />)}
    </>
  );
};

// ---------- choice chips ----------
const VALUES = ['50°', '60°', '70°', '80°', '110°'];
const Chips: React.FC<{ x: number; y: number; starts?: number[]; lit?: number; litAt?: number; size?: number }> = ({ x, y, starts = [0, 0, 0, 0, 0], lit, litAt = 0, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10 }}>
      {VALUES.map((v, i) => {
        const on = lit === i ? ease(f, litAt, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, starts[i], 10), background: on > 0.5 ? OK : C.card, color: on > 0.5 ? '#fff' : INK, borderRadius: 18, padding: '10px 14px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: on > 0.5 ? '#fff' : C.muted, fontSize: 40, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const PX = 1000; // right panel x
const Strike: React.FC<{ p: number; children: React.ReactNode }> = ({ p, children }) => (
  <div style={{ position: 'relative', display: 'inline-block' }}>
    {children}
    <div style={{ position: 'absolute', left: -10, right: -10, top: '50%', height: 8, marginTop: -4, background: RED, borderRadius: 4, transformOrigin: 'left', transform: `scaleX(${p})` }} />
  </div>
);
const Bubble: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color, size = 54, children }) => (
  <Tag x={x} y={y} start={start} end={end} color={color} size={size}>{children}</Tag>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G18;
  const flash = 0.55 + 0.45 * Math.abs(Math.sin(((f - a(1, 0.05)) / 30) * Math.PI * 1.5));
  return (
    <Bg>
      <Stage>
        <Fig g={g} lp={[ease(f, 3, 22), ease(f, 12, 22), ease(f, 21, 22)]} tri={ease(f, 44, 14)} />
      </Stage>
      <Inset g={g} o={ease(f, 52, 14)}>
        {(m) => (
          <>
            <CornerDots g={g} m={m} />
            <CM g={g} m={m} which="23" out color={RED} label="110°" p={ease(f, a(1, 0.05), 10)} o={ease(f, a(1, 0.05), 6) * flash} w={12} />
            <CM g={g} m={m} which="23" label="?" p={ease(f, a(1, 0.55), 10)} o={ease(f, a(1, 0.55), 8)} />
          </>
        )}
      </Inset>
      <Tag x={1190} y={690} start={a(0, 0.5)} color={RED} size={84}>110° ✗</Tag>
    </Bg>
  );
};

// ---------- question ----------
const QCard: React.FC<{ scene: Scene; marks?: boolean; start?: number }> = ({ scene, marks = true, start = 0 }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const M_ = (on: number, c: React.ReactNode) => (marks ? <Mark on={on}>{c}</Mark> : c);
  return (
    <Card x={PX} y={105} w={890} start={start} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '16px 32px 20px' }}>
      <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 32, fontWeight: 800, marginBottom: 8 }}>AMC 10-style</div>
      <div>
        A {M_(a(1, 0.6), 'regular polygon with 18 sides')} has corners {M_(a(2, 0.3), <><A_ k={1} />, <A_ k={2} />, …, <A_ k={18} /></>)} in order. The lines through {M_(a(3, 0.3), <>diagonals <A_ k="1" /><A_ k="6" />, <A_ k="2" /><A_ k="11" /> and <A_ k="4" /><A_ k="16" /></>)} make a small triangle. What is its {M_(a(4, 0.5), 'largest angle')}?
      </div>
    </Card>
  );
};
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G18;
  const l3 = scene.lines[3];
  const tL = [a(3, wp(l3, 'A one A six')), a(3, wp(l3, 'A two A eleven')), a(3, wp(l3, 'A four A sixteen'))];
  const sweep = range(18).map((k) => ease(f, a(2, 0.12 + k * 0.042), 6));
  const triO = ease(f, a(4, 0.1), 12);
  const chipS = [a(5, 0.02), a(5, 0.38), a(5, 0.68), a(6, 0.02), a(6, 0.5)];
  const cq = (i: number) => Math.max(0, 1 - Math.abs(f - chipS[i] - 8) / 10);
  void cq;
  return (
    <Bg>
      <Stage>
        <Fig g={g} p={ease(f, 0, 14)} labels={range(18).map((k) => k + 1)} labelO={sweep} lp={tL.map((t) => ease(f, t, 16))} tri={triO}>
          {triO > 0.01 && <circle cx={cen3(XS(g).x12, XS(g).x13, XS(g).x23)[0]} cy={cen3(XS(g).x12, XS(g).x13, XS(g).x23)[1]} r={46} fill="none" stroke={PINK} strokeWidth={6} opacity={triO * 0.9} />}
        </Fig>
      </Stage>
      <QCard scene={scene} />
      <Chips x={PX} y={610} starts={chipS} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G18;
  const out0 = 1 - ease(f, a(1, 0), 10);
  return (
    <Bg>
      <Stage>
        <Fig g={g} lp={[1, 1, 1]} tri={1} circ={0.5}>
          {range(18).map((k) => (
            <ArcHi key={k} g={g} k1={k + 1} k2={((k + 1) % 18) + 1} color={k % 2 ? VIO : GREEN} w={16} p={ease(f, a(0, 0.08 + k * 0.045), 10)} o={0.85} />
          ))}
        </Fig>
      </Stage>
      <Tag x={1160} y={330} start={a(0, 0.3)} end={a(1, 0)} color={INK} size={70}>18 equal arcs</Tag>
      <Inset g={g} o={ease(f, a(1, 0), 12)}>
        {(m) => <CornerDots g={g} m={m} at_={[a(1, 0.1), a(1, 0.25), a(1, 0.4)]} />}
      </Inset>
      <Tag x={1100} y={690} start={a(1, 0.45)} color={PINK} size={66}>largest angle = ?</Tag>
      <div style={{ display: 'none' }}>{out0}</div>
    </Bg>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage><Fig g={G18} lp={[1, 1, 1]} tri={1} /></Stage>
    <Chips x={PX} y={750} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '1410px 440px' }}>
      <Countdown scene={scene} seconds={5} x={1410} y={440} tick={TICK} />
    </div>
  </Bg>
);

// ---------- Solution 1 ----------
const KEY = [1, 2, 4, 6, 11, 16];
const SolRim: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G18;
  const A1 = vk(g, 1), A2 = vk(g, 2), A8 = vk(g, 8);
  const g2 = ease(f, a(2, 0.15), 10);
  const l3 = ease(f, a(3, 0.15), 8);
  return (
    <Bg>
      <Stage>
        <Fig g={g} circ={0.35 + 0.65 * ease(f, a(0, 0.3), 14)} labels={[1, 2]} lsize={48}>
          {range(18).map((k) => (
            <ArcHi key={k} g={g} k1={k + 1} k2={((k + 1) % 18) + 1} color={k % 2 ? VIO : GREEN} w={10} p={ease(f, a(1, 0.05 + k * 0.01), 8)} o={0.6 * (1 - ease(f, a(1, 0.5), 10))} />
          ))}
          <ArcHi g={g} k1={1} k2={2} color={BLUE} w={18} p={ease(f, a(1, 0.5), 10)} />
          <Seg a={A8} b={A1} color={INK} w={6} p={g2} o={0.8} />
          <Seg a={A8} b={A2} color={INK} w={6} p={g2} o={0.8} />
          <Dot at={A8} color={INK} r={12} o={g2} />
          <Lab x={A8[0] + 50} y={A8[1] + 24} size={46} o={g2}>A8</Lab>
          <Ang V={A8} P={A1} Q={A2} r={130} color={PINK} w={11} p={g2} o={g2} />
        </Fig>
        <ArcLab g={g} k1={1} k2={2} rs={1.2} dx={150} dy={-4} o={ease(f, a(1, 0.55), 8)}>20°</ArcLab>
        <Lab x={A8[0] + 85} y={A8[1] - 150} color={PINK} size={50} o={g2 * (1 - l3)}>½ arc</Lab>
        <Lab x={A8[0] + 75} y={A8[1] - 150} color={PINK} size={54} o={l3}>10°</Lab>
      </Stage>
      <TexAt x={PX} y={150} tex="360^\circ \div 18 = 20^\circ" start={a(1, 0.4)} size={70} />
      <TexAt x={PX} y={290} tex="\text{one step} \to 10^\circ \text{ at the rim}" start={a(3, 0.3)} size={58} color={PINK} />
    </Bg>
  );
};

const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G18;
  const c = XS(g);
  const P = c.x12;
  const A2 = vk(g, 2), A6 = vk(g, 6), A1 = vk(g, 1), A11 = vk(g, 11);
  const e1 = ease(f, a(1, 0), 12), e2 = ease(f, a(2, 0), 12), e3 = ease(f, a(3, 0.1), 12);
  const glow = ease(f, a(6, 0.1), 10);
  return (
    <Bg>
      <Stage>
        <Fig g={g} labels={[1, 2, 6, 11]} lsize={48} lp={[1, 1, 1]} lo={[1, 1, 0.18]} circ={0.45}>
          <Poly pts={[P, A2, A6]} progress={e1} color={BLUE} width={4} fill={BLUE} fillOpacity={0.2} />
          <ArcHi g={g} k1={1} k2={2} color={BLUE} w={18} p={e1} o={1} />
          <Ang V={A6} P={A1} Q={A2} r={95} color={PINK} w={10} p={e1} />
          <Lab x={A6[0] - 150} y={A6[1] - 45} color={PINK} size={50} o={e1}>10°</Lab>
          <ArcHi g={g} k1={6} k2={11} color={BLUE} w={18} p={e2} o={1} />
          <Ang V={A2} P={A6} Q={A11} r={42} color={PINK} w={10} p={e2} />
          <AngLab V={A2} P={A6} Q={A11} r={75} dx={70} dy={30} color={PINK} size={50} o={e2}>50°</AngLab>
          <Ang V={P} P={A1} Q={A2} r={42} color={AMB} w={10} p={e3} />
          <Lab x={P[0] - 120} y={P[1] + 10} color={AMB} size={54} o={e3}>60°</Lab>
          <Dot at={P} color={AMB} r={13} o={vis(f, a(0, 0.5))} />
          <Lab x={P[0] + 40} y={P[1] - 34} size={46} o={vis(f, a(0, 0.55))}>P</Lab>
        </Fig>
        <ArcLab g={g} k1={1} k2={2} rs={1.2} dx={150} dy={-4} o={e1}>20°</ArcLab>
        <ArcLab g={g} k1={6} k2={11} rs={1.2} dx={20} dy={10} o={e2}>100°</ArcLab>
        {glow > 0.01 && (
          <>
            <ArcHi g={g} k1={1} k2={2} color={AMB} w={26} o={0.6 * glow} />
            <ArcHi g={g} k1={6} k2={11} color={AMB} w={26} o={0.6 * glow} />
          </>
        )}
      </Stage>
      <TexAt x={PX} y={150} tex="10^\circ + 50^\circ = 60^\circ" start={a(4, 0.1)} size={68} color={AMB} />
      <TexAt x={PX} y={290} tex="\text{angle} = \tfrac12\,(\text{arc}_1 + \text{arc}_2)" start={a(5, 0.1)} size={62} box={GREEN} />
      <TexAt x={PX} y={450} tex="\tfrac12(20^\circ + 100^\circ) = \tfrac12\cdot 120^\circ = 60^\circ" start={a(6, 0.1)} size={52} />
    </Bg>
  );
};

const SolMore: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G18;
  const c = XS(g);
  const phase2 = ease(f, a(3, 0), 10);
  const lo: number[] = [1 - 0.8 * phase2, 0.2 + 0.8 * phase2, 1];
  const d13 = vis(f, a(0, 0.4), a(3, 0));
  const d23 = vis(f, a(3, 0.1));
  return (
    <Bg>
      <Stage>
        <Fig g={g} labels={[1, 2, 4, 6, 11, 16]} lsize={48} lp={[1, 1, 1]} lo={lo} circ={0.45} tri={0.5}>
          <Dot at={c.x13} color={INK} r={12} o={d13} />
          <Dot at={c.x23} color={INK} r={12} o={d23} />
          <ArcHi g={g} k1={4} k2={6} color={BLUE} w={18} p={ease(f, a(1, 0.1), 10)} o={1 - ease(f, a(3, 0), 8)} />
          <ArcHi g={g} k1={16} k2={1} color={BLUE} w={18} p={ease(f, a(1, 0.5), 10)} o={1 - ease(f, a(3, 0), 8)} />
          <ArcHi g={g} k1={2} k2={4} color={BLUE} w={18} p={ease(f, a(3, 0.15), 10)} />
          <ArcHi g={g} k1={11} k2={16} color={BLUE} w={18} p={ease(f, a(3, 0.5), 10)} />
        </Fig>
        <ArcLab g={g} k1={4} k2={6} dx={60} o={vis(f, a(1, 0.3), a(3, 0))}>40°</ArcLab>
        <ArcLab g={g} k1={16} k2={1} o={vis(f, a(1, 0.7), a(3, 0))}>60°</ArcLab>
        <ArcLab g={g} k1={2} k2={4} dx={40} o={vis(f, a(3, 0.3))}>40°</ArcLab>
        <ArcLab g={g} k1={11} k2={16} o={vis(f, a(3, 0.7))}>100°</ArcLab>
      </Stage>
      <Inset g={g} lo={lo}>
        {(m) => (
          <>
            <CornerDots g={g} m={m} />
            <CM g={g} m={m} which="12" label="60°" />
            <CM g={g} m={m} which="13" label="50°" p={ease(f, a(2, 0.5), 10)} o={ease(f, a(2, 0.5), 8)} />
            <CM g={g} m={m} which="23" label="70°" p={ease(f, a(4, 0.5), 10)} o={ease(f, a(4, 0.5), 8)} />
          </>
        )}
      </Inset>
      <TexAt x={PX} y={660} tex="\tfrac12(40^\circ + 60^\circ) = \tfrac12\cdot 100^\circ = 50^\circ" start={a(2, 0.15)} size={52} />
      <TexAt x={PX} y={750} tex="\tfrac12(40^\circ + 100^\circ) = \tfrac12\cdot 140^\circ = 70^\circ" start={a(4, 0.15)} size={52} />
    </Bg>
  );
};

const SolPick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G18;
  const out = ease(f, a(4, 0), 12);
  const pairs = [['60°', '120°'], ['50°', '130°'], ['70°', '110°']];
  const chipsO = 1 - ease(f, a(3, 0), 8);
  return (
    <Bg>
      <Stage>
        <Fig g={g} labels={[1, 2, 4, 6, 11, 16]} lsize={48} lp={[1, 1, 1]} circ={0.45} tri={0.6} />
      </Stage>
      <Inset g={g} o={1 - out}>
        {(m) => (
          <>
            <CornerDots g={g} m={m} />
            <CM g={g} m={m} which="23" label="70°" />
            <CM g={g} m={m} which="23" out color={RED} label="110°" p={ease(f, a(0, 0.3), 10)} o={ease(f, a(0, 0.3), 8)} w={12} />
            <CM g={g} m={m} which="12" label="60°" p={ease(f, a(1, 0.1), 10)} o={ease(f, a(1, 0.1), 8)} />
            <CM g={g} m={m} which="13" label="50°" p={ease(f, a(1, 0.4), 10)} o={ease(f, a(1, 0.4), 8)} />
          </>
        )}
      </Inset>
      <TexAt x={PX + 40} y={655} tex="70^\circ + 110^\circ = 180^\circ" start={a(0, 0.45)} end={a(1, 0.0)} size={62} />
      <div style={{ opacity: chipsO }}>
        {pairs.map((p, i) => (
          <Tag key={i} x={PX + 10 + i * 290} y={650} start={a(1, 0.15 + i * 0.12) + (i === 2 ? 0 : 0)} color={[GREEN, BLUE, VIO][i]} size={48}>{p[0]} / {p[1]}</Tag>
        ))}
      </div>
      <TexAt x={PX + 40} y={750} tex="\text{angles sum} = 180^\circ" start={a(2, 0.55)} end={a(3, 0.0)} size={54} />
      <TexAt x={PX + 40} y={690} tex="110^\circ + 50^\circ + 60^\circ = 220^\circ \;\times" start={a(3, 0.4)} end={a(4, 0.0)} size={60} color={RED} />
      <TexAt x={PX} y={640} tex="60^\circ + 50^\circ + 70^\circ = 180^\circ \;\checkmark" start={a(4, 0.1)} size={66} color={OK} />
      <Confetti x={1450} y={330} start={a(4, 0.95)} seed={18} />
      <Badge x={1450} y={330} value="C 70°" start={a(4, 0.95)} size={64} />
    </Bg>
  );
};

// ---------- Solution 2: add the labels ----------
const MIRROR = 40; // degrees: the diameter through the midpoint of arc A3A4
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G18;
  const c = XS(g);
  const [P1, P6, P2, P5, P7] = [1, 6, 2, 5, 7].map((k) => vk(g, k));
  const mir: [Pt, Pt] = [[g.cx - g.R * 1.1 * Math.cos((MIRROR * Math.PI) / 180), g.cy + g.R * 1.1 * Math.sin((MIRROR * Math.PI) / 180)], [g.cx + g.R * 1.1 * Math.cos((MIRROR * Math.PI) / 180), g.cy - g.R * 1.1 * Math.sin((MIRROR * Math.PI) / 180)]];
  const mid = (A: Pt, B: Pt) => lerpP(A, B, 0.5);
  const sq = (M: Pt, o: number) => {
    const u: Pt = [Math.cos((MIRROR * Math.PI) / 180), -Math.sin((MIRROR * Math.PI) / 180)];
    const n: Pt = [-u[1], u[0]];
    const s = 22;
    const p1: Pt = [M[0] + u[0] * s, M[1] + u[1] * s], p2: Pt = [p1[0] + n[0] * s, p1[1] + n[1] * s], p3: Pt = [M[0] + n[0] * s, M[1] + n[1] * s];
    return <path d={`M${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]} L${p3[0]} ${p3[1]}`} fill="none" stroke={INK} strokeWidth={4} opacity={o} />;
  };
  // phases
  const chord2 = ease(f, a(1, 0.15), 14);
  const mirO = ease(f, a(2, 0.1), 12) * (1 - ease(f, a(4, 0), 10));
  const chordO = chord2 * (1 - ease(f, a(4, 0), 10));
  const dimOthers = 1 - 0.7 * ease(f, a(4, 0), 10) * (1 - ease(f, a(7, 0), 10));
  const jump = f >= a(4, 0.5);
  const ghostO = ease(f, a(4, 0.5), 6);
  const l1o = jump ? 0.45 : 1;
  const hl = (i: number) => (i === 8 ? [1, 1, 0.25] : i === 9 ? [0.25, 1, 1] : i === 10 ? [1, 0.25, 1] : [1, 1, 1]);
  const cur = f >= a(10, 0) ? 10 : f >= a(9, 0) ? 9 : f >= a(8, 0) ? 8 : 0;
  const h = hl(cur);
  const lo = [l1o * dimOthers * h[0], dimOthers * h[1], dimOthers * h[2]];
  const onTwelve = f >= a(11, 0);
  const rowsO = 1 - ease(f, a(11, 0), 8);
  const numsLab = [1, 2, 4, 5, 6, 11, 16].concat(jump ? [7] : []);
  const labO = numsLab.map((k) => (k === 5 ? chord2 : k === 7 ? ghostO : 1));
  return (
    <Bg>
      <Stage>
        <Fig g={g} labels={numsLab} labelO={labO} nums lsize={50} lp={[1, 1, 1]} lo={lo} circ={0.45} tri={onTwelve ? 0.6 : 0}>
          <Seg a={P2} b={P5} color="#8a91a0" w={7} p={chord2} o={chordO} />
          <Seg a={mir[0]} b={mir[1]} color={INK} w={5} dash="14 10" p={ease(f, a(2, 0.1), 14)} o={0.7 * mirO} />
          {sq(mid(P1, P6), mirO)}
          {sq(mid(P2, P5), mirO)}
          <Step a={vk(g, 1, 1.0)} b={vk(g, 2, 1.0)} label="" color={RED} opacity={vis(f, a(1, 0.05), a(2, 0))} />
          <Step a={vk(g, 6, 1.0)} b={vk(g, 5, 1.0)} label="" color={RED} opacity={vis(f, a(1, 0.05), a(2, 0))} />
          {jump && <Seg a={P1} b={P7} color={GREEN} w={7} o={ghostO * (1 - ease(f, a(6, 0.9), 10))} />}
          <ArcHi g={g} k1={6} k2={7} color={BLUE} w={20} p={ease(f, a(5, 0.2), 10)} o={1 - ease(f, a(6, 0.9), 10)} />
          <Ang V={P1} P={P6} Q={P7} r={105} color={PINK} w={11} p={ease(f, a(5, 0.35), 10)} o={1 - ease(f, a(6, 0.9), 10)} />
        </Fig>
        <AngLab V={P1} P={P6} Q={P7} r={105} dx={62} dy={-6} color={PINK} size={54} o={vis(f, a(5, 0.5), a(6, 0.9))}>10°</AngLab>
      </Stage>
      <Txt x={PX} y={130} start={a(0, 0.25)} end={a(3, 0)} w={880} size={56} color={INK}>Add the two labels on each line</Txt>
      <TexAt x={PX + 40} y={240} tex="1 + 6 = 7" start={a(3, 0.15)} end={a(4, 0)} size={64} color={GREEN} />
      <TexAt x={PX + 40} y={330} tex="2 + 5 = 7" start={a(3, 0.5)} end={a(4, 0)} size={64} color="#8a91a0" />
      <TexAt x={PX} y={260} tex="\text{sum} + 1 \;\Rightarrow\; \text{turn } 10^\circ" start={a(6, 0.3)} end={a(7, 0)} size={64} box={GREEN} />
      <div style={{ opacity: rowsO }}>
        <Bubble x={PX} y={130} start={a(7, 0.35)} color={GREEN} size={56}>1 + 6 = 7</Bubble>
        <Bubble x={PX} y={220} start={a(7, 0.55)} color={VIO} size={56}>2 + 11 = 13</Bubble>
        <Bubble x={PX} y={310} start={a(7, 0.75)} color={AMB} size={56}>4 + 16 = 20</Bubble>
        <TexAt x={PX} y={430} tex="13 - 7 = 6 \;\to\; 60^\circ" start={a(8, 0.35)} size={64} />
        <TexAt x={PX} y={520} tex="20 - 13 = 7 \;\to\; 70^\circ" start={a(9, 0.35)} size={64} />
        <TexAt x={PX} y={610} tex="20 - 7 = 13 \to 130^\circ \to 50^\circ" start={a(10, 0.3)} size={56} />
      </div>
      <Inset g={g} o={ease(f, a(11, 0), 12)}>
        {(m) => (
          <>
            <CornerDots g={g} m={m} />
            <CM g={g} m={m} which="13" label="50°" />
            <CM g={g} m={m} which="12" label="60°" />
            <CM g={g} m={m} which="23" label="70°" />
          </>
        )}
      </Inset>
      <Card x={PX + 10} y={660} w={860} start={a(11, 0.45)} color={GREEN} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>
        Many lines in one polygon? Add the labels!
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G18;
  const insO = 1 - ease(f, a(3, 0), 10);
  const pulseAB = Math.max(pulse(f, a(2, 0.15)), pulse(f, a(2, 0.5))) - 1;
  void pulseAB;
  return (
    <Bg>
      <Stage>
        <Fig g={g} labels={[1, 2, 4, 6, 11, 16]} lsize={48} lp={[1, 1, 1]} circ={0.45} tri={0.6} />
      </Stage>
      <Inset g={g} o={insO}>
        {(m) => (
          <>
            <CornerDots g={g} m={m} />
            <CM g={g} m={m} which="23" label="70°" />
            <CM g={g} m={m} which="23" out color={RED} label="110°" p={ease(f, a(0, 0.15), 10)} o={ease(f, a(0, 0.15), 8)} w={12} />
            <CM g={g} m={m} which="13" label="50°" s={pulse(f, a(2, 0.2))} p={ease(f, a(2, 0), 10)} o={ease(f, a(2, 0), 8)} />
            <CM g={g} m={m} which="12" label="60°" s={pulse(f, a(2, 0.6))} p={ease(f, a(2, 0.4), 10)} o={ease(f, a(2, 0.4), 8)} />
          </>
        )}
      </Inset>
      <div style={{ opacity: insO }}>
        <TexAt x={PX + 20} y={650} tex="110^\circ = 180^\circ - 70^\circ" start={a(0, 0.3)} end={a(2, 0)} size={60} color={RED} />
        <TexAt x={PX + 20} y={745} tex="110^\circ + 50^\circ + 60^\circ = 220^\circ \neq 180^\circ" start={a(1, 0.2)} end={a(2, 0)} size={52} color={RED} />
        <Tag x={PX + 10} y={660} start={a(2, 0.1)} color={GREEN} size={46}>A: 50°</Tag>
        <Tag x={PX + 250} y={660} start={a(2, 0.45)} color={BLUE} size={46}>B: 60°</Tag>
        <Txt x={PX + 10} y={745} start={a(2, 0.6)} w={860} size={46} color={INK}>real corners, but not the largest</Txt>
      </div>
      <div style={{ position: 'absolute', left: PX + 60, top: 160, ...fadeUp(f, a(3, 0.5)) }}>
        <Strike p={ease(f, a(4, 0.75), 12)}>
          <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 80, fontWeight: 800, whiteSpace: 'nowrap' }}>D: 80° ?</div>
        </Strike>
      </div>
      <TexAt x={PX + 20} y={310} tex="50^\circ,\; 60^\circ,\; 70^\circ" start={a(4, 0.1)} size={72} color={PINK} />
      <TexAt x={PX + 20} y={470} tex="110^\circ,\; 120^\circ,\; 130^\circ" start={a(5, 0.05)} size={72} color={RED} />
      <Tag x={PX + 60} y={640} start={a(5, 0.6)} color={INK} size={70}>No 80°!</Tag>
    </Bg>
  );
};

// ---------- variant ----------
const VarQ: React.FC<{ scene: Scene; marks?: boolean }> = ({ scene, marks = true }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const M_ = (on: number, c: React.ReactNode) => (marks ? <Mark on={on}>{c}</Mark> : c);
  return (
    <Card x={PX} y={105} w={890} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '16px 32px 20px' }}>
      <div style={{ display: 'inline-block', background: VIO, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 32, fontWeight: 800, marginBottom: 8 }}>Your turn</div>
      <div>
        A {M_(a(0, 0.3), 'regular 12-gon')} has corners <A_ k={1} /> to <A_ k={12} />. The lines through {M_(a(1, 0.3), <><A_ k="1" /><A_ k="5" />, <A_ k="2" /><A_ k="9" /> and <A_ k="3" /><A_ k="11" /></>)} make a triangle. <span style={{ whiteSpace: 'nowrap' }}>{M_(a(1, 0.8), 'Largest angle')} = ?</span>
      </div>
    </Card>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G12;
  const l1 = scene.lines[1];
  const tL = [a(1, wp(l1, 'A one A five')), a(1, wp(l1, 'A two A nine')), a(1, wp(l1, 'A three A eleven'))];
  const tri = ease(f, a(1, 0.8), 12);
  return (
    <Bg>
      <Stage>
        <Fig g={g} p={ease(f, 0, 14)} labels={range(12).map((k) => k + 1)} lp={tL.map((t) => ease(f, t, 16))} tri={tri} />
      </Stage>
      <VarQ scene={scene} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage><Fig g={G12} lp={[1, 1, 1]} tri={1} labels={range(12).map((k) => k + 1)} /></Stage>
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '1410px 440px' }}>
      <Countdown scene={scene} seconds={5} x={1410} y={440} tick={TICK} />
    </div>
    <Tag x={1130} y={700} start={0} color={PINK} size={64}>largest angle = ?</Tag>
  </Bg>
);
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = G12;
  const out = 1 - ease(f, a(4, 0), 10);
  const phA = 1 - ease(f, a(2, 0), 8);
  return (
    <Bg>
      <Stage>
        <Fig g={g} labels={[1, 2, 3, 5, 9, 11]} lp={[1, 1, 1]} tri={0.6} lsize={48}>
          <ArcHi g={g} k1={1} k2={2} color={BLUE} w={18} p={ease(f, a(0, 0.5), 10)} />
        </Fig>
        <ArcLab g={g} k1={1} k2={2} rs={1.22} dx={70} o={vis(f, a(0, 0.55))}>30°</ArcLab>
      </Stage>
      <div style={{ opacity: out }}>
        <div style={{ opacity: phA }}>
          <TexAt x={PX} y={140} tex="360^\circ \div 12 = 30^\circ" start={a(0, 0.15)} size={64} />
          <TexAt x={PX} y={225} tex="\text{one step} \to 15^\circ" start={a(0, 0.6)} size={60} color={PINK} />
        </div>
        <Bubble x={PX} y={400} start={a(1, 0.3)} color={GREEN} size={52}>1 + 5 = 6</Bubble>
        <Bubble x={PX} y={480} start={a(1, 0.5)} color={VIO} size={52}>2 + 9 = 11</Bubble>
        <Bubble x={PX} y={560} start={a(1, 0.7)} color={AMB} size={52}>3 + 11 = 14</Bubble>
        <TexAt x={PX} y={130} tex="11 - 6 = 5 \to 75^\circ" start={a(2, 0.2)} size={58} />
        <TexAt x={PX} y={215} tex="14 - 11 = 3 \to 45^\circ" start={a(2, 0.5)} size={58} />
        <TexAt x={PX} y={300} tex="14 - 6 = 8 \to 120^\circ" start={a(2, 0.8)} size={58} />
        <TexAt x={PX} y={650} tex="120^\circ \to \text{partner } 60^\circ" start={a(3, 0.15)} size={58} color={RED} />
        <TexAt x={PX} y={735} tex="75^\circ + 45^\circ + 60^\circ = 180^\circ \;\checkmark" start={a(3, 0.6)} size={58} color={OK} />
      </div>
      <Inset g={g} o={ease(f, a(4, 0), 12)}>
        {(m) => (
          <>
            <CornerDots g={g} m={m} />
            <CM g={g} m={m} which="12" label="75°" lr={105} />
            <CM g={g} m={m} which="13" label="60°" lr={125} />
            <CM g={g} m={m} which="23" label="45°" lr={150} />
          </>
        )}
      </Inset>
      <Confetti x={1450} y={690} start={a(4, 0.93)} seed={12} />
      <Badge x={1450} y={690} value="75°" start={a(4, 0.93)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g: G = { n: 18, cx: 520, cy: 485, R: 300 };
  return (
    <Bg>
      <Stage>
        <Fig g={g} lp={[1, 1, 1]} tri={1} circ={0.5} />
      </Stage>
      <Card x={PX} y={200} w={880} start={a(0, 0.1)} end={a(1, 0)} color={GREEN} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Crossing chords:<br />½ (arc + arc)
      </Card>
      <Card x={PX} y={470} w={880} start={a(0, 0.55)} end={a(1, 0)} color={VIO} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Keep the three angles that sum to 180°
      </Card>
      <SignOff start={a(1, 0.1)} text="You have got this!" />
      <div style={{ display: 'none' }}>{f}</div>
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rim': SolRim,
  'sol1-rule': SolRule,
  'sol1-more': SolMore,
  'sol1-pick': SolPick,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail: "Biggest Angle?" with the 18-gon, three lines, and the triangle zoomed with a "?" at each corner ----------
export const Thumb: React.FC = () => {
  const g: G = { n: 18, cx: 250, cy: 250, R: 225 };
  const bx = 330, by = 400, bw = 350, bh = 280;
  const b: Ins = { x: bx, y: by, w: bw, h: bh, u0: 0.285, v0: 0.6, S: 900 };
  const m = mapper(g, b);
  const c = XS(g);
  const TC = [c.x12, c.x13, c.x23].map(m);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Biggest', <span key="h" style={{ color: PINK }}>Angle?</span>]}>
      <svg viewBox="0 0 700 700" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} lp={[1, 1, 1]} tri={1} lw={8} circ={0.5} />
        <circle cx={XS(g).x13[0] - 20} cy={XS(g).x13[1] - 10} r={34} fill="none" stroke={PINK} strokeWidth={6} />
        <line x1={XS(g).x13[0] + 10} y1={XS(g).x13[1] + 20} x2={bx + 120} y2={by} stroke={PINK} strokeWidth={5} strokeDasharray="10 8" />
        <rect x={bx} y={by} width={bw} height={bh} rx={26} fill={C.card} stroke={PINK} strokeWidth={6} />
        <clipPath id="thclip"><rect x={bx} y={by} width={bw} height={bh} rx={26} /></clipPath>
        <g clipPath="url(#thclip)">
          {[0, 1, 2].map((i) => {
            const [p, q] = ends(g, i);
            return <Seg key={i} a={lerpP(m(p), m(q), -3)} b={lerpP(m(p), m(q), 4)} color={LC[i]} w={11} />;
          })}
          <Poly pts={TC} color={PINK} width={4} fill={PINK} fillOpacity={0.3} />
        </g>
        {TC.map((p, i) => {
          const cc = cen3(TC[0], TC[1], TC[2]);
          const d: Pt = [p[0] - cc[0], p[1] - cc[1]];
          const L = Math.hypot(d[0], d[1]);
          return <Lab key={i} x={p[0] + (d[0] / L) * 46} y={p[1] + (d[1] / L) * 46} color={PINK} size={80}>?</Lab>;
        })}
      </svg>
    </ThumbFrame>
  );
};
void clamp;
void pop;
void SOFT_G;
void SOFT_V;
void SOFT_A;
void Sequence;
void Poly;
