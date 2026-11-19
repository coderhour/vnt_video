import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, Eq, ERR, GRN, MarkIcon, OK, Say, SLUG, Tag, TICK, VIO, Vis } from './parts';
import { Box, BoxText, DTile, MirrorArc, PRow, SwapTiles } from './pieces';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [2, 3, 4, 6, 8];
const BLU = C.blue;
const AMB = C.amber;

const Q = (
  <>
    A two-digit number <i>n</i> has no zero digit. Reverse its digits to get <i>m</i>. For how many such <i>n</i> is <i>n</i> × <i>m</i> a palindrome?
  </>
);
const VQ = (
  <>
    Same kind of <i>n</i>: two digits, no zero digit. For how many <i>n</i> is <i>n</i> × <i>n</i> a palindrome?
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const t = (x: number) => Math.round(L * x);
  const grp = (cx: number, a: number, b: number, prod: string, ok: boolean, tiles: number, row: number, mark: number) => (
    <>
      <SwapTiles x={cx - 130} y={190} a={a} b={b} size={120} gap={20} start={-12} swapAt={t(tiles)} />
      <Eq x={cx} y={430} center start={t(row)} tex={`${10 * a + b} \\times ${10 * b + a} = ${prod}`} size={76} />
      <MirrorArc cx={cx} y={535} w={360} start={t(mark - 0.04)} ok={ok} />
    </>
  );
  return (
    <Bg>
      {grp(480, 1, 2, '252', true, 0.07, 0.3, 0.5)}
      {grp(1440, 1, 3, '\\,?', false, 0.62, 0.74, 0.95)}
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const m = at(scene, 1, 0.0);
  return (
    <Bg>
      <Card x={120} y={150} w={1680} start={0} style={{ fontSize: 54, fontWeight: 600, lineHeight: 1.32, padding: '24px 36px' }}>
        A two-digit number <i>n</i> has <Mark on={at(scene, 0, 0.6)}>no zero digit</Mark>. Reverse its digits to get <i>m</i>. For <Mark on={at(scene, 1, 0.3)}>how many</Mark> such <i>n</i> is <i>n</i> × <i>m</i> a{' '}
        <Mark on={at(scene, 1, 0.75)}>palindrome</Mark>?
      </Card>
      <ChoiceRow x={390} y={470} items={CH} size={56} start={() => 2} pulse={(i) => at(scene, 2, 0.08 + 0.2 * i)} />
      <Say x={400} y={650} start={at(scene, 0, 0.72)} end={m} size={72} weight={900} color={C.ink}>
        <i>n</i> =
      </Say>
      <Say x={400} y={650} start={m + 6} size={72} weight={900} color={C.ink}>
        <i>m</i> =
      </Say>
      <SwapTiles x={620} y={600} a="a" b="b" size={150} gap={24} start={at(scene, 0, 0.72)} swapAt={m + 10} ca={GRN} cb={VIO} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const e0 = at(scene, 1, 0);
  return (
    <Bg>
      <Card x={120} y={140} w={1680} start={-10} style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>{Q}</Card>
      <ChoiceRow x={540} y={320} items={CH} size={44} start={() => -10} />
      <Vis b={e0}>
        {[5, 6, 5].map((d, k) => (
          <DTile key={k} x={700 + k * 170} y={480} d={d} size={140} color={d === 5 ? BLU : AMB} start={at(scene, 0, 0.62 + 0.04 * k)} />
        ))}
        <MirrorArc cx={870} y={640} w={340} start={at(scene, 0, 0.8)} ok icon={false} />
        <Say x={870} y={750} center start={at(scene, 0, 0.84)} size={50} weight={800} color={BLU}>reads the same both ways</Say>
      </Vis>
      <Say x={1240} y={510} start={at(scene, 0, 0.62)} end={e0} size={60} weight={900} color={BLU}>palindrome</Say>
      <Vis a={e0 + 4}>
        <Card x={360} y={520} w={560} start={e0 + 4} color={GRN} style={{ textAlign: 'center', fontSize: 64, fontWeight: 900, padding: '22px 20px' }}>
          <i>n</i> = 12
        </Card>
        <Card x={1000} y={520} w={560} start={e0 + 4} color={VIO} style={{ textAlign: 'center', fontSize: 64, fontWeight: 900, padding: '22px 20px' }}>
          <i>n</i> = 21
        </Card>
        <Count x={640} y={700} n={1} start={at(scene, 1, 0.5)} />
        <Count x={1280} y={700} n={2} start={at(scene, 1, 0.7)} />
      </Vis>
    </Bg>
  );
};
const Count: React.FC<{ x: number; y: number; n: number; start: number }> = ({ x, y, n, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x - 55, top: y, width: 110, height: 110, borderRadius: 55, background: OK, color: '#fff', fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>{n}</div>
  );
};

// ---------- pause ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1060} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{Q}</Card>
    <ChoiceRow x={110} y={560} items={CH} size={44} start={() => 4} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1060} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>{VQ}</Card>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-size ----------
const Sol1Size: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const split = ease(f, at(scene, 2, 0.05), 18);
  const X0 = 200;
  const X1 = 1720;
  const XS = 760;
  return (
    <Bg>
      <Say x={960} y={160} center start={at(scene, 0, 0.3)} size={72} weight={900}>Sort the products by size</Say>
      <div style={{ position: 'absolute', left: X0, top: 520, width: X1 - X0, height: 14, borderRadius: 7, background: C.line }} />
      <div style={{ position: 'absolute', left: X0, top: 520, width: (XS - X0) * split, height: 14, borderRadius: 7, background: GRN }} />
      <div style={{ position: 'absolute', left: XS, top: 520, width: (X1 - XS) * split, height: 14, borderRadius: 7, background: BLU }} />
      {[X0, X1].map((x, i) => (
        <div key={i} style={{ position: 'absolute', left: x - 22, top: 507, width: 44, height: 44, borderRadius: 22, background: C.ink, opacity: ease(f, at(scene, 1, i === 0 ? 0.1 : 0.55), 10) }} />
      ))}
      <Eq x={X0 - 20} y={350} start={at(scene, 1, 0.1)} tex={'11 \\times 11 = 121'} size={62} />
      <Eq x={1180} y={350} start={at(scene, 1, 0.55)} tex={'99 \\times 99 = 9801'} size={62} />
      <div style={{ position: 'absolute', left: XS - 4, top: 470, width: 8, height: 114, borderRadius: 4, background: C.ink, opacity: split }} />
      <Say x={(X0 + XS) / 2} y={620} center start={at(scene, 2, 0.12)} size={64} weight={900} color={GRN}>3 digits</Say>
      <Say x={(XS + X1) / 2} y={620} center start={at(scene, 2, 0.42)} size={64} weight={900} color={BLU}>4 digits</Say>
    </Bg>
  );
};

