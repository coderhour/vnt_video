import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-diagonals-that-never-meet';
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
const M0: Mat = { o: [150, 790], x: [39, 0], y: [15.2, -8.775], z: [0, -39] }; // the bank's slanted view
const M1: Mat = { o: [480, 480], x: [-24, 13.92], y: [24, 13.92], z: [0, -27.75] }; // looking along AG
/** t = 0: slanted view, t = 1: look along AG (a linear blend of the two projections); th = a small turn about the vertical axis. */
const mixProj =
  (t: number, th = 0): Proj =>
  (p) => {
    const dx = p[0] - 6;
    const dy = p[1] - 6;
    const x = 6 + dx * Math.cos(th) - dy * Math.sin(th);
    const y = 6 + dx * Math.sin(th) + dy * Math.cos(th);
    const k = (i: 0 | 1) => M0.o[i] + (M1.o[i] - M0.o[i]) * t;
    const c = (m: 'x' | 'y' | 'z', i: 0 | 1) => M0[m][i] + (M1[m][i] - M0[m][i]) * t;
    return [k(0) + c('x', 0) * x + c('y', 0) * y + c('z', 0) * p[2], k(1) + c('x', 1) * x + c('y', 1) * y + c('z', 1) * p[2]];
  };
const CUBE: Proj = mixProj(0);
const LOOK: Proj = mixProj(1);
const VARP: Proj = (p) => [150 + 80 * p[0] + 40 * p[1], 700 - 12 * p[1] - 80 * p[2]];

const A3: V3 = [0, 0, 0];
const B3: V3 = [12, 0, 0];
const C3: V3 = [12, 12, 0];
const D3: V3 = [0, 12, 0];
const E3: V3 = [0, 0, 12];
const F3: V3 = [12, 0, 12];
const G3: V3 = [12, 12, 12];
const H3: V3 = [0, 12, 12];
const M3: V3 = [6, 6, 0];
const P3: V3 = [4, 4, 4];
const N3: V3 = [6, 6, 6];
const vbox = (s: number, h: number) => ({ A: [0, 0, 0] as V3, B: [s, 0, 0] as V3, C: [s, s, 0] as V3, D: [0, s, 0] as V3, E: [0, 0, h] as V3, F: [s, 0, h] as V3, G: [s, s, h] as V3, H: [0, s, h] as V3, M: [s / 2, s / 2, 0] as V3 });

// ---------- true-size flat views ----------
const W = (u: number, v: number): Pt => [130 + 42 * u, 770 - 42 * v]; // the wall, 42 px per unit
const AGt = (t: number): Pt => W(12 * R2 * t, 12 * t);
const WA = W(0, 0);
const WC = W(12 * R2, 0);
const WG = W(12 * R2, 12);
const WE = W(0, 12);
const WM = W(6 * R2, 0);
const WP = AGt(1 / 3);
const WQ = AGt(2 / 3);
const WN = AGt(1 / 2);
const WV = (u: number, v: number): Pt => [130 + 84 * u, 770 - 84 * v]; // the variant wall, 84 px per unit
const VA = WV(0, 0);
const VC = WV(6 * R2, 0);
const VG = WV(6 * R2, 3);
const VE = WV(0, 3);
const VM = WV(3 * R2, 0);
const VAG = (t: number): Pt => WV(6 * R2 * t, 3 * t);
const VP = VAG(4 / 9);
const VQ = VAG(8 / 9);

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
        <Pl pts={[pj(l3(a, b, -0.3 * ext)), pj(a)]} color={color} w={4} dash="10 9" o={0.7} p={ext} />
        <Pl pts={[pj(b), pj(l3(a, b, 1 + 0.3 * ext))]} color={color} w={4} dash="10 9" o={0.7} p={ext} />
      </>
    )}
    <Pl pts={[pj(a), pj(l3(a, b, 1))]} color={color} w={w} p={p} o={o} />
  </>
);

