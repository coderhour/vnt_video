import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  AMB, along, Arc, Badge, Card, ChoicePills, Chime, Chip, Cross, DArrow, Dot, endOf, FF, FLAT, FLATC, GG, GRN, Hl, INK, L, Lbl, lp, MAIN, OK, OUT, Outline, PA, PATCH, PB, PC, PD, Poly, Pulse, q, RED,
  RightMark, Rects, Row, S3, Seg, T, TICK, Tx, VARV, VIO, win, ZOOM, type Pt, type View,
} from './parts';

const RX = 960;
const GREY = '#9aa1b2';
const tr = (s: string) => T`{\color{#ef4343}${s}}`;
const tg = (s: string) => T`{\color{#0cc281}${s}}`;
const tv = (s: string) => T`{\color{#7b61ff}${s}}`;
const sc = (X: number, Y: number): Pt => [(X - ZOOM.tx) / ZOOM.s, (Y - ZOOM.ty) / ZOOM.s]; // Zoom-view screen px -> local
const lerpV = (a: View, b: View, k: number): View => ({ tx: a.tx + (b.tx - a.tx) * k, ty: a.ty + (b.ty - a.ty) * k, s: a.s + (b.s - a.s) * k });

/** Figure svg; `bands` are clipped to the stage (strips run off), `marks` are not. */
const ZFig: React.FC<{ v: View; bands: (u: number) => React.ReactNode; marks?: (u: number) => React.ReactNode; clip?: boolean; opacity?: number }> = ({ v, bands, marks, clip = true, opacity = 1 }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={1920} height={1080}>
    <defs><clipPath id="stage"><rect x={40} y={110} width={880} height={730} /></clipPath></defs>
    <g clipPath={clip ? 'url(#stage)' : undefined}><g transform={`translate(${v.tx} ${v.ty}) scale(${v.s})`}>{bands(1 / v.s)}</g></g>
    {marks && <g transform={`translate(${v.tx} ${v.ty}) scale(${v.s})`}>{marks(1 / v.s)}</g>}
  </svg>
);

const SIDES: [Pt, Pt, boolean][] = [[PA, PB, true], [PB, PC, false], [PC, PD, true], [PD, PA, false]]; // [from, to, onFlat]
const CORNER_DOTS = (u: number, start: number) => [PA, PB, PC, PD].map((p, i) => <Dot key={i} u={u} p={p} r={9} start={start} />);
const PatchFill: React.FC<{ u: number; start: number; end?: number; fo?: number }> = ({ u, start, end, fo = 0.4 }) => <Poly u={u} p={PATCH} fill={AMB} fo={fo} start={start} end={end} />;
const pulse01 = (f: number, a: number, b: number) => { const x = (f - a) / (b - a); return x > 0 && x < 1 ? Math.sin(x * Math.PI) : 0; };

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0);
  const sides = SIDES.map((_, i) => pulse01(f, L(scene, 1, 0.25 + 0.15 * i), L(scene, 1, 0.5 + 0.15 * i)));
  const tw = ease(f, t1 + 6, 12);
  return (
    <>
      <ZFig v={MAIN} clip={false} bands={() => null} marks={(u) => (
        <>
          <Rects u={u} w={8} />
          <PatchFill u={u} start={t1 + 2} />
          {SIDES.map(([a, b], i) => <Seg key={i} u={u} a={a} b={b} color={RED} w={10 + 14 * sides[i]} start={L(scene, 1, 0.25 + 0.15 * i)} dur={8} end={t1 + 400} op={sides[i] > 0 ? 1 : 0.5} />)}
          <DArrow u={u} a={q(-4.2, -1)} b={q(-4.2, 1)} start={L(scene, 0, 0.45)} />
          <Tx u={u} p={q(-4.75, 0)} t="2" size={64} start={L(scene, 0, 0.55)} />
          <DArrow u={u} a={q(-1.9 + 0.866, -3.29 - 0.5)} b={q(-1.9 - 0.866, -3.29 + 0.5)} color={VIO} start={L(scene, 0, 0.7)} />
          <Tx u={u} p={q(-0.7, -4.0)} t="2" size={64} color={VIO} start={L(scene, 0, 0.8)} />
        </>
      )} />
      <div style={{ position: 'absolute', left: RX + 120, top: 250, opacity: tw, fontSize: 300, fontWeight: 900, color: INK, lineHeight: 1 }}>
        <span>2?</span>
        <div style={{ position: 'absolute', left: -20, top: 150, width: 300, height: 14, borderRadius: 7, background: RED, transform: 'rotate(-18deg)' }} />
      </div>
    </>
  );
};

