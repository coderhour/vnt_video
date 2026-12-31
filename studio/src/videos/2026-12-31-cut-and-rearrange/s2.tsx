import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { ChipAt, Chs } from './choices';
import { AMB, AMB_T, Arrow, BLU, BLU_T, Corner, Draw, figL, GRASS, GRASS_T, GRN, GRN_T, HOLE, line, map, mean, mid, mix, type P, Ov, PATH_T, Piece, Pill, poly, pulse, span, SQ10, T, TRIS, wave } from './kit';
import { Chime, EqRow, Mk, QCard, Say, Snap, TICK, wf } from './parts';

// ================================================================= EXAMPLE 1
const LW = figL(140, 780, 44);
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const tPath = w(0, 'a winding');
  const y0 = 12 * (1 - ease(f, tPath, 60)); // the path draws itself from top to bottom
  const tArr = w(1, 'straight across');
  const ay = 1.2 + 9.6 * ease(f, tArr + 6, 84); // the arrow climbs the path, always horizontal
  const m = LW.m;
  const tCopy = w(2, 'the same curve');
  const cp = ease(f, tCopy, 34);
  const tTake = w(3, 'take');
  const gone = ease(f, tTake, 22);
  const tSl = w(3, 'slide');
  const p = ease(f, tSl, 66);
  const tFit = w(4, 'fit');
  const tGap = w(4, 'no gap');
  const one = ease(f, tGap + 6, 16);
  const g = ease(f, w(5, 'one rectangle'), 14);
  const [a1, a2, a3] = [w(5, 'twenty'), w(5, 'minus two'), w(5, 'is eighteen', 1)];
  const [b1, b2, b3, b4] = [w(6, 'eighteen'), w(6, 'times'), w(6, 'is two', 1), w(6, 'square')];
  const lift = ease(f, tTake + 14, 14);
  return (
    <>
      <QCard x={1100} y={124} w={760} size={48} pad="22px 34px">
        <span style={{ opacity: ease(f, w(0, 'a lawn'), 8) }}>A lawn is 20 m by 12 m. </span>
        <span style={{ opacity: ease(f, tPath, 8) }}>A winding path crosses it, </span>
        <span style={{ opacity: ease(f, L(1), 8) }}>always 2 m wide, measured straight across. </span>
        <span style={{ opacity: ease(f, w(1, 'how much'), 8), color: BLU }}>How much grass is there?</span>
      </QCard>
      <Ov>
        {/* old outline, once the right piece has moved */}
        {p > 0 && <path d={LW.rect(20)} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 12" opacity={1 - ease(f, L(6), 10)} />}
        {gone === 0 && <path d={LW.rect(20)} fill={GRASS_T} stroke={GRASS} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, 0, 12)} />}
        {gone === 0 && y0 < 12 && <path d={LW.pathFrom(y0)} fill={PATH_T} stroke={C.muted} strokeWidth={4} strokeLinejoin="round" />}
        {gone > 0 && (
          <>
            <path d={LW.path} fill={PATH_T} stroke={C.muted} strokeWidth={4} opacity={1 - gone} />
            <Piece d={LW.left} c={GRASS} t={GRASS_T} w={6} />
            <Piece d={LW.right} c={mix(lift, GRASS, AMB)} t={mix(lift, GRASS_T, AMB_T)} w={6} dx={LW.slide * p} p={p} at={m([15.5, 6])} />
          </>
        )}
        {/* the two sides of the path; a copy of the left one moves 2 m right */}
        <path d={line(LW.e1)} fill="none" stroke={AMB} strokeWidth={11} opacity={span(f, w(2, 'two sides'), tTake)} strokeLinecap="round" />
        <path d={line(LW.e2)} fill="none" stroke={AMB} strokeWidth={11} opacity={span(f, w(2, 'sides'), tTake)} strokeLinecap="round" />
        <path d={line(LW.e1)} fill="none" stroke={C.ink} strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" transform={`translate(${-LW.slide * cp} 0)`} opacity={span(f, tCopy, tTake)} />
        {/* straight across: 2 m */}
        <Arrow a={m([wave(ay), ay])} b={m([wave(ay) + 2, ay])} both o={span(f, tArr, L(2))} w={7} h={16} />
        <T x={m([wave(ay) + 2, ay])[0] + 72} y={m([0, ay])[1]} s={52} o={span(f, w(1, 'two meters'), L(2))}>2 m</T>
        <Arrow a={m([9, 6])} b={m([11, 6])} both o={span(f, w(2, 'two meters'), tTake)} w={7} h={16} />
        <T x={696} y={516} s={52} o={span(f, w(2, 'two meters'), tTake)}>2 m</T>
        <Arrow a={m([16.5, 6])} b={m([14.5, 6])} o={span(f, w(3, 'two meters'), L(4))} w={8} />
        <T x={m([15.5, 6])[0]} y={m([0, 7])[1]} s={52} o={span(f, w(3, 'two meters'), L(4))}>2 m</T>
        {/* the seam glows, then goes */}
        <path d={line(LW.e1)} fill="none" stroke="#ffd166" strokeWidth={20} strokeLinecap="round" opacity={span(f, tFit - 8, tGap + 4) * 0.8} />
        <g opacity={one}><path d={LW.rect(18)} fill={mix(g, GRASS_T, GRN_T)} stroke={mix(g, GRASS, GRN)} strokeWidth={6 + 4 * g} strokeLinejoin="round" /></g>
        <T x={580} y={216} s={56} o={ease(f, w(0, 'twenty'), 8) * (1 - ease(f, tSl, 8))}>20 m</T>
        <T x={536} y={216} s={56} o={ease(f, a3, 8)}>18 m</T>
        <T x={98} y={516} s={56} up o={ease(f, w(0, 'twelve'), 8)}>12 m</T>
        <T x={300} y={516} s={60} c={BLU} o={span(f, w(1, 'grass'), L(5))}>grass</T>
        <T x={536} y={516} s={96} c="#0a9f6a" o={ease(f, b4, 8)}>216 m²</T>
      </Ov>
      <Say x={1110} y={496} w={740} start={w(2, 'matching')} out={L(5)} size={56} color={AMB} weight={900}>matching edges</Say>
      <Say x={1110} y={572} w={740} start={tCopy} out={L(3)} size={56}>same curve, 2 m apart</Say>
      <Say x={1110} y={572} w={740} start={tTake} out={L(5)} size={56}>path out, slide 2 m left</Say>
      {['no gap', 'no overlap'].map((t, i) => <div key={i}><Mk x={1110} y={664 + 80 * i} ok start={w(4, t)} out={L(5)} size={60} /><Say x={1190} y={656 + 80 * i} w={500} start={w(4, t)} out={L(5)} size={56}>{t}</Say></div>)}
      <EqRow x={1110} y={500} size={84} ps={['20', '-2', '=18']} ts={[a1, a2, a3]} plain />
      <EqRow x={1110} y={640} size={84} ps={['18', '\\times 12', '=216']} ts={[b1, b2, b3]} />
      <Snap at={tSl + 66} />
      <Chime at={b3 + 4} />
      <Confetti x={536} y={516} start={b4} seed={5} />
    </>
  );
};

