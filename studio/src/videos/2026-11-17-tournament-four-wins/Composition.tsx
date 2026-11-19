import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Badge, Card, Chime, Disc, Edge, ERR, GREYC, GRN, Jar, MarkIcon, OK, type P, Say, SLUG, Stage, Tag, TICK, VIO, Vis, W, pairs, polyPts } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const VALS = ['3', '4', '5', '6', '7'];
const AMB = '#d98e04';

// A row of Tex that sits at (x, y); `start`/`end` fade it in and out.
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end, tex, size = 64, color = C.ink, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

// ---------- geometry ----------
const H7 = polyPts(480, 490, 290, 7);
const H9 = polyPts(480, 490, 290, 9);
const P5 = polyPts(400, 490, 230, 5); // A B C D E clockwise, A on top
const FG: P[] = [[920, 320], [980, 520]];
const TEAM = ['A', 'B', 'C', 'D', 'E', 'F', 'G'];
const BP: P[] = [...P5, ...FG]; // build positions
const FINAL: [number, number][] = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [3, 4], [3, 0], [4, 0], [4, 1]];

// ---------- answer-choice row (A-E) ----------
const ChRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; bad?: Record<number, number>; read?: Record<number, number> }> = ({ x, y, start, size = 56, bad = {}, read = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {VALS.map((v, i) => {
        const p = ease(f, start(i), 10);
        const isBad = bad[i] !== undefined && f >= bad[i];
        const rd = read[i] === undefined ? 0 : ease(f, read[i], 6) * (1 - ease(f, read[i] + 26, 10));
        return (
          <div key={v} style={{ position: 'relative', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: isBad ? 'rgba(239,67,67,0.14)' : C.card, color: isBad ? ERR : C.ink, border: `5px solid ${isBad ? ERR : rd > 0.2 ? GRN : 'transparent'}`, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Q = (sz: number) => (
  <>
    Seven teams play a tournament. Each team plays every other team once, and every game has a winner. What is the largest number of teams that can win at least <Tex tex="4" size={sz} /> games each?
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const f = useCurrentFrame();
  const six = (i: number) => Math.round(L * (0.08 + 0.025 * i));
  const drain = (fr: number) => 1 - ease(fr, Math.round(L * 0.62), Math.round(L * 0.22));
  return (
    <Bg>
      <Stage>
        {range(7).map((i) => (
          <Disc key={i} p={H7[i]} kinds={i < 6 ? [[-1000, 'blank'], [six(i), 'green']] : [[-1000, 'blank']]} />
        ))}
        <Jar x={1320} y={330} w={220} h={340} level={drain} start={Math.round(L * 0.35)} />
      </Stage>
      <Say x={1000} y={170} start={Math.round(L * 0.1)} size={58} color={C.ink}>6 teams, 4 wins each?</Say>
      <Say x={1430} y={690} center start={Math.round(L * 0.35)} size={52} color={AMB}>wins</Say>
      <MarkIcon ok={false} size={84} x={1740} y={158} start={Math.round(L * 0.85)} />
      <div style={{ position: 'absolute', left: 1000, top: 250, opacity: ease(f, Math.round(L * 0.7), 10) }}>
        <Say x={0} y={0} start={Math.round(L * 0.7)} size={48} color={ERR}>the wins run out</Say>
      </div>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const HS = polyPts(480, 590, 120, 7);
  return (
    <Bg>
      <Card x={120} y={140} w={1680} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
        Seven teams play a tournament. <Mark on={at(scene, 0, 0.45)}>Each team plays every other team once</Mark>, and <Mark on={at(scene, 1, 0.1)}>every game has a winner</Mark>. What is{' '}
        <Mark on={at(scene, 2, 0.3)}>the largest number of teams</Mark> that can win <Mark on={at(scene, 2, 0.6)}>at least <Tex tex="4" size={50} /> games each</Mark>?
      </Card>
      <Stage>
        {pairs(7).map(([a, b], k) => (
          <Edge key={k} a={HS[a]} b={HS[b]} r={28} w={3.5} s={at(scene, 0, 0.5) + k} />
        ))}
        {HS.map((p, i) => (
          <Disc key={i} p={p} r={28} kinds={[[-1000, 'blank']]} />
        ))}
      </Stage>
      <Tag x={900} y={560} start={at(scene, 1, 0.55)} color={VIO}>no ties</Tag>
      <ChRow x={330} y={765} start={(i) => at(scene, 3, 0.25 + 0.12 * i)} read={{ 0: at(scene, 3, 0.25), 1: at(scene, 3, 0.37), 2: at(scene, 3, 0.49), 3: at(scene, 3, 0.61), 4: at(scene, 3, 0.73) }} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const HS = polyPts(400, 590, 160, 7);
  return (
    <Bg>
      <Card x={120} y={140} w={1680} start={0} style={{ fontSize: 36, fontWeight: 600, lineHeight: 1.3, padding: '14px 30px' }}>{Q(36)}</Card>
      <Stage>
        {pairs(7).map(([a, b], k) => (
          <Edge key={k} a={HS[a]} b={HS[b]} r={34} w={3.5} />
        ))}
        {HS.map((p, i) => (
          <Disc key={i} p={p} r={34} kinds={[[-1000, 'blank']]} />
        ))}
      </Stage>
      <Card x={800} y={420} w={1020} start={at(scene, 1, 0.1)} color={GRN} style={{ fontSize: 54, fontWeight: 800, padding: '10px 28px' }}>
        as many teams as possible with <Tex tex="4" size={54} /> or more wins
      </Card>
      <Card x={800} y={640} w={1020} start={at(scene, 2, 0.15)} color={VIO} style={{ fontSize: 54, fontWeight: 800, padding: '10px 28px' }}>
        all in the <span style={{ color: VIO }}>same</span> tournament
      </Card>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={140} w={1020} start={0} style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.3, padding: '22px 34px' }}>{Q(42)}</Card>
    <ChRow x={130} y={690} start={() => 4} size={50} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={160} w={1020} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      Nine teams play, and each team plays every other team once. What is the largest number of teams that can win at least <Tex tex="5" size={46} /> games each?
    </Card>
    <Stage>
      {pairs(9).map(([a, b], k) => (
        <Edge key={k} a={polyPts(330, 640, 140, 9)[a]} b={polyPts(330, 640, 140, 9)[b]} r={26} w={3} />
      ))}
      {polyPts(330, 640, 140, 9).map((p, i) => (
        <Disc key={i} p={p} r={26} />
      ))}
    </Stage>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- games (Solution 1) ----------
const Games: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const all = pairs(7);
  const star = all.filter(([a, b]) => a === 0 || b === 0);
  const idx = (e: [number, number]) => all.findIndex(([a, b]) => a === e[0] && b === e[1]);
  const tokenStart = (k: number) => at(scene, 3, 0.1) + Math.round(k * 2.2);
  const tokenN = all.reduce((n, _, k) => n + (f >= tokenStart(k) + 28 ? 1 : 0), 0);
  const JX = 1700;
  const JY = 560;
  return (
    <Bg>
      <Stage>
        {all.map(([a, b], k) => {
          const inStar = star.some(([x, y]) => x === a && y === b);
          const dr = at(scene, 2, 0.45) + Math.round(k * 1.5);
          return (
            <g key={k}>
              {inStar && <Edge a={H7[a]} b={H7[b]} w={9} color={VIO} o={0.9} s={at(scene, 1, 0.3) + k * 2} end={at(scene, 2, 0.1)} />}
              <Edge a={H7[a]} b={H7[b]} w={4} s={dr} />
            </g>
          );
        })}
        {/* the shared game, both ends flash */}
        <Edge a={H7[0]} b={H7[1]} w={9} color={AMB} s={at(scene, 2, 0.12)} end={at(scene, 2, 0.45)} />
        {H7.map((p, i) => (
          <Disc key={i} p={p} ring={i === 0 ? [at(scene, 1, 0.1), at(scene, 2, 0.1), GRN] : i < 2 ? [at(scene, 2, 0.12), at(scene, 2, 0.45), AMB] : undefined} />
        ))}
        {/* wins fly to the jar */}
        {all.map(([a, b], k) => {
          const s0 = tokenStart(k);
          const p = ease(f, s0, 26);
          if (p <= 0 || f > s0 + 40) return null;
          const mx = (H7[a][0] + H7[b][0]) / 2;
          const my = (H7[a][1] + H7[b][1]) / 2;
          const tx = JX + 100 - 20 + ((k * 37) % 60) - 30;
          const ty = JY + 170;
          return <circle key={k} cx={mx + (tx - mx) * p} cy={my + (ty - my) * p - Math.sin(p * Math.PI) * 120} r={17} fill="#f2b705" opacity={f < s0 + 28 ? 1 : 0} />;
        })}
        <Jar x={JX - 100} y={JY - 40} w={200} h={250} level={() => tokenN / 21} start={at(scene, 3, 0)} />
      </Stage>
      <Tag x={1000} y={160} start={at(scene, 0, 0.2)} color={VIO}>count the games</Tag>
      <Say x={1000} y={260} start={at(scene, 1, 0.45)} end={at(scene, 2, 0.1)} size={52} color={GRN}>6 games</Say>
      <Eq x={1000} y={320} start={at(scene, 1, 0.7)} end={at(scene, 3, 0.03)} tex="7 \times 6 = 42" />
      <Say x={1000} y={440} start={at(scene, 2, 0.15)} end={at(scene, 2, 0.5)} size={50} color={AMB}>counted twice!</Say>
      <Eq x={1000} y={450} start={at(scene, 2, 0.6)} end={at(scene, 3, 0.03)} tex="\dfrac{42}{2} = 21" />
      <Say x={1350} y={475} start={at(scene, 2, 0.75)} end={at(scene, 3, 0.03)} size={52} color={C.ink}>games</Say>
      <Eq x={960} y={330} start={at(scene, 3, 0.15)} tex="1 \text{ game} = 1 \text{ win}" size={60} />
      <Eq x={960} y={450} start={at(scene, 3, 0.6)} tex="21 \text{ wins}" size={64} color={AMB} />
    </Bg>
  );
};

// ---------- bound ----------
const Bound: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3, 0);
  const kinds = (i: number): [number, 'blank' | 'green' | 'grey'][] => {
    if (i < 5) return [[-1000, 'blank'], [at(scene, 0, 0.15 + 0.05 * i), 'green']];
    if (i === 5) return [[-1000, 'blank'], [at(scene, 0, 0.4), 'green'], [L3, 'grey']];
    return [[-1000, 'blank'], [at(scene, 2, 0.15), 'green'], [L3, 'grey']];
  };
  const labels = (i: number): [number, string][] => (i < 5 ? [[-1000, ''], [at(scene, 0, 0.15 + 0.05 * i), '4']] : i === 5 ? [[-1000, ''], [at(scene, 0, 0.4), '4'], [L3, '']] : [[-1000, ''], [at(scene, 2, 0.15), '4'], [L3, '']]);
  return (
    <Bg>
      <Stage>
        {pairs(7).map(([a, b], k) => (
          <Edge key={k} a={H7[a]} b={H7[b]} w={3.5} o={0.6} />
        ))}
        {H7.map((p, i) => (
          <Disc key={i} p={p} kinds={kinds(i)} labels={labels(i)} />
        ))}
      </Stage>
      <Vis b={L3}>
        <Eq x={1000} y={200} start={at(scene, 0, 0.35)} tex="6 \times 4 = 24" />
        <Say x={1000} y={300} start={at(scene, 0, 0.7)} size={48} color={C.muted}>wins needed</Say>
        <Eq x={1000} y={390} start={at(scene, 1, 0.1)} tex="24 > 21" color={ERR} />
        <Tag x={1000} y={490} start={at(scene, 1, 0.5)} color={ERR}>6 teams: impossible</Tag>
        <MarkIcon ok={false} size={70} x={1000 + 560} y={492} start={at(scene, 1, 0.55)} />
        <Eq x={1000} y={590} start={at(scene, 2, 0.1)} tex="7 \times 4 = 28 > 21" color={ERR} />
        <Tag x={1000} y={690} start={at(scene, 2, 0.6)} color={ERR}>7 teams: even worse</Tag>
      </Vis>
      <Vis a={L3 + 4}>
        <Eq x={1000} y={230} start={L3 + 6} tex="5 \times 4 = 20 \le 21" />
        <Eq x={1000} y={360} start={at(scene, 3, 0.55)} tex="21 - 20 = 1" />
        <Say x={1000} y={455} start={at(scene, 3, 0.62)} size={48} color={C.muted}>1 win to spare</Say>
        <Tag x={1000} y={560} start={at(scene, 3, 0.35)} color={VIO}>fits?</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- build ----------
const A2 = (k: number): [number, number] => [k, 0];
const Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const NAMED = at(scene, 1, 0.15);
  const arr2 = (k: number) => at(scene, 2, 0.35 + 0.055 * k);
  const L2 = range(10).map((k) => [Math.floor(k / 2), k % 2] as [number, number]);
  const kinds = (i: number): [number, 'blank' | 'green' | 'grey'][] => [[-1000, 'blank'], [NAMED + i * 3, i < 5 ? 'green' : 'grey']];
  const labels = (i: number): [number, string][] => [[-1000, ''], [NAMED + i * 3, TEAM[i]]];
  // arrows in the circle
  const order: [number, number, number][] = [
    [0, 1, at(scene, 5, 0.1)], [0, 2, at(scene, 5, 0.19)],
    [1, 2, at(scene, 5, 0.36)], [1, 3, at(scene, 5, 0.45)],
    [4, 0, at(scene, 5, 0.66)], [4, 1, at(scene, 5, 0.75)],
    [2, 3, at(scene, 5, 0.9)], [2, 4, at(scene, 5, 0.92)], [3, 4, at(scene, 5, 0.94)], [3, 0, at(scene, 5, 0.96)],
  ];
  const amat = pairs(5);
  const inFinal = (a: number, b: number) => FINAL.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  void inFinal;
  const board = (i: number) => {
    const two = at(scene, 2, 0.55 + 0.05 * i);
    const four = at(scene, 7, 0.1 + 0.05 * i);
    const o = ease(f, two, 10);
    const val = f >= four ? 4 : 2;
    const ok = ease(f, four + 6, 10);
    return (
      <div key={i} style={{ position: 'absolute', left: 1020 + i * 172, top: 170, width: 156, height: 96, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, background: C.card, borderRadius: 22, border: `5px solid ${f >= four ? OK : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={{ color: GRN }}>{TEAM[i]}</span>
        <span style={{ color: C.muted, fontSize: 48 }}>:</span>
        <span style={{ color: f >= four ? OK : C.ink }}>{val}</span>
        {ok > 0.01 && <MarkIcon ok size={40} x={58} y={84} start={four + 6} />}
      </div>
    );
  };
  const ansAt = W(scene, 7, 'five', 0.01);
  return (
    <Bg>
      <Stage>
        {/* games among A-E (grey), later covered by arrows */}
        {amat.map(([a, b], k) => (
          <Edge key={`g${k}`} a={P5[a]} b={P5[b]} w={3.5} s={at(scene, 3, 0.2) + k * 3} r={44} />
        ))}
        {/* circle */}
        <circle cx={400} cy={490} r={230} fill="none" stroke={VIO} strokeWidth={5} strokeDasharray="14 14" opacity={ease(f, at(scene, 4, 0.1), 16) * (1 - ease(f, at(scene, 5, 0.05), 10))} />
        {/* F and G arrows */}
        {L2.map(([i, j], k) => (
          <Edge key={`f${k}`} a={P5[i]} b={FG[j]} w={4} color={VIO} arrow s={arr2(k)} dim={[at(scene, 3, 0.1), 0.2]} />
        ))}
        {/* next-two highlight on A */}
        <Edge a={P5[0]} b={P5[1]} w={10} color={AMB} o={0.5} s={at(scene, 4, 0.45)} end={at(scene, 5, 0.05)} />
        <Edge a={P5[0]} b={P5[2]} w={10} color={AMB} o={0.5} s={at(scene, 4, 0.6)} end={at(scene, 5, 0.05)} />
        {/* steps */}
        <Edge a={P5[0]} b={P5[1]} w={11} color={GRN} o={0.55} s={at(scene, 6, 0.25)} end={at(scene, 7, 0.02)} />
        <Edge a={P5[0]} b={P5[2]} w={11} color={AMB} o={0.55} s={at(scene, 6, 0.4)} end={at(scene, 7, 0.02)} />
        {/* circle arrows */}
        {order.map(([a, b, s], k) => (
          <Edge key={`o${k}`} a={P5[a]} b={P5[b]} w={5} color={VIO} arrow s={s} />
        ))}
        {BP.map((p, i) => (
          <Disc key={i} p={p} r={44} size={54} kinds={kinds(i)} labels={labels(i)} />
        ))}
      </Stage>
      <Tag x={1100} y={170} start={at(scene, 0, 0.3)} end={at(scene, 2, 0.5)} color={VIO}>build it</Tag>
      {range(5).map((i) => board(i))}
      <Vis a={at(scene, 3, 0.1)} b={at(scene, 5, 0.02)}>
        <Eq x={1100} y={360} start={at(scene, 3, 0.4)} tex="\dfrac{5 \times 4}{2} = 10" />
        <Say x={1560} y={385} start={at(scene, 3, 0.7)} size={52}>games</Say>
        <Tag x={1100} y={570} start={at(scene, 4, 0.4)} color={AMB}>next two</Tag>
      </Vis>
      <Vis a={at(scene, 5, 0.05)} b={at(scene, 6, 0.02)}>
        <Say x={1100} y={330} start={at(scene, 5, 0.08)} size={52} color={VIO}>A beats B and C</Say>
        <Say x={1100} y={420} start={at(scene, 5, 0.33)} size={52} color={VIO}>B beats C and D</Say>
        <Say x={1100} y={510} start={at(scene, 5, 0.63)} size={52} color={VIO}>E beats A and B</Say>
      </Vis>
      <Vis a={at(scene, 6, 0.05)} b={at(scene, 7, 0.02)}>
        <Tag x={1100} y={330} start={at(scene, 6, 0.28)} color={GRN}>A to B: 1 step</Tag>
        <Tag x={1100} y={430} start={at(scene, 6, 0.42)} color={AMB}>A to C: 2 steps</Tag>
        <Say x={1100} y={540} start={at(scene, 6, 0.6)} size={50} color={C.ink}>1 or 2 steps apart, one way</Say>
        <Say x={1100} y={620} start={at(scene, 6, 0.78)} size={50} color={OK}>so every game has one winner</Say>
      </Vis>
      <Vis a={at(scene, 7, 0.03)}>
        <Eq x={1100} y={330} start={at(scene, 7, 0.08)} tex="2 + 2 = 4" size={70} />
        <Say x={1100} y={430} start={at(scene, 7, 0.1)} size={44} color={C.muted}>circle wins + F and G wins</Say>
        <Tag x={1500} y={755} center start={ansAt + 6} color={OK}>Choice C</Tag>
      </Vis>
      <Confetti x={1500} y={615} start={ansAt} seed={7} />
      <Badge x={1500} y={615} value="5" start={ansAt} />
      <Chime at={at(scene, 7, 0.93)} />
    </Bg>
  );
};

// ---------- top (Solution 2) ----------
const Top: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 4, 0);
  const L6 = at(scene, 6, 0);
  const six = pairs(6);
  const kinds = (i: number): [number, 'blank' | 'green' | 'grey'][] => {
    const a: [number, 'blank' | 'green' | 'grey'][] = [[-1000, 'blank']];
    if (i < 6) a.push([at(scene, 1, 0.2 + 0.04 * i), 'green']);
    if (i === 5) a.push([L4, 'grey']);
    if (i === 6) a.push([at(scene, 2, 0.1), 'grey']);
    if (i === 6 || i === 5) return a;
    return a;
  };
  const sm = polyPts(1500, 690, 115, 5);
  const insetP = ease(f, at(scene, 6, 0.55), 14);
  return (
    <Bg>
      <Stage>
        {/* all chords, faint */}
        {pairs(7).map(([a, b], k) => (
          <Edge key={k} a={H7[a]} b={H7[b]} w={3.5} o={0.5} />
        ))}
        {/* L1: 15 chords among six */}
        {six.map(([a, b], k) => (
          <Edge key={`s${k}`} a={H7[a]} b={H7[b]} w={9} color={GRN} o={0.7} s={at(scene, 1, 0.3) + k * 3} end={at(scene, 2, 0.02)} />
        ))}
        {/* L2: six chords to the seventh */}
        {range(6).map((i) => (
          <Edge key={`t${i}`} a={H7[i]} b={H7[6]} w={9} color={AMB} o={0.7} s={at(scene, 2, 0.35) + i * 3} end={at(scene, 3, 0.05)} />
        ))}
        {/* L4: ten chords among five */}
        {pairs(5).map(([a, b], k) => (
          <Edge key={`u${k}`} a={H7[a]} b={H7[b]} w={9} color={GRN} o={0.7} s={at(scene, 4, 0.3) + k * 3} end={at(scene, 5, 0.02)} />
        ))}
        {/* L5: ten chords to F and G, then purple arrows in L6 */}
        {range(5).flatMap((i) => [5, 6].map((j) => (
          <Edge key={`v${i}${j}`} a={H7[i]} b={H7[j]} w={9} color={AMB} o={0.7} s={at(scene, 5, 0.3) + (i * 2 + (j - 5)) * 3} end={L6} />
        )))}
        {range(5).flatMap((i) => [5, 6].map((j) => (
          <Edge key={`w${i}${j}`} a={H7[i]} b={H7[j]} w={5} color={VIO} arrow o={0.95} s={at(scene, 6, 0.2) + (i * 2 + (j - 5)) * 3} />
        )))}
        {H7.map((p, i) => (
          <Disc key={i} p={p} kinds={kinds(i)} labels={[[-1000, ''], [L4, TEAM[i]]]} />
        ))}
        {/* inset: the circle tournament from the build */}
        <g opacity={insetP}>
          {FINAL.map(([a, b], k) => (
            <Edge key={k} a={sm[a]} b={sm[b]} r={26} w={4} color={VIO} arrow s={at(scene, 6, 0.55) + k * 2} />
          ))}
          {sm.map((p, i) => (
            <Disc key={i} p={p} r={26} kinds={[[-1000, 'green']]} labels={[[-1000, TEAM[i]]]} size={32} />
          ))}
        </g>
      </Stage>
      <Tag x={1000} y={170} start={at(scene, 0, 0.3)} end={at(scene, 1, 0.1)} color={VIO}>only the top teams</Tag>
      <Vis b={L4 - 2}>
        <Eq x={1000} y={200} start={at(scene, 1, 0.5)} tex="\dfrac{6 \times 5}{2} = 15" />
        <Say x={1500} y={225} start={at(scene, 1, 0.75)} size={50}>games</Say>
        <Eq x={1000} y={380} start={at(scene, 2, 0.55)} tex="+\,6" />
        <Say x={1140} y={392} start={at(scene, 2, 0.7)} size={50}>more games</Say>
        <Eq x={1000} y={490} start={at(scene, 3, 0.05)} tex="15 + 6 = 21" />
        <Eq x={1000} y={585} start={at(scene, 3, 0.4)} tex="6 \times 4 = 24" color={ERR} />
        <Eq x={1000} y={680} start={at(scene, 3, 0.8)} tex="21 < 24" color={ERR} />
        <MarkIcon ok={false} size={70} x={1480} y={694} start={at(scene, 3, 0.85)} />
      </Vis>
      <Vis a={L4} b={L6 - 2}>
        <Eq x={1000} y={200} start={at(scene, 4, 0.4)} tex="\dfrac{5 \times 4}{2} = 10" />
        <Say x={1470} y={225} start={at(scene, 4, 0.6)} size={50}>games</Say>
        <Eq x={1000} y={370} start={at(scene, 4, 0.8)} tex="10 \text{ games} = 10 \text{ wins}" size={56} />
        <Eq x={1000} y={460} start={at(scene, 5, 0.3)} tex="5 \times 2 = 10" />
        <Eq x={1000} y={560} start={at(scene, 5, 0.6)} tex="10 + 10 = 20 = 5 \times 4" size={60} />
        <Tag x={1000} y={670} start={at(scene, 5, 0.8)} color={OK}>exactly enough</Tag>
      </Vis>
      <Vis a={L6} b={at(scene, 7, 0)}>
        <Say x={1000} y={200} start={at(scene, 6, 0.05)} size={50} color={VIO}>beat F and G every time</Say>
        <Say x={1000} y={290} start={at(scene, 6, 0.4)} size={50} color={GRN}>2 wins inside</Say>
      </Vis>
      <Card x={1000} y={190} w={820} start={at(scene, 7, 0.1)} color={VIO} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        Use it when you need to know exactly how the top teams' games must go.
      </Card>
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
    <div style={{ fontSize: 44, fontWeight: 700, color: C.ink, lineHeight: 1.25 }}>{note}</div>
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S: P[] = [[180, 270], [640, 270], [410, 450]];
  const Wk: P[] = [[120, 690], [350, 690], [580, 690], [810, 690]];
  const row5: P[] = range(5).map((i) => [150 + i * 170, 480] as P);
  const star = polyPts(430, 490, 270, 7);
  const L1 = at(scene, 1, 0);
  const L2 = at(scene, 2, 0);
  const L3 = at(scene, 3, 0);
  const L5 = at(scene, 5, 0);
  const L6 = at(scene, 6, 0);
  const turn = ease(f, at(scene, 1, 0.6), 10);
  return (
    <Bg>
      {/* A: strong vs weak */}
      <Vis b={L2 - 2}>
        <Stage>
          {pairs(3).map(([a, b], k) => (
            <g key={k}>
              <Edge a={S[a]} b={S[b]} r={46} w={5} color={turn > 0.5 ? VIO : GREYC} arrow={turn > 0.5} s={at(scene, 0, 0.5)} />
              {turn < 0.5 && ease(f, at(scene, 0, 0.7), 8) > 0 && (
                <g opacity={ease(f, at(scene, 0, 0.7), 8) * (1 - turn)} stroke={ERR} strokeWidth={9} strokeLinecap="round">
                  <line x1={(S[a][0] + S[b][0]) / 2 - 18} y1={(S[a][1] + S[b][1]) / 2 - 18} x2={(S[a][0] + S[b][0]) / 2 + 18} y2={(S[a][1] + S[b][1]) / 2 + 18} />
                  <line x1={(S[a][0] + S[b][0]) / 2 + 18} y1={(S[a][1] + S[b][1]) / 2 - 18} x2={(S[a][0] + S[b][0]) / 2 - 18} y2={(S[a][1] + S[b][1]) / 2 + 18} />
                </g>
              )}
            </g>
          ))}
          {S.flatMap((s, i) => Wk.map((w, j) => (
            <Edge key={`${i}${j}`} a={s} b={w} r={46} w={3.5} color={VIO} arrow o={0.8} s={at(scene, 0, 0.15) + (i * 4 + j) * 2} />
          )))}
          {S.map((p, i) => (
            <Disc key={`s${i}`} p={p} r={46} kinds={[[-1000, 'green']]} />
          ))}
          {Wk.map((p, i) => (
            <Disc key={`w${i}`} p={p} r={46} kinds={[[-1000, 'grey']]} />
          ))}
        </Stage>
        <Say x={720} y={250} start={at(scene, 1, 0.1)} size={48} color={GRN}>3 strong</Say>
        <Say x={465} y={755} center start={at(scene, 1, 0.3)} size={48} color={C.muted}>4 weak</Say>
        <Say x={1000} y={430} start={at(scene, 1, 0.65)} size={46} color={VIO}>strong teams can beat each other!</Say>
      </Vis>
      {/* B: five in a row */}
      <Vis a={L2 - 2} b={L3 - 2}>
        <Stage>
          {row5.map((p, i) => (
            <Disc key={i} p={p} r={56} kinds={[[-1000, 'blank'], [i < 4 ? at(scene, 2, 0.25 + 0.1 * i) : at(scene, 2, 0.75), 'green']]} />
          ))}
        </Stage>
        {range(5).map((i) => (
          <MarkIcon key={i} ok size={52} x={row5[i][0] - 26} y={row5[i][1] + 72} start={i < 4 ? at(scene, 2, 0.3 + 0.1 * i) : at(scene, 2, 0.78)} />
        ))}
        <Say x={560} y={650} center start={at(scene, 2, 0.8)} size={56} color={OK}>5 works too</Say>
      </Vis>
      {/* D: one team loses everything */}
      <Vis a={L3 - 2} b={L5 - 2}>
        <Stage>
          {range(6).map((i) => (
            <Edge key={i} a={star[i + 1]} b={star[0]} w={6} color={VIO} arrow r={50} s={at(scene, 3, 0.3) + i * 4} />
          ))}
          {star.map((p, i) => (
            <Disc key={i} p={p} kinds={i === 0 ? [[-1000, 'red']] : [[-1000, 'grey'], [at(scene, 3, 0.75), 'green']]} labels={[[-1000, ''], [at(scene, 3, 0.75), i === 0 ? '' : '?']]} />
          ))}
        </Stage>
        <Say x={680} y={160} start={at(scene, 3, 0.45)} size={50} color={ERR}>loses all 6</Say>
      </Vis>
      <Vis a={L5 - 2} b={L6 - 2}>
        <Stage>
          {star.map((p, i) => (
            <Disc key={i} p={p} kinds={[[-1000, 'blank'], [at(scene, 5, 0.1 + 0.03 * i), 'green']]} labels={[[-1000, ''], [at(scene, 5, 0.1 + 0.03 * i), '4']]} />
          ))}
        </Stage>
      </Vis>
      <TCard start={at(scene, 0, 0.05)} end={L2 - 2} letter="A" val="3" note="what you'd get if strong teams only beat weak teams" />
      <TCard start={L2} end={L3 - 2} letter="B" val="4" note="what you'd get if you stopped at 4 teams" />
      <TCard start={L3} end={L5 - 2} letter="D" val="6" note="what you'd get if you think one loser lets the other 6 all win" />
      <TCard start={L5} end={L6 - 2} letter="E" val="7" note="every team would need 4 wins" />
      <Vis a={at(scene, 4, 0.1)} b={L5 - 2}>
        <Eq x={1000} y={450} start={at(scene, 4, 0.1)} tex="6 \times 4 = 24 > 21" color={ERR} size={62} />
      </Vis>
      <Vis a={at(scene, 5, 0.3)} b={L6 - 2}>
        <Eq x={1000} y={450} start={at(scene, 5, 0.3)} tex="7 \times 4 = 28 > 21" color={ERR} size={62} />
      </Vis>
      <Vis a={L6}>
        <Card x={260} y={300} w={1400} start={at(scene, 6, 0.1)} color={GRN} style={{ fontSize: 62, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '30px 40px' }}>
          Count the whole supply of wins first.
          <div style={{ color: VIO, marginTop: 10 }}>Then build an example that fits.</div>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Stage>
      {pairs(9).map(([a, b], k) => (
        <Edge key={k} a={H9[a]} b={H9[b]} r={44} w={3} o={0.7} s={at(scene, 0, 0.35) + k} />
      ))}
      {H9.map((p, i) => (
        <Disc key={i} p={p} r={44} />
      ))}
    </Stage>
    <Tag x={1000} y={230} start={at(scene, 0, 0.35)} color={VIO}>9 teams, each pair plays once</Tag>
    <Card x={1000} y={380} w={820} start={at(scene, 1, 0.1)} style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.3 }}>
      What is the largest number of teams that can win at least <Tex tex="5" size={52} /> games each?
    </Card>
  </Bg>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 3, 0);
  const L4 = at(scene, 4, 0);
  const seven = W(scene, 4, 'seven', 0.015);
  const kinds = (i: number): [number, 'blank' | 'green' | 'grey'][] => [[-1000, 'blank'], [L3 + 4, i < 7 ? 'green' : 'grey']];
  const toWeak = range(7).flatMap((i) => [7, 8].map((j) => [i, j] as [number, number]));
  const circle = range(7).flatMap((i) => [1, 2, 3].map((d) => [i, (i + d) % 7] as [number, number]));
  const ex = [0, 1, 2].map((d) => [0, d + 1] as [number, number]);
  return (
    <Bg>
      <Stage>
        {pairs(9).map(([a, b], k) => (
          <Edge key={k} a={H9[a]} b={H9[b]} r={44} w={3} o={0.7} s={at(scene, 0, 0.3) + k} end={L3 + 4} />
        ))}
        {toWeak.map(([i, j], k) => (
          <Edge key={`w${k}`} a={H9[i]} b={H9[j]} r={44} w={4} color={VIO} arrow s={at(scene, 3, 0.2) + k * 2} dim={[L4, 0.25]} />
        ))}
        {ex.map(([a, b], k) => (
          <Edge key={`x${k}`} a={H9[a]} b={H9[b]} r={44} w={9} color={AMB} o={0.55} s={at(scene, 4, 0.12) + k * 8} />
        ))}
        {circle.map(([a, b], k) => (
          <Edge key={`c${k}`} a={H9[a]} b={H9[b]} r={44} w={4} color={VIO} arrow s={at(scene, 4, 0.3) + k} />
        ))}
        {H9.map((p, i) => (
          <Disc key={i} p={p} r={44} kinds={kinds(i)} />
        ))}
      </Stage>
      <Vis b={L3}>
        <Eq x={1000} y={200} start={at(scene, 0, 0.35)} tex="\dfrac{9 \times 8}{2} = 36" />
        <Say x={1560} y={225} start={at(scene, 0, 0.55)} size={50}>games</Say>
        <Eq x={1000} y={370} start={at(scene, 0, 0.8)} tex="36 \text{ wins}" color={AMB} />
        <Eq x={1000} y={470} start={at(scene, 1, 0.25)} tex="8 \times 5 = 40 > 36" color={ERR} />
        <MarkIcon ok={false} size={70} x={1700} y={485} start={at(scene, 1, 0.7)} />
        <Eq x={1000} y={580} start={at(scene, 2, 0.15)} tex="7 \times 5 = 35 \le 36" />
        <Tag x={1000} y={690} start={at(scene, 2, 0.6)} color={VIO}>1 to spare</Tag>
      </Vis>
      <Vis a={L3} b={L4}>
        <Tag x={1000} y={260} start={at(scene, 3, 0.35)} color={VIO}>2 wins each</Tag>
        <Tag x={1000} y={380} start={at(scene, 3, 0.7)} color={AMB}>need 3 more</Tag>
      </Vis>
      <Vis a={L4}>
        <Eq x={1000} y={230} start={at(scene, 4, 0.5)} tex="2 + 3 = 5" size={70} />
      </Vis>
      <Confetti x={1500} y={600} start={seven} seed={11} />
      <Badge x={1500} y={600} value="7" start={seven} />
      <Chime at={at(scene, 4, 0.95)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sm = polyPts(1380, 690, 70, 5);
  const L1 = at(scene, 1, 0);
  return (
    <Bg>
      <Card x={160} y={170} w={1600} start={at(scene, 0, 0.1)} style={{ fontSize: 58, fontWeight: 800, textAlign: 'center', padding: '20px 24px' }}>
        1 game = 1 win <span style={{ color: C.muted }}>→</span> <span style={{ color: VIO }}>count all the wins first</span>
      </Card>
      <Vis a={at(scene, 0, 0.3)} b={L1}>
        <Stage>
          <Jar x={860} y={400} w={200} h={260} level={() => 0.8} start={at(scene, 0, 0.3)} />
        </Stage>
        <Say x={960} y={680} center start={at(scene, 0, 0.35)} size={52} color={AMB}>wins</Say>
      </Vis>
      <Card x={160} y={400} w={760} start={at(scene, 1, 0.1)} color={GRN} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', minHeight: 380, padding: '30px 20px' }}>
        Count the wins
        <div style={{ color: VIO, marginTop: 14 }}>→ a limit</div>
      </Card>
      <Card x={1000} y={400} w={760} start={at(scene, 1, 0.5)} color={GRN} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', minHeight: 380, padding: '30px 20px' }}>
        Build a tournament
        <div style={{ color: VIO, marginTop: 14 }}>→ it really happens</div>
      </Card>
      <Stage>
        <g opacity={ease(f, at(scene, 1, 0.55), 14)}>
          {FINAL.map(([a, b], k) => (
            <Edge key={k} a={sm[a]} b={sm[b]} r={20} w={3.5} color={VIO} arrow s={at(scene, 1, 0.6) + k * 2} />
          ))}
          {sm.map((p, i) => (
            <Disc key={i} p={p} r={20} kinds={[[-1000, 'green']]} />
          ))}
        </g>
        <Jar x={500} y={650} w={90} h={100} level={() => 0.8} start={at(scene, 1, 0.2)} />
      </Stage>
      <MarkIcon ok size={70} x={1650} y={420} start={at(scene, 1, 0.75)} />
      <SignOff start={at(scene, 2, 0.1)} text="Good luck in your next tournament!" />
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
  build: Build,
  top: Top,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: seven teams, six lit up with a 4, a few win arrows ----------
export const Thumb: React.FC = () => {
  const T = polyPts(340, 300, 235, 7);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Can ', <span key="a"><span style={{ color: ERR }}>6</span> teams</span>, 'win 4?']}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {pairs(7).map(([a, b], k) => (
          <Edge key={k} a={T[a]} b={T[b]} r={52} w={5} />
        ))}
        {[[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]].map(([a, b], k) => (
          <Edge key={`a${k}`} a={T[a]} b={T[b]} r={52} w={8} color={VIO} arrow />
        ))}
        {T.map((p, i) => (
          <Disc key={i} p={p} r={52} kinds={[[-1000, i < 6 ? 'green' : 'grey']]} labels={[[-1000, i < 6 ? '4' : '']]} size={68} />
        ))}
      </svg>
    </ThumbFrame>
  );
};
