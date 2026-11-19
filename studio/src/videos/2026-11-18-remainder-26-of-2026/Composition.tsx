import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, Bag, BagRow, DGrid, Example, MiniGrid, Pile } from './fig';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, Eq, ERR, GRN, MarkIcon, OK, PINK, Say, SLUG, Tag, TICK, Tile, Vis, VIO } from './parts';

export { SLUG };

const NEVER = 1e9;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [9, 10, 11, 12, 20];
const Q = (
  <>
    For how many positive whole numbers <i>n</i> does 2026 leave a remainder of 26 when divided by <i>n</i>?
  </>
);
const VQ = <>520 pencils go into equal boxes, with 20 left over. How many box sizes could there be?</>;

/** Frame where `phrase` starts being spoken in line i of the scene (character-share estimate). */
const w = (sc: Scene, i: number, phrase: string, off = 0) => {
  const l = sc.lines[i];
  const idx = l.text.toLowerCase().indexOf(phrase.toLowerCase());
  return at(sc, i, idx < 0 ? 0 : idx / l.text.length) + off;
};
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** Violet rule card "bag size > 26": p = 0 big in the middle, p = 1 small top-right. */
const RuleCard: React.FC<{ start: number; p?: number }> = ({ start, p = 1 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: lerp(520, 1390, p), top: lerp(430, 130, p), background: C.card, border: `${lerp(8, 5, p)}px solid ${VIO}`, borderRadius: 28, padding: `${lerp(22, 8, p)}px ${lerp(50, 26, p)}px`, fontSize: lerp(104, 48, p), fontWeight: 900, whiteSpace: 'nowrap', color: VIO, opacity: o, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      bag size &gt; 26
    </div>
  );
};

const BAG_AT = (t0: number, dt: number) => (i: number) => t0 + i * dt;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const t = (x: number) => Math.round(L * x);
  return (
    <Bg>
      <BagRow ox={130} oy={330} at={BAG_AT(t(0.18), 7)} />
      <Say x={130} y={225} start={t(0.14)} size={72} weight={900}>2026 stickers</Say>
      <Pile x={1400} y={330} start={t(0.62)} />
      <Say x={1544} y={500} center start={t(0.7)} size={60} color={VIO}>26 left over</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={170} w={1680} start={-10} style={{ fontSize: 54, fontWeight: 600, lineHeight: 1.32, padding: '24px 36px' }}>
      For how many positive whole numbers <i>n</i> does <Mark on={w(scene, 2, 'two thousand')}>2026</Mark> leave a <Mark on={w(scene, 2, 'remainder of')}>remainder of 26</Mark> when <Mark on={w(scene, 2, 'divided by')}>
        divided by <i>n</i>
      </Mark>
      ?
    </Card>
    <Tag x={1530} y={385} start={w(scene, 1, 'AMC')} size={44}>AMC 8-style</Tag>
    <ChoiceRow x={430} y={480} items={CH} size={64} start={() => -10} pulse={(i) => w(scene, 3, ['A is', 'B is', 'C is', 'D is', 'and E'][i])} />
    <BagRow ox={520} oy={690} s={0.55} at={() => -20} />
    <Pile x={1180} y={690} start={-20} s={0.55} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1680} start={-10} style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>{Q}</Card>
    <ChoiceRow x={500} y={300} items={CH} size={44} start={() => -10} />
    <Say x={130} y={395} start={-10} size={56} weight={900}>2026 stickers</Say>
    <BagRow ox={130} oy={470} at={() => -20} />
    <Pile x={1400} y={470} start={-20} />
    <Tag x={400} y={650} start={w(scene, 0, 'n is')} size={52}>n = bag size</Tag>
    <Say x={1544} y={640} center start={w(scene, 0, 'Twenty-six stickers')} size={52} color={VIO}>26 left</Say>
    <Say x={1544} y={700} center start={w(scene, 0, 'they can')} size={48} color={VIO}>can't fill another bag</Say>
    <Tag x={120} y={735} start={at(scene, 1, 0.05)} size={50}>Count every bag size n that leaves exactly 26</Tag>
  </Bg>
);

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={-10} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Q}</Card>
    <ChoiceRow x={110} y={500} items={CH} size={44} start={() => -10} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={-10} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{VQ}</Card>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-packed ----------
