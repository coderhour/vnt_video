import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import WORDS from './words.json';


export const SLUG = '2026-11-19-two-circles-right-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary;
const GRN_D = '#0a9e68';
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const GRAY = '#d9d9d9';
const INK = '#333333';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

/** Frame (scene-relative) of the nth occurrence of `word` in line i, from the WAV word timing; falls back to fraction `fb` of the line. */
const W = (scene: Scene, i: number, word: string, nth = 0, fb = 0.5): number => {
  const list = ((WORDS as unknown as Record<string, [string, number][]>)[`${scene.id}:${i}`] ?? []).filter((w) => w[0] === word.toLowerCase());
  const hit = list[nth];
  return hit ? scene.lines[i].from + hit[1] : at(scene, i, fb);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const endOf = (scene: Scene, i: number): number => {
  const list = (WORDS as unknown as Record<string, [string, number][]>)[`${scene.id}:${i}`] ?? [];
  const last = list[list.length - 1];
  void last;
  return scene.lines[i].from + scene.lines[i].frames - 8;
};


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


// ---------------------------------------------------------------- geometry (screen coords; maths y is up)
type Cfg = { C: Pt; B: Pt; A: Pt; I: Pt; ri: number; M: Pt; R: number };
const P2 = (ox: number, oy: number, u: number) => ([x, y]: Pt): Pt => [ox + u * x, oy - u * y];
// F0: OFF-scale 3 : 2 legs (never the real 24 : 10)
const S0 = P2(380, 635, 160);
const CF0: Cfg = { C: S0([0, 0]), B: S0([3, 0]), A: S0([0, 2]), I: S0([0.6972, 0.6972]), ri: 0.6972 * 160, M: S0([1.5, 1]), R: 1.8028 * 160 };
// F1: the true 24-10-26 triangle, 25 px per unit
const S1 = P2(320, 600, 25);
const CF1: Cfg = { C: S1([0, 0]), B: S1([24, 0]), A: S1([0, 10]), I: S1([4, 4]), ri: 100, M: S1([12, 5]), R: 325 };
// F3: the variant's true 12-16-20 triangle
const S3 = P2(420, 625, 25);
const CF3: Cfg = { C: S3([0, 0]), B: S3([16, 0]), A: S3([0, 12]), I: S3([4, 4]), ri: 100, M: S3([8, 6]), R: 250 };
const mix = (a: Cfg, b: Cfg, t: number): Cfg => ({
  C: lerp(a.C, b.C, t), B: lerp(a.B, b.B, t), A: lerp(a.A, b.A, t), I: lerp(a.I, b.I, t), ri: a.ri + (b.ri - a.ri) * t, M: lerp(a.M, b.M, t), R: a.R + (b.R - a.R) * t,
});
const PT = {
  C: CF1.C, B: CF1.B, A: CF1.A, I: CF1.I, M: CF1.M,
  P: S1([4, 0]), Q: S1([0, 4]), T: S1([5.538, 7.692]), Cp: S1([24, 10]),
};
const unit = (a: Pt, b: Pt): Pt => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
const pts = (...p: Pt[]) => p.map((q) => q.join(',')).join(' ');

/** The triangle + both circles. `cfg` morphs between figures. */
const Fig: React.FC<{ cfg: Cfg; big?: number; small?: number; bigGlow?: number; smallGlow?: number; triFill?: number; triColor?: string; right?: boolean }> = ({
  cfg, big = 1, small = 1, bigGlow = 0, smallGlow = 0, triFill = 0, triColor = GRN, right = true,
}) => {
  const { C: c, B, A, I, ri, M, R } = cfg;
  const s = 28;
  return (
    <g>
      <circle cx={M[0]} cy={M[1]} r={R} fill={VIO} fillOpacity={0.06 * big} />
      <polygon points={pts(c, B, A)} fill={triColor} fillOpacity={0.18 * triFill} />
      <circle cx={I[0]} cy={I[1]} r={ri} fill={GRN} fillOpacity={0.1 * small} />
      {bigGlow > 0 && <circle cx={M[0]} cy={M[1]} r={R} fill="none" stroke={VIO} strokeWidth={18} opacity={bigGlow} />}
      {smallGlow > 0 && <circle cx={I[0]} cy={I[1]} r={ri} fill="none" stroke={GRN} strokeWidth={18} opacity={smallGlow} />}
      <circle cx={M[0]} cy={M[1]} r={R} fill="none" stroke={VIO} strokeWidth={6} opacity={big} />
      <circle cx={I[0]} cy={I[1]} r={ri} fill="none" stroke={GRN_D} strokeWidth={6} opacity={small} />
      <polygon points={pts(c, B, A)} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {right && <path d={`M ${c[0] + s} ${c[1]} L ${c[0] + s} ${c[1] - s} L ${c[0]} ${c[1] - s}`} fill="none" stroke={INK} strokeWidth={5} />}
    </g>
  );
};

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

/** Labels for the off-scale first figure. */
const Fig0Labels: React.FC<{ a: number; b: number; end?: number }> = ({ a, b, end }) => {
  const f = useCurrentFrame();
  const oB = F(f, b, 10) * (end === undefined ? 1 : 1 - F(f, end, 8));
  return (
    <>
      <Lbl p={[175, 232]} text="area 169π" start={a} end={end} color={VIO} size={46} />
      <Seg a={[262, 262]} b={[392, 286]} color={VIO} w={4} start={a} end={end} o={0.8} />
      <Seg a={[560, 704]} b={[548, 622]} color={GRN_D} w={4} start={b} end={end} o={0.8} />
      <Lbl p={[560, 735]} text="area 16π" start={b} end={end} color={GRN_D} size={46} />
      {oB < 0 && null}
    </>
  );
};

const CH = ['60', '104', '120', '136', '240'];
const Chs: React.FC<{ x: number; y: number; w: number; start: number; size?: number; glow?: number; strike?: number }> = ({ x, y, w, start, size = 44, glow = -1, strike }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start + i * 3, 10), background: C.card, borderRadius: 18, padding: '8px 20px', fontSize: size, fontWeight: 800, boxShadow: i === glow ? `0 0 0 6px ${C.green}, 0 4px 14px rgba(30,40,80,0.1)` : '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center' }}>
          <span style={{ color: C.muted, fontSize: size * 0.75, marginRight: 10 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
      {strike === undefined && null}
    </div>
  );
};

