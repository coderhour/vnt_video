import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { CHIME, Brace, Card, Chip, EqP, ERR, GRN, MarkIcon, OK, PairBr, SLUG, Say, Stairs, Stg, Strip, TICK, Tag, VIO, Vis } from './parts';
import WORDS from './words.json';

export { SLUG };

const T = String.raw;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- word timing (words.json): a phrase that isn't spoken throws ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([x, f]) => x.split('-').map((p): [string, number] => [p, f]));
};
/** Scene-relative frame of the spoken phrase in line i; `skip` = which word of the phrase, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

const CH = [5, 7, 8, 9, 10];
const Q = <>The number 100 is written as a sum of at least two consecutive positive whole numbers. What is the largest possible number of terms in the sum?</>;
const SZ = { fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '20px 32px', textWrap: 'balance' } as const;

/** A-E row; the lib one is 44 px / 32 px, too small here. */
const ChoiceRow: React.FC<{ x: number; y: number; w: number; gap: number; size: number; start: (i: number) => number }> = ({ x, y, w, gap, size, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => (
        <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: C.card, borderRadius: 20, padding: '8px 0', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 48, marginRight: 16 }}>{'ABCDE'[i]}</span>
          {c}
        </div>
      ))}
    </div>
  );
};

// ---------- intro: a chain of blank tiles grows toward 100 ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const N = 13;
  const fade = 'linear-gradient(90deg, #000 52%, transparent 97%)';
  return (
    <Bg>
      <Say x={960} y={120} center start={wf(scene, 0, 'one hundred')} size={260} color={GRN} weight={900}>100</Say>
      <div style={{ position: 'absolute', inset: 0, maskImage: fade, WebkitMaskImage: fade }}>
        <Stg>
          {range(N).map((i) => {
            const p = ease(f, Math.round(L * 0.06 + i * L * 0.058), 10);
            const x = 120 + i * 132;
            return (
              <g key={i} opacity={p} transform={`translate(0 ${(1 - p) * 14})`}>
                <rect x={x} y={560} width={96} height={96} rx={18} fill="#fff" stroke="#c3c9d4" strokeWidth={3} />
                <text x={x + 114} y={628} textAnchor="middle" fontSize={56} fontWeight={900} fill={VIO}>+</text>
              </g>
            );
          })}
        </Stg>
      </div>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={170} w={1680} start={at(scene, 0, 0.4)} style={{ fontSize: 54, fontWeight: 600, lineHeight: 1.32, padding: '24px 36px' }}>
      The number <Mark on={wf(scene, 1, 'one hundred')}>100</Mark> is written as a sum of <Mark on={wf(scene, 1, 'at least two')}>at least two consecutive positive whole numbers</Mark>. What is the{' '}
      <Mark on={wf(scene, 2, 'largest possible')}>largest possible number<br />of terms</Mark> in the sum?
    </Card>
    <ChoiceRow x={305} y={540} w={230} gap={40} size={60} start={(i) => at(scene, 0, 0.55) + 4 * i} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1680} start={0} style={SZ}>{Q}</Card>
    <ChoiceRow x={412} y={375} w={200} gap={24} size={52} start={() => 4} />
    <Strip x={170} y={486} n={3} tw={130} th={96} start={wf(scene, 0, 'four')} tileAt={(i) => wf(scene, 0, ['four', 'five', 'six'][i])} labels={{ 0: 4, 1: 5, 2: 6 }} labelAt={{ 0: wf(scene, 0, 'four'), 1: wf(scene, 0, 'five'), 2: wf(scene, 0, 'six') }} />
    <Say x={640} y={496} start={wf(scene, 0, 'consecutive means')} size={54} color={VIO}>consecutive = in a row</Say>
    <Say x={170} y={594} start={wf(scene, 0, 'positive means')} size={54}>positive = each number is 1 or more</Say>
    <Card x={160} y={690} w={1600} start={wf(scene, 1, 'longest')} color={GRN} style={{ fontSize: 56, fontWeight: 700, textAlign: 'center', padding: '14px 24px' }}>
      <b style={{ color: GRN }}>LONGEST</b> run that adds to 100
    </Card>
  </Bg>
);

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1100} start={0} style={SZ}>{Q}</Card>
    <ChoiceRow x={130} y={540} w={200} gap={20} size={54} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1100} start={0} style={{ ...SZ, fontSize: 52 }}>
      Write 90 as a sum of at least two consecutive positive whole numbers. What is the largest possible number of terms?
    </Card>
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- stairs: staircase and lift ----------
const Stairs1: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const a3 = wf(s, 0, 'three');
  const e = at(s, 3, 0.05);
  const l3 = wf(s, 3, 'lift');
  const sums: [string, number][] = [['55', wf(s, 4, 'fifty-five')], ['65', wf(s, 4, 'sixty-five')], ['75', wf(s, 4, 'seventy-five')]];
  const la = wf(s, 2, 'eleven');
  return (
    <Bg>
      <Stairs
        n={10} all colW={76}
        appear={(i) => (i === 1 ? wf(s, 0, 'one block') : i === 2 ? wf(s, 0, 'two') : i === 3 ? a3 : a3 + 14 + 3 * (i - 4))}
        lifts={[{ a: wf(s, 3, 'lift'), b: wf(s, 4, 'fifty-five') }, { a: wf(s, 4, 'sixty-five') }, { a: wf(s, 4, 'seventy-five') }]}
      />
      <PairBr n={10} colW={76} label="11" pairs={[
        { i: 1, a: wf(s, 1, 'one with ten'), end: e, la },
        { i: 2, a: wf(s, 1, 'two with nine'), end: e, la },
        ...[3, 4, 5].map((i) => ({ i, a: wf(s, 2, 'five pairs') + 8 * (i - 3), end: e })),
      ]} />
      <Say x={900} y={170} size={52} start={0} end={at(s, 1, 0.1)}>Goal: longest run that adds to 100</Say>
      <Tag x={900} y={270} size={48} start={wf(s, 0, 'staircase')} end={at(s, 1, 0.1)}>smallest run = staircase</Tag>
      <EqP x={900} y={170} size={56} end={l3} parts={[[T`5 \times 11`, wf(s, 2, 'five pairs')], [T`= 55`, wf(s, 2, 'fifty-five')]]} />
      <Tag x={900} y={270} size={48} color={GRN} start={wf(s, 2, 'fifty-five') + 10} end={l3}>1 to 10 = 55</Tag>
      <Tag x={960} y={290} size={48} start={wf(s, 3, 'by ten')} end={wf(s, 4, 'it always')}>+10</Tag>
      <Vis a={sums[0][1] - 4}>
        <div style={{ position: 'absolute', left: 960, top: 160, fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {sums.map(([t, a], k) => (
            <span key={t} style={{ opacity: ease(f, a, 8) }}>{t[0]}<span style={{ color: OK }}>{t[1]}</span>{k < 2 ? ', ' : ''}</span>
          ))}
        </div>
      </Vis>
      <Tag x={960} y={290} size={48} color={OK} start={wf(s, 4, 'ends in five')}>always ends in 5</Tag>
      <div style={{ position: 'absolute', left: 960, top: 400, fontSize: 110, fontWeight: 900, opacity: ease(f, wf(s, 4, 'one hundred'), 12) }}>
        10<span style={{ color: ERR }}>0</span>
      </div>
      <div style={{ position: 'absolute', left: 960, top: 560, display: 'flex', alignItems: 'center', gap: 18, fontSize: 56, fontWeight: 900, color: ERR, opacity: ease(f, wf(s, 4, 'ten fails'), 12), whiteSpace: 'nowrap' }}>
        <MarkIcon ok={false} size={54} start={wf(s, 4, 'ten fails')} />10 fails
      </div>
    </Bg>
  );
};

// ---------- longest ----------
const TX = [1060, 1200, 1350, 1550];
const X0 = 80;
const CW = 68;
const Cell: React.FC<{ x: number; y: number; a: number; color?: string; end?: number; children: React.ReactNode }> = ({ x, y, a, color = C.ink, end, children }) => (
  <Say x={x} y={y} start={a} end={end} size={56} color={color} weight={900}>{children}</Say>
);
const Longest: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tEnd = at(s, 8, 0);
  const t2 = at(s, 2, 0);
  const rowY = (r: number) => 250 + r * 78;
  const lifts: { a: number; b?: number; fill?: number }[] = [
    { a: wf(s, 2, 'leave nine'), b: wf(s, 3, 'take off'), fill: 9 },
    { a: wf(s, 3, 'one lift'), b: at(s, 4, 0) },
    { a: wf(s, 3, 'two is'), b: at(s, 4, 0), fill: 10 },
    ...[0, 1, 2].map((k) => ({ a: wf(s, 4, 'three lifts') + 12 * k, b: at(s, 5, 0) })),
    { a: wf(s, 4, 'one block'), b: at(s, 5, 0), fill: 1 },
    ...[0, 1, 2, 3, 4, 5].map((k) => ({ a: wf(s, 5, 'six lifts') + 8 * k, b: at(s, 6, 0) })),
    { a: wf(s, 5, 'no again'), b: at(s, 6, 0), fill: 1 },
    ...range(8).map((k) => ({ a: wf(s, 6, 'lifts come') + 8 * k })),
  ];
  const gone = (i: number) => (i === 14 ? t2 : i === 13 ? wf(s, 3, 'take off') : i === 12 ? at(s, 4, 0) : i === 11 || i === 10 ? wf(s, 5, 'nine steps') : i === 9 ? wf(s, 6, 'one step shorter') : undefined);
  const pulse = (k: number) => {
    const a = at(s, 7, 0.14 + 0.1 * k);
    return ease(f, a, 5) * (1 - ease(f, a + 9, 8));
  };
  const ic = (ok: boolean, y: number, a: number) => <MarkIcon ok={ok} size={54} x={1790} y={y + 4} start={a} />;
  return (
    <Bg>
      <Stairs
        n={14} all x0={X0} colW={CW}
        appear={(i) => (i <= 10 ? 0 : i === 11 ? wf(s, 0, 'eleven') : i === 12 ? wf(s, 0, 'twelve') : i === 13 ? wf(s, 0, 'thirteen') : wf(s, 1, 'fourteen'))}
        gone={gone}
        lifts={lifts}
        labelAt={wf(s, 9, 'nine through sixteen')}
        labels={f < wf(s, 6, 'one step shorter') || f >= wf(s, 8, 'eight')} // the numbers under the steps would give the count away
      />
      <Stg>
        {range(8).map((k) => (
          <rect key={k} x={X0 + k * CW + 2} y={770 - (k + 9) * 32} width={CW - 4} height={(k + 9) * 32} rx={6} fill={`rgba(246,181,40,${0.28 * pulse(k)})`} stroke={C.amber} strokeWidth={8} opacity={pulse(k)} />
        ))}
      </Stg>
      <EqP x={1060} y={170} size={52} end={wf(s, 1, 'fourteen') - 8} parts={[[T`1 + 2 + \cdots + 13`, wf(s, 0, 'one to thirteen')], [T`= 91`, wf(s, 0, 'ninety-one')]]} />
      <EqP x={1060} y={170} size={52} end={t2} parts={[[T`91 + 14`, wf(s, 1, 'fourteen')], [T`= 105`, wf(s, 1, 'hundred five', 1)]]} />
      <EqP x={1060} y={265} size={52} end={t2} color={ERR} parts={[[T`105 > 100`, wf(s, 1, 'hundred five', 1) + 12]]} />
      <Vis b={tEnd}>
        <Say x={TX[0]} y={170} start={t2 + 2} size={48} color={C.muted}>steps</Say>
        <Say x={TX[1]} y={170} start={t2 + 2} size={48} color={C.muted}>holds</Say>
        <Say x={TX[2]} y={170} start={t2 + 2} size={48} color={C.muted}>leaves</Say>
        <Say x={TX[3]} y={170} start={t2 + 2} size={48} color={VIO}>lifts</Say>
        {/* 13 */}
        <Cell x={TX[0]} y={rowY(0)} a={wf(s, 2, 'thirteen')}>13</Cell>
        <Cell x={TX[1]} y={rowY(0)} a={wf(s, 2, 'ninety-one')}>91</Cell>
        <Cell x={TX[2]} y={rowY(0)} a={wf(s, 2, 'leave nine', 1)}>9</Cell>
        <Cell x={TX[3]} y={rowY(0)} a={wf(s, 2, 'takes thirteen', 1)} color={VIO}>13</Cell>
        {ic(false, rowY(0), wf(s, 2, 'fails'))}
        {/* 12 */}
        <Cell x={TX[0]} y={rowY(1)} a={wf(s, 3, 'twelve steps')}>12</Cell>
        <Cell x={TX[1]} y={rowY(1)} a={wf(s, 3, 'seventy-eight')}>78</Cell>
        <Cell x={TX[2]} y={rowY(1)} a={wf(s, 3, 'twenty-two')}>22</Cell>
        <Cell x={TX[3]} y={rowY(1)} a={wf(s, 3, 'is twelve', 1)} color={VIO}>12,</Cell>
        <Cell x={TX[3] + 100} y={rowY(1)} a={wf(s, 3, 'twenty-four')} color={VIO}>24</Cell>
        {ic(false, rowY(1), wf(s, 3, 'no'))}
        {/* 11 */}
        <Cell x={TX[0]} y={rowY(2)} a={wf(s, 4, 'eleven')}>11</Cell>
        <Cell x={TX[1]} y={rowY(2)} a={wf(s, 4, 'sixty-six')}>66</Cell>
        <Cell x={TX[2]} y={rowY(2)} a={wf(s, 4, 'thirty-four')}>34</Cell>
        <Cell x={TX[3]} y={rowY(2)} a={wf(s, 4, 'thirty-three')} color={VIO}>33</Cell>
        {ic(false, rowY(2), wf(s, 4, 'too many'))}
        {/* 10: already failed */}
        <Cell x={TX[0]} y={rowY(3)} a={wf(s, 5, 'ten already')} color={C.muted}>10</Cell>
        {ic(false, rowY(3), wf(s, 5, 'ten already'))}
        {/* 9 */}
        <Cell x={TX[0]} y={rowY(4)} a={wf(s, 5, 'nine steps')}>9</Cell>
        <Cell x={TX[1]} y={rowY(4)} a={wf(s, 5, 'forty-five')}>45</Cell>
        <Cell x={TX[2]} y={rowY(4)} a={wf(s, 5, 'fifty-five')}>55</Cell>
        <Cell x={TX[3]} y={rowY(4)} a={wf(s, 5, 'fifty-four')} color={VIO}>54</Cell>
        {ic(false, rowY(4), wf(s, 5, 'no again'))}
        {/* one step shorter: the count stays a question mark */}
        <Cell x={TX[0]} y={rowY(5)} a={wf(s, 6, 'one step shorter')} color={VIO}>?</Cell>
        <Cell x={TX[1]} y={rowY(5)} a={wf(s, 6, 'thirty-six')}>36</Cell>
        <Cell x={TX[2]} y={rowY(5)} a={wf(s, 6, 'sixty-four')}>64</Cell>
        <Cell x={TX[3]} y={rowY(5)} a={wf(s, 6, 'come out even', 2)} color={OK}>even</Cell>
        {ic(true, rowY(5), wf(s, 6, 'come out even', 2))}
        <MarkIcon ok={false} size={52} x={1060} y={752} start={wf(s, 1, 'fourteen or more')} />
        <Say x={1130} y={748} start={wf(s, 1, 'fourteen or more')} size={52} color={ERR} weight={900}>14 or more</Say>
      </Vis>
      <Answer x={1640} y={520} value="8" start={wf(s, 8, 'eight')} chime={CHIME} />
      <Confetti x={1640} y={520} start={wf(s, 8, 'eight')} seed={7} />
      <Tag x={1640} y={675} center size={52} color={GRN} start={wf(s, 8, 'choice c', 1)}>Choice C</Tag>
      <EqP x={1060} y={190} size={52} parts={[[T`9 + 10 + \cdots + 16`, wf(s, 9, 'nine through sixteen')], [T`= 100`, wf(s, 9, 'makes one hundred', 2)]]} />
      <EqP x={1060} y={290} size={52} parts={[[T`64`, wf(s, 9, 'sixty-four')], [T`= 8 \times 8`, wf(s, 9, 'by eight')]]} />
    </Bg>
  );
};

