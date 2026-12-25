import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-altitude-crosses-bisector';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GREEN = C.primary;
export const PURP = C.violet;
export const ORANGE = '#f97316';
export const BLUE = '#3c83f6';
export const RED = C.red;
export const OK = C.green;
export const PX = 980;
export const NEVER = 1e9;
export const BLUEFILL = 'rgba(60,131,246,0.28)';
export const AMBERFILL = 'rgba(245,158,11,0.34)';
export const PURPFILL = 'rgba(123,97,255,0.22)';

export type V = [number, number];
export type View = { ox: number; oy: number; U: number };
export const FULL: View = { ox: 330, oy: 750, U: 0.80 };
export const ZOOM: View = { ox: 200, oy: 745, U: 1.5 };
export const mixView = (a: View, b: View, t: number): View => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, U: a.U + (b.U - a.U) * t });
export const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));

// maths coordinates (y up), NOT to scale on purpose; right angles, the bisector and CP = CQ are exact (see brief.md)
export const M = {
  C: [0, 0] as V, A: [320, 0] as V, B: [0, 760] as V, H: [271.8, 114.4] as V,
  P: [195.8, 82.5] as V, Q: [0, 212.5] as V, T: [195.8, 295] as V, D: [195.8, 0] as V,
};
export const mk = (v: View) => (p: V): V => [v.ox + p[0] * v.U, v.oy - p[1] * v.U];

export const Seg: React.FC<{ a: V; b: V; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = '#6b7280', w = 6, dash, op = 1 }) => {
  if (p <= 0 || op <= 0) return null;
  const e = lerp(a, b, Math.min(1, p));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};

export const Poly: React.FC<{ pts: V[]; fill?: string; stroke?: string; w?: number; op?: number }> = ({ pts, fill = 'none', stroke, w = 7, op = 1 }) =>
  op <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={stroke ? w : 0} strokeLinejoin="round" opacity={op} />;

export const RightMark: React.FC<{ at: V; to1: V; to2: V; size?: number; op?: number; color?: string }> = ({ at: p, to1, to2, size = 26, op = 1, color = C.ink }) => {
  if (op <= 0) return null;
  const u = (t: V): V => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]) || 1; return [(t[0] - p[0]) / d, (t[1] - p[1]) / d]; };
  const a = u(to1), b = u(to2);
  return <path d={`M ${p[0] + a[0] * size} ${p[1] + a[1] * size} L ${p[0] + (a[0] + b[0]) * size} ${p[1] + (a[1] + b[1]) * size} L ${p[0] + b[0] * size} ${p[1] + b[1] * size}`} fill="none" stroke={color} strokeWidth={5} opacity={op} />;
};

export const Ticks: React.FC<{ a: V; b: V; n?: number; color?: string; op: number }> = ({ a, b, n = 1, color = C.ink, op }) => {
  if (op <= 0) return null;
  const m = lerp(a, b, 0.5);
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: V = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const nr: V = [-u[1], u[0]];
  return (
    <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const c: V = [m[0] + u[0] * (i - (n - 1) / 2) * 14, m[1] + u[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - nr[0] * 14} y1={c[1] - nr[1] * 14} x2={c[0] + nr[0] * 14} y2={c[1] + nr[1] * 14} />;
      })}
    </g>
  );
};

/** Arc round `c` from screen angle a0 to a1 (degrees, y down: +angle = clockwise). */
export const ArcAt: React.FC<{ c: V; r: number; a0: number; a1: number; color: string; w?: number; op?: number; dbl?: boolean }> = ({ c, r, a0, a1, color, w = 8, op = 1, dbl }) => {
  if (op <= 0) return null;
  const one = (rr: number) => {
    const p = (a: number) => `${c[0] + rr * Math.cos((a * Math.PI) / 180)} ${c[1] + rr * Math.sin((a * Math.PI) / 180)}`;
    return `M ${p(a0)} A ${rr} ${rr} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${p(a1)}`;
  };
  return (
    <g fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op}>
      <path d={one(r)} />
      {dbl && <path d={one(r + 15)} />}
    </g>
  );
};

