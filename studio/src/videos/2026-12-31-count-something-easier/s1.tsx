import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { CHAMP, CUBE, CUBE_E, DOTS, FACES, FALL, facesOf, type P2 } from './geo';
import { Ar, bump, Card, Chime, Crown, DARK, DKG, Dot, Eq, GRN, Hi, Lb, lerp, Ln, LOST, Match, mix, path, PUR, PUR_T, RED, Stamp, Strike, Svg, T, To, vis, wordsOf } from './kit';

// ---------- the 100 players
const RANK = DOTS.map((_, i) => FALL.indexOf(i)); // −1 = the champion
/** The first `n` of them lose one by one between frames a and b; `ring` = 0..1 a purple ring on each loser: the one game that player lost. */
export const Players: React.FC<{ a?: number; b?: number; n?: number; crown?: number; ring?: boolean; o?: number }> = ({ n = FALL.length, a = 1e6, b = 1e6 + 1, crown = 1e6, ring, o = 1 }) => {
  const f = useCurrentFrame();
  return o <= 0 ? null : (
    <g opacity={o}>
      {DOTS.map(([x, y], i) => {
        const t = a + ((b - a) * RANK[i]) / n;
        const p = RANK[i] < 0 || RANK[i] >= n ? 0 : ease(f, t, 8);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={20 - 3 * p} fill={mix(p, GRN, LOST)} />
            {ring && p > 0 && <circle cx={x} cy={y} r={22 + 10 * (1 - p)} fill="none" stroke={PUR} strokeWidth={5} opacity={p} />}
          </g>
        );
      })}
      <Crown p={[DOTS[CHAMP][0], DOTS[CHAMP][1] - 32]} s={ease(f, crown, 8) * 1.05} o={ease(f, crown, 8)} />
    </g>
  );
};

/** Knockout bracket for 2^r players, left to right. */
export const Bracket: React.FC<{ x: number; y: number; w: number; h: number; r: number; p?: number; col?: string; sw?: number }> = ({ x, y, w, h, r, p = 1, col = PUR, sw = 8 }) => {
  const u = w / (r + 1);
  const yy = (k: number, i: number) => y + (h * (i + 0.5)) / 2 ** (r - k);
  return (
    <g>
      {range(r + 1).flatMap((k) => range(2 ** (r - k)).map((i) => {
        const q = Math.max(0, Math.min(1, p * (r + 1) - k));
        const j = Math.floor(i / 2);
        const e: P2[] = k < r ? [[x + u * k, yy(k, i)], [x + u * (k + 1), yy(k, i)], [x + u * (k + 1), yy(k + 1, j)]] : [[x + u * k, yy(k, i)], [x + u * (k + 1), yy(k, i)]];
        return q <= 0 ? null : <path key={`${k}-${i}`} d={path(e, false)} fill="none" stroke={col} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - q} />;
      }))}
    </g>
  );
};

