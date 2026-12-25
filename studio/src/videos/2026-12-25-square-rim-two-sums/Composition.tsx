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

export const SLUG = '2026-12-25-square-rim-two-sums';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// lengths keep one colour everywhere (figure and equations)
const GRN = '#0cc281'; // PA
const GRN_D = '#0a9e68';
const BLU = '#1e8fe0'; // PB
const VIO = '#7b61ff'; // PC
const AMB = '#f59f0a'; // PD
const RED = C.red;
const OK = C.green;
const INK = '#333333';
const GREY = '#9aa3b2';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const pulse = (f: number, s: number, d = 30) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const doneOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 8;

// ---------------------------------------------------------------- geometry (unit circle, y up) and views
type View = { R: number; cx: number; cy: number };
const BASE: View = { R: 290, cx: 450, cy: 450 };
const TURN: View = { R: 240, cx: 430, cy: 360 };
const VAR: View = { R: 230, cx: 430, cy: 360 };
const ADD: View = { R: 150, cx: 470, cy: 560 };
const sc = (v: View, p: Pt): Pt => [v.cx + v.R * p[0], v.cy - v.R * p[1]];
const mixV = (a: View, b: View, t: number): View => ({ R: a.R + (b.R - a.R) * t, cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t });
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
const TH = 255; // P, nearer D
const TH_V = 284.49; // variant P, nearer C (PC : PD = 3 : 4 root 2)
const UP = onC(TH);
const UQ = rot(UP, UC, 90); // P turned ccw around C (B -> D)
const UQ2 = rot(UP, UD, -90); // P turned cw around D (A -> C)
const CORN: Record<string, Pt> = { A: UA, B: UB, C: UC, D: UD };

