import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Audio, Sequence } from 'remotion';

export const SLUG = '2026-11-17-parallelogram-inner-quad';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (the bank's SVG coordinates, y down) ----------
type Rec = Record<string, Pt>;
type Mapper = (p: Pt) => Pt;
const BASE: Rec = { A: [0, 164.2], B: [205.3, 164.2], C: [260, 0], D: [54.7, 0] };
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const inter = (p: Pt, q: Pt, r: Pt, s: Pt): Pt => {
  const d1 = [q[0] - p[0], q[1] - p[1]];
  const d2 = [s[0] - r[0], s[1] - r[1]];
  const den = d1[0] * d2[1] - d1[1] * d2[0];
  const t = ((r[0] - p[0]) * d2[1] - (r[1] - p[1]) * d2[0]) / den;
  return [p[0] + t * d1[0], p[1] + t * d1[1]];
};
/** All named points when E, F, G, H sit a fraction u along AB, BC, CD, DA. */
const figPts = (u: number): Rec => {
  const { A, B, C: Cc, D } = BASE;
  const E = lerp(A, B, u);
  const F = lerp(B, Cc, u);
  const G = lerp(Cc, D, u);
  const H = lerp(D, A, u);
  return { A, B, C: Cc, D, E, F, G, H, P: inter(A, F, B, G), Q: inter(A, F, D, E), R: inter(D, E, Cc, H), S: inter(Cc, H, B, G) };
};
const P3 = figPts(1 / 3);
const X0 = inter(P3.A, P3.F, P3.D, P3.C); // AF meets line DC at X

/** SVG coords -> pixels. sh = shear 0..1 (D slides over A), st = stretch 0..1 (rectangle -> square). */
const mk = (ox: number, bot: number, k: number, sh = 0, st = 0): Mapper => (p) => {
  const x = p[0] - (54.7 * sh * (164.2 - p[1])) / 164.2;
  const y = 164.2 + (p[1] - 164.2) * (1 + 0.25 * st);
  return [ox + k * x, bot + k * (y - 164.2)];
};
const MA = mk(110, 745, 2.7); // parallelogram, panel on the right
const S1 = (sh: number, st: number) => mk(260, 745, 2.5, sh, st); // squish scenes
const SQ1 = S1(1, 1);
const M2 = mk(100, 750, 2.5); // long figure for "extend a line"
const MT = mk(160, 745, 2.5, 1, 1); // square used in traps
const PA = 960;
const PS = 990;

const pulse = (f: number, s: number, d = 24) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(Math.PI * t);
};
const cl = (v: number) => Math.max(0, Math.min(1, v));
const names = (m: Mapper, p: Rec, s: string): Pt[] => s.split('').map((k) => m(p[k]));
const dpath = (pts: Pt[]) => `M ${pts.map((q) => q.join(' ')).join(' L ')} Z`;
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const cen = (pts: Pt[]): Pt => [pts.reduce((s, q) => s + q[0], 0) / pts.length, pts.reduce((s, q) => s + q[1], 0) / pts.length];
const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const TRI = [C.violet, '#ec5f9a', C.amber, C.blue];

// ---------- drawing helpers ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 52, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={8}>
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; width?: number; progress?: number; opacity?: number; dashed?: boolean }> = ({ a, b, color, width = 9, progress = 1, opacity = 1, dashed }) =>
  progress <= 0 || opacity <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * progress} y2={a[1] + (b[1] - a[1]) * progress} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dashed ? '16 12' : undefined} />
  );

const Fill: React.FC<{ pts: Pt[]; color: string; o: number; stroke?: string; so?: number; sw?: number }> = ({ pts, color, o, stroke, so = 1, sw = 7 }) =>
  o <= 0 && (!stroke || so <= 0) ? null : (
    <g>
      <path d={dpath(pts)} fill={color} fillOpacity={o} />
      {stroke && <path d={dpath(pts)} fill="none" stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={so} />}
    </g>
  );

const unit = (p: Pt, q: Pt): Pt => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
};