const TANGLE: P2[] = range(420).map((i) => { const t = (2 * Math.PI * i) / 420; return [500 + 270 * Math.sin(4 * t + 0.6), 685 + 105 * Math.sin(7 * t)]; });
const KNOTS = range(8).map((i) => TANGLE[[16, 37, 71, 176, 197, 226, 312, 401][i]]);

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const [L1, L2, L3] = [1, 2, 3].map((i) => scene.lines[i].from);
  const g = 1 - ease(f, L1 - 6, 8);
  const b = vis(f, L1 - 2, L2 - 6);
  const tX = w(1, 'needed');
  const tr = w(3, 'something else');
  return (
    <>
      <T x={960} y={140} s={68} c o={g}>100 players<span style={{ opacity: vis(f, w(0, 'lose')) }}> · lose once and <span style={{ color: RED }}>you're out</span></span></T>
      <Svg>
        {/* only some of them lose here: all the losers in grey would give the answer away */}
        <Players a={w(0, 'lose')} b={w(0, 'champion')} n={24} o={g} />
        <Crown p={[1440, 722]} s={2 * ease(f, w(0, 'champion'), 8) * (1 + 0.25 * bump(f, w(0, 'champion') + 4, 20))} o={vis(f, w(0, 'champion')) * g} />
        <g opacity={b}>
          <Bracket x={560} y={200} w={800} h={520} r={3} p={ease(f, L1 - 2, 18)} />
          <Ln a={[540, 200]} b={[1380, 720]} p={ease(f, tX, 8)} col={RED} w={22} />
          <Ln a={[1380, 200]} b={[540, 720]} p={ease(f, tX + 6, 8)} col={RED} w={22} />
        </g>
        <g opacity={vis(f, w(3, 'the thing'))}>
          <path d={path(TANGLE)} fill="none" stroke={PUR} strokeWidth={7} opacity={0.55} pathLength={1} strokeDasharray={f < w(3, 'the thing') + 34 ? 1 : undefined} strokeDashoffset={1 - ease(f, w(3, 'the thing'), 34)} />
          {KNOTS.map((p, i) => <Dot key={i} p={p} col={PUR} r={20 * ease(f, w(3, 'the thing') + 4 * i, 8)} />)}
        </g>
        {range(8).map((i) => <Dot key={i} p={[1160 + 84 * i, 660]} r={28 * ease(f, tr + 3 * i, 8) * (1 + 0.25 * bump(f, w(3, 'to it') + 2 * i, 16))} />)}
        <Ar a={[1090, 660]} b={[840, 660]} p={ease(f, w(3, 'leads'), 14)} col={C.ink} w={11} />
      </Svg>
      <T x={960} y={665} s={84} c o={vis(f, w(0, 'how')) * g}>How many <span style={{ color: PUR }}>games</span>?</T>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 350, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30, opacity: vis(f, L2, L3 - 2), transform: `scale(${0.9 + 0.1 * pop(f, L2)})` }}>
        <div style={{ fontSize: 100, fontWeight: 900 }}>Hi, I'm Vantee!</div>
        <BrandMark size={110} />
      </div>
      <T x={960} y={170} s={64} col={DKG} c o={vis(f, L3 + 6)}>Today's strategy</T>
      <T x={960} y={260} s={136} c o={vis(f, w(3, 'count'))}>Count something easier</T>
      <T x={500} y={480} s={52} col={PUR} c o={vis(f, w(3, 'hard'))}>hard to count</T>
      <T x={1454} y={540} s={52} col={DKG} c o={vis(f, tr)}>something else</T>
      <T x={965} y={575} s={52} c o={vis(f, w(3, 'leads'))}>leads to it</T>
    </>
  );
};

