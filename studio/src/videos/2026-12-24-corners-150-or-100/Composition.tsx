import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-corners-150-or-100';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // 150 / 160 corners and the small turns
const OK = C.green;
const VIO = C.violet; // 100 / 70 corners and the big turns
const AMB = '#f5a623';
const RED = C.red;
const MET = '#8d9ab3';
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- geometry ----------
type P = [number, number];
const D2R = Math.PI / 180;
const dir = (h: number): P => [Math.cos(h * D2R), Math.sin(h * D2R)];
const add = (a: P, b: P, k = 1): P => [a[0] + b[0] * k, a[1] + b[1] * k];
const unit = (a: P, b: P): P => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
};
const nrm = (a: P): P => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
const f1 = (x: number) => x.toFixed(1);

/** Convex polygon from its turns (degrees, turn at vertex i) and edge lengths; edge i runs V_i -> V_i+1 with heading heads[i]. */
const mkPoly = (turns: number[], L: number[]) => {
  const n = turns.length;
  const heads: number[] = [];
  let cur = 0;
  for (let i = 0; i < n; i++) {
    if (i > 0) cur += turns[i];
    heads.push(cur);
  }
  const V: P[] = [[0, 0]];
  for (let i = 0; i < n - 1; i++) V.push(add(V[i], dir(heads[i]), L[i]));
  return { turns, L, heads, V, n };
};
type Poly = ReturnType<typeof mkPoly>;
// corners 150,100,150,100,150,100,150: four 150s and three 100s (edge lengths solved so the polygon closes)
const SEV = mkPoly([30, 80, 30, 80, 30, 80, 30], [1.26, 1.51, 1.54, 1.53, 1.52, 1.25406, 1.21084]);
// corners 160,70,160,160,160,160,70,160,160: seven 160s and two 70s
const NIN = mkPoly([20, 110, 20, 20, 20, 20, 110, 20, 20], [1.53, 1.34, 1.22, 1.43, 1.23, 1.3, 1.6, 1.50886, 1.58204]);

/** The piece of the outline with four visible corners: half of the edge before V0, V0..V3, half of the edge after V3. */
const chainOf = (p: Poly): P[] => {
  const e0 = add(p.V[0], dir(p.heads[p.n - 1]), -p.L[p.n - 1] * 0.5);
  const e1 = add(p.V[3], dir(p.heads[3]), p.L[3] * 0.5);
  return [e0, p.V[0], p.V[1], p.V[2], p.V[3], e1];
};
const CH7 = chainOf(SEV);
const CH9 = chainOf(NIN);

type Mapper = (p: P) => P;
const bbox = (pts: P[]) => {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
};
/** px-per-unit mapper that centres the points' bounding box on (cx, cy). */
const place = (pts: P[], cx: number, cy: number, s: number): Mapper => {
  const b = bbox(pts);
  const mx = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2;
  return (p) => [cx + (p[0] - mx) * s, cy + (p[1] - my) * s];
};
const fitBox = (pts: P[], cx: number, cy: number, w: number, h: number): Mapper => {
  const b = bbox(pts);
  return place(pts, cx, cy, Math.min(w / (b.x1 - b.x0), h / (b.y1 - b.y0)));
};

/** Wedge between two directions a, b (unit vectors) at v. */
const wedgePath = (v: P, a: P, b: P, R: number) => {
  const sw = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0;
  const p1 = add(v, a, R), p2 = add(v, b, R);
  return `M${f1(v[0])},${f1(v[1])} L${f1(p1[0])},${f1(p1[1])} A${R},${R} 0 0 ${sw} ${f1(p2[0])},${f1(p2[1])} Z`;
};
const arcPath = (v: P, a: P, b: P, R: number) => {
  const sw = a[0] * b[1] - a[1] * b[0] > 0 ? 1 : 0;
  const p1 = add(v, a, R), p2 = add(v, b, R);
  return `M${f1(p1[0])},${f1(p1[1])} A${R},${R} 0 0 ${sw} ${f1(p2[0])},${f1(p2[1])}`;
};
const colOf = (deg: number) => (deg >= 120 ? GRN : VIO);

// ---------- building blocks ----------
const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} opacity={opacity}>{children}</svg>
);