// ============================================================ question
const QText: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; hl?: boolean; w?: number; size?: number; x?: number; y?: number }> = ({ scene, hl = true, w = 940, size = 42, x = 930, y = 90 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Two <Hl on={h(1, 0.5)}>2 by 12</Hl> rectangles have <Hl on={h(1, 0.8)}>the same center</Hl>, and their long sides make a <Hl on={h(2, 0.45)}>60° angle</Hl>, as shown.{' '}
      <Hl on={h(3, 0.1)}>What is the perimeter of the shape they cover together?</Hl>
    </div>
  );
};
const QFig: React.FC<{ u: number; s?: number; tint?: number; w?: number; dotAt?: number; sm?: boolean }> = ({ u, s = 1, tint = 0, w = 7, dotAt = -99, sm }) => (
  <>
    <Rects u={u} w={w} />
    <Poly u={u} p={OUT} fill={GRN} fo={0.14} start={tint} />
    <Tx u={u} p={q(-4.3, -1.9)} t="12" size={56 * s} color={FLATC} start={-99} />
    <Tx u={u} p={q(6.55, 0)} t="2" size={56 * s} color={FLATC} start={-99} anchor="start" />
    <Arc u={u} c={PB} a={q(4, 1)} b={q(2.732, 2.732)} r={sm ? 32 : 50} color={INK} start={-99} />
    <Tx u={u} p={sm ? q(4.6, 2.3) : q(3.25, 1.9)} t="60°" size={50 * s} start={-99} />
    <Dot u={u} p={[0, 0]} r={9} start={dotAt} />
  </>
);
export const Question: SceneComponent = ({ scene }) => {
  const pill = [0, 1, 2, 3, 4].map(() => -99);
  return (
    <>
      <QText scene={scene} />
      <ZFig v={MAIN} clip={false} bands={() => null} marks={(u) => <QFig u={u} tint={L(scene, 3, 0.4)} dotAt={L(scene, 1, 0.8)} />} />
      <ChoicePills x={930} y={375} start={(i) => pill[i]} step={155} size={48} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.1), b = L(scene, 0, 0.95);
  const k = Math.min(1, Math.max(0, (f - a) / (b - a)));
  const p = along(OUT, k);
  return (
    <>
      <ZFig v={MAIN} clip={false} bands={() => null} marks={(u) => (
        <>
          <Rects u={u} w={6} op={0.45} />
          <Outline u={u} p={OUT} color={GRN} w={15} k={k} />
          {f >= a && f < L(scene, 1, 0) && <circle cx={p[0]} cy={p[1]} r={20 * u} fill={AMB} stroke="#fff" strokeWidth={6 * u} />}
          {SIDES.map(([x, y], i) => <Seg key={i} u={u} a={x} b={y} color={GREY} w={12} dash start={L(scene, 1, 0.1 + 0.12 * i)} dur={10} />)}
        </>
      )} />
      <Chip x={RX} y={230} start={L(scene, 0, 0.3)} color={GRN} size={64}>perimeter = the outline</Chip>
      <Chip x={RX} y={400} start={L(scene, 1, 0.3)} color={GREY} size={64}>inside = not on the outline</Chip>
    </>
  );
};

// ============================================================ try
const TryFig: React.FC<{ v: View; s: number; children: (u: number) => React.ReactNode }> = ({ v, children }) => <ZFig v={v} clip={false} bands={() => null} marks={children} />;
const TryChoices: React.FC = () => <ChoicePills x={640} y={400} start={() => -99} w={380} size={40} step={142} />;
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QText scene={scene} hl={false} x={80} y={130} w={1100} size={38} />
    <TryFig v={{ tx: 330, ty: 660, s: 0.33 }} s={1}>{(u) => <QFig u={u} s={1} w={8} sm />}</TryFig>
    <TryChoices />
    <Countdown scene={scene} seconds={5} x={1680} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-total
export const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const glow = pulse01(f, L(scene, 0, 0.05), L(scene, 0, 0.9));
  const fl = pulse01(f, L(scene, 5, 0.05), L(scene, 5, 0.45));
  const tl = pulse01(f, L(scene, 5, 0.5), L(scene, 5, 0.95));
  const redT = L(scene, 4, 0);
  return (
    <>
      <ZFig v={MAIN} clip={false} bands={() => null} marks={(u) => (
        <>
          <Rects u={u} w={7 + 10 * glow} op={0.9} />
          <PatchFill u={u} start={redT} fo={0.35} />
          <Poly u={u} p={FLAT} stroke={FLATC} sw={16} start={-99} op={fl} />
          <Poly u={u} p={[q(2.134, 5.696), q(3.866, 4.696), q(-2.134, -5.696), q(-3.866, -4.696)]} stroke={VIO} sw={16} start={-99} op={tl} />
          <Outline u={u} p={OUT} color={GRN} w={15} k={ease(f, L(scene, 6, 0.4), 30)} />
          {SIDES.map(([a, b], i) => <Seg key={i} u={u} a={a} b={b} color={RED} w={13} dash start={L(scene, 4, 0.1 + 0.2 * i)} dur={10} end={L(scene, 6, 0.3)} />)}
          <Tx u={u} p={[0, 0]} t="?" size={120} color={RED} start={L(scene, 3, 0.55)} end={redT + 4} />
        </>
      )} />
      <Row x={RX} y={150} tex={T`2(12+2)=28`} start={L(scene, 1, 0.45)} size={60} color="#5b6b86" />
      <Row x={RX} y={260} tex={T`2(12+2)=28`} start={L(scene, 2, 0.1)} size={60} color="#7b61ff" />
      <Row x={RX} y={390} tex={T`28+28=56`} start={L(scene, 2, 0.5)} size={64} box={GRN} />
      <Row x={RX} y={540} tex={T`\text{outline}=56-(${tr(T`\text{4 patch sides}`)})`} start={L(scene, 6, 0.3)} size={50} />
    </>
  );
};

