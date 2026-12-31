import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Bars, Card, Chime, Choice, Chs, Eq, Fr, GOLD, GREY, Hi, Mk, OK, PUR, Pick, RED, Svg, T, TEAL, TICK, beat, useOn, wordsOf } from './kit';

const TEAL_D = '#0c8f81'; // teal text

const Glasses: React.FC<{ s?: number; col?: string }> = ({ s = 70, col = C.ink }) => (
  <svg width={s} height={s / 2} viewBox="-20 -10 40 20" style={{ verticalAlign: 'middle' }}><g fill="none" stroke={col} strokeWidth={3.4}><circle cx={-9} r={7} /><circle cx={9} r={7} /><path d="M-2 -1 Q0 -3 2 -1" /></g></svg>
);

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L4 = scene.lines[4].from;
  const tP = wf(3, 'one hundred'), tG = wf(4, 'sixty'), tB = wf(4, 'forty');
  const tg = wf(5, 'twelve'), tb = wf(6, 'sixteen'), t28 = wf(7, 'twenty eight percent');
  const box = 1 - ease(f, tP, 8);
  const card = 1 - ease(f, L4 - 6, 8);
  return (
    <>
      {/* before the pick: one grey class, split 60 : 40 */}
      <Svg>
        <g opacity={box}>
          <rect x={200} y={220} width={560} height={560} rx={20} fill="#e9ebf1" />
          <rect x={200} y={220} width={336} height={560} rx={20} fill="#d3f3ef" opacity={on(wf(0, 'sixty'))} />
          <rect x={536} y={220} width={224} height={560} rx={20} fill="#e6e1ff" opacity={on(wf(0, 'rest'))} />
        </g>
        {range(100).map((i) => {
          const c = i % 10, r = Math.floor(i / 10), girl = c < 6;
          const o = ease(f, tP + 6 + (c + r), 6);
          const col = girl ? (f >= tG + c * 3 ? TEAL : GREY) : f >= tB + (c - 6) * 3 ? PUR : GREY;
          const gl = girl ? (r < 2 ? on(tg + (r * 6 + c) * 1.5, undefined, 5) : 0) : r < 4 ? on(tb + (r * 4 + c - 6) * 1.5, undefined, 5) : 0; // 2×6 girls, 4×4 boys
          return (
            <g key={i} transform={`translate(${228 + c * 56} ${248 + r * 56})`} opacity={o * (f > tg + 20 && !gl && (girl || f > tb + 26) ? 0.45 : 1)}>
              <circle r={23} fill={col} />
              {gl > 0 && <g opacity={gl} fill="#fff" stroke="#1b2236" strokeWidth={4}><circle cx={-9.5} r={8} /><circle cx={9.5} r={8} /></g>}
            </g>
          );
        })}
      </Svg>
      <T x={368} y={330} s={56} col={TEAL_D} c o={on(wf(0, 'sixty')) * box}>60%</T>
      <T x={368} y={400} s={56} col={TEAL_D} c o={on(wf(0, 'girls')) * box}>girls</T>
      <T x={648} y={334} s={50} col={PUR} c o={on(wf(0, 'rest')) * box}>the rest</T>
      <T x={648} y={400} s={56} col={PUR} c o={on(wf(0, 'boys')) * box}>boys</T>
      <T x={368} y={560} s={56} c o={on(wf(1, 'glasses')) * box}>20% <Glasses /></T>
      <T x={648} y={560} s={56} c o={on(wf(1, 'forty')) * box}>40% <Glasses /></T>
      <Pick x={480} y={167} s={84} n={100} unit="kids" show={wf(3, 'no number')} t={tP} />
      <Card x={860} y={135} w={960} s={50} o={card}>
        <div style={{ opacity: on(4) }}>60% of a class are girls, and the rest are boys.</div>
        <div style={{ opacity: on(scene.lines[1].from), marginTop: 12 }}>20% of the girls and 40% of the boys wear glasses.</div>
        <div style={{ opacity: on(scene.lines[2].from), marginTop: 12, color: PUR }}>What percent of the whole class wears glasses?</div>
      </Card>
      <T x={880} y={640} k="chip" col={C.primary} o={on(wf(3, 'only')) * card}>only percents</T>
      <T x={1290} y={640} k="chip" col={C.primary} o={on(wf(3, 'no number')) * card}>no number of kids</T>
      <Eq x={880} y={130} col={TEAL_D} ps={[['60\\text{ girls}', on(tG)]]} />
      <Eq x={1240} y={130} col={PUR} ps={[['100-60', on(wf(4, 'so forty'))], ['=40\\text{ boys}', on(tB)]]} />
      <Eq x={880} y={215} col={TEAL_D} ps={[['20\\%\\times60', on(scene.lines[5].from)], ['=12', on(tg)], ['\\text{ girls}', on(wf(5, 'girls with'))]]} />
      <Eq x={880} y={300} col={PUR} ps={[['40\\%\\times40', on(scene.lines[6].from)], ['=16', on(tb)], ['\\text{ boys}', on(wf(6, 'boys with'))]]} />
      <Eq x={880} y={385} ps={[['12+16', on(scene.lines[7].from)], ['=28', on(wf(7, 'twenty eight'))]]} />
      <Eq x={880} y={475} s={64} ps={[['\\dfrac{28}{100}', on(wf(7, 'out of'))], ['=28\\%', on(t28), OK]]} />
      <Chime at={t28} />
      <Mk x={880} y={663} o={on(wf(8, 'but those'))} />
      <Eq x={960} y={652} col={RED} ps={[['20\\%+40\\%', on(wf(8, 'twenty and forty'))], ['=60\\%', on(wf(8, 'sixty'))]]} />
      <T x={880} y={745} s={50} col={RED} o={on(wf(8, 'percents'))}>percents of two different groups</T>
    </>
  );
};

