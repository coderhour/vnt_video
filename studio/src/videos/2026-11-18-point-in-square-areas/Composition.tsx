import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Confetti } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-point-in-square-areas';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ORG = '#f59e0b'; // PAB
const VIO = C.violet; // PBC
const BLU = '#3b82f6'; // PDA
const TEAL = '#14b8a6'; // PCD
const GRN = C.primary; // PBD, the target
const OK = C.green; // the answer
const RED = C.red; // traps
const GREY = '#9ca3af';
const INK = C.ink;

const COL: Record<string, string> = { PAB: ORG, PBC: VIO, PDA: BLU, PCD: TEAL, PBD: GRN, ABD: GREY, BCD: GREY };

// ---------- geometry ----------
type G = (x: number, y: number) => Pt;
type Fx = { g: G; s: number; P: [number, number]; pOff: Pt };
const mkG = (ox: number, oy: number, u: number): G => (x, y) => [ox + u * x, oy - u * y];
const MAIN: Fx = { g: mkG(200, 800, 52), s: 12, P: [5, 3], pOff: [-40, -29] };
const VAR: Fx = { g: mkG(220, 800, 60), s: 10, P: [1, 2], pOff: [70, -30] };
const mini = (ox: number, oy: number, u: number): Fx => ({ g: mkG(ox, oy, u), s: 12, P: [5, 3], pOff: [0, 0] });

const pt = (F: Fx, n: string): [number, number] => {
  const { s, P } = F;
  return ({ A: [0, 0], B: [s, 0], C: [s, s], D: [0, s], P } as Record<string, [number, number]>)[n];
};
const tp = (F: Fx, name: string): Pt[] => name.split('').map((n) => F.g(...pt(F, n)));
const cen = (F: Fx, name: string): Pt => {
  const q = tp(F, name);
  return [(q[0][0] + q[1][0] + q[2][0]) / 3, (q[0][1] + q[1][1] + q[2][1]) / 3];
};
const add = (p: Pt, d: Pt): Pt => [p[0] + d[0], p[1] + d[1]];
const poly = (q: Pt[]) => q.map((p) => p.join(',')).join(' ');
const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const v = (f: number, from: number, to?: number, d = 10) => ease(f, from, d) * (to === undefined ? 1 : fadeTo(f, to, 0, 10));

// ---------- small SVG helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = INK, size = 52, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0.01 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

/** Filled triangle by letters, e.g. "PAB". */
const Tri: React.FC<{ F: Fx; name: string; color?: string; o?: number; op?: number; outline?: boolean; w?: number }> = ({ F, name, color, o = 1, op = 0.35, outline = false, w = 8 }) =>
  o <= 0.01 ? null : (
    <polygon points={poly(tp(F, name))} fill={outline ? 'none' : color ?? COL[name]} fillOpacity={op} stroke={outline ? color ?? COL[name] : 'none'} strokeWidth={w} strokeLinejoin="round" opacity={o} />
  );

const Seg: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color = INK, w = 5, o = 1, dash, p = 1 }) => {
  if (o <= 0.01 || p <= 0) return null;
  const e = mix(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

/** Small right-angle mark at `foot`, between unit directions d1 and d2. */
const RA: React.FC<{ foot: Pt; d1: Pt; d2: Pt; o?: number; k?: number }> = ({ foot, d1, d2, o = 1, k = 20 }) =>
  o <= 0.01 ? null : (
    <polyline points={`${foot[0] + d1[0] * k},${foot[1] + d1[1] * k} ${foot[0] + (d1[0] + d2[0]) * k},${foot[1] + (d1[1] + d2[1]) * k} ${foot[0] + d2[0] * k},${foot[1] + d2[1] * k}`} fill="none" stroke={INK} strokeWidth={4} opacity={o} />
  );

const XS: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 30 }) =>
  o <= 0.01 ? null : (
    <g opacity={o} stroke={RED} strokeWidth={s * 0.36} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CK: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 30 }) =>
  o <= 0.01 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={OK} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** The square, the diagonal BD, P with its four segments, and the labels. */
const Fig: React.FC<{ F: Fx; diag?: number; segs?: number; vl?: number; plab?: number; ring?: number; glow?: number; sq?: number; vsize?: number }> = ({ F, diag = 1, segs = 1, vl = 1, plab = 1, ring = 0, glow = 0, sq = 1, vsize = 52 }) => {
  const A = F.g(0, 0), B = F.g(F.s, 0), Cc = F.g(F.s, F.s), D = F.g(0, F.s);
  const P = F.g(...F.P);
  return (
    <g>
      <polygon points={poly([A, B, Cc, D])} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" opacity={sq} />
      {glow > 0.01 && <Seg a={B} b={D} color={GRN} w={22} o={glow * 0.5} />}
      <Seg a={B} b={D} w={5} p={diag} o={0.9} />
      {(['A', 'B', 'C', 'D'] as const).map((n) => <Seg key={n} a={P} b={{ A, B, C: Cc, D }[n]} w={4} o={0.65 * segs} />)}
      <Lbl p={add(A, [-40, 24])} text="A" o={vl} size={vsize} />
      <Lbl p={add(B, [46, 14])} text="B" o={vl} size={vsize} />
      <Lbl p={add(Cc, [46, -24])} text="C" o={vl} size={vsize} />
      <Lbl p={add(D, [-40, -26])} text="D" o={vl} size={vsize} />
      {ring > 0.01 && <circle cx={P[0]} cy={P[1]} r={14 + 26 * ring} fill="none" stroke={GRN} strokeWidth={8} opacity={1 - ring * 0.6} />}
      <circle cx={P[0]} cy={P[1]} r={11} fill={INK} opacity={segs > 0.01 || plab > 0.01 ? 1 : 0} />
      <Lbl p={add(P, F.pOff)} text="P" o={plab} size={vsize} />
    </g>
  );
};

