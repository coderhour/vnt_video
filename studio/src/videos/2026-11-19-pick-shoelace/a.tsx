import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { F, RowT, wt } from './fig';
import { Arr, Big, Card, Dir, HFig, HP, HQ, Lace, ROSE, Ring, cnt, tA, tAm, tB, tI, tRo } from './kit';
import { AMB, BLU, Chime, GRN, Lbl, Mk, Say, Seg, Tag, VIO, away, pulse } from './parts';

const GREY = '#475569';
const SP_X = 1110; // x of the small 5/2 row under the mixed number (tuned by eye)
const corners = HQ.map(HP);

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tIn = wt(scene, 0, 'Thirteen dots');
  const tEd = wt(scene, 0, 'five on the edge');
  const tAr = wt(scene, 0, 'fourteen and a half');
  const nIn = cnt(f, tIn, 1.5, 13);
  const nEd = cnt(f, tEd, 4, 5);
  const s = pop(f, tAr);
  return (
    <>
      <Stage>
        <HFig inAt={tIn} edAt={tEd} />
      </Stage>
      <div style={{ position: 'absolute', left: 1020, top: 190, display: 'flex', alignItems: 'baseline', gap: 28, opacity: nIn > 0 ? 1 : 0 }}>
        <span style={{ fontSize: 150, fontWeight: 900, color: GRN, width: 190, textAlign: 'right' }}>{nIn}</span>
        <span style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>dots inside</span>
      </div>
      <div style={{ position: 'absolute', left: 1020, top: 410, display: 'flex', alignItems: 'baseline', gap: 28, opacity: nEd > 0 ? 1 : 0 }}>
        <span style={{ fontSize: 150, fontWeight: 900, color: VIO, width: 190, textAlign: 'right' }}>{nEd}</span>
        <span style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>on the edge</span>
      </div>
      {s > 0 && (
        <div style={{ position: 'absolute', left: 1080, top: 650, transform: `scale(${s})`, transformOrigin: 'left center', background: BLU, color: '#fff', borderRadius: 999, padding: '14px 44px', fontSize: 72, fontWeight: 900, boxShadow: '0 12px 34px rgba(60,131,246,0.4)', whiteSpace: 'nowrap' }}>
          area = 14½
        </div>
      )}
      <Chime at={tAr + 14} />
    </>
  );
};

// =====================================================================================
export const Hello: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <HFig inAt={-1000} edAt={-1000} o={0.6} />
    </Stage>
    <Card x={1000} y={300} start={wt(scene, 1, 'grid dots')} fromX={260}>
      <span style={{ color: GRN }}>●</span>
      <span style={{ color: VIO }}>●</span> dots → area
    </Card>
    <Card x={1000} y={480} start={wt(scene, 1, 'corner points')} fromX={260}>
      <span style={{ color: AMB }}>↘</span>
      <span style={{ color: ROSE }}>↗</span> corners → area
    </Card>
  </>
);

// =====================================================================================
export const SaysPick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tInDots = wt(scene, 1, 'strictly inside');
  const tI0 = wt(scene, 1, "that's I");
  const tEdDots = wt(scene, 1, 'on the edge');
  const tB0 = wt(scene, 1, "that's B");
  const t5 = at(scene, 4, 0);
  const t4 = at(scene, 3, 0);
  const tCorner = wt(scene, 0, 'corners all sit');
  return (
    <>
      <Stage>
        <HFig inAt={tInDots} edAt={tEdDots} />
        {corners.map((p, i) => (
          <Ring key={i} p={p} a={tCorner + i * 4} b={tCorner + 22 + i * 4} color={C.ink} r={24} />
        ))}
      </Stage>
      <Tag x={960} y={110} start={at(scene, 0, 0.1)} color={GREY} size={46}>
        Pick's theorem
      </Tag>
      <RowT x={960} y={190} size={84} out={t5} parts={[[`${tI('I')} = ${tI('13')}`, tI0]]} />
      <RowT x={1330} y={190} size={84} out={t5} parts={[[`${tB('B')} = ${tB('5')}`, tB0]]} />
      <RowT
        x={960}
        y={310}
        size={96}
        card
        parts={[
          [tA('A'), wt(scene, 2, 'area A')],
          [`= ${tI('I')}`, wt(scene, 2, 'equals I')],
          [`+ \\dfrac{${tB('B')}}{2}`, wt(scene, 2, 'plus B')],
          ['- 1', wt(scene, 2, 'minus one')],
        ]}
      />
      <RowT
        x={960}
        y={572}
        size={72}
        out={t5}
        parts={[
          [tI('13'), wt(scene, 3, 'thirteen, plus')],
          [`+ ${tB('2\\dfrac12')}`, wt(scene, 3, 'two and a half')],
          ['- 1', wt(scene, 3, 'minus one')],
          [`= ${tA('14\\dfrac12')}`, wt(scene, 3, 'fourteen and a half')],
        ]}
      />
      <RowT x={SP_X} y={768} size={60} out={t5} parts={[[`= \\dfrac{${tB('5')}}{2}`, wt(scene, 3, 'two and a half')]]} />
      <Mk x={1730} y={625} ok start={wt(scene, 3, 'fourteen and a half', 0.04)} out={t5} />
      <Tag x={960} y={620} start={wt(scene, 4, 'straight')} color={GREY} size={48}>
        straight sides
      </Tag>
      <Tag x={1330} y={620} start={wt(scene, 4, 'not cross', 0.02)} color={GREY} size={48}>
        no crossing
      </Tag>
      <Tag x={960} y={720} start={wt(scene, 4, "can't have holes", -0.02)} color={GREY} size={48}>
        no holes
      </Tag>
      <Tag x={1220} y={720} start={at(scene, 4, 0.8)} color={GREY} size={48}>
        corners on grid points
      </Tag>
      {void [ease, F, Say, Seg, Lbl, pulse, ROSE, Chime]}
    </>
  );
};

