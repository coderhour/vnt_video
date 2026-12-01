import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-mirror-triangle-light';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry: lattice basis AB = (1,0), AC = (1/2, sqrt3/2); (a, b) = a AB + b AC; y up on screen ----------
const H3 = Math.sqrt(3) / 2;
type MapFn = (a: number, b: number) => Pt;
const mkmap = (ox: number, oy: number, u: number): MapFn => (a, b) => [ox + u * (a + b / 2), oy - u * H3 * b];
const px = mkmap(200, 790, 180); // the main unfolded grid (brief's px)
const px2 = mkmap(220, 800, 96); // sol1-aim: the same figure at a smaller scale so the x8 triangle fits
const rp = mkmap(210, 810, 600); // the real mirror triangle in question scenes
const pxR = mkmap(110, 790, 100); // recap backdrop

const TEAL = '#0e9f9f';
const FAM = [C.violet, C.amber, TEAL]; // family 0: lines parallel to AC (a = k), 1: parallel to AB (b = k), 2: parallel to BC (a + b = k)
const FAMN = ['AC', 'AB', 'BC'];
const SILVER = '#a9b4c8';
const GREY = '#8a91a0';
const MAG = '#d946ef';
const BCOL = TEAL;

const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const unit = (p: Pt, q: Pt): Pt => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];

type Cr = { t: number; fam: number };
/** Interior line crossings of the straight path (0,0) -> (W,H), sorted along the path. */
const crossings = (W: number, H: number): Cr[] => {
  const o: Cr[] = [];
  for (let k = 1; k < W; k++) o.push({ t: k / W, fam: 0 });
  for (let k = 1; k < H; k++) o.push({ t: k / H, fam: 1 });
  for (let k = 1; k < W + H; k++) o.push({ t: k / (W + H), fam: 2 });
  return o.sort((x, y) => x.t - y.t);
};
const CR = crossings(5, 3); // 13
const CRV = crossings(5, 2); // 11

/** The grid triangles the path passes through, in order (corner pixel lists). */
const pathTris = (W: number, H: number, map: MapFn): Pt[][] => {
  const ts = [0, ...crossings(W, H).map((c) => c.t), 1];
  return ts.slice(1).map((t1, i) => {
    const tm = (ts[i] + t1) / 2;
    const a = W * tm, b = H * tm;
    const ia = Math.floor(a), ib = Math.floor(b);
    const up = a - ia + (b - ib) < 1;
    const v = up ? [[ia, ib], [ia + 1, ib], [ia, ib + 1]] : [[ia + 1, ib], [ia + 1, ib + 1], [ia, ib + 1]];
    return v.map(([x, y]) => map(x, y));
  });
};

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 6, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} vectorEffect="non-scaling-stroke" />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = C.ink, size = 52, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; r: number; color: string; o?: number; w?: number; dash?: string }> = ({ p, r, color, o = 1, w = 6, dash }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeDasharray={dash} vectorEffect="non-scaling-stroke" />;

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; p?: number; w?: number }> = ({ a, b, color, p = 1, w = 6 }) => {
  if (p <= 0) return null;
  const e = lerp(a, b, p);
  const u = unit(a, b);
  const ang = Math.atan2(u[1], u[0]);
  const h = (s: number) => `${e[0] - 22 * Math.cos(ang + s)} ${e[1] - 22 * Math.sin(ang + s)}`;
  return (
    <g stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      {p > 0.15 && <path d={`M ${h(0.5)} L ${e[0]} ${e[1]} L ${h(-0.5)}`} />}
    </g>
  );
};

const Poly: React.FC<{ pts: Pt[]; fill: string; fo: number; stroke?: string; sw?: number; so?: number }> = ({ pts, fill, fo, stroke, sw = 4, so = 1 }) =>
  fo <= 0 && !stroke ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={fill} fillOpacity={fo} stroke={stroke ?? 'none'} strokeWidth={sw} strokeLinejoin="round" strokeOpacity={so} vectorEffect="non-scaling-stroke" />;

const GridLines: React.FC<{ W: number; H: number; map: MapFn; o: [number, number, number]; w?: [number, number, number] | number }> = ({ W, H, map, o, w = 2.5 }) => {
  const L: [Pt, Pt, number][] = [];
  for (let k = 0; k <= W; k++) L.push([map(k, 0), map(k, H), 0]);
  for (let k = 0; k <= H; k++) L.push([map(0, k), map(W, k), 1]);
  for (let k = 1; k < W + H; k++) {
    const a0 = Math.max(0, k - H), a1 = Math.min(W, k);
    L.push([map(a0, k - a0), map(a1, k - a1), 2]);
  }
  return (
    <g>
      {L.map(([p, q, fm], i) => o[fm] > 0 && <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={FAM[fm]} strokeWidth={Array.isArray(w) ? w[fm] : w} opacity={o[fm]} strokeLinecap="round" />)}
    </g>
  );
};

