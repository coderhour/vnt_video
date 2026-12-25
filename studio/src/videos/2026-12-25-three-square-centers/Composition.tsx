import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-three-square-centers';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = '#0cc281'; // given triangle
const PUR = C.violet; // triangle of centers
const ORG = '#f59e0b'; // steps
const BLU = '#3c83f6';
const TEAL = '#14b8a6';
const RED = C.red;
const OK = C.green;
const GREY = '#aab1c2';

// ---------- geometry (maths coordinates, y up; see verify.py and brief.md) ----------
const mk = (ox: number, oy: number, u: number) => (p: Pt): Pt => [ox + u * p[0], oy - u * p[1]];
const M = mk(280, 585, 33);
const V = mk(280, 560, 28);
const O0: Pt = [0, 0], A0: Pt = [8, 0], B0: Pt = [0, 6], P0: Pt = [4, -4], Q0: Pt = [-3, 3], R0: Pt = [7, 7], M0: Pt = [4, 3];
const SQP: Pt[] = [[0, 0], [8, 0], [8, -8], [0, -8]];
const SQQ: Pt[] = [[0, 0], [0, 6], [-6, 6], [-6, 0]];
const SQR: Pt[] = [[8, 0], [14, 8], [6, 14], [0, 6]];
const TRI: Pt[] = [O0, A0, B0];
const PURT: Pt[] = [P0, Q0, R0];
const COPIES: Pt[][] = [[[8, 0], [14, 0], [14, 8]], [[14, 8], [14, 14], [6, 14]], [[6, 14], [0, 14], [0, 6]]];
const BIG: Pt[] = [[0, 0], [14, 0], [14, 14], [0, 14]];
// variant: legs 10 and 6
const VSQP: Pt[] = [[0, 0], [10, 0], [10, -10], [0, -10]];
const VSQR: Pt[] = [[10, 0], [16, 10], [6, 16], [0, 6]];
const VTRI: Pt[] = [[0, 0], [10, 0], [0, 6]];
const VP: Pt = [5, -5], VQ: Pt = [-3, 3], VR: Pt = [8, 8];
const VBIG: Pt[] = [[0, 0], [16, 0], [16, 16], [0, 16]];

const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));
const T = (s: string, size = 52, color?: string) => <Tex tex={s} size={size} color={color} />;
const col = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const D = '^\\circ';

// ---------- drawing helpers ----------
const Pg: React.FC<{ pts: Pt[]; color?: string; fill?: string; fo?: number; w?: number; o?: number; dash?: string }> = ({ pts, color = 'none', fill = 'none', fo = 1, w = 4, o = 1, dash }) =>
  o <= 0 ? null : (
    <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={fill} fillOpacity={fo} stroke={color} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={o} />
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Arr: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; p?: number }> = ({ a, b, color, w = 7, o = 1, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  const d = unit(sub(b, a));
  const n: Pt = [-d[1], d[0]];
  const h1 = sub(sub(e, mul(d, 22)), mul(n, 12));
  const h2 = add(sub(e, mul(d, 22)), mul(n, 12));
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} />
      <path d={`M ${h1.join(' ')} L ${e.join(' ')} L ${h2.join(' ')}`} />
    </g>
  );
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const TexL: React.FC<{ p: Pt; tex: string; color?: string; size?: number; o?: number; w?: number }> = ({ p, tex, color = C.ink, size = 52, o = 1, w = 340 }) =>
  o <= 0 ? null : (
    <foreignObject x={p[0] - w / 2} y={p[1] - 70} width={w} height={140} opacity={o} style={{ pointerEvents: 'none' }}>
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap', textShadow: `0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 4px ${C.bg}, 0 0 8px ${C.bg}` }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </foreignObject>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 40, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.56 + 40;
  const h = size * 1.15 + 18;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.2} fill={bg} />
      <text x={0} y={0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = PUR, r = 10, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r * (0.4 + 0.6 * Math.min(1, o))} fill={color} stroke="#fff" strokeWidth={3} opacity={Math.min(1, o)} />;

/** Right-angle mark at v between unit directions u1 and u2 (px). */
const RA: React.FC<{ v: Pt; u1: Pt; u2: Pt; s?: number; color?: string; o?: number; w?: number }> = ({ v, u1, u2, s = 24, color = C.ink, o = 1, w = 4 }) => {
  if (o <= 0) return null;
  const a = add(v, mul(u1, s)), b = add(a, mul(u2, s)), c = add(v, mul(u2, s));
  return <path d={`M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')}`} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeLinejoin="round" />;
};

/** Arc at v (px) from maths angle a0 to a1 (degrees, y up). */
const ArcP: React.FC<{ v: Pt; a0: number; a1: number; r: number; color: string; o?: number; w?: number }> = ({ v, a0, a1, r, color, o = 1, w = 6 }) => {
  if (o <= 0) return null;
  const pt = (a: number): Pt => [v[0] + r * Math.cos((a * Math.PI) / 180), v[1] - r * Math.sin((a * Math.PI) / 180)];
  const s = pt(a0), e = pt(a1);
  return <path d={`M ${s.join(' ')} A ${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 0 : 1} ${e.join(' ')}`} fill="none" stroke={color} strokeWidth={w} opacity={o} strokeLinecap="round" />;
};

/** Short tick across the middle of a segment (px). */
const Tick: React.FC<{ a: Pt; b: Pt; color: string; o?: number; n?: number }> = ({ a, b, color, o = 1, n = 1 }) => {
  if (o <= 0) return null;
  const m = lerp(a, b, 0.5);
  const d = unit(sub(b, a));
  const nn: Pt = [-d[1], d[0]];
  return (
    <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o}>
      {range(n).map((i) => {
        const c = add(m, mul(d, (i - (n - 1) / 2) * 12));
        const p = add(c, mul(nn, 14)), q = sub(c, mul(nn, 14));
        return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />;
      })}
    </g>
  );
};