export const Lbl: React.FC<{ x: number; y: number; tex: string; op?: number; size?: number; color?: string; halo?: boolean }> = ({ x, y, tex, op = 1, size = 52, color = C.ink, halo = true }) => {
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: op, whiteSpace: 'nowrap', ...(halo && { background: 'rgba(246,247,251,0.85)', borderRadius: 14, padding: '0 8px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

export const R: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end = NEVER, x = PX, size = 52, color = C.ink }) => {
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

export const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; w?: number; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color = C.ink, size = 46, w, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, lineHeight: 1.25, ...s, opacity: o }}>{children}</div>;
};

export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; w?: number; bg?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end = NEVER, color, w, bg = C.card, size = 52, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: bg, border: `6px solid ${color}`, borderRadius: 30, padding: '12px 30px', fontSize: size, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...s, opacity: o }}>{children}</div>
  );
};

export const AnsChip: React.FC<{ x: number; y: number; start: number; chime: number; tex: string; letter?: string }> = ({ x, y, start, chime, tex, letter = 'A' }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: OK, color: '#fff', borderRadius: 36, padding: '26px 40px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', opacity: s, transform: `scale(${0.85 + 0.15 * s})`, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
          {letter && <span style={{ fontSize: 84, fontWeight: 900 }}>{letter}</span>}
          <Tex tex={tex} size={80} color="#fff" />
        </div>
      )}
    </>
  );
};

