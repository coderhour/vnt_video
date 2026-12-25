import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import {
  AMB, along, Badge as _Badge, Card, ChoicePills, Chime, Chip, Cross, Dot, endOf, Fig, GRN, Hl, INK, L, Lbl, lp, MAINV, NEVER, OCT, Outline, OK, Poly, Pulse, RED, Row, rotB, Seg, SOLV, SQA, SQB, T, TICK,
  Tx, UNION, VA, VB, VIO, VOCT, VUNION, win, type Pt,
} from './parts';

const RX = 960;
const GREY = '#9aa1b2';
const TIP_C = [1, 3, 5, 7, 9, 11, 13, 15];
const tipTri = (c: number, U: readonly Pt[] = UNION): Pt[] => [U[(c + 15) % 16], U[c], U[(c + 1) % 16]];
const oct = (i: number, O: readonly Pt[] = OCT): [Pt, Pt] => [O[i % 8], O[(i + 1) % 8]];

/** Both squares at full size (B turned by k), thin outlines. */
const Squares: React.FC<{ u: number; k?: number; op?: number; opB?: number; w?: number; swap?: boolean }> = ({ u, k = 1, op = 1, opB, w = 7, swap }) => (
  <>
    <Poly u={u} p={rotB(k)} fill={swap ? GRN : VIO} fo={0.05} stroke={swap ? GRN : VIO} sw={w} start={-99} op={opB ?? op} />
    <Poly u={u} p={SQA} fill={swap ? VIO : GRN} fo={0.05} stroke={swap ? VIO : GRN} sw={w} start={-99} op={op} />
  </>
);
const OctFill: React.FC<{ u: number; start: number; end?: number; fo?: number; color?: string; stroke?: string; sw?: number }> = ({ u, start, end, fo = 0.28, color = GRN, stroke, sw = 6 }) => (
  <Poly u={u} p={OCT} fill={color} fo={fo} stroke={stroke} sw={sw} start={start} end={end} />
);
const RA: React.FC<{ u: number; c: Pt; a: Pt; b: Pt; s?: number; start: number; end?: number }> = ({ u, c, a, b, s = 22, start, end }) => {
  const f = useCurrentFrame();
  const o = win(f, start, end);
  if (o <= 0) return null;
  const n = (p: Pt): Pt => { const d = Math.hypot(p[0] - c[0], p[1] - c[1]); return [(p[0] - c[0]) / d * s * u, (p[1] - c[1]) / d * s * u]; };
  const p1 = n(a), p2 = n(b);
  return <path d={`M${c[0] + p1[0]} ${c[1] + p1[1]} L${c[0] + p1[0] + p2[0]} ${c[1] + p1[1] + p2[1]} L${c[0] + p2[0]} ${c[1] + p2[1]}`} fill="none" stroke={INK} strokeWidth={4 * u} opacity={o} />;
};

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, L(scene, 0, 0.12), Math.round(scene.lines[0].frames * 0.7));
  const t1 = L(scene, 1, 0);
  const mainO = 1 - ease(f, t1, 10);
  const twoO = ease(f, t1 + 4, 12);
  const pl = (a: number, b: number) => { const x = (f - L(scene, 1, a)) / (L(scene, 1, b) - L(scene, 1, a)); return x > 0 && x < 1 ? Math.sin(x * Math.PI) : 0; };
  const pa = pl(0.1, 0.48), pb = pl(0.5, 0.95);
  return (
    <>
      <Fig v={MAINV} opacity={mainO}>{(u) => <Squares u={u} k={k} w={9} />}</Fig>
      <Fig v={{ tx: 480, ty: 400, s: 0.6 }} opacity={twoO}>
        {(u) => <Poly u={u} p={SQA} fill={GRN} fo={0.1 + 0.2 * pa} stroke={GRN} sw={10 + 14 * pa} start={-99} />}
      </Fig>
      <Fig v={{ tx: 1290, ty: 400, s: 0.6 }} opacity={twoO}>
        {(u) => (
          <>
            <Squares u={u} w={5} op={0.35} />
            <Outline u={u} p={UNION} color={VIO} w={10 + 14 * pb} />
          </>
        )}
      </Fig>
      <div style={{ position: 'absolute', left: 0, top: 0, opacity: twoO }}>
        <Lbl x={880} y={290} start={t1 + 4} size={170} color={RED} w={0} center>?</Lbl>
        <Lbl x={480} y={640} start={t1 + 10} size={54} w={520} center>one square</Lbl>
        <Lbl x={1290} y={640} start={t1 + 14} size={54} w={520} center>the whole shape</Lbl>
      </div>
    </>
  );
};

