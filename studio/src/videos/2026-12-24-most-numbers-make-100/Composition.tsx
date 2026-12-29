import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { CHIME, Brace, Card, Chip, ERR, Eq, GRN, MarkIcon, OK, SLUG, Say, Stairs, Strip, TICK, Tag, VIO, Vis } from './parts';
import WORDS from './words.json';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const INF = 1e9;
const CH = [5, 7, 8, 9, 10];

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const Chs: React.FC<{ y: number; start: (i: number) => number; x?: number; w?: number }> = ({ y, start, x = 0, w = 1920 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, width: w, top: y, display: 'flex', justifyContent: 'center', gap: 22 }}>
      {CH.map((c, i) => (
        <div key={i} style={{ opacity: ease(f, start(i), 10), transform: `translateY(${(1 - ease(f, start(i), 10)) * 14}px)`, background: C.card, borderRadius: 18, padding: '10px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const Q = <>The number 100 is written as a sum of consecutive positive integers using as many numbers as possible. How many numbers are used?</>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t0 = wf(scene, 0, 'numbers');
  return (
    <Bg>
      <Say x={960} y={130} center start={wf(scene, 0, 'one hundred') - 6} size={250} color={GRN} weight={900}>100</Say>
      <Strip x={150} y={540} n={14} start={t0} tileAt={(i) => t0 + i * 3} />
      <Say x={1680} y={520} start={t0 + 42} size={90} color={C.muted}>…</Say>
      <Say x={960} y={720} center start={wf(scene, 0, 'how many')} size={72} color={VIO}>How many can join?</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={170} w={1680} start={0} style={{ fontSize: 54, fontWeight: 600, lineHeight: 1.32, padding: '24px 36px' }}>
      The number <Mark on={wf(scene, 0, 'one hundred')}>100</Mark> is written as a sum of <Mark on={wf(scene, 0, 'consecutive')}>consecutive positive integers</Mark>{' '}
      using <Mark on={wf(scene, 1, 'as many')}>as many numbers as possible</Mark>. How many numbers are used?
    </Card>
    <Chs y={560} start={(i) => 40 + 6 * i} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={145} w={1680} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>{Q}</Card>
    <Chs y={335} start={() => 0} />
    <Strip x={170} y={475} n={3} tw={130} th={110} start={wf(scene, 1, 'seven')} tileAt={(i) => wf(scene, 1, ['seven', 'eight', 'nine'][i], -8)} labels={{ 0: 7, 1: 8, 2: 9 }} labelAt={{ 0: wf(scene, 1, 'seven'), 1: wf(scene, 1, 'eight'), 2: wf(scene, 1, 'nine') }} />
    <Say x={640} y={455} start={wf(scene, 1, 'consecutive')} size={54} color={VIO}>consecutive = in a row</Say>
    <Say x={640} y={530} start={wf(scene, 1, 'positive')} size={54}>positive = each number is 1 or more</Say>
    <Card x={160} y={660} w={1600} start={wf(scene, 2, 'longest', -8)} color={GRN} style={{ fontSize: 56, fontWeight: 700, textAlign: 'center', padding: '12px 24px' }}>
      <b style={{ color: GRN }}>LONGEST</b> run that adds to 100
    </Card>
  </Bg>
);

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Q}</Card>
    <Chs y={560} x={120} w={1020} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1500} y={555} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1020} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      Write 63 as a sum of consecutive positive integers using as many numbers as possible. How many numbers are used?
    </Card>
    <Countdown scene={scene} seconds={5} x={1500} y={555} tick={TICK} />
  </Bg>
);

// ---------- middle ----------
const Middle: SceneComponent = ({ scene }) => {
  const h3 = at(scene, 3, 0);
  const h4 = at(scene, 4, 0);
  const g5 = wf(scene, 5, 'below');
  const s5 = wf(scene, 5, 'middle'); // "5 works!" stays up until here
  const s6 = wf(scene, 6, 'odd');
  return (
    <Bg>
      <Say x={960} y={135} center start={wf(scene, 0, 'middle')} end={wf(scene, 1, 'their')} size={64} color={VIO}>look at the middle</Say>
      <Vis b={h3}>
        <Strip x={757} y={250} n={3} tw={130} th={110} start={0} tileAt={(i) => 4 + i * 4} labels={{ 0: 3, 1: 4, 2: 5 }} labelAt={{ 0: wf(scene, 1, 'three'), 1: wf(scene, 1, 'four'), 2: wf(scene, 1, 'five') }} green={[1]} greenAt={wf(scene, 0, 'middle')} />
        <Eq x={960} y={410} center start={wf(scene, 1, 'four', 0, 1)} tex="3 + 4 + 5 = 3 \times 4" size={64} />
        <Card x={430} y={540} w={1060} start={wf(scene, 2, 'sum')} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center' }}>
          odd count: sum = count × middle
        </Card>
      </Vis>
      <Vis a={h3} b={s6}>
        <Say x={960} y={170} center start={wf(scene, 3, 'divides')} size={58}>an odd count must divide 100</Say>
        {['1', '5', '25'].map((t, k) => (
          <Chip key={t} x={720 + k * 180} y={270} start={wf(scene, 3, ['one', 'five', 'twenty-five'][k], 0, k === 0 ? 1 : 0)} text={t} hiAt={t === '5' ? wf(scene, 4, 'five', 0, 1) : undefined} hiColor={GRN} badAt={t === '25' ? g5 : undefined} />
        ))}
      </Vis>
      <Vis a={h4} b={s5}>
        <Eq x={960} y={390} center start={wf(scene, 4, 'twenty')} tex="\dfrac{100}{5} = 20" size={60} />
        <Strip x={619} y={570} n={5} tw={130} th={110} start={wf(scene, 4, 'five')} tileAt={(i) => wf(scene, 4, ['eighteen', 'eighteen', 'twenty', 'twenty-two', 'twenty-two'][i], i === 1 ? 12 : i === 3 ? 0 : -6)} labels={{ 0: 18, 1: 19, 2: 20, 3: 21, 4: 22 }} labelAt={{ 0: wf(scene, 4, 'eighteen'), 1: wf(scene, 4, 'through'), 2: wf(scene, 4, 'twenty'), 3: wf(scene, 4, 'twenty-two', -6), 4: wf(scene, 4, 'twenty-two') }} green={[2]} greenAt={wf(scene, 4, 'twenty')} />
        <MarkIcon ok size={54} x={807} y={727} start={wf(scene, 4, 'works')} />
        <Say x={881} y={715} start={wf(scene, 4, 'works')} size={56} color={OK}>5 works!</Say>
      </Vis>
      <Vis a={s5} b={s6}>
        <Eq x={600} y={390} center start={wf(scene, 5, 'four', -8)} tex="\dfrac{100}{25} = 4" size={60} />
        <Strip x={212} y={640} n={25} tw={56} th={80} gap={4} start={s5} tileAt={() => s5} labels={{ 12: 4 }} labelAt={{ 12: wf(scene, 5, 'four') }} green={[12]} greenAt={wf(scene, 5, 'four')} numSize={48} red={[0, 1, 2, 3, 4, 5, 6, 7, 8]} redAt={g5} />
        <Brace x={212} y={640} from={0} to={11} tw={56} gap={4} up label="12" start={wf(scene, 5, 'twelve')} />
        <Brace x={212} y={640} from={13} to={24} tw={56} gap={4} up label="12" start={wf(scene, 5, 'each')} />
        <Eq x={1280} y={425} center start={wf(scene, 5, 'minus', -10)} tex="4 - 12 < 1" size={60} color={ERR} />
        <MarkIcon ok={false} size={54} x={1480} y={437} start={g5} />
      </Vis>
      <Card x={560} y={240} w={800} start={s6 + 4} color={GRN} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center' }}>best odd count: <span style={{ color: GRN }}>5</span></Card>
      <Card x={560} y={420} w={800} start={wf(scene, 6, 'even')} color={VIO} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center' }}>even count: <span style={{ color: VIO }}>?</span></Card>
    </Bg>
  );
};

// ---------- pairs ----------
const PX0 = 100;
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h4 = at(scene, 4, 0);
  const h7 = at(scene, 7, 0);
  const h8 = at(scene, 8, 0);
  const ptx = (i: number) => PX0 + i * 144 + 68;
  const vis = [0, 1, 2, 9, 10, 11];
  const tileT: Record<number, number> = { 0: wf(scene, 0, 'first'), 11: wf(scene, 0, 'last'), 1: wf(scene, 0, 'keep'), 10: wf(scene, 0, 'keep'), 2: wf(scene, 0, 'inward', -10), 9: wf(scene, 0, 'inward', -10) };
  const row = (a: number): React.CSSProperties => ({ opacity: ease(f, a, 10), height: 76, display: 'flex', alignItems: 'center', gap: 28, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', transform: `translateX(${(1 - ease(f, a, 10)) * 20}px)` });
  const r1 = wf(scene, 6, 'worse');
  const eight = wf(scene, 7, 'eight');
  const end7 = lineEnd(scene, 7);
  return (
    <Bg>
      <Vis b={h4}>
        <Strip
          x={PX0} y={620} n={12} tw={136} start={tileT[0]} tileAt={(i) => (vis.includes(i) ? tileT[i] : INF)} numSize={48}
          labels={{ 0: 'odd', 1: 'even', 2: 'odd', 11: 'even' }} labelAt={{ 0: wf(scene, 2, 'odd'), 1: wf(scene, 2, 'even'), 2: wf(scene, 2, 'odd', 0, 1), 11: wf(scene, 2, 'even', 0, 3) }}
          arcs={[
            { i: 0, a: wf(scene, 0, 'last', 6) },
            { i: 1, a: wf(scene, 0, 'pairing') },
            { i: 2, a: wf(scene, 0, 'inward') },
          ]}
        />
        <Say x={960} y={600} center start={tileT[1]} size={80} color={C.muted}>…</Say>
        <Tag x={330} y={135} start={wf(scene, 0, 'no')} end={at(scene, 3, 0)}>even count: no middle</Tag>
        <Tag x={ptx(1)} y={735} center start={wf(scene, 1, 'up')} end={at(scene, 2, 0)}>+1</Tag>
        <Tag x={ptx(10)} y={735} center start={wf(scene, 1, 'down')} end={at(scene, 2, 0)}>−1</Tag>
        <Tag x={960} y={480} center start={wf(scene, 1, 'same')} end={at(scene, 3, 0)} color={GRN}>same sum</Tag>
        <Eq x={330} y={145} start={wf(scene, 3, 'odd')} tex="\text{odd} + \text{even} = \text{odd}" size={56} />
        <Card x={1130} y={135} w={700} start={wf(scene, 3, 'pairs')} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', padding: '12px 14px' }}>
          pairs × pair sum = 100
        </Card>
      </Vis>
      <Vis a={h4} b={h8}>
        <Card x={150} y={150} w={1240} start={wf(scene, 4, 'the')} style={{ padding: '14px 40px' }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: GRN, height: 66 }}>pairs × pair sum = 100</div>
          <div style={{ display: 'flex', gap: 28, fontSize: 48, fontWeight: 800, color: C.muted, height: 60 }}>
            <div style={{ width: 220 }}>pair sum</div>
            <div style={{ width: 370 }}>pairs</div>
            <div>numbers</div>
          </div>
          <div style={row(wf(scene, 4, 'twenty-five'))}>
            <div style={{ width: 220 }}>25</div>
            <div style={{ width: 370, opacity: ease(f, wf(scene, 6, 'four'), 10), color: C.ink }}>100 ÷ 25 = 4</div>
            <div style={{ color: end7 > f ? VIO : OK, opacity: ease(f, wf(scene, 6, 'longest'), 10) }}>
              {f < eight ? '→ numbers: ?' : '→ 8 numbers'}
            </div>
          </div>
          <div style={row(wf(scene, 4, 'five', 0, 1))}>
            <div style={{ width: 220 }}>5</div>
            <div style={{ width: 370, opacity: ease(f, wf(scene, 5, 'twenty'), 10) }}>100 ÷ 5 = 20</div>
            <div style={{ color: ERR, opacity: ease(f, wf(scene, 5, 'forty'), 10) }}>→ 40 numbers</div>
            <MarkIcon ok={false} size={50} start={wf(scene, 5, 'forty', 14)} />
          </div>
          <div style={{ ...row(wf(scene, 4, 'one', 0, 1)), color: f >= r1 ? C.muted : C.ink, textDecoration: f >= r1 ? 'line-through' : undefined }}>
            <div style={{ width: 220 }}>1</div>
            {f >= r1 && <MarkIcon ok={false} size={50} start={r1} />}
          </div>
        </Card>
        <Card x={150} y={590} w={1240} start={wf(scene, 5, 'last')} color={ERR} style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 48, fontWeight: 800, padding: '14px 24px', opacity: ease(f, wf(scene, 5, 'last'), 10) * (1 - ease(f, at(scene, 6, 0), 8)) }}>
          <MarkIcon ok={false} size={50} start={wf(scene, 5, 'last', 6)} />
          last number is at least 40, way over 5
        </Card>
      </Vis>
      <Vis a={h8}>
        <Strip
          x={200} y={620} n={8} tw={110} th={96} start={wf(scene, 8, 'middle')}
          tileAt={(i) => (i === 3 || i === 4 ? wf(scene, 8, 'middle') : i === 2 || i === 5 ? wf(scene, 8, 'three') : i === 1 || i === 6 ? wf(scene, 8, 'more') : wf(scene, 8, 'each'))}
          labels={{ 3: 12, 4: 13, 0: 9, 1: 10, 2: 11, 5: 14, 6: 15, 7: 16 }}
          labelAt={{ 3: wf(scene, 8, 'twelve'), 4: wf(scene, 8, 'thirteen'), 0: wf(scene, 8, 'nine'), 1: wf(scene, 8, 'nine', 8), 2: wf(scene, 8, 'nine', 16), 5: wf(scene, 8, 'through', -6), 6: wf(scene, 8, 'through'), 7: wf(scene, 8, 'sixteen') }}
          arcs={[
            { i: 3, a: wf(scene, 8, 'thirteen'), label: '25' }, { i: 2, a: wf(scene, 8, 'three'), label: '25' },
            { i: 1, a: wf(scene, 8, 'more'), label: '25' }, { i: 0, a: wf(scene, 8, 'each'), label: '25' },
          ]}
        />
        <Tag x={1100} y={735} start={wf(scene, 8, 'three')}>3 more each way</Tag>
      </Vis>
      <Confetti x={1660} y={330} start={end7} seed={7} />
      <Answer x={1660} y={330} value="8" start={end7} chime={CHIME} />
      <Tag x={1660} y={490} center start={end7} color={GRN}>Choice C</Tag>
    </Bg>
  );
};