const Sol1Packed: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const L4 = s(3, 0);
  const L5 = s(4, 0);
  const pm = ease(f, s(0, 0.12), 40);
  return (
    <Bg>
      <Vis b={L4}>
        <Say x={130} y={225} start={-10} end={s(1, 0.5)} size={72} weight={900}>2026 stickers</Say>
        <Say x={130} y={225} start={s(1, 0.5)} size={72} weight={900} color={OK}>2000 in full bags</Say>
        <BagRow ox={130} oy={310} at={() => -20} />
        <Pile x={1400} y={310 + 250 * pm} start={-20} />
        <Say x={1544} y={480} center start={-10} end={s(0, 0.3)} size={56} color={VIO}>26 left over</Say>
        <Say x={1544} y={725} center start={s(0, 0.6)} size={56} color={VIO}>26 set aside</Say>
        <Eq x={130} y={530} start={s(1, 0.12)} tex={'2026 - 26 = 2000'} size={80} />
        <Say x={130} y={650} start={s(2, 0.05)} size={52}>bag size splits 2000 evenly</Say>
        <Tag x={130} y={725} start={w(scene, 2, "It's a divisor")} size={52}>divisor of 2000</Tag>
      </Vis>
      <Vis b={L5}>
        <Tag x={250} y={190} start={w(scene, 3, 'ten')} color={AMB} size={60}>bag size 10</Tag>
        <Example ox={250} oy={400} pileAt={w(scene, 3, 'The twenty-six')} moveAt={w(scene, 3, 'make two')} twoAt={w(scene, 3, 'two more')} sixAt={w(scene, 3, 'with six')} />
        <Eq x={250} y={640} start={w(scene, 3, 'with six', -10)} tex={'26 = 10 + 10 + 6'} size={80} />
      </Vis>
      <Say x={960} y={290} center start={s(4, 0.04)} end={s(4, 0.52)} size={64}>leftover pile: smaller than one bag</Say>
      <RuleCard start={w(scene, 4, 'The bag size')} p={ease(f, s(4, 0.9), 26)} />
    </Bg>
  );
};

// ---------- sol1-pairs ----------
const PAIRS: [number, number][] = [[1, 2000], [2, 1000], [4, 500], [5, 400], [8, 250], [10, 200], [16, 125], [20, 100], [25, 80], [40, 50]];
const PAIR_PHRASE: [number, string][] = [[1, 'One and'], [1, 'Two and'], [1, 'Four and'], [1, 'Five and'], [2, 'Eight and'], [2, 'Ten and'], [2, 'Sixteen and'], [3, 'Twenty and'], [3, 'Twenty-five and'], [3, 'Forty and']];
const PairRow: React.FC<{ k: number; start: number; redAt: number; greenAt: number }> = ({ k, start, redAt, greenAt }) => {
  const f = useCurrentFrame();
  const [a, b] = PAIRS[k];
  const y = 182 + 60 * k;
  const o = ease(f, start, 10);
  const red = ease(f, redAt, 10);
  const grn = ease(f, greenAt, 10);
  const strike = ease(f, redAt + 4, 10);
  const both = k === 9;
  const slot = (x: number, wd: number, color: string, g: number, children: React.ReactNode, align: 'right' | 'left') => (
    <div style={{ position: 'absolute', left: x, top: y, width: wd, height: 56, boxSizing: 'border-box', borderRadius: 14, background: `rgba(33,196,93,${0.18 * g})`, border: g > 0.5 ? `4px solid ${OK}` : '4px solid transparent', display: 'flex', alignItems: 'center', justifyContent: align === 'right' ? 'flex-end' : 'flex-start', padding: '0 12px', fontSize: 50, fontWeight: 900, color }}>{children}</div>
  );
  return (
    <div style={{ opacity: o, transform: `translateX(${(1 - o) * -20}px)` }}>
      {slot(150, 190, red > 0.5 ? ERR : (both ? grn : 0) > 0.5 ? OK : C.ink, both ? grn : 0, <span style={{ position: 'relative' }}>{a}<span style={{ position: 'absolute', left: -6, right: -6, top: '52%', height: 6, borderRadius: 3, background: ERR, transform: `scaleX(${strike})`, transformOrigin: 'left' }} /></span>, 'right')}
      <div style={{ position: 'absolute', left: 352, top: y + 2, fontSize: 44, fontWeight: 800, color: C.muted }}>×</div>
      {slot(405, 190, grn > 0.5 ? OK : C.ink, grn, b, 'left')}
      <div style={{ position: 'absolute', left: 620, top: y + 12, fontSize: 34, fontWeight: 700, color: C.muted }}>= 2000</div>
    </div>
  );
};