const GridLines: React.FC<{ m: (p: Pt) => Pt; x0: number; x1: number; y0: number; y1: number; o: number }> = ({ m, x0, x1, y0, y1, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      {range(x1 - x0 + 1).map((i) => { const a = m([x0 + i, y0]), b = m([x0 + i, y1]); return <line key={`x${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={x0 + i === 0 ? C.muted : '#dde1ec'} strokeWidth={x0 + i === 0 ? 4 : 1.5} />; })}
      {range(y1 - y0 + 1).map((i) => { const a = m([x0, y0 + i]), b = m([x1, y0 + i]); return <line key={`y${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={y0 + i === 0 ? C.muted : '#dde1ec'} strokeWidth={y0 + i === 0 ? 4 : 1.5} />; })}
    </g>
  );

// ---------- html helpers ----------
const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 900, y, w = 940, start, out, border, children, size = 46 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 900, size = 54, color = C.ink, out }) => {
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = ['24', '36', '48', '49', '50'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; hi?: number; hiStart?: number; out?: number }> = ({ x, y, start, hi, hiStart = 0, out }) => {
  const f = useCurrentFrame();
  const g = hi === undefined ? 0 : ease(f, hiStart, 10);
  const oo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: oo }}>
      {CH.map((v, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), background: i === hi && g > 0.5 ? OK : C.card, color: i === hi && g > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 22px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ fontSize: 34, marginRight: 10, opacity: 0.6 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </div>
  );
};

// ---------- the main figure ----------
type FigP = { sq?: number; hi?: [number, number, number]; tri?: number; triW?: number; triFill?: number; dots?: number | [number, number, number]; pur?: number; purW?: number; purO?: number; lab?: number; leg?: number; ra?: number };
const Fig: React.FC<FigP> = ({ sq = 1, hi = [0, 0, 0], tri = 1, triW = 8, triFill = 0.18, dots = 1, pur = 0, purW = 8, purO = 1, lab = 1, leg = 1, ra = 1 }) => {
  const dd: [number, number, number] = Array.isArray(dots) ? dots : [dots, dots, dots];
  return (
    <>
      {[SQP, SQQ, SQR].map((s, i) => (
        <Pg key={i} pts={s.map(M)} color={hi[i] > 0.05 ? ORG : GREY} w={3 + 7 * hi[i]} fill={hi[i] > 0.05 ? ORG : '#8a91a0'} fo={0.08 + 0.14 * hi[i]} o={sq} />
      ))}
      <Pg pts={TRI.map(M)} color={GRN} fill={GRN} fo={triFill} w={triW} o={tri} />
      <RA v={M(O0)} u1={[1, 0]} u2={[0, -1]} s={26} o={ra * tri} />
      <Poly pts={PURT.map(M)} progress={pur} color={PUR} width={purW} fill={PUR} fillOpacity={0.16} opacity={purO} />
      {[P0, Q0, R0].map((p, i) => <Dot key={i} p={M(p)} o={dd[i]} />)}
      <Lbl p={M([8.9, 0.9])} text="A" o={lab} />
      <Lbl p={M([-0.9, 6.9])} text="B" o={lab} />
      <Lbl p={M([-1, -1])} text="C" o={lab} />
      <Lbl p={M([4, 1])} text="8" color={GRN} o={leg * tri} />
      <Lbl p={M([0.95, 3])} text="6" color={GRN} o={leg * tri} />
    </>
  );
};

const VFig: React.FC<{ lab?: number; dots?: number; purO?: number; lines?: number }> = ({ lab = 1, dots = 0, purO = 0, lines = 0 }) => (
  <>
    <Pg pts={VSQP.map(V)} color={GREY} fill="#8a91a0" fo={0.08} w={3} />
    <Pg pts={[[0, 0], [0, 6], [-6, 6], [-6, 0]].map((p) => V(p as Pt))} color={GREY} fill="#8a91a0" fo={0.08} w={3} />
    <Pg pts={VSQR.map(V)} color={GREY} fill="#8a91a0" fo={0.08} w={3} />
    <Pg pts={VTRI.map(V)} color={GRN} fill={GRN} fo={0.18} w={8} />
    <RA v={V([0, 0])} u1={[1, 0]} u2={[0, -1]} s={24} />
    <Pg pts={[VP, VQ, VR].map(V)} color={PUR} fill={PUR} fo={0.16} w={8} o={purO} />
    {[VP, VQ, VR].map((p, i) => <Dot key={i} p={V(p)} o={dots} />)}
    {[VP, VQ, VR].map((p, i) => <Seg key={i} a={V([0, 0])} b={V(p)} color={PUR} w={7} o={lines} />)}
    <Lbl p={V([5, 1.2])} text="10" color={GRN} o={lab} />
    <Lbl p={V([1.1, 3])} text="6" color={GRN} o={lab} />
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const pl = pulse(f, c(0, 0.3), c(0, 0.52));
  const jump = ease(f, c(0, 0.62), 8);
  return (
    <>
      <div style={{ position: 'absolute', left: 900, top: 250, width: 900, textAlign: 'center', fontSize: 240, fontWeight: 900, color: RED, opacity: ease(f, c(0, 0.3), 8) * (1 - jump) }}>24?</div>
      <div style={{ position: 'absolute', left: 900, top: 230, width: 900, textAlign: 'center', fontSize: 280, fontWeight: 900, color: PUR, opacity: jump, transform: `scale(${0.8 + 0.2 * jump})` }}>?</div>
      <div style={{ position: 'absolute', left: 900, top: 560, width: 900, textAlign: 'center', fontSize: 64, fontWeight: 800, color: PUR, opacity: jump }}>a different triangle</div>
      <Stage>
        <Fig tri={1 - 0.45 * jump} triW={8 + 7 * pl} triFill={0.18 + 0.25 * pl} pur={1} purW={5 + 9 * jump} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hi = (i: number): [number, number, number] => {
    const v = pulse(f, c(1, 0.05 + 0.3 * i), c(1, 0.3 + 0.3 * i));
    return [i === 0 ? v : 0, i === 1 ? v : 0, i === 2 ? v : 0];
  };
  const h: [number, number, number] = [hi(0)[0], hi(1)[1], hi(2)[2]];
  return (
    <>
      <Card x={880} y={110} w={980} size={44} start={4}>
        A right triangle has legs <Mark on={c(0, 0.6)}>8</Mark> and <Mark on={c(0, 0.8)}>6</Mark>. <Mark on={c(1, 0.2)}>A square is drawn outward on each side.</Mark>{' '}
        <Mark on={c(2, 0.2)}>Join the centers of the three squares.</Mark> What is the area of the new triangle?
      </Card>
      <ChoiceRow x={880} y={470} start={(i) => c(3, 0.15 + 0.12 * i)} />
      <Stage>
        <Fig hi={h} dots={ease(f, c(2, 0.3), 10)} pur={ease(f, c(2, 0.45), 30)} lab={ease(f, 8, 8)} />
        <Tag p={[1280, 640]} text="area = ?" bg={PUR} size={56} o={ease(f, c(2, 0.75), 8)} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hq = ease(f, c(1, 0.05), 10);
  return (
    <>
      <Card y={170} start={c(0, 0.2)} border={GRN} size={52}>given: this right triangle</Card>
      <Card y={330} start={c(0, 0.6)} border={PUR} size={52}>find: the purple triangle's area = ?</Card>
      <Card y={520} start={c(1, 0.15)} border={ORG} size={52}>the tilted square: where is its center?</Card>
      <Stage>
        <Fig sq={1} hi={[0, 0, hq]} tri={1} triW={8 + 5 * win(f, c(0, 0.1), c(0, 0.5))} dots={[1, 1, 1]} pur={1} purW={5 + 6 * win(f, c(0, 0.5), c(1, 0))} />
        <Lbl p={M([7, 9.2])} text="?" color={ORG} size={96} o={hq} />
        <circle cx={M(R0)[0]} cy={M(R0)[1]} r={18 + 6 * pulse(f, c(1, 0.4), c(1, 0.8))} fill="none" stroke={ORG} strokeWidth={6} opacity={hq} />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 880, top: 110, width: 980, textAlign: 'center', fontSize: 46, fontWeight: 800, ...fadeUp(f, 6) }}>
        Area of the triangle of centers?
      </div>
      <ChoiceRow x={880} y={200} start={(i) => 10 + 3 * i} />
      <Countdown scene={scene} seconds={5} x={1390} y={590} tick={TICK} />
      <Stage>
        <Fig dots={1} pur={1} />
      </Stage>
    </>
  );
};

const Easy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = ease(f, c(0, 0.25), 14);
  const lo = win(f, c(1, 0), c(2, 0));
  const le = win(f, c(2, 0));
  const p1 = ease(f, c(1, 0.25), 14), p2 = ease(f, c(1, 0.5), 14), p3 = ease(f, c(2, 0.2), 14), p4 = ease(f, c(2, 0.45), 14);
  return (
    <>
      <Card y={150} start={c(0, 0.5)} border={GRN} size={50}><span style={{ color: C.muted }}>right-angle corner </span>{T('(0,\\,0)', 56)}</Card>
      <Card y={300} start={c(1, 0.65)} border={BLU} size={50}><span style={{ color: C.muted }}>square below </span>{T('(4,\\,-4)', 56)}</Card>
      <Card y={450} start={c(2, 0.65)} border={BLU} size={50}><span style={{ color: C.muted }}>square on the left </span>{T('(-3,\\,3)', 56)}</Card>
      <Stage>
        <GridLines m={M} x0={-6} x1={14} y0={-8} y1={14} o={g} />
        <Fig hi={[lo, le, 0]} dots={[ease(f, c(1, 0.7), 8), ease(f, c(2, 0.7), 8), 0]} lab={0} />
        <TexL p={M([-2.4, -1.3])} tex="(0,\,0)" o={ease(f, c(0, 0.5), 8)} size={48} w={200} />
        <Seg a={M(O0)} b={M([4, 0])} color={BLU} w={8} dash="14 12" p={p1} />
        <Seg a={M([4, 0])} b={M(P0)} color={BLU} w={8} dash="14 12" p={p2} />
        <Lbl p={M([2, -0.9])} text="4" color={BLU} o={p1} />
        <Lbl p={M([4.9, -2])} text="4" color={BLU} o={p2} />
        <TexL p={M([4, -5.5])} tex="(4,\,-4)" o={ease(f, c(1, 0.7), 8)} size={48} w={200} />
        <Seg a={M(O0)} b={M([-3, 0])} color={BLU} w={8} dash="14 12" p={p3} />
        <Seg a={M([-3, 0])} b={M(Q0)} color={BLU} w={8} dash="14 12" p={p4} />
        <Lbl p={M([-1.5, 0.9])} text="3" color={BLU} o={p3} />
        <Lbl p={M([-3.9, 1.5])} text="3" color={BLU} o={p4} />
        <TexL p={M([-2.4, 4.4])} tex="(-3,\,3)" o={ease(f, c(2, 0.7), 8)} size={48} w={200} />
      </Stage>
    </>
  );
};

