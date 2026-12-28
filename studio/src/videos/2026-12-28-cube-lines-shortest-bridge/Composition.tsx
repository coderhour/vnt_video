import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-cube-lines-shortest-bridge';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const AMB = '#f5a524';
const BLUE = C.blue;
const WALL = '#7b61ff';
const WALLF = 'rgba(123,97,255,0.16)';
const BR = C.primary;
const RED = C.red;
const EDGE = '#4a4f5e';
const R2 = Math.SQRT2;

type Words = Record<string, [string, number][]>;
const WS = (sc: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${sc.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws when the phrase is not spoken there. */
const wf = (sc: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(sc, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return sc.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${sc.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (sc: Scene, i: number) => {
  const ws = WS(sc, i);
  return Math.min(sc.lines[i].from + sc.lines[i].frames - 4, sc.lines[i].from + ws[ws.length - 1][1] + 14);
};
const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const dOf = (pts: Pt[]) => 'M ' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- 3D (maths coords, z up) and the two views ----------
type V3 = [number, number, number];
type Proj = (p: V3) => Pt;
const l3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const add3 = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const unit3 = (a: V3): V3 => {
  const n = Math.hypot(...a);
  return [a[0] / n, a[1] / n, a[2] / n];
};
const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

type Mat = { o: Pt; x: Pt; y: Pt; z: Pt };
const M0: Mat = { o: [150, 790], x: [78, 0], y: [30.4, -17.55], z: [0, -78] }; // the bank's slanted view
const M1: Mat = { o: [480, 480], x: [-48, 27.84], y: [48, 27.84], z: [0, -55.5] }; // looking along AG
/** t = 0: slanted view, t = 1: look along AG (a linear blend of the two projections); th = a small turn about the vertical axis. */
const mixProj =
  (t: number, th = 0): Proj =>
  (p) => {
    const dx = p[0] - 3;
    const dy = p[1] - 3;
    const x = 3 + dx * Math.cos(th) - dy * Math.sin(th);
    const y = 3 + dx * Math.sin(th) + dy * Math.cos(th);
    const k = (i: 0 | 1) => M0.o[i] + (M1.o[i] - M0.o[i]) * t;
    const c = (m: 'x' | 'y' | 'z', i: 0 | 1) => M0[m][i] + (M1[m][i] - M0[m][i]) * t;
    return [k(0) + c('x', 0) * x + c('y', 0) * y + c('z', 0) * p[2], k(1) + c('x', 1) * x + c('y', 1) * y + c('z', 1) * p[2]];
  };
const CUBE: Proj = mixProj(0);
const LOOK: Proj = mixProj(1);
const VARP: Proj = (p) => [230 + 46 * p[0] + 22 * p[1], 760 - 11 * p[1] - 46 * p[2]];

const A3: V3 = [0, 0, 0];
const B3: V3 = [6, 0, 0];
const C3: V3 = [6, 6, 0];
const D3: V3 = [0, 6, 0];
const E3: V3 = [0, 0, 6];
const F3: V3 = [6, 0, 6];
const G3: V3 = [6, 6, 6];
const H3: V3 = [0, 6, 6];
const M3: V3 = [3, 3, 0];
const P3: V3 = [2, 2, 2];
const N3: V3 = [3, 3, 3];
const vbox = (s: number, h: number) => ({ A: [0, 0, 0] as V3, B: [s, 0, 0] as V3, C: [s, s, 0] as V3, D: [0, s, 0] as V3, E: [0, 0, h] as V3, F: [s, 0, h] as V3, G: [s, s, h] as V3, H: [0, s, h] as V3, M: [s / 2, s / 2, 0] as V3 });

// ---------- true-size flat views ----------
const W = (u: number, v: number): Pt => [130 + 84 * u, 770 - 84 * v]; // the wall, 84 px per unit
const AGt = (t: number): Pt => W(6 * R2 * t, 6 * t);
const WA = W(0, 0);
const WC = W(6 * R2, 0);
const WG = W(6 * R2, 6);
const WE = W(0, 6);
const WM = W(3 * R2, 0);
const WR = W(2 * R2, 0); // the floor spot straight below P
const WP = AGt(1 / 3);
const WQ = AGt(2 / 3);
const WN = AGt(1 / 2);
const WV = (u: number, v: number): Pt => [250 + 50 * u, 760 - 50 * v]; // the variant wall, 50 px per unit
const VA = WV(0, 0);
const VC = WV(6 * R2, 0);
const VG = WV(6 * R2, 12);
const VE = WV(0, 12);
const VM = WV(3 * R2, 0);
const VAG = (t: number): Pt => WV(6 * R2 * t, 12 * t);
const VP = VAG(1 / 6);
const VQ = VAG(1 / 3);

// ---------- drawing helpers ----------
const Pl: React.FC<{ pts: Pt[]; color: string; w?: number; p?: number; dash?: string; o?: number; fill?: string }> = ({ pts, color, w = 8, p = 1, dash, o = 1, fill }) => {
  if (p <= 0 || o <= 0) return null;
  const common = { d: dOf(pts) + (fill ? ' Z' : ''), fill: fill ?? 'none', stroke: color, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return dash ? <path {...common} strokeDasharray={dash} opacity={o * Math.min(1, p * 3)} /> : <path {...common} opacity={o} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
};
const Poly: React.FC<{ pts: Pt[]; fill: string; o?: number; stroke?: string; w?: number }> = ({ pts, fill, o = 1, stroke, w = 5 }) =>
  o <= 0 ? null : <path d={dOf(pts) + ' Z'} fill={fill} opacity={o} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" />;
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 52, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );
const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 12, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />);
const Rng: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 32 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />);
const Cross: React.FC<{ p: Pt; o: number; s?: number }> = ({ p, o, s = 30 }) =>
  o <= 0 ? null : (
    <g stroke={RED} strokeWidth={10} strokeLinecap="round" opacity={o}>
      <line x1={p[0] - s} y1={p[1] - s} x2={p[0] + s} y2={p[1] + s} />
      <line x1={p[0] - s} y1={p[1] + s} x2={p[0] + s} y2={p[1] - s} />
    </g>
  );
/** Flat right-angle mark at `t` between the directions to `toward` and `along`. */
const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number; color?: string }> = ({ at: t, toward, along, o, s = 24, color = C.ink }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};
/** Right-angle mark inside the slanted view: a parallelogram made from the two projected unit steps. */
const RightMark3: React.FC<{ pj: Proj; m: V3; d1: V3; d2: V3; o: number; k?: number; color?: string }> = ({ pj, m, d1, d2, o, k = 1.3, color = C.ink }) => {
  if (o <= 0) return null;
  const u = unit3(d1);
  const v = unit3(d2);
  const a = add3(m, u, k);
  const b = add3(a, v, k);
  const c = add3(m, v, k);
  return <path d={dOf([pj(a), pj(b), pj(c)])} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};
const Tick: React.FC<{ a: Pt; b: Pt; o?: number; color?: string }> = ({ a, b, o = 1, color = C.ink }) => {
  const m = mix(a, b, 0.5);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n: Pt = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  return o <= 0 ? null : <line x1={m[0] - n[0] * 14} y1={m[1] - n[1] * 14} x2={m[0] + n[0] * 14} y2={m[1] + n[1] * 14} stroke={color} strokeWidth={6} opacity={o} />;
};

// 3D line (optionally with its thin dashed extension past both ends)
const Ln3: React.FC<{ pj: Proj; a: V3; b: V3; color: string; w?: number; p?: number; o?: number; ext?: number }> = ({ pj, a, b, color, w = 10, p = 1, o = 1, ext = 0 }) => (
  <>
    {ext > 0 && (
      <>
        <Pl pts={[pj(l3(a, b, -0.12 * ext)), pj(a)]} color={color} w={4} dash="10 9" o={0.7} p={ext} />
        <Pl pts={[pj(b), pj(l3(a, b, 1 + 0.12 * ext))]} color={color} w={4} dash="10 9" o={0.7} p={ext} />
      </>
    )}
    <Pl pts={[pj(a), pj(l3(a, b, 1))]} color={color} w={w} p={p} o={o} />
  </>
);

// the box: slanted view hides AD, DC, DH; the look-along view dashes A's edges
const Box: React.FC<{ pj: Proj; s?: number; h?: number; look?: number; floor?: number; o?: number; hot?: number; hotColor?: string }> = ({ pj, s = 6, h = 6, look = 0, floor = 0, o = 1, hot = 0, hotColor = WALL }) => {
  const v = vbox(s, h);
  const lk = look > 0.6;
  const E: [V3, V3, boolean, string][] = [
    [v.A, v.B, lk, 'AB'],
    [v.B, v.C, false, 'BC'],
    [v.C, v.D, !lk, 'CD'],
    [v.D, v.A, true, 'DA'],
    [v.E, v.F, false, 'EF'],
    [v.F, v.G, false, 'FG'],
    [v.G, v.H, false, 'GH'],
    [v.H, v.E, false, 'HE'],
    [v.A, v.E, lk, 'AE'],
    [v.B, v.F, false, 'BF'],
    [v.C, v.G, false, 'CG'],
    [v.D, v.H, !lk, 'DH'],
  ];
  return (
    <g opacity={o}>
      <Poly pts={[v.A, v.B, v.C, v.D].map(pj)} fill={`rgba(12,194,129,${0.16 * floor})`} o={floor} />
      {E.map(([a, b, dash, id], i) => {
        const isHot = hot > 0 && id === 'CG';
        return (
          <g key={i}>
            <Pl pts={[pj(a), pj(b)]} color={EDGE} w={5} dash={dash ? '12 9' : undefined} o={dash ? 0.6 : 0.95} />
            {isHot && <Pl pts={[pj(a), pj(b)]} color={hotColor} w={13} o={hot} />}
          </g>
        );
      })}
    </g>
  );
};
const VLbl: React.FC<{ pj: Proj; p: V3; text: string; off: Pt; color?: string; o?: number; size?: number }> = ({ pj, p, text, off, color = C.ink, o = 1, size = 52 }) => {
  const q = pj(p);
  return <Lbl p={[q[0] + off[0], q[1] + off[1]]} text={text} color={color} o={o} size={size} />;
};
const OFF: Record<string, Pt> = { A: [-40, 14], B: [40, 16], C: [44, 4], D: [36, -32], E: [-40, -6], F: [-4, -46], G: [42, -8], H: [-30, -34], M: [0, 32], P: [-40, -8], N: [44, 0], X: [-34, 28], Y: [42, -6] };

const FadeG: React.FC<{ from?: number; out?: number; children: React.ReactNode }> = ({ from = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return <g opacity={o}>{children}</g>;
};
const FadeDiv: React.FC<{ from?: number; out?: number; children: React.ReactNode }> = ({ from = 0, out, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 10) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  return <div style={{ opacity: o, pointerEvents: 'none' }}>{children}</div>;
};

const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1000, size = 54, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
/** An equation that grows: `a` from t0, swapped in place for `b` (which carries the result) from t1, so a result shows only when it is spoken. */
const EqGrow: React.FC<{ y: number; a: string; b: string; t0: number; t1: number; x?: number; size?: number; color?: string; out?: number }> = ({ a, b, t0, t1, ...rest }) => <Eq {...rest} start={t0} tex={useCurrentFrame() < t1 ? a : b} />;
const VB = vbox(6, 12);
/** The variant box's three edge lengths. */
const VarEdges: React.FC<{ size?: number }> = ({ size = 56 }) => (
  <>
    <Lbl p={[368, 812]} text="6" size={size} />
    <Lbl p={[VARP([6, 3, 0])[0] + 58, VARP([6, 3, 0])[1] + 34]} text="6" size={size} />
    <Lbl p={[VARP(VB.E)[0] - 48, (VARP(VB.E)[1] + VARP(VB.A)[1]) / 2]} text="12" size={size} />
  </>
);
const Chip: React.FC<{ x: number; y: number; color: string; start: number; out?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, out, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if (o <= 0) return null;
  return (
    <Pill x={x} y={y} color={color} style={{ ...fadeUp(f, start), opacity: ease(f, start, 12) * o, fontSize: size, whiteSpace: 'nowrap' }}>
      {children}
    </Pill>
  );
};
const Badge: React.FC<{ x: number; y: number; start: number; tex: string; letter: string; size?: number }> = ({ x, y, start, tex, letter, size = 84 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, padding: '12px 48px', borderRadius: 999, background: C.green, color: '#fff', fontSize: size, fontWeight: 900, transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 28 }}>
          {letter && <span>{letter}</span>}
          <Tex tex={tex} size={size} color="#fff" />
        </div>
      )}
    </>
  );
};