// ============================================================ sol1-triangle
const ZB = sc(0, 0); // (kept for readability)
void ZB;
const zp = (X: number, Y: number): Pt => sc(X, Y);
const A_ = zp(370, 260), B_ = zp(809, 260), C_ = zp(590, 640), D_ = zp(151, 640), F_ = zp(590, 260), G_ = zp(699, 450);
export const Triangle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = lerpV(MAIN, ZOOM, ease(f, 0, 26));
  const z = ease(f, 0, 26);
  const strike = ease(f, L(scene, 1, 0.55), 10);
  const ghost = ease(f, L(scene, 5, 0.3), 14) * (1 - ease(f, L(scene, 6, 0.5), 14));
  return (
    <>
      <ZFig v={v} bands={(u) => (
        <>
          <Rects u={u} w={5} op={0.5} fo={0.04} />
        </>
      )} marks={(u) => (
        <g opacity={z}>
          <PatchFill u={u} start={-99} fo={0.25} />
          {SIDES.map(([a, b], i) => <Seg key={i} u={u} a={a} b={b} color={i === 1 ? RED : INK} w={i === 1 ? 14 : 7} start={-99} dur={1} />)}
          <Seg u={u} a={PB} b={PC} color={RED} w={14} start={L(scene, 0, 0.1)} dur={10} />
          {[PA, PB, PC, PD].map((p, i) => <Dot key={i} u={u} p={p} r={8} start={-99} />)}
          <Tx u={u} p={zp(790, 440)} t="2?" size={60} color={RED} start={L(scene, 0, 0.45)} end={L(scene, 2, 0.1)} />
          <DArrow u={u} a={q(-2.2, -1)} b={q(-2.2, 1)} start={L(scene, 1, 0.3)} />
          <Tx u={u} p={q(-1.75, 0)} t="2" size={60} start={L(scene, 1, 0.4)} />
          {strike > 0 && <path d={`M${zp(750, 470)[0]} ${zp(750, 470)[1]} L${zp(830, 410)[0]} ${zp(830, 410)[1]}`} stroke={RED} strokeWidth={9 * u} opacity={strike * (1 - ease(f, L(scene, 2, 0.1), 8))} strokeLinecap="round" />}
          <Tx u={u} p={zp(750, 450)} t="x" size={64} color={RED} start={L(scene, 2, 0.5)} />
          <Seg u={u} a={C_} b={F_} color={INK} w={7} dash start={L(scene, 2, 0.75)} dur={14} />
          <Poly u={u} p={[C_, F_, B_]} fill={VIO} fo={0.3} start={L(scene, 3, 0.1)} />
          <RightMark u={u} c={F_} a={C_} b={B_} s={30} start={L(scene, 3, 0.2)} />
          <Tx u={u} p={zp(545, 450)} t="2" size={60} start={L(scene, 3, 0.55)} />
          <Arc u={u} c={B_} a={[B_[0] + 100, B_[1]]} b={[B_[0] + 50, B_[1] - 86.6]} r={40} start={L(scene, 4, 0.15)} />
          <Tx u={u} p={zp(925, 195)} t="60°" size={48} start={L(scene, 4, 0.25)} />
          <Arc u={u} c={B_} a={[B_[0] - 100, B_[1]]} b={[B_[0] - 50, B_[1] + 86.6]} r={45} color={VIO} start={L(scene, 4, 0.6)} />
          <Tx u={u} p={zp(715, 315)} t="60°" size={48} color={VIO} start={L(scene, 4, 0.7)} />
          <Arc u={u} c={C_} a={[C_[0], C_[1] - 100]} b={[C_[0] + 50, C_[1] - 86.6]} r={90} color={VIO} start={L(scene, 5, 0.1)} />
          <Tx u={u} p={zp(680, 575)} t="30°" size={48} color={VIO} start={L(scene, 5, 0.2)} />
          {ghost > 0 && <g opacity={ghost}><Poly u={u} p={[C_, F_, A_]} fill={VIO} fo={0.12} stroke={VIO} sw={5} dash start={-99} /><Poly u={u} p={[A_, B_, C_]} stroke={GRN} sw={8} start={-99} /></g>}
        </g>
      )} />
      <Row x={662} y={118} tex={T`\dfrac{x}{2}`} start={L(scene, 6, 0.4)} size={56} color="#7b61ff" />
      <Chip x={RX + 60} y={560} start={L(scene, 5, 0.55)} end={L(scene, 6, 0.6)} color={GRN} size={56}>half of an equilateral triangle</Chip>
    </>
  );
};

