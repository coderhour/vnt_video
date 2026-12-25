import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import type { Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-six-rugs-two-deep';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GOLD = '#f2b705';
const GOLDINK = '#c98a00';
const TEAL = '#c9ece4';
const TEALD = '#8fd9c8';
const PUR = C.violet;
const ORG = '#ff8a3d';
const INK = C.ink;
const GRN = C.primary;
const RED = C.red;
const PINK = '#ff6b9d';

// ---------- maths -> pixels (y up) ----------
type View = { k: number; ox: number; oy: number };
const FULL: View = { k: 180, ox: 420, oy: 480 };
const TILE: View = { k: 480, ox: 110, oy: 720 };
const PETAL: View = { k: 480, ox: 400, oy: 680 };
const VFULL: View = { k: 90, ox: 420, oy: 480 };
const VTILE: View = { k: 150, ox: 130, oy: 490 };
const lerpV = (a: View, b: View, p: number): View => ({ k: a.k + (b.k - a.k) * p, ox: a.ox + (b.ox - a.ox) * p, oy: a.oy + (b.oy - a.oy) * p });
const px = (v: View, p: Pt): Pt => [v.ox + v.k * p[0], v.oy - v.k * p[1]];
const ps = (p: Pt) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
const md = (k: number) => ((k % 6) + 6) % 6;

type Geo = { O: Pt; C: Pt[]; Q: Pt[]; T: Pt[]; s: number };
const geo = (s: number): Geo => {
  const pol = (r: number, deg: number): Pt => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
  return { O: [0, 0], s, C: range(6).map((k) => pol(s, 60 * k)), Q: range(6).map((k) => pol(s * Math.sqrt(3), 60 * k + 30)), T: range(6).map((k) => pol(2 * s, 60 * k)) };
};
const G1 = geo(1);
const G2 = geo(2);

type Step = Pt | { c: Pt; to: Pt };
/** SVG path: straight steps, or a short arc about centre `c` to `to` (radius from the centre). */
const dPath = (v: View, start: Pt, steps: Step[], close = true) => {
  let cur = start;
  let s = `M ${ps(px(v, start))}`;
  for (const st of steps) {
    if (Array.isArray(st)) {
      s += ` L ${ps(px(v, st))}`;
      cur = st;
    } else {
      const r = Math.hypot(cur[0] - st.c[0], cur[1] - st.c[1]) * v.k;
      const a1 = Math.atan2(cur[1] - st.c[1], cur[0] - st.c[0]);
      let da = Math.atan2(st.to[1] - st.c[1], st.to[0] - st.c[0]) - a1;
      while (da > Math.PI) da -= 2 * Math.PI;
      while (da < -Math.PI) da += 2 * Math.PI;
      s += ` A ${r.toFixed(2)} ${r.toFixed(2)} 0 0 ${da > 0 ? 0 : 1} ${ps(px(v, st.to))}`;
      cur = st.to;
    }
  }
  return s + (close ? ' Z' : '');
};
const polyD = (v: View, pts: Pt[]) => `M ${pts.map((p) => ps(px(v, p))).join(' L ')} Z`;

// regions (each a flat path)
const petalD = (v: View, g: Geo, k: number) => dPath(v, g.O, [{ c: g.C[md(k - 1)], to: g.C[md(k)] }, { c: g.C[md(k + 1)], to: g.O }]);
const lensD = (v: View, g: Geo, k: number) => dPath(v, g.O, [{ c: g.C[md(k)], to: g.Q[md(k)] }, { c: g.C[md(k + 1)], to: g.O }]);
const goldD = (v: View, g: Geo, k: number) =>
  dPath(v, g.O, [{ c: g.C[md(k + 2)], to: g.C[md(k + 1)] }, { c: g.C[md(k)], to: g.Q[md(k)] }, { c: g.C[md(k + 1)], to: g.C[md(k)] }, { c: g.C[md(k - 1)], to: g.O }]);
const outerD = (v: View, g: Geo, k: number) =>
  dPath(v, g.C[md(k)], [{ c: g.C[md(k + 1)], to: g.Q[md(k)] }, { c: g.C[md(k)], to: g.Q[md(k - 1)] }, { c: g.C[md(k - 1)], to: g.C[md(k)] }]);
const rhomb = (g: Geo, k: number): Pt[] => [g.O, g.C[md(k)], g.Q[md(k)], g.C[md(k + 1)]];
const outRhomb = (g: Geo, k: number): Pt[] => [g.C[md(k)], g.Q[md(k)], g.T[md(k)], g.Q[md(k - 1)]];

/** Pie slice about maths point c, from maths angle a1 to a2 (degrees). */
const secD = (v: View, c: Pt, r: number, a1: number, a2: number) => {
  const P = px(v, c);
  const e = (a: number): Pt => [P[0] + r * v.k * Math.cos((a * Math.PI) / 180), P[1] - r * v.k * Math.sin((a * Math.PI) / 180)];
  return `M ${ps(P)} L ${ps(e(a1))} A ${r * v.k} ${r * v.k} 0 0 ${a2 > a1 ? 0 : 1} ${ps(e(a2))} Z`;
};

// ---------- tile swing: rhombus - dents + bumps, bumps rotate onto the dents ----------
type SwingSpec = { poly: Pt[]; dents: string[]; bumps: { d: string; piv: Pt; deg: number }[] };
const tileSpec = (v: View, g: Geo, k: number): SwingSpec => ({
  poly: rhomb(g, k),
  dents: [dPath(v, g.O, [{ c: g.C[md(k + 2)], to: g.C[md(k + 1)] }]), dPath(v, g.C[md(k)], [{ c: g.C[md(k - 1)], to: g.O }])],
  bumps: [
    { d: dPath(v, g.C[md(k + 1)], [{ c: g.C[md(k)], to: g.Q[md(k)] }]), piv: g.C[md(k + 1)], deg: 120 },
    { d: dPath(v, g.Q[md(k)], [{ c: g.C[md(k + 1)], to: g.C[md(k)] }]), piv: g.C[md(k)], deg: -120 },
  ],
});
const varSpec = (v: View, g: Geo): SwingSpec => ({
  poly: outRhomb(g, 0),
  dents: [dPath(v, g.Q[0], [{ c: g.C[1], to: g.C[0] }]), dPath(v, g.Q[5], [{ c: g.C[5], to: g.C[0] }])],
  bumps: [
    { d: dPath(v, g.Q[0], [{ c: g.C[0], to: g.T[0] }]), piv: g.Q[0], deg: 60 },
    { d: dPath(v, g.Q[5], [{ c: g.C[0], to: g.T[0] }]), piv: g.Q[5], deg: -60 },
  ],
});

const Swing: React.FC<{ v: View; spec: SwingSpec; p: number[]; fill?: string; bump?: string; dentFill?: string; dentO?: number; hatch?: number }> = ({
  v, spec, p, fill = GOLD, bump = GOLD, dentFill = C.bg, dentO = 1, hatch = 0,
}) => (
  <g>
    <path d={polyD(v, spec.poly)} fill={fill} stroke={fill} strokeWidth={1.5} strokeLinejoin="round" />
    {spec.dents.map((d, i) => (
      <g key={i}>
        {p[i] < 0.999 && <path d={d} fill={dentFill} opacity={dentO} />}
        {hatch > 0 && p[i] < 0.999 && <path d={d} fill="url(#hatch)" stroke={INK} strokeWidth={3} opacity={hatch} />}
      </g>
    ))}
    {spec.bumps.map((b, i) => {
      const pv = px(v, b.piv);
      const col = p[i] >= 0.999 ? fill : p[i] > 0.01 ? ORG : bump;
      return <path key={i} d={b.d} fill={col} stroke={col} strokeWidth={1.5} transform={`rotate(${b.deg * p[i]} ${pv[0]} ${pv[1]})`} />;
    })}
  </g>
);

// ---------- layers + circles ----------
const Layers: React.FC<{ v: View; g: Geo; base?: number; gold?: number[]; petal?: number[]; outer?: number; teal?: string }> = ({
  v, g, base = 1, gold = [0, 0, 0, 0, 0, 0], petal = [0, 0, 0, 0, 0, 0], outer, teal = TEAL,
}) => (
  <g>
    {range(6).map((k) => (
      <path key={`o${k}`} d={outerD(v, g, k)} fill={teal} stroke={teal} strokeWidth={2} opacity={outer ?? base} strokeLinejoin="round" />
    ))}
    {range(6).map((k) => (
      <g key={`g${k}`}>
        <path d={goldD(v, g, k)} fill={teal} stroke={teal} strokeWidth={2} opacity={base} strokeLinejoin="round" />
        {gold[k] > 0 && <path d={goldD(v, g, k)} fill={GOLD} stroke={GOLD} strokeWidth={2} opacity={gold[k]} strokeLinejoin="round" />}
      </g>
    ))}
    {range(6).map((k) => (
      <g key={`p${k}`}>
        <path d={petalD(v, g, k)} fill={teal} stroke={teal} strokeWidth={2} opacity={base} strokeLinejoin="round" />
        {petal[k] > 0 && <path d={petalD(v, g, k)} fill={PUR} stroke={PUR} strokeWidth={2} opacity={petal[k]} strokeLinejoin="round" />}
      </g>
    ))}
  </g>
);

type CS = { w: number; o: number; c?: string };
const NORM: CS = { w: 4, o: 0.85 };
const THICK: CS = { w: 9, o: 1 };
const FADED: CS = { w: 3, o: 0.22 };
const Circles: React.FC<{ v: View; g: Geo; st?: (k: number) => CS; fringe?: boolean }> = ({ v, g, st = () => NORM, fringe }) => (
  <g>
    {range(6).map((k) => {
      const c = px(v, g.C[k]);
      const s = st(k);
      return (
        <g key={k}>
          {fringe && <circle cx={c[0]} cy={c[1]} r={g.s * v.k + 6} fill="none" stroke="#8a5a2b" strokeWidth={9} strokeDasharray="3 8" opacity={0.8} />}
          <circle cx={c[0]} cy={c[1]} r={g.s * v.k} fill="none" stroke={s.c ?? INK} strokeWidth={s.w} opacity={s.o} />
        </g>
      );
    })}
  </g>
);

const Svg: React.FC<{ clip?: [number, number, number, number]; children: React.ReactNode }> = ({ clip, children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
    <defs>
      <pattern id="hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1={0} y1={0} x2={0} y2={14} stroke={INK} strokeWidth={4} />
      </pattern>
      {clip && (
        <clipPath id="panel">
          <rect x={clip[0]} y={clip[1]} width={clip[2]} height={clip[3]} />
        </clipPath>
      )}
    </defs>
    {clip ? <g clipPath="url(#panel)">{children}</g> : children}
  </svg>
);
const CLIP: [number, number, number, number] = [20, 130, 880, 720];

// ---------- small SVG helpers ----------
const Lb: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number }> = ({ x, y, text, color = INK, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );
const Ln: React.FC<{ v: View; a: Pt; b: Pt; color?: string; w?: number; p?: number; o?: number; dash?: string }> = ({ v, a, b, color = GRN, w = 6, p = 1, o = 1, dash }) => {
  if (p <= 0 || o <= 0) return null;
  const A = px(v, a);
  const B = px(v, b);
  return <line x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * p} y2={A[1] + (B[1] - A[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};
/** Label "1" beside the middle of a segment, pushed `d` px to the side (+ = left of a→b in maths). */
const SegLb: React.FC<{ v: View; a: Pt; b: Pt; text?: string; d?: number; o?: number; color?: string; size?: number; at?: number }> = ({ v, a, b, text = '1', d = 34, o = 1, color = INK, size = 52, at: fr = 0.5 }) => {
  const A = px(v, a);
  const B = px(v, b);
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const nx = (B[1] - A[1]) / L;
  const ny = -(B[0] - A[0]) / L;
  return <Lb x={A[0] + (B[0] - A[0]) * fr + nx * d} y={A[1] + (B[1] - A[1]) * fr + ny * d} text={text} o={o} color={color} size={size} />;
};
const Dot: React.FC<{ v: View; p: Pt; color?: string; o?: number; pulseAt?: number; r?: number }> = ({ v, p, color = INK, o = 1, pulseAt, r = 13 }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  const q = px(v, p);
  const pu = pulseAt === undefined ? 0 : Math.max(0, 1 - Math.abs(f - pulseAt - 8) / 14);
  return (
    <g opacity={o}>
      {pu > 0 && <circle cx={q[0]} cy={q[1]} r={r + 26 * pu} fill="none" stroke={color} strokeWidth={5} opacity={pu} />}
      <circle cx={q[0]} cy={q[1]} r={r} fill={color} />
    </g>
  );
};
const Pg: React.FC<{ v: View; pts: Pt[]; fill?: string; fo?: number; stroke?: string; w?: number; o?: number }> = ({ v, pts, fill, fo = 1, stroke, w = 5, o = 1 }) =>
  o <= 0 ? null : <path d={polyD(v, pts)} fill={fill ?? 'none'} fillOpacity={fill ? fo : 0} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" opacity={o} />;
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));

// ---------- HTML helpers ----------
const Rw: React.FC<{ x?: number; y: number; tex: string; start: number; out?: number; size?: number; color?: string; toY?: number; toAt?: number }> = ({
  x = 960, y, tex, start, out = 1e9, size = 52, color = INK, toY, toAt = 0,
}) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  const yy = toY === undefined ? y : y + (toY - y) * ease(f, toAt, 18);
  return (
    <div style={{ position: 'absolute', left: x, top: yy, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; text: string; color?: string; start: number; out?: number; size?: number }> = ({ x, y, text, color = PUR, start, out = 1e9, size = 44 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * o})`, opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '6px 24px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.18)' }}>
      {text}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; i: number; start: number; lit: number; size?: number; green?: boolean }> = ({ x, y, i, start, lit, size = 44, green }) => {
  const f = useCurrentFrame();
  const TEX = ['2\\pi-3\\sqrt3', '3\\sqrt3', '2\\pi', '6\\pi-6\\sqrt3', '2\\pi+3\\sqrt3'];
  const l = Math.max(lit, green ? 1 : 0);
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10), background: green ? '#d9f5e3' : C.card, border: `4px solid ${green ? C.green : l > 0 ? GRN : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
      <Tex tex={TEX[i]} size={size} color={green ? '#15803d' : INK} />
    </div>
  );
};
const CHIP_POS = (i: number, x0 = 960, y0 = 450, dx = 470, dy = 108): [number, number] => [x0 + (i % 2) * dx, y0 + Math.floor(i / 2) * dy];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr = 0) => at(scene, i, fr);
  const v: View = { k: 180, ox: 960, oy: 480 };
  const gp = range(6).map(() => ease(f, t(1, 0.4), 14));
  return (
    <AbsoluteFill style={{ background: 'repeating-linear-gradient(90deg,#dcb98c 0px,#dcb98c 158px,#c4a070 158px,#c4a070 162px)' }}>
      <Svg>
        <Layers v={v} g={G1} gold={gp} />
        <Circles v={v} g={G1} fringe st={() => ({ w: 3, o: 0.7, c: '#6b4a24' })} />
      </Svg>
      <Text x={1500} y={330} w={300} size={230} weight={900} color={GOLDINK} align="center" style={{ ...fadeUp(f, t(1, 0.45)), textShadow: '0 4px 0 #fff' }}>?</Text>
    </AbsoluteFill>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr = 0) => at(scene, i, fr);
  const v = FULL;
  const g = G1;
  const gp = range(6).map(() => 0.85 * pulse(f, t(2, 0.3), t(2, 0.95)));
  const lit = (i: number) => (f >= t(3 + Math.floor(i / 2), 0) ? 1 : 0);
  return (
    <>
      <Svg>
        <Layers v={v} g={g} base={0} gold={gp} />
        <Circles v={v} g={g} />
        <Ln v={v} a={g.C[0]} b={g.O} color={RED} w={7} p={ease(f, t(0, 0.55), 12)} />
        <Lb x={px(v, g.C[0])[0] - 90} y={px(v, g.C[0])[1] + 34} text="1" color={RED} o={ease(f, t(0, 0.65), 8)} />
        {range(6).map((k) => {
          const a = g.C[k];
          const b = g.C[md(k + 1)];
          return <Ln key={k} v={v} a={a} b={b} color={GRN} w={7} p={ease(f, t(0, 0.8) + k * 3, 14)} />;
        })}
        {range(6).map((k) => (
          <Dot key={k} v={v} p={g.C[k]} o={ease(f, t(0, 0.35) + k * 3, 8)} />
        ))}
        <SegLb v={v} a={g.C[0]} b={g.C[1]} d={-36} o={ease(f, t(1, 0.35), 8)} color={GRN} />
      </Svg>
      <div style={{ position: 'absolute', left: 960, top: 120, width: 930, fontSize: 44, fontWeight: 700, lineHeight: 1.3 }}>
        <span style={fadeUp(f, 4)}>Six circles of radius 1 have their centers at the six vertices of a regular hexagon with side length 1. What is the area of the region that lies inside </span>
        <Mark on={t(2, 0.35)}>exactly two</Mark> of the circles?
      </div>
      {range(5).map((i) => {
        const [x, y] = CHIP_POS(i);
        return <Chip key={i} x={x} y={y} i={i} start={t(3 + Math.floor(i / 2), 0)} lit={lit(i)} />;
      })}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr = 0) => at(scene, i, fr);
  const v = FULL;
  const g = G1;
  const gp = range(6).map(() => 0.55 + 0.45 * pulse(f, t(1, 0.05), t(1, 0.6)));
  const o1 = ease(f, t(1, 0.45), 10);
  const c1 = px(v, [1.7, 0.22]);
  const c3 = px(v, [0.25, 0.433]);
  const X: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
    <g opacity={o * 0.85} stroke={RED} strokeWidth={7} strokeLinecap="round">
      <line x1={x + 34} y1={y - 34} x2={x - 34} y2={y + 34} />
    </g>
  );
  return (
    <>
      <Svg>
        <Layers v={v} g={g} base={ease(f, 0, 10)} gold={gp} />
        <Circles v={v} g={g} />
        <g opacity={ease(f, t(0, 0.2), 14)}>
          <rect x={1000} y={170} width={520} height={250} rx={26} fill={TEAL} stroke={INK} strokeWidth={4} />
          <rect x={1280} y={260} width={520} height={250} rx={26} fill={TEAL} stroke={INK} strokeWidth={4} />
          <rect x={1280} y={260} width={240} height={160} fill={GOLD} stroke={INK} strokeWidth={4} />
        </g>
        <Lb x={c1[0]} y={c1[1]} text="1" color={INK} o={o1} size={80} />
        <X x={c1[0]} y={c1[1]} o={o1} />
        <path d={petalD(v, g, 1)} fill={PUR} opacity={o1} />
        <line x1={c3[0]} y1={c3[1]} x2={735} y2={232} stroke={PUR} strokeWidth={6} strokeLinecap="round" opacity={o1} />
        <circle cx={c3[0]} cy={c3[1]} r={10} fill={PUR} stroke="#fff" strokeWidth={3} opacity={o1} />
        <Lb x={780} y={205} text="3" color={PUR} o={o1} size={80} />
        <X x={780} y={205} o={o1} />
      </Svg>
      <Tag x={1400} y={560} text="2 deep" color={GOLDINK} start={t(0, 0.45)} size={52} />
      <Tag x={1400} y={690} text="Gold area = ?" color={GRN} start={t(1, 0.15)} size={56} />
    </>
  );
};

