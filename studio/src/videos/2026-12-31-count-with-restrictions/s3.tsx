import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import FIG from './figures.json';
import { Card, Chs, Col, DK, Eq, GLUE, GRID, Glue, Grid, Lb, Mk, RED, Slots, Snd, Star, Svg, T, TICK, beat, useOn, wordsOf } from './kit';

const CH3 = ['32', '81', '162', '324', '486'];
const Q3: React.FC<{ t?: number[] }> = ({ t = [-9, -9, -9, -9, -9, -9] }) => {
  const on = useOn();
  const s = (i: number, x: React.ReactNode) => <span style={{ opacity: on(t[i]) }}>{x}</span>;
  return <>{s(0, '2 rows, 5 columns.')} {s(1, 'Each square: blue, orange or purple.')} {s(2, 'Squares that share a side never match.')} {s(3, 'The middle column has no blue.')} {s(4, <span style={{ color: C.violet }}>How many colorings?</span>)}</>;
};
const NoBlue: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) =>
  o <= 0 ? null : <g opacity={o} transform={`translate(${x} ${y})`}><rect x={-32} y={-32} width={64} height={64} rx={12} fill={GRID.B} /><Lb x={0} y={1} s={42} col="#fff">B</Lb><path d="M-44 44 L44 -44" stroke={RED} strokeWidth={12} strokeLinecap="round" /></g>;

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const X = 960, Y = 540, s = 140, st = 150;
  const chip = [wf(0, 'blue'), wf(0, 'orange'), wf(0, 'purple')];
  const side = wf(1, 'share');
  return (
    <>
      <Card o={on(-9)} s={52}><Q3 t={[-9, wf(0, 'color'), wf(1, 'squares'), wf(1, 'the middle'), wf(1, 'how many')]} /></Card>
      <Svg>
        <Grid x={X} y={Y} s={s} />
        {range(5).map((c) => <rect key={c} x={X + (c - 2) * st - 73} y={Y - 148} width={146} height={296} rx={22} fill="none" stroke={C.violet} strokeWidth={9} opacity={beat(f, wf(0, 'five') + c * 5, 1, 16)} />)}
        {[0, 1].map((r) => <rect key={r} x={X - 375} y={Y - 148 + r * 150} width={750} height={146} rx={22} fill="none" stroke={C.violet} strokeWidth={9} opacity={beat(f, wf(0, 'two rows') + r * 9, 1, 16)} />)}
        {['B', 'O', 'P'].map((k, i) => <g key={k} opacity={on(chip[i])}><rect x={330} y={420 + i * 90} width={72} height={72} rx={14} fill={GRID[k]} /><Lb x={366} y={457 + i * 90} s={40} col="#fff">{k}</Lb></g>)}
        {/* shared sides: every place where two squares touch */}
        <g stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={on(side, wf(1, 'and this'))}>
          {range(8).map((i) => { const x = X + (i % 4 - 1.5) * st, y = Y + (i < 4 ? -75 : 75); return <line key={i} x1={x} x2={x} y1={y - 52} y2={y + 52} />; })}
          {range(5).map((c) => <line key={c} x1={X + (c - 2) * st - 52} x2={X + (c - 2) * st + 52} y1={Y} y2={Y} />)}
        </g>
        <rect x={X - 78} y={Y - 153} width={156} height={306} rx={24} fill="none" stroke="#f5b301" strokeWidth={10} opacity={on(wf(1, 'the middle'))} />
        <Star x={X + 78} y={Y - 150} s={1.1} o={on(wf(1, 'middle'))} />
        <NoBlue x={X} y={Y + 3} o={on(wf(1, 'no blue'))} />
      </Svg>
      <Chs y={735} items={CH3} o={on(170)} />
    </>
  );
};
export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Card w={1240} s={46}><Q3 /></Card>
    <Svg>
      <Grid x={715} y={566} s={124} />
      <rect x={715 - 70} y={566 - 137} width={140} height={274} rx={24} fill="none" stroke="#f5b301" strokeWidth={10} />
      <Star x={715 + 70} y={566 - 132} /><NoBlue x={715} y={569} o={1} />
      {['B', 'O', 'P'].map((k, i) => <g key={k}><rect x={200} y={442 + i * 86} width={70} height={70} rx={14} fill={GRID[k]} /><Lb x={235} y={478 + i * 86} s={40} col="#fff">{k}</Lb></g>)}
    </Svg>
    <Chs x={715} y={728} items={CH3} s={52} gap={18} />
    <Countdown scene={scene} seconds={5} x={1620} y={440} tick={TICK} />
  </>
);

