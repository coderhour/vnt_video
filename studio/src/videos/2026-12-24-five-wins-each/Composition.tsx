import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Badge, Card, Chime, Disc, Edge, ERR, GREYC, GRN, Jar, type Kind, MarkIcon, OK, type P, Say, SLUG, Stage, Tag, TICK, VIO, Vis, pairs, polyPts } from './parts';
import WORDS from './words.json';

export { SLUG };

const T = String.raw;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const VALS = ['2', '3', '4', '5', '6'];
const AMB = '#d98e04';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when not found. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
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
const L = (s: Scene, i: number) => s.lines[i].from;

// A row of Tex that sits at (x, y).
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 64, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// A small round or pill chip drawn inside an svg.
const Chip: React.FC<{ p: P; text: string; start: number; color?: string; w?: number; fill?: string; ink?: string; size?: number }> = ({ p, text, start, color = VIO, w = 76, fill = '#fff', ink, size = 48 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0.002) return null;
  return (
    <g opacity={o}>
      <rect x={p[0] - w / 2} y={p[1] - 36} width={w} height={72} rx={36} fill={fill} stroke={color} strokeWidth={5} />
      <text x={p[0]} y={p[1]} fill={ink ?? color} fontSize={size} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">{text}</text>
    </g>
  );
};
// A chip for a number that is ruled out: red, struck through.
const Out: React.FC<{ p: P; text: string; start: number }> = ({ p, text, start }) => {
  const f = useCurrentFrame();
  const s = ease(f, start + 8, 8);
  return (
    <>
      <Chip p={p} text={text} start={start} color={ERR} w={130} />
      {s > 0 && <line x1={p[0] - 52} y1={p[1] + 26} x2={p[0] - 52 + 104 * s} y2={p[1] + 26 - 52 * s} stroke={ERR} strokeWidth={6} strokeLinecap="round" />}
    </>
  );
};

// ---------- geometry ----------
const H7 = polyPts(480, 490, 290, 7);
const H9 = polyPts(480, 490, 290, 9);
// build: A B C strong (a triangle), D E F G a column
const BP: P[] = [[250, 250], [470, 470], [250, 690], [900, 235], [900, 390], [900, 545], [900, 700]];
const TEAM = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
const CYCLE: [number, number][] = [[0, 1], [1, 2], [2, 0]]; // winner, loser

const Heptagon: React.FC<{ c: P; R: number; r: number; s?: number }> = ({ c, R, r, s = -1000 }) => {
  const H = polyPts(c[0], c[1], R, 7);
  return (
    <>
      {pairs(7).map(([a, b], k) => (
        <Edge key={k} a={H[a]} b={H[b]} r={r} w={3.5} s={s + k} />
      ))}
      {H.map((p, i) => (
        <Disc key={i} p={p} r={r} />
      ))}
    </>
  );
};

