import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-center-slice-125-cubes';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GR = C.primary;
const PU = C.violet;
const RD = C.red;
const DK = '#333333';
const GY = '#9aa1b2';
const AMB = C.amber;
const DG = '#0a8f60';

// ---------- word timing (words.json): every reveal is keyed to the spoken word ----------

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (`skip` = which word of the phrase, `nth` = which occurrence). */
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

// ---------- 3D projection (oblique, NOT isometric): the 5x5x5 and the 4x4x4 cube share one outline ----------

type V3 = [number, number, number];
const mkP = (n: number) => {
  const s = 4 / n;
  return (x: number, y: number, z: number): Pt => [500 + s * (78 * x - 62 * y), 840 + s * (-32 * x - 38 * y - 98 * z)];
};
const P5 = mkP(5);

const pts = (a: Pt[]) => a.map((p) => p.join(',')).join(' ');
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const cl01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- small drawing helpers (pixels, inside <Stage>) ----------

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; draw?: number }> = ({ a, b, color, w = 8, o = 1, dash, draw = 1 }) => {
  if (o <= 0 || draw <= 0) return null;
  const e = lerp(a, b, draw);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Poly: React.FC<{ p: Pt[]; fill?: string; fo?: number; stroke?: string; w?: number; o?: number; dash?: string }> = ({ p, fill = 'none', fo = 1, stroke, w = 4, o = 1, dash }) =>
  o <= 0 ? null : <polygon points={pts(p)} fill={fill} fillOpacity={fo} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ p, text, color = DK, size = 52, o = 1, anchor = 'middle' }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 13, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke="#fff" strokeWidth={3} />);

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o?: number; w?: number }> = ({ a, b, color, o = 1, w = 6 }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const head = (s: number) => [b[0] - 22 * Math.cos(ang + s), b[1] - 22 * Math.sin(ang + s)].join(' ');
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${head(0.5)} L ${b[0]} ${b[1]} L ${head(-0.5)}`} />
    </g>
  );
};

const pulse = (f: number, a: number, b: number) => (f >= a && f <= b ? 0.5 + 0.5 * Math.sin(((f - a) / 7) * Math.PI) : 0);

// ---------- HTML helpers (all frames absolute, scene-relative) ----------

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: 800, color, textAlign: center ? 'center' : 'left', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

/** KaTeX centred or left-anchored at a point. */
const TexAt: React.FC<{ p: Pt; tex: string; start: number; end?: number; size?: number; anchor?: 'c' | 'l' | 'r'; color?: string }> = ({ p, tex, start, end = INF, size = 56, anchor = 'c', color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const tx = anchor === 'c' ? '-50%' : anchor === 'r' ? '-100%' : '0';
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: `translate(${tx}, -50%)`, opacity: o, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t.replace(/^\+/, '{+}\\;')} size={Math.max(56, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const W = (t: string) => <span>{t}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; tex: string }> = ({ x, y, start, end = INF, size = 56, tex }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 12) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: x, top: y, border: `6px solid ${C.green}`, borderRadius: 20, padding: '8px 26px', opacity: o, whiteSpace: 'nowrap', background: C.card }}>
      <Tex tex={tex} size={Math.max(56, size)} />
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={Math.max(0, start)} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the big cube ----------

const FACE_R = '#e8ebf3';
const FACE_L = '#dadee9';
const FACE_T = '#f2f3f8';

/** Point of the disc (centre c, radius r, angle t) in cube coordinates; the disc is perpendicular to the diagonal. */
const discAt = (n: number, r: number, t: number): V3 => {
  const c = n / 2;
  const a = r * Math.cos(t);
  const b = r * Math.sin(t);
  return [c + a / Math.SQRT2 + b / Math.sqrt(6), c - a / Math.SQRT2 + b / Math.sqrt(6), c - (2 * b) / Math.sqrt(6)];
};
const discPts = (n: number, r: number): Pt[] => {
  const P = mkP(n);
  return Array.from({ length: 48 }, (_, i) => P(...discAt(n, r, (2 * Math.PI * i) / 48)));
};
/** Right-angle mark between the diagonal and the disc. */
const rtPts = (n: number): Pt[] => {
  const P = mkP(n);
  const c = n / 2;
  const L = 0.7;
  const d = [1, 1, 1].map((v) => v / Math.sqrt(3));
  const u = [1, -1, 0].map((v) => v / Math.SQRT2);
  const q = (a: number, b: number) => P(c + L * (a * d[0] + b * u[0]), c + L * (a * d[1] + b * u[1]), c + L * (a * d[2] + b * u[2]));
  return [q(1, 0), q(1, 1), q(0, 1)];
};
const hexPts = (n: number): V3[] => {
  const h = n / 2;
  return [[n, h, 0], [h, n, 0], [0, n, h], [0, h, n], [h, 0, n], [n, 0, h]];
};

const HexFig: React.FC<{ n?: number; p?: number; glow?: number }> = ({ n = 5, p = 1, glow = 0 }) => {
  if (p <= 0) return null;
  const P = mkP(n);
  const q = hexPts(n).map((v) => P(...v));
  return (
    <g>
      <Poly p={q} fill={GR} fo={0.3 * cl01(p * 6 - 5) + 0.3 * glow} />
      {q.map((a, i) => (
        <Seg key={i} a={a} b={q[(i + 1) % 6]} color={GR} w={9 + 6 * glow} draw={cl01(p * 6 - i)} dash={[2, 3, 4].includes(i) ? undefined : '14 12'} />
      ))}
    </g>
  );
};

const Fig: React.FC<{ n?: number; disc?: number; rt?: number; diag?: number; hex?: number; glow?: number; ab?: number; gl?: number; ls?: number; ctr?: number; ctrO?: number; children?: React.ReactNode }> = ({
  n = 5, disc = 0, rt = 0, diag = 0, hex = 0, glow = 0, ab = 0, gl = 0, ls = 52, ctr = 0, ctrO = 0, children,
}) => {
  const P = mkP(n);
  const A = P(0, 0, 0);
  const Z = P(0, 0, n);
  const G = P(n, n, n);
  const range = Array.from({ length: n + 1 }, (_, i) => i);
  const gl2 = (a: Pt, b: Pt, i: number) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={DK} strokeOpacity={0.3} strokeWidth={2.5} />;
  const c = n / 2;
  return (
    <g>
      <Poly p={[A, P(n, 0, 0), P(n, 0, n), Z]} fill={FACE_R} fo={0.7} />
      <Poly p={[A, P(0, n, 0), P(0, n, n), Z]} fill={FACE_L} fo={0.7} />
      <Poly p={[Z, P(n, 0, n), G, P(0, n, n)]} fill={FACE_T} fo={0.7} />
      {range.map((i) => gl2(P(i, 0, 0), P(i, 0, n), i))}
      {range.map((i) => gl2(P(0, 0, i), P(n, 0, i), 100 + i))}
      {range.map((i) => gl2(P(0, i, 0), P(0, i, n), 200 + i))}
      {range.map((i) => gl2(P(0, 0, i), P(0, n, i), 300 + i))}
      {range.map((i) => gl2(P(i, 0, n), P(i, n, n), 400 + i))}
      {range.map((i) => gl2(P(0, i, n), P(n, i, n), 500 + i))}
      <Poly p={[A, P(n, 0, 0), P(n, 0, n), G, P(0, n, n), P(0, n, 0)]} stroke={DK} w={5} />
      <g stroke={DK} strokeWidth={5} strokeLinecap="round">
        <line x1={A[0]} y1={A[1]} x2={Z[0]} y2={Z[1]} />
        <line x1={Z[0]} y1={Z[1]} x2={P(n, 0, n)[0]} y2={P(n, 0, n)[1]} />
        <line x1={Z[0]} y1={Z[1]} x2={P(0, n, n)[0]} y2={P(0, n, n)[1]} />
      </g>
      {disc > 0 && <Poly p={discPts(n, n === 5 ? 2 : 1.6)} fill={GR} fo={0.32 * disc} stroke={GR} w={5} o={disc} />}
      <Seg a={A} b={G} color={PU} w={7} dash="16 12" draw={diag} />
      {rt > 0 && <polyline points={pts(rtPts(n))} fill="none" stroke={DK} strokeWidth={6} strokeLinejoin="round" opacity={rt} />}
      <HexFig n={n} p={hex} glow={glow} />
      <Dot p={P(c, c, c)} color={AMB} r={13 + 9 * ctr} o={ctrO} />
      {children}
      <Dot p={A} color={PU} r={14} o={ab} />
      <Dot p={G} color={PU} r={14} o={gl} />
      <Lbl p={ls > 52 ? [470, 880] : [410, 822]} text="A" color={PU} size={ls} o={ab} />
      <Lbl p={[604, 160]} text="G" color={PU} size={ls} anchor="start" o={gl} />
    </g>
  );
};

/** The figure shrunk into the left top corner (pauses, asked): labels are scaled up so they stay 50 px. */
const SMALL = 'translate(-46.2 55) scale(0.62)';

/** Tint of horizontal layer k (0 = bottom) on the two front faces. */
const LayerTint: React.FC<{ k: number; color?: string; o?: number; fo?: number }> = ({ k, color = PU, o = 1, fo = 0.22 }) => (
  <g opacity={o}>
    <Poly p={[P5(0, 0, k), P5(5, 0, k), P5(5, 0, k + 1), P5(0, 0, k + 1)]} fill={color} fo={fo} />
    <Poly p={[P5(0, 0, k), P5(0, 5, k), P5(0, 5, k + 1), P5(0, 0, k + 1)]} fill={color} fo={fo} />
  </g>
);

const LayerLines: React.FC<{ o: [number, number, number, number]; color?: string }> = ({ o, color = PU }) => (
  <g>
    {[1, 2, 3, 4].map((z, i) => (
      <g key={z}>
        <Seg a={P5(0, 0, z)} b={P5(5, 0, z)} color={color} w={7} draw={o[i]} />
        <Seg a={P5(0, 0, z)} b={P5(0, 5, z)} color={color} w={7} draw={o[i]} />
      </g>
    ))}
  </g>
);

// ---------- one unit cube, drawn big (hidden edges dashed) ----------

const CORNERS: V3[] = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, 0, 1], [0, 1, 1], [1, 1, 1]]; // N, Nx, Ny, Nz, Nxy, Nxz, Nyz, F
const mkV = (o: Pt, k: number) => (v: V3): Pt => [o[0] + k * (78 * v[0] - 62 * v[1]), o[1] + k * (-32 * v[0] - 38 * v[1] - 98 * v[2])];

const MiniCube: React.FC<{ o: Pt; k: number; fo?: number }> = ({ o, k, fo = 1 }) => {
  const V = mkV(o, k);
  const [N, Nx, Ny, Nz, Nxy, Nxz, Nyz, F] = CORNERS.map(V);
  return (
    <g opacity={fo}>
      <Poly p={[N, Nx, Nxz, Nz]} fill={FACE_R} />
      <Poly p={[N, Ny, Nyz, Nz]} fill={FACE_L} />
      <Poly p={[Nz, Nxz, F, Nyz]} fill={FACE_T} />
      <g stroke={DK} strokeOpacity={0.55} strokeWidth={3.5} strokeDasharray="10 9">
        <line x1={Nxy[0]} y1={Nxy[1]} x2={Nx[0]} y2={Nx[1]} />
        <line x1={Nxy[0]} y1={Nxy[1]} x2={Ny[0]} y2={Ny[1]} />
        <line x1={Nxy[0]} y1={Nxy[1]} x2={F[0]} y2={F[1]} />
      </g>
      <Poly p={[N, Nx, Nxz, F, Nyz, Ny]} stroke={DK} w={5} />
      <g stroke={DK} strokeWidth={4}>
        <line x1={N[0]} y1={N[1]} x2={Nz[0]} y2={Nz[1]} />
        <line x1={Nz[0]} y1={Nz[1]} x2={Nxz[0]} y2={Nxz[1]} />
        <line x1={Nz[0]} y1={Nz[1]} x2={Nyz[0]} y2={Nyz[1]} />
      </g>
    </g>
  );
};

/** Corner score bubbles of a unit cube whose near corner scores L; the cut sits at score `lvl`. */
const Bubbles: React.FC<{ o: Pt; k: number; L: number; lvl: number; start: number; stagger?: number }> = ({ o, k, L, lvl, start, stagger = 3 }) => {
  const f = useCurrentFrame();
  const V = mkV(o, k);
  return (
    <g>
      {CORNERS.map((c, i) => {
        const sc = L + c[0] + c[1] + c[2];
        const col = sc < lvl ? GR : sc === lvl ? PU : DK;
        const p = V(c);
        const a = ease(f, start + i * stagger, 8);
        if (a <= 0) return null;
        return (
          <g key={i} opacity={a}>
            <circle cx={p[0]} cy={p[1]} r={34} fill="#fff" stroke={col} strokeWidth={6} />
            <text x={p[0]} y={p[1] + 1} fill={col} fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">
              {sc}
            </text>
          </g>
        );
      })}
    </g>
  );
};

// ---------- top views (5x5): square (i, j) from (i, j) to (i + 1, j + 1), point (x, y) -> (ox + u x, oy - u y) ----------

/** Keep the part of a polygon with a x + b y <= c. */
const clip = (poly: Pt[], a: number, b: number, c: number): Pt[] => {
  const out: Pt[] = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length];
    const dp = a * p[0] + b * p[1] - c;
    const dq = a * q[0] + b * q[1] - c;
    if (dp <= 0) out.push(p);
    if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) {
      const t = dp / (dp - dq);
      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
    }
  });
  return out;
};
const bandPoly = (lo: number, hi: number, N: number): Pt[] => clip(clip([[0, 0], [N, 0], [N, N], [0, N]], -1, -1, -lo), 1, 1, hi);

const Top: React.FC<{ ox: number; oy: number; u: number; N?: number; rows?: number[]; rowO?: (s: number) => number; band?: [number, number]; bandO?: number; sw?: number; children?: React.ReactNode }> = ({
  ox, oy, u, N = 5, rows = [], rowO = () => 1, band, bandO = 1, sw = 5, children,
}) => {
  const px = (p: Pt): Pt => [ox + u * p[0], oy - u * p[1]];
  const sq: React.ReactNode[] = [];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      sq.push(<rect key={`${i}-${j}`} x={ox + u * i} y={oy - u * (j + 1)} width={u} height={u} fill="#fff" />);
      if (rows.includes(i + j)) sq.push(<rect key={`s${i}-${j}`} x={ox + u * i} y={oy - u * (j + 1)} width={u} height={u} fill={GR} fillOpacity={0.4 * rowO(i + j)} />);
    }
  const g: React.ReactNode[] = [];
  for (let i = 0; i <= N; i++) {
    g.push(<line key={`v${i}`} x1={ox + u * i} y1={oy} x2={ox + u * i} y2={oy - u * N} stroke={DK} strokeOpacity={0.35} strokeWidth={sw > 3 ? 2.5 : 2} />);
    g.push(<line key={`h${i}`} x1={ox} y1={oy - u * i} x2={ox + u * N} y2={oy - u * i} stroke={DK} strokeOpacity={0.35} strokeWidth={sw > 3 ? 2.5 : 2} />);
  }
  return (
    <g>
      {sq}
      {g}
      <rect x={ox} y={oy - u * N} width={u * N} height={u * N} fill="none" stroke={DK} strokeWidth={sw} />
      {band && bandO > 0 && <Poly p={bandPoly(band[0], band[1], N).map(px)} fill={GR} fo={0.3} o={bandO} />}
      {children}
    </g>
  );
};

/** Rows i + j of the shaded squares in layer k (k = 0 is the bottom). */
const ROWS = [[5, 6, 7], [4, 5, 6], [3, 4, 5], [2, 3, 4], [1, 2, 3]];

// ---------- question card + choices ----------

const QCard: React.FC<{ n?: number; start?: number; y?: number; m1?: number; m2?: number }> = ({ n = 5, start = 0, y = 110, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 960, top: y, width: 920, background: C.card, borderRadius: 32, padding: '22px 36px', fontSize: 48, fontWeight: 600, lineHeight: 1.36, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: s.opacity, transform: s.transform }}>
      A {n} by {n} by {n} cube is made of {n ** 3} unit cubes. A plane passes through{' '}
      <Mark on={m1}>the center of the big cube and is perpendicular to one of its space diagonals.</Mark> How many of the unit cubes does the plane pass through{' '}
      <Mark on={m2}>the inside</Mark> of?
    </div>
  );
};

const CHOICES = ['19', '37', '55', '61', '73'];
const CHOICE_Y = 700;

const ChoiceRow: React.FC<{ x?: number; y?: number; start: (i: number) => number; lit?: (i: number) => number; hit?: number }> = ({ x = 960, y = CHOICE_Y, start, lit, hit = INF }) => {
  const f = useCurrentFrame();
  const h = ease(f, hit, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const on = i === 2 && h > 0;
        const l = lit ? ease(f, lit(i), 8) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on ? C.green : l > 0.5 ? C.primarySoft : C.card, color: on ? '#fff' : C.ink, borderRadius: 18, padding: '10px 20px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', border: `4px solid ${l > 0.5 ? GR : 'transparent'}` }}>
            <span style={{ opacity: 0.6, fontSize: 48, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

/** Question card + all five choices already on screen (asked, pauses). */
const QStatic: React.FC<{ n?: number }> = ({ n = 5 }) => (
  <>
    <QCard n={n} start={-30} />
    {n === 5 && <ChoiceRow start={() => -30} />}
  </>
);

const PauseRing: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '700px 100px' }}>
    <Countdown scene={scene} seconds={5} x={700} y={422} tick={TICK} />
  </div>
);

// ---------- intro .. try1 ----------

const Intro: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig disc={1} rt={1} diag={1} />
    </Stage>
    <Chip x={1000} y={300} start={wf(scene, 0, 'one hundred twenty five')} color={PU} size={72}>125 unit cubes</Chip>
    <Chip x={1000} y={470} start={wf(scene, 0, 'more than half')} color={GR} size={84}>More than half?</Chip>
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = wf(scene, 2, 'center');
  const pl = pulse(f, t, t + 60);
  const rtP = pulse(f, wf(scene, 2, 'right angle'), wf(scene, 2, 'right angle') + 50);
  const cardAt = 4;
  const lit = [wf(scene, 4, 'nineteen'), wf(scene, 4, 'thirty seven'), wf(scene, 4, 'fifty five'), wf(scene, 5, 'sixty one'), wf(scene, 5, 'seventy three')];
  return (
    <>
      <Stage>
        <Fig disc={1} rt={1} diag={1} ctrO={ease(f, t, 8)} ctr={pl}>
          {rtP > 0 && <polyline points={pts(rtPts(5))} fill="none" stroke={AMB} strokeWidth={6 + 6 * rtP} strokeLinejoin="round" />}
        </Fig>
      </Stage>
      <QCard start={cardAt} m1={wf(scene, 2, 'center')} m2={wf(scene, 3, 'inside')} />
      <ChoiceRow start={(i) => cardAt + 4 + i * 3} lit={(i) => lit[i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = P5(0, 0, 0);
  const G = P5(5, 5, 5);
  const dr = ease(f, wf(scene, 0, 'runs'), 50);
  const tA = wf(scene, 0, 'call it a', 2);
  const tG = wf(scene, 0, 'corner g', 1);
  const t1 = wf(scene, 1, 'through its inside');
  const t2 = wf(scene, 1, 'just touching');
  const sq = (x: number): Pt[] => [[x, 655], [x + 120, 655], [x + 120, 775], [x, 775]];
  return (
    <>
      <Stage>
        <g transform={SMALL}>
          <Fig disc={1} rt={1} diag={1} ab={ease(f, tA, 8)} gl={ease(f, tG, 8)} ls={80}>
            <Seg a={A} b={G} color={PU} w={14} draw={dr} />
          </Fig>
        </g>
        <g opacity={ease(f, t1, 10)}>
          <Poly p={sq(110)} fill="#fff" stroke={DK} w={6} />
          <Seg a={[70, 755]} b={[270, 675]} color={GR} w={12} />
        </g>
        <g opacity={ease(f, t2, 10)}>
          <Poly p={sq(560)} fill="#fff" stroke={DK} w={6} />
          <Seg a={[600, 575]} b={[760, 735]} color={GY} w={12} />
          <Dot p={[680, 655]} color={GY} r={12} />
        </g>
      </Stage>
      <Tag x={170} y={788} start={t1 + 6} size={48} color={DG} center>inside ✓</Tag>
      <Tag x={620} y={788} start={t2 + 6} size={48} color={GY} center>corner only ✗</Tag>
      <QStatic />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <g transform={SMALL}>
        <Fig disc={1} rt={1} diag={1} ab={1} gl={1} ls={80} />
      </g>
    </Stage>
    <QStatic />
    <PauseRing scene={scene} />
  </>
);

// ---------- Solution 1 ----------

const ALL_CORNERS: V3[] = [0, 5].flatMap((x) => [0, 5].flatMap((y) => [0, 5].map((z): V3 => [x, y, z])));
const EDGES: [V3, V3][] = ALL_CORNERS.flatMap((a) =>
  [0, 1, 2].filter((ax) => a[ax] === 0).map((ax): [V3, V3] => [a, a.map((v, i) => (i === ax ? 5 : v)) as V3]),
);
const isAG = (v: V3) => (v[0] === 0 && v[1] === 0 && v[2] === 0) || (v[0] === 5 && v[1] === 5 && v[2] === 5);
const hiddenEdge = (e: [V3, V3]) => e.some((v) => v[0] === 5 && v[1] === 5 && v[2] === 0);

const Sol1Hexagon: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = P5(0, 0, 0);
  const G = P5(5, 5, 5);
  const tRt = wf(scene, 0, 'right angle');
  const rtP = pulse(f, tRt, tRt + 50);
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const Q = P5(...discAt(5, 1.5, 0.9));
  const q1 = ease(f, wf(scene, 1, 'exactly as far'), 12);
  const M = P5(5, 2.5, 0);
  const E0 = P5(5, 0, 0);
  const E1 = P5(5, 5, 0);
  const tFromA = wf(scene, 2, 'from a');
  const tFromG = wf(scene, 2, 'from g');
  const tFive = wf(scene, 2, 'five units');
  const tTwo = wf(scene, 2, 'two and a half');
  const tGrey = wf(scene, 3, 'neither');
  const tLight = wf(scene, 3, 'the cut goes');
  const tMid = wf(scene, 3, 'middle of all');
  const tHex = wf(scene, 3, 'hexagon');
  const hexP = ease(f, tHex, 30);
  const mids = hexPts(5).map((v) => P5(...v));
  return (
    <>
      <Stage>
        <Fig disc={1 - hexP * 0.85} rt={1 - hexP} diag={1} ab={1} gl={1} hex={hexP}>
          {rtP > 0 && <polyline points={pts(rtPts(5))} fill="none" stroke={AMB} strokeWidth={6 + 6 * rtP} strokeLinejoin="round" />}
          {/* L1: a point on the cut, as far from A as from G */}
          <Seg a={Q} b={A} color={AMB} w={7} dash="12 10" draw={q1} o={1 - ease(f, l2, 10)} />
          <Seg a={Q} b={G} color={AMB} w={7} dash="12 10" draw={q1} o={1 - ease(f, l2, 10)} />
          <Dot p={Q} color={AMB} r={15} o={q1 * (1 - ease(f, l2, 10))} />
          {/* L2: the middle of the hidden edge, reached from A and from G */}
          <g opacity={ease(f, wf(scene, 2, 'this edge', 1), 10)}>
            <Seg a={E0} b={E1} color={GY} w={6} dash="10 9" />
            <Dot p={M} color={GR} r={16} />
          </g>
          <Seg a={A} b={E0} color={PU} w={10} draw={ease(f, tFromA, 24)} o={1 - ease(f, l3, 10)} />
          <Seg a={E0} b={M} color={PU} w={10} draw={ease(f, tTwo, 16)} o={1 - ease(f, l3, 10)} />
          <Seg a={G} b={E1} color={AMB} w={10} draw={ease(f, tFromG, 24)} o={1 - ease(f, l3, 10)} />
          <Seg a={E1} b={M} color={AMB} w={10} draw={ease(f, tTwo, 16)} o={1 - ease(f, l3, 10)} />
          {/* L3: the 3 + 3 edges at A and G fade, the other six light up */}
          {EDGES.map((e, i) => {
            const ag = e.some(isAG);
            const [a, b] = [P5(...e[0]), P5(...e[1])];
            const o = ag ? ease(f, tGrey, 12) : ease(f, tLight, 12);
            return <Seg key={i} a={a} b={b} color={ag ? GY : GR} w={ag ? 8 : 12} o={o * (1 - ease(f, tHex, 20) * (ag ? 0 : 0.6))} dash={hiddenEdge(e) ? '10 9' : undefined} />;
          })}
          {mids.map((p, i) => <Dot key={i} p={p} color={GR} r={14} o={ease(f, tMid + i * 5, 8)} />)}
        </Fig>
        <Lbl p={[656, 800]} text="5" color={PU} size={52} o={ease(f, tFive, 8) * (1 - ease(f, l3, 10))} />
        <Lbl p={[604, 380]} text="5" color={AMB} size={52} o={ease(f, tFive, 8) * (1 - ease(f, l3, 10))} />
        <Lbl p={[790, 660]} text="2.5" color={PU} size={52} o={ease(f, tTwo, 8) * (1 - ease(f, l3, 10))} />
        <Lbl p={[668, 560]} text="2.5" color={AMB} size={52} o={ease(f, tTwo, 8) * (1 - ease(f, l3, 10))} />
      </Stage>
      <Tag x={980} y={170} start={wf(scene, 0, 'its middle', 1)} end={l1} color={PU}>It cuts the diagonal in half</Tag>
      <Tag x={980} y={250} start={tRt} end={l1} color={DG}>at a right angle</Tag>
      <Tag x={980} y={170} start={wf(scene, 1, 'exactly as far')} end={l2} color={DG}>as far from A as from G</Tag>
      <EqSplit x={980} y={170} end={l3} parts={[[W('from A:'), tFromA], [W('5 along,'), tFive], [W('then 2.5 across'), tTwo]]} color={PU} />
      <EqSplit x={980} y={250} end={l3} parts={[[W('from G:'), tFromG], [W('5 down,'), tFive], [W('then 2.5 across'), tTwo]]} color="#c77a00" />
      <Tag x={980} y={170} start={wf(scene, 3, 'six edges')} color={DG}>6 edges touch neither A nor G</Tag>
      <Chip x={1250} y={420} start={tHex} color={GR} size={96}>a hexagon!</Chip>
    </>
  );
};

const FloorStack: React.FC<{ o: number; hi: number }> = ({ o, hi }) => (
  <div style={{ position: 'absolute', left: 1100, top: 150, opacity: o }}>
    {[5, 4, 3, 2, 1].map((n) => (
      <div key={n} style={{ width: 520, height: 92, marginBottom: 14, borderRadius: 16, background: n === 1 ? `rgba(123,97,255,${0.18 + 0.5 * hi})` : C.card, border: `4px solid ${n === 1 && hi > 0 ? PU : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: n === 1 && hi > 0.5 ? '#fff' : C.ink }}>
        {n === 1 ? 'layer 1 (bottom)' : n === 5 ? 'layer 5 (top)' : `layer ${n}`}
      </div>
    ))}
  </div>
);