// ================================================================= EXAMPLE 2
const m = map(300, 760, 52); // smaller than the brief's 56, so the bottom "10" and the turning copies clear the caption, the chapter chip and the text column
const TR = TRIS.map((t) => t.map(m));
const HO = HOLE.map(m);
const SQ = SQ10.map(m);
const O: P = m([5, 5]);
const CH2 = ['21', '25', '29', '42', '84'];
const CHX = 1130;
const chY = (i: number) => 320 + i * 98;

const Ex2Layout: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  const on = (i: number, phrase: string, d = 10) => (pause ? 1 : ease(f, wf(scene, i, phrase), d));
  const legs = pause ? 0 : pulse(f, wf(scene, 1, 'the legs', 1), 40);
  return (
    <>
      <QCard x={60} y={124} w={1800} size={50} pad="18px 40px">
        <span style={{ opacity: pause ? 1 : ease(f, 0, 10) }}>The longest side of a right triangle is 10. </span>
        <span style={{ opacity: on(1, 'the other') }}>The other two sides, the legs, differ by 4. What is the area?</span>
      </QCard>
      <Ov>
        <Piece d={poly(TR[0])} c={BLU} t={BLU_T} w={6} o={pause ? 1 : ease(f, 8, 12)} />
        <Corner v={TR[0][2]} a={TR[0][0]} b={TR[0][1]} o={on(0, 'right triangle')} s={30} />
        <Draw pts={[TR[0][0], TR[0][1]]} p={on(0, 'longest side', 16)} w={11} c={C.ink} />
        <T x={560} y={791} s={48} o={on(0, 'ten')}>10</T>
        {[0, 1].map((i) => <Draw key={i} pts={[TR[0][i], TR[0][2]]} p={1} w={14} c={AMB} o={legs} />)}
      </Ov>
      <Pill x={330} y={420} t="legs differ by 4" color={AMB} solid={false} o={on(1, 'differ')} />
      {CH2.map((c, i) => <ChipAt key={i} cx={CHX} y={chY(i)} i={i} size={56} c={{ label: c, start: pause ? 0 : 60 + 4 * i }} />)}
      {pause && <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />}
    </>
  );
};
export const Ex2: SceneComponent = ({ scene }) => <Ex2Layout scene={scene} />;
export const Try2: SceneComponent = ({ scene }) => <Ex2Layout scene={scene} pause />;