// ---------- middle ----------
const Middle: SceneComponent = ({ scene: s }) => {
  const h2 = at(s, 2, 0);
  const h3 = at(s, 3, 0);
  const h4 = wf(s, 4, 'need a middle', 1);
  const a18 = wf(s, 3, 'eighteen');
  const a20 = wf(s, 3, 'middle of twenty', 2);
  return (
    <Bg>
      <Vis b={h2}>
        <Strip x={753} y={180} n={3} tw={130} th={110} start={wf(s, 0, 'three')} tileAt={(i) => wf(s, 0, ['three', 'four', 'five'][i])} labels={{ 0: 3, 1: 4, 2: 5 }} labelAt={{ 0: wf(s, 0, 'three'), 1: wf(s, 0, 'four'), 2: wf(s, 0, 'five') }} green={[1]} greenAt={wf(s, 0, 'middle number four', 2)} />
        <EqP x={960} y={340} center size={64} parts={[[T`3 + 4 + 5`, wf(s, 0, 'their sum')], [T`= 3 \times 4`, wf(s, 0, 'three times')]]} />
        <Card x={430} y={520} w={1060} start={wf(s, 1, 'always')} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center' }}>
          odd count: sum = count × middle
        </Card>
      </Vis>
      <Say x={960} y={170} center start={wf(s, 2, 'divides one hundred')} size={58}>an odd count must divide 100</Say>
      <Chip x={690} y={290} start={wf(s, 2, 'one is out')} badAt={wf(s, 2, 'is out')} text="1" />
      <Chip x={870} y={290} start={wf(s, 2, 'five or')} text="5" hiAt={wf(s, 3, 'five terms')} />
      <Chip x={1050} y={290} start={wf(s, 2, 'twenty-five')} text="25" hiAt={wf(s, 4, 'twenty-five terms')} hiColor={C.amber} />
      <Vis a={h3} b={h4}>
        <EqP x={800} y={425} center size={60} parts={[[T`\dfrac{100}{5}`, wf(s, 3, 'five terms')], [T`= 20`, a20]]} />
        <Strip x={619} y={620} n={5} tw={130} th={110} start={a18} tileAt={(i) => wf(s, 3, 'five terms') + 5 * i} labels={{ 0: 18, 1: 19, 2: 20, 3: 21, 4: 22 }} labelAt={{ 0: a18, 1: a18 + 8, 2: a20, 3: a18 + 16, 4: wf(s, 3, 'twenty-two') }} green={[2]} greenAt={a20} />
        <MarkIcon ok size={54} x={1200} y={425} start={wf(s, 3, 'works')} />
        <Say x={1270} y={420} start={wf(s, 3, 'works')} size={56} color={OK} weight={900}>5 works!</Say>
      </Vis>
      <Vis a={h4}>
        <Tag x={960} y={400} center size={48} start={wf(s, 4, 'middle of four', 2)}>100 ÷ 25 = 4</Tag>
        <Strip x={212} y={660} n={25} tw={56} th={80} gap={4} start={h4} tileAt={(i) => h4 + Math.round(0.8 * i)} labels={{ 12: 4 }} labelAt={{ 12: wf(s, 4, 'middle of four', 2) }} green={[12]} greenAt={wf(s, 4, 'middle of four', 2)} numSize={48} red={range(9)} redAt={wf(s, 4, 'below one')} />
        <Brace x={212} y={660} from={0} to={11} tw={56} gap={4} up label="12" start={wf(s, 4, 'twelve')} />
        <Brace x={212} y={660} from={13} to={24} tw={56} gap={4} up label="12" start={wf(s, 4, 'each side')} />
        <EqP x={960} y={495} center size={60} color={ERR} parts={[[T`4 - 12`, wf(s, 4, 'four minus')], [T`< 1`, wf(s, 4, 'below one')]]} />
        <MarkIcon ok={false} size={54} x={1170} y={505} start={wf(s, 4, 'below one')} />
      </Vis>
    </Bg>
  );
};

