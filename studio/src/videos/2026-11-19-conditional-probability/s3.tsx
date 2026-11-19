import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Countdown } from '../../lib/PauseCard';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, Card, ChipRow, CText, CTex, DiceGrid, Die, GRN, Parts, SLATE, tG, tM, tV, XStamp } from './fig';
import { G, GridLabels, gc } from './s1';
import { Chime, cw, F, TICK } from './parts';

// =====================================================================================
// Example 1: Ann's dice
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tQ = at(scene, 1, 0.02);
  const tDice = at(scene, 0, 0.4);
  return (
    <>
      <Stage>
        <DiceGrid ox={G.ox} oy={G.oy} cell={G.cell} pitch={G.pitch} hdr={56} hy={150} st={() => ({})} />
        <Die x={1180} y={560} s={130} face="?" o={ease(f, tDice, 10)} />
        <Die x={1480} y={560} s={130} face="?" o={ease(f, tDice + 6, 10)} />
      </Stage>
      <GridLabels a="Ann" b="Ben" />
      <CText x={1180} y={670} start={tDice} size={52} color={C.ink}>Ann</CText>
      <CText x={1480} y={670} start={tDice + 6} size={52} color={C.ink}>Ben</CText>
      <Card x={900} y={150} w={960} h={200} start={tQ} style={{ padding: '26px 36px', fontSize: 50, fontWeight: 800, lineHeight: 1.25 }}>
        Given Ann's number is greater than Ben's, what's P(Ann rolled a 6)?
      </Card>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tB = cw(scene, 0, 'marks B');
  const tA = cw(scene, 0, 'A is Ann');
  const tCount = cw(scene, 0, 'we count');
  const tCol: Record<number, number> = {
    2: cw(scene, 1, 'A two beats'),
    3: cw(scene, 1, 'a three beats'),
  };
  const t6 = cw(scene, 1, 'up to a six');
  tCol[4] = t6;
  tCol[5] = t6 + 12;
  tCol[6] = t6 + 24;
  const cnt: Record<number, number> = { 2: cw(scene, 2, 'One'), 3: cw(scene, 2, 'two'), 4: cw(scene, 2, 'three'), 5: cw(scene, 2, 'four'), 6: cw(scene, 2, 'five:') };
  const t15 = cw(scene, 2, 'fifteen rolls');
  const tFive = cw(scene, 2, 'Five of them');
  const tFrac = cw(scene, 3, 'Five over fifteen');
  const tThird = cw(scene, 3, 'one third');
  const tSixth = cw(scene, 3, 'one over six');
  return (
    <>
      <Stage>
        <DiceGrid
          ox={G.ox}
          oy={G.oy}
          cell={G.cell}
          pitch={G.pitch}
          hdr={56} hy={150}
          st={(c, r) => ({
            am: r < c ? F(f, tCol[c], 10) * (1 - F(f, tFive, 8) * (c === 6 ? 1 : 0)) : 0,
            gr: r < c && c === 6 ? F(f, tFive, 8) : 0,
            slate: c === r ? 1 : 0,
          })}
        />
      </Stage>
      <GridLabels a="Ann" b="Ben" />
      <CText x={1380} y={200} start={tB} size={52} color={AMB}>B: Ann &gt; Ben</CText>
      <CText x={1380} y={275} start={tA} size={52} color={GRN}>A: Ann rolled a 6</CText>
      <CText x={1380} y={350} start={tCount} size={44} color={C.ink} style={{ background: C.violetSoft, borderRadius: 24, padding: '8px 28px' }}>equal chances → count</CText>
      {[2, 3, 4, 5, 6].map((c) => (
        <CTex key={c} x={gc(c, 1)[0]} y={810} tex={tM(String(c - 1))} size={48} start={cnt[c]} />
      ))}
      <CTex x={1380} y={450} tex={`1 + 2 + 3 + 4 + 5 = ${tM('15')}`} size={60} start={t15} />
      <Parts x={1250} y={590} size={64} parts={[{ tex: `\\dfrac{${tG('5')}}{${tM('15')}}`, start: tFrac }, { tex: `= ${tG('\\dfrac13')}`, start: tThird }]} />
      <div style={{ position: 'absolute', left: 1650, top: 590, transform: `translate(-50%,-50%) scale(${pop(f, tThird)})`, background: C.green, color: '#fff', borderRadius: 24, padding: '6px 34px', fontSize: 72, fontWeight: 900, opacity: f >= tThird ? 1 : 0 }}>1/3</div>
      <CTex x={1380} y={735} tex={`\\text{no condition: } 1/6`} size={50} color={C.muted} start={tSixth} />
      <Chime at={at(scene, 3, 0.9)} />
    </>
  );
};