const QCARD: React.CSSProperties = { position: 'absolute', left: 880, top: 110, width: 980, background: C.card, borderRadius: 32, padding: '24px 40px', fontSize: 48, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' };
const CHOICES = ['\\sqrt2', '\\sqrt3', '2', '\\sqrt6', '3'];
const ChoiceRow: React.FC<{ y: number; x?: number; start?: number; hot?: number }> = ({ y, x = 880, start = 0, hot = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((t, i) => (
        <div key={i} style={{ background: hot === i ? C.green : C.card, color: hot === i ? '#fff' : C.ink, borderRadius: 18, padding: '8px 18px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: hot === i ? '#fff' : C.muted, fontSize: 36, marginRight: 8 }}>{'ABCDE'[i]}</span>
          <Tex tex={t} size={48} color={hot === i ? '#fff' : 'inherit'} />
        </div>
      ))}
    </div>
  );
};

/** The cube with both lines and the standard letters. */
const CubeFig: React.FC<{ pj?: Proj; look?: number; letters?: string; p1?: number; p2?: number; ext?: number; floor?: number; hot?: number; lw?: number }> = ({ pj = CUBE, look = 0, letters = 'ABCDG', p1 = 1, p2 = 1, ext = 0, floor = 0, hot = 0, lw = 11 }) => (
  <>
    <Box pj={pj} look={look} floor={floor} hot={hot} />
    <Ln3 pj={pj} a={A3} b={G3} color={AMB} w={lw} p={p1} ext={ext} />
    <Ln3 pj={pj} a={B3} b={D3} color={BLUE} w={lw} p={p2} ext={ext} />
    {look < 0.5 && [...letters].map((ch) => {
      const pt = { A: A3, B: B3, C: C3, D: D3, E: E3, F: F3, G: G3, H: H3 }[ch as 'A'];
      return <VLbl key={ch} pj={pj} p={pt} text={ch} off={OFF[ch]} color={ch === 'G' || ch === 'A' ? AMB : ch === 'B' || ch === 'D' ? BLUE : C.ink} />;
    })}
  </>
);

/** The question, word for word; the marks light up at `six` and `dist` (never in the intro). */
const QCard: React.FC<{ six?: number; dist?: number }> = ({ six = 1e6, dist = 1e6 }) => {
  const T = (s: string) => <Tex tex={s} size={50} />;
  return (
    <div style={QCARD}>
      The cube shown has edge length <Mark on={six}>{T('6')}</Mark>. What is the <Mark on={dist}>distance between the line through {T('A')} and {T('G')} and the line through {T('B')} and {T('D')}</Mark><span style={{ whiteSpace: 'nowrap' }}>?</span>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = CUBE(M3);
  const b = CUBE(N3);
  const t3 = wf(scene, 0, 'three');
  const l0 = ease(f, wf(scene, 0, 'straight'), 20);
  const l1 = ease(f, wf(scene, 1, 'wrong'), 12);
  const mid = mix(a, b, 0.5);
  const card = at(scene, 1, 0); // the full question is up by frame 240
  return (
    <>
      <Stage>
        <CubeFig letters="" />
        <g opacity={ease(f, card, 12)}>
          <CubeFig letters="ABDG" />
        </g>
        <Lbl p={[384, 824]} text="6" size={52} />
        <Pl pts={[a, b]} color={RED} w={12} p={l0} />
        <Lbl p={[mid[0] - 38, mid[1]]} text="3" color={RED} size={64} o={ease(f, t3, 8)} />
        <Cross p={[mid[0] - 38, mid[1]]} o={l1} s={34} />
        <Lbl p={[mid[0] + 62, mid[1] + 10]} text="?" color={WALL} size={90} o={ease(f, wf(scene, 1, 'see'), 12)} />
      </Stage>
      <Chip x={1000} y={300} color={RED} start={t3} out={card - 10} size={56}>tempting answer: 3</Chip>
      <div style={fadeUp(f, card)}>
        <QCard />
        <ChoiceRow y={560} start={-20} />
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const six = wf(scene, 0, 'six');
  const edge = 1 + 0.2 * pulse(f, six, six + 30);
  const floor = ease(f, wf(scene, 1, 'bottom'), 14);
  const top = wf(scene, 1, 'top');
  const cg = ease(f, top, 14);
  const dist = wf(scene, 2, 'distance');
  const l2 = ease(f, wf(scene, 2, 'between'), 14);
  const glow = pulse(f, dist, dist + 30);
  return (
    <>
      <QCard six={six} dist={dist} />
      <ChoiceRow y={560} start={-20} />
      <Eq y={700} start={dist} tex={'\\text{distance} = \\ ?'} size={64} x={900} color={WALL} />
      <Stage>
        <Box pj={CUBE} floor={floor} />
        <Pl pts={[CUBE(C3), CUBE(G3)]} color={WALL} w={10} p={cg} />
        <Ln3 pj={CUBE} a={A3} b={G3} color={AMB} w={11} p={l2} />
        <Ln3 pj={CUBE} a={B3} b={D3} color={BLUE} w={11} p={ease(f, wf(scene, 2, 'and'), 14)} />
        <Pl pts={[CUBE(A3), CUBE(G3)]} color={AMB} w={22} o={glow * 0.3} />
        <Pl pts={[CUBE(B3), CUBE(D3)]} color={BLUE} w={22} o={glow * 0.3} />
        <Lbl p={[384, 824]} text="6" color={C.ink} size={52 * edge} />
        {[...'ABCD'].map((ch, i) => (
          <VLbl key={ch} pj={CUBE} p={[A3, B3, C3, D3][i]} text={ch} off={OFF[ch]} o={floor} color={ch === 'B' || ch === 'D' ? BLUE : ch === 'A' ? AMB : C.ink} />
        ))}
        <VLbl pj={CUBE} p={G3} text="G" off={OFF.G} color={AMB} o={cg} />
        {[...'EFH'].map((ch) => (
          <VLbl key={ch} pj={CUBE} p={{ E: E3, F: F3, H: H3 }[ch as 'E']} text={ch} off={OFF[ch]} o={ease(f, wf(scene, 1, 'top'), 14)} />
        ))}
      </Stage>
    </>
  );
};

const TRYQ = <>Edge <Tex tex="6" size={52} />. What is the distance between line <Tex tex="AG" size={52} /> and line <Tex tex="BD" size={52} />?</>;
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1 = ease(f, at(scene, 0, 0.1), 24);
  const p2 = ease(f, at(scene, 0, 0.55), 24);
  const th = 0.16 * Math.sin(Math.PI * 2 * ease(f, at(scene, 1, 0.05), at(scene, 1, 0.9) - at(scene, 1, 0.05)));
  const pj = mixProj(0, th);
  const ext = ease(f, at(scene, 1, 0.3), 25);
  const q = ease(f, at(scene, 2, 0.4), 14);
  const mid = mix(pj(l3(A3, G3, 0.5)), pj(M3), 0.5);
  return (
    <>
      <Stage>
        <Box pj={pj} floor={ease(f, at(scene, 0, 0.5), 14)} />
        <Ln3 pj={pj} a={A3} b={G3} color={AMB} w={11} p={p1} ext={ext} />
        <Ln3 pj={pj} a={B3} b={D3} color={BLUE} w={11} p={p2} ext={ext} />
        {([['A', A3, [-38, -14], AMB, p1], ['G', G3, [46, 16], AMB, p1], ['B', B3, [62, -4], BLUE, p2], ['D', D3, [36, -34], BLUE, p2]] as [string, V3, Pt, string, number][]).map(([ch, p, off, c, o]) => (
          <VLbl key={ch} pj={pj} p={p} text={ch} off={off} color={c} o={o} size={48} />
        ))}
        <Lbl p={[mid[0], mid[1] + 8 + 8 * Math.sin(f / 6)]} text="?" color={WALL} size={110} o={q} />
      </Stage>
      <div style={{ position: 'absolute', left: 910, top: 100, width: 960, fontSize: 48, fontWeight: 700, lineHeight: 1.35 }}>{TRYQ}</div>
      <ChoiceRow y={262} x={910} start={-20} />
      <Chip x={910} y={400} color={AMB} start={at(scene, 0, 0.1)} size={48}>AG: through the inside</Chip>
      <Chip x={910} y={500} color={BLUE} start={at(scene, 0, 0.55)} size={48}>BD: flat on the floor</Chip>
      <Chip x={910} y={600} color={C.muted} start={at(scene, 1, 0.1)} size={48}>never touch · not parallel</Chip>
      <Chip x={910} y={700} color={WALL} start={at(scene, 2, 0.15)} size={48}>the shortest bridge?</Chip>
    </>
  );
};

const makePause = (fig: 'cube' | 'var', lines: React.ReactNode, qy: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {fig === 'cube' ? (
          <>
            <CubeFig letters="ABCDEFGH" />
            <Lbl p={[384, 824]} text="6" size={52} />
          </>
        ) : (
          <>
            <Box pj={VARP} s={6} h={12} />
            <Ln3 pj={VARP} a={VB.A} b={VB.G} color={AMB} />
            <Ln3 pj={VARP} a={VB.B} b={VB.D} color={BLUE} />
            <VarEdges />
            {[...'ABCDG'].map((ch) => (
              <VLbl key={ch} pj={VARP} p={VB[ch as 'A']} text={ch} off={ch === 'A' ? [-36, 18] : ch === 'B' ? [-2, 46] : OFF[ch]} color={ch === 'G' || ch === 'A' ? AMB : ch === 'B' || ch === 'D' ? BLUE : C.ink} />
            ))}
          </>
        )}
      </Stage>
      {fig === 'var' && <Eq y={250} start={4} tex={'\\text{distance} = \\ ?'} size={64} x={880} color={WALL} />}
      <div style={{ position: 'absolute', left: fig === 'cube' ? 910 : 880, top: 100, width: 980, fontSize: 48, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 4) }}>{lines}</div>
      {fig === 'cube' && <ChoiceRow y={qy} x={910} start={-20} />}
      <Countdown scene={scene} seconds={5} x={1380} y={fig === 'cube' ? 610 : 600} tick={TICK} />
    </>
  );
};
const Try1 = makePause('cube', TRYQ, 262);
const Try2 = makePause('var', <>A <Tex tex="6 \times 6" size={52} /> square bottom, height <Tex tex="12" size={52} />. How far apart are line <Tex tex="AG" size={52} /> and line <Tex tex="BD" size={52} />?</>, 262);

const SolWall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const rise = E(1, 0.35, 40);
  const wallPts = [CUBE(A3), CUBE(C3), CUBE(add3(C3, [0, 0, 6], rise)), CUBE(add3(A3, [0, 0, 6], rise))];
  const sq = (x: number, y: number): Pt => [1060 + 50 * x, 520 - 50 * y]; // inset: floor seen from above, 6 units = 300 px
  const rod = E(4, 0.05, 14);
  return (
    <>
      <Stage>
        <Box pj={CUBE} hot={pulse(f, at(scene, 3, 0.1), at(scene, 3, 0.8))} />
        <Poly pts={wallPts} fill={WALLF} stroke={WALL} w={6} o={E(1, 0.1)} />
        <Pl pts={[CUBE(A3), CUBE(C3)]} color={WALL} w={12} p={E(1, 0.1, 16)} />
        <Ln3 pj={CUBE} a={A3} b={G3} color={AMB} w={11} />
        <Ln3 pj={CUBE} a={B3} b={D3} color={BLUE} w={rod > 0 ? 15 : 11} />
        <Pl pts={[CUBE(A3), CUBE(G3)]} color={AMB} w={24} o={pulse(f, at(scene, 1, 0.65), at(scene, 1, 0.95)) * 0.35} />
        {[...'ABCG'].map((ch) => (
          <VLbl key={ch} pj={CUBE} p={{ A: A3, B: B3, C: C3, G: G3 }[ch as 'A']} text={ch} off={OFF[ch]} color={ch === 'G' || ch === 'A' ? AMB : ch === 'B' ? BLUE : C.ink} />
        ))}
        <VLbl pj={CUBE} p={D3} text="D" off={OFF.D} color={BLUE} />
        <Rng p={CUBE(M3)} color={WALL} o={pulse(f, at(scene, 4, 0.3), at(scene, 4, 0.7))} r={30} />
        <Dot p={CUBE(M3)} color={WALL} r={13} o={rod} />
        <VLbl pj={CUBE} p={M3} text="M" off={OFF.M} color={WALL} size={48} o={ease(f, wf(scene, 4, 'point m', 1), 14)} />
        {/* the floor from above */}
        <g opacity={E(2, 0.05)}>
          <Poly pts={[sq(0, 0), sq(6, 0), sq(6, 6), sq(0, 6)]} fill="rgba(12,194,129,0.12)" stroke={EDGE} w={5} />
          <Pl pts={[sq(0, 0), sq(6, 6)]} color={WALL} w={9} p={E(2, 0.1, 14)} />
          <Pl pts={[sq(6, 0), sq(0, 6)]} color={BLUE} w={9} p={E(2, 0.3, 14)} />
          <RightMark at={sq(3, 3)} toward={sq(6, 0)} along={sq(6, 6)} o={E(2, 0.55, 8)} s={26} />
          <Lbl p={sq(-0.45, -0.45)} text="A" color={AMB} size={48} />
          <Lbl p={sq(6.45, -0.45)} text="B" color={BLUE} size={48} />
          <Lbl p={sq(6.45, 6.45)} text="C" size={48} />
          <Lbl p={sq(-0.45, 6.45)} text="D" color={BLUE} size={48} />
        </g>
      </Stage>
      <Chip x={1000} y={130} color={WALL} start={at(scene, 0, 0.3)} size={52} out={at(scene, 2, 0)}>find one flat wall</Chip>
      <Eq y={230} x={1450} start={at(scene, 2, 0.5)} tex={'BD \\perp AC'} size={58} />
      <Eq y={400} x={1450} start={at(scene, 3, 0.2)} tex={'BD \\perp CG'} size={58} />
      <Chip x={1000} y={620} color={C.green} start={at(scene, 4, 0.1)} size={48}>2 directions in the wall ✓</Chip>
      <Chip x={1000} y={730} color={WALL} start={at(scene, 4, 0.5)} size={48}>BD goes through the wall at M</Chip>
    </>
  );
};

