import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Mark } from '../../lib/ui';
import {
  ARROW, Card, Chime, Chip, ChoiceRow, Dot, Eq, FixedCoins, type G, Lab, ONE, type P, P1, P2, PATH, PathLine, PT, R3, ROLL, ROLL_EDGE, Rolling, SLUG, Svg, Say, TICK, Tag,
  TRI, TWO, X, Y, arcPath, lin, pos, rad,
} from './parts';
import WORDS from './words.json';

export { SLUG };

const AMB = C.amber;
const RED = C.red;
const INF = 1e9;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of a spoken phrase in line i (words.json); throws when it is not there. */
const wf = (s: Scene, i: number, phrase: string) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(' ');
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

const G1: G = { ox: 540, oy: 500, k: 100 }; // one coin
const G2: G = { ox: 500, oy: 500, k: 100 }; // the pair
const GQ: G = { ox: 1500, oy: 390, k: 75 }; // beside the question card
const GT: G = { ox: 500, oy: 572, k: 85 }; // triangle of coins
const S: P = [0, R3];
const S_: P = [0, -R3];
const START: P = [-1, 2];
const poly = (g: G, pts: P[]) => pts.map(([x, y]) => `${X(g, x)},${Y(g, y)}`).join(' ');

/** A struck-through wrong idea. */
const Strike: React.FC<{ x: number; y: number; start: number; strike: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, strike, end, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  const s = ease(f, strike, 12);
  return (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, color: s > 0.5 ? RED : C.ink }}>
      {children}
      <div style={{ position: 'absolute', left: -4, top: '52%', height: 7, borderRadius: 4, background: RED, width: `${s * 103}%` }} />
    </div>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ marks?: number[] }> = ({ marks = [INF, INF, INF] }) => {
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <Card x={40} y={140} w={1130} start={0} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.36, whiteSpace: 'nowrap' }}>
      {/* fixed line breaks: the highlights turn bold and would re-wrap the card mid-scene */}
      Two equal coins lie touching on a table and
      <br />
      are {mk(marks[0], 'held fixed')}. A third equal coin rolls {mk(marks[1], <>without<br />slipping</>)} all the way around the outside of the
      <br />
      pair, staying in contact with them, until it is
      <br />
      back where it started. {mk(marks[2], <>Through how many<br />degrees does the rolling coin turn?</>)}
    </Card>
  );
};
/** The bank figure: the pair, the third coin on top of the left one. No path, no arrow. */
const BankFig: React.FC<{ g: G; o?: (i: number) => number; drop?: number; wob?: number; children?: React.ReactNode }> = ({ g, o, drop = 1, wob = 0, children }) => (
  <Svg>
    <FixedCoins g={g} o={o} />
    <Rolling g={g} p={P2} sw={0} at={[START[0] + wob, START[1] + (1 - drop) * 0.8]} arrow={false} o={drop} />
    {children}
  </Svg>
);
const PauseWrap: React.FC<{ scene: Scene; x: number; y: number; k: number }> = ({ scene, x, y, k }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${x}px ${y}px`, transform: `scale(${k})` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

const RULE = 'turn = 2 × sweep';
const RuleChip: React.FC<{ start: number }> = ({ start }) => <Tag x={1020} y={106} start={start} color={C.violet}>{RULE}</Tag>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ask = wf(scene, 0, 'spin');
  const wob = 0.06 * Math.sin(f / 7);
  const p = ease(f, wf(scene, 0, 'how many'), 12);
  return (
    <Bg>
      <BankFig g={G2} wob={wob} />
      <Say x={1020} y={300} start={wf(scene, 0, 'rolls')} size={84}>around 2 coins</Say>
      <Say x={1020} y={430} start={wf(scene, 0, 'how many')} size={96} color={C.violet}>how many spins?</Say>
      {p > 0 && (
        <div style={{ position: 'absolute', left: X(G2, 0.4), top: Y(G2, 3.3), fontSize: 150, fontWeight: 900, color: ARROW, opacity: ease(f, ask, 8), transform: `scale(${0.8 + 0.2 * ease(f, ask, 8)})` }}>?</div>
      )}
    </Bg>
  );
};

// ---------- question / asked / try ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const drop = ease(f, wf(scene, 1, 'third'), 16);
  const hint = ease(f, wf(scene, 1, 'all the'), 24);
  return (
    <Bg>
      <BankFig g={GQ} o={(i) => ease(f, 2 + i * 8, 10)} drop={drop}>
        {hint > 0 && (
          <g>
            <path d={arcPath(GQ, -1, 2, 1.35, 140, 30, hint)} fill="none" stroke={ARROW} strokeWidth={9} strokeLinecap="round" />
            <polygon points="0,-18 34,0 0,18" fill={ARROW} opacity={ease(f, wf(scene, 1, 'all the') + 20, 8)} transform={`translate(${X(GQ, -1 + 1.35 * Math.cos(rad(30)))} ${Y(GQ, 2 + 1.35 * Math.sin(rad(30)))}) rotate(60)`} />
          </g>
        )}
      </BankFig>
      <Tag x={GQ.ox - 95} y={Y(GQ, -1.5)} start={wf(scene, 0, 'held')} color={C.ink}>fixed</Tag>
      <QCard marks={[wf(scene, 0, 'held'), wf(scene, 1, 'without'), wf(scene, 2, 'through')]} />
      <ChoiceRow x={60} y={720} start={0} pulse={wf(scene, 2, 'choices')} />
    </Bg>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <BankFig g={GQ} />
    <QCard marks={[INF, INF, 4]} />
    <ChoiceRow x={60} y={720} start={0} />
    <Card x={1230} y={500} w={560} start={wf(scene, 0, 'total')} color={C.primary}>
      <div style={{ fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', textAlign: 'center' }}>total turn = ?°</div>
    </Card>
  </Bg>
);
const TQ: G = { ox: 1500, oy: 340, k: 62 };
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <BankFig g={TQ} />
    <QCard />
    <ChoiceRow x={60} y={720} start={0} />
    <PauseWrap scene={scene} x={1500} y={665} k={0.64} />
  </Bg>
);

// ---------- warmup ----------
const Warmup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = f < at(scene, 2, 0) ? lin(f, wf(scene, 1, 'roll'), wf(scene, 1, 'bottom') + 8, 0, 180) : lin(f, at(scene, 3, 0), wf(scene, 3, 'twice'), 180, 360);
  const ghost = ease(f, wf(scene, 2, 'straight'), 14) * 0.5 * (1 - ease(f, wf(scene, 3, 'twice') - 14, 12));
  const rule = wf(scene, 6, 'doubles');
  const pr = ease(f, rule, 12);
  return (
    <Bg>
      <Svg>
        <FixedCoins g={G1} at={ONE} />
        <PathLine g={G1} path={P1} dashed width={6} o={0.6 * ease(f, wf(scene, 1, 'roll'), 12)} />
        <Rolling g={G1} p={P1} sw={0} o={ghost} />
        <Rolling g={G1} p={P1} sw={sw} o={ease(f, wf(scene, 0, 'one coin'), 10)} arrow={f >= wf(scene, 0, 'arrow')} />
      </Svg>
      <Tag x={1000} y={230} start={wf(scene, 2, 'one full')} end={at(scene, 3, 0)} color={C.violet} size={56}>1 full turn</Tag>
      <Tag x={1000} y={340} start={wf(scene, 2, 'half')} end={at(scene, 3, 0)} size={56}>½ trip</Tag>
      <Say x={1000} y={260} start={wf(scene, 3, 'twice')} end={at(scene, 4, 0)} size={96} color={C.violet}>2 turns</Say>
      <Say x={1000} y={380} start={wf(scene, 3, 'seven')} end={at(scene, 4, 0)} size={96}>= 720°</Say>
      <Card x={1000} y={150} w={820} start={wf(scene, 4, 'rolling')} style={{ fontSize: 50, fontWeight: 800 }}>
        rolling along the edge
        <span style={{ ...fadeUp(f, wf(scene, 5, 'turns')), display: 'block', color: C.primary, fontSize: 56 }}>+1° per 1°</span>
      </Card>
      <Card x={1000} y={350} w={820} start={wf(scene, 4, 'being')} style={{ fontSize: 50, fontWeight: 800 }}>
        carried around the coin
        <span style={{ ...fadeUp(f, wf(scene, 5, 'exactly')), display: 'block', color: C.primary, fontSize: 56 }}>+1° per 1°</span>
      </Card>
      <Tag x={1000} y={775} start={wf(scene, 6, 'sweep')} color={C.violet}>sweep = how far the center swings</Tag>
      {pr > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 590, width: 820, boxSizing: 'border-box', background: C.card, border: `7px solid ${C.green}`, borderRadius: 28, padding: '22px 30px', fontSize: 84, fontWeight: 900, textAlign: 'center', opacity: pr, transform: `scale(${0.8 + 0.2 * pr})`, boxShadow: '0 10px 30px rgba(33,196,93,0.25)' }}>
          {RULE}
        </div>
      )}
    </Bg>
  );
};

// ---------- row ----------
const Row: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const rollIn = ease(f, wf(scene, 0, 'call'), 12) * (1 - ease(f, t1, 10));
  const circ = ease(f, t1 + 2, 16);
  const outline = ease(f, wf(scene, 1, 'arcs'), 34);
  const tri = ease(f, wf(scene, 2, 'three centers'), 16);
  const sides = wf(scene, 2, 'sides');
  const T30: P = [1 + 2 * Math.cos(rad(30)), 1];
  return (
    <Bg>
      <Svg>
        <FixedCoins g={G2} />
        {TWO.map(([x, y], i) => (
          <circle key={i} cx={X(G2, x)} cy={Y(G2, y)} r={2 * G2.k} fill="none" stroke={PATH} strokeWidth={5} strokeDasharray="10 10" opacity={circ * 0.4 * (1 - 0.6 * outline)} />
        ))}
        <PathLine g={G2} path={P2} s1={P2.total * outline} width={13} />
        <g opacity={rollIn}>
          <Rolling g={G2} p={P2} sw={0} at={T30} arrow={false} />
          <line x1={X(G2, 1)} y1={Y(G2, 0)} x2={X(G2, T30[0])} y2={Y(G2, T30[1])} stroke={ARROW} strokeWidth={8} strokeLinecap="round" />
          <Dot g={G2} x={1} y={0} r={8} />
          <Dot g={G2} x={T30[0]} y={T30[1]} r={8} />
        </g>
        <polygon points={poly(G2, [TWO[0], TWO[1], S])} fill={C.violetSoft} stroke={ARROW} strokeWidth={8} strokeLinejoin="round" opacity={tri} />
        {[TWO[0], TWO[1], S].map(([x, y], i) => (
          <Dot key={i} g={G2} x={x} y={y} r={13} o={tri} />
        ))}
        <Rolling g={G2} p={P2} sw={0} at={S} arrow={false} o={ease(f, at(scene, 3, 0) + 4, 12)} />
      </Svg>
      <Lab x={X(G2, 2.5)} y={Y(G2, -0.45)} start={wf(scene, 0, 'one plus')} end={t1} size={56} bg>1 + 1 = 2</Lab>
      <Tag x={1000} y={300} start={wf(scene, 1, 'radius')} color={PATH} size={52}>radius 2</Tag>
      <Lab x={X(G2, 0)} y={Y(G2, -0.34)} start={sides} size={52} bg color={ARROW}>2</Lab>
      <Lab x={X(G2, -0.74)} y={Y(G2, 0.98)} start={sides + 5} size={52} bg color={ARROW}>2</Lab>
      <Lab x={X(G2, 0.74)} y={Y(G2, 0.98)} start={sides + 10} size={52} bg color={ARROW}>2</Lab>
      <Tag x={1000} y={520} start={wf(scene, 3, 'partners')} color={C.violet} size={52}>switch: no turning here</Tag>
      <RuleChip start={at(scene, 0, 0.1)} />
    </Bg>
  );
};

// ---------- sweep ----------
const RX = 1020;
const ArcHi: React.FC<{ i: number; start: number; next: number }> = ({ i, start, next }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 22);
  if (p <= 0) return null;
  const seg = P2.segs[i];
  const cur = f < next;
  return <PathLine g={G2} path={P2} s0={seg.s0} s1={seg.s0 + seg.len * p} color={cur ? AMB : PATH} width={cur ? 22 : 15} />;
};
const Wedge: React.FC<{ g: G; c: P; a0: number; a1: number; o: number; fill?: string; r?: number }> = ({ g, c, a0, a1, o, fill = C.violetSoft, r = 0.5 }) => (
  <path d={arcPath(g, c[0], c[1], r, a0, a1, 1, true)} fill={fill} stroke={ARROW} strokeWidth={4} opacity={o} />
);
const Tri: React.FC<{ g: G; pts: P[]; o: number }> = ({ g, pts, o }) => (
  <polygon points={poly(g, pts)} fill="none" stroke={ARROW} strokeWidth={6} strokeLinejoin="round" strokeDasharray="14 9" opacity={o} />
);
const Sweep: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const [L, R] = TWO;
  const tri = ease(f, wf(scene, 0, 'corner'), 16) * (1 - 0.6 * ease(f, t(2, 0), 10)) * (1 - ease(f, t(3, 0), 10));
  const triR = ease(f, wf(scene, 2, 'right'), 14) * (1 - ease(f, t(3, 0), 10));
  const answer = wf(scene, 5, 'nine');
  const roll = lin(f, t(4, 0), answer, 0, P2.total);
  const rolling = ease(f, t(4, 0), 8);
  return (
    <Bg>
      <Svg>
        <FixedCoins g={G2} />
        <PathLine g={G2} path={P2} dashed width={7} o={0.55} />
        <Tri g={G2} pts={[L, R, S]} o={tri} />
        <Tri g={G2} pts={[L, R, S_]} o={tri} />
        <Wedge g={G2} c={L} a0={0} a1={60} o={tri} />
        <Wedge g={G2} c={L} a0={0} a1={-60} o={tri} />
        <Wedge g={G2} c={R} a0={180} a1={120} o={triR} />
        <Wedge g={G2} c={R} a0={180} a1={240} o={triR} />
        {/* left coin: its 240° is two pieces of the trip, 30° at the start and 210° at the end */}
        <ArcHi i={2} start={wf(scene, 1, 'sweeps')} next={t(2, 0)} />
        <ArcHi i={0} start={wf(scene, 1, 'sweeps')} next={t(2, 0)} />
        <ArcHi i={1} start={wf(scene, 2, 'right')} next={t(3, 0)} />
        <g opacity={rolling}>
          <PathLine g={G2} path={P2} s1={roll} width={8} color={ARROW} o={0.6} />
          <Rolling g={G2} p={P2} sw={roll} />
        </g>
      </Svg>
      <Lab x={X(G2, 0.05)} y={Y(G2, 0.5)} start={wf(scene, 0, 'sixty above')} end={t(2, 0)} size={48} bg color={ARROW}>60°</Lab>
      <Lab x={X(G2, 0.05)} y={Y(G2, -0.5)} start={wf(scene, 0, 'below')} end={t(2, 0)} size={48} bg color={ARROW}>60°</Lab>
      <RuleChip start={0} />
      <Say x={RX} y={220} start={wf(scene, 1, 'three')} size={48} color={C.muted}>left</Say>
      <Eq x={RX + 190} y={205} start={wf(scene, 1, 'three')} tex={'360^\\circ - 120^\\circ = 240^\\circ'} size={60} />
      <Say x={RX} y={335} start={wf(scene, 2, 'two')} size={48} color={C.muted}>right</Say>
      <Eq x={RX + 190} y={320} start={wf(scene, 2, 'two')} tex={'240^\\circ'} size={60} />
      <Say x={RX} y={450} start={wf(scene, 3, 'total')} size={48} color={C.muted}>total</Say>
      <Eq x={RX + 190} y={435} start={wf(scene, 3, 'four')} tex={'240^\\circ + 240^\\circ = 480^\\circ'} size={60} />
      <Say x={RX} y={575} start={wf(scene, 4, 'double')} size={48} color={C.muted}>turn</Say>
      <Eq x={RX + 190} y={558} start={wf(scene, 4, 'double')} tex={'2 \\times 480^\\circ'} size={64} />
      <Eq x={RX + 500} y={558} start={answer} tex={'= 960^\\circ'} size={64} color={C.green} />
      <Chip x={RX + 190} y={690} start={wf(scene, 5, 'choice')}>D 960°</Chip>
      <Chime at={wf(scene, 5, 'choice')} />
    </Bg>
  );
};

// ---------- center (solution 2) ----------
const ROAD: G = { ox: 330, oy: 470, k: 90 };
const BOX = { x: 800, y: 360, w: 360, h: 200, r: 70 };
const boxPos = (u: number): { x: number; y: number; ph: number } => {
  const { x, y, w, h, r } = BOX;
  const q = (Math.PI * r) / 2;
  const segs: { len: number; at: (d: number) => [number, number] }[] = [
    { len: w, at: (d) => [x + d, y - r] },
    { len: q, at: (d) => [x + w + r * Math.sin(d / r), y - r * Math.cos(d / r)] },
    { len: h, at: (d) => [x + w + r, y + d] },
    { len: q, at: (d) => [x + w + r * Math.cos(d / r), y + h + r * Math.sin(d / r)] },
    { len: w, at: (d) => [x + w - d, y + h + r] },
    { len: q, at: (d) => [x - r * Math.sin(d / r), y + h + r * Math.cos(d / r)] },
    { len: h, at: (d) => [x - r, y + h - d] },
    { len: q, at: (d) => [x - r * Math.cos(d / r), y - r * Math.sin(d / r)] },
  ];
  let rest = u;
  for (const s of segs) {
    if (rest <= s.len) return { x: s.at(rest)[0], y: s.at(rest)[1], ph: (u / r) * (180 / Math.PI) };
    rest -= s.len;
  }
  const last = segs[segs.length - 1];
  return { x: last.at(last.len)[0], y: last.at(last.len)[1], ph: (u / r) * (180 / Math.PI) };
};
const BOX_LEN = 2 * (BOX.w + BOX.h) + 2 * Math.PI * BOX.r;
const boxD = (u1: number) => {
  const pts = range(Math.max(2, Math.ceil(u1 / 6)) + 1).map((i) => boxPos((u1 * i) / Math.max(2, Math.ceil(u1 / 6))));
  return 'M ' + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ');
};

const Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const fig2 = ease(f, 0, 6) * (1 - ease(f, t(1, 0), 8)) + ease(f, t(4, 0), 10) * (1 - ease(f, t(8, 0), 10));
  const road = ease(f, t(1, 0), 10) * (1 - ease(f, t(2, 0), 8));
  const fig1 = ease(f, t(2, 0), 10) * (1 - ease(f, t(4, 0), 8));
  const box = ease(f, t(8, 0), 12);
  const first = f < t(1, 0);
  const sw0 = lin(f, wf(scene, 0, 'measure'), t(1, 0) - 4, 0, P2.total);
  const dx = lin(f, wf(scene, 1, 'each'), wf(scene, 1, 'circumference') + 12, 0, 2 * Math.PI);
  const u = lin(f, t(8, 0.12), t(8, 0.96), 0, BOX_LEN);
  const bp = boxPos(u);
  const roadY = Y(ROAD, -1);
  const trailAll = ease(f, wf(scene, 4, 'sweeps'), 24);
  return (
    <Bg>
      <div style={{ position: 'absolute', inset: 0, opacity: fig2 }}>
        <Svg>
          <FixedCoins g={G2} />
          <PathLine g={G2} path={P2} dashed width={7} o={0.55} />
          <PathLine g={G2} path={P2} s1={first ? sw0 : P2.total * trailAll} color={first ? ARROW : PATH} width={first ? 9 : 16} />
          {first && <Rolling g={G2} p={P2} sw={sw0} arrow={false} />}
          {first && <Dot g={G2} x={pos(P2, sw0)[0]} y={pos(P2, sw0)[1]} r={12} />}
        </Svg>
        <Tag x={1000} y={250} start={wf(scene, 0, 'how far')} end={t(1, 0)} color={C.violet} size={52}>distance the center travels</Tag>
        <Tag x={1000} y={110} start={wf(scene, 4, 'four')} size={50} color={PATH}>480° of arcs, radius 2</Tag>
        <Eq x={1000} y={230} start={wf(scene, 5, 'thirds')} end={t(6, 0)} tex={'\\dfrac{480}{360} = \\dfrac{4}{3}'} size={60} />
        <Eq x={1000} y={420} start={wf(scene, 5, 'sixteen')} end={t(6, 0)} tex={'\\dfrac{4}{3} \\times 4\\pi = \\dfrac{16\\pi}{3}'} size={60} />
        <Eq x={1000} y={230} start={wf(scene, 6, 'eight')} end={t(7, 0)} tex={'\\dfrac{16\\pi}{3} \\div 2\\pi = \\dfrac{8}{3}\\text{ turns}'} size={60} />
        <Eq x={1000} y={420} start={wf(scene, 6, 'and two')} end={t(7, 0)} tex={'2\\dfrac{2}{3}\\text{ turns}'} size={72} color={C.green} />
        <Eq x={1000} y={230} start={wf(scene, 7, 'nine')} end={t(8, 0)} tex={'\\dfrac{8}{3} \\times 360^\\circ = 960^\\circ'} size={64} />
        <div style={{ position: 'absolute', left: 1000, top: 420, opacity: 1 - ease(f, t(8, 0), 8) }}>
          <Check x={0} y={0} start={wf(scene, 7, 'same')}><span style={{ whiteSpace: 'nowrap', fontSize: 56 }}>same answer</span></Check>
        </div>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: road }}>
        <Svg>
          <line x1={150} y1={roadY} x2={1250} y2={roadY} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <Rolling g={ROAD} p={P1} sw={0} at={[0, 0]} phi={0} o={0.35} />
          <line x1={X(ROAD, 0)} y1={Y(ROAD, 0)} x2={X(ROAD, dx)} y2={Y(ROAD, 0)} stroke={ARROW} strokeWidth={8} strokeDasharray="4 14" strokeLinecap="round" />
          <Rolling g={ROAD} p={P1} sw={0} at={[dx, 0]} phi={(dx * 180) / Math.PI} />
          <Dot g={ROAD} x={dx} y={0} r={11} />
          <path d={`M ${X(ROAD, 0)} ${roadY + 40} L ${X(ROAD, 0)} ${roadY + 62} L ${X(ROAD, 2 * Math.PI)} ${roadY + 62} L ${X(ROAD, 2 * Math.PI)} ${roadY + 40}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, wf(scene, 1, 'circumference'), 12)} />
        </Svg>
        <Say x={X(ROAD, Math.PI)} y={roadY + 80} center w={700} start={wf(scene, 1, 'two pi')} size={64} color={AMB}>
          <Tex tex={'2\\pi'} size={64} color={AMB} />
        </Say>
        <Tag x={1000} y={230} start={wf(scene, 1, 'once')} color={C.violet} size={52}>one turn</Tag>
      </div>
      <div style={{ position: 'absolute', inset: 0, opacity: fig1 }}>
        <Svg>
          <FixedCoins g={G1} at={ONE} />
          <PathLine g={G1} path={P1} width={14} s1={360 * ease(f, wf(scene, 2, 'curve'), 30)} />
          <Rolling g={G1} p={P1} sw={0} />
        </Svg>
        <Tag x={1000} y={130} start={wf(scene, 2, 'same')} end={t(3, 0)} size={50}>same rule on a curve</Tag>
        <Eq x={1000} y={200} start={wf(scene, 3, 'four')} tex={'2\\pi \\times 2 = 4\\pi'} size={60} />
        <Eq x={1000} y={320} start={wf(scene, 3, 'circumferences')} tex={'4\\pi \\div 2\\pi = 2\\text{ turns}'} size={60} />
        <div style={{ position: 'absolute', left: 1000, top: 450 }}>
          <Check x={0} y={0} start={wf(scene, 3, 'matches')}><span style={{ whiteSpace: 'nowrap', fontSize: 56 }}>it matches!</span></Check>
        </div>
      </div>
      {/* line 8: the box */}
      <div style={{ position: 'absolute', inset: 0, opacity: box }}>
        <Svg>
          <rect x={BOX.x} y={BOX.y} width={BOX.w} height={BOX.h} rx={6} fill="#d9dde3" stroke={C.ink} strokeWidth={4} />
          <path d={boxD(BOX_LEN)} fill="none" stroke={PATH} strokeWidth={8} strokeDasharray="4 14" strokeLinecap="round" />
          <path d={boxD(Math.max(1, u))} fill="none" stroke={PATH} strokeWidth={12} strokeLinecap="round" />
          <circle cx={bp.x} cy={bp.y} r={BOX.r} fill={ROLL} stroke={ROLL_EDGE} strokeWidth={4} />
          <g transform={`translate(${bp.x} ${bp.y}) rotate(${bp.ph})`}>
            <line x1={0} y1={0} x2={0} y2={-BOX.r * 0.62} stroke={ARROW} strokeWidth={6} strokeLinecap="round" />
            <polygon points={`0,${-BOX.r * 0.97} ${-BOX.r * 0.2},${-BOX.r * 0.58} ${BOX.r * 0.2},${-BOX.r * 0.58}`} fill={ARROW} />
          </g>
        </Svg>
        <Say x={960} y={165} center w={1100} start={t(8, 0.4)} size={60}>straight parts too</Say>
      </div>
    </Bg>
  );
};