// ---------- sol1-three ----------
const COL1 = [
  { tex: '11 \\times 11 = 121', ok: true },
  { tex: '12 \\times 21 = 252', ok: true },
  { tex: '13 \\times 31 = 403', ok: false },
  { tex: '14 \\times 41 = 574', ok: false },
  { tex: '15 \\times 51 = 765', ok: false },
  { tex: '16 \\times 61 = 976', ok: false },
];
const COL2 = [
  { tex: '22 \\times 22 = 484', ok: true },
  { tex: '23 \\times 32 = 736', ok: false },
];
const Sol1Three: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowAt = [at(scene, 1, 0.45), at(scene, 1, 0.75), at(scene, 2, 0.3), at(scene, 2, 0.5), at(scene, 2, 0.7), at(scene, 2, 0.9)];
  const row2At = [at(scene, 4, 0.5), at(scene, 4, 0.85)];
  // mirror check order in line 6: bad ones first ("read each one backwards"), then the three that pass on their numbers
  const bad1 = [0.12, 0.17, 0.22, 0.27];
  const markAt1 = [at(scene, 6, 0.5), at(scene, 6, 0.66), at(scene, 6, bad1[0]), at(scene, 6, bad1[1]), at(scene, 6, bad1[2]), at(scene, 6, bad1[3])];
  const markAt2 = [at(scene, 6, 0.85), at(scene, 6, 0.3)];
  return (
    <Bg>
      <Eq x={120} y={160} start={at(scene, 0, 0.08)} end={at(scene, 1, 0)} tex={'12 \\times 21 = 21 \\times 12'} size={72} />
      <Tag x={120} y={290} start={at(scene, 0, 0.45)} end={at(scene, 1, 0)} size={48}>list each pair once</Tag>
      <Tag x={120} y={150} start={at(scene, 1, 0)} size={44}>smaller digit 1</Tag>
      {COL1.map((r, i) => (
        <PRow key={i} x={120} y={230 + i * 100} tex={r.tex} size={56} start={rowAt[i]} mark={{ at: markAt1[i], ok: r.ok }} />
      ))}
      <Tag x={700} y={150} start={at(scene, 4, 0)} size={44} color={BLU}>smaller digit 2</Tag>
      {COL2.map((r, i) => (
        <PRow key={i} x={700} y={230 + i * 100} tex={r.tex} size={56} start={row2At[i]} mark={{ at: markAt2[i], ok: r.ok }} />
      ))}
      {/* too-big shelf */}
      <Card x={1350} y={140} w={520} start={at(scene, 3, 0)} style={{ height: 560, background: '#eceef4', opacity: 1, padding: '18px 24px' }}>
        <div style={{ fontSize: 44, fontWeight: 900, color: C.muted }}>too big</div>
      </Card>
      <PRow x={1382} y={230} tex={'17 \\times 71 = 1207'} size={52} start={at(scene, 3, 0.1)} color={C.muted} strike={at(scene, 3, 0.35)} />
      <Tag x={1382} y={320} start={at(scene, 3, 0.65)} size={40} color={C.muted}>bigger digits, bigger</Tag>
      <PRow x={1382} y={410} tex={'24 \\times 42 = 1008'} size={52} start={at(scene, 5, 0.1)} color={C.muted} strike={at(scene, 5, 0.3)} />
      <PRow x={1382} y={500} tex={'33 \\times 33 = 1089'} size={52} start={at(scene, 5, 0.55)} color={C.muted} />
      <Tag x={1382} y={600} start={at(scene, 5, 0.7)} size={40} color={C.muted}>both digits 3 or more</Tag>
      <div style={{ display: 'none' }}>{f}</div>
    </Bg>
  );
};

