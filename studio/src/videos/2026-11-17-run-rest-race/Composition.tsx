import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Choices, Confetti, Mark } from '../../lib/ui';
import { interpolate } from 'remotion';
import {
  AMB, ANN, BEN, Brackets, Card, ChoiceRow, DONE, GapGraph, GraphB, MarkIcon, ROWS, Say, SLUG, Table, TICK, Tag, Track, Phased, Vis, Eq, annPos, rowY, TX, type Mapper, type Pt, type SegSpec,
} from './parts';

export { SLUG };

const ERR = C.red;
const OK = C.green;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const Qfull = (
  <>
    Ann runs 300 meters per minute for 3 minutes, then rests 2 minutes, and repeats this over and over. Ben jogs 200 meters per minute without stopping. They start together at the same spot and go the same way. In the first 15 minutes, how many times does one of them pass the other? Do not count the start. A runner who goes by the other while that one is resting also passes.
  </>
);
const Vfull = (
  <>
    Ann runs 400 meters per minute for 2 minutes, then rests 2 minutes, over and over. Ben jogs 250 meters per minute without stopping. Same start, same direction. In the first 12 minutes, how many times does one pass the other?
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const t = interpolate(f, [8, L - 8], [0, 8], clamp);
  const resting = t - 5 * Math.floor(t / 5) >= 3 && t > 0;
  return (
    <Bg>
      <Track x0={120} y={500} w={1500} ann={annPos(t)} ben={200 * t} r={32} start={DONE} zz={resting} />
      <Tag x={120} y={330} start={4} color={ANN} size={52}>Ann</Tag>
      <Tag x={120} y={640} start={4} color={BEN} size={52}>Ben</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Track x0={80} y={440} w={820} ann={0} ben={0} r={22} start={DONE} />
    <Phased x={80} y={300} color={ANN} phases={[[at(scene, 1, 0.3), 'Ann · 300 m/min'], [at(scene, 2, 0.4), 'Ann · 300 m/min · run 3, rest 2']]} />
    <Phased x={80} y={540} color={BEN} phases={[[at(scene, 3, 0.2), 'Ben · 200 m/min'], [at(scene, 3, 0.7), 'Ben · 200 m/min · nonstop']]} />
    <Card x={980} y={170} w={880} start={0} style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.32, padding: '20px 30px' }}>
      Ann runs <Mark on={at(scene, 1, 0.35)}>300 meters per minute for 3 minutes</Mark>, then <Mark on={at(scene, 2, 0.3)}>rests 2 minutes, and repeats</Mark> this over and over. Ben jogs{' '}
      <Mark on={at(scene, 3, 0.2)}>200 meters per minute without stopping</Mark>. <Mark on={at(scene, 3, 0.65)}>They start together at the same spot and go the same way</Mark>.{' '}
      <Mark on={at(scene, 4, 0.2)}>In the first 15 minutes, how many times does one of them pass the other?</Mark> <Mark on={at(scene, 5, 0.12)}>Do not count the start</Mark>. A runner who goes by the other{' '}
      <Mark on={at(scene, 5, 0.55)}>while that one is resting also passes</Mark>.
    </Card>
    <Choices x={980} y={700} start={(i) => 70 + 6 * i} items={[2, 3, 4, 5, 6]} />
  </Bg>
);