const SolWhy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const slide = E(0, 0.3, 40);
  const xs = 0.5 + 0.3 * slide; // X slides along BD, away from M (never onto it)
  const X = l3(B3, D3, xs);
  const Y = l3(A3, G3, 0.7);
  const morph = E(3, 0.35, 45);
  const m = (a: Pt, b: Pt) => mix(a, b, morph);
  const cubeO = 1 - morph;
  const wall = [A3, C3, G3, E3].map(CUBE);
  const wallT = [WA, WC, WG, WE];
  const gA = m(CUBE(A3), WA);
  const gG = m(CUBE(G3), WG);
  const gM = m(CUBE(M3), WM);
  const gY = m(CUBE(Y), AGt(0.7));
  const tri = [CUBE(X), CUBE(M3), CUBE(Y)];
  const mp = ease(f, at(scene, 2, 0.1), 12);
  return (
    <>
      <Stage>
        <g opacity={cubeO}>
          <Box pj={CUBE} />
          <Ln3 pj={CUBE} a={B3} b={D3} color={BLUE} w={11} />
        </g>
        <Poly pts={wall.map((p, i) => m(p, wallT[i]))} fill={WALLF} stroke={WALL} w={6} />
        <Pl pts={[gA, gG]} color={AMB} w={11} />
        <g opacity={cubeO}>
          <Poly pts={tri} fill="rgba(239,67,67,0.14)" o={E(1, 0.2)} />
          <Pl pts={[CUBE(X), CUBE(M3)]} color={BLUE} w={9} o={E(1, 0.2)} />
          <Pl pts={[CUBE(M3), CUBE(Y)]} color={WALL} w={mp > 0.5 ? 14 : 8} o={E(1, 0.2)} />
          <Pl pts={[CUBE(X), CUBE(Y)]} color={RED} w={10} p={E(1, 0.2, 18)} o={1 - E(2, 0.3)} />
          <RightMark3 pj={CUBE} m={M3} d1={sub3(X, M3)} d2={sub3(Y, M3)} o={E(1, 0.5, 8)} k={1.4} />
          <Rng p={CUBE(M3)} color={RED} o={pulse(f, at(scene, 1, 0.35), at(scene, 1, 0.7))} r={30} />
          <VLbl pj={CUBE} p={B3} text="B" off={OFF.B} color={BLUE} />
          <VLbl pj={CUBE} p={D3} text="D" off={OFF.D} color={BLUE} />
          <Dot p={CUBE(X)} color={BLUE} r={13} o={E(0, 0.1)} />
          <VLbl pj={CUBE} p={X} text="X" off={OFF.X} color={BLUE} o={E(0, 0.1)} />
          <Dot p={CUBE(Y)} color={WALL} r={13} o={E(1, 0.1)} />
          <VLbl pj={CUBE} p={Y} text="Y" off={OFF.Y} color={WALL} o={E(1, 0.1)} />
          <Pl pts={[CUBE(M3), CUBE(Y)]} color={WALL} w={16} o={pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.5)) * 0.4} />
        </g>
        <Dot p={gM} color={WALL} r={13} />
        <Lbl p={[gM[0], gM[1] + 32 + 12 * morph]} text="M" color={WALL} size={48} />
        <Dot p={gY} color={WALL} r={13} o={E(1, 0.1)} />
        <Lbl p={[gY[0] + 38, gY[1] - 10]} text="Y" color={WALL} o={morph > 0 ? E(1, 0.1) : 0} />
        <Lbl p={[gA[0] - 38, gA[1] + 20]} text="A" color={AMB} />
        <Lbl p={[gG[0] + 40, gG[1] - 8]} text="G" color={AMB} />
        <g opacity={1 - ease(f, at(scene, 3, 0.1), 10)}>
          <Lbl p={[CUBE(C3)[0] + 44, CUBE(C3)[1] + 4]} text="C" />
        </g>
        <Lbl p={[WC[0] + 40, WC[1] + 6]} text="C" o={morph} />
      </Stage>
      <Chip x={1000} y={150} color={BLUE} start={at(scene, 0, 0.5)} out={at(scene, 3, 0)} size={50}>another point X on BD</Chip>
      <Chip x={1000} y={270} color={RED} start={at(scene, 1, 0.5)} size={50} out={at(scene, 2, 0.3)}>XY: the longest side</Chip>
      <Eq y={390} start={at(scene, 2, 0.35)} tex={'MY < XY'} size={64} color={WALL} />
      <Chip x={1000} y={505} color={WALL} start={at(scene, 1, 0.35)} out={at(scene, 3, 0)} size={48}>BD ⟂ wall → right angle at M</Chip>
      <Chip x={1000} y={560} color={WALL} start={at(scene, 3, 0.5)} size={50}>how far is M from line AG?</Chip>
    </>
  );
};

