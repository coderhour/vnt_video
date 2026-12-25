import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, Badge, BLU, Bubbles, Card, Chime, ChoiceRow, Eq, ERR, GRN, MarkIcon, OK, ORG, PNK, Say, SLUG, Tag, TICK, Tile, Verdict, VIO, Vis } from './parts';
import WORDS from './words.json';

export { SLUG };

const T = String.raw;
const GREY = '#5b6475';
const CH = [11, 12, 13, 14, 15];
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of the nth spoken occurrence of a phrase in line i (words.json); throws if absent. */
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
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
const L = (s: Scene, i: number) => s.lines[i].from;
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- shared ----------
const QText: React.FC<{ m?: [number, number, number] }> = ({ m }) => {
  const mk = (i: number, t: string) => (m ? <Mark on={m[i]}>{t}</Mark> : t);
  return (
    <>
      How many positive divisors of 7200 are {mk(0, 'perfect squares')} or {mk(1, 'perfect cubes')} {mk(2, '(or\u00a0both)')}?
    </>
  );
};
const QCard: React.FC<{ x?: number; y: number; w?: number; size: number; m?: [number, number, number]; start?: number }> = ({ x = 120, y, w = 1680, size, m, start = -10 }) => (
  <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
    <QText m={m} />
  </Card>
);
const Choices: React.FC<{ y: number; x?: number; cw?: number; gap?: number; pulse?: (i: number) => number }> = ({ y, x = 366, cw = 220, gap = 22, pulse }) => (
  <ChoiceRow x={x} y={y} items={CH} size={70} cw={cw} gap={gap} start={() => -10} pulse={pulse} />
);

/** Row of prime tiles, one group after another with a wider gap between groups. */
const Primes: React.FC<{ x: number; y: number; groups: number[][]; start?: number; size?: number; step?: number }> = ({ x, y, groups, start = -10, size = 80, step = 0 }) => {
  let cur = x;
  let n = 0;
  return (
    <>
      {groups.map((g, gi) => {
        const items = g.map((p, k) => <Tile key={`${gi}-${k}`} x={cur + k * (size + 10)} y={y} v={p} size={size} start={start + step * n++} />);
        cur += g.length * (size + 10) + 40;
        return items;
      })}
    </>
  );
};
const N7200 = [[2, 2, 2, 2, 2], [3, 3], [5, 5]];
const Strip: React.FC = () => <Primes x={520} y={145} groups={N7200} size={80} />;

/** Board of allowed counts: one row per prime; chips light up at their frame, the rest dim. */
type Row = { label: string; color: string; max: number; on: Record<number, number> };
const Board: React.FC<{ y: number; rows: Row[]; lit: string; start: number; x?: number; gap?: number }> = ({ y, rows, lit, start, x = 320, gap = 125 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((r, j) => (
        <div key={r.label}>
          <Say x={x} y={y + j * gap + 16} start={start} size={56} color={r.color}>{r.label}</Say>
          {Array.from({ length: r.max + 1 }, (_, k) => {
            const p = r.on[k] === undefined ? 0 : ease(f, r.on[k], 8);
            const others = Object.values(r.on);
            const dim = r.on[k] === undefined && others.length ? ease(f, Math.max(...others), 8) : 0;
            return (
              <div key={k} style={{ position: 'absolute', left: x + 230 + k * 118, top: y + j * gap, width: 100, height: 100, borderRadius: 24, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
                background: p > 0.5 ? lit : C.card, color: p > 0.5 ? '#fff' : C.ink, border: `5px solid ${p > 0.5 ? lit : '#d3d8e4'}`, opacity: ease(f, start, 12) * (1 - 0.65 * dim), transform: `scale(${1 + 0.12 * Math.sin(Math.PI * p)})` }}>
                {k}
              </div>
            );
          })}
        </div>
      ))}
    </>
  );
};

/** Parts of a sum on one baseline, each appearing when spoken. */
const Sum: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; lastColor?: string }> = ({ x, y, parts, size = 92, lastColor }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, alignItems: 'center', whiteSpace: 'nowrap' }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8) }}>
          <Tex tex={t} size={size} color={lastColor && i === parts.length - 1 ? lastColor : C.ink} />
        </span>
      ))}
    </div>
  );
};

