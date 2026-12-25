import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-bisectors-pinch-the-midline';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // left leg family
const ORG = '#f59e0b'; // right leg family
const GRN = '#0cc281'; // PQ
const OK = C.green;
const RED = C.red;
const GREY = '#9aa1b2';
const PX = 1230; // right panel x

// ---------- geometry (maths units, y up; verify.py asserts every number) ----------
type Geo = { A: Pt; B: Pt; C: Pt; D: Pt; P: Pt; Q: Pt; to: (p: Pt) => Pt; k: number; t: [string, string, string, string]; e?: boolean };
const mk = (A: Pt, B: Pt, C: Pt, D: Pt, P: Pt, Q: Pt, k: number, t: [string, string, string, string], x0 = 80, y0 = 760): Geo => ({
  A, B, C, D, P, Q, k, t, to: (p) => [x0 + (p[0] + 4) * k, y0 - (p[1] + 2.5) * k],
});
const G1 = mk([0, 0], [35, 0], [19, 12], [9, 12], [12, 6], [17, 6], 27, ['35', '10', '15', '20']);
const G2 = mk([0, 0], [30, 0], [21, 12], [5, 12], [9, 6], [18, 6], 29, ['30', '16', '13', '15']);
const GT = mk([0, 0], [35, 0], [19, 12], [9, 12], [12, 6], [17, 6], 17, ['35', '10', '15', '20'], 14, 296);
const M1: Pt = [4.5, 6], N1: Pt = [27, 6], E1: Pt = [15, 0];

const sub = (p: Pt, q: Pt): Pt => [p[0] - q[0], p[1] - q[1]];
const add = (p: Pt, q: Pt): Pt => [p[0] + q[0], p[1] + q[1]];
const mul = (p: Pt, k: number): Pt => [p[0] * k, p[1] * k];
const unit = (p: Pt): Pt => mul(p, 1 / Math.hypot(p[0], p[1]));
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const mid = (p: Pt, q: Pt): Pt => lerp(p, q, 0.5);
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
const win = (f: number, a: number, b?: number) => ease(f, a, 8) * (b === undefined ? 1 : 1 - ease(f, b, 8));

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
const Poly: React.FC<{ pts: Pt[]; fill: string; o?: number; stroke?: string; w?: number }> = ({ pts, fill, o = 1, stroke, w = 6 }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={fill} opacity={o} stroke={stroke} strokeWidth={stroke ? w : 0} strokeLinejoin="round" />;
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );
const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 12, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r * (0.4 + 0.6 * Math.min(1, o))} fill={color} opacity={o} />;
const Ring: React.FC<{ p: Pt; t: number; color: string }> = ({ p, t, color }) =>
  t <= 0 || t >= 1 ? null : <circle cx={p[0]} cy={p[1]} r={24 + 36 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;
const SvgX: React.FC<{ p: Pt; s?: number; o?: number }> = ({ p, s = 80, o = 1 }) => (
  <>
    <Seg a={[p[0] - s / 2, p[1] - s / 2]} b={[p[0] + s / 2, p[1] + s / 2]} color={RED} w={14} o={o} />
    <Seg a={[p[0] + s / 2, p[1] - s / 2]} b={[p[0] - s / 2, p[1] + s / 2]} color={RED} w={14} o={o} />
  </>
);
/** n little equal-length marks across the middle of a segment. */
const Ticks: React.FC<{ a: Pt; b: Pt; n?: number; color: string; o?: number; len?: number }> = ({ a, b, n = 1, color, o = 1, len = 15 }) => {
  if (o <= 0) return null;
  const m = mid(a, b), d = unit(sub(b, a)), nn: Pt = [-d[1], d[0]];
  return (
    <g opacity={o}>
      {range(n).map((i) => {
        const c = add(m, mul(d, (i - (n - 1) / 2) * 14));
        return <Seg key={i} a={add(c, mul(nn, len))} b={sub(c, mul(nn, len))} color={color} w={6} />;
      })}
    </g>
  );
};
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; r: number; color: string; o?: number; w?: number }> = ({ v, a, b, r, color, o = 1, w = 8 }) => {
  if (o <= 0) return null;
  const da = unit(sub(a, v)), db = unit(sub(b, v));
  const p = add(v, mul(da, r)), q = add(v, mul(db, r));
  const cross = da[0] * db[1] - da[1] * db[0];
  return <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${q[0]} ${q[1]}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};
