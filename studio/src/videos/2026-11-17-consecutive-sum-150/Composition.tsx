import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Choices, Confetti, Mark } from '../../lib/ui';
import { CHIME, Brace, Card, Chime, Chip, ERR, Eq, GRN, LIFT, Ledger, MarkIcon, OK, PairBr, SLUG, Say, Stairs, Strip, Stg, TICK, Tag, VIO, Vis } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const Q = <>The number 150 is written as a sum of consecutive positive integers. What is the largest possible number of integers in the sum?</>;
const CH = [10, 12, 14, 15, 17];
const Big: React.FC<{ x: number; y: number; start: number; end?: number; children: React.ReactNode; size?: number; color?: string }> = ({ x, y, start, end, children, size = 76, color }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, opacity: o, color: color ?? C.ink, whiteSpace: 'nowrap' }}>{children}</div>;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  return (
    <Bg>
      <Say x={1350} y={190} center start={-12} size={250} color={GRN} weight={900}>150</Say>
      <Chip x={150} y={230} start={Math.round(L * 0.04)} text="10 in a row?" size={60} />
      <Say x={150} y={350} start={Math.round(L * 0.2)} size={56} color={C.muted}>or</Say>
      <Chip x={150} y={440} start={Math.round(L * 0.3)} text="12 in a row?" size={60} />
      <Strip x={316} y={690} n={12} start={Math.round(L * 0.05)} faint />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={170} w={1680} start={0} style={{ fontSize: 54, fontWeight: 600, lineHeight: 1.32, padding: '24px 36px' }}>
      The number <Mark on={at(scene, 0, 0.55)}>150</Mark> is written as a sum of <Mark on={at(scene, 0, 0.3)}>consecutive positive integers</Mark>. What is the{' '}
      <Mark on={at(scene, 1, 0.3)}>largest possible number of integers</Mark> in the sum?
    </Card>
    <Choices x={500} y={560} start={(i) => at(scene, 2, 0.25 + 0.1 * i)} items={CH} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1680} start={0} style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>{Q}</Card>
    <Strip x={170} y={400} n={3} tw={130} th={110} start={at(scene, 1, 0.3)} tileAt={(i) => at(scene, 1, 0.3 + 0.07 * i)} labels={{ 0: 7, 1: 8, 2: 9 }} labelAt={{ 0: at(scene, 1, 0.3), 1: at(scene, 1, 0.37), 2: at(scene, 1, 0.44) }} />
    <Say x={640} y={425} start={at(scene, 1, 0.12)} size={54} color={VIO}>consecutive = in a row</Say>
    <Say x={170} y={570} start={at(scene, 1, 0.7)} size={54}>positive = each number is 1 or more</Say>
    <Card x={160} y={690} w={1600} start={at(scene, 2, 0.1)} color={GRN} style={{ fontSize: 56, fontWeight: 700, textAlign: 'center', padding: '14px 24px' }}>
      <b style={{ color: GRN }}>LONGEST</b> run that adds to 150
    </Card>
  </Bg>
);

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Q}</Card>
    <Choices x={130} y={540} start={() => 4} items={CH} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1020} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      Write 100 as a sum of consecutive positive integers. What is the largest possible number of integers?
    </Card>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- stairs ----------
const Stairs1: SceneComponent = ({ scene }) => (
  <Bg>
    <Stairs
      n={10}
      appear={(i) => (i <= 3 ? at(scene, 0, 0.3 + 0.12 * (i - 1)) : at(scene, 0, 0.75 + 0.025 * (i - 4)))}
    />
    <PairBr n={10} label="11" pairs={[
      { i: 1, a: at(scene, 1, 0.35) }, { i: 2, a: at(scene, 1, 0.65) },
      { i: 3, a: at(scene, 2, 0.02) }, { i: 4, a: at(scene, 2, 0.14) }, { i: 5, a: at(scene, 2, 0.26) },
    ]} />
    <Tag x={900} y={170} start={at(scene, 0, 0.1)} end={at(scene, 1, 0)}>smallest run = staircase</Tag>
    <Eq x={900} y={170} start={at(scene, 2, 0.4)} tex="5 \times 11 = 55" size={56} />
    <Tag x={900} y={270} start={at(scene, 2, 0.8)} color={GRN}>1 to 10 = 55</Tag>
  </Bg>
);

