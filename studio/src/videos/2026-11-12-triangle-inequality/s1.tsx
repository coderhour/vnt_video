import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { SFX, Sfx } from '../../lib/Short';
import { C } from '../../lib/theme';
import { Bar, TriT } from './figs';
import { AMB, BLU, Chime, Eq, GRN, Lbl, Mk, RED, Say, Seg, Tag, TokRow, VIO, cl, pulse, type Tok } from './parts';
import { kf, meetAngles, sMap, Straws, tipsOf } from './straws';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);
export const SM = sMap(480, 690, 120);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const tA = (s = 'a') => cl('#7b61ff', s);
export const tB = (s = 'b') => cl('#f59f0a', s);
export const tC = (s = 'c') => cl('#0cc281', s);
export const tX = (s = 'x') => cl('#3c83f6', s);

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const th = kf(f, [[0, 0], [95, 0], [150, 75], [200, 30], [240, 30], [285, 0]]);
  const arc = kf(f, [[0, 0], [95, 0], [150, 75], [700, 75]]);
  const q = F(f, 125, 10) * (1 - F(f, 240, 10));
  const gap = F(f, at(scene, 1, 0.45), 10);
  return (
    <>
      <Sfx at={at(scene, 0, 0.9)} src={SFX.whoosh} volume={0.25} />
      <Stage>
        <Straws m={SM} lb={4} th={th} ph={th} arcA={arc} arcB={arc} qMark={q} gap={gap} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 130, display: 'flex', justifyContent: 'center', fontSize: 104, fontWeight: 900, opacity: F(f, at(scene, 1, 0.0), 14), transform: `translateY(${(1 - F(f, at(scene, 1, 0.0), 14)) * 24}px)` }}>
        The Triangle Inequality
      </div>
    </>
  );
};

// =====================================================================================
const FA = [1050, 520] as [number, number];
const KT = 70;