const CH2: [string, string][] = [['6', '23'], ['3', '10'], ['6', '17'], ['23', '40'], ['11', '17']];
const Q2: React.FC<{ a?: number; b?: number; q?: number }> = ({ a = 1e6, b = 1e6, q = 1e6 }) => (
  <>In a club, every kid sings, dances, or does both. <Hi tall at={a}><Fr n={2} d={5} /> of the singers</Hi> also dance. <Hi tall at={b}><Fr n={3} d={4} /> of the dancers</Hi> also sing. <Hi at={q}>What fraction of the club does both?</Hi></>
);

export const Ex2: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  return (
    <>
      <Card o={on(0)} s={52}><Q2 a={wf(1, 'two')} b={wf(1, 'three')} q={wf(2, 'what')} /></Card>
      <Svg><Bars y1={450} y2={580} h={90} o={on(wf(0, 'in a club'))} sS={on(wf(1, 'dance'))} sD={on(wf(1, 'sing'))} /></Svg>
      <T x={140} y={458} s={60} col={TEAL_D} o={on(wf(0, 'sings'))}>singers</T>
      <T x={140} y={590} s={60} col={PUR} o={on(wf(0, 'dances'))}>dancers</T>
      <Chs x={440} y={710} items={CH2} o={on(150)} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card w={1240} s={50}><Q2 /></Card>
    <Svg><Bars x={400} u={50} y1={490} y2={600} h={80} /></Svg>
    <T x={120} y={496} s={56} col={TEAL_D}>singers</T>
    <T x={120} y={606} s={56} col={PUR}>dancers</T>
    <Chs x={300} y={720} items={CH2} />
    <Countdown scene={scene} seconds={5} x={1610} y={480} tick={TICK} />
  </>
);

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const on = useOn();
  const wf = wordsOf(scene);
  const L = scene.lines.map((l) => l.from);
  const t6 = wf(3, 'pick six', 1), s3 = wf(4, 'three'), s5 = wf(4, 'five parts'), d2 = wf(5, 'is two', 1), d4 = wf(5, 'four parts');
  const tM = wf(7, 'take away'), tC = wf(8, 'c');
  const m = ease(f, tM, 24); // the two bars slide into one
  const y1 = 330 + 60 * m, y2 = 560 - 170 * m;
  const kS = (i: number) => on(i > 2 ? s3 + (i - 3) * 8 : s5 + i * 8);
  const kD = (i: number) => on(i < 3 ? d2 + i * 8 : d4);
  const flash = Math.max(beat(f, wf(6, 'twice') - 16), beat(f, wf(1, 'pick that')));
  const box = on(wf(1, 'link'), tM);
  return (
    <div style={{ position: 'absolute', inset: 0, transform: 'translateY(-25px)' }}>
      <T x={450} y={155} k="chip" col={C.primary} o={on(wf(0, 'two fractions'), L[2] - 6)}>only fractions</T>
      <T x={880} y={155} k="chip" col={C.primary} o={on(wf(0, 'no number'), L[2] - 6)}>no number of kids</T>
      <T x={960} y={730} s={64} col={PUR} c o={on(wf(0, 'which number'), wf(1, 'the kids') - 8)}>Which number do we pick?</T>
      <Svg>
        <Bars y1={y1} y2={y2} kS={kS} kD={kD} hot={flash} />
        {box > 0 && <rect x={984} y={314} width={372} height={362} rx={18} fill={GOLD} fillOpacity={0.25 * flash} stroke={GOLD} strokeWidth={7} strokeDasharray="20 14" opacity={box} />}
        {/* five / four equal parts pulse */}
        {range(5).map((i) => <rect key={i} x={450 + i * 180} y={330} width={180} height={100} fill="#fff" opacity={0.6 * beat(f, wf(2, 'five equal') + i * 4, 1, 14)} />)}
        {range(4).map((i) => <rect key={i} x={990 + i * 120} y={560} width={120} height={100} fill="#fff" opacity={0.6 * beat(f, wf(2, 'four equal') + i * 4, 1, 14)} />)}
      </Svg>
      <T x={110} y={340} s={60} col={TEAL_D} o={1 - m}>singers</T>
      <T x={110} y={570} s={60} col={PUR} o={1 - m}>dancers</T>
      <Pick x={1170} y={495} s={92} n={6} unit="do both" show={wf(1, 'both')} t={t6} out={tM} />
      <T x={1170} y={232} s={54} col={TEAL_D} c o={on(wf(2, 'two of'), s3 - 6)}>2 of 5 parts</T>
      <T x={1170} y={690} s={54} col={PUR} c o={on(wf(2, 'three of'), d2 - 6)}>3 of 4 parts</T>
      <T x={450} y={755} s={56} o={on(wf(3, 'two'), t6)}>splits into 2 parts</T>
      <T x={1120} y={755} s={56} o={on(wf(3, 'three'), t6)}>and into 3 parts</T>
      <Eq x={560} y={760} o={on(t6 + 2, L[4] - 4)} ps={[['6\\div2\\;\\checkmark', 1]]} />
      <Eq x={1120} y={760} o={on(t6 + 8, L[4] - 4)} ps={[['6\\div3\\;\\checkmark', 1]]} />
      {range(5).map((i) => <T key={i} x={540 + i * 180} y={245} s={58} col={TEAL_D} c o={kS(i) * (1 - m)}>3</T>)}
      {range(4).map((i) => <T key={i} x={1050 + i * 120} y={682} s={58} col={PUR} c o={kD(i) * (1 - m)}>2</T>)}
      <Eq x={450} y={765} col={TEAL_D} o={on(L[4], L[5] - 4)} ps={[['6\\div2', on(wf(4, 'six kids'))], ['=3', on(s3)]]} />
      <Eq x={1000} y={765} col={TEAL_D} o={on(L[4], L[5] - 4)} ps={[['5\\times3', on(s5)], ['=15\\text{ singers}', on(wf(4, 'fifteen'))]]} />
      <Eq x={450} y={765} col={PUR} o={on(L[5], L[6] - 4)} ps={[['6\\div3', on(wf(5, 'six kids'))], ['=2', on(d2)]]} />
      <Eq x={1000} y={765} col={PUR} o={on(L[5], L[6] - 4)} ps={[['4\\times2', on(d4)], ['=8\\text{ dancers}', on(wf(5, 'eight'))]]} />
      <T x={175} y={415} s={64} col={TEAL_D} o={on(wf(4, 'fifteen')) * (1 - m)}>15</T>
      <T x={195} y={645} s={64} col={PUR} o={on(wf(5, 'eight')) * (1 - m)}>8</T>
      <Eq x={560} y={760} s={68} o={on(L[6], L[7] - 4)} ps={[['15+8', 1], ['=23', on(wf(6, 'twenty three'))]]} />
      <T x={1120} y={758} s={56} k="solid" col={RED} o={on(wf(6, 'twice'), L[7] - 4)}>6 counted twice</T>
      {/* one club: 9 + 6 + 2 */}
      <T x={720} y={300} s={64} col={TEAL_D} c o={on(tM + 24)}>9</T>
      <Pick x={1170} y={325} s={92} n={6} show={tM + 20} t={tM + 20} />
      <T x={1410} y={300} s={64} col={PUR} c o={on(tM + 24)}>2</T>
      <Eq x={960} y={545} s={72} c o={on(L[7], wf(8, 'seventeen') - 8)} ps={[['23-6', on(wf(7, 'six'))], ['=17\\text{ kids}', on(wf(7, 'seventeen'))]]} />
      <Eq x={960} y={520} s={74} c o={on(L[8])} ps={[['\\dfrac{6}{17}', on(wf(8, 'seventeen'))], ['\\text{do both}', on(wf(8, 'do both'))]]} />
      <Chs x={440} y={722} items={CH2} o={on(L[8])} right={tC} ri={2} />
      <Chime at={tC} />
      <Confetti x={960} y={740} start={tC} seed={3} />
    </div>
  );
};