// ---------- answer-choice row (A-E) ----------
const ChRow: React.FC<{ x: number; y: number; size?: number; pulse?: (i: number) => number }> = ({ x, y, size = 56, pulse }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {VALS.map((v, i) => {
        const rd = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 20, 10)) : 0;
        return (
          <div key={v} style={{ background: C.card, color: C.ink, border: `5px solid ${rd > 0.2 ? GRN : 'transparent'}`, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: `scale(${1 + 0.1 * rd})` }}>
            <span style={{ opacity: 0.6, fontSize: 48, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Q = (sz: number) => (
  <>
    Seven teams play a tournament. Each team plays every other team once, and every game has a winner. What is the greatest number of teams that could each win at least <Tex tex="5" size={sz} /> games?
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const H = polyPts(960, 430, 220, 7);
  const O = polyPts(960, 430, 330, 7);
  return (
    <Bg>
      <Stage>
        {pairs(7).map(([a, b], k) => (
          <Edge key={k} a={H[a]} b={H[b]} w={3.5} s={k} />
        ))}
        {H.map((p, i) => (
          <Disc key={i} p={p} />
        ))}
        {O.map((p, i) => (
          <Chip key={i} p={[p[0] + (p[0] - 960) * 0.3, p[1]]} text="5 wins?" w={220} start={wf(scene, 0, 'five wins') + i * 3} />
        ))}
      </Stage>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1680} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
      Seven teams play a tournament. <Mark on={wf(scene, 0, 'each team')}>Each team plays every other team once</Mark>, and <Mark on={wf(scene, 1, 'every game')}>every game has a winner</Mark>. What is the{' '}
      <Mark on={wf(scene, 2, 'greatest number')}>greatest number of teams</Mark> that could each win <Mark on={wf(scene, 2, 'at least')}>at least <Tex tex="5" size={50} /> games</Mark>?
    </Card>
    <Stage>
      <Heptagon c={[480, 580]} R={140} r={30} />
    </Stage>
    <Tag x={800} y={500} start={wf(scene, 1, 'no ties')} color={VIO}>no ties</Tag>
    <ChRow x={800} y={660} pulse={(i) => L(scene, 3) + 6 + i * 9} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1680} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '18px 34px' }}>{Q(48)}</Card>
    <Stage>
      <Heptagon c={[330, 610]} R={150} r={32} />
    </Stage>
    <Card x={620} y={420} w={1200} start={wf(scene, 1, 'as many')} color={GRN} style={{ fontSize: 50, fontWeight: 800, padding: '12px 28px' }}>
      as many teams as possible with <Tex tex="5" size={50} /> or more wins
    </Card>
    <Card x={620} y={565} w={1200} start={wf(scene, 2, 'all in')} color={VIO} style={{ fontSize: 50, fontWeight: 800, padding: '12px 28px' }}>
      all in <span style={{ color: VIO }}>one</span> tournament
    </Card>
    <ChRow x={670} y={735} />
  </Bg>
);

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={130} w={1200} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>{Q(48)}</Card>
    <Stage>
      <Heptagon c={[240, 640]} R={120} r={28} />
    </Stage>
    <ChRow x={420} y={600} size={50} />
    <Countdown scene={scene} seconds={5} x={1590} y={560} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={130} w={1200} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
      Nine teams play, and each team plays every other team once. Every game has a winner. What is the largest number of teams that can win at least <Tex tex="6" size={48} /> games each?
    </Card>
    <Stage>
      {pairs(9).map(([a, b], k) => (
        <Edge key={k} a={polyPts(500, 660, 170, 9)[a]} b={polyPts(500, 660, 170, 9)[b]} r={26} w={3} />
      ))}
      {polyPts(500, 660, 170, 9).map((p, i) => (
        <Disc key={i} p={p} r={26} />
      ))}
    </Stage>
    <Countdown scene={scene} seconds={5} x={1590} y={560} tick={TICK} />
  </Bg>
);

// ---------- games (Solution 1) ----------
const Games: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const all = pairs(7);
  const tokenStart = (k: number) => wf(scene, 3, 'every game') + Math.round(k * 2.6);
  const tokenN = all.reduce((n, _, k) => n + (f >= tokenStart(k) + 28 ? 1 : 0), 0);
  const JX = 1700;
  const JY = 560;
  const twice = wf(scene, 2, 'counts');
  const half = wf(scene, 2, 'half');
  return (
    <Bg>
      <Stage>
        {all.map(([a, b], k) => (
          <g key={k}>
            {a === 0 && <Edge a={H7[a]} b={H7[b]} w={9} color={VIO} o={0.9} s={wf(scene, 1, 'six other') + b * 3} end={L(scene, 2)} />}
            <Edge a={H7[a]} b={H7[b]} w={4} />
          </g>
        ))}
        <Edge a={H7[0]} b={H7[1]} w={9} color={AMB} s={twice} end={half} />
        {H7.map((p, i) => (
          <Disc key={i} p={p} ring={i === 0 && f < twice ? [L(scene, 1), L(scene, 2), GRN] : i < 2 ? [twice, half, AMB] : undefined} />
        ))}
        {all.map(([a, b], k) => {
          const s0 = tokenStart(k);
          const p = ease(f, s0, 26);
          if (p <= 0 || f >= s0 + 28) return null;
          const mx = (H7[a][0] + H7[b][0]) / 2;
          const my = (H7[a][1] + H7[b][1]) / 2;
          return <circle key={k} cx={mx + (JX - 30 + ((k * 37) % 60) - mx) * p} cy={my + (JY + 170 - my) * p - Math.sin(p * Math.PI) * 120} r={17} fill="#f2b705" />;
        })}
        <Jar x={JX - 100} y={JY - 40} w={200} h={250} level={() => tokenN / 21} start={L(scene, 3)} />
      </Stage>
      <Tag x={1000} y={160} start={wf(scene, 0, 'counting')} color={VIO}>count the games</Tag>
      <Say x={1000} y={260} start={wf(scene, 1, 'six other')} end={L(scene, 2)} color={GRN}>6 games each</Say>
      <Eq x={1000} y={340} start={wf(scene, 1, 'forty two')} end={L(scene, 3)} tex={T`7 \times 6 = 42`} />
      <Say x={1000} y={450} start={twice} end={half} color={AMB}>counted twice!</Say>
      <Eq x={1000} y={450} start={wf(scene, 2, 'twenty one')} end={L(scene, 3)} tex={T`\dfrac{42}{2} = 21`} />
      <Say x={1350} y={490} start={wf(scene, 2, 'twenty one')} end={L(scene, 3)}>games</Say>
      <Eq x={960} y={320} start={wf(scene, 3, 'one win')} tex={T`1 \text{ game} = 1 \text{ win}`} size={60} />
      <Eq x={960} y={430} start={wf(scene, 3, 'twenty one')} tex={T`21 \text{ wins}`} color={AMB} />
    </Bg>
  );
};

