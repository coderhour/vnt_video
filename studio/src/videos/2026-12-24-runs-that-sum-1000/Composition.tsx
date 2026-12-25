import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Confetti, Mark } from '../../lib/ui';
import { CHIME, Brace, Card, Chip, ERR, Eq, GRN, LIFT, MarkIcon, OK, SLUG, Say, Strip, TICK, Tag, VIO, Vis } from './parts';
import WORDS from './words.json';

export { SLUG };

const INF = 1e9;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i; `nth` picks a later occurrence. */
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
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

// ---------- shared bits ----------
const CH = [21, 30, 41, 46, 47];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; glow?: number }> = ({ x, y, start, glow = INF }) => {
  const f = useCurrentFrame();
  const g = ease(f, glow, 10) * (1 - ease(f, glow + 40, 15));
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 24 }}>
      {CH.map((c, i) => (
        <div key={c} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '10px 28px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', outline: `5px solid rgba(12,194,129,${g})` }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

const Q = <>The number 1000 is written as a sum of more than two consecutive positive integers. What is the sum of all the possible numbers of terms?</>;

/** "counts that work", top right; fixed slots 5, 16, 25. */
const Ledger: React.FC<{ five: number; sixteen: number; twentyFive: number }> = ({ five, sixteen, twentyFive }) => {
  const f = useCurrentFrame();
  const rows = [['5', five], ['16', sixteen], ['25', twentyFive]] as const;
  return (
    <Card x={1520} y={160} w={350} start={-20} style={{ height: 330, padding: '14px 24px' }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, lineHeight: 1.15 }}>counts that work</div>
      {rows.map(([t, a]) => (
        <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 20, height: 62, fontSize: 56, fontWeight: 900, color: OK, opacity: ease(f, a, 12) }}>
          <MarkIcon ok size={48} start={a} />
          {t}
        </div>
      ))}
    </Card>
  );
};