const Corners: React.FC<{ W: number; H: number; map: MapFn; o?: number; r?: number }> = ({ W, H, map, o = 1, r = 5 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {range((W + 1) * (H + 1)).map((i) => {
        const p = map(i % (W + 1), Math.floor(i / (W + 1)));
        return <circle key={i} cx={p[0]} cy={p[1]} r={r} fill="#5b6275" />;
      })}
    </g>
  );

/** Crossing markers: marker i pops at frame `when(i)`. */
const Markers: React.FC<{ list: { idx: number; cr: Cr }[]; W: number; H: number; map: MapFn; when: (n: number) => number; r?: number; only?: number }> = ({ list, W, H, map, when, r = 10 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {list.map(({ idx, cr }, n) => {
        const s = pop(f, when(n));
        if (f < when(n)) return null;
        const p = map(W * cr.t, H * cr.t);
        return <circle key={idx} cx={p[0]} cy={p[1]} r={r * Math.min(1.2, s)} fill={FAM[cr.fam]} stroke="#fff" strokeWidth={3} />;
      })}
    </g>
  );
};
const WithIdx = (cs: Cr[]) => cs.map((cr, idx) => ({ idx, cr }));

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; size?: number; children: React.ReactNode }> = ({ x = 1000, y, w = 880, start, out, border, size = 44, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '20px 32px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; out?: number }> = ({ x = 1000, y, tex, start, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; size?: number; children: React.ReactNode; out?: number }> = ({ x, y, start, color, size = 44, children, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const T = (s: string, size = 46) => <Tex tex={s} size={size} />;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- the real mirror triangle (lattice A=(0,0), B=(1,0), C=(0,1)) ----------
/** Real bounce path, in lattice coords: A, D, then each bounce point, ending at corner C (see verify.py). */
const ZIG: [number, number][] = [[0, 0], [5 / 8, 3 / 8], [0.4, 0], [0, 0.25], [2 / 3, 0], [7 / 8, 1 / 8], [0.8, 0], [0, 0.5], [0.8, 0.2], [7 / 8, 0], [2 / 3, 1 / 3], [0, 0.75], [0.4, 0.6], [5 / 8, 0], [0, 1]];

const NORMAL: Pt = [H3, -0.5]; // outward normal of side BC on screen

type RFP = {
  map?: MapFn; o?: number; shimmer?: number; ray?: number; glow?: number; zig?: number; zigO?: number; N?: number; K?: number;
  ticks?: number; arcs?: number; dRing?: number; cornerPulse?: number; letters?: number; sw?: number; children?: React.ReactNode;
};
/** Mirror triangle with ray A -> D, optional bounce segments, BC ticks (N parts, D after K), equal-angle arcs, corner pulses. */
const RealFig: React.FC<RFP> = ({ map = rp, o = 1, shimmer = 0, ray = 1, glow = 0, zig = 0, zigO = 1, N = 8, K = 3, ticks = 0, arcs = 0, dRing = 0, cornerPulse = 0, letters = 1, sw = 1, children }) => {
  if (o <= 0) return null;
  const A = map(0, 0), B = map(1, 0), Cc = map(0, 1);
  const Dl: [number, number] = [1 - K / N, K / N];
  const D = map(Dl[0], Dl[1]);
  const zp = ZIG.map(([a, b]) => map(a, b));
  const sh = 0.5 + 0.5 * shimmer;
  const nrm = unit(B, Cc); // along BC
  const inward: Pt = (() => { let n: Pt = [-nrm[1], nrm[0]]; if ((A[0] - D[0]) * n[0] + (A[1] - D[1]) * n[1] < 0) n = [-n[0], -n[1]]; return n; })();
  const P1 = zp[2];
  const u1 = unit(D, A), u2 = unit(D, P1);
  const ang = (v: Pt) => Math.atan2(v[1], v[0]);
  const arc = (r: number, a0: number, a1: number) => {
    let d = a1 - a0;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return `M ${D[0] + r * Math.cos(a0)} ${D[1] + r * Math.sin(a0)} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${D[0] + r * Math.cos(a0 + d)} ${D[1] + r * Math.sin(a0 + d)}`;
  };
  const arcAt = (P: Pt, r: number, a0: number, a1: number) => {
    let d = a1 - a0;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return `M ${P[0] + r * Math.cos(a0)} ${P[1] + r * Math.sin(a0)} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${P[0] + r * Math.cos(a0 + d)} ${P[1] + r * Math.sin(a0 + d)}`;
  };
  const side = (p: Pt, q: Pt) => (
    <>
      <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={SILVER} strokeWidth={18 * sw} strokeLinecap="round" />
      <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#eef3fb" strokeWidth={7 * sw} strokeLinecap="round" opacity={sh} />
    </>
  );
  return (
    <g opacity={o}>
      <defs><filter id="rfblur"><feGaussianBlur stdDeviation="7" /></filter></defs>
      <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`} fill="#f1f5fc" />
      {side(A, B)}{side(B, Cc)}{side(Cc, A)}
      {ticks > 0 && (
        <g opacity={ticks}>
          <Seg a={B} b={D} color={MAG} w={9} />
          <Seg a={D} b={Cc} color={BCOL} w={9} />
          {range(N + 1).map((i) => {
            const p = map(1 - i / N, i / N);
            return <line key={i} x1={p[0] - NORMAL[0] * 17} y1={p[1] - NORMAL[1] * 17} x2={p[0] + NORMAL[0] * 17} y2={p[1] + NORMAL[1] * 17} stroke={C.ink} strokeWidth={i === K ? 8 : 5} strokeLinecap="round" />;
          })}
          <Lbl p={off(lerp(B, D, 0.5), NORMAL[0] * 52, NORMAL[1] * 52)} text={`${K}`} color={MAG} size={56} />
          <Lbl p={off(lerp(D, Cc, 0.5), NORMAL[0] * 52, NORMAL[1] * 52)} text={`${N - K}`} color={BCOL} size={56} />
        </g>
      )}
      {range(Math.max(0, zp.length - 3)).map((k) => {
        const p = Math.max(0, Math.min(1, zig - k));
        if (p <= 0) return null;
        const a = zp[k + 1], b = zp[k + 2];
        return <Seg key={k} a={a} b={lerp(a, b, p)} color={C.blue} w={6} o={zigO * (k === 0 ? 1 : 0.9)} />;
      })}
      {ray > 0 && <>
        {glow > 0 && <line x1={A[0]} y1={A[1]} x2={lerp(A, D, ray)[0]} y2={lerp(A, D, ray)[1]} stroke={C.blue} strokeWidth={22} opacity={0.5 * glow} filter="url(#rfblur)" strokeLinecap="round" />}
        <Seg a={A} b={lerp(A, D, ray)} color={C.blue} w={7} />
      </>}
      {arcs > 0 && (
        <g opacity={arcs} fill="none" stroke={C.amber} strokeWidth={8} strokeLinecap="round">
          <line x1={D[0]} y1={D[1]} x2={D[0] + inward[0] * 190} y2={D[1] + inward[1] * 150} stroke={C.muted ?? GREY} strokeDasharray="10 9" strokeWidth={5} />
          <path d={arc(100, ang(inward), ang(u1))} strokeWidth={10} />
          <path d={arc(100, ang(inward), ang(u2))} strokeWidth={10} />
          {[u1, u2].map((u, i) => { const a = (ang(inward) + ang(u)) / 2 + (Math.abs(ang(u) - ang(inward)) > Math.PI ? Math.PI : 0); return <line key={i} x1={D[0] + 82 * Math.cos(a)} y1={D[1] + 82 * Math.sin(a)} x2={D[0] + 118 * Math.cos(a)} y2={D[1] + 118 * Math.sin(a)} strokeWidth={8} />; })}
          {/* second bounce, on AB: a wide angle, so the equal angles can be seen */}
          <line x1={P1[0]} y1={P1[1]} x2={P1[0]} y2={P1[1] - 230} stroke={GREY} strokeDasharray="10 9" strokeWidth={5} />
          <path d={arcAt(P1, 85, -Math.PI / 2, ang(unit(P1, D)))} strokeWidth={10} />
          <path d={arcAt(P1, 85, -Math.PI / 2, ang(unit(P1, zp[3])))} strokeWidth={10} />
          {[unit(P1, D), unit(P1, zp[3])].map((u, i) => { const a = (-Math.PI / 2 + ang(u)) / 2; return <line key={i} x1={P1[0] + 68 * Math.cos(a)} y1={P1[1] + 68 * Math.sin(a)} x2={P1[0] + 102 * Math.cos(a)} y2={P1[1] + 102 * Math.sin(a)} strokeWidth={8} />; })}
        </g>
      )}
      <Dot p={D} r={11} color={C.red} />
      <Ring p={D} r={34} color={C.red} o={dRing} />
      {cornerPulse > 0 && [A, B, Cc].map((p, i) => <Ring key={i} p={p} r={30 + 8 * Math.sin(cornerPulse * 6 + i)} color={C.red} o={0.85} />)}
      {letters > 0 && <>
        <Lbl p={off(A, -46, 16)} text="A" o={letters} />
        <Lbl p={off(B, 46, 16)} text="B" o={letters} />
        <Lbl p={off(Cc, 0, -48)} text="C" o={letters} />
        <Lbl p={off(D, NORMAL[0] * 56, NORMAL[1] * 56 + (ticks > 0 ? 0 : 0))} text={ticks > 0 ? '' : 'D'} o={letters} />
      </>}
      {letters > 0 && ticks > 0 && <Lbl p={off(D, -NORMAL[0] * -64 + 6, -40)} text="D" o={letters} />}
      {children}
    </g>
  );
};

// ---------- scenes ----------
const Q_TEXT = (
  <>
    A ray of light starts at corner A and hits <b>D</b> on side BC, with <b>BD : DC = 3 : 5</b>. It bounces off each side (angle in = angle out) and stops at the first corner it reaches.
    <div style={{ marginTop: 10, color: C.violet }}>How many bounces? Count D, not the stop.</div>
  </>
);
const CHOICES = ['7', '12', '13', '14', '16'];

const ChoiceRow: React.FC<{ x: number; y: number; start: number; hl?: (i: number) => number }> = ({ x, y, start, hl }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start) }}>
      {CHOICES.map((v, i) => {
        const h = hl ? hl(i) : 0;
        return (
          <div key={i} style={{ background: h > 0 ? C.primary : C.card, color: h > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '12px 18px', fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.08 * h})` }}>
            <span style={{ color: h > 0 ? '#fff' : C.muted, fontSize: 36, marginRight: 8 }}>{'ABCDE'[i]} ·</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const strike = ease(f, c(0, 0.62), 10);
  const g = 0.5 + 0.5 * Math.sin((f - c(1, 0)) / 6);
  return (
    <>
      <Stage>
        <RealFig ray={1} zig={interpolate(f, [10, 70], [0, 2], clamp)} glow={f >= c(1, 0) ? g : 0.2} ticks={0} />
      </Stage>
      <div style={{ position: 'absolute', left: 1080, top: 250, ...fadeUp(f, 6) }}>
        <div style={{ position: 'relative', background: C.card, borderRadius: 40, padding: '10px 70px', border: `10px solid ${C.red}`, boxShadow: '0 12px 40px rgba(239,67,67,0.18)' }}>
          <div style={{ fontSize: 210, fontWeight: 900, color: C.red, lineHeight: 1.1 }}>12?</div>
          <div style={{ position: 'absolute', left: 30, right: 30, top: '50%', height: 14, borderRadius: 7, background: C.red, transformOrigin: 'left', transform: `rotate(-8deg) scaleX(${strike})`, opacity: strike > 0 ? 1 : 0 }} />
        </div>
        <div style={{ fontSize: 56, fontWeight: 800, color: C.muted, marginTop: 18, textAlign: 'center' }}>bounces</div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const shim = pulse(f, c(1, 0.1), c(1, 0.9)) * (0.5 + 0.5 * Math.sin(f / 4));
  const ray = ease(f, c(2, 0.2), 24);
  const ticks = ease(f, c(3, 0.15), 14);
  const arcs = ease(f, c(4, 0.15), 14);
  const segIn = ease(f, c(4, 0.1), 16);
  const cp = pulse(f, c(5, 0.1), c(5, 0.95));
  const hl = (i: number) => pulse(f, c(7, [0.1, 0.3, 0.5, 0.68, 0.84][i]), c(7, [0.3, 0.5, 0.68, 0.84, 1.1][i]));
  return (
    <>
      <Stage>
        <RealFig shimmer={shim} ray={ray} zig={segIn * 2} zigO={0.9} glow={ray > 0.99 ? 0.5 : 0} ticks={ticks} arcs={arcs} cornerPulse={cp > 0 ? (f - c(5, 0)) / 30 : 0} />
      </Stage>
      <Card x={1000} y={130} w={880} start={c(0, 0.5)} size={38}>{Q_TEXT}</Card>
      <ChoiceRow x={1000} y={450} start={c(0, 0.8)} hl={hl} />
      <Chip x={1000} y={580} start={c(6, 0.15)} color={C.green}>D counts ✓</Chip>
      <Chip x={1380} y={580} start={c(6, 0.5)} color={C.red}>stop ✗</Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <RealFig ticks={1} zig={interpolate(f, [c(0, 0.1), c(0, 0.9)], [0, 5], clamp)} dRing={pulse(f, c(1, 0.3), c(1, 0.95))} />
      </Stage>
      <Card x={1000} y={170} w={880} start={c(0, 0.1)} size={44}>
        The light zigzags <Mark2 on={c(0, 0.55)}>until it first lands in a corner</Mark2>.
      </Card>
      <Chip x={1000} y={400} start={c(1, 0.45)} color={C.green} size={46}>bounce at D = 1</Chip>
      <Chip x={1000} y={520} start={c(1, 0.7)} color={GREY} size={46}>stop at the corner = 0</Chip>
    </>
  );
};
const Mark2: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 700 }}>{children}</span>
  );
};

