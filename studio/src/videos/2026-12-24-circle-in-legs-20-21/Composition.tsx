import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-24-circle-in-legs-20-21';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const GRN_D = '#0a9e68';
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const BLU = C.blue;
const INK = '#333333';
const F = (f: number, a: number, d = 12) => ease(f, a, d);

/** Frame (scene-relative) a fraction `fb` into line i. */
const W = (scene: Scene, i: number, _word: string, _nth = 0, fb = 0.5): number => at(scene, i, fb);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const endOf = (scene: Scene, i: number): number => scene.lines[i].from + scene.lines[i].frames - 8;

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------------------------------------------------------------- figure pieces (screen coords)
const Seg: React.FC<{ a: Pt; b: Pt; color: string; start?: number; w?: number; dash?: string; o?: number; end?: number; dur?: number }> = ({ a, b, color, start = 0, w = 8, dash, o = 1, end, dur = 14 }) => {
  const f = useCurrentFrame();
  const p = F(f, start, dur);
  const vis = o * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (p <= 0 || vis <= 0) return null;
  const q = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={vis} />;
};

const Dot: React.FC<{ p: Pt; start: number; color?: string; r?: number; end?: number }> = ({ p, start, color = INK, r = 14, end }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - F(f, end, 8));
  return s > 0.01 ? <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={3} /> : null;
};

/** Label with a white pill behind it so it reads over outlines. */
const Lbl: React.FC<{ p: Pt; text: string; start: number; end?: number; color?: string; size?: number; bg?: string; glow?: number }> = ({ p, text, start, end, color = INK, size = 52, bg = 'rgba(255,255,255,0.94)', glow = 0 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (o <= 0) return null;
  const w = Math.max(size * 1.0, text.length * size * 0.52 + 30);
  return (
    <g opacity={o}>
      <rect x={p[0] - w / 2} y={p[1] - size * 0.68} width={w} height={size * 1.36} rx={size * 0.4} fill={bg} stroke={glow > 0 ? AMB : 'none'} strokeWidth={glow > 0 ? 6 : 0} />
      <text x={p[0]} y={p[1]} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

/** Right-angle square at p; (dx, dy) = screen directions of the two legs (e.g. -1,-1 = left and up). */
const RightAngle: React.FC<{ p: Pt; start: number; dx: number; dy: number; s?: number; end?: number }> = ({ p, start, dx, dy, s = 30, end }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (o <= 0) return null;
  return <path d={`M ${p[0] + dx * s} ${p[1]} L ${p[0] + dx * s} ${p[1] + dy * s} L ${p[0]} ${p[1] + dy * s}`} fill="none" stroke={INK} strokeWidth={5} opacity={o} />;
};

const Tri: React.FC<{ pts: Pt[]; color: string; start: number; end?: number; a?: number }> = ({ pts, color, start, end, a = 0.17 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 14) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={a * o} />;
};

/** Dimension line under the diameter with its label. */

// ---------------------------------------------------------------- right-panel pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({
  x, y, start, end, size = 50, color = C.ink, weight = 800, w = 820, align = 'left', children,
}) => {
  const f = useCurrentFrame();
  const o = F(f, start, 14) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' ? x - w / 2 : x, top: y, width: w, fontSize: size, fontWeight: weight, color, textAlign: align, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; boxColor?: string; edge?: string }> = ({
  x, y, start, end, tex, size = 56, color = C.ink, box, boxColor = '#fff', edge,
}) => {
  const f = useCurrentFrame();
  const o = F(f, start, 14) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: boxColor, borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `5px solid ${edge}` : undefined }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Rounded chip with text or maths. */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; bg?: string; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, bg = '#fff', color = INK, size = 50, children }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `scale(${0.92 + 0.08 * o})`, transformOrigin: 'left center', background: bg, color, borderRadius: 999, padding: '10px 32px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14 }}>
      {children}
    </div>
  );
};

/** Answer badge (pill) with the chime; confetti is drawn before it by the caller. */
const Badge: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - F(f, end, 10));
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0.01 && (
        <div style={{ position: 'absolute', left: x, top: y, background: GRN, color: '#fff', borderRadius: 999, padding: '14px 44px', fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)', display: 'flex', alignItems: 'center', gap: 18 }}>
          {children}
        </div>
      )}
    </>
  );
};

const Burst: React.FC<{ x: number; y: number; start: number; seed: number }> = ({ x, y, start, seed }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 60) return null;
  let s = seed;
  const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const colors = [C.primary, C.violet, C.blue, C.amber, C.red];
  return (
    <Stage>
      {range(34).map((i) => {
        const ang = rand() * Math.PI * 2;
        const v = 5 + rand() * 9;
        const px = x + Math.cos(ang) * v * t;
        const py = y + Math.sin(ang) * v * t * 0.8 + 0.3 * t * t;
        return <rect key={i} x={px} y={py} width={16} height={9} rx={3} fill={colors[i % colors.length]} opacity={1 - t / 60} transform={`rotate(${t * 9 + i * 40} ${px} ${py})`} />;
      })}
    </Stage>
  );
};

