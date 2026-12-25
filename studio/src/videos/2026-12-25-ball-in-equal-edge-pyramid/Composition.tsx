import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-ball-in-equal-edge-pyramid';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const BALL = C.primary; // r and the ball
const VOL = C.violet; // volume
const SURF = '#f59e0b'; // surface area
const RED = C.red;
const OK = C.green;
const TINTS = ['#3c83f6', '#e056c7', '#f59e0b', '#14b8c4', '#7b61ff']; // four side pieces + floor piece

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const poly = (pts: Pt[]) => pts.map((p) => `${p[0]},${p[1]}`).join(' ');
const bump = (f: number, a: number, b: number, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));
const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
const cl01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- the 3D view (orthographic, turned 25 deg, seen from 20 deg above; same formula as the brief) ----------
type V3 = [number, number, number];
const C25 = Math.cos((25 * Math.PI) / 180);
const S25 = Math.sin((25 * Math.PI) / 180);
const C20 = Math.cos((20 * Math.PI) / 180);
const S20 = Math.sin((20 * Math.PI) / 180);

type View = {
  sp: (p: V3) => Pt; k: number; r: number;
  A: V3; B: V3; C: V3; D: V3; V: V3; O: V3;
  touch: V3[]; // touching points on the four side faces (faces AB, BC, CD, DA)
  nrm: V3[]; // outward normals of those faces
};

const makeView = (a: number, h: number, k: number, ox: number, oy: number): View => {
  const s = a / 2;
  const slant = Math.sqrt(h * h + s * s);
  const r = (a * h) / (a + 2 * slant);
  const sp = (p: V3): Pt => [ox + k * (p[0] * C25 - p[1] * S25), oy - k * (p[2] * C20 + (p[0] * S25 + p[1] * C25) * S20)];
  const A: V3 = [-s, -s, 0];
  const B: V3 = [s, -s, 0];
  const Cc: V3 = [s, s, 0];
  const D: V3 = [-s, s, 0];
  const V: V3 = [0, 0, h];
  const O: V3 = [0, 0, r];
  const ring = [A, B, Cc, D];
  const nrm = ring.map((P, i) => {
    const Q = ring[(i + 1) % 4];
    const u = [Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]];
    const w = [V[0] - P[0], V[1] - P[1], V[2] - P[2]];
    const n: V3 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const l = Math.hypot(n[0], n[1], n[2]);
    return [n[0] / l, n[1] / l, n[2] / l] as V3;
  });
  const touch = nrm.map((n) => [O[0] + r * n[0], O[1] + r * n[1], O[2] + r * n[2]] as V3);
  return { sp, k, r, A, B, C: Cc, D, V, O, touch, nrm };
};

const MAIN = makeView(2, Math.SQRT2, 230, 0, 0);

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; opacity?: number; bg?: boolean }> = ({ x, y, tex, size = 52, color = C.ink, opacity = 1, bg = true }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity, background: bg ? 'rgba(246,247,251,0.9)' : undefined, borderRadius: 14, padding: '2px 10px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 11, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3.5} opacity={o} />;

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; opacity?: number; dash?: string; t?: number }> = ({ a, b, color, width = 7, opacity = 1, dash, t = 1 }) =>
  opacity <= 0 || t <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], t)} y2={lerp(a[1], b[1], t)} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />
  );

const Pulse: React.FC<{ p: Pt; start: number; color: string; dur?: number }> = ({ p, start, color, dur = 36 }) => {
  const f = useCurrentFrame();
  const t = (f - start) / dur;
  if (t < 0 || t > 1) return null;
  return <circle cx={p[0]} cy={p[1]} r={14 + 40 * t} fill="none" stroke={color} strokeWidth={7} opacity={1 - t} />;
};

/** Right-angle mark at `v` between the directions toward `a` and `b`. */
const RightMark: React.FC<{ v: Pt; a: Pt; b: Pt; size?: number; color?: string; opacity?: number }> = ({ v, a, b, size = 26, color = C.ink, opacity = 1 }) => {
  const la = Math.hypot(a[0] - v[0], a[1] - v[1]) || 1;
  const lb = Math.hypot(b[0] - v[0], b[1] - v[1]) || 1;
  const p1: Pt = [v[0] + ((a[0] - v[0]) / la) * size, v[1] + ((a[1] - v[1]) / la) * size];
  const p3: Pt = [v[0] + ((b[0] - v[0]) / lb) * size, v[1] + ((b[1] - v[1]) / lb) * size];
  const p2: Pt = [p1[0] + p3[0] - v[0], p1[1] + p3[1] - v[1]];
  return opacity <= 0 ? null : <polyline points={poly([p1, p2, p3])} fill="none" stroke={color} strokeWidth={4.5} opacity={opacity} strokeLinejoin="round" />;
};

const Tick: React.FC<{ p: Pt; q: Pt; color?: string; opacity?: number; len?: number }> = ({ p, q, color = RED, opacity = 1, len = 15 }) => {
  const m = mid(p, q);
  const d: Pt = [q[0] - p[0], q[1] - p[1]];
  const l = Math.hypot(d[0], d[1]) || 1;
  const n: Pt = [-d[1] / l, d[0] / l];
  return opacity <= 0 ? null : <line x1={m[0] - n[0] * len} y1={m[1] - n[1] * len} x2={m[0] + n[0] * len} y2={m[1] + n[1] * len} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={opacity} />;
};

const Ball: React.FC<{ c: Pt; rad: number; id: string; o: number; glow?: number }> = ({ c, rad, id, o, glow = 0 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.85} />
          <stop offset="0.55" stopColor={BALL} stopOpacity={0.25} />
          <stop offset="1" stopColor={BALL} stopOpacity={0.42} />
        </radialGradient>
      </defs>
      {glow > 0 && <circle cx={c[0]} cy={c[1]} r={rad + 8} fill="none" stroke={BALL} strokeWidth={20} opacity={0.35 * glow} />}
      <circle cx={c[0]} cy={c[1]} r={rad} fill={`url(#${id})`} stroke={BALL} strokeWidth={6 + 3 * glow} />
      <circle cx={c[0]} cy={c[1]} r={6} fill={BALL} stroke="#fff" strokeWidth={2} />
    </g>
  );

type FigP = {
  v: View; id: string; o?: number; fill?: number; trace?: number; ball?: number; glow?: number; touch?: number; tpulse?: number; spokes?: number;
  ribbon?: number; flashBase?: number; flashSides?: number; ticks?: number; dv?: number; dvDot?: number; slice?: number; cl?: number; edgeLab?: number; rseg?: number;
  hiFace?: number; hiFaceI?: number; edgeW?: number; centerDot?: number;
};

const EDGES: [keyof View, keyof View, boolean][] = [['A', 'B', false], ['B', 'C', true], ['C', 'D', true], ['D', 'A', false], ['V', 'A', false], ['V', 'B', false], ['V', 'C', true], ['V', 'D', false]];