// ---------- bound ----------
const Bound: SceneComponent = ({ scene }) => {
  const L2 = L(scene, 2);
  const s5 = wf(scene, 0, 'five teams');
  const kinds = (i: number): [number, Kind][] => {
    const a: [number, Kind][] = [[-1000, 'blank']];
    if (i < 5) a.push([s5 + i * 3, 'green']);
    if (i === 4) a.push([L2, 'blank']);
    return a;
  };
  const labels = (i: number): [number, string][] => [[-1000, ''], ...(i < 5 ? ([[wf(scene, 0, 'five games') + i * 3, '5']] as [number, string][]) : []), ...(i === 4 ? ([[L2, '']] as [number, string][]) : [])];
  return (
    <Bg>
      <Stage>
        {pairs(7).map(([a, b], k) => (
          <Edge key={k} a={H7[a]} b={H7[b]} w={3.5} o={0.6} />
        ))}
        {H7.map((p, i) => (
          <Disc key={i} p={p} kinds={kinds(i)} labels={labels(i)} />
        ))}
        <g opacity={1}>
          <Vis2 b={L2}>
            <Out p={[1150, 660]} text="6?" start={wf(scene, 1, 'six')} />
            <Out p={[1340, 660]} text="7?" start={wf(scene, 1, 'seven')} />
          </Vis2>
        </g>
      </Stage>
      <Vis b={L2 - 2}>
        <Eq x={1000} y={200} start={wf(scene, 0, 'twenty five')} tex={T`5 \times 5 = 25 \text{ wins}`} />
        <Eq x={1000} y={360} start={wf(scene, 1, 'twenty one')} tex={T`25 > 21`} color={ERR} />
        <Tag x={1000} y={490} start={wf(scene, 1, 'impossible')} color={ERR}>5 teams: impossible</Tag>
        <MarkIcon ok={false} size={70} x={1620} y={492} start={wf(scene, 1, 'impossible')} />
      </Vis>
      <Vis a={L2}>
        <Eq x={1000} y={240} start={wf(scene, 2, 'twenty wins')} tex={T`4 \times 5 = 20 \text{ wins}`} />
        <Eq x={1000} y={390} start={wf(scene, 2, 'less than')} tex={T`20 < 21`} />
        <Tag x={1000} y={540} start={wf(scene, 2, 'but can')} color={VIO}>4 teams: ?</Tag>
      </Vis>
    </Bg>
  );
};
// svg version of Vis
const Vis2: React.FC<{ b: number; children: React.ReactNode }> = ({ b, children }) => {
  const f = useCurrentFrame();
  return <g opacity={1 - ease(f, b, 8)}>{children}</g>;
};

// ---------- top: the four teams' games ----------
const Top: SceneComponent = ({ scene }) => {
  const inside = pairs(7).filter(([a, b]) => b < 4);
  const across = pairs(7).filter(([a, b]) => a < 4 && b >= 4);
  const s0 = wf(scene, 0, 'among themselves');
  const s1 = wf(scene, 1, 'three other');
  return (
    <Bg>
      <Stage>
        {pairs(7).map(([a, b], k) => (
          <Edge key={k} a={H7[a]} b={H7[b]} w={3.5} o={0.5} />
        ))}
        {inside.map(([a, b], k) => (
          <Edge key={`i${k}`} a={H7[a]} b={H7[b]} w={9} color={GRN} s={s0 + k * 4} />
        ))}
        {across.map(([a, b], k) => (
          <Edge key={`x${k}`} a={H7[a]} b={H7[b]} w={7} color={AMB} o={0.8} s={s1 + k * 3} />
        ))}
        {H7.map((p, i) => (
          <Disc key={i} p={p} kinds={[[-1000, i < 4 ? 'green' : 'grey']]} />
        ))}
      </Stage>
      <Eq x={1000} y={160} start={wf(scene, 0, 'is six')} tex={T`\dfrac{4 \times 3}{2} = 6`} color={GRN} />
      <Say x={1470} y={204} start={wf(scene, 0, 'is six')}>inside</Say>
      <Eq x={1000} y={340} start={wf(scene, 1, 'twelve')} tex={T`4 \times 3 = 12`} color={AMB} />
      <Say x={1470} y={350} start={wf(scene, 1, 'twelve')}>outside</Say>
      <Eq x={1000} y={460} start={wf(scene, 2, 'eighteen')} tex={T`6 + 12 = 18`} />
      <Say x={1440} y={470} start={wf(scene, 2, 'eighteen')}>games</Say>
      <Eq x={1000} y={580} start={wf(scene, 3, 'twenty')} tex={T`18 < 20`} color={ERR} />
      <MarkIcon ok={false} size={70} x={1340} y={590} start={wf(scene, 3, 'impossible')} />
      <Tag x={1000} y={700} start={wf(scene, 3, 'impossible')} color={ERR}>4 teams: impossible</Tag>
    </Bg>
  );
};

