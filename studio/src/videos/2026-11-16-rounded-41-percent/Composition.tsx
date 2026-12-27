import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import { AMB, CHIME, Card, ChoiceRow, GRN, GREY, GroupCard, HLine, MarkIcon, OK, Person, QBadge, RED, SLUG, Strip, Survey, TICK, Table, Tag, TexAt, VIO, VLine, type TRow } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const QUESTION = (
  <>
    In a class, the percent of students who walk to school is 41% when rounded to the nearest whole percent. What is the smallest possible number of students in the class?
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Bg>
    <Survey x={520} y={140} start={0} pct="41%" stampAt={at(scene, 0, 0.58)} approxAt={at(scene, 0, 0.6)} />
    <Strip x={250} y={520} start={4} />
    <QBadge x={1640} y={650} start={at(scene, 0, 0.75)} />
  </Bg>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={130} y={140} w={1660} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      In a class, the percent of students who walk to school is <Mark on={at(scene, 0, 0.55)}>41%</Mark> <Mark on={at(scene, 1, 0.1)}>when rounded to the nearest whole percent</Mark>. What is the{' '}
      <Mark on={at(scene, 2, 0.1)}>smallest possible number of students</Mark> in the class?
    </Card>
    <ChoiceRow x={130} y={440} start={0} />
    <Strip x={130} y={590} s={0.62} start={6} />
    <QBadge x={1000} y={680} start={at(scene, 2, 0.3)} size={110} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <Survey x={130} y={150} w={560} size={120} pct="41%" start={0} approxAt={at(scene, 1, 0.12)} />
    <Tag x={130} y={430} start={at(scene, 1, 0.5)} size={38}>
      real percent: close to 41%
    </Tag>
    <Strip x={130} y={560} s={0.6} start={0} />
    <Card x={830} y={170} w={980} start={at(scene, 2, 0.12)} color={GRN} style={{ textAlign: 'center', padding: '30px 20px' }}>
      <Tex tex={`\\dfrac{\\text{walkers}}{\\text{students}} \\to 41\\%`} size={72} />
    </Card>
    <Tag x={1000} y={460} start={at(scene, 2, 0.6)} color={GRN} size={46}>
      smallest class?
    </Tag>
  </Bg>
);

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={130} y={150} w={1000} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      {QUESTION}
    </Card>
    <ChoiceRow x={130} y={560} start={4} size={40} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={130} y={190} w={1000} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      Now 39% of the class walks, rounded to the nearest whole percent. What is the smallest possible number of students?
    </Card>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: window ----------
const X = (v: number) => 210 + (v - 38) * 187.5;
const Window: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = 470;
  return (
    <Bg>
      <HLine
        y={L}
        start={at(scene, 0, 0.2)}
        hl={[{ v: 41, at: at(scene, 0, 0.6) }]}
        band={{ lo: 40.5, hi: 41.5, grow: at(scene, 1, 0.25), labels: at(scene, 1, 0.45), solid: at(scene, 2, 0.2), hollow: at(scene, 2, 0.6) }}
      />
      <Tag x={X(40.5) - 80} y={L + 135} start={at(scene, 2, 0.28)} color={OK} size={40}>
        in
      </Tag>
      <Tag x={X(41.5) - 30} y={L + 135} start={at(scene, 2, 0.68)} color={RED} size={40}>
        out: rounds to 42%
      </Tag>
      <TexAt x={960} y={L + 235} tex={`40.5\\% \\le \\text{percent} < 41.5\\%`} start={at(scene, 2, 0.85)} size={56} center />
      {/* "1% wide" bracket above the band */}
      <Stage>
        <g opacity={ease(f, at(scene, 3, 0.1), 14)}>
          <path d={`M${X(40.5)} ${L - 160} V${L - 180} H${X(41.5)} V${L - 160}`} stroke={VIO} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <TexAt x={(X(40.5) + X(41.5)) / 2} y={L - 262} tex={`1\\% \\text{ wide}`} start={at(scene, 3, 0.12)} size={56} center color={VIO} />
      <Tag x={1000} y={215} start={at(scene, 3, 0.55)} color={GRN} size={42}>
        find a fraction in the window
      </Tag>
    </Bg>
  );
};

