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

// ---------- 2D maths-coordinate primitives (y up) ----------
export type XY = [number, number];
export type Vw = { cx: number; cy: number; S: number };
export const S3 = Math.sqrt(3);
export const P = (v: Vw, p: XY): XY => [v.cx + v.S * p[0], v.cy - v.S * p[1]];
export const rot = (p: XY, th: number): XY => [p[0] * Math.cos(th) - p[1] * Math.sin(th), p[0] * Math.sin(th) + p[1] * Math.cos(th)];
export const pt = (p: XY, q: XY, k: number): XY => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];

const vis = (f: number, a: number, b: number, d = 8) => (f < a - 1 || f >= b ? 0 : ease(f, a, d) * (1 - ease(f, b - d, d)));

export const Seg: React.FC<{ v: Vw; p: XY; q: XY; color: string; sw?: number; a?: number; b?: number; dur?: number; dash?: string; op?: number }> = ({ v, p, q, color, sw = 8, a = 0, b = INF, dur = 14, dash, op = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b);
  if (o <= 0) return null;
  const e = pt(p, q, ease(f, a, dur));
  const [x1, y1] = P(v, p), [x2, y2] = P(v, e);
  return <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={dash} opacity={o * op} />;
};

export const Poly: React.FC<{ v: Vw; pts: XY[]; fill?: string; fo?: number; stroke?: string; sw?: number; a?: number; b?: number; dash?: string; op?: number; clip?: string }> = ({ v, pts, fill = 'none', fo = 0.25, stroke = 'none', sw = 6, a = 0, b = INF, dash, op = 1, clip }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b);
  if (o <= 0) return null;
  const d = pts.map((p) => P(v, p).join(',')).join(' ');
  return <polygon points={d} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={dash} opacity={o * op} clipPath={clip} />;
};

export const Dot: React.FC<{ v: Vw; p: XY; r?: number; fill: string; stroke?: string; sw?: number; a?: number; b?: number; op?: number }> = ({ v, p, r = 14, fill, stroke = '#fff', sw = 4, a = 0, b = INF, op = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, a, b, 6);
  if (o <= 0) return null;
  const [x, y] = P(v, p);
  return <circle cx={x} cy={y} r={r * (0.6 + 0.4 * pop(f, a))} fill={fill} stroke={stroke} strokeWidth={sw} opacity={o * op} />;
};

/** Expanding ring (a pulse) around p. */
export const Pulse: React.FC<{ v: Vw; p: XY; color: string; a: number; r0?: number; r1?: number; dur?: number }> = ({ v, p, color, a, r0 = 16, r1 = 54, dur = 26 }) => {
  const f = useCurrentFrame();
  if (f < a || f > a + dur) return null;
  const k = ease(f, a, dur);
  const [x, y] = P(v, p);
  return <circle cx={x} cy={y} r={r0 + (r1 - r0) * k} fill="none" stroke={color} strokeWidth={8} opacity={1 - k * 0.9} />;
};

/** Right-angle square at p with arms along math directions d1, d2. */
export const RightMark: React.FC<{ v: Vw; p: XY; d1: XY; d2: XY; color?: string; a?: number; b?: number; size?: number }> = ({ v, p, d1, d2, color = C.ink, a = 0, b = INF, size = 24 }) => {
  const [x, y] = P(v, p);
  const u = (d: XY): XY => { const l = Math.hypot(d[0], d[1]); return [(d[0] / l) * size, (-d[1] / l) * size]; };
  const [u1, u2] = [u(d1), u(d2)];
  return (
    <Sh a={a} b={b} d={6}>
      <path d={`M${x + u1[0]},${y + u1[1]} L${x + u1[0] + u2[0]},${y + u1[1] + u2[1]} L${x + u2[0]},${y + u2[1]}`} fill="none" stroke={color} strokeWidth={5} strokeLinejoin="round" />
    </Sh>
  );
};

/** n small bars across the midpoint of segment p–q (equal-length / midpoint ticks). */
export const Tick: React.FC<{ v: Vw; p: XY; q: XY; n?: number; color?: string; a?: number; b?: number; at?: number; len?: number }> = ({ v, p, q, n = 1, color = C.ink, a = 0, b = INF, at: k = 0.5, len = 15 }) => {
  const [x1, y1] = P(v, p), [x2, y2] = P(v, q);
  const mx = x1 + (x2 - x1) * k, my = y1 + (y2 - y1) * k;
  const l = Math.hypot(x2 - x1, y2 - y1) || 1;
  const dx = (x2 - x1) / l, dy = (y2 - y1) / l;
  const nx = -dy, ny = dx;
  return (
    <Sh a={a} b={b} d={6}>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 9;
        return <line key={i} x1={mx + dx * o - nx * len} y1={my + dy * o - ny * len} x2={mx + dx * o + nx * len} y2={my + dy * o + ny * len} stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </Sh>
  );
};

