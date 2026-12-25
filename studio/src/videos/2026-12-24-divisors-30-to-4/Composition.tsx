import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, GRN, MarkIcon, OK, PRIME, SLUG, Say, TICK, Tag, Tile, VIO, Vis, CHIME, range } from './parts';
import WORDS from './words.json';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [3, 6, 8, 9, 12];
const col = (p: number) => PRIME[p];
const tc = (p: number, s: string) => `{\\color{${col(p)}}${s}}`;
const gr = (s: string) => `{\\color{#21c45d}${s}}`;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of the nth spoken `phrase` in line i. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Start of line i. */
const L = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last spoken word of line i. */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(L(s, i) + s.lines[i].frames - 4, L(s, i) + ws[ws.length - 1][1] + 14);
};

// ---------- small pieces ----------
const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fs?: number; fill?: string; children?: React.ReactNode }> = ({ x, y, w, h, start, end, color = VIO, fs = 60, fill = C.card, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, border: `5px solid ${color}`, background: fill, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      {children}
    </div>
  );
};

/** A red strike across a box. */
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.005) return null;
  return <div style={{ position: 'absolute', left: x, top: y - 5, width: w * ease(f, start, 14), height: 10, borderRadius: 5, background: ERR, opacity: o }} />;
};

/** One order of the slot values: a row of three numbers, coloured by prime. */
const Row: React.FC<{ x: number; y: number; v: number[]; ps: number[]; start: number; end?: number; glow?: number }> = ({ x, y, v, ps, start, end, glow }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const g = glow === undefined ? 0 : ease(f, glow, 10);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 600, height: 64, boxSizing: 'border-box', borderRadius: 18, background: C.card, border: g > 0.5 ? `6px solid ${OK}` : `3px solid ${C.line}`, display: 'flex', alignItems: 'center', opacity: o, transform: `translateX(${(1 - o) * -24}px)` }}>
      {v.map((n, c) => (
        <div key={c} style={{ width: 200, textAlign: 'center', fontSize: 50, fontWeight: 900, color: col(ps[c]) }}>{n}</div>
      ))}
    </div>
  );
};

/** Column headers over the rows: the three primes. */
const Heads: React.FC<{ x: number; y: number; ps: number[]; start: number; end?: number }> = ({ x, y, ps, start, end }) => (
  <>
    {ps.map((p, c) => <Say key={p} x={x + 100 + c * 200} y={y} center start={start} end={end} size={50} color={col(p)}>{`${p}s slot`}</Say>)}
  </>
);

const QCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; marks?: [number, number] }> = ({ x, y, w, size, start, marks }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.35, padding: '24px 36px' }}>
    {marks ? (
      <>
        How many positive <Mark on={marks[0]}>divisors of <Tex tex={'30^4'} size={size} /></Mark> have <Mark on={marks[1]}>exactly 20 positive divisors</Mark>?
      </>
    ) : (
      <>
        How many positive divisors of <Tex tex={'30^4'} size={size} /> have exactly 20 positive divisors?
      </>
    )}
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Bg>
    <Say x={960} y={130} center start={-12} size={260} weight={900}>240</Say>
    <Tag x={960} y={480} center start={wf(scene, 0, 'twenty')} size={76}>20 divisors</Tag>
    {range(3).map((k) => (
      <Box key={k} x={520 + k * 320} y={650} w={240} h={160} start={wf(scene, 0, 'what') + k * 8} fs={110} color={C.line}>?</Box>
    ))}
  </Bg>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['three', 'six', 'eight', 'nine', 'twelve'].map((w) => wf(scene, 3, w));
  return (
    <Bg>
      <Tag x={120} y={135} start={wf(scene, 1, 'amc')} size={48}>AMC 8-style</Tag>
      <QCard x={120} y={230} w={1680} size={62} start={0} marks={[wf(scene, 2, 'divisors'), wf(scene, 2, 'exactly')]} />
      <ChoiceRow x={504} y={600} items={CH} size={68} gap={34} start={() => 4} pulse={(i) => pulses[i]} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={130} w={1680} size={50} start={-10} />
    <ChoiceRow x={504} y={340} items={CH} size={68} gap={34} start={() => -10} />
    <Eq x={960} y={500} center start={wf(scene, 0, 'four')} tex={'30^4 = 30 \\times 30 \\times 30 \\times 30'} size={84} />
    <Card x={210} y={680} w={1500} start={wf(scene, 1, 'count')} color={VIO} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', padding: '22px 24px' }}>
      count the divisors of <Tex tex={'30^4'} size={56} /> that have exactly <span style={{ color: VIO }}>20</span> divisors
    </Card>
  </Bg>
);

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={100} y={170} w={1140} size={60} start={0} />
    <ChoiceRow x={100} y={580} items={CH} size={68} gap={22} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </Bg>
);