/** The question card: spans carry the line (0, 1, 2) that highlights them. */
const SEGS: [string, number][] = [
  ['A right triangle has ', -1],
  ['a circle through its three corners', 0],
  [' with area ', -1],
  ['169π', 0],
  [' and ', -1],
  ['a circle inside it, touching all three sides,', 1],
  [' with area ', -1],
  ['16π', 1],
  ['. ', -1],
  ['What is the area of the triangle?', 2],
];
const Prompt: React.FC<{ x: number; y: number; w: number; size: number; hi?: number[]; start?: number }> = ({ x, y, w, size, hi = [0, 0, 0], start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '22px 30px', fontSize: size, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start, 8) }}>
      {SEGS.map(([t, g], i) => (
        <span key={i} style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${(g >= 0 ? hi[g] : 0) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone', padding: '0 4px' }}>{t}</span>
      ))}
    </div>
  );
};
const cur = (f: number, scene: Scene, i: number) => F(f, at(scene, i, 0), 8) * (1 - F(f, i + 1 < scene.lines.length ? at(scene, i + 1, 0) : scene.frames, 8));
const Strike: React.FC<{ x1: number; x2: number; y: number; start: number; w?: number }> = ({ x1, x2, y, start, w = 10 }) => {
  const f = useCurrentFrame();
  const p = F(f, start, 10);
  if (p <= 0) return null;
  return <div style={{ position: 'absolute', left: x1, top: y - w / 2, width: (x2 - x1) * p, height: w, borderRadius: w, background: RED }} />;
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

// ---------------------------------------------------------------- scenes
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(f / 5);
  const chipAt = W(scene, 0, 'choice', 0, 0.2);
  const notAt = W(scene, 0, 'not', 0, 0.8);
  const o = F(f, chipAt, 8);
  const sc = 0.9 + 0.1 * pop(f, chipAt);
  return (
    <>
      <Stage>
        <Fig cfg={CF0} bigGlow={F(f, 8, 10) * 0.3 * pulse} smallGlow={F(f, 8, 10) * 0.3 * (1 - pulse)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1080, top: 380, display: 'flex', alignItems: 'center', gap: 30, opacity: o, transform: `scale(${sc})`, transformOrigin: 'left center' }}>
        <div style={{ background: '#fff', borderRadius: 28, padding: '14px 40px', fontSize: 104, fontWeight: 900, boxShadow: `0 0 0 8px rgba(239,67,67,${0.25 + 0.2 * pulse}), 0 10px 30px rgba(30,40,80,0.12)` }}>
          <span style={{ color: C.muted, fontSize: 74, marginRight: 18 }}>E</span>240
        </div>
        <div style={{ fontSize: 110, fontWeight: 900, color: RED, opacity: 1 - F(f, notAt, 6) }}>?</div>
      </div>
      <Strike x1={1070} x2={1500} y={455} start={notAt} w={14} />
    </>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = [0, 1, 2].map((i) => cur(f, scene, i));
  const pul = 0.5 + 0.5 * Math.sin(f / 5);
  return (
    <>
      <Stage>
        <Fig cfg={CF0} bigGlow={hi[0] * 0.5 * pul} smallGlow={hi[1] * 0.5 * pul} triFill={hi[2]} />
        <Fig0Labels a={at(scene, 0, 0.2)} b={at(scene, 1, 0.2)} />
      </Stage>
      <Prompt x={1000} y={150} w={880} size={40} hi={hi} />
      <Chs x={1000} y={560} w={880} start={6} />
    </>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = (a: number) => F(f, a, 10);
  return (
    <>
      <Stage>
        <Fig cfg={CF0} />
        <Fig0Labels a={0} b={0} />
        <Lbl p={[650, 429]} text="?" start={W(scene, 1, 'but', 0, 0.4)} size={56} color={RED} />
        <Lbl p={[790, 672]} text="?" start={W(scene, 1, 'but', 0, 0.4)} size={56} color={RED} />
        <Lbl p={[335, 475]} text="?" start={W(scene, 1, 'but', 0, 0.4)} size={56} color={RED} />
      </Stage>
      <Prompt x={1000} y={130} w={880} size={32} />
      <Chip x={1000} y={400} start={W(scene, 1, 'areas', 0, 0.2)} size={44}><span style={{ color: GRN_D }}>✓</span> big circle: 169π</Chip>
      <Chip x={1000} y={485} start={W(scene, 1, 'circles', 0, 0.3)} size={44}><span style={{ color: GRN_D }}>✓</span> small circle: 16π</Chip>
      <Chip x={1000} y={570} start={W(scene, 1, 'not', 0, 0.6)} size={44} color={RED}>sides: ?</Chip>
      <Tx x={1000} y={665} start={at(scene, 2, 0.05)} size={48} weight={900} w={880}>circles → lengths → area = <span style={{ color: GRN_D }}>?</span></Tx>
      <Chs x={1000} y={760} w={880} start={0} size={36} />
      {q(0) < 0 && null}
    </>
  );
};

const TryFig: React.FC<{ cfg: Cfg; children?: React.ReactNode }> = ({ cfg, children }) => (
  <Stage>
    <g transform={`translate(${420 - 620 * 0.62} ${560 - 475 * 0.62}) scale(0.62)`}>
      <Fig cfg={cfg} />
      {children}
    </g>
  </Stage>
);

export const Try1: SceneComponent = ({ scene }) => (
  <>
    <TryFig cfg={CF0}>
      <Fig0Labels a={0} b={0} />
    </TryFig>
    <Prompt x={60} y={125} w={1800} size={42} />
    <Chs x={660} y={390} w={560} start={0} size={42} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- solution 1: circles to lengths
export const Radii: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string, n = 0, fb = 0.5) => W(scene, i, word, n, fb);
  const t = F(f, 12, 30);
  const cfg = mix(CF0, CF1, t);
  const { M, A, B, C: Cc, I } = PT;
  const Cp = PT.Cp;
  // L3: the copy spins half a turn about M
  const spin = F(f, w(3, 'spin', 0, 0.4), 45);
  const rot = (p: Pt): Pt => {
    const th = Math.PI * spin;
    const dx = p[0] - M[0], dy = p[1] - M[1];
    return [M[0] + dx * Math.cos(th) - dy * Math.sin(th), M[1] + dx * Math.sin(th) + dy * Math.cos(th)];
  };
  const copyOn = F(f, w(3, 'copy', 0, 0.2), 10) * (1 - F(f, L(6, 0), 10));
  const rectOn = F(f, w(3, 'rectangle', 0, 0.8), 12) * (1 - F(f, L(6, 0), 10));
  const diag = F(f, w(4, 'diagonals', 0, 0.2), 14);
  const ends: Pt[] = [A, B, Cc, Cp];
  const e4 = L(6, 0);
  return (
    <>
      <Stage>
        <Fig cfg={cfg} bigGlow={F(f, w(5, 'center', 0, 0.8), 10) * (1 - F(f, L(6, 0), 12)) * 0.7} />
        <Fig0Labels a={0} b={0} end={6} />
        {/* L1, L2: radii */}
        <Seg a={M} b={[M[0], M[1] - 325]} color={VIO} w={9} start={w(1, 'big', 0, 0.6)} end={L(3, 0)} />
        <Lbl p={[M[0] + 45, M[1] - 190]} text="13" start={w(1, 'thirteen', 2, 0.9)} end={L(3, 0)} color={VIO} size={52} />
        <Seg a={I} b={[I[0], I[1] - 100]} color={GRN_D} w={9} start={w(2, 'small', 0, 0.6)} end={L(3, 0)} />
        <Lbl p={[I[0] + 36, I[1] - 50]} text="4" start={w(2, 'four', 1, 0.9)} end={L(3, 0)} color={GRN_D} size={50} />
        {/* L3: spun copy -> rectangle */}
        {copyOn > 0 && <polygon points={pts(rot(Cc), rot(B), rot(A))} fill={VIO} fillOpacity={0.14 * copyOn} stroke={VIO} strokeOpacity={0.6 * copyOn} strokeWidth={5} />}
        {rectOn > 0 && <polygon points={pts(Cc, B, Cp, A)} fill="none" stroke={VIO} strokeWidth={6} opacity={rectOn * 0.6} />}
        {/* L4: both diagonals, equal halves */}
        <Seg a={Cc} b={Cp} color={AMB} w={7} start={w(4, 'diagonals', 0, 0.2)} end={e4} />
        {diag > 0 && ends.map((e, k) => <Tick key={k} a={M} b={e} start={w(4, 'half', 0, 0.8) + k * 3} end={e4} t={0.5} n={1} color={AMB} />)}
        <Dot p={M} start={w(4, 'cut', 0, 0.6)} />
        {/* L5: three equal segments */}
        <Seg a={M} b={A} color={AMB} w={10} start={w(5, 'equally', 0, 0.5)} end={e4} />
        <Seg a={M} b={B} color={AMB} w={10} start={w(5, 'equally', 0, 0.5) + 4} end={e4} />
        <Seg a={M} b={Cc} color={AMB} w={10} start={w(5, 'equally', 0, 0.5) + 8} end={e4} />
        <Lbl p={[M[0] + 60, M[1] + 60]} text="center" start={w(5, 'center', 0, 0.8)} end={w(6, 'diameter', 0, 0.4)} size={44} />
        {/* L6: diameter */}
        <Seg a={A} b={B} color={AMB} w={13} start={w(6, 'diameter', 0, 0.4)} />
        <Lbl p={[M[0] + 40, M[1] - 55]} text="26" start={w(6, 'twenty', 0, 0.7)} size={52} color={RED} />
      </Stage>
      <Eq x={1000} y={150} start={w(0, 'area', 0, 0.3)} tex={'\\text{area} = \\pi \\times r \\times r'} />
      <Eq x={1000} y={265} start={L(1, 0.05)} tex={'169 = 13 \\times 13'} />
      <Eq x={1000} y={380} start={L(2, 0.05)} tex={'16 = 4 \\times 4'} />
      <Eq x={1000} y={495} start={w(6, 'two', 0, 0.5)} tex={'2 \\times 13 = 26'} />
      <Tx x={1000} y={625} start={w(6, 'diameter', 0, 0.4)} size={48} weight={900} w={880}>long side = <span style={{ color: AMB }}>diameter</span></Tx>
    </>
  );
};