// =====================================================================================
// Example 2: even product
const CX = (i: number) => 285 + 150 * (i - 1);
const CardFig: React.FC<{ i: number; o?: number; lift?: number; scale?: number; cy?: number; tag?: string; tagO?: number; dx?: number }> = ({ i, o = 1, lift = 0, scale = 1, cy = 290, tag, tagO = 0, dx = 0 }) => {
  if (o <= 0) return null;
  const x = CX(i) + dx;
  const y = cy - 30 * lift * scale;
  const odd = i % 2 === 1;
  return (
    <g opacity={o} transform={`translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})`}>
      <rect x={x - 60} y={y - 80} width={120} height={160} rx={14} fill="#fff" stroke={tagO > 0.5 ? (odd ? SLATE : AMB) : '#94a3b8'} strokeWidth={5} />
      <text x={x} y={y - (tagO > 0 ? 14 : 0)} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={900} fontSize={72} fill={C.ink}>{i}</text>
      {tag && tagO > 0 && (
        <text x={x} y={y + 52} textAnchor="middle" dominantBaseline="central" fontFamily={NUNITO} fontWeight={800} fontSize={36} fill={odd ? SLATE : AMB} opacity={tagO}>{tag}</text>
      )}
    </g>
  );
};

const choices2 = (scene: Parameters<SceneComponent>[0]['scene'], st: (i: number) => Partial<{ wrong: number; right: number; dim: number }>, t0?: number[], small = false) => {
  const labels = small ? ['1/2', '11/21', '20/37', '22/37', '2/3'] : ['\\dfrac12', '\\dfrac{11}{21}', '\\dfrac{20}{37}', '\\dfrac{22}{37}', '\\dfrac23'];
  const starts = t0 ?? [cw(scene, 2, 'one half'), cw(scene, 2, 'eleven over'), cw(scene, 2, 'twenty over'), cw(scene, 2, 'twenty-two over'), cw(scene, 2, 'two thirds')];
  return labels.map((l, i) => ({ label: <Tex tex={l} size={small ? 46 : 52} />, start: starts[i], ...st(i) }));
};

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tLift = cw(scene, 0, 'Three different');
  return (
    <>
      <Stage>
        {range(9).map((k) => (
          <CardFig key={k} i={k + 1} o={ease(f, 4 + k * 6, 10)} lift={[2, 5, 9].includes(k + 1) ? ease(f, tLift, 12) : 0} />
        ))}
        {[2, 5, 9].map((i) => (
          <text key={i} x={CX(i)} y={172} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={VIOLET} opacity={ease(f, tLift + 6, 10)}>?</text>
        ))}
      </Stage>
      <Card x={120} y={395} w={1240} h={150} start={at(scene, 1, 0.05)} style={{ display: 'flex', alignItems: 'center', padding: '0 36px', fontSize: 50, fontWeight: 800, lineHeight: 1.25 }}>
        <div>3 different cards from 1–9.<br />Given the product is even, P(sum is even)?</div>
      </Card>
      <ChipRow x0={250} y={640} pitch={255} w={225} items={choices2(scene, () => ({}))} />
    </>
  );
};
const VIOLET = C.violet;

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      {range(9).map((k) => (
        <CardFig key={k} i={k + 1} lift={[2, 5, 9].includes(k + 1) ? 1 : 0} />
      ))}
      {[2, 5, 9].map((i) => (
        <text key={i} x={CX(i)} y={172} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={VIOLET}>?</text>
      ))}
    </Stage>
    <Card x={120} y={395} w={1240} h={150} start={-50} style={{ display: 'flex', alignItems: 'center', padding: '0 36px', fontSize: 50, fontWeight: 800, lineHeight: 1.25 }}>
      <div>3 different cards from 1–9.<br />Given the product is even, P(sum is even)?</div>
    </Card>
    <ChipRow x0={250} y={640} pitch={255} w={225} items={choices2(scene, () => ({}), [-50, -50, -50, -50, -50])} />
    <Countdown scene={scene} seconds={5} x={1650} y={720} tick={TICK} />
  </>
);