// ---------- pairs ----------
const Pairs: SceneComponent = ({ scene: s }) => {
  const h4 = wf(s, 4, 'twenty pairs');
  const h5 = wf(s, 5, 'for big');
  const a9 = wf(s, 3, 'nine');
  const a16 = wf(s, 3, 'sixteen');
  const tags: Record<number, string> = {};
  const labels: Record<number, number> = {};
  const labelAt: Record<number, number> = {};
  for (let k = 0; k < 8; k++) {
    tags[k] = k % 2 === 0 ? 'odd' : 'even';
    labels[k] = 9 + k;
    labelAt[k] = Math.round(a9 + ((a16 - a9) * k) / 7);
  }
  const la = wf(s, 3, 'pairs of twenty-five', 2);
  return (
    <Bg>
      <Vis b={h4 - 6}>
        <Strip
          x={492} y={640} n={8} tw={110} th={96} start={wf(s, 0, 'first')} tileAt={(i) => at(s, 0, 0.08) + 3 * i}
          labels={labels} labelAt={labelAt} tags={tags} tagAt={wf(s, 1, 'odd even odd even')} ring={[0, 7]} ringAt={wf(s, 1, 'one end is odd')}
          arcs={[0, 1, 2, 3].map((i) => ({ i, a: i === 0 ? wf(s, 0, 'first with the last') : wf(s, 0, 'inward') + 12 * (i - 1), la: la + 6 * i, label: '25' }))}
        />
        <Tag x={130} y={170} size={48} start={wf(s, 0, 'even count')} end={wf(s, 2, 'same odd sum')}>even count: no middle</Tag>
        <EqP x={130} y={165} size={56} end={at(s, 3, 0)} parts={[[T`\text{odd} + \text{even} = \text{odd}`, wf(s, 2, 'same odd sum')]]} />
        <Say x={130} y={300} start={wf(s, 2, 'divides one hundred')} size={52} color={C.muted}>pair sum</Say>
        <Chip x={390} y={290} start={wf(s, 2, 'twenty-five')} text="25" hiAt={wf(s, 3, 'pairs of twenty-five')} />
        <Chip x={570} y={290} start={wf(s, 2, 'or five', 1)} text="5" hiAt={wf(s, 4, 'pairs of five', 2)} hiColor={VIO} />
        <Chip x={730} y={290} start={wf(s, 2, 'one is too')} text="1" badAt={wf(s, 2, 'too small')} />
        <EqP x={130} y={165} size={56} parts={[[T`100 \div 25 = 4 \text{ pairs}`, wf(s, 3, 'four pairs')], [T`\to 8 \text{ terms}`, wf(s, 3, 'eight terms')]]} />
      </Vis>
      <Vis a={h4} b={h5}>
        <Say x={130} y={200} start={h4} size={64} color={VIO}>pair sum 5</Say>
        <Say x={130} y={310} start={wf(s, 4, 'twenty pairs')} size={64} color={ERR}>100 ÷ 5 = 20 pairs</Say>
        <Say x={740} y={310} start={wf(s, 4, 'forty terms')} size={64} color={ERR}>→ 40 terms</Say>
        <MarkIcon ok={false} size={54} x={130} y={430} start={wf(s, 4, 'last term alone')} />
        <Say x={210} y={425} start={wf(s, 4, 'last term alone')} size={56} color={ERR}>the last term alone is over 5</Say>
        <Tag x={130} y={560} size={56} color={GRN} start={wf(s, 4, 'eight wins')}>8 wins again</Tag>
      </Vis>
      <Card x={310} y={320} w={1300} start={wf(s, 5, 'big totals')} style={{ fontSize: 64, fontWeight: 800, textAlign: 'center', padding: '30px 30px' }}>
        Big total? List its odd factors.
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Head: React.FC<{ letter: string; v: string; a: number; b?: number; x?: number; y?: number }> = ({ letter, v, a, b, x = 190, y = 175 }) => (
  <Say x={x} y={y} start={a} end={b} size={68}>
    <span style={{ color: ERR }}>{letter}</span>
    <span style={{ color: C.muted }}> · </span>
    {v}
  </Say>
);
const Traps: SceneComponent = ({ scene: s }) => {
  const t1 = wf(s, 1, 'seven') - 6;
  const t2 = at(s, 2, 0);
  const a18 = wf(s, 0, 'eighteen');
  const a22 = wf(s, 0, 'twenty-two');
  return (
    <Bg>
      <Head letter="A" v="5" a={4} b={t1} />
      <Vis b={t1}>
        <Strip x={170} y={400} n={5} tw={130} th={110} start={a18} tileAt={(i) => a18 + 4 * i} labels={{ 0: 18, 1: 19, 2: 20, 3: 21, 4: 22 }} labelAt={{ 0: a18, 1: a18 + 8, 2: a18 + 16, 3: a18 + 24, 4: a22 }} />
        <MarkIcon ok size={56} x={920} y={430} start={wf(s, 0, 'works')} />
        <Say x={1000} y={425} start={wf(s, 0, 'works')} size={56} color={OK} weight={900}>works</Say>
        <Tag x={190} y={580} size={52} color={ERR} start={wf(s, 0, 'longest')}>not the longest</Tag>
      </Vis>
      <Vis a={t1}>
        <Card x={120} y={160} w={790} start={wf(s, 1, 'seven')} color={ERR} style={{ height: 320 }}>{null}</Card>
        <Card x={1010} y={160} w={790} start={wf(s, 1, 'nine')} color={ERR} style={{ height: 320 }}>{null}</Card>
        <Head letter="B" v="7" a={wf(s, 1, 'seven')} x={170} y={170} />
        <Head letter="D" v="9" a={wf(s, 1, 'nine')} x={1060} y={170} />
        <EqP x={170} y={272} size={64} parts={[[T`100 \div 7`, wf(s, 1, 'divide')]]} />
        <EqP x={1060} y={272} size={64} parts={[[T`100 \div 9`, wf(s, 1, 'divide')]]} />
        <MarkIcon ok={false} size={54} x={170} y={383} start={wf(s, 1, 'neither')} />
        <Say x={250} y={374} start={wf(s, 1, 'neither')} size={52} color={ERR}>not whole</Say>
        <MarkIcon ok={false} size={54} x={1060} y={383} start={wf(s, 1, 'neither')} />
        <Say x={1140} y={374} start={wf(s, 1, 'neither')} size={52} color={ERR}>not whole</Say>
      </Vis>
      <Head letter="E" v="10" a={t2} y={510} />
      <Strip x={190} y={615} n={10} tw={96} th={96} gap={6} start={wf(s, 2, 'ten equal tens')} tileAt={(i) => wf(s, 2, 'ten equal tens') + 4 * i} labels={Object.fromEntries(range(10).map((i) => [i, 10]))} labelAt={Object.fromEntries(range(10).map((i) => [i, wf(s, 2, 'ten equal tens') + 4 * i]))} />
      <MarkIcon ok={false} size={56} x={190} y={745} start={wf(s, 2, 'but our')} />
      <Say x={270} y={735} start={wf(s, 2, 'but our')} size={56} color={ERR} weight={900}>not in a row</Say>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene: s }) => (
  <Bg>
    <Card x={160} y={230} w={1600} start={0} style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.3, padding: '28px 44px' }}>
      Write <Mark on={wf(s, 0, 'ninety')}>90</Mark> as a sum of at least two consecutive positive whole numbers.
    </Card>
    <Card x={160} y={540} w={1600} start={at(s, 1, 0.05)} style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.3, padding: '28px 44px' }}>
      What is the <Mark on={wf(s, 1, 'largest possible')}>largest possible</Mark> number of terms this time?
    </Card>
  </Bg>
);