// ---------- lift ----------
const PX = 960;
const Lift: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hide3 = at(scene, 2, 0);
  const sums = [['55', 0.04], ['65', 0.17], ['75', 0.3], ['…', 0.42]] as const;
  return (
    <Bg>
      <Vis b={hide3}>
        <Stairs n={10} lifts={[{ a: at(scene, 0, 0.4), b: at(scene, 1, 0.04) }, { a: at(scene, 1, 0.15) }, { a: at(scene, 1, 0.28) }]} />
      </Vis>
      <Tag x={PX} y={170} start={at(scene, 0, 0.5)} end={at(scene, 1, 0)}>+10</Tag>
      <Vis a={at(scene, 1, 0.02)} b={hide3}>
        <div style={{ position: 'absolute', left: PX, top: 170, fontSize: 80, fontWeight: 900, whiteSpace: 'nowrap' }}>
          {sums.map(([s, t], k) => (
            <span key={s} style={{ opacity: ease(f, at(scene, 1, t), 8) }}>
              {s === '…' ? s : <>{s[0]}<span style={{ color: OK }}>{s[1]}</span></>}
              {k < 3 ? ', ' : ''}
            </span>
          ))}
        </div>
      </Vis>
      <Tag x={PX} y={300} start={at(scene, 1, 0.5)} end={hide3} color={OK}>always ends in 5</Tag>
      <Big x={PX} y={420} start={at(scene, 1, 0.7)} end={hide3} size={110}>
        15<span style={{ color: ERR }}>0</span>
      </Big>
      <Ledger x={PX} y={570} rows={[{ a: at(scene, 1, 0.9), text: '10', ok: false }, { a: at(scene, 4, 0.88), text: '12', ok: true }]} />
      <Vis a={hide3 - 4}>
        <Stairs n={12} appear={(i) => at(scene, 2, 0.02 + 0.015 * i)} lifts={[0, 1, 2, 3, 4, 5].map((k) => ({ a: at(scene, 4, 0.22 + 0.07 * k) }))} />
        <PairBr n={12} label="13" pairs={[1, 2, 3, 4, 5, 6].map((i) => ({ i, a: at(scene, 2, 0.35 + 0.08 * (i - 1)), end: at(scene, 4, 0) }))} />
      </Vis>
      <Eq x={PX} y={170} start={at(scene, 2, 0.7)} tex="6 \times 13 = 78" size={56} />
      <Eq x={PX} y={265} start={at(scene, 3, 0.1)} tex="150 - 78 = 72" size={56} />
      <Eq x={PX} y={360} start={at(scene, 3, 0.55)} tex="72 = 12 \times 6" size={56} />
      <Eq x={PX} y={455} start={at(scene, 4, 0.75)} tex="7 + 8 + \cdots + 18 = 150" size={50} />
      <MarkIcon ok size={54} x={PX + 640} y={458} start={at(scene, 4, 0.85)} />
    </Bg>
  );
};

