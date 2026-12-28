import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { BLU, Bag, Cards, GRE, Heap, OpenBag, RED, type CardState } from './figs';
import { Badge, Card, Chime, ChoiceChip, ChoiceRow, ERR, Eq, EqSeq, MarkIcon, OK, SLUG, Say, TICK, Tag, VIO, lineEnd, seg, wf } from './parts';

export { SLUG };

const NOW = -20; // already on screen when the scene starts
const CH = [2, 3, 4, 5, 7];
const LIST = [112, 126, 140, 154, 168, 182, 196];
const GOOD = [112, 140, 154, 182, 196];
const K = [8, 9, 10, 11, 12, 13, 14];
const VK = [5, 6, 7, 8, 9, 10, 11, 12];

/** Children visible from frame a to frame b, faded at both ends. */
const Win: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = NOW, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  return o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

// ---------- the question (and its variant): card + heaps ----------
type Q = { red: number; blue: number; lo: number; hi: number; bags: number };
const Q1: Q = { red: 84, blue: 126, lo: 100, hi: 200, bags: 14 };
const Q2: Q = { red: 48, blue: 72, lo: 50, hi: 150, bags: 12 };

type Marks = { red?: number; blue?: number; green?: number; bags?: number; ask?: number };
const QCard: React.FC<{ q: Q; m?: Marks }> = ({ q, m = {} }) => {
  const f = useCurrentFrame();
  const hl = (on: number | undefined, text: string) => (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${(on === undefined ? 0 : ease(f, on, 18)) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{text}</span>
  );
  return (
    <Card x={80} y={122} w={1760} start={NOW} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.26, padding: '16px 32px' }}>
      Nina has {hl(m.red, `${q.red} red beads`)}, {hl(m.blue, `${q.blue} blue beads`)} and {hl(m.green, `between ${q.lo} and ${q.hi} green beads`)}. The {hl(m.bags, 'greatest number of identical bags')} she can make, using all the beads, is {hl(m.bags, `${q.bags}`)}. {hl(m.ask, 'How many numbers of green beads are possible?')}
    </Card>
  );
};
const Choices: React.FC<{ pulse?: (i: number) => number }> = ({ pulse }) => <ChoiceRow x={500} y={362} items={CH} size={52} start={() => NOW} pulse={pulse} />;

/** Three labelled heaps, and the row of bags unless `noBags`. */
const Fig: React.FC<{ q: Q; m?: Marks; noBags?: boolean }> = ({ q, m = {}, noBags }) => {
  const f = useCurrentFrame();
  const { red = NOW, blue = NOW, green = NOW, bags = NOW } = m;
  const cols = q.bags / 2;
  return (
    <>
      <Stage>
        <Heap cx={230} base={705} c={RED} s={0.78} />
        <Heap cx={560} base={705} c={BLU} s={0.78} seed={7} />
        <Heap cx={945} base={705} c={GRE} s={0.78} seed={12} q />
        {!noBags && range(q.bags).map((i) => (
          <Bag key={i} x={1230 + (i % cols) * (630 / cols)} y={485 + Math.floor(i / cols) * 112} w={80} h={100} o={ease(f, bags + i * 2, 10)} />
        ))}
      </Stage>
      <Tag x={230} y={735} center start={red} color={RED} size={48}>{q.red} red</Tag>
      <Tag x={560} y={735} center start={blue} color={BLU} size={48}>{q.blue} blue</Tag>
      <Tag x={945} y={735} center start={green} color={GRE} size={48}>{q.lo} to {q.hi} green</Tag>
      {!noBags && <Tag x={1540} y={735} center start={bags + 26} color={C.amber} size={48}>most bags: {q.bags}</Tag>}
    </>
  );
};
/** The countdown ring at three quarters size, over the bags' place. */
const Ring: SceneComponent = ({ scene }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.76)', transformOrigin: '1540px 440px' }}>
    <Countdown scene={scene} seconds={5} x={1540} y={705} tick={TICK} />
  </div>
);