/** A number tile with a rim per list: green = square, violet = cube. */
const Num: React.FC<{ x: number; y: number; w: number; h: number; v: string; start: number; sq?: number; cu?: number; amb?: number; dim?: boolean; fs?: number; children?: React.ReactNode }> = ({ x, y, w, h, v, start, sq, cu, amb, dim, fs = 90, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const a = amb === undefined ? 0 : ease(f, amb, 10);
  const s = sq === undefined ? 0 : ease(f, sq, 10);
  const c = cu === undefined ? 0 : ease(f, cu, 10);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, background: a > 0.5 ? '#fff4dc' : C.card, border: `8px solid ${c > 0.5 ? VIO : s > 0.5 ? GRN : '#d3d8e4'}`, boxShadow: [s > 0.5 && c > 0.5 ? `0 0 0 8px ${GRN}` : '', a > 0.5 ? `0 0 0 18px ${AMB}` : ''].filter(Boolean).join(', ') || undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, fontSize: fs, fontWeight: 900, opacity: o * (dim ? 0.45 : 1), transform: `scale(${0.7 + 0.3 * o})` }}>
      {v}
      {children}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Bg>
    <div style={{ position: 'absolute', left: 0, width: 1920, top: 200, textAlign: 'center', fontSize: 300, fontWeight: 900 }}>7200</div>
    <Tag x={660} y={640} center start={wf(scene, 0, 'squares')} color={GRN} size={80}>squares?</Tag>
    <Tag x={1260} y={640} center start={wf(scene, 0, 'cubes')} color={VIO} size={80}>cubes?</Tag>
  </Bg>
);

// ---------- question / asked / pause ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard y={180} size={64} m={[wf(scene, 1, 'perfect squares'), wf(scene, 1, 'perfect cubes'), wf(scene, 1, 'or both')]} />
    <Choices y={580} pulse={(i) => [wf(scene, 2, 'a'), wf(scene, 2, 'b'), wf(scene, 2, 'c'), wf(scene, 2, 'd'), wf(scene, 2, 'e')][i]} />
  </Bg>
);

