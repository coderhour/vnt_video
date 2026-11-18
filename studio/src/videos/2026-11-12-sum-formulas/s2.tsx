import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { CFig, F, HBrace, NEUT, OFig, PRow, SLATE, T, TexAt, VBrace, arms, tint, TRI } from './figs';
import { AMB_F, Chime, Say, TEAL, TEAL_F, VIO, pulse, tBl, tN, tP, win } from './parts';

// ============================================================================================
// proof-squares: three number triangles (Figure Q)
// ============================================================================================
const STEP = 110;
const RS = STEP * Math.sqrt(3) / 2; // 95.26
type Pt2 = [number, number];
const spot = (cx: number, top: number, r: number, c: number, step = STEP): Pt2 => [cx + (c - (r + 1) / 2) * step, top + (r - 1) * step * Math.sqrt(3) / 2];
const SPOTS: [number, number][] = [];
for (let r = 1; r <= 4; r++) for (let c = 1; c <= r; c++) SPOTS.push([r, c]);
const ORIG = (r: number, _c: number) => r;
const AV = (_r: number, c: number) => 5 - c;
const BV = (r: number, c: number) => 4 - r + c;
const rot = (p: Pt2, g: Pt2, deg: number): Pt2 => {
  const t = (deg * Math.PI) / 180;
  const dx = p[0] - g[0];
  const dy = p[1] - g[1];
  return [g[0] + dx * Math.cos(t) - dy * Math.sin(t), g[1] + dx * Math.sin(t) + dy * Math.cos(t)];
};
const lerp = (a: Pt2, b: Pt2, t: number): Pt2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const TOP = 300;
const MX = 760;
const MTOP = 260;
const MSTEP = 150;
const mspot = (r: number, c: number) => spot(MX, MTOP, r, c, MSTEP);
const OFFS: Pt2[] = [[0, -24], [-28, 20], [28, 20]];
const KCOL = [C.ink, C.amber, TEAL];