const WallFig: React.FC<{ tri?: number; ac?: number; pts?: string; extra?: React.ReactNode }> = ({ tri = 1, extra }) => (
  <>
    <Poly pts={[WA, WC, WG, WE]} fill="rgba(123,97,255,0.07)" stroke={WALL} w={4} />
    <Poly pts={[WA, WC, WG]} fill={`rgba(123,97,255,${0.14 * tri})`} o={tri} />
    <Pl pts={[WA, WG]} color={AMB} w={10} />
    <Pl pts={[WA, WC]} color={EDGE} w={5} />
    <Pl pts={[WC, WG]} color={EDGE} w={5} />
    {extra}
  </>
);

const SolBig: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const hq = E(3, 0.2, 24);
  const g1 = pulse(f, at(scene, 4, 0.1), at(scene, 4, 0.5));
  const g2 = pulse(f, at(scene, 4, 0.5), at(scene, 4, 0.95));
  const res = ease(f, wf(scene, 6, 'two root six', 0, 0, 0), 12);
  const o4 = at(scene, 4, 0);
  return (
    <>
      <Stage>
        <WallFig tri={E(0, 0.1)} />
        <RightMark at={WC} toward={WA} along={WG} o={E(0, 0.5, 8)} s={30} />
        <Lbl p={[WA[0] - 34, WA[1] + 24]} text="A" color={AMB} />
        <Lbl p={[WC[0] + 40, WC[1] + 14]} text="C" />
        <Lbl p={[WG[0] + 40, WG[1] - 10]} text="G" color={AMB} />
        <Lbl p={mix(WA, WC, 0.5).map((v, i) => v + (i ? 40 : 0)) as Pt} text="6√2" color={WALL} size={50} o={ease(f, wf(scene, 1, 'six root two', 0, 0), 12)} />
        <Lbl p={[WC[0] + 70, (WC[1] + WG[1]) / 2]} text="6" color={WALL} size={50} o={ease(f, wf(scene, 2, 'thirty six'), 12)} />
        <Lbl p={[mix(WA, WG, 0.5)[0] - 70, mix(WA, WG, 0.5)[1] - 40]} text="6√3" color={AMB} size={50} o={ease(f, wf(scene, 2, 'six root three'), 12)} />
        <Pl pts={[WC, WQ]} color={WALL} w={9} dash="14 10" p={hq} />
        <RightMark at={WQ} toward={WC} along={WA} o={E(3, 0.55, 8)} s={26} />
        <Lbl p={[WQ[0] + 125, WQ[1] + 80]} text="h" color={WALL} size={56} o={E(3, 0.4) * (1 - res)} />
        <Pl pts={[WA, WC]} color={WALL} w={16} o={g1 * 0.5} />
        <Pl pts={[WC, WG]} color={WALL} w={16} o={g1 * 0.5} />
        <Pl pts={[WA, WG]} color={AMB} w={18} o={g2 * 0.5} />
        <Pl pts={[WC, WQ]} color={WALL} w={16} o={g2 * 0.5} />
        <Lbl p={[WQ[0] + 150, WQ[1] + 105]} text="2√6" color={WALL} size={52} o={res} />
      </Stage>
      <Eq y={105} out={o4} start={wf(scene, 1, 'squared')} tex={'AC^2 = 6^2 + 6^2'} size={56} />
      <EqGrow y={190} x={1060} out={o4} t0={wf(scene, 1, 'thirty six')} t1={wf(scene, 1, 'seventy two')} a={'= 36 + 36'} b={'= 36 + 36 = 72'} size={56} />
      <Eq y={280} out={o4} start={wf(scene, 1, 'that makes')} tex={'AC = \\sqrt{36 \\cdot 2} = 6\\sqrt2'} size={56} />
      <EqGrow y={380} out={o4} t0={wf(scene, 2, 'add')} t1={wf(scene, 2, 'one hundred eight')} a={'AG^2 = 72 + 36'} b={'AG^2 = 72 + 36 = 108'} size={56} />
      <EqGrow y={470} out={o4} t0={wf(scene, 2, 'so')} t1={wf(scene, 2, 'six root three')} a={'AG = \\sqrt{36 \\cdot 3}'} b={'AG = \\sqrt{36 \\cdot 3} = 6\\sqrt3'} size={56} />
      <EqGrow y={170} t0={wf(scene, 4, 'twice')} t1={wf(scene, 4, "it's also")} a={'2 \\times \\text{area} = 6\\sqrt2 \\cdot 6'} b={'2 \\times \\text{area} = 6\\sqrt2 \\cdot 6 = 6\\sqrt3 \\cdot h'} size={56} />
      <EqGrow y={300} t0={wf(scene, 5, 'so')} t1={wf(scene, 5, "that's")} a={'h = \\dfrac{6\\sqrt2 \\cdot 6}{6\\sqrt3}'} b={'h = \\dfrac{6\\sqrt2 \\cdot \\cancel{6}}{\\cancel{6}\\sqrt3} = \\dfrac{6\\sqrt2}{\\sqrt3}'} size={56} />
      <EqGrow y={530} t0={wf(scene, 6, 'multiply')} t1={wf(scene, 6, 'six root six')} a={'\\dfrac{6\\sqrt2 \\cdot \\sqrt3}{\\sqrt3 \\cdot \\sqrt3}'} b={f < wf(scene, 6, 'two root six') ? '\\dfrac{6\\sqrt2 \\cdot \\sqrt3}{\\sqrt3 \\cdot \\sqrt3} = \\dfrac{6\\sqrt6}{3}' : '\\dfrac{6\\sqrt2 \\cdot \\sqrt3}{\\sqrt3 \\cdot \\sqrt3} = \\dfrac{6\\sqrt6}{3} = 2\\sqrt6'} size={56} />
    </>
  );
};