const Chip: React.FC<{ x: number; y: number; w: number; start: number; end: number; color: string; tex: string; label: string }> = ({ x, y, w, start, end, color, tex, label }) => (
  <Card x={x} y={y} w={w} start={start} end={end} color={color} style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '14px 30px' }}>
    <Tex tex={tex} size={70} />
    <div style={{ fontSize: 56, fontWeight: 800, color }}>{label}</div>
  </Card>
);
const Asked: SceneComponent = ({ scene }) => {
  const e = L(scene, 3);
  return (
    <Bg>
      <QCard y={150} size={50} />
      <Choices y={350} />
      <Tag x={560} y={560} center start={wf(scene, 0, 'factor')} end={L(scene, 1)} color={GREY} size={60}>divisor = factor</Tag>
      <Tag x={1300} y={560} center start={wf(scene, 0, 'divides')} end={L(scene, 1)} color={GREY} size={60}>divides 7200 evenly</Tag>
      <Chip x={120} y={540} w={760} start={wf(scene, 1, 'like')} end={e} color={GRN} tex={'3 \\times 3 = 9'} label="square" />
      <Chip x={960} y={540} w={840} start={wf(scene, 2, 'like')} end={e} color={VIO} tex={'2 \\times 2 \\times 2 = 8'} label="cube" />
      <Bubbles cx={960} cy={660} r={155} start={wf(scene, 3, 'squares')} size={48} />
      <Tag x={1550} y={625} center start={wf(scene, 3, 'each')} color={GREY} size={48}>count each factor once</Tag>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard y={170} w={1180} size={58} start={0} />
    <Choices x={120} y={590} cw={220} gap={18} />
    <Countdown scene={scene} seconds={5} x={1600} y={420} tick={TICK} />
  </Bg>
);

// ---------- sol1 primes ----------
const Move: React.FC<{ p: number; from: [number, number]; to: [number, number]; at: number; go: number }> = ({ p, from, to, at, go }) => {
  const f = useCurrentFrame();
  const g = ease(f, go, 24);
  return <Tile x={from[0] + (to[0] - from[0]) * g} y={from[1] + (to[1] - from[1]) * g} v={p} size={96} start={at} />;
};
const Sol1Primes: SceneComponent = ({ scene }) => {
  const e = L(scene, 3);
  const t72 = [wf(scene, 1, 'three twos') , wf(scene, 1, 'two threes')];
  const t100 = [wf(scene, 2, 'two more twos'), wf(scene, 2, 'two fives')];
  const X = (k: number) => 760 + k * 112;
  const R = (k: number) => 760 + k * 120;
  return (
    <Bg>
      <Vis b={e}>
        <Sum x={560} y={175} parts={[['7200', wf(scene, 0, 'seven')], ['{}= 72 \\times 100', wf(scene, 0, 'seventy two')]]} />
        <Eq x={180} y={382} start={wf(scene, 1, 'eight')} tex={'72 = 8 \\times 9'} size={72} />
        <Eq x={180} y={572} start={wf(scene, 2, 'four')} tex={'100 = 4 \\times 25'} size={72} />
      </Vis>
      {[0, 1, 2].map((k) => <Move key={`a${k}`} p={2} from={[X(k), 370]} to={[R(k), 250]} at={t72[0] + 3 * k} go={wf(scene, 3, 'five twos') - 6} />)}
      {[0, 1].map((k) => <Move key={`b${k}`} p={3} from={[X(k + 3) + 24, 370]} to={[R(k), 420]} at={t72[1] + 3 * k} go={wf(scene, 3, 'two threes') - 6} />)}
      {[0, 1].map((k) => <Move key={`c${k}`} p={2} from={[X(k), 560]} to={[R(k + 3), 250]} at={t100[0] + 3 * k} go={wf(scene, 3, 'five twos') - 6} />)}
      {[0, 1].map((k) => <Move key={`d${k}`} p={5} from={[X(k + 2) + 24, 560]} to={[R(k), 590]} at={t100[1] + 3 * k} go={wf(scene, 3, 'two fives') - 6} />)}
      <Say x={450} y={265} start={wf(scene, 3, 'five twos')} size={64} color={BLU}>five 2s</Say>
      <Say x={450} y={435} start={wf(scene, 3, 'two threes')} size={64} color={ORG}>two 3s</Say>
      <Say x={450} y={605} start={wf(scene, 3, 'two fives')} size={64} color={PNK}>two 5s</Say>
      <Tag x={960} y={715} center start={wf(scene, 3, 'every factor')} color={GREY} size={56}>a factor uses some of these, or none</Tag>
    </Bg>
  );
};

// ---------- sol1 squares ----------
const PairTiles: React.FC<{ start: number; groups: number }> = ({ start, groups }) => (
  <>
    {Array.from({ length: groups }, (_, g) => (
      <div key={g}>
        <Primes x={(groups === 2 ? 660 : 450) + g * 400} y={430} groups={[[2], [3]]} start={start + 5 * g} size={100} />
        {g < groups - 1 && <Say x={(groups === 2 ? 660 : 450) + g * 400 + 320} y={440} start={start + 5 * g} size={64} color={C.muted}>×</Say>}
      </div>
    ))}
  </>
);
const Sol1Squares: SceneComponent = ({ scene }) => {
  const e0 = L(scene, 1);
  const rows: Row[] = [
    { label: 'twos', color: BLU, max: 5, on: { 0: wf(scene, 1, 'zero'), 2: wf(scene, 1, 'two or'), 4: wf(scene, 1, 'four') } },
    { label: 'threes', color: ORG, max: 2, on: { 0: wf(scene, 2, 'zero'), 2: wf(scene, 2, 'two') } },
    { label: 'fives', color: PNK, max: 2, on: { 0: wf(scene, 2, 'zero', 1), 2: wf(scene, 2, 'or two', 1) } },
  ];
  return (
    <Bg>
      <Strip />
      <Vis b={e0}>
        <Say x={960} y={280} center start={wf(scene, 0, 'a number times')} size={60}>square = number × number</Say>
        <PairTiles start={wf(scene, 0, 'itself')} groups={2} />
        <Tag x={960} y={640} center start={wf(scene, 0, 'pairs')} color={GRN} size={64}>primes come in pairs</Tag>
      </Vis>
      <Vis a={e0}>
        <Board y={290} rows={rows} lit={GRN} start={e0} />
        <Tag x={1340} y={306} start={wf(scene, 1, 'options')} color={BLU} size={52}>3 options</Tag>
        <Tag x={1340} y={431} start={wf(scene, 2, 'options')} color={ORG} size={52}>2 options</Tag>
        <Tag x={1340} y={556} start={wf(scene, 2, 'options', 1)} color={PNK} size={52}>2 options</Tag>
        <Sum x={320} y={710} parts={[['3', wf(scene, 3, 'three')], ['{}\\times 2', wf(scene, 3, 'two')], ['{}\\times 2', wf(scene, 3, 'two', 1)], ['{}= 12', wf(scene, 3, 'twelve')]]} lastColor={GRN} />
        <Tag x={1120} y={722} start={wf(scene, 3, 'square')} color={GRN} size={56}>square factors</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- sol1 cubes ----------
const Sol1Cubes: SceneComponent = ({ scene }) => {
  const e0 = L(scene, 1);
  const rows: Row[] = [
    { label: 'twos', color: BLU, max: 5, on: { 0: wf(scene, 1, 'zero'), 3: wf(scene, 1, 'three') } },
    { label: 'threes', color: ORG, max: 2, on: { 0: wf(scene, 1, 'two threes') } },
    { label: 'fives', color: PNK, max: 2, on: { 0: wf(scene, 1, 'two fives') } },
  ];
  return (
    <Bg>
      <Strip />
      <Vis b={e0}>
        <Say x={960} y={280} center start={wf(scene, 0, 'used')} size={60}>cube = a number used 3 times</Say>
        <PairTiles start={wf(scene, 0, 'three')} groups={3} />
        <Tag x={960} y={640} center start={wf(scene, 0, 'groups')} color={VIO} size={64}>primes come in groups of three</Tag>
      </Vis>
      <Vis a={e0}>
        <Board y={270} rows={rows} lit={VIO} start={e0} gap={118} />
        <Tag x={1100} y={452} start={wf(scene, 1, 'too few')} end={L(scene, 2)} color={GREY} size={52}>too few for a group</Tag>
        <Num x={520} y={660} w={240} h={150} v="1" start={wf(scene, 2, 'one')} cu={-10} />
        <Tag x={350} y={705} center start={wf(scene, 2, 'no primes')} color={GREY} size={48}>no primes</Tag>
        <Num x={920} y={660} w={560} h={150} v="8 =" start={wf(scene, 2, 'eight')} cu={-10}>
          <div style={{ width: 290, height: 90, position: 'relative' }}>
            <Primes x={0} y={0} groups={[[2, 2, 2]]} start={wf(scene, 2, 'three twos')} />
          </div>
        </Num>
      </Vis>
    </Bg>
  );
};

// ---------- sol1 both ----------
const Sol1Both: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e = L(scene, 2);
  const ans = wf(scene, 3, 'thirteen');
  const pair = ease(f, wf(scene, 1, 'split'), 12);
  return (
    <Bg>
      <Strip />
      <Num x={300} y={290} w={420} h={260} v="1" start={0} sq={wf(scene, 0, 'square')} cu={wf(scene, 0, 'cube')} amb={wf(scene, 0, 'counted')} fs={130} />
      <Tag x={510} y={590} center start={wf(scene, 0, 'counted')} end={e} color={AMB} size={56}>counted twice</Tag>
      <Num x={940} y={290} w={660} h={260} v="8 =" start={L(scene, 1) - 4} cu={-10} fs={100}>
        <div style={{ width: 290, height: 90, position: 'relative' }}>
          <Primes x={0} y={0} groups={[[2, 2, 2]]} />
          <div style={{ position: 'absolute', left: 0, top: 96, width: 170 * pair, height: 16, border: `6px solid ${GRN}`, borderTop: 'none', opacity: pair }} />
          <Say x={222} y={90} center start={wf(scene, 1, 'split')} size={60} color={ERR}>?</Say>
        </div>
      </Num>
      <Verdict x={1070} y={558} start={wf(scene, 1, "isn't")} text="not a square" size={56} />
      <Vis a={e}>
        <Sum x={260} y={660} size={110} lastColor={OK} parts={[['12', wf(scene, 2, 'twelve')], ['{}+ 2', wf(scene, 2, 'plus')], ['{}- 1', wf(scene, 2, 'minus')], ['{}= 13', ans]]} />
      </Vis>
      <Confetti x={1480} y={700} start={ans} seed={21} />
      <Badge x={1590} y={756} start={wf(scene, 3, 'choice')} text="C: 13" />
      <Chime at={lineEnd(scene, 3)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const ROOTS = [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60];
const ROOT_W = ['one', 'two', 'three', 'four', 'five', 'six', 'ten', 'twelve', 'fifteen', 'twenty', 'thirty', 'sixty'];
const RX = (k: number) => 72 + k * 149;
const Sol2: SceneComponent = ({ scene }) => {
  const e3 = L(scene, 3);
  return (
    <Bg>
      <Vis b={L(scene, 1)}>
        <Say x={960} y={260} center start={wf(scene, 0, 'every square')} size={70}>square factor =</Say>
        <Eq x={960} y={400} center start={wf(scene, 0, 'whole number')} tex={'\\text{root} \\times \\text{root}'} size={130} color={GRN} />
      </Vis>
      <Vis a={L(scene, 1)} b={e3}>
        <Say x={960} y={220} center start={wf(scene, 1, 'squaring')} size={60}>squaring doubles each prime's count</Say>
        <Say x={490} y={400} start={wf(scene, 1, 'root')} size={70}>root:</Say>
        <Primes x={920} y={385} groups={[[2, 2]]} start={wf(scene, 1, 'two twos')} size={100} />
        <Primes x={1180} y={385} groups={[[3]]} start={wf(scene, 1, 'one three')} size={100} />
        <Primes x={1330} y={385} groups={[[5]]} start={wf(scene, 1, 'one five')} size={100} />
        <Say x={670} y={412} start={wf(scene, 1, 'at most')} size={56} color={GREY}>at most</Say>
        <Sum x={520} y={570} parts={[['2 \\times 2 \\times 3 \\times 5', wf(scene, 2, 'two')], ['{}= 60', wf(scene, 2, 'sixty')]]} />
        <Tag x={960} y={730} center start={wf(scene, 2, 'factor')} color={GRN} size={60}>root divides 60</Tag>
      </Vis>
      {/* the twelve roots and their squares */}
      <Vis a={e3}>
        {ROOTS.map((r, k) => (
          <div key={r}>
            <Tile x={RX(k)} y={225} v={`${r}`} size={136} fs={60} start={wf(scene, 3, ROOT_W[k])} />
            <Tile x={RX(k)} y={385} v={r * r} size={136} fs={50} color={GRN} start={wf(scene, 4, 'twelve', 0) + 24 + 8 * k} />
          </div>
        ))}
      </Vis>
      <Tag x={960} y={610} center start={wf(scene, 3, 'twelve', 1)} end={wf(scene, 4, 'squares') - 10} color={GREY} size={64}>12 roots</Tag>
      <Tag x={960} y={610} center start={wf(scene, 4, 'squares')} end={L(scene, 5)} color={GRN} size={64}>12 squares</Tag>
      {/* cubes */}
      <Vis a={L(scene, 5)} b={L(scene, 6)}>
        <Say x={150} y={580} start={wf(scene, 5, 'used')} size={60} color={VIO}>cube: root used 3 times</Say>
        <Say x={150} y={720} start={wf(scene, 5, 'at most')} size={60}>root: at most one</Say>
        <Primes x={700} y={700} groups={[[2]]} start={wf(scene, 5, 'one two')} size={100} />
        <Verdict x={900} y={718} start={wf(scene, 5, 'no threes')} text="no 3s" size={60} />
        <Verdict x={1200} y={718} start={wf(scene, 5, 'no fives')} text="no 5s" size={60} />
      </Vis>
      <Vis a={L(scene, 6)}>
        <Say x={250} y={695} start={wf(scene, 6, 'cubes are')} size={56} color={VIO}>cubes</Say>
        <Tile x={RX(0)} y={660} v={1} size={136} fs={70} color={VIO} start={wf(scene, 6, 'one', 1)} />
        <Tile x={RX(3)} y={660} v={8} size={136} fs={70} color={VIO} start={wf(scene, 6, 'eight')} />
        <Link at={wf(scene, 6, 'already')} />
        <Tag x={RX(3) + 68} y={565} center start={wf(scene, 6, 'new')} color={AMB} size={52}>new!</Tag>
      </Vis>
      <Vis a={L(scene, 7)}>
        <Sum x={800} y={665} size={100} lastColor={OK} parts={[['12', wf(scene, 7, 'twelve')], ['{}+ 1', wf(scene, 7, 'plus')], ['{}= 13', wf(scene, 7, 'thirteen')]]} />
        <MarkIcon ok size={84} x={1510} y={690} start={wf(scene, 7, 'again')} />
        <Tag x={1220} y={560} center start={wf(scene, 7, 'pick')} color={GREY} size={48}>good when the roots make a short list</Tag>
      </Vis>
    </Bg>
  );
};
/** Amber link: the cube 1 is the square 1 already listed. */
const Link: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const o = ease(f, at, 12);
  const x = RX(0);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: o }}>
      <rect x={x - 8} y={377} width={152} height={152} rx={34} fill="none" stroke={AMB} strokeWidth={9} />
      <rect x={x - 8} y={652} width={152} height={152} rx={34} fill="none" stroke={AMB} strokeWidth={9} />
      <path d={`M ${x + 68} 532 V ${532 + 116 * o}`} stroke={AMB} strokeWidth={11} strokeLinecap="round" />
    </svg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ a: number; b?: number; color?: string; children: React.ReactNode }> = ({ a, b, color = ERR, children }) => (
  <Vis a={a} b={b}>
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, height: 690, boxSizing: 'border-box', borderRadius: 32, border: `6px solid ${color}`, background: 'rgba(255,255,255,0.7)' }} />
    {children}
  </Vis>
);
/** The tempting wrong choice; struck through at `strike`. */
const Pick: React.FC<{ letter: string; value: number; start: number; strike: number }> = ({ letter, value, start, strike }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 160, top: 200, background: C.card, borderRadius: 24, border: `6px solid ${ERR}`, padding: '8px 40px', fontSize: 92, fontWeight: 900, ...fadeUp(f, start, 10) }}>
      <span style={{ color: C.muted, fontSize: 64, marginRight: 18 }}>{letter}</span>
      {value}
      <div style={{ position: 'absolute', left: 20, top: '50%', height: 10, borderRadius: 5, background: ERR, width: `calc((100% - 40px) * ${ease(f, strike, 12)})` }} />
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => (
  <Bg>
    <TrapCard a={0} b={L(scene, 1)}>
      <Pick letter="A" value={11} start={wf(scene, 0, 'choice')} strike={wf(scene, 0, 'never')} />
      <Sum x={620} y={360} size={120} parts={[['12', wf(scene, 0, 'took')], ['{}- 1', wf(scene, 0, 'overlap')], ['{}= 11', wf(scene, 0, 'overlap') + 8]]} />
      <Num x={640} y={600} w={170} h={160} v="1" start={wf(scene, 0, 'two cubes')} cu={-10} dim />
      <Num x={850} y={600} w={170} h={160} v="8" start={wf(scene, 0, 'two cubes')} cu={-10} dim />
      <Verdict x={1090} y={650} start={wf(scene, 0, 'never')} text="cubes never added" size={60} />
    </TrapCard>
    <TrapCard a={L(scene, 1)} b={L(scene, 2)}>
      <Pick letter="B" value={12} start={L(scene, 1)} strike={wf(scene, 1, 'misses')} />
      <Num x={300} y={420} w={760} h={300} v="12 squares" start={wf(scene, 1, 'counted')} sq={-10} fs={100} />
      <Num x={1300} y={450} w={240} h={240} v="8" start={wf(scene, 1, 'square factors')} cu={-10} dim fs={130} />
      <Verdict x={1260} y={730} start={wf(scene, 1, 'misses')} text="missed" size={60} />
    </TrapCard>
    <TrapCard a={L(scene, 2)} b={L(scene, 4)}>
      <Pick letter="D" value={14} start={L(scene, 2)} strike={wf(scene, 3, 'twice')} />
      <Sum x={620} y={180} size={100} parts={[['12', wf(scene, 2, 'twelve')], ['{}+ 2', wf(scene, 2, 'plus')], ['{}= 14', wf(scene, 2, 'two') + 8]]} />
      <Bubbles cx={960} cy={528} r={190} start={wf(scene, 2, 'nothing')} size={60} />
      <Say x={960} y={467} center start={wf(scene, 3, 'one')} size={90} color={AMB}>1</Say>
      <Tag x={960} y={734} center start={wf(scene, 3, 'twice')} color={AMB} size={48}>counted twice</Tag>
    </TrapCard>
    <TrapCard a={L(scene, 4)} b={wf(scene, 5, 'when')}>
      <Pick letter="E" value={15} start={L(scene, 4)} strike={wf(scene, 4, 'instead')} />
      <Sum x={650} y={400} size={130} parts={[['14', wf(scene, 4, 'fourteen')], ['{}+ 1', wf(scene, 4, 'plus')], ['{}= 15', wf(scene, 4, 'one') + 6]]} />
      <Verdict x={660} y={640} start={wf(scene, 4, 'added')} text="added the overlap" size={64} />
    </TrapCard>
    <TrapCard a={wf(scene, 5, 'when')} color={OK}>
      <Bubbles cx={960} cy={440} r={200} start={wf(scene, 5, 'two lists')} size={60} />
      <Say x={960} y={710} center start={wf(scene, 5, 'add them')} size={60}>add both lists, then take away the overlap once</Say>
    </TrapCard>
  </Bg>
);

