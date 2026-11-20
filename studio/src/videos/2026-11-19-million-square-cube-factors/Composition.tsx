import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { REVEAL_BOTH, REVEAL_SOL2, REVEAL_VAR } from './timing';
import { AMB, Badge, Band, Bubbles, Card, Chime, ChoiceRow, Eq, ERR, GRN, Grid, MarkIcon, OK, PNK, BLU, Rule, Say, SLUG, Strike, Tag, TICK, Tile, Vis, Verdict, ValuePill, VIO } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [9, 16, 21, 25, 29];
const VCH = [16, 25, 37, 41, 45];
const GREY = '#5b6475';
const GC = '#0cc281';
const VC = '#7b61ff';
const AC = '#f59f0a';

/** The question text (with 10^6 and the grey 1,000,000), marks timed per call. */
const QText: React.FC<{ size: number; eq: number; m?: [number, number, number, number] }> = ({ size, eq, m }) => {
  const f = useCurrentFrame();
  const mk = (i: number, t: React.ReactNode) => (m ? <Mark on={m[i]}>{t}</Mark> : t);
  return (
    <>
      How many positive factors of {mk(0, <Tex tex="10^6" size={size * 1.15} />)}
      <span style={{ color: C.muted, opacity: ease(f, eq, 12) }}> = 1,000,000</span> are {mk(1, 'perfect squares')} or {mk(2, 'perfect cubes')} {mk(3, '(or\u00a0both)')}?
    </>
  );
};
const QCard: React.FC<{ x?: number; y: number; w?: number; size: number; eq: number; m?: [number, number, number, number]; pad?: string }> = ({ x = 120, y, w = 1680, size, eq, m, pad = '24px 36px' }) => (
  <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.32, padding: pad }}>
    <QText size={size} eq={eq} m={m} />
  </Card>
);

const CW = 190;
const CGAP = 22;
const chipX = (x0: number, i: number) => x0 + i * (CW + CGAP);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const s = (t: number) => at(scene, 0, t);
  const X0 = 480;
  const Y = 560;
  return (
    <Bg>
      <QCard y={170} size={60} eq={-10} />
      <ChoiceRow x={X0} y={Y} items={CH} size={60} cw={CW} gap={CGAP} start={() => -10} />
      <Tag x={960} y={Y + 150} center start={s(0.2)} color={GREY} size={64}>49 factors</Tag>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  const X0 = 480;
  return (
    <Bg>
      <QCard y={170} size={60} eq={-10} m={[s(1, 0.41), s(1, 0.6), s(1, 0.75), s(1, 0.89)]} />
      <ChoiceRow x={X0} y={560} items={CH} size={60} cw={CW} gap={CGAP} start={() => -10} pulse={(i) => s(2, [0.08, 0.28, 0.46, 0.67, 0.85][i])} />
    </Bg>
  );
};

// ---------- asked ----------
const Chip: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color: string; tex: string; label: string }> = ({ x, y, w, start, end, color, tex, label }) => (
  <Card x={x} y={y} w={w} start={start} end={end} color={color} style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '14px 30px' }}>
    <Tex tex={tex} size={68} />
    <div style={{ fontSize: 52, fontWeight: 800, color }}>{label}</div>
  </Card>
);
const Asked: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  const e = s(2, 0);
  return (
    <Bg>
      <QCard y={160} size={40} eq={-10} pad="14px 30px" />
      <ChoiceRow x={500} y={330} items={CH} size={44} cw={150} gap={18} start={() => -10} />
      <Chip x={120} y={520} w={760} start={s(0, 0.58)} end={e} color={GC} tex={'3 \\times 3 = 9'} label="square" />
      <Chip x={960} y={520} w={800} start={s(1, 0.55)} end={e} color={VC} tex={'2 \\times 2 \\times 2 = 8'} label="cube" />
      <Bubbles cx={960} cy={670} r={170} start={s(2, 0.1)} />
      <Tag x={960} y={420} center start={s(2, 0.45)} color={GREY} size={50}>count each factor once</Tag>
    </Bg>
  );
};