const Tilted: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const m = M(M0);
  const s0 = ease(f, c(0, 0.15), 10);
  const a1 = ease(f, c(0, 0.3), 14), a2 = ease(f, c(0, 0.55), 14);
  const l0 = 1 - ease(f, c(1, 0.1), 10);
  // orange step triangle (M, (0,3), B) and its quarter turn about M (clockwise on screen)
  const stepPts: Pt[] = [M0, [0, 3], B0];
  const rot = 90 * ease(f, c(3, 0.45), 40);
  const stepO = win(f, c(1, 0.05));
  const ghost = win(f, c(4, 0.05)) * 0.35;
  const newLab = win(f, c(4, 0.3));
  const oldLab = win(f, c(1, 0.3), c(3, 0.4));
  const half = win(f, c(2, 0.1));
  const ra = win(f, c(3, 0.1));
  const rDot = ease(f, c(2, 0.7), 8);
  return (
    <>
      <Card y={150} start={c(1, 0.5)} out={c(2, 0)} border={ORG} size={52}>4 left, 3 up</Card>
      <Card y={150} start={c(2, 0.4)} out={c(3, 0)} border={ORG} size={52}>half the side</Card>
      <Card y={150} start={c(3, 0.15)} out={c(4, 0)} border={ORG} size={52}>a quarter turn</Card>
      <Card y={150} start={c(4, 0.3)} out={c(5, 0)} border={ORG} size={52}>3 right, 4 up</Card>
      <Eq y={150} tex="4 + 3 = 7" start={c(5, 0.15)} size={64} />
      <Eq y={280} tex="3 + 4 = 7" start={c(5, 0.4)} size={64} />
      <Stage>
        <GridLines m={M} x0={-6} x1={14} y0={-8} y1={14} o={1} />
        <Fig hi={[0, 0, 0]} dots={[1, 1, rDot]} lab={0} leg={0} />
        {/* L0: middle of the slanted side, 4 across and 3 up from the corner */}
        <Seg a={M(O0)} b={M([4, 0])} color={ORG} w={8} dash="14 12" p={a1} o={l0} />
        <Seg a={M([4, 0])} b={M(M0)} color={ORG} w={8} dash="14 12" p={a2} o={l0} />
        <Lbl p={M([2, 0.95])} text="4" color={ORG} o={a1 * l0} />
        <Lbl p={M([4.9, 1.5])} text="3" color={ORG} o={a2 * l0} />
        <Dot p={m} color={ORG} r={13} o={s0} />
        <TexL p={M([8.3, 3.7])} tex="(4,\,3)" o={a2} size={48} w={200} />
        {/* L1: the step from the middle to the top corner */}
        <g opacity={rot === 0 ? stepO : ghost}>
          <Pg pts={stepPts.map(M)} color={ORG} fill={ORG} fo={0.18} w={5} />
        </g>
        <Arr a={M(M0)} b={M([0, 3])} color={ORG} o={stepO * (rot === 0 ? 1 : 0)} />
        <Arr a={M([0, 3])} b={M(B0)} color={ORG} o={stepO * (rot === 0 ? 1 : 0)} />
        <Lbl p={M([2, 2.2])} text="4" color={ORG} o={oldLab} />
        <Lbl p={M([-0.9, 4.5])} text="3" color={ORG} o={oldLab} />
        {/* L2: half the side, ticks on both halves; a segment of the same length to the center */}
        <Tick a={M(B0)} b={M(M0)} color={ORG} o={half} />
        <Tick a={M(M0)} b={M(A0)} color={ORG} o={half} />
        <Seg a={M(M0)} b={M(R0)} color={ORG} w={8} dash="14 12" p={ease(f, c(2, 0.55), 14)} />
        <Tick a={M(M0)} b={M(R0)} color={ORG} o={ease(f, c(2, 0.85), 8)} />
        {/* L3: right angle, then the step turns clockwise 90 degrees about the middle */}
        <RA v={m} u1={unit(sub(M(A0), m))} u2={unit(sub(M(R0), m))} s={26} color={C.ink} o={ra} />
        <g transform={`rotate(${rot} ${m[0]} ${m[1]})`} opacity={rot > 0 ? stepO : 0}>
          <Pg pts={stepPts.map(M)} color={ORG} fill={ORG} fo={0.22} w={5} />
          <Arr a={M(M0)} b={M([0, 3])} color={ORG} />
          <Arr a={M([0, 3])} b={M(B0)} color={ORG} />
        </g>
        <Lbl p={M([2.9, 5.6])} text="4" color={ORG} o={newLab} />
        <Lbl p={M([5.6, 7.7])} text="3" color={ORG} o={newLab} />
        <TexL p={M([9.9, 6.0])} tex="(7,\,7)" o={win(f, c(5, 0.6))} size={52} w={220} color={PUR} />
      </Stage>
    </>
  );
};