const Fig3D: React.FC<FigP> = ({
  v, id, o = 1, fill = 1, trace = 8, ball = 1, glow = 0, touch = 0, tpulse = 0, spokes = 0, ribbon = 0, flashBase = 0, flashSides = 0, ticks = 0, dv = 0, dvDot = 0, slice = 0, cl = 0, edgeLab = 0, rseg = 0, hiFace = 0, hiFaceI = 0, edgeW = 1, centerDot = 0,
}) => {
  if (o <= 0) return null;
  const { sp } = v;
  const A = sp(v.A), B = sp(v.B), Cc = sp(v.C), D = sp(v.D), V = sp(v.V), O = sp(v.O);
  const ring: V3[] = [v.A, v.B, v.C, v.D];
  const sides = ring.map((P, i) => [sp(P), sp(ring[(i + 1) % 4]), V] as Pt[]);
  const corners = [A, B, Cc, D, V];
  const mAD = sp([v.A[0], 0, 0]);
  const mBC = sp([v.B[0], 0, 0]);
  const base0 = sp([0, 0, 0]);
  const dash = '16 11';
  return (
    <g opacity={o}>
      <polygon points={poly([A, B, Cc, D])} fill="rgba(60,131,246,0.05)" opacity={fill} />
      {sides.map((s, i) => (
        <polygon key={i} points={poly(s)} fill="rgba(123,97,255,0.07)" opacity={fill} />
      ))}
      {flashBase > 0 && <polygon points={poly([A, B, Cc, D])} fill={BALL} opacity={0.38 * flashBase} />}
      {flashSides > 0 && sides.map((s, i) => <polygon key={i} points={poly(s)} fill={VOL} opacity={0.3 * flashSides} />)}
      {hiFace > 0 && <polygon points={poly(sides[hiFaceI])} fill={SURF} opacity={0.4 * hiFace} />}
      {slice > 0 && <polygon points={poly([V, mAD, mBC])} fill={VOL} fillOpacity={0.22} stroke={VOL} strokeWidth={5} opacity={slice} />}
      {EDGES.map(([p, q, hidden], i) => (
        <Seg key={i} a={sp(v[p] as V3)} b={sp(v[q] as V3)} color={C.ink} width={(hidden ? 5 : 7.5) * edgeW} dash={hidden ? dash : undefined} t={cl01(trace - i)} opacity={hidden ? 0.8 : 1} />
      ))}
      {ribbon > 0 && (
        <g opacity={ribbon}>
          {([['A', 'B'], ['D', 'A'], ['V', 'A'], ['V', 'B'], ['V', 'D']] as [keyof View, keyof View][]).map(([p, q], i) => (
            <Seg key={i} a={sp(v[p] as V3)} b={sp(v[q] as V3)} color="#f472b6" width={16} opacity={0.6} />
          ))}
          <ellipse cx={V[0] - 38} cy={V[1] - 16} rx={40} ry={20} transform={`rotate(-25 ${V[0] - 38} ${V[1] - 16})`} fill="#f472b6" opacity={0.85} />
          <ellipse cx={V[0] + 38} cy={V[1] - 16} rx={40} ry={20} transform={`rotate(25 ${V[0] + 38} ${V[1] - 16})`} fill="#f472b6" opacity={0.85} />
          <circle cx={V[0]} cy={V[1] - 8} r={13} fill="#ec4899" />
        </g>
      )}
      <Ball c={O} rad={v.r * v.k} id={id} o={ball} glow={glow} />
      {spokes > 0 && corners.map((p, i) => <Seg key={i} a={O} b={p} color={BALL} width={5} t={cl01(spokes - i)} />)}
      {cl > 0 && (
        <g opacity={cl}>
          <Seg a={V} b={mAD} color={VOL} width={8} />
          <Seg a={V} b={mBC} color={VOL} width={8} />
          <Dot p={sp(v.touch[3])} color={BALL} />
          <Dot p={sp(v.touch[1])} color={BALL} />
        </g>
      )}
      {touch > 0 && (
        <g opacity={touch}>
          {[base0, ...v.touch.map(sp)].map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={12 + 6 * tpulse} fill={BALL} stroke="#fff" strokeWidth={3.5} />
          ))}
          {tpulse > 0 && [base0, ...v.touch.map(sp)].map((p, i) => <circle key={`g${i}`} cx={p[0]} cy={p[1]} r={26 + 16 * tpulse} fill="none" stroke={BALL} strokeWidth={6} opacity={0.5 * tpulse} />)}
        </g>
      )}
      {ticks > 0 && (['A', 'B', 'C', 'D'] as const).map((n, i) => <Tick key={i} p={sp(v[n])} q={V} opacity={ticks} />)}
      {dv > 0 && <Seg a={V} b={base0} color={RED} width={6} dash="12 9" t={dv} />}
      {dvDot > 0 && <Dot p={base0} color={RED} r={12} o={dvDot} />}
      {centerDot > 0 && <Pulse p={base0} start={0} color={RED} />}
      {rseg > 0 && <Seg a={O} b={base0} color={BALL} width={8} t={rseg} />}
      {edgeLab > 0 && (
        <g opacity={edgeLab}>
          <text x={mid(A, B)[0] + 6} y={mid(A, B)[1] + 52} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={50} textAnchor="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>2</text>
          <text x={mid(V, D)[0] - 38} y={mid(V, D)[1] - 6} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={50} textAnchor="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={9}>2</text>
        </g>
      )}
    </g>
  );
};

/** The five small pyramids (apex at the ball's center), drifting apart by `sep` (0..1). */
const Pieces: React.FC<{ v: View; sep: number; o?: number; count?: number; rseg?: number; only?: number; drift?: number }> = ({ v, sep, o = 1, count = 0, rseg = 0, only, drift = 0.45 }) => {
  const { sp } = v;
  const ring: V3[] = [v.A, v.B, v.C, v.D];
  const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
  const out: React.ReactNode[] = [];
  const order = [4, 0, 1, 2, 3];
  order.forEach((idx) => {
    if (only !== undefined && only !== idx) return;
    const n: V3 = idx === 4 ? [0, 0, -1] : v.nrm[idx];
    const d: V3 = [n[0] * sep * drift, n[1] * sep * drift, n[2] * sep * drift];
    const face: V3[] = idx === 4 ? ring : [ring[idx], ring[(idx + 1) % 4], v.V];
    const O2 = sp(add(v.O, d));
    const fp = face.map((p) => sp(add(p, d)));
    const tint = TINTS[idx === 4 ? 4 : idx];
    const T = idx === 4 ? ([0, 0, 0] as V3) : v.touch[idx];
    const tp = sp(add(T, d));
    const fade = cl01(sep * 4);
    const bx = (O2[0] + fp.reduce((q, p) => q + p[0], 0) / fp.length) / 2, by = (O2[1] + fp.reduce((q, p) => q + p[1], 0) / fp.length) / 2;
    const mx = (O2[0] + tp[0]) / 2, my = (O2[1] + tp[1]) / 2;
    const dl = Math.hypot(mx - bx, my - by) || 1;
    const lx = mx + ((mx - bx) / dl) * 40, ly = my + ((my - by) / dl) * 40;
    out.push(
      <g key={idx}>
        <polygon points={poly(fp)} fill={tint} fillOpacity={0.3} stroke={tint} strokeWidth={4} strokeLinejoin="round" />
        {fp.map((p, i) => (
          <polygon key={i} points={poly([O2, p, fp[(i + 1) % fp.length]])} fill={tint} fillOpacity={0.14} stroke={tint} strokeWidth={3} strokeLinejoin="round" />
        ))}
        {rseg > 0 && <Seg a={O2} b={tp} color={BALL} width={7} t={rseg} opacity={fade} />}
        {rseg > 0 && <Dot p={tp} color={BALL} r={9} o={rseg * fade} />}
        {rseg > 0 && <foreignObject x={lx - 30} y={ly - 32} width={60} height={64} style={{ opacity: rseg * fade }}><div style={{ background: 'rgba(246,247,251,0.92)', borderRadius: 10, textAlign: 'center' }}><Tex tex="r" size={46} color={BALL} /></div></foreignObject>}
      </g>,
    );
  });
  const labels = order.map((idx, i) => {
    const n: V3 = idx === 4 ? [0, 0, -1] : v.nrm[idx];
    const d: V3 = [n[0] * sep * drift, n[1] * sep * drift, n[2] * sep * drift];
    const face: V3[] = idx === 4 ? ring : [ring[idx], ring[(idx + 1) % 4], v.V];
    const fp = face.map((p) => sp(add(p, d)));
    const O2 = sp(add(v.O, d));
    const gx = (O2[0] + fp.reduce((s, p) => s + p[0], 0) / fp.length) / 2;
    const gy = (O2[1] + fp.reduce((s, p) => s + p[1], 0) / fp.length) / 2;
    const on = cl01(count - i);
    return on <= 0 || only !== undefined ? null : (
      <g key={idx} opacity={on * cl01(sep * 4)}>
        <circle cx={gx} cy={gy} r={27} fill={C.card} stroke={TINTS[idx]} strokeWidth={5} />
        <text x={gx} y={gy} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={34} fill={C.ink}>{i + 1}</text>
      </g>
    );
  });
  return (
    <g opacity={o}>
      {out}
      {labels}
    </g>
  );
};

// ---------- the flat slice (cross-section through the top and two base-side midpoints) ----------
type Slice = { s: (x: number, y: number) => Pt; w: number; H: number; r: number; k: number; T: Pt; Tl: Pt; len: number; Tw: [number, number] };
const makeSlice = (w: number, H: number, k: number, ox: number, oy: number): Slice => {
  const L = Math.hypot(w, H);
  const r = (w * H) / (w + L);
  const s = (x: number, y: number): Pt => [ox + k * x, oy - k * y];
  const d: [number, number] = [-w / L, H / L];
  const tt = (0 - w) * d[0] + (r - 0) * d[1]; // dot(O - corner, d)
  const Tw: [number, number] = [w + d[0] * tt, d[1] * tt];
  return { s, w, H, r, k, T: s(Tw[0], Tw[1]), Tl: s(-Tw[0], Tw[1]), len: L, Tw };
};

// angle arc at `a` between rays a->b and a->c
const arcD = (a: Pt, b: Pt, c: Pt, R: number) => {
  const u = (q: Pt): Pt => { const l = Math.hypot(q[0] - a[0], q[1] - a[1]); return [(q[0] - a[0]) / l, (q[1] - a[1]) / l]; };
  const ub = u(b), uc = u(c);
  const sweep = ub[0] * uc[1] - ub[1] * uc[0] > 0 ? 1 : 0;
  return `M ${a[0] + R * ub[0]} ${a[1] + R * ub[1]} A ${R} ${R} 0 0 ${sweep} ${a[0] + R * uc[0]} ${a[1] + R * uc[1]}`;
};