// ---------- sol1-recipe ----------
const Sol1Recipe: SceneComponent = ({ scene }) => {
  const DIV = [1, 2, 3, 4, 6, 12];
  const words = ['one', 'two', 'three', 'four', 'six', 'twelve'];
  const after = wf(scene, 1, 'are');
  return (
    <Bg>
      <Say x={160} y={130} start={wf(scene, 0, 'twelve')} size={150} weight={900}>12</Say>
      <Tag x={440} y={180} start={wf(scene, 0, 'decides')} end={wf(scene, 1, 'exactly')} size={54}>how many divisors?</Tag>
      {DIV.map((d, k) => {
        const t = wf(scene, 1, words[k]);
        return <Box key={d} x={160 + k * 122} y={320} w={104} h={100} start={Math.max(t, after)} color={VIO} fill={VIO} fs={56}><span style={{ color: '#fff' }}>{d}</span></Box>;
      })}
      <Tag x={920} y={330} start={wf(scene, 1, 'exactly')} color={OK} size={56}>6 divisors</Tag>
      <Eq x={160} y={452} start={wf(scene, 2, 'twelve')} tex={'12 ='} size={84} />
      {[2, 2, 3].map((p, k) => <Tile key={k} x={420 + k * 110} y={450} p={p} start={[wf(scene, 2, 'two'), wf(scene, 2, 'two', 1), wf(scene, 2, 'three')][k]} size={100} />)}
      <Say x={420} y={572} start={wf(scene, 3, 'zero')} size={60} color={col(2)}>0, 1 or 2</Say>
      <Tag x={420} y={656} start={wf(scene, 3, 'options')} color={col(2)} size={48}>3 options</Tag>
      <Say x={800} y={572} start={wf(scene, 3, 'in')} size={60} color={col(3)}>in or out</Say>
      <Tag x={800} y={656} start={wf(scene, 3, 'options', 1)} color={col(3)} size={48}>2 options</Tag>
      <Eq x={160} y={750} start={wf(scene, 4, 'three')} tex={`${tc(2, '3')} \\times ${tc(3, '2')} = ${gr('6')}`} size={80} />
      <Card x={1280} y={150} w={580} start={wf(scene, 4, 'recipe')} color={VIO} style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.3, padding: '24px 34px' }}>
        <b style={{ color: VIO }}>Recipe:</b> add 1 to how many times each prime appears, then multiply.
      </Card>
    </Bg>
  );
};

// ---------- sol1-slots ----------
const PR = [2, 3, 5];
const CX = [380, 960, 1540];
const Sol1Slots: SceneComponent = ({ scene }) => (
  <Bg>
    <Eq x={520} y={135} start={wf(scene, 0, 'thirty', 1)} tex={'30 ='} size={96} />
    {PR.map((p, k) => (
      <Tile key={p} x={800 + k * 200} y={130} p={p} start={wf(scene, 0, ['two', 'three', 'five'][k])} size={120} />
    ))}
    {[0, 1].map((k) => <Say key={k} x={960 + k * 200} y={146} center start={wf(scene, 0, ['three', 'five'][k])} size={64} color={C.muted}>×</Say>)}
    {PR.map((p, c) => range(4).map((k) => (
      <Tile key={`${p}-${k}`} x={CX[c] - 213 + k * 110} y={330} p={p} start={wf(scene, 0, 'four') + k * 4 + c * 6} size={96} />
    )))}
    {PR.map((p, c) => (
      <Box key={p} x={CX[c] - 230} y={490} w={460} h={140} start={wf(scene, 1, 'slot') + c * 5} color={col(p)} fs={54}>
        <span style={{ color: col(p) }}>slot: copies + 1</span>
      </Box>
    ))}
    {PR.map((p, c) => <Say key={p} x={CX[c]} y={650} center start={wf(scene, 2, 'one') + c * 5} size={60} color={col(p)}>1 to 5</Say>)}
    <Say x={960} y={655} center start={wf(scene, 1, 'how')} end={L(scene, 2)} size={56} color={C.muted}>copies used in the divisor, plus 1</Say>
    <Say x={960} y={655} center start={L(scene, 2) + 10} end={wf(scene, 2, 'one') - 8} size={56} color={C.muted}>a divisor uses 0 to 4 copies</Say>
    <Eq x={960} y={742} center start={wf(scene, 0, 'prime')} tex={`30^4 = ${tc(2, '2^4')} \\times ${tc(3, '3^4')} \\times ${tc(5, '5^4')}`} size={64} />
  </Bg>
);

