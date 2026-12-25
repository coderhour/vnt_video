import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-ant-once-around-cone';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary;
const PURPLE = C.violet;
const RED = C.red;
const ORANGE = '#f08a1c';
const GREY = '#9aa0ae';
const BLUE = C.blue;
const rd = (d: number) => (d * Math.PI) / 180;
const S3 = Math.sqrt(3);
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const dOf = (pts: Pt[]) => 'M ' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- 3D cone (seen from slightly above): V at (vx, vy), 1 slant unit = k*2/... see brief ----------
type Cn = { vx: number; vy: number; k: number; h: number; L: number; sec: number };
const CN6: Cn = { vx: 430, vy: 150, k: 110, h: 4 * Math.SQRT2, L: 6, sec: 120 };
const CN8: Cn = { vx: 430, vy: 150, k: 82, h: 2 * Math.sqrt(15), L: 8, sec: 90 };
const cyOf = (c: Cn) => c.vy + c.h * c.k;
const rxOf = (c: Cn) => 2 * c.k;
const ryOf = (c: Cn) => (rxOf(c) * 45) / 220;
/** Point at distance rho from V, turned theta degrees around from A. */
const c3 = (c: Cn, rho: number, th: number): Pt => {
  const u = rho / c.L;
  return [c.vx - rxOf(c) * u * Math.cos(rd(th)), c.vy + c.h * c.k * u + ryOf(c) * u * Math.sin(rd(th))];
};
const Vp = (c: Cn): Pt => [c.vx, c.vy];
const Ap = (c: Cn): Pt => c3(c, c.L, 0);
const Mp = (c: Cn): Pt => c3(c, c.L / 2, 0);

type P3 = { p: Pt; th: number };
/** The flat straight line a -> b (maths coords in the slice) carried back onto the cone. */
const path3 = (c: Cn, a: Pt, b: Pt, n = 90): P3[] =>
  range(n + 1).map((i) => {
    const q = lerp(a, b, i / n);
    const rho = Math.hypot(q[0], q[1]);
    const phi = (Math.atan2(q[1], q[0]) * 180) / Math.PI;
    const th = (360 / c.sec) * (c.sec - phi);
    return { p: c3(c, rho, th), th };
  });
const A6: Pt = [-3, 3 * S3];
const M6: Pt = [3, 0];
const PATH6 = path3(CN6, A6, M6);

const Path3: React.FC<{ pts: P3[]; prog: number; color?: string; w?: number }> = ({ pts, prog, color = PURPLE, w = 11 }) => {
  if (prog <= 0) return null;
  const last = Math.min(pts.length - 1, Math.max(1, Math.round(prog * (pts.length - 1))));
  const runs: { front: boolean; pts: Pt[] }[] = [];
  for (let i = 0; i < last; i++) {
    const front = pts[i].th < 180;
    const cur = runs[runs.length - 1];
    if (cur && cur.front === front) cur.pts.push(pts[i + 1].p);
    else runs.push({ front, pts: [pts[i].p, pts[i + 1].p] });
  }
  return (
    <g fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
      {runs.map((r, i) => (r.front ? <path key={i} d={dOf(r.pts)} /> : <path key={i} d={dOf(r.pts)} strokeDasharray="16 11" opacity={0.85} />))}
    </g>
  );
};