// ---------- build ----------
const Build: SceneComponent = ({ scene }) => {
  const named = wf(scene, 0, 'a b and c');
  const rest = wf(scene, 1, 'd e f');
  const all4 = wf(scene, 1, 'four wins');
  const circ = [wf(scene, 2, 'a beats b'), wf(scene, 2, 'b beats c'), wf(scene, 2, 'c beats a')];
  const five = wf(scene, 3, 'five wins');
  const ans = wf(scene, 4, 'three teams');
  return (
    <Bg>
      <Stage>
        {pairs(4).map(([a, b], k) => (
          <Edge key={`g${k}`} a={BP[a + 3]} b={BP[b + 3]} w={3.5} r={48} s={rest + 20 + k * 3} />
        ))}
        {range(3).flatMap((i) => range(4).map((j) => (
          <Edge key={`w${i}${j}`} a={BP[i]} b={BP[j + 3]} r={48} w={4} color={VIO} arrow o={0.75} s={rest + 14 + (i * 4 + j) * 4} />
        )))}
        {CYCLE.map(([a, b], k) => (
          <Edge key={`c${k}`} a={BP[a]} b={BP[b]} r={48} w={10} color={GRN} arrow s={circ[k]} />
        ))}
        {BP.map((p, i) => (
          <Disc key={i} p={p} r={48} size={56} kinds={[[-1000, 'blank'], [i < 3 ? named + i * 6 : rest + (i - 3) * 6, i < 3 ? 'green' : 'grey']]} labels={[[-1000, ''], [i < 3 ? named + i * 6 : rest + (i - 3) * 6, TEAM[i]]]} />
        ))}
      </Stage>
      {range(3).map((i) => (
        <Card key={i} x={1060 + i * 260} y={170} w={230} start={all4 + i * 4} color={GRN} style={{ fontSize: 60, fontWeight: 900, textAlign: 'center', padding: '8px 0' }}>
          <span style={{ color: GRN }}>{TEAM[i]}</span>: <Tally before="4" after="5" at={five} />
        </Card>
      ))}
      {range(3).map((i) => (
        <MarkIcon key={i} ok size={56} x={1147 + i * 260} y={285} start={five + 8 + i * 4} />
      ))}
      <Say x={1060} y={380} start={all4} color={VIO}>4 wins over D, E, F, G</Say>
      <Say x={1060} y={470} start={circ[0]} color={GRN}>+ 1 win in the circle</Say>
      <Eq x={1060} y={560} start={five} tex={T`4 + 1 = 5`} size={70} />
      <Confetti x={1620} y={640} start={ans} seed={7} />
      <Badge x={1660} y={650} value="3" start={ans} />
      <Tag x={1060} y={710} start={wf(scene, 4, 'choice b')} color={OK}>Choice B</Tag>
      <Chime at={ans + 6} />
    </Bg>
  );
};
const Tally: React.FC<{ before: string; after: string; at: number }> = ({ before, after, at: a }) => <>{useCurrentFrame() >= a ? after : before}</>;