// ---------- landmark ----------
const Landmark: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const demo = ['\\dfrac{2}{3}', '\\dfrac{2}{4}', '\\dfrac{2}{5}'];
  return (
    <Bg>
      <TexAt x={150} y={160} tex={`\\dfrac{2}{5} = 40\\%`} start={at(scene, 0, 0.35)} size={64} />
      <Stage>
        {[0, 1, 2, 3, 4].map((i) => (
          <Person key={i} x={1000 + i * 90} y={205} s={0.95 * ease(f, at(scene, 0, 0.55) + i * 3, 10)} color={i < 2 ? GRN : GREY} />
        ))}
      </Stage>
      <TexAt x={150} y={325} tex={`\\text{class} = 2.5 \\times \\text{walkers}`} start={at(scene, 1, 0.25)} size={54} />
      <TexAt x={1150} y={325} tex={`5 = 2.5 \\times 2`} start={at(scene, 1, 0.6)} size={54} />
      <TexAt x={150} y={435} tex={`\\text{more than } 40\\% \\Rightarrow \\text{class} < 2.5 \\times \\text{walkers}`} start={at(scene, 2, 0.1)} size={54} />
      <Tag x={1500} y={335} start={at(scene, 2, 0.25)} color={OK} size={40}>
        MORE
      </Tag>
      <Tag x={1500} y={445} start={at(scene, 2, 0.6)} color={RED} size={40}>
        SMALLER
      </Tag>
      {demo.map((t, i) => (
        <TexAt key={i} x={170 + i * 230} y={545} tex={t} start={at(scene, 3, 0.15 + i * 0.12)} size={60} />
      ))}
      <TexAt x={830} y={575} tex={`\\longrightarrow`} start={at(scene, 3, 0.55)} size={60} color={VIO} />
      <Tag x={1000} y={560} start={at(scene, 3, 0.7)} end={at(scene, 4, 0.1)} color={GRN} size={38}>
        test the biggest class under the limit
      </Tag>
      <Tag x={1000} y={560} start={at(scene, 4, 0.3)} color={AMB} size={38}>
        too high? smaller classes are higher still
      </Tag>
      <Tag x={1000} y={640} start={at(scene, 4, 0.55)} color={C.muted} size={34}>
        (here it's never too low)
      </Tag>
      <HLine y={740} start={0} hl={[{ v: 40, at: at(scene, 0, 0.4) }]} labelSize={48} />
    </Bg>
  );
};

// ---------- table + vertical number line ----------
const WIDTHS = [150, 230, 130, 170, 250];
const VX = 1560;
const BAND = { lo: 40.5, hi: 41.5, grow: 0, solid: 0, hollow: 0 };

const tableRows = (scene: Scene): { rows: TRow[]; dots: { v: number; c: string; at: number; label: string; dy?: number }[] } => {
  const T = (i: number, a: number[], res: number) => a.map((x) => at(scene, i, x)).concat(at(scene, i, res));
  const spec: { k: string; u: string; n: string; fr: string; r: string; ok: boolean; v: number; dy?: number }[] = [
    { k: '0', u: '\\text{–}', n: '\\text{–}', fr: '\\text{–}', r: '0\\%', ok: false, v: 0 },
    { k: '1', u: '<2.5', n: '2', fr: '1/2', r: '=50\\%', ok: false, v: 50 },
    { k: '2', u: '<5', n: '4', fr: '2/4', r: '=50\\%', ok: false, v: 50 },
    { k: '3', u: '<7.5', n: '7', fr: '3/7', r: '\\approx 43\\%', ok: false, v: 42.857, dy: 16 },
    { k: '4', u: '<10', n: '9', fr: '4/9', r: '\\approx 44\\%', ok: false, v: 44.444 },
    { k: '5', u: '<12.5', n: '12', fr: '5/12', r: '\\approx 42\\%', ok: false, v: 41.667, dy: -8 },
    { k: '6', u: '<15', n: '14', fr: '6/14', r: '\\approx 43\\%', ok: false, v: 42.857, dy: -40 },
    { k: '7', u: '<17.5', n: '17', fr: '7/17', r: '\\approx 41\\%', ok: true, v: 41.176, dy: 10 },
  ];
  const rows: TRow[] = spec.map((s, i) => {
    const t = i === 0 ? [0.0, 0.0, 0.0, 0.0, 0.35] : [0.0, 0.2, 0.42, 0.45, 0.62];
    const res = i === 0 ? 0.4 : i === 7 ? 0.7 : 0.66;
    const times = T(i, [t[0], t[1], t[2], t[3], t[4]], res);
    return { cells: [s.k, s.u, s.n, s.fr, s.r], at: times.slice(0, 5), res: times[5], ok: s.ok };
  });
  const dots = spec
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => s.v > 0 && s.v < 50)
    .map(({ s, i }) => ({ v: s.v, c: s.ok ? OK : RED, at: rows[i].res, label: s.fr, dy: s.dy }));
  return { rows, dots };
};