const unit = (a: Pt, b: Pt): Pt => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const pts = (...p: Pt[]) => p.map((q) => q.join(',')).join(' ');

/** Right-angle mark at p between directions u and v. */
const RA2: React.FC<{ p: Pt; u: Pt; v: Pt; start: number; s?: number; end?: number }> = ({ p, u, v, start, s = 24, end }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (o <= 0) return null;
  const a: Pt = [p[0] + u[0] * s, p[1] + u[1] * s];
  const b: Pt = [a[0] + v[0] * s, a[1] + v[1] * s];
  const c: Pt = [p[0] + v[0] * s, p[1] + v[1] * s];
  return <path d={`M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')}`} fill="none" stroke={INK} strokeWidth={5} opacity={o} />;
};

/** Equal-length tick(s) across segment a-b. */
const Tick: React.FC<{ a: Pt; b: Pt; start: number; color?: string; n?: number; end?: number; t?: number }> = ({ a, b, start, color = INK, n = 1, end, t = 0.5 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 8) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (o <= 0) return null;
  const u = unit(a, b);
  const nrm: Pt = [-u[1], u[0]];
  const m = lerp(a, b, t);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {range(n).map((k) => {
        const c = off(m, u[0] * (k - (n - 1) / 2) * 14, u[1] * (k - (n - 1) / 2) * 14);
        return <line key={k} x1={c[0] - nrm[0] * 14} y1={c[1] - nrm[1] * 14} x2={c[0] + nrm[0] * 14} y2={c[1] + nrm[1] * 14} />;
      })}
    </g>
  );
};

/** Polygon tint that fades in (and out). */
const Fill: React.FC<{ p: Pt[]; color: string; start: number; end?: number; a?: number; stroke?: number }> = ({ p, color, start, end, a = 0.22, stroke = 0 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 14) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return <polygon points={pts(...p)} fill={color} fillOpacity={a * o} stroke={stroke ? color : 'none'} strokeWidth={stroke} strokeLinejoin="round" opacity={stroke ? o : 1} />;
};

/** Outline of a polygon that appears (and fades). */
const Outline: React.FC<{ p: Pt[]; color: string; start: number; end?: number; w?: number; dash?: string }> = ({ p, color, start, end, w = 9, dash }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return <polygon points={pts(...p)} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={o} />;
};
/** A wrong-choice card: red letter + maths + tag. */
const TrapRow: React.FC<{ y: number; letter: string; tex: string; tag?: string; start: number; end?: number; tagStart?: number }> = ({ y, letter, tex, tag, start, end, tagStart }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, display: 'flex', alignItems: 'center', gap: 22, opacity: o, transform: `translateY(${(1 - F(f, start, 12)) * 20}px)`, whiteSpace: 'nowrap' }}>
      <div style={{ width: 76, height: 76, borderRadius: 38, background: RED, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ background: '#fff', borderRadius: 22, padding: '4px 26px', border: `4px solid ${RED}` }}>
        <Tex tex={tex} size={52} />
      </div>
      {tag && <div style={{ fontSize: 36, fontWeight: 900, color: RED, opacity: tagStart === undefined ? 1 : F(f, tagStart, 10) }}>{tag}</div>}
    </div>
  );
};


// ---------------------------------------------------------------- geometry (screen coords, y down)
type Cfg = { C: Pt; B: Pt; A: Pt; I: Pt; ri: number };
// OFF-scale (before the pause and the variant): the real 20 : 21 would be almost square
const CF0: Cfg = { C: [200, 700], B: [860, 700], A: [200, 400], I: [317.5, 582.5], ri: 117.5 };
// TO scale, 28 px per unit (legs 20, 21, long side 29, r = 6)
const CF1: Cfg = { C: [200, 800], B: [788, 800], A: [200, 240], I: [368, 632], ri: 168 };
// variant 24, 32, 40, r = 8 at 17 px per unit
const CF3: Cfg = { C: [200, 800], B: [744, 800], A: [200, 392], I: [336, 664], ri: 136 };
const mix = (a: Cfg, b: Cfg, t: number): Cfg => ({ C: lerp(a.C, b.C, t), B: lerp(a.B, b.B, t), A: lerp(a.A, b.A, t), I: lerp(a.I, b.I, t), ri: a.ri + (b.ri - a.ri) * t });
// to-scale touch points: on CA, on CB, on AB
const TL: Pt = [200, 632];
const TB: Pt = [368, 800];
const TH: Pt = [483.9, 510.3];
const O1 = CF1.I;

