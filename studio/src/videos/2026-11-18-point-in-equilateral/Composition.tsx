import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Confetti, Mark } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-point-in-equilateral';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const G = C.primary; // bottom piece / distance
const V = C.violet; // left
const A = C.amber; // right
const R = C.red;
const INK = C.ink;
const COL = [G, V, A];

// ---------- geometry in "bank" coordinates (y down): T top, L bottom-left, R bottom-right ----------
type Fr = { ox: number; oy: number; S: number };
const FR: Fr = { ox: 120, oy: 150, S: 2.9 };
const TT: Pt = [120, 0];
const LL: Pt = [0, 207.8];
const RR: Pt = [240, 207.8];
const MM: Pt = [120, 207.8];
const UNIT = 207.8 / 6; // bank units per "1"
const bp = (fr: Fr, p: Pt): Pt => [fr.ox + fr.S * p[0], fr.oy + fr.S * p[1]];
const mixp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const proj = (p: Pt, a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + t * dx, a[1] + t * dy];
};
const feetOf = (p: Pt): Pt[] => [proj(p, LL, RR), proj(p, LL, TT), proj(p, RR, TT)]; // bottom, left, right
const distsOf = (p: Pt) => feetOf(p).map((f) => Math.hypot(p[0] - f[0], p[1] - f[1]) / UNIT);

const P0: Pt = [127.0, 147.8]; // off-scale: perpendiculars 60 / 80 / 67.8 (bank px), implied heights 3.5 / 5.2 / 9.2
const P1: Pt = [100, 173.2]; // true scale 1, 2, 3
const QQ: Pt = [20, 173.2]; // on the left side
const PV: Pt = [114.9, 132.8]; // variant, off-scale 2, 3, 4

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const strip = (s: string) => s.replace(/<[^>]*>/g, '        ');
/** Frame (scene-relative) at which `phrase` is spoken in line i (position in the text, speech assumed to fill most of the line). */
const W = (scene: Scene, i: number, phrase: string, after = 0) => {
  const l = scene.lines[i];
  const tx = strip(l.text);
  let k = tx.indexOf(phrase);
  for (let n = 0; n < after && k >= 0; n++) k = tx.indexOf(phrase, k + 1);
  if (k < 0) throw new Error(`phrase not found: ${phrase}`);
  return l.from + Math.round(l.frames * (0.06 + 0.88 * (k / tx.length)));
};

// ---------- SVG primitives ----------
const Ln: React.FC<{ a: Pt; b: Pt; color?: string; width?: number; p?: number; opacity?: number; dash?: string }> = ({ a, b, color = INK, width = 7, p = 1, opacity = 1, dash }) =>
  p <= 0 || opacity <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dash} opacity={opacity} />;

const Poly: React.FC<{ pts: Pt[]; fill: string; opacity?: number; stroke?: string; width?: number }> = ({ pts, fill, opacity = 1, stroke, width = 7 }) =>
  opacity <= 0 ? null : <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} opacity={opacity} stroke={stroke} strokeWidth={stroke ? width : 0} strokeLinejoin="round" />;

const STxt: React.FC<{ x: number; y: number; o?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, o = 1, size = 54, color = INK, children }) =>
  o <= 0 ? null : (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={size} fill={color} stroke={C.bg} strokeWidth={size * 0.22} paintOrder="stroke" opacity={o} strokeLinejoin="round">
      {children}
    </text>
  );

/** HTML label (centred) for maths that SVG text can't draw. */
const Lab: React.FC<{ x: number; y: number; o?: number; children: React.ReactNode }> = ({ x, y, o = 1, children }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: o, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1, textShadow: `0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 6px ${C.bg}, 0 0 10px ${C.bg}` }}>{children}</div>
  );

const arcPath = (c: Pt, r: number, a0: number, a1: number) => {
  const pt = (a: number): Pt => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] - r * Math.sin((a * Math.PI) / 180)];
  const p0 = pt(a0);
  const p1 = pt(a1);
  return `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${a1 > a0 ? 0 : 1} ${p1[0]} ${p1[1]}`;
};
const Arc: React.FC<{ c: Pt; r?: number; a0: number; a1: number; color?: string; opacity?: number }> = ({ c, r = 50, a0, a1, color = INK, opacity = 1 }) =>
  opacity <= 0 ? null : <path d={arcPath(c, r, a0, a1)} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" opacity={opacity} />;

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; fill?: boolean; children: React.ReactNode }> = ({ x, y, start, end, color, size = 44, fill = true, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.85 + 0.15 * pop(f, start, 30)})`, transformOrigin: '0 50%', background: fill ? color : C.card, color: fill ? '#fff' : color, border: fill ? 'none' : `4px solid ${color}`, borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  );
};

/** Maths row; fades in at `start`, optionally dims to `dim` at `dimAt` and disappears at `end`. */
const Rw: React.FC<{ x?: number; y: number; tex: string; start: number; end?: number; dimAt?: number; dim?: number; size?: number; color?: string }> = ({ x = 950, y, tex, start, end, dimAt, dim = 0.35, size = 60, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10)) * (dimAt === undefined ? 1 : 1 - (1 - dim) * ease(f, dimAt, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w?: number; size?: number; border?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w = 920, size = 42, border, style, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `5px solid ${border}` : undefined, ...style }}>{children}</div>
);

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Badge: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start, 30);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${s})`, transformOrigin: '0 50%', background: C.green, color: '#fff', borderRadius: 999, padding: '10px 44px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{children}</div>
  );
};

