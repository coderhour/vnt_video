import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-incircle-excircle-gap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ORG = '#f5a524';
const PUR = C.violet;
const BLU = '#3b82f6';
const GRN = C.primary;
const RED = C.red;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- geometry (maths units, y up, true shape: A = 60 degrees, B ~ 39.7, C ~ 80.3) ----------
const Am: Pt = [8.7523, 7.2746];
const Bm: Pt = [0, 0];
const Cm: Pt = [10, 0];
const Im: Pt = [7, 2.5293];
const rI = 2.5293;
const Jm: Pt = [3, -8.3028];
const rJ = 8.3028;
const Dm: Pt = [7, 0];
const Em: Pt = [3, 0];
const Fm: Pt = [5.3833, 4.4744];
const Gm: Pt = [9.4929, 2.9568];
const Tm: Pt = [-2.3071, -1.9176];
const Um: Pt = [11.1833, -6.8993];
const Mm: Pt = [5, 0];
const Hm: Pt = [5.9142, 4.9157];

type VM = ((p: Pt) => Pt) & { k: number; ox: number; oy: number };
const view = (ox: number, oy: number, k: number): VM => Object.assign((p: Pt): Pt => [ox + p[0] * k, oy - p[1] * k], { k, ox, oy });
const lerpView = (a: VM, b: VM, t: number) => view(a.ox + (b.ox - a.ox) * t, a.oy + (b.oy - a.oy) * t, a.k + (b.k - a.k) * t);
const PV = view(350, 310, 33); // full figure
const ZV = view(160, 720, 62); // zoomed triangle

const scale = (p: Pt, s: number): Pt => [p[0] * s, p[1] * s];
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};
const away = (p: Pt, q: Pt, from: Pt, d: number): Pt => {
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 26 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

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
        const c = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 16} y1={cy + ux * 16} x2={cx + uy * 16} y2={cy - ux * 16} />;
      })}
    </g>
  );
};

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const d1 = unit(t, toward);
  const d2 = unit(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

const Poly3: React.FC<{ pts: Pt[]; fill: string; fo: number; stroke?: string; sw?: number; o?: number }> = ({ pts, fill, fo, stroke, sw = 0, o = 1 }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={fill} fillOpacity={fo} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={o} />;

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; o: number }> = ({ a, b, color, o }) => {
  if (o <= 0) return null;
  const u = unit(a, b);
  const hx = b[0] - u[0] * 18;
  const hy = b[1] - u[1] * 18;
  return (
    <g opacity={o}>
      <line x1={a[0]} y1={a[1]} x2={hx} y2={hy} stroke={color} strokeWidth={7} strokeLinecap="round" />
      <path d={`M ${b[0]} ${b[1]} L ${hx - u[1] * 12} ${hy + u[0] * 12} L ${hx + u[1] * 12} ${hy - u[0] * 12} Z`} fill={color} />
    </g>
  );
};

/** Horizontal bracket from x1 to x2 at height y, with end ticks. */
const Brk: React.FC<{ x1: number; x2: number; y: number; color?: string; o?: number; w?: number }> = ({ x1, x2, y, color = C.ink, o = 1, w = 5 }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" fill="none">
      <path d={`M ${x1} ${y - 11} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y - 11}`} />
    </g>
  );

/** 60-degree arc at A (between AB and AC). */
const Arc60: React.FC<{ m: VM; o: number; r?: number; label?: string; labelR?: number; size?: number; color?: string; left?: boolean }> = ({ m, o, r = 40, label = '60°', labelR, size = 44, color = C.ink, left }) => {
  if (o <= 0) return null;
  const A = m(Am);
  const uB = unit(A, m(Bm));
  const uC = unit(A, m(Cm));
  const p1: Pt = [A[0] + uC[0] * r, A[1] + uC[1] * r];
  const p2: Pt = [A[0] + uB[0] * r, A[1] + uB[1] * r];
  const bx = uB[0] + uC[0];
  const by = uB[1] + uC[1];
  const bl = Math.hypot(bx, by);
  const lr = labelR ?? r + 38;
  return (
    <>
      <path d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 1 ${p2[0]} ${p2[1]}`} fill="none" stroke={color} strokeWidth={6} opacity={o} />
      <Lbl p={left ? [A[0] - 84, A[1] + 4] : [A[0] + (bx / bl) * lr, A[1] + (by / bl) * lr]} text={label} size={size} color={color} o={o} />
    </>
  );
};

type FigProps = {
  m: VM;
  tri?: number;
  fillO?: number;
  inc?: number;
  exc?: number;
  incW?: number;
  excW?: number;
  ext?: number;
  dots?: number;
  letters?: number;
  dl?: number;
  el?: number;
  dBelow?: boolean;
  children?: React.ReactNode;
};
/** The triangle, incircle (green), excircle (purple), extensions, D / E dots and letters. */
const Fig: React.FC<FigProps> = ({ m, tri = 1, fillO = 0.1, inc = 1, exc = 1, incW = 6, excW = 6, ext = 1, dots = 1, letters = 1, dl = 0, el = 0, dBelow = false, children }) => {
  const k = m.k;
  const A = m(Am);
  const B = m(Bm);
  const Cc = m(Cm);
  const I = m(Im);
  const J = m(Jm);
  const D = m(Dm);
  const E = m(Em);
  const lab = dBelow ? 48 : -44;
  return (
    <>
      {exc > 0 && <circle cx={J[0]} cy={J[1]} r={rJ * k} fill={PUR} fillOpacity={0.07 * exc} stroke={PUR} strokeWidth={excW} opacity={exc} />}
      {ext > 0 && (
        <>
          <Seg a={B} b={m(scale(Tm, 1.22))} color="#999" w={4} o={ext} dash="12 10" />
          <Seg a={Cc} b={m([Cm[0] + (Um[0] - Cm[0]) * 1.2, (Um[1]) * 1.2])} color="#999" w={4} o={ext} dash="12 10" />
        </>
      )}
      <Poly3 pts={[A, B, Cc]} fill={GRN} fo={fillO} />
      <Poly3 pts={[A, B, Cc]} fill="none" fo={0} stroke={C.ink} sw={7} o={tri} />
      {inc > 0 && <circle cx={I[0]} cy={I[1]} r={rI * k} fill={GRN} fillOpacity={0.1 * inc} stroke={GRN} strokeWidth={incW} opacity={inc} />}
      {children}
      <Dot p={D} color={GRN} o={dots} />
      <Dot p={E} color={PUR} o={dots} />
      <Lbl p={[A[0] + 46, A[1] - 6]} text="A" o={letters} />
      <Lbl p={[B[0] - 38, B[1] - 26]} text="B" o={letters} />
      <Lbl p={[Cc[0] + 42, Cc[1] - 26]} text="C" o={letters} />
      <Lbl p={[D[0], D[1] + lab]} text="D" color={GRN} o={dl} />
      <Lbl p={[E[0], E[1] + lab]} text="E" color={PUR} o={el} />
    </>
  );
};

// ---------- html helpers ----------
const R: React.FC<{ x: number; y: number; tex: string; s: number; size?: number; color?: string; out?: number; dim?: number; box?: boolean; dy?: number }> = ({ x, y, tex, s, size = 52, color = C.ink, out, dim = 1, box, dy = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 14);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10)) * dim;
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, opacity: o, transform: `translateY(${(1 - p) * 20}px)`, whiteSpace: 'nowrap', ...(box ? { border: `6px solid ${C.green}`, borderRadius: 22, padding: '6px 26px', background: C.card } : {}) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const TA: React.FC<{ p: Pt; tex: string; s: number; size?: number; color?: string; out?: number }> = ({ p, tex, s, size = 48, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%,-50%)', opacity: o, background: 'rgba(246,247,251,0.9)', borderRadius: 12, padding: '0 8px', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; s: number; color?: string; size?: number; out?: number; children: React.ReactNode; solid?: boolean }> = ({ x, y, s, color = GRN, size = 44, out, children, solid }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  const o = p * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - p) * 18}px)`, background: solid ? color : C.card, color: solid ? '#fff' : color, border: `5px solid ${color}`, borderRadius: 999, padding: '4px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 12 }}>
      {children}
    </div>
  );
};

const CH = ['7\\sqrt3', '14\\sqrt3', '21\\sqrt3', '25\\sqrt3', '42\\sqrt3'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; lit?: number; litAt?: number; size?: number }> = ({ x, y, start, lit, litAt = 0, size = 46 }) => {
  const f = useCurrentFrame();
  const l = lit !== undefined ? ease(f, litAt, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CH.map((c, i) => {
        const on = lit === i ? l : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: on > 0.01 ? `rgba(33,196,93,${0.18 + 0.1 * on})` : C.card, border: `5px solid ${on > 0.01 ? C.green : 'transparent'}`, borderRadius: 18, padding: '6px 18px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 30, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h?: number; s: number; color?: string; pad?: string; children: React.ReactNode }> = ({ x, y, w, h, s, color, pad = '22px 36px', children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: pad, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', border: color ? `7px solid ${color}` : undefined, ...fadeUp(f, s) }}>{children}</div>
  );
};

const Bad: React.FC<{ s: number; x: number; y: number }> = ({ s, x, y }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 8);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 64, height: 64, borderRadius: 32, background: RED, color: '#fff', fontSize: 44, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p, transform: `scale(${0.6 + 0.4 * p})` }}>✗</div>;
};