// =====================================================================================
const LACE_ROWS: [string, string][] = [['0', '1'], ['4', '0'], ['5', '3'], ['2', '5']];
export const SaysShoelace: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowAt = [at(scene, 1, 0.1), at(scene, 1, 0.32), at(scene, 1, 0.44), at(scene, 1, 0.56), wt(scene, 1, 'Repeat')];
  const downAt = [wt(scene, 2, 'zero, twelve'), wt(scene, 2, 'twelve'), wt(scene, 2, 'twenty-five'), wt(scene, 2, 'two. That')];
  const upAt = [wt(scene, 3, 'four,'), wt(scene, 3, 'zero, six'), wt(scene, 3, 'six, zero'), wt(scene, 3, 'zero. That')];
  const t6 = at(scene, 5, 0);
  const lbl: [string, [number, number], 'start' | 'end' | 'middle'][] = [
    ['(0,1)', [225, 700], 'end'],
    ['(4,0)', [705, 800], 'start'],
    ['(5,3)', [795, 500], 'start'],
    ['(2,5)', [460, 245], 'middle'],
  ];
  const vis = 1 - F(f, t6, 10);
  return (
    <>
      <Stage>
        <HFig inAt={-1000} edAt={-1000} o={1 - F(f, t6, 12)} />
        {corners.map((p, i) => (
          <Ring key={i} p={p} a={rowAt[i]} b={rowAt[i] + 20} color={C.ink} r={24} />
        ))}
        {corners.map((p, i) => (
          <Dir key={i} a={p} b={corners[(i + 1) % 4]} o={F(f, rowAt[(i + 1) % 4 === 0 ? 4 : i + 1], 8) * vis} />
        ))}
        {lbl.map(([t, p, a], i) => (
          <Lbl key={t} p={p} text={t} size={48} anchor={a} o={F(f, wt(scene, 0, 'coordinates') + i * 6, 8) * vis} />
        ))}
      </Stage>
      <Tag x={960} y={110} start={at(scene, 0, 0.1)} color={GREY} size={46}>
        Shoelace formula
      </Tag>
      <Lace
        ox={1130}
        oy={240}
        rows={LACE_ROWS}
        rowAt={rowAt}
        down={['0', '12', '25', '2']}
        up={['4', '0', '6', '0']}
        downAt={downAt}
        upAt={upAt}
        dSum="39"
        dSumAt={wt(scene, 2, 'thirty-nine')}
        uSum="10"
        uSumAt={wt(scene, 3, 'ten')}
        out={t6}
      />
      <RowT x={1000} y={665} size={60} out={t6} parts={[[`${tAm('39')} - ${tRo('10')}`, wt(scene, 4, 'thirty-nine')], ['= 29', wt(scene, 4, 'twenty-nine')]]} />
      <RowT x={1000} y={745} size={60} out={t6} parts={[[`\\dfrac12 \\cdot 29 = ${tA('14\\dfrac12')}`, wt(scene, 4, 'Half of that')]]} />
      <Tag x={1470} y={750} start={wt(scene, 4, 'Same area')} color={BLU} size={44} out={t6}>
        Same area!
      </Tag>
      <Mk x={1800} y={756} ok start={wt(scene, 4, 'Same area', 0.05)} out={t6} />
      <RowT
        x={250}
        y={270}
        size={88}
        card
        parts={[[`${tA('A')} = \\dfrac{1}{2}\\left|\\,\\textstyle\\sum \\left(${tAm('x_i y_{i+1}')} - ${tRo('x_{i+1} y_i')}\\right)\\right|`, t6 + 4]]}
      />
      <Tag x={250} y={520} start={wt(scene, 5, 'in order')} color={GREY} size={48}>
        in order (either way)
      </Tag>
      <Tag x={250} y={630} start={wt(scene, 5, 'drop')} color={GREY} size={48}>
        <Tex tex="|\ldots|" size={48} color="#fff" /> drops a minus sign
      </Tag>
      {void [Arr, Big, Seg, Say, AMB, VIO, pulse]}
    </>
  );
};