const TableScene: SceneComponent = ({ scene }) => {
  const { rows, dots } = tableRows(scene);
  return (
    <Bg>
      <Table x={80} y={140} heads={['walkers', 'class under', 'class', 'fraction', 'rounds to']} widths={WIDTHS} start={0} rows={rows} colors={[GRN]} />
      <VLine x={VX} yTop={215} yBot={800} lo={40} hi={46} start={0} band={BAND} dots={dots} off={{ at: rows[1].res, label: '50\\%' }} />
      <Tag x={1130} y={600} start={at(scene, 5, 0.78)} end={at(scene, 6, 0.3)} color={AMB} size={40}>
        so close!
      </Tag>
    </Bg>
  );
};

const Smallest: SceneComponent = ({ scene }) => {
  const { rows, dots } = tableRows(scene);
  const still: TRow[] = rows.map((r, i) => ({ ...r, at: [0, 0, 0, 0, 0], res: 0, flash: i >= 1 && i <= 6 ? [at(scene, 2, 0.35), at(scene, 2, 0.88)] : undefined }));
  const sd = dots.map((d) => ({ ...d, at: 0 }));
  return (
    <Bg>
      <Table x={80} y={140} heads={['walkers', 'class under', 'class', 'fraction', 'rounds to']} widths={WIDTHS} start={0} rows={still} colors={[GRN]} />
      <VLine
        x={VX}
        yTop={215}
        yBot={800}
        lo={40}
        hi={46}
        start={0}
        band={BAND}
        dots={[...sd, { v: 43.75, c: RED, at: at(scene, 1, 0.4), label: '7/16', dy: -14 }]}
        off={{ at: 0, label: '50\\%' }}
      />
      <Tag x={80} y={765} start={at(scene, 0, 0.4)} end={at(scene, 2, 0.1)} color={VIO} size={38}>
        16 or fewer students, 7 or more walkers?
      </Tag>
      <TexAt x={1090} y={300} tex={`\\dfrac{7}{16} \\approx 44\\%`} start={at(scene, 1, 0.35)} end={at(scene, 2, 0.05)} size={52} color={RED} />
      <Tag x={1100} y={450} start={at(scene, 1, 0.7)} end={at(scene, 2, 0.05)} color={RED} size={38}>
        even higher
      </Tag>
      <Tag x={80} y={765} start={at(scene, 2, 0.4)} end={at(scene, 3, 0.2)} color={RED} size={38}>
        6 walkers or fewer: all ruled out
      </Tag>
      <TexAt x={1090} y={580} tex={`\\dfrac{7}{17} \\approx 41\\%`} start={at(scene, 3, 0.5)} size={52} color={OK} />
      <Confetti x={1250} y={360} start={at(scene, 3, 0.72)} seed={4} />
      <Answer x={1250} y={360} value="17" start={at(scene, 3, 0.72)} chime={CHIME} />
      <div style={{ position: 'absolute', left: 1130, top: 490, width: 240, textAlign: 'center', fontSize: 48, fontWeight: 800, color: OK, opacity: ease(useCurrentFrame(), at(scene, 3, 0.8), 12) }}>students</div>
      <ChoiceRow x={80} y={765} start={at(scene, 3, 0.2)} lit={1} litAt={at(scene, 3, 0.75)} size={40} />
    </Bg>
  );
};