const TX = 1150;
const TY = 720;
const TU = 90;
const tp = (x: number, y: number): Pt => [TX + TU * x, TY - TU * y];

const Sol1Bottom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const l5 = at(scene, 5, 0);
  const tFive = wf(scene, 0, 'five flat layers');
  const lay: [number, number, number, number] = [0, 1, 2, 3].map((i) => ease(f, tFive + i * 12, 16)) as [number, number, number, number];
  const tUp = wf(scene, 1, 'two and a half', 0);
  const tIn = wf(scene, 1, 'two and a half', 0, 0, 1);
  const E1 = P5(5, 0, 2.5);
  const TOP = P5(5, 0, 5);
  const E2 = P5(2.5, 0, 5);
  const s1 = P5(5, 0, 3.5);
  const s2 = P5(4, 0, 3.5);
  const tClimb = wf(scene, 2, 'climbs');
  const tOne = wf(scene, 2, 'one unit');
  const topO = ease(f, wf(scene, 3, 'from above'), 14);
  const tFloor = wf(scene, 3, 'sits over');
  const tStrip = wf(scene, 3, 'the strip');
  const tBand = wf(scene, 3, 'between these');
  const t4 = wf(scene, 4, 'rows of four', 2);
  const t3 = wf(scene, 4, 'three');
  const t2 = wf(scene, 4, 'and two', 1);
  const zoom = ease(f, wf(scene, 5, 'clips'), 14);
  const tNine = wf(scene, 5, 'nine');
  const zs = 250;
  const tri1: Pt[] = [[1110 + zs, 340 + zs / 2], [1110 + zs / 2, 340], [1110 + zs, 340]];
  const tri2: Pt[] = [[1500, 340 + zs], [1500 + zs / 2, 340 + zs], [1500, 340 + zs / 2]];
  const rowT = (s: number) => (s === 5 ? t4 : s === 6 ? t3 : t2);
  return (
    <>
      <Stage>
        <Fig disc={0} hex={1} ab={1} gl={1} diag={1}>
          <LayerTint k={0} o={ease(f, wf(scene, 0, 'floors'), 14)} />
          <LayerLines o={lay} />
          <g opacity={1 - ease(f, l2, 10)}>
            <Seg a={E1} b={TOP} color={AMB} w={9} dash="3 14" draw={ease(f, tUp, 22)} />
            <Seg a={TOP} b={E2} color={AMB} w={9} dash="3 14" draw={ease(f, tIn, 22)} />
          </g>
          <Seg a={E1} b={s1} color={AMB} w={11} draw={ease(f, tClimb, 14)} />
          <Seg a={s1} b={s2} color={AMB} w={11} draw={ease(f, tOne, 14)} />
        </Fig>
        <Lbl p={[900, 418]} text="2.5 up" color="#c77a00" size={52} o={ease(f, tUp + 14, 8) * (1 - ease(f, l2, 10))} />
        <Lbl p={[680, 316]} text="2.5 in" color="#c77a00" size={52} o={ease(f, tIn + 14, 8) * (1 - ease(f, l2, 10))} />
        <Lbl p={[880, 478]} text="1 up" color="#c77a00" size={52} o={ease(f, tClimb + 10, 8) * (1 - topO)} />
        <Lbl p={[770, 400]} text="1 in" color="#c77a00" size={52} o={ease(f, tOne + 10, 8) * (1 - topO)} />
        {topO > 0 && (
          <g opacity={topO * (1 - zoom)}>
            <Top ox={TX} oy={TY} u={TU} rows={ROWS[0]} rowO={(s) => (f >= l4 ? ease(f, rowT(s), 12) : 0)} band={[6.5, 7.5]} bandO={ease(f, tBand, 14)} />
            <Lbl p={[1112, 748]} text="A" color={PU} size={52} />
            <Dot p={tp(0, 0)} color={PU} r={12} />
            <Seg a={tp(5, 2.5)} b={tp(2.5, 5)} color={GR} w={9} draw={ease(f, tFloor, 16)} />
            <Seg a={tp(5, 1.5)} b={tp(1.5, 5)} color={GR} w={9} dash="14 12" draw={ease(f, tStrip, 16)} />
            <g opacity={1 - ease(f, l4, 10)}>
              <Lbl p={[1625, 470]} text="floor" color={GR} size={52} anchor="start" o={ease(f, tFloor + 8, 8)} />
              <Lbl p={[1625, 590]} text="1 up" color={GR} size={52} anchor="start" o={ease(f, tStrip + 8, 8)} />
            </g>
            {[[4, t4, 1285], [3, t3, 1375], [2, t2, 1465]].map(([c, t, x]) => <Lbl key={c} p={[x, 235]} text={String(c)} color={DG} size={56} o={ease(f, t, 8)} />)}
          </g>
        )}
        {zoom > 0 && (
          <g opacity={zoom}>
            <Poly p={[[1110, 340], [1110 + zs, 340], [1110 + zs, 340 + zs], [1110, 340 + zs]]} fill="#fff" stroke={DK} w={6} />
            <Poly p={[[1500, 340], [1500 + zs, 340], [1500 + zs, 340 + zs], [1500, 340 + zs]]} fill="#fff" stroke={DK} w={6} />
            <Poly p={tri1} fill={GR} fo={0.55} stroke={GR} w={6} o={ease(f, wf(scene, 5, 'does go inside'), 12)} />
            <Poly p={tri2} fill={GR} fo={0.55} stroke={GR} w={6} o={ease(f, wf(scene, 5, 'does go inside'), 12)} />
          </g>
        )}
      </Stage>
      <FloorStack o={(1 - topO) * ease(f, 4, 12)} hi={ease(f, wf(scene, 0, 'floors'), 12)} />
      <Tag x={1000} y={765} start={tClimb} end={l3} color={DG}>1 up = 1 closer to A</Tag>
      {zoom > 0.5 && (
        <>
          <Tag x={1235} y={636} start={wf(scene, 5, 'of four', 1)} center color={C.ink}>a row of 4</Tag>
          <Tag x={1625} y={636} start={wf(scene, 5, 'and two', 1)} center color={C.ink}>a row of 2</Tag>
        </>
      )}
      <EqSplit x={1010} y={725} parts={[[T`4 + 3 + 2`, wf(scene, 5, 'so the')], [T`= 9`, tNine]]} size={64} />
      <Chip x={1450} y={740} start={tNine + 6} color={PU} size={48}>bottom layer: 9</Chip>
    </>
  );
};

