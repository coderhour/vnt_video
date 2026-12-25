import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at as libAt } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, GRN, MarkIcon, OK, PRIME, SLUG, Say, TICK, Tag, Tile, VIO, Vis, range } from './parts';
import WORDS from './words.json';

export { SLUG };

const CH = [4, 5, 6, 7, 10];
const BLUE = PRIME[2];
const AMB = PRIME[3];
const tc = (p: number, s: string) => `{\\color{${PRIME[p]}}${s}}`;
const gr = (s: string) => `{\\color{#21c45d}${s}}`;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- timing ----------
const at = (s: Scene, i: number, t = 0) => {
  if (!s.lines[i]) throw new Error(`no line ${i} in ${s.id}`);
  return libAt(s, i, t);
};
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; `skip` = which word of the phrase. */
const wf = (s: Scene, i: number, phrase: string, skip = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return at(s, i) + ws[k + skip][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return at(s, i) + ws[k][1];
  });
};

// ---------- small pieces ----------
const Num: React.FC<{ x: number; y: number; text: React.ReactNode; start: number; color?: string; w?: number; h?: number; fs?: number; dashed?: boolean }> = ({ x, y, text, start, color = GRN, w = 96, h = 96, fs = 56, dashed }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o < 0.005) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 24, background: dashed ? C.card : color, border: dashed ? `6px dashed ${color}` : undefined, color: dashed ? color : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, whiteSpace: 'nowrap', opacity: o, transform: `scale(${0.7 + 0.3 * o})` }}>
      {text}
    </div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; color: string; dashed?: boolean }> = ({ x, y, w, h, start, color, dashed }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 24, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, boxSizing: 'border-box', opacity: ease(f, start, 10) }} />;
};

const Shape: React.FC<{ x: number; y: number; w: number; h?: number; start: number; tex: string; size?: number; outAt?: number; children?: React.ReactNode }> = ({ x, y, w, h = 110, start, tex, size = 72, outAt, children }) => {
  const f = useCurrentFrame();
  const out = outAt === undefined ? 0 : ease(f, outAt, 10);
  return (
    <Card x={x} y={y} w={w} start={start} color={out > 0.5 ? ERR : VIO} style={{ height: h, padding: '0 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, background: out > 0.5 ? '#fdecec' : C.card }}>
      <Tex tex={tex} size={size} color={out > 0.5 ? ERR : VIO} />
      {children}
    </Card>
  );
};

const RuleLine: React.FC<{ start: number; x?: number; y?: number }> = ({ start, x = 120, y = 140 }) => (
  <Card x={x} y={y} w={1000} start={start} color={VIO} style={{ fontSize: 48, fontWeight: 800, padding: '8px 24px', textAlign: 'center' }}>
    <span style={{ color: VIO }}>Recipe:</span> each count + 1, then multiply
  </Card>
);

const QCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; marks?: [number, number] }> = ({ x, y, w, size, start, marks }) => {
  const a = <>factors of <Tex tex={'12^6'} size={size * 1.05} /></>;
  const b = <>exactly 12 positive factors themselves</>;
  return (
    <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: marks ? 600 : 700, lineHeight: 1.35, padding: '22px 34px' }}>
      How many positive {marks ? <Mark on={marks[0]}>{a}</Mark> : a} have {marks ? <Mark on={marks[1]}>{b}</Mark> : b}?
    </Card>
  );
};

/** A violet "12" block. */
const Twelve: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 120 }) => (
  <Num x={x} y={y} text="12" start={start} color={VIO} w={size} h={size} fs={size * 0.52} />
);

// ---------- intro / question / asked / pause ----------
const Intro: SceneComponent = ({ scene }) => (
  <Bg>
    <Eq x={960} y={150} center start={-12} tex={'12^6'} size={260} />
    <Eq x={960} y={500} center start={wf(scene, 0, 'nearly')} tex={'= 2{,}985{,}984'} size={110} />
    <Tag x={960} y={690} center start={wf(scene, 0, 'factors')} size={60}>hunt its factors!</Tag>
  </Bg>
);