// ---------- longest ----------
const LPX = 1250;
const Longest: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hi = f >= at(scene, 5, 0.15) ? [1, 15] : [];
  const e2 = at(scene, 2, 0);
  const e4 = at(scene, 4, 0);
  const e6 = at(scene, 5, 0);
  return (
    <Bg>
      <Stairs
        n={17}
        appear={(i) => (i <= 16 ? at(scene, 0, 0.04 + 0.012 * i) : at(scene, 1, 0.15))}
        gone={(i) => (i === 17 ? at(scene, 2, 0) : i === 16 ? at(scene, 4, 0.05) : undefined)}
        lifts={[{ a: at(scene, 3, 0.35), b: at(scene, 4, 0), fill: 14 }, { a: at(scene, 4, 0.78) }, { a: at(scene, 4, 0.9) }]}
        labelAt={at(scene, 5, 0.15)}
        hi={hi}
        showAlways={[17]}
      />
      <PairBr n={16} label="17" pairs={[1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ i, a: at(scene, 0, 0.3 + 0.07 * (i - 1)), end: at(scene, 1, 0.1) }))} />
      <Tag x={LPX} y={170} start={at(scene, 0, 0.35)} end={e2}>8 pairs of 17</Tag>
      <Eq x={LPX} y={255} start={at(scene, 0, 0.8)} end={e2} tex="8 \times 17 = 136" size={52} />
      <Eq x={LPX} y={345} start={at(scene, 1, 0.3)} end={e2} tex="136 + 17 = 153" size={52} />
      <Eq x={LPX} y={435} start={at(scene, 1, 0.6)} end={e2} tex="153 > 150" size={52} color={ERR} />
      <Eq x={LPX} y={170} start={at(scene, 2, 0.3)} end={e4} tex="150 - 136 = 14" size={52} />
      <Tag x={LPX} y={250} start={at(scene, 2, 0.7)} end={e4}>14 blocks left</Tag>
      <Tag x={LPX} y={330} start={at(scene, 3, 0.1)} end={e4}>1 lift = 16 blocks</Tag>
      <Vis b={e4}>
        <Card x={LPX} y={410} w={620} start={at(scene, 3, 0.6)} color={ERR} style={{ fontSize: 36, fontWeight: 800, padding: '12px 14px', whiteSpace: 'nowrap' }}>
          14 is not a multiple of 16
        </Card>
      </Vis>
      <Tag x={LPX} y={170} start={at(scene, 4, 0.2)} end={e6} color={GRN}>1 to 15 = 120</Tag>
      <Eq x={LPX} y={255} start={at(scene, 4, 0.42)} end={e6} tex="150 - 120 = 30" size={52} />
      <Eq x={LPX} y={345} start={at(scene, 4, 0.62)} end={e6} tex="30 = 15 \times 2" size={52} />
      <Eq x={1200} y={170} start={at(scene, 5, 0.5)} tex="3 + 4 + \cdots + 17 = 150" size={44} />
      <MarkIcon ok size={54} x={1800} y={176} start={at(scene, 5, 0.6)} />
      <Ledger x={LPX} y={650} glow={at(scene, 6, 0.1)} rows={[
        { a: at(scene, 1, 0.8), text: '17 or more', ok: false },
        { a: at(scene, 3, 0.85), text: '16', ok: false },
        { a: at(scene, 5, 0.8), text: '15', ok: true },
      ]} />
      <Confetti x={1640} y={430} start={at(scene, 6, 0.76)} seed={7} />
      <Answer x={1640} y={430} value="15" start={at(scene, 6, 0.76)} chime={CHIME} />
      <Tag x={1640} y={565} center start={at(scene, 6, 0.82)} color={GRN}>Choice D</Tag>
    </Bg>
  );
};

// ---------- middle ----------
const Middle: SceneComponent = ({ scene }) => {
  const hide2 = at(scene, 2, 0);
  const hide5 = at(scene, 5, 0);
  const hide6 = at(scene, 6, 0);
  const odd = ['1', '3', '5', '15', '25', '75'];
  return (
    <Bg>
      <Vis b={hide2}>
        <Strip x={753} y={180} n={3} tw={130} th={110} start={at(scene, 0, 0.3)} tileAt={(i) => at(scene, 0, 0.28 + 0.06 * i)} labels={{ 0: 3, 1: 4, 2: 5 }} green={[1]} greenAt={at(scene, 0, 0.5)} />
        <Eq x={960} y={340} center start={at(scene, 0, 0.62)} tex="3 + 4 + 5 = 3 \times 4" size={64} />
        <Card x={430} y={520} w={1060} start={at(scene, 1, 0.15)} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center' }}>
          odd count: sum = count × middle
        </Card>
      </Vis>
      <Say x={960} y={170} center start={at(scene, 2, 0.1)} size={58}>the count must divide 150</Say>
      {odd.map((t, k) => (
        <Chip key={t} x={450 + k * 170} y={290} start={at(scene, 2, 0.4 + 0.09 * k)} text={t} hiAt={t === '15' ? at(scene, 3, 0.05) : t === '25' ? at(scene, 5, 0.05) : undefined} hiColor={t === '25' ? C.amber : GRN} badAt={t === '75' ? at(scene, 6, 0.2) : undefined} />
      ))}
      <Vis a={at(scene, 3, 0)} b={hide5}>
        <Eq x={800} y={410} center start={at(scene, 3, 0.1)} tex="\dfrac{150}{15} = 10" size={60} />
        <Strip x={154} y={640} n={15} start={at(scene, 3, 0.35)} tileAt={(i) => at(scene, 3, 0.3 + 0.01 * i)} labels={{ 7: 10, 0: 3, 14: 17 }} labelAt={{ 7: at(scene, 3, 0.6), 0: at(scene, 4, 0.45), 14: at(scene, 4, 0.55) }} green={[7]} greenAt={at(scene, 3, 0.6)} />
        <Brace x={154} y={640} from={0} to={6} up label="7" start={at(scene, 4, 0.1)} />
        <Brace x={154} y={640} from={8} to={14} up label="7" start={at(scene, 4, 0.25)} />
        <Check x={1250} y={425} start={at(scene, 4, 0.8)}>15 works!</Check>
      </Vis>
      <Vis a={hide5} b={hide6}>
        <Tag x={960} y={400} center start={at(scene, 5, 0.1)}>middle 6</Tag>
        <Strip x={212} y={660} n={25} tw={56} th={80} gap={4} start={at(scene, 5, 0.15)} tileAt={(i) => at(scene, 5, 0.12 + 0.005 * i)} labels={{ 12: 6 }} green={[12]} numSize={48} />
        <Brace x={212} y={660} from={0} to={11} tw={56} gap={4} up label="12" start={at(scene, 5, 0.5)} />
        <Eq x={960} y={480} center start={at(scene, 5, 0.75)} tex="6 - 12 < 1" size={60} color={ERR} />
        <MarkIcon ok={false} size={54} x={1230} y={492} start={at(scene, 5, 0.85)} />
      </Vis>
      <Tag x={1022} y={390} center start={at(scene, 6, 0.55)} color={GRN}>best odd count</Tag>
    </Bg>
  );
};