/** Side tag ("12") outside the square. side: AB bottom, BC right, CD top, DA left. */
const SideTag: React.FC<{ F: Fx; side: 'AB' | 'BC' | 'CD' | 'DA'; text: string; o?: number; color?: string }> = ({ F, side, text, o = 1, color = INK }) => {
  const h = F.s / 2;
  const d: Record<string, [Pt, Pt]> = { AB: [F.g(h, 0), [0, 25]], BC: [F.g(F.s, h), [54, 0]], CD: [F.g(h, F.s), [0, -36]], DA: [F.g(0, h), [-52, 0]] };
  return <Lbl p={add(d[side][0], d[side][1])} text={text} o={o} color={color} size={50} />;
};

// ---------- HTML helpers ----------
const Row: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number; strike?: number; sdy?: number }> = ({ x, y, tex, start, size = 56, color, end, strike, sdy = 0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const sp = strike === undefined ? 0 : ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: p * (end !== undefined ? fadeTo(f, end, 0, 10) : 1), transform: `translateY(${(1 - p) * 16}px)` }}>
      <div style={{ position: 'relative', display: 'inline-block' }}>
        <Tex tex={tex} size={size} color={color} />
        {sp > 0 && <div style={{ position: 'absolute', left: -10, top: '50%', height: 9, marginTop: -4 + sdy, borderRadius: 5, background: RED, width: `calc(${sp * 100}% + 20px)` }} />}
      </div>
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; end?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = INK, bg = C.card, size = 48, end, solid = false, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: solid ? color : bg, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
};