// ---------- variant ----------
const VQ: React.FC<{ y: number; w: number; size: number; m?: [number, number, number] }> = ({ y, w, size, m }) => {
  const mk = (i: number, t: string) => (m ? <Mark on={m[i]}>{t}</Mark> : t);
  return (
    <Card x={120} y={y} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '30px 44px' }}>
      How many factors of 1600 are {mk(0, 'squares')}, {mk(1, 'cubes')}, or {mk(2, 'both')}?
    </Card>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VQ y={250} w={1680} size={80} m={[wf(scene, 0, 'squares'), wf(scene, 0, 'cubes'), wf(scene, 0, 'both')]} />
    <Tag x={960} y={620} center start={wf(scene, 0, 'thousand')} color={GREY} size={90}>1600</Tag>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VQ y={270} w={1180} size={76} />
    <Countdown scene={scene} seconds={5} x={1600} y={420} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const e1 = L(scene, 1);
  const e3 = L(scene, 3);
  const w = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const sqRows: Row[] = [
    { label: 'twos', color: BLU, max: 6, on: { 0: w(1, 'zero'), 2: w(1, 'two four'), 4: w(1, 'four'), 6: w(1, 'or six') } },
    { label: 'fives', color: PNK, max: 2, on: { 0: w(1, 'zero', 1), 2: w(1, 'or two') } },
  ];
  const cuRows: Row[] = [
    { label: 'twos', color: BLU, max: 6, on: { 0: w(3, 'zero'), 3: w(3, 'three'), 6: w(3, 'or six') } },
    { label: 'fives', color: PNK, max: 2, on: { 0: w(3, 'no fives') } },
  ];
  const amb = wf(scene, 4, 'just like one');
  const ans = wf(scene, 6, 'nine');
  return (
    <Bg>
      <Primes x={580} y={145} groups={[[2, 2, 2, 2]]} start={wf(scene, 0, 'four twos')} />
      <Primes x={980} y={145} groups={[[2, 2], [5, 5]]} start={wf(scene, 0, 'two twos')} />
      <Vis b={e1}>
        <Sum x={480} y={400} size={120} parts={[['1600', wf(scene, 0, 'sixteen')], ['{}= 16 \\times 100', wf(scene, 0, 'one hundred')]]} />
      </Vis>
      <Vis a={e1} b={e3}>
        <Board y={290} rows={sqRows} lit={GRN} start={e1} />
        <Sum x={560} y={600} parts={[['4', wf(scene, 2, 'four')], ['{}\\times 2', wf(scene, 2, 'two')], ['{}= 8', wf(scene, 2, 'eight')]]} lastColor={GRN} />
        <Tag x={1100} y={612} start={wf(scene, 2, 'squares')} color={GRN} size={60}>squares</Tag>
      </Vis>
      <Vis a={e3}>
        <Board y={260} rows={cuRows} lit={VIO} start={e3} gap={118} />
        <Tag x={1420} y={276} start={e3} color={GRN} size={52}>8 squares</Tag>
        <Num x={330} y={530} w={210} h={140} v="1" start={wf(scene, 3, 'one')} cu={-10} sq={amb} amb={amb} />
        <Num x={600} y={530} w={210} h={140} v="8" start={wf(scene, 3, 'eight')} cu={-10} />
        <Num x={870} y={530} w={210} h={140} v="64" start={wf(scene, 3, 'sixty four')} cu={-10} sq={wf(scene, 4, 'square')} amb={wf(scene, 4, 'square')} />
        <Tag x={1150} y={570} start={wf(scene, 3, 'three cubes')} color={VIO} size={52}>3 cubes</Tag>
        <Eq x={1430} y={565} start={wf(scene, 4, 'eight times')} tex={'64 = 8 \\times 8'} size={72} />
        <Sum x={520} y={720} size={100} lastColor={OK} parts={[['8', wf(scene, 5, 'eight')], ['{}+ 3', wf(scene, 5, 'plus')], ['{}- 2', wf(scene, 5, 'minus')], ['{}= 9', ans]]} />
        <MarkIcon ok size={84} x={1350} y={745} start={ans + 6} />
      </Vis>
      <Confetti x={1500} y={700} start={ans} seed={37} />
      <Chime at={lineEnd(scene, 6)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Say x={960} y={165} center start={wf(scene, 0, 'break')} size={56}>break into primes, count each prime in a factor</Say>
    <Primes x={520} y={270} groups={N7200} start={wf(scene, 0, 'primes')} size={80} step={3} />
    <Card x={300} y={420} w={1320} start={wf(scene, 1, 'squares')} color={GRN} style={{ fontSize: 56, fontWeight: 800, padding: '14px 34px' }}>squares: even counts</Card>
    <Card x={300} y={560} w={1320} start={wf(scene, 1, 'cubes')} color={VIO} style={{ fontSize: 56, fontWeight: 800, padding: '14px 34px' }}>cubes: multiples of 3</Card>
    <Card x={300} y={700} w={1320} start={wf(scene, 1, 'subtract')} color={AMB} style={{ fontSize: 56, fontWeight: 800, padding: '14px 34px' }}>add, then subtract the overlap</Card>
    <SignOff start={wf(scene, 2, 'next')} text="Peek at the primes!" />
  </Bg>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-primes': Sol1Primes,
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

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: 7200 with a square and a cube peeking out ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Spot</span>, <span key="b"><span style={{ color: GRN }}>Them</span> <span style={{ color: VIO }}>All</span></span>]}>
    <svg viewBox="0 0 640 560" style={{ width: '100%', height: '100%' }}>
      <rect x={50} y={60} width={260} height={260} rx={30} fill={GRN} transform="rotate(-12 180 190)" />
      <g strokeLinejoin="round" stroke="#fff" strokeWidth={8}>
        <path d="M 360 130 L 470 66 L 590 130 L 480 196 Z" fill="#a995ff" />
        <path d="M 360 130 L 480 196 L 480 340 L 360 270 Z" fill="#5b3fe0" />
        <path d="M 480 196 L 590 130 L 590 270 L 480 340 Z" fill={VIO} />
      </g>
      <rect x={30} y={230} width={580} height={260} rx={48} fill="#fff" stroke={C.ink} strokeWidth={10} />
      <text x={320} y={428} textAnchor="middle" fontSize={200} fontWeight={900} fill={C.ink}>7200</text>
    </svg>
  </ThumbFrame>
);