const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      <Heap cx={380} base={520} c={RED} s={1.4} o={ease(f, wf(s, 0, 'red') - 8, 10)} />
      <Heap cx={960} base={520} c={BLU} s={1.4} seed={7} o={ease(f, wf(s, 0, 'blue') - 4, 12)} />
      <Heap cx={1540} base={520} c={GRE} s={1.4} seed={12} q o={ease(f, wf(s, 0, 'mystery') - 4, 12)} />
      {range(14).map((i) => <Bag key={i} x={130 + i * 119} y={640} w={108} h={140} o={ease(f, wf(s, 0, 'pile') + i * 2, 10)} />)}
    </Stage>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const m = { red: wf(s, 1, 'eighty-four'), blue: wf(s, 1, 'one hundred twenty-six'), green: wf(s, 2, 'one hundred'), bags: wf(s, 3, 'greatest'), ask: wf(s, 4, 'how many') };
  const said = ['two', 'three', 'four', 'five', 'seven'].map((w) => wf(s, 4, w));
  return (
    <>
      <QCard q={Q1} m={m} />
      <Choices pulse={(i) => said[i]} />
      <Fig q={Q1} m={{ ...m, bags: wf(s, 3, 'bags') }} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const qa = ease(f, wf(s, 0, 'same'), 10);
  const cols = [RED, BLU, GRE];
  return (
    <>
      <QCard q={Q1} />
      <Choices />
      <Stage>
        {[120, 420].map((x) => (
          <g key={x}>
            <rect x={x} y={490} width={260} height={330} rx={40} fill="#fbf3e4" stroke="#c9a26b" strokeWidth={7} />
            {cols.map((c, i) => (
              <g key={c} transform={`translate(${x + 85} ${550 + i * 104})`}>
                <circle r={32} fill={c} stroke="#fff" strokeWidth={5} />
                <circle r={8} fill="#fff" opacity={0.75} />
                <text x={88} y={24} textAnchor="middle" fontSize={68} fontWeight={900} fill={c} opacity={qa}>?</text>
              </g>
            ))}
          </g>
        ))}
      </Stage>
      <Say x={750} y={510} start={wf(s, 0, 'same')} size={50}>same red, same blue, same green in each bag</Say>
      <Say x={750} y={610} start={wf(s, 1, 'nothing')} size={50}>nothing left over</Say>
      <Tag x={750} y={715} start={wf(s, 2, 'fourteen')} color={C.amber} size={54}>14 = the MOST bags</Tag>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard q={Q1} />
    <Choices />
    <Fig q={Q1} noBags />
    <Ring scene={scene} />
  </>
);

// ---------- solution 1 ----------
const SolList: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const cut = s.lines[2].from - 6;
  const seven = wf(s, 1, 'fourteen');
  const rows = [
    { c: RED, y: 300, t: wf(s, 0, 'red'), label: '84 red' },
    { c: BLU, y: 530, t: wf(s, 0, 'blue'), label: '126 blue' },
    { c: GRE, y: 760, t: wf(s, 0, 'green'), label: '? green' },
  ];
  return (
    <>
      <Win b={cut}>
        <Stage>
          <Bag x={170} y={330} w={260} h={300} hot={ease(f, seven, 10)} />
          {rows.map((r, i) => {
            const p = ease(f, r.t - 6, 14);
            const [x1, y1, x2, y2] = [460, 490, 770, r.y - 65];
            const a = Math.atan2(y2 - y1, x2 - x1);
            const X = x1 + (x2 - x1) * p;
            const Y = y1 + (y2 - y1) * p;
            return (
              <g key={r.label}>
                <Heap cx={950} base={r.y} c={r.c} s={0.72} seed={[3, 7, 12][i]} q={i === 2} />
                {p > 0.02 && (
                  <g stroke={VIO} strokeWidth={9} strokeLinecap="round" fill="none">
                    <path d={`M ${x1} ${y1} L ${X} ${Y}`} />
                    <path d={`M ${X - 26 * Math.cos(a - 0.5)} ${Y - 26 * Math.sin(a - 0.5)} L ${X} ${Y} L ${X - 26 * Math.cos(a + 0.5)} ${Y - 26 * Math.sin(a + 0.5)}`} />
                  </g>
                )}
              </g>
            );
          })}
        </Stage>
        {rows.map((r) => <Tag key={r.label} x={1140} y={r.y - 105} start={r.t} color={r.c} size={50}>{r.label}</Tag>)}
        <Say x={300} y={660} center start={wf(s, 0, 'number')} end={seven - 6} size={50}>how many bags?</Say>
        <Tag x={300} y={660} center start={seven} color={C.amber} size={54}>14 bags</Tag>
        <Say x={1420} y={650} start={wf(s, 1, 'multiple')} size={52}>a multiple</Say>
        <Say x={1420} y={712} start={wf(s, 1, 'multiple')} size={52}>of 14</Say>
      </Win>
      <Tag x={190} y={135} start={cut + 8} color={GRE} size={50}>green = a multiple of 14</Tag>
      <EqSeq x={190} y={260} size={68} segs={[{ tex: '14 \\times 7', a: wf(s, 2, 'fourteen') }, { tex: '\\,=\\,98', a: wf(s, 2, 'ninety-eight') }]} />
      <MarkIcon ok={false} x={665} y={277} start={wf(s, 2, 'too small')} />
      <Say x={735} y={267} start={wf(s, 2, 'too small')} size={52} color={ERR}>too small</Say>
      <EqSeq x={190} y={380} size={68} segs={[{ tex: '14 \\times 8', a: wf(s, 2, 'fourteen', 'start at') }, { tex: '\\,=\\,112', a: wf(s, 2, 'one hundred twelve') }]} />
      <MarkIcon ok x={700} y={397} start={wf(s, 2, 'one hundred twelve') + 8} />
      <Cards items={LIST} x={190} y={550} w={200} pitch={222} size={72} h={130} state={(n) => ({ a: seg(s, 3, LIST.indexOf(n), 7) })} />
      <Eq x={1080} y={260} start={wf(s, 4, 'two hundred ten')} tex="196 + 14 = 210" size={68} />
      <MarkIcon ok={false} x={1080} y={377} start={wf(s, 4, 'too big')} />
      <Say x={1155} y={367} start={wf(s, 4, 'too big')} size={52} color={ERR}>too big</Say>
      <Tag x={956} y={735} center start={wf(s, 4, 'seven')} color={VIO} size={54}>7 numbers</Tag>
    </>
  );
};