const TIMES_X = 1715;
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number, d = 8) => ease(f, a, d);
  const S = 0.78;
  const tTags = cw(scene, 1, 'only if');
  const t84 = cw(scene, 0, 'Eighty-four');
  const t10 = cw(scene, 1, 'ten sets');
  const t74 = cw(scene, 2, 'seventy-four');
  const tNote = cw(scene, 4, 'Both kinds');
  const tEvens = cw(scene, 5, 'Three evens');
  const t4 = cw(scene, 5, 'four sets');
  const tTwo = cw(scene, 5, 'Two odds');
  const t5c2 = cw(scene, 5, 'five choose two');
  const tTen = cw(scene, 5, ', ten,');
  const tTimes = cw(scene, 5, 'times four');
  const t40 = cw(scene, 5, 'Forty');
  const tF1 = cw(scene, 6, "That's forty-four");
  const tF2 = cw(scene, 6, 'Forty-four over');
  const tF3 = cw(scene, 6, 'twenty-two over');
  const tRowsOut = at(scene, 7, 0);
  const tB = cw(scene, 7, 'Eleven over');
  const tC = cw(scene, 7, 'Twenty over');
  const tA = cw(scene, 8, 'One half');
  const tE = cw(scene, 9, 'Two thirds');
  const tTbl = cw(scene, 9, 'two of three');
  const tCnt = cw(scene, 10, 'forty');
  const tNot = cw(scene, 10, "aren't equally likely");
  const tOdd = (i: number) => g(tTags) * 1 - 0 * i;
  void tOdd;
  const chips = choices2(
    scene,
    (i) => ({
      right: i === 3 ? tF3 : undefined,
      wrong: i === 1 ? tB : i === 2 ? tC : i === 0 ? tA : i === 4 ? tNot : undefined,
      dim: i === 4 ? tE : undefined,
    }),
    [-50, -50, -50, -50, -50],
    true,
  );
  const chipY = 298;
  // chip centres
  const cx = (i: number) => 250 + 255 * i;
  const tag = (i: number, txt: React.ReactNode, start: number, out?: number, color = C.red, dy = 0) => (
    <CText key={i} x={cx(i)} y={chipY + 104 + dy} start={start} out={out} size={44} color={color} weight={800}>{txt}</CText>
  );
  const row1Out = tRowsOut;
  return (
    <>
      <Stage>
        {range(9).map((k) => (
          <CardFig key={k} i={k + 1} scale={S} cy={215} tag={(k + 1) % 2 === 1 ? 'odd' : 'even'} tagO={g(tTags)} dx={(CX(k + 1) - 960) * (S - 1)} />
        ))}
      </Stage>
      <ChipRow x0={250} y={chipY} pitch={255} w={225} size={44} items={chips} />
      {/* left column */}
      <Parts x={560} y={468} size={50} out={row1Out} parts={[{ tex: '\\dbinom93 = \\dfrac{9 \\cdot 8 \\cdot 7}{6} =', start: at(scene, 0, 0.1) }, { tex: tM('84'), start: t84 }]} />
      <Parts x={560} y={600} size={48} out={row1Out} parts={[{ tex: '\\text{all 3 odd}: \\dbinom53 =', start: at(scene, 1, 0.1) }, { tex: `\\color{#8a91a0}{10}`, start: t10 }]} />
      <Parts x={560} y={700} size={52} out={row1Out} parts={[{ tex: `${tM('B')}: 84 - 10 =`, start: at(scene, 2, 0.1) }, { tex: tM('74'), start: t74 }]} />
      <Parts x={560} y={775} size={48} out={row1Out} parts={[{ tex: '\\text{even sum} \\iff 0 \\text{ or } 2 \\text{ odd cards}', start: at(scene, 3, 0.05) }]} />
      <CText x={560} y={825} start={tNote} out={row1Out} size={38} color={AMB}>→ always an even card → inside B</CText>
      {/* right column */}
      <Parts x={1450} y={468} size={48} out={row1Out} parts={[{ tex: '\\text{3 evens}: \\dbinom43 =', start: tEvens }, { tex: tG('4'), start: t4 }]} />
      <Parts x={1450} y={600} size={48} out={row1Out} parts={[{ tex: '\\text{2 odds, 1 even}: \\dbinom52', start: t5c2 }, { tex: '= 10', start: tTen }, { tex: '\\times 4', start: tTimes }, { tex: `= ${tG('40')}`, start: t40 }]} />
      <CText x={TIMES_X} y={668} start={tTimes + 6} out={row1Out} size={36} color={C.muted} weight={800}>4 even cards</CText>
      <Parts x={1450} y={765} size={52} out={row1Out} gap={10} parts={[{ tex: `\\dfrac{${tG('4 + 40')}}{${tM('74')}}`, start: tF1 }, { tex: '= \\dfrac{44}{74}', start: tF2 }, { tex: `= ${tG('\\dfrac{22}{37}')}`, start: tF3 }]} />
      <Chime at={at(scene, 6, 0.9)} />
      {/* wrong choices */}
      {tag(1, <>44/84: ÷ all 84</>, tB, tA - 4)}
      {tag(2, <>40/74: no all-even</>, tC, tA - 4, C.red, 50)}
      {tag(0, <>odd = even?</>, tA, tE - 4)}
      {tag(4, <>2 of 3 kinds?</>, tE, tCnt - 4)}
      {/* mini table: kinds */}
      {[
        { x: 440, name: '1 even', ok: true, n: '40' },
        { x: 960, name: '2 evens', ok: false, n: '30' },
        { x: 1480, name: '3 evens', ok: true, n: '4' },
      ].map((k, i) => (
        <div key={k.name}>
          <CText x={k.x} y={560} start={tTbl + i * 10} size={52} color={C.ink}>{k.name}</CText>
          <CText x={k.x} y={635} start={tTbl + i * 10 + 8} size={64} color={k.ok ? C.green : C.red}>{k.ok ? '✓' : '✗'}</CText>
          <CText x={k.x} y={725} start={tCnt + i * 18} size={64} color={C.ink}>{k.n} sets</CText>
        </div>
      ))}
      <CText x={960} y={790} start={tTbl + 24} out={tCnt} size={44} color={C.muted}>sum even: ✓ ✗ ✓ → "2 of 3"</CText>
    </>
  );
};

void [GRN, tV, XStamp];
