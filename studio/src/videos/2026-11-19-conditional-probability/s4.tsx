import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { Countdown } from '../../lib/PauseCard';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { AMB, Card, ChipRow, CText, CTex, Edge, GRN, MBLUE, MRED, Marble, Sack, Scissor, Struck, VIO, tG, tM } from './fig';
import { Chime, cw, F, pulse, TICK } from './parts';

const BX = [360, 760, 1160, 1560];
const LABEL = (k: number) => `bag ${k}`;

const frac = (a: string, b: string) => `\\dfrac{${a}}{${b}}`;
const CH3 = ['5/12', '7/12', '127/180', '59/80', '5/6'];
const chips3 = (starts: number[], size: number, extra: (i: number) => { wrong?: number; right?: number; dim?: number } = () => ({})) =>
  CH3.map((l, i) => ({ label: <Tex tex={l} size={size} />, start: starts[i], ...extra(i) }));

const Q3 = '#9aa3b5';
const Q3CARD: React.CSSProperties = { display: 'flex', alignItems: 'center', padding: '0 36px', fontSize: 48, fontWeight: 800, lineHeight: 1.3 };

// =====================================================================================
export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number, d = 10) => ease(f, a, d);
  const tBags = cw(scene, 0, 'one, two, three');
  const t1 = cw(scene, 1, 'Draw a marble');
  const tBoth = cw(scene, 1, 'Both are red');
  const t2 = at(scene, 2, 0.08);
  const tQ = cw(scene, 2, "What's the chance");
  const starts = [cw(scene, 3, 'five over twelve'), cw(scene, 3, 'seven over twelve'), cw(scene, 3, 'one hundred twenty-seven'), cw(scene, 3, 'fifty-nine'), cw(scene, 3, 'five over six')];
  // the ? bag and its marbles
  const BQ: [number, number] = [960, 520];
  const out1 = g(t1, 14);
  const back = g(t1 + 40, 14);
  const m1x = BQ[0] + 200 * out1 * (1 - back) + 0;
  const m1y = BQ[1] - 10;
  const showM2 = g(t1 + 80, 12);
  const arrow = g(t1 + 28, 10) * (1 - g(t1 + 60, 8));
  const phase2 = g(t2, 14);
  const phase1Out = 1 - g(t2 - 4, 8);
  return (
    <>
      <Stage>
        {BX.map((x, i) => (
          <Sack key={i} x={x} y={260} w={150} h={170} red={i + 1} n={4} o={g(tBags + i * 14, 14)} />
        ))}
        <Sack x={BQ[0]} y={BQ[1]} w={110} h={125} red={0} n={0} plain o={g(t1 - 8)} />
        {/* put back phase */}
        <g opacity={phase1Out}>
          <Marble x={m1x} y={m1y} r={28} color={MRED} o={out1 > 0 ? 1 : 0} />
          <path d={`M ${BQ[0] + 190} ${BQ[1] - 50} Q ${BQ[0] + 100} ${BQ[1] - 150} ${BQ[0] + 30} ${BQ[1] - 60}`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" opacity={arrow} />
          <path d={`M ${BQ[0] + 30} ${BQ[1] - 60} l 28 -2 m -28 2 l 4 24`} fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={arrow} />
          <Marble x={BQ[0] + 200} y={BQ[1] - 10} r={28} color={MRED} o={showM2} />
        </g>
        {/* draw two more, no put back */}
        <Marble x={BQ[0] + 190 - 0} y={BQ[1] - 10} r={30} color={Q3} q o={phase2 * 1} />
        <Marble x={BQ[0] + 280} y={BQ[1] - 10} r={30} color={Q3} q o={phase2} />
      </Stage>
      {BX.map((x, i) => (
        <CText key={i} x={x} y={395} start={tBags + i * 14 + 6} size={48} color={C.ink}>{LABEL(i + 1)}</CText>
      ))}
      <CText x={450} y={478} start={tBoth} size={42} color={C.ink} style={{ background: C.violetSoft, borderRadius: 22, padding: '8px 24px' }}>both red (put back)</CText>
      <CText x={450} y={548} start={t2 + 14} size={42} color={C.ink} style={{ background: 'rgba(239,67,67,0.12)', borderRadius: 22, padding: '8px 24px' }}>no put back</CText>
      <Card x={120} y={602} w={1380} h={122} start={tQ} style={Q3CARD}>
        <div>Random bag: 2 draws with put back were both red.<br />Draw 2 more, no put back. P(both red)?</div>
      </Card>
      <ChipRow x0={185} y={772} pitch={285} w={255} size={46} items={chips3(starts, 46)} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      {BX.map((x, i) => (
        <Sack key={i} x={x} y={260} w={150} h={170} red={i + 1} n={4} />
      ))}
      <Sack x={960} y={520} w={110} h={125} red={0} n={0} plain />
      <Marble x={1150} y={510} r={30} color={Q3} q />
      <Marble x={1240} y={510} r={30} color={Q3} q />
    </Stage>
    {BX.map((x, i) => (
      <CText key={i} x={x} y={395} start={-50} size={48} color={C.ink}>{LABEL(i + 1)}</CText>
    ))}
    <CText x={450} y={478} start={-50} size={42} color={C.ink} style={{ background: C.violetSoft, borderRadius: 22, padding: '8px 24px' }}>both red (put back)</CText>
    <CText x={450} y={548} start={-50} size={42} color={C.ink} style={{ background: 'rgba(239,67,67,0.12)', borderRadius: 22, padding: '8px 24px' }}>no put back</CText>
    <Card x={120} y={602} w={1380} h={122} start={-50} style={Q3CARD}>
      <div>Random bag: 2 draws with put back were both red.<br />Draw 2 more, no put back. P(both red)?</div>
    </Card>
    <ChipRow x0={185} y={772} pitch={285} w={255} size={46} items={chips3([-50, -50, -50, -50, -50], 46)} />
    <Countdown scene={scene} seconds={5} x={1670} y={720} tick={TICK} />
  </>
);

// =====================================================================================
const NODE = (k: number): [number, number] => [300, 360 + 120 * (k - 1)];
const ROW = (k: number) => 360 + 120 * (k - 1);
const COLX = [620, 930, 1305, 1705];
const ROOT3: [number, number] = [110, 540];

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number, d = 10) => ease(f, a, d);
  const tGrow = cw(scene, 0, 'Grow a tree');
  const tQ = cw(scene, 0, 'one quarter');
  const t3 = cw(scene, 1, 'three over four');
  const tO1 = cw(scene, 1, 'one, four');
  const tO2 = cw(scene, 1, 'four and');
  const tO4 = cw(scene, 1, 'sixteen sixteenths');
  const tKeep = cw(scene, 2, 'Keep those');
  const tMatch = cw(scene, 2, 'The quarters match');
  const tSeq = cw(scene, 2, 'one, four, nine');
  const tThirty = cw(scene, 2, 'thirty.');
  const tZero = cw(scene, 3, 'zero');
  const tTwo4 = cw(scene, 3, 'two over four');
  const tSixth = cw(scene, 3, 'one over six');
  const t34 = cw(scene, 4, 'three over four');
  const tHalf = cw(scene, 4, 'one half');
  const tOne = cw(scene, 4, 'so one');
  const tTotal = at(scene, 5, 0.02);
  const tP2 = cw(scene, 5, 'Four thirtieths');
  const tP3 = cw(scene, 5, 'nine thirtieths');
  const tP4 = cw(scene, 5, 'sixteen thirtieths');
  const c4 = cw(scene, 6, 'four plus');
  const c27 = cw(scene, 6, 'twenty-seven');
  const c96 = cw(scene, 6, 'ninety-six');
  const t127 = cw(scene, 6, 'One hundred twenty-seven');
  const tA = cw(scene, 7, 'Five over twelve');
  const tB = cw(scene, 7, 'Seven over twelve');
  const tD = cw(scene, 8, 'Fifty-nine');
  const tE = cw(scene, 8, 'ONE more red');
  const tDim = at(scene, 7, 0);

  // bags slide into the left column
  const slide = ease(f, 6, 30);
  const bw = 150 + (82 - 150) * slide;
  const bh = 170 + (94 - 170) * slide;
  const dim = 1 - 0.9 * g(tDim, 12);
  const tableO = dim;
  const glow = pulse(f, at(scene, 2, 0.9), at(scene, 3, 0));
  const lineP = g(tGrow, 20);
  const cutP = g(tKeep, 12);
  const stubO = (1 - g(tKeep + 24, 10));
  const convO = (k: number, t: number) => ({ out: t, start: t });
  void convO;
  const rowCol = (k: number) => [GRN, VIO, GRN, AMB][k - 1];
  void rowCol;
  const FlyTex: React.FC<{ tex: string; from: [number, number]; to: [number, number]; start: number }> = ({ tex, from, to, start }) => {
    const p = ease(f, start, 22);
    if (p <= 0 || p >= 1) return null;
    return (
      <div style={{ position: 'absolute', left: from[0] + (to[0] - from[0]) * p, top: from[1] + (to[1] - from[1]) * p, transform: 'translate(-50%,-50%)', opacity: 1 - p * 0.4, whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={44} color={GRN} />
      </div>
    );
  };
  const hdr = (x: number, t: React.ReactNode, o: number, w = 420) => (
    <CText key={String(x)} x={x} y={255} start={-50} out={o} w={w} size={44} color={C.muted} weight={800}>{t}</CText>
  );
  const tSum = c4;
  const quarterS = ease(f, tMatch + 14, 10);
  const Col1: React.FC<{ y: number; left: string; n: string; start: number }> = ({ y, left, n, start }) => {
    const p = ease(f, start, 12);
    if (p <= 0) return null;
    return (
      <div style={{ position: 'absolute', left: COLX[0], top: y, opacity: p, transform: `translate(-50%, calc(-50% + ${(1 - p) * 20}px))`, display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap' }}>
        <Tex tex={left} size={48} />
        <span style={{ display: 'flex', alignItems: 'center', marginLeft: 0 }}>
        <Tex tex={tV(n)} size={48} />
        <Struck s={quarterS}>
          <Tex tex={tV('/16')} size={48} />
        </Struck>
        </span>
      </div>
    );
  };
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 }}>
        <Stage>
          {/* faint row lines + root branches */}
          <g opacity={tableO}>
            {[1, 2, 3, 4].map((k) => (
              <Edge key={k} a={[NODE(k)[0] + 46, ROW(k)]} b={[1820, ROW(k)]} p={lineP} color="#e6e2ff" w={8} />
            ))}
            {[1, 2, 3, 4].map((k) => (
              <Edge key={k} a={ROOT3} b={[NODE(k)[0] - 50, NODE(k)[1]]} p={g(tGrow + k * 3, 16)} color="#9aa3b5" w={6} />
            ))}
            <circle cx={ROOT3[0]} cy={ROOT3[1]} r={16} fill={C.ink} opacity={g(tGrow)} />
            {/* the stubs: not both red */}
            {[1, 2, 3, 4].map((k) => (
              <g key={k} opacity={g(tGrow + 20) * stubO}>
                <Edge a={[NODE(k)[0] + 46, NODE(k)[1] + 12]} b={[NODE(k)[0] + 118, NODE(k)[1] + 52]} p={1} color={cutP > 0.5 ? '#c4cad6' : '#9aa3b5'} w={6} dash="10 8" />
                <Scissor x={NODE(k)[0] + 84} y={NODE(k)[1] + 18} o={cutP > 0.5 ? g(tKeep + 8) : 0} size={36} />
              </g>
            ))}
          </g>
          {/* sacks: from the row of four to the left column */}
          <g opacity={dim}>
          {[1, 2, 3, 4].map((k) => {
            const x = BX[k - 1] + (NODE(k)[0] - BX[k - 1]) * slide;
            const y = 260 + (NODE(k)[1] - 260) * slide;
            return <Sack key={k} x={x} y={y} w={bw} h={bh} red={k} n={4} />;
          })}
          </g>
        </Stage>
        {/* bag number badges once the bags are in the column */}
        {[1, 2, 3, 4].map((k) => (
          <div key={k} style={{ position: 'absolute', left: NODE(k)[0] + 24, top: NODE(k)[1] - 66, width: 44, height: 44, borderRadius: 22, background: C.ink, color: '#fff', fontSize: 32, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: slide * dim }}>{k}</div>
        ))}
      </div>
      {/* tree quarters */}
      {[1, 2, 3, 4].map((k) => (
        <CText key={k} x={215} y={[405, 495, 585, 675][k - 1]} start={tQ + (k - 1) * 4} size={48} color={VIO} weight={900} style={{ background: C.bg, padding: '0 6px', borderRadius: 8, opacity: dim }}>
          <Struck s={quarterS * 1}>1/4</Struck>
        </CText>
      ))}
      <CText x={565} y={432} start={tGrow + 30} out={at(scene, 1, 0)} size={44} color={C.muted} weight={800}>not both red</CText>
      {/* headers */}
      <div style={{ opacity: 1 - g(tSum, 10) }}>
        {hdr(COLX[0], <>two reds,<br />put back</>, 9999)}
        {hdr(COLX[1], <>chance of bag,<br />given 2 reds</>, 9999, 380)}
        {hdr(COLX[2], <>two more,<br />no put back</>, 9999, 420)}
        {hdr(COLX[3], 'product', 9999)}
      </div>
      <div style={{ opacity: tableO }}>
        {/* bag 4 glow */}
        <div style={{ position: 'absolute', left: 240, top: ROW(4) - 58, width: 1520, height: 116, borderRadius: 30, background: VIO, opacity: 0.1 * glow }} />
        {/* column 1 */}
        <Col1 y={ROW(3)} left="(3/4)^2 =" n="9" start={t3} />
        <Col1 y={ROW(1)} left="(1/4)^2 =" n="1" start={tO1} />
        <Col1 y={ROW(2)} left="(2/4)^2 =" n="4" start={tO2} />
        <Col1 y={ROW(4)} left="(4/4)^2 =" n="16" start={tO4} />
        {/* column 2 */}
        {[1, 4, 9, 16].map((n, i) => (
          <CTex key={n} x={COLX[1]} y={ROW(i + 1)} tex={tV(`${n}/30`)} size={48} start={tSeq + i * 14} />
        ))}
        <CTex x={COLX[1]} y={800} tex="1 + 4 + 9 + 16 = 30" size={48} color={VIO} start={tThirty} />
        {/* column 3 */}
        <CTex x={COLX[2]} y={ROW(1)} tex="0" size={48} start={tZero} />
        <CTex x={COLX[2] - 105} y={ROW(2)} tex="2/4 \times 1/3 =" size={48} start={tTwo4} />
        <CTex x={COLX[2] + 105} y={ROW(2)} tex={tG('1/6')} size={48} start={tSixth} />
        <CTex x={COLX[2] - 105} y={ROW(3)} tex="3/4 \times 2/3 =" size={48} start={t34} />
        <CTex x={COLX[2] + 105} y={ROW(3)} tex={tG('1/2')} size={48} start={tHalf} />
        <CTex x={COLX[2]} y={ROW(4)} tex={tG('1')} size={48} start={tOne} />
        {/* column 4 */}
        <CTex x={COLX[3]} y={ROW(1)} tex="\color{#8a91a0}{0}" size={48} start={tP2} />
        <CTex x={COLX[3]} y={ROW(2)} tex="4/30 \times 1/6" size={48} start={tP2} out={c4} />
        <CTex x={COLX[3]} y={ROW(3)} tex="9/30 \times 1/2" size={48} start={tP3} out={c27} />
        <CTex x={COLX[3]} y={ROW(4)} tex="16/30 \times 1" size={48} start={tP4} out={c96} />
        <CTex x={COLX[3]} y={ROW(2)} tex={tG('4/180')} size={48} start={c4 + 6} />
        <CTex x={COLX[3]} y={ROW(3)} tex={tG('27/180')} size={48} start={c27 + 6} />
        <CTex x={COLX[3]} y={ROW(4)} tex={tG('96/180')} size={48} start={c96 + 6} />
        <CText x={1400} y={150} start={tTotal} out={tSum} size={42} color={VIO} style={{ background: C.violetSoft, borderRadius: 22, padding: '8px 26px' }}>total probability: multiply along, then add</CText>
      </div>
      {/* the sum card */}
      <FlyTex tex="4/180" from={[COLX[3], ROW(2)]} to={[700, 165]} start={c4 + 14} />
      <FlyTex tex="27/180" from={[COLX[3], ROW(3)]} to={[900, 165]} start={c27 + 14} />
      <FlyTex tex="96/180" from={[COLX[3], ROW(4)]} to={[1100, 165]} start={c96 + 14} />
      <CTex x={1000} y={165} tex={`\\dfrac{${tG('4 + 27 + 96')}}{180} = ${tG('\\dfrac{127}{180}')}`} size={56} start={t127} />
      <Confetti x={1000} y={165} start={t127 + 10} seed={11} />
      <Chime at={at(scene, 6, 0.9)} />
      {/* large choices with tags, on a solid band over the dimmed tree and table */}
      <div style={{ position: 'absolute', left: 0, top: 415, width: 1920, height: 200, background: C.bg, opacity: g(tDim + 2, 8) }} />
      <ChipRow x0={190} y={440} pitch={340} w={300} size={56} out={undefined} items={chips3([tDim + 6, tDim + 6, tDim + 6, tDim + 6, tDim + 6], 54, (i) => ({ right: i === 2 ? tDim + 6 : undefined, wrong: i === 0 ? tA : i === 1 ? tB : i === 3 ? tD : i === 4 ? tE : undefined }))} />
      <CText x={190} y={565} start={tA} size={44} color={C.red}>all bags ¼</CText>
      <CText x={530} y={565} start={tB} size={44} color={C.red}>weights 1:2:3:4</CText>
      <CText x={1210} y={565} start={tD} size={44} color={C.red}>put back again</CText>
      <CText x={1550} y={565} start={tE} size={44} color={C.red}>just one red</CText>
    </>
  );
};

const tV = (s: string) => `{\\color{#7b61ff}${s}}`;
void [F, MBLUE, MRED, Marble, tM, range, AMB];
