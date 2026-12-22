import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const INF = 1e9;
export const GRN = C.primary;
export const VIO = C.violet;
export const RED = C.red;
export const BLU = C.blue;
export const ORA = C.amber;
export const GREY = '#9aa3b5';
export const T = String.raw;

// ---------- 3D (oblique: x right, y depth, z up) ----------
export type V3 = [number, number, number];
export type Vw = { cx: number; cy: number; S: number };
export const pr = (p: V3, v: Vw): [number, number] => [v.cx + v.S * (p[0] + 0.5 * p[1]), v.cy - v.S * (p[2] + 0.35 * p[1])];
export const lerpVw = (a: Vw, b: Vw, k: number): Vw => ({ cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k, S: a.S + (b.S - a.S) * k });
const TOWARD: V3 = [0.5, -1, 0.35]; // direction toward the viewer
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export const STANDING: V3[] = [[1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0]];
export const FRONT_BACK: V3[] = [[1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1]];
export const SIDE_SIDE: V3[] = [[0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1]];
export const MIDS: V3[] = [...STANDING, ...FRONT_BACK, ...SIDE_SIDE];
export const M_IDX = 1; // M = (1,-1,0)
export const M: V3 = [1, -1, 0];
export const TOP4 = [4, 6, 8, 10]; // (1,0,1) (-1,0,1) (0,1,1) (0,-1,1)
export const CORNERS: V3[] = [];
for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) CORNERS.push([x, y, z]);

/** The 12 rhombic faces of the gem: tip, little-cube corner, tip, little-cube corner. */
export const gemFaceFor = (r: V3): V3[] => {
  const nz = [0, 1, 2].filter((i) => r[i] !== 0);
  const k = [0, 1, 2].find((i) => r[i] === 0) as number;
  const [i, j] = nz;
  const tip = (a: number): V3 => { const v: V3 = [0, 0, 0]; v[a] = r[a]; return v; };
  const cor = (s: number): V3 => { const v: V3 = [0, 0, 0]; v[i] = r[i] / 2; v[j] = r[j] / 2; v[k] = s / 2; return v; };
  return [tip(i), cor(1), tip(j), cor(-1)];
};
export const GEM: V3[][] = MIDS.map(gemFaceFor);

export const box = (lo: V3, hi: V3): V3[][] => {
  const p = (x: number, y: number, z: number): V3 => [x ? hi[0] : lo[0], y ? hi[1] : lo[1], z ? hi[2] : lo[2]];
  return [
    [p(0, 0, 0), p(1, 0, 0), p(1, 1, 0), p(0, 1, 0)], [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)],
    [p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)], [p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)],
    [p(0, 0, 0), p(0, 1, 0), p(0, 1, 1), p(0, 0, 1)], [p(1, 0, 0), p(1, 1, 0), p(1, 1, 1), p(1, 0, 1)],
  ];
};
export const LITTLE = box([-0.5, -0.5, -0.5], [0.5, 0.5, 0.5]);

const RING: [number, number][] = [[0.5, 0.5], [-0.5, 0.5], [-0.5, -0.5], [0.5, -0.5]];
/** Pyramid on face (axis a, sign s) of the little cube with its apex at apexVal*s on that axis; shift moves the whole pyramid outward. */
export const pyr = (a: number, s: number, apexVal: number, withBase = false, shift = 0): V3[][] => {
  const b = (a + 1) % 3, c = (a + 2) % 3;
  const mk = (av: number, u: number, w: number): V3 => { const v: V3 = [0, 0, 0]; v[a] = av * s + shift * s; v[b] = u; v[c] = w; return v; };
  const base = RING.map(([u, w]) => mk(0.5, u, w));
  const ap = mk(apexVal, 0, 0);
  const f: V3[][] = base.map((q, i) => [ap, q, base[(i + 1) % 4]]);
  if (withBase) f.push(base);
  return f;
};
export const PYR_ORDER: [number, number][] = [[0, 1], [0, -1], [1, -1], [1, 1], [2, 1], [2, -1]]; // right, left, front, back, top, bottom
export const OCTA: V3[][] = (() => {
  const f: V3[][] = [];
  for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) f.push([[sx, 0, 0], [0, sy, 0], [0, 0, sz]]);
  return f;
})();
export const DOUBLE: V3[][] = (() => {
  const base: V3[] = [[1, 1, 0], [-1, 1, 0], [-1, -1, 0], [1, -1, 0]];
  const f: V3[][] = [];
  for (const z of [1, -1]) base.forEach((q, i) => f.push([[0, 0, z], q, base[(i + 1) % 4]]));
  return f;
})();
/** Diamond tube |u|+|w|<1 along axis a (a = 2: up-down). */
export const tubeRings = (a: number): V3[][] => {
  const b = (a + 1) % 3, c = (a + 2) % 3;
  return [-1, 1].map((e) => [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([u, w]) => { const v: V3 = [0, 0, 0]; v[a] = e; v[b] = u; v[c] = w; return v; }));
};
export const tubeFaces = (a: number): V3[][] => {
  const [r0, r1] = tubeRings(a);
  const f: V3[][] = [r0, r1];
  for (let i = 0; i < 4; i++) f.push([r0[i], r0[(i + 1) % 4], r1[(i + 1) % 4], r1[i]]);
  return f;
};

