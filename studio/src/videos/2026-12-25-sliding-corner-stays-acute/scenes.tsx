import { interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Scene } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  Arc, Badge, Base, BLU, Card, CH, Checklist, Chime, Chip, Circ, endOf, Fig, Good, GRN, HLine, Hl, IDV, INK, K, L, Lbl, M0, NEVER, OK, Poly, polarP, px, RA, RED, Ring, Row, Seg, T, TICK, Ticks, Tx, VIO, VLine, win, AMB, type Pt, tr, ta,
} from './parts';

const RX = 930;
const GREY = '#9aa1b2';
const PA: Pt = px(-13, 0), PB: Pt = px(13, 0);
const xs = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const GOOD = xs(6, 12);
const Y12 = 480 - 12 * K, YM12 = 480 + 12 * K; // 168, 792

/** Lattice dots on row y = +-12 at the given x values, one lit per start(i). */
const Dots: React.FC<{ y: 12 | -12; at: number[]; start: (i: number) => number; end?: number; r?: number; color?: string }> = ({ y, at, start, end, r = 8, color = OK }) => (
  <>{at.map((x, i) => <Good key={x} p={px(x, y)} start={start(i)} end={end} r={r} color={color} />)}</>
);
const Walls: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <><VLine x={PA[0]} start={start} end={end} /><VLine x={PB[0]} start={start} end={end} /></>
);
const Lines12: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <><HLine y={Y12} start={start} end={end} /><HLine y={YM12} start={start} end={end} /></>
);
const Tri: React.FC<{ p: Pt; fill?: string; fo?: number; stroke?: string; sw?: number; start?: number; end?: number; op?: number; a?: Pt; b?: Pt }> = ({ p, fill = GRN, fo = 0.2, stroke = GRN, sw = 7, start = -99, end, op = 1, a = PA, b = PB }) => (
  <Poly u={1} p={[a, b, p]} fill={fill} fo={fo} stroke={stroke} sw={sw} start={start} end={end} op={op} />
);
const pw = (f: number, k: [number, number][]) => interpolate(f, k.map((a) => a[0]), k.map((a) => a[1]), clamp);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const x = pw(f, [[L(scene, 0, 0.1), -9], [L(scene, 0, 0.95), -6.5], [L(scene, 1, 0.28), -6], [L(scene, 1, 0.5), 0], [L(scene, 1, 0.68), 4.5], [L(scene, 1, 0.97), 9]]);
  const ac = Math.abs(x) > 5 && Math.abs(x) < 13;
  const col = ac ? OK : RED;
  const p = px(x, 12);
  return (
    <Fig v={IDV}>
      {() => (
        <>
          <Base axis={false} />
          <line x1={px(-14, 12)[0]} y1={Y12} x2={px(14, 12)[0]} y2={Y12} stroke="#b9bfce" strokeWidth={4} strokeDasharray="4 12" strokeLinecap="round" />
          <Tri p={p} fill={col} fo={0.22} stroke={col} sw={8} />
          <circle cx={p[0]} cy={p[1]} r={12} fill={INK} />
          <g transform={`translate(${p[0]} 610)`}>
            <rect x={-95} y={-34} width={190} height={68} rx={34} fill="#fff" stroke={col} strokeWidth={5} />
            <text x={0} y={2} textAnchor="middle" dominantBaseline="central" fontSize={46} fontWeight={900} fill={col}>{ac ? 'acute' : 'obtuse'}</text>
          </g>
        </>
      )}
    </Fig>
  );
};