const makePause = (prompt: React.ReactNode, N: number, K: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <RealFig N={N} K={K} ticks={1} />
      </Stage>
      <Text x={1440} y={140} w={800} size={50} align="center" style={fadeUp(f, 6)}>{prompt}</Text>
      <Countdown scene={scene} seconds={5} x={1440} y={640} tick={TICK} />
    </>
  );
};

// ---------- Solution 1: unfold ----------
const A0 = px(0, 0), B0 = px(1, 0), C0 = px(0, 1), D0 = px(5 / 8, 3 / 8), E0 = px(5, 3);

const Unfold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const zOut = 1 - ease(f, c(0, 0.9), 10);
  const gi = ease(f, c(0, 0.92), 12);
  // flip ABC across BC: A -> A' = px(1,1)
  const mid: Pt = lerp(B0, C0, 0.5);
  const fp = ease(f, c(2, 0.3), 30);
  const Ap: Pt = [mid[0] + (A0[0] - mid[0]) * (1 - 2 * fp), mid[1] + (A0[1] - mid[1]) * (1 - 2 * fp)];
  const X1 = px(1, 0.6);
  const GH = px(0.4, 0);
  const cont = ease(f, c(2, 0.75), 14);
  const tris = pathTris(5, 3, px);
  const grow = (k: number) => ease(f, c(5, 0.05 + (0.55 * k) / tris.length), 8);
  const gl = ease(f, c(5, 0.6), 22);
  const pathP = ease(f, c(6, 0.1), 40);
  const showSmall = f >= c(0, 0.9);
  const copyFill = f < c(5, 0) ? 0.22 * ease(f, c(2, 0.3), 10) : 0;
  const lab = (i: number) => pop(f, c(7, 0.08 + 0.1 * i));
  const baseL = gi * ease(f, c(0, 0.95), 8);
  const cornersL: [number, number, string][] = [[0, 0, 'A'], [1, 0, 'B'], [0, 1, 'C'], [1, 1, 'A'], [2, 0, 'C'], [2, 1, 'B']];
  const zs = 1 + 2.4 * (1 - ease(f, c(5, 0.02), 26));
  const P0: Pt = [346, 712], T0: Pt = [640, 520];
  const kz = (zs - 1) / 2.4;
  const Tz: Pt = [P0[0] + (T0[0] - P0[0]) * kz, P0[1] + (T0[1] - P0[1]) * kz];
  const lineY = (x: number) => 790 - ((x - 200) * 468) / 1170;
  return (
    <>
      <Stage>
        {/* L0: the messy real zigzag, big, then faded away */}
        <RealFig o={zOut} zig={interpolate(f, [c(0, 0.04), c(0, 0.85)], [0, 13], clamp)} zigO={0.55} ticks={0} letters={0.0} />
        {/* grid world */}
        <g opacity={gi} transform={`translate(${Tz[0]} ${Tz[1]}) scale(${zs}) translate(${-P0[0]} ${-P0[1]})`}>
          <GridLines W={5} H={3} map={px} o={[gl * 0.6, gl * 0.6, gl * 0.6]} w={2.5} />
          {range(tris.length).map((k) => <Poly key={k} pts={tris[k]} fill={C.blue} fo={0.2 * grow(k) * (f < c(6, 0.3) ? 1 : 0.5)} />)}
          {copyFill > 0 && <Poly pts={[B0, C0, Ap]} fill={C.violet} fo={copyFill} stroke={C.violet} sw={4} />}
          <Corners W={5} H={3} map={px} o={ease(f, c(5, 0.5), 16)} />
          {/* ABC as mirror sides */}
          <path d={`M ${A0.join(' ')} L ${B0.join(' ')} L ${C0.join(' ')} Z`} fill="#f1f5fc" stroke={SILVER} strokeWidth={9} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          {f >= c(2, 0.2) && f < c(5, 0) && <path d={`M ${B0.join(' ')} L ${C0.join(' ')} L ${Ap.join(' ')} Z`} fill={C.violet} fillOpacity={copyFill} stroke={C.violet} strokeWidth={5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />}
          {/* ghost bounce + fold line */}
          <Seg a={D0} b={GH} color={GREY} w={6} dash="12 9" o={ease(f, c(3, 0.15), 10)} />
          <Seg a={lerp(C0, B0, -0.35)} b={lerp(C0, B0, 1.35)} color={C.ink} w={4} dash="14 10" o={ease(f, c(3, 0.05), 10) * (1 - ease(f, c(5, 0), 8))} />
          <Seg a={A0} b={D0} color={C.blue} w={6} />
          <Seg a={D0} b={lerp(D0, X1, cont)} color={C.blue} w={6} />
          <Seg a={lerp(D0, X1, cont)} b={lerp(D0, E0, 0.3)} color={C.blue} w={4} o={0.0} />
          <Seg a={A0} b={lerp(A0, E0, pathP)} color={C.blue} w={6} o={pathP > 0 ? 1 : 0} />
          <Dot p={D0} r={9 / zs} color={C.red} />
          <Ring p={D0} r={30 / zs} color={C.red} o={pulse(f, c(4, 0.1), c(4, 0.9))} />
          {/* corner labels */}
          {cornersL.map(([a, b, t], i) => {
            const p = px(a, b);
            const above = p[1] < lineY(p[0]);
            const oo = i < 3 ? baseL : i === 3 ? ease(f, c(2, 0.7), 8) : lab(i);
            return <Lbl key={i} p={i === 2 ? off(p, -58 / zs, 6 / zs) : off(p, 0, above ? -40 : 46)} text={t} size={50 / zs} o={oo} />;
          })}
          <Lbl p={off(D0, (NORMAL[0] * 52) / zs, (NORMAL[1] * 52) / zs)} text="D" size={50 / zs} o={baseL} />
        </g>
      </Stage>
      {showSmall && <Card x={600} y={130} w={760} start={c(1, 0.3)} out={c(2, 0.2)} size={40}>mirror = a window to a copy</Card>}
      <Card x={560} y={130} w={820} start={c(3, 0.45)} out={c(4, 0.3)} size={40}>the bounce and its mirror image line up</Card>
      <Card x={560} y={130} w={820} start={c(4, 0.35)} out={c(5, 0.05)} size={44} border={C.red}>bounce = crossing a line</Card>
      <Card x={560} y={130} w={820} start={c(6, 0.2)} out={c(7, 0.05)} size={44}>one straight line, no bouncing</Card>
    </>
  );
};