/** Green answer pill with a chime. */
const AnswerPill: React.FC<{ x: number; y: number; tex: string; s: number; chimeAt: number }> = ({ x, y, tex, s, chimeAt }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 12);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {p > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, opacity: p, transform: `scale(${0.8 + 0.2 * p})`, background: C.green, color: '#fff', borderRadius: 30, padding: '4px 44px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex={tex} size={96} color="#fff" />
        </div>
      )}
    </>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; s: number; marks?: number[] }> = ({ x, y, w, s, marks = [] }) => {
  const f = useCurrentFrame();
  const mk = (i: number, ch: React.ReactNode) => {
    const p = ease(f, marks[i] ?? 1e9, 18);
    return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' }}>{ch}</span>;
  };
  const t = (tex: string) => <Tex tex={tex} size={48} />;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '30px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, s) }}>
      Triangle {t('ABC')} has {mk(0, <>{t('BC = 10')} and {t('\\angle A = 60^\\circ')}</>)}. The circle inside the triangle touches {t('BC')} at {mk(1, t('D'))}. A second circle, outside, touches {t('BC')} at {mk(2, t('E'))} and the extensions of {t('AB')} and {t('AC')}. If {mk(3, t('DE = 4'))}, what is the area of triangle {t('ABC')}?
    </div>
  );
};

