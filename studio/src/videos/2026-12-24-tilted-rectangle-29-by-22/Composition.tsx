import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Check, Choices, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import type { Timeline } from '../../lib/Explainer';

export const SLUG = '2026-12-24-tilted-rectangle-29-by-22';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

type Map = (p: Pt) => Pt;
const mk = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} stroke="#fff" strokeWidth={3} />);

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 28 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const Tri: React.FC<{ pts: Pt[]; color: string; o: number; fill?: number }> = ({ pts, color, o, fill = 0.2 }) =>
  o <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={fill * o} stroke={color} strokeOpacity={o} strokeWidth={5} strokeLinejoin="round" />;

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 16;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 18} y1={cy + ux * 18} x2={cx + uy * 18} y2={cy - ux * 18} />;
      })}
    </g>
  );
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Angle arc at c from maths angle a0 to a1 (degrees, y up). */
const Arc: React.FC<{ c: Pt; a0: number; a1: number; r: number; color: string; o: number; lbl?: string; lr?: number; size?: number; wide?: number; lp?: Pt; lo?: number }> = ({ c, a0, a1, r, color, o, lbl, lr, size = 46, wide = 0, lp, lo = 1 }) => {
  if (o <= 0) return null;
  const pt = (a: number, rr: number): Pt => [c[0] + rr * Math.cos((a * Math.PI) / 180), c[1] - rr * Math.sin((a * Math.PI) / 180)];
  const p0 = pt(a0, r);
  const p1 = pt(a1, r);
  const lab = lp ?? pt((a0 + a1) / 2, lr ?? r + 52);
  return (
    <>
      <path d={`M ${c[0]} ${c[1]} L ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 0 ${p1[0]} ${p1[1]} Z`} fill={color} fillOpacity={0.22 * o} />
      <path d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 0 ${p1[0]} ${p1[1]}`} fill="none" stroke={color} strokeWidth={7 + wide * 5} opacity={o} strokeLinecap="round" />
      {lbl && <Lbl p={lab} text={lbl} color={color} size={size} o={o * lo} />}
    </>
  );
};

/** Bracket parallel to a→b, `d` px to the side `n` (unit), with the label at `lp` (default: beyond the bracket). */
const Brk: React.FC<{ a: Pt; b: Pt; n: Pt; d: number; text: string; color: string; o: number; lp?: Pt; size?: number }> = ({ a, b, n, d, text, color, o, lp, size = 48 }) => {
  if (o <= 0) return null;
  const a2: Pt = [a[0] + n[0] * d, a[1] + n[1] * d];
  const b2: Pt = [b[0] + n[0] * d, b[1] + n[1] * d];
  const m2 = mid(a2, b2);
  const l: Pt = lp ?? [m2[0] + n[0] * 38, m2[1] + n[1] * 38];
  return (
    <g opacity={o}>
      <line x1={a2[0]} y1={a2[1]} x2={b2[0]} y2={b2[1]} stroke={color} strokeWidth={6} strokeLinecap="round" />
      {[a2, b2].map((p, i) => (
        <line key={i} x1={p[0] - n[0] * 11} y1={p[1] - n[1] * 11} x2={p[0] + n[0] * 11} y2={p[1] + n[1] * 11} stroke={color} strokeWidth={6} strokeLinecap="round" />
      ))}
      <Lbl p={l} text={text} color={color} size={size} />
    </g>
  );
};

const Cross: React.FC<{ p: Pt; s?: number; o: number; w?: number }> = ({ p, s = 40, o, w = 14 }) => {
  if (o <= 0) return null;
  const e = s * o;
  return (
    <g stroke={C.red} strokeWidth={w} strokeLinecap="round" opacity={Math.min(1, o * 3)}>
      <line x1={p[0] - s} y1={p[1] - s} x2={p[0] - s + 2 * e} y2={p[1] - s + 2 * e} />
      <line x1={p[0] + s} y1={p[1] - s} x2={p[0] + s - 2 * e} y2={p[1] - s + 2 * e} />
    </g>
  );
};

const Icon: React.FC<{ p: Pt; ok: boolean; o: number }> = ({ p, ok, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={p[0]} cy={p[1]} r={30} fill={ok ? C.primary : C.red} />
      {ok ? <path d={`M ${p[0] - 14} ${p[1] + 1} L ${p[0] - 4} ${p[1] + 11} L ${p[0] + 14} ${p[1] - 10}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d={`M ${p[0] - 12} ${p[1] - 12} L ${p[0] + 12} ${p[1] + 12} M ${p[0] + 12} ${p[1] - 12} L ${p[0] - 12} ${p[1] + 12}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" />}
    </g>
  );

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Frame of the very end of line i (for chimes on the answer). */
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;
// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1020, size = 54, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string }> = ({ x, y, w, h, start, color = C.green }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; out?: number; border?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, h, start, out, border, children, style }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, background: C.card, borderRadius: 26, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', border: border ? `6px solid ${border}` : undefined, boxSizing: 'border-box', ...s, opacity: o, ...style }}>
      {children}
    </div>
  );
};

const PanelFade: React.FC<{ out: number; children: React.ReactNode }> = ({ out, children }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: 1 - ease(f, out, 10) }}>{children}</div>;
};

// ---------- geometry (maths coordinates, y up; A is the origin) ----------
type Geo = { ox: number; oy: number; k: number; W: number; H: number; P: Pt; Q: Pt; R: Pt; S: Pt };
const G: Geo = { ox: 90, oy: 760, k: 28, W: 29, H: 22, P: [5, 0], Q: [29, 10], R: [24, 22], S: [0, 12] };
const GV: Geo = { ox: 130, oy: 760, k: 20, W: 38, H: 31, P: [8, 0], Q: [38, 16], R: [30, 31], S: [0, 15] };
const pts = (g: Geo) => {
  const m = mk(g.ox, g.oy, g.k);
  return { A: m([0, 0]), B: m([g.W, 0]), C: m([g.W, g.H]), D: m([0, g.H]), P: m(g.P), Q: m(g.Q), R: m(g.R), S: m(g.S) };
};
type P = ReturnType<typeof pts>;
const ORG = '#f97316'; // short leg
const BLU = C.blue; // long leg
const GRN = C.primary;
const PUR = C.violet;
const AMB = 'rgba(245,159,10,0.30)';
const sh = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const poly = (ps: Pt[]) => ps.map((q) => q.join(',')).join(' ');

/** dot (big angle, opposite the long leg) or ring (small angle) inside the angle at v between rays to a and b. */
const AngMark: React.FC<{ v: Pt; a: Pt; b: Pt; kind: 'dot' | 'ring'; o: number }> = ({ v, a, b, kind, o }) => {
  if (o <= 0) return null;
  const u1 = unit(v, a);
  const u2 = unit(v, b);
  const bx = u1[0] + u2[0];
  const by = u1[1] + u2[1];
  const l = Math.hypot(bx, by);
  const d = kind === 'dot' ? 62 : 130;
  const c: Pt = [v[0] + (bx / l) * d, v[1] + (by / l) * d];
  return kind === 'dot' ? (
    <circle cx={c[0]} cy={c[1]} r={15} fill={C.red} stroke="#fff" strokeWidth={3} opacity={o} />
  ) : (
    <circle cx={c[0]} cy={c[1]} r={15} fill="none" stroke={C.ink} strokeWidth={7} opacity={o} />
  );
};

const legLen = (g: Geo) => [g.P[0], g.W - g.P[0], g.Q[1], g.H - g.Q[1], g.W - g.R[0], g.R[0], g.H - g.S[1], g.S[1]];
const legSegs = (p: P): [Pt, Pt][] => [[p.A, p.P], [p.P, p.B], [p.B, p.Q], [p.Q, p.C], [p.C, p.R], [p.R, p.D], [p.D, p.S], [p.S, p.A]];
const LEG_IN: Pt[] = [[0, -38], [0, -38], [-40, 0], [-40, 0], [0, 38], [0, 38], [40, 0], [40, 0]];
const LEG_COL = [ORG, BLU, ORG, BLU, ORG, BLU, ORG, BLU];
const Z8 = [0, 0, 0, 0, 0, 0, 0, 0];
const Z4 = [0, 0, 0, 0];

type FigP = {
  g: Geo; tri?: number[]; pq?: number; legs?: number[]; dots?: number[]; rings?: number[]; letters?: number; lpq?: number; rm?: number;
  d1?: number; d2?: number; dl?: [string, string]; boxHl?: number; ll?: number[]; hyp?: number[]; words?: number[]; ls?: number; children?: React.ReactNode;
};
const Fig: React.FC<FigP> = ({ g, tri = Z4, pq = 0, legs = Z8, dots = Z4, rings = Z4, letters = 1, lpq = 1, rm = 1, d1 = 1, d2 = 1, dl = ['29', '22'], boxHl = 0, ll = Z8, hyp = [0, 0], words = Z8, ls = 48, children }) => {
  const p = pts(g);
  const tris: Pt[][] = [[p.A, p.P, p.S], [p.P, p.B, p.Q], [p.Q, p.C, p.R], [p.R, p.D, p.S]];
  const segs = legSegs(p);
  const lens = legLen(g);
  const mid8 = segs.map(([a, b]) => mid(a, b));
  const hl = [Math.hypot(g.P[0], g.S[1]), Math.hypot(g.W - g.P[0], g.Q[1])];
  return (
    <>
      <polygon points={poly([p.A, p.B, p.C, p.D])} fill={C.card} />
      <polygon points={poly([p.P, p.Q, p.R, p.S])} fill={AMB} opacity={pq} />
      {tris.map((t, i) => <Tri key={i} pts={t} color={i % 2 ? PUR : GRN} o={tri[i]} fill={0.3} />)}
      <polygon points={poly([p.A, p.B, p.C, p.D])} fill="none" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
      <polygon points={poly([p.P, p.Q, p.R, p.S])} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {boxHl > 0 && <polygon points={poly([p.A, p.B, p.C, p.D])} fill="none" stroke={PUR} strokeWidth={16} strokeLinejoin="round" opacity={boxHl} />}
      {segs.map(([a, b], i) => <Seg key={i} a={a} b={b} color={LEG_COL[i]} w={14} o={legs[i]} />)}
      <RightMark at={p.A} toward={p.B} along={p.D} o={1} s={22} />
      <RightMark at={p.B} toward={p.C} along={p.A} o={1} s={22} />
      <RightMark at={p.C} toward={p.D} along={p.B} o={1} s={22} />
      <RightMark at={p.D} toward={p.A} along={p.C} o={1} s={22} />
      <RightMark at={p.P} toward={p.S} along={p.Q} o={rm} s={22} />
      <RightMark at={p.Q} toward={p.P} along={p.R} o={rm} s={22} />
      <RightMark at={p.R} toward={p.Q} along={p.S} o={rm} s={22} />
      <RightMark at={p.S} toward={p.R} along={p.P} o={rm} s={22} />
      <AngMark v={p.P} a={p.A} b={p.S} kind="dot" o={dots[0]} />
      <AngMark v={p.Q} a={p.B} b={p.P} kind="dot" o={dots[1]} />
      <AngMark v={p.R} a={p.C} b={p.Q} kind="dot" o={dots[2]} />
      <AngMark v={p.S} a={p.D} b={p.R} kind="dot" o={dots[3]} />
      <AngMark v={p.P} a={p.B} b={p.Q} kind="ring" o={rings[0]} />
      <AngMark v={p.Q} a={p.C} b={p.R} kind="ring" o={rings[1]} />
      <AngMark v={p.R} a={p.D} b={p.S} kind="ring" o={rings[2]} />
      <AngMark v={p.S} a={p.A} b={p.P} kind="ring" o={rings[3]} />
      {mid8.map((m, i) => (
        <g key={i}>
          <Lbl p={sh(m, LEG_IN[i][0], LEG_IN[i][1])} text={String(lens[i])} color={LEG_COL[i]} size={44} o={ll[i]} />
          <Lbl p={sh(m, LEG_IN[i][0] * (i === 2 || i === 3 ? 1.7 : 1), LEG_IN[i][1])} text={LEG_COL[i] === ORG ? 'short' : 'long'} color={LEG_COL[i]} size={38} o={words[i]} />
        </g>
      ))}
      <Lbl p={sh(mid(p.S, p.P), 66, 2)} text={String(hl[0])} color={C.ink} size={44} o={hyp[0]} />
      <Lbl p={sh(mid(p.P, p.Q), -18, -42)} text={String(hl[1])} color={C.ink} size={44} o={hyp[1]} />
      <Lbl p={sh(p.A, -40, 36)} text="A" o={letters} />
      <Lbl p={sh(p.B, 40, 36)} text="B" o={letters} />
      <Lbl p={sh(p.C, 40, -36)} text="C" o={letters} />
      <Lbl p={sh(p.D, -44, 4)} text="D" o={letters} />
      <Lbl p={sh(p.P, 0, 50)} text="P" o={letters * lpq} />
      <Lbl p={sh(p.Q, 46, 0)} text="Q" o={letters * lpq} />
      <Lbl p={sh(p.R, 0, -50)} text="R" o={letters * lpq} />
      <Lbl p={sh(p.S, -46, 0)} text="S" o={letters * lpq} />
      <Lbl p={[mid(p.A, p.B)[0], p.A[1] + 48]} text={dl[0]} color={C.ink} size={ls} o={d1} />
      <Lbl p={[p.B[0] + 48, mid(p.C, p.Q)[1]]} text={dl[1]} color={C.ink} size={ls} o={d2} />
      {children}
    </>
  );
};
const CH = ['169', '300', '338', '390', '638'];
const Chs: React.FC<{ x: number; y: number; start: (i: number) => number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CH.map((c, i) => (
        <div key={c} style={{ position: 'absolute', left: x + (i % 3) * 215, top: y + Math.floor(i / 3) * 84, ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </>
  );
};

const Lead: React.FC<{ x?: number; y: number; color?: string; start: number; out?: number; size?: number; w?: number; children: React.ReactNode }> = ({ x = 1000, y, color = C.violet, start, out, size = 46, w = 860, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <Text x={x} y={y} w={w} size={size} weight={900} color={color} style={{ ...s, opacity: o }}>{children}</Text>;
};

const Chip: React.FC<{ x: number; y: number; color: string; start: number; out?: number; glow?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, out, glow = 0, size = 44, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <Pill x={x} y={y} color={color} style={{ ...s, opacity: (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10)), fontSize: size, boxShadow: glow > 0 ? `0 0 0 ${Math.round(10 * glow)}px ${color}55` : undefined }}>
      {children}
    </Pill>
  );
};

/** A list card for a Pythagorean triple. */
const TripCard: React.FC<{ x: number; y: number; tex: string; start: number; out?: number; cross?: number; border?: string }> = ({ x, y, tex, start, out, cross = 0, border }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={x} y={y} w={330} h={84} start={start} out={out} border={border} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex={tex} size={52} />
      </Card>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity: out === undefined ? 1 : 1 - ease(f, out, 10) }}>
        <Cross p={[x + 165, y + 42]} s={34} o={cross} w={12} />
      </svg>
    </>
  );
};

/** Right triangle copy used for the "same shape" lift-out: short leg across, long leg up, dot at the short end, ring at the top. */
const MiniTri: React.FC<{ x: number; y: number; o: number; color: string; label: string }> = ({ x, y, o, color, label }) => {
  const a: Pt = [x, y];
  const b: Pt = [x + 140, y];
  const c: Pt = [x, y - 336];
  return (
    <g opacity={o}>
      <Tri pts={[a, b, c]} color={color} o={1} fill={0.28} />
      <Seg a={a} b={b} color={ORG} w={12} />
      <Seg a={a} b={c} color={BLU} w={12} />
      <RightMark at={a} toward={b} along={c} o={1} s={22} />
      <AngMark v={b} a={a} b={c} kind="dot" o={1} />
      <AngMark v={c} a={a} b={b} kind="ring" o={1} />
      <Lbl p={[x + 90, y + 46]} text={label} color={color} size={40} />
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const t = [0, 1, 2, 3].map((i) => pulse(f, at(scene, 1, 0.04 + i * 0.16), at(scene, 1, 0.04 + i * 0.16 + 0.15)));
  const pqp = pulse(f, at(scene, 1, 0.68), at(scene, 1, 0.84));
  const strike = ease(f, at(scene, 0, 0.72), 8);
  const q = ease(f, at(scene, 1, 0.86), 10);
  const c = mid(p.P, p.R);
  return (
    <>
      <Stage>
        <Fig g={G} tri={t} pq={pqp} letters={0} lpq={0} d1={0} d2={0}>
          <Lbl p={c} text="?" color={PUR} size={120} o={q} />
        </Fig>
        <Seg a={[990, 395]} b={[990 + 520 * strike, 375]} color={C.red} w={18} o={strike} />
      </Stage>
      <Chip x={1000} y={130} color={PUR} start={at(scene, 0, 0.1)}>the tempting answer</Chip>
      <Text x={1000} y={200} w={700} size={250} weight={900} color={C.ink} style={fadeUp(f, at(scene, 0, 0.2))}>300</Text>
      <Chip x={1530} y={290} color={C.red} start={at(scene, 0, 0.72)} size={50}>wrong!</Chip>
      <Lead y={560} start={at(scene, 1, 0.1)} size={52} color={C.ink}>an area in this picture…</Lead>
      <Lead y={640} start={at(scene, 1, 0.55)} size={52} color={PUR}>but not the one they want</Lead>
    </>
  );
};

const VCard: React.FC<{ f: number; m: number[]; gv?: boolean }> = ({ f, m, gv }) => {
  const q = (s: string) => <Tex tex={s} size={38} />;
  return (
    <div style={{ position: 'absolute', left: 1000, top: 90, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: 38, fontWeight: 600, lineHeight: 1.55, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
      <Mark on={m[0]}>{gv ? <>Now {q('AB = 38')} and {q('BC = 31')}.</> : <>Rectangle {q('ABCD')}: {q('AB = 29')}, {q('BC = 22')}.</>}</Mark>{' '}
      <Mark on={m[1]}>Tilted rectangle {q('PQRS')} touches each side.</Mark>{' '}
      <Mark on={m[2]}>All four corner triangles have whole-number sides.</Mark>{' '}
      <Mark on={m[3]}>Area of {q('PQRS')}?</Mark>
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d1 = ease(f, at(scene, 0, 0.45), 10);
  const d2 = ease(f, at(scene, 0, 0.75), 10);
  const hl = pulse(f, at(scene, 0, 0.1), at(scene, 0, 0.5));
  const pq = ease(f, at(scene, 1, 0.12), 14);
  const lp = ease(f, at(scene, 1, 0.5), 10);
  const tri = [0, 1, 2, 3].map((i) => ease(f, at(scene, 2, 0.12 + i * 0.12), 12));
  const name = ease(f, at(scene, 5, 0.05), 12);
  return (
    <>
      <Stage>
        <Fig g={G} tri={tri} pq={pq} lpq={lp} d1={d1} d2={d2} boxHl={hl} />
      </Stage>
      <VCard f={f} m={[at(scene, 0, 0.1), at(scene, 1, 0.1), at(scene, 2, 0.1), at(scene, 3, 0.1)]} />
      <Chip x={1000} y={440} color={GRN} start={at(scene, 2, 0.35)} size={38}>whole-number sides</Chip>
      <Chip x={1440} y={440} color={PUR} start={at(scene, 3, 0.3)} size={38}>Area of PQRS = ?</Chip>
      <Chs x={1000} y={530} start={(i) => at(scene, 4, 0.12 + i * 0.15)} />
      <div style={{ position: 'absolute', left: 1000, top: 715, width: 880, textAlign: 'center', opacity: name }}>
        <div style={{ fontFamily: PACIFICO, fontSize: 80, color: C.violet }}>Vantee</div>
        <div style={{ fontSize: 40, fontWeight: 700, color: C.muted, marginTop: -4 }}>your math tutor</div>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const g1 = pulse(f, at(scene, 0, 0.15), at(scene, 0, 0.5));
  const g2 = pulse(f, at(scene, 0, 0.55), at(scene, 0, 0.95));
  const pqg = ease(f, at(scene, 1, 0.12), 12);
  const qm = ease(f, at(scene, 1, 0.3), 10);
  return (
    <>
      <Stage>
        <Fig g={G} pq={1} boxHl={g1}>
          <Seg a={p.P} b={p.Q} color={PUR} w={16} o={pqg} />
          <Seg a={p.Q} b={p.R} color={PUR} w={16} o={pqg} />
          <Lbl p={sh(mid(p.P, p.Q), -22, -44)} text="?" color={PUR} size={64} o={qm} />
          <Lbl p={sh(mid(p.Q, p.R), -50, -6)} text="?" color={PUR} size={64} o={qm} />
        </Fig>
      </Stage>
      <Chip x={1000} y={150} color={C.ink} start={at(scene, 0, 0.1)} glow={g1}>a 29 by 22 box</Chip>
      <Chip x={1000} y={250} color={GRN} start={at(scene, 0, 0.55)} glow={g2}>whole-number sides</Chip>
      <Eq y={400} start={at(scene, 1, 0.45)} tex={`\\text{area} = {?} \\times {?}`} size={64} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={G} pq={1} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={368} tick={TICK} />
      <Text x={1440} y={632} w={800} size={52} weight={900} color={C.violet} align="center" style={fadeUp(f, 6)}>Area of PQRS = ?</Text>
      <Chs x={1000} y={692} start={() => 0} />
    </>
  );
};

const SolAngles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const dots = [z(0, 0.35), z(2, 0.65), z(4, 0.2), z(4, 0.4)];
  const rings = [z(0, 0.65), z(4, 0.55), z(4, 0.75), z(2, 0.3)];
  const tri = [z(2, 0.15), z(2, 0.35), z(4, 0.1), z(4, 0.3)];
  const ab = pulse(f, at(scene, 1, 0.4), at(scene, 1, 0.85));
  const g1 = pulse(f, at(scene, 5, 0.05), at(scene, 5, 0.38));
  const g2 = pulse(f, at(scene, 5, 0.4), at(scene, 5, 0.72));
  const tk = ease(f, at(scene, 5, 0.3), 10);
  const tk2 = ease(f, at(scene, 5, 0.65), 10);
  const mini = ease(f, at(scene, 3, 0.1), 14) * (1 - ease(f, at(scene, 5, 0) - 2, 10));
  const same = ease(f, at(scene, 3, 0.55), 10) * (1 - ease(f, at(scene, 5, 0) - 2, 10));
  const rm = ease(f, at(scene, 3, 0.2), 10);
  void rm;
  return (
    <>
      <Stage>
        <Fig g={G} pq={1} tri={tri} dots={dots} rings={rings}>
          <Seg a={p.A} b={p.B} color={PUR} w={18} o={ab} />
          <Seg a={p.S} b={p.P} color={PUR} w={16} o={g1} />
          <Seg a={p.Q} b={p.R} color={PUR} w={16} o={g1} />
          <Seg a={p.P} b={p.Q} color={PUR} w={16} o={g2} />
          <Seg a={p.R} b={p.S} color={PUR} w={16} o={g2} />
          <Ticks p={p.S} q={p.P} n={1} color={C.ink} o={tk} />
          <Ticks p={p.Q} q={p.R} n={1} color={C.ink} o={tk} />
          <Ticks p={p.P} q={p.Q} n={2} color={C.ink} o={tk2} />
          <Ticks p={p.R} q={p.S} n={2} color={C.ink} o={tk2} />
        </Fig>
        <MiniTri x={1070} y={720} o={mini} color={GRN} label="small triangle" />
        <MiniTri x={1450} y={720} o={mini} color={PUR} label="big one, turned" />
      </Stage>
      <Text x={1030} y={255} w={860} size={40} weight={800} color={C.ink} style={fadeUp(f, at(scene, 0, 0.5))}>
        <span style={{ color: C.red }}>●</span> dot angle &nbsp; <span style={{ color: C.ink }}>○</span> ring angle
      </Text>
      <Eq y={100} start={at(scene, 1, 0.1)} tex={`${cl(C.red, '\\bullet')} + 90^\\circ + \\bigcirc = 180^\\circ`} />
      <Eq y={175} start={at(scene, 1, 0.6)} tex={`${cl(C.red, '\\bullet')} + \\bigcirc = 90^\\circ`} />
      <Text x={1560} y={440} w={320} size={56} weight={900} color={C.green} style={{ opacity: same }}>same shape!</Text>
      <Lead y={340} start={at(scene, 5, 0.1)} size={40} color={PUR}>Opposite sides of a rectangle are equal,</Lead>
      <Lead y={420} start={at(scene, 5, 0.55)} size={40} color={C.ink}>so opposite triangles match.</Lead>
    </>
  );
};

const SolLegs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const legs = [z(0, 0.15), z(1, 0.1), z(2, 0.35), z(2, 0.6), 0, 0, 0, 0];
  const words = [z(1, 0.55), z(1, 0.75), z(2, 0.4), z(2, 0.65), 0, 0, 0, 0];
  const dots = [z(0, 0.05) * (1 - z(1, 0.5)), z(1, 0.05), 0, 0];
  const d1 = 1 - ease(f, at(scene, 2, 0.05), 10);
  const s29 = ease(f, at(scene, 2, 0.1), 10);
  const p = pts(G);
  return (
    <>
      <Stage>
        <Fig g={G} pq={1} tri={[1, 1, 0, 0]} legs={legs} dots={dots} words={words} d1={d1} d2={0}>
          <Lbl p={[mid(p.A, p.B)[0], p.A[1] + 48]} text="short + long = 29" color={C.ink} size={44} o={s29} />
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 2, 0.5)} tex={`${cl(ORG, '\\text{short}')} + ${cl(BLU, '\\text{long}')} = 22`} />
      <Lead y={290} start={at(scene, 2, 0.8)} size={40} color={C.muted}>short of one triangle + long of its neighbor</Lead>
    </>
  );
};

const SolCopies: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fadeOut = 1 - ease(f, at(scene, 1, 0) - 2, 10);
  const cp = (x: number, s: number, i: number) => {
    const a: Pt = [x, 420];
    const b: Pt = [x + 60 * s, 420];
    const c: Pt = [x, 420 - 80 * s];
    return (
      <g opacity={ease(f, at(scene, 0, 0.3 + i * 0.25), 12) * fadeOut}>
        <Tri pts={[a, b, c]} color={GRN} o={1} fill={0.28} />
        <Seg a={a} b={b} color={ORG} w={9} />
        <Seg a={a} b={c} color={BLU} w={9} />
        <Lbl p={[x + 30 * s, 470]} text={`×${s}`} size={48} />
      </g>
    );
  };
  const b3 = f >= at(scene, 3, 0.05) ? C.primary : undefined;
  const crs = ease(f, at(scene, 2, 0.8), 10);
  const out4 = at(scene, 3, 0.05);
  return (
    <>
      <Stage>
        <Fig g={G} pq={1} />
        {cp(1000, 1, 0)}
        {cp(1150, 2, 1)}
        {cp(1380, 3, 2)}
      </Stage>
      <TripCard x={1000} y={130} tex="(3, 4, 5)" start={at(scene, 1, 0.05)} border={b3} />
      <TripCard x={1000} y={230} tex="(5, 12, 13)" start={at(scene, 1, 0.3)} border={b3} />
      <TripCard x={1000} y={330} tex="(8, 15, 17)" start={at(scene, 1, 0.6)} border={b3} />
      <TripCard x={1000} y={430} tex="(7, 24, 25)" start={at(scene, 2, 0.35)} out={out4} cross={crs} />
      <Eq x={1370} y={440} size={46} start={at(scene, 2, 0.55)} tex={`7 + 24 = 31 > 29`} color={C.red} out={out4} />
      <Lead y={470} start={at(scene, 3, 0.35)} size={44} color={C.ink}>even one short + one long must fit in 29</Lead>
    </>
  );
};

const SolTest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  void p;
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const b = (i: number) => at(scene, i, 0.05); // block out time
  const ic = (ok: boolean, y: number, i: number, t: number) => (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <Icon p={[1660, y]} ok={ok} o={z(i, t)} />
    </svg>
  );
  const blockOut = (i: number) => (f > b(i) ? 1 - ease(f, b(i), 10) : 1);
  return (
    <>
      <Stage>
        <Fig g={G} pq={1} legs={[z(4, 0.3), z(4, 0.3), z(5, 0.5), z(5, 0.5), 0, 0, 0, 0]} ll={[z(4, 0.3), z(4, 0.4), z(5, 0.5), z(5, 0.6), 0, 0, 0, 0]} />
      </Stage>
      <TripCard x={1000} y={100} tex="(3, 4, 5)" start={at(scene, 0, 0.05)} out={at(scene, 3, 0)} />
      <TripCard x={1000} y={100} tex="(8, 15, 17)" start={at(scene, 3, 0)} out={at(scene, 4, 0)} />
      <TripCard x={1000} y={100} tex="(5, 12, 13)" start={at(scene, 4, 0)} border={f >= at(scene, 5, 0.5) ? C.green : undefined} />
      <Eq y={215} size={52} start={at(scene, 0, 0.2)} out={b(1)} tex={`3 \\times {?} + 4 \\times {?} = 29`} />
      <Eq y={215} size={52} start={at(scene, 1, 0.1)} out={b(2)} tex={`9 + 20 = 29`} />
      <Eq y={290} size={42} start={at(scene, 1, 0.35)} out={b(2)} tex={`(3,4)\\times 3 \\;\\text{and}\\; (3,4)\\times 5`} />
      <Eq y={365} size={52} start={at(scene, 1, 0.65)} out={b(2)} tex={`12 + 15 = 27 \\neq 22`} color={C.red} />
      <Eq y={215} size={52} start={at(scene, 2, 0.1)} out={b(3)} tex={`21 + 8 = 29`} />
      <Eq y={290} size={42} start={at(scene, 2, 0.35)} out={b(3)} tex={`(3,4)\\times 7 \\;\\text{and}\\; (3,4)\\times 2`} />
      <Eq y={365} size={52} start={at(scene, 2, 0.65)} out={b(3)} tex={`28 + 6 = 34 \\neq 22`} color={C.red} />
      <Eq y={215} size={52} start={at(scene, 3, 0.2)} out={b(4)} tex={`29 - 15 = 14`} />
      <Eq y={290} size={52} start={at(scene, 3, 0.55)} out={b(4)} tex={`14 \\neq 8 \\times {?}`} color={C.red} />
      <Eq y={215} size={60} start={at(scene, 4, 0.35)} tex={`5 + 24 = 29`} />
      <Eq y={300} size={60} start={at(scene, 5, 0.3)} tex={`12 + 10 = 22`} />
      <div style={{ opacity: blockOut(2) * (f < b(1) ? 0 : 1) }}>{ic(false, 392, 1, 0.85)}</div>
      <div style={{ opacity: blockOut(3) * (f < b(2) ? 0 : 1) }}>{ic(false, 392, 2, 0.9)}</div>
      <div style={{ opacity: blockOut(4) * (f < b(3) ? 0 : 1) }}>{ic(false, 316, 3, 0.8)}</div>
      {ic(true, 328, 5, 0.55)}
      <Lead y={430} start={at(scene, 5, 0.8)} size={42} color={C.muted}>Swap which one is bigger and you get the mirror image.</Lead>
    </>
  );
};

const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const ll = [1, 2, 3, 4, 5, 6, 7, 8].map((_, i) => z(0, 0.35 + (i % 4) * 0.08));
  const g = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.9));
  return (
    <>
      <Stage>
        <Fig g={G} pq={1} tri={[1, 1, 1, 1]} legs={[1, 1, 1, 1, 1, 1, 1, 1]} ll={ll} hyp={[z(1, 0.2), z(1, 0.5)]}>
          <Seg a={p.S} b={p.P} color={PUR} w={18} o={g} />
          <Seg a={p.P} b={p.Q} color={PUR} w={18} o={g} />
        </Fig>
      </Stage>
      <Eq y={110} start={at(scene, 0, 0.1)} tex={`\\text{small: } (5, 12, 13)`} />
      <Eq y={200} start={at(scene, 0, 0.55)} tex={`\\text{big: } (5, 12, 13) \\times 2 = (10, 24, 26)`} size={50} />
      <Lead y={320} start={at(scene, 1, 0.1)} size={46} color={PUR}>longest sides = sides of PQRS</Lead>
      <Eq y={430} start={at(scene, 2, 0.15)} tex={`13 \\times 26 = \\phantom{338}`} color={C.green} size={72} />
      <Eq y={430} start={at(scene, 2, 0.6)} tex={`13 \\times 26 = 338`} color={C.green} size={72} />
      <Boxed x={996} y={416} w={620} h={112} start={at(scene, 2, 0.75)} />
      <Pill x={1650} y={438} color={C.green} style={{ ...fadeUp(f, at(scene, 2, 0.8)), fontSize: 56 }}>C</Pill>
      <Chime start={endOf(scene, 2)} />
    </>
  );
};

const Bars: React.FC<{ x: number; y: number; h?: number; blocks: { w: number; c: string; o?: number }[]; gap?: number }> = ({ x, y, h = 60, blocks, gap = 4 }) => {
  let cx = x;
  return (
    <>
      {blocks.map((b, i) => {
        const r = <rect key={i} x={cx} y={y} width={b.w - gap} height={h} rx={10} fill={b.c} opacity={b.o ?? 1} />;
        cx += b.w;
        return r;
      })}
    </>
  );
};

const Sol2Sum: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const bar = z(0, 0.3);
  const cut = z(1, 0.1);
  const pu = pulse(f, at(scene, 0, 0.3), at(scene, 0, 0.8));
  const qs = pulse(f, at(scene, 1, 0.55), at(scene, 1, 0.95));
  const k = 16;
  return (
    <>
      <Stage>
        <Fig g={G} pq={1} tri={[z(1, 0.3), z(1, 0.3), 0, 0]} legs={[cut, cut, cut, cut, 0, 0, 0, z(1, 0.6)]}>
          <Seg a={p.A} b={p.B} color={PUR} w={18} o={pu} />
          <Seg a={p.B} b={p.C} color={C.amber} w={18} o={pu} />
          <Seg a={p.Q} b={p.C} color={PUR} w={18} o={qs} />
          <Seg a={p.S} b={p.A} color={PUR} w={18} o={qs} />
        </Fig>
        <g opacity={bar * (1 - cut)}>
          <Bars x={1000} y={160} blocks={[{ w: 29 * k, c: PUR }, { w: 22 * k, c: C.amber }]} />
          <Lbl p={[1000 + 14.5 * k, 190]} text="29" color={C.ink} size={44} />
          <Lbl p={[1000 + 40 * k, 190]} text="22" color={C.ink} size={44} />
        </g>
        <Bars x={1000} y={160} blocks={[{ w: 5 * k, c: ORG, o: cut }, { w: 24 * k, c: BLU, o: cut }, { w: 10 * k, c: ORG, o: cut }, { w: 12 * k, c: BLU, o: cut }]} />
        <Icon p={[1480, 493]} ok={false} o={z(4, 0.4)} />
        <Icon p={[1480, 553]} ok={false} o={z(4, 0.85)} />
      </Stage>
      <Eq y={235} size={50} start={at(scene, 0, 0.7)} tex={`29 + 22 = 51`} />
      <Lead y={330} start={at(scene, 1, 0.6)} out={at(scene, 2, 0)} size={44}>QC = SA: opposite triangles match</Lead>
      <Eq y={315} size={50} start={at(scene, 2, 0.3)} tex={`51 = ${cl(C.violet, '\\text{copies}')} \\times (${cl(ORG, '\\text{short}')} + ${cl(BLU, '\\text{long}')})`} />
      <Eq y={395} size={54} start={at(scene, 3, 0.2)} tex={`51 = 3 \\times 17`} />
      <Eq y={455} size={54} start={at(scene, 3, 0.65)} tex={`51 = 1 \\times 51`} />
      <Eq y={515} size={54} start={at(scene, 4, 0.7)} tex={`51 = 17 \\times 3`} />
      <Eq y={590} size={46} start={at(scene, 4, 0.12)} tex={`\\text{copies} \\geq 2`} color={C.red} />
      <Eq y={650} size={46} start={at(scene, 4, 0.5)} tex={`\\text{short} + \\text{long} \\geq 3 + 4 = 7`} color={C.red} />
      <Eq y={725} size={54} start={at(scene, 5, 0.3)} tex={`\\text{copies} = 3, \\; \\text{short} + \\text{long} = 17`} color={C.green} />
    </>
  );
};

const Sol2Diff: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const o0 = 1 - ease(f, at(scene, 1, 0) - 2, 10);
  const end = at(scene, 5, 0) - 2;
  const gone = 1 - ease(f, end, 10);
  const cancel = z(2, 0.2);
  const L = 130;
  const Sh = 70;
  const row1 = [{ w: L, c: BLU }, { w: L, c: BLU, o: 1 - 0.75 * cancel }, { w: Sh, c: ORG, o: 1 - 0.75 * cancel }];
  const row2 = [{ w: Sh, c: ORG, o: 1 - 0.75 * cancel }, { w: Sh, c: ORG }, { w: L, c: BLU, o: 1 - 0.75 * cancel }];
  const p = pts(G);
  void p;
  return (
    <>
      <Stage>
        <Fig g={G} pq={1} tri={[z(1, 0.3), z(1, 0.3), 0, 0]} legs={[z(1, 0.3), z(1, 0.3), z(1, 0.3), z(1, 0.3), 0, 0, 0, 0]} ll={[z(4, 0.1), z(4, 0.1), z(4, 0.1), z(4, 0.1), 0, 0, 0, 0]} hyp={[z(4, 0.3), z(4, 0.5)]} />
        <g opacity={gone}>
          <g opacity={z(1, 0.2)}>
            <Bars x={1110} y={120} blocks={row1} />
            <Bars x={1110} y={200} blocks={row2} />
            <Lbl p={[1055, 150]} text="29" size={44} />
            <Lbl p={[1055, 230]} text="22" size={44} />
          </g>
          <Icon p={[1700, 450]} ok={true} o={0} />
          <Icon p={[1600, 752]} ok={true} o={z(4, 0.75)} />
        </g>
      </Stage>
      <div style={{ opacity: o0 }}>
        <Lead y={110} start={at(scene, 0, 0.15)} size={48} color={GRN} w={800}>small = 1 copy</Lead>
        <Lead y={180} start={at(scene, 0, 0.45)} size={48} color={PUR} w={800}>big = 2 copies</Lead>
        <Eq y={260} size={52} start={at(scene, 0, 0.75)} tex={`1 + 2 = 3`} />
      </div>
      <PanelFade out={end}>
        <Eq y={310} size={50} start={at(scene, 2, 0.45)} tex={`29 - 22 = ${cl(BLU, '\\text{long}')} - ${cl(ORG, '\\text{short}')} = 7`} />
        <Eq y={395} size={52} start={at(scene, 3, 0.1)} tex={`${cl(BLU, '\\text{long}')} + ${cl(ORG, '\\text{short}')} = 17`} />
        <Eq y={465} size={52} start={at(scene, 3, 0.35)} tex={`${cl(BLU, '\\text{long}')} - ${cl(ORG, '\\text{short}')} = 7`} />
        <Eq y={550} size={56} start={at(scene, 3, 0.7)} tex={`${cl(BLU, '\\text{long} = 12')}, \\; ${cl(ORG, '\\text{short} = 5')}`} />
        <Eq y={640} size={52} start={at(scene, 4, 0.1)} tex={`(5, 12, 13) \\to 13 \\text{ and } 26`} />
        <Eq y={715} size={60} start={at(scene, 4, 0.55)} tex={`13 \\times 26 = 338`} color={C.green} />
      </PanelFade>
      <Card x={1000} y={170} w={860} h={190} start={at(scene, 5, 0.15)} style={{ display: 'flex', alignItems: 'center', padding: '0 40px' }}>
        <div style={{ fontSize: 54, fontWeight: 900 }}><span style={{ color: GRN }}>Test</span> when the numbers are small</div>
      </Card>
      <Card x={1000} y={420} w={860} h={190} start={at(scene, 5, 0.55)} style={{ display: 'flex', alignItems: 'center', padding: '0 40px' }}>
        <div style={{ fontSize: 54, fontWeight: 900 }}><span style={{ color: PUR }}>Factor</span> when the list gets long</div>
      </Card>
      <Chime start={endOf(scene, 4)} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = pts(G);
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const t2 = at(scene, 2, 0) - 4;
  const t3 = at(scene, 3, 0) - 4;
  const t4 = at(scene, 4, 0) - 4;
  const in2 = (f > t2 ? 1 : 0) * (f > t3 ? 0 : 1);
  const tri0 = [z(0, 0.35), z(0, 0.5), z(0, 0.65), z(0, 0.8)];
  const triD = z(4, 0.5);
  const tri = f < at(scene, 2, 0) ? tri0 : f < at(scene, 4, 0) ? [0, 0, 0, 0] : [triD, triD, triD, triD];
  const cen = (a: Pt, b: Pt, c: Pt): Pt => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
  const m = mk(G.ox, G.oy, G.k);
  const sq: Pt[] = [p.S, p.P, m([17, 5]), m([12, 17])];
  const sqo = z(2, 0.3) * in2;
  const whole = pulse(f, at(scene, 3, 0.2), at(scene, 3, 0.95));
  const a30 = (i: number) => (f < at(scene, 2, 0) ? tri0[i] : 0);
  return (
    <>
      <Stage>
        <Fig g={G} pq={1} tri={tri} boxHl={whole * 0.9}>
          <Lbl p={cen(p.A, p.P, p.S)} text="30" size={44} color={C.ink} o={a30(0)} />
          <Lbl p={cen(p.P, p.B, p.Q)} text="120" size={44} color={C.ink} o={a30(1)} />
          <Lbl p={cen(p.Q, p.C, p.R)} text="30" size={44} color={C.ink} o={a30(2)} />
          <Lbl p={cen(p.R, p.D, p.S)} text="120" size={44} color={C.ink} o={a30(3)} />
          <polygon points={poly(sq)} fill={C.red} fillOpacity={0.12 * sqo} stroke={C.red} strokeWidth={8} strokeDasharray="16 12" opacity={sqo} />
          <Icon p={[1480, 640]} ok={false} o={0} />
        </Fig>
        <Icon p={[1560, 285]} ok={true} o={0} />
      </Stage>
      {/* B */}
      <Chip x={1000} y={100} color={C.red} start={at(scene, 0, 0.1)} out={t2} size={44}>B · 300</Chip>
      <Eq y={200} size={52} start={at(scene, 0, 0.45)} out={t2} tex={`30 + 30 + 120 + 120 = 300`} color={C.red} />
      <Eq y={285} size={50} start={at(scene, 0, 0.55)} out={t2} tex={`30 = \\dfrac{1}{2} \\cdot 5 \\cdot 12`} />
      <Eq y={420} size={50} start={at(scene, 0, 0.7)} out={t2} tex={`120 = \\dfrac{1}{2} \\cdot 10 \\cdot 24`} />
      <Eq y={550} size={60} start={at(scene, 1, 0.1)} out={t2} tex={`638 - 300 = 338`} color={C.green} />
      <div style={{ opacity: ease(f, at(scene, 1, 0.55), 10) * (1 - ease(f, t2, 10)) }}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}><Icon p={[1640, 588]} ok={true} o={1} /></svg>
      </div>
      {/* A */}
      <Chip x={1000} y={100} color={C.red} start={at(scene, 2, 0.05)} out={t3} size={44}>A · 169</Chip>
      <Eq y={200} size={60} start={at(scene, 2, 0.35)} out={t3} tex={`13 \\times 13 = 169`} color={C.red} />
      <Lead y={300} start={at(scene, 2, 0.6)} out={t3} size={44} color={C.ink}>a square on side SP is only half of the tilted rectangle</Lead>
      {/* E */}
      <Chip x={1000} y={100} color={C.red} start={at(scene, 3, 0.05)} out={t4} size={44}>E · 638</Chip>
      <Eq y={200} size={60} start={at(scene, 3, 0.3)} out={t4} tex={`29 \\times 22 = 638`} color={C.red} />
      <Lead y={300} start={at(scene, 3, 0.55)} out={t4} size={44} color={C.ink}>the whole box, corners included</Lead>
      {/* D */}
      <Chip x={1000} y={100} color={C.red} start={at(scene, 4, 0.05)} size={44}>D · 390</Chip>
      <Eq y={200} size={60} start={at(scene, 4, 0.2)} tex={`638 - 390 = 248`} color={C.red} />
      <Eq y={295} size={52} start={at(scene, 4, 0.6)} tex={`\\text{corners need } 300`} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: z(4, 0.85) }}><Cross p={[1700, 328]} s={30} o={z(4, 0.85)} w={12} /></svg>
    </>
  );
};

const VQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const tri = [0, 1, 2, 3].map((i) => z(1, 0.1 + i * 0.1));
  return (
    <>
      <Stage>
        <Fig g={GV} pq={z(1, 0.05)} tri={tri} dl={['38', '31']} d1={z(0, 0.4)} d2={z(0, 0.7)} />
      </Stage>
      <VCard f={f} gv m={[at(scene, 0, 0.1), at(scene, 0, 0.5), at(scene, 1, 0.1), at(scene, 1, 0.6)]} />
      <Chip x={1000} y={440} color={GRN} start={at(scene, 1, 0.3)} size={38}>whole-number sides</Chip>
      <Chip x={1440} y={440} color={PUR} start={at(scene, 1, 0.65)} size={38}>Area = ?</Chip>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={GV} pq={1} tri={[1, 1, 1, 1]} dl={['38', '31']} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1440} y={368} tick={TICK} />
      <Text x={1440} y={632} w={800} size={52} weight={900} color={C.violet} align="center" style={fadeUp(f, 6)}>Area of PQRS = ?</Text>
      <Text x={1440} y={722} w={800} size={42} weight={700} color={C.muted} align="center" style={fadeUp(f, 10)}>38 wide, 31 tall, whole-number corners</Text>
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  return (
    <>
      <Stage>
        <Fig g={GV} pq={1} tri={[1, 1, 1, 1]} dl={['38', '31']} legs={[z(1, 0.5), z(2, 0.5), z(2, 0.5), 0, 0, 0, 0, z(1, 0.5)]} ll={[z(1, 0.5), z(2, 0.55), z(2, 0.6), 0, 0, 0, 0, z(1, 0.55)]} hyp={[z(2, 0.2), z(2, 0.7)]} />
      </Stage>
      <Eq y={100} size={52} start={at(scene, 0, 0.1)} tex={`38 + 31 = 69 = 3 \\times 23`} />
      <Eq y={175} size={46} start={at(scene, 0, 0.45)} tex={`3 \\text{ copies (1 and 2)}`} />
      <Eq y={240} size={46} start={at(scene, 0, 0.7)} tex={`${cl(ORG, '\\text{short}')} + ${cl(BLU, '\\text{long}')} = 23`} />
      <Lead y={308} start={at(scene, 0, 0.85)} size={48} color={C.ink}>1 × 69 and 23 × 3 fail, as before</Lead>
      <Eq y={385} size={46} start={at(scene, 1, 0.1)} tex={`38 - 31 = 7 = ${cl(BLU, '\\text{long}')} - ${cl(ORG, '\\text{short}')}`} />
      <Eq y={460} size={52} start={at(scene, 1, 0.6)} tex={`8 \\text{ and } 15`} color={C.green} />
      <Eq y={545} size={52} start={at(scene, 2, 0.1)} tex={`(8, 15, 17)`} />
      <Eq y={620} size={52} start={at(scene, 2, 0.5)} tex={`\\times 2: (16, 30, 34)`} />
      <Eq y={715} size={70} start={at(scene, 3, 0.2)} tex={`17 \\times 34 = \\phantom{578}`} color={C.green} />
      <Eq y={715} size={70} start={at(scene, 3, 0.75)} tex={`17 \\times 34 = 578`} color={C.green} />
      <Boxed x={996} y={702} w={570} h={108} start={at(scene, 3, 0.8)} />
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = (i: number, t: number) => ease(f, at(scene, i, t), 12);
  const tri = [z(0, 0.35), z(0, 0.45), z(0, 0.55), z(0, 0.65)];
  const dots = [z(0, 0.6), z(0, 0.7), z(0, 0.8), z(0, 0.9)];
  const l1 = z(1, 0.3);
  return (
    <>
      <Stage>
        <Fig g={G} pq={1} tri={tri} dots={dots} legs={[l1, l1, l1, l1, l1, l1, l1, l1]} />
      </Stage>
      <Lead y={110} start={at(scene, 0, 0.5)} size={46} color={PUR}>four triangles, one shape</Lead>
      <Eq y={200} size={54} start={at(scene, 1, 0.1)} tex={`29 = ${cl(ORG, '\\text{short}')} + ${cl(BLU, '\\text{long}')}`} />
      <Eq y={290} size={54} start={at(scene, 1, 0.4)} tex={`22 = ${cl(ORG, '\\text{short}')} + ${cl(BLU, '\\text{long}')}`} />
      <Chip x={1000} y={390} color={GRN} start={at(scene, 1, 0.7)} size={42}>copies of one triangle</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={5} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-angles': SolAngles,
  'sol1-legs': SolLegs,
  'sol1-copies': SolCopies,
  'sol1-test': SolTest,
  'sol1-area': SolArea,
  'sol2-sum': Sol2Sum,
  'sol2-diff': Sol2Diff,
  traps: Traps,
  variant: VQ,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap (300) as the hook, the box with its corner triangles and only 29 and 22 on it.
export const Thumb: React.FC = () => {
  const g: Geo = { ...G, ox: 100, oy: 520, k: 20 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Find the</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Area</span>]}>
      <svg viewBox="0 0 800 640" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} pq={1} tri={[1, 1, 1, 1]} letters={0} lpq={0} ls={64} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