// ----------------------------------------------------------------- ex2-solve
/** Arc of radius r at v from the direction of a to that of b (the short way). */
const angleArc = (v: P, a: P, b: P, r: number) => {
  const [p, q] = [Math.atan2(a[1] - v[1], a[0] - v[0]), Math.atan2(b[1] - v[1], b[0] - v[0])];
  return `M ${v[0]} ${v[1]} L ${v[0] + r * Math.cos(p)} ${v[1] + r * Math.sin(p)} A ${r} ${r} 0 0 0 ${v[0] + r * Math.cos(q)} ${v[1] + r * Math.sin(q)} Z`;
};
const GREYA = '#8a91a0';
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0) => wf(scene, i, s, skip);
  const c0 = w(1, 'copies');
  const D = 34;
  const cs = [c0, c0 + D + 2, c0 + 2 * (D + 2)]; // one copy at a time
  const tens = w(1, 'tens');
  const gone = ease(f, w(8, 'minus sixteen'), 24);
  const [q1, q2] = [w(4, 'ten by', 0), w(4, 'by ten')];
  const X0 = 960;
  const tShort = w(5, 'short');
  const tLong = w(5, 'long');
  const tOut = w(6, 'sticks out');
  const [t4, tAll] = [w(6, 'four'), w(6, 'every')];
  const tRight = w(7, 'right angles');
  const tSq = w(7, 'a square', 1);
  const tAns = w(9, 'answer is a', 2);
  const pick = ease(f, w(9, 'is twenty one', 1), 16);
  const four = w(9, 'equal');
  // side i of the hole: the part of triangle i's long leg past its neighbour's short leg
  const side = (i: number): [P, P] => [HO[(i + 3) % 4], HO[i]];
  const inn = (i: number): P => { const h = mid(...side(i)); return [h[0] + (O[0] - h[0]) * 0.36, h[1] + (O[1] - h[1]) * 0.36]; };
  return (
    <>
      <Ov>
        {[1, 2, 3].map((i) => {
          const p = ease(f, cs[i - 1], D);
          // copy i starts on top of copy i − 1 and makes one more quarter turn
          return f >= cs[i - 1] && <Piece key={i} d={poly(TR[i - 1])} rot={-90 * p} about={O} p={p} at={mean(TR[i - 1])} w={5} />;
        })}
        <Piece d={poly(TR[0])} c={BLU} t={BLU_T} w={6} />
        {/* line 9: the four triangles light up, then one is picked */}
        {TR.map((t, i) => <path key={i} d={poly(t)} fill="none" stroke={C.ink} strokeWidth={12} strokeLinejoin="round" opacity={pulse(f, four + 9 * i, 18)} />)}
        <path d={poly(TR[0])} fill={GRN_T} stroke={GRN} strokeWidth={9} strokeLinejoin="round" opacity={pick} />
        <T x={616} y={706} s={64} c="#0a9f6a" o={pick}>21</T>
        <Corner v={TR[0][2]} a={TR[0][0]} b={TR[0][1]} o={1 - ease(f, w(3, 'the right angle'), 8)} s={26} />
        {/* line 0 */}
        {[0, 1].map((i) => <Draw key={i} pts={[TR[0][i], TR[0][2]]} p={1} w={13} c={AMB} o={span(f, w(0, 'the legs') + 8 * i, L(1))} />)}
        <T x={472} y={608} s={64} c={AMB} o={span(f, w(0, "don't know"), L(1))}>?</T>
        <T x={807} y={628} s={64} c={AMB} o={span(f, w(0, 'either'), L(1))}>?</T>
        <T x={560} y={791} s={48}>10</T>
        <T x={866} y={500} s={52} o={ease(f, tens, 8)}>10</T>
        <T x={560} y={211} s={52} o={ease(f, tens + 8, 8)}>10</T>
        <T x={254} y={500} s={52} o={ease(f, cs[2] + D, 8)}>10</T>
        {/* lines 2–3: the two small angles at the corner (0, 0) */}
        <g opacity={1 - ease(f, L(4), 10)}>
          <path d={angleArc(TR[0][0], TR[0][1], TR[0][2], 104)} fill={C.ink} opacity={ease(f, w(2, 'two'), 8)} />
          <path d={angleArc(TR[0][0], HO[3], SQ[3], 104)} fill={GREYA} opacity={ease(f, w(2, 'small angles'), 8)} />
          <g opacity={ease(f, w(3, 'three angles'), 8)}>
            <path d={angleArc(TR[0][1], TR[0][2], TR[0][0], 60)} fill={GREYA} />
            <Corner v={TR[0][2]} a={TR[0][0]} b={TR[0][1]} s={34} c={C.red} w={8} o={ease(f, w(3, 'the right angle'), 8)} />
          </g>
        </g>
        {/* line 4: outside square */}
        <Draw pts={[...SQ, SQ[0]]} p={ease(f, w(4, 'a square'), 28)} c={GRN} w={12} o={1 - ease(f, w(9, 'four'), 10)} />
        {/* line 5: short leg of the left copy on the long leg of the first triangle */}
        <Draw pts={[TR[0][0], TR[0][2]]} p={ease(f, tLong, 24)} c={BLU} w={24} o={1 - ease(f, tAll, 10)} />
        <Draw pts={[TR[3][1], TR[3][2]]} p={ease(f, tShort, 24)} c={AMB} w={11} o={1 - ease(f, tAll, 10)} />
        {/* line 6: what sticks out is 4, on every side */}
        {[0, 1, 2, 3].map((i) => {
          const s = i === 0 ? tOut : tAll + 7 * (i - 1);
          return <Draw key={i} pts={side(i)} p={ease(f, s, 14)} c={C.ink} w={11} o={1 - gone} />;
        })}
        {gone < 1 && f >= tSq && <g opacity={(1 - gone) * ease(f, tSq, 10)} transform={`translate(0 ${60 * gone})`}><path d={poly(HO)} fill="url(#hatch)" /></g>}
        {[0, 1, 2, 3].map((i) => <Corner key={i} v={HO[i]} a={HO[(i + 1) % 4]} b={HO[(i + 3) % 4]} s={28} w={6} o={ease(f, tRight + 4 * i, 8) * (1 - gone)} />)}
        {[0, 1, 2, 3].map((i) => <T key={i} x={inn(i)[0]} y={inn(i)[1]} s={52} o={ease(f, i === 0 ? t4 : tAll + 7 * i, 8) * (1 - gone)}>4</T>)}
      </Ov>
      <Say x={X0} y={136} w={900} start={w(0, 'missing')} out={L(2)} size={60} color={AMB} weight={900}>missing lengths: legs = ?</Say>
      <Say x={X0} y={230} w={900} start={w(1, 'build')} out={L(2)} size={60} weight={900}>build something bigger</Say>
      <Say x={X0} y={320} w={900} start={c0} out={L(2)} size={56}>4 copies, quarter turns</Say>
      {(
        [
          ['small', C.ink, 0, w(2, 'two small')],
          ['+ small', GREYA, 190, w(2, 'small angles')],
          ['= 90°', '#0a9f6a', 440, w(2, 'ninety')],
        ] as const
      ).map(([t, c, x, s], i) => <Say key={i} x={X0 + x} y={150} w={400} start={s} out={L(4)} size={64} weight={900} color={c}>{t}</Say>)}
      <Say x={X0} y={260} w={900} start={w(3, 'three angles')} out={L(4)} size={52}>all three angles of a triangle:</Say>
      <EqRow x={X0} y={330} size={76} out={L(4)} ps={['180^\\circ', '-90^\\circ', '=90^\\circ']} ts={[w(3, 'one hundred'), w(3, 'ninety'), w(3, 'ninety') + 12]} />
      {(
        [
          ['outside', 150, 4, ['10', '\\times 10', '=100'], [q1, q2, w(4, 'one hundred')]],
          ['hole', 280, 7, ['4', '\\times 4', '=16'], [w(7, 'four times'), w(7, 'times four'), w(7, 'sixteen')]],
          ['4 triangles', 410, 8, ['100', '-16', '=84'], [w(8, 'one hundred'), w(8, 'minus sixteen'), w(8, 'eighty four')]],
          ['1 triangle', 540, 9, ['84', '\\div 4', '=21'], [w(9, 'eighty four'), w(9, 'divided'), w(9, 'is twenty one', 1)]],
        ] as [string, number, number, string[], number[]][]
      ).map(([t, y, , ps, ts]) => (
        <div key={t}>
          <Say x={X0} y={y + 14} w={320} start={ts[0]} size={52} color={C.muted}>{t}</Say>
          <EqRow x={X0 + 320} y={y} size={76} ps={ps} ts={ts} plain={t !== '1 triangle'} />
        </div>
      ))}
      <Chs x={X0} y={710} size={54} gap={14} items={CH2.map((c, i) => ({ label: c, start: -20, right: i === 0 ? tAns : undefined, dim: i ? tAns : undefined }))} />
      {cs.map((c) => <Snap key={c} at={c + D} />)}
      <Chime at={tAns + 4} v={0.38} />
      <Confetti x={1050} y={700} start={tAns} seed={3} />
    </>
  );
};

