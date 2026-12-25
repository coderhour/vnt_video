import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  AMB, ALLKITES, Badge, Card, ChoicePills, Chime, Chip, Dot, endOf, Fig, finD, GRN, HatchDef, Hl, INK, KITES, L, Lbl, MAINV, MM, NEVER, NL, OK, O, Path, PIN_D, Poly, polar, polyD, R, RED, Row, rot, S3,
  SLICE_ANG, SMALL12, SMALL9, STAR, sectorD, Seg, T, Ticks, TICK, TIPS, TRI, triAt, TurnArrow, Tx, VARK, VARV, VIO, WEDGE_ANG, mp, win, type Pt, Ap, Bp, Cp, TA, TB, TC, END,
} from './parts';

const RX = 1000;
const GREY = '#9aa1b2';
const PALE = '#d7f3e6';
const AP = [Ap, Bp, Cp];

/** Three slices (corner arcs), each drawn only when its start frame has come. */
const Slices: React.FC<{ u: number; start: (i: number) => number; fo?: number; end?: number }> = ({ u, start, fo = 0.45, end }) => (
  <>
    {SLICE_ANG.map(([a, b], i) => <Path key={i} u={u} d={sectorD(a, b)} fill={AMB} fo={fo} stroke={AMB} sw={5} start={start(i)} end={end} />)}
  </>
);
const Tris: React.FC<{ u: number; t?: number; startOp?: number; endOp?: number; sw?: number }> = ({ u, t, startOp = 1, endOp = 1, sw = 7 }) => (
  <>
    <Poly u={u} p={TRI} fill={GRN} fo={0.08 * startOp} stroke={GRN} sw={sw} start={-99} op={startOp} />
    <Poly u={u} p={END} fill={VIO} fo={0.08 * endOp} stroke={VIO} sw={sw} start={-99} op={endOp} />
    {t !== undefined && <Poly u={u} p={triAt(t)} fill={GRN} fo={0.25} stroke={GRN} sw={sw + 2} start={-99} />}
  </>
);
const TrapChip: React.FC<{ y: number; start: number; end?: number; tex: string; letter: string }> = ({ y, start, end, tex, letter }) => (
  <Chip x={RX} y={y} start={start} end={end} color={RED} size={60}>
    {letter}: <Tex tex={tex} size={56} color={RED} /> ✗
  </Chip>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, L(scene, 0, 0.1), Math.round(scene.lines[0].frames * 0.75));
  const t = 60 * k;
  return (
    <>
      <Fig v={MAINV}>
        {(u) => (
          <>
            <Poly u={u} p={TRI} stroke={GRN} sw={6} dash start={-99} op={0.7} />
            <Poly u={u} p={triAt(t)} fill={GRN} fo={0.3} stroke={GRN} sw={9} start={-99} />
            <Dot u={u} p={O} r={11} start={-99} />
            <TurnArrow u={u} r={225} a0={-5} k={k} />
            <Tx u={u} p={polar(300, 8)} t="60°" size={54} start={L(scene, 0, 0.5)} />
          </>
        )}
      </Fig>
      <Chip x={RX + 40} y={250} start={L(scene, 1, 0.1)} color={VIO} size={64}>MORE than double</Chip>
      <Chip x={RX + 40} y={400} start={L(scene, 1, 0.45)} color={GRN} size={64}>LESS than double</Chip>
      <Lbl x={RX + 700} y={150} start={L(scene, 1, 0.1)} size={190} color={RED} w={0}>?</Lbl>
    </>
  );
};

