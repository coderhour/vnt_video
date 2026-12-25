import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-line-through-crossing-point';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const PURP = C.violet;
export const INK = C.ink;
export const GREEN = C.primary;
export const OK = C.green;
export const RED = C.red;
export const AMBER = '#f59e0b';
export const GRAY = '#9aa1b0';
export const PX = 1060; // right panel x
export const NEVER = 1e9;

export type V = [number, number];
export type Spec = { r1: number; r2: number; d: number; ox: number; oy: number; U: number };
export const MAIN: Spec = { r1: 7, r2: 9, d: 10, ox: 340, oy: 490, U: 36 };
export const VAR: Spec = { r1: 8, r2: 15, d: 17, ox: 280, oy: 490, U: 22 };
export const INSET: Spec = { r1: 7, r2: 9, d: 10, ox: 1190, oy: 640, U: 17 };

export const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));

/** Every point of the figure for one pose (line angle `th`, degrees), from the same formulas as verify.py. Screen px. */
export const geo = (s: Spec, th: number) => {
  const X = (s.d * s.d + s.r1 * s.r1 - s.r2 * s.r2) / (2 * s.d);
  const Y = Math.sqrt(s.r1 * s.r1 - X * X);
  const t = (th * Math.PI) / 180;
  const d: V = [Math.cos(t), Math.sin(t)];
  const Am: V = [X, Y];
  const foot = (O: V): V => {
    const k = (O[0] - Am[0]) * d[0] + (O[1] - Am[1]) * d[1];
    return [Am[0] + k * d[0], Am[1] + k * d[1]];
  };
  const Mm = foot([0, 0]), Nm = foot([s.d, 0]);
  const Pm: V = [2 * Mm[0] - Am[0], 2 * Mm[1] - Am[1]];
  const Qm: V = [2 * Nm[0] - Am[0], 2 * Nm[1] - Am[1]];
  const Km: V = [Nm[0] - Mm[0], Nm[1] - Mm[1]];
  const px = (p: V): V => [s.ox + p[0] * s.U, s.oy - p[1] * s.U];
  const ds: V = [d[0], -d[1]]; // direction on screen
  let n: V = [-ds[1], ds[0]];
  if (n[1] > 0) n = [-n[0], -n[1]]; // normal pointing up the screen
  const tp = (Pm[0] - Am[0]) * d[0] + (Pm[1] - Am[1]) * d[1];
  const tq = (Qm[0] - Am[0]) * d[0] + (Qm[1] - Am[1]) * d[1];
  return {
    s, th, ds, n, tp, tq,
    O1: px([0, 0]), O2: px([s.d, 0]), A: px(Am), B: px([X, -Y]),
    P: px(Pm), Q: px(Qm), M: px(Mm), N: px(Nm), K: px(Km),
    R1: s.r1 * s.U, R2: s.r2 * s.U,
  };
};
export type G = ReturnType<typeof geo>;

// ---------- small drawing helpers ----------

export const Seg: React.FC<{ a: V; b: V; p?: number; color: string; w?: number; op?: number; dash?: string }> = ({ a, b, p = 1, color, w = 7, op = 1, dash }) => {
  if (p <= 0 || op <= 0) return null;
  const e = lerp(a, b, Math.min(1, p));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} strokeDasharray={dash} />;
};

export const Dot: React.FC<{ p: V; r?: number; color?: string; op?: number }> = ({ p, r = 11, color = INK, op = 1 }) =>
  op <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={op} />;

export const Ring: React.FC<{ at: V; start: number; color?: string; r0?: number }> = ({ at, start, color = AMBER, r0 = 16 }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 26;
  if (t < 0 || t > 1) return null;
  return <circle cx={at[0]} cy={at[1]} r={r0 + 34 * t} fill="none" stroke={color} strokeWidth={8 * (1 - t) + 2} opacity={1 - t} />;
};

export const Rings: React.FC<{ at: V; from: number; every?: number; count?: number; color?: string }> = ({ at, from, every = 36, count = 6, color }) => (
  <>{Array.from({ length: count }, (_, i) => <Ring key={i} at={at} start={from + i * every} color={color} />)}</>
);