// sol1-aim: the same figure at 96 px per unit so the x8 triangle fits
const Aim: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const m = px2;
  const s = 1 + 7 * ease(f, c(1, 0.2), 40); // scale factor 1 -> 8
  const A = m(0, 0), Bs = m(s, 0), Cs = m(0, s);
  const E = m(5, 3), D = m(5 / 8, 3 / 8);
  const bigO = ease(f, c(1, 0.05), 10);
  const hop = interpolate(f, [c(4, 0.15), c(4, 0.85)], [0, 3], clamp);
  const hopI = Math.min(2, Math.floor(hop));
  const hp: Pt = lerp(m(8 - hopI, hopI), m(7 - hopI, hopI + 1), hop - hopI >= 1 ? 1 : hop - hopI);
  const fifths = (k: number) => pop(f, c(6, 0.15 + 0.14 * k));
  const thirds = (k: number) => pop(f, c(7, 0.1 + 0.2 * k));
  const stepsO = ease(f, c(3, 0.1), 10);
  const mk = (p: Pt, t: number, col: string, len = 16) => {
    const u = unit(A, E);
    const n: Pt = [-u[1], u[0]];
    return <line key={t} x1={p[0] - n[0] * len} y1={p[1] - n[1] * len} x2={p[0] + n[0] * len} y2={p[1] + n[1] * len} stroke={col} strokeWidth={8} strokeLinecap="round" />;
  };
  return (
    <>
      <Stage>
        <defs><clipPath id="aimclip"><rect x={0} y={118} width={1920} height={730} /></clipPath></defs>
        <g clipPath="url(#aimclip)">
          <g opacity={bigO}>
            <path d={`M ${A.join(' ')} L ${Bs.join(' ')} L ${Cs.join(' ')} Z`} fill="#f1f5fc" fillOpacity={0.7} stroke={SILVER} strokeWidth={9} strokeLinejoin="round" />
          </g>
          {/* faint grid inside the parallelogram */}
          <GridLines W={5} H={3} map={m} o={[0.28, 0.28, 0.28]} w={2} />
          {/* unit triangle */}
          <path d={`M ${A.join(' ')} L ${m(1, 0).join(' ')} L ${m(0, 1).join(' ')} Z`} fill={C.blue} fillOpacity={0.25} stroke={SILVER} strokeWidth={5} />
          {/* ticks along the big side a+b = 8 */}
          {range(9).map((k) => {
            const p = m(8 - k, k);
            return stepsO * pop(f, c(3, 0.1 + 0.08 * k)) > 0 && f >= c(3, 0.1 + 0.08 * k) ? <circle key={k} cx={p[0]} cy={p[1]} r={9} fill={C.ink} /> : null;
          })}
          {/* path A -> E */}
          <Seg a={A} b={lerp(A, E, ease(f, c(2, 0.2), 30))} color={C.blue} w={6} o={f >= c(2, 0.2) ? 1 : 0} />
          {/* hop */}
          {f >= c(4, 0.1) && <>
            {[0, 1, 2].map((k) => <Arrow key={k} a={m(8 - k, k)} b={m(7 - k, k + 1)} color={C.red} p={Math.max(0, Math.min(1, hop - k))} w={5} />)}
            <Dot p={hp} r={15} color={C.red} />
          </>}
          {/* arrows 5 along AB, 3 along AC */}
          <Arrow a={off(A, 0, 26)} b={off(m(5, 0), 0, 26)} color={C.violet} p={ease(f, c(5, 0.15), 24)} />
          <Arrow a={m(5, 0)} b={E} color={C.amber} p={ease(f, c(5, 0.5), 24)} />
          {/* tick marks on the path: fifths (violet) then thirds (amber) */}
          {range(4).map((k) => f >= c(6, 0.15 + 0.14 * k) && fifths(k) > 0 && mk(lerp(A, E, (k + 1) / 5), k, C.violet))}
          {range(2).map((k) => f >= c(7, 0.1 + 0.2 * k) && thirds(k) > 0 && mk(lerp(A, E, (k + 1) / 3), 10 + k, C.amber, 22))}
          <Dot p={D} r={7} color={C.red} />
          <Dot p={E} r={9} color={C.ink} />
          <Ring p={E} r={28} color={C.green} o={pulse(f, c(7, 0.6), c(7, 1.5))} w={7} />
        </g>
        <Lbl p={off(A, -42, 16)} text="A" size={46} />
        <Lbl p={off(m(8, 0), 40, 16)} text="×8" size={46} color={C.violet} o={bigO * ease(f, c(1, 0.8), 8)} />
        <Lbl p={[640, 770]} text="5 along AB" size={48} color={C.violet} o={ease(f, c(5, 0.2), 10)} />
        <Lbl p={off(lerp(m(5, 0), E, 0.5), -160, -100)} text="3 along AC" size={48} color={C.amber} o={ease(f, c(5, 0.55), 10)} />
      </Stage>
      <Chip x={E[0] - 260} y={E[1] - 130} start={c(7, 0.7)} color={C.green} size={40}>first corner</Chip>
      <Card x={1080} y={130} w={800} start={c(1, 0.35)} size={42}>Blow up ABC ×8 from A</Card>
      <Card x={1080} y={230} w={800} start={c(3, 0.2)} size={42}>Side BC → 8 small steps</Card>
      <Card x={1080} y={330} w={800} start={c(4, 0.2)} size={42}>D → 3 steps from the B end</Card>
      <Card x={1080} y={430} w={800} start={c(5, 0.15)} size={42}>5 along AB, then 3 along AC</Card>
      <Card x={1080} y={540} w={800} start={c(6, 0.15)} size={40}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><span style={{ color: C.violet }}>AB steps whole:</span>{T('\\dfrac{1}{5},\\dfrac{2}{5},\\dfrac{3}{5},\\dfrac{4}{5}', 46)}</div>
      </Card>
      <Card x={1080} y={690} w={800} start={c(7, 0.1)} size={40}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><span style={{ color: C.amber }}>AC steps whole:</span>{T('\\dfrac{1}{3},\\dfrac{2}{3}', 46)}<span style={{ color: C.muted, fontSize: 36 }}>no match</span></div>
      </Card>
    </>
  );
};

const CountScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const t0 = c(2, 0.05), t1 = c(3, 0.9);
  const frameOf = (k: number) => (k === 0 ? c(1, 0.45) : Math.round(t0 + ((CR[k].t - 1 / 8) / (0.96 - 1 / 8)) * (t1 - t0)));
  const tdot = interpolate(f, [t0, t1], [1 / 8, 0.96], clamp);
  const dotP = f < t0 ? D0 : lerp(A0, E0, tdot);
  const n = CR.filter((_, k) => f >= frameOf(k)).length;
  const full = CR.map((cr, idx) => ({ idx, cr }));
  const ansO = ease(f, c(5, 0.82), 8);
  return (
    <>
      <Stage>
        <GridLines W={5} H={3} map={px} o={[0.45, 0.45, 0.45]} w={2.5} />
        <Corners W={5} H={3} map={px} />
        <path d={`M ${A0.join(' ')} L ${B0.join(' ')} L ${C0.join(' ')} Z`} fill="none" stroke={SILVER} strokeWidth={8} strokeLinejoin="round" />
        <Seg a={A0} b={E0} color={C.blue} w={5} />
        <Markers list={full} W={5} H={3} map={px} when={frameOf} />
        <Ring p={D0} r={26} color={C.red} o={pulse(f, c(1, 0.2), c(1, 1.0))} />
        {f >= c(1, 0.3) && <Dot p={dotP} r={13} color="#fff" />}
        {f >= c(1, 0.3) && <Ring p={dotP} r={13} color={C.blue} w={5} />}
        <Ring p={E0} r={30} color={GREY} o={ease(f, c(4, 0.15), 10)} w={7} />
        <Lbl p={off(E0, 190, -28)} text="stop," size={44} color={GREY} o={ease(f, c(4, 0.25), 10)} />
        <Lbl p={off(E0, 190, 22)} text="not a bounce" size={44} color={GREY} o={ease(f, c(4, 0.25), 10)} />
      </Stage>
      {CR.map((_, k) => (
        <Sequence key={k} from={frameOf(k)} durationInFrames={10} layout="none"><Audio src={TICK} volume={0.2} /></Sequence>
      ))}
      <Card x={560} y={130} w={760} start={c(0, 0.3)} size={42}>crossing = bounce</Card>
      <div style={{ position: 'absolute', left: 1500, top: 470, width: 380, textAlign: 'center', opacity: f >= c(1, 0.4) ? 1 - ansO : 0 }}>
        <div style={{ fontSize: 190, fontWeight: 900, color: C.ink, lineHeight: 1 }}>{n}</div>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>bounces so far</div>
      </div>
      <Answer x={1690} y={600} value="13" start={c(5, 0.82)} chime={CHIME} />
      <Text x={1690} y={735} w={380} size={52} weight={900} align="center" color={C.green} style={{ opacity: ansO }}>bounces</Text>
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const seq = (i: number) => pulse(f, c(1, 0.12 + 0.27 * i), c(1, 0.38 + 0.27 * i));
  const ac = ease(f, c(2, 0), 10) * (1 - ease(f, c(4, 0), 10));
  const ab = ease(f, c(4, 0), 10) * (1 - ease(f, c(5, 0), 10));
  const bc = ease(f, c(5, 0), 10) * (1 - ease(f, c(7, 0), 10));
  const br = [Math.max(ac, seq(0)), Math.max(ab, seq(1)), Math.max(bc, seq(2))];
  const o: [number, number, number] = [0.3 + 0.7 * br[0], 0.3 + 0.7 * br[1], 0.3 + 0.7 * br[2]];
  const w: [number, number, number] = [2.5 + 3 * br[0], 2.5 + 3 * br[1], 2.5 + 3 * br[2]];
  const list = (fm: number) => WithIdx(CR).filter((x) => x.cr.fam === fm);
  const mAC = list(0), mAB = list(1), mBC = list(2);
  const flagAC = pulse(f, c(3, 0.55), c(4, 0.1));
  const flagAB = pulse(f, c(4, 0.7), c(5, 0.1));
  const flagBC = pulse(f, c(6, 0.05), c(7, 0.1));
  const M: Pt = [916, 503];
  const zo = pulse(f, c(7, 0.1), c(8, 0.1));
  const ZC: Pt = [900, 235], ZR = 120, ZS = 5;
  const allO = ease(f, c(7, 0), 10);
  const legend = [0, 1, 2];
  return (
    <>
      <Stage>
        <GridLines W={5} H={3} map={px} o={o} w={w} />
        <Corners W={5} H={3} map={px} />
        <path d={`M ${A0.join(' ')} L ${B0.join(' ')} L ${C0.join(' ')} Z`} fill="none" stroke={SILVER} strokeWidth={8} strokeLinejoin="round" />
        <Seg a={A0} b={E0} color={C.blue} w={5} />
        <Markers list={mAC} W={5} H={3} map={px} when={(n) => c(3, 0.12 + 0.1 * n)} />
        <Markers list={mAB} W={5} H={3} map={px} when={(n) => c(4, 0.55 + 0.1 * n)} />
        <Markers list={mBC} W={5} H={3} map={px} when={(n) => c(6, 0.1 + 0.07 * n)} />
        {/* arrows for the step counts */}
        <Arrow a={off(A0, 0, 34)} b={off(px(5, 0), 0, 34)} color={C.violet} p={ease(f, c(2, 0.45), 24)} />
        <Lbl p={[lerp(A0, px(5, 0), 0.5)[0], 756]} text="5 along AB" size={48} color={C.violet} o={ease(f, c(2, 0.5), 10) * (1 - ease(f, c(4, 0), 8))} />
        <Lbl p={off(lerp(px(5, 0), E0, 0.5), 90, 0)} text="3 along AC" size={48} color={C.amber} o={ease(f, c(4, 0.1), 10) * (1 - ease(f, c(5, 0), 8))} />
        {/* lines through the end corner */}
        <Seg a={px(5, 0)} b={E0} color={C.red} w={8} dash="14 10" o={flagAC} />
        <Seg a={px(0, 3)} b={E0} color={C.red} w={8} dash="14 10" o={flagAB} />
        <Seg a={px(5.5, 2.5)} b={px(4.5, 3.5)} color={C.red} w={8} dash="14 10" o={flagBC} />
        <Ring p={E0} r={28} color={GREY} o={Math.max(flagAC, flagAB, flagBC)} w={7} />
        <Lbl p={off(E0, -150, -62)} text="end corner" size={40} color={GREY} o={Math.max(flagAC, flagAB, flagBC)} />
        {/* zoom ring on the two near crossings */}
        <Ring p={M} r={36} color={C.red} o={zo} w={5} dash="10 8" />
        {zo > 0 && (
          <g opacity={zo}>
            <defs><clipPath id="zclip"><circle cx={ZC[0]} cy={ZC[1]} r={ZR} /></clipPath></defs>
            <circle cx={ZC[0]} cy={ZC[1]} r={ZR + 6} fill="#fff" stroke={C.ink} strokeWidth={6} />
            <g clipPath="url(#zclip)">
              <g transform={`translate(${ZC[0]} ${ZC[1]}) scale(${ZS}) translate(${-M[0]} ${-M[1]})`}>
                <GridLines W={5} H={3} map={px} o={[1, 1, 1]} w={0.9} />
                <Seg a={A0} b={E0} color={C.blue} w={1.2} />
                {CR.filter((x) => x.t === 3 / 5 || x.t === 5 / 8).map((x) => {
                  const p = px(5 * x.t, 3 * x.t);
                  return <circle key={x.t} cx={p[0]} cy={p[1]} r={2.8} fill={FAM[x.fam]} stroke="#fff" strokeWidth={0.8} />;
                })}
              </g>
            </g>
          </g>
        )}
      </Stage>
      {/* legend */}
      {legend.map((i) => (
        <div key={i} style={{ position: 'absolute', left: 1510, top: 130 + i * 62, display: 'flex', alignItems: 'center', gap: 16, ...fadeUp(f, c(1, 0.08 + 0.27 * i)) }}>
          <div style={{ width: 54, height: 12, borderRadius: 6, background: FAM[i] }} />
          <Tex tex={`\\parallel ${FAMN[i]}`} size={52} color={FAM[i]} />
        </div>
      ))}
      <Eq x={1510} y={330} start={c(3, 0.3)} size={54} tex={`${cl(C.violet, '5-1=4')}`} />
      <Eq x={1510} y={395} start={c(4, 0.7)} size={54} tex={`${cl(C.amber, '3-1=2')}`} />
      <Eq x={1510} y={460} start={c(6, 0.05)} size={54} tex={`${cl(TEAL, '5+3=8')}`} />
      <Eq x={1510} y={525} start={c(6, 0.45)} size={54} tex={`${cl(TEAL, '8-1=7')}`} />
      <Eq x={600} y={135} start={c(8, 0.35)} size={66} color={C.green} tex={'4+2+7=13'} />
      <Answer x={1700} y={722} value="13" start={c(8, 0.82)} chime={CHIME} />
      <Card x={1040} y={150} w={440} start={c(7, 0.55)} size={36} out={c(8, 0.1)}>different lines meet only at a corner</Card>
      <Card x={560} y={130} w={820} start={c(9, 0.4)} size={42} border={C.primary}>big numbers → count by family</Card>
      <div style={{ position: 'absolute', left: ZC[0] - 40, top: 0, opacity: 0 * allO }} />
    </>
  );
};