// ============================================================ question
const QCard: React.FC<{ scene?: Scene; x?: number; y?: number; w?: number; size?: number }> = ({ scene, x = RX, y = 100, w = 940, size = 44 }) => {
  const h = (i: number, t: number) => (scene ? L(scene, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Points <Hl on={h(1, 0.05)}>A(−13, 0) and B(13, 0)</Hl> are in the coordinate plane. How many points P with <Hl on={h(2, 0.45)}>integer coordinates</Hl> make triangle ABP have <Hl on={h(3, 0.4)}>area 156</Hl> and <Hl on={h(3, 0.7)}>all three angles acute</Hl>?
    </div>
  );
};
const Choices: React.FC<{ x: number; y: number; start: (i: number) => number; w?: number; size?: number; cols?: number; green?: number; greenT?: number }> = ({ x, y, start, w = 400, size = 52, cols = 2, green, greenT = NEVER }) => {
  const f = useCurrentFrame();
  const g = ease(f, greenT, 10);
  return (
    <>
      {CH.map((c, i) => {
        const isG = green === i && g > 0;
        const o = win(f, start(i));
        return (
          <div key={i} style={{ position: 'absolute', left: x + (i % cols) * (w + 30), top: y + Math.floor(i / cols) * 104, width: w, height: 84, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', opacity: o, background: isG ? OK : '#fff', color: isG ? '#fff' : INK, borderRadius: 22, fontWeight: 900, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.09)', border: `4px solid ${isG ? OK : C.line}`, whiteSpace: 'nowrap' }}>
            <span style={{ color: isG ? '#fff' : C.muted, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span>{c}
          </div>
        );
      })}
    </>
  );
};
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Lb: React.FC<{ p: Pt; t: string; start: number; end?: number; anchor?: 'start' | 'middle' | 'end'; color?: string }> = ({ p, t, start, end, anchor = 'start', color = INK }) => <Tx u={1} p={p} t={t} size={48} anchor={anchor} start={start} end={end} color={color} />;
  return (
    <>
      <QCard scene={scene} y={80} />
      <Choices x={RX} y={535} start={() => -99} />
      <Fig v={IDV}>
        {() => (
          <>
            <Base letters />
            <Lb p={[PA[0] + 8, 600]} t="A(−13, 0)" anchor="start" start={L(scene, 1, 0.1)} />
            <Lb p={[PB[0] - 8, 600]} t="B(13, 0)" anchor="end" start={L(scene, 1, 0.55)} />
            <Good p={px(2, 5)} start={L(scene, 2, 0.5)} end={L(scene, 3, 0.2)} r={10} />
            <Good p={px(-3, 4)} start={L(scene, 2, 0.6)} end={L(scene, 3, 0.2)} r={10} />
            <Ring p={px(1.5, 2)} start={L(scene, 2, 0.7)} end={L(scene, 3, 0.2)} />
            <Lb p={[px(2, 5)[0] + 24, px(2, 5)[1] - 14]} t="(2, 5) ✓" start={L(scene, 2, 0.5)} end={L(scene, 3, 0.2)} color={OK} />
            <Lb p={[px(-3, 4)[0] - 24, px(-3, 4)[1] - 12]} t="(−3, 4) ✓" anchor="end" start={L(scene, 2, 0.6)} end={L(scene, 3, 0.2)} color={OK} />
            <Lb p={[px(1.5, 2)[0] + 24, px(1.5, 2)[1] + 6]} t="(1.5, 2) ✗" start={L(scene, 2, 0.7)} end={L(scene, 3, 0.2)} color={RED} />
          </>
        )}
      </Fig>
      <Chip x={500} y={200} start={L(scene, 2, 0.45)} end={L(scene, 3, 0.2)} color={VIO} size={46}>integer?</Chip>
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const arm = 170;
  const Ang: React.FC<{ vx: number; deg: number; col: string; label: string; start: number; mark?: boolean }> = ({ vx, deg, col, label, start, mark }) => {
    const v: Pt = [vx, 560];
    const a: Pt = [vx + arm, 560];
    const r = (deg * Math.PI) / 180;
    const b: Pt = [vx + arm * Math.cos(r), 560 - arm * Math.sin(r)];
    return (
      <g opacity={win(f, start)}>
        <line x1={v[0]} y1={v[1]} x2={a[0]} y2={a[1]} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <line x1={v[0]} y1={v[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        {mark ? <RA v={v} a={a} b={b} start={start} color={col} /> : <Arc v={v} a={a} b={b} r={60} color={col} start={start} />}
        <text x={vx + 100} y={650} textAnchor="middle" fontSize={50} fontWeight={900} fill={col}>{label}</text>
      </g>
    );
  };
  return (
    <>
      <Fig v={IDV}>
        {() => (
          <>
            <Ang vx={90} deg={55} col={OK} label="acute < 90°" start={L(scene, 0, 0.15)} />
            <Ang vx={450} deg={90} col={RED} label="right = 90° ✗" start={L(scene, 0, 0.4)} mark />
            <Ang vx={810} deg={125} col={RED} label="obtuse ✗" start={L(scene, 0, 0.75)} />
          </>
        )}
      </Fig>
      <Checklist start={L(scene, 1, 0.1)} marks={[NEVER, NEVER, NEVER]} />
    </>
  );
};

// ============================================================ try
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1150} x={80} y={135} size={40} />
    <Choices x={600} y={430} start={() => -99} w={330} size={48} />
    <Fig v={{ tx: 0, ty: 0, s: 1 }}>
      {() => (
        <g transform="translate(40 330) scale(0.55) translate(-83 0)"><Base axis={false} /></g>
      )}
    </Fig>
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-height
export const Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const top = px(2, 12);
  const k = ease(f, L(scene, 1, 0.5), 18);
  return (
    <>
      <Fig v={IDV}>
        {() => (
          <>
            <Base />
            <Seg u={1} a={[PA[0], 592]} b={[PB[0], 592]} color={INK} w={6} start={L(scene, 0, 0.35)} />
            <Seg u={1} a={[PA[0], 574]} b={[PA[0], 610]} color={INK} w={6} start={L(scene, 0, 0.35)} dur={6} />
            <Seg u={1} a={[PB[0], 574]} b={[PB[0], 610]} color={INK} w={6} start={L(scene, 0, 0.35)} dur={6} />
            <Tx u={1} p={[460, 650]} t="26" size={64} start={L(scene, 0, 0.45)} />
            <Tri p={top} fo={0.12} stroke={GRN} sw={6} start={L(scene, 1, 0.45)} end={L(scene, 2, 0.1)} />
            <line x1={top[0]} y1={top[1]} x2={top[0]} y2={top[1] + (480 - top[1]) * k} stroke={VIO} strokeWidth={7} strokeDasharray="14 10" opacity={win(f, L(scene, 1, 0.5), L(scene, 2, 0.1))} />
            <Tx u={1} p={[top[0] + 40, 320]} t="h" size={64} color={VIO} start={L(scene, 1, 0.55)} end={L(scene, 2, 0.1)} />
            <Tx u={1} p={[top[0] - 30, top[1] - 22]} t="P" size={56} anchor="end" start={L(scene, 1, 0.45)} end={L(scene, 2, 0.1)} />
            <Tx u={1} p={[px(-3, 12)[0] - 30, px(-3, 12)[1] - 22]} t="P" size={56} anchor="end" start={L(scene, 2, 0.3)} />
            <Tx u={1} p={[px(3, -12)[0] + 30, px(3, -12)[1] + 8]} t="P" size={56} start={L(scene, 2, 0.45)} />
            <Lines12 start={L(scene, 2, 0.15)} />
            <Tri p={px(-3, 12)} fo={0.14} stroke={GRN} sw={6} start={L(scene, 2, 0.3)} />
            <Tri p={px(3, -12)} fo={0.14} stroke={GRN} sw={6} start={L(scene, 2, 0.45)} />
            <Good p={px(-3, 12)} start={L(scene, 2, 0.3)} r={10} color={VIO} />
            <Good p={px(3, -12)} start={L(scene, 2, 0.45)} r={10} color={VIO} />
          </>
        )}
      </Fig>
      <Checklist start={-99} marks={[L(scene, 1, 0.92), NEVER, NEVER]} />
      <Row x={RX} y={270} start={L(scene, 1, 0.1)} tex={T`\dfrac{1}{2} \cdot 26 \cdot h = 156`} size={64} />
      <Row x={RX} y={465} start={L(scene, 1, 0.45)} tex={T`13h = 156`} size={64} />
      <Row x={RX} y={570} start={L(scene, 1, 0.8)} tex={T`h = 12`} size={80} box={OK} />
      <Chip x={RX} y={730} start={L(scene, 2, 0.6)} color={VIO} size={54}>same area</Chip>
    </>
  );
};

// ============================================================ sol1-walls
export const Walls_: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0.1), t2b = L(scene, 2, 0.5), t3 = L(scene, 3, 0);
  const pa = px(-13, 12), pa2 = px(-14, 12), pb2 = px(14, 12);
  const k = ease(f, t3, 20);
  return (
    <>
      <Fig v={IDV}>
        {() => (
          <>
            <Base />
            <Lines12 start={-99} />
            <rect x={PA[0]} y={135} width={PB[0] - PA[0]} height={690} fill={GRN} opacity={0.12 * k} />
            <Walls start={L(scene, 0, 0.3)} />
            <Tri p={pa} fo={0.1} stroke={INK} sw={6} start={L(scene, 1, 0.1)} end={t2} />
            <Good p={pa} start={L(scene, 1, 0.1)} end={t2} r={10} color={RED} />
            <RA v={PA} a={PB} b={pa} start={L(scene, 1, 0.2)} end={t2} s={34} />
            <Tx u={1} p={[pa[0] + 135, 146]} t="P (−13, 12)" size={48} start={L(scene, 1, 0.1)} end={t2} />
            <Tri p={pa2} fo={0.1} stroke={INK} sw={6} start={t2} end={t2b} />
            <Good p={pa2} start={t2} end={t2b} r={10} color={RED} />
            <Arc v={PA} a={PB} b={pa2} r={70} color={RED} start={t2 + 6} end={t2b} fill />
            <Tx u={1} p={[PA[0] + 90, 330]} t="obtuse" size={48} color={RED} start={t2 + 8} end={t2b} anchor="start" />
            <Tx u={1} p={[pa2[0] + 130, 146]} t="P (−14, 12)" size={48} start={t2} end={t2b} />
            <Tri p={pb2} fo={0.1} stroke={INK} sw={6} start={t2b} end={t3} />
            <Good p={pb2} start={t2b} end={t3} r={10} color={RED} />
            <Arc v={PB} a={PA} b={pb2} r={70} color={RED} start={t2b + 6} end={t3} fill />
            <Tx u={1} p={[PB[0] - 16, 146]} anchor="end" t="P (14, 12)" size={48} start={t2b} end={t3} />
          </>
        )}
      </Fig>
      <Checklist start={-99} marks={[-99, NEVER, NEVER]} half={L(scene, 3, 0.55)} />
      <Row x={RX} y={300} start={L(scene, 3, 0.15)} tex={T`-13 < x < 13`} size={80} box={OK} />
    </>
  );
};

// ============================================================ sol1-circle
const ANG = 50;
export const Circle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = polarP(13, ANG);
  const fade5 = L(scene, 5, 0);
  const steps = [80, 120, 155];
  const t5 = (i: number) => L(scene, 5, 0.3 + 0.2 * i);
  const idx = f < L(scene, 5, 0.15) ? -1 : steps.findIndex((_, i) => f < t5(i + 1) || i === steps.length - 1) ;
  const th = idx < 0 ? ANG : steps[idx];
  const Pq = polarP(13, th);
  const rm = L(scene, 4, 0.55);
  return (
    <>
      <Fig v={IDV}>
        {() => (
          <>
            <Base />
            <Circ start={fade5} />
            <g opacity={1 - ease(f, fade5, 8)}>
              <Tri p={P} fo={0} stroke={INK} sw={6} start={-99} />
              <Tri p={P} a={PA} b={M0} fill={RED} fo={0.14} stroke="none" sw={1} start={L(scene, 2, 0.1)} />
              <Tri p={P} a={M0} b={PB} fill={BLU} fo={0.14} stroke="none" sw={1} start={L(scene, 2, 0.55)} />
              <Ticks u={1} a={PA} b={M0} at={[0.5]} start={L(scene, 2, 0.15)} color={RED} />
              <Ticks u={1} a={M0} b={P} at={[0.35]} start={L(scene, 2, 0.15)} color={RED} />
              <Ticks u={1} a={M0} b={PB} at={[0.5]} start={L(scene, 2, 0.6)} color={BLU} n={2} />
              <Ticks u={1} a={M0} b={P} at={[0.7]} start={L(scene, 2, 0.6)} color={BLU} n={2} />
              <Arc v={PA} a={PB} b={P} r={80} color={RED} start={L(scene, 2, 0.2)} />
              <Arc v={P} a={PA} b={M0} r={52} color={RED} start={L(scene, 2, 0.3)} />
              <Arc v={PB} a={PA} b={P} r={70} color={BLU} start={L(scene, 2, 0.65)} />
              <Arc v={P} a={PB} b={M0} r={64} color={BLU} start={L(scene, 2, 0.75)} />
              <RA v={P} a={PA} b={PB} start={rm} s={30} />
              <Seg u={1} a={M0} b={P} color={VIO} w={8} start={L(scene, 0, 0.55)} />
              <Tx u={1} p={[P[0] + 24, P[1] - 18]} t="P" size={56} start={-99} />
              <Tx u={1} p={[PA[0] + 100, 528]} t="13" size={52} color={VIO} start={L(scene, 1, 0.45)} />
              <Tx u={1} p={[PB[0] - 100, 528]} t="13" size={52} color={VIO} start={L(scene, 1, 0.55)} />
              <Tx u={1} p={[(M0[0] + P[0]) / 2 + 62, (M0[1] + P[1]) / 2 - 4]} t="13" size={52} color={VIO} start={L(scene, 1, 0.85)} />
            </g>
            <circle cx={M0[0]} cy={M0[1]} r={12} fill={VIO} opacity={win(f, L(scene, 0, 0.3))} />
            <Tx u={1} p={[M0[0], 440]} t="M" size={54} color={VIO} start={L(scene, 0, 0.35)} />
            {/* [5]: P walks round the circle */}
            <g opacity={ease(f, fade5, 8)}>
              <Tri p={Pq} fo={0.12} stroke={INK} sw={6} start={-99} />
              <circle cx={Pq[0]} cy={Pq[1]} r={11} fill={INK} />
              <Tx u={1} p={[Pq[0] + 24, Pq[1] - 18]} t="P" size={56} start={-99} />
              <RA v={Pq} a={PA} b={PB} start={fade5} s={30} />
            </g>
            <Ring p={PA} start={L(scene, 5, 0.7)} r={13} />
            <Ring p={PB} start={L(scene, 5, 0.7)} r={13} />
            <Tx u={1} p={[460, 590]} t="A, B: not a triangle" size={50} color={RED} start={L(scene, 5, 0.75)} />
          </>
        )}
      </Fig>
      <Checklist start={-99} marks={[-99, NEVER, NEVER]} half={-99} />
      <Card x={RX} y={270} w={940} start={L(scene, 2, 0.35)} color={VIO} size={48}>isosceles = two equal sides → two equal angles</Card>
      <Row x={RX} y={440} start={L(scene, 3, 0.15)} tex={T`\angle P = ${tr('\\text{red}')} + ${'{\\color{#3c83f6}\\text{blue}}'}`} size={56} />
      <Row x={RX + 40} y={525} start={L(scene, 3, 0.55)} tex={T`= \angle A + \angle B`} size={56} />
      <Row x={RX} y={620} start={L(scene, 4, 0.1)} tex={T`(\text{red} + \text{blue}) + (\text{red} + \text{blue}) = 180^\circ`} size={50} />
      <Row x={RX} y={705} start={L(scene, 4, 0.5)} tex={T`\text{red} + \text{blue} = 90^\circ`} size={60} box={OK} />
    </>
  );
};

// ============================================================ sol1-outside
const dTri = (d: number): Pt => polarP(d, ANG);
export const Outside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = pw(f, [[L(scene, 0, 0.15), 13], [L(scene, 0, 0.85), 16], [L(scene, 4, 0.1), 16], [L(scene, 4, 0.45), 9]]);
  const P = dTri(d);
  const acute = d > 13.05, obtuse = d < 12.95;
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0), t4 = L(scene, 4, 0.4), t5 = L(scene, 5, 0.1);
  const pulse = (a: number, b: number) => (f >= a && f < b ? 14 : 8);
  return (
    <>
      <Fig v={IDV}>
        {() => (
          <>
            <Base />
            <path d={`M${PA[0]} 135 H${PB[0]} V825 H${PA[0]} Z M${M0[0] - 338} ${M0[1]} a338 338 0 1 0 676 0 a338 338 0 1 0 -676 0 Z`} fill={GRN} fillOpacity={0.2 * ease(f, t5, 16)} fillRule="evenodd" />
            <Walls start={t5} />
            <Circ start={-99} quick />
            <circle cx={M0[0]} cy={M0[1]} r={11} fill={VIO} />
            <Tx u={1} p={[M0[0], 440]} t="M" size={54} color={VIO} start={-99} />
            <g opacity={1 - ease(f, t5, 8)}>
              <Tri p={P} fo={0.1} stroke={INK} sw={6} />
              <Tx u={1} p={[P[0] - 22, P[1] - 22]} t="P" size={56} anchor="end" start={-99} />
              <Seg u={1} a={M0} b={P} color={VIO} w={pulse(t1, t1 + 40)} start={-99} dur={1} />
              <Seg u={1} a={PA} b={M0} color={VIO} w={f >= t1 + 40 && f < t2 ? 14 : 5} start={-99} dur={1} op={f >= t1 && f < t2 ? 1 : 0} />
              <Poly u={1} p={[PA, M0, P]} fill={VIO} fo={0.12} stroke="none" start={t1} end={t2} />
              <Arc v={PA} a={PB} b={P} r={84} color={RED} start={t1} end={t3} w={f >= t1 && f < t1 + 40 ? 14 : 8} />
              <Arc v={P} a={PA} b={M0} r={50} color={RED} start={t1 + 40} end={t3} w={f >= t1 + 40 && f < t2 ? 14 : 8} />
              <Arc v={PB} a={PA} b={P} r={70} color={BLU} start={t2} end={t3} />
              <Arc v={P} a={PB} b={M0} r={64} color={BLU} start={t2} end={t3} />
              <Arc v={P} a={PA} b={PB} r={46} color={acute ? OK : RED} start={t3} end={t5} w={11} />
            </g>
            <g opacity={win(f, t3, t5)}>
              <rect x={P[0] + 52} y={P[1] - 40} width={obtuse ? 200 : 170} height={64} rx={32} fill="#fff" stroke={acute ? OK : RED} strokeWidth={5} />
              <text x={P[0] + 52 + (obtuse ? 100 : 85)} y={P[1] - 6} textAnchor="middle" dominantBaseline="central" fontSize={44} fontWeight={900} fill={acute ? OK : RED}>{acute ? 'acute' : obtuse ? 'obtuse' : ''}</text>
            </g>
          </>
        )}
      </Fig>
      <Checklist start={-99} marks={[-99, NEVER, L(scene, 5, 0.5)]} half={-99} />
      <Row x={RX} y={290} start={L(scene, 0, 0.5)} end={t3} tex={T`MP > 13`} size={68} />
      <Card x={RX} y={400} w={940} start={L(scene, 1, 0.1)} end={t2} color={VIO} size={48}>longer side → faces the bigger angle</Card>
      <Row x={RX} y={400} start={L(scene, 2, 0.35)} end={t3} tex={T`${tr('\\text{red at } P')} < ${tr('\\text{red at } A')}`} size={56} />
      <Row x={RX} y={500} start={L(scene, 2, 0.7)} end={t3} tex={T`${'{\\color{#3c83f6}\\text{blue at } P}'} < ${'{\\color{#3c83f6}\\text{blue at } B}'}`} size={56} />
      <Row x={RX} y={290} start={t3} end={t4} tex={T`\angle P < \angle A + \angle B`} size={60} />
      <Row x={RX} y={290} start={t4} end={t5} tex={T`\angle P > \angle A + \angle B`} size={60} />
      <Row x={RX} y={400} start={L(scene, 3, 0.45)} end={t4} tex={T`\angle P < 90^\circ`} size={72} box={OK} />
      <Row x={RX} y={400} start={t4 + 6} end={t5} tex={T`\angle P > 90^\circ`} size={72} box={RED} />
      <Chip x={RX} y={560} start={t3 + 10} end={t4} color={OK} solid size={60}>acute</Chip>
      <Chip x={RX} y={560} start={t4 + 6} end={t5} color={RED} solid size={60}>obtuse</Chip>
      <Card x={RX} y={300} w={940} start={t5} color={OK} size={50}>outside the circle,<br />between the walls</Card>
    </>
  );
};

