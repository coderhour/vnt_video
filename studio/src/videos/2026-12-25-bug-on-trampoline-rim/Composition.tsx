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

export const SLUG = '2026-12-25-bug-on-trampoline-rim';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// one colour per length, in figure AND equations
const AMB = '#f59f0a'; // PA
const AMB_D = '#d98300';
const BLU = '#1e8fe0'; // PC
const VIO = '#7b61ff'; // PB
const RED = C.red;
const OK = C.green;
const INK = '#333333';
const GREY = '#9aa3b2';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const pulse = (f: number, s: number, d = 30) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const doneOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;

// ---------------------------------------------------------------- geometry (circle scaled to radius 1, y up)
type View = { R: number; cx: number; cy: number };
const BASE: View = { R: 290, cx: 450, cy: 460 };
const sc = (v: View, p: Pt): Pt => [v.cx + v.R * p[0], v.cy - v.R * p[1]];
const s2 = Math.SQRT1_2;
const UA: Pt = [-s2, s2];
const UB: Pt = [s2, s2];
const UC: Pt = [s2, -s2];
const UD: Pt = [-s2, -s2];
const onC = (deg: number): Pt => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
const rot = (p: Pt, c: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  const x = p[0] - c[0];
  const y = p[1] - c[1];
  return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
};
const R0 = 5 / Math.SQRT2; // main circle radius when the side is 5
const RV = 13 / Math.SQRT2; // variant: side 13
const UP: Pt = [-1.7 / R0, 3.1 / R0];
const UF: Pt = [0.1 / R0, 0.7 / R0];
const UPV: Pt = [-0.0385 / RV, 9.1923 / RV];
const UQ = rot(UP, UB, 90); // P turned a quarter turn ccw around B (lands on PC)
const UQV = rot(UPV, UB, 90);
const TH = (Math.atan2(UP[1], UP[0]) * 180) / Math.PI;
const CORN: Record<string, Pt> = { A: UA, B: UB, C: UC, D: UD };
const V = { v: BASE };
const S = (p: Pt) => sc(BASE, p);
const off = (p: Pt, d: Pt): Pt => [p[0] + d[0], p[1] + d[1]];
const unitDir = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
/** Screen point at `dist` px from a vertex along the bisector of the directions to p and q (unit points). */
const bis = (vert: Pt, p: Pt, q: Pt, dist: number): Pt => {
  const a = unitDir(S(vert), S(p));
  const b = unitDir(S(vert), S(q));
  const m: Pt = [a[0] + b[0], a[1] + b[1]];
  const n = Math.hypot(m[0], m[1]) || 1;
  return [S(vert)[0] + (m[0] / n) * dist, S(vert)[1] + (m[1] / n) * dist];
};

// ---------------------------------------------------------------- svg primitives (unit points + a view)
type G = { v: View };
const Seg: React.FC<G & { a: Pt; b: Pt; color?: string; start?: number; end?: number; w?: number; dash?: string; o?: number; g?: number; dur?: number; u?: boolean }> = ({ v, a, b, color = INK, start = -50, end, w = 8, dash, o = 1, g = 0, dur = 14, u }) => {
  const f = useCurrentFrame();
  const p = F(f, start, dur);
  const vo = o * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (p <= 0 || vo <= 0) return null;
  const A = sc(v, a);
  const q = lerp(A, sc(v, b), p);
  return (
    <g opacity={vo}>
      {g > 0 && <line x1={A[0]} y1={A[1]} x2={q[0]} y2={q[1]} stroke={AMB} strokeWidth={w + 16} strokeLinecap="round" opacity={g * 0.5} />}
      {u && <line x1={A[0]} y1={A[1]} x2={q[0]} y2={q[1]} stroke="#fff" strokeWidth={w + 8} strokeLinecap="round" />}
      <line x1={A[0]} y1={A[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w + g * 4} strokeLinecap="round" strokeDasharray={dash} />
    </g>
  );
};

const Dot: React.FC<G & { p: Pt; start?: number; end?: number; color?: string; r?: number }> = ({ v, p, start = -50, end, color = INK, r = 13 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (s <= 0.01) return null;
  const q = sc(v, p);
  return <circle cx={q[0]} cy={q[1]} r={r * s} fill={color} stroke="#fff" strokeWidth={4} />;
};

const Poly: React.FC<G & { pts: Pt[]; color: string; a?: number; start?: number; end?: number; stroke?: string; sw?: number; o?: number; dash?: string }> = ({ v, pts, color, a = 0.18, start = -50, end, stroke, sw = 5, o: oo = 1, dash }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10) * oo;
  if (o <= 0) return null;
  return <polygon points={pts.map((p) => sc(v, p).join(',')).join(' ')} fill={a > 0 ? color : 'none'} fillOpacity={a * o} stroke={stroke ?? 'none'} strokeWidth={sw} strokeOpacity={o} strokeLinejoin="round" strokeDasharray={dash} />;
};

const Lb: React.FC<{ p: Pt; text: string; start?: number; end?: number; color?: string; size?: number; glow?: number; bg?: string }> = ({ p, text, start = -50, end, color = INK, size = 52, glow = 0, bg = 'rgba(255,255,255,0.94)' }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const w = Math.max(size * 1.0, text.length * size * 0.52 + 30);
  const k = 1 + glow * 0.18;
  return (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]}) scale(${k})`}>
      <rect x={-w / 2} y={-size * 0.68} width={w} height={size * 1.36} rx={size * 0.4} fill={bg} stroke={glow > 0 ? AMB : 'none'} strokeWidth={glow > 0 ? 6 : 0} />
      <text x={0} y={0} fill={color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

/** Plain halo text (no box), centred. */
const Halo: React.FC<{ p: Pt; text: string; start?: number; end?: number; color?: string; size?: number; rotate?: number }> = ({ p, text, start = -50, end, color = INK, size = 56, rotate = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  return <text x={p[0]} y={p[1]} opacity={o} transform={rotate ? `rotate(${rotate} ${p[0]} ${p[1]})` : undefined} fill={color} stroke="#fff" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>;
};

const arcPath = (vx: Pt, p: Pt, q: Pt, r: number) => {
  const a1 = Math.atan2(p[1] - vx[1], p[0] - vx[0]);
  let a2 = Math.atan2(q[1] - vx[1], q[0] - vx[0]);
  while (a2 - a1 > Math.PI) a2 -= 2 * Math.PI;
  while (a2 - a1 < -Math.PI) a2 += 2 * Math.PI;
  const pts = Array.from({ length: 21 }, (_, i) => {
    const a = a1 + ((a2 - a1) * i) / 20;
    return `${vx[0] + r * Math.cos(a)} ${vx[1] + r * Math.sin(a)}`;
  });
  return `M ${pts.join(' L ')}`;
};
/** Angle mark at `vert` between the directions to p and q (all unit points). */
const AngM: React.FC<G & { vert: Pt; p: Pt; q: Pt; r?: number; color?: string; start?: number; end?: number; w?: number; o?: number }> = ({ v, vert, p, q, r = 70, color = RED, start = -50, end, w = 9, o: oo = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end) * oo;
  if (o <= 0) return null;
  return <path d={arcPath(sc(v, vert), sc(v, p), sc(v, q), r)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;
};

/** Right-angle mark at `at` between the directions to p and q. */
const RAm: React.FC<G & { at: Pt; p: Pt; q: Pt; s?: number; start?: number; end?: number; color?: string; g?: number }> = ({ v, at: a, p, q, s = 34, start = -50, end, color = INK, g = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  const A = sc(v, a);
  const d1 = unitDir(A, sc(v, p));
  const d2 = unitDir(A, sc(v, q));
  const k = s * (1 + g * 0.4);
  const d = `M ${A[0] + d1[0] * k} ${A[1] + d1[1] * k} L ${A[0] + (d1[0] + d2[0]) * k} ${A[1] + (d1[1] + d2[1]) * k} L ${A[0] + d2[0] * k} ${A[1] + d2[1] * k}`;
  return <path d={d} fill="none" stroke={g > 0 ? AMB : color} strokeWidth={6 + g * 3} opacity={o} />;
};

/** n tick marks across the middle of segment a-b. */
const Tick: React.FC<G & { a: Pt; b: Pt; n?: number; color?: string; start?: number; end?: number; o?: number }> = ({ v, a, b, n = 1, color = INK, start = -50, end, o: oo = 1 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8) * oo;
  if (o <= 0) return null;
  const A = sc(v, a);
  const B = sc(v, b);
  const m = lerp(A, B, 0.5);
  const t = unitDir(A, B);
  const nv: Pt = [-t[1], t[0]];
  return (
    <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c: Pt = [m[0] + t[0] * (i - (n - 1) / 2) * 16, m[1] + t[1] * (i - (n - 1) / 2) * 16];
        return <line key={i} x1={c[0] - nv[0] * 20} y1={c[1] - nv[1] * 20} x2={c[0] + nv[0] * 20} y2={c[1] + nv[1] * 20} />;
      })}
    </g>
  );
};

/** Arc of the circle from angle a1 to a2 (degrees), glowing. */
const ArcGlow: React.FC<G & { a1: number; a2: number; g: number; color?: string }> = ({ v, a1, a2, g, color = RED }) => {
  if (g <= 0) return null;
  const pts = Array.from({ length: 31 }, (_, i) => sc(v, onC(a1 + ((a2 - a1) * i) / 30)).join(',')).join(' L ');
  return (
    <g opacity={g} fill="none" strokeLinecap="round">
      <path d={`M ${pts}`} stroke={AMB} strokeWidth={30} opacity={0.5} />
      <path d={`M ${pts}`} stroke={color} strokeWidth={13} />
    </g>
  );
};

const Leg: React.FC<{ p: Pt; start: number; o: number }> = ({ p, start, o }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * o;
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle r={30} fill="#3a4252" stroke="#fff" strokeWidth={5} />
      <circle r={13} fill="#6b7587" />
    </g>
  );
};

const Bug: React.FC<{ p: Pt; start: number; o: number }> = ({ p, start, o }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * o * 1.5;
  if (s <= 0.01) return null;
  const wig = Math.sin(f / 5) * 6;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) rotate(${-30 + wig}) scale(${s})`} stroke="#222" strokeWidth={2.5} strokeLinecap="round">
      {[-8, 0, 8].map((y) => <line key={y} x1={-20} y1={y} x2={20} y2={y + (y > 0 ? 4 : y < 0 ? -4 : 0)} />)}
      <ellipse rx={13} ry={18} fill="#e8473d" />
      <line x1={0} y1={-16} x2={0} y2={16} />
      <circle cx={-5} cy={-4} r={2.5} fill="#222" />
      <circle cx={5} cy={5} r={2.5} fill="#222" />
      <circle cy={-23} r={8} fill="#222" />
      <line x1={-4} y1={-30} x2={-9} y2={-38} />
      <line x1={4} y1={-30} x2={9} y2={-38} />
    </g>
  );
};