// ---------- Traps ----------
const TrapCard: React.FC<{ y: number; start: number; v: string; sum: string; why: string }> = ({ y, start, v, sum, why }) => (
  <Card x={1450} y={y} w={440} start={start} border={C.red} size={40}>
    <div style={{ fontSize: 52, fontWeight: 900, color: C.red, lineHeight: 1.05 }}>{v}</div>
    <div style={{ fontSize: 38, fontWeight: 800, whiteSpace: 'nowrap' }}>{sum}<span style={{ color: C.muted, fontWeight: 700 }}> {why}</span></div>
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const bcOnly = ease(f, c(2, 0.3), 12);
  const full = WithIdx(CR);
  const nonBC = full.filter((x) => x.cr.fam !== 2);
  const t3 = pulse(f, c(3, 0.2), c(4, 0.05));
  const collapse = ease(f, c(4, 0.3), 14);
  const end = E0;
  return (
    <>
      <Stage>
        <GridLines W={5} H={3} map={px} o={[0.3, 0.3, 0.3]} w={2.5} />
        <Corners W={5} H={3} map={px} />
        <path d={`M ${A0.join(' ')} L ${B0.join(' ')} L ${C0.join(' ')} Z`} fill="none" stroke={SILVER} strokeWidth={8} strokeLinejoin="round" />
        <Seg a={A0} b={E0} color={C.blue} w={5} />
        {/* non-BC markers fade out in trap A */}
        <g opacity={1 - bcOnly}>
          <Markers list={nonBC} W={5} H={3} map={px} when={() => 0} />
        </g>
        <Markers list={full.filter((x) => x.cr.fam === 2)} W={5} H={3} map={px} when={() => 0} />
        {/* B . 12: D flashes as the forgotten bounce */}
        <Ring p={D0} r={30} color={C.red} o={pulse(f, c(0, 0.25), c(0, 0.95)) * (f < c(1, 0) ? 1 : 0)} w={8} />
        <Lbl p={off(D0, 78, 40)} text="forgot" size={44} color={C.red} o={pulse(f, c(0, 0.3), c(0, 0.95))} />
        {/* D . 14: the stop counted as a bounce */}
        <Ring p={E0} r={32} color={C.red} o={pulse(f, c(1, 0.3), c(1, 0.95))} w={8} />
        <Lbl p={off(E0, 0, -52)} text="+1 ?" size={46} color={C.red} o={pulse(f, c(1, 0.35), c(1, 0.95))} />
        {/* E . 16: three lines through the end corner, collapsing into one stop */}
        {[0, 1, 2].map((fm) => {
          const dir: Pt = fm === 0 ? unit(px(5, 0), px(5, 3)) : fm === 1 ? unit(px(0, 3), px(5, 3)) : unit(px(5.5, 2.5), px(4.5, 3.5));
          const len = 90 * (1 - collapse);
          return <Seg key={fm} a={off(end, -dir[0] * len, -dir[1] * len)} b={off(end, dir[0] * len, dir[1] * len)} color={FAM[fm]} w={9} o={t3 > 0 || (f >= c(3, 0.2) && f < c(4, 0.5)) ? 1 : 0} />;
        })}
        <Ring p={E0} r={30} color={GREY} o={Math.max(ease(f, c(4, 0.3), 12), 0)} w={7} />
        <Lbl p={off(E0, 0, -52)} text="1 stop" size={44} color={GREY} o={ease(f, c(4, 0.45), 10)} />
      </Stage>
      <TrapCard y={110} start={c(0, 0.3)} v="B · 12" sum="13 − 1" why="forgot D" />
      <TrapCard y={270} start={c(1, 0.3)} v="D · 14" sum="13 + 1" why="the stop" />
      <TrapCard y={430} start={c(2, 0.3)} v="A · 7" sum="7" why="lines ∥ BC only" />
      <TrapCard y={590} start={c(3, 0.3)} v="E · 16" sum="5+3+8" why="corner ×3" />
    </>
  );
};