// ---------------------------------------------------------------- solution 1: tangent pieces
export const Tangent: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string, n = 0, fb = 0.5) => W(scene, i, word, n, fb);
  const { A, B, C: Cc, I, P, Q, T } = PT;
  const uAB = unit(A, B);
  const e5 = L(5, 0);
  const glowA = F(f, w(2, 'piece', 0, 0.3), 10) * (1 - F(f, L(3, 0), 10));
  return (
    <>
      <Stage>
        <Fig cfg={CF1} big={0.2} />
        {/* L0 radii to the touch points, right angles */}
        <Seg a={I} b={P} color={GRN_D} w={7} start={w(0, 'radius', 0, 0.3)} />
        <Seg a={I} b={Q} color={GRN_D} w={7} start={w(0, 'radius', 0, 0.3) + 4} />
        <Seg a={I} b={T} color={GRN_D} w={7} start={w(0, 'radius', 0, 0.3) + 8} />
        <Dot p={P} start={w(0, 'touch', 0, 0.5)} color={GRN_D} r={11} />
        <Dot p={Q} start={w(0, 'touch', 0, 0.5) + 4} color={GRN_D} r={11} />
        <Dot p={T} start={w(0, 'touch', 0, 0.5) + 8} color={GRN_D} r={11} />
        <RA2 p={P} u={[1, 0]} v={[0, -1]} start={w(0, 'right', 0, 0.8)} />
        <RA2 p={Q} u={[0, 1]} v={[1, 0]} start={w(0, 'right', 0, 0.8) + 4} />
        <RA2 p={T} u={uAB} v={unit(T, I)} start={w(0, 'right', 0, 0.8) + 8} />
        <Lbl p={[T[0] + 150, T[1] - 70]} text="touch point" start={w(0, 'touch', 0, 0.5)} end={L(1, 0)} size={40} />
        <Seg a={[T[0] + 100, T[1] - 52]} b={off(T, 10, -8)} color="#8a91a0" w={4} start={w(0, 'touch', 0, 0.5)} end={L(1, 0)} />
        {/* L1 the little square */}
        <Fill p={[Cc, P, I, Q]} color={GRN} start={w(1, 'little', 0, 0.5)} a={0.3} />
        <Lbl p={[mid(Cc, P)[0], Cc[1] + 42]} text="4" start={w(1, 'four', 0, 0.8)} color={GRN_D} size={50} />
        <Lbl p={[Cc[0] - 40, mid(Cc, Q)[1]]} text="4" start={w(1, 'four', 0, 0.8) + 6} color={GRN_D} size={50} />
        <Seg a={Cc} b={P} color={AMB} w={14} start={w(2, 'piece', 0, 0.3)} end={L(3, 0)} />
        <Seg a={Cc} b={Q} color={AMB} w={14} start={w(2, 'piece', 0, 0.3)} end={L(3, 0)} />
        {glowA < 0 && null}
        {/* L3 matching pieces */}
        <Seg a={A} b={Q} color={VIO} w={12} start={w(3, 'corner', 0, 0.3)} />
        <Seg a={A} b={T} color={VIO} w={12} start={w(3, 'corner', 0, 0.3) + 6} />
        <Tick a={A} b={Q} start={w(3, 'match', 0, 0.6)} color={VIO} />
        <Tick a={A} b={T} start={w(3, 'match', 0, 0.6)} color={VIO} />
        <Seg a={B} b={P} color={AMB} w={12} start={w(3, 'match', 0, 0.6)} />
        <Seg a={B} b={T} color={AMB} w={12} start={w(3, 'match', 0, 0.6) + 6} />
        <Tick a={B} b={P} start={w(3, 'match', 0, 0.6) + 10} color={AMB} n={2} />
        <Tick a={B} b={T} start={w(3, 'match', 0, 0.6) + 10} color={AMB} n={2} />
        <Seg a={A} b={I} color="#8a91a0" w={5} dash="12 10" start={w(3, 'mirror', 0, 0.8)} />
        <Seg a={B} b={I} color="#8a91a0" w={5} dash="12 10" start={w(3, 'mirror', 0, 0.8) + 6} />
        {/* L4 names */}
        <Lbl p={[A[0] - 38, mid(A, Q)[1]]} text="x" start={w(4, 'x', 0, 0.2)} end={e5} color={VIO} size={50} />
        <Lbl p={off(mid(A, T), 12, -32)} text="x" start={w(4, 'x', 0, 0.2) + 5} end={e5} color={VIO} size={50} />
        <Lbl p={[mid(B, P)[0], B[1] + 44]} text="y" start={w(4, 'y', 0, 0.5)} end={e5} color="#d98200" size={50} />
        <Lbl p={off(mid(B, T), 28, -22)} text="y" start={w(4, 'y', 0, 0.5) + 5} end={e5} color="#d98200" size={50} />
        <Lbl p={off(mid(A, B), -20, -62)} text="26" start={w(4, 'twenty', 0, 0.9)} size={50} color={RED} />
        {/* L5 legs */}
        <Lbl p={[A[0] - 100, mid(A, Cc)[1]]} text="x + 4" start={w(5, 'legs', 0, 0.1)} color={VIO} size={46} />
        <Lbl p={[mid(Cc, B)[0], Cc[1] + 52]} text="y + 4" start={w(5, 'y', 0, 0.5)} color="#d98200" size={46} />
      </Stage>
      <Eq x={1000} y={150} start={w(4, 'x', 1, 0.7)} tex={'x + y = 26'} />
      <Eq x={1000} y={265} start={w(5, 'together', 0, 0.5)} tex={'(x+4) + (y+4) = 26 + 8 = 34'} size={50} />
      <Eq x={1000} y={380} start={w(6, 'the', 1, 0.5)} tex={'34 + 26 = 60'} />
      <Chip x={1000} y={500} start={w(6, 'sixty', 0, 0.85)} bg={C.card} size={52}>perimeter = 60</Chip>
    </>
  );
};

