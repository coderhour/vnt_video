import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-double-angle-perimeter';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // the y angles
const V = C.violet; // the 2y angle
const AM = '#f59f0a';
const BL = '#3c83f6';
const R = C.red;
const INK = C.ink;
const SAIL = '#dce6f7';
const PX = 960; // right panel x

// ---------- geometry ----------
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
type Cfg = { S: number; bx: number; by: number; bd: number; c0: number; c1: number; ay0: number; ay1: number };
// m = 0: the OFF-SCALE drawing (nothing measures to a choice); m = 1: the true shape.
const MAIN: Cfg = { S: 50, bx: 150, by: 700, bd: 6, c0: 15, c1: 15, ay0: 5.6, ay1: Math.sqrt(72) };
const VAR: Cfg = { S: 40, bx: 150, by: 660, bd: 8, c0: 16, c1: 19, ay0: 5.6, ay1: Math.sqrt(105) };
type Pts = { A: Pt; B: Pt; C: Pt; D: Pt };
const pts = (c: Cfg, m: number): Pts => {
  const T = (x: number, y: number): Pt => [c.bx + c.S * x, c.by - c.S * y];
  return { B: T(0, 0), D: T(c.bd, 0), C: T(lerp(c.c0, c.c1, m), 0), A: T(c.bd / 2, lerp(c.ay0, c.ay1, m)) };
};
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const ang = (v: Pt, p: Pt) => Math.atan2(p[1] - v[1], p[0] - v[0]);
const bisPt = (v: Pt, p1: Pt, p2: Pt, r: number): Pt => {
  const a1 = ang(v, p1);
  let d = ang(v, p2) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return [v[0] + r * Math.cos(a1 + d / 2), v[1] + r * Math.sin(a1 + d / 2)];
};

// ---------- primitives ----------
const Ln: React.FC<{ a: Pt; b: Pt; color?: string; width?: number; p?: number; opacity?: number; dash?: string }> = ({ a, b, color = INK, width = 7, p = 1, opacity = 1, dash }) =>
  p <= 0 || opacity <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />;

/** Glowing segment on top of the figure. */
const Seg: React.FC<{ a: Pt; b: Pt; color: string; o?: number; p?: number; width?: number }> = ({ a, b, color, o = 1, p = 1, width = 10 }) =>
  o <= 0 || p <= 0 ? null : (
    <g>
      <Ln a={a} b={b} color={color} width={width + 18} opacity={0.2 * o} p={p} />
      <Ln a={a} b={b} color={color} width={width} opacity={o} p={p} />
    </g>
  );

const Poly: React.FC<{ pts: Pt[]; fill: string; opacity?: number; stroke?: string; sw?: number }> = ({ pts: ps, fill, opacity = 1, stroke, sw = 6 }) =>
  opacity <= 0 ? null : <polygon points={ps.map((p) => p.join(',')).join(' ')} fill={fill} opacity={opacity} stroke={stroke} strokeWidth={stroke ? sw : 0} strokeLinejoin="round" />;

/** HTML figure label (centred on x, y). */
const Lab: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, o = 1, size = 52, color = INK, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', lineHeight: 1, textShadow: `0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 10px ${C.bg}` }}>{children}</div>
  );

/** Angle mark at v between the rays to p1 and p2, with an optional label on the bisector. */
const AngleMark: React.FC<{ v: Pt; p1: Pt; p2: Pt; r?: number; color: string; o?: number; fill?: number; label?: string; lr?: number; lo?: number; dx?: number; dy?: number; glow?: number; lsize?: number }> = ({
  v, p1, p2, r = 64, color, o = 1, fill = 0.22, label, lr = 120, lo, dx = 0, dy = 0, glow = 0, lsize = 48,
}) => {
  if (o <= 0) return null;
  const a1 = ang(v, p1);
  let d = ang(v, p2) - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const rr = r + 10 * glow;
  const e1: Pt = [v[0] + rr * Math.cos(a1), v[1] + rr * Math.sin(a1)];
  const e2: Pt = [v[0] + rr * Math.cos(a1 + d), v[1] + rr * Math.sin(a1 + d)];
  const sweep = d > 0 ? 1 : 0;
  const arc = `A ${rr} ${rr} 0 0 ${sweep} ${e2[0]} ${e2[1]}`;
  const bis = a1 + d / 2;
  const lp: Pt = [v[0] + lr * Math.cos(bis) + dx, v[1] + lr * Math.sin(bis) + dy];
  return (
    <>
      <Stage>
        <g opacity={o}>
          {fill > 0 && <path d={`M ${v[0]} ${v[1]} L ${e1[0]} ${e1[1]} ${arc} Z`} fill={color} opacity={fill + 0.25 * glow} />}
          <path d={`M ${e1[0]} ${e1[1]} ${arc}`} fill="none" stroke={color} strokeWidth={7 + 3 * glow} strokeLinecap="round" />
        </g>
      </Stage>
      {label && <Lab x={lp[0]} y={lp[1]} o={(lo ?? 1) * o} size={lsize} color={color}>{label}</Lab>}
    </>
  );
};