export const ProofSquares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  // timings
  const slideT = a(2, 0.08);
  const rotA = a(2, 0.38);
  const rotB = a(2, 0.62);
  const mergeT = a(3, 0.04);
  const slide = F(f, slideT, 30);
  const tA = F(f, rotA, 35);
  const tB = F(f, rotB, 35);
  const merge = F(f, mergeT, 40);
  const cxs = [400, 400 + (960 - 400) * slide, 400 + (1520 - 400) * slide];
  const collapse = (idx: number) => F(f, a(4, 0.72) + idx * 4, 10);
  const hops = [a(4, 0.1), a(4, 0.2), a(4, 0.3), a(4, 0.4)];
  const hopSpots: [number, number][] = [[1, 1], [2, 1], [3, 2], [4, 2]];
  const hopIdx = f >= hops[3] ? 3 : f >= hops[2] ? 2 : f >= hops[1] ? 1 : 0;
  const hopP = hopIdx === 0 ? 0 : F(f, hops[hopIdx], 12);
  const ring: Pt2 = lerp(mspot(...hopSpots[Math.max(0, hopIdx - 1)]), mspot(...hopSpots[hopIdx]), hopIdx === 0 ? 1 : hopP);
  const ringO = F(f, a(3, 0.36), 8) * (1 - F(f, a(4, 0.7), 8)) * (1 - F(f, a(5, 0.0), 8));
  const prev = hopSpots[Math.max(0, hopIdx - 1)];
  const cur = hopSpots[hopIdx];
  const dl = (fn: (r: number, c: number) => number) => fn(cur[0], cur[1]) - fn(prev[0], prev[1]);
  const deltas = hopIdx === 0 ? [0, 0, 0] : [dl(ORIG), dl(AV), dl(BV)];
  const fmt = (d: number) => (d > 0 ? `+${d}` : d < 0 ? `−${-d}` : '0');
  const chipsO = F(f, hops[0], 8) * (1 - F(f, a(4, 0.7), 8));
  const figOut = 1 - F(f, a(7, 0.0), 14);
  const circO = (1 - merge) * figOut;

  const trianglePos = (kind: 0 | 1 | 2, r: number, c: number): Pt2 => {
    const cx = cxs[kind];
    const g: Pt2 = [cx, TOP + 190.5];
    const p1 = spot(cx, TOP, r, c);
    if (kind === 0) return p1;
    const th = kind === 1 ? 120 : -120;
    const tr = kind === 1 ? tA : tB;
    return rot(p1, g, -th * (1 - tr));
  };
  const valOf = (kind: 0 | 1 | 2, r: number, c: number) => (kind === 0 ? ORIG(r, c) : kind === 1 ? AV(r, c) : BV(r, c));
  const tint3 = [
    { fill: NEUT, stroke: SLATE },
    { fill: AMB_F, stroke: C.amber },
    { fill: TEAL_F, stroke: TEAL },
  ];
  const showKind = (k: number) => (k === 0 ? 1 : F(f, slideT - 2, 6));
  const rowAppear = (r: number, c: number) => (r === 1 ? 3 : a(0, 0.38 + (r - 1) * 0.17) + c * 3);

  return (
    <>
      <Stage>
        {/* merged spots */}
        {SPOTS.map(([r, c], idx) => {
          const m = mspot(r, c);
          const col = collapse(idx);
          return (
            <g key={`m${idx}`} opacity={merge * figOut}>
              <circle cx={m[0]} cy={m[1]} r={66} fill={col > 0 ? `rgba(33,196,93,${0.18 * col})` : '#fff'} stroke={col > 0 ? C.green : C.line} strokeWidth={4} />
              <text x={m[0]} y={m[1] + 2} fill={C.green} fontSize={76} fontWeight={900} textAnchor="middle" dominantBaseline="central" opacity={col}>
                9
              </text>
            </g>
          );
        })}
        {/* the three triangles */}
        {([0, 1, 2] as const).map((k) =>
          SPOTS.map(([r, c], idx) => {
            const p0 = trianglePos(k, r, c);
            const g1 = spot(cxs[k], TOP, r, c);
            void g1;
            const m = mspot(r, c);
            const mo = OFFS[k];
            const target: Pt2 = [m[0] + mo[0], m[1] + mo[1]];
            const pos = lerp(p0, target, merge);
            const app = k === 0 ? F(f, rowAppear(r, c), 8) : showKind(k);
            const col = tint3[k];
            return (
              <g key={`${k}-${idx}`} opacity={app * figOut}>
                <circle cx={p0[0]} cy={p0[1]} r={42} fill={col.fill} stroke={col.stroke} strokeWidth={4} opacity={circO} />
                <text x={pos[0]} y={pos[1]} fill={KCOL[k]} fontSize={52 - 6 * merge} fontWeight={900} textAnchor="middle" dominantBaseline="central" opacity={1 - collapse(idx)}>
                  {valOf(k, r, c)}
                </text>
              </g>
            );
          }),
        )}
        {/* ring */}
        {ringO > 0 && <circle cx={ring[0]} cy={ring[1]} r={80} fill="none" stroke={C.primary} strokeWidth={8} strokeDasharray="14 9" opacity={ringO} />}
      </Stage>
      {/* L2: row brackets, then the sum row */}
      <PRow x={610} y={TOP + RS - 36} size={52} parts={[[`2 + 2 = 2^2`, a(1, 0.12)]]} out={slideT - 6} />
      <PRow x={610} y={TOP + 2 * RS - 36} size={52} parts={[[`3 + 3 + 3 = 3^2`, a(1, 0.3)]]} out={slideT - 6} />
      <PRow x={110} y={730} size={60} parts={[[`1 + 4 + 9 + 16`, a(1, 0.55)]]} out={mergeT - 4} />
      {/* L4: top spot */}
      <PRow x={1170} y={140} size={52} parts={[[`1 + 4 + 4`, a(3, 0.58)], [`= ${tG9()}`, a(3, 0.86)]]} out={a(7, 0.0)} />
      {/* chips for the hops */}
      <div style={{ position: 'absolute', left: 90, top: 330, opacity: chipsO * figOut }}>
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginBottom: 14 }}>next spot:</div>
        {deltas.map((d, i) => (
          <div key={i} style={{ marginBottom: 14, display: 'inline-block', marginRight: 16 }}>
            <div style={{ background: i === 0 ? C.ink : KCOL[i], color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 54, fontWeight: 900, minWidth: 100, textAlign: 'center' }}>{fmt(d)}</div>
          </div>
        ))}
      </div>
      {/* L6, L7 */}
      <PRow x={1170} y={230} size={52} parts={[[`2${tN('n')}+1 = 2\\cdot${tN('4')}+1`, a(5, 0.08)], [`= ${tG9()}`, a(5, 0.2)]]} out={a(7, 0.0)} />
      <PRow x={1170} y={320} size={52} parts={[[`${tBl('10')}\\ \\text{spots} = ${tBl('T_4')}`, a(5, 0.42)]]} out={a(7, 0.0)} />
      <PRow x={1170} y={410} size={52} parts={[[`${tBl('10')} \\times ${tG9()}`, a(5, 0.72)], [`= 90`, a(5, 0.88)]]} out={a(7, 0.0)} />
      <PRow x={1170} y={500} size={52} parts={[[`90 \\div 3`, a(6, 0.18)], [`= 30`, a(6, 0.4)]]} out={a(7, 0.0)} />
      <PRow x={1170} y={590} size={52} parts={[[`1 + 4 + 9 + 16`, a(6, 0.58)], [`= ${tP('30')}\\ \\checkmark`, a(6, 0.8)]]} out={a(7, 0.0)} />
      {/* L8 */}
      <PRow x={960} y={170} center={1700} size={72} parts={[[`3\\,(1^2 + \\cdots + ${tN('n')}^2) = (2${tN('n')}+1)\\cdot${tBl('T_n')}`, a(7, 0.08)]]} />
      <PRow x={960} y={330} center={1800} size={64} parts={[[`1^2 + \\cdots + ${tN('n')}^2 = (2${tN('n')}+1)\\cdot\\dfrac{${tN('n')}(${tN('n')}+1)}{2}`, a(7, 0.12)], [`\\div 3`, a(7, 0.42)]]} />
      <PRow x={960} y={560} center={1700} size={88} bg parts={[[`1^2 + 2^2 + \\cdots + ${tN('n')}^2`, a(7, 0.6)], [`= \\dfrac{${tN('n')}(${tN('n')}+1)(2${tN('n')}+1)}{6}`, a(7, 0.72)]]} />
    </>
  );
};
const tG9 = () => '{\\color{#0cc281}9}';

