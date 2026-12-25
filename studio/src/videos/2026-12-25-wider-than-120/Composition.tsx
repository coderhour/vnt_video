import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer } from '../../lib/ui';

export const SLUG = '2026-12-25-wider-than-120';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INK = C.ink;
const GRN = '#0cc281'; // cap (angle > 120)
const PUR = '#7b61ff'; // K, slice, radii
const RED = '#ef4343';
const ORG = 'rgba(245,159,10,0.30)';
const PURL = 'rgba(123,97,255,0.20)';
const GRNL = 'rgba(12,194,129,0.42)';
const GRNF = 'rgba(12,194,129,0.16)';
const GREY = '#b9bfcc';

// ---------- maths ----------
type Pt = [number, number];
const s3 = Math.sqrt(3);
const A: Pt = [-1, 0];
const B: Pt = [1, 0];
const Cc: Pt = [0, s3];
const M: Pt = [0, s3 / 3];
const K: Pt = [0, -s3 / 3];
const C2: Pt = [0, -s3];
const R = (2 * s3) / 3;
const rad = (d: number) => (d * Math.PI) / 180;
const onArc = (d: number): Pt => [R * Math.cos(rad(d)), K[1] + R * Math.sin(rad(d))];
const angAt = (p: Pt, a: Pt, b: Pt) => {
  const v = [a[0] - p[0], a[1] - p[1]];
  const w = [b[0] - p[0], b[1] - p[1]];
  return (Math.acos((v[0] * w[0] + v[1] * w[1]) / Math.hypot(v[0], v[1]) / Math.hypot(w[0], w[1])) * 180) / Math.PI;
};
const dirDeg = (from: Pt, to: Pt) => (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
const mix = (a: Pt, b: Pt, p: number): Pt => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];

// ---------- views (maths -> pixels) ----------
type V = { s: number; ox: number; oy: number };
const V1: V = { s: 330, ox: 640, oy: 760 };
const V2: V = { s: 180, ox: 560, oy: 520 };
const V3: V = { s: 290, ox: 640, oy: 640 };
const VQ: V = { s: 250, ox: 1500, oy: 600 };
const VV: V = { s: 230, ox: 560, oy: 640 };
const VV2: V = { s: 180, ox: 560, oy: 520 };
const mk = (v: V) => ({ X: (x: number) => v.ox + x * v.s, Y: (y: number) => v.oy - y * v.s, L: (l: number) => l * v.s });
const lerpV = (a: V, b: V, p: number): V => ({ s: a.s + (b.s - a.s) * p, ox: a.ox + (b.ox - a.ox) * p, oy: a.oy + (b.oy - a.oy) * p });
const vA = (f: number, t: number, a: V, b: V, d = 30) => lerpV(a, b, ease(f, t, d));

// ---------- svg pieces ----------
const op = (f: number, t: number, out?: number, d = 10) => ease(f, t, d) * (out === undefined ? 1 : fadeTo(f, out, 0, d));
const pulse = (f: number, t: number, d = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / d)));

const Sv: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
    {children}
  </svg>
);
const Fd: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = op(f, t, out);
  return o <= 0 ? null : <g opacity={o}>{children}</g>;
};
const Seg: React.FC<{ v: V; a: Pt; b: Pt; color?: string; w?: number; t?: number; out?: number; dash?: string; grow?: number; pt?: number }> = ({ v, a, b, color = INK, w = 6, t = 0, out, dash, grow = 0, pt }) => {
  const f = useCurrentFrame();
  const m = mk(v);
  const o = op(f, t, out, grow ? 4 : 10);
  if (o <= 0) return null;
  const p = grow ? ease(f, t, grow) : 1;
  const e = mix(a, b, p);
  const ww = w + (pt === undefined ? 0 : 7 * pulse(f, pt, 20));
  return <line x1={m.X(a[0])} y1={m.Y(a[1])} x2={m.X(e[0])} y2={m.Y(e[1])} stroke={color} strokeWidth={ww} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
const Dot: React.FC<{ v: V; p: Pt; r?: number; color?: string; t?: number; out?: number; ring?: boolean }> = ({ v, p, r = 14, color = INK, t = 0, out, ring }) => {
  const f = useCurrentFrame();
  const m = mk(v);
  const o = op(f, t, out, 8);
  if (o <= 0) return null;
  const sc = 0.4 + 0.6 * pop(f, t);
  return (
    <g opacity={o}>
      {ring && <circle cx={m.X(p[0])} cy={m.Y(p[1])} r={r + 9} fill="none" stroke={color} strokeWidth={4} opacity={0.5} />}
      <circle cx={m.X(p[0])} cy={m.Y(p[1])} r={r * sc} fill={color} stroke="#fff" strokeWidth={3} />
    </g>
  );
};
const Lab: React.FC<{ x: number; y: number; size?: number; color?: string; t?: number; out?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, size = 52, color = INK, t = 0, out, anchor = 'middle', children }) => {
  const f = useCurrentFrame();
  const o = op(f, t, out);
  if (o <= 0) return null;
  return (
    <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={o} stroke={C.bg} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );
};
const Poly: React.FC<{ v: V; pts: Pt[]; fill?: string; stroke?: string; w?: number; t?: number; out?: number; dash?: string }> = ({ v, pts, fill = 'none', stroke = 'none', w = 6, t = 0, out, dash }) => {
  const f = useCurrentFrame();
  const m = mk(v);
  const o = op(f, t, out);
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => `${m.X(p[0])},${m.Y(p[1])}`).join(' ')} fill={fill} stroke={stroke} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={o} />;
};
const Pth: React.FC<{ d: string; fill?: string; stroke?: string; w?: number; t?: number; out?: number; dash?: string; draw?: number; rule?: 'evenodd' | 'nonzero' }> = ({ d, fill = 'none', stroke = 'none', w = 6, t = 0, out, dash, draw = 0, rule }) => {
  const f = useCurrentFrame();
  const o = op(f, t, out, draw ? 4 : 10);
  if (o <= 0) return null;
  const p = draw ? ease(f, t, draw) : 1;
  return (
    <path d={d} fill={fill} stroke={stroke} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fillRule={rule} opacity={o} pathLength={draw ? 1 : undefined} strokeDasharray={draw ? `${p} 1` : dash} />
  );
};

// path builders (maths points on view v)
const capPath = (v: V, a0 = 150, a1 = 30) => {
  const m = mk(v);
  const p0 = onArc(a0);
  const p1 = onArc(a1);
  return `M${m.X(p0[0])} ${m.Y(p0[1])} A${m.L(R)} ${m.L(R)} 0 0 1 ${m.X(p1[0])} ${m.Y(p1[1])} Z`;
};
const arcPath = (v: V, a0 = 150, a1 = 30) => capPath(v, a0, a1).replace(/ Z$/, '');
const slicePath = (v: V) => {
  const m = mk(v);
  const p0 = onArc(150);
  const p1 = onArc(30);
  return `M${m.X(K[0])} ${m.Y(K[1])} L${m.X(p0[0])} ${m.Y(p0[1])} A${m.L(R)} ${m.L(R)} 0 0 1 ${m.X(p1[0])} ${m.Y(p1[1])} Z`;
};
const triPath = (v: V, pts: Pt[]) => {
  const m = mk(v);
  return `M${pts.map((p) => `${m.X(p[0])} ${m.Y(p[1])}`).join(' L')} Z`;
};