const Box: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const sqO = 1 - ease(f, c(0, 0), 14);
  const bx = ease(f, c(0, 0.2), 20);
  const T1: Pt[] = [[-3, -4], [4, -4], [-3, 3]];
  const T2: Pt[] = [[-3, 7], [7, 7], [-3, 3]];
  const T3: Pt[] = [[7, -4], [7, 7], [4, -4]];
  const tn = (i: number) => win(f, c(i, 0.05));
  const t0 = ease(f, c(1, 0.5), 14);
  const bpts = [[-3, -4], [7, -4], [7, 7], [-3, 7]].map((p) => M(p as Pt));
  return (
    <>
      <Eq y={130} tex={'7 - (-3) = 10'} start={c(0, 0.4)} out={c(1, 0.05)} />
      <Eq y={235} tex={'7 - (-4) = 11'} start={c(0, 0.65)} out={c(1, 0.05)} />
      <Eq y={130} tex={'10 \\times 11 = 110'} start={c(1, 0.1)} />
      <Eq y={235} tex={`${col(BLU, '7 \\cdot 7 \\div 2 = 24.5')}`} start={c(2, 0.45)} />
      <Eq y={340} tex={`${col(ORG, '10 \\cdot 4 \\div 2 = 20')}`} start={c(3, 0.4)} />
      <Eq y={445} tex={`${col(TEAL, '3 \\cdot 11 \\div 2 = 16.5')}`} start={c(4, 0.45)} />
      <Eq y={560} tex={'24.5 + 20 + 16.5 = 61'} start={c(5, 0.35)} />
      <Eq y={670} tex={`${col(OK, '110 - 61 = 49')}`} start={c(6, 0.2)} size={66} />
      <ChoiceRow x={880} y={770} start={(i) => c(6, 0.45 + 0.04 * i)} hi={3} hiStart={c(6, 0.9)} />
      <Chime start={c(6, 0.88)} />
      <Stage>
        <GridLines m={M} x0={-6} x1={14} y0={-8} y1={14} o={0.55} />
        <Fig sq={sqO * 0.6} tri={0.6} pur={1} lab={0} leg={0} ra={0} dots={1} />
        <Pg pts={bpts} color={C.ink} w={5} dash="16 12" o={bx} />
        <Pg pts={T1.map(M)} fill={BLU} fo={0.3 + 0.2 * tn(2)} color={BLU} w={tn(2) * 5} o={t0} />
        <Pg pts={T2.map(M)} fill={ORG} fo={0.3 + 0.2 * tn(3)} color={ORG} w={tn(3) * 5} o={t0} />
        <Pg pts={T3.map(M)} fill={TEAL} fo={0.3 + 0.2 * tn(4)} color={TEAL} w={tn(4) * 5} o={t0} />
        <Lbl p={M([2, 8.3])} text="10" o={win(f, c(0, 0.5))} />
        <Lbl p={M([8.5, 1.5])} text="11" o={win(f, c(0, 0.65))} />
        <TexL p={M([-5, 3])} tex="(-3,\\,3)" color={PUR} size={44} w={320} o={win(f, c(0, 0.3))} />
        <TexL p={M([4, -5.6])} tex="(4,\\,-4)" color={PUR} size={44} w={320} o={win(f, c(0, 0.3))} />
        <TexL p={M([9, 7.8])} tex="(7,\\,7)" color={PUR} size={44} w={320} o={win(f, c(0, 0.3))} />
        <Lbl p={M([0.5, -4.7])} text="7" color={BLU} o={win(f, c(2, 0.2), c(3, 0))} />
        <Lbl p={M([-3.7, -0.5])} text="7" color={BLU} o={win(f, c(2, 0.2), c(3, 0))} />
        <Lbl p={M([-3.7, 5])} text="4" color={ORG} o={win(f, c(3, 0.2), c(4, 0))} />
        <Lbl p={M([5.5, -4.8])} text="3" color={TEAL} o={win(f, c(4, 0.2), c(5, 0))} />
      </Stage>
    </>
  );
};

