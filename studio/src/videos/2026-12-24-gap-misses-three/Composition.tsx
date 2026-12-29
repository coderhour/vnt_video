import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti } from '../../lib/ui';
import { AMB, Badge, CHOICE_TEX, Card, Chime, Choices, ERR, Eq, Eqs, GCOL, GRN, MarkIcon, SLUG, Say, TICK, Tag, Tile, VIO, Vis, cue, gc, lineEnd, mv } from './parts';

export { SLUG };

const NB = '\u00a0';
const N30 = range(30).map((i) => i + 1);
const N20 = range(20).map((i) => i + 1);

// ---------- layouts: number n -> tile position ----------
/** Counting order, 10 per row. */
const plain = (n: number, y: number, pitch = 130, x0 = 323, py = 125) => ({ x: x0 + ((n - 1) % 10) * pitch, y: y + Math.floor((n - 1) / 10) * py });
/** Groups scene: one row per remainder (1, 2, then 0), so 1 2 3 stand in one column. */
const RY = [225, 420, 615];
const RX = 460;
const RP = 138;
const sorted = (n: number) => ({ x: RX + Math.floor((n - 1) / 3) * RP, y: RY[(n - 1) % 3] });
const ROW_R = [1, 2, 0]; // remainder of each row

/** The three groups as compact rows of ten. */
const GroupRows: React.FC<{ x: number; y: number; s?: number; pitch?: number; py?: number; dim?: (r: number, n: number) => number; ring?: (n: number) => string | undefined; o?: number }> = ({ x, y, s = 78, pitch = 90, py = 100, dim, ring, o = 1 }) => (
  <>
    {N30.map((n) => (
      <Tile key={n} n={n} x={x + Math.floor((n - 1) / 3) * pitch} y={y + ((n - 1) % 3) * py} s={s} color={gc(n)} dim={dim?.(n % 3, n) ?? 0} ring={ring?.(n)} o={o} />
    ))}
  </>
);

/** Arrows hopping +3 along a row of the groups scene, from tile n. */
const Hops: React.FC<{ n: number; count: number; start: (k: number) => number }> = ({ n, count, start }) => {
  const f = useCurrentFrame();
  return (
    <Stage>
      {range(count).map((k) => {
        const a = sorted(n + 3 * k);
        const x1 = a.x + 62;
        const x2 = a.x + RP + 42;
        const y = a.y - 17;
        const o = ease(f, start(k), 10);
        return (
          <g key={k} opacity={o}>
            <path d={`M${x1} ${y} Q${(x1 + x2) / 2} ${y - 40} ${x2} ${y}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            <path d={`M${x2 - 23} ${y} L${x2} ${y} L${x2 - 8} ${y - 21}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            <text x={(x1 + x2) / 2} y={y - 28} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.ink}>+3</text>
          </g>
        );
      })}
    </Stage>
  );
};

const Verdict: React.FC<{ x: number; y: number; ok: boolean; start: number; size?: number; children: React.ReactNode }> = ({ x, y, ok, start, size = 52, children }) => {
  const o = ease(useCurrentFrame(), start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', color: ok ? GRN : ERR, opacity: o }}>
      <MarkIcon ok={ok} size={64} start={start} />
      {children}
    </div>
  );
};