// ---------- pause ----------
const PQ = (
  <>
    How many positive factors of <Tex tex="10^6" size={50} /> are perfect squares or perfect cubes (or both)?
  </>
);
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1020} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{PQ}</Card>
    <ChoiceRow x={110} y={470} items={CH} size={46} cw={150} gap={16} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const VQ = (
  <>
    How many factors of <Tex tex="10^9" size={56} /> are perfect squares, perfect cubes, or both?
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1020} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{VQ}</Card>
    <ChoiceRow x={110} y={520} items={VCH} letters={false} size={54} cw={160} gap={16} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1 (grid) ----------
const GN = { n: 7, sp: 80, ox: 300, oy: 690, r: 22 };
const evenEven = (a: number, b: number) => a % 2 === 0 && b % 2 === 0;
const cubeCube = (a: number, b: number) => a % 3 === 0 && b % 3 === 0;
const corner6 = (a: number, b: number) => (a === 0 || a === 6) && (b === 0 || b === 6);
const GRID_DONE = { dotAt: () => -100, xLabels: -100, yLabels: -100, titles: -100 } as const;
const SQ_DONE: Rule = { kind: 'fill', test: evenEven, at: -100 };
const CU_DONE: Rule = { kind: 'ring', test: cubeCube, at: -100 };

const Sol1Grid: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const e3 = s(3, 0);
  const g = ease(f, s(1, 0.45), 22);
  const tx = (k: number) => 120 + k * (150 - 38 * g);
  const ks = [0, 1, 2, 3, 4, 5];
  const dim = (k: number, keep: boolean) => (keep ? 0 : 0.6 * ease(f, s(2, 0.3), 12));
  return (
    <Bg>
      <Vis b={e3}>
        {/* L1: six tens */}
        {ks.map((k) => (
          <div key={k}>
            <Tile x={120 + k * 150} y={300} v={10} fs={52} start={s(0, 0.44 + 0.06 * k)} end={s(1, 0.13 + 0.035 * k)} />
            {k < 5 && <Say x={120 + k * 150 + 125} y={310} center start={s(0, 0.44 + 0.06 * k)} end={s(1, 0.12)} size={56} color={C.muted}>×</Say>}
          </div>
        ))}
        <Eq x={1030} y={312} start={s(0, 0.86)} end={s(1, 0.12)} tex={'= 1{,}000{,}000'} size={64} />
        <Tag x={120} y={430} start={s(0, 0.5)} end={s(1, 0.12)} color={GREY} size={50}>six tens</Tag>
        {/* L2: split into twos and fives */}
        {ks.map((k) => (
          <div key={k}>
            <Tile x={tx(k)} y={300} v={2} start={s(1, 0.15 + 0.035 * k)} dim={dim(k, k < 2)} />
            <Tile x={tx(k)} y={440} v={5} start={s(1, 0.16 + 0.035 * k)} dim={dim(k, k < 1)} />
          </div>
        ))}
        <Eq x={1060} y={270} start={s(1, 0.1)} tex={'10 = 2 \\times 5'} size={72} />
        <Say x={1060} y={400} start={s(1, 0.64)} size={54}>
          <span style={{ color: BLU }}>six twos</span> × <span style={{ color: PNK }}>six fives</span>
        </Say>
        <Eq x={1060} y={490} start={s(1, 0.85)} tex={'2^6 \\times 5^6'} size={60} color={C.muted} />
        {/* L3: one factor picks some of each */}
        <div style={{ position: 'absolute', left: 108, top: 288, height: 124, borderRadius: 24, border: `6px dashed ${C.ink}`, opacity: ease(f, s(2, 0.35), 12), boxSizing: 'border-box', width: 250 }} />
        <div style={{ position: 'absolute', left: 108, top: 428, width: 124, height: 124, borderRadius: 24, border: `6px dashed ${C.ink}`, opacity: ease(f, s(2, 0.65), 12), boxSizing: 'border-box' }} />
        <Tag x={120} y={590} start={s(2, 0.12)} color={GREY} size={50}>one factor</Tag>
      </Vis>
      {/* L4-L5: the grid */}
      <Grid {...GN} dotAt={(a, b) => s(4, 0.04 + 0.4 * ((b * 7 + a) / 49))} xLabels={s(3, 0.06)} yLabels={s(3, 0.56)} titles={s(3, 0.05)} titleY={s(3, 0.55)} />
      <Tag x={940} y={290} start={s(3, 0.42)} color={BLU} size={52}>twos: 7 options</Tag>
      <Tag x={940} y={390} start={s(3, 0.87)} color={PNK} size={52}>fives: 7 options</Tag>
      <Eq x={940} y={530} start={s(4, 0.56)} tex={'7 \\times 7 = 49 \\text{ factors}'} size={76} />
    </Bg>
  );
};