// ---------------------------------------------------------------- the figure
type SegP = { s?: number; e?: number; g?: number; o?: number; w?: number; dash?: string; u?: boolean };
type FigP = {
  P?: Pt;
  letters?: string; // which labels: any of "ABCDP"
  lettersAt?: number;
  sqStart?: number;
  sqGlow?: number;
  sqO?: number;
  pond?: number;
  legs?: number[];
  legO?: number;
  bug?: number;
  bugO?: number;
  dim?: number;
  pa?: SegP;
  pb?: SegP;
  pc?: SegP;
  p?: boolean;
  pStart?: number;
  pText?: string;
  pDot?: string;
  faint?: boolean;
  pLab?: Pt;
};
const LABOFF: Record<string, Pt> = { A: [-64, 14], B: [64, -12], C: [64, 24], D: [-64, 24] };
const Fig: React.FC<FigP> = ({ P = UP, letters = '', lettersAt = -50, sqStart = -50, sqGlow = 0, sqO = 1, pond = 0, legs, legO = 1, bug, bugO = 1, dim = 1, pa, pb, pc, p = true, pStart = -50, pText = 'P', pDot = INK, faint, pLab = [-6, -66] }) => {
  const c = S([0, 0]);
  const sq = [UA, UB, UC, UD];
  const lab = (k: string): Pt => (k === 'P' ? off(S(P), pLab) : off(S(CORN[k]), LABOFF[k]));
  const sg = (b: Pt, q: SegP | undefined, col: string) => q && <Seg {...V} a={P} b={b} color={col} start={q.s} end={q.e} g={q.g} o={q.o} w={q.w ?? 9} dash={q.dash} u={q.u} />;
  return (
    <g opacity={dim}>
      {pond > 0 && <circle cx={c[0]} cy={c[1]} r={BASE.R} fill="#2a4a86" opacity={pond} />}
      <circle cx={c[0]} cy={c[1]} r={BASE.R} fill="none" stroke={GREY} strokeWidth={7} />
      {sqGlow > 0 && <polygon points={sq.map((u) => S(u).join(',')).join(' ')} fill="none" stroke={AMB} strokeWidth={22} strokeLinejoin="round" opacity={sqGlow * 0.5} />}
      {sq.map((u, i) => <Seg key={i} {...V} a={u} b={sq[(i + 1) % 4]} color={faint ? '#8fb0e6' : INK} w={faint ? 5 : 9} start={sqStart + i * 8} o={sqO} />)}
      {legs && sq.map((u, i) => <Leg key={i} p={S(u)} start={legs[i]} o={legO} />)}
      {sg(UA, pa, AMB)}
      {sg(UC, pc, BLU)}
      {sg(UB, pb, VIO)}
      {bug !== undefined && <Bug p={S(P)} start={bug} o={bugO} />}
      {p && <Dot {...V} p={P} start={pStart} color={pDot} />}
      {letters.split('').filter(Boolean).map((k) => <Lb key={k} p={lab(k)} text={k === 'P' ? pText : k} start={lettersAt} size={54} />)}
    </g>
  );
};
const shown = (s: number, e?: number, g = 0): SegP => ({ s, e, g });