const Sol1Pairs: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const L7 = s(6, 0);
  const small = w(scene, 5, 'the small number');
  const bigAt = w(scene, 6, 'Only their');
  const lastAt = w(scene, 6, 'In the last');
  const end7 = scene.lines[7].from;
  return (
    <Bg>
      <RuleCard start={-10} />
      <Say x={840} y={235} start={w(scene, 0, 'in pairs')} size={56} color={C.muted}>pairs that multiply to 2000</Say>
      {PAIRS.map((_, k) => (
        <PairRow key={k} k={k} start={w(scene, PAIR_PHRASE[k][0], PAIR_PHRASE[k][1])} redAt={k < 9 ? small + 6 * k : NEVER} greenAt={k < 9 ? bigAt + 5 * k : k === 9 ? lastAt + 8 : NEVER} />
      ))}
      <Vis a={w(scene, 4, 'After that')} b={s(4, 0.7)}>
        <div style={{ position: 'absolute', left: 150, top: 782, fontSize: 50, fontWeight: 900, color: C.muted, opacity: 0.5, width: 190, textAlign: 'right' }}>50</div>
        <div style={{ position: 'absolute', left: 352, top: 784, fontSize: 44, fontWeight: 800, color: C.muted, opacity: 0.5 }}>×</div>
        <div style={{ position: 'absolute', left: 417, top: 782, fontSize: 50, fontWeight: 900, color: C.muted, opacity: 0.5 }}>40</div>
        <Tag x={620} y={786} start={w(scene, 4, 'just flip')} color={C.muted} size={44}>repeat</Tag>
      </Vis>
      <Say x={840} y={330} start={w(scene, 4, 'So ten')} end={w(scene, 5, 'Now keep')} size={60} color={OK}>10 pairs make 20 divisors</Say>
      <Tag x={840} y={430} start={w(scene, 5, 'keep only')} size={56}>bigger than 26</Tag>
      <Tag x={840} y={520} start={w(scene, 5, 'In nine')} end={bigAt} color={ERR} size={52}>9 pairs: 25 or less</Tag>
      <Say x={840} y={520} start={w(scene, 6, "that's nine")} end={end7} size={80} color={OK}>9 survive</Say>
      <Tag x={760} y={722} start={lastAt + 6} color={OK} size={44}>both survive</Tag>
      <Eq x={800} y={590} start={s(7, 0.07)} end={s(7, 0.5)} tex={'9 + 2 ='} size={92} />
      <Eq x={800} y={590} start={s(7, 0.5)} tex={'9 + 2 = 11'} size={92} color={OK} />
      <Confetti x={1620} y={720} start={s(7, 0.8)} seed={7} />
      <Badge x={1620} y={720} start={s(7, 0.8)} text="11 — C" />
      <Chime at={s(7, 0.93)} />
    </Bg>
  );
};

