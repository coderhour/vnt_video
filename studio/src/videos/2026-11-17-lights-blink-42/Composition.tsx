import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import { Arc, Card, Chime, ERR, Eq, GOLD, GRN, LB, LR, Lamp, MarkIcon, NChip, OK, SLUG, Say, TICK, TL, Tag, VIO, Vis, tx } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const VALS = ['13', '17', '20', '23', '27'];
const I: React.FC<{ children: React.ReactNode }> = ({ children }) => <i style={{ fontFamily: 'inherit' }}>{children}</i>;

// ---------- answer-choice row (A-E) ----------
const ChRow: React.FC<{
  x: number; y: number; start: (i: number) => number; size?: number;
  bad?: Record<number, number>; ok?: Record<number, number>; read?: Record<number, number>;
}> = ({ x, y, start, size = 56, bad = {}, ok = {}, read = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {VALS.map((v, i) => {
        const p = ease(f, start(i), 10);
        const isOk = ok[i] !== undefined && f >= ok[i];
        const isBad = bad[i] !== undefined && f >= bad[i];
        const rd = read[i] === undefined ? 0 : ease(f, read[i], 6) * (1 - ease(f, read[i] + 26, 10));
        return (
          <div key={v} style={{ position: 'relative', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: isOk ? OK : isBad ? 'rgba(239,67,67,0.14)' : C.card, color: isOk ? '#fff' : isBad ? ERR : C.ink, border: `5px solid ${isOk ? OK : isBad ? ERR : rd > 0.2 ? GRN : 'transparent'}`, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
            {isBad && <MarkIcon ok={false} size={40} x={-14} y={-18} start={bad[i]} />}
          </div>
        );
      })}
    </div>
  );
};

const Q = (
  <>
    A red light blinks every <Tex tex="a" size={40} /> seconds and a blue light every <Tex tex="b" size={40} /> seconds, where <Tex tex="a" size={40} /> and <Tex tex="b" size={40} /> are whole numbers and <Tex tex="1 < a < b" size={40} />. Both blink at time <Tex tex="0" size={40} />, and they next blink together at <Tex tex="42" size={40} /> seconds. From <Tex tex="1" size={40} /> second to <Tex tex="42" size={40} /> seconds, the red light blinks <Tex tex="4" size={40} /> more times than the blue light. What is <Tex tex="a + b" size={40} />?
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const f = useCurrentFrame();
  const chipP = ease(f, Math.round(L * 0.42), 12);
  return (
    <Bg>
      <Lamp x={760} y={215} color={LR} start={-12} />
      <Lamp x={1160} y={215} color={LB} start={-12} />
      <Say x={760} y={318} center start={-12} size={44} color={LR}>red: every <I>a</I> s</Say>
      <Say x={1160} y={318} center start={-12} size={44} color={LB}>blue: every <I>b</I> s</Say>
      <TL T={42} axisY={520} gap={0} barH={170} gold={[{ t: 0, a: -12 }, { t: 42, a: -12 }]} ticks={[{ t: 0, a: -12 }, { t: 42, a: -12 }]} />
      <Say x={1500} y={378} center start={-12} size={44} color="#b58900">together again at 42 s</Say>
      <Eq x={160} y={725} start={-12} tex="a + b = ?" size={80} />
      <Eq x={720} y={725} start={Math.round(L * 0.02)} tex="6 \times 7 = 42" size={76} />
      <div style={{ position: 'absolute', left: 1230, top: 711, opacity: chipP, transform: `rotate(-4deg) scale(${0.85 + 0.15 * chipP})`, border: `5px solid ${ERR}`, background: 'rgba(239,67,67,0.1)', borderRadius: 24, padding: '4px 26px' }}>
        <Tex tex="6 + 7 = 13?" size={72} color={ERR} />
      </div>
      <MarkIcon ok={false} size={84} x={1770} y={715} start={Math.round(L * 0.8)} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1680} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
      A red light blinks <Mark on={at(scene, 1, 0.3)}>every <Tex tex="a" size={50} /> seconds</Mark> and a blue light{' '}
      <Mark on={at(scene, 1, 0.7)}>every <Tex tex="b" size={50} /> seconds</Mark>, where <Mark on={at(scene, 2, 0.15)}><Tex tex="a" size={50} /> and <Tex tex="b" size={50} /> are whole numbers</Mark> and{' '}
      <Mark on={at(scene, 2, 0.6)}><Tex tex="1 < a < b" size={50} /></Mark>. Both blink at <Mark on={at(scene, 3, 0.25)}>time <Tex tex="0" size={50} /></Mark>, and they next blink together at{' '}
      <Mark on={at(scene, 3, 0.65)}><Tex tex="42" size={50} /> seconds</Mark>. From <Tex tex="1" size={50} /> second to <Tex tex="42" size={50} /> seconds, the red light blinks{' '}
      <Mark on={at(scene, 4, 0.5)}><Tex tex="4" size={50} /> more times</Mark> than the blue light. What is <Mark on={at(scene, 5, 0.03)}><Tex tex="a + b" size={50} /></Mark>?
    </Card>
    <ChRow x={330} y={650} start={(i) => at(scene, 5, 0.3 + 0.12 * i)} read={{ 0: at(scene, 5, 0.3), 1: at(scene, 5, 0.42), 2: at(scene, 5, 0.54), 3: at(scene, 5, 0.66), 4: at(scene, 5, 0.78) }} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const AX = 570;
  const X = (t: number) => tx(t, 42);
  const shade = ease(f, at(scene, 0, 0.3), 14) * (1 - ease(f, at(scene, 0, 0.8), 10));
  const grey = ease(f, at(scene, 0, 0.82), 10);
  const bracketP = ease(f, at(scene, 0, 0.85), 16);
  return (
    <Bg>
      <Card x={120} y={140} w={1680} start={0} style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>{Q}</Card>
      <TL T={42} axisY={AX} gap={0} barH={180} gold={[{ t: 0, a: at(scene, 0, 0.1) }, { t: 42, a: at(scene, 0, 0.1) }]} ticks={[{ t: 0, a: at(scene, 0, 0.1) }, { t: 42, a: at(scene, 0, 0.1) }]} />
      <Stage>
        <rect x={X(0) + 12} y={AX - 90} width={X(42) - X(0) - 24} height={180} rx={16} fill={GOLD} opacity={0.14 * shade} />
        <rect x={X(0) - 9} y={AX - 90} width={18} height={180} rx={9} fill="#c3c9d4" opacity={grey} />
        <path d={`M ${X(1)} ${AX - 102} V ${AX - 118} H ${X(42)} V ${AX - 102}`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={bracketP} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - bracketP} />
      </Stage>
      <Say x={960} y={AX - 82} center start={at(scene, 0, 0.3)} end={at(scene, 0, 0.8)} size={48} color={C.muted}>no shared blink in here</Say>
      <Tag x={1480} y={410} center start={at(scene, 0, 0.55)} end={at(scene, 0, 0.8)} color={OK}>first together: 42</Tag>
      <Say x={960} y={AX - 186} center start={at(scene, 0, 0.88)} end={at(scene, 1, 0.3)} size={48} color={VIO}>count blinks from 1 to 42</Say>
      <Tag x={960} y={AX + 30} center start={at(scene, 0, 0.95)}><span>red blinks = blue blinks + 4</span></Tag>
      <Card x={160} y={385} w={540} start={at(scene, 1, 0.35)} color={GRN} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', padding: '8px 20px' }}>
        Find <Tex tex="a + b" size={54} />
      </Card>
      <Say x={760} y={394} start={at(scene, 1, 0.6)} size={42} color={VIO}><I>a</I>, <I>b</I> = periods (wait between blinks)</Say>
      <ChRow x={330} y={738} start={() => 0} size={56} />
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.3, padding: '22px 34px' }}>{Q}</Card>
    <ChRow x={130} y={690} start={() => 4} size={50} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1020} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      Red every <Tex tex="a" size={46} /> s, blue every <Tex tex="b" size={46} /> s, whole numbers, <Tex tex="1 < a < b" size={46} />. Both blink at <Tex tex="0" size={46} /> and next together at <Tex tex="30" size={46} /> s. From <Tex tex="1" size={46} /> s to <Tex tex="30" size={46} /> s, red blinks <Tex tex="3" size={46} /> more times than blue. What is <span style={{ whiteSpace: 'nowrap' }}><Tex tex="a + b" size={46} />?</span>
    </Card>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-periods ----------
const DIV = [1, 2, 3, 6, 7, 14, 21, 42];
const DX = (i: number) => 200 + i * 217;
const SolPeriods: SceneComponent = ({ scene }) => {
  const hideT = at(scene, 0, 0.4);
  const rowA = at(scene, 0, 0.4);
  const rowB = at(scene, 2, 0);
  const pairAt = [0.46, 0.6, 0.73, 0.87];
  const pairs: [number, number, string][] = [[0, 7, '1 × 42'], [1, 6, '2 × 21'], [2, 5, '3 × 14'], [3, 4, '6 × 7']];
  const hs = [310, 230, 150, 70];
  return (
    <Bg>
      <Vis b={hideT}>
        <TL T={42} axisY={480} gap={0} barH={200} gold={[{ t: 0, a: -1 }, { t: 42, a: at(scene, 0, 0.12) }]} ticks={[{ t: 42, a: at(scene, 0, 0.12) }]} />
        <Eq x={160} y={190} start={at(scene, 0, 0.18)} tex="42 = \text{multiple of } a" size={60} />
        <Eq x={160} y={285} start={at(scene, 0, 0.3)} tex="42 = \text{multiple of } b" size={60} />
      </Vis>
      <Vis a={rowA} b={rowB}>
        {DIV.map((v, i) => {
          const k = pairs.findIndex(([a, b]) => a === i || b === i);
          const s = at(scene, 0, pairAt[k] - 0.08);
          return (
            <NChip key={v} x={DX(i)} y={600} start={s} text={String(v)} size={56} badAt={v === 1 ? at(scene, 1, 0.28) : v === 42 ? at(scene, 1, 0.85) : 1e9} hiAt={v !== 1 && v !== 42 ? at(scene, 1, 0.93) : 1e9} hiColor={LR} />
          );
        })}
        {pairs.map(([a, b, lab], k) => (
          <Arc key={lab} x1={DX(a)} x2={DX(b)} baseY={590} h={hs[k] + 0} start={at(scene, 0, pairAt[k])} end={at(scene, 1, 0)} label={lab} />
        ))}
        <Tag x={DX(0)} y={690} center size={38} start={at(scene, 1, 0.3)} color={ERR}>{'a > 1'}</Tag>
        <Tag x={DX(7)} y={690} center size={38} start={at(scene, 1, 0.55)} color={ERR}>{'a < b'}</Tag>
      </Vis>
      <Vis a={rowB - 4}>
        <Tag x={960} y={180} center size={50} start={at(scene, 2, 0.05)} color={VIO}>blinks = 42 ÷ period</Tag>
        <Say x={160} y={290} start={at(scene, 2, 0.45)} size={44} color={LR}>red: every 6 s</Say>
        <TL T={42} axisY={540} gold={[{ t: 0, a: -1 }, { t: 42, a: -1 }]} red={[6, 12, 18, 24, 30, 36, 42].map((t, i) => ({ t, a: at(scene, 2, 0.55 + 0.055 * i) }))} />
        <Say x={960} y={650} center start={at(scene, 2, 0.93)} size={72} color={OK}>42 ÷ 6 = 7 blinks</Say>
      </Vis>
    </Bg>
  );
};

// ---------- sol1-try ----------
const TC = [130, 345, 585, 965];
const TH = ['red period', 'red blinks', 'blue needs', 'blue period'];
const TRow: React.FC<{ y: number; line: number; scene: Parameters<SceneComponent>[0]['scene']; cells: string[]; res: 'no' | 'maybe'; tag: string; tagSize?: number; resText?: string }> = ({ y, line, scene, cells, res, tag, tagSize = 40 }) => {
  const f = useCurrentFrame();
  const q = ease(f, at(scene, line, 0.85), 10);
  return (
    <>
      {cells.map((c, i) => (
        <Say key={i} x={TC[i]} y={y} start={at(scene, line, [0.05, 0.28, 0.5, 0.72][i])} size={54}>{c}</Say>
      ))}
      {res === 'no' ? (
        <MarkIcon ok={false} size={54} x={TC[3] + (cells[3].length > 8 ? 330 : 260)} y={y + 4} start={at(scene, line, 0.85)} />
      ) : (
        <div style={{ position: 'absolute', left: TC[3] + 335, top: y + 4, width: 54, height: 54, borderRadius: '50%', background: C.amber, color: '#fff', fontSize: 40, fontWeight: 900, textAlign: 'center', lineHeight: '54px', opacity: q }}>?</div>
      )}
      <Say x={TC[3] + 420} y={y + 8} start={at(scene, line, 0.9)} size={tagSize} color={res === 'no' ? ERR : C.amber}>{tag}</Say>
    </>
  );
};
const SolTry: SceneComponent = ({ scene }) => (
  <Bg>
    {TH.map((h, i) => (
      <Say key={h} x={TC[i]} y={160} start={0} size={38} color={C.muted}>{h}</Say>
    ))}
    <TRow y={235} line={0} scene={scene} cells={['2', '21', '21 − 4 = 17', '42 ÷ 17']} res="no" tag="17 doesn't go into 42" />
    <TRow y={335} line={1} scene={scene} cells={['3', '14', '10', '42 ÷ 10']} res="no" tag="10 doesn't go into 42" />
    <TRow y={435} line={2} scene={scene} cells={['6', '7', '3', '42 ÷ 3 = 14']} res="maybe" tag="possible" />
    <TRow y={535} line={3} scene={scene} cells={['7', '6', '2', '42 ÷ 2 = 21']} res="maybe" tag="possible too" />
    <Say x={TC[0]} y={635} start={at(scene, 4, 0.05)} size={54}>14</Say>
    <Say x={TC[1]} y={635} start={at(scene, 4, 0.2)} size={54}>3</Say>
    <Say x={TC[2]} y={635} start={at(scene, 4, 0.45)} size={54} color={ERR}>−1</Say>
    <MarkIcon ok={false} size={54} x={TC[3]} y={639} start={at(scene, 4, 0.5)} />
    <Say x={TC[0]} y={735} start={at(scene, 4, 0.7)} size={54} color={C.muted}>21</Say>
    <MarkIcon ok={false} size={54} x={TC[1]} y={739} start={at(scene, 4, 0.8)} />
    <Say x={TC[2]} y={743} start={at(scene, 4, 0.8)} size={40} color={C.muted}>even worse</Say>
  </Bg>
);

// ---------- sol1-check ----------
const RED6 = [6, 12, 18, 24, 30, 36, 42];
const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const t3 = at(scene, 3, 0);
  const ring = ease(f, at(scene, 3, 0.7), 10);
  return (
    <Bg>
      <Vis b={t1}>
        <TL T={42} axisY={520} barH={300}
          red={[7, 14, 21].map((t, i) => ({ t, a: at(scene, 0, 0.32 + 0.1 * i) }))}
          blue={[{ t: 21, a: at(scene, 0, 0.6) }]}
          gold={[{ t: 0, a: -1 }, { t: 21, a: at(scene, 0, 0.66) }]} />
        <Say x={160} y={290} start={at(scene, 0, 0.3)} size={44} color={LR}>red: every 7 s</Say>
        <Say x={160} y={745} start={at(scene, 0, 0.5)} size={44} color={LB}>blue: every 21 s</Say>
        <Eq x={960} y={190} center start={at(scene, 0, 0.1)} tex="21 = 3 \times 7" size={64} />
        <Tag x={960} y={290} center start={at(scene, 0, 0.78)} color={ERR}>meet at 21: too early!</Tag>
      </Vis>
      <Vis a={t1 - 4} b={t3}>
        <TL T={42} axisY={520} barH={300}
          red={RED6.map((t, i) => ({ t, a: at(scene, 1, 0.22 + 0.1 * i), label: true }))}
          blue={[14, 28, 42].map((t, i) => ({ t, a: at(scene, 2, 0.3 + 0.2 * i), label: true }))}
          gold={[{ t: 0, a: -1 }, { t: 42, a: at(scene, 2, 0.78) }]} />
        <Say x={160} y={290} start={at(scene, 1, 0.1)} size={44} color={LR}>red: every 6 s</Say>
        <Say x={160} y={745} start={at(scene, 2, 0.1)} size={44} color={LB}>blue: every 14 s</Say>
        <Say x={tx(14, 42)} y={695} center start={at(scene, 2, 0.45)} size={36} color={C.muted}>no red here</Say>
        <Say x={tx(28, 42)} y={695} center start={at(scene, 2, 0.65)} size={36} color={C.muted}>no red here</Say>
        <Tag x={1470} y={290} center start={at(scene, 2, 0.8)} color={OK}>first together: 42</Tag>
        <MarkIcon ok size={54} x={1745} y={290} start={at(scene, 2, 0.85)} />
      </Vis>
      <Vis a={t3 - 4}>
        <Eq x={960} y={170} center start={at(scene, 3, 0.1)} tex="a = 6,\;\; b = 14" size={84} />
        <div style={{ position: 'absolute', left: 590, top: 312, width: 740, height: 176, borderRadius: 44, border: `10px solid ${OK}`, opacity: ring, boxShadow: `0 0 50px rgba(33,196,93,${0.4 * ring})`, boxSizing: 'border-box' }} />
        <Eq x={960} y={335} center start={at(scene, 3, 0.55)} tex="a + b = 20" size={104} color={OK} />
        <ChRow x={330} y={600} start={() => at(scene, 3, 0.1)} ok={{ 2: at(scene, 3, 0.88) }} />
      </Vis>
      <Chime at={at(scene, 3, 0.88)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const SX = (v: number) => 200 + v * 70;
const CNT = [1, 2, 3, 6, 7, 14, 21];
const Sol2: SceneComponent = ({ scene }) => {
  const e = at(scene, 7, 0);
  const t5 = at(scene, 4, 0);
  const t6 = at(scene, 5, 0);
  const timelineEnd = at(scene, 5, 0);
  const f = useCurrentFrame();
  const halfP = ease(f, at(scene, 3, 0.45), 16);
  return (
    <Bg>
      <Vis b={at(scene, 1, 0)}>
        <Card x={300} y={190} w={900} start={at(scene, 0, 0.3)} style={{ fontSize: 76, fontWeight: 900, textAlign: 'center', padding: '16px 24px' }}>
          <Tex tex="\text{count} \times \text{period} = 42" size={76} />
        </Card>
        <Eq x={1260} y={218} start={at(scene, 0, 0.6)} tex="7 \times 6 = 42" size={56} color={C.muted} />
      </Vis>
      <Vis b={e}>
        <Vis a={at(scene, 1, 0)}>
          <Stage>
            <line x1={150} x2={1900} y1={420} y2={420} stroke="#c3c9d4" strokeWidth={6} strokeLinecap="round" />
          </Stage>
        </Vis>
        {CNT.map((v, i) => (
          <NChip key={v} x={SX(v)} y={335} start={at(scene, 1, 0.25 + 0.09 * i)} text={String(v)} dimAt={v === 1 || v === 14 || v === 21 ? at(scene, 2, 0.5) : 1e9} hiAt={v === 7 || v === 3 ? at(scene, 5, 0.1) : 1e9} />
        ))}
        <NChip x={1800} y={335} start={at(scene, 1, 0.85)} text="42" greyed />
        <Say x={1790} y={430} center start={at(scene, 1, 0.9)} end={at(scene, 2, 0)} size={36} color={C.muted}>period 1: not allowed</Say>
        <Arc x1={SX(3)} x2={SX(7)} baseY={325} h={70} start={at(scene, 2, 0.15)} />
        <Arc x1={SX(2)} x2={SX(6)} baseY={325} h={130} start={at(scene, 2, 0.35)} label="4 apart" color={VIO} />
        <Arc x1={SX(2)} x2={SX(6)} baseY={325} h={130} start={at(scene, 4, 0.6)} end={timelineEnd} label="4 apart" color={ERR} />
        <Arc x1={SX(3)} x2={SX(7)} baseY={325} h={70} start={t6 + 6} color={OK} />
        <Tag x={900} y={230} start={at(scene, 2, 0.8)} end={t5} color={VIO}>that's all</Tag>
        <Tag x={SX(2)} y={440} center size={38} start={at(scene, 3, 0.1)} end={t5} color={C.amber}>even</Tag>
        <Tag x={SX(6)} y={440} center size={38} start={at(scene, 3, 0.2)} end={t5} color={C.amber}>even</Tag>
        <MarkIcon ok={false} size={54} x={620} y={150} start={at(scene, 4, 0.6)} />
        <Vis a={at(scene, 3, 0.3)} b={timelineEnd}>
          <Say x={170} y={505} start={at(scene, 3, 0.5)} end={t5} size={46} color={LR}>red: half of 6 = 3 blinks</Say>
          <Say x={170} y={568} start={at(scene, 3, 0.75)} end={t5} size={46} color={LB}>blue: half of 2 = 1 blink</Say>
          <Stage>
            <path d={`M ${tx(0, 42)} ${640} V ${656} H ${tx(21, 42)} V ${640}`} fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={halfP} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - halfP} />
          </Stage>
          <Say x={tx(10.5, 42)} y={662} center start={at(scene, 3, 0.45)} size={40} color={VIO}>halfway: 21 s</Say>
          <TL T={42} axisY={778} gap={40} barH={100}
            red={[7, 14, 21].map((t, i) => ({ t, a: at(scene, 3, 0.6 + 0.1 * i) }))}
            blue={[{ t: 21, a: at(scene, 3, 0.92) }]}
            gold={[{ t: 0, a: -1 }, { t: 21, a: at(scene, 4, 0.05) }]} />
          <Say x={1815} y={755} start={at(scene, 3, 0.5)} size={46} color={C.muted}>42</Say>
          <Card x={160} y={470} w={1560} start={t5 + 4} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', padding: '14px 24px', background: C.card }}>
            A number bigger than 1 divides both counts <span style={{ color: VIO }}>→</span> they meet early.
          </Card>
        </Vis>
        <Tag x={770} y={225} start={t6 + 6} size={42} color={OK}>nothing bigger than 1 divides both</Tag>
        <MarkIcon ok size={54} x={700} y={226} start={t6 + 6} />
        <Say x={170} y={520} start={at(scene, 5, 0.6)} size={56} color={LR}>red: 7 blinks, every 6 s</Say>
        <Say x={170} y={600} start={at(scene, 6, 0.1)} size={56} color={LB}>blue: 3 blinks, every 14 s</Say>
        <Eq x={960} y={695} center start={at(scene, 6, 0.55)} tex="6 + 14 = 20" size={100} color={OK} />
      </Vis>
      <Chime at={at(scene, 6, 0.9)} volume={0.2} />
      <Card x={290} y={400} w={1340} start={e + 6} color={GRN} style={{ fontSize: 64, fontWeight: 800, textAlign: 'center', padding: '24px 30px' }}>
        Lots of divisors? <span style={{ color: GRN }}>Work from the counts.</span>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const PX = [120, 320, 490, 660, 810, 960];
const PH = ['pair', 'product', 'first\nmeet', 'red\nblinks', 'blue\nblinks', 'gap'];
const TrapRow: React.FC<{ y: number; a: number; cells: (string | null)[]; colors?: Record<number, string>; okAt?: number }> = ({ y, a, cells, colors = {}, okAt }) => (
  <>
    {cells.map((c, i) => (c === null ? null : (
      <Say key={i} x={PX[i]} y={y} start={a + i * 3} size={52} color={colors[i] ?? C.ink}>{c}</Say>
    )))}
    {okAt !== undefined && <MarkIcon ok size={44} x={PX[5] + 70} y={y + 8} start={okAt} />}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowHi = ease(f, at(scene, 4, 0.05), 12);
  const hl = ease(f, at(scene, 4, 0.5), 10);
  const tEq = at(scene, 4, 0);
  const tCard = at(scene, 4, 0.9);
  return (
    <Bg>
      <ChRow x={120} y={140} start={() => 0} size={54}
        bad={{ 0: at(scene, 0, 0.15), 1: at(scene, 2, 0.1), 3: at(scene, 3, 0.1), 4: at(scene, 5, 0.1) }}
        ok={{ 2: at(scene, 4, 0.1) }} />
      <Say x={120} y={236} start={at(scene, 0, 0.5)} size={38} color={VIO}>idea: periods multiply to 42?</Say>
      {PH.map((h, i) => (
        <Say key={h} x={PX[i]} y={290} start={0} size={34} color={C.muted} weight={700}>
          {h.split('\n').map((l, k) => (<div key={k}>{l}</div>))}
        </Say>
      ))}
      <div style={{ position: 'absolute', left: 100, top: 640, width: 950, height: 78, borderRadius: 20, background: 'rgba(33,196,93,0.14)', opacity: rowHi }} />
      <div style={{ position: 'absolute', left: PX[1] - 14, top: 646, width: 100, height: 66, borderRadius: 16, background: 'rgba(239,67,67,0.18)', opacity: hl }} />
      <div style={{ position: 'absolute', left: PX[2] - 14, top: 646, width: 100, height: 66, borderRadius: 16, background: 'rgba(33,196,93,0.28)', opacity: hl }} />
      <TrapRow y={380} a={at(scene, 1, 0.1)} cells={['6, 7', '42', '42', '7', '6', '1']} colors={{ 5: ERR }} />
      <TrapRow y={470} a={at(scene, 2, 0.45)} cells={['3, 14', '42', '42', '14', '3', '11']} colors={{ 5: ERR }} />
      <TrapRow y={560} a={at(scene, 3, 0.45)} cells={['2, 21', '42', '42', '21', '2', '19']} colors={{ 5: ERR }} />
      <TrapRow y={650} a={at(scene, 4, 0.2)} cells={['6, 14', '84', '42', null, null, null]} />
      <TrapRow y={740} a={at(scene, 5, 0.4)} cells={['6, 21', null, '42', null, null, null]} />
      <Say x={PX[3]} y={740} start={at(scene, 6, 0.15)} size={52}>7</Say>
      <Say x={PX[4]} y={740} start={at(scene, 6, 0.3)} size={52}>2</Say>
      <Say x={PX[5]} y={740} start={at(scene, 6, 0.6)} size={52} color={ERR}>5</Say>
      <Vis b={tEq}>
        <Eq x={1160} y={340} start={at(scene, 0, 0.3)} end={tEq} tex="6 \times 7 = 42" size={72} />
      </Vis>
      <Vis b={tCard}>
        <Eq x={1160} y={340} start={at(scene, 4, 0.1)} tex="6 \times 14 = 84" size={72} />
        <Tag x={1160} y={500} start={at(scene, 4, 0.6)} color={VIO}>both even</Tag>
      </Vis>
      <Card x={1130} y={330} w={690} start={tCard + 4} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.3, padding: '22px 28px' }}>
        First meeting = product only when <span style={{ color: VIO }}>no number bigger than 1 divides both periods.</span>
      </Card>
      <Tag x={1130} y={700} start={at(scene, 6, 0.6)} color={ERR}>not 4</Tag>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={200} w={1680} start={0} style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.32, padding: '26px 40px' }}>
      Red every <Tex tex="a" size={56} /> s, blue every <Tex tex="b" size={56} /> s, whole numbers, <Tex tex="1 < a < b" size={56} />. Both blink at <Tex tex="0" size={56} /> and next together at{' '}
      <Mark on={at(scene, 0, 0.7)}><Tex tex="30" size={56} /> s</Mark>.
    </Card>
    <Card x={120} y={500} w={1680} start={at(scene, 1, 0.05)} style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.32, padding: '26px 40px' }}>
      From <Tex tex="1" size={56} /> s to <Tex tex="30" size={56} /> s, red blinks <Mark on={at(scene, 1, 0.45)}><Tex tex="3" size={56} /> more times</Mark> than blue. What is <Tex tex="a + b" size={56} />?
    </Card>
  </Bg>
);