// ---------- asked ----------
const Arrow: React.FC<{ top: string; bottom: string }> = ({ top, bottom }) => (
  <svg width={190} height={110} viewBox="0 0 190 110">
    <circle cx={50} cy={78} r={20} fill={bottom} />
    <circle cx={120} cy={78} r={20} fill={top} />
    <path d="M46 52 Q95 -8 150 46" stroke={top === ANN ? ANN : BEN} strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M132 36 L152 50 L128 58" stroke={top === ANN ? ANN : BEN} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const z = f > at(scene, 1, 0.45);
  return (
    <Bg>
      <Track x0={120} y={310} w={1500} ann={0} ben={0} r={26} start={DONE} zz={z} />
      <Phased x={120} y={170} color={ANN} phases={[[4, 'Ann'], [at(scene, 1, 0.12), 'Ann · runs fast'], [at(scene, 1, 0.45), 'Ann · stops']]} />
      <Phased x={120} y={400} color={BEN} phases={[[4, 'Ben'], [at(scene, 1, 0.7), 'Ben · never stops']]} />
      <Card x={200} y={530} w={1520} start={at(scene, 0, 0.1)} color={C.primary} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, padding: '14px 30px' }}>
        <div style={{ fontSize: 56, fontWeight: 800 }}>Count every overtake, either way</div>
        <Arrow top={ANN} bottom={BEN} />
        <Arrow top={BEN} bottom={ANN} />
      </Card>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.32, padding: '20px 32px' }}>{Qfull}</Card>
    <Choices x={130} y={690} start={() => 4} items={[2, 3, 4, 5, 6]} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1020} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Vfull}</Card>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- graph B pieces ----------
const sg = (a: Pt, b: Pt, start: number, color: string, dur = 26): SegSpec => ({ a, b, start, dur, color });
const AS: [Pt, Pt][] = [[[0, 0], [3, 900]], [[3, 900], [5, 900]], [[5, 900], [8, 1800]], [[8, 1800], [10, 1800]], [[10, 1800], [13, 2700]], [[13, 2700], [15, 2700]]];
const BS: [Pt, Pt][] = [[[0, 0], [3, 600]], [[3, 600], [5, 1000]], [[5, 1000], [8, 1600]], [[8, 1600], [10, 2000]], [[10, 2000], [13, 2600]], [[13, 2600], [15, 3000]]];
const EqTop: React.FC<{ tex: string; start: number; end?: number }> = ({ tex, start, end }) => <Eq x={1010} y={185} start={start} end={end} tex={tex} size={60} />;

// ---------- sol1-table ----------
const SolTable: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Table head={s(0, 0.25)} m={[s(0, 0.55), s(2, 0.05), s(3, 0.05)]} ann={[s(0, 0.6), s(2, 0.5), s(3, 0.4)]} ben={[s(0, 0.6), s(4, 0.45), s(4, 0.75)]} lead={[s(0, 0.65), s(5, 0.15), s(5, 0.45)]} />
      <GraphB
        axAt={s(0, 0.3)}
        xTicks={[[3, s(2, 0.2)], [5, s(3, 0.2)]]}
        yTicks={[[900, s(2, 0.5)]]}
        bands={[[3, 5, s(3, 0.2)]]}
        segs={[sg(...AS[0], s(2, 0.3), ANN, 40), sg(...AS[1], s(3, 0.3), ANN, 24), sg(...BS[0], s(4, 0.4), BEN, 26), sg(...BS[1], s(4, 0.62), BEN, 30)]}
      />
      <Vis a={s(1, 0.1)} b={s(2, 0.25)}>
        <div style={{ position: 'absolute', left: 1010, top: 185, display: 'flex', alignItems: 'center', gap: 0, fontSize: 40, fontWeight: 800, whiteSpace: 'nowrap' }}>
          <div style={{ width: 300, height: 70, boxSizing: 'border-box', background: '#fff', border: `4px solid ${C.ink}`, borderRadius: '16px 0 0 16px', textAlign: 'center', lineHeight: '62px' }}>3 min run</div>
          <div style={{ width: 250, height: 70, boxSizing: 'border-box', background: '#eceff3', border: `4px solid ${C.ink}`, borderLeft: 'none', borderRadius: '0 16px 16px 0', textAlign: 'center', lineHeight: '62px' }}>2 min rest</div>
          <div style={{ marginLeft: 22 }}>= 5 min</div>
        </div>
      </Vis>
      <EqTop tex="300 \times 3 = 900" start={s(2, 0.3)} end={s(3, 0)} />
      <Tag x={1010} y={190} start={s(3, 0.2)} end={s(5, 0)} size={40}>then she stands still</Tag>
      <Tag x={TX} y={775} start={s(4, 0.2)} color={BEN} size={38}>Ben: +200 every minute</Tag>
      <Tag x={1190} y={680} start={s(5, 0.6)} color={BEN} size={40}>Ben goes by</Tag>
    </Bg>
  );
};

