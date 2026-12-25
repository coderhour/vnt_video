import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-25-altitude-three-incircles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const GRN_D = '#0a9e68';
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const OK = C.green;
const INK = '#333333';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const pulse = (f: number, s: number, d = 30) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const doneOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;

// ---------------------------------------------------------------- the figure (maths plane, y up, 17 px per unit)
const P = (x: number, y: number): Pt => [410 + 17 * x, 700 - 17 * y];
const A = P(-18, 0);
const B = P(32, 0);
const Cc = P(0, 24);
const Dd = P(0, 0);
const I1 = P(-6, 6); // r 6
const I2 = P(8, 8); // r 8
const I3 = P(2, 10); // r 10
const R1 = 102;
const R2 = 136;
const R3 = 170;
const ptA = P(-6, 16); // big circle touches AC
const ptB = P(8, 18); // ... BC
const ptD = P(2, 0); // ... AB

// ---------------------------------------------------------------- svg primitives
const Seg: React.FC<{ a: Pt; b: Pt; color?: string; start?: number; end?: number; w?: number; dash?: string; o?: number; dur?: number }> = ({ a, b, color = INK, start = -50, end, w = 8, dash, o = 1, dur = 14 }) => {
  const f = useCurrentFrame();
  const p = F(f, start, dur);
  const vo = o * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (p <= 0 || vo <= 0) return null;
  const q = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={vo} />;
};

const Dot: React.FC<{ p: Pt; start?: number; end?: number; color?: string; r?: number }> = ({ p, start = -50, end, color = INK, r = 10 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (s <= 0.01) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={3} />;
};

const Circ: React.FC<{ c: Pt; r: number; color: string; w?: number; start?: number; end?: number; fa?: number; glow?: number; dash?: string; o?: number }> = ({ c, r, color, w = 8, start = -50, end, fa = 0, glow = 0, dash, o: oo = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end) * oo;
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {fa > 0 && <circle cx={c[0]} cy={c[1]} r={r} fill={color} fillOpacity={fa} />}
      {glow > 0 && <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={AMB} strokeWidth={w + 14} opacity={glow * 0.55} />}
      <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={color} strokeWidth={w + glow * 4} strokeDasharray={dash} />
    </g>
  );
};