// ---------- stairs ----------
const SX = 1090;
/** steps, blocks they hold, blocks left of 100, line and phrase that speak the leftover */
const ROWS: [number, number, number, number, string][] = [
  [13, 91, 9, 3, 'nine'],
  [12, 78, 22, 4, 'twenty-two'],
  [11, 66, 34, 4, 'thirty-four'],
  [10, 55, 45, 4, 'forty-five'],
  [9, 45, 55, 4, 'fifty-five'],
  [8, 36, 64, 6, 'sixty-four'],
];
const Stairs2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = wf(scene, 2, 'higher'); // "105 > 100" stays up until here
  const l3 = at(scene, 3, 0);
  const l4 = at(scene, 4, 0);
  const rowS = (a: number): React.CSSProperties => ({ opacity: ease(f, a, 10), display: 'flex', alignItems: 'center', gap: 20, height: 64, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' });
  const appear = (i: number) => (i === 1 ? wf(scene, 0, 'one') : i === 2 ? wf(scene, 0, 'two') : i === 3 ? wf(scene, 0, 'three') : i === 13 ? wf(scene, 1, 'thirteen') : i === 14 ? wf(scene, 1, 'one more') : wf(scene, 1, 'one') + 2 * (i - 4));
  const gone = (i: number) => (i === 14 ? wf(scene, 2, 'thirteen') : i === 13 ? wf(scene, 4, 'twelve') : i === 12 ? wf(scene, 4, 'eleven') : i === 11 ? wf(scene, 4, 'ten') : i === 10 ? wf(scene, 4, 'nine') : i === 9 ? wf(scene, 6, 'eight') : undefined);
  const lifts8 = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => ({ a: wf(scene, 6, 'exactly') + 10 * k }));
  return (
    <Bg>
      <Stairs
        n={14}
        x0={48}
        colW={72}
        appear={appear}
        gone={gone}
        lifts={[{ a: wf(scene, 2, 'lift'), b: l3 }, { a: wf(scene, 3, 'but'), b: l4, fill: 9 }, ...lifts8]}
      />
      <Say x={SX} y={280} start={wf(scene, 0, 'another')} end={at(scene, 1, 0)} size={56}>goal: exactly 100 blocks</Say>
      <Tag x={SX} y={170} start={wf(scene, 0, 'smallest')} end={at(scene, 1, 0)}>smallest run = staircase</Tag>
      <Eq x={SX} y={170} start={wf(scene, 1, 'ninety-one')} end={l2} tex="1 + 2 + \cdots + 13 = 91" size={56} />
      <Eq x={SX} y={270} start={wf(scene, 1, 'hundred')} end={l2} tex="91 + 14 = 105" size={56} />
      <Eq x={SX} y={370} start={wf(scene, 1, 'too')} end={l2} tex="105 > 100" size={56} color={ERR} />
      <Tag x={SX} y={170} start={wf(scene, 2, 'lift')} end={at(scene, 3, 0)}>lift every step</Tag>
      <Card x={SX} y={150} w={760} start={wf(scene, 3, 'nine') - 4} style={{ padding: '10px 30px' }}>
        <div style={{ display: 'flex', gap: 20, fontSize: 48, fontWeight: 800, color: C.muted, height: 60, alignItems: 'center' }}>
          <div style={{ width: 170 }}>steps</div>
          <div style={{ width: 170 }}>hold</div>
          <div>leaves</div>
        </div>
        {ROWS.map(([n, hold, left, line, w], k) => {
          const bad = line === 3 ? wf(scene, 3, 'fails') : wf(scene, 5, 'fail', (k - 1) * 4);
          const ok = line === 6;
          return (
            <div key={n} style={{ ...rowS(line === 6 ? wf(scene, 6, 'thirty-six', -6) : wf(scene, line, w, -12)), color: ok ? (f >= wf(scene, 6, 'wins') ? OK : C.ink) : f >= bad ? ERR : C.ink }}>
              <div style={{ width: 170 }}>{n}</div>
              <div style={{ width: 170 }}>{hold}</div>
              <div style={{ width: 120, opacity: ease(f, wf(scene, line, w, -6), 8) }}>{left}</div>
              <MarkIcon ok={ok} size={50} start={ok ? wf(scene, 6, 'wins') : bad} />
            </div>
          );
        })}
      </Card>
      <Say x={SX} y={635} start={wf(scene, 6, 'exactly')} size={56} color={VIO}>8 lifts × 8 steps = 64</Say>
      <Tag x={SX} y={725} start={wf(scene, 7, 'small')} color={GRN}>small total</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const Head: React.FC<{ letter: string; v: string; a: number; b?: number; x?: number }> = ({ letter, v, a, b, x = 190 }) => (
  <Say x={x} y={175} start={a} end={b} size={68}>
    <span style={{ color: ERR }}>{letter}</span>
    <span style={{ color: C.muted }}> · </span>
    {v}
  </Say>
);
const Traps: SceneComponent = ({ scene }) => {
  const a1 = wf(scene, 1, 'd'); // each result stays about 2 s, so the switch comes inside the next line
  const a2 = wf(scene, 2, 'would');
  const nb = wf(scene, 1, 'neither');
  return (
    <Bg>
      <Card x={120} y={150} w={1680} start={0} style={{ height: 640 }}>{null}</Card>
      <Head letter="A" v="5" a={4} b={a1} />
      <Vis b={a1}>
        <Strip x={250} y={400} n={5} tw={130} th={110} start={wf(scene, 0, 'first')} tileAt={(i) => wf(scene, 0, 'first', i * 4)} labels={{ 0: 18, 1: 19, 2: 20, 3: 21, 4: 22 }} labelAt={{ 0: wf(scene, 0, 'eighteen'), 1: wf(scene, 0, 'eighteen', 8), 2: wf(scene, 0, 'eighteen', 12), 3: wf(scene, 0, 'twenty-two', -6), 4: wf(scene, 0, 'twenty-two') }} green={[2]} greenAt={wf(scene, 0, 'twenty-two')} />
        <MarkIcon ok size={56} x={1000} y={425} start={wf(scene, 0, 'twenty-two', 20)} />
        <Say x={1080} y={425} start={wf(scene, 0, 'twenty-two', 20)} size={56} color={OK}>works</Say>
        <Tag x={250} y={600} start={wf(scene, 0, 'longer')} color={ERR}>not the longest</Tag>
      </Vis>
      <Vis a={a1} b={a2}>
        <Eq x={190} y={330} start={wf(scene, 1, 'divide')} tex="100 \div 7 \text{ leaves } 2" size={60} />
        <Eq x={190} y={450} start={wf(scene, 1, 'divide', 24)} tex="100 \div 9 \text{ leaves } 1" size={60} />
        <MarkIcon ok={false} size={56} x={900} y={338} start={nb} />
        <MarkIcon ok={false} size={56} x={900} y={458} start={nb + 8} />
        <Tag x={190} y={600} start={wf(scene, 1, 'are')} color={VIO}>7 and 9 are odd</Tag>
      </Vis>
      <Head letter="B" v="7" a={a1} b={a2} />
      <Head letter="D" v="9" a={a1} b={a2} x={650} />
      <Head letter="E" v="10" a={wf(scene, 2, 'e')} x={1200} />
      <Strip x={190} y={600} n={10} tw={90} th={90} gap={6} start={wf(scene, 2, 'ten')} tileAt={(i) => (i < 5 ? wf(scene, 2, 'five') + i * 3 : wf(scene, 2, 'five') + 15 + (i - 5) * 3)} arcBase={50} arcStep={42}
        arcs={[0, 1, 2, 3, 4].map((i) => ({ i, a: wf(scene, 2, 'pairs') + 4 * i }))} />
      <Say x={1200} y={300} start={wf(scene, 2, 'twenty')} size={56}>100 ÷ 5 = 20 each</Say>
      <Say x={1200} y={400} start={wf(scene, 2, 'but')} size={56} color={ERR}>20 is even</Say>
      <MarkIcon ok={false} size={56} x={1500} y={408} start={wf(scene, 2, 'odd')} />
      <Tag x={1200} y={500} start={wf(scene, 2, 'must')} color={VIO}>pair sum must be odd</Tag>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={240} w={1600} start={wf(scene, 0, 'write', -4)} style={{ fontSize: 62, fontWeight: 700, lineHeight: 1.3, padding: '28px 44px' }}>
      Write <Mark on={wf(scene, 0, 'sixty-three')}>63</Mark> as a sum of consecutive positive integers,
    </Card>
    <Card x={160} y={480} w={1600} start={wf(scene, 1, 'using')} style={{ fontSize: 62, fontWeight: 700, lineHeight: 1.3, padding: '28px 44px' }}>
      using <Mark on={wf(scene, 1, 'as many')}>as many numbers as possible</Mark>. How many numbers are used this time?
    </Card>
  </Bg>
);

// ---------- variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const h1 = at(scene, 1, 0);
  const h2 = wf(scene, 2, 'the'); // "not whole" stays up until here
  const h3 = at(scene, 3, 0);
  const wTen = wf(scene, 0, 'ten');
  const end4 = lineEnd(scene, 4);
  const nine = wf(scene, 4, 'nine');
  return (
    <Bg>
      <Vis b={h1}>
        <Stairs n={11} x0={48} colW={72} appear={(i) => wf(scene, 0, 'one') + (i - 1) * 2} gone={(i) => (i === 11 ? wTen : undefined)} />
        <Eq x={1000} y={170} start={wf(scene, 0, 'sixty-six')} end={h1} tex="1 + 2 + \cdots + 11 = 66" size={56} />
        <Eq x={1000} y={270} start={wf(scene, 0, 'too')} end={h1} tex="66 > 63" size={56} color={ERR} />
        <Tag x={1000} y={370} start={wTen} color={GRN}>at most 10 numbers</Tag>
      </Vis>
      <Vis a={h1} b={h2}>
        <Strip x={190} y={620} n={10} tw={90} th={90} gap={6} start={wf(scene, 1, 'ten')} arcBase={50} arcStep={42} arcs={[0, 1, 2, 3, 4].map((i) => ({ i, a: wf(scene, 1, 'five') + 4 * i }))} />
        <Tag x={190} y={290} start={wf(scene, 1, 'five')}>5 pairs</Tag>
        <Eq x={190} y={170} start={wf(scene, 1, 'sixty-three')} tex="63 \div 5" size={60} color={ERR} />
        <MarkIcon ok={false} size={56} x={510} y={178} start={wf(scene, 1, 'so')} />
        <Say x={590} y={168} start={wf(scene, 1, 'so')} size={56} color={ERR}>not whole</Say>
      </Vis>
      <Vis a={h2} b={h3}>
        <Tag x={960} y={150} center start={wf(scene, 2, 'odd')}>odd count</Tag>
        <Eq x={960} y={250} center start={wf(scene, 2, 'sixty-three')} tex="\text{count} \times \text{middle} = 63" size={64} />
      </Vis>
      <Eq x={960} y={350} center start={wf(scene, 2, 'seven', -8)} end={nine} tex="? \times 7 = 63" size={72} color={GRN} />
      <Eq x={960} y={350} center start={nine} tex="9 \times 7 = 63" size={72} color={GRN} />
      <Vis a={h3}>
        <Strip x={433} y={560} n={9} tw={110} th={96} start={wf(scene, 3, 'four')}
          tileAt={(i) => (i === 4 ? wf(scene, 3, 'go', -8) : i === 3 || i === 5 ? wf(scene, 3, 'each') : i === 2 || i === 6 ? wf(scene, 3, 'way') : wf(scene, 3, 'three', -8))}
          labels={{ 0: 3, 1: 4, 2: 5, 3: 6, 4: 7, 5: 8, 6: 9, 7: 10, 8: 11 }}
          labelAt={{ 4: wf(scene, 3, 'go', -8), 0: wf(scene, 3, 'three'), 1: wf(scene, 3, 'three', 6), 2: wf(scene, 3, 'three', 12), 3: wf(scene, 3, 'through', 6), 5: wf(scene, 3, 'through', 12), 6: wf(scene, 3, 'through', 18), 7: wf(scene, 3, 'through', 24), 8: wf(scene, 3, 'eleven') }}
          green={[4]} greenAt={wf(scene, 3, 'go', -8)} />
        <Brace x={433} y={560} from={0} to={3} tw={110} up label="4" start={wf(scene, 3, 'four')} />
        <Brace x={433} y={560} from={5} to={8} tw={110} up label="4" start={wf(scene, 3, 'each')} />
        <MarkIcon ok size={56} x={560} y={730} start={wf(scene, 3, 'positive')} />
        <Say x={640} y={730} start={wf(scene, 3, 'positive')} size={56} color={OK}>every number is positive</Say>
        <Confetti x={1660} y={330} start={end4} seed={11} />
        <Answer x={1660} y={330} value="9" start={end4} chime={CHIME} />
        <Say x={1660} y={475} center start={nine} size={52}>9 numbers</Say>
      </Vis>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={180} w={780} start={wf(scene, 0, 'odd')} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
      <div style={{ color: VIO }}>odd count</div>sum = count × middle
    </Card>
    <Card x={1020} y={180} w={780} start={wf(scene, 0, 'pairs')} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
      <div style={{ color: VIO }}>even count</div>sum = pairs × odd pair sum
    </Card>
    <Tag x={960} y={500} center start={wf(scene, 1, 'smallest')} color={GRN}>smallest number: at least 1</Tag>
    <SignOff start={wf(scene, 2, 'pick')} text="Keep adding!" />
  </Bg>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  middle: Middle,
  pairs: Pairs,
  stairs: Stairs2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail: a big 100 over blank tiles running off the edge ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Room for</span>, <span key="b" style={{ color: ERR }}>More?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <text x={340} y={290} textAnchor="middle" fontSize={300} fontWeight={900} fill={GRN}>100</text>
      {Array.from({ length: 4 }, (_, k) => (
        <rect key={k} x={20 + k * 118} y={360} width={110} height={150} rx={22} fill="#fff" stroke="#b9bfcb" strokeWidth={5} />
      ))}
      <text x={580} y={460} textAnchor="middle" fontSize={130} fontWeight={900} fill="#b9bfcb">…</text>
    </svg>
  </ThumbFrame>
);