// ---------- sol1-more ----------
const SolMore: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const D = DONE;
  return (
    <Bg>
      <Table
        head={D}
        m={[D, D, D, s(0, 0.1), s(1, 0.3), s(2, 0.05), s(3, 0.05)]}
        ann={[D, D, D, s(0, 0.4), s(1, 0.5), s(2, 0.5), s(3, 0.3)]}
        ben={[D, D, D, s(0, 0.7), s(1, 0.8), s(2, 0.8), s(3, 0.65)]}
        lead={[D, D, D, s(1, 0.1), s(1, 0.92), s(2, 0.9), s(3, 0.85)]}
      />
      <GraphB
        axAt={D}
        xTicks={[[3, D], [5, D], [8, s(0, 0.35)], [10, s(1, 0.4)], [13, s(2, 0.2)], [15, s(3, 0.05)]]}
        yTicks={[[900, D], [1800, s(0, 0.45)], [2700, s(2, 0.45)]]}
        bands={[[3, 5, D], [8, 10, s(1, 0.5)], [13, 15, s(3, 0.3)]]}
        segs={[
          sg(...AS[0], D, ANN), sg(...AS[1], D, ANN), sg(...BS[0], D, BEN), sg(...BS[1], D, BEN),
          sg(...AS[2], s(0, 0.2), ANN, 35), sg(...BS[2], s(0, 0.6), BEN, 25),
          sg(...AS[3], s(1, 0.5), ANN, 20), sg(...BS[3], s(1, 0.8), BEN, 25),
          sg(...AS[4], s(2, 0.45), ANN, 35), sg(...BS[4], s(2, 0.75), BEN, 25),
          sg(...AS[5], s(3, 0.3), ANN, 20), sg(...BS[5], s(3, 0.65), BEN, 30),
        ]}
      />
      <EqTop tex="900 + 900 = 1800" start={s(0, 0.15)} end={s(1, 0)} />
      <EqTop tex="1800 + 900 = 2700" start={s(2, 0.2)} end={s(3, 0)} />
    </Bg>
  );
};

// ---------- sol1-count ----------
const CROSS: Pt[] = [[4.5, 900], [6, 1200], [9, 1800], [12, 2400], [13.5, 2700]];
const SolCount: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const D = DONE;
  const nums = [0, 1, 2, 3, 4].map((k) => s(4, 0.24 + 0.085 * k));
  const all = [D, D, D, D, D, D, D];
  return (
    <Bg>
      <Table head={D} m={all} ann={all} ben={all} lead={all} pulse={[0, 1, 2, 3, 4, 5, 6].map((i) => (i === 0 ? -1 : s(0, 0.4 + 0.1 * (i - 1))))} />
      <Brackets start={s(3, 0.15)} amberAt={s(3, 0.55)} nums={nums} />
      <GraphB
        axAt={D}
        xTicks={[3, 5, 8, 10, 13, 15].map((t) => [t, D] as [number, number])}
        yTicks={[[900, D], [1800, D], [2700, D]]}
        bands={[[3, 5, D], [8, 10, D], [13, 15, D]]}
        hls={[{ t1: 5, t2: 8, color: ANN, start: s(1, 0.35), end: s(2, 0) }, { t1: 3, t2: 5, color: BEN, start: s(2, 0.12), end: s(3, 0) }]}
        segs={[...AS.map((p) => sg(...p, D, ANN)), ...BS.map((p) => sg(...p, D, BEN))]}
        dots={CROSS.map(([t, d], k) => ({ t, d, n: k + 1, start: nums[k] }))}
      />
      <Tag x={1010} y={190} start={s(1, 0.35)} end={s(2, 0)} color={ANN} size={42}>running: Ann gains</Tag>
      <Tag x={1010} y={190} start={s(2, 0.12)} end={s(2, 0.55)} color={BEN} size={42}>resting: Ben gains</Tag>
      <Tag x={1010} y={190} start={s(2, 0.58)} end={s(3, 0)} color={C.ink} size={42}>at most one change per stretch</Tag>
      <Tag x={1010} y={190} start={s(3, 0.2)} end={s(4, 0)} color={C.muted} size={42}>start: level, not a pass</Tag>
      <ChoiceRow x={TX} y={758} start={() => s(4, 0.5)} good={{ 3: s(4, 0.92) }} size={38} />
      <Confetti x={1620} y={610} start={s(4, 0.9)} seed={17} />
      <Answer x={1620} y={610} value="5" start={s(4, 0.9)} chime={CHIME_} />
    </Bg>
  );
};
import { CHIME as CHIME_ } from './parts';