// ---------- sol1-shapes ----------
const SlotLine: React.FC<{ start: number; end: number }> = ({ start, end }) => (
  <>
    {range(3).map((k) => <Box key={k} x={300 + k * 360} y={135} w={280} h={120} start={start + k * 4} fs={60}>slot</Box>)}
    {[0, 1].map((k) => <Say key={k} x={620 + k * 360} y={155} center start={start} size={64} color={C.muted}>×</Say>)}
    <Say x={1380} y={145} start={end} size={76}>= 20</Say>
  </>
);
const Sol1Shapes: SceneComponent = ({ scene }) => {
  const big = wf(scene, 1, 'too');
  const g1 = wf(scene, 2, 'five');
  const g2 = wf(scene, 2, 'or');
  return (
    <Bg>
      <SlotLine start={wf(scene, 0, 'three')} end={wf(scene, 0, 'twenty')} />
      <Box x={420} y={340} w={440} h={130} start={wf(scene, 1, 'twenty')} color={C.line} fs={72}>20</Box>
      <Box x={1060} y={340} w={440} h={130} start={wf(scene, 1, 'ten')} color={C.line} fs={72}>10 × 2</Box>
      <Strike x={440} y={405} w={400} start={big} />
      <Strike x={1080} y={405} w={400} start={big + 6} />
      <Say x={960} y={500} center start={wf(scene, 1, 'stop')} size={56} color={ERR}>slots stop at 5</Say>
      <Box x={200} y={620} w={700} h={170} start={g1} color={OK} fs={88}>
        5 × 4 × <span style={{ color: VIO, textDecoration: 'underline' }}>1</span>
      </Box>
      <Box x={1020} y={620} w={700} h={170} start={g2} color={OK} fs={88}>5 × 2 × 2</Box>
    </Bg>
  );
};