// ---------- variant-answer ----------
const VX = (v: number) => 200 + v * 100;
const VCNT = [1, 2, 3, 5, 6, 10, 15];
const VarAnswer: SceneComponent = ({ scene }) => {
  const t4 = at(scene, 3, 0);
  const t5 = at(scene, 4, 0);
  const t6 = at(scene, 5, 0);
  const f = useCurrentFrame();
  const ring = ease(f, at(scene, 5, 0.65), 10);
  return (
    <Bg>
      <Vis b={t6}>
        <Eq x={160} y={170} start={at(scene, 0, 0.1)} end={at(scene, 1, 0)} tex="\text{count} \times \text{period} = 30" size={64} />
        <Stage>
          <line x1={150} x2={1900} y1={420} y2={420} stroke="#c3c9d4" strokeWidth={6} strokeLinecap="round" />
        </Stage>
        {VCNT.map((v, i) => (
          <NChip key={v} x={VX(v)} y={335} start={at(scene, 0, 0.3 + 0.08 * i)} text={String(v)} dimAt={v === 1 || v === 10 || v === 15 ? at(scene, 1, 0.5) : 1e9} hiAt={v === 5 || v === 2 ? t5 + 6 : 1e9} />
        ))}
        <NChip x={1830} y={335} start={at(scene, 0, 0.88)} text="30" greyed />
        <Say x={1700} y={430} center start={at(scene, 0, 0.92)} end={at(scene, 1, 0)} size={36} color={C.muted}>period 1: not allowed</Say>
        <Arc x1={VX(3)} x2={VX(6)} baseY={325} h={70} start={at(scene, 1, 0.15)} />
        <Arc x1={VX(2)} x2={VX(5)} baseY={325} h={130} start={at(scene, 1, 0.45)} label="3 apart" color={VIO} />
        <Arc x1={VX(3)} x2={VX(6)} baseY={325} h={70} start={t4 + 40} color={ERR} />
        <Arc x1={VX(2)} x2={VX(5)} baseY={325} h={130} start={t5 + 6} label="3 apart" color={OK} />
        <MarkIcon ok={false} size={54} x={VX(6) + 30} y={190} start={t4 + 40} />
        <MarkIcon ok size={54} x={VX(5) + 40} y={150} start={t5 + 6} />
        <Say x={170} y={480} start={at(scene, 2, 0.1)} end={t4} size={54} color={ERR}>6 &amp; 3</Say>
        <Tag x={170} y={560} start={at(scene, 2, 0.2)} end={t4} color={C.amber}>3 divides both</Tag>
        <Eq x={800} y={470} start={at(scene, 2, 0.45)} end={t4} tex="30 \div 6 = 5" size={60} />
        <Eq x={800} y={570} start={at(scene, 2, 0.7)} end={t4} tex="30 \div 3 = 10" size={60} />
        <Vis a={t4 - 4} b={t5}>
          <TL T={30} axisY={650} gap={70} barH={200}
            red={[5, 10].map((t, i) => ({ t, a: at(scene, 3, 0.15 + 0.12 * i) }))}
            blue={[{ t: 10, a: at(scene, 3, 0.4) }]}
            gold={[{ t: 0, a: -1 }, { t: 10, a: at(scene, 3, 0.5) }]} />
          <Say x={160} y={470} start={at(scene, 3, 0.1)} size={42} color={LR}>red: every 5 s</Say>
          <Say x={160} y={775} start={at(scene, 3, 0.3)} size={42} color={LB}>blue: every 10 s</Say>
          <Tag x={tx(10, 30)} y={470} start={at(scene, 3, 0.62)} size={40} color={ERR}>meet at 10: too early!</Tag>
        </Vis>
        <Say x={170} y={470} start={t5 + 4} size={54} color={OK}>5 &amp; 2</Say>
        <Tag x={170} y={545} start={t5 + 8} size={40} color={OK}>nothing bigger than 1 divides both</Tag>
        <Eq x={170} y={620} start={at(scene, 4, 0.35)} tex="30 \div 5 = 6" size={60} />
        <Eq x={170} y={705} start={at(scene, 4, 0.7)} tex="30 \div 2 = 15" size={60} />
      </Vis>
      <Vis a={t6 - 4}>
        <TL T={30} axisY={440} gap={80} barH={260}
          red={[6, 12, 18, 24, 30].map((t, i) => ({ t, a: at(scene, 5, 0.12 + 0.07 * i) }))}
          blue={[15, 30].map((t, i) => ({ t, a: at(scene, 5, 0.1 + 0.3 * i) }))}
          gold={[{ t: 0, a: -1 }, { t: 30, a: at(scene, 5, 0.5) }]} />
        <Say x={160} y={210} start={at(scene, 5, 0.05)} size={44} color={LR}>red: every 6 s</Say>
        <Say x={160} y={590} start={at(scene, 5, 0.05)} size={44} color={LB}>blue: every 15 s</Say>
        <Say x={tx(15, 30)} y={548} center start={at(scene, 5, 0.2)} size={38} color={C.muted}>15 isn't a multiple of 6</Say>
        <Tag x={1450} y={205} center start={at(scene, 5, 0.52)} color={OK}>first together: 30</Tag>
        <div style={{ position: 'absolute', left: 340, top: 650, width: 1240, height: 140, borderRadius: 40, border: `8px solid ${OK}`, opacity: ring, boxSizing: 'border-box', boxShadow: `0 0 40px rgba(33,196,93,${0.4 * ring})` }} />
        <Eq x={960} y={665} center start={at(scene, 5, 0.62)} tex="a + b = 6 + 15 = 21" size={92} color={OK} />
      </Vis>
      <Chime at={at(scene, 5, 0.9)} />
    </Bg>
  );
};