// ---------------------------------------------------------------- solution 1: three slices
export const Slices: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string, n = 0, fb = 0.5) => W(scene, i, word, n, fb);
  const { A, B, C: Cc, I, P, Q, T } = PT;
  const reveal = scene.lines[3].from + 190;
  const done = endOf(scene, 3);
  return (
    <>
      <Stage>
        <Fig cfg={CF1} big={0.35} />
        <Fill p={[I, B, Cc]} color={C.blue} start={w(0, 'slices', 0, 0.9)} a={0.28} />
        <Fill p={[I, Cc, A]} color={AMB} start={w(0, 'slices', 0, 0.9) + 6} a={0.3} />
        <Fill p={[I, A, B]} color={VIO} start={w(0, 'slices', 0, 0.9) + 12} a={0.28} />
        <Seg a={I} b={A} color={INK} w={6} start={w(0, 'join', 0, 0.2)} />
        <Seg a={I} b={B} color={INK} w={6} start={w(0, 'join', 0, 0.2) + 5} />
        <Seg a={I} b={Cc} color={INK} w={6} start={w(0, 'join', 0, 0.2) + 10} />
        {/* L1: base glows, height 4 */}
        <Seg a={Cc} b={B} color={AMB} w={13} start={w(1, 'side', 0, 0.3)} end={L(2, 0)} />
        <Seg a={Cc} b={A} color={AMB} w={13} start={w(1, 'side', 0, 0.3) + 6} end={L(2, 0)} />
        <Seg a={A} b={B} color={AMB} w={13} start={w(1, 'side', 0, 0.3) + 12} end={L(2, 0)} />
        <Seg a={I} b={P} color={GRN_D} w={8} start={w(1, 'radius', 0, 0.5)} />
        <Seg a={I} b={Q} color={GRN_D} w={8} start={w(1, 'radius', 0, 0.5) + 4} />
        <Seg a={I} b={T} color={GRN_D} w={8} start={w(1, 'radius', 0, 0.5) + 8} />
        <Lbl p={off(mid(I, P), 34, 6)} text="4" start={w(1, 'four', 0, 0.8)} color={GRN_D} size={46} />
        <Lbl p={off(mid(I, Q), 4, -34)} text="4" start={w(1, 'four', 0, 0.8) + 4} color={GRN_D} size={46} />
        <Lbl p={off(mid(I, T), 34, -8)} text="4" start={w(1, 'four', 0, 0.8) + 8} color={GRN_D} size={46} />
      </Stage>
      <Eq x={1000} y={150} start={w(2, 'one', 0, 0.2)} tex={'\\dfrac{1}{2} \\times 4 \\times \\text{base} = 2 \\times \\text{base}'} size={50} />
      <Eq x={1000} y={290} start={w(3, 'two', 0, 0.3)} end={reveal} tex={'2 \\times 60 = {?}'} />
      <Eq x={1000} y={290} start={reveal} tex={'2 \\times 60 = 120'} color={C.green} />
      <Burst x={1250} y={470} start={done} seed={7} />
      <Badge x={1000} y={450} start={done}>120 <span style={{ fontSize: 50 }}>— choice C</span></Badge>
      <Chs x={1000} y={640} w={880} start={0} size={40} glow={F(f, w(3, 'choice', 0, 0.2), 10) > 0 ? 2 : -1} />
    </>
  );
};