/** Tick marks across a segment (n ticks). */
const Tick: React.FC<{ a: Pt; b: Pt; o?: number; color?: string; n?: number; big?: number }> = ({ a, b, o = 1, color = INK, n = 1, big = 0 }) => {
  if (o <= 0) return null;
  const m = mid(a, b);
  const d: Pt = [b[0] - a[0], b[1] - a[1]];
  const l = Math.hypot(d[0], d[1]);
  const nrm: Pt = [-d[1] / l, d[0] / l];
  const u: Pt = [d[0] / l, d[1] / l];
  const h = 18 + 8 * big;
  return (
    <Stage>
    <g opacity={o}>
      {[...Array(n)].map((_, i) => {
        const off = (i - (n - 1) / 2) * 14;
        return <line key={i} x1={m[0] + u[0] * off - nrm[0] * h} y1={m[1] + u[1] * off - nrm[1] * h} x2={m[0] + u[0] * off + nrm[0] * h} y2={m[1] + u[1] * off + nrm[1] * h} stroke={color} strokeWidth={7 + 3 * big} strokeLinecap="round" />;
      })}
    </g>
    </Stage>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; fill?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, fill = true, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.85 + 0.15 * pop(f, start, 30)})`, transformOrigin: '0 50%', background: fill ? color : C.card, color: fill ? '#fff' : color, border: fill ? 'none' : `4px solid ${color}`, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

const TexRow: React.FC<{ x: number; y: number; tex: string; start: number; end?: number; size?: number; color?: string; strike?: number }> = ({ x, y, tex, start, end, size = 54, color, strike }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o * (1 - 0.35 * sp), transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>
      <Tex tex={tex} size={size} color={sp > 0 ? R : color} />
      {sp > 0 && <div style={{ position: 'absolute', left: -6, top: '50%', height: 7, width: `calc(${sp * 100}% + 12px)`, background: R, borderRadius: 4 }} />}
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ x, y, start, end, size = 52, color = INK, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: weight, color, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>{children}</div>
  );
};

const QCard: React.FC<{ x: number; y: number; w?: number; size?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 900, size = 42, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `5px solid ${border}` : undefined, ...style }}>{children}</div>
);

const XMark: React.FC<{ size?: number }> = ({ size = 46 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ flex: 'none' }}>
    <circle cx={27} cy={27} r={27} fill={R} />
    <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
  </svg>
);

const Cross: React.FC<{ p: Pt; start: number; size?: number }> = ({ p, start, size = 20 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle r={size + 6} fill={R} stroke="#fff" strokeWidth={4} />
      <path d={`M ${-size / 2} ${-size / 2} L ${size / 2} ${size / 2} M ${size / 2} ${-size / 2} L ${-size / 2} ${size / 2}`} stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    </g>
  );
};

// ---------- the figure ----------
type LabelSpec = { t: string; o: number; c?: string };
/** Triangle ABC + seam AD + vertex labels. `sail` (0..1) paints the cloth; `vl` = vertex label opacity. */
const Fig: React.FC<{ P: Pts; vl?: number; sail?: number; dashedAD?: boolean; fillABD?: number; fillABDColor?: string; fillADC?: number; fillADCColor?: string; dRing?: number; strokeW?: number }> = ({
  P, vl = 1, sail = 0, dashedAD = false, fillABD = 0, fillABDColor = G, fillADC = 0, fillADCColor = '#8a91a0', dRing = 0, strokeW = 7,
}) => {
  const { A, B, C: Cc, D } = P;
  return (
    <>
      <Stage>
        <Poly pts={[A, B, Cc]} fill={SAIL} opacity={sail} />
        <Poly pts={[A, B, D]} fill={fillABDColor} opacity={fillABD} />
        <Poly pts={[A, D, Cc]} fill={fillADCColor} opacity={fillADC} />
        <Poly pts={[A, B, Cc]} fill="none" stroke={INK} sw={strokeW} />
        <Ln a={A} b={D} width={strokeW} dash={dashedAD ? '16 14' : undefined} />
        {dRing > 0.02 && <circle cx={D[0]} cy={D[1]} r={26 + 8 * dRing} fill="none" stroke={AM} strokeWidth={7} opacity={0.9} />}
        {vl > 0 && [A, B, Cc, D].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={INK} opacity={vl} />)}
      </Stage>
      <Lab x={A[0]} y={A[1] - 46} o={vl}>A</Lab>
      <Lab x={B[0] - 38} y={B[1] + 30} o={vl}>B</Lab>
      <Lab x={Cc[0] + 38} y={Cc[1] + 30} o={vl}>C</Lab>
      <Lab x={D[0]} y={D[1] + 48} o={vl}>D</Lab>
    </>
  );
};

/** Length labels: BD and DC under the base; AB left of its side; AD right of the seam. */
const Lens: React.FC<{ P: Pts; bd?: LabelSpec; dc?: LabelSpec; ab?: LabelSpec; ad?: LabelSpec; bc?: LabelSpec; size?: number }> = ({ P, bd, dc, ab, ad, bc, size = 50 }) => {
  const mBD = mid(P.B, P.D);
  const mDC = mid(P.D, P.C);
  const mAB = mid(P.A, P.B);
  const mAD = mid(P.A, P.D);
  const mBC = mid(P.B, P.C);
  return (
    <>
      {bd && <Lab x={mBD[0]} y={P.B[1] + 100} o={bd.o} color={bd.c ?? INK} size={size}>{bd.t}</Lab>}
      {dc && <Lab x={mDC[0]} y={P.B[1] + 100} o={dc.o} color={dc.c ?? INK} size={size}>{dc.t}</Lab>}
      {bc && <Lab x={mBC[0]} y={P.B[1] + 100} o={bc.o} color={bc.c ?? INK} size={size}>{bc.t}</Lab>}
      {ab && <Lab x={mAB[0] - 66} y={mAB[1]} o={ab.o} color={ab.c ?? INK} size={size}>{ab.t}</Lab>}
      {ad && <Lab x={mAD[0] + 66} y={mAD[1]} o={ad.o} color={ad.c ?? INK} size={size}>{ad.t}</Lab>}
    </>
  );
};

/** Bracket under the whole base BC with a label on it. */
const Bracket: React.FC<{ P: Pts; o: number; text: string }> = ({ P, o, text }) => {
  if (o <= 0) return null;
  const y = P.B[1] + 142;
  return (
    <>
      <Stage>
        <g opacity={o} stroke={G} strokeWidth={7} strokeLinecap="round" fill="none">
          <path d={`M ${P.B[0]} ${y - 16} L ${P.B[0]} ${y} L ${P.C[0]} ${y} L ${P.C[0]} ${y - 16}`} />
        </g>
      </Stage>
      <Lab x={(P.B[0] + P.C[0]) / 2} y={y} o={o} color={G} size={56}>{text}</Lab>
    </>
  );
};

const NotToScale: React.FC<{ o: number; x?: number; y?: number }> = ({ o, x = 560, y = 350 }) =>
  o <= 0 ? null : <div style={{ position: 'absolute', left: x, top: y, opacity: o, fontSize: 36, fontWeight: 700, fontStyle: 'italic', color: C.muted }}>not to scale</div>;

/** Ribbon around triangle ABD, drawn progressively. */
const Ribbon: React.FC<{ P: Pts; p: number; color?: string; o?: number; width?: number }> = ({ P, p, color = V, o = 1, width = 9 }) =>
  p <= 0 || o <= 0 ? null : (
    <Stage>
      <g opacity={o}>
        <path d={`M ${P.A[0]} ${P.A[1]} L ${P.B[0]} ${P.B[1]} L ${P.D[0]} ${P.D[1]} Z`} fill="none" stroke={color} strokeWidth={width + 14} opacity={0.16} strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
        <path d={`M ${P.A[0]} ${P.A[1]} L ${P.B[0]} ${P.B[1]} L ${P.D[0]} ${P.D[1]} Z`} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />
      </g>
    </Stage>
  );

// ---------- text ----------
const ADB2 = String.raw`\angle ADB = 2\angle ACB`;
const QTEXT = (mk: [number, number, number, number]) => (
  <>
    <Mark on={mk[0]}>In triangle ABC, point D is on BC</Mark>{' '}
    <Mark on={mk[1]}>with BD = 6 and DC = 9. Also AB = AD</Mark>{' '}
    <Mark on={mk[2]}>
      and <Tex tex={ADB2} size={42} />.
    </Mark>{' '}
    <Mark on={mk[3]}>What is the perimeter of triangle ABD?</Mark>
  </>
);
const PLAIN = QTEXT([1e9, 1e9, 1e9, 1e9]);
const VCARD = (
  <>
    Same setup: AB = AD and <Tex tex={ADB2} size={42} />. <b>BD = 8</b>, and triangle ABD has perimeter <b>30</b>. How long is BC?
  </>
);

const CHOICES = ['15', '21', '24', '27', '33'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; pulse?: number }> = ({ x, y, start, pulse = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, transform: `scale(${1 + 0.04 * pulse})`, transformOrigin: '0 50%' }}>
      {CHOICES.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start, 10), background: C.card, borderRadius: 18, padding: '12px 22px', fontSize: 44, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- pause ----------
const makePause = (prompt: React.ReactNode, cfg: Cfg, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const P = pts(cfg, 0);
  return (
    <>
      <Fig P={P} />
      <Lens P={P} bd={{ t: String(cfg.bd), o: 1 }} dc={choices ? { t: '9', o: 1 } : undefined} />
      {!choices && <Bracket P={P} o={1} text="?" />}
      <Tick a={P.A} b={P.B} /><Tick a={P.A} b={P.D} />
      <AngleMark v={P.D} p1={P.A} p2={P.B} color={V} label="2y°" lr={95} />
      <AngleMark v={P.C} p1={P.A} p2={P.B} color={G} label="y°" lr={190} />
      <NotToScale o={1} />
      <QCard x={PX} y={120} style={fadeUp(f, 4)}>{prompt}</QCard>
      {choices && <ChoiceRow x={PX} y={470} start={0} />}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.5)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={2760} y={choices ? 1420 : 1560} tick={TICK} />
      </div>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (k: number) => at(scene, 0, k);
  const P = pts(MAIN, 0);
  const q = mid(P.A, P.B);
  return (
    <>
      <Fig P={P} vl={0} dashedAD />
      <Stage>
        <g transform={`translate(${q[0] - 62} ${q[1]}) scale(${pop(f, t(0.7), 30)})`}>
          <circle r={36} fill={V} stroke="#fff" strokeWidth={5} />
          <text y={3} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={52} fill="#fff">?</text>
        </g>
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const P = pts(MAIN, 0);
  const sail = 1 - ease(f, t(0, 0.05), 24); // dashed seam until the question lands
  const pulse = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t(4, 0.1)) / 24)) * Math.PI));
  const tk = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t(1, 0.62)) / 24)) * Math.PI));
  const ring = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t(0, 0.62)) / 30)) * Math.PI));
  return (
    <>
      <Fig P={P} dashedAD={sail > 0.5} vl={ease(f, t(0, 0.08), 14)} dRing={ring * ease(f, t(0, 0.55), 6)} fillABD={0.2 * ease(f, t(3, 0.1), 16)} />
      <Tick a={P.A} b={P.B} o={ease(f, t(1, 0.85), 8)} big={tk} />
      <Tick a={P.A} b={P.D} o={ease(f, t(1, 0.85), 8)} big={tk} />
      <Lens P={P} bd={{ t: '6', o: pop(f, t(1, 0.22), 30) }} dc={{ t: '9', o: pop(f, t(1, 0.55), 30) }} />
      <AngleMark v={P.D} p1={P.A} p2={P.B} color={V} o={ease(f, t(2, 0.5), 10)} label="2y°" lr={95} />
      <AngleMark v={P.C} p1={P.A} p2={P.B} color={G} o={ease(f, t(2, 0.75), 10)} label="y°" lr={190} />
      <NotToScale o={ease(f, t(0, 0.3), 12)} />
      <QCard x={PX} y={120} style={fadeUp(f, 0)}>{QTEXT([t(0, 0.1), t(1, 0.05), t(2, 0.05), t(3, 0.05)])}</QCard>
      <ChoiceRow x={PX} y={470} start={0} pulse={pulse} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const P = pts(MAIN, 0);
  const seg = (a: number, b: number) => ease(f, t(0, a), b);
  const glow = ease(f, t(1, 0.12), 14);
  return (
    <>
      <Fig P={P} />
      <NotToScale o={1} />
      <Lens P={P} bd={{ t: '6', o: 1 }} dc={{ t: '9', o: 1 }} />
      <Tick a={P.A} b={P.B} /><Tick a={P.A} b={P.D} />
      <Stage>
        <Seg a={P.A} b={P.B} color={V} p={seg(0.45, 14)} o={1 - ease(f, t(1, 0.05), 10) * 0.7} />
        <Seg a={P.B} b={P.D} color={V} p={seg(0.62, 14)} o={1 - ease(f, t(1, 0.05), 10) * 0.7} />
        <Seg a={P.D} b={P.A} color={V} p={seg(0.8, 14)} o={1 - ease(f, t(1, 0.05), 10) * 0.7} />
        <Seg a={P.A} b={P.B} color={G} o={glow} width={12} />
        <Seg a={P.A} b={P.D} color={G} o={glow} width={12} />
      </Stage>
      <TexRow x={PX} y={250} tex={String.raw`AB + BD + DA`} start={t(0, 0.5)} end={t(1, 0.2)} size={64} />
      <TexRow x={PX} y={250} tex={String.raw`AB + 6 + DA`} start={t(1, 0.2)} size={64} />
      <Tag x={PX} y={420} start={t(1, 0.62)} color={G} size={60}>AD = ?</Tag>
    </>
  );
};

/** Marks on the figure: y at C, 2y at D (and, when shown, the right angle at D and y at A). */
const Marks: React.FC<{ P: Pts; c?: number; d?: number; dr?: number; a?: number; gC?: number; gD?: number; gA?: number; drLabel?: number; aLabel?: number; aColor?: string }> = ({ P, c = 1, d = 1, dr = 0, a = 0, gC = 0, gD = 0, gA = 0, drLabel = 1, aLabel = 1, aColor = G }) => (
  <>
    <AngleMark v={P.C} p1={P.A} p2={P.B} color={G} o={c} label="y°" lr={190} glow={gC} />
    <AngleMark v={P.D} p1={P.A} p2={P.B} color={V} o={d} label="2y°" lr={95} glow={gD} />
    <AngleMark v={P.D} p1={P.A} p2={P.C} r={52} color={AM} o={dr} label="180° − 2y°" lr={0} dx={250} dy={-210} lo={drLabel} lsize={48} />
    {dr > 0 && (
      <Stage>
        <Ln a={[P.D[0] + 30, P.D[1] - 50]} b={[P.D[0] + 150, P.D[1] - 182]} color={AM} width={5} dash="3 11" opacity={drLabel * dr} />
      </Stage>
    )}
    <AngleMark v={P.A} p1={P.D} p2={P.C} color={aColor} o={a} label="y°" lr={120} glow={gA} lo={aLabel} />
  </>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const P = pts(MAIN, 0);
  const hl = (i: number) => Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t(i, 0.3)) / 26)) * Math.PI));
  const arc180 = ease(f, t(2, 0.12), 12) * (1 - ease(f, t(2, 0.62), 8));
  const D = P.D;
  const aha = Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t(5, 0.5)) / 30)) * Math.PI));
  return (
    <>
      <Fig P={P} fillADC={0.1 * ease(f, t(1, 0.3), 14)} fillADCColor={AM} />
      <NotToScale o={1} />
      <Lens P={P} bd={{ t: '6', o: 1 }} dc={{ t: '9', o: 1 }} />
      <Tick a={P.A} b={P.B} /><Tick a={P.A} b={P.D} />
      <Stage>
        {arc180 > 0 && <path d={`M ${D[0] - 100} ${D[1]} A 100 100 0 0 1 ${D[0] + 100} ${D[1]}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={arc180} />}
        <Poly pts={[P.A, P.D, P.C]} fill="none" stroke={BL} sw={12} opacity={ease(f, t(3, 0.1), 12) * (1 - ease(f, t(5, 0.0), 10) * 0.6)} />
      </Stage>
      <Lab x={D[0] + 150} y={D[1] - 130} o={arc180} size={48}>180°</Lab>
      <Marks
        P={P}
        c={1}
        d={1}
        dr={ease(f, t(2, 0.62), 10)}
        a={ease(f, t(5, 0.55), 10)}
        drLabel={ease(f, t(2, 0.72), 10)}
        gC={hl(0) * ease(f, t(0, 0.4), 4)}
        gD={hl(0)}
        gA={aha}
      />
      <TexRow x={PX} y={150} tex={String.raw`\angle C = y^\circ`} start={t(0, 0.42)} size={56} />
      <TexRow x={PX} y={240} tex={String.raw`\angle ADB = 2y^\circ`} start={t(0, 0.78)} size={56} />
      <TexRow x={PX} y={330} tex={String.raw`\angle ADC = 180^\circ - 2y^\circ`} start={t(2, 0.62)} size={56} />
      <TexRow x={PX} y={430} tex={String.raw`\angle DAC + \angle C + \angle ADC = 180^\circ`} start={t(3, 0.45)} size={50} />
      <Tag x={540} y={235} start={t(3, 0.5)} end={t(4, 0.0)} color={BL} size={44}>3 angles</Tag>
      <TexRow x={PX} y={530} tex={String.raw`y^\circ + (180^\circ - 2y^\circ) = 180^\circ - y^\circ`} start={t(4, 0.38)} size={50} />
      <TexRow x={975} y={640} tex={String.raw`\angle DAC = 180^\circ - (180^\circ - y^\circ) = y^\circ`} start={t(5, 0.5)} size={48} color={G} />
    </>
  );
};