// ============================================================ question
const QText: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; hl?: boolean; w?: number; size?: number; x?: number; y?: number }> = ({ scene, hl = true, w = 940, size = 42, x = 930, y = 90 }) => {
  const h = (i: number, t: number) => (hl ? L(scene, i, t) : -99);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      Two squares have <Hl on={h(0, 0.5)}>side length 6</Hl> and the same center. One is turned, so the region inside both squares is <Hl on={h(1, 0.55)}>an octagon</Hl>
      {' '}with <Hl on={h(2, 0.4)}>area 33</Hl>. <Hl on={h(3, 0.15)}>What is the perimeter of the region covered by at least one of the squares?</Hl>
    </div>
  );
};

export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pill = [0.12, 0.3, 0.48, 0.66, 0.86].map((t) => L(scene, 4, t));
  const kk = ease(f, L(scene, 3, 0.1), Math.round(scene.lines[3].frames * 0.8));
  return (
    <>
      <QText scene={scene} />
      <Fig v={MAINV}>
        {(u) => (
          <>
            <OctFill u={u} start={L(scene, 1, 0.5)} />
            <Squares u={u} />
            <Tx u={u} p={[-345, 100]} t="6" color={GRN} size={60} start={L(scene, 0, 0.45)} />
            <Tx u={u} p={[-92, -345]} t="6" color={VIO} size={60} start={L(scene, 0, 0.55)} />
            <Dot u={u} p={[0, 0]} r={10} start={L(scene, 0, 0.7)} />
            <Tx u={u} p={[26, 28]} t="O" size={40} start={L(scene, 0, 0.75)} />
            <Tx u={u} p={[0, -85]} t="33" color={INK} size={92} start={L(scene, 2, 0.5)} />
            <Outline u={u} p={UNION} color={VIO} w={13} k={kk} />
          </>
        )}
      </Fig>
      <ChoicePills x={930} y={600} start={(i) => pill[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 1, 0.05), b = L(scene, 1, 0.9);
  const k = Math.min(1, Math.max(0, (f - a) / (b - a)));
  const q = along(UNION, k);
  const g = Math.sin(Math.min(1, Math.max(0, (f - L(scene, 0, 0.2)) / 40)) * Math.PI);
  return (
    <>
      <Fig v={MAINV}>
        {(u) => (
          <>
            <OctFill u={u} start={-99} fo={0.25 + 0.25 * g} stroke={GRN} sw={8 + 8 * g} />
            <Squares u={u} op={0.5} />
            <Outline u={u} p={UNION} color={VIO} w={9} op={ease(f, a - 6, 8) * 0.45} />
            {f >= a && <circle cx={q[0]} cy={q[1]} r={22 * u} fill={AMB} stroke="#fff" strokeWidth={6 * u} />}
          </>
        )}
      </Fig>
      <Chip x={RX} y={200} start={L(scene, 0, 0.3)} color={GRN} size={84}>area 33</Chip>
      <Chip x={RX} y={380} start={L(scene, 1, 0.1)} color={VIO} size={84}>perimeter = ?</Chip>
    </>
  );
};

// ============================================================ try
const MiniChoices: React.FC = () => <ChoicePills x={560} y={520} start={() => -99} w={270} size={46} cols={2} />;
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QText scene={scene} hl={false} x={80} y={130} w={1100} size={38} />
    <Fig v={{ tx: 320, ty: 640, s: 0.42 }}>{(u) => <><OctFill u={u} start={-99} /><Squares u={u} /></>}</Fig>
    <MiniChoices />
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);