// ---------- Variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <RealFig N={7} K={2} ticks={ease(f, c(0, 0.3), 14)} />
      </Stage>
      <Card x={1000} y={170} w={880} start={c(0, 0.5)} size={46}>
        BD : DC = <b style={{ color: MAG }}>2</b> : <b style={{ color: BCOL }}>5</b>
      </Card>
      <Card x={1000} y={330} w={880} start={c(1, 0.2)} size={44}>How many bounces? Count D, not the stop.</Card>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const E2 = px(5, 2);
  const full = WithIdx(CRV);
  const pathP = ease(f, c(0, 0.1), 30);
  const house = (p: Pt, o: number) => o <= 0 ? null : (
    <g opacity={o} transform={`translate(${p[0] + 62} ${p[1] - 10})`}>
      <path d="M -26 8 L 0 -22 L 26 8 L 18 8 L 18 30 L -18 30 L -18 8 Z" fill={C.green} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
    </g>
  );
  return (
    <>
      <Stage>
        <GridLines W={5} H={2} map={px} o={[0.45, 0.45, 0.45]} w={2.5} />
        <Corners W={5} H={2} map={px} />
        <path d={`M ${A0.join(' ')} L ${B0.join(' ')} L ${C0.join(' ')} Z`} fill="none" stroke={SILVER} strokeWidth={8} strokeLinejoin="round" />
        <Seg a={A0} b={lerp(A0, E2, pathP)} color={C.blue} w={5} />
        <Arrow a={off(A0, 0, 34)} b={off(px(5, 0), 0, 34)} color={C.violet} p={ease(f, c(0, 0.3), 24)} />
        <Arrow a={px(5, 0)} b={E2} color={C.amber} p={ease(f, c(0, 0.6), 20)} />
        <Lbl p={[lerp(A0, px(5, 0), 0.5)[0], 756]} text="5 along AB" size={48} color={C.violet} o={ease(f, c(0, 0.35), 10)} />
        <Lbl p={off(lerp(px(5, 0), E2, 0.5), 135, 0)} text="2 along AC" size={48} color={C.amber} o={ease(f, c(0, 0.65), 10)} />
        <Markers list={full.filter((x) => x.cr.fam === 0)} W={5} H={2} map={px} when={(n) => c(2, 0.05 + 0.06 * n)} />
        <Markers list={full.filter((x) => x.cr.fam === 1)} W={5} H={2} map={px} when={(n) => c(2, 0.3 + 0.06 * n)} />
        <Markers list={full.filter((x) => x.cr.fam === 2)} W={5} H={2} map={px} when={(n) => c(2, 0.4 + 0.05 * n)} />
        <Ring p={E2} r={28} color={C.green} o={ease(f, c(3, 0.2), 10)} w={7} />
        <Lbl p={off(E2, 0, -52)} text="A" size={56} color={C.green} o={ease(f, c(3, 0.25), 10)} />
        {house(E2, ease(f, c(3, 0.45), 10))}
      </Stage>
      <Card x={560} y={150} w={720} start={c(1, 0.2)} out={c(3, 0.3)} size={44}>5 and 2: no common factor</Card>
      <Card x={560} y={150} w={720} start={c(0, 0.1)} out={c(1, 0.1)} size={44}>Blow up ABC ×7 from A</Card>
      <Eq x={1350} y={100} start={c(2, 0.1)} size={54} tex={cl(C.violet, '5-1=4')} />
      <Eq x={1350} y={170} start={c(2, 0.25)} size={54} tex={cl(C.amber, '2-1=1')} />
      <Eq x={1350} y={240} start={c(2, 0.38)} size={54} tex={cl(TEAL, '5+2=7')} />
      <Eq x={1350} y={310} start={c(2, 0.5)} size={54} tex={cl(TEAL, '7-1=6')} />
      <Eq x={1350} y={400} start={c(2, 0.68)} size={56} color={C.green} tex={'4+1+6=11'} />
      <Answer x={1690} y={640} value="11" start={c(2, 0.86)} chime={CHIME} />
      <Card x={560} y={150} w={720} start={c(3, 0.45)} size={44} border={C.green}>a copy of A: back home!</Card>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <g opacity={0.55}>
          <GridLines W={5} H={3} map={pxR} o={[0.5, 0.5, 0.5]} w={2} />
          <Seg a={pxR(0, 0)} b={pxR(5, 3)} color={C.blue} w={5} />
          <path d={`M ${pxR(0, 0).join(' ')} L ${pxR(1, 0).join(' ')} L ${pxR(0, 1).join(' ')} Z`} fill="none" stroke={SILVER} strokeWidth={6} />
        </g>
      </Stage>
      <Card x={900} y={170} w={950} start={c(0, 0.2)} size={62} border={C.primary}>
        <span style={{ color: C.primary }}>Flip</span> the shape, not the light.
      </Card>
      <Card x={900} y={400} w={950} start={c(1, 0.2)} size={46}>
        <div style={{ fontWeight: 900 }}>bounces = line crossings</div>
        <div style={{ color: C.violet, marginTop: 8 }}>count each family, then add</div>
      </Card>
      <SignOff start={c(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('BD : DC = 3 : 5. How many bounces?', 8, 3),
  'sol1-unfold': Unfold,
  'sol1-aim': Aim,
  'sol1-count': CountScene,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('BD : DC = 2 : 5. How many bounces?', 7, 2),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): mirror triangle, ray A -> D, then the first 3 bounce segments fading out, a "?"; never the count.
export const Thumb: React.FC = () => {
  const m = mkmap(50, 610, 560);
  const A = m(0, 0), B = m(1, 0), Cc = m(0, 1), D = m(5 / 8, 3 / 8);
  const z = [D, m(0.4, 0), m(0, 0.25), m(2 / 3, 0)];
  const out: Pt = lerp(z[2], z[3], 0.85);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Many', <span style={{ color: C.violet }}>Bounces?</span>]}>
      <svg viewBox="0 0 700 660" style={{ width: '100%', height: '100%' }}>
        <defs>
          <filter id="tb"><feGaussianBlur stdDeviation="8" /></filter>
          <linearGradient id="fadeg" gradientUnits="userSpaceOnUse" x1={D[0]} y1={D[1]} x2={out[0]} y2={out[1]}>
            <stop offset="0" stopColor={C.blue} stopOpacity="1" />
            <stop offset="1" stopColor={C.blue} stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`} fill="#f1f5fc" stroke={SILVER} strokeWidth={24} strokeLinejoin="round" />
        <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`} fill="none" stroke="#eef3fb" strokeWidth={9} strokeLinejoin="round" />
        {/* BC cut into 8 parts */}
        {range(9).map((i) => {
          const p = m(1 - i / 8, i / 8);
          return <line key={i} x1={p[0] - NORMAL[0] * 20} y1={p[1] - NORMAL[1] * 20} x2={p[0] + NORMAL[0] * 20} y2={p[1] + NORMAL[1] * 20} stroke={C.ink} strokeWidth={i === 3 ? 9 : 6} strokeLinecap="round" />;
        })}
        <line x1={A[0]} y1={A[1]} x2={D[0]} y2={D[1]} stroke={C.blue} strokeWidth={26} opacity={0.5} filter="url(#tb)" strokeLinecap="round" />
        <line x1={A[0]} y1={A[1]} x2={D[0]} y2={D[1]} stroke={C.blue} strokeWidth={11} strokeLinecap="round" />
        <path d={`M ${D.join(' ')} L ${z[1].join(' ')} L ${z[2].join(' ')} L ${out.join(' ')}`} fill="none" stroke="url(#fadeg)" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={D[0]} cy={D[1]} r={14} fill={C.red} />
        <text x={m(0.2, 0.62)[0]} y={m(0.2, 0.62)[1]} fontFamily={NUNITO} fontWeight={900} fontSize={150} fill={C.red} textAnchor="middle" dominantBaseline="central">?</text>
        <text x={A[0] - 4} y={A[1] + 52} fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={C.ink} textAnchor="middle">A</text>
        <text x={B[0] + 6} y={B[1] + 52} fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={C.ink} textAnchor="middle">B</text>
        <text x={Cc[0]} y={Cc[1] - 38} fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={C.ink} textAnchor="middle">C</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