export const RightMark: React.FC<{ at: V; to1: V; to2: V; size?: number; op?: number; color?: string }> = ({ at: p, to1, to2, size = 24, op = 1, color = INK }) => {
  if (op <= 0) return null;
  const u = (t: V): V => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]) || 1; return [(t[0] - p[0]) / d, (t[1] - p[1]) / d]; };
  const a = u(to1), b = u(to2);
  return <path d={`M ${p[0] + a[0] * size} ${p[1] + a[1] * size} L ${p[0] + (a[0] + b[0]) * size} ${p[1] + (a[1] + b[1]) * size} L ${p[0] + b[0] * size} ${p[1] + b[1] * size}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />;
};

/** n small tick marks across the middle of a segment. */
export const Ticks: React.FC<{ a: V; b: V; n?: number; color?: string; op?: number; frac?: number }> = ({ a, b, n = 1, color = INK, op = 1, frac = 0.5 }) => {
  if (op <= 0) return null;
  const m = lerp(a, b, frac);
  const dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const u: V = [(b[0] - a[0]) / dl, (b[1] - a[1]) / dl];
  return (
    <g opacity={op} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 14;
        const c: V = [m[0] + u[0] * o, m[1] + u[1] * o];
        return <line key={i} x1={c[0] - u[1] * 16} y1={c[1] + u[0] * 16} x2={c[0] + u[1] * 16} y2={c[1] - u[0] * 16} />;
      })}
    </g>
  );
};

/** Angle arc at `c` between the directions to `p1` and `p2`. */
export const Arc: React.FC<{ c: V; p1: V; p2: V; r?: number; color?: string; op?: number; w?: number }> = ({ c, p1, p2, r = 56, color = AMBER, op = 1, w = 9 }) => {
  if (op <= 0) return null;
  const a1 = Math.atan2(p1[1] - c[1], p1[0] - c[0]);
  let a2 = Math.atan2(p2[1] - c[1], p2[0] - c[0]);
  let da = a2 - a1;
  while (da > Math.PI) da -= 2 * Math.PI;
  while (da < -Math.PI) da += 2 * Math.PI;
  a2 = a1 + da;
  const pt = (a: number) => `${c[0] + r * Math.cos(a)} ${c[1] + r * Math.sin(a)}`;
  return <path d={`M ${pt(a1)} A ${r} ${r} 0 0 ${da > 0 ? 1 : 0} ${pt(a2)}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} />;
};

export const Poly: React.FC<{ pts: V[]; fill: string; op?: number; stroke?: string; w?: number; dash?: string }> = ({ pts, fill, op = 1, stroke, w = 5, dash }) =>
  op <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={stroke ? w : 0} opacity={op} strokeLinejoin="round" strokeDasharray={dash} />;

/** Double-headed little arrow centred on `at` along unit direction `u`. */
export const Arrow2: React.FC<{ at: V; u: V; len?: number; color?: string; op?: number }> = ({ at, u, len = 46, color = INK, op = 1 }) => {
  if (op <= 0) return null;
  const a: V = [at[0] - u[0] * len, at[1] - u[1] * len], b: V = [at[0] + u[0] * len, at[1] + u[1] * len];
  const head = (p: V, s: number): string => {
    const ang = Math.atan2(u[1] * s, u[0] * s);
    return `M ${p[0] - 16 * Math.cos(ang + 0.5)} ${p[1] - 16 * Math.sin(ang + 0.5)} L ${p[0]} ${p[1]} L ${p[0] - 16 * Math.cos(ang - 0.5)} ${p[1] - 16 * Math.sin(ang - 0.5)}`;
  };
  return (
    <g opacity={op} stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={head(b, 1)} /><path d={head(a, -1)} />
    </g>
  );
};

// ---------- text pieces ----------

export const Lbl: React.FC<{ x: number; y: number; tex: string; op?: number; size?: number; color?: string; halo?: boolean }> = ({ x, y, tex, op = 1, size = 52, color = INK, halo = true }) => {
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: op, whiteSpace: 'nowrap', ...(halo && { background: 'rgba(255,255,255,0.88)', borderRadius: 14, padding: '0 8px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A maths row on the right panel. */
export const R: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end = NEVER, x = PX, size = 52, color = INK }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A plain-words row on the right panel. */
export const Tag: React.FC<{ x?: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x = PX, y, start, end = NEVER, color = INK, size = 46, w, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, ...s, opacity: o }}>{children}</div>;
};