// ================= scenes =================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = PV;
  const D = m(Dm);
  const E = m(Em);
  const M = m(Mm);
  const pr = (p: number) => ({ o: p < 1 ? 1 - p : 0, r: 14 + p * 40 });
  const p1 = Math.min(1, Math.max(0, ((f - a(0, 0.45)) % 45) / 45));
  const ringsOn = f >= a(0, 0.45) && f < a(0, 0.9);
  const arr = ease(f, a(0, 0.55), 14);
  const q = ease(f, a(1, 0.05), 14);
  return (
    <>
      <Stage>
        <Fig m={m} fillO={0.1 + 0.1 * q} dl={0} el={0}>
          {ringsOn && <Ring p={D} color={GRN} o={pr(p1).o} r={pr(p1).r} />}
          {ringsOn && <Ring p={E} color={PUR} o={pr(p1).o} r={pr(p1).r} />}
          <Seg a={[M[0], M[1] - 16]} b={[M[0], M[1] + 52]} color={C.muted} w={4} o={arr} dash="8 8" />
          <Arrow a={[M[0], M[1] + 38]} b={[D[0], M[1] + 38]} color={GRN} o={arr} />
          <Arrow a={[M[0], M[1] + 38]} b={[E[0], M[1] + 38]} color={PUR} o={arr} />
        </Fig>
        <Lbl p={[m(Am)[0] - 62, 122]} text="?" size={90} color={C.violet} o={q} />
      </Stage>
      <Chip x={800} y={250} s={a(0, 0.5)} color={PUR} size={54}>every triangle!</Chip>
      <Chip x={800} y={380} s={a(1, 0.15)} color={GRN} size={54} solid>Area = ?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = PV;
  const B = m(Bm);
  const Cc = m(Cm);
  const E = m(Em);
  const D = m(Dm);
  const yb = B[1] + 36;
  const bc = ease(f, a(1, 0.45), 12);
  const arc = ease(f, a(1, 0.8), 12);
  const dh = pulse(f, a(2, 0.1), a(2, 0.6));
  const eh = pulse(f, a(3, 0.1), a(3, 0.6));
  const dl = ease(f, a(2, 0.55), 8);
  const el = ease(f, a(3, 0.6), 8);
  const de = ease(f, a(4, 0.25), 12);
  const extHl = ease(f, a(3, 0.45), 14);
  return (
    <>
      <QCard x={800} y={110} w={1080} s={0} marks={[a(1, 0.45), a(2, 0.4), a(3, 0.5), a(4, 0.2)]} />
      <ChoiceRow x={800} y={640} start={(i) => a(5, 0.12 + i * 0.13)} />
      <Stage>
        <Fig m={m} dl={dl} el={el} incW={6 + 5 * dh} excW={6 + 5 * eh}>
          <Seg a={B} b={m(scale(Tm, 1.22))} color={PUR} w={6} o={extHl * 0.9} dash="12 10" />
          <Seg a={Cc} b={m([Cm[0] + (Um[0] - Cm[0]) * 1.2, Um[1] * 1.2])} color={PUR} w={6} o={extHl * 0.9} dash="12 10" />
          <Brk x1={B[0]} x2={Cc[0]} y={yb} o={bc} />
          <Lbl p={[(B[0] + Cc[0]) / 2, yb + 44]} text="BC = 10" size={48} o={bc} />
          <Arc60 m={m} o={arc} left />
          <Brk x1={E[0]} x2={D[0]} y={yb + 100} color={C.red} o={de} />
          <Lbl p={[(E[0] + D[0]) / 2, yb + 144]} text="DE = 4" color={C.red} size={48} o={de} />
        </Fig>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = PV;
  const A = m(Am);
  const B = m(Bm);
  const Cc = m(Cm);
  const D = m(Dm);
  const E = m(Em);
  const yb = B[1] + 36;
  const g = ease(f, a(1, 0.1), 12);
  return (
    <>
      <Stage>
        <Fig m={m} dl={1} el={1}>
          <Brk x1={B[0]} x2={Cc[0]} y={yb} />
          <Lbl p={[(B[0] + Cc[0]) / 2, yb + 44]} text="BC = 10" size={48} />
          <Arc60 m={m} o={1} left />
          <Brk x1={E[0]} x2={D[0]} y={yb + 100} color={C.red} o={ease(f, a(1, 0.5), 12)} />
          <Lbl p={[(E[0] + D[0]) / 2, yb + 144]} text="DE = 4" color={C.red} size={48} o={ease(f, a(1, 0.5), 12)} />
          <Seg a={A} b={B} color={ORG} w={12} o={g} />
          <Seg a={A} b={Cc} color={BLU} w={12} o={g} />
          <Lbl p={away(A, B, m(Im), 40)} text="?" size={64} color={ORG} o={g} />
          <Lbl p={away(A, Cc, m(Im), 40)} text="?" size={64} color={BLU} o={g} />
        </Fig>
      </Stage>
      <Chip x={820} y={200} s={a(0, 0.25)} size={52}>
        <Tex tex="BC = 10" size={52} color={GRN} />
      </Chip>
      <Chip x={820} y={320} s={a(0, 0.65)} size={52}>
        <Tex tex={'\\angle A = 60^\\circ'} size={52} color={GRN} />
      </Chip>
      <Chip x={820} y={470} s={a(1, 0.45)} color={RED} size={52}>
        <Tex tex="DE = 4" size={52} color={RED} />
      </Chip>
      <Chip x={820} y={600} s={a(1, 0.8)} color={PUR} size={56} solid>Area = ?</Chip>
    </>
  );
};

const makePause = (prompt: 'q1' | 'q2'): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  if (prompt === 'q1') {
    const m = PV;
    const B = m(Bm);
    const Cc = m(Cm);
    const D = m(Dm);
    const E = m(Em);
    const yb = B[1] + 36;
    return (
      <>
        <Stage>
          <Fig m={m} dl={1} el={1}>
            <Brk x1={B[0]} x2={Cc[0]} y={yb} />
            <Lbl p={[(B[0] + Cc[0]) / 2, yb + 44]} text="BC = 10" size={48} />
            <Arc60 m={m} o={1} left />
            <Brk x1={E[0]} x2={D[0]} y={yb + 100} color={C.red} />
            <Lbl p={[(E[0] + D[0]) / 2, yb + 144]} text="DE = 4" color={C.red} size={48} />
          </Fig>
        </Stage>
        <Chip x={820} y={160} s={0} size={50}><Tex tex="BC = 10" size={50} color={GRN} /></Chip>
        <Chip x={820} y={270} s={4} size={50}><Tex tex={'\\angle A = 60^\\circ'} size={50} color={GRN} /></Chip>
        <Chip x={820} y={380} s={8} color={RED} size={50}><Tex tex="DE = 4" size={50} color={RED} /></Chip>
        <Chip x={820} y={500} s={12} color={PUR} size={54} solid>Area = ?</Chip>
        <ChoiceRow x={800} y={740} start={() => 0} size={44} />
        <Countdown scene={scene} seconds={5} x={1560} y={400} tick={TICK} />
        <div style={{ position: 'absolute', opacity: f * 0 }} />
      </>
    );
  }
  const m = VV;
  return (
    <>
      <Stage>
        <VarFig m={m} marks={1} />
      </Stage>
      <Chip x={820} y={160} s={0} size={50}><Tex tex="BC = 7" size={50} color={GRN} /></Chip>
      <Chip x={820} y={270} s={4} size={50}><Tex tex={'\\angle A = 60^\\circ'} size={50} color={GRN} /></Chip>
      <Chip x={820} y={380} s={8} color={RED} size={50}><Tex tex="DE = 3" size={50} color={RED} /></Chip>
      <Chip x={820} y={500} s={12} color={PUR} size={54} solid>Area = ?</Chip>
      <Countdown scene={scene} seconds={5} x={1560} y={440} tick={TICK} />
    </>
  );
};

// ---------- solution 1 ----------
const Tangents: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = PV;
  const A = m(Am);
  const B = m(Bm);
  const Cc = m(Cm);
  const F = m(Fm);
  const G = m(Gm);
  const D = m(Dm);
  const I = m(Im);
  const side = ease(f, a(0, 0.05), 14) * (1 - ease(f, a(1, 0.0), 12));
  // side diagram: circle + outside point, two equal tangents
  const cc: Pt = [1180, 400];
  const rr = 100;
  const P0: Pt = [1640, 400];
  const th = Math.acos(rr / 460);
  const T1: Pt = [cc[0] + rr * Math.cos(th), cc[1] - rr * Math.sin(th)];
  const T2: Pt = [cc[0] + rr * Math.cos(th), cc[1] + rr * Math.sin(th)];
  const fl = ease(f, a(1, 0.25), 8);
  const pairs = [ease(f, a(2, 0.3), 10), ease(f, a(2, 0.55), 10), ease(f, a(2, 0.85), 10)];
  const hl = (n: number) => (side > 0 ? 0 : n);
  return (
    <>
      <Stage>
        <g opacity={side}>
          <circle cx={cc[0]} cy={cc[1]} r={rr} fill={GRN} fillOpacity={0.12} stroke={GRN} strokeWidth={7} />
          <Seg a={P0} b={T1} color={ORG} w={9} />
          <Seg a={P0} b={T2} color={ORG} w={9} />
          <Dot p={T1} color={C.ink} r={9} />
          <Dot p={T2} color={C.ink} r={9} />
          <Dot p={P0} color={C.ink} r={11} />
          <Ticks p={P0} q={T1} n={1} color={ORG} o={1} />
          <Ticks p={P0} q={T2} n={1} color={ORG} o={1} />
        </g>
        <Fig m={m} exc={0.25} ext={0} dl={1} el={0} incW={9}>
          <Dot p={F} color={ORG} r={11} o={fl} />
          <Dot p={G} color={ORG} r={11} o={fl} />
          <Lbl p={[F[0] - 44, F[1] - 18]} text="F" color={ORG} o={fl} />
          <Lbl p={[G[0] + 44, G[1] - 6]} text="G" color={ORG} o={fl} />
          <Seg a={A} b={F} color={ORG} w={13} o={pairs[0]} />
          <Seg a={A} b={G} color={ORG} w={13} o={pairs[0]} />
          <Seg a={B} b={F} color={PUR} w={13} o={pairs[1]} />
          <Seg a={B} b={D} color={PUR} w={13} o={pairs[1]} />
          <Seg a={Cc} b={G} color={BLU} w={13} o={pairs[2]} />
          <Seg a={Cc} b={D} color={BLU} w={13} o={pairs[2]} />
          <Ticks p={A} q={F} n={1} color={C.ink} o={pairs[0]} />
          <Ticks p={A} q={G} n={1} color={C.ink} o={pairs[0]} />
          <Ticks p={B} q={F} n={2} color={C.ink} o={pairs[1]} />
          <Ticks p={B} q={D} n={2} color={C.ink} o={pairs[1]} />
          <Ticks p={Cc} q={G} n={3} color={C.ink} o={pairs[2]} />
          <Ticks p={Cc} q={D} n={3} color={C.ink} o={pairs[2]} />
        </Fig>
      </Stage>
      {side > 0 && <div style={{ position: 'absolute', left: 900, top: 560, width: 800, textAlign: 'center', fontSize: 56, fontWeight: 900, color: ORG, opacity: side }}>two tangents, equal length</div>}
      <Chip x={820} y={130} s={a(1, 0.6)} color={ORG} size={48}>AB is the longer side</Chip>
      <R x={820} y={hl(250)} tex={cl(ORG, 'AF = AG')} s={a(2, 0.3)} />
      <R x={820} y={hl(340)} tex={cl(PUR, 'BF = BD')} s={a(2, 0.55)} />
      <R x={820} y={hl(430)} tex={cl(BLU, 'CG = CD')} s={a(2, 0.85)} />
      <R x={820} y={530} tex={f >= a(3, 0.5) ? `AB - AC = (${cl(ORG, '\\cancel{AF}')} + BF) - (${cl(ORG, '\\cancel{AG}')} + CG)` : 'AB - AC = (AF + BF) - (AG + CG)'} s={a(3, 0.05)} size={50} />
      <R x={820} y={640} tex={'AB - AC = BD - DC'} s={a(3, 0.75)} size={62} box />
      <Chip x={1180} y={790} s={a(4, 0.45)} color={RED} size={38}>the gap</Chip>
    </>
  );
};