const SolCross: SceneComponent = ({ scene: s }) => {
  const x5 = wf(s, 5, 'cross');
  const five = wf(s, 6, 'five');
  const row = (n: number): CardState => {
    if (n === 126) return { flash: [wf(s, 3, 'one hundred twenty-six'), x5], cross: x5 + 4 };
    if (n === 168) return { flash: [wf(s, 3, 'one hundred sixty-eight'), x5], cross: wf(s, 5, 'two') };
    return { ok: seg(s, 7, GOOD.indexOf(n), 5) };
  };
  const both = wf(s, 2, 'also');
  const chips: Record<number, CardState> = {
    21: { a: wf(s, 1, 'twenty-one'), flash: [wf(s, 2, 'twenty-one'), s.lines[3].from] },
    28: { a: wf(s, 1, 'twenty-eight'), dim: both },
    42: { a: wf(s, 1, 'forty-two'), flash: [wf(s, 2, 'forty-two'), s.lines[3].from] },
    84: { a: wf(s, 1, 'eighty-four', 'or'), dim: both },
  };
  return (
    <>
      <Cards items={LIST} x={190} y={130} w={200} pitch={222} size={72} h={124} state={row} />
      <Say x={190} y={286} start={wf(s, 0, 'which bigger')} size={54}>More than 14 bags: which can split red and blue?</Say>
      <Say x={190} y={396} start={wf(s, 1, 'eighty-four')} size={52} color={RED}>split 84 red:</Say>
      <Cards items={[21, 28, 42, 84]} x={560} y={378} w={150} h={104} pitch={180} size={64} state={(n) => chips[n]} />
      <Tag x={1300} y={391} start={both} color={BLU} size={50}>also split 126 blue</Tag>
      <EqSeq x={190} y={512} size={64} segs={[{ tex: '21 \\times 6', a: wf(s, 3, 'twenty-one') }, { tex: '\\,=\\,126', a: wf(s, 3, 'one hundred twenty-six') }]} />
      <EqSeq x={760} y={512} size={64} segs={[{ tex: '21 \\times 8', a: wf(s, 3, 'twenty-one', 'and') }, { tex: '\\,=\\,168', a: wf(s, 3, 'one hundred sixty-eight') }]} />
      <Tag x={1300} y={510} start={wf(s, 3, 'both')} color={C.amber} size={50}>both on our list</Tag>
      <Say x={190} y={620} start={wf(s, 4, 'multiple')} size={50} color={C.muted}>105, 147, 189: not listed</Say>
      <Eq x={860} y={616} start={wf(s, 4, 'two twenty-ones')} tex="42 = 2 \times 21" size={60} />
      <Tag x={1300} y={616} start={wf(s, 4, 'new')} color={C.muted} size={50}>nothing new</Tag>
      <EqSeq x={190} y={725} size={92} segs={[{ tex: '7', a: wf(s, 5, 'seven') }, { tex: '\\,-\\,2', a: wf(s, 5, 'minus') }, { tex: '\\,=', a: wf(s, 5, 'leaves') }, { tex: '\\,5', a: five, color: OK }]} />
      <Badge x={1100} y={778} w={640} h={124} size={74} start={wf(s, 6, 'choice d')} text="D: 5 numbers" />
      <Chime at={lineEnd(s, 6)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => s.lines[i].from;
  const cut = ease(f, wf(s, 3, 'cut'), 20) * (1 - ease(f, L(4) - 4, 14));
  const eight = wf(s, 2, 'eight', 'k goes from');
  const strip = (n: number): CardState => ({
    a: eight + (n - 8) * 3,
    ...(n === 9 ? { cross: wf(s, 5, 'nine') } : n === 12 ? { cross: wf(s, 5, 'twelve') } : { ok: wf(s, 5, 'five') + [8, 10, 11, 13, 14].indexOf(n) * 3 }),
  });
  return (
    <>
      <Stage>
        {range(14).map((i) => <Bag key={i} x={150 + i * 116} y={126} w={76} h={92} hot={i === 0 ? ease(f, wf(s, 0, 'fourteen bags'), 10) : 0} />)}
        <OpenBag x={150} y={272} parts={3} red={2} blue={3} green="k" cut={cut} on={[ease(f, wf(s, 0, 'six'), 10), ease(f, wf(s, 0, 'nine'), 10), ease(f, wf(s, 1, 'k'), 10)]} />
      </Stage>
      <Win b={L(3) - 6}>
        <EqSeq x={880} y={262} size={62} segs={[{ tex: '84', a: wf(s, 0, 'eighty-four') }, { tex: '\\div 14', a: wf(s, 0, 'fourteen bags') }, { tex: '\\,=\\,6\\ \\text{red}', a: wf(s, 0, 'six'), color: RED }]} />
        <EqSeq x={880} y={347} size={62} segs={[{ tex: '126', a: wf(s, 0, 'one hundred twenty-six') }, { tex: '\\div 14', a: wf(s, 0, 'blue') }, { tex: '\\,=\\,9\\ \\text{blue}', a: wf(s, 0, 'nine'), color: BLU }]} />
        <EqSeq x={880} y={442} size={62} segs={[{ tex: '\\text{green}', a: wf(s, 1, 'the green') }, { tex: '\\,=\\,14', a: wf(s, 1, 'fourteen') }, { tex: '\\times k', a: wf(s, 1, 'k', 'times'), color: VIO }]} />
        <Eq x={880} y={532} start={wf(s, 2, 'fourteen times eight')} tex="112 = 14 \times 8" size={56} />
        <Eq x={1390} y={532} start={wf(s, 2, 'fourteen times fourteen')} tex="196 = 14 \times 14" size={56} />
      </Win>
      <Win a={L(3)} b={L(6) - 6}>
        <Tag x={920} y={262} start={wf(s, 3, 'share')} color={C.amber} size={52}>6 and 9 share a 3</Tag>
        <Win b={L(4) - 4}>
          <Say x={920} y={365} start={wf(s, 3, 'if k')} size={52}>and if <i>k</i> has a 3 too…</Say>
          <Eq x={920} y={460} start={wf(s, 3, 'forty-two')} tex="14 \times 3 = 42\ \text{bags!}" size={66} color={ERR} />
        </Win>
        <Say x={920} y={365} start={wf(s, 4, 'nothing else')} size={52}>nothing else bigger than 1</Say>
        <Tag x={920} y={462} start={wf(s, 4, 'k')} color={VIO} size={52}><i>k</i> can't be a multiple of 3</Tag>
      </Win>
      <Say x={150} y={655} start={eight - 8} size={64} color={VIO}><i>k</i> :</Say>
      <Cards items={K} x={260} y={640} w={130} h={110} pitch={152} state={strip} />
      <Tag x={1360} y={654} start={wf(s, 2, 'seven values')} end={wf(s, 5, 'cross') - 4} color={VIO} size={54}>7 values</Tag>
      <Tag x={1360} y={654} start={wf(s, 5, 'five')} color={OK} size={54}>5 values ✓</Tag>
      <Win a={wf(s, 6, 'when the limit') - 4}>
        <Say x={920} y={330} start={NOW} size={52}>Best when the limit is big</Say>
        <Say x={920} y={410} start={wf(s, 6, 'list')} size={52}>and the list gets long</Say>
      </Win>
    </>
  );
};

// ---------- traps ----------
/** One trap: the choice, struck out at `x`, with the idea behind it. */
const Trap: React.FC<{ a: number; b: number; x: number; letter: string; value: string; idea: React.ReactNode; children: React.ReactNode }> = ({ a, b, x, letter, value, idea, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, x, 12);
  return (
    <Win a={a} b={b}>
      <ChoiceChip x={190} y={135} letter={letter} value={value} start={NOW} size={72} />
      <div style={{ position: 'absolute', left: 175, top: 186, width: 210 * p, height: 10, borderRadius: 5, background: C.ink }} />
      <Say x={440} y={152} start={a + 20} size={54}>{idea}</Say>
      {children}
    </Win>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => s.lines[i].from - 4;
  const kept = [9, 11, 13];
  const fit = wf(s, 3, 'one hundred ninety-six');
  return (
    <>
      <Trap a={NOW} b={L(1)} x={wf(s, 0, 'not')} letter="A" value="2" idea="counted the crossed-out numbers">
        <Cards items={LIST} x={190} y={360} w={200} pitch={222} size={72} h={130} state={(n) => (GOOD.includes(n) ? { ok: wf(s, 0, 'kept') } : { cross: NOW, flash: [wf(s, 0, 'counted')] })} />
        <Tag x={956} y={570} center start={wf(s, 0, 'crossed')} color={ERR} size={54}>2 crossed out</Tag>
      </Trap>
      <Trap a={L(1)} b={L(3)} x={wf(s, 2, 'bad')} letter="B" value="3" idea={<><i>k</i> shares no factor with 14, the number of bags</>}>
        <Say x={190} y={308} start={wf(s, 1, 'k')} size={64} color={VIO}><i>k</i> :</Say>
        <Win a={wf(s, 1, 'k')}>
          <Cards items={K} x={300} y={292} w={130} h={110} pitch={152} state={(n) => (kept.includes(n) ? { flash: [[wf(s, 2, 'nine'), wf(s, 2, 'eleven'), wf(s, 2, 'thirteen')][kept.indexOf(n)]] } : { dim: wf(s, 2, 'only') })} />
        </Win>
        <Win a={wf(s, 2, 'nine', 'but')}>
          <Stage>
            <OpenBag x={240} y={500} parts={3} red={2} blue={3} green={3} cut={ease(f, wf(s, 2, 'split'), 18)} />
          </Stage>
          <EqSeq x={980} y={525} size={66} segs={[{ tex: '6', a: wf(s, 2, 'six'), color: RED }, { tex: ',\\ 9', a: wf(s, 2, 'nine', 'six'), color: BLU }, { tex: ',\\ 9', a: wf(s, 2, 'nine all'), color: GRE }]} />
          <Tag x={980} y={635} start={wf(s, 2, 'split')} color={ERR} size={54}>all split by 3</Tag>
        </Win>
      </Trap>
      <Trap a={L(3)} b={L(4)} x={wf(s, 3, 'but')} letter="C" value="4" idea="stopped the list at 182">
        <Cards items={LIST} x={190} y={360} w={200} pitch={222} size={72} h={130} state={(n) => (n === 196 ? { a: fit, ok: fit } : GOOD.includes(n) ? { ok: NOW } : { cross: NOW })} />
        <Stage>
          <path d="M 1510 330 V 520" stroke={ERR} strokeWidth={9} strokeDasharray="20 14" opacity={ease(f, wf(s, 3, 'stopped'), 10) * (1 - ease(f, fit - 6, 10))} />
        </Stage>
        <Tag x={1622} y={570} center start={wf(s, 3, 'fits')} color={OK} size={54}>fits too!</Tag>
      </Trap>
      <Trap a={L(4)} b={L(5)} x={wf(s, 4, 'but')} letter="E" value="7" idea="kept every multiple of 14">
        <Cards items={LIST} x={190} y={360} w={200} pitch={222} size={72} h={130} state={(n) => (GOOD.includes(n) ? {} : { flash: [wf(s, 4, 'two')] })} />
        {[1, 4].map((i) => <Tag key={i} x={290 + i * 222} y={520} center start={wf(s, 4, 'forty-two')} color={ERR} size={50}>42 bags</Tag>)}
      </Trap>
      <Win a={L(5)}>
        <Tag x={960} y={140} center start={NOW} color={OK} size={54}>A great habit</Tag>
        <Card x={190} y={250} w={1540} start={wf(s, 6, 'compare')} color={OK} style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.3, textAlign: 'center' }}>
          Compare the beads <span style={{ color: OK }}>INSIDE</span> one bag with each other, not with the number of bags.
        </Card>
        <Stage>
          <OpenBag x={360} y={520} parts={3} red={2} blue={3} green="k" />
          <g opacity={ease(f, wf(s, 6, 'number'), 12)}>
            {range(14).map((i) => <Bag key={i} x={1140 + (i % 7) * 84} y={540 + Math.floor(i / 7) * 108} w={74} h={92} />)}
          </g>
        </Stage>
        <MarkIcon ok x={255} y={630} size={76} start={wf(s, 6, 'each other')} />
        <MarkIcon ok={false} x={1390} y={762} size={76} start={wf(s, 6, 'number') + 10} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene: s }) => {
  const m = { red: wf(s, 0, 'forty-eight'), blue: wf(s, 0, 'seventy-two'), green: wf(s, 0, 'fifty'), bags: wf(s, 1, 'greatest'), ask: wf(s, 1, 'how many') };
  return (
    <>
      <QCard q={Q2} m={m} />
      <Fig q={Q2} m={{ ...m, bags: wf(s, 1, 'bags') }} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard q={Q2} />
    <Fig q={Q2} noBags />
    <Ring scene={scene} />
  </>
);

const VAns: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const two = wf(s, 2, 'two');
  const strip = (n: number): CardState => ({
    a: wf(s, 1, 'five') + (n - 5) * 3,
    ...(n % 2 ? { ok: wf(s, 3, ({ 5: 'five', 7: 'seven', 9: 'nine', 11: 'eleven' } as Record<number, string>)[n]) } : { cross: wf(s, 2, 'even') + (n - 6) * 2 }),
  });
  return (
    <>
      <Stage>
        <OpenBag x={190} y={170} pw={270} parts={2} red={2} blue={3} green="k" cut={ease(f, two, 20)} on={[ease(f, wf(s, 0, 'four'), 10), ease(f, wf(s, 0, 'six'), 10), ease(f, wf(s, 0, 'k'), 10)]} />
      </Stage>
      <EqSeq x={880} y={135} size={60} segs={[{ tex: '48 \\div 12', a: wf(s, 0, 'twelve') }, { tex: '\\,=\\,4\\ \\text{red}', a: wf(s, 0, 'four'), color: RED }]} />
      <EqSeq x={880} y={217} size={60} segs={[{ tex: '72 \\div 12', a: wf(s, 0, 'and') - 6 }, { tex: '\\,=\\,6\\ \\text{blue}', a: wf(s, 0, 'six'), color: BLU }]} />
      <EqSeq x={880} y={315} size={60} segs={[{ tex: '12 \\times 4', a: wf(s, 1, 'twelve') }, { tex: '\\,=\\,48', a: wf(s, 1, 'forty-eight') }]} />
      <MarkIcon ok={false} x={1375} y={328} start={wf(s, 1, 'too small')} />
      <Say x={1445} y={320} start={wf(s, 1, 'too small')} size={50} color={ERR}>too small</Say>
      <EqSeq x={880} y={397} size={60} segs={[{ tex: '12 \\times 13', a: wf(s, 1, 'twelve times thirteen') }, { tex: '\\,=\\,156', a: wf(s, 1, 'one hundred fifty-six') }]} />
      <MarkIcon ok={false} x={1375} y={410} start={wf(s, 1, 'too big')} />
      <Say x={1445} y={402} start={wf(s, 1, 'too big')} size={50} color={ERR}>too big</Say>
      <Say x={190} y={535} start={wf(s, 1, 'so k')} size={64} color={VIO}><i>k</i> :</Say>
      <Cards items={VK} x={300} y={520} w={130} h={110} pitch={152} state={strip} />
      <Tag x={190} y={644} start={two} color={C.amber} size={48}>4 and 6 share a 2</Tag>
      <Tag x={190} y={746} start={wf(s, 2, "can't")} color={VIO} size={48}><i>k</i> can't be even</Tag>
      <Badge x={1290} y={755} w={760} h={140} size={86} start={wf(s, 4, 'four')} text="4 numbers" />
      <Chime at={lineEnd(s, 4)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={190} y={150} w={1540} start={wf(s, 0, 'the green')} color={GRE} style={{ fontSize: 66, fontWeight: 900, textAlign: 'center', whiteSpace: 'nowrap' }}>
        <span style={{ color: GRE }}>green</span>
        <span style={{ opacity: ease(f, wf(s, 0, 'number'), 10) }}> = number of bags</span>
        <span style={{ opacity: ease(f, wf(s, 0, 'times'), 10) }}> × green in each bag</span>
      </Card>
      <Stage>
        <g opacity={ease(f, wf(s, 0, 'each bag'), 12)}><OpenBag x={190} y={400} parts={3} red={2} blue={3} green="k" /></g>
      </Stage>
      <Tag x={880} y={400} start={wf(s, 1, 'greatest')} color={C.amber} size={54}>most bags</Tag>
      <Say x={880} y={510} start={wf(s, 1, 'when')} size={54}>when the colors in one bag</Say>
      <Say x={880} y={585} start={wf(s, 1, 'share')} size={54}>share no factor bigger than 1</Say>
      <SignOff start={s.lines[2].from} text="Peek inside one bag first!" />
    </>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-list': SolList,
  'sol1-cross': SolCross,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: two counted heaps and the mystery one ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="b" style={{ color: GRE }}>Green?</span>]}>
    <AbsoluteFill style={{ position: 'relative' }}>
      <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
        {([[165, RED, 3, 84], [500, BLU, 7, 126]] as const).map(([x, c, seed, n]) => (
          <g key={n}>
            <Heap cx={x} base={220} c={c} seed={seed} s={0.8} />
            <text x={x} y={294} textAnchor="middle" fontSize={84} fontWeight={900} fill={c}>{n}</text>
          </g>
        ))}
        <Heap cx={330} base={625} c={GRE} seed={12} s={1.4} q />
      </svg>
    </AbsoluteFill>
  </ThumbFrame>
);
