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


export const SLUG = '2026-11-19-two-incircles-rectangle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

export const GRN = C.primary;
export const GRN_D = '#0a9e68';
export const VIO = C.violet;
export const RED = C.red;
export const AMB = C.amber;
export const GRAY = '#d9d9d9';
export const INK = '#333333';
export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

/** Frame (scene-relative) of the nth occurrence of `word` in line i, from the WAV word timing; falls back to fraction `fb` of the line. */
export const W = (scene: Scene, i: number, word: string, nth = 0, fb = 0.5): number => {
  const list = ((WORDS as unknown as Record<string, [string, number][]>)[`${scene.id}:${i}`] ?? []).filter((w) => w[0] === word.toLowerCase());
  const hit = list[nth];
  return hit ? scene.lines[i].from + hit[1] : at(scene, i, fb);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
export const endOf = (scene: Scene, i: number): number => {
  const list = (WORDS as unknown as Record<string, [string, number][]>)[`${scene.id}:${i}`] ?? [];
  const last = list[list.length - 1];
  void last;
  return scene.lines[i].from + scene.lines[i].frames - 8;
};


export const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------------------------------------------------------------- figure pieces (screen coords)
export const Seg: React.FC<{ a: Pt; b: Pt; color: string; start?: number; w?: number; dash?: string; o?: number; end?: number; dur?: number }> = ({ a, b, color, start = 0, w = 8, dash, o = 1, end, dur = 14 }) => {
  const f = useCurrentFrame();
  const p = F(f, start, dur);
  const vis = o * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (p <= 0 || vis <= 0) return null;
  const q = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={vis} />;
};

export const Dot: React.FC<{ p: Pt; start: number; color?: string; r?: number; end?: number }> = ({ p, start, color = INK, r = 14, end }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - F(f, end, 8));
  return s > 0.01 ? <circle cx={p[0]} cy={p[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={3} /> : null;
};

/** Label with a white pill behind it so it reads over outlines. */
export const Lbl: React.FC<{ p: Pt; text: string; start: number; end?: number; color?: string; size?: number; bg?: string; glow?: number }> = ({ p, text, start, end, color = INK, size = 52, bg = 'rgba(255,255,255,0.94)', glow = 0 }) => {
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
export const RightAngle: React.FC<{ p: Pt; start: number; dx: number; dy: number; s?: number; end?: number }> = ({ p, start, dx, dy, s = 30, end }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (o <= 0) return null;
  return <path d={`M ${p[0] + dx * s} ${p[1]} L ${p[0] + dx * s} ${p[1] + dy * s} L ${p[0]} ${p[1] + dy * s}`} fill="none" stroke={INK} strokeWidth={5} opacity={o} />;
};

export const Tri: React.FC<{ pts: Pt[]; color: string; start: number; end?: number; a?: number }> = ({ pts, color, start, end, a = 0.17 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 14) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={a * o} />;
};

/** Dimension line under the diameter with its label. */

// ---------------------------------------------------------------- right-panel pieces
export const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({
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

export const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; boxColor?: string; edge?: string }> = ({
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
export const Chip: React.FC<{ x: number; y: number; start: number; end?: number; bg?: string; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, bg = '#fff', color = INK, size = 50, children }) => {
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
export const Badge: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x, y, start, end, children }) => {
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

export const Burst: React.FC<{ x: number; y: number; start: number; seed: number }> = ({ x, y, start, seed }) => {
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

export const unit = (a: Pt, b: Pt): Pt => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
export const mid = (a: Pt, b: Pt): Pt => lerp(a, b, 0.5);
export const off = (p: Pt, dx: number, dy: number): Pt => [p[0] + dx, p[1] + dy];
export const pts = (...p: Pt[]) => p.map((q) => q.join(',')).join(' ');

/** The triangle + both circles. `cfg` morphs between figures. */

/** Right-angle mark at p between directions u and v. */
export const RA2: React.FC<{ p: Pt; u: Pt; v: Pt; start: number; s?: number; end?: number }> = ({ p, u, v, start, s = 24, end }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (o <= 0) return null;
  const a: Pt = [p[0] + u[0] * s, p[1] + u[1] * s];
  const b: Pt = [a[0] + v[0] * s, a[1] + v[1] * s];
  const c: Pt = [p[0] + v[0] * s, p[1] + v[1] * s];
  return <path d={`M ${a.join(' ')} L ${b.join(' ')} L ${c.join(' ')}`} fill="none" stroke={INK} strokeWidth={5} opacity={o} />;
};

/** Equal-length tick(s) across segment a-b. */
export const Tick: React.FC<{ a: Pt; b: Pt; start: number; color?: string; n?: number; end?: number; t?: number }> = ({ a, b, start, color = INK, n = 1, end, t = 0.5 }) => {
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
export const Fill: React.FC<{ p: Pt[]; color: string; start: number; end?: number; a?: number; stroke?: number }> = ({ p, color, start, end, a = 0.22, stroke = 0 }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 14) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return <polygon points={pts(...p)} fill={color} fillOpacity={a * o} stroke={stroke ? color : 'none'} strokeWidth={stroke} strokeLinejoin="round" opacity={stroke ? o : 1} />;
};

/** Outline of a polygon that appears (and fades). */
export const Outline: React.FC<{ p: Pt[]; color: string; start: number; end?: number; w?: number; dash?: string }> = ({ p, color, start, end, w = 9, dash }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 12) * (end === undefined ? 1 : 1 - F(f, end, 10));
  if (o <= 0) return null;
  return <polygon points={pts(...p)} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeDasharray={dash} opacity={o} />;
};

