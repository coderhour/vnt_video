import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Poly, Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { F, RowT, TexAt, wt } from './fig';
import { Arr, Big, HFig, HP, HQ, Lat, ROSE, Ring, cnt, tA, tAm, tB, tI, tRo } from './kit';
import { AMB, BLU, Chime, GRN, Lbl, Mk, Pg, Seg, Tag, TokRow, VIO, type Map } from './parts';
import type { Pt } from '../../lib/grid';

const GREY = '#475569';
const T1 = { fill: '#e0f2fe', stroke: '#0284c7' };
const T2 = { fill: '#fce7f3', stroke: '#f9a8d4' };
const T3 = { fill: '#f1f5f9', stroke: '#64748b' };

// =====================================================================================
// Figure S: the shoelace proof
// =====================================================================================
const SM: Map = (p) => [200 + 110 * p[0], 730 - 110 * p[1]];
const sp = (p: Pt) => SM(p);
const OO: Pt = [0, 0];
const PP: Pt = [5, 1];
const QQ: Pt = [2, 4];
const shift = (p: Pt, d: Pt): Pt => [p[0] + d[0], p[1] + d[1]];

// Figure F: the pentagon around O
const FM: Map = (p) => [500 + 80 * p[0], 520 - 80 * p[1]];
const PENT: Pt[] = [[3, -1], [4, 3], [-1, 4], [-3, 0], [-1, -3]];
const PENT_PX = PENT.map(FM);
const SLICE_TINT = ['#e0f2fe', '#fce7f3', '#fef3c7', '#dcfce7', '#ede9fe'];
// shifted pentagon (origin outside, on the left)
const O2: Pt = [100, 520];