// ---------- pairs ----------
const PTX = 330;
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hide4 = at(scene, 4, 0);
  const hide7 = at(scene, 7, 0);
  const tags: Record<number, string> = {};
  for (let i = 0; i < 12; i++) tags[i] = i % 2 === 0 ? 'odd' : 'even';
  const row = (a: number, extra = 0): React.CSSProperties => ({ opacity: ease(f, a, 10), height: 76, display: 'flex', alignItems: 'center', gap: 28, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap', transform: `translateX(${(1 - ease(f, a, 10)) * 20}px)`, paddingLeft: extra });
  const grey = (a: number): React.CSSProperties => ({ ...row(a), color: C.muted });
  return (
    <Bg>
      <Vis b={hide4}>
        <Strip
          x={316} y={660} n={12} start={at(scene, 0, 0.15)} tileAt={(i) => at(scene, 0, 0.12 + 0.02 * i)}
          labels={{ 0: 7, 11: 18, 1: 8, 10: 17 }} labelAt={{ 1: at(scene, 1, 0.45), 10: at(scene, 1, 0.45) }}
          tags={tags} tagAt={at(scene, 2, 0.1)} ring={[0, 11]} ringAt={at(scene, 2, 0.6)}
          arcs={[
            { i: 0, a: at(scene, 0, 0.6), la: at(scene, 1, 0.3), label: '25' },
            { i: 1, a: at(scene, 1, 0.5), label: '25' },
            ...[2, 3, 4, 5].map((i) => ({ i, a: at(scene, 1, 0.68 + 0.06 * (i - 2)), label: '25' })),
          ]}
        />
        <Tag x={PTX} y={175} start={at(scene, 0, 0.1)} end={at(scene, 3, 0)}>even count: no middle</Tag>
        <Eq x={PTX} y={165} start={at(scene, 3, 0.25)} tex="\text{odd} + \text{even} = \text{odd}" size={56} />
        <Card x={1180} y={160} w={640} start={at(scene, 3, 0.65)} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center', padding: '12px 14px' }}>
          pairs × pair sum = 150
        </Card>
      </Vis>
      <Vis a={at(scene, 4, 0)} b={hide7}>
        <Card x={150} y={150} w={900} start={at(scene, 4, 0.05)} style={{ padding: '14px 40px' }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: GRN, height: 66 }}>pairs × pair sum = 150</div>
          <div style={{ display: 'flex', gap: 28, fontSize: 38, fontWeight: 800, color: C.muted, height: 56 }}>
            <div style={{ width: 230 }}>pair sum</div>
            <div>pairs</div>
          </div>
          <div style={row(at(scene, 4, 0.45))}><div style={{ width: 230 }}>75</div><div>2 pairs</div></div>
          <div style={row(at(scene, 4, 0.8))}><div style={{ width: 230 }}>25</div><div>6 pairs</div></div>
          <div style={row(at(scene, 5, 0.1))}>
            <div style={{ width: 230 }}>15</div>
            <div>10 pairs</div>
            <div style={{ color: ERR, opacity: ease(f, at(scene, 5, 0.35), 10) }}>→ 20 numbers</div>
          </div>
          {[5, 3, 1].map((v, k) => (
            <div key={v} style={grey(at(scene, 6, 0.3 + 0.15 * k))}>
              <div style={{ width: 230 }}>{v}</div>
              <MarkIcon ok={false} size={50} start={at(scene, 6, 0.3 + 0.15 * k)} />
            </div>
          ))}
        </Card>
        <Card x={1090} y={440} w={740} start={at(scene, 5, 0.55)} color={ERR} style={{ display: 'flex', alignItems: 'center', gap: 20, fontSize: 44, fontWeight: 800, padding: '14px 24px', opacity: ease(f, at(scene, 5, 0.55), 10) * (1 - ease(f, at(scene, 6, 0), 8)) }}>
          <MarkIcon ok={false} size={50} start={at(scene, 5, 0.6)} />
          last number ≥ 20 &gt; 15
        </Card>
        <Card x={1090} y={300} w={740} start={at(scene, 6, 0.7)} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center' }}>best even: 12</Card>
        <Card x={1090} y={440} w={740} start={at(scene, 6, 0.85)} color={OK} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center' }}>best odd: <span style={{ color: OK }}>15</span> wins</Card>
      </Vis>
      <Card x={310} y={320} w={1300} start={at(scene, 7, 0.15)} style={{ fontSize: 64, fontWeight: 800, textAlign: 'center', padding: '30px 30px' }}>
        Big total? List its odd factors.
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const Head: React.FC<{ letter: string; v: string; a: number; b?: number }> = ({ letter, v, a, b }) => (
  <Say x={190} y={175} start={a} end={b} size={68}>
    <span style={{ color: ERR }}>{letter}</span>
    <span style={{ color: C.muted }}> · </span>
    {v}
  </Say>
);
const Traps: SceneComponent = ({ scene }) => {
  const a1 = at(scene, 1, 0);
  const a2 = at(scene, 2, 0);
  const a3 = at(scene, 3, 0);
  return (
    <Bg>
      <Card x={120} y={150} w={1680} start={0} style={{ height: 620 }}>{null}</Card>
      <Head letter="A" v="10" a={4} b={a1} />
      <Eq x={1200} y={290} start={at(scene, 0, 0.2)} end={at(scene, 0, 0.55)} tex="\dfrac{150}{10} = 15" size={60} />
      <Vis b={a1}>
        <Strip x={190} y={640} n={10} tw={90} th={90} gap={6} start={at(scene, 0, 0.3)} arcBase={50} arcStep={42}
          arcs={[0, 1, 2, 3, 4].map((i) => ({ i, a: at(scene, 0, 0.5 + 0.05 * i) }))} />
        <Eq x={1200} y={290} start={at(scene, 0, 0.62)} tex="\dfrac{150}{5} = 30" size={60} />
        <Say x={1200} y={440} start={at(scene, 0, 0.78)} size={48} color={ERR}>30 is even</Say>
        <Say x={1200} y={510} start={at(scene, 0, 0.9)} size={44} color={C.muted}>a pair sum must be odd</Say>
      </Vis>
      <Vis a={a1} b={a2}>
        <Eq x={300} y={330} start={at(scene, 1, 0.3)} tex="7 + 8 + \cdots + 18 = 150" size={56} />
        <MarkIcon ok size={56} x={1060} y={335} start={at(scene, 1, 0.45)} />
        <Tag x={300} y={470} start={at(scene, 1, 0.7)} color={ERR}>not the longest</Tag>
      </Vis>
      <Head letter="B" v="12" a={a1} b={a2} />
      <Head letter="C" v="14" a={a2} b={a3} />
      <Vis a={a2} b={a3}>
        <Say x={300} y={320} start={at(scene, 2, 0.15)} size={56}>14 numbers = 7 pairs</Say>
        <Eq x={300} y={430} start={at(scene, 2, 0.5)} tex="150 \div 7" size={64} color={ERR} />
        <MarkIcon ok={false} size={56} x={640} y={437} start={at(scene, 2, 0.65)} />
        <Say x={730} y={440} start={at(scene, 2, 0.65)} size={48} color={ERR}>not whole</Say>
      </Vis>
      <Head letter="E" v="17" a={a3} />
      <Stairs x0={250} y0={730} n={17} colW={40} u={22} labels={false} appear={(i) => at(scene, 3, 0.1 + 0.02 * i)} />
      <Say x={1150} y={290} start={at(scene, 3, 0.5)} size={100} color={GRN} weight={900}>150</Say>
      <Eq x={980} y={450} start={at(scene, 4, 0.25)} tex="1 + 2 + \cdots + 17 = 153 > 150" size={46} color={ERR} />
      <Tag x={980} y={600} start={at(scene, 4, 0.7)} color={GRN} size={46}>Check the smallest run first!</Tag>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={240} w={1600} start={0} style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.3, padding: '28px 44px' }}>
      Write <Mark on={at(scene, 0, 0.4)}>100</Mark> as a sum of consecutive positive integers.
    </Card>
    <Card x={160} y={500} w={1600} start={at(scene, 1, 0.1)} style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.3, padding: '28px 44px' }}>
      What is the <Mark on={at(scene, 1, 0.45)}>largest possible</Mark> number of integers?
    </Card>
  </Bg>
);