// ---------- sol1-count ----------
const R541 = [[5, 4, 1], [5, 1, 4], [4, 5, 1], [1, 5, 4], [4, 1, 5], [1, 4, 5]];
const R522 = [[5, 2, 2], [2, 5, 2], [2, 2, 5]];
const LX = 160;
const RX = 1160;
const Sol1Count: SceneComponent = ({ scene }) => {
  const reveal = wf(scene, 5, 'nine');
  return (
    <Bg>
      <Say x={LX + 300} y={130} center start={0} size={72}>5, 4, 1</Say>
      <Tag x={LX} y={420} start={wf(scene, 0, 'three')} end={L(scene, 1)} size={52} color={VIO}>the 5: 3 primes to pick</Tag>
      <Tag x={LX} y={540} start={wf(scene, 0, 'either')} end={L(scene, 1)} size={52} color={VIO}>then the 4: 2 primes left</Tag>
      <Heads x={LX} y={238} ps={PR} start={8} />
      {R541.map((v, k) => <Row key={k} x={LX} y={312 + k * 70} v={v} ps={PR} start={L(scene, 1) + k * 7} />)}
      <Eq x={LX + 300} y={748} center start={wf(scene, 1, 'three')} tex={'3 \\times 2 \\phantom{{}= 6}'} size={68} />
      <Eq x={LX + 300} y={748} center start={wf(scene, 1, 'six') - 4} tex={'\\phantom{3 \\times 2} = 6'} size={68} />
      <Say x={RX + 300} y={130} center start={L(scene, 2)} size={72}>5, 2, 2</Say>
      <Heads x={RX} y={238} ps={PR} start={L(scene, 2)} />
      {R522.map((v, k) => <Row key={k} x={RX} y={312 + k * 70} v={v} ps={PR} start={wf(scene, 2, 'pick') + k * 14} glow={k === 0 ? wf(scene, 3, 'one') : undefined} />)}
      <Say x={RX + 300} y={530} center start={wf(scene, 2, 'three', 0)} end={L(scene, 3)} size={60} color={VIO}>3 ways</Say>
      <Vis a={L(scene, 3)} b={L(scene, 4)}>
        {[2, 2, 2, 2, 3, 5].map((p, k) => <Tile key={k} x={RX + k * 101} y={535} p={p} start={k < 4 ? wf(scene, 3, 'four') : k === 4 ? wf(scene, 3, 'three') : wf(scene, 3, 'five')} size={90} />)}
        <Say x={RX + 300} y={632} center start={wf(scene, 3, 'two', 0)} size={76} color={OK}>= 240</Say>
        <Say x={RX + 300} y={746} center start={wf(scene, 3, 'four')} size={50} color={C.muted}>copies = slot − 1</Say>
      </Vis>
      <Eq x={RX + 210} y={600} center start={wf(scene, 4, 'six')} tex={'6 + 3'} size={96} />
      <Say x={RX + 30} y={742} start={reveal} size={64} color={OK}>Choice D</Say>
      <Confetti x={1720} y={730} start={lineEnd(scene, 5) - 6} seed={30} />
      <Answer x={1720} y={730} value="9" start={reveal} chime={CHIME} />
    </Bg>
  );
};