const Excircle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = PV;
  const A = m(Am);
  const B = m(Bm);
  const Cc = m(Cm);
  const E = m(Em);
  const T = m(Tm);
  const U = m(Um);
  const t0 = ease(f, a(0, 0.35), 14);
  const bt = ease(f, a(1, 0.1), 12);
  const cu = ease(f, a(1, 0.3), 12);
  return (
    <>
      <Stage>
        <Fig m={m} inc={0.3} excW={9} dl={1} el={1}>
          <Seg a={A} b={T} color={ORG} w={11} o={t0 * 0.95} />
          <Seg a={A} b={U} color={ORG} w={11} o={t0 * 0.95} />
          <Ticks p={A} q={B} n={1} color={C.ink} o={t0} />
          <Ticks p={A} q={Cc} n={1} color={C.ink} o={t0} />
          <Seg a={B} b={T} color={PUR} w={11} o={bt} />
          <Seg a={B} b={E} color={PUR} w={11} o={bt} />
          <Ticks p={B} q={T} n={2} color={C.ink} o={bt} />
          <Ticks p={B} q={E} n={2} color={C.ink} o={bt} />
          <Seg a={Cc} b={U} color={BLU} w={11} o={cu} />
          <Seg a={Cc} b={E} color={BLU} w={11} o={cu} />
          <Ticks p={Cc} q={U} n={3} color={C.ink} o={cu} />
          <Ticks p={Cc} q={E} n={3} color={C.ink} o={cu} />
          <Dot p={T} color={PUR} r={11} o={t0} />
          <Dot p={U} color={PUR} r={11} o={t0} />
          <Lbl p={[T[0] - 36, T[1] + 30]} text="T" color={PUR} o={t0} />
          <Lbl p={[U[0] + 40, U[1] + 6]} text="U" color={PUR} o={t0} />
        </Fig>
      </Stage>
      <R x={820} y={160} tex={cl(ORG, 'AT = AU')} s={a(0, 0.55)} />
      <R x={820} y={240} tex={cl(PUR, 'BT = BE')} s={a(1, 0.1)} />
      <R x={820} y={320} tex={cl(BLU, 'CU = CE')} s={a(1, 0.3)} />
      <R x={820} y={420} tex={`${cl(ORG, 'AT')} = AB + ${cl(PUR, 'BE')}`} s={a(1, 0.55)} />
      <R x={820} y={500} tex={`${cl(ORG, 'AU')} = AC + ${cl(BLU, 'EC')}`} s={a(1, 0.78)} />
      <R x={820} y={610} tex={'AB + BE = AC + EC'} s={a(2, 0.1)} />
      <R x={820} y={700} tex={'BE - EC = AC - AB'} s={a(2, 0.4)} size={62} box />
      <Chip x={1490} y={600} s={a(2, 0.7)} color={PUR} size={36}>same gap, flipped!</Chip>
    </>
  );
};

