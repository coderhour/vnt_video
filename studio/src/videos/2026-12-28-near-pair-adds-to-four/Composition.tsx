import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { NUNITO } from '../../lib/fonts';
import { at, Explainer, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import WORDS from './words.json';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';

export const SLUG = '2026-12-28-near-pair-adds-to-four';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// lengths keep one colour everywhere (figure and equations)
const GRN = '#0cc281'; // PC
const GRN_D = '#0a9e68';
const BLU = '#1e8fe0'; // PD
const VIO = '#7b61ff'; // PA
const AMB = '#f59f0a'; // PB
const RED = C.red;
const OK = C.green;
const INK = '#333333';
const GREY = '#9aa3b2';
const F = (f: number, a: number, d = 12) => ease(f, a, d);
const vis = (f: number, s: number, e?: number, fi = 12, fo = 10) => F(f, s, fi) * (e === undefined ? 1 : 1 - F(f, e, fo));
const pulse = (f: number, s: number, d = 30) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); a phrase that isn't there throws. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------------------------------------------------------------- geometry (unit circle, y up) and views
type View = { R: number; cx: number; cy: number };
const BASE: View = { R: 290, cx: 450, cy: 520 };
const TURN: View = { R: 240, cx: 450, cy: 560 };
const ADD: View = { R: 125, cx: 470, cy: 672 };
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
const TH = 100; // P on the top arc, a little nearer A
const TH_V = 92.925; // variant P (PA : PB = 5 : 4 root 2)
const UP = onC(TH);
const UQ = rot(UP, UA, 90); // P turned ccw around A (D -> B)
const UQ2 = rot(UP, UB, -90); // P turned cw around B (C -> A)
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
  dim?: number;
  pc?: SegP;
  pd?: SegP;
  pa?: SegP;
  pb?: SegP;
  p?: boolean;
  pStart?: number;
  pText?: string;
  pOff?: Pt;
  dOff?: Pt; // moves the D label
  pDot?: string;
};
const Fig: React.FC<FigP> = ({ v, th = TH, letters = '', lettersAt = -50, sqStart = -50, sqGlow = 0, sqO = 1, dim = 1, pc, pd, pa, pb, p = true, pStart = -50, pText = 'P', pOff = [0, 0], dOff = [0, 0], pDot = INK }) => {
  const P = onC(th);
  const c = sc(v, [0, 0]);
  const sq = [UC, UD, UA, UB];
  const lab = (k: string): Pt => {
    const u = k === 'P' ? P : CORN[k];
    const out = 1 + (k === 'P' ? 74 : 62) / v.R;
    const s = sc(v, [u[0] * out, u[1] * out]);
    const side = Math.min(1, Math.max(0, (BASE.R - v.R) / (BASE.R - TURN.R))); // Turn view: A and B sit beside the square, clear of the turned triangles
    const off: Pt = k === 'P' ? pOff : k === 'D' ? dOff : k === 'A' ? [-20 * side, 36 * side] : k === 'B' ? [20 * side, 36 * side] : [0, 0];
    return [s[0] + off[0], s[1] + off[1]];
  };
  const sg = (b: Pt, q: SegP | undefined, col: string) => q && <Seg v={v} a={P} b={b} color={col} start={q.s} end={q.e} g={q.g} o={q.o} w={q.w ?? 9} />;
  return (
    <g opacity={dim}>
      <circle cx={c[0]} cy={c[1]} r={v.R} fill="none" stroke={GREY} strokeWidth={7} />
      {sqGlow > 0 && <polygon points={sq.map((u) => sc(v, u).join(',')).join(' ')} fill="none" stroke={AMB} strokeWidth={22} strokeLinejoin="round" opacity={sqGlow * 0.5} />}
      {sq.map((u, i) => <Seg key={i} v={v} a={u} b={sq[(i + 1) % 4]} color={INK} w={9} start={sqStart + i * 8} o={sqO} />)}
      {sg(UC, pc, GRN)}
      {sg(UD, pd, BLU)}
      {sg(UA, pa, VIO)}
      {sg(UB, pb, AMB)}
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
const pa = K(VIO, '\\mathrm{PA}');
const pb = K('#d98300', '\\mathrm{PB}');
const pc = K(GRN_D, '\\mathrm{PC}');
const pd = K(BLU, '\\mathrm{PD}');
const R2 = '\\sqrt{2}';
const RULE_A = `${pc} = ${pa} + ${R2}\\cdot ${pb}`;
const RULE_B = `${pd} = ${pb} + ${R2}\\cdot ${pa}`;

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
const T = (s: string, size = 48) => <Tex tex={s} size={size} />;
const QCard: React.FC<{ start?: number; marks?: number[] }> = ({ start = 0, marks = [] }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  const M = (i: number, children: React.ReactNode) => <Mark on={marks[i] ?? 1e9}>{children}</Mark>;
  return (
    <div style={{ position: 'absolute', left: 980, top: 100, width: 900, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '18px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o, transform: `translateY(${(1 - F(f, start, 14)) * 24}px)` }}>
      {M(0, <>Square {T('ABCD')} is inscribed in a circle.</>)}{' '}
      {M(1, <>Point {T('P')} is on the short arc <span style={{ whiteSpace: 'nowrap' }}>{T('AB')},</span></>)}{' '}
      {M(2, <>and {T('PA + PB = 4')}, as shown. What is {T('PC + PD')}?</>)}
    </div>
  );
};

const CHOICES = ['2 + 2\\sqrt{2}', '4 + 4\\sqrt{2}', '6 + 4\\sqrt{2}', '8 + 4\\sqrt{2}', '8 + 8\\sqrt{2}'];
const Chips: React.FC<{ x: number; y: number; start?: number; col?: boolean; win?: number; size?: number; gap?: number }> = ({ x, y, start = 0, col, win, size = 48, gap = 10 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: col ? 'column' : 'row', flexWrap: col ? 'nowrap' : 'wrap', gap, width: col ? undefined : 900, whiteSpace: 'nowrap', opacity: o, alignItems: 'flex-start' }}>
      {CHOICES.map((c, i) => {
        const k = i === 1 && win !== undefined ? pop(f, win) : 0;
        return (
          <div key={i} style={{ background: k > 0 ? OK : '#fff', color: k > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `4px solid ${k > 0 ? OK : 'transparent'}`, display: 'flex', alignItems: 'center', transform: `scale(${1 + 0.08 * k})`, transformOrigin: 'left center' }}>
            <span style={{ color: k > 0 ? '#fff' : C.muted, fontSize: 48, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={k > 0 ? '#fff' : C.ink} />
            {k > 0 && <span style={{ marginLeft: 10, fontSize: 48, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const slideAng = (f: number, a: number, b: number, from = TH, to = TH - 30) => {
  // out and back: 0 -> 1 -> 0 over [a, b]
  const p = Math.min(1, Math.max(0, (f - a) / (b - a)));
  return from + (to - from) * Math.sin(Math.PI * p);
};

// ================================================================ scenes
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = BASE;
  const gs = wf(scene, 0, 'short');
  const gl = wf(scene, 1, 'long');
  return (
    <>
      <Stage>
        <Fig v={v} pa={{ s: -50, g: pulse(f, gs, 50) }} pb={{ s: -50, g: pulse(f, gs + 6, 50) }} pc={{ s: -50, g: pulse(f, gl, 50) }} pd={{ s: -50, g: pulse(f, gl + 6, 50) }} />
      </Stage>
      <Tx x={1000} y={260} start={wf(scene, 0, 'four')} size={74} color={C.ink} weight={900} box edge={INK} w={520}>short two: 4</Tx>
      <Tx x={1000} y={450} start={wf(scene, 1, 'eight')} size={60} color={C.ink} weight={900} box edge={INK} w={740}>long two:<br />more than 8, or less?</Tx>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sqT = wf(scene, 0, 'square');
  const pT = wf(scene, 1, 'p');
  return (
    <>
      <Stage>
        <Fig v={BASE} p={false} letters="ABCD" lettersAt={sqT} sqStart={0} sqGlow={pulse(f, sqT, 70)} />
        <ArcGlow v={BASE} a1={45} a2={135} g={pulse(f, wf(scene, 1, 'short arc'), 80)} color={RED} />
        <Fig v={BASE} letters="P" lettersAt={pT} pa={{ s: wf(scene, 2, 'p a'), g: pulse(f, wf(scene, 2, 'p a'), 40) }} pb={{ s: wf(scene, 2, 'p b'), g: pulse(f, wf(scene, 2, 'p b'), 40) }} pc={{ s: wf(scene, 2, 'p c'), g: pulse(f, wf(scene, 2, 'p c'), 40) }} pd={{ s: wf(scene, 2, 'p d'), g: pulse(f, wf(scene, 2, 'p d'), 40) }} pStart={pT} sqO={0} />
      </Stage>
      <QCard marks={[sqT, wf(scene, 1, 'point'), wf(scene, 2, 'p a')]} />
      <Chips x={980} y={446} />
      <Eq x={980} y={765} start={wf(scene, 2, 'four')} tex={`${pa} + ${pb} = 4`} size={58} />
      <Eq x={1450} y={765} start={wf(scene, 2, 'what')} tex={`${pc} + ${pd} = \\,?`} size={58} />
    </>
  );
};

/** Compact question (prompt line + a column of choices) at the right; used while the question is asked or paused on. */
const QPanel: React.FC<{ start?: number }> = ({ start = -30 }) => (
  <>
    <Tx x={980} y={100} start={start} size={52} w={880} weight={700}><span style={{ color: VIO }}>PA</span> + <span style={{ color: '#d98300' }}>PB</span> = 4. What is <span style={{ color: GRN_D }}>PC</span> + <span style={{ color: BLU }}>PD</span>?</Tx>
    <Chips x={980} y={250} start={start} col />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sh = wf(scene, 0, 'short');
  const lg = wf(scene, 0, 'long');
  const w1 = wf(scene, 1, 'where');
  const th = slideAng(f, w1, w1 + 50, TH, TH - 30);
  const full = { s: -50, o: 1 };
  return (
    <>
      <Stage>
        <Fig v={BASE} th={th} letters="ABCDP" pa={{ ...full, g: pulse(f, sh, 40) }} pb={{ ...full, g: pulse(f, sh + 6, 40) }} pc={{ ...full, g: pulse(f, lg, 40) }} pd={{ ...full, g: pulse(f, lg + 6, 40) }} />
        <Lb p={sc(BASE, [0, -0.9])} text="?" size={72} color={RED} start={wf(scene, 1, 'side')} />
      </Stage>
      <QPanel />
      <Tx x={1420} y={280} start={wf(scene, 0, 'four')} size={56} color={C.ink} weight={900} box edge={INK} w={460}>short two: 4</Tx>
      <Tx x={1420} y={420} start={lg} size={56} color={C.ink} weight={900} box edge={INK} w={460}>long two: ?</Tx>
      <Tx x={1420} y={580} start={wf(scene, 1, 'side')} size={52} color={C.ink} weight={800} w={460}>side: <span style={{ color: RED }}>?</span><br />P's spot: <span style={{ color: RED }}>?</span></Tx>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig v={BASE} letters="ABCDP" pa={shown(-50)} pb={shown(-50)} pc={shown(-50)} pd={shown(-50)} />
    </Stage>
    <QPanel />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// ---- solution 1
const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = mixV(BASE, TURN, F(f, L(0, 0.1), 40));
  const th = slideAng(f, L(0, 0.45), L(0, 1) + 20, TH, TH - 30);
  const full = { s: -50 };
  return (
    <>
      <Stage>
        <Fig v={v} th={th} letters="ABCDP" pa={full} pb={full} pc={full} pd={full} />
      </Stage>
      <Eq x={980} y={130} start={-30} tex={`${pc} + ${pd} = \\,?`} size={72} box edge={GRN} />
      <Eq x={980} y={330} start={wf(scene, 1, 'each')} tex={`${pd} = \\,?\\cdot ${pa} + \\,?\\cdot ${pb}`} size={62} />
      <Eq x={980} y={460} start={wf(scene, 1, 'short')} tex={`${pc} = \\,?\\cdot ${pa} + \\,?\\cdot ${pb}`} size={62} />
    </>
  );
};

const Turn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = TURN;
  const t0 = wf(scene, 0, 'quarter', 0, -20);
  const deg = 90 * F(f, t0, 190);
  const tri = [UD, UA, UP];
  const R = (p: Pt) => rot(p, UA, deg);
  const qT = wf(scene, 2, 'lands');
  return (
    <>
      <Stage>
        <Fig v={v} letters="ABDP" lettersAt={-50} pd={{ s: -50, e: wf(scene, 1, 'so') }} pa={{ s: -50 }} pb={{ s: -50 }} pc={{ s: -50, e: 6 }} />
        <Poly v={v} pts={tri} color={GREY} a={0} start={wf(scene, 0, 'take')} stroke={GREY} sw={5} dash="12 10" />
        <Poly v={v} pts={tri.map(R)} color={BLU} a={0.2} start={wf(scene, 0, 'take')} />
        <Seg v={v} a={R(UD)} b={R(UA)} color={INK} w={8} start={wf(scene, 0, 'take')} />
        <Seg v={v} a={R(UA)} b={R(UP)} color={VIO} w={9} start={wf(scene, 0, 'take')} />
        <Seg v={v} a={R(UD)} b={R(UP)} color={BLU} w={9} start={wf(scene, 0, 'take')} />
        <Tick v={v} a={UA} b={UD} n={1} start={wf(scene, 1, 'equal')} color={RED} />
        <Tick v={v} a={UA} b={UB} n={1} start={wf(scene, 1, 'equal', 0, 8)} color={RED} />
        <RAm v={v} at={UA} p={UD} q={UB} start={wf(scene, 1, 'right')} s={42} g={pulse(f, wf(scene, 1, 'right'), 30)} />
        <Dot v={v} p={UB} start={wf(scene, 1, 'lands')} color={BLU} r={17} />
        <Seg v={v} a={UB} b={UQ} color={BLU} w={10} start={wf(scene, 2, 'length')} o={1} />
        <Tick v={v} a={UB} b={lerp(UB, UQ, 0.6)} n={2} start={wf(scene, 2, 'copy')} color={BLU} />
        <Tick v={v} a={UD} b={lerp(UD, UP, 0.6)} n={2} start={wf(scene, 2, 'copy', 0, 6)} color={BLU} />
        <Dot v={v} p={UQ} start={qT} color={BLU} r={14} />
        <Lb p={sc(v, UQ).map((x, i) => (i === 0 ? x - 58 : x)) as Pt} text="Q" start={wf(scene, 2, 'q')} />
      </Stage>
      <Tx x={980} y={150} start={wf(scene, 0, 'quarter')} size={58} box edge={VIO} w={880}>quarter turn around <span style={{ color: VIO }}>A</span></Tx>
      <Tx x={980} y={330} start={wf(scene, 1, 'equal')} size={52} w={880}>AD = AB, right angle between</Tx>
      <Eq x={980} y={470} start={wf(scene, 2, 'copy')} tex={`\\mathrm{BQ} = ${pd}`} size={72} box edge={BLU} />
    </>
  );
};

const Straight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = TURN;
  const turnA = 90 * F(f, wf(scene, 3, 'carries'), 70);
  const RC = (p: Pt) => rot(p, UA, turnA);
  const qLab = (p: Pt): Pt => [sc(v, p)[0] - 58, sc(v, p)[1]];
  return (
    <>
      <Stage>
        <Fig v={v} letters="ABDP" pd={{ s: -50 }} pa={{ s: -50 }} pb={{ s: -50 }} pc={{ s: -50, e: 6 }} />
        <Seg v={v} a={UB} b={UQ} color={BLU} w={9} start={-50} />
        <Dot v={v} p={UQ} color={BLU} r={14} />
        <Lb p={qLab(UQ)} text="Q" size={54} />
        <Lb p={[sc(v, UP)[0] + 82, sc(v, UP)[1] - 42]} text="?" size={64} color={RED} start={wf(scene, 0, 'straight')} end={wf(scene, 1, 'the')} />
        <ArcGlow v={v} a1={100} a2={135} g={F(f, wf(scene, 1, 'arc'), 14)} color={RED} />
        <AngM v={v} vert={UD} p={UA} q={UP} r={150} start={wf(scene, 1, 'd')} w={11} />
        <AngM v={v} vert={UB} p={UA} q={UP} r={120} start={wf(scene, 1, 'b')} w={11} />
        {/* replay: the angle mark at D turns with the square onto B */}
        <AngM v={v} vert={RC(UD)} p={RC(UA)} q={RC(UP)} r={66} color={VIO} start={wf(scene, 3, 'carries')} end={wf(scene, 3, 'match')} w={8} />
        <Seg v={v} a={UB} b={UQ} color={VIO} w={6} start={wf(scene, 3, 'match')} dash="4 12" o={1} dur={30} />
      </Stage>
      <Tx x={980} y={150} start={wf(scene, 0, 'path')} end={wf(scene, 2, 'half')} size={56} box edge={BLU} w={700}>B → P → Q: straight?</Tx>
      <Tx x={980} y={150} start={wf(scene, 2, 'half', 0, 8)} size={56} box edge={RED} w={700}>angle = ½ of its arc</Tx>
      <Eq x={980} y={300} start={wf(scene, 2, 'equal')} tex={'\\angle \\mathrm{ADP} = \\angle \\mathrm{ABP}'} size={64} />
      <Tx x={980} y={460} start={wf(scene, 3, 'bend')} size={64} color={OK} weight={900} box edge={OK} w={560}>no bend ✓</Tx>
    </>
  );
};

const Length: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = TURN;
  const t3 = wf(scene, 3, 'turn');
  const deg2 = -90 * F(f, t3, 60);
  const R = (p: Pt) => rot(p, UB, deg2);
  const first = 1 - F(f, L(3, 0.0), 12); // first copy clears at L3
  const tri2 = [UC, UB, UP];
  return (
    <>
      <Stage>
        <Fig v={v} letters="ABCDP" pd={{ s: -50, o: first }} pa={{ s: -50 }} pb={{ s: -50 }} pc={{ s: wf(scene, 3, 'c'), o: F(f, L(3, 0.0), 8) }} />
        <g opacity={first}>
          <Seg v={v} a={UB} b={UQ} color={BLU} w={9} />
          <Seg v={v} a={UB} b={UP} color={AMB} w={11} start={wf(scene, 2, 'p b')} />
          <Seg v={v} a={UP} b={UQ} color={VIO} w={11} start={wf(scene, 1, 'long')} />
          <Seg v={v} a={UA} b={UQ} color={VIO} w={7} start={wf(scene, 0, 'turned')} dash="10 8" />
          <Tick v={v} a={UA} b={UP} n={1} start={wf(scene, 0, 'equal')} color={RED} />
          <Tick v={v} a={UA} b={UQ} n={1} start={wf(scene, 0, 'equal', 0, 8)} color={RED} />
          <RAm v={v} at={UA} p={UP} q={UQ} start={wf(scene, 0, 'right')} s={38} g={pulse(f, wf(scene, 0, 'right'), 30)} />
          <Dot v={v} p={UQ} color={BLU} r={14} />
          <Lb p={[sc(v, UQ)[0] - 58, sc(v, UQ)[1]]} text="Q" size={54} />
        </g>
        {/* second turn: triangle PBC about B, clockwise */}
        <Poly v={v} pts={tri2} color={GREY} a={0} start={t3} end={L(4, 0.9)} stroke={GREY} sw={5} dash="12 10" />
        <Poly v={v} pts={tri2.map(R)} color={GRN} a={0.18} start={t3} />
        <Seg v={v} a={R(UC)} b={R(UP)} color={GRN} w={9} start={t3} />
        <Seg v={v} a={R(UB)} b={R(UP)} color={AMB} w={9} start={t3} />
        <RAm v={v} at={UB} p={UC} q={UA} start={wf(scene, 3, 'around')} s={38} g={pulse(f, wf(scene, 3, 'around'), 30)} />
        <Dot v={v} p={UQ2} start={wf(scene, 3, 'lands')} color={GRN} r={14} />
        <Seg v={v} a={UA} b={UQ2} color={AMB} w={6} start={wf(scene, 3, 'lands')} dash="4 12" dur={30} o={1 - F(f, L(4, 0.0), 6)} />
        <g opacity={F(f, L(4, 0.05), 10)}>
          <Seg v={v} a={UA} b={UP} color={VIO} w={11} start={L(4, 0.05)} />
          <Seg v={v} a={UP} b={UQ2} color={AMB} w={11} start={L(4, 0.1)} />
          <Dot v={v} p={UQ2} color={GRN} r={11} />
        </g>
      </Stage>
      {/* panel */}
      <Tx x={980} y={150} start={wf(scene, 0, 'equal')} end={L(1, 0.0)} size={56} box edge={VIO} w={820}>AP = AQ, with a right angle</Tx>
      <Tx x={980} y={130} start={wf(scene, 1, 'half')} end={L(2, 0.0)} size={48} w={880} weight={700}>a square of side <span style={{ color: VIO }}>PA</span>, cut by its diagonal</Tx>
      <PanelInset start={wf(scene, 1, 'half')} end={L(2, 0.0)} f={f} />
      <Eq x={1330} y={255} start={wf(scene, 1, 'root')} end={L(2, 0.0)} tex={`\\mathrm{PQ} = ${R2}\\cdot ${pa}`} size={56} box edge={VIO} />
      <Eq x={980} y={130} start={wf(scene, 2, 'root')} tex={RULE_B} size={64} box edge={BLU} />
      <Eq x={980} y={280} start={wf(scene, 4, 'equals')} tex={RULE_A} size={64} box edge={GRN} />
    </>
  );
};

/** Small square of side PA cut by its diagonal (inset of sol1-length). */
const PanelInset: React.FC<{ start: number; end: number; f: number }> = ({ start, end, f }) => {
  const o = vis(f, start, end, 12, 8);
  if (o <= 0) return null;
  const t = { fill: VIO, fontFamily: NUNITO, fontWeight: 900, fontSize: 50 } as const;
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <rect x={1060} y={230} width={200} height={200} fill={VIO} fillOpacity={0.12} stroke={VIO} strokeWidth={8} />
      <line x1={1060} y1={430} x2={1260} y2={230} stroke={INK} strokeWidth={8} strokeDasharray="14 8" />
      <text x={1030} y={340} textAnchor="end" {...t}>PA</text>
      <text x={1160} y={485} textAnchor="middle" {...t}>PA</text>
    </svg>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const done = lineEnd(scene, 3);
  const up = -112 * F(f, L(2, 0), 20); // the rule rows clear, the sum rows move up
  const tPlain = wf(scene, 1, 'once');
  const tRoot = wf(scene, 1, 'times');
  return (
    <>
      <Stage>
        <Fig v={ADD} dim={0.3} letters="ABCDP" pd={{ s: -50 }} pa={{ s: -50 }} pb={{ s: -50 }} pc={{ s: -50 }} />
      </Stage>
      <Chips x={40} y={130} win={done} size={48} gap={10} />
      <Eq x={980} y={110} start={-30} end={L(2, 0)} tex={RULE_A} size={56} />
      <Eq x={980} y={190} start={-30} end={L(2, 0)} tex={RULE_B} size={56} />
      <Eq x={980} y={290} dy={up} start={wf(scene, 0, 'left')} end={tPlain} tex={`${pc} + ${pd}`} size={56} box edge={AMB} />
      <Eq x={980} y={290} dy={up} start={tPlain} tex={`${pc} + ${pd} = ${pa} + ${pb}`} size={56} />
      <Eq x={1080} y={365} dy={up} start={tRoot} tex={`+\\ ${R2}\\,${pa} + ${R2}\\,${pb}`} size={56} />
      <Eq x={980} y={350} start={wf(scene, 2, 'four')} tex={`${pa} + ${pb} = 4`} size={56} box edge={AMB} />
      <Eq x={980} y={468} start={wf(scene, 2, 'times')} tex={`${R2}(${pa} + ${pb}) = ${R2}\\cdot 4`} size={56} />
      <Eq x={980} y={558} start={wf(scene, 3, 'root')} tex={`${pc} + ${pd} = 4 + 4${R2}`} size={60} box edge={OK} color={OK} />
      <Eq x={980} y={682} start={wf(scene, 4, 'four')} tex={`${R2} > 1,\\ \\text{so}\\ 4${R2} > 4`} size={56} />
      <Eq x={980} y={760} start={wf(scene, 4, 'total')} tex={`4 + 4${R2} > 8`} size={56} />
      <Tx x={1470} y={770} start={wf(scene, 4, 'eight')} size={52} color={OK} weight={900} w={420}>more than 8 ✓</Tx>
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
  const g1 = pulse(f, wf(scene, 1, 'multiply'), 50);
  const gp = pulse(f, wf(scene, 2, 'each'), 40);
  const gq = pulse(f, wf(scene, 2, 'then'), 40);
  return (
    <>
      <Stage>
        <Fig v={BASE} letters="ABCDP" />
        {/* L3: t on the sides, diagonal AC */}
        <Seg v={BASE} a={UA} b={UC} color={INK} w={7} dash="14 9" start={wf(scene, 3, 'diagonal')} dur={30} />
        {[[UA, UB], [UB, UC], [UC, UD], [UD, UA]].map(([a, b], i) => {
          const m = lerp(a, b, 0.5);
          return <Halo key={i} p={sc(BASE, [m[0] * 0.8, m[1] * 0.8])} text="t" start={wf(scene, 3, 't') + i * 4} size={60} color={VIO} />;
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
      <Tx x={980} y={130} start={-20} size={64} box edge={VIO} color={VIO} weight={900} w={780}>Ptolemy's theorem</Tx>
      <Eq x={1455} y={385} start={wf(scene, 1, 'multiply')} end={L(3, 0.0)} tex={'d_1'} size={56} color={VIO} center />
      <Eq x={1510} y={500} start={wf(scene, 1, 'multiply')} end={L(3, 0.0)} tex={'d_2'} size={56} color={'#d98300'} center />
      <Eq x={980} y={705} start={wf(scene, 1, 'diagonals')} end={wf(scene, 2, 'each')} tex={'d_1\\cdot d_2'} size={60} />
      <Eq x={980} y={705} start={wf(scene, 2, 'each')} end={L(3, 0.0)} tex={'d_1\\cdot d_2 = p\\cdot r + q\\cdot w'} size={60} box edge={VIO} />
      <Eq x={980} y={300} start={wf(scene, 3, 'root')} tex={`\\mathrm{AC} = ${R2}\\cdot t`} size={72} box edge={VIO} />
      <Tx x={980} y={450} start={wf(scene, 3, 'diagonal')} size={52} w={880}>side <span style={{ color: VIO }}>t</span>, so the diagonal is <span style={{ color: VIO }}>√2</span> times as long</Tx>
    </>
  );
};

const Apply: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = BASE;
  const done = lineEnd(scene, 4);
  const o1 = 1 - F(f, L(3, 0.0), 10); // first outline clears at L3
  const o2 = F(f, L(3, 0.0), 10);
  const s1 = wf(scene, 0, 'a p b d');
  const s2 = wf(scene, 3, 'a p b c');
  const gPBDA = pulse(f, wf(scene, 1, 'p b'), 36);
  const gAPBD = pulse(f, wf(scene, 1, 'p a'), 36);
  const gPAB = pulse(f, wf(scene, 3, 'rule'), 36);
  const gPBC = pulse(f, wf(scene, 3, 'rule', 0, 36), 36);
  return (
    <>
      <Stage>
        <Fig v={v} letters="ABCDP" pa={{ s: -50, o: 0.9, w: 9 }} pb={{ s: -50, o: 0.9, w: 9 }} pd={{ s: -50, o: 0.35 + 0.65 * o1, w: 9 }} pc={{ s: -50, o: 0.35 + 0.65 * o2, w: 9 }} />
        {/* outline A-P-B-D-A, diagonals PD and AB */}
        <g opacity={o1}>
          <Seg v={v} a={UA} b={UP} color={VIO} w={13} start={s1} g={gAPBD} />
          <Seg v={v} a={UP} b={UB} color={AMB} w={13} start={s1 + 8} g={gPBDA} />
          <Seg v={v} a={UB} b={UD} color={INK} w={13} start={s1 + 16} g={gAPBD} />
          <Seg v={v} a={UD} b={UA} color={INK} w={13} start={s1 + 24} g={gPBDA} />
          <Seg v={v} a={UP} b={UD} color={BLU} w={16} start={wf(scene, 0, 'p d')} />
          <Seg v={v} a={UA} b={UB} color={INK} w={16} start={wf(scene, 0, 'a b')} />
        </g>
        {/* outline A-P-B-C-A, diagonals PC and AB */}
        <g opacity={o2}>
          <Seg v={v} a={UA} b={UP} color={VIO} w={13} start={s2} g={gPAB} />
          <Seg v={v} a={UP} b={UB} color={AMB} w={13} start={s2 + 8} g={gPBC} />
          <Seg v={v} a={UB} b={UC} color={INK} w={13} start={s2 + 16} g={gPAB} />
          <Seg v={v} a={UC} b={UA} color={INK} w={13} start={s2 + 24} g={gPBC} />
          <Seg v={v} a={UP} b={UC} color={GRN} w={16} start={s2 + 34} />
          <Seg v={v} a={UA} b={UB} color={INK} w={16} start={s2} />
        </g>
        <Halo p={sc(v, [-0.845, 0])} text="t" size={60} color={VIO} start={wf(scene, 1, 't')} end={L(3, 0)} />
        <Halo p={sc(v, [0.15, -0.25])} text="√2 t" size={60} color={VIO} start={wf(scene, 1, 'root')} end={L(3, 0)} />
        <Halo p={sc(v, [0.28, 0.55])} text="t" size={60} color={VIO} start={wf(scene, 1, 't')} />
        <Halo p={sc(v, [0.845, 0])} text="t" size={60} color={VIO} start={wf(scene, 3, 'gives')} />
        <Halo p={sc(v, [-0.15, -0.25])} text="√2 t" size={60} color={VIO} start={wf(scene, 3, 'gives', 0, 10)} />
      </Stage>
      <Eq x={980} y={130} start={wf(scene, 0, 'p d')} end={wf(scene, 1, 'p d')} tex={`${pd}\\cdot \\mathrm{AB}`} size={52} />
      <Eq x={980} y={130} start={wf(scene, 1, 'p d')} end={wf(scene, 2, 'divide')} tex={`${pd}\\cdot \\mathrm{AB} = ${pb}\\cdot \\mathrm{DA} + ${pa}\\cdot \\mathrm{BD}`} size={52} />
      <Eq x={980} y={225} start={wf(scene, 1, 'equals')} end={wf(scene, 2, 'divide')} tex={`${pd}\\cdot t = ${pb}\\cdot t + ${pa}\\cdot ${R2}\\,t`} size={54} />
      <Eq x={980} y={130} start={wf(scene, 2, 'divide')} tex={`${pd}\\cdot \\cancel{t} = ${pb}\\cdot \\cancel{t} + ${pa}\\cdot ${R2}\\,\\cancel{t}`} size={54} />
      <Eq x={980} y={225} start={wf(scene, 2, 'rule')} tex={RULE_B} size={60} box edge={BLU} />
      <Eq x={980} y={350} start={wf(scene, 3, 'gives')} tex={`${pc}\\cdot t = ${pa}\\cdot t + ${pb}\\cdot ${R2}\\,t`} size={54} />
      <Eq x={980} y={440} start={wf(scene, 3, 'p c')} tex={RULE_A} size={60} box edge={GRN} />
      <Eq x={980} y={600} start={wf(scene, 4, 'root')} tex={`${pc} + ${pd} = 4 + 4${R2}`} size={66} box edge={OK} color={OK} />
      <Chime at={done} />
    </>
  );
};

const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t0 = wf(scene, 0, 'slide');
  const p1 = F(f, t0, 70);
  const p2 = F(f, L(3, 0.0), 60);
  const th = TH + (135 - TH) * p1 * (1 - p2);
  const v = BASE;
  const arrive = t0 + 70;
  const away = L(3, 0) + 10;
  const PL = (a: number): Pt => sc(v, [onC(a)[0] * 1.25, onC(a)[1] * 1.25]);
  return (
    <>
      <Stage>
        <Fig v={v} th={th} letters={f >= arrive && f < away ? 'BCD' : 'ABCD'} lettersAt={-50} pa={{ s: -50, w: 11 }} pb={{ s: -50, w: 9 }} pc={{ s: -50 }} pd={{ s: -50 }} />
        <Lb p={PL(th)} text="P" size={54} end={arrive - 14} />
        <Lb p={[sc(v, UA)[0] - 90, sc(v, UA)[1] - 48]} text="P = A" size={54} start={arrive} end={L(3, 0)} />
        <Lb p={PL(th)} text="P" size={54} start={away} />
      </Stage>
      <Eq x={980} y={120} start={wf(scene, 0, 'zero')} end={L(3, 0.2)} tex={`${pa} = 0`} size={58} />
      <Eq x={980} y={200} start={wf(scene, 0, 'one')} end={L(3, 0.2)} tex={`${pb} = \\text{side}`} size={58} />
      <Eq x={980} y={295} start={wf(scene, 1, 'side')} end={L(3, 0.2)} tex={`0 + \\text{side} = 4`} size={58} />
      <Eq x={980} y={380} start={wf(scene, 1, 'p d')} end={L(3, 0.2)} tex={`${pd} = \\text{side} = 4`} size={58} />
      <Eq x={980} y={470} start={wf(scene, 2, 'diagonal')} end={L(3, 0.2)} tex={`${pc} = \\text{diagonal} = 4${R2}`} size={58} />
      <Eq x={980} y={555} start={wf(scene, 2, 'add')} end={L(3, 0.2)} tex={`${pc} + ${pd} = 4${R2} + 4`} size={58} box edge={OK} />
      <Tx x={980} y={665} start={wf(scene, 2, 'matches')} end={L(3, 0.2)} size={48} color={OK} weight={800} w={860}>✓ one check, not a proof</Tx>
      <Tx x={980} y={190} start={wf(scene, 3, 'when', 0, 0, 1)} size={56} box edge={VIO} w={880}>a point on a circle,<br />corners you know a lot about<br /><span style={{ color: VIO }}>→ try Ptolemy</span></Tx>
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
      <div style={{ background: edge, color: '#fff', borderRadius: 14, width: 64, height: 64, flex: '0 0 64px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900 }}>{letter}</div>
      <div style={{ whiteSpace: 'nowrap' }}>{children}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = wf(scene, 1, 'p');
  const tC = wf(scene, 2, 'keeps');
  const tD = wf(scene, 3, 'adding');
  const tE = wf(scene, 4, 'choice');
  const th = TH + (90 - TH) * (F(f, tA, 30) - F(f, tD, 30));
  const a1 = F(f, tA, 12) * (1 - F(f, tC, 12)); // only PC lit
  const c = F(f, tC, 12) * (1 - F(f, tD, 12)); // PC, PD, PA lit
  const d = F(f, tD, 12) * (1 - F(f, tE, 12)); // all four lit
  const any = a1 + c + d;
  const lit = { a: c + d, b: d, c: a1 + c + d, d: c + d };
  const seg = (k: keyof typeof lit) => ({ s: -50, g: lit[k], o: 1 - 0.7 * any * (1 - lit[k]) });
  const rd = '#ef4343';
  return (
    <>
      <Stage>
        <Fig v={BASE} th={th} letters="ABCDP" pa={seg('a')} pb={seg('b')} pc={seg('c')} pd={seg('d')} />
      </Stage>
      <TrapCard y={100} start={wf(scene, 0, 'two')} letter="A">
        <Tex tex={`(4 + 4${R2}) \\div 2 = 2 + 2${R2}`} size={50} />
      </TrapCard>
      <Eq x={1000} y={210} start={tA} end={tC} tex={`${pa} = ${pb} = 2`} size={56} />
      <Eq x={1000} y={282} start={wf(scene, 1, 'one')} end={tC} tex={`${pc} = ${pd} = 2 + 2${R2}`} size={56} />
      <TrapCard y={366} start={wf(scene, 2, 'six')} letter="C">
        <div style={{ paddingBottom: 6 }}><Tex tex={`(4 + 4${R2}) + 2 = 6 + 4${R2}`} size={50} /></div>
      </TrapCard>
      <TrapCard y={478} start={wf(scene, 3, 'eight')} letter="D">
        <Tex tex={`4 + (4 + 4${R2}) = 8 + 4${R2}`} size={50} />
      </TrapCard>
      <TrapCard y={588} start={wf(scene, 4, 'eight')} letter="E">
        <div>
          <div style={{ fontSize: 48, fontWeight: 900, color: rd }}>{'PA = 4, PB = 4 ?'}</div>
          <div><Tex tex={`(1 + ${R2})(4 + 4) = 8 + 8${R2}`} size={50} /></div>
          <div style={{ fontSize: 48, fontWeight: 900, color: rd }}>4 is the SUM</div>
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
    <div style={{ position: 'absolute', left: 980, top: 110, width: 900, boxSizing: 'border-box', background: '#fff', borderRadius: 28, padding: '18px 34px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.09)', opacity: o }}>
      Square {T('ABCD')} is inscribed in a circle. {T('P')} is on the short arc {T('AB')}. <span style={{ whiteSpace: 'nowrap' }}>{T(`${pc} = 13,`)}</span> <span style={{ whiteSpace: 'nowrap' }}>{T(`${pb} = 4${R2}`)}.</span> {T(`${pa} = \\,?`)}
    </div>
  );
};
const VarLabels: React.FC<{ v: View; c: number; b: number; a: number }> = ({ v, c, b, a }) => {
  const P = onC(TH_V);
  const mid = (q: Pt, k = 0.5) => sc(v, lerp(P, q, k));
  return (
    <>
      <Halo p={[mid(UC)[0] + 52, mid(UC)[1] + 6]} text="13" start={c} size={64} color={GRN_D} />
      <Halo p={[mid(UB)[0] + 34, mid(UB)[1] - 80]} text="4√2" start={b} size={60} color={'#d98300'} />
      <Halo p={[mid(UA)[0] - 34, mid(UA)[1] - 76]} text="?" start={a} size={72} color={RED} />
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const v = BASE;
  const th = TH_V;
  const tc = wf(scene, 1, 'thirteen');
  const tb = wf(scene, 1, 'four');
  const ta = wf(scene, 1, 'how');
  return (
    <>
      <Stage>
        <Fig v={v} th={th} letters="ABCDP" sqStart={wf(scene, 0, 'square')} pStart={wf(scene, 0, 'square', 0, 20)} pc={shown(tc)} pb={shown(tb)} pa={shown(ta)} />
        <VarLabels v={v} c={tc} b={tb} a={ta} />
      </Stage>
      <VCard start={wf(scene, 0, 'square')} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig v={BASE} th={TH_V} letters="ABCDP" pc={shown(-50)} pb={shown(-50)} pa={shown(-50)} />
      <VarLabels v={BASE} c={-50} b={-50} a={-50} />
    </Stage>
    <Tx x={980} y={100} start={-30} size={52} w={880} weight={700}>P is on the short arc AB. <span style={{ whiteSpace: 'nowrap' }}>{T(`${pc} = 13,`, 56)}</span> <span style={{ whiteSpace: 'nowrap' }}>{T(`${pb} = 4${R2}`, 56)}.</span> How long is {T(pa, 56)}?</Tx>
    <Countdown scene={scene} seconds={5} x={1430} y={605} tick={TICK} />
  </>
);

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = TURN;
  const UPv = onC(TH_V);
  const done = lineEnd(scene, 4);
  const tT = wf(scene, 0, 'turned');
  const deg = -90 * F(f, tT, 80);
  const R = (p: Pt) => rot(p, UB, deg);
  const tri = [UC, UB, UPv];
  const Q2v = rot(UPv, UB, -90);
  return (
    <>
      <Stage>
        <Fig v={v} th={TH_V} letters="ABCDP" pc={{ s: -50, e: tT + 60 }} pb={shown(-50)} pa={shown(-50)} />
        <Poly v={v} pts={tri} color={GREY} a={0} start={tT} stroke={GREY} sw={5} dash="12 10" />
        <Poly v={v} pts={tri.map(R)} color={GRN} a={0.18} start={tT} end={L(1, 0.0)} />
        <Seg v={v} a={R(UC)} b={R(UPv)} color={GRN} w={9} start={tT} />
        <Seg v={v} a={R(UB)} b={R(UPv)} color={AMB} w={9} start={tT} />
        <Dot v={v} p={Q2v} start={tT + 80} color={GRN} r={12} />
        <Seg v={v} a={UA} b={UPv} color={VIO} w={11} start={L(1, 0.0)} />
        <Seg v={v} a={UPv} b={Q2v} color={AMB} w={11} start={L(1, 0.05)} />
        <Seg v={v} a={UB} b={Q2v} color={AMB} w={6} dash="10 8" start={L(1, 0.1)} />
        <RAm v={v} at={UB} p={UPv} q={Q2v} start={wf(scene, 1, 'half')} s={34} g={pulse(f, wf(scene, 1, 'half'), 30)} />
        <Tick v={v} a={UB} b={UPv} n={1} start={wf(scene, 1, 'half', 0, 8)} color={RED} />
        <Tick v={v} a={UB} b={Q2v} n={1} start={wf(scene, 1, 'half', 0, 14)} color={RED} />
      </Stage>
      <Eq x={980} y={108} start={wf(scene, 0, 'p c')} tex={RULE_A} size={60} box edge={GRN} />
      <Eq x={980} y={226} start={wf(scene, 1, 'root')} tex={`\\text{long side} = ${R2}\\cdot ${pb}`} size={60} box edge={AMB} />
      <Eq x={980} y={352} start={wf(scene, 2, 'thirteen')} tex={`13 = ${pa} + ${R2}\\cdot 4${R2}`} size={62} />
      <Eq x={980} y={445} start={wf(scene, 3, 'root')} tex={`${R2}\\cdot ${R2} = 2`} size={58} color={GRN_D} />
      <Eq x={980} y={520} start={wf(scene, 3, 'so')} tex={'2\\cdot 4 = 8'} size={58} />
      <Eq x={980} y={615} start={wf(scene, 4, 'thirteen')} tex={`${pa} = 13 - 8 = 5`} size={62} />
      <Tx x={1560} y={595} start={wf(scene, 4, 'five', 0, 0, 1)} size={84} weight={900} color={OK} w={110} box edge={OK}><div style={{ textAlign: 'center' }}>5</div></Tx>
      <Tx x={980} y={730} start={wf(scene, 5, 'thirteen')} size={50} color={RED} weight={800} w={880}>13 − 4√2 ✗ missing a √2</Tx>
      <Chime at={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const v = TURN;
  const deg = 90 * F(f, L(0, 0.1), 70);
  const tri = [UD, UA, UP];
  const R = (p: Pt) => rot(p, UA, deg);
  const m = F(f, L(1, 0.25), 24); // rows slide together
  const sep = 1 - m;
  return (
    <>
      <Stage>
        <Fig v={v} letters="ABDP" pd={{ s: -50, e: L(0, 0.1) }} pa={{ s: -50 }} pb={{ s: -50 }} pc={{ s: -50, e: 4 }} />
        <Poly v={v} pts={tri} color={GREY} a={0} start={L(0, 0.05)} stroke={GREY} sw={5} dash="12 10" />
        <Poly v={v} pts={tri.map(R)} color={BLU} a={0.2} start={L(0, 0.05)} />
        <Seg v={v} a={R(UD)} b={R(UP)} color={BLU} w={9} start={L(0, 0.05)} />
        <Seg v={v} a={R(UA)} b={R(UP)} color={VIO} w={9} start={L(0, 0.05)} />
        <Seg v={v} a={UB} b={UQ} color={BLU} w={8} start={L(0, 0.75)} />
        <Lb p={[sc(v, UQ)[0] - 58, sc(v, UQ)[1]]} text="Q" size={54} start={L(0, 0.75)} />
        <Dot v={v} p={UQ} start={L(0, 0.75)} color={BLU} r={13} />
      </Stage>
      <Tx x={980} y={180} start={wf(scene, 0, 'equal')} end={L(1, -0.08)} size={56} box edge={VIO} w={820}>equal sides at a corner<br /><span style={{ color: VIO }}>→ try a quarter turn</span></Tx>
      <Eq x={980} y={250} start={L(1, 0.0)} end={L(1, 0.55)} tex={RULE_A} size={58} dy={-20 - 50 * sep} />
      <Eq x={980} y={250} start={L(1, 0.0)} end={L(1, 0.55)} tex={RULE_B} size={58} dy={65 + 55 * sep} />
      <Eq x={980} y={380} start={L(1, 0.5)} tex={`\\begin{array}{l}${pc} + ${pd}\\\\ = (1 + ${R2})(${pa} + ${pb})\\end{array}`} size={58} box edge={VIO} />
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the figure, short pair thick with "4", long pair thick with "?". No answer.
export const Thumb: React.FC = () => {
  const v = BASE;
  const P = onC(TH);
  const sq = [UA, UB, UC, UD];
  const c = sc(v, [0, 0]);
  const ln = (b: Pt, col: string) => <line x1={sc(v, P)[0]} y1={sc(v, P)[1]} x2={sc(v, b)[0]} y2={sc(v, b)[1]} stroke={col} strokeWidth={17} strokeLinecap="round" />;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Over or Under</span>, <span key="b" style={{ color: RED }}>8?</span>]}>
      <svg viewBox="110 40 680 800" style={{ width: '100%', height: '100%' }}>
        <circle cx={c[0]} cy={c[1]} r={v.R} fill="#fff" stroke={GREY} strokeWidth={10} />
        <polygon points={sq.map((u) => sc(v, u).join(',')).join(' ')} fill="none" stroke={INK} strokeWidth={13} strokeLinejoin="round" />
        {ln(UA, VIO)}
        {ln(UB, AMB)}
        {ln(UC, GRN)}
        {ln(UD, BLU)}
        <circle cx={sc(v, P)[0]} cy={sc(v, P)[1]} r={20} fill={INK} stroke="#fff" strokeWidth={6} />
        <Halo p={sc(v, [0.02, 1.3])} text="4" size={150} color={INK} />
        <Halo p={sc(v, [0, -0.3])} text="?" size={190} color={RED} />
      </svg>
    </ThumbFrame>
  );
};