const Sol1Sides: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const m = ease(f, t(6, 0.05), 40);
  const P = pts(MAIN, m);
  const pls = (i: number, k = 0.15) => Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t(i, k)) / 26)) * Math.PI));
  const arrow = ease(f, t(1, 0.45), 16);
  const arrow2 = ease(f, t(1, 0.75), 16);
  const mAD = mid(P.A, P.D);
  const mDC = mid(P.D, P.C);
  const aMark = bisPt(P.A, P.D, P.C, 120);
  const cMark = bisPt(P.C, P.A, P.B, 190);
  const arrOut = 1 - ease(f, t(2, 0.0), 10);
  const ph = ease(f, t(4, 0.15), 70);
  const pick = (a: Pt, b: Pt, p: number): Pt => [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const arr = (a: Pt, b: Pt, color: string, p: number) => {
    const e = pick(a, b, p);
    const ex = b[0] - a[0];
    const ey = b[1] - a[1];
    const l = Math.hypot(ex, ey);
    const u: Pt = [ex / l, ey / l];
    return (
      <g opacity={p > 0 ? 1 : 0}>
        <Ln a={a} b={e} color={color} width={8} dash="4 16" />
        {p > 0.95 && <path d={`M ${b[0]} ${b[1]} l ${-30 * u[0] + 16 * u[1]} ${-30 * u[1] - 16 * u[0]} M ${b[0]} ${b[1]} l ${-30 * u[0] - 16 * u[1]} ${-30 * u[1] + 16 * u[0]}`} stroke={color} strokeWidth={8} strokeLinecap="round" fill="none" />}
      </g>
    );
  };
  const lab = (i: number, k: number) => pop(f, t(i, k), 30);
  const chimeAt = t(5, 0.55);
  return (
    <>
      <Fig P={P} />
      <Tick a={P.A} b={P.B} big={pls(3, 0.1)} /><Tick a={P.A} b={P.D} big={pls(3, 0.1)} />
      <Stage>
        <Seg a={P.A} b={P.D} color={AM} o={ease(f, t(1, 0.4), 10) * (1 - ease(f, t(2, 0.0), 10) * 0.5)} />
        <Seg a={P.D} b={P.C} color={BL} o={ease(f, t(1, 0.7), 10) * (1 - ease(f, t(2, 0.0), 10) * 0.5)} />
        <g opacity={arrOut}>{arr([cMark[0] - 40, cMark[1] - 10], [mAD[0] + 20, mAD[1] + 8], AM, arrow)}</g>
        <g opacity={arrOut}>{arr([aMark[0] + 30, aMark[1] + 20], [mDC[0] - 20, mDC[1] - 24], BL, arrow2)}</g>
      </Stage>
      <Ribbon P={P} p={ph} o={ph > 0.99 ? 1 - 0.0 : 1} />
      <Marks P={P} c={1} d={1} dr={0} a={1} gA={pls(0)} gC={pls(0)} />
      <Lens P={P} bd={{ t: '6', o: 1 }} dc={{ t: '9', o: 1 }} ad={{ t: '9', o: lab(2, 0.78) }} ab={{ t: '9', o: lab(3, 0.55) }} />
      <NotToScale o={1 - m} />
      <Tag x={PX} y={150} start={t(0, 0.55)} end={t(2, 0.0)} color={G} size={50}>2 equal angles</Tag>
      <TexRow x={PX} y={250} tex={String.raw`AD = DC = 9`} start={t(2, 0.55)} size={60} />
      <TexRow x={PX} y={350} tex={String.raw`AB = AD = 9`} start={t(3, 0.32)} size={60} />
      <TexRow x={PX} y={470} tex={String.raw`AB + BD + DA`} start={t(4, 0.08)} end={t(4, 0.62)} size={54} />
      <TexRow x={PX} y={470} tex={String.raw`AB + BD + DA = 9 + 6 + 9`} start={t(4, 0.62)} size={54} />
      <TexRow x={PX} y={570} tex={String.raw`= 24`} start={t(5, 0.31)} size={72} color={C.green} />
      <Confetti x={1660} y={700} start={chimeAt} seed={21} />
      <Answer x={1660} y={700} value="24" start={chimeAt} chime={CHIME} />
      <Tag x={PX + 250} y={582} start={t(5, 0.68)} color={C.green} size={46}>Choice C</Tag>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const P = pts(MAIN, 1);
  const pls = (i: number, k = 0.2) => Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t(i, k)) / 26)) * Math.PI));
  const ev = (i: number, k: number) => ease(f, t(i, k), 10);
  const mAD = mid(P.A, P.D);
  const aOn = ease(f, t(4, 0.55), 10);
  const fade5 = t(5, 0.02);
  return (
    <>
      <Fig P={P} fillADC={0.1 * ev(0, 0.45)} fillADCColor={AM} />
      <Lens P={P} bd={{ t: '6', o: 1 }} dc={{ t: '9', o: 1 }} />
      <Tick a={P.A} b={P.B} /><Tick a={P.A} b={P.D} />
      <Stage>
        <Poly pts={[P.A, P.D, P.C]} fill="none" stroke={BL} sw={12} opacity={ev(0, 0.5) * (1 - ease(f, t(2, 0.0), 10) * 0.6)} />
        <Seg a={P.A} b={P.D} color={G} o={ease(f, t(6, 0.35), 12) * (1 - ease(f, t(6, 0.95), 8))} />
        <Seg a={P.D} b={P.C} color={G} o={ease(f, t(6, 0.35), 12) * (1 - ease(f, t(6, 0.95), 8))} />
      </Stage>
      <Marks P={P} c={1} d={1} gD={pls(0, 0.3) + pls(5, 0.5)} gC={pls(1, 0.3)} a={aOn} aColor={G} gA={pls(4, 0.7)} />
      {/* far angle at A before it is known: an open amber arc */}
      <AngleMark v={P.A} p1={P.D} p2={P.C} color={AM} fill={0.1} o={ev(1, 0.3) * (1 - aOn)} glow={pls(1, 0.3)} />
      <Tag x={PX} y={150} start={t(0, 0.5)} end={t(1, 0.3)} color={V} size={52}>outside angle</Tag>
      <QCard x={PX} y={150} border={V} style={{ opacity: ev(1, 0.35) * (1 - ease(f, t(2, 0.0), 10)), padding: '20px 36px' }} w={900}>
        <div style={{ fontWeight: 900, fontSize: 42, whiteSpace: 'nowrap' }}>
          <span style={{ color: V }}>outside angle</span> = <span style={{ color: G }}>far angle</span> + <span style={{ color: G }}>far angle</span>
        </div>
      </QCard>
      <TexRow x={PX} y={150} tex={String.raw`\angle ADC + \text{outside} = 180^\circ`} start={t(2, 0.18)} end={fade5} size={50} />
      <TexRow x={PX} y={235} tex={String.raw`\angle ADC + \text{far} + \text{far} = 180^\circ`} start={t(2, 0.5)} end={fade5} size={50} />
      <TexRow x={700} y={335} tex={String.raw`\angle ADC + \text{outside} = \angle ADC + \text{far} + \text{far}`} start={t(2, 0.8)} end={t(2, 0.96)} size={46} />
      <TexRow x={700} y={335} tex={String.raw`{\color{#ef4343}\cancel{\angle ADC}} + \text{outside} = {\color{#ef4343}\cancel{\angle ADC}} + \text{far} + \text{far}`} start={t(2, 0.96)} end={fade5} size={46} />
      <TexRow x={PX} y={425} tex={String.raw`\text{outside} = \text{far} + \text{far}`} start={t(3, 0.0)} end={fade5} size={52} color={V} />
      <TexRow x={PX} y={525} tex={String.raw`2y^\circ = \angle DAC + y^\circ`} start={t(3, 0.62)} end={fade5} size={56} />
      <TexRow x={1010} y={620} tex={String.raw`2y^\circ - y^\circ = \angle DAC`} start={t(4, 0.2)} end={fade5} size={56} />
      <TexRow x={1010} y={715} tex={String.raw`\angle DAC = y^\circ`} start={t(4, 0.5)} end={fade5} size={56} color={G} />
      <QCard x={PX} y={250} border={V} style={{ opacity: ev(5, 0.58), padding: '20px 36px' }} w={900}>
        <div style={{ fontWeight: 900, fontSize: 52 }}>
          <span style={{ color: V }}>outside angle</span> = 2 × <span style={{ color: G }}>far angle</span>
        </div>
      </QCard>
      <QCard x={PX} y={250} border={G} style={{ opacity: ev(6, 0.3) * (1 - ease(f, t(6, 0.97), 8)), padding: '20px 36px', background: C.card }} w={900}>
        <div style={{ fontWeight: 900, fontSize: 48 }}>
          <span style={{ color: G }}>other far angle</span> = y° too
        </div>
        <div style={{ fontWeight: 900, fontSize: 48, marginTop: 8 }}>→ 2 equal sides</div>
      </QCard>
      <div style={{ display: 'none' }}>{mAD[0]}</div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const P = pts(MAIN, 1);
  const flash = (i: number, k = 0.2) => Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t(i, k)) / 20)) * Math.PI));
  const ev = (i: number, k: number) => ease(f, t(i, k), 10);
  const habit = t(8, 0.05);
  const card = (y: number, ch: string, tex: string, start: number, strike: number) => (
    <div style={{ opacity: ease(f, start, 10) * (1 - ease(f, habit, 10)), pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', left: PX, top: y, width: 100, height: 100, borderRadius: 24, background: R, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `translateY(${(1 - ease(f, start, 12)) * 20}px)` }}>{ch}</div>
      <TexRow x={PX + 140} y={y + 16} tex={tex} start={start} size={62} strike={strike} />
    </div>
  );
  // BD / AB relabels
  const abRed = ev(2, 0.5) * (1 - ev(3, 0.55));
  const bdRed = ev(4, 0.5) * (1 - ev(5, 0.1));
  return (
    <>
      <Fig P={P} fillADC={0.18 * ev(7, 0.1) * (1 - ease(f, habit, 8))} fillADCColor="#8a91a0" />
      <Stage>
        <Seg a={P.B} b={P.C} color={R} o={ev(1, 0.1) * (1 - ev(2, 0.0))} width={12} />
        <Seg a={P.D} b={P.C} color={R} o={ev(6, 0.2) * (1 - ev(7, 0.0))} width={12} />
        {f > t(3, 0.1) && f < t(4, 0.0) && <Cross p={[P.B[0] + 70, P.B[1] - 62]} start={t(3, 0.5)} />}
      </Stage>
      <Ribbon P={P} p={ease(f, t(1, 0.3), 30)} color={G} o={1 - ev(2, 0.0)} />
      <Tick a={P.A} b={P.B} big={flash(3, 0.1)} /><Tick a={P.A} b={P.D} big={flash(3, 0.1)} />
      <Lens
        P={P}
        bd={{ t: bdRed > 0.5 ? '9' : '6', o: 1, c: bdRed > 0.5 ? R : INK }}
        dc={{ t: '9', o: 1 }}
        ab={{ t: abRed > 0.5 ? '6' : '9', o: 1, c: abRed > 0.5 ? R : INK }}
        ad={{ t: '9', o: 1 }}
      />
      <Marks P={P} c={0} d={0} />
      {card(150, 'A', String.raw`6 + 9 = 15`, t(0, 0.45), t(1, 0.55))}
      {card(280, 'B', String.raw`6 + 6 + 9 = 21`, t(2, 0.62), t(3, 0.5))}
      {card(410, 'D', String.raw`9 + 9 + 9 = 27`, t(4, 0.62), t(5, 0.45))}
      {card(540, 'E', String.raw`24 + 9 = 33`, t(6, 0.7), t(7, 0.5))}
      <QCard x={PX} y={280} border={G} style={{ opacity: ev(8, 0.55), padding: '22px 38px' }} w={900}>
        <div style={{ fontWeight: 900, fontSize: 50 }}>
          <span style={{ color: V }}>outside angle</span> = 2 × <span style={{ color: G }}>far angle</span>
        </div>
        <div style={{ fontWeight: 900, fontSize: 48, marginTop: 10 }}>→ look for 2 equal sides next to it</div>
      </QCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const P = pts(VAR, 0);
  return (
    <>
      <Fig P={P} />
      <Tick a={P.A} b={P.B} o={ease(f, t(0, 0.5), 8)} /><Tick a={P.A} b={P.D} o={ease(f, t(0, 0.5), 8)} />
      <AngleMark v={P.D} p1={P.A} p2={P.B} color={V} o={ease(f, t(0, 0.78), 10)} label="2y°" lr={95} />
      <AngleMark v={P.C} p1={P.A} p2={P.B} color={G} o={ease(f, t(0, 0.9), 10)} label="y°" lr={190} />
      <Lens P={P} bd={{ t: '8', o: pop(f, t(1, 0.3), 30) }} />
      <Bracket P={P} o={pop(f, t(1, 0.8), 30)} text="?" />
      <NotToScale o={1} />
      <QCard x={PX} y={150} border={G} style={fadeUp(f, t(0, 0.08), 14)}>
        <div style={{ fontWeight: 800 }}>
          AB = AD and <Tex tex={ADB2} size={42} />
        </div>
      </QCard>
      <QCard x={PX} y={340} border={G} style={fadeUp(f, t(1, 0.1), 14)}>
        <div style={{ fontWeight: 800 }}>
          BD = 8 and triangle ABD has perimeter 30. <span style={{ color: G }}>BC = ?</span>
        </div>
      </QCard>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const m = ease(f, t(2, 0.62), 40);
  const P = pts(VAR, m);
  const lab = (i: number, k: number) => pop(f, t(i, k), 30);
  const chimeAt = t(3, 0.86);
  const pls = (i: number, k = 0.2) => Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t(i, k)) / 26)) * Math.PI));
  return (
    <>
      <Fig P={P} />
      <Tick a={P.A} b={P.B} /><Tick a={P.A} b={P.D} />
      <Marks P={P} c={1} d={1} a={ease(f, t(0, 0.45), 10)} gA={pls(0, 0.45)} />
      <Lens P={P} bd={{ t: '8', o: 1 }} dc={{ t: '11', o: lab(2, 0.6) }} ab={{ t: '11', o: lab(2, 0.45) }} ad={{ t: '11', o: lab(2, 0.52) }} />
      <NotToScale o={1 - m} />
      <TexRow x={1010} y={150} tex={String.raw`\angle DAC = \angle C`} start={t(0, 0.4)} size={58} />
      <TexRow x={1010} y={240} tex={String.raw`AD = DC`} start={t(0, 0.78)} size={58} />
      <TexRow x={1010} y={380} tex={String.raw`AB + AD = 30 - 8 = 22`} start={t(1, 0.45)} size={58} />
      <TexRow x={1010} y={480} tex={String.raw`AD = 22 \div 2 = 11`} start={t(2, 0.3)} size={58} />
      <TexRow x={1010} y={600} tex={String.raw`BC = BD + DC = 8 + 11`} start={t(3, 0.3)} size={58} />
      <TexRow x={1010} y={690} tex={String.raw`= 19`} start={t(3, 0.86)} size={72} color={C.green} />
      <Confetti x={1640} y={810} start={chimeAt} seed={44} />
      <Answer x={1640} y={810} value="19" start={chimeAt} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const P = pts(MAIN, 1);
  const pls = (i: number, k = 0.2) => Math.max(0, Math.sin(Math.min(1, Math.max(0, (f - t(i, k)) / 26)) * Math.PI));
  return (
    <>
      <Fig P={P} />
      <Tick a={P.A} b={P.B} /><Tick a={P.A} b={P.D} />
      <Stage>
        <Seg a={P.A} b={P.D} color={G} o={pls(1, 0.45)} />
        <Seg a={P.D} b={P.C} color={G} o={pls(1, 0.45)} />
      </Stage>
      <Marks P={P} c={1} d={1} a={1} />
      <QCard x={PX} y={140} w={900} border={V} style={{ ...fadeUp(f, t(0, 0.3), 14), padding: '22px 38px' }}>
        <div style={{ fontWeight: 900, fontSize: 50 }}>
          <span style={{ color: V }}>Outside angle</span> = the 2 <span style={{ color: G }}>far inside angles</span>, added together
        </div>
      </QCard>
      <QCard x={PX} y={450} w={900} border={G} style={{ ...fadeUp(f, t(1, 0.3), 14), padding: '22px 38px' }}>
        <div style={{ fontWeight: 900, fontSize: 48 }}>
          <span style={{ color: V }}>Outside angle</span> = 2 × <span style={{ color: G }}>far angle</span>
        </div>
        <div style={{ fontWeight: 900, fontSize: 48, marginTop: 10 }}>→ 2 equal angles → 2 equal sides</div>
      </QCard>
      <SignOff start={t(2, 0.1)} text="Happy angle hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(PLAIN, MAIN, true),
  sol1: Sol1,
  'sol1-sides': Sol1Sides,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(VCARD, VAR, false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale figure with ticks, 6 and 9, 2y and y, and a "?" on AD. No answer.
const TCFG: Cfg = { S: 41, bx: 46, by: 450, bd: 6, c0: 15, c1: 15, ay0: 6.8, ay1: 6.8 };
export const Thumb: React.FC = () => {
  const P = pts(TCFG, 0);
  const lab = (x: number, y: number, s: string, c = INK, size = 66) => (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={c} stroke={C.bg} strokeWidth={12} paintOrder="stroke">{s}</text>
  );
  const mAD = mid(P.A, P.D);
  const arc = (v: Pt, p1: Pt, p2: Pt, r: number, color: string) => {
    const a1 = ang(v, p1);
    let d = ang(v, p2) - a1;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    const e1: Pt = [v[0] + r * Math.cos(a1), v[1] + r * Math.sin(a1)];
    const e2: Pt = [v[0] + r * Math.cos(a1 + d), v[1] + r * Math.sin(a1 + d)];
    return <path d={`M ${v[0]} ${v[1]} L ${e1[0]} ${e1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${e2[0]} ${e2[1]} Z`} fill={color} fillOpacity={0.3} stroke={color} strokeWidth={8} strokeLinejoin="round" />;
  };
  const tk = (a: Pt, b: Pt) => {
    const m = mid(a, b);
    const d: Pt = [b[0] - a[0], b[1] - a[1]];
    const l = Math.hypot(d[0], d[1]);
    return <line x1={m[0] + (d[1] / l) * 20} y1={m[1] - (d[0] / l) * 20} x2={m[0] - (d[1] / l) * 20} y2={m[1] + (d[0] / l) * 20} stroke={INK} strokeWidth={9} strokeLinecap="round" />;
  };
  const bis = (v: Pt, p1: Pt, p2: Pt, r: number): Pt => {
    const a1 = ang(v, p1);
    let d = ang(v, p2) - a1;
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return [v[0] + r * Math.cos(a1 + d / 2), v[1] + r * Math.sin(a1 + d / 2)];
  };
  const lD = bis(P.D, P.A, P.B, 112);
  const lC = bis(P.C, P.A, P.B, 190);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<div><span style={{ color: V }}>Twice</span> the</div>, <div>Angle?</div>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <g transform="translate(0 -40)">
          {arc(P.D, P.A, P.B, 62, V)}
          {arc(P.C, P.A, P.B, 80, G)}
          <polygon points={[P.A, P.B, P.C].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
          <line x1={P.A[0]} y1={P.A[1]} x2={P.D[0]} y2={P.D[1]} stroke={AM} strokeWidth={14} strokeLinecap="round" />
          {tk(P.A, P.B)}
          {tk(P.A, P.D)}
          <circle cx={mAD[0] + 44} cy={mAD[1]} r={30} fill={AM} stroke="#fff" strokeWidth={5} />
          <text x={mAD[0] + 44} y={mAD[1] + 2} textAnchor="middle" dominantBaseline="middle" fontFamily={NUNITO} fontWeight={900} fontSize={46} fill="#fff">?</text>
          {lab(lD[0] - 10, lD[1] + 6, '2y°', V, 52)}
          {lab(lC[0], lC[1] + 4, 'y°', G, 52)}
          {lab(mid(P.B, P.D)[0], P.B[1] + 54, '6')}
          {lab(mid(P.D, P.C)[0], P.B[1] + 54, '9')}
          {lab(P.A[0], P.A[1] - 40, 'A', INK, 54)}
        </g>
      </svg>
    </ThumbFrame>
  );
};