export const CH5 = ['\\dfrac{21}{4}', '\\dfrac{168}{31}', '\\dfrac{168}{25}', '7', '\\dfrac{75}{4}'];
/** The five choices as chips; `hi` = index lit green (with op `hiOp`). */
export const ChoiceRow: React.FC<{ x?: number; y: number; start: number; hi?: number; hiOp?: number; end?: number }> = ({ x = PX - 20, y, start, hi = -1, hiOp = 0, end = NEVER }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 900, display: 'flex', flexWrap: 'wrap', gap: 14, ...s, opacity: o }}>
      {CH5.map((c, i) => {
        const on = i === hi ? hiOp : 0;
        return (
          <div key={i} style={{ background: on > 0.5 ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${on > 0.5 ? OK : 'transparent'}`, borderRadius: 18, padding: '12px 14px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ color: C.muted, fontSize: 30 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- the figure ----------

export type FP = {
  v: View; zoom?: number;
  ch?: number; aq?: number; phOp?: number; cM?: number; hM?: number; arcs?: number;
  H?: number; P?: number; Q?: number; ca?: string; cb?: string; ab?: string; caOp?: number; cbOp?: number; abOp?: number;
  cpThick?: number; cpLbl?: string; cpLblOp?: number; cpColor?: string; scaleTag?: number;
  svg?: (p: (q: V) => V) => React.ReactNode; html?: (p: (q: V) => V) => React.ReactNode;
};

export const Fig: React.FC<FP> = ({ v, zoom = 0, ch = 0, aq = 0, phOp = 1, cM = 0, hM = 0, arcs = 0, H = 0, P = 0, Q = 0, ca = '7', cb = '24', ab = '25', caOp = 0, cbOp = 0, abOp = 0, cpThick = 0, cpLbl = '?', cpLblOp = 0, cpColor = ORANGE, scaleTag = 1, svg, html }) => {
  const p = mk(v);
  const c = p(M.C), a = p(M.A), b = p(M.B), h = p(M.H), pp = p(M.P), q = p(M.Q);
  const ang = (from: V, to: V) => (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI;
  const n360 = (x: number) => (x < 0 ? x + 360 : x);
  const aC = n360(ang(a, c)), aQ = n360(ang(a, q)), aB = n360(ang(a, b)); // screen angles at A (0..360, y down)
  const mid = (u: V, w: V): V => lerp(u, w, 0.5);
  const mAB = mid(a, b);
  return (
    <>
      <Stage>
        <defs><clipPath id="figclip"><rect x={30} y={95} width={900} height={775} /></clipPath></defs>
        <g clipPath="url(#figclip)">
          <Poly pts={[c, a, b]} fill="rgba(51,51,51,0.04)" />
          <Seg a={c} b={a} color={C.ink} w={8} />
          <Seg a={c} b={b} color={C.ink} w={8} />
          <Seg a={a} b={b} color={C.ink} w={8} />
          <Seg a={c} b={pp} p={ch} color={BLUE} w={7} />
          <Seg a={pp} b={h} p={ch} color={BLUE} w={7} op={phOp} />
          <Seg a={a} b={q} p={aq} color={ORANGE} w={8} />
          {cpThick > 0 && <Seg a={c} b={pp} color={cpColor} w={15} op={cpThick} />}
          <RightMark at={c} to1={a} to2={b} op={cM} />
          <RightMark at={h} to1={c} to2={a} op={hM} />
          <ArcAt c={a} r={74} a0={aC} a1={aQ} color={GREEN} w={9} op={arcs} />
          <ArcAt c={a} r={92} a0={aQ} a1={aB} color={GREEN} w={9} op={arcs} />
          {[[74, (aC + aQ) / 2], [92, (aQ + aB) / 2]].map(([r, t], i) => {
            const u = [Math.cos((t * Math.PI) / 180), Math.sin((t * Math.PI) / 180)];
            return <line key={i} x1={a[0] + (r - 16) * u[0]} y1={a[1] + (r - 16) * u[1]} x2={a[0] + (r + 16) * u[0]} y2={a[1] + (r + 16) * u[1]} stroke={GREEN} strokeWidth={6} strokeLinecap="round" opacity={arcs} />;
          })}
          {svg?.(p)}
          <g>
            {[[c, 1], [a, 1], [b, 1]].map(([pt, o], i) => <circle key={i} cx={(pt as V)[0]} cy={(pt as V)[1]} r={8} fill={C.ink} opacity={o as number} />)}
            <circle cx={h[0]} cy={h[1]} r={8} fill={C.ink} opacity={H} />
            <circle cx={pp[0]} cy={pp[1]} r={9} fill={ORANGE} opacity={P} />
            <circle cx={q[0]} cy={q[1]} r={9} fill={ORANGE} opacity={Q} />
          </g>
        </g>
        {zoom > 0 && <rect x={30} y={95} width={900} height={120} fill="url(#topfade)" opacity={zoom} />}
        <defs>
          <linearGradient id="topfade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.bg} /><stop offset="1" stopColor={C.bg} stopOpacity={0} /></linearGradient>
        </defs>
      </Stage>
      <Lbl x={c[0] - 42} y={c[1] + 38} tex="C" />
      <Lbl x={a[0] + 42} y={a[1] + 38} tex="A" />
      {zoom < 0.6 && <Lbl x={b[0] + 58} y={b[1] + 30} tex="B" op={1 - zoom * 1.6} />}
      <Lbl x={h[0] + 44} y={h[1] - 8} tex="H" op={H} />
      <Lbl x={pp[0] - 26} y={pp[1] - 46} tex="P" op={P} />
      <Lbl x={q[0] - 42} y={q[1]} tex="Q" op={Q} />
      <Lbl x={(c[0] + a[0]) / 2} y={c[1] + 52} tex={ca} op={caOp} />
      <Lbl x={c[0] - 52} y={p([0, 480])[1]} tex={cb} op={cbOp} />
      <Lbl x={mAB[0] + 56} y={mAB[1]} tex={ab} op={abOp} />
      <Lbl x={mid(c, pp)[0] - 34} y={mid(c, pp)[1] - 50} tex={cpLbl} op={cpLblOp} color={cpColor} />
      {html?.(p)}
      <div style={{ position: 'absolute', left: 660, top: 130, fontSize: 32, fontWeight: 800, color: C.muted, opacity: scaleTag }}>not to scale</div>
    </>
  );
};