/** The right-angle square at corner `p`, between the directions toward `a` and `b` (pixels). */
const RightMark: React.FC<{ p: Pt; a: Pt; b: Pt; size?: number; color?: string; width?: number; opacity?: number }> = ({ p, a, b, size = 30, color = C.ink, width = 5, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const u = unit(p, a);
  const v = unit(p, b);
  const P1 = [p[0] + size * u[0], p[1] + size * u[1]];
  const P2 = [p[0] + size * (u[0] + v[0]), p[1] + size * (u[1] + v[1])];
  const P3_ = [p[0] + size * v[0], p[1] + size * v[1]];
  return <path d={`M ${P1.join(' ')} L ${P2.join(' ')} L ${P3_.join(' ')}`} fill="none" stroke={color} strokeWidth={width} strokeLinejoin="round" opacity={opacity} />;
};

const Arc: React.FC<{ p: Pt; a: Pt; b: Pt; r?: number; color?: string; opacity?: number }> = ({ p, a, b, r = 70, color = C.red, opacity = 1 }) => {
  if (opacity <= 0) return null;
  const u = unit(p, a);
  const v = unit(p, b);
  const cross = u[0] * v[1] - u[1] * v[0];
  return <path d={`M ${p[0] + r * u[0]} ${p[1] + r * u[1]} A ${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${p[0] + r * v[0]} ${p[1] + r * v[1]}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" opacity={opacity} />;
};

/** Bracket beside a stretch a-b: the line sits `d` px out along n, end ticks point back toward the stretch, label beyond. */
const Bracket: React.FC<{ a: Pt; b: Pt; n: Pt; d: number; label: string; color: string; opacity: number; size?: number }> = ({ a, b, n, d, label, color, opacity, size = 54 }) => {
  if (opacity <= 0) return null;
  const q = (p: Pt, t: number): string => `${p[0] + n[0] * t} ${p[1] + n[1] * t}`;
  const m = mid(a, b);
  return (
    <g opacity={opacity}>
      <path d={`M ${q(a, d - 20)} L ${q(a, d)} L ${q(b, d)} L ${q(b, d - 20)}`} stroke={color} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Label p={[m[0] + n[0] * (d + 40), m[1] + n[1] * (d + 40)]} text={label} color={color} size={size} />
    </g>
  );
};

const Arrow: React.FC<{ a: Pt; b: Pt; progress: number; color: string; opacity?: number }> = ({ a, b, progress, color, opacity = 1 }) => {
  if (progress <= 0 || opacity <= 0) return null;
  const u = unit(a, b);
  const tip: Pt = [a[0] + (b[0] - a[0]) * progress, a[1] + (b[1] - a[1]) * progress];
  const n: Pt = [-u[1], u[0]];
  const h1 = [tip[0] - 34 * u[0] + 18 * n[0], tip[1] - 34 * u[1] + 18 * n[1]];
  const h2 = [tip[0] - 34 * u[0] - 18 * n[0], tip[1] - 34 * u[1] - 18 * n[1]];
  return (
    <g opacity={opacity}>
      <Seg a={a} b={b} color={color} width={16} progress={progress} opacity={0.9} />
      <path d={`M ${h1.join(' ')} L ${tip.join(' ')} L ${h2.join(' ')}`} stroke={color} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** Rotate children by a counter-clockwise (on screen) angle about c. */
const Rot: React.FC<{ c: Pt; deg: number; children: React.ReactNode }> = ({ c, deg, children }) => <g transform={`rotate(${-deg} ${c[0]} ${c[1]})`}>{children}</g>;

// ---------- the figure ----------
const LO: Record<string, Pt> = { A: [-38, 40], B: [38, 40], C: [38, -34], D: [-38, -34], E: [0, 50], F: [48, 8], G: [0, -48], H: [-48, 0], P: [-32, 46], Q: [-40, -24], R: [-44, -30], S: [34, 30] };
const SIDE: Record<string, [string, string]> = { E: ['A', 'B'], F: ['B', 'C'], G: ['C', 'D'], H: ['D', 'A'] };

const Ticks: React.FC<{ m: Mapper; p: Rec; color?: string; len?: number; width?: number; opacity?: number }> = ({ m, p, color = C.ink, len = 17, width = 6, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <g opacity={opacity} stroke={color} strokeWidth={width} strokeLinecap="round">
      {Object.keys(SIDE).map((k) => {
        const e = m(p[k]);
        const u = unit(m(p[SIDE[k][0]]), m(p[SIDE[k][1]]));
        return <line key={k} x1={e[0] - u[1] * len} y1={e[1] + u[0] * len} x2={e[0] + u[1] * len} y2={e[1] - u[0] * len} />;
      })}
    </g>
  );

type FigProps = {
  m: Mapper;
  p?: Rec;
  shade?: number;
  segs?: number;
  ticks?: number;
  corners?: number;
  lab?: Record<string, number>;
  under?: React.ReactNode;
  opacity?: number;
  size?: number;
  children?: React.ReactNode;
};

/** The parallelogram (or its squished copy) with the four segments, the shaded shape, ticks and labels. Draw inside <Stage>. */
const Fig: React.FC<FigProps> = ({ m, p = P3, shade = 1, segs = 1, ticks = 1, corners = 1, lab = {}, under, opacity = 1, size = 52, children }) => {
  const outline = names(m, p, 'ABCD');
  const seg = (a: string, b: string, i: number) => <Seg key={a + b} a={m(p[a])} b={m(p[b])} color={C.violet} width={8} progress={cl(segs * 4 - i)} />;
  return (
    <g opacity={opacity}>
      <path d={dpath(outline)} fill={C.card} />
      {under}
      <path d={dpath(outline)} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <Fill pts={names(m, p, 'QPSR')} color={C.primary} o={0.3 * shade} />
      {seg('A', 'F', 0)}
      {seg('B', 'G', 1)}
      {seg('C', 'H', 2)}
      {seg('D', 'E', 3)}
      <Ticks m={m} p={p} opacity={ticks} />
      {'ABCD'.split('').map((k) => {
        const q = m(p[k]);
        return <Label key={k} p={[q[0] + LO[k][0], q[1] + LO[k][1]]} text={k} opacity={corners} size={size} />;
      })}
      {Object.keys(lab).map((k) => {
        const q = m(p[k]);
        return <Label key={k} p={[q[0] + LO[k][0], q[1] + LO[k][1]]} text={k} opacity={lab[k]} size={size} color={'PQRS'.includes(k) ? C.violet : C.ink} />;
      })}
      {children}
    </g>
  );
};

// ---------- HTML helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end, x = PA, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A pill that fades in at `start` (and out at `end`). */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.violet, size = 40, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <Pill x={x} y={y} color={color} style={{ ...s, opacity: o, fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};

/** Tex centred on a pixel point. */
const TexAt: React.FC<{ p: Pt; tex: string; start: number; end?: number; size?: number; color?: string }> = ({ p, tex, start, end, size = 64, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: p[0], top: p[1], transform: 'translate(-50%, -50%)', opacity: o, whiteSpace: 'nowrap', textShadow: `0 0 8px ${C.bg}, 0 0 8px ${C.bg}` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; w?: number; text: string; start: number; end?: number; sub?: string }> = ({ x, y, w = 440, text, start, end, sub }) => {
  const f = useCurrentFrame();
  const s = cl((f - start) / 12);
  const sc = s < 1 ? 0.6 + 0.4 * s + 0.12 * Math.sin(s * Math.PI) : 1 + 0.04 * Math.max(0, 1 - (f - start - 12) / 10);
  const o = end === undefined ? 1 : fadeTo(f, end, 0, 10);
  if (s <= 0 || o <= 0) return null;
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <div style={{ position: 'absolute', left: x - w / 2, top: y - 70, width: w, height: 140, borderRadius: 70, background: C.green, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 900, transform: `scale(${sc})`, opacity: o * s, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
        {sub && <div style={{ fontSize: 38, lineHeight: 1 }}>{sub}</div>}
        <div style={{ fontSize: 84, lineHeight: 1 }}>{text}</div>
      </div>
    </>
  );
};

const XIcon: React.FC<{ opacity: number }> = ({ opacity }) =>
  opacity <= 0 ? null : (
    <svg width={64} height={64} viewBox="0 0 64 64" style={{ opacity, marginLeft: 22 }}>
      <g stroke={C.red} strokeWidth={13} strokeLinecap="round">
        <line x1={10} y1={10} x2={54} y2={54} />
        <line x1={54} y1={10} x2={10} y2={54} />
      </g>
    </svg>
  );

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.8);
  return (
    <>
      <Stage>
        <Fig m={MA} />
      </Stage>
      <Pill x={PA} y={170} color={C.violet} style={{ fontSize: 46, ...fadeUp(f, 4) }}>Area 90</Pill>
      <div style={{ position: 'absolute', left: PA, top: 330, whiteSpace: 'nowrap', background: C.card, borderRadius: 32, padding: '26px 48px', border: `6px solid ${f >= nope ? C.red : 'transparent'}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.3)) }}>
        <Tex tex="\tfrac{1}{3} \times 90 = 30\,?" size={88} color={f >= nope ? C.red : C.ink} />
      </div>
      <div style={{ position: 'absolute', left: PA + 40, top: 560, fontSize: 110, fontWeight: 900, color: C.red, opacity: ease(f, nope, 6), transform: `rotate(-6deg) scale(${1 + 0.25 * (1 - ease(f, nope, 8))})`, transformOrigin: 'left center' }}>
        Nope!
      </div>
    </>
  );
};