/** The tilted square with its four triangles (maths coordinates). */
const BigPic: React.FC<{ o: number; orig?: boolean; pop3?: number[] }> = ({ o, orig = true, pop3 = [1, 1, 1] }) => (
  <g opacity={o}>
    <Pg pts={SQR.map(M)} color={GREY} w={4} fill="#8a91a0" fo={0.1} />
    {orig && <Pg pts={TRI.map(M)} color={GRN} fill={GRN} fo={0.38} w={6} />}
    {COPIES.map((p, i) => <Pg key={i} pts={p.map(M)} color={GRN} fill={GRN} fo={0.14} w={5} o={pop3[i]} />)}
  </g>
);

const Wrap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const cp = [0, 1, 2].map((i) => ease(f, c(1, 0.12 + 0.28 * i), 14));
  const sqFade = 1 - 0.7 * ease(f, c(1, 0), 14);
  const outline = ease(f, c(2, 0.12), 20);
  const rot = 180 * ease(f, c(3, 0.3), 45);
  const ctr = M(R0);
  const g4 = ease(f, c(4, 0.1), 12);
  // touching point A = (8, 0): sharp angle, 90, sharp angle make a straight edge
  const aP = M(A0);
  const ang = ease(f, c(2, 0.5), 14);
  const hide3 = 1 - ease(f, c(3, 0), 10);
  return (
    <>
      <Eq y={150} tex={`49 = 7 \\times 7 ${col(PUR, '\\ ?')}`} start={c(0, 0.2)} size={72} out={c(2, 0.3)} />
      <Eq y={150} tex={'8 + 6 = 14'} start={c(2, 0.5)} size={72} out={c(3, 0)} />
      <Card y={300} start={c(3, 0.1)} out={c(4, 0)} border={PUR} size={50}>a half turn: it lands on itself</Card>
      <Card y={300} start={c(4, 0.25)} border={PUR} size={50}>the same center as the big square</Card>
      <Stage>
        <g opacity={hide3}>
          <Fig sq={sqFade} hi={[0, 0, 0]} dots={[1, 1, 1]} pur={1} purO={1 - ease(f, c(1, 0), 10)} lab={0} leg={1 - ease(f, c(2, 0), 10)} />
          {COPIES.map((p, i) => (
            <Pg key={i} pts={p.map(M)} color={GRN} fill={GRN} fo={0.14} w={5} o={cp[i]} />
          ))}
          <Pg pts={BIG.map(M)} color={C.ink} w={6} o={outline} />
          <Lbl p={M([15.4, 4])} text="8" color={ORG} o={ang} />
          <Lbl p={M([15.4, 11])} text="6" color={ORG} o={ang} />
          <Seg a={M([14, 0])} b={M([14, 8])} color={ORG} w={9} o={ang} />
          <Seg a={M([14, 8])} b={M([14, 14])} color={BLU} w={9} o={ang} />
          <ArcP v={aP} a0={143.13} a1={180} r={64} color={GRN} o={ang} w={8} />
          <ArcP v={aP} a0={53.13} a1={143.13} r={64} color={ORG} o={ang} w={8} />
          <ArcP v={aP} a0={0} a1={53.13} r={64} color={GRN} o={ang} w={8} />
          <Lbl p={add(aP, [-8, -135])} text={'90°'} color={ORG} size={48} o={ang} />
        </g>
        {/* L3: the whole picture turns a half turn about the tilted square's center */}
        <g opacity={1 - hide3}>
          <BigPic o={0.3} />
          <g transform={`rotate(${rot} ${ctr[0]} ${ctr[1]})`}>
            <BigPic o={1} />
          </g>
          <Pg pts={BIG.map(M)} color={C.ink} w={6} />
          {/* L4: both squares' diagonals cross at the center */}
          <Seg a={M([8, 0])} b={M([6, 14])} color={ORG} w={5} dash="12 10" o={g4} />
          <Seg a={M([14, 8])} b={M([0, 6])} color={ORG} w={5} dash="12 10" o={g4} />
          <Seg a={M([0, 0])} b={M([14, 14])} color={C.ink} w={5} dash="12 10" o={g4} />
          <Seg a={M([14, 0])} b={M([0, 14])} color={C.ink} w={5} dash="12 10" o={g4} />
          <circle cx={ctr[0]} cy={ctr[1]} r={14 + 12 * pulse(f, c(4, 0.35), c(4, 0.8))} fill={PUR} stroke="#fff" strokeWidth={3} opacity={ease(f, c(3, 0.2), 8)} />
        </g>
      </Stage>
    </>
  );
};