const SX = [980, 1160, 1340, 1520, 1700];
const SY = 560;
const SU = 30;
const COUNTS = [9, 12, 13, 12, 9];

const Sol1Stack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const tSecond = wf(scene, 0, 'second layer');
  const slide = ease(f, wf(scene, 0, 'slides'), 30);
  const tFive = wf(scene, 0, 'five', 0, 0, 0);
  const t12 = wf(scene, 0, 'twelve');
  const tMid = wf(scene, 1, 'middle layer');
  const t13 = wf(scene, 1, 'thirteen');
  const tTop = wf(scene, 2, 'the top two');
  const turn = ease(f, wf(scene, 2, 'seen from g'), 36);
  const t12b = wf(scene, 2, 'twelve again');
  const t9b = wf(scene, 2, 'then nine');
  const tSum = wf(scene, 3, 'nine plus');
  const t55 = wf(scene, 3, 'fifty five');
  const tC = wf(scene, 3, 'choice c');
  const cEnd = lineEnd(scene, 3);
  const tintK = f < l1 ? 1 : f < l2 ? 2 : f < t12b ? 3 : 4;
  const vis = [1, ease(f, tSecond, 12), ease(f, tMid, 12), ease(f, tTop, 12), ease(f, tTop + 6, 12)];
  const cnt = [0, t12, t13, t12b, t9b];
  const cx = (k: number) => SX[k] + (SU * 5) / 2;
  const pic = (k: number) => {
    if (k === 3 || k === 4) {
      const kk = k === 3 ? 1 : 0;
      return (
        <g transform={`translate(${cx(k)} ${SY - (SU * 5) / 2}) rotate(${180 * turn}) scale(${1 - 0.3 * Math.sin(Math.PI * turn)}) translate(${-cx(k)} ${(SU * 5) / 2 - SY})`}>
          <Top ox={SX[k]} oy={SY} u={SU} rows={ROWS[kk]} band={[6.5 - kk, 7.5 - kk]} sw={4} />
        </g>
      );
    }
    const lo = k === 1 ? 6.5 - slide : 6.5 - k;
    return <Top ox={SX[k]} oy={SY} u={SU} rows={k === 1 && slide < 0.95 ? [] : ROWS[k]} band={[lo, lo + 1]} sw={4} />;
  };
  return (
    <>
      <Stage>
        <Fig hex={1} ab={1} gl={1} diag={1}>
          <LayerLines o={[1, 1, 1, 1]} color="#b9aef7" />
          <LayerTint k={tintK} fo={0.3} />
        </Fig>
        {SX.map((x, k) => (
          <g key={k} opacity={vis[k]}>
            {pic(k)}
            <Lbl p={[cx(k), 362]} text={String(k + 1)} color={PU} size={56} />
          </g>
        ))}
      </Stage>
      <Tag x={980} y={270} start={4} end={l4} color={C.muted}>layers (1 = bottom)</Tag>
      {COUNTS.map((c, k) => <TexAt key={k} p={[cx(k), 625]} tex={String(c)} start={k === 0 ? 4 : cnt[k]} size={64} />)}
      <EqSplit x={990} y={690} end={l1} parts={[[T`5`, tFive], [T`+ 4`, wf(scene, 0, 'four')], [T`+ 3`, wf(scene, 0, 'and three')], [T`= 12`, t12]]} size={60} />
      <EqSplit x={990} y={690} end={l2} parts={[[T`4`, wf(scene, 1, 'rows of four', 2)], [T`+ 5`, wf(scene, 1, 'five')], [T`+ 4`, wf(scene, 1, 'and four', 1)], [T`= 13`, t13]]} size={60} />
      <TexAt p={[1022, 730]} anchor="l" tex={T`9 + 12 + 13 + 12 + 9`} start={tSum} end={t55 + 7} size={58} />
      <Boxed x={990} y={690} start={t55} end={l4} tex={T`9 + 12 + 13 + 12 + 9 = 55`} size={58} />
      <ChoiceRow x={990} y={110} start={() => tC} hit={cEnd} />
      <Chime start={cEnd} />
      <EqSplit x={990} y={675} parts={[[T`\dfrac{125}{2}`, wf(scene, 4, 'half of')], [T`= 62.5`, wf(scene, 4, 'sixty two')]]} size={56} />
      <EqSplit x={1480} y={715} parts={[[T`55 < 62.5`, wf(scene, 4, 'fewer than')]]} size={64} color={DG} />
    </>
  );
};