// ---------------------------------------------------------------- solution 2: the big square
const Q4 = P2(360, 780, 18);
export const BigSquare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string, n = 0, fb = 0.5) => W(scene, i, word, n, fb);
  const tris: Pt[][] = [
    [[0, 0], [24, 0], [0, 10]],
    [[24, 0], [34, 0], [34, 24]],
    [[34, 24], [34, 34], [10, 34]],
    [[10, 34], [0, 34], [0, 10]],
  ];
  const slideFrom: Pt[] = [[-150, 0], [150, 0], [150, 0], [-150, 0]];
  const hole = [[24, 0], [34, 24], [10, 34], [0, 10]].map((p) => Q4(p as Pt));
  const sq = [[0, 0], [34, 0], [34, 34], [0, 34]].map((p) => Q4(p as Pt));
  const glowSq = F(f, L(2, 0.3), 10) * (1 - F(f, L(3, 0), 10));
  const glowHole = F(f, L(3, 0.3), 10) * (1 - F(f, L(4, 0), 10));
  const glowTri = F(f, L(4, 0.3), 10) * (1 - F(f, L(5, 0.9), 10));
  const side = (a: Pt, b: Pt) => mid(Q4(a), Q4(b));
  return (
    <>
      <Stage>
        <Outline p={sq} color={INK} start={0} w={7} />
        {glowSq > 0 && <polygon points={pts(...sq)} fill="none" stroke={AMB} strokeWidth={16} opacity={glowSq} />}
        {tris.map((t, k) => {
          const s0 = w(1, 'fit', 0, 0.1) + k * 22;
          const p = F(f, s0, 18);
          if (p <= 0) return null;
          const d = slideFrom[k];
          const o = (1 - p);
          const q = t.map((v) => Q4(v));
          return (
            <g key={k} transform={`translate(${d[0] * o} ${d[1] * o})`} opacity={p}>
              <polygon points={pts(...q)} fill={GRN} fillOpacity={0.3 + 0.25 * glowTri} stroke={GRN_D} strokeWidth={5 + 6 * glowTri} strokeLinejoin="round" />
            </g>
          );
        })}
        <Fill p={hole} color={VIO} start={w(1, 'hole', 0, 0.6)} a={0.3} />
        {glowHole > 0 && <polygon points={pts(...hole)} fill="none" stroke={AMB} strokeWidth={14} opacity={glowHole} strokeLinejoin="round" />}
        <Lbl p={[Q4([17, 0])[0], Q4([17, 0])[1] + 40]} text="34" start={w(0, 'thirty', 0, 0.8)} size={46} />
        <Lbl p={[Q4([0, 17])[0] - 42, Q4([0, 17])[1]]} text="34" start={w(0, 'thirty', 0, 0.8) + 4} size={46} />
        <Lbl p={[Q4([17, 34])[0], Q4([17, 34])[1] - 34]} text="34" start={w(0, 'thirty', 0, 0.8) + 8} size={46} />
        <Lbl p={[Q4([34, 17])[0] + 42, Q4([34, 17])[1]]} text="34" start={w(0, 'thirty', 0, 0.8) + 12} size={46} />
        <Lbl p={side([24, 0], [34, 24])} text="26" start={w(1, 'twenty', 0, 0.8)} size={42} color={VIO} />
        <Lbl p={side([34, 24], [10, 34])} text="26" start={w(1, 'twenty', 0, 0.8) + 3} size={42} color={VIO} />
        <Lbl p={side([10, 34], [0, 10])} text="26" start={w(1, 'twenty', 0, 0.8) + 6} size={42} color={VIO} />
        <Lbl p={side([0, 10], [24, 0])} text="26" start={w(1, 'twenty', 0, 0.8) + 9} size={42} color={VIO} />
      </Stage>
      <Eq x={1100} y={150} start={w(2, 'thirty', 0, 0.2)} tex={'34 \\times 34 = 1156'} />
      <Eq x={1100} y={265} start={w(3, 'twenty', 0, 0.2)} tex={'26 \\times 26 = 676'} />
      <Eq x={1100} y={380} start={w(4, 'one', 0, 0.2)} tex={'1156 - 676 = 480'} />
      <Eq x={1100} y={495} start={w(5, 'divided', 0, 0.4)} tex={'480 \\div 4 = 120'} color={C.green} />
      <Chip x={1100} y={645} start={w(6, 'when', 0, 0.3)} size={42} bg={C.card}>know: long side + legs' total</Chip>
    </>
  );
};