// ============================================================ sol1-center
const FEET_A: Pt[] = [[0, -300], [300, 0], [0, 300], [-300, 0]];
const FEET_B: Pt[] = [[-60.8, -293.8], [293.8, -60.8], [60.8, 293.8], [-293.8, 60.8]];
const LAB_A: Pt[] = [[34, -150], [150, 38], [-34, 150], [-150, -38]];
const LAB_B: Pt[] = [[-64, -147], [147, -68], [64, 147], [-147, 68]];
export const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.65 * ease(f, L(scene, 1, 0), 10);
  return (
    <>
      <Fig v={SOLV}>
        {(u) => (
          <>
            <OctFill u={u} start={-99} fo={0.12} />
            <Squares u={u} op={0.55} opB={0.55 * (f < L(scene, 1, 0) ? 1 : 1 - 0.55 * ease(f, L(scene, 1, 0), 10) + 0.55 * ease(f, L(scene, 2, 0), 10))} />
            {OCT.map((_, i) => {
              const [a, b] = oct(i);
              const t = L(scene, 0, 0.1 + 0.1 * i);
              return <Seg key={i} u={u} a={a} b={b} color={i % 2 === 0 ? GRN : VIO} w={17} start={t} dur={10} end={L(scene, 1, 0.0) + 40} />;
            })}
            <Dot u={u} p={[0, 0]} r={10} start={-99} />
            {FEET_A.map((p, i) => (
              <g key={i}>
                <Seg u={u} a={[0, 0]} b={p} color={GRN} w={6} dash start={L(scene, 1, 0.3 + 0.12 * i)} dur={10} />
                <Tx u={u} p={LAB_A[i]} t="3" color={GRN} size={54} start={L(scene, 1, 0.4 + 0.12 * i)} />
              </g>
            ))}
            <Tx u={u} p={[0, -340]} t="6" color={GRN} size={56} start={L(scene, 1, 0.1)} />
            {FEET_B.map((p, i) => (
              <g key={i}>
                <Seg u={u} a={[0, 0]} b={p} color={VIO} w={6} dash start={L(scene, 2, 0.1 + 0.1 * i)} dur={10} />
                <Tx u={u} p={LAB_B[i]} t="3" color={VIO} size={54} start={L(scene, 2, 0.2 + 0.1 * i)} />
              </g>
            ))}
          </>
        )}
      </Fig>
      <Chip x={RX} y={250} start={L(scene, 2, 0.6)} color={GRN} size={64}>all eight sides: 3 from O</Chip>
      <div style={{ opacity: 0 * dim }} />
    </>
  );
};

// ============================================================ sol1-slices
export const Slices: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = L(scene, 4, 0);
  const panelEnd = t4 - 4;
  // enlarged slice in the right panel (scale 0.8, flipped so the base is at the bottom)
  const S = 0.8, X0 = 1250, Y0 = 170;
  const P0: Pt = [X0, Y0];
  const base1: Pt = [X0 + 244.3 * S, Y0 + 300 * S];
  const base2: Pt = [X0 - 30.7 * S, Y0 + 300 * S];
  const foot: Pt = [X0, Y0 + 300 * S];
  const tSl = L(scene, 1, 0.3);
  const liteT = (i: number) => L(scene, 3, 0.08 + 0.1 * i);
  return (
    <>
      <Fig v={SOLV}>
        {(u) => (
          <>
            <OctFill u={u} start={-99} fo={0.1} stroke={GRN} sw={6} />
            {OCT.map((p, i) => {
              const [a, b] = oct(i);
              return <Poly key={`s${i}`} u={u} p={[[0, 0], a, b]} fill={i % 2 === 0 ? GRN : VIO} fo={i === 0 ? 0.4 : 0.22} start={i === 0 ? L(scene, 1, 0.1) : liteT(i)} />;
            })}
            {OCT.map((p, i) => <Seg key={`c${i}`} u={u} a={[0, 0]} b={p} color={INK} w={5} start={L(scene, 0, 0.05 + 0.1 * i)} dur={10} />)}
            {OCT.map((p, i) => { const [a, b] = oct(i); return <Seg key={`b${i}`} u={u} a={a} b={b} color={i % 2 === 0 ? GRN : VIO} w={17} start={liteT(i)} dur={10} />; })}
            <Seg u={u} a={[0, 0]} b={[0, -300]} color={RED} w={6} dash start={L(scene, 1, 0.2)} dur={10} end={t4} />
            <Tx u={u} p={[36, -150]} t="3" color={RED} size={54} start={L(scene, 1, 0.5)} end={t4} />
            <RA u={u} c={[0, -300]} a={[0, 0]} b={[1, 0]} start={L(scene, 1, 0.4)} end={t4} />
            <Dot u={u} p={[0, 0]} r={9} start={-99} />
          </>
        )}
      </Fig>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: tSl < f ? win(f, tSl, panelEnd) : 0 }} width={1920} height={1080}>
        <polygon points={[P0, base1, base2].map((p) => p.join(',')).join(' ')} fill={GRN} fillOpacity={0.3} stroke={GRN} strokeWidth={6} strokeLinejoin="round" />
        <line x1={base1[0]} y1={base1[1]} x2={base2[0]} y2={base2[1]} stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <line x1={P0[0]} y1={P0[1]} x2={foot[0]} y2={foot[1]} stroke={RED} strokeWidth={6} strokeDasharray="14 10" />
        <path d={`M${foot[0]} ${foot[1] - 22} L${foot[0] + 22} ${foot[1] - 22} L${foot[0] + 22} ${foot[1]}`} fill="none" stroke={INK} strokeWidth={4} />
        <text x={foot[0] - 30} y={(P0[1] + foot[1]) / 2} textAnchor="end" dominantBaseline="central" fontSize={56} fontWeight={900} fill={RED}>3</text>
        <text x={(base1[0] + base2[0]) / 2} y={foot[1] + 46} textAnchor="middle" dominantBaseline="central" fontSize={46} fontWeight={900} fill={INK}>base</text>
      </svg>
      <Row x={RX} y={500} start={L(scene, 2, 0.45)} end={panelEnd} tex={T`\text{slice} = \dfrac12 \times \text{base} \times 3`} size={58} />
      <Row x={RX} y={640} start={L(scene, 3, 0.55)} end={panelEnd} tex={T`\text{all 8 bases together} = P`} size={58} color={INK} />
      <Row x={RX} y={150} start={L(scene, 4, 0.5)} tex={T`\dfrac12 \times 3 \times P = 33`} size={72} />
      <Row x={RX} y={330} start={L(scene, 5, 0.3)} tex={T`3 \times P = 66`} size={72} />
      <Row x={RX} y={470} start={L(scene, 5, 0.65)} tex={T`P = 22`} size={84} box={OK} />
    </>
  );
};

