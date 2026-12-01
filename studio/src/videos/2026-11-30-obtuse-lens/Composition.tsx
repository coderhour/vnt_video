import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-obtuse-lens';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const S3 = Math.sqrt(3);
const H = 4 * S3; // main rectangle height (units)
const H2 = 4 * Math.SQRT2; // variant height
const GREEN = C.primary;
const VIO = C.violet;
const GOLD = '#f2a900';
const RED = C.red;

type Map = (p: Pt) => Pt;
const mk = (ox: number, oy: number, k: number): Map => (p) => [ox + k * p[0], oy - k * p[1]];
const sub = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const A0: Pt = [0, 0];
const B0: Pt = [8, 0];
const corners = (h: number): Pt[] => [A0, B0, [8, h], [0, h]];

// ---------- SVG helpers ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 7, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = C.ink, r = 9, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />;

const nrm = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const d1 = nrm(t, toward);
  const d2 = nrm(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

/** Filled angle sector at p between the directions to a and b. */
const Wedge: React.FC<{ p: Pt; a: Pt; b: Pt; r: number; color: string; o?: number; fillO?: number }> = ({ p, a, b, r, color, o = 1, fillO = 0.4 }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(a[1] - p[1], a[0] - p[0]);
  const a2 = Math.atan2(b[1] - p[1], b[0] - p[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d <= -Math.PI) d += 2 * Math.PI;
  const p1: Pt = [p[0] + r * Math.cos(a1), p[1] + r * Math.sin(a1)];
  const p2: Pt = [p[0] + r * Math.cos(a2), p[1] + r * Math.sin(a2)];
  return <path d={`M ${p[0]} ${p[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`} fill={color} fillOpacity={fillO} stroke={color} strokeWidth={4} opacity={o} />;
};

/** Unit vector pointing into the angle (between directions to a and b). */
const bis = (p: Pt, a: Pt, b: Pt): Pt => {
  const u = nrm(p, a);
  const v = nrm(p, b);
  const s: Pt = [u[0] + v[0], u[1] + v[1]];
  const l = Math.hypot(s[0], s[1]);
  return [s[0] / l, s[1] / l];
};

/** Rectangle ABCD with corner letters and optional side labels. */
const Rect: React.FC<{ m: Map; h: number; draw?: number; letters?: number; sides?: number; hLabel?: string }> = ({ m, h, draw = 1, letters = 1, sides = 0, hLabel = '4√3' }) => {
  const [A, B, Cc, D] = corners(h).map(m) as Pt[];
  return (
    <>
      <Poly pts={[A, B, Cc, D]} color={C.ink} width={6} fill={C.card} fillOpacity={1} progress={draw} />
      <Lbl p={[A[0] - 34, A[1] + 30]} text="A" o={letters} />
      <Lbl p={[B[0] + 34, B[1] + 30]} text="B" o={letters} />
      <Lbl p={[Cc[0] + 34, Cc[1] - 30]} text="C" o={letters} />
      <Lbl p={[D[0] - 34, D[1] - 30]} text="D" o={letters} />
      <Lbl p={[(A[0] + B[0]) / 2, A[1] + 50]} text="8" color={GREEN} o={sides} />
      <Lbl p={[B[0] + 82, (B[1] + Cc[1]) / 2]} text={hLabel} color={VIO} o={sides} />
    </>
  );
};

/** P with its four segments and two angle wedges. */
const Cluster: React.FC<{ m: Map; h: number; P: Pt; r1: number; r2: number; q?: number; o?: number }> = ({ m, h, P, r1, r2, q = 1, o = 1 }) => {
  const [A, B, Cc, D] = corners(h).map(m) as Pt[];
  const p = m(P);
  const b1 = bis(p, A, B);
  const b2 = bis(p, Cc, D);
  return (
    <g opacity={o}>
      <Wedge p={p} a={A} b={B} r={r1} color={GREEN} />
      <Wedge p={p} a={Cc} b={D} r={r2} color={VIO} />
      <Seg a={p} b={A} color={GREEN} w={5} />
      <Seg a={p} b={B} color={GREEN} w={5} />
      <Seg a={p} b={Cc} color={VIO} w={5} />
      <Seg a={p} b={D} color={VIO} w={5} />
      <Lbl p={[p[0] + b1[0] * r1 * 0.62, p[1] + b1[1] * r1 * 0.62]} text="?" size={Math.max(30, r1 * 0.6)} o={q} />
      <Lbl p={[p[0] + b2[0] * r2 * 0.62, p[1] + b2[1] * r2 * 0.62]} text="?" size={Math.max(30, r2 * 0.6)} o={q} />
      <Dot p={p} r={10} />
    </g>
  );
};

const arcPath = (a: Pt, b: Pt, R: number, sweep: 0 | 1) => `A ${R} ${R} 0 0 ${sweep} ${b[0]} ${b[1]}`;
/** Closed piece: chord/radii outline `pts` joined by one arc from the last point back to the first. */
const piece = (pts: Pt[], R: number, sweep: 0 | 1) => `M ${pts.map((q) => q.join(' ')).join(' L ')} ${arcPath(pts[pts.length - 1], pts[0], R, sweep)} Z`;

/** The two circles (radius 4 units) with fills and the lens. `full` draws whole circles (zoom views, clipped by the caller). */
const Circles: React.FC<{ m: Map; h: number; id: string; full?: boolean; d1?: number; d2?: number; f1?: number; f2?: number; lens?: number; w?: number }> = ({
  m, h, id, full = false, d1 = 0, d2 = 0, f1 = 0, f2 = 0, lens = 0, w = 7,
}) => {
  const k = m([1, 0])[0] - m([0, 0])[0];
  const R = 4 * k;
  const M1 = m([4, 0]);
  const M2 = m([4, h]);
  const [A, B, Cc, D] = corners(h).map(m) as Pt[];
  const rectD = `M ${A[0]} ${A[1]} L ${B[0]} ${B[1]} L ${Cc[0]} ${Cc[1]} L ${D[0]} ${D[1]} Z`;
  return (
    <>
      <defs>
        <clipPath id={`${id}-c1`}><circle cx={M1[0]} cy={M1[1]} r={R} /></clipPath>
        <clipPath id={`${id}-rect`}><path d={rectD} /></clipPath>
      </defs>
      <g clipPath={full ? undefined : `url(#${id}-rect)`}>
        {f1 > 0 && <circle cx={M1[0]} cy={M1[1]} r={R} fill={GREEN} fillOpacity={0.14 * f1} />}
        {f2 > 0 && <circle cx={M2[0]} cy={M2[1]} r={R} fill={VIO} fillOpacity={0.14 * f2} />}
        {lens > 0 && (
          <g clipPath={`url(#${id}-c1)`}>
            <circle cx={M2[0]} cy={M2[1]} r={R} fill={GOLD} fillOpacity={0.8 * lens} />
          </g>
        )}
      </g>
      {d1 > 0 && (full ? <circle cx={M1[0]} cy={M1[1]} r={R} fill="none" stroke={GREEN} strokeWidth={w} opacity={d1} /> : <path d={`M ${A[0]} ${A[1]} ${arcPath(A, B, R, 1)}`} fill="none" stroke={GREEN} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d1} />)}
      {d2 > 0 && (full ? <circle cx={M2[0]} cy={M2[1]} r={R} fill="none" stroke={VIO} strokeWidth={w} opacity={d2} /> : <path d={`M ${D[0]} ${D[1]} ${arcPath(D, Cc, R, 0)}`} fill="none" stroke={VIO} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - d2} />)}
    </>
  );
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o: number }> = ({ a, b, color, o }) => {
  if (o <= 0) return null;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hd = (s: number) => [b[0] - 24 * Math.cos(ang + s), b[1] - 24 * Math.sin(ang + s)].join(' ');
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <path d={`M ${hd(0.5)} L ${b[0]} ${b[1]} L ${hd(-0.5)}`} />
    </g>
  );
};