const Dot: React.FC<{ c: string; d?: number }> = ({ c, d = 30 }) => <span style={{ display: 'inline-block', width: d, height: d, borderRadius: '50%', background: c }} />;

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: [number, number, number] }> = ({ x, y, w, size = 46, start = 0, m = [-999, -999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Point P is inside square ABCD of side 12. Triangle <ColMark on={m[0]} bg="rgba(245,158,11,0.3)">PAB has area 18</ColMark> and triangle <ColMark on={m[1]} bg="rgba(123,97,255,0.22)">PBC has area 42</ColMark>. What is the <ColMark on={m[2]} bg={C.primarySoft}>area of triangle PBD</ColMark>?
    </div>
  );
};

const CHOICES = ['12', '18', '24', '30', '36'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; pulse?: (i: number) => number; size?: number }> = ({ x, y, start, pulse, size = 52 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 10) }}>
      {CHOICES.map((c, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        return (
          <div key={c} style={{ background: C.card, borderRadius: 18, padding: '6px 20px', display: 'flex', alignItems: 'center', boxShadow: on > 0.05 ? `0 0 0 ${6 * on}px ${GRN}` : '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: C.muted, fontSize: 34, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const PX = 940; // right panel x

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (t: number) => at(scene, 0, t);
  return (
    <>
      <Stage>
        <Tri F={MAIN} name="ABD" op={0.2} o={v(f, s(0.3))} />
        <Tri F={MAIN} name="PAB" o={v(f, s(0.12))} />
        <Tri F={MAIN} name="PBC" o={v(f, s(0.2))} />
        <Fig F={MAIN} />
        <Lbl p={cen(MAIN, 'PAB')} text="18" color={ORG} o={v(f, s(0.12))} />
        <Lbl p={cen(MAIN, 'PBC')} text="42" color={VIO} o={v(f, s(0.2))} />
      </Stage>
      <Chip x={PX} y={210} start={s(0.3)} color={C.muted} size={52}>
        half the square = 72
      </Chip>
      <Row x={PX} y={360} tex="72 - 18 - 42 = \mathbf{12}\,?" start={s(0.5)} size={72} strike={s(0.78)} />
      <Stage>
        <XS x={1770} y={395} o={ease(f, s(0.78), 8)} s={44} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Tri F={MAIN} name="PAB" o={v(f, s(1, 0.1))} />
        <Tri F={MAIN} name="PBC" o={v(f, s(1, 0.55))} />
        <Tri F={MAIN} name="PBD" color={GRN} outline o={v(f, s(2, 0.2))} />
        <Fig F={MAIN} />
        <SideTag F={MAIN} side="DA" text="12" o={v(f, s(0, 0.7))} />
        <Lbl p={cen(MAIN, 'PAB')} text="18" color={ORG} o={v(f, s(1, 0.1))} />
        <Lbl p={cen(MAIN, 'PBC')} text="42" color={VIO} o={v(f, s(1, 0.55))} />
        <Lbl p={cen(MAIN, 'PBD')} text="?" color={GRN} o={v(f, s(2, 0.2))} />
      </Stage>
      <QCard x={PX} y={140} w={920} start={2} m={[s(1, 0.05), s(1, 0.5), s(2, 0.12)]} />
      <ChoiceRow x={PX} y={560} start={6} pulse={(i) => [s(3, 0.4), s(3, 0.52), s(3, 0.62), s(3, 0.72), s(3, 0.85)][i]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const pulse = 0.5 + 0.5 * Math.sin((f - s(0, 0.5)) / 7);
  const flashes: ['AB' | 'BC' | 'CD' | 'DA', number][] = [['AB', 0.1], ['BC', 0.3], ['CD', 0.5], ['DA', 0.7]];
  const sq = (n: string) => ({ AB: [0, 0, 12, 0], BC: [12, 0, 12, 12], CD: [12, 12, 0, 12], DA: [0, 12, 0, 0] } as Record<string, number[]>)[n];
  return (
    <>
      <Stage>
        <Tri F={MAIN} name="PAB" o={0.7} />
        <Tri F={MAIN} name="PBC" o={0.7} />
        <Tri F={MAIN} name="PBD" color={GRN} op={0.2 + 0.2 * pulse * ease(f, s(0, 0.5), 8)} o={v(f, s(0, 0.4))} />
        <Fig F={MAIN} glow={v(f, s(0, 0.7))} />
        {flashes.map(([n, t]) => {
          const q = sq(n);
          const a = MAIN.g(q[0], q[1]);
          const b = MAIN.g(q[2], q[3]);
          const on = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s(1, t)) / 24)));
          return <Seg key={n} a={a} b={b} color={GRN} w={7 + 12 * on} o={on * 0.9} />;
        })}
        <Lbl p={cen(MAIN, 'PAB')} text="18" color={ORG} />
        <Lbl p={cen(MAIN, 'PBC')} text="42" color={VIO} />
        <Lbl p={cen(MAIN, 'PBD')} text="?" color={GRN} />
        {flashes.map(([n, t]) => <SideTag key={n} F={MAIN} side={n} text="12" o={v(f, s(1, t))} />)}
      </Stage>
      <Chip x={PX} y={200} start={s(0, 0.18)} color={ORG} size={52}><Dot c={ORG} /> PAB = 18</Chip>
      <Chip x={PX} y={310} start={s(0, 0.3)} color={VIO} size={52}><Dot c={VIO} /> PBC = 42</Chip>
      <Chip x={PX} y={420} start={s(0, 0.45)} color={GRN} size={52}><Dot c={GRN} /> find PBD = ?</Chip>
    </>
  );
};

const PauseWrap: React.FC<{ scene: Scene; x: number; y: number; k: number }> = ({ scene, x, y, k }) => (
  <div style={{ position: 'absolute', inset: 0, transform: `scale(${k})`, transformOrigin: `${x}px ${y - 260}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig F={MAIN} />
      <Lbl p={cen(MAIN, 'PBD')} text="?" color={GRN} />
    </Stage>
    <QCard x={PX} y={120} w={900} size={40} start={0} m={[-999, -999, -999]} />
    <ChoiceRow x={PX} y={400} start={0} size={46} />
    <PauseWrap scene={scene} x={1400} y={755} k={0.6} />
  </>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = MAIN.g;
  const P = g(5, 3);
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s(0, 0.55)) / 36)));
  const L3 = s(2, 0), L4 = s(3, 0), L5 = s(4, 0);
  const hLab = f < s(2, 0.55) ? 'h' : '3';
  return (
    <>
      <Stage>
        <Tri F={MAIN} name="PAB" o={v(f, s(1, 0.1))} />
        <Tri F={MAIN} name="PBC" o={v(f, s(3, 0.1))} />
        <Tri F={MAIN} name="PDA" o={v(f, s(5, 0.1))} />
        <Fig F={MAIN} ring={pulse} />
        <Lbl p={[570, 748]} text="18" color={ORG} o={v(f, s(1, 0.1))} />
        <Lbl p={cen(MAIN, 'PBC')} text="42" color={VIO} o={v(f, s(3, 0.1))} />
        <Lbl p={cen(MAIN, 'PDA')} text="30" color={BLU} o={v(f, s(5, 0.6))} />
        {/* height of PAB: P straight down to AB */}
        <Seg a={P} b={g(5, 0)} color={INK} w={5} dash="12 10" p={ease(f, s(1, 0.45), 14)} />
        <RA foot={g(5, 0)} d1={[-1, 0]} d2={[0, -1]} o={v(f, s(1, 0.7))} />
        <Lbl p={add(g(5, 1.5), [-34, 0])} text={hLab} color={INK} o={v(f, s(1, 0.6))} />
        <SideTag F={MAIN} side="AB" text="12" o={v(f, s(1, 0.2))} />
        {/* height of PBC: P right to BC */}
        <Seg a={P} b={g(12, 3)} color={INK} w={5} dash="12 10" p={ease(f, s(3, 0.35), 14)} />
        <RA foot={g(12, 3)} d1={[-1, 0]} d2={[0, 1]} o={v(f, s(3, 0.6))} />
        <Lbl p={[730, 606]} text="7" color={INK} o={v(f, s(3, 0.55))} />
        <SideTag F={MAIN} side="BC" text="12" o={v(f, s(3, 0.2))} />
        {/* the 5 bracket from AD to P */}
        <Seg a={g(0, 3)} b={P} color={INK} w={6} dash="12 10" p={ease(f, s(4, 0.5), 14)} />
        <RA foot={g(0, 3)} d1={[1, 0]} d2={[0, -1]} o={v(f, s(4, 0.7))} />
        <Lbl p={[310, 608]} text="5" color={INK} o={v(f, s(4, 0.7))} />
        <SideTag F={MAIN} side="DA" text="12" o={v(f, s(5, 0.15))} />
      </Stage>
      <Chip x={PX} y={140} start={s(0, 0.2)} color={VIO} size={48}>use heights</Chip>
      {/* line 3: PAB */}
      <Row x={PX} y={250} tex="\dfrac{1}{2} \times 12 \times h = 18" start={L3 + 4} end={L4} />
      <Row x={PX} y={390} tex="6h = 18" start={s(2, 0.35)} end={L4} />
      <Row x={PX} y={480} tex="h = 3" start={s(2, 0.55)} end={L4} />
      {/* line 4: PBC */}
      <Row x={PX} y={250} tex="6h = 42" start={s(3, 0.4)} end={L5} />
      <Row x={PX} y={360} tex="h = 7" start={s(3, 0.65)} end={L5} />
      {/* line 5: the 5 */}
      <Row x={PX} y={250} tex="12 - 7 = 5" start={s(4, 0.45)} />
      <Chip x={PX} y={560} start={s(4, 0.8)} color={C.muted} size={46}>P: 5 across, 3 up</Chip>
      {/* line 6: PDA */}
      <Row x={PX} y={370} tex="\dfrac{1}{2} \times 12 \times 5 = 6 \times 5 = 30" start={s(5, 0.3)} size={52} />
    </>
  );
};

const Sol1Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = MAIN.g;
  const half = v(f, s(3, 0.5)); // glow ABD at L4
  const split = v(f, s(4, 0.3));
  const win = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s(3, 0.55)) / 40)));
  const done = ease(f, s(5, 0.55), 10);
  const m1 = g(6, 6), m2 = g(2, 10);
  return (
    <>
      <Stage>
        {/* L1: whole square; L2: halves; L4: ABD glows; L5: ABD split in three */}
        <polygon points={poly([g(0, 0), g(12, 0), g(12, 12), g(0, 12)])} fill={GREY} fillOpacity={0.18 * v(f, s(0, 0.3)) * fadeTo(f, s(3, 0.4), 0.0)} />
        <Tri F={MAIN} name="ABD" color={GREY} op={0.2 + 0.1 * win} o={v(f, s(1, 0.3)) * (1 - split * 0)} />
        <Tri F={MAIN} name="BCD" color={GREY} op={0.2} o={v(f, s(1, 0.3)) * fadeTo(f, s(3, 0.4), 0.5)} />
        <Tri F={MAIN} name="PAB" o={split} />
        <Tri F={MAIN} name="PDA" o={split} />
        <Tri F={MAIN} name="PBD" o={split} op={0.35 + 0.1 * done} color={done > 0.5 ? OK : GRN} />
        <Fig F={MAIN} diag={ease(f, s(1, 0.05), 20)} ring={Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s(3, 0.5)) / 36)))} />
        <SideTag F={MAIN} side="AB" text="12" o={v(f, s(0, 0.5), s(1, 0))} />
        <SideTag F={MAIN} side="BC" text="12" o={v(f, s(0, 0.5), s(1, 0))} />
        <SideTag F={MAIN} side="CD" text="12" o={v(f, s(0, 0.5), s(1, 0))} />
        <SideTag F={MAIN} side="DA" text="12" o={v(f, s(0, 0.5), s(1, 0))} />
        <Lbl p={[255, 600]} text="72" color={C.muted} o={v(f, s(1, 0.6), s(4, 0))} />
        <Lbl p={[600, 300]} text="72" color={C.muted} o={v(f, s(1, 0.6), s(4, 0))} />
        {/* L3: two sample points on BD */}
        <Seg a={m1} b={g(6, 0)} color={C.muted} w={4} dash="8 8" o={v(f, s(2, 0.3), s(3, 0))} />
        <Seg a={m1} b={g(0, 6)} color={C.muted} w={4} dash="8 8" o={v(f, s(2, 0.3), s(3, 0))} />
        <Seg a={m2} b={g(2, 0)} color={C.muted} w={4} dash="8 8" o={v(f, s(2, 0.6), s(3, 0))} />
        <Seg a={m2} b={g(0, 10)} color={C.muted} w={4} dash="8 8" o={v(f, s(2, 0.6), s(3, 0))} />
        <circle cx={m1[0]} cy={m1[1]} r={11} fill={GRN} opacity={v(f, s(2, 0.3), s(3, 0))} />
        <circle cx={m2[0]} cy={m2[1]} r={11} fill={GRN} opacity={v(f, s(2, 0.6), s(3, 0))} />
        {/* L5/L6: ABD split */}
        <Lbl p={cen(MAIN, 'PAB')} text="18" color={ORG} o={split} />
        <Lbl p={cen(MAIN, 'PDA')} text="30" color={BLU} o={split} />
        <Lbl p={cen(MAIN, 'PBD')} text={done > 0.5 ? '24' : '?'} color={done > 0.5 ? OK : GRN} o={split} />
      </Stage>
      <Confetti x={1500} y={420} start={s(5, 0.8)} seed={7} />
      <Row x={PX} y={190} tex="12 \times 12 = 144" start={s(0, 0.35)} size={60} />
      <Row x={PX} y={290} tex="144 \div 2 = 72" start={s(1, 0.4)} size={60} />
      <Chip x={PX} y={400} start={s(2, 0.3)} end={s(3, 0)} color={GRN} size={52}><Dot c={GRN} d={22} /> 6 + 6 = 12</Chip>
      <Chip x={PX} y={510} start={s(2, 0.6)} end={s(3, 0)} color={GRN} size={52}><Dot c={GRN} d={22} /> 2 + 10 = 12</Chip>
      <Chip x={PX} y={400} start={s(3, 0.35)} color={GRN} size={52}>5 + 3 = 8 &lt; 12</Chip>
      <Row x={PX} y={520} tex="18 + 30 + {?} = 72" start={s(4, 0.45)} size={60} />
      <Row x={PX} y={620} tex="72 - 18 - 30 = 24" start={s(5, 0.4)} size={64} />
      <Chip x={PX} y={730} start={s(5, 0.78)} color={OK} size={54} solid>C &nbsp;24</Chip>
      <Chime at={s(5, 0.8)} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = MAIN.g;
  const P = g(5, 3);
  const L5 = s(4, 0), L6 = s(5, 0), L8 = s(7, 0);
  const quadO = v(f, s(4, 0.1));
  const onP = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s(5, 0.5)) / 36)));
  const split1 = v(f, s(4, 0.3), s(5, 0.1)); // along PC
  const split2 = v(f, s(5, 0.15)); // along BD
  const two = (a: number, o: number) => <circle cx={0} cy={0} r={a} fill="none" opacity={o} />;
  void two;
  return (
    <>
      <Stage>
        {/* L2-L4: opposite triangles */}
        <Tri F={MAIN} name="PAB" o={v(f, s(0, 0.3), s(4, 0.1))} />
        <Tri F={MAIN} name="PBC" o={v(f, s(0, 0.3), s(1, 0.05))} />
        <Tri F={MAIN} name="PCD" o={v(f, s(1, 0.1), s(4, 0.1))} />
        {/* L5-L8: the quadrilateral PBCD, cut two ways */}
        <polygon points={poly([P, g(12, 0), g(12, 12), g(0, 12)])} fill="none" stroke="#6b7a72" strokeWidth={14} strokeLinejoin="round" opacity={quadO * 0.8} />
        <Tri F={MAIN} name="PBC" o={split1} />
        <Tri F={MAIN} name="PCD" o={split1} />
        <Tri F={MAIN} name="BCD" color={GREY} op={0.3} o={split2} />
        <Tri F={MAIN} name="PBD" o={split2} color={f > s(6, 0.55) ? OK : GRN} />
        <Fig F={MAIN} diag={f < s(5, 0.1) ? 0 : ease(f, s(5, 0.1), 12)} segs={f < s(4, 0.1) ? 1 : 0} vl={1} plab={1} ring={onP} />
        <Seg a={P} b={g(12, 12)} color={INK} w={5} o={v(f, s(4, 0.1), s(5, 0.1))} />
        {/* the stacked heights */}
        <Seg a={P} b={g(5, 0)} color={ORG} w={7} dash="12 10" o={v(f, s(1, 0.3), s(4, 0.1))} />
        <Seg a={P} b={g(5, 12)} color={TEAL} w={7} dash="12 10" o={v(f, s(1, 0.4), s(4, 0.1))} />
        <RA foot={g(5, 0)} d1={[-1, 0]} d2={[0, -1]} o={v(f, s(1, 0.5), s(4, 0.1))} />
        <RA foot={g(5, 12)} d1={[-1, 0]} d2={[0, 1]} o={v(f, s(1, 0.5), s(4, 0.1))} />
        {/* bracket "12" on the left */}
        <g opacity={v(f, s(1, 0.55), s(4, 0.1))}>
          <line x1={112} y1={176} x2={112} y2={800} stroke={INK} strokeWidth={6} />
          <line x1={96} y1={176} x2={128} y2={176} stroke={INK} strokeWidth={6} />
          <line x1={96} y1={800} x2={128} y2={800} stroke={INK} strokeWidth={6} />
        </g>
        <Lbl p={[60, 488]} text="12" o={v(f, s(1, 0.55), s(4, 0.1))} />
        {/* labels */}
        <Lbl p={[590, 745]} text="18" color={ORG} o={v(f, s(0, 0.3), s(4, 0.1))} />
        <Lbl p={[590, 300]} text="54" color={TEAL} o={v(f, s(3, 0.5), s(4, 0.1))} />
        <Lbl p={cen(MAIN, 'PBC')} text="42" color={VIO} o={v(f, s(4, 0.35), s(5, 0.1))} />
        <Lbl p={cen(MAIN, 'PCD')} text="54" color={TEAL} o={v(f, s(4, 0.35), s(5, 0.1))} />
        <Lbl p={[703, 540]} text="42" color={VIO} o={v(f, s(0, 0.3), s(1, 0.05))} />
        <Lbl p={cen(MAIN, 'PBD')} text="?" color={GRN} o={v(f, s(5, 0.2), s(6, 0.55))} />
        <Lbl p={cen(MAIN, 'PBD')} text="24" color={OK} o={v(f, s(6, 0.55))} />
        <Lbl p={[600, 300]} text="72" color={C.muted} o={v(f, s(6, 0.15))} />
        <CK x={1400} y={515} o={v(f, s(6, 0.75), s(7, 0))} s={30} />
        <CK x={1500} y={385} o={v(f, s(7, 0.9))} s={30} />
      </Stage>
      <Chip x={PX} y={140} start={s(0, 0.2)} color={VIO} size={48}>no need to find P</Chip>
      {/* L3-L4 */}
      <Row x={PX} y={250} tex="\text{PAB} + \text{PCD} = \dfrac{1}{2} \times 12 \times 12" start={s(2, 0.25)} size={50} end={L5} />
      <Row x={PX + 60} y={390} tex="= 6 \times 12 = 72" start={s(2, 0.55)} size={50} end={L5} />
      <Chip x={PX} y={490} start={s(2, 0.8)} color={OK} size={46} end={L5}>half the square!</Chip>
      <Row x={PX} y={600} tex="\text{PCD} = 72 - 18 = 54" start={s(3, 0.35)} size={52} end={L5} />
      {/* L5-L7 */}
      <Row x={PX} y={250} tex="42 + 54 = 96" start={s(4, 0.5)} size={60} end={L8} />
      <Chip x={PX} y={360} start={s(5, 0.3)} color={GRN} size={44} end={L8}>P is on A's side of BD</Chip>
      <Row x={PX} y={480} tex="96 - 72 = 24" start={s(6, 0.4)} size={60} end={L8} />
      {/* L8: the two 72s cancel */}
      <Row x={PX} y={250} tex="42 + (72 - 18) - 72 = 24" start={s(7, 0.1)} size={56} end={s(7, 0.6)} />
      <Row x={PX} y={250} tex="42 + (\color{#ef4343}\cancel{72}\color{#333333} - 18) - \color{#ef4343}\cancel{72}\color{#333333} = 24" start={s(7, 0.6)} size={56} />
      <Row x={PX} y={350} tex="42 - 18 = 24" start={s(7, 0.8)} size={60} />
      <Chip x={PX} y={470} start={s(7, 0.88)} color={C.muted} size={40}>PBD = PBC − PAB</Chip>
      <Chip x={PX} y={570} start={s(8, 0.4)} color={VIO} size={42}>pick it when finding P takes extra work</Chip>
      <Chime at={s(6, 0.88)} />
    </>
  );
};

// ----- traps: one red card per wrong choice -----
const TRAP = mini(340, 700, 40);
const TCard: React.FC<{ from: number; to?: number; letter: string; value: string; children?: React.ReactNode; fig: React.ReactNode }> = ({ from, to, letter, value, children, fig }) => {
  const f = useCurrentFrame();
  const o = v(f, from, to);
  if (o <= 0.01) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 280, top: 130, width: 1360, height: 640, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `8px solid ${RED}`, boxShadow: '0 10px 34px rgba(30,40,80,0.09)', opacity: o }} />
      <div style={{ position: 'absolute', left: 860, top: 160, display: 'flex', alignItems: 'center', gap: 20, opacity: o }}>
        <span style={{ background: RED, color: '#fff', borderRadius: 18, padding: '2px 26px', fontSize: 64, fontWeight: 900 }}>{letter}</span>
        <span style={{ fontSize: 64, fontWeight: 900 }}>{value}</span>
        <svg width={64} height={64} viewBox="0 0 64 64"><XS x={32} y={32} s={20} /></svg>
      </div>
      <Stage><g opacity={o}>{fig}</g></Stage>
      <div style={{ opacity: o }}>{children}</div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const T = TRAP;
  const g = T.g;
  const flash = v(f, s(1, 0.4), s(1, 0.65));
  const Q = [g(12, 0), mix(g(5, 3), g(12, 12), 0.25), g(12, 12)]; // the part of PBC across BD
  const base = (extra: React.ReactNode) => (
    <>
      {extra}
      <Fig F={T} vl={0} plab={0} vsize={40} />
    </>
  );
  return (
    <>
      <TCard from={0} to={s(2, 0)} letter="A" value="12" fig={
        base(
          <>
            <Tri F={T} name="ABD" color={GREY} op={0.25} />
            <Tri F={T} name="PAB" />
            <Tri F={T} name="PBC" />
            <polygon points={poly(Q)} fill={RED} fillOpacity={0.4 * flash} />
            <Tri F={T} name="PDA" o={v(f, s(1, 0.65))} />
            <Lbl p={cen(T, 'PAB')} text="18" color={ORG} size={44} />
            <Lbl p={cen(T, 'PBC')} text="42" color={VIO} size={44} o={1 - v(f, s(1, 0.65))} />
            <Lbl p={cen(T, 'PDA')} text="30" color={BLU} size={44} o={v(f, s(1, 0.65))} />
          </>,
        )
      }>
        <Row x={880} y={260} tex="72 - 18 - 42 = 12" start={s(0, 0.2)} size={56} strike={s(1, 0.05)} />
        <div style={{ position: 'absolute', left: 880, top: 380, fontSize: 48, fontWeight: 900, color: RED, opacity: v(f, s(1, 0.4), s(1, 0.9)) }}>red part crosses BD</div>
        <Row x={880} y={470} tex="72 - 18 - 30 = 24" start={s(1, 0.6)} size={56} color={OK} />
      </TCard>
      <TCard from={s(2, 0)} to={s(3, 0)} letter="B" value="18" fig={base(<><Tri F={T} name="PAB" /><Lbl p={cen(T, 'PAB')} text="18" color={ORG} size={44} /></>)}>
        <Chip x={880} y={290} start={s(2, 0.3)} color={ORG} size={50}>PAB: given, not asked</Chip>
      </TCard>
      <TCard from={s(3, 0)} to={s(4, 0)} letter="D" value="30" fig={base(
        <>
          <Tri F={T} name="PDA" />
          <Tri F={T} name="PBD" o={v(f, s(3, 0.45))} />
          <Lbl p={cen(T, 'PDA')} text="30" color={BLU} size={44} />
          <Lbl p={cen(T, 'PBD')} text="?" color={GRN} size={50} o={v(f, s(3, 0.45))} />
          {(() => {
            const A = add(cen(T, 'PDA'), [30, 10]), B = add(cen(T, 'PBD'), [-40, 20]);
            const th = Math.atan2(B[1] - A[1], B[0] - A[0]);
            const hd = (d: number): Pt => [B[0] - 26 * Math.cos(th + d), B[1] - 26 * Math.sin(th + d)];
            const oo = v(f, s(3, 0.45));
            return (
              <>
                <Seg a={A} b={B} color={RED} w={7} o={oo} />
                <Seg a={B} b={hd(0.5)} color={RED} w={7} o={oo} />
                <Seg a={B} b={hd(-0.5)} color={RED} w={7} o={oo} />
              </>
            );
          })()}
        </>,
      )}>
        <Chip x={880} y={290} start={s(3, 0.3)} color={BLU} size={50}>PDA: wrong triangle</Chip>
        <Chip x={880} y={400} start={s(3, 0.5)} color={GRN} size={50}>we want PBD</Chip>
      </TCard>
      <TCard from={s(4, 0)} to={s(5, 0)} letter="E" value="36" fig={base(<><Tri F={T} name="ABD" color={GREY} op={0.25} /><Tri F={T} name="PBD" o={v(f, s(4, 0.3))} /><Lbl p={cen(T, 'PBD')} text="?" color={GRN} size={50} o={v(f, s(4, 0.3))} /></>)}>
        <Row x={880} y={260} tex="72 \div 2 = 36" start={s(4, 0.35)} size={56} strike={s(4, 0.6)} sdy={14} />
        <Chip x={880} y={380} start={s(4, 0.7)} color={RED} size={44}>nothing says PBD is half</Chip>
      </TCard>
      {/* the habit */}
      <div style={{ position: 'absolute', left: 280, top: 250, width: 1360, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `8px solid ${OK}`, padding: '44px 60px', boxShadow: '0 10px 34px rgba(30,40,80,0.09)', textAlign: 'center', fontSize: 64, fontWeight: 900, lineHeight: 1.3, ...fadeUp(f, s(5, 0.1)) }}>
        <div style={{ color: OK, fontSize: 48, marginBottom: 14 }}>The habit</div>
        Before you subtract: is every piece <span style={{ color: OK }}>inside</span> the shape?
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Tri F={VAR} name="PAB" o={v(f, s(1, 0.1))} />
        <Tri F={VAR} name="PBC" o={v(f, s(1, 0.4))} />
        <Tri F={VAR} name="PBD" color={GRN} outline o={v(f, s(1, 0.7))} />
        <Fig F={VAR} />
        <SideTag F={VAR} side="BC" text="10" o={v(f, s(0, 0.7))} />
        <Lbl p={cen(VAR, 'PAB')} text="10" color={ORG} o={v(f, s(1, 0.1))} />
        <Lbl p={cen(VAR, 'PBC')} text="45" color={VIO} o={v(f, s(1, 0.4))} />
        <Lbl p={cen(VAR, 'PBD')} text="?" color={GRN} o={v(f, s(1, 0.7))} />
      </Stage>
      <VariantPanel f={f} show={[s(0, 0.3), s(0, 0.7), s(1, 0.1), s(1, 0.4), s(1, 0.7)]} />
    </>
  );
};

const VariantPanel: React.FC<{ f: number; show: number[] }> = ({ f, show }) => (
  <>
    <div style={{ position: 'absolute', left: PX, top: 140, fontSize: 80, fontWeight: 900, color: GRN, ...fadeUp(f, show[0]) }}>Your turn!</div>
    <Chip x={PX} y={270} start={show[1]} color={INK} size={50}>square side 10</Chip>
    <Chip x={PX} y={380} start={show[2]} color={ORG} size={50}><Dot c={ORG} /> PAB = 10</Chip>
    <Chip x={PX} y={490} start={show[3]} color={VIO} size={50}><Dot c={VIO} /> PBC = 45</Chip>
    <Chip x={PX} y={600} start={show[4]} color={GRN} size={50}><Dot c={GRN} /> PBD = ?</Chip>
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Tri F={VAR} name="PAB" />
      <Tri F={VAR} name="PBC" />
      <Fig F={VAR} />
      <SideTag F={VAR} side="BC" text="10" />
      <Lbl p={cen(VAR, 'PAB')} text="10" color={ORG} />
      <Lbl p={cen(VAR, 'PBC')} text="45" color={VIO} />
      <Lbl p={cen(VAR, 'PBD')} text="?" color={GRN} />
    </Stage>
    <div style={{ position: 'absolute', left: PX, top: 140, fontSize: 70, fontWeight: 900, color: GRN }}>Your turn!</div>
    <Chip x={PX} y={260} start={0} color={INK} size={46}>square side 10</Chip>
    <Chip x={PX} y={360} start={0} color={ORG} size={46}><Dot c={ORG} /> PAB = 10</Chip>
    <Chip x={PX} y={460} start={0} color={VIO} size={46}><Dot c={VIO} /> PBC = 45</Chip>
    <Chip x={PX} y={560} start={0} color={GRN} size={46}><Dot c={GRN} /> PBD = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const g = VAR.g;
  const P = g(1, 2);
  const L2 = s(1, 0), L3 = s(2, 0);
  const win = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s(2, 0.5)) / 36)));
  const ans = ease(f, s(3, 0.55), 10);
  return (
    <>
      <Stage>
        <Tri F={VAR} name="ABD" color={GREY} op={0.2 + 0.08 * win} o={v(f, s(2, 0.4), s(3, 0.25))} />
        <Tri F={VAR} name="PAB" o={1} />
        <Tri F={VAR} name="PBC" o={1 - v(f, s(3, 0.25)) * (1 - v(f, s(4, 0.1)))} />
        <Tri F={VAR} name="PDA" o={v(f, s(1, 0.3))} />
        <Tri F={VAR} name="PBD" color={ans > 0.5 ? OK : GRN} op={0.35 * v(f, s(3, 0.3)) * (1 - 0.6 * v(f, s(4, 0.1)))} />
        <Fig F={VAR} ring={win} />
        <Seg a={P} b={g(1, 0)} w={5} dash="12 10" p={ease(f, s(0, 0.5), 12)} />
        <RA foot={g(1, 0)} d1={[-1, 0]} d2={[0, -1]} o={v(f, s(0, 0.7))} k={16} />
        <Lbl p={add(g(1, 1), [34, 20])} text="2" o={v(f, s(0, 0.7))} />
        <Seg a={P} b={g(10, 2)} w={5} dash="12 10" p={ease(f, s(0, 0.8), 12)} />
        <RA foot={g(10, 2)} d1={[-1, 0]} d2={[0, 1]} o={v(f, s(0, 0.92))} k={16} />
        <Lbl p={add(g(5.5, 2), [0, -36])} text="9" o={v(f, s(0, 0.92))} />
        <Seg a={g(0, 2)} b={P} w={7} dash="8 7" p={ease(f, s(1, 0.15), 10)} />
        <Lbl p={add(g(0.5, 2), [-10, -42])} text="1" anchor="middle" o={v(f, s(1, 0.2))} />
        <Lbl p={cen(VAR, 'PAB')} text="10" color={ORG} />
        <Lbl p={cen(VAR, 'PBC')} text="45" color={VIO} />
        <Lbl p={[160, 560]} text="5" color={BLU} o={v(f, s(1, 0.7))} />
        <Seg a={[185, 560]} b={[228, 560]} color={BLU} w={5} o={v(f, s(1, 0.7))} />
        <Lbl p={cen(VAR, 'PBD')} text="?" color={GRN} o={1 - ans} />
        <Lbl p={cen(VAR, 'PBD')} text="35" color={OK} o={ans} />
      </Stage>
      <Confetti x={1500} y={650} start={s(3, 0.8)} seed={11} />
      {/* line 1 */}
      <Row x={PX} y={190} tex="\dfrac{1}{2} \times 10 = 5" start={s(0, 0.12)} end={L2} />
      <Row x={PX} y={330} tex="10 \div 5 = 2" start={s(0, 0.45)} end={L2} />
      <Row x={PX} y={430} tex="45 \div 5 = 9" start={s(0, 0.78)} end={L2} />
      {/* line 2 */}
      <Row x={PX} y={200} tex="10 - 9 = 1" start={s(1, 0.15)} end={L3} />
      <Row x={PX} y={300} tex="5 \times 1 = 5" start={s(1, 0.65)} end={L3} />
      {/* line 3 */}
      <Chip x={PX} y={200} start={s(2, 0.15)} color={GRN} size={52}>1 + 2 = 3 &lt; 10</Chip>
      <Row x={PX} y={310} tex="\dfrac{1}{2} \times 10 \times 10 = 50" start={s(2, 0.65)} size={58} />
      {/* line 4 */}
      <Row x={PX} y={460} tex="50 - 10 - 5 = 35" start={s(3, 0.3)} size={62} />
      {/* line 5 */}
      <Row x={PX} y={570} tex="45 - 10 = 35" start={s(4, 0.35)} size={62} />
      <div style={{ position: 'absolute', left: PX + 520, top: 576 }}><svg width={64} height={64} viewBox="0 0 64 64"><CK x={32} y={32} s={30} o={v(f, s(4, 0.6))} /></svg></div>
      <Chime at={s(3, 0.8)} />
    </>
  );
};

const MiniCard: React.FC<{ x: number; y: number; w: number; h: number; o: number; border?: string; children?: React.ReactNode }> = ({ x, y, w, h, o, border = C.line, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 30, border: `6px solid ${border}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: o }}>{children}</div>
);

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const a = mini(240, 700, 40);
  const b = mini(270, 600, 30);
  const c = mini(930, 600, 30);
  const o1 = v(f, s(0, 0.1), s(1, 0.05));
  const o2 = v(f, s(1, 0.1), s(2, 0.8));
  return (
    <>
      <MiniCard x={160} y={130} w={1600} h={620} o={o1}>
        <div style={{ position: 'absolute', left: 640, top: 130, width: 880, fontSize: 60, fontWeight: 900, lineHeight: 1.3 }}>
          <span style={{ color: GRN }}>Diagonal</span> → two equal halves.
          <div style={{ marginTop: 22, fontWeight: 800, fontSize: 52 }}>Split the half that holds P into triangles around P.</div>
        </div>
      </MiniCard>
      <MiniCard x={160} y={130} w={1600} h={690} o={o2}>
        <div style={{ position: 'absolute', left: 0, top: 24, width: '100%', textAlign: 'center', fontSize: 52, fontWeight: 900 }}>
          Any point inside: opposite triangles add to <span style={{ color: OK }}>half the square</span>
        </div>
        {[60, 720].map((l, i) => (
          <div key={l} style={{ position: 'absolute', left: l, top: 515, width: 460, textAlign: 'center', fontSize: 48, fontWeight: 800 }}>
            {i === 0 ? <><span style={{ color: ORG }}>orange</span> + <span style={{ color: TEAL }}>teal</span></> : <><span style={{ color: VIO }}>violet</span> + <span style={{ color: BLU }}>blue</span></>}
            <div style={{ color: OK, marginTop: 6 }}>= half the square</div>
          </div>
        ))}
      </MiniCard>
      <Stage>
        <g opacity={o1}>
          <Tri F={a} name="ABD" color={GREY} op={0.15} />
          <Tri F={a} name="PAB" />
          <Tri F={a} name="PDA" />
          <Tri F={a} name="PBD" />
          <Fig F={a} vl={0} plab={0} />
        </g>
        <g opacity={o2}>
          <Tri F={b} name="PAB" />
          <Tri F={b} name="PCD" />
          <Fig F={b} vl={0} plab={0} />
          <Tri F={c} name="PBC" />
          <Tri F={c} name="PDA" />
          <Fig F={c} vl={0} plab={0} />
        </g>
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="Go cut up some squares!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-cut': Sol1Cut,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the square with P and its four segments; 18 and 42 given, PBD = ?. No answer, no choices.
export const Thumb: React.FC = () => {
  const T: Fx = { g: mkG(32, 608, 48), s: 12, P: [5, 3], pOff: [-36, -26] };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Think', "it's", <span key="x" style={{ color: RED }}>12?</span>]}>
      <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
        <Tri F={T} name="PAB" />
        <Tri F={T} name="PBC" />
        <Tri F={T} name="PBD" color={GRN} op={0.3} />
        <Fig F={T} vl={0} vsize={56} />
        <Lbl p={add(cen(T, 'PAB'), [0, 4])} text="18" color={ORG} size={60} />
        <Lbl p={cen(T, 'PBC')} text="42" color={VIO} size={64} />
        <Lbl p={cen(T, 'PBD')} text="?" color={GRN} size={72} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void pop;