// ---------- sol2-grid ----------
const GX = 850;
const GY = 240;
const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const ln = (i: number, fr: number) => scene.lines[i].from + fr;
  const colWords = ['one,', 'two,', 'four,', 'eight', 'sixteen'];
  const rowWords = ['one,', 'five,', 'twenty-five and', 'one hundred'];
  const L3 = s(2, 0);
  const red = (i: number, j: number) => {
    if (i === 0) return w(scene, 5, 'The whole top row', 5 * j);
    if (i === 1 && j < 3) return w(scene, 6, ['five, ten', 'ten and', 'and twenty'][j]);
    if (i === 2 && j === 0) return w(scene, 6, 'just twenty-five');
    return NEVER;
  };
  const rowChip = (i: number, at_: number, txt: string) => (
    <Say key={i} x={1628} y={GY + 100 + i * 110 + 20} start={at_} size={60} color={ERR} weight={900}>{txt}</Say>
  );
  const eleven = ln(7, 215);
  return (
    <Bg>
      <RuleCard start={-10} />
      <Vis b={L3}>
        <Eq x={130} y={200} start={w(scene, 0, 'Two thousand')} tex={'2000 ='} size={84} />
        <Eq x={520} y={200} center start={w(scene, 0, 'sixteen')} tex={'16'} size={84} color={C.blue} />
        <Eq x={785} y={200} center start={w(scene, 0, 'times')} tex={'\\times'} size={84} />
        <Eq x={1050} y={200} center start={w(scene, 0, 'one hundred')} tex={'125'} size={84} color={PINK} />
        {[0, 1, 2, 3].map((k) => <Tile key={k} x={299 + k * 114} y={340} p={2} size={100} start={w(scene, 0, 'four twos', 6 * k)} />)}
        {[0, 1, 2].map((k) => <Tile key={k} x={879 + k * 114} y={340} p={5} size={100} start={w(scene, 0, 'three fives', 6 * k)} />)}
        <Tag x={520} y={470} center color={C.blue} start={w(scene, 0, 'four twos', 18)} size={52}>four 2s</Tag>
        <Tag x={1050} y={470} center color={PINK} start={w(scene, 0, 'three fives', 14)} size={52}>three 5s</Tag>
        <Eq x={1330} y={350} start={w(scene, 0, 'three fives', 20)} tex={'2^4 \\times 5^3'} size={56} color={C.muted} />
        <Tag x={520} y={590} center color={C.blue} start={w(scene, 1, 'zero to four')} size={50}>0 to 4 twos</Tag>
        <Tag x={1050} y={590} center color={PINK} start={w(scene, 1, 'and zero')} size={50}>0 to 3 fives</Tag>
      </Vis>
      <DGrid
        cols={[1, 2, 4, 8, 16]}
        rows={[1, 5, 25, 125]}
        ox={GX}
        oy={GY}
        limit={26}
        head={(j) => w(scene, 2, colWords[j])}
        side={(i) => w(scene, 3, rowWords[i])}
        cell={(i, j) => s(4, 0.02 + 0.023 * (i * 5 + j))}
        red={red}
        green={(i, j) => ([1, 2, 4, 8, 16, 5, 10, 20, 25].includes([1, 5, 25, 125][i] * [1, 2, 4, 8, 16][j]) ? NEVER : eleven)}
      />
      <Eq x={130} y={250} start={s(4, 0.62)} tex={'5 \\times 4 = 20 \\text{ divisors}'} size={56} />
      <Tag x={130} y={380} start={w(scene, 5, 'twenty-six or less')} color={ERR} size={52}>26 or less</Tag>
      {rowChip(0, w(scene, 5, "that's five"), '5')}
      {rowChip(1, w(scene, 6, 'and twenty', 12), '3')}
      {rowChip(2, w(scene, 6, 'just twenty-five', 18), '1')}
      <Eq x={130} y={480} start={s(7, 0.04)} tex={'5 + 3 + 1 = 9'} size={72} />
      <Eq x={130} y={590} start={w(scene, 7, 'Twenty minus')} end={eleven} tex={'20 - 9 ='} size={88} />
      <Eq x={130} y={590} start={eleven} tex={'20 - 9 = 11'} size={88} color={OK} />
      <Chime at={ln(7, 262)} />
      <Tag x={130} y={730} start={w(scene, 8, 'built from')} color={VIO} size={48}>two primes → grid</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const GreenDots: React.FC<{ n?: number; y?: number }> = ({ n = 10, y = 380 }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <div key={i} style={{ position: 'absolute', left: 150 + i * 100, top: y, width: 80, height: 80, borderRadius: 40, background: OK }} />
    ))}
  </>
);
const Chip2000: React.FC<{ bad: number; good: number; y?: number }> = ({ bad, good, y = 372 }) => {
  const f = useCurrentFrame();
  const b = ease(f, bad, 8) * (1 - ease(f, good, 8));
  return (
    <div style={{ position: 'absolute', left: 1180, top: y, width: 200, height: 96, boxSizing: 'border-box', borderRadius: 24, background: b > 0.5 ? ERR : OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>
      <span style={{ position: 'relative' }}>
        2000
        <span style={{ position: 'absolute', left: -8, right: -8, top: '50%', height: 7, borderRadius: 4, background: '#fff', opacity: b }} />
      </span>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const lit1 = (i: number, j: number) => (i === 0 || (i === 1 && j < 3) || (i === 2 && j === 0) ? w(scene, 0, 'counted the small', 5 * (i * 5 + j) * 0.6) : NEVER);
  return (
    <Bg>
      {/* A */}
      <ChoiceChip x={150} y={180} letter="A" value={9} start={s(0, 0.05)} end={s(1, 0)} size={80} />
      <MiniGrid x={300} y={360} lit={lit1} end={s(1, 0)} />
      <Tag x={1000} y={520} color={ERR} start={w(scene, 0, 'the ones that fail')} end={s(1, 0)} size={60}>these fail</Tag>
      {/* B */}
      <ChoiceChip x={150} y={180} letter="B" value={10} start={s(1, 0.05)} end={s(2, 0)} size={80} />
      <Vis a={s(1, 0.02)} b={s(2, 0)}>
        <GreenDots />
        <Chip2000 bad={w(scene, 1, 'dropped')} good={w(scene, 1, 'But one bag')} />
        <Say x={1470} y={338} start={w(scene, 1, 'dropped', 12)} end={w(scene, 1, 'But one bag')} size={110} color={ERR} weight={900}>10</Say>
        <Eq x={200} y={560} start={w(scene, 1, 'But one bag')} tex={'2026 = 1 \\times 2000 + 26'} size={72} />
        <Bag x={1230} y={540} w={100} start={w(scene, 1, 'But one bag', 10)} />
        <Pile x={1380} y={555} start={w(scene, 1, 'with twenty-six')} s={0.6} />
        <MarkIcon ok x={1640} y={575} size={80} start={w(scene, 1, 'works', -14)} />
      </Vis>
      {/* D */}
      <ChoiceChip x={150} y={180} letter="D" value={12} start={s(2, 0.05)} end={s(4, 0)} size={80} />
      <Vis a={s(2, 0.02)} b={s(3, 0)}>
        <GreenDots />
        <Chip2000 bad={NEVER} good={-20} />
        <div style={{ position: 'absolute', left: 1410, top: 372, width: 130, height: 96, boxSizing: 'border-box', borderRadius: 24, background: ERR, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: ease(useCurrentFrame(), w(scene, 2, 'kept'), 10) }}>25</div>
        <Say x={1600} y={338} start={w(scene, 2, 'kept', 16)} size={110} color={ERR} weight={900}>12</Say>
      </Vis>
      <Vis a={s(3, 0.0)} b={s(4, 0)}>
        <Eq x={200} y={330} start={w(scene, 3, 'Eighty-one')} tex={'81 \\times 25 = 2025'} size={88} />
        <MarkIcon ok={false} x={1010} y={345} size={72} start={w(scene, 3, 'Out of')} />
        <Eq x={200} y={470} start={w(scene, 3, 'Out of')} tex={'2026 - 2025 = 1'} size={88} />
        <Tag x={200} y={620} start={w(scene, 3, 'just one')} size={56}>just 1 left</Tag>
      </Vis>
      {/* E */}
      <ChoiceChip x={150} y={180} letter="E" value={20} start={s(4, 0.05)} end={s(5, 0)} size={80} />
      <Vis a={s(4, 0.02)} b={s(5, 0)}>
        <MiniGrid x={300} y={360} lit={() => w(scene, 4, 'counted every')} />
        <Say x={1000} y={500} start={w(scene, 4, 'every divisor')} size={60} color={ERR}>every divisor of 2000</Say>
      </Vis>
      <Vis a={s(5, 0)} b={s(6, 0)}>
        <Tag x={250} y={230} start={s(5, 0.05)} color={AMB} size={60}>bag size 10</Tag>
        <Example ox={250} oy={400} pileAt={-20} moveAt={-30} twoAt={-20} sixAt={-20} />
        <Say x={250} y={650} start={w(scene, 5, 'But bags')} size={68} color={ERR}>6 left, not 26</Say>
        <MarkIcon ok={false} x={900} y={655} size={72} start={w(scene, 5, 'not twenty-six')} />
      </Vis>
      <Card x={300} y={330} w={1320} start={w(scene, 6, 'So always')} style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.5, padding: '26px 40px' }}>
        <div style={{ opacity: ease(useCurrentFrame(), w(scene, 6, 'subtract'), 10) }}><span style={{ color: OK }}>1.</span> Subtract the remainder.</div>
        <div style={{ opacity: ease(useCurrentFrame(), w(scene, 6, 'then keep'), 10) }}><span style={{ color: VIO }}>2.</span> Keep divisors bigger than it.</div>
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={200} y={190} w={1520} start={-10} style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.3, padding: '24px 40px' }}>
      <b>520</b> pencils go into equal boxes, with <b>20</b> left over.
    </Card>
    <BagRow ox={260} oy={430} at={BAG_AT(w(scene, 0, 'equal boxes') - 8, 6)} n={6} boxes />
    <Pile x={1380} y={450} start={w(scene, 0, 'with twenty')} rows={[7, 7, 6]} />
    <Say x={1506} y={580} center start={w(scene, 0, 'with twenty', 10)} size={56} color={VIO}>20 left over</Say>
    <Say x={200} y={740} start={at(scene, 1, 0.05)} size={64}>How many box sizes could there be?</Say>
  </Bg>
);