const Line: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const o = M(O0);
  const ends: Pt[] = [P0, Q0, R0].map(M);
  const far: Pt[] = [[8, -8], [-6, 6], [14, 14]].map((p) => M(p as Pt));
  const dr = [ease(f, c(0, 0.2), 14), ease(f, c(0, 0.45), 14), ease(f, c(0, 0.7), 14)];
  const ex = [0, 1, 2].map((i) => ease(f, c(1, 0.05 + 0.18 * i), 16));
  const mk45 = [ease(f, c(1, 0.35), 8), ease(f, c(1, 0.55), 8), ease(f, c(1, 0.75), 8)];
  const arc180 = win(f, c(2, 0.2), c(3, 0));
  const flash = pulse(f, c(2, 0.7), c(2, 0.95));
  const r90 = win(f, c(3, 0.2));
  const w90 = win(f, c(2, 0.3), c(3, 0));
  return (
    <>
      <Card y={130} start={c(1, 0.1)} out={c(2, 0)} border={PUR} size={50}>each line = half a diagonal</Card>
      <Eq y={130} tex={`45${D} + 90${D} + 45${D} = 180${D}`} start={c(2, 0.3)} out={c(3, 0)} size={62} />
      <Eq y={130} tex={`45${D} + 45${D} = 90${D}`} start={c(3, 0.2)} size={62} />
      <Stage>
        <Fig sq={0.35} dots={1} lab={0} leg={0} pur={ease(f, c(3, 0), 20)} purW={5} />
        <Pg pts={BIG.map(M)} color={GREY} w={3} dash="12 10" o={ex[2] * 0.8} />
        {[0, 1, 2].map((i) => <Seg key={i} a={o} b={far[i]} color={PUR} w={4} dash="10 10" o={0.6} p={ex[i]} />)}
        {[0, 1, 2].map((i) => <Seg key={`l${i}`} a={o} b={ends[i]} color={PUR} w={10} p={dr[i]} />)}
        <ArcP v={o} a0={-45} a1={0} r={62} color={ORG} o={mk45[0]} />
        <Lbl p={add(o, [102, 46])} text="45°" color={ORG} size={48} o={mk45[0]} />
        <ArcP v={o} a0={90} a1={135} r={62} color={ORG} o={mk45[1]} />
        <Lbl p={add(o, [-40, -108])} text="45°" color={ORG} size={48} o={mk45[1]} />
        <ArcP v={o} a0={0} a1={45} r={62} color={ORG} o={mk45[2] * (1 - w90)} />
        <Lbl p={add(o, [100, -42])} text="45°" color={ORG} size={48} o={mk45[2] * (1 - w90)} />
        <Lbl p={add(o, [100, -42])} text="90°" color={ORG} size={48} o={w90} />
        <ArcP v={o} a0={-45} a1={135} r={165} color={TEAL} w={7} o={arc180} />
        <Seg a={M(P0)} b={M(Q0)} color={PUR} w={16} o={flash} />
        <RA v={o} u1={unit([1, 1])} u2={unit([1, -1])} s={34} color={C.ink} w={5} o={r90} />
        <Tag p={add(M([4.4, 3.6]), [60, -60])} text="height" bg={PUR} size={40} o={r90} />
      </Stage>
    </>
  );
};

const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const o = M(O0);
  const rowsOut = c(5, 0);
  const fig = 1 - ease(f, c(6, 0), 12);
  const nr = ease(f, c(6, 0.1), 14);
  // not-right triangle (30 px per unit, corner at (300, 620))
  const N = mk(300, 620, 30);
  const nc: Pt = [0, 0], na: Pt = [7, 0], nb: Pt = [3.5, 6.062];
  const nSqA: Pt[] = [[0, 0], [7, 0], [7, -7], [0, -7]];
  const nSqB: Pt[] = [[0, 0], [3.5, 6.062], [-2.562, 9.562], [-6.062, 3.5]];
  const nSqC: Pt[] = [[7, 0], [3.5, 6.062], [9.562, 9.562], [13.062, 3.5]];
  const nP: Pt = [3.5, -3.5], nQ: Pt = [-1.281, 4.781];
  return (
    <>
      <Eq y={150} tex={`\\text{diagonal} = \\text{side} \\times \\sqrt{2}`} start={c(0, 0.25)} out={rowsOut} size={56} />
      <Eq y={255} tex={`${col(ORG, '8\\sqrt2 \\div 2 = 4\\sqrt2')}`} start={c(1, 0.2)} out={rowsOut} />
      <Eq y={355} tex={`${col(BLU, '6\\sqrt2 \\div 2 = 3\\sqrt2')}`} start={c(1, 0.6)} out={rowsOut} />
      <Eq y={455} tex={'4\\sqrt2 + 3\\sqrt2 = 7\\sqrt2'} start={c(2, 0.3)} out={rowsOut} />
      <Eq y={555} tex={`${col(PUR, '14\\sqrt2 \\div 2 = 7\\sqrt2')}`} start={c(3, 0.4)} out={rowsOut} />
      <Eq y={655} tex={'7\\sqrt2 \\cdot 7\\sqrt2 = 49 \\cdot 2 = 98'} start={c(4, 0.1)} out={rowsOut} />
      <Eq y={755} tex={`${col(OK, '98 \\div 2 = 49')}`} start={c(4, 0.55)} out={rowsOut} size={62} />
      <Chime start={c(4, 0.9)} />
      <Card y={250} start={c(5, 0.35)} border={OK} size={56}>Right angle → lines match up</Card>
      <Card y={450} start={c(6, 0.35)} border={RED} size={56}>No right angle → coordinates</Card>
      <svg viewBox="0 0 100 100" style={{ position: 'absolute', left: 1640, top: 120, width: 220, height: 220, opacity: win(f, c(0, 0.3), c(1, 0)) }}>
        <rect x={10} y={10} width={60} height={60} fill={GRN} fillOpacity={0.15} stroke={GRN} strokeWidth={2} />
        <line x1={10} y1={70} x2={70} y2={10} stroke={PUR} strokeWidth={3} />
      </svg>
      <Stage>
        <g opacity={fig}>
          <Fig sq={0.35} dots={1} pur={1} purW={5} purO={0.8} lab={0} leg={0} ra={0} />
          <Pg pts={BIG.map(M)} color={GREY} w={3} dash="12 10" o={ease(f, c(3, 0.05), 14) * (1 - ease(f, c(5, 0), 10))} />
          <Seg a={o} b={M([14, 14])} color={PUR} w={4} dash="10 10" o={0.6 * ease(f, c(3, 0.05), 14)} />
          {[P0, Q0, R0].map((p, i) => <Seg key={i} a={o} b={M(p)} color={PUR} w={10} />)}
          <TexL p={M([1.0, -5.3])} tex={'4\\sqrt2'} color={ORG} o={win(f, c(1, 0.25))} />
          <TexL p={M([-3.9, 0.7])} tex={'3\\sqrt2'} color={BLU} o={win(f, c(1, 0.65))} />
          <TexL p={M([-1.9, -2.3])} tex={'7\\sqrt2'} o={win(f, c(2, 0.35))} />
          <Tag p={M([4, 4])} text="7√2" bg={PUR} size={48} o={win(f, c(3, 0.45))} />
          <TexL p={M([8.6, 12.4])} tex={'14\\sqrt2'} color={PUR} o={win(f, c(3, 0.2))} />
        </g>
        <g opacity={nr}>
          <Pg pts={nSqA.map(N)} color={GREY} w={3} fill="#8a91a0" fo={0.08} />
          <Pg pts={nSqB.map(N)} color={GREY} w={3} fill="#8a91a0" fo={0.08} />
          <Pg pts={nSqC.map(N)} color={GREY} w={3} fill="#8a91a0" fo={0.08} />
          <Pg pts={[nc, na, nb].map(N)} color={GRN} w={7} fill={GRN} fo={0.18} />
          <Seg a={N(nc)} b={N(nP)} color={PUR} w={10} />
          <Seg a={N(nc)} b={N(nQ)} color={PUR} w={10} />
          <Dot p={N(nP)} /><Dot p={N(nQ)} />
          <Tag p={add(N(nc), [-110, 70])} text="bends" bg={RED} size={44} o={ease(f, c(6, 0.5), 8)} />
        </g>
      </Stage>
    </>
  );
};