// ---------- sol2: place the five first (3 by 3 grid) ----------
const PAIRS2 = [[1, 4], [2, 2], [4, 1]];
const fill = (five: number, pair: number[]) => {
  const rest = [...pair];
  return [0, 1, 2].map((c) => (c === five ? 5 : (rest.shift() as number)));
};
const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number) => L(scene, i);
  return (
    <Bg>
      <Eq x={160} y={135} start={wf(scene, 0, 'twenty')} tex={'20 = 5 \\times 4'} size={84} />
      <Say x={160} y={300} start={wf(scene, 0, 'some')} end={s(1) - 10} size={64} color={VIO}>some slot is a multiple of 5</Say>
      {[1, 2, 3, 4, 5].map((v, k) => {
        return (
          <Box key={v} x={160 + k * 130} y={285} w={110} h={100} start={s(1) + k * 4} end={s(2)} color={C.line} fs={60}>{v}</Box>
        );
      })}
      <Box x={680} y={285} w={110} h={100} start={wf(scene, 1, 'exactly')} end={s(2)} color={OK} fill={OK} fs={60}><span style={{ color: '#fff' }}>5</span></Box>
      <Eq x={160} y={450} start={wf(scene, 1, 'other')} end={s(2)} tex={'\\text{other two slots: } \\square \\times \\square = 4'} size={72} />
      {PR.map((p, c) => (
        <Say key={p} x={530 + c * 400} y={255} center start={s(2) + c * 6} size={52} color={col(p)}>{`5 on the ${p}s`}</Say>
      ))}
      {PAIRS2.map((pair, r) => (
        <Say key={r} x={160} y={362 + r * 130} start={wf(scene, 3, ['one', 'two', 'four'][r], r === 0 ? 0 : 1)} size={56} color={C.muted}>{`${pair[0]}, ${pair[1]}`}</Say>
      ))}
      {PAIRS2.map((pair, r) => PR.map((_, c) => (
        <Box key={`${r}-${c}`} x={350 + c * 400} y={345 + r * 130} w={360} h={100} start={wf(scene, 3, ['one', 'two', 'four'][r], r === 0 ? 0 : 1) + c * 5} fs={56}>
          {fill(c, pair).map((v, j) => <span key={j} style={{ color: col(PR[j]) }}>{v}{j < 2 && <span style={{ color: C.muted, marginLeft: 18 }}>×</span>}</span>)}
        </Box>
      )))}
      <Eq x={350} y={750} start={wf(scene, 4, 'three')} end={s(5)} tex={'3 \\times 3'} size={80} />
      <Eq x={350} y={750} start={wf(scene, 4, 'nine') - 4} end={s(5)} tex={`\\phantom{3 \\times 3} = ${gr('9')}`} size={80} />
      <Vis a={wf(scene, 4, 'nine')} b={s(5)}><MarkIcon ok size={80} x={760} y={752} start={wf(scene, 4, 'nine')} /></Vis>
      <Tag x={350} y={738} start={wf(scene, 5, 'forced')} size={54}>forced slot first, then the rest</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const Dashed: React.FC<{ x: number; y: number; w: number; h: number; start: number; end: number; children: React.ReactNode }> = ({ x, y, w, h, start, end, children }) => (
  <Box x={x} y={y} w={w} h={h} start={start} end={end} color={C.muted} fill="transparent" fs={64}><span style={{ color: C.muted }}>{children}</span></Box>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number) => L(scene, i);
  const e = (i: number) => L(scene, i + 1);
  const out = wf(scene, 4, 'twenty');
  const needs = wf(scene, 4, 'five');
  const ROW = (k: number) => 260 + k * 128;
  return (
    <Bg>
      {/* A 3 */}
      <ChoiceChip x={160} y={135} letter="A" value={3} start={wf(scene, 0, 'choice')} end={e(0)} />
      <Heads x={160} y={265} ps={PR} start={s(0)} end={e(0)} />
      {R522.map((v, k) => <Row key={k} x={160} y={345 + k * 80} v={v} ps={PR} start={wf(scene, 0, 'orders') + k * 8} end={e(0)} />)}
      <Dashed x={1040} y={345} w={640} h={224} start={wf(scene, 0, 'five')} end={e(0)}>5, 4, 1 missed!</Dashed>
      {/* B 6 */}
      <ChoiceChip x={160} y={135} letter="B" value={6} start={wf(scene, 1, 'choice')} end={e(1)} />
      <Heads x={160} y={255} ps={PR} start={s(1)} end={e(1)} />
      {R541.map((v, k) => <Row key={k} x={160} y={325 + k * 72} v={v} ps={PR} start={wf(scene, 1, 'orders') + k * 5} end={e(1)} />)}
      <Dashed x={1040} y={325} w={640} h={260} start={wf(scene, 1, 'only')} end={e(1)}>5, 2, 2 missed!</Dashed>
      <Tag x={1040} y={640} start={wf(scene, 1, 'both')} end={e(1)} size={56} color={ERR}>need both kinds</Tag>
      {/* C 8 */}
      <ChoiceChip x={160} y={135} letter="C" value={8} start={wf(scene, 2, 'choice')} end={s(5)} />
      <Eq x={960} y={430} center start={wf(scene, 2, 'eight')} end={s(3)} tex={'20 = \\square \\times \\square \\times \\cdots'} size={96} />
      <Say x={960} y={620} center start={wf(scene, 2, 'every')} end={s(3)} size={60} color={ERR}>every product, in every order?</Say>
      {[
        ['20', '1 way', wf(scene, 3, 'twenty')],
        ['10 × 2,  2 × 10', '2 ways', wf(scene, 3, 'ten')],
        ['5 × 4,  4 × 5', '2 ways', wf(scene, 3, 'five')],
        ['5 × 2 × 2  (3 orders)', '3 ways', wf(scene, 3, 'five', 1)],
      ].map(([a, b, t], k) => (
        <Vis key={k} b={s(5)}>
          <Box x={300} y={ROW(k)} w={880} h={108} start={t as number} color={C.line} fs={60} end={k === 2 ? needs : undefined}>{a}</Box>
          <Say x={1240} y={ROW(k) + 16} start={t as number} end={k >= 2 ? needs : out} size={60} color={VIO}>{b}</Say>
        </Vis>
      ))}
      <Eq x={740} y={764} center start={wf(scene, 3, 'three')} end={needs} tex={'1 + 2 + 2 + 3 = 8'} size={64} color={ERR} />
      <Vis b={s(5)}>
        <Strike x={330} y={ROW(0) + 54} w={820} start={out} />
        <Strike x={330} y={ROW(1) + 54} w={820} start={wf(scene, 4, 'ten')} />
        <Say x={1240} y={ROW(0) + 16} start={wf(scene, 4, "don't")} size={56} color={ERR}>too big</Say>
        <Say x={1240} y={ROW(1) + 16} start={wf(scene, 4, "don't")} size={56} color={ERR}>too big</Say>
        <Box x={300} y={ROW(2)} w={880} h={108} start={needs} color={VIO} fs={60}>5 × 4 × 1</Box>
        <Say x={1240} y={ROW(2) + 16} start={wf(scene, 4, 'six')} size={60} color={VIO}>6 orders</Say>
        <Say x={1240} y={ROW(3) + 16} start={needs} size={60} color={VIO}>3 ways</Say>
      </Vis>
      {/* E 12 */}
      <ChoiceChip x={160} y={135} letter="E" value={12} start={wf(scene, 5, 'choice')} end={s(7)} />
      <Box x={300} y={300} w={620} h={140} start={wf(scene, 5, 'twelve')} end={s(6)} fs={60}>5, 4, 1:  6 orders</Box>
      <Box x={1000} y={300} w={620} h={140} start={wf(scene, 5, 'six')} end={s(6)} color={ERR} fs={60}>5, 2, 2:  6?</Box>
      <Eq x={960} y={520} center start={wf(scene, 5, 'as')} end={s(6)} tex={'6 + 6 = 12'} size={96} />
      <Vis a={s(6)} b={s(7)}>
        <Heads x={660} y={290} ps={PR} start={s(6)} />
        <Row x={660} y={370} v={[5, 2, 2]} ps={PR} start={s(6)} />
        <Say x={960} y={462} center start={wf(scene, 6, 'swapping')} size={60} color={ERR}>swap the two 2s</Say>
        <Row x={660} y={560} v={[5, 2, 2]} ps={PR} start={wf(scene, 6, 'changes')} />
        <Say x={960} y={680} center start={wf(scene, 6, 'same')} size={64} color={OK}>the same divisor</Say>
      </Vis>
      {/* habit */}
      <Card x={260} y={330} w={1400} start={wf(scene, 7, 'good')} color={VIO} style={{ fontSize: 64, fontWeight: 800, textAlign: 'center', padding: '36px 44px', lineHeight: 1.35 }}>
        Before you count orders, check if two of the numbers match.
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ a: number; w: number; size: number }> = ({ a, w, size }) => (
  <Card x={160} y={240} w={w} start={a} color={VIO} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.4, padding: '40px 48px' }}>
    How many positive divisors of <Tex tex={'42^3'} size={size} /> have exactly <span style={{ color: VIO, fontWeight: 900 }}>8</span> positive divisors?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Tag x={160} y={140} start={wf(scene, 0, 'your')} size={52}>Your turn!</Tag>
    <VarCard a={wf(scene, 0, 'how')} w={1600} size={72} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Tag x={160} y={140} start={-10} size={52}>Your turn!</Tag>
    <VarCard a={-10} w={1080} size={66} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const P7 = [2, 3, 7];