const SliceFig: React.FC<{ S: Slice; o?: number; circle?: number; dots?: number; half?: number; glow?: number; stroke?: number }> = ({ S, o = 1, circle = 1, dots = 0, half = 0, stroke = 1 }) => {
  const BL = S.s(-S.w, 0), BR = S.s(S.w, 0), TP = S.s(0, S.H), M = S.s(0, 0), Oc = S.s(0, S.r);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <polygon points={poly([BL, BR, TP])} fill="rgba(123,97,255,0.07)" stroke={C.ink} strokeWidth={8 * stroke} strokeLinejoin="round" />
      {half > 0 && <polygon points={poly([M, BR, TP])} fill={VOL} opacity={0.2 * half} />}
      <circle cx={Oc[0]} cy={Oc[1]} r={S.r * S.k} fill={BALL} fillOpacity={0.22 * circle} stroke={BALL} strokeWidth={7} strokeOpacity={circle} />
      {dots > 0 && (
        <g opacity={dots}>
          <Dot p={M} color={BALL} />
          <Dot p={S.T} color={BALL} />
          <Dot p={S.Tl} color={BALL} />
        </g>
      )}
    </g>
  );
};

// ---------- other small shared pieces ----------
const PANEL = 1000;

const Eq: React.FC<{ y: number; start: number; tex: string; size?: number; color?: string; fadeAt?: number; x?: number; box?: string; o?: number }> = ({ y, start, tex, size = 52, color, fadeAt, x = PANEL, box, o = 1 }) => {
  const f = useCurrentFrame();
  const op = ease(f, start, 14) * (fadeAt === undefined ? 1 : 1 - ease(f, fadeAt, 12)) * o;
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - ease(f, start, 14)) * 22, opacity: op, whiteSpace: 'nowrap', ...(box && { border: `5px solid ${box}`, borderRadius: 22, padding: '4px 22px', marginLeft: -27 }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const ChimeAt: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CHOICES = ['\\dfrac{\\sqrt2}{4}', '\\dfrac{\\sqrt6-\\sqrt2}{2}', '\\dfrac{\\sqrt2}{2}', '\\dfrac{\\sqrt6}{3}', '1'];

const ChoiceRow: React.FC<{ x: number; y: number; w?: number; start: (i: number) => number; green?: number; size?: number; col?: boolean }> = ({ x, y, w = 900, start, green = 0, size = 50, col = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', flexDirection: col ? 'column' : 'row', alignItems: 'flex-start', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const g = i === 1 ? green : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: g > 0 ? OK : C.card, color: g > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: 40, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: g > 0 ? '#fff' : C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={g > 0 ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const makeCard = (): React.CSSProperties => ({ background: C.card, borderRadius: 30, padding: '28px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)' });

const Chip: React.FC<{ x: number; y: number; start: number; color: string; children: React.ReactNode; w?: number }> = ({ x, y, start, color, children, w = 840 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, ...makeCard(), border: `5px solid ${color}`, fontSize: 40, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, start) }}>
      {children}
    </div>
  );
};

/** Equilateral face (side 2) as a flat triangle on screen: base centre (cx, cy), `k` px per unit. */
const EquiFace: React.FC<{ cx: number; cy: number; k: number; o?: number; ticks?: number; labels?: number; fillC?: string; alt?: number; altLab?: number; half?: number; crossEdge?: number }> = ({ cx, cy, k, o = 1, ticks = 0, labels = 0, fillC = VOL, alt = 0, altLab = 0, half = 0, crossEdge = 0 }) => {
  const L: Pt = [cx - k, cy], R: Pt = [cx + k, cy], T: Pt = [cx, cy - k * Math.sqrt(3)];
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <polygon points={poly([L, R, T])} fill={fillC} fillOpacity={0.18} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
      {half > 0 && <polygon points={poly([[cx, cy], R, T])} fill={fillC} opacity={0.2 * half} />}
      {ticks > 0 && (
        <g opacity={ticks}>
          <Tick p={L} q={R} />
          <Tick p={R} q={T} />
          <Tick p={T} q={L} />
        </g>
      )}
      {alt > 0 && <Seg a={T} b={[cx, cy]} color={SURF} width={7} dash="12 9" t={alt} />}
      {alt > 0 && <RightMark v={[cx, cy]} a={[cx + 60, cy]} b={T} size={22} opacity={alt} />}
      {labels > 0 && (
        <g opacity={labels}>
          <text x={cx} y={cy + 56} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle">2</text>
          <text x={mid(R, T)[0] + 44} y={mid(R, T)[1] - 4} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle">2</text>
          <text x={mid(L, T)[0] - 44} y={mid(L, T)[1] - 4} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle">2</text>
        </g>
      )}
      {crossEdge > 0 && (
        <g opacity={crossEdge}>
          <line x1={mid(R, T)[0] - 28} y1={mid(R, T)[1] - 28} x2={mid(R, T)[0] + 76} y2={mid(R, T)[1] + 40} stroke={RED} strokeWidth={8} strokeLinecap="round" />
          <line x1={mid(R, T)[0] + 76} y1={mid(R, T)[1] - 28} x2={mid(R, T)[0] - 28} y2={mid(R, T)[1] + 40} stroke={RED} strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
      {altLab > 0 && <foreignObject x={cx - 106} y={cy - 0.34 * Math.sqrt(3) * k - 36} width={96} height={72} style={{ opacity: altLab }}><div style={{ textAlign: 'right', background: 'rgba(246,247,251,0.9)', borderRadius: 12 }}><Tex tex="\sqrt3" size={46} color={SURF} /></div></foreignObject>}
    </g>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 300, 620, 690);
  const O = v.sp(v.O);
  const q = pop(f, at(scene, 0, 0.55));
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gi" ribbon={1} edgeW={1.1} />
        {q > 0 && (
          <g transform={`translate(${O[0] + v.r * v.k + 60} ${O[1] - 20}) scale(${q})`}>
            <rect x={-48} y={-40} width={96} height={80} rx={40} fill={BALL} />
            <text x={0} y={2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill="#fff">?</text>
          </g>
        )}
      </Stage>
      <Text x={1130} y={380} w={720} size={112} weight={900} style={fadeUp(f, at(scene, 0, 0.5))}>
        How big is the <span style={{ color: BALL }}>ball</span>?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 230, 1380, 650);
  const fb = bump(f, at(scene, 0, 0.05), at(scene, 0, 0.5), 8);
  const fs = bump(f, at(scene, 0, 0.5), at(scene, 0, 0.95), 8);
  const trace = 8 * ease(f, at(scene, 1, 0.05), Math.round(scene.lines[1].frames * 0.8));
  const lab = ease(f, at(scene, 1, 0.55), 12);
  const touch = ease(f, at(scene, 2, 0.45), 12);
  const tp = bump(f, at(scene, 2, 0.45), at(scene, 2, 0.95), 10);
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gq" flashBase={fb} flashSides={fs} trace={trace} edgeLab={lab} touch={touch} tpulse={tp} glow={tp} />
      </Stage>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 960, ...makeCard(), fontSize: 42, fontWeight: 600, lineHeight: 1.42, ...fadeUp(f, 4) }}>
        A pyramid has a <Mark on={at(scene, 0, 0.1)}>square base and four triangular faces</Mark>, and <Mark on={at(scene, 1, 0.1)}>all eight of its edges have length 2</Mark>. A ball inside the pyramid{' '}
        <Mark on={at(scene, 2, 0.1)}>touches all five faces</Mark>. <Mark on={at(scene, 2, 0.6)}>What is the radius of the ball?</Mark>
      </div>
      <Pill x={1200} y={240} color={BALL} style={{ opacity: ease(f, at(scene, 2, 0.6), 12), fontSize: 46 }}>
        radius = ?
      </Pill>
      <ChoiceRow x={60} y={540} w={960} start={(i) => (i < 2 ? at(scene, 3, 0.15 + 0.5 * i) : at(scene, 4, 0.1 + 0.2 * (i - 2)))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 250, 480, 680);
  const lift = ease(f, at(scene, 0, 0.12), 36);
  const sides = v.sp(v.V);
  const face0 = [v.sp(v.A), v.sp(v.B), sides];
  const cen: Pt = [(face0[0][0] + face0[1][0] + face0[2][0]) / 3, (face0[0][1] + face0[1][1] + face0[2][1]) / 3];
  const fl = bump(f, at(scene, 1, 0.05), at(scene, 1, 0.3), 8);
  const fs = bump(f, at(scene, 1, 0.3), at(scene, 1, 0.65), 8);
  const rs = ease(f, at(scene, 1, 0.6), 18);
  const px = lerp(cen[0], 1420, lift);
  const py = lerp(cen[1] - 60, 640, lift);
  return (
    <>
      <Stage>
        <Fig3D v={v} id="ga" hiFace={bump(f, at(scene, 0, 0.0), at(scene, 0, 0.9), 10)} hiFaceI={0} flashBase={fl} flashSides={fs} rseg={rs} />
        <g opacity={lift}>
          <EquiFace cx={px} cy={py} k={lerp(60, 190, lift)} ticks={ease(f, at(scene, 0, 0.6), 12)} labels={ease(f, at(scene, 0, 0.5), 12)} />
        </g>
      </Stage>
      <TexAt x={mid(v.sp(v.O), v.sp([0, 0, 0]))[0] + 52} y={mid(v.sp(v.O), v.sp([0, 0, 0]))[1] + 4} tex="r" size={60} color={BALL} opacity={rs} />
      <Pill x={1180} y={130} color={BALL} style={{ opacity: ease(f, at(scene, 1, 0.5), 12), fontSize: 46 }}>
        <Tex tex="r=\,?" size={56} color="#fff" />
      </Pill>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const v = variant ? makeView(6, 4, 85, 520, 690) : makeView(2, Math.SQRT2, 240, 480, 680);
  return (
    <>
      <Stage>
        <Fig3D v={v} id={variant ? 'gp2' : 'gp1'} dv={variant ? 1 : 0} />
      </Stage>
      <Text x={1400} y={105} w={780} size={44} align="center" style={fadeUp(f, 6)}>
        {variant ? 'A ball touches all five faces.' : 'What is the radius of the ball?'}
      </Text>
      {variant ? (
        <div style={{ position: 'absolute', left: 1400 - 300, top: 195, width: 600, textAlign: 'center', opacity: ease(f, 8, 12) }}>
          <Tex tex="\text{base side}=6,\ \text{height}=4" size={44} />
          <div style={{ marginTop: 14 }}><Tex tex="r=\,?" size={64} color={BALL} /></div>
        </div>
      ) : (
        <ChoiceRow x={1010} y={185} w={880} start={(i) => 8 + i * 4} size={44} />
      )}
      <Countdown scene={scene} seconds={5} x={1400} y={625} tick={TICK} />
    </>
  );
};