// ---------- variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const h2 = at(scene, 2, 0);
  const h3 = at(scene, 3, 0);
  const h4 = at(scene, 4, 0);
  const h5 = at(scene, 5, 0);
  return (
    <Bg>
      <Vis b={h5}>
        <Card x={160} y={140} w={760} start={at(scene, 0, 0.1)} style={{ height: 220, fontSize: 46, fontWeight: 800, textAlign: 'center', padding: '14px' }}>odd counts</Card>
        <Card x={1000} y={140} w={760} start={at(scene, 0, 0.1)} style={{ height: 220, fontSize: 46, fontWeight: 800, textAlign: 'center', padding: '14px' }}>odd pair sums</Card>
        {[1, 5, 25].map((v, k) => (
          <Chip key={`a${v}`} x={300 + k * 170} y={250} start={at(scene, 0, 0.45 + 0.1 * k)} text={String(v)} hiAt={v === 25 ? at(scene, 1, 0.05) : v === 5 ? at(scene, 2, 0.05) : undefined} hiColor={v === 25 ? C.amber : GRN} />
        ))}
        {[1, 5, 25].map((v, k) => (
          <Chip key={`b${v}`} x={1140 + k * 170} y={250} start={at(scene, 0, 0.6 + 0.1 * k)} text={String(v)} hiAt={v === 25 ? at(scene, 3, 0.05) : undefined} hiColor={C.amber} badAt={v === 5 ? at(scene, 5, 0.3) : v === 1 ? at(scene, 5, 0.5) : undefined} />
        ))}
        <Say x={960} y={372} center start={at(scene, 0, 0.3)} end={h2} size={44} color={C.muted}>both divide 100</Say>
      </Vis>
      <Vis a={at(scene, 1, 0)} b={h2}>
        <Eq x={300} y={450} start={at(scene, 1, 0.2)} tex="\dfrac{100}{25} = 4" size={60} />
        <Strip x={212} y={640} n={25} tw={56} th={80} gap={4} start={at(scene, 1, 0.3)} tileAt={(i) => at(scene, 1, 0.28 + 0.005 * i)} labels={{ 12: 4 }} green={[12]} numSize={48} />
        <Brace x={212} y={720} from={0} to={11} tw={56} gap={4} label="12" start={at(scene, 1, 0.55)} />
        <MarkIcon ok={false} size={54} x={900} y={470} start={at(scene, 1, 0.75)} />
        <Say x={980} y={470} start={at(scene, 1, 0.75)} size={50} color={ERR}>no room</Say>
      </Vis>
      <Vis a={h2} b={h3}>
        <Eq x={300} y={450} start={at(scene, 2, 0.2)} tex="\dfrac{100}{5} = 20" size={60} />
        <Strip x={619} y={620} n={5} tw={130} th={110} start={at(scene, 2, 0.4)} labels={{ 0: 18, 1: 19, 2: 20, 3: 21, 4: 22 }} green={[2]} greenAt={at(scene, 2, 0.5)} />
        <MarkIcon ok size={54} x={1400} y={470} start={at(scene, 2, 0.8)} />
      </Vis>
      <Vis a={h3} b={h4}>
        <Eq x={300} y={450} start={at(scene, 3, 0.2)} tex="\dfrac{100}{25} = 4 \ \text{pairs}" size={60} />
        <Say x={1150} y={470} start={at(scene, 3, 0.65)} size={64} color={GRN} weight={900}>8 numbers</Say>
      </Vis>
      <Vis a={h4} b={h5}>
        <Strip
          x={492} y={640} n={8} tw={110} th={96}
          start={at(scene, 4, 0.1)}
          tileAt={(i) => at(scene, 4, i === 3 || i === 4 ? 0.1 : i === 2 || i === 5 ? 0.45 : i === 1 || i === 6 ? 0.55 : 0.65)}
          labels={{ 3: 12, 4: 13, 0: 9, 7: 16 }} labelAt={{ 0: at(scene, 4, 0.68), 7: at(scene, 4, 0.68) }}
          arcs={[
            { i: 3, a: at(scene, 4, 0.2), label: '25' }, { i: 2, a: at(scene, 4, 0.5), label: '25' },
            { i: 1, a: at(scene, 4, 0.6), label: '25' }, { i: 0, a: at(scene, 4, 0.7), label: '25' },
          ]}
        />
        <Tag x={1450} y={450} start={at(scene, 4, 0.4)}>+3 each way</Tag>
        <MarkIcon ok size={54} x={1500} y={540} start={at(scene, 4, 0.85)} />
      </Vis>
      <Chip x={300} y={190} start={at(scene, 5, 0.1)} text="5" badAt={at(scene, 5, 0.3)} />
      <Say x={450} y={198} start={at(scene, 5, 0.1)} size={56}>→ 20 pairs</Say>
      <Chip x={300} y={310} start={at(scene, 5, 0.25)} text="1" badAt={at(scene, 5, 0.5)} />
      <Say x={450} y={318} start={at(scene, 5, 0.25)} size={56}>→ 100 pairs</Say>
      <Tag x={300} y={440} start={at(scene, 5, 0.45)} color={ERR}>way too many</Tag>
      <Confetti x={1450} y={460} start={at(scene, 5, 0.86)} seed={11} />
      <Answer x={1450} y={460} value="8" start={at(scene, 5, 0.86)} chime={CHIME} />
      <Say x={1450} y={605} center start={at(scene, 5, 0.9)} size={46}>longest run: 8 numbers</Say>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={180} w={780} start={at(scene, 0, 0.1)} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
      <div style={{ color: VIO }}>odd length</div>sum = count × middle
    </Card>
    <Card x={1020} y={180} w={780} start={at(scene, 0, 0.5)} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
      <div style={{ color: VIO }}>even length</div>sum = pairs × pair sum
    </Card>
    <Stairs x0={480} y0={780} n={8} colW={64} u={34} labels={false} appear={(i) => at(scene, 1, 0.1 + 0.04 * i)} />
    <Say x={960} y={430} center start={at(scene, 1, 0.25)} size={46} color={GRN}>start here ↓</Say>
    <Tag x={1100} y={560} start={at(scene, 1, 0.6)}>test counts long → short</Tag>
    <SignOff start={at(scene, 2, 0.1)} text="Keep adding!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  stairs: Stairs1,
  lift: Lift,
  longest: Longest,
  middle: Middle,
  pairs: Pairs,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: a staircase lifted by purple layers, with a big "?" ----------
export const Thumb: React.FC = () => {
  const u = 40;
  const w = 64;
  const y0 = 560;
  const lifts = 3;
  return (
    <ThumbFrame
      chip="AMC 8 Practice"
      lines={[<span key="a" style={{ color: ERR }}>Longest</span>, <span key="b">run to</span>, <span key="c" style={{ color: GRN }}>150?</span>]}
    >
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {Array.from({ length: 9 }, (_, k) => {
          const i = k + 1;
          return (
            <g key={i}>
              {Array.from({ length: i }, (_, b) => (
                <rect key={b} x={40 + k * w + 2} y={y0 - lifts * u - (b + 1) * u + 2} width={w - 4} height={u - 4} rx={5} fill="#fff" stroke="#b9bfcb" strokeWidth={3} />
              ))}
              {Array.from({ length: lifts }, (_, b) => (
                <rect key={`l${b}`} x={40 + k * w + 2} y={y0 - (b + 1) * u + 2} width={w - 4} height={u - 4} rx={5} fill={LIFT} stroke={VIO} strokeWidth={3} />
              ))}
            </g>
          );
        })}
        <circle cx={150} cy={170} r={84} fill={ERR} />
        <text x={150} y={207} textAnchor="middle" fontSize={120} fontWeight={900} fill="#fff">?</text>
      </svg>
    </ThumbFrame>
  );
};