// ---------- signals
const Head: React.FC<{ n: number; o: number; children: React.ReactNode }> = ({ n, o, children }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontSize: 56, fontWeight: 900 }}>
    <span style={{ width: 72, height: 72, borderRadius: '50%', background: C.primary, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, flex: 'none' }}>{n}</span><span style={{ opacity: o }}>{children}</span>
  </div>
);
const Tile: React.FC<{ x: number; y: number; t: string; o: number; col?: string; w?: number }> = ({ x, y, t, o, col = GRN, w = 96 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(0 ${(1 - o) * -30})`}>
      <rect x={x - w / 2} y={y - 48} width={w} height={96} rx={20} fill={col} />
      <Lb x={x} y={y} s={60} col="#fff">{t}</Lb>
    </g>
  );
const mc = (i: number, k: number, x: number, y: number): P2 => [x + (CUBE[i][0] - 400) * k, y + (CUBE[i][1] - 240) * k];
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const Y = [130, 368, 606];
  const [L1, L2] = [scene.lines[1].from, scene.lines[2].from];
  const q = (i: number) => mc(i, 0.38, 1530, 400);
  const e = ease(f, w(1, 'edges'), 8);
  const one = ease(f, w(2, 'one thing'), 18);
  return (
    <>
      <Card y={Y[0]} h={222}><Head n={1} o={vis(f, w(0, 'simple'))}>a simple choice decides it</Head><div style={{ marginTop: 24, paddingLeft: 94, fontSize: 52, opacity: vis(f, w(0, 'digits') - 8) }}>“…digits <Hi at={w(0, 'go')}>go down</Hi> from left to right”</div></Card>
      <Card y={Y[1]} h={222} o={vis(f, L1)}><Head n={2} o={vis(f, w(1, 'shared'))}>equal pieces share it</Head><div style={{ marginTop: 24, paddingLeft: 94, fontSize: 52, opacity: vis(f, w(1, "a cube's") - 8) }}>“how many <Hi at={w(1, 'edges')}>edges</Hi> does a cube have?”</div></Card>
      <Card y={Y[2]} h={222} o={vis(f, L2)}><Head n={3} o={vis(f, w(2, 'no names') - 6)}>no names, no order</Head><div style={{ marginTop: 24, paddingLeft: 94, fontSize: 52, opacity: vis(f, w(2, 'no names')) }}>“teams with <Hi at={w(2, 'no names')}>no names</Hi>”<span style={{ opacity: vis(f, w(2, 'order') - 6) }}>, “<Hi at={w(2, 'order')}>order doesn't matter</Hi>”</span></div></Card>
      <Svg>
        {['8', '5', '2'].map((d, i) => <Tile key={d} x={1480 + 124 * i} y={204 + 38 * i} t={d} o={vis(f, w(0, ['down', 'left', 'right'][i]))} />)}
        <g opacity={vis(f, w(1, "a cube's") - 8)}>
          {[1, 5].map((k, i) => <path key={k} d={path(FACES[[0, 5][i]].map(q))} fill={GRN} opacity={0.5 * vis(f, w(1, ['two faces', 'meet'][i]))} />)}
          {CUBE_E.map(([a, b]) => <Ln key={`${a}${b}`} a={q(a)} b={q(b)} col={DARK} w={5} dash={a === 7 || b === 7 ? '10 10' : undefined} />)}
          <Ln a={q(1)} b={q(2)} col={PUR} w={13} o={e} />
        </g>
        <Tile x={1560 + 85 * one} y={717} w={130} t="AB" col={PUR} o={vis(f, w(2, 'order'))} />
        <Tile x={1730 - 85 * one} y={717} w={130} t="BA" col={PUR} o={vis(f, w(2, "doesn't")) * (1 - ease(f, w(2, 'one thing') + 12, 6))} />
      </Svg>
    </>
  );
};

// ---------- steps
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const t = [w(0, 'step'), w(1, 'step'), w(3, 'step')];
  const Y = (i: number) => 130 + i * 240;
  const row = (i: number, a: React.ReactNode, b: React.ReactNode) => {
    const p = vis(f, t[i]);
    return (
      <Card key={i} x={80} w={1760} y={Y(i)} h={222} o={0.35 + 0.65 * p} bar={p > 0.5 ? C.primary : C.card} pad="0 36px">
        <div style={{ display: 'flex', alignItems: 'center', gap: 32, height: '100%', fontWeight: 900, fontSize: 56 }}>
          <span style={{ width: 92, height: 92, borderRadius: '50%', background: p > 0.5 ? C.primary : LOST, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}>{i + 1}</span>
          <div>{a}<div>{b}</div></div>
        </div>
      </Card>
    );
  };
  const s = (a: number, c: React.ReactNode, col?: string) => <span style={{ opacity: vis(f, a), color: col }}>{c}</span>;
  const obj: P2[] = [[1420, 721], [1560, 721], [1700, 721]];
  return (
    <>
      {row(0, s(w(0, 'what'), <>What decides <span style={{ color: PUR }}>one object</span>?</>), s(w(0, 'count'), 'Count that instead.', DKG))}
      {row(1, s(w(1, 'check'), 'Does it match both ways?'), s(w(2, 'two counts'), <><To /> same count</>, DKG))}
      {row(2, s(w(3, 'each'), 'Each counted equally often?'), s(w(3, 'divide'), <><To /> divide by that number</>, DKG))}
      <Svg>
        {/* 1: something small decides the big thing */}
        <g opacity={vis(f, w(0, 'what'))}>
          <rect x={1510} y={171} width={140} height={140} rx={30} fill={PUR_T} stroke={PUR} strokeWidth={8} />
          <Dot p={[1580, 241]} r={26 * ease(f, w(0, 'decides'), 8) * (1 + 0.45 * bump(f, w(0, 'count'), 26))} />
        </g>
        {/* 2: the match line. purple = object, green = easy thing */}
        <g opacity={vis(f, w(1, 'match') - 6)}>
          <rect x={1330} y={446} width={70} height={70} rx={16} fill={PUR} />
          <Dot p={[1765, 481]} r={36} />
        </g>
        <Match a={[1715, 481]} b={[1412, 481]} go={w(1, 'each easy')} back={w(1, 'each object')} badge={w(2, 'perfect')} />
        {/* 3: every object carries the same badge */}
        {obj.map((p, i) => <rect key={i} x={p[0] - 45} y={p[1] - 35} width={90} height={90} rx={18} fill={PUR} opacity={vis(f, w(3, 'object') + 4 * i)} />)}
        {obj.map((p, i) => <Stamp key={i} p={[p[0] + 38, p[1] - 42]} n={3} t={w(3, 'same') + 3 * i} r={34} />)}
      </Svg>
    </>
  );
};

// ---------- demo
/** Where edge e carries its marks: off the middle on the back edges, so no two marks touch. */
const spot = ([a, b]: [number, number]) => lerp(CUBE[a], CUBE[b], a >= 4 ? (a === 4 && b === 5 ? 0.5 : a === 4 ? 0.65 : a === 5 ? 0.35 : 0.72) : 0.5);
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const [, L1, L2, L3, L4, L5, L6] = scene.lines.map((l) => l.from);
  const tS = w(1, 'the losers', 1);
  const out = ease(f, w(0, 'goes home'), 24);
  const face = (i: number) => L5 + 9 + 17 * i; // face i starts; its 4 edges take 14 frames
  const done = range(6).filter((i) => f >= face(i) + 14).length;
  const E: [number, number] = [1, 2]; // the edge that blinks: front and right face
  const two = [w(6, 'on two'), w(6, 'faces')];
  const tTw = w(6, 'twice');
  const cube = vis(f, L4);
  const tint = (i: number) => bump(f, face(i) - 2, 22) + (i === 0 ? vis(f, two[0], tTw + 26) : i === 5 ? vis(f, two[1], tTw + 26) : 0);
  return (
    <>
      <T x={960} y={150} s={68} c o={vis(f, w(0, 'tournament') - 10, L1 - 4)}><span style={{ opacity: vis(f, w(0, 'one hundred')) }}>100 players</span></T>
      <T x={620} y={700} s={56} o={vis(f, w(0, 'one on'), L1 - 4)} c>one on one</T>
      <T x={1300} y={700} s={56} o={vis(f, w(0, 'no ties'), L1 - 4)} c>no ties</T>
      <T x={960} y={140} s={80} c o={vis(f, w(1, 'count'), L2 - 4)}>Count the <Strike at={w(1, 'games') + 8}><span style={{ color: PUR }}>games</span></Strike> <span style={{ color: DKG, opacity: vis(f, tS) }}>losers!</span></T>
      <T x={560} y={150} s={64} c o={vis(f, w(2, 'every game'), L3 - 4)}><span style={{ color: PUR }}>1 game</span><span style={{ opacity: vis(f, w(2, 'one loser')) }}> <To /> <span style={{ color: DKG }}>1 loser</span></span></T>
      <T x={1360} y={150} s={64} c o={vis(f, w(2, 'every loser'), L3 - 4)}><span style={{ color: DKG }}>1 loser</span><span style={{ opacity: vis(f, w(2, 'one game')) }}> <To /> <span style={{ color: PUR }}>1 game</span></span></T>
      <T x={960} y={150} s={60} c o={vis(f, w(3, 'loses'), L4 - 6)}>each loser: <span style={{ color: PUR }}>one lost game</span></T>
      <Svg>
        <Players o={vis(f, -9, L2 - 4)} />
        <g opacity={vis(f, w(0, 'one on'), L1 - 4)}>
          <Dot p={[870, 735]} r={36} />
          <Lb x={960} y={735} s={48}>vs</Lb>
          <circle cx={1050 + 90 * out} cy={735} r={36} fill={mix(ease(f, w(0, 'the loser'), 8), GRN, LOST)} stroke="#fff" strokeWidth={4} opacity={1 - out} />
        </g>
        <g opacity={vis(f, L2, L3 - 4)}>
          {range(3).map((i) => (
            <g key={i}>
              <g opacity={vis(f, L2 + 4 * i)}><rect x={380} y={300 + 165 * i} width={260} height={110} rx={26} fill={PUR} /><Lb x={510} y={355 + 165 * i} s={56} col="#fff">{`game ${i + 1}`}</Lb></g>
              <g opacity={vis(f, w(2, 'one loser') + 9 * i)}><Dot p={[1330, 355 + 165 * i]} r={46} /><Lb x={1500} y={355 + 165 * i} s={52} col={DKG}>its loser</Lb></g>
              <Match a={[655, 355 + 165 * i]} b={[1270, 355 + 165 * i]} go={w(2, 'has') + 9 * i} back={w(2, 'loser lost') + 10 * i} badge={w(2, 'a perfect') + 5 * i} />
            </g>
          ))}
        </g>
        <Players a={L3 + 6} b={w(3, 'the champion') - 4} crown={w(3, 'champion')} ring o={vis(f, L3 - 2, L4 - 6)} />
        <g opacity={cube}>
          {FACES.map((q, i) => { const o = Math.min(1, tint(i)); return o <= 0 ? null : <path key={i} d={path(q.map((v) => CUBE[v]))} fill={i === 5 && f > L6 ? '#7fe0bb' : GRN} opacity={0.42 * o} />; })}
          {CUBE_E.map(([a, b]) => <Ln key={`${a}${b}`} a={CUBE[a]} b={CUBE[b]} w={9} col={PUR} dash={a === 7 || b === 7 ? '16 15' : undefined} />)}
          {FACES.map((q, i) => f < face(i) || f > face(i) + 26 ? null : q.map((v, j) => <Ln key={`${i}${j}`} a={CUBE[v]} b={CUBE[q[(j + 1) % 4]]} p={ease(f, face(i) + 3.5 * j, 4)} col={GRN} w={15} o={1 - ease(f, face(i) + 18, 8)} />))}
          <Ln a={CUBE[1]} b={CUBE[2]} w={20} col={PUR} o={vis(f, w(6, 'each'), tTw + 30)} />
          {/* one green mark each time an edge is counted: two marks on every edge */}
          {f < tTw + 6 && CUBE_E.map((e) => {
            const [m, u] = [spot(e), lerp(CUBE[e[0]], CUBE[e[1]], 1)];
            const l = Math.hypot(u[0] - CUBE[e[0]][0], u[1] - CUBE[e[0]][1]);
            const d: P2 = [(u[0] - CUBE[e[0]][0]) / l, (u[1] - CUBE[e[0]][1]) / l];
            return facesOf(e).map((k, j) => {
              const side = j ? 17 : -17;
              const hot = e[0] === E[0] && e[1] === E[1] ? 0.8 * bump(f, two[j], 20) : 0;
              return <Dot key={`${e}${k}`} p={[m[0] + side * d[0], m[1] + side * d[1]]} r={14 * ease(f, face(k) + 12, 6) * (1 + hot)} />;
            });
          })}
          {CUBE_E.map((e) => <Stamp key={`${e}`} p={spot(e)} n={2} t={tTw} r={29} />)}
        </g>
      </Svg>
      <Eq x={960} y={640} s={72} c out={L4 - 6} ps={[['100', w(3, 'everyone')], ['-1', w(3, 'champion')], ['=99', w(3, 'ninety nine')], [<span key="a" style={{ color: DKG }}>losers</span>, w(3, 'losers')]]} />
      <T x={960} y={745} s={72} c col={PUR} o={vis(f, w(3, 'so ninety', 1), L4 - 6)}>99 games!</T>
      <T x={1080} y={190} s={64} o={vis(f, w(4, 'how'))}>How many <span style={{ color: PUR }}>edges</span>?</T>
      <T x={1080} y={300} s={56} col={DKG} o={vis(f, w(4, 'count'), L5 - 2)}>count face by face</T>
      <T x={1080} y={300} s={56} col={DKG} o={vis(f, L5 + 2)}>6 faces<span style={{ opacity: vis(f, w(5, 'four edges')) }}>, 4 edges each</span></T>
      <T x={630} y={720} s={60} c col={DKG} o={vis(f, face(0) + 14, w(6, 'twenty four') - 10)}>counted: {4 * Math.max(1, done)}</T>
      <Eq x={1080} y={410} s={72} ps={[['6', w(5, 'six times')], ['\\times 4', w(5, 'times four')], ['=24', w(5, 'twenty four')]]} />
      <T x={1080} y={530} s={56} o={vis(f, w(6, 'we counted'))}>each edge counted twice</T>
      <Eq x={1080} y={640} s={72} ps={[['24', w(6, 'twenty four')], ['\\div 2', w(6, 'over')], ['=12', w(6, 'twelve'), DKG], [<span key="a">edges!</span>, w(6, 'edges'), PUR]]} />
      <Chime at={w(3, 'so ninety', 1) + 30} v={0.2} />
      <Chime at={w(6, 'edges') + 14} v={0.2} />
    </>
  );
};

// ---------- why it's safe
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = wordsOf(scene);
  const L1 = scene.lines[1].from;
  const y = (i: number) => 275 + 84 * i;
  const pt = (i: number): P2 => [1190 + 225 * (i % 3), 330 + 200 * Math.floor(i / 3)];
  return (
    <>
      <Card x={80} y={130} w={850} h={705} pad="16px 40px" s={60}><b style={{ fontWeight: 900 }}>Why is matching safe?</b></Card>
      <Card x={990} y={130} w={850} h={705} pad="16px 40px" s={60} o={vis(f, L1)}><b style={{ fontWeight: 900 }}>When is dividing safe?</b></Card>
      <Svg>
        {range(5).map((i) => (
          <g key={i}>
            <rect x={200} y={y(i) - 29} width={58} height={58} rx={14} fill={PUR} />
            <Dot p={[750, y(i)]} r={32 * (1 + 0.3 * bump(f, w(0, 'counted') + 5 * i, 16))} />
            <Match a={[710, y(i)]} b={[272, y(i)]} go={w(0, 'matching') + 9 * i} back={w(0, 'nothing is counted') + 5 * i} />
          </g>
        ))}
        {range(6).map((i) => (
          <g key={i} opacity={vis(f, L1 + 14 + 3 * i)}>
            <rect x={pt(i)[0] - 55} y={pt(i)[1] - 55} width={110} height={110} rx={22} fill={PUR} />
            <Stamp p={[pt(i)[0] + 52, pt(i)[1] - 50]} n={3} t={w(1, 'every') + 11 * i} r={36} />
          </g>
        ))}
      </Svg>
      <T x={300} y={670} s={50} c o={vis(f, w(0, 'missed'))}>none missed</T>
      <T x={690} y={670} s={50} c o={vis(f, w(0, 'twice'))}>none twice</T>
      <T x={505} y={745} s={58} c col={DKG} o={vis(f, w(0, 'equal'))}>counts are equal</T>
      <T x={1415} y={670} s={50} c o={vis(f, w(1, 'counted'))}>every one counted 3 times</T>
      <T x={1415} y={745} s={58} c col={DKG} o={vis(f, w(1, 'equally'))}>all equal <To /> divide by 3</T>
    </>
  );
};