const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Tag x={120} y={135} start={wf(scene, 1, 'amc')} size={48}>AMC 8-style</Tag>
    <QCard x={120} y={240} w={1680} size={60} start={0} marks={[wf(scene, 2, 'factors'), wf(scene, 2, 'exactly')]} />
    <ChoiceRow x={528} y={580} items={CH} size={68} start={() => 4} pulse={(i) => sq(scene, 3, 'four five six seven ten')[i]} />
  </Bg>
);

const Asked: SceneComponent = ({ scene }) => {
  const s6 = wf(scene, 0, 'six');
  return (
    <Bg>
      <QCard x={120} y={130} w={1680} size={54} start={-10} />
      <ChoiceRow x={560} y={345} items={CH} size={56} start={() => -10} />
      <Eq x={150} y={500} start={at(scene, 0, 0.05)} tex={'12^6 ='} size={84} />
      {range(6).map((k) => <Twelve key={k} x={460 + k * 180} y={495} start={s6 + k * 6} />)}
      {range(5).map((k) => <Say key={k} x={595 + k * 180} y={520} start={s6 + k * 6 + 6} size={60} color={C.muted}>×</Say>)}
      <Card x={260} y={700} w={1400} start={wf(scene, 1, 'count')} color={VIO} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', padding: '22px 24px' }}>
        Count its factors that have exactly <span style={{ color: VIO }}>12</span> factors
      </Card>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={100} y={160} w={1160} size={56} start={0} />
    <ChoiceRow x={120} y={480} items={CH} size={60} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </Bg>
);

// ---------- sol1-recipe ----------
const Sol1Recipe: SceneComponent = ({ scene }) => {
  const DIV = [1, 2, 3, 4, 6, 12];
  const dt = sq(scene, 1, 'one two three four six twelve');
  const primes = sq(scene, 2, 'two two three');
  const [o1, o2] = sq(scene, 3, 'options options');
  return (
    <Bg>
      <Say x={160} y={125} start={wf(scene, 0, 'twelve')} size={150} weight={900}>12</Say>
      <Tag x={420} y={175} start={wf(scene, 0, 'what decides')} size={54}>how many factors?</Tag>
      {DIV.map((d, k) => <Num key={d} x={160 + k * 112} y={320} text={`${d}`} start={dt[k]} color={d === 12 ? GRN : VIO} />)}
      <Tag x={860} y={334} start={wf(scene, 1, 'exactly six', 1)} color={OK} size={54}>6 ✓</Tag>
      <Eq x={160} y={460} start={wf(scene, 2, 'twelve')} tex={'12 ='} size={84} />
      {[2, 2, 3].map((p, k) => <Tile key={k} x={420 + k * 110} y={460} p={p} start={primes[k]} />)}
      <Say x={350} y={580} start={wf(scene, 3, 'zero')} size={60} color={BLUE}>0, 1, 2</Say>
      <Tag x={350} y={660} start={o1} color={BLUE}>3 options</Tag>
      <Say x={645} y={580} start={wf(scene, 3, 'in or out')} size={60} color={AMB}>in / out</Say>
      <Tag x={645} y={660} start={o2} color={AMB}>2 options</Tag>
      <Eq x={160} y={745} start={wf(scene, 4, 'three times')} tex={`${tc(2, '3')} \\times ${tc(3, '2')}`} size={76} />
      <Eq x={380} y={745} start={wf(scene, 4, 'six')} tex={`= ${gr('6')}`} size={76} />
      <Card x={1130} y={150} w={730} start={wf(scene, 4, 'recipe')} color={VIO} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3, padding: '22px 30px' }}>
        <span style={{ color: VIO }}>Recipe:</span> add 1 to how many times each prime appears, then multiply.
      </Card>
    </Bg>
  );
};