export const ProofShoelace: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = at(scene, 2, 0);
  const t4 = at(scene, 3, 0);
  const t5 = at(scene, 4, 0);
  const t6 = at(scene, 5, 0);
  const t7 = at(scene, 6, 0);
  const t8 = at(scene, 7, 0);
  const t9 = at(scene, 8, 0);

  // ---- figure S ----
  const sOut = 1 - F(f, t8, 12);
  const triP = F(f, wt(scene, 0, 'Start with a triangle'), 30);
  const tP = wt(scene, 1, 'P at');
  const tQ = wt(scene, 1, 'Q at');
  const tBox = wt(scene, 1, 'Draw the box');
  const tA_ = wt(scene, 1, 'a wide');
  const tD_ = wt(scene, 1, 'd tall');
  const boxO = F(f, tBox, 20);
  const tint = [F(f, at(scene, 2, 0.3), 16), F(f, at(scene, 2, 0.45), 16), F(f, at(scene, 2, 0.6), 16)];
  const sl = F(f, at(scene, 2, 0.78), 26);
  const gone = F(f, t6, 18);
  const braceO = (1 - 0.7 * sl) * (1 - 0) + 0;
  const fl = (a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 8));
  const f1 = fl(wt(scene, 3, 'bottom triangle'), wt(scene, 3, 'bottom triangle') + 22);
  const f2 = fl(wt(scene, 3, 'left one'), wt(scene, 3, 'left one') + 22);
  const f3 = fl(wt(scene, 4, 'top right'), wt(scene, 4, 'top right') + 26);
  const slide = (dx: number, dy: number): Pt => [dx * sl, dy * sl];
  const piece = (pts: Pt[], d: Pt, col: { fill: string; stroke: string }, k: number, flash: number) => (
    <g transform={`translate(${d[0]} ${d[1]})`} opacity={k * (1 - gone)}>
      <Pg p={pts} m={SM} fill={col.fill} fo={1} stroke={col.stroke} w={6 + 6 * flash} />
    </g>
  );

  // ---- figure F (fan) ----
  const fanO = F(f, t8, 10) * (1 - F(f, t9, 10));
  const sliceAt = (i: number) => at(scene, 7, 0.12) + i * 30;
  // ---- figure shifted (origin outside) ----
  const mv = F(f, t9, 26);
  const Op: Pt = [500 + (O2[0] - 500) * mv, 520];
  const oAt = (i: number) => at(scene, 8, 0.25) + i * 25;
  const signs = [1, 1, -1, -1, 1];
  const overhang: Pt[] = [O2, PENT_PX[2], PENT_PX[3], PENT_PX[4]];
  const ovF = ease(f, at(scene, 8, 0.82), 6) * (1 - ease(f, at(scene, 8, 0.82) + 14, 14));

  const P_ = sp(PP);
  const Q_ = sp(QQ);
  const tris: [Pt[], Pt, { fill: string; stroke: string }, number][] = [
    [[OO, [5, 0], PP], slide(0, 50), T1, tint[0]],
    [[OO, [0, 4], QQ], slide(-50, 0), T2, tint[1]],
    [[PP, [5, 4], QQ], slide(36, -36), T3, tint[2]],
  ];
  const fx = [f1, f2, f3];
  const lblO = (1 - sl * 0.7) * boxO;
  const bracket = (a: Pt, b: Pt, o: number, s = -10) => (
    <g opacity={o * lblO} stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={a[1] === b[1] ? `M ${a[0]} ${a[1] + s} V ${a[1]} H ${b[0]} V ${a[1] + s}` : `M ${a[0] + s} ${a[1]} H ${a[0]} V ${b[1]} H ${a[0] + s}`} />
    </g>
  );

  return (
    <>
      <Stage>
        <g opacity={sOut}>
          {/* axes */}
          <g opacity={F(f, 0, 10)}>
            <Arr a={sp([-0.4, 0])} b={[830, 730]} color={C.muted} w={3} head={14} />
            <Arr a={sp([0, -0.4])} b={[200, 225]} color={C.muted} w={3} head={14} />
          </g>
          {/* box */}
          <g opacity={boxO}>
            <Seg a={sp([0, 0])} b={sp([5, 0])} color={C.ink} w={3} dash="14 10" />
            <Seg a={sp([5, 0])} b={sp([5, 4])} color={C.ink} w={3} dash="14 10" />
            <Seg a={sp([5, 4])} b={sp([0, 4])} color={C.ink} w={3} dash="14 10" />
            <Seg a={sp([0, 4])} b={sp([0, 0])} color={C.ink} w={3} dash="14 10" />
          </g>
          {/* braces */}
          {bracket([200, 778], [750, 778], F(f, tA_, 8))}
          {bracket([154, 730], [154, 290], F(f, tD_, 8), 10)}
          {bracket([830, 730], [830, 620], F(f, tD_ + 8, 8), -10)}
          {bracket([200, 252], [420, 252], F(f, tD_ + 8, 8), 10)}
          <Lbl p={[475, 822]} text="a" size={52} o={F(f, tA_, 8) * lblO} />
          <Lbl p={[104, 510]} text="d" size={52} o={F(f, tD_, 8) * lblO} />
          <Lbl p={[872, 675]} text="b" size={52} o={F(f, tD_ + 8, 8) * lblO} />
          <Lbl p={[310, 212]} text="c" size={52} o={F(f, tD_ + 8, 8) * lblO} />
          {/* main triangle */}
          <Poly pts={[sp(OO), P_, Q_]} progress={triP} color={BLU} width={6} fill={BLU} fillOpacity={0.14} />
          {tris.map(([pts, d, col, k], i) => (
            <g key={i}>{piece(pts, d, col, k, fx[i])}</g>
          ))}
          <circle cx={200} cy={730} r={10} fill={C.ink} opacity={F(f, 0, 10)} />
          <circle cx={P_[0]} cy={P_[1]} r={10} fill={C.ink} opacity={F(f, tP, 8)} />
          <circle cx={Q_[0]} cy={Q_[1]} r={10} fill={C.ink} opacity={F(f, tQ, 8)} />
          <Lbl p={[172, 768]} text="O" size={52} o={F(f, wt(scene, 0, 'origin'), 8)} />
          <Lbl p={[796, 585]} text="P(a, b)" size={48} anchor="start" o={F(f, tP, 8)} />
          <Lbl p={[360, 200]} text="Q(c, d)" size={48} anchor="start" o={F(f, tQ, 8)} />
        </g>
        {/* piece leg labels (line 5) */}
      </Stage>
      <TexAt p={[621 + 0, 214]} tex="a - c" size={50} o={F(f, wt(scene, 4, 'legs'), 8) * sOut * (1 - gone)} />
      <TexAt p={[804, 419]} tex="d - b" size={48} o={F(f, wt(scene, 4, 'legs'), 8) * sOut * (1 - gone)} anchor="l" />

      {/* rows (x = 960) */}
      <RowT x={1000} y={100} size={60} out={t6} parts={[['\\text{box} = ad', wt(scene, 3, 'The box is')]]} />
      <RowT x={1000} y={190} size={60} out={t6} parts={[['T_1 = \\dfrac{ab}{2}', wt(scene, 3, 'bottom triangle')]]} />
      <RowT x={1000} y={345} size={60} out={t6} parts={[['T_2 = \\dfrac{cd}{2}', wt(scene, 3, 'left one')]]} />
      <RowT x={1000} y={495} size={60} out={t6} parts={[['T_3 = \\dfrac{(a-c)(d-b)}{2}', wt(scene, 4, 'legs')]]} />
      <RowT
        x={1000}
        y={670}
        size={48}
        out={t6}
        parts={[
          ['(a-c)(d-b) =', wt(scene, 4, 'Expanded')],
          ['ad', wt(scene, 4, 'a d,')],
          ['- ab', wt(scene, 4, 'minus a b')],
          ['- cd', wt(scene, 4, 'minus c d')],
          ['+ bc', wt(scene, 4, 'plus b c')],
        ]}
      />
      {/* line 6: the cancelling */}
      <RowT x={960} y={100} size={52} out={t7} parts={[[`${tA('A')} = ad - \\dfrac{ab}{2} - \\dfrac{cd}{2}`, wt(scene, 5, 'Take away')]]} />
      <RowT x={1060} y={240} size={52} out={t7} parts={[[`- \\dfrac{ad - ab - cd + bc}{2}`, wt(scene, 5, 'Take away', 0.03)]]} />
      <TokRow
        x={940}
        y={395}
        size={48}
        out={t7}
        toks={[
          { tex: 'ad', show: F(f, wt(scene, 5, 'Take away', 0.04), 10) },
          { tex: '-\\dfrac{ab}{2}', show: F(f, wt(scene, 5, 'Take away', 0.04), 10), strike: F(f, wt(scene, 5, 'cancels'), 14) },
          { tex: '-\\dfrac{cd}{2}', show: F(f, wt(scene, 5, 'Take away', 0.04), 10), strike: F(f, wt(scene, 5, 'cancels', 0.06), 14) },
          { tex: '-\\dfrac{ad}{2}', show: F(f, wt(scene, 5, 'Take away', 0.04), 10) },
          { tex: '+\\dfrac{ab}{2}', show: F(f, wt(scene, 5, 'Take away', 0.04), 10), strike: F(f, wt(scene, 5, 'cancels'), 14) },
          { tex: '+\\dfrac{cd}{2}', show: F(f, wt(scene, 5, 'Take away', 0.04), 10), strike: F(f, wt(scene, 5, 'cancels', 0.06), 14) },
          { tex: '-\\dfrac{bc}{2}', show: F(f, wt(scene, 5, 'Take away', 0.04), 10) },
        ]}
      />
      <RowT x={1000} y={515} size={52} out={t7} parts={[['ad - \\dfrac{ad}{2} = \\dfrac{ad}{2}', wt(scene, 5, "What's left")]]} />
      <RowT x={960} y={650} size={66} out={t7} parts={[[`${tA('A')} = \\dfrac{ad - bc}{2}`, wt(scene, 5, 'a d minus b c')]]} card />
      {/* line 7 */}
      <RowT x={960} y={650} size={66} card out={t8} parts={[[`${tA('A')} = \\dfrac{${tAm('ad')} - ${tRo('bc')}}{2}`, t7 + 4]]} />
      <Stage>
        <g opacity={F(f, t7, 10) * (1 - F(f, t8, 10))}>
          <Arr a={[1075, 214]} b={[1165, 288]} p={F(f, wt(scene, 6, 'a times d') - 4, 16)} color={AMB} w={7} />
          <Arr a={[1075, 292]} b={[1165, 218]} p={F(f, wt(scene, 6, 'minus c times b') - 4, 16)} color={ROSE} w={7} />
        </g>
      </Stage>
      <TexAt p={[1040, 195]} tex="a" size={64} o={F(f, t7, 10) * (1 - F(f, t8, 10))} />
      <TexAt p={[1190, 195]} tex="b" size={64} o={F(f, t7, 10) * (1 - F(f, t8, 10))} />
      <TexAt p={[1040, 305]} tex="c" size={64} o={F(f, t7, 10) * (1 - F(f, t8, 10))} />
      <TexAt p={[1190, 305]} tex="d" size={64} o={F(f, t7, 10) * (1 - F(f, t8, 10))} />
      <Tag x={1300} y={225} start={wt(scene, 6, 'shoelace pair')} color={GREY} size={46} out={t8}>
        a shoelace pair!
      </Tag>
      <Chime at={wt(scene, 6, 'shoelace pair')} />
      {/* line 8: the fan */}
      <Stage>
        <g opacity={fanO}>
          {PENT_PX.map((p, i) => {
            const q = PENT_PX[(i + 1) % 5];
            const k = F(f, sliceAt(i), 12);
            return <polygon key={i} points={`${FM([0, 0]).join(',')} ${p.join(',')} ${q.join(',')}`} fill={SLICE_TINT[i]} opacity={k} stroke="#94a3b8" strokeWidth={3} />;
          })}
          <polygon points={PENT_PX.map((p) => p.join(',')).join(' ')} fill="none" stroke={BLU} strokeWidth={6} strokeLinejoin="round" />
          {PENT_PX.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={C.ink} />)}
          <circle cx={500} cy={520} r={11} fill={C.ink} />
          <Lbl p={[500, 556]} text="O" size={48} />
        </g>
        {/* brace beside the rows */}
        <g opacity={F(f, wt(scene, 7, 'Add them up'), 10) * fanO} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round">
          <path d="M 1380 150 Q 1410 150 1410 180 V 330 Q 1410 360 1440 360 Q 1410 360 1410 390 V 540 Q 1410 570 1380 570" />
        </g>
      </Stage>
      {PENT.map((_, i) => (
        <TexAt key={i} p={[PENT_PX[i][0] + (PENT_PX[i][0] - 500) * 0.18 + (i === 3 ? -30 : 0), PENT_PX[i][1] + (PENT_PX[i][1] - 520) * 0.18]} tex={`P_${i + 1}`} size={48} o={fanO} bg />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <RowT
          key={i}
          x={960}
          y={130 + i * 100}
          size={60}
          out={t9}
          parts={[[`\\tfrac12\\left(x_{${i + 1}}y_{${((i + 1) % 5) + 1}} - x_{${((i + 1) % 5) + 1}}y_{${i + 1}}\\right)`, sliceAt(i)]]}
        />
      ))}
            <Big x={1470} y={290} w={400} start={wt(scene, 7, 'Add them up')} out={t9} size={50} color={C.ink}>
        sum = the shoelace formula
      </Big>
      {/* line 9: origin outside */}
      <Stage>
        <g opacity={F(f, t9, 10)}>
          {PENT_PX.map((p, i) => {
            const q = PENT_PX[(i + 1) % 5];
            const k = F(f, oAt(i), 10);
            const neg = signs[i] < 0;
            const c: Pt = [(Op[0] + p[0] + q[0]) / 3, (Op[1] + p[1] + q[1]) / 3];
            return (
              <g key={i} opacity={k}>
                <polygon points={`${Op.join(',')} ${p.join(',')} ${q.join(',')}`} fill={neg ? 'rgba(239,67,67,0.14)' : 'rgba(60,131,246,0.18)'} stroke={neg ? C.red : BLU} strokeWidth={5} strokeDasharray={neg ? '14 10' : undefined} strokeLinejoin="round" />
                <text x={c[0]} y={c[1]} fontSize={64} fontWeight={900} fill={neg ? C.red : BLU} textAnchor="middle" dominantBaseline="central">{neg ? '−' : '+'}</text>
              </g>
            );
          })}
          <polygon points={overhang.map((p) => p.join(',')).join(' ')} fill={C.amber} opacity={0.4 * ovF} />
          <polygon points={PENT_PX.map((p) => p.join(',')).join(' ')} fill="none" stroke={BLU} strokeWidth={6} strokeLinejoin="round" />
          {PENT_PX.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={9} fill={C.ink} />)}
          <circle cx={Op[0]} cy={Op[1]} r={11} fill={C.ink} />
          <Lbl p={[Op[0], Op[1] + 38]} text="O" size={48} />
        </g>
      </Stage>
      <Tag x={1000} y={160} start={wt(scene, 8, 'origin is outside')} color={GREY} size={46}>
        origin outside
      </Tag>
      <Tag x={1000} y={290} start={wt(scene, 8, 'negative')} color={C.red} size={46}>
        red slices count negative
      </Tag>
      <Tag x={1000} y={420} start={wt(scene, 8, 'cancel')} color={AMB} size={46}>
        the extra cancels
      </Tag>
      <Chime at={at(scene, 8, 0.9)} />
      {void [pop, fadeUp, HFig, HP, HQ, Lat, Ring, cnt, tB, tI, GRN, VIO, Mk, Tex, braceO]}
    </>
  );
};