// ---------- traps ----------
const CW = 880;
const CH = 330;
const CARDS = { A: [50, 135], B: [980, 135], C: [50, 490], E: [980, 490] } as const;
const TCard: React.FC<{ id: keyof typeof CARDS; start: number; out: number; head: string }> = ({ id, start, out, head }) => {
  const f = useCurrentFrame();
  const [x, y] = CARDS[id];
  const o = ease(f, start, 14) * (1 - ease(f, out, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 22, top: 10, fontSize: 52, fontWeight: 900 }}>
        <span style={{ color: RED }}>✗ </span>
        {head}
      </div>
    </div>
  );
};
const TX = (id: keyof typeof CARDS, dx: number, dy: number) => ({ x: CARDS[id][0] + dx, y: CARDS[id][1] + dy });
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = at(scene, 6, 0);
  const habit = ease(f, out + 8, 14);
  const op = (s: number) => ease(f, s, 14) * (1 - ease(f, out, 10));
  const gA: G = { ox: CARDS.A[0] + 170, oy: CARDS.A[1] + 200, k: 37 };
  const gB: G = { ox: CARDS.B[0] + 170, oy: CARDS.B[1] + 200, k: 34 };
  const gC: G = { ox: CARDS.C[0] + 170, oy: CARDS.C[1] + 200, k: 37 };
  const gE: G = { ox: CARDS.E[0] + 170, oy: CARDS.E[1] + 200, k: 40 };
  const blocked = ease(f, wf(scene, 5, 'way'), 14);
  return (
    <Bg>
      <TCard id="A" start={at(scene, 0, 0)} out={out} head="A  480°" />
      <TCard id="B" start={at(scene, 1, 0)} out={out} head="B  720°" />
      <TCard id="C" start={at(scene, 2, 0)} out={out} head="C  840°" />
      <TCard id="E" start={at(scene, 4, 0)} out={out} head="E  1440°" />
      <Svg>
        <g opacity={op(wf(scene, 0, 'sweep'))}>
          <FixedCoins g={gA} />
          <PathLine g={gA} path={P2} width={8} color={AMB} />
        </g>
        <g opacity={op(wf(scene, 1, 'pair'))}>
          <rect x={X(gB, -2)} y={Y(gB, 1)} width={4 * gB.k} height={2 * gB.k} rx={gB.k} fill="#d9dde3" stroke={C.ink} strokeWidth={3} />
          <rect x={X(gB, -4)} y={Y(gB, 3)} width={8 * gB.k} height={6 * gB.k * 0.8} rx={2.4 * gB.k} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" transform={`translate(0 ${0.6 * gB.k})`} />
        </g>
        <g opacity={op(at(scene, 2, 0.1))}>
          <FixedCoins g={gC} />
          <PathLine g={gC} path={P2} width={8} />
        </g>
        <g opacity={op(wf(scene, 4, 'loops'))}>
          <FixedCoins g={gE} />
          {TWO.map(([x, y], i) => (
            <circle key={i} cx={X(gE, x)} cy={Y(gE, y)} r={2 * gE.k} fill="none" stroke={PATH} strokeWidth={7} />
          ))}
          {/* the 120° of each loop that the other coin blocks */}
          <path d={arcPath(gE, -1, 0, 2, 60, -60)} fill="none" stroke="#b9bfca" strokeWidth={10} opacity={blocked} />
          <path d={arcPath(gE, 1, 0, 2, 120, 240)} fill="none" stroke="#b9bfca" strokeWidth={10} opacity={blocked} />
        </g>
      </Svg>
      <Say x={TX('A', 350, 0).x} y={TX('A', 0, 90).y} start={wf(scene, 0, 'sweep')} end={out} size={48}>sweep: 480°</Say>
      <Strike x={TX('A', 350, 0).x} y={TX('A', 0, 165).y} start={wf(scene, 0, 'center')} strike={wf(scene, 0, 'turns')} end={out}>turn is the sweep</Strike>
      <Say x={TX('A', 350, 0).x} y={TX('A', 0, 240).y} start={wf(scene, 0, 'twice')} end={out} size={48} color={C.violet}>turn = 2 × sweep</Say>
      <Strike x={TX('B', 350, 0).x} y={TX('B', 0, 105).y} start={wf(scene, 1, 'two turns')} strike={wf(scene, 1, 'single')} end={out}>like one coin</Strike>
      <Say x={TX('B', 350, 0).x} y={TX('B', 0, 200).y} start={wf(scene, 1, 'two turns')} end={out} size={60} color={RED}>2 turns</Say>
      <Say x={TX('C', 350, 0).x} y={TX('C', 0, 80).y} start={wf(scene, 2, 'four')} end={out} size={48}>rolling: 480°</Say>
      <Strike x={TX('C', 350, 0).x} y={TX('C', 0, 155).y} start={wf(scene, 2, 'plus')} strike={wf(scene, 3, 'each')} end={out}>one trip: 360°</Strike>
      <Say x={TX('C', 350, 0).x} y={TX('C', 0, 230).y} start={wf(scene, 3, 'carrying')} end={out} size={48} color={C.primary}>carried: 480°</Say>
      <Eq x={TX('E', 390, 0).x} y={TX('E', 0, 90).y} start={wf(scene, 4, 'seven')} end={out} tex={'2 \\times 720^\\circ'} size={56} />
      <Strike x={TX('E', 390, 0).x} y={TX('E', 0, 175).y} start={wf(scene, 4, 'loops')} strike={wf(scene, 5, 'way')} end={out}>full loops</Strike>
      <Say x={TX('E', 390, 0).x} y={TX('E', 0, 245).y} start={wf(scene, 5, 'part')} end={out} size={48} color={C.primary}>only part of each</Say>
      {habit > 0 && (
        <div style={{ position: 'absolute', left: 260, top: 210, width: 1400, boxSizing: 'border-box', background: C.card, border: `7px solid ${C.primary}`, borderRadius: 32, padding: '34px 50px', opacity: habit, transform: `translateY(${(1 - habit) * 24}px)`, boxShadow: '0 10px 30px rgba(30,40,80,0.1)' }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: C.muted, marginBottom: 20 }}>A good habit</div>
          <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.35 }}>
            <div style={{ ...fadeUp(f, wf(scene, 6, 'first')) }}>
              <span style={{ color: C.primary }}>1</span> find the sweep first
            </div>
            <div style={{ ...fadeUp(f, wf(scene, 6, 'for')) }}>
              <span style={{ color: C.primary }}>2</span> same-size coins: {RULE}
            </div>
          </div>
        </div>
      )}
    </Bg>
  );
};

