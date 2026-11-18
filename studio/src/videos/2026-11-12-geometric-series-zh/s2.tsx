import { useCurrentFrame } from 'remotion';
import { pop } from '../../lib/anim';
import type { Scene, SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ZH_FONT } from '../../lib/fonts';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { ARC, F, Hop, TS, TriFig, Txt, tp, tSq } from './fig';
import { at, AMB, BLU, Chime, Chips, Eq, GRN, Mk, Say, Tag, TICK, VIO, pulse, tA, tN, tR, tS, type ChipState } from './parts';

// ---------------------------------------------------------------- Example 1 row
const E1X = [160, 360, 560, 760];
const E1W = 160;
const E1Y = 250;
const E1 = ['3', '6', '12', '24'];

const Ex1Row: React.FC<{ y: number; cin: number[]; arcIn: number[]; dotsIn: number; lastIn: number; arcGlow?: number; hopTag?: { start: number; text: string } }> = ({ y, cin, arcIn, dotsIn, lastIn }) => {
  const f = useCurrentFrame();
  const cell = (x: number, w: number, tex: string, o: number, key: string | number, edge = C.line) => (
    <div key={key} style={{ position: 'absolute', left: x, top: y, width: w, height: 110, opacity: o, background: C.card, border: `4px solid ${edge}`, borderRadius: 22, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <Tex tex={tex} size={64} />
    </div>
  );
  return (
    <>
      <Stage>
        {[0, 1, 2].map((i) => (
          <Hop key={i} x0={E1X[i] + E1W / 2} x1={E1X[i + 1] + E1W / 2} y={y - 4} label="×2" o={F(f, arcIn[i], 10)} />
        ))}
      </Stage>
      {E1.map((t, k) => cell(E1X[k], E1W, t, F(f, cin[k], 8), k))}
      <div style={{ position: 'absolute', left: 960, top: y, width: 110, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: F(f, dotsIn, 8) }}>
        <Tex tex="\cdots" size={72} />
      </div>
      {cell(1110, 250, '1536', F(f, lastIn, 8), 'last')}
    </>
  );
};

const QChip: React.FC<{ x: number; y: number; color: string; a: string; b?: string; start: number; swap?: number }> = ({ x, y, color, a, b, start, swap }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10);
  const m = swap === undefined ? 0 : F(f, swap, 6);
  const p = swap === undefined || f < swap ? 1 : 1 + 0.18 * Math.sin(Math.min(1, (f - swap) / 18) * Math.PI);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - o) * 20}px) scale(${p})`, transformOrigin: 'left center', background: color, color: '#fff', borderRadius: 999, padding: '4px 40px', boxShadow: `0 10px 30px ${color}55`, minWidth: 260, textAlign: 'center', whiteSpace: 'nowrap' }}>
      <span style={{ display: m < 0.5 ? 'inline' : 'none' }}><Tex tex={a} size={64} color="#fff" /></span>
      <span style={{ display: m >= 0.5 ? 'inline' : 'none' }}>{b && <Tex tex={b} size={64} color="#fff" />}</span>
    </div>
  );
};

export const Ex1: SceneComponent = ({ scene }) => {
  const cin = [0.3, 0.42, 0.52, 0.64].map((t) => at(scene, 0, t));
  const arcIn = [0.72, 0.8, 0.88].map((t) => at(scene, 0, t));
  return (
    <>
      <Ex1Row y={E1Y + 50} cin={cin} arcIn={arcIn} dotsIn={at(scene, 1, 0.12)} lastIn={at(scene, 1, 0.28)} />
      <QChip x={420} y={560} color={BLU} a="n = ?" start={at(scene, 1, 0.62)} />
      <QChip x={900} y={560} color={GRN} a="S = ?" start={at(scene, 1, 0.8)} />
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 290;
  const pn = pulse(f, at(scene, 0, 0.78), at(scene, 0, 0.98));
  const nHit = at(scene, 2, 0.88);
  const sHit = at(scene, 5, 0.92);
  const out3 = at(scene, 3, 0);
  return (
    <>
      <Ex1Row y={y} cin={[-30, -30, -30, -30]} arcIn={[-30, -30, -30]} dotsIn={-30} lastIn={-30} />
      <Tag x={160} y={y + 130} start={at(scene, 0, 0.3)} out={at(scene, 1, 0.35)} color={VIO} size={46}>a = 3</Tag>
      <Tag x={420} y={y + 130} start={at(scene, 0, 0.62)} out={at(scene, 1, 0.35)} color={AMB} size={46}>r = 2</Tag>
      <Tag x={880} y={y - 105} start={at(scene, 2, 0.55)} color={BLU} size={46}>跳 9 次</Tag>
      <div style={{ transform: `scale(${1 + 0.12 * pn})`, transformOrigin: '1520px 230px' }}>
        <QChip x={1400} y={y - 110} color={BLU} a="n = ?" b="n = 10" start={-30} swap={nHit} />
      </div>
      <QChip x={1400} y={y + 60} color={GRN} a="S = ?" b="S = 3069" start={-30} swap={sHit} />
      <Eq x={160} y={490} start={at(scene, 1, 0.42)} out={out3} size={64} tex={`\\dfrac{1536}{${tA('3')}} = 512`} />
      <Eq x={160} y={690} start={at(scene, 2, 0.1)} out={out3} size={64} tex={`512 = ${tR('2')}^{${tN('9')}}`} />
      <Eq x={160} y={410} start={at(scene, 3, 0.3)} size={64} tex={`${tS('S_{10}')} = ${tA('3')} \\cdot \\dfrac{${tR('2')}^{${tN('10')}} - 1}{${tR('2')} - 1}`} />
      <Eq x={160} y={620} start={at(scene, 4, 0.1)} size={60} tex={`${tR('2')}^{${tN('10')}} = 1024`} />
      <Eq x={620} y={620} start={at(scene, 4, 0.4)} size={60} tex="1024 - 1 = 1023" />
      <Eq x={1260} y={620} start={at(scene, 4, 0.7)} size={60} tex="\dfrac{1023}{1} = 1023" />
      <Eq x={160} y={760} start={at(scene, 5, 0.3)} size={68} tex={`${tA('3')} \\times 1023 = ${tS('3069')}`} />
      <Chime at={at(scene, 2, 0.96)} />
      <Chime at={at(scene, 5, 0.96)} />
      <Confetti x={1620} y={y + 110} start={sHit + 2} seed={4} />
    </>
  );
};

// ---------------------------------------------------------------- Example 2: squares in the triangle
const sqStarts = (scene: Scene) => [0.3, 0.55, 0.66, 0.74, 0.8, 0.86].map((t) => at(scene, 1, t));
const chips2 = (start: (i: number) => number): ChipState[] => ['16', '18', '24', '36', '48'].map((label, i) => ({ label, start: start(i) }));

const FigLabels: React.FC<{ six: number; twelve: number }> = ({ six, twelve }) => (
  <Stage>
    <Txt x={92} y={650} o={six} color={C.ink} size={56}>6</Txt>
    <Txt x={720} y={738} o={twelve} color={C.ink} size={56}>12</Txt>
  </Stage>
);

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = sqStarts(scene);
  const tri = F(f, at(scene, 0, 0.25), 40);
  return (
    <>
      <Stage>
        <TriFig nSq={6} sqStarts={starts} tri={tri} />
      </Stage>
      <FigLabels six={F(f, at(scene, 0, 0.5))} twelve={F(f, at(scene, 0, 0.78))} />
      <Say x={980} y={170} w={880} start={at(scene, 2, 0.04)} size={52}>所有正方形的总面积？</Say>
      <Chips x={980} y={700} items={chips2((i) => at(scene, 2, 0.3 + i * 0.14))} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <TriFig nSq={6} tri={1} />
    </Stage>
    <FigLabels six={1} twelve={1} />
    <Say x={980} y={105} w={880} start={0} size={52}>所有正方形的总面积？</Say>
    <Chips x={980} y={700} items={chips2(() => -20)} />
    <Countdown scene={scene} seconds={5} x={1420} y={450} tick={TICK} label={<span style={{ fontFamily: ZH_FONT }}>暂停，试一试！</span>} />
  </>
);

const T = (c: [number, number]): [number, number] => c;
const SlateBox: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={x - 28} y={y - 28} width={56} height={56} rx={12} fill="#334155" />
      <text x={x} y={y + 2} fontFamily="inherit" fontWeight={900} fontStyle="italic" fontSize={46} fill="#fff" textAnchor="middle" dominantBaseline="central">s</text>
    </g>
  );

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  const O = tp(0, 0);
  const Tp = tp(0, 6);
  const q1 = tSq(0);
  const q2 = tSq(1);
  const q1c = tp(2, 2);
  // hl for squares
  const hlSq = (k: number) => (k === 0 ? g(0, 0.1) * (1 - g(3, 0)) * 0.9 + pulse(f, at(scene, 3, 0.0), at(scene, 3, 0.4)) * 0 : k === 1 ? g(4, 0.55) * (1 - g(6, 0.1)) : 0);
  // ghost triangle shrinking about T
  const sh = g(4, 0.1, 30);
  const scl = 1 - (2 / 3) * sh;
  const ghost = (pt: [number, number]): [number, number] => [Tp[0] + (pt[0] - Tp[0]) * scl, Tp[1] + (pt[1] - Tp[1]) * scl];
  const gO = ghost(O);
  const gT = ghost(Tp);
  const gE = ghost(tp(12, 0));
  const ghostO = g(4, 0.05, 8) * (1 - g(5, 0.3, 10));
  const rows1Out = at(scene, 3, 0.0);
  const rows2Out = at(scene, 6, 0.0);
  const hit = at(scene, 7, 0.85);
  const grey = g(8, 0.1, 14) * (1 - g(10, 0.5));
  const chips: ChipState[] = [
    { label: '16', start: -20, dim: at(scene, 9, 0.1) },
    { label: '18', start: -20, right: hit },
    { label: '24', start: -20, dim: at(scene, 10, 0.15) },
    { label: '36', start: -20, dim: at(scene, 9, 0.4) },
    { label: '48', start: -20, dim: at(scene, 11, 0.15) },
  ];
  const popC = f >= hit ? 1 + 0.25 * Math.sin(Math.min(1, (f - hit) / 22) * Math.PI) : 1;
  return (
    <>
      <Stage>
        <TriFig nSq={6} tri={1} grey={grey} hlSq={hlSq} />
        {/* L0: slope step on the hypotenuse */}
        <g opacity={g(0, 0.55) * (1 - g(1, 0.0))}>
          <path d={`M ${tp(1, 5.5)[0]} ${tp(1, 5.5)[1]} H ${tp(3, 5.5)[0]} V ${tp(3, 4.5)[1]}`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" />
          <Txt x={tp(2, 5.5)[0]} y={tp(2, 5.5)[1] - 30} size={46} color={VIO}>2</Txt>
          <Txt x={tp(3, 5)[0] + 34} y={tp(3, 5)[1]} size={46} color={VIO}>1</Txt>
        </g>
        {/* s on Q1's edges */}
        <SlateBox x={tp(0.5, 0.45)[0]} y={tp(0.5, 0.45)[1]} o={g(0, 0.3)} />
        <SlateBox x={tp(0.45, 2)[0]} y={tp(0.45, 2)[1]} o={g(0, 0.3)} />
        {/* L1: vertical drop at x = s, corner dot */}
        <g opacity={g(1, 0.3) * (1 - g(3, 0.0))}>
          <line x1={tp(q1[2], 0)[0] + 10} x2={tp(q1[2], 0)[0] + 10} y1={tp(0, 0)[1]} y2={tp(q1[2], q1[3])[1]} stroke={AMB} strokeWidth={7} strokeDasharray="14 10" />
          <circle cx={tp(q1[2], q1[3])[0]} cy={tp(q1[2], q1[3])[1]} r={13} fill={C.red} />
        </g>
        {/* L3: small triangle above Q1 */}
        <g opacity={g(3, 0.12)}>
          <path d={`M ${tp(0, 4)[0]} ${tp(0, 4)[1]} L ${tp(4, 4)[0]} ${tp(4, 4)[1]} L ${tp(0, 6)[0]} ${tp(0, 6)[1]} Z`} fill={VIO} fillOpacity={0.2 * (1 - g(8, 0))} stroke={VIO} strokeWidth={5} />
        </g>
        <Txt x={90} y={tp(0, 5)[1]} size={52} color={VIO} o={g(3, 0.35) * (1 - g(4, 0.0))}>2</Txt>
        <Txt x={tp(2, 4)[0]} y={tp(2, 4)[1] - 24} size={48} color={VIO} o={g(3, 0.55) * (1 - g(4, 0.0))}>4</Txt>
        <Txt x={tp(2, 2)[0]} y={tp(2, 2)[1]} size={70} color={VIO} o={g(2, 0.88)}>16</Txt>
        {/* L4: ghost */}
        {ghostO > 0 && (
          <path d={`M ${gO[0]} ${gO[1]} L ${gT[0]} ${gT[1]} L ${gE[0]} ${gE[1]} Z`} fill={AMB} fillOpacity={0.12} stroke={AMB} strokeWidth={5} strokeDasharray="14 9" opacity={ghostO} />
        )}
      </Stage>
      <Stage>
        <Txt x={92} y={650} size={56}>6</Txt>
        <Txt x={720} y={738} size={56}>12</Txt>
      </Stage>
      <div style={{ position: 'absolute', left: 20, top: tp(0, (q2[1] + q2[3]) / 2)[1] - 40, width: 110, display: 'flex', justifyContent: 'center', opacity: g(4, 0.6) * (1 - g(5, 0.3)) }}>
        <Tex tex="\dfrac43" size={52} color={AMB} />
      </div>
      <div style={{ position: 'absolute', left: 20, top: tp(0, (q2[1] + q2[3]) / 2)[1] - 40, width: 110, display: 'flex', justifyContent: 'center', opacity: g(5, 0.7) }}>
        <Tex tex="\dfrac{16}9" size={52} color={AMB} />
      </div>
      {/* rows: group 1 (lines 1-2) */}
      <Eq x={980} y={140} start={at(scene, 1, 0.5)} out={rows1Out} size={64} tex={`6 - \\dfrac s2 = s`} />
      <div style={{ position: 'absolute', left: tp(4, 2)[0] + 40, top: tp(4, 2)[1] - 40, opacity: g(1, 0.34) * (1 - g(3, 0)), whiteSpace: 'nowrap' }}>
        <Tex tex={`6 - \\dfrac s2`} size={52} color={AMB} />
      </div>
      <Eq x={980} y={290} start={at(scene, 2, 0.12)} out={rows1Out} size={64} tex={`s + \\dfrac s2 = 6`} />
      <Eq x={1400} y={290} start={at(scene, 2, 0.34)} out={rows1Out} size={64} tex={`\\dfrac32 s = 6`} />
      <Eq x={980} y={470} start={at(scene, 2, 0.55)} out={rows1Out} size={64} tex={`s = 4`} />
      <Eq x={1400} y={470} start={at(scene, 2, 0.8)} out={rows1Out} size={68} tex={`\\text{面积} = ${tA('16')}`} />
      {/* group 2 (lines 3-5) */}
      <Eq x={980} y={150} start={at(scene, 3, 0.62)} out={rows2Out} size={64} tex={`\\dfrac26 = \\dfrac13`} />
      <Eq x={1300} y={150} start={at(scene, 3, 0.86)} out={rows2Out} size={64} tex={`\\dfrac4{12} = \\dfrac13`} />
      <Eq x={980} y={340} start={at(scene, 5, 0.3)} out={rows2Out} size={68} tex={`\\dfrac13 \\times \\dfrac13 = ${tR('\\dfrac19')}`} />
      {/* group 3 (lines 6-7) */}
      <Tag x={980} y={150} start={at(scene, 6, 0.24)} out={at(scene, 8, 0)} color={VIO} size={46}>a = 16</Tag>
      <Tag x={1260} y={150} start={at(scene, 6, 0.4)} out={at(scene, 8, 0)} color={AMB} size={46}>r = 1/9</Tag>
      <Eq x={980} y={230} start={at(scene, 6, 0.62)} out={at(scene, 8, 0)} size={60} tex={`${tS('S_\\infty')} = \\dfrac{${tA('16')}}{1 - ${tR('\\dfrac19')}}`} />
      <Eq x={1480} y={230} start={at(scene, 7, 0.1)} out={at(scene, 8, 0)} size={60} tex={`= \\dfrac{16}{\\dfrac89}`} />
      <Eq x={980} y={500} start={at(scene, 7, 0.45)} out={at(scene, 8, 0)} size={60} tex={`= 16 \\times \\dfrac98 = ${tS('18')}`} />
      {/* group 4 (lines 8-11) */}
      <Eq x={980} y={150} start={at(scene, 8, 0.3)} out={at(scene, 10, 0.4)} size={60} tex={`\\dfrac12 \\cdot 6 \\cdot 12 = 36`} />
      <Tag x={980} y={340} start={at(scene, 8, 0.7)} out={at(scene, 10, 0.4)} color={GRN} size={50}>18 = ½ × 36</Tag>
      <Eq x={980} y={170} start={at(scene, 10, 0.3)} out={at(scene, 11, 0)} size={56} tex={`\\color{#ef4343}\\dfrac{16}{1 - \\dfrac13} = 24`} />
      <Say x={980} y={420} w={800} start={at(scene, 10, 0.55)} out={at(scene, 11, 0)} size={44} color={C.red} weight={800}>这是边长比，不是面积比</Say>
      <Eq x={980} y={170} start={at(scene, 11, 0.3)} size={56} tex={`\\color{#ef4343}\\dfrac{16}{1 - \\dfrac23} = 48 > 36`} />
      <Say x={980} y={420} w={800} start={at(scene, 11, 0.6)} size={44} color={C.red} weight={800}>6 分之 4 也是边长比</Say>
      <div style={{ position: 'absolute', left: 430, top: 625, opacity: g(11, 0.45), whiteSpace: 'nowrap' }}>
        <Tex tex={`\\color{#ef4343}\\dfrac46 = \\dfrac23`} size={52} />
      </div>
      <div style={{ transform: `scale(${popC})`, transformOrigin: '1060px 760px', position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <Chips x={980} y={700} items={chips} tags={{ 0: { text: '只算第一个正方形', start: at(scene, 9, 0.2) }, 3: { text: '整个三角形', start: at(scene, 9, 0.55) } }} />
      </div>
      <Chime at={at(scene, 7, 0.96)} />
      <Confetti x={1130} y={760} start={hit + 2} seed={7} />
    </>
  );
};
void [pop, ARC, T, Mk, TS, Say];