// ---------- Solution 2 ----------

const BIGN: Pt = [1400, 740];
const BIGK = 2.2;

const Sol2Score: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const A = P5(0, 0, 0);
  const tScore = wf(scene, 1, 'give every');
  const ar = ease(f, wf(scene, 1, 'steps from'), 14) * (1 - ease(f, l2, 10));
  const sample = ease(f, wf(scene, 1, 'corner point'), 12) * (1 - ease(f, l3, 10));
  const tAll = wf(scene, 2, 'all six');
  const mids = hexPts(5);
  const perms = ['5 + 2.5 + 0', '2.5 + 5 + 0', '0 + 5 + 2.5', '0 + 2.5 + 5', '2.5 + 0 + 5', '5 + 0 + 2.5'];
  const glow = ease(f, wf(scene, 3, 'flat surface'), 14);
  const l5 = ease(f, l4, 14);
  const V = mkV(BIGN, BIGK);
  const [N, Nx, , , Nxy, , , F] = CORNERS.map(V);
  const tStep = [wf(scene, 4, 'one step'), wf(scene, 4, 'farther'), wf(scene, 4, 'each way')];
  const panelOut = l4 - 6;
  return (
    <>
      <Stage>
        <g opacity={1 - l5 * 0.8}>
          <Fig hex={1} glow={glow} ab={1} gl={1} diag={1}>
            <Arrow a={A} b={P5(1.8, 0, 0)} color={PU} o={ar} w={8} />
            <Arrow a={A} b={P5(0, 1.8, 0)} color={PU} o={ar} w={8} />
            <Arrow a={A} b={P5(0, 0, 1.8)} color={PU} o={ar} w={8} />
            <Dot p={P5(2, 0, 1)} color={AMB} r={15} o={sample} />
            {mids.map((m, i) => <Dot key={i} p={P5(...m)} color={AMB} r={14 + 12 * pulse(f, tAll + 12 + i * 12, tAll + 12 + i * 12 + 18)} o={ease(f, tAll + 12 + i * 12, 8)} />)}
          </Fig>
          <Lbl p={[640, 826]} text="x" color={PU} size={52} o={ar} />
          <Lbl p={[400, 738]} text="y" color={PU} size={52} o={ar} />
          <Lbl p={[466, 690]} text="z" color={PU} size={52} o={ar} />
          <Lbl p={[700, 748]} text="(2, 0, 1)" color="#c77a00" size={50} o={sample} />
        </g>
        {l5 > 0 && (
          <g opacity={l5}>
            <MiniCube o={BIGN} k={BIGK} />
            <Arrow a={N} b={Nx} color={AMB} w={7} o={ease(f, tStep[0], 8)} />
            <Arrow a={Nx} b={Nxy} color={AMB} w={7} o={ease(f, tStep[1], 8)} />
            <Arrow a={Nxy} b={F} color={AMB} w={7} o={ease(f, tStep[2], 8)} />
            <Dot p={N} color={PU} r={14} />
            <Dot p={F} color={DK} r={14} o={ease(f, wf(scene, 4, 'far corner'), 8)} />
            <Lbl p={[N[0] - 80, N[1] + 40]} text="near" color={PU} size={50} o={ease(f, wf(scene, 4, 'near corner'), 8)} />
            <Lbl p={[F[0] + 70, F[1] - 24]} text="far" color={DK} size={50} o={ease(f, wf(scene, 4, 'far corner'), 8)} />
            <Lbl p={[Nx[0] + 62, (N[1] + Nx[1]) / 2 + 20]} text="+1" color="#c77a00" size={50} o={ease(f, tStep[0], 8)} />
            <Lbl p={[Nxy[0] + 70, Nxy[1] - 50]} text="+1" color="#c77a00" size={50} o={ease(f, tStep[1], 8)} />
            <Lbl p={[F[0] + 56, F[1] + 50]} text="+1" color="#c77a00" size={50} o={ease(f, tStep[2], 8)} />
          </g>
        )}
      </Stage>
      <Tag x={980} y={150} start={tScore} end={panelOut} color={PU}>score = steps from A, added</Tag>
      <EqSplit x={980} y={250} end={l2} parts={[[T`2 + 0 + 1`, wf(scene, 1, 'along')], [T`= 3`, wf(scene, 1, 'added up')]]} size={64} color="#c77a00" />
      {perms.map((p, i) => (
        <TexAt key={i} p={[i < 3 ? 1100 : 1560, 270 + (i % 3) * 80]} tex={p} start={tAll + 12 + i * 12} end={panelOut} size={56} />
      ))}
      <EqSplit x={980} y={540} end={panelOut} parts={[[T`5`, wf(scene, 2, 'five', 0, 0, 0)], [T`+ 2.5`, wf(scene, 2, 'two and a half')], [T`+ 0`, wf(scene, 2, 'zero')], [T`= 7.5`, wf(scene, 2, 'seven and a half')]]} size={68} lastColor={DG} />
      <EqSplit x={980} y={670} end={panelOut} parts={[[T`x + y + z = 7.5`, wf(scene, 3, 'exactly seven')]]} size={68} color={DG} />
      <TexAt p={[1680, 560]} tex={T`+ 3`} start={wf(scene, 4, 'three more')} size={72} color="#c77a00" />
    </>
  );
};