const ChipsRow: React.FC<{ y: number; size: number }> = ({ y, size }) => (
  <>
    {range(5).map((i) => {
      const pos: [number, number][] = [[960, 0], [1340, 0], [1590, 0], [960, 100], [1370, 100]];
      return <Chip key={i} x={pos[i][0]} y={y + pos[i][1]} i={i} start={0} lit={0} size={size} />;
    })}
  </>
);
const Try: React.FC<{ scene: Scene; v: View; g: Geo; circ?: boolean; label: string }> = ({ scene, v, g, circ = true, label }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Layers v={v} g={g} base={0} outer={0} gold={range(6).map(() => (circ ? 0.8 : 0))} />
        {circ ? <Circles v={v} g={g} /> : <Circles v={v} g={g} />}
      </Svg>
      <Text x={960} y={106} w={920} size={40} style={fadeUp(f, 0)}>{label}</Text>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.66)', transformOrigin: '1390px 405px' }}>
        <Countdown scene={scene} seconds={5} x={1390} y={405} tick={TICK} />
      </div>
      <ChipsRow y={640} size={44} />
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => <Try scene={scene} v={FULL} g={G1} label="Area inside exactly two circles = ?" />;

const Map: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr = 0) => at(scene, i, fr);
  const v = FULL;
  const g = G1;
  const tri = ease(f, t(0, 0.1), 40);
  const spokes = ease(f, t(1, 0.05), 20);
  const flash = (k: number) => pulse(f, t(1, 0.38 + 0.1 * k), t(1, 0.38 + 0.1 * k + 0.14));
  const p1 = ease(f, t(2, 0.55), 20);
  const pAll = ease(f, t(3, 0.7), 24) * (1 - ease(f, t(4, 0), 10));
  const petal = range(6).map((k) => {
    if (f < t(3, 0.7)) return k === 1 ? Math.max(p1, 0) * (f < t(4, 0) ? 1 : 0) : 0;
    const base = pAll;
    return k < 2 ? Math.max(base, ease(f, t(4, 0.4), 14)) : base;
  });
  // keep petal 1 purple from L2 on until the L4 reset
  if (f >= t(2, 0.55) && f < t(4, 0)) petal[1] = 1 * p1;
  const gp = range(6).map((k) => (k === 0 ? ease(f, t(5, 0.35), 16) : ease(f, t(6, 0.45 + 0.08 * (k - 1)), 10)));
  const nTiles = 1 + range(5).filter((k) => f >= t(6, 0.45 + 0.08 * k)).length;
  const cs = (k: number): CS => {
    const set = (a: number[]) => (a.includes(k) ? THICK : FADED);
    if (f < t(2, 0)) return NORM;
    if (f < t(3, 0.35)) return set([0, 2]);
    if (f < t(3, 0.7)) return set([0, 1, 2]);
    if (f < t(4, 0)) return NORM;
    if (f < t(6, 0)) return set([0, 1]);
    if (f < t(6, 0.4)) return set([0, 3]);
    return NORM;
  };
  const fl = (k: number): CS => {
    const b = cs(k);
    const x = f < t(2, 0) ? flash(k) : 0;
    return x > 0 ? { w: 4 + 7 * x, o: 1, c: GRN } : b;
  };
  const lensO = ease(f, t(4, 0.2), 16) * (1 - ease(f, t(6, 0), 10));
  return (
    <>
      <Svg>
        <Layers v={v} g={g} gold={gp} petal={petal} />
        {lensO > 0 && <path d={lensD(v, g, 0)} fill="none" stroke={INK} strokeWidth={7} opacity={lensO} strokeLinejoin="round" />}
        <Circles v={v} g={g} st={fl} />
        {range(6).map((k) => (
          <Pg key={k} v={v} pts={[g.O, g.C[k], g.C[md(k + 1)]]} fill={k % 2 ? GRN : '#fff'} fo={0.12} stroke={GRN} w={4} o={tri} />
        ))}
        {range(6).map((k) => (
          <g key={`s${k}`}>
            <Ln v={v} a={g.O} b={g.C[k]} color={f >= t(3, 0.05) && k === 1 && f < t(4, 0) ? PUR : GRN} w={f >= t(3, 0.05) && k === 1 && f < t(4, 0) ? 9 : 5} p={spokes} />
            <SegLb v={v} a={g.O} b={g.C[k]} o={ease(f, t(1, 0.2) + k * 2, 8) * (1 - ease(f, t(2, 0), 8))} d={30} at={0.72} />
          </g>
        ))}
        <SegLb v={v} a={g.O} b={g.C[1]} d={26} color={PUR} o={ease(f, t(3, 0.12), 8) * (1 - ease(f, t(3, 0.7), 8))} />
        {range(6).map((k) => (
          <Dot key={k} v={v} p={g.C[k]} o={ease(f, t(0, 0.6), 8)} r={9} />
        ))}
        <Dot v={v} p={g.O} color={RED} o={ease(f, t(1, 0.3), 8)} pulseAt={f >= t(6, 0) ? t(6, 0.15) : t(1, 0.3)} r={15} />
        <Dot v={v} p={g.C[1]} color={PUR} o={pulse(f, t(2, 0.3), t(2, 0.8))} pulseAt={t(2, 0.35)} r={13} />
        <Lb x={px(v, g.O)[0] + 4} y={px(v, g.O)[1] + 50} text="middle" color={RED} size={44} o={ease(f, t(1, 0.4), 8) * (1 - ease(f, t(2, 0), 8)) + (f >= t(6, 0) ? ease(f, t(6, 0.1), 8) * (1 - ease(f, t(6, 0.8), 8)) : 0)} />
      </Svg>
      <Tag x={px(v, [0.25, 0.433])[0] + 150} y={px(v, [0.25, 0.433])[1] - 60} text="3 deep" color={PUR} start={t(3, 0.45)} out={t(4, 0)} />
      <Tag x={px(v, [1.5, 0.55])[0] + 110} y={px(v, [1.5, 0.55])[1] + 10} text="2 deep" color={GOLDINK} start={t(5, 0.5)} out={t(6, 0.4)} />
      {f >= t(6, 0.45) && (
        <Text x={1180} y={230} w={400} size={150} weight={900} color={GOLDINK} align="center" style={fadeUp(f, t(6, 0.45))}>{nTiles}</Text>
      )}
      <Rw x={1000} y={430} tex="6\text{ pairs}\to 6\text{ tiles}" start={t(6, 0.85)} size={64} color={INK} />
    </>
  );
};

const Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr = 0) => at(scene, i, fr);
  const e0 = ease(f, 0, 36);
  const v = lerpV(FULL, TILE, e0);
  const g = G1;
  const pU = ease(f, t(4, 0.15), 28);
  const pL = ease(f, t(4, 0.45), 28);
  const spec = tileSpec(v, g, 0);
  const side = (a: Pt, b: Pt, i: number) => <Ln key={i} v={v} a={a} b={b} color={GRN} w={7} p={ease(f, t(1, 0.1 + 0.15 * i), 14)} />;
  const [O, C0, Q0, C1] = [g.O, g.C[0], g.Q[0], g.C[1]];
  const L3o = ease(f, t(3, 0.1), 14) * (1 - ease(f, t(4, 0), 10));
  const bumpC = f >= t(2, 0.1) ? ORG : GOLD;
  // local bump / dent shape, chord horizontal 300 px
  const shape = 'M -150 0 A 300 300 0 0 1 150 0 Z';
  const hex = (k: number, i: number): Pt => [1500 + 130 * Math.cos(((60 * k) * Math.PI) / 180), 600 - 130 * Math.sin((60 * k * Math.PI) / 180)].map((x, j) => (j === 0 ? x : x)) as Pt;
  void hex;
  const hv: View = { k: 130, ox: 1550, oy: 560 };
  const hp = range(6).map((k) => px(hv, G1.C[k]));
  return (
    <>
      <Svg clip={CLIP}>
        <Layers v={v} g={g} base={1 - e0} gold={[0, 0, 0, 0, 0, 0].map(() => 1 - e0)} petal={range(6).map(() => 0)} />
        <Swing v={v} spec={spec} p={[pU, pL]} bump={bumpC} dentO={ease(f, 0, 36)} hatch={ease(f, t(2, 0.3), 14)} />
        <Circles v={v} g={g} st={() => ({ w: 3, o: 0.28 })} />
        {side(O, C1, 0)}
        {side(C1, Q0, 1)}
        {side(Q0, C0, 2)}
        {side(C0, O, 3)}
        {[0, 1, 2, 3].map((i) => {
          const pairs: [Pt, Pt][] = [[O, C1], [C1, Q0], [Q0, C0], [C0, O]];
          const dd = [-34, -34, -34, -34][i];
          return <SegLb key={i} v={v} a={pairs[i][0]} b={pairs[i][1]} d={-dd} o={ease(f, t(1, 0.2 + 0.15 * i), 8)} color={GRN} />;
        })}
        {f >= t(5, 0) && <Ln v={v} a={C0} b={C1} color={RED} w={8} p={ease(f, t(5, 0.05), 18)} />}
        <SegLb v={v} a={C0} b={C1} d={30} o={ease(f, t(5, 0.35), 8)} color={RED} />
        <Pg v={v} pts={[O, C0, C1]} fill={PUR} fo={0.2} o={ease(f, t(6, 0.1), 14)} />
        <Pg v={v} pts={[C0, Q0, C1]} fill={GRN} fo={0.25} o={ease(f, t(6, 0.2), 14)} />
        <Dot v={v} p={O} color={RED} o={ease(f, t(0, 0.2), 6)} pulseAt={t(0, 0.25)} />
        <Dot v={v} p={C0} color={RED} o={ease(f, t(0, 0.45), 6)} pulseAt={t(0, 0.5)} />
        <Dot v={v} p={C1} color={RED} o={ease(f, t(0, 0.45), 6)} pulseAt={t(0, 0.5)} />
        <Dot v={v} p={Q0} color={RED} o={ease(f, t(0, 0.7), 6)} pulseAt={t(0, 0.75)} />
        <Lb x={470} y={512} text="rhombus" color={INK} size={60} o={ease(f, t(1, 0.75), 10) * (1 - ease(f, t(2, 0), 8))} />
        {/* bump / dent labels */}
        <Lb x={590} y={185} text="bump" color={ORG} o={ease(f, t(2, 0.3), 8) * (1 - ease(f, t(4, 0.1), 8))} size={50} />
        <Lb x={830} y={590} text="bump" color={ORG} o={ease(f, t(2, 0.35), 8) * (1 - ease(f, t(4, 0.1), 8))} size={50} />
        <Lb x={290} y={560} text="dent" color={INK} o={ease(f, t(2, 0.6), 8) * (1 - ease(f, t(4, 0.1), 8))} size={50} />
        <Lb x={380} y={662} text="dent" color={INK} o={ease(f, t(2, 0.65), 8) * (1 - ease(f, t(4, 0.1), 8))} size={50} />
      </Svg>
      <Svg>
        <g opacity={L3o}>
          <g transform="translate(1180 520)">
            <path d={shape} fill={ORG} stroke={ORG} strokeWidth={2} />
            <Lb x={0} y={48} text="side 1" size={48} />
            <Lb x={0} y={-80} text="arc: radius 1" size={46} color={ORG} />
          </g>
          <Lb x={1420} y={514} text="=" size={90} />
          <g transform="translate(1660 520)">
            <path d={shape} fill="url(#hatch)" stroke={INK} strokeWidth={3} />
            <Lb x={0} y={48} text="side 1" size={48} />
            <Lb x={0} y={-80} text="arc: radius 1" size={46} color={INK} />
          </g>
          <Lb x={1420} y={300} text="same shape" size={52} color={GRN} />
        </g>
        {/* hexagon inset (L5) */}
        <g opacity={ease(f, t(5, 0.4), 14)}>
          <path d={polyD(hv, G1.C)} fill="#fff" stroke={C.muted} strokeWidth={5} strokeLinejoin="round" />
          {range(6).map((k) => (k === 0 ? null : <line key={k} x1={hp[k][0]} y1={hp[k][1]} x2={hp[md(k + 1)][0]} y2={hp[md(k + 1)][1]} stroke={C.muted} strokeWidth={5} />))}
          <line x1={hp[0][0]} y1={hp[0][1]} x2={hp[1][0]} y2={hp[1][1]} stroke={RED} strokeWidth={11} strokeLinecap="round" />
          <Lb x={1550 + 130} y={560 - 80} text="1" color={RED} size={52} />
        </g>
      </Svg>
      <Tag x={1420} y={760} text="same area" color={GRN} start={t(4, 0.75)} size={52} />
      <Rw x={1030} y={170} tex="\text{2 equilateral triangles, side }1" start={t(6, 0.35)} size={50} />
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr = 0) => at(scene, i, fr);
  const e0 = ease(f, 0, 30);
  const v = lerpV(TILE, FULL, e0);
  const g = G1;
  const pk = (k: number) => (k === 0 ? 1 : ease(f, t(0, 0.08 + 0.07 * k), 22));
  const star: Pt[] = range(6).flatMap((k) => [g.C[k], g.Q[k]]);
  const starO = ease(f, t(0, 0.6), 20);
  // enlarged triangle at right
  const tv: View = { k: 360, ox: 1440, oy: 800 };
  const A: Pt = [0, 0];
  const B: Pt = [1, 0];
  const T: Pt = [0.5, Math.sqrt(3) / 2];
  const tri1 = ease(f, t(1, 0.1), 16) * (1 - 0);
  const hl = ease(f, t(1, 0.45), 16);
  const heightP = ease(f, t(1, 0.4), 16);
  return (
    <>
      <Svg clip={f < 40 ? CLIP : undefined}>
        {range(6).map((k) => (
          <Swing key={k} v={v} spec={tileSpec(v, g, k)} p={[pk(k), pk(k)]} bump={GOLD} dentO={1 - e0 + 0} />
        ))}
        <Circles v={v} g={g} st={() => ({ w: 3, o: 0.28 })} />
        {range(6).map((k) => (
          <g key={k}>
            <Ln v={v} a={g.O} b={g.C[k]} color={GRN} w={4} o={ease(f, t(0, 0.55), 12)} />
            <Ln v={v} a={g.C[k]} b={g.C[md(k + 1)]} color={GRN} w={4} o={ease(f, t(0, 0.55), 12)} />
          </g>
        ))}
        {starO > 0 && <path d={polyD(v, star)} fill="none" stroke={GRN} strokeWidth={8} opacity={starO} strokeLinejoin="round" />}
        <Pg v={v} pts={[g.O, g.C[0], g.C[1]]} fill={PUR} fo={0.35} o={pulse(f, t(1, 0.0), t(1, 0.35))} />
        {/* big triangle */}
        <g opacity={tri1}>
          <Pg v={tv} pts={[A, B, T]} fill={GOLD} fo={0.55} stroke={GRN} w={7} />
          <Ln v={tv} a={T} b={[0.5, 0]} color={INK} w={6} p={heightP} dash="14 10" />
          <path d={`M ${ps(px(tv, [0.5, 0]))} l 0 -26 l 26 0 l 0 26 Z`} fill="none" stroke={INK} strokeWidth={4} opacity={ease(f, t(1, 0.6), 10)} transform="translate(-0 0)" />
          <Lb x={px(tv, [0.25, 0])[0]} y={px(tv, [0.25, 0])[1] - 40} text="1/2" size={50} color={INK} o={ease(f, t(1, 0.55), 10)} />
          <Lb x={px(tv, [0.12, 0.2])[0] - 40} y={px(tv, [0.12, 0.2])[1]} text="1" size={52} color={GRN} o={ease(f, t(1, 0.8), 10)} />
          <Lb x={px(tv, [0.5, 0.45])[0] + 70} y={px(tv, [0.5, 0.45])[1]} text="√3/2" size={50} color={RED} o={ease(f, t(2, 0.6), 10)} />
        </g>
      </Svg>
      <Rw y={150} tex="6\times2=12" start={t(0, 0.75)} out={t(1, 0.8)} size={64} color={GOLDINK} />
      <Rw y={150} tex="1^2-\left(\tfrac12\right)^2=\dfrac34" start={t(2, 0.15)} out={t(3, 0)} size={52} />
      <Rw y={310} tex="\text{height}=\dfrac{\sqrt3}{2}" start={t(2, 0.55)} size={52} toY={150} toAt={t(3, 0) + 6} />
      <Rw y={310} tex="\tfrac12\times1\times\dfrac{\sqrt3}{2}=\dfrac{\sqrt3}{4}" start={t(3, 0.3)} size={52} />
      <Rw y={470} tex="12\times\dfrac{\sqrt3}{4}=3\sqrt3" start={t(4, 0.3)} size={56} color={C.green} />
      <Chip x={980} y={650} i={1} start={t(4, 0.7)} lit={0} green />
      <Answer x={1730} y={300} value="B" start={t(4, 0.85)} chime={CHIME} />
    </>
  );
};
// hide the "6 x 2 = 12" row once the next rows arrive
const CountScene: SceneComponent = (p) => <Count {...p} />;

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr = 0) => at(scene, i, fr);
  const g = G1;
  const e0 = ease(f, 0, 30);
  const eP = ease(f, t(4, 0), 30) * (1 - ease(f, t(6, 0), 30));
  const eF = ease(f, t(8, 0.0), 40);
  let v = lerpV(FULL, TILE, e0);
  v = lerpV(v, PETAL, eP);
  v = lerpV(v, FULL, eF);
  const petalSec = f >= t(4, 0) && f < t(6, 0) ? 1 : 0;
  const lensOn = ease(f, 0, 14);
  const petals = range(6).map((k) => (k < 2 ? ease(f, 6, 14) : 0));
  const inPet = petalSec > 0 ? 1 : 0;
  void inPet;
  const sA = ease(f, t(1, 0.05), 40); // slice from C0 grows
  const sB = ease(f, t(1, 0.5), 40);
  const sliceOut = ease(f, t(4, 0), 10);
  const ang = ease(f, t(2, 0.15), 20);
  const gold = range(6).map((k) => (k === 0 ? 1 - eF * 0 : eF)).map((x, k) => (f >= t(3, 0) && k === 0 ? 1 : x));
  const pet4 = ease(f, t(4, 0.65), 14);
  const rh = ease(f, t(3, 0.1), 12);
  const ph = ease(f, t(4, 0), 12) * (1 - ease(f, t(6, 0), 12));
  return (
    <>
      <Svg clip={CLIP}>
        <Layers v={v} g={g} base={0} outer={0} gold={(f < t(8, 0) ? [1, 0, 0, 0, 0, 0] : gold).map((x, k) => (k === 0 ? x * (1 - ph) : x))} petal={range(6).map((k) => (k === 1 ? Math.max(pet4 * ph, petals[1] * (1 - ph)) * (1 - eF) : petals[k] * (1 - ph) * (1 - eF)))} />
        {f < t(4, 0) && (
          <>
            <path d={lensD(v, g, 0)} fill="none" stroke={INK} strokeWidth={7} opacity={lensOn} strokeLinejoin="round" />
            {/* slice about C0 from tip O to tip Q0 (through C1), slice about C1 from O to Q0 (through C0) */}
            <path d={secD(v, g.C[0], 1, 180, 180 - 120 * sA)} fill={C.blue} fillOpacity={0.3} stroke={C.blue} strokeWidth={5} />
            <path d={secD(v, g.C[1], 1, 240, 240 + 120 * sB)} fill={PINK} fillOpacity={0.3} stroke={PINK} strokeWidth={5} />
          </>
        )}
        {f < t(4, 0) && ang > 0 && (
          <>
            <path d={secD(v, g.C[0], 0.28, 180, 120)} fill={C.blue} fillOpacity={0.5} opacity={ang} />
            <path d={secD(v, g.C[0], 0.28, 120, 60)} fill={PINK} fillOpacity={0.5} opacity={ang} />
            <Lb x={px(v, g.C[0])[0] - 150} y={px(v, g.C[0])[1] - 60} text="60°" size={50} color={C.blue} o={ang} />
            <Lb x={px(v, g.C[0])[0] - 40} y={px(v, g.C[0])[1] - 165} text="60°" size={50} color={PINK} o={ang} />
          </>
        )}
        {rh > 0 && f < t(4, 0) && <Pg v={v} pts={rhomb(g, 0)} fill={GRN} fo={0.25} stroke={GRN} w={6} o={pulse(f, t(3, 0.1), t(3, 0.45))} />}
        {/* petal view: rhombus O C0 C1 C2, two 60-degree slices */}
        {f >= t(4, 0) && f < t(6, 0.3) && (
          <g opacity={sliceOut * (1 - ease(f, t(6, 0), 20))}>
            <Pg v={v} pts={[g.O, g.C[0], g.C[1], g.C[2]]} fill="#fff" fo={0.6} stroke={GRN} w={6} />
            <path d={secD(v, g.C[0], 1, 120, 120 + 60 * ease(f, t(4, 0.2), 24))} fill={C.blue} fillOpacity={0.35} stroke={C.blue} strokeWidth={5} />
            <path d={secD(v, g.C[2], 1, 360, 360 - 60 * ease(f, t(4, 0.4), 24))} fill={PINK} fillOpacity={0.35} stroke={PINK} strokeWidth={5} />
            <path d={petalD(v, g, 1)} fill={PUR} fillOpacity={pet4} />
            <Lb x={px(v, g.C[0])[0] - 150} y={px(v, g.C[0])[1] - 30} text="60°" size={50} color={C.blue} o={ease(f, t(5, 0.1), 10)} />
            <Lb x={px(v, g.C[2])[0] + 100} y={px(v, g.C[2])[1] + 20} text="60°" size={50} color={PINK} o={ease(f, t(5, 0.1), 10)} />
          </g>
        )}
        <Circles v={v} g={g} st={() => ({ w: 3, o: 0.22 })} />
        <Dot v={v} p={g.C[0]} color={C.blue} o={f < t(4, 0) ? sA : 0} r={11} />
        <Dot v={v} p={g.C[1]} color={PINK} o={f < t(4, 0) ? sB : 0} r={11} />
      </Svg>
      <Rw y={130} tex="\text{gold tile}=\text{lens}-2\,\text{petals}" start={4} size={52} />
      <Rw y={215} tex="60^\circ+60^\circ=120^\circ" start={t(2, 0.2)} out={t(3, 0)} size={52} />
      <Rw y={300} tex="\dfrac{120^\circ}{360^\circ}=\dfrac13" start={t(2, 0.5)} out={t(3, 0)} size={52} />
      <Rw y={460} tex="\pi\times1^2\div3=\dfrac{\pi}{3}" start={t(2, 0.75)} out={t(4, 0)} size={52} toY={215} toAt={t(3, 0)} />
      <Rw y={370} tex="\text{rhombus}=2\times\dfrac{\sqrt3}{4}=\dfrac{\sqrt3}{2}" start={t(3, 0.2)} out={t(4, 0)} size={52} />
      <Rw y={525} tex="\text{lens}=\dfrac{\pi}{3}+\dfrac{\pi}{3}-\dfrac{\sqrt3}{2}" start={t(3, 0.5)} out={t(4, 0)} size={52} />
      <Rw y={680} tex="=\dfrac{2\pi}{3}-\dfrac{\sqrt3}{2}" start={t(3, 0.75)} out={t(4, 0)} size={52} color={PUR} />
      <Rw y={215} tex="\text{lens}=\dfrac{2\pi}{3}-\dfrac{\sqrt3}{2}" start={t(4, 0) + 8} out={t(7, 0.45)} size={52} color={PUR} />
      <Rw y={373} tex="\dfrac{60^\circ}{360^\circ}=\dfrac16\to\dfrac{\pi}{6}\text{ each}" start={t(5, 0.2)} out={t(6, 0)} size={52} />
      <Rw y={535} tex="\dfrac{\pi}{6}+\dfrac{\pi}{6}=\dfrac{\pi}{3}" start={t(5, 0.5)} out={t(6, 0)} size={52} />
      <Rw y={680} tex="\text{petal}=\dfrac{\pi}{3}-\dfrac{\sqrt3}{2}" start={t(5, 0.75)} out={t(6, 0.5)} size={52} color={PUR} toY={370} toAt={t(6, 0)} />
      <Rw y={525} tex="2\text{ petals}=\dfrac{2\pi}{3}-\sqrt3" start={t(6, 0.25)} out={t(7, 0.45)} size={52} color={PUR} toY={370} toAt={t(6, 0.5) + 6} />
      <Rw y={550} tex="\left(\cancel{\dfrac{2\pi}{3}}-\dfrac{\sqrt3}{2}\right)-\left(\cancel{\dfrac{2\pi}{3}}-\sqrt3\right)" start={t(6, 0.6)} out={t(7, 0.45)} size={48} />
      <Rw y={230} tex="\sqrt3-\dfrac{\sqrt3}{2}=\dfrac{\sqrt3}{2}" start={t(7, 0.45) + 8} size={52} />
      <Rw y={390} tex="\boxed{\text{gold tile}=\dfrac{\sqrt3}{2}}" start={t(7, 0.75)} size={56} color={GOLDINK} />
      <Rw y={605} tex="6\times\dfrac{\sqrt3}{2}=3\sqrt3\ \checkmark\ \text{B}" start={t(8, 0.35)} size={60} color={C.green} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr = 0) => at(scene, i, fr);
  const v = FULL;
  const g = G1;
  const cur = [0, 1, 2, 3].filter((i) => f >= t(i, 0)).pop() ?? 0;
  const one = range(6).map(() => 0);
  const pet = range(6).map(() => (cur === 0 || cur === 1 || cur === 2 || cur === 3 ? 1 : 0));
  const gold = range(6).map(() => (cur === 1 ? 1 : 0));
  const base = cur === 3 ? 1 : 0.35;
  void one;
  const blink = (a: number, b: number) => pulse(f, t(2, a), t(2, b));
  const cs = (k: number): CS => {
    if (cur === 2 && f >= t(2, 0.68) && f < t(2, 0.95)) return k === 0 || k === 2 ? THICK : FADED;
    return NORM;
  };
  const lens1 = blink(0.45, 0.66);
  const lens0 = blink(0.25, 0.45);
  const cards: { l: string; rows: [string, number][]; tag: string }[] = [
    { l: 'A', tag: '3 deep', rows: [['6\\times\\left(\\dfrac{\\pi}{3}-\\dfrac{\\sqrt3}{2}\\right)=2\\pi-3\\sqrt3', 0.3]] },
    { l: 'C', tag: '2 or more', rows: [['3\\sqrt3+\\left(2\\pi-3\\sqrt3\\right)=2\\pi', 0.3]] },
    { l: 'D', tag: 'counted 3×', rows: [['6\\text{ lenses}+6\\text{ petals}=6\\pi-6\\sqrt3', 0.2]] },
    { l: 'E', tag: '1 + 2 + 3 deep', rows: [['1\\text{ deep}+2\\text{ deep}+3\\text{ deep}', 0.2], ['=2\\pi+3\\sqrt3', 0.5]] },
  ];
  const card = cards[cur];
  const o = ease(f, t(cur, 0), 12);
  return (
    <>
      <Svg>
        <Layers v={v} g={g} base={base} gold={gold} petal={cur === 3 ? range(6).map(() => 0.0) : pet.map((x, k) => (cur === 2 && k !== 1 ? 0.35 : x))} outer={cur === 3 ? 1 : 0.35} teal={cur === 3 ? TEALD : TEAL} />
        {cur === 2 && f >= t(2, 0.2) && <path d={petalD(v, g, 1)} fill={PUR} opacity={0.5 + 0.5 * blink(0.2, 0.95)} />}
        {lens0 > 0 && <path d={lensD(v, g, 0)} fill="none" stroke={RED} strokeWidth={9} opacity={lens0} />}
        {lens1 > 0 && <path d={lensD(v, g, 1)} fill="none" stroke={RED} strokeWidth={9} opacity={lens1} />}
        <Circles v={v} g={g} st={cs} />
      </Svg>
      <div style={{ position: 'absolute', left: 940, top: 150, width: 940, opacity: o, transform: `translateY(${(1 - o) * 24}px)`, background: C.card, border: `6px solid ${RED}`, borderRadius: 28, padding: '24px 36px 30px', boxShadow: '0 10px 30px rgba(239,67,67,0.15)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 18 }}>
          <div style={{ background: RED, color: '#fff', borderRadius: 999, width: 76, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{card.l}</div>
          <div style={{ fontSize: 48, fontWeight: 900, color: RED }}>✗ {card.tag}</div>
        </div>
        {card.rows.map(([tex, fr], i) => (
          <div key={i} style={{ ...fadeUp(f, t(cur, fr), 12), marginTop: 10 }}>
            <Tex tex={tex} size={50} />
          </div>
        ))}
      </div>
      {cur === 2 &&
        ([['1 petal is in 3 pairs:', 0.2], ['1. neighbor pair (a lens)', 0.25], ['2. next neighbor pair (a lens)', 0.45], ['3. pair with a corner between', 0.68]] as [string, number][]).map(([s, fr], i) => (
          <Text key={i} x={960} y={450 + 88 * i} w={920} size={52} weight={900} color={i ? RED : PUR} style={fadeUp(f, t(2, fr))}>{s}</Text>
        ))}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr = 0) => at(scene, i, fr);
  return <VariantFig scene={scene} t={t} f={f} />;
};
const VariantFig: React.FC<{ scene: Scene; t: (i: number, fr?: number) => number; f: number }> = ({ t, f }) => {
  const v = VFULL;
  const g = G2;
  const outerP = ease(f, t(1, 0.55), 14);
  return (
    <>
      <Svg>
        <Layers v={v} g={g} base={0} outer={outerP} teal={TEALD} />
        <Circles v={v} g={g} />
        <Ln v={v} a={g.C[0]} b={g.O} color={RED} w={7} p={ease(f, t(0, 0.4), 12)} />
        <Lb x={px(v, g.C[0])[0] - 90} y={px(v, g.C[0])[1] + 34} text="2" color={RED} o={ease(f, t(0, 0.5), 8)} />
        {range(6).map((k) => (
          <Ln key={k} v={v} a={g.C[k]} b={g.C[md(k + 1)]} color={GRN} w={7} p={ease(f, t(0, 0.7) + 2 * k, 12)} />
        ))}
        <SegLb v={v} a={g.C[0]} b={g.C[1]} text="2" d={-36} o={ease(f, t(0, 0.85), 8)} color={GRN} />
        {range(6).map((k) => (
          <Dot key={k} v={v} p={g.C[k]} r={9} />
        ))}
      </Svg>
      <Text x={960} y={150} w={920} size={48} weight={800} style={fadeUp(f, t(0, 0.3))}>Radius 2 · hexagon side 2</Text>
      <Text x={960} y={260} w={920} size={52} weight={800} style={fadeUp(f, t(1, 0.3))}>Area inside <Mark on={t(1, 0.5)}>exactly ONE</Mark> circle = ?</Text>
    </>
  );
};
const PauseV: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = VFULL;
  const g = G2;
  return (
    <>
      <Svg>
        <Layers v={v} g={g} base={0} outer={1} teal={TEALD} />
        <Circles v={v} g={g} />
      </Svg>
      <Text x={960} y={106} w={920} size={40} style={fadeUp(f, 0)}>Radius 2 · exactly ONE circle: area = ?</Text>
      <Countdown scene={scene} seconds={5} x={1390} y={500} tick={TICK} />
    </>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr = 0) => at(scene, i, fr);
  const g = G2;
  const eT = ease(f, 0, 30);
  const eF = ease(f, t(4, 0), 36);
  const v = f < t(4, 0) ? lerpV(VFULL, VTILE, eT) : lerpV(VTILE, VFULL, eF);
  const spec = varSpec(v, g);
  const pU = ease(f, t(3, 0.25), 28);
  const pL = ease(f, t(3, 0.5), 28);
  const tri = (i: number) => ease(f, t(1, 0.1 + 0.2 * i), 14);
  const arcP = ease(f, t(0, 0.4), 40);
  const arcD = dPath(v, g.Q[5], [{ c: g.C[0], to: g.Q[0] }], false);
  const sixP = (k: number) => ease(f, t(4, 0.1 + 0.1 * k), 14);
  const L7 = ease(f, t(7, 0.05), 20);
  // L5 triangles (right panel)
  const bv: View = { k: 180, ox: 1000, oy: 800 };
  const A: Pt = [0, 0];
  const B: Pt = [2, 0];
  const T: Pt = [1, Math.sqrt(3)];
  const sv: View = { k: 180, ox: 1560, oy: 800 };
  // L7 figures
  const fa: View = { k: 130, ox: 440, oy: 470 };
  const fb: View = { k: 130, ox: 1060, oy: 470 };
  const g1 = G1;
  return (
    <>
      <Svg clip={f < t(4, 0.9) ? CLIP : undefined}>
        {f < t(7, 0) && (
          <g opacity={1 - L7}>
            {f >= t(4, 0) ? (
              range(6).map((k) => (
                <g key={k}>
                  <Pg v={v} pts={outRhomb(g, k)} fill={TEALD} fo={k === 0 ? 1 : sixP(k)} stroke={TEALD} w={2} />
                </g>
              ))
            ) : (
              <>
                <Swing v={v} spec={spec} p={[pU, pL]} fill={TEALD} bump={f >= t(3, 0.05) ? ORG : TEALD} hatch={ease(f, t(0, 0.5), 14)} dentO={1} />
                <path d={arcD} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - arcP} opacity={f < t(3, 0.05) ? 1 : 0.4} />
              </>
            )}
            <Circles v={v} g={g} st={() => ({ w: 3, o: 0.25 })} />
            {f < t(4, 0) && (
              <>
                <Pg v={v} pts={[g.O, g.C[0], g.C[1]]} fill={PUR} fo={0.25} stroke={PUR} w={4} o={ease(f, t(1, 0.1), 12) * (1 - ease(f, t(2, 0.0), 12) * 0.4)} />
                <Pg v={v} pts={[g.O, g.C[0], g.C[5]]} fill={C.blue} fo={0.25} stroke={C.blue} w={4} o={ease(f, t(1, 0.3), 12) * (1 - ease(f, t(2, 0.0), 12) * 0.4)} />
                <Pg v={v} pts={[g.C[0], g.C[1], g.Q[0]]} fill={C.muted} fo={0.2} stroke={C.muted} w={4} o={ease(f, t(1, 0.5), 12) * 0.8} />
                <Pg v={v} pts={[g.C[0], g.C[5], g.Q[5]]} fill={C.muted} fo={0.2} stroke={C.muted} w={4} o={ease(f, t(1, 0.7), 12) * 0.8} />
                <Ln v={v} a={g.C[0]} b={g.T[0]} color={RED} w={7} p={ease(f, t(2, 0.2), 16)} />
                <Pg v={v} pts={[g.C[0], g.Q[0], g.T[0]]} fill={GRN} fo={0.3} stroke={GRN} w={5} o={tri(0) * ease(f, t(2, 0.4), 14)} />
                <Pg v={v} pts={[g.C[0], g.T[0], g.Q[5]]} fill={GRN} fo={0.3} stroke={GRN} w={5} o={ease(f, t(2, 0.6), 14)} />
                <SegLb v={v} a={g.C[0]} b={g.T[0]} text="2" d={-34} o={ease(f, t(2, 0.5), 8)} color={RED} />
                <SegLb v={v} a={g.Q[0]} b={g.T[0]} text="2" d={-34} o={ease(f, t(2, 0.75), 8)} color={GRN} />
                <Lb x={px(v, g.C[0])[0] - 60} y={px(v, g.C[0])[1] - 36} text="60°" size={44} o={ease(f, t(1, 0.8), 8) * (1 - ease(f, t(2, 0), 8))} />
              </>
            )}
          </g>
        )}
        {f >= t(4, 0.5) && f < t(7, 0) && (
          <g>
            {range(6).map((k) => (
              <g key={k}>
                <Ln v={v} a={g.C[k]} b={g.T[k]} color={GRN} w={3} o={0.9 * sixP(5)} />
                <Ln v={v} a={g.C[k]} b={g.Q[k]} color={GRN} w={3} o={0.9 * sixP(5)} />
                <Ln v={v} a={g.Q[k]} b={g.T[k]} color={GRN} w={3} o={0.9 * sixP(5)} />
                <Ln v={v} a={g.Q[md(k - 1)]} b={g.T[k]} color={GRN} w={3} o={0.9 * sixP(5)} />
              </g>
            ))}
          </g>
        )}
      </Svg>
      {/* L5 triangles beside each other, L7 two figures */}
      <Svg>
        <g opacity={ease(f, t(5, 0.1), 14) * (1 - ease(f, t(6, 0), 10))}>
          <Pg v={bv} pts={[A, B, T]} fill={TEALD} fo={0.5} stroke={GRN} w={6} />
          <Ln v={bv} a={[1, 0]} b={[0.5, Math.sqrt(3) / 2]} color={GRN} w={5} />
          <Ln v={bv} a={[1, 0]} b={[1.5, Math.sqrt(3) / 2]} color={GRN} w={5} />
          <Ln v={bv} a={[0.5, Math.sqrt(3) / 2]} b={[1.5, Math.sqrt(3) / 2]} color={GRN} w={5} />
          <Pg v={bv} pts={[[1, 0], [1.5, Math.sqrt(3) / 2], [0.5, Math.sqrt(3) / 2]]} fill={GOLD} fo={0.8} stroke={GRN} w={5} o={ease(f, t(5, 0.45), 12)} />
          <Pg v={sv} pts={[[0, 0], [1, 0], [0.5, Math.sqrt(3) / 2]]} fill={GOLD} fo={0.8} stroke={GRN} w={6} />
          <Lb x={px(bv, [0.4, 0.9])[0] - 56} y={px(bv, [0.4, 0.9])[1]} text="2" size={56} color={RED} />
          <Lb x={px(sv, [0.15, 0.45])[0] - 40} y={px(sv, [0.15, 0.45])[1]} text="1" size={56} color={GRN} />
          <Lb x={1180} y={410} text="cut into 4 equal triangles" size={46} color={INK} o={ease(f, t(5, 0.5), 10)} />
        </g>
        <g opacity={L7}>
          {range(6).map((k) => (
            <g key={k}>
              <Pg v={fa} pts={rhomb(g1, k)} fill={GOLD} stroke={C.bg} w={3} />
              <Ln v={fa} a={g1.C[k]} b={g1.C[md(k + 1)]} color={C.bg} w={3} />
              <Pg v={fb} pts={outRhomb(g1, k)} fill={TEALD} stroke={C.bg} w={3} />
              <Ln v={fb} a={g1.C[k]} b={g1.T[k]} color={C.bg} w={3} />
            </g>
          ))}
          <Circles v={fa} g={g1} st={() => ({ w: 3, o: 0.35 })} />
          <Circles v={fb} g={g1} st={() => ({ w: 3, o: 0.35 })} />
          <Lb x={440} y={760} text="exactly two: 12 triangles" size={42} color={GOLDINK} />
          <Lb x={1060} y={760} text="exactly one: 12 triangles" size={42} color={GRN} />
        </g>
      </Svg>
      <Rw y={150} tex="4\times60^\circ=240^\circ" start={t(1, 0.8)} out={t(2, 0.2)} size={56} />
      <Rw y={150} tex="360^\circ-240^\circ=120^\circ" start={t(2, 0.15)} out={t(4, 0)} size={56} />
      <Rw y={150} tex="6\times2=12" start={t(4, 0.55)} out={t(5, 0)} size={64} color={GOLDINK} />
      <Rw y={190} tex="4\times\dfrac{\sqrt3}{4}=\sqrt3" start={t(5, 0.5)} out={t(6, 0)} size={60} />
      <Rw y={250} tex="12\times\sqrt3=12\sqrt3" start={t(6, 0.2)} out={t(7, 0)} size={60} color={C.green} />
      {f >= t(6, 0.45) && f < t(7, 0) && <VBadge start={t(6, 0.5)} />}
      <Text x={750} y={170} w={880} size={44} weight={800} color={C.muted} align="center" style={fadeUp(f, t(7, 0.3))}>first figure: radius 1</Text>
      <Rw x={1370} y={440} tex="3\sqrt3=3\sqrt3" start={t(7, 0.5)} size={72} color={C.green} />
    </>
  );
};
const VBadge: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
    <Sequence from={start} durationInFrames={60} layout="none">
      <Audio src={CHIME} volume={0.3} />
    </Sequence>
    <div style={{ position: 'absolute', left: 1420, top: 420, borderRadius: 999, background: C.green, color: '#fff', fontSize: 80, fontWeight: 900, padding: '12px 44px', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      12√3
    </div>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, fr = 0) => at(scene, i, fr);
  const v = FULL;
  const g = G1;
  const sw = ease(f, t(0, 0.7), 28);
  const gk = range(6).map(() => 1);
  const pet = range(6).map(() => 1);
  const cv: View = { k: 220, ox: 1000, oy: 640 };
  const rv: View = { k: 220, ox: 1500, oy: 640 };
  const c = ease(f, t(1, 0.1), 14);
  return (
    <>
      <Svg>
        {f < t(1, 0) ? (
          <>
            <Layers v={v} g={g} gold={gk.map((x, k) => (k === 0 ? 0 : x))} petal={pet} />
            <Swing v={v} spec={tileSpec(v, g, 0)} p={[sw, ease(f, t(0, 0.8), 28)]} dentFill={PUR} bump={GOLD} />
            <Circles v={v} g={g} />
          </>
        ) : (
          <>
            <Layers v={v} g={g} gold={gk} petal={pet} />
            <Circles v={v} g={g} />
          </>
        )}
        <g opacity={c}>
          <rect x={940} y={250} width={940} height={540} rx={30} fill={C.card} />
          <path d={goldD(cv, g, 0)} fill={GOLD} stroke={GOLD} strokeWidth={2} />
          <Pg v={rv} pts={rhomb(g, 0)} fill={GOLD} stroke={GOLD} w={2} />
          <Lb x={1410} y={560} text="=" size={110} />
          <Lb x={1165} y={720} text="curvy tile" size={44} color={GOLDINK} />
          <Lb x={1665} y={720} text="straight rhombus" size={44} color={GOLDINK} />
        </g>
      </Svg>
      <Tag x={860} y={500} text="1 deep" color={GRN} start={t(0, 0.1)} out={t(1, 0)} />
      <Tag x={860} y={400} text="2 deep" color={GOLDINK} start={t(0, 0.3)} out={t(1, 0)} />
      <Tag x={860} y={300} text="3 deep" color={PUR} start={t(0, 0.5)} out={t(1, 0)} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-map': Map,
  'sol1-swap': Swap,
  'sol1-count': CountScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: PauseV,
  'variant-sol': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): six solid gold tiles, thick circles, everything else pale. No numbers, no answer.
export const Thumb: React.FC = () => {
  const v: View = { k: 152, ox: 310, oy: 289 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Just the', <span key="g" style={{ color: GOLDINK }}>Gold!</span>]}>
      <svg viewBox="0 0 620 578" style={{ width: '100%', height: '100%' }}>
        <Layers v={v} g={G1} base={1} gold={range(6).map(() => 1)} teal="#e5f5f1" />
        <Circles v={v} g={G1} st={() => ({ w: 8, o: 1 })} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