// ============================================================ sol1-edge
const B_BOT: [Pt, Pt, Pt, Pt] = [[-300, 300], [-244.3, 300], [30.7, 300], [300, 300]];
export const Edge: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t6 = L(scene, 6, 0);
  const fadeAll = ease(f, t6, 14);
  const sqOp = (1 - 0.8 * fadeAll) * (1 - 0.45 * ease(f, L(scene, 2, 0), 10)) ;
  return (
    <>
      <Fig v={SOLV}>
        {(u) => (
          <>
            <OctFill u={u} start={L(scene, 4, 0.1)} end={t6} fo={0.2} />
            <Squares u={u} op={sqOp} />
            {/* L2: A's bottom side, middle piece dashed red */}
            <Seg u={u} a={B_BOT[1]} b={B_BOT[2]} color={RED} w={16} dash start={L(scene, 2, 0.3)} end={t6} />
            {/* L3: the two end pieces turn violet */}
            <Seg u={u} a={B_BOT[0]} b={B_BOT[1]} color={VIO} w={16} start={L(scene, 3, 0.2)} dur={10} end={t6} />
            <Seg u={u} a={B_BOT[2]} b={B_BOT[3]} color={VIO} w={16} start={L(scene, 3, 0.4)} dur={10} end={t6} />
            {/* L5: every middle piece */}
            {OCT.map((_, i) => { if (i === 4) return null; const [a, b] = oct(i); return <Seg key={i} u={u} a={a} b={b} color={RED} w={16} dash start={L(scene, 5, 0.15 + 0.07 * i)} dur={8} end={t6} />; })}
            <Pulse u={u} p={[-107, 300]} start={L(scene, 4, 0.5)} color={RED} />
            <Outline u={u} p={UNION} color={VIO} w={14} op={fadeAll} />
          </>
        )}
      </Fig>
      <Row x={RX} y={150} start={L(scene, 0, 0.55)} tex={T`4 \times 6 = 24`} size={68} />
      <Row x={RX} y={270} start={L(scene, 1, 0.35)} tex={T`24 + 24 = 48`} size={68} />
      <Row x={RX} y={390} start={L(scene, 5, 0.7)} tex={T`\text{hidden} = 22`} size={68} color={RED} />
      <Row x={RX} y={510} start={L(scene, 6, 0.55)} tex={T`48 - 22 = 26`} size={72} box={OK} />
      <Chip x={1540} y={520} start={L(scene, 6, 0.9)} color={OK} solid size={60}>choice C</Chip>
      <Card x={RX} y={650} w={900} start={L(scene, 6, 0.15)} size={40} color={VIO}>each hidden piece belongs to ONE square, so subtract it once</Card>
      <Chime start={endOf(scene, 6)} />
    </>
  );
};