// ---------- variant answer ----------
const VA: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const a2 = wf(s, 2, 'two through');
  const off = wf(s, 1, 'take off');
  const t1 = at(s, 1, 0);
  return (
    <Bg>
      <Stairs
        n={13} all x0={80} colW={68}
        appear={(i) => at(s, 0, 0.03) + 2 * i}
        gone={(i) => (i === 13 ? off : undefined)}
        lifts={[{ a: wf(s, 1, 'one more block') }]}
        labels={f < off || f >= a2} // 1..12 under the steps would give the count away
      />
      <EqP x={1060} y={170} size={52} end={t1} parts={[[T`1 + 2 + \cdots + 13`, wf(s, 0, 'one to thirteen')], [T`= 91`, wf(s, 0, 'ninety-one')]]} />
      <EqP x={1060} y={265} size={52} end={t1} color={ERR} parts={[[T`91 > 90`, wf(s, 0, 'one too many')]]} />
      <Vis b={t1}><MarkIcon ok={false} size={54} x={1060} y={375} start={wf(s, 0, 'thirteen or more')} /></Vis>
      <Say x={1135} y={370} size={52} color={ERR} weight={900} start={wf(s, 0, 'thirteen or more')} end={t1}>13 or more</Say>
      <EqP x={1060} y={170} size={56} end={a2 - 8} parts={[[T`91 - 13`, off + 10], [T`= 78`, wf(s, 1, 'seventy-eight')]]} />
      <Tag x={1060} y={290} size={48} color={GRN} start={wf(s, 1, 'one more block')}>+1 block each</Tag>
      <EqP x={1060} y={170} size={56} parts={[[T`2 + 3 + \cdots + 13`, a2], [T`= 90`, wf(s, 2, 'thirteen')]]} />
      <Confetti x={1380} y={570} start={wf(s, 3, 'twelve')} seed={11} />
      <Answer x={1380} y={570} value="12" start={wf(s, 3, 'twelve')} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => (
  <Bg>
    <Stairs x0={130} y0={780} n={8} colW={64} u={34} labels={false} appear={(i) => at(s, 0, 0.05 + 0.02 * i)} lifts={range(8).map((k) => ({ a: wf(s, 0, 'go shorter') + 6 * k }))} />
    <Tag x={800} y={250} size={48} start={wf(s, 0, 'smallest staircase')}>smallest staircase = the limit</Tag>
    <Tag x={800} y={380} size={48} color={GRN} start={wf(s, 0, 'go shorter')}>go shorter until lifts fit</Tag>
    <SignOff start={at(s, 1, 0.1)} text="Keep stacking!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  stairs: Stairs1,
  longest: Longest,
  middle: Middle,
  pairs: Pairs,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// ---------- thumbnail: blank tiles with "+" running off the edge toward "= 100" ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Longest', <span key="c" style={{ color: ERR }}>Chain?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      {range(5).map((i) => (
        <g key={i}>
          <rect x={10 + i * 160} y={110} width={110} height={120} rx={22} fill="#fff" stroke="#b9bfcb" strokeWidth={5} />
          <text x={10 + i * 160 + 135} y={192} textAnchor="middle" fontSize={80} fontWeight={900} fill={VIO}>+</text>
        </g>
      ))}
      <text x={340} y={430} textAnchor="middle" fontSize={170} fontWeight={900} fill={C.ink}>= 100</text>
    </svg>
  </ThumbFrame>
);