// ---------------------------------------------------------------- common traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string, n = 0, fb = 0.5) => W(scene, i, word, n, fb);
  const { A, B, C: Cc } = PT;
  const g = (a: number, b: number) => F(f, a, 10) * (1 - F(f, b, 10));
  const gB = g(w(2, 'only', 0, 0.8), L(3, 0));
  const gD = g(w(3, 'only', 0, 0.8), L(4, 0));
  const gA = g(w(4, 'perimeter', 0, 0.3), L(5, 0));
  const half = g(w(1, 'half', 0, 0.3), L(2, 0));
  void half;
  return (
    <>
      <Stage>
        <g transform={`translate(${620 - 620 * 0.9} ${475 - 475 * 0.9}) scale(0.9)`}>
          <Fig cfg={CF1} big={0.5} />
          {gB > 0 && <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={gB} />}
          {gD > 0 && <polyline points={pts(A, Cc, B)} fill="none" stroke={AMB} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" opacity={gD} />}
          {gA > 0 && <polygon points={pts(A, Cc, B)} fill="none" stroke={AMB} strokeWidth={14} strokeLinejoin="round" opacity={gA} />}
        </g>
      </Stage>
      <TrapRow y={150} letter="E" tex={'4 \\times 60 = 240'} start={w(0, 'choice', 0, 0.1)} />
      <Strike x1={1085} x2={1560} y={190} start={w(1, 'double', 0, 0.8)} />
      <Tx x={1590} y={160} start={w(1, 'double', 0, 0.8)} size={34} weight={900} color={RED} w={300}>not the area</Tx>
      <Eq x={1000} y={280} start={w(1, 'half', 0, 0.3)} end={L(2, 0)} tex={'{\\color{#21c45d}\\boxed{\\dfrac{1}{2}}} \\times \\text{base} \\times \\text{height}'} size={50} />
      <Tx x={1000} y={440} start={w(1, 'forget', 0, 0.5)} end={L(2, 0)} size={42} weight={900} color={RED} w={880}>no ½ → twice as big</Tx>
      <TrapRow y={280} letter="B" tex={'4 \\times 26 = 104'} tag="only the long side" start={w(2, 'choice', 0, 0.1)} tagStart={w(2, 'only', 0, 0.8)} />
      <TrapRow y={400} letter="D" tex={'4 \\times 34 = 136'} tag="only the legs" start={w(3, 'choice', 0, 0.1)} tagStart={w(3, 'only', 0, 0.8)} />
      <TrapRow y={520} letter="A" tex={'\\text{perimeter} = 60'} tag="not the area" start={w(4, 'choice', 0, 0.1)} tagStart={w(4, 'but', 0, 0.5)} />
      <Tx x={1000} y={650} start={w(5, 'slip', 0, 0.2)} size={46} weight={900} w={880}><span style={{ color: RED, textDecoration: 'line-through' }}>long side = 13</span></Tx>
      <Tx x={1000} y={730} start={w(5, 'radius', 0, 0.6)} size={44} weight={900} color={C.green} w={880}>radius 13 → long side = whole diameter</Tx>
    </>
  );
};