// ---------- recap ----------
const Icon: React.FC<{ kind: number; x: number; y: number; start: number }> = ({ kind, x, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return (
    <svg width={220} height={120} viewBox="0 0 220 120" style={{ position: 'absolute', left: x, top: y, opacity: p }}>
      {kind === 0 && [0, 1, 2].map((i) => <rect key={i} x={14 + i * 70} y={30} width={56} height={56} rx={28} fill="#fff" stroke="#c3c9d4" strokeWidth={5} />)}
      {kind === 1 && (<><circle cx={40} cy={90} r={14} fill={LR} /><circle cx={180} cy={90} r={14} fill={LB} /><path d="M 40 76 A 70 60 0 0 1 180 76" fill="none" stroke={VIO} strokeWidth={6} strokeLinecap="round" /></>)}
      {kind === 2 && (<><rect x={102} y={10} width={16} height={100} rx={8} fill={GOLD} /><circle cx={60} cy={34} r={14} fill={LR} /><circle cx={160} cy={86} r={14} fill={LB} /></>)}
    </svg>
  );
};
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={170} w={1600} start={at(scene, 0, 0.1)} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', padding: '18px 24px' }}>
      Blink count = <span style={{ color: VIO }}>meeting time ÷ period</span>
    </Card>
    {[
      ['Test the divisors', 0.1],
      ['Match the difference in blinks', 0.4],
      ["Check they don't meet early", 0.75],
    ].map(([t, k], i) => (
      <div key={t as string}>
        <Card x={130 + i * 560} y={470} w={520} start={at(scene, 1, k as number)} style={{ fontSize: 46, fontWeight: 800, textAlign: 'center', padding: '150px 16px 22px', minHeight: 300 }}>{t}</Card>
        <Icon kind={i} x={130 + i * 560 + 150} y={500} start={at(scene, 1, (k as number) + 0.03)} />
      </div>
    ))}
    <SignOff start={at(scene, 2, 0.1)} text="Go count some blinks!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-periods': SolPeriods,
  'sol1-try': SolTry,
  'sol1-check': SolCheck,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: two glowing lamps over a timeline with two gold "together" bars ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ color: ERR }}>Think</span>, <span key="b" style={{ color: ERR }}>it's 13?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <circle cx={190} cy={130} r={150} fill={LR} opacity={0.16} />
      <circle cx={490} cy={130} r={150} fill={LB} opacity={0.16} />
      <circle cx={190} cy={130} r={92} fill={LR} />
      <circle cx={490} cy={130} r={92} fill={LB} />
      <circle cx={160} cy={98} r={26} fill="#fff" opacity={0.55} />
      <circle cx={460} cy={98} r={26} fill="#fff" opacity={0.55} />
      <rect x={150} y={232} width={80} height={36} rx={10} fill="#8a91a0" />
      <rect x={450} y={232} width={80} height={36} rx={10} fill="#8a91a0" />
      <line x1={50} x2={630} y1={370} y2={370} stroke="#c3c9d4" strokeWidth={8} strokeLinecap="round" />
      <rect x={76} y={300} width={18} height={140} rx={9} fill={GOLD} />
      <rect x={576} y={300} width={18} height={140} rx={9} fill={GOLD} />
      <text x={85} y={500} textAnchor="middle" fontSize={54} fontWeight={800} fill={C.muted}>0</text>
      <text x={585} y={500} textAnchor="middle" fontSize={54} fontWeight={800} fill={C.muted}>42 s</text>
      <text x={340} y={578} textAnchor="middle" fontSize={76} fontWeight={900} fill={C.ink}>a + b = ?</text>
    </svg>
  </ThumbFrame>
);