const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = PV;
  const B = m(Bm);
  const D = m(Dm);
  const E = m(Em);
  const M = m(Mm);
  const mir = ease(f, a(1, 0.0), 14);
  const gapB = ease(f, a(1, 0.25), 14);
  const lab = ease(f, a(2, 0.2), 10);
  const yb = B[1] + 85;
  // number line (right panel): 0 .. 10 over x 860..1820
  const nx = (v: number) => 860 + v * 96;
  const ny = 560;
  const nl = ease(f, a(0, 0.15), 14);
  const n2 = ease(f, a(0, 0.6), 12);
  return (
    <>
      <Stage>
        <Fig m={m} dl={1} el={1}>
          <Dot p={M} color={C.ink} r={9} o={nl} />
          <Lbl p={[M[0], M[1] - 42]} text="M" o={nl} />
          <Seg a={[M[0], M[1] - 12]} b={[M[0], M[1] + 52]} color={C.muted} w={4} o={mir} dash="8 8" />
          <Arrow a={[M[0], M[1] + 38]} b={[D[0], M[1] + 38]} color={GRN} o={mir} />
          <Arrow a={[M[0], M[1] + 38]} b={[E[0], M[1] + 38]} color={PUR} o={mir} />
          <Brk x1={E[0]} x2={D[0]} y={yb} color={RED} o={gapB * (1 - 0.6 * lab)} />
          <Lbl p={[M[0], yb + 42]} text="gap" color={RED} size={44} o={gapB * (1 - lab)} />
          <Brk x1={B[0]} x2={E[0]} y={yb} color={PUR} o={lab} />
          <Lbl p={[(B[0] + E[0]) / 2, yb + 42]} text="BE = 3" color={PUR} size={44} o={lab} />
          <Brk x1={B[0]} x2={D[0]} y={yb + 95} color={GRN} o={lab} />
          <Lbl p={[(B[0] + D[0]) / 2, yb + 137]} text="BD = 7" color={GRN} size={44} o={lab} />
        </Fig>
        {/* number line copy of BC */}
        <g opacity={nl}>
          <Seg a={[nx(0), ny]} b={[nx(10), ny]} color={C.ink} w={7} />
          {[0, 5, 10].map((v) => (
            <g key={v}>
              <Seg a={[nx(v), ny - 14]} b={[nx(v), ny + 14]} color={C.ink} w={6} />
              <Lbl p={[nx(v), ny + 50]} text={v === 5 ? 'M' : v === 0 ? 'B' : 'C'} size={44} />
            </g>
          ))}
          <Dot p={[nx(7), ny]} color={GRN} r={13} o={n2} />
          <Dot p={[nx(3), ny]} color={PUR} r={13} o={n2} />
          <Lbl p={[nx(7), ny - 40]} text="D" color={GRN} size={44} o={n2} />
          <Lbl p={[nx(3), ny - 40]} text="E" color={PUR} size={44} o={n2} />
        </g>
        <g>
          <Arrow a={[nx(5), ny + 100]} b={[nx(7), ny + 100]} color={GRN} o={mir} />
          <Arrow a={[nx(5), ny + 100]} b={[nx(3), ny + 100]} color={PUR} o={mir} />
        </g>
      </Stage>
      <R x={820} y={140} tex={'BD + DC = 10'} s={a(0, 0.1)} />
      <R x={820} y={235} tex={`BD = 5 + \\dfrac{\\text{gap}}{2}`} s={a(0, 0.45)} color={GRN} />
      <R x={820} y={365} tex={`BE = 5 - \\dfrac{\\text{gap}}{2}`} s={a(0, 0.7)} color={PUR} />
      <R x={820} y={705} tex={'AB - AC = 4'} s={a(1, 0.55)} size={72} box />
      {/* chime at end of line 2 */}
      <Sequence from={a(1, 0.86)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

/** Height CH + triangle AHC, shared by the sixty scene. */
const SixtyFig: React.FC<{ m: VM; sh: number; hl: number; extra?: React.ReactNode }> = ({ m, sh, hl, extra }) => {
  const A = m(Am);
  const B = m(Bm);
  const Cc = m(Cm);
  const H = m(Hm);
  return (
    <>
      <Poly3 pts={[A, H, Cc]} fill={PUR} fo={0.18 * sh} />
      <Seg a={H} b={B} color={ORG} w={13} o={hl} />
      {extra}
    </>
  );
};

const Sixty: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tr = ease(f, 6, 50);
  const m = lerpView(PV, ZV, tr);
  const exc = 1 - ease(f, 6, 30);
  const A = m(Am);
  const B = m(Bm);
  const Cc = m(Cm);
  const H = m(Hm);
  const ch = ease(f, a(0, 0.5), 16);
  const hmark = ease(f, a(0, 0.8), 10);
  const sh = ease(f, a(1, 0.1), 14);
  const hb = ease(f, a(3, 0.15), 12);
  const tri = ease(f, a(4, 0.1), 14);
  const merged = f >= a(5, 0.55);
  const Hc: Pt = [H[0] + (Cc[0] - H[0]) * ch, H[1] + (Cc[1] - H[1]) * ch];
  return (
    <>
      <Stage>
        <Fig m={m} exc={exc} ext={exc} inc={0.12 + 0.88 * (1 - ease(f, 6, 24)) * 0 + 0.1 * (1 - ease(f, 6, 24))} dots={1 - ease(f, 6, 24)} fillO={0.1}>
          <SixtyFig m={m} sh={sh} hl={hb} />
          <Dot p={H} color={PUR} r={10} o={ch} />
          <Lbl p={[H[0] - 46, H[1] - 24]} text="H" color={PUR} o={ch} />
          <RightMark at={H} toward={Cc} along={A} o={hmark} />
          <Arc60 m={m} o={sh} r={60} labelR={105} size={42} />
          <Lbl p={[Cc[0] - 68, Cc[1] - 135]} text="30°" size={36} color={PUR} o={sh} />
          <Poly3 pts={[Cc, H, B]} fill={ORG} fo={0.22 * tri} stroke={ORG} sw={6} o={tri} />
          <Seg a={H} b={Hc} color={PUR} w={8} o={ch > 0 ? 1 : 0} />
        </Fig>
      </Stage>
      <R x={880} y={95} tex={'AH = \\dfrac{AC}{2}'} s={a(1, 0.5)} size={50} />
      <R x={1330} y={95} tex={'CH = \\dfrac{\\sqrt3}{2}\\,AC'} s={a(2, 0.4)} color={PUR} size={50} />
      <R x={880} y={225} tex={'HB = AB - \\dfrac{AC}{2}'} s={a(3, 0.4)} color={ORG} size={50} />
      <R x={880} y={350} tex={'CH^2 + HB^2 = BC^2 = 100'} s={a(4, 0.45)} size={52} />
      <R x={880} y={440} tex={`${cl(PUR, '\\dfrac34 AC^2')} + AB^2 - AB\\cdot AC + ${cl(ORG, '\\dfrac14 AC^2')}`} s={a(5, 0.1)} size={50} />
      <R x={880} y={575} tex={'= 100'} s={a(5, 0.3)} size={50} />
      {merged && <R x={1110} y={575} tex={`${cl(PUR, '\\dfrac34')} + ${cl(ORG, '\\dfrac14')} = 1`} s={a(5, 0.55)} size={48} color={C.green} />}
      <R x={880} y={715} tex={'AB^2 + AC^2 - AB\\cdot AC = 100'} s={a(6, 0.3)} size={58} box />
      <Chip x={1560} y={590} s={a(6, 0.5)} color={C.green} size={38} solid>60° rule</Chip>
    </>
  );
};

const SmallFig: React.FC<{ extra?: React.ReactNode; inc?: number; dl?: number }> = ({ extra, inc = 1, dl = 0 }) => {
  const m = ZV;
  return (
    <Stage>
      <Fig m={m} exc={0} ext={0} inc={inc} dl={dl} dBelow>
        {extra}
      </Fig>
    </Stage>
  );
};

const Square: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const m = ZV;
  const A = m(Am);
  const B = m(Bm);
  const Cc = m(Cm);
  return (
    <>
      <Stage>
        <Fig m={m} exc={0} ext={0} inc={0.12} dots={0}>
          <Seg a={A} b={B} color={ORG} w={11} o={ease(f, a(0, 0.1), 12)} />
          <Seg a={A} b={Cc} color={BLU} w={11} o={ease(f, a(0, 0.1), 12)} />
          <Arc60 m={m} o={1} r={60} labelR={105} size={42} />
        </Fig>
      </Stage>
      <Chip x={900} y={110} s={a(0, 0.05)} color={RED} size={46}><Tex tex={'AB - AC = 4'} size={48} color={RED} /></Chip>
      <R x={900} y={200} tex={'\\begin{aligned}(AB - AC)^2 &= AB^2 + AC^2 \\\\ &\\quad - 2\\,AB\\cdot AC\\end{aligned}'} s={a(0, 0.35)} size={50} />
      <R x={900} y={380} tex={'100 = AB^2 + AC^2 - AB\\cdot AC'} s={a(1, 0.1)} size={50} />
      <R x={900} y={455} tex={'= (AB - AC)^2 + AB\\cdot AC'} s={a(1, 0.3)} size={50} />
      <Chip x={900} y={535} s={a(1, 0.55)} color={PUR} size={40}><Tex tex={'-2 + 1 = -1'} size={48} color={PUR} /></Chip>
      <R x={900} y={617} tex={'100 = 4^2 + AB\\cdot AC = 16 + AB\\cdot AC'} s={a(2, 0.15)} size={50} />
      <R x={900} y={705} tex={'AB\\cdot AC = 84'} s={a(2, 0.8)} size={66} box />
      <Sequence from={a(2, 0.9)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Area: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const m = ZV;
  const A = m(Am);
  const B = m(Bm);
  const Cc = m(Cm);
  const H = m(Hm);
  const g = ease(f, a(0, 0.3), 12);
  return (
    <>
      <Stage>
        <Fig m={m} exc={0} ext={0} inc={0.12} dots={0}>
          <Seg a={A} b={B} color={ORG} w={13} o={g} />
          <Seg a={Cc} b={H} color={PUR} w={9} dash="14 10" o={g} />
          <RightMark at={H} toward={Cc} along={A} o={g} />
          <Lbl p={[H[0] - 46, H[1] - 24]} text="H" color={PUR} o={g} />
        </Fig>
      </Stage>
      <R x={900} y={70} tex={'\\text{Area} = \\dfrac12 \\cdot AB \\cdot CH'} s={a(0, 0.5)} size={48} />
      <R x={900} y={200} tex={'= \\dfrac12 \\cdot AB \\cdot \\dfrac{\\sqrt3}{2}\\,AC'} s={a(1, 0.1)} size={48} />
      <R x={900} y={335} tex={'= \\dfrac{\\sqrt3}{4} \\cdot AB \\cdot AC'} s={a(1, 0.4)} size={48} />
      <R x={900} y={470} tex={'= \\dfrac{\\sqrt3}{4} \\cdot 84'} s={a(1, 0.75)} size={48} />
      <AnswerPill x={900} y={620} tex={'21\\sqrt3'} s={a(2, 0.12)} chimeAt={a(2, 0.9)} />
      <div style={{ position: 'absolute', left: 1330, top: 640, whiteSpace: 'nowrap', fontSize: 38, fontWeight: 800, color: C.muted, opacity: ease(f, a(2, 0.7), 12) }}>No AB or AC needed</div>
      <ChoiceRow x={880} y={780} start={() => a(2, 0.1)} lit={2} litAt={a(2, 0.65)} size={40} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const m = ZV;
  const A = m(Am);
  const B = m(Bm);
  const Cc = m(Cm);
  const F = m(Fm);
  const G = m(Gm);
  const D = m(Dm);
  const I = m(Im);
  const pieces = ease(f, a(0, 0.35), 14);
  const lab7 = ease(f, a(1, 0.2), 10);
  const ai = ease(f, a(4, 0.2), 16);
  const rm = ease(f, a(4, 0.6), 10);
  const slices = ease(f, a(5, 0.2), 14);
  const rad = ease(f, a(5, 0.3), 12);
  const afi = ease(f, a(4, 0.55), 12);
  // rows slide up once a / b fade (line 5)
  const up = ease(f, a(4, 0.05), 14);
  const cy = 500 - up * 308;
  const sl = 'rgba(0,0,0,0)';
  void sl;
  const xs = 900;
  const E1 = ['y^2', 'z^2'];
  void E1;
  const struck = f >= a(2, 0.55);
  return (
    <>
      <Stage>
        <Fig m={m} exc={0} ext={0} inc={1} dl={1} dBelow>
          <Poly3 pts={[Cc, B, I]} fill={PUR} fo={0.16 * slices} />
          <Poly3 pts={[B, A, I]} fill={ORG} fo={0.16 * slices} />
          <Poly3 pts={[A, Cc, I]} fill={BLU} fo={0.16 * slices} />
          <Poly3 pts={[A, F, I]} fill={ORG} fo={0.3 * afi} />
          <Seg a={A} b={F} color={ORG} w={13} o={pieces} />
          <Seg a={A} b={G} color={ORG} w={13} o={pieces} />
          <Seg a={B} b={F} color={PUR} w={13} o={pieces} />
          <Seg a={B} b={D} color={PUR} w={13} o={pieces} />
          <Seg a={Cc} b={G} color={BLU} w={13} o={pieces} />
          <Seg a={Cc} b={D} color={BLU} w={13} o={pieces} />
          <Lbl p={away(A, F, I, 40)} text="x" color={ORG} o={pieces} />
          <Lbl p={away(A, G, I, 40)} text="x" color={ORG} o={pieces} />
          <Lbl p={away(B, F, I, 40)} text="y" color={PUR} o={pieces * (1 - lab7)} />
          <Lbl p={away(B, D, I, 40)} text="y" color={PUR} o={pieces * (1 - lab7)} />
          <Lbl p={away(Cc, G, I, 40)} text="z" color={BLU} o={pieces * (1 - lab7)} />
          <Lbl p={away(Cc, D, I, 40) } text="z" color={BLU} o={pieces * (1 - lab7)} />
          <Lbl p={away(B, F, I, 40)} text="y" color={PUR} o={lab7} />
          <Lbl p={away(Cc, G, I, 40)} text="z" color={BLU} o={lab7} />
          <Lbl p={away(B, D, I, 44)} text="7" color={PUR} o={lab7} />
          <Lbl p={away(Cc, D, I, 44)} text="3" color={BLU} o={lab7} />
          <Seg a={A} b={I} color={C.ink} w={6} dash="12 9" o={ai} />
          <Seg a={I} b={F} color={C.ink} w={5} o={rm} />
          <Seg a={I} b={D} color={C.ink} w={5} o={rad} />
          <Seg a={I} b={G} color={C.ink} w={5} o={rad} />
          <Seg a={I} b={A} color={C.ink} w={0} o={0} />
          <RightMark at={F} toward={A} along={I} o={rm} s={18} />
          <Lbl p={[(A[0] + I[0]) / 2 - 52, (A[1] + I[1]) / 2 + 6]} text="30°" size={40} color={C.ink} o={ai} />
          <Lbl p={[(A[0] + I[0]) / 2 + 52, (A[1] + I[1]) / 2 + 6]} text="30°" size={40} color={C.ink} o={ai} />
          <Lbl p={[(F[0] + I[0]) / 2 + 20, (F[1] + I[1]) / 2 + 34]} text="r" size={44} color={C.ink} o={rm} />
        </Fig>
      </Stage>
      {/* top chips */}
      <R x={xs} y={110} tex={`${cl(PUR, 'y = 7')}\\qquad ${cl(BLU, 'z = 3')}\\qquad s = x + y + z`} s={a(1, 0.3)} size={50} />
      <R x={xs} y={185} tex={'\\begin{aligned}(y + z)^2 &= (x + y)^2 + (x + z)^2 \\\\ &\\quad - (x + y)(x + z)\\end{aligned}'} s={a(2, 0.05)} size={46} out={a(4, 0.1)} />
      <R x={xs} y={335} tex={struck ? '\\begin{aligned}\\cancel{y^2} + 2yz + \\cancel{z^2} &= x^2 + xy + xz \\\\ &\\quad + \\cancel{y^2} + \\cancel{z^2} - yz\\end{aligned}' : '\\begin{aligned}y^2 + 2yz + z^2 &= x^2 + xy + xz \\\\ &\\quad + y^2 + z^2 - yz\\end{aligned}'} s={a(2, 0.3)} size={46} out={a(4, 0.1)} />
      <R x={xs} y={0} dy={cy} tex={'\\begin{aligned}3yz &= x^2 + xy + xz \\\\ &= x(x + y + z) = x\\,s\\end{aligned}'} s={a(3, 0.2)} size={50} />
      <R x={xs} y={385} tex={'x = \\sqrt3\\,r \\quad\\Rightarrow\\quad r = \\dfrac{x}{\\sqrt3}'} s={a(4, 0.7)} size={52} />
      <R x={xs} y={520} tex={'\\text{Area} = r \\cdot s'} s={a(5, 0.45)} size={52} />
      <R x={xs} y={585} tex={'= \\dfrac{x\\,s}{\\sqrt3} = \\dfrac{3yz}{\\sqrt3} = \\sqrt3\\,yz'} s={a(6, 0.35)} size={52} />
      <R x={xs} y={710} tex={'\\sqrt3 \\cdot 7 \\cdot 3 = 21\\sqrt3'} s={a(7, 0.4)} size={60} color={C.green} />
      <Sequence from={a(7, 0.88)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Card x={880} y={795} w={990} s={a(8, 0.45)} color={C.green} pad="6px 30px">
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 40, fontWeight: 900 }}>
          <span style={{ color: C.green }}>60° at A:</span>
          <Tex tex={'\\text{Area} = \\sqrt3 \\cdot BD \\cdot DC'} size={52} />
        </div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const TriMini: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10);
  const w = 230;
  const h = (w * Math.sqrt(3)) / 2;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: o }} width={200} height={200} viewBox="0 0 260 270">
      <path d={`M 15 215 L 245 215 L 130 ${215 - h} Z`} fill={GRN} fillOpacity={0.12} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <circle cx={130} cy={215} r={11} fill={GRN} />
      <circle cx={130} cy={215} r={19} fill="none" stroke={PUR} strokeWidth={6} />
      <text x={130} y={262} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={C.ink}>D = E</text>
    </svg>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const badge = (txt: string) => <div style={{ background: RED, color: '#fff', fontSize: 40, fontWeight: 900, borderRadius: 14, padding: '0 18px' }}>{txt}</div>;
  const hd = (txt: string, tex: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      {badge(txt)}
      <Tex tex={tex} size={52} color={RED} />
    </div>
  );
  const one = (txt: string, ans: string, expr: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
      {badge(txt)}
      <Tex tex={`${expr} = ${ans}`} size={50} color={C.ink} />
    </div>
  );
  return (
    <>
      <Card x={60} y={110} w={880} h={710} s={a(0, 0.15)} color={RED}>
        {hd('A', '7\\sqrt3')}
        <div style={{ fontSize: 36, fontWeight: 800, color: C.muted, marginTop: 14 }}>the 120° rule</div>
      </Card>
      <R x={100} y={290} tex={'100 = AB^2 + AC^2 + AB\\cdot AC'} s={a(1, 0.15)} size={50} />
      <R x={100} y={375} tex={'= (AB - AC)^2 + 3\\,AB\\cdot AC'} s={a(1, 0.5)} size={50} />
      <R x={100} y={460} tex={'= 16 + 3\\,AB\\cdot AC'} s={a(1, 0.8)} size={50} />
      <R x={100} y={545} tex={'AB\\cdot AC = 28'} s={a(2, 0.1)} size={54} color={RED} />
      <R x={100} y={640} tex={'\\dfrac{\\sqrt3}{4}\\cdot 28 = 7\\sqrt3'} s={a(2, 0.5)} size={54} color={RED} />
      <Bad s={a(2, 0.7)} x={850} y={130} />

      <Card x={980} y={110} w={880} h={185} s={a(3, 0.1)} color={RED} pad="10px 30px">
        {one('B', '14\\sqrt3', '\\dfrac{\\sqrt3}{2}\\cdot 28')}
      </Card>
      <Bad s={a(3, 0.6)} x={1780} y={135} />

      <Card x={980} y={315} w={880} h={305} s={a(4, 0.1)} color={RED} pad="14px 30px">
        {hd('D', '25\\sqrt3')}
        <div style={{ marginTop: 4 }}><Tex tex={'\\dfrac{\\sqrt3}{4}\\cdot 100 = 25\\sqrt3'} size={50} color={C.ink} /></div>
        <div style={{ fontSize: 40, fontWeight: 900, color: RED, marginTop: 2 }}>equilateral: DE = 0 ≠ 4</div>
      </Card>
      <TriMini x={1540} y={330} s={a(4, 0.35)} />
      <Bad s={a(4, 0.8)} x={1780} y={330} />

      <Card x={980} y={640} w={880} h={185} s={a(5, 0.1)} color={RED} pad="10px 30px">
        {one('E', '42\\sqrt3', '\\dfrac{\\sqrt3}{2}\\cdot 84')}
      </Card>
      <Bad s={a(5, 0.6)} x={1780} y={660} />
    </>
  );
};