const Sol2Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const V = mkV(BIGN, BIGK);
  const F = V([1, 1, 1]);
  const tri: Pt[] = [V([0.5, 1, 1]), V([1, 0.5, 1]), V([1, 1, 0.5])];
  const cutO = ease(f, wf(scene, 1, 'seven and a half'), 14);
  const cubeO = 1 - ease(f, l2, 10);
  const nx = (v: number) => 1100 + 95 * (v - 4);
  const nl = ease(f, l2, 12);
  const tMiss = wf(scene, 2, 'both are missed');
  const rows: [number, number][] = [[4, wf(scene, 2, 'four')], [8, wf(scene, 2, 'eight')]];
  const rows3: [number, number][] = [[5, wf(scene, 3, 'five')], [6, wf(scene, 3, 'six')], [7, wf(scene, 3, 'seven')]];
  const D1 = P5(2, 2, 1);
  return (
    <>
      <Stage>
        <g transform="translate(90 140) scale(0.7)">
          <Fig hex={1} ab={1} gl={1} ls={74} diag={1}>
            <Dot p={D1} color={AMB} r={18} o={ease(f, wf(scene, 0, 'two two one'), 10)} />
          </Fig>
        </g>
        <g opacity={cubeO}>
          <MiniCube o={BIGN} k={BIGK} />
          <Bubbles o={BIGN} k={BIGK} L={5} lvl={7.5} start={wf(scene, 0, 'corner scores')} stagger={5} />
          <Poly p={tri} fill={GR} fo={0.55 * cutO} stroke={GR} w={7} o={cutO} />
        </g>
        {nl > 0 && (
          <g opacity={nl}>
            <Seg a={[nx(3.7), 440]} b={[nx(11.3), 440]} color={DK} w={4} />
            {Array.from({ length: 8 }, (_, i) => i + 4).map((v) => (
              <g key={v}>
                <line x1={nx(v)} y1={428} x2={nx(v)} y2={452} stroke={DK} strokeWidth={4} />
                <Lbl p={[nx(v), 492]} text={String(v)} color={DK} size={48} />
              </g>
            ))}
            <Seg a={[nx(7.5), 410]} b={[nx(7.5), 790]} color={GR} w={8} dash="10 9" />
            <Lbl p={[nx(7.5), 380]} text="7.5" color={DG} size={56} />
            {rows.map(([L, t], i) => (
              <g key={L} opacity={ease(f, t, 10) * (1 - ease(f, l3, 10))}>
                <Seg a={[nx(L), 580 + i * 70]} b={[nx(L + 3), 580 + i * 70]} color={GY} w={22} />
                <Dot p={[nx(L), 580 + i * 70]} color={GY} r={14} />
                <Dot p={[nx(L + 3), 580 + i * 70]} color={GY} r={14} />
                <Lbl p={[1040, 580 + i * 70]} text={`lowest ${L}`} color={C.muted} size={48} anchor="end" />
                <Lbl p={[nx(L + 1.5), 580 + i * 70 + 4]} text="✗" color={RD} size={64} o={ease(f, tMiss, 8)} />
              </g>
            ))}
            {rows3.map(([L, t], i) => (
              <g key={L} opacity={ease(f, t, 10) * ease(f, l3, 10)}>
                <Seg a={[nx(L), 540 + i * 62]} b={[nx(L + 3), 540 + i * 62]} color={GR} w={22} />
                <Dot p={[nx(L), 540 + i * 62]} color={GR} r={14} />
                <Dot p={[nx(L + 3), 540 + i * 62]} color={GR} r={14} />
                <Lbl p={[1040, 540 + i * 62]} text={`lowest ${L}`} color={DG} size={48} anchor="end" />
              </g>
            ))}
          </g>
        )}
      </Stage>
      <TexAt p={[BIGN[0], 255]} tex={T`\text{near corner } (2, 2, 1)`} start={wf(scene, 0, 'near corner')} end={l2} size={56} />
      <Tag x={1700} y={330} start={cutO > 0.2 ? wf(scene, 1, 'seven and a half') : INF} end={l2} color={DG} center>cut at 7.5</Tag>
      <Tag x={1750} y={560} start={wf(scene, 1, 'right through')} end={l2} color={DG} center>inside ✓</Tag>
      <Boxed x={985} y={715} start={wf(scene, 3, 'five six')} tex={T`\text{lowest score} = 5,\ 6\ \text{or}\ 7`} size={58} />
    </>
  );
};

