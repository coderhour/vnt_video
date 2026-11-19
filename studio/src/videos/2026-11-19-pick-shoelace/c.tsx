import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Countdown } from '../../lib/PauseCard';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { F, GridLines, RowT, TexAt, wt } from './fig';
import { Arr, Big, Lace, Lat, ROSE, cnt, hops, lattice, tA, tAm, tB, tI, tRo } from './kit';
import { AMB, BLU, CHIME, GRN, Lbl, Mk, Pg, Seg, Tag, TICK, VIO, away, tRed, type Map } from './parts';

const GREY = '#475569';
const dim = (o: number) => ({ opacity: o });

/** Answer chips (A)..(E) with states; smaller than parts.Chips so five fit beside a figure. */
type Chip = { label: string; start: number; wrong?: number; right?: number; dim?: number };
const ChoiceRow: React.FC<{ x: number; y: number; items: Chip[]; out?: number; size?: number; tag?: Record<number, { text: string; start: number }> }> = ({ x, y, items, out, size = 44, tag }) => {
  const f = useCurrentFrame();
  const fo = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, opacity: fo }}>
      {items.map((c, i) => {
        const wrong = c.wrong === undefined ? 0 : ease(f, c.wrong, 8);
        const right = c.right === undefined ? 0 : ease(f, c.right, 8);
        const d = c.dim === undefined ? 0 : ease(f, c.dim, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : d > 0 ? '#d9dce4' : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : d > 0 ? '#9aa0ad' : C.ink;
        return (
          <div key={i} style={{ position: 'relative', ...fadeUp(f, c.start, 10), background: bg, color: fg, borderRadius: 16, padding: '10px 20px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.72, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c.label}
            {tag?.[i] && <div style={{ position: 'absolute', left: -20, right: -20, top: size * 1.7, textAlign: 'center', fontSize: 44, fontWeight: 800, color: C.muted, opacity: ease(f, tag[i].start, 8) }}>{tag[i].text}</div>}
          </div>
        );
      })}
    </div>
  );
};

const gridDots = (m: Map, box: [number, number, number, number]) => {
  const out: React.ReactNode[] = [];
  for (let x = box[0]; x <= box[1]; x++) for (let y = box[2]; y <= box[3]; y++) out.push(<circle key={`${x}-${y}`} cx={m([x, y])[0]} cy={m([x, y])[1]} r={7} fill="#c9ced8" />);
  return out;
};

const Axes: React.FC<{ m: Map; x1: number; y1: number; o?: number }> = ({ m, x1, y1, o = 1 }) => (
  <g opacity={o}>
    <Arr a={m([-0.3, 0])} b={m([x1, 0])} color={C.muted} w={3} head={14} />
    <Arr a={m([0, -0.3])} b={m([0, y1])} color={C.muted} w={3} head={14} />
  </g>
);

// =====================================================================================
// Example 1
// =====================================================================================
const E1: Map = (p) => [220 + 85 * p[0], 800 - 85 * p[1]];
const E1T: Pt[] = [[1, 1], [7, 3], [3, 6]];
const E1L: [string, Pt, 'start' | 'end' | 'middle'][] = [
  ['(1,1)', [262, 752], 'end'],
  ['(7,3)', [850, 545], 'start'],
  ['(3,6)', [475, 245], 'middle'],
];
const E1Fig: React.FC<{ p?: number; gridAt?: number; inAt?: number; edAt?: number; labelAt?: number[]; o?: number }> = ({ p = 1, gridAt, inAt, edAt, labelAt = [0, 0, 0], o = 1 }) => {
  const f = useCurrentFrame();
  const g = gridAt === undefined ? 0 : F(f, gridAt, 14);
  return (
    <Stage>
      <g opacity={o}>
        <GridLines m={E1} x0={0} x1={8} y0={0} y1={7} axes o={0.55 * (1 - g)} />
        <g opacity={g}>
          <GridLines m={E1} x0={0} x1={8} y0={0} y1={7} axes o={0.25} />
        </g>
        <Poly pts={E1T.map(E1)} progress={p} color={BLU} width={6} fill={BLU} fillOpacity={0.14} />
        {gridAt !== undefined && <Lat m={E1} box={[0, 8, 0, 7]} poly={E1T} inAt={inAt} edAt={edAt} inStep={3} edStep={5} o={g} />}
        {E1T.map((c, i) => <circle key={i} cx={E1(c)[0]} cy={E1(c)[1]} r={10} fill={C.ink} opacity={gridAt !== undefined ? 0 : F(f, labelAt[i] - 10, 8)} />)}
        {E1L.map(([t, pp, a], i) => <Lbl key={t} p={pp} text={t} size={48} anchor={a} o={F(f, labelAt[i], 8)} />)}
      </g>
    </Stage>
  );
};

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [wt(scene, 0, 'corners one, one'), wt(scene, 0, 'seven, three'), wt(scene, 0, 'and three, six')];
  return (
    <>
      <E1Fig p={F(f, t[0], t[2] - t[0] + 20)} labelAt={t} />
      <Tag x={960} y={110} start={5} color={GREY} size={46}>
        Example 1
      </Tag>
      <Big x={960} y={230} start={at(scene, 0, 0.05)} size={56} color={C.ink}>
        Area of the triangle with corners
        <br />
        (1, 1), (7, 3), (3, 6) ?
      </Big>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t5 = at(scene, 4, 0);
  const rowAt = [wt(scene, 0, 'Stack'), wt(scene, 0, 'Stack', 0.09), wt(scene, 0, 'Stack', 0.18), wt(scene, 0, 'repeat')];
  const tAns = wt(scene, 3, 'thirteen');
  const tIn = wt(scene, 4, 'twelve dots');
  const tEd = wt(scene, 4, 'four on the edge');
  const nIn = cnt(f, tIn, 3, 12);
  const nEd = cnt(f, tEd, 5, 4);
  return (
    <>
      <E1Fig labelAt={[-100, -100, -100]} gridAt={t5} inAt={tIn} edAt={tEd} />
      <Stage>
        <Lbl p={[600, 670]} text="midpoint" size={40} anchor="start" o={F(f, tEd + 22, 8) * (1 - F(f, tEd + 70, 10))} color={VIO} />
      </Stage>
      <Tag x={960} y={110} start={wt(scene, 0, 'shoelace')} color={GREY} size={46} out={t5}>
        corners → shoelace
      </Tag>
      <Lace
        ox={1170}
        oy={250}
        rows={[['1', '1'], ['7', '3'], ['3', '6']]}
        rowAt={rowAt}
        down={['3', '42', '3']}
        up={['7', '9', '6']}
        downAt={[wt(scene, 1, 'one times three'), wt(scene, 1, 'seven times six'), wt(scene, 1, 'three times one')]}
        upAt={[wt(scene, 2, 'seven times one'), wt(scene, 2, 'three times three'), wt(scene, 2, 'one times six')]}
        dSum="48"
        dSumAt={wt(scene, 1, 'forty-eight')}
        uSum="22"
        uSumAt={wt(scene, 2, 'twenty-two')}
        out={t5}
      />
      <RowT x={1040} y={615} size={60} out={t5} parts={[[`${tAm('48')} - ${tRo('22')}`, wt(scene, 3, 'Forty-eight')], ['= 26', wt(scene, 3, 'twenty-six')]]} />
      <RowT x={1040} y={705} size={60} out={t5} parts={[[`\\tfrac12 \\cdot 26 = ${tA('13')}`, wt(scene, 3, 'Half of that')]]} />
      <div style={{ opacity: 1 - F(f, t5, 10) }}>
        <Answer x={1700} y={680} value="13" start={tAns} chime={CHIME} />
      </div>
      <Big x={1030} y={190} start={tIn} color={GRN} size={100}>
        {nIn} <span style={{ fontSize: 50, color: C.muted }}>inside</span>
      </Big>
      <Big x={1030} y={330} start={tEd} color={VIO} size={100}>
        {nEd} <span style={{ fontSize: 50, color: C.muted }}>on the edge</span>
      </Big>
      <RowT
        x={1030}
        y={500}
        size={68}
        parts={[
          [tI('12'), wt(scene, 4, 'Twelve, plus')],
          [`+ \\dfrac{${tB('4')}}{2}`, wt(scene, 4, 'plus two')],
          ['- 1', wt(scene, 4, 'minus one')],
          [`= ${tA('13')}`, wt(scene, 4, 'thirteen')],
        ]}
      />
      <Mk x={1620} y={525} ok start={wt(scene, 4, 'thirteen', 0.04)} />
      <Tag x={960} y={110} start={t5 + 4} color={GREY} size={46}>
        check with Pick
      </Tag>
      {void [dim, ROSE, Seg, hops, lattice, Pg, tRed, away, TICK, ease]}
    </>
  );
};

// =====================================================================================
// Example 2
// =====================================================================================
const E2: Map = (p) => [240 + 60 * p[0], 800 - 60 * p[1]];
const E2T: Pt[] = [[0, 0], [9, 3], [3, 8]];
const E2Fig: React.FC<{ p?: number; labelAt?: number; o?: number; children?: React.ReactNode }> = ({ p = 1, labelAt = -100, o = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <g opacity={o}>
        <Axes m={E2} x1={10.2} y1={9.4} />
        <Poly pts={E2T.map(E2)} progress={p} color={BLU} width={6} fill={BLU} fillOpacity={0.14} />
        {E2T.map((c, i) => <circle key={i} cx={E2(c)[0]} cy={E2(c)[1]} r={10} fill={C.ink} opacity={F(f, labelAt - 10 + i * 6, 8)} />)}
        <Lbl p={[200, 800]} text="(0,0)" size={48} anchor="end" o={F(f, labelAt, 8)} />
        <Lbl p={[812, 620]} text="(9,3)" size={48} anchor="start" o={F(f, labelAt + 6, 8)} />
        <Lbl p={[420, 272]} text="(3,8)" size={48} o={F(f, labelAt + 12, 8)} />
        {children}
      </g>
    </Stage>
  );
};
const CH2 = ['29', '30', '31', '32', '35'];

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wt(scene, 0, 'zero, zero');
  const t1 = wt(scene, 0, 'nine, three');
  const t2 = wt(scene, 0, 'and three, eight');
  const words = ['twenty-nine', 'thirty,', 'thirty-one', 'thirty-two', 'thirty-five'];
  return (
    <>
      <E2Fig p={F(f, t0, t2 - t0 + 24)} labelAt={t0} />
      <Tag x={960} y={110} start={5} color={GREY} size={46}>
        Example 2 · AMC 10-style
      </Tag>
      <Big x={960} y={220} start={at(scene, 0, 0.05)} size={54}>
        A triangle has corners
        <br />
        (0, 0), (9, 3), (3, 8).
      </Big>
      <Big x={960} y={400} w={900} start={at(scene, 1, 0.05)} size={56}>
        How many grid points lie <span style={{ color: GRN }}>strictly inside</span>?
      </Big>
      <ChoiceRow x={960} y={560} items={CH2.map((c, i) => ({ label: c, start: wt(scene, 2, words[i]) }))} />
      {void [pop, ease]}
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <E2Fig />
    <Tag x={960} y={110} start={0} color={GREY} size={46}>
      Example 2 · AMC 10-style
    </Tag>
    <Big x={960} y={195} w={900} start={0} size={48}>
      Corners (0, 0), (9, 3), (3, 8). How many grid points lie <span style={{ color: GRN }}>strictly inside</span>?
    </Big>
    <ChoiceRow x={960} y={345} items={CH2.map((c) => ({ label: c, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1420} y={680} tick={TICK} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = at(scene, 1, 0);
  const t3 = at(scene, 2, 0);
  const t4 = at(scene, 3, 0);
  const t5 = at(scene, 4, 0);
  const rowAt = [at(scene, 1, 0.1), at(scene, 1, 0.12), at(scene, 1, 0.14), at(scene, 1, 0.16)];
  const n9 = wt(scene, 1, 'nine times eight');
  const n3 = wt(scene, 1, 'three times three');
  const tRun = wt(scene, 3, 'nine across');
  const tRise = wt(scene, 3, 'three up');
  const tHop = wt(scene, 3, 'hops three');
  const tOther = wt(scene, 3, 'other two');
  const dotsO = F(f, tHop + 8, 10);
  const A0 = E2([0, 0]);
  const R1 = E2([9, 0]);
  const A1 = E2([9, 3]);
  const Q = E2([3, 8]);
  const cen: Pt = [480, 600];
  const st = F(f, t4, 10);
  return (
    <>
      <E2Fig o={1}>
        <g opacity={st * (1 - F(f, t5, 10))}>
          <Seg a={A0} b={A1} color={VIO} w={18} o={0.5 * F(f, tRun - 12, 10)} />
          <Arr a={A0} b={R1} p={F(f, tRun - 6, 16)} color={C.ink} w={7} />
          <Arr a={R1} b={A1} p={F(f, tRise - 6, 16)} color={C.ink} w={7} />
          <Lbl p={[510, 760]} text="9" size={52} o={F(f, tRun, 8)} />
          <Lbl p={[816, 712]} text="3" size={52} anchor="start" o={F(f, tRise, 8)} />
        </g>
        <g opacity={st}>
          <Seg a={A1} b={Q} color={VIO} w={18} o={0.5 * F(f, tOther, 8)} />
          <Seg a={Q} b={A0} color={VIO} w={18} o={0.5 * F(f, tOther + 14, 8)} />
          <Lbl p={away(A1, Q, cen, 46)} text="1" size={52} color={VIO} o={F(f, tOther, 8)} />
          <Lbl p={away(Q, A0, cen, 46)} text="1" size={52} color={VIO} o={F(f, tOther + 14, 8)} />
        </g>
        <circle cx={E2([3, 1])[0]} cy={E2([3, 1])[1]} r={13 * dotsO} fill={VIO} />
        <circle cx={E2([6, 2])[0]} cy={E2([6, 2])[1]} r={13 * dotsO} fill={VIO} />
        {E2T.map((c, i) => <circle key={i} cx={E2(c)[0]} cy={E2(c)[1]} r={13 * F(f, tHop + 8, 10)} fill={VIO} />)}
      </E2Fig>
      {/* line 1: Pick turned around */}
      <RowT x={960} y={120} size={76} out={t2} parts={[[`${tA('A')} = ${tI('I')} + \\dfrac{${tB('B')}}{2} - 1`, wt(scene, 0, 'Turn Pick')]]} />
      <RowT
        x={960}
        y={410}
        size={76}
        out={t2}
        parts={[
          [`${tI('I')} =`, wt(scene, 0, 'I equals')],
          [tA('A'), wt(scene, 0, 'equals A')],
          [`- \\dfrac{${tB('B')}}{2}`, wt(scene, 0, 'minus B over two')],
          ['+ 1', wt(scene, 0, 'plus one')],
        ]}
      />
      <Stage>
        <g opacity={(1 - F(f, t2, 10))}>
          <Arr a={[1520, 312]} b={[1512, 390]} color={C.ink} w={5} head={14} p={F(f, wt(scene, 0, 'plus one'), 12)} />
          <Arr a={[1362, 312]} b={[1322, 390]} color={C.ink} w={5} head={14} p={F(f, wt(scene, 0, 'minus B over two'), 12)} />
        </g>
      </Stage>
      <Tag x={960} y={640} start={wt(scene, 0, 'plus one')} color={GREY} size={44} out={t2}>
        terms hop across, signs flip
      </Tag>
      {/* line 2: the column */}
      <Lace
        ox={1130}
        oy={200}
        rows={[['0', '0'], ['9', '3'], ['3', '8']]}
        rowAt={rowAt.map((a) => a + 0)}
        down={['0', '72', '0']}
        up={['0', '9', '0']}
        downAt={[wt(scene, 1, 'The rest'), n9, wt(scene, 1, 'The rest')]}
        upAt={[wt(scene, 1, 'The rest'), n3, wt(scene, 1, 'The rest')]}
        dim={[0, 2]}
        out={t3}
        hl={{ down: [1, n9, n9 + 40], up: [1, n3, n3 + 40] }}
      />
      <RowT x={1560} y={300} size={48} out={t3} parts={[['\\color{#f59f0a}9 \\times 8 = 72', n9]]} />
      <RowT x={960} y={530} size={48} out={t3} parts={[['\\color{#db2777}3 \\times 3 = 9', n3]]} />
      <Tag x={1330} y={530} start={wt(scene, 1, 'The rest')} color={GREY} size={42} out={t3}>
        the rest are 0
      </Tag>
      {/* line 3 */}
      <RowT x={960} y={600} size={64} out={t4} parts={[[`${tAm('72')} - ${tRo('9')}`, wt(scene, 2, 'Seventy-two')], ['= 63', wt(scene, 2, 'sixty-three')]]} />
      <RowT x={960} y={700} size={72} parts={[[`${tA('A')} = \\dfrac{63}{2}`, wt(scene, 2, 'area is')]]} out={t4} />
      <RowT x={960} y={130} size={64} parts={[[`${tA('A')} = \\dfrac{63}{2}`, t4 + 2]]} />
      {/* line 4 */}
      <RowT x={960} y={280} size={60} parts={[[`\\gcd(9, 3) = 3`, tHop]]} />
      <RowT x={1440} y={200} size={52} out={t5} parts={[[`\\gcd(6, 5) = 1`, tOther]]} />
      <RowT x={1440} y={290} size={52} out={t5} parts={[[`\\gcd(3, 8) = 1`, tOther + 10]]} />
      <RowT x={960} y={380} size={64} parts={[[`${tB('B')} = 3 + 1 + 1 = ${tB('5')}`, wt(scene, 3, 'So B is five')]]} />
      {/* line 5 */}
      <RowT
        x={960}
        y={490}
        size={62}
        parts={[
          [`${tI('I')} =`, wt(scene, 4, 'I is')],
          ['\\dfrac{63}{2}', wt(scene, 4, 'sixty-three')],
          [`- \\dfrac{${tB('5')}}{2}`, wt(scene, 4, 'minus five')],
          ['+ 1', wt(scene, 4, 'plus one')],
        ]}
      />
      <RowT
        x={960}
        y={650}
        size={62}
        parts={[
          ['= \\dfrac{58}{2} + 1', wt(scene, 4, "That's")],
          ['= 29 + 1', wt(scene, 4, 'twenty-nine plus')],
          [`= ${tI('30')}`, wt(scene, 4, 'thirty!')],
        ]}
      />
      <Answer x={1700} y={270} value="30" start={wt(scene, 4, 'thirty!')} chime={CHIME} />
      <Tag x={1610} y={400} start={wt(scene, 4, 'thirty!')} color={C.green} size={44}>
        choice B
      </Tag>
      {void [dim, tRed, ROSE, Pg, Lat, GridLines, TexAt, Big, Mk, Confetti]}
    </>
  );
};

export const Ex2Wrong: SceneComponent = ({ scene }) => {
  const t2 = at(scene, 1, 0);
  const tw29 = wt(scene, 0, 'Twenty-nine');
  const tw31 = wt(scene, 0, 'Thirty-one');
  const items: Chip[] = CH2.map((c, i) => ({
    label: c,
    start: 0,
    right: i === 1 ? 0 : undefined,
    dim: i === 0 ? tw29 : i === 2 ? tw31 : i === 3 ? wt(scene, 1, 'Thirty-two') : i === 4 ? wt(scene, 1, 'thirty-five') : undefined,
  }));
  return (
    <>
      <E2Fig o={0.5} />
      <ChoiceRow x={960} y={150} items={items} tag={{ 3: { text: '> A', start: wt(scene, 1, 'bigger than') }, 4: { text: '> A', start: wt(scene, 1, 'bigger than') } }} />
      <Tag x={960} y={260} start={wt(scene, 1, 'bigger than')} color={GREY} size={44}>
        A = 31½
      </Tag>
      <RowT x={960} y={330} size={64} out={t2} parts={[[tRed('\\dfrac{63}{2} - \\dfrac{5}{2} = 29'), wt(scene, 0, 'forgets')]]} />
      <Tag x={1560} y={375} start={wt(scene, 0, 'forgets')} color={C.red} size={42} out={t2}>
        no +1
      </Tag>
      <RowT x={960} y={540} size={64} out={t2} parts={[[tRed('\\dfrac{63}{2} - \\dfrac{3}{2} + 1 = 31'), wt(scene, 0, 'counts only')]]} />
      <Tag x={1560} y={585} start={wt(scene, 0, 'counts only')} color={C.red} size={42} out={t2}>
        corners only
      </Tag>
      <RowT x={960} y={360} size={64} parts={[['\\dfrac{B}{2} - 1 > 0 \\;(B \\geq 3)', wt(scene, 1, 'B over two')]]} />
      <RowT x={960} y={590} size={70} parts={[['\\Rightarrow I < A', wt(scene, 1, 'so I is')]]} />
    </>
  );
};

// =====================================================================================
// Example 3
// =====================================================================================
const E3: Map = (p) => [240 + 100 * p[0], 800 - 100 * p[1]];
const E3T: Pt[] = [[0, 0], [5, 1], [1, 5]];
const E3Fig: React.FC<{ p?: number; labelAt?: number; o?: number; n?: string; children?: React.ReactNode }> = ({ p = 1, labelAt = -100, o = 1, n = 'n', children }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <g opacity={o}>
        <Axes m={E3} x1={6.2} y1={6.2} />
        <Poly pts={E3T.map(E3)} progress={p} color={BLU} width={6} fill={BLU} fillOpacity={0.14} />
        {E3T.map((c, i) => <circle key={i} cx={E3(c)[0]} cy={E3(c)[1]} r={10} fill={C.ink} opacity={F(f, labelAt - 10 + i * 6, 8)} />)}
        <Lbl p={[200, 800]} text="(0,0)" size={48} anchor="end" o={F(f, labelAt, 8)} />
        <Lbl p={[772, 700]} text={`(${n},1)`} size={48} anchor="start" o={F(f, labelAt + 6, 8)} />
        <Lbl p={[340, 252]} text={`(1,${n})`} size={48} o={F(f, labelAt + 12, 8)} />
        {children}
      </g>
    </Stage>
  );
};
const CH3 = ['19', '20', '21', '28', '38'];
const W3 = ['nineteen', 'twenty,', 'twenty-one', 'twenty-eight', 'thirty-eight'];

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wt(scene, 0, 'zero, zero');
  const t2 = wt(scene, 0, 'and one, n');
  return (
    <>
      <E3Fig p={F(f, t0, t2 - t0 + 24)} labelAt={t0} />
      <Tag x={960} y={110} start={5} color={GREY} size={46}>
        Example 3 · challenge
      </Tag>
      <Big x={960} y={220} start={at(scene, 0, 0.05)} size={54}>
        A triangle has corners
        <br />
        (0, 0), (n, 1), (1, n).
      </Big>
      <Tag x={960} y={400} start={wt(scene, 1, 'bigger than')} color={GREY} size={48}>
        n is a whole number, n &gt; 1
      </Tag>
      <Big x={960} y={500} w={900} start={wt(scene, 1, 'exactly')} size={54}>
        exactly <span style={{ color: GRN }}>190</span> grid points <span style={{ color: GRN }}>strictly inside</span>
      </Big>
      <Big x={960} y={650} start={wt(scene, 2, 'What is n')} size={64}>
        What is n?
      </Big>
      <ChoiceRow x={960} y={750} items={CH3.map((c, i) => ({ label: c, start: wt(scene, 2, W3[i]) }))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <E3Fig />
    <Tag x={960} y={82} start={0} color={GREY} size={46}>
      Example 3 · challenge
    </Tag>
    <Big x={960} y={172} w={940} start={0} size={48}>
      Corners (0, 0), (n, 1), (1, n), n &gt; 1, exactly <span style={{ color: GRN }}>190</span> grid points strictly inside. What is n?
    </Big>
    <ChoiceRow x={960} y={350} items={CH3.map((c) => ({ label: c, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1420} y={680} tick={TICK} />
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = at(scene, 1, 0);
  const t3 = wt(scene, 1, 'one is one');
  const tEach = wt(scene, 1, 'Each short');
  const tGcd = wt(scene, 1, 'greatest common');
  const t4 = at(scene, 2, 0);
  const t5 = at(scene, 3, 0);
  const t6 = at(scene, 4, 0);
  const t7 = at(scene, 5, 0);
  const t8 = at(scene, 6, 0);
  const tAns = wt(scene, 6, 'So n is twenty');
  const O = E3([0, 0]);
  const N = E3([5, 1]);
  const T = E3([1, 5]);
  const R2 = E3([5, 0]);
  const K = E3([1, 1]);
  const burst = ease(f, tAns, 6);
  const fin = F(f, tAns, 8);
  const sideA = F(f, wt(scene, 1, 'Edges next'), 8) * (1 - F(f, t4, 10));
  const hopPts: Pt[] = [0, 1, 2, 3, 4].map((k) => E3([5 - k, 1 + k]));
  const hopAt = wt(scene, 2, 'that many');
  const arcs = [0, 1, 2, 3].map((k) => {
    const a = hopPts[k];
    const b = hopPts[k + 1];
    const c: Pt = [(a[0] + b[0]) / 2 + 36, (a[1] + b[1]) / 2 - 36];
    const p = F(f, hopAt + k * 8, 12);
    return p <= 0 ? null : <path key={k} d={`M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />;
  });
  const rowSide = [t8];
  return (
    <>
      <E3Fig n={f >= tAns + 4 ? '20' : 'n'}>
        <g opacity={sideA}>
          <Seg a={O} b={N} color={VIO} w={18} o={0.5} />
          <g opacity={1 - F(f, t3, 10)}>
            <Arr a={O} b={R2} p={F(f, tEach + 10, 16)} color={C.ink} w={7} />
            <Arr a={R2} b={N} p={F(f, tEach + 26, 16)} color={C.ink} w={7} />
            <Lbl p={[500, 690]} text="n" size={52} o={F(f, tEach + 14, 8)} />
            <Lbl p={[805, 750]} text="1" size={52} anchor="start" o={F(f, tEach + 30, 8)} />
          </g>
        </g>
        <Seg a={T} b={O} color={VIO} w={18} o={0.5 * F(f, tEach + 24, 8) * (1 - F(f, t4, 10))} />
        <g opacity={F(f, t4, 8) * (1 - F(f, t5, 10) * 0.6)}>
          <Seg a={N} b={T} color={VIO} w={18} o={0.5} />
          <Arr a={N} b={K} p={F(f, wt(scene, 2, 'to the left') - 6, 16)} color={C.ink} w={7} />
          <Arr a={K} b={T} p={F(f, wt(scene, 2, 'one up') - 6, 16)} color={C.ink} w={7} />
          <Lbl p={[540, 655]} text="n−1" size={50} o={F(f, wt(scene, 2, 'to the left'), 8)} />
          <Lbl p={[360, 520]} text="n−1" size={50} anchor="start" o={F(f, wt(scene, 2, 'one up'), 8)} />
          {arcs}
        </g>
        {burst > 0 && <circle cx={N[0] + 60} cy={N[1] - 330} r={0} fill="none" />}
      </E3Fig>
      {/* line 1 */}
      <Lace
        ox={1130}
        oy={250}
        rows={[['0', '0'], ['n', '1'], ['1', 'n']]}
        rowAt={[at(scene, 0, 0.15), at(scene, 0, 0.18), at(scene, 0, 0.21), at(scene, 0, 0.24)]}
        down={['0', 'n \\cdot n', '0']}
        up={['0', '1 \\cdot 1', '0']}
        downAt={[wt(scene, 0, 'So the area'), wt(scene, 0, 'n times n'), wt(scene, 0, 'So the area')]}
        upAt={[wt(scene, 0, 'So the area'), wt(scene, 0, 'one times one'), wt(scene, 0, 'So the area')]}
        dim={[0, 2]}
        dSum="n^2"
        dSumAt={wt(scene, 0, 'Up')}
        uSum="1"
        uSumAt={wt(scene, 0, 'So the area')}
        out={t2}
      />
      <RowT x={960} y={640} size={72} out={t2} parts={[[`${tA('A')} = \\dfrac{n^2 - 1}{2}`, wt(scene, 0, 'n squared minus one')]]} />
      <RowT x={960} y={130} size={64} out={t6} parts={[[`${tA('A')} = \\dfrac{n^2 - 1}{2}`, t2 + 2]]} />
      {/* lines 2-4 */}
      <RowT x={960} y={330} size={60} out={t5} parts={[['\\gcd(n, 1) = 1', tGcd]]} />
      <Tag x={1400} y={338} start={wt(scene, 1, 'n and one')} color={VIO} size={42} out={t5}>
        1 hop
      </Tag>
      <RowT x={960} y={413} size={60} out={t5} parts={[['\\gcd(1, n) = 1', t3]]} />
      <Tag x={1400} y={421} start={t3 + 4} color={VIO} size={42} out={t5}>
        1 hop
      </Tag>
      <RowT x={960} y={500} size={60} out={t5} parts={[['\\gcd(n-1, n-1) = n-1', wt(scene, 2, 'greatest common')]]} />
      <Tag x={1470} y={585} start={hopAt} color={VIO} size={42} out={t5}>
        n − 1 hops
      </Tag>
      {/* line 5 */}
      <RowT x={960} y={330} size={64} out={t6} parts={[[`${tB('B')} = 1 + 1 + (n - 1) = ${tB('n + 1')}`, wt(scene, 3, 'So B is')]]} />
      {/* line 6 */}
      <RowT x={960} y={120} size={60} out={t8} parts={[[`${tI('I')} = \\dfrac{n^2 - 1}{2} - \\dfrac{n + 1}{2} + 1`, wt(scene, 4, 'Pick')]]} />
      {/* line 7 */}
      <RowT x={960} y={290} size={60} out={t8} parts={[['= \\dfrac{n^2 - n - 2}{2} + 1', wt(scene, 5, 'Tidy it up')]]} />
      <RowT x={960} y={460} size={60} out={t8} parts={[['= \\dfrac{n^2 - n}{2}', wt(scene, 5, 'n squared minus n')]]} />
      <RowT x={960} y={630} size={60} out={t8} parts={[['= \\dfrac{n(n-1)}{2}', wt(scene, 5, "That's n times")]]} />
      {/* line 8 */}
      <RowT x={960} y={130} size={64} parts={[[`\\dfrac{n(n-1)}{2} = ${tI('190')}`, wt(scene, 6, 'Set it equal')]]} />
      <RowT x={960} y={310} size={64} parts={[['n(n-1) = 380', wt(scene, 6, 'three hundred eighty')]]} />
      <RowT x={960} y={420} size={64} parts={[['380 = 20 \\times 19', wt(scene, 6, 'Twenty times')]]} />
      <RowT x={960} y={530} size={80} parts={[['n = 20', tAns]]} sc={1 + 0.2 * Math.max(0, 1 - (f - tAns) / 18)} />
      <Answer x={1640} y={640} value="20" start={tAns + 2} chime={CHIME} />
      <Tag x={1570} y={780} start={tAns + 4} color={C.green} size={44}>
        choice B
      </Tag>
      <Confetti x={1640} y={640} start={tAns + 4} seed={31} />
      {void [rowSide, fin, Pg, Lat, GridLines, tRed, ROSE, TexAt, Big, Mk, hops, lattice, away, cnt]}
    </>
  );
};

export const Ex3Wrong: SceneComponent = ({ scene }) => {
  const t2 = at(scene, 1, 0);
  const items: Chip[] = CH3.map((c, i) => ({
    label: c,
    start: 0,
    right: i === 1 ? 0 : undefined,
    dim: i === 0 ? wt(scene, 0, 'Nineteen') : i === 2 ? wt(scene, 1, 'Twenty-one') : i === 3 ? wt(scene, 1, 'Twenty-eight') : i === 4 ? wt(scene, 1, 'thirty-eight') : undefined,
  }));
  return (
    <>
      <E3Fig o={0.5} n="20" />
      <ChoiceRow x={960} y={150} items={items} />
      <RowT x={960} y={290} size={64} out={t2} parts={[[tRed('\\dfrac{n(n+1)}{2} = 190 \\Rightarrow n = 19'), wt(scene, 0, 'Nineteen is')]]} />
      <Tag x={960} y={470} start={wt(scene, 0, 'wrong neighbor')} color={C.red} size={44} out={t2}>
        wrong neighbor
      </Tag>
      <RowT x={960} y={300} size={64} parts={[[`21 \\to 210 ${tRed('\\neq')} 190`, wt(scene, 1, 'Twenty-one')]]} />
      <RowT x={960} y={420} size={64} parts={[[`28 \\to 378 ${tRed('\\neq')} 190`, wt(scene, 1, 'Twenty-eight')]]} />
      <RowT x={960} y={540} size={64} parts={[[`38 \\to 703 ${tRed('\\neq')} 190`, wt(scene, 1, 'seven hundred')]]} />
    </>
  );
};