// =====================================================================================
export const Edges: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P: [number, number][] = corners.map((c) => c);
  const A0 = HP([0, 1]);
  const A1 = HP([1, 3]);
  const A2 = HP([2, 5]);
  const R1 = HP([2, 1]);
  const tRun = wt(scene, 0, 'two across');
  const tRise = wt(scene, 0, 'four up');
  const tHop = wt(scene, 0, 'hops between');
  const t2 = at(scene, 1, 0);
  const t3 = at(scene, 2, 0);
  const stair = 1 - F(f, t2, 10);
  const sideT = [wt(scene, 2, 'one, one, one'), wt(scene, 2, 'one, one, one', 0.05), wt(scene, 2, 'one, one, one', 0.1), wt(scene, 2, 'and two')];
  const sides: [number, number][][] = [
    [HQ[0], HQ[1]],
    [HQ[1], HQ[2]],
    [HQ[2], HQ[3]],
    [HQ[3], HQ[0]],
  ];
  const nums = [1, 1, 1, 2];
  const cen: [number, number] = [510, 560];
  const arc = (a: [number, number], b: [number, number], p: number) => {
    const c: [number, number] = [(a[0] + b[0]) / 2 - 62, (a[1] + b[1]) / 2 - 34];
    return p <= 0 ? null : (
      <path d={`M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeDasharray={1} pathLength={1} strokeDashoffset={1 - p} />
    );
  };
  return (
    <>
      <Stage>
        <HFig inAt={-1000} edAt={-1000} />
        {/* line 1-2: the left side with its staircase */}
        <Seg a={A0} b={A2} color={VIO} w={18} o={0.5 * F(f, 0, 10) * (1 - F(f, t3, 10))} />
        <g opacity={stair}>
          <Arr a={A0} b={R1} p={F(f, tRun - 6, 16)} color={C.ink} w={7} />
          <Arr a={R1} b={A2} p={F(f, tRise - 6, 16)} color={C.ink} w={7} />
          <Lbl p={[360, 745]} text="2" size={56} o={F(f, tRun, 8)} />
          <Lbl p={[432, 440]} text="4" size={56} o={F(f, tRise, 8)} anchor="end" />
        </g>
        <g opacity={1 - F(f, t3, 10)}>
          {arc(A0, A1, F(f, tHop, 14))}
          {arc(A1, A2, F(f, tHop + 16, 14))}
        </g>
        <Ring p={A1} a={wt(scene, 1, 'one dot')} b={wt(scene, 1, 'one dot') + 24} color={VIO} r={26} />
        {/* line 3: every side in turn */}
        {sides.map(([a, b], i) => (
          <g key={i}>
            <Seg a={HP(a)} b={HP(b)} color={VIO} w={18} o={0.5 * F(f, sideT[i], 8) * (i === 3 ? 1 : 1)} />
            <Lbl p={away(HP(a), HP(b), cen, 52)} text={String(nums[i])} size={56} color={VIO} o={F(f, sideT[i], 8)} />
          </g>
        ))}
        {void P}
      </Stage>
      <RowT x={960} y={200} size={84} out={t3} parts={[['\\gcd(2, 4)', wt(scene, 1, 'greatest common')], ['= 2', wt(scene, 1, 'four: two')]]} />
      <Tag x={960} y={340} start={wt(scene, 1, 'one dot')} color={VIO} size={46} out={t3}>
        1 dot in between
      </Tag>
      <RowT x={960} y={200} size={64} parts={[[`1 + 1 + 1 + 2 = 5 = ${tB('B')}`, wt(scene, 2, 'Add up')]]} />
      <Tag x={960} y={340} start={at(scene, 2, 0.02)} color={VIO} size={46}>
        each hop ends on one edge dot
      </Tag>
      {void [pulse, ease, Seg]}
    </>
  );
};