const Sq: React.FC<{ v: Pt; a: Pt; b: Pt; color: string; o?: number; s?: number }> = ({ v, a, b, color, o = 1, s = 26 }) => {
  if (o <= 0) return null;
  const u = mul(unit(sub(a, v)), s), w = mul(unit(sub(b, v)), s);
  const p1 = add(v, u), p2 = add(add(v, u), w), p3 = add(v, w);
  return <path d={`M ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} L ${p3[0]} ${p3[1]}`} fill="none" stroke={color} strokeWidth={6} opacity={o} />;
};
/** Horizontal bracket growing from x0 to x1. */
const Brk: React.FC<{ x0: number; x1: number; y: number; p: number; color?: string; o?: number }> = ({ x0, x1, y, p, color = C.ink, o = 1 }) => {
  if (p <= 0 || o <= 0) return null;
  const xe = x0 + (x1 - x0) * p;
  return (
    <g opacity={o}>
      <line x1={x0} y1={y} x2={xe} y2={y} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <line x1={x0} y1={y - 14} x2={x0} y2={y + 14} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <line x1={xe} y1={y - 14} x2={xe} y2={y + 14} stroke={color} strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};
/** Two small chevrons showing "parallel". */
const Par: React.FC<{ p: Pt; o?: number }> = ({ p, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o} fill="none" stroke={GRN} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
      {[0, 22].map((d) => <path key={d} d={`M ${p[0] + d - 12} ${p[1] - 18} L ${p[0] + d + 8} ${p[1]} L ${p[0] + d - 12} ${p[1] + 18}`} />)}
    </g>
  );

// ---------- the figure ----------
type BaseP = {
  g: Geo; o?: number; lab?: [number, number, number, number]; letters?: number; bl?: number; br?: number; pqo?: number; po?: number; qo?: number;
  rd?: number; lw?: number; pl?: Pt; ql?: Pt; under?: React.ReactNode; ab?: number; red10?: boolean; fs?: number;
};
const Base: React.FC<BaseP> = ({ g, o = 1, lab = [1, 1, 1, 1], letters = 1, bl = 1, br = 1, pqo = 1, po = 1, qo = 1, rd = 1, lw = 1, pl = [0, 48], ql = [0, 48], under, ab = 17.5, red10 = false, fs = 48 }) => {
  const [A, B, C2, D, P, Q] = [g.A, g.B, g.C, g.D, g.P, g.Q].map(g.to);
  const L = (p: Pt, d: Pt, text: string, color: string, op: number) => <Lbl p={add(p, d)} text={text} color={color} o={op * o} size={fs} />;
  const mAD = mid(A, D), mBC = mid(B, C2);
  return (
    <g>
      <g opacity={o}>
        <Poly pts={[A, B, C2, D]} fill={C.card} />
        {under}
        <Seg a={A} b={B} color={C.ink} w={8 * lw} />
        <Seg a={D} b={C2} color={C.ink} w={8 * lw} />
        <Seg a={A} b={D} color={PUR} w={8 * lw} />
        <Seg a={B} b={C2} color={ORG} w={8 * lw} o={rd} />
        <Seg a={A} b={P} color={PUR} w={5 * lw} o={bl} />
        <Seg a={D} b={P} color={PUR} w={5 * lw} o={bl} />
        <Seg a={B} b={Q} color={ORG} w={5 * lw} o={br * rd} />
        <Seg a={C2} b={Q} color={ORG} w={5 * lw} o={br * rd} />
        <Seg a={P} b={Q} color={GRN} w={7 * lw} o={pqo} dash={`${14 * lw} ${10 * lw}`} />
        <Dot p={P} color={GRN} r={11 * lw} o={po} />
        <Dot p={Q} color={GRN} r={11 * lw} o={qo * rd} />
      </g>
      {letters > 0 && (
        <>
          {L(A, [-32, 30], 'A', C.ink, letters)}
          {L(B, [32, 30], 'B', C.ink, letters * rd)}
          {L(C2, [32, -28], 'C', C.ink, letters * rd)}
          {L(D, [-32, -28], 'D', C.ink, letters)}
        </>
      )}
      {L(mid(A, B), [(ab - 17.5) * g.k, 46], g.t[0], C.ink, lab[0])}
      {L(mid(D, C2), [0, -46], g.t[1], red10 ? RED : C.ink, lab[1])}
      {L(mAD, [-52, -38], g.t[2], PUR, lab[2])}
      {L(mBC, [40, -52], g.t[3], ORG, lab[3] * rd)}
      {L(P, pl, 'P', GRN, po)}
      {L(Q, ql, 'Q', GRN, qo * rd)}
    </g>
  );
};

// ---------- panel pieces ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PX, size = 52, color = C.ink, out }) => {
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
const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = PX, y, w = 650, start, out, border, children, size = 42 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 28px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 42 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const CH = ['5', '7', '10', '12', '15'];
const ChoiceRow: React.FC<{ y: number; start: number; hi?: number; hs?: number; x?: number; size?: number }> = ({ y, start, hi, hs = 0, x = PX, size = 44 }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {CH.map((c, i) => {
        const on = i === hi ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: on > 0 ? OK : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};
const Cross: React.FC<{ s?: number; color?: string }> = ({ s = 50, color = RED }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ flex: 'none' }}><path d="M3 3L17 17M17 3L3 17" stroke={color} strokeWidth={3.6} strokeLinecap="round" fill="none" /></svg>
);
const Tick: React.FC<{ s?: number; color?: string }> = ({ s = 50, color = OK }) => (
  <svg width={s} height={s} viewBox="0 0 20 20" style={{ flex: 'none' }}><path d="M3 11L8 16L17 4" stroke={color} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
);
const T = (s: string, size = 44) => <Tex tex={s} size={size} />;

// ---------- scenes ----------
const mpts = (g: Geo) => ({ A: g.to(g.A), B: g.to(g.B), C: g.to(g.C), D: g.to(g.D), P: g.to(g.P), Q: g.to(g.Q) });
const S1 = mpts(G1);
const S = G1.to;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const glow = win(f, c(0, 0.05), c(1, 0));
  const pq = pulse(f, c(1, 0.45), c(1, 0.75));
  const place = S([14.5, 1.9]);
  return (
    <Stage>
      <Base g={G1} red10={f >= c(0, 0.05) && f < c(1, 0.4)} />
      <Seg a={S1.D} b={S1.C} color={RED} w={20} o={glow * 0.75} />
      <Lbl p={place} text="10?" color={RED} size={64} o={ease(f, c(0, 0.5), 10)} />
      <SvgX p={place} s={84} o={ease(f, c(1, 0.12), 8)} />
      <Seg a={S1.P} b={S1.Q} color={GRN} w={18} o={pq} />
      <Lbl p={S([14.5, 8.6])} text="?" color={GRN} size={110} o={ease(f, c(1, 0.45), 10)} />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const lab: [number, number, number, number] = [ease(f, c(1, 0.12), 8), ease(f, c(1, 0.35), 8), ease(f, c(1, 0.6), 8), ease(f, c(1, 0.82), 8)];
  return (
    <>
      <Card y={120} start={4} size={36}>
        In trapezoid <Mark on={c(0, 0.2)}>ABCD, AB ∥ DC</Mark>, AB = 35, DC = 10, AD = 15 and BC = 20. The <Mark on={c(2, 0.2)}>bisectors of ∠A and ∠D meet at P</Mark>, and the bisectors of ∠B and ∠C meet at Q. <Mark on={c(3, 0.1)}>What is PQ?</Mark>
      </Card>
      <ChoiceRow y={640} start={c(3, 0.55)} />
      <Stage>
        <Base g={G1} lab={lab} bl={ease(f, c(2, 0.1), 10)} br={ease(f, c(2, 0.55), 10)} po={ease(f, c(2, 0.4), 8)} qo={ease(f, c(2, 0.85), 8)} pqo={ease(f, c(3, 0.05), 10)} />
        <Par p={mid(S1.A, S1.B)} o={win(f, c(0, 0.3), c(1, 0))} />
        <Par p={mid(S1.D, S1.C)} o={win(f, c(0, 0.3), c(1, 0))} />
        <Seg a={S1.P} b={S1.Q} color={GRN} w={16} o={pulse(f, c(3, 0.1), c(3, 0.4))} />
      </Stage>
    </>
  );
};

const arcs = (g: Geo, f: number, st: number[], r = 62) => {
  const { A, B, C: C2, D, P, Q } = mpts(g);
  const corner = (v: Pt, n1: Pt, bis: Pt, n2: Pt, col: string, s: number) => (
    <g key={s}>
      <Arc v={v} a={n1} b={bis} r={r} color={col} o={ease(f, s, 8)} />
      <Arc v={v} a={bis} b={n2} r={r} color={col} o={ease(f, s, 8)} />
    </g>
  );
  return (
    <>
      {corner(A, B, P, D, PUR, st[0])}
      {corner(D, C2, P, A, PUR, st[1])}
      {corner(B, A, Q, C2, ORG, st[2])}
      {corner(C2, D, Q, B, ORG, st[3])}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const br = ease(f, c(1, 0.4), 14);
  return (
    <>
      <Stage>
        <Base g={G1} />
        {arcs(G1, f, [c(0, 0.3), c(0, 0.45), c(0, 0.6), c(0, 0.75)])}
        <Ring p={S1.P} t={ease(f, c(1, 0.1), 20)} color={GRN} />
        <Ring p={S1.Q} t={ease(f, c(1, 0.1), 20)} color={GRN} />
        <Brk x0={S1.P[0]} x1={S1.Q[0]} y={S1.P[1] - 40} p={br} color={GRN} />
        <Lbl p={[mid(S1.P, S1.Q)[0], S1.P[1] - 86]} text="?" color={GRN} size={80} o={br} />
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: PX, top: 110, width: 650, textAlign: 'center', fontSize: 50, fontWeight: 800, ...fadeUp(f, 6) }}>What is PQ?</div>
      <ChoiceRow y={210} start={10} />
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
      <Stage>
        <Base g={G1} />
      </Stage>
    </>
  );
};

const RightAngle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, D, C: C2, P } = S1;
  const full = win(f, c(1, 0.2), c(2, 0.05));
  const half = ease(f, c(2, 0.05), 10);
  const hs = (s: number) => ease(f, s, 8);
  return (
    <>
      <Eq y={130} start={c(1, 0.5)} tex={'\\angle A+\\angle D=180^\\circ'} />
      <Card y={225} start={c(1, 0.75)} size={34} border={GREY}>Slide ∠D along AD: the two angles fill a straight line.</Card>
      <Eq y={380} start={c(2, 0.45)} tex={'\\dfrac12\\angle A+\\dfrac12\\angle D=90^\\circ'} />
      <Eq y={570} start={c(3, 0.3)} tex={'180^\\circ-90^\\circ=90^\\circ'} color={OK} />
      <Stage>
        <Base g={G1} rd={0.2} under={<Poly pts={[A, D, P]} fill={PUR} o={0.2 * ease(f, c(3, 0.1), 12)} />} />
        <Seg a={A} b={D} color={PUR} w={20} o={win(f, c(0, 0.1), c(1, 0)) * 0.6} />
        <Arc v={A} a={B} b={D} r={70} color={PUR} o={full} w={10} />
        <Arc v={D} a={C2} b={A} r={70} color={PUR} o={full} w={10} />
        <Arc v={A} a={B} b={P} r={92} color={PUR} o={half} w={9} />
        <Arc v={A} a={P} b={D} r={92} color={PUR} o={half} w={9} />
        <Arc v={D} a={C2} b={P} r={92} color={PUR} o={half} w={9} />
        <Arc v={D} a={P} b={A} r={92} color={PUR} o={half} w={9} />
        <Sq v={P} a={A} b={D} color={PUR} o={hs(c(3, 0.55))} />
      </Stage>
    </>
  );
};