// ---------------------------------------------------------------- svg primitives (unit points + a view)
type G = { v: View };
const Seg: React.FC<G & { a: Pt; b: Pt; color?: string; start?: number; end?: number; w?: number; dash?: string; o?: number; g?: number; dur?: number }> = ({ v, a, b, color = INK, start = -50, end, w = 8, dash, o = 1, g = 0, dur = 14 }) => {
  const f = useCurrentFrame();
  const p = F(f, start, dur);
  const vo = o * (end === undefined ? 1 : 1 - F(f, end, 8));
  if (p <= 0 || vo <= 0) return null;
  const A = sc(v, a);
  const q = lerp(A, sc(v, b), p);
  return (
    <g opacity={vo}>
      {g > 0 && <line x1={A[0]} y1={A[1]} x2={q[0]} y2={q[1]} stroke={AMB} strokeWidth={w + 16} strokeLinecap="round" opacity={g * 0.5} />}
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
const Halo: React.FC<{ p: Pt; text: string; start?: number; end?: number; color?: string; size?: number }> = ({ p, text, start = -50, end, color = INK, size = 56 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 10, 8);
  if (o <= 0) return null;
  return <text x={p[0]} y={p[1]} opacity={o} fill={color} stroke="#fff" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>;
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
  const nrm = (t: Pt): Pt => {
    const T = sc(v, t);
    const d = Math.hypot(T[0] - A[0], T[1] - A[1]) || 1;
    return [(T[0] - A[0]) / d, (T[1] - A[1]) / d];
  };
  const d1 = nrm(p);
  const d2 = nrm(q);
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
  const d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
  const t: Pt = [(B[0] - A[0]) / d, (B[1] - A[1]) / d];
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

const Lamp: React.FC<{ p: Pt; start: number; o: number }> = ({ p, start, o }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * o;
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle r={44} fill="#ffd23f" opacity={0.3} />
      <circle r={26} fill="#ffd23f" opacity={0.45} />
      <circle r={15} fill="#ffe27a" stroke={AMB} strokeWidth={5} />
    </g>
  );
};

// ---------------------------------------------------------------- the figure
type SegP = { s?: number; e?: number; g?: number; o?: number; w?: number };
type FigP = {
  v: View;
  th?: number;
  letters?: string; // which labels: any of "ABCDP"
  lettersAt?: number;
  sqStart?: number;
  sqGlow?: number;
  sqO?: number;
  pond?: number;
  lamps?: number[];
  lampO?: number;
  dim?: number;
  pa?: SegP;
  pb?: SegP;
  pc?: SegP;
  pd?: SegP;
  p?: boolean;
  pStart?: number;
  pText?: string;
  pOff?: Pt;
  dOff?: Pt; // moves the D label
  pDot?: string;
};
const Fig: React.FC<FigP> = ({ v, th = TH, letters = '', lettersAt = -50, sqStart = -50, sqGlow = 0, sqO = 1, pond = 0, lamps, lampO = 1, dim = 1, pa, pb, pc, pd, p = true, pStart = -50, pText = 'P', pOff = [0, 0], dOff = [0, 0], pDot = INK }) => {
  const P = onC(th);
  const c = sc(v, [0, 0]);
  const sq = [UA, UB, UC, UD];
  const lab = (k: string): Pt => {
    const u = k === 'P' ? P : CORN[k];
    const out = 1 + (k === 'P' ? 74 : 62) / v.R;
    const s = sc(v, [u[0] * out, u[1] * out]);
    const off: Pt = k === 'P' ? pOff : k === 'D' ? dOff : [0, 0];
    return [s[0] + off[0], s[1] + off[1]];
  };
  const sg = (b: Pt, q: SegP | undefined, col: string) => q && <Seg v={v} a={P} b={b} color={col} start={q.s} end={q.e} g={q.g} o={q.o} w={q.w ?? 9} />;
  return (
    <g opacity={dim}>
      {pond > 0 && <circle cx={c[0]} cy={c[1]} r={v.R} fill="#bfe0ff" opacity={pond} />}
      <circle cx={c[0]} cy={c[1]} r={v.R} fill="none" stroke={GREY} strokeWidth={7} />
      {sqGlow > 0 && <polygon points={sq.map((u) => sc(v, u).join(',')).join(' ')} fill="none" stroke={AMB} strokeWidth={22} strokeLinejoin="round" opacity={sqGlow * 0.5} />}
      {sq.map((u, i) => <Seg key={i} v={v} a={u} b={sq[(i + 1) % 4]} color={INK} w={9} start={sqStart + i * 8} o={sqO} />)}
      {lamps && sq.map((u, i) => <Lamp key={i} p={sc(v, u)} start={lamps[i]} o={lampO} />)}
      {sg(UA, pa, GRN)}
      {sg(UB, pb, BLU)}
      {sg(UC, pc, VIO)}
      {sg(UD, pd, AMB)}
      {p && <Dot v={v} p={P} start={pStart} color={pDot} />}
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

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; box?: boolean; edge?: string; dy?: number; center?: boolean }> = ({ x, y, start, end, tex, size = 56, color = C.ink, box, edge, dy = 0, center }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14, 10);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, whiteSpace: 'nowrap', opacity: o, transform: `${center ? 'translate(-50%,-50%) ' : ''}translateY(${(1 - F(f, start, 14)) * 24}px)`, ...(box && { background: '#fff', borderRadius: 22, padding: '8px 28px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)', border: edge ? `6px solid ${edge}` : undefined }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: s }) => (
  <Sequence from={s} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const K = (c: string, t: string) => `{\\color{${c}}{${t}}}`;
const pa = K(GRN_D, '\\mathrm{PA}');
const pb = K(BLU, '\\mathrm{PB}');
const pc = K(VIO, '\\mathrm{PC}');
const pd = K('#d98300', '\\mathrm{PD}');
const R2 = '\\sqrt{2}';
const RULE_A = `${pa} = ${pc} + ${R2}\\cdot ${pd}`;
const RULE_B = `${pb} = ${pd} + ${R2}\\cdot ${pc}`;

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
const QCard: React.FC<{ start?: number; marks?: number[] }> = ({ start = 0, marks = [] }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  const M = (i: number, children: React.ReactNode) => <Mark on={marks[i] ?? 1e9}>{children}</Mark>;
  return (
    <div style={{ position: 'absolute', left: 980, top: 90, width: 900, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '24px 34px', fontSize: 42, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      {M(0, <>Square {T('ABCD')} is inscribed in a circle.</>)}{' '}
      {M(1, <>Point {T('P')} is on the arc {T('CD')} that does not contain {T('A')} or {T('B')},</>)}{' '}
      {M(2, <>and {T('PA + PB = 12')}. What is {T('PC + PD')}?</>)}
    </div>
  );
};

const CHOICES = ['6\\sqrt{2}-6', '12-6\\sqrt{2}', '12\\sqrt{2}-12', '6', '6\\sqrt{2}'];
const Chips: React.FC<{ x: number; y: number; start?: number; col?: boolean; win?: number; size?: number; gap?: number }> = ({ x, y, start = 0, col, win, size = 46, gap = 12 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: col ? 'column' : 'row', flexWrap: col ? 'nowrap' : 'wrap', gap, width: col ? undefined : 900, whiteSpace: 'nowrap', opacity: o, alignItems: 'flex-start' }}>
      {CHOICES.map((c, i) => {
        const k = i === 2 && win !== undefined ? pop(f, win) : 0;
        return (
          <div key={i} style={{ background: k > 0 ? OK : '#fff', color: k > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${k > 0 ? OK : 'transparent'}`, display: 'flex', alignItems: 'center', transform: `scale(${1 + 0.08 * k})`, transformOrigin: 'left center' }}>
            <span style={{ color: k > 0 ? '#fff' : C.muted, fontSize: 38, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={k > 0 ? '#fff' : C.ink} />
            {k > 0 && <span style={{ marginLeft: 10, fontSize: 44, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const slideAng = (f: number, a: number, b: number, from = TH, to = TH + 30) => {
  // out and back: 0 -> 1 -> 0 over [a, b]
  const p = Math.min(1, Math.max(0, (f - a) / (b - a)));
  return from + (to - from) * Math.sin(Math.PI * p);
};

// ================================================================ scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = BASE;
  const P = onC(TH);
  return (
    <>
      <Stage>
        <Fig v={v} pond={1} sqStart={L(0, 0.4)} lamps={[L(0, 0.12), L(0, 0.28), L(0, 0.44), L(0, 0.6)]} pStart={L(0, 0.7)} pa={shown(L(1, 0.05))} pb={shown(L(1, 0.12))} pc={shown(L(1, 0.62))} pd={shown(L(1, 0.7))} />
        <Halo p={sc(v, [P[0] * 1.3, P[1] * 1.3])} text="you" start={L(0, 0.75)} size={50} />
      </Stage>
      <Tx x={1000} y={260} start={L(1, 0.1)} size={74} color={GRN_D} weight={900} box edge={GRN}>far two: 12</Tx>
      <Tx x={1000} y={450} start={L(1, 0.64)} size={74} color={VIO} weight={900} box edge={VIO}>near two: ?</Tx>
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
        <Fig v={BASE} p={false} pond={fade} lamps={[-50, -50, -50, -50]} lampO={fade} letters="ABCD" lettersAt={L(0, 0.15)} sqGlow={pulse(f, L(0, 0.2), 70)} />
        <ArcGlow v={BASE} a1={225} a2={315} g={pulse(f, L(1, 0.1), 80)} color={RED} />
        <Fig v={BASE} letters="P" lettersAt={L(1, 0.65)} pa={{ s: L(2, 0.05), g: pulse(f, L(2, 0.1), 40) }} pb={{ s: L(2, 0.12), g: pulse(f, L(2, 0.2), 40) }} pc={{ s: L(2, 0.6), g: pulse(f, L(2, 0.6), 40) }} pd={{ s: L(2, 0.66), g: pulse(f, L(2, 0.7), 40) }} pStart={L(1, 0.6)} sqO={0} />
      </Stage>
      <QCard marks={[L(0, 0.2), L(1, 0.1), L(2, 0.3)]} />
      <Chips x={980} y={470} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const th = slideAng(f, L(1, 0.35), L(1, 0.95), TH, TH + 28);
  const full = { s: -50, o: 1 };
  return (
    <>
      <Stage>
        <Fig v={BASE} th={th} letters="ABCDP" pa={{ ...full, g: pulse(f, L(0, 0.15), 40) }} pb={{ ...full, g: pulse(f, L(0, 0.22), 40) }} pc={{ ...full, g: pulse(f, L(0, 0.62), 40) }} pd={{ ...full, g: pulse(f, L(0, 0.68), 40) }} />
        <Lb p={sc(BASE, [0, 0.9])} text="?" size={72} color={RED} start={L(1, 0.05)} />
      </Stage>
      <Tx x={1000} y={200} start={L(0, 0.15)} size={68} color={GRN_D} weight={900} box edge={GRN}>long two: 12</Tx>
      <Tx x={1000} y={380} start={L(0, 0.62)} size={68} color={VIO} weight={900} box edge={VIO}>short two: ?</Tx>
      <Tx x={1000} y={590} start={L(1, 0.05)} size={56} color={C.ink} weight={800}>side of the square: <span style={{ color: RED }}>?</span><br />where P sits: <span style={{ color: RED }}>?</span></Tx>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig v={BASE} letters="ABCDP" pa={shown(-50)} pb={shown(-50)} pc={shown(-50)} pd={shown(-50)} />
    </Stage>
    <Tx x={980} y={100} start={-30} size={44} w={800} weight={700}><span style={{ color: GRN_D }}>PA + PB = 12</span>. What is <span style={{ color: VIO }}>PC</span> + <span style={{ color: '#d98300' }}>PD</span>?</Tx>
    <Chips x={980} y={250} start={-30} col />
    <Countdown scene={scene} seconds={5} x={1640} y={540} tick={TICK} />
  </>
);

// ---- solution 1
const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = mixV(BASE, TURN, F(f, L(0, 0.1), 40));
  const th = slideAng(f, L(0, 0.45), L(0, 1) + 20, TH, TH + 30);
  const full = { s: -50 };
  return (
    <>
      <Stage>
        <Fig v={v} th={th} letters="ABCDP" pa={full} pb={full} pc={full} pd={full} />
      </Stage>
      <Eq x={980} y={90} start={-30} tex={`${pc} + ${pd} = \\,?`} size={72} box edge={VIO} />
      <Eq x={980} y={290} start={L(1, 0.15)} tex={`${pa} = \\,?\\cdot ${pc} + \\,?\\cdot ${pd}`} size={62} />
      <Eq x={980} y={420} start={L(1, 0.5)} tex={`${pb} = \\,?\\cdot ${pc} + \\,?\\cdot ${pd}`} size={62} />
    </>
  );
};

const Turn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = TURN;
  const t0 = L(0, 0.4);
  const deg = 90 * F(f, t0, 190);
  const tri = [UB, UC, UP];
  const R = (p: Pt) => rot(p, UC, deg);
  return (
    <>
      <Stage>
        <Fig v={v} letters="BCDP" lettersAt={-50} pb={{ s: -50, e: L(1, 0.9) }} pc={{ s: -50 }} pd={{ s: -50 }} pa={{ s: -50, e: 6 }} />
        <Poly v={v} pts={tri} color={GREY} a={0} start={L(0, 0.2)} stroke={GREY} sw={5} dash="12 10" />
        <Poly v={v} pts={tri.map(R)} color={BLU} a={0.2} start={L(0, 0.2)} />
        <Seg v={v} a={R(UB)} b={R(UC)} color={INK} w={8} start={L(0, 0.2)} />
        <Seg v={v} a={R(UC)} b={R(UP)} color={VIO} w={9} start={L(0, 0.2)} />
        <Seg v={v} a={R(UB)} b={R(UP)} color={BLU} w={9} start={L(0, 0.2)} />
        <Tick v={v} a={UC} b={UB} n={1} start={L(1, 0.2)} color={RED} />
        <Tick v={v} a={UC} b={UD} n={1} start={L(1, 0.28)} color={RED} />
        <RAm v={v} at={UC} p={UB} q={UD} start={L(1, 0.4)} s={42} g={pulse(f, L(1, 0.4), 30)} />
        <Dot v={v} p={UD} start={L(1, 0.7)} color={BLU} r={17} />
        <Seg v={v} a={UD} b={UQ} color={BLU} w={10} start={L(2, 0.3)} o={1} />
        <Tick v={v} a={UD} b={UQ} n={2} start={L(2, 0.5)} color={BLU} />
        <Tick v={v} a={UB} b={UP} n={2} start={L(2, 0.55)} color={BLU} />
        <Dot v={v} p={UQ} start={L(2, 0.1)} color={BLU} r={14} />
        <Lb p={sc(v, [UQ[0], UQ[1]]).map((x, i) => (i === 0 ? x + 58 : x)) as Pt} text="Q" start={L(2, 0.1)} />
      </Stage>
      <Tx x={980} y={150} start={L(0, 0.3)} size={58} box edge={VIO} w={880}>quarter turn around <span style={{ color: VIO }}>C</span></Tx>
      <Tx x={980} y={330} start={L(1, 0.25)} size={52} w={880}>CB = CD, right angle between</Tx>
      <Eq x={980} y={470} start={L(2, 0.5)} tex={`\\mathrm{DQ} = ${pb}`} size={72} box edge={BLU} />
    </>
  );
};

const Straight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = TURN;
  const turnA = 90 * F(f, L(3, 0.2), 70);
  const RC = (p: Pt) => rot(p, UC, turnA);
  return (
    <>
      <Stage>
        <Fig v={v} letters="BCDP" pOff={[-34, -6]} pb={{ s: -50 }} pc={{ s: -50 }} pd={{ s: -50 }} pa={{ s: -50, e: 6 }} />
        <Seg v={v} a={UD} b={UQ} color={BLU} w={9} start={-50} o={0.55} g={0} />
        <Dot v={v} p={UQ} color={BLU} r={14} />
        <Lb p={sc(v, UQ).map((x, i) => (i === 0 ? x + 58 : x)) as Pt} text="Q" size={54} />
        <Lb p={[sc(v, UP)[0] + 34, sc(v, UP)[1] + 70]} text="?" size={64} color={RED} start={L(0, 0.5)} end={L(1, 0.2)} />
        <ArcGlow v={v} a1={255} a2={315} g={F(f, L(1, 0.05), 14)} color={RED} />
        <AngM v={v} vert={UB} p={UC} q={UP} r={90} start={L(1, 0.35)} w={11} />
        <AngM v={v} vert={UD} p={UC} q={UP} r={90} start={L(1, 0.5)} w={11} />
        {/* replay: the angle mark at B turns with the square onto D */}
        <AngM v={v} vert={RC(UB)} p={RC(UC)} q={RC(UP)} r={66} color={VIO} start={L(3, 0.2)} end={L(3, 0.95)} w={8} />
        <Seg v={v} a={UD} b={UQ} color={VIO} w={6} start={L(3, 0.65)} dash="4 12" o={1} dur={30} />
      </Stage>
      <Tx x={980} y={110} start={L(2, 0.25)} size={56} box edge={RED}>angle = ½ of its arc</Tx>
      <Eq x={980} y={260} start={L(2, 0.6)} tex={'\\angle \\mathrm{CBP} = \\angle \\mathrm{CDP}'} size={64} />
      <Tx x={980} y={420} start={L(3, 0.8)} size={64} color={OK} weight={900} box edge={OK} w={560}>no bend ✓</Tx>
    </>
  );
};

const Length: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = TURN;
  const t3 = L(3, 0.15);
  const deg2 = -90 * F(f, t3, 60);
  const R = (p: Pt) => rot(p, UD, deg2);
  const first = 1 - F(f, L(3, 0.0), 12); // first copy clears at L3
  const tri2 = [UA, UD, UP];
  return (
    <>
      <Stage>
        <Fig v={v} letters="ABCDP" pOff={[-34, -6]} dOff={[-18, -64]} pb={{ s: -50, o: first }} pc={{ s: -50 }} pd={{ s: -50 }} pa={{ s: L(3, 0.1), e: undefined, o: F(f, L(3, 0.0), 8) }} />
        <g opacity={first}>
          <Seg v={v} a={UD} b={UP} color={AMB} w={11} start={L(2, 0.25)} />
          <Seg v={v} a={UP} b={UQ} color={VIO} w={11} start={L(2, 0.3)} />
          <Seg v={v} a={UC} b={UQ} color={VIO} w={7} start={L(0, 0.35)} dash="10 8" />
          <Tick v={v} a={UC} b={UP} n={1} start={L(0, 0.3)} color={RED} />
          <Tick v={v} a={UC} b={UQ} n={1} start={L(0, 0.4)} color={RED} />
          <RAm v={v} at={UC} p={UP} q={UQ} start={L(0, 0.55)} s={38} g={pulse(f, L(0, 0.55), 30)} />
          <Dot v={v} p={UQ} color={BLU} r={14} />
          <Lb p={sc(v, UQ).map((x, i) => (i === 0 ? x + 58 : x)) as Pt} text="Q" size={54} />
        </g>
        {/* second turn: triangle PAD about D, clockwise */}
        <Poly v={v} pts={tri2} color={GREY} a={0} start={t3} end={L(4, 0.9)} stroke={GREY} sw={5} dash="12 10" />
        <Poly v={v} pts={tri2.map(R)} color={GRN} a={0.18} start={t3} />
        <Seg v={v} a={R(UA)} b={R(UP)} color={GRN} w={9} start={t3} />
        <Seg v={v} a={R(UD)} b={R(UP)} color={AMB} w={9} start={t3} />
        <RAm v={v} at={UD} p={UA} q={UC} start={L(3, 0.55)} s={38} g={pulse(f, L(3, 0.55), 30)} />
        <Dot v={v} p={UQ2} start={L(3, 0.6)} color={GRN} r={14} />
        <Lb p={[sc(v, UQ2)[0] - 58, sc(v, UQ2)[1]]} text="Q" size={54} start={L(3, 0.6)} />
        <Seg v={v} a={UC} b={UQ2} color={AMB} w={6} start={L(3, 0.7)} dash="4 12" dur={30} o={1 - F(f, L(4, 0.0), 6)} />
        <g opacity={F(f, L(4, 0.05), 10)}>
          <Seg v={v} a={UC} b={UP} color={VIO} w={11} start={L(4, 0.05)} />
          <Seg v={v} a={UP} b={UQ2} color={AMB} w={11} start={L(4, 0.1)} />
          <Dot v={v} p={UQ2} color={GRN} r={11} />
        </g>
      </Stage>
      {/* panel */}
      <Tx x={980} y={110} start={L(1, 0.1)} end={L(2, 0.0)} size={46} w={880} weight={700}>a square of side <span style={{ color: VIO }}>PC</span>, cut by its diagonal</Tx>
      <PanelInset start={L(1, 0.1)} end={L(2, 0.0)} f={f} />
      <Eq x={1330} y={235} start={L(1, 0.5)} end={L(2, 0.0)} tex={`\\mathrm{PQ} = ${R2}\\cdot ${pc}`} size={54} box edge={VIO} />
      <Eq x={980} y={110} start={L(2, 0.35)} tex={RULE_B} size={64} box edge={BLU} />
      <Eq x={980} y={260} start={L(4, 0.35)} tex={RULE_A} size={64} box edge={GRN} />
    </>
  );
};

/** Small square of side PC cut by its diagonal (inset of sol1-length). */
const PanelInset: React.FC<{ start: number; end: number; f: number }> = ({ start, end, f }) => {
  const o = vis(f, start, end, 12, 8);
  if (o <= 0) return null;
  const t = { fill: VIO, fontFamily: NUNITO, fontWeight: 900, fontSize: 50 } as const;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <rect x={1060} y={200} width={200} height={200} fill={VIO} fillOpacity={0.12} stroke={VIO} strokeWidth={8} />
      <line x1={1060} y1={400} x2={1260} y2={200} stroke={INK} strokeWidth={8} strokeDasharray="14 8" />
      <text x={1030} y={310} textAnchor="end" {...t}>PC</text>
      <text x={1160} y={455} textAnchor="middle" {...t}>PC</text>
    </svg>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = doneOf(scene, 5);
  const up = -95 * F(f, L(2, 0), 20); // the rule rows clear, the sum rows move up
  return (
    <>
      <Stage>
        <Fig v={ADD} dim={0.3} letters="ABCDP" pb={{ s: -50 }} pc={{ s: -50 }} pd={{ s: -50 }} pa={{ s: -50 }} />
      </Stage>
      <Chips x={40} y={135} win={done} size={40} gap={10} />
      <Eq x={980} y={24} start={-30} end={L(2, 0)} tex={RULE_A} size={50} />
      <Eq x={980} y={92} start={-30} end={L(2, 0)} tex={RULE_B} size={50} />
      <Eq x={980} y={180} dy={up} start={L(0, 0.3)} tex={`12 = ${pa} + ${pb}`} size={54} box edge={AMB} />
      <Eq x={980} y={300} dy={up} start={L(1, 0.2)} tex={`12 = ${pc} + ${pd} + ${R2}\\,${pc} + ${R2}\\,${pd}`} size={48} />
      <Eq x={980} y={305} start={L(2, 0.25)} tex={`12 = (1 + ${R2})(${pc} + ${pd})`} size={54} box edge={VIO} />
      <Eq x={980} y={425} start={L(3, 0.1)} tex={`${pc} + ${pd} = \\dfrac{12}{1 + ${R2}}\\cdot \\dfrac{${R2} - 1}{${R2} - 1}`} size={54} />
      <Eq x={980} y={605} start={L(4, 0.35)} tex={`(${R2} + 1)(${R2} - 1) = 2 - 1 = 1`} size={48} color={GRN_D} />
      <Eq x={980} y={700} start={L(5, 0.12)} tex={`= 12(${R2} - 1) = 12${R2} - 12`} size={58} box edge={OK} color={OK} />
      <Chime at={done} />
    </>
  );
};

// ---- solution 2
const gen = (deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return [1425 + 180 * Math.cos(a), 480 - 180 * Math.sin(a)];
};
const GEN = [100, 205, 290, 20].map(gen);
const midPt = (a: Pt, b: Pt, k = 1.0, off = 0): Pt => {
  const m = lerp(a, b, 0.5);
  const dx = m[0] - 1425;
  const dy = m[1] - 480;
  const d = Math.hypot(dx, dy) || 1;
  return [m[0] + (dx / d) * off * k, m[1] + (dy / d) * off * k];
};
const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const ro = F(f, L(1, 0.0), 12) * (1 - F(f, L(3, 0.0), 12));
  const line = (a: Pt, b: Pt, col: string, w: number, g = 0) => (
    <g>
      {g > 0 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={AMB} strokeWidth={w + 14} opacity={g * 0.5} strokeLinecap="round" />}
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={col} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
  const g1 = pulse(f, L(1, 0.55), 50);
  const gp = pulse(f, L(2, 0.45), 40);
  const gq = pulse(f, L(2, 0.7), 40);
  const dc = F(f, L(3, 0.3), 30);
  return (
    <>
      <Stage>
        <Fig v={BASE} letters="ABCDP" />
        {/* L3: t on the sides, diagonal AC */}
        <Seg v={BASE} a={UA} b={UC} color={INK} w={7} dash="14 9" start={L(3, 0.35)} dur={30} />
        {[[UA, UB], [UB, UC], [UC, UD], [UD, UA]].map(([a, b], i) => {
          const m = lerp(a, b, 0.5);
          return <Halo key={i} p={sc(BASE, [m[0] * 0.8, m[1] * 0.8])} text="t" start={L(3, 0.1 + i * 0.05)} size={60} color={VIO} />;
        })}
        <g opacity={ro}>
          <circle cx={1425} cy={480} r={180} fill="none" stroke={GREY} strokeWidth={6} />
          <polygon points={GEN.map((p) => p.join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          {line(GEN[0], GEN[2], VIO, 7, g1)}
          {line(GEN[1], GEN[3], AMB, 7, g1)}
          {line(GEN[0], GEN[1], GRN, 11, gp)}
          {line(GEN[2], GEN[3], GRN, 11, gp)}
          {line(GEN[1], GEN[2], BLU, 11, gq)}
          {line(GEN[3], GEN[0], BLU, 11, gq)}
          <Halo p={midPt(GEN[0], GEN[1], 1, 46)} text="p" size={54} color={GRN_D} />
          <Halo p={midPt(GEN[1], GEN[2], 1, 46)} text="q" size={54} color={BLU} />
          <Halo p={midPt(GEN[2], GEN[3], 1, 46)} text="r" size={54} color={GRN_D} />
          <Halo p={midPt(GEN[3], GEN[0], 1, 46)} text="w" size={54} color={BLU} />
        </g>
      </Stage>
      <Tx x={980} y={110} start={-20} size={64} box edge={VIO} color={VIO} weight={900} w={780}>Ptolemy's theorem</Tx>
      <Eq x={1455} y={385} start={L(1, 0.2)} end={L(3, 0.0)} tex={'d_1'} size={54} color={VIO} center />
      <Eq x={1510} y={500} start={L(1, 0.2)} end={L(3, 0.0)} tex={'d_2'} size={54} color={'#d98300'} center />
      <Eq x={980} y={715} start={L(1, 0.6)} end={L(2, 0.35)} tex={'d_1\\cdot d_2'} size={60} />
      <Eq x={980} y={715} start={L(2, 0.35)} end={L(3, 0.0)} tex={'d_1\\cdot d_2 = p\\cdot r + q\\cdot w'} size={60} box edge={VIO} />
      <Eq x={980} y={240} start={L(3, 0.45)} tex={`\\mathrm{AC} = ${R2}\\cdot t`} size={72} box edge={VIO} />
      <Tx x={980} y={390} start={L(3, 0.2)} size={52} w={880}>side <span style={{ color: VIO }}>t</span>, so the diagonal is <span style={{ color: VIO }}>√2</span> times as long</Tx>
      <div style={{ display: 'none' }}>{dc}</div>
    </>
  );
};

const Apply: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = BASE;
  const done = doneOf(scene, 4);
  const o1 = 1 - F(f, L(3, 0.0), 10); // first outline clears at L3
  const o2 = F(f, L(3, 0.0), 10);
  const gAD = pulse(f, L(1, 0.3), 36);
  const gDP = pulse(f, L(1, 0.65), 36);
  return (
    <>
      <Stage>
        <Fig v={v} letters="ABCDP" pc={{ s: -50, w: 7 }} pd={{ s: -50, w: 7 }} pa={{ s: -50, o: 0.9, w: 9 }} pb={{ s: -50, o: 0.35 + 0.65 * o2, w: 9 }} />
        {/* outline A-D-P-C-A, diagonals PA and DC */}
        <g opacity={o1}>
          <Seg v={v} a={UA} b={UD} color={INK} w={13} start={L(0, 0.1)} g={gAD} />
          <Seg v={v} a={UD} b={UP} color={AMB} w={13} start={L(0, 0.2)} g={gDP} />
          <Seg v={v} a={UP} b={UC} color={VIO} w={13} start={L(0, 0.3)} g={gAD} />
          <Seg v={v} a={UC} b={UA} color={INK} w={13} start={L(0, 0.4)} g={gDP} />
          <Seg v={v} a={UD} b={UC} color={INK} w={16} start={L(0, 0.6)} dash="2 0" />
        </g>
        {/* outline B-C-P-D-B, diagonals PB and CD, plus BD */}
        <g opacity={o2}>
          <Seg v={v} a={UB} b={UC} color={INK} w={13} start={L(3, 0.1)} />
          <Seg v={v} a={UC} b={UP} color={VIO} w={13} start={L(3, 0.2)} />
          <Seg v={v} a={UP} b={UD} color={AMB} w={13} start={L(3, 0.3)} />
          <Seg v={v} a={UD} b={UB} color={INK} w={9} start={L(3, 0.45)} dash="14 9" />
          <Seg v={v} a={UP} b={UB} color={BLU} w={16} start={L(3, 0.5)} />
          <Seg v={v} a={UC} b={UD} color={INK} w={16} start={L(3, 0.5)} />
        </g>
        <Halo p={sc(v, [-0.845, 0])} text="t" size={60} color={VIO} end={L(3, 0)} />
        <Halo p={sc(v, [0.27, -0.58])} text="t" size={60} color={VIO} />
        <Halo p={sc(v, [0, 0.29])} text="√2 t" size={60} color={VIO} end={L(3, 0)} />
        <Halo p={sc(v, [0.845, 0])} text="t" size={60} color={VIO} start={L(3, 0.1)} />
        <Halo p={sc(v, [-0.18, 0.2])} text="√2 t" size={60} color={VIO} start={L(3, 0.45)} />
      </Stage>
      <Eq x={980} y={110} start={L(0, 0.6)} end={L(1, 0)} tex={`${pa}\\cdot \\mathrm{DC}`} size={52} />
      <Eq x={980} y={110} start={L(1, 0)} end={L(2, 0.3)} tex={`${pa}\\cdot \\mathrm{DC} = \\mathrm{AD}\\cdot ${pc} + ${pd}\\cdot \\mathrm{AC}`} size={52} />
      <Eq x={980} y={205} start={L(1, 0.2)} end={L(2, 0.3)} tex={`${pa}\\cdot t = ${pc}\\cdot t + ${pd}\\cdot ${R2}\\,t`} size={54} />
      <Eq x={980} y={110} start={L(2, 0.3)} tex={`${pa}\\cdot \\cancel{t} = ${pc}\\cdot \\cancel{t} + ${pd}\\cdot ${R2}\\,\\cancel{t}`} size={54} />
      <Eq x={980} y={195} start={L(2, 0.6)} tex={RULE_A} size={60} box edge={GRN} />
      <Eq x={980} y={320} start={L(3, 0.5)} tex={`${pb}\\cdot t = ${pd}\\cdot t + ${pc}\\cdot ${R2}\\,t`} size={54} />
      <Eq x={980} y={405} start={L(3, 0.85)} tex={RULE_B} size={60} box edge={BLU} />
      <Eq x={980} y={540} start={L(4, 0.1)} tex={`12 = (1 + ${R2})(${pc} + ${pd})`} size={58} />
      <Eq x={980} y={630} start={L(4, 0.45)} tex={`${pc} + ${pd} = 12${R2} - 12`} size={66} box edge={OK} color={OK} />
      <Chime at={done} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p1 = F(f, L(0, 0.2), 70);
  const p2 = F(f, L(3, 0.0), 60);
  const th = TH + (315 - TH) * p1 * (1 - p2);
  const v = BASE;
  const arrive = L(0, 0.2) + 46;
  const away = L(3, 0) + 10;
  return (
    <>
      <Stage>
        <Fig v={v} th={th} letters={f >= arrive && f < away ? 'ABD' : 'ABCD'} lettersAt={-50} pa={{ s: -50 }} pb={{ s: -50 }} pc={{ s: -50, w: 11 }} pd={{ s: -50, w: 9 }} />
        <Lb p={sc(v, [onC(th)[0] * 1.25, onC(th)[1] * 1.25])} text="P" size={54} end={arrive - 14} />
        <Lb p={[sc(v, UC)[0] + 80, sc(v, UC)[1] + 57]} text="P = C" size={54} start={arrive} end={L(3, 0)} />
        <Lb p={sc(v, [onC(th)[0] * 1.25, onC(th)[1] * 1.25])} text="P" size={54} start={away} />
      </Stage>
      <Eq x={980} y={60} start={L(0, 0.35)} end={L(3, 0.2)} tex={`${pc} = 0`} size={58} />
      <Eq x={980} y={140} start={L(0, 0.6)} end={L(3, 0.2)} tex={`${pd} = \\text{side}`} size={58} />
      <Eq x={980} y={240} start={L(1, 0.15)} end={L(3, 0.2)} tex={`${pb} = \\text{side}`} size={58} />
      <Eq x={980} y={320} start={L(1, 0.5)} end={L(3, 0.2)} tex={`${pa} = ${R2}\\cdot \\text{side}`} size={58} />
      <Eq x={980} y={430} start={L(2, 0.1)} end={L(3, 0.2)} tex={`12 = (1 + ${R2})\\cdot \\text{side}`} size={58} />
      <Eq x={980} y={520} start={L(2, 0.45)} end={L(3, 0.2)} tex={`${pc} + ${pd} = 0 + \\text{side} = \\dfrac{12}{1 + ${R2}}`} size={54} />
      <Tx x={980} y={680} start={L(2, 0.6)} end={L(3, 0.2)} size={42} color={OK} weight={800} w={860}>✓ a check, not a proof: it is only one position</Tx>
      <Tx x={980} y={190} start={L(3, 0.5)} size={56} box edge={VIO} w={880}>a point on a circle,<br />corners you know a lot about<br /><span style={{ color: VIO }}>→ try Ptolemy</span></Tx>
    </>
  );
};

// ---- traps
const TrapCard: React.FC<{ y: number; start: number; end?: number; letter: string; edge?: string; h?: number; children: React.ReactNode }> = ({ y, start, end, letter, edge = RED, children }) => {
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
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const th = 255 + 15 * (F(f, L(3, 0.25), 40) - F(f, L(4, 0.0), 40));
  const lit = F(f, L(3, 0.3), 12) * (1 - F(f, L(4, 0.0), 12));
  const rd = '#ef4343';
  return (
    <>
      <Stage>
        <Fig v={BASE} th={th} letters="ABCDP" pa={{ s: -50, o: 1 - 0.7 * lit }} pb={{ s: -50, o: 1 - 0.7 * lit }} pc={{ s: -50, g: lit }} pd={{ s: -50, o: 1 - 0.7 * lit }} />
      </Stage>
      <TrapCard y={95} start={L(0, 0.2)} letter="D">
        <Tex tex={`12 \\div (1 + ${K(rd, '1')}) = 6`} size={54} />
        <span style={{ fontSize: 46, fontWeight: 900, color: rd, marginLeft: 26 }}>√2 ≠ 1</span>
      </TrapCard>
      <TrapCard y={215} start={L(1, 0.2)} letter="E">
        <Tex tex={`12 \\div ${R2} = 6${R2}`} size={54} />
        <span style={{ fontSize: 44, fontWeight: 900, color: rd, marginLeft: 26 }}>no "1 +"</span>
      </TrapCard>
      <TrapCard y={335} start={L(2, 0.2)} letter="A">
        <div style={{ paddingBottom: 8 }}><Tex tex={`\\dfrac{12${R2} - 12}{2} = 6${R2} - 6`} size={50} /></div>
      </TrapCard>
      <Eq x={1000} y={530} start={L(3, 0.45)} end={L(4, 0.0)} tex={`${pc} = ${pd} = 6${R2} - 6`} size={56} />
      <TrapCard y={528} start={L(4, 0.2)} letter="B">
        <div>
          <div style={{ fontSize: 42, fontWeight: 900, color: rd }}>all four?</div>
          <div><Tex tex={`${pa} + ${pb} + ${pc} + ${pd} = 12`} size={48} /></div>
          <div><Tex tex={`(2 + ${R2})(${pc} + ${pd}) = 12`} size={48} /></div>
          <div><Tex tex={`12 \\div (2 + ${R2}) = 12 - 6${R2}`} size={48} /></div>
        </div>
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
      Square {T('ABCD')} is inscribed in a circle. {T('P')} is on the arc {T('CD')} that does not contain {T('A')} or {T('B')}. {T(`${pc} = 3,\\ ${pd} = 4${R2}`)}. {T(`${pa} = \\,?`)}
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = BASE;
  const th = TH_V;
  const P = onC(th);
  const mid = (a: Pt, k = 0.5) => sc(v, lerp(P, a, k));
  return (
    <>
      <Stage>
        <Fig v={v} th={th} letters="ABCDP" sqStart={L(0, 0.1)} pStart={L(0, 0.5)} pc={shown(L(1, 0.12))} pd={shown(L(1, 0.4))} pa={shown(L(1, 0.7))} />
        <Halo p={[mid(UC)[0] + 38, mid(UC)[1] + 6]} text="3" start={L(1, 0.15)} size={64} color={VIO} />
        <Halo p={[mid(UD)[0], mid(UD)[1] + 50]} text="4√2" start={L(1, 0.42)} size={60} color={'#d98300'} />
        <Halo p={mid(UA, 0.35)} text="?" start={L(1, 0.72)} size={72} color={RED} />
      </Stage>
      <VCard start={L(0, 0.2)} />
    </>
  );
  void f;
};
const Try2: SceneComponent = ({ scene }) => {
  const v = BASE;
  const P = onC(TH_V);
  const mid = (a: Pt, k = 0.5) => sc(v, lerp(P, a, k));
  return (
    <>
      <Stage>
        <Fig v={v} th={TH_V} letters="ABCDP" pc={shown(-50)} pd={shown(-50)} pa={shown(-50)} />
        <Halo p={[mid(UC)[0] + 38, mid(UC)[1] + 6]} text="3" size={64} color={VIO} />
        <Halo p={[mid(UD)[0], mid(UD)[1] + 50]} text="4√2" size={60} color={'#d98300'} />
        <Halo p={mid(UA, 0.35)} text="?" size={72} color={RED} />
      </Stage>
      <Tx x={980} y={110} start={-30} size={40} w={900} weight={700}>{T(`${pc} = 3,\\ ${pd} = 4${R2}`, 48)}. How long is {T(pa, 48)}?</Tx>
      <Countdown scene={scene} seconds={5} x={1430} y={520} tick={TICK} />
    </>
  );
};

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = VAR;
  const UPv = onC(TH_V);
  const done = doneOf(scene, 3);
  const deg = -90 * F(f, L(0, 0.2), 80);
  const R = (p: Pt) => rot(p, UD, deg);
  const tri = [UA, UD, UPv];
  const Q2v = rot(UPv, UD, -90);
  return (
    <>
      <Stage>
        <Fig v={v} th={TH_V} letters="ABCDP" dOff={[-18, -64]} pc={shown(-50)} pd={shown(-50)} pa={{ s: -50, e: L(0, 0.2) + 60 }} pb={{ s: L(4, 0.1), w: 5 }} />
        <Poly v={v} pts={tri} color={GREY} a={0} start={L(0, 0.15)} stroke={GREY} sw={5} dash="12 10" />
        <Poly v={v} pts={tri.map(R)} color={GRN} a={0.18} start={L(0, 0.15)} end={L(1, 0.0)} />
        <Seg v={v} a={R(UA)} b={R(UPv)} color={GRN} w={9} start={L(0, 0.15)} />
        <Seg v={v} a={R(UD)} b={R(UPv)} color={AMB} w={9} start={L(0, 0.15)} />
        <Dot v={v} p={Q2v} start={L(0, 0.75)} color={GRN} r={12} />
        <Lb p={[sc(v, Q2v)[0] - 58, sc(v, Q2v)[1]]} text="Q" size={54} start={L(0, 0.75)} />
        <Seg v={v} a={UC} b={UPv} color={VIO} w={11} start={L(1, 0.0)} />
        <Seg v={v} a={UPv} b={Q2v} color={AMB} w={11} start={L(1, 0.05)} />
        <Seg v={v} a={UD} b={Q2v} color={AMB} w={6} dash="10 8" start={L(1, 0.1)} />
        <RAm v={v} at={UD} p={UPv} q={Q2v} start={L(1, 0.2)} s={34} g={pulse(f, L(1, 0.2), 30)} />
        <Tick v={v} a={UD} b={UPv} n={1} start={L(1, 0.3)} color={RED} />
        <Tick v={v} a={UD} b={Q2v} n={1} start={L(1, 0.35)} color={RED} />
      </Stage>
      <Eq x={980} y={90} start={L(1, 0.35)} tex={`\\mathrm{PQ} = ${R2}\\cdot ${pd}`} size={64} box edge={AMB} />
      <Eq x={980} y={240} start={L(2, 0.3)} tex={`${pa} = 3 + ${R2}\\cdot 4${R2}`} size={64} />
      <Eq x={980} y={355} start={L(3, 0.1)} tex={`${R2}\\cdot ${R2} = 2`} size={58} color={GRN_D} />
      <Eq x={980} y={435} start={L(3, 0.4)} tex={'= 3 + 4\\cdot 2 = 3 + 8'} size={58} />
      <Tx x={980} y={525} start={L(3, 0.7)} size={84} weight={900} color={OK} w={300} box edge={OK}>11</Tx>
      <Eq x={980} y={695} start={L(4, 0.35)} tex={`${pb} = 4${R2} + ${R2}\\cdot 3 = 7${R2}`} size={52} color={RED} />
      <Tx x={980} y={775} start={L(4, 0.55)} size={44} color={RED} w={430}>that's PB, not PA</Tx>
      <Chime at={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = TURN;
  const deg = 90 * F(f, L(0, 0.1), 70);
  const tri = [UB, UC, UP];
  const R = (p: Pt) => rot(p, UC, deg);
  const m = F(f, L(1, 0.25), 24); // rows slide together
  const sep = 1 - m;
  return (
    <>
      <Stage>
        <Fig v={v} letters="BCDP" pOff={[-34, -6]} pb={{ s: -50, e: L(0, 0.1) }} pc={{ s: -50 }} pd={{ s: -50 }} pa={{ s: -50, e: 4 }} />
        <Poly v={v} pts={tri} color={GREY} a={0} start={L(0, 0.05)} stroke={GREY} sw={5} dash="12 10" />
        <Poly v={v} pts={tri.map(R)} color={BLU} a={0.2} start={L(0, 0.05)} />
        <Seg v={v} a={R(UB)} b={R(UP)} color={BLU} w={9} start={L(0, 0.05)} />
        <Seg v={v} a={UD} b={UQ} color={BLU} w={8} start={L(0, 0.75)} />
        <Dot v={v} p={UQ} start={L(0, 0.75)} color={BLU} r={13} />
      </Stage>
      <Eq x={980} y={180 + 40 * (1 - sep)} start={L(1, 0.0)} end={L(1, 0.55)} tex={RULE_A} size={58} dy={-70 * sep} />
      <Eq x={980} y={180 + 40 * (1 - sep)} start={L(1, 0.0)} end={L(1, 0.55)} tex={RULE_B} size={58} dy={70 * sep + 50} />
      <Eq x={980} y={330} start={L(1, 0.5)} tex={`\\begin{array}{l}${pa} + ${pb}\\\\ = (1 + ${R2})(${pc} + ${pd})\\end{array}`} size={58} box edge={VIO} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-plan': Plan,
  'sol1-turn': Turn,
  'sol1-straight': Straight,
  'sol1-length': Length,
  'sol1-add': Add,
  'sol2-rule': Rule,
  'sol2-apply': Apply,
  'sol2-check': Check,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10 Practice" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure, long pair green/blue with "12", short pair purple/amber with "?". No answer.
export const Thumb: React.FC = () => {
  const v = BASE;
  const P = onC(TH);
  const sq = [UA, UB, UC, UD];
  const c = sc(v, [0, 0]);
  const ln = (b: Pt, col: string) => <line x1={sc(v, P)[0]} y1={sc(v, P)[1]} x2={sc(v, b)[0]} y2={sc(v, b)[1]} stroke={col} strokeWidth={17} strokeLinecap="round" />;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Far: 12.</span>, <span key="b" style={{ color: RED }}>Near?</span>]}>
      <svg viewBox="110 110 680 780" style={{ width: '100%', height: '100%' }}>
        <circle cx={c[0]} cy={c[1]} r={v.R} fill="#fff" stroke={GREY} strokeWidth={10} />
        <polygon points={sq.map((u) => sc(v, u).join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
        {ln(UA, GRN)}
        {ln(UB, BLU)}
        {ln(UC, VIO)}
        {ln(UD, AMB)}
        <circle cx={sc(v, P)[0]} cy={sc(v, P)[1]} r={20} fill={INK} stroke="#fff" strokeWidth={6} />
        <Halo p={sc(v, [-0.08, 0.2])} text="12" size={150} color={GRN_D} />
        <Halo p={[sc(v, P)[0] + 6, 810]} text="?" size={150} color={RED} />
      </svg>
    </ThumbFrame>
  );
};
