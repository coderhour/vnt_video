import { useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Choices } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { AMB, AMB_D, Badge, Cl, GRN, GRN_D, PolyFig, QuestionCard, VIO, arcPath } from './figs';
import { Eq, Lbl, Say, Tag, TICK, pulse } from './parts';

void Badge;
const rad = (d: number) => (d * Math.PI) / 180;
const F = (f: number, a: number, d = 12) => ease(f, a, d);

export const MAIN = { first: 3, b: 7, c: 42 };

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number) => F(f, at(scene, 0, a), 18);
  const l = (a: number) => pop(f, at(scene, 0, a) + 6);
  const ring = F(f, at(scene, 0, 0.78), 22);
  const t1 = at(scene, 0, 0.72);
  const P: Pt = [900, 560];
  return (
    <>
      <Stage>
        <PolyFig first={3} b={7} c={42} P={P} s={210} uid="intro" grow={[g(0.2), g(0.34), g(0.5)]} labelO={[l(0.2), l(0.34), l(0.5)]} labelSize={60} />
        {ring > 0 && (
          <path d={arcPath(P, 40, 0, 359.9 * ring)} fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        )}
      </Stage>
      <div style={{ position: 'absolute', left: P[0] + 250, top: P[1] + 70, ...fadeUp(f, at(scene, 0, 0.82)), background: '#fff', borderRadius: 999, padding: '4px 36px', boxShadow: '0 6px 20px rgba(30,40,80,0.1)' }}>
        <Tex tex="360^\circ" size={68} />
      </div>
      <Say x={1270} y={170} start={t1 + 4} size={84} weight={900} w={600}>
        How many <span style={{ color: VIO }}>pairs</span>?
      </Say>
      <Tag x={1270} y={380} start={t1 + 30} color={GRN} size={64}>
        (7, 42)
      </Tag>
    </>
  );
};

// =====================================================================================
const QX = 840;
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hl = at(scene, 1, 0.05);
  return (
    <>
      <Stage>
        <PolyFig first={3} b={7} c={42} P={[470, 570]} s={125} uid="q" clip={[0, 0, 800, 860]} labelSize={52} />
      </Stage>
      <QuestionCard x={QX} y={150} w={1000} start={4} hl={hl} />
      <Choices x={QX} y={640} start={(i) => at(scene, 2, 0.5) + i * 7} items={[2, 3, 4, 5, 6].map(String)} />
      <div style={{ opacity: 0 }}>{f}</div>
    </>
  );
};

// =====================================================================================
const HexIcon: React.FC<{ c: Pt; R: number; o: number; start: number }> = ({ c, R, o, start }) => {
  const f = useCurrentFrame();
  const v = (k: number): Pt => [c[0] + R * Math.cos(rad(60 * k)), c[1] - R * Math.sin(rad(60 * k))];
  const pts = [0, 1, 2, 3, 4, 5].map(v);
  const tick = (k: number) => {
    const a = pts[k];
    const b = pts[(k + 1) % 6];
    const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const u: Pt = [(b[0] - a[0]) / R, (b[1] - a[1]) / R];
    return <line key={k} x1={m[0] - u[1] * 20} y1={m[1] + u[0] * 20} x2={m[0] + u[1] * 20} y2={m[1] - u[0] * 20} stroke={VIO} strokeWidth={9} strokeLinecap="round" opacity={F(f, start + k * 4, 8)} />;
  };
  return (
    <g opacity={o}>
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={0.12} stroke={VIO} strokeWidth={8} strokeLinejoin="round" />
      {[0, 1, 2, 3, 4, 5].map(tick)}
      {pts.map((p, k) => {
        return <path key={k} d={arcPath(p, 40, 60 * k + 120, 60 * k + 240)} fill="none" stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={F(f, start + 30 + k * 4, 8)} />;
      })}
    </g>
  );
};