const HalfLeg: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, D, P } = S1;
  const M = S(M1);
  const Pp = S([-3, 6]);
  const th = 180 * ease(f, c(1, 0.12), Math.max(10, c(1, 0.85) - c(1, 0.12)));
  const tri = (th > 0 && th < 180) || f >= c(1, 0.12);
  const d3 = ease(f, c(2, 0.1), 12);
  const d4 = ease(f, c(3, 0.45), 10);
  return (
    <>
      <Eq y={130} start={c(3, 0.45)} tex={'MP=\\dfrac12\\cdot15=7.5'} color={PUR} />
      <Stage>
        <Base g={G1} rd={0.2} under={<Poly pts={[A, D, P]} fill={PUR} o={0.18} />} />
        {tri && (
          <g transform={`rotate(${th} ${M[0]} ${M[1]})`}>
            <Poly pts={[A, D, P]} fill={PUR} o={0.28} stroke={PUR} w={5} />
          </g>
        )}
        <Poly pts={[A, P, D, Pp]} fill={PUR} o={0.1 * ease(f, c(3, 0.95), 12)} />
        <Seg a={A} b={D} color={PUR} w={8} />
        <Seg a={P} b={Pp} color={PUR} w={6} o={d3} dash="12 8" />
        <Seg a={Pp} b={A} color={PUR} w={6} o={ease(f, c(1, 0.85), 10)} />
        <Seg a={Pp} b={D} color={PUR} w={6} o={ease(f, c(1, 0.85), 10)} />
        <Seg a={M} b={P} color={PUR} w={9} o={ease(f, c(0, 0.45), 10)} dash="12 8" />
        <Ticks a={A} b={M} color={PUR} o={ease(f, c(0, 0.3), 8) * (1 - d3)} />
        <Ticks a={M} b={D} color={PUR} o={ease(f, c(0, 0.3), 8) * (1 - d3)} />
        {[[A, M], [M, D], [P, M], [M, Pp]].map(([a, b], i) => <Ticks key={i} a={a} b={b} n={2} color={PUR} o={d3} />)}
        <Dot p={M} color={PUR} r={14} o={ease(f, c(0, 0.05), 8)} />
        <Lbl p={add(M, [30, 38])} text="M" color={PUR} o={ease(f, c(0, 0.05), 8)} />
        <Lbl p={add(mid(M, P), [0, -34])} text="?" color={PUR} size={56} o={ease(f, c(0, 0.5), 8) * (1 - d4)} />
        <Lbl p={add(mid(M, P), [0, -34])} text="7.5" color={PUR} size={52} o={d4} />
      </Stage>
    </>
  );
};

const Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { P, D, A } = S1;
  const M = S(M1);
  const foot1 = S([12, 0]), foot2 = S([7.2, 9.6]), foot3 = S([12, 12]);
  const perp = (1 - ease(f, c(2, 0), 8));
  const mpO = f < c(2, 0) ? 0.25 : 1;
  return (
    <>
      <Card y={130} start={c(0, 0.5)} size={38}>P to AB = P to AD</Card>
      <Card y={235} start={c(1, 0.4)} size={38}>P to AD = P to DC</Card>
      <Card y={340} start={c(2, 0.45)} size={44} border={GRN}>P is halfway up!</Card>
      <Stage>
        <Base g={G1} rd={0.2} pl={[38, 40]} />
        <Seg a={M} b={P} color={PUR} w={9} dash="12 8" o={mpO} />
        <g opacity={perp}>
          <Seg a={P} b={foot1} color={C.ink} w={6} o={ease(f, c(0, 0.3), 10)} dash="10 8" />
          <Seg a={P} b={foot2} color={PUR} w={6} o={ease(f, c(0, 0.55), 10)} dash="10 8" />
          <Seg a={P} b={foot3} color={C.ink} w={6} o={ease(f, c(1, 0.2), 10)} dash="10 8" />
          <Sq v={foot1} a={P} b={S([14, 0])} color={C.ink} o={ease(f, c(0, 0.3), 10)} s={22} />
          <Sq v={foot2} a={P} b={A} color={PUR} o={ease(f, c(0, 0.55), 10)} s={22} />
          <Ticks a={P} b={foot1} color={C.ink} o={ease(f, c(0, 0.45), 8)} />
          <Ticks a={P} b={foot2} color={C.ink} o={ease(f, c(0, 0.7), 8)} />
          <Ticks a={P} b={foot3} color={C.ink} o={ease(f, c(1, 0.4), 8)} />
        </g>
        <Seg a={S([4.5, 6])} b={S([27, 6])} color={GREY} w={7} dash="14 10" o={ease(f, c(2, 0.25), 14)} />
        <Dot p={P} color={GRN} o={ease(f, c(2, 0.4), 8)} />
        <Dot p={M} color={PUR} r={14} o={ease(f, c(2, 0.4), 8)} />
        <Lbl p={add(M, [30, 38])} text="M" color={PUR} o={ease(f, c(2, 0.4), 8)} />
        <Seg a={M} b={P} color={PUR} w={10} o={ease(f, c(3, 0.2), 10) * pulse(f, c(3, 0.2), c(3, 0.6))} />
        <Lbl p={S([21.5, 7.6])} text="midline" color={GREY} size={44} o={ease(f, c(3, 0.45), 10)} />
      </Stage>
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { B, C: C2, P, Q } = S1;
  const M = S(M1), N = S(N1);
  const wake = ease(f, c(0, 0.05), 14);
  const ins = win(f, c(2, 0.15), c(3, 0.9));
  // inset: the trapezoid and its copy turned 180 degrees about N, 10 px per unit
  const IX = 1250, IY = 400;
  const ip = (p: Pt): Pt => [IX + p[0] * 10, IY - p[1] * 10];
  const tr = ([[0, 0], [35, 0], [19, 12], [9, 12]] as Pt[]).map(ip);
  const cp = ([[54, 12], [19, 12], [35, 0], [45, 0]] as Pt[]).map(ip);
  const cs = ease(f, c(2, 0.2), 20);
  const BY = 628;
  const piece = (a: number, b: number, col: string, out: number, label: string, labelAt?: number) => {
    const lift = ease(f, out, 12);
    return (
      <g opacity={(1 - lift) * ease(f, c(4, 0.1), 10)} transform={`translate(0 ${30 * lift})`}>
        <rect x={1240 + a * 27} y={BY} width={(b - a) * 27} height={58} rx={10} fill={col} />
        <text x={1240 + ((a + b) / 2) * 27} y={BY + 30} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle" dominantBaseline="central">{labelAt !== undefined && f < labelAt ? '?' : label}</text>
      </g>
    );
  };
  return (
    <>
      <Eq y={130} start={c(1, 0.4)} tex={'NQ=\\dfrac12\\cdot20=10'} color={ORG} />
      <Eq y={465} start={c(2, 0.7)} tex={'10+35=45'} out={c(3, 0)} />
      <Eq y={465} start={c(3, 0.45)} tex={'MN=45\\div2=22.5'} color={GREY} />
      <Eq y={545} start={c(4, 0.1)} tex={'22.5-7.5-10'} />
      <Eq y={692} start={c(5, 0.3)} tex={'PQ=5'} color={OK} size={60} />
      <ChoiceRow y={790} start={c(3, 0)} hi={0} hs={c(5, 0.55)} />
      <Chime start={Math.max(0, scene.frames - 70)} />
      <Stage>
        <Base g={G1} rd={1} br={wake} qo={wake} under={<Poly pts={[B, C2, Q]} fill={ORG} o={0.2 * wake} />} />
        <Dot p={M} color={PUR} r={13} />
        <Lbl p={add(M, [30, 38])} text="M" color={PUR} />
        <Seg a={M} b={N} color={GREY} w={7} dash="14 10" />
        <Seg a={M} b={P} color={PUR} w={10} dash="12 8" o={f >= c(4, 0.1) ? 1 : 0} />
        <Seg a={Q} b={N} color={ORG} w={10} dash="12 8" o={ease(f, c(0, 0.5), 10)} />
        <Dot p={N} color={ORG} r={14} o={ease(f, c(0, 0.2), 8)} />
        <Lbl p={add(N, [-8, 38])} text="N" color={ORG} o={ease(f, c(0, 0.2), 8)} />
        <Sq v={Q} a={B} b={C2} color={ORG} o={ease(f, c(0, 0.6), 10)} />
        <Lbl p={add(mid(Q, N), [0, -30])} text="10" color={ORG} size={52} o={ease(f, c(1, 0.8), 10)} />
        <Lbl p={add(mid(M, P), [0, -32])} text="7.5" color={PUR} size={52} />
        <g opacity={ins}>
          <Poly pts={tr} fill={C.card} stroke={C.ink} w={4} />
          <g opacity={cs}>
            <Poly pts={cp} fill={ORG} o={0.25} stroke={ORG} w={4} />
          </g>
          <Seg a={ip([4.5, 6])} b={ip([49.5, 6])} color={GREY} w={5} dash="10 7" o={ease(f, c(3, 0.2), 10)} />
          <Seg a={ip([0, -3])} b={ip([45, -3])} color={C.ink} w={5} o={ease(f, c(2, 0.4), 10)} />
        </g>
        {piece(0, 7.5, PUR, c(4, 0.55), '7.5')}
        {piece(7.5, 12.5, GRN, c(5, 2), '5', c(5, 0.2))}
        {piece(12.5, 22.5, ORG, c(4, 0.88), '10')}
        <Seg a={P} b={Q} color={GRN} w={16} o={pulse(f, c(5, 0.5), c(5, 0.95))} />
      </Stage>
    </>
  );
};