const Sol1Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 220, 470, 650);
  const spokes = 5 * ease(f, at(scene, 0, 0.12), 120);
  const sep = ease(f, at(scene, 1, 0.08), 50) * (1 - ease(f, at(scene, 5, 0.05), 50));
  const count = 5 * ease(f, at(scene, 1, 0.4), 90);
  const showPieces = ease(f, at(scene, 1, 0.0), 8);
  const rsegAll = ease(f, at(scene, 3, 0.55), 24);
  const flatO = ease(f, at(scene, 2, 0.1), 14) * (1 - ease(f, at(scene, 5, 0.0), 12));
  // flat piece: face (side 2) lying on the page, apex r above the foot (1 up from the base side, out of root three)
  const FK = 300, SQ = 0.35, fcx = 1420, fcy = 790;
  const fb = (u: number, w: number): Pt => [fcx + FK * u, fcy - FK * SQ * w];
  const foot = fb(0, 1);
  const rr = MAIN.r * FK;
  const tip: Pt = [foot[0], foot[1] - rr];
  const fl = fb(-1, 0), fr = fb(1, 0), ft = fb(0, Math.sqrt(3));
  const chipRows = ['\\dfrac13\\,r\\cdot\\text{face}', '\\dfrac13\\,r\\cdot\\text{face}', '\\dfrac13\\,r\\cdot\\text{face}', '\\dfrac13\\,r\\cdot\\text{face}', '\\dfrac13\\,r\\cdot\\text{base}'];
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gs" spokes={spokes} fill={1 - showPieces} trace={8} ball={1 - showPieces * 0.85} edgeW={1 - 0.5 * showPieces} />
        <Pieces v={v} sep={sep} o={showPieces} count={count} rseg={rsegAll} />
        {flatO > 0 && (
          <g opacity={flatO}>
            <polygon points={poly([fl, fr, ft])} fill={TINTS[0]} fillOpacity={0.22} stroke={TINTS[0]} strokeWidth={6} strokeLinejoin="round" />
            <Seg a={tip} b={fl} color={C.ink} width={5} />
            <Seg a={tip} b={fr} color={C.ink} width={5} />
            <Seg a={tip} b={ft} color={C.ink} width={5} />
            <Seg a={tip} b={foot} color={BALL} width={8} t={ease(f, at(scene, 2, 0.5), 20)} />
            <Dot p={tip} color={BALL} r={10} />
            <Dot p={foot} color={BALL} r={10} o={ease(f, at(scene, 2, 0.6), 10)} />
            <RightMark v={foot} a={tip} b={fr} size={32} opacity={ease(f, at(scene, 3, 0.1), 10)} />
          </g>
        )}
      </Stage>
      <TexAt x={foot[0] + 44} y={(tip[1] + foot[1]) / 2} tex="r" size={58} color={BALL} opacity={flatO * ease(f, at(scene, 2, 0.6), 12)} />
      <Eq x={1100} y={250} start={at(scene, 3, 0.15)} tex="\text{height}=r" size={54} color={BALL} fadeAt={at(scene, 4, 0.0)} />
      <Eq y={110} start={at(scene, 4, 0.2)} tex="\text{pyramid}=\dfrac13\cdot\text{base area}\cdot\text{height}" size={46} box={VOL} />
      {chipRows.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: PANEL + (i % 2) * 440, top: 252 + Math.floor(i / 2) * 128, borderLeft: `14px solid ${TINTS[i === 4 ? 4 : i]}`, background: C.card, borderRadius: 14, padding: '2px 24px', opacity: ease(f, at(scene, 5, 0.18 + 0.1 * i), 10) * (1 - ease(f, at(scene, 5, 0.66), 12) * 0.35), whiteSpace: 'nowrap' }}>
          <Tex tex={t} size={44} />
        </div>
      ))}
      <Eq y={680} start={at(scene, 5, 0.68)} tex="\text{volume}=\dfrac13\cdot r\cdot\text{surface area}" size={54} color={VOL} box={VOL} />
    </>
  );
};

const Sol1Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 240, 480, 690);
  const dv = ease(f, at(scene, 0, 0.55), 40);
  const ticks = ease(f, at(scene, 1, 0.1), 12);
  const dot = ease(f, at(scene, 1, 0.55), 12);
  // top view
  const tc: Pt = [1180, 380];
  const th = 110;
  const sq = [[-th, -th], [th, -th], [th, th], [-th, th]].map(([x, y]) => [tc[0] + x, tc[1] + y] as Pt);
  const tvO = ease(f, at(scene, 2, 0.05), 14);
  const diag = ease(f, at(scene, 2, 0.15), 30);
  const half = ease(f, at(scene, 2, 0.6), 14);
  // height triangle
  const Cc: Pt = [1560, 520], Kc: Pt = [1840, 520], Vt: Pt = [1560, 240];
  const trO = ease(f, at(scene, 3, 0.05), 14);
  const hSq = ease(f, at(scene, 4, 0.5), 12);
  const base0 = v.sp([0, 0, 0]);
  const top = v.sp(v.V);
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gh" ball={0.5} dv={dv} dvDot={dot} ticks={ticks} centerDot={0} />
        <Pulse p={base0} start={at(scene, 1, 0.55)} color={RED} />
        <g opacity={tvO}>
          <polygon points={poly(sq)} fill={BALL} fillOpacity={0.1} stroke={C.ink} strokeWidth={6} />
          <Seg a={sq[0]} b={sq[2]} color={C.ink} width={5} dash="12 9" t={diag} />
          <Seg a={tc} b={sq[2]} color={BALL} width={10} t={half} />
          <Dot p={tc} color={RED} r={9} />
        </g>
        <g opacity={trO}>
          <polygon points={poly([Cc, Kc, Vt])} fill={VOL} fillOpacity={0.12} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <RightMark v={Cc} a={Kc} b={Vt} size={28} />
          <Seg a={Vt} b={Kc} color={RED} width={9} t={ease(f, at(scene, 3, 0.4), 16)} />
        </g>
      </Stage>
      <Pill x={1000} y={110} color={VOL} style={{ fontSize: 40, opacity: ease(f, at(scene, 0, 0.15), 12) }}>volume = ?</Pill>
      <Pill x={1330} y={110} color={SURF} style={{ fontSize: 40, opacity: ease(f, at(scene, 0, 0.3), 12) }}>surface = ?</Pill>
      <TexAt x={tc[0]} y={tc[1] - th - 40} tex="2" size={50} opacity={tvO} bg={false} />
      <TexAt x={tc[0] - 235} y={tc[1] - 20} tex="\text{diagonal}=2\sqrt2" size={42} opacity={tvO * ease(f, at(scene, 2, 0.3), 12)} />
      <TexAt x={tc[0] + 48} y={tc[1] + 42} tex="\sqrt2" size={52} color={BALL} opacity={half} />
      <TexAt x={Cc[0] + 140} y={Cc[1] + 52} tex="\sqrt2" size={54} color={BALL} opacity={trO * ease(f, at(scene, 3, 0.2), 12)} />
      <TexAt x={Vt[0] + 140} y={Vt[1] + 120} tex="2" size={54} color={RED} opacity={trO * ease(f, at(scene, 3, 0.4), 12)} />
      <TexAt x={Cc[0] - 40} y={(Cc[1] + Vt[1]) / 2} tex="h" size={58} color={VOL} opacity={trO * ease(f, at(scene, 3, 0.65), 12) * (1 - hSq)} />
      <TexAt x={Cc[0] - 56} y={(Cc[1] + Vt[1]) / 2} tex="\sqrt2" size={54} color={VOL} opacity={trO * hSq} />
      <TexAt x={top[0] + 78} y={(top[1] + base0[1]) / 2} tex="\sqrt2" size={54} color={RED} opacity={hSq} />
      <Eq y={540} start={at(scene, 4, 0.1)} tex="h^2=2^2-(\sqrt2)^2" size={52} />
      <Eq y={620} start={at(scene, 4, 0.4)} tex="=4-2=2" size={52} />
      <Eq y={700} start={at(scene, 4, 0.75)} tex="h=\sqrt2" size={54} box={VOL} />
    </>
  );
};

