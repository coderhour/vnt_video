import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import WORDS from './words.json';

export const SLUG = '2026-12-28-snug-ball-one-slice';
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
  flashBase?: number; flashSides?: number; ticks?: number; dv?: number; dvDot?: number; slice?: number; cl?: number; edgeLab?: number; rseg?: number;
  hiFace?: number; hiFaceI?: number; edgeW?: number; centerDot?: number;
};

const EDGES: [keyof View, keyof View, boolean][] = [['A', 'B', false], ['B', 'C', true], ['C', 'D', true], ['D', 'A', false], ['V', 'A', false], ['V', 'B', false], ['V', 'C', true], ['V', 'D', false]];

const Fig3D: React.FC<FigP> = ({
  v, id, o = 1, fill = 1, trace = 8, ball = 1, glow = 0, touch = 0, tpulse = 0, spokes = 0, flashBase = 0, flashSides = 0, ticks = 0, dv = 0, dvDot = 0, slice = 0, cl = 0, edgeLab = 0, rseg = 0, hiFace = 0, hiFaceI = 0, edgeW = 1, centerDot = 0,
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
const Pieces: React.FC<{ v: View; sep: number; o?: number; count?: number; rseg?: number; only?: number; drift?: number }> = ({ v, sep, o = 1, count = 0, rseg = 0, only, drift = 0.6 }) => {
  const { sp } = v;
  const ring: V3[] = [v.A, v.B, v.C, v.D];
  const add = (p: V3, d: V3): V3 => [p[0] + d[0], p[1] + d[1], p[2] + d[2]];
  const out: React.ReactNode[] = [];
  const rLabels: React.ReactNode[] = [];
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
      </g>,
    );
    if (rseg > 0) rLabels.push(<foreignObject key={idx} x={lx - 30} y={ly - 32} width={60} height={64} style={{ opacity: rseg * fade }}><div style={{ background: 'rgba(246,247,251,0.92)', borderRadius: 10, textAlign: 'center' }}><Tex tex="r" size={46} color={BALL} /></div></foreignObject>);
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
      {rLabels}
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

const Eq: React.FC<{ y: number; start: number; tex: string; size?: number; color?: string; fadeAt?: number; x?: number; box?: string; o?: number }> = ({ y, start, tex, size = 56, color, fadeAt, x = PANEL, box, o = 1 }) => {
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

const CHOICES = ['\\dfrac{\\sqrt2}{3}', '\\dfrac{\\sqrt6-\\sqrt2}{2}', '\\dfrac{\\sqrt3}{3}', '\\dfrac{\\sqrt2}{2}', '\\dfrac{\\sqrt6}{3}'];

const ChoiceRow: React.FC<{ x: number; y: number; w?: number; start: (i: number) => number; green?: number; size?: number; col?: boolean; fs?: number; say?: (i: number) => number }> = ({ x, y, w = 900, start, say, green = 0, size = 50, col = false, fs = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', flexDirection: col ? 'column' : 'row', alignItems: 'flex-start', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const g = i === 1 ? green : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: g > 0 ? OK : C.card, color: g > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 22px', fontSize: fs, fontWeight: 800, boxShadow: `0 4px 14px rgba(30,40,80,0.07), 0 0 0 5px rgba(12,194,129,${say ? bump(f, say(i), say(i) + 36, 8) : 0})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: g > 0 ? '#fff' : C.muted, fontSize: fs - 4, marginRight: 10 }}>{'ABCDE'[i]}</span>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, ...makeCard(), border: `5px solid ${color}`, fontSize: 48, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, start) }}>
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
      {altLab > 0 && <foreignObject x={cx - 106} y={cy - 0.34 * Math.sqrt(3) * k - 36} width={96} height={72} style={{ opacity: altLab }}><div style={{ textAlign: 'right' }}><Tex tex="\sqrt3" size={46} color={SURF} /></div></foreignObject>}
    </g>
  );
};


type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws if the phrase isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const T = String.raw;

/** KaTeX drops the space around an operator at the edge of a piece; an empty group brings it back. */
const edgeOps = (t: string) => t.replace(/^(=|\\cdot)/, '{}$1').replace(/(=|\\cdot)$/, '$1{}');

/** One equation whose pieces fade in at their own frames (a result shows only when said). Strings are KaTeX. */
const EqP: React.FC<{ y: number; parts: [string, number][]; size?: number; color?: string; x?: number; box?: string; o?: number; fadeAt?: number }> = ({ y, parts, size = 56, color, x = PANEL, box, o = 1, fadeAt }) => {
  const f = useCurrentFrame();
  const a = ease(f, parts[0][1], 14);
  const op = a * (fadeAt === undefined ? 1 : 1 - ease(f, fadeAt, 12)) * o;
  if (op <= 0) return null;
  const last = ease(f, parts[parts.length - 1][1], 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y + (1 - a) * 22, opacity: op, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', ...(box && { border: `5px solid ${last > 0 ? box : 'transparent'}`, borderRadius: 22, padding: '4px 22px', marginLeft: -27 }) }}>
      {parts.map(([t, s], i) => (
        <div key={i} style={{ opacity: i === 0 ? 1 : ease(f, s, 10) }}>
          <Tex tex={edgeOps(t)} size={size} color={color} />
        </div>
      ))}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 300, 620, 690);
  const O = v.sp(v.O);
  const q = pop(f, wf(scene, 0, 'center'));
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gi" edgeW={1.1} />
        {q > 0 && (
          <g transform={`translate(${O[0] + 66} ${O[1] - 36}) scale(${q})`}>
            <rect x={-44} y={-38} width={88} height={76} rx={38} fill={RED} />
            <text x={0} y={2} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill="#fff">?</text>
          </g>
        )}
      </Stage>
      <Text x={1130} y={150} w={740} size={96} weight={900} style={fadeUp(f, 6)}>
        Where is the <span style={{ color: BALL }}>ball</span>'s center?
      </Text>
      <Pill x={1150} y={450} color={VOL} style={{ fontSize: 64, opacity: ease(f, wf(scene, 0, 'halfway'), 12) }}>halfway?</Pill>
      <Pill x={1150} y={580} color={RED} style={{ fontSize: 64, opacity: ease(f, wf(scene, 0, 'lower'), 12) }}>lower?</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 230, 1380, 650);
  const fb = bump(f, wf(scene, 0, 'square base'), wf(scene, 0, 'square base', 0, 40), 8);
  const trace = 8 * ease(f, wf(scene, 0, 'all eight'), 90);
  const lab = ease(f, wf(scene, 0, 'length'), 12);
  const touch = ease(f, wf(scene, 1, 'touches'), 12);
  const tp = bump(f, wf(scene, 1, 'touches'), wf(scene, 1, 'touches', 0, 50), 10);
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gq" flashBase={fb} trace={trace} edgeLab={lab} touch={touch} tpulse={tp} glow={tp} />
      </Stage>
      <div style={{ position: 'absolute', left: 60, top: 124, width: 1000, ...makeCard(), fontSize: 48, fontWeight: 600, lineHeight: 1.36, ...fadeUp(f, 4) }}>
        A pyramid has a <Mark on={wf(scene, 0, 'square base')}>square base</Mark>, and <Mark on={wf(scene, 0, 'all eight')}>all eight of its edges have length 2</Mark>. A ball inside the pyramid{' '}
        <Mark on={wf(scene, 1, 'touches')}>touches the base and all four slanted faces</Mark>. <Mark on={wf(scene, 2, 'radius')}>What is the radius of the ball?</Mark>
      </div>
      <Pill x={1210} y={215} color={BALL} style={{ opacity: ease(f, wf(scene, 2, 'radius'), 12), fontSize: 56 }}>
        radius = ?
      </Pill>
      <ChoiceRow
        x={60}
        y={526}
        w={1000}
        start={(i) => 4 + 2 * i}
        say={(i) => [wf(scene, 3, 'root two over three'), wf(scene, 3, 'root six minus'), wf(scene, 4, 'root three over three'), wf(scene, 4, 'root two over two'), wf(scene, 4, 'root six over three')][i]}
      />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 250, 480, 680);
  const t0 = wf(scene, 0, 'every edge');
  const lift = ease(f, t0 + 20, 36);
  const sides = v.sp(v.V);
  const face0 = [v.sp(v.A), v.sp(v.B), sides];
  const cen: Pt = [(face0[0][0] + face0[1][0] + face0[2][0]) / 3, (face0[0][1] + face0[1][1] + face0[2][1]) / 3];
  const tf = wf(scene, 1, 'floor');
  const fl = bump(f, tf, tf + 36, 8);
  const fs = bump(f, tf + 40, tf + 90, 8);
  const rs = ease(f, wf(scene, 1, 'radius'), 18);
  const px = lerp(cen[0], 1420, lift);
  const py = lerp(cen[1] - 60, 640, lift);
  return (
    <>
      <Stage>
        <Fig3D v={v} id="ga" hiFace={bump(f, t0, t0 + 70, 10)} hiFaceI={0} flashBase={fl} flashSides={fs} rseg={rs} />
        <g opacity={lift}>
          <EquiFace cx={px} cy={py} k={lerp(60, 190, lift)} ticks={ease(f, wf(scene, 0, 'equilateral'), 12)} labels={ease(f, wf(scene, 0, 'side two'), 12)} />
        </g>
      </Stage>
      <TexAt x={mid(v.sp(v.O), v.sp([0, 0, 0]))[0] + 52} y={mid(v.sp(v.O), v.sp([0, 0, 0]))[1] + 4} tex="r" size={60} color={BALL} opacity={ease(f, wf(scene, 1, 'call'), 12)} />
      <ChoiceRow x={60} y={125} w={1200} start={() => -20} />
      <Pill x={1310} y={140} color={BALL} style={{ opacity: ease(f, wf(scene, 1, 'radius'), 12), fontSize: 56 }}>
        <Tex tex="r=\,?" size={60} color="#fff" />
      </Pill>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const v = variant ? makeView(10, 12, 44, 520, 700) : makeView(2, Math.SQRT2, 240, 480, 700);
  return (
    <>
      <Stage>
        <Fig3D v={v} id={variant ? 'gp2' : 'gp1'} dv={variant ? 1 : 0} edgeLab={variant ? 0 : 1} />
      </Stage>
      <Text x={variant ? 1400 : 980} y={100} w={variant ? 780 : 1240} size={52} align="center" style={fadeUp(f, 6)}>
        {variant ? 'A ball touches all five faces.' : 'All 8 edges are 2. What is the radius of the ball?'}
      </Text>
      {variant ? (
        <div style={{ position: 'absolute', left: 1400 - 420, top: 170, width: 840, textAlign: 'center', opacity: ease(f, 8, 12) }}>
          <Tex tex={T`\text{base side}=10,\ \text{height}=12`} size={56} />
          <div><Tex tex={T`\text{radius}=\,?`} size={64} color={BALL} /></div>
        </div>
      ) : (
        <ChoiceRow x={405} y={180} w={1200} start={(i) => 8 + i * 4} />
      )}
      <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
    </>
  );
};

const Sol1Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 250, 470, 690);
  const S = makeSlice(1, Math.SQRT2, 380, 1400, 800);
  const sl = ease(f, wf(scene, 0, 'slice'), 24);
  const cl = ease(f, wf(scene, 1, 'each side face'), 18);
  const fade = ease(f, wf(scene, 2, 'two of those'), 14);
  const flat = ease(f, wf(scene, 2, 'ball becomes'), 18);
  const dots = ease(f, wf(scene, 2, 'touches'), 14);
  const rO = ease(f, wf(scene, 3, 'radius'), 16);
  const base0 = v.sp([0, 0, 0]);
  const top = v.sp(v.V);
  const mids = [v.sp([0, -1, 0]), v.sp([1, 0, 0]), v.sp([0, 1, 0]), v.sp([-1, 0, 0])];
  const back = [false, false, true, false];
  const Oc = S.s(0, S.r), Mc = S.s(0, 0);
  return (
    <>
      <Stage>
        <Fig3D v={v} id="g1" slice={sl} rseg={rO} />
        {cl > 0 && mids.map((m, i) => {
          const keep = i === 1 || i === 3;
          const o = cl * (keep ? 1 : 1 - 0.85 * fade);
          return (
            <g key={i}>
              <Seg a={top} b={m} color={VOL} width={8} opacity={o} dash={back[i] ? '12 9' : undefined} />
              <Dot p={v.sp(v.touch[i])} color={BALL} o={o * (back[i] ? 0.6 : 1)} />
            </g>
          );
        })}
        <Pulse p={v.sp(v.O)} start={wf(scene, 3, 'center')} color={BALL} />
        <g opacity={flat}>
          <SliceFig S={S} dots={dots} />
          <Seg a={Oc} b={Mc} color={BALL} width={9} t={rO} />
          <Pulse p={Oc} start={wf(scene, 3, 'center')} color={BALL} />
        </g>
      </Stage>
      <TexAt x={mid(v.sp(v.O), base0)[0] + 52} y={mid(v.sp(v.O), base0)[1] + 4} tex="r" size={58} color={BALL} opacity={rO} />
      <TexAt x={S.s(0, S.r / 2)[0] + 52} y={S.s(0, S.r / 2)[1]} tex="r" size={58} color={BALL} opacity={rO * flat} />
    </>
  );
};

const Sol1Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = makeSlice(1, Math.SQRT2, 420, 480, 740);
  const v = makeView(2, Math.SQRT2, 130, 1450, 440);
  const BR = S.s(1, 0), TP = S.s(0, S.H), M = S.s(0, 0);
  const slantMid = mid(BR, TP);
  const t0 = wf(scene, 0, 'two');
  const b2 = ease(f, t0, 12);
  const tSl = wf(scene, 1, 'slanted');
  const sl = ease(f, tSl, 14);
  const faceIn = ease(f, wf(scene, 1, 'height'), 16);
  const v3Out = 1 - faceIn;
  const alt = ease(f, wf(scene, 1, 'side face'), 20);
  const edgeX = ease(f, wf(scene, 1, 'edge'), 12);
  const half = ease(f, wf(scene, 2, 'cut'), 14);
  const one = ease(f, wf(scene, 2, 'one'), 12);
  const root3 = ease(f, wf(scene, 3, 'root three'), 12);
  const half4 = ease(f, wf(scene, 4, 'right half'), 14);
  const h4 = ease(f, wf(scene, 4, 'height'), 12);
  const root2 = ease(f, wf(scene, 5, 'root two'), 12);
  const FX = 1450, FY = 440, FK = 170;
  const FR: Pt = [FX + FK, FY];
  const FT: Pt = [FX, FY - FK * Math.sqrt(3)];
  const eMid = mid(FR, FT);
  return (
    <>
      <Stage>
        <SliceFig S={S} circle={0.4} half={half4} />
        <Seg a={S.s(-1, 0)} b={BR} color={VOL} width={10} opacity={b2} />
        <Seg a={BR} b={TP} color={SURF} width={10} opacity={sl} />
        <Seg a={S.s(-1, 0)} b={TP} color={SURF} width={10} opacity={root3} />
        <Seg a={M} b={TP} color={VOL} width={8} dash="12 9" opacity={h4} />
        <RightMark v={M} a={BR} b={TP} size={26} opacity={h4} />
        <Fig3D v={v} id="g1s" o={v3Out} ball={0.4} />
        <Seg a={v.sp(v.A)} b={v.sp(v.B)} color={VOL} width={13} opacity={v3Out * b2} />
        <g opacity={faceIn}>
          <EquiFace cx={FX} cy={FY} k={FK} ticks={0} labels={0} alt={alt} altLab={root3} half={half} crossEdge={edgeX * (1 - half)} fillC={SURF} />
        </g>
      </Stage>
      <TexAt x={M[0]} y={M[1] + 52} tex="2" size={56} color={VOL} opacity={b2 * (1 - ease(f, wf(scene, 4, 'one'), 10))} />
      <TexAt x={mid(v.sp(v.A), v.sp(v.B))[0]} y={mid(v.sp(v.A), v.sp(v.B))[1] + 56} tex="2" size={56} color={VOL} opacity={v3Out * b2} bg={false} />
      <TexAt x={slantMid[0] + 72} y={slantMid[1] - 40} tex="?" size={64} color={SURF} opacity={sl * (1 - root3)} />
      <TexAt x={slantMid[0] + 76} y={slantMid[1] - 40} tex={T`\sqrt3`} size={58} color={SURF} opacity={root3} />
      <TexAt x={S.s(-0.5, 0.707)[0] - 76} y={S.s(-0.5, 0.707)[1] - 30} tex={T`\sqrt3`} size={58} color={SURF} opacity={root3} />
      <TexAt x={FX} y={FY + 56} tex="2" size={56} opacity={faceIn * (1 - one)} bg={false} />
      <TexAt x={FX + FK / 2} y={FY + 56} tex="1" size={56} color={BALL} opacity={faceIn * one} bg={false} />
      <TexAt x={eMid[0] + 48} y={eMid[1] - 8} tex="2" size={56} opacity={faceIn * edgeX} bg={false} />
      <TexAt x={FX - 58} y={FY - 100} tex="?" size={60} color={SURF} opacity={faceIn * alt * (1 - root3)} />
      <TexAt x={M[0] + 210} y={M[1] + 52} tex="1" size={56} color={BALL} opacity={half4 * ease(f, wf(scene, 4, 'one'), 10)} />
      <TexAt x={M[0] - 56} y={S.s(0, 0.7)[1]} tex="?" size={60} color={VOL} opacity={h4 * (1 - root2)} />
      <TexAt x={M[0] - 64} y={S.s(0, 0.7)[1]} tex={T`\sqrt2`} size={58} color={VOL} opacity={root2} />
      <EqP y={545} parts={[[T`2^2-1^2=`, wf(scene, 3, 'pythagoras')], [T`4-1=`, wf(scene, 3, 'four')], [T`3`, wf(scene, 3, 'three')]]} />
      <EqP y={630} parts={[[T`(\sqrt3)^2-1^2=`, wf(scene, 5, 'square')], [T`3-1=`, wf(scene, 5, 'three')], [T`2`, wf(scene, 5, 'two')]]} />
      <EqP y={720} parts={[[T`\text{height}=\sqrt2`, wf(scene, 5, 'root two')]]} color={VOL} box={VOL} />
    </>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = makeSlice(1, Math.SQRT2, 420, 480, 740);
  const BL = S.s(-1, 0), BR = S.s(1, 0), TP = S.s(0, S.H), M = S.s(0, 0), Oc = S.s(0, S.r);
  const T1 = S.T, T2 = S.Tl;
  const corners = [BL, BR, TP];
  const tri = ease(f, wf(scene, 1, 'three small'), 16);
  const spokes = ease(f, wf(scene, 1, 'lines'), 30);
  const rad = ease(f, wf(scene, 2, 'radius'), 18);
  const rl = ease(f, wf(scene, 2, 'every'), 12);
  const tints = [TINTS[0], TINTS[1], TINTS[2]];
  const trs: [Pt, Pt][] = [[BL, BR], [BR, TP], [TP, BL]];
  const terms = [T`\dfrac12\cdot r\cdot2`, T`\dfrac12\cdot r\cdot\sqrt3`, T`\dfrac12\cdot r\cdot\sqrt3`];
  const tAt = wf(scene, 3, 'add up');
  return (
    <>
      <Stage>
        <SliceFig S={S} circle={1} />
        {trs.map(([a, b], i) => (
          <polygon key={i} points={poly([Oc, a, b])} fill={tints[i]} fillOpacity={0.3 * tri} stroke={tints[i]} strokeWidth={4} strokeOpacity={tri} strokeLinejoin="round" />
        ))}
        {corners.map((p, i) => <Seg key={i} a={Oc} b={p} color={C.ink} width={5} t={cl01(spokes * 3 - i)} dash="10 8" />)}
        <Seg a={M} b={TP} color={VOL} width={7} dash="12 9" opacity={1 - spokes} />
        <Seg a={Oc} b={M} color={BALL} width={8} t={rad} />
        <Seg a={Oc} b={T1} color={BALL} width={8} t={rad} />
        <Seg a={Oc} b={T2} color={BALL} width={8} t={rad} />
        <RightMark v={M} a={Oc} b={BR} size={24} opacity={rad} />
        <RightMark v={T1} a={Oc} b={TP} size={24} opacity={rad} />
        <RightMark v={T2} a={Oc} b={BL} size={24} opacity={rad} />
        <Dot p={M} color={BALL} o={rad} />
        <Dot p={T1} color={BALL} o={rad} />
        <Dot p={T2} color={BALL} o={rad} />
        <Dot p={Oc} color={BALL} r={9} />
      </Stage>
      <TexAt x={Oc[0] + 40} y={mid(Oc, M)[1] + 4} tex="r" size={52} color={BALL} opacity={rl} />
      <TexAt x={mid(Oc, T1)[0] + 18} y={mid(Oc, T1)[1] - 36} tex="r" size={52} color={BALL} opacity={rl} />
      <TexAt x={mid(Oc, T2)[0] - 18} y={mid(Oc, T2)[1] - 36} tex="r" size={52} color={BALL} opacity={rl} />
      <TexAt x={M[0] + 0} y={M[1] + 52} tex="2" size={52} opacity={1} bg={false} />
      <TexAt x={S.s(0, 0.9)[0] - 60} y={S.s(0, 0.9)[1]} tex={T`\sqrt2`} size={52} color={VOL} opacity={1 - spokes} />
      <EqP y={120} parts={[[T`\text{area}=\dfrac12\cdot2\cdot`, wf(scene, 0, 'half')], [T`\sqrt2`, wf(scene, 0, 'root two')], [T`=\sqrt2`, wf(scene, 0, 'root two', 0, 0, 1)]]} color={VOL} />
      {terms.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: PANEL, top: 266 + i * 129, borderLeft: `14px solid ${tints[i]}`, background: C.card, borderRadius: 14, padding: '2px 24px', opacity: ease(f, tAt + i * 10, 10), whiteSpace: 'nowrap' }}>
          <Tex tex={t} size={48} />
        </div>
      ))}
      <EqP y={665} parts={[[T`\text{area}=\dfrac12\cdot r\cdot\text{perimeter}`, wf(scene, 3, 'one half')]]} color={VOL} box={VOL} size={56} />
    </>
  );
};

const Sol1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const done = lineEnd(scene, 5);
  const green = ease(f, done, 10);
  const out = ease(f, at(scene, 2, 0.0), 12);
  const S = makeSlice(1, Math.SQRT2, 360, 1380, 750);
  const cMove = ease(f, at(scene, 2, 0.0), 14);
  return (
    <>
      <div style={{ opacity: 1 - out }}>
        <Stage>
          <SliceFig S={S} circle={0.4} />
        </Stage>
        <TexAt x={S.s(0, 0)[0]} y={S.s(0, 0)[1] + 52} tex="2" size={56} color={SURF} bg={false} />
        <TexAt x={S.s(0.5, 0.707)[0] + 76} y={S.s(0.5, 0.707)[1] - 30} tex={T`\sqrt3`} size={58} color={SURF} bg={false} />
        <TexAt x={S.s(-0.5, 0.707)[0] - 76} y={S.s(-0.5, 0.707)[1] - 30} tex={T`\sqrt3`} size={58} color={SURF} bg={false} />
        <EqP x={110} y={135} parts={[[T`2+\sqrt3+\sqrt3`, wf(scene, 0, 'perimeter')], [T`=2+2\sqrt3`, wf(scene, 0, "that's")]]} />
        <EqP x={110} y={255} parts={[[T`\dfrac12(2+2\sqrt3)`, wf(scene, 1, 'half')], [T`=1+\sqrt3`, wf(scene, 1, 'one plus')]]} />
      </div>
      <div style={{ opacity: 1 }}>
        <EqP x={110} y={lerp(420, 125, cMove)} parts={[[T`r(1+\sqrt3)`, wf(scene, 1, 'r times')], [T`=\sqrt2`, wf(scene, 1, 'equals')]]} box={BALL} />
      </div>
      <EqP x={110} y={235} parts={[[T`r=`, wf(scene, 2, 'r is')], [T`\dfrac{\sqrt2}{1+\sqrt3}`, wf(scene, 2, 'root two')], [T`\cdot\dfrac{\sqrt3-1}{\sqrt3-1}`, wf(scene, 3, 'by root')]]} size={54} />
      <Text x={110} y={425} w={190} size={48} weight={800} color={C.muted} style={{ opacity: ease(f, wf(scene, 4, 'bottom'), 10) }}>bottom</Text>
      <EqP x={310} y={412} parts={[[T`(\sqrt3+1)(\sqrt3-1)=3\cancel{-\sqrt3}\,\cancel{+\sqrt3}-1`, wf(scene, 4, 'bottom')]]} size={48} />
      <EqP x={310} y={492} parts={[[T`=3-1=2`, wf(scene, 4, 'three minus one')]]} size={48} />
      <Text x={110} y={600} w={190} size={48} weight={800} color={C.muted} style={{ opacity: ease(f, wf(scene, 4, 'top'), 10) }}>top</Text>
      <EqP x={310} y={588} parts={[[T`\sqrt2\cdot\sqrt3-\sqrt2`, wf(scene, 4, 'top')], [T`=\sqrt6-\sqrt2`, wf(scene, 4, 'root six')]]} size={48} />
      <EqP x={310} y={690} parts={[[T`r=\dfrac{\sqrt6-\sqrt2}{2}`, wf(scene, 5, 'root six')]]} size={56} color={OK} box={OK} />
      <ChoiceRow x={1308} y={120} w={560} start={(i) => wf(scene, 2, 'hmm') + 4 * i} size={48} green={green} />
      <Answer x={1250} y={700} value="B" start={done} chime={CHIME} />
    </>
  );
};

const Sol2Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 200, 480, 625);
  const spokes = 5 * ease(f, wf(scene, 0, 'draw'), 120);
  const sep = ease(f, at(scene, 1, 0.08), 50) * (1 - ease(f, at(scene, 4, 0.05), 50));
  const count = 5 * ease(f, wf(scene, 1, 'five'), 90);
  const showPieces = ease(f, at(scene, 1, 0.0), 8);
  const flatO = ease(f, wf(scene, 2, 'radius'), 14) * (1 - ease(f, at(scene, 3, 0.0), 12));
  const rsegAll = ease(f, wf(scene, 2, 'every small'), 24);
  // flat piece: one side face lying on the page, apex r above the foot (1 up from the base side, out of root three)
  const FK = 300, SQ = 0.35, fcx = 1420, fcy = 790;
  const fb = (u: number, w: number): Pt => [fcx + FK * u, fcy - FK * SQ * w];
  const foot = fb(0, 1);
  const rr = MAIN.r * FK;
  const tip: Pt = [foot[0], foot[1] - rr];
  const fl = fb(-1, 0), fr = fb(1, 0), ft = fb(0, Math.sqrt(3));
  const chipRows = [T`\dfrac13\,r\cdot\text{face}`, T`\dfrac13\,r\cdot\text{face}`, T`\dfrac13\,r\cdot\text{face}`, T`\dfrac13\,r\cdot\text{face}`, T`\dfrac13\,r\cdot\text{base}`];
  const tAdd = wf(scene, 4, 'add up');
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gs" spokes={spokes} o={1 - showPieces} />
        <Pieces v={v} sep={sep} o={showPieces} count={count * (1 - rsegAll)} rseg={rsegAll} />
        {flatO > 0 && (
          <g opacity={flatO}>
            <polygon points={poly([fl, fr, ft])} fill={TINTS[0]} fillOpacity={0.22} stroke={TINTS[0]} strokeWidth={6} strokeLinejoin="round" />
            <Seg a={tip} b={fl} color={C.ink} width={5} />
            <Seg a={tip} b={fr} color={C.ink} width={5} />
            <Seg a={tip} b={ft} color={C.ink} width={5} />
            <Seg a={tip} b={foot} color={BALL} width={8} t={ease(f, wf(scene, 2, 'radius', 0, 6), 20)} />
            <Dot p={tip} color={BALL} r={10} />
            <Dot p={foot} color={BALL} r={10} o={ease(f, wf(scene, 2, 'radius', 0, 14), 10)} />
            <RightMark v={foot} a={tip} b={fr} size={32} opacity={ease(f, wf(scene, 2, 'right angle'), 10)} />
          </g>
        )}
      </Stage>
      <TexAt x={foot[0] - 34} y={foot[1] - 34} tex="r" size={58} color={BALL} bg={false} opacity={flatO * ease(f, wf(scene, 2, 'radius', 0, 14), 12)} />
      <EqP x={1100} y={250} parts={[[T`\text{height}=r`, wf(scene, 2, 'height')]]} size={56} color={BALL} fadeAt={at(scene, 3, 0.0)} />
      <EqP y={110} parts={[[T`\text{pyramid}=`, wf(scene, 3, 'volume')], [T`\dfrac13`, wf(scene, 3, 'one third')], [T`\cdot\text{base area}`, wf(scene, 3, 'base area')], [T`\cdot\text{height}`, wf(scene, 3, 'height')]]} size={48} box={VOL} />
      {chipRows.map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: PANEL + (i % 3) * 295, top: 268 + Math.floor(i / 3) * 128, borderLeft: `14px solid ${TINTS[i === 4 ? 4 : i]}`, background: C.card, borderRadius: 14, padding: '2px 24px', opacity: ease(f, tAdd + 8 * i, 10) * (1 - ease(f, wf(scene, 4, 'big volume'), 12) * 0.35), whiteSpace: 'nowrap' }}>
          <Tex tex={t} size={44} />
        </div>
      ))}
      <EqP y={545} parts={[[T`\text{volume}=\dfrac13\cdot r\cdot\text{surface area}`, wf(scene, 4, 'big volume')]]} size={54} color={VOL} box={VOL} />
      <EqP y={705} parts={[[T`\text{flat twin: }\dfrac12\cdot r\cdot\text{perimeter}`, wf(scene, 4, 'surface area')]]} size={48} color={VOL} />
    </>
  );
};

const Sol2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 230, 470, 640);
  const aOut = ease(f, at(scene, 3, 0.0), 12);
  const sl = ease(f, wf(scene, 0, 'slice'), 24);
  const dv = ease(f, wf(scene, 0, 'root two'), 24);
  const tFour = wf(scene, 0, 'four');
  const fb = bump(f, tFour, tFour + 36, 10);
  const figO = 1 - ease(f, at(scene, 1, 0.0), 12);
  const triO = ease(f, at(scene, 1, 0.0), 14) * (1 - ease(f, at(scene, 2, 0.0), 12));
  const base0 = v.sp([0, 0, 0]);
  const top = v.sp(v.V);
  // net
  const netO = ease(f, at(scene, 2, 0.0), 12);
  const unfold = ease(f, wf(scene, 2, 'four'), 40);
  const NS = 170, nx = 440, ny = 560;
  const sqp: Pt[] = [[nx - NS / 2, ny - NS / 2], [nx + NS / 2, ny - NS / 2], [nx + NS / 2, ny + NS / 2], [nx - NS / 2, ny + NS / 2]];
  const TH = (NS * Math.sqrt(3)) / 2;
  const flaps: { b: [Pt, Pt]; apex: Pt }[] = [
    { b: [sqp[0], sqp[1]], apex: [nx, ny - NS / 2 - TH] },
    { b: [sqp[1], sqp[2]], apex: [nx + NS / 2 + TH, ny] },
    { b: [sqp[2], sqp[3]], apex: [nx, ny + NS / 2 + TH] },
    { b: [sqp[3], sqp[0]], apex: [nx - NS / 2 - TH, ny] },
  ];
  const swap = ease(f, wf(scene, 4, 'cancel'), 10);
  const eqOut = ease(f, at(scene, 6, 0.0), 12);
  const done = lineEnd(scene, 5);
  const same = ease(f, wf(scene, 5, 'same equation'), 14) * (1 - eqOut);
  return (
    <>
      <div style={{ opacity: 1 - aOut }}>
        <Stage>
          <Fig3D v={v} id="g2s" o={figO} slice={sl} dv={dv} flashBase={fb} ball={0.5} />
          <g opacity={triO}>
            <EquiFace cx={440} cy={760} k={240} ticks={0} labels={0} alt={ease(f, wf(scene, 1, 'height'), 20)} fillC={BALL} />
          </g>
          <g opacity={netO}>
            <polygon points={poly(sqp)} fill={SURF} fillOpacity={0.3} stroke={C.ink} strokeWidth={6} />
            {flaps.map((fl, i) => {
              const ap: Pt = [lerp(mid(fl.b[0], fl.b[1])[0], fl.apex[0], unfold), lerp(mid(fl.b[0], fl.b[1])[1], fl.apex[1], unfold)];
              return <polygon key={i} points={poly([fl.b[0], fl.b[1], ap])} fill={VOL} fillOpacity={0.2} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />;
            })}
          </g>
        </Stage>
        <TexAt x={v.sp([0.35, -0.5, 0])[0]} y={v.sp([0.35, -0.5, 0])[1]} tex="4" size={64} color={C.ink} opacity={fb} bg={false} />
        <TexAt x={top[0] + 76} y={(top[1] + base0[1]) / 2} tex={T`\sqrt2`} size={56} color={RED} opacity={dv * figO} />
        <TexAt x={440} y={760 + 56} tex="2" size={56} opacity={triO * ease(f, wf(scene, 1, 'base two'), 10)} bg={false} />
        <TexAt x={440 - 56} y={760 - 100} tex={T`\sqrt3`} size={58} color={SURF} opacity={triO * ease(f, wf(scene, 1, 'height', 0, 0), 12)} />
        <TexAt x={nx} y={ny} tex="4" size={60} color={SURF} opacity={netO} bg={false} />
        {[[nx, ny - NS / 2 - TH / 3], [nx + NS / 2 + TH / 3, ny], [nx, ny + NS / 2 + TH / 3], [nx - NS / 2 - TH / 3, ny]].map((p, i) => (
          <TexAt key={i} x={p[0]} y={p[1]} tex={T`\sqrt3`} size={50} color={VOL} opacity={netO * unfold} bg={false} />
        ))}
        <EqP y={110} parts={[[T`2\cdot2=4`, tFour]]} />
        <EqP y={215} parts={[[T`\text{volume}=\dfrac13`, wf(scene, 0, 'one third')], [T`\cdot4`, tFour], [T`\cdot\sqrt2`, wf(scene, 0, 'root two', 0, 0, 1)]]} color={VOL} box={VOL} size={54} />
        <EqP y={380} parts={[[T`\dfrac12\cdot2\cdot`, wf(scene, 1, 'half')], [T`\sqrt3`, wf(scene, 1, 'root three', 0, 0, 1)], [T`=\sqrt3`, wf(scene, 1, 'root three', 0, 0, 2)]]} />
        <EqP y={520} parts={[[T`\text{surface}=4+4\sqrt3`, wf(scene, 2, 'four plus')]]} color={SURF} box={SURF} />
      </div>
      <div>
        <EqP x={110} y={128} parts={[[T`\dfrac13\cdot r\cdot(4+4\sqrt3)`, wf(scene, 3, 'one third')], [T`=\dfrac13\cdot4\sqrt2`, wf(scene, 3, 'equals')]]} size={54} fadeAt={at(scene, 6, 0.0)} />
        <EqP x={110} y={266} parts={[[T`4+4\sqrt3=4(1+\sqrt3)`, wf(scene, 4, 'both')]]} size={52} color={SURF} fadeAt={at(scene, 6, 0.0)} />
        <div style={{ opacity: 1 - swap }}>
          <EqP x={110} y={350} parts={[[T`\dfrac13\cdot r\cdot4(1+\sqrt3)=\dfrac13\cdot4\sqrt2`, wf(scene, 4, 'one third')]]} size={54} fadeAt={at(scene, 6, 0.0)} />
        </div>
        <div style={{ opacity: swap }}>
          <EqP x={110} y={350} parts={[[T`\cancel{\dfrac13}\cdot r\cdot\cancel{4}(1+\sqrt3)=\cancel{\dfrac13}\cdot\cancel{4}\sqrt2`, wf(scene, 4, 'cancel')]]} size={54} fadeAt={at(scene, 6, 0.0)} />
        </div>
        <EqP x={110} y={492} parts={[[T`r(1+\sqrt3)=\sqrt2`, wf(scene, 4, 'then')]]} size={56} box={BALL} fadeAt={at(scene, 6, 0.0)} />
        <div style={{ opacity: same }}>
          <Pill x={973} y={385} color={VOL} style={{ fontSize: 48 }}>same row, Solution 1</Pill>
          <EqP x={1000} y={492} parts={[[T`r(1+\sqrt3)=\sqrt2`, wf(scene, 5, 'same equation')]]} size={56} box={VOL} />
        </div>
        <EqP x={110} y={612} parts={[[T`r=\dfrac{\sqrt6-\sqrt2}{2}`, wf(scene, 5, 'choice')]]} size={56} color={OK} box={OK} />
        <Answer x={780} y={690} value="B" start={done} chime={CHIME} />
      </div>
      <Chip x={1030} y={110} start={wf(scene, 6, 'when')} color={VOL} w={850}>
        <span style={{ color: VOL }}>Nice slice</span> → Solution 1
        <svg width={780} height={170} viewBox="0 0 780 170" style={{ display: 'block', marginTop: 6 }}>
          <g transform="translate(250 8)">
            <polygon points="140,10 0,150 280,150" fill={VOL} fillOpacity={0.12} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
            <circle cx={140} cy={104} r={46} fill={BALL} fillOpacity={0.3} stroke={BALL} strokeWidth={6} />
          </g>
        </svg>
      </Chip>
      <Chip x={1030} y={436} start={wf(scene, 6, 'touches')} color={BALL} w={850}>
        <span style={{ color: BALL }}>Touches every face, no nice slice</span> → Solution 2
        <svg width={780} height={190} viewBox="0 0 780 190" style={{ display: 'block', marginTop: 6 }}>
          <g transform="translate(250 10)">
            <polygon points="140,10 0,150 280,150" fill={VOL} fillOpacity={0.12} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
            <polygon points="140,10 0,150 120,110 280,150" fill="none" stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
            <circle cx={140} cy={112} r={38} fill={BALL} fillOpacity={0.3} stroke={BALL} strokeWidth={6} />
          </g>
        </svg>
      </Chip>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end: number; tag: string; y?: number; children: React.ReactNode }> = ({ start, end, tag, y = 130, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 12));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PANEL, top: y, width: 860, ...makeCard(), border: `6px solid ${RED}`, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <div style={{ display: 'inline-block', background: RED, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: 48, fontWeight: 900, marginBottom: 18 }}>{tag}</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>{children}</div>
    </div>
  );
};

const Sub: React.FC<{ children: React.ReactNode }> = ({ children }) => <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, lineHeight: 1.25 }}>{children}</div>;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const S = makeSlice(1, Math.SQRT2, 400, 480, 810);
  const BR = S.s(1, 0), BL = S.s(-1, 0), TP = S.s(0, S.H);
  const circ = (r: number, color: string, o: number, mask = false) => {
    const c = S.s(0, r);
    return o <= 0 ? null : <circle cx={c[0]} cy={c[1]} r={r * S.k} fill={color} fillOpacity={0.25} stroke={color} strokeWidth={7} opacity={o} mask={mask ? 'url(#outsideTri)' : undefined} />;
  };
  const eqO = bump(f, L(0, 0.0), L(1, 0.0), 12); // equilateral slice, same height (A)
  const a1 = bump(f, L(1, 0.0), L(2, 0.0), 12);
  const cO = bump(f, L(2, 0.0), L(3, 0.0), 12);
  const dO = bump(f, L(3, 0.0), L(5, 0.0), 12);
  const d5 = bump(f, L(5, 0.0), L(6, 0.0), 12);
  const eO = ease(f, L(6, 0.0), 12);
  const out = ease(f, wf(scene, 4, 'poke'), 14) * (1 - ease(f, L(5, 0.0), 12));
  const rA = Math.SQRT2 / 3;
  // equilateral triangle with the slice's height (trap A, first picture): half-width sqrt(2/3)
  const ew = Math.sqrt(2 / 3);
  const EL = S.s(-ew, 0), ER = S.s(ew, 0);
  // gap marks (trap A, second picture): nearest points of the small circle and the slanted sides
  const Hh = Math.SQRT2, Lh = Math.sqrt(1 + Hh * Hh);
  const nx = Hh / Lh, ny = 1 / Lh;
  const dist = (Hh - rA) / Lh;
  const gapR: [Pt, Pt] = [S.s(rA * ny * 0 + nx * rA, rA + ny * rA), S.s(nx * dist, rA + ny * dist)];
  const gapL: [Pt, Pt] = [S.s(-nx * rA, rA + ny * rA), S.s(-nx * dist, rA + ny * dist)];
  // equilateral triangle with side 2 (trap C)
  const CK = 330, cx0 = 480, cy0 = 760;
  const cL: Pt = [cx0 - CK, cy0], cR: Pt = [cx0 + CK, cy0], cT: Pt = [cx0, cy0 - CK * Math.sqrt(3)];
  const cr = (CK * Math.sqrt(3)) / 3;
  const cross = ease(f, wf(scene, 2, 'slanted'), 12);
  const bottomAt = wf(scene, 6, 'side');
  const fall = ease(f, bottomAt, 22);
  const halfY = S.s(0, S.H / 2)[1];
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <defs>
          <mask id="outsideTri" maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
            <rect x={0} y={0} width={1920} height={1080} fill="#fff" />
            <polygon points={poly([BL, BR, TP])} fill="#000" />
          </mask>
        </defs>
        {/* A, first picture: an equilateral slice of the same height */}
        {eqO > 0 && (
          <g opacity={eqO}>
            <polygon points={poly([EL, ER, TP])} fill="rgba(123,97,255,0.07)" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
            <circle cx={S.s(0, rA)[0]} cy={S.s(0, rA)[1]} r={rA * S.k} fill={BALL} fillOpacity={0.25} stroke={BALL} strokeWidth={7} />
            <Dot p={S.s(0, rA)} color={RED} />
            <Seg a={S.s(0, 0)} b={S.s(0, rA)} color={RED} width={7} dash="10 8" />
          </g>
        )}
        {/* A, second picture: our slice, the small ball leaves a gap */}
        {a1 > 0 && (
          <g opacity={a1}>
            <polygon points={poly([BL, BR, TP])} fill="rgba(123,97,255,0.07)" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
            {circ(rA, BALL, 1)}
            <Seg a={gapR[0]} b={gapR[1]} color={RED} width={9} />
            <Seg a={gapL[0]} b={gapL[1]} color={RED} width={9} />
          </g>
        )}
        {/* C */}
        {cO > 0 && (
          <g opacity={cO}>
            <polygon points={poly([cL, cR, cT])} fill="rgba(123,97,255,0.07)" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
            <circle cx={cx0} cy={cy0 - cr} r={cr} fill={BALL} fillOpacity={0.25} stroke={BALL} strokeWidth={7} />
            <g opacity={cross}>
              <line x1={mid(cR, cT)[0] + 20} y1={mid(cR, cT)[1] - 50} x2={mid(cR, cT)[0] + 100} y2={mid(cR, cT)[1] + 10} stroke={RED} strokeWidth={8} strokeLinecap="round" />
              <line x1={mid(cR, cT)[0] + 100} y1={mid(cR, cT)[1] - 50} x2={mid(cR, cT)[0] + 20} y2={mid(cR, cT)[1] + 10} stroke={RED} strokeWidth={8} strokeLinecap="round" />
              <line x1={mid(cL, cT)[0] - 20} y1={mid(cL, cT)[1] - 50} x2={mid(cL, cT)[0] - 100} y2={mid(cL, cT)[1] + 10} stroke={RED} strokeWidth={8} strokeLinecap="round" />
              <line x1={mid(cL, cT)[0] - 100} y1={mid(cL, cT)[1] - 50} x2={mid(cL, cT)[0] - 20} y2={mid(cL, cT)[1] + 10} stroke={RED} strokeWidth={8} strokeLinecap="round" />
            </g>
          </g>
        )}
        {/* D */}
        {(dO > 0 || d5 > 0) && (
          <g opacity={Math.max(dO, d5)}>
            <polygon points={poly([BL, BR, TP])} fill="rgba(123,97,255,0.07)" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
            <line x1={S.s(-0.7, S.H / 2)[0]} y1={halfY} x2={S.s(0.74, S.H / 2)[0]} y2={halfY} stroke={RED} strokeWidth={6} strokeDasharray="12 9" />
            {circ(Math.SQRT2 / 2, BALL, dO * (1 - ease(f, L(5, 0.0), 12)))}
            {circ(Math.SQRT2 / 2, RED, dO * out, true)}
            {circ(MAIN.r, BALL, ease(f, L(5, 0.0), 14))}
            <Dot p={S.s(0, MAIN.r)} color={BALL} r={11} o={ease(f, L(5, 0.0), 14)} />
            <Dot p={S.s(0, Math.SQRT2 / 2)} color={RED} r={11} o={dO * (1 - ease(f, L(5, 0.0), 12))} />
          </g>
        )}
        {/* E: the bottom side is missing, then drops in */}
        {eO > 0 && (
          <g opacity={eO}>
            <polygon points={poly([BL, BR, TP])} fill="rgba(123,97,255,0.07)" />
            <Seg a={BL} b={TP} color={C.ink} width={8} />
            <Seg a={BR} b={TP} color={C.ink} width={8} />
            {circ(Math.sqrt(6) / 3, BALL, 1)}
            {circ(Math.sqrt(6) / 3, RED, 1, true)}
            <g transform={`translate(0 ${lerp(-90, 0, fall)})`} opacity={0.4 + 0.6 * fall}>
              <Seg a={BL} b={BR} color={fall < 1 ? RED : C.ink} width={8} dash={fall < 1 ? '10 8' : undefined} />
            </g>
          </g>
        )}
      </svg>
      <TexAt x={S.s(0, rA)[0] + 64} y={S.s(0, rA / 2)[1] - 10} tex={T`\dfrac13`} size={56} color={RED} opacity={eqO} />
      <TexAt x={gapR[1][0] + 84} y={gapR[1][1] - 6} tex={T`\text{gap}`} size={52} color={RED} opacity={a1 * ease(f, wf(scene, 1, 'misses'), 12)} />
      <TexAt x={mid(cL, cR)[0]} y={cy0 + 52} tex="2" size={56} opacity={cO} bg={false} />
      <TexAt x={mid(cR, cT)[0] + 60} y={mid(cR, cT)[1] - 20} tex="2" size={56} opacity={cO} bg={false} />
      <TexAt x={mid(cL, cT)[0] - 60} y={mid(cL, cT)[1] - 20} tex="2" size={56} opacity={cO} bg={false} />
      <TexAt x={mid(cR, cT)[0] + 150} y={mid(cR, cT)[1] - 20} tex={T`\sqrt3`} size={56} color={SURF} opacity={cO * cross} bg={false} />
      <TexAt x={mid(cL, cT)[0] - 150} y={mid(cL, cT)[1] - 20} tex={T`\sqrt3`} size={56} color={SURF} opacity={cO * cross} bg={false} />
      <Text x={786} y={halfY - 32} w={200} size={48} weight={800} color={RED} style={{ opacity: Math.max(dO, d5) }}>halfway</Text>
      <Pill x={620} y={250} color={OK} style={{ fontSize: 56, opacity: d5 }}>lower ✓</Pill>
      <TrapCard start={L(0)} end={L(1, 0.0)} tag="A">
        <Tex tex={T`\dfrac13\cdot\sqrt2=\dfrac{\sqrt2}{3}`} size={60} />
        <Sub>one third of the height</Sub>
      </TrapCard>
      <TrapCard start={L(1, 0.0)} end={L(2, 0.0)} tag="A">
        <Tex tex={T`\text{our sides: }2,\ \sqrt3,\ \sqrt3`} size={52} />
        <Sub>this slice is wider, so the small ball leaves a gap</Sub>
      </TrapCard>
      <TrapCard start={L(2, 0.0)} end={L(3, 0.0)} tag="C">
        <Tex tex={T`\dfrac13\cdot\sqrt3=\dfrac{\sqrt3}{3}`} size={60} />
        <Sub>that is a slice with sides 2, 2, 2</Sub>
        <div style={{ opacity: cross }}><Tex tex={T`\text{ours: }\sqrt3,\ \sqrt3,\text{ not }2,\ 2`} size={52} color={RED} /></div>
      </TrapCard>
      <TrapCard start={L(3, 0.0)} end={L(4, 0.0)} tag="D">
        <Tex tex={T`\dfrac12\cdot\sqrt2=\dfrac{\sqrt2}{2}`} size={60} />
        <Sub>its top touches the pyramid's top</Sub>
      </TrapCard>
      <TrapCard start={L(4, 0.0)} end={L(5, 0.0)} tag="D">
        <div style={{ fontSize: 52, fontWeight: 800, color: RED, lineHeight: 1.25 }}>the red parts poke out of the sides</div>
      </TrapCard>
      <TrapCard start={L(5, 0.0)} end={L(6, 0.0)} tag="D">
        <Sub>our ball's center is lower than halfway</Sub>
      </TrapCard>
      <TrapCard start={L(6, 0.0)} end={scene.frames + 100} tag="E" y={110}>
        <Tex tex={T`\sqrt2=\dfrac12\cdot r\cdot2\sqrt3`} size={56} />
        <Tex tex={T`r=\dfrac{\sqrt2}{\sqrt3}=\dfrac{\sqrt6}{3}`} size={60} />
        <Sub>the bottom side is missing from the perimeter</Sub>
      </TrapCard>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(10, 12, 44, 520, 650);
  const t12 = wf(scene, 0, 'twelve');
  const dv = ease(f, t12, 30);
  const base0 = v.sp([0, 0, 0]);
  const top = v.sp(v.V);
  const mAB = mid(v.sp(v.A), v.sp(v.B));
  return (
    <>
      <Stage>
        <Fig3D v={v} id="gv" dv={dv} dvDot={dv} />
      </Stage>
      <TexAt x={mAB[0] + 6} y={mAB[1] + 56} tex="10" size={58} opacity={ease(f, wf(scene, 0, 'ten'), 12)} bg={false} />
      <TexAt x={base0[0] + 56} y={(base0[1] + top[1]) / 2 + 30} tex="12" size={58} color={RED} opacity={dv} />
      <div style={{ position: 'absolute', left: 1050, top: 240, width: 780, ...makeCard(), fontSize: 50, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, 6) }}>
        A new pyramid:
        <div style={{ margin: '10px 0', opacity: ease(f, wf(scene, 0, 'ten'), 12) }}>
          <Tex tex={T`\text{base side}=10`} size={58} />
        </div>
        <div style={{ margin: '10px 0', opacity: ease(f, t12, 12) }}>
          <Tex tex={T`\text{height}=12`} size={58} color={RED} />
        </div>
        <Mark on={wf(scene, 0, "square's")}>the top is above the square's center</Mark>
      </div>
    </>
  );
};

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = makeSlice(5, 12, 50, 400, 740);
  const done = lineEnd(scene, 3);
  const BR = S.s(5, 0), TP = S.s(0, 12), M = S.s(0, 0);
  const a = ease(f, wf(scene, 0, 'slice'), 14);
  const circ = ease(f, wf(scene, 3, 'one half'), 16);
  const slantMid = mid(BR, TP);
  return (
    <>
      <Stage>
        <SliceFig S={S} circle={circ} dots={circ} />
        <Seg a={M} b={TP} color={VOL} width={9} opacity={a} />
        <Seg a={M} b={BR} color={VOL} width={9} opacity={a} />
        <Seg a={BR} b={TP} color={SURF} width={9} opacity={ease(f, wf(scene, 0, 'thirteen'), 12)} />
        <RightMark v={M} a={BR} b={TP} size={24} opacity={a} />
      </Stage>
      <TexAt x={mid(M, BR)[0]} y={M[1] + 50} tex="5" size={54} color={VOL} opacity={ease(f, wf(scene, 0, 'five'), 12)} />
      <TexAt x={M[0] - 56} y={mid(M, TP)[1]} tex="12" size={54} color={VOL} opacity={ease(f, wf(scene, 0, 'twelve'), 12)} />
      <TexAt x={slantMid[0] + 62} y={slantMid[1] - 36} tex="13" size={54} color={SURF} opacity={ease(f, wf(scene, 0, 'thirteen'), 12)} />
      <EqP y={85} parts={[[T`5^2+12^2=`, wf(scene, 0, 'so the')], [T`13^2`, wf(scene, 0, 'thirteen')]]} />
      <EqP y={190} parts={[[T`\dfrac12\cdot10\cdot12=`, wf(scene, 1, 'half')], [T`60`, wf(scene, 1, 'sixty')]]} color={VOL} />
      <EqP y={330} parts={[[T`10+13+13=`, wf(scene, 2, 'perimeter')], [T`36`, wf(scene, 2, 'thirty')]]} color={SURF} />
      <EqP y={440} parts={[[T`\dfrac12\cdot r\cdot36=`, wf(scene, 3, 'one half')], [T`18r`, wf(scene, 3, 'eighteen')]]} />
      <EqP y={580} parts={[[T`18r=60`, wf(scene, 3, 'equals')]]} />
      <EqP y={680} parts={[[T`r=\dfrac{60}{18}`, wf(scene, 3, 'so r')], [T`=\dfrac{10}{3}`, wf(scene, 3, 'ten over three')]]} color={OK} box={OK} />
      <TexAt x={S.s(0, S.r)[0] + 80} y={S.s(0, S.r)[1]} tex={T`\dfrac{10}{3}`} size={52} color={BALL} opacity={circ * ease(f, done - 10, 10)} />
      <ChimeAt start={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = makeView(2, Math.SQRT2, 270, 600, 690);
  const S = makeSlice(1, Math.SQRT2, 400, 520, 790);
  const sl = ease(f, wf(scene, 0, 'slice'), 24);
  const flat = ease(f, wf(scene, 0, 'circle'), 20);
  const cardOut = fadeTo(f, at(scene, 2, 0.0));
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Stage>
          <Fig3D v={v} id="gr" o={1 - flat} slice={sl} />
          <g opacity={flat}>
            <SliceFig S={S} dots={flat} />
          </g>
        </Stage>
        <Text x={1060} y={200} w={800} size={56} weight={800} color={C.muted} style={{ opacity: ease(f, wf(scene, 0, 'turns'), 12) }}>
          ball → circle
        </Text>
        <EqP y={400} parts={[[T`\text{area}=\dfrac12\cdot r\cdot\text{perimeter}`, wf(scene, 1, 'one half')]]} size={56} color={VOL} box={VOL} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-slice': Sol1Slice,
  'sol1-sides': Sol1Sides,
  'sol1-area': Sol1Area,
  'sol1-solve': Sol1Solve,
  'sol2-split': Sol2Split,
  'sol2-solve': Sol2Solve,
  traps: Traps,
  'variant-q': VariantQ,
  try2: makePause(true),
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the pyramid with a ball inside, the ball's center marked with "?", label 2 on one edge. No answer.
export const Thumb: React.FC = () => {
  const v = makeView(2, Math.SQRT2, 240, 300, 560);
  const O = v.sp(v.O);
  const mAB = mid(v.sp(v.A), v.sp(v.B));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Halfway or', <span key="l" style={{ color: C.red }}>Lower?</span>]}>
      <svg viewBox="-40 130 840 640" style={{ width: '100%', height: '100%' }}>
        <Fig3D v={v} id="gt" edgeW={1.4} edgeLab={0} />
        <text x={O[0] + 56} y={O[1] + 8} fontFamily={NUNITO} fontWeight={900} fontSize={110} fill={C.red} paintOrder="stroke" stroke={C.bg} strokeWidth={12}>?</text>
        <text x={mAB[0] + 4} y={mAB[1] + 66} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={C.ink} paintOrder="stroke" stroke={C.bg} strokeWidth={10}>2</text>
      </svg>
    </ThumbFrame>
  );
};