// ----------------------------------------------------------------- ex2-check
export const Ex2Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const [tB, tC, tD, tE] = [wf(scene, 0, 'twenty five'), wf(scene, 0, 'twenty nine'), wf(scene, 1, 'forty two'), wf(scene, 1, 'eighty four')];
  const [rB, rC, rD, rE] = [wf(scene, 0, 'forgets'), wf(scene, 0, 'adds'), wf(scene, 1, 'two of'), wf(scene, 1, 'all four')];
  const why = [
    { t: -20, r: -20, s: '1 triangle' },
    { t: tB, r: rB, s: '100 ÷ 4: hole forgotten' },
    { t: tC, r: rC, s: '(100 + 16) ÷ 4: hole added' },
    { t: tD, r: rD, s: '2 triangles' },
    { t: tE, r: rE, s: '4 triangles' },
  ];
  const holeB = span(f, rB, tC);
  const holeC = span(f, rC, L(1));
  const lit = [ease(f, rD, 8), ease(f, rD + 8, 8), ease(f, rE, 8), ease(f, rE + 8, 8)];
  return (
    <>
      <Ov>
        {TR.map((t, i) => <Piece key={i} d={poly(t)} c={mix(lit[i], BLU, C.red)} t={mix(lit[i], BLU_T, '#fbd0d0')} w={5} />)}
        <path d={poly(HO)} fill="url(#hatch)" opacity={1 - holeB - holeC} />
        <path d={poly(HO)} fill="#fbd0d0" stroke={C.red} strokeWidth={10} strokeLinejoin="round" opacity={holeB + holeC} />
        <path d={poly(SQ)} fill="none" stroke={C.red} strokeWidth={10} opacity={holeB} />
        <T x={O[0]} y={O[1]} s={90} c={C.red} o={holeB}>?</T>
        <T x={O[0]} y={O[1]} s={90} c={C.red} o={holeC}>+</T>
        <T x={560} y={791} s={48}>10</T>
        <T x={560} y={211} s={52}>10</T>
      </Ov>
      <Say x={960} y={130} w={800} start={0} size={56} color={C.muted} weight={900}>Check every choice</Say>
      {CH2.map((c, i) => (
        <div key={i}>
          <Mk x={950} y={245 + i * 115} ok={i === 0} start={why[i].t} size={56} />
          <ChipAt cx={1100} y={230 + i * 115} i={i} size={60} c={{ label: c, start: -20, right: i ? undefined : -20, red: i ? why[i].t : undefined }} />
          <Say x={1210} y={244 + i * 115} w={700} start={why[i].r} size={48} color={i ? C.red : '#0a9f6a'}>{why[i].s}</Say>
        </div>
      ))}
    </>
  );
};