// ---------- Solution 2: mix ----------
const MixScene: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const LX = 90;
  const MX = 700;
  const RX = 1310;
  const Y = 130;
  return (
    <Bg>
      {/* left group (low) */}
      <GroupCard x={LX} y={Y} start={a(0, 0.3)} n={0} k={0} title="group 1" />
      {f >= a(1, 0.1) && <GroupCard x={LX} y={Y} start={a(1, 0.1)} n={5} k={2} title="group 1" tex={`\\dfrac{2}{5} = 40\\%`} tag={{ t: 'too low', c: C.blue, at: a(1, 0.6) }} />}
      {/* right group (high) */}
      <GroupCard x={RX} y={Y} start={a(0, 0.5)} n={0} k={0} title="group 2" />
      {f >= a(2, 0.1) && <GroupCard x={RX} y={Y} start={a(2, 0.1)} n={2} k={1} title="group 2" tex={`\\dfrac{1}{2} = 50\\%`} tag={{ t: 'too high', c: RED, at: a(2, 0.65) }} />}
      {f >= a(5, 0.15) && <GroupCard x={RX} y={Y} start={a(5, 0.15)} n={7} k={3} title="high group" tex={`\\dfrac{3}{7} \\approx 43\\%`} tag={{ t: 'too high', c: RED, at: a(5, 0.2) }} />}
      {f >= a(6, 0.45) && <GroupCard x={RX} y={Y} start={a(6, 0.45)} n={12} k={5} title="high group" tex={`\\dfrac{5}{12} \\approx 42\\%`} tag={{ t: 'too high', c: RED, at: a(6, 0.5) }} />}
      {/* merged group */}
      {f >= a(3, 0.45) && <GroupCard x={MX} y={Y} start={a(3, 0.45)} n={7} k={3} title="together" tex={`\\dfrac{2+1}{5+2} = \\dfrac{3}{7}`} />}
      {f >= a(4, 0.35) && <GroupCard x={MX} y={Y} start={a(4, 0.35)} n={7} k={3} title="together" tex={`\\dfrac{3}{7} \\approx 43\\%`} tag={{ t: 'too high', c: RED, at: a(4, 0.4) }} />}
      {f >= a(5, 0.6) && <GroupCard x={MX} y={Y} start={a(5, 0.6)} n={12} k={5} title="together" tex={`\\dfrac{2+3}{5+7} = \\dfrac{5}{12}`} />}
      {f >= a(6, 0.55) && <GroupCard x={MX} y={Y} start={a(6, 0.55)} n={0} k={0} title="together" tex={`\\dfrac{2}{5} \\text{ with } \\dfrac{5}{12}`} />}
      {f >= a(7, 0.05) && <GroupCard x={MX} y={Y} start={a(7, 0.05)} n={17} k={7} title="together" tex={`\\dfrac{2+5}{5+12} = \\dfrac{7}{17}`} />}
      {f >= a(7, 0.5) && <GroupCard x={MX} y={Y} start={a(7, 0.5)} n={17} k={7} color={OK} title="together" tex={`\\dfrac{7}{17} \\approx 41\\%`} tag={{ t: 'in the window', c: OK, at: a(7, 0.55) }} />}
      <HLine
        y={745}
        start={0}
        band={{ lo: 40.5, hi: 41.5, grow: 0, solid: 0, hollow: 0 }}
        off={{ at: a(2, 0.3), label: '50\\%' }}
        dots={[
          { v: 40, c: C.blue, at: a(1, 0.3) },
          { v: 42.857, c: RED, at: a(4, 0.5) },
          { v: 41.667, c: RED, at: a(6, 0.2) },
          { v: 41.176, c: OK, at: a(7, 0.55) },
        ]}
      />
      <Tag x={1000} y={640} start={a(4, 0.05)} end={a(5, 0.1)} color={VIO} size={38}>
        always between the two groups
      </Tag>
      <Tag x={100} y={608} start={a(8, 0.2)} color={GRN} size={36}>
        to find a working class fast
      </Tag>
      <Tag x={760} y={608} start={a(8, 0.6)} color={VIO} size={36}>
        the table proves nothing smaller works
      </Tag>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; letter: string; val: string; start: number; color: string; mark: number; children: React.ReactNode }> = ({ x, y, letter, val, start, color, mark, children }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={820} start={start} color={color} style={{ height: 230, padding: 0 }}>
      <div style={{ position: 'absolute', left: 26, top: 24, width: 170, textAlign: 'center' }}>
        <div style={{ display: 'inline-block', fontSize: 40, fontWeight: 900, color: C.muted, marginRight: 10 }}>{letter}</div>
        <div style={{ fontSize: 84, fontWeight: 900, lineHeight: 1.1 }}>{val}</div>
      </div>
      <div style={{ position: 'absolute', left: 230, top: 14, width: 560 }}>{children}</div>
      <div style={{ position: 'absolute', right: 20, top: 16, opacity: ease(f, mark, 10) }}>
        {color === AMB ? <svg width={54} height={54} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={AMB} /><path d="M27 13 V31" stroke="#fff" strokeWidth={7} strokeLinecap="round" /><circle cx={27} cy={41} r={4.5} fill="#fff" /></svg> : <MarkIcon ok={color === OK} size={54} />}
      </div>
    </Card>
  );
};
const Row2: React.FC<{ y: number; start: number; tex: string; color?: string }> = ({ y, start, tex, color }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>
      <Tex tex={tex} size={50} color={color} />
    </div>
  );
};
const InTag: React.FC<{ y: number; start: number; color: string; children: React.ReactNode }> = ({ y, start, color, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 0, top: y, background: color, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 36, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, start, 12) }}>{children}</div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const dim = 1 - 0.94 * ease(f, a(5, 0.02), 12);
  return (
    <Bg>
      <div style={{ opacity: dim }}>
        <TrapCard x={80} y={122} letter="A" val="12" start={a(0, 0.1)} color={RED} mark={a(0, 0.75)}>
          <Row2 y={30} start={a(0, 0.5)} tex={`5/12 \\approx 42\\%`} color={RED} />
          <InTag y={115} start={a(0, 0.78)} color={RED}>
            near miss
          </InTag>
        </TrapCard>
        <TrapCard x={1020} y={122} letter="C" val="22" start={a(1, 0.1)} color={AMB} mark={a(2, 0.65)}>
          <Row2 y={2} start={a(1, 0.6)} tex={`41\\% \\text{ of } 22 \\approx 9`} />
          <Row2 y={64} start={a(2, 0.1)} tex={`9/22 \\approx 41\\%`} />
          <InTag y={132} start={a(2, 0.55)} color={AMB}>
            works, but not the smallest
          </InTag>
        </TrapCard>
        <TrapCard x={80} y={362} letter="D" val="29" start={a(3, 0.1)} color={AMB} mark={a(3, 0.8)}>
          <Row2 y={30} start={a(3, 0.6)} tex={`41\\% \\text{ of } 29 \\approx 12`} />
          <InTag y={115} start={a(3, 0.75)} color={AMB}>
            same trap
          </InTag>
        </TrapCard>
        <TrapCard x={1020} y={362} letter="E" val="100" start={a(4, 0.1)} color={AMB} mark={a(4, 0.85)}>
          <Row2 y={30} start={a(4, 0.6)} tex={`41/100 = 41\\%`} />
          <InTag y={115} start={a(4, 0.75)} color={AMB}>
            works, but way too big
          </InTag>
        </TrapCard>
      </div>
      <Card x={290} y={250} w={1340} start={a(5, 0.35)} color={VIO} style={{ textAlign: 'center', padding: '26px 20px' }}>
        <div style={{ fontSize: 52, fontWeight: 800, marginBottom: 14 }}>Write the window down first</div>
        <Tex tex={`40.5\\% \\le \\text{percent} < 41.5\\%`} size={64} color={VIO} />
      </Card>
      <HLine
        y={745}
        start={0}
        band={{ lo: 40.5, hi: 41.5, grow: 0, solid: 0, hollow: 0 }}
        dots={[
          { v: 41.667, c: RED, at: a(0, 0.6), label: '\\mathbf{A}', dx: 105, dy: -50 },
          { v: 40.909, c: OK, at: a(2, 0.3), label: '\\mathbf{C}', dx: -45, dy: -50 },
          { v: 41.379, c: OK, at: a(3, 0.65), label: '\\mathbf{D}', dx: 40, dy: -50 },
          { v: 41, c: OK, at: a(4, 0.65), label: '\\mathbf{E}', dx: 8, dy: -50 },
        ]}
      />
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Survey x={130} y={170} start={0} pct="39%" stampAt={at(scene, 0, 0.5)} approxAt={at(scene, 0, 0.55)} />
    <Strip x={130} y={540} s={0.7} start={4} n={18} />
    <Card x={1130} y={190} w={720} start={at(scene, 1, 0.05)} color={VIO} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', padding: '30px 30px' }}>
      Smallest possible number of students?
    </Card>
    <QBadge x={1490} y={560} start={at(scene, 1, 0.5)} />
  </Bg>
);