const Cone3: React.FC<{ c: Cn; o?: number }> = ({ c, o = 1 }) => {
  if (o <= 0) return null;
  const cx = c.vx;
  const cy = cyOf(c);
  const rx = rxOf(c);
  const ry = ryOf(c);
  return (
    <g opacity={o}>
      <path d={`M ${cx} ${c.vy} L ${cx - rx} ${cy} A ${rx} ${ry} 0 0 0 ${cx + rx} ${cy} Z`} fill="rgba(12,194,129,0.16)" stroke={GREEN} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`} fill="none" stroke={GREEN} strokeWidth={5} strokeDasharray="14 11" />
    </g>
  );
};

/** Slant tag on the right side and "2" on a dashed base radius. */
const ConeTags: React.FC<{ c: Cn; slant: string; s6?: number; s2?: number }> = ({ c, slant, s6 = 1, s2 = 1 }) => {
  const cy = cyOf(c);
  const rx = rxOf(c);
  const mid: Pt = [(c.vx + c.vx + rx) / 2 + 50, (c.vy + cy) / 2];
  return (
    <>
      <line x1={c.vx} y1={cy} x2={c.vx + rx} y2={cy} stroke={ORANGE} strokeWidth={6} strokeDasharray="12 9" />
      <Lbl p={mid} text={slant} color={PURPLE} size={52 * s6} />
      <Lbl p={[c.vx + rx / 2, cy - 34]} text="2" color={ORANGE} size={52 * s2} />
    </>
  );
};

// ---------- flat slice (maths y up) ----------
type Fl = { ox: number; oy: number; u: number; L: number; sec: number };
const F6: Fl = { ox: 430, oy: 740, u: 100, L: 6, sec: 120 };
const F6M: Fl = { ox: 520, oy: 670, u: 80, L: 6, sec: 120 };
const F6T: Fl = { ox: 330, oy: 690, u: 75, L: 6, sec: 120 };
const F6B: Fl = { ox: 330, oy: 700, u: 70, L: 6, sec: 120 };
const F8: Fl = { ox: 250, oy: 770, u: 78, L: 8, sec: 90 };
const fp = (F: Fl, x: number, y: number): Pt => [F.ox + F.u * x, F.oy - F.u * y];
const fpol = (F: Fl, rho: number, phi: number): Pt => fp(F, rho * Math.cos(rd(phi)), rho * Math.sin(rd(phi)));
/** Spot just left of the slice's start edge (V to A), near A: the "6" tag. */
const side6 = (F: Fl): Pt => {
  const q = fp(F, -2.25, 1.5 * S3);
  return [q[0] - 48, q[1]];
};
const arcF = (F: Fl, rho: number, a0: number, a1: number, n = 48): Pt[] => range(n + 1).map((i) => fpol(F, rho, a0 + ((a1 - a0) * i) / n));

const Slice: React.FC<{ F: Fl; open?: number; o?: number; stroke?: string }> = ({ F, open = 1, o = 1, stroke = GREEN }) => {
  if (o <= 0 || open <= 0) return null;
  const end = F.sec * (1 - open);
  const pts = [fp(F, 0, 0), fpol(F, F.L, F.sec), ...arcF(F, F.L, F.sec, end).slice(1)];
  return (
    <g opacity={o}>
      <path d={dOf(pts) + ' Z'} fill="rgba(12,194,129,0.14)" stroke={stroke} strokeWidth={7} strokeLinejoin="round" />
    </g>
  );
};

// ---------- drawing helpers ----------
const Pl: React.FC<{ pts: Pt[]; color: string; w?: number; p?: number; dash?: string; o?: number; fill?: string }> = ({ pts, color, w = 8, p = 1, dash, o = 1, fill }) => {
  if (p <= 0 || o <= 0) return null;
  const common = { d: dOf(pts) + (fill ? ' Z' : ''), fill: fill ?? 'none', stroke: color, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return dash ? <path {...common} strokeDasharray={dash} opacity={o * Math.min(1, p * 3)} /> : <path {...common} opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 12, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />);
const Rng: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 32 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number; color?: string }> = ({ at: t, toward, along, o, s = 24, color = C.ink }) => {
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
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

const Cross: React.FC<{ p: Pt; o: number; s?: number }> = ({ p, o, s = 30 }) =>
  o <= 0 ? null : (
    <g stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={o}>
      <line x1={p[0] - s} y1={p[1] - s} x2={p[0] + s} y2={p[1] + s} />
      <line x1={p[0] - s} y1={p[1] + s} x2={p[0] + s} y2={p[1] - s} />
    </g>
  );

/** Angle arc at the vertex v from direction a0 to a1 (screen degrees measured as maths, y up). */
const AngleArc: React.FC<{ v: Pt; r: number; a0: number; a1: number; color: string; p?: number; w?: number }> = ({ v, r, a0, a1, color, p = 1, w = 7 }) => {
  const pts = range(31).map((i) => {
    const a = rd(a0 + ((a1 - a0) * i) / 30);
    return [v[0] + r * Math.cos(a), v[1] - r * Math.sin(a)] as Pt;
  });
  return <Pl pts={pts} color={color} w={w} p={p} />;
};

/** An ant, facing +x, at p. */
const Ant: React.FC<{ p: Pt; s?: number; rot?: number; o?: number }> = ({ p, s = 1, rot = 0, o = 1 }) => (
  <g transform={`translate(${p[0]} ${p[1]}) rotate(${rot}) scale(${s})`} opacity={o}>
    {[-1, 0, 1].map((i) => (
      <g key={i} stroke="#2b2b2b" strokeWidth={4} strokeLinecap="round">
        <line x1={i * 11} y1={0} x2={i * 15 - 5} y2={-20} />
        <line x1={i * 11} y1={0} x2={i * 15 - 5} y2={20} />
      </g>
    ))}
    <line x1={26} y1={-4} x2={40} y2={-16} stroke="#2b2b2b" strokeWidth={3.5} strokeLinecap="round" />
    <line x1={26} y1={4} x2={40} y2={16} stroke="#2b2b2b" strokeWidth={3.5} strokeLinecap="round" />
    <ellipse cx={-20} cy={0} rx={15} ry={11} fill="#2b2b2b" stroke="#fff" strokeWidth={2.5} />
    <ellipse cx={0} cy={0} rx={10} ry={8} fill="#2b2b2b" stroke="#fff" strokeWidth={2.5} />
    <circle cx={19} cy={0} r={10} fill="#2b2b2b" stroke="#fff" strokeWidth={2.5} />
  </g>
);

const FadeSvg: React.FC<{ from?: number; out?: number; children: React.ReactNode }> = ({ from = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <g opacity={o}>{children}</g>;
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1120, size = 54, color = C.ink, out }) => {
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

const Chip: React.FC<{ x: number; y: number; color: string; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, out, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0) return null;
  return <Pill x={x} y={y} color={color} style={{ ...fadeUp(f, start), opacity: ease(f, start, 12) * o, fontSize: size, whiteSpace: 'nowrap' }}>{children}</Pill>;
};

const Badge: React.FC<{ x: number; y: number; start: number; tex: string; letter: string; size?: number }> = ({ x, y, start, tex, letter, size = 84 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, padding: '12px 48px', borderRadius: 999, background: C.green, color: '#fff', fontSize: size, fontWeight: 900, transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 28 }}>
          {letter && <span>{letter}</span>}
          <Tex tex={tex} size={size} color="#fff" />
        </div>
      )}
    </>
  );
};

// ---------- the vague "?" loop (a made-up spiral, NOT the true path) ----------
const loopQ = (c: Cn): Pt[] => range(61).map((i) => c3(c, c.L * (1 - 0.5 * (i / 60)), (360 * i) / 60));
const LoopQ: React.FC<{ c: Cn; p: number; o?: number }> = ({ c, p, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const pts = loopQ(c);
  const q = c3(c, c.L * 0.9, 80);
  return (
    <g opacity={o}>
      <path d={dOf(pts.slice(0, Math.max(2, Math.round(p * 60))))} fill="none" stroke={PURPLE} strokeWidth={9} strokeLinecap="round" strokeDasharray="4 14" />
      <Lbl p={[q[0], q[1] + 36]} text="?" color={PURPLE} size={84} o={ease(p, 0.4, 0.3)} />
    </g>
  );
};

// ---------- small cone cards (intro, back) ----------
const MiniCard: React.FC<{ x: number; y: number; mode: 'tip' | 'loop'; title: string; o: number; check?: number; children?: React.ReactNode }> = ({ x, y, mode, title, o, check = 0, children }) => {
  if (o <= 0) return null;
  const ah = (p: Pt, ang: number, col: string) => {
    const a = rd(ang);
    const q = (da: number): Pt => [p[0] + 26 * Math.cos(a + da), p[1] + 26 * Math.sin(a + da)];
    return <path d={`M ${p[0]} ${p[1]} L ${q(2.6)[0]} ${q(2.6)[1]} L ${q(-2.6)[0]} ${q(-2.6)[1]} Z`} fill={col} />;
  };
  return (
    <g transform={`translate(${x} ${y + (1 - o) * 24})`} opacity={o}>
      <rect width={450} height={440} rx={32} fill="#fff" stroke={check > 0 ? C.green : C.line} strokeWidth={check > 0 ? 8 : 3} />
      <path d="M 225 80 L 125 290 A 100 24 0 0 0 325 290 Z" fill="rgba(12,194,129,0.16)" stroke={GREEN} strokeWidth={5} strokeLinejoin="round" />
      <path d="M 125 290 A 100 24 0 0 1 325 290" fill="none" stroke={GREEN} strokeWidth={4} strokeDasharray="10 8" />
      <Dot p={[125, 290]} color={C.amber} r={11} />
      <Dot p={[175, 185]} color={BLUE} r={11} />
      {mode === 'tip' ? (
        <>
          <path d="M 105 292 L 205 96 Q 225 52 245 96 L 192 192" fill="none" stroke={RED} strokeWidth={8} strokeDasharray="14 10" strokeLinecap="round" />
          {ah([188, 198], 115, RED)}
        </>
      ) : (
        <>
          <path d="M 125 292 C 170 350 300 350 335 290 C 315 240 235 215 184 194" fill="none" stroke={PURPLE} strokeWidth={8} strokeDasharray="14 10" strokeLinecap="round" />
          {ah([182, 193], 205, PURPLE)}
          {check <= 0 && <text x={285} y={235} fill={PURPLE} fontFamily={NUNITO} fontWeight={900} fontSize={80} textAnchor="middle">?</text>}
        </>
      )}
      <text x={225} y={385} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={46} textAnchor="middle">{title}</text>
      {children}
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = Ap(CN6);
  const m = Mp(CN6);
  const c1 = ease(f, at(scene, 1, 0.05), 14);
  const c2 = ease(f, at(scene, 1, 0.3), 14);
  return (
    <>
      <Stage>
        <Cone3 c={CN6} />
        <Dot p={a} color={C.amber} r={13} />
        <Dot p={m} color={BLUE} r={13} />
        <Lbl p={[a[0] - 44, a[1] - 34]} text="A" color={C.amber} />
        <Lbl p={[m[0] - 44, m[1]]} text="M" color={BLUE} />
        <Ant p={[a[0] + 30, a[1] - 24]} s={0.75} rot={-8} />
        <MiniCard x={900} y={150} mode="tip" title="over the tip" o={c1} />
        <MiniCard x={1400} y={150} mode="loop" title="around the side" o={c2} />
      </Stage>
      <Text x={1380} y={640} w={940} size={62} weight={900} align="center" color={PURPLE} style={fadeUp(f, at(scene, 1, 0.6))}>
        Which can be shorter?
      </Text>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CN6;
  const v = Vp(c);
  const a = Ap(c);
  const m = Mp(c);
  const tag = (i: number) => 1 + 0.3 * pulse(f, at(scene, i, 0.05), at(scene, i, 0.5));
  const ring = (i: number, t: number) => pulse(f, at(scene, i, t), at(scene, i, t + 0.18));
  const T = (s: string, sz = 50) => <Tex tex={s} size={sz} />;
  return (
    <>
      <div style={{ position: 'absolute', left: 800, top: 120, width: 1040, background: C.card, borderRadius: 32, padding: '28px 42px', fontSize: 48, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        A cone has <Mark on={at(scene, 0, 0.45)}>slant height {T('6')} and base radius {T('2')}</Mark>. Its tip is {T('V')}, point {T('A')} is on the edge of its base, and {T('M')} is the midpoint of {T('\\overline{VA}')}. An ant walks on the curved surface from {T('A')}, <Mark on={at(scene, 2, 0.4)}>goes once all the way around</Mark> the cone, and stops at {T('M')}. What is the <Mark on={at(scene, 3, 0.15)}>shortest</Mark> possible length of its path?
      </div>
      <div style={{ position: 'absolute', left: 800, top: 740, display: 'flex', gap: 18 }}>
        {['3\\sqrt3', '3\\sqrt5', '3\\sqrt7', '9', '6\\sqrt3'].map((t, i) => (
          <div key={i} style={{ ...fadeUp(f, 14 + i * 5, 10), background: C.card, borderRadius: 18, padding: '10px 20px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={44} />
          </div>
        ))}
      </div>
      <Stage>
        <Cone3 c={c} />
        <ConeTags c={c} slant="6" s6={tag(0)} s2={tag(0)} />
        <Dot p={v} color={C.ink} r={10} o={ease(f, at(scene, 1, 0.1), 8)} />
        <Dot p={a} color={C.amber} r={13} o={ease(f, at(scene, 1, 0.4), 8)} />
        <Dot p={m} color={BLUE} r={13} o={ease(f, at(scene, 1, 0.75), 8)} />
        <Lbl p={[v[0], v[1] - 40]} text="V" o={ease(f, at(scene, 1, 0.1), 8)} />
        <Lbl p={[a[0] - 44, a[1] - 20]} text="A" color={C.amber} o={ease(f, at(scene, 1, 0.4), 8)} />
        <Lbl p={[m[0] - 44, m[1]]} text="M" color={BLUE} o={ease(f, at(scene, 1, 0.75), 8)} />
        <Rng p={v} color={C.ink} o={ring(1, 0.1)} />
        <Rng p={a} color={C.amber} o={ring(1, 0.4)} />
        <Rng p={m} color={BLUE} o={ring(1, 0.75)} />
        <LoopQ c={c} p={ease(f, at(scene, 2, 0.1), 50)} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CN6;
  const v = Vp(c);
  const a = Ap(c);
  const m = Mp(c);
  const g6 = pulse(f, at(scene, 0, 0.12), at(scene, 0, 0.5));
  const g3 = pulse(f, at(scene, 0, 0.52), at(scene, 0, 0.9));
  const gAM = pulse(f, at(scene, 1, 0.02), at(scene, 1, 0.5));
  const cross = ease(f, at(scene, 1, 0.5), 8);
  return (
    <>
      <Stage>
        <Cone3 c={c} />
        <ConeTags c={c} slant="6" />
        <Dot p={v} color={C.ink} r={10} />
        <Dot p={a} color={C.amber} r={13} />
        <Dot p={m} color={BLUE} r={13} />
        <Lbl p={[v[0], v[1] - 40]} text="V" />
        <Lbl p={[a[0] - 44, a[1] - 20]} text="A" color={C.amber} />
        <Lbl p={[m[0] - 44, m[1] + 4]} text="M" color={BLUE} />
        <Pl pts={[v, a]} color={ORANGE} w={20} o={g6 * 0.55} />
        <Pl pts={[v, m]} color={ORANGE} w={20} o={g3 * 0.55} />
        <Pl pts={[a, m]} color={ORANGE} w={20} o={gAM * 0.55} />
        <Lbl p={[v[0] - 150, v[1] + 190]} text="6" color={ORANGE} size={64} o={g6} />
        <Lbl p={[m[0] - 20, m[1] - 130]} text="3" color={ORANGE} size={64} o={g3} />
        <Lbl p={[a[0] + 10, a[1] - 160]} text="3" color={ORANGE} size={64} o={gAM + cross * (1 - gAM)} />
        <Cross p={[a[0] + 55, a[1] - 160]} o={cross} />
      </Stage>
      <Eq y={190} start={at(scene, 0, 0.12)} tex={'VA=6'} />
      <Eq y={290} start={at(scene, 0, 0.55)} tex={'VM=\\dfrac{6}{2}=3'} />
      <Eq y={430} start={at(scene, 1, 0.05)} tex={'AM=3'} />
      <Chip x={1120} y={560} color={RED} start={at(scene, 1, 0.5)} size={46}>must go once around</Chip>
    </>
  );
};

const makePause = (c: Cn, slant: string, lines: React.ReactNode): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const v = Vp(c);
  const a = Ap(c);
  const m = Mp(c);
  return (
    <>
      <Stage>
        <Cone3 c={c} />
        <ConeTags c={c} slant={slant} />
        <Dot p={a} color={C.amber} r={13} />
        <Dot p={m} color={BLUE} r={13} />
        <Dot p={v} color={C.ink} r={10} />
        <Lbl p={[v[0] + 44, v[1] - 14]} text="V" />
        <Lbl p={[a[0] - 44, a[1] - 20]} text="A" color={C.amber} />
        <Lbl p={[m[0] - 44, m[1] + 4]} text="M" color={BLUE} />
        <LoopQ c={c} p={1} />
      </Stage>
      <div style={{ position: 'absolute', left: 860, top: 120, width: 960, fontSize: 50, fontWeight: 700, lineHeight: 1.35, color: C.ink, ...fadeUp(f, 4) }}>{lines}</div>
      <Countdown scene={scene} seconds={5} x={1380} y={600} tick={TICK} />
    </>
  );
};
const Try1 = makePause(
  CN6,
  '6',
  <>
    Slant height <Tex tex="6" size={52} />, base radius <Tex tex="2" size={52} />. Shortest path from <Tex tex="A" size={52} />, once around, to <Tex tex="M" size={52} />?
  </>,
);
const Try2 = makePause(
  CN8,
  '8',
  <>
    Slant height <Tex tex="8" size={52} />, base radius <Tex tex="2" size={52} />. Same ant, same trip: shortest path from <Tex tex="A" size={52} /> to <Tex tex="M" size={52} />?
  </>,
);

const SolUnroll: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = F6;
  const c = CN6;
  const open = ease(f, at(scene, 0, 0.4), 60);
  const coneO = 1 - ease(f, at(scene, 0, 0.35), 30);
  const cut = pulse(f, at(scene, 0, 0.1), at(scene, 0, 0.4));
  const V = fp(F, 0, 0);
  const l1 = ease(f, at(scene, 1, 0.1), 14);
  const spokes = [105, 78, 50, 22];
  const arcGlow = pulse(f, at(scene, 2, 0.05), at(scene, 2, 0.8));
  const l3 = ease(f, at(scene, 3, 0.05), 14);
  const l4 = ease(f, at(scene, 4, 0.1), 14);
  const sA = fp(F, A6[0], A6[1]);
  const sM = fp(F, -1.5, 1.5 * S3);
  const eM = fp(F, 3, 0);
  const eA = fp(F, 6, 0);
  const l5 = ease(f, at(scene, 5, 0.25), 12);
  const l6 = pulse(f, at(scene, 6, 0.15), at(scene, 6, 0.95));
  const dim = 1 - 0.65 * ease(f, at(scene, 6, 0.05), 12);
  const ci: Pt = [1700, 450];
  const iA = (a: number): Pt => [ci[0] + 95 * Math.cos(rd(a)), ci[1] - 95 * Math.sin(rd(a))];
  return (
    <>
      <Stage>
        <Cone3 c={c} o={coneO} />
        <FadeSvg out={at(scene, 0, 0.4)}>
          <Dot p={Ap(c)} color={C.amber} r={13} />
          <Dot p={Mp(c)} color={BLUE} r={13} />
          <Pl pts={[Vp(c), Ap(c)]} color={RED} w={12} dash="14 10" o={cut} />
        </FadeSvg>
        <Slice F={F} open={open} />
        <Pl pts={[fp(F, 0, 0), fpol(F, 6, 120)]} color={RED} w={12} dash="14 10" o={cut * open} />
        {/* L1: radius 6 and spokes */}
        {spokes.map((a, i) => (
          <Pl key={a} pts={[V, fpol(F, 6, a)]} color={BLUE} w={6} dash="12 9" o={l1 * 0.8 * (1 - ease(f, at(scene, 4, 0), 10))} p={ease(f, at(scene, 1, 0.1 + i * 0.1), 10)} />
        ))}
        <Lbl p={side6(F)} text="6" color={BLUE} size={56} o={l1} />
        {/* L2: arc = base circle */}
        <Pl pts={arcF(F, 6, 120, 0)} color={ORANGE} w={16} o={arcGlow} />
        <FadeSvg from={at(scene, 2, 0.05)}>
          <path d="M 1700 140 L 1630 320 A 70 18 0 0 0 1770 320 Z" fill="rgba(12,194,129,0.16)" stroke={GREEN} strokeWidth={5} strokeLinejoin="round" />
          <path d="M 1630 320 A 70 18 0 0 1 1770 320" fill="none" stroke={GREEN} strokeWidth={4} strokeDasharray="10 8" />
          <path d="M 1630 320 A 70 18 0 0 0 1770 320" fill="none" stroke={ORANGE} strokeWidth={9} opacity={arcGlow} />
        </FadeSvg>
        {/* L3: full circle inset, one third */}
        <g opacity={l3}>
          <circle cx={ci[0]} cy={ci[1]} r={95} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="12 9" />
          <path d={dOf([ci, ...range(31).map((i) => iA((120 * i) / 30))]) + ' Z'} fill="rgba(240,138,28,0.25)" stroke={ORANGE} strokeWidth={5} />
        </g>
        {/* L4: angle */}
        <AngleArc v={V} r={80} a0={0} a1={120} color={PURPLE} p={l4} />
        <Lbl p={fpol(F, 1.25, 60)} text="120°" color={PURPLE} size={50} o={l4} />
        {/* L5/L6: dots land on both edges */}
        <g opacity={l5}>
          <g opacity={l6 > 0 ? 1 : 1}>
            <Dot p={sA} color={C.amber} r={14} />
            <Dot p={sM} color={BLUE} r={14} />
          </g>
          <g opacity={dim}>
            <Dot p={eM} color={BLUE} r={14} />
            <Dot p={eA} color={C.amber} r={14} />
            <Lbl p={[eM[0], eM[1] - 48]} text="M" color={BLUE} />
            <Lbl p={[eM[0], eM[1] + 48]} text="same point" color={C.muted} size={34} />
            <Lbl p={[eA[0], eA[1] - 48]} text="A" color={C.amber} />
            <Lbl p={[eA[0], eA[1] + 48]} text="same point" color={C.muted} size={34} />
          </g>
          <Lbl p={[sA[0] - 44, sA[1] - 10]} text="A" color={C.amber} />
          <Lbl p={[sM[0] - 46, sM[1]]} text="M" color={BLUE} />
          <Rng p={sA} color={C.amber} o={l6} />
          <Rng p={eM} color={BLUE} o={l6} />
        </g>
        <Lbl p={[V[0], V[1] + 52]} text="V" o={ease(f, at(scene, 0, 0.8), 10)} />
      </Stage>
      <Eq y={150} start={at(scene, 2, 0.2)} tex={'2\\pi \\cdot 2 = 4\\pi'} />
      <Eq y={290} start={at(scene, 3, 0.05)} tex={'2\\pi \\cdot 6 = 12\\pi'} />
      <Eq y={380} start={at(scene, 3, 0.45)} tex={'\\dfrac{4\\pi}{12\\pi} = \\dfrac13'} />
      <Eq y={560} start={at(scene, 4, 0.1)} tex={'\\dfrac13 \\cdot 360^\\circ = 120^\\circ'} />
      <Text x={1120} y={720} w={760} size={44} weight={800} color={PURPLE} style={fadeUp(f, at(scene, 6, 0.3))}>
        Start at A on one edge, end at M on the other edge.
      </Text>
    </>
  );
};

const SolLine: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = F6;
  const V = fp(F, 0, 0);
  const A = fp(F, A6[0], A6[1]);
  const M = fp(F, 3, 0);
  const wave: Pt[] = range(41).map((i) => {
    const q = lerp(A, M, i / 40);
    const w = Math.sin((i / 40) * Math.PI * 3) * 55 * Math.sin((i / 40) * Math.PI);
    return [q[0] + w * 0.86, q[1] - w * 0.5 + 80 * Math.sin((i / 40) * Math.PI)] as Pt;
  });
  const tri = ease(f, at(scene, 1, 0.1), 16);
  return (
    <>
      <Stage>
        <Slice F={F} />
        <Pl pts={wave} color={GREY} w={7} dash="6 12" p={ease(f, at(scene, 0, 0.05), 10)} o={0.9} />
        <Pl pts={[V, A, M]} color={PURPLE} w={0} fill="rgba(123,97,255,0.16)" o={tri} />
        <Pl pts={[A, M]} color={PURPLE} w={13} p={ease(f, at(scene, 0, 0.12), 40)} />
        <Dot p={A} color={C.amber} r={14} />
        <Dot p={M} color={BLUE} r={14} />
        <Dot p={V} color={C.ink} r={10} />
        <Lbl p={[A[0] - 44, A[1] - 6]} text="A" color={C.amber} />
        <Lbl p={[M[0], M[1] - 48]} text="M" color={BLUE} />
        <Lbl p={[V[0], V[1] + 52]} text="V" />
        <Lbl p={side6(F)} text="6" color={PURPLE} size={56} o={ease(f, at(scene, 1, 0.3), 10)} />
        <Lbl p={[V[0] + 150, V[1] - 44]} text="3" color={PURPLE} size={56} o={ease(f, at(scene, 1, 0.45), 10)} />
        <AngleArc v={V} r={80} a0={0} a1={120} color={PURPLE} p={ease(f, at(scene, 1, 0.65), 14)} />
        <Lbl p={fpol(F, 1.25, 60)} text="120°" color={PURPLE} size={50} o={ease(f, at(scene, 1, 0.7), 10)} />
      </Stage>
      <Chip x={1120} y={200} color={PURPLE} start={at(scene, 0, 0.35)} size={44}>shortest on flat paper = straight</Chip>
      <Eq y={330} start={at(scene, 1, 0.3)} tex={'\\text{sides } 6 \\text{ and } 3,\\ 120^\\circ \\text{ between}'} size={50} />
    </>
  );
};

const SolMeasure: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = F6M;
  const V = fp(F, 0, 0);
  const A = fp(F, A6[0], A6[1]);
  const M = fp(F, 3, 0);
  const H = fp(F, -3, 0);
  const P = fp(F, -6, 0);
  const E = (i: number, t = 0.1, d = 12) => ease(f, at(scene, i, t), d);
  return (
    <>
      <Stage>
        <Slice F={F} o={0.55} />
        <Pl pts={[V, A, M]} color={PURPLE} w={0} fill="rgba(123,97,255,0.12)" />
        <Pl pts={[A, M]} color={PURPLE} w={13} />
        {/* L3 ghost: the mirror half, an equilateral triangle A V P */}
        <Pl pts={[A, P, V]} color={GREY} w={0} fill="rgba(240,138,28,0.10)" o={E(3, 0.1)} />
        <Pl pts={[A, P]} color={GREY} w={6} dash="12 9" o={E(3, 0.1) * 0.9} p={E(3, 0.1)} />
        <Pl pts={[V, lerp(V, P, 0.99)]} color={GREY} w={6} dash="12 9" o={E(3, 0.1) * 0.9} p={E(3, 0.1)} />
        {/* L0 dashed extension, L1 drop */}
        <Pl pts={[V, fp(F, -3.5, 0)]} color={ORANGE} w={7} dash="12 9" p={E(0, 0.45, 20)} />
        <Pl pts={[A, H]} color={ORANGE} w={8} dash="12 9" p={E(1, 0.3, 16)} />
        <Dot p={H} color={C.ink} r={11} o={E(1, 0.65, 8)} />
        <Lbl p={[H[0], H[1] + 48]} text="H" o={E(1, 0.65, 8)} />
        <RightMark at={H} toward={A} along={V} o={E(1, 0.8, 8)} />
        {/* L2 angle */}
        <AngleArc v={V} r={64} a0={120} a1={180} color={C.amber} p={E(2, 0.45, 14)} w={9} />
        <Lbl p={[V[0] - 100, V[1] - 62]} text="60°" color={C.amber} size={46} o={E(2, 0.55, 10)} />
        {/* L3 VH = 3 */}
        <Lbl p={[(H[0] + V[0]) / 2, V[1] + 48]} text="3" color={C.amber} size={50} o={E(3, 0.7, 10)} />
        <Lbl p={[A[0] - 56, (A[1] + H[1]) / 2]} text="√27" color={ORANGE} size={46} o={E(4, 0.7, 10)} />
        {/* L5 big triangle */}
        <Pl pts={[A, H, M]} color={C.ink} w={9} p={E(5, 0.1, 30)} />
        <Pl pts={[[H[0], V[1] + 86], [H[0], V[1] + 100], [M[0], V[1] + 100], [M[0], V[1] + 86]]} color={C.ink} w={6} p={E(5, 0.5, 16)} />
        <Lbl p={[V[0], V[1] + 48]} text="V" color={C.muted} size={40} o={0.8} />
        <Lbl p={[M[0] + 6, M[1] + 48]} text="M" color={BLUE} />
        <Lbl p={[A[0] - 48, A[1] - 10]} text="A" color={C.amber} />
        <Dot p={A} color={C.amber} r={13} />
        <Dot p={M} color={BLUE} r={13} />
        <Dot p={V} color={C.ink} r={10} />
        <Lbl p={[(A[0] + V[0]) / 2 - 52, (A[1] + V[1]) / 2 - 10]} text="6" color={PURPLE} size={50} o={E(2, 0.7, 10)} />
      </Stage>
      <Eq y={150} x={1060} start={at(scene, 2, 0.35)} size={46} tex={'180^\\circ - 120^\\circ = 60^\\circ'} />
      <Eq y={235} x={1060} start={at(scene, 3, 0.55)} size={46} tex={'VH = \\dfrac{6}{2} = 3'} />
      <Eq y={365} x={1060} start={at(scene, 4, 0.25)} size={44} tex={'AH^2 = 6^2 - 3^2 = 36 - 9 = 27'} />
      <div style={{ position: 'absolute', left: 520 - 200, top: 775, width: 400, textAlign: 'center', ...fadeUp(f, at(scene, 5, 0.55)) }}>
        <Tex tex={'3 + 3 = 6'} size={50} />
      </div>
      <Eq y={455} x={1060} start={at(scene, 6, 0.3)} tex={'\\text{path}^2 = 6^2 + 27 = 36 + 27 = 63'} size={42} />
      <Eq y={545} x={1060} start={at(scene, 7, 0.1)} size={46} tex={'\\sqrt{63} = \\sqrt{9 \\cdot 7}'} />
      <Eq y={545} x={1060} start={at(scene, 7, 0.55)} size={46} tex={'\\phantom{\\sqrt{63} = \\sqrt{9 \\cdot 7}} = 3\\sqrt7'} />
      <Badge x={1060} y={670} start={at(scene, 7, 0.97)} tex={'3\\sqrt7'} letter="C" size={80} />
    </>
  );
};

const SolBack: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CN6;
  const F = F6B;
  const roll = ease(f, at(scene, 1, 0.02), 24);
  const walk = ease(f, at(scene, 1, 0.3), 150);
  const idx = Math.min(PATH6.length - 1, walk * (PATH6.length - 1));
  const i0 = Math.floor(idx);
  const i1 = Math.min(PATH6.length - 1, i0 + 1);
  const ap = lerp(PATH6[i0].p, PATH6[i1].p, idx - i0);
  const rot = (Math.atan2(PATH6[i1].p[1] - PATH6[i0].p[1], PATH6[i1].p[0] - PATH6[i0].p[0]) * 180) / Math.PI;
  const m = Mp(c);
  const a = Ap(c);
  const V = fp(F, 0, 0);
  const sA = fp(F, A6[0], A6[1]);
  const sM = fp(F, 3, 0);
  const chk = pop(f, at(scene, 0, 0.7));
  return (
    <>
      <Stage>
        <g opacity={1 - roll}>
          <Slice F={F} />
          <Pl pts={[sA, sM]} color={PURPLE} w={11} />
          <Dot p={sA} color={C.amber} r={13} />
          <Dot p={sM} color={BLUE} r={13} />
          <Dot p={V} color={C.ink} r={9} />
        </g>
        <g opacity={roll}>
          <Cone3 c={c} />
          <Line3 y={m[1]} o={ease(f, at(scene, 1, 0.5), 16)} />
          <Path3 pts={PATH6} prog={walk} />
          <Dot p={a} color={C.amber} r={13} />
          <Dot p={m} color={BLUE} r={13} />
          <Lbl p={[a[0] - 44, a[1] - 20]} text="A" color={C.amber} />
          <Lbl p={[m[0] - 44, m[1] + 4]} text="M" color={BLUE} />
          <Ant p={ap} s={0.7} rot={rot} o={ease(f, at(scene, 1, 0.2), 8)} />
        </g>
        <MiniCard x={900} y={110} mode="tip" title="over the tip" o={ease(f, at(scene, 0, 0.0), 14) * (1 - ease(f, at(scene, 1, 0), 10))} />
        <MiniCard x={1410} y={110} mode="loop" title="around the side" o={ease(f, at(scene, 0, 0.35), 14) * (1 - ease(f, at(scene, 1, 0), 10))} check={chk} />
        <g transform="translate(1410 110)" opacity={ease(f, at(scene, 0, 0.75), 8) * (1 - ease(f, at(scene, 1, 0), 10))}>
          <circle cx={410} cy={40} r={30} fill={C.green} />
          <path d="M 395 42 L 406 54 L 426 28" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 580, width: 450, textAlign: 'center', ...fadeUp(f, at(scene, 0, 0.3)) }}>
        <span style={{ whiteSpace: 'nowrap' }}><Tex tex={'6 + 3 = 9 = \\sqrt{81}'} size={44} color={RED} /></span>
      </div>
      <div style={{ position: 'absolute', left: 1410, top: 580, width: 450, textAlign: 'center', ...fadeUp(f, at(scene, 0, 0.6)) }}>
        <Tex tex={'\\sqrt{63}'} size={64} color={C.green} />
      </div>
      <Text x={1380} y={730} w={900} size={44} weight={900} align="center" color={PURPLE} style={fadeUp(f, at(scene, 1, 0.5))}>
        Higher than M, then back down
      </Text>
    </>
  );
};
const Line3: React.FC<{ y: number; o: number }> = ({ y, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <line x1={60} y1={y} x2={780} y2={y} stroke={GREY} strokeWidth={5} strokeDasharray="12 9" />
      <Lbl p={[180, y - 36]} text="level with M" color="#6b7280" size={38} />
    </g>
  );

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = F6;
  const V = fp(F, 0, 0);
  const A = fp(F, A6[0], A6[1]);
  const M = fp(F, 3, 0);
  const U = fp(F, 0, 6);
  const E = (i: number, t = 0.1, d = 12) => ease(f, at(scene, i, t), d);
  // L3: the length-6 side swings from 90 to 120 degrees about V
  const sw = E(3, 0.3, 70);
  const phi = 90 + 30 * sw;
  const T = fpol(F, 6, phi);
  const l2 = E(2, 0.1, 10) * (1 - E(3, 0.2, 10));
  const outRows = at(scene, 5, 0);
  const sq = ['(3\\sqrt3)^2', '(3\\sqrt5)^2', '(3\\sqrt7)^2', '9^2', '(6\\sqrt3)^2'];
  const sqv = [27, 45, 63, 81, 108];
  const nx = (v: number) => 1120 + (v - 20) * 7;
  const faded = (i: number) => (i === 2 ? 1 : 1 - 0.8 * E(6, 0.1, 14) * (sqv[i] === 45 || sqv[i] === 81 ? 0.5 : 1));
  return (
    <>
      <Stage>
        <Slice F={F} o={0.8} />
        <Pl pts={[V, A, M]} color={PURPLE} w={0} fill="rgba(123,97,255,0.12)" o={E(0, 0.1)} />
        <Pl pts={[A, M]} color={PURPLE} w={12} />
        <Pl pts={[A, V, M]} color={RED} w={9} p={E(1, 0.15, 30)} o={0.9} />
        {/* L2: 6, 3 and a right angle */}
        <g opacity={l2}>
          <Pl pts={[V, U]} color={ORANGE} w={9} />
          <Pl pts={[U, M]} color={ORANGE} w={8} dash="12 9" />
          <RightMark at={V} toward={U} along={M} o={1} s={30} />
        </g>
        {/* L3: the hinge */}
        <g opacity={E(3, 0.25, 8) * (1 - E(4, 0, 10))}>
          <Pl pts={[V, T]} color={ORANGE} w={10} />
          <Pl pts={[T, M]} color={ORANGE} w={8} dash="12 9" />
          <Dot p={T} color={ORANGE} r={12} />
        </g>
        <Lbl p={side6(F)} text="6" color={PURPLE} size={52} />
        <Lbl p={[V[0] + 150, V[1] - 44]} text="3" color={PURPLE} size={52} />
        <Lbl p={fpol(F, 1.25, 60)} text="120°" color={PURPLE} size={46} o={1 - 0.7 * E(2, 0.1, 10)} />
        <Dot p={A} color={C.amber} r={13} />
        <Dot p={M} color={BLUE} r={13} />
        <Dot p={V} color={C.ink} r={9} />
        <Lbl p={[A[0] - 44, A[1] - 6]} text="A" color={C.amber} />
        <Lbl p={[M[0], M[1] - 46]} text="M" color={BLUE} />
        <Lbl p={[V[0], V[1] + 52]} text="V" />
        {/* L4 number line */}
        <g opacity={E(4, 0.35, 14)}>
          <line x1={nx(20)} y1={590} x2={nx(120)} y2={590} stroke={C.ink} strokeWidth={5} />
          <line x1={nx(45)} y1={590} x2={nx(81)} y2={590} stroke={PURPLE} strokeWidth={14} strokeLinecap="round" />
          <circle cx={nx(45)} cy={590} r={13} fill="#fff" stroke={PURPLE} strokeWidth={6} />
          <circle cx={nx(81)} cy={590} r={13} fill="#fff" stroke={PURPLE} strokeWidth={6} />
          <Lbl p={[nx(45), 640]} text="45" color={PURPLE} size={46} />
          <Lbl p={[nx(81), 640]} text="81" color={PURPLE} size={46} />
        </g>
        {sqv.map((v, i) => (
          <g key={v} opacity={E(6, 0.0, 10) * faded(i)}>
            <line x1={nx(v)} y1={570} x2={nx(v)} y2={610} stroke={i === 2 ? C.green : GREY} strokeWidth={i === 2 ? 8 : 4} />
            {i === 2 && <Lbl p={[nx(v), 545]} text="63" color={C.green} size={50} />}
          </g>
        ))}
      </Stage>
      <Eq y={150} start={at(scene, 1, 0.5)} tex={'\\text{path} < 6 + 3 = 9'} size={50} out={outRows} />
      <Eq y={225} start={at(scene, 2, 0.4)} tex={'6^2 + 3^2 = 36 + 9 = 45'} size={50} out={outRows} />
      <Eq y={300} start={at(scene, 3, 0.7)} tex={'\\text{path}^2 > 45'} size={50} out={outRows} />
      <Eq y={375} start={at(scene, 4, 0.1)} tex={'9^2 = 81'} size={50} out={outRows} />
      <Eq y={445} start={at(scene, 4, 0.5)} tex={'45 < \\text{path}^2 < 81'} size={50} color={PURPLE} />
      {/* L5 choices and their squares */}
      <div style={{ position: 'absolute', left: 880, top: 120, display: 'flex', gap: 14, opacity: E(5, 0.05, 10) }}>
        {['3\\sqrt3', '3\\sqrt5', '3\\sqrt7', '9', '6\\sqrt3'].map((t, i) => (
          <div key={i} style={{ width: 176, textAlign: 'center', background: C.card, borderRadius: 18, padding: '8px 0', fontSize: 40, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: i === 2 ? 1 : faded(i), border: i === 2 ? `5px solid ${E(6, 0.4, 10) > 0.5 ? C.green : 'transparent'}` : '5px solid transparent' }}>
            <span style={{ color: C.muted, fontSize: 30, marginRight: 8 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={40} />
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 880, top: 235, display: 'flex', gap: 14 }}>
        {sq.map((t, i) => (
          <div key={i} style={{ width: 176, textAlign: 'center', whiteSpace: 'nowrap', opacity: E(5, 0.15 + i * 0.1, 10) * faded(i) }}>
            <div><Tex tex={t} size={40} /></div>
            <div><Tex tex={`= ${sqv[i]}`} size={52} color={i === 2 && E(6, 0.1, 1) > 0.5 ? C.green : C.ink} /></div>
          </div>
        ))}
      </div>
      <div style={{ position: 'absolute', left: 1060, top: 690, width: 820, background: C.card, borderRadius: 28, padding: '10px 30px', fontSize: 40, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, 7, 0.1)) }}>
        <div style={{ color: PURPLE }}>Choices? Squeeze.</div>
        <div style={{ color: C.green }}>No choices? Build the right triangle.</div>
      </div>
    </>
  );
};

const TrapCard: React.FC<{ y: number; start: number; out?: number; letter: string; tex: string; note: string }> = ({ y, start, out, letter, tex, note }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - 0.55 * ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: 900, top: y, width: 940, height: 160, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${RED}`, padding: '14px 28px', display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{letter}</div>
      <div style={{ whiteSpace: 'nowrap' }}>
        <div><Tex tex={tex} size={52} /></div>
        <div style={{ fontSize: 36, fontWeight: 700, color: C.muted }}>{note}</div>
      </div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = F6T;
  const V = fp(F, 0, 0);
  const A = fp(F, A6[0], A6[1]);
  const M = fp(F, 3, 0);
  const H = fp(F, -3, 0);
  const A2 = fp(F, 6, 0);
  const E = (i: number, t = 0.1, d = 12) => ease(f, at(scene, i, t), d);
  const only = (i: number) => E(i, 0.0, 10) * (1 - E(i + 1, 0.0, 10));
  return (
    <>
      <Stage>
        <Slice F={F} o={0.9} />
        <Pl pts={[A, M]} color={PURPLE} w={11} o={0.55 + 0.45 * (1 - E(0, 0, 1))} />
        {/* L0: bent path over the tip */}
        <g opacity={only(0)}>
          <Pl pts={[A, V, M]} color={RED} w={11} p={E(0, 0.3, 30)} />
        </g>
        {/* L1: no right angle at V */}
        <g opacity={only(1)}>
          <RightMark at={V} toward={fp(F, 0, 1)} along={fp(F, 1, 0)} o={1} s={34} color={C.ink} />
          <Cross p={[V[0] + 22, V[1] - 22]} o={E(1, 0.6, 8)} s={44} />
          <AngleArc v={V} r={92} a0={0} a1={120} color={PURPLE} p={E(1, 0.2, 14)} />
          <Lbl p={fpol(F, 1.85, 75)} text="120°" color={PURPLE} size={46} />
        </g>
        {/* L2: the 60 degree angle next to the slice */}
        <g opacity={only(2)}>
          <Pl pts={[V, A, H]} color={C.amber} w={0} fill="rgba(245,159,10,0.18)" />
          <Pl pts={[A, H]} color={C.amber} w={9} />
          <Pl pts={[V, H]} color={C.amber} w={7} dash="12 9" />
          <AngleArc v={V} r={64} a0={120} a1={180} color={C.amber} w={11} />
          <Lbl p={[V[0] - 96, V[1] - 62]} text="60°" color={C.amber} size={46} />
          <Lbl p={[H[0] - 20, (A[1] + H[1]) / 2 + 20]} text="√27" color={C.amber} size={44} o={E(2, 0.5, 10)} />
          <Dot p={H} color={C.amber} r={11} />
        </g>
        {/* L3: all the way back to A */}
        <g opacity={only(3)}>
          <Pl pts={[A, A2]} color={RED} w={11} p={E(3, 0.2, 30)} />
          <Rng p={M} color={BLUE} o={pulse(f, at(scene, 3, 0.6), at(scene, 3, 0.95))} r={38} />
          <Lbl p={[M[0], M[1] - 62]} text="stop here" color={BLUE} size={40} o={E(3, 0.6, 10)} />
        </g>
        <Dot p={A} color={C.amber} r={13} />
        <Dot p={M} color={BLUE} r={13} />
        <Dot p={V} color={C.ink} r={9} />
        <Dot p={A2} color={C.amber} r={13} o={0.5} />
        <Lbl p={[A[0] - 44, A[1] - 6]} text="A" color={C.amber} />
        <Lbl p={[M[0], M[1] + 46]} text="M" color={BLUE} />
        <Lbl p={[V[0], V[1] + 46]} text="V" />
        <Lbl p={[A2[0], A2[1] + 46]} text="A" color={C.amber} o={0.5} />
      </Stage>
      <TrapCard y={100} start={at(scene, 0, 0.05)} out={at(scene, 1, 0)} letter="D" tex={'6 + 3 = 9'} note="up to the tip, then down" />
      <TrapCard y={280} start={at(scene, 1, 0.05)} out={at(scene, 2, 0)} letter="B" tex={'\\sqrt{36 + 9} = \\sqrt{45} = 3\\sqrt5'} note="but 120° is not a right angle" />
      <TrapCard y={460} start={at(scene, 2, 0.05)} out={at(scene, 3, 0)} letter="A" tex={'\\sqrt{27} = 3\\sqrt3'} note="that is the 60° next to the slice" />
      <TrapCard y={640} start={at(scene, 3, 0.05)} letter="E" tex={'\\sqrt{108} = 6\\sqrt3'} note="all the way back to A" />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = CN8;
  const v = Vp(c);
  const a = Ap(c);
  const m = Mp(c);
  const E = (i: number, t = 0.1, d = 10) => ease(f, at(scene, i, t), d);
  const tg = 1 + 0.3 * pulse(f, at(scene, 0, 0.1), at(scene, 0, 0.5));
  return (
    <>
      <Stage>
        <Cone3 c={c} />
        <ConeTags c={c} slant="8" s6={tg} s2={tg} />
        <Dot p={v} color={C.ink} r={10} />
        <Dot p={a} color={C.amber} r={13} o={E(1, 0.1)} />
        <Dot p={m} color={BLUE} r={13} o={E(1, 0.2)} />
        <Lbl p={[v[0] + 44, v[1] - 14]} text="V" />
        <Lbl p={[a[0] - 44, a[1] - 20]} text="A" color={C.amber} o={E(1, 0.1)} />
        <Lbl p={[m[0] - 44, m[1] + 4]} text="M" color={BLUE} o={E(1, 0.2)} />
        <Rng p={a} color={C.amber} o={pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.3))} />
        <Rng p={m} color={BLUE} o={pulse(f, at(scene, 1, 0.3), at(scene, 1, 0.5))} />
        <LoopQ c={c} p={E(1, 0.5, 50)} />
      </Stage>
      <div style={{ position: 'absolute', left: 860, top: 160, width: 960, fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 4) }}>
        A taller cone: slant height <Tex tex="8" size={56} />, base radius <Tex tex="2" size={56} />. The ant goes from <Tex tex="A" size={56} /> once around to <Tex tex="M" size={56} />, the midpoint of <Tex tex="\overline{VA}" size={56} />.
      </div>
      <Chip x={860} y={560} color={PURPLE} start={at(scene, 2, 0.05)} size={52}>shortest path?</Chip>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const F = F8;
  const c = CN8;
  const E = (i: number, t = 0.1, d = 12) => ease(f, at(scene, i, t), d);
  const open = ease(f, at(scene, 1, 0.3), 50);
  const coneO = 1 - ease(f, at(scene, 1, 0.25), 30);
  const V = fp(F, 0, 0);
  const A = fp(F, 0, 8);
  const Ms = fp(F, 0, 4);
  const M = fp(F, 4, 0);
  const A2 = fp(F, 8, 0);
  const ring = pulse(f, at(scene, 0, 0.1), at(scene, 0, 0.7));
  return (
    <>
      <Stage>
        <Cone3 c={c} o={coneO} />
        <g opacity={coneO}>
          <path d={`M ${c.vx - rxOf(c)} ${cyOf(c)} A ${rxOf(c)} ${ryOf(c)} 0 0 0 ${c.vx + rxOf(c)} ${cyOf(c)}`} fill="none" stroke={ORANGE} strokeWidth={11} opacity={ring} />
          <Dot p={Ap(c)} color={C.amber} r={13} />
          <Dot p={Mp(c)} color={BLUE} r={13} />
        </g>
        <Slice F={F} open={open} />
        <AngleArc v={V} r={70} a0={0} a1={90} color={PURPLE} p={E(1, 0.55, 14)} />
        <RightMark at={V} toward={A} along={M} o={E(1, 0.6, 8)} s={34} />
        <Pl pts={[A, M]} color={PURPLE} w={13} p={E(3, 0.1, 40)} />
        <Pl pts={[V, A]} color={BLUE} w={6} dash="12 9" o={E(2, 0.1) * 0.8} />
        <Pl pts={[V, M]} color={BLUE} w={6} dash="12 9" o={E(2, 0.4) * 0.8} />
        <Lbl p={[V[0] - 42, fp(F, 0, 6)[1]]} text="8" color={BLUE} size={56} o={E(2, 0.1)} />
        <Lbl p={[(V[0] + M[0]) / 2, V[1] + 50]} text="4" color={BLUE} size={56} o={E(2, 0.45)} />
        <g opacity={E(1, 0.8, 10)}>
          <Dot p={A} color={C.amber} r={13} />
          <Dot p={M} color={BLUE} r={13} />
          <Dot p={Ms} color={BLUE} r={13} o={0.4} />
          <Dot p={A2} color={C.amber} r={13} o={0.4} />
          <Lbl p={[A[0] - 44, A[1] - 6]} text="A" color={C.amber} />
          <Lbl p={[Ms[0] - 44, Ms[1]]} text="M" color={BLUE} o={0.4} />
          <Lbl p={[M[0], M[1] - 46]} text="M" color={BLUE} />
          <Lbl p={[A2[0], A2[1] - 46]} text="A" color={C.amber} o={0.4} />
          <Lbl p={[V[0] - 4, V[1] + 52]} text="V" />
        </g>
      </Stage>
      <Eq y={130} size={48} start={at(scene, 0, 0.1)} tex={'2\\pi \\cdot 2 = 4\\pi'} />
      <Eq y={205} size={48} start={at(scene, 0, 0.5)} tex={'2\\pi \\cdot 8 = 16\\pi'} />
      <Eq y={285} size={48} start={at(scene, 1, 0.1)} tex={'\\dfrac{4\\pi}{16\\pi} = \\dfrac14'} />
      <Eq y={415} size={48} start={at(scene, 1, 0.45)} tex={'\\dfrac14 \\cdot 360^\\circ = 90^\\circ'} />
      <Eq y={560} size={48} start={at(scene, 3, 0.4)} tex={'8^2 + 4^2 = 64 + 16 = 80'} />
      <Eq y={640} size={48} start={at(scene, 4, 0.1)} tex={'\\sqrt{80} = \\sqrt{16 \\cdot 5}'} />
      <Eq y={640} size={48} start={at(scene, 4, 0.75)} tex={'\\phantom{\\sqrt{80} = \\sqrt{16 \\cdot 5}} = 4\\sqrt5'} />
      <Badge x={1120} y={715} start={at(scene, 4, 1)} tex={'4\\sqrt5'} letter="" size={64} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const card = (x: number, i: number, t: number): React.CSSProperties => ({ position: 'absolute', left: x, top: 150, width: 520, height: 470, background: C.card, borderRadius: 32, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, at(scene, i, t)) });
  const cs: Cn = { vx: 330, vy: 175, k: 62, h: 4 * Math.SQRT2, L: 6, sec: 120 };
  const csB: Cn = { ...cs, vx: 930 };
  const Fs: Fl = { ox: 1460, oy: 530, u: 50, L: 6, sec: 120 };
  const sA = fp(Fs, A6[0], A6[1]);
  const sM = fp(Fs, 3, 0);
  return (
    <>
      <div style={card(70, 0, 0.0)} />
      <div style={card(670, 0, 0.3)} />
      <div style={card(1270, 0, 0.6)} />
      <Stage>
        <FadeSvg from={at(scene, 0, 0.05)}>
          <Cone3 c={cs} />
        </FadeSvg>
        <FadeSvg from={at(scene, 0, 0.35)}>
          <Cone3 c={csB} />
          <Pl pts={[Vp(csB), Ap(csB)]} color={RED} w={10} dash="12 9" />
        </FadeSvg>
        <FadeSvg from={at(scene, 0, 0.65)}>
          <Slice F={Fs} />
        </FadeSvg>
        <g opacity={E(1, 0.1)}>
          <Pl pts={[sA, sM]} color={PURPLE} w={10} p={E(1, 0.15, 30)} />
          <Dot p={sA} color={C.amber} r={11} />
          <Dot p={sM} color={BLUE} r={11} />
        </g>
        {[0, 1].map((i) => (
          <text key={i} x={i === 0 ? 630 : 1230} y={380} fill={C.muted} fontFamily={NUNITO} fontWeight={900} fontSize={80} textAnchor="middle" opacity={E(0, 0.4 + i * 0.3)}>
            →
          </text>
        ))}
      </Stage>
      <Text x={330} y={565} w={520} size={40} weight={900} align="center" style={fadeUp(f, at(scene, 0, 0.1))}>cone</Text>
      <Text x={930} y={565} w={520} size={40} weight={900} align="center" style={fadeUp(f, at(scene, 0, 0.4))}>cut</Text>
      <Text x={1530} y={565} w={520} size={40} weight={900} align="center" style={fadeUp(f, at(scene, 0, 0.7))}>roll flat</Text>
      <div style={{ position: 'absolute', left: 120, top: 665, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.6)) }}>
        <Tex tex={'\\text{angle} = \\dfrac{\\text{base}}{\\text{full circle}} \\cdot 360^\\circ'} size={56} />
      </div>
      <Chip x={1010} y={690} color={PURPLE} start={at(scene, 1, 0.4)} size={50}>
        <Tex tex={'\\text{angle} < 180^\\circ'} size={50} color="#fff" />
      </Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-unroll': SolUnroll,
  'sol1-line': SolLine,
  'sol1-measure': SolMeasure,
  'sol1-back': SolBack,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cone, the ant on A, the tip route (red) and a "?" loop around the side. No answer.