// ---------- the triangle figure ----------
type FigProps = {
  fr?: Fr;
  P: Pt;
  labels?: (string | null)[]; // bottom, left, right
  lop?: number[]; // label opacity
  lcol?: string[];
  seg?: number; // perpendiculars drawn 0..1
  segOp?: number;
  rights?: number; // right-angle marks opacity
  corners?: number; // lines P->corners progress
  tint?: number[]; // piece fills (bottom, left, right)
  pulse?: number[]; // perpendicular emphasis 0..1
  outline?: string;
  outlineW?: number;
  fill?: string;
  pLabel?: number;
  dot?: number; // dot opacity
  dotR?: number;
  ticks?: number;
  tickAt?: number[]; // position of each side's tick along the side
  lshift?: Pt[]; // label nudges (px)
  children?: React.ReactNode;
};

const Fig: React.FC<FigProps> = ({ fr = FR, P, labels, lop, lcol, seg = 1, segOp = 1, rights = 0, corners = 0, tint = [0, 0, 0], pulse = [0, 0, 0], outline = INK, outlineW = 8, fill = '#ffffff', pLabel = 0, dot = 1, dotR = 16, ticks = 0, tickAt = [0.5, 0.5, 0.5], lshift, children }) => {
  const T = bp(fr, TT);
  const L = bp(fr, LL);
  const Rr = bp(fr, RR);
  const Pp = bp(fr, P);
  const ft = feetOf(P).map((q) => bp(fr, q));
  const sides: [Pt, Pt][] = [[L, Rr], [L, T], [Rr, T]];
  return (
    <>
      <Stage>
        <Poly pts={[T, L, Rr]} fill={fill} />
        <Poly pts={[Pp, L, Rr]} fill={G} opacity={0.22 * tint[0]} />
        <Poly pts={[Pp, L, T]} fill={V} opacity={0.22 * tint[1]} />
        <Poly pts={[Pp, Rr, T]} fill={A} opacity={0.26 * tint[2]} />
        <Poly pts={[T, L, Rr]} fill="none" stroke={outline} width={outlineW} />
        {ticks > 0 &&
          sides.map(([a, b], i) => {
            const m = mixp(a, b, tickAt[i]);
            const dx = b[0] - a[0];
            const dy = b[1] - a[1];
            const n = Math.hypot(dx, dy);
            const nx = -dy / n;
            const ny = dx / n;
            return <Ln key={i} a={[m[0] - nx * 18, m[1] - ny * 18]} b={[m[0] + nx * 18, m[1] + ny * 18]} color={INK} width={7} opacity={ticks} />;
          })}
        {corners > 0 && [T, L, Rr].map((c, i) => <Ln key={i} a={Pp} b={c} color={INK} width={5} p={corners} opacity={0.8} />)}
        {segOp > 0 &&
          ft.map((q, i) => (
            <Ln key={i} a={Pp} b={q} color={lcol ? lcol[i] : COL[i]} width={7 + 7 * pulse[i]} p={seg} opacity={segOp} />
          ))}
        {rights > 0 &&
          ft.map((q, i) => {
            const [a, b] = sides[i];
            const far = Math.hypot(q[0] - a[0], q[1] - a[1]) > Math.hypot(q[0] - b[0], q[1] - b[1]) ? a : b;
            const dl = Math.hypot(far[0] - q[0], far[1] - q[1]);
            const u: Pt = [(far[0] - q[0]) / dl, (far[1] - q[1]) / dl];
            const dp = Math.hypot(Pp[0] - q[0], Pp[1] - q[1]);
            if (dp < 40) return null;
            const nn: Pt = [(Pp[0] - q[0]) / dp, (Pp[1] - q[1]) / dp];
            const s = 24;
            const pts = [[q[0] + u[0] * s, q[1] + u[1] * s], [q[0] + u[0] * s + nn[0] * s, q[1] + u[1] * s + nn[1] * s], [q[0] + nn[0] * s, q[1] + nn[1] * s]];
            return <polyline key={i} points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={5} opacity={rights} />;
          })}
        {dot > 0 && <circle cx={Pp[0]} cy={Pp[1]} r={dotR} fill={INK} stroke="#fff" strokeWidth={4} opacity={dot} />}
        {labels &&
          ft.map((q, i) => {
            if (labels[i] === null || labels[i] === undefined) return null;
            const [a, b] = sides[i];
            const far = Math.hypot(q[0] - a[0], q[1] - a[1]) > Math.hypot(q[0] - b[0], q[1] - b[1]) ? a : b;
            const dl = Math.hypot(far[0] - q[0], far[1] - q[1]);
            const u: Pt = [(far[0] - q[0]) / dl, (far[1] - q[1]) / dl];
            const m = mixp(Pp, q, 0.5);
            const o = lop ? lop[i] : 1;
            return (
              <STxt key={i} x={m[0] + u[0] * 44 + (lshift ? lshift[i][0] : 0)} y={m[1] + u[1] * 44 + (lshift ? lshift[i][1] : 0)} o={o} color={lcol ? lcol[i] : INK} size={54 + 10 * pulse[i]}>
                {labels[i]}
              </STxt>
            );
          })}
        {pLabel > 0 && <STxt x={Pp[0]} y={Pp[1] - 44} o={pLabel} color={INK}>P</STxt>}
        {children}
      </Stage>
    </>
  );
};