const recol = (v: string, p: string) => [...v].map((c) => p['BOP'.indexOf(c)]).join('');
export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const X = 470, Y = 330, s = 130, st = 140;
  const cx = (c: number) => X + (c - 2) * st;
  const or1 = wf(1, 'orange'), pu1 = wf(1, 'purple'), one = wf(1, 'one of'), two = wf(1, 'two ways');
  const flipped = f >= one && f < two + 24; // purple over orange for a while, then back
  const t2b = wf(2, 'blue'), pT = wf(2, 'or purple', 1);
  const b3 = wf(3, 'orange'), b4 = wf(4, 'blue'), o4 = wf(4, 'orange');
  const glue = wf(6, 'a whole');
  const rc = [wf(7, "it's three"), wf(7, 'only the'), L[8] - 14];
  const map = f < rc[0] ? 'BOP' : f < rc[1] ? FIG.recolor[1] : f < rc[2] ? FIG.recolor[2] : 'BOP';
  const rcHot = Math.max(...rc.slice(0, 2).map((t) => beat(f, t, 1, 14)));
  const panel = on(L[2], L[8] - 2);
  const out = wf(8, 'outward');
  const fillAt = [out + 44, out + 14, -1, out, out + 30]; // 4, 2, then 5, 1: outward
  const w3 = wf(8, 'three ways'), t81 = wf(8, 'eighty'), tC = wf(9, 'c');
  // the three finished columns: two under "purple" start as one half-filled column
  const px = [1290, 1530, 1720];
  const tx = [1330, 1500, 1670];
  const g = ease(f, glue, 14);
  const colsX = px.map((x, i) => x + (tx[i] - x) * g);
  const swp = ease(f, b4, 12);
  const cell3 = f < pu1 ? 'O ' : flipped ? 'PO' : 'OP';
  return (
    <>
      <Svg>
        <Grid x={X} y={Y} s={s} />
        {f >= or1 && <Col x={cx(2)} y={Y} s={s} v={cell3} o={ease(f, or1, 6)} />}
        {[0, 1, 3, 4].map((c) => f >= fillAt[c] && f >= L[8] ? <Col key={c} x={cx(c)} y={Y} s={s} v={FIG.fill[c]} o={ease(f, fillAt[c], 5)} dy={-60 * (1 - pop(f, fillAt[c]))} /> : null)}
        <rect x={cx(2) - 74} y={Y - 144} width={148} height={288} rx={24} fill="none" stroke="#f5b301" strokeWidth={10} opacity={on(wf(0, 'one fussy'), L[8])} />
        <NoBlue x={cx(2)} y={Y} o={on(wf(0, 'column'), or1 - 4)} />
        {range(4).map((i) => <path key={i} d={`M ${cx(i) + 14} 500 Q ${cx(i) + 70} 545 ${cx(i) + 126} 500`} stroke={GLUE} strokeWidth={9} fill="none" strokeLinecap="round" opacity={on(wf(0, 'repeats') + i * 6, L[1] + 40)} />)}
        <Lb x={X} y={575} s={52} col={DK} o={on(wf(0, 'everywhere'), L[1] + 40)}>same rule, every neighbor</Lb>
        {/* the two fillings of the middle column, both drawn */}
        <Col x={1180} y={Y} s={120} v="OP" o={on(wf(1, 'one of'), L[2] - 4)} /><Col x={1450} y={Y} s={120} v="PO" o={on(wf(1, 'each'), L[2] - 4)} />
        <Lb x={1315} y={Y} s={56} col={C.muted} o={on(wf(1, 'each'), L[2] - 4)}>or</Lb>
        <rect x={cx(3) - 74} y={Y - 144} width={148} height={288} rx={24} fill="none" stroke={GLUE} strokeWidth={10} opacity={on(wf(2, 'next column'), L[8] - 4)} />
        <Star x={cx(2) + 74} y={Y - 140} o={on(wf(0, 'fussy'), L[8])} />
      </Svg>
      <Svg o={panel}>
        {/* start column -> its next columns */}
        <Col x={1010} y={Y} s={120} v={recol('OP', map)} />
        <Lb x={1010} y={520} s={44} col={C.muted}>start</Lb>
        <path d="M1090 330 H1165 M1143 310 L1165 330 L1143 350" stroke={C.muted} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={on(wf(2, 'next column'))} />
        <g>
          <Col x={colsX[0]} y={Y} s={120} v={f < b3 ? 'B ' : recol(FIG.next[0], map)} o={on(t2b)} dy={-10 * rcHot} />
          <Col x={colsX[1]} y={Y} s={120} v={f < b4 ? 'P ' : recol(FIG.next[1], map)} o={on(pT)} dy={-10 * rcHot} />
          <Col x={colsX[1] + (colsX[2] - colsX[1]) * swp} y={Y} s={120} v={f < o4 ? 'P ' : recol(FIG.next[2], map)} o={f >= b4 ? 1 : 0} dy={-10 * rcHot} />
        </g>
        <Glue x={1250} y={Y - 145} w={500} h={290} o={on(glue + 10)} />
        <Lb x={px[0]} y={520} s={50} o={on(wf(3, 'one choice'), glue)}>1 choice</Lb>
        <Lb x={1625} y={520} s={50} o={on(wf(4, 'two'), glue)}>2 choices</Lb>
        <Lb x={1500} y={525} s={60} col={DK} o={on(wf(7, "it's three") + 4)}>3 ways, every time</Lb>
      </Svg>
      <T x={960} y={250} s={60} k="chip" col="#9a6b00" o={on(wf(0, 'one fussy'), L[1])}>one fussy column</T>
      <T x={960} y={380} s={60} k="chip" col={DK} o={on(wf(0, 'a rule'), L[1])}>a rule that repeats</T>
      <T x={912} y={590} s={60} k="solid" col={RED} o={on(wf(5, 'one'), L[6] - 4)}>1 or 2?</T>
      <T x={1190} y={590} s={60} k="chip" col={RED} o={on(wf(5, "can't"), L[6] - 4)}>not square by square</T>
      <Eq x={1500} y={575} s={76} c o={on(L[6], wf(7, 'each finished') - 8)} ps={[['1', on(wf(6, 'one plus'))], ['+\\,2', on(wf(6, 'plus two'))], ['=3', on(wf(6, 'three')), DK]]} />
      <T x={1330} y={590} s={56} c o={on(wf(7, 'each finished'), L[8] - 4)}><span style={{ color: C.muted }}>always 2 different colors</span></T>
      <Svg o={on(L[1])}>
        <Slots x={350} y={755} step={270} w={150} items={[{ l: 'middle', v: '2', at: two }, { l: 'the others', v: '81', at: t81 }]} total="162" tAt={wf(9, 'one hundred')} hot={[wf(9, 'two'), wf(9, 'eighty')]} />
        {[1, 3, 0, 4].map((c, i) => <Lb key={c} x={cx(c)} y={530} s={72} col={DK} o={on(w3 + i * 5)}>3</Lb>)}
      </Svg>
      <T x={1330} y={190} s={58} c o={on(wf(8, 'four columns'))}>4 columns, <span style={{ opacity: on(w3) }}>3 ways each</span></T>
      <Eq x={1330} y={300} s={80} c ps={[['3\\times3\\times3\\times3', on(wf(8, 'each'))]]} />
      <Eq x={1330} y={430} s={88} c ps={[['=3^4', on(wf(8, 'three to'))], ['=81', on(t81), DK]]} />
      <Chs x={1370} y={600} s={46} gap={12} items={CH3} o={on(L[9] - 4)} right={[2, tC]} />
      {[...fillAt.filter((t) => t > 0), two].map((t) => <Snd key={t} at={t + 4} src={TICK} v={0.2} />)}
      <Snd at={tC + 8} />
      <Confetti x={1370} y={640} start={tC} seed={7} />
    </>
  );
};