const lineThru = (g: Geo, from: Pt, through: Pt, to: Pt) => [g.to(from), g.to(through), g.to(to)];

const Land: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: C2, D, P, Q } = S1;
  const E = S(E1);
  const ext = ease(f, c(0, 0.2), 20);
  const ext2 = ease(f, c(3, 0.2), 20);
  const zig = ease(f, c(1, 0.15), 10);
  const m = 20;
  const merge = ease(f, c(4, 0.45), 12);
  return (
    <>
      <Eq y={130} start={c(4, 0.35)} tex={'15+20=35=AB'} color={OK} />
      <Stage>
        <Base g={G1} ab={19.5} pl={[-30, 44]} ql={[36, 40]} under={<><Poly pts={[A, D, E]} fill={PUR} o={0.2 * ease(f, c(2, 0.1), 12)} /><Poly pts={[B, C2, E]} fill={ORG} o={0.2 * ease(f, c(3, 0.3), 12)} /></>} />
        <Seg a={P} b={lerp(P, E, ext)} color={PUR} w={6} />
        <Seg a={Q} b={lerp(Q, E, ext2)} color={ORG} w={6} />
        <Dot p={E} color={PUR} r={13} o={ease(f, c(0, 0.85), 8)} />
        <circle cx={E[0]} cy={E[1]} r={26 - 12 * merge} fill="none" stroke={ORG} strokeWidth={7} opacity={ease(f, c(3, 0.85), 8)} />
        <Lbl p={add(E, [0, 44])} text="E" color={PUR} o={ease(f, c(0, 0.85), 8)} />
        {/* zigzag C-D-E-A: three equal angles */}
        <Seg a={C2} b={D} color={PUR} w={12} o={zig * 0.5 * (1 - ease(f, c(2, 0), 8))} />
        <Seg a={D} b={E} color={PUR} w={12} o={zig * 0.5 * (1 - ease(f, c(2, 0), 8))} />
        <Seg a={E} b={A} color={PUR} w={12} o={zig * 0.5 * (1 - ease(f, c(2, 0), 8))} />
        <Arc v={D} a={C2} b={E} r={m * 3} color={PUR} o={zig} w={9} />
        <Arc v={E} a={A} b={D} r={m * 3} color={PUR} o={ease(f, c(1, 0.4), 8)} w={9} />
        <Arc v={D} a={A} b={E} r={m * 3} color={PUR} o={ease(f, c(1, 0.65), 8)} w={9} />
        <Ticks a={A} b={D} n={2} color={PUR} o={ease(f, c(2, 0.4), 8)} />
        <Ticks a={A} b={E} n={2} color={PUR} o={ease(f, c(2, 0.4), 8)} />
        <Brk x0={A[0]} x1={E[0]} y={S([0, -3.1])[1]} p={ease(f, c(2, 0.6), 14)} color={PUR} />
        <Lbl p={S([7.5, -4.1])} text="AE = 15" color={PUR} size={46} o={ease(f, c(2, 0.7), 10)} />
        <Brk x0={E[0]} x1={B[0]} y={S([0, -3.1])[1]} p={ease(f, c(3, 0.55), 14)} color={ORG} />
        <Lbl p={S([25, -4.1])} text="20" color={ORG} size={46} o={ease(f, c(3, 0.65), 10)} />
        <Ring p={E} t={ease(f, c(4, 0.5), 22)} color={GRN} />
      </Stage>
    </>
  );
};