// ---------- sol1-four ----------
const MULT = [11, 22, 33, 44, 55, 66, 77, 88, 99];
const WIN = [11, 12, 21, 22];
const Sol1Four: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e1 = at(scene, 2, 0);
  const e2 = at(scene, 3, 0);
  const e4 = at(scene, 5, 0);
  const e5 = at(scene, 6, 0);
  const prods4 = ['33 \\times 33 = 1089', '44 \\times 44 = 1936', '55 \\times 55 = 3025', '66 \\times 66 = 4356'];
  const prods5 = ['77 \\times 77 = 5929', '88 \\times 88 = 7744', '99 \\times 99 = 9801'];
  const answerAt = at(scene, 6, 0.78); // WAV: pause 203-215 of 274 frames, "four" follows
  const chimeAt = at(scene, 6, 0.97);
  return (
    <Bg>
      {/* L0-L1: x y y x */}
      <Vis b={e1}>
        {[0, 1, 2, 3].map((k) => (
          <DTile key={k} x={700 + k * 140} y={150} d={k === 0 || k === 3 ? 'x' : 'y'} size={110} color={k === 0 || k === 3 ? BLU : AMB} start={at(scene, 0, 0.1 + 0.04 * k)} />
        ))}
        <Eq x={960} y={300} center start={at(scene, 0, 0.55)} tex={'xyyx = 1001 \\times x + 110 \\times y'} size={68} />
        <Eq x={130} y={440} start={at(scene, 1, 0.08)} tex={'1001 = 11 \\times 91'} size={64} />
        <Eq x={1000} y={440} start={at(scene, 1, 0.33)} tex={'110 = 11 \\times 10'} size={64} />
        <Eq x={130} y={580} start={at(scene, 1, 0.6)} tex={'xyyx = 11 \\times (91x + 10y)'} size={68} />
        <Tag x={1230} y={700} start={at(scene, 1, 0.8)} size={48} color={GRN}>multiple of 11</Tag>
      </Vis>
      {/* L2: prime */}
      <Vis a={e1 + 4} b={e2}>
        <Card x={360} y={200} w={1200} start={e1 + 4} color={VIO} style={{ textAlign: 'center', padding: '30px 40px' }}>
          <div style={{ fontSize: 80, fontWeight: 900, color: VIO }}>11 is prime</div>
          <div style={{ fontSize: 56, fontWeight: 700, marginTop: 28, opacity: ease(f, at(scene, 2, 0.35), 12) }}>
            11 goes into <i>n</i> × <i>m</i>
          </div>
          <div style={{ fontSize: 56, fontWeight: 800, marginTop: 20, opacity: ease(f, at(scene, 2, 0.6), 12) }}>
            so 11 goes into <i>n</i> or into <i>m</i>
          </div>
        </Card>
      </Vis>
      {/* L3-L4: multiples of 11 */}
      <Vis a={e2 + 4} b={e4}>
        {MULT.map((v, k) => {
          const grey = k < 2 ? ease(f, at(scene, 4, 0.1 + 0.08 * k), 10) : 0;
          return (
            <div key={v} style={{ opacity: 1 }}>
              <DTile x={200 + k * 170} y={180} d={v} size={130} w={150} color={BLU} start={at(scene, 3, 0.04 + 0.05 * k)} grey={grey} fs={64} />
            </div>
          );
        })}
        <Tag x={200} y={380} start={at(scene, 3, 0.55)} end={e2 + 400} size={48} color={GRN}>both digits match</Tag>
        <Tag x={780} y={380} start={at(scene, 3, 0.8)} size={56} color={VIO}><i>m</i> = <i>n</i></Tag>
        <Tag x={200} y={470} start={at(scene, 4, 0.2)} size={44} color={C.muted}>3 digits</Tag>
        <Eq x={960} y={600} center start={at(scene, 4, 0.55)} tex={'33 \\times 33 \\;\\ldots\\; 99 \\times 99'} size={80} />
      </Vis>
      {/* L5-L6: rows */}
      <Vis a={e4 + 4} b={e5}>
        {prods4.map((p, i) => (
          <PRow key={p} x={200} y={190 + i * 130} tex={p} size={64} start={at(scene, 5, 0.03 + 0.07 * i)} mark={{ at: at(scene, 5, 0.72 + 0.01 * i), ok: false }} />
        ))}
        {prods5.map((p, i) => (
          <PRow key={p} x={1050} y={190 + i * 130} tex={p} size={64} start={at(scene, 5, 0.31 + 0.07 * i)} mark={{ at: at(scene, 5, 0.76 + 0.01 * i), ok: false }} />
        ))}
        <Tag x={1050} y={620} start={at(scene, 5, 0.86)} size={52} color={ERR}>not one palindrome</Tag>
      </Vis>
      {/* L7: winners + answer */}
      <Vis a={e5 + 4}>
        {WIN.map((v, k) => (
          <DTile key={v} x={510 + k * 220} y={200} d={v} size={150} w={190} color={C.muted} lit={at(scene, 6, [0.07, 0.2, 0.33, 0.5][k])} start={e5 + 4} fs={78} />
        ))}
        <ChoiceRow x={470} y={460} items={CH} size={56} start={() => answerAt - 6} />
        <Badge x={960} y={720} start={answerAt} text="C = 4" />
      </Vis>
      <Chime at={chimeAt} />
    </Bg>
  );
};