// ---------- fading wrappers ----------
export const Sh: React.FC<{ a?: number; b?: number; d?: number; children: React.ReactNode }> = ({ a = 0, b = INF, d = 10, children }) => {
  const f = useCurrentFrame();
  if (f < a - 1 || f >= b) return null;
  return <g opacity={ease(f, a, d) * (1 - ease(f, b - d, d))}>{children}</g>;
};

export const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

export const Tx: React.FC<{ x: number; y: number; a?: number; b?: number; size?: number; color?: string; weight?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, a = 0, b = INF, size = 48, color = C.ink, weight = 800, w, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const p = ease(f, a, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translate(${center ? '-50%' : '0'}, ${(1 - p) * 14}px)`, opacity: p * (1 - ease(f, b - 7, 7)), whiteSpace: w ? 'normal' : 'nowrap', fontSize: size, fontWeight: weight, lineHeight: 1.2, color }}>
      {children}
    </div>
  );
};

export const Q: React.FC<{ x: number; y: number; a?: number; b?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, a = 0, b = INF, tex, size = 64, color = C.ink, center = false }) => (
  <Tx x={x} y={y} a={a} b={b} center={center} weight={800} color={color}><Tex tex={tex} size={size} color={color} /></Tx>
);

export const Chip: React.FC<{ x: number; y: number; a?: number; b?: number; color: string; soft?: boolean; size?: number; w?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, a = 0, b = INF, color, soft = false, size = 50, w, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const p = pop(f, a);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, a, 6) * (1 - ease(f, b - 7, 7)),
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: w ? 36 : 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, lineHeight: 1.2, whiteSpace: w ? 'normal' : 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

export const CardBox: React.FC<{ x: number; y: number; w: number; h: number; a?: number; b?: number; color?: string }> = ({ x, y, w, h, a = 0, b = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, a, 8) * (1 - ease(f, b - 7, 7)) }} />;
};

export const SvgText: React.FC<{ x: number; y: number; a?: number; b?: number; size?: number; color?: string; italic?: boolean; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, a = 0, b = INF, size = 48, color = C.ink, italic = false, anchor = 'middle', children }) => (
  <Sh a={a} b={b} d={8}>
    <text x={x} y={y} fontSize={size} fontWeight={900} fontStyle={italic ? 'italic' : 'normal'} fill={color} textAnchor={anchor} dominantBaseline="central" stroke="#fff" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">{children}</text>
  </Sh>
);

// ---------- 3D primitives ----------
export const Edges: React.FC<{ vw: Vw; color?: string; a?: number; b?: number; extra?: number }> = ({ vw, color = C.ink, a = -20, b = INF }) => {
  const sw = Math.max(3, vw.S / 44);
  const hid: V3 = [-1, 1, -1];
  const lines: React.ReactNode[] = [];
  CORNERS.forEach((p, i) => CORNERS.forEach((q, j) => {
    if (j <= i) return;
    const diff = [0, 1, 2].filter((k) => p[k] !== q[k]).length;
    if (diff !== 1) return;
    const dashed = (p.every((v, k) => v === hid[k])) || q.every((v, k) => v === hid[k]);
    const [x1, y1] = pr(p, vw), [x2, y2] = pr(q, vw);
    lines.push(<line key={`${i}-${j}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dashed ? `${sw * 2} ${sw * 2.2}` : undefined} opacity={dashed ? 0.55 : 1} />);
  }));
  return <Sh a={a} b={b} d={4}>{lines}</Sh>;
};

export const Line3: React.FC<{ vw: Vw; p: V3; q: V3; a?: number; b?: number; color?: string; sw?: number; dash?: string; dur?: number }> = ({ vw, p, q, a = 0, b = INF, color = C.ink, sw = 5, dash, dur = 16 }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const k = ease(f, a, dur);
  const [x1, y1] = pr(p, vw), [x2, y2] = pr(q, vw);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, b - 8, 8)} />;
};