export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hexIn = F(f, at(scene, 1, 0.05), 12) * (1 - F(f, at(scene, 2, 0), 10));
  const arcs = F(f, at(scene, 2, 0.05), 14);
  return (
    <>
      <Stage>
        <PolyFig first={3} b={7} c={42} P={[470, 570]} s={150} uid="asked" clip={[0, 0, 900, 860]} labelSize={52} ld={0.7} arcs={arcs} />
        <HexIcon c={[1380, 520]} R={160} o={hexIn} start={at(scene, 1, 0.1)} />
      </Stage>
      <Say x={1000} y={170} start={at(scene, 1, 0.05)} out={at(scene, 2, 0)} size={46} w={880}>
        all sides equal, all corners equal
      </Say>
      <Tag x={1000} y={300} start={at(scene, 2, 0.35)} color={VIO} size={58}>
        corners = 360°
      </Tag>
      <Tag x={1000} y={420} start={at(scene, 2, 0.7)} color={GRN_D} size={50}>
        find every pair (b, c), b {'<'} c
      </Tag>
    </>
  );
};

// =====================================================================================
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={100} y={150} w={1050} start={0} />
    <Choices x={100} y={560} start={(i) => 4 + i * 3} items={[2, 3, 4, 5, 6].map(String)} />
    <Countdown scene={scene} seconds={5} x={1530} y={520} tick={TICK} />
  </>
);

// =====================================================================================
// Walking round a hexagon
const HC: Pt = [480, 500];
const HR = 220;
const hv = (j: number): Pt => {
  const k = (4 + j) % 6; // start at the bottom-left corner, walk counter-clockwise
  return [HC[0] + HR * Math.cos(rad(60 * k)), HC[1] - HR * Math.sin(rad(60 * k))];
};
const ext = (p: Pt, h: number, d: number): Pt => [p[0] + d * Math.cos(rad(h)), p[1] - d * Math.sin(rad(h))];