// ---------- sol2 ----------
const BX = { h: [840, 250], t: [1120, 460], o: [1610, 250] } as const;
const BY = 380;
const Board: React.FC<{ start: number; end?: number; labelsAt?: number }> = ({ start, end }) => (
  <>
    <Box x={BX.h[0]} y={BY} w={BX.h[1]} label="hundreds" start={start} end={end} />
    <Box x={BX.t[0]} y={BY} w={BX.t[1]} label="tens" start={start} end={end} />
    <Box x={BX.o[0]} y={BY} w={BX.o[1]} label="ones" start={start} end={end} />
  </>
);
const cxOf = (b: readonly [number, number]) => b[0] + b[1] / 2;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e4 = at(scene, 4, 0);
  const e5 = at(scene, 5, 0);
  const e7 = at(scene, 6, 0);
  return (
    <Bg>
      <Say x={960} y={150} center start={at(scene, 0, 0.3)} end={at(scene, 2, 0)} size={64} weight={900}>Multiply in columns (carry later)</Say>
      {/* stacked n and m */}
      <Vis a={at(scene, 1, 0.0)} b={e5}>
        <Say x={130} y={330} start={at(scene, 1, 0.1)} size={72} weight={900}><i>n</i></Say>
        <DTile x={250} y={310} d="a" size={110} color={GRN} start={at(scene, 1, 0.2)} />
        <DTile x={380} y={310} d="b" size={110} color={VIO} start={at(scene, 1, 0.3)} />
        <Say x={130} y={470} start={at(scene, 1, 0.5)} size={72} weight={900}><i>m</i></Say>
        <DTile x={250} y={450} d="b" size={110} color={VIO} start={at(scene, 1, 0.6)} />
        <DTile x={380} y={450} d="a" size={110} color={GRN} start={at(scene, 1, 0.7)} />
      </Vis>
      <Vis a={at(scene, 5, 0.0)} b={e7}>
        <Say x={130} y={330} start={at(scene, 5, 0.1)} size={72} weight={900}><i>n</i></Say>
        <DTile x={250} y={310} d={1} size={110} color={GRN} start={at(scene, 5, 0.05)} />
        <DTile x={380} y={310} d={3} size={110} color={VIO} start={at(scene, 5, 0.05)} />
        <Say x={130} y={470} start={at(scene, 5, 0.1)} size={72} weight={900}><i>m</i></Say>
        <DTile x={250} y={450} d={3} size={110} color={VIO} start={at(scene, 5, 0.05)} />
        <DTile x={380} y={450} d={1} size={110} color={GRN} start={at(scene, 5, 0.05)} />
      </Vis>
      {/* board */}
      <Vis a={at(scene, 2, 0.0)} b={e7}>
        <Board start={at(scene, 2, 0)} />
        {/* L2 letters */}
        <BoxText cx={cxOf(BX.o)} y={BY} start={at(scene, 2, 0.12)} end={e4 + 400} tex={'b \\times a'} />
        <BoxText cx={cxOf(BX.h)} y={BY} start={at(scene, 2, 0.38)} end={e4 + 400} tex={'a \\times b'} />
        <BoxText cx={cxOf(BX.t)} y={BY} start={at(scene, 2, 0.7)} end={e5} tex={'a \\times a + b \\times b'} />
        <Tag x={cxOf(BX.h) + 120} y={520} center start={at(scene, 2, 0.55)} end={at(scene, 3, 0.2)} size={44} color={GRN}>the same!</Tag>
        {/* L3: mirror */}
        <Vis a={at(scene, 3, 0.15)} b={e5}>
          <MirrorArc cx={(cxOf(BX.h) + cxOf(BX.o)) / 2} y={290} w={cxOf(BX.o) - cxOf(BX.h)} start={at(scene, 3, 0.15)} ok up icon={false} />
        </Vis>
        <Tag x={960} y={540} center start={at(scene, 3, 0.55)} end={e4} size={52} color={GRN}>no carry → palindrome</Tag>
        {/* L5: 13 x 31 */}
        <BoxText cx={cxOf(BX.h)} y={BY} start={at(scene, 5, 0.24)} end={at(scene, 5, 0.53)} tex={'3'} />
        <BoxText cx={cxOf(BX.t)} y={BY} start={at(scene, 5, 0.26)} end={at(scene, 5, 0.53)} tex={'10'} color={ERR} />
        <BoxText cx={cxOf(BX.o)} y={BY} start={at(scene, 5, 0.24)} tex={'3'} />
        <BoxText cx={cxOf(BX.h)} y={BY} start={at(scene, 5, 0.56)} tex={'4'} color={ERR} />
        <BoxText cx={cxOf(BX.t)} y={BY} start={at(scene, 5, 0.56)} tex={'0'} />
        <Carry from={cxOf(BX.t)} to={cxOf(BX.h)} y={BY + 20} start={at(scene, 5, 0.42)} />
        <Eq x={cxOf(BX.t)} y={540} center start={at(scene, 5, 0.68)} tex={'403'} size={96} color={ERR} />
        <MarkIcon ok={false} size={80} x={cxOf(BX.t) + 170} y={546} start={at(scene, 5, 0.72)} />
        {/* ends */}
        <Tag x={960} y={690} center start={at(scene, 5, 0.88)} end={e7} size={52} color={ERR}>ends can't match</Tag>
      </Vis>
      {/* L4 rows */}
      <Vis a={e4} b={e5}>
        <Eq x={130} y={590} start={at(scene, 4, 0.5)} tex={'1 \\times 1 + 1 \\times 1 = 2'} size={56} />
        <Eq x={130} y={670} start={at(scene, 4, 0.66)} tex={'1 \\times 1 + 2 \\times 2 = 5'} size={56} />
        <Eq x={130} y={750} start={at(scene, 4, 0.82)} tex={'2 \\times 2 + 2 \\times 2 = 8'} size={56} />
        <Tag x={cxOf(BX.t)} y={540} center start={at(scene, 4, 0.05)} end={e5} size={46} color={VIO}>no carry: at most 9</Tag>
      </Vis>
      {/* L7 */}
      <Vis a={e7 + 4}>
        <Card x={260} y={260} w={1400} start={e7 + 4} color={GRN} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', padding: '28px 30px', opacity: 1 }}>
          Columns → find the winners fast
        </Card>
        <Card x={260} y={470} w={1400} start={at(scene, 6, 0.45)} color={BLU} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', padding: '28px 30px', opacity: 1 }}>
          Size check → nothing else sneaks in
        </Card>
      </Vis>
      <div style={{ display: 'none' }}>{f}</div>
    </Bg>
  );
};
const Carry: React.FC<{ from: number; to: number; y: number; start: number }> = ({ from, to, y, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 22);
  if (p <= 0.001) return null;
  const x = from + (to - from) * p - 38;
  const arc = Math.sin(Math.PI * p) * 70;
  return (
    <div style={{ position: 'absolute', left: x, top: y - arc, width: 76, height: 76, borderRadius: 20, background: ERR, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p > 0.97 ? 0 : 1 }}>
      1
    </div>
  );
};