export const Ex2Check: SceneComponent = ({ scene }) => {
  const on = useOn();
  const wf = wordsOf(scene);
  const paren = (c: string) => <span style={{ fontSize: 104, fontWeight: 600, lineHeight: 1, verticalAlign: 'middle' }}>{c}</span>;
  const rows: { eq: [React.ReactNode, number][]; why: string; t: number }[] = [
    { eq: [[<Fr n={6} d="15 + 8" />, on(wf(0, 'six'))], [<>= <Fr n={6} d={23} /></>, on(wf(0, 'twenty three'))]], why: 'the 6 kids counted twice', t: wf(0, 'twice') },
    { eq: [[<><Fr n={2} d={5} /> × <Fr n={3} d={4} /></>, on(wf(1, 'multiplies'))], [<>= <Fr n={6} d={20} /> = <Fr n={3} d={10} /></>, on(wf(1, 'fractions'))]], why: 'fractions of different groups', t: wf(1, 'different') },
    { eq: [], why: '', t: -99 },
    { eq: [[<>{paren('(')}<Fr n={2} d={5} /> + <Fr n={3} d={4} />{paren(')')} ÷ 2</>, on(wf(2, 'average'))], [<>= <Fr n={23} d={40} /></>, on(wf(2, 'two fractions'))]], why: 'just the average', t: wf(2, 'two fractions') },
    { eq: [[<Fr n="9 + 2" d={17} />, on(wf(3, 'eleven'))], [<>= <Fr n={11} d={17} /></>, on(wf(3, 'seventeen'))]], why: 'the kids who do only one', t: wf(3, 'only one') },
  ];
  const start = [wf(0, 'six'), wf(1, 'b'), 0, wf(2, 'd'), wf(3, 'e')];
  return (
    <>
      {rows.map((r, i) => {
        const y = 119 + i * 146;
        return (
          <div key={i}>
            <Card x={90} y={y} w={1740} h={140} o={i === 2 ? 0.75 : 0.35 + 0.65 * on(start[i])} />
            <div style={{ position: 'absolute', left: 115, top: y + 20, width: 230, height: 111 }}><Choice i={i} n={CH2[i][0]} d={CH2[i][1]} s={46} state={i === 2 ? 'ok' : on(start[i]) > 0.5 ? 'red' : undefined} /></div>
            {i !== 2 && <div style={{ position: 'absolute', left: 390, top: y, height: 140, display: 'flex', alignItems: 'center', gap: 16, fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>{r.eq.map(([n, o], k) => <span key={k} style={{ opacity: o }}>{n}</span>)}</div>}
            {i !== 2 && <T x={1080} y={y + 36} s={50} col={RED} o={on(r.t)}>{r.why}</T>}
            {i === 2 && <T x={400} y={y + 34} s={52} col={OK}>6 of the 17 kids</T>}
          </div>
        );
      })}
    </>
  );
};