// ============================================================ sol1-solve
const SmallTri: React.FC<{ u: number; start: number }> = ({ u, start }) => {
  const Cc: Pt = [300, 330], Fc: Pt = [300, 590], Bc: Pt = [450, 590];
  return (
    <>
      <Poly u={u} p={[Cc, Fc, Bc]} fill={VIO} fo={0.25} stroke={VIO} sw={7} start={-99} />
      <RightMark u={u} c={Fc} a={Cc} b={Bc} s={26} start={-99} />
      <Tx u={u} p={[250, 460]} t="2" size={60} start={-99} />
      <Tx u={u} p={[420, 440]} t="x" size={60} color={RED} start={-99} />
      <Tx u={u} p={[375, 640]} t="x/2" size={52} start={-99} />
      <Dot u={u} p={Fc} r={1} start={start} />
    </>
  );
};
export const Solve: SceneComponent = ({ scene }) => {
  const g0End = L(scene, 2, 0);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}><SmallTri u={1} start={-99} /></svg>
      <Row x={RX} y={120} tex={T`x^2=2^2+\left(\dfrac{x}{2}\right)^2`} start={L(scene, 0, 0.35)} end={g0End} size={56} />
      <Row x={RX} y={270} tex={T`x^2=4+\dfrac{x^2}{4}`} start={L(scene, 0, 0.75)} end={g0End} size={56} />
      <Row x={RX} y={420} tex={T`x^2-\dfrac{x^2}{4}=4`} start={L(scene, 1, 0.2)} end={g0End} size={56} />
      <Row x={RX} y={570} tex={T`\dfrac{3x^2}{4}=4`} start={L(scene, 1, 0.6)} end={g0End} size={56} />
      <Row x={RX} y={110} tex={T`x^2=\dfrac{16}{3}`} start={L(scene, 2, 0.4)} size={60} />
      <Lbl x={RX + 330} y={140} start={L(scene, 2, 0.6)} size={40} color={C.muted}>(× 4, then ÷ 3)</Lbl>
      <Row x={RX} y={275} tex={T`x=\dfrac{4}{\sqrt3}`} start={L(scene, 3, 0.2)} size={56} />
      <Row x={RX} y={435} tex={T`=\dfrac{4\cdot\sqrt3}{\sqrt3\cdot\sqrt3}`} start={L(scene, 3, 0.4)} size={56} />
      <Row x={RX} y={610} tex={T`=\dfrac{4\sqrt3}{3}`} start={L(scene, 3, 0.65)} size={60} box={GRN} />
      <Row x={1310} y={665} tex={T`x\approx2.31>2\ ${tg('✓')}`.replace('✓', '\\checkmark')} start={L(scene, 4, 0.35)} size={56} />
    </>
  );
};

// ============================================================ sol1-answer
export const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v = lerpV(ZOOM, MAIN, ease(f, L(scene, 2, 0), 24));
  const lab = (p: Pt, d: Pt, t: string, st: number) => <Tx key={t + st} u={1 / v.s} p={[p[0] + d[0] / ZOOM.s, p[1] + d[1] / ZOOM.s]} t={t} size={54} color={RED} start={st} end={L(scene, 2, 0)} />;
  const mid = (a: Pt, b: Pt) => lp(a, b, 0.5);
  const F2: Pt = q(-S3 / 3, -1), G2: Pt = q((-2 * S3) / 3, 0);
  const done = L(scene, 2, 0);
  return (
    <>
      <ZFig v={v} bands={(u) => <Rects u={u} w={5} op={0.45} fo={0.04} />} marks={(u) => (
        <>
          <PatchFill u={u} start={-99} fo={0.22} />
          <Poly u={u} p={[PC, FF, PB]} fill={VIO} fo={0.3} start={L(scene, 0, 0.1)} end={done} />
          <Poly u={u} p={[PA, GG, PB]} fill={GRN} fo={0.3} start={L(scene, 0, 0.35)} end={done} />
          <Seg u={u} a={PA} b={GG} color={INK} w={6} dash start={L(scene, 0, 0.35)} dur={10} end={done} />
          <Tx u={u} p={lp(PA, GG, 0.5).map((c, i) => c + (i ? -25 : -5)) as Pt} t="2" size={52} start={L(scene, 0, 0.45)} end={done} anchor="end" />
          <Poly u={u} p={[PA, F2, PD]} fill={VIO} fo={0.3} start={L(scene, 0, 0.6)} end={done} />
          <Poly u={u} p={[PC, G2, PD]} fill={GRN} fo={0.3} start={L(scene, 0, 0.75)} end={done} />
          {SIDES.map(([a, b], i) => <Seg key={i} u={u} a={a} b={b} color={RED} w={10} start={L(scene, 0, 0.15 + 0.2 * i)} dur={8} end={done} />)}
          {lab(mid(PB, PC), [55, 0], 'x', L(scene, 0, 0.2))}
          {lab(mid(PA, PB), [0, -42], 'x', L(scene, 0, 0.45))}
          {lab(mid(PA, PD), [-55, 0], 'x', L(scene, 0, 0.7))}
          {lab(mid(PC, PD), [0, 50], 'x', L(scene, 0, 0.85))}
          <Outline u={u} p={OUT} color={GRN} w={15} k={ease(f, done + 6, 30)} />
        </>
      )} />
      <Row x={RX} y={200} tex={T`4x=4\cdot\dfrac{4\sqrt3}{3}=\dfrac{16\sqrt3}{3}`} start={L(scene, 1, 0.3)} size={56} />
      <Row x={RX} y={400} tex={T`56-\dfrac{16\sqrt3}{3}`} start={L(scene, 2, 0.15)} size={64} box={OK} />
      <Badge x={1400} y={720} value="C" start={L(scene, 2, 0.65)} size={110} />
      <Chime start={endOf(scene, 2)} />
    </>
  );
};

