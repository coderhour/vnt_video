import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-two-tents-in-a-square';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- the figure (brief.md): maths coords, y up; screen = (160 + 560x, 800 - 560y) ----------
const R3 = Math.sqrt(3);
const PA: Pt = [0, 0];
const PB: Pt = [1, 0];
const PC: Pt = [1, 1];
const PD: Pt = [0, 1];
const PE: Pt = [0.5, R3 / 2];
const PF: Pt = [1 - R3 / 2, 0.5];
const PM: Pt = [0.25, R3 / 4];
const PP: Pt = [1 - R3 / 4, 0.75];
const PX: Pt = [(R3 - 1) / 2, (3 - R3) / 2];
const FT: Pt = [PX[0], 0]; // foot of X on AB
const W1: Pt = [0, R3 / 3]; // BF stretched to the left wall
const W2: Pt = [1 - R3 / 3, 1]; // BE stretched to the top wall
type Mp = (p: Pt) => Pt;
const m1: Mp = (p) => [160 + 560 * p[0], 800 - 560 * p[1]];
const mz = (k: number): Mp => (p) => {
  const q = m1(p);
  return [400 + k * (q[0] - 400), 360 + k * (q[1] - 360)];
};
const mT: Mp = (p) => [60 + 560 * p[0], 640 - 560 * p[1]]; // thumbnail
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const dirTo = (m: Mp, v: Pt, q: Pt): Pt => {
  const a = m(v);
  const b = m(q);
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const bump = (f: number, s: number, e: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / Math.max(1, e - s))));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- drawing pieces ----------
const Pg: React.FC<{ pts: Pt[]; m?: Mp; fill?: string; fo?: number; stroke?: string; w?: number; op?: number; dash?: string }> = ({ pts, m = m1, fill = 'none', fo = 1, stroke = 'none', w = 8, op = 1, dash }) =>
  op <= 0 ? null : <path d={`M ${pts.map((p) => m(p).join(' ')).join(' L ')} Z`} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={op} />;