const SolHalf: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const grow = E(2, 0.45, 40);
  const k = 1 + grow; // the small triangle A, M, P grows x2 from A
  const sc = (p: Pt): Pt => [WA[0] + (p[0] - WA[0]) * k, WA[1] + (p[1] - WA[1]) * k];
  const half = wf(scene, 3, 'half');
  const res = wf(scene, 3, 'root six', 0, 0, 1);
  const choice = wf(scene, 3, 'choice');
  return (
    <>
      <Stage>
        <WallFig tri={0.5} />
        <Pl pts={[WC, WQ]} color={WALL} w={7} dash="12 9" o={0.7} />
        <Lbl p={[WQ[0] + 150, WQ[1] + 105]} text="2√6" color={WALL} size={50} o={0.9} />
        <Poly pts={[WA, WQ, WC]} fill="none" stroke={WALL} w={4} o={E(2, 0.4) * 0.6} />
        <Poly pts={[WA, sc(WM), sc(WP)]} fill="rgba(12,194,129,0.22)" stroke={BR} w={5} o={E(2, 0.05)} />
        <Pl pts={[WM, WP]} color={BR} w={12} p={E(1, 0.1, 20)} />
        <RightMark at={WP} toward={WM} along={WA} o={E(1, 0.6, 8)} s={22} />
        <Tick a={WA} b={WM} o={E(0, 0.3)} color={WALL} />
        <Tick a={WM} b={WC} o={E(0, 0.3)} color={WALL} />
        <Dot p={WM} color={WALL} r={13} o={E(0, 0.1)} />
        <Dot p={WP} color={BR} r={12} o={E(1, 0.5)} />
        <Lbl p={[WA[0] - 34, WA[1] + 24]} text="A" color={AMB} />
        <Lbl p={[WC[0] + 40, WC[1] + 14]} text="C" />
        <Lbl p={[WG[0] + 40, WG[1] - 10]} text="G" color={AMB} />
        <Lbl p={[WM[0], WM[1] + 44]} text="M" color={WALL} o={E(0, 0.1)} />
        <Lbl p={[WP[0] - 40, WP[1] - 24]} text="P" color={BR} o={E(1, 0.5)} />
        <Lbl p={[WP[0] + 130, WP[1] + 94]} text="√6" color={BR} size={50} o={ease(f, res, 10)} />
      </Stage>
      <Chip x={1000} y={130} color={WALL} start={at(scene, 0, 0.3)} size={50}>M is halfway from A to C</Chip>
      <Chip x={1000} y={250} color={BR} start={at(scene, 1, 0.4)} size={50}>straight path from M to AG</Chip>
      <Chip x={1000} y={370} color={C.violet} start={at(scene, 2, 0.5)} size={60}>half-size copy: × ½</Chip>
      <EqGrow y={530} t0={half} t1={res} a={'\\dfrac12 \\cdot 2\\sqrt6'} b={'\\dfrac12 \\cdot 2\\sqrt6 = \\sqrt6'} size={60} />
      <ChoiceRow y={730} x={960} start={at(scene, 3, 0.4)} hot={f >= choice ? 3 : -1} />
      <Sequence from={lineEnd(scene, 3)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const SolLook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const t = E(0, 0.25, 80);
  const pj = mixProj(t);
  const L = t > 0.98;
  const pB = LOOK(B3);
  const pD = LOOK(D3);
  const pE = LOOK(E3);
  const mids = [mix(LOOK(A3), pB, 0.5), mix(LOOK(A3), pD, 0.5), mix(LOOK(A3), pE, 0.5)];
  const corner = (p: Pt, ch: string, o: number, dx: number, dy: number) => (
    <>
      <Dot p={p} color={ch === 'E' ? C.ink : BLUE} r={14} o={o} />
      <Lbl p={[p[0] + dx, p[1] + dy]} text={ch} color={ch === 'E' ? C.ink : BLUE} o={o} />
    </>
  );
  const tri = E(3, 0.1, 30);
  return (
    <>
      <Stage>
        <Box pj={pj} look={t} />
        <Ln3 pj={pj} a={B3} b={D3} color={BLUE} w={8} o={0.9} />
        <Ln3 pj={pj} a={A3} b={G3} color={AMB} w={11} />
        {([['A', A3, AMB], ['G', G3, AMB], ['B', B3, BLUE], ['D', D3, BLUE]] as [string, V3, string][]).map(([ch, p, c]) => (
          <VLbl key={ch} pj={pj} p={p} text={ch} off={OFF[ch]} color={c} o={1 - Math.min(1, t * 6)} />
        ))}
        <Dot p={pj(G3)} color={AMB} r={t > 0.9 ? 24 : 0} o={E(1, 0.1)} />
        <Lbl p={[960, 480]} text="G (A behind)" color={AMB} size={48} o={E(1, 0.3) * (1 - E(3, 0))} />
        <Lbl p={[LOOK(G3)[0] - 46, LOOK(G3)[1] - 44]} text="G" color={AMB} size={48} o={E(3, 0.05)} />
        {L && (
          <>
            {corner(pB, 'B', E(2, 0.1), -42, 6)}
            {corner(pD, 'D', E(2, 0.3), 42, 6)}
            {corner(pE, 'E', E(2, 0.5), 62, -4)}
            {mids.map((m, i) => (
              <Lbl key={i} p={[m[0] + [-24, 24, 26][i], m[1] + [26, 26, 0][i]]} text="6" color={AMB} size={48} o={E(2, 0.3 + i * 0.2)} />
            ))}
            <Pl pts={[pB, pD, pE]} color={RED} w={9} p={tri} fill="rgba(239,67,67,0.1)" />
            {[[pB, pD], [pD, pE], [pE, pB]].map(([a, b], i) => (
              <Tick key={i} a={a} b={b} o={tri > 0.9 ? 1 : 0} color={RED} />
            ))}
            <Lbl p={[(pB[0] + pD[0]) / 2, pB[1] + 52]} text="6√2" color={RED} size={48} o={E(3, 0.35)} />
            <Lbl p={[(pD[0] + pE[0]) / 2 + 80, (pD[1] + pE[1]) / 2 - 20]} text="6√2" color={RED} size={48} o={E(3, 0.5)} />
            <Lbl p={[(pB[0] + pE[0]) / 2 - 80, (pB[1] + pE[1]) / 2 - 20]} text="6√2" color={RED} size={48} o={E(3, 0.65)} />
            <Dot p={LOOK(P3)} color={BR} r={10} o={E(5, 0.5)} />
            <Lbl p={[LOOK(P3)[0] + 42, LOOK(P3)[1] + 44]} text="P" color={BR} o={E(5, 0.55)} />
          </>
        )}
      </Stage>
      <Eq y={115} x={1000} start={wf(scene, 4, 'is six')} tex={'A \\to B,\\, D,\\, E:\\ 6'} size={56} color={AMB} />
      <Eq y={205} x={1000} start={wf(scene, 4, 'is six', 1, 0, 1)} tex={'G \\to B,\\, D,\\, E:\\ 6\\sqrt2'} size={56} color={AMB} />
      <Chip x={1000} y={320} color={WALL} start={at(scene, 5, 0.1)} size={48}>same distance from B, D, E</Chip>
      <Chip x={1000} y={420} color={WALL} start={at(scene, 5, 0.3)} size={48}>→ straight over the center</Chip>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: E(5, 0.45) }}>
        {/* triangle BDE tilted back: P is its true center, the rod AG pokes through it */}
        <Pl pts={[[1410, 800], [1410, 693]]} color={AMB} w={12} />
        <Poly pts={[[1183, 681], [1489, 759], [1558, 639]]} fill="rgba(239,67,67,0.18)" stroke={RED} w={6} />
        <Pl pts={[[1410, 693], [1410, 540]]} color={AMB} w={12} />
        <path d="M 1410 667 L 1437 690 L 1437 716" fill="none" stroke={C.ink} strokeWidth={4} />
        <Dot p={[1410, 693]} color={BR} r={12} />
        <Lbl p={[1366, 694]} text="P" color={BR} size={48} />
        <Lbl p={[1366, 796]} text="A" color={AMB} size={48} />
        <Lbl p={[1366, 556]} text="G" color={AMB} size={48} />
        <Lbl p={[1148, 684]} text="B" color={BLUE} size={48} />
        <Lbl p={[1528, 782]} text="D" color={BLUE} size={48} />
        <Lbl p={[1596, 634]} text="E" size={48} />
      </svg>
    </>
  );
};