// ============================================================ sol2-walk
const SHORT = [0, 3, 6, 9];
const LONG = [1, 2, 4, 5, 7, 8, 10, 11];
const seg = (i: number): [Pt, Pt] => [OUT[i], OUT[(i + 1) % 12]];
export const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s0 = L(scene, 0, 0.5);
  const kk = f >= s0 ? ((f - s0) / 210) % 1 : 0;
  const p = along(OUT, kk);
  return (
    <>
      <ZFig v={MAIN} clip={false} bands={() => null} marks={(u) => (
        <>
          <Rects u={u} w={5} op={0.4} fo={0.03} />
          <Outline u={u} p={OUT} color={INK} w={6} op={ease(f, L(scene, 0, 0.2), 10) * 0.35} />
          {SHORT.map((i, n) => { const [a, b] = seg(i); return <Seg key={i} u={u} a={a} b={b} color={GRN} w={18} start={L(scene, 1, 0.1 + 0.15 * n)} dur={8} />; })}
          {SHORT.map((i, n) => { const [a, b] = seg(i); const m = lp(a, b, 0.5); const o: Pt = i === 0 ? [45, 0] : i === 6 ? [-45, 0] : i === 3 ? [-10, 50] : [10, -50]; return <Tx key={i} u={u} p={[m[0] + o[0], m[1] + o[1]]} t="2" size={52} color={GRN} start={L(scene, 1, 0.15 + 0.15 * n)} />; })}
          <DArrow u={u} a={q(-6, 1.45)} b={q(6, 1.45)} start={L(scene, 2, 0.1)} />
          <Tx u={u} p={q(-3.2, 1.95)} t="12" size={52} start={L(scene, 2, 0.15)} />
          <Seg u={u} a={PA} b={PB} color={RED} w={14} dash start={L(scene, 2, 0.35)} dur={10} />
          <Tx u={u} p={q(0.58, 0.55)} t="x" size={56} color={RED} start={L(scene, 2, 0.4)} />
          {[7, 11].map((i, n) => { const [a, b] = seg(i); return <Seg key={i} u={u} a={a} b={b} color={GRN} w={18} start={L(scene, 2, 0.5 + 0.12 * n)} dur={8} />; })}
          {LONG.map((i, n) => { const [a, b] = seg(i); return <Seg key={i} u={u} a={a} b={b} color={GRN} w={18} start={L(scene, 3, 0.05 + 0.08 * n)} dur={8} />; })}
          {SIDES.map(([a, b], i) => <Seg key={i} u={u} a={a} b={b} color={RED} w={10} dash start={L(scene, 3, 0.1)} dur={8} op={0.7} />)}
          {f >= s0 && <circle cx={p[0]} cy={p[1]} r={19 * u} fill={AMB} stroke="#fff" strokeWidth={6 * u} />}
        </>
      )} />
      <Row x={RX} y={150} tex={T`4\cdot2=8`} start={L(scene, 1, 0.6)} size={60} color="#0cc281" />
      <Row x={RX} y={270} tex={T`12-x`} start={L(scene, 2, 0.6)} size={60} color="#0cc281" />
      <Row x={RX} y={390} tex={T`4(12-x)=48-4x`} start={L(scene, 3, 0.4)} size={60} box={GRN} />
    </>
  );
};