/** Angle marker at vertex `o` between the directions to p and q: `n` concentric arcs, radius r px. */
const Wedge: React.FC<{ v: V; o: Pt; p: Pt; q: Pt; r?: number; n?: number; color?: string; w?: number; t?: number; out?: number; pt?: number }> = ({ v, o, p, q, r = 56, n = 1, color = INK, w = 5, t = 0, out, pt }) => {
  const f = useCurrentFrame();
  const m = mk(v);
  const a1 = dirDeg(o, p);
  const d = ((dirDeg(o, q) - a1 + 540) % 360) - 180;
  const a2 = a1 + d;
  const oo = op(f, t, out);
  if (oo <= 0) return null;
  const ww = w + (pt === undefined ? 0 : 5 * pulse(f, pt, 20));
  return (
    <g opacity={oo}>
      {Array.from({ length: n }, (_, i) => {
        const rr = r + i * 12;
        const x0 = m.X(o[0]) + rr * Math.cos(rad(a1));
        const y0 = m.Y(o[1]) - rr * Math.sin(rad(a1));
        const x1 = m.X(o[0]) + rr * Math.cos(rad(a2));
        const y1 = m.Y(o[1]) - rr * Math.sin(rad(a2));
        return <path key={i} d={`M${x0} ${y0} A${rr} ${rr} 0 0 ${d > 0 ? 0 : 1} ${x1} ${y1}`} fill="none" stroke={color} strokeWidth={ww} strokeLinecap="round" />;
      })}
    </g>
  );
};
const RightMark: React.FC<{ v: V; o: Pt; p: Pt; q: Pt; size?: number; color?: string; t?: number; out?: number }> = ({ v, o, p, q, size = 34, color = INK, t = 0, out }) => {
  const f = useCurrentFrame();
  const m = mk(v);
  const oo = op(f, t, out);
  if (oo <= 0) return null;
  const ux = [Math.cos(rad(dirDeg(o, p))), -Math.sin(rad(dirDeg(o, p)))];
  const uy = [Math.cos(rad(dirDeg(o, q))), -Math.sin(rad(dirDeg(o, q)))];
  const x = m.X(o[0]);
  const y = m.Y(o[1]);
  const pts = [[x + ux[0] * size, y + ux[1] * size], [x + (ux[0] + uy[0]) * size, y + (ux[1] + uy[1]) * size], [x + uy[0] * size, y + uy[1] * size]];
  return <polyline points={pts.map((p2) => p2.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={5} opacity={oo} />;
};
/** Equal-length tick(s) on segment a-b at fraction u. */
const Tick: React.FC<{ v: V; a: Pt; b: Pt; n?: number; u?: number; color?: string; t?: number; out?: number }> = ({ v, a, b, n = 1, u = 0.5, color = INK, t = 0, out }) => {
  const f = useCurrentFrame();
  const m = mk(v);
  const oo = op(f, t, out);
  if (oo <= 0) return null;
  const x0 = m.X(a[0]);
  const y0 = m.Y(a[1]);
  const dx = m.X(b[0]) - x0;
  const dy = m.Y(b[1]) - y0;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  return (
    <g opacity={oo}>
      {Array.from({ length: n }, (_, i) => {
        const c = u * len + (i - (n - 1) / 2) * 12;
        const cx = x0 + ux * c;
        const cy = y0 + uy * c;
        return <line key={i} x1={cx - uy * 16} y1={cy + ux * 16} x2={cx + uy * 16} y2={cy - ux * 16} stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};
const Brk: React.FC<{ v: V; x: number; y0: number; y1: number; color?: string; t?: number; out?: number; mid?: number }> = ({ v, x, y0, y1, color = PUR, t = 0, out, mid }) => {
  const f = useCurrentFrame();
  const m = mk(v);
  const oo = op(f, t, out);
  if (oo <= 0) return null;
  const X = m.X(x);
  return (
    <g opacity={oo} stroke={color} strokeWidth={6} strokeLinecap="round" fill="none">
      <path d={`M${X + 14} ${m.Y(y0)} L${X} ${m.Y(y0)} L${X} ${m.Y(y1)} L${X + 14} ${m.Y(y1)}`} />
      {mid !== undefined && <line x1={X - 12} y1={m.Y(mid)} x2={X + 12} y2={m.Y(mid)} />}
    </g>
  );
};

// ---------- html pieces ----------
const H: React.FC<{ t?: number; out?: number; children: React.ReactNode }> = ({ t = 0, out, children }) => {
  const f = useCurrentFrame();
  const q = ease(f, t, 12);
  const o = q * (out === undefined ? 1 : fadeTo(f, out, 0, 10));
  return o <= 0 ? null : <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: o, transform: `translateY(${(1 - q) * 16}px)`, pointerEvents: 'none' }}>{children}</div>;
};
const Tx: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, size = 56, color = INK, center }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.1, transform: center ? 'translateX(-50%)' : undefined }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);
const Tag: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; size?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({ x, y, t, out, color = INK, size = 50, center, w, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.15, transform: center ? 'translateX(-50%)' : undefined, textAlign: center ? 'center' : undefined }}>{children}</div>
  </H>
);
const Card: React.FC<{ x: number; y: number; w: number; h?: number; border?: string; t?: number; out?: number; size?: number; children?: React.ReactNode }> = ({ x, y, w, h, border, t = 0, out, size = 50, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, border: border ? `6px solid ${border}` : undefined, borderRadius: 28, padding: '22px 34px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>{children}</div>
  </H>
);
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Pillx: React.FC<{ x: number; y: number; t: number; out?: number; color?: string; children: React.ReactNode }> = ({ x, y, t, out, color = PUR, children }) => (
  <H t={t} out={out}>
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </H>
);

// ---------- the figure ----------
/** Triangle ABC with its labels. `two`: where the side label 2 sits. */
const Tri: React.FC<{ v: V; two?: 'under' | 'side' | 'none'; twoT?: number; twoOut?: number; faint?: boolean; pt?: number; fill?: string; labels?: boolean }> = ({ v, two = 'under', twoT = 0, twoOut, faint, pt, fill = 'rgba(255,255,255,0.75)', labels = true }) => {
  const f = useCurrentFrame();
  const m = mk(v);
  const col = faint ? GREY : INK;
  const sc = pt === undefined ? 1 : 1 + 0.25 * pulse(f, pt, 20);
  return (
    <>
      <Poly v={v} pts={[A, B, Cc]} fill={faint ? 'none' : fill} stroke={col} w={faint ? 5 : 7} />
      {labels && !faint && (
        <>
          <Lab x={m.X(-1) - 40} y={m.Y(0) + 50} size={52}>A</Lab>
          <Lab x={m.X(1) + 40} y={m.Y(0) + 50} size={52}>B</Lab>
          <Lab x={m.X(0)} y={m.Y(s3) - 22} size={52}>C</Lab>
        </>
      )}
      {two === 'under' && (
        <g transform={`translate(${m.X(0)} ${m.Y(0) + 64}) scale(${sc})`}>
          <Lab x={0} y={0} size={52} color={PUR} t={twoT} out={twoOut}>2</Lab>
        </g>
      )}
      {two === 'side' && <Lab x={m.X(1) + 46} y={m.Y(0) - 26} size={52} color={PUR} t={twoT}>2</Lab>}
    </>
  );
};
/** Two segments PA, PB and the angle marker at P. */
const See: React.FC<{ v: V; p: Pt; t?: number; out?: number; color?: string; r?: number; a?: Pt; b?: Pt }> = ({ v, p, t = 0, out, color = PUR, r = 60, a = A, b = B }) => (
  <>
    <Seg v={v} a={p} b={a} color={color} w={6} t={t} out={out} grow={10} />
    <Seg v={v} a={p} b={b} color={color} w={6} t={t} out={out} grow={10} />
    <Wedge v={v} o={p} p={a} q={b} r={r} color={color} t={t + 6} out={out} />
  </>
);

// mini "cap = slice - triangle KAB" picture equation, drawn from mini views
const MiniEq: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 95 }) => {
  const f = useCurrentFrame();
  const dx = s * 2.5;
  const vv = (i: number): V => ({ s, ox: x + i * dx, oy: y });
  const o = op(f, t);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <path d={capPath(vv(0))} fill={GRNL} stroke={GRN} strokeWidth={5} />
      <text x={x + dx / 2} y={y + 12} fontSize={64} fontWeight={900} fill={INK} textAnchor="middle">=</text>
      <path d={slicePath(vv(1))} fill={PURL} stroke={PUR} strokeWidth={5} />
      <text x={x + dx * 1.5} y={y + 12} fontSize={64} fontWeight={900} fill={INK} textAnchor="middle">−</text>
      <path d={triPath(vv(2), [K, A, B])} fill={ORG} stroke="#e08a00" strokeWidth={5} />
    </g>
  );
};