export const Thumb: React.FC = () => {
  const c = CN6;
  const a = Ap(c);
  const m = Mp(c);
  const cy = cyOf(c);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Over', <span style={{ color: C.red }}>the Tip?</span>]}>
      <svg viewBox="110 60 620 840" style={{ width: '100%', height: '100%' }}>
        <Cone3 c={c} />
        <line x1={c.vx} y1={cy} x2={c.vx + 220} y2={cy} stroke={ORANGE} strokeWidth={8} strokeDasharray="14 10" />
        <Lbl p={[c.vx + 110, cy - 38]} text="2" color={ORANGE} size={72} />
        <Lbl p={[640, 440]} text="6" color={PURPLE} size={80} />
        <path d="M 178 760 L 396 150 Q 430 66 462 150 L 338 448" fill="none" stroke={RED} strokeWidth={16} strokeDasharray="22 14" strokeLinecap="round" />
        <path d="M 338 448 L 328 412 L 366 424 Z" fill={RED} stroke={RED} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 212 790 C 300 900 580 880 636 770 C 620 650 460 560 340 470" fill="none" stroke={PURPLE} strokeWidth={14} strokeDasharray="4 22" strokeLinecap="round" />
        <text x={560} y={640} fill={PURPLE} fontFamily={NUNITO} fontWeight={900} fontSize={150} textAnchor="middle">?</text>
        <Dot p={a} color={C.amber} r={20} />
        <Dot p={m} color={BLUE} r={20} />
        <Ant p={[a[0] + 6, a[1] - 40]} s={1.2} rot={-10} />
        <Lbl p={[a[0] - 52, a[1] - 24]} text="A" color={C.amber} size={72} />
        <Lbl p={[m[0] + 62, m[1] + 12]} text="M" color={BLUE} size={72} />
      </svg>
    </ThumbFrame>
  );
};