// ---------- variant ----------
const VV = view(180, 640, 60);
const VA: Pt = [6.2857, 4.9487];
const VB: Pt = [0, 0];
const VC: Pt = [7, 0];
const VI: Pt = [5, 1.7321];
const VD: Pt = [5, 0];
const VE: Pt = [2, 0];
const VJ: Pt = [2, -5.7735];

const VarFig: React.FC<{ m: VM; marks: number; bc?: boolean; split?: number; children?: React.ReactNode }> = ({ m, marks, bc = true, split = 0, children }) => {
  const A = m(VA);
  const B = m(VB);
  const Cc = m(VC);
  const I = m(VI);
  const D = m(VD);
  const E = m(VE);
  const J = m(VJ);
  const yb = B[1] + 36;
  const uB = unit(A, B);
  const uC = unit(A, Cc);
  const r = 40;
  const p1: Pt = [A[0] + uC[0] * r, A[1] + uC[1] * r];
  const p2: Pt = [A[0] + uB[0] * r, A[1] + uB[1] * r];
  const bx = uB[0] + uC[0];
  const by = uB[1] + uC[1];
  const bl = Math.hypot(bx, by);
  return (
    <>
      <defs>
        <clipPath id="vclip">
          <rect x={0} y={0} width={1920} height={860} />
        </clipPath>
      </defs>
      <g clipPath="url(#vclip)">
        <circle cx={J[0]} cy={J[1]} r={5.7735 * m.k} fill={PUR} fillOpacity={0.07} stroke={PUR} strokeWidth={6} />
      </g>
      <Seg a={B} b={[B[0] - 90, B[1] + 90 * 0.8312]} color="#999" w={4} dash="12 10" />
      <Seg a={Cc} b={[Cc[0] + 40, Cc[1] + 40 * 6.9]} color="#999" w={4} dash="12 10" o={0} />
      <Poly3 pts={[A, B, Cc]} fill={GRN} fo={0.1} />
      <Poly3 pts={[A, B, Cc]} fill="none" fo={0} stroke={C.ink} sw={7} />
      <circle cx={I[0]} cy={I[1]} r={Math.sqrt(3) * m.k} fill={GRN} fillOpacity={0.1} stroke={GRN} strokeWidth={6} />
      <Dot p={D} color={GRN} />
      <Dot p={E} color={PUR} />
      <Lbl p={[A[0] + 46, A[1] - 6]} text="A" />
      <Lbl p={[B[0] - 38, B[1] - 26]} text="B" />
      <Lbl p={[Cc[0] + 42, Cc[1] - 26]} text="C" />
      <Lbl p={[D[0], D[1] - 44]} text="D" color={GRN} />
      <Lbl p={[E[0], E[1] - 44]} text="E" color={PUR} />
      {bc && (
        <>
          <Brk x1={B[0]} x2={Cc[0]} y={yb} o={marks} />
          <Lbl p={[(B[0] + Cc[0]) / 2, yb + 44]} text="BC = 7" o={marks} />
          <Brk x1={E[0]} x2={D[0]} y={yb + 100} color={RED} o={marks} />
          <Lbl p={[(E[0] + D[0]) / 2, yb + 144]} text="DE = 3" color={RED} o={marks} />
        </>
      )}
      <path d={`M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 1 ${p2[0]} ${p2[1]}`} fill="none" stroke={C.ink} strokeWidth={6} opacity={marks} />
      <Lbl p={[A[0] + (bx / bl) * 82, A[1] + (by / bl) * 82]} text="60°" size={44} o={marks} />
      {children}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const m = VV;
  const pl = pulse(f, a(1, 0.1), a(1, 0.9));
  return (
    <>
      <Stage>
        <VarFig m={m} marks={ease(f, a(0, 0.4), 14)} />
      </Stage>
      <Card x={820} y={160} w={1040} s={0}>
        <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.6 }}>
          <Tex tex="BC = 7" size={52} />, <Tex tex={'\\angle A = 60^\\circ'} size={52} />, <Tex tex="DE = 3" size={52} />
        </div>
      </Card>
      <Chip x={830} y={400} s={a(1, 0.05)} color={PUR} size={64 + Math.round(pl * 6)} solid>Area = ?</Chip>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const m = VV;
  const B = m(VB);
  const D = m(VD);
  const Cc = m(VC);
  const yb = B[1] + 36;
  const sp = ease(f, a(3, 0.15), 12);
  return (
    <>
      <Stage>
        <VarFig m={m} marks={ease(f, 0, 10)} bc={false}>
          <Brk x1={B[0]} x2={D[0]} y={yb} color={PUR} o={sp} />
          <Lbl p={[(B[0] + D[0]) / 2, yb + 44]} text="5" color={PUR} o={sp} />
          <Brk x1={D[0]} x2={Cc[0]} y={yb} color={BLU} o={sp} />
          <Lbl p={[(D[0] + Cc[0]) / 2, yb + 44]} text="2" color={BLU} o={sp} />
        </VarFig>
      </Stage>
      <R x={860} y={120} tex={'AB - AC = 3'} s={a(0, 0.12)} />
      <R x={860} y={205} tex={'BC^2 = 49'} s={a(0, 0.65)} />
      <R x={860} y={310} tex={'49 = 9 + AB\\cdot AC'} s={a(1, 0.2)} />
      <R x={860} y={395} tex={'AB\\cdot AC = 40'} s={a(1, 0.7)} color={PUR} />
      <R x={860} y={500} tex={'\\dfrac{\\sqrt3}{4}\\cdot 40 = 10\\sqrt3'} s={a(2, 0.55)} size={60} color={C.green} box />
      <Sequence from={a(2, 0.9)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <R x={860} y={680} tex={`\\sqrt3 \\cdot ${cl(PUR, '5')} \\cdot ${cl(BLU, '2')} = 10\\sqrt3`} s={a(3, 0.55)} size={58} color={C.ink} />
      <div style={{ position: 'absolute', left: 1500, top: 684, fontSize: 64, fontWeight: 900, color: C.green, opacity: ease(f, a(3, 0.8), 10) }}>✓</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const mir = ease(f, a(1, 0.3), 12);
  return (
    <>
      <Card x={180} y={120} w={1560} h={170} s={a(0, 0.1)} color={ORG}>
        <div style={{ fontSize: 50, fontWeight: 900, color: ORG }}>Equal tangents</div>
        <div style={{ fontSize: 46, fontWeight: 800 }}>touch points become differences of sides</div>
      </Card>
      <Card x={180} y={310} w={1560} h={200} s={a(1, 0.1)} color={PUR}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
          <svg width={380} height={150} viewBox="0 0 380 150">
            <line x1={20} y1={90} x2={360} y2={90} stroke={C.ink} strokeWidth={6} />
            <circle cx={190} cy={90} r={9} fill={C.ink} />
            <Arrow a={[190, 52]} b={[290, 52]} color={GRN} o={mir} />
            <Arrow a={[190, 52]} b={[90, 52]} color={PUR} o={mir} />
            <circle cx={290} cy={90} r={11} fill={GRN} />
            <circle cx={90} cy={90} r={11} fill={PUR} />
            <text x={290} y={135} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={36} fill={GRN}>D</text>
            <text x={90} y={135} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={36} fill={PUR}>E</text>
          </svg>
          <div>
            <div style={{ fontSize: 46, fontWeight: 900, color: PUR }}>D and E are mirror spots</div>
            <Tex tex={'DE = |AB - AC|'} size={54} />
          </div>
        </div>
      </Card>
      <Card x={180} y={530} w={1560} h={280} s={a(2, 0.1)} color={C.green}>
        <div style={{ fontSize: 44, fontWeight: 900, color: C.green }}>60° rule + the gap → the product AB·AC</div>
        <Tex tex={'\\text{Area} = \\dfrac{\\sqrt3}{4}\\cdot AB\\cdot AC'} size={58} />
      </Card>
      <SignOff start={a(3, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('q1'),
  'sol1-tangents': Tangents,
  'sol1-excircle': Excircle,
  'sol1-mirror': Mirror,
  'sol1-sixty': Sixty,
  'sol1-square': Square,
  'sol1-area': Area,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('q2'),
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, 1280×720): the hook + the figure, no answer.
export const Thumb: React.FC = () => {
  const m = view(720, 255, 26);
  const A = m(Am);
  const B = m(Bm);
  const Cc = m(Cm);
  const D = m(Dm);
  const E = m(Em);
  const J = m(Jm);
  const I = m(Im);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Two Sides', <span style={{ color: C.red }}>Missing?</span>]}>
      <svg viewBox="0 0 1280 720" style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 720 }}>
        <circle cx={J[0]} cy={J[1]} r={rJ * 26} fill={PUR} fillOpacity={0.09} stroke={PUR} strokeWidth={7} />
        <Seg a={B} b={m(scale(Tm, 1.2))} color="#999" w={5} dash="12 10" />
        <Seg a={Cc} b={m([Cm[0] + (Um[0] - Cm[0]) * 1.2, Um[1] * 1.2])} color="#999" w={5} dash="12 10" />
        <Poly3 pts={[A, B, Cc]} fill={GRN} fo={0.15} stroke={C.ink} sw={8} />
        <circle cx={I[0]} cy={I[1]} r={rI * 26} fill={GRN} fillOpacity={0.12} stroke={GRN} strokeWidth={7} />
        <Dot p={D} color={GRN} r={11} />
        <Dot p={E} color={PUR} r={11} />
        <Arc60 m={m} o={1} r={34} label="60°" labelR={0} size={0} />
        <Lbl p={[A[0] - 80, A[1] + 30]} text="60°" size={50} />
        <Brk x1={E[0]} x2={D[0]} y={285} color={C.red} w={6} />
        <Lbl p={[(E[0] + D[0]) / 2, 327]} text="DE = 4" size={44} color={C.red} />
        <Brk x1={B[0]} x2={Cc[0]} y={385} w={6} />
        <Lbl p={[(B[0] + Cc[0]) / 2, 432]} text="10" size={56} />
        <Lbl p={[800, 122]} text="?" size={92} color={C.red} />
        <Lbl p={[1010, 150]} text="?" size={92} color={C.red} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void range;