// ---------- gap graph maps ----------
const mapC: Mapper = (t, g) => [1010 + 54 * t, 540 - 0.55 * g];
const GP: Pt[] = [[0, 0], [3, 300], [5, -100], [8, 200], [10, -200], [13, 100], [15, -300]];
const GL = [null, 'Ann +300', 'Ben +100', 'Ann +200', 'Ben +200', 'Ann +100', 'Ben +300'];
const XT = [4.5, 6, 9, 12, 13.5];

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Tag x={80} y={190} start={s(0, 0.5)} color={C.primary} size={50}>track the gap</Tag>
      <Tag x={80} y={285} start={s(1, 0.05)} color={ANN} size={36}>Ann gains (running)</Tag>
      <Eq x={80} y={345} start={s(1, 0.15)} tex="300 - 200 = 100" size={56} />
      <Say x={610} y={358} start={s(1, 0.35)} size={44}>per minute</Say>
      <Eq x={80} y={435} start={s(1, 0.6)} tex="100 \times 3 = 300" size={56} />
      <Say x={610} y={448} start={s(1, 0.75)} size={44}>per run</Say>
      <Tag x={80} y={535} start={s(2, 0.05)} color={BEN} size={36}>Ben gains (resting)</Tag>
      <Say x={80} y={595} start={s(2, 0.2)} size={56}>200 per minute</Say>
      <Eq x={80} y={685} start={s(2, 0.55)} tex="200 \times 2 = 400" size={56} />
      <Say x={610} y={698} start={s(2, 0.7)} size={44}>per rest</Say>
      <GapGraph map={mapC} tEnd={15} top={300} bottom={780} pts={[[0, 0]]} segStart={[]} badges={[]} axAt={s(0, 0.3)} />
    </Bg>
  );
};