// ============================================================ sol2-patch
const Tick: React.FC<{ u: number; a: Pt; b: Pt; n: number; start: number; color?: string }> = ({ u, a, b, n, start, color = INK }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const m = lp(a, b, 0.5), d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d;
  return (
    <g opacity={o} stroke={color} strokeWidth={7 * u} strokeLinecap="round">
      {Array.from({ length: n }, (_, k) => { const off = (k - (n - 1) / 2) * 14 * u; const cx = m[0] + ux * off, cy = m[1] + uy * off; return <line key={k} x1={cx - uy * 20 * u} y1={cy + ux * 20 * u} x2={cx + uy * 20 * u} y2={cy - ux * 20 * u} />; })}
    </g>
  );
};
export const PatchWhy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, 0, 20);
  const v = lerpV(MAIN, ZOOM, z);
  return (
    <>
      <ZFig v={v} bands={(u) => <Rects u={u} w={5} op={0.45} fo={0.04} />} marks={(u) => (
        <>
          <PatchFill u={u} start={-99} fo={0.25} />
          <Poly u={u} p={[PA, PB, PC]} fill={VIO} fo={0.2} start={L(scene, 2, 0.1)} />
          <Poly u={u} p={[PA, PC, PD]} fill={GRN} fo={0.2} start={L(scene, 2, 0.15)} />
          <Poly u={u} p={PATCH} stroke={INK} sw={7} start={-99} />
          {SIDES.map(([a, b], i) => <Tick key={i} u={u} a={a} b={b} n={1} start={L(scene, 0, 0.55 + 0.08 * i)} color={RED} />)}
          <Seg u={u} a={PA} b={PC} color={INK} w={8} dash start={L(scene, 1, 0.1)} dur={12} />
          <Arc u={u} c={PB} a={[PB[0] - 100, PB[1]]} b={[PB[0] - 50, PB[1] + 86.6]} r={60} start={L(scene, 1, 0.4)} />
          <Tx u={u} p={zp(735, 300)} t="60°" size={48} start={L(scene, 1, 0.45)} />
          <Tx u={u} p={zp(445, 300)} t="60°" size={44} color={VIO} start={L(scene, 2, 0.45)} />
          <Tx u={u} p={zp(235, 595)} t="60°" size={44} color={GRN} start={L(scene, 2, 0.55)} />
          <Seg u={u} a={PC} b={FF} color={INK} w={7} dash start={L(scene, 2, 0.7)} dur={12} />
          <Tx u={u} p={zp(555, 450)} t="2" size={56} start={L(scene, 2, 0.85)} />
        </>
      )} />
      <Card x={RX} y={120} w={900} start={L(scene, 0, 0.3)} end={L(scene, 3, 0)} size={42}>area of patch = side × 2, whichever strip you use, so all four sides match</Card>
      <Row x={RX} y={130} tex={T`\dfrac{\sqrt3}{2}\cdot x=2`} start={L(scene, 3, 0.3)} size={58} />
      <Row x={RX} y={290} tex={T`x=\dfrac{4}{\sqrt3}=\dfrac{4\sqrt3}{3}`} start={L(scene, 3, 0.7)} size={58} />
      <Row x={RX} y={470} tex={T`8+48-4x=56-\dfrac{16\sqrt3}{3}`} start={L(scene, 4, 0.2)} size={52} box={OK} />
      <Chip x={1700} y={330} start={L(scene, 4, 0.7)} color={OK} size={56} solid>C</Chip>
      <Chip x={RX} y={680} start={L(scene, 5, 0.1)} color={GRN} size={44}>know the patch → take away</Chip>
      <Chip x={RX} y={770} start={L(scene, 5, 0.55)} color={VIO} size={44}>check → walk the outline</Chip>
      <Chime start={endOf(scene, 4)} />
    </>
  );
};