// ============================================================ sol2-tips
const MIRROR: [Pt, Pt] = [[-38.9, -380], [38.9, 380]];
const A_TIPS = [3, 7, 11, 15];
/** Fold a point over MIRROR: k = 1 in place, 0 on the line, -1 mirrored. */
const fold = ([x, y]: Pt, k: number): Pt => {
  const d = Math.hypot(...MIRROR[1]);
  const nx = MIRROR[1][1] / d, ny = -MIRROR[1][0] / d;
  const h = (1 - k) * (x * nx + y * ny);
  return [x - h * nx, y - h * ny];
};
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q0 = L(scene, 2, 0.15), q1 = L(scene, 2, 0.75);
  const rot = 90 * ease(f, q0, q1 - q0);
  const t3 = L(scene, 3, 0);
  const fl0 = L(scene, 3, 0.35), fl1 = L(scene, 3, 0.78);
  const fk = 1 - 2 * ease(f, fl0, fl1 - fl0);
  const sw = ease(f, fl1, 14);
  const t4 = L(scene, 4, 0);
  // enlarged tip (scale 1.5)
  const Cc: Pt = [1450, 160], Px: Pt = [1450 - 55.7 * 1.5, 160], Py: Pt = [1450, 160 + 269.3 * 1.5];
  const tf = ease(f, t4 + 4, 12);
  return (
    <>
      <Fig v={SOLV}>
        {(u) => (
          <>
            <OctFill u={u} start={-99} color={GREY} fo={0.25 * (1 - ease(f, L(scene, 0, 0.1), 12)) + 0.1} />
            <Squares u={u} op={1 - 0.5 * sw} />
            <g opacity={sw}><Squares u={u} swap w={9} op={1} /></g>
            {TIP_C.map((c, i) => <Poly key={c} u={u} p={tipTri(c)} fill={AMB} fo={0.75} stroke={AMB} sw={4} start={L(scene, 0, 0.2 + 0.06 * i)} />)}
            {TIP_C.map((c, i) => {
              const p = UNION[c];
              const k = 1 + 42 / Math.hypot(p[0], p[1]);
              return <Tx key={c} u={u} p={[p[0] * k, p[1] * k]} t={String(i + 1)} size={50} start={L(scene, 1, 0.08 + 0.08 * i)} end={L(scene, 2, 0.0)} />;
            })}
            {TIP_C.map((c) => <RA key={c} u={u} c={UNION[c]} a={UNION[(c + 15) % 16]} b={UNION[(c + 1) % 16]} start={L(scene, 1, 0.5)} />)}
            {/* L2: quarter turn */}
            <g opacity={win(f, q0, q1 + 20) * 0.9} transform={`rotate(${rot})`}>
              {TIP_C.map((c) => <Poly key={c} u={u} p={tipTri(c)} fill={RED} fo={0.0} stroke={RED} sw={6} start={q0} />)}
            </g>
            {/* L3: mirror line */}
            <Seg u={u} a={MIRROR[0]} b={MIRROR[1]} color={RED} w={7} dash start={t3 + 4} dur={14} />
            <Dot u={u} p={[-30.7, -300]} r={10} color={RED} start={t3 + 8} />
            <Dot u={u} p={[30.7, 300]} r={10} color={RED} start={t3 + 8} />
            {/* L3: the green square's tips fold over the line onto the purple square's */}
            {A_TIPS.map((c) => <Poly key={c} u={u} p={tipTri(c).map((p) => fold(p, fk))} stroke={RED} sw={8} start={t3 + 10} end={t4} />)}
            {/* L4: labels on the tip at corner (300,-300) */}
            <Seg u={u} a={[272, -300]} b={[362, -378]} color={INK} w={3} start={t4 + 6} dur={8} />
            <Tx u={u} p={[372, -388]} t="x" color={INK} size={56} start={t4 + 6} />
            <Tx u={u} p={[338, -165]} t="y" color={INK} size={56} start={t4 + 10} />
            <Tx u={u} p={[238, -160]} t="z" color={INK} size={56} start={t4 + 14} />
          </>
        )}
      </Fig>
      <Chip x={RX + 20} y={170} start={q0} end={t3} color={VIO} size={60}>quarter turn: lands on itself</Chip>
      <Chip x={RX + 20} y={170} start={t3 + 10} end={t4} color={RED} size={60}>flip: the 2 squares swap</Chip>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: tf }} width={1920} height={1080}>
        <polygon points={[Cc, Px, Py].map((p) => p.join(',')).join(' ')} fill={AMB} fillOpacity={0.5} stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M${Cc[0] - 26} ${Cc[1]} L${Cc[0] - 26} ${Cc[1] + 26} L${Cc[0]} ${Cc[1] + 26}`} fill="none" stroke={INK} strokeWidth={4} />
        <g fontSize={66} fontWeight={900} fill={INK} stroke="#f6f7fb" strokeWidth={9} paintOrder="stroke" textAnchor="middle" dominantBaseline="central">
          <text x={(Cc[0] + Px[0]) / 2} y={Cc[1] - 44}>x</text>
          <text x={Cc[0] + 46} y={(Cc[1] + Py[1]) / 2}>y</text>
          <text x={(Px[0] + Py[0]) / 2 - 46} y={(Px[1] + Py[1]) / 2 + 10}>z</text>
        </g>
      </svg>
    </>
  );
};

// ============================================================ sol2-facts
export const Facts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = L(scene, 0, 0.1), t1 = L(scene, 1, 0);
  return (
    <>
      <Fig v={SOLV}>
        {(u) => (
          <>
            <OctFill u={u} start={-99} fo={0.15} />
            <Squares u={u} op={0.7} />
            <Poly u={u} p={tipTri(9)} fill={VIO} fo={0.45} stroke={VIO} sw={5} start={L(scene, 0, 0.6)} end={t1} />
            {A_TIPS.map((c, i) => <Poly key={c} u={u} p={tipTri(c)} fill={AMB} fo={0.8} stroke={AMB} sw={4} start={L(scene, 1, 0.45 + 0.08 * i)} />)}
            {/* A's bottom side in three parts */}
            <Seg u={u} a={[-300, 262]} b={[-244.3, 262]} color={AMB} w={9} start={t0} dur={8} />
            <Seg u={u} a={[-244.3, 262]} b={[30.7, 262]} color={RED} w={9} start={t0 + 8} dur={10} />
            <Seg u={u} a={[30.7, 262]} b={[300, 262]} color={AMB} w={9} start={t0 + 16} dur={10} />
            <Tx u={u} p={[-272, 215]} t="x" size={56} color={INK} start={t0 + 4} />
            <Tx u={u} p={[-107, 215]} t="z" size={56} color={RED} start={t0 + 14} />
            <Tx u={u} p={[165, 215]} t="y" size={56} color={INK} start={t0 + 22} />
          </>
        )}
      </Fig>
      <Row x={RX} y={100} start={L(scene, 0, 0.55)} tex={T`x + z + y = 6`} size={72} />
      <Row x={RX} y={205} start={L(scene, 1, 0.55)} tex={T`36 - 33 = 3`} size={72} />
      <Row x={RX} y={310} start={L(scene, 2, 0.2)} tex={T`\text{tip} = \dfrac12 \times x \times y`} size={64} />
      <Row x={RX} y={494} start={L(scene, 2, 0.75)} tex={T`4 \times \dfrac12 xy = 2xy`} size={64} />
      <Row x={RX} y={692} start={L(scene, 3, 0.4)} tex={T`2xy = 3`} size={80} box={OK} />
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

// ============================================================ sol2-solve
export const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t4 = L(scene, 4, 0);
  const glow = ease(f, L(scene, 5, 0.1), 14);
  return (
    <>
      <Fig v={SOLV}>
        {(u) => (
          <>
            <OctFill u={u} start={-99} fo={0.1} />
            <Squares u={u} op={0.6} />
            {TIP_C.map((c) => <Poly key={c} u={u} p={tipTri(c)} fill={AMB} fo={0.7} stroke={AMB} sw={4} start={-99} />)}
            <Seg u={u} a={[272, -300]} b={[362, -378]} color={INK} w={3} start={-99} dur={1} />
            <Tx u={u} p={[372, -388]} t="x" color={INK} size={56} start={-99} />
            <Tx u={u} p={[338, -165]} t="y" color={INK} size={56} start={-99} />
            <Tx u={u} p={[238, -160]} t="z" color={INK} size={56} start={-99} />
            <Outline u={u} p={UNION} color={VIO} w={14} op={glow} />
          </>
        )}
      </Fig>
      <Row x={RX} y={100} start={L(scene, 0, 0.35)} end={t4} tex={T`(x + y)^2 = x^2 + y^2 + 2xy`} size={56} />
      <Row x={RX} y={190} start={L(scene, 1, 0.55)} end={t4} tex={T`= z^2 + 3`} size={56} />
      <Row x={RX} y={280} start={L(scene, 2, 0.1)} end={t4} tex={T`x + y = 6 - z`} size={56} />
      <Row x={RX} y={370} start={L(scene, 2, 0.55)} end={t4} tex={T`(6 - z)^2 = 36 - 12z + z^2`} size={56} />
      <Row x={RX} y={460} start={L(scene, 3, 0.1)} end={t4} tex={T`36 - 12z + \cancel{z^2} = \cancel{z^2} + 3`} size={56} />
      <Row x={RX} y={550} start={L(scene, 3, 0.5)} end={t4} tex={T`12z = 33`} size={56} />
      <Row x={RX} y={640} start={L(scene, 3, 0.7)} end={L(scene, 5, 0)} tex={T`z = \dfrac{33}{12} = \dfrac{11}{4}`} size={60} />
      <Row x={RX} y={110} start={L(scene, 4, 0.45)} tex={T`x + y = 6 - \dfrac{11}{4} = \dfrac{13}{4}`} size={60} />
      <Row x={RX} y={330} start={L(scene, 5, 0.6)} tex={T`8 \times \dfrac{13}{4} = 26`} size={72} box={OK} />
      <Card x={RX} y={570} w={900} start={L(scene, 6, 0.1)} size={44} color={VIO}>Area known? Slice it. Tips? A great check.</Card>
      <Chime start={endOf(scene, 5)} />
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number) => L(scene, i, 0);
  const e = (i: number) => L(scene, i + 1, 0) - 2;
  const plus = ease(f, L(scene, 4, 0.5), 10);
  return (
    <>
      <Fig v={MAINV}>
        {(u) => (
          <>
            <OctFill u={u} start={-99} end={s(1)} fo={0.12} />
            <OctFill u={u} start={s(1)} end={s(2)} fo={0.3} stroke={GRN} sw={14} />
            <Poly u={u} p={SQA} fill={GRN} fo={0.08} stroke={GRN} sw={16} start={s(2)} end={s(3)} />
            <Poly u={u} p={SQA} fill={GRN} fo={0.04} stroke={GRN} sw={7} start={-99} end={s(2)} op={0.9} />
            <Poly u={u} p={rotB(1)} fill={VIO} fo={0.04} stroke={VIO} sw={7} start={-99} end={s(2)} />
            {OCT.map((_, i) => { const [a, b] = oct(i); return <Seg key={i} u={u} a={a} b={b} color={RED} w={16} dash start={s(0) + 4 + 3 * i} dur={6} end={s(1)} />; })}
            <Outline u={u} p={UNION} color={VIO} w={13} op={win(f, s(3))} />
            <Poly u={u} p={SQA} stroke={GRN} sw={7} start={s(3)} op={0.5} />
            <Poly u={u} p={rotB(1)} stroke={VIO} sw={7} start={s(3)} op={0.5} />
          </>
        )}
      </Fig>
      <Chip x={RX} y={150} start={s(0)} end={e(0)} color={RED} size={64}>D · 48</Chip>
      <Row x={RX} y={290} start={L(scene, 0, 0.3)} end={e(0)} tex={T`24 + 24 = 48`} size={72} />
      <Lbl x={RX} y={420} start={L(scene, 0, 0.5)} end={e(0)} size={44} color={RED}>still includes the hidden 22</Lbl>
      <Chip x={RX} y={150} start={s(1)} end={e(1)} color={RED} size={64}>A · 22</Chip>
      <Row x={RX} y={290} start={L(scene, 1, 0.3)} end={e(1)} tex={T`\text{octagon} : 22`} size={72} />
      <Chip x={RX} y={150} start={s(2)} end={e(2)} color={RED} size={64}>B · 24</Chip>
      <Row x={RX} y={290} start={L(scene, 2, 0.3)} end={e(2)} tex={T`\text{one square} : 24`} size={72} />
      <Chip x={RX} y={150} start={s(3)} end={e(3)} color={OK} size={64}>C · 26</Chip>
      <Row x={RX} y={290} start={L(scene, 3, 0.15)} end={e(3)} tex={T`26 > 24`} size={80} />
      <Chip x={RX} y={440} start={L(scene, 3, 0.6)} end={e(3)} color={VIO} size={80} solid>+2</Chip>
      <Chip x={RX} y={150} start={s(4)} color={RED} size={64}>E · 70</Chip>
      {f >= L(scene, 4, 0.15) && (
        <div style={{ position: 'absolute', left: RX, top: 280, display: 'flex', gap: 28, alignItems: 'baseline', fontSize: 84, fontWeight: 900, opacity: win(f, L(scene, 4, 0.15)), whiteSpace: 'nowrap' }}>
          <span>48</span>
          <span style={{ color: RED, textDecoration: plus > 0.5 ? 'line-through' : 'none' }}>+</span>
          <span>22</span><span>= 70</span>
        </div>
      )}
      <Lbl x={RX} y={440} start={L(scene, 4, 0.65)} size={54} color={RED}>should be  −</Lbl>
      <div style={{ opacity: 0 }}><Cross u={1} p={[0, 0]} start={NEVER} /></div>
    </>
  );
};

// ============================================================ variant
const VarFig: React.FC<{ u: number; oct?: number; outline?: number; dash?: number; label?: number; eight?: boolean }> = ({ u, oct: octT = NEVER, outline = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Poly u={u} p={VOCT} fill={GRN} fo={0.28} start={octT} />
      <Poly u={u} p={VB} fill={VIO} fo={0.05} stroke={VIO} sw={7} start={-99} />
      <Poly u={u} p={VA} fill={GRN} fo={0.05} stroke={GRN} sw={7} start={-99} />
      <path d={`M${VUNION.map((q) => q.join(' ')).join(' L')} Z`} fill="none" stroke={VIO} strokeWidth={13 * u} strokeLinejoin="round" opacity={ease(f, outline, 10)} />
    </>
  );
};
const VQ: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; hl?: boolean; x?: number; y?: number; w?: number; size?: number }> = ({ scene, hl = true, x = 930, y = 90, w = 940, size = 46 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 34px', fontSize: size, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Now both squares have <Hl on={hl ? L(scene, 0, 0.55) : -99}>side length 10</Hl> and the same center. The octagon inside both squares has <Hl on={hl ? L(scene, 1, 0.2) : -99}>area 90</Hl>. What is the perimeter of the whole shape?
  </div>
);
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <VQ scene={scene} />
    <Fig v={MAINV}>
      {(u) => (
        <>
          <VarFig u={u} oct={L(scene, 1, 0.2)} outline={L(scene, 1, 0.6)} />
          <Tx u={u} p={[-345, 100]} t="10" color={GRN} size={56} start={L(scene, 0, 0.5)} />
          <Tx u={u} p={[368, -70]} t="10" color={VIO} size={56} start={L(scene, 0, 0.6)} />
          <Tx u={u} p={[0, -50]} t="90" color={INK} size={92} start={L(scene, 1, 0.3)} />
        </>
      )}
    </Fig>
    <Chip x={930} y={500} start={L(scene, 1, 0.65)} color={VIO} size={84}>perimeter = ?</Chip>
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VQ scene={scene} hl={false} x={80} y={130} w={1100} size={42} />
    <Fig v={{ tx: 480, ty: 650, s: 0.5 }}>{(u) => <VarFig u={u} oct={-99} />}</Fig>
    <Countdown scene={scene} seconds={5} x={1500} y={500} tick={TICK} />
  </>
);
export const VariantSol: SceneComponent = ({ scene }) => (
  <>
    <Fig v={MAINV}>
      {(u) => (
        <>
          <VarFig u={u} oct={-99} outline={L(scene, 3, 0.2)} />
          <Seg u={u} a={[0, 0]} b={[0, -300]} color={RED} w={6} dash start={L(scene, 0, 0.3)} dur={10} />
          <RA u={u} c={[0, -300]} a={[0, 0]} b={[1, 0]} start={L(scene, 0, 0.5)} />
          <Tx u={u} p={[38, -150]} t="5" color={RED} size={56} start={L(scene, 0, 0.6)} />
          <Tx u={u} p={[0, 70]} t="90" color={INK} size={80} start={-99} />
        </>
      )}
    </Fig>
    <Row x={RX} y={100} start={L(scene, 0, 0.4)} tex={T`10 \div 2 = 5`} size={64} />
    <Row x={RX} y={200} start={L(scene, 1, 0.3)} tex={T`\dfrac12 \times 5 \times P = 90`} size={64} />
    <Row x={RX} y={360} start={L(scene, 1, 0.5)} tex={T`5 \times P = 180`} size={64} />
    <Row x={RX} y={460} start={L(scene, 1, 0.78)} tex={T`P = 36`} size={72} box={OK} />
    <Row x={RX} y={600} start={L(scene, 2, 0.55)} tex={T`40 + 40 = 80`} size={64} />
    <Row x={RX} y={710} start={L(scene, 3, 0.5)} tex={T`80 - 36 = 44`} size={72} box={OK} />
    <Chip x={1560} y={720} start={L(scene, 3, 0.85)} color={OK} solid size={56}>44</Chip>
    <Chime start={endOf(scene, 3)} />
  </>
);

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <Fig v={{ tx: 400, ty: 450, s: 0.8 }}>
      {(u) => (
        <>
          <OctFill u={u} start={-99} fo={0.15} stroke={GRN} sw={7} />
          <Squares u={u} op={0.5} />
          {OCT.map((p, i) => <Seg key={i} u={u} a={[0, 0]} b={p} color={INK} w={5} start={L(scene, 0, 0.05 + 0.05 * i)} dur={8} />)}
          <Outline u={u} p={UNION} color={VIO} w={13} op={ease(useCurrentFrame(), L(scene, 1, 0.1), 12)} />
        </>
      )}
    </Fig>
    <Row x={760} y={230} start={L(scene, 0, 0.4)} tex={T`\text{area} = \dfrac12 \times \text{distance} \times \text{perimeter}`} size={52} />
    <Row x={760} y={460} start={L(scene, 1, 0.4)} tex={T`\begin{aligned}\text{outline} &= \text{perimeter} + \text{perimeter} \\ &\quad - \text{overlap's perimeter}\end{aligned}`} size={52} />
    <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
  </>
);
void [lp, SQB, VIO, VA, _Badge];