export const Chip: React.FC<{ x?: number; y: number; start: number; end?: number; color: string; w?: number; bg?: string; size?: number; children: React.ReactNode }> = ({ x = PX, y, start, end = NEVER, color, w, bg = C.card, size = 52, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: bg, border: `6px solid ${color}`, borderRadius: 30, padding: '10px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap', ...s, opacity: o }}>{children}</div>
  );
};

export const AnsChip: React.FC<{ x: number; y: number; start: number; chime: number; tex: string; letter?: string }> = ({ x, y, start, chime, tex, letter = 'D' }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: OK, color: '#fff', borderRadius: 36, padding: '8px 40px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', opacity: s, transform: `scale(${0.85 + 0.15 * s})`, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          {letter && <span style={{ fontSize: 84, fontWeight: 900 }}>{letter}</span>}
          {letter && <span style={{ fontSize: 70, fontWeight: 900 }}>·</span>}
          <Tex tex={tex} size={80} color="#fff" />
        </div>
      )}
    </>
  );
};

/** The five answer choices, as chips; `lit[i]` = frame where chip i lights up (NEVER = stay neutral). */
export const CHOICES = ['10', '14', '16', '20', '32'];
export const ChoiceRow: React.FC<{ x?: number; y: number; start: number; lit?: number[]; size?: number }> = ({ x = PX, y, start, lit = [], size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 800, display: 'flex', flexWrap: 'wrap', gap: 16, ...fadeUp(f, start) }}>
      {CHOICES.map((c, i) => {
        const t = lit[i] == null ? 0 : ease(f, lit[i], 10);
        return (
          <div key={i} style={{ background: t > 0.5 ? 'rgba(12,194,129,0.14)' : C.card, border: `5px solid ${t > 0.5 ? GREEN : 'transparent'}`, borderRadius: 20, padding: '4px 22px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: C.muted, fontSize: size * 0.65 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the figure ----------

export type Layers = {
  rug: number; ribbon: number; f1: number; f2: number; c1: number; c2: number;
  line: number; segP: number; segQ: number; dots: number;
  labA: number; labP: number; labQ: number; labB: number;
  cen: number; ten: string; rad: number; radTex: [string, string];
};
const DEF: Layers = { rug: 0, ribbon: 0, f1: 1, f2: 1, c1: 1, c2: 1, line: 1, segP: 1, segQ: 1, dots: 1, labA: 1, labP: 1, labQ: 1, labB: 0, cen: 0, ten: '', rad: 0, radTex: ['7', '9'] };

export const Fig: React.FC<{ s?: Spec; th: number; L?: Partial<Layers>; under?: (g: G) => React.ReactNode; svg?: (g: G) => React.ReactNode; html?: (g: G) => React.ReactNode; lbl?: number }> = ({ s = MAIN, th, L: Lp = {}, under, svg, html, lbl = 52 }) => {
  const L = { ...DEF, ...Lp };
  const g = geo(s, th);
  const { O1, O2, A, B, P, Q, ds, n } = g;
  const out = (p: V, sign: number): V => [p[0] + ds[0] * sign * 38 + n[0] * 30, p[1] + ds[1] * sign * 38 + n[1] * 30];
  const rad1: V = [O1[0] + g.R1 * Math.cos(2.35), O1[1] + g.R1 * Math.sin(2.35)]; // lower-left rim point
  const rad2: V = [O2[0] + g.R2 * Math.cos(0.8), O2[1] + g.R2 * Math.sin(0.8)];
  const rug = L.rug;
  return (
    <>
      <Stage>
        <defs>
          <clipPath id="xing-clip"><circle cx={O1[0]} cy={O1[1]} r={g.R1} /><circle cx={O2[0]} cy={O2[1]} r={g.R2} /></clipPath>
        </defs>
        <circle cx={O1[0]} cy={O1[1]} r={g.R1} fill={rug > 0 ? 'rgba(123,97,255,0.30)' : `rgba(123,97,255,${0.10 * L.f1})`} opacity={L.c1} />
        <circle cx={O2[0]} cy={O2[1]} r={g.R2} fill={rug > 0 ? 'rgba(160,150,140,0.34)' : `rgba(120,120,135,${0.10 * L.f2})`} opacity={L.c2} />
        {rug > 0 && <circle cx={O1[0]} cy={O1[1]} r={g.R1 - 16} fill="none" stroke={PURP} strokeWidth={3} opacity={0.5} />}
        {rug > 0 && <circle cx={O2[0]} cy={O2[1]} r={g.R2 - 16} fill="none" stroke="#8a8478" strokeWidth={3} opacity={0.6} />}
        <circle cx={O1[0]} cy={O1[1]} r={g.R1} fill="none" stroke={PURP} strokeWidth={7} opacity={L.c1} />
        <circle cx={O2[0]} cy={O2[1]} r={g.R2} fill="none" stroke={INK} strokeWidth={7} opacity={L.c2} />
        {L.ribbon > 0 && (
          <g clipPath="url(#xing-clip)" opacity={L.ribbon}>
            <line x1={P[0]} y1={P[1]} x2={Q[0]} y2={Q[1]} stroke={GREEN} strokeWidth={34} strokeLinecap="butt" />
          </g>
        )}
        {L.cen > 0 && <Seg a={O1} b={O2} color={GRAY} w={6} op={L.cen} />}
        {L.cen > 0 && <Dot p={O1} r={9} color={GRAY} op={L.cen} />}
        {L.cen > 0 && <Dot p={O2} r={9} color={GRAY} op={L.cen} />}
        {L.rad > 0 && <Seg a={O1} b={rad1} color={PURP} w={6} op={L.rad} p={L.rad} />}
        {L.rad > 0 && <Seg a={O2} b={rad2} color={INK} w={6} op={L.rad} p={L.rad} />}
        {under?.(g)}
        {L.line > 0 && L.ribbon === 0 && (
          <>
            <Seg a={A} b={P} p={L.segP} color={INK} w={6} op={L.line} />
            <Seg a={A} b={Q} p={L.segQ} color={INK} w={6} op={L.line} />
          </>
        )}
        {svg?.(g)}
        <Dot p={B} r={11} op={L.dots} />
        <Dot p={A} r={13} op={L.dots} />
        <Dot p={P} op={L.dots * L.labP} />
        <Dot p={Q} op={L.dots * L.labQ} />
      </Stage>
      <div style={{ position: 'absolute', inset: 0 }}>
        <Lbl x={A[0] + n[0] * 56} y={A[1] + n[1] * 56} tex="A" size={lbl} op={L.labA} />
        <Lbl x={out(P, g.tp >= 0 ? 1 : -1)[0]} y={out(P, g.tp >= 0 ? 1 : -1)[1]} tex="P" size={lbl} op={L.labP} />
        <Lbl x={out(Q, g.tq >= 0 ? 1 : -1)[0]} y={out(Q, g.tq >= 0 ? 1 : -1)[1]} tex="Q" size={lbl} op={L.labQ} />
        <Lbl x={B[0] + 52} y={B[1] + 8} tex="B" size={lbl} op={L.labB} />
        {L.cen > 0 && L.ten && <Lbl x={(O1[0] + O2[0]) / 2} y={O1[1] + 46} tex={L.ten} size={48} op={L.cen} color={C.muted} />}
        {L.rad > 0 && <Lbl x={(O1[0] + rad1[0]) / 2 - 22} y={(O1[1] + rad1[1]) / 2 + 12} tex={L.radTex[0]} size={48} op={L.rad} color={PURP} />}
        {L.rad > 0 && <Lbl x={(O2[0] + rad2[0]) / 2 + 24} y={(O2[1] + rad2[1]) / 2 + 12} tex={L.radTex[1]} size={48} op={L.rad} />}
        {html?.(g)}
      </div>
    </>
  );
};

export const NUN = NUNITO;