/** Half-plane {x : (x − m)·n > 0} clipped to the disc of radius `rad` about O. */
export const Half: React.FC<{ v: Vw; m: XY; n: XY; rad?: number; color: string; fo?: number; a?: number; b?: number }> = ({ v, m, n, rad = 2, color, fo = 0.14, a = 0, b = INF }) => {
  const [cx, cy] = P(v, [0, 0]);
  const id = `clip-${v.cx}-${v.cy}-${v.S}`;
  const t: XY = [-n[1], n[0]];
  const big = 8;
  const pts: XY[] = [
    [m[0] - t[0] * big, m[1] - t[1] * big], [m[0] + t[0] * big, m[1] + t[1] * big],
    [m[0] + t[0] * big + n[0] * big, m[1] + t[1] * big + n[1] * big], [m[0] - t[0] * big + n[0] * big, m[1] - t[1] * big + n[1] * big],
  ];
  return (
    <>
      <defs><clipPath id={id}><circle cx={cx} cy={cy} r={v.S * rad} /></clipPath></defs>
      <Poly v={v} pts={pts} fill={color} fo={fo} a={a} b={b} clip={`url(#${id})`} />
    </>
  );
};

export const Circ: React.FC<{ v: Vw; r?: number; color?: string; sw?: number; fill?: string; fo?: number; a?: number; b?: number; dash?: string }> = ({ v, r = 2, color = C.ink, sw = 4, fill = 'none', fo = 0.2, a = -40, b = INF, dash }) => {
  const [x, y] = P(v, [0, 0]);
  return <Sh a={a} b={b}><circle cx={x} cy={y} r={v.S * r} fill={fill} fillOpacity={fo} stroke={color} strokeWidth={sw} strokeDasharray={dash} /></Sh>;
};

// ---------- the figure ----------
export const CA: XY = [0, 2], CB: XY = [-S3, -1], CCc: XY = [S3, -1];
export const CORN: XY[] = [CA, CB, CCc];
export const CNAME = ['A', 'B', 'C'];
export const MIDP: XY[] = [[0, 1], [-S3 / 2, -0.5], [S3 / 2, -0.5]]; // midpoints of OA, OB, OC
export const NRM: XY[] = [[0, 1], [-S3 / 2, -0.5], [S3 / 2, -0.5]]; // unit directions O -> corner
export const ZA: XY = [0, -2], ZB: XY = [S3, 1], ZC: XY = [-S3, 1]; // flipped triangle A', B', C'
export const ZONE: XY[] = [ZA, ZB, ZC];
export const LAB: XY[] = [[0.44, 2.13], [-2.1, -1.21], [2.1, -1.21]];

/** Bisector of O–corner i, drawn `ext` past the circle. */
export const bisEnds = (i: number, ext = 0.4): [XY, XY] => {
  const m = MIDP[i], n = NRM[i];
  const t: XY = [-n[1], n[0]];
  const h = S3 + ext;
  return [[m[0] - t[0] * h, m[1] - t[1] * h], [m[0] + t[0] * h, m[1] + t[1] * h]];
};
export const Bis: React.FC<{ v: Vw; i: number; a?: number; b?: number; sw?: number; color?: string; dur?: number }> = ({ v, i, a = -40, b = INF, sw = 8, color = VIO, dur = 18 }) => {
  const [p, q] = bisEnds(i);
  return <Seg v={v} p={p} q={q} color={color} sw={sw} a={a} b={b} dur={dur} />;
};

/** Circle, optional inscribed triangle ABC, red corners with labels, green O. */
export const Base: React.FC<{ v: Vw; tri?: number; ops?: number[]; labels?: boolean; a?: number; ring?: boolean; dots?: boolean; oPos?: XY }> = ({ v, tri = 1, ops = [1, 1, 1], labels = true, a = -40, ring = true, dots = true, oPos = [0, -0.3] }) => {
  const [ox, oy] = P(v, [0, 0]);
  return (
    <>
      {ring && <Circ v={v} a={a} />}
      {tri > 0 && <Poly v={v} pts={CORN} stroke={C.ink} sw={5} a={a} op={tri} />}
      {CORN.map((p, i) => dots && <Dot key={i} v={v} p={p} r={15} fill={RED} a={a} op={ops[i]} />)}
      {labels && CORN.map((p, i) => <SvgText key={i} x={P(v, LAB[i])[0]} y={P(v, LAB[i])[1]} a={a} size={56} color={RED} italic>{CNAME[i]}</SvgText>)}
      <Dot v={v} p={[0, 0]} r={17} fill={GRN} a={a} />
      <SvgText x={ox + oPos[0] * v.S} y={oy - oPos[1] * v.S} a={a} size={52} color="#0a9a66" italic>O</SvgText>
    </>
  );
};