/** Factor rows "a × b"; the smaller factor can get a ring, a row can be struck. */
const Pairs2: React.FC<{ x: number; y: number; rows: [number, number][]; appear: (i: number) => number; ring: (i: number) => number; hot?: (i: number) => number; strike?: number }> = ({ x, y, rows, appear, ring, hot = () => INF, strike = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      {rows.map(([a, b], i) => {
        const cell = (v: number) => {
          const small = v === Math.min(a, b);
          const r = small ? ease(f, ring(i), 10) : 0;
          const h = small && f >= hot(i);
          return (
            <div style={{ width: 210, textAlign: 'center', borderRadius: 999, border: `6px solid rgba(123,97,255,${r})`, background: h ? VIO : undefined, color: h ? '#fff' : C.ink }}>{v}</div>
          );
        };
        const out = i === 0 ? ease(f, strike, 8) : 0;
        return (
          <div key={a} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 16, height: 96, fontSize: 60, fontWeight: 900, opacity: ease(f, appear(i), 10) * (1 - 0.55 * out) }}>
            {cell(a)}
            <span style={{ color: C.muted }}>×</span>
            {cell(b)}
            <div style={{ position: 'absolute', left: 0, top: 45, height: 7, width: 520 * out, background: ERR, borderRadius: 4 }} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows = ['?', '+', '?', '+', '?', '+', '…'];
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 280, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34 }}>
        {rows.map((t, k) => {
          const a = wf(scene, 0, 'from numbers') - 36 + k * 5;
          return t === '?' ? (
            <div key={k} style={{ ...fadeUp(f, a), width: 190, height: 170, borderRadius: 24, background: '#fff', border: `5px solid ${C.line}`, fontSize: 100, fontWeight: 900, color: VIO, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
          ) : (
            <div key={k} style={{ ...fadeUp(f, a), fontSize: 100, fontWeight: 900, color: C.muted }}>{t}</div>
          );
        })}
      </div>
      <Say x={960} y={500} center start={-12} size={270} color={GRN} weight={900}>= 1000</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={180} w={1680} start={0} style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.36, padding: '28px 40px' }}>
      The number 1000 is written as a sum of <Mark on={wf(scene, 1, 'more than two')}>more than two</Mark> <Mark on={wf(scene, 1, 'consecutive')}>consecutive positive integers</Mark>. What is the{' '}
      <Mark on={wf(scene, 2, 'sum')}>sum</Mark> of all the possible <Mark on={wf(scene, 2, 'numbers of terms')}>numbers of terms</Mark>?
    </Card>
    <ChoiceRow x={480} y={640} start={(i) => 14 + 5 * i} glow={wf(scene, 3, 'five choices')} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s7 = wf(scene, 0, 'seven');
  const s8 = wf(scene, 0, 'eight');
  const s9 = wf(scene, 0, 'nine');
  return (
    <Bg>
      <Card x={120} y={150} w={1680} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>{Q}</Card>
      <Strip x={240} y={400} n={3} tw={140} th={110} start={s7} tileAt={(i) => [s7, s8, s9][i]} labels={{ 0: 7, 1: 8, 2: 9 }} />
      <Say x={860} y={385} start={wf(scene, 0, 'in a row')} size={60} color={VIO}>consecutive = in a row</Say>
      <Say x={860} y={485} start={wf(scene, 0, 'positive')} size={60}>positive: each number ≥ 1</Say>
      <Brace x={240} y={400 + 110} from={0} to={2} tw={140} label="3 terms" start={wf(scene, 1, 'has three')} />
      <Card x={260} y={680} w={1400} start={wf(scene, 2, 'find')} color={GRN} style={{ fontSize: 60, fontWeight: 800, textAlign: 'center', padding: '16px 24px' }}>
        find every count <span style={{ color: C.muted }}>→</span> <span style={{ opacity: ease(f, wf(scene, 2, 'add those'), 10), color: GRN }}>add the counts</span>
      </Card>
    </Bg>
  );
};

// ---------- pauses ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={180} w={1100} start={0} style={{ fontSize: 52, fontWeight: 600, lineHeight: 1.34, padding: '26px 36px' }}>{Q}</Card>
    <ChoiceRow x={125} y={660} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={220} w={1100} start={0} style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.34, padding: '30px 40px' }}>
      Write 84 as a sum of more than two consecutive positive integers. What is the sum of all the possible numbers of terms?
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- solution 1: odd counts ----------
const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h2 = at(scene, 2, 0);
  const h4 = at(scene, 4, 0);
  const h5 = at(scene, 5, 0);
  const h6 = at(scene, 6, 0);
  const t3 = wf(scene, 0, 'three four five');
  const w5 = wf(scene, 4, 'works');
  const w25 = wf(scene, 5, 'works');
  const s198 = wf(scene, 4, 'ninety eight');
  const s202 = wf(scene, 4, 'two hundred two');
  const bad = wf(scene, 6, 'drops');
  return (
    <Bg>
      <Ledger five={w5} sixteen={INF} twentyFive={w25} />
      <Vis b={h2}>
        <Tag x={760} y={170} center start={wf(scene, 0, 'odd counts')} size={52}>odd counts first</Tag>
        <Strip x={557} y={300} n={3} tw={130} th={110} start={t3} tileAt={(i) => t3 + i * 12} labels={{ 0: 3, 1: 4, 2: 5 }} green={[1]} greenAt={wf(scene, 0, 'middle')} />
        <Eq x={760} y={470} center start={wf(scene, 0, 'three times')} tex="3 + 4 + 5 = 3 \times 4" size={72} />
        <Card x={180} y={640} w={1160} start={wf(scene, 1, 'always')} color={GRN} style={{ fontSize: 60, fontWeight: 800, textAlign: 'center' }}>
          odd count: sum = count × middle
        </Card>
      </Vis>
      <Vis a={h2} b={h4}>
        <Say x={760} y={170} center start={wf(scene, 2, 'odd count')} size={64}>an odd count must divide 1000</Say>
        <Eq x={760} y={300} center start={wf(scene, 2, 'eight times')} tex="1000 = 8 \times 125" size={76} />
      </Vis>
      {([['1', 'one'], ['5', 'five'], ['25', 'twenty five'], ['125', 'and one']] as const).map(([t, word], k) => (
        <Chip
          key={t}
          x={[330, 500, 670, 880][k]}
          y={480}
          size={68}
          start={wf(scene, 3, word)}
          text={t}
          badAt={t === '1' ? wf(scene, 3, 'is out') : t === '125' ? bad : undefined}
          hiAt={t === '5' ? h4 : t === '25' ? h5 : undefined}
        />
      ))}
      <Say x={760} y={640} center start={wf(scene, 3, 'we need')} end={h4} size={56} color={ERR}>need more than 2 terms</Say>
      <Vis a={h4} b={h5}>
        <Eq x={760} y={170} center start={wf(scene, 4, 'middle')} tex="1000 = 5 \times 200" size={76} />
        <Say x={760} y={300} center start={wf(scene, 4, 'middle')} size={56} color={C.muted}>5 terms, middle 200</Say>
        <Strip x={349} y={660} n={5} tw={150} th={120} start={s198} tileAt={(i) => s198 + i * 8} labels={{ 0: 198, 1: 199, 2: 200, 3: 201, 4: 202 }} labelAt={{ 4: s202 }} green={[2]} greenAt={s198} />
        <Check x={1240} y={690} start={w5}>
          <span style={{ fontSize: 52, color: OK }}>works!</span>
        </Check>
      </Vis>
      <Vis a={h5} b={h6}>
        <Eq x={760} y={170} center start={wf(scene, 5, 'middle')} tex="1000 = 25 \times 40" size={76} />
        <Say x={760} y={300} center start={wf(scene, 5, 'middle')} size={56} color={C.muted}>25 terms, middle 40</Say>
        <Strip x={349} y={680} n={5} tw={150} th={120} start={wf(scene, 5, 'middle')} labels={{ 0: 28, 1: '…', 2: 40, 3: '…', 4: 52 }} labelAt={{ 0: wf(scene, 5, 'twenty eight'), 4: wf(scene, 5, 'fifty two') }} green={[2]} greenAt={wf(scene, 5, 'forty')} />
        <Brace x={349} y={680} from={0} to={1} tw={150} up label="12" start={wf(scene, 5, 'twelve')} />
        <Brace x={349} y={680} from={3} to={4} tw={150} up label="12" start={wf(scene, 5, 'each side')} />
        <Check x={1240} y={710} start={w25}>
          <span style={{ fontSize: 52, color: OK }}>works!</span>
        </Check>
      </Vis>
      <Vis a={h6}>
        <Eq x={760} y={170} center start={wf(scene, 6, 'terms')} tex="1000 = 125 \times 8" size={76} />
        <Say x={760} y={300} center start={wf(scene, 6, 'middle')} size={56} color={C.muted}>125 terms, middle 8</Say>
        <Stage>
          {[0, 1].map((k) => (
            <rect key={k} x={233 + k * 158} y={690} width={150} height={120} rx={18} fill="none" stroke={ERR} strokeWidth={4} strokeDasharray="12 10" opacity={ease(f, wf(scene, 6, 'sixty two'), 10)} />
          ))}
        </Stage>
        <Strip x={549} y={690} n={5} tw={150} th={120} start={wf(scene, 6, 'middle')} labels={{ 0: 1, 1: '…', 2: 8, 3: '…', 4: 70 }} green={[2]} greenAt={wf(scene, 6, 'eight')} />
        <Brace x={233} y={690} from={0} to={3} tw={150} up label="62" color={ERR} start={wf(scene, 6, 'sixty two')} />
        <MarkIcon ok={false} size={64} x={1360} y={718} start={bad} />
        <Say x={1450} y={716} start={bad} size={52} color={ERR}>below 1!</Say>
      </Vis>
    </Bg>
  );
};