// ============================================================ question
const QText: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; hl?: boolean; w?: number; size?: number; x?: number; y?: number }> = ({ scene, hl = true, w = 940, size = 44, x = 930, y = 90 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      An equilateral triangle with <Hl on={h(0, 0.55)}>side length 6</Hl> is <Hl on={h(0, 0.85)}>turned 60° about its center</Hl>.{' '}
      <Hl on={h(1, 0.15)}>What is the area of the region swept out by the triangle as it turns?</Hl>
    </div>
  );
};
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pill = [0.12, 0.3, 0.48, 0.66, 0.86].map((t, i) => L(scene, i < 2 ? 2 : i < 4 ? 3 : 4, i === 0 || i === 2 ? 0.15 : i === 1 || i === 3 ? 0.6 : 0.3) + 0 * t);
  const k = ease(f, L(scene, 0, 0.7), 40);
  return (
    <>
      <QText scene={scene} y={110} />
      <Fig v={{ tx: 430, ty: 470, s: 0.8 }}>
        {(u) => (
          <>
            <Poly u={u} p={TRI} fill={GRN} fo={0.2} stroke={GRN} sw={9} start={-99} />
            <Tx u={u} p={[MM[0] - 44, MM[1] - 26]} t="6" size={64} color={GRN} start={L(scene, 0, 0.55)} />
            <Dot u={u} p={O} r={11} start={L(scene, 0, 0.9)} />
            <TurnArrow u={u} r={225} a0={-5} k={k} />
            <Tx u={u} p={polar(285, 25)} t="60°" size={54} start={L(scene, 0, 0.9)} />
          </>
        )}
      </Fig>
      <ChoicePills x={930} y={480} start={(i) => pill[i]} w={400} size={48} cols={2} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.45), b = L(scene, 0, 0.8);
  const fwd = ease(f, a, 40);
  const back = ease(f, b, 40);
  const t = 15 * (fwd - back);
  const trailO = 1 - ease(f, b, 30);
  const trail = [0, 3, 6, 9, 12].filter((x) => x <= t);
  const g = Math.sin(Math.min(1, Math.max(0, (f - L(scene, 1, 0.15)) / 40)) * Math.PI);
  return (
    <>
      <Fig v={MAINV}>
        {(u) => (
          <>
            {trail.map((x) => <Poly key={x} u={u} p={triAt(x)} fill={AMB} fo={0.14 * trailO} stroke={AMB} sw={3} start={-99} op={trailO} />)}
            <Poly u={u} p={triAt(t)} fill={GRN} fo={0.25} stroke={GRN} sw={9} start={-99} />
            <Dot u={u} p={O} r={11 + 5 * g} start={-99} ring={g > 0.2} />
            <Tx u={u} p={[MM[0] - 44, MM[1] - 26]} t="6" size={64 + 14 * g} color={GRN} start={L(scene, 1, 0.1)} />
            <TurnArrow u={u} r={225} a0={-5} k={ease(f, L(scene, 1, 0.3), 25)} />
            <Tx u={u} p={polar(285, 25)} t="60°" size={54} start={L(scene, 1, 0.35)} />
            <Tx u={u} p={[22, 36]} t="O" size={50} start={L(scene, 1, 0.55)} />
          </>
        )}
      </Fig>
      <Chip x={RX + 40} y={200} start={L(scene, 1, 0.1)} color={GRN} size={72}>side 6</Chip>
      <Chip x={RX + 40} y={330} start={L(scene, 1, 0.3)} color={INK} size={72}>turn 60°</Chip>
      <Chip x={RX + 40} y={460} start={L(scene, 1, 0.65)} color={VIO} size={72}>painted area = ?</Chip>
    </>
  );
};

// ============================================================ try
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QText scene={scene} hl={false} x={80} y={135} w={1150} size={40} />
    <Fig v={{ tx: 330, ty: 650, s: 0.5 }}>{(u) => <Poly u={u} p={TRI} fill={GRN} fo={0.2} stroke={GRN} sw={9} start={-99} />}</Fig>
    <ChoicePills x={560} y={420} start={() => -99} w={350} size={48} cols={2} />
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-corner
export const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sq = (c: number) => `M${MM[0] + 28 * 0.5} ${MM[1] - 28 * 0.866} l${28 * 0.866} ${28 * 0.5} l${-28 * 0.5} ${28 * 0.866}`.replace('', '') + `${c * 0}`;
  return (
  <>
    <Fig v={MAINV}>
      {(u) => (
        <>
          <Poly u={u} p={TRI} fill={GRN} fo={0.1} stroke={GRN} sw={8} start={-99} />
          <Poly u={u} p={[O, TA, MM]} fill={AMB} fo={0.45} stroke={AMB} sw={5} start={L(scene, 1, 0.3)} />
          <Seg u={u} a={O} b={TA} color={INK} w={7} dash start={L(scene, 0, 0.3)} />
          <Seg u={u} a={O} b={MM} color={INK} w={7} start={L(scene, 1, 0.1)} />
          <Dot u={u} p={O} r={11} start={-99} />
          <Tx u={u} p={[26, 34]} t="O" size={48} start={-99} />
          <Tx u={u} p={[34, -190]} t="?" size={70} color={RED} start={L(scene, 0, 0.5)} end={L(scene, 3, 0.1)} />
          <path d={sq(0)} fill="none" stroke={INK} strokeWidth={4 * u} opacity={win(f, L(scene, 1, 0.55))} />
          <Tx u={u} p={[-42, -78]} t="60°" size={48} color={VIO} start={L(scene, 1, 0.6)} />
          <Tx u={u} p={[-24, -286]} t="30°" size={48} color={VIO} start={L(scene, 1, 0.7)} />
          <Tx u={u} p={[-110, -238]} t="3" size={56} color={AMB} start={L(scene, 2, 0.2)} />
          <Tx u={u} p={[-85, -4]} t="√3" size={50} color={INK} start={L(scene, 2, 0.5)} />
          <Seg u={u} a={O} b={TB} color={INK} w={6} dash start={L(scene, 3, 0.55)} />
          <Seg u={u} a={O} b={TC} color={INK} w={6} dash start={L(scene, 3, 0.7)} />
          <Tx u={u} p={[30, -190]} t="2√3" size={54} color={VIO} start={L(scene, 3, 0.3)} />
        </>
      )}
    </Fig>
    <Row x={RX} y={170} start={L(scene, 2, 0.15)} tex={T`6 \div 2 = 3`} size={64} />
    <Row x={RX} y={290} start={L(scene, 2, 0.55)} tex={T`3 \div \sqrt3 = \sqrt3`} size={64} />
    <Row x={RX} y={430} start={L(scene, 3, 0.3)} tex={T`\text{corner to } O = 2\sqrt3`} size={64} box={OK} />
  </>
  );
};