const Poly: React.FC<{ pts: Pt[]; color: string; a?: number; start?: number; end?: number; stroke?: string; sw?: number; o?: number }> = ({ pts, color, a = 0.18, start = -50, end, stroke, sw = 5, o: oo = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10) * oo;
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={a * o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeOpacity={o} strokeLinejoin="round" />;
};

/** Amber outline flash around a polygon. */
const Flash: React.FC<{ pts: Pt[]; v: number }> = ({ pts, v }) =>
  v > 0 ? <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={AMB} strokeWidth={18} strokeLinejoin="round" opacity={v * 0.7} /> : null;

/** Right-angle mark at p; d1, d2 = unit directions of the two legs (screen). */
const RA: React.FC<{ p: Pt; d1: Pt; d2: Pt; s?: number; start?: number; end?: number; color?: string; w?: number; glow?: number }> = ({ p, d1, d2, s = 28, start = -50, end, color = INK, w = 5, glow = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const k = s * (1 + glow * 0.5);
  const d = `M ${p[0] + d1[0] * k} ${p[1] + d1[1] * k} L ${p[0] + (d1[0] + d2[0]) * k} ${p[1] + (d1[1] + d2[1]) * k} L ${p[0] + d2[0] * k} ${p[1] + d2[1] * k}`;
  return <path d={d} fill="none" stroke={glow > 0 ? AMB : color} strokeWidth={w + glow * 3} strokeLinejoin="miter" opacity={o} />;
};

const Lb: React.FC<{ p: Pt; text: string; start?: number; end?: number; color?: string; size?: number; glow?: number; bg?: string }> = ({ p, text, start = -50, end, color = INK, size = 52, glow = 0, bg = 'rgba(255,255,255,0.94)' }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const w = Math.max(size * 1.0, text.length * size * 0.52 + 30);
  const sc = 1 + glow * 0.18;
  return (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]}) scale(${sc})`}>
      <rect x={-w / 2} y={-size * 0.68} width={w} height={size * 1.36} rx={size * 0.4} fill={bg} stroke={glow > 0 ? AMB : 'none'} strokeWidth={glow > 0 ? 6 : 0} />
      <text x={0} y={0} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

/** Arc at vertex v between the directions to p and q, radius r (any coordinate space). */
const arcPath = (v: Pt, p: Pt, q: Pt, r: number) => {
  const a1 = Math.atan2(p[1] - v[1], p[0] - v[0]);
  let a2 = Math.atan2(q[1] - v[1], q[0] - v[0]);
  while (a2 - a1 > Math.PI) a2 -= 2 * Math.PI;
  while (a2 - a1 < -Math.PI) a2 += 2 * Math.PI;
  const pts = Array.from({ length: 21 }, (_, i) => {
    const a = a1 + ((a2 - a1) * i) / 20;
    return `${v[0] + r * Math.cos(a)} ${v[1] + r * Math.sin(a)}`;
  });
  return `M ${pts.join(' L ')}`;
};
const Arc: React.FC<{ v: Pt; p: Pt; q: Pt; r: number; color: string; n?: 1 | 2; start?: number; end?: number; w?: number }> = ({ v, p, q, r, color, n = 1, start = -50, end, w = 7 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o <= 0) return null;
  return (
    <g opacity={o} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round">
      <path d={arcPath(v, p, q, r)} />
      {n === 2 && <path d={arcPath(v, p, q, r + 14)} />}
    </g>
  );
};

const Arrow: React.FC<{ a: Pt; b: Pt; color: string; start: number; end?: number; w?: number; both?: boolean }> = ({ a, b, color, start, end, w = 8, both }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 16);
  const vo = end === undefined ? 1 : 1 - F(f, end, 8);
  if (p <= 0 || vo <= 0) return null;
  const q = lerp(a, b, p);
  const head = (t: Pt, from: Pt) => {
    const ang = Math.atan2(t[1] - from[1], t[0] - from[0]);
    const h = 26;
    return <polygon points={[t, [t[0] - h * Math.cos(ang - 0.45), t[1] - h * Math.sin(ang - 0.45)], [t[0] - h * Math.cos(ang + 0.45), t[1] - h * Math.sin(ang + 0.45)]].map((x) => x.join(',')).join(' ')} fill={color} />;
  };
  return (
    <g opacity={vo}>
      <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      {head(q, a)}
      {both && head(a, q)}
    </g>
  );
};

// ---------------------------------------------------------------- the main figure, in parts
const Tri: React.FC<{ op?: number; glowTri?: number; glowCD?: number; glowRC?: number; glowRD?: number; rd?: number; lw?: number }> = ({ op = 1, glowTri = 0, glowCD = 0, glowRC = 0, glowRD = 0, rd = -50, lw = 7 }) => {
  const tri = [A, B, Cc].map((p) => p.join(',')).join(' ');
  return (
    <g opacity={op}>
      {glowTri > 0 && <polygon points={tri} fill="none" stroke={AMB} strokeWidth={lw + 16} strokeLinejoin="round" opacity={glowTri * 0.55} />}
      <polygon points={tri} fill="none" stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
      {glowCD > 0 && <line x1={Cc[0]} y1={Cc[1]} x2={Dd[0]} y2={Dd[1]} stroke={AMB} strokeWidth={lw + 16} strokeLinecap="round" opacity={glowCD * 0.55} />}
      <line x1={Cc[0]} y1={Cc[1]} x2={Dd[0]} y2={Dd[1]} stroke={INK} strokeWidth={lw - 1} strokeLinecap="round" />
      <RA p={Cc} d1={[-0.6, 0.8]} d2={[0.8, 0.6]} glow={glowRC} />
      <RA p={Dd} d1={[-1, 0]} d2={[0, -1]} start={rd} glow={glowRD} />
      <RA p={Dd} d1={[1, 0]} d2={[0, -1]} start={rd} glow={glowRD} />
    </g>
  );
};
const Verts: React.FC<{ op?: number; start?: number }> = ({ op = 1, start = -50 }) => (
  <g opacity={op}>
    <Lb p={[70, 748]} text="A" start={start} />
    <Lb p={[992, 748]} text="B" start={start} />
    <Lb p={[410, 244]} text="C" start={start} />
    <Lb p={[410, 752]} text="D" start={start} />
  </g>
);
/** The two small circles, their radius lines and the "6" / "8" labels. */
const Small: React.FC<{ g1?: number; g2?: number; start?: number; labels?: boolean; fa?: number; tick?: number }> = ({ g1 = 0, g2 = 0, start = -50, labels = true, fa = 0.14, tick = 0 }) => (
  <>
    <Circ c={I1} r={R1} color={GRN} fa={fa} glow={g1} start={start} />
    <Circ c={I2} r={R2} color={VIO} fa={fa} glow={g2} start={start} />
    {labels && (
      <>
        <Seg a={I1} b={[I1[0], 700]} color={GRN_D} w={6} dash="9 7" start={start} />
        <Seg a={I2} b={[I2[0], 700]} color={VIO} w={6} dash="9 7" start={start} />
        <Lb p={[262, 662]} text="6" color={GRN_D} start={start} glow={tick} />
        <Lb p={[612, 650]} text="8" color={VIO} start={start} glow={tick} />
      </>
    )}
  </>
);
/** The big dashed circle with its "?" (or the answer once `ten` has passed). */
const Big: React.FC<{ start?: number; glow?: number; ten?: number; label?: boolean; w?: number; touch?: number }> = ({ start = -50, glow = 0, ten, label = true, w = 7, touch }) => {
  const f = useCurrentFrame();
  const isTen = ten !== undefined && f >= ten;
  const lp = lerp(I3, ptB, 0.8);
  return (
    <>
      <Circ c={I3} r={R3} color={INK} w={w} dash="16 11" glow={glow} start={start} />
      {label && <Seg a={I3} b={ptB} color={isTen ? OK : RED} w={5} dash="9 7" start={start} />}
      {label && <Lb p={lp} text={isTen ? '10' : '?'} size={isTen ? 60 : 66} color={isTen ? OK : RED} start={start} glow={glow} />}
      {touch !== undefined && [ptA, ptB, ptD].map((p, i) => <Dot key={i} p={p} start={touch + i * 7} color={AMB} r={11} />)}
    </>
  );
};

// ---------------------------------------------------------------- right-panel pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; box?: boolean; edge?: string; children: React.ReactNode }> = ({ x, y, start, end, size = 50, color = C.ink, weight = 800, w = 880, box, edge, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 24, padding: '16px 30px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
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

const Head: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end, color = RED, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 12, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, background: color, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>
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
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>
      {children}
    </span>
  );
};
const QCard: React.FC<{ start?: number; marks?: number[] }> = ({ start = 0, marks = [] }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  const M = (i: number, children: React.ReactNode) => <Mark on={marks[i] ?? 1e9}>{children}</Mark>;
  const T = (s: string) => <Tex tex={s} size={42} />;
  return (
    <div style={{ position: 'absolute', left: 1000, top: 100, width: 880, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '26px 36px', fontSize: 42, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      {M(0, <>In right triangle {T('ABC')}, {T('\\angle C = 90^\\circ')} and {T('\\overline{CD}')} is the altitude to {T('\\overline{AB}')}.</>)}{' '}
      {M(1, <>The circles inscribed in {T('\\triangle ACD')} and {T('\\triangle BCD')} have radii {T('6')} and {T('8')}.</>)}{' '}
      {M(2, <>What is the radius of the circle inscribed in {T('\\triangle ABC')}?</>)}
    </div>
  );
};

const CHOICES = ['7', '10', '12', '14', '20'];
const Chs: React.FC<{ x: number; y: number; start?: number; hi?: number[]; win?: number }> = ({ x, y, start = 0, hi = [], win }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12, whiteSpace: 'nowrap', opacity: o }}>
      {CHOICES.map((c, i) => {
        const h = F(f, hi[i] ?? 1e9, 10);
        const k = i === 1 && win !== undefined ? pop(f, win) : 0;
        return (
          <div key={i} style={{ background: k > 0 ? OK : h > 0 ? C.primarySoft : '#fff', color: k > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${h > 0 || k > 0 ? GRN : 'transparent'}`, display: 'flex', alignItems: 'center', transform: `scale(${1 + 0.06 * h * (1 - F(f, (hi[i] ?? 1e9) + 12, 14)) + 0.08 * k})` }}>
            <span style={{ color: k > 0 ? '#fff' : C.muted, fontSize: 36, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {k > 0 && <span style={{ marginLeft: 8 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------- lined-up copies (hypotenuse at the bottom, short leg on the left, right angle on top)
type Cp = { key: 'acd' | 'bcd' | 'abc'; src: [Pt, Pt, Pt]; tgt: [Pt, Pt, Pt]; color: string; circ: [Pt, number]; tcirc: [Pt, number] };
const CP: Cp[] = [
  { key: 'acd', src: [A, Cc, Dd], tgt: [[180, 620], [480, 620], [288, 476]], color: GRN, circ: [I1, R1], tcirc: [[300, 560], 60] },
  { key: 'bcd', src: [Cc, B, Dd], tgt: [[620, 620], [1020, 620], [764, 428]], color: VIO, circ: [I2, R2], tcirc: [[780, 540], 80] },
  { key: 'abc', src: [A, B, Cc], tgt: [[1160, 620], [1660, 620], [1340, 380]], color: INK, circ: [I3, R3], tcirc: [[1360, 520], 100] },
];
const xform = (c: Cp) => {
  const [sl, sr, st] = c.src;
  const [tl, tr, tt] = c.tgt;
  const cross = (a: Pt, b: Pt, d: Pt) => (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);
  const refl = cross(sl, sr, st) * cross(tl, tr, tt) < 0;
  const s = Math.hypot(tr[0] - tl[0], tr[1] - tl[1]) / Math.hypot(sr[0] - sl[0], sr[1] - sl[1]);
  const u: Pt = [st[0] - sl[0], st[1] - sl[1]];
  const fu: Pt = refl ? [-u[0], u[1]] : u;
  const w: Pt = [tt[0] - tl[0], tt[1] - tl[1]];
  const th = Math.atan2(w[1], w[0]) - Math.atan2(fu[1], fu[0]);
  const cs: Pt = [(sl[0] + sr[0] + st[0]) / 3, (sl[1] + sr[1] + st[1]) / 3];
  const v: Pt = [(cs[0] - sl[0]) * (refl ? -1 : 1), cs[1] - sl[1]];
  const ct: Pt = [tl[0] + s * (Math.cos(th) * v[0] - Math.sin(th) * v[1]), tl[1] + s * (Math.sin(th) * v[0] + Math.cos(th) * v[1])];
  return { refl, s, th, cs, ct };
};

/** One lined-up copy: lifted from the main figure at `lift`, flipped (if it is a mirror image) and turned into place. */
const Copy: React.FC<{ c: Cp; lift: number; glow?: number; arcs?: boolean; o?: number }> = ({ c, lift, glow = 0, arcs = true, o: oo = 1 }) => {
  const f = useCurrentFrame();
  const vo = F(f, lift - 4, 6) * oo;
  if (vo <= 0) return null;
  const x = xform(c);
  const p1 = F(f, lift, 14);
  const p2 = F(f, lift + 14, 28);
  const fp = x.refl ? 1 - 2 * p1 : 1;
  const ct: Pt = lerp(x.cs, x.ct, p2);
  const sp = 1 + (x.s - 1) * p2;
  const tr = `translate(${ct[0]} ${ct[1]}) rotate(${(x.th * 180 * p2) / Math.PI}) scale(${sp}) scale(${fp} 1) translate(${-x.cs[0]} ${-x.cs[1]})`;
  const [sl, sr, st] = c.src;
  const pts = [sl, sr, st].map((p) => p.join(',')).join(' ');
  const big = c.key === 'abc';
  const arcsEl = () => {
    if (!arcs) return null;
    // angle at A (single) and B (double) belong to the whole; the pieces borrow them
    if (c.key === 'acd') return (<><Arc v={A} p={Cc} q={Dd} r={110} color={RED} n={1} w={11} /><Arc v={Cc} p={A} q={Dd} r={100} color={AMB} n={2} w={11} /></>);
    if (c.key === 'bcd') return (<><Arc v={B} p={Cc} q={Dd} r={110} color={AMB} n={2} w={11} /><Arc v={Cc} p={B} q={Dd} r={100} color={RED} n={1} w={11} /></>);
    return (<><Arc v={A} p={B} q={Cc} r={110} color={RED} n={1} w={11} /><Arc v={B} p={A} q={Cc} r={110} color={AMB} n={2} w={11} /></>);
  };
  return (
    <g opacity={vo}>
      <g transform={tr}>
        {glow > 0 && <polygon points={pts} fill="none" stroke={AMB} strokeWidth={34} strokeLinejoin="round" opacity={glow * 0.6} />}
        <polygon points={pts} fill={big ? '#fff' : c.color} fillOpacity={big ? 0.0 : 0.16} stroke={INK} strokeWidth={13} strokeLinejoin="round" />
        <circle cx={c.circ[0][0]} cy={c.circ[0][1]} r={c.circ[1]} fill={big ? 'none' : c.color} fillOpacity={0.16} stroke={big ? INK : c.color} strokeWidth={13} strokeDasharray={big ? '26 18' : undefined} />
        {arcsEl()}
        {c.key === 'abc' ? <RA p={Cc} d1={[-0.6, 0.8]} d2={[0.8, 0.6]} s={46} w={9} /> : <RA p={Dd} d1={c.key === 'acd' ? [-1, 0] : [1, 0]} d2={[0, -1]} s={46} w={9} />}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const card = F(f, L(0, 0.55), 10);
  const strike = F(f, L(0, 0.85), 10);
  return (
    <>
      <Stage>
        <Tri />
        <Verts />
        <Small />
        <Big glow={pulse(f, L(1, 0.35), 40)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1040, top: 330, whiteSpace: 'nowrap', opacity: card, transform: `scale(${0.8 + 0.2 * card})`, background: '#fff', borderRadius: 24, padding: '12px 36px', border: `6px solid ${RED}`, boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }}>
        <Tex tex={'\\text{?} = 6 + 8 = 14'} size={72} color={RED} />
        <div style={{ position: 'absolute', left: 14, top: '50%', height: 9, width: `${strike * 100 - 3}%`, background: RED, borderRadius: 5, transform: 'rotate(-3deg)' }} />
      </div>
      <Tx x={1040} y={520} start={L(0, 0.88)} size={84} color={RED} weight={900} w={500}>Nope!</Tx>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Tri glowTri={pulse(f, L(1, 0.3), 40)} glowRC={pulse(f, L(1, 0.5), 36)} glowCD={pulse(f, L(1, 0.75), 40)} glowRD={pulse(f, L(1, 0.85), 36)} />
        <Verts />
        <Small g1={pulse(f, L(2, 0.2), 36)} g2={pulse(f, L(2, 0.55), 36)} />
        <Big glow={pulse(f, L(3, 0.4), 40)} />
      </Stage>
      <QCard marks={[L(1, 0.15), L(2, 0.15), L(3, 0.1)]} />
      <Chs x={1000} y={520} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const out = pulse(f, L(0, 0.45), 70) * 9;
  const T1: Pt[] = [A, Cc, Dd];
  const T2: Pt[] = [B, Cc, Dd];
  return (
    <>
      <Stage>
        <g transform={`translate(${-out} 0)`}><Poly pts={T1} color={GRN} a={0.22} start={L(0, 0.4)} /></g>
        <g transform={`translate(${out} 0)`}><Poly pts={T2} color={VIO} a={0.2} start={L(0, 0.45)} /></g>
        <Tri rd={L(0, 0.3)} glowRD={pulse(f, L(0, 0.3), 36)} />
        <Verts />
        <Small g1={pulse(f, L(1, 0.1), 36)} g2={pulse(f, L(1, 0.25), 36)} tick={pulse(f, L(1, 0.1), 30)} />
        <Big glow={pulse(f, L(1, 0.45), 50)} touch={L(1, 0.6)} />
      </Stage>
      <QCard start={-30} marks={[-30, -30, L(1, 0.5)]} />
      <Chs x={1000} y={520} start={-30} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Tri />
      <Verts />
      <Small />
      <Big />
    </Stage>
    <Tx x={1000} y={115} start={-30} size={44} w={860} weight={700}>The circles in the two pieces have radii <span style={{ color: GRN_D }}>6</span> and <span style={{ color: VIO }}>8</span>. How big is the dashed circle?</Tx>
    <Chs x={1070} y={735} start={-30} />
    <Countdown scene={scene} seconds={5} x={1430} y={465} tick={TICK} />
  </>
);

// ---- solution 1
const Angles: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const T1: Pt[] = [A, Cc, Dd];
  const T2: Pt[] = [B, Cc, Dd];
  const T3: Pt[] = [A, B, Cc];
  const lift = L(4, 0.25);
  const mainOp = 1 - F(f, lift + 24, 24);
  const fl = (s: number) => pulse(f, s, 24);
  return (
    <>
      <Stage>
        <g opacity={mainOp}>
          <Poly pts={T1} color={GRN} a={0.1} start={L(0, 0.2)} />
          <Poly pts={T2} color={VIO} a={0.1} start={L(2, 0.1)} />
          <Tri rd={L(1, 0.2)} />
          <Verts />
          <Arc v={A} p={B} q={Cc} r={80} color={RED} start={L(0, 0.15)} w={9} />
          <Arc v={Cc} p={A} q={Dd} r={70} color={AMB} n={2} start={L(1, 0.55)} w={9} />
          <Arc v={B} p={A} q={Cc} r={96} color={AMB} n={2} start={L(1, 0.8)} w={9} />
          <Arc v={Cc} p={B} q={Dd} r={70} color={RED} start={L(2, 0.7)} w={9} />
          <Flash pts={T1} v={fl(L(0, 0.3))} />
          <Flash pts={T3} v={fl(L(0, 0.55))} />
          <Flash pts={T2} v={fl(L(2, 0.25))} />
          <Flash pts={T3} v={fl(L(2, 0.45))} />
        </g>
        {CP.map((c, i) => <Copy key={c.key} c={c} lift={lift + i * 12} />)}
      </Stage>
      <Tx x={1000} y={200} start={L(3, 0.35)} end={L(4, 0.1)} size={64} box edge={GRN} w={800}>same angles → <span style={{ color: GRN_D }}>similar</span></Tx>
    </>
  );
};

/** small demo: a triangle and its circle, made twice as big */
const Demo: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 12, 10);
  if (o <= 0) return null;
  const a = 150;
  const b = 100;
  const h = Math.hypot(a, b);
  const r = (a + b - h) / 2;
  const grow = F(f, start + 40, 30);
  const k = 1 + grow;
  const big = (ox: number, oy: number, s: number, lab: string, col: string) => (
    <>
    <text x={ox + r * s} y={oy + 62} fill={col} stroke="#fff" strokeWidth={10} paintOrder="stroke" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central">{'radius ' + lab}</text>
    <g transform={`translate(${ox} ${oy}) scale(${s})`}>
      <polygon points={`0,0 ${a},0 0,${-b}`} fill={col} fillOpacity={0.1} stroke={INK} strokeWidth={7 / s} strokeLinejoin="round" />
      <circle cx={r} cy={-r} r={r} fill={col} fillOpacity={0.16} stroke={col} strokeWidth={7 / s} />
      <line x1={r} y1={-r} x2={r} y2={0} stroke={col} strokeWidth={5 / s} strokeDasharray={`${8 / s} ${6 / s}`} />
    </g>
    </>
  );
  return (
    <g opacity={o}>
      {big(260, 560, 1.3, '1', GRN_D)}
      {opacityGrow(f, start)}
      <g opacity={grow}>{big(760, 640, 2.6 * (0.5 + 0.5 * k / 2), '2', VIO)}</g>
    </g>
  );
};
const opacityGrow = (f: number, start: number) => {
  const p = F(f, start + 20, 16);
  return p > 0 ? <Arrow a={[470, 500]} b={[700, 500]} color={AMB} start={start + 20} /> : null;
};

const Scale: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = (i: number, t: number) => pulse(f, L(i, t), 40);
  return (
    <>
      <Stage>
        <Demo start={L(0, 0.15)} end={L(1, 0.05)} />
        {CP.map((c, i) => <Copy key={c.key} c={c} lift={-400} o={F(f, L(1, 0.1), 12)} glow={i === 0 ? g(2, 0.45) : i === 1 ? g(3, 0.1) : g(3, 0.55)} />)}
        {/* radii */}
        {CP.map((c, i) => (
          <g key={c.key}>
            <Seg a={c.tcirc[0]} b={[c.tcirc[0][0], 620]} color={i === 0 ? GRN_D : i === 1 ? VIO : INK} w={7} dash="9 7" start={L(1, 0.2) + i * 8} />
            <Lb p={[c.tcirc[0][0] - 34, c.tcirc[0][1] + 38]} text={['6', '8', 'r'][i]} size={46} color={i === 0 ? GRN_D : i === 1 ? VIO : RED} start={L(1, 0.25) + i * 8} />
          </g>
        ))}
        {/* right angle D on top of the left copy, bottom labels */}
        <Lb p={[288, 440]} text="D" size={46} start={L(2, 0.2)} />
        <Lb p={[330, 668]} text="AC" size={50} color={GRN_D} start={L(2, 0.5)} />
        <Lb p={[820, 668]} text="BC" size={50} color={VIO} start={L(3, 0.2)} />
        <Lb p={[1410, 668]} text="AB" size={50} color={INK} start={L(3, 0.6)} />
      </Stage>
      <Tx x={1000} y={150} start={L(0, 0.15)} end={L(1, 0.05)} size={52} box w={860}>size ×2 → radius <span style={{ color: VIO }}>×2</span></Tx>
      <Eq x={400} y={170} start={L(4, 0.15)} tex={'\\textcolor{#0a9e68}{AC} : \\textcolor{#7b61ff}{BC} : AB = \\textcolor{#0a9e68}{6} : \\textcolor{#7b61ff}{8} : r'} size={68} box />
    </>
  );
};

const Pyth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = doneOf(scene, 4);
  const ten = L(4, 0.72);
  return (
    <>
      <Stage>
        <Tri />
        <Verts />
        <Small />
        <Big ten={ten} glow={pulse(f, ten, 40)} />
        <Seg a={A} b={Cc} color={GRN} w={13} start={L(0, 0.15)} />
        <Seg a={B} b={Cc} color={VIO} w={13} start={L(0, 0.3)} />
        <Seg a={A} b={B} color={INK} w={13} start={L(0, 0.5)} />
        <Lb p={[170, 452]} text="leg" size={44} color={GRN_D} start={L(0, 0.2)} />
        <Lb p={[760, 452]} text="leg" size={44} color={VIO} start={L(0, 0.35)} />
        <Lb p={[720, 792]} text="hypotenuse" size={44} color={INK} start={L(0, 0.55)} />
      </Stage>
      <Eq x={1000} y={100} start={L(1, 0.3)} tex={'\\textcolor{#0a9e68}{AC}^2 + \\textcolor{#7b61ff}{BC}^2 = AB^2'} size={58} />
      <Eq x={1000} y={205} start={L(2, 0.3)} tex={'(6k)^2 + (8k)^2 = (rk)^2'} size={58} />
      <Eq x={1000} y={310} start={L(2, 0.65)} tex={'6^2\\cancel{k^2} + 8^2\\cancel{k^2} = r^2\\cancel{k^2}'} size={58} />
      <Eq x={1000} y={420} start={L(3, 0.3)} tex={'6^2 + 8^2 = r^2'} size={62} box edge={GRN} />
      <Eq x={1000} y={540} start={L(4, 0.2)} tex={'36 + 64 = 100'} size={62} />
      <Eq x={1040} y={640} start={ten} tex={'r = 10'} size={72} box edge={OK} color={OK} />
      <Head x={1385} y={650} start={ten} color={OK}>B ✓</Head>
      <Chime at={done} />
    </>
  );
};

// ---- solution 2
const Tiles: React.FC<{ start: number; end: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 12, 10);
  if (o <= 0) return null;
  const a: Pt = [1060, 700];
  const b: Pt = [1480, 700];
  const c: Pt = [1060, 400];
  const mab = mid(a, b);
  const mac = mid(a, c);
  const mbc = mid(b, c);
  const q = F(f, start + 30, 20);
  const t = (p: Pt[], col: string, fa: number) => <polygon points={p.map((x) => x.join(',')).join(' ')} fill={col} fillOpacity={fa} />;
  return (
    <g opacity={o}>
      {t([a, mab, mac], GRN, 0.22 * q)}
      {t([mab, b, mbc], VIO, 0.22 * q)}
      {t([mac, mbc, c], AMB, 0.25 * q)}
      {t([mab, mbc, mac], RED, 0.2 * q)}
      <polygon points={[a, b, c].map((x) => x.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <g opacity={q}>
        <line x1={mab[0]} y1={mab[1]} x2={mbc[0]} y2={mbc[1]} stroke={INK} strokeWidth={5} />
        <line x1={mab[0]} y1={mab[1]} x2={mac[0]} y2={mac[1]} stroke={INK} strokeWidth={5} />
        <line x1={mac[0]} y1={mac[1]} x2={mbc[0]} y2={mbc[1]} stroke={INK} strokeWidth={5} />
      </g>
      <RA p={a} d1={[1, 0]} d2={[0, -1]} s={28} />
    </g>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = doneOf(scene, 4);
  const ten = L(4, 0.7);
  const T1: Pt[] = [A, Cc, Dd];
  const T2: Pt[] = [B, Cc, Dd];
  return (
    <>
      <Stage>
        <Poly pts={T1} color={GRN} a={0.22} start={L(0, 0.3)} />
        <Poly pts={T2} color={VIO} a={0.2} start={L(0, 0.45)} />
        <Tri />
        <Verts />
        <Small />
        <Big ten={ten} glow={pulse(f, ten, 40)} />
        <Tiles start={L(1, 0.3)} end={L(2, 0.05)} />
      </Stage>
      <Tx x={1000} y={110} start={L(0, 0.5)} size={56} box w={860}><span style={{ color: GRN_D }}>left</span> + <span style={{ color: VIO }}>right</span> = whole</Tx>
      <Tx x={1000} y={230} start={L(1, 0.3)} end={L(2, 0.05)} size={46} w={870}>2 × wide and 2 × tall → <span style={{ color: RED }}>4 times</span> the area</Tx>
      <Tx x={1000} y={235} start={L(2, 0.2)} size={52} box w={860}>area grows like <span style={{ color: RED }}>radius × radius</span></Tx>
      <Tx x={1000} y={340} start={L(3, 0.25)} size={52} box edge={GRN} w={600}><span style={{ color: GRN_D }}>36</span> shares = 6 × 6</Tx>
      <Tx x={1000} y={450} start={L(3, 0.7)} size={52} box edge={VIO} w={600}><span style={{ color: VIO }}>64</span> shares = 8 × 8</Tx>
      <Eq x={1040} y={600} start={L(4, 0.3)} tex={'36 + 64 = 100 = 10 \\times 10'} size={58} box edge={OK} />
      <Chime at={done} />
    </>
  );
};

// ---- solution 3
const Shape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const T1: Pt[] = [A, Cc, Dd];
  const T2: Pt[] = [B, Cc, Dd];
  const early = vis(f, -10, L(2, 0.0), 6, 10); // main figure + panel until the big triangle
  const U = 130;
  const O: Pt = [640, 760];
  const Q = (x: number, y: number): Pt => [O[0] + U * x, O[1] - U * y];
  const showBig = F(f, L(2, 0.05), 12);
  const hyp = Q(3, 0);
  const top = Q(0, 4);
  const tp: Pt = Q(1.8, 1.6);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: early }}>
        <Stage>
          <Poly pts={T1} color={GRN} a={0.18} />
          <Poly pts={T2} color={VIO} a={0.16} />
          <Tri />
          <Verts />
          <Seg a={A} b={Cc} color={GRN} w={12} start={L(0, 0.1)} end={L(1, 0.7)} />
          <Seg a={B} b={Cc} color={VIO} w={12} start={L(0, 0.2)} end={L(1, 0.7)} />
          <Small labels={false} />
        </Stage>
        <Eq x={1000} y={120} start={L(0, 0.2)} tex={'\\textcolor{#0a9e68}{AC} : \\textcolor{#7b61ff}{BC} = 6 : 8 = 3 : 4'} size={58} box />
        <Eq x={1000} y={260} start={L(0, 0.6)} tex={'\\text{legs in the ratio } 3 : 4'} size={52} />
      </div>
      {/* three small copies tagged 3-4-5 */}
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {[0, 1, 2].map((i) => {
          const ox = 1050 + i * 280;
          const col = [GRN, VIO, INK][i];
          const s = L(1, 0.15 + i * 0.22);
          const o = vis(f, s, L(2, 0.0), 12, 10);
          if (o <= 0) return null;
          return (
            <g key={i} opacity={o}>
              <polygon points={`${ox},700 ${ox + 150},700 ${ox},500`} fill={col} fillOpacity={0.15} stroke={col} strokeWidth={8} strokeLinejoin="round" />
              <RA p={[ox, 700]} d1={[1, 0]} d2={[0, -1]} s={24} />
              <Lb p={[ox + 100, 770]} text="3-4-5" size={44} color={col} start={s} />
            </g>
          );
        })}
      </svg>
      <div style={{ opacity: showBig }}>
        <Stage>
          <g opacity={vis(f, L(2, 0.05), undefined, 12)}>
            <polygon points={[O, hyp, top].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
            <RA p={O} d1={[1, 0]} d2={[0, -1]} s={30} />
          </g>
          <Circ c={Q(1, 1)} r={U} color={GRN} fa={0.16} start={L(2, 0.5)} />
          <Poly pts={[O, Q(1, 0), Q(1, 1), Q(0, 1)]} color={AMB} a={0.5} start={L(3, 0.25)} />
          <Lb p={Q(1.45, 1.45)} text="1?" size={60} color={RED} start={L(2, 0.65)} end={L(4, 0.5)} />
          <Lb p={Q(1.45, 1.45)} text="1" size={60} color={OK} start={L(4, 0.5)} />
          <Lb p={Q(1.5, -0.38)} text="3" size={50} start={L(2, 0.3)} end={L(3, 0.45)} />
          <Lb p={Q(-0.5, 2)} text="4" size={50} start={L(2, 0.3)} end={L(3, 0.45)} />
          <Lb p={Q(2, 2.4)} text="5" size={50} start={L(2, 0.3)} end={L(4, 0.5)} />
          <Lb p={Q(0.5, -0.38)} text="1" size={50} color={AMB} start={L(3, 0.5)} />
          <Lb p={Q(2, -0.38)} text="2" size={50} start={L(3, 0.65)} end={L(4, 0.1)} />
          <Lb p={Q(-0.5, 0.5)} text="1" size={50} color={AMB} start={L(3, 0.75)} />
          <Lb p={Q(-0.5, 2.5)} text="3" size={50} start={L(3, 0.85)} end={L(4, 0.1)} />
          <Dot p={Q(1, 0)} start={L(3, 0.4)} color={AMB} />
          <Dot p={Q(0, 1)} start={L(3, 0.4)} color={AMB} />
          <Dot p={tp} start={L(4, 0.05)} color={AMB} />
          {/* equal tangent lengths */}
          <Seg a={Q(1, 0)} b={Q(3, 0)} color={RED} w={10} start={L(4, 0.15)} />
          <Seg a={tp} b={hyp} color={RED} w={10} start={L(4, 0.2)} />
          <Seg a={Q(0, 1)} b={top} color={VIO} w={10} start={L(4, 0.3)} />
          <Seg a={tp} b={top} color={VIO} w={10} start={L(4, 0.35)} />
          <Lb p={Q(2, -0.38)} text="2" size={50} color={RED} start={L(4, 0.15)} />
          <Lb p={Q(2.5, 0.85)} text="2" size={50} color={RED} start={L(4, 0.25)} />
          <Lb p={Q(-0.5, 2.5)} text="3" size={50} color={VIO} start={L(4, 0.3)} />
          <Lb p={Q(0.7, 3.0)} text="3" size={50} color={VIO} start={L(4, 0.4)} />
        </Stage>
      </div>
      <Tx x={1150} y={160} start={L(2, 0.3)} end={L(3, 0.0)} size={50} box w={640}>A 3-4-5 triangle: is its circle's radius <span style={{ color: RED }}>1</span>?</Tx>
      <Tx x={1150} y={160} start={L(3, 0.3)} end={L(4, 0.0)} size={50} box w={640}>a <span style={{ color: AMB }}>1 × 1</span> square at the right angle</Tx>
      <Eq x={1150} y={300} start={L(4, 0.5)} tex={'2 + 3 = 5 \\;\\checkmark'} size={72} box edge={OK} color={OK} />
    </>
  );
};

const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const snap = F(f, L(2, 0.25), 20);
  const off = 36 * (1 - snap);
  const T1: Pt[] = [A, Cc, Dd];
  const T2: Pt[] = [B, Cc, Dd];
  const ten = L(3, 0.75);
  const sh = (dx: number, p: Pt): Pt => [p[0] + dx, p[1]];
  return (
    <>
      <Stage>
        <g transform={`translate(${-off} 0)`}>
          <Poly pts={T1} color={GRN} a={0.16} stroke={INK} sw={7} />
          <Circ c={I1} r={R1} color={GRN} fa={0.12} />
          <RA p={Dd} d1={[-1, 0]} d2={[0, -1]} />
        </g>
        <g transform={`translate(${off} 0)`}>
          <Poly pts={T2} color={VIO} a={0.14} stroke={INK} sw={7} />
          <Circ c={I2} r={R2} color={VIO} fa={0.12} />
          <RA p={Dd} d1={[1, 0]} d2={[0, -1]} />
        </g>
        <Big start={ten} ten={ten} label={false} />
        <Lb p={[410, 752]} text="D" size={44} />
        <Lb p={[A[0] - off - 34, 744]} text="A" size={44} />
        <Lb p={[B[0] + off + 36, 744]} text="B" size={44} />
        <Lb p={[Cc[0], 244]} text="C" size={44} />
        {/* ACD */}
        <Lb p={sh(-off, [257, 744])} text="18" size={48} color={GRN_D} start={L(0, 0.3)} />
        <Lb p={sh(-off, [352, 440])} text="24" size={48} color={GRN_D} start={L(0, 0.55)} end={L(2, 0.3)} />
        <Lb p={sh(-off, [200, 470])} text="30" size={48} color={GRN_D} start={L(0, 0.8)} />
        {/* BCD */}
        <Lb p={sh(off, [682, 744])} text="32" size={48} color={VIO} start={L(1, 0.55)} />
        <Lb p={sh(off, [470, 388])} text="24" size={48} color={VIO} start={L(1, 0.3)} end={L(2, 0.3)} />
        <Lb p={sh(off, [748, 456])} text="40" size={48} color={VIO} start={L(1, 0.8)} />
        <Lb p={[410, 440]} text="24" size={50} color={OK} start={L(2, 0.35)} />
        <Lb p={[529, 800]} text="50" size={48} start={L(3, 0.35)} />
        <Lb p={[444, 530]} text="10" size={64} color={OK} start={ten} />
      </Stage>
      <Tx x={1000} y={150} start={L(0, 0.15)} size={54} box edge={GRN} w={640}><span style={{ color: GRN_D }}>6</span> × (3, 4, 5)</Tx>
      <Tx x={1000} y={290} start={L(1, 0.15)} size={54} box edge={VIO} w={640}><span style={{ color: VIO }}>8</span> × (3, 4, 5)</Tx>
      <Eq x={1000} y={450} start={L(3, 0.25)} tex={'18 + 32 = 50 = 10 \\times 5'} size={60} box edge={OK} />
      <Tx x={1040} y={590} start={L(4, 0.1)} size={48} box edge={AMB} w={780}><b>speed</b> → square the radii</Tx>
      <Tx x={1040} y={700} start={L(4, 0.55)} size={48} box edge={AMB} w={780}><b>check</b> → build it</Tx>
    </>
  );
};