const Half: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, B, C: C2, D, P, Q } = S1;
  const E = S(E1);
  const fold = pulse(f, c(0, 0.3), c(0, 0.55));
  const fold2 = pulse(f, c(0, 0.55), c(0, 0.85));
  const dcOnly = ease(f, c(2, 0.15), 14);
  const tri = ease(f, c(3, 0.4), 14);
  const rest = 1 - dcOnly * 0.75;
  return (
    <>
      <Eq y={125} start={c(3, 0.15)} tex={'PQ=\\dfrac12\\cdot DC'} color={OK} />
      <Eq y={250} start={c(3, 0.45)} tex={'=\\dfrac12\\cdot10=5'} color={OK} />
      <Chip x={PX} y={390} start={c(3, 0.85)} color={OK} size={44}><Tick s={36} color="#fff" /> matches Solution 1</Chip>
      <Card y={480} start={c(4, 0.1)} size={42} border={GRN}>AD + BC = AB<br />so the bisectors land together</Card>
      <Stage>
        <g opacity={rest}>
          <Base g={G1} ab={19.5} pl={[-30, 44]} ql={[36, 40]} under={<><Poly pts={[A, D, P]} fill={PUR} o={0.45 * fold} /><Poly pts={[A, E, P]} fill={PUR} o={0.45 * fold2} /></>} />
        </g>
        <Poly pts={[D, C2, E]} fill={GRN} o={0.12 * dcOnly} />
        <Poly pts={[E, P, Q]} fill={GRN} o={0.3 * tri} />
        <Dot p={P} color={GRN} o={dcOnly} />
        <Dot p={Q} color={GRN} o={dcOnly} />
        <Lbl p={add(D, [-32, -28])} text="D" o={dcOnly} />
        <Lbl p={add(C2, [32, -28])} text="C" o={dcOnly} />
        <Lbl p={add(mid(D, C2), [0, -46])} text="10" o={dcOnly} />
        <Lbl p={add(P, [-30, 44])} text="P" color={GRN} o={dcOnly} />
        <Lbl p={add(Q, [36, 40])} text="Q" color={GRN} o={dcOnly} />
        <Seg a={P} b={E} color={PUR} w={6} o={rest} />
        <Seg a={Q} b={E} color={ORG} w={6} o={rest} />
        <Seg a={D} b={E} color={PUR} w={7} o={dcOnly} />
        <Seg a={C2} b={E} color={ORG} w={7} o={dcOnly} />
        <Seg a={D} b={C2} color={C.ink} w={8} o={dcOnly} />
        <Seg a={P} b={Q} color={GRN} w={12} dash="14 9" />
        <Ticks a={D} b={P} color={PUR} o={ease(f, c(1, 0.1), 8)} />
        <Ticks a={P} b={E} color={PUR} o={ease(f, c(1, 0.1), 8)} />
        <Ticks a={C2} b={Q} n={2} color={ORG} o={ease(f, c(1, 0.5), 8)} />
        <Ticks a={Q} b={E} n={2} color={ORG} o={ease(f, c(1, 0.5), 8)} />
        <Dot p={E} color={PUR} r={13} />
        <Lbl p={add(E, [0, 44])} text="E" color={PUR} />
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { D, C: C2, P, Q } = S1;
  const M = S(M1), N = S(N1);
  const tc = (n: number, k: string, v: string, why: string, out?: number) => (
    <>
      <Card y={130} start={c(n, 0.05)} out={out} border={RED} size={50}><b style={{ color: RED }}>Choice {k}</b>: {v}</Card>
      <div style={{ position: 'absolute', left: PX, top: 250, width: 650, fontSize: 40, fontWeight: 800, color: C.ink, opacity: ease(f, c(n, 0.3), 10) * (out === undefined ? 1 : 1 - ease(f, out, 10)) }}>{why}</div>
    </>
  );
  const slid = ease(f, c(0, 0.35), 18);
  const slidP = lerp(S([12, 6]), S([9, 12]), slid), slidQ = lerp(S([17, 6]), S([14, 12]), slid);
  const l0 = win(f, c(0, 0.2), c(1, 0));
  const l1 = win(f, c(1, 0.35), c(2, 0));
  const l2 = win(f, c(2, 0.1), c(3, 0));
  const l3 = win(f, c(3, 0.1));
  const h = ease(f, c(3, 0.3), 12);
  return (
    <>
      {tc(0, 'C', '10 = DC', 'PQ, slid up against DC, covers only half of it.', c(1, 0))}
      {tc(1, 'E', '15 = AD', 'Or: 22.5 − 7.5 = 15. The piece forgotten is NQ.', c(2, 0))}
      {tc(2, 'B', '7 ≈ MP = 7.5', 'MP sits outside the gap we want.', c(3, 0))}
      {tc(3, 'D', '12 = height', 'It goes up and down, not across.')}
      <Card y={430} start={c(3, 0.55)} size={38} border={GREY}>check: 9² + 12² = 15²</Card>
      <Stage>
        <Base g={G1} rd={l1 > 0 ? 1 : 0.4} lab={[1, 1, 1, 1]} />
        <g opacity={l0}>
          <Seg a={slidP} b={slidQ} color={GRN} w={14} dash="14 9" />
          <Brk x0={D[0]} x1={C2[0]} y={D[1] - 74} p={1} color={RED} />
          <Lbl p={[mid(D, C2)[0], D[1] - 122]} text="5 vs 10" color={RED} size={44} />
        </g>
        <g opacity={l1}>
          <Seg a={M} b={N} color={GREY} w={7} dash="14 10" />
          <Brk x0={P[0]} x1={N[0]} y={P[1] + 80} p={1} color={RED} />
          <Lbl p={[mid(P, N)[0], P[1] + 128]} text="15" color={RED} size={52} />
          <Dot p={N} color={ORG} r={12} />
          <Lbl p={add(N, [46, 2])} text="N" color={ORG} />
          <Dot p={M} color={PUR} r={12} />
          <Lbl p={add(M, [30, 38])} text="M" color={PUR} />
        </g>
        <g opacity={l2}>
          <Seg a={M} b={P} color={PUR} w={14} />
          <Dot p={M} color={PUR} r={13} />
          <Lbl p={add(M, [30, 38])} text="M" color={PUR} />
          <Lbl p={add(mid(M, P), [0, -34])} text="7.5" color={PUR} size={50} />
        </g>
        <g opacity={l3}>
          <Seg a={D} b={S([9, 0])} color={RED} w={8} dash="10 8" />
          <Dot p={S([9, 0])} color={RED} r={11} />
          <Lbl p={S([10.8, 2.6])} text="12" color={RED} size={52} o={h} />
          <Sq v={S([9, 0])} a={S([14, 0])} b={D} color={RED} s={24} />
        </g>
      </Stage>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const V = mpts(G2);
  const br = ease(f, c(1, 0.3), 14);
  return (
    <>
      <Card y={130} start={4} size={46} border={PUR}>
        <Mark on={c(0, 0.2)}>AB = 30, DC = 16<br />AD = 13, BC = 15</Mark>
      </Card>
      <Card y={325} start={c(1, 0.1)} size={52} border={GRN}>What is PQ?</Card>
      <Stage>
        <Base g={G2} pqo={1} />
        <Brk x0={V.P[0]} x1={V.Q[0]} y={V.P[1] - 40} p={br} color={GRN} />
        <Lbl p={[mid(V.P, V.Q)[0], V.P[1] - 86]} text="?" color={GRN} size={80} o={br} />
      </Stage>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const V = mpts(G2);
  return (
    <>
      <div style={{ position: 'absolute', left: PX, top: 110, width: 650, textAlign: 'center', fontSize: 50, fontWeight: 800, ...fadeUp(f, 6) }}>What is PQ?</div>
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
      <Stage>
        <Base g={G2} />
        <Brk x0={V.P[0]} x1={V.Q[0]} y={V.P[1] - 40} p={1} color={GRN} />
        <Lbl p={[mid(V.P, V.Q)[0], V.P[1] - 86]} text="?" color={GRN} size={80} />
      </Stage>
    </>
  );
};

const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const V = mpts(G2);
  const T2 = G2.to;
  const M = T2([2.5, 6]), N = T2([25.5, 6]);
  const g1 = T2([13, 0]), g2 = T2([15, 0]);
  const ext = ease(f, c(3, 0.15), 20);
  const gap = ease(f, c(3, 0.55), 12);
  return (
    <>
      <Eq y={130} start={c(0, 0.15)} tex={'30+16=46'} />
      <Eq y={220} start={c(0, 0.6)} tex={'46\\div2=23'} color={GREY} />
      <Eq y={330} start={c(1, 0.3)} tex={'6.5+7.5=14'} />
      <Eq y={440} start={c(2, 0.2)} tex={'23-14=9'} color={OK} size={64} />
      <Chip x={PX} y={570} start={c(3, 0.8)} color={RED} size={44}>16 ÷ 2 = 8<span style={{ marginLeft: 12 }}><Cross s={38} color="#fff" /></span></Chip>
      <Chime start={Math.max(0, c(2, 1))} />
      <Stage>
        <Base g={G2} pl={[-30, 44]} ql={[36, 40]} />
        <Seg a={M} b={N} color={GREY} w={7} dash="14 10" o={ease(f, c(0, 0.6), 12)} />
        <Seg a={M} b={V.P} color={PUR} w={11} o={ease(f, c(1, 0.3), 10)} />
        <Seg a={V.Q} b={N} color={ORG} w={11} o={ease(f, c(1, 0.6), 10)} />
        <Lbl p={add(mid(M, V.P), [0, -32])} text="6.5" color={PUR} size={48} o={ease(f, c(1, 0.3), 10)} />
        <Lbl p={add(mid(V.Q, N), [0, -32])} text="7.5" color={ORG} size={48} o={ease(f, c(1, 0.6), 10)} />
        <Dot p={M} color={PUR} r={13} o={ease(f, c(0, 0.6), 8)} />
        <Dot p={N} color={ORG} r={13} o={ease(f, c(0, 0.6), 8)} />
        <Seg a={V.P} b={lerp(V.P, g1, ext)} color={PUR} w={6} />
        <Seg a={V.Q} b={lerp(V.Q, g2, ext)} color={ORG} w={6} />
        <Seg a={V.P} b={V.Q} color={GRN} w={12} o={ease(f, c(2, 0.3), 10)} dash="14 9" />
        <Brk x0={g1[0]} x1={g2[0]} y={g1[1] + 84} p={gap} color={RED} />
        <Lbl p={[mid(g1, g2)[0], g1[1] + 128]} text="2" color={RED} size={52} o={gap} />
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const { A, D, P, Q } = S1;
  const M = S(M1), N = S(N1);
  return (
    <>
      <Card y={130} start={c(1, 0.5)} size={40} border={GRN}>PQ = midline − ½ AD − ½ BC</Card>
      <Stage>
        <Poly pts={[A, D, P]} fill={PUR} o={0.2 * ease(f, c(0, 0.2), 12)} />
        <Base g={G1} />
        <Sq v={P} a={A} b={D} color={PUR} o={ease(f, c(0, 0.35), 10)} />
        <Seg a={M} b={N} color={GREY} w={7} dash="14 10" o={ease(f, c(1, 0.15), 12)} />
        <Seg a={M} b={P} color={PUR} w={11} o={ease(f, c(1, 0.3), 10)} />
        <Dot p={M} color={PUR} r={13} o={ease(f, c(1, 0.25), 8)} />
        <Lbl p={add(M, [30, 38])} text="M" color={PUR} o={ease(f, c(1, 0.25), 8)} />
        <Lbl p={add(mid(M, P), [0, -34])} text="½ AD" color={PUR} size={44} o={ease(f, c(1, 0.45), 10)} />
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-right-angle': RightAngle,
  'sol1-half-leg': HalfLeg,
  'sol1-height': Height,
  'sol1-finish': Finish,
  'sol2-land': Land,
  'sol2-half': Half,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Mind the gap!", the trapezoid with its four half-angle marks and a dashed PQ with "?". No midline, no answer.
export const Thumb: React.FC = () => {
  const { A, B, C: C2, D, P, Q } = mpts(GT);
  const corner = (v: Pt, n1: Pt, bis: Pt, n2: Pt, col: string) => (
    <>
      <Arc v={v} a={n1} b={bis} r={40} color={col} w={7} />
      <Arc v={v} a={bis} b={n2} r={40} color={col} w={7} />
    </>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Mind the', <span style={{ color: RED }}>gap!</span>]}>
      <svg viewBox="30 0 690 330" style={{ width: '100%', height: '100%' }}>
        <Base g={GT} lw={1.5} fs={44} letters={0} />
        {corner(A, B, P, D, PUR)}
        {corner(D, C2, P, A, PUR)}
        {corner(B, A, Q, C2, ORG)}
        {corner(C2, D, Q, B, ORG)}
        <Dot p={P} color={GRN} r={15} />
        <Dot p={Q} color={GRN} r={15} />
        <Seg a={P} b={Q} color={GRN} w={12} dash="16 10" />
        <Lbl p={[mid(P, Q)[0], P[1] - 64]} text="?" color={GRN} size={80} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