// ============================================================ sol1-count
export const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c5 = px(5, 12), a5 = px(5, 0);
  const n = (i: number) => L(scene, 3, 0.08 + 0.08 * i);
  const R12 = px(13, 12);
  return (
    <>
      <Fig v={IDV}>
        {() => (
          <>
            <Base />
            <Walls start={-99} />
            <Lines12 start={-99} />
            <Circ start={-99} quick />
            <circle cx={M0[0]} cy={M0[1]} r={11} fill={VIO} />
            <Tx u={1} p={[M0[0] - 30, 440]} t="M" size={54} color={VIO} start={-99} />
            <Poly u={1} p={[M0, a5, c5]} fill={AMB} fo={0.25} stroke={AMB} sw={7} start={L(scene, 0, 0.2)} end={L(scene, 2, 0)} />
            <Tx u={1} p={[(M0[0] + a5[0]) / 2, 520]} t="5" size={52} color={AMB} start={L(scene, 0, 0.5)} end={L(scene, 2, 0)} />
            <Tx u={1} p={[a5[0] + 50, (a5[1] + c5[1]) / 2]} t="12" size={52} color={AMB} start={L(scene, 0, 0.6)} end={L(scene, 2, 0)} />
            <Tx u={1} p={[(M0[0] + c5[0]) / 2 - 50, (M0[1] + c5[1]) / 2]} t="13" size={52} color={VIO} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} />
            <Ring p={c5} start={L(scene, 1, 0.3)} r={11} />
            <Dots y={12} at={[6]} start={() => L(scene, 2, 0.35)} />
            <Dots y={12} at={[12]} start={() => L(scene, 2, 0.5)} />
            <Ring p={R12} start={L(scene, 2, 0.7)} r={11} />
            <Dots y={12} at={GOOD} start={n} end={undefined} />
            <Dots y={12} at={GOOD.map((x) => -x)} start={(i) => L(scene, 4, 0.12 + 0.07 * i)} />
          </>
        )}
      </Fig>
      <Checklist start={-99} marks={[-99, L(scene, 3, 0.55), -99]} />
      <Chip x={RX} y={290} start={L(scene, 1, 0.3)} color={RED} size={52}>(5, 12): right angle ✗</Chip>
      <Chip x={RX} y={380} start={L(scene, 2, 0.7)} color={RED} size={52}>x = 13: on the wall ✗</Chip>
      {GOOD.map((x, i) => (
        <Lbl key={x} x={RX + 8 + i * 118} y={490} start={n(i)} size={64} color={OK} weight={900}>{x}</Lbl>
      ))}
      <Chip x={RX} y={600} start={L(scene, 3, 0.72)} color={OK} size={56}>7 points</Chip>
      <Row x={RX} y={700} start={L(scene, 4, 0.7)} tex={T`7 + 7 = 14`} size={80} box={OK} />
    </>
  );
};