const TrapCard: React.FC<{ y: number; start: number; letter: string; tex: string; note?: string }> = ({ y, start, letter, tex, note }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: 880, top: y, width: 980, boxSizing: 'border-box', background: C.card, border: `7px solid ${RED}`, borderRadius: 28, padding: '10px 28px', display: 'flex', alignItems: 'center', gap: 28, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...s }}>
      <div style={{ width: 82, height: 82, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>{letter}</div>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={56} /></div>
      {note && <div style={{ fontSize: 48, fontWeight: 900, color: RED, whiteSpace: 'nowrap' }}>{note}</div>}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const vis = (i: number) => win(f, c(i, 0), i < 4 ? c(i + 1, 0) : undefined);
  const o = M(O0);
  return (
    <>
      <TrapCard y={110} start={c(0, 0.3)} letter="A" tex={'8 \\cdot 6 \\div 2 = 24'} />
      <TrapCard y={235} start={c(1, 0.3)} letter="B" tex={'6 \\cdot 6 = 36'} />
      <TrapCard y={360} start={c(2, 0.4)} letter="C" tex={'8 \\cdot 6 = 48'} />
      <TrapCard y={485} start={c(3, 0.45)} letter="E" tex={'7\\sqrt2 \\approx 9.9'} note="not 10" />
      <TrapCard y={610} start={c(4, 0.3)} letter="E" tex={'10 \\cdot 10 \\div 2 = 50'} />
      <Stage>
        {/* A: the given triangle */}
        <g opacity={vis(0)}><Fig sq={0} dots={0} lab={0} triW={12} triFill={0.3} /></g>
        {/* B: the square on the short leg */}
        <g opacity={vis(1)}>
          <Pg pts={SQQ.map(M)} color={RED} w={7} fill={RED} fo={0.2} />
          <Pg pts={TRI.map(M)} color={GRN} w={7} fill={GRN} fo={0.18} />
          <Lbl p={M([-3, 3])} text="6" color={RED} size={64} />
        </g>
        {/* C: a rectangle on the legs */}
        <g opacity={vis(2)}>
          <Pg pts={[[0, 0], [8, 0], [8, 6], [0, 6]].map((p) => M(p as Pt))} color={RED} w={7} fill={RED} fo={0.18} dash="16 12" />
          <Pg pts={TRI.map(M)} color={GRN} w={7} fill={GRN} fo={0.18} />
          <Lbl p={M([4, -1])} text="8" color={RED} />
          <Lbl p={M([8.9, 3])} text="6" color={RED} />
        </g>
        {/* E: the purple base and height are 7 root 2, a bit under 10 */}
        <g opacity={Math.max(vis(3), vis(4))}>
          <Fig sq={0.3} dots={1} pur={1} lab={0} leg={0} ra={0} />
          <Seg a={o} b={M(R0)} color={PUR} w={9} />
          <Seg a={M(P0)} b={M(Q0)} color={PUR} w={9} />
          <TexL p={M([-1.9, -2.3])} tex={'7\\sqrt2'} color={PUR} o={vis(3)} />
          <Tag p={M([4, 4])} text="7√2" bg={PUR} size={48} o={vis(3)} />
          <XMark at={M([5, 2])} size={140} opacity={ease(f, c(4, 0.7), 10)} />
        </g>
      </Stage>
    </>
  );
};

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Card y={170} start={c(0, 0.3)} border={GRN} size={52}>legs 10 and 6, a square on each side</Card>
      <Card y={380} start={c(0, 0.6)} border={PUR} size={50}>area of the triangle of centers = ?</Card>
      <Stage>
        <VFig dots={ease(f, c(0, 0.5), 10)} purO={ease(f, c(0, 0.6), 14)} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 880, top: 140, width: 980, textAlign: 'center', fontSize: 52, fontWeight: 800, ...fadeUp(f, 6) }}>
        legs 10 and 6: area of the triangle of centers = ?
      </div>
      <Countdown scene={scene} seconds={5} x={1390} y={600} tick={TICK} />
      <Stage>
        <VFig dots={1} purO={1} />
      </Stage>
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const vo = V([0, 0]);
  const lineP = [0, 1, 2].map((i) => ease(f, c(0, 0.1 + 0.15 * i), 14));
  const big = ease(f, c(1, 0.1), 18);
  const grid = ease(f, c(3, 0.1), 14);
  const early = 1 - ease(f, c(3, 0), 10);
  const g3 = ease(f, c(3, 0.25), 8);
  const box: Pt[] = [[-3, -5], [8, -5], [8, 8], [-3, 8]];
  const T1: Pt[] = [[-3, -5], [5, -5], [-3, 3]];
  const T2: Pt[] = [[-3, 8], [8, 8], [-3, 3]];
  const T3: Pt[] = [[8, -5], [8, 8], [5, -5]];
  const sidePulse = pulse(f, c(4, 0.15), c(4, 0.75));
  return (
    <>
      <Eq y={120} tex={`${col(ORG, '10\\sqrt2 \\div 2 = 5\\sqrt2')}`} start={c(0, 0.1)} out={c(3, 0)} />
      <Eq y={215} tex={`${col(BLU, '6\\sqrt2 \\div 2 = 3\\sqrt2')}`} start={c(0, 0.4)} out={c(3, 0)} />
      <Eq y={310} tex={'5\\sqrt2 + 3\\sqrt2 = 8\\sqrt2'} start={c(0, 0.7)} out={c(3, 0)} />
      <Eq y={425} tex={'10 + 6 = 16'} start={c(1, 0.15)} out={c(3, 0)} />
      <Eq y={520} tex={`${col(PUR, '16\\sqrt2 \\div 2 = 8\\sqrt2')}`} start={c(1, 0.55)} out={c(3, 0)} />
      <Eq y={635} tex={'8\\sqrt2 \\cdot 8\\sqrt2 = 128'} start={c(2, 0.15)} out={c(3, 0)} />
      <Eq y={730} tex={`${col(OK, '128 \\div 2 = 64')}`} start={c(2, 0.55)} out={c(3, 0)} size={62} />
      <Chime start={c(2, 0.9)} />
      <Eq y={150} tex={'11 \\times 13 = 143'} start={c(3, 0.35)} />
      <Eq y={265} tex={`${col(BLU, '32')} + ${col(ORG, '27.5')} + ${col(TEAL, '19.5')} = 79`} start={c(3, 0.55)} />
      <Eq y={380} tex={`${col(OK, '143 - 79 = 64')}`} start={c(3, 0.75)} size={66} />
      <Card y={540} start={c(4, 0.35)} border={ORG} size={52}>the slanted side: not needed</Card>
      <Stage>
        <GridLines m={V} x0={-6} x1={16} y0={-10} y1={16} o={grid * 0.9} />
        <VFig dots={1} purO={0.9} lines={early} lab={0} />
        {/* L1: the big square */}
        <Pg pts={VBIG.map(V)} color={C.ink} w={5} dash="14 10" o={big * early} />
        <Seg a={vo} b={V([16, 16])} color={PUR} w={4} dash="10 10" o={0.6 * early} p={big} />
        <Lbl p={V([17.6, 5])} text="10" color={ORG} o={big * early} />
        <Lbl p={V([17.6, 13])} text="6" color={BLU} o={big * early} />
        {/* L0: the lines from the corner */}
        <TexL p={V([1.0, -5.9])} tex={'5\\sqrt2'} color={ORG} o={lineP[0] * early} w={240} />
        <TexL p={V([-4.2, 0.8])} tex={'3\\sqrt2'} color={BLU} o={lineP[1] * early} w={240} />
        <TexL p={V([-1.7, -2.4])} tex={'8\\sqrt2'} o={lineP[2] * early} w={240} />
        {/* L3: the grid check */}
        <Pg pts={box.map(V)} color={C.ink} w={5} dash="14 10" o={g3} />
        <Pg pts={T1.map(V)} fill={BLU} fo={0.3} o={g3} />
        <Pg pts={T2.map(V)} fill={ORG} fo={0.3} o={g3} />
        <Pg pts={T3.map(V)} fill={TEAL} fo={0.3} o={g3} />
        <TexL p={add(V(VR), [92, 34])} tex="(8,\,8)" color={PUR} o={g3} size={48} w={200} />
        {/* L4: the slanted side is never used */}
        <Seg a={V([10, 0])} b={V([0, 6])} color={ORG} w={9 + 6 * sidePulse} o={ease(f, c(4, 0.1), 8)} />
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const m = M(M0);
  const a = ease(f, c(0, 0.2), 12);
  const b = ease(f, c(1, 0.1), 14);
  const rd = ease(f, c(1, 0.45), 14);
  return (
    <>
      <Card y={170} start={c(0, 0.3)} border={ORG} size={52}>start at the middle of that side</Card>
      <Card y={330} start={c(1, 0.2)} border={ORG} size={52}>turn at a right angle</Card>
      <Card y={490} start={c(1, 0.55)} border={ORG} size={52}>go out half the side's length</Card>
      <Stage>
        <Pg pts={TRI.map(M)} color={GRN} fill={GRN} fo={0.1} w={5} o={0.35} />
        <Pg pts={SQR.map(M)} color={GREY} w={5} fill="#8a91a0" fo={0.1} o={a} />
        <Seg a={M(A0)} b={M(B0)} color={ORG} w={9} o={a} />
        <Dot p={m} color={ORG} r={14} o={a} />
        <Tick a={M(B0)} b={m} color={ORG} o={b} />
        <Tick a={m} b={M(A0)} color={ORG} o={b} />
        <Seg a={m} b={M(R0)} color={ORG} w={8} dash="14 12" p={rd} />
        <Tick a={m} b={M(R0)} color={ORG} o={rd} />
        <RA v={m} u1={unit(sub(M(A0), m))} u2={unit(sub(M(R0), m))} s={28} o={b} />
        <Dot p={M(R0)} o={rd} />
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-easy': Easy,
  'sol1-tilted': Tilted,
  'sol1-box': Box,
  'sol2-wrap': Wrap,
  'sol2-line': Line,
  'sol2-area': Area,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Pause2,
  'variant-a': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Purple Area?", the main figure with a "?" in the purple triangle. No answer, no (7, 7).
const TP = (p: Pt): Pt => [p[0], -p[1]];
const TPg = (pts: Pt[], color: string, fill: string, fo: number, w: number) => (
  <path d={`M ${pts.map((p) => TP(p).join(' ')).join(' L ')} Z`} fill={fill} fillOpacity={fo} stroke={color} strokeWidth={w} strokeLinejoin="round" />
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span style={{ color: PUR }}>Purple</span>, <span style={{ color: RED }}>Area?</span>]}>
    <svg viewBox="-6.4 -14.4 20.8 22.8" style={{ width: '100%', height: '100%' }}>
      {[SQP, SQQ, SQR].map((s, i) => <g key={i}>{TPg(s, GREY, '#8a91a0', 0.1, 0.3)}</g>)}
      {TPg(TRI, GRN, GRN, 0.25, 0.5)}
      {TPg(PURT, PUR, PUR, 0.22, 0.55)}
      {[P0, Q0, R0].map((p, i) => <circle key={i} cx={p[0]} cy={-p[1]} r={0.6} fill={PUR} stroke="#fff" strokeWidth={0.2} />)}
      <text x={3.6} y={-4.3} fontFamily={NUNITO} fontWeight={900} fontSize={6.4} fill={PUR} stroke="#fff" strokeWidth={0.5} paintOrder="stroke" textAnchor="middle" dominantBaseline="central">?</text>
      <text x={4} y={-0.9} fontFamily={NUNITO} fontWeight={900} fontSize={2.2} fill={GRN} textAnchor="middle" dominantBaseline="central">8</text>
      <text x={0.9} y={-3} fontFamily={NUNITO} fontWeight={900} fontSize={2.2} fill={GRN} textAnchor="middle" dominantBaseline="central">6</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