// ---------- HTML helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 920, size = 56, color = C.ink, out }) => {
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

const Fade: React.FC<{ start: number; out?: number; children: React.ReactNode }> = ({ start, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <div style={{ ...s, opacity: o }}>{children}</div>;
};

const Mk: React.FC<{ x: number; y: number; ok: boolean; start: number }> = ({ x, y, ok, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8);
  if (o <= 0) return null;
  return (
    <svg width={54} height={54} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, opacity: o }}>
      <circle cx={27} cy={27} r={27} fill={ok ? C.green : RED} />
      {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
    </svg>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; fill?: string; fillStart?: number }> = ({ x, y, w, h, start, fill, fillStart = 0 }) => {
  const f = useCurrentFrame();
  const filled = fill !== undefined && f >= fillStart;
  const o = ease(f, start, 10);
  const p = fill ? ease(f, fillStart, 12) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px ${filled ? 'solid' : 'dashed'} ${filled ? C.green : C.muted}`, borderRadius: 20, opacity: o, display: 'flex', alignItems: 'center', justifyContent: 'center', background: filled ? 'rgba(33,196,93,0.12)' : 'transparent' }}>
      {fill && <div style={{ opacity: p, transform: `scale(${0.9 + 0.1 * p})` }}><Tex tex={fill} size={56} color={C.green} /></div>}
    </div>
  );
};

const CH_TEX = ['\\dfrac{8\\pi}{3}-4\\sqrt3', '\\dfrac{16\\pi}{3}-8\\sqrt3', '\\dfrac{8\\pi}{3}', '\\dfrac{16\\pi}{3}-4\\sqrt3', '\\dfrac{16\\pi}{3}'];

type ChipSpec = { start: number; pulse?: [number, number]; ok?: number; bad?: number };
const Chips: React.FC<{ x: number; y: number; specs: ChipSpec[]; size?: number; wrap?: boolean; w?: number; idx?: number[] }> = ({ x, y, specs, size = 48, wrap = false, w = 1800, idx = [0, 1, 2, 3, 4] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: wrap ? 'wrap' : 'nowrap', gap: 18, width: w }}>
      {idx.map((i) => {
        const s = specs[i] ?? { start: 0 };
        const pl = s.pulse ? sub(f, s.pulse[0], s.pulse[1]) : 0;
        const ok = s.ok === undefined ? 0 : ease(f, s.ok, 8);
        const bad = s.bad === undefined ? 0 : ease(f, s.bad, 8);
        const bg = ok > 0 ? C.green : bad > 0 ? RED : C.card;
        const fg = ok > 0 || bad > 0 ? '#fff' : C.ink;
        return (
          <div key={i} style={{ ...fadeUp(f, s.start, 10), background: bg, color: fg, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', outline: pl > 0 ? `${6 * pl}px solid ${GOLD}` : undefined, transform: `scale(${1 + 0.06 * pl})`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={CH_TEX[i]} size={size} />
            {ok > 0 && <span style={{ marginLeft: 12, fontSize: 48 }}>✓</span>}
            {bad > 0 && <span style={{ marginLeft: 12, fontSize: 48 }}>✗</span>}
          </div>
        );
      })}
    </div>
  );
};

/** Zoom panel (left): white card; content is clipped to it. */
const Panel: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <>
    <defs>
      <clipPath id={`${id}-panel`}><rect x={60} y={120} width={820} height={705} rx={28} /></clipPath>
    </defs>
    <rect x={60} y={120} width={820} height={705} rx={28} fill={C.card} stroke={C.line} strokeWidth={4} />
    <g clipPath={`url(#${id}-panel)`}>{children}</g>
  </>
);

// ---------- scenes ----------

// main figure (k = 81 px per unit); question/ask scenes use a smaller one
const M = mk(150, 755, 81);
const MQ = mk(130, 630, 50);
const P0: Pt = [4, H / 2];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(240, 750, 84);
  const tag = ease(f, at(scene, 0, 0.28), 12);
  const cross = ease(f, at(scene, 0, 0.58), 10);
  return (
    <>
      <Stage>
        <Rect m={m} h={H} draw={ease(f, 0, 14)} />
        <Cluster m={m} h={H} P={P0} r1={92} r2={92} o={ease(f, 4, 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1030, top: 190, display: 'flex', flexDirection: 'column', gap: 26 }}>
        <Pill x={0} y={0} color={GREEN} style={{ position: 'relative', fontSize: 48, ...fadeUp(f, 6) }}>
          <Tex tex="\angle APB" size={48} color="#fff" /> obtuse?
        </Pill>
        <Pill x={0} y={0} color={VIO} style={{ position: 'relative', fontSize: 48, ...fadeUp(f, 14) }}>
          <Tex tex="\angle CPD" size={48} color="#fff" /> obtuse?
        </Pill>
      </div>
      <div style={{ position: 'absolute', left: 1030, top: 470, background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '14px 44px', boxShadow: '0 8px 30px rgba(239,67,67,0.18)', opacity: tag, transform: `translateX(${(1 - tag) * 90}px)` }}>
        <Tex tex="16\pi/3\ ?" size={96} color={RED} />
        <div style={{ position: 'absolute', left: 14, top: '52%', height: 10, width: `${cross * 100 - 8}%`, background: RED, borderRadius: 5, transform: 'rotate(-6deg)' }} />
      </div>
      <Mk x={1470} y={497} ok={false} start={at(scene, 0, 0.62)} />
    </>
  );
};

const QCard: React.FC<{ scene?: Scene; marks?: boolean }> = ({ scene, marks = false }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => (scene && marks ? at(scene, i, x) : 99999);
  return (
    <div style={{ position: 'absolute', left: 700, top: 140, width: 1160, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 46px', fontSize: 46, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Rectangle <Tex tex="ABCD" size={48} /> has <Mark on={t(1, 0.35)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="AB = 8" size={48} /></span></Mark> and <Mark on={t(1, 0.7)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="BC = 4\sqrt3" size={48} /></span></Mark>. Point <Tex tex="P" size={48} /> is{' '}
      <Mark on={t(2, 0.0)}>inside</Mark> the rectangle. What is the <Mark on={t(3, 0.15)}>area of the region</Mark> of all points <Tex tex="P" size={48} /> for which <Tex tex="\angle APB" size={48} /> and <Tex tex="\angle CPD" size={48} /> are{' '}
      <Mark on={t(2, 0.4)}>both obtuse</Mark>?
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const w3 = pulse(f, at(scene, 2, 0.35), at(scene, 2, 0.75));
  const sides = ease(f, at(scene, 1, 0.3), 10);
  const specs: ChipSpec[] = [
    { start: 4, pulse: [L(4), L(4) + 40] },
    { start: 8, pulse: [at(scene, 4, 0.5), at(scene, 4, 0.5) + 50] },
    { start: 12, pulse: [L(5), L(5) + 36] },
    { start: 16, pulse: [at(scene, 5, 0.3), at(scene, 5, 0.3) + 50] },
    { start: 20, pulse: [at(scene, 5, 0.65), at(scene, 5, 0.65) + 50] },
  ];
  return (
    <>
      <Stage>
        <Rect m={MQ} h={H} sides={sides} />
        <Cluster m={MQ} h={H} P={P0} r1={34 + 16 * w3} r2={34 + 16 * w3} q={0} />
      </Stage>
      <QCard scene={scene} marks />
      <Chips x={90} y={704} specs={specs} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const open1 = ease(f, at(scene, 0, 0.1), 40);
  const open2 = ease(f, at(scene, 1, 0.05), 40);
  const wig = ease(f, at(scene, 1, 0.45), 8) * (1 - ease(f, at(scene, 1, 1.0), 20));
  const t = f * 0.22;
  const P: Pt = [4 + 0.28 * Math.sin(t) * wig, H / 2 + 0.28 * Math.cos(t * 1.3) * wig];
  const a = pulse(f, at(scene, 0, 0.3), at(scene, 0, 0.9));
  const b = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.5));
  return (
    <>
      <Stage>
        <Rect m={MQ} h={H} sides={1} />
        <Cluster m={MQ} h={H} P={P} r1={34 + 40 * open1 + 6 * a} r2={34 + 40 * open2 + 6 * b} q={0} />
      </Stage>
      <Eq x={760} y={200} start={at(scene, 0, 0.35)} size={72} tex="\text{obtuse} > 90^\circ" color={GREEN} />
      <Eq x={760} y={340} start={at(scene, 1, 0.35)} size={64} tex="\angle CPD \text{ obtuse too}" color={VIO} />
      <Eq x={760} y={470} start={at(scene, 1, 0.65)} size={64} tex="\text{both at once} \Rightarrow \text{area?}" />
    </>
  );
};

const makePause = (prompt: string, h: number, hl: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Rect m={h === H ? MQ : mk(130, 630, 50)} h={h} sides={1} hLabel={hl} />
        <Cluster m={h === H ? MQ : mk(130, 630, 50)} h={h} P={[4, h / 2]} r1={44} r2={44} q={0} />
      </Stage>
      <Text x={760} y={150} w={1100} size={50} style={fadeUp(f, 6)}>{prompt}</Text>
      <Countdown scene={scene} seconds={5} x={1310} y={600} tick={TICK} />
    </>
  );
};

// P schedule for sol1-circle
const Pin: Pt = [4, 2];
const Pout: Pt = [4, 6];
const Ptop: Pt = [4, 4];
const Pc1: Pt = [7.2, 2.4];
const Pc2: Pt = [0.8, 2.4];

const SolCircle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const [A, B] = [A0, B0].map(M) as Pt[];
  const M1 = M([4, 0]);
  const M2 = M([4, H]);
  const K = 81;
  // current P
  let P: Pt = P0;
  let kind: 'p0' | 'right' | 'wide' | 'narrow' = 'p0';
  let tag = '';
  let tagOff: Pt = [0, -56];
  if (f >= t(0, 0.12)) { P = Ptop; kind = 'right'; tag = '90°'; }
  if (f >= t(1, 0.5)) P = Pc1;
  if (f >= t(1, 0.8)) P = Pc2;
  if (f >= t(3, 0.0)) { P = Pin; kind = 'wide'; tag = '> 90°'; tagOff = [0, -64]; }
  if (f >= t(4, 0.0)) { P = Pout; kind = 'narrow'; tag = '< 90°'; tagOff = [120, 0]; }
  const pOn = f < t(5, 0.0) ? 1 : 1 - ease(f, t(5, 0.0), 10);
  const p = M(P);
  const ghosts: Pt[] = [];
  if (f >= t(1, 0.5)) ghosts.push(Ptop);
  if (f >= t(1, 0.8)) ghosts.push(Pc1);
  const gOn = f >= t(3, 0) ? 0 : 1;
  const circ1 = ease(f, t(1, 0.0) + 4, 40);
  const circ2 = ease(f, t(6, 0.05), 36);
  const f1 = ease(f, t(5, 0.25), 14);
  const f2 = ease(f, t(6, 0.45), 14);
  const lensOn = ease(f, t(9, 0.1), 14);
  const strobe = pulse(f, t(9, 0.1), t(9, 0.4));
  const rad = ease(f, t(7, 0.3), 10);
  const mid = ease(f, t(8, 0.0), 10);
  const wedgeR = kind === 'narrow' ? 40 : kind === 'wide' ? 66 : 56;
  const showSeg = f >= t(0, 0.1) && pOn > 0;
  const Mc1 = M([8, 0]);
  const Mc2 = M([8, H]);
  return (
    <>
      <Stage>
        <Rect m={M} h={H} sides={ease(f, t(7, 0.2), 10)} hLabel="" />
        <Circles m={M} h={H} id="sc" d1={circ1} d2={circ2} f1={f1} f2={f2} lens={lensOn * (0.75 + 0.25 * strobe)} />
        {/* the diameter AB, thick */}
        <Seg a={A} b={B} color={GREEN} w={circ1 > 0 ? 12 : 0} o={circ1} />
        <Seg a={M([0, H])} b={M([8, H])} color={VIO} w={12} o={circ2} />
        {/* P and its angle */}
        <g opacity={pOn}>
          {ghosts.map((g, i) => (
            <g key={i} opacity={gOn * 0.45}>
              <Dot p={M(g)} color={GREEN} r={10} />
            </g>
          ))}
          {kind === 'p0' ? (
            <g opacity={1 - ease(f, t(0, 0.05), 6)}><Cluster m={M} h={H} P={P0} r1={52} r2={52} q={0} /></g>
          ) : (
            showSeg && (
              <>
                <Wedge p={p} a={A} b={B} r={wedgeR} color={GREEN} fillO={kind === 'right' ? 0.15 : 0.4} />
                <Seg a={p} b={A} color={GREEN} w={5} />
                <Seg a={p} b={B} color={GREEN} w={5} />
                {kind === 'right' && <RightMark at={p} toward={A} along={B} o={1} s={24} />}
                <Dot p={p} r={11} />
                <Lbl p={[p[0] + 30, p[1] + 34]} text="P" size={44} />
                <Lbl p={[p[0] + tagOff[0], p[1] + tagOff[1]]} text={tag} color={kind === 'narrow' ? C.muted : GREEN} size={46} />
              </>
            )
          )}
        </g>
        {/* centres, radii, M1M2 */}
        <g opacity={rad}>
          <Seg a={M1} b={Mc1} color={C.ink} w={6} dash="12 9" />
          <Seg a={M2} b={Mc2} color={C.ink} w={6} dash="12 9" />
          <Dot p={M1} r={10} />
          <Dot p={M2} r={10} />
          <Lbl p={[(M1[0] + Mc1[0]) / 2, M1[1] - 38]} text="4" size={50} />
          <Lbl p={[(M2[0] + Mc2[0]) / 2, M2[1] + 38]} text="4" size={50} />
        </g>
        <g opacity={mid}>
          <Seg a={M1} b={M2} color={C.ink} w={7} />
          <Lbl p={[M1[0] + 80, M1[1] - 120]} text="4√3" size={52} color={C.ink} />
        </g>
        {/* callout to the lens */}
        <Arrow a={[930, 235]} b={[(M1[0] + M2[0]) / 2 + 70, (M1[1] + M2[1]) / 2 - 18]} color={GOLD} o={Math.max(ease(f, t(6, 0.55), 10) * (1 - ease(f, t(7, 0), 10)), ease(f, t(9, 0.3), 10))} />
      </Stage>
      <Eq y={150} start={t(0, 0.4)} out={t(5, 0.0)} size={64} color={GREEN} tex="\angle APB = 90^\circ" />
      <Fade start={t(2, 0.1)} out={t(5, 0.0)}>
        <div style={{ position: 'absolute', left: 920, top: 270, whiteSpace: 'nowrap' }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: VIO }}>Thales' theorem</div>
          <Tex tex="\text{angle in a semicircle} = 90^\circ" size={52} />
        </div>
      </Fade>
      <Eq y={150} start={t(5, 0.2)} out={t(6, 0.0)} size={60} tex="\angle APB \text{ obtuse}" color={GREEN} />
      <Eq y={250} start={t(5, 0.45)} out={t(6, 0.0)} size={56} tex="\iff P \text{ inside the circle on } AB" />
      <Eq y={150} start={t(6, 0.1)} out={t(7, 0.0)} size={60} tex="P \text{ inside BOTH circles}" />
      <Fade start={t(6, 0.6)} out={t(7, 0.0)}>
        <div style={{ position: 'absolute', left: 920, top: 270, fontSize: 56, fontWeight: 900, color: GOLD, whiteSpace: 'nowrap' }}>the overlap</div>
      </Fade>
      <Eq y={150} start={t(7, 0.2)} out={t(8, 0.0)} size={64} tex="r = \dfrac{8}{2} = 4" />
      <Eq y={150} start={t(8, 0.3)} size={68} tex="4 + 4 = 8 > 4\sqrt3" />
      <Fade start={t(9, 0.2)}>
        <Pill x={0} y={0} color={GOLD} style={{ position: 'absolute', left: 920, top: 330, fontSize: 56 }}>lens</Pill>
      </Fade>
    </>
  );
};