/** The puzzle's figure: numbers 1 to 30 on tiles, and ? minus ?. */
const Figure: React.FC<{ x: number; y: number; last: number; s?: number }> = ({ x, y, last, s = 96 }) => {
  const p = s + 16;
  return (
    <>
      {[1, 2, 3].map((n, i) => <Tile key={n} n={n} x={x + i * p} y={y} s={s} />)}
      <Say x={x + 3 * p + s / 2} y={y + 8} center start={0} size={56}>…</Say>
      <Tile n={last} x={x + 4 * p} y={y} s={s} />
      <Tile n="?" x={x + 5.6 * p} y={y} s={s} color="#5b6477" />
      <Say x={x + 6.6 * p + s / 2 - 8} y={y + s / 2 - 48} center start={0} size={70} weight={900}>−</Say>
      <Tile n="?" x={x + 7.5 * p} y={y} s={s} color="#5b6477" />
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Tile n="?" x={480} y={190} s={300} color="#5b6477" />
      <Tile n="?" x={1140} y={190} s={300} color="#5b6477" o={ease(f, cue(scene, 0, 'numbers'), 8)} />
      <Say x={960} y={220} center start={cue(scene, 0, 'subtract')} size={170} weight={900}>−</Say>
      <Tag x={960} y={560} center start={cue(scene, 0, 'three')} size={84}>÷ 3</Tag>
      <Say x={960} y={715} center start={cue(scene, 0, 'not')} size={64}>doesn't go in evenly?</Say>
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Not: React.FC<{ start: number }> = ({ start }) => (
  <span style={{ fontWeight: 900, backgroundImage: `linear-gradient(${ERR}, ${ERR})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 96%', backgroundSize: `${100 * ease(useCurrentFrame(), start, 12)}% 7px` }}>not</span>
);
const Question: SceneComponent = ({ scene }) => {
  const pulses = ['one hundred', 'two hundred', 'three hundred', 'three hundred ninety', 'four hundred'].map((p) => cue(scene, 3, p));
  return (
    <AbsoluteFill>
      <Card x={120} y={150} w={1680} start={0} style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.35, padding: '28px 44px', textAlign: 'center', textWrap: 'balance' }}>
        Two different whole numbers are chosen from 1 to{NB}30. For how many of these pairs is the difference <Not start={cue(scene, 2, 'not')} /> a multiple of{NB}3?
      </Card>
      <Figure x={458} y={500} last={30} s={104} />
      <Choices x={960} y={690} center texs={CHOICE_TEX} size={60} start={2} pulse={(i) => pulses[i]} />
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, p: string, nth = 0) => ease(f, cue(scene, i, p, 0, nth), 10);
  return (
    <AbsoluteFill>
      <Say x={960} y={128} center start={0} size={50} weight={700}>How many pairs from 1 to 30 have a difference that's not a multiple of 3?</Say>
      <Tile n={2} x={200} y={225} s={110} o={o(0, 'two')} />
      <Tile n={9} x={340} y={225} s={110} o={o(0, 'nine')} />
      <Eqs x={540} y={228} size={84} parts={[{ t: '9 - 2', at: cue(scene, 0, 'difference') }, { t: '\\;=7', at: cue(scene, 0, 'seven') }]} />
      <Verdict x={1060} y={245} ok start={cue(scene, 0, 'not')}>not a multiple of 3: counts</Verdict>
      <Tile n={2} x={200} y={375} s={110} o={o(1, 'two')} />
      <Tile n={8} x={340} y={375} s={110} o={o(1, 'eight')} />
      <Eqs x={540} y={378} size={84} parts={[{ t: '8 - 2', at: cue(scene, 1, 'difference') }, { t: '\\;=6', at: cue(scene, 1, 'six') }]} />
      <Verdict x={1060} y={395} ok={false} start={cue(scene, 1, 'multiple')}>a multiple of 3: out</Verdict>
      <Tile n={9} x={200} y={525} s={110} o={o(2, 'nine')} />
      <Tile n={2} x={340} y={525} s={110} o={o(2, 'two')} />
      <Say x={505} y={542} start={cue(scene, 2, 'same')} size={56}>is the same pair as</Say>
      <Tile n={2} x={1060} y={525} s={110} o={o(2, 'two', 1)} />
      <Tile n={9} x={1200} y={525} s={110} o={o(2, 'two', 1)} />
      <Choices x={960} y={705} center texs={CHOICE_TEX} start={0} />
    </AbsoluteFill>
  );
};

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Card x={100} y={140} w={1120} start={0} style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.32, padding: '24px 38px', textAlign: 'center', textWrap: 'balance' }}>
      Two different whole numbers are chosen from 1 to{NB}30. For how many of these pairs is the difference <b>not</b> a multiple of{NB}3?
    </Card>
    <Figure x={192} y={510} last={30} />
    <Choices x={660} y={690} center texs={CHOICE_TEX} size={52} start={0} />
    <Countdown scene={scene} seconds={5} x={1540} y={480} tick={TICK} />
  </AbsoluteFill>
);
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Card x={100} y={140} w={1120} start={0} style={{ fontSize: 54, fontWeight: 700, lineHeight: 1.32, padding: '24px 38px', textAlign: 'center', textWrap: 'balance' }}>
      Two different whole numbers are chosen from 1 to{NB}20. For how many of these pairs is the difference <b>not</b> a multiple of{NB}4?
    </Card>
    {N20.map((n) => <Tile key={n} n={n} {...plain(n, 530, 112, 105, 116)} s={98} />)}
    <Countdown scene={scene} seconds={5} x={1540} y={480} tick={TICK} />
  </AbsoluteFill>
);

// ---------- all ----------
const Slot: React.FC<{ x: number; start: number; children: React.ReactNode }> = ({ x, start, children }) => (
  <Card x={x} y={500} w={340} start={start} color={VIO} style={{ fontSize: 56, fontWeight: 900, color: VIO, textAlign: 'center', padding: '10px 0', whiteSpace: 'nowrap' }}>{children}</Card>
);
const All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const first = cue(scene, 1, 'thirty choices');
  const second = cue(scene, 1, 'then');
  const rev = cue(scene, 2, 'each pair');
  const t = (p: string) => cue(scene, 2, p);
  return (
    <AbsoluteFill>
      {N30.map((n, i) => (
        <Tile key={n} n={n} {...plain(n, 135, 130, 323, 118)} s={106} o={ease(f, i, 8)} ring={(n === 9 && f >= first) || (n === 2 && f >= second + 6) ? VIO : undefined} dim={n === 9 ? ease(f, second, 10) * 0.7 : 0} />
      ))}
      <Say x={960} y={525} center start={cue(scene, 0, 'how many')} end={first - 8} size={68}>How many pairs in all?</Say>
      <Slot x={323} start={first}>30 choices</Slot>
      <Slot x={773} start={second}>29 choices</Slot>
      <Say x={718} y={505} center start={cue(scene, 1, 'times')} size={70} weight={900}>×</Say>
      <Eq x={1150} y={497} start={cue(scene, 1, 'eight hundred')} tex={'=870'} size={78} />
      {[9, 2].map((n, k) => <Tile key={`a${n}`} n={n} x={323 + k * 100} y={663} s={90} o={ease(f, rev, 10)} />)}
      <Say x={621} y={675} center start={t('twice')} size={48}>same as</Say>
      {[2, 9].map((n, k) => <Tile key={`b${n}`} n={n} x={729 + k * 100} y={663} s={90} o={ease(f, t('twice'), 10)} />)}
      <Eqs x={1000} y={627} size={70} parts={[{ t: '\\dfrac{870}{2}', at: t('half') }, { t: '\\;=435\\text{ pairs}', at: t('four hundred') }]} />
    </AbsoluteFill>
  );
};

// ---------- groups ----------
const Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p?: string, nth = 0) => cue(scene, i, p, 0, nth);
  const move = c(0, 'by the');
  const said: Record<number, number> = {
    1: c(1, 'one', 1), 4: c(1, 'four'), 7: c(1, 'seven'), 28: c(1, 'twenty-eight'),
    2: c(2, 'two', 1), 5: c(2, 'five'), 8: c(2, 'eight'), 29: c(2, 'twenty-nine'),
    3: c(2, 'three'), 6: c(2, 'six'), 9: c(2, 'nine', 1), 30: c(2, 'thirty'),
  };
  // the tiles between the third and the last one fill in while the voice says "and so on" / "up to"
  const litAt = (n: number) => {
    if (said[n] !== undefined) return said[n];
    const lo = ((n - 1) % 3) + 7;
    const hi = lo + 21;
    return said[lo] + ((said[hi] - said[lo]) * (n - lo)) / (hi - lo);
  };
  const lab = [c(1), c(2), c(2, 'remainder', 1)];
  const l3 = c(3);
  const l4 = c(4);
  const l5 = c(5);
  const ringOn = (n: number) => {
    if (f >= c(3, 'three') && f < l4 - 4) return n >= 4 && n <= 6;
    if (f >= l4 && f < l5 - 4) return n === 5 || n === 14;
    return f >= l5 && (n === 5 || n === 13);
  };
  return (
    <AbsoluteFill>
      {N30.map((n) => {
        const a = plain(n, 135, 130, 323, 118); // where the `all` scene left them
        const b = sorted(n);
        return <Tile key={n} n={n} x={mv(f, move, 34, a.x, b.x)} y={mv(f, move, 34, a.y, b.y)} color={f >= litAt(n) ? gc(n) : null} ring={ringOn(n) ? C.ink : undefined} />;
      })}
      {ROW_R.map((r, i) => <Tag key={r} x={60} y={RY[i] + 12} start={lab[i]} color={GCOL[r]} size={50}>{`remainder ${r}`}</Tag>)}
      <Say x={960} y={752} center start={c(0, 'divide')} end={c(1) + 14} size={60}>÷ 3: what remainder?</Say>
      <Vis a={c(1, 'each step')} b={c(2) - 2}><Hops n={1} count={9} start={(k) => c(1, 'each step') + k * 3} /></Vis>
      <Say x={960} y={752} center start={c(3, 'three groups')} end={l4 + 24} size={60}>30 numbers = 3 groups of 10</Say>
      <Vis a={l4} b={l5 - 6}><Hops n={5} count={3} start={(k) => c(4, 'jumps') + k * 8} /></Vis>
      <Vis a={c(4, 'difference')} b={l5 + 2}>
        <Say x={960} y={752} center start={0} size={56} color={ERR}>same group: a multiple of 3 apart</Say>
      </Vis>
      <Vis a={l5}><Hops n={5} count={8} start={(k) => c(5, 'jumps') + k * 4} /></Vis>
      <Vis a={c(5, 'difference')}>
        <Say x={960} y={752} center start={0} size={56} color={GRN}>different groups: not a multiple of 3 apart</Say>
      </Vis>
    </AbsoluteFill>
  );
};

// ---------- count ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const three = cue(scene, 1, 'three groups');
  const reveal = cue(scene, 3);
  return (
    <AbsoluteFill>
      <Confetti x={1600} y={300} start={cue(scene, 3, 'choice') + 4} seed={5} />
      <GroupRows x={120} y={135} py={90} dim={(r) => (r === 1 ? 0 : 1 - ease(f, three, 12))} />
      {ROW_R.map((r, i) => <Tag key={r} x={1050} y={133 + i * 90} start={i === 0 ? cue(scene, 0, 'forty-five') : three + i * 8} color={GCOL[r]} size={48}>45 pairs</Tag>)}
      <Eqs x={120} y={425} size={64} parts={[{ t: '\\dfrac{10 \\times 9}{2}', at: cue(scene, 0, 'ten') }, { t: '\\;=45', at: cue(scene, 0, 'forty-five') }]} />
      <Eqs x={800} y={455} size={76} parts={[{ t: '3 \\times 45', at: cue(scene, 1, 'three times') }, { t: '\\;=135', at: cue(scene, 1, 'one hundred') }]} />
      <Eqs x={408} y={585} size={96} parts={[{ t: '435', at: cue(scene, 2) }, { t: '\\;-\\;135', at: cue(scene, 2, 'minus') }, { t: '\\;=', at: cue(scene, 2, 'leaves') }]} />
      <Eq x={1063} y={585} start={cue(scene, 2, 'leaves')} end={reveal - 8} tex="?" size={96} />
      <Eq x={1063} y={585} start={reveal} tex={'300\\text{ pairs}'} size={96} color={GRN} />
      <Badge x={1600} y={300} start={cue(scene, 3, 'choice')} text="C" />
      <Choices x={960} y={728} center texs={CHOICE_TEX} start={0} size={52} glow={2} glowAt={cue(scene, 3, 'choice')} />
      <Chime at={lineEnd(scene, 3)} />
    </AbsoluteFill>
  );
};

// ---------- sol2 ----------
const Dot: React.FC<{ r: number; out: boolean }> = ({ r, out }) => (
  <div style={{ width: 100, height: 100, borderRadius: 50, background: out ? '#dfe2ea' : GCOL[r], position: 'relative' }}>
    {out && (
      <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: 0 }}>
        <path d="M28 28 L72 72 M72 28 L28 72" stroke={ERR} strokeWidth={12} strokeLinecap="round" />
      </svg>
    )}
  </div>
);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const join = cue(scene, 0, 'two different');
  const l2 = cue(scene, 2);
  const l4 = cue(scene, 4);
  const picked = f >= join && f < l2 - 10;
  const ways = [cue(scene, 1, 'leave'), cue(scene, 1, 'one of'), cue(scene, 1, 'the three')];
  return (
    <AbsoluteFill>
      <GroupRows x={120} y={150} py={112} s={84} ring={(n) => (picked && (n === 4 || n === 11) ? C.ink : undefined)} />
      <Say x={1120} y={175} start={join} end={l2 - 10} size={56}>one from each</Say>
      <Say x={1120} y={245} start={join} end={l2 - 10} size={56}>of two groups</Say>
      <Vis b={l4 - 4}>
        {[2, 1, 0].map((out, i) => (
          <Card key={out} x={120 + i * 580} y={530} w={520} start={ways[i]} style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 34 }}>
            {ROW_R.map((r) => <Dot key={r} r={r} out={r === ROW_R[out]} />)}
          </Card>
        ))}
        <Say x={960} y={738} center start={cue(scene, 1, 'three ways')} size={64}>3 ways</Say>
      </Vis>
      <Eqs x={1100} y={190} size={72} parts={[{ t: '10', at: cue(scene, 2) }, { t: '\\;\\times\\;10', at: cue(scene, 2, 'ten in') }, { t: '\\;=100', at: cue(scene, 2, 'one hundred') }]} />
      <Eqs x={1100} y={330} size={72} parts={[{ t: '3 \\times 100', at: cue(scene, 3) }, { t: '\\;=300', at: cue(scene, 3, 'three hundred'), color: GRN }]} />
      <MarkIcon ok size={80} x={1720} y={345} start={cue(scene, 3, 'it matches')} />
      <Card x={260} y={550} w={1400} start={cue(scene, 4, 'when there')} color={VIO} style={{ fontSize: 60, fontWeight: 800, lineHeight: 1.35, textAlign: 'center', padding: '28px 30px', textWrap: 'balance' }}>
        Good when there are only a few groups, all the same size
      </Card>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const ChoiceCard: React.FC<{ letter: string; value: string }> = ({ letter, value }) => (
  <div style={{ position: 'absolute', left: 120, top: 200, width: 330, height: 390, boxSizing: 'border-box', borderRadius: 28, background: C.card, border: `6px solid ${ERR}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
    <div style={{ fontSize: 52, fontWeight: 900, color: ERR }}>choice {letter}</div>
    <Tex tex={value} size={92} />
    <MarkIcon ok={false} size={76} />
  </div>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p?: string, nth = 0) => cue(scene, i, p, 0, nth);
  const g = [0, c(1) - 4, c(2) - 4, c(4) - 4];
  const mates = c(6, 'any number'); // 290 stays 2 s
  const third = f >= c(4, 'one third');
  const drop = ease(f, c(2, 'dropped'), 12);
  const PX = 560;
  return (
    <AbsoluteFill>
      {/* A: the pairs that should go out */}
      <Vis b={g[1]}>
        <ChoiceCard letter="A" value="135" />
        <Tile n={2} x={PX} y={220} s={120} color={AMB} o={ease(f, c(0, 'pairs'), 10)} />
        <Tile n={8} x={PX + 150} y={220} s={120} color={AMB} o={ease(f, c(0, 'pairs'), 10)} />
        <Eq x={PX + 330} y={225} start={c(0, 'pairs')} tex={'8 - 2 = 6'} size={88} />
        <Say x={PX} y={400} start={c(0, 'difference')} size={60}>difference is a multiple of 3</Say>
        <Tag x={PX} y={510} start={c(0, 'difference') + 8} color={ERR} size={56}>these pairs go out!</Tag>
      </Vis>
      {/* E: every pair */}
      <Vis a={g[1]} b={g[2]}>
        <ChoiceCard letter="E" value="435" />
        {[[2, 9], [2, 8]].map(([a, b], i) => (
          <span key={b}>
            <Tile n={a} x={PX} y={220 + i * 170} s={120} o={ease(f, c(1, 'every'), 10)} />
            <Tile n={b} x={PX + 150} y={220 + i * 170} s={120} o={ease(f, c(1, 'every'), 10)} />
          </span>
        ))}
        <Verdict x={PX + 330} y={245} ok start={c(1, 'every')} size={56}>counts</Verdict>
        <Verdict x={PX + 330} y={415} ok={false} start={c(1, 'pair')} size={56}>should be taken away</Verdict>
      </Vis>
      {/* D: only one group dropped */}
      <Vis a={g[2]} b={g[3]}>
        <ChoiceCard letter="D" value="390" />
        <GroupRows x={PX} y={200} py={112} s={84} pitch={94} dim={(r) => (r === 1 ? drop : 0)} o={ease(f, g[2], 10)} />
        <Stage><line x1={PX - 10} y1={242} x2={PX - 10 + 950 * drop} y2={242} stroke={ERR} strokeWidth={10} strokeLinecap="round" opacity={drop > 0.01 ? 1 : 0} /></Stage>
        <Tag x={1530} y={204} start={c(2, 'only one')} color={ERR} size={48}>dropped</Tag>
        {[1, 2].map((i) => <Tag key={i} x={1530} y={204 + i * 112} start={c(3, 'all three')} color={GCOL[ROW_R[i]]} size={48}>still here!</Tag>)}
        <Eqs x={PX} y={590} size={92} parts={[{ t: '435', at: c(3, 'four hundred') }, { t: '\\;-\\;45', at: c(3, 'minus') }, { t: '\\;=390', at: c(3, 'forty-five') + 12 }]} />
      </Vis>
      {/* B: exactly one third */}
      <Vis a={g[3]}>
        <ChoiceCard letter="B" value="290" />
        <Vis b={mates}>
          <Say x={PX + 590} y={135} center start={g[3]} size={56}>all the pairs</Say>
          {range(3).map((i) => (
            <div key={i} style={{ position: 'absolute', left: PX + i * 400, top: 225, width: 380, height: 130, borderRadius: 20, boxSizing: 'border-box', border: `5px solid ${third && i === 0 ? ERR : C.ink}`, background: third && i === 0 ? 'rgba(239,67,67,0.15)' : C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: ERR }}>
              {third && i === 0 ? 'out?' : ''}
            </div>
          ))}
          <Say x={PX + 190} y={370} center start={c(4, 'one third')} size={52} color={ERR}>one third</Say>
          <Eqs x={PX} y={470} size={72} parts={[{ t: '\\dfrac{435}{3}', at: c(5) }, { t: '\\;=145', at: c(5, 'one hundred') }]} />
          <Eqs x={PX} y={670} size={80} parts={[{ t: '435 - 145', at: c(5, 'leaves') - 8 }, { t: '\\;=290', at: c(5, 'two hundred') }]} />
        </Vis>
        <Vis a={mates + 6}>
          <GroupRows x={PX} y={200} py={112} s={84} pitch={94} ring={(n) => (n === 5 ? C.ink : undefined)} dim={(r) => (r === 2 ? 0 : ease(f, c(6, 'nine'), 12))} />
          <Say x={PX} y={560} start={c(6, 'only nine')} size={60}>only 9 of the other 29</Say>
          <Eq x={PX + 720} y={535} start={c(6, 'less')} tex={'\\dfrac{9}{29} \\,<\\, \\dfrac{1}{3}'} size={68} color={ERR} />
        </Vis>
      </Vis>
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {N20.map((n, i) => <Tile key={n} n={n} {...plain(n, 150)} s={106} o={ease(f, i, 8)} />)}
      <Card x={120} y={455} w={1680} start={cue(scene, 0, 'two')} style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.35, padding: '28px 40px', textAlign: 'center', textWrap: 'balance' }}>
        Two different whole numbers are chosen from 1 to{NB}20.
        <div style={{ opacity: ease(f, cue(scene, 1), 12) }}>For how many of these pairs is the difference <Not start={cue(scene, 1, 'not')} /> a multiple of{NB}4?</div>
      </Card>
    </AbsoluteFill>
  );
};

// ---------- variant-answer ----------
const COL4 = [GRN, VIO, AMB, C.blue]; // by remainder after dividing by 4
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, p?: string, nth = 0) => cue(scene, i, p, 0, nth);
  const move = c(1, 'by the');
  const lit = c(1, 'divide');
  const reveal = c(4);
  return (
    <AbsoluteFill>
      {N20.map((n) => {
        const i = n - 1;
        const p = ease(f, move, 30);
        const ax = 460 + (i % 5) * 112;
        const ay = 145 + Math.floor(i / 5) * 110;
        const bx = 460 + Math.floor(i / 4) * 112;
        const by = 145 + (i % 4) * 110;
        return <Tile key={n} n={n} x={ax + (bx - ax) * p} y={ay + (by - ay) * p} s={92} color={f >= lit + (i % 4) * 8 ? COL4[n % 4] : null} dim={n % 4 === 1 ? 0 : ease(f, c(2), 12) * (1 - ease(f, c(2, 'four groups'), 12))} />;
      })}
      {[1, 2, 3, 0].map((r, i) => <Tag key={r} x={60} y={151 + i * 110} start={lit + i * 8} color={COL4[r]} size={48}>{`remainder ${r}`}</Tag>)}
      <Eqs x={1130} y={135} size={64} parts={[{ t: '\\dfrac{20 \\times 19}{2}', at: c(0, 'twenty') }, { t: '\\;=190', at: c(0, 'one hundred') }]} />
      <Eqs x={1130} y={330} size={64} parts={[{ t: '\\dfrac{5 \\times 4}{2}', at: c(2, 'five') }, { t: '\\;=10', at: c(2, 'ten') }]} />
      <Eqs x={1138} y={520} size={64} parts={[{ t: '4 \\times 10', at: c(2, 'four groups') }, { t: '\\;=40', at: c(2, 'forty') }]} />
      <Eqs x={395} y={660} size={104} parts={[{ t: '190', at: c(3) }, { t: '\\;-\\;40', at: c(3, 'minus') }, { t: '\\;=', at: c(3, 'leaves') }]} />
      <Eq x={1040} y={660} start={c(3, 'leaves')} end={reveal - 8} tex="?" size={104} />
      <Eq x={1040} y={660} start={reveal} tex={'150\\text{ pairs}'} size={104} color={GRN} />
      <Chime at={lineEnd(scene, 4)} />
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = cue(scene, 1);
  const word = (x: number, w: number, start: number, color: string, text: string) => (
    <Card x={x} y={590} w={w} start={start} color={color} style={{ fontSize: 64, fontWeight: 900, color, textAlign: 'center', padding: '24px 0', whiteSpace: 'nowrap' }}>{text}</Card>
  );
  return (
    <AbsoluteFill>
      <GroupRows x={510} y={165} py={125} s={98} pitch={118} ring={(n) => (f >= cue(scene, 0, 'multiple') && f < l1 && (n === 5 || n === 14) ? C.ink : undefined)} />
      {ROW_R.map((r, i) => <Tag key={r} x={110} y={177 + i * 125} start={0} color={GCOL[r]} size={50}>{`remainder ${r}`}</Tag>)}
      <Vis b={l1 + 20}>
        <Card x={260} y={590} w={1400} start={cue(scene, 0, 'exactly')} color={VIO} style={{ fontSize: 60, fontWeight: 800, textAlign: 'center', padding: '26px 0', whiteSpace: 'nowrap' }}>same remainder = a multiple of 3 apart</Card>
      </Vis>
      {word(300, 520, cue(scene, 1, 'count'), GRN, 'all pairs')}
      <Say x={885} y={605} center start={cue(scene, 1, 'take')} size={80} weight={900}>−</Say>
      {word(950, 670, cue(scene, 1, 'take'), ERR, 'matching pairs')}
      <SignOff start={cue(scene, 2, 'numbers')} text="Go sort some numbers!" />
    </AbsoluteFill>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  all: All,
  groups: Groups,
  count: Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail: ? minus ?, and a crossed-out "÷ 3" ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Three</span>, <span key="b">Says</span>, <span key="c" style={{ color: ERR }}>No</span>]}>
    <svg viewBox="0 0 620 600" style={{ width: '100%', height: '100%' }}>
      {[10, 380].map((x) => (
        <g key={x}>
          <rect x={x} y={50} width={230} height={230} rx={48} fill="#5b6477" stroke="#3d4556" strokeWidth={8} />
          <text x={x + 115} y={222} textAnchor="middle" fontSize={170} fontWeight={900} fill="#fff">?</text>
        </g>
      ))}
      <rect x={275} y={155} width={70} height={20} rx={8} fill={C.ink} />
      <rect x={150} y={370} width={320} height={160} rx={80} fill={VIO} />
      <text x={310} y={488} textAnchor="middle" fontSize={118} fontWeight={900} fill="#fff">÷ 3</text>
      <path d="M130 550 L490 350" stroke={ERR} strokeWidth={24} strokeLinecap="round" />
    </svg>
  </ThumbFrame>
);