const Sol1Numbers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 220, 480, 650);
  const fb = ease(f, at(scene, 0, 0.1), 14) * (1 - ease(f, at(scene, 1, 0.0), 12));
  const figO = 1 - ease(f, at(scene, 1, 0.0), 12);
  // face triangle on the left
  const triO = ease(f, at(scene, 1, 0.1), 14) * (1 - ease(f, at(scene, 4, 0.0), 12));
  const baseC = v.sp([0, 0, 0]);
  // net
  const netO = ease(f, at(scene, 4, 0.05), 12);
  const unfold = ease(f, at(scene, 4, 0.1), 40);
  const NS = 170, nx = 440, ny = 560;
  const sqp: Pt[] = [[nx - NS / 2, ny - NS / 2], [nx + NS / 2, ny - NS / 2], [nx + NS / 2, ny + NS / 2], [nx - NS / 2, ny + NS / 2]];
  const TH = (NS * Math.sqrt(3)) / 2;
  const flaps: { b: [Pt, Pt]; apex: Pt }[] = [
    { b: [sqp[0], sqp[1]], apex: [nx, ny - NS / 2 - TH] },
    { b: [sqp[1], sqp[2]], apex: [nx + NS / 2 + TH, ny] },
    { b: [sqp[2], sqp[3]], apex: [nx, ny + NS / 2 + TH] },
    { b: [sqp[3], sqp[0]], apex: [nx - NS / 2 - TH, ny] },
  ];
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gn" o={figO} flashBase={fb} ball={0.5} />
        <g opacity={triO}>
          <EquiFace cx={440} cy={760} k={240} ticks={ease(f, at(scene, 1, 0.3), 10)} labels={0} alt={ease(f, at(scene, 1, 0.55), 20)} half={ease(f, at(scene, 3, 0.1), 14)} fillC={BALL} />
        </g>
        <g opacity={netO}>
          <polygon points={poly(sqp)} fill={SURF} fillOpacity={0.3} stroke={C.ink} strokeWidth={6} />
          {flaps.map((fl, i) => {
            const ap: Pt = [lerp(mid(fl.b[0], fl.b[1])[0], fl.apex[0], unfold), lerp(mid(fl.b[0], fl.b[1])[1], fl.apex[1], unfold)];
            return <polygon key={i} points={poly([fl.b[0], fl.b[1], ap])} fill={VOL} fillOpacity={0.2} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />;
          })}
        </g>
      </Stage>
      <TexAt x={baseC[0]} y={baseC[1] - 8} tex="4" size={72} color={BALL} opacity={fb} bg={false} />
      {/* face triangle labels */}
      <TexAt x={440 + 120} y={760 + 52} tex="1" size={54} color={BALL} opacity={triO * ease(f, at(scene, 1, 0.55), 10)} />
      <TexAt x={440 - 120} y={760 + 52} tex="1" size={54} opacity={triO * ease(f, at(scene, 1, 0.5), 10)} bg={false} />
      <TexAt x={440 + 170} y={760 - 230} tex="2" size={54} opacity={triO * ease(f, at(scene, 1, 0.3), 10)} />
      <TexAt x={440 - 50} y={760 - 200} tex="?" size={60} color={SURF} opacity={triO * ease(f, at(scene, 1, 0.8), 10) * (1 - ease(f, at(scene, 2, 0.35), 10))} />
      <TexAt x={440 - 60} y={760 - 200} tex="\sqrt3" size={58} color={SURF} opacity={triO * ease(f, at(scene, 2, 0.45), 12)} />
      <TexAt x={nx} y={ny} tex="4" size={60} color={SURF} opacity={netO} bg={false} />
      <TexAt x={nx} y={ny - NS / 2 - TH / 3} tex="\sqrt3" size={50} color={VOL} opacity={netO * unfold} bg={false} />
      <TexAt x={nx + NS / 2 + TH / 3} y={ny} tex="\sqrt3" size={50} color={VOL} opacity={netO * unfold} bg={false} />
      <TexAt x={nx} y={ny + NS / 2 + TH / 3} tex="\sqrt3" size={50} color={VOL} opacity={netO * unfold} bg={false} />
      <TexAt x={nx - NS / 2 - TH / 3} y={ny} tex="\sqrt3" size={50} color={VOL} opacity={netO * unfold} bg={false} />
      <Eq y={110} start={at(scene, 0, 0.15)} tex="2\cdot2=4" size={56} />
      <Eq y={215} start={at(scene, 0, 0.6)} tex="\text{volume}=\dfrac13\cdot4\cdot\sqrt2" size={54} color={VOL} box={VOL} />
      <Eq y={380} start={at(scene, 2, 0.1)} tex="\text{height}^2=2^2-1^2=4-1=3" size={48} />
      <Eq y={465} start={at(scene, 2, 0.6)} tex="\text{height}=\sqrt3" size={54} color={SURF} box={SURF} />
      <Eq y={590} start={at(scene, 3, 0.2)} tex="\dfrac12\cdot2\cdot\sqrt3=\sqrt3" size={54} />
      <Eq y={720} start={at(scene, 4, 0.5)} tex="\text{surface}=4+4\sqrt3" size={56} color={SURF} box={SURF} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = at(scene, 5, 0.95);
  const green = ease(f, done, 10);
  const out = ease(f, at(scene, 2, 0.0), 12);
  const cMove = ease(f, at(scene, 2, 0.0), 14);
  const swap = ease(f, at(scene, 1, 0.55), 10);
  return (
    <>
      <div style={{ opacity: 1 - out }}>
        <Eq x={110} y={135} start={at(scene, 0, 0.2)} tex="\dfrac13\cdot r\cdot(4+4\sqrt3)=\dfrac13\cdot4\sqrt2" size={54} />
        <Eq x={1000} y={150} start={at(scene, 1, 0.08)} tex="4+4\sqrt3=4(1+\sqrt3)" size={50} color={SURF} />
        <div style={{ opacity: 1 - swap }}>
          <Eq x={110} y={290} start={at(scene, 1, 0.3)} tex="\dfrac13\cdot r\cdot4(1+\sqrt3)=\dfrac13\cdot4\sqrt2" size={54} />
        </div>
        <div style={{ opacity: swap }}>
          <Eq x={110} y={290} start={at(scene, 1, 0.55)} tex="\cancel{\dfrac13}\cdot r\cdot\cancel{4}(1+\sqrt3)=\cancel{\dfrac13}\cdot\cancel{4}\sqrt2" size={54} />
        </div>
      </div>
      <div style={{ opacity: 1 - ease(f, at(scene, 3, 0.15), 10) }}>
        <Eq x={110} y={lerp(440, 125, cMove)} start={at(scene, 1, 0.72)} tex="r(1+\sqrt3)=\sqrt2" size={56} box={BALL} />
      </div>
      <Eq x={110} y={215} start={at(scene, 2, 0.1)} tex="r=\dfrac{\sqrt2}{1+\sqrt3}" size={50} />
      <Eq x={110} y={385} start={at(scene, 3, 0.25)} tex="=\dfrac{\sqrt2}{1+\sqrt3}\cdot\dfrac{\sqrt3-1}{\sqrt3-1}" size={50} />
      <Text x={110} y={562} w={170} size={36} weight={800} color={C.muted} style={{ opacity: ease(f, at(scene, 4, 0.05), 10) }}>bottom</Text>
      <Eq x={290} y={550} start={at(scene, 4, 0.1)} tex="(\sqrt3+1)(\sqrt3-1)=3-1=2" size={44} />
      <Text x={110} y={647} w={170} size={36} weight={800} color={C.muted} style={{ opacity: ease(f, at(scene, 4, 0.5), 10) }}>top</Text>
      <Eq x={290} y={635} start={at(scene, 4, 0.55)} tex="\sqrt2\cdot\sqrt3-\sqrt2=\sqrt6-\sqrt2" size={44} />
      <Eq x={290} y={705} start={at(scene, 5, 0.3)} tex="r=\dfrac{\sqrt6-\sqrt2}{2}" size={56} color={OK} box={OK} />
      <ChoiceRow x={1260} y={140} w={640} start={(i) => at(scene, 2, 0.4 + 0.08 * i)} size={48} green={green} />
      <Answer x={900} y={730} value="B" start={done} chime={CHIME} />
    </>
  );
};