// the box: slanted view hides AD, DC, DH; the look-along view dashes A's edges
const Box: React.FC<{ pj: Proj; s?: number; h?: number; look?: number; floor?: number; o?: number; hot?: number; hotColor?: string }> = ({ pj, s = 12, h = 12, look = 0, floor = 0, o = 1, hot = 0, hotColor = WALL }) => {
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
const OFF: Record<string, Pt> = { A: [-40, 14], B: [40, 16], C: [44, 4], D: [-38, -10], E: [-40, -6], G: [42, -8], M: [34, 38], P: [-40, -8], N: [44, 0], X: [-34, 28], Y: [42, -6] };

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
const CHOICES = ['2\\sqrt6', '6', '4\\sqrt3', '6\\sqrt2', '4\\sqrt6'];
const ChoiceRow: React.FC<{ y: number; x?: number; start?: number; hot?: number }> = ({ y, x = 880, start = 0, hot = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((t, i) => (
        <div key={i} style={{ background: hot === i ? C.green : C.card, color: hot === i ? '#fff' : C.ink, borderRadius: 18, padding: '8px 18px', fontSize: 42, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
          <span style={{ color: hot === i ? '#fff' : C.muted, fontSize: 30, marginRight: 8 }}>{'ABCDE'[i]}</span>
          <Tex tex={t} size={42} color={hot === i ? '#fff' : 'inherit'} />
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
      const pt = { A: A3, B: B3, C: C3, D: D3, E: E3, G: G3 }[ch as 'A'];
      return <VLbl key={ch} pj={pj} p={pt} text={ch} off={OFF[ch]} color={ch === 'G' || ch === 'A' ? AMB : ch === 'B' || ch === 'D' ? BLUE : C.ink} />;
    })}
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = CUBE(M3);
  const b = CUBE(N3);
  const l0 = ease(f, at(scene, 0, 0.35), 20);
  const l1 = ease(f, at(scene, 1, 0.3), 12);
  const mid = mix(a, b, 0.5);
  return (
    <>
      <Stage>
        <CubeFig letters="" />
        <Pl pts={[a, b]} color={RED} w={12} p={l0} />
        <Lbl p={[mid[0] - 38, mid[1]]} text="6" color={RED} size={64} o={l0} />
        <Cross p={[mid[0] - 38, mid[1]]} o={l1} s={34} />
        <Lbl p={[mid[0] + 62, mid[1] + 10]} text="?" color={WALL} size={90} o={l1} />
      </Stage>
      <Chip x={1000} y={300} color={RED} start={at(scene, 0, 0.4)} size={56}>tempting answer: 6</Chip>
      <Chip x={1000} y={460} color={WALL} start={at(scene, 1, 0.45)} size={56}>so what is the gap?</Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (s: string, sz = 50) => <Tex tex={s} size={sz} />;
  const edge = 1 + 0.2 * pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.85));
  const floor = ease(f, at(scene, 1, 0.15), 14);
  const cg = ease(f, at(scene, 1, 0.55), 14);
  const l2 = ease(f, at(scene, 2, 0.2), 14);
  const glow = pulse(f, at(scene, 2, 0.3), at(scene, 2, 0.8));
  return (
    <>
      <div style={{ ...QCARD, ...fadeUp(f, 4) }}>
        A cube has edge length <Mark on={at(scene, 0, 0.5)}>{T('12')}</Mark>. In the figure, {T('ABCD')} is the bottom face and {T('G')} is the top corner directly above {T('C')}. What is the <Mark on={at(scene, 2, 0.5)}>distance between line {T('AG')} and line {T('BD')}</Mark><span style={{ whiteSpace: 'nowrap' }}>?</span>
      </div>
      <ChoiceRow y={560} />
      <Eq y={700} start={at(scene, 2, 0.5)} tex={'\\text{distance} = \\ ?'} size={64} x={900} color={WALL} />
      <Stage>
        <Box pj={CUBE} floor={floor} />
        <Pl pts={[CUBE(C3), CUBE(G3)]} color={WALL} w={10} p={cg} />
        <Ln3 pj={CUBE} a={A3} b={G3} color={AMB} w={11} p={l2} />
        <Ln3 pj={CUBE} a={B3} b={D3} color={BLUE} w={11} p={ease(f, at(scene, 2, 0.45), 14)} />
        <Pl pts={[CUBE(A3), CUBE(G3)]} color={AMB} w={22} o={glow * 0.3} />
        <Pl pts={[CUBE(B3), CUBE(D3)]} color={BLUE} w={22} o={glow * 0.3} />
        <Lbl p={[384, 824]} text="12" color={C.ink} size={52 * edge} />
        {[...'ABCD'].map((ch, i) => (
          <VLbl key={ch} pj={CUBE} p={[A3, B3, C3, D3][i]} text={ch} off={OFF[ch]} o={floor} color={ch === 'B' || ch === 'D' ? BLUE : ch === 'A' ? AMB : C.ink} />
        ))}
        <VLbl pj={CUBE} p={G3} text="G" off={OFF.G} color={AMB} o={cg} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p1 = ease(f, at(scene, 0, 0.1), 24);
  const p2 = ease(f, at(scene, 0, 0.55), 24);
  const sw = ease(f, at(scene, 1, 0.05), 20) * (1 - ease(f, at(scene, 1, 0.9), 20));
  const th = 0.16 * Math.sin(Math.PI * 2 * ease(f, at(scene, 1, 0.05), at(scene, 1, 0.9) - at(scene, 1, 0.05)));
  void sw;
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
        <Lbl p={[mid[0], mid[1] + 8 + 8 * Math.sin(f / 6)]} text="?" color={WALL} size={110} o={q} />
      </Stage>
      <Chip x={1000} y={160} color={AMB} start={at(scene, 0, 0.1)} size={50}>AG: through the inside</Chip>
      <Chip x={1000} y={280} color={BLUE} start={at(scene, 0, 0.55)} size={50}>BD: flat on the floor</Chip>
      <Chip x={1000} y={440} color={C.muted} start={at(scene, 1, 0.1)} size={48}>never touch · not parallel</Chip>
      <Chip x={1000} y={600} color={WALL} start={at(scene, 2, 0.15)} size={52}>the shortest bridge?</Chip>
    </>
  );
};

const makePause = (fig: 'cube' | 'var', lines: React.ReactNode, qy: number): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        {fig === 'cube' ? (
          <CubeFig />
        ) : (
          <>
            <Box pj={VARP} s={6} h={3} />
            <Ln3 pj={VARP} a={vbox(6, 3).A} b={vbox(6, 3).G} color={AMB} />
            <Ln3 pj={VARP} a={vbox(6, 3).B} b={vbox(6, 3).D} color={BLUE} />
            {[...'ABCDG'].map((ch) => {
              const v = vbox(6, 3);
              return <VLbl key={ch} pj={VARP} p={v[ch as 'A']} text={ch} off={OFF[ch]} color={ch === 'G' || ch === 'A' ? AMB : ch === 'B' || ch === 'D' ? BLUE : C.ink} />;
            })}
          </>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: 880, top: 100, width: 980, fontSize: 48, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, 4) }}>{lines}</div>
      {fig === 'cube' && <ChoiceRow y={qy} start={10} />}
      <Countdown scene={scene} seconds={5} x={1380} y={fig === 'cube' ? 610 : 600} tick={TICK} />
    </>
  );
};
const Try1 = makePause('cube', <>Edge <Tex tex="12" size={52} />. What is the distance between line <Tex tex="AG" size={52} /> and line <Tex tex="BD" size={52} />?</>, 262);
const Try2 = makePause('var', <>A <Tex tex="6 \times 6" size={52} /> square bottom, height <Tex tex="3" size={52} />. How far apart are line <Tex tex="AG" size={52} /> and line <Tex tex="BD" size={52} />?</>, 262);