const Sol1Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (l: number, t: number) => at(scene, l, t);
  const arc = (x1: number, x2: number, y: number, up: boolean, col: string, t: number) => (
    <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${y + (up ? -110 : 110)} ${x2} ${y}`} fill="none" stroke={col} strokeWidth={7} strokeLinecap="round" strokeDasharray={600} strokeDashoffset={600 * (1 - ease(f, t, 20))} />
  );
  const bands: Band[] = [
    { kind: 'col', idx: [0, 2, 4, 6], color: GRN, at: s(1, 0.4) },
    { kind: 'row', idx: [0, 2, 4, 6], color: GRN, at: s(2, 0.05) },
  ];
  return (
    <Bg>
      <Grid {...GN} {...GRID_DONE} bands={bands} rules={[{ kind: 'fill', test: evenEven, at: s(2, 0.45), stagger: 0.5 }]} />
      <Vis b={s(1, 0)}>
        {[0, 1].map((g) => {
          const x0 = 940 + g * 260;
          return (
            <div key={g}>
              <Tile x={x0} y={270} v={2} size={90} start={s(0, 0.3 + 0.1 * g)} />
              <Tile x={x0 + 100} y={270} v={5} size={90} start={s(0, 0.3 + 0.1 * g)} />
            </div>
          );
        })}
        <Say x={1165} y={282} center start={s(0, 0.32)} size={60} color={C.muted}>×</Say>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          {arc(985, 1245, 262, true, BLU, s(0, 0.62))}
          {arc(1085, 1345, 368, false, PNK, s(0, 0.88))}
        </svg>
        <Tag x={1450} y={282} start={s(0, 0.78)} color={GRN} size={52}>pairs</Tag>
      </Vis>
      <Say x={940} y={250} start={s(1, 0.33)} size={58} color={GRN}>even: 0, 2, 4, 6</Say>
      <Tag x={940} y={335} start={s(1, 0.86)} color={BLU} size={50}>twos: 4 options</Tag>
      <Tag x={940} y={420} start={s(2, 0.28)} color={PNK} size={50}>fives: 4 options</Tag>
      <Eq x={940} y={520} start={s(2, 0.6)} tex={'4 \\times 4 = 16'} size={84} color={GC} />
      <Tag x={940} y={650} start={s(2, 0.82)} color={GRN} size={52}>square factors</Tag>
    </Bg>
  );
};

const Sol1Cubes: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  const bands: Band[] = [
    { kind: 'col', idx: [0, 3, 6], color: VIO, at: s(1, 0.05) },
    { kind: 'row', idx: [0, 3, 6], color: VIO, at: s(1, 0.42) },
  ];
  return (
    <Bg>
      <Grid {...GN} {...GRID_DONE} bands={bands} rules={[SQ_DONE, { kind: 'ring', test: cubeCube, at: s(1, 0.5), stagger: 2 }]} />
      <Vis b={s(1, 0)}>
        {[0, 1, 2].map((k) => (
          <div key={k}>
            <Tile x={940 + k * 160} y={270} v={2} size={90} start={s(0, 0.2 + 0.1 * k)} />
            {k < 2 && <Say x={940 + k * 160 + 125} y={282} center start={s(0, 0.2 + 0.1 * k)} size={60} color={C.muted}>×</Say>}
          </div>
        ))}
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <path d="M 940 380 v 22 h 410 v -22" fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" />
        </svg>
        <Tag x={940} y={430} start={s(0, 0.62)} color={VIO} size={52}>groups of three</Tag>
      </Vis>
      <Say x={940} y={250} start={s(1, 0.05)} size={64} color={VIO}>0, 3, 6</Say>
      <Eq x={940} y={350} start={s(1, 0.66)} tex={'3 \\times 3 = 9'} size={84} color={VC} />
      <Tag x={940} y={480} start={s(1, 0.82)} color={VIO} size={52}>cube factors</Tag>
    </Bg>
  );
};

const Sol1Both: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  const bands: Band[] = [
    { kind: 'col', idx: [0, 6], color: AMB, at: s(1, 0.55), end: s(4, 0) },
    { kind: 'row', idx: [0, 6], color: AMB, at: s(1, 0.7), end: s(4, 0) },
  ];
  const e4 = s(4, 0);
  const R = REVEAL_BOTH(scene);
  return (
    <Bg>
      <Grid {...GN} {...GRID_DONE} bands={bands} rules={[SQ_DONE, CU_DONE, { kind: 'amber', test: corner6, at: s(0, 0.26) }]} dim={{ at: s(3, 0), end: e4, keep: corner6 }} />
      <Vis b={e4}>
        <Tag x={940} y={250} start={s(0, 0.78)} color={AMB} size={54}>counted twice</Tag>
        <Say x={940} y={350} start={s(1, 0.12)} size={52}>even AND a multiple of 3:</Say>
        <Say x={940} y={420} start={s(1, 0.8)} size={68} color={AC}>0 or 6</Say>
        <Eq x={940} y={540} start={s(2, 0.6)} tex={'2 \\times 2 = 4'} size={84} color={AC} />
        <ValuePill x={300} y={690} start={s(3, R.v1)} text="1" />
        <ValuePill x={780} y={690} start={s(3, R.v2)} text="64" />
        <Tag x={830} y={650} start={s(3, R.v2)} color={BLU} size={44}>six twos</Tag>
        <ValuePill x={300} y={210} start={s(3, R.v3)} text="15,625" anchor="l" />
        <Tag x={300} y={250} start={s(3, R.v3)} color={PNK} size={44}>six fives</Tag>
        <ValuePill x={780} y={210} start={s(3, R.v4)} text="1,000,000" anchor="r" />
      </Vis>
      <Confetti x={1450} y={640} start={R.ans} seed={21} />
      <Eq x={940} y={300} start={s(4, 0.08)} tex={`{\\color{${GC}}16} + {\\color{${VC}}9} - {\\color{${AC}}4} =`} size={92} />
      <Eq x={1590} y={300} start={R.ans} tex={'21'} size={92} color={OK} />
      <Badge x={1450} y={640} start={R.ans} text="C: 21" />
      <Chime at={R.chime} />
    </Bg>
  );
};


// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  const sq = [0, 1, 2, 3].map((k) => k);
  void sq;
  const T = REVEAL_SOL2(scene);
  const roots = [1, 2, 4, 5, 10, 20, 25, 50, 100];
  return (
    <Bg>
      {/* tally pills */}
      <Tag x={120} y={175} start={s(3, 0.7)} color={GRN} size={50}>squares: 16</Tag>
      <Tag x={560} y={175} start={s(5, 0.96)} color={VIO} size={50}>cubes: 9</Tag>
      <Tag x={940} y={175} start={s(7, 0.94)} color={AMB} size={50}>both: 4</Tag>

      {/* squares */}
      <Vis b={s(4, 0)}>
        <Vis b={s(1, 0)}>
          <Say x={960} y={290} center start={s(0, 0.28)} size={62}>square factor =</Say>
          <Eq x={960} y={390} center start={s(0, 0.45)} tex={'\\text{number} \\times \\text{number}'} size={96} />
          <Say x={960} y={540} center start={s(0, 0.8)} size={58} color={GRN}>that number is the root</Say>
        </Vis>
        <Vis a={s(1, 0)} b={s(2, 0)}>
          <Say x={150} y={355} start={s(1, 0.2)} size={50} color={C.muted}>root</Say>
          <Tile x={360} y={330} v={2} size={90} start={s(1, 0.2)} />
          <Tile x={460} y={330} v={5} size={90} start={s(1, 0.26)} />
          <Say x={150} y={505} start={s(1, 0.3)} size={50} color={C.muted}>doubled</Say>
          {[2, 5, 2, 5].map((p, k) => (
            <Tile key={k} x={360 + k * 100} y={480} v={p} size={90} start={s(1, 0.32 + 0.04 * k)} />
          ))}
          <Say x={1000} y={360} start={s(1, 0.47)} size={54}>doubled: 6 or fewer</Say>
          <Say x={1000} y={460} start={s(1, 0.76)} size={54}>root: 3 or fewer each</Say>
        </Vis>
        <Vis a={s(2, 0)}>
          {[2, 2, 2, 5, 5, 5].map((p, k) => (
            <Tile key={k} x={150 + k * 100} y={290} v={p} size={90} start={s(2, [0.05, 0.1, 0.15, 0.24, 0.3, 0.35][k])} />
          ))}
          <Eq x={770} y={285} start={s(2, 0.43)} tex={'= 1000'} size={84} />
          <Tag x={150} y={420} start={s(2, 0.64)} color={GRN} size={52}>root divides 1000</Tag>
          <Say x={150} y={540} start={s(3, 0.06)} size={54}>0 to 3 of each</Say>
          <Eq x={150} y={620} start={s(3, 0.42)} tex={'4 \\times 4 = 16 \\text{ roots}'} size={84} color={GC} />
          <Verdict x={150} y={750} start={s(3, 0.7)} ok text="16 squares, same as before" size={52} />
        </Vis>
      </Vis>

      {/* cubes */}
      <Vis a={s(4, 0)} b={s(6, 0)}>
        <Vis b={s(5, 0)}>
          <Say x={150} y={270} start={s(4, 0.17)} size={56}>root used 3 times</Say>
          {[0, 1, 2].map((g) => (
            <div key={g}>
              <Tile x={150 + g * 290} y={360} v={2} size={90} start={s(4, 0.2 + 0.07 * g)} />
              <Tile x={250 + g * 290} y={360} v={5} size={90} start={s(4, 0.2 + 0.07 * g)} />
              {g < 2 && <Say x={150 + g * 290 + 235} y={372} center start={s(4, 0.2 + 0.07 * g)} size={64} color={C.muted}>×</Say>}
            </div>
          ))}
          <Say x={150} y={520} start={s(4, 0.5)} size={56}>tripled: 6 or fewer</Say>
          <Say x={150} y={610} start={s(4, 0.74)} size={56}>root: 2 or fewer each</Say>
        </Vis>
        <Vis a={s(5, 0)}>
          <Eq x={150} y={300} start={s(5, 0.06)} tex={'2 \\times 2 \\times 5 \\times 5 = 100'} size={76} />
          <Tag x={1000} y={312} start={s(5, 0.24)} color={VIO} size={50}>root divides 100</Tag>
          {roots.map((r, k) => (
            <Tile key={r} x={130 + k * 185} y={480} v={r} size={140} fs={56} color={VC} start={T.root(k)} />
          ))}
          <Tag x={150} y={680} start={s(5, 0.95)} color={VIO} size={56}>9 cube factors</Tag>
        </Vis>
      </Vis>

      {/* both */}
      <Vis a={s(6, 0)} b={s(8, 0)}>
        <Vis b={s(7, 0)}>
          <Say x={150} y={270} start={s(6, 0.21)} size={56}>every count: a multiple of 6</Say>
          <Say x={150} y={360} start={s(6, 0.6)} size={56}>so the root is used 6 times</Say>
        </Vis>
        {[0, 1, 2, 3, 4, 5].map((g) => (
          <div key={g}>
            <Tile x={150 + g * 270} y={450} v={2} size={80} start={s(6, 0.55 + 0.04 * g)} />
            <Tile x={238 + g * 270} y={450} v={5} size={80} start={s(6, 0.55 + 0.04 * g)} />
            {g < 5 && <Say x={150 + g * 270 + 210} y={456} center start={s(6, 0.55 + 0.04 * g)} size={60} color={C.muted}>×</Say>}
          </div>
        ))}
        <Vis a={s(7, 0)}>
          <Say x={150} y={580} start={s(7, 0.12)} size={56}>at most one 2 and one 5</Say>
          {[1, 2, 5, 10].map((r, k) => (
            <Tile key={r} x={150 + k * 185} y={660} v={r} size={140} fs={56} color={AC} start={s(7, [0.66, 0.74, 0.8, 0.88][k])} />
          ))}
          <Tag x={950} y={700} start={s(7, 0.94)} color={AMB} size={56}>4 in both</Tag>
        </Vis>
      </Vis>

      {/* sum */}
      <Vis a={s(8, 0)}>
        <Eq x={960} y={450} center start={s(8, 0.05)} tex={`{\\color{${GC}}16} + {\\color{${VC}}9} - {\\color{${AC}}4} = 21`} size={110} />
        <MarkIcon ok size={84} x={1480} y={465} start={s(8, 0.4)} />
        <Say x={960} y={650} center start={s(8, 0.6)} size={54}>pick it when listing small factors beats a grid</Say>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ a: number; b?: number; color?: string; children: React.ReactNode }> = ({ a, b, color = ERR, children }) => (
  <Vis a={a} b={b}>
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, height: 670, boxSizing: 'border-box', borderRadius: 32, border: `6px solid ${color}`, background: 'rgba(255,255,255,0.7)' }} />
    {children}
  </Vis>
);
const ChoiceChip: React.FC<{ x: number; y: number; letter: string; value: number; start: number }> = ({ x, y, letter, value, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 24, border: `6px solid ${ERR}`, padding: '10px 40px', fontSize: 92, fontWeight: 900, ...fadeUp(f, start, 10) }}>
      <span style={{ color: C.muted, fontSize: 64, marginRight: 18 }}>{letter}</span>
      {value}
    </div>
  );
};
const TG = { n: 7, sp: 56, ox: 1260, oy: 650, r: 16 };
const Traps: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  const thumb = (rules: Rule[]) => <Grid {...TG} dotAt={() => -100} rules={rules} />;
  return (
    <Bg>
      <TrapCard a={s(0, 0)} b={s(1, 0)}>
        <ChoiceChip x={150} y={200} letter="A" value={9} start={s(0, 0.05)} />
        {thumb([{ kind: 'ring', test: cubeCube, at: s(0, 0.6), stagger: 2 }])}
        <Verdict x={150} y={420} start={s(0, 0.85)} text="cubes only" size={72} />
      </TrapCard>
      <TrapCard a={s(1, 0)} b={s(2, 0)}>
        <ChoiceChip x={150} y={200} letter="B" value={16} start={s(1, 0.05)} />
        {thumb([{ kind: 'fill', test: evenEven, at: s(1, 0.55), stagger: 1 }])}
        <Verdict x={150} y={420} start={s(1, 0.85)} text="squares only" size={72} />
      </TrapCard>
      <TrapCard a={s(2, 0)} b={s(4, 0)}>
        <ChoiceChip x={150} y={200} letter="D" value={25} start={s(2, 0.05)} />
        {thumb([{ kind: 'fill', test: evenEven, at: s(2, 0.3), stagger: 1 }, { kind: 'ring', test: cubeCube, at: s(2, 0.5), stagger: 1 }, { kind: 'amber', test: corner6, at: s(3, 0.25) }])}
        <Eq x={150} y={380} start={s(2, 0.3)} tex={'16 + 9 = 25'} size={100} />
        <Strike x={140} y={445} w={660} start={s(3, 0.86)} />
        <Tag x={150} y={560} start={s(3, 0.72)} color={ERR} size={58}>4 counted twice</Tag>
      </TrapCard>
      <TrapCard a={s(4, 0)} b={s(5, 0)}>
        <ChoiceChip x={150} y={200} letter="E" value={29} start={s(4, 0.05)} />
        {thumb([{ kind: 'fill', test: evenEven, at: -100 }, { kind: 'ring', test: cubeCube, at: -100 }, { kind: 'amber', test: corner6, at: s(4, 0.4) }])}
        <Eq x={150} y={380} start={s(4, 0.74)} tex={'25 + 4 = 29'} size={100} />
        <Verdict x={150} y={560} start={s(4, 0.88)} text="added the overlap" size={64} />
      </TrapCard>
      <TrapCard a={s(5, 0)} color={OK}>
        <Bubbles cx={960} cy={400} r={150} start={s(5, 0.2)} />
        <Say x={960} y={650} center start={s(5, 0.55)} size={58}>add both lists, then take away the overlap once</Say>
      </TrapCard>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  const f = useCurrentFrame();
  return (
    <Bg>
      <Card x={120} y={170} w={1680} start={0} style={{ fontSize: 62, fontWeight: 600, lineHeight: 1.3, padding: '26px 40px' }}>
        How many factors of <Tex tex="10^9" size={72} />
        <span style={{ color: C.muted, opacity: ease(f, s(0, 0.28), 12) }}> = 1,000,000,000</span> are perfect squares, perfect cubes, or both?
      </Card>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => (
        <Tile key={k} x={120 + k * 120} y={430} v={10} size={100} fs={50} start={s(0, 0.64 + 0.015 * k)} />
      ))}
      <ChoiceRow x={330} y={640} items={VCH} letters={false} size={64} cw={200} gap={22} start={(i) => s(1, [0.46, 0.57, 0.69, 0.81, 0.9][i])} />
    </Bg>
  );
};

// ---------- variant-answer ----------
const VG = { n: 10, sp: 56, ox: 300, oy: 700, r: 16 };
const VA: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  const V = REVEAL_VAR(scene);
  const ev = (a: number, b: number) => a % 2 === 0 && b % 2 === 0;
  const bands: Band[] = [
    { kind: 'col', idx: [0, 2, 4, 6, 8], color: GRN, at: s(1, 0.3), end: s(2, 0.05) },
    { kind: 'row', idx: [0, 2, 4, 6, 8], color: GRN, at: s(1, 0.55), end: s(2, 0.05) },
    { kind: 'col', idx: [0, 3, 6, 9], color: VIO, at: s(2, 0.15), end: s(3, 0.05) },
    { kind: 'row', idx: [0, 3, 6, 9], color: VIO, at: s(2, 0.35), end: s(3, 0.05) },
    { kind: 'col', idx: [0, 6], color: AMB, at: s(3, 0.55), end: s(4, 0) },
    { kind: 'row', idx: [0, 6], color: AMB, at: s(3, 0.6), end: s(4, 0) },
  ];
  const rules: Rule[] = [
    { kind: 'fill', test: ev, at: s(1, 0.7), stagger: 0.3 },
    { kind: 'ring', test: cubeCube, at: s(2, 0.5), stagger: 1 },
    { kind: 'amber', test: corner6, at: s(3, 0.66) },
  ];
  const X0 = 900;
  return (
    <Bg>
      <Confetti x={1450} y={700} start={V.ans} seed={37} />
      <Grid {...VG} dotAt={(a, b) => s(0, 0.6) + (a + b) % 5} rules={rules} bands={bands} xLabels={s(0, 0.72)} yLabels={s(0, 0.72)} titles={s(0, 0.6)} labelSize={48} />
      <ChoiceRow x={X0} y={215} items={VCH} letters={false} size={48} cw={130} gap={14} start={() => -10} hl={(i) => (i === 2 ? { at: V.ans, color: OK } : undefined)} />
      <MarkIcon ok size={54} x={X0 + 2 * 144 + 90} y={188} start={V.ans} />
      <Say x={X0} y={330} start={s(0, 0.2)} size={54}>
        <span style={{ color: BLU }}>nine twos</span> × <span style={{ color: PNK }}>nine fives</span>
      </Say>
      <Eq x={X0} y={400} start={s(0, 0.3)} tex={'2^9 \\times 5^9'} size={60} color={C.muted} />
      <Vis a={s(1, 0.26)} b={s(2, 0)}>
        <Say x={X0} y={500} start={s(1, 0.26)} size={56} color={GRN}>even: 0, 2, 4, 6, 8</Say>
        <Eq x={X0} y={590} start={s(1, 0.82)} tex={'5 \\times 5 = 25'} size={80} color={GC} />
      </Vis>
      <Vis a={s(2, 0.08)} b={s(3, 0)}>
        <Say x={X0} y={500} start={s(2, 0.08)} size={56} color={VIO}>0, 3, 6, 9</Say>
        <Eq x={X0} y={590} start={s(2, 0.8)} tex={'4 \\times 4 = 16'} size={80} color={VC} />
      </Vis>
      <Vis a={s(3, 0.08)} b={s(4, 0)}>
        <Say x={X0} y={480} start={s(3, 0.08)} size={52}>even AND a multiple of 3:</Say>
        <Say x={X0} y={550} start={s(3, 0.54)} size={64} color={AC}>0 or 6</Say>
        <Eq x={X0} y={640} start={s(3, 0.84)} tex={'2 \\times 2 = 4'} size={80} color={AC} />
      </Vis>
      <Eq x={X0} y={520} start={s(4, 0.06)} tex={`{\\color{${GC}}25} + {\\color{${VC}}16} - {\\color{${AC}}4} =`} size={86} />
      <Eq x={X0 + 700} y={520} start={V.ans} tex={'37'} size={86} color={OK} />
      <Chime at={V.chime} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const s = (l: number, t: number) => at(scene, l, t);
  return (
    <Bg>
      <Say x={960} y={170} center start={s(0, 0.25)} size={54}>break into primes, count each prime in a factor</Say>
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <div key={k}>
          <Tile x={555 + k * 120} y={260} v={2} size={96} start={s(0, 0.5 + 0.05 * k)} />
          <Tile x={555 + k * 120} y={365} v={5} size={96} start={s(0, 0.55 + 0.05 * k)} />
        </div>
      ))}
      <Card x={300} y={500} w={1320} start={s(1, 0.05)} color={GRN} style={{ fontSize: 50, fontWeight: 800, padding: '12px 30px' }}>squares: even counts</Card>
      <Card x={300} y={602} w={1320} start={s(1, 0.3)} color={VIO} style={{ fontSize: 50, fontWeight: 800, padding: '12px 30px' }}>cubes: multiples of 3</Card>
      <Card x={300} y={704} w={1320} start={s(1, 0.6)} color={AMB} style={{ fontSize: 50, fontWeight: 800, padding: '12px 30px' }}>subtract the overlap</Card>
      <SignOff start={s(2, 0.1)} text="Picture the primes!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-grid': Sol1Grid,
  'sol1-squares': Sol1Squares,
  'sol1-cubes': Sol1Cubes,
  'sol1-both': Sol1Both,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the 7x7 grid of factors, unlabeled ----------
export const Thumb: React.FC = () => {
  const sp = 66;
  const ox = 150;
  const oy = 440;
  const X = (a: number) => ox + a * sp;
  const Y = (b: number) => oy - b * sp;
  const sq = [[0, 0], [6, 0], [0, 6], [6, 6], [2, 0], [4, 2], [6, 4], [2, 6], [0, 4]];
  const cu = [[0, 0], [0, 6], [3, 0], [0, 3], [3, 3], [6, 0], [6, 6]];
  const has = (L: number[][], a: number, b: number) => L.some(([x, y]) => x === a && y === b);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ color: GRN }}>Squares</span>, <span key="b">or <span style={{ color: VIO }}>Cubes?</span></span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        <path d={`M ${X(0) - 40} ${oy + 42} H ${X(6) + 44}`} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        <path d={`M ${X(0) - 40} ${oy + 42} V ${Y(6) - 34}`} stroke={C.muted} strokeWidth={6} strokeLinecap="round" />
        {[0, 1, 2, 3, 4, 5, 6].flatMap((b) =>
          [0, 1, 2, 3, 4, 5, 6].map((a) => (
            <g key={`${a}-${b}`}>
              {has(cu, a, b) && <circle cx={X(a)} cy={Y(b)} r={28} fill="none" stroke={VIO} strokeWidth={7} />}
              <circle cx={X(a)} cy={Y(b)} r={22} fill={has(sq, a, b) ? GRN : '#d3d8e4'} />
            </g>
          )),
        )}
        <rect x={60} y={520} width={560} height={80} rx={40} fill={C.ink} />
        <text x={340} y={577} textAnchor="middle" fontSize={50} fontWeight={800} fill="#fff">10⁶ = 1,000,000</text>
      </svg>
    </ThumbFrame>
  );
};