const Sol2Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 250, 470, 690);
  const S = makeSlice(1, Math.SQRT2, 420, 480, 760);
  const sl = ease(f, at(scene, 0, 0.25), 24);
  const cl = ease(f, at(scene, 1, 0.15), 18);
  const x2 = ease(f, at(scene, 2, 0.0), 16);
  const L3 = ease(f, at(scene, 3, 0.1), 14);
  const half = ease(f, at(scene, 4, 0.1), 14);
  const BR = S.s(1, 0), TP = S.s(0, S.H);
  const slantMid = mid(BR, TP);
  return (
    <>
      <Stage>
        <Fig3D v={v} id="g2" o={1 - x2} slice={sl} cl={cl} />
        <g opacity={x2}>
          <SliceFig S={S} dots={ease(f, at(scene, 2, 0.35), 14)} half={half} />
          {L3 > 0 && <Seg a={BR} b={TP} color={SURF} width={11} opacity={L3 * (1 - ease(f, at(scene, 4, 0.0), 12) * 0.4)} />}
          <Seg a={S.s(0, 0)} b={S.s(1, 0)} color={VOL} width={10} t={half} />
          <Seg a={S.s(0, 0)} b={S.s(0, S.H)} color={VOL} width={10} t={half} />
        </g>
        <g opacity={L3 * (1 - ease(f, at(scene, 4, 0.0), 12))}>
          <EquiFace cx={1440} cy={720} k={190} labels={1} altLab={ease(f, at(scene, 3, 0.4), 12)} alt={ease(f, at(scene, 3, 0.3), 16)} crossEdge={ease(f, at(scene, 3, 0.6), 12)} fillC={SURF} />
        </g>
      </Stage>
      <TexAt x={slantMid[0] + 72} y={slantMid[1] - 40} tex="\sqrt3" size={58} color={SURF} opacity={L3} />
      <Text x={1440} y={250} w={600} size={42} weight={800} color={C.muted} align="center" style={{ opacity: L3 * (1 - ease(f, at(scene, 4, 0.0), 12)) }}>a side face</Text>
      <TexAt x={S.s(0.5, 0)[0]} y={S.s(0.5, 0)[1] + 50} tex="1" size={58} color={VOL} opacity={half} />
      <TexAt x={S.s(0, 0.5)[0] - 52} y={S.s(0, 0.5)[1] - 90} tex="\sqrt2" size={58} color={VOL} opacity={half} />
    </>
  );
};

const Sol2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = makeSlice(1, Math.SQRT2, 420, 480, 760);
  const [Tx, Ty] = S.Tw;
  const BR = S.s(1, 0), M = S.s(0, 0), TP = S.s(0, S.H), Oc = S.s(0, S.r), T = S.T;
  // fold: segment from BR of length 1 starting along BR->M and swinging to BR->T
  const ang0 = Math.PI; // pointing left (to M)
  const angT = Math.atan2(Ty, Tx - 1);
  const fold = ease(f, at(scene, 0, 0.35), 40);
  const ang = lerp(ang0, angT, fold);
  const fe = S.s(1 + Math.cos(ang), Math.sin(ang));
  const rem = ease(f, at(scene, 1, 0.1), 14);
  const tri = ease(f, at(scene, 2, 0.1), 16);
  const arc = ease(f, at(scene, 2, 0.5), 12);
  // pulling the small triangle out (flip, then move + rotate)
  const flip = ease(f, at(scene, 3, 0.05), 14);
  const mv = ease(f, at(scene, 3, 0.2), 40);
  const SK = 160;
  const sc = lerp(1, SK / S.k, mv);
  const sx = 1 - 2 * flip;
  const rho = -35.26 * mv;
  const TgtT: Pt = [1660, 145 + 0.732 * SK];
  const Tpos: Pt = [lerp(T[0], TgtT[0], mv), lerp(T[1], TgtT[1], mv)];
  // big triangle copy on the panel
  const bigA: Pt = [1130, 145];
  const bigM: Pt = [1130, 145 + Math.SQRT2 * SK];
  const bigC: Pt = [1130 + SK, bigM[1]];
  const panelO = ease(f, at(scene, 3, 0.15), 14) * (1 - ease(f, at(scene, 6, 0.0), 12));
  const answerAt = at(scene, 5, 0.95);
  const done = ease(f, answerAt, 10);
  const eqOut = ease(f, at(scene, 6, 0.0), 12);
  const smallPts: Pt[] = [TP, T, Oc];
  return (
    <>
      <div style={{ opacity: 1 - eqOut * 0 }}>
        <Stage>
          <SliceFig S={S} dots={1} />
          {/* fold */}
          <Seg a={BR} b={M} color={VOL} width={11} opacity={ease(f, at(scene, 0, 0.1), 10)} />
          <Seg a={BR} b={T} color={SURF} width={11} opacity={ease(f, at(scene, 0, 0.1), 10)} />
          <Seg a={BR} b={Oc} color={C.ink} width={5} dash="12 9" opacity={ease(f, at(scene, 0, 0.05), 10)} />
          {fold > 0 && fold < 1 && <Seg a={BR} b={fe} color={VOL} width={9} dash="10 8" />}
          <Seg a={T} b={TP} color={RED} width={11} opacity={rem} />
          {/* similar triangles */}
          {tri > 0 && (
            <g opacity={tri * (1 - panelO)}>
              <polygon points={poly([TP, T, Oc])} fill={BALL} fillOpacity={0.28} stroke={BALL} strokeWidth={5} />
              <polygon points={poly([TP, M, BR])} fill={VOL} fillOpacity={0.15} stroke={VOL} strokeWidth={5} />
              <RightMark v={T} a={TP} b={Oc} size={22} />
              <RightMark v={M} a={TP} b={BR} size={22} />
              <path d={arcD(TP, M, BR, 80)} fill="none" stroke={C.ink} strokeWidth={6} opacity={arc} />
            </g>
          )}
          {panelO > 0 && (
            <g opacity={panelO}>
              <polygon points={poly([bigA, bigM, bigC])} fill={VOL} fillOpacity={0.15} stroke={VOL} strokeWidth={5} />
              <RightMark v={bigM} a={bigA} b={bigC} size={22} />
              <path d={arcD(bigA, bigM, bigC, 70)} fill="none" stroke={C.ink} strokeWidth={6} />
              <g transform={`translate(${Tpos[0]} ${Tpos[1]}) rotate(${rho}) scale(${sc * sx} ${sc}) translate(${-T[0]} ${-T[1]})`}>
                <polygon points={poly(smallPts)} fill={BALL} fillOpacity={0.28} stroke={BALL} strokeWidth={5 / sc} />
                <RightMark v={T} a={TP} b={Oc} size={22 / sc} />
                <path d={arcD(TP, Oc, T, 90)} fill="none" stroke={C.ink} strokeWidth={6 / sc} />
              </g>
            </g>
          )}
        </Stage>
        <TexAt x={mid(BR, M)[0]} y={M[1] + 46} tex="1" size={56} color={VOL} opacity={ease(f, at(scene, 0, 0.1), 10)} />
        <TexAt x={mid(BR, T)[0] + 52} y={mid(BR, T)[1] - 8} tex="1" size={56} color={SURF} opacity={ease(f, at(scene, 0, 0.7), 10)} />
        <TexAt x={mid(T, TP)[0] + 98} y={mid(T, TP)[1] - 26} tex="\sqrt3-1" size={52} color={RED} opacity={rem * (1 - panelO)} />
        {panelO > 0 && (
          <>
            <TexAt x={bigA[0] - 70} y={(bigA[1] + bigM[1]) / 2} tex="\sqrt2" size={48} color={VOL} opacity={panelO} />
            <TexAt x={bigA[0] + SK / 2} y={bigM[1] + 44} tex="1" size={48} color={VOL} opacity={panelO * ease(f, at(scene, 3, 0.65), 10)} />
            <TexAt x={TgtT[0] - 106} y={145 + 0.366 * SK} tex="\sqrt3-1" size={44} color={RED} opacity={panelO * mv} />
            <TexAt x={TgtT[0] + 57} y={TgtT[1] + 44} tex="r" size={48} color={BALL} opacity={panelO * mv} />
          </>
        )}
      </div>
      <div style={{ opacity: 1 - eqOut }}>
        <div style={{ opacity: 1 - ease(f, at(scene, 4, 0.15), 10) }}>
          <Eq y={420} start={at(scene, 3, 0.62)} tex="\dfrac{r}{\sqrt3-1}=\dfrac{1}{\sqrt2}" size={48} />
        </div>
        <Eq y={500} start={at(scene, 4, 0.2)} tex="r=\dfrac{\sqrt3-1}{\sqrt2}\cdot\dfrac{\sqrt2}{\sqrt2}" size={46} />
        <Eq y={695} start={at(scene, 5, 0.1)} tex="r=\dfrac{\sqrt6-\sqrt2}{2}" size={50} color={OK} box={OK} />
        {done > 0 && (
          <div style={{ position: 'absolute', left: 1580, top: 740, background: OK, color: '#fff', borderRadius: 999, padding: '4px 40px', fontSize: 84, fontWeight: 900, opacity: done, transform: `scale(${pop(f, answerAt, 30)})` }}>B</div>
        )}
      </div>
      <ChimeAt start={answerAt} />
      <Chip x={PANEL} y={190} start={at(scene, 6, 0.2)} color={VOL} w={860}>
        Slice through the touching points <span style={{ color: VOL }}>→ Solution 2</span>
      </Chip>
      <Chip x={PANEL} y={430} start={at(scene, 7, 0.2)} color={BALL} w={860}>
        Ball touches every face <span style={{ color: BALL, whiteSpace: 'nowrap' }}>→ Solution 1</span>
        <svg width={780} height={190} viewBox="0 0 780 190" style={{ display: 'block', marginTop: 10 }}>
          <g transform="translate(40 20)">
            <rect x={0} y={30} width={110} height={110} fill={TINTS[0]} fillOpacity={0.15} stroke={C.ink} strokeWidth={5} />
            <rect x={36} y={0} width={110} height={110} fill="none" stroke={C.ink} strokeWidth={5} />
            <line x1={0} y1={30} x2={36} y2={0} stroke={C.ink} strokeWidth={5} />
            <line x1={110} y1={30} x2={146} y2={0} stroke={C.ink} strokeWidth={5} />
            <line x1={110} y1={140} x2={146} y2={110} stroke={C.ink} strokeWidth={5} />
            <circle cx={73} cy={75} r={44} fill={BALL} fillOpacity={0.3} stroke={BALL} strokeWidth={6} />
          </g>
          <g transform="translate(360 10)">
            <polygon points="100,10 0,150 210,150" fill={VOL} fillOpacity={0.12} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
            <polygon points="100,10 0,150 90,100 210,150" fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
            <circle cx={105} cy={112} r={34} fill={BALL} fillOpacity={0.3} stroke={BALL} strokeWidth={6} />
          </g>
        </svg>
      </Chip>
    </>
  );
};