// ---------- variant answer ----------
const VANS: [string, string, string, string, string, boolean, number, number?][] = [
  ['1', '>2.5', '3', '1/3', '\\approx 33\\%', false, 33.333, -22],
  ['2', '>5', '6', '2/6', '\\approx 33\\%', false, 33.333, 22],
  ['3', '>7.5', '8', '3/8', '\\approx 38\\%', false, 37.5, 26],
  ['4', '>10', '11', '4/11', '\\approx 36\\%', false, 36.364, 12],
  ['5', '>12.5', '13', '5/13', '\\approx 38\\%', false, 38.462, 14],
  ['6', '>15', '16', '6/16', '\\approx 38\\%', false, 37.5, -22],
  ['7', '>17.5', '18', '7/18', '\\approx 39\\%', true, 38.889, -20],
];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const when = [a(2, 0.3), a(2, 0.78), a(3, 0.3), a(3, 0.8), a(4, 0.25), a(4, 0.62), a(5, 0.3)];
  const rows: TRow[] = VANS.map((v, i) => ({ cells: [v[0], v[1], v[2], v[3], v[4]], at: [when[i] - 14, when[i] - 8, when[i] - 4, when[i], when[i] + 6], res: when[i] + 8, ok: v[5] }));
  const dots = VANS.map((v, i) => ({ v: v[6], c: v[5] ? OK : RED, at: when[i] + 8, label: v[3], dy: v[7], dx: v[3] === '7/18' || v[3] === '5/13' ? 135 : 0 }));
  return (
    <Bg>
      <TexAt x={80} y={150} tex={`\\text{less than } 40\\% \\Rightarrow \\text{class} > 2.5 \\times \\text{walkers}`} start={a(1, 0.12)} size={50} />
      <Table x={80} y={240} heads={['walkers', 'class above', 'class', 'fraction', 'rounds to']} widths={[150, 240, 130, 170, 250]} start={a(1, 0.5)} rows={rows} colors={[GRN]} />
      <VLine
        x={VX}
        yTop={215}
        yBot={800}
        lo={32}
        hi={42}
        step={2}
        start={0}
        band={{ lo: 38.5, hi: 39.5, grow: a(0, 0.3), labels: a(0, 0.5), labelsEnd: a(2, 0.2), solid: a(0, 0.7), hollow: a(0, 0.8) }}
        hl={[{ v: 40, at: a(0, 0.85) }]}
        dots={[...dots, { v: 41.176, c: RED, at: a(6, 0.5), label: '7/17', dy: 0 }]}
      />
      <Tag x={80} y={765} start={a(4, 0.75)} end={a(5, 0.2)} color={VIO} size={38}>
        bigger class, lower
      </Tag>
      <TexAt x={830} y={760} tex={`7/17 > 41\\%`} start={a(6, 0.45)} size={54} color={RED} />
      <Tag x={80} y={765} start={a(6, 0.1)} end={a(7, 0.3)} color={VIO} size={38}>
        17 or fewer students, 7+ walkers?
      </Tag>
      <Confetti x={1250} y={360} start={a(7, 0.75)} seed={9} />
      <Answer x={1250} y={290} value="18" start={a(7, 0.75)} chime={CHIME} />
      <div style={{ position: 'absolute', left: 1130, top: 420, width: 240, textAlign: 'center', fontSize: 48, fontWeight: 800, color: OK, opacity: ease(f, a(7, 0.82), 12) }}>students</div>
    </Bg>
  );
};