export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = F(f, 0, 30);
  const m = sMap(lerp(480, 110, t), lerp(690, 250, t), lerp(120, 48, t));
  const l6 = pulse(f, at(scene, 6, 0.05), at(scene, 6, 0.6));
  const draw = ease(f, 40, 70);
  const figT = 1 - F(f, at(scene, 5, 0.0), 10);
  // L2 -> bars
  const barsIn = F(f, at(scene, 1, 0.3), 16);
  const barsOut = 1 - F(f, at(scene, 2, 0.0) - 6, 8);
  const gl1 = pulse(f, at(scene, 1, 0.1), at(scene, 1, 0.55));
  // L3: shortest two vs longest
  const pa = pulse(f, at(scene, 3, 0.35), at(scene, 3, 0.55));
  const pc = pulse(f, at(scene, 3, 0.58), at(scene, 3, 0.85));
  const g = (i: number, tt: number) => F(f, at(scene, i, tt), 10);
  const formula: Tok[] = [
    { tex: 'a', color: VIO, show: g(2, 0.04) },
    { tex: '+', show: g(2, 0.1) },
    { tex: 'b', color: AMB, show: g(2, 0.14) },
    { tex: '>', show: g(2, 0.24) },
    { tex: 'c', color: GRN, show: g(2, 0.36) },
  ];
  const r1: Tok[] = [
    { tex: 'b', color: AMB, show: g(2, 0.58) },
    { tex: '+', show: g(2, 0.62) },
    { tex: 'c', color: GRN, show: g(2, 0.66) },
    { tex: '>', show: g(2, 0.7) },
    { tex: 'a', color: VIO, show: g(2, 0.74) },
  ];
  const r2: Tok[] = [
    { tex: 'a', color: VIO, show: g(2, 0.8) },
    { tex: '+', show: g(2, 0.84) },
    { tex: 'c', color: GRN, show: g(2, 0.88) },
    { tex: '>', show: g(2, 0.92) },
    { tex: 'b', color: AMB, show: g(2, 0.96) },
  ];
  // L5: 3-4-5
  const mini = F(f, at(scene, 5, 0.02), 20) * (1 - F(f, at(scene, 6, 0.0), 8));
  const MP = (x: number, y: number): [number, number] => [1120 + 70 * x, 650 - 70 * y];
  const row345: Tok[] = [
    { tex: '3', color: VIO, show: g(5, 0.14) },
    { tex: '+', show: g(5, 0.2) },
    { tex: '4', color: AMB, show: g(5, 0.26) },
    { tex: '=', show: g(5, 0.34) },
    { tex: '7', show: g(5, 0.44) },
    { tex: '>', show: g(5, 0.54) },
    { tex: '5', color: GRN, show: g(5, 0.6) },
  ];
  const row348: Tok[] = [
    { tex: '3', color: VIO, show: g(6, 0.14) },
    { tex: '+', show: g(6, 0.2) },
    { tex: '4', color: AMB, show: g(6, 0.26) },
    { tex: '=', show: g(6, 0.34) },
    { tex: '7', show: g(6, 0.42) },
    { tex: '<', color: RED, show: g(6, 0.56) },
    { tex: '8', color: GRN, show: g(6, 0.64) },
  ];
  return (
    <>
      <Stage>
        <Straws m={m} lb={4} th={0} ph={0} ts={lerp(1, 0.4, t)} labelSize={lerp(48, 36, t)} gap={F(f, 0, 30)} brightA={l6 * 0.9} brightB={l6 * 0.9} brightC={l6 * 0.9} />
        <TriT A={FA} k={KT} draw={draw} o={figT} ga={Math.max(gl1, pa)} gb={Math.max(gl1, pa)} gc={pc} />
        {/* bars: c vs a + b */}
        <g transform={`translate(0 ${(1 - barsIn) * -60})`} opacity={barsIn * barsOut}>
          <Bar x={1050} y={650} k={56} segs={[[8, GRN]]} />
          <Bar x={1050} y={710} k={56} segs={[[3, VIO], [7, AMB]]} />
          <line x1={1050 + 8 * 56} x2={1050 + 8 * 56} y1={618} y2={742} stroke={GRN} strokeWidth={4} strokeDasharray="8 8" />
          <Lbl p={[1010, 650]} text="c" color={GRN} size={50} anchor="end" />
          <Lbl p={[1010, 710]} text="a + b" color={C.ink} size={44} anchor="end" />
        </g>
        {/* 3-4-5 */}
        {mini > 0 && (
          <g opacity={mini}>
            <polygon points={`${MP(0, 0)} ${MP(4, 0)} ${MP(0, 3)}`} fill={C.primary} fillOpacity={0.1} />
            <Seg a={MP(0, 0)} b={MP(0, 3)} color={VIO} />
            <Seg a={MP(0, 0)} b={MP(4, 0)} color={AMB} />
            <Seg a={MP(4, 0)} b={MP(0, 3)} color={GRN} />
            <Lbl p={[MP(0, 1.5)[0] - 40, MP(0, 1.5)[1]]} text="3" color={VIO} size={54} />
            <Lbl p={[MP(2, 0)[0], MP(2, 0)[1] + 42]} text="4" color={AMB} size={54} />
            <Lbl p={[MP(2, 1.5)[0] + 36, MP(2, 1.5)[1] - 30]} text="5" color={GRN} size={54} />
          </g>
        )}
      </Stage>
      <Tag x={1050} y={600} start={at(scene, 0, 0.55)} out={at(scene, 1, 0.0)} color={BLU} size={48}>triangle inequality</Tag>
      <Tag x={1050} y={755} start={at(scene, 1, 0.5)} out={at(scene, 2, 0.0) - 6} color={VIO} size={46}>two sides {'>'} third side</Tag>
      {/* formula card */}
      <div style={{ position: 'absolute', left: 100, top: 420, width: 620, height: 160, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, at(scene, 2, 0.0), 8) }} />
      <TokRow x={140} y={436} toks={formula} size={96} />
      <TokRow x={140} y={610} toks={r1} size={64} />
      <TokRow x={140} y={700} toks={r2} size={64} />
      <Mk x={520} y={616} ok start={at(scene, 4, 0.2)} />
      <Mk x={520} y={706} ok start={at(scene, 4, 0.28)} />
      <Say x={595} y={610} w={380} size={40} start={at(scene, 4, 0.4)} color={C.ink}>automatic: longest + anything {'>'} shorter</Say>
      <Tag x={1050} y={700} start={at(scene, 3, 0.1)} out={at(scene, 5, 0.0)} color={BLU} size={46}>shortest two vs. longest</Tag>
      {/* check rows */}
      <TokRow x={1060} y={705} toks={row345} size={64} out={at(scene, 6, 0.02)} />
      <TokRow x={1060} y={705} toks={row348} size={64} />
      <Mk x={1590} y={715} ok start={at(scene, 5, 0.9)} out={at(scene, 6, 0.0)} />
      <Mk x={1590} y={715} ok={false} start={at(scene, 6, 0.72)} />
    </>
  );
};