// ---------- sol2-chain ----------
const GAINS = ['Ann gains 300', 'Ben gains 400', 'Ann gains 300', 'Ben gains 400', 'Ann gains 300', 'Ben gains 400'];
const Chain: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const rowY2 = (r: number) => 190 + 90 * r;
  return (
    <Bg>
      <Vis b={s(6, 0)}>
        <Tag x={470} y={rowY2(0)} start={s(0, 0.2)} color={C.muted} size={44}>level</Tag>
        {GAINS.map((g, i) => {
          const ann = i % 2 === 0;
          const col = ann ? ANN : BEN;
          return (
            <div key={i}>
              <Tag x={80} y={rowY2(i + 1) + 4} start={s(i, 0.12)} color={col} size={34}>{g}</Tag>
              <Say x={405} y={rowY2(i + 1)} start={s(i, 0.3)} size={46} color={C.muted}>→</Say>
              <Tag x={470} y={rowY2(i + 1)} start={s(i, 0.4)} color={col} size={44}>{GL[i + 1]}</Tag>
              {i > 0 && (
                <Tag x={790} y={rowY2(i + 1)} start={s(i, 0.8)} color={AMB} size={44}>{i}</Tag>
              )}
            </div>
          );
        })}
      </Vis>
      <GapGraph
        map={mapC} tEnd={15} top={300} bottom={780} axAt={DONE}
        pts={GP}
        segStart={[0, 1, 2, 3, 4, 5].map((i) => s(i, i === 0 ? 0.55 : 0.45))}
        labels={GL}
        labelAt={[0, 1, 2, 3, 4, 5, 6].map((i) => s(Math.max(0, i - 1), (i === 1 ? 0.55 : 0.45) + 0.2))}
        badges={XT.map((t, k) => ({ t, n: k + 1, start: s(k + 1, 0.8) }))} annRight
      />
      <Tag x={1480} y={205} start={s(5, 0.88)} color={OK} size={46}>5 passes</Tag>
      <MarkIcon ok size={52} x={1810} y={208} start={s(5, 0.9)} />
      <Card x={80} y={230} w={820} start={s(6, 0.15)} color={C.primary} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        <div>Many rounds? Keep adding the same two gains</div>
        <div style={{ display: 'flex', gap: 14, marginTop: 20, fontSize: 36, flexWrap: 'wrap' }}>
          <span style={{ background: ANN, color: '#fff', borderRadius: 999, padding: '6px 24px' }}>Ann gains 300</span>
          <span style={{ background: BEN, color: '#fff', borderRadius: 999, padding: '6px 24px' }}>Ben gains 400</span>
        </div>
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const mapT: Mapper = (t, g) => [1180 + 40 * t, 430 - 0.45 * g];
const gray = (op = 0.22) => ({ op });
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const st = (n: number): { at: number; color?: string; op?: number }[] => {
    const odd = n % 2 === 1; // badges 1,3,5 = in rests
    const full = (a: number, c?: string) => ({ at: a, color: c, op: 1 });
    const dim = (a: number) => ({ at: a, ...gray() });
    const R: Record<number, ReturnType<typeof full>[]> = {};
    void R;
    return [
      odd ? dim(s(0, 0.2)) : full(s(0, 0.2), ANN),
      odd ? full(s(1, 0.3), BEN) : dim(s(1, 0.3)),
      odd ? full(s(2, 0.1), BEN) : dim(s(2, 0.1)),
      n <= 4 ? full(s(3, 0.1), AMB) : dim(s(3, 0.1)),
      n === 5 ? full(s(4, 0.1), ERR) : full(s(4, 0.1), AMB),
      full(s(5, 0.1), AMB),
      n === 1 ? full(s(6, 0.1), AMB) : dim(s(6, 0.1)),
    ];
  };
  const x13 = mapT(13, 0)[0];
  const lbl = (t: number, a: number, b?: number) => (
    <Say x={mapT(t, 0)[0]} y={595} center start={a} end={b} size={48} color={C.ink}>{t}</Say>
  );
  const br = (a: number, b: number, k: number, end?: number) => {
    const x1 = mapT(a, 0)[0];
    const x2 = mapT(b, 0)[0];
    const o = ease(f, s(5, 0.25 + 0.12 * k), 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
    return (
      <g key={k} opacity={o}>
        <path d={`M${x1 + 4} 258 V244 H${x2 - 4} V258`} fill="none" stroke={ERR} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </g>
    );
  };
  return (
    <Bg>
      <ChoiceRow x={60} y={190} start={() => DONE} bad={{ 0: s(0, 0.1), 1: s(2, 0.1), 2: s(3, 0.1), 4: s(5, 0.1) }} size={42} />
      <GapGraph
        map={mapT} tEnd={15} top={280} bottom={580} axAt={DONE} halves={false} r={24}
        pts={GP} segStart={GP.slice(1).map(() => DONE)}
        badges={XT.map((t, k) => ({ t, n: k + 1, start: DONE, states: st(k + 1) }))}
        hl={{ t1: 13, t2: 15, color: AMB, start: s(4, 0.1), end: s(5, 0) }}
      />
      <Stage>
        <line x1={x13} y1={285} x2={x13} y2={580} stroke={ERR} strokeWidth={6} strokeDasharray="14 10" opacity={ease(f, s(3, 0.3), 10) * (1 - ease(f, s(4, 0), 10))} />
        {br(0, 5, 0)}
        {br(5, 10, 1, s(6, 0))}
        {br(10, 15, 2, s(6, 0))}
      </Stage>
      {[2.5, 7.5, 12.5].map((t, k) => (
        <Say key={k} x={mapT(t, 0)[0]} y={190} center start={s(5, 0.3 + 0.12 * k)} end={k === 0 ? s(6, 0.4) : s(6, 0)} size={46} color={ERR}>2?</Say>
      ))}
      {lbl(13, s(3, 0.4), s(5, 0))}
      {lbl(15, s(4, 0.15), s(5, 0))}
      {lbl(5, s(6, 0.3))}
      {/* L1 */}
      <Tag x={60} y={340} start={s(0, 0.3)} end={s(1, 0)} color={ANN} size={52}>Ann passes Ben</Tag>
      <Say x={60} y={430} start={s(0, 0.4)} end={s(1, 0)} size={170} color={ERR} weight={900}>2</Say>
      {/* L2 */}
      <Vis a={s(1, 0.05)} b={s(2, 0)}>
        <Card x={60} y={340} w={880} start={s(1, 0.05)} style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.3 }}>
          …<Mark on={s(1, 0.2)}>while that one is resting also passes</Mark>
        </Card>
      </Vis>
      <Tag x={60} y={520} start={s(1, 0.5)} end={s(2, 0)} color={BEN} size={44}>Ben passes Ann, once per rest</Tag>
      {/* L3 */}
      <Tag x={60} y={340} start={s(2, 0.2)} end={s(3, 0)} color={BEN} size={52}>Ben passes Ann</Tag>
      <Say x={60} y={430} start={s(2, 0.35)} end={s(3, 0)} size={170} color={ERR} weight={900}>3</Say>
      {/* L4 */}
      <Tag x={60} y={340} start={s(3, 0.2)} end={s(4, 0)} color={ERR} size={52}>stop at minute 13</Tag>
      <Say x={60} y={430} start={s(3, 0.4)} end={s(4, 0)} size={170} color={ERR} weight={900}>4</Say>
      {/* L5 */}
      <Tag x={60} y={340} start={s(4, 0.2)} end={s(5, 0)} color={AMB} size={52}>still inside 15 min</Tag>
      <Tag x={1560} y={690} start={s(4, 0.45)} end={s(5, 0)} color={ERR} size={44}>missed</Tag>
      {/* L6 */}
      <Tag x={60} y={340} start={s(5, 0.2)} end={s(6, 0)} color={ERR} size={46}>2 passes every 5 min</Tag>
      <Eq x={60} y={430} start={s(5, 0.5)} end={s(6, 0)} tex="2 \times 3 = 6" size={120} color={ERR} />
      {/* L7 */}
      <Tag x={60} y={340} start={s(6, 0.3)} color={C.muted} size={46}>start: not a pass</Tag>
      <Tag x={1180} y={680} start={s(6, 0.5)} color={OK} size={46}>only 1 here</Tag>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Track x0={120} y={300} w={1500} ann={0} ben={0} r={26} start={DONE} />
    <Tag x={120} y={165} start={at(scene, 0, 0.3)} color={ANN} size={38}>400 m/min · run 2, rest 2</Tag>
    <Tag x={120} y={385} start={at(scene, 1, 0.5)} color={BEN} size={38}>250 m/min · nonstop</Tag>
    <Card x={120} y={500} w={1680} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      Ann runs <Mark on={at(scene, 0, 0.35)}>400 meters per minute for 2 minutes</Mark>, then <Mark on={at(scene, 0, 0.72)}>rests 2 minutes</Mark>, over and over. Ben jogs <Mark on={at(scene, 1, 0.5)}>250 meters per minute without stopping</Mark>. Same start, same
      direction. In the first <Mark on={at(scene, 2, 0.45)}>12 minutes</Mark>, how many times does one pass the other?
    </Card>
  </Bg>
);