// ---------- question text and choices ----------
const QTEXT = (m: [number, number, number]) => (
  <>
    <Mark on={m[0]}>Point P is inside an equilateral triangle.</Mark>{' '}
    <Mark on={m[1]}>The distances from P to the three sides are 1, 2 and 3.</Mark>{' '}
    <Mark on={m[2]}>What is the area of the triangle?</Mark>
  </>
);
const PLAIN = QTEXT([1e9, 1e9, 1e9]);
const CH = ['6√3', '9√3', '12√3', '24√3', '36√3'];
const ChoiceRow: React.FC<{ x: number; y: number; hl?: number[]; ring?: number }> = ({ x, y, hl = [], ring = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
    {CH.map((c, i) => (
      <div key={i} style={{ background: hl[i] ? C.primarySoft : C.card, borderRadius: 18, padding: '10px 18px', fontSize: 42, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: ring > 0 && i === 2 ? `6px solid ${C.green}` : '6px solid transparent', whiteSpace: 'nowrap', transform: `scale(${hl[i] ? 1.06 : 1})` }}>
        <span style={{ color: C.muted, fontSize: 30, marginRight: 8 }}>{'ABCDE'[i]}</span>
        {c}
      </div>
    ))}
  </div>
);

const AreaTag: React.FC<{ o: number; p?: Pt }> = ({ o, p = [120, 88] }) => {
  const [x, y] = bp(FR, p);
  return o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, fontSize: 46, fontWeight: 900, color: C.violet, whiteSpace: 'nowrap', background: C.card, borderRadius: 999, padding: '4px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.1)' }}>Area = ?</div>
  );
};

// ---------- pause ----------
const makePause = (P: Pt, labels: string[], prompt: React.ReactNode, choices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig P={P} labels={labels} rights={1} />
      <AreaTag o={1} />
      <Card x={960} y={130} style={fadeUp(f, 4)}>{prompt}</Card>
      {choices && <ChoiceRow x={960} y={440} />}
      <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.5)', transformOrigin: '0 0' }}>
        <Countdown scene={scene} seconds={5} x={2760} y={1450} tick={TICK} />
      </div>
    </>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [W(scene, 0, 'one,'), W(scene, 0, 'two'), W(scene, 0, 'three'), W(scene, 0, 'area')];
  const fr = FR;
  const fenceDots = [TT, LL, RR].map((p) => bp(fr, p));
  const lop = [ease(f, t[0] + 4, 8), ease(f, t[1] + 4, 8), ease(f, t[2] + 4, 8)];
  return (
    <>
      <Fig P={P0} fill="#e1f4e8" labels={['1 m', '2 m', '3 m']} lop={lop} seg={1} segOp={1} rights={ease(f, t[2] + 10, 10)}>
        {fenceDots.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={13} fill="#a9774a" stroke="#fff" strokeWidth={4} />)}
      </Fig>
      <AreaTag o={ease(f, t[3], 10)} />
      <Card x={960} y={250} w={880} style={fadeUp(f, 6)}>
        <div style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3 }}>A sprinkler in an equilateral yard</div>
      </Card>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const pulse = (a: number, b: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / (b - a)))));
  const l1 = [W(scene, 1, 'one'), W(scene, 1, 'two'), W(scene, 1, 'three')];
  const pl = [pulse(l1[0], l1[1]), pulse(l1[1], l1[2]), pulse(l1[2], l1[2] + 40)];
  const outl = pulse(W(scene, 0, 'equilateral'), W(scene, 0, 'equilateral') + 40);
  return (
    <>
      <Fig P={P0} labels={['1', '2', '3']} lop={[ease(f, l1[0], 8), ease(f, l1[1], 8), ease(f, l1[2], 8)].map((o) => o)} rights={1} pLabel={ease(f, W(scene, 0, 'Point P'), 8)} pulse={pl} outline={outl > 0.05 ? G : INK} outlineW={8 + 6 * outl} />
      <AreaTag o={ease(f, t(1, 0.7), 10)} />
      <Tag x={960} y={120} start={2} color={V} size={38}>AMC 8-style</Tag>
      <Card x={960} y={200} style={fadeUp(f, 4)}>{QTEXT([W(scene, 0, 'Point P'), t(1, 0.05), t(1, 0.62)])}</Card>
      <div style={{ ...fadeUp(f, 8) }}>
        <ChoiceRow x={960} y={520} hl={[f >= t(2) && f < t(3) ? 1 : 0, f >= t(2, 0.35) && f < t(3) ? 1 : 0, f >= t(2, 0.65) && f < t(3) ? 1 : 0, f >= t(3, 0.02) && f < t(4) ? 1 : 0, f >= t(3, 0.5) && f < t(4) ? 1 : 0]} />
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const pulse = (a: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 36))));
  const rp = pulse(t(1, 0.45));
  const slant = ease(f, t(1, 0.55), 10) * (1 - ease(f, t(1, 0.8), 10));
  const Pp = bp(FR, P0);
  const foot = bp(FR, feetOf(P0)[0]);
  const alt: Pt = [foot[0] + 150, foot[1]];
  return (
    <>
      <Fig P={P0} labels={['1', '2', '3']} rights={1 + 0 * rp} ticks={ease(f, t(0, 0.2), 10)} tickAt={[0.25, 0.5, 0.5]} pulse={[rp, rp, rp]}>
        <Ln a={Pp} b={alt} color={R} width={6} dash="14 12" opacity={slant} />
      </Fig>
      <AreaTag o={1} />
      <Tag x={850} y={690} start={t(0, 0.65)} color={V} size={44}>side = ?</Tag>
      <div style={{ position: 'absolute', left: alt[0] + 10, top: alt[1] - 80, opacity: slant, fontSize: 44, fontWeight: 900, color: R }}>longer</div>
      <Card x={960} y={300} w={880} style={fadeUp(f, t(2, 0.2))}>
        <Tex tex={String.raw`1,\ 2,\ 3\ \to\ \text{area}=\,?`} size={64} />
      </Card>
    </>
  );
};

