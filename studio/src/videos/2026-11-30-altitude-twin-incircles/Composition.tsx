import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { createContext, useContext } from 'react';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-11-30-altitude-twin-incircles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const GRN_D = '#0a9e68';
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const INK = '#333333';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const pulse = (f: number, s: number, d = 28) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;

// ---------------------------------------------------------------- geometry
// Everything is defined in the FLAT figure (figure 2: 16 px per unit, D at (388, 700), A left, B right, C on top).
// `tf(p, t)` maps it to screen: t = 1 flat, t = 0 the bank orientation (figure 1) = a rigid rotation (126.87 deg) + scale 14.3/16.
const D1: Pt = [474.6, 536.1];
const D2: Pt = [388, 700];
const TH = Math.atan2(0.8, -0.6); // 126.87 deg
const S1 = 16 / 14.3;
const rs = (t: number) => (1 + (S1 - 1) * t) / S1;
const tf = (p: Pt, t: number): Pt => {
  const a = (t - 1) * TH;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const x = p[0] - D2[0];
  const y = p[1] - D2[1];
  const r = rs(t);
  return [D1[0] + (D2[0] - D1[0]) * t + r * (x * c - y * s), D1[1] + (D2[1] - D1[1]) * t + r * (x * s + y * c)];
};
const dirv = (v: Pt, t: number): Pt => {
  const a = (t - 1) * TH;
  return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
};
const TCtx = createContext(1);
const useT = () => useContext(TCtx);

const A: Pt = [100, 700];
const B: Pt = [900, 700];
const Cc: Pt = [388, 316];
const Dd: Pt = [388, 700];
const I1: Pt = [292, 604];
const I2: Pt = [516, 572];
const R1 = 96;
const R2 = 128;
const T1a: Pt = [292, 700]; // r6 touches DA
const T1c: Pt = [388, 604]; // r6 touches DC
const T2b: Pt = [516, 700]; // r8 touches DB
const T2c: Pt = [388, 572]; // r8 touches DC
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const u = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + u * dx, a[1] + u * dy];
};
const H1 = foot(I1, A, Cc); // r6 touches AC
const H2 = foot(I2, B, Cc); // r8 touches BC
const SQ6: Pt[] = [Dd, T1a, I1, T1c];
const SQ8: Pt[] = [Dd, T2b, I2, T2c];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);