// ---------- variant: a triangle of coins ----------
const TriFig: React.FC<{ fourth: number }> = ({ fourth }) => (
  <Svg>
    <FixedCoins g={GT} at={TRI} />
    <Rolling g={GT} p={PT} sw={0} arrow={false} o={fourth} />
  </Svg>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <TriFig fourth={ease(f, wf(scene, 1, 'fourth'), 14)} />
      <Say x={1000} y={240} start={wf(scene, 0, 'three')} size={80} color={C.violet}>3 coins, all touching</Say>
      <Card x={1000} y={400} w={640} start={wf(scene, 1, 'through')} color={C.primary}>
        <div style={{ fontSize: 66, fontWeight: 900 }}>total turn = ?°</div>
      </Card>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <TriFig fourth={1} />
    <Card x={900} y={130} w={940} start={0} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.36 }}>
      A 4th equal coin rolls all the way around 3 coins packed in a triangle. Through how many degrees does it turn?
    </Card>
    <PauseWrap scene={scene} x={1370} y={650} k={0.75} />
  </Bg>
);
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const [L, R, T] = TRI;
  const SR: P = [2, R3];
  const SL: P = [-2, R3];
  const tri = ease(f, wf(scene, 0, 'three'), 16) * (1 - ease(f, t(2, 0), 10));
  const side = ease(f, wf(scene, 0, 'plus'), 14) * (1 - ease(f, t(2, 0), 10));
  const free = ease(f, wf(scene, 1, 'leaves'), 22);
  const others = ease(f, wf(scene, 2, 'three'), 30);
  const answer = wf(scene, 3, 'one');
  const sw = lin(f, wf(scene, 2, 'double'), answer + 20, 0, PT.total);
  const rolling = ease(f, wf(scene, 2, 'double'), 8);
  const seg = (i: number, p: number, color: string) => <PathLine g={GT} path={PT} s0={PT.segs[i].s0} s1={PT.segs[i].s0 + PT.segs[i].len * p} color={color} width={15} />;
  return (
    <Bg>
      <Svg>
        <FixedCoins g={GT} at={TRI} />
        <PathLine g={GT} path={PT} dashed width={6} o={0.6} />
        <Tri g={GT} pts={[L, R, T]} o={tri} />
        <Tri g={GT} pts={[T, R, SR]} o={side} />
        <Tri g={GT} pts={[T, L, SL]} o={side} />
        <Wedge g={GT} c={T} a0={240} a1={300} o={tri} r={0.62} />
        <Wedge g={GT} c={T} a0={300} a1={360} o={side} r={0.62} fill="rgba(245,159,10,0.3)" />
        <Wedge g={GT} c={T} a0={180} a1={240} o={side} r={0.62} fill="rgba(245,159,10,0.3)" />
        {seg(0, free, AMB)}
        {seg(3, free, AMB)}
        {seg(1, others, AMB)}
        {seg(2, others, AMB)}
        <g opacity={rolling}>
          <PathLine g={GT} path={PT} s1={sw} width={8} color={ARROW} o={0.6} />
          <Rolling g={GT} p={PT} sw={sw} />
        </g>
      </Svg>
      <Eq x={1020} y={220} start={wf(scene, 1, 'three')} tex={'360^\\circ - 3 \\times 60^\\circ = 180^\\circ'} size={60} />
      <Eq x={1020} y={350} start={wf(scene, 2, 'five')} tex={'3 \\times 180^\\circ = 540^\\circ'} size={60} />
      <Eq x={1020} y={480} start={wf(scene, 2, 'double')} tex={'2 \\times 540^\\circ'} size={64} />
      <Eq x={1330} y={480} start={answer} tex={'= 1080^\\circ'} size={64} color={C.green} />
      <Chip x={1020} y={620} start={answer}>1080°</Chip>
      <Chime at={answer} />
    </Bg>
  );
};