// =====================================================================================
const LB_LETTERS = { a: 'a', b: 'b', c: 'c' };

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => at(scene, i, x);
  const mt = meetAngles(3, 7, 8);
  // standing 60 (L1) -> flat (L2) -> lift 50 (L3) -> flat -> L4 (b grows to 5, lift 10) -> L5 (lift, grow, meet)
  const th = kf(f, [
    [0, 0], [t(1, 0.1), 0], [t(1, 0.14), 60], [t(2, 0.12), 60], [t(2, 0.5), 0],
    [t(4, 0.05), 0], [t(4, 0.7), 50], [t(4, 0.92), 50], [t(4, 1.0), 0],
    [t(5, 0.5), 0], [t(5, 0.58), 10], [t(5, 0.66), 10], [t(5, 0.74), 0],
    [t(6, 0.04), 0], [t(6, 0.16), 20], [t(6, 0.5), 20], [t(6, 0.8), mt.th],
  ]);
  const ph = kf(f, [
    [0, 0], [t(1, 0.1), 0], [t(1, 0.14), 60], [t(2, 0.12), 60], [t(2, 0.5), 0],
    [t(4, 0.05), 0], [t(4, 0.7), 50], [t(4, 0.92), 50], [t(4, 1.0), 0],
    [t(5, 0.5), 0], [t(5, 0.58), 10], [t(5, 0.66), 10], [t(5, 0.74), 0],
    [t(6, 0.04), 0], [t(6, 0.16), 20], [t(6, 0.5), 20], [t(6, 0.8), mt.ph],
  ]);
  const lb = kf(f, [[0, 4], [t(5, 0.02), 4], [t(5, 0.22), 5], [t(6, 0.16), 5], [t(6, 0.34), 7]]);
  const oa = F(f, t(1, 0.12), 10);
  const ob = F(f, t(1, 0.4), 10);
  const q = 0.6 * F(f, t(1, 0.62), 10) * (1 - F(f, t(2, 0.1), 8));
  const gapOn = F(f, t(3, 0.45), 8) * (1 - F(f, t(5, 0.0), 8));
  const shadow = F(f, t(4, 0.2), 10) * (1 - F(f, t(4, 0.97), 6));
  const dot45 = F(f, t(5, 0.3), 6) * (1 - F(f, t(6, 0.0), 6));
  const tri = F(f, t(6, 0.82), 14);
  const sumBar = F(f, t(2, 0.55), 12);
  const { ta } = tipsOf(8, 3, lb, th, ph);
  const cpos = SM(mt.x, mt.y);
  const landed = F(f, t(6, 0.8), 4);
  const ring = ease(f, t(6, 0.82), 22);
  // L6 traces
  const tr = (i: number, a: number, d: number) => ease(f, t(i, a), d);
  const A = SM(0, 0);
  const B = SM(8, 0);
  const Cp = SM(mt.x, mt.y);
  const lerp2 = (p: [number, number], q2: [number, number], u: number): [number, number] => [p[0] + (q2[0] - p[0]) * u, p[1] + (q2[1] - p[1]) * u];
  const d1 = tr(8, 0.1, 22);
  const d2 = tr(8, 0.45, 22);
  const straight = tr(7, 0.3, 26);
  const showTri = f >= t(6, 0.82);
  void ta;
  const rowOut6 = 1 - F(f, t(7, 0.0), 8);
  return (
    <>
      <Sfx at={t(6, 0.04)} src={SFX.whoosh} volume={0.2} />
      <Chime at={t(6, 0.97)} />
      <Stage>
        <Straws
          m={SM}
          lb={lb}
          th={th}
          ph={ph}
          labels={LB_LETTERS}
          oa={oa}
          ob={ob}
          oc={1}
          hingeO={F(f, t(0, 0.7), 10)}
          labelSize={52}
          gap={gapOn}
          shadow={shadow}
          tri={tri}
          qMark={q}
          meetDot={dot45}
          brightA={pulse(f, t(4, 0.1), t(4, 0.7)) * 0.8}
          brightB={pulse(f, t(4, 0.1), t(4, 0.7)) * 0.8}
        />
        {/* a + b bar, with c's length marked */}
        <g opacity={sumBar}>
          <Bar x={SM(0, 0)[0]} y={270} k={120} segs={[[3, VIO], [lb, AMB]]} />
          <line x1={B[0]} x2={B[0]} y1={236} y2={304} stroke={GRN} strokeWidth={5} strokeDasharray="9 8" />
          <Lbl p={[B[0], 215]} text="c" color={GRN} size={46} />
        </g>
        <Lbl p={[cpos[0], cpos[1] - 52]} text="C" size={52} o={F(f, t(7, 0.0), 10)} />
        {landed > 0 && ring > 0 && ring < 1 && <circle cx={cpos[0]} cy={cpos[1]} r={20 + 60 * ring} fill="none" stroke={GRN} strokeWidth={8 * (1 - ring)} opacity={1 - ring} />}
        {/* L6: detour vs straight */}
        {d1 > 0 && showTri && (
          <g>
            <Seg a={A} b={lerp2(A, Cp, d1)} color="#4c3acc" w={9} dash="16 12" />
            <Seg a={Cp} b={lerp2(Cp, B, d2)} color="#c67c00" w={9} dash="16 12" />
          </g>
        )}
        {straight > 0 && showTri && (() => {
          const y = A[1] + 11 + 24;
          const e = lerp2([A[0], y], [B[0] - 14, y], straight);
          return (
            <g stroke={GRN} fill="none" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
              <line x1={A[0]} y1={y} x2={e[0]} y2={y} />
              <path d={`M ${e[0] - 4} ${y - 18} L ${e[0] + 18} ${y} L ${e[0] - 4} ${y + 18}`} />
            </g>
          );
        })()}
      </Stage>
      <Eq x={480} y={150} start={t(2, 0.55)} tex={`${tA()} + ${tB()}`} size={52} />
      <Tag x={120} y={125} start={t(0, 0.4)} out={t(2, 0.0)} color={GRN} size={46}>c = longest</Tag>
      <Eq x={900} y={95} start={t(3, 0.5)} out={t(5, 0.0)} tex={`${tA()} + ${tB()} < ${tC()}`} size={76} color={RED} />
      <Tag x={120} y={125} start={t(4, 0.3)} out={t(5, 0.0)} color={C.red} size={46}>lifting reaches less far</Tag>
      <Eq x={900} y={95} start={t(5, 0.2)} out={t(6, 0.0)} tex={`{\\color{#ef4343}a + b = c}`} size={76} />
      <Tag x={120} y={125} start={t(5, 0.7)} out={t(6, 0.0)} color={C.red} size={46}>flat: a line, not a triangle</Tag>
      <Eq x={900} y={95} start={t(6, 0.36)} out={t(7, 0.0)} tex={`{\\color{#21c45d}a + b > c}`} size={76} />
      <Tag x={120} y={125} start={t(6, 0.52)} out={t(7, 0.0)} color={GRN} size={46}>extra length → the corner lifts</Tag>
      <Tag x={640} y={600} start={t(7, 0.4)} out={t(9, 0.0)} color={GRN} size={44}>straight = shortest</Tag>
      <Tag x={1000} y={330} start={t(8, 0.7)} out={t(9, 0.0)} color={VIO} size={44}>detour = longer</Tag>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 110, display: 'flex', justifyContent: 'center', opacity: F(f, t(9, 0.15), 14) }}>
        <div style={{ background: C.card, borderRadius: 32, padding: '14px 44px', fontSize: 58, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.1)', border: `4px solid ${C.primary}` }}>
          Short sides need <span style={{ color: GRN }}>extra length</span> to meet.
        </div>
      </div>
      <div style={{ display: 'none' }}>{rowOut6}{pop(f, 0)}</div>
    </>
  );
};