// ---- traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const T2: Pt[] = [B, Cc, Dd];
  // the clipped red circle (choice C): center (0, 12), radius 12
  const cC = P(0, 12);
  const cR = 12 * 17;
  const un = F(f, L(2, 0.25), 24) * (1 - F(f, L(3, 0.0), 10));
  const line: Pt = [80, 818];
  const lenA = 510;
  const lenB = 680;
  const q1 = F(f, L(2, 0.2), 14);
  const q2 = F(f, L(2, 0.3), 14);
  return (
    <>
      <Stage>
        <defs>
          <mask id="outside-tri">
            <rect x={0} y={0} width={1920} height={1080} fill="#fff" />
            <polygon points={[A, B, Cc].map((p) => p.join(',')).join(' ')} fill="#000" />
          </mask>
        </defs>
        <Tri />
        <Verts />
        <Small />
        {/* C: red circle poking out through the legs */}
        <Circ c={cC} r={cR} color={RED} w={8} start={L(4, 0.25)} end={L(5, 0.0)} fa={0.1} />
        <g mask="url(#outside-tri)" opacity={vis(f, L(4, 0.55), L(5, 0.0))}>
          <circle cx={cC[0]} cy={cC[1]} r={cR} fill={RED} fillOpacity={0.5} />
        </g>
        {/* A: the right piece inside the whole */}
        <Poly pts={T2} color={VIO} a={0.35 * pulse(f, L(3, 0.5), 60) * 2} />
        <Circ c={I2} r={R2} color={VIO} w={10} glow={pulse(f, L(3, 0.55), 50)} />
        <Big ten={-100} />
        {/* D: AC and BC laid end to end */}
        <g opacity={un}>
          <line x1={line[0]} y1={line[1]} x2={line[0] + lenA + lenB} y2={line[1]} stroke="#bbb" strokeWidth={22} strokeLinecap="round" opacity={0.5} />
          <line x1={line[0]} y1={line[1]} x2={line[0] + lenA * q1} y2={line[1]} stroke={GRN} strokeWidth={14} strokeLinecap="round" />
          <line x1={line[0] + lenA} y1={line[1]} x2={line[0] + lenA + lenB * q2} y2={line[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" />
          <Lb p={[line[0] + lenA / 2, line[1] - 40]} text="AC" size={46} color={GRN_D} />
          <Lb p={[line[0] + lenA + lenB / 2, line[1] - 40]} text="BC" size={46} color={VIO} />
        </g>
        <Seg a={A} b={Cc} color={GRN} w={12} start={L(2, 0.2)} end={L(3, 0.0)} />
        <Seg a={B} b={Cc} color={VIO} w={12} start={L(2, 0.2)} end={L(3, 0.0)} />
        <RA p={Cc} d1={[-0.6, 0.8]} d2={[0.8, 0.6]} glow={pulse(f, L(2, 0.6), 30)} />
        {/* E: the diameter */}
        <Arrow a={P(-8, 10)} b={P(12, 10)} color={RED} start={L(5, 0.3)} both />
      </Stage>
      <Tx x={1000} y={110} start={L(0, 0.2)} size={54} box edge={GRN} w={700}>whole = <b>100</b> shares</Tx>
      {/* D */}
      <Head x={1000} y={270} start={L(1, 0.0)} end={L(3, 0.0)}>D · 14</Head>
      <Eq x={1000} y={380} start={L(1, 0.35)} end={L(3, 0.0)} tex={'6 + 8 = 14'} size={62} />
      <Eq x={1000} y={490} start={L(1, 0.7)} end={L(3, 0.0)} tex={'14^2 = 196 > 100\\;\\times'} size={62} color={RED} />
      {/* A */}
      <Head x={1000} y={270} start={L(3, 0.0)} end={L(4, 0.0)}>A · 7</Head>
      <Eq x={1000} y={380} start={L(3, 0.25)} end={L(4, 0.0)} tex={'(6 + 8) \\div 2 = 7'} size={62} />
      <Eq x={1000} y={490} start={L(3, 0.65)} end={L(4, 0.0)} tex={'7 < 8\\;\\times'} size={62} color={RED} />
      {/* C */}
      <Head x={1000} y={270} start={L(4, 0.0)} end={L(5, 0.0)}>C · 12</Head>
      <Eq x={1000} y={380} start={L(4, 0.25)} end={L(5, 0.0)} tex={'24 \\div 2 = 12'} size={62} />
      <Tx x={1000} y={490} start={L(4, 0.6)} end={L(5, 0.0)} size={46} box w={800}>it pokes out of the legs <span style={{ color: RED }}>×</span></Tx>
      {/* E */}
      <Head x={1000} y={270} start={L(5, 0.0)}>E · 20</Head>
      <Eq x={1000} y={380} start={L(5, 0.25)} tex={'2 \\times 10 = 20'} size={62} />
      <Tx x={1000} y={490} start={L(5, 0.55)} size={46} box w={800}>that is the <b>diameter</b> ×</Tx>
    </>
  );
};

// ---- variant
const VP = (x: number, y: number): Pt => [300 + 8.5 * x, 780 - 8.5 * y];
const VA = VP(-64 / 3, 0);
const VB = VP(75, 0);
const VC = VP(0, 40);
const VD = VP(0, 0);
const VW = VP(7, 17);
const VL = VP(-8, 8);
const VR = VP(15, 15);
const VFig: React.FC<{ g17?: number; g8?: number; gq?: number; r15?: number; qOnly?: boolean }> = ({ g17 = 0, g8 = 0, gq = 0, r15 }) => {
  const f = useCurrentFrame();
  const shown = r15 !== undefined && f >= r15;
  return (
    <>
      <polygon points={[VA, VB, VC].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <line x1={VC[0]} y1={VC[1]} x2={VD[0]} y2={VD[1]} stroke={INK} strokeWidth={6} />
      <RA p={VC} d1={[-0.4706, 0.8824]} d2={[0.8824, 0.4706]} s={26} />
      <RA p={VD} d1={[-1, 0]} d2={[0, -1]} s={24} />
      <RA p={VD} d1={[1, 0]} d2={[0, -1]} s={24} />
      <Circ c={VL} r={68} color={GRN} fa={0.14} glow={g8} />
      <Circ c={VR} r={127.5} color={shown ? OK : VIO} fa={0.14} glow={gq} />
      <Circ c={VW} r={144.5} color={INK} w={7} dash="16 11" glow={g17} />
      <Seg a={VW} b={VP(-8, 25)} color={INK} w={5} dash="9 7" />
      <Seg a={VL} b={[VL[0], 780]} color={GRN_D} w={5} dash="9 7" />
      <Seg a={VR} b={[VR[0], 780]} color={shown ? OK : VIO} w={5} dash="9 7" />
      <Lb p={VP(-0.5, 21)} text="17" size={50} glow={g17} />
      <Lb p={[270, 752]} text="8" size={46} color={GRN_D} glow={g8} />
      <Lb p={[480, 744]} text={shown ? '15' : '?'} size={52} color={shown ? OK : RED} glow={gq} />
      <Lb p={[VA[0] - 36, 816]} text="A" size={44} />
      <Lb p={[VB[0] + 36, 816]} text="B" size={44} />
      <Lb p={[VC[0], VC[1] - 46]} text="C" size={44} />
      <Lb p={[VD[0], 828]} text="D" size={44} />
    </>
  );
};
const VCard: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1000, top: 110, width: 880, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '26px 36px', fontSize: 44, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      An altitude cuts a right triangle into two pieces. The inscribed circles of the whole triangle and one piece have radii <b>17</b> and <b>8</b>. What is the radius in the other piece?
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <VFig g17={pulse(f, L(1, 0.15), 36)} g8={pulse(f, L(1, 0.55), 36)} gq={pulse(f, L(2, 0.3), 40)} />
      </Stage>
      <VCard start={L(0, 0.1)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <VFig />
    </Stage>
    <Tx x={1000} y={115} start={-30} size={44} w={860} weight={700}>Whole circle <b>17</b>, one piece's circle <b>8</b>. Radius of the other piece's circle?</Tx>
    <Countdown scene={scene} seconds={5} x={1430} y={490} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = doneOf(scene, 3);
  const r15 = L(3, 0.55);
  return (
    <>
      <Stage>
        <VFig g17={pulse(f, L(0, 0.3), 36)} g8={pulse(f, L(1, 0.3), 36)} gq={pulse(f, L(1, 0.7), 36)} r15={r15} />
      </Stage>
      <Eq x={1000} y={100} start={L(0, 0.35)} tex={'\\square + \\square = 17^2'} size={64} />
      <Eq x={1000} y={205} start={L(1, 0.3)} tex={'8^2 + r^2 = 17^2'} size={64} />
      <Eq x={1000} y={310} start={L(2, 0.3)} tex={'r^2 = 289 - 64 = 225'} size={64} />
      <Eq x={1000} y={415} start={L(3, 0.2)} tex={'15 \\times 15 = 225'} size={64} />
      <Eq x={1000} y={520} start={r15} tex={'r = 15'} size={72} box edge={OK} color={OK} />
      <Tx x={1040} y={670} start={L(4, 0.1)} size={50} box edge={RED} w={640}>17 − 8 = 9 <span style={{ color: RED }}>✗</span></Tx>
      <Chime at={done} />
    </>
  );
};

// ---- recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const T1: Pt[] = [A, Cc, Dd];
  const T2: Pt[] = [B, Cc, Dd];
  return (
    <>
      <Stage>
        <Poly pts={T1} color={GRN} a={0.25} start={L(0, 0.2)} />
        <Poly pts={T2} color={VIO} a={0.22} start={L(0, 0.55)} />
        <Tri />
        <Verts />
        <Small g1={pulse(f, L(0, 0.2), 36)} g2={pulse(f, L(0, 0.55), 36)} />
        <Big ten={-100} />
      </Stage>
      <Eq x={1000} y={260} start={L(1, 0.25)} tex={'\\textcolor{#0a9e68}{6}^2 + \\textcolor{#7b61ff}{8}^2 = 10^2'} size={66} box edge={GRN} />
      <Tx x={1000} y={430} start={L(1, 0.5)} size={52} box w={860}>small² + small² = <span style={{ color: OK }}>big²</span></Tx>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-angles': Angles,
  'sol1-scale': Scale,
  'sol1-pyth': Pyth,
  sol2: Sol2,
  'sol3-shape': Shape,
  'sol3-build': Build,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the first figure, circles 6 and 8, a "?" on the big dashed one. No 10, no 14, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Just</span>, <span key="b" style={{ color: RED }}>Add?</span>]}>
    <svg viewBox="80 270 920 470" style={{ width: '100%', height: '100%' }}>
      <polygon points={[A, B, Cc].map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <line x1={Cc[0]} y1={Cc[1]} x2={Dd[0]} y2={Dd[1]} stroke={INK} strokeWidth={9} />
      <circle cx={I1[0]} cy={I1[1]} r={R1} fill={GRN} fillOpacity={0.15} stroke={GRN} strokeWidth={13} />
      <circle cx={I2[0]} cy={I2[1]} r={R2} fill={VIO} fillOpacity={0.15} stroke={VIO} strokeWidth={13} />
      <circle cx={I3[0]} cy={I3[1]} r={R3} fill="none" stroke={INK} strokeWidth={13} strokeDasharray="30 20" />
      <Lb p={[256, 640]} text="6" size={112} color={GRN_D} />
      <Lb p={[644, 612]} text="8" size={112} color={VIO} />
      <Lb p={[484, 404]} text="?" size={120} color={RED} />
    </svg>
  </ThumbFrame>
);