// ---------- lens zoom (left panel) ----------
const KL = 130;
const SL = H / 2; // chord height (units)
const ZL = (p: Pt): Pt => [450 + KL * (p[0] - 4), 320 - KL * (p[1] - SL)];
const XL = ZL([2, SL]);
const YL = ZL([6, SL]);
const MidL = ZL([4, SL]);
const M1L = ZL([4, 0]);
const M2L = ZL([4, H]);
const RL = 4 * KL;

const SolLens: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const enter = ease(f, 0, 16);
  const chord = ease(f, t(0, 0.35), 18);
  const hgt = ease(f, t(1, 0.2), 14);
  const rad = ease(f, t(2, 0.2), 14);
  const dims = ease(f, t(4, 0.15), 10) * (1 - ease(f, t(7, 0), 10));
  const two = ease(f, t(4, 0.15), 10) * (1 - ease(f, t(4, 0.62), 8));
  const four = ease(f, t(4, 0.66), 10);
  const tri = ease(f, t(5, 0.2), 18);
  const m1x = ease(f, t(5, 0.45), 10);
  const ang = ease(f, t(6, 0.25), 14);
  const halves = ease(f, t(7, 0.15), 14);
  const sector = ease(f, t(8, 0.1), 16) * (1 - ease(f, t(13, 0.0), 10));
  const lowerFade = 1 - ease(f, t(8, 0.0), 10) * 0.85;
  const sl = pulse(f, t(9, 0.5), t(9, 0.95));
  const tr = pulse(f, t(11, 0.2), t(11, 0.7));
  const sg = pulse(f, t(12, 0.2), t(12, 0.8));
  const both = ease(f, t(13, 0.1), 12);
  const lens = ease(f, t(14, 0.05), 14);
  const strobe = pulse(f, t(14, 0.05), t(14, 0.3));
  const Yh = (YL[0] + MidL[0]) / 2;
  const Xh = (XL[0] + MidL[0]) / 2;
  const dimY = 205;
  const sectorD = `M ${M1L[0]} ${M1L[1]} L ${XL[0]} ${XL[1]} A ${RL} ${RL} 0 0 1 ${YL[0]} ${YL[1]} Z`;
  const upperD = piece([XL, YL], RL, 0);
  const lowerD = piece([XL, YL], RL, 1);
  return (
    <>
      <Stage>
        <g opacity={enter}>
          <Panel id="sl">
            <Circles m={ZL} h={H} id="zl" full d1={1} d2={1} f1={0.7} f2={0.7} lens={Math.max(0.35 * (1 - halves) * (1 - both), lens)} w={7} />
            {/* lens halves */}
            <path d={upperD} fill={GREEN} fillOpacity={(0.45 * halves + 0.4 * sg + 0.4 * both) * (1 - lens)} />
            <path d={lowerD} fill={VIO} fillOpacity={(0.45 * halves * lowerFade + 0.4 * both) * (1 - lens)} />
            {/* slice M1XY */}
            <path d={sectorD} fill={GREEN} fillOpacity={0.28 * sector + 0.2 * sl} stroke={GREEN} strokeWidth={6 * sector} />
            {/* equilateral triangle */}
            <Poly pts={[M1L, XL, YL]} color={GREEN} width={8} fill={GREEN} fillOpacity={0.12 + 0.3 * tr} progress={tri} />
            {/* chord */}
            <Seg a={XL} b={YL} color={C.ink} w={7} dash="14 10" p={chord} />
            <Dot p={XL} r={10} o={chord} />
            <Dot p={YL} r={10} o={chord} />
            {/* height */}
            <Seg a={M1L} b={MidL} color={RED} w={8} p={hgt} />
            <Lbl p={[MidL[0] - 74, 470]} text="2√3" size={56} color={RED} o={hgt} />
            <Dot p={M1L} r={11} o={hgt} />
            {/* radius M1 -> Y */}
            <Seg a={M1L} b={YL} color={C.ink} w={7} p={rad} />
            <Lbl p={[(M1L[0] + YL[0]) / 2 + 52, (M1L[1] + YL[1]) / 2 + 24]} text="4" size={56} o={rad} />
            <RightMark at={MidL} toward={M1L} along={YL} o={ease(f, t(2, 0.55), 8)} s={28} />
            {/* dimension line above the lens */}
            <g opacity={dims}>
              <Seg a={[XL[0], XL[1]]} b={[XL[0], dimY]} color={C.muted} w={3} dash="6 8" />
              <Seg a={[YL[0], YL[1]]} b={[YL[0], dimY]} color={C.muted} w={3} dash="6 8" />
              <Seg a={[MidL[0], MidL[1]]} b={[MidL[0], dimY]} color={C.muted} w={3} dash="6 8" />
              <Seg a={[XL[0], dimY]} b={[YL[0], dimY]} color={C.ink} w={6} />
            </g>
            <Lbl p={[Xh, dimY - 34]} text="2" size={54} o={two} />
            <Lbl p={[Yh, dimY - 34]} text="2" size={54} o={two} />
            <Lbl p={[MidL[0], dimY - 34]} text="4" size={58} o={four * dims} />
            {/* triangle sides */}
            <Lbl p={[(M1L[0] + XL[0]) / 2 - 52, (M1L[1] + XL[1]) / 2 + 24]} text="4" size={56} o={m1x} />
            {/* 60 degrees at M1 */}
            {ang > 0 && (
              <g opacity={ang}>
                <path d={`M ${M1L[0] + 100 * Math.sin(Math.PI / 6) * -1} ${M1L[1] - 100 * Math.cos(Math.PI / 6)} A 100 100 0 0 1 ${M1L[0] + 100 * Math.sin(Math.PI / 6)} ${M1L[1] - 100 * Math.cos(Math.PI / 6)}`} fill="none" stroke={C.ink} strokeWidth={6} />
                <Lbl p={[M1L[0], M1L[1] - 142]} text="60°" size={56} />
              </g>
            )}
          </Panel>
        </g>
        {strobe > 0 && <rect x={60} y={120} width={820} height={705} rx={28} fill="none" stroke={GOLD} strokeWidth={10 * strobe} opacity={strobe} />}
      </Stage>
      {/* right panel */}
      <div style={{ position: 'absolute', left: 920, top: 150, display: 'flex', alignItems: 'center', whiteSpace: 'nowrap' }}>
        <Fade start={t(3, 0.12)} out={t(7, 0)}><Tex tex="4^2 - (2\sqrt3)^2" size={58} /></Fade>
        <Fade start={t(3, 0.5)} out={t(7, 0)}><Tex tex="\;=\; 16 - 12" size={58} /></Fade>
        <Fade start={t(3, 0.8)} out={t(7, 0)}><Tex tex="\;=\; 4" size={58} /></Fade>
      </div>
      <Eq y={235} start={t(3, 0.85)} out={t(7, 0)} size={58} tex="(\text{half chord})^2 = 4" />
      <Eq y={335} start={t(4, 0.55)} out={t(7, 0)} size={54} tex="\text{half} = \sqrt4 = 2 \Rightarrow \text{chord} = 4" />
      <Fade start={t(5, 0.5)} out={t(7, 0)}>
        <Pill x={0} y={0} color={GREEN} style={{ position: 'absolute', left: 920, top: 450, fontSize: 56 }}>equilateral!</Pill>
      </Fade>
      <Eq y={600} start={t(6, 0.3)} out={t(7, 0)} size={58} tex="\text{angle at the center} = 60^\circ" />
      <Fade start={t(7, 0.2)} out={t(8, 0.0)}>
        <div style={{ position: 'absolute', left: 920, top: 170, display: 'flex', flexDirection: 'column', gap: 30 }}>
          <Pill x={0} y={0} color={GREEN} style={{ position: 'relative', alignSelf: 'flex-start', fontSize: 52 }}>segment</Pill>
          <Pill x={0} y={0} color={VIO} style={{ position: 'relative', alignSelf: 'flex-start', fontSize: 52 }}>segment</Pill>
        </div>
      </Fade>
      <Eq y={115} start={t(8, 0.15)} out={t(9, 0.25)} size={56} tex="\text{segment} = \text{slice} - \text{triangle}" />
      <Eq y={115} start={t(9, 0.3)} out={t(14, 0)} size={54} tex="\pi \cdot 4^2 = 16\pi" />
      <Eq y={205} start={t(10, 0.3)} out={t(14, 0)} size={54} tex="\dfrac16 \text{ of } 16\pi = \dfrac{16\pi}{6} = \dfrac{8\pi}{3}" color={GREEN} />
      <Eq y={340} start={t(11, 0.5)} out={t(14, 0)} size={56} tex="\sqrt3 \cdot 16 \div 4 = 4\sqrt3" />
      <Eq y={445} start={t(12, 0.3)} out={t(14, 0)} size={56} tex="\text{segment} = \dfrac{8\pi}{3} - 4\sqrt3" />
      <Eq y={590} start={t(13, 0.2)} size={56} tex="2 \times \bigl(\dfrac{8\pi}{3} - 4\sqrt3\bigr) =" />
      <Box x={930} y={725} w={470} h={155} start={t(13, 0.4)} fill={'\\dfrac{16\\pi}{3} - 8\\sqrt3'} fillStart={t(14, 0.2)} />
      <Chips x={920} y={150} wrap w={950} size={48} specs={[0, 1, 2, 3, 4].map((i) => ({ start: t(14, 0.05 + i * 0.02), ok: i === 1 ? t(14, 0.9) : undefined }))} />
      <Sequence from={t(14, 0.95)} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};