// ---------- Solution 2, the list ----------

/** One list row: the KaTeX pattern, its "6 orders" tag. */
const CRow: React.FC<{ y: number; tex: string; start: number; tag?: string; tagAt?: number; end?: number; color?: string }> = ({ y, tex, start, tag, tagAt = INF, end = INF, color }) => (
  <>
    <TexAt p={[990, y]} anchor="l" tex={tex} start={start} end={end} size={56} color={color} />
    {tag && <Tag x={1300} y={y - 29} start={tagAt} end={end} color="#c77a00">{tag}</Tag>}
  </>
);
const Total: React.FC<{ y: number; text: string; start: number; end?: number }> = ({ y, text, start, end }) => (
  <TexAt p={[1700, y]} tex={text} start={start} end={end} size={72} color={DG} />
);

const Sol2Count: SceneComponent = ({ scene }) => {
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l5 = at(scene, 5, 0);
  const l6 = at(scene, 6, 0);
  const l4 = at(scene, 4, 0);
  const o6 = wf(scene, 1, 'six orders');
  const orders = ['(4,1,0)', '(4,0,1)', '(1,4,0)', '(1,0,4)', '(0,4,1)', '(0,1,4)'];
  const tEq = wf(scene, 6, 'eighteen');
  const cEnd = lineEnd(scene, 6);
  const Y = [255, 333, 411, 489, 567];
  return (
    <>
      <Tag x={100} y={170} start={4} w={760} color={C.muted}>A cube is cut when its lowest score is 5, 6 or 7.</Tag>
      <Tag x={100} y={400} start={wf(scene, 2, 'eighteen')} color={PU}>lowest 5: 18 cubes</Tag>
      <Tag x={100} y={490} start={wf(scene, 4, 'nineteen')} color={PU}>lowest 6: 19 cubes</Tag>
      <Tag x={100} y={580} start={wf(scene, 5, 'eighteen')} color={PU}>lowest 7: 18 cubes</Tag>
      <TexAt p={[990, 190]} anchor="l" tex={T`(i,\ j,\ k)`} start={wf(scene, 0, 'each of')} end={at(scene, 1, 0)} size={64} />
      <Tag x={1290} y={160} start={wf(scene, 0, 'zero to four')} end={at(scene, 1, 0)} color={PU}>each 0 to 4</Tag>
      {/* L1 + L2: lowest score 5 */}
      <Tag x={980} y={150} start={wf(scene, 1, 'score five', 1)} end={l3} color={PU}>lowest score 5</Tag>
      <CRow y={Y[0]} tex="(4,1,0)" start={wf(scene, 1, 'four one zero')} tag="6 orders" tagAt={o6} end={l3} />
      <CRow y={Y[1]} tex="(3,2,0)" start={wf(scene, 1, 'three two zero')} tag="6 orders" tagAt={o6} end={l3} />
      <Total y={294} text="12" start={wf(scene, 1, 'twelve')} end={l3} />
      {orders.map((t, i) => <TexAt key={i} p={[990 + (i % 3) * 270, 650 + Math.floor(i / 3) * 78]} anchor="l" tex={t} start={o6 + 6 + i * 5} end={l2} size={56} color={C.muted} />)}
      <CRow y={Y[2]} tex="(3,1,1)" start={wf(scene, 2, 'three one one')} tag="3 orders" tagAt={wf(scene, 2, 'three orders')} end={l3} />
      <CRow y={Y[3]} tex="(2,2,1)" start={wf(scene, 2, 'two two one')} tag="3 orders" tagAt={wf(scene, 2, 'three orders')} end={l3} />
      <Total y={450} text="6" start={wf(scene, 2, 'six more')} end={l3} />
      <EqSplit x={990} y={541} end={l3} parts={[[T`12 + 6`, wf(scene, 2, 'six more')], [T`= 18`, wf(scene, 2, 'eighteen')]]} size={64} lastColor={DG} />
      {/* L3 + L4: lowest score 6 */}
      <Tag x={980} y={150} start={wf(scene, 3, 'score six', 1)} end={l5} color={PU}>lowest score 6</Tag>
      <CRow y={Y[0]} tex="(4,2,0)" start={wf(scene, 3, 'four two zero')} tag="6 orders" tagAt={wf(scene, 3, 'six orders')} end={l5} />
      <CRow y={Y[1]} tex="(3,2,1)" start={wf(scene, 3, 'three two one')} tag="6 orders" tagAt={wf(scene, 3, 'six orders')} end={l5} />
      <Total y={294} text="12" start={wf(scene, 3, 'twelve')} end={l5} />
      <CRow y={Y[2]} tex="(4,1,1)" start={wf(scene, 4, 'four one one')} tag="3 orders" tagAt={wf(scene, 4, 'make six')} end={l5} />
      <CRow y={Y[3]} tex="(3,3,0)" start={wf(scene, 4, 'three three zero')} tag="3 orders" tagAt={wf(scene, 4, 'make six')} end={l5} />
      <Total y={450} text="6" start={wf(scene, 4, 'six more')} end={l5} />
      <CRow y={Y[4]} tex="(2,2,2)" start={wf(scene, 4, 'two two two')} tag="1 order" tagAt={wf(scene, 4, 'two two two')} end={l5} />
      <Total y={Y[4]} text="1" start={wf(scene, 4, 'just one')} end={l5} />
      <EqSplit x={990} y={620} end={l5} parts={[[T`12 + 6 + 1`, wf(scene, 4, 'just one')], [T`= 19`, wf(scene, 4, 'nineteen')]]} size={64} lastColor={DG} />
      {/* L5: lowest score 7 */}
      <Tag x={980} y={150} start={wf(scene, 5, 'score seven', 1)} end={l6} color={PU}>lowest score 7</Tag>
      <TexAt p={[990, Y[0]]} anchor="l" tex={T`(4,3,0)\ \text{from A}`} start={wf(scene, 5, 'count steps')} end={l6} size={56} />
      <TexAt p={[990, Y[1]]} anchor="l" tex={T`=\ (0,1,4)\ \text{from G}`} start={wf(scene, 5, 'from g')} end={l6} size={56} />
      <TexAt p={[990, Y[2]]} anchor="l" tex={T`7 \text{ from A is } 5 \text{ from G}`} start={wf(scene, 5, 'it matches')} end={l6} size={56} />
      <TexAt p={[990, 505]} anchor="l" tex={T`18`} start={wf(scene, 5, 'eighteen')} end={l6} size={72} color={DG} />
      {/* L6: the total */}
      <ChoiceRow x={990} y={150} start={() => l6} hit={cEnd} />
      <EqSplit x={990} y={330} parts={[[T`18`, tEq], [T`+ 19`, wf(scene, 6, 'nineteen')], [T`+ 18`, wf(scene, 6, 'eighteen', 0, 0, 1)], [T`= 55`, wf(scene, 6, 'fifty five')]]} size={72} lastColor={DG} />
      <Chime start={cEnd} />
    </>
  );
};