/** Children are shown (fading in and out) between frames `from` and `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(f, from, 8) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Lbl: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

/** One equation whose parts fade in at their own frames (a total shows only when said). */
const Parts: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; end?: number }> = ({ x, y, parts, size = 60, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={Math.max(56, size)} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; soft?: boolean; center?: boolean; size?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, soft = false, center = false, size = 50, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Cross: React.FC<{ x: number; y: number; start: number; r?: number; color?: string }> = ({ x, y, start, r = 30, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 10);
  return (
    <Svg>
      <g stroke={color} strokeWidth={12} strokeLinecap="round" opacity={p}>
        <line x1={x - r} y1={y - r} x2={x - r + 2 * r * p} y2={y - r + 2 * r * p} />
        <line x1={x + r} y1={y - r} x2={x + r - 2 * r * p} y2={y - r + 2 * r * p} />
      </g>
    </Svg>
  );
};
const Tick: React.FC<{ x: number; y: number; start: number; r?: number }> = ({ x, y, start, r = 30 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <Svg opacity={ease(f, start, 8)}>
      <path d={`M${x - r},${y} L${x - r * 0.3},${y + r * 0.8} L${x + r},${y - r * 0.8}`} stroke={OK} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};

/** Answer chime at the end of a reveal line. */
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const lineEnd = (s: Scene, i: number) => at(s, i, 1) - 8;

// ---------- the figure ----------
const Cloud: React.FC<{ p: P; k?: number }> = ({ p, k = 1 }) => (
  <g fill="#c9cfdc">
    {([[0, 0, 40], [-34, 14, 30], [32, 16, 32], [8, -28, 30], [-12, 30, 26]] as [number, number, number][]).map(([dx, dy, r], i) => (
      <circle key={i} cx={p[0] + dx * k} cy={p[1] + dy * k} r={r * k} />
    ))}
  </g>
);

/** The open piece: four visible corners (pts[1..4]) with tags; the two ends run into grey clouds. */
const Chain: React.FC<{ pts: P[]; degs: number[]; R?: number; tag1?: number; tag2?: number; tagSize?: number; pulses?: number[]; sw?: number; cloudK?: number }> = ({
  pts, degs, R = 52, tag1 = INF, tag2 = INF, tagSize = 64, pulses = [], sw = 12, cloudK = 1,
}) => {
  const f = useCurrentFrame();
  return (
    <Svg>
      <polyline points={pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ')} fill="none" stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
      <Cloud p={pts[0]} k={cloudK} />
      <Cloud p={pts[5]} k={cloudK} />
      {[1, 2, 3, 4].map((i) => {
        const v = pts[i], a = unit(v, pts[i - 1]), b = unit(v, pts[i + 1]);
        const col = colOf(degs[i - 1]);
        const pl = pulses[i - 1] ?? -999;
        const pk = f >= pl && f < pl + 24 ? Math.sin(((f - pl) / 24) * Math.PI) : 0;
        const r = R * (1 + 0.45 * pk);
        const tagT = degs[i - 1] >= 120 ? tag1 : tag2;
        const out = nrm([-(a[0] + b[0]), -(a[1] + b[1])]);
        return (
          <g key={i}>
            <path d={wedgePath(v, a, b, r)} fill={col} fillOpacity={0.4 + 0.3 * pk} />
            <path d={arcPath(v, a, b, r)} fill="none" stroke={col} strokeWidth={9} />
            {f >= tagT && (
              <text x={v[0] + out[0] * (R + tagSize * 0.95)} y={v[1] + out[1] * (R + tagSize * 0.95)} textAnchor="middle" dominantBaseline="middle" fontSize={tagSize} fontWeight={900} fill={col} stroke="#f6f7fb" strokeWidth={10} paintOrder="stroke" opacity={ease(f, tagT, 8)}>{degs[i - 1]}°</text>
            )}
          </g>
        );
      })}
    </Svg>
  );
};

const NotToScale: React.FC<{ x: number; y: number; start?: number }> = ({ x, y, start = 0 }) => (
  <Lbl x={x} y={y} start={start} size={48} color={C.muted} weight={700}>not to scale</Lbl>
);

/** A closed polygon drawn on over frames [start, start+dur]; `corners` colours the wedges one after another. */
const Closed: React.FC<{ pts: P[]; degs: number[]; start: number; dur?: number; R?: number; sw?: number; tags?: boolean; tagSize?: number; wedgeAt?: number }> = ({
  pts, degs, start, dur = 40, R = 38, sw = 11, tags = false, tagSize = 52, wedgeAt,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const n = pts.length;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])},${f1(p[1])}`).join(' ') + ' Z';
  let per = 0;
  for (let i = 0; i < n; i++) per += Math.hypot(pts[(i + 1) % n][0] - pts[i][0], pts[(i + 1) % n][1] - pts[i][1]);
  const p = ease(f, start, dur);
  const w0 = wedgeAt ?? start + dur;
  return (
    <Svg>
      <path d={d} fill="none" stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" strokeDasharray={per} strokeDashoffset={per * (1 - p)} />
      {pts.map((v, i) => {
        const a = unit(v, pts[(i + n - 1) % n]), b = unit(v, pts[(i + 1) % n]);
        const col = colOf(degs[i]);
        const o = ease(f, w0 + i * 5, 8);
        const out = nrm([-(a[0] + b[0]), -(a[1] + b[1])]);
        return (
          <g key={i} opacity={o}>
            <path d={wedgePath(v, a, b, R)} fill={col} fillOpacity={0.45} />
            <path d={arcPath(v, a, b, R)} fill="none" stroke={col} strokeWidth={8} />
            {tags && <text x={v[0] + out[0] * (R + tagSize * 0.9)} y={v[1] + out[1] * (R + tagSize * 0.9)} textAnchor="middle" dominantBaseline="middle" fontSize={tagSize} fontWeight={900} fill={col} stroke="#f6f7fb" strokeWidth={9} paintOrder="stroke">{degs[i]}°</text>}
          </g>
        );
      })}
    </Svg>
  );
};

/** A turn at v: the straight-on extension (dashed) and the turn wedge. */
const TurnMark: React.FC<{ v: P; din: P; dout: P; color: string; start: number; end?: number; label?: React.ReactNode; R?: number; ext?: number; size?: number; lo?: P }> = ({
  v, din, dout, color, start, end = INF, label, R = 64, ext = 100, size = 56, lo = [0, 0],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 8, 8));
  const q = add(v, din, ext);
  const lab0 = add(v, nrm([din[0] + dout[0], din[1] + dout[1]]), R + 62);
  const lab: P = [lab0[0] + lo[0], lab0[1] + lo[1]];
  return (
    <Svg opacity={o}>
      <line x1={v[0]} y1={v[1]} x2={q[0]} y2={q[1]} stroke={MET} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" />
      <path d={wedgePath(v, din, dout, R)} fill={color} fillOpacity={0.4} />
      <path d={arcPath(v, din, dout, R)} fill="none" stroke={color} strokeWidth={9} />
      {label !== undefined && (
        <text x={lab[0]} y={lab[1]} textAnchor="middle" dominantBaseline="middle" fontSize={size} fontWeight={900} fill={color} stroke="#f6f7fb" strokeWidth={10} paintOrder="stroke">{label}</text>
      )}
    </Svg>
  );
};

/** An arrow walking along `pts` (u = 0..1 of the path); its heading turns smoothly at each corner. */
const Walker: React.FC<{ pts: P[]; u: number; closed?: boolean }> = ({ pts, u, closed = false }) => {
  const path = closed ? [...pts, pts[0]] : pts;
  const seg: { a: P; b: P; len: number; ang: number }[] = [];
  for (let i = 0; i + 1 < path.length; i++) {
    const len = Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1]);
    seg.push({ a: path[i], b: path[i + 1], len, ang: Math.atan2(path[i + 1][1] - path[i][1], path[i + 1][0] - path[i][0]) });
  }
  const total = seg.reduce((s, x) => s + x.len, 0);
  let s = Math.max(0, Math.min(1, u)) * total;
  const s0 = s;
  let pos: P = path[0];
  for (const x of seg) {
    if (s <= x.len) { pos = add(x.a, unit(x.a, x.b), s); break; }
    s -= x.len;
    pos = x.b;
  }
  let ang = seg[0].ang, acc = 0;
  const W = 40;
  for (let k = 1; k < seg.length; k++) {
    acc += seg[k - 1].len;
    let dl = seg[k].ang - seg[k - 1].ang;
    while (dl > Math.PI) dl -= 2 * Math.PI;
    while (dl < -Math.PI) dl += 2 * Math.PI;
    ang += dl * Math.max(0, Math.min(1, (s0 - (acc - W)) / (2 * W)));
  }
  return (
    <Svg>
      <g transform={`translate(${f1(pos[0])},${f1(pos[1])}) rotate(${f1(ang / D2R)})`}>
        <polygon points="30,0 -18,-24 -8,0 -18,24" fill={AMB} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
      </g>
    </Svg>
  );
};

// ---------- the lap circle ----------
type Slice = { a0: number; deg: number; color: string; from: number; to?: number; over?: boolean };
const slicePath = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p0: P = [cx + r * Math.cos((a0 - 90) * D2R), cy + r * Math.sin((a0 - 90) * D2R)];
  const p1: P = [cx + r * Math.cos((a1 - 90) * D2R), cy + r * Math.sin((a1 - 90) * D2R)];
  return `M${cx},${cy} L${f1(p0[0])},${f1(p0[1])} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${f1(p1[0])},${f1(p1[1])} Z`;
};
const Lap: React.FC<{ cx: number; cy: number; r?: number; start: number; end?: number; slices: Slice[]; label?: string; labelAt?: number; labelColor?: string; gap?: [number, number, number] }> = ({
  cx, cy, r = 150, start, end = INF, slices, label, labelAt = INF, labelColor = C.ink, gap,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Svg opacity={ease(f, start, 10) * (1 - ease(f, end - 8, 8))}>
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={AMB} strokeWidth={12} />
      {slices.map((s, i) => {
        if (f < s.from || (s.to !== undefined && f >= s.to)) return null;
        const o = ease(f, s.from, 8) * (s.to !== undefined ? 1 - ease(f, s.to - 6, 6) : 1);
        return <path key={i} d={slicePath(cx, cy, r - 6, s.a0, s.a0 + s.deg)} fill={s.color} fillOpacity={s.over ? 0.6 : 0.85} stroke={s.over ? RED : '#fff'} strokeWidth={s.over ? 7 : 4} opacity={o} />;
      })}
      {gap && f >= gap[0] && f < gap[1] && (
        <path d={slicePath(cx, cy, r - 6, gap[2], gap[2] + 30)} fill="none" stroke={RED} strokeWidth={7} strokeDasharray="12 9" opacity={ease(f, gap[0], 8)} />
      )}
      {label && f >= labelAt && (
        <text x={cx} y={cy + 4} textAnchor="middle" dominantBaseline="middle" fontSize={72} fontWeight={900} fill={labelColor} stroke="#fff" strokeWidth={10} paintOrder="stroke" opacity={ease(f, labelAt, 8)}>{label}</text>
      )}
    </Svg>
  );
};

// ---------- question card, choices ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; text: React.ReactNode }> = ({ x, y, w, size, text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '26px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 4) }}>
      {text}
    </div>
  );
};
const PROMPT = (
  <>Every interior angle of a convex polygon is either <b style={{ color: GRN }}>150°</b> or <b style={{ color: VIO }}>100°</b>, and it has at least one angle of each size. How many sides does it have?</>
);
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[] }> = ({ x, y, size = 48, pulses = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, 8) }}>
      {[5, 6, 7, 8, 12].map((c, i) => {
        const pl = pulses[i] ?? -999;
        const pk = f >= pl && f < pl + 22 ? Math.sin(((f - pl) / 22) * Math.PI) : 0;
        return (
          <div key={c} style={{ background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, transform: `scale(${1 + 0.12 * pk})`, border: `4px solid ${pk > 0.05 ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size * 0.75, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const DEG7 = [150, 100, 150, 100];

// ---------- intro ----------
const IC: P = [960, 430], QC: P = [400, 505];
const Intro: SceneComponent = () => {
  const m = place(CH7, IC[0], IC[1], 205);
  const pts = CH7.map(m);
  return (
    <>
      <Chain pts={pts} degs={DEG7} R={54} pulses={[18, 46, 74, 102]} />
      <NotToScale x={IC[0] - 60} y={400} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const m = place(CH7, lerp(IC[0], QC[0], k), lerp(IC[1], QC[1], k), lerp(205, 150, k));
  const pts = CH7.map(m);
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Chain pts={pts} degs={DEG7} R={lerp(54, 46, k)} tag1={L(2, 0.35)} tag2={L(2, 0.8)} tagSize={60} />
      <NotToScale x={QC[0] - 40} y={455} start={26} />
      <QCard x={820} y={130} w={1040} size={50} text={PROMPT} />
      <Chip x={820} y={700} start={L(3, 0.35)} color={C.ink} soft>at least one of each</Chip>
      <ChoiceRow x={820} y={560} size={48} pulses={[L(4, 0.2), L(4, 0.4), L(4, 0.55), L(4, 0.7), L(4, 0.85)]} />
    </>
  );
};

// ---------- asked ----------
const DENT: P[] = [[0, 0], [2, 0], [2, 1.5], [1, 0.55], [0, 1.5]];
const CONV: P[] = [[0, 0.3], [1.5, 0], [2, 1.1], [0.4, 1.6]];
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const md = place(DENT, 480, 330, 130), mc = place(CONV, 1290, 330, 130);
  const dp = DENT.map(md), cp = CONV.map(mc);
  const poly = (ps: P[]) => ps.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ');
  return (
    <>
      <Svg>
        <polygon points={poly(dp)} fill="none" stroke={C.ink} strokeWidth={11} strokeLinejoin="round" />
      </Svg>
      <Win from={L(0, 0.35)}>
        <Svg>
          <polygon points={poly(cp)} fill="none" stroke={C.ink} strokeWidth={11} strokeLinejoin="round" />
        </Svg>
      </Win>
      <Cross x={dp[3][0]} y={dp[3][1] - 10} start={L(0, 0.25)} r={34} />
      <Lbl x={480} y={450} start={L(0, 0.3)} color={RED} size={54}>a dent</Lbl>
      <Lbl x={1290} y={450} start={L(0, 0.6)} color={OK} size={54}>no dents</Lbl>
      {/* loose corner pieces with counters */}
      <Win from={L(1, 0.1)}>
        <Svg>
          {([[330, 150, GRN], [1080, 100, VIO]] as [number, number, string][]).map(([x, deg, col]) => {
            const a = dir(-90 - deg / 2), b = dir(-90 + deg / 2), v: P = [x, 800];
            return (
              <g key={deg}>
                <path d={wedgePath(v, a, b, 70)} fill={col} fillOpacity={0.4} />
                <line x1={v[0]} y1={v[1]} x2={v[0] + a[0] * 120} y2={v[1] + a[1] * 120} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
                <line x1={v[0]} y1={v[1]} x2={v[0] + b[0] * 120} y2={v[1] + b[1] * 120} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
                <path d={arcPath(v, a, b, 70)} fill="none" stroke={col} strokeWidth={9} />
              </g>
            );
          })}
        </Svg>
      </Win>
      <Eq x={480} y={690} start={L(1, 0.35)} tex={T`? \times ${gc('150^\\circ')}`} size={64} />
      <Eq x={1230} y={690} start={L(1, 0.6)} tex={T`? \times ${vc('100^\\circ')}`} size={64} />
    </>
  );
};

// ---------- pause ----------
const Pause: SceneComponent = ({ scene }) => {
  const m = place(CH7, 1170, 650, 95);
  return (
    <>
      <QCard x={60} y={130} w={1180} size={46} text={PROMPT} />
      <ChoiceRow x={60} y={520} size={48} />
      <Chain pts={CH7.map(m)} degs={DEG7} R={30} tagSize={48} sw={9} cloudK={0.6} />
      <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const m = place(CH7, 460, 470, 180);
  const pts = CH7.map(m);
  const hd = SEV.heads, n = SEV.n;
  // corner k (1..4) is vertex V(k-1): coming in along heading din, leaving along dout
  const din = (k: number) => dir(hd[(k - 2 + n) % n]);
  const dout = (k: number) => dir(hd[k - 1]);
  const tm = (k: number, color: string, start: number, label: React.ReactNode, end = T0, lo?: P) => (
    <TurnMark lo={lo} key={`${k}-${start}`} v={pts[k]} din={din(k)} dout={dout(k)} color={color} start={start} end={end} label={label} />
  );
  const v1 = pts[2];
  const a1 = unit(v1, pts[1]), b1 = unit(v1, pts[3]);
  const walk = ease(f, L(0, 0.3), L(0, 0.98) - L(0, 0.3));
  // table
  const COLX = [80, 340, 690, 1020];
  const rowY = (k: number) => 245 + k * 112;
  const T0 = L(5, 0);
  const TEND = L(10, 0);
  const dim = (k: number) => (k === 2 ? 1 : 1 - 0.75 * ease(f, L(9, 0.1), 14));
  const rowsWin = (k: number, children: React.ReactNode) => (
    <div key={k} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: dim(k) }}>{children}</div>
  );
  const CX = 1620, CY = 610;
  const v3 = (a0: number, from: number, to?: number): Slice[] => [
    ...[0, 1, 2].map((i) => ({ a0: a0 + i * 80, deg: 80, color: VIO, from: from + i * 5, to })),
  ];
  return (
    <>
      {/* L1: the walker */}
      <Svg>
        <polyline points={pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ')} fill="none" stroke={C.ink} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" opacity={f < T0 ? 1 : 1 - ease(f, T0, 10)} />
        <g opacity={f < T0 ? 1 : 1 - ease(f, T0, 10)}><Cloud p={pts[0]} /><Cloud p={pts[5]} /></g>
      </Svg>
      <Win from={L(0, 0.25)} to={L(1, 0)}><Walker pts={pts} u={walk} /></Win>
      {/* L2: inside + turn = 180 at one corner */}
      <Win from={L(1, 0.05)} to={L(2, 0)}>
        <Svg>
          <path d={wedgePath(v1, a1, b1, 56)} fill={MET} fillOpacity={0.35} />
          <path d={arcPath(v1, a1, b1, 56)} fill="none" stroke={MET} strokeWidth={9} />
        </Svg>
      </Win>
      {tm(2, AMB, L(1, 0.25), undefined, L(3, 0.7))}
      <Lbl x={v1[0] - 110} y={v1[1] + 95} start={L(1, 0.3)} end={L(2, 0)} size={48} color={MET}>inside</Lbl>
      <Lbl x={v1[0] + 190} y={v1[1] + 60} start={L(1, 0.5)} end={L(2, 0)} size={48} color={AMB}>turn</Lbl>
      <Eq x={1010} y={150} start={L(1, 0.5)} end={T0} tex={T`\text{inside} + \text{turn} = 180^\circ`} size={60} />
      {/* L3, L4: the turns */}
      {tm(1, GRN, L(2, 0.7), '30°')}
      {tm(3, GRN, L(2, 0.9), '30°', undefined, [75, 0])}
      {tm(2, VIO, L(3, 0.7), '80°')}
      {tm(4, VIO, L(3, 0.9), '80°')}
      <Parts x={1010} y={270} parts={[[T`180 - 150 =`, L(2, 0.3)], [gc('30^\\circ'), L(2, 0.65)]]} end={T0} />
      <Parts x={1010} y={390} parts={[[T`180 - 100 =`, L(3, 0.3)], [vc('80^\\circ'), L(3, 0.65)]]} end={T0} />
      {/* L5: one lap = 360 */}
      <Lap cx={CX} cy={CY} start={L(4, 0.05)} slices={[
        { a0: 0, deg: 30, color: GRN, from: L(4, 0.1), to: L(5, 0.1) },
        { a0: 30, deg: 80, color: VIO, from: L(4, 0.2), to: L(5, 0.1) },
        { a0: 110, deg: 30, color: GRN, from: L(4, 0.3), to: L(5, 0.1) },
        { a0: 140, deg: 80, color: VIO, from: L(4, 0.4), to: L(5, 0.1) },
        // row slices (big turns), then 4 small ones
        { a0: 0, deg: 80, color: VIO, from: L(5, 0.1), to: L(6, 0) },
        ...[0, 1].map((i) => ({ a0: i * 80, deg: 80, color: VIO, from: L(6, 0.05 + i * 0.1), to: L(7, 0) })),
        ...v3(0, L(7, 0.05), L(8, 0)),
        ...[0, 1, 2, 3].map((i) => ({ a0: 240 + i * 30, deg: 30, color: GRN, from: L(7, 0.75 + i * 0.05), to: L(8, 0) })),
        ...[0, 1, 2, 3].map((i) => ({ a0: i * 80, deg: 80, color: VIO, from: L(8, 0.05 + i * 0.03), to: L(8, 0.6) })),
        ...[0, 1, 2, 3, 4].map((i) => ({ a0: i * 80, deg: 80, color: VIO, from: L(8, 0.62 + i * 0.02), to: L(9, 0), over: i === 4 })),
        ...v3(0, L(9, 0.05)),
        ...[0, 1, 2, 3].map((i) => ({ a0: 240 + i * 30, deg: 30, color: GRN, from: L(9, 0.1 + i * 0.05) })),
      ]} label="360°" labelAt={L(4, 0.68)} />
      {/* table */}
      <Win from={T0} to={TEND}>
        {COLX.map((x, i) => (
          <Lbl key={i} x={x} y={140} start={T0} center={false} size={48} color={C.muted} weight={800}>{['big turns', 'they make', 'left over', 'thirties?'][i]}</Lbl>
        ))}
        {rowsWin(0, <>
          <Eq x={COLX[0] + 30} y={rowY(0)} start={L(5, 0.35)} tex={vc('1')} />
          <Eq x={COLX[1]} y={rowY(0)} start={L(5, 0.5)} tex={T`80`} />
          <Eq x={COLX[2]} y={rowY(0)} start={L(5, 0.62)} tex={T`280`} />
          <Cross x={COLX[3] + 40} y={rowY(0) + 38} start={L(5, 0.85)} />
        </>)}
        {rowsWin(1, <>
          <Eq x={COLX[0] + 30} y={rowY(1)} start={L(6, 0.15)} tex={vc('2')} />
          <Eq x={COLX[1]} y={rowY(1)} start={L(6, 0.3)} tex={T`160`} />
          <Eq x={COLX[2]} y={rowY(1)} start={L(6, 0.5)} tex={T`200`} />
          <Cross x={COLX[3] + 40} y={rowY(1) + 38} start={L(6, 0.85)} />
        </>)}
        <Card x={COLX[0] - 20} y={rowY(2) - 14} w={1290} h={106} start={L(7, 0.75)} end={INF} color={OK} />
        {rowsWin(2, <>
          <Eq x={COLX[0] + 30} y={rowY(2)} start={L(7, 0.15)} tex={vc('3')} />
          <Eq x={COLX[1]} y={rowY(2)} start={L(7, 0.3)} tex={T`240`} />
          <Eq x={COLX[2]} y={rowY(2)} start={L(7, 0.5)} tex={T`120`} />
          <Eq x={COLX[3]} y={rowY(2)} start={L(7, 0.78)} tex={T`${gc('4 \\times 30')}`} />
          <Tick x={COLX[3] + 260} y={rowY(2) + 38} start={L(7, 0.9)} />
        </>)}
        {rowsWin(3, <>
          <Eq x={COLX[0] + 30} y={rowY(3)} start={L(8, 0.05)} tex={vc('4')} />
          <Eq x={COLX[2]} y={rowY(3)} start={L(8, 0.2)} tex={T`40`} />
          <Cross x={COLX[3] + 40} y={rowY(3) + 38} start={L(8, 0.4)} />
        </>)}
        {rowsWin(4, <>
          <Eq x={COLX[0] + 30} y={rowY(4)} start={L(8, 0.62)} tex={vc('5')} />
          <Eq x={COLX[1]} y={rowY(4)} start={L(8, 0.75)} tex={T`400`} />
          <Lbl x={COLX[2]} y={rowY(4) + 2} start={L(8, 0.9)} center={false} color={RED} size={50}>too much</Lbl>
        </>)}
      </Win>
      {/* L11: seven sides */}
      <Closed pts={SEV.V.map(fitBox(SEV.V, 470, 480, 760, 600))} degs={[150, 100, 150, 100, 150, 100, 150]} start={L(10, 0.05)} dur={36} wedgeAt={L(10, 0.5)} />
      <Eq x={920} y={290} start={L(10, 0.2)} tex={T`${gc('4')} + ${vc('3')} = 7`} size={72} />
      <Badge x={1180} y={680} value="7" start={L(10, 0.35)} />
      <Chip x={920} y={440} start={L(10, 0.55)} color={OK} soft>✓ Choice C</Chip>
      <Confetti x={1180} y={680} start={L(10, 0.35)} seed={7} />
      <Chime start={lineEnd(scene, 10)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = [80, 260, 740, 1030];
  const rowY = (k: number) => 235 + k * 98;
  const T0 = L(2, 0);
  const pent: P[] = [0, 1, 2, 3, 4].map((k) => [420 + 210 * Math.cos((-90 + 72 * k) * D2R), 440 + 210 * Math.sin((-90 + 72 * k) * D2R)] as P);
  const tri = [[0, 1, 2], [0, 2, 3], [0, 3, 4]];
  const tcol = ['rgba(12,194,129,0.25)', 'rgba(123,97,255,0.22)', 'rgba(245,166,35,0.28)'];
  const tile = (x: number, y: number, deg: number, w = 150, h = 90, text = true) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 18, background: colOf(deg), color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{text ? `${deg}°` : ''}</div>
  );
  const flip = (i: number) => ease(f, L(6, 0.12 + i * 0.1), 10);
  const Row: React.FC<{ k: number; children: React.ReactNode }> = ({ k, children }) => <div key={k}>{children}</div>;
  return (
    <>
      <Win from={0} to={L(1, 0)}>
        <Svg>
          {tri.map((t, i) => (
            <polygon key={i} points={t.map((j) => `${f1(pent[j][0])},${f1(pent[j][1])}`).join(' ')} fill={tcol[i]} opacity={ease(f, L(0, 0.55 + i * 0.1), 10)} />
          ))}
          <polygon points={pent.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ')} fill="none" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
          {[2, 3].map((j) => <line key={j} x1={pent[0][0]} y1={pent[0][1]} x2={pent[j][0]} y2={pent[j][1]} stroke={C.ink} strokeWidth={7} opacity={ease(f, L(0, 0.5), 10)} />)}
        </Svg>
        <Eq x={880} y={380} start={L(0, 0.6)} tex={T`n - 2`} size={96} />
        <Lbl x={1290} y={420} start={L(0, 0.7)} center={false} size={56} color={C.ink}>triangles</Lbl>
      </Win>
      <Win from={L(1, 0)} to={T0}>
        {tile(260, 380, 100, 240, 130)}
        {tile(1100, 380, 150, 240, 130)}
        <Eq x={800} y={395} start={L(1, 0.35)} tex={T`\rightarrow`} size={96} center />
        <Chip x={800} y={300} start={L(1, 0.6)} color={AMB} center>+50°</Chip>
      </Win>
      <Win from={T0} to={L(8, 0.15)}>
        {['sides', 'needed', 'all 100s', 'short'].map((t, i) => (
          <Lbl key={t} x={X[i]} y={135} start={T0} center={false} size={48} color={C.muted}>{t}</Lbl>
        ))}
        {/* 5 */}
        <Row k={0}>
          <Eq x={X[0]} y={rowY(0)} start={L(2, 0.05)} tex={T`5`} />
          <Eq x={X[1]} y={rowY(0)} start={L(2, 0.3)} tex={T`3 \times 180 = 540`} />
          <Eq x={X[2]} y={rowY(0)} start={L(2, 0.7)} tex={T`500`} />
          <Eq x={X[3]} y={rowY(0)} start={L(3, 0.1)} tex={rc('40')} />
          <Cross x={1300} y={rowY(0) + 38} start={L(3, 0.75)} />
        </Row>
        {/* 6 */}
        <Row k={1}>
          <Eq x={X[0]} y={rowY(1)} start={L(4, 0.02)} tex={T`6`} />
          <Eq x={X[1]} y={rowY(1)} start={L(4, 0.1)} tex={T`720`} />
          <Eq x={X[2]} y={rowY(1)} start={L(4, 0.3)} tex={T`600`} />
          <Eq x={X[3]} y={rowY(1)} start={L(4, 0.5)} tex={rc('120')} />
          <Cross x={1300} y={rowY(1) + 38} start={L(4, 0.85)} />
        </Row>
        {/* 7 */}
        <Card x={X[0] - 20} y={rowY(2) - 12} w={1440} h={104} start={L(5, 0.8)} color={OK} />
        <Row k={2}>
          <Eq x={X[0]} y={rowY(2)} start={L(5, 0.02)} tex={T`7`} />
          <Eq x={X[1]} y={rowY(2)} start={L(5, 0.12)} tex={T`900`} />
          <Eq x={X[2]} y={rowY(2)} start={L(5, 0.35)} tex={T`700`} />
          <Eq x={X[3]} y={rowY(2)} start={L(5, 0.55)} tex={rc('200')} />
          <Eq x={1170} y={rowY(2)} start={L(5, 0.85)} tex={T`= ${gc('4 \\times 50')}`} />
          <Tick x={1580} y={rowY(2) + 38} start={L(5, 0.93)} />
        </Row>
        {/* 8 and 12 */}
        <Row k={3}>
          <Eq x={X[0]} y={rowY(3)} start={L(7, 0.02)} tex={T`8`} />
          <Eq x={X[3]} y={rowY(3)} start={L(7, 0.2)} tex={rc('280')} />
          <Cross x={1300} y={rowY(3) + 38} start={L(7, 0.4)} />
        </Row>
        <Row k={4}>
          <Eq x={X[0]} y={rowY(4)} start={L(7, 0.55)} tex={T`12`} />
          <Lbl x={X[3]} y={rowY(4) + 2} start={L(7, 0.7)} center={false} size={50} color={RED}>no 100 left</Lbl>
          <Cross x={1380} y={rowY(4) + 38} start={L(7, 0.9)} />
        </Row>
      </Win>
      {/* 7 tiles, four flip */}
      <Win from={L(6, 0)} to={L(7, 0.5)}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const fl = i < 4 ? flip(i) : 0;
          return (
            <div key={i}>
              {tile(80 + i * 162, 735, fl > 0.5 ? 150 : 100)}
            </div>
          );
        })}
        <Eq x={1290} y={740} start={L(6, 0.75)} tex={T`${gc('4')} + ${vc('3')} = 7`} size={64} />
      </Win>
      <Win from={L(7, 0.62)} to={L(8, 0)}>
        {Array.from({ length: 12 }).map((_, i) => <div key={i}>{tile(80 + i * 88, 745, 150, 76, 76, false)}</div>)}
      </Win>
      {/* tip */}
      <Card x={300} y={300} w={1320} h={330} start={L(8, 0.25)} color={VIO} />
      <Lbl x={960} y={350} start={L(8, 0.3)} size={72} weight={900} color={VIO}>Few choices to test?</Lbl>
      <Lbl x={960} y={470} start={L(8, 0.6)} size={60} weight={800}>Swap the corners and check each one</Lbl>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const CX = 1560, CY = 540;
  const E_END = L(2, 0), B_END = L(3, 0), A_END = L(5, 0);
  return (
    <>
      {/* E */}
      <Win from={0} to={E_END}>
        <Chip x={100} y={170} start={4} color={RED} soft>E · 12</Chip>
      </Win>
      <Eq x={100} y={320} start={L(0, 0.4)} end={E_END} tex={T`12 \times ${gc('30^\\circ')} = 360^\circ`} size={68} />
      <Lbl x={100} y={470} start={L(1, 0.2)} end={E_END} center={false} size={72} color={RED} weight={900}>no 100!</Lbl>
      <Strike x={90} y={205} w={230} start={L(1, 0.7)} end={E_END} />
      {/* B */}
      <Win from={E_END} to={B_END}>
        <Chip x={100} y={170} start={E_END + 2} color={RED} soft>B · 6</Chip>
      </Win>
      <Eq x={100} y={320} start={L(2, 0.45)} end={B_END} tex={T`${vc('240')} + ${gc('90')} = 330`} size={68} />
      <Lbl x={100} y={450} start={L(2, 0.25)} end={B_END} center={false} size={52} color={C.ink}>3 of each</Lbl>
      <Strike x={90} y={205} w={200} start={L(2, 0.85)} end={B_END} />
      {/* A */}
      <Win from={B_END} to={A_END}>
        <Chip x={100} y={170} start={B_END + 2} color={RED} soft>A · 5</Chip>
      </Win>
      <Eq x={100} y={320} start={L(3, 0.4)} end={A_END} tex={T`360 \div 80 = 4\tfrac{1}{2}`} size={68} />
      <Eq x={100} y={440} start={L(3, 0.7)} end={L(4, 0)} tex={T`4\tfrac{1}{2} \rightarrow 5`} size={68} />
      <Eq x={100} y={440} start={L(4, 0.2)} end={L(5, 0)} tex={T`5 \times 80 = 400`} size={68} />
      <Eq x={100} y={560} start={L(4, 0.62)} end={A_END} tex={T`${vc('320')} + ${gc('30')} = 350`} size={68} />
      <Strike x={90} y={205} w={200} start={L(4, 0.9)} end={A_END} />
      <Lap cx={CX} cy={CY} r={170} start={L(0, 0.2)} end={E_END} slices={Array.from({ length: 12 }, (_, i) => ({ a0: i * 30, deg: 30, color: GRN, from: L(0, 0.3 + i * 0.04) }))} label="360°" labelAt={L(0, 0.85)} />
      <Lap cx={CX} cy={CY} r={170} start={L(2, 0.2)} end={B_END} slices={[
        ...[0, 1, 2].map((i) => ({ a0: i * 80, deg: 80, color: VIO, from: L(2, 0.35 + i * 0.05) })),
        ...[0, 1, 2].map((i) => ({ a0: 240 + i * 30, deg: 30, color: GRN, from: L(2, 0.55 + i * 0.05) })),
      ]} gap={[L(2, 0.8), B_END, 330]} />
      <Lbl x={CX + 40} y={CY + 215} start={L(2, 0.8)} end={B_END} size={52} color={RED}>a gap</Lbl>
      <Lap cx={CX} cy={CY} r={170} start={L(4, 0.2)} end={A_END} slices={[
        ...[0, 1, 2, 3, 4].map((i) => ({ a0: i * 80, deg: 80, color: VIO, from: L(4, 0.25 + i * 0.03), to: L(4, 0.6), over: i === 4 })),
        ...[0, 1, 2, 3].map((i) => ({ a0: i * 80, deg: 80, color: VIO, from: L(4, 0.62) })),
        { a0: 320, deg: 30, color: GRN, from: L(4, 0.68) },
      ]} gap={[L(4, 0.82), A_END, 350]} />
      <Lbl x={CX} y={CY + 215} start={L(4, 0.3)} end={L(4, 0.6)} size={52} color={RED}>too much</Lbl>
      <Lbl x={CX} y={CY + 215} start={L(4, 0.85)} end={A_END} size={52} color={RED}>a gap</Lbl>
      {/* D */}
      <Chip x={100} y={170} start={A_END + 2} color={RED} soft>D · 8</Chip>
      <Eq x={100} y={320} start={L(5, 0.15)} tex={T`\text{inside needs } 1080`} size={64} />
      <Eq x={100} y={430} start={L(5, 0.4)} tex={T`\text{all } 100^\circ \text{ gives } 800`} size={64} />
      <Eq x={100} y={540} start={L(5, 0.62)} tex={T`\text{short by } ${rc('280')}`} size={64} />
      <Strike x={90} y={205} w={200} start={L(5, 0.85)} />
    </>
  );
};

// ---------- variant ----------
const VQ = <>Every interior angle of a convex polygon is either <b style={{ color: GRN }}>160°</b> or <b style={{ color: VIO }}>70°</b>, and it has at least one of each. How many sides does it have?</>;
const DEG9 = [160, 70, 160, 160];
const Variant: SceneComponent = ({ scene }) => {
  const m = place(CH9, 400, 500, 170);
  void scene;
  return (
    <>
      <Chain pts={CH9.map(m)} degs={DEG9} R={46} tag1={6} tag2={6} tagSize={58} />
      <NotToScale x={330} y={480} />
      <QCard x={820} y={200} w={1040} size={52} text={VQ} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const m = place(CH9, 1130, 620, 105);
  return (
    <>
      <QCard x={60} y={130} w={1180} size={46} text={VQ} />
      <Chain pts={CH9.map(m)} degs={DEG9} R={32} tag1={0} tag2={0} tagSize={48} sw={9} cloudK={0.6} />
      <Countdown scene={scene} seconds={5} x={1650} y={560} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const COLX = [80, 310, 620, 900];
  const rowY = (k: number) => 245 + k * 100;
  const T0 = L(1, 0);
  const m9 = fitBox(NIN.V, 1570, 640, 540, 420);
  const dimTo = (k: number) => (k === 1 ? 1 : 1 - 0.7 * ease(f, L(3, 0.7), 14));
  return (
    <>
      <Parts x={1280} y={160} parts={[[T`180 - 160 =`, L(0, 0.25)], [gc('20^\\circ'), L(0, 0.5)]]} />
      <Parts x={1280} y={280} parts={[[T`180 - 70 =`, L(0, 0.6)], [vc('110^\\circ'), L(0, 0.85)]]} />
      <Win from={T0}>
        {['big turns', 'they make', 'left over', 'twenties?'].map((t, i) => (
          <Lbl key={t} x={COLX[i]} y={140} start={T0} center={false} size={48} color={C.muted}>{t}</Lbl>
        ))}
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: dimTo(0) }}>
          <Eq x={COLX[0] + 30} y={rowY(0)} start={L(1, 0.05)} tex={vc('1')} />
          <Eq x={COLX[1]} y={rowY(0)} start={L(1, 0.2)} tex={T`110`} />
          <Eq x={COLX[2]} y={rowY(0)} start={L(1, 0.4)} tex={T`250`} />
          <Cross x={COLX[3] + 40} y={rowY(0) + 38} start={L(1, 0.8)} />
        </div>
        <Card x={COLX[0] - 20} y={rowY(1) - 14} w={1170} h={106} start={L(2, 0.75)} color={OK} />
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          <Eq x={COLX[0] + 30} y={rowY(1)} start={L(2, 0.05)} tex={vc('2')} />
          <Eq x={COLX[1]} y={rowY(1)} start={L(2, 0.2)} tex={T`220`} />
          <Eq x={COLX[2]} y={rowY(1)} start={L(2, 0.4)} tex={T`140`} />
          <Eq x={COLX[3]} y={rowY(1)} start={L(2, 0.7)} tex={T`${gc('7 \\times 20')}`} />
          <Tick x={COLX[3] + 260} y={rowY(1) + 38} start={L(2, 0.88)} />
        </div>
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: dimTo(2) }}>
          <Eq x={COLX[0] + 30} y={rowY(2)} start={L(3, 0.05)} tex={vc('3')} />
          <Eq x={COLX[2]} y={rowY(2)} start={L(3, 0.18)} tex={T`30`} />
          <Cross x={COLX[3] + 40} y={rowY(2) + 38} start={L(3, 0.32)} />
          <Eq x={COLX[0] + 30} y={rowY(3)} start={L(3, 0.45)} tex={vc('4')} />
          <Lbl x={COLX[2]} y={rowY(3) + 2} start={L(3, 0.55)} center={false} size={50} color={RED}>too much</Lbl>
        </div>
      </Win>
      <Eq x={80} y={690} start={L(3, 0.78)} end={L(4, 0.05)} tex={T`${vc('2')} + ${gc('7')} = \;?`} size={72} />
      <Eq x={80} y={690} start={L(4, 0.05)} tex={T`${vc('2')} + ${gc('7')} = 9`} size={72} />
      <Badge x={980} y={765} value="9" start={L(4, 0.05)} />
      <Confetti x={980} y={765} start={L(4, 0.05)} seed={9} />
      <Closed pts={NIN.V.map(m9)} degs={[160, 70, 160, 160, 160, 160, 70, 160, 160]} start={L(4, 0)} dur={26} R={30} sw={10} wedgeAt={L(4, 0.35)} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pts = SEV.V.map(fitBox(SEV.V, 520, 480, 800, 620));
  const lap = ease(f, L(0, 0.2), L(0, 0.9) - L(0, 0.2));
  const CX = 1480, CY = 480, R = 170;
  const ang = lap * 360;
  const arc = (a: number) => [CX + R * Math.cos((a - 90) * D2R), CY + R * Math.sin((a - 90) * D2R)];
  const e = arc(ang);
  return (
    <>
      <Win from={0} to={L(1, 0)}>
        <Svg>
          <polygon points={pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ')} fill="none" stroke={C.ink} strokeWidth={11} strokeLinejoin="round" />
          <circle cx={CX} cy={CY} r={R} fill="#fff" stroke={C.line} strokeWidth={14} />
          {ang > 1 && <path d={slicePath(CX, CY, R - 4, 0, Math.min(ang, 359.9))} fill={AMB} fillOpacity={0.35} />}
          <circle cx={CX} cy={CY} r={R} fill="none" stroke={AMB} strokeWidth={14} strokeDasharray={2 * Math.PI * R} strokeDashoffset={2 * Math.PI * R * (1 - lap)} transform={`rotate(-90 ${CX} ${CY})`} />
          <circle cx={e[0]} cy={e[1]} r={14} fill={AMB} />
        </Svg>
        <Walker pts={pts} u={lap} closed />
        <Lbl x={CX} y={CY - 40} start={L(0, 0.75)} size={80} weight={900}>360°</Lbl>
        <Lbl x={CX} y={CY + 215} start={L(0, 0.75)} size={52} color={C.muted}>one lap</Lbl>
      </Win>
      <Card x={260} y={200} w={1400} h={190} start={L(1, 0.05)} end={L(2, 0.1)} color={VIO} />
      <Eq x={960} y={235} start={L(1, 0.1)} end={L(2, 0.1)} center tex={T`\text{turn} = 180^\circ - \text{inside angle}`} size={72} />
      <Lbl x={960} y={470} start={L(1, 0.55)} end={L(2, 0.1)} size={64} weight={900} color={GRN}>list the mixes that make one full lap</Lbl>
      <SignOff start={at(scene, 2, 0.1)} text="Count your turns today!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the open piece with two tagged corners, dashed ends and a "?" in the opening. No closed polygon, no side count, no turns.
export const Thumb: React.FC = () => {
  const m = place(CH7, 350, 375, 150);
  const pts = CH7.map(m);
  const R = 46;
  const corner = (i: number, deg: number, tag: boolean) => {
    const v = pts[i], a = unit(v, pts[i - 1]), b = unit(v, pts[i + 1]);
    const col = colOf(deg);
    const out = nrm([-(a[0] + b[0]), -(a[1] + b[1])]);
    return (
      <g key={i}>
        <path d={wedgePath(v, a, b, R)} fill={col} fillOpacity={0.4} />
        <path d={arcPath(v, a, b, R)} fill="none" stroke={col} strokeWidth={9} />
        {tag && <text x={v[0] + out[0] * 95} y={v[1] + out[1] * 95} textAnchor="middle" dominantBaseline="middle" fontSize={80} fontWeight={900} fill={col} stroke="#f6f7fb" strokeWidth={12} paintOrder="stroke">{deg}°</text>}
      </g>
    );
  };
  const u0 = unit(pts[1], pts[0]), u5 = unit(pts[4], pts[5]);
  const e0 = add(pts[0], u0, 95), e5 = add(pts[5], u5, 95);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Where Does', <span key="u" style={{ color: RED }}>It End?</span>]}>
      <svg width={660} height={640} viewBox="0 0 660 640">
        <polyline points={pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ')} fill="none" stroke={C.ink} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
        <line x1={pts[0][0]} y1={pts[0][1]} x2={e0[0]} y2={e0[1]} stroke={C.ink} strokeWidth={11} strokeDasharray="16 14" strokeLinecap="round" opacity={0.6} />
        <line x1={pts[5][0]} y1={pts[5][1]} x2={e5[0]} y2={e5[1]} stroke={C.ink} strokeWidth={11} strokeDasharray="16 14" strokeLinecap="round" opacity={0.6} />
        {corner(1, 150, true)}
        {corner(2, 100, true)}
        {corner(3, 150, false)}
        {corner(4, 100, false)}
        <text x={92} y={360} textAnchor="middle" dominantBaseline="middle" fontSize={230} fontWeight={900} fill={VIO}>?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