// ---------------------------------------------------------------- right-panel pieces
const Tx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; box?: boolean; edge?: string; children: React.ReactNode }> = ({ x, y, start, end, size = 50, color = C.ink, weight = 800, w = 900, box, edge, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', fontSize: size, fontWeight: weight, color, lineHeight: 1.25, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 24, padding: '14px 30px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      {children}
    </div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; edge?: string; dy?: number }> = ({ x, y, start, end, tex, size = 56, color = C.ink, box, edge, dy = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const Tickle: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={30} layout="none">
    <Audio src={TICK} volume={0.25} />
  </Sequence>
);

const K = (c: string, t: string) => `{\\color{${c}}{${t}}}`;
const pa = K(AMB_D, '\\mathrm{PA}');
const pb = K(VIO, '\\mathrm{PB}');
const pc = K(BLU, '\\mathrm{PC}');
const R2 = '\\sqrt{2}';
const n1 = K(AMB_D, '1');
const n7 = K(BLU, '7');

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
const T = (s: string, size = 42) => <Tex tex={s} size={size} />;
const QCard: React.FC<{ marks?: number[] }> = ({ marks = [] }) => {
  const f = useCurrentFrame();
  const o = vis(f, 0, undefined, 14);
  const M = (i: number, children: React.ReactNode) => <Mark on={marks[i] ?? 1e9}>{children}</Mark>;
  return (
    <div style={{ position: 'absolute', left: 980, top: 90, width: 900, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '24px 34px', fontSize: 42, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o }}>
      {M(0, <>Square {T('ABCD')} is inscribed in a circle.</>)}{' '}
      {M(1, <>Point {T('P')} is on the short arc {T('AB')},</>)}{' '}
      {M(2, <>with {T('PA = 1')} and {T('PC = 7')}, as shown. What is {T('PB')}?</>)}
    </div>
  );
};

const CHOICES = ['2\\sqrt{2}', '3\\sqrt{2}', '4\\sqrt{2}', '5\\sqrt{2}', '6\\sqrt{2}'];
const Chips: React.FC<{ x: number; y: number; start?: number; col?: boolean; win?: number; size?: number; gap?: number; w?: number }> = ({ x, y, start = 0, col, win, size = 46, gap = 12, w = 900 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: col ? 'column' : 'row', flexWrap: col ? 'nowrap' : 'wrap', gap, width: col ? undefined : w, whiteSpace: 'nowrap', opacity: o, alignItems: 'flex-start' }}>
      {CHOICES.map((c, i) => {
        const k = i === 1 && win !== undefined ? pop(f, win) : 0;
        return (
          <div key={i} style={{ background: k > 0 ? OK : '#fff', color: k > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 18px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${k > 0 ? OK : 'transparent'}`, display: 'flex', alignItems: 'center', transform: `scale(${1 + 0.08 * k})`, transformOrigin: 'left center' }}>
            <span style={{ color: k > 0 ? '#fff' : C.muted, fontSize: size * 0.8, fontWeight: 800, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={k > 0 ? '#fff' : C.ink} />
            {k > 0 && <span style={{ marginLeft: 8, fontSize: size, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const EqC: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 54, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: 'translate(-50%,-50%)' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const midS = (a: Pt, b: Pt): Pt => lerp(S(a), S(b), 0.5);
const lbQ: Pt = [548, 600]; // Q label
const FULL: SegP = { s: -50 };
const PBQ: SegP = { s: -50, dash: '14 10', w: 7 };

// ================================================================ scenes
const Intro: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig pond={1} faint legs={[L(0, 0.15), L(0, 0.35), L(0, 0.55), L(0, 0.75)]} bug={L(0, 0.85)} p={false} pa={{ s: L(1, 0.1), u: true }} pc={{ s: L(1, 0.4), u: true }} pb={{ s: L(1, 0.8), u: true, dash: '14 10', w: 7 }} />
        <Halo p={off(midS(UP, UA), [-66, -52])} text="1 ft" start={L(1, 0.15)} size={56} color={AMB_D} />
        <Halo p={off(midS(UP, UC), [46, -38])} text="7 ft" start={L(1, 0.45)} size={56} color="#9fd3ff" />
        <Halo p={midS(UP, UB)} text="?" start={L(1, 0.85)} size={64} color={RED} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const fade = 1 - F(f, 0, 30);
  return (
    <>
      <Stage>
        <Fig pond={fade} legs={[-50, -50, -50, -50]} legO={fade} bug={-50} bugO={fade} p={false} letters="ABCD" lettersAt={L(0, 0.15)} sqStart={L(0, 0.1)} sqGlow={pulse(f, L(0, 0.2), 70)} />
        <ArcGlow {...V} a1={45} a2={135} g={pulse(f, L(1, 0.1), 80)} color={RED} />
        <Fig letters="P" lettersAt={L(1, 0.65)} pStart={L(1, 0.6)} sqO={0} pa={{ s: L(2, 0.05), g: pulse(f, L(2, 0.1), 40) }} pc={{ s: L(2, 0.35), g: pulse(f, L(2, 0.4), 40) }} pb={{ s: L(2, 0.65), g: pulse(f, L(2, 0.7), 40), dash: '14 10', w: 7 }} />
        <Halo p={off(midS(UP, UA), [-66, -52])} text="1" start={L(2, 0.15)} size={60} color={AMB_D} />
        <Halo p={off(midS(UP, UC), [46, -38])} text="7" start={L(2, 0.45)} size={60} color={BLU} />
        <Halo p={midS(UP, UB)} text="?" start={L(2, 0.75)} size={64} color={RED} />
      </Stage>
      <QCard marks={[L(0, 0.2), L(1, 0.1), L(2, 0.3)]} />
      <Chips x={980} y={440} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig letters="ABCDP" pa={{ ...FULL, g: pulse(f, L(0, 0.15), 40) }} pc={{ ...FULL, g: pulse(f, L(0, 0.5), 40) }} pb={{ ...FULL, g: pulse(f, L(0, 0.78), 40), dash: '14 10', w: 7 }} />
        <Halo p={off(midS(UP, UA), [-66, -52])} text="1" size={60} color={AMB_D} />
        <Halo p={off(midS(UP, UC), [46, -38])} text="7" size={60} color={BLU} />
        <Halo p={midS(UP, UB)} text="?" size={64} color={RED} />
        <Lb p={[705, 460]} text="?" size={64} color={RED} start={L(1, 0.1)} end={L(1, 0.95)} />
        <Lb p={[177, 560]} text="?" size={64} color={RED} start={L(1, 0.55)} end={L(1, 0.95)} />
      </Stage>
      <Tx x={980} y={150} start={L(0, 0.1)} size={64} box edge={AMB} w={560}><span style={{ color: AMB_D }}>PA</span> = 1</Tx>
      <Tx x={980} y={300} start={L(0, 0.5)} size={64} box edge={BLU} w={560}><span style={{ color: BLU }}>PC</span> = 7</Tx>
      <Tx x={980} y={450} start={L(0, 0.78)} size={64} box edge={VIO} w={560}><span style={{ color: VIO }}>PB</span> = <span style={{ color: RED }}>?</span></Tx>
      <Tx x={980} y={620} start={L(1, 0.1)} size={52} w={880}>side of the square: <span style={{ color: RED }}>?</span></Tx>
      <Tx x={980} y={700} start={L(1, 0.55)} size={52} w={880}>size of the circle: <span style={{ color: RED }}>?</span></Tx>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig letters="ABCDP" pa={FULL} pc={FULL} pb={PBQ} />
      <Halo p={off(midS(UP, UA), [-66, -52])} text="1" size={60} color={AMB_D} />
      <Halo p={off(midS(UP, UC), [46, -38])} text="7" size={60} color={BLU} />
      <Halo p={midS(UP, UB)} text="?" size={64} color={RED} />
    </Stage>
    <Tx x={980} y={90} start={-30} size={46} w={880} weight={700}>{T(`${pa} = 1,\\ ${pc} = 7.\\ ${pb} = \\,?`, 52)}</Tx>
    <Chips x={980} y={230} start={-30} col />
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);

// ---- solution 1
const Side: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = L(4, 0.1);
  return (
    <>
      <Stage>
        <Fig letters="ABCDP" pa={FULL} pc={{ ...FULL, g: pulse(f, L(1, 0.05), 40) }} pb={PBQ} />
        <Poly {...V} pts={[UA, UB, UC]} color={BLU} a={0.12} start={L(3, 0.1)} />
        <Seg {...V} a={UA} b={UC} color="#7d8696" w={6} dash="14 9" start={L(0, 0.25)} dur={30} />
        <Dot {...V} p={[0, 0]} start={L(0, 0.1)} end={L(1, 0.0)} color={INK} r={14} />
        <Halo p={[298, 372]} text="diameter" size={46} rotate={45} color={INK} start={L(0, 0.55)} />
        <RAm {...V} at={UP} p={UA} q={UC} start={L(1, 0.35)} s={36} g={pulse(f, L(1, 0.35), 30)} />
        <RAm {...V} at={UB} p={UA} q={UC} start={L(3, 0.2)} s={36} />
        <Halo p={midS(UP, UB)} text="?" size={60} color={RED} />
        <Halo p={[450, 304]} text="s" size={58} color={INK} start={L(3, 0.25)} end={L(4, 0.0)} />
        <Halo p={[610, 460]} text="s" size={58} color={INK} start={L(3, 0.3)} end={L(4, 0.0)} />
        <Halo p={[450, 304]} text="5" size={58} color={INK} start={L(4, 0.1)} />
        <Halo p={[610, 460]} text="5" size={58} color={INK} start={L(4, 0.1)} />
      </Stage>
      <Eq x={980} y={95} start={L(0, 0.4)} tex={'\\mathrm{AC} = \\text{diameter}'} size={60} />
      <Eq x={980} y={185} start={L(1, 0.3)} tex={'\\text{diameter}\\;\\to\\;90^\\circ'} size={60} box edge={RED} />
      <Eq x={980} y={312} start={L(2, 0.35)} tex={`${n1}^2 + ${n7}^2 = 1 + 49 = 50`} size={56} />
      <Eq x={980} y={395} start={L(3, 0.1)} tex={'\\mathrm{AC}^2 = 50'} size={56} />
      <Eq x={980} y={470} start={L(3, 0.45)} tex={'s^2 + s^2 = 50'} size={56} />
      <Eq x={980} y={545} start={L(3, 0.75)} tex={'s^2 = 25'} size={56} />
      <Eq x={980} y={640} start={L(4, 0.1)} tex={'s = 5'} size={72} box edge={OK} color={OK} />
      <Tickle at={done - 6} />
    </>
  );
};

const Angle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig letters="ABCDP" pa={FULL} pc={{ ...FULL, g: pulse(f, L(0, 0.35), 40) }} pb={{ ...PBQ, g: pulse(f, L(0, 0.2), 40) }} />
        <ArcGlow {...V} a1={-45} a2={45} g={pulse(f, L(0, 0.55), 90)} color={RED} />
        <AngM {...V} vert={UP} p={UB} q={UC} r={80} start={L(1, 0.6)} w={11} />
        <Halo p={[457, 293]} text="45°" size={52} color={RED} start={L(1, 0.65)} />
        <Halo p={midS(UP, UB)} text="?" size={60} color={RED} />
      </Stage>
      <Tx x={980} y={100} start={L(1, 0.05)} size={50} w={880} box edge={RED}>angle on the circle = ½ · its arc</Tx>
      <Eq x={980} y={250} start={L(1, 0.35)} tex={'\\text{arc } \\mathrm{BC} = 90^\\circ'} size={58} />
      <Tx x={980} y={340} start={L(1, 0.4)} size={42} color={C.muted} w={880}>a quarter of the circle</Tx>
      <Eq x={980} y={430} start={L(1, 0.65)} tex={'\\angle \\mathrm{BPC} = \\tfrac{1}{2}\\cdot 90^\\circ = 45^\\circ'} size={58} box edge={OK} />
    </>
  );
};

const Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Poly {...V} pts={[UP, UF, UB]} color={VIO} a={0.18} start={L(1, 0.1)} />
        <Fig letters="ABCDP" pa={FULL} pc={{ ...FULL, g: pulse(f, L(2, 0.1), 50) }} pb={PBQ} />
        <Seg {...V} a={UB} b={UF} color={INK} w={8} start={L(0, 0.1)} />
        <RAm {...V} at={UF} p={UP} q={UB} start={L(0, 0.5)} s={30} g={pulse(f, L(0, 0.5), 30)} />
        <Lb p={[510, 425]} text="F" start={L(0, 0.6)} size={54} />
        <Tick {...V} a={UP} b={UF} n={1} color={RED} start={L(1, 0.5)} />
        <Tick {...V} a={UF} b={UB} n={1} color={RED} start={L(1, 0.55)} />
        <Halo p={[348, 332]} text="x" size={56} start={L(1, 0.55)} />
        <Halo p={[583, 365]} text="x" size={56} start={L(1, 0.6)} />
        <Halo p={bis(UP, UB, UF, 150)} text="45°" size={48} color={RED} start={L(1, 0.25)} />
        <Halo p={bis(UB, UP, UF, 100)} text="45°" size={48} color={RED} start={L(1, 0.3)} />
        <Halo p={bis(UF, UP, UB, 78)} text="90°" size={44} color={INK} start={L(1, 0.2)} />
        <Halo p={[470, 580]} text="7 − x" size={48} start={L(2, 0.5)} />
        <Halo p={midS(UP, UB)} text="?" size={60} color={RED} start={L(0, 0.0)} end={L(0, 0.05)} />
      </Stage>
      <Eq x={980} y={100} start={L(0, 0.2)} tex={'\\mathrm{BF}\\perp \\mathrm{PC}'} size={60} />
      <Eq x={980} y={210} start={L(1, 0.4)} tex={'\\mathrm{PF} = \\mathrm{BF} = x'} size={60} box edge={VIO} />
      <Eq x={980} y={340} start={L(2, 0.2)} tex={`${pc} = 7`} size={60} />
      <Eq x={980} y={440} start={L(2, 0.55)} tex={'\\mathrm{FC} = 7 - x'} size={60} box edge={BLU} />
    </>
  );
};

const SCard: React.FC<{ x: number; y: number; start: number; tex: string; q?: boolean; edge?: string; mark?: string; markAt?: number; markColor?: string }> = ({ x, y, start, tex, q = true, edge = VIO, mark, markAt = 1e9, markColor }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  const k = mark ? pop(f, markAt) : 0;
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, background: '#fff', borderRadius: 22, border: `6px solid ${edge}`, padding: '8px 26px', display: 'flex', alignItems: 'center', gap: 14, opacity: o, boxShadow: '0 4px 16px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={58} />
        {q && <span style={{ color: RED, fontSize: 52, fontWeight: 900 }}>?</span>}
      </div>
      {mark && k > 0 && <div style={{ position: 'absolute', left: x + 285, top: y - 6, fontSize: 84, fontWeight: 900, color: markColor, transform: `scale(${k})`, transformOrigin: 'left center' }}>{mark}</div>}
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = doneOf(scene, 7);
  const help = 1 - F(f, L(5, 0.0), 10); // helpers clear while P slides
  const sl = Math.min(1, Math.max(0, (f - L(5, 0.3)) / (L(5, 0.9) - L(5, 0.3))));
  const P = onC(TH - 20 * Math.sin(Math.PI * sl));
  const g5 = pulse(f, L(5, 0.55), 50);
  return (
    <>
      <Stage>
        <g opacity={help}>
          <Poly {...V} pts={[UB, UF, UC]} color={BLU} a={0.16} start={L(0, 0.1)} />
          <Seg {...V} a={UB} b={UF} color={INK} w={8} />
          <Seg {...V} a={UF} b={UC} color={INK} w={8} o={0} />
          <RAm {...V} at={UF} p={UP} q={UB} s={30} />
        </g>
        <ArcGlow {...V} a1={45} a2={135} g={pulse(f, L(5, 0.05), 90)} color={RED} />
        <Fig P={P} letters="ABCDP" pa={FULL} pc={FULL} pb={{ ...PBQ, g: g5 }} />
        <g opacity={help}>
          <Lb p={[510, 425]} text="F" size={54} />
          <Halo p={[348, 332]} text="x" size={56} />
          <Halo p={[583, 365]} text="x" size={56} start={L(0, 0.15)} />
          <Halo p={[470, 580]} text="7 − x" size={48} start={L(0, 0.3)} />
          <Halo p={[708, 460]} text="5" size={58} start={L(0, 0.6)} />
        </g>
        <Seg {...V} a={UA} b={UB} color={INK} w={9} start={-50} g={pulse(f, L(5, 0.6), 50)} o={f >= L(5, 0.5) && f < L(6, 0) ? 1 : 0} />
        <Halo p={midS(P, UB)} text="?" size={60} color={RED} end={L(7, 0.6)} />
        <Halo p={midS(P, UB)} text="3√2" size={52} color={OK} start={L(7, 0.65)} />
      </Stage>
      <Chips x={970} y={92} w={920} size={34} gap={8} win={done} />
      <Eq x={980} y={165} start={L(1, 0.35)} tex={'x^2 + (7 - x)^2 = 25'} size={58} />
      <Eq x={980} y={243} start={L(2, 0.3)} tex={'2x^2 - 14x + 24 = 0'} size={48} />
      <Eq x={980} y={318} start={L(2, 0.6)} tex={'x^2 - 7x + 12 = 0'} size={54} />
      <Eq x={980} y={393} start={L(3, 0.2)} tex={'(x - 3)(x - 4) = 0'} size={54} />
      <Eq x={980} y={470} start={L(3, 0.6)} tex={'x = 3 \\text{ or } x = 4'} size={54} />
      <Eq x={980} y={560} start={L(4, 0.1)} tex={`${pb} = ${R2}\\cdot x`} size={54} />
      <SCard x={980} y={655} start={L(4, 0.5)} tex={`3${R2}`} mark={'✓'} markAt={L(7, 0.85)} markColor={OK} edge={VIO} />
      <SCard x={1440} y={655} start={L(4, 0.75)} tex={`4${R2}`} mark={'✗'} markAt={L(6, 0.5)} markColor={RED} edge={VIO} />
      <Eq x={1500} y={535} start={L(5, 0.6)} tex={`${pb} < 5`} size={54} box edge={RED} />
      <Eq x={1450} y={775} start={L(6, 0.3)} tex={`= \\sqrt{32} > 5`} size={48} color={RED} />
      <Eq x={975} y={775} start={L(7, 0.3)} tex={`= \\sqrt{18} < 5`} size={48} color={OK} />
      <Chime at={done} />
    </>
  );
};

// ---- solution 2
const gen = (deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return [1425 + 180 * Math.cos(a), 400 - 180 * Math.sin(a)];
};
const GEN = [100, 205, 290, 20].map(gen);
const PINK = '#d6459a';
const GRN = '#0cc281';
const midPt = (a: Pt, b: Pt, off2 = 0): Pt => {
  const m = lerp(a, b, 0.5);
  const dx = m[0] - 1425;
  const dy = m[1] - 400;
  const d = Math.hypot(dx, dy) || 1;
  return [m[0] + (dx / d) * off2, m[1] + (dy / d) * off2];
};
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ro = F(f, L(1, 0.0), 12) * (1 - 0.55 * F(f, L(2, 0.0), 12));
  const line = (a: Pt, b: Pt, col: string, w: number, g = 0, dash?: string) => (
    <g>
      {g > 0 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={AMB} strokeWidth={w + 14} opacity={g * 0.5} strokeLinecap="round" />}
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} />
    </g>
  );
  const g1 = pulse(f, L(1, 0.08), 60);
  const gp = pulse(f, L(1, 0.65), 50);
  const gq = pulse(f, L(1, 0.82), 40);
  return (
    <>
      <Stage>
        <Fig letters="ABCDP" />
        <Seg {...V} a={UA} b={UP} color={AMB} w={13} start={L(2, 0.1)} />
        <Seg {...V} a={UP} b={UB} color={VIO} w={13} start={L(2, 0.22)} />
        <Seg {...V} a={UB} b={UC} color={INK} w={13} start={L(2, 0.34)} />
        <Seg {...V} a={UC} b={UA} color={INK} w={13} start={L(2, 0.46)} />
        <Seg {...V} a={UA} b={UB} color="#555" w={14} dash="3 14" start={L(2, 0.7)} />
        <Seg {...V} a={UP} b={UC} color={BLU} w={14} start={L(2, 0.8)} />
        <g opacity={ro}>
          <circle cx={1425} cy={400} r={180} fill="none" stroke={GREY} strokeWidth={6} />
          <polygon points={GEN.map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          {line(GEN[0], GEN[2], '#0b6e99', 8, g1, '16 10')}
          {line(GEN[1], GEN[3], '#a15c00', 8, g1, '16 10')}
          {line(GEN[0], GEN[1], GRN, 12, gp)}
          {line(GEN[2], GEN[3], GRN, 12, gp)}
          {line(GEN[1], GEN[2], PINK, 12, gq)}
          {line(GEN[3], GEN[0], PINK, 12, gq)}
          <Halo p={midPt(GEN[0], GEN[1], 46)} text="p" size={54} color={GRN} />
          <Halo p={midPt(GEN[1], GEN[2], 46)} text="q" size={54} color={PINK} />
          <Halo p={midPt(GEN[2], GEN[3], 46)} text="r" size={54} color={GRN} />
          <Halo p={midPt(GEN[3], GEN[0], 46)} text="w" size={54} color={PINK} />
        </g>
      </Stage>
      <Tx x={980} y={90} start={-20} size={64} box edge={VIO} color={VIO} weight={900} w={780}>Ptolemy's theorem</Tx>
      <EqC x={1412} y={470} start={L(1, 0.08)} tex={'d_1'} size={54} color="#0b6e99" />
      <EqC x={1483} y={328} start={L(1, 0.08)} tex={'d_2'} size={54} color="#a15c00" />
      <Eq x={980} y={640} start={L(1, 0.35)} tex={`d_1\\cdot d_2 = ${K(GRN, 'p\\cdot r')} + ${K(PINK, 'q\\cdot w')}`} size={60} box edge={VIO} />
      <Eq x={980} y={765} start={L(2, 0.8)} tex={'d_1 = \\mathrm{AB},\\quad d_2 = \\mathrm{PC}'} size={50} />
    </>
  );
};

const Apply: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = doneOf(scene, 3);
  const g1 = pulse(f, L(1, 0.05), 40);
  const g2 = pulse(f, L(1, 0.35), 40);
  const g3 = pulse(f, L(1, 0.62), 40);
  const n5 = '5';
  return (
    <>
      <Stage>
        <Fig letters="ABCDP" />
        <Seg {...V} a={UA} b={UP} color={AMB} w={13} g={g2} />
        <Seg {...V} a={UP} b={UB} color={VIO} w={13} g={g3} />
        <Seg {...V} a={UB} b={UC} color={INK} w={13} g={g2} />
        <Seg {...V} a={UC} b={UA} color={INK} w={13} g={g3} />
        <Seg {...V} a={UA} b={UB} color="#555" w={14} dash="3 14" g={g1} />
        <Seg {...V} a={UP} b={UC} color={BLU} w={14} g={g1} />
        <Halo p={[450, 304]} text="5" size={56} start={L(0, 0.15)} />
        <Halo p={[708, 460]} text="5" size={56} start={L(0, 0.3)} />
        <Halo p={[352, 360]} text="5√2" size={52} start={L(0, 0.65)} />
      </Stage>
      <Eq x={980} y={100} start={L(0, 0.15)} tex={'\\mathrm{AB} = \\mathrm{BC} = 5'} size={58} />
      <Eq x={980} y={200} start={L(0, 0.65)} tex={`\\mathrm{AC} = 5${R2}`} size={58} />
      <Eq x={980} y={300} start={L(1, 0.05)} end={L(1, 0.3)} tex={`${n5}\\cdot ${n7}`} size={56} />
      <Eq x={980} y={300} start={L(1, 0.3)} end={L(1, 0.58)} tex={`${n5}\\cdot ${n7} = ${n1}\\cdot ${n5}`} size={56} />
      <Eq x={980} y={300} start={L(1, 0.58)} end={L(2, 0.2)} tex={`${n5}\\cdot ${n7} = ${n1}\\cdot ${n5} + ${pb}\\cdot ${n5}${R2}`} size={56} />
      <Eq x={980} y={300} start={L(2, 0.2)} tex={`\\cancel{${n5}}\\cdot ${n7} = ${n1}\\cdot \\cancel{${n5}} + ${pb}\\cdot \\cancel{${n5}}${R2}`} size={56} />
      <Eq x={980} y={400} start={L(2, 0.6)} tex={`${n7} = ${n1} + ${R2}\\cdot ${pb}`} size={60} box edge={VIO} />
      <Eq x={980} y={520} start={L(3, 0.15)} tex={`${R2}\\cdot ${pb} = 6`} size={60} />
      <Eq x={980} y={610} start={L(3, 0.55)} tex={`${pb} = \\dfrac{6}{${R2}} = 3${R2}`} size={64} box edge={OK} color={OK} />
      <Chime at={done} />
    </>
  );
};

// ---- solution 3
const Turn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const deg = 90 * F(f, L(0, 0.3), 150);
  const R = (p: Pt) => rot(p, UB, deg);
  const tri = [UA, UB, UP];
  const aP = pulse(f, L(2, 0.0), 80);
  return (
    <>
      <Stage>
        <Fig letters="ABCDP" pa={FULL} pc={FULL} pb={FULL} />
        <Poly {...V} pts={tri} color={GREY} a={0} start={L(0, 0.2)} stroke={GREY} sw={5} dash="12 10" />
        <Poly {...V} pts={tri.map(R)} color={AMB} a={0.2} start={L(0, 0.2)} />
        <Seg {...V} a={UB} b={R(UA)} color={INK} w={7} start={L(0, 0.2)} dur={1} />
        <Seg {...V} a={R(UA)} b={R(UP)} color={AMB} w={9} start={L(0, 0.2)} dur={1} />
        <Seg {...V} a={UB} b={R(UP)} color={VIO} w={9} start={L(0, 0.2)} dur={1} />
        <Tick {...V} a={UB} b={UA} n={1} start={L(1, 0.2)} color={RED} />
        <Tick {...V} a={UB} b={UC} n={1} start={L(1, 0.28)} color={RED} />
        <RAm {...V} at={UB} p={UA} q={UC} start={L(1, 0.4)} s={42} g={pulse(f, L(1, 0.4), 30)} />
        <Dot {...V} p={UQ} start={L(1, 0.7)} color={VIO} r={15} />
        <Lb p={lbQ} text="Q" start={L(1, 0.7)} />
        <ArcGlow {...V} a1={45} a2={TH} g={aP} color={RED} />
        <AngM {...V} vert={UA} p={UP} q={UB} r={50} start={L(2, 0.35)} w={10} />
        <AngM {...V} vert={UC} p={UP} q={UB} r={50} start={L(2, 0.45)} w={10} />
        <Halo p={[580, 490]} text="✓" size={60} color={OK} start={L(2, 0.8)} />
        <Seg {...V} a={UC} b={UQ} color={AMB} w={13} start={L(3, 0.2)} />
        <Halo p={[596, 642]} text="1" size={50} color={AMB_D} start={L(3, 0.3)} />
        <Seg {...V} a={UP} b={UQ} color={GRN} w={13} start={L(3, 0.55)} />
        <Halo p={[415, 420]} text="6" size={58} color="#0a9e68" start={L(3, 0.55)} />
      </Stage>
      <Tx x={980} y={100} start={L(0, 0.3)} size={56} box edge={VIO} w={880}>quarter turn around <span style={{ color: VIO }}>B</span></Tx>
      <Tx x={980} y={230} start={L(1, 0.25)} size={50} w={880}>BA = BC, right angle between</Tx>
      <Eq x={980} y={320} start={L(1, 0.65)} tex={'A \\to C,\\quad P \\to Q'} size={58} />
      <Eq x={980} y={430} start={L(2, 0.5)} tex={'\\angle \\mathrm{PAB} = \\angle \\mathrm{PCB}'} size={58} box edge={RED} />
      <Tx x={980} y={540} start={L(2, 0.8)} size={48} w={880}>so Q lands on <span style={{ color: BLU }}>PC</span></Tx>
      <Eq x={980} y={620} start={L(3, 0.25)} tex={`\\mathrm{CQ} = ${pa} = 1`} size={58} box edge={AMB} />
      <Eq x={980} y={730} start={L(3, 0.6)} tex={'\\mathrm{PQ} = 7 - 1 = 6'} size={58} />
    </>
  );
};

const Finish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = doneOf(scene, 1);
  return (
    <>
      <Stage>
        <Poly {...V} pts={[UP, UB, UQ]} color={VIO} a={0.18} start={L(0, 0.1)} />
        <Fig letters="ABCDP" pc={FULL} pb={FULL} pa={{ s: -50, o: 0.35 }} />
        <Seg {...V} a={UB} b={UQ} color={VIO} w={10} start={-50} />
        <Dot {...V} p={UQ} color={VIO} r={14} />
        <Lb p={lbQ} text="Q" />
        <Tick {...V} a={UB} b={UP} n={2} start={L(0, 0.3)} color={RED} />
        <Tick {...V} a={UB} b={UQ} n={2} start={L(0, 0.38)} color={RED} />
        <RAm {...V} at={UB} p={UP} q={UQ} start={L(0, 0.5)} s={40} g={pulse(f, L(0, 0.5), 30)} />
        <Seg {...V} a={UP} b={UQ} color={GRN} w={13} />
        <Halo p={[415, 420]} text="6" size={58} color="#0a9e68" />
        <Halo p={[580, 490]} text="✓" size={60} color={OK} />
      </Stage>
      <Eq x={980} y={100} start={L(0, 0.5)} tex={`\\mathrm{PQ} = ${R2}\\cdot ${pb}`} size={60} box edge={VIO} />
      <Eq x={980} y={220} start={L(0, 0.8)} tex={`6 = ${R2}\\cdot ${pb}`} size={60} />
      <Eq x={980} y={350} start={L(1, 0.35)} tex={`${pb} = \\dfrac{6}{${R2}} = 3${R2}`} size={64} box edge={OK} color={OK} />
      <Tx x={980} y={560} start={L(2, 0.3)} size={50} box edge={VIO} w={880}>equal sides + a right angle<br /><span style={{ color: VIO }}>→ try a quarter turn</span></Tx>
      <Chime at={done} />
    </>
  );
};

// ---- traps
const TrapCard: React.FC<{ y: number; start: number; end?: number; letter: string; edge?: string; children: React.ReactNode }> = ({ y, start, end, letter, edge = RED, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 980, top: y, width: 900, boxSizing: 'border-box', background: '#fff', borderRadius: 24, border: `6px solid ${edge}`, padding: '8px 24px', display: 'flex', alignItems: 'center', gap: 22, opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)`, boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }}>
      <div style={{ background: edge, color: '#fff', borderRadius: 14, width: 64, height: 64, flex: '0 0 64px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900 }}>{letter}</div>
      <div style={{ whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};
const RD = '#ef4343';
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const PDC = '#6b7280';
  const E2: Pt = [UA[0] + 1.2 * (UC[0] - UA[0]), UA[1] + 1.2 * (UC[1] - UA[1])];
  return (
    <>
      <Stage>
        <Fig letters="ABCDP" pa={{ s: -50, o: 0.4 }} pc={{ s: -50, o: 0.4 }} pb={{ s: -50, o: 0.4 }} />
        <Seg {...V} a={UP} b={UD} color={PDC} w={10} start={L(1, 0.55)} end={L(2, 0.0)} />
        <Halo p={[336, 430]} text="4√2" size={54} color={PDC} start={L(1, 0.65)} end={L(2, 0.0)} />
        <Seg {...V} a={UA} b={UC} color="#7d8696" w={7} dash="14 9" start={L(2, 0.35)} dur={30} />
        <Halo p={[335, 475]} text="5√2" size={52} start={L(2, 0.6)} />
        <Seg {...V} a={UA} b={E2} color={RED} w={12} start={L(4, 0.25)} dur={36} />
        <Halo p={[742, 790]} text="6√2" size={54} color={RED} start={L(4, 0.55)} />
      </Stage>
      <TrapCard y={95} start={L(0, 0.15)} letter="A">
        <div>
          <Tex tex={`\\cancel{\\color{${RD}}{\\sqrt{1 + 7} = \\sqrt{8} = 2${R2}}}`} size={50} />
          <div style={{ fontSize: 38, fontWeight: 800, color: RD, marginTop: 2 }}>1² + 7², not 1 + 7</div>
        </div>
      </TrapCard>
      <TrapCard y={265} start={L(1, 0.15)} letter="C">
        <Tex tex={`\\cancel{\\color{${RD}}{x = 4 \\to 4${R2}}}`} size={52} />
        <span style={{ fontSize: 46, fontWeight: 900, color: PDC, marginLeft: 26 }}>4√2 = PD</span>
      </TrapCard>
      <TrapCard y={400} start={L(2, 0.15)} letter="D">
        <Tex tex={`5${R2} = \\mathrm{AC}`} size={54} />
      </TrapCard>
      <TrapCard y={535} start={L(3, 0.15)} letter="E">
        <Tex tex={`\\cancel{\\color{${RD}}{6\\cdot ${R2}}}`} size={52} />
        <Tex tex={`\\quad 6\\div ${R2} = 3${R2}`} size={52} />
      </TrapCard>
      <TrapCard y={690} start={L(4, 0.3)} letter="E">
        <Tex tex={`6${R2} > 5${R2} = \\text{diameter}`} size={52} />
      </TrapCard>
    </>
  );
};

// ---- variant
const VCard: React.FC<{ start?: number }> = ({ start = 0 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: 980, top: 90, width: 900, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '24px 34px', fontSize: 42, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o }}>
      Square {T('ABCD')} is inscribed in a circle. {T('P')} is on the short arc {T('AB')}. {T('PA = 7')}, {T('PC = 17')}. {T('PB = \\,?')}
    </div>
  );
};
const vPA: Pt = [335, 168];
const vPC: Pt = [606, 397];
const vPB: Pt = [560, 214];
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig P={UPV} pLab={[72, -46]} letters="ABCDP" sqStart={L(0, 0.1)} pStart={L(0, 0.5)} lettersAt={L(0, 0.3)} pa={shown(L(1, 0.12))} pc={shown(L(1, 0.45))} pb={{ s: L(1, 0.75), dash: '14 10', w: 7 }} />
        <Halo p={vPA} text="7" start={L(1, 0.15)} size={60} color={AMB_D} />
        <Halo p={vPC} text="17" start={L(1, 0.5)} size={60} color={BLU} />
        <Halo p={vPB} text="?" start={L(1, 0.8)} size={64} color={RED} />
      </Stage>
      <VCard start={L(0, 0.2)} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig P={UPV} pLab={[72, -46]} letters="ABCDP" pa={FULL} pc={FULL} pb={PBQ} />
      <Halo p={vPA} text="7" size={60} color={AMB_D} />
      <Halo p={vPC} text="17" size={60} color={BLU} />
      <Halo p={vPB} text="?" size={64} color={RED} />
    </Stage>
    <Tx x={980} y={110} start={-30} size={44} w={900} weight={700}>{T(`${pa} = 7,\\ ${pc} = 17.\\ ${pb} = \\,?`, 52)}</Tx>
    <Countdown scene={scene} seconds={5} x={1430} y={520} tick={TICK} />
  </>
);

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = doneOf(scene, 2);
  const deg = 90 * F(f, L(0, 0.2), 90);
  const R = (p: Pt) => rot(p, UB, deg);
  const tri = [UA, UB, UPV];
  const vq: Pt = [510, 484];
  return (
    <>
      <Stage>
        <Fig P={UPV} pLab={[72, -46]} letters="ABCDP" pc={FULL} pa={{ s: -50, e: L(0, 0.2) + 60 }} pb={{ s: -50, dash: '14 10', w: 7, o: 1 }} />
        <Poly {...V} pts={tri} color={GREY} a={0} start={L(0, 0.15)} end={L(1, 0.0)} stroke={GREY} sw={5} dash="12 10" />
        <Poly {...V} pts={tri.map(R)} color={AMB} a={0.2} start={L(0, 0.15)} end={L(1, 0.0)} />
        <Seg {...V} a={UB} b={R(UA)} color={INK} w={7} start={L(0, 0.15)} end={L(1, 0.0)} dur={1} />
        <Seg {...V} a={R(UA)} b={R(UPV)} color={AMB} w={9} start={L(0, 0.15)} end={L(1, 0.0)} dur={1} />
        <Dot {...V} p={UQV} start={L(0, 0.75)} color={VIO} r={15} />
        <Lb p={vq} text="Q" start={L(0, 0.75)} />
        <Halo p={vPA} text="7" size={60} color={AMB_D} end={L(0, 0.2)} />
        <Halo p={vPC} text="17" size={60} color={BLU} />
        <Seg {...V} a={UC} b={UQV} color={AMB} w={13} start={L(1, 0.1)} />
        <Halo p={[566, 582]} text="7" size={58} color={AMB_D} start={L(1, 0.2)} />
        <Seg {...V} a={UPV} b={UQV} color={GRN} w={13} start={L(1, 0.5)} />
        <Halo p={[463, 335]} text="10" size={58} color="#0a9e68" start={L(1, 0.65)} />
        <Halo p={vPB} text="?" size={64} color={RED} end={L(2, 0.7)} />
        <Halo p={vPB} text="5√2" size={52} color={OK} start={L(2, 0.75)} />
      </Stage>
      <Eq x={980} y={100} start={L(1, 0.2)} end={L(3, 0.0)} tex={`\\mathrm{CQ} = ${pa} = 7`} size={58} />
      <Eq x={980} y={200} start={L(1, 0.65)} end={L(3, 0.0)} tex={'\\mathrm{PQ} = 17 - 7 = 10'} size={58} />
      <Eq x={980} y={320} start={L(2, 0.2)} end={L(3, 0.0)} tex={`10 = ${R2}\\cdot ${pb}`} size={58} />
      <Eq x={980} y={430} start={L(2, 0.6)} end={L(3, 0.0)} tex={`${pb} = \\dfrac{10}{${R2}} = 5${R2}`} size={62} box edge={OK} color={OK} />
      <Eq x={980} y={110} start={L(3, 0.1)} tex={'7^2 + 17^2 = 338 = 2\\cdot 13^2'} size={54} />
      <Eq x={980} y={220} start={L(3, 0.45)} tex={'\\text{side} = 13'} size={54} />
      <Eq x={980} y={320} start={L(3, 0.8)} tex={'x = 5 \\text{ or } x = 12'} size={54} />
      <Eq x={980} y={470} start={L(4, 0.15)} tex={`12${R2} = \\sqrt{288} > \\sqrt{169} = 13`} size={50} color={RED} />
      <Tx x={1810} y={455} start={L(4, 0.4)} size={84} color={RED} weight={900} w={90}>✗</Tx>
      <Eq x={980} y={600} start={L(4, 0.6)} tex={`5${R2}`} size={66} box edge={OK} color={OK} />
      <Tx x={1210} y={590} start={L(4, 0.75)} size={84} color={OK} weight={900} w={90}>✓</Tx>
      <Chime at={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig letters="ABCDP" pa={{ s: -50, o: 0.3 }} pb={{ s: -50, o: 0.3 }} pc={{ s: -50, o: 0.3 }} />
        <Seg {...V} a={UA} b={UP} color={AMB} w={13} start={L(0, 0.1)} />
        <Seg {...V} a={UP} b={UB} color={VIO} w={13} start={L(0, 0.2)} />
        <Seg {...V} a={UB} b={UC} color={INK} w={13} start={L(0, 0.3)} />
        <Seg {...V} a={UC} b={UA} color={INK} w={13} start={L(0, 0.4)} />
      </Stage>
      <Eq x={980} y={200} start={L(0, 0.35)} tex={`${n7}\\cdot 5 = ${n1}\\cdot 5 + 3${R2}\\cdot 5${R2}`} size={58} box edge={VIO} />
      <SCard x={980} y={430} start={L(1, 0.1)} tex={`3${R2}`} q={false} edge={OK} mark={'✓'} markAt={L(1, 0.2)} markColor={OK} />
      <SCard x={1440} y={430} start={L(1, 0.35)} tex={`4${R2}`} q={false} edge={RED} mark={'✗'} markAt={L(1, 0.45)} markColor={RED} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-side': Side,
  'sol1-angle': Angle,
  'sol1-height': Height,
  'sol1-solve': Solve,
  'sol2-rule': Rule,
  'sol2-apply': Apply,
  'sol3-turn': Turn,
  'sol3-finish': Finish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): amber PA "1", blue PC "7", purple PB "?". No answer.
export const Thumb: React.FC = () => {
  const c = S([0, 0]);
  const sq = [UA, UB, UC, UD];
  const ln = (b: Pt, col: string) => <line x1={S(UP)[0]} y1={S(UP)[1]} x2={S(b)[0]} y2={S(b)[1]} stroke={col} strokeWidth={17} strokeLinecap="round" />;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Next</span>, <span key="b" style={{ color: RED }}>corner?</span>]}>
      <svg viewBox="110 90 680 800" style={{ width: '100%', height: '100%' }}>
        <circle cx={c[0]} cy={c[1]} r={BASE.R} fill="#fff" stroke={GREY} strokeWidth={10} />
        <polygon points={sq.map((u) => S(u).join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
        {ln(UA, AMB)}
        {ln(UC, BLU)}
        {ln(UB, VIO)}
        <circle cx={S(UP)[0]} cy={S(UP)[1]} r={20} fill={INK} stroke="#fff" strokeWidth={6} />
        <Halo p={[200, 160]} text="1" size={130} color={AMB_D} />
        <Halo p={[420, 500]} text="7" size={150} color={BLU} />
        <Halo p={[520, 335]} text="?" size={150} color={RED} />
        <Halo p={[S(UP)[0] - 8, S(UP)[1] - 62]} text="P" size={80} />
        <Halo p={[S(UB)[0] + 62, S(UB)[1] - 10]} text="B" size={80} />
      </svg>
    </ThumbFrame>
  );
};