const TrapCard: React.FC<{ start: number; end: number; tag: string; y?: number; children: React.ReactNode }> = ({ start, end, tag, y = 130, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PANEL, top: y, width: 860, ...makeCard(), border: `6px solid ${RED}`, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ display: 'inline-block', background: RED, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 40, fontWeight: 900, marginBottom: 18 }}>{tag}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>
    </div>
  );
};

const Sub: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ fontSize: 38, fontWeight: 700, color: C.muted }}>{children}</div>;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const S = makeSlice(1, Math.SQRT2, 330, 460, 780);
  const BR = S.s(1, 0), BL = S.s(-1, 0), TP = S.s(0, S.H);
  const circ = (r: number, color: string, o: number, mask = false) => {
    const c = S.s(0, r);
    return o <= 0 ? null : <circle cx={c[0]} cy={c[1]} r={r * S.k} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={7} opacity={o} mask={mask ? 'url(#outsideTri)' : undefined} />;
  };
  const aO = bump(f, L(1, 0.0), L(2, 0.0), 12);
  const tetO = bump(f, L(0, 0.0), L(1, 0.0), 12);
  const cO = bump(f, L(2, 0.0), L(4, 0.0), 12);
  const eO = ease(f, L(5, 0.0), 12);
  const dO = bump(f, L(4, 0.0), L(5, 0.0), 12);
  const out = ease(f, L(3, 0.25), 14);
  const rA = Math.SQRT2 / 4;
  // net for D
  const fall = ease(f, L(4, 0.55), 22);
  const netGeo = (nx: number, ny: number, NS: number) => {
    const TH = (NS * Math.sqrt(3)) / 2;
    const sqp: Pt[] = [[nx - NS / 2, ny - NS / 2], [nx + NS / 2, ny - NS / 2], [nx + NS / 2, ny + NS / 2], [nx - NS / 2, ny + NS / 2]];
    const flaps: Pt[][] = [
      [sqp[0], sqp[1], [nx, ny - NS / 2 - TH]],
      [sqp[1], sqp[2], [nx + NS / 2 + TH, ny]],
      [sqp[2], sqp[3], [nx, ny + NS / 2 + TH]],
      [sqp[3], sqp[0], [nx - NS / 2 - TH, ny]],
    ];
    const labs: Pt[] = [[nx, ny - NS / 2 - TH / 3], [nx + NS / 2 + TH / 3, ny], [nx, ny + NS / 2 + TH / 3], [nx - NS / 2 - TH / 3, ny]];
    return { sqp, flaps, labs };
  };
  const nD = netGeo(460, 520, 120);
  const nA = netGeo(1430, 640, 130);
  const netO = dO * 1;
  const netA = bump(f, L(1, 0.15), L(2, 0.0), 12);
  const sqY = lerp(-90, 0, fall);
  // pyramid height: root two, vs ball diameter 2 (trap E)
  const hx = S.s(1, 0)[0] + 70;
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <defs>
          <mask id="outsideTri" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
            <rect x={0} y={0} width={1920} height={1080} fill="#fff" />
            <polygon points={poly([BL, BR, TP])} fill="#000" />
          </mask>
        </defs>
        {/* slice for A, C, E */}
        <g opacity={Math.max(aO, cO, eO)}>
          <polygon points={poly([BL, BR, TP])} fill="rgba(123,97,255,0.07)" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
          {circ(rA, BALL, aO)}
          {circ(Math.SQRT2 / 2, BALL, cO)}
          {circ(Math.SQRT2 / 2, RED, cO * out, true)}
          {circ(1, BALL, eO)}
          {circ(1, RED, eO, true)}
        </g>
        {/* trap A: gap marks */}
        {aO > 0 && (
          <g opacity={aO * ease(f, L(1, 0.5), 12)}>
            <text x={S.s(0.62, 0.2)[0]} y={S.s(0.62, 0.2)[1]} fontFamily={NUNITO} fontWeight={900} fontSize={40} fill={RED} textAnchor="middle">gap</text>
            <text x={S.s(-0.62, 0.2)[0]} y={S.s(-0.62, 0.2)[1]} fontFamily={NUNITO} fontWeight={900} fontSize={40} fill={RED} textAnchor="middle">gap</text>
          </g>
        )}
        {/* trap A: tetrahedron picture */}
        {tetO > 0 && (
          <g opacity={tetO} transform="translate(460 520) scale(1.3)">
            <polygon points="0,-190 -130,100 140,100" fill={TINTS[0]} fillOpacity={0.12} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
            <polygon points="0,-190 -130,100 40,40 140,100" fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
            <circle cx={5} cy={20} r={52} fill={BALL} fillOpacity={0.28} stroke={BALL} strokeWidth={6} />
          </g>
        )}
        {/* trap E: bracket heights */}
        {eO > 0 && (
          <g opacity={eO}>
            <line x1={hx} y1={S.s(0, 0)[1]} x2={hx} y2={TP[1]} stroke={C.ink} strokeWidth={6} />
            <line x1={hx - 14} y1={TP[1]} x2={hx + 14} y2={TP[1]} stroke={C.ink} strokeWidth={6} />
            <line x1={hx - 14} y1={BR[1]} x2={hx + 14} y2={BR[1]} stroke={C.ink} strokeWidth={6} />
            <line x1={hx + 70} y1={S.s(0, 2)[1]} x2={hx + 70} y2={BR[1]} stroke={RED} strokeWidth={6} />
            <line x1={hx + 56} y1={S.s(0, 2)[1]} x2={hx + 84} y2={S.s(0, 2)[1]} stroke={RED} strokeWidth={6} />
            <line x1={hx + 56} y1={BR[1]} x2={hx + 84} y2={BR[1]} stroke={RED} strokeWidth={6} />
          </g>
        )}
        {/* net A: areas */}
        <g opacity={netA}>
          {nA.flaps.map((p, i) => (
            <polygon key={i} points={poly(p)} fill={VOL} fillOpacity={0.2} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          ))}
          <polygon points={poly(nA.sqp)} fill={SURF} fillOpacity={0.3} stroke={C.ink} strokeWidth={5} />
        </g>
        {/* net D: the square is missing, then drops back in */}
        <g opacity={netO}>
          {nD.flaps.map((p, i) => (
            <polygon key={i} points={poly(p)} fill={VOL} fillOpacity={0.2} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          ))}
          <polygon points={poly(nD.sqp)} fill={SURF} fillOpacity={0.3 * fall} stroke={fall < 1 ? RED : C.ink} strokeWidth={5} strokeDasharray={fall < 1 ? '10 8' : undefined} transform={`translate(0 ${sqY})`} opacity={0.4 + 0.6 * fall} />
        </g>
      </svg>
      <TexAt x={1430} y={640} tex="4" size={48} color={SURF} opacity={netA} bg={false} />
      <TexAt x={460} y={520} tex="4" size={44} color={SURF} opacity={netO * fall} bg={false} />
      {nA.labs.map((p, i) => (
        <TexAt key={i} x={p[0]} y={p[1]} tex="\sqrt3" size={38} color={VOL} opacity={netA} bg={false} />
      ))}
      {nD.labs.map((p, i) => (
        <TexAt key={i} x={p[0]} y={p[1]} tex="\sqrt3" size={36} color={VOL} opacity={netO} bg={false} />
      ))}
      {/* radius labels */}
      <TexAt x={S.s(0, 0.62)[0]} y={S.s(0, 0.62)[1]} tex="\dfrac{\sqrt2}{2}" size={44} color={BALL} opacity={cO * (1 - out)} bg={false} />
      <TexAt x={hx - 40} y={(S.s(0, 0)[1] + TP[1]) / 2 + 60} tex="\sqrt2" size={46} opacity={eO} />
      <TexAt x={hx + 120} y={(S.s(0, 2)[1] + BR[1]) / 2 + 80} tex="2" size={48} color={RED} opacity={eO} />
      <TrapCard start={L(0)} end={L(1, 0.0)} tag="A">
        <Tex tex="\dfrac14\cdot\sqrt2=\dfrac{\sqrt2}{4}" size={56} />
        <Sub>4 equal faces</Sub>
      </TrapCard>
      <TrapCard start={L(1, 0.0)} end={L(2, 0.0)} tag="A">
        <Tex tex="\text{areas: }4,\ \sqrt3,\ \sqrt3,\ \sqrt3,\ \sqrt3" size={48} />
        <Sub>the small ball leaves a gap on both sides</Sub>
      </TrapCard>
      <TrapCard start={L(2, 0.0)} end={L(3, 0.0)} tag="C">
        <Tex tex="\dfrac12\cdot\sqrt2=\dfrac{\sqrt2}{2}" size={56} />
        <Sub>its top touches the pyramid's top</Sub>
      </TrapCard>
      <TrapCard start={L(3, 0.0)} end={L(4, 0.0)} tag="C">
        <div style={{ fontSize: 44, fontWeight: 800, color: RED }}>the red parts poke out of the sides</div>
      </TrapCard>
      <TrapCard start={L(4, 0.0)} end={L(5, 0.0)} tag="D" y={110}>
        <Tex tex="\dfrac13\cdot r\cdot4\sqrt3=\dfrac13\cdot4\sqrt2" size={48} />
        <Tex tex="r=\dfrac{\sqrt2}{\sqrt3}=\dfrac{\sqrt6}{3}" size={54} />
        <Sub>the square is missing from the surface</Sub>
      </TrapCard>
      <TrapCard start={L(5, 0.0)} end={scene.frames + 100} tag="E">
        <Tex tex="2\div2=1" size={56} />
        <Sub>a ball 2 tall in a pyramid only <Tex tex="\sqrt2" size={40} /> tall</Sub>
      </TrapCard>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(6, 4, 85, 520, 650);
  const dv = ease(f, at(scene, 0, 0.5), 30);
  const base0 = v.sp([0, 0, 0]);
  const top = v.sp(v.V);
  const mAB = mid(v.sp(v.A), v.sp(v.B));
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gv" dv={dv} dvDot={dv} />
      </Stage>
      <TexAt x={mAB[0] + 6} y={mAB[1] + 52} tex="6" size={58} opacity={ease(f, at(scene, 0, 0.3), 12)} bg={false} />
      <TexAt x={base0[0] + 52} y={(base0[1] + top[1]) / 2 + 30} tex="4" size={58} color={RED} opacity={ease(f, at(scene, 0, 0.7), 12)} />
      <div style={{ position: 'absolute', left: 1050, top: 260, width: 780, ...makeCard(), fontSize: 46, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 6) }}>
        A new pyramid:
        <div style={{ margin: '10px 0' }}>
          <Tex tex="\text{base side}=6" size={58} />
        </div>
        <div style={{ margin: '10px 0' }}>
          <Tex tex="\text{height}=4" size={58} color={RED} />
        </div>
        <Mark on={at(scene, 0, 0.8)}>the top is above the square's center</Mark>
      </div>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = makeSlice(3, 4, 130, 440, 740);
  const done = at(scene, 3, 0.95);
  const BR = S.s(3, 0), TP = S.s(0, 4), M = S.s(0, 0);
  const a = ease(f, at(scene, 0, 0.1), 14);
  const circ = ease(f, at(scene, 3, 0.2), 16);
  const slantMid = mid(BR, TP);
  return (
    <>
      <Stage>
        <SliceFig S={S} circle={circ} dots={circ} />
        <Seg a={M} b={TP} color={VOL} width={9} opacity={a} />
        <Seg a={M} b={BR} color={VOL} width={9} opacity={a} />
        <Seg a={BR} b={TP} color={SURF} width={9} opacity={a} />
        <RightMark v={M} a={BR} b={TP} size={24} opacity={a} />
      </Stage>
      <TexAt x={mid(M, BR)[0]} y={M[1] + 46} tex="3" size={54} color={VOL} opacity={a} />
      <TexAt x={M[0] - 50} y={mid(M, TP)[1]} tex="4" size={54} color={VOL} opacity={a} />
      <TexAt x={slantMid[0] + 50} y={slantMid[1] - 36} tex="5" size={54} color={SURF} opacity={ease(f, at(scene, 0, 0.7), 12)} />
      <Eq y={85} start={at(scene, 0, 0.45)} tex="3^2+4^2=5^2" size={48} />
      <Eq y={165} start={at(scene, 1, 0.1)} tex="6\cdot6=36" size={48} />
      <Eq y={245} start={at(scene, 1, 0.45)} tex="\text{volume}=\dfrac13\cdot36\cdot4=48" size={46} color={VOL} />
      <Eq y={355} start={at(scene, 2, 0.1)} tex="\text{face}=\dfrac12\cdot6\cdot5=15" size={46} />
      <Eq y={465} start={at(scene, 2, 0.55)} tex="\text{surface}=4\cdot15+36=96" size={46} color={SURF} />
      <Eq y={555} start={at(scene, 3, 0.1)} tex="\dfrac13\cdot r\cdot96=32r=48" size={46} />
      <Eq y={690} start={at(scene, 3, 0.8)} tex="r=\dfrac{48}{32}=\dfrac32" size={54} color={OK} box={OK} />
      <TexAt x={S.s(0, S.r)[0] + 70} y={S.s(0, S.r)[1]} tex="\dfrac32" size={50} color={BALL} opacity={circ * ease(f, done - 10, 10)} />
      <ChimeAt start={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 270, 600, 690);
  const spokes = 5 * ease(f, at(scene, 0, 0.25), 70);
  const cardOut = fadeTo(f, at(scene, 2, 0.0));
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Stage>
          <Fig3D v={v} id="gr" spokes={spokes} />
        </Stage>
        <Eq x={1010} y={380} start={at(scene, 1, 0.2)} tex="\text{volume}=\dfrac13\cdot r\cdot\text{surface area}" size={54} color={VOL} box={VOL} />
        <Text x={1090} y={230} w={780} size={46} weight={800} color={C.muted} style={{ opacity: ease(f, at(scene, 0, 0.3), 12) }}>
          ball touches every face
        </Text>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-split': Sol1Split,
  'sol1-height': Sol1Height,
  'sol1-numbers': Sol1Numbers,
  'sol1-solve': Sol1Solve,
  'sol2-slice': Sol2Slice,
  'sol2-solve': Sol2Solve,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(true),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the pyramid with a ball inside, a height bracket with "?", label 2 on one edge. No answer.
export const Thumb: React.FC = () => {
  const v = makeView(2, Math.SQRT2, 240, 300, 560);
  const top = v.sp(v.V);
  const base0 = v.sp([0, 0, 0]);
  const bx = v.sp(v.B)[0] + 60;
  const mAB = mid(v.sp(v.A), v.sp(v.B));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="h" style={{ color: C.red }}>Half</span>, 'the', 'Height?']}>
      <svg viewBox="-40 130 840 640" style={{ width: '100%', height: '100%' }}>
        <Fig3D v={v} id="gt" edgeW={1.4} edgeLab={0} />
        <g stroke={C.ink} strokeWidth={9} strokeLinecap="round">
          <line x1={bx} y1={top[1]} x2={bx} y2={base0[1]} />
          <line x1={bx - 18} y1={top[1]} x2={bx + 18} y2={top[1]} />
          <line x1={bx - 18} y1={base0[1]} x2={bx + 18} y2={base0[1]} />
        </g>
        <text x={bx + 14} y={(top[1] + base0[1]) / 2 + 24} fontFamily={NUNITO} fontWeight={900} fontSize={86} fill={C.red} paintOrder="stroke" stroke={C.bg} strokeWidth={10}>?</text>
        <text x={mid(v.sp(v.A), v.sp(v.B))[0] + 4} y={mAB[1] + 66} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={C.ink} paintOrder="stroke" stroke={C.bg} strokeWidth={10}>2</text>
      </svg>
    </ThumbFrame>
  );
};