// ---------- losses (Solution 2) ----------
const SQ: P[] = [[320, 300], [680, 300], [680, 660], [320, 660]];
const SLOT: P[] = [[200, 215], [800, 215], [800, 745], [200, 745]];
const INSIDE = pairs(4);
const Losses: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => L(scene, i));
  const hub: P = [480, 480];
  const spokes = polyPts(480, 480, 290, 6);
  const drop = wf(scene, 2, 'six games');
  const spill = wf(scene, 2, 'six is');
  const tri = polyPts(480, 500, 260, 3);
  const big = polyPts(480, 480, 230, 6);
  return (
    <Bg>
      {/* one team's six games */}
      <Vis b={L1 - 2}>
        <Stage>
          {spokes.map((p, i) => (
            <Edge key={i} a={hub} b={p} w={6} r={50} />
          ))}
          <Disc p={hub} kinds={[[-1000, 'green']]} />
          {spokes.map((p, i) => (
            <Disc key={i} p={p} kinds={[[-1000, 'grey']]} />
          ))}
          {spokes.map((p, i) => (
            <Chip key={i} p={[(hub[0] + p[0]) / 2, (hub[1] + p[1]) / 2]} text={i < 5 ? 'W' : 'L'} color={i < 5 ? OK : ERR} start={i < 5 ? wf(scene, 0, 'five wins') + i * 3 : wf(scene, 0, 'once')} />
          ))}
        </Stage>
        <Say x={1000} y={240} start={wf(scene, 0, 'six games')}>6 games</Say>
        <Say x={1000} y={340} start={wf(scene, 0, 'five wins')} color={OK}>at least 5 wins</Say>
        <Eq x={1000} y={450} start={wf(scene, 0, 'once')} tex={T`6 - 5 = 1`} />
        <Say x={1000} y={580} start={wf(scene, 0, 'once')} color={ERR}>at most 1 loss</Say>
      </Vis>
      {/* four teams: four loss slots, six inside games */}
      <Vis a={L1} b={L3 - 2}>
        <Stage>
          {INSIDE.map(([a, b], k) => (
            <Edge key={k} a={SQ[a]} b={SQ[b]} w={6} r={50} s={L2 + k * 2} />
          ))}
          {SQ.map((p, i) => (
            <Disc key={i} p={p} kinds={[[-1000, 'green']]} />
          ))}
          {SLOT.map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={34} fill="#fff" stroke={ERR} strokeWidth={5} strokeDasharray="10 9" opacity={ease(f, wf(scene, 1, 'four losses') + i * 3, 10)} />
          ))}
          {INSIDE.map(([a, b], k) => {
            const s = drop + k * 5;
            const t = k === 1 || k === 4 ? 0.3 : 0.5; // keep the two diagonals' chips apart
            const from: P = [SQ[a][0] + (SQ[b][0] - SQ[a][0]) * t, SQ[a][1] + (SQ[b][1] - SQ[a][1]) * t];
            const to: P = k < 4 ? SLOT[k] : [920, k === 4 ? 430 : 540];
            const m = ease(f, k < 4 ? s + 14 : spill, 16);
            return <Chip key={k} p={[from[0] + (to[0] - from[0]) * m, from[1] + (to[1] - from[1]) * m]} text="L" color={ERR} w={72} start={s} />;
          })}
        </Stage>
        <Eq x={1100} y={260} start={wf(scene, 1, 'four losses')} tex={T`4 \times 1 = 4`} />
        <Say x={1500} y={272} start={wf(scene, 1, 'four losses')}>losses at most</Say>
        <Eq x={1100} y={420} start={drop} tex={T`6 \text{ games}: 6 \text{ losses}`} />
        <Eq x={1100} y={570} start={spill} tex={T`6 > 4`} color={ERR} />
        <Tag x={1100} y={700} start={wf(scene, 2, 'too many')} color={ERR}>too many!</Tag>
      </Vis>
      {/* any bigger group */}
      <Vis a={L3} b={L4 - 2}>
        <Stage>
          <circle cx={480} cy={480} r={330} fill="none" stroke={GREYC} strokeWidth={8} />
          {big.map((p, i) => (
            <Disc key={i} p={p} kinds={[[-1000, 'green']]} ring={i < 4 ? [wf(scene, 3, 'four of those'), 1e9, ERR] : undefined} />
          ))}
        </Stage>
        <Say x={1000} y={300} start={L3 + 6}>any bigger group</Say>
        <Say x={1000} y={420} start={wf(scene, 3, 'four of those')} color={ERR}>has 4 of them inside</Say>
        <Tag x={1000} y={560} start={wf(scene, 3, 'impossible')} color={ERR}>impossible too</Tag>
      </Vis>
      {/* three teams fit */}
      <Vis a={L4} b={L5 - 2}>
        <Stage>
          {CYCLE.map(([a, b], k) => (
            <Edge key={k} a={tri[a]} b={tri[b]} w={8} r={56} color={VIO} arrow s={L4 + 6 + k * 6} />
          ))}
          {tri.map((p, i) => (
            <Disc key={i} p={p} r={56} kinds={[[-1000, 'green']]} labels={[[-1000, TEAM[i]]]} />
          ))}
          {tri.map((p, i) => (
            <Chip key={i} p={[p[0] + (i === 0 ? 120 : i === 1 ? 70 : -70), p[1] + (i === 0 ? 0 : 100)]} text="L" color={ERR} start={wf(scene, 4, 'one each') + i * 5} />
          ))}
        </Stage>
        <Eq x={1000} y={260} start={wf(scene, 4, 'three games')} tex={T`\dfrac{3 \times 2}{2} = 3`} />
        <Say x={1440} y={302} start={wf(scene, 4, 'three games')}>games</Say>
        <Say x={1000} y={450} start={wf(scene, 4, 'three losses')} color={ERR}>3 losses, 1 each</Say>
        <Tag x={1000} y={580} start={wf(scene, 4, 'one each')} color={OK}>our circle: it fits!</Tag>
      </Vis>
      <Vis a={L5}>
        <Card x={260} y={320} w={1400} start={L5 + 6} color={VIO} style={{ fontSize: 64, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '36px 40px' }}>
          Nearly all wins needed?
          <div style={{ color: VIO, marginTop: 10 }}>Count losses.</div>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const TCard: React.FC<{ start: number; end?: number; letter: string; val: string; note: string }> = ({ start, end, letter, val, note }) => (
  <Card x={1000} y={160} w={820} start={start} end={end} color={ERR} style={{ padding: '14px 28px' }}>
    <div style={{ fontSize: 76, fontWeight: 900, color: ERR }}>
      <span style={{ opacity: 0.6, fontSize: 52, marginRight: 14 }}>{letter}</span>
      {val}
    </div>
    <div style={{ fontSize: 48, fontWeight: 700, color: C.ink, lineHeight: 1.25 }}>{note}</div>
  </Card>
);
// Ranked ladder: team i beats every team below it; arcs bulge right with the distance.
const LY = (i: number) => 185 + i * 100;
const LX = 300;
const Arc: React.FC<{ i: number; j: number; up: boolean; color: string; w: number; s: number }> = ({ i, j, up, color, w, s }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 10);
  const d = j - i;
  const cx = LX + 40 + (d === 1 ? 0 : 105 * d);
  const [y0, y1] = up ? [LY(j), LY(i)] : [LY(i), LY(j)];
  // end on the rim of the loser's disc, coming from the control point
  const cy = (y0 + y1) / 2;
  const unit = (px: number, py: number) => { const n = Math.hypot(px, py); return [px / n, py / n]; };
  const [ux, uy] = d === 1 ? unit(0, y1 - y0) : unit(LX - cx, y1 - cy);
  const [vx, vy] = d === 1 ? [ux, uy] : unit(cx - LX, cy - y0);
  const a = [LX + vx * 40, y0 + vy * 40];
  const b = [LX - ux * 40, y1 - uy * 40];
  const e = [b[0] - ux * 16, b[1] - uy * 16];
  return (
    <g opacity={o}>
      <path d={d === 1 ? `M ${a[0]} ${a[1]} L ${e[0]} ${e[1]}` : `M ${a[0]} ${a[1]} Q ${cx} ${cy} ${e[0]} ${e[1]}`} fill="none" stroke={color} strokeWidth={w} />
      <path d={`M ${b[0]} ${b[1]} L ${e[0] - uy * 10} ${e[1] + ux * 10} L ${e[0] + uy * 10} ${e[1] - ux * 10} Z`} fill={color} />
    </g>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => L(scene, i));
  const flip = wf(scene, 1, 'circle');
  const tally = [wf(scene, 1, 'six'), wf(scene, 1, 'five'), wf(scene, 1, 'four'), wf(scene, 1, 'so on'), wf(scene, 1, 'so on') + 4, wf(scene, 1, 'so on') + 8, wf(scene, 1, 'so on') + 12];
  const hub = polyPts(480, 490, 290, 7);
  return (
    <Bg>
      {/* A: ranked order */}
      <Vis b={L2 - 2}>
        <Stage>
          {pairs(7).map(([i, j], k) => {
            const ac = i === 0 && j === 2;
            if (ac && f >= flip) return <Arc key={k} i={i} j={j} up color={GRN} w={8} s={flip} />;
            return <Arc key={k} i={i} j={j} up={false} color={VIO} w={3} s={wf(scene, 0, 'beats') + k} />;
          })}
          {range(7).map((i) => (
            <Disc key={i} p={[LX, LY(i)]} r={40} size={48} kinds={[[-1000, 'blank'], [wf(scene, 0, 'two') + i, i < 2 ? 'green' : 'grey'], ...(i === 2 ? ([[flip, 'green']] as [number, Kind][]) : [])]} labels={[[-1000, ''], [tally[i], String(6 - i)], ...(i === 0 || i === 2 ? ([[flip, '5']] as [number, string][]) : [])]} />
          ))}
        </Stage>
        <Say x={140} y={LY(0) - 30} start={wf(scene, 0, 'beats')} color={C.muted}>top</Say>
        <Say x={1000} y={520} start={wf(scene, 1, 'circle')} color={GRN}>a circle at the top:</Say>
        <Say x={1000} y={600} start={wf(scene, 1, 'one more')} color={GRN}>3 teams with 5 wins</Say>
      </Vis>
      {/* C: only the total; D: wins as teams; E: games per team */}
      <Vis a={L2} b={L4 - 2}>
        <Stage>
          {pairs(7).map(([a, b], k) => (
            <Edge key={k} a={H7[a]} b={H7[b]} w={3.5} o={0.6} />
          ))}
          {pairs(7).filter(([a]) => a >= 4).map(([a, b], k) => (
            <Edge key={`o${k}`} a={H7[a]} b={H7[b]} w={11} color={AMB} s={wf(scene, 3, 'other three') + k * 5} />
          ))}
          {H7.map((p, i) => (
            <Disc key={i} p={p} kinds={[[-1000, i < 4 ? 'green' : 'grey']]} />
          ))}
        </Stage>
        <Eq x={1000} y={470} start={wf(scene, 2, 'twenty is')} end={L3} tex={T`20 < 21`} />
        <Tag x={1000} y={610} start={wf(scene, 3, "can't have")} color={ERR}>not enough!</Tag>
        <Eq x={1000} y={470} start={wf(scene, 3, 'other three')} tex={T`21 - 3 = 18`} color={ERR} />
        <Say x={1420} y={482} start={wf(scene, 3, 'other three')}>at most</Say>
      </Vis>
      <Vis a={L4} b={L5 - 2}>
        <Stage>
          {pairs(7).map(([a, b], k) => (
            <Edge key={k} a={H7[a]} b={H7[b]} w={3.5} o={0.6} />
          ))}
          {H7.map((p, i) => (
            <Disc key={i} p={p} kinds={[[-1000, 'blank'], [wf(scene, 4, 'five teams') + i * 3, i < 5 ? 'green' : 'blank']]} />
          ))}
        </Stage>
        <Eq x={1000} y={470} start={wf(scene, 4, 'twenty five')} tex={T`5 \times 5 = 25 > 21`} color={ERR} />
      </Vis>
      <Vis a={L5}>
        <Stage>
          {pairs(7).map(([a, b], k) => (
            <Edge key={k} a={hub[a]} b={hub[b]} w={3.5} o={0.6} />
          ))}
          {range(6).map((i) => (
            <Edge key={`s${i}`} a={hub[0]} b={hub[i + 1]} w={10} color={AMB} s={wf(scene, 5, 'how many') + i * 4} />
          ))}
          {hub.map((p, i) => (
            <Disc key={i} p={p} kinds={[[-1000, i === 0 ? 'green' : 'blank'], [wf(scene, 5, 'six teams') + i * 3, i < 6 ? 'green' : 'blank']]} />
          ))}
        </Stage>
        <Say x={1000} y={450} start={wf(scene, 5, 'how many')} color={AMB}>6 games each</Say>
        <Eq x={1000} y={560} start={wf(scene, 5, 'thirty')} tex={T`6 \times 5 = 30 > 21`} color={ERR} />
      </Vis>
      <TCard start={wf(scene, 0, 'choice a')} end={L2 - 2} letter="A" val="2" note="what you'd get if each team beats all teams below it" />
      <TCard start={L2} end={L4 - 2} letter="C" val="4" note="what you'd get if you only checked the total" />
      <TCard start={L4} end={L5 - 2} letter="D" val="5" note="what you'd get if you mixed up wins and teams" />
      <TCard start={L5} letter="E" val="6" note="how many games each team plays" />
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      {pairs(9).map(([a, b], k) => (
        <Edge key={k} a={H9[a]} b={H9[b]} r={44} w={3} o={0.7} s={wf(scene, 0, 'each team') + k} />
      ))}
      {H9.map((p, i) => (
        <Disc key={i} p={p} r={44} />
      ))}
    </Stage>
    <Tag x={1000} y={200} start={wf(scene, 0, 'nine teams')} color={VIO}>9 teams, each pair once</Tag>
    <Card x={1000} y={340} w={820} start={wf(scene, 1, 'largest')} style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.3 }}>
      What is the largest number of teams that can win at least <Tex tex="6" size={52} /> games each?
    </Card>
    <Tag x={1000} y={660} start={wf(scene, 1, 'largest') + 12} color={VIO}>no ties</Tag>
  </Bg>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => L(scene, i));
  const s6 = wf(scene, 1, 'six teams');
  const away = wf(scene, 3, 'take one');
  const toWeak = range(5).flatMap((i) => [5, 6, 7, 8].map((j) => [i, j] as [number, number]));
  const circle = range(5).flatMap((i) => [1, 2].map((d) => [i, (i + d) % 5] as [number, number]));
  const beat = wf(scene, 4, 'next two');
  const others = wf(scene, 4, 'they all');
  const five = wf(scene, 6, 'five teams');
  const kinds = (i: number): [number, Kind][] => {
    const a: [number, Kind][] = [[-1000, i === 0 ? 'green' : 'blank']];
    if (i < 6) a.push([s6 + i * 3, 'green']);
    else a.push([s6, 'blank']);
    if (i === 5) a.push([away, 'grey']);
    if (i > 5) a.push([L4, 'grey']);
    return a;
  };
  return (
    <Bg>
      <Stage>
        {pairs(9).map(([a, b], k) => (
          <Edge key={k} a={H9[a]} b={H9[b]} r={44} w={3} o={0.6} end={beat + 20} />
        ))}
        {range(8).map((i) => (
          <Edge key={`one${i}`} a={H9[0]} b={H9[i + 1]} r={44} w={7} color={AMB} s={wf(scene, 0, 'eight games') + i * 3} end={L1} />
        ))}
        {pairs(6).map(([a, b], k) => (
          <Edge key={`six${k}`} a={H9[a]} b={H9[b]} r={44} w={7} color={b === 5 && f >= away ? ERR : GRN} s={wf(scene, 2, 'six times') + k * 2} end={b === 5 ? away + 30 : L4} />
        ))}
        {toWeak.map(([i, j], k) => (
          <Edge key={`w${k}`} a={H9[i]} b={H9[j]} r={44} w={3} color={VIO} arrow o={0.55} s={others + k} />
        ))}
        {circle.map(([a, b], k) => (
          <Edge key={`c${k}`} a={H9[a]} b={H9[b]} r={44} w={7} color={GRN} arrow s={beat + k * 3} />
        ))}
        {H9.map((p, i) => (
          <Disc key={i} p={p} r={44} kinds={kinds(i)} />
        ))}
        <Vis2 b={L3}>
          <Out p={[1150, 760]} text="7?" start={wf(scene, 2, 'too many') + 6} />
          <Out p={[1340, 760]} text="8?" start={wf(scene, 2, 'too many') + 10} />
          <Out p={[1530, 760]} text="9?" start={wf(scene, 2, 'too many') + 14} />
        </Vis2>
      </Stage>
      <Vis b={L1 - 2}>
        <Say x={1000} y={240} start={wf(scene, 0, 'eight games')}>8 games each</Say>
        <Eq x={1000} y={360} start={wf(scene, 0, 'at most')} tex={T`8 - 6 = 2`} />
        <Say x={1000} y={500} start={wf(scene, 0, 'at most')} color={ERR}>at most 2 losses</Say>
      </Vis>
      <Vis a={L1} b={L3 - 2}>
        <Say x={1000} y={190} start={s6}>6 teams:</Say>
        <Eq x={1000} y={290} start={wf(scene, 1, 'twelve')} tex={T`6 \times 2 = 12 \text{ losses}`} />
        <Eq x={1000} y={420} start={wf(scene, 2, 'fifteen')} tex={T`\dfrac{6 \times 5}{2} = 15 \text{ games}`} />
        <Eq x={1000} y={605} start={wf(scene, 2, 'too many')} tex={T`15 > 12`} color={ERR} />
        <MarkIcon ok={false} size={70} x={1350} y={615} start={wf(scene, 2, 'too many')} />
      </Vis>
      <Vis a={L3} b={L4 - 2}>
        <Say x={1000} y={200} start={away}>1 team fewer:</Say>
        <Eq x={1000} y={310} start={wf(scene, 3, 'ten games')} tex={T`15 - 5 = 10 \text{ games}`} />
        <Eq x={1000} y={440} start={wf(scene, 3, 'ten losses')} tex={T`12 - 2 = 10 \text{ losses}`} />
        <Tag x={1000} y={590} start={wf(scene, 3, 'it fits')} color={OK}>it fits!</Tag>
      </Vis>
      <Vis a={L4}>
        <Say x={1000} y={200} start={beat} color={GRN}>2 wins in the circle</Say>
        <Say x={1000} y={300} start={others} color={VIO}>+ 4 wins outside</Say>
        <Eq x={1000} y={420} start={wf(scene, 5, 'is six')} tex={T`2 + 4 = 6`} size={70} />
        <MarkIcon ok size={70} x={1400} y={430} start={wf(scene, 5, 'it works')} />
      </Vis>
      <Confetti x={1400} y={680} start={five} seed={11} />
      <Badge x={1400} y={690} value="5" start={five} />
      <Chime at={five + 6} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L1 = L(scene, 1);
  const H = polyPts(960, 550, 235, 7);
  return (
    <Bg>
      <Vis b={L1 - 2}>
        <Stage>
          {pairs(7).map(([a, b], k) => (
            <Edge key={k} a={H[a]} b={H[b]} w={3.5} />
          ))}
          {pairs(7).filter(([a]) => a < 4).map(([a, b], k) => (
            <Edge key={`g${k}`} a={H[a]} b={H[b]} w={8} color={GRN} s={wf(scene, 0, 'look at') + k * 2} />
          ))}
          {H.map((p, i) => (
            <Disc key={i} p={p} kinds={[[-1000, i < 4 ? 'green' : 'grey']]} />
          ))}
        </Stage>
        <Say x={960} y={150} center start={wf(scene, 0, 'count the wins')} color={VIO} size={58}>count the wins those games can give</Say>
      </Vis>
      <Card x={160} y={300} w={760} start={wf(scene, 1, 'limit')} color={GRN} style={{ fontSize: 58, fontWeight: 800, textAlign: 'center', minHeight: 320, padding: '60px 20px' }}>
        Count the wins
        <div style={{ color: VIO, marginTop: 24 }}>→ a limit</div>
      </Card>
      <Card x={1000} y={300} w={760} start={wf(scene, 1, 'build')} color={GRN} style={{ fontSize: 58, fontWeight: 800, textAlign: 'center', minHeight: 320, padding: '60px 20px' }}>
        Build a tournament
        <div style={{ color: VIO, marginTop: 24 }}>→ the answer</div>
      </Card>
      <SignOff start={L(scene, 2)} text="Good luck in your next tournament!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  games: Games,
  bound: Bound,
  top: Top,
  build: Build,
  losses: Losses,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: seven teams, all asking for 5, a few win arrows ----------
export const Thumb: React.FC = () => {
  const H = polyPts(340, 300, 235, 7);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Room at', 'the ', <span key="a" style={{ color: ERR }}>top?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {pairs(7).map(([a, b], k) => (
          <Edge key={k} a={H[a]} b={H[b]} r={58} w={5} />
        ))}
        {[[0, 2], [1, 4], [3, 5], [6, 1]].map(([a, b], k) => (
          <Edge key={`a${k}`} a={H[a]} b={H[b]} r={58} w={8} color={VIO} arrow />
        ))}
        {H.map((p, i) => (
          <Disc key={i} p={p} r={58} kinds={[[-1000, 'green']]} labels={[[-1000, '5?']]} size={60} />
        ))}
      </svg>
    </ThumbFrame>
  );
};