// ============================================================ sol1-answer
export const AnswerS: SceneComponent = ({ scene }) => (
  <>
    <Fig v={IDV}>
      {() => (
        <>
          <Base />
          <Walls start={-99} />
          <Lines12 start={-99} />
          <Circ start={-99} quick />
          <Dots y={12} at={[...GOOD, ...GOOD.map((x) => -x)]} start={() => -99} />
          <Dots y={-12} at={[...GOOD, ...GOOD.map((x) => -x)]} start={(i) => L(scene, 0, 0.1 + 0.025 * i)} />
        </>
      )}
    </Fig>
    <Checklist start={-99} marks={[-99, -99, -99]} />
    <Row x={RX} y={300} start={L(scene, 0, 0.4)} tex={T`14 \times 2 = 28`} size={84} box={OK} />
    <Choices x={RX} y={520} start={() => -99} w={400} size={52} green={2} greenT={L(scene, 0, 0.75)} />
    <Badge x={1740} y={380} value="C" start={endOf(scene, 0) - 20} size={130} />
    <Chime start={endOf(scene, 0)} />
  </>
);

// ============================================================ sol2
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = px(8, 12), D = px(8, 0);
  const t3 = L(scene, 3, 0), t4 = L(scene, 4, 0), t5 = L(scene, 5, 0), t6 = L(scene, 6, 0), t7 = L(scene, 7, 0), t8 = L(scene, 8, 0), t2 = L(scene, 2, 0), t1 = L(scene, 1, 0);
  const all = [...GOOD, ...GOOD.map((x) => -x)];
  return (
    <>
      <Fig v={IDV}>
        {() => (
          <>
            <Base />
            <Tri p={P} fo={0.14} stroke={GRN} sw={8} />
            <circle cx={P[0]} cy={P[1]} r={11} fill={INK} />
            <Tx u={1} p={[P[0] - 26, P[1] - 30]} t="P (x, 12)" size={48} anchor="end" start={-99} />
            <Arc v={P} a={PA} b={PB} r={56} color={VIO} start={t1} end={t2} w={9} />
            <Walls start={t6} />
            <Lines12 start={t7} />
            <line x1={P[0]} y1={P[1]} x2={D[0]} y2={D[1]} stroke={VIO} strokeWidth={6} strokeDasharray="12 9" opacity={win(f, L(scene, 2, 0.35), t3)} />
            <Tx u={1} p={[D[0] + 60, 330]} t="12" size={48} color={VIO} start={L(scene, 2, 0.4)} end={t3} />
            <Tx u={1} p={[(PA[0] + D[0]) / 2, 575]} t="x + 13" size={50} start={L(scene, 2, 0.5)} end={t3} />
            <Tx u={1} p={[(PB[0] + D[0]) / 2, 575]} t="13 − x" size={50} start={L(scene, 2, 0.6)} end={t3} />
            {all.map((x, i) => <Good key={x} p={px(x, 12)} start={t7 + 6 + i} />)}
            {all.map((x, i) => <Good key={`b${x}`} p={px(x, -12)} start={t7 + 14 + i} />)}
          </>
        )}
      </Fig>
      <Chip x={RX} y={290} start={L(scene, 0, 0.5)} end={t1} color={VIO} size={60}>no circle</Chip>
      <Row x={RX} y={280} start={L(scene, 1, 0.2)} end={t2} tex={T`PA^2 + PB^2 > AB^2`} size={56} />
      <Row x={RX} y={380} start={L(scene, 1, 0.55)} end={t2} tex={T`\Rightarrow \angle P \text{ acute}`} size={56} />
      <Lbl x={RX + 10} y={470} start={L(scene, 1, 0.7)} end={t2} size={48} color={VIO}>PA² + PB² = AB² → 90° (Pythagoras)</Lbl>
      <Lbl x={RX + 10} y={535} start={L(scene, 1, 0.8)} end={t2} size={48} color={VIO}>PA² + PB² {'>'} AB² → smaller than 90°</Lbl>
      <Row x={RX} y={270} start={L(scene, 2, 0.2)} end={t3} tex={T`PA^2 = (x + 13)^2 + 12^2`} size={54} />
      <Row x={RX} y={370} start={L(scene, 2, 0.5)} end={t3} tex={T`PB^2 = (x - 13)^2 + 12^2`} size={54} />
      <Row x={RX} y={470} start={L(scene, 2, 0.75)} end={t3} tex={T`(13 - x)^2 = (x - 13)^2`} size={54} color={VIO} />
      <Row x={RX} y={270} start={t3 + 6} end={t4} tex={T`PA^2 = x^2 + 26x + 169 + 144`} size={52} />
      <Row x={RX} y={370} start={t3 + 20} end={t4} tex={T`PB^2 = x^2 - 26x + 169 + 144`} size={52} />
      <Row x={RX} y={500} start={L(scene, 3, 0.7)} end={t4} tex={T`PA^2 + PB^2 = 2x^2 + 626`} size={60} box={OK} />
      <Row x={RX} y={280} start={t4 + 6} end={t6} tex={T`2x^2 + 626 > 676`} size={60} />
      <Row x={RX} y={380} start={L(scene, 4, 0.5)} end={t6} tex={T`AB^2 = 26^2 = 676`} size={56} />
      <Row x={RX} y={500} start={L(scene, 5, 0.1)} end={t6} tex={T`2x^2 > 50`} size={60} />
      <Row x={RX} y={590} start={L(scene, 5, 0.4)} end={t6} tex={T`x^2 > 25`} size={60} />
      <Row x={RX} y={690} start={L(scene, 5, 0.7)} end={t6} tex={T`x > 5 \text{ or } x < -5`} size={64} box={OK} />
      <Row x={RX} y={240} start={t6 + 6} end={t7} tex={T`\text{at } A\text{: } PA^2 + 26^2 > PB^2`} size={52} />
      <Row x={RX} y={325} start={L(scene, 6, 0.22)} end={t7} tex={T`52x + 676 > 0`} size={52} />
      <Row x={RX} y={405} start={L(scene, 6, 0.4)} end={t7} tex={T`\Rightarrow x > -13`} size={58} color={OK} />
      <Row x={RX} y={530} start={L(scene, 6, 0.55)} end={t7} tex={T`\text{at } B\text{: } PB^2 + 26^2 > PA^2`} size={52} />
      <Row x={RX} y={615} start={L(scene, 6, 0.72)} end={t7} tex={T`676 - 52x > 0`} size={52} />
      <Row x={RX} y={695} start={L(scene, 6, 0.88)} end={t7} tex={T`\Rightarrow x < 13`} size={58} color={OK} />
      <Fig v={IDV}>
        {() => {
          const nx = (x: number): number => 1390 + 33 * x;
          return (
            <g opacity={win(f, t7, t8)}>
              <line x1={nx(-14)} y1={500} x2={nx(14)} y2={500} stroke={INK} strokeWidth={6} />
              {[-13, -5, 5, 13].map((x) => <circle key={x} cx={nx(x)} cy={500} r={12} fill="#fff" stroke={RED} strokeWidth={6} />)}
              {[-13, -5, 5, 13].map((x) => <text key={`t${x}`} x={nx(x)} y={570} textAnchor="middle" fontSize={48} fontWeight={900} fill={RED}>{x < 0 ? `−${-x}` : x}</text>)}
              {all.map((x) => <circle key={x} cx={nx(x)} cy={500} r={9} fill={OK} />)}
            </g>
          );
        }}
      </Fig>
      <Row x={RX + 150} y={620} start={L(scene, 7, 0.55)} end={t8} tex={T`7 \cdot 2 \cdot 2 = 28 \;\checkmark`} size={80} box={OK} />
      <Lbl x={RX + 20} y={775} start={L(scene, 7, 0.7)} end={t8} size={42} color={C.muted}>7 points · both sides · above and below</Lbl>
      <Chip x={RX} y={300} start={L(scene, 8, 0.15)} color={VIO} solid size={60}>see it → circle</Chip>
      <Chip x={RX} y={430} start={L(scene, 8, 0.55)} color={OK} solid size={60}>check it → squares</Chip>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  const side = [...GOOD, ...GOOD.map((x) => -x)];
  const q = px(13, 12);
  const pq = Math.sin(f / 5) * 0.5 + 0.5;
  return (
    <>
      <Fig v={IDV}>
        {() => (
          <>
            <Base />
            <Walls start={-99} />
            <Lines12 start={-99} />
            <Circ start={-99} quick />
            <Dots y={12} at={side} start={(i) => L(scene, 0, 0.3 + 0.02 * i)} />
            <Dots y={-12} at={side} start={(i) => t1 + 4 + i} />
            {[-5, 5].flatMap((x) => [12, -12].map((y) => <Ring key={`${x}${y}`} p={px(x, y)} start={t1 + 18} r={11} />))}
            {[-13, 13].flatMap((x) => [12, -12].map((y) => <Ring key={`w${x}${y}`} p={px(x, y)} start={t2 + 18} r={11} />))}
            <Tri p={q} fo={0.1} stroke={INK} sw={6} start={t2 + 30} end={t3} />
            <RA v={PB} a={PA} b={q} start={t2 + 36} end={t3} s={34} />
            <text x={460} y={700} textAnchor="middle" fontSize={110} fontWeight={900} fill={RED} opacity={win(f, L(scene, 0, 0.5), t1) * (0.5 + 0.5 * pq)}>?</text>
          </>
        )}
      </Fig>
      <Chip x={RX} y={250} start={L(scene, 0, 0.1)} end={t1} color={RED} size={60}>A: 14 ✗</Chip>
      <Row x={RX} y={380} start={L(scene, 0, 0.55)} end={t1} tex={T`7 + 7 = 14`} size={80} />
      <Chip x={RX} y={250} start={t1 + 4} end={t2} color={RED} size={60}>D: 32 ✗</Chip>
      <Row x={RX} y={370} start={t1 + 20} end={t2} tex={T`5, 6, \ldots, 12 \;\Rightarrow\; 8 \text{ points}`} size={56} />
      <Row x={RX} y={470} start={L(scene, 1, 0.6)} end={t2} tex={T`8 \times 4 = 32`} size={80} />
      <Chip x={RX} y={250} start={t2 + 4} end={t3} color={RED} size={60}>E: 36 ✗</Chip>
      <Row x={RX} y={370} start={t2 + 20} end={t3} tex={T`5, 6, \ldots, 13 \;\Rightarrow\; 9 \text{ points}`} size={56} />
      <Row x={RX} y={470} start={L(scene, 2, 0.6)} end={t3} tex={T`9 \times 4 = 36`} size={80} />
      <Chip x={RX} y={250} start={t3 + 4} color={RED} size={60}>B: 24 ✗</Chip>
      <Row x={RX} y={370} start={t3 + 20} tex={T`12 - 6 = 6, \quad 6 \times 4 = 24`} size={56} />
      {GOOD.map((x, i) => <Lbl key={x} x={RX + 8 + i * 118} y={480} start={L(scene, 3, 0.55 + 0.05 * i)} size={64} color={OK}>{x}</Lbl>)}
      <Row x={RX} y={600} start={L(scene, 3, 0.9)} tex={T`6 \text{ to } 12 \;\Rightarrow\; 7 \text{ numbers}`} size={56} box={OK} />
    </>
  );
};