// ---------- solution 2 and traps: a smaller zoom (whole rhombus fits) ----------
const K2 = 92;
const Z2 = (p: Pt): Pt => [450 + K2 * (p[0] - 4), 470 - K2 * (p[1] - SL)];
const X2 = Z2([2, SL]);
const Y2 = Z2([6, SL]);
const Mid2 = Z2([4, SL]);
const M1_2 = Z2([4, 0]);
const M2_2 = Z2([4, H]);
const R2 = 4 * K2;
const sector1 = `M ${M1_2[0]} ${M1_2[1]} L ${X2[0]} ${X2[1]} A ${R2} ${R2} 0 0 1 ${Y2[0]} ${Y2[1]} Z`;
const sector2 = `M ${M2_2[0]} ${M2_2[1]} L ${X2[0]} ${X2[1]} A ${R2} ${R2} 0 0 0 ${Y2[0]} ${Y2[1]} Z`;
const upper2 = piece([X2, Y2], R2, 0);
const lower2 = piece([X2, Y2], R2, 1);

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const sl = ease(f, t(0, 0.35), 16);
  const rh = ease(f, t(1, 0.35), 26);
  const dots = [0, 1, 2, 3].map((i) => ease(f, t(1, 0.4 + i * 0.12), 8));
  const lensO = ease(f, t(2, 0.35), 14);
  const tw = ease(f, t(2, 0.6), 12);
  const tri = ease(f, t(4, 0.1), 14);
  const rows = (o: number) => o;
  void rows;
  return (
    <>
      <Stage>
        <g opacity={1 - ease(f, t(6, 0.0), 12)}>
        <Panel id="s2">
          <Circles m={Z2} h={H} id="z2" full d1={0.5} d2={0.5} lens={lensO} w={5} />
          <path d={sector1} fill={GREEN} fillOpacity={0.3 * sl} stroke={GREEN} strokeWidth={5} opacity={sl} />
          <path d={sector2} fill={VIO} fillOpacity={0.3 * sl} stroke={VIO} strokeWidth={5} opacity={sl} />
          <Poly pts={[M1_2, X2, M2_2, Y2]} color={C.ink} width={8} progress={rh} />
          <Seg a={X2} b={Y2} color={C.ink} w={6} dash="12 9" o={tri} />
          <Dot p={M1_2} r={12} o={dots[0]} />
          <Dot p={X2} r={12} o={dots[1]} />
          <Dot p={M2_2} r={12} o={dots[2]} />
          <Dot p={Y2} r={12} o={dots[3]} />
          <Lbl p={[M1_2[0], M1_2[1] - 78]} text="60°" size={50} o={sl} />
          <Lbl p={[M2_2[0], M2_2[1] + 78]} text="60°" size={50} o={sl} />
        </Panel>
        <Arrow a={[920, 470]} b={[650, 490]} color={RED} o={tw * (1 - ease(f, t(5, 0), 10))} />
        </g>
      </Stage>
      <Fade start={t(2, 0.6)} out={t(5, 0)}>
        <div style={{ position: 'absolute', left: 930, top: 420, fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>counted twice</div>
      </Fade>
      <Eq y={150} start={t(3, 0.45)} out={t(6, 0)} size={52} tex="\text{slice} + \text{slice} = \text{rhombus} + \text{lens}" />
      <Eq y={270} start={t(4, 0.55)} out={t(6, 0)} size={60} tex="\text{rhombus} = 2 \times 4\sqrt3 = 8\sqrt3" />
      <Eq y={560} start={t(5, 0.12)} out={t(6, 0)} size={56} tex="\text{lens} = 2 \text{ slices} - \text{rhombus}" />
      <Eq y={680} start={t(5, 0.55)} out={t(6, 0)} size={60} color={C.green} tex="= \dfrac{16\pi}{3} - 8\sqrt3" />
      <Fade start={t(5, 0.7)} out={t(6, 0)}>
        <div style={{ position: 'absolute', left: 1400, top: 690, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap' }}>
          <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <Pill x={0} y={0} color={C.green} style={{ position: 'relative', fontSize: 44 }}>same answer</Pill>
        </div>
      </Fade>
      <Fade start={t(6, 0.2)}>
        <div style={{ position: 'absolute', left: 930, top: 250, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 44px', fontSize: 58, fontWeight: 800, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', border: `6px solid ${GREEN}` }}>
          Overlap? <span style={{ color: GREEN }}>Add</span> them, then <span style={{ color: RED }}>subtract</span> what they share.
        </div>
      </Fade>
    </>
  );
};

const TrapCard: React.FC<{ letter: string; tex: string; start: number; out?: number }> = ({ letter, tex, start, out }) => (
  <Fade start={start} out={out}>
    <div style={{ position: 'absolute', left: 920, top: 160, width: 940, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 30, padding: '24px 36px', boxShadow: '0 8px 30px rgba(239,67,67,0.15)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 22, marginBottom: 12 }}>
        <Pill x={0} y={0} color={RED} style={{ position: 'relative', fontSize: 48 }}>Choice {letter}</Pill>
        <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={RED} /><path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></svg>
      </div>
      <Tex tex={tex} size={60} />
    </div>
  </Fade>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const inL = (a: number, b: number) => ease(f, t(a, 0), 10) * (1 - ease(f, t(b, 0), 10));
  const eBoth = inL(0, 2) + inL(3, 4);
  const cOnly = inL(2, 3);
  const eTri = ease(f, t(1, 0.15), 12) * (1 - ease(f, t(2, 0), 10));
  const dTri = ease(f, t(3, 0.3), 12) * (1 - ease(f, t(4, 0), 10));
  const aUp = ease(f, t(4, 0.0), 12);
  const hatch = pulse(f, t(4, 0.4), t(4, 0.95));
  return (
    <>
      <Stage>
        <Panel id="tr">
          <Circles m={Z2} h={H} id="zt" full d1={0.45} d2={0.45} w={5} />
          <path d={sector1} fill={RED} fillOpacity={0.3 * eBoth} />
          <path d={sector2} fill={RED} fillOpacity={0.3 * eBoth} />
          <path d={sector1} fill={GREEN} fillOpacity={0.38 * cOnly} stroke={GREEN} strokeWidth={5 * cOnly} />
          <Poly pts={[M1_2, X2, M2_2, Y2]} color={C.ink} width={6} progress={eBoth > 0 ? 1 : 0} opacity={Math.min(1, eBoth)} dashed />
          {/* E: the two triangles are not the lens */}
          <Poly pts={[M1_2, X2, Y2]} color={RED} width={7} fill={RED} fillOpacity={0.12} opacity={eTri} progress={eTri} />
          <Poly pts={[M2_2, X2, Y2]} color={RED} width={7} fill={RED} fillOpacity={0.12} opacity={eTri} progress={eTri} />
          <Lbl p={[450, 690]} text="not lens!" color={RED} size={52} o={eTri} />
          <Lbl p={[450, 262]} text="not lens!" color={RED} size={52} o={eTri} />
          {/* D: only the lower triangle is removed */}
          <Poly pts={[M1_2, X2, Y2]} color={RED} width={7} fill={C.card} fillOpacity={0.96} opacity={dTri} progress={dTri} dashed />
          <Lbl p={[450, 690]} text="removed" color={RED} size={52} o={dTri} />
          <Lbl p={[450, 262]} text="still counted" color={RED} size={52} o={dTri} />
          {/* A: only the upper half of the lens */}
          <path d={upper2} fill={RED} fillOpacity={0.5 * aUp} />
          <path d={lower2} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="12 9" opacity={aUp} />
          <Lbl p={[450, 585 + 6 * hatch]} text="missing" color={RED} size={52} o={aUp} />
          <Arrow a={[450, 562]} b={[450, 536]} color={RED} o={aUp} />
        </Panel>
      </Stage>
      <TrapCard letter="E" start={t(0, 0.1)} out={t(2, 0)} tex="\dfrac{8\pi}{3} + \dfrac{8\pi}{3} = \dfrac{16\pi}{3}" />
      <TrapCard letter="C" start={t(2, 0.1)} out={t(3, 0)} tex="\dfrac{8\pi}{3}" />
      <TrapCard letter="D" start={t(3, 0.1)} out={t(4, 0)} tex="\dfrac{16\pi}{3} - 4\sqrt3" />
      <TrapCard letter="A" start={t(4, 0.1)} tex="\dfrac{8\pi}{3} - 4\sqrt3 = \text{one segment}" />
      <Fade start={t(1, 0.1)} out={t(2, 0)}>
        <div style={{ position: 'absolute', left: 930, top: 500, width: 900, fontSize: 52, fontWeight: 800, lineHeight: 1.35 }}>
          two slices cover the whole <span style={{ color: RED }}>rhombus</span>, not just the lens
        </div>
      </Fade>
      <Fade start={t(2, 0.3)} out={t(3, 0)}>
        <div style={{ position: 'absolute', left: 930, top: 500, width: 900, fontSize: 52, fontWeight: 800, lineHeight: 1.35 }}>one slice, no triangle removed</div>
      </Fade>
      <Fade start={t(3, 0.45)} out={t(4, 0)}>
        <div style={{ position: 'absolute', left: 930, top: 500, width: 900, fontSize: 52, fontWeight: 800, lineHeight: 1.35 }}>each slice has its own triangle</div>
      </Fade>
      <Fade start={t(4, 0.45)}>
        <div style={{ position: 'absolute', left: 930, top: 500, width: 900, fontSize: 52, fontWeight: 800, lineHeight: 1.35 }}>only half the lens</div>
      </Fade>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(150, 755, 81);
  return (
    <>
      <Stage>
        <Rect m={m} h={H2} draw={ease(f, 0, 14)} sides={ease(f, at(scene, 0, 0.5), 10)} hLabel="4√2" />
        <Cluster m={m} h={H2} P={[4, H2 / 2]} r1={62} r2={62} o={ease(f, 8, 10)} />
      </Stage>
      <div style={{ position: 'absolute', left: 930, top: 170, width: 930, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '34px 46px', fontSize: 48, fontWeight: 600, lineHeight: 1.6, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 4) }}>
        Now <Tex tex="AB = 8" size={50} /> and <Mark on={at(scene, 0, 0.6)}><span style={{ whiteSpace: 'nowrap' }}><Tex tex="BC = 4\sqrt2" size={50} /></span></Mark>. Find the area of the region where <Tex tex="\angle APB" size={50} /> and <Tex tex="\angle CPD" size={50} /> are both obtuse.
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const m = mk(150, 755, 81);
  const hh = H2 / 2;
  const w = 2 * Math.SQRT2;
  const [M1, M2, X, Y, Mid] = [[4, 0], [4, H2], [4 - w, hh], [4 + w, hh], [4, hh]].map((p) => m(p as Pt)) as Pt[];
  const R = 4 * 81;
  const circ1 = ease(f, 6, 30);
  const circ2 = ease(f, t(0, 0.2), 30);
  const dm = ease(f, t(0, 0.55), 12);
  const chord = ease(f, t(1, 0.1), 16);
  const hgt = ease(f, t(1, 0.3), 12);
  const half = ease(f, t(1, 0.6), 12);
  const legs = ease(f, t(2, 0.0), 12);
  const a45 = ease(f, t(2, 0.2), 12);
  const a90 = ease(f, t(2, 0.62), 12);
  const sec = ease(f, t(3, 0.1), 14);
  const lens = ease(f, t(5, 0.0), 14);
  const strobe = pulse(f, t(5, 0.0), t(5, 0.3));
  const secD = `M ${M1[0]} ${M1[1]} L ${X[0]} ${X[1]} A ${R} ${R} 0 0 1 ${Y[0]} ${Y[1]} Z`;
  const arc = (r: number, a: number, b: number): string => {
    // arc about M1 from angle a to b (radians from "up", clockwise)
    const p1: Pt = [M1[0] + r * Math.sin(a), M1[1] - r * Math.cos(a)];
    const p2: Pt = [M1[0] + r * Math.sin(b), M1[1] - r * Math.cos(b)];
    return `M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 1 ${p2[0]} ${p2[1]}`;
  };
  const q = Math.PI / 4;
  return (
    <>
      <Stage>
        <Rect m={m} h={H2} sides={1} hLabel="" />
        <Circles m={m} h={H2} id="va" d1={circ1} d2={circ2} f1={circ1} f2={circ2} lens={lens * (0.75 + 0.25 * strobe)} />
        <g opacity={dm * (1 - ease(f, t(2, 0), 8))}>
          <Seg a={M1} b={M2} color={C.ink} w={6} dash="12 9" />
          <Dot p={M1} r={10} />
          <Dot p={M2} r={10} />
          <Lbl p={[M1[0] + 78, M1[1] - 62]} text="4√2" size={50} />
        </g>
        <path d={secD} fill={GREEN} fillOpacity={0.3 * sec} stroke={GREEN} strokeWidth={6 * sec} />
        <Seg a={X} b={Y} color={C.ink} w={6} dash="12 9" p={chord} />
        <Dot p={X} r={9} o={chord} />
        <Dot p={Y} r={9} o={chord} />
        <Seg a={M1} b={Mid} color={RED} w={8} p={hgt} />
        <Lbl p={[M1[0] - 64, M1[1] - 115]} text="2√2" size={48} color={RED} o={hgt} />
        <Seg a={Mid} b={Y} color={VIO} w={9} p={half} />
        <Lbl p={[(Mid[0] + Y[0]) / 2, Mid[1] - 44]} text="2√2" size={48} color={VIO} o={half} />
        <Seg a={M1} b={Y} color={C.ink} w={6} o={legs} />
        <RightMark at={Mid} toward={M1} along={Y} o={legs} s={22} />
        {a45 > 0 && (
          <g opacity={a45}>
            <path d={arc(80, 0, q)} fill="none" stroke={C.ink} strokeWidth={6} />
            <Lbl p={[M1[0] + 76, M1[1] - 150]} text="45°" size={46} />
          </g>
        )}
        <Seg a={M1} b={X} color={C.ink} w={6} o={a90} />
        {a90 > 0 && <RightMark at={M1} toward={X} along={Y} o={a90} s={30} />}
        <Lbl p={[(M1[0] + Y[0]) / 2 + 52, (M1[1] + Y[1]) / 2 + 26]} text="4" size={50} o={sec} />
        <Lbl p={[(M1[0] + X[0]) / 2 - 52, (M1[1] + X[1]) / 2 + 26]} text="4" size={50} o={sec} />
      </Stage>
      <Eq y={150} start={t(1, 0.55)} out={t(3, 0)} size={58} tex="16 - 8 = 8,\ \sqrt8 = 2\sqrt2" />
      <Eq y={270} start={t(2, 0.25)} out={t(3, 0)} size={56} tex="\text{half angle} = 45^\circ" />
      <Eq y={380} start={t(2, 0.65)} out={t(3, 0)} size={56} tex="\text{center angle} = 90^\circ" color={GREEN} />
      <Eq y={150} start={t(3, 0.25)} size={58} tex="16\pi \div 4 = 4\pi" color={GREEN} />
      <Eq y={280} start={t(3, 0.65)} size={58} tex="4 \cdot 4 \div 2 = 8" />
      <Eq y={410} start={t(4, 0.15)} size={58} tex="\text{segment} = 4\pi - 8" />
      <Eq y={530} start={t(4, 0.55)} size={58} tex="2 \times (4\pi - 8) =" />
      <Box x={1450} y={512} w={400} h={118} start={t(4, 0.65)} fill="8\pi - 16" fillStart={t(5, 0.05)} />
      <Sequence from={t(5, 0.92)} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const c1 = ease(f, 8, 30);
  const c2 = ease(f, t(1, 0.0), 30);
  const lens = ease(f, t(1, 0.4), 14);
  return (
    <>
      <Stage>
        <Rect m={M} h={H} sides={1} />
        <Circles m={M} h={H} id="rc" d1={c1} f1={c1} d2={c2} f2={c2} lens={lens} />
      </Stage>
      <Eq y={170} start={t(0, 0.5)} out={t(1, 0)} size={62} color={GREEN} tex="\angle APB \text{ obtuse}" />
      <Eq y={260} start={t(0, 0.65)} out={t(1, 0)} size={58} tex="\iff P \text{ inside the circle}" />
      <Eq y={350} start={t(0, 0.8)} out={t(1, 0)} size={58} tex="\text{on diameter } AB" />
      <Eq y={170} start={t(1, 0.45)} size={62} tex="\text{lens} = 2 \times" color={GOLD} />
      <Eq y={270} start={t(1, 0.6)} size={62} tex="(\text{slice} - \text{triangle})" color={GOLD} />
      <SignOff start={t(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Both ∠APB and ∠CPD obtuse: what is the area of that region of P?', H, '4√3'),
  'sol1-circle': SolCircle,
  'sol1-lens': SolLens,
  sol2: SolTwo,
  traps: Traps,
  variant: Variant,
  try2: makePause('Now BC = 4√2. What is the area where both angles are obtuse?', H2, '4√2'),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap hook + the rectangle to scale with two "?" wedges. No circles, no lens, no answer.
export const Thumb: React.FC = () => {
  const m = mk(60, 585, 70);
  const P: Pt = [4.1, H / 2 - 0.1];
  const [A, B, Cc, D] = corners(H).map(m) as Pt[];
  const p = m(P);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span key="r" style={{ color: RED }}>16π/3?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Poly pts={[A, B, Cc, D]} color={C.ink} width={8} fill={C.card} fillOpacity={1} />
        <Wedge p={p} a={A} b={B} r={86} color={GREEN} fillO={0.6} />
        <Wedge p={p} a={Cc} b={D} r={86} color={VIO} fillO={0.6} />
        <Seg a={p} b={A} color={GREEN} w={7} />
        <Seg a={p} b={B} color={GREEN} w={7} />
        <Seg a={p} b={Cc} color={VIO} w={7} />
        <Seg a={p} b={D} color={VIO} w={7} />
        <Dot p={p} r={13} />
        <Lbl p={[p[0], p[1] + 54]} text="?" size={72} />
        <Lbl p={[p[0], p[1] - 54]} text="?" size={72} />
        <Lbl p={[A[0] - 6, A[1] + 34]} text="A" size={44} />
        <Lbl p={[B[0] + 6, B[1] + 34]} text="B" size={44} />
        <Lbl p={[Cc[0] + 8, Cc[1] - 32]} text="C" size={44} />
        <Lbl p={[D[0] - 8, D[1] - 32]} text="D" size={44} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