// ============================================================ traps
const Tri: React.FC<{ x: number; y: number; a: number; b: number; s: number; labs: [string, string, string]; start: number; end?: number; color?: string; hi?: boolean; cross?: boolean }> = ({ x, y, a, b, s, labs, start, end, color = VIO, hi, cross }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const A = a * s, B = b * s; // vertical, horizontal legs
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <polygon points={`${x},${y} ${x},${y - A} ${x + B},${y}`} fill={color} fillOpacity={0.2} stroke={color} strokeWidth={7} strokeLinejoin="round" />
      {hi && <line x1={x} y1={y} x2={x} y2={y - A} stroke={AMB} strokeWidth={14} strokeLinecap="round" />}
      <path d={`M${x} ${y - 26} L${x + 26} ${y - 26} L${x + 26} ${y}`} fill="none" stroke={INK} strokeWidth={4} />
      <text x={x - 20} y={y - A / 2} textAnchor="end" dominantBaseline="central" fontSize={50} fontWeight={900} fill={INK}>{labs[0]}</text>
      <text x={x + B / 2} y={y + 42} textAnchor="middle" dominantBaseline="central" fontSize={50} fontWeight={900} fill={INK}>{labs[1]}</text>
      <text x={x + B / 2 + 30} y={y - A / 2 - 30} textAnchor="start" dominantBaseline="central" fontSize={50} fontWeight={900} fill={INK}>{labs[2]}</text>
      {cross && <path d={`M${x + B + 70} ${y - A / 2 - 40} l70 70 m0 -70 l-70 70`} stroke={RED} strokeWidth={12} strokeLinecap="round" />}
    </svg>
  );
};
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number) => ({ start: L(scene, i, 0.15), end: i < 5 ? L(scene, i + 1, 0) : undefined });
  const fl = pulse01(f, L(scene, 1, 0.5), L(scene, 1, 0.9));
  const fb = pulse01(f, L(scene, 5, 0.3), L(scene, 5, 0.8));
  return (
    <>
      <ZFig v={MAIN} clip={false} bands={() => null} marks={(u) => (
        <>
          <Rects u={u} w={6} op={0.55} fo={0.04} />
          <PatchFill u={u} start={-99} fo={0.3} />
          <Poly u={u} p={FLAT} stroke={FLATC} sw={16} start={-99} op={fl} />
          <Seg u={u} a={PA} b={PB} color={RED} w={16} start={L(scene, 1, 0.5)} end={L(scene, 2, 0)} dur={6} />
          {fb > 0 && <Seg u={u} a={FF} b={PB} color={RED} w={10 + 18 * fb} start={L(scene, 5, 0.3)} end={L(scene, 5, 0.95)} dur={4} />}
          <Dot u={u} p={FF} r={9} start={L(scene, 5, 0.3)} />
        </>
      )} />
      <Card x={RX} y={130} w={920} {...c(0)} color={RED} size={50}><Tex tex={T`x=2:\ 56-4\cdot2=48`} size={54} /><div style={{ fontSize: 40, color: RED, marginTop: 6 }}>not a choice</div></Card>
      <Card x={RX} y={130} w={920} {...c(1)} color={RED} size={46}><Tex tex={T`56-8\cdot\dfrac{4\sqrt3}{3}=56-\dfrac{32\sqrt3}{3}`} size={50} /><div style={{ fontSize: 40, color: RED, marginTop: 6 }}>each side taken away twice</div></Card>
      <Card x={RX} y={130} w={920} {...c(2)} color={RED} size={46}><Tex tex={T`56-4\cdot2\sqrt3=56-8\sqrt3`} size={52} /></Card>
      <Tri x={1100} y={760} a={2} b={2 * S3} s={90} labs={['2', '2√3', '4']} start={L(scene, 2, 0.4)} end={L(scene, 3, 0)} cross />
      <Card x={RX} y={130} w={920} {...c(3)} color={RED} size={46}><Tex tex={T`56-4\cdot\sqrt3=56-4\sqrt3`} size={52} /></Card>
      <Tri x={1100} y={760} a={1} b={S3} s={150} labs={['1', '√3', '2']} start={L(scene, 3, 0.4)} end={L(scene, 4, 0)} cross />
      <Card x={RX} y={130} w={920} {...c(4)} color={OK} size={46}><Tex tex={T`\dfrac{x}{2}<2<x`} size={58} /><div style={{ fontSize: 40, color: C.muted, marginTop: 6 }}>2 is across from the 60° angle</div></Card>
      <Tri x={1100} y={760} a={2} b={1.1547} s={150} labs={['2', 'x/2', 'x']} start={L(scene, 4, 0.5)} end={L(scene, 5, 0)} hi />
      <Card x={RX} y={130} w={920} {...c(5)} color={RED} size={46}><Tex tex={T`\dfrac{x}{2}=\dfrac{2\sqrt3}{3}`} size={52} /><div style={{ marginTop: 6 }}><Tex tex={T`56-4\cdot\dfrac{2\sqrt3}{3}=56-\dfrac{8\sqrt3}{3}`} size={48} /></div></Card>
    </>
  );
};