// ---------- traps ----------

const TrapCard: React.FC<{ y: number; tex: string; start: number; letter: string; cross?: number }> = ({ y, tex, start, letter, cross = INF }) => {
  const f = useCurrentFrame();
  const c = ease(f, cross, 10);
  return (
    <div style={{ position: 'absolute', left: 960, top: y, width: 880, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 22, background: C.card, border: `6px solid ${RD}`, borderRadius: 24, padding: '8px 30px', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 52, fontWeight: 900, color: RD }}>{letter}</div>
      <Tex tex={tex} size={56} />
      {c > 0 && <div style={{ marginLeft: 'auto', fontSize: 60, fontWeight: 900, color: RD, opacity: c }}>✗</div>}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const tiles: [number, number][] = [[5, 18], [6, 19], [7, 18]];
  const tT = [wf(scene, 0, 'middle group'), wf(scene, 1, 'nineteen plus'), wf(scene, 1, 'leaves out')];
  const t25 = wf(scene, 3, 'twenty five');
  const tBut = wf(scene, 3, 'but the middle');
  const tw = wf(scene, 4, 'twice');
  return (
    <>
      {tiles.map(([L, c], i) => {
        const lit = i === 1 ? f < l1 || (f >= l1 && f < l2) : i === 0 ? f >= l1 : false;
        const dark = i === 2 && f >= tT[2] && f < l2;
        const mid = i === 1 && f < l1 ? ease(f, tT[0], 10) : 1;
        const on = i === 1 ? mid : i === 0 ? (f >= l1 ? 1 : 0.35) : f >= l2 ? 1 : dark ? 0.2 : 0.35;
        const ex = (i === 0 || i === 2) && f >= l2 && f < l3 ? 0.9 : 1;
        const red = i === 0 && f >= tw;
        void lit;
        return (
          <div key={L} style={{ position: 'absolute', left: 960 + i * 300, top: 100, width: 280, height: 160, boxSizing: 'border-box', borderRadius: 22, background: i === 1 || on > 0.5 ? 'rgba(12,194,129,0.2)' : '#eceef4', border: `${red ? 10 : 6}px solid ${red ? RD : on > 0.5 ? GR : GY}`, textAlign: 'center', opacity: Math.max(on, 0.35) * ex, ...fadeUp(f, 4 + i * 4) }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginTop: 2, lineHeight: 1.1 }}>lowest {L}</div>
            <div style={{ fontSize: 72, fontWeight: 900, lineHeight: 1.1 }}>{c}</div>
          </div>
        );
      })}
      <TrapCard y={290} letter="A" tex={T`19`} start={wf(scene, 0, 'nineteen')} cross={lineEnd(scene, 0) - 10} />
      <TrapCard y={408} letter="B" tex={T`19 + 18 = 37`} start={wf(scene, 1, 'thirty seven')} cross={lineEnd(scene, 1) - 10} />
      <TrapCard y={526} letter="D" tex={f < l3 ? T`61` : f < tBut ? T`18 + 25 + 18 = 61` : T`18 + \cancel{25} + 18 = 61`} start={wf(scene, 2, 'sixty one')} cross={lineEnd(scene, 3) - 10} />
      <Tag x={1650} y={550} start={wf(scene, 3, 'only nineteen')} color={DG}>19</Tag>
      <TrapCard y={644} letter="E" tex={T`18 + 19 + 18 + ${'\\textcolor{#ef4343}{18}'} = 73`} start={wf(scene, 4, 'seventy three')} cross={lineEnd(scene, 4) - 10} />
      <div style={{ position: 'absolute', left: 100, top: 130, background: C.green, color: '#fff', borderRadius: 24, padding: '10px 34px', fontSize: 60, fontWeight: 900, ...fadeUp(f, 6) }}>
        <span style={{ fontSize: 48, opacity: 0.8, marginRight: 12 }}>C</span>55 ✓
      </div>
      <Stage>
        <g opacity={ease(f, wf(scene, 2, 'full'), 12)}>
          <Top ox={120} oy={770} u={70} rows={[0, 1, 2, 3, 4, 5, 6, 7, 8]} sw={4} />
        </g>
        <Lbl p={[295, 595]} text="25" color={RD} size={96} o={ease(f, t25, 10)} />
        <Seg a={[195, 650]} b={[395, 540]} color={RD} w={10} o={ease(f, wf(scene, 3, 'but the middle'), 10)} />
      </Stage>
      <Tag x={295} y={340} start={wf(scene, 2, 'full')} end={l3} center color={C.ink}>a full 5 × 5 slice</Tag>
      <Tag x={295} y={790} start={wf(scene, 3, 'only nineteen')} center color={DG}>only 19 cubes</Tag>
    </>
  );
};