const SolThird: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const pB = LOOK(B3);
  const pD = LOOK(D3);
  const pE = LOOK(E3);
  const pM = LOOK(M3);
  const pP = LOOK(P3);
  const q = (pts: Pt[]) => pts;
  const cen = (a: Pt, b: Pt, c: Pt): Pt => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
  const tri3 = E(3, 0.1, 26);
  const only = E(4, 0.1);
  return (
    <>
      <Stage>
        <Box pj={LOOK} look={1} />
        <Poly pts={q([pB, pD, pE])} fill="rgba(239,67,67,0.07)" stroke={RED} w={7} />
        <Poly pts={[pP, pB, pD]} fill="rgba(12,194,129,0.28)" o={tri3} />
        <Poly pts={[pP, pD, pE]} fill="rgba(123,97,255,0.22)" o={tri3 * (1 - only)} />
        <Poly pts={[pP, pE, pB]} fill="rgba(245,165,36,0.28)" o={tri3 * (1 - only)} />
        {[pB, pD, pE].map((p, i) => (
          <Pl key={i} pts={[pP, p]} color={C.muted} w={5} p={tri3} />
        ))}
        <Pl pts={[pB, pD]} color={BLUE} w={9} />
        <Pl pts={[pE, pM]} color={RED} w={9} p={E(1, 0.4, 24)} o={1 - E(3, 0.1)} />
        <Pl pts={[pP, pM]} color={BR} w={12} p={E(0, 0.15, 20)} />
        <RightMark at={pM} toward={pP} along={pB} o={E(0, 0.6, 8)} s={24} />
        <Dot p={pP} color={BR} r={12} />
        <Dot p={pM} color={BR} r={12} />
        <Lbl p={[pP[0] + 42, pP[1] + 4]} text="P" color={BR} />
        <Lbl p={[pM[0] + 36, pM[1] + 40]} text="M" color={WALL} />
        <Lbl p={[pB[0] - 42, pB[1] + 8]} text="B" color={BLUE} />
        <Lbl p={[pD[0] + 42, pD[1] + 8]} text="D" color={BLUE} />
        <Lbl p={[pE[0] + 62, pE[1] - 4]} text="E" />
        <Lbl p={[pM[0] + 122, pM[1] + 38]} text="3√2" color={BLUE} size={48} o={ease(f, wf(scene, 1, 'three root two'), 12)} />
        <Lbl p={[pM[0] - 76, (pE[1] + pM[1]) / 2]} text="3√6" color={RED} size={50} o={ease(f, wf(scene, 2, 'three root six'), 12) * (1 - E(3, 0.2))} />
        {[cen(pP, pB, pD), cen(pP, pD, pE), cen(pP, pE, pB)].map((c, i) => (
          <Lbl key={i} p={i === 0 ? [c[0] - 95, c[1] + 16] : c} text="1/3" size={48} o={E(3, 0.35 + i * 0.15) * (i === 0 ? 1 : 1 - only)} />
        ))}
        {/* the height of the small triangle, next to the full height */}
        <g opacity={only * (1 - E(6, 0.25))}>
          {[pE, pP, pM].map((p, i) => (
            <Pl key={i} pts={[p, [870, p[1]]]} color={C.muted} w={4} dash="8 10" o={0.6} />
          ))}
          <Pl pts={[[870, pM[1]], [870, pE[1]]]} color={RED} w={9} />
          <Pl pts={[[870, pM[1]], [870, pP[1]]]} color={BR} w={14} />
          <Lbl p={[928, (pM[1] + pP[1]) / 2]} text="1/3" color={BR} size={48} />
        </g>
      </Stage>
      <FadeDiv out={at(scene, 6, 0.35)}>
        <Chip x={1000} y={120} color={BR} start={at(scene, 0, 0.5)} out={at(scene, 1, 0)} size={48}>at a right angle to both lines</Chip>
        <EqGrow y={190} out={at(scene, 3, 0)} t0={wf(scene, 1, 'half')} t1={wf(scene, 1, 'three root two')} a={'\\dfrac{6\\sqrt2}{2}'} b={'\\dfrac{6\\sqrt2}{2} = 3\\sqrt2'} size={56} />
        <EqGrow y={370} out={at(scene, 3, 0)} t0={wf(scene, 2, 'seventy two')} t1={wf(scene, 2, 'fifty four')} a={'(6\\sqrt2)^2 - (3\\sqrt2)^2 = 72 - 18'} b={'(6\\sqrt2)^2 - (3\\sqrt2)^2 = 72 - 18 = 54'} size={48} x={960} />
        <EqGrow y={460} t0={wf(scene, 2, 'so')} t1={wf(scene, 2, 'three root six')} a={'\\sqrt{54} = \\sqrt{9 \\cdot 6}'} b={'\\sqrt{54} = \\sqrt{9 \\cdot 6} = 3\\sqrt6'} size={56} />
        <Chip x={1000} y={170} color={BR} start={at(scene, 3, 0.5)} size={48}>3 equal triangles</Chip>
        <Chip x={1000} y={290} color={BR} start={at(scene, 4, 0.4)} size={48}>same base, ⅓ the height</Chip>
        <EqGrow y={590} t0={wf(scene, 5, 'one third')} t1={wf(scene, 5, 'root six', 0, 0, 1)} a={'\\dfrac13 \\cdot 3\\sqrt6'} b={'\\dfrac13 \\cdot 3\\sqrt6 = \\sqrt6'} size={56} />
        <Badge x={1480} y={610} start={lineEnd(scene, 5)} tex={'\\sqrt6'} letter="D" size={56} />
      </FadeDiv>
      <div style={{ position: 'absolute', left: 960, top: 150, width: 880, display: 'flex', flexDirection: 'column', gap: 40 }}>
        {[
          ['cube', 'look along the diagonal'],
          ['box with a square bottom', 'use the wall'],
        ].map(([a, b], i) => (
          <div key={i} style={{ ...fadeUp(f, at(scene, 6, 0.4 + i * 0.25)), background: C.card, borderRadius: 28, padding: '26px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 900 }}>
            <div style={{ color: C.muted, fontSize: 48, fontWeight: 800 }}>{a}</div>
            <div>→ {b}</div>
          </div>
        ))}
      </div>
    </>
  );
};

const TrapCard: React.FC<{ y: number; start: number; out?: number; letter: string; tex: string; note: string; tex2?: string; start2?: number; extra?: React.ReactNode }> = ({ y, start, out, letter, tex, note, tex2, start2 = 0, extra }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - 0.55 * ease(f, out, 10);
  const s2 = tex2 ? ease(f, start2, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: 930, top: y, width: 910, height: 170, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `5px solid ${RED}`, padding: '12px 28px', display: 'flex', alignItems: 'center', gap: 26, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start), opacity: ease(f, start, 12) * o }}>
      <div style={{ width: 84, height: 84, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{letter}</div>
      <div style={{ whiteSpace: 'nowrap', position: 'relative' }}>
        <div><Tex tex={tex} size={52} /></div>
        <div style={{ fontSize: 48, fontWeight: 700, color: C.muted, opacity: 1 - s2 }}>{note}</div>
        {tex2 && <div style={{ position: 'absolute', left: 0, top: 72, opacity: s2 }}><Tex tex={tex2} size={48} /></div>}
      </div>
      {extra}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const WN2 = AGt(1 / 2);
  return (
    <>
      <Stage>
        <WallFig tri={0.4} />
        <Pl pts={[WM, WP]} color={BR} w={12} />
        <Lbl p={[362, 700]} text="√6" color={BR} size={50} o={1 - E(2, 0)} />
        <Lbl p={[503, 684]} text="√6" color={BR} size={50} o={E(2, 0.1)} />
        {/* E: straight up from M to the cube's center N, then the triangle M, P, N */}
        <Pl pts={[WM, WN2]} color={RED} w={12} p={E(0, 0.3, 16)} o={1 - E(2, 0)} />
        <Poly pts={[WM, WP, WN2]} fill="rgba(239,67,67,0.16)" o={E(0, 0.65) * (1 - E(2, 0))} />
        <RightMark at={WP} toward={WM} along={WN2} o={E(0, 0.8, 8) * (1 - E(2, 0))} s={22} />
        {/* B: P to the center, along AG */}
        <Pl pts={[WP, WN2]} color={RED} w={13} p={E(1, 0.3, 16)} o={E(1, 0.05) * (1 - E(2, 0.1))} />
        {/* C: P straight down to the floor spot R, on AC */}
        <Pl pts={[WP, WR]} color={RED} w={13} p={E(2, 0.3, 16)} o={E(2, 0.05)} />
        <RightMark at={WR} toward={WP} along={WM} o={E(2, 0.7, 8)} s={22} />
        {/* A: along the floor from R to M */}
        <Pl pts={[WR, WM]} color={RED} w={13} p={E(3, 0.3, 16)} o={E(3, 0.05)} />
        <Dot p={WM} color={WALL} r={13} />
        <Dot p={WP} color={BR} r={12} />
        <Dot p={WN2} color={RED} r={12} o={E(0, 0.3) * (1 - E(2, 0))} />
        <Dot p={WR} color={RED} r={12} o={E(2, 0.4)} />
        <Lbl p={[WA[0] - 34, WA[1] + 24]} text="A" color={AMB} />
        <Lbl p={[WC[0] + 40, WC[1] + 14]} text="C" />
        <Lbl p={[WG[0] + 40, WG[1] - 10]} text="G" color={AMB} />
        <Lbl p={[WM[0] + 26, WM[1] + 44]} text="M" color={WALL} />
        <Lbl p={[WP[0] - 40, WP[1] - 24]} text="P" color={BR} />
        <Lbl p={[WN2[0] + 170, WN2[1] + 24]} text="cube's center" color={RED} size={48} o={E(0, 0.5) * (1 - E(2, 0.05))} />
        <Lbl p={[WN2[0] - 40, WN2[1] - 34]} text="N" color={RED} o={E(0, 0.4) * (1 - E(2, 0.05))} />
        <Lbl p={[WM[0] + 44, WM[1] - 120]} text="3" color={RED} size={60} o={E(0, 0.5) * (1 - E(1, 0.9))} />
        <Lbl p={[WP[0] + 4, WP[1] - 80]} text="√3" color={RED} size={50} o={E(1, 0.5) * (1 - E(2, 0.1))} />
        <Lbl p={[WP[0] - 34, (WP[1] + WR[1]) / 2 - 20]} text="2" color={RED} size={50} o={E(2, 0.45)} />
        <Lbl p={[310, 817]} text="lands on AC" color={RED} size={48} o={E(2, 0.65) * (1 - E(3, 0.1))} />
        <Lbl p={[403, 818]} text="√2" color={RED} size={50} o={E(3, 0.45)} />
      </Stage>
      <TrapCard y={112} start={at(scene, 0, 0.05)} out={at(scene, 2, 0)} letter="E" tex={'MN = 3'} note="up to the center" tex2={'MP^2 + PN^2 = 6 + 3 = 9'} start2={at(scene, 0, 0.7)} />
      <TrapCard y={290} start={at(scene, 1, 0.05)} out={at(scene, 3, 0)} letter="B" tex={'PN = \\sqrt3'} note="only along AG" />
      <TrapCard y={468} start={at(scene, 2, 0.05)} out={at(scene, 3, 0)} letter="C" tex={'2'} note="lands on AC, not BD" />
      <TrapCard
        y={646}
        start={at(scene, 3, 0.05)}
        letter="A"
        tex={'\\sqrt2'}
        note="along the floor"
        tex2={'2^2 + (\\sqrt2)^2 = 6'}
        start2={at(scene, 3, 0.55)}
        extra={
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', opacity: E(3, 0.75), fontSize: 48, fontWeight: 900 }}>
            <span style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 26px' }}>D</span>
          </div>
        }
      />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d: 14 | number = 14) => ease(f, at(scene, i, t), d);
  const tg = 1 + 0.2 * pulse(f, wf(scene, 0, 'six'), wf(scene, 0, 'twelve'));
  return (
    <>
      <Stage>
        <Box pj={VARP} s={6} h={12} />
        <VarEdges size={56 * tg} />
        <Ln3 pj={VARP} a={VB.A} b={VB.G} color={AMB} p={E(1, 0.2, 20)} />
        <Ln3 pj={VARP} a={VB.B} b={VB.D} color={BLUE} p={E(1, 0.5, 20)} />
        {[...'ABCDG'].map((ch, i) => (
          <VLbl key={ch} pj={VARP} p={VB[ch as 'A']} text={ch} off={ch === 'A' ? [-36, 18] : ch === 'B' ? [-2, 46] : OFF[ch]} o={E(1, 0.1 + i * 0.1)} color={ch === 'G' || ch === 'A' ? AMB : ch === 'B' || ch === 'D' ? BLUE : C.ink} />
        ))}
      </Stage>
      <Text x={1000} y={160} w={860} size={52} weight={800} style={fadeUp(f, at(scene, 0, 0.15))}>
        A box with a <Tex tex="6 \times 6" size={56} /> square bottom
      </Text>
      <Text x={1000} y={260} w={860} size={52} weight={800} style={fadeUp(f, wf(scene, 0, 'twelve'))}>
        and height <Tex tex="12" size={56} />
      </Text>
      <Chip x={1000} y={420} color={WALL} start={at(scene, 1, 0.4)} size={52}>distance from AG to BD?</Chip>
    </>
  );
};

const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const v = VB;
  const flat = E(0, 0.55, 30);
  const boxO = 1 - flat;
  const hq = E(2, 0.05, 24);
  const h4 = ease(f, wf(scene, 3, 'four root three'), 12);
  const o2 = at(scene, 2, 0);
  const r6 = wf(scene, 0, 'six root two', 0, 0, 0);
  return (
    <>
      <Stage>
        <g opacity={boxO}>
          <Box pj={VARP} s={6} h={12} />
          <Poly pts={[v.A, v.C, v.G, v.E].map(VARP)} fill={WALLF} stroke={WALL} w={6} o={E(0, 0.1)} />
          <Ln3 pj={VARP} a={v.B} b={v.D} color={BLUE} />
          <Ln3 pj={VARP} a={v.A} b={v.G} color={AMB} />
          <Dot p={VARP(v.M)} color={WALL} r={13} o={E(0, 0.25)} />
          <Lbl p={[VARP(v.M)[0], VARP(v.M)[1] + 74]} text="M" color={WALL} o={E(0, 0.25)} />
          {[...'ABCDG'].map((ch) => (
            <VLbl key={ch} pj={VARP} p={VB[ch as 'A']} text={ch} off={ch === 'A' ? [-36, 18] : ch === 'B' ? [-2, 46] : OFF[ch]} color={ch === 'G' || ch === 'A' ? AMB : ch === 'B' || ch === 'D' ? BLUE : C.ink} />
          ))}
        </g>
        <g opacity={flat}>
          <Poly pts={[VA, VC, VG, VE]} fill={WALLF} stroke={WALL} w={6} />
          <Pl pts={[VA, VC]} color={EDGE} w={5} />
          <Pl pts={[VA, VG]} color={AMB} w={10} />
          <Dot p={VM} color={WALL} r={13} />
          <Lbl p={[VM[0] + 34, VM[1] - 35]} text="M" color={WALL} size={48} />
          <Lbl p={[VA[0] - 34, VA[1] + 24]} text="A" color={AMB} />
          <Lbl p={[VC[0] + 40, VC[1] + 14]} text="C" />
          <Lbl p={[VG[0] + 40, VG[1] - 10]} text="G" color={AMB} />
          <Lbl p={[VC[0] + 56, (VC[1] + VG[1]) / 2]} text="12" size={50} />
          <Lbl p={[(VA[0] + VC[0]) / 2, VA[1] + 46]} text="6√2" color={WALL} size={48} o={ease(f, r6, 12)} />
          <Lbl p={mix(VA, VG, 0.5).map((v2, i) => v2 + (i ? -50 : -90)) as Pt} text="6√6" color={AMB} size={52} o={ease(f, wf(scene, 1, 'six root six'), 12)} />
          <Pl pts={[VC, VQ]} color={WALL} w={9} dash="14 10" p={hq} />
          <RightMark at={VQ} toward={VC} along={VA} o={E(2, 0.18, 8)} s={22} />
          <Lbl p={[580, 636]} text="h" color={WALL} size={54} o={E(2, 0.18) * (1 - h4)} />
          <Lbl p={[592, 628]} text="4√3" color={WALL} size={50} o={h4} />
          <Lbl p={[440, 682]} text="2√3" color={BR} size={48} o={ease(f, wf(scene, 4, 'two root three'), 12)} />
          <Lbl p={[VP[0] - 38, VP[1] - 24]} text="P" color={BR} size={48} o={E(4, 0.1)} />
          <Pl pts={[VM, VP]} color={BR} w={12} p={E(4, 0.1, 20)} />
          <RightMark at={VP} toward={VM} along={VA} o={E(4, 0.4, 8)} s={20} />
          <Dot p={VP} color={BR} r={11} o={E(4, 0.1)} />
        </g>
      </Stage>
      <Eq y={130} start={r6} out={o2} tex={'AC = 6\\sqrt2'} size={56} />
      <EqGrow y={220} out={o2} t0={wf(scene, 1, 'seventy two')} t1={wf(scene, 1, 'two hundred sixteen')} a={'AG^2 = 72 + 144'} b={'AG^2 = 72 + 144 = 216'} size={56} />
      <EqGrow y={310} out={o2} t0={wf(scene, 1, 'so')} t1={wf(scene, 1, 'six root six')} a={'AG = \\sqrt{36 \\cdot 6}'} b={'AG = \\sqrt{36 \\cdot 6} = 6\\sqrt6'} size={56} />
      <EqGrow y={120} t0={wf(scene, 2, 'six root two')} t1={wf(scene, 2, "that's")} a={'h = \\dfrac{6\\sqrt2 \\cdot 12}{6\\sqrt6}'} b={'h = \\dfrac{\\cancel{6}\\cancel{\\sqrt2} \\cdot 12}{\\cancel{6}\\cancel{\\sqrt2}\\sqrt3} = \\dfrac{12}{\\sqrt3}'} size={56} />
      <Eq y={305} start={wf(scene, 2, 'six root six')} tex={'\\sqrt6 = \\sqrt2 \\cdot \\sqrt3'} size={56} />
      <EqGrow y={415} t0={wf(scene, 3, 'multiply')} t1={wf(scene, 3, 'twelve root three')} a={'\\dfrac{12 \\cdot \\sqrt3}{\\sqrt3 \\cdot \\sqrt3}'} b={f < wf(scene, 3, 'four root three') ? '\\dfrac{12 \\cdot \\sqrt3}{\\sqrt3 \\cdot \\sqrt3} = \\dfrac{12\\sqrt3}{3}' : '\\dfrac{12 \\cdot \\sqrt3}{\\sqrt3 \\cdot \\sqrt3} = \\dfrac{12\\sqrt3}{3} = 4\\sqrt3'} size={56} />
      <EqGrow y={615} t0={wf(scene, 4, 'half')} t1={wf(scene, 4, 'two root three')} a={'\\dfrac12 \\cdot 4\\sqrt3'} b={'\\dfrac12 \\cdot 4\\sqrt3 = 2\\sqrt3'} size={56} />
      <Badge x={1480} y={625} start={lineEnd(scene, 4)} tex={'2\\sqrt3'} letter="" size={72} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const flat = E(1, 0.05, 24);
  return (
    <>
      <Stage>
        <g opacity={1 - flat}>
          <Box pj={CUBE} />
          <Poly pts={[A3, C3, G3, E3].map(CUBE)} fill={WALLF} stroke={WALL} w={6} o={E(0, 0.1)} />
          <Ln3 pj={CUBE} a={A3} b={G3} color={AMB} />
          <Ln3 pj={CUBE} a={B3} b={D3} color={BLUE} w={15} />
          <Dot p={CUBE(M3)} color={WALL} r={13} o={E(0, 0.5)} />
          <Rng p={CUBE(M3)} color={WALL} o={pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.9))} r={30} />
        </g>
        <g opacity={flat}>
          <Poly pts={[WA, WC, WG, WE]} fill={WALLF} stroke={WALL} w={5} />
          <Pl pts={[WA, WG]} color={AMB} w={10} />
          <Pl pts={[WM, WP]} color={BR} w={12} />
          <RightMark at={WP} toward={WM} along={WA} o={flat} s={22} />
          <Dot p={WM} color={WALL} r={13} />
          <Dot p={WP} color={BR} r={11} />
        </g>
      </Stage>
      <Text x={1000} y={200} w={860} size={54} weight={900} style={fadeUp(f, at(scene, 0, 0.2))}>a wall that holds one line</Text>
      <Text x={1000} y={300} w={860} size={54} weight={900} color={BLUE} style={fadeUp(f, at(scene, 0, 0.6))}>the other pokes through</Text>
      <Chip x={1000} y={470} color={WALL} start={at(scene, 1, 0.4)} size={52}>one point + one line</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-wall': SolWall,
  'sol1-why': SolWhy,
  'sol1-big': SolBig,
  'sol1-half': SolHalf,
  'sol2-look': SolLook,
  'sol2-third': SolThird,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-solve': VariantSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cube, thick AG and BD, the edge 6 and a "?" between the lines. No wall, no M, no bridge, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Shortest', <span style={{ color: C.red }}>Bridge?</span>]}>
    <svg viewBox="90 150 800 760" style={{ width: '100%', height: '100%' }}>
      <Box pj={CUBE} />
      <Ln3 pj={CUBE} a={A3} b={G3} color={AMB} w={20} />
      <Ln3 pj={CUBE} a={B3} b={D3} color={BLUE} w={20} />
      <Lbl p={[384, 850]} text="6" size={84} />
      <Lbl p={[505, 640]} text="?" color={WALL} size={170} />
    </svg>
  </ThumbFrame>
);