// ---------- sol1-primes ----------
const Sol1Primes: SceneComponent = ({ scene }) => {
  const [t2, t3] = sq(scene, 0, 'two one');
  const six = wf(scene, 1, 'six');
  const tw = wf(scene, 1, 'twelve twos');
  const th = wf(scene, 1, 'six threes');
  return (
    <Bg>
      <Twelve x={560} y={130} start={wf(scene, 0, 'twelve')} size={130} />
      <Say x={740} y={160} start={t2} size={70}>=</Say>
      {[2, 2].map((p, k) => <Tile key={k} x={850 + k * 120} y={145} p={p} start={t2 + k * 5} size={110} />)}
      <Tile x={1090} y={145} p={3} start={t3} size={110} />
      {range(6).map((k) => <Twelve key={k} x={450 + k * 175} y={285} start={six + k * 4} size={130} />)}
      <Say x={130} y={315} start={six} size={60}>six 12s</Say>
      <Say x={130} y={440} start={tw} size={60} color={BLUE}>twelve 2s</Say>
      {range(12).map((k) => <Tile key={k} x={450 + k * 116} y={435} p={2} start={tw + k * 2} />)}
      <Say x={130} y={560} start={th} size={60} color={AMB}>six 3s</Say>
      {range(6).map((k) => <Tile key={k} x={450 + k * 116} y={555} p={3} start={th + k * 2} />)}
      <Eq x={160} y={680} start={th} tex={`12^6 = ${tc(2, '2^{12}')} \\times ${tc(3, '3^{6}')}`} size={80} />
      <Tag x={1050} y={695} start={wf(scene, 1, "can't")} color={ERR} size={52}>no factor can use more</Tag>
    </Bg>
  );
};

// ---------- sol1-shapes ----------
const Sol1Shapes: SceneComponent = ({ scene }) => {
  const three = wf(scene, 1, 'three times');
  const need = wf(scene, 1, 'needs');
  return (
    <Bg>
      <RuleLine start={-10} />
      <Say x={120} y={260} start={wf(scene, 0, 'which')} size={64}>Recipes that make 12:</Say>
      <Shape x={120} y={380} w={390} h={210} start={wf(scene, 0, 'twelve on')} tex={'12'} size={90} />
      <Shape x={560} y={380} w={390} h={210} start={wf(scene, 0, 'six times')} tex={'6 \\times 2'} size={90} />
      <Shape x={1000} y={380} w={390} h={210} start={wf(scene, 0, 'four times')} tex={'4 \\times 3'} size={90} />
      <Shape x={1440} y={380} w={400} h={210} start={three} tex={'3 \\times 2 \\times 2'} size={70} outAt={wf(scene, 1, 'and three')} />
      <MarkIcon ok={false} size={72} x={1604} y={344} start={wf(scene, 1, 'and three')} />
      <Tag x={1640} y={630} center start={need} color={ERR}>needs 3 primes</Tag>
      <Say x={120} y={730} start={wf(scene, 1, 'we only')} size={60}>We only have</Say>
      <Tile x={540} y={715} p={2} start={wf(scene, 1, 'we only')} />
      <Tile x={660} y={715} p={3} start={wf(scene, 1, 'and three')} />
    </Bg>
  );
};

// ---------- sol1-check ----------
const Pow: React.FC<{ y: number; a: number; b: number; start: number; value: number; ta: number; tb: number }> = ({ y, a, b, start, value, ta, tb }) => (
  <>
    {range(a).map((k) => <Tile key={`a${k}`} x={160 + k * 108} y={y} p={2} start={ta + k * 2} />)}
    {range(b).map((k) => <Tile key={`b${k}`} x={190 + (a + k) * 108} y={y} p={3} start={tb + k * 2} />)}
    <Eq x={1000} y={y + 10} start={start} tex={`= ${gr(`${value}`)}`} size={76} />
  </>
);