const Sg: React.FC<{ a: Pt; b: Pt; m?: Mp; color?: string; w?: number; p?: number; op?: number; dash?: string }> = ({ a, b, m = m1, color = C.ink, w = 8, p = 1, op = 1, dash }) => {
  if (op <= 0 || p <= 0) return null;
  const s = m(a);
  const e = m(mix(a, b, p));
  return <line x1={s[0]} y1={s[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};

const Dt: React.FC<{ p: Pt; m?: Mp; color?: string; r?: number; op?: number }> = ({ p, m = m1, color = C.ink, r = 11, op = 1 }) => {
  const q = m(p);
  return op <= 0 ? null : <circle cx={q[0]} cy={q[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={op} />;
};

const Lb: React.FC<{ p: Pt; m?: Mp; dx?: number; dy?: number; text: string; color?: string; size?: number; op?: number }> = ({ p, m = m1, dx = 0, dy = 0, text, color = C.ink, size = 50, op = 1 }) => {
  if (op <= 0) return null;
  const q = m(p);
  return (
    <text x={q[0] + dx} y={q[1] + dy} fill={color} opacity={op} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke="#fff" strokeWidth={10} strokeLinejoin="round">
      {text}
    </text>
  );
};

/** Right-angle mark at v between the directions toward a and b. */
const Ra: React.FC<{ v: Pt; a: Pt; b: Pt; m?: Mp; s?: number; op?: number; color?: string }> = ({ v, a, b, m = m1, s = 40, op = 1, color = C.ink }) => {
  if (op <= 0) return null;
  const q = m(v);
  const d1 = dirTo(m, v, a);
  const d2 = dirTo(m, v, b);
  const p1 = [q[0] + d1[0] * s, q[1] + d1[1] * s];
  const p2 = [q[0] + (d1[0] + d2[0]) * s, q[1] + (d1[1] + d2[1]) * s];
  const p3 = [q[0] + d2[0] * s, q[1] + d2[1] * s];
  return <path d={`M ${p1.join(' ')} L ${p2.join(' ')} L ${p3.join(' ')}`} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={op} />;
};

/** Arc around v from the direction toward a to the direction toward b (shorter way), drawn p of the way. */
const Ac: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; m?: Mp; color?: string; w?: number; op?: number; p?: number }> = ({ v, a, b, r, m = m1, color = C.ink, w = 7, op = 1, p = 1 }) => {
  if (op <= 0 || p <= 0) return null;
  const q = m(v);
  const d1 = dirTo(m, v, a);
  const d2 = dirTo(m, v, b);
  const t1 = Math.atan2(d1[1], d1[0]);
  let dl = Math.atan2(d2[1], d2[0]) - t1;
  while (dl > Math.PI) dl -= 2 * Math.PI;
  while (dl < -Math.PI) dl += 2 * Math.PI;
  const t2 = t1 + dl * p;
  const s = [q[0] + r * Math.cos(t1), q[1] + r * Math.sin(t1)];
  const e = [q[0] + r * Math.cos(t2), q[1] + r * Math.sin(t2)];
  return <path d={`M ${s.join(' ')} A ${r} ${r} 0 0 ${dl > 0 ? 1 : 0} ${e.join(' ')}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} />;
};

/** n tick marks across the middle of segment ab. */
const Tk: React.FC<{ a: Pt; b: Pt; m?: Mp; n?: number; color?: string; op?: number; len?: number; at?: number }> = ({ a, b, m = m1, n = 1, color = C.ink, op = 1, len = 22, at = 0.5 }) => {
  if (op <= 0) return null;
  const s = m(a);
  const e = m(b);
  const d = dirTo(m, a, b);
  const c = [s[0] + (e[0] - s[0]) * at, s[1] + (e[1] - s[1]) * at];
  const nx = -d[1] * len;
  const ny = d[0] * len;
  return (
    <g stroke={color} strokeWidth={7} strokeLinecap="round" opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const o = (i - (n - 1) / 2) * 16;
        return <line key={i} x1={c[0] + d[0] * o - nx} y1={c[1] + d[1] * o - ny} x2={c[0] + d[0] * o + nx} y2={c[1] + d[1] * o + ny} />;
      })}
    </g>
  );
};

/** A polygon folding over axis pq (u: 0 = flat, 1 = mirrored); the shape squeezes through the axis, no tumbling. */
const Fold: React.FC<{ pts: Pt[]; q: Pt; r: Pt; u: number; m?: Mp; fill?: string; fo?: number; op?: number }> = ({ pts, q, r, u, m = m1, fill = C.primary, fo = 0.55, op = 1 }) => {
  if (op <= 0) return null;
  const a = m(q);
  const b = m(r);
  const dl = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / dl;
  const uy = (b[1] - a[1]) / dl;
  const k = Math.cos(Math.PI * u);
  const out = pts.map((p) => {
    const s = m(p);
    const t = (s[0] - a[0]) * ux + (s[1] - a[1]) * uy;
    const fx = a[0] + ux * t;
    const fy = a[1] + uy * t;
    return [fx + (s[0] - fx) * k, fy + (s[1] - fy) * k];
  });
  return <path d={`M ${out.map((p) => p.join(' ')).join(' L ')} Z`} fill={fill} fillOpacity={fo} stroke={fill} strokeWidth={5} strokeLinejoin="round" opacity={op} />;
};

/** Pulse that goes 0 → 1 → 0 once, used for fold-and-back. */
const foldU = (f: number, s: number, e: number) => {
  const mid = (s + e) / 2;
  return ease(f, s, (mid - s) * 0.7) - ease(f, mid + (e - mid) * 0.3, (e - mid) * 0.7);
};

// ---------- the base figure ----------
const LETS: [string, Pt, number, number][] = [
  ['A', PA, -40, 32],
  ['B', PB, 40, 32],
  ['C', PC, 40, -32],
  ['D', PD, -40, -32],
  ['E', PE, 0, -50],
  ['F', PF, -52, 0],
];
const Base: React.FC<{ m?: Mp; sq?: number; ta?: number; tb?: number; taW?: number; tbW?: number; patch?: number; patchColor?: string; fa?: number; fb?: number; letters?: number; hide?: string }> = ({
  m = m1, sq = 1, ta = 1, tb = 1, taW = 9, tbW = 9, patch = 0, patchColor = C.amber, fa = 0.07, fb = 0.07, letters = 1, hide = '',
}) => (
  <>
    <Pg pts={[PA, PB, PC, PD]} m={m} fill="#fff" fo={0.9 * sq} stroke={C.ink} w={7} op={sq} />
    <Pg pts={[PA, PB, PE]} m={m} fill={C.primary} fo={fa} op={ta} />
    <Pg pts={[PB, PC, PF]} m={m} fill={C.violet} fo={fb} op={tb} />
    <Pg pts={[PB, PP, PX, PM]} m={m} fill={patchColor} fo={patch} />
    <Pg pts={[PA, PB, PE]} m={m} stroke={C.primary} w={taW} op={ta} />
    <Pg pts={[PB, PC, PF]} m={m} stroke={C.violet} w={tbW} op={tb} />
    {letters > 0 && LETS.filter((l) => !hide.includes(l[0])).map(([t, p, dx, dy]) => <Lb key={t} p={p} m={m} dx={dx} dy={dy} text={t} op={letters * (t === 'A' || t === 'B' || t === 'C' || t === 'D' ? sq : t === 'E' ? ta : tb)} />)}
  </>
);

// ---------- text pieces ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; end?: number }> = ({ y, tex, start, x = 990, size = 56, color = C.ink, end }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; color: string; start: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, end, size = 42, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  return o <= 0 ? null : (
    <Pill x={x} y={y} color={color} style={{ ...s, opacity: (s.opacity as number) * o, fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};
const Note: React.FC<{ x: number; y: number; w?: number; color?: string; start: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, w = 880, color = C.ink, start, end, size = 50, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  return o <= 0 ? null : (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...s, opacity: (s.opacity as number) * o, whiteSpace: 'nowrap' }}>
      {children}
    </Text>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; size?: number }> = ({ x, y, start, children, size = 80 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return s <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '8px 48px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {children}
    </div>
  );
};

const PINNED = '\\text{Area} = BM \\times MX';
const Pinned: React.FC<{ start?: number }> = ({ start = 0 }) => <Eq y={110} x={990} tex={PINNED} start={start} color={C.green} size={62} />;

// ---------- choices ----------
const CHT = ['\\dfrac{\\sqrt3-1}{4}', '\\dfrac{6-3\\sqrt3}{4}', '\\dfrac{3-\\sqrt3}{6}', '\\dfrac{\\sqrt3}{8}', '\\dfrac{2\\sqrt3-3}{2}'];
type St = 'n' | 'lit' | 'ok' | 'bad';
const Chips: React.FC<{ y: number; start: (i: number) => number; st: (i: number) => St; compact?: boolean }> = ({ y, start, st, compact }) => {
  const f = useCurrentFrame();
  if (compact)
    return (
      <>
        {CHT.map((t, i) => (
          <div key={i} style={{ position: 'absolute', left: 980 + (i % 3) * 310, top: y + Math.floor(i / 3) * 148, width: 280, height: 140, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, background: C.card, border: `4px solid ${C.line}`, borderRadius: 18, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start(i), 10) }}>
            <span style={{ color: C.muted, fontSize: 34, fontWeight: 900, lineHeight: 1 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={44} />
          </div>
        ))}
      </>
    );
  return (
    <>
      {CHT.map((t, i) => {
        const s = st(i);
        const border = s === 'lit' ? C.violet : s === 'ok' ? C.green : s === 'bad' ? C.red : C.line;
        const bg = s === 'lit' ? C.violetSoft : s === 'ok' ? 'rgba(33,196,93,0.16)' : s === 'bad' ? 'rgba(239,67,67,0.12)' : C.card;
        return (
          <div key={i} style={{ position: 'absolute', left: 990 + (i % 2) * 450, top: y + Math.floor(i / 2) * 152, width: 420, height: 144, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 18, background: bg, border: `5px solid ${border}`, borderRadius: 22, padding: '0 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...fadeUp(f, start(i), 10) }}>
            <span style={{ color: C.muted, fontSize: 40, fontWeight: 900 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={44} />
          </div>
        );
      })}
    </>
  );
};

const QCard: React.FC<{ y?: number; children: React.ReactNode }> = ({ y = 100, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 980, top: y, width: 900, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 36px', fontSize: 40, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

/** The guess chips: neutral "more" / "less" with a "?" in between. */
const MoreLess: React.FC<{ x: number; y: number; start: number; ok?: number }> = ({ x, y, start, ok }) => {
  const f = useCurrentFrame();
  const o = ok === undefined ? 0 : ease(f, ok, 10);
  const chip = (t: string, good: boolean, dx: number) => (
    <div style={{ position: 'absolute', left: x + dx, top: y, width: 250, textAlign: 'center', background: good && o > 0 ? 'rgba(33,196,93,0.18)' : C.card, border: `5px solid ${good && o > 0 ? C.green : C.line}`, borderRadius: 999, padding: '10px 0', fontSize: 56, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      {t}
      {good && o > 0 && <span style={{ color: C.green, marginLeft: 14, opacity: o }}>✓</span>}
    </div>
  );
  return (
    <div style={{ ...fadeUp(f, start) }}>
      {chip('more', false, 0)}
      <div style={{ position: 'absolute', left: x + 270, top: y - 4, width: 100, textAlign: 'center', fontSize: 80, fontWeight: 900, color: C.violet }}>{ok === undefined ? '?' : ''}</div>
      {chip('less', true, 390)}
    </div>
  );
};


// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const gA = bump(f, a(0, 0.08), a(0, 0.42));
  const gB = bump(f, a(0, 0.42), a(0, 0.76));
  const gP = bump(f, a(0, 0.76), a(1, 0.3));
  const s1 = ease(f, a(1, 0.05), 20);
  const qx = 1180;
  const qy = 150;
  return (
    <>
      <Stage>
        <Base ta={1} tb={1} taW={9 + 12 * gA} tbW={9 + 12 * gB} fa={0.07 + 0.25 * gA} fb={0.07 + 0.25 * gB} patch={0.5 + 0.4 * gP} />
        <g opacity={s1} transform={`translate(${60 * (1 - s1)} 0)`}>
          <rect x={qx} y={qy} width={320} height={320} fill="#fff" stroke={C.ink} strokeWidth={7} />
          <rect x={qx} y={qy} width={160} height={160} fill={C.amber} fillOpacity={0.75} />
          <line x1={qx + 160} y1={qy} x2={qx + 160} y2={qy + 320} stroke={C.ink} strokeWidth={5} />
          <line x1={qx} y1={qy + 160} x2={qx + 320} y2={qy + 160} stroke={C.ink} strokeWidth={5} />
        </g>
      </Stage>
      <Note x={qx - 120} y={qy + 345} w={560} start={a(1, 0.1)} size={54}>
        <span style={{ color: C.amber }}>¼</span> of the square
      </Note>
      <MoreLess x={1030} y={680} start={a(1, 0.35)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const gA = bump(f, a(0, 0.5), a(0, 0.75));
  const gB = bump(f, a(0, 0.78), a(0, 1));
  const gP = bump(f, a(1, 0.05), a(1, 0.8));
  const lit = (i: number): St => {
    const w: [number, number][] = [[a(2, 0.1), a(2, 0.5)], [a(2, 0.5), a(2, 1)], [a(3, 0.1), a(3, 0.5)], [a(3, 0.5), a(3, 1)], [a(4, 0.1), a(4, 1)]];
    return f >= w[i][0] && f < w[i][1] + 6 ? 'lit' : 'n';
  };
  return (
    <>
      <Stage>
        <Base taW={9 + 10 * gA} tbW={9 + 10 * gB} patch={0.5 + 0.4 * gP} fa={0.07 + 0.2 * gA} fb={0.07 + 0.2 * gB} />
        <Lb p={[0.5, 0]} dy={38} size={46} text="1" op={ease(f, a(0, 0.12), 8)} />
      </Stage>
      <QCard>
        Square ABCD has side length 1. Equilateral triangles ABE and BCF are drawn inside the square, as shown. What is the area of the region that lies inside both triangles?
      </QCard>
      <Chips y={388} start={() => 10} st={lit} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tA = ease(f, a(0, 0.05), 14) * (1 - ease(f, a(1, 0), 12));
  const tB = ease(f, a(0, 0.45), 14) * (1 - ease(f, a(1, 0), 12));
  const tr = ease(f, a(1, 0.08), 40);
  const pulse = 1 + 0.9 * bump(f, a(1, 0.6), a(1, 0.9));
  const lab = (p: Pt, dx: number, dy: number, color: string, op: number) => <Lb p={p} dx={dx} dy={dy} text="1" color={color} size={52} op={op} />;
  const mid = (p: Pt, q: Pt) => mix(p, q, 0.5);
  return (
    <>
      <Stage>
        <Base patch={0.5} />
        <g>
          <Tk a={PA} b={PB} color={C.primary} op={tA} />
          <Tk a={PA} b={PE} color={C.primary} op={tA} at={0.2} />
          <Tk a={PB} b={PE} color={C.primary} op={tA} />
          {lab(mid(PA, PB), 0, -44, C.primary, tA)}
          {lab(mix(PA, PE, 0.2), -52, -8, C.primary, tA)}
          {lab(mid(PB, PE), 40, -14, C.primary, tA)}
          <Lb p={PA} dx={112} dy={-28} text="60°" color={C.primary} size={48} op={tA} />
          <Lb p={PE} dx={-105} dy={25} text="60°" color={C.primary} size={48} op={tA} />
          <Tk a={PB} b={PC} color={C.violet} op={tB} />
          <Tk a={PC} b={PF} color={C.violet} op={tB} at={0.88} />
          <Tk a={PB} b={PF} color={C.violet} op={tB} />
          {lab(mid(PB, PC), 46, 0, C.violet, tB)}
          {lab(mix(PC, PF, 0.25), -30, -35, C.violet, tB)}
          {lab(mid(PB, PF), -22, 40, C.violet, tB)}
          <Lb p={PC} dx={-95} dy={110} text="60°" color={C.violet} size={48} op={tB} />
          <Lb p={PF} dx={112} dy={8} text="60°" color={C.violet} size={48} op={tB} />
          <Ac v={PA} a={PB} b={PE} r={70} color={C.primary} op={tA} />
          <Ac v={PE} a={PA} b={PB} r={60} color={C.primary} op={tA} />
          <Ac v={PC} a={PB} b={PF} r={70} color={C.violet} op={tB} />
          <Ac v={PF} a={PB} b={PC} r={70} color={C.violet} op={tB} />
        </g>
        {tr > 0 && (
          <path d={`M ${[PB, PP, PX, PM].map((p) => m1(p).join(' ')).join(' L ')} Z`} pathLength={1} fill="none" stroke={C.ink} strokeWidth={9} strokeLinejoin="round" strokeDasharray={`${tr} 1`} />
        )}
        {[PB, PP, PX, PM].map((p, i) => <Dt key={i} p={p} r={i === 0 ? 11 * pulse : 11} op={ease(f, a(1, 0.3 + 0.08 * i), 8)} />)}
      </Stage>
      <Note x={990} y={150} start={a(0, 0.1)} color={C.ink}>all sides = 1, all angles = 60°</Note>
      <Tag x={990} y={280} color={C.violet} start={a(1, 0.15)} size={56}>Area = ?</Tag>
    </>
  );
};

const UNION: Pt[] = [PA, PB, PC, PP, PE, PX, PF, PM];
const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  return (
    <>
      <Stage>
        <Base patch={variant ? 0 : 0.5} />
        {variant && <Pg pts={UNION} fill={C.amber} fo={0.7} stroke={C.ink} w={9} />}
        <Lb p={[0.5, 0]} dy={38} text={variant ? '2' : '1'} size={46} />
      </Stage>
      {variant ? (
        <QCard y={110}>
          Now the square has side length <b>2</b>, with the same two triangles inside. What is the <b>total area</b> that the two triangles cover together?
        </QCard>
      ) : (
        <>
          <Chips y={92} compact start={() => 4} st={() => 'n'} />
        </>
      )}
      <Countdown scene={scene} seconds={5} x={1430} y={620} tick={TICK} />
    </>
  );
};

// ----- Solution 1 -----
const SolMirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const d0 = ease(f, a(0, 0), 14);
  const e2 = ease(f, a(2, 0), 14);
  const e5 = ease(f, a(5, 0), 14);
  const sq = 1 - 0.7 * d0;
  const ta = 1 - 0.7 * d0 * (1 - e2) - 0.7 * e5;
  const tb = 1 - 0.7 * d0 * (1 - e5);
  const l1 = ease(f, a(1, 0.1), 16);
  const l1b = ease(f, a(1, 0.5), 16);
  const l2 = ease(f, a(2, 0.15), 16);
  const rl = 1 - ease(f, a(1, 0), 10);
  const u3 = foldU(f, a(3, 0.08), a(3, 0.85));
  const u5 = foldU(f, a(5, 0.1), a(5, 0.55));
  const m4 = ease(f, a(4, 0.35), 8);
  const p5 = ease(f, a(5, 0.55), 8);
  return (
    <>
      <Stage>
        <Base sq={sq} ta={ta} tb={tb} letters={0} fa={0.05} fb={0.05} />
        {LETS.filter((l) => l[0] === 'A' || l[0] === 'B' || l[0] === 'C').map(([t, p, dx, dy]) => <Lb key={t} p={p} dx={dx} dy={dy} text={t} op={t === 'B' ? 1 : 0.35} />)}
        {LETS.filter((l) => l[0] === 'E' || l[0] === 'F').map(([t, p, dx, dy]) => <Lb key={t} p={p} dx={dx} dy={dy} text={t} op={t === 'E' ? ta : tb} />)}
        <Sg a={PB} b={PA} color={C.ink} w={10} />
        <Sg a={PB} b={PC} color={C.ink} w={10} />
        <Dt p={PB} r={13} />
        <Ra v={PB} a={PA} b={PC} s={40} op={d0 * (0.35 + 0.65 * rl)} />
        <Lb p={PB} dx={-82} dy={-68} text="90°" size={50} op={d0 * rl} />
        {/* BF */}
        <Sg a={PB} b={PF} color={C.violet} w={12} p={ease(f, a(1, 0), 14)} />
        <Ac v={PB} a={PC} b={PF} r={190} color={C.violet} p={l1} op={1} />
        <Lb p={PB} dx={-61} dy={-225} text="60°" color={C.violet} size={50} op={l1} />
        <Ac v={PB} a={PA} b={PF} r={200} color={C.ink} p={l1b} />
        <Lb p={PB} dx={-246} dy={-67} text="30°" size={50} op={l1b} />
        <Ac v={PB} a={PA} b={PE} r={330} color={C.primary} p={l2} />
        <Lb p={PB} dx={-381} dy={-67} text="60°" color={C.primary} size={50} op={l2 * 0 + ease(f, a(2, 0.2), 8)} />
        <Lb p={PB} dx={-180} dy={-180} text="30°" size={50} op={ease(f, a(2, 0.5), 8)} />
        {/* fold of half of ABE over BF */}
        <Fold pts={[PA, PB, PM]} q={PB} r={PF} u={u3} fill={C.primary} fo={0.5} op={f >= a(3, 0) && f < a(4, 0) ? 1 : 0} />
        <Sg a={PB} b={PF} color={C.ink} w={5} dash="14 12" op={ease(f, a(3, 0), 8) * (1 - ease(f, a(4, 0.6), 10))} />
        {/* M */}
        <Tk a={PA} b={PM} color={C.primary} op={m4} />
        <Tk a={PM} b={PE} color={C.primary} op={m4} />
        <Dt p={PM} op={m4} />
        <Lb p={PM} dx={-48} dy={18} text="M" size={52} op={m4} />
        <Ra v={PM} a={PB} b={PE} s={34} op={m4} />
        {/* BE and P */}
        <Sg a={PB} b={PE} color={C.primary} w={12} p={ease(f, a(5, 0), 12)} />
        <Fold pts={[PC, PB, PP]} q={PB} r={PE} u={u5} fill={C.violet} fo={f >= a(5, 0) && f < a(5, 0.7) ? 0.5 : 0} op={f >= a(5, 0) && f < a(5, 0.7) ? 1 : 0} />
        <Tk a={PC} b={PP} n={2} color={C.violet} op={p5} />
        <Tk a={PP} b={PF} n={2} color={C.violet} op={p5} />
        <Dt p={PP} op={p5} />
        <Lb p={PP} dx={14} dy={-50} text="P" size={52} op={p5} />
        <Ra v={PP} a={PB} b={PF} s={34} op={p5} />
      </Stage>
      <Eq y={150} start={a(1, 0.55)} tex="90^\circ - 60^\circ = 30^\circ" />
      <Eq y={250} start={a(2, 0.55)} tex="30^\circ + 30^\circ = 60^\circ" />
      <Note x={990} y={360} start={a(3, 0.2)} end={a(4, 0.7)} color={C.primary} size={52}>fold along BF</Note>
      <Note x={990} y={360} start={a(4, 0.5)} color={C.primary} size={52}>AM = ME, and BM ⟂ AE</Note>
      <Note x={990} y={450} start={a(5, 0.6)} color={C.violet} size={52}>CP = PF, and BP ⟂ CF</Note>
    </>
  );
};

const SolKite: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const l0 = ease(f, a(0, 0.35), 18);
  const pul = 1 + 0.6 * bump(f, a(1, 0.1), a(1, 0.5));
  const glow = bump(f, a(1, 0.45), a(1, 0.95));
  const l2 = ease(f, a(2, 0.15), 12);
  const u = foldU(f, a(2, 0.3), a(2, 0.75));
  const kite = ease(f, a(2, 0.78), 12);
  return (
    <>
      <Stage>
        <Base patch={0.3} letters={1} />
        <Sg a={PB} b={PM} color={C.blue} w={14} op={l2} />
        <Sg a={PB} b={PP} color={C.blue} w={14} op={l2} />
        <Sg a={PB} b={PX} color={C.amber} w={30} op={0.7 * glow} />
        <Sg a={PB} b={PX} color={C.ink} w={9} p={l0} />
        <Dt p={PM} /><Dt p={PP} />
        <Lb p={PM} dx={-48} dy={18} text="M" size={52} />
        <Lb p={PP} dx={14} dy={-50} text="P" size={52} />
        <Dt p={PX} op={ease(f, a(0, 0.1), 8)} />
        <Lb p={PX} dx={-37} dy={-37} text="X" size={52} op={ease(f, a(0, 0.1), 8)} />
        <Ra v={PM} a={PB} b={PE} s={34 * pul} />
        <Ra v={PP} a={PB} b={PF} s={34 * pul} />
        <Fold pts={[PB, PP, PX]} q={PB} r={PX} u={u} fill={C.violet} fo={f >= a(2, 0.3) && f < a(2, 0.8) ? 0.5 : 0} op={f >= a(2, 0.3) && f < a(2, 0.8) ? 1 : 0} />
      </Stage>
      <Eq y={250} start={a(2, 0.15)} end={a(3, 0)} tex="BM = BP" color={C.blue} />
      <Tag x={990} y={370} color={C.amber} start={a(2, 0.78)} end={a(3, 0)} size={54}>kite</Tag>
      <Eq y={250} x={990} start={a(3, 0)} tex="\text{half} = \tfrac12 \times BM \times MX" size={52} />
      <Eq y={350} x={990} start={a(3, 0.3)} tex="\text{kite} = 2 \times \text{half}" size={52} />
      <Pinned start={a(3, 0.6)} />
    </>
  );
};

const SolLengths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const z = ease(f, a(2, 0), 24) - ease(f, a(7, 0), 24);
  const k = 1 + 1.2 * z;
  const m = mz(k);
  const full = z <= 0.001;
  const abm = ease(f, a(0, 0.05), 14) * (1 - ease(f, a(2, 0), 10));
  const l1 = ease(f, a(1, 0.55), 10);
  const br = ease(f, a(2, 0.2), 16) * (1 - ease(f, a(3, 0), 10));
  const f7 = 1 - ease(f, a(7, 0), 12);
  const tip = ease(f, a(3, 0.1), 14) * f7;
  const ra = ease(f, a(3, 0.45), 8) * f7;
  const l4 = ease(f, a(4, 0.1), 12) * f7;
  const mir = ease(f, a(4, 0.35), 24) * f7;
  const bar = ease(f, a(5, 0.05), 14) * (1 - ease(f, a(6, 0), 10));
  const barP = ease(f, a(5, 0.35), 20);
  const off = (p: Pt, dx: number, dy: number): Pt => {
    // point shifted by a screen offset, expressed back in maths coords of the mapper's own scale
    return [p[0] + dx / (560 * k), p[1] - dy / (560 * k)];
  };
  const nrm: [number, number] = [-0.866, -0.5];
  const Mq = off(PM, nrm[0] * 55, nrm[1] * 55);
  const Xq = off(PX, nrm[0] * 55, nrm[1] * 55);
  const Eq2 = off(PE, nrm[0] * 55, nrm[1] * 55);
  const Ep: Pt = [2 * PP[0] - PE[0], 2 * PP[1] - PE[1]];
  const bx0 = 1010;
  const bw = 840;
  const bxP = bx0 + bw * (R3 / 2);
  return (
    <>
      <Stage>
        <defs>
          <clipPath id="zoomclip"><rect x={lerp(0, 40, z)} y={lerp(0, 150, z)} width={lerp(1920, 880, z)} height={lerp(1080, 700, z)} /></clipPath>
        </defs>
        <g clipPath="url(#zoomclip)">
          <Base m={m} patch={0.25} letters={full ? 1 : 0.9} hide={full ? '' : 'ABCDF'} />
          <Pg pts={[PA, PB, PM]} m={m} fill={C.primary} fo={0.3 * abm} />
          <Dt p={PM} m={m} />
          <Lb p={PM} m={m} dx={-48} dy={18} text="M" size={52} />
          <Dt p={PP} m={m} />
          <Lb p={PP} m={m} dx={14} dy={-50} text="P" size={52} />
          <Dt p={PX} m={m} />
          <Lb p={PX} m={m} dx={full ? -37 : 48} dy={full ? -37 : 30} text="X" size={52} />
          {/* triangle ABM */}
          <Ra v={PM} a={PA} b={PB} m={m} s={34} op={abm} />
          <Lb p={mix(PA, PM, 0.5)} m={m} dx={-40} dy={-14} text="½" color={C.primary} op={abm} />
          <Lb p={PB} m={m} dx={-280} dy={52 + 0} text="1" color={C.primary} op={abm * 0} />
          <Lb p={[0.5, 0]} m={m} dy={38} size={46} text="1" color={C.primary} op={abm} />
          <Lb p={mix(PB, PM, 0.5)} m={m} dx={24} dy={-42} text="?" color={C.red} op={abm * (1 - l1)} size={60} />
          <Lb p={mix(PB, PM, 0.5)} m={m} dx={36} dy={-44} text="√3/2" color={C.primary} op={abm * l1} size={50} />
          {/* bracket along AE */}
          <g opacity={br}>
            <Sg a={Mq} b={Xq} m={m} color={C.primary} w={11} />
            <Sg a={Xq} b={Eq2} m={m} color={C.red} w={11} />
            <Lb p={mix(Mq, Xq, 0.5)} m={m} dx={115} dy={25} text="MX ?" color={C.primary} size={46} />
            <Lb p={mix(Xq, Eq2, 0.5)} m={m} dx={-61} dy={-4} text="XE" color={C.red} size={46} />
            <Lb p={mix(Mq, Eq2, 0.5)} m={m} dx={-120} dy={-70} text="ME = ½" size={50} />
          </g>
          {/* tip */}
          <Pg pts={[PE, PP, PX]} m={m} fill={C.red} fo={0.35 * tip} />
          <Ra v={PP} a={PE} b={PX} m={m} s={36} op={ra} />
          <Ac v={PE} a={PA} b={PB} r={70} m={m} color={C.red} op={tip} />
          <Lb p={PE} m={m} dx={-110} dy={50} text="60°" color={C.red} size={50} op={tip} />
          <Ac v={PX} a={PE} b={PP} r={80} m={m} color={C.red} op={l4} />
          <Lb p={PX} m={m} dx={120} dy={-50} text="30°" color={C.red} size={50} op={l4} />
          <Pg pts={[PX, PE, Ep]} m={m} fill={C.red} fo={0.12 * mir} stroke={C.red} w={5} dash="12 10" op={mir} />
        </g>
        {/* BE as a bar */}
        <g opacity={bar}>
          <rect x={bx0} y={485} width={bxP - bx0} height={40} rx={8} fill={C.primary} />
          <rect x={bxP} y={485} width={bx0 + bw - bxP} height={40} rx={8} fill={C.red} opacity={barP} />
          <Lb p={[0, 0]} m={() => [bx0 - 20, 580]} text="B" size={50} />
          <Lb p={[0, 0]} m={() => [bxP, 580]} text="P" size={50} />
          <Lb p={[0, 0]} m={() => [bx0 + bw + 10, 580]} text="E" size={50} />
          <path d={`M ${bx0} 465 v-14 H ${bx0 + bw} v14`} fill="none" stroke={C.ink} strokeWidth={6} />
        </g>
      </Stage>
      <Eq y={110} start={0} tex={PINNED} color={C.green} size={62} />
      <Eq y={210} start={a(0, 0.25)} end={a(1, 0.05)} tex="AM = \tfrac12,\ AB = 1,\ BM = ?" size={52} />
      <Eq y={210} start={a(1, 0.1)} end={a(2, 0)} tex="BM^2 = 1^2 - \left(\tfrac12\right)^2 = 1 - \tfrac14 = \tfrac34" size={52} />
      <Eq y={320} start={a(1, 0.55)} end={a(2, 0)} tex="BM = \dfrac{\sqrt3}{2}" />
      <Eq y={205} start={a(2, 0.35)} tex="MX = \tfrac12 - XE" size={54} />
      <Eq y={290} start={a(4, 0.5)} tex="XE = 2 \times EP" size={54} />
      <Note x={bx0} y={375} start={a(5, 0.05)} end={a(6, 0)} size={46}>BE = 1</Note>
      <Note x={bx0} y={610} start={a(5, 0.2)} end={a(6, 0)} size={46} color={C.primary}>BP = BM = √3/2</Note>
      <Eq y={680} start={a(5, 0.6)} end={a(6, 0)} tex="EP = 1 - \dfrac{\sqrt3}{2}" color={C.red} />
      <Eq y={380} start={a(6, 0.1)} tex="XE = 2\left(1 - \dfrac{\sqrt3}{2}\right) = 2 - \sqrt3" size={52} />
      <Eq y={575} start={a(7, 0.1)} tex="MX = \tfrac12 - (2 - \sqrt3)" size={54} />
      <Eq y={660} start={a(7, 0.35)} tex="= \tfrac12 - 2 + \sqrt3" size={54} />
      <Eq y={745} start={a(7, 0.6)} tex="= \sqrt3 - 1\tfrac12 = \sqrt3 - \tfrac32" size={54} color={C.green} />
    </>
  );
};

const SolFinish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const solid = ease(f, a(2, 0.4), 20);
  const sc = pop(f, a(2, 0.88));
  return (
    <>
      <Stage>
        <Base patch={0.3 + 0.65 * solid} />
        <Dt p={PM} /><Dt p={PP} /><Dt p={PX} />
        <Lb p={PM} dx={-48} dy={18} text="M" size={52} />
        <Lb p={PP} dx={14} dy={-50} text="P" size={52} />
        <Lb p={PX} dx={-37} dy={-37} text="X" size={52} />
        <Ra v={PM} a={PB} b={PE} s={34} />
        <Ra v={PP} a={PB} b={PF} s={34} />
        {[0, 1, 2, 3, 4].map((i) => {
          const on = i === 1 && sc > 0;
          return (
            <g key={i} opacity={ease(f, a(2, 0.1), 10)} transform={`translate(${1030 + i * 90} 790) scale(${on ? 1 + 0.12 * sc : 1})`}>
              <circle r={36} fill={on ? C.green : C.card} stroke={on ? C.green : C.line} strokeWidth={5} />
              <text y={3} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={40} fill={on ? '#fff' : C.muted}>{'ABCDE'[i]}</text>
            </g>
          );
        })}
      </Stage>
      <Pinned />
      <Eq y={190} start={a(0, 0.2)} end={a(2, 0.1)} tex="\text{Area} = \dfrac{\sqrt3}{2} \times \left(\sqrt3 - \dfrac32\right)" size={50} />
      <Eq y={340} start={a(1, 0.1)} end={a(2, 0.1)} tex="\searrow\ \dfrac{\sqrt3}{2} \times \sqrt3 = \dfrac32" size={50} />
      <Eq y={490} start={a(1, 0.4)} end={a(2, 0.1)} tex="\searrow\ \dfrac{\sqrt3}{2} \times \dfrac32 = \dfrac{3\sqrt3}{4}" size={50} />
      <Eq y={640} start={a(1, 0.7)} end={a(2, 0.1)} tex="\text{so } \dfrac32 - \dfrac{3\sqrt3}{4}" size={50} />
      <Eq y={215} start={a(2, 0.15)} tex="\dfrac32 = \dfrac64" size={54} />
      <Eq y={360} start={a(2, 0.3)} tex="\dfrac64 - \dfrac{3\sqrt3}{4} = \dfrac{6 - 3\sqrt3}{4}" size={54} color={C.green} />
      <Badge x={1450} y={730} start={a(2, 0.88)} size={52}>Answer: B</Badge>
      <Chime start={a(2, 1)} />
    </>
  );
};

// ----- Solution 2 -----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const abx = ease(f, a(0, 0.05), 14);
  const sl = ease(f, a(0, 0.35), 22);
  const dash = ease(f, a(1, 0.1), 14);
  const l2 = ease(f, a(2, 0.15), 10);
  const diag = ease(f, a(3, 0.05), 20);
  const sw = ease(f, a(3, 0.4), 20) * (1 - ease(f, a(5, 0), 14));
  const pulseX = 1 + 0.8 * bump(f, a(3, 0.6), a(3, 0.95));
  const l4 = ease(f, a(4, 0.1), 10);
  const f8 = ease(f, a(8, 0.1), 14);
  const f9 = ease(f, a(9, 0.1), 14);
  const mt: Mp = (p) => {
    const q = m1(p);
    return [q[0] - 40 * sl, q[1] + 40 * sl];
  };
  return (
    <>
      <Stage>
        <Base patch={0.2} fa={0.04} fb={0.04} />
        <Pg pts={[PB, PX, PM]} fill={C.amber} fo={0.55} />
        <Pg pts={[PA, PB, PX]} fill="none" stroke={C.ink} w={7} op={abx * (1 - f8 * 0)} dash="14 10" />
        <Pg pts={[PA, PB, PX]} fill={C.primary} fo={0.3 * f8 * (1 - f9)} />
        <Pg pts={[PA, PB, PM]} m={mt} fill={C.primary} fo={0.45 * abx} op={1 - sl} />
        <Pg pts={[PA, PB, PM]} fill={C.primary} fo={0.4 * f9} />
        <Dt p={PM} /><Dt p={PX} r={11 * pulseX} />
        <Lb p={PM} dx={-48} dy={18} text="M" size={52} />
        <Lb p={PX} dx={-9} dy={-56} text="X" size={52} />
        <Sg a={PX} b={FT} color={C.red} w={7} dash="14 10" p={dash} />
        <Dt p={FT} r={8} op={dash} />
        <Lb p={mix(PA, FT, 0.5)} dy={36} text="d" color={C.red} op={dash} />
        <Lb p={mix(FT, PB, 0.5)} dy={36} text="h" color={C.red} op={l4} />
        <Lb p={mix(FT, PX, 0.5)} dx={-30} dy={0} text="h" color={C.red} op={dash} />
        <Ac v={PA} a={PB} b={PE} r={70} color={C.primary} op={l2} />
        <Lb p={PA} dx={112} dy={-24} text="60°" color={C.primary} size={48} op={l2} />
        <Sg a={PE} b={[0.5, 0]} color={C.primary} w={5} dash="10 8" op={ease(f, a(2, 0.4), 10) * (1 - ease(f, a(5, 0), 10))} />
        <Sg a={PB} b={PD} color={C.ink} w={6} dash="16 12" p={diag} />
        <Pg pts={[PB, PC, PF]} fill="none" stroke={C.green} w={7} dash="14 10" op={sw * 0.9} />
        <Pg pts={[PA, PB, PE]} fill="none" stroke={C.violet} w={7} dash="14 10" op={sw * 0.9} />
        <Ac v={PB} a={PA} b={PD} r={90} color={C.ink} op={l4} />
        <Lb p={PB} dx={-150} dy={-45} text="45°" size={48} op={l4} />
      </Stage>
      <Eq y={105} start={a(0, 0.45)} tex="\tfrac12\text{ patch} = ABX - ABM" size={56} color={C.amber} />
      <Eq y={200} start={a(2, 0.4)} end={a(5, 0)} tex="\text{to E: across } \tfrac12,\ \text{up } \dfrac{\sqrt3}{2}" size={46} />
      <Eq y={350} start={a(2, 0.6)} end={a(5, 0)} tex="\text{to X: across } d,\ \text{up } \sqrt3\, d" size={46} />
      <Eq y={440} start={a(2, 0.8)} end={a(7, 0)} tex="h = \sqrt3\, d" size={54} color={C.red} />
      <Eq y={530} start={a(4, 0.5)} end={a(7, 0)} tex="d + h = 1" size={54} />
      <Eq y={200} start={a(5, 0.2)} end={a(7, 0)} tex="\sqrt3\, d + d = 1" size={54} />
      <Eq y={285} start={a(5, 0.6)} end={a(7, 0)} tex="(1 + \sqrt3)\, d = 1" size={54} />
      <Eq y={620} start={a(6, 0.1)} end={a(7, 0)} tex="(\sqrt3 - 1)(1 + \sqrt3)\, d = \sqrt3 - 1" size={52} />
      <Eq y={705} start={a(6, 0.55)} end={a(7, 0)} tex="(3 - 1)\, d = 2d" size={54} />
      <Eq y={200} start={a(7, 0.1)} end={a(8, 0)} tex="d = \dfrac{\sqrt3 - 1}{2}" size={54} />
      <Eq y={340} start={a(7, 0.45)} end={a(8, 0)} tex="h = 1 - d = \dfrac22 - \dfrac{\sqrt3 - 1}{2}" size={52} />
      <Eq y={490} start={a(7, 0.6)} end={a(8, 0)} tex="= \dfrac{3 - \sqrt3}{2}" size={54} color={C.red} />
      <Eq y={190} start={a(8, 0.15)} end={a(10, 0)} tex="ABX = \tfrac12 \times 1 \times h = \dfrac{3 - \sqrt3}{4}" size={52} />
      <Eq y={340} start={a(9, 0.15)} end={a(10, 0)} tex="ABM = \tfrac12 \times \tfrac12 \times \dfrac{\sqrt3}{2} = \dfrac{\sqrt3}{8}" size={52} />
      <Eq y={190} start={a(10, 0.1)} tex="\dfrac{3 - \sqrt3}{4} - \dfrac{\sqrt3}{8} = \dfrac{6 - 2\sqrt3}{8} - \dfrac{\sqrt3}{8}" size={48} />
      <Eq y={340} start={a(10, 0.4)} tex="= \dfrac{6 - 3\sqrt3}{8}" size={52} />
      <Eq y={480} start={a(10, 0.65)} tex="\times 2 = \dfrac{6 - 3\sqrt3}{4}" size={56} color={C.green} />
      <Tag x={990} y={650} color={C.primary} start={a(11, 0.1)} size={44}>know the slopes? → subtract triangles</Tag>
    </>
  );
};

// ----- traps -----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const l0 = ease(f, a(0, 0.1), 14);
  const tipH = ease(f, a(0, 0.5), 14);
  const showD = ease(f, a(0, 0), 8) * (1 - ease(f, a(2, 0) - 4, 10));
  const mxg = bump(f, a(2, 0.15), a(2, 0.8));
  const eOp = ease(f, a(2, 0), 8) * (1 - ease(f, a(3, 0) - 4, 10));
  const aOp = ease(f, a(3, 0), 8) * (1 - ease(f, a(4, 0) - 4, 10));
  const cOp = ease(f, a(4, 0), 8);
  const wedge = ease(f, a(4, 0.35), 20);
  const half = ease(f, a(4, 0.8), 16);
  const hatch = 'tipHatch';
  return (
    <>
      <Stage>
        <defs>
          <pattern id={hatch} width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={16} height={16} fill="rgba(239,67,67,0.12)" />
            <line x1={0} y1={0} x2={0} y2={16} stroke={C.red} strokeWidth={6} />
          </pattern>
        </defs>
        <Base patch={0.2} />
        {/* D */}
        <g opacity={showD}>
          <Pg pts={[PE, PB, PM]} fill={C.primary} fo={0.35 * l0} />
          <Pg pts={[PE, PP, PX]} fill={`url(#${hatch})`} fo={tipH} />
          <Pg pts={[PB, PP, PX, PM]} stroke={C.ink} w={6} dash="10 8" op={ease(f, a(1, 0.4), 12)} />
        </g>
        {/* E */}
        <Sg a={PM} b={PX} color={C.red} w={14} op={eOp} />
        <Sg a={PM} b={PX} color={C.amber} w={34} op={0.6 * mxg * eOp} />
        <Lb p={mix(PM, PX, 0.5)} dx={52} dy={8} text="MX" color={C.red} op={eOp} />
        {/* A */}
        <Pg pts={[PA, PD, PX]} fill={C.red} fo={0.3} op={aOp} />
        <Sg a={PX} b={[0, PX[1]]} color={C.red} w={6} dash="12 10" op={aOp} />
        <Lb p={[PX[0] / 2, PX[1]]} dy={-34} text="d" color={C.red} op={aOp} />
        <Lb p={[0, 0.5]} dx={-78} dy={0} text="1" color={C.red} op={aOp} size={48} />
        {/* C */}
        <g opacity={cOp}>
          <Sg a={PF} b={W1} color={C.red} w={7} dash="12 10" p={ease(f, a(4, 0.1), 16)} />
          <Sg a={PE} b={W2} color={C.red} w={7} dash="12 10" p={ease(f, a(4, 0.1), 16)} />
          <Pg pts={[PB, W1, PD, W2]} fill={C.red} fo={0.25 * wedge * (1 - half)} stroke={C.red} w={6} op={wedge * (1 - half)} />
          <Pg pts={[PB, W1, PD]} fill={C.red} fo={0.3 * half} stroke={C.red} w={6} op={half} />
          <Sg a={PB} b={PD} color={C.ink} w={6} dash="14 10" op={ease(f, a(4, 0.75), 12)} />
        </g>
      </Stage>
      {/* D card */}
      <Tag x={990} y={100} color={C.red} start={a(0, 0)} end={a(2, 0) - 6} size={50}>Choice D</Tag>
      <Eq y={185} start={a(0, 0.3)} end={a(2, 0) - 6} tex="\tfrac12 \times \tfrac12 \times \dfrac{\sqrt3}{2} = \dfrac{\sqrt3}{8}" size={54} />
      <Tag x={430} y={140} color={C.red} start={a(0, 0.5)} end={a(2, 0) - 6} size={36}>cut this off</Tag>
      <Eq y={370} start={a(1, 0.15)} end={a(2, 0) - 6} tex="\dfrac{\sqrt3}{8} < \dfrac28 = \dfrac14" size={54} />
      <Eq y={530} start={a(1, 0.35)} end={a(2, 0) - 6} tex="\text{because } \sqrt3 < 2" size={52} />
      <div style={{ opacity: 1 - ease(f, a(2, 0) - 6, 10) }}>
        <MoreLess x={1010} y={670} start={a(1, 0.5)} ok={a(1, 0.7)} />
      </div>
      {/* E card */}
      <Tag x={990} y={100} color={C.red} start={a(2, 0)} end={a(3, 0) - 6} size={50}>Choice E</Tag>
      <Eq y={200} start={a(2, 0.2)} end={a(3, 0) - 6} tex="MX = \sqrt3 - \tfrac32 = \dfrac{2\sqrt3 - 3}{2}" size={54} />
      <Tag x={990} y={330} color={C.red} start={a(2, 0.5)} end={a(3, 0) - 6} size={44}>a length, not an area</Tag>
      <Tag x={990} y={430} color={C.red} start={a(2, 0.75)} end={a(3, 0) - 6} size={44}>× BM is missing</Tag>
      {/* A card */}
      <Tag x={990} y={100} color={C.red} start={a(3, 0)} end={a(4, 0) - 6} size={50}>Choice A</Tag>
      <Note x={990} y={200} start={a(3, 0.2)} end={a(4, 0) - 6} size={46}>triangle ADX: base AD = 1</Note>
      <Eq y={290} start={a(3, 0.45)} end={a(4, 0) - 6} tex="\tfrac12 \times 1 \times \dfrac{\sqrt3 - 1}{2} = \dfrac{\sqrt3 - 1}{4}" size={54} />
      {/* C card */}
      <Tag x={990} y={100} color={C.red} start={a(4, 0)} size={50}>Choice C</Tag>
      <Eq y={190} start={a(4, 0.3)} tex="1 - 2 \times \left(\tfrac12 \times 1 \times \dfrac{\sqrt3}{3}\right)" size={52} />
      <Eq y={370} start={a(4, 0.45)} tex="= 1 - \dfrac{\sqrt3}{3}" size={54} />
      <Eq y={520} start={a(4, 0.8)} tex="\tfrac12 \times \left(1 - \dfrac{\sqrt3}{3}\right) = \dfrac{3 - \sqrt3}{6}" size={54} />
    </>
  );
};

// ----- variant -----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const un = ease(f, a(1, 0.15), 18);
  return (
    <>
      <Stage>
        <Base patch={0} />
        <Pg pts={UNION} fill={C.amber} fo={0.7 * un} stroke={C.ink} w={9} op={un} />
        <Lb p={[0.5, 0]} dy={38} size={46} text="2" op={ease(f, a(0, 0.2), 8)} />
      </Stage>
      <QCard y={110}>
        Now the square has side length <b>2</b>, with the same two triangles inside. What is the <b>total area</b> that the two triangles cover together?
      </QCard>
      <Tag x={990} y={420} color={C.violet} start={a(1, 0.2)} size={56}>Area = ?</Tag>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const mk = ease(f, a(1, 0), 12);
  const dark = ease(f, a(4, 0.05), 16);
  return (
    <>
      <Stage>
        <Base patch={0.25 + 0.65 * dark} patchColor={dark > 0.5 ? '#c27a00' : C.amber} fa={0.1} fb={0.1} />
        <Lb p={[0.5, 0]} dy={38} size={46} text="2" />
        <Dt p={PM} op={mk} /><Dt p={PP} op={mk} /><Dt p={PX} op={mk} />
        <Lb p={PM} dx={-48} dy={18} text="M" size={52} op={mk} />
        <Lb p={PP} dx={14} dy={-50} text="P" size={52} op={mk} />
        <Lb p={PX} dx={-37} dy={-37} text="X" size={52} op={mk} />
        <Ra v={PM} a={PB} b={PE} s={34} op={mk} />
        <Ra v={PP} a={PB} b={PF} s={34} op={mk} />
      </Stage>
      <Eq y={115} start={a(0, 0.15)} tex="\text{each: } \tfrac12 \times 2 \times \sqrt3 = \sqrt3" size={54} />
      <Eq y={200} start={a(1, 0.2)} tex="BM = \sqrt3,\quad EP = 2 - \sqrt3" size={54} />
      <Eq y={285} start={a(2, 0.1)} tex="XE = 4 - 2\sqrt3" size={54} />
      <Eq y={370} start={a(2, 0.5)} tex="MX = 1 - (4 - 2\sqrt3)" size={54} />
      <Eq y={450} start={a(2, 0.7)} tex="= 2\sqrt3 - 3" size={54} />
      <Eq y={550} start={a(3, 0.2)} tex="\sqrt3 \times (2\sqrt3 - 3) = 6 - 3\sqrt3" size={54} />
      <Eq y={650} start={a(4, 0.35)} tex="\sqrt3 + \sqrt3 - (6 - 3\sqrt3)" size={54} />
      <Eq y={735} start={a(4, 0.5)} tex="= 5\sqrt3 - 6" size={58} color={C.green} />
      <Tag x={750} y={470} color={C.red} start={a(4, 0.3)} end={a(4, 0.55)} size={44}>×2</Tag>
      <Tag x={750} y={470} color={C.primary} start={a(4, 0.55)} size={44}>×1</Tag>
      <Badge x={1380} y={728} start={a(4, 0.8)} size={56}>5√3 − 6</Badge>
      <Chime start={a(4, 0.92)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const u1 = foldU(f, a(0, 0.04), a(0, 0.3));
  const u2 = foldU(f, a(0, 0.34), a(0, 0.62));
  const u3 = foldU(f, a(0, 0.66), a(0, 0.96));
  const l1 = ease(f, a(1, 0.1), 12);
  return (
    <>
      <Stage>
        <Base patch={0.3} />
        <Sg a={PB} b={PX} color={C.ink} w={7} dash="14 10" />
        <Fold pts={[PA, PB, PM]} q={PB} r={PF} u={u1} fill={C.primary} fo={0.5} op={f < a(0, 0.32) ? 1 : 0} />
        <Fold pts={[PC, PB, PP]} q={PB} r={PE} u={u2} fill={C.violet} fo={0.5} op={f >= a(0, 0.32) && f < a(0, 0.64) ? 1 : 0} />
        <Fold pts={[PB, PP, PX]} q={PB} r={PX} u={u3} fill={C.amber} fo={0.6} op={f >= a(0, 0.64) && f < a(1, 0) ? 1 : 0} />
        <Dt p={PM} /><Dt p={PP} /><Dt p={PX} />
        <Lb p={PM} dx={-48} dy={18} text="M" size={52} />
        <Lb p={PP} dx={14} dy={-50} text="P" size={52} />
        <Lb p={PX} dx={-37} dy={-37} text="X" size={52} />
        <Ra v={PM} a={PB} b={PE} s={34} op={l1} />
        <Ra v={PP} a={PB} b={PF} s={34} op={l1} />
        <Sg a={PB} b={PM} color={C.blue} w={14} op={l1} />
        <Sg a={PB} b={PP} color={C.blue} w={14} op={l1} />
        <Sg a={PM} b={PX} color={C.red} w={14} op={l1} />
        <Sg a={PP} b={PX} color={C.red} w={14} op={l1} />
      </Stage>
      <Tag x={990} y={160} color={C.amber} start={a(1, 0.05)} size={54}>kite, two right angles</Tag>
      <Eq y={300} start={a(1, 0.4)} tex="\text{long side} \times \text{short side}" size={54} />
      <Eq y={400} start={a(1, 0.65)} tex="= BM \times MX" size={58} color={C.green} />
      <Note x={990} y={140} start={a(0, 0.1)} end={a(1, 0) - 4} size={50} color={C.ink}>mirror line → equal halves</Note>
      <SignOff start={a(2, 0.1)} text="You have got this!" />
      <Confetti x={960} y={380} start={a(2, 0.2)} seed={25} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  'sol1-mirror': SolMirror,
  'sol1-kite': SolKite,
  'sol1-lengths': SolLengths,
  'sol1-finish': SolFinish,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): both triangles, the shared patch solid amber with a "?", no letters, no answer.
export const Thumb: React.FC = () => {
  const q = [PB, PP, PX, PM].map((p) => mT(p));
  const cx = q.reduce((s, p) => s + p[0], 0) / 4;
  const cy = q.reduce((s, p) => s + p[1], 0) / 4;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['More', <span key="b">than <span style={{ color: C.red }}>¼</span>?</span>]}>
      <svg viewBox="0 0 680 700" style={{ width: '100%', height: '100%' }}>
        <Pg pts={[PA, PB, PC, PD]} m={mT} fill="#fff" stroke={C.ink} w={9} />
        <Pg pts={[PA, PB, PE]} m={mT} fill={C.primary} fo={0.1} stroke={C.primary} w={14} />
        <Pg pts={[PB, PC, PF]} m={mT} fill={C.violet} fo={0.1} stroke={C.violet} w={14} />
        <Pg pts={[PB, PP, PX, PM]} m={mT} fill={C.amber} fo={1} />
        <Pg pts={[PA, PB, PE]} m={mT} stroke={C.primary} w={14} />
        <Pg pts={[PB, PC, PF]} m={mT} stroke={C.violet} w={14} />
        <text x={cx - 14} y={cy + 14} fontFamily={NUNITO} fontWeight={900} fontSize={120} textAnchor="middle" dominantBaseline="middle" fill={C.ink}>?</text>
      </svg>
    </ThumbFrame>
  );
};