const CHOICE_VALUES = ['18', '30', '36', '40', '45'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bump = (i: number) => pulse(f, at(scene, 3, 0.16 + i * 0.145), 16);
  const pg = (s: number, d = 50) => pulse(f, s, d);
  const hl = (a: string, b: string, s: number) => <Seg a={MA(P3[a])} b={MA(P3[b])} color={C.amber} width={18} opacity={pg(s, 50)} />;
  const segP = (a: string, b: string, i: number) => <Seg a={MA(P3[a])} b={MA(P3[b])} color={C.amber} width={20} opacity={0.9 * pulse(f, at(scene, 2, 0.02 + i * 0.13), 24)} />;
  const e1 = ease(f, at(scene, 1, 0.1), 10);
  const e2 = ease(f, at(scene, 1, 0.5), 10);
  const q = cen(names(MA, P3, 'QPSR'));
  const mp = (a: string, b: string, off: Pt): Pt => {
    const m = mid(MA(P3[a]), MA(P3[b]));
    return [m[0] + off[0], m[1] + off[1]];
  };
  return (
    <>
      <Stage>
        <Fig m={MA} lab={{ E: e1, F: e1, G: e2, H: e2 }} shade={1 + 0.5 * pg(at(scene, 2, 0.6), 40)}>
          {hl('A', 'E', at(scene, 1, 0.1))}
          {hl('B', 'F', at(scene, 1, 0.3))}
          {hl('C', 'G', at(scene, 1, 0.5))}
          {hl('D', 'H', at(scene, 1, 0.7))}
          {segP('A', 'F', 0)}
          {segP('B', 'G', 1)}
          {segP('C', 'H', 2)}
          {segP('D', 'E', 3)}
        </Fig>
      </Stage>
      <TexAt p={mp('A', 'E', [0, 72])} tex="\tfrac{1}{3}" start={at(scene, 1, 0.2)} end={at(scene, 1, 0.97)} color={C.amber} />
      <TexAt p={mp('B', 'F', [92, 22])} tex="\tfrac{1}{3}" start={at(scene, 1, 0.4)} end={at(scene, 1, 0.97)} color={C.amber} />
      <TexAt p={mp('C', 'G', [0, -66])} tex="\tfrac{1}{3}" start={at(scene, 1, 0.6)} end={at(scene, 1, 0.97)} color={C.amber} />
      <TexAt p={mp('D', 'H', [-100, -26])} tex="\tfrac{1}{3}" start={at(scene, 1, 0.8)} end={at(scene, 1, 0.97)} color={C.amber} />
      <TexAt p={q} tex="?" start={at(scene, 2, 0.62)} size={80} color={C.violet} />
      <Pill x={PA} y={120} color={C.violet} style={{ ...fadeUp(f, 0), fontSize: 34 }}>AMC 8-style</Pill>
      <div style={{ position: 'absolute', left: PA, top: 190, width: 900, background: C.card, borderRadius: 32, padding: '26px 44px', fontSize: 44, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        Parallelogram ABCD has <Mark on={at(scene, 0, 0.62)}>area&nbsp;90</Mark>. Points E, F, G, H lie on the sides, with
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 20px' }}>
          <Mark on={at(scene, 1, 0.1)}><Tex tex="AE = \tfrac{1}{3}\,AB" size={54} /></Mark>
          <Mark on={at(scene, 1, 0.3)}><Tex tex="BF = \tfrac{1}{3}\,BC" size={54} /></Mark>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 20px 6px' }}>
          <Mark on={at(scene, 1, 0.5)}><Tex tex="CG = \tfrac{1}{3}\,CD" size={54} /></Mark>
          <Mark on={at(scene, 1, 0.7)}><Tex tex="DH = \tfrac{1}{3}\,DA" size={54} /></Mark>
        </div>
        Segments <Mark on={at(scene, 2, 0.05)}>AF, BG, CH and DE</Mark> enclose the <Mark on={at(scene, 2, 0.62)}>shaded shape</Mark>. What is its area?
      </div>
      <div style={{ position: 'absolute', left: PA, top: 720, display: 'flex', gap: 20, ...fadeUp(f, 2) }}>
        {CHOICE_VALUES.map((v, i) => (
          <div key={v} style={{ background: bump(i) > 0.05 ? C.primarySoft : C.card, border: `4px solid ${bump(i) > 0.05 ? C.primary : 'transparent'}`, borderRadius: 18, padding: '10px 22px', fontSize: 52, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.12 * bump(i)})` }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        ))}
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = fadeTo(f, at(scene, 0, 0.97), 0, 8);
  const arr = (a: string, b: string, i: number) => <Arrow a={MA(P3[a])} b={MA(P3[b])} progress={ease(f, at(scene, 0, 0.1 + i * 0.14), 24)} color={C.amber} opacity={out} />;
  return (
    <>
      <Stage>
        <Fig m={MA} lab={{ E: 1, F: 1, G: 1, H: 1 }}>
          {arr('A', 'F', 0)}
          {arr('B', 'G', 1)}
          {arr('C', 'H', 2)}
          {arr('D', 'E', 3)}
        </Fig>
      </Stage>
      <Eq y={330} start={at(scene, 0, 0.62)} tex="\text{shaded} = \,?\;\;\;(\text{out of } 90)" size={64} />
    </>
  );
};

const makePause = (seconds: number, fig: React.ReactNode, tex: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>{fig}</Stage>
      <div style={{ position: 'absolute', left: PA, top: 150, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}>
        <Tex tex={tex} size={64} />
      </div>
      <Countdown scene={scene} seconds={seconds} x={1420} y={590} tick={TICK} />
    </>
  );
};

// ----- Solution 1: squish -----

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = ease(f, at(scene, 1, 0.08), 60);
  const st = ease(f, at(scene, 1, 0.5), 60);
  const m = S1(sh, st);
  const strips = fadeUp(f, at(scene, 1, 0.05)).opacity as number;
  const stripsOut = fadeTo(f, at(scene, 2, 0.02), 0, 12);
  const tk = pulse(f, at(scene, 2, 0.3), 40);
  const sq = SQ1;
  const A = sq(P3.A);
  const B = sq(P3.B);
  const D = sq(P3.D);
  const lab4 = ease(f, at(scene, 3, 0.35), 10);
  const labs: Record<string, number> = f < at(scene, 1, 0) ? { E: 1, F: 1, G: 1, H: 1 } : { E: 1, F: 1, G: 1, H: 1 };
  const pm = (a: string, b: string, off: Pt): Pt => {
    const mm = mid(m(P3[a]), m(P3[b]));
    return [mm[0] + off[0], mm[1] + off[1]];
  };
  return (
    <>
      <Stage>
        <Fig m={m} lab={labs}>
          {[1, 2, 3, 4, 5, 6, 7].map((j) => {
            const t = j / 8;
            const a = m(lerp(P3.D, P3.A, t));
            const b = m(lerp(P3.C, P3.B, t));
            return <Seg key={j} a={a} b={b} color={C.muted} width={3} opacity={0.7 * strips * stripsOut} />;
          })}
          <Ticks m={m} p={P3} color={C.amber} len={30} width={9} opacity={tk} />
        </Fig>
        <Bracket a={A} b={D} n={[-1, 0]} d={96} label="3" color={C.ink} opacity={lab4} />
      </Stage>
      <TexAt p={[A[0] + (B[0] - A[0]) / 6, A[1] + 50]} tex="1" size={56} start={at(scene, 3, 0.5)} color={C.amber} />
      <TexAt p={[B[0] + 54, B[1] - (B[1] - sq(P3.C)[1]) / 6]} tex="1" size={56} start={at(scene, 3, 0.62)} color={C.amber} />
      <TexAt p={[sq(P3.C)[0] - (B[0] - A[0]) / 6, sq(P3.C)[1] - 76]} tex="1" size={56} start={at(scene, 3, 0.75)} color={C.amber} />
      <TexAt p={[D[0] - 56, D[1] + (A[1] - D[1]) / 6]} tex="1" size={56} start={at(scene, 3, 0.88)} color={C.amber} />
      <Chip x={PS} y={200} start={at(scene, 1, 0.12)} end={at(scene, 1, 0.5)}>same area</Chip>
      <Chip x={PS} y={200} start={at(scene, 1, 0.55)} end={at(scene, 2, 0.02)}>every area × the same number</Chip>
      <Chip x={PS} y={200} start={at(scene, 2, 0.45)} end={at(scene, 3, 0.02)}>the shaded fraction stays the same</Chip>
      <TexAt p={[lerp(m(P3.B), m(P3.F), 0.5)[0] + 70, lerp(m(P3.B), m(P3.F), 0.5)[1]]} tex="\tfrac{1}{3}" size={64} start={at(scene, 2, 0.2)} end={at(scene, 3, 0.02)} color={C.amber} />
    </>
  );
};

const SqFig: React.FC<{ m?: Mapper; p?: Rec; lab?: Record<string, number>; shade?: number; under?: React.ReactNode; children?: React.ReactNode; ticks?: number }> = ({ m = SQ1, p = P3, lab, shade, under, children, ticks = 1 }) => (
  <Stage>
    <Fig m={m} p={p} lab={lab} shade={shade} under={under} ticks={ticks}>
      {children}
    </Fig>
  </Stage>
);

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = SQ1;
  const c = mid(m(P3.A), m(P3.C));
  const turn = ease(f, at(scene, 0, 0.2), 55) * 90;
  const ghost = ease(f, at(scene, 0, 0.1), 8) * fadeTo(f, at(scene, 1, 0.02), 0, 10);
  const Pp = m(P3.P);
  const A = m(P3.A);
  const B = m(P3.B);
  const Fp = m(P3.F);
  const Qp = m(P3.Q);
  const Rp = m(P3.R);
  const Sp = m(P3.S);
  const ang = ease(f, at(scene, 2, 0.2), 10);
  const ratioOn = at(scene, 3, 0.1);
  const hiBF = pulse(f, at(scene, 3, 0.06), 30);
  const hiAB = pulse(f, at(scene, 3, 0.16), 30);
  const hiBP = pulse(f, at(scene, 3, 0.32), 30);
  const hiAP = pulse(f, at(scene, 3, 0.44), 30);
  const abf = Math.min(ease(f, at(scene, 2, 0.1), 14), fadeTo(f, at(scene, 4, 0.02), 0, 12));
  const abpS = ease(f, at(scene, 2, 0.1), 14);
  const six = ease(f, at(scene, 1, 0.5), 10);
  // copies of ABP by quarter turns (L5)
  const copy = (k: number) => {
    const t0 = at(scene, 4, 0.08 + (k - 1) * 0.2);
    const a = (k - 1) * 90 + 90 * ease(f, t0, 24);
    return f >= t0 ? (
      <Rot key={k} c={c} deg={a}>
        <Fill pts={names(m, P3, 'ABP')} color={TRI[k]} o={0.32} />
      </Rot>
    ) : null;
  };
  const abpBase = ease(f, at(scene, 4, 0.04), 12);
  const labels: Record<string, number> = { F: 1, G: 1, P: 0, Q: ease(f, at(scene, 4, 0.55), 8) };
  const pLab = ease(f, at(scene, 1, 0.3), 8);
  const sLab = ease(f, at(scene, 3, 0.55), 10);
  const AP = lerp(A, Pp, 0.45);
  return (
    <>
      <Stage>
        <Fig m={m} lab={labels} ticks={0.5}>
          <Fill pts={names(m, P3, 'ABF')} color={C.violet} o={0.2 * abf} />
          <Fill pts={names(m, P3, 'ABP')} color={C.primary} o={0.3 * abpS * (1 - abpBase) + 0.32 * abpBase} stroke={C.primary} so={abpS * fadeTo(f, at(scene, 4, 0.04), 0, 10)} />
          {copy(1)}
          {copy(2)}
          {copy(3)}
          <Seg a={m(P3.B)} b={Fp} color={C.amber} width={20} opacity={hiBF} />
          <Seg a={A} b={B} color={C.amber} width={20} opacity={hiAB} />
          <Seg a={B} b={Pp} color={C.amber} width={20} opacity={hiBP} />
          <Seg a={A} b={Pp} color={C.amber} width={20} opacity={hiAP} />
          <Rot c={c} deg={turn}>
            <Seg a={A} b={Fp} color={C.amber} width={14} opacity={ghost} dashed />
          </Rot>
          <RightMark p={Pp} a={A} b={B} color={C.ink} opacity={ease(f, at(scene, 1, 0.2), 8)} />
          <RightMark p={Pp} a={Qp} b={Sp} color={C.violet} opacity={ease(f, at(scene, 1, 0.62), 8)} />
          <RightMark p={Qp} a={Pp} b={Rp} color={C.violet} opacity={ease(f, at(scene, 1, 0.68), 8)} />
          <RightMark p={Rp} a={Qp} b={Sp} color={C.violet} opacity={ease(f, at(scene, 1, 0.74), 8)} />
          <RightMark p={Sp} a={Rp} b={Pp} color={C.violet} opacity={ease(f, at(scene, 1, 0.8), 8)} />
          <RightMark p={B} a={A} b={Fp} color={C.ink} opacity={ang} />
          <Arc p={A} a={B} b={Fp} r={80} opacity={ang} />
          <Label p={[lerp(B, Pp, 0.5)[0] + 48, lerp(B, Pp, 0.5)[1]]} text="s" color={C.amber} opacity={sLab} size={56} />
          <Label p={[AP[0] - 10, AP[1] - 56]} text="3s" color={C.amber} opacity={ease(f, at(scene, 3, 0.8), 10)} size={56} />
          <Label p={[Pp[0] - 6, Pp[1] + 74]} text="P" color={C.violet} opacity={pLab} size={52} />
          <Label p={[lerp(A, Qp, 0.5)[0] - 52, lerp(A, Qp, 0.5)[1] - 36]} text="s" color={C.amber} opacity={ease(f, at(scene, 4, 0.8), 10)} size={56} />
          <Label p={[lerp(Qp, Pp, 0.72)[0] + 4, lerp(Qp, Pp, 0.72)[1] - 50]} text="2s" color={C.green} opacity={ease(f, at(scene, 5, 0.6), 10)} size={56} />
        </Fig>
      </Stage>
      <Chip x={PS} y={170} start={at(scene, 0, 0.1)} end={at(scene, 1, 0.02)}>quarter turn</Chip>
      <Chip x={PS} y={170} start={at(scene, 1, 0.55)} end={at(scene, 2, 0.02)} color={C.primary}>square</Chip>
      <Chip x={PS} y={170} start={at(scene, 2, 0.62)} end={at(scene, 3, 0.02)}>same shape</Chip>
      <Eq x={PS} y={250} start={ratioOn} tex="BF = \tfrac{1}{3}\,AB \;\rightarrow\; BP = \tfrac{1}{3}\,AP" size={52} end={at(scene, 4, 0.02)} />
      <Eq x={PS} y={400} start={at(scene, 3, 0.55)} tex="BP = s" end={at(scene, 4, 0.02)} />
      <Eq x={PS} y={500} start={at(scene, 3, 0.8)} tex="AP = 3s" end={at(scene, 4, 0.02)} />
      <Eq x={PS} y={300} start={at(scene, 5, 0.3)} tex="QP = 3s - s = 2s" size={64} color={C.green} />
    </>
  );
};

const Sol1c: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = SQ1;
  const s = dist(m(P3.B), m(P3.P)); // little square side in px
  const bx = PS;
  const by = 250;
  const L2 = at(scene, 1, 0.02);
  const L3 = at(scene, 3, 0.02);
  const tileO = Math.min(ease(f, at(scene, 0, 0.45), 12), fadeTo(f, L2, 0, 12));
  const boxO = Math.min(ease(f, L2, 14), fadeTo(f, L3, 0, 12));
  const pm = pulse(f, at(scene, 0, 0.05), 50);
  const under = (
    <>
      {names(m, P3, 'ABP') && <Fill pts={names(m, P3, 'ABP')} color={TRI[0]} o={0.3 + 0.25 * pm} />}
      <Fill pts={names(m, P3, 'BCS')} color={TRI[1]} o={0.3 + 0.25 * pm} />
      <Fill pts={names(m, P3, 'CDR')} color={TRI[2]} o={0.3 + 0.25 * pm} />
      <Fill pts={names(m, P3, 'DAQ')} color={TRI[3]} o={0.3 + 0.25 * pm} />
    </>
  );
  const tx = bx;
  const ty = by;
  return (
    <>
      <Stage>
        <Fig m={m} lab={{ P: 1, Q: 1 }} shade={1 + 0.4 * pm} under={under} ticks={0} />
        {/* the s-by-s tile */}
        <g opacity={tileO}>
          <rect x={tx} y={ty} width={s} height={s} fill={C.primarySoft} stroke={C.primary} strokeWidth={6} />
          <Label p={[tx + s / 2, ty - 36]} text="s" color={C.primary} size={56} />
          <Label p={[tx - 36, ty + s / 2]} text="s" color={C.primary} size={56} />
        </g>
        {/* the s-by-3s box, the corner triangle is half of it */}
        <g opacity={boxO}>
          <Fill pts={[[tx, ty + 3 * s], [tx + s, ty + 3 * s], [tx, ty]]} color={C.violet} o={0.3} />
          <rect x={tx} y={ty} width={s} height={3 * s} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />
          <line x1={tx} y1={ty + s} x2={tx + s} y2={ty + s} stroke={C.muted} strokeWidth={4} />
          <line x1={tx} y1={ty + 2 * s} x2={tx + s} y2={ty + 2 * s} stroke={C.muted} strokeWidth={4} />
          <line x1={tx + s} y1={ty} x2={tx} y2={ty + 3 * s} stroke={C.violet} strokeWidth={7} strokeLinecap="round" opacity={0} />
          <line x1={tx + s} y1={ty + 3 * s} x2={tx} y2={ty} stroke={C.violet} strokeWidth={7} strokeLinecap="round" />
          <Label p={[tx + s / 2, ty + 3 * s + 42]} text="s" color={C.primary} size={56} />
          <Label p={[tx - 44, ty + 1.5 * s]} text="3s" color={C.primary} size={56} />
        </g>
      </Stage>
      <Chip x={tx + s + 40} y={ty + 6} start={at(scene, 0, 0.5)} end={L2} color={C.primary}>little square</Chip>
      <Eq x={1240} y={300} start={at(scene, 1, 0.4)} end={L3} tex="\tfrac{1}{2} \times s \times 3s = 1\tfrac{1}{2}" size={52} />
      <Eq x={1240} y={410} start={at(scene, 1, 0.78)} end={L3} tex="4 \times 1\tfrac{1}{2} = 6" size={56} />
      <Eq x={1240} y={510} start={at(scene, 2, 0.35)} end={L3} tex="2s \times 2s = 4" size={56} />
      <Eq x={1240} y={640} start={at(scene, 2, 0.75)} end={L3} tex="6 + 4 = 10" size={64} color={C.violet} />
      <Eq x={PS} y={260} start={at(scene, 3, 0.14)} tex="\tfrac{4}{10} = \tfrac{2}{5}" size={72} />
      <Eq x={PS} y={430} start={at(scene, 3, 0.45)} tex="\tfrac{2}{5} \times 90 = 36" size={72} />
      <Confetti x={1560} y={690} start={at(scene, 3, 0.8)} seed={5} />
      <Badge x={1560} y={690} w={480} text="C · 36" start={at(scene, 3, 0.8)} />
    </>
  );
};

// ----- Solution 2: extend a line -----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M2;
  const p = P3;
  const A = m(p.A);
  const B = m(p.B);
  const Cc = m(p.C);
  const D = m(p.D);
  const Fp = m(p.F);
  const G = m(p.G);
  const X = m(X0);
  const shrink = ease(f, at(scene, 1, 0.25), 20);
  const ext = ease(f, at(scene, 2, 0.4), 40);
  const L3 = at(scene, 3, 0.02);
  const L4 = at(scene, 3, 0.55);
  const L5 = at(scene, 4, 0.02);
  const ghostC = lerp(p.C, p.F, shrink);
  const ghost = Math.min(ease(f, at(scene, 0, 0.1), 8), fadeTo(f, at(scene, 2, 0.02), 0, 10));
  const abfO = ease(f, at(scene, 1, 0.1), 12);
  const unitPx = (B[0] - A[0]) / 3;
  const abfTint = f >= L3 ? 0.3 : 0.22;
  const bc = ease(f, L3 + 10, 12);
  return (
    <>
      <Stage>
        <Fig m={m} lab={{ F: ease(f, at(scene, 0, 0.1), 8), G: ease(f, at(scene, 2, 0.1), 8), P: ease(f, at(scene, 2, 0.1), 8) }} ticks={0.6}
          under={
            <>
              <Fill pts={names(m, p, 'ABF')} color={f >= L3 ? C.violet : C.amber} o={abfTint * abfO} />
              <Fill pts={[A, B, lerp(Cc, Fp, shrink)]} color={C.blue} o={0.2 * ghost} stroke={C.blue} so={ghost} sw={6} />
              <Fill pts={[Fp, Cc, X]} color={C.violet} o={0.14 * ease(f, L3, 12)} />
            </>
          }
        >
          {/* BF highlighted */}
          <Seg a={B} b={Fp} color={C.amber} width={20} opacity={Math.min(abfO, fadeTo(f, L3, 0.0, 10))} />
          {/* AF extended, DC extended */}
          <Seg a={Fp} b={X} color={C.violet} width={8} progress={ext} dashed />
          <Seg a={Cc} b={X} color={C.ink} width={6} progress={ext} dashed />
          <Label p={[X[0] + 50, X[1] + 4]} text="X" opacity={ease(f, at(scene, 2, 0.75), 8)} />
          <Label p={[(A[0] + B[0]) / 2 - 0, B[1] + 52]} text="3" color={C.amber} opacity={ease(f, L5 + 4, 10)} size={56} />
          <Bracket a={G} b={Cc} n={[0, -1]} d={96} label="1" color={C.amber} opacity={ease(f, at(scene, 4, 0.38), 10)} />
          <Bracket a={Cc} b={X} n={[0, -1]} d={96} label="6" color={C.green} opacity={ease(f, at(scene, 4, 0.58), 10)} />
          <Bracket a={G} b={X} n={[0, -1]} d={180} label="7" color={C.violet} opacity={ease(f, at(scene, 4, 0.82), 10)} />
          <Label p={[lerp(B, Fp, 0.5)[0] + 48, lerp(B, Fp, 0.5)[1] + 4]} text="1" color={C.amber} opacity={bc} size={56} />
          <Label p={[lerp(Fp, Cc, 0.5)[0] + 48, lerp(Fp, Cc, 0.5)[1] + 4]} text="2" color={C.green} opacity={bc} size={56} />
          <Label p={lerp(lerp(A, B, 0.5), Fp, 0.3)} text="15" size={56} color={C.ink} opacity={ease(f, at(scene, 1, 0.8), 10) * fadeTo(f, at(scene, 2, 0.02), 0, 10)} />
        </Fig>
      </Stage>
      <TexAt p={[B[0] + 140, lerp(B, Fp, 0.5)[1] + 10]} tex="\tfrac{1}{3}\,BC" size={64} start={at(scene, 1, 0.2)} end={at(scene, 2, 0.02)} color={C.amber} />
      <TexAt p={[lerp(m(p.P), m(p.P), 0)[0] + 70, m(p.P)[1] - 20]} tex="?" size={80} start={at(scene, 2, 0.12)} end={at(scene, 2, 0.45)} color={C.violet} />
      <Eq y={590} start={at(scene, 0, 0.45)} end={at(scene, 2, 0.02)} tex="\tfrac{1}{2} \times 90 = 45" />
      <Eq y={690} start={at(scene, 1, 0.6)} end={at(scene, 2, 0.02)} tex="\tfrac{1}{3} \times 45 = 15" />
      <Eq y={600} start={at(scene, 3, 0.3)} end={L4} tex="FC = 2 \times FB" />
      <Eq y={600} start={L4 + 6} end={L5} tex="CX = 2 \times AB" />
      <Eq y={640} start={at(scene, 4, 0.85)} tex="GX = 1 + 6 = 7" color={C.violet} />
      <Chip x={PA} y={520} start={at(scene, 3, 0.2)} end={L4} color={C.green}>×2</Chip>
    </>
  );
};

const Sol2b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = M2;
  const p = P3;
  const A = m(p.A);
  const Fp = m(p.F);
  const Pp = m(p.P);
  const X = m(X0);
  const L1 = at(scene, 1, 0.02);
  const L2 = at(scene, 2, 0.02);
  const L3 = at(scene, 3, 0.02);
  const L4 = at(scene, 4, 0.02);
  const L5 = at(scene, 4, 0.02);
  const bow = Math.min(ease(f, at(scene, 0, 0.1), 12), fadeTo(f, L1, 0, 10));
  const extO = fadeTo(f, L3, 0, 14);
  const four = ease(f, L3, 12);
  const cornerLab = (k: number, n: string) => {
    const t = names(m, p, n);
    return <Label key={n} p={cen(t)} text="13½" size={50} opacity={ease(f, at(scene, 3, 0.05 + k * 0.07), 10)} />;
  };
  return (
    <>
      <Stage>
        <Fig m={m} lab={{ F: 1, G: 1, P: 1 }} ticks={0.6} shade={1}
          under={
            <>
              <Fill pts={names(m, p, 'PBA')} color={C.violet} o={0.3 * bow} />
              <Fill pts={[Pp, m(p.G), X]} color={C.amber} o={0.3 * bow * extO} />
              <Fill pts={names(m, p, 'ABF')} color={C.violet} o={0.14 * ease(f, L2, 12) * fadeTo(f, L3, 0, 10)} stroke={C.violet} so={ease(f, L2, 12) * fadeTo(f, L3, 0, 10)} sw={5} />
              <Fill pts={names(m, p, 'ABP')} color={TRI[0]} o={0.3 * Math.max(ease(f, L2, 12) * fadeTo(f, L3, 0, 1), four)} />
              <Fill pts={names(m, p, 'BCS')} color={TRI[1]} o={0.3 * four} />
              <Fill pts={names(m, p, 'CDR')} color={TRI[2]} o={0.3 * four} />
              <Fill pts={names(m, p, 'DAQ')} color={TRI[3]} o={0.3 * four} />
            </>
          }
        >
          <Seg a={Fp} b={X} color={C.violet} width={8} dashed opacity={extO} />
          <Seg a={m(p.C)} b={X} color={C.ink} width={6} dashed opacity={extO} />
          <Label p={[X[0] + 50, X[1] + 4]} text="X" opacity={extO} />
          <Seg a={A} b={Pp} color={C.green} width={18} opacity={Math.min(ease(f, at(scene, 1, 0.55), 8), fadeTo(f, L2, 0, 10))} />
          <Seg a={Pp} b={Fp} color={C.amber} width={18} opacity={Math.min(ease(f, at(scene, 1, 0.82), 8), fadeTo(f, L2, 0, 10))} />
          {cornerLab(0, 'ABP')}
          {cornerLab(1, 'BCS')}
          {cornerLab(2, 'CDR')}
          {cornerLab(3, 'DAQ')}
        </Fig>
      </Stage>
      <Eq y={590} start={at(scene, 0, 0.5)} end={L1} tex="AP : PX = 3 : 7" size={64} />
      <Eq y={540} start={at(scene, 1, 0.1)} end={L2} tex="AF = 10" />
      <Eq y={630} start={at(scene, 1, 0.35)} end={L2} tex="AX = 3 \times 10 = 30" />
      <Eq y={720} start={at(scene, 1, 0.65)} end={L2} tex="AP = \tfrac{3}{10} \times 30 = 9" color={C.violet} />
      <Eq y={600} start={at(scene, 2, 0.45)} end={L3} tex="\tfrac{9}{10} \times 15 = 13\tfrac{1}{2}" size={64} />
      <Eq y={240} start={at(scene, 3, 0.25)} end={L5} tex="4 \times 13\tfrac{1}{2} = 54" size={64} />
      <Eq y={370} start={at(scene, 3, 0.5)} end={L5} tex="90 - 54 = 36" size={64} />
      <Badge x={1400} y={650} w={600} sub="Same answer!" text="C · 36" start={at(scene, 3, 0.82)} end={L5} />
      <div style={{ position: 'absolute', left: 980, top: 290, width: 860, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 52, fontWeight: 800, lineHeight: 1.35, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, L5) }}>
        Every step on the real picture
        <div style={{ color: C.primary, marginTop: 14 }}>The squish is faster</div>
      </div>
    </>
  );
};

// ----- Traps -----

const Header: React.FC<{ text: string; start: number; end?: number; x?: number; cross?: number }> = ({ text, start, end, x = PA, cross = 0 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (end === undefined ? 1 : fadeTo(f, end, 0, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 130, display: 'flex', alignItems: 'center', ...s, opacity: o }}>
      <div style={{ background: C.red, color: '#fff', borderRadius: 999, padding: '10px 32px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>
      <XIcon opacity={cross} />
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const m = MA;
  const sq = MT;
    const para = f < T(2, 0) ? 1 : f < T(4, 0) ? fadeTo(f, T(2, 0), 0, 12) : ease(f, T(4, 0), 12);
  const squareO = f < T(2, 0) ? 0 : f < T(4, 0) ? ease(f, T(2, 0), 12) : fadeTo(f, T(4, 0), 0, 12);
  const tri = (a: string, b: string, c: string) => names(m, P3, a + b + c);
  // L1: four triangles of the "ABF" kind
  const types = ['ABF', 'BCG', 'CDH', 'DAE'];
  const slide = (i: number) => ease(f, T(0, 0.5 + i * 0.1), 14);
  const lab15 = (i: number) => ease(f, T(0, 0.55 + i * 0.1), 10);
  const over = pulse(f, T(1, 0.05), 60);
  const tinies = ['BPF', 'AEQ', 'CSG', 'DRH'];
  const tinyO = ease(f, T(1, 0.05), 10) * (f < T(1, 0.55) ? 1 : fadeTo(f, T(1, 0.55), 0.55, 12));
  const corners = ['ABP', 'BCS', 'CDR', 'DAQ'];
  const e = ease(f, T(5, 0.1), 14);
  const SA = sq(P3.A);
  const SB = sq(P3.B);
  const SP = sq(P3.P);
  const cs = [mk(0, 0, 1)(P3.A)];
  void cs;
  const apO = ease(f, T(2, 0.2), 10);
  const hypO = ease(f, T(3, 0.1), 10);
  return (
    <>
      <Stage>
        <Fig
          m={m}
          opacity={para}
          shade={f >= T(8, 0) ? 1 : 1}
          lab={{ P: f >= T(1, 0.1) && f < T(2, 0) ? 1 : 0 }}
          under={
            <>
              {types.map((t, i) => (
                <Fill key={t} pts={tri(t[0], t[1], t[2])} color={TRI[i]} o={0.26 * slide(i) * fadeTo(f, T(2, 0), 0, 12)} />
              ))}
              {tinies.map((t) => (
                <Fill key={t} pts={tri(t[0], t[1], t[2])} color={C.red} o={0.75 * tinyO * (0.6 + 0.4 * over) * fadeTo(f, T(2, 0), 0, 10)} stroke={C.red} so={tinyO} sw={5} />
              ))}
              {corners.map((t, i) => (
                <Fill key={t} pts={tri(t[0], t[1], t[2])} color={TRI[i]} o={0.3 * e} />
              ))}
            </>
          }
        >
          {types.map((t, i) => {
            const cc = cen(tri(t[0], t[1], t[2]));
            return <Label key={t} p={cc} text="15" size={52} opacity={lab15(i) * fadeTo(f, T(1, 0), 0.0, 10)} />;
          })}
        </Fig>
        <Fig m={sq} opacity={squareO} lab={{ P: 1 }} ticks={0.5}
          under={
            <>
              <Fill pts={names(sq, P3, 'ABP')} color={C.amber} o={0.22 * ease(f, T(3, 0.05), 12)} />
            </>
          }
        >
          <Seg a={SA} b={SP} color={C.amber} width={18} opacity={Math.max(apO, 0) * (f < T(3, 0) ? 1 : 0.9)} />
          <Seg a={SA} b={SB} color={C.red} width={18} opacity={hypO} />
          <Label p={[(SA[0] + SB[0]) / 2, SB[1] + 56]} text="3s?" color={C.red} opacity={ease(f, T(2, 0.3), 10)} size={56} />
          <Label p={[lerp(SA, SP, 0.55)[0] + 4, lerp(SA, SP, 0.55)[1] + 54]} text="3s" color={C.amber} opacity={apO} size={56} />
        </Fig>
        {/* L7: the midpoint version beside the thirds figure */}
        <g opacity={ease(f, T(4, 0.2), 12) * fadeTo(f, T(5, 0), 0, 10)}>
          <Fig m={mk(1010, 640, 1.4)} p={figPts(0.5)} corners={0} ticks={0} segs={1} />
        </g>
      </Stage>
      <Header text="Choice B · 30" start={T(0, 0)} end={T(2, 0)} cross={ease(f, T(1, 0.05), 10)} />
      <Header text="Choice D · 40" start={T(2, 0)} end={T(4, 0)} cross={ease(f, T(3, 0.85), 10)} />
      <Header text="Choice A · 18" start={T(4, 0)} end={T(5, 0)} cross={ease(f, T(4, 0.8), 10)} />
      <Header text="Choice E · 45" start={T(5, 0)} cross={ease(f, T(5, 0.8), 10)} />
      {/* B */}
      <Eq y={250} start={T(0, 0.1)} end={T(0, 0.45)} tex="\tfrac{1}{3} \times 90 = 30" size={72} />
      <Eq y={250} start={T(0, 0.75)} end={T(2, 0)} tex="90 - 4 \times 15 = 30" size={64} />
      <Chip x={PA} y={365} start={T(1, 0.3)} end={T(2, 0)} color={C.red}>taken away twice</Chip>
      <Eq y={470} start={T(1, 0.5)} end={T(2, 0)} tex="BPF = \tfrac{1}{10} \times 15 = 1\tfrac{1}{2}" size={56} />
      <Eq y={570} start={T(1, 0.72)} end={T(2, 0)} tex="4 \times 1\tfrac{1}{2} = 6" size={56} />
      <Eq y={670} start={T(1, 0.88)} end={T(2, 0)} tex="30 + 6 = 36" size={64} color={C.green} />
      {/* D */}
      <Eq y={250} start={T(2, 0.45)} end={T(4, 0)} tex="\dfrac{2s \times 2s}{3s \times 3s} = \dfrac{4}{9}" size={60} />
      <Eq y={430} start={T(2, 0.75)} end={T(4, 0)} tex="\tfrac{4}{9} \times 90 = 40" size={64} />
      <Eq y={580} start={T(3, 0.55)} end={T(4, 0)} tex="\text{big square} = 10 \text{ little squares}" size={52} />
      <Eq y={670} start={T(3, 0.8)} end={T(4, 0)} tex="\text{not } 9" size={60} color={C.red} />
      {/* A */}
      <Eq y={250} start={T(4, 0.45)} end={T(5, 0)} tex="\tfrac{1}{5} \times 90 = 18" size={72} />
      <Text x={1010} y={670} w={500} size={44} weight={800} color={C.muted} style={{ opacity: ease(f, T(4, 0.5), 10) * fadeTo(f, T(5, 0), 0, 10) }}>midpoints</Text>
      {/* E */}
      <Eq y={250} start={T(5, 0.3)} tex="\tfrac{1}{2} \times 90 = 45" size={72} />
      <Eq y={400} start={T(5, 0.62)} tex="54 > 45" size={84} color={C.red} />
      <Chip x={PA} y={560} start={T(5, 0.75)} color={C.red}>more than half</Chip>
    </>
  );
};

// ----- Variant -----

const VU = 1 / 4;
const VP = figPts(VU);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = 1 / 3 - (1 / 3 - VU) * ease(f, at(scene, 0, 0.12), 50);
  const p = figPts(u);
  const tagT = at(scene, 0, 0.4);
  const mp = (a: string, b: string, off: Pt): Pt => {
    const mm = mid(MA(p[a]), MA(p[b]));
    return [mm[0] + off[0], mm[1] + off[1]];
  };
  return (
    <>
      <Stage>
        <Fig m={MA} p={p} lab={{ E: 1, F: 1, G: 1, H: 1 }} />
      </Stage>
      <TexAt p={mp('A', 'E', [0, 72])} tex="\tfrac{1}{4}" start={tagT} color={C.amber} />
      <TexAt p={mp('B', 'F', [92, 22])} tex="\tfrac{1}{4}" start={tagT + 4} color={C.amber} />
      <TexAt p={mp('C', 'G', [0, -66])} tex="\tfrac{1}{4}" start={tagT + 8} color={C.amber} />
      <TexAt p={mp('D', 'H', [-100, -26])} tex="\tfrac{1}{4}" start={tagT + 12} color={C.amber} />
      <Chip x={PA} y={170} start={at(scene, 0, 0.62)} color={C.violet}>Area 51</Chip>
      <Eq y={310} start={at(scene, 0, 0.85)} tex="\text{shaded} = \,?" size={72} />
    </>
  );
};

const VariantFig = (
  <Fig m={MA} p={VP} lab={{ E: 1, F: 1, G: 1, H: 1 }} />
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = ease(f, at(scene, 0, 0.04), 40);
  const st = ease(f, at(scene, 0, 0.18), 40);
  const m = S1(sh, st);
  const sq = SQ1;
  const s = dist(sq(VP.B), sq(VP.P));
  const L2 = at(scene, 1, 0.02);
  const L3 = at(scene, 2, 0.02);
  const L4 = at(scene, 3, 0.02);
  const bx = PS;
  const by = 220;
  const boxO = Math.min(ease(f, L2, 12), fadeTo(f, L4, 0, 12));
  const sLab = ease(f, at(scene, 0, 0.55), 10);
  const A = sq(VP.A);
  const Pp = sq(VP.P);
  const Qp = sq(VP.Q);
  const Bb = sq(VP.B);
  const lq = lerp(Qp, Pp, 0.5);
  const lp = lerp(A, Pp, 0.78);
  const pmove = ease(f, at(scene, 1, 0.1), 12);
  const shadeHi = pulse(f, at(scene, 2, 0.05), 50);
  return (
    <>
      <Stage>
        <Fig m={m} p={VP} lab={{ E: 1, F: 1, G: 1, H: 1 }} shade={1 + 0.5 * shadeHi}
          under={<Fill pts={names(sq, VP, 'ABP')} color={C.violet} o={0.3 * pmove * fadeTo(f, L3, 0.5, 12)} />}
        >
          <Label p={[lerp(Bb, Pp, 0.5)[0] + 38, lerp(Bb, Pp, 0.5)[1]]} text="s" color={C.amber} opacity={sLab} size={56} />
          <Label p={[lp[0] + 4, lp[1] + 52]} text="4s" color={C.amber} opacity={sLab} size={56} />
          <Label p={[lerp(A, Qp, 0.5)[0] - 6, lerp(A, Qp, 0.5)[1] - 40]} text="s" color={C.amber} opacity={sLab} size={56} />
          <Label p={[lq[0] + 4, lq[1] - 48]} text="3s" color={C.green} opacity={ease(f, at(scene, 0, 0.88), 10)} size={56} />
        </Fig>
        <g opacity={boxO}>
          <Fill pts={[[bx, by + 4 * s], [bx + s, by + 4 * s], [bx, by]]} color={C.violet} o={0.3} />
          <rect x={bx} y={by} width={s} height={4 * s} fill="none" stroke={C.ink} strokeWidth={5} strokeDasharray="14 10" />
          {[1, 2, 3].map((j) => <line key={j} x1={bx} y1={by + j * s} x2={bx + s} y2={by + j * s} stroke={C.muted} strokeWidth={4} />)}
          <line x1={bx + s} y1={by + 4 * s} x2={bx} y2={by} stroke={C.violet} strokeWidth={7} strokeLinecap="round" />
          <Label p={[bx + s / 2, by + 4 * s + 40]} text="s" color={C.primary} size={54} />
          <Label p={[bx - 46, by + 2 * s]} text="4s" color={C.primary} size={54} />
        </g>
      </Stage>
      <Eq x={PS} y={200} start={at(scene, 0, 0.3)} end={L2} tex="BF = \tfrac{1}{4}\,AB \rightarrow BP = \tfrac{1}{4}\,AP" size={52} />
      <Eq x={PS} y={330} start={at(scene, 0, 0.8)} end={L2} tex="\text{side} = 4s - s = 3s" size={60} />
      <Eq x={1190} y={290} start={at(scene, 1, 0.4)} end={L4} tex="\tfrac{1}{2} \times s \times 4s = 2" size={52} />
      <Eq x={1190} y={400} start={at(scene, 1, 0.75)} end={L4} tex="4 \times 2 = 8" size={56} />
      <Eq x={1190} y={510} start={at(scene, 2, 0.25)} end={L4} tex="3s \times 3s = 9" size={56} />
      <Eq x={1190} y={620} start={at(scene, 2, 0.75)} end={L4} tex="9 + 8 = 17" size={64} color={C.violet} />
      <Eq x={PS} y={230} start={at(scene, 3, 0.1)} tex="\tfrac{9}{17} \times 51" size={64} />
      <Eq x={PS} y={350} start={at(scene, 3, 0.3)} tex="51 \div 17 = 3" size={64} />
      <Eq x={PS} y={470} start={at(scene, 3, 0.52)} tex="3 \times 9 = 27" size={64} color={C.green} />
      <Confetti x={1600} y={690} start={at(scene, 3, 0.82)} seed={11} />
      <Answer x={1600} y={690} value="27" chime={CHIME} start={at(scene, 3, 0.82)} />
    </>
  );
};

// ----- Recap -----

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = ease(f, at(scene, 0, 0.12), 45);
  const st = ease(f, at(scene, 0, 0.42), 45);
  const m = S1(sh, st);
  const sq = SQ1;
  const c = mid(sq(P3.A), sq(P3.C));
  const s = dist(sq(P3.B), sq(P3.P));
  const L2 = at(scene, 2, 0.02);
  const cardOut = fadeTo(f, L2, 0, 10);
  const copy = (k: number) => {
    const t0 = at(scene, 1, 0.08 + (k - 1) * 0.16);
    const a = (k - 1) * 90 + 90 * ease(f, t0, 24);
    return f >= t0 ? (
      <Rot key={k} c={c} deg={a}>
        <Fill pts={names(sq, P3, 'ABP')} color={TRI[k]} o={0.32} />
      </Rot>
    ) : null;
  };
  const base = ease(f, at(scene, 1, 0.02), 12);
  return (
    <>
      <div style={{ opacity: cardOut }}>
        <Stage>
          <Fig m={m} ticks={0.6} lab={{}} under={<Fill pts={names(sq, P3, 'ABP')} color={TRI[0]} o={0.32 * base} />}>
            {copy(1)}
            {copy(2)}
            {copy(3)}
          </Fig>
          <g opacity={ease(f, at(scene, 1, 0.62), 12)}>
            <rect x={PS} y={440} width={s} height={s} fill={C.primarySoft} stroke={C.primary} strokeWidth={6} />
            <Label p={[PS + s / 2, 440 - 36]} text="s" color={C.primary} size={56} />
            <Label p={[PS - 36, 440 + s / 2]} text="s" color={C.primary} size={56} />
          </g>
        </Stage>
        <div style={{ position: 'absolute', left: PS, top: 170, width: 880, background: C.card, borderRadius: 32, padding: '22px 40px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 0, 0.5)), opacity: ease(f, at(scene, 0, 0.5), 12) * fadeTo(f, at(scene, 1, 0.02), 0, 12) }}>
          area fractions stay the same
        </div>
        <Eq x={PS + s + 60} y={470} start={at(scene, 1, 0.7)} tex="6 + 4 = 10" size={72} color={C.violet} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Until next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, <Fig m={MA} lab={{ E: 1, F: 1, G: 1, H: 1 }} />, '\\text{shaded} = \\,?\\;\\;\\;(\\text{out of } 90)'),
  sol1: Sol1,
  sol1b: Sol1b,
  sol1c: Sol1c,
  sol2: Sol2,
  sol2b: Sol2b,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, VariantFig, '\\text{area } 51:\\;\\text{shaded} = \\,?'),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the thirds figure with its four segments. No answer, no 36 / 2/5 / 4/10 / 13½ / 54.
export const Thumb: React.FC = () => {
  const m = mk(66, 500, 2.1);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Is it', <span key="n" style={{ color: C.red }}>30?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Fig m={m} size={58} />
        <g>
          <rect x={190} y={560} width={300} height={76} rx={24} fill={C.card} />
          <text x={340} y={598} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="middle" dominantBaseline="middle">Area 90</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};