// ============================================================ sol1-slices
export const SlicesScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k0 = ease(f, L(scene, 0, 0.1), Math.round(scene.lines[0].frames * 0.7));
  const g = Math.min(1, Math.max(0, (f - L(scene, 1, 0.05)) / (scene.lines[1].frames * 0.85)));
  const sm = (x: number) => x * x * (3 - 2 * x);
  const t = f < L(scene, 1, 0) ? 60 * k0 : g < 0.3 ? 60 * (1 - sm(g / 0.3)) : 60 * sm((g - 0.3) / 0.7);
  const circ = ease(f, L(scene, 1, 0.1), 16);
  const corners = [TA, TB, TC].map((p) => rot(p, t));
  const a = 60 * k0;
  return (
    <>
      <Fig v={MAINV}>
        {(u) => (
          <>
            {f < L(scene, 3, 0) && <path d={sectorD(90, 90 + Math.max(0.01, a))} fill={AMB} fillOpacity={0.45} stroke={AMB} strokeWidth={5 * u} />}
            <Slices u={u} start={(i) => (i === 0 ? L(scene, 3, 0.05) : L(scene, 3, 0.1 + 0.15 * i))} />
            <Poly u={u} p={TRI} stroke={GRN} sw={5} dash start={-99} op={0.7} />
            <Poly u={u} p={triAt(t)} fill={GRN} fo={0.22} stroke={GRN} sw={9} start={-99} />
            <circle r={R} fill="none" stroke={INK} strokeWidth={5 * u} strokeDasharray={`${16 * u} ${11 * u}`} opacity={circ * 0.8} />
            {f < L(scene, 2, 0) && <Seg u={u} a={O} b={rot(TA, t)} color={INK} w={6} start={-99} />}
            {corners.map((p, i) => <Dot key={i} u={u} p={p} r={13} color={VIO} start={L(scene, 1, 0.3)} />)}
            <Dot u={u} p={O} r={11} start={-99} />
          </>
        )}
      </Fig>
      <Row x={RX} y={150} start={L(scene, 2, 0.45)} tex={T`\pi (2\sqrt3)^2 = 12\pi`} size={68} />
      <Row x={RX} y={290} start={L(scene, 3, 0.15)} tex={T`60^\circ \times 3 = 180^\circ`} size={68} />
      <Row x={RX} y={430} start={L(scene, 3, 0.55)} tex={T`\dfrac12 \times 12\pi = 6\pi`} size={72} box={OK} />
    </>
  );
};

// ============================================================ sol1-gaps
const reach = (t: number) => (S3 * 100) / Math.cos(((170 - 150 - t) * Math.PI) / 180);
export const Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = ease(f, L(scene, 1, 0), 24);
  const v = { tx: 500 + 220 * z, ty: 474 - 24 * z, s: 1 + 0.5 * z };
  const k2 = ease(f, L(scene, 2, 0.12), Math.round(scene.lines[2].frames * 0.8));
  const t = f < L(scene, 2, 0) ? 0 : f < L(scene, 3, 0) ? 60 * k2 : 60;
  const r = reach(t);
  const dot = polar(r, 170);
  const m = rot(MM, t);
  const barO = win(f, L(scene, 2, 0.1), L(scene, 3, 0));
  const fz = 1 - 0.7 * z;
  return (
    <>
      <Fig v={v} clip>
        {(u) => (
          <>
            {WEDGE_ANG.map(([a, b], i) => (
              <Path key={i} u={u} d={sectorD(a, b)} fill={VIO} fo={0.16} stroke={VIO} sw={5} dash start={L(scene, 0, 0.1 + 0.15 * i)} op={i === 0 ? 1 : fz} />
            ))}
            {[0, 1, 2].map((i) => i > 0 && <Tx key={i} u={u} p={polar(280, 240 + 120 * (i - 1) + 30)} t="?" size={90} color={VIO} start={L(scene, 0, 0.3 + 0.15 * i)} end={L(scene, 1, 0.3)} />)}
            <Tx u={u} p={polar(280, 180)} t="?" size={90} color={VIO} start={L(scene, 0, 0.3)} end={L(scene, 1, 0.3)} />
            <Poly u={u} p={TRI} fill={GRN} fo={f < L(scene, 2, 0) ? 0.14 : 0.04} stroke={GRN} sw={7} dash={f >= L(scene, 2, 0)} start={-99} />
            {f >= L(scene, 3, 0) && <Poly u={u} p={END} fill={VIO} fo={0.1} stroke={VIO} sw={7} start={-99} />}
            {f >= L(scene, 2, 0) && f < L(scene, 3, 0) && <Poly u={u} p={triAt(t)} fill={VIO} fo={0.1} stroke={VIO} sw={8} start={-99} />}
            <Seg u={u} a={O} b={polar(R, 170)} color={INK} w={5} dash start={L(scene, 1, 0.3)} />
            <Dot u={u} p={O} r={10} start={-99} />
            {f >= L(scene, 2, 0) && <Dot u={u} p={m} r={13} color={AMB} start={L(scene, 2, 0)} ring />}
            {f >= L(scene, 1, 0.55) && <Dot u={u} p={dot} r={14} color={RED} start={L(scene, 1, 0.55)} />}
            {f >= L(scene, 3, 0.1) && <Dot u={u} p={polar(reach(0), 170)} r={11} color={GREY} start={L(scene, 3, 0.1)} />}
          </>
        )}
      </Fig>
      <div style={{ position: 'absolute', left: 1230, top: 560, opacity: barO }}>
        <div style={{ fontSize: 48, fontWeight: 800, marginBottom: 10 }}>reach</div>
        <div style={{ width: 460, height: 40, borderRadius: 20, background: C.line }}>
          <div style={{ width: (r - 120) * 4, height: 40, borderRadius: 20, background: VIO }} />
        </div>
      </div>
      <Lbl x={1230} y={440} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} size={48} color={AMB}>middle of the side</Lbl>
      <Lbl x={1230} y={470} start={L(scene, 3, 0.2)} size={52} color={VIO}>start or end: farther</Lbl>
    </>
  );
};