// ============================================================ variant
const TILT2: Pt[] = [q(3.889, 6.01), q(6.01, 3.889), q(-3.889, -6.01), q(-6.01, -3.889)];
const FLAT2: Pt[] = [q(7, 1.5), q(-7, 1.5), q(-7, -1.5), q(7, -1.5)];
const V_A = q(-0.621, 1.5), V_B = q(3.621, 1.5), V_C = q(0.621, -1.5), V_D = q(-3.621, -1.5), V_F = q(0.621, 1.5);
const OUT2: Pt[] = [q(7, 1.5), q(7, -1.5), V_C, q(-3.889, -6.01), q(-6.01, -3.889), V_D, q(-7, -1.5), q(-7, 1.5), V_A, q(3.889, 6.01), q(6.01, 3.889), V_B];
const VQ = (T2: Pt[]) => (
  <>
    <Poly u={1} p={FLAT2} start={-99} />
    <Poly u={1} p={T2} start={-99} />
  </>
);
void VQ;
const VFig: React.FC<{ u: number; w?: number; labs?: boolean }> = ({ u, w = 7, labs = true }) => (
  <>
    <Poly u={u} p={FLAT2} fill={FLATC} fo={0.06} stroke={FLATC} sw={w} start={-99} />
    <Poly u={u} p={TILT2} fill={VIO} fo={0.06} stroke={VIO} sw={w} start={-99} />
    {labs && (
      <>
        <Tx u={u} p={q(4.6, -2.15)} t="14" size={56} color={FLATC} start={-99} />
        <Tx u={u} p={q(7.5, 0)} t="3" size={56} color={FLATC} start={-99} anchor="start" />
        <Arc u={u} c={V_B} a={q(6, 1.5)} b={q(5, 2.5)} r={40} start={-99} />
        <Tx u={u} p={q(4.75, 1.95)} t="45°" size={50} start={-99} anchor="start" />
      </>
    )}
  </>
);
const VText: React.FC<{ x: number; y: number; w: number; size: number }> = ({ x, y, w, size }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Two <b>3 by 14</b> rectangles have the same center, and their long sides make a <b>45° angle</b>. What is the perimeter of the shape they cover together?
  </div>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VText x={930} y={120} w={940} size={44} />
    <ZFig v={VARV} clip={false} bands={() => null} marks={(u) => <VFig u={u} />} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VText x={80} y={130} w={1100} size={40} />
    <ZFig v={{ tx: 460, ty: 650, s: 0.4 }} clip={false} bands={() => null} marks={(u) => <VFig u={u} />} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, L(scene, 1, 0), 24);
  const VZ = { tx: 460, ty: 450, s: 1.1 };
  const v = lerpV(lerpV(VARV, VZ, z), VARV, ease(f, L(scene, 3, 0), 24));
  const ok = L(scene, 3, 0);
  return (
    <>
      <ZFig v={v} clip={f >= L(scene, 1, 0) && f < L(scene, 3, 0)} bands={(u) => <VFig u={u} w={5} labs={false} />} marks={(u) => (
        <>
          <Poly u={u} p={[V_A, V_B, V_C, V_D]} fill={AMB} fo={0.3} start={L(scene, 1, 0.1)} />
          <Poly u={u} p={[V_C, V_F, V_B]} fill={VIO} fo={0.3} start={L(scene, 1, 0.4)} />
          <Seg u={u} a={V_C} b={V_F} color={INK} w={7} dash start={L(scene, 1, 0.4)} dur={12} />
          <RightMark u={u} c={V_F} a={V_C} b={V_B} s={26} start={L(scene, 1, 0.55)} />
          <Tx u={u} p={[V_C[0] - 35, (V_C[1] + V_F[1]) / 2]} t="3" size={56} start={L(scene, 1, 0.65)} end={L(scene, 3, 0)} />
          <Tx u={u} p={[(V_F[0] + V_B[0]) / 2, V_F[1] - 40]} t="3" size={56} start={L(scene, 1, 0.75)} end={L(scene, 3, 0)} />
          <Arc u={u} c={V_B} a={[V_B[0] - 100, V_B[1]]} b={[V_B[0] - 70.7, V_B[1] + 70.7]} r={50} start={L(scene, 1, 0.8)} end={L(scene, 3, 0)} />
          <Tx u={u} p={[V_B[0] - 130, V_B[1] + 45]} t="45°" size={44} start={L(scene, 1, 0.85)} end={L(scene, 3, 0)} />
          <Outline u={u} p={OUT2} color={GRN} w={14} k={ease(f, ok + 4, 30)} />
        </>
      )} />
      <Row x={RX} y={130} tex={T`2(14+3)=34`} start={L(scene, 0, 0.3)} size={56} />
      <Row x={RX} y={240} tex={T`34+34=68`} start={L(scene, 0, 0.7)} size={56} />
      <Row x={RX} y={370} tex={T`\sqrt{3^2+3^2}=3\sqrt2`} start={L(scene, 2, 0.2)} size={56} />
      <Row x={RX} y={480} tex={T`4\cdot3\sqrt2=12\sqrt2`} start={L(scene, 2, 0.6)} size={56} />
      <Row x={RX} y={600} tex={T`68-12\sqrt2`} start={L(scene, 3, 0.35)} size={68} box={OK} />
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <ZFig v={MAIN} clip={false} bands={() => null} marks={(u) => (
        <>
          <Rects u={u} w={6} op={0.6} fo={0.04} />
          <PatchFill u={u} start={L(scene, 0, 0.5)} fo={0.3} />
          {SIDES.map(([a, b], i) => <Seg key={i} u={u} a={a} b={b} color={RED} w={12} dash start={L(scene, 0, 0.55 + 0.05 * i)} dur={8} />)}
          <Outline u={u} p={OUT} color={GRN} w={15} k={ease(f, L(scene, 0, 0.3), 30)} />
          <DArrow u={u} a={q(4.2, -1)} b={q(4.2, 1)} start={L(scene, 1, 0.25)} />
          <Tx u={u} p={q(4.65, 0)} t="2" size={60} start={L(scene, 1, 0.35)} anchor="start" />
          <Tx u={u} p={q(2.4, -1.95)} t="x > 2" size={52} color={RED} start={L(scene, 1, 0.55)} anchor="start" />
        </>
      )} />
      <Chip x={RX} y={250} start={L(scene, 0, 0.35)} color={GRN} size={56}>perimeter + perimeter</Chip>
      <Chip x={RX} y={350} start={L(scene, 0, 0.5)} color={RED} size={56}>− sides of the overlap</Chip>
      <Chip x={RX} y={560} start={L(scene, 1, 0.5)} color={VIO} size={56}>slanted is longer than straight</Chip>
      <SignOff start={L(scene, 2, 0.5)} text="See you at the next one!" />
    </>
  );
};