// ---------- solution 1 ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const glide = ease(f, t(0, 0.08), 24);
  const P = mixp(P0, P1, glide);
  const corners = ease(f, t(0, 0.35), 24);
  const tint = ease(f, t(0, 0.7), 20);
  // line 1: each piece in turn
  const third = (k: number) => {
    const a = t(1, 0.3 + 0.22 * k);
    return Math.max(0, Math.min(1, (f - a) / 14)) * (1 - Math.max(0, Math.min(1, (f - (a + 36)) / 14)));
  };
  const hi = [third(0), third(1), third(2)];
  const Pp = bp(FR, P);
  const [Lc, Rc, Tc] = [bp(FR, LL), bp(FR, RR), bp(FR, TT)];
  const bases: [Pt, Pt][] = [[Lc, Rc], [Lc, Tc], [Rc, Tc]];
  const tagPos: Pt[] = [[Tc[0] - 60, Lc[1] + 56], [Lc[0] + 40, Tc[1] + 190], [Rc[0] - 70, Tc[1] + 190]];
  const lab = (o: number) => o;
  const l5 = W(scene, 5, 'six');
  const H = ease(f, t(4, 0.35), 14);
  const fact = ease(f, t(6, 0.1), 12);
  const rowsFade = t(6, 0.05);
  void Pp;
  return (
    <>
      <Fig P={P} labels={['1', '2', '3']} lshift={[[-90, 0], [0, 0], [0, 0]]} lcol={COL} lop={[lab(1), lab(1), lab(1)]} corners={corners} tint={[tint, tint, tint]} pulse={hi} rights={1 - corners * 0}>
        {bases.map(([a, b], i) => hi[i] > 0.02 && <Ln key={i} a={a} b={b} color={COL[i]} width={16} opacity={hi[i]} />)}
        <Ln a={bp(FR, TT)} b={bp(FR, MM)} color={INK} width={6} dash="14 12" p={H} opacity={0.9} />
      </Fig>
      {hi.map((o, i) => o > 0.05 && <div key={i} style={{ position: 'absolute', left: tagPos[i][0], top: tagPos[i][1], opacity: o, fontSize: 44, fontWeight: 900, color: COL[i], transform: 'translate(-0%, -50%)' }}>side</div>)}
      {H > 0.5 && <Lab x={bp(FR, TT)[0] + 100} y={bp(FR, [120, 60])[1]} o={ease(f, t(4, 0.4), 10) * (1 - ease(f, l5, 6))}><span style={{ fontSize: 44, color: INK }}>height</span></Lab>}
      {f >= l5 && <Lab x={bp(FR, TT)[0] + 44} y={bp(FR, [120, 104])[1]} o={ease(f, l5, 8)}><span style={{ fontSize: 66, color: C.green }}>6</span></Lab>}
      <Rw y={100} tex={String.raw`\dfrac{1}{2}\times\text{side}\times 1`} start={t(2, 0.28)} end={t(3, 0.2)} color={G} />
      <Rw y={265} tex={String.raw`\dfrac{1}{2}\times\text{side}\times 2`} start={t(2, 0.58)} end={t(3, 0.2)} color={V} />
      <Rw y={430} tex={String.raw`\dfrac{1}{2}\times\text{side}\times 3`} start={t(2, 0.8)} end={t(3, 0.2)} color={A} />
      <Rw y={110} tex={String.raw`\dfrac{1}{2}\times\text{side}\times(1+2+3)`} start={t(3, 0.28)} end={rowsFade} />
      <Rw y={250} tex={String.raw`=\,\dfrac{1}{2}\times\text{side}\times 6`} start={t(3, 0.75)} end={rowsFade} />
      <Rw y={410} tex={String.raw`\text{area}=\dfrac{1}{2}\times\text{side}\times\text{height}`} start={t(4, 0.45)} end={rowsFade} size={52} />
      <Rw y={580} tex={String.raw`\text{height}=6`} start={l5} end={rowsFade} color={C.green} size={70} />
      <Chime at={t(5, 0.9)} />
      <Card x={960} y={300} w={880} border={G} style={{ opacity: fact, transform: `translateY(${(1 - fact) * 24}px)` }}>
        <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3 }}>The 3 distances from any inside point add up to the height</div>
      </Card>
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const fade = 1 - 0.85 * ease(f, t(0, 0.0), 16);
  const Mx = bp(FR, MM);
  const Tc = bp(FR, TT);
  const Lc = bp(FR, LL);
  const halfOn = ease(f, t(0, 0.3), 20);
  const ra = ease(f, t(0, 0.6), 10);
  const l1 = t(1, 0.0);
  const f2 = t(3, 0.0);
  const f3 = t(4, 0.0);
  const f4 = t(5, 0.0);
  const f5 = t(6, 0.0);
  const area = t(5, 0.0);
  const ans = t(5, 0.92);
  return (
    <>
      <Fig P={P1} labels={['1', '2', '3']} lshift={[[-90, 0], [0, 0], [0, 0]]} lcol={COL} lop={[fade, fade, fade]} segOp={fade} rights={0} dot={fade}>
        <Poly pts={[Tc, Lc, Mx]} fill={V} opacity={0.2 * halfOn} />
        <Ln a={Tc} b={Mx} color={INK} width={8} p={halfOn} />
        <polyline points={`${Mx[0] - 26},${Mx[1]} ${Mx[0] - 26},${Mx[1] - 26} ${Mx[0]},${Mx[1] - 26}`} fill="none" stroke={INK} strokeWidth={5} opacity={ra} />
      </Fig>
      <Lab x={Mx[0] + 40} y={bp(FR, [120, 104])[1]} o={ease(f, t(1, 0.3), 8)}><span style={{ fontSize: 64, color: INK }}>6</span></Lab>
      <Lab x={(Lc[0] + Mx[0]) / 2} y={Mx[1] + 46} o={ease(f, t(1, 0.55), 8) * (1 - ease(f, t(4, 0.3), 6))}><Tex tex="x" size={64} /></Lab>
      <Lab x={(Tc[0] + Lc[0]) / 2 - 80} y={(Tc[1] + Lc[1]) / 2 - 10} o={ease(f, t(1, 0.85), 8)}><Tex tex="2x" size={64} /></Lab>
      <Rw y={150} tex={String.raw`x^2+6^2=(2x)^2`} start={t(2, 0.15)} end={f2} />
      <Rw y={235} tex={String.raw`(2x)^2=4x^2`} start={t(2, 0.62)} end={f2} size={54} />
      <Rw y={320} tex={String.raw`x^2+36=4x^2`} start={t(2, 0.85)} end={f2} />
      <Rw y={150} tex={String.raw`3x^2=36`} start={t(3, 0.4)} end={f3} dimAt={f3} dim={0.3} />
      <Rw y={240} tex={String.raw`x^2=12`} start={t(3, 0.75)} end={f5} dimAt={f3} dim={0.3} />
      <Rw y={350} tex={String.raw`x=\sqrt{12}=\sqrt{4}\times\sqrt{3}=2\sqrt{3}`} start={t(4, 0.12)} end={f5} size={58} />
      <Rw y={440} tex={String.raw`\text{side}=2x=4\sqrt{3}`} start={t(4, 0.62)} end={f5} />
      <Lab x={(Lc[0] + Mx[0]) / 2} y={Mx[1] + 46} o={ease(f, t(4, 0.35), 8)}><Tex tex={String.raw`2\sqrt{3}`} size={60} /></Lab>
      <Rw y={525} tex={String.raw`\text{Area}=\dfrac{1}{2}\times4\sqrt{3}\times6`} start={area + 40} end={f5} size={58} />
      <Rw x={1600} y={525} tex={String.raw`\vphantom{\dfrac{1}{2}}=12\sqrt{3}`} start={W(scene, 5, 'twelve')} end={f5} size={58} />
      <Confetti x={1500} y={800} start={ans} seed={7} />
      <Badge x={1100} y={700} start={ans}>C · 12√3</Badge>
      <Chime at={ans} />
      <Rw y={170} tex={String.raw`\dfrac{1}{2}\times\text{side}\times6=3\times\text{side}`} start={f5 + 20} />
      <Rw y={330} tex={String.raw`3\times4\sqrt{3}=12\sqrt{3}\ \checkmark`} start={t(6, 0.55)} color={C.green} />
      {void f4}
    </>
  );
};