// ---------- question text ----------
const CH = ['\\dfrac{2\\pi\\sqrt3-9}{27}', '\\dfrac{4\\pi\\sqrt3-9}{54}', '\\dfrac{4\\pi\\sqrt3-9}{36}', '\\dfrac{4\\pi\\sqrt3-9}{27}', '\\dfrac{36-4\\pi\\sqrt3}{27}'];
const QCard: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
    Equilateral triangle <Tex tex="ABC" size={52} /> has side length <Tex tex="2" size={52} />, as shown. A point <Tex tex="P" size={52} /> is chosen at random inside the triangle. What is the probability that <Tex tex="\angle APB" size={52} /> is greater than <Tex tex="120^\circ" size={52} />?
  </div>
);
const ChoiceGrid: React.FC<{ x: number; y: number; start?: (i: number) => number }> = ({ x, y, start = () => 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'grid', gridTemplateColumns: 'repeat(3, 366px)', gap: 16 }}>
      {CH.map((c, i) => {
        const p = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 24}px)`, background: C.card, borderRadius: 18, padding: '10px 22px', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 40, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={48} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const SPOTS: Pt[] = [[-0.3, 0.5], [0.4, 0.3], [0.1, 1.1], [-0.5, 0.2], [0.2, 0.7]];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const v = V1;
  const times = [0.05, 0.22, 0.4, 0.58, 0.76].map((t) => s(1, t));
  let k = -1;
  times.forEach((tt, i) => { if (f >= tt) k = i; });
  const p: Pt = k < 0 ? [0.2, 0.7] : k === 0 ? SPOTS[0] : mix(SPOTS[k - 1], SPOTS[k], ease(f, times[k], 7));
  const sides: [Pt, Pt][] = [[A, B], [B, Cc], [Cc, A]];
  return (
    <>
      <Sv>
        <Tri v={v} two="none" />
        {sides.map(([a, b], i) => (
          <Seg key={i} v={v} a={a} b={b} color={GRN} w={12} t={s(0, 0.1 + i * 0.28)} out={s(0, 0.1 + i * 0.28 + 0.3)} grow={18} />
        ))}
        <Dot v={v} p={p} r={20} color={PUR} t={0} />
      </Sv>
      <Pillx x={1150} y={330} t={s(1, 0.82)} color={PUR}>
        <span style={{ fontSize: 120 }}>π?!</span>
      </Pillx>
    </>
  );
};

// ---------- question / asked / pause ----------
const PQ: Pt = [-0.25, 1.05];
const Question: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const v = VQ;
  const m = mk(v);
  return (
    <>
      <QCard x={70} y={100} w={1130} />
      <ChoiceGrid x={70} y={480} start={(i) => s(2, 0.15 + i * 0.12)} />
      <Sv>
        <Tri v={v} two="under" twoT={0} pt={s(0, 0.5)} />
        <Dot v={v} p={PQ} r={16} color={PUR} t={s(1, 0.2)} />
        <See v={v} p={PQ} t={s(2, 0.05)} r={46} />
        <Lab x={m.X(PQ[0]) + 14} y={m.Y(PQ[1]) + 190} size={48} color={PUR} t={s(2, 0.15)}>{'> 120°?'}</Lab>
      </Sv>
    </>
  );
};
const slideP = (u: number): Pt => [0.05 + 0.05 * u, 1.45 - 1.25 * u];
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const v = V1;
  const u = Math.min(1, Math.max(0, (f - s(0, 0.45)) / (scene.lines[0].frames * 0.5)));
  const uu = u * u * (3 - 2 * u);
  const p = slideP(uu);
  const deg = angAt(p, A, B);
  return (
    <>
      <Sv>
        <Tri v={v} two="under" pt={s(1, 0.1)} />
        <See v={v} p={p} t={s(0, 0.2)} r={60} />
        <Dot v={v} p={p} r={16} color={PUR} t={0} />
        <Poly v={v} pts={[A, B, Cc]} stroke={GRN} w={14} t={s(1, 0.1)} out={s(1, 0.1) + 40} />
      </Sv>
      <H t={s(0, 0.2)}>
        <div style={{ position: 'absolute', left: 1130, top: 190, fontSize: 56, fontWeight: 900, color: C.muted }}>how wide is it?</div>
        <div style={{ position: 'absolute', left: 1130, top: 270, fontSize: 130, fontWeight: 900, color: PUR }}>{Math.round(deg)}°</div>
      </H>
      <Tag x={1130} y={470} t={s(1, 0.1)} size={50} color={GRN}>colored part = ?</Tag>
      <H t={s(1, 0.3)}>
        <Tx x={1100} y={600} tex="\text{probability}=\dfrac{\text{colored area}}{\text{area of triangle}}" size={50} />
      </H>
    </>
  );
};
const Pause1: SceneComponent = ({ scene }) => {
  const v: V = { s: 110, ox: 1560, oy: 800 };
  return (
    <>
      <QCard x={70} y={100} w={1130} />
      <ChoiceGrid x={70} y={480} />
      <Countdown scene={scene} seconds={5} x={1560} y={360} tick={TICK} />
      <Sv>
        <Tri v={v} two="none" labels={false} />
        <Dot v={v} p={PQ} r={9} color={PUR} />
      </Sv>
    </>
  );
};

// ---------- solution 1 ----------
const Center: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const v = V1;
  const m = mk(v);
  return (
    <>
      <Sv>
        <Tri v={v} two="under" />
        <Seg v={v} a={M} b={A} color={INK} w={5} t={s(1, 0.25)} grow={12} />
        <Seg v={v} a={M} b={B} color={INK} w={5} t={s(1, 0.3)} grow={12} />
        <Seg v={v} a={M} b={Cc} color={INK} w={5} t={s(1, 0.35)} grow={12} />
        <Dot v={v} p={M} r={17} color={GRN} t={s(1, 0.05)} />
        <Wedge v={v} o={M} p={Cc} q={A} r={55} color={PUR} w={7} t={s(1, 0.55)} />
        <Wedge v={v} o={M} p={A} q={B} r={55} color={PUR} w={7} t={s(1, 0.65)} />
        <Wedge v={v} o={M} p={B} q={Cc} r={55} color={PUR} w={7} t={s(1, 0.75)} />
        <Lab x={m.X(0)} y={m.Y(M[1]) + 118} size={48} color={PUR} t={s(2, 0.05)}>120°</Lab>
        <Lab x={m.X(0) + 34} y={m.Y(M[1]) - 26} size={50} color={GRN} t={s(1, 0.05)} anchor="start">M</Lab>
        <Pth d={arcPath(V1)} stroke={PUR} w={7} dash="14 12" t={s(3, 0.2)} />
        <Lab x={m.X(0)} y={m.Y(M[1]) - 90} size={64} color={PUR} t={s(3, 0.3)}>?</Lab>
      </Sv>
      <Tx x={1130} y={150} tex="\angle APB=120^\circ\;\to\;\text{border}" size={52} />
      <H t={s(2, 0.1)}>
        <Tx x={1130} y={310} tex="360^\circ\div3=120^\circ" size={64} />
      </H>
      <Tag x={1130} y={470} t={s(2, 0.5)} size={50} color={GRN}>M is on the border ✓</Tag>
      <Tag x={1130} y={600} t={s(3, 0.35)} size={56} color={PUR}>π → circle</Tag>
    </>
  );
};

const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const v = vA(f, 0, V1, V2, 40);
  const m = mk(v);
  const pf = ease(f, s(0, 0.35), 45);
  const cy = Math.cos(Math.PI * pf);
  const C2p: Pt = [0, s3 * cy];
  const Kp: Pt = [0, (s3 / 3) * cy];
  const flipped = pf > 0;
  const mp = (p: number): Pt => [0, (s3 / 3) * Math.cos(Math.PI * p)];
  const f3 = ease(f, s(3, 0.55), 26);
  const barX = 1.38;
  const part = s3 / 3;
  return (
    <>
      <Sv>
        <Tri v={v} two="under" twoOut={s(0, 0.3)} />
        {flipped && <Poly v={v} pts={[A, B, C2p]} fill="rgba(180,190,210,0.15)" stroke={GREY} w={5} />}
        <Poly v={v} pts={[M, A, B]} fill={ORG} t={s(1, 0.1)} />
        <Dot v={v} p={M} r={14} color={GRN} />
        <Lab x={m.X(0) + 24} y={m.Y(M[1]) - 18} size={50} color={GRN} anchor="start">M</Lab>
        {flipped && <Dot v={v} p={Kp} r={15} color={PUR} t={s(0, 0.3)} />}
        <Lab x={m.X(0) + 26} y={m.Y(Kp[1]) + 52} size={52} color={PUR} anchor="start" t={s(0, 0.8)}>K</Lab>
        <Lab x={m.X(0) + 30} y={m.Y(C2[1]) + 8} size={48} color={GREY} anchor="start" t={s(0, 0.8)} out={s(2, 0)}>C′</Lab>
        {/* height bar in three parts, line 2 */}
        <Seg v={v} a={[barX, 0]} b={[barX, s3]} color={INK} w={6} t={s(1, 0.3)} grow={14} />
        {[0, 1, 2, 3].map((i) => (
          <Seg key={i} v={v} a={[barX - 0.05, part * i]} b={[barX + 0.05, part * i]} color={INK} w={6} t={s(1, 0.35 + i * 0.05)} />
        ))}
        <Seg v={v} a={[0, M[1]]} b={[barX - 0.05, M[1]]} color={GRN} w={4} dash="10 10" t={s(1, 0.55)} />
        <Dot v={v} p={[barX, M[1]]} r={11} color={GRN} t={s(1, 0.55)} />
        {/* brackets, line 3 */}
        <Brk v={v} x={-1.45} y0={K[1]} y1={M[1]} t={s(2, 0.1)} mid={0} />
        <Brk v={v} x={-1.45} y0={M[1]} y1={s3} t={s(2, 0.3)} mid={(M[1] + s3) / 2} />
        <Lab x={m.X(-1.45) - 14} y={m.Y(0) + 18} size={50} color={PUR} anchor="end" t={s(2, 0.15)}>⅔</Lab>
        <Lab x={m.X(-1.45) - 14} y={m.Y((M[1] + s3) / 2) + 18} size={50} color={PUR} anchor="end" t={s(2, 0.35)}>⅔</Lab>
        {/* equal sides, line 4 */}
        <Seg v={v} a={M} b={A} color={INK} w={5} t={s(3, 0.05)} out={s(4, 0.4)} />
        <Seg v={v} a={M} b={B} color={INK} w={5} t={s(3, 0.05)} out={s(4, 0.4)} />
        <Seg v={v} a={M} b={Cc} color={INK} w={5} t={s(3, 0.05)} out={s(4, 0.4)} />
        <Tick v={v} a={M} b={A} t={s(3, 0.2)} out={s(4, 0.4)} />
        <Tick v={v} a={M} b={B} t={s(3, 0.2)} out={s(4, 0.4)} />
        <Tick v={v} a={M} b={Cc} t={s(3, 0.2)} out={s(4, 0.4)} />
        <Seg v={v} a={A} b={mp(f3)} color={PUR} w={6} t={s(3, 0.55)} />
        <Seg v={v} a={B} b={mp(f3)} color={PUR} w={6} t={s(3, 0.55)} />
        <Tick v={v} a={A} b={K} t={s(3, 0.9)} />
        <Tick v={v} a={B} b={K} t={s(3, 0.9)} />
        <Seg v={v} a={K} b={M} color={PUR} w={6} t={s(4, 0.1)} pt={s(4, 0.1)} />
        <Tick v={v} a={K} b={M} u={0.25} t={s(4, 0.2)} />
        <Tick v={v} a={A} b={K} t={s(4, 0.2)} />
        <Tick v={v} a={B} b={K} t={s(4, 0.2)} />
        <Pth d={arcPath(v)} stroke={PUR} w={8} draw={40} t={s(4, 0.45)} />
        <Dot v={v} p={K} r={22} color={PUR} t={s(4, 0.35)} ring />
      </Sv>
      <Tag x={1010} y={140} t={s(0, 0.45)} size={50} color={PUR}>flip over AB: M → K</Tag>
      <H t={s(1, 0.2)}>
        <Tx x={1010} y={225} tex="\text{area }MAB=\dfrac13\,\text{area }ABC" size={50} />
      </H>
      <Tag x={1010} y={355} t={s(1, 0.5)} size={46} color={C.muted}>same base AB, so M is ⅓ of the height</Tag>
      <H t={s(2, 0.45)}>
        <Tx x={1010} y={450} tex="KM=MC" size={64} color={PUR} />
      </H>
      <H t={s(3, 0.1)}>
        <Tx x={1010} y={560} tex="MA=MB=MC" size={56} />
      </H>
      <H t={s(3, 0.7)}>
        <Tx x={1010} y={650} tex="KA=MA,\;\;KB=MB" size={56} color={PUR} />
      </H>
      <H t={s(4, 0.3)}>
        <Tx x={1010} y={760} tex="KA=KM=KB" size={64} color={PUR} />
      </H>
    </>
  );
};

const PA: Pt = onArc(110);
const Angle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const v = vA(f, 0, V2, V3, 24);
  const m = mk(v);
  const p1 = ease(f, s(4, 0.4), 10);
  const p2 = ease(f, s(4, 0.4) + 10, Math.max(20, scene.lines[4].frames * 0.5));
  const P = onArc(110 + 35 * p1 - 110 * p2);
  return (
    <>
      <Sv>
        <Tri v={v} two="under" />
        <Pth d={arcPath(v)} stroke={PUR} w={8} />
        <Dot v={v} p={K} r={18} color={PUR} />
        <Lab x={m.X(0) - 28} y={m.Y(K[1]) + 12} size={50} color={PUR} anchor="end">K</Lab>
        <Poly v={v} pts={[K, A, PA]} fill={PURL} t={s(1, 0.3)} out={s(4, 0.4)} />
        <Poly v={v} pts={[K, PA, B]} fill={ORG} t={s(1, 0.3)} out={s(4, 0.4)} />
        <See v={v} p={P} t={s(0, 0.3)} r={52} />
        <Seg v={v} a={K} b={A} color={PUR} w={5} t={s(1, 0.05)} />
        <Seg v={v} a={K} b={B} color={PUR} w={5} t={s(1, 0.05)} />
        <Seg v={v} a={K} b={PA} color={PUR} w={5} t={s(1, 0.05)} out={s(4, 0.4)} />
        <Tick v={v} a={K} b={A} t={s(1, 0.15)} />
        <Tick v={v} a={K} b={B} t={s(1, 0.15)} />
        <Tick v={v} a={K} b={PA} t={s(1, 0.15)} out={s(4, 0.4)} />
        <Wedge v={v} o={A} p={K} q={PA} r={62} color={PUR} t={s(1, 0.45)} pt={s(3, 0.4)} />
        <Wedge v={v} o={PA} p={A} q={K} r={44} color={PUR} t={s(1, 0.55)} pt={s(3, 0.4)} out={s(4, 0.4)} />
        <Wedge v={v} o={B} p={PA} q={K} r={62} n={2} color="#e08a00" t={s(1, 0.65)} pt={s(3, 0.4)} />
        <Wedge v={v} o={PA} p={K} q={B} r={44} n={2} color="#e08a00" t={s(1, 0.75)} pt={s(3, 0.4)} out={s(4, 0.4)} />
        <Wedge v={v} o={K} p={A} q={B} r={60} color={PUR} w={7} t={s(2, 0.45)} />
        <Lab x={m.X(0) + 90} y={m.Y(K[1]) + 4} size={48} color={PUR} anchor="start" t={s(2, 0.55)}>120°</Lab>
        <Dot v={v} p={P} r={15} color={PUR} t={s(0, 0.1)} />
        <Lab x={m.X(P[0]) - 14} y={m.Y(P[1]) - 44} size={50} color={PUR} anchor="end" t={s(0, 0.1)}>P</Lab>
        <Lab x={m.X(P[0]) + 14} y={m.Y(P[1]) - 44} size={56} color={PUR} anchor="start" t={s(0, 0.3)} out={s(4, 0.35)}>?</Lab>
        <Lab x={m.X(P[0]) + 14} y={m.Y(P[1]) - 44} size={50} color={GRN} anchor="start" t={s(4, 0.4)}>120°</Lab>
      </Sv>
      <H t={s(2, 0.15)}>
        <Tx x={1010} y={220} tex="2\times180^\circ=360^\circ" size={60} />
      </H>
      <H t={s(2, 0.6)}>
        <Tx x={1010} y={330} tex="\angle AKB=120^\circ" size={60} color={PUR} />
      </H>
      <H t={s(3, 0.1)}>
        <Tx x={1010} y={470} tex="360^\circ-120^\circ=240^\circ" size={60} />
      </H>
      <Tag x={1010} y={560} t={s(3, 0.4)} size={46} color={C.muted}>2 arcs on the left + 2 arcs on the right</Tag>
      <H t={s(4, 0.1)}>
        <Tx x={1010} y={660} tex="240^\circ\div2=120^\circ" size={64} color={GRN} />
      </H>
      <H t={s(4, 0.5)}>
        <div style={{ position: 'absolute', left: 1010, top: 770, fontSize: 52, fontWeight: 900, color: PUR }}>
          <Tex tex="\angle APB=" size={56} color={PUR} /> {Math.round(angAt(P, A, B))}°
        </div>
      </H>
    </>
  );
};

const Q1: Pt = onArc(110); // Q on the arc
const PIN: Pt = [-0.667, 0.279];
const POUT: Pt = [-0.032, 0.812];
const Inside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const v = V3;
  const m = mk(v);
  const mv = ease(f, s(2, 0.05), 24);
  const P = mix(PIN, POUT, mv);
  const Q = Q1;
  const capO = ease(f, s(2, 0.6), 18);
  return (
    <>
      <Sv>
        <Tri v={v} two="under" />
        <Pth d={capPath(v)} fill={GRNL} t={s(2, 0.6)} />
        <Pth d={arcPath(v)} stroke={PUR} w={8} />
        <Seg v={v} a={A} b={[Q[0] + (Q[0] - A[0]) * 0.55, Q[1] + (Q[1] - A[1]) * 0.55]} color={INK} w={5} t={s(0, 0.3)} out={s(3, 0.05)} grow={20} />
        <Poly v={v} pts={[PIN, Q, B]} fill="rgba(239,67,67,0.18)" t={s(1, 0.1)} out={s(2, 0.05)} />
        <Poly v={v} pts={[Q, POUT, B]} fill="rgba(60,131,246,0.20)" t={s(2, 0.3)} out={s(2, 0.8)} />
        <Seg v={v} a={P} b={B} color={INK} w={5} t={s(0, 0.5)} out={s(3, 0.05)} />
        <Seg v={v} a={Q} b={B} color={INK} w={5} t={s(0, 0.5)} out={s(3, 0.05)} />
        <Wedge v={v} o={P} p={A} q={B} r={52} color={RED} w={7} t={s(1, 0.3)} out={s(2, 0.05)} />
        <Wedge v={v} o={Q} p={P} q={B} r={42} color={PUR} w={7} t={s(1, 0.4)} out={s(2, 0.05)} />
        <Wedge v={v} o={Q} p={A} q={B} r={52} color={PUR} w={7} t={s(2, 0.3)} out={s(2, 0.8)} />
        <Dot v={v} p={P} r={15} color={RED} t={s(0, 0.3)} out={s(2, 0.05)} />
        <Dot v={v} p={P} r={15} color={GRN} t={s(2, 0.05)} out={s(3, 0.05)} />
        <Dot v={v} p={Q} r={13} color={PUR} t={s(0, 0.6)} out={s(3, 0.05)} />
        <Lab x={m.X(Q[0]) - 14} y={m.Y(Q[1]) - 22} size={50} color={PUR} anchor="end" t={s(0, 0.7)} out={s(3, 0.05)}>Q</Lab>
        <Lab x={m.X(PIN[0]) - 18} y={m.Y(PIN[1]) + 56} size={50} color={RED} anchor="end" t={s(0, 0.4)} out={s(2, 0.05)}>P</Lab>
        <Lab x={m.X(P[0]) + 16} y={m.Y(P[1]) + 52} size={50} color={GRN} anchor="start" t={s(2, 0.1)} out={s(3, 0.05)}>P</Lab>
        <Lab x={m.X(0)} y={m.Y(0.28)} size={56} color={GRN} t={s(2, 0.7)} out={s(3, 0.05)}>{'> 120°'}</Lab>
        {/* the right angles at A and B, line 4 */}
        <Dot v={v} p={K} r={15} color={PUR} t={s(3, 0.1)} />
        <Lab x={m.X(0) - 28} y={m.Y(K[1]) + 12} size={50} color={PUR} anchor="end" t={s(3, 0.1)}>K</Lab>
        <Seg v={v} a={K} b={A} color={PUR} w={5} t={s(3, 0.15)} />
        <Seg v={v} a={K} b={B} color={PUR} w={5} t={s(3, 0.15)} />
        <Wedge v={v} o={A} p={B} q={K} r={70} color={PUR} w={6} t={s(3, 0.3)} />
        <Wedge v={v} o={A} p={B} q={Cc} r={96} color={INK} w={6} t={s(3, 0.4)} />
        <RightMark v={v} o={A} p={K} q={Cc} size={40} color={RED} t={s(3, 0.65)} />
        <RightMark v={v} o={B} p={K} q={Cc} size={40} color={RED} t={s(3, 0.7)} />
        <Lab x={m.X(-0.5)} y={m.Y(-0.17)} size={48} color={PUR} t={s(3, 0.35)}>30°</Lab>
        <Lab x={m.X(-0.57)} y={m.Y(0.2)} size={48} color={INK} t={s(3, 0.45)}>60°</Lab>
      </Sv>
      <H t={s(1, 0.3)} out={s(2, 0.05)}>
        <Tx x={1010} y={190} tex="\angle APB=\angle AQB+\angle PBQ" size={50} />
        <Tx x={1010} y={290} tex="\angle APB>120^\circ" size={64} color={RED} />
      </H>
      <H t={s(2, 0.3)} out={s(3, 0.0)}>
        <Tx x={1010} y={190} tex="\angle AQB=120^\circ" size={56} />
        <Tx x={1010} y={270} tex="\text{now it is the outside angle}" size={46} color={C.muted} />
        <Tx x={1010} y={350} tex="\angle APB<120^\circ" size={64} color={C.blue} />
      </H>
      <Tag x={1010} y={480} t={s(2, 0.6)} size={52} color={GRN}>the cap: angle &gt; 120°</Tag>
      <H t={s(3, 0.5)}>
        <Tx x={1010} y={190} tex="30^\circ+60^\circ=90^\circ" size={64} />
      </H>
      <Tag x={1010} y={110} t={s(3, 0.3)} size={44} color={C.muted}>(180° − 120°) ÷ 2 = 30°</Tag>
      <Tag x={1010} y={300} t={s(3, 0.75)} size={48} color={C.muted}>AC ⟂ radius KA, so AC touches it</Tag>
      <div style={{ display: 'none' }}>{capO}</div>
    </>
  );
};

const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const v = V3;
  const m = mk(v);
  const up = ease(f, s(3, 0.6), 30);
  const Kp: Pt = [0, K[1] + (M[1] - K[1]) * up];
  return (
    <>
      <Sv>
        <Tri v={v} two="under" twoOut={s(2, 0.3)} />
        <Pth d={slicePath(v)} fill={PURL} t={s(0, 0.2)} />
        <Poly v={v} pts={[A, B, Kp]} fill={ORG} t={s(0, 0.6)} />
        <Pth d={capPath(v)} fill={GRNL} />
        <Pth d={arcPath(v)} stroke={PUR} w={8} />
        <Dot v={v} p={K} r={15} color={PUR} />
        <Lab x={m.X(0) - 28} y={m.Y(K[1]) + 12} size={50} color={PUR} anchor="end">K</Lab>
        <Seg v={v} a={K} b={A} color={PUR} w={5} />
        <Seg v={v} a={K} b={B} color={PUR} w={5} />
        <Wedge v={v} o={K} p={A} q={B} r={60} color={PUR} w={7} t={s(2, 0.4)} />
        <Lab x={m.X(0)} y={m.Y(K[1]) - 100} size={48} color={PUR} t={s(2, 0.5)}>120°</Lab>
        <MiniEq x={1130} y={140} t={s(0, 0.1)} s={80} />
      </Sv>
      <Tag x={1010} y={210} t={s(0, 0.2)} size={44} color={C.muted}>cap = slice − triangle KAB</Tag>
      <H t={s(1, 0.1)} out={s(2, 0)}>
        <Tx x={1010} y={290} tex="\text{height}=\sqrt3" size={56} />
      </H>
      <H t={s(1, 0.4)} out={s(2, 0)}>
        <Tx x={1010} y={370} tex="r=\dfrac23\sqrt3" size={56} />
      </H>
      <H t={s(1, 0.7)} out={s(2, 0)}>
        <Tx x={1010} y={510} tex="r^2=\dfrac{4\cdot3}{9}=\dfrac43" size={56} />
      </H>
      <H t={s(2, 0.15)}>
        <Tx x={1010} y={265} tex="\text{slice}=\dfrac13\cdot\pi\cdot\dfrac43=\dfrac{4\pi}{9}" size={56} color={PUR} />
      </H>
      <Tag x={1010} y={405} t={s(2, 0.45)} size={44} color={C.muted}>120° out of 360° = ⅓ of the circle</Tag>
      <H t={s(3, 0.1)}>
        <Tx x={1010} y={460} tex="\text{area }ABC=\tfrac12\cdot2\cdot\sqrt3=\sqrt3" size={52} />
      </H>
      <H t={s(3, 0.65)}>
        <Tx x={1010} y={530} tex="\text{triangle }KAB=\dfrac{\sqrt3}{3}" size={52} color="#e08a00" />
      </H>
      <H t={s(4, 0.1)}>
        <Tx x={1010} y={670} tex="\text{cap}=\dfrac{4\pi}{9}-\dfrac{\sqrt3}{3}" size={56} color={GRN} />
      </H>
    </>
  );
};

const Divide: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const v = V3;
  const m = mk(v);
  return (
    <>
      <Sv>
        <Tri v={v} two="under" />
        <Pth d={capPath(v)} fill={GRNL} />
        <Pth d={arcPath(v)} stroke={PUR} w={8} />
        <Lab x={m.X(0)} y={m.Y(0.3) + 16} size={50} color={INK} t={s(4, 0.2)}>≈ 0.473</Lab>
      </Sv>
      <H t={s(0, 0.1)}>
        <Tx x={1010} y={90} tex="\left(\dfrac{4\pi}{9}-\dfrac{\sqrt3}{3}\right)\div\sqrt3" size={48} />
      </H>
      <H t={s(0, 0.55)}>
        <Tx x={1010} y={255} tex="\dfrac{\sqrt3}{3}\div\sqrt3=\dfrac13=\dfrac{9}{27}" size={48} color="#e08a00" />
      </H>
      <H t={s(1, 0.15)}>
        <Tx x={1010} y={395} tex="\dfrac{4\pi}{9\sqrt3}\cdot\dfrac{\sqrt3}{\sqrt3}" size={48} />
      </H>
      <H t={s(2, 0.15)}>
        <Tx x={1010} y={545} tex="=\dfrac{4\pi\sqrt3}{9\cdot3}=\dfrac{4\pi\sqrt3}{27}" size={48} />
      </H>
      <H t={s(3, 0.1)}>
        <Tx x={1010} y={690} tex="\dfrac{4\pi\sqrt3-9}{27}" size={56} color={GRN} />
      </H>
      <Answer x={1730} y={330} value="D" start={at(scene, 3, 0.97)} chime={CHIME} />
      <H t={s(4, 0.1)}>
        <Tx x={1400} y={725} tex="\approx0.473\approx47\%" size={52} />
      </H>
    </>
  );
};

// ---------- solution 2 ----------
const Circle2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const v = V2;
  const m = mk(v);
  const f = useCurrentFrame();
  const cp = ease(f, s(1, 0.05), 24);
  const hl = (t: number) => 0.5 + 0.5 * ease(f, t, 10);
  return (
    <>
      <Sv>
        <Poly v={v} pts={[A, B, Cc]} stroke={GREY} w={4} dash="10 8" />
        <Pth d={capPath(v, 150, 30)} fill={GRNL} t={s(1, 0.3)} />
        <Pth d={capPath(v, 30, -90)} fill="rgba(12,194,129,0.14)" t={s(1, 0.55)} />
        <Pth d={capPath(v, -90, -210)} fill="rgba(12,194,129,0.14)" t={s(1, 0.8)} />
        <Fd t={s(1, 0.05)}>
          <circle cx={m.X(0)} cy={m.Y(K[1])} r={m.L(R) * cp} fill="none" stroke={PUR} strokeWidth={7} />
        </Fd>
        <Poly v={v} pts={[A, B, C2]} stroke={INK} w={7} fill="rgba(255,255,255,0.55)" t={s(0, 0.2)} />
        <Seg v={v} a={A} b={B} color={GRN} w={9} t={s(0, 0.05)} />
        <Dot v={v} p={K} r={18} color={PUR} t={s(0, 0.5)} ring />
        <Lab x={m.X(0) + 34} y={m.Y(K[1]) - 26} size={52} color={PUR} anchor="start" t={s(0, 0.5)}>K</Lab>
        <Lab x={m.X(-1) - 40} y={m.Y(0) - 12} size={52}>A</Lab>
        <Lab x={m.X(1) + 40} y={m.Y(0) - 12} size={52}>B</Lab>
        <Lab x={m.X(0) + 36} y={m.Y(C2[1]) + 8} size={52} anchor="start" t={s(0, 0.2)}>C′</Lab>
        <Lab x={m.X(0)} y={m.Y(0.42)} size={52} color={INK} t={s(1, 0.4)}>1</Lab>
        <Lab x={m.X(0.9)} y={m.Y(-1.05)} size={52} color={INK} t={s(1, 0.65)}>2</Lab>
        <Lab x={m.X(-0.9)} y={m.Y(-1.05)} size={52} color={INK} t={s(1, 0.9)}>3</Lab>
      </Sv>
      <H t={s(2, 0.1)}>
        <Tx x={1010} y={120} tex="\text{circle}=\pi\cdot\dfrac43=\dfrac{4\pi}{3}" size={56} />
      </H>
      <H t={s(2, 0.55)}>
        <Tx x={1010} y={270} tex="3\text{ caps}=\dfrac{4\pi}{3}-\sqrt3" size={56} />
      </H>
      <H t={s(3, 0.1)}>
        <Tx x={1010} y={420} tex="\div3\;\to\;\dfrac{4\pi}{9}-\dfrac{\sqrt3}{3}" size={58} color={GRN} />
      </H>
      <H t={s(3, 0.6)}>
        <div style={{ position: 'absolute', left: 1010, top: 600, display: 'flex', alignItems: 'center', gap: 20, fontSize: 48, fontWeight: 900, color: GRN }}>
          <svg width={60} height={60} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={GRN} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          same as Solution 1
        </div>
      </H>
      <Pillx x={1010} y={720} t={s(4, 0.2)} color={PUR}>matching caps → whole circle</Pillx>
      <div style={{ display: 'none' }}>{hl(0)}</div>
    </>
  );
};

// ---------- traps ----------
const TV: V = { s: 170, ox: 1460, oy: 470 };
const TrapCard: React.FC<{ letter: string; val: string; t: number; out?: number; children?: React.ReactNode }> = ({ letter, val, t, out, children }) => (
  <>
    <Card x={110} y={130} w={1700} h={720} border={RED} t={t} out={out} />
    <H t={t + 4} out={out}>
      <div style={{ position: 'absolute', left: 160, top: 160, fontSize: 64, fontWeight: 900, color: RED }}>{letter}</div>
      <Tx x={280} y={170} tex={val} size={80} color={RED} />
    </H>
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const v = TV;
  const m = mk(v);
  const o = (i: number) => (f >= s(i, 0) ? 1 : 0);
  void o;
  const tp = (i: number) => s(i, 0);
  return (
    <>
      <TrapCard letter="A" val={CH[0]} t={tp(0)} out={tp(1)}>
        <H t={s(0, 0.2)} out={tp(1)}>
          <Tx x={160} y={430} tex="\dfrac{2\pi}{9}-\dfrac{\sqrt3}{3}\;\text{, then }\div\sqrt3" size={52} />
        </H>
        <Tag x={160} y={620} t={s(0, 0.5)} out={tp(1)} size={46} color={C.muted}>a 60° slice, but the angle at K is 120°</Tag>
        <Sv>
          <Pth d={slicePath(v)} fill={PURL} t={s(0, 0.15)} out={tp(1)} />
          <Pth d={(() => { const a = onArc(120); const b = onArc(60); return `M${m.X(K[0])} ${m.Y(K[1])} L${m.X(a[0])} ${m.Y(a[1])} A${m.L(R)} ${m.L(R)} 0 0 1 ${m.X(b[0])} ${m.Y(b[1])} Z`; })()} fill="rgba(239,67,67,0.35)" stroke={RED} w={5} t={s(0, 0.4)} out={tp(1)} />
          <Fd t={s(0, 0.5)} out={tp(1)}>
            <Lab x={m.X(0)} y={m.Y(K[1]) - 70} size={52} color={RED}>60°</Lab>
          </Fd>
          <Lab x={m.X(1.1)} y={m.Y(0.3)} size={52} color={PUR} t={s(0, 0.3)} out={tp(1)}>120°</Lab>
        </Sv>
      </TrapCard>
      <TrapCard letter="B" val={CH[1]} t={tp(1)} out={tp(2)}>
        <Sv>
          <Poly v={v} pts={[A, B, Cc]} stroke={INK} w={6} t={s(1, 0.2)} out={tp(2)} />
          <Seg v={v} a={[0, 0]} b={Cc} color={PUR} w={5} dash="10 8" t={s(1, 0.3)} out={tp(2)} />
          <Lab x={m.X(0)} y={m.Y(0) + 62} size={52} color={PUR} t={s(1, 0.3)} out={tp(2)}>2</Lab>
          <Lab x={m.X(0) + 16} y={m.Y(0.9)} size={52} color={PUR} anchor="start" t={s(1, 0.4)} out={tp(2)}>√3</Lab>
        </Sv>
        <H t={s(1, 0.2)} out={tp(2)}>
          <Tx x={160} y={430} tex="\div(2\cdot\sqrt3)\;\times" size={56} color={RED} />
        </H>
        <H t={s(1, 0.5)} out={tp(2)}>
          <Tx x={160} y={540} tex="\div(\tfrac12\cdot2\cdot\sqrt3)\;\checkmark" size={56} color={GRN} />
        </H>
      </TrapCard>
      <TrapCard letter="C" val={CH[2]} t={tp(2)} out={tp(3)}>
        <H t={s(2, 0.2)} out={tp(3)}>
          <Tx x={160} y={430} tex="\left(\dfrac{4\pi}{3}-\sqrt3\right)\div4" size={52} />
        </H>
        <Tag x={160} y={620} t={s(2, 0.5)} out={tp(3)} size={46} color={C.muted}>there are only 3 caps</Tag>
        <Sv>
          <Pth d={capPath(v, 150, 30)} fill={GRNL} t={s(2, 0.3)} out={tp(3)} />
          <Pth d={capPath(v, 30, -90)} fill={GRNL} t={s(2, 0.45)} out={tp(3)} />
          <Pth d={capPath(v, -90, -210)} fill={GRNL} t={s(2, 0.6)} out={tp(3)} />
          <Fd t={s(2, 0.1)} out={tp(3)}>
            <circle cx={m.X(0)} cy={m.Y(K[1])} r={m.L(R)} fill="none" stroke={PUR} strokeWidth={6} />
            <Poly v={v} pts={[A, B, C2]} stroke={INK} w={5} />
          </Fd>
          <Lab x={m.X(0)} y={m.Y(0.42)} size={52} t={s(2, 0.3)} out={tp(3)}>1</Lab>
          <Lab x={m.X(0.85)} y={m.Y(-1.1)} size={52} t={s(2, 0.45)} out={tp(3)}>2</Lab>
          <Lab x={m.X(-0.85)} y={m.Y(-1.1)} size={52} t={s(2, 0.6)} out={tp(3)}>3</Lab>
        </Sv>
      </TrapCard>
      <TrapCard letter="E" val={CH[4]} t={tp(3)}>
        <H t={s(3, 0.2)}>
          <Tx x={160} y={430} tex="1-\dfrac{4\pi\sqrt3-9}{27}=\dfrac{36-4\pi\sqrt3}{27}" size={52} />
        </H>
        <Tag x={160} y={620} t={s(3, 0.5)} size={46} color={C.muted}>the part above the arc: angle &lt; 120°</Tag>
        <Sv>
          <Pth d={`${triPath(v, [A, B, Cc])} ${capPath(v)}`} rule="evenodd" fill="rgba(239,67,67,0.35)" t={s(3, 0.3)} />
          <Poly v={v} pts={[A, B, Cc]} stroke={INK} w={6} t={s(3, 0.1)} />
          <Pth d={arcPath(v)} stroke={PUR} w={6} t={s(3, 0.1)} />
        </Sv>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VA: Pt = [-Math.SQRT2, 0];
const VB: Pt = [Math.SQRT2, 0];
const VC: Pt = [0, Math.SQRT2];
const VP: Pt = [-0.2, 0.8];
const VTri: React.FC<{ v: V; p?: boolean; t?: number; ptT?: number }> = ({ v, p = true, t = 0, ptT = 0 }) => {
  const m = mk(v);
  return (
    <>
      <Poly v={v} pts={[VA, VB, VC]} fill="rgba(255,255,255,0.75)" stroke={INK} w={7} />
      <Lab x={m.X(VA[0]) - 40} y={m.Y(0) + 50} size={52}>A</Lab>
      <Lab x={m.X(VB[0]) + 40} y={m.Y(0) + 50} size={52}>B</Lab>
      <Lab x={m.X(0)} y={m.Y(VC[1]) - 22} size={52}>C</Lab>
      <Lab x={m.X(-0.78) - 30} y={m.Y(0.78) - 16} size={52} color={PUR}>2</Lab>
      <Lab x={m.X(0.78) + 30} y={m.Y(0.78) - 16} size={52} color={PUR}>2</Lab>
      <RightMark v={v} o={VC} p={VA} q={VB} size={36} color={INK} />
      {p && <Dot v={v} p={VP} r={16} color={PUR} t={ptT} />}
      {p && <See v={v} p={VP} t={t} r={50} a={VA} b={VB} />}
      {p && <Lab x={m.X(VP[0])} y={m.Y(VP[1]) + 130} size={48} color={PUR} t={t + 4}>{'> 135°?'}</Lab>}
    </>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; t?: number }> = ({ x, y, w, t = 0 }) => (
  <H t={t}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
      A right isosceles triangle <Tex tex="ABC" size={52} /> has legs <Tex tex="AC=BC=2" size={52} />. A random point <Tex tex="P" size={52} /> is inside. What is the probability that <Tex tex="\angle APB>135^\circ" size={52} />?
    </div>
  </H>
);
const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Sv>
        <VTri v={VV} ptT={s(1, 0.1)} t={s(1, 0.3)} />
      </Sv>
      <VCard x={1010} y={150} w={860} t={s(1, 0.0)} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Sv>
      <VTri v={{ s: 200, ox: 500, oy: 640 }} />
    </Sv>
    <VCard x={860} y={110} w={560} />
    <Countdown scene={scene} seconds={5} x={1690} y={560} tick={TICK} />
  </>
);

const VK: Pt = [0, -Math.SQRT2];
const vArc = (d: number): Pt => [2 * Math.cos(rad(d)), VK[1] + 2 * Math.sin(rad(d))];
const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const v = vA(f, 0, VV, VV2, 30);
  const m = mk(v);
  const fp = ease(f, s(0, 0.15), 40);
  const Kp: Pt = [0, VC[1] * Math.cos(Math.PI * fp)];
  const PV = vArc(110);
  const a0 = vArc(135);
  const a1 = vArc(45);
  const arcD = `M${m.X(a0[0])} ${m.Y(a0[1])} A${m.L(2)} ${m.L(2)} 0 0 1 ${m.X(a1[0])} ${m.Y(a1[1])}`;
  const capD = `${arcD} Z`;
  const sliceD = `M${m.X(VK[0])} ${m.Y(VK[1])} L${m.X(a0[0])} ${m.Y(a0[1])} A${m.L(2)} ${m.L(2)} 0 0 1 ${m.X(a1[0])} ${m.Y(a1[1])} Z`;
  const sq = ease(f, s(0, 0.4), 12);
  return (
    <>
      <Sv>
        <Pth d={sliceD} fill={PURL} t={s(3, 0.1)} />
        <Pth d={capD} fill={GRNL} t={s(3, 0.5)} />
        {fp > 0 && <Poly v={v} pts={[VA, VB, Kp]} fill="rgba(255,255,255,0.4)" stroke={GREY} w={5} />}
        <Poly v={v} pts={[VA, VB, VC]} fill="rgba(255,255,255,0.75)" stroke={INK} w={7} />
        {sq > 0 && fp >= 1 && <Poly v={v} pts={[VA, VC, VB, VK]} stroke={INK} w={7} />}
        <Lab x={m.X(VA[0]) - 40} y={m.Y(0) + 50} size={52}>A</Lab>
        <Lab x={m.X(VB[0]) + 40} y={m.Y(0) + 50} size={52}>B</Lab>
        <Lab x={m.X(0)} y={m.Y(VC[1]) - 22} size={52}>C</Lab>
        <Lab x={m.X(0) + 28} y={m.Y(VK[1]) + 56} size={52} color={PUR} anchor="start" t={s(0, 0.5)}>K</Lab>
        <Dot v={v} p={VK} r={16} color={PUR} t={s(0, 0.5)} />
        <Pth d={arcD} stroke={PUR} w={8} draw={40} t={s(0, 0.6)} />
        <Seg v={v} a={VK} b={VA} color={PUR} w={5} t={s(1, 0.25)} />
        <Seg v={v} a={VK} b={VB} color={PUR} w={5} t={s(1, 0.25)} />
        <RightMark v={v} o={VK} p={VA} q={VB} size={34} color={INK} t={s(1, 0.05)} />
        <Poly v={v} pts={[VK, VA, PV]} fill={PURL} t={s(1, 0.5)} out={s(3, 0.1)} />
        <Poly v={v} pts={[VK, PV, VB]} fill={ORG} t={s(1, 0.5)} out={s(3, 0.1)} />
        <Seg v={v} a={VK} b={PV} color={PUR} w={5} t={s(1, 0.5)} out={s(3, 0.1)} />
        <Seg v={v} a={PV} b={VA} color={PUR} w={5} t={s(1, 0.5)} out={s(3, 0.1)} />
        <Seg v={v} a={PV} b={VB} color={PUR} w={5} t={s(1, 0.5)} out={s(3, 0.1)} />
        <Dot v={v} p={PV} r={14} color={PUR} t={s(1, 0.45)} />
        <Lab x={m.X(PV[0]) - 8} y={m.Y(PV[1]) - 36} size={50} color={GRN} t={s(2, 0.3)} anchor="end">135°</Lab>
        <Wedge v={v} o={PV} p={VA} q={VB} r={42} color={GRN} w={7} t={s(2, 0.25)} />
        <Lab x={m.X(0.5)} y={m.Y(VK[1]) + 8} size={50} color={PUR} t={s(0, 0.6)} anchor="start">r = 2</Lab>
      </Sv>
      <H t={s(1, 0.3)}>
        <Tx x={1010} y={140} tex="360^\circ-90^\circ=270^\circ" size={58} />
      </H>
      <H t={s(2, 0.15)}>
        <Tx x={1010} y={230} tex="270^\circ\div2=135^\circ" size={62} color={GRN} />
      </H>
      <H t={s(3, 0.15)}>
        <Tx x={1010} y={340} tex="\text{quarter circle}=\tfrac14\cdot\pi\cdot2^2=\pi" size={50} color={PUR} />
      </H>
      <H t={s(3, 0.45)}>
        <Tx x={1010} y={420} tex="\text{triangle}=\tfrac12\cdot2\cdot2=2" size={50} color="#e08a00" />
      </H>
      <H t={s(3, 0.75)}>
        <Tx x={1010} y={500} tex="\text{cap}=\pi-2" size={56} color={GRN} />
      </H>
      <H t={s(4, 0.1)}>
        <Tx x={1010} y={600} tex="(\pi-2)\div2=\dfrac{\pi}{2}-1" size={64} color={GRN} />
      </H>
      <Chime at={s(4, 0.88)} />
      <Card x={1010} y={120} w={800} h={640} border={RED} t={s(5, 0)} />
      <H t={s(5, 0.05)}>
        <div style={{ position: 'absolute', left: 1050, top: 160, fontSize: 50, fontWeight: 900, color: RED }}>Did you get this?</div>
        <Tx x={1050} y={260} tex="\dfrac{\pi}{4}" size={110} color={RED} />
        <div style={{ position: 'absolute', left: 1050, top: 560, fontSize: 46, fontWeight: 800, color: C.muted, width: 720 }}>the quarter circle ÷ the whole square</div>
      </H>
      <H t={s(5, 0.3)}>
        <div style={{ position: 'absolute', left: 970, top: 400, width: 300, height: 10, background: RED, borderRadius: 5, transform: 'rotate(-50deg)' }} />
      </H>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const v = V3;
  const m = mk(v);
  const u = ease(f, s(0, 0.15), Math.max(20, scene.lines[0].frames * 0.8));
  const d = 150 - 112 * u;
  const P = onArc(d);
  return (
    <>
      <Sv>
        <Tri v={v} two="none" />
        <Pth d={arcPath(v)} stroke={PUR} w={8} />
        <See v={v} p={P} r={50} />
        <Dot v={v} p={P} r={15} color={GRN} />
        <Pth d={capPath(v)} fill={GRNL} t={s(1, 0.1)} />
        <Lab x={m.X(0)} y={m.Y(0.3)} size={50} t={s(0, 0.2)} out={s(1, 0)}>120°</Lab>
      </Sv>
      <Tag x={1010} y={190} t={s(0, 0.4)} size={52} color={PUR}>fixed angle → an arc</Tag>
      <Sv>
        <MiniEq x={1130} y={430} t={s(1, 0.1)} s={92} />
      </Sv>
      <Tag x={1010} y={520} t={s(1, 0.3)} size={50} color={GRN}>cap = slice − triangle</Tag>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-center': Center,
  'sol1-flip': Flip,
  'sol1-angle': Angle,
  'sol1-inside': Inside,
  'sol1-area': Area,
  'sol1-divide': Divide,
  'sol2-circle': Circle2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): triangle, P, PA, PB and "> 120°?". No M, K, arc or shading.
export const Thumb: React.FC = () => {
  const v: V = { s: 275, ox: 330, oy: 540 };
  const m = mk(v);
  const P: Pt = [0.2, 0.85];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Wide', <span key="h" style={{ color: RED }}>enough?</span>]}>
      <svg width={660} height={640} viewBox="0 0 660 640">
        <polygon points={`${m.X(-1)},${m.Y(0)} ${m.X(1)},${m.Y(0)} ${m.X(0)},${m.Y(s3)}`} fill="#fff" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <line x1={m.X(P[0])} y1={m.Y(P[1])} x2={m.X(-1)} y2={m.Y(0)} stroke={PUR} strokeWidth={10} strokeLinecap="round" />
        <line x1={m.X(P[0])} y1={m.Y(P[1])} x2={m.X(1)} y2={m.Y(0)} stroke={PUR} strokeWidth={10} strokeLinecap="round" />
        <circle cx={m.X(P[0])} cy={m.Y(P[1])} r={24} fill={PUR} stroke="#fff" strokeWidth={5} />
        <text x={m.X(P[0])} y={m.Y(P[1]) + 150} fontSize={64} fontWeight={900} fill={PUR} textAnchor="middle" stroke="#fff" strokeWidth={10} paintOrder="stroke">{'> 120°?'}</text>
        <text x={m.X(0)} y={m.Y(0) + 62} fontSize={60} fontWeight={900} fill={PUR} textAnchor="middle">2</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