// ---------- variant-answer ----------
const mapV: Mapper = (t, g) => [1010 + 67 * t, 540 - 0.34 * g];
const VP: Pt[] = [[0, 0], [2, 300], [4, -200], [6, 100], [8, -400], [10, -100], [12, -600]];
const VL = [null, 'Ann +300', 'Ben +200', 'Ann +100', 'Ben +400', 'Ben +100', 'Ben +600'];
const VA: SceneComponent = ({ scene }) => {
  const s = (i: number, t = 0) => at(scene, i, t);
  const gl = (i: number) => (i < 3 ? 0 : i);
  void gl;
  const segStart = [s(3, 0.2), s(3, 0.6), s(4, 0.15), s(4, 0.55), s(5, 0.55), s(6, 0.15)];
  const labelAt = [0, s(3, 0.4), s(3, 0.8), s(4, 0.4), s(4, 0.85), s(5, 0.85), s(6, 0.5)];
  const glow = (n: number) => ({ at: s(5, 0.2), color: OK });
  return (
    <Bg>
      <Eq x={80} y={185} start={s(0, 0.3)} tex="400 - 250 = 150" size={56} />
      <Say x={620} y={198} start={s(0, 0.45)} size={44}>per minute</Say>
      <Eq x={80} y={275} start={s(0, 0.75)} tex="150 \times 2 = 300" size={56} />
      <Say x={620} y={288} start={s(0, 0.85)} size={44}>per run</Say>
      <Eq x={80} y={375} start={s(1, 0.45)} tex="250 \times 2 = 500" size={56} />
      <Say x={620} y={388} start={s(1, 0.6)} size={44}>per rest</Say>
      <Eq x={80} y={475} start={s(2, 0.12)} tex="2 + 2 = 4" size={56} />
      <Say x={380} y={488} start={s(2, 0.2)} size={44}>minutes per round</Say>
      <Eq x={80} y={565} start={s(2, 0.45)} tex="12 \div 4 = 3" size={56} />
      <Say x={450} y={578} start={s(2, 0.52)} size={44}>rounds</Say>
      <GapGraph
        map={mapV} tEnd={12} top={290} bottom={770} axAt={s(2, 0.65)}
        pts={VP} segStart={segStart} labels={VL} labelAt={labelAt}
        badges={[[3.2, 1, s(3, 0.88)], [16 / 3, 2, s(4, 0.3)], [6.4, 3, s(4, 0.72)]].map(([t, n, st]) => ({ t, n, start: st, states: [glow(n)] }))}
        lblDx={{ 5: 60 }} lblDy={{ 3: -34 }}
      />
      <Tag x={1010} y={205} start={s(3, 0.6)} end={s(4, 0)} color={BEN} size={40}>Ben gains 500</Tag>
      <Tag x={1010} y={205} start={s(4, 0.15)} end={s(4, 0.55)} color={ANN} size={40}>Ann gains 300</Tag>
      <Tag x={1010} y={205} start={s(4, 0.55)} end={s(5, 0)} color={BEN} size={40}>Ben gains 500</Tag>
      <Tag x={1010} y={205} start={s(5, 0.5)} end={s(6, 0)} color={ANN} size={40}>Ann gains 300</Tag>
      <Tag x={1370} y={205} start={s(5, 0.75)} end={s(6, 0)} color={ERR} size={40}>still behind</Tag>
      <Confetti x={1700} y={335} start={s(6, 0.92)} seed={23} />
      <Answer x={1700} y={335} value="3" start={s(6, 0.92)} chime={CHIME_} />
    </Bg>
  );
};