// ---------- recap ----------
const RG: G = { ox: 420, oy: 480, k: 90 };
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const a = ease(f, t(0, 0.1), 14) * (1 - ease(f, t(1, 0), 10));
  const so = 1 - ease(f, t(2, 0), 10);
  const sw = lin(f, t(0, 0.2), t(0, 0.95), 0, P2.total);
  const cues = [wf(scene, 1, 'find'), wf(scene, 1, 'add'), wf(scene, 1, 'double')];
  const step = (i: number, y: number, txt: string) => (
    <Card x={880} y={y} w={960} start={cues[i]} style={{ fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <span style={{ color: C.primary, marginRight: 22 }}>{i + 1}</span>
      {txt}
    </Card>
  );
  return (
    <Bg>
      <div style={{ opacity: so }}>
        <Svg>
          <FixedCoins g={RG} />
          <PathLine g={RG} path={P2} width={8} dashed o={0.7} />
          <Rolling g={RG} p={P2} sw={sw} />
        </Svg>
        {a > 0 && (
          <div style={{ position: 'absolute', left: 900, top: 230, width: 940, opacity: a, transform: `scale(${0.9 + 0.1 * a})`, transformOrigin: '0 0' }}>
            <div style={{ fontSize: 48, fontWeight: 800, color: C.muted, marginBottom: 14 }}>coins of the same size</div>
            <div style={{ fontSize: 100, fontWeight: 900, color: C.violet }}>{RULE}</div>
          </div>
        )}
        {step(0, 170, 'find the sweep at each coin')}
        {step(1, 330, 'add them up')}
        {step(2, 490, 'double the total')}
      </div>
      <SignOff start={t(2, 0.1)} text="Keep rolling!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  warmup: Warmup,
  row: Row,
  sweep: Sweep,
  center: Center,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: the two coins, the third on top, a "?" ----------
const TG: G = { ox: 330, oy: 440, k: 130 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Count the', <span style={{ color: C.red }}>Spins</span>]}>
    <svg width={660} height={640} viewBox="0 0 660 640" style={{ overflow: 'visible' }}>
      <FixedCoins g={TG} />
      <Rolling g={TG} p={P2} sw={0} />
      <text x={X(TG, 0.6)} y={Y(TG, 1.7)} fontSize={220} fontWeight={900} fill={ARROW} fontFamily="inherit">?</text>
    </svg>
  </ThumbFrame>
);