const SolWall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const rise = E(1, 0.35, 40);
  const wallPts = [CUBE(A3), CUBE(C3), CUBE(add3(C3, [0, 0, 12], rise)), CUBE(add3(A3, [0, 0, 12], rise))];
  const sq = (x: number, y: number): Pt => [1060 + 25 * x, 520 - 25 * y]; // inset: floor seen from above, 12 units = 300 px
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
        <VLbl pj={CUBE} p={M3} text="M" off={OFF.M} color={WALL} o={E(4, 0.4)} />
        {/* the floor from above */}
        <g opacity={E(2, 0.05)}>
          <Poly pts={[sq(0, 0), sq(12, 0), sq(12, 12), sq(0, 12)]} fill="rgba(12,194,129,0.12)" stroke={EDGE} w={5} />
          <Pl pts={[sq(0, 0), sq(12, 12)]} color={WALL} w={9} p={E(2, 0.1, 14)} />
          <Pl pts={[sq(12, 0), sq(0, 12)]} color={BLUE} w={9} p={E(2, 0.3, 14)} />
          <RightMark at={sq(6, 6)} toward={sq(12, 0)} along={sq(12, 12)} o={E(2, 0.55, 8)} s={26} />
          <Lbl p={sq(-0.9, -0.9)} text="A" color={AMB} size={48} />
          <Lbl p={sq(12.9, -0.9)} text="B" color={BLUE} size={48} />
          <Lbl p={sq(12.9, 12.9)} text="C" size={48} />
          <Lbl p={sq(-0.9, 12.9)} text="D" color={BLUE} size={48} />
        </g>
      </Stage>
      <Chip x={1000} y={130} color={WALL} start={at(scene, 0, 0.3)} size={52} out={at(scene, 2, 0)}>find one flat wall</Chip>
      <Eq y={230} x={1450} start={at(scene, 2, 0.5)} tex={'BD \\perp AC'} size={58} />
      <Eq y={400} x={1450} start={at(scene, 3, 0.2)} tex={'BD \\perp CG'} size={58} />
      <Chip x={1000} y={620} color={C.green} start={at(scene, 4, 0.1)} size={48}>2 directions in the wall ✓</Chip>
      <Chip x={1000} y={730} color={WALL} start={at(scene, 4, 0.5)} size={46}>BD goes through the wall at M</Chip>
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
          <Dot p={CUBE(X)} color={BLUE} r={13} o={E(0, 0.1)} />
          <VLbl pj={CUBE} p={X} text="X" off={OFF.X} color={BLUE} o={E(0, 0.1)} />
          <Dot p={CUBE(Y)} color={WALL} r={13} o={E(1, 0.1)} />
          <VLbl pj={CUBE} p={Y} text="Y" off={OFF.Y} color={WALL} o={E(1, 0.1)} />
          <Pl pts={[CUBE(M3), CUBE(Y)]} color={WALL} w={16} o={pulse(f, at(scene, 2, 0.1), at(scene, 2, 0.5)) * 0.4} />
        </g>
        <Dot p={gM} color={WALL} r={13} />
        <Lbl p={[gM[0] + 34 * (1 - morph), gM[1] + 38 + 6 * morph]} text="M" color={WALL} />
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
      <Chip x={1000} y={490} color={WALL} start={at(scene, 1, 0.35)} out={at(scene, 3, 0)} size={44}>BD ⟂ wall → right angle at M</Chip>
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
  return (
    <>
      <Stage>
        <WallFig tri={E(0, 0.1)} />
        <RightMark at={WC} toward={WA} along={WG} o={E(0, 0.5, 8)} s={30} />
        <Lbl p={[WA[0] - 34, WA[1] + 24]} text="A" color={AMB} />
        <Lbl p={[WC[0] + 40, WC[1] + 14]} text="C" />
        <Lbl p={[WG[0] + 40, WG[1] - 10]} text="G" color={AMB} />
        <Lbl p={mix(WA, WC, 0.5).map((v, i) => v + (i ? 40 : 0)) as Pt} text="12√2" color={WALL} size={50} o={E(1, 0.6)} />
        <Lbl p={[WC[0] + 70, (WC[1] + WG[1]) / 2]} text="12" color={WALL} size={50} o={E(2, 0.1)} />
        <Lbl p={[mix(WA, WG, 0.5)[0] - 70, mix(WA, WG, 0.5)[1] - 40]} text="12√3" color={AMB} size={50} o={E(2, 0.7)} />
        <Pl pts={[WC, WQ]} color={WALL} w={9} dash="14 10" p={hq} />
        <RightMark at={WQ} toward={WC} along={WA} o={E(3, 0.55, 8)} s={26} />
        <Lbl p={[WQ[0] + 72, WQ[1] + 78]} text="h" color={WALL} size={56} o={E(3, 0.4)} />
        <Pl pts={[WA, WC]} color={WALL} w={16} o={g1 * 0.5} />
        <Pl pts={[WC, WG]} color={WALL} w={16} o={g1 * 0.5} />
        <Pl pts={[WA, WG]} color={AMB} w={18} o={g2 * 0.5} />
        <Pl pts={[WC, WQ]} color={WALL} w={16} o={g2 * 0.5} />
        <Lbl p={[WQ[0] + 150, WQ[1] + 105]} text="4√6" color={C.green} size={52} o={E(6, 0.7)} />
      </Stage>
      <Eq y={100} out={at(scene, 4, 0)} start={at(scene, 1, 0.05)} tex={'AC^2 = 12^2 + 12^2'} size={50} />
      <Eq y={160} out={at(scene, 4, 0)} start={at(scene, 1, 0.3)} tex={'= 144 + 144 = 288'} size={50} x={1100} />
      <Eq y={225} out={at(scene, 4, 0)} start={at(scene, 1, 0.6)} tex={'AC = \\sqrt{144 \\cdot 2} = 12\\sqrt2'} size={52} />
      <Eq y={300} out={at(scene, 4, 0)} start={at(scene, 2, 0.1)} tex={'AG^2 = 288 + 144 = 432'} size={52} />
      <Eq y={365} out={at(scene, 4, 0)} start={at(scene, 2, 0.6)} tex={'AG = \\sqrt{144 \\cdot 3} = 12\\sqrt3'} size={52} />
      <Eq y={170} start={at(scene, 4, 0.1)} tex={'2 \\times \\text{area} = 12\\sqrt2 \\cdot 12 = 12\\sqrt3 \\cdot h'} size={50} />
      <Eq y={300} start={at(scene, 5, 0.1)} out={at(scene, 5, 0.62)} tex={'h = \\dfrac{12\\sqrt2 \\cdot 12}{12\\sqrt3} = \\dfrac{12\\sqrt2}{\\sqrt3}'} size={50} />
      <Eq y={300} start={at(scene, 5, 0.62)} tex={'h = \\dfrac{12\\sqrt2 \\cdot \\cancel{12}}{\\cancel{12}\\sqrt3} = \\dfrac{12\\sqrt2}{\\sqrt3}'} size={50} />
      <Eq y={500} start={at(scene, 6, 0.1)} tex={'\\dfrac{12\\sqrt2 \\cdot \\sqrt3}{\\sqrt3 \\cdot \\sqrt3} = \\dfrac{12\\sqrt6}{3} = 4\\sqrt6'} size={50} />
    </>
  );
};