const TurnArc: React.FC<{ j: number; o: number; label?: number; ext2?: boolean }> = ({ j, o, label = 0, ext2 = true }) => {
  if (o <= 0) return null;
  const v = hv(j + 1);
  const h = 60 * j;
  const e = ext(v, h, 110);
  const lp = ext(v, h + 30, 120);
  return (
    <g opacity={o}>
      {ext2 && <line x1={v[0]} y1={v[1]} x2={e[0]} y2={e[1]} stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" strokeLinecap="round" />}
      <path d={arcPath(v, 70, h, h + 60)} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
      {label > 0 && <Lbl p={lp} text="60°" color={VIO} size={50} o={label} />}
    </g>
  );
};

export const Turns: SceneComponent = ({ scene }) => {
  const LL = (i: number, t = 0) => i === 0 ? at(scene, 0, t) : i === 1 ? at(scene, 1, 0.42 * t) : i === 2 ? at(scene, 1, 0.5 + 0.5 * t) : at(scene, i - 1, t);
  const f = useCurrentFrame();
  const e0a = LL(0, 0.55);
  const e0b = LL(0, 0.97);
  const s0 = LL(1, 0.03);
  const slot = (LL(1, 0.9) - s0) / 5;
  const A: number[] = [e0a];
  const B: number[] = [e0b];
  for (let j = 1; j < 6; j++) {
    A.push(s0 + (j - 1) * slot);
    B.push(s0 + (j - 1) * slot + 0.62 * slot);
  }
  // walker
  let j = 0;
  for (let k = 0; k < 6; k++) if (f >= A[k]) j = k;
  const q = Math.max(0, Math.min(1, (f - A[j]) / (B[j] - A[j])));
  const p0 = hv(j);
  const p1 = hv(j + 1);
  const pos: Pt = [p0[0] + (p1[0] - p0[0]) * q, p0[1] + (p1[1] - p0[1]) * q];
  const nextA = j < 5 ? A[j + 1] : B[5] + 0.3 * slot;
  const turnP = f > B[j] ? Math.max(0, Math.min(1, (f - B[j]) / Math.max(1, nextA - B[j]))) : 0;
  const heading = 60 * j + 60 * turnP;
  const wo = F(f, LL(0, 0.35), 10) * (1 - F(f, LL(4, 0.0), 10));
  const counted = B.filter((b) => f >= b).length;
  const hexO = 1 - F(f, LL(4, 0), 10);
  const arcFade = 1 - 0.85 * F(f, LL(2, 0), 10);
  const gen = F(f, LL(3, 0.1), 12);
  const PX = 960;
  // L2: one corner, inside + outside
  const cv = hv(1);
  const corner2 = F(f, LL(2, 0.35), 12);
  const cLab = ext(cv, 120, 112);
  // triangle (L4)
  const tri: Pt[] = [
    [300, 720],
    [700, 720],
    [500, 374],
  ];
  const triO = F(f, LL(4, 0.0), 10);
  const walker = (
    <g transform={`translate(${pos[0]} ${pos[1]}) rotate(${-heading})`} opacity={wo}>
      <path d="M 26 0 L -18 -20 L -8 0 L -18 20 Z" fill={AMB} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
  return (
    <>
      <Stage>
        <g opacity={hexO}>
          <polygon points={[0, 1, 2, 3, 4, 5].map((k) => hv(k).join(',')).join(' ')} fill={GRN} fillOpacity={0.14} stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <TurnArc key={k} j={k} o={F(f, B[k], 8) * (k === 0 ? 1 : arcFade)} label={k === 0 ? F(f, B[0], 8) * (1 - 0.0) : 0} ext2={k === 0 || f < LL(2, 0)} />
          ))}
          {/* corner at v1: inside arc + 120 label */}
          <path d={arcPath(cv, 52, 60, 180)} fill="none" stroke={GRN_D} strokeWidth={10} strokeLinecap="round" opacity={corner2} />
          <Lbl p={cLab} text="120°" color={GRN_D} size={50} o={corner2} />
          {walker}
        </g>
        {/* equilateral triangle: turn 120, corner 60 */}
        <g opacity={triO}>
          <polygon points={tri.map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={0.14} stroke={VIO} strokeWidth={8} strokeLinejoin="round" />
          <line x1={tri[1][0]} y1={tri[1][1]} x2={tri[1][0] + 130} y2={tri[1][1]} stroke={C.muted} strokeWidth={5} strokeDasharray="12 10" strokeLinecap="round" />
          <path d={arcPath(tri[1], 66, 0, 120)} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" opacity={F(f, LL(4, 0.15), 10)} />
          <Lbl p={ext(tri[1], 60, 128)} text="120°" color={VIO} size={50} o={F(f, LL(4, 0.15), 10)} />
          <path d={arcPath(tri[1], 46, 120, 180)} fill="none" stroke={GRN_D} strokeWidth={10} strokeLinecap="round" opacity={F(f, LL(4, 0.55), 10)} />
          <Lbl p={ext(tri[1], 150, 108)} text="60°" color={GRN_D} size={50} o={F(f, LL(4, 0.55), 10)} />
        </g>
      </Stage>
      {/* L1 counters */}
      <Say x={PX} y={185} start={LL(1, 0.12)} out={LL(3, 0)} size={64} w={900} weight={900}>
        <span style={{ color: VIO }}>{counted}</span> {counted === 1 ? 'turn' : 'turns'}
        {f >= LL(1, 0.9) && <span> = 360°</span>}
      </Say>
      <Say x={PX} y={290} start={LL(1, 0.88)} out={LL(3, 0)} size={64} w={900} weight={900} color={VIO}>
        each turn = 60°
      </Say>
      {/* L2 */}
      <Eq x={PX} y={440} start={LL(2, 0.55)} out={LL(3, 0)} tex={`180^\\circ - ${Cl(VIO, '60^\\circ')} = ${Cl(GRN_D, '120^\\circ')}`} size={64} />
      <Say x={PX} y={560} start={LL(2, 0.2)} out={LL(3, 0)} size={44} w={860} color={C.muted}>
        corner + turn = a straight line (180°)
      </Say>
      {/* L3 general */}
      <Eq x={PX} y={210} start={LL(3, 0.35)} bg tex={`\\text{turn}=\\dfrac{360^\\circ}{n}`} size={72} />
      <Eq x={PX} y={440} start={LL(3, 0.65)} bg tex={`\\text{corner}=180^\\circ-\\text{turn}`} size={72} />
      <Say x={PX} y={620} start={LL(3, 0.4)} out={LL(4, 0.1)} size={44} w={860} color={C.muted}>
        n = number of sides
      </Say>
      <div style={{ opacity: gen * 0 }} />
      {/* L4 triangle */}
      <Eq x={PX} y={570} start={LL(4, 0.2)} tex={`\\text{turn}=\\dfrac{360^\\circ}{3}=${Cl(VIO, '120^\\circ')}`} size={60} />
      <Eq x={PX} y={730} start={LL(4, 0.6)} tex={`\\text{corner}=180^\\circ-120^\\circ=${Cl(GRN_D, '60^\\circ')}`} size={60} />
      <div style={{ display: 'none' }}>{[AMB_D, clamp].length}</div>
    </>
  );
};