export const Poly3: React.FC<{ vw: Vw; pts: V3[]; fill?: string; fo?: number; stroke?: string; sw?: number; dash?: string; a?: number; b?: number; d?: number }> = ({ vw, pts, fill = 'none', fo = 0.25, stroke, sw = 4, dash, a = 0, b = INF, d = 10 }) => (
  <Sh a={a} b={b} d={d}>
    <polygon points={pts.map((p) => pr(p, vw).join(',')).join(' ')} fill={fill} fillOpacity={fo} stroke={stroke ?? 'none'} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />
  </Sh>
);

/** A convex solid: draws only the faces turned toward the viewer (translucent, so no tangle). `k` scales it about O. */
export const Solid: React.FC<{ vw: Vw; faces: V3[][]; fill?: string; fo?: number; stroke?: string; sw?: number; dash?: string; k?: number; a?: number; b?: number; d?: number }> = ({
  vw, faces, fill = GRN, fo = 0.25, stroke, sw = 3, dash, k = 1, a = 0, b = INF, d = 10,
}) => {
  const all = faces.flat();
  const c: V3 = [0, 1, 2].map((i) => all.reduce((s, p) => s + p[i], 0) / all.length) as V3;
  const vis = faces.filter((fc) => {
    let n = cross(sub(fc[1], fc[0]), sub(fc[2], fc[0]));
    if (Math.abs(n[0]) + Math.abs(n[1]) + Math.abs(n[2]) < 1e-9) return false;
    if (dot(n, sub(fc[0], c)) < 0) n = [-n[0], -n[1], -n[2]];
    return dot(n, TOWARD) > 1e-9;
  });
  return (
    <Sh a={a} b={b} d={d}>
      {vis.map((fc, i) => (
        <polygon key={i} points={fc.map((p) => pr([p[0] * k, p[1] * k, p[2] * k], vw).join(',')).join(' ')} fill={fill} fillOpacity={fo} stroke={stroke ?? fill} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" />
      ))}
    </Sh>
  );
};

/** Wire diamond tube (rings + 4 long edges). */
export const WireTube: React.FC<{ vw: Vw; axis: number; color: string; a?: number; b?: number }> = ({ vw, axis, color, a = 0, b = INF }) => {
  const [r0, r1] = tubeRings(axis);
  const sw = Math.max(4, vw.S / 36);
  const poly = (r: V3[]) => r.map((p) => pr(p, vw).join(',')).join(' ');
  return (
    <Sh a={a} b={b} d={12}>
      <polygon points={poly(r0)} fill="none" stroke={color} strokeWidth={sw} strokeLinejoin="round" />
      <polygon points={poly(r1)} fill="none" stroke={color} strokeWidth={sw} strokeLinejoin="round" />
      {r0.map((p, i) => { const [x1, y1] = pr(p, vw), [x2, y2] = pr(r1[i], vw); return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={sw} />; })}
    </Sh>
  );
};

export const Rivals: React.FC<{ vw: Vw; idx?: number[]; op?: (i: number, f: number) => number; pulse?: (i: number, f: number) => number; color?: string; big?: number }> = ({ vw, idx, op, pulse, color = RED, big = -1 }) => {
  const f = useCurrentFrame();
  const r0 = vw.S / 16;
  return (
    <>
      {(idx ?? MIDS.map((_, i) => i)).map((i) => {
        const o = op ? op(i, f) : 1;
        if (o <= 0.01) return null;
        const [x, y] = pr(MIDS[i], vw);
        const pu = pulse ? pulse(i, f) : 0;
        const r = r0 * (i === big ? 1.45 : 1) + pu * r0 * 0.9;
        return (
          <g key={i} opacity={o}>
            {pu > 0.02 && <circle cx={x} cy={y} r={r + 10} fill="none" stroke={color} strokeWidth={5} opacity={pu} />}
            <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={3} />
          </g>
        );
      })}
    </>
  );
};

export const ODot: React.FC<{ vw: Vw; label?: boolean }> = ({ vw, label = true }) => {
  const [x, y] = pr([0, 0, 0], vw);
  const r = vw.S / 14;
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={GRN} stroke="#fff" strokeWidth={3} />
      {label && <SvgText x={x - r - 16} y={y - r - 8} size={Math.max(40, vw.S / 4.5)} color="#0a9a66" italic>O</SvgText>}
    </g>
  );
};

export const Dot3: React.FC<{ vw: Vw; p: V3; r?: number; fill?: string; stroke?: string; a?: number; b?: number }> = ({ vw, p, r = 10, fill = RED, stroke = '#fff', a = 0, b = INF }) => {
  const [x, y] = pr(p, vw);
  return <Sh a={a} b={b} d={6}><circle cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth={3} /></Sh>;
};