// ---------------------------------------------------------------- variant
export const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, word: string, n = 0, fb = 0.5) => W(scene, i, word, n, fb);
  const { M, I } = PT;
  return (
    <>
      <Stage>
        <Fig cfg={CF1} />
        <Lbl p={[M[0] + 230, M[1] - 230]} text="100π" start={w(0, 'one', 0, 0.8)} color={VIO} size={50} />
        <Lbl p={I} text="16π" start={w(1, 'sixteen', 0, 0.5)} color={GRN_D} size={46} />
      </Stage>
      <Chip x={1060} y={260} start={w(0, 'area', 0, 0.8)} size={48}>big circle: area <span style={{ color: VIO }}>100π</span></Chip>
      <Chip x={1060} y={380} start={w(1, 'sixteen', 0, 0.5)} size={48}>small circle: area <span style={{ color: GRN_D }}>16π</span></Chip>
      <Tx x={1060} y={510} start={w(1, 'what', 0, 0.6)} size={50} weight={900} w={820}>area of the triangle = <span style={{ color: GRN_D }}>?</span></Tx>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  const { M, I } = PT;
  return (
    <>
      <TryFig cfg={CF1}>
        <Lbl p={[M[0] + 230, M[1] - 230]} text="100π" start={0} color={VIO} size={56} />
        <Lbl p={I} text="16π" start={0} color={GRN_D} size={52} />
      </TryFig>
      <Chip x={60} y={140} start={0} size={46}>big circle: area <span style={{ color: VIO }}>100π</span></Chip>
      <Chip x={640} y={140} start={0} size={46}>small circle: area <span style={{ color: GRN_D }}>16π</span></Chip>
      <Tx x={1260} y={142} start={0} size={46} weight={900} w={620}>area of the triangle = <span style={{ color: GRN_D }}>?</span></Tx>
      <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
    </>
  );
};