// ---------- solution 2: walk the point ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const m1 = Math.min(1, Math.max(0, (f - t(1, 0.4)) / (t(4, 0.12) - t(1, 0.4))));
  const m2 = Math.min(1, Math.max(0, (f - t(5, 0.45)) / (t(6, 0.3) - t(5, 0.45))));
  const e1 = m1;
  const e2 = m2;
  const P = f < t(5, 0.45) ? mixp(P1, QQ, e1) : mixp(QQ, LL, e2);
  const d = distsOf(P);
  const fmt = (v: number) => (Math.abs(v - Math.round(v)) < 0.04 ? String(Math.round(v)) : v.toFixed(1));
  const labels: (string | null)[] = d.map(fmt);
  if (f > t(6, 0.3)) labels[1] = null;
  const shrink = ease(f, t(3, 0.1), 10) * (1 - ease(f, t(5, 0.0), 10));
  const lcol = [G, shrink > 0.5 ? R : V, shrink > 0.5 ? C.green : A];
  const Pp = bp(FR, P);
  const [Lc, Rc, Tc] = [bp(FR, LL), bp(FR, RR), bp(FR, TT)];
  const pu = (a: number) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / 30))));
  const pp = pu(t(0, 0.15));
  const flash = pu(t(0, 0.5));
  const arrow = ease(f, t(1, 0.5), 8) * (1 - ease(f, t(1, 0.95), 8));
  const arcs = ease(f, t(2, 0.35), 10) * (1 - ease(f, t(3, 0.1), 10));
  const arcs2 = ease(f, t(5, 0.5), 10) * (1 - ease(f, t(6, 0.0), 10));
  const mirror = ease(f, t(2, 0.55), 10);
  const q = ease(f, t(4, 0.12), 8) * (1 - ease(f, t(5, 0.0), 10));
  const h7 = ease(f, t(7, 0.2), 14);
  const mid = mixp(RR, TT, 0.5);
  const midp = bp(FR, mid);
  const done = f > t(7, 0);
  return (
    <>
      <Fig P={P} labels={h7 > 0.05 ? [labels[0], null, null] : labels} lcol={lcol} pulse={[ease(f, t(1, 0.2), 8) * (1 - ease(f, t(1, 0.9), 8)), 0, 0]} rights={done ? 0 : 1} dotR={16 + 10 * pp} ticks={mirror * (1 - ease(f, t(4, 0), 10))}>
        <Ln a={Tc} b={bp(FR, MM)} color={INK} width={6} dash="14 12" opacity={flash * 0.9} />
        <Ln a={Pp} b={[Pp[0] - 130, Pp[1]]} color={INK} width={8} opacity={arrow} />
        <polyline points={`${Pp[0] - 130 + 26},${Pp[1] - 20} ${Pp[0] - 130},${Pp[1]} ${Pp[0] - 130 + 26},${Pp[1] + 20}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" opacity={arrow} />
        <Arc c={Lc} r={70} a0={0} a1={60} opacity={arcs} />
        <Arc c={Rc} r={70} a0={120} a1={180} opacity={arcs} />
        <STxt x={Lc[0] + 140} y={Lc[1] - 32} o={arcs} size={42}>60°</STxt>
        <STxt x={Rc[0] - 140} y={Rc[1] - 32} o={arcs} size={42}>60°</STxt>
        <Arc c={Lc} r={70} a0={0} a1={60} opacity={arcs2} />
        <Arc c={Tc} r={70} a0={240} a1={300} opacity={arcs2} />
        <STxt x={Lc[0] + 190} y={Lc[1] - 70} o={arcs2} size={42}>60°</STxt>
        <STxt x={Tc[0]} y={Tc[1] + 120} o={arcs2} size={42}>60°</STxt>
        {h7 > 0 && <Ln a={Lc} b={midp} color={C.green} width={12} p={h7} />}
      </Fig>
      {h7 > 0.3 && <Lab x={560} y={690} o={h7}><span style={{ fontSize: 56, color: C.green }}>height = 6</span></Lab>}
      <Rw y={150} tex={String.raw`\text{left: }2\to0`} start={t(4, 0.3)} end={t(5, 0.6)} color={V} />
      <Rw y={240} tex={String.raw`\text{right: }3\to5`} start={t(4, 0.55)} end={t(5, 0.6)} color={A} />
      <Rw y={150} tex={String.raw`\text{bottom: }1\to0`} start={t(6, 0.2)} end={t(7, 0.4)} color={G} />
      <Rw y={240} tex={String.raw`\text{right: }5\to6`} start={t(6, 0.55)} end={t(7, 0.4)} color={A} />
      {void q}
      <Card x={960} y={420} w={880} border={V} style={fadeUp(f, t(8, 0.35))}>
        <div style={{ fontSize: 50, fontWeight: 800 }}>The sum doesn't depend on where P sits</div>
      </Card>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const sk = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
  const cardAt = [0, 1, 4, 7];
  const cardTxt = ['D · 24√3', 'E · 36√3', 'B · 9√3', 'A · 6√3'];
  const ci = f >= t(7) ? 3 : f >= t(4) ? 2 : f >= t(1) ? 1 : 0;
  void cardAt;
  // sketches (px)
  const E = { L: [390, 720] as Pt, M: [600, 720] as Pt, T: [600, 356] as Pt };
  const B = { L: [240, 700] as Pt, R: [600, 700] as Pt, T: [420, 388] as Pt, M: [420, 700] as Pt };
  const Aa = { L: [240, 700] as Pt, R: [621, 700] as Pt, T: [430, 370] as Pt, M: [430, 700] as Pt };
  const sE = sk(t(1, 0.05), t(4, 0.0));
  const sB = sk(t(4, 0.05), t(7, 0.0));
  const sA = ease(f, t(7, 0.05), 10);
  return (
    <>
      <Card x={960} y={130} w={620} border={R} style={{ fontSize: 66, fontWeight: 900, textAlign: 'center', padding: '14px 30px', opacity: 1 }}>
        <span key={ci} style={{ color: ci === 3 ? INK : R }}>{cardTxt[ci]}</span>
      </Card>
      {/* D */}
      <Rw y={300} tex={String.raw`4\sqrt{3}\times6=24\sqrt{3}`} start={t(0, 0.55)} end={t(1, 0.0)} color={R} />
      <Tag x={960} y={400} start={t(0, 0.7)} end={t(1, 0.0)} color={R}>forgot ½</Tag>
      {/* E sketch */}
      <Stage>
        <g opacity={sE}>
          <Poly pts={[E.T, E.L, E.M]} fill={V} opacity={0.15} stroke={INK} />
          <polyline points={`${E.M[0] - 26},${E.M[1]} ${E.M[0] - 26},${E.M[1] - 26} ${E.M[0]},${E.M[1] - 26}`} fill="none" stroke={INK} strokeWidth={5} />
        </g>
        <g opacity={sB}>
          <Poly pts={[B.T, B.L, B.R]} fill={R} opacity={0.1} stroke={INK} />
          <Ln a={B.T} b={B.M} color={INK} width={6} dash="14 12" />
        </g>
        <g opacity={sA}>
          <Poly pts={[Aa.T, Aa.L, Aa.R]} fill="#ffffff" stroke="#b9bfcc" />
          <Poly pts={[Aa.T, Aa.L, Aa.M]} fill={V} opacity={0.22} stroke={INK} />
        </g>
      </Stage>
      <Lab x={(E.L[0] + E.M[0]) / 2} y={E.M[1] + 46} o={sE * ease(f, t(1, 0.45), 8)}><span style={{ fontSize: 64, color: R }}>6</span></Lab>
      <Lab x={E.M[0] + 44} y={(E.T[1] + E.M[1]) / 2} o={sE * ease(f, t(1, 0.7), 8) * (1 - ease(f, t(2, 0.7), 8))}><span style={{ fontSize: 64 }}>?</span></Lab>
      <Lab x={E.M[0] + 90} y={(E.T[1] + E.M[1]) / 2} o={sE * ease(f, t(2, 0.7), 8)}><Tex tex={String.raw`6\sqrt{3}`} size={60} color={R} /></Lab>
      <Lab x={(E.L[0] + E.T[0]) / 2 - 50} y={(E.L[1] + E.T[1]) / 2} o={sE * ease(f, t(2, 0.15), 8)}><span style={{ fontSize: 60 }}>12</span></Lab>
      <Rw y={300} tex={String.raw`\text{side}=2\times6=12`} start={t(2, 0.12)} end={t(4, 0)} color={R} />
      <Rw y={385} tex={String.raw`12^2-6^2=108`} start={t(2, 0.4)} end={t(4, 0)} color={R} />
      <Rw y={470} tex={String.raw`\sqrt{108}=6\sqrt{3}`} start={t(2, 0.7)} end={t(4, 0)} color={R} />
      <Rw y={580} tex={String.raw`\dfrac{1}{2}\times12\times6\sqrt{3}=36\sqrt{3}`} start={t(3, 0.4)} end={t(4, 0)} color={R} />
      <Tag x={960} y={740} start={t(3, 0.8)} end={t(4, 0)} color={R}>too big!</Tag>
      {/* B */}
      <Lab x={(B.L[0] + B.T[0]) / 2 - 50} y={(B.L[1] + B.T[1]) / 2} o={sB * ease(f, t(4, 0.45), 8)}><span style={{ fontSize: 64, color: R }}>6</span></Lab>
      <Lab x={(B.L[0] + B.M[0]) / 2} y={B.M[1] + 46} o={sB * ease(f, t(4, 0.75), 8)}><span style={{ fontSize: 64 }}>3</span></Lab>
      <Lab x={B.M[0] + 44} y={(B.T[1] + B.M[1]) / 2} o={sB * ease(f, t(5, 0.2), 8) * (1 - ease(f, t(5, 0.8), 8))}><span style={{ fontSize: 64 }}>?</span></Lab>
      <Lab x={B.M[0] + 100} y={(B.T[1] + B.M[1]) / 2} o={sB * ease(f, t(5, 0.8), 8)}><Tex tex={String.raw`3\sqrt{3}`} size={60} /></Lab>
      <Rw y={300} tex={String.raw`6^2-3^2=27`} start={t(5, 0.2)} end={t(7, 0)} color={R} />
      <Rw y={385} tex={String.raw`\sqrt{27}=3\sqrt{3}`} start={t(5, 0.6)} end={t(7, 0)} color={R} />
      <Rw y={500} tex={String.raw`\dfrac{1}{2}\times6\times3\sqrt{3}=9\sqrt{3}`} start={t(6, 0.45)} end={t(7, 0)} color={R} />
      {/* A */}
      <Lab x={(Aa.L[0] + Aa.M[0]) / 2} y={Aa.M[1] + 46} o={sA * ease(f, t(7, 0.45), 8)}><Tex tex={String.raw`2\sqrt{3}`} size={60} /></Lab>
      <Lab x={Aa.M[0] + 44} y={(Aa.T[1] + Aa.M[1]) / 2} o={sA * ease(f, t(7, 0.6), 8)}><span style={{ fontSize: 64 }}>6</span></Lab>
      <Rw y={300} tex={String.raw`\dfrac{1}{2}\times2\sqrt{3}\times6=6\sqrt{3}`} start={t(7, 0.65)} color={V} />
      <Tag x={960} y={460} start={t(7, 0.78)} color={V}>one half only</Tag>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = [W(scene, 0, 'two'), W(scene, 0, 'three'), W(scene, 0, 'four')];
  return (
    <>
      <Fig P={PV} labels={['2', '3', '4']} lop={l.map((s) => ease(f, s, 8))} rights={ease(f, l[2] + 8, 10)} />
      <AreaTag o={ease(f, W(scene, 0, 'area'), 10)} />
    </>
  );
};
const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const Mx = bp(FR, MM);
  const Tc = bp(FR, TT);
  const Lc = bp(FR, LL);
  const h = ease(f, t(0, 0.6), 14);
  const half = ease(f, t(1, 0.05), 16);
  const ans = t(3, 0.92);
  return (
    <>
      <Fig P={PV} labels={['2', '3', '4']} lshift={[[-90, 0], [0, 0], [0, 0]]} rights={1}>
        <Poly pts={[Tc, Lc, Mx]} fill={V} opacity={0.2 * half} />
        <Ln a={Tc} b={Mx} color={INK} width={7} dash="14 12" p={h} />
      </Fig>
      <Lab x={Mx[0] + 40} y={bp(FR, [120, 104])[1]} o={ease(f, t(0, 0.7), 8)}><span style={{ fontSize: 64, color: C.green }}>9</span></Lab>
      <Rw y={150} tex={String.raw`2+3+4=9`} start={t(0, 0.3)} end={t(2, 0)} />
      <Rw y={235} tex={String.raw`\text{height}=9`} start={t(0, 0.65)} end={t(2, 0)} color={C.green} />
      <Rw y={330} tex={String.raw`x^2+9^2=4x^2`} start={t(1, 0.4)} end={t(2, 0)} />
      <Rw y={415} tex={String.raw`3x^2=81`} start={t(1, 0.8)} end={t(2, 0)} />
      <Rw y={150} tex={String.raw`x^2=27`} start={t(2, 0.12)} />
      <Rw y={235} tex={String.raw`x=\sqrt{27}=3\sqrt{3}`} start={t(2, 0.4)} />
      <Rw y={320} tex={String.raw`\text{side}=6\sqrt{3}`} start={t(2, 0.75)} />
      <Rw y={440} tex={String.raw`\text{Area}=\dfrac{1}{2}\times6\sqrt{3}\times9`} start={t(3, 0.35)} size={56} />
      <Rw x={1600} y={440} tex={String.raw`\vphantom{\dfrac{1}{2}}=27\sqrt{3}`} start={W(scene, 3, 'twenty-seven')} size={56} />
      <Confetti x={1500} y={760} start={ans} seed={11} />
      <Badge x={1100} y={620} start={ans}>27√3</Badge>
      <Chime at={ans} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, k = 0) => at(scene, i, k);
  const steps = ['split at the point', 'height', 'side', 'area'];
  return (
    <>
      <Fig P={P1} labels={null as unknown as string[]} seg={1} segOp={ease(f, t(0, 0.2), 12)} rights={ease(f, t(0, 0.3), 10)} />
      <Card x={960} y={160} w={880} border={G} style={fadeUp(f, t(0, 0.35))}>
        <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3 }}>The three distances add up to the height</div>
      </Card>
      <div style={{ position: 'absolute', left: 960, top: 480, display: 'flex', flexWrap: 'nowrap', gap: 10, width: 940, alignItems: 'center' }}>
        {steps.map((s, i) => (
          <div key={i} style={{ ...fadeUp(f, t(1, 0.12 + 0.2 * i)), display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ background: COL[i % 3], color: '#fff', borderRadius: 999, padding: '8px 22px', fontSize: 36, fontWeight: 900, whiteSpace: 'nowrap' }}>{s}</div>
            {i < 3 && <span style={{ fontSize: 38, fontWeight: 900, color: C.muted }}>→</span>}
          </div>
        ))}
      </div>
      <SignOff start={t(2, 0.1)} text="Happy measuring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(P0, ['1', '2', '3'], PLAIN, true),
  sol1: Sol1,
  sol1b: Sol1b,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(PV, ['2', '3', '4'], <>Same idea, but P is 2, 3 and 4 away from the sides. What is the area?</>, false),
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail: off-scale figure, perpendiculars 1, 2, 3 and a "?" inside. No answer.
const TF: Fr = { ox: 40, oy: 40, S: 2.6 };
export const Thumb: React.FC = () => {
  const P = P0;
  const ft = feetOf(P).map((q) => bp(TF, q));
  const Pp = bp(TF, P);
  const T = bp(TF, TT);
  const L = bp(TF, LL);
  const Rr = bp(TF, RR);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<div>Area From</div>, <div><span style={{ color: R }}>1, 2, 3</span>?</div>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <polygon points={[T, L, Rr].map((p) => p.join(',')).join(' ')} fill="#fff" stroke={INK} strokeWidth={11} strokeLinejoin="round" />
        {ft.map((q, i) => <Ln key={i} a={Pp} b={q} color={COL[i]} width={11} />)}
        <circle cx={Pp[0]} cy={Pp[1]} r={17} fill={INK} stroke="#fff" strokeWidth={5} />
        {['1', '2', '3'].map((s, i) => {
          const m = mixp(Pp, ft[i], 0.5);
          const off: Pt[] = [[44, 6], [-8, 52], [8, 52]];
          return <STxt key={i} x={m[0] + off[i][0]} y={m[1] + off[i][1]} size={72} color={COL[i]}>{s}</STxt>;
        })}
        <STxt x={bp(TF, [120, 80])[0]} y={bp(TF, [120, 80])[1]} size={90} color={V}>?</STxt>
      </svg>
    </ThumbFrame>
  );
};