// ---------------------------------------------------------------- figure pieces (all follow tf)
const Seg: React.FC<{ a: Pt; b: Pt; color?: string; start?: number; end?: number; w?: number; dash?: string; o?: number; dur?: number }> = ({ a, b, color = INK, start = -50, end, w = 8, dash, o = 1, dur = 14 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const p = F(f, start, dur);
  const vo = o * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (p <= 0 || vo <= 0) return null;
  const pa = tf(a, t);
  const q = lerp(pa, tf(b, t), p);
  return <line x1={pa[0]} y1={pa[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={vo} />;
};

const Dot: React.FC<{ p: Pt; start?: number; end?: number; color?: string; r?: number }> = ({ p, start = -50, end, color = INK, r = 9 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (s <= 0.01) return null;
  const q = tf(p, t);
  return <circle cx={q[0]} cy={q[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={3} />;
};

const Circ: React.FC<{ c: Pt; r: number; color: string; w?: number; start?: number; end?: number; fa?: number; glow?: number }> = ({ c, r, color, w = 8, start = -50, end, fa = 0, glow = 0 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const q = tf(c, t);
  const rr = r * rs(t);
  return (
    <g opacity={o}>
      {fa > 0 && <circle cx={q[0]} cy={q[1]} r={rr} fill={color} fillOpacity={fa} />}
      {glow > 0 && <circle cx={q[0]} cy={q[1]} r={rr} fill="none" stroke={AMB} strokeWidth={w + 14} opacity={glow * 0.55} />}
      <circle cx={q[0]} cy={q[1]} r={rr} fill="none" stroke={color} strokeWidth={w + glow * 4} />
    </g>
  );
};

const Poly: React.FC<{ pts: Pt[]; color: string; a?: number; start?: number; end?: number; stroke?: string; sw?: number; dash?: string }> = ({ pts, color, a = 0.18, start = -50, end, stroke, sw = 5, dash }) => {
  const f = useCurrentFrame();
  const t = useT();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  const s = pts.map((p) => tf(p, t).join(',')).join(' ');
  return <polygon points={s} fill={color} fillOpacity={a * o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeOpacity={o} strokeDasharray={dash} strokeLinejoin="round" />;
};

/** Right-angle mark at p; d1, d2 = flat-figure unit directions of the two legs. */
const RA: React.FC<{ p: Pt; d1: Pt; d2: Pt; s?: number; start?: number; end?: number; color?: string; w?: number; glow?: number }> = ({ p, d1, d2, s = 26, start = -50, end, color = INK, w = 5, glow = 0 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const q = tf(p, t);
  const u = dirv(d1, t);
  const v = dirv(d2, t);
  const k = s * (1 + glow * 0.5);
  const d = `M ${q[0] + u[0] * k} ${q[1] + u[1] * k} L ${q[0] + (u[0] + v[0]) * k} ${q[1] + (u[1] + v[1]) * k} L ${q[0] + v[0] * k} ${q[1] + v[1] * k}`;
  return <path d={d} fill="none" stroke={glow > 0 ? AMB : color} strokeWidth={w + glow * 3} strokeLinejoin="miter" opacity={o} />;
};

/** Label with a white pill; o1 / o2 = screen offsets in figure 1 / figure 2. */
const Lb: React.FC<{ p: Pt; text: string; o1?: Pt; o2?: Pt; start?: number; end?: number; color?: string; size?: number; glow?: number }> = ({ p, text, o1 = [0, 0], o2 = [0, 0], start = -50, end, color = INK, size = 52, glow = 0 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const q = tf(p, t);
  const off = lerp(o1, o2, t);
  const x = q[0] + off[0];
  const y = q[1] + off[1];
  const w = Math.max(size * 1.0, text.length * size * 0.52 + 30);
  return (
    <g opacity={o}>
      <rect x={x - w / 2} y={y - size * 0.68} width={w} height={size * 1.36} rx={size * 0.4} fill="rgba(255,255,255,0.94)" stroke={glow > 0 ? AMB : 'none'} strokeWidth={glow > 0 ? 6 : 0} />
      <text x={x} y={y} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

/** Arc around c (flat figure), angles in degrees, y up. */
const Arc: React.FC<{ c: Pt; r: number; a0: number; a1: number; color: string; start?: number; end?: number; w?: number }> = ({ c, r, a0, a1, color, start = -50, end, w = 7 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  const pts = Array.from({ length: 25 }, (_, i) => {
    const a = ((a0 + ((a1 - a0) * i) / 24) * Math.PI) / 180;
    return tf([c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)], t);
  });
  return <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Arrow from a to b (flat coordinates). */
const Arrow: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number; w?: number }> = ({ a, b, color, start, end, w = 9 }) => {
  const f = useCurrentFrame();
  const t = useT();
  const p = F(f, start, 16);
  const vo = end === undefined ? 1 : 1 - F(f, end, 8);
  if (p <= 0 || vo <= 0) return null;
  const pa = tf(a, t);
  const pb = tf(b, t);
  const q = lerp(pa, pb, p);
  const ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]);
  const h = 26;
  const hp = [q, [q[0] - h * Math.cos(ang - 0.45), q[1] - h * Math.sin(ang - 0.45)], [q[0] - h * Math.cos(ang + 0.45), q[1] - h * Math.sin(ang + 0.45)]];
  return (
    <g opacity={vo}>
      <line x1={pa[0]} y1={pa[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={hp.map((x) => x.join(',')).join(' ')} fill={color} />
    </g>
  );
};

// ---------------------------------------------------------------- the shared figure
const Base: React.FC<{ rd1?: number; rd2?: number; labels?: boolean; dLabel?: boolean; glowTri?: number; glowCD?: number; glowRC?: number; glowRD?: number; lw?: number }> = ({ rd1, rd2, labels = true, dLabel = true, glowTri = 0, glowCD = 0, glowRC = 0, glowRD = 0, lw = 7 }) => {
  const t = useT();
  const tri = [A, B, Cc].map((p) => tf(p, t).join(',')).join(' ');
  const c = tf(Cc, t);
  const d = tf(Dd, t);
  return (
    <>
      {glowTri > 0 && <polygon points={tri} fill="none" stroke={AMB} strokeWidth={lw + 16} strokeLinejoin="round" opacity={glowTri * 0.55} />}
      <polygon points={tri} fill="none" stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
      {glowCD > 0 && <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} stroke={AMB} strokeWidth={lw + 16} strokeLinecap="round" opacity={glowCD * 0.55} />}
      <line x1={c[0]} y1={c[1]} x2={d[0]} y2={d[1]} stroke={INK} strokeWidth={lw - 1} strokeLinecap="round" />
      <RA p={Cc} d1={[-0.6, 0.8]} d2={[0.8, 0.6]} s={26} glow={glowRC} />
      {rd1 !== undefined && <RA p={Dd} d1={[-1, 0]} d2={[0, -1]} s={26} start={rd1} glow={glowRD} />}
      {rd2 !== undefined && <RA p={Dd} d1={[1, 0]} d2={[0, -1]} s={26} start={rd2} glow={glowRD} />}
      {labels && (
        <>
          <Lb p={A} text="A" o1={[36, 38]} o2={[-38, 18]} />
          <Lb p={B} text="B" o1={[0, -42]} o2={[34, 18]} />
          <Lb p={Cc} text="C" o1={[-36, 38]} o2={[0, -42]} />
          {dLabel && <Lb p={Dd} text="D" o1={[32, -22]} o2={[0, 52]} />}
        </>
      )}
    </>
  );
};

/** Circles, centres and the dashed gap line with its "?". */
const Circles: React.FC<{ g1?: number; g2?: number; fa1?: number; fa2?: number }> = ({ g1 = 0, g2 = 0, fa1 = 0, fa2 = 0 }) => (
  <>
    <Circ c={I1} r={R1} color={GRN} glow={g1} fa={fa1} />
    <Circ c={I2} r={R2} color={VIO} glow={g2} fa={fa2} />
  </>
);
const Gap: React.FC<{ glow?: number; q?: boolean; bold?: boolean; start?: number }> = ({ glow = 0, q = true, bold = false, start = -50 }) => {
  const t = useT();
  const a = tf(I1, t);
  const b = tf(I2, t);
  return (
    <>
      {glow > 0 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={AMB} strokeWidth={22} strokeLinecap="round" opacity={glow * 0.6} />}
      <Seg a={I1} b={I2} color={INK} w={bold ? 12 : 6} dash={bold ? undefined : '14 10'} start={start} />
      <Dot p={I1} start={start} />
      <Dot p={I2} start={start} />
      {q && <Lb p={mid(I1, I2)} text="?" o1={[-26, -25]} o2={[0, -48]} size={64} color={RED} start={start} glow={glow} />}
    </>
  );
};

// ---------------------------------------------------------------- right-panel pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; box?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, start, end, size = 50, color = C.ink, weight = 800, w = 880, box, style, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 24, padding: '16px 30px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }), ...style }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; edge?: string }> = ({ x, y, start, end, tex, size = 56, color = C.ink, box, edge }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Head: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 12, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: RED, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>
      {children}
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------------------------------------------------------------- question card + choices
const QCard: React.FC<{ start?: number; marks?: number[]; out?: number }> = ({ start = 0, marks = [], out }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, out, 14, 18);
  if (o <= 0) return null;
  const M = (i: number, children: React.ReactNode) => <Mark on={marks[i] ?? 1e9}>{children}</Mark>;
  const T = (s: string) => <Tex tex={s} size={42} />;
  return (
    <div style={{ position: 'absolute', left: 980, top: 110, width: 900, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '28px 38px', fontSize: 42, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      {M(0, <>In right triangle {T('ABC')}, the right angle is at {T('C')},</>)}{' '}
      {M(1, <>and {T('\\overline{CD}')} is the altitude to the hypotenuse.</>)}{' '}
      {M(2, <>The circles inscribed in triangles {T('ACD')} and {T('BCD')} have radii {T('6')} and {T('8')}.</>)}{' '}
      {M(3, <>What is the distance between the centers of these two circles?</>)}
    </div>
  );
};
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};

const CHOICES = ['2\\sqrt{2}', '10', '14', '10\\sqrt{2}', '14\\sqrt{2}'];
const Chs: React.FC<{ x: number; y: number; start?: number; out?: number; hi?: number[]; tick?: number; size?: number }> = ({ x, y, start = 0, out, hi = [], tick, size = 48 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, out, 14, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, whiteSpace: 'nowrap', opacity: o }}>
      {CHOICES.map((c, i) => {
        const h = F(f, hi[i] ?? 1e9, 10);
        const k = i === 3 && tick !== undefined ? pop(f, tick) : 0;
        const bg = k > 0 ? C.green : h > 0 ? C.primarySoft : '#fff';
        return (
          <div key={i} style={{ background: bg, color: k > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 14px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${h > 0 || k > 0 ? GRN : 'transparent'}`, display: 'flex', alignItems: 'center', transform: `scale(${1 + 0.06 * h * (1 - F(f, (hi[i] ?? 1e9) + 12, 14)) + 0.08 * k})` }}>
            <span style={{ color: k > 0 ? '#fff' : C.muted, fontSize: size * 0.75, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
            {k > 0 && <span style={{ marginLeft: 10 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tag = F(f, L(0, 0.3), 14);
  const strike = F(f, L(0, 0.64), 10);
  return (
    <TCtx.Provider value={0}>
      <Stage>
        <Base />
        <Circles />
        <Gap />
        {tag > 0 && <line x1={640} y1={440} x2={400} y2={578} stroke={RED} strokeWidth={5} strokeDasharray="10 8" opacity={tag * 0.8} />}
      </Stage>
      <div style={{ position: 'absolute', left: 470, top: 372, whiteSpace: 'nowrap', opacity: tag, transform: `scale(${0.9 + 0.1 * tag})`, background: '#fff', borderRadius: 22, padding: '8px 28px', border: `5px solid ${RED}`, boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }}>
        <Tex tex={'6 + 8 = 14\\,?'} size={60} color={RED} />
        <div style={{ position: 'absolute', left: 12, top: '50%', height: 8, width: `${strike * 100 - 4}%`, background: RED, borderRadius: 4, transform: 'rotate(-3deg)' }} />
      </div>
      <Tx x={1000} y={300} start={L(0, 0.05)} size={64} w={860}>Two circles, radii <span style={{ color: GRN_D }}>6</span> and <span style={{ color: VIO }}>8</span>.</Tx>
      <Tx x={1000} y={430} start={L(0, 0.15)} size={64} w={860}>How far apart are their centers?</Tx>
    </TCtx.Provider>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const gTri = pulse(f, L(1, 0.3), 40);
  const gCD = pulse(f, L(2, 0.35), 40);
  const gRC = pulse(f, L(1, 0.5), 40);
  const gRD = pulse(f, L(2, 0.55), 36);
  const gGap = pulse(f, L(4, 0.45), 40);
  const wash1 = L(3, 0.25);
  const wash2 = L(3, 0.45);
  return (
    <TCtx.Provider value={0}>
      <Stage>
        <Poly pts={[A, Cc, Dd]} color={GRN} a={0.2} start={wash1} />
        <Poly pts={[B, Cc, Dd]} color={VIO} a={0.18} start={wash2} />
        <Base rd1={L(2, 0.55)} glowTri={gTri} glowCD={gCD} glowRC={gRC} glowRD={gRD} />
        <Circles g1={pulse(f, wash1, 36)} g2={pulse(f, wash2, 36)} />
        <Seg a={I1} b={H1} color={GRN_D} w={7} dash="10 8" start={L(3, 0.62)} />
        <Seg a={I2} b={H2} color={VIO} w={7} dash="10 8" start={L(3, 0.8)} />
        <Lb p={mid(I1, H1)} text="6" o1={[-30, 14]} start={L(3, 0.66)} color={GRN_D} />
        <Lb p={mid(I2, H2)} text="8" o1={[-4, 34]} start={L(3, 0.84)} color={VIO} />
        <Gap glow={gGap} />
      </Stage>
      <QCard marks={[L(1, 0.15), L(2, 0.15), L(3, 0.1), L(4, 0.05)]} />
      <Chs x={930} y={640} start={L(5, 0)} hi={[L(5, 0.12), L(5, 0.42), L(5, 0.75), L(6, 0.1), L(6, 0.65)]} />
    </TCtx.Provider>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <TCtx.Provider value={0}>
      <Stage>
        <Poly pts={[A, Cc, Dd]} color={GRN} a={0.2} start={L(0, 0.35)} />
        <Poly pts={[B, Cc, Dd]} color={VIO} a={0.18} start={L(0, 0.5)} />
        <Base rd1={L(0, 0.6)} rd2={L(0, 0.7)} glowCD={pulse(f, L(0, 0.55), 40)} />
        <Circles g1={pulse(f, L(1, 0.1), 36)} g2={pulse(f, L(1, 0.25), 36)} />
        <Seg a={I1} b={H1} color={GRN_D} w={7} dash="10 8" />
        <Seg a={I2} b={H2} color={VIO} w={7} dash="10 8" />
        <Lb p={mid(I1, H1)} text="6" o1={[-30, 14]} color={GRN_D} />
        <Lb p={mid(I2, H2)} text="8" o1={[-4, 34]} color={VIO} />
        <Gap glow={pulse(f, L(1, 0.55), 40)} />
      </Stage>
      <QCard start={-30} marks={[-30, -30, -30, L(1, 0.5)]} />
      <Chs x={930} y={640} start={-30} />
      <Tx x={1000} y={730} start={L(1, 0.55)} size={50} w={500} box>distance = <span style={{ color: RED }}>?</span></Tx>
    </TCtx.Provider>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <TCtx.Provider value={0}>
    <Stage>
      <Poly pts={[A, Cc, Dd]} color={GRN} a={0.2} start={-30} />
      <Poly pts={[B, Cc, Dd]} color={VIO} a={0.18} start={-30} />
      <Base rd1={-30} />
      <Circles />
      <Gap />
    </Stage>
    <Tx x={1000} y={115} start={-30} size={44} w={860} weight={700}>Circles of radii <span style={{ color: GRN_D }}>6</span> and <span style={{ color: VIO }}>8</span>: how far apart are the centers?</Tx>
    <Chs x={930} y={760} start={-30} />
    <Countdown scene={scene} seconds={5} x={1430} y={490} tick={TICK} />
  </TCtx.Provider>
);

// ---- solution 1
const Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t = F(f, L(0, 0.12), 120);
  const cardOut = 1 - F(f, 0, 22);
  return (
    <TCtx.Provider value={t}>
      <Stage>
        <Poly pts={SQ6} color={GRN} a={0.28} start={L(5, 0.35)} stroke={GRN_D} />
        <Poly pts={SQ8} color={VIO} a={0.24} start={L(6, 0.35)} stroke={VIO} />
        <Base rd1={L(1, 0.25)} rd2={L(1, 0.3)} glowRD={pulse(f, L(1, 0.3), 34)} />
        <Circles g1={pulse(f, L(2, 0.25), 40)} g2={pulse(f, L(6, 0.1), 40)} />
        {/* the hypotenuse radii of the question scenes fade away as the figure turns */}
        <Seg a={I1} b={H1} color={GRN_D} w={7} dash="10 8" end={4} start={-30} />
        <Seg a={I2} b={H2} color={VIO} w={7} dash="10 8" end={4} start={-30} />
        <Gap q={false} />
        {/* L3: the sides DA and DC and the touching points */}
        <Seg a={Dd} b={A} color={GRN} w={13} start={L(2, 0.3)} end={L(3, 0.0)} />
        <Seg a={Dd} b={Cc} color={GRN} w={13} start={L(2, 0.5)} end={L(3, 0.0)} />
        <Dot p={T1a} start={L(2, 0.75)} color={GRN_D} r={11} />
        <Dot p={T1c} start={L(2, 0.85)} color={GRN_D} r={11} />
        {/* L4: radii to the touching points + right-angle marks */}
        <Seg a={I1} b={T1a} color={GRN_D} w={9} start={L(3, 0.1)} />
        <Seg a={I1} b={T1c} color={GRN_D} w={9} start={L(3, 0.35)} />
        <RA p={T1a} d1={[1, 0]} d2={[0, -1]} s={22} start={L(3, 0.55)} />
        <RA p={T1c} d1={[-1, 0]} d2={[0, 1]} s={22} start={L(3, 0.7)} />
        {/* L5: the radius tags */}
        <Lb p={mid(I1, T1a)} text="6" o2={[-36, 4]} start={L(4, 0.55)} color={GRN_D} />
        <Lb p={mid(I1, T1c)} text="6" o2={[0, -36]} start={L(4, 0.75)} color={GRN_D} />
        {/* L7: the big circle */}
        <Seg a={I2} b={T2b} color={VIO} w={9} start={L(6, 0.15)} />
        <Seg a={I2} b={T2c} color={VIO} w={9} start={L(6, 0.3)} />
        <RA p={T2b} d1={[-1, 0]} d2={[0, -1]} s={22} start={L(6, 0.45)} />
        <RA p={T2c} d1={[1, 0]} d2={[0, 1]} s={22} start={L(6, 0.55)} />
        <Lb p={mid(I2, T2b)} text="8" o2={[36, 0]} start={L(6, 0.5)} color={VIO} />
        <Lb p={mid(I2, T2c)} text="8" o2={[0, -36]} start={L(6, 0.55)} color={VIO} />
      </Stage>
      {cardOut > 0.01 && (
        <div style={{ opacity: cardOut }}>
          <QCard start={-30} marks={[-30, -30, -30, -30]} />
        </div>
      )}
      <Tx x={1000} y={130} start={L(1, 0.3)} size={48} box w={860} style={{ whiteSpace: 'nowrap' }}>right angle at <span style={{ color: RED }}>D</span> (both sides)</Tx>
      <Tx x={1000} y={250} start={L(3, 0.2)} size={48} box w={860} style={{ whiteSpace: 'nowrap' }}>radius ⟂ side at the touching point</Tx>
      <Tx x={1000} y={370} start={L(4, 0.25)} size={48} box w={860} style={{ whiteSpace: 'nowrap' }}>center: <span style={{ color: GRN_D }}>6</span> above DA, <span style={{ color: GRN_D }}>6</span> from DC</Tx>
      <Tx x={1000} y={490} start={L(5, 0.45)} size={48} box w={860} style={{ whiteSpace: 'nowrap' }}><span style={{ color: GRN_D }}>6 × 6</span> square at D</Tx>
      <Tx x={1000} y={610} start={L(6, 0.4)} size={48} box w={860} style={{ whiteSpace: 'nowrap' }}><span style={{ color: VIO }}>8 × 8</span> square at D</Tx>
    </TCtx.Provider>
  );
};

const Dist: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = endOf(scene, 7);
  return (
    <TCtx.Provider value={1}>
      <Stage>
        <Poly pts={SQ6} color={GRN} a={0.1} stroke={GRN_D} sw={3} />
        <Poly pts={SQ8} color={VIO} a={0.1} stroke={VIO} sw={3} />
        <Base dLabel={false} rd1={-30} rd2={-30} />
        <Circles />
        <Gap q={false} bold={f >= L(4, 0.3)} />
        <Dot p={Dd} r={14} start={L(0, 0.3)} />
        <Lb p={Dd} text="home base" o2={[0, 54]} size={48} start={L(0, 0.3)} end={L(1, 0.2)} />
        {/* L2: across */}
        <Seg a={[292, 770]} b={I1} color={GRN_D} w={4} dash="6 8" start={L(1, 0.45)} o={0.6} />
        <Seg a={[516, 770]} b={I2} color={VIO} w={4} dash="6 8" start={L(1, 0.7)} o={0.6} />
        <Arrow a={[388, 770]} b={[292, 770]} color={GRN_D} start={L(1, 0.4)} />
        <Arrow a={[388, 770]} b={[516, 770]} color={VIO} start={L(1, 0.65)} />
        <Lb p={[270, 812]} text="6 left" size={48} color={GRN_D} start={L(1, 0.5)} />
        <Lb p={[472, 812]} text="8 right" size={48} color={VIO} start={L(1, 0.75)} />
        {/* L4: heights and the gap of 2 */}
        <Seg a={I1} b={T1a} color={GRN_D} w={9} start={L(3, 0.12)} />
        <Seg a={I2} b={T2b} color={VIO} w={9} start={L(3, 0.3)} />
        <Lb p={[262, 652]} text="6" color={GRN_D} start={L(3, 0.2)} />
        <Lb p={[486, 656]} text="8" color={VIO} start={L(3, 0.4)} />
        <Seg a={[516, 572]} b={[548, 572]} color={INK} w={4} dash="6 6" start={L(3, 0.55)} />
        <Seg a={[516, 604]} b={[548, 604]} color={INK} w={4} dash="6 6" start={L(3, 0.55)} />
        <Seg a={[548, 572]} b={[548, 604]} color={INK} w={9} start={L(3, 0.65)} end={L(4, 0.1)} />
        <Lb p={[598, 588]} text="2" size={56} start={L(3, 0.8)} />
        {/* L5: the right triangle */}
        <Seg a={I1} b={[516, 604]} color={INK} w={9} start={L(4, 0.1)} />
        <Seg a={[516, 604]} b={I2} color={INK} w={9} start={L(4, 0.3)} />
        <RA p={[516, 604]} d1={[-1, 0]} d2={[0, -1]} s={22} start={L(4, 0.45)} />
        <Lb p={[404, 650]} text="14" size={56} start={L(4, 0.2)} />
      </Stage>
      <Eq x={1000} y={130} start={L(2, 0.5)} tex={'6 + 8 = 14'} />
      <Eq x={1000} y={240} start={L(3, 0.75)} tex={'8 - 6 = 2'} />
      <Eq x={1000} y={360} start={L(5, 0.4)} tex={'14^2 + 2^2 = 196 + 4 = 200'} />
      <Eq x={1000} y={470} start={L(6, 0.25)} tex={'\\sqrt{200}'} />
      <Eq x={1200} y={470} start={L(6, 0.6)} tex={'200 = 100 \\times 2'} />
      <Eq x={1000} y={590} start={L(7, 0.2)} tex={'\\sqrt{100}\\cdot\\sqrt{2} = 10\\sqrt{2}'} size={62} box edge={C.green} color={C.green} />
      <Chs x={930} y={752} tick={done} />
      <Chime at={done} />
    </TCtx.Provider>
  );
};

// ---- solution 2
const Slick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = endOf(scene, 8);
  const sw = (a: number, b: number) => ({ start: a, end: b });
  void sw;
  const g = pulse(f, L(0, 0.2), 40);
  const tipAt = L(9, 0);
  return (
    <TCtx.Provider value={1}>
      <Stage>
        <Poly pts={SQ6} color={GRN} a={0.16 + 0.2 * g} stroke={GRN_D} />
        <Poly pts={SQ8} color={VIO} a={0.14 + 0.2 * g} stroke={VIO} />
        <Poly pts={[Dd, I1, I2]} color={AMB} a={0.3} start={L(6, 0.3)} />
        <Base rd1={-30} rd2={-30} />
        <Circles />
        <Gap q={false} bold={f >= L(6, 0.3)} />
        {/* L2: diagonals */}
        <Seg a={Dd} b={I1} color={INK} w={10} start={L(1, 0.35)} />
        <Seg a={Dd} b={I2} color={INK} w={10} start={L(1, 0.55)} />
        {/* L3: 45 degree marks */}
        <Arc c={Dd} r={62} a0={180} a1={135} color={GRN_D} start={L(2, 0.3)} end={L(4, 0.0)} />
        <Arc c={Dd} r={62} a0={135} a1={90} color={GRN_D} start={L(2, 0.45)} end={L(4, 0.0)} />
        <Arc c={Dd} r={62} a0={90} a1={45} color={VIO} start={L(2, 0.6)} end={L(4, 0.0)} />
        <Arc c={Dd} r={62} a0={45} a1={0} color={VIO} start={L(2, 0.75)} end={L(4, 0.0)} />
        <Lb p={[388 - 138.6, 700 - 57.4]} text="45°" size={48} color={GRN_D} start={L(2, 0.35)} end={L(4, 0.1)} />
        <Lb p={[388 - 57.4, 700 - 138.6]} text="45°" size={48} color={GRN_D} start={L(2, 0.5)} end={L(4, 0.1)} />
        <Lb p={[388 + 57.4, 700 - 138.6]} text="45°" size={48} color={VIO} start={L(2, 0.65)} end={L(4, 0.1)} />
        <Lb p={[388 + 138.6, 700 - 57.4]} text="45°" size={48} color={VIO} start={L(2, 0.8)} end={L(4, 0.1)} />
        {/* L4: 45 + 45 = 90 */}
        <Arc c={Dd} r={95} a0={135} a1={45} color={AMB} start={L(3, 0.45)} end={L(3, 0.78)} w={9} />
        <RA p={Dd} d1={[-0.7071, -0.7071]} d2={[0.7071, -0.7071]} s={46} color={AMB} w={8} start={L(3, 0.8)} />
        {/* L5-L6: the diagonal lengths */}
        <Lb p={lerp(Dd, I1, 0.58)} text="6√2" size={48} color={GRN_D} start={L(4, 0.72)} />
        <Lb p={lerp(Dd, I2, 0.55)} text="8√2" size={48} color={VIO} start={L(5, 0.6)} />
        <Lb p={mid(I1, I2)} text="10√2" size={48} color={RED} o2={[0, -52]} start={L(8, 0.55)} end={tipAt} />
      </Stage>
      <Eq x={1000} y={130} start={L(3, 0.55)} end={tipAt} tex={'45^\\circ + 45^\\circ = 90^\\circ'} />
      <Eq x={1000} y={235} start={L(4, 0.55)} end={tipAt} tex={'\\sqrt{6^2+6^2} = \\sqrt{72} = 6\\sqrt{2}'} />
      <Eq x={1000} y={340} start={L(5, 0.5)} end={tipAt} tex={'\\sqrt{8^2+8^2} = \\sqrt{128} = 8\\sqrt{2}'} />
      <Eq x={1000} y={445} start={L(6, 0.45)} end={tipAt} tex={'\\text{legs } 6\\sqrt{2} \\text{ and } 8\\sqrt{2}'} />
      <SideCard scene={scene} start={L(7, 0.15)} swap={L(7, 0.62)} end={tipAt} />
      <Eq x={1420} y={600} start={L(8, 0.5)} end={tipAt} tex={'10\\sqrt{2}'} size={68} box edge={C.green} color={C.green} />
      <Tx x={1000} y={150} start={tipAt} size={54} box w={860}>Both centers on <span style={{ color: GRN_D }}>diagonals</span> from one right angle: look for the <span style={{ color: RED }}>right angle between them</span>.</Tx>
      <Chs x={930} y={752} tick={done} />
      <Chime at={done} />
    </TCtx.Provider>
  );
};

/** A plain 6-8-10 triangle whose sides each turn into "x root two". */
const SideCard: React.FC<{ scene: Scene; start: number; swap: number; end: number }> = ({ start, swap, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  const s = F(f, swap, 14);
  const P0: Pt = [1060, 710];
  const P1: Pt = [1300, 710];
  const P2: Pt = [1060, 530];
  const lab = (p: Pt, a: string, b: string, c: string) => (
    <>
      <text x={p[0]} y={p[1]} fill={c} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" opacity={1 - s}>{a}</text>
      <text x={p[0]} y={p[1]} fill={c} fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" opacity={s}>{b}</text>
    </>
  );
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <polygon points={[P0, P1, P2].map((p) => p.join(',')).join(' ')} fill={AMB} fillOpacity={0.2} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M ${P0[0] + 24} ${P0[1]} L ${P0[0] + 24} ${P0[1] - 24} L ${P0[0]} ${P0[1] - 24}`} fill="none" stroke={INK} strokeWidth={5} />
      <g>
        <rect x={P0[0] - 130} y={612 - 40} width={s > 0.5 ? 150 : 70} height={80} rx={30} fill="#fff" opacity={0.0} />
      </g>
      {lab([P0[0] - 70, 620], '6', '6√2', GRN_D)}
      {lab([1170, 672], '8', '8√2', VIO)}
      {lab([1260, 600], '10', '10√2', RED)}
    </svg>
  );
};

// ---- traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  // L5: the 6√2 diagonal swings onto the straight continuation of I2 -> D, then snaps back
  const u = F(f, L(4, 0.08), 46) * (1 - F(f, L(4, 0.5), 20));
  const phi = ((-135 - 90 * u) * Math.PI) / 180;
  const len = R1 * Math.SQRT2;
  const E: Pt = [Dd[0] + len * Math.cos(phi), Dd[1] + len * Math.sin(phi)];
  const swingOn = u > 0.001;
  const raGlow = pulse(f, L(4, 0.72), 34);
  const ghostEnd: Pt = [Dd[0] - len, Dd[1] + len];
  return (
    <TCtx.Provider value={1}>
      <Stage>
        <Base rd1={-30} rd2={-30} glowRD={raGlow} />
        <Circles />
        <Gap q={false} />
        {/* L1: choice C */}
        <Seg a={I1} b={[516, 604]} color={RED} w={12} start={L(0, 0.35)} end={L(1, 0.0)} />
        <Lb p={[404, 650]} text="14" color={RED} size={56} start={L(0, 0.4)} end={L(1, 0.0)} />
        <Seg a={[516, 604]} b={I2} color={AMB} w={12} start={L(0, 0.78)} end={L(1, 0.0)} />
        <Lb p={[600, 588]} text="2 ?" color={AMB} size={56} start={L(0, 0.82)} end={L(1, 0.0)} />
        {/* L2-L3: choice A, both circles on the same side of CD */}
        <Poly pts={[Dd, [484, 700], [484, 604], T1c]} color={RED} a={0.1} stroke={RED} dash="12 8" start={L(1, 0.4)} end={L(3, 0.0)} />
        <Dot p={[484, 604]} color={RED} r={11} start={L(1, 0.7)} end={L(3, 0.0)} />
        <Seg a={[484, 604]} b={I2} color={RED} w={9} start={L(2, 0.3)} end={L(3, 0.0)} />
        <Lb p={[500, 640]} text="2" color={RED} size={48} start={L(2, 0.4)} end={L(3, 0.0)} />
        <Lb p={[460, 548]} text="2" color={RED} size={48} start={L(2, 0.5)} end={L(3, 0.0)} />
        {/* L4-L5: choice E */}
        <Seg a={Dd} b={I2} color={RED} w={10} start={L(3, 0.2)} />
        {!swingOn && <Seg a={Dd} b={I1} color={RED} w={10} start={L(3, 0.1)} />}
        {swingOn && <line x1={Dd[0]} y1={Dd[1]} x2={E[0]} y2={E[1]} stroke={RED} strokeWidth={10} strokeLinecap="round" />}
        {swingOn && <line x1={I2[0]} y1={I2[1]} x2={ghostEnd[0]} y2={ghostEnd[1]} stroke={RED} strokeWidth={5} strokeDasharray="12 9" opacity={u} />}
        <Lb p={lerp(Dd, I1, 0.58)} text="6√2" size={48} color={RED} start={L(3, 0.35)} end={L(4, 0.05)} />
        <Lb p={lerp(Dd, I2, 0.55)} text="8√2" size={48} color={RED} start={L(3, 0.55)} end={L(4, 0.7)} />
        <RA p={Dd} d1={[-0.7071, -0.7071]} d2={[0.7071, -0.7071]} s={46} color={AMB} w={8} start={L(4, 0.74)} end={L(5, 0.0)} />
        <Lb p={[388, 648]} text="90°" size={48} color={AMB} start={L(4, 0.78)} end={L(5, 0.0)} />
        {/* L6-L7: choice B */}
        <Circ c={[420, 540]} r={160} color={RED} w={7} start={L(6, 0.35)} />
        <Lb p={[600, 400]} text="r = 10" size={52} color={RED} start={L(6, 0.4)} />
      </Stage>
      {/* choice C */}
      <Head x={1000} y={120} start={L(0, 0.05)} end={L(1, 0.0)}>Choice C: 14</Head>
      <Eq x={1000} y={250} start={L(0, 0.3)} end={L(1, 0.0)} tex={'6 + 8 = 14'} />
      <Tx x={1000} y={370} start={L(0, 0.76)} end={L(1, 0.0)} size={50} color={AMB} w={860}>forgot the height gap of <b>2</b>!</Tx>
      {/* choice A */}
      <Head x={1000} y={120} start={L(1, 0.05)} end={L(3, 0.0)}>Choice A: 2√2</Head>
      <Tx x={1000} y={250} start={L(1, 0.5)} end={L(3, 0.0)} size={48} w={860}>both circles on the <b>same side</b> of CD</Tx>
      <Eq x={1000} y={370} start={L(2, 0.25)} end={L(3, 0.0)} tex={'\\Delta = 2,\\ 2'} />
      <Eq x={1000} y={480} start={L(2, 0.55)} end={L(3, 0.0)} tex={'\\sqrt{2^2+2^2} = \\sqrt{8} = 2\\sqrt{2}'} />
      {/* choice E */}
      <Head x={1000} y={120} start={L(3, 0.05)} end={L(5, 0.0)}>Choice E: 14√2</Head>
      <Eq x={1000} y={250} start={L(3, 0.35)} end={L(5, 0.0)} tex={'6\\sqrt{2} + 8\\sqrt{2} = 14\\sqrt{2}'} />
      <Tx x={1000} y={370} start={L(4, 0.15)} end={L(5, 0.0)} size={48} w={860}>needs D on a <b>straight line</b> between the centers…</Tx>
      <Tx x={1000} y={490} start={L(4, 0.72)} end={L(5, 0.0)} size={50} color={AMB} w={860}>…but the angle at D is <b>90°</b>, not 180°</Tx>
      {/* choice B */}
      <Head x={1000} y={120} start={L(5, 0.05)}>Choice B: 10</Head>
      <Eq x={1000} y={250} start={L(5, 0.3)} tex={'\\sqrt{6^2+8^2} = 10'} />
      <Tx x={1000} y={370} start={L(5, 0.72)} size={50} color={RED} w={860}>forgot the factor <b>× √2</b></Tx>
      <Tx x={1000} y={490} start={L(6, 0.3)} size={48} w={860}>10 is also the radius of the circle inside the <b>whole</b> triangle ABC: a different circle!</Tx>
    </TCtx.Provider>
  );
};

// ---- variant (its own true figure: 9.5 px per unit, D at (238, 700))
const VA: Pt = [119.2, 700];
const VB: Pt = [922, 700];
const VC: Pt = [238, 415];
const VD: Pt = [238, 700];
const VI1: Pt = [190.5, 652.5];
const VI2: Pt = [352, 586];
const VSQ5: Pt[] = [VD, [190.5, 700], VI1, [238, 652.5]];
const VSQ12: Pt[] = [VD, [352, 700], VI2, [238, 586]];
const pstr = (p: Pt[]) => p.map((q) => q.join(',')).join(' ');
const FadeG: React.FC<{ start: number; end?: number; children: React.ReactNode }> = ({ start, end, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  return o > 0 ? <g opacity={o}>{children}</g> : null;
};
const VLbl: React.FC<{ p: Pt; text: string; start: number; end?: number; color?: string; size?: number }> = ({ p, text, start, end, color = INK, size = 52 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const w = Math.max(size, text.length * size * 0.52 + 30);
  return (
    <g opacity={o}>
      <rect x={p[0] - w / 2} y={p[1] - size * 0.68} width={w} height={size * 1.36} rx={size * 0.4} fill="rgba(255,255,255,0.94)" />
      <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};
const VSeg: React.FC<{ a: Pt; b: Pt; start: number; end?: number; color?: string; w?: number; dash?: string }> = ({ a, b, start, end, color = INK, w = 9, dash }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 14);
  const o = end === undefined ? 1 : 1 - F(f, end, 8);
  if (p <= 0 || o <= 0) return null;
  const q = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};
const VarFig: React.FC<{ squares?: number; tri?: number; diag?: number; tags?: boolean }> = ({ squares, tri, diag, tags = true }) => {
  const f = useCurrentFrame();
  const sq = squares === undefined ? 0 : F(f, squares, 14);
  return (
    <>
      {sq > 0 && (
        <>
          <polygon points={pstr(VSQ5)} fill={GRN} fillOpacity={0.28 * sq} stroke={GRN_D} strokeWidth={5} strokeOpacity={sq} />
          <polygon points={pstr(VSQ12)} fill={VIO} fillOpacity={0.22 * sq} stroke={VIO} strokeWidth={5} strokeOpacity={sq} />
        </>
      )}
      <polygon points={pstr([VA, VB, VC])} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <line x1={VC[0]} y1={VC[1]} x2={VD[0]} y2={VD[1]} stroke={INK} strokeWidth={6} />
      <path d={`M ${VC[0] - 16} ${VC[1] + 0} `} stroke="none" />
      <path d={`M ${VD[0] - 22} ${VD[1]} L ${VD[0] - 22} ${VD[1] - 22} L ${VD[0]} ${VD[1] - 22}`} fill="none" stroke={INK} strokeWidth={5} />
      <path d={`M ${VD[0] + 22} ${VD[1]} L ${VD[0] + 22} ${VD[1] - 22} L ${VD[0]} ${VD[1] - 22}`} fill="none" stroke={INK} strokeWidth={5} />
      <circle cx={VI1[0]} cy={VI1[1]} r={47.5} fill="none" stroke={GRN} strokeWidth={8} />
      <circle cx={VI2[0]} cy={VI2[1]} r={114} fill="none" stroke={VIO} strokeWidth={8} />
      <line x1={VI1[0]} y1={VI1[1]} x2={VI2[0]} y2={VI2[1]} stroke={INK} strokeWidth={tri !== undefined ? 6 : 6} strokeDasharray="14 10" />
      <circle cx={VI1[0]} cy={VI1[1]} r={9} fill={INK} stroke="#fff" strokeWidth={3} />
      <circle cx={VI2[0]} cy={VI2[1]} r={9} fill={INK} stroke="#fff" strokeWidth={3} />
      <VLbl p={[84, 718]} text="A" start={-30} />
      <VLbl p={[956, 718]} text="B" start={-30} />
      <VLbl p={[238, 368]} text="C" start={-30} />
      <VLbl p={[238, 752]} text="D" start={-30} />
      {tags && (
        <>
          <VLbl p={[160, 612]} text="5" color={GRN_D} start={-30} />
          <VLbl p={[420, 560]} text="12" color={VIO} start={-30} />
        </>
      )}
      {tags && <VLbl p={[262, 586]} text="?" size={64} color={RED} start={-30} />}
      {diag !== undefined && (
        <>
          <VSeg a={VD} b={VI1} start={diag} color={GRN_D} w={11} />
          <VSeg a={VD} b={VI2} start={diag + 10} color={VIO} w={11} />
        </>
      )}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <VarFig />
      </Stage>
      <Tx x={1000} y={200} start={L(0, 0.3)} size={60} box w={860}>Radii <span style={{ color: GRN_D }}>5</span> and <span style={{ color: VIO }}>12</span>.</Tx>
      <Tx x={1000} y={360} start={L(1, 0.2)} size={60} box w={860}>Distance = <span style={{ color: RED }}>?</span></Tx>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <VarFig />
    </Stage>
    <Tx x={1000} y={120} start={-30} size={52} box w={860}>Radii <span style={{ color: GRN_D }}>5</span> and <span style={{ color: VIO }}>12</span>. Distance = <span style={{ color: RED }}>?</span></Tx>
    <Countdown scene={scene} seconds={5} x={1430} y={600} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = endOf(scene, 4);
  const tipAt = L(5, 0.0);
  return (
    <>
      <Stage>
        <VarFig squares={L(0, 0.3)} diag={L(5, 0.15)} tags={false} />
        <FadeG start={L(1, 0.5)} end={tipAt}>
          <VSeg2 />
        </FadeG>
        <FadeG start={L(1, 0.35)} end={tipAt}>
          <line x1={190.5} y1={805} x2={352} y2={805} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <line x1={190.5} y1={792} x2={190.5} y2={818} stroke={INK} strokeWidth={6} />
          <line x1={352} y1={792} x2={352} y2={818} stroke={INK} strokeWidth={6} />
          <VLbl p={[332, 805]} text="17" size={52} color={INK} start={L(1, 0.3)} />
          <VLbl p={[430, 619]} text="7" size={52} color={INK} start={L(1, 0.7)} />
        </FadeG>
        <FadeG start={L(5, 0.3)}>
          <line x1={118} y1={760} x2={214} y2={676} stroke={GRN_D} strokeWidth={4} />
          <line x1={380} y1={760} x2={295} y2={643} stroke={VIO} strokeWidth={4} />
          <VLbl p={[112, 785]} text="5√2" size={48} color={GRN_D} start={L(5, 0.3)} />
          <VLbl p={[380, 785]} text="12√2" size={48} color={VIO} start={L(5, 0.45)} />
        </FadeG>
      </Stage>
      <Tx x={1000} y={130} start={L(0, 0.3)} end={L(1, 0.25)} size={52} box w={860}><span style={{ color: GRN_D }}>5 × 5</span> and <span style={{ color: VIO }}>12 × 12</span> squares</Tx>
      <Eq x={1000} y={130} start={L(1, 0.3)} tex={'5 + 12 = 17'} />
      <Eq x={1000} y={235} start={L(1, 0.7)} tex={'12 - 5 = 7'} />
      <Eq x={1000} y={340} start={L(2, 0.4)} tex={'17^2 + 7^2 = 289 + 49'} />
      <Eq x={1000} y={445} start={L(3, 0.3)} tex={'= 338 = 169 \\times 2'} />
      <Eq x={1000} y={555} start={L(4, 0.2)} tex={'\\sqrt{169}\\cdot\\sqrt{2} = 13\\sqrt{2}'} size={62} box edge={C.green} color={C.green} />
      <Tx x={1000} y={720} start={L(5, 0.35)} size={52} box w={780}>5-12-13 triangle × <span style={{ color: RED }}>√2</span></Tx>
      <Chime at={done} />
    </>
  );
};
const VSeg2: React.FC = () => (
  <>
    <line x1={VI1[0]} y1={VI1[1]} x2={352} y2={652.5} stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <line x1={352} y1={652.5} x2={VI2[0]} y2={VI2[1]} stroke={INK} strokeWidth={9} strokeLinecap="round" />
    <path d="M 330 652.5 L 330 630.5 L 352 630.5" fill="none" stroke={INK} strokeWidth={5} />
  </>
);

// ---- recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <TCtx.Provider value={1}>
      <Stage>
        <Poly pts={SQ6} color={GRN} a={0.3} stroke={GRN_D} start={L(1, 0.3)} />
        <Base rd1={-30} rd2={-30} />
        <Circles g1={pulse(f, L(0, 0.3), 40)} />
        <Gap q={false} />
        <Seg a={I1} b={T1a} color={GRN_D} w={9} start={L(0, 0.35)} />
        <Seg a={I1} b={T1c} color={GRN_D} w={9} start={L(0, 0.5)} />
        <RA p={T1a} d1={[1, 0]} d2={[0, -1]} s={22} start={L(0, 0.55)} />
        <RA p={T1c} d1={[-1, 0]} d2={[0, 1]} s={22} start={L(0, 0.65)} />
        <Lb p={mid(I1, T1a)} text="r" o2={[-34, 4]} start={L(0, 0.55)} color={GRN_D} />
        <Lb p={mid(I1, T1c)} text="r" o2={[0, -36]} start={L(0, 0.7)} color={GRN_D} />
      </Stage>
      <Tx x={1000} y={150} start={L(0, 0.1)} size={50} box w={860}>In a right triangle, the incircle's center is <span style={{ color: GRN_D }}>one radius</span> from each leg.</Tx>
      <Tx x={1000} y={400} start={L(1, 0.2)} size={50} box w={860}>→ the far corner of an <span style={{ color: GRN_D }}>r × r square</span> at the right angle</Tx>
      <Tx x={1000} y={640} start={L(2, 0.0)} size={54} box w={640}>then <span style={{ color: VIO }}>Pythagoras</span></Tx>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </TCtx.Provider>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-squares': Squares,
  'sol1-dist': Dist,
  sol2: Slick,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): flat figure, circles 6 and 8, gap "?". No squares, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Think</span>, <span key="b">It's</span>, <span key="c" style={{ color: RED }}>14?</span>]}>
    <TCtx.Provider value={1}>
      <svg viewBox="85 285 830 500" style={{ width: '100%', height: '100%' }}>
        <Base labels={false} lw={9} />
        <Circ c={I1} r={R1} color={GRN} w={11} />
        <Circ c={I2} r={R2} color={VIO} w={11} />
        <Gap q={false} />
        <Lb p={mid(I1, I2)} text="?" o2={[0, -58]} size={96} color={RED} />
        <Lb p={I1} text="6" o2={[-52, 30]} size={80} color={GRN_D} />
        <Lb p={I2} text="8" o2={[78, -4]} size={80} color={VIO} />
      </svg>
    </TCtx.Provider>
  </ThumbFrame>
);