// ---------- recap ----------
const Icon: React.FC<{ kind: number }> = ({ kind }) => (
  <svg width={150} height={90} viewBox="0 0 150 90" style={{ flex: '0 0 auto' }}>
    {kind === 0 && <path d="M6 70 L40 20 L75 60 L110 18 L144 50" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    {kind === 1 && <path d="M10 70 L130 20 M100 14 L132 20 L116 48" stroke={ANN} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    {kind === 2 && (
      <>
        <path d="M6 30 L144 30" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
        <path d="M20 70 L75 30 L130 70" stroke={BEN} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={75} cy={30} r={14} fill={AMB} />
      </>
    )}
  </svg>
);
const RecapCard: React.FC<{ y: number; start: number; k: number; children: React.ReactNode }> = ({ y, start, k, children }) => (
  <Card x={200} y={y} w={1520} start={start} style={{ display: 'flex', alignItems: 'center', gap: 36, fontSize: 52, fontWeight: 800, lineHeight: 1.25, padding: '18px 36px' }}>
    <Icon kind={k} />
    <div>{children}</div>
  </Card>
);
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <RecapCard y={170} k={0} start={at(scene, 0, 0.1)}>Track the gap, one stretch at a time.</RecapCard>
    <RecapCard y={375} k={1} start={at(scene, 1, 0.1)}>In one run or one rest, the gap only grows or only shrinks.</RecapCard>
    <RecapCard y={580} k={2} start={at(scene, 2, 0.1)}>Once someone is ahead: every switch of leader = exactly one pass.</RecapCard>
    <SignOff start={at(scene, 3, 0.1)} text="Mind the gap!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-table': SolTable,
  'sol1-more': SolMore,
  'sol1-count': SolCount,
  sol2: Sol2,
  'sol2-chain': Chain,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: Ann resting, Ben about to go by ----------
export const Thumb: React.FC = () => {
  const px = (m: number) => 60 + m * 0.42;
  const y = 330;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How many', <span key="b" style={{ color: ERR }}>passes?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        <line x1={50} y1={y} x2={640} y2={y} stroke="#d5d9e2" strokeWidth={16} strokeLinecap="round" />
        <path d="M630 300 L660 330 L630 360" stroke="#b9bfcb" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <g transform={`translate(${px(0)} ${y})`}>
          <line x1={0} y1={0} x2={0} y2={-70} stroke={C.ink} strokeWidth={6} />
          <path d="M0 -70 L40 -56 L0 -42 Z" fill={C.red} />
        </g>
        <circle cx={px(1000)} cy={y + 44} r={34} fill={BEN} />
        <text x={px(1000)} y={y + 44 + 13} fontSize={40} fontWeight={900} fill="#fff" textAnchor="middle">B</text>
        <circle cx={px(1130)} cy={y - 44} r={34} fill={ANN} />
        <text x={px(1130)} y={y - 44 + 13} fontSize={40} fontWeight={900} fill="#fff" textAnchor="middle">A</text>
        <text x={px(1130) + 40} y={y - 84} fontSize={52} fontWeight={900} fill={ANN} fontStyle="italic">zz</text>
        <rect x={40} y={110} width={600} height={62} rx={31} fill={ANN} />
        <text x={340} y={153} fontSize={36} fontWeight={800} fill="#fff" textAnchor="middle">300 m/min · run 3, rest 2</text>
        <rect x={110} y={440} width={460} height={62} rx={31} fill={BEN} />
        <text x={340} y={483} fontSize={36} fontWeight={800} fill="#fff" textAnchor="middle">200 m/min · nonstop</text>
        <rect x={470} y={20} width={170} height={62} rx={31} fill={C.ink} />
        <text x={555} y={63} fontSize={36} fontWeight={800} fill="#fff" textAnchor="middle">15 min</text>
      </svg>
    </ThumbFrame>
  );
};