// ============================================================ sol1-star
export const StarScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cnt = SMALL12.filter((_, i) => f >= L(scene, 1, 0.4 + 0.045 * i)).length;
  const l2 = L(scene, 2, 0);
  const out = (p: Pt, d: number): Pt => [p[0] + polar(d, 150)[0], p[1] + polar(d, 150)[1]];
  const at3 = (t: number): Pt => [TA[0] + (TB[0] - TA[0]) * t, TA[1] + (TB[1] - TA[1]) * t];
  return (
    <>
      <Fig v={MAINV}>
        {(u) => (
          <>
            <Poly u={u} p={TRI} fill={GRN} fo={0.1} stroke={GRN} sw={6} start={-99} />
            <Poly u={u} p={END} fill={VIO} fo={0.1} stroke={VIO} sw={6} start={-99} />
            {SMALL12.map((p, i) => <Poly key={i} u={u} p={p} fill={i < 6 ? AMB : VIO} fo={0.3} stroke={INK} sw={3} start={L(scene, 1, 0.4 + 0.045 * i)} />)}
            <Poly u={u} p={SMALL12[6]} fill={VIO} fo={0.4} stroke={INK} sw={5} start={l2} />
            {SMALL12.slice(6).map((p, i) => <Poly key={i} u={u} p={p} fill={VIO} fo={0.5} stroke={VIO} sw={7} start={L(scene, 1, 0.05)} end={l2} />)}
            <Path u={u} d={polyD(STAR)} stroke={INK} sw={13} start={L(scene, 0, 0.35)} />
            <Ticks u={u} a={TA} b={TB} at={[1 / 3, 2 / 3]} start={L(scene, 1, 0.05)} end={L(scene, 2, 0)} len={22} />
            {[1 / 6, 1 / 2, 5 / 6].map((t, i) => <Tx key={i} u={u} p={out(at3(t), 48)} t="2" size={52} color={RED} start={L(scene, 1, 0.1 + 0.08 * i)} end={L(scene, 2, 0)} />)}
            <Tx u={u} p={[200, -300]} t="side 2" size={50} start={L(scene, 2, 0.1)} end={L(scene, 3, 0)} />
            {TIPS.map((p, i) => <Seg key={i} u={u} a={O} b={p} color={INK} w={5} start={L(scene, 3, 0.05 + 0.04 * i)} dur={8} />)}
            {KITES.map((p, i) => <Poly key={i} u={u} p={p} fill={VIO} fo={0.45} stroke={VIO} sw={5} start={L(scene, 3, 0.4 + 0.08 * i)} />)}
            <Dot u={u} p={O} r={10} start={-99} />
          </>
        )}
      </Fig>
      <Lbl x={RX + 40} y={110} start={L(scene, 1, 0.4)} end={l2} size={96} color={INK}>{cnt}</Lbl>
      <Chip x={RX + 20} y={290} start={L(scene, 1, 0.1)} end={l2} color={VIO} size={48}>6 matching tips, so 3 equal parts</Chip>
      <Row x={RX} y={400} start={L(scene, 1, 0.3)} end={l2} tex={T`6 \div 3 = 2`} size={64} />
      <Row x={RX} y={150} start={L(scene, 2, 0.25)} tex={T`\dfrac{\sqrt3}{4} \times 2^2 = \sqrt3`} size={60} />
      <Row x={RX} y={340} start={L(scene, 2, 0.6)} tex={T`12 \times \sqrt3 = 12\sqrt3`} size={64} />
      <Row x={RX} y={490} start={L(scene, 3, 0.45)} tex={T`12\sqrt3 \div 2 = 6\sqrt3`} size={68} box={OK} />
    </>
  );
};

// ============================================================ sol1-answer
export const Answer: SceneComponent = ({ scene }) => (
  <>
    <Fig v={MAINV}>
      {(u) => (
        <>
          <Slices u={u} start={(i) => L(scene, 0, 0.05 + 0.08 * i)} fo={0.5} />
          {KITES.map((p, i) => <Poly key={i} u={u} p={p} fill={VIO} fo={0.4} stroke={VIO} sw={5} start={L(scene, 0, 0.3 + 0.06 * i)} />)}
          <Path u={u} d={PIN_D} fill={GRN} fo={0.3} stroke={GRN} sw={13} start={L(scene, 0, 0.55)} />
          <Dot u={u} p={O} r={10} start={-99} />
        </>
      )}
    </Fig>
    <Row x={RX + 40} y={220} start={L(scene, 0, 0.6)} tex={T`6\sqrt3 + 6\pi`} size={104} box={OK} />
    <Badge x={RX + 340} y={560} value="B" start={L(scene, 0, 0.8)} size={130} />
    <Chime start={endOf(scene, 0)} />
  </>
);