const SolHalf: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const grow = E(2, 0.45, 40);
  const k = 1 + grow; // the small triangle A, M, P grows x2 from A
  const sc = (p: Pt): Pt => [WA[0] + (p[0] - WA[0]) * k, WA[1] + (p[1] - WA[1]) * k];
  return (
    <>
      <Stage>
        <WallFig tri={0.5} />
        <Pl pts={[WC, WQ]} color={WALL} w={7} dash="12 9" o={0.7} />
        <Lbl p={[WQ[0] + 150, WQ[1] + 105]} text="4√6" color={C.green} size={50} o={0.9} />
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
        <Lbl p={[WP[0] + 70, WP[1] + 70]} text="2√6" color={BR} size={50} o={E(3, 0.2)} />
      </Stage>
      <Chip x={1000} y={150} color={WALL} start={at(scene, 0, 0.3)} size={50}>M is halfway from A to C</Chip>
      <Chip x={1000} y={290} color={BR} start={at(scene, 1, 0.4)} size={50}>drop M to line AG</Chip>
      <Chip x={1000} y={430} color={C.violet} start={at(scene, 2, 0.5)} size={60}>half-size copy: × ½</Chip>
      <Eq y={560} start={at(scene, 3, 0.1)} tex={'\\dfrac12 \\cdot 4\\sqrt6 = 2\\sqrt6'} size={60} />
      <ChoiceRow y={730} x={960} start={at(scene, 3, 0.4)} hot={E(3, 1, 4) > 0.5 ? 0 : -1} />
      <Sequence from={at(scene, 3, 1)} durationInFrames={60} layout="none">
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
        <Dot p={pj(G3)} color={AMB} r={t > 0.9 ? 24 : 0} o={E(1, 0.1)} />
        <Lbl p={[900, 480]} text="G (A behind)" color={AMB} size={46} o={E(1, 0.3) * (1 - E(3, 0))} />
        <Lbl p={[LOOK(G3)[0] - 46, LOOK(G3)[1] - 44]} text="G" color={AMB} size={46} o={E(3, 0.05)} />
        {L && (
          <>
            {corner(pB, 'B', E(2, 0.1), -42, 6)}
            {corner(pD, 'D', E(2, 0.3), 42, 6)}
            {corner(pE, 'E', E(2, 0.5), 46, 8)}
            {mids.map((m, i) => (
              <Lbl key={i} p={[m[0] + [-24, 24, 26][i], m[1] + [26, 26, 0][i]]} text="12" color={AMB} size={48} o={E(2, 0.3 + i * 0.2)} />
            ))}
            <Pl pts={[pB, pD, pE]} color={RED} w={9} p={tri} fill="rgba(239,67,67,0.1)" />
            {[[pB, pD], [pD, pE], [pE, pB]].map(([a, b], i) => (
              <Tick key={i} a={a} b={b} o={tri > 0.9 ? 1 : 0} color={RED} />
            ))}
            <Lbl p={[(pB[0] + pD[0]) / 2, pB[1] + 52]} text="12√2" color={RED} size={46} o={E(3, 0.35)} />
            <Lbl p={[(pD[0] + pE[0]) / 2 + 80, (pD[1] + pE[1]) / 2 - 20]} text="12√2" color={RED} size={46} o={E(3, 0.5)} />
            <Lbl p={[(pB[0] + pE[0]) / 2 - 80, (pB[1] + pE[1]) / 2 - 20]} text="12√2" color={RED} size={46} o={E(3, 0.65)} />
            <Dot p={LOOK(P3)} color={BR} r={10} o={E(5, 0.5)} />
            <Lbl p={[LOOK(P3)[0] + 42, LOOK(P3)[1] + 44]} text="P" color={BR} o={E(5, 0.55)} />
          </>
        )}
      </Stage>
      <Eq y={130} x={1000} start={at(scene, 4, 0.15)} tex={'A \\to B,\\, D,\\, E:\\ 12'} size={54} color={AMB} />
      <Eq y={225} x={1000} start={at(scene, 4, 0.55)} tex={'G \\to B,\\, D,\\, E:\\ 12\\sqrt2'} size={54} color={AMB} />
      <Chip x={1000} y={340} color={WALL} start={at(scene, 5, 0.1)} size={44}>same distance from B, D, E</Chip>
      <Chip x={1000} y={420} color={WALL} start={at(scene, 5, 0.3)} size={44}>→ straight over the center</Chip>
      <g style={{ opacity: 0 }} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: E(5, 0.45) }}>
        <Poly pts={[[1180, 730], [1640, 730], [1410, 620]]} fill="rgba(239,67,67,0.12)" stroke={RED} w={6} />
        <Pl pts={[[1410, 790], [1410, 540]]} color={AMB} w={12} />
        <Pl pts={[[1410, 790], [1410, 540]]} color={AMB} w={12} />
        <path d="M 1410 706 L 1440 712 L 1440 686" fill="none" stroke={C.ink} strokeWidth={4} />
        <Dot p={[1410, 692]} color={BR} r={12} />
        <Lbl p={[1460, 700]} text="P" color={BR} size={46} />
        <Lbl p={[1410, 815]} text="A" color={AMB} size={46} />
        <Lbl p={[1410, 515]} text="G" color={AMB} size={46} />
        <Lbl p={[1155, 760]} text="B" color={BLUE} size={46} />
        <Lbl p={[1665, 760]} text="D" color={BLUE} size={46} />
        <Lbl p={[1445, 590]} text="E" size={46} />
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
        <Pl pts={[pE, pM]} color={C.muted} w={7} dash="12 9" o={E(1, 0.15) * (1 - E(3, 0.1))} />
        <Pl pts={[pE, pM]} color={C.muted} w={7} dash="12 9" o={E(4, 0.2) * 0.9} />
        <Pl pts={[pP, pM]} color={BR} w={12} p={E(0, 0.15, 20)} />
        <RightMark at={pM} toward={pP} along={pB} o={E(0, 0.6, 8)} s={24} />
        <Dot p={pP} color={BR} r={12} />
        <Dot p={pM} color={BR} r={12} />
        <Lbl p={[pP[0] + 42, pP[1] + 4]} text="P" color={BR} />
        <Lbl p={[pM[0] + 36, pM[1] + 40]} text="M" color={WALL} />
        <Lbl p={[pB[0] - 42, pB[1] + 8]} text="B" color={BLUE} />
        <Lbl p={[pD[0] + 42, pD[1] + 8]} text="D" color={BLUE} />
        <Lbl p={[pE[0] + 46, pE[1] + 8]} text="E" />
        <Lbl p={[(pM[0] + pD[0]) / 2, pM[1] + 46]} text="6√2" color={BLUE} size={48} o={E(1, 0.55)} />
        <Lbl p={[pM[0] - 60, (pE[1] + pM[1]) / 2]} text="6√6" color={RED} size={50} o={E(2, 0.7) * (1 - E(3, 0.2))} />
        {[cen(pP, pB, pD), cen(pP, pD, pE), cen(pP, pE, pB)].map((c, i) => (
          <Lbl key={i} p={c} text="1/3" size={48} o={E(3, 0.35 + i * 0.15) * (i === 0 ? 1 : 1 - only)} />
        ))}
        {/* the height of the small triangle, next to the full height */}
        <g opacity={only}>
          <Pl pts={[[pM[0] + 120, pM[1]], [pM[0] + 120, pE[1]]]} color={C.muted} w={7} />
          <Pl pts={[[pM[0] + 120, pM[1]], [pM[0] + 120, pP[1]]]} color={BR} w={13} />
          <Lbl p={[pM[0] + 175, (pM[1] + pP[1]) / 2]} text="1/3" color={BR} size={48} />
        </g>
      </Stage>
      <FadeDiv out={at(scene, 6, 0)}>
        <Chip x={1000} y={120} color={BR} start={at(scene, 0, 0.5)} out={at(scene, 1, 0)} size={42}>at a right angle to both lines</Chip>
        <Eq y={190} out={at(scene, 3, 0)} start={at(scene, 1, 0.3)} tex={'\\dfrac{12\\sqrt2}{2} = 6\\sqrt2'} size={52} />
        <Eq y={370} out={at(scene, 3, 0)} start={at(scene, 2, 0.1)} tex={'(12\\sqrt2)^2 - (6\\sqrt2)^2 = 288 - 72 = 216'} size={46} x={960} />
        <Eq y={440} start={at(scene, 2, 0.6)} tex={'\\sqrt{36 \\cdot 6} = 6\\sqrt6'} size={52} />
        <Chip x={1000} y={560} color={BR} start={at(scene, 3, 0.5)} size={46}>3 equal triangles</Chip>
        <Chip x={1000} y={655} color={BR} start={at(scene, 4, 0.4)} size={46}>same base, ⅓ the height</Chip>
        <Eq y={750} start={at(scene, 5, 0.1)} tex={'\\dfrac13 \\cdot 6\\sqrt6 = 2\\sqrt6'} size={56} />
        <Badge x={1520} y={755} start={at(scene, 5, 1)} tex={'2\\sqrt6'} letter="A" size={56} />
      </FadeDiv>
      <div style={{ position: 'absolute', left: 960, top: 150, width: 880, display: 'flex', flexDirection: 'column', gap: 40 }}>
        {[
          ['cube', 'look along the diagonal'],
          ['box with a square bottom', 'use the wall'],
        ].map(([a, b], i) => (
          <div key={i} style={{ ...fadeUp(f, at(scene, 6, 0.2 + i * 0.3)), background: C.card, borderRadius: 28, padding: '26px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 900 }}>
            <div style={{ color: C.muted, fontSize: 40, fontWeight: 800 }}>{a}</div>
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
        <div style={{ fontSize: 36, fontWeight: 700, color: C.muted, opacity: 1 - s2 }}>{note}</div>
        {tex2 && <div style={{ position: 'absolute', left: 0, top: 62, opacity: s2 }}><Tex tex={tex2} size={44} /></div>}
      </div>
      {extra}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const lines = [
    // [from, to]
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
  ];
  void lines;
  const on = (i: number, a: number, b: number) => (f >= at(scene, i, a) ? 1 : 0) * (1 - (f >= at(scene, i, b) ? 1 : 0));
  void on;
  return (
    <>
      <Stage>
        <WallFig tri={0.4} />
        <Pl pts={[WM, WN]} color={RED} w={12} p={E(0, 0.3, 16)} o={1 - E(1, 0.9) * 0.5} />
        <Poly pts={[WM, WP, WN]} fill="rgba(239,67,67,0.16)" o={E(1, 0.1)} />
        <RightMark at={WP} toward={WM} along={WN} o={E(1, 0.55, 8)} s={22} />
        <Pl pts={[WM, WP]} color={BR} w={11} o={E(1, 0.3)} />
        <Pl pts={[WA, WP]} color={RED} w={13} p={E(2, 0.3, 16)} o={E(2, 0.05) * (1 - E(3, 0.1))} />
        <Pl pts={[WA, WM]} color={RED} w={13} p={E(3, 0.3, 16)} o={E(3, 0.05) * (1 - E(4, 0.1))} />
        <Pl pts={[WC, WQ]} color={RED} w={13} dash="14 10" o={E(4, 0.2)} />
        <Dot p={WM} color={WALL} r={13} />
        <Dot p={WP} color={BR} r={12} />
        <Dot p={WN} color={RED} r={12} o={E(0, 0.3)} />
        <Lbl p={[WA[0] - 34, WA[1] + 24]} text="A" color={AMB} />
        <Lbl p={[WC[0] + 40, WC[1] + 14]} text="C" />
        <Lbl p={[WG[0] + 40, WG[1] - 10]} text="G" color={AMB} />
        <Lbl p={[WM[0], WM[1] + 44]} text="M" color={WALL} />
        <Lbl p={[WP[0] - 40, WP[1] - 24]} text="P" color={BR} />
        <Lbl p={[WN[0] + 170, WN[1] + 24]} text="cube's center" color={RED} size={44} o={E(0, 0.5) * (1 - E(2, 0.05))} />
        <Lbl p={[WN[0] - 40, WN[1] - 34]} text="N" color={RED} o={E(0, 0.4) * (1 - E(2, 0.05))} />
        <Lbl p={[WM[0] + 44, WM[1] - 120]} text="6" color={RED} size={60} o={E(0, 0.5) * (1 - E(1, 0.9))} />
        <Lbl p={[WP[0] - 15, WP[1] + 95]} text="2√6" color={BR} size={46} o={E(1, 0.5)} />
        <Lbl p={mix(WA, WP, 0.5).map((v, i) => v + (i ? -40 : -20)) as Pt} text="4√3" color={RED} size={46} o={E(2, 0.4) * (1 - E(3, 0.1))} />
        <Lbl p={[(WA[0] + WM[0]) / 2, WA[1] + 46]} text="6√2" color={RED} size={46} o={E(3, 0.4) * (1 - E(4, 0.1))} />
        <Lbl p={[WQ[0] + 150, WQ[1] + 105]} text="4√6" color={RED} size={46} o={E(4, 0.35)} />
      </Stage>
      <TrapCard y={112} start={at(scene, 0, 0.05)} out={at(scene, 2, 0)} letter="B" tex={'MN = 6'} note="straight up to the cube's center" tex2={'(2\\sqrt6)^2 = 24 < 36 = 6^2'} start2={at(scene, 1, 0.55)} />
      <TrapCard y={290} start={at(scene, 2, 0.05)} out={at(scene, 3, 0)} letter="C" tex={'4\\sqrt3 = 12\\sqrt3 \\div 3'} note="only along AG, from A to P" tex2={'48 + 24 = 72 = (6\\sqrt2)^2'} start2={at(scene, 2, 0.6)} />
      <TrapCard y={468} start={at(scene, 3, 0.05)} out={at(scene, 4, 0)} letter="D" tex={'6\\sqrt2'} note="⟂ BD ✓, ⟂ AG ✗" />
      <TrapCard
        y={646}
        start={at(scene, 4, 0.05)}
        letter="E"
        tex={'4\\sqrt6'}
        note="that is h, the height from C"
        extra={
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 16, opacity: E(4, 0.65), fontSize: 48, fontWeight: 900 }}>
            <span>÷ 2</span>
            <span style={{ background: C.green, color: '#fff', borderRadius: 999, padding: '4px 26px' }}>A</span>
          </div>
        }
      />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const v = vbox(6, 3);
  const tg = 1 + 0.35 * pulse(f, at(scene, 0, 0.1), at(scene, 0, 0.5));
  return (
    <>
      <Stage>
        <Box pj={VARP} s={6} h={3} />
        <Lbl p={[390, 745]} text="6" size={56 * tg} />
        <Lbl p={[VARP([6, 3, 0])[0] + 58, VARP([6, 3, 0])[1] + 34]} text="6" size={56 * tg} />
        <Lbl p={[VARP(v.E)[0] - 48, (VARP(v.E)[1] + VARP(v.A)[1]) / 2]} text="3" size={56 * tg} />
        <Ln3 pj={VARP} a={v.A} b={v.G} color={AMB} p={E(1, 0.2, 20)} />
        <Ln3 pj={VARP} a={v.B} b={v.D} color={BLUE} p={E(1, 0.5, 20)} />
        {[...'ABCDG'].map((ch, i) => (
          <VLbl key={ch} pj={VARP} p={v[ch as 'A']} text={ch} off={ch === 'A' ? [-36, 18] : ch === 'B' ? [-2, 46] : OFF[ch]} o={E(1, 0.1 + i * 0.1)} color={ch === 'G' || ch === 'A' ? AMB : ch === 'B' || ch === 'D' ? BLUE : C.ink} />
        ))}
      </Stage>
      <Text x={1000} y={160} w={860} size={52} weight={800} style={fadeUp(f, at(scene, 0, 0.15))}>
        A box with a <Tex tex="6 \times 6" size={56} /> square bottom
      </Text>
      <Text x={1000} y={260} w={860} size={52} weight={800} style={fadeUp(f, at(scene, 0, 0.55))}>
        and height <Tex tex="3" size={56} />
      </Text>
      <Chip x={1000} y={420} color={WALL} start={at(scene, 1, 0.4)} size={52}>distance from AG to BD?</Chip>
    </>
  );
};

const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const E = (i: number, t = 0.1, d = 14) => ease(f, at(scene, i, t), d);
  const v = vbox(6, 3);
  const flat = E(0, 0.55, 30);
  const boxO = 1 - flat;
  const hq = E(3, 0.2, 24);
  return (
    <>
      <Stage>
        <g opacity={boxO}>
          <Box pj={VARP} s={6} h={3} />
          <Poly pts={[v.A, v.C, v.G, v.E].map(VARP)} fill={WALLF} stroke={WALL} w={6} o={E(0, 0.1)} />
          <Ln3 pj={VARP} a={v.B} b={v.D} color={BLUE} />
          <Ln3 pj={VARP} a={v.A} b={v.G} color={AMB} />
          <Dot p={VARP(v.M)} color={WALL} r={13} o={E(0, 0.25)} />
          <Lbl p={[VARP(v.M)[0] + 30, VARP(v.M)[1] + 38]} text="M" color={WALL} o={E(0, 0.25)} />
        </g>
        <g opacity={flat}>
          <Poly pts={[VA, VC, VG, VE]} fill={WALLF} stroke={WALL} w={6} />
          <Pl pts={[VA, VC]} color={EDGE} w={5} />
          <Pl pts={[VA, VG]} color={AMB} w={10} />
          <Dot p={VM} color={WALL} r={13} />
          <Lbl p={[VM[0], VM[1] + 44]} text="M" color={WALL} />
          <Lbl p={[VA[0] - 34, VA[1] + 24]} text="A" color={AMB} />
          <Lbl p={[VC[0] + 40, VC[1] + 14]} text="C" />
          <Lbl p={[VG[0] + 40, VG[1] - 10]} text="G" color={AMB} />
          <Lbl p={[VC[0] + 56, (VC[1] + VG[1]) / 2]} text="3" size={50} />
          <Lbl p={[(VA[0] + VC[0]) / 2 - 130, VA[1] + 46]} text="6√2" color={WALL} size={48} o={E(1, 0.6)} />
          <Lbl p={mix(VA, VG, 0.5).map((v2, i) => v2 + (i ? -50 : -10)) as Pt} text="9" color={AMB} size={52} o={E(2, 0.7)} />
          <Pl pts={[VC, VQ]} color={WALL} w={9} dash="14 10" p={hq} />
          <RightMark at={VQ} toward={VC} along={VA} o={E(3, 0.6, 8)} s={22} />
          <Pl pts={[VM, VP]} color={BR} w={12} p={E(4, 0.1, 20)} />
          <RightMark at={VP} toward={VM} along={VA} o={E(4, 0.4, 8)} s={20} />
          <Dot p={VP} color={BR} r={11} o={E(4, 0.1)} />
        </g>
      </Stage>
      <Eq y={100} start={at(scene, 1, 0.1)} tex={'AC^2 = 36 + 36 = 72'} size={52} />
      <Eq y={176} start={at(scene, 1, 0.6)} tex={'AC = 6\\sqrt2'} size={52} />
      <Eq y={270} start={at(scene, 2, 0.1)} tex={'AG^2 = 72 + 9 = 81'} size={52} />
      <Eq y={346} start={at(scene, 2, 0.6)} tex={'AG = 9'} size={52} />
      <Eq y={440} start={at(scene, 3, 0.1)} tex={'h = \\dfrac{6\\sqrt2 \\cdot 3}{9} = 2\\sqrt2'} size={52} />
      <Eq y={610} start={at(scene, 4, 0.1)} out={at(scene, 4, 0.85)} tex={'\\dfrac12 \\cdot 2\\sqrt2'} size={56} />
      <Eq y={610} start={at(scene, 4, 0.85)} tex={'\\dfrac12 \\cdot 2\\sqrt2 = \\sqrt2'} size={56} />
      <Badge x={1450} y={640} start={at(scene, 4, 1)} tex={'\\sqrt2'} letter="" size={72} />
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
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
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

// YouTube thumbnail (`<slug>-thumb`): the cube, thick AG and BD, the edge 12 and a "?" between the lines. No wall, no M, no bridge, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Mind the', <span style={{ color: C.red }}>Gap!</span>]}>
    <svg viewBox="90 150 800 760" style={{ width: '100%', height: '100%' }}>
      <Box pj={CUBE} />
      <Ln3 pj={CUBE} a={A3} b={G3} color={AMB} w={20} />
      <Ln3 pj={CUBE} a={B3} b={D3} color={BLUE} w={20} />
      <Lbl p={[384, 850]} text="12" size={84} />
      <Lbl p={[505, 640]} text="?" color={WALL} size={170} />
    </svg>
  </ThumbFrame>
);