// ---------- solution 1: even counts ----------
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h2 = at(scene, 2, 0);
  const h3 = at(scene, 3, 0);
  const h4 = at(scene, 4, 0);
  const h5 = at(scene, 5, 0);
  const h6 = at(scene, 6, 0);
  const tags: Record<number, string> = {};
  for (let i = 0; i < 12; i++) tags[i] = i % 2 === 0 ? 'odd' : 'even';
  const first = wf(scene, 0, 'pair the first');
  const inward = wf(scene, 0, 'keep pairing');
  const w16 = wf(scene, 5, 'sixteen works');
  const sums = ['125', '25', '5', '1'];
  const over = wf(scene, 6, 'but then');
  return (
    <Bg>
      <Ledger five={-30} sixteen={w16} twentyFive={-30} />
      <Vis b={h4}>
        <Strip
          x={80} y={680} n={12} tw={100} gap={16} start={4}
          tags={tags} tagAt={wf(scene, 2, 'go odd')} ring={[0, 11]} ringAt={wf(scene, 2, 'one end')}
          arcStep={42}
          arcs={[0, 1, 2, 3, 4, 5].map((i) => ({ i, a: i === 0 ? first : inward + (i - 1) * 8 }))}
        />
      </Vis>
      <Vis b={h2}>
        <Say x={760} y={152} center start={wf(scene, 0, 'even count')} size={60}>even count: no middle number</Say>
      </Vis>
      <Vis a={at(scene, 1, 0)} b={h3}>
        <Card x={260} y={264} w={1000} start={wf(scene, 1, 'times')} color={GRN} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', padding: '6px 14px' }}>
          pairs × pair sum = 1000
        </Card>
      </Vis>
      <Vis a={h2} b={h3}>
        <Say x={760} y={155} center start={wf(scene, 2, 'one end')} size={56} color={C.amber}>one end odd, one end even</Say>
      </Vis>
      <Vis a={h3} b={h4}>
        <Eq x={760} y={148} center start={wf(scene, 3, 'odd')} tex="\text{odd} + \text{even} = \text{odd}" size={64} />
      </Vis>
      <Say x={130} y={286} start={wf(scene, 3, 'odd divisors')} end={h5} size={52} color={C.muted}>pair sum:</Say>
      <Vis a={h3} b={h6}>
        {sums.map((t, k) => (
          <Chip key={t} x={420 + k * 210} y={270} start={wf(scene, 3, 'odd divisors') + k * 6} text={t} size={60} hiAt={t === '125' ? wf(scene, 4, 'pair sum') : undefined} />
        ))}
      </Vis>
      <Vis a={h4} b={h5}>
        <Eq x={760} y={450} center start={wf(scene, 4, 'eight pairs')} tex="8 \times 125 = 1000" size={80} />
        <Say x={760} y={600} center start={wf(scene, 4, 'eight pairs')} size={64}>8 pairs</Say>
        <Tag x={760} y={720} center start={wf(scene, 4, 'sixteen')} color={GRN} size={60}>16 terms</Tag>
      </Vis>
      <Vis a={h5} b={h6}>
        <Strip
          x={235} y={600} n={6} tw={160} th={120} gap={18} start={4}
          labels={{ 0: 55, 1: '…', 2: 62, 3: 63, 4: '…', 5: 70 }}
          labelAt={{ 0: wf(scene, 5, 'fifty five'), 2: wf(scene, 5, 'sixty two'), 3: wf(scene, 5, 'sixty three'), 5: wf(scene, 5, 'seventy') }}
          green={[2, 3]} greenAt={wf(scene, 5, 'middle')}
          arcs={[{ i: 2, a: wf(scene, 5, 'middle'), label: '125' }]}
        />
        <Brace x={235} y={720} from={0} to={1} tw={160} gap={18} label="7 more" start={wf(scene, 5, 'seven more')} />
        <Brace x={235} y={720} from={4} to={5} tw={160} gap={18} label="7 more" start={wf(scene, 5, 'each way')} />
        <Check x={640} y={420} start={w16}>
          <span style={{ fontSize: 56, color: OK }}>16 works!</span>
        </Check>
      </Vis>
      <Vis a={h6} b={at(scene, 7, 0)}>
        <Eq x={760} y={170} center start={wf(scene, 6, 'means')} tex="40 \times 25 = 1000" size={76} />
        <Say x={760} y={300} center start={wf(scene, 6, 'forty')} end={at(scene, 7, 0)} size={60}>40 pairs → 80 terms</Say>
        <Card x={300} y={430} w={920} start={over} color={ERR} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', opacity: ease(f, over, 10) * (1 - ease(f, at(scene, 7, 0), 8)) }}>
          last term alone &gt; 25
        </Card>
        <MarkIcon ok={false} size={70} x={1270} y={447} start={wf(scene, 6, 'over')} />
      </Vis>
      <Vis a={at(scene, 7, 0)}>
        <Say x={300} y={456} start={wf(scene, 7, 'smaller')} size={56}>pair sum</Say>
        {['5', '1'].map((t, k) => (
          <Chip key={t} x={600 + k * 220} y={440} start={wf(scene, 7, 'smaller') + k * 8} text={t} size={64} badAt={wf(scene, 7, 'so they')} />
        ))}
        <Say x={760} y={620} center start={wf(scene, 7, 'even more')} size={56} color={ERR}>even more terms: they fail too</Say>
      </Vis>
    </Bg>
  );
};