export const Ring3: React.FC<{ vw: Vw; p: V3; r?: number; color?: string; a?: number; b?: number }> = ({ vw, p, r = 24, color = RED, a = 0, b = INF }) => {
  const [x, y] = pr(p, vw);
  return <Sh a={a} b={b} d={6}><circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={6} /></Sh>;
};

// ---------- 2D panels ----------
export type M2 = (x: number, y: number) => [number, number];
export const mk2 = (cx: number, cy: number, u: number): M2 => (x, y) => [cx + u * x, cy - u * y];
export const Frame2: React.FC<{ m: M2; a?: number; b?: number }> = ({ m, a = 0, b = INF }) => {
  const [x0, y0] = m(-1, 1), [x1, y1] = m(1, -1);
  return <Sh a={a} b={b} d={10}><rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#fff" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" /></Sh>;
};
export const Poly2: React.FC<{ m: M2; pts: [number, number][]; fill?: string; fo?: number; stroke?: string; sw?: number; dash?: string; a?: number; b?: number }> = ({ m, pts, fill = 'none', fo = 0.25, stroke, sw = 5, dash, a = 0, b = INF }) => (
  <Sh a={a} b={b} d={10}><polygon points={pts.map(([x, y]) => m(x, y).join(',')).join(' ')} fill={fill} fillOpacity={fo} stroke={stroke ?? 'none'} strokeWidth={sw} strokeDasharray={dash} strokeLinejoin="round" /></Sh>
);
export const Seg2: React.FC<{ m: M2; p: [number, number]; q: [number, number]; color?: string; sw?: number; dash?: string; a?: number; b?: number; dur?: number }> = ({ m, p, q, color = C.ink, sw = 6, dash, a = 0, b = INF, dur = 16 }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  const k = ease(f, a, dur);
  const [x1, y1] = m(...p), [x2, y2] = m(...q);
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={1 - ease(f, b - 8, 8)} />;
};
export const Dot2: React.FC<{ m: M2; p: [number, number]; r?: number; fill?: string; stroke?: string; sw?: number; a?: number; b?: number; ring?: boolean }> = ({ m, p, r = 13, fill = RED, stroke = '#fff', sw = 3, a = 0, b = INF }) => {
  const [x, y] = m(...p);
  return <Sh a={a} b={b} d={6}><circle cx={x} cy={y} r={r} fill={fill} stroke={stroke} strokeWidth={sw} /></Sh>;
};
export const DIAMOND: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
export const LSQ: [number, number][] = [[0.5, 0.5], [-0.5, 0.5], [-0.5, -0.5], [0.5, -0.5]];

/** A cube view panel: square, diamond, rival dots at its corners, little square + rings. */
export const View2: React.FC<{ m: M2; u: number; label?: string; labelSize?: number; a?: number; b?: number; diamond?: boolean; fill?: boolean; rivals?: [number, number][]; faded?: [number, number][]; little?: boolean; rings?: number; ringsAt?: number; edge?: string; labelAbove?: boolean }> = ({
  m, u, label, labelSize = 44, a = 0, b = INF, diamond = true, fill = false, rivals = [[1, 1], [-1, 1], [-1, -1], [1, -1]], faded = [], little = false, rings = INF, edge = GRN, labelAbove = false,
}) => {
  const [cx, cy] = m(0, 0);
  return (
    <>
      <Frame2 m={m} a={a} b={b} />
      {diamond && <Poly2 m={m} pts={DIAMOND} fill={fill ? GRN : 'none'} fo={0.2} stroke={edge} sw={6} a={a + 4} b={b} />}
      {little && <Poly2 m={m} pts={LSQ} fill={VIO} fo={0.22} stroke={VIO} sw={5} a={a + 4} b={b} />}
      {rivals.map((p, i) => <Dot2 key={i} m={m} p={p} r={Math.max(9, u / 10)} a={a} b={b} />)}
      {faded.map((p, i) => <Sh key={i} a={a} b={b}><circle cx={m(...p)[0]} cy={m(...p)[1]} r={Math.max(9, u / 10) + 3} fill="#fff" stroke={RED} strokeWidth={3} opacity={0.4} /></Sh>)}
      {little && LSQ.map((p, i) => <Sh key={i} a={rings} b={b} d={6}><circle cx={m(...p)[0]} cy={m(...p)[1]} r={Math.max(14, u / 6)} fill="none" stroke={RED} strokeWidth={5} /></Sh>)}
      <Dot2 m={m} p={[0, 0]} r={Math.max(9, u / 10)} fill={GRN} a={a} b={b} />
      {label && <SvgText x={cx} y={labelAbove ? cy - u - 38 : cy + u + 38} size={labelSize} a={a} b={b} color={C.muted}>{label}</SvgText>}
    </>
  );
};