// ---------- recap ----------
const RecapRow: React.FC<{ y: number; start: number; icon: React.ReactNode; children: React.ReactNode }> = ({ y, start, icon, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 260, top: y, width: 1400, height: 230, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 40, padding: '0 44px', ...fadeUp(f, start) }}>
      <div style={{ width: 260, display: 'flex', justifyContent: 'center' }}>{icon}</div>
      <div style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.2 }}>{children}</div>
    </div>
  );
};
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <RecapRow
      y={170}
      start={at(scene, 0, 0.1)}
      icon={
        <svg width={240} height={130} viewBox="0 0 240 130">
          <rect x={80} y={20} width={80} height={80} rx={8} fill={C.violetSoft} stroke={VIO} strokeWidth={4} />
          <line x1={10} y1={60} x2={230} y2={60} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
          <circle cx={120} cy={60} r={9} fill={VIO} />
        </svg>
      }
    >
      A rounded percent is a window, not one exact number.
    </RecapRow>
    <RecapRow
      y={450}
      start={at(scene, 1, 0.1)}
      icon={
        <svg width={240} height={130} viewBox="0 0 240 130">
          <rect x={10} y={30} width={90} height={70} rx={8} fill={C.violetSoft} stroke={VIO} strokeWidth={4} />
          <path d="M110 65 H190 M170 45 L195 65 L170 85" stroke={GRN} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={215} cy={65} r={12} fill={OK} />
        </svg>
      }
    >
      1. Write the window. 2. Hunt for the smallest class that lands inside it.
    </RecapRow>
    <SignOff start={at(scene, 2, 0.1)} text="Happy rounding!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  window: Window,
  landmark: Landmark,
  table: TableScene,
  smallest: Smallest,
  mix: MixScene,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the survey card "41%" + rounded stamp, a class strip fading out, a big "?" ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Rounded', 'to 41%?', <span key="h" style={{ color: RED }}>How small?</span>]}>
    <svg viewBox="0 0 700 620" style={{ width: '100%', height: '100%' }}>
      <rect x={50} y={30} width={560} height={250} rx={34} fill="#fff" stroke={C.line} strokeWidth={3} />
      <text x={90} y={100} textAnchor="start" fontSize={46} fontWeight={800} fill={C.muted} fontFamily="Nunito, sans-serif">
        Walk to school
      </text>
      <text x={330} y={230} textAnchor="middle" fontSize={150} fontWeight={900} fill={C.ink} fontFamily="Nunito, sans-serif">
        41%
      </text>
      <g transform="rotate(8 560 70)">
        <rect x={430} y={20} width={230} height={76} rx={16} fill="#fff" stroke={VIO} strokeWidth={7} />
        <text x={545} y={76} textAnchor="middle" fontSize={50} fontWeight={900} fill={VIO} fontFamily="Nunito, sans-serif">
          rounded!
        </text>
      </g>
      {/* never 17 people here: 17 is the answer. Two rows that fade out = "some class", not a count */}
      {Array.from({ length: 12 }, (_, i) => {
        const c = i % 6;
        return (
          <g key={i} opacity={[1, 1, 1, 0.7, 0.4, 0.15][c]}>
            <Person x={90 + c * 76} y={435 + Math.floor(i / 6) * 100} s={0.8} color={[1, 3, 6, 8, 11].includes(i) ? GRN : GREY} />
          </g>
        );
      })}
      <circle cx={590} cy={480} r={68} fill={VIO} />
      <text x={590} y={510} textAnchor="middle" fontSize={96} fontWeight={900} fill="#fff" fontFamily="Nunito, sans-serif">
        ?
      </text>
    </svg>
  </ThumbFrame>
);