// ---------- traps ----------
const TrapShell: React.FC<{ a: number; b?: number; letter: string; value: number; children: React.ReactNode }> = ({ a, b, letter, value, children }) => (
  <Vis a={a} b={b}>
    <Card x={200} y={150} w={1520} start={a} color={ERR} style={{ height: 660, opacity: 1 }}>
      <></>
    </Card>
    <ChoiceChip x={250} y={190} letter={letter} value={value} start={a + 4} size={72} />
    <MarkIcon ok={false} size={84} x={540} y={192} start={a + 8} />
    {children}
  </Vis>
);
const Traps: SceneComponent = ({ scene }) => {
  const s = (i: number) => at(scene, i, 0);
  const slide = (f: number, start: number) => 1 - ease(f, start, 18);
  const f = useCurrentFrame();
  return (
    <Bg>
      {/* A */}
      <TrapShell a={s(0)} b={s(1)} letter="A" value={2}>
        <DTile x={420} y={400} d={12} size={150} w={190} color={BLU} start={at(scene, 0, 0.22)} fs={80} />
        <DTile x={640} y={400} d={21} size={150} w={190} color={BLU} start={at(scene, 0, 0.3)} fs={80} />
        <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${-300 * slide(f, at(scene, 0, 0.62))}px)`, opacity: ease(f, at(scene, 0, 0.62), 10) }}>
          <DTile x={900} y={400} d={11} size={150} w={190} color={OK} start={-5} fs={80} />
        </div>
        <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${300 * slide(f, at(scene, 0, 0.7))}px)`, opacity: ease(f, at(scene, 0, 0.7), 10) }}>
          <DTile x={1120} y={400} d={22} size={150} w={190} color={OK} start={-5} fs={80} />
        </div>
        <Tag x={1010} y={640} center start={at(scene, 0, 0.78)} size={56} color={GRN}>count too!</Tag>
      </TrapShell>
      {/* B */}
      <TrapShell a={s(1)} b={s(2)} letter="B" value={3}>
        {[121, 252, 484].map((v, k) => (
          <DTile key={v} x={470 + k * 340} y={330} d={v} size={150} w={280} color={BLU} start={at(scene, 1, 0.2 + 0.08 * k)} fs={84} />
        ))}
        <Tag x={960} y={250} center start={at(scene, 1, 0.3)} end={at(scene, 1, 0.55)} size={48} color={ERR}>3 products</Tag>
        <Split cx={750} y={500} to={[600, 900]} start={at(scene, 1, 0.68)} />
        <DTile x={510} y={640} d={12} size={130} w={170} color={GRN} start={at(scene, 1, 0.74)} fs={72} />
        <DTile x={800} y={640} d={21} size={130} w={170} color={VIO} start={at(scene, 1, 0.8)} fs={72} />
      </TrapShell>
      {/* D */}
      <TrapShell a={s(2)} b={s(3)} letter="D" value={6}>
        <Box x={260} y={400} w={300} label="tens" start={at(scene, 2, 0.12)} />
        <BoxText cx={410} y={400} start={at(scene, 2, 0.2)} tex={'10'} color={ERR} />
        <Eq x={260} y={600} start={at(scene, 2, 0.28)} tex={'1 \\times 1 + 3 \\times 3 = 10'} size={52} />
        {[11, 12, 21, 22, 13, 31].map((v, k) => (
          <DTile key={v} x={800 + (k % 3) * 250} y={290 + Math.floor(k / 3) * 190} d={v} size={150} w={200} color={k < 4 ? BLU : ERR} start={k < 4 ? at(scene, 2, 0.5) + k * 3 : at(scene, 2, 0.74 + 0.1 * (k - 4))} fs={80} />
        ))}
        <Tag x={1000} y={700} center start={at(scene, 2, 0.8)} size={48} color={ERR}>13 and 31 sneak in</Tag>
        <Tag x={260} y={700} start={at(scene, 2, 0.3)} size={44} color={VIO}>at most 10, not 9</Tag>
      </TrapShell>
      {/* E */}
      <TrapShell a={s(3)} b={undefined} letter="E" value={8}>
        {[
          { x: 260, y: 290, tex: '59 \\times 95 =', d: [5, 6, 0, 5], t: 0.22 },
          { x: 260, y: 450, tex: '78 \\times 87 =', d: [6, 7, 8, 6], t: 0.32 },
        ].map((r) => (
          <div key={r.tex}>
            <Eq x={r.x} y={r.y + 12} start={at(scene, 3, r.t)} tex={r.tex} size={64} />
            {r.d.map((d, k) => {
              const end = k === 0 || k === 3;
              return (
                <div key={k}>
                  {end && <Ring x={760 + k * 130} y={r.y} size={110} start={at(scene, 3, 0.42)} />}
                  <DTile x={760 + k * 130} y={r.y} d={d} size={110} color={end ? GRN : VIO} start={at(scene, 3, r.t + 0.04 * k)} fs={70} />
                </div>
              );
            })}
            <MarkIcon ok={false} size={76} x={1330} y={r.y + 16} start={at(scene, 3, 0.48)} />
          </div>
        ))}
        <Tag x={1430} y={330} start={at(scene, 3, 0.42)} size={36} color={GRN}>ends match</Tag>
        <Tag x={1430} y={490} start={at(scene, 3, 0.48)} size={36} color={ERR}>middle fails</Tag>
        {[11, 12, 21, 22, 59, 95, 78, 87].map((v, k) => (
          <DTile key={v} x={260 + k * 170} y={650} d={v} size={100} w={150} color={k < 4 ? BLU : ERR} start={at(scene, 3, k < 4 ? 0.52 + 0.01 * k : 0.64 + 0.08 * (k - 4))} fs={56} />
        ))}
      </TrapShell>
    </Bg>
  );
};
const Ring: React.FC<{ x: number; y: number; size: number; start: number }> = ({ x, y, size, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return <div style={{ position: 'absolute', left: x - 12, top: y - 12, width: size + 24, height: size + 24, borderRadius: size * 0.3, border: `8px solid ${OK}`, boxSizing: 'border-box', opacity: o }} />;
};
const Split: React.FC<{ cx: number; y: number; to: number[]; start: number }> = ({ cx, y, to, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      {to.map((x, i) => (
        <line key={i} x1={cx} y1={y} x2={cx + (x - cx) * p} y2={y + 120 * p} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      ))}
    </svg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1680} start={0} style={{ fontSize: 58, fontWeight: 600, lineHeight: 1.32, padding: '24px 36px' }}>
      {VQ}
    </Card>
    <DTile x={600} y={520} d="a" size={150} color={GRN} start={at(scene, 0, 0.2)} />
    <DTile x={774} y={520} d="b" size={150} color={VIO} start={at(scene, 0, 0.2)} />
    <Say x={980} y={540} start={at(scene, 0, 0.45)} size={110} weight={900}>×</Say>
    <DTile x={1100} y={520} d="a" size={150} color={GRN} start={at(scene, 0, 0.45)} />
    <DTile x={1274} y={520} d="b" size={150} color={VIO} start={at(scene, 0, 0.45)} />
  </Bg>
);

// ---------- variant-answer ----------
const TILES31 = Array.from({ length: 21 }, (_, i) => 11 + i);
const WINV = [11, 22, 26];
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e1 = at(scene, 1, 0);
  const e2 = at(scene, 2, 0);
  const e5 = at(scene, 5, 0);
  const answerAt = at(scene, 5, 0.52); // WAV: the pause ends ~0.5
  const chimeAt = at(scene, 5, 0.94);
  const wr: Record<number, number> = { 11: at(scene, 4, 0.2), 22: at(scene, 4, 0.5), 26: at(scene, 4, 0.78) };
  return (
    <Bg>
      {/* L0-L1: board */}
      <Vis b={e2}>
        <Box x={BX.h[0]} y={300} w={BX.h[1]} label="hundreds" start={0} />
        <Box x={BX.t[0]} y={300} w={BX.t[1]} label="tens" start={0} />
        <Box x={BX.o[0]} y={300} w={BX.o[1]} label="ones" start={0} />
        <BoxText cx={cxOf(BX.h)} y={300} start={at(scene, 0, 0.3)} tex={'a \\times a'} />
        <BoxText cx={cxOf(BX.t)} y={300} start={at(scene, 0, 0.55)} tex={'2 \\times a \\times b'} />
        <BoxText cx={cxOf(BX.o)} y={300} start={at(scene, 0, 0.8)} tex={'b \\times b'} />
        <DTile x={250} y={290} d="a" size={110} color={GRN} start={-5} />
        <DTile x={380} y={290} d="b" size={110} color={VIO} start={-5} />
        <Say x={130} y={310} start={-5} size={60} weight={900} color={C.muted}>×</Say>
        <DTile x={250} y={430} d="a" size={110} color={GRN} start={-5} />
        <DTile x={380} y={430} d="b" size={110} color={VIO} start={-5} />
        <Eq x={130} y={570} start={at(scene, 1, 0.25)} tex={'a = b'} size={72} color={GRN} />
        <Eq x={130} y={670} start={at(scene, 1, 0.55)} tex={'2 \\times a \\times a < 10'} size={64} />
        {[11, 22].map((v, k) => (
          <DTile key={v} x={900 + k * 220} y={660} d={v} size={140} w={190} color={BLU} start={at(scene, 1, 0.78 + 0.1 * k)} fs={78} />
        ))}
        <Tag x={cxOf(BX.t)} y={140} center start={at(scene, 1, 0.1)} size={44} color={GRN}>no carry: ends match</Tag>
      </Vis>
      {/* L2-L4: size zones */}
      <Vis a={e2 + 4} b={e5}>
        <Say x={120} y={150} start={e2 + 4} size={48} color={BLU} weight={900}>4 digits</Say>
        {[33, 44, 55, 66, 77, 88, 99].map((v, k) => (
          <div key={v}>
            <DTile x={120 + k * 175} y={240} d={v} size={110} w={140} color={BLU} start={at(scene, 2, 0.5 + 0.03 * k)} fs={60} />
            <MarkIcon ok={false} size={44} x={120 + k * 175 + 100} y={222} start={at(scene, 2, 0.8 + 0.01 * k)} />
          </div>
        ))}
        <Tag x={1370} y={150} start={at(scene, 2, 0.82)} size={44} color={ERR}>all fail</Tag>
        <Say x={120} y={380} start={at(scene, 3, 0.0)} size={48} color={GRN} weight={900}>3 digits</Say>
        {TILES31.map((v, k) => {
          const row = k < 11 ? 0 : 1;
          const col = k < 11 ? k : k - 11;
          const zero = v === 20 || v === 30;
          const win = WINV.includes(v);
          const lit = win ? ease(f, wr[v], 10) : 0;
          const grey = !win && !zero ? ease(f, at(scene, 4, 0.1), 12) : 0;
          return (
            <DTile key={v} x={120 + col * 150} y={440 + row * 120} d={v} size={100} w={130} color={zero ? C.muted : GRN} start={at(scene, 3, 0.15 + 0.012 * k)} fs={56} grey={grey} lit={win ? wr[v] : undefined} strike={zero ? at(scene, 3, 0.4) : undefined} />
          );
        })}
        <Eq x={440} y={366} start={at(scene, 3, 0.7)} tex={'32 \\times 32 = 1024'} size={52} color={C.muted} />
        <Tag x={960} y={376} start={at(scene, 3, 0.8)} size={40} color={C.muted}>too big</Tag>
        {WINV.map((v, k) => (
          <Eq key={v} x={120 + k * 600} y={740} start={wr[v]} tex={`${v} \\times ${v} = ${v * v}`} size={52} color={OK} />
        ))}
      </Vis>
      {/* L5 */}
      <Vis a={e5 + 4}>
        {WINV.map((v, k) => (
          <Eq key={v} x={160} y={220 + k * 140} start={e5 + 6 + 3 * k} tex={`${v} \\times ${v} = ${v * v}`} size={72} color={OK} />
        ))}
        <Tag x={160} y={660} start={at(scene, 5, 0.75)} size={48} color={VIO}>26 carries, still a palindrome</Tag>
        <Badge x={1400} y={400} start={answerAt} text="3" />
      </Vis>
      <Chime at={chimeAt} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: [string, number, string][] = [
    ['columns are a mirror', 0.2, GRN],
    ['no carry → always a palindrome', 0.45, OK],
    ['carries → check by size', 0.78, BLU],
  ];
  return (
    <Bg>
      <Card x={300} y={190} w={1320} start={at(scene, 0, 0.05)} style={{ padding: '30px 40px', opacity: 1 }}>
        <div style={{ fontSize: 60, fontWeight: 900, textAlign: 'center' }}><i>n</i> × reverse</div>
        {rows.map(([t, a, col]) => (
          <div key={t} style={{ fontSize: 56, fontWeight: 800, color: col, marginTop: 34, textAlign: 'center', opacity: ease(f, at(scene, 0, a), 12) }}>
            {t}
          </div>
        ))}
      </Card>
      <SignOff start={at(scene, 1, 0.1)} text="Happy multiplying!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-size': Sol1Size,
  'sol1-three': Sol1Three,
  'sol1-four': Sol1Four,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[
      <span key="a" style={{ fontSize: 88 }}>Mirror</span>,
      <span key="b" style={{ fontSize: 88 }}>Product?</span>,
    ]}
  >
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      {[
        [20, '1', GRN],
        [135, '2', VIO],
        [400, '2', VIO],
        [515, '1', GRN],
      ].map(([x, d, c]) => (
        <g key={String(x)}>
          <rect x={x as number} y={50} width={110} height={110} rx={24} fill={c as string} />
          <text x={(x as number) + 55} y={128} textAnchor="middle" fontSize={76} fontWeight={900} fill="#fff">{d}</text>
        </g>
      ))}
      <path d="M 268 105 L 372 105" stroke={C.ink} strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M 346 80 L 376 105 L 346 130" stroke={C.ink} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x={340} y={340} textAnchor="middle" fontSize={96} fontWeight={900} fill={C.ink}>12 × 21 = 252</text>
      <g transform="translate(290, 380)">
        <circle cx={50} cy={50} r={50} fill={OK} />
        <path d="M 26 52 L 44 70 L 76 32" stroke="#fff" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <text x={340} y={570} textAnchor="middle" fontSize={96} fontWeight={900} fill={ERR}>13 × 31 = ?</text>
    </svg>
  </ThumbFrame>
);