// ---------- variant ----------

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig n={4} disc={1} rt={1} diag={1} />
    </Stage>
    <QCard n={4} start={wf(scene, 0, 'your turn')} />
    <Tag x={985} y={700} start={wf(scene, 0, 'sixty four')} color={PU} size={56}>64 unit cubes</Tag>
    <Chip x={1560} y={670} start={wf(scene, 1, 'how many')} color={PU} size={110}>?</Chip>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <g transform={SMALL}>
        <Fig n={4} disc={1} rt={1} diag={1} />
      </g>
    </Stage>
    <QCard n={4} start={-30} />
    <Tag x={985} y={700} start={-30} color={PU} size={56}>64 unit cubes</Tag>
    <PauseRing scene={scene} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const l2 = at(scene, 2, 0);
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const hexP = ease(f, wf(scene, 0, 'halfway'), 30);
  const O1: Pt = [1100, 740];
  const O2: Pt = [1560, 740];
  const K = 1.9;
  const tL3 = wf(scene, 1, 'lowest score three');
  const tL6 = wf(scene, 1, 'lowest score six');
  const tTouch = wf(scene, 1, 'only touch');
  const o6 = wf(scene, 3, 'six orders');
  const tEnd = lineEnd(scene, 4);
  return (
    <>
      <Stage>
        <Fig n={4} disc={1 - hexP * 0.85} rt={1 - hexP} diag={1} hex={hexP} ab={1} gl={1} />
        <Lbl p={[690, 160]} text="12" color={PU} size={56} anchor="start" o={ease(f, wf(scene, 0, 'twelve'), 8)} />
        <g opacity={(1 - ease(f, l2, 10)) * ease(f, l1, 8)}>
          <MiniCube o={O1} k={K} />
          <MiniCube o={O2} k={K} />
          <Bubbles o={O1} k={K} L={3} lvl={6} start={tL3} stagger={3} />
          <Bubbles o={O2} k={K} L={6} lvl={6} start={tL6} stagger={3} />
        </g>
      </Stage>
      <EqSplit x={980} y={150} end={l1} parts={[[T`4 + 4 + 4`, wf(scene, 0, 'g scores')], [T`= 12`, wf(scene, 0, 'twelve')]]} size={64} lastColor={DG} />
      <EqSplit x={980} y={290} end={l1} parts={[[T`\dfrac{12}{2}`, wf(scene, 0, 'halfway')], [T`= 6`, wf(scene, 0, 'score six', 1)]]} size={64} lastColor={DG} />
      <Tag x={1115} y={290} start={tL3} end={l2} center color={PU}>lowest 3</Tag>
      <Tag x={1575} y={290} start={tL6} end={l2} center color={PU}>lowest 6</Tag>
      <Tag x={1115} y={785} start={tTouch} end={l2} center color={GY}>only touches</Tag>
      <Tag x={1575} y={785} start={tTouch + 14} end={l2} center color={GY}>only touches</Tag>
      <EqSplit x={980} y={150} parts={[[T`\text{lowest score}`, wf(scene, 2, 'its lowest')], [T`= 4\ \text{or}\ 5`, wf(scene, 2, 'four')]]} size={64} lastColor={DG} />
      <CRow y={Y3[0]} tex="(3,1,0)" start={wf(scene, 3, 'three one zero')} tag="6 orders" tagAt={o6} end={l4} />
      <CRow y={Y3[1]} tex="(2,2,0)" start={wf(scene, 3, 'two two zero')} tag="3 orders" tagAt={wf(scene, 3, 'in three')} end={l4} />
      <CRow y={Y3[2]} tex="(2,1,1)" start={wf(scene, 3, 'two one one')} tag="3 orders" tagAt={wf(scene, 3, 'in three', 0, 0, 1)} end={l4} />
      <Total y={378} text="12" start={wf(scene, 3, 'twelve')} end={l4} />
      <TexAt p={[990, 300]} anchor="l" tex={T`(3,2,0)\ \text{from A}`} start={wf(scene, 4, 'counted')} size={56} />
      <TexAt p={[990, 378]} anchor="l" tex={T`=\ (0,1,3)\ \text{from G}`} start={wf(scene, 4, 'from g')} size={56} />
      <EqSplit x={990} y={470} parts={[[T`12`, wf(scene, 4, 'twelve', 0, 0, 0)], [T`+ 12`, wf(scene, 4, 'twelve', 0, 0, 1)], [T`= 24`, wf(scene, 4, 'twenty four')]]} size={72} lastColor={DG} />
      <Chime start={tEnd} />
    </>
  );
};
const Y3 = [300, 378, 456];

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const O: Pt = [560, 700];
  const K = 2.4;
  const V = mkV(O, K);
  const tri: Pt[] = [V([0.5, 1, 1]), V([1, 0.5, 1]), V([1, 1, 0.5])];
  const c1 = ease(f, at(scene, 0, 0.1), 14);
  const cut = ease(f, wf(scene, 0, 'exactly when'), 14);
  const chip = (y: number, t: number, text: string) => (
    <Chip x={1060} y={y} start={t} color={GR} soft size={52}>{text}</Chip>
  );
  return (
    <>
      <Stage>
        <g opacity={c1}>
          <MiniCube o={O} k={K} />
          <Poly p={tri} fill={GR} fo={0.55 * cut} stroke={GR} w={7} o={cut} />
          <Bubbles o={O} k={K} L={5} lvl={7.5} start={at(scene, 0, 0.1)} stagger={0} />
        </g>
      </Stage>
      <Tag x={560} y={760} start={wf(scene, 0, 'both sides')} center color={DG}>corners on both sides</Tag>
      {chip(260, wf(scene, 1, 'score the corners'), 'score the corners')}
      {chip(400, wf(scene, 1, 'find the'), 'find the lowest scores')}
      {chip(540, wf(scene, 1, 'count each'), 'count each group once')}
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-hexagon': Sol1Hexagon,
  'sol1-bottom': Sol1Bottom,
  'sol1-stack': Sol1Stack,
  'sol2-score': Sol2Score,
  'sol2-test': Sol2Test,
  'sol2-count': Sol2Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 5x5x5 cube with its diagonal and a flat disc. No hexagon, no numbers, no A / G.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Through', 'the', <span key="m" style={{ color: RD }}>Middle</span>]}>
    <svg viewBox="200 140 640 740" style={{ width: '100%', height: '100%' }}>
      <Fig disc={1} rt={1} diag={1} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
