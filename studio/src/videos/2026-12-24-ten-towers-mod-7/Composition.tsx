import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { AMB, CHIME, ChoiceRow, colX, Cross, GRN, Hop, INF, P, PillAt, QCard, RED, SLUG, SUC, Table, TexAt, TICK, tG, tS, tV, TxtAt, VIO, wf, win } from './parts';

export { SLUG };

const Div7: React.FC<{ y: number; start?: number; x?: number }> = ({ x = 960, y, start }) => (
  <TxtAt x={x} y={y} size={80} start={start}>
    <span style={{ color: GRN }}>÷ 7</span>
  </TxtAt>
);

/** An equation whose parts appear as they are said; the later parts keep their room from the start. */
const Build: React.FC<{ x: number; y: number; size: number; parts: [string, number][]; end?: number }> = ({ parts, ...p }) => {
  const f = useCurrentFrame();
  return <TexAt {...p} start={parts[0][1]} tex={parts.map(([t, at0], i) => (f >= at0 ? `{${i ? '{}' : ''}${t}}` : `{\\phantom{{}${t}}}`)).join('')} />;
};

/** The three powers, large; each exponent pops at its own frame. */
const Sum: React.FC<{ y: number; size?: number; t: [number, number, number]; s?: number }> = ({ y, size = 170, t }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 50 }}>
      {[10, 100, 1000].map((e, i) => {
        const p = Math.min(1, pop(f, t[i]));
        return (
          <div key={e} style={{ display: 'flex', alignItems: 'center', gap: 50 }}>
            {i > 0 && <span style={{ fontSize: size * 0.6, fontWeight: 900, opacity: ease(f, t[i], 8) }}>+</span>}
            <div style={{ position: 'relative' }}>
              <div style={{ opacity: 1 - p }}>
                <Tex tex={`${tG(10)}^{\\phantom{${e}}}`} size={size} />
              </div>
              <div style={{ position: 'absolute', left: 0, top: 0, opacity: p }}>
                <Tex tex={P(e)} size={size} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const Intro: SceneComponent = ({ scene }) => (
  <>
    <Sum y={300} t={[wf(scene, 0, 'ten'), wf(scene, 0, 'one hundred'), wf(scene, 0, 'one thousand')]} />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const words = ['one', 'three', 'four', 'five', 'six'];
  return (
    <>
      <QCard exps={[10, 100, 1000]} />
      <Div7 y={440} start={wf(scene, 2, 'seven')} />
      <ChoiceRow y={690} start={words.map((w) => wf(scene, 3, w))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard exps={[10, 100, 1000]} start={-30} />
    <TexAt x={960} y={350} size={130} tex={P(1000)} start={wf(scene, 0, 'last power')} />
    <TexAt x={960} y={500} size={80} tex={`=\\ 1\\,000\\ldots000`} start={wf(scene, 0, 'one with')} />
    <PillAt x={1500} y={506} bg={VIO} start={wf(scene, 0, 'thousand zeros')}>
      1000 zeros
    </PillAt>
    <TxtAt x={960} y={614} size={60} start={wf(scene, 1, 'goal')}>
      Goal: the sum <span style={{ color: GRN }}>÷ 7</span> leaves ?
    </TxtAt>
    <ChoiceRow y={720} />
  </>
);

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard exps={[10, 100, 1000]} start={-30} x={90} w={1270} size={48} />
    <Div7 x={725} y={430} />
    <ChoiceRow x={725} y={690} />
    <Countdown scene={scene} seconds={5} x={1620} y={520} tick={TICK} />
  </>
);

/** Return arrow from column 6 to column 1, routed under the small hops. */
const Back: React.FC<{ y: number; t: number }> = ({ y, t }) => {
  const f = useCurrentFrame();
  const x1 = colX(5) + 52;
  const x2 = colX(0) - 52;
  const y0 = y + 250;
  return (
    <div style={{ opacity: win(f, t) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
        <path d={`M ${x1} ${y0} V ${y0 + 122} H ${x2} V ${y0 + 8}`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={x2} cy={y0 + 8} r={10} fill={C.ink} />
      </svg>
      <div style={{ position: 'absolute', left: 960 - 70, width: 140, top: y0 + 92, textAlign: 'center', fontSize: 50, fontWeight: 900, background: C.bg }}>×10</div>
    </div>
  );
};

const Cycle7: SceneComponent = ({ scene }) => {
  const Y = 190;
  const l1 = scene.lines[1].from;
  const cards = [0, 1, 2, 3, 4, 5].map((i) => wf(scene, 1, 'table') + i * 5);
  const chips = [
    wf(scene, 1, 'leaves three'),
    wf(scene, 3, 'leaves two'),
    wf(scene, 4, 'leaves six'),
    wf(scene, 5, 'leaves four'),
    wf(scene, 6, 'two more steps') + 30,
    wf(scene, 6, 'leaves one'),
  ];
  const L = (i: number) => scene.lines[i].from;
  const eq = (parts: [string, number][], end: number) => <Build x={960} y={615} size={72} parts={parts} end={end} />;
  return (
    <>
      <TexAt x={960} y={380} size={88} tex={`${P(10)}\\to ?\\qquad ${P(100)}\\to ?\\qquad ${P(1000)}\\to ?`} start={wf(scene, 0, 'remainder')} end={l1} />
      <Table y={Y} cards={cards} chips={chips} />
      {eq([[`10`, wf(scene, 1, 'ten is')], [`=7`, wf(scene, 1, 'seven')], [`+${tG(3)}`, wf(scene, 1, 'plus three')]], L(2))}
      <TxtAt x={960} y={610} size={60} start={wf(scene, 2, 'multiply')} end={L(3)}>
        next remainder: multiply by 10, take out sevens
      </TxtAt>
      {eq([[`3\\times 10`, wf(scene, 3, 'three times ten')], [`=30`, wf(scene, 3, 'thirty')], [`=28`, wf(scene, 3, 'twenty eight')], [`+${tG(2)}`, wf(scene, 3, 'plus two')]], L(4))}
      {eq([[`2\\times 10`, wf(scene, 4, 'two times ten')], [`=20`, wf(scene, 4, 'twenty')], [`=14`, wf(scene, 4, 'fourteen')], [`+${tG(6)}`, wf(scene, 4, 'plus six')]], L(5))}
      {eq([[`6\\times 10`, wf(scene, 5, 'six times ten')], [`=60`, wf(scene, 5, 'sixty')], [`=56`, wf(scene, 5, 'fifty six')], [`+${tG(4)}`, wf(scene, 5, 'plus four')]], L(6))}
      {eq([[`40=35+${tG(5)}`, wf(scene, 6, 'two more steps')], [`\\qquad 50=49+${tG(1)}`, wf(scene, 6, 'sixth')]], L(7))}
      {eq([[`1\\times 10`, wf(scene, 7, 'one times ten')], [`=10`, wf(scene, 7, 'is ten')], [`=7+${tG(3)}`, wf(scene, 7, 'leaves three')]], INF)}
      <Hop y={Y} i={0} j={1} t={wf(scene, 3, 'three times ten')} />
      <Hop y={Y} i={1} j={2} t={wf(scene, 4, 'two times ten')} />
      <Hop y={Y} i={2} j={3} t={wf(scene, 5, 'six times ten')} />
      <Hop y={Y} i={3} j={4} t={wf(scene, 6, 'two more steps')} />
      <Hop y={Y} i={4} j={5} t={wf(scene, 6, 'sixth')} />
      <Back y={Y} t={wf(scene, 7, 'back at the start')} />
      <PillAt x={960} y={738} bg={AMB} start={wf(scene, 7, 'cycle length')}>
        cycle length 6
      </PillAt>
    </>
  );
};

const EXPS: [number, string, string, string][] = [
  [400, `10`, `=6`, 'six'],
  [900, `100`, `=96`, 'ninety six'],
  [1500, `1000`, `=996`, 'nine hundred'],
];
const Cycle6: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 150;
  const t = [wf(scene, 1, 'ten is'), wf(scene, 1, 'one hundred is'), wf(scene, 2, 'one thousand is')];
  const ar = wf(scene, 4, 'match');
  return (
    <>
      <Table y={Y} lit={3} litT={wf(scene, 4, 'fourth power')} />
      <TxtAt x={960} y={450} start={wf(scene, 0, 'remainder')} end={ar}>
        <span style={{ color: VIO }}>exponent ÷ 6</span> leaves ?
      </TxtAt>
      {EXPS.map(([x, e, six, w], i) => {
        const line = i < 2 ? 1 : 2;
        return <Build key={x} x={x} y={530} size={64} parts={[[e, t[i]], [six, wf(scene, line, w)], [`+${tV(4)}`, wf(scene, line, 'plus four', i === 1 ? 1 : 0)]]} />;
      })}
      <Build x={960} y={640} size={68} parts={[[`4\\times 10`, wf(scene, 3, 'four times ten')], [`=40`, wf(scene, 3, 'forty')], [`=36`, wf(scene, 3, 'thirty six')], [`+${tV(4)}`, wf(scene, 3, 'plus four')]]} />
      <TxtAt x={960} y={740} size={52} color={VIO} start={wf(scene, 3, 'one more zero')}>
        one more zero keeps the 4
      </TxtAt>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: win(f, ar), overflow: 'visible' }} width={1920} height={1080}>
        {EXPS.map(([x]) => {
          const ex = colX(3) + (x - 960) * 0.14;
          const ey = Y + 268;
          const dx = ex - x;
          const dy = ey - 520;
          const n = Math.hypot(dx, dy);
          const [ux, uy] = [dx / n, dy / n];
          return (
            <g key={x} stroke={VIO} strokeWidth={8} strokeLinecap="round" fill="none">
              <path d={`M ${x} 520 L ${ex} ${ey}`} />
              <path d={`M ${ex - 26 * ux + 16 * uy} ${ey - 26 * uy - 16 * ux} L ${ex} ${ey} L ${ex - 26 * ux - 16 * uy} ${ey - 26 * uy + 16 * ux}`} />
            </g>
          );
        })}
      </svg>
    </>
  );
};

const Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'remainders');
  const twelve = wf(scene, 0, 'twelve');
  const out = wf(scene, 1, 'take it out');
  const ring = wf(scene, 1, 'seven');
  const ans = wf(scene, 2, 'five');
  return (
    <>
      {[10, 100, 1000].map((e, i) => (
        <div key={e}>
          <TexAt x={520 + i * 440} y={150} size={76} tex={P(e)} start={t0 + i * 5} />
          <PillAt x={520 + i * 440} y={275} bg={GRN} size={60} start={t0 + i * 5 + 8}>
            4
          </PillAt>
        </div>
      ))}
      <Build x={960} y={390} size={88} parts={[[`4+4+4`, wf(scene, 0, 'four plus four')], [`=12`, twelve]]} end={ans} />
      <TexAt x={960} y={390} size={88} tex={`12=7+${tS(5)}`} start={ans} />
      {Array.from({ length: 12 }, (_, i) => {
        const gone = i < 7 ? ease(f, out, 22) : 0;
        return <div key={i} style={{ position: 'absolute', left: 402 + i * 96, top: 560 - gone * 40, width: 60, height: 60, borderRadius: 30, background: GRN, opacity: ease(f, twelve + i * 2, 6) * (1 - gone) }} />;
      })}
      <div style={{ position: 'absolute', left: 384, top: 542, width: 7 * 96 - 0, height: 96, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 48, opacity: win(f, ring, out + 22) }} />
      <Answer x={1680} y={430} value="5" start={ans} chime={CHIME} />
      <ChoiceRow y={720} hit={3} hitT={wf(scene, 2, 'choice')} />
    </>
  );
};

const GroupRow: React.FC<{ y: number; e: number; k: number; t: number; odd: number; res: number }> = ({ y, e, k, t, odd, res }) => (
  <>
    <TexAt x={600} y={y} size={66} tex={`${P(e)}=1000^{${k}}\\times 10`} start={t} />
    <PillAt x={1200} y={y} bg={VIO} start={odd}>
      {k} is odd
    </PillAt>
    <TexAt x={1600} y={y} size={66} tex={`\\to\\ -10`} start={res} />
  </>
);

const Thousands: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const line = win(f, L(1), L(2));
  const g2 = L(2);
  const g4 = L(4);
  const tiles = win(f, g2, g4);
  const X = (i: number) => 280 + i * 130 + Math.floor(i / 3) * 40;
  return (
    <>
      <TexAt x={960} y={360} size={120} tex={`1001=${tG(7)}\\times 143`} start={wf(scene, 0, 'one thousand one')} end={L(1)} />
      {line > 0 && (
        <div style={{ opacity: line }}>
          <div style={{ position: 'absolute', left: 360, top: 456, width: 1200, height: 8, borderRadius: 4, background: C.ink }} />
          {[999, 1000, 1001].map((n, i) => (
            <div key={n}>
              <div style={{ position: 'absolute', left: 520 + i * 440 - 16, top: 444, width: 32, height: 32, borderRadius: 16, background: n === 1001 ? GRN : n === 1000 ? VIO : C.muted }} />
              <TxtAt x={520 + i * 440} y={500} size={64}>{n}</TxtAt>
            </div>
          ))}
          <TxtAt x={1400} y={590} size={52} color={GRN}>multiple of 7</TxtAt>
          <PillAt x={1180} y={330} bg={VIO} start={wf(scene, 1, 'one less')}>
            1 step back: −1
          </PillAt>
          <PillAt x={960} y={700} bg="#fff" color={C.ink} border={VIO} start={wf(scene, 1, 'acts like')}>
            1000 acts like −1
          </PillAt>
        </div>
      )}
      {tiles > 0 && (
        <div style={{ opacity: tiles }}>
          <TexAt x={960} y={150} size={96} tex={P(10)} start={wf(scene, 2, 'ten to the tenth')} />
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} style={{ position: 'absolute', left: X(i), top: 310, width: 116, height: 100, borderRadius: 18, background: '#fff', border: `5px solid ${GRN}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, opacity: ease(f, g2 + i * 2, 6) }}>
              10
            </div>
          ))}
          {[0, 1, 2].map((g) => {
            const x1 = X(3 * g);
            const x2 = X(3 * g + 2) + 116;
            const p = win(f, wf(scene, 2, 'three such groups') + g * 4);
            return (
              <div key={g} style={{ opacity: p }}>
                <div style={{ position: 'absolute', left: x1, top: 424, width: x2 - x1, height: 24, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderTop: 'none' }} />
                <TxtAt x={(x1 + x2) / 2} y={460}>1000</TxtAt>
              </div>
            );
          })}
          <TexAt x={960} y={555} size={72} tex={`${P(10)}=1000^{3}\\times 10`} start={wf(scene, 2, 'one more ten')} />
          <TexAt x={960} y={690} size={72} tex={`(-1)(-1)(-1)\\times 10=-10`} start={wf(scene, 3, 'negative ten')} />
        </div>
      )}
      <GroupRow y={140} e={10} k={3} t={g4} odd={g4} res={g4} />
      <GroupRow y={255} e={100} k={33} t={wf(scene, 4, 'thirty-three')} odd={wf(scene, 4, 'odd again')} res={wf(scene, 4, 'negative ten')} />
      <GroupRow y={370} e={1000} k={333} t={wf(scene, 5, 'three hundred')} odd={wf(scene, 5, 'odd')} res={wf(scene, 5, 'negative ten')} />
      <TexAt x={960} y={500} size={68} tex={`(-10)+(-10)+(-10)=-30`} start={wf(scene, 6, 'negative thirty')} />
      <Build x={960} y={605} size={76} parts={[[`-30+35`, wf(scene, 6, 'add thirty-five')], [`=${tS(5)}`, wf(scene, 6, 'five again')]]} />
      <PillAt x={960} y={730} bg={AMB} size={48} start={wf(scene, 7, 'huge power')}>
        use it for: a huge power of 10, divided by 7
      </PillAt>
    </>
  );
};

const Card: React.FC<{ letter: string; val: string; from: number; to: number; cross: number }> = ({ letter, val, from, to, cross }) => {
  const f = useCurrentFrame();
  const p = win(f, from, to);
  if (p <= 0.001) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: 240, top: 150, width: 1440, height: 640, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: p }}>
        <div style={{ position: 'absolute', left: 34, top: 26, display: 'flex', alignItems: 'center', gap: 24, fontSize: 84, fontWeight: 900 }}>
          <span style={{ background: RED, color: '#fff', borderRadius: 18, padding: '0 28px', fontSize: 72 }}>{letter}</span>
          {val}
        </div>
      </div>
      <Cross x={1550} y={180} start={cross} end={to} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => scene.lines[i].from;
  const A = L(1);
  const B = L(3);
  const E = L(4);
  const H = L(6);
  const grey = wf(scene, 0, 'dropped');
  const h = win(f, H);
  return (
    <>
      <Card letter="C" val="4" from={wf(scene, 0, 'choice')} to={A} cross={grey} />
      {f < A && (
        <>
          <TexAt x={495} y={340} size={110} tex={P(10)} start={wf(scene, 0, 'choice')} />
          <div style={{ position: 'absolute', inset: 0, opacity: 1 - 0.75 * ease(f, grey, 10) }}>
            <TexAt x={1330} y={340} size={110} tex={`+\\ ${P(1000)}`} start={wf(scene, 0, 'choice')} />
            <TexAt x={855} y={340} size={110} tex={`+\\ ${P(100)}`} start={wf(scene, 0, 'choice')} />
          </div>
          <TexAt x={960} y={560} size={76} tex={`${P(10)}\\ \\text{alone leaves}\\ 4`} start={wf(scene, 0, 'remainder')} />
        </>
      )}
      <Card letter="A" val="1" from={A} to={B} cross={wf(scene, 2, 'multiply')} />
      <Build x={960} y={345} size={72} parts={[[`${tV(10)}+${tV(100)}+${tV(1000)}`, wf(scene, 1, 'added')], [`=${tV(1110)}`, wf(scene, 1, 'one thousand')], [`=6\\times 185`, wf(scene, 1, 'multiple of six')]]} end={L(2)} />
      <TexAt x={960} y={520} size={80} tex={`${P(1110)}\\ \\text{leaves}\\ 1\\text{, like}\\ ${P(6)}`} start={wf(scene, 1, 'multiple of six')} end={L(2)} />
      <TxtAt x={960} y={320} color={SUC} start={wf(scene, 2, 'multiply')} end={B}>multiplying powers: add exponents</TxtAt>
      <TexAt x={960} y={400} size={72} tex={`10^{a}\\times 10^{b}=10^{a+b}`} start={wf(scene, 2, 'multiply')} end={B} />
      <TxtAt x={960} y={555} start={wf(scene, 2, 'adding')} end={B}>adding powers: the exponents stay apart</TxtAt>
      <TexAt x={960} y={650} size={72} tex={`10^{a}+10^{b}`} start={wf(scene, 2, 'adding')} end={B} />
      <Card letter="B" val="3" from={B} to={E} cross={wf(scene, 3, 'one plus one')} />
      <TxtAt x={960} y={325} start={wf(scene, 3, 'all three')} end={E}>if all three exponents ÷ 6 left 0 . . .</TxtAt>
      <TexAt x={960} y={435} size={72} tex={`\\text{like}\\ ${P(6)}\\text{, each leaves}\\ 1`} start={wf(scene, 3, 'multiples of six')} end={E} />
      <TexAt x={960} y={590} size={100} tex={`1+1+1=3`} start={wf(scene, 3, 'one plus one')} end={E} />
      <Card letter="E" val="6" from={E} to={H} cross={wf(scene, 5, 'all three')} />
      <TxtAt x={960} y={325} start={wf(scene, 4, 'first power')} end={H}>if only the first left 4, and the others left 1 . . .</TxtAt>
      <TexAt x={960} y={435} size={100} tex={`4+1+1=6`} start={wf(scene, 5, 'four plus one')} end={H} />
      {[10, 100, 1000].map((e, i) => (
        <PillAt key={e} x={500 + i * 450} y={620} bg={VIO} size={52} start={wf(scene, 5, 'all three') + i * 6} end={H}>
          {e} ÷ 6 → 4
        </PillAt>
      ))}
      {h > 0 && (
        <div style={{ position: 'absolute', left: 260, top: 250, width: 1400, boxSizing: 'border-box', padding: '50px 60px', background: '#fff', borderRadius: 32, border: `6px solid ${GRN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.10)', opacity: h, fontSize: 68, fontWeight: 900, lineHeight: 1.7 }}>
          <div style={{ opacity: ease(f, wf(scene, 6, 'shrink'), 10) }}><span style={{ color: VIO }}>1)</span> shrink every exponent on its own</div>
          <div style={{ opacity: ease(f, wf(scene, 6, 'check'), 10) }}><span style={{ color: GRN }}>2)</span> check each one</div>
        </div>
      )}
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard exps={[20, 200, 2000]} start={wf(scene, 0, 'now add')} />
    <Div7 y={460} start={wf(scene, 1, 'seven')} />
  </>
);

const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard exps={[20, 200, 2000]} start={-30} x={90} w={1270} size={48} />
    <Div7 x={725} y={480} />
    <Countdown scene={scene} seconds={5} x={1620} y={520} tick={TICK} />
  </>
);

const VariantAnswer: SceneComponent = ({ scene }) => {
  const ans = wf(scene, 4, 'six');
  return (
    <>
      <Table y={150} lit={1} litT={wf(scene, 2, 'second power')} />
      <Build x={420} y={460} size={64} parts={[[`20`, wf(scene, 0, 'twenty')], [`=18`, wf(scene, 0, 'eighteen')], [`+${tV(2)}`, wf(scene, 0, 'plus two')]]} />
      <Build x={930} y={460} size={64} parts={[[`200`, wf(scene, 1, 'two hundred')], [`=198`, wf(scene, 1, 'ninety eight')], [`+${tV(2)}`, wf(scene, 1, 'plus two')]]} />
      <TexAt x={1510} y={460} size={64} tex={`2000=1998+${tV(2)}`} start={wf(scene, 1, 'two thousand')} />
      <TxtAt x={960} y={575} color={VIO} start={wf(scene, 2, 'all three')}>
        all three leave what <Tex tex={P(2)} size={68} /> leaves: <span style={{ color: GRN }}>2</span>
      </TxtAt>
      <TexAt x={860} y={690} size={96} tex={`2+2+2`} start={wf(scene, 3, 'two plus two')} />
      <TexAt x={1212} y={690} size={96} tex={`=${tS(6)}`} start={ans} />
      <Answer x={1600} y={730} value="6" start={ans} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = scene.lines[1].from;
  return (
    <>
      <Table y={160} />
      <PillAt x={960} y={450} bg={AMB} start={wf(scene, 0, 'cycle length')}>
        find the cycle length first: here it is 6
      </PillAt>
      <div style={{ position: 'absolute', left: 260, top: 590, width: 1400, textAlign: 'center', background: '#fff', borderRadius: 32, border: `6px solid ${VIO}`, boxSizing: 'border-box', padding: '34px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', opacity: win(f, t1) }}>
        <span style={{ opacity: ease(f, wf(scene, 1, 'shrink'), 8) }}>shrink</span>
        <span style={{ opacity: ease(f, wf(scene, 1, 'add'), 8) }}> → add</span>
        <span style={{ opacity: ease(f, wf(scene, 1, 'take out'), 8) }}> → take out sevens</span>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  cycle7: Cycle7,
  cycle6: Cycle6,
  add: Add,
  thousands: Thousands,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

/** Thumb: the three powers and ÷ 7. Never the answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ fontSize: 80, whiteSpace: 'nowrap' }}>1000 zeros?</span>, <span key="b" style={{ color: C.red }}>Relax!</span>]}>
    <div style={{ width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <Tex tex={P(10)} size={110} />
      <Tex tex={`+\\,${P(100)}`} size={110} />
      <Tex tex={`+\\,${P(1000)}`} size={110} />
      <div style={{ fontSize: 100, fontWeight: 900, color: GRN }}>÷ 7</div>
    </div>
  </ThumbFrame>
);