// ============================================================ variant (second helper: 33 px per unit)
const KV = 33;
const pv = (x: number, y: number): Pt => px(x, y, KV);
const VA = pv(-10, 0), VB = pv(10, 0);
export const VariantS: SceneComponent = ({ scene }) => (
  <>
    <Fig v={IDV}>{() => <Base k={KV} n={10} />}</Fig>
    <Card x={RX} y={200} w={940} start={L(scene, 0, 0.1)} color={VIO} size={52}>
      A(−10, 0), B(10, 0), area 80, integer coordinates, all three angles acute. How many points P?
    </Card>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Fig v={IDV}>{() => <g transform="translate(40 300) scale(0.6) translate(-83 0)"><Base k={KV} n={10} axis={false} /></g>}</Fig>
    <Card x={560} y={260} w={720} start={-99} color={VIO} size={46}>
      A(−10, 0), B(10, 0), area 80, integer coordinates, all three angles acute. How many points P?
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={500} tick={TICK} />
  </>
);
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0), t3 = L(scene, 3, 0);
  const y8 = 480 - 8 * KV, ym8 = 480 + 8 * KV;
  const c6 = pv(6, 8), a6 = pv(6, 0);
  const four: Pt[] = [];
  for (const x of [7, 8, 9]) for (const s of [1, -1]) for (const y of [8, -8]) four.push(pv(s * x, y));
  void f;
  return (
    <>
      <Fig v={IDV}>
        {() => (
          <>
            <Base k={KV} n={10} />
            <HLine y={y8} start={L(scene, 0, 0.5)} />
            <HLine y={ym8} start={L(scene, 0, 0.6)} />
            <Circ r={330} start={t1} />
            <circle cx={460} cy={480} r={11} fill={VIO} opacity={win(f, t1)} />
            <Poly u={1} p={[M0, a6, c6]} fill={AMB} fo={0.25} stroke={AMB} sw={7} start={t1 + 30} end={t2} />
            <Ring p={c6} start={t1 + 40} r={11} />
            <Tx u={1} p={[(M0[0] + a6[0]) / 2, 520]} t="6" size={52} color={AMB} start={t1 + 36} end={t2} />
            <Tx u={1} p={[a6[0] + 32, (a6[1] + c6[1]) / 2]} t="8" size={52} color={AMB} start={t1 + 40} end={t2} />
            <Tx u={1} p={[(M0[0] + c6[0]) / 2 - 40, (M0[1] + c6[1]) / 2]} t="10" size={52} color={VIO} start={t1 + 44} end={t2} />
            <VLine x={VA[0]} start={t2} y0={135} y1={825} />
            <VLine x={VB[0]} start={t2} y0={135} y1={825} />
            <Ring p={pv(10, 8)} start={L(scene, 2, 0.6)} r={11} />
            {[7, 8, 9].map((x, i) => <Good key={x} p={pv(x, 8)} start={L(scene, 2, 0.15 + 0.12 * i)} />)}
            {four.map((p, i) => <Good key={i} p={p} start={t3 + 6 + 3 * i} />)}
          </>
        )}
      </Fig>
      <Row x={RX} y={280} start={L(scene, 0, 0.35)} end={t3} tex={T`10h = 80`} size={72} />
      <Row x={RX} y={390} start={L(scene, 0, 0.65)} end={t3} tex={T`h = 8`} size={80} box={OK} />
      <Row x={RX} y={550} start={t1 + 40} end={t2} tex={T`6^2 + 8^2 = 10^2`} size={64} />
      <Chip x={RX} y={660} start={t1 + 55} end={t2} color={RED} size={54}>(6, 8): right angle ✗</Chip>
      <Chip x={RX} y={540} start={L(scene, 2, 0.3)} end={t3} color={OK} size={56}>3 points</Chip>
      <Chip x={RX} y={640} start={L(scene, 2, 0.6)} end={t3} color={RED} size={52}>x = 10: on the wall ✗</Chip>
      <Row x={RX} y={300} start={L(scene, 3, 0.25)} tex={T`3 \times 4 = 12`} size={100} box={OK} />
      <Badge x={RX + 300} y={600} value="12" start={endOf(scene, 3) - 20} size={130} />
      <Chime start={endOf(scene, 3)} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const all = [...GOOD, ...GOOD.map((x) => -x)];
  const t1 = L(scene, 1, 0), t2 = L(scene, 2, 0);
  const sample = [
    { p: polarP(13, 50), c: RED, s: L(scene, 0, 0.1), e: L(scene, 0, 0.4) },
    { p: polarP(9, 50), c: RED, s: L(scene, 0, 0.4), e: L(scene, 0, 0.7) },
    { p: polarP(16, 50), c: OK, s: L(scene, 0, 0.7), e: t1 },
  ];
  const pulseW = (a: number) => 5 + 7 * Math.sin(Math.min(1, Math.max(0, (f - a) / 40)) * Math.PI);
  return (
    <>
      <Fig v={IDV}>
        {() => (
          <>
            <Base />
            <Walls start={-99} />
            <Lines12 start={-99} />
            <Circ start={-99} quick />
            <circle cx={M0[0]} cy={M0[1]} r={11} fill={VIO} />
            <Dots y={12} at={all} start={() => -99} />
            <Dots y={-12} at={all} start={() => -99} />
            {sample.map((s, i) => (
              <g key={i}>
                <Tri p={s.p} fo={0.1} stroke={s.c} sw={7} start={s.s} end={s.e} />
                <Good p={s.p} start={s.s} end={s.e} r={11} color={s.c} />
              </g>
            ))}
            <RA v={polarP(13, 50)} a={PA} b={PB} start={sample[0].s} end={sample[0].e} s={30} />
            <line x1={PA[0]} y1={135} x2={PA[0]} y2={825} stroke={OK} strokeWidth={pulseW(t1)} opacity={win(f, t1, t1 + 40)} />
            <line x1={PB[0]} y1={135} x2={PB[0]} y2={825} stroke={OK} strokeWidth={pulseW(t1)} opacity={win(f, t1, t1 + 40)} />
            <rect x={PA[0] + 20} y={YM12 - 22} width={PB[0] - PA[0] - 40} height={44} rx={22} fill="none" stroke={OK} strokeWidth={7} opacity={win(f, t1 + 45, t2) * (0.5 + 0.5 * Math.sin(f / 4))} />
          </>
        )}
      </Fig>
      <Chip x={RX} y={250} start={sample[0].s} end={sample[0].e} color={RED} size={56}>on the circle: right</Chip>
      <Chip x={RX} y={250} start={sample[1].s} end={sample[1].e} color={RED} size={56}>inside: obtuse</Chip>
      <Chip x={RX} y={250} start={sample[2].s} end={t1} color={OK} size={56}>outside: acute</Chip>
      <Chip x={RX} y={250} start={t1 + 4} color={GRN} size={56}>walls: angles A and B</Chip>
      <Chip x={RX} y={370} start={t1 + 45} color={VIO} size={56}>look above AND below</Chip>
      <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

void [GRN, Tex, HLine, VLine, ta, Seg, CH, Hl, K, Lbl, Checklist];