// ---------- the three counts ----------
const Count1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a5 = wf(scene, 0, 'five');
  const a16 = wf(scene, 0, 'sixteen');
  const a25 = wf(scene, 0, 'twenty five');
  const t46 = wf(scene, 1, 'forty six');
  const parts = [['5', a5], ['+', a16], ['16', a16], ['+', a25], ['25', a25]] as const;
  return (
    <Bg>
      <Ledger five={-30} sixteen={-30} twentyFive={-30} />
      <div style={{ position: 'absolute', left: 60, width: 1400, top: 240, display: 'flex', justifyContent: 'center', gap: 44, fontSize: 130, fontWeight: 900 }}>
        {parts.map(([t, a], k) => (
          <span key={k} style={{ ...fadeUp(f, a), color: t === '+' ? C.muted : OK }}>{t}</span>
        ))}
      </div>
      <Say x={760} y={420} center start={t46} size={140} weight={900}>= 46</Say>
      <Answer x={760} y={730} value="46" start={t46} chime={CHIME} />
      <Confetti x={760} y={730} start={t46} seed={7} />
      <Tag x={930} y={690} start={wf(scene, 1, 'answer is')} color={GRN} size={60}>Choice D</Tag>
    </Bg>
  );
};

// ---------- solution 2 ----------
const MX = 120;
const MY = 740;
const CW = 110;
const U = 50;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stair = wf(scene, 0, 'staircase');
  const flip = wf(scene, 0, 'flip');
  const drop = ease(f, wf(scene, 0, 'fit'), 24);
  const h5 = at(scene, 5, 0);
  const h8 = at(scene, 8, 0);
  const h9 = at(scene, 9, 0);
  const hgt = wf(scene, 1, 'height');
  const rows: [number, number][] = [[1, 2000], [5, 400], [25, 80], [125, 16]];
  const rowAt = [wf(scene, 5, 'one times'), wf(scene, 5, 'five times'), wf(scene, 5, 'twenty five times'), wf(scene, 5, 'one hundred twenty five')];
  const hot = [wf(scene, 7, "that's one"), wf(scene, 7, 'five'), wf(scene, 7, 'twenty five'), wf(scene, 7, 'sixteen')];
  return (
    <Bg>
      <Stage>
        {[0, 1, 2, 3].map((k) =>
          Array.from({ length: 3 + k }, (_, b) => (
            <rect key={`a${k}-${b}`} x={MX + k * CW + 3} y={MY - (b + 1) * U + 3} width={CW - 6} height={U - 6} rx={6} fill={GRN} opacity={ease(f, stair - 30 + k * 10, 10)} />
          )),
        )}
        <g transform={`translate(${(1 - drop) * 30} ${-(1 - drop) * 60})`} opacity={ease(f, flip, 10)}>
          {[0, 1, 2, 3].map((k) =>
            Array.from({ length: 6 - k }, (_, b) => (
              <rect key={`b${k}-${b}`} x={MX + k * CW + 3} y={MY - 9 * U + b * U + 3} width={CW - 6} height={U - 6} rx={6} fill={LIFT} stroke={VIO} strokeWidth={3} />
            )),
          )}
        </g>
        <g opacity={ease(f, hgt, 10)}>
          <path d={`M ${MX + 456} ${MY - 9 * U} h 18 v ${9 * U} h -18`} fill="none" stroke={VIO} strokeWidth={6} strokeLinejoin="round" />
          <text x={MX + 496} y={MY - 4.5 * U + 18} fontSize={52} fontWeight={900} fill={VIO}>first + last</text>
        </g>
        <g opacity={ease(f, wf(scene, 1, 'first term'), 10)}>
          <path d={`M ${MX} ${MY + 12} v 16 h ${4 * CW} v -16`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <text x={MX + 2 * CW} y={MY + 82} textAnchor="middle" fontSize={52} fontWeight={900} fill={C.ink}>count</text>
        </g>
      </Stage>
      <Say x={MX} y={170} start={8} size={52} color={C.muted}>a small model</Say>
      <Vis b={h5}>
        <Eq x={1370} y={160} center start={wf(scene, 2, 'make')} tex="1000 + 1000 = 2000" size={68} />
        <Card x={950} y={300} w={860} start={wf(scene, 2, 'so the count')} color={GRN} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', padding: '14px 10px' }}>
          count × (first + last) = 2000
        </Card>
        <Card x={950} y={450} w={860} start={wf(scene, 3, 'odd count')} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', padding: '14px 10px' }}>
          <span style={{ color: VIO }}>odd</span> count → first + last <span style={{ color: VIO, opacity: ease(f, wf(scene, 3, 'is even'), 10) }}>even</span>
        </Card>
        <Card x={950} y={570} w={860} start={wf(scene, 4, 'even count')} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', padding: '14px 10px' }}>
          <span style={{ color: VIO }}>even</span> count → first + last <span style={{ color: VIO, opacity: ease(f, wf(scene, 4, 'last odd'), 10) }}>odd</span>
        </Card>
        <Tag x={1380} y={715} center start={wf(scene, 4, 'odd part')} color={GRN} size={56}>odd part × even part</Tag>
      </Vis>
      <Vis a={h5} b={h8}>
        <Say x={1380} y={160} center start={h5} end={at(scene, 6, 0)} size={56} color={C.muted}>2000 = odd × even</Say>
        <Say x={1380} y={160} center start={wf(scene, 6, 'bigger')} size={56} color={VIO}>count &lt; first + last</Say>
        <Pairs2 x={1145} y={260} rows={rows} appear={(i) => rowAt[i]} ring={() => wf(scene, 6, 'smaller')} hot={(i) => hot[i]} strike={wf(scene, 7, 'drop')} />
      </Vis>
      <Say x={1380} y={700} center start={wf(scene, 7, 'forty six')} end={h9} size={76} color={OK} weight={900}>5 + 25 + 16 = 46</Say>
      <Vis a={h8} b={h9}>
        {([['198 … 202', 5, 'each'], ['28 … 52', 25, 'three'], ['55 … 70', 16, 'real']] as const).map(([t, k, word], i) => (
          <Card key={k} x={950} y={220 + i * 160} w={860} start={wf(scene, 8, word)} color={OK} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, fontSize: 60, fontWeight: 900 }}>
            {t}
            <span style={{ color: C.muted, fontSize: 52 }}>{k} terms</span>
            <MarkIcon ok size={60} start={wf(scene, 8, word) + 8} />
          </Card>
        ))}
      </Vis>
      <Card x={950} y={330} w={860} start={wf(scene, 9, 'when you')} color={VIO} style={{ fontSize: 60, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '34px 30px' }}>
        <div style={{ color: VIO }}>Use the staircase when</div>
        you want <b>every count</b> from one short list
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const RUNS = [['5 terms', '198 … 202'], ['16 terms', '55 … 70'], ['25 terms', '28 … 52']] as const;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const h = [0, 1, 2, 3].map((i) => at(scene, i, 0));
  const miss = [
    [wf(scene, 2, 'shortest'), h[3]],
    [wf(scene, 1, 'leaves'), h[2]],
    [wf(scene, 0, 'leaves'), h[1]],
  ];
  const traps = [
    { L: 'A', v: 21, eq: '5 + 16', note: '25 terms left out', at: wf(scene, 0, 'twenty one'), eqAt: wf(scene, 0, 'five plus'), noteAt: wf(scene, 0, 'leaves') },
    { L: 'B', v: 30, eq: '5 + 25', note: '16 terms left out', at: wf(scene, 1, 'thirty'), eqAt: wf(scene, 1, 'five plus'), noteAt: wf(scene, 1, 'leaves') },
    { L: 'C', v: 41, eq: '16 + 25', note: '5 terms left out', at: wf(scene, 2, 'forty one'), eqAt: wf(scene, 2, 'sixteen plus'), noteAt: wf(scene, 2, 'leaves') },
  ];
  return (
    <Bg>
      {RUNS.map(([a, b], i) => {
        const gone = i < 3 ? ease(f, miss[i][0], 8) * (1 - ease(f, miss[i][1], 8)) : 0;
        return (
          <Card key={a} x={180 + i * 540} y={160} w={480} start={i * 4} style={{ textAlign: 'center', fontSize: 56, fontWeight: 900, padding: '12px 10px', background: gone > 0.5 ? '#e3e5ec' : C.card, color: gone > 0.5 ? '#8d9ab3' : C.ink, border: `6px dashed ${gone > 0.5 ? ERR : 'transparent'}` }}>
            <div style={{ color: gone > 0.5 ? '#8d9ab3' : OK }}>{a}</div>
            <div style={{ fontSize: 50 }}>{b}</div>
          </Card>
        );
      })}
      {traps.map((t, i) => (
        <Vis key={t.L} a={h[i]} b={h[i + 1]}>
          <Card x={360} y={440} w={1200} start={h[i]} color={ERR} style={{ height: 330 }}>{null}</Card>
          <Chip x={520} y={480} start={t.at} text={`${t.L}   ${t.v}`} size={72} badAt={t.noteAt} />
          <Say x={960} y={492} start={t.eqAt} size={80} weight={900}>= {t.eq}</Say>
          <Say x={960} y={645} center start={t.noteAt} size={64} color={ERR}>{t.note}</Say>
        </Vis>
      ))}
      <Vis a={h[3]}>
        <Card x={360} y={440} w={1200} start={h[3]} color={ERR} style={{ height: 390 }}>{null}</Card>
        <Chip x={520} y={475} start={wf(scene, 3, 'forty seven')} text="E   47" size={72} badAt={wf(scene, 3, 'but we')} />
        <Say x={960} y={487} start={wf(scene, 3, 'also')} size={80} weight={900}>= 46 + 1</Say>
        <Say x={960} y={620} center start={wf(scene, 3, 'one thousand')} size={60}>1000 = 1000, one term</Say>
        <Say x={960} y={730} center start={wf(scene, 3, 'more than')} size={60} color={ERR}>we need more than 2 terms</Say>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={230} w={1600} start={0} style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.3, padding: '28px 44px' }}>
      Write <Mark on={wf(scene, 0, 'eighty four')}>84</Mark> as a sum of <Mark on={wf(scene, 0, 'more than two')}>more than two</Mark> consecutive positive integers.
    </Card>
    <Card x={160} y={530} w={1600} start={wf(scene, 1, 'what')} style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.3, padding: '28px 44px' }}>
      What is the <Mark on={wf(scene, 1, 'sum')}>sum</Mark> of all the possible numbers of terms?
    </Card>
  </Bg>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: [number, number][] = [[1, 168], [3, 56], [7, 24], [21, 8]];
  const rowAt = [wf(scene, 1, 'one times'), wf(scene, 1, 'three times'), wf(scene, 1, 'seven times'), wf(scene, 1, 'twenty one times')];
  const hot = [INF, wf(scene, 2, 'three'), wf(scene, 2, 'seven'), wf(scene, 2, 'eight')];
  const sum = wf(scene, 3, 'eighty four');
  const t18 = wf(scene, 4, 'eighteen');
  const checks = [
    ['27 + 28 + 29', wf(scene, 3, 'twenty seven')],
    ['9 + 10 + … + 15', wf(scene, 3, 'nine to')],
    ['7 + 8 + … + 14', wf(scene, 3, 'seven to', 1)],
  ] as const;
  return (
    <Bg>
      <Eq x={370} y={160} center start={wf(scene, 0, 'one hundred')} tex="2 \times 84 = 168" size={76} />
      <Say x={370} y={300} center start={wf(scene, 0, 'odd part')} end={rowAt[0] - 8} size={56} color={C.muted}>odd part × even part</Say>
      <Pairs2 x={135} y={290} rows={rows} appear={(i) => rowAt[i]} ring={() => wf(scene, 2, 'smaller')} hot={(i) => hot[i]} strike={wf(scene, 2, 'drop')} />
      <Say x={370} y={710} center start={wf(scene, 2, 'three')} size={56} color={VIO}>3, 7 and 8 terms</Say>
      {checks.map(([t, a], i) => (
        <Card key={t} x={760} y={170 + i * 140} w={1060} start={a} color={OK} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 28, fontSize: 56, fontWeight: 900, padding: '14px 20px' }}>
          {t}
          <span style={{ opacity: ease(f, sum, 10) }}>= 84</span>
          <MarkIcon ok size={60} start={sum} />
        </Card>
      ))}
      <Say x={1180} y={680} center start={t18} size={90} weight={900}>3 + 7 + 8 =</Say>
      <Answer x={1590} y={720} value="18" start={t18} chime={CHIME} />
      <Confetti x={1590} y={720} start={t18} seed={11} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ring = ease(f, wf(scene, 0, 'smaller'), 10);
  return (
    <Bg>
      <Card x={310} y={230} w={1300} start={4} color={GRN} style={{ fontSize: 76, fontWeight: 900, textAlign: 'center', padding: '34px 20px' }}>
        2 × total = <span style={{ color: VIO }}>odd</span> × <span style={{ color: VIO }}>even</span>
      </Card>
      <Card x={310} y={520} w={1300} start={wf(scene, 0, 'smaller')} style={{ fontSize: 68, fontWeight: 800, textAlign: 'center', padding: '30px 20px' }}>
        <span style={{ border: `7px solid rgba(123,97,255,${ring})`, borderRadius: 999, padding: '0 28px' }}>smaller part</span> = the number of terms
      </Card>
      <SignOff start={at(scene, 1, 0.1)} text="Keep adding!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  middle: Middle,
  pairs: Pairs,
  count1: Count1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: a rising staircase with "?" labels and a big 1000 ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[<span key="a">How</span>, <span key="b" style={{ color: ERR }}>long</span>, <span key="c" style={{ color: GRN }}>a run?</span>]}
  >
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <text x={250} y={160} textAnchor="middle" fontSize={180} fontWeight={900} fill={C.ink}>1000</text>
      {[1, 2, 3, 4, 5, 6].map((n, k) => (
        <g key={n}>
          {Array.from({ length: n + 1 }, (_, b) => (
            <rect key={b} x={40 + k * 100 + 3} y={500 - (b + 1) * 48 + 3} width={94} height={42} rx={7} fill={b === n ? VIO : GRN} />
          ))}
          <text x={90 + k * 100} y={575} textAnchor="middle" fontSize={76} fontWeight={900} fill={VIO}>?</text>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);