const Fig: React.FC<{ cfg: Cfg; circ?: number; glow?: number; triFill?: number; circOp?: number }> = ({ cfg, circ = 1, glow = 0, triFill = 0, circOp = 1 }) => {
  const { C: c, B, A, I, ri } = cfg;
  const s = 28;
  const r = ri * circ;
  return (
    <g>
      <polygon points={pts(c, B, A)} fill={GRN} fillOpacity={0.16 * triFill} />
      {r > 0.5 && <circle cx={I[0]} cy={I[1]} r={r} fill={GRN} fillOpacity={0.12 * circOp} />}
      {glow > 0 && r > 0.5 && <circle cx={I[0]} cy={I[1]} r={r} fill="none" stroke={GRN} strokeWidth={18} opacity={glow} />}
      {r > 0.5 && <circle cx={I[0]} cy={I[1]} r={r} fill="none" stroke={GRN_D} strokeWidth={6} opacity={circOp} />}
      <polygon points={pts(c, B, A)} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M ${c[0] + s} ${c[1]} L ${c[0] + s} ${c[1] - s} L ${c[0]} ${c[1] - s}`} fill="none" stroke={INK} strokeWidth={5} />
    </g>
  );
};

// leg labels: positions for each figure
const LAB0 = { a: [145, 550] as Pt, b: [530, 765] as Pt };
const LAB1 = { a: [140, 520] as Pt, b: [640, 762] as Pt };
const LAB3 = { a: [140, 596] as Pt, b: [560, 762] as Pt };
const LegLabels: React.FC<{ a: string; b: string; start: number; end?: number; t?: number; to?: typeof LAB1; from?: typeof LAB0; size?: number }> = ({ a, b, start, end, t = 0, to = LAB1, from = LAB0, size = 50 }) => (
  <>
    <Lbl p={lerp(from.a, to.a, t)} text={a} start={start} end={end} size={size} color={RED} />
    <Lbl p={lerp(from.b, to.b, t)} text={b} start={start} end={end} size={size} color={RED} />
  </>
);
const NotToScale: React.FC<{ start?: number; end?: number }> = ({ start = 0, end }) => (
  <Tx x={200} y={775} start={start} end={end} size={36} weight={800} color={C.muted} w={320}>not to scale</Tx>
);

const CH = ['3', '6', '9', '10', '12'];
const Chs: React.FC<{ x: number; y: number; w: number; start: number; gap?: number; size?: number; glow?: number }> = ({ x, y, w, start, gap = 0, size = 44, glow = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * gap, 10), background: C.card, borderRadius: 18, padding: '8px 20px', fontSize: size, fontWeight: 800, boxShadow: i === glow ? `0 0 0 6px ${C.green}, 0 4px 14px rgba(30,40,80,0.1)` : '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center' }}>
          <span style={{ color: C.muted, fontSize: size * 0.75, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

/** The question card: spans carry the line (0, 1, 2) that highlights them. */
const SEGS: [string, number][] = [
  ['A circle is drawn inside a right triangle with ', -1],
  ['legs 20 and 21', 0],
  [', ', -1],
  ['touching all three sides', 1],
  ['. ', -1],
  ['What is the radius of the circle?', 2],
];
const Prompt: React.FC<{ x: number; y: number; w: number; size: number; hi?: number[]; start?: number }> = ({ x, y, w, size, hi = [0, 0, 0], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '22px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start, 8) }}>
      {SEGS.map(([t, g], i) => (
        <span key={i} style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${(g >= 0 ? hi[g] : 0) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px', margin: '0 -4px' }}>{t}</span>
      ))}
    </div>
  );
};
const cur = (f: number, scene: Scene, i: number) => F(f, at(scene, i, 0), 8) * (1 - F(f, i + 1 < scene.lines.length ? at(scene, i + 1, 0) : scene.frames, 8));
const pulse = (f: number) => 0.5 + 0.5 * Math.sin(f / 5);

/** A radius drawn from the centre in direction angle (off-scale figure, not to a touch point). */
const R0_TIP: Pt = [CF0.I[0] + 117.5 * 0.95, CF0.I[1] - 117.5 * 0.31];

/** A leftover swings about corner `pivot` from angle a0 to a1 (degrees, screen), length len. */
const Swing: React.FC<{ pivot: Pt; len: number; a0: number; a1: number; color: string; start: number; dur?: number; end?: number }> = ({ pivot, len, a0, a1, color, start, dur = 40, end }) => {
  const f = useCurrentFrame();
  const o = F(f, start - 6, 6) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (o <= 0) return null;
  const a = ((a0 + (a1 - a0) * F(f, start, dur)) * Math.PI) / 180;
  return <line x1={pivot[0]} y1={pivot[1]} x2={pivot[0] + len * Math.cos(a)} y2={pivot[1] + len * Math.sin(a)} stroke={color} strokeWidth={14} strokeLinecap="round" opacity={o} />;
};
// along the long side (to scale): A to B direction
const UAB = unit(CF1.A, CF1.B);
const pAB = (d: number): Pt => [CF1.A[0] + UAB[0] * d, CF1.A[1] + UAB[1] * d];
const pBA = (d: number): Pt => [CF1.B[0] - UAB[0] * d, CF1.B[1] - UAB[1] * d];
const OUT: Pt = [0.6896, -0.7241]; // outward normal of the long side

// ---------------------------------------------------------------- scenes
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = F(f, 8, 60);
  return (
    <>
    <Stage>
      <Fig cfg={CF0} circ={g} />
      {g < 0.05 && F(f, 0, 6) > 0 && <circle cx={CF0.I[0]} cy={CF0.I[1]} r={10} fill={GRN_D} />}
      <Seg a={CF0.I} b={R0_TIP} color={VIO} w={9} start={70} />
      <Lbl p={[CF0.I[0] + 8, CF0.I[1] - 52]} text="?" start={72} size={60} color={RED} />
    </Stage>
    <NotToScale />
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = [0, 1, 2].map((i) => cur(f, scene, i + 1));
  const pu = pulse(f);
  const { A, B, C: Cc } = CF0;
  return (
    <>
      <Stage>
        <Fig cfg={CF0} glow={hi[1] * 0.5 * pu} />
        <Seg a={Cc} b={A} color={AMB} w={14} start={-5} dur={1} o={hi[0] * pu * 0.9} />
        <Seg a={Cc} b={B} color={AMB} w={14} start={-5} dur={1} o={hi[0] * pu * 0.9} />
        <Seg a={Cc} b={A} color={AMB} w={14} start={-5} dur={1} o={hi[1] * pu * 0.9} />
        <Seg a={Cc} b={B} color={AMB} w={14} start={-5} dur={1} o={hi[1] * pu * 0.9} />
        <Seg a={A} b={B} color={AMB} w={14} start={-5} dur={1} o={hi[1] * pu * 0.9} />
        <LegLabels a="20" b="21" start={at(scene, 1, 0.6)} />
      </Stage>
      <NotToScale />
      <Prompt x={1000} y={150} w={880} size={40} hi={hi} start={at(scene, 1, 0)} />
      <Chs x={1000} y={560} w={880} start={at(scene, 3, 0.38)} gap={28} />
    </>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pu = pulse(f);
  const { C: Cc, A, B, I } = CF0;
  const l0 = cur(f, scene, 0), l1 = cur(f, scene, 1);
  return (
    <>
      <Stage>
        <Fig cfg={CF0} glow={l1 * 0.4 * pu} />
        <Seg a={Cc} b={A} color={AMB} w={14} start={-5} dur={1} o={l0 * pu} />
        <Seg a={Cc} b={B} color={AMB} w={14} start={-5} dur={1} o={l0 * pu} />
        <LegLabels a="20" b="21" start={0} />
        <Seg a={I} b={R0_TIP} color={VIO} w={10} start={at(scene, 1, 0.45)} />
        <Lbl p={[I[0] + 8, I[1] - 52]} text="?" start={at(scene, 1, 0.45)} size={60} color={RED} />
      </Stage>
      <NotToScale />
      <Prompt x={1000} y={130} w={880} size={32} />
      <Chip x={1000} y={400} start={at(scene, 0, 0.55)} size={46}><span style={{ color: GRN_D }}>✓</span> legs: 20 and 21</Chip>
      <Chip x={1000} y={490} start={at(scene, 1, 0.45)} size={46} color={RED}>radius: ?</Chip>
      <Chs x={1000} y={680} w={880} start={0} size={38} />
    </>
  );
};

const TryFig: React.FC<{ a: string; b: string; children?: React.ReactNode }> = ({ a, b, children }) => (
  <>
  <Tx x={100} y={640} start={0} size={36} weight={800} color={C.muted} w={320}>not to scale</Tx>
  <Stage>
    <g transform="translate(-24 152) scale(0.62)">
      <Fig cfg={CF0} />
      <LegLabels a={a} b={b} start={0} size={64} />
      {children}
    </g>
  </Stage>
  </>
);

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <TryFig a="20" b="21" />
    <Prompt x={60} y={125} w={1800} size={42} />
    <Chs x={640} y={390} w={680} start={0} size={42} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- solution 1: matching pieces
export const Long: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t = F(f, 8, 30);
  const cfg = mix(CF0, CF1, t);
  const { A, B } = cfg;
  const hl = cur(f, scene, 0);
  const pu = pulse(f);
  return (
    <>
      <Stage>
        <Fig cfg={cfg} circOp={0.6} />
        <Seg a={A} b={B} color={AMB} w={14} start={-5} dur={1} o={hl * (0.5 + 0.5 * pu)} />
        <LegLabels a="20" b="21" start={0} t={t} />
        <Lbl p={off(mid(CF1.A, CF1.B), 62 * OUT[0] + 8, 62 * OUT[1])} text="29" start={L(3, 0.72)} size={54} color={AMB} />
      </Stage>
      <Tx x={1000} y={150} start={L(0, 0.35)} size={52} weight={900} color={AMB} w={860}>the long side?</Tx>
      <Eq x={1000} y={265} start={L(1, 0.4)} tex={'20^2 + 21^2'} />
      <Eq x={1000} y={380} start={L(2, 0.1)} tex={'400 + 441 = 841'} />
      <Eq x={1000} y={495} start={L(3, 0.1)} tex={'29 \\times 29 = 841'} />
    </>
  );
};

export const Pieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = CF1.A, B = CF1.B, Cc = CF1.C;
  const sw = L(6, 0.3);
  return (
    <>
      <Stage>
        <Fig cfg={CF1} />
        <Dot p={TL} start={L(0, 0.25)} color={VIO} />
        <Dot p={TB} start={L(0, 0.45)} color={VIO} />
        <Dot p={TH} start={L(0, 0.65)} color={VIO} />
        <Seg a={O1} b={TL} color={VIO} w={9} start={L(0, 0.3)} />
        <Seg a={O1} b={TB} color={VIO} w={9} start={L(0, 0.5)} />
        <RA2 p={TL} u={[1, 0]} v={[0, 1]} start={L(1, 0.1)} />
        <RA2 p={TB} u={[0, -1]} v={[-1, 0]} start={L(1, 0.2)} />
        <Fill p={[Cc, TB, O1, TL]} color={VIO} start={L(1, 0.5)} a={0.22} />
        {/* line 2: the two pieces at C are r */}
        <Seg a={Cc} b={TL} color={VIO} w={14} start={L(2, 0.25)} />
        <Seg a={Cc} b={TB} color={VIO} w={14} start={L(2, 0.35)} />
        <Lbl p={[150, 716]} text="r" start={L(2, 0.3)} size={50} color={VIO} />
        <Lbl p={[284, 757]} text="r" start={L(2, 0.4)} size={50} color={VIO} />
        {/* line 3: leftovers */}
        <Seg a={TL} b={A} color={BLU} w={14} start={L(3, 0.4)} />
        <Seg a={TB} b={B} color={AMB} w={14} start={L(3, 0.6)} />
        <Lbl p={[98, 436]} text="20 − r" start={L(3, 0.45)} size={44} color={BLU} />
        <Lbl p={[578, 757]} text="21 − r" start={L(3, 0.65)} size={44} color={AMB} />
        {/* line 4: equal pieces from each corner */}
        <Seg a={A} b={TH} color={BLU} w={7} dash="14 10" start={L(4, 0.2)} />
        <Seg a={B} b={TH} color={AMB} w={7} dash="14 10" start={L(4, 0.5)} />
        <Tick a={TL} b={A} start={L(4, 0.25)} color={BLU} n={1} />
        <Tick a={A} b={TH} start={L(4, 0.3)} color={BLU} n={1} />
        <Tick a={TB} b={B} start={L(4, 0.55)} color={AMB} n={2} />
        <Tick a={B} b={TH} start={L(4, 0.6)} color={AMB} n={2} />
        {/* line 5: mirror lines */}
        <Seg a={A} b={O1} color={INK} w={5} dash="14 10" start={L(5, 0.35)} />
        <Seg a={B} b={O1} color={INK} w={5} dash="14 10" start={L(5, 0.7)} />
        {/* line 6: both leftovers swing onto the long side */}
        <Swing pivot={A} len={392} a0={90} a1={43.6} color={BLU} start={sw} />
        <Swing pivot={B} len={420} a0={180} a1={223.6} color={AMB} start={sw} />
      </Stage>
      <Tx x={1000} y={150} start={L(2, 0.3)} size={48} weight={900} color={VIO} w={860}>piece = radius = r</Tx>
      <Eq x={1000} y={245} start={L(3, 0.45)} tex={'20 - r'} color={BLU} />
      <Eq x={1000} y={340} start={L(3, 0.65)} tex={'21 - r'} color={AMB} />
      <Tx x={1000} y={450} start={L(4, 0.15)} size={44} weight={800} w={860}>two equal pieces from each corner</Tx>
      <Tx x={1000} y={540} start={L(5, 0.2)} size={44} weight={800} w={860}>the line to the center is a mirror</Tx>
      <Tx x={1000} y={630} start={L(6, 0.2)} size={44} weight={900} color={GRN_D} w={860}>they fold onto the long side</Tx>
      {f < 0 && null}
    </>
  );
};

export const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = CF1.A, B = CF1.B;
  const reveal = L(2, 0.3);
  const done = endOf(scene, 2);
  return (
    <>
      <Stage>
        <Fig cfg={CF1} />
        <Dot p={TH} start={-5} color={VIO} />
        <Seg a={A} b={TH} color={BLU} w={14} start={-5} dur={1} />
        <Seg a={B} b={TH} color={AMB} w={14} start={-5} dur={1} />
        <Lbl p={off(mid(A, B), 62 * OUT[0] + 8, 62 * OUT[1])} text="29" start={-5} size={54} color={AMB} />
      </Stage>
      <Eq x={1000} y={150} start={L(0, 0.05)} tex={'(20 - r) + (21 - r) = 41 - 2r'} size={50} />
      <Eq x={1000} y={265} start={L(0, 0.6)} tex={'41 - 2r = 29'} />
      <Eq x={1000} y={380} start={L(1, 0.05)} tex={'2r = 41 - 29 = 12'} />
      <Chip x={1560} y={394} start={L(1, 0.5)} size={44} color={VIO}>half</Chip>
      <Eq x={1000} y={495} start={L(1, 0.65)} end={reveal} tex={'r = {?}'} color={C.muted} />
      <Eq x={1000} y={495} start={reveal} tex={'r = 6'} color={C.green} />
      <Burst x={1500} y={640} start={done} seed={7} />
      <Badge x={1000} y={620} start={done}>6</Badge>
      <Chs x={1000} y={780} w={880} start={done} size={36} glow={f >= done ? 1 : -1} />
    </>
  );
};

// ---------------------------------------------------------------- solution 2: three slices
export const Slices: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = CF1.A, B = CF1.B, Cc = CF1.C;
  const mdr = (p: Pt): Pt => mid(O1, p);
  return (
    <>
      <Stage>
        <Fig cfg={CF1} triFill={F(f, L(0, 0.55), 14) * (1 - F(f, L(1, 0.2), 10))} />
        <Fill p={[O1, B, Cc]} color={BLU} start={L(1, 0.3)} a={0.28} />
        <Fill p={[O1, Cc, A]} color={AMB} start={L(1, 0.4)} a={0.3} />
        <Fill p={[O1, A, B]} color={VIO} start={L(1, 0.5)} a={0.26} />
        <Seg a={O1} b={A} color={INK} w={6} start={L(1, 0.3)} />
        <Seg a={O1} b={B} color={INK} w={6} start={L(1, 0.4)} />
        <Seg a={O1} b={Cc} color={INK} w={6} start={L(1, 0.5)} />
        <Seg a={Cc} b={A} color={AMB} w={13} start={L(2, 0.1)} end={L(2, 0.38)} />
        <Seg a={Cc} b={B} color={AMB} w={13} start={L(2, 0.38)} end={L(2, 0.66)} />
        <Seg a={A} b={B} color={AMB} w={13} start={L(2, 0.66)} end={L(3, 0)} />
        <Seg a={O1} b={TL} color={INK} w={9} start={L(2, 0.5)} />
        <Seg a={O1} b={TB} color={INK} w={9} start={L(2, 0.6)} />
        <Seg a={O1} b={TH} color={INK} w={9} start={L(2, 0.7)} />
        <Lbl p={off(mdr(TL), 0, -40)} text="r" start={L(2, 0.55)} size={46} color={VIO} />
        <Lbl p={off(mdr(TB), 38, 0)} text="r" start={L(2, 0.65)} size={46} color={VIO} />
        <Lbl p={off(mdr(TH), 38, -10)} text="r" start={L(2, 0.75)} size={46} color={VIO} />
      </Stage>
      <Eq x={1000} y={120} start={L(0, 0.55)} tex={'\\dfrac{1}{2} \\times 20 \\times 21 = 210'} />
      <Tx x={1000} y={265} start={L(1, 0.3)} size={40} weight={900} color={VIO} w={860}>3 slices · base: a side · height: r</Tx>
      <Eq x={1000} y={345} start={L(3, 0.5)} tex={'20 + 21 + 29 = 70'} />
      <Eq x={1000} y={455} start={L(4, 0.35)} tex={'\\dfrac{1}{2} \\times 70 \\times r = 35r'} />
      <Eq x={1000} y={620} start={L(5, 0.4)} tex={'210 \\div 35 = 6'} color={C.green} />
      <Tx x={1500} y={622} start={L(5, 0.75)} size={70} weight={900} color={C.green} w={120}>✓</Tx>
      <Chip x={1000} y={740} start={L(6, 0.1)} size={42} bg={GRN} color="#fff">Know all three sides? Use slices</Chip>
    </>
  );
};

// ---------------------------------------------------------------- traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = CF1.A, B = CF1.B;
  const hlC = F(f, L(2, 0.1), 8) * (1 - F(f, L(3, 0), 8));
  const e4 = L(4, 0.3);
  return (
    <>
      <Stage>
        <Fig cfg={CF1} circOp={0.7} />
        {/* E: the diameter */}
        <Seg a={TL} b={[536, 632]} color={RED} w={11} start={L(0, 0.3)} end={L(1, 0)} />
        <Lbl p={[368, 590]} text="2r" start={L(0, 0.3)} end={L(1, 0)} size={50} color={RED} />
        {/* C: long side minus the short leg */}
        <Seg a={A} b={B} color={AMB} w={14} start={-5} dur={1} o={hlC * 0.9} />
        <Seg a={CF1.C} b={A} color={BLU} w={14} start={-5} dur={1} o={hlC * 0.9} />
        <Lbl p={off(mid(A, B), 62 * OUT[0] + 8, 62 * OUT[1])} text="29" start={L(2, 0.5)} end={L(3, 0)} size={54} color={AMB} />
        <Lbl p={[140, 520]} text="20" start={L(2, 0.7)} end={L(3, 0)} size={54} color={BLU} />
        {/* line 3: r = 9, the leftovers 11 and 12 fail to meet */}
        <Seg a={A} b={pAB(308)} color={BLU} w={16} start={L(3, 0.35)} end={L(4, 0.1)} />
        <Seg a={B} b={pBA(336)} color={AMB} w={16} start={L(3, 0.45)} end={L(4, 0.1)} />
        <Seg a={pAB(308)} b={pBA(336)} color={RED} w={16} dash="6 12" start={L(3, 0.75)} end={L(4, 0.1)} />
        {/* line 4: r = 10, leftovers 10 and 11, a wider gap */}
        <Seg a={A} b={pAB(280)} color={BLU} w={16} start={L(4, 0.45)} />
        <Seg a={B} b={pBA(308)} color={AMB} w={16} start={L(4, 0.55)} />
        <Seg a={pAB(280)} b={pBA(308)} color={RED} w={16} dash="6 12" start={L(4, 0.8)} />
        {e4 < 0 && null}
      </Stage>
      <TrapRow y={130} letter="E" tex={'2r = 12'} tag="the diameter" start={L(0, 0.2)} tagStart={L(0, 0.5)} />
      <TrapRow y={235} letter="A" tex={'12 \\div 4 = 3'} tag="÷ 4, not ÷ 2" start={L(1, 0.2)} tagStart={L(1, 0.5)} />
      <TrapRow y={340} letter="C" tex={'29 - 20 = 9'} tag="long − short" start={L(2, 0.2)} tagStart={L(2, 0.5)} />
      <Eq x={1000} y={445} start={L(3, 0.45)} tex={'11 + 12 = 23 \\ne 29'} color={RED} />
      <TrapRow y={555} letter="D" tex={'20 \\div 2 = 10'} tag="half of 20" start={L(4, 0.05)} tagStart={L(4, 0.2)} />
      <Eq x={1000} y={665} start={L(4, 0.55)} tex={'10 + 11 = 21 \\ne 29'} color={RED} />
    </>
  );
};

// ---------------------------------------------------------------- the variant
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const hi = cur(f, scene, 1);
  return (
    <>
      <Stage>
        <Fig cfg={CF0} glow={hi * 0.5 * pulse(f)} />
        <LegLabels a="24" b="32" start={L(0, 0.6)} />
        <Seg a={CF0.I} b={R0_TIP} color={VIO} w={10} start={L(1, 0.5)} />
        <Lbl p={[CF0.I[0] + 8, CF0.I[1] - 52]} text="?" start={L(1, 0.5)} size={60} color={RED} />
      </Stage>
      <NotToScale />
      <Tx x={1000} y={200} start={L(0, 0.3)} size={56} weight={900} w={860}>legs 24 and 32</Tx>
      <Tx x={1000} y={300} start={L(1, 0.05)} size={46} weight={800} w={860}>a circle inside, touching all 3 sides</Tx>
      <Tx x={1000} y={420} start={L(1, 0.55)} size={70} weight={900} color={RED} w={860}>radius = ?</Tx>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <TryFig a="24" b="32" />
    <Tx x={60} y={150} start={0} size={56} weight={900} w={1800}>Legs 24 and 32. A circle inside touches all 3 sides.</Tx>
    <Tx x={660} y={400} start={0} size={64} weight={900} color={RED} w={600}>radius = ?</Tx>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t = F(f, 6, 30);
  const cfg = mix(CF0, CF3, t);
  const { A, B, I } = CF3;
  const reveal = L(3, 0.3);
  const done = endOf(scene, 3);
  return (
    <>
      <Stage>
        <Fig cfg={cfg} />
        <LegLabels a="24" b="32" start={0} t={t} to={LAB3} />
        <Lbl p={off(mid(A, B), 55 * 0.6 + 6, -55 * 0.8)} text="40" start={L(1, 0.85)} size={54} color={AMB} />
        <Seg a={I} b={[I[0], I[1] + CF3.ri]} color={VIO} w={9} start={L(3, 0.2)} />
        <Lbl p={[I[0] + 38, I[1] + 70]} text="8" start={reveal} size={50} color={GRN_D} />
      </Stage>
      <Eq x={1000} y={110} start={L(0, 0.2)} tex={'24^2 = 576'} />
      <Eq x={1000} y={205} start={L(0, 0.65)} tex={'32^2 = 1024'} />
      <Eq x={1000} y={300} start={L(1, 0.1)} tex={'576 + 1024 = 1600 = 40 \\times 40'} size={50} />
      <Eq x={1000} y={405} start={L(2, 0.1)} tex={'24 + 32 = 56'} />
      <Eq x={1000} y={500} start={L(2, 0.4)} tex={'56 - 40 = 16'} />
      <Chip x={1480} y={508} start={L(2, 0.75)} size={42} color={VIO}>half</Chip>
      <Eq x={1000} y={595} start={L(2, 0.8)} end={reveal} tex={'r = {?}'} color={C.muted} />
      <Eq x={1000} y={595} start={reveal} tex={'r = 8'} color={C.green} />
      <Burst x={1500} y={720} start={done} seed={11} />
      <Badge x={1000} y={705} start={done}>8</Badge>
    </>
  );
};

// ---------------------------------------------------------------- recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const U = 15; // px per unit
  const x0 = 120;
  const seg = (a: number, b: number, y: number, color: string, text: string, start: number) => {
    const o = F(f, start, 14);
    return (
      <div style={{ position: 'absolute', left: x0 + a * U, top: y, width: (b - a) * U - 6, height: 100, borderRadius: 20, background: color, opacity: o, transform: `translateY(${(1 - o) * 20}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 52, fontWeight: 900 }}>{text}</div>
    );
  };
  return (
    <>
      <Tx x={x0} y={130} start={L(0, 0.1)} size={40} weight={800} color={C.muted} w={760}>the two legs</Tx>
      {seg(0, 20, 190, BLU, '20', L(0, 0.15))}
      {seg(20, 41, 190, AMB, '21', L(0, 0.25))}
      <Tx x={x0} y={340} start={L(0, 0.45)} size={40} weight={800} color={C.muted} w={760}>long side + two radii</Tx>
      {seg(0, 29, 400, GRN_D, '29', L(0, 0.5))}
      {seg(29, 35, 400, VIO, 'r', L(0, 0.6))}
      {seg(35, 41, 400, VIO, 'r', L(0, 0.65))}
      <Eq x={1000} y={260} start={L(0, 0.7)} tex={'\\text{legs} = \\text{long side} + 2r'} size={54} />
      <Chip x={1000} y={400} start={L(1, 0.15)} size={46} color={BLU}>1 · add the legs</Chip>
      <Chip x={1000} y={500} start={L(1, 0.45)} size={46} color={RED}>2 · take away the long side</Chip>
      <Chip x={1000} y={600} start={L(1, 0.7)} size={46} color={GRN_D}>3 · halve the rest</Chip>
      <SignOff start={L(2, 0.1)} text="Happy drawing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-long': Long,
  'sol1-pieces': Pieces,
  'sol1-solve': Solve,
  sol2: Slices,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale triangle with 20, 21 and "?" on a radius. No touch points, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Tuck It</span>, <span key="b" style={{ color: RED }}>In!</span>]}>
    <svg viewBox="90 330 860 450" style={{ width: '100%', height: '100%' }}>
      <Fig cfg={CF0} />
      <Seg a={CF0.I} b={R0_TIP} color={VIO} w={12} start={-20} />
      <Lbl p={[CF0.I[0] + 8, CF0.I[1] - 55]} text="?" start={-20} size={78} color={RED} />
      <LegLabels a="20" b="21" start={-20} size={66} />
    </svg>
  </ThumbFrame>
);
void NUNITO;
void range;
void pop;
void Audio;
void Sequence;