export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const o = (i: number) => on(i ? L[i] : -9, L[i + 1] ? L[i + 1] - 7 : undefined, 6);
  const why = (i: number, t: number, s: string) => <T x={960} y={250} s={60} c col={RED} o={on(t) * o(i)}>{s}</T>;
  const eq = (i: number, ps: [string, number, string?][]) => <Eq x={960} y={725} s={76} c o={o(i)} ps={ps} />;
  const Y = 510, S = 120;
  const swap = wf(0, 'the swap');
  return (
    <>
      <Chs y={132} items={CH3} s={52} red={{ 0: [0, L[1]], 1: [L[1], L[2]], 3: [L[2], L[3]], 4: [L[3], 1e6] }} />
      {why(0, wf(0, 'misses'), 'misses the swap')}
      <Svg o={o(0)}>
        <Col x={500} y={Y} s={S} v="OP" /><Lb x={500} y={688} s={48} col={C.muted}>start</Lb>
        <path d="M600 510 H700 M676 488 L700 510 L676 532" stroke={C.muted} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Col x={850} y={Y} s={S} v={FIG.next[0]} o={on(wf(0, 'two'))} /><Col x={1040} y={Y} s={S} v={FIG.next[1]} o={on(wf(0, 'two') + 8)} />
        <Col x={1330} y={Y} s={S} v={FIG.next[2]} o={on(swap)} />
        <rect x={1252} y={Y - 142} width={156} height={284} rx={24} fill="none" stroke={RED} strokeWidth={10} strokeDasharray="20 14" opacity={on(swap)} />
        <Lb x={1330} y={688} s={48} col={RED} o={on(swap + 6)}>missing</Lb>
        {/* orange <-> purple, corner to corner */}
        <rect x={422} y={Y - 142} width={156} height={284} rx={24} fill="none" stroke={RED} strokeWidth={10} opacity={beat(f, wf(0, 'beside'), 2, 22)} />
      </Svg>
      {eq(0, [['2\\times2^4', on(wf(0, 'thirty') - 4)], ['=32', on(wf(0, 'thirty')), RED]])}
      {why(1, wf(1, 'forgets'), 'middle column counted once')}
      <Svg o={o(1)}>
        <Col x={800} y={Y} s={S} v="OP" /><Col x={1120} y={Y} s={S} v="PO" o={on(wf(1, 'two'))} />
        <rect x={1042} y={Y - 142} width={156} height={284} rx={24} fill="none" stroke={RED} strokeWidth={10} strokeDasharray="20 14" opacity={on(wf(1, 'two'))} />
        <Lb x={960} y={Y} s={54} col={C.muted} o={on(wf(1, 'two'))}>or</Lb>
      </Svg>
      {eq(1, [['1\\times81', on(wf(1, 'eighty'))], ['=81', on(wf(1, 'eighty')), RED]])}
      {why(2, wf(2, 'that lets'), 'lets the middle squares match')}
      <Svg o={o(2)}>
        <Lb x={760} y={Y - 65} s={56} a="end" o={on(wf(2, 'two times'))}>2 ways</Lb><Lb x={760} y={Y + 65} s={56} a="end" o={on(wf(2, 'times two', 1))}>2 ways</Lb>
        <Col x={960} y={Y} s={S} v={f < wf(2, 'that lets') ? 'OP' : 'OO'} />
        <rect x={882} y={Y - 142} width={156} height={284} rx={24} fill="none" stroke={RED} strokeWidth={10} opacity={on(wf(2, 'the two'))} />
        <Mk x={1042} y={Y - 140} s={1.4} o={on(wf(2, 'match'))} />
      </Svg>
      {eq(2, [['2\\times2\\times81', on(wf(2, 'three hundred') - 4)], ['=324', on(wf(2, 'three hundred')), RED]])}
      {why(3, wf(3, 'answers'), 'the opening question: blue allowed in the middle')}
      <Svg o={o(3)}>
        {FIG.cols.map((v, i) => {
          const x = 460 + i * 200, bad = v.includes('B');
          return <g key={v}><Col x={x} y={Y} s={S} v={v} o={bad ? 1 - 0.7 * on(wf(3, 'no blue') + i * 3) : 1} />{bad ? <Mk x={x + 66} y={Y - 132} s={1.1} o={on(wf(3, 'no blue') + i * 3)} /> : <Glue x={x - 78} y={Y - 142} w={156} h={284} o={on(wf(3, 'has two'))} />}</g>;
        })}
        <NoBlue x={250} y={Y} o={on(wf(3, 'no blue'))} />
      </Svg>
      {eq(3, [['6\\times81', on(wf(3, 'eighty six'))], ['=486', on(wf(3, 'eighty six')), RED]])}
    </>
  );
};