// ============================================================================================
// proof-cubes: the square of side 10 (Figure C)
// ============================================================================================
const CX = 300;
const CY = 740;
const CU = 50;
export const ProofCubes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const outline = F(f, a(0, 0.15), 40);
  const layerAt = [0, a(1, 0.3), a(1, 0.5), a(1, 0.7), a(1, 0.9)];
  const show = (k: number) => F(f, layerAt[k] - 6, 20);
  const lift = F(f, a(2, 0.05), 14);
  const gone = 1 - F(f, a(6, 0.0), 16); // everything fades for the intro row
  const outDefault = gone;
  // width braces under the bottom edge
  const wb = (k: number) => F(f, layerAt[k] + 4, 10);
  const xL = (k: number) => CX + CU * TRI[k - 1];
  const xR = (k: number) => CX + CU * TRI[k];
  // staircases (line 4)
  const S0 = a(3, 0.1);
  const blueN = (c: number) => F(f, S0 + c * 4, 8);
  const slateAt = a(3, 0.3);
  const snap = F(f, a(3, 0.55), 18);
  const slateDrop = -180 * (1 - snap);
  const SB = 770;
  const SX = 1100;
  const sbU = 60;
  const stairsOut = 1 - F(f, a(4, 0.0), 10);
  // strip (line 5)
  const mv1 = F(f, a(4, 0.06), 34);
  const mv2 = F(f, a(4, 0.22), 28);
  const L4 = { r: [CX + CU * 6 + 14, CY - 10 * CU - 14, 4 * CU, 10 * CU], t: [CX + 14, CY - 10 * CU - 14, 6 * CU, 4 * CU] };
  const rc: Pt2 = [L4.r[0] + L4.r[2] / 2, L4.r[1] + L4.r[3] / 2];
  const tc: Pt2 = [L4.t[0] + L4.t[2] / 2, L4.t[1] + L4.t[3] / 2];
  const rFinal: Pt2 = [1250, 660];
  const tFinal: Pt2 = [1650, 660];
  const stripO = F(f, a(4, 0.04), 8);
  const inner = (t: number) => F(f, a(4, t), 10);
  const sqGlow = pulse(f, a(5, 0.7), a(5, 0.98));
  const t4 = tint(4);
  const layerLab = (k: number, o: number, x: number, y: number, tex: string) => <TexAt key={k} x={x} y={y} tex={tex} size={48} o={o * gone} />;
  return (
    <>
      <Stage>
        <g opacity={gone}>
          <CFig ox={CX} oy={CY} u={CU} outline={outline} show={show} lift={lift} allGlow={sqGlow} />
          <HBrace x0={CX} x1={CX + 10 * CU} y={CY - 10 * CU - 12} color={C.blue} o={F(f, a(0, 0.3), 10)} />
          {[1, 2, 3, 4].map((k) => (
            <HBrace key={k} x0={xL(k) + 3} x1={xR(k) - 3} y={CY + 12} dir={1} color={tint(k).stroke} o={wb(k)} w={5} />
          ))}
        </g>
      </Stage>
      <TexAt x={CX + 5 * CU} y={158} tex={`1 + 2 + 3 + 4 = ${tBl('10')}`} size={60} o={F(f, a(0, 0.5), 10) * gone} />
      {[1, 2, 3, 4].map((k) => <TexAt key={k} x={(xL(k) + xR(k)) / 2} y={CY + 62} tex={`${k}`} size={46} color={tint(k).stroke} o={wb(k) * gone} />)}
      {/* layer-4 arm labels (line 3) */}
      <div style={{ position: 'absolute', left: CX + CU * 6 + 14 * lift, top: CY - 10 * CU - 14 * lift, width: 4 * CU, height: 10 * CU, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', opacity: F(f, a(2, 0.3), 8) * gone * (1 - stripO), textAlign: 'center' }}>
        <Tex tex="4 \times 10" size={46} />
        <div style={{ height: 4 }} />
        <div style={{ opacity: F(f, a(2, 0.5), 8) }}>
          <Tex tex="= 40" size={46} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: CX + 14 * lift, top: CY - 10 * CU - 14 * lift, width: 6 * CU, height: 4 * CU, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, opacity: F(f, a(2, 0.66), 8) * gone * (1 - stripO), whiteSpace: 'nowrap' }}>
        <Tex tex="4 \times 6" size={46} />
        <span style={{ opacity: F(f, a(2, 0.9), 8) }}>
          <Tex tex="= 24" size={46} />
        </span>
      </div>
      {/* staircases (line 4) */}
      <Stage>
        <g opacity={stairsOut * gone}>
          {[0, 1, 2, 3].flatMap((c) =>
            Array.from({ length: c + 1 }, (_, h) => (
              <rect key={`b${c}-${h}`} x={SX + c * sbU + 2} y={SB - (h + 1) * sbU + 2} width={sbU - 4} height={sbU - 4} rx={5} fill="rgba(60,131,246,0.30)" stroke={C.blue} strokeWidth={3} opacity={blueN(c)} />
            )),
          )}
          <g transform={`translate(0 ${slateDrop})`} opacity={F(f, slateAt, 10)}>
            {[0, 1, 2].flatMap((c) =>
              Array.from({ length: 3 - c }, (_, h) => (
                <rect key={`s${c}-${h}`} x={SX + c * sbU + 2} y={SB - 4 * sbU + h * sbU + 2} width={sbU - 4} height={sbU - 4} rx={5} fill="rgba(100,116,139,0.25)" stroke={SLATE} strokeWidth={3} />
              )),
            )}
          </g>
        </g>
      </Stage>
      <TexAt x={SX + 4 * sbU + 40} y={SB - 70} tex={`${tBl('10')} = 1 + 2 + 3 + 4`} size={48} anchor="left" o={F(f, a(3, 0.2), 8) * stairsOut * gone} />
      <TexAt x={SX + 4 * sbU + 40} y={SB - 4 * sbU + 20} tex={`${tBl('6')} = 1 + 2 + 3`} size={48} anchor="left" o={F(f, a(3, 0.38), 8) * stairsOut * gone} />
      <PRow x={SX} y={400} size={60} out={a(4, 0.0)} parts={[[`${tBl('10')} + ${tBl('6')}`, a(3, 0.78)], [`= 16 = 4^2`, a(3, 0.86)]]} />
      {/* the strip (line 5): copies of layer 4's arms */}
      <Stage>
        <g opacity={stripO * gone}>
          <g transform={`translate(${(rFinal[0] - rc[0]) * mv1} ${(rFinal[1] - rc[1]) * mv1}) rotate(${90 * mv1} ${rc[0]} ${rc[1]})`}>
            <rect x={L4.r[0]} y={L4.r[1]} width={L4.r[2]} height={L4.r[3]} fill={t4.fill} stroke={t4.stroke} strokeWidth={3} rx={3} />
          </g>
          <g transform={`translate(${(tFinal[0] - tc[0]) * mv2} ${(tFinal[1] - tc[1]) * mv2})`}>
            <rect x={L4.t[0]} y={L4.t[1]} width={L4.t[2]} height={L4.t[3]} fill={t4.fill} stroke={t4.stroke} strokeWidth={3} rx={3} />
          </g>
          <VBrace y0={560} y1={760} x={985} color={VIO} o={F(f, a(4, 0.3), 10)} />
          <HBrace x0={1000} x1={1800} y={545} color={C.ink} o={F(f, a(4, 0.34), 10)} />
          {/* leader for layer 1 */}
          <path d={`M 275 ${CY - 25} L ${CX + 18} ${CY - 25}`} stroke={C.ink} strokeWidth={3} fill="none" opacity={inner(0.93)} />
        </g>
      </Stage>
      <TexAt x={925} y={660} tex={tN('4')} size={56} o={F(f, a(4, 0.3), 10) * gone} anchor="right" />
      <TexAt x={1400} y={480} tex={`${tBl('10')} + ${tBl('6')} = 16`} size={52} o={F(f, a(4, 0.36), 10) * gone} />
      <PRow x={1000} y={235} size={56} parts={[[`4 \\times 16`, a(4, 0.36)], [`= 4 \\times 4^2`, a(4, 0.46)], [`= ${tP('64')}`, a(4, 0.55)], [`= 4^3`, a(4, 0.63)]]} out={a(6, 0.0)} />
      <TexAt x={CX + 5 * CU + 25} y={CY - 5 * CU - 20} tex="3^3" size={46} o={inner(0.78) * gone} />
      <TexAt x={CX + 5 * CU + 25} y={CY - 5 * CU + 35} tex="= 27" size={46} o={inner(0.78) * gone} />
      <TexAt x={CX + 2 * CU} y={CY - 2 * CU + 5} tex="2^3" size={44} o={inner(0.88) * gone} />
      <TexAt x={CX + 2 * CU} y={CY - CU - 5} tex="= 8" size={44} o={inner(0.88) * gone} />
      <TexAt x={262} y={CY - 25} tex="1^3 = 1" size={46} o={inner(0.95) * gone} anchor="right" />
      {/* line 6 */}
      <PRow x={960} y={335} size={56} parts={[[`1 + 8 + 27 + 64`, a(5, 0.12)], [`= ${tBl('10')}^2`, a(5, 0.6)], [`= ${tP('100')}`, a(5, 0.82)]]} out={a(6, 0.0)} />
      {/* line 7: back to the intro row */}
      <IntroRow scene={scene} />
      {/* line 8 */}
      <Tie scene={scene} />
      <Chime at={a(6, 0.97)} />
    </>
  );
};
const IntroRow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const o = F(f, a(6, 0.0), 14) * (1 - F(f, a(7, 0.0), 12));
  const flip = F(f, a(6, 0.9), 12);
  const s = 1 + 0.16 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a(6, 0.9)) / 18)));
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 190, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, whiteSpace: 'nowrap' }}>
        <Tex tex="1^3 + 2^3 + 3^3 + \cdots + 10^3 =" size={92} />
        <div style={{ transform: `scale(${s})`, position: 'relative', width: 300, height: 120, display: 'flex', alignItems: 'center' }}>
          <span style={{ position: 'absolute', fontSize: 92, fontWeight: 900, color: C.muted, opacity: 1 - flip }}>?</span>
          <span style={{ position: 'absolute', opacity: flip }}>
            <Tex tex={`${tP('3025')}`} size={100} />
          </span>
        </div>
      </div>
      <PRow x={960} y={400} center={1500} size={84} parts={[[`${tBl('T_{10}')}`, a(6, 0.34)], [`= ${tBl('55')}`, a(6, 0.5)]]} />
      <PRow x={960} y={560} center={1500} size={84} parts={[[`${tBl('55')}^2`, a(6, 0.62)], [`= ${tP('3025')}`, a(6, 0.9)]]} />
    </div>
  );
};

const Tie: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t: number) => at(scene, i, t);
  const o = F(f, a(7, 0.0), 14);
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 150, textAlign: 'center', fontSize: 84, fontWeight: 900 }}>Blocks, counted two ways.</div>
      <Stage>
        <OFig ox={400} oy={680} u={70} layers={4} />
        <CFig ox={1060} oy={690} u={36} grid={0.2} />
      </Stage>
      <TexAt x={540} y={740} tex={`1 + 3 + 5 + 7 = ${tP('16')}`} size={52} o={F(f, a(7, 0.4), 10)} />
      <TexAt x={1240} y={790} tex={`1^3 + 2^3 + 3^3 + 4^3 = ${tP('100')}`} size={46} o={F(f, a(7, 0.6), 10)} />
    </div>
  );
};

void [OFig, VIO, T, Say, win, arms, TEAL_F, ease];