// ============================================================ sol1-guess
export const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  return (
    <>
      <Fig v={MAINV}>
        {(u) => (
          <>
            <Poly u={u} p={TRI} fill={GRN} fo={0.12} stroke={GRN} sw={8} start={-99} />
            {SMALL9.map((p, i) => <Poly key={i} u={u} p={p} fill={i % 2 ? AMB : GRN} fo={0.3} stroke={INK} sw={3} start={L(scene, 0, 0.1 + 0.05 * i)} />)}
            {SMALL9.map((p, i) => {
              const c: Pt = [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
              return <Tx key={i} u={u} p={c} t={String(i + 1)} size={48} start={L(scene, 0, 0.1 + 0.05 * i)} end={l1} />;
            })}
          </>
        )}
      </Fig>
      <Row x={RX} y={90} start={L(scene, 0, 0.5)} tex={T`9\sqrt3`} size={64} />
      <Row x={RX} y={180} start={L(scene, 0, 0.85)} tex={T`2 \times 9\sqrt3 = 18\sqrt3`} size={60} />
      <Row x={RX} y={290} start={L(scene, 1, 0.1)} tex={T`6\sqrt3 + 6\pi \;?\; 18\sqrt3`} size={58} />
      <Row x={RX} y={380} start={L(scene, 1, 0.8)} tex={T`6\pi \;?\; 12\sqrt3`} size={58} />
      <Row x={RX} y={490} start={L(scene, 2, 0.2)} tex={T`\pi < 2\sqrt3`} size={76} box={OK} />
      <Row x={RX} y={625} start={L(scene, 2, 0.35)} tex={T`3.14\ldots < 3.46\ldots`} size={50} />
      <Chip x={RX} y={725} start={L(scene, 2, 0.6)} color={OK} solid size={60}>LESS than double</Chip>
      <Chime start={endOf(scene, 2)} />
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

// ============================================================ sol2-start
export const Start2: SceneComponent = ({ scene }) => (
  <>
    <Fig v={MAINV}>
      {(u) => (
        <>
          <Poly u={u} p={TRI} fill={GRN} fo={0.2} stroke={GRN} sw={9} start={-99} />
          {[0, 1, 2].map((i) => <Path key={i} u={u} d={finD(i)} fill={AMB} fo={0.55} stroke={AMB} sw={6} start={L(scene, 1, 0.35 + 0.22 * i)} />)}
          <Dot u={u} p={O} r={10} start={-99} />
        </>
      )}
    </Fig>
    <Row x={405} y={524} start={L(scene, 1, 0.1)} tex={T`9\sqrt3`} size={80} />
    <Chip x={RX + 40} y={250} start={L(scene, 1, 0.3)} color={GRN} size={64}>start: 9√3</Chip>
    <Chip x={RX + 40} y={390} start={L(scene, 1, 0.6)} color={AMB} size={64}>new paint: 3 fins</Chip>
  </>
);

// ============================================================ sol2-fin
export const Fin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grey = ease(f, L(scene, 2, 0.55), 12);
  const tipC: Pt = [-200 - 25, -115];
  void tipC;
  const half: Pt[] = [Ap, MM, NL];
  const HLp = mp(-1, S3);
  return (
    <>
      <Fig v={{ tx: 720, ty: 677, s: 1.6 }} clip>
        {(u) => (
          <>
            <Poly u={u} p={TRI} fill={GRN} fo={0.06} stroke={GRN} sw={6} start={-99} />
            <Poly u={u} p={END} fill={VIO} fo={0.04} stroke={VIO} sw={6} start={-99} />
            <Path u={u} d={sectorD(90, 150)} fill={AMB} fo={0.4} stroke={AMB} sw={5} start={L(scene, 0, 0.1)} />
            <Poly u={u} p={[O, TA, MM]} fill={GREY} fo={0.15 + 0.4 * grey} stroke={GREY} sw={6} start={L(scene, 1, 0.3)} />
            <Poly u={u} p={half} fill={VIO} fo={0.5} stroke={VIO} sw={5} start={L(scene, 3, 0.3)} />
            <Poly u={u} p={[Ap, HLp, NL]} stroke={VIO} sw={3} start={L(scene, 3, 0.3)} dash />
            <Dot u={u} p={O} r={9} start={-99} />
            <Tx u={u} p={[26, 36]} t="O" size={50} start={-99} />
            <Tx u={u} p={[0, -380]} t="A" size={50} start={L(scene, 0, 0.3)} />
            <Tx u={u} p={[-330, -195]} t="A′" size={50} start={L(scene, 0, 0.4)} />
            <Tx u={u} p={[-175, -105]} t="M" size={50} start={L(scene, 1, 0.45)} />
            <Tx u={u} p={[-228, 14]} t="" size={50} start={-99} />
            <Tx u={u} p={[-45, -140]} t="−" size={100} color={RED} start={L(scene, 2, 0.6)} end={L(scene, 3, 0)} />
          </>
        )}
      </Fig>
      <Row x={1250} y={130} start={L(scene, 0, 0.55)} tex={T`\dfrac{6\pi}{3} = 2\pi`} size={64} />
      <Row x={1250} y={330} start={L(scene, 2, 0.25)} tex={T`\dfrac{9\sqrt3}{6} = \dfrac{3\sqrt3}{2}`} size={60} />
      <Row x={1250} y={530} start={L(scene, 3, 0.45)} tex={T`+\;\dfrac{\sqrt3}{2}`} size={64} />
      {/* inset 1: the big triangle cut in 6 */}
      <Fig v={{ tx: 1620, ty: 690, s: 0.42 }}>
        {(u) => (
          <g opacity={win(f, L(scene, 1, 0.3), L(scene, 3, 0))}>
            <Poly u={u} p={TRI} fill={GRN} fo={0.08} stroke={GRN} sw={7} start={-99} />
            {[TA, TB, TC, MM, [0, S3 * 100] as Pt, [150, -S3 * 50] as Pt].map((p, i) => <line key={i} x1={0} y1={0} x2={p[0]} y2={p[1]} stroke={INK} strokeWidth={5 * u} />)}
            <Poly u={u} p={[O, TA, MM]} fill={AMB} fo={0.7} stroke={AMB} sw={4} start={-99} />
          </g>
        )}
      </Fig>
      {/* inset 2: the tip cut in half */}
      <Fig v={{ tx: 1620 + 200 * 0.9, ty: 640 + 115 * 0.9, s: 0.9 }}>
        {(u) => (
          <g opacity={win(f, L(scene, 3, 0.3))}>
            <Poly u={u} p={[Ap, HLp, NL]} fill={VIO} fo={0.1} stroke={INK} sw={6} start={-99} />
            <Poly u={u} p={half} fill={VIO} fo={0.5} stroke={INK} sw={4} start={-99} />
            <Seg u={u} a={Ap} b={MM} color={INK} w={6} start={-99} />
          </g>
        )}
      </Fig>
    </>
  );
};

// ============================================================ sol2-total
export const Total: SceneComponent = ({ scene }) => (
  <>
    <Fig v={MAINV}>
      {(u) => (
        <>
          <Poly u={u} p={TRI} fill={GRN} fo={0.2} stroke={GRN} sw={8} start={-99} />
          {[0, 1, 2].map((i) => <Path key={i} u={u} d={finD(i)} fill={AMB} fo={0.5} stroke={AMB} sw={5} start={-99} />)}
          <Path u={u} d={PIN_D} fill={GRN} fo={0.12} stroke={GRN} sw={13} start={L(scene, 1, 0.5)} />
          <Dot u={u} p={O} r={10} start={-99} />
        </>
      )}
    </Fig>
    <Row x={RX} y={80} start={L(scene, 0, 0.25)} tex={T`2\pi - \dfrac{3\sqrt3}{2} + \dfrac{\sqrt3}{2} = 2\pi - \sqrt3`} size={52} />
    <Row x={RX} y={260} start={L(scene, 0, 0.7)} tex={T`3 \times (2\pi - \sqrt3) = 6\pi - 3\sqrt3`} size={52} />
    <Row x={RX} y={390} start={L(scene, 1, 0.4)} tex={T`9\sqrt3 + 6\pi - 3\sqrt3 = 6\sqrt3 + 6\pi`} size={52} box={OK} />
    <Card x={980} y={560} w={900} start={L(scene, 2, 0.5)} size={42} color={VIO}>Know the start? Add the new pieces.</Card>
    <Chime start={endOf(scene, 1)} />
  </>
);

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d0 = L(scene, 0, 0), d1 = L(scene, 2, 0), c1 = L(scene, 4, 0), a1 = L(scene, 5, 0), e1 = scene.frames + 99;
  const ov: Pt[][] = [0, 120, 240].map((a) => [O, rot(TA, a), rot(MM, a)]);
  void f;
  return (
    <>
      <Fig v={MAINV}>
        {(u) => (
          <>
            <defs><HatchDef u={u} /></defs>
            {/* D */}
            <g opacity={win(f, d0, d1)}>
              <circle r={R} fill={RED} fillOpacity={0.14} stroke={RED} strokeWidth={8 * u} />
              {WEDGE_ANG.map(([a, b], i) => <Path key={i} u={u} d={sectorD(a, b)} fill="url(#hatch)" fo={1} start={L(scene, 0, 0.5 + 0.1 * i)} />)}
              {ALLKITES.filter((_, i) => i % 2 === 1).map((p, i) => <Poly key={i} u={u} p={p} fill={PALE} fo={1} start={L(scene, 0, 0.5)} />)}
              <Slices u={u} start={(i) => L(scene, 1, 0.1 + 0.1 * i)} />
              <Poly u={u} p={TRI} stroke={GRN} sw={6} start={-99} />
              <Poly u={u} p={END} stroke={VIO} sw={6} start={-99} />
            </g>
            {/* C */}
            <g opacity={win(f, d1, c1)}>
              <Poly u={u} p={TRI} fill={GRN} fo={0.3} stroke={GRN} sw={8} start={-99} />
              <Slices u={u} start={(i) => L(scene, 2, 0.4 + 0.08 * i)} fo={0.35} />
              {ov.map((p, i) => <Poly key={i} u={u} p={p} fill={RED} fo={0.55} stroke={RED} sw={4} start={L(scene, 3, 0.1 + 0.1 * i)} />)}
              {[0, 120, 240].map((a, i) => { const c = rot([-50, -144], a); return <Tx key={i} u={u} p={c} t="×2" size={54} color={INK} start={L(scene, 3, 0.4 + 0.1 * i)} />; })}
            </g>
            {/* A */}
            <g opacity={win(f, c1, a1)}>
              <Poly u={u} p={TRI} fill={GRN} fo={0.3} stroke={GRN} sw={8} start={-99} />
              <Path u={u} d={sectorD(90, 150)} fill={AMB} fo={0.5} stroke={AMB} sw={5} start={L(scene, 4, 0.4)} />
              {SLICE_ANG.slice(1).map(([a, b], i) => <Path key={i} u={u} d={sectorD(a, b)} stroke={GREY} sw={5} dash start={L(scene, 4, 0.7 + 0.1 * i)} />)}
              {[0, 1, 2].map((i) => <Dot key={i} u={u} p={rot(TA, 120 * i)} r={14} color={VIO} start={L(scene, 4, 0.55 + 0.1 * i)} />)}
            </g>
            {/* E */}
            <g opacity={win(f, a1, e1)}>
              <Path u={u} d={polyD(STAR)} fill={VIO} fo={0.25} stroke={VIO} sw={9} start={-99} />
              <Slices u={u} start={(i) => L(scene, 5, 0.5 + 0.1 * i)} fo={0.35} />
              <circle r={R} fill="none" stroke={INK} strokeWidth={6 * u} strokeDasharray={`${16 * u} ${11 * u}`} opacity={win(f, L(scene, 6, 0.1))} />
            </g>
          </>
        )}
      </Fig>
      <TrapChip y={130} start={d0 + 6} end={d1} tex={T`12\pi`} letter="D" />
      <Row x={RX} y={270} start={L(scene, 1, 0.4)} end={d1} tex={T`3 \times 60^\circ = 180^\circ \neq 360^\circ`} size={56} color={RED} />
      <TrapChip y={130} start={d1 + 6} end={c1} tex={T`9\sqrt3 + 6\pi`} letter="C" />
      <Row x={RX} y={270} start={L(scene, 3, 0.2)} end={c1} tex={T`\text{counted twice} \Rightarrow \times 2`} size={56} color={RED} />
      <TrapChip y={130} start={c1 + 6} end={a1} tex={T`9\sqrt3 + 2\pi`} letter="A" />
      <Row x={RX} y={270} start={L(scene, 4, 0.8)} end={a1} tex={T`\text{3 corners, 1 slice}`} size={56} color={RED} />
      <TrapChip y={130} start={a1 + 6} tex={T`12\sqrt3 + 6\pi`} letter="E" />
      <Row x={RX} y={270} start={L(scene, 5, 0.6)} tex={T`12\sqrt3 + 6\pi \approx 39.6`} size={56} />
      <Row x={RX} y={380} start={L(scene, 6, 0.1)} tex={T`12\pi \approx 37.7`} size={56} />
      <Row x={RX} y={500} start={L(scene, 6, 0.5)} tex={T`39.6 > 37.7`} size={68} color={RED} box={RED} />
    </>
  );
};