const R421 = [[4, 2, 1], [4, 1, 2], [2, 4, 1], [1, 4, 2], [2, 1, 4], [1, 2, 4]];
const VA: SceneComponent = ({ scene }) => {
  const s = (i: number) => L(scene, i);
  const big = wf(scene, 1, 'big');
  const reveal = wf(scene, 5, 'seven');
  return (
    <Bg>
      <Vis b={s(1)}>
        <Eq x={520} y={160} start={wf(scene, 0, 'forty')} tex={'42 ='} size={96} />
        {P7.map((p, k) => <Tile key={p} x={800 + k * 200} y={155} p={p} start={wf(scene, 0, ['two', 'three', 'seven'][k])} size={120} />)}
        {[0, 1].map((k) => <Say key={k} x={960 + k * 200} y={171} center start={wf(scene, 0, ['three', 'seven'][k])} size={64} color={C.muted}>×</Say>)}
        {P7.map((p, c) => range(3).map((k) => <Tile key={`${p}-${k}`} x={CX[c] - 158 + k * 110} y={400} p={p} start={wf(scene, 0, 'cubed') + k * 4 + c * 6} size={96} />))}
        {P7.map((p, c) => <Say key={p} x={CX[c]} y={580} center start={wf(scene, 0, 'slots') + c * 5} size={64} color={col(p)}>slot: 1 to 4</Say>)}
      </Vis>
      <Box x={160} y={135} w={320} h={110} start={wf(scene, 1, 'eight', 1)} color={C.line} fs={64}>8</Box>
      <Strike x={180} y={190} w={280} start={big} />
      <Box x={560} y={135} w={520} h={110} start={wf(scene, 1, 'four')} color={OK} fs={64}>4 × 2 × 1</Box>
      <Box x={1160} y={135} w={520} h={110} start={wf(scene, 1, 'two', 1)} color={OK} fs={64}>2 × 2 × 2</Box>
      <Heads x={LX} y={270} ps={P7} start={s(2)} />
      {R421.map((v, k) => <Row key={k} x={LX} y={338 + k * 68} v={v} ps={P7} start={wf(scene, 2, 'three') + k * 16} />)}
      <Say x={LX + 300} y={756} center start={wf(scene, 2, 'six')} size={60} color={VIO}>6 ways</Say>
      <Heads x={RX} y={270} ps={P7} start={s(3)} />
      <Row x={RX} y={338} v={[2, 2, 2]} ps={P7} start={s(3)} />
      <Say x={RX + 300} y={418} center start={wf(scene, 3, 'one')} size={60} color={VIO}>1 way</Say>
      <Eq x={RX + 300} y={500} center start={wf(scene, 3, 'two', 3)} tex={`${tc(2, '2')} \\times ${tc(3, '3')} \\times ${tc(7, '7')} = 42`} size={64} />
      <Eq x={RX + 210} y={620} center start={wf(scene, 4, 'six')} tex={'6 + 1'} size={96} />
      <Confetti x={1720} y={730} start={lineEnd(scene, 5) - 6} seed={42} />
      <Answer x={1720} y={730} value="7" start={reveal} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    {PR.map((p, c) => <Box key={p} x={420 + c * 400} y={150} w={280} h={120} start={wf(scene, 0, 'big') + c * 5} color={col(p)} fs={60}><span style={{ color: col(p) }}>{p}s slot</span></Box>)}
    {[0, 1].map((c) => <Say key={c} x={760 + c * 400} y={170} center start={wf(scene, 0, 'big')} size={64} color={C.muted}>×</Say>)}
    <Card x={260} y={330} w={1400} start={wf(scene, 1, 'find')} style={{ fontSize: 58, fontWeight: 800, padding: '24px 40px' }}>
      <span style={{ color: VIO }}>1.</span> Find the numbers that fit the slots
    </Card>
    <Card x={260} y={475} w={1400} start={wf(scene, 1, 'then')} style={{ fontSize: 58, fontWeight: 800, padding: '24px 40px' }}>
      <span style={{ color: VIO }}>2.</span> Count their orders with care
    </Card>
    <SignOff start={wf(scene, 2, 'happy')} text="Happy counting!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-recipe': Sol1Recipe,
  'sol1-slots': Sol1Slots,
  'sol1-shapes': Sol1Shapes,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: 30^4 = four each of the primes 2, 3, 5 ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Count the</span>, <span key="b" style={{ color: ERR }}>Lookalikes</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <text x={340} y={120} textAnchor="middle" fontSize={140} fontWeight={900} fill={C.ink}>30<tspan dy={-55} fontSize={88}>4</tspan></text>
      {PR.map((p, r) => range(4).map((k) => (
        <g key={`${p}-${k}`}>
          <rect x={95 + k * 126} y={170 + r * 112} width={100} height={100} rx={20} fill={col(p)} />
          <text x={145 + k * 126} y={243 + r * 112} textAnchor="middle" fontSize={66} fontWeight={900} fill="#fff">{p}</text>
        </g>
      )))}
      <rect x={90} y={505} width={500} height={90} rx={45} fill={GRN} />
      <text x={340} y={570} textAnchor="middle" fontSize={58} fontWeight={900} fill="#fff">20 divisors?</text>
    </svg>
  </ThumbFrame>
);