// =====================================================================================
// Figure R: Pick's proof
// =====================================================================================
const RM: Map = (p) => [260 + 110 * p[0], 760 - 110 * p[1]];
const RECT = (w: number, h: number): Pt[] => [[0, 0], [w, 0], [w, h], [0, h]];
const R3: Map = (p) => [260 + 120 * p[0], 760 - 120 * p[1]];
const R5: Map = (p) => [260 + 100 * p[0], 780 - 100 * p[1]];

const Dot: React.FC<{ p: Pt; c: string; r?: number; o?: number }> = ({ p, c, r = 13, o = 1 }) => <circle cx={p[0]} cy={p[1]} r={r} fill={c} opacity={o} />;
const Half: React.FC<{ p: Pt; side: 'l' | 'r'; c: string; o?: number; r?: number }> = ({ p, side, c, o = 1, r = 13 }) => {
  const g = side === 'l' ? -1.2 : 1.2;
  return <path d={`M ${p[0] + g} ${p[1] - r} A ${r} ${r} 0 0 ${side === 'l' ? 0 : 1} ${p[0] + g} ${p[1] + r} Z`} fill={c} opacity={o} />;
};

export const ProofPick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = at(scene, 1, 0);
  const t3 = at(scene, 2, 0);
  const t4 = at(scene, 3, 0);
  const t5 = at(scene, 4, 0);
  const t6 = at(scene, 5, 0);
  const t7 = at(scene, 6, 0);
  // L1
  const tIn = wt(scene, 0, 'eight dots inside');
  const tEd = wt(scene, 0, 'sixteen on the edge');
  const nIn = cnt(f, tIn, 4, 8);
  const nEd = cnt(f, tEd, 2, 16);
  const fig1 = (1 - F(f, t3, 10)) * 1;
  // L3: glue
  const tGlue = wt(scene, 2, 'glue');
  const off = 60 * (1 - F(f, tGlue + 20, 26));
  const tSeam = wt(scene, 2, 'one inside dot');
  const merge = F(f, tSeam, 10);
  const tLose = wt(scene, 3, 'lose a half');
  const lose = F(f, tLose, 14);
  const fig3 = F(f, t3, 10) * (1 - F(f, t5, 10));
  const Ld: Pt[] = [];
  for (let x = 0; x <= 3; x++) for (let y = 0; y <= 2; y++) Ld.push([x, y]);
  const Rd: Pt[] = [];
  for (let x = 3; x <= 5; x++) for (let y = 0; y <= 2; y++) Rd.push([x, y]);
  const lpx = (p: Pt): Pt => R3(p);
  const rpx = (p: Pt): Pt => [R3(p)[0] + off, R3(p)[1]];
  const glued = off < 1.5;
  const unionO = F(f, wt(scene, 3, 'counts still'), 10);
  // L5: diagonal rectangle
  const tDiag = wt(scene, 4, 'on its diagonal');
  const diag = F(f, tDiag, 20);
  const rotStart = wt(scene, 4, 'matching halves');
  const rot = ease(f, rotStart, 40) * (1 - ease(f, wt(scene, 4, 'Each gets half', -0.14), 24));
  const lift = Math.sin(Math.PI * Math.min(1, Math.max(0, rot))) * 0;
  const fig5 = F(f, t5, 10) * (1 - F(f, t6, 10));
  // L6
  const fig6 = F(f, t6, 10) * (1 - F(f, t7, 10));
  const S6: Map = (p) => [160 + 80 * p[0], 620 - 80 * p[1]];
  const H6: Map = (p) => [1060 + 70 * p[0], 740 - 70 * p[1]];

  return (
    <>
      {/* L1-L2: the 5 x 3 rectangle */}
      <Stage>
        <g opacity={fig1}>
          <Pg p={RECT(5, 3)} m={RM} fill={BLU} fo={0.12} stroke={BLU} w={4} />
          <Lat m={RM} box={[0, 5, 0, 3]} poly={RECT(5, 3)} inAt={tIn} edAt={tEd} inStep={4} edStep={2} />
        </g>
      </Stage>
      <Big x={1010} y={190} start={tIn} out={t2} color={GRN} size={110}>
        {nIn} <span style={{ fontSize: 54, color: C.muted }}>inside</span>
      </Big>
      <Big x={1010} y={350} start={tEd} out={t2} color={VIO} size={110}>
        {nEd} <span style={{ fontSize: 54, color: C.muted }}>on the edge</span>
      </Big>
      <RowT
        x={960}
        y={170}
        size={64}
        out={t3}
        parts={[
          [tI('8'), wt(scene, 1, 'Eight')],
          [`+ \\dfrac{${tB('16')}}{2}`, wt(scene, 1, 'half of sixteen')],
          ['- 1', wt(scene, 1, 'minus one')],
          [`= ${tA('15')}`, wt(scene, 1, 'is fifteen')],
        ]}
      />
      <RowT x={960} y={330} size={64} out={t3} parts={[[`5 \\times 3 = ${tA('15')}`, wt(scene, 1, 'Five times three')]]} />
      <Mk x={1400} y={355} ok start={wt(scene, 1, 'fifteen!')} out={t3} />
      <RowT x={960} y={460} size={52} out={t3} parts={[['(w-1)(h-1) + \\dfrac{2w + 2h}{2} - 1', at(scene, 1, 0.8)]]} />
      <RowT x={960} y={600} size={52} out={t3} parts={[['= wh - w - h + 1 + w + h - 1', at(scene, 1, 0.88)]]} />
      <RowT x={960} y={690} size={60} out={t3} parts={[['= wh', at(scene, 1, 0.95)]]} />

      {/* L3-L4: glue */}
      <Stage>
        <g opacity={fig3}>
          <Pg p={RECT(3, 2)} m={R3} fill={BLU} fo={0.12} stroke={BLU} w={4} />
          <g transform={`translate(${off} 0)`}>
            <Pg p={[[3, 0], [5, 0], [5, 2], [3, 2]]} m={R3} fill="#f59f0a" fo={0.1} stroke={BLU} w={4} />
          </g>
          {/* left shape dots */}
          {Ld.map((p, i) => {
            const seam = p[0] === 3;
            const inside = p[0] > 0 && p[0] < 3 && p[1] === 1;
            const px = lpx(p);
            if (seam && glued) {
              if (p[1] === 1) return (
                <g key={i}>
                  <Half p={px} side="l" c={VIO} o={1 - merge} />
                  <Dot p={px} c={GRN} r={13 * (1 + 0.4 * Math.max(0, 1 - (f - tSeam - 4) / 10))} o={merge} />
                </g>
              );
              return <Half key={i} p={px} side="l" c={VIO} />;
            }
            return <Dot key={i} p={px} c={inside ? GRN : VIO} />;
          })}
          {Rd.map((p, i) => {
            const seam = p[0] === 3;
            const inside = p[0] === 4 && p[1] === 1;
            const px = rpx(p);
            if (seam && glued) {
              if (p[1] === 1) return <Half key={i} p={px} side="r" c={VIO} o={1 - merge} />;
              return <Half key={i} p={px} side="r" c={VIO} o={1 - lose} />;
            }
            return <Dot key={i} p={px} c={inside ? GRN : VIO} />;
          })}
        </g>
      </Stage>
      <TexAt p={[440, 450]} tex={tA('6')} size={72} o={fig3 * F(f, wt(scene, 2, 'glue'), 8)} />
      <TexAt p={[800 + off, 450]} tex={tA('4')} size={72} o={fig3 * F(f, wt(scene, 2, 'glue'), 8)} />
      <TexAt p={[560, 385]} tex={tA('10')} size={80} o={fig3 * unionO} bg />
      <TokRow
        x={960}
        y={120}
        size={52}
        out={t5}
        toks={[
          { tex: 'L:', show: F(f, t3, 10) },
          { tex: tI('2'), show: F(f, t3, 10) },
          { tex: `+ \\dfrac{${tB('10')}}{2}`, show: F(f, t3, 10) },
          { tex: '- 1', show: F(f, t3, 10), hl: F(f, wt(scene, 3, 'minus ones'), 8) * (1 - F(f, wt(scene, 3, 'become one'), 8)) },
          { tex: `= ${tA('6')}`, show: F(f, t3, 10) },
        ]}
      />
      <TokRow
        x={960}
        y={265}
        size={52}
        out={t5}
        toks={[
          { tex: 'R:', show: F(f, t3, 10) },
          { tex: tI('1'), show: F(f, t3, 10) },
          { tex: `+ \\dfrac{${tB('8')}}{2}`, show: F(f, t3, 10) },
          { tex: '- 1', show: F(f, t3, 10), hl: F(f, wt(scene, 3, 'minus ones'), 8) * (1 - F(f, wt(scene, 3, 'become one'), 8)) },
          { tex: `= ${tA('4')}`, show: F(f, t3, 10) },
        ]}
      />
      <Tag x={960} y={560} start={t3} color={GREY} size={46} out={t4}>
        inside dot = 1, edge dot = ½
      </Tag>
      <Tag x={960} y={420} start={tSeam} color={VIO} size={44} out={t4}>
        ½ + ½ = 1
      </Tag>
      <Tag x={960} y={420} start={tLose} color={C.red} size={44} out={t5}>
        −½ each
      </Tag>
      <Tag x={1250} y={420} start={wt(scene, 3, 'become one')} color={GRN} size={44} out={t5}>
        +1 back
      </Tag>
      <RowT x={960} y={520} size={60} out={t5} parts={[[`${tI('4')} + \\dfrac{${tB('14')}}{2} - 1 = ${tA('10')}`, wt(scene, 3, 'counts still')]]} />
      <RowT x={960} y={665} size={60} out={t5} parts={[[`${tA('6')} + ${tA('4')} = ${tA('10')}`, wt(scene, 3, 'add up')]]} />
      <Mk x={1400} y={687} ok start={wt(scene, 3, 'add up', 0.03)} out={t5} />
      <Tag x={960} y={765} start={wt(scene, 3, 'add up')} color={GREY} size={46} out={at(scene, 3, 0.9)}>
        glue → counts add
      </Tag>
      <Tag x={960} y={765} start={at(scene, 3, 0.92)} color={GREY} size={46} out={t5}>
        cut → counts subtract
      </Tag>

      {/* L5: cut on the diagonal */}
      <Stage>
        <g opacity={fig5}>
          <polygon points={[[0, 4], [0, 0], [6, 0]].map((p) => R5(p as Pt).join(',')).join(' ')} fill="rgba(60,131,246,0.2)" stroke={BLU} strokeWidth={5} strokeLinejoin="round" />
          <g transform={`rotate(${180 * rot} ${R5([3, 2])[0]} ${R5([3, 2])[1]}) translate(0 ${-lift})`}>
            <polygon points={[[0, 4], [6, 4], [6, 0]].map((p) => R5(p as Pt).join(',')).join(' ')} fill="rgba(245,159,10,0.3)" stroke={AMB} strokeWidth={5} strokeLinejoin="round" opacity={0.95} />
          </g>
          <Lat m={R5} box={[0, 6, 0, 4]} poly={[[0, 4], [6, 0], [6, 4]]} edAt={-1000} only="ed" r={13} o={0} />
          {[0, 1, 2, 3, 4].flatMap((y) => [0, 1, 2, 3, 4, 5, 6].map((x) => <circle key={`${x}-${y}`} cx={R5([x, y])[0]} cy={R5([x, y])[1]} r={7} fill={PLAIN_C} />))}
          <Seg a={R5([0, 4])} b={R5([6, 0])} color={C.ink} w={4} o={diag} />
          <Dot p={R5([3, 2])} c={VIO} o={diag} />
        </g>
      </Stage>
      <RowT x={960} y={250} size={64} out={t6} parts={[['\\text{half} + \\text{half} = \\text{rectangle}', wt(scene, 4, 'add to its area')]]} />
      <RowT x={960} y={400} size={60} out={t6} parts={[['\\Rightarrow \\text{each half} = \\tfrac12\\,\\text{rectangle}', wt(scene, 4, 'Each gets half')]]} />
      <Tag x={960} y={550} start={wt(scene, 4, 'Each gets half', 0.05)} color={GRN} size={46} out={t6}>
        right triangles ✓
      </Tag>

      {/* L6: two panels */}
      <div style={{ opacity: fig6 }}>
        <div style={{ position: 'absolute', left: 90, top: 250, width: 560, height: 520, background: C.card, borderRadius: 32, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }} />
        <div style={{ position: 'absolute', left: 980, top: 300, width: 500, height: 500, background: C.card, borderRadius: 32, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', opacity: F(f, wt(scene, 5, 'any grid shape'), 10) }} />
        <Stage>
          <rect x={S6([0, 4])[0]} y={S6([0, 4])[1]} width={400} height={320} fill="none" stroke={C.ink} strokeWidth={3} strokeDasharray="14 10" />
          <polygon points={[[0, 0], [5, 0], [5, 1]].map((p) => S6(p as Pt).join(',')).join(' ')} fill={T1.fill} stroke={T1.stroke} strokeWidth={4} />
          <polygon points={[[0, 0], [0, 4], [2, 4]].map((p) => S6(p as Pt).join(',')).join(' ')} fill={T2.fill} stroke={T2.stroke} strokeWidth={4} />
          <polygon points={[[5, 1], [5, 4], [2, 4]].map((p) => S6(p as Pt).join(',')).join(' ')} fill={T3.fill} stroke={T3.stroke} strokeWidth={4} />
          <polygon points={[[0, 0], [5, 1], [2, 4]].map((p) => S6(p as Pt).join(',')).join(' ')} fill="rgba(60,131,246,0.2)" stroke={BLU} strokeWidth={5} strokeLinejoin="round" />
          <g opacity={F(f, wt(scene, 5, 'any grid shape'), 10)}>
            <polygon points={[[0, 1], [2, 5], [5, 3]].map((p) => H6(p as Pt).join(',')).join(' ')} fill="rgba(60,131,246,0.2)" stroke={BLU} strokeWidth={4} strokeLinejoin="round" />
            <polygon points={[[0, 1], [4, 0], [5, 3]].map((p) => H6(p as Pt).join(',')).join(' ')} fill="rgba(245,159,10,0.25)" stroke={AMB} strokeWidth={4} strokeLinejoin="round" />
            <Seg a={H6([0, 1])} b={H6([5, 3])} color={C.ink} w={4} dash="12 8" />
          </g>
        </Stage>
        <Tag x={250} y={690} start={wt(scene, 5, 'cut off')} color={GREY} size={46}>
          cut ✓
        </Tag>
        <Tag x={1120} y={725} start={wt(scene, 5, 'glued')} color={GREY} size={46}>
          glue ✓
        </Tag>
      </div>

      {/* L7 */}
      <div style={{ position: 'absolute', left: 160, top: 330, width: 1600, textAlign: 'center', background: C.card, borderRadius: 40, padding: '40px 0', boxShadow: '0 8px 30px rgba(30,40,80,0.09)', fontSize: 84, fontWeight: 900, opacity: F(f, t7, 12), transform: `scale(${0.96 + 0.04 * F(f, t7, 12)})` }}>
        <span style={{ color: BLU }}>Pick</span> = gluing and cutting rectangles
      </div>
      <Chime at={t7 + 20} />
      {void [pop, fadeUp, HFig, HP, HQ, Tex, ROSE, Ring, tAm, tRo, Chime, Lbl, TexAt]}
    </>
  );
};
const PLAIN_C = '#c9ced8';