// ---------------------------------------------------------------- the variant's answer
const SQ3 = P2(430, 650, 14);
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string, n = 0, fb = 0.5) => W(scene, i, word, n, fb);
  const cfg = mix(CF1, CF3, F(f, 6, 30));
  const A = CF3.A, B = CF3.B, I = CF3.I;
  const e3 = L(3, 0);
  const reveal = scene.lines[2].from + 214;
  const done = endOf(scene, 2);
  const mini: Pt[][] = [
    [[0, 0], [16, 0], [0, 12]],
    [[16, 0], [28, 0], [28, 16]],
    [[28, 16], [28, 28], [12, 28]],
    [[12, 28], [0, 28], [0, 12]],
  ];
  const mhole = [[16, 0], [28, 16], [12, 28], [0, 12]].map((p) => SQ3(p as Pt));
  const fo = F(f, e3, 12);
  const m3 = F(f, w(3, 'square', 0, 0.1), 12);
  const rowOut = e3;
  return (
    <>
      <Stage>
        <g opacity={1 - fo}>
          <Fig cfg={cfg} />
          <Lbl p={off(mid(A, B), 33, -44)} text="20" start={w(0, 'twenty', 0, 0.7)} end={e3} size={50} color={RED} />
          <Seg a={I} b={[I[0], I[1] + 100]} color={GRN_D} w={9} start={w(1, 'small', 0, 0.3)} end={e3} />
          <Lbl p={[I[0] + 34, I[1] + 52]} text="4" start={w(1, 'four', 0, 0.5)} end={e3} color={GRN_D} size={50} />
        </g>
        <g opacity={m3}>
          <polygon points={pts(...[[0, 0], [28, 0], [28, 28], [0, 28]].map((p) => SQ3(p as Pt)))} fill="none" stroke={INK} strokeWidth={6} />
          {mini.map((t, k) => <polygon key={k} points={pts(...t.map((v) => SQ3(v)))} fill={GRN} fillOpacity={0.3} stroke={GRN_D} strokeWidth={4} strokeLinejoin="round" />)}
          <polygon points={pts(...mhole)} fill={VIO} fillOpacity={0.25} />
          <Lbl p={[SQ3([14, 0])[0], SQ3([14, 0])[1] + 40]} text="28" start={w(3, 'twenty', 0, 0.2)} size={44} />
          <Lbl p={[SQ3([0, 14])[0] - 40, SQ3([0, 14])[1]]} text="28" start={w(3, 'twenty', 0, 0.2)} size={44} />
          <Lbl p={mid(SQ3([16, 0]), SQ3([28, 16]))} text="20" start={w(3, 'take', 0, 0.6)} size={44} color={VIO} />
        </g>
      </Stage>
      <Eq x={1000} y={150} start={w(0, 'ten', 0, 0.1)} end={rowOut} tex={'100 = 10 \\times 10'} />
      <Eq x={1000} y={255} start={w(0, 'long', 0, 0.5)} end={rowOut} tex={'2 \\times 10 = 20'} />
      <Eq x={1000} y={360} start={w(1, 'twenty', 0, 0.5)} end={rowOut} tex={'20 + 8 = 28'} />
      <Tx x={1430} y={372} start={w(1, 'legs', 0, 0.3)} end={rowOut} size={38} weight={800} color={C.muted} w={300}>(legs)</Tx>
      <Eq x={1000} y={465} start={w(2, 'perimeter', 0, 0.2)} end={rowOut} tex={'28 + 20 = 48'} />
      <Tx x={1430} y={477} start={w(2, 'perimeter', 0, 0.2)} end={rowOut} size={38} weight={800} color={C.muted} w={300}>(perimeter)</Tx>
      <Eq x={1000} y={570} start={w(2, 'two', 0, 0.5)} end={reveal} tex={'2 \\times 48 = {?}'} />
      <Eq x={1000} y={570} start={reveal} end={rowOut} tex={'2 \\times 48 = 96'} color={C.green} />
      <Burst x={1500} y={760} start={done} seed={11} />
      <Badge x={1000} y={700} start={done} end={rowOut}>96</Badge>
      <Eq x={1000} y={150} start={w(3, 'twenty', 0, 0.2)} tex={'28 \\times 28 = 784'} />
      <Eq x={1000} y={255} start={w(3, 'twenty', 1, 0.6)} tex={'20 \\times 20 = 400'} />
      <Eq x={1000} y={360} start={w(4, 'that', 0, 0.1)} tex={'784 - 400 = 384'} />
      <Eq x={1000} y={465} start={w(4, 'and', 0, 0.5)} tex={'384 \\div 4 = 96'} color={C.green} />
    </>
  );
};

// ---------------------------------------------------------------- recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, word: string, n = 0, fb = 0.5) => W(scene, i, word, n, fb);
  const { A, B, C: Cc, I } = PT;
  const sl = F(f, L(1, 0.1), 12);
  return (
    <>
      <Stage>
        <Fig cfg={CF1} bigGlow={F(f, w(0, 'corners', 0, 0.5), 10) * (1 - F(f, L(1, 0), 10)) * 0.6} />
        <Seg a={A} b={B} color={AMB} w={13} start={w(0, 'long', 0, 0.6)} end={L(1, 0)} />
        <Fill p={[I, B, Cc]} color={C.blue} start={L(1, 0.1)} a={0.28} />
        <Fill p={[I, Cc, A]} color={AMB} start={L(1, 0.1)} a={0.3} />
        <Fill p={[I, A, B]} color={VIO} start={L(1, 0.1)} a={0.28} />
        {sl > 0 && [A, B, Cc].map((p, k) => <Seg key={k} a={I} b={p} color={INK} w={6} start={L(1, 0.1)} />)}
      </Stage>
      <Tx x={1000} y={200} start={w(0, 'when', 0, 0.3)} size={50} weight={900} w={880}>corners on a circle<br />→ <span style={{ color: AMB }}>long side = diameter</span></Tx>
      <Eq x={1000} y={450} start={w(1, 'one', 0, 0.5)} tex={'\\text{area} = \\dfrac{1}{2} \\times \\text{radius} \\times \\text{perimeter}'} size={48} />
      <Tx x={1000} y={600} start={w(1, 'circle', 0, 0.2)} size={40} weight={800} color={C.muted} w={880}>(radius of the circle inside)</Tx>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-radii': Radii,
  'sol1-tangent': Tangent,
  'sol1-area': Slices,
  sol2: BigSquare,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale 3 : 2 figure, areas on the circles, "?" in the triangle. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">No Sides</span>, <span key="b">Given.</span>, <span key="c" style={{ color: VIO }}>Area?</span>]}>
    <svg viewBox="300 160 640 640" style={{ width: '100%', height: '100%' }}>
      <Fig cfg={CF0} />
      <Lbl p={[800, 262]} text="169π" start={-20} color={VIO} size={58} />
      <Lbl p={CF0.I} text="16π" start={-20} color={GRN_D} size={50} />
      <Lbl p={[700, 590]} text="?" start={-20} color={RED} size={80} />
    </svg>
  </ThumbFrame>
);
void NUNITO;
void XMark;