const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const c1 = wf(scene, 1, 'one factor');
  const c2 = wf(scene, 3, 'both');
  const c3 = wf(scene, 5, 'both');
  const [p1, p2, p3] = sq(scene, 6, 'one two two');
  const rev = wf(scene, 7, 'five');
  const b = wf(scene, 7, 'choice b', 1);
  const has3 = wf(scene, 1, 'only have');
  return (
    <Bg>
      <Shape x={120} y={135} w={360} start={-10} tex={'12'} />
      <Shape x={520} y={135} w={360} start={-10} tex={'6 \\times 2'} />
      <Shape x={920} y={135} w={360} start={-10} tex={'4 \\times 3'} />
      <Num x={215} y={260} w={170} h={80} fs={48} text="1 ✓" color={OK} start={c1} />
      <Num x={615} y={260} w={170} h={80} fs={48} text="2 ✓" color={OK} start={c2} />
      <Num x={1015} y={260} w={170} h={80} fs={48} text="2 ✓" color={OK} start={c3} />

      {/* 12: eleven copies of one prime */}
      <Vis b={L(2)}>
        <Say x={160} y={365} start={wf(scene, 0, 'eleven')} size={52}>12 alone: 11 copies of one prime</Say>
        {range(12).map((k) => <Tile key={k} x={160 + k * 100} y={465} p={2} start={wf(scene, 0, 'eleven twos') + k * 2} size={84} />)}
        <Box x={148} y={453} w={1108} h={108} start={wf(scene, 0, 'yes')} color={OK} />
        <MarkIcon ok size={70} x={1380} y={472} start={wf(scene, 0, 'yes')} />
        <Eq x={1490} y={470} start={wf(scene, 0, 'have twelve', 1)} tex={`2^{11} = ${gr('2048')}`} size={60} />
        {range(11).map((k) => <Tile key={k} x={160 + k * 100} y={650} p={3} dashed start={L(1) + k * 2} size={84} />)}
        {range(6).map((k) => <Tile key={k} x={160 + k * 100} y={650} p={3} start={has3 + k * 3} size={84} />)}
        <Say x={160} y={755} start={has3} size={52} color={ERR}>only six 3s</Say>
        <MarkIcon ok={false} size={70} x={1280} y={657} start={wf(scene, 1, 'six')} />
      </Vis>

      {/* 6 × 2 */}
      <Vis a={L(2)} b={L(4)}>
        <Say x={160} y={365} start={wf(scene, 2, 'one prime')} size={52}>one prime 5 times × the other once</Say>
        <Vis b={L(3)}>
          {range(5).map((k) => <Tile key={k} x={160 + k * 108} y={500} p={2} blank start={wf(scene, 2, 'five') + k * 3} />)}
          <Tile x={730} y={500} p={3} blank start={wf(scene, 2, 'other')} />
        </Vis>
        <Pow y={470} a={5} b={1} value={96} ta={wf(scene, 3, 'five')} tb={wf(scene, 3, 'one three')} start={wf(scene, 3, 'ninety')} />
        <Pow y={640} a={1} b={5} value={486} ta={wf(scene, 3, 'one two')} tb={wf(scene, 3, 'five threes')} start={wf(scene, 3, 'four hundred')} />
      </Vis>

      {/* 4 × 3 */}
      <Vis a={L(4)} b={L(6)}>
        <Say x={160} y={365} start={wf(scene, 4, 'one prime')} size={52}>one prime 3 times × the other twice</Say>
        <Vis b={L(5)}>
          {range(3).map((k) => <Tile key={k} x={160 + k * 108} y={500} p={2} blank start={wf(scene, 4, 'three times') + k * 3} />)}
          {range(2).map((k) => <Tile key={k} x={520 + k * 108} y={500} p={3} blank start={wf(scene, 4, 'other') + k * 3} />)}
        </Vis>
        <Pow y={470} a={3} b={2} value={72} ta={wf(scene, 5, 'three')} tb={wf(scene, 5, 'two threes')} start={wf(scene, 5, 'seventy')} />
        <Pow y={640} a={2} b={3} value={108} ta={wf(scene, 5, 'two twos')} tb={wf(scene, 5, 'three threes')} start={wf(scene, 5, 'one hundred')} />
      </Vis>

      {/* total */}
      {[['1', p1], ['+', p2], ['2', p2], ['+', p3], ['2', p3], ['=', rev], [gr('5'), rev]].map(([t, st], k) => (
        <Eq key={k} x={420 + k * 180} y={450} center start={st as number} tex={t as string} size={140} />
      ))}
      <Vis a={L(6)}>
        <div style={{ position: 'absolute', left: 543, top: 690, display: 'flex', gap: 22 }}>
          {CH.map((c, i) => {
            const on = i === 1 ? ease(f, b, 8) : 0;
            return (
              <div key={c} style={{ background: on > 0.5 ? OK : C.card, color: on > 0.5 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 30px', fontSize: 60, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.12 * on})` }}>
                <span style={{ opacity: 0.7, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
                {c}
              </div>
            );
          })}
        </div>
      </Vis>
      <Chime at={b} />
      <Confetti x={1400} y={520} start={b} seed={126} />
    </Bg>
  );
};

// ---------- sol2 ----------
const RY = 224;
const RH = 80;
const PART: Record<number, number> = { 1: 12, 2: 6, 3: 4, 4: 3, 6: 2 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const zero = wf(scene, 0, 'zero');
  const [n1, n7] = sq(scene, 1, 'one seven');
  const div = sq(scene, 3, 'one two three four six');
  const [b5, b7] = sq(scene, 3, 'five seven');
  const part = sq(scene, 4, 'twelve six four three two');
  const head = (x: number, start: number, color: string, text: string) => (
    <Say x={x} y={140} center start={start} size={52} color={color}>{text}</Say>
  );
  return (
    <Bg>
      {head(220, at(scene, 0, 0.1), AMB, '3s used')}
      {head(520, n1, AMB, '3s + 1')}
      {head(850, L(2), BLUE, '2s + 1')}
      {range(7).map((k) => {
        const v = k + 1;
        const ok = PART[v] !== undefined;
        const y = RY + k * RH;
        const st = ok ? 0 : ease(f, v === 5 ? b5 : b7, 10);
        const lit = ok ? ease(f, div[Object.keys(PART).indexOf(`${v}`)], 8) : 0;
        const green = ok ? ease(f, L(5) + k * 3, 8) : 0;
        return (
          <div key={k}>
            {green > 0 && <div style={{ position: 'absolute', left: 110, top: y, width: 1050, height: RH - 8, borderRadius: 20, background: `rgba(33,196,93,${0.14 * green})`, border: `4px solid rgba(33,196,93,${green})`, boxSizing: 'border-box' }} />}
            <Say x={220} y={y + 4} center start={zero + k * 5} size={56} color={st > 0.5 ? ERR : C.ink}>{k}</Say>
            <Say x={520} y={y + 4} center start={n1 + Math.round(((n7 - n1) * k) / 6)} size={56} color={st > 0.5 ? ERR : lit > 0.5 ? OK : C.ink}>{v}</Say>
            <Say x={680} y={y + 4} center start={L(2)} size={56} color={C.muted}>×</Say>
            <Vis b={ok ? part[Object.keys(PART).indexOf(`${v}`)] : v === 5 ? b5 : b7}>
              <Say x={850} y={y + 4} center start={L(2)} size={56} color={st > 0.5 ? ERR : C.muted}>?</Say>
            </Vis>
            {!ok && <Say x={850} y={y + 4} center start={v === 5 ? b5 : b7} size={56} color={ERR}>—</Say>}
            {ok && <Say x={850} y={y + 4} center start={part[Object.keys(PART).indexOf(`${v}`)]} size={56} color={BLUE}>{PART[v]}</Say>}
            <Say x={1000} y={y + 4} start={L(2)} size={56} color={st > 0.5 ? ERR : C.muted}>= 12</Say>
            {st > 0 && <div style={{ position: 'absolute', left: 160, top: y + 34, width: 990 * st, height: 7, borderRadius: 4, background: ERR }} />}
            {ok && <MarkIcon ok size={56} x={1185} y={y + 8} start={L(5) + k * 3} />}
          </div>
        );
      })}
      <Vis b={L(4)}>
        <Tag x={1300} y={330} start={wf(scene, 2, 'divide')} size={52}>must divide 12</Tag>
        <Tag x={1300} y={600} start={b5} color={ERR}>5 and 7 don&apos;t</Tag>
      </Vis>
      <Vis b={L(6)}>
        <Card x={1290} y={300} w={570} start={wf(scene, 4, 'eleven')} color={BLUE} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.35 }}>
          at most eleven 2s<br />we have twelve
        </Card>
      </Vis>
      <Tag x={1400} y={690} start={wf(scene, 5, 'five')} color={OK} size={64}>5 factors!</Tag>
      <Card x={1290} y={360} w={570} start={L(6)} color={VIO} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.35 }}>
        only two primes:<br />pick one,<br />the other is set
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const HITS = [2048, 96, 486, 72, 108];
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const only6 = wf(scene, 1, 'only six');
  const fifty = wf(scene, 5, 'fifty');
  return (
    <Bg>
      {/* A: 4 */}
      <Vis b={L(1)}>
        <ChoiceChip x={160} y={150} letter="A" value={4} start={L(0)} />
        {HITS.slice(1).map((v, k) => <Num key={v} x={160 + k * 250} y={360} w={220} h={120} fs={60} text={`${v}`} start={wf(scene, 0, 'leaves') + k * 4} />)}
        <Num x={1220} y={360} w={260} h={120} fs={60} text="2048" color={ERR} dashed start={wf(scene, 0, 'no threes')} />
        <Tag x={1350} y={530} center start={wf(scene, 0, 'no threes')} color={ERR}>no 3s</Tag>
        <Eq x={160} y={630} start={wf(scene, 0, 'eleven')} tex={`${tc(2, '2^{11}')} = 2048`} size={80} />
        <Tag x={720} y={650} start={wf(scene, 0, 'count too')} color={OK} size={56}>counts too!</Tag>
      </Vis>
      {/* C: 6 */}
      <Vis a={L(1)} b={L(2)}>
        <ChoiceChip x={160} y={150} letter="C" value={6} start={L(1)} />
        {HITS.map((v, k) => <Num key={v} x={160 + k * 220} y={300} w={200} h={110} fs={56} text={`${v}`} start={L(1) + k * 3} />)}
        <Num x={1300} y={300} w={220} h={110} fs={60} text={<span>3<sup style={{ fontSize: 48 }}>11</sup></span>} color={ERR} dashed start={wf(scene, 1, 'eleven')} />
        <MarkIcon ok={false} size={72} x={1545} y={319} start={only6} />
        {range(11).map((k) => <Tile key={k} x={160 + k * 108} y={520} p={3} dashed start={wf(scene, 1, 'eleven') + k * 2} />)}
        {range(6).map((k) => <Tile key={k} x={160 + k * 108} y={520} p={3} start={only6 + k * 3} />)}
        <Say x={160} y={660} start={only6} size={56} color={ERR}>only six 3s</Say>
      </Vis>
      {/* D: 7 */}
      <Vis a={L(2)} b={L(4)}>
        <ChoiceChip x={160} y={150} letter="D" value={7} start={L(2)} />
        <Say x={160} y={320} start={wf(scene, 2, 'every')} size={56} color={AMB}>3s used:</Say>
        {range(7).map((k) => <Num key={k} x={520 + k * 170} y={305} w={130} h={100} color={AMB} text={`${k}`} start={wf(scene, 2, 'zero') + k * 6} />)}
        <Say x={160} y={480} start={L(3)} size={56}>3s + 1:</Say>
        {range(7).map((k) => <Num key={k} x={520 + k * 170} y={465} w={130} h={100} color={k === 4 || k === 6 ? ERR : VIO} dashed={k === 4 || k === 6} text={`${k + 1}`} start={k === 4 ? wf(scene, 3, 'five') : k === 6 ? wf(scene, 3, 'seven') : L(3) + k * 3} />)}
        <Tag x={960} y={660} center start={wf(scene, 3, "don't")} color={ERR} size={56}>5 and 7 don&apos;t divide 12</Tag>
      </Vis>
      {/* E: 10 */}
      <Vis a={L(4)} b={L(6)}>
        <ChoiceChip x={160} y={140} letter="E" value={10} start={L(4)} />
        <Tag x={640} y={160} start={wf(scene, 4, 'pairs')} size={56}>pairs?</Tag>
        <MarkIcon ok={false} size={80} x={870} y={158} start={fifty} />
        <Eq x={1200} y={150} start={wf(scene, 4, 'doubled')} tex={'5 \\times 2 = 10'} size={72} />
        <Eq x={160} y={320} start={wf(scene, 5, 'partner')} tex={'72 \\times \\text{partner} = 12^6'} size={76} />
        <Eq x={160} y={470} start={wf(scene, 5, 'nine')} tex={`\\text{partner} = ${tc(2, '2^9')} \\times ${tc(3, '3^4')}`} size={76} />
        <Eq x={160} y={620} start={wf(scene, 5, 'ten')} tex={'(9+1) \\times (4+1)'} size={76} />
        <Eq x={900} y={620} start={fifty} tex={'= 50 \\text{ factors}'} size={76} color={ERR} />
        <Tag x={1520} y={625} start={wf(scene, 5, 'not')} color={ERR}>not 12!</Tag>
      </Vis>
      {/* habit */}
      <Card x={260} y={330} w={1400} start={L(6)} color={VIO} style={{ fontSize: 68, fontWeight: 800, textAlign: 'center', padding: '40px', lineHeight: 1.35 }}>
        Check each shape against the primes your number really has.
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ start: number }> = ({ start }) => (
  <Card x={100} y={220} w={1160} start={start} color={VIO} style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.4, padding: '30px 40px' }}>
    How many positive factors of <Tex tex={'20^5'} size={80} /> have exactly <span style={{ color: VIO }}>10</span> positive factors themselves?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Tag x={120} y={135} start={at(scene, 0)}>Your turn!</Tag>
    <VarCard start={wf(scene, 0, 'how')} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VarCard start={-10} />
    <Countdown scene={scene} seconds={5} x={1600} y={520} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  const [a, b, c] = sq(scene, 0, 'two two five');
  const ten = wf(scene, 0, 'ten twos');
  const five = wf(scene, 0, 'five fives');
  const c1 = wf(scene, 2, "that's");
  const c2 = wf(scene, 4, 'two more', 0);
  const rev = wf(scene, 5, 'three');
  return (
    <Bg>
      <Eq x={120} y={135} start={L(0)} tex={'20 ='} size={76} />
      {[a, b, c].map((s, k) => <Tile key={k} x={360 + k * 100} y={145} p={k < 2 ? 2 : 5} start={s} size={84} />)}
      <Eq x={760} y={140} start={wf(scene, 0, 'twenties')} tex={'20^5:'} size={76} />
      {range(10).map((k) => <Tile key={k} x={120 + k * 90} y={250} p={2} start={ten + k * 2} size={80} />)}
      {range(5).map((k) => <Tile key={k} x={1100 + k * 90} y={250} p={5} start={five + k * 2} size={80} />)}

      <Shape x={120} y={370} w={780} start={wf(scene, 1, 'ten on')} tex={'10'} />
      <Shape x={960} y={370} w={780} start={wf(scene, 1, 'five times')} tex={'5 \\times 2'} />

      <Eq x={160} y={520} start={wf(scene, 2, 'nine twos')} tex={`${tc(2, '2^9')} = ${gr('512')}`} size={68} />
      <MarkIcon ok size={64} x={720} y={528} start={wf(scene, 2, 'fit')} />
      <Eq x={160} y={640} start={wf(scene, 2, 'nine fives')} tex={`${tc(5, '5^9')}`} size={68} />
      <Say x={320} y={650} start={wf(scene, 2, "don't")} size={52} color={ERR}>only five 5s</Say>
      <MarkIcon ok={false} size={64} x={720} y={650} start={wf(scene, 2, "don't")} />

      <Eq x={1000} y={520} start={wf(scene, 3, 'eighty')} tex={`${tc(2, '2^4')} \\times ${tc(5, '5')} = ${gr('80')}`} size={68} />
      <MarkIcon ok size={64} x={1700} y={528} start={wf(scene, 3, 'eighty')} />
      <Eq x={1000} y={640} start={wf(scene, 4, 'one thousand')} tex={`${tc(2, '2')} \\times ${tc(5, '5^4')} = ${gr('1250')}`} size={68} />
      <MarkIcon ok size={64} x={1700} y={648} start={wf(scene, 4, 'fit')} />

      <Num x={720} y={385} w={150} h={80} fs={48} text="1 ✓" color={OK} start={c1} />
      <Num x={1560} y={385} w={150} h={80} fs={48} text="2 ✓" color={OK} start={c2} />
      <Eq x={640} y={745} start={rev} tex={'1 + 2 ='} size={80} />
      <Tag x={1000} y={750} start={rev} color={OK} size={64}>3 factors</Tag>
      <Chime at={rev} />
      <Confetti x={1180} y={800} start={rev} seed={205} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const find = wf(scene, 1, 'find');
  const check = wf(scene, 1, 'check');
  return (
    <Bg>
      <Card x={260} y={150} w={1400} start={wf(scene, 0, 'add')} color={VIO} style={{ fontSize: 64, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '30px 40px' }}>
        Add <span style={{ color: VIO }}>1</span> to each prime&apos;s count, then multiply.
      </Card>
      <Say x={260} y={385} start={find} size={56}>1. Find the shapes</Say>
      <Shape x={260} y={480} w={400} start={find} tex={'12'} />
      <Shape x={260} y={600} w={400} start={find + 5} tex={'6 \\times 2'} />
      <Shape x={260} y={720} w={400} start={find + 10} tex={'4 \\times 3'} />
      <Say x={900} y={385} start={check} size={56}>2. Check your primes</Say>
      {range(12).map((k) => <Tile key={k} x={900 + (k % 6) * 120} y={470 + Math.floor(k / 6) * 115} p={2} start={check + k * 2} />)}
      {range(6).map((k) => <Tile key={k} x={900 + k * 120} y={700} p={3} start={check + 24 + k * 2} />)}
      <SignOff start={at(scene, 2)} text="Keep hunting!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-recipe': Sol1Recipe,
  'sol1-primes': Sol1Primes,
  'sol1-shapes': Sol1Shapes,
  'sol1-check': Sol1Check,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Hunt</span>, <span key="b">Inside</span>, <span key="c" style={{ color: ERR }}>12<sup style={{ fontSize: '0.6em' }}>6</sup></span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <text x={340} y={150} textAnchor="middle" fontSize={120} fontWeight={900} fill={C.ink}>12 =</text>
      {[2, 2, 3].map((p, k) => (
        <g key={k}>
          <rect x={60 + k * 195} y={210} width={170} height={170} rx={32} fill={PRIME[p]} />
          <text x={145 + k * 195} y={335} textAnchor="middle" fontSize={110} fontWeight={900} fill="#fff">{p}</text>
        </g>
      ))}
      <rect x={50} y={430} width={580} height={130} rx={65} fill={C.violet} />
      <text x={340} y={520} textAnchor="middle" fontSize={76} fontWeight={900} fill="#fff">12 factors?</text>
    </svg>
  </ThumbFrame>
);