// ---------- variant-answer ----------
const VGX = 1150;
const VGY = 240;
const VA: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const ln = (i: number, fr: number) => scene.lines[i].from + fr;
  const L3 = s(2, 0);
  const L6 = s(5, 0);
  const smallOrder = [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]];
  const red = (i: number, j: number) => {
    const k = smallOrder.findIndex(([a, b]) => a === i && b === j);
    return k < 0 ? NEVER : s(3, 0.4 + 0.075 * k);
  };
  const pulses = [88, 142, 185, 222, 300, 350];
  const green = (i: number, j: number) => {
    const order = [[2, 0], [2, 1], [2, 2], [3, 0], [3, 1], [3, 2]];
    const k = order.findIndex(([a, b]) => a === i && b === j);
    return k < 0 ? NEVER : ln(5, pulses[k]);
  };
  return (
    <Bg>
      <Vis b={L3}>
        <Eq x={120} y={190} start={w(scene, 0, 'Five hundred twenty')} tex={'520 - 20 = 500'} size={84} />
        <Eq x={120} y={310} start={w(scene, 1, 'Five hundred is', 8)} tex={'500 = 4 \\times 125'} size={84} />
        {[0, 1].map((k) => <Tile key={k} x={150 + k * 100} y={440} p={2} size={90} start={w(scene, 1, 'two twos', 6 * k)} />)}
        {[0, 1, 2].map((k) => <Tile key={k} x={400 + k * 100} y={440} p={5} size={90} start={w(scene, 1, 'three fives', 6 * k)} />)}
        <Tag x={200} y={550} center color={C.blue} start={w(scene, 1, 'two twos', 12)} size={50}>two 2s</Tag>
        <Tag x={500} y={550} center color={PINK} start={w(scene, 1, 'three fives', 12)} size={50}>three 5s</Tag>
      </Vis>
      <DGrid
        cols={[1, 2, 4]}
        rows={[1, 5, 25, 125]}
        ox={VGX}
        oy={VGY}
        limit={20}
        end={undefined}
        head={(j) => w(scene, 2, ['one, two', 'two and', 'four across'][j])}
        side={(i) => w(scene, 2, ['One, five', 'five,', 'twenty-five and', 'one hundred twenty-five down'][i], i === 1 ? 14 : 0)}
        cell={(i, j) => w(scene, 2, 'Three times', 3 * (i * 3 + j))}
        red={red}
        green={green}
      />
      <Vis a={L3} b={L6}>
        <Eq x={110} y={250} start={w(scene, 2, 'Three times', 28)} tex={'3 \\times 4 = 12 \\text{ divisors}'} size={60} />
        <Tag x={110} y={370} start={w(scene, 3, 'twenty or less')} color={ERR} size={52}>20 or less</Tag>
        <Tag x={110} y={470} start={w(scene, 3, 'Six small')} color={ERR} size={56}>6 small</Tag>
        <Vis a={w(scene, 4, 'Yes')}>
          <div style={{ position: 'absolute', left: VGX + 300, top: VGY + 210, width: 150, height: 110, boxSizing: 'border-box', borderRadius: 18, border: `8px solid ${VIO}` }} />
        </Vis>
        <Card x={110} y={590} w={780} start={w(scene, 4, 'Twenty leftover')} color={VIO} style={{ fontSize: 50, fontWeight: 800, padding: '14px 26px' }}>20 pencils fill 1 more box</Card>
      </Vis>
      <Eq x={110} y={250} start={L6 + 6} end={ln(5, 62)} tex={'12 - 6 ='} size={92} />
      <Eq x={110} y={250} start={ln(5, 62)} tex={'12 - 6 = 6'} size={92} color={OK} />
      <Confetti x={450} y={650} start={ln(5, 386)} seed={11} />
      <Badge x={450} y={650} start={ln(5, 386)} text="6" />
      <Chime at={ln(5, 386)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={260} y={240} w={1400} start={w(scene, 0, 'subtract')} color={OK} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', padding: '24px 30px' }}>
      Subtract the remainder: what's left splits evenly
    </Card>
    <Card x={260} y={500} w={1400} start={at(scene, 1, 0.08)} color={VIO} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.3, textAlign: 'center', padding: '24px 30px' }}>
      Count divisors bigger than the remainder
    </Card>
    <Say x={960} y={700} center start={at(scene, 1, 0.55)} size={50} color={C.muted}>leftovers can't fill another group</Say>
    <SignOff start={at(scene, 2, 0.1)} text="Check your leftovers!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-packed': Sol1Packed,
  'sol1-pairs': Sol1Pairs,
  'sol2-grid': Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: 2026 stickers, bags, and a pile of 26 ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a"><span style={{ color: VIO }}>26</span> Left</span>, <span key="b" style={{ color: ERR }}>Over?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <text x={340} y={90} textAnchor="middle" fontSize={110} fontWeight={900} fill={C.ink}>2026</text>
      <text x={340} y={150} textAnchor="middle" fontSize={50} fontWeight={800} fill={C.muted}>stickers</text>
      {[0, 1, 2, 3].map((k) => (
        <g key={k} transform={`translate(${25 + k * 160} 195) scale(1.4)`}>
          <path d="M20 32 Q8 48 7 84 Q8 114 50 116 Q92 114 93 84 Q92 48 80 32 Z" fill={AMB} />
          <path d="M32 12 L68 12 L80 32 L20 32 Z" fill="#d68100" />
          <rect x={30} y={30} width={40} height={6} rx={3} fill="#a86400" />
        </g>
      ))}
      {[7, 7, 6, 6].flatMap((n, r) => Array.from({ length: n }, (_, c) => <circle key={`${r}-${c}`} cx={40 + (7 - n) * 19 + c * 38} cy={420 + r * 38} r={16} fill={VIO} />))}
      <text x={330} y={520} fontSize={90} fontWeight={900} fill={VIO}>26</text>
      <rect x={480} y={430} width={190} height={80} rx={40} fill={C.card} stroke={C.muted} strokeWidth={6} />
      <text x={575} y={483} textAnchor="middle" fontSize={36} fontWeight={900} fill={C.muted}>? per bag</text>
    </svg>
  </ThumbFrame>
);