// ============================================================ variant
const VarFig: React.FC<{ u: number; arrow?: number }> = ({ u, arrow = 0 }) => (
  <>
    <circle r={R} fill="none" stroke={INK} strokeWidth={5 * u} strokeDasharray={`${16 * u} ${11 * u}`} opacity={0.75} />
    <Poly u={u} p={TRI} fill={GRN} fo={0.2} stroke={GRN} sw={8} start={-99} />
    <Seg u={u} a={O} b={TA} color={INK} w={6} start={-99} />
    <Tx u={u} p={[-36, -170]} t="6" size={62} color={INK} start={-99} />
    <Dot u={u} p={O} r={10} start={-99} />
    {arrow > 0 && <TurnArrow u={u} r={225} a0={-5} k={arrow} />}
  </>
);
const VQ: React.FC<{ x: number; y: number; w: number; size: number }> = ({ x, y, w, size }) => (
  <Card x={x} y={y} w={w} start={-99} size={size} color={C.line}>
    An equilateral triangle has its corners on a circle of radius 6. It is turned 60° about its center. What area does it sweep out?
  </Card>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig v={VARV}>{(u) => <VarFig u={u} arrow={ease(f, L(scene, 1, 0.1), 30)} />}</Fig>
      <VQ x={RX - 40} y={190} w={880} size={48} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VQ x={80} y={130} w={1100} size={42} />
    <Fig v={{ tx: 460, ty: 660, s: 0.5 * VARK }}>{(u) => <VarFig u={u} />}</Fig>
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const e4 = L(scene, 4, 0);
  return (
    <>
      <Fig v={VARV}>
        {(u) => (
          <>
            <circle r={R} fill="none" stroke={INK} strokeWidth={5 * u} strokeDasharray={`${16 * u} ${11 * u}`} opacity={0.75} />
            <Slices u={u} start={(i) => L(scene, 0, 0.35 + 0.12 * i)} fo={0.45} />
            <Poly u={u} p={TRI} fill={GRN} fo={0.15} stroke={GRN} sw={8} start={-99} />
            {SMALL9.map((p, i) => <Poly key={i} u={u} p={p} stroke={INK} sw={3} start={L(scene, 2, 0.55)} end={L(scene, 3, 0)} />)}
            <Poly u={u} p={END} fill={VIO} fo={0.06} stroke={VIO} sw={8} start={L(scene, 3, 0)} />
            <Path u={u} d={polyD(STAR)} stroke={INK} sw={11} start={L(scene, 3, 0)} />
            {KITES.map((p, i) => <Poly key={i} u={u} p={p} fill={VIO} fo={0.4} stroke={VIO} sw={5} start={L(scene, 3, 0.3 + 0.1 * i)} />)}
            <Seg u={u} a={TA} b={[0, 100 * S3]} color={RED} w={7} start={L(scene, 1, 0.1)} dur={14} />
            <Tx u={u} p={[-44, -170]} t="6" size={60} color={RED} start={L(scene, 1, 0.2)} end={L(scene, 3, 0)} />
            <Tx u={u} p={[44, 86]} t="3" size={60} color={RED} start={L(scene, 1, 0.25)} end={L(scene, 3, 0)} />
            <Seg u={u} a={[0, 100 * S3]} b={TC} color={RED} w={7} start={L(scene, 1, 0.55)} end={L(scene, 3, 0)} dur={14} />
            <Tx u={u} p={[TC[0] / 2, 100 * S3 + 40]} t="3√3" size={52} color={RED} start={L(scene, 1, 0.6)} end={L(scene, 3, 0)} />
            <Dot u={u} p={O} r={10} start={-99} />
          </>
        )}
      </Fig>
      <Row x={RX} y={90} start={L(scene, 0, 0.3)} end={e4} tex={T`\pi \times 6^2 = 36\pi`} size={48} />
      <Row x={RX} y={165} start={L(scene, 0, 0.7)} end={e4} tex={T`36\pi \div 2 = 18\pi`} size={48} />
      <Row x={RX} y={240} start={L(scene, 1, 0.1)} end={e4} tex={T`6 \div 2 = 3`} size={48} />
      <Row x={RX} y={315} start={L(scene, 1, 0.3)} end={e4} tex={T`6 + 3 = 9`} size={48} />
      <Row x={RX} y={390} start={L(scene, 1, 0.55)} end={e4} tex={T`\text{half side} = 9 \div \sqrt3 = 3\sqrt3`} size={48} />
      <Row x={RX} y={465} start={L(scene, 1, 0.8)} end={e4} tex={T`\text{side} = 2 \times 3\sqrt3 = 6\sqrt3`} size={48} />
      <Row x={RX} y={540} start={L(scene, 2, 0.15)} end={e4} tex={T`6\sqrt3 \times 9 \div 2 = 27\sqrt3`} size={48} />
      <Row x={RX} y={615} start={L(scene, 2, 0.6)} end={e4} tex={T`27\sqrt3 \div 9 = 3\sqrt3`} size={48} />
      <Row x={RX} y={690} start={L(scene, 3, 0.45)} end={e4} tex={T`6 \times 3\sqrt3 = 18\sqrt3`} size={48} />
      <Row x={RX} y={260} start={L(scene, 4, 0.55)} tex={T`18\sqrt3 + 18\pi`} size={96} box={OK} />
      <Chime start={endOf(scene, 4)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Fig v={{ tx: 480, ty: 450, s: 1 }}>
      {(u) => (
        <>
          <Path u={u} d={PIN_D} fill={GRN} fo={0.14} stroke={GRN} sw={9} start={-99} />
          {TIPS.map((p, i) => <Seg key={i} u={u} a={O} b={p} color={INK} w={5} start={L(scene, 0, 0.1 + 0.08 * i)} dur={8} />)}
          {WEDGE_ANG.map(([a, b], i) => <Seg key={i} u={u} a={O} b={polar(R, (a + b) / 2)} color={INK} w={4} dash start={L(scene, 0, 0.55 + 0.08 * i)} dur={8} />)}
          <Slices u={u} start={(i) => L(scene, 1, 0.1 + 0.1 * i)} fo={0.5} />
          {KITES.map((p, i) => <Poly key={i} u={u} p={p} fill={VIO} fo={0.45} stroke={VIO} sw={5} start={L(scene, 1, 0.55 + 0.1 * i)} />)}
          <Dot u={u} p={O} r={10} start={-99} />
        </>
      )}
    </Fig>
    <Chip x={RX + 20} y={250} start={L(scene, 1, 0.1)} color={AMB} size={54}>corner passes: a slice</Chip>
    <Chip x={RX + 20} y={400} start={L(scene, 1, 0.55)} color={VIO} size={54}>elsewhere: start and end</Chip>
    <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
  </>
);

void [NEVER, GREY, AP, C, NL, polar];
