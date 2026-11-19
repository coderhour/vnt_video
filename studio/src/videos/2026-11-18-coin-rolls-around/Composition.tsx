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
  ARROW, Card, Chime, Chip, ChoiceRow, Coin, Dot, Eq, FixedCoins, type G, Lab, P1, P3, P5, PATH, PathLine, ROLL, ROLL_EDGE, Rolling, SLUG, Svg, Say, TICK, Tag,
  X, Y, arcPath, centers, cl, lin, pos, rad, trace,
} from './parts';

export { SLUG };

const AMB = C.amber;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const G1: G = { ox: 540, oy: 500, k: 100 };
const G3: G = { ox: 520, oy: 480, k: 95 };
const G5: G = { ox: 500, oy: 470, k: 62 };
const R3 = Math.sqrt(3);
const S1: [number, number] = [-1, R3];
const S2: [number, number] = [1, R3];
const S3: [number, number] = [-1, -R3];
const S4: [number, number] = [1, -R3];
const segOf = (cx: number, a0: number) => P3.segs.find((s) => s.cx === cx && s.a0 === a0)!;
const L_ARC = segOf(-2, -60);
const R_ARC = segOf(2, 120);
const TOP_A = P3.segs[0];
const TOP_B = P3.segs[P3.segs.length - 1];
const BOT = segOf(0, -60);
const poly = (g: G, pts: [number, number][]) => pts.map(([x, y]) => `${X(g, x)},${Y(g, y)}`).join(' ');

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; s?: number; marks?: number[]; pulse?: number; start?: number }> = ({ x, y, s = 1, marks = [9e6, 9e6, 9e6], pulse, start = 0 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 900, transformOrigin: '0 0', transform: `scale(${s})` }}>
    <Card x={0} y={0} w={900} start={start} style={{ position: 'relative', left: 0, top: 0, fontSize: 40, fontWeight: 600, lineHeight: 1.3 }}>
      Three coins, each with a radius of 1 cm, lie in a straight row, each touching the next, and are <Mark on={marks[0]}>held still</Mark>. A fourth coin of the same size rolls{' '}
      <Mark on={marks[1]}>without slipping</Mark> all the way around the outside of the row, always touching it, until it is back where it started.{' '}
      <Mark on={marks[2]}>Through how many degrees does the rolling coin turn?</Mark>
    </Card>
    <div style={{ marginTop: 22 }}>
      <ChoiceRow x={0} y={0} start={start} pulse={pulse} flow />
    </div>
  </div>
);

const PauseWrap: React.FC<{ scene: Scene; x: number; y: number; k: number }> = ({ scene, x, y, k }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${x}px ${y}px`, transform: `scale(${k})` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

const RULE = 'turn = 2 × sweep';
const RuleChip: React.FC<{ start: number }> = ({ start }) => <Tag x={1000} y={106} start={start} color={C.violet} size={42}>{RULE}</Tag>;

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const sw = lin(f, L * 0.18, L * 0.96, 0, 360);
  const turns = sw >= 359.5 ? 2 : sw >= 180 ? 1 : 0;
  return (
    <Bg>
      <Svg>
        <FixedCoins g={G1} n={1} />
        <PathLine g={G1} path={P1} dashed color={PATH} width={6} o={0.6} />
        <Rolling g={G1} p={P1} sw={sw} />
      </Svg>
      <Say x={1000} y={250} start={4} size={76}>Same size:</Say>
      <Say x={1000} y={350} start={at(scene, 0, 0.3)} size={100} color={C.violet}>spins TWICE!</Say>
      {turns > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 520, fontSize: 84, fontWeight: 900, color: C.green, transform: `scale(${1 + 0.15 * Math.max(0, 1 - ((f - L * (turns === 2 ? 0.96 : 0.57)) / 8))})`, transformOrigin: '0 50%' }}>
          turns: {turns}
        </div>
      )}
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = lin(f, at(scene, 1, 0.3), at(scene, 1, 0.97), 0, P3.total);
  return (
    <Bg>
      <Svg>
        <FixedCoins g={G3} n={3} o={(i) => ease(f, 4 + i * 6, 10)} />
        <PathLine g={G3} path={P3} s1={draw} dashed width={7} o={0.8} />
        <Rolling g={G3} p={P3} sw={0} arrow={false} o={ease(f, at(scene, 1, 0.05), 12)} />
      </Svg>
      <QCard x={980} y={110} marks={[at(scene, 0, 0.7), at(scene, 1, 0.55), at(scene, 2, 0.05)]} pulse={at(scene, 2, 0.55)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = at(scene, 1, 0);
  const pulse = 1 + 0.06 * Math.sin((f - g) / 6) * ease(f, g, 6);
  return (
    <Bg>
      <Svg>
        <FixedCoins g={G3} n={3} />
        <PathLine g={G3} path={P3} dashed width={7} o={0.7} />
        <Rolling g={G3} p={P3} sw={0} arrow={false} />
        <circle cx={X(G3, 0)} cy={Y(G3, 2)} r={G3.k * 1.3 * pulse} fill="none" stroke={ARROW} strokeWidth={6} strokeDasharray="12 10" opacity={ease(f, g + 8, 12)} />
      </Svg>
      <Tag x={1000} y={200} start={at(scene, 0, 0.25)} size={52}>all 4 coins: same size</Tag>
      <Tag x={1000} y={310} start={at(scene, 0, 0.6)} size={52}>no slipping</Tag>
      <Card x={1000} y={470} w={620} start={g + 4} color={C.primary}>
        <div style={{ fontSize: 66, fontWeight: 900 }}>total turn = ?°</div>
      </Card>
      <Tag x={X(G3, 0) - 150} y={Y(G3, 3.6)} start={g + 14} color={ARROW} size={46}>back to start</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Svg>
      <FixedCoins g={G3} n={3} />
      <PathLine g={G3} path={P3} dashed width={7} o={0.7} />
      <Rolling g={G3} p={P3} sw={0} arrow={false} />
    </Svg>
    <QCard x={960} y={110} s={0.56} />
    <PauseWrap scene={scene} x={1650} y={560} k={0.72} />
  </Bg>
);

// ---------- warmup ----------
const Warmup: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = f < at(scene, 2, 0) ? lin(f, at(scene, 1, 0.4), at(scene, 1, 0.98), 0, 180) : lin(f, at(scene, 3, 0), at(scene, 3, 0.55), 180, 360);
  const ghost = ease(f, at(scene, 2, 0.1), 14) * 0.5;
  const rule = at(scene, 6, 0.55);
  const pr = ease(f, rule, 12);
  const bump = 1 + 0.12 * Math.max(0, 1 - Math.abs(f - rule - 6) / 8);
  return (
    <Bg>
      <Svg>
        <FixedCoins g={G1} n={1} />
        <PathLine g={G1} path={P1} dashed width={6} o={0.6} />
        <Rolling g={G1} p={P1} sw={0} o={ghost} />
        <Rolling g={G1} p={P1} sw={sw} o={ease(f, 2, 10)} />
      </Svg>
      <Tag x={1000} y={230} start={at(scene, 2, 0.5)} end={at(scene, 3, 0.3)} color={C.violet} size={56}>1 full turn</Tag>
      <Tag x={1000} y={340} start={at(scene, 2, 0.8)} end={at(scene, 3, 0.3)} size={56}>½ trip</Tag>
      <Say x={1000} y={260} start={at(scene, 3, 0.3)} end={at(scene, 4, 0.1)} size={96} color={C.violet}>2 turns</Say>
      <Say x={1000} y={380} start={at(scene, 3, 0.55)} end={at(scene, 4, 0.1)} size={96} color={C.ink}>= 720°</Say>
      <Card x={1000} y={150} w={820} start={at(scene, 4, 0.2)} style={{ fontSize: 50, fontWeight: 800 }}>
        rolling along the edge
        <span style={{ ...fadeUp(f, at(scene, 5, 0.15)), display: 'block', color: C.primary, fontSize: 56 }}>+1° per 1°</span>
      </Card>
      <Card x={1000} y={350} w={820} start={at(scene, 4, 0.6)} style={{ fontSize: 50, fontWeight: 800 }}>
        carried around the coin
        <span style={{ ...fadeUp(f, at(scene, 5, 0.3)), display: 'block', color: C.primary, fontSize: 56 }}>+1° per 1°</span>
      </Card>
      <Tag x={1000} y={775} start={at(scene, 6, 0.1)} color={C.violet} size={44}>sweep = how far the center swings</Tag>
      {pr > 0 && (
        <div style={{ position: 'absolute', left: 1000, top: 590, width: 820, boxSizing: 'border-box', background: C.card, border: `7px solid ${C.green}`, borderRadius: 28, padding: '22px 30px', fontSize: 84, fontWeight: 900, textAlign: 'center', opacity: pr, transform: `scale(${(0.8 + 0.2 * pr) * bump})`, boxShadow: '0 10px 30px rgba(33,196,93,0.25)' }}>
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
  const rollIn = ease(f, 6, 12) * (1 - ease(f, t1, 10));
  const circ = ease(f, t1 + 2, 16);
  const outline = ease(f, at(scene, 1, 0.5), 30);
  const t2 = at(scene, 2, 0);
  const tri = ease(f, t2 + 4, 16);
  const dots = ease(f, at(scene, 2, 0.6), 12);
  const t3 = at(scene, 3, 0);
  const P30: [number, number] = [2 + 2 * Math.cos(rad(30)), 1];
  const mid: [number, number] = [(2 + P30[0]) / 2, 0.5];
  return (
    <Bg>
      <Svg>
        <FixedCoins g={G3} n={3} />
        {/* faint circles of radius 2 */}
        {centers(3).map((c, i) => (
          <circle key={i} cx={X(G3, c)} cy={Y(G3, 0)} r={2 * G3.k} fill="none" stroke={PATH} strokeWidth={5} strokeDasharray="10 10" opacity={circ * 0.4 * (1 - 0.5 * outline)} />
        ))}
        <PathLine g={G3} path={P3} s1={P3.total * outline} width={14} />
        {/* line 0: touching the right coin */}
        <g opacity={rollIn}>
          <Rolling g={G3} p={P3} sw={0} at={P30} arrow={false} />
          <line x1={X(G3, 2)} y1={Y(G3, 0)} x2={X(G3, P30[0])} y2={Y(G3, P30[1])} stroke={ARROW} strokeWidth={8} strokeLinecap="round" />
          <Dot g={G3} x={2} y={0} r={8} />
          <Dot g={G3} x={P30[0]} y={P30[1]} r={8} />
        </g>
        {/* line 2: equilateral triangle */}
        <polygon points={poly(G3, [[-2, 0], [0, 0], S1])} fill={C.violetSoft} stroke={ARROW} strokeWidth={8} strokeLinejoin="round" opacity={tri} />
        {[S1, S2, S3, S4].map((s, i) => (
          <Dot key={i} g={G3} x={s[0]} y={s[1]} r={13} o={i === 0 ? tri : dots} />
        ))}
        {/* line 3: the coin at a switch */}
        <Rolling g={G3} p={P3} sw={0} at={S1} arrow={false} o={ease(f, t3 + 4, 12)} />
      </Svg>
      <Lab x={X(G3, 3.6)} y={Y(G3, -0.4)} start={8} end={t1} size={50} bg>1 + 1 = 2</Lab>
      <Tag x={1000} y={300} start={t1 + 10} color={PATH} size={52}>radius 2</Tag>
      <Lab x={X(G3, -1)} y={Y(G3, -0.3)} start={t2 + 8} size={52} bg color={ARROW}>2</Lab>
      <Lab x={X(G3, -1.78)} y={Y(G3, 1.12)} start={t2 + 14} size={52} bg color={ARROW}>2</Lab>
      <Lab x={X(G3, -0.24)} y={Y(G3, 1.12)} start={t2 + 20} size={52} bg color={ARROW}>2</Lab>
      <Tag x={1000} y={520} start={at(scene, 3, 0.25)} color={C.violet} size={52}>switch: no turning</Tag>
      <RuleChip start={at(scene, 0, 0.1)} />
    </Bg>
  );
};

// ---------- sweep ----------
const RX = 1000;
const RowEq: React.FC<{ y: number; start: number; end?: number; label: string; tex: string }> = ({ y, start, end, label, tex }) => (
  <>
    <Say x={RX} y={y + 20} start={start} end={end} size={38} color={C.muted}>{label}</Say>
    <Eq x={RX + 190} y={y} start={start} end={end} tex={tex} size={56} />
  </>
);
const ArcHi: React.FC<{ seg: { s0: number; len: number }; start: number; next: number }> = ({ seg, start, next }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 22);
  if (p <= 0) return null;
  const cur = f < next;
  return <PathLine g={G3} path={P3} s0={seg.s0} s1={seg.s0 + seg.len * p} color={cur ? AMB : PATH} width={cur ? 24 : 16} />;
};
const Wedge: React.FC<{ cx: number; cy: number; a0: number; a1: number; o: number; fill?: string }> = ({ cx, cy, a0, a1, o, fill = C.violetSoft }) => (
  <path d={arcPath(G3, cx, cy, 0.7, a0, a1, 1, true)} fill={fill} stroke={ARROW} strokeWidth={4} opacity={o} />
);
const Tri: React.FC<{ pts: [number, number][]; o: number }> = ({ pts, o }) => (
  <polygon points={poly(G3, pts)} fill="none" stroke={ARROW} strokeWidth={6} strokeLinejoin="round" strokeDasharray="14 9" opacity={o} />
);
const Sweep: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const triL = ease(f, t(0, 0.2), 16) * (1 - 0.6 * ease(f, t(2, 0), 10));
  const triR = ease(f, t(2, 0.1), 14) * (1 - ease(f, t(3, 0), 10));
  const triM = ease(f, t(3, 0.05), 14) * (1 - ease(f, t(4, 0), 10));
  const roll = lin(f, t(6, 0.04), t(6, 0.9), 0, P3.total);
  const rolling = ease(f, t(6, 0.0), 8);
  const gap = ease(f, t(3, 0.6), 18);
  const all = ease(f, t(5, 0.15), 20);
  return (
    <Bg>
      <Svg>
        <FixedCoins g={G3} n={3} />
        <PathLine g={G3} path={P3} dashed width={7} o={0.55} />
        {/* left coin */}
        <Tri pts={[[-2, 0], [0, 0], S1]} o={triL} />
        <Tri pts={[[-2, 0], [0, 0], S3]} o={triL} />
        <Wedge cx={-2} cy={0} a0={0} a1={60} o={triL} />
        <Wedge cx={-2} cy={0} a0={0} a1={-60} o={triL} />
        {/* right coin */}
        <Tri pts={[[2, 0], [0, 0], S2]} o={triR * 0.9} />
        <Tri pts={[[2, 0], [0, 0], S4]} o={triR * 0.9} />
        <Wedge cx={2} cy={0} a0={180} a1={120} o={triR} />
        <Wedge cx={2} cy={0} a0={180} a1={240} o={triR} />
        {/* middle coin: two 60 degree wedges, gap between them */}
        <Tri pts={[[-2, 0], [0, 0], S1]} o={triM} />
        <Tri pts={[[2, 0], [0, 0], S2]} o={triM} />
        <Wedge cx={0} cy={0} a0={180} a1={120} o={triM} />
        <Wedge cx={0} cy={0} a0={0} a1={60} o={triM} />
        <path d={arcPath(G3, 0, 0, 0.7, 120, 60, 1, true)} fill="rgba(245,159,10,0.35)" stroke={AMB} strokeWidth={4} opacity={gap * (1 - ease(f, t(4, 0), 10))} />
        {/* line 4: mirrored below the middle coin */}
        <path d={arcPath(G3, 0, 0, 0.7, 240, 300, 1, true)} fill="rgba(245,159,10,0.35)" stroke={AMB} strokeWidth={4} opacity={ease(f, t(4, 0.1), 14) * (1 - ease(f, t(5, 0), 10))} />
        <ArcHi seg={L_ARC} start={t(1, 0.35)} next={t(2, 0)} />
        <ArcHi seg={R_ARC} start={t(2, 0.2)} next={t(3, 0)} />
        <ArcHi seg={TOP_A} start={t(3, 0.55)} next={t(4, 0)} />
        <ArcHi seg={TOP_B} start={t(3, 0.55)} next={t(4, 0)} />
        <ArcHi seg={BOT} start={t(4, 0.25)} next={t(5, 0)} />
        <PathLine g={G3} path={P3} width={18} o={all * (1 - ease(f, t(6, 0), 6))} />
        <g opacity={rolling}>
          <PathLine g={G3} path={P3} s1={roll} width={8} color={ARROW} o={0.5} />
          <Rolling g={G3} p={P3} sw={roll} />
        </g>
      </Svg>
      {/* line 0: 60 degree labels at the left coin */}
      <Lab x={X(G3, -0.66)} y={Y(G3, 0.8)} start={t(0, 0.45)} end={t(2, 0)} size={48} bg color={ARROW}>60°</Lab>
      <Lab x={X(G3, -0.66)} y={Y(G3, -0.8)} start={t(0, 0.7)} end={t(2, 0)} size={48} bg color={ARROW}>60°</Lab>
      {/* line 3: the middle coin */}
      <Lab x={X(G3, -1.38)} y={Y(G3, 0.78)} start={t(3, 0.2)} end={t(4, 0)} size={48} bg color={ARROW}>60°</Lab>
      <Lab x={X(G3, 1.38)} y={Y(G3, 0.78)} start={t(3, 0.35)} end={t(4, 0)} size={48} bg color={ARROW}>60°</Lab>
      <Lab x={X(G3, 0)} y={Y(G3, 1.2)} start={t(3, 0.78)} end={t(4, 0)} size={48} bg color={AMB}>60°</Lab>
      <Lab x={X(G3, 0)} y={Y(G3, -2.8)} start={t(4, 0.5)} end={t(5, 0)} size={48} bg color={AMB}>60°</Lab>
      <RuleChip start={0} />
      <RowEq y={175} label="left" start={t(1, 0.3)} tex={'360^\\circ - 120^\\circ = 240^\\circ'} />
      <RowEq y={265} label="right" start={t(2, 0.3)} tex={'240^\\circ'} />
      <RowEq y={355} label="top" start={t(3, 0.7)} tex={'180^\\circ - 120^\\circ = 60^\\circ'} />
      <RowEq y={445} label="under" start={t(4, 0.5)} tex={'60^\\circ'} />
      <Eq x={RX} y={545} start={t(5, 0.45)} size={48} tex={'240^\\circ + 240^\\circ + 60^\\circ + 60^\\circ = 600^\\circ'} />
      <Eq x={RX} y={650} start={t(6, 0.72)} size={72} color={C.green} tex={'2 \\times 600^\\circ = 1200^\\circ'} />
      <Chip x={RX} y={745} start={t(6, 0.97)}>C 1200°</Chip>
      <Chime at={t(6, 0.97)} />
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
  // fade windows
  const fig3 = ease(f, 0, 6) * (1 - ease(f, t(1, 0), 8)) + ease(f, t(4, 0), 10) * (1 - ease(f, t(8, 0), 10));
  const road = ease(f, t(1, 0), 10) * (1 - ease(f, t(2, 0), 8));
  const fig1 = ease(f, t(2, 0), 10) * (1 - ease(f, t(4, 0), 8));
  const box = ease(f, t(8, 0), 12);
  // line 0: trail along the path
  const sw0 = lin(f, t(0, 0.1), t(0, 0.96), 0, P3.total);
  // line 1: coin rolls along a flat road one turn
  const dx = lin(f, t(1, 0.3), t(1, 0.9), 0, 2 * Math.PI);
  // line 8: coin around a box
  const u = lin(f, t(8, 0.12), t(8, 0.96), 0, BOX_LEN);
  const bp = boxPos(u);
  const roadY = Y(ROAD, -1);
  const trailAll = ease(f, t(4, 0.1), 20);
  return (
    <Bg>
      <div style={{ position: 'absolute', inset: 0, opacity: fig3 }}>
        <Svg>
          <FixedCoins g={G3} n={3} />
          <PathLine g={G3} path={P3} dashed width={7} o={0.55} />
          <PathLine g={G3} path={P3} s1={f < t(1, 0) ? sw0 : P3.total * trailAll} color={f < t(1, 0) ? ARROW : PATH} width={f < t(1, 0) ? 9 : 18} />
          {f < t(1, 0) && <Rolling g={G3} p={P3} sw={sw0} arrow={false} />}
          {f < t(1, 0) && <Dot g={G3} x={pos(P3, sw0)[0]} y={pos(P3, sw0)[1]} r={12} />}
        </Svg>
        <Tag x={1000} y={250} start={t(0, 0.35)} end={t(1, 0)} color={C.violet} size={52}>distance the center travels</Tag>
        <Tag x={1000} y={110} start={t(4, 0.3)} size={50} color={PATH}>600° of arcs, radius 2</Tag>
        <Eq x={1000} y={230} start={t(5, 0.2)} end={t(6, 0)} tex={'\\dfrac{600}{360} = \\dfrac{5}{3}'} size={56} />
        <Eq x={1000} y={390} start={t(5, 0.62)} end={t(6, 0)} tex={'\\dfrac{5}{3} \\times 4\\pi = \\dfrac{20\\pi}{3}'} size={56} />
        <Eq x={1000} y={230} start={t(6, 0.1)} end={t(7, 0)} tex={'\\dfrac{20\\pi}{3} \\div 2\\pi = \\dfrac{10}{3}\\text{ turns}'} size={56} />
        <Eq x={1000} y={400} start={t(6, 0.72)} end={t(7, 0)} tex={'3\\dfrac{1}{3}\\text{ turns}'} size={64} color={C.green} />
        <Eq x={1000} y={230} start={t(7, 0.2)} end={t(8, 0)} tex={'\\dfrac{10}{3} \\times 360^\\circ = 1200^\\circ'} size={60} />
        <div style={{ position: 'absolute', left: 1000, top: 400 }}>
          <Check x={0} y={0} start={t(7, 0.75)}><span style={{ whiteSpace: 'nowrap' }}>same answer</span></Check>
        </div>
      </div>
      {/* line 1: a flat road */}
      <div style={{ position: 'absolute', inset: 0, opacity: road }}>
        <Svg>
          <line x1={150} y1={roadY} x2={1250} y2={roadY} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <Rolling g={ROAD} p={P1} sw={0} at={[0, 0]} phi={0} o={0.35} />
          <line x1={X(ROAD, 0)} y1={Y(ROAD, 0)} x2={X(ROAD, dx)} y2={Y(ROAD, 0)} stroke={ARROW} strokeWidth={8} strokeDasharray="4 14" strokeLinecap="round" />
          <Rolling g={ROAD} p={P1} sw={0} at={[dx, 0]} phi={(dx * 180) / Math.PI} />
          <Dot g={ROAD} x={dx} y={0} r={11} />
          <path d={`M ${X(ROAD, 0)} ${roadY + 40} L ${X(ROAD, 0)} ${roadY + 62} L ${X(ROAD, 2 * Math.PI)} ${roadY + 62} L ${X(ROAD, 2 * Math.PI)} ${roadY + 40}`} fill="none" stroke={AMB} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, t(1, 0.5), 12)} />
        </Svg>
        <Say x={X(ROAD, Math.PI)} y={roadY + 80} center w={700} start={t(1, 0.55)} size={64} color={AMB}>
          <Tex tex={'2\\pi \\text{ cm}'} size={64} color={AMB} />
        </Say>
        <Tag x={1000} y={230} start={t(1, 0.45)} color={C.violet} size={52}>one turn</Tag>
      </div>
      {/* line 2-3: the one-coin warm-up */}
      <div style={{ position: 'absolute', inset: 0, opacity: fig1 }}>
        <Svg>
          <FixedCoins g={G1} n={1} />
          <PathLine g={G1} path={P1} width={14} s1={360 * ease(f, t(2, 0.5), 30)} />
          <Rolling g={G1} p={P1} sw={0} />
        </Svg>
        <Tag x={1000} y={130} start={t(2, 0.3)} end={t(3, 0)} size={50}>same rule on a curve</Tag>
        <Eq x={1000} y={200} start={t(3, 0.35)} tex={'2\\pi \\times 2 = 4\\pi'} size={60} />
        <Eq x={1000} y={320} start={t(3, 0.6)} tex={'4\\pi \\div 2\\pi = 2\\text{ turns}'} size={60} />
        <div style={{ position: 'absolute', left: 1000, top: 450 }}>
          <Check x={0} y={0} start={t(3, 0.8)}><span style={{ whiteSpace: 'nowrap' }}>it matches!</span></Check>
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
const CARDS = { A: [50, 135], B: [980, 135], D: [50, 480], E: [980, 480] } as const;
const GM = (k: 'A' | 'B' | 'D'): G => ({ ox: CARDS[k][0] + 160, oy: CARDS[k][1] + 200, k: 28 });
const TCard: React.FC<{ id: keyof typeof CARDS; start: number; out: number; head: string; children?: React.ReactNode }> = ({ id, start, out, head, children }) => {
  const f = useCurrentFrame();
  const [x, y] = CARDS[id];
  const o = ease(f, start, 14) * (1 - ease(f, out, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW, height: CH, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 22, top: 14, fontSize: 52, fontWeight: 900 }}>
        <span style={{ color: C.red }}>✗ </span>
        {head}
      </div>
      {children}
    </div>
  );
};
const TX = (id: keyof typeof CARDS, dx: number, dy: number) => ({ x: CARDS[id][0] + dx, y: CARDS[id][1] + dy });
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const out = t(7, 0.12);
  const habit = ease(f, t(7, 0.15), 14);
  const gm = (k: 'A' | 'B' | 'D') => GM(k);
  const gapSeg = BOT;
  const oA = ease(f, t(0, 0.1), 14) * (1 - ease(f, out, 10));
  const oB = ease(f, t(1, 0.1), 14) * (1 - ease(f, out, 10));
  const oD = ease(f, t(3, 0.1), 14) * (1 - ease(f, out, 10));
  const gA = gm('A');
  const gB = gm('B');
  const gD = gm('D');
  const gapP = 1 - ease(f, t(1, 0.5), 12) * 0; // always shown once B starts
  void gapP;
  return (
    <Bg>
      <TCard id="A" start={t(0, 0.1)} out={out} head="A  720°" />
      <TCard id="B" start={t(1, 0.1)} out={out} head="B  1080°" />
      <TCard id="D" start={t(3, 0.1)} out={out} head="D  1440°" />
      <TCard id="E" start={t(5, 0.1)} out={out} head="E  1800°" />
      <Svg>
        {/* A: the whole row as one blob */}
        <g opacity={oA}>
          <rect x={X(gA, -3)} y={Y(gA, 1)} width={6 * gA.k} height={2 * gA.k} rx={gA.k} fill="#d9dde3" stroke={C.ink} strokeWidth={3} />
          <rect x={X(gA, -3) - 1 * gA.k} y={Y(gA, 1) - 1 * gA.k} width={8 * gA.k} height={4 * gA.k} rx={2 * gA.k} fill="none" stroke={C.red} strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" />
        </g>
        {/* B: the 60 degree arc under the middle coin is missing */}
        <g opacity={oB}>
          <FixedCoins g={gB} n={3} />
          <PathLine g={gB} path={P3} s1={BOT.s0} width={7} />
          <PathLine g={gB} path={P3} s0={BOT.s0 + BOT.len} width={7} />
          <PathLine g={gB} path={P3} s0={BOT.s0} s1={BOT.s0 + BOT.len} color={C.red} width={7} dashed />
        </g>
        {/* D: 120 on top and below */}
        <g opacity={oD}>
          <FixedCoins g={gD} n={3} />
          <PathLine g={gD} path={P3} width={7} color={C.red} />
        </g>
      </Svg>
      <div style={{ opacity: oA }}>
        <Say x={TX('A', 330, 0).x} y={TX('A', 0, 100).y} start={t(0, 0.2)} size={52} color={C.ink}>like one coin</Say>
        <Say x={TX('A', 330, 0).x} y={TX('A', 0, 185).y} start={t(0, 0.6)} size={78} color={C.red}>2 turns</Say>
      </div>
      <Lab x={X(gD, 0)} y={Y(gD, 3.4)} start={t(3, 0.6)} end={out} size={46} color={C.red}>120°</Lab>
      <Lab x={X(gD, 0)} y={Y(gD, -3.4)} start={t(4, 0.35)} end={out} size={46} color={C.red}>120°</Lab>
      <Lab x={X(gB, 0)} y={Y(gB, -3.5)} start={t(1, 0.45)} end={out} size={46} color={C.red}>60°</Lab>
      <Eq x={TX('B', 290, 0).x} y={TX('B', 0, 105).y} start={t(2, 0.15)} end={out} tex={'240 + 240 + 60 = 540^\\circ'} size={48} />
      <Eq x={TX('B', 290, 0).x} y={TX('B', 0, 200).y} start={t(2, 0.62)} end={out} tex={'2 \\times 540^\\circ = 1080^\\circ'} size={52} color={C.red} />
      <Eq x={TX('D', 290, 0).x} y={TX('D', 0, 80).y} start={t(4, 0.25)} end={out} tex={'240 + 240 + 120 + 120'} size={48} />
      <Eq x={TX('D', 290, 0).x} y={TX('D', 0, 150).y} start={t(4, 0.45)} end={out} tex={'= 720^\\circ'} size={48} />
      <Eq x={TX('D', 290, 0).x} y={TX('D', 0, 235).y} start={t(4, 0.75)} end={out} tex={'2 \\times 720^\\circ = 1440^\\circ'} size={52} color={C.red} />
      {/* E: chips */}
      <Tag x={TX('E', 26, 0).x} y={TX('E', 0, 96).y} start={t(5, 0.35)} end={out} size={42}>rolling: 600°</Tag>
      <Tag x={TX('E', 360, 0).x} y={TX('E', 0, 96).y} start={t(5, 0.7)} end={out} size={42}>carried around: 600°</Tag>
      <Tag x={TX('E', 26, 0).x} y={TX('E', 0, 166).y} start={t(6, 0.1)} end={out} size={42} color={C.red}>✗ carried around: 600°</Tag>
      <Eq x={TX('E', 26, 0).x} y={TX('E', 0, 238).y} start={t(6, 0.5)} end={out} tex={'600 + 600 + 600 = 1800^\\circ'} size={50} color={C.red} />
      {/* habit */}
      {habit > 0 && (
        <div style={{ position: 'absolute', left: 260, top: 210, width: 1400, boxSizing: 'border-box', background: C.card, border: `7px solid ${C.primary}`, borderRadius: 32, padding: '34px 50px', opacity: habit, transform: `translateY(${(1 - habit) * 24}px)`, boxShadow: '0 10px 30px rgba(30,40,80,0.1)' }}>
          <div style={{ fontSize: 60, fontWeight: 900, color: C.muted, marginBottom: 20 }}>A good habit</div>
          <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.35 }}>
            <div style={{ ...fadeUp(f, t(7, 0.25)) }}>
              <span style={{ color: C.primary }}>1</span> find the sweep first
            </div>
            <div style={{ ...fadeUp(f, t(7, 0.6)) }}>
              <span style={{ color: C.primary }}>2</span> same-size coins: {RULE}
            </div>
          </div>
        </div>
      )}
    </Bg>
  );
};

// ---------- variant ----------
const FiveFig: React.FC<{ sw?: number; arrow?: boolean; dashed?: boolean }> = ({ sw = 0, arrow = false, dashed = true }) => (
  <Svg>
    <FixedCoins g={G5} n={5} />
    <PathLine g={G5} path={P5} dashed={dashed} width={6} o={0.7} />
    <Rolling g={G5} p={P5} sw={sw} arrow={arrow} />
  </Svg>
);
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <FiveFig />
    <Say x={1000} y={240} start={at(scene, 0, 0.2)} size={96} color={C.violet}>5 coins</Say>
    <Card x={1000} y={400} w={640} start={at(scene, 0, 0.55)} color={C.primary}>
      <div style={{ fontSize: 66, fontWeight: 900 }}>total turn = ?°</div>
    </Card>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <FiveFig />
    <Say x={1000} y={150} start={0} size={80} color={C.violet}>5 coins</Say>
    <PauseWrap scene={scene} x={1500} y={560} k={0.85} />
  </Bg>
);
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const mids = [1, 2, 3];
  const sc = centers(5);
  const ends = P5.segs.filter((s) => s.len === 240);
  const top = P5.segs.filter((s) => s.len === 60 && s.a0 === 120);
  const hiTop = P5.segs.filter((s) => s.cx === 0 && s.a0 === 90).concat(P5.segs.filter((s) => s.cx === 0 && s.a0 === 120 && s.a1 === 90));
  const bot = P5.segs.filter((s) => s.a0 === -60 && s.len === 60);
  const sw = lin(f, t(3, 0.05), t(3, 0.9), 0, P5.total);
  const rolling = ease(f, t(3, 0), 8);
  const e1 = ease(f, t(0, 0.1), 22);
  const e2 = ease(f, t(1, 0.1), 22);
  return (
    <Bg>
      <Svg>
        <FixedCoins g={G5} n={5} />
        <PathLine g={G5} path={P5} dashed width={6} o={0.6} />
        {ends.map((s, i) => (
          <PathLine key={i} g={G5} path={P5} s0={s.s0} s1={s.s0 + s.len * e1} color={AMB} width={16} />
        ))}
        {[...top, ...bot].map((s, i) => (
          <PathLine key={`m${i}`} g={G5} path={P5} s0={s.s0} s1={s.s0 + s.len * e2} color={i % 2 ? C.violet : C.blue} width={16} />
        ))}
        {hiTop.map((s, i) => (
          <PathLine key={`h${i}`} g={G5} path={P5} s0={s.s0} s1={s.s0 + s.len * e2} color={C.blue} width={16} />
        ))}
        <g opacity={rolling}>
          <PathLine g={G5} path={P5} s1={sw} width={8} color={ARROW} o={0.5} />
          <Rolling g={G5} p={P5} sw={sw} />
        </g>
      </Svg>
      <Lab x={X(G5, -4)} y={Y(G5, 0)} start={t(0, 0.3)} end={t(1, 0)} size={48} bg color={AMB}>240°</Lab>
      <Lab x={X(G5, 4)} y={Y(G5, 0)} start={t(0, 0.45)} end={t(1, 0)} size={48} bg color={AMB}>240°</Lab>
      {mids.map((m, i) => (
        <span key={m}>
          <Lab x={X(G5, sc[m])} y={Y(G5, 3.0)} start={t(1, 0.2 + i * 0.12)} end={t(2, 0)} size={44} bg color={C.blue}>60°</Lab>
          <Lab x={X(G5, sc[m])} y={Y(G5, -3.0)} start={t(1, 0.3 + i * 0.12)} end={t(2, 0)} size={44} bg color={C.violet}>60°</Lab>
        </span>
      ))}
      <Eq x={1000} y={190} start={t(0, 0.6)} size={56} tex={'240^\\circ + 240^\\circ = 480^\\circ'} />
      <Eq x={1000} y={300} start={t(1, 0.65)} size={56} tex={'6 \\times 60^\\circ = 360^\\circ'} />
      <Eq x={1000} y={410} start={t(2, 0.5)} size={56} tex={'480^\\circ + 360^\\circ = 840^\\circ'} />
      <Eq x={1000} y={520} start={t(3, 0.55)} size={72} color={C.green} tex={'2 \\times 840^\\circ = 1680^\\circ'} />
      <Chip x={1000} y={650} start={t(3, 0.97)}>1680°</Chip>
      <Chime at={t(3, 0.97)} />
    </Bg>
  );
};

// ---------- recap ----------
const RG: G = { ox: 400, oy: 480, k: 58 };
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const a = ease(f, t(0, 0.1), 14) * (1 - ease(f, t(1, 0.05), 10));
  const so = 1 - ease(f, t(2, 0.1), 10);
  const sw = lin(f, t(0, 0.2), t(0, 0.95), 0, P3.total);
  const step = (i: number, y: number, txt: string) => (
    <Card x={880} y={y} w={960} start={t(1, 0.1 + i * 0.3)} style={{ fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap' }}>
      <span style={{ color: C.primary, marginRight: 22 }}>{i + 1}</span>
      {txt}
    </Card>
  );
  return (
    <Bg>
      <div style={{ opacity: so }}>
        <Svg>
          <FixedCoins g={RG} n={3} />
          <PathLine g={RG} path={P3} width={8} dashed o={0.7} />
          <Rolling g={RG} p={P3} sw={sw} />
        </Svg>
        {a > 0 && (
          <div style={{ position: 'absolute', left: 900, top: 230, width: 940, opacity: a, transform: `scale(${0.9 + 0.1 * a})`, transformOrigin: '0 0' }}>
            <div style={{ fontSize: 46, fontWeight: 800, color: C.muted, marginBottom: 14 }}>coins of the same size</div>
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

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the three-coin row, the rolling coin with its arrow, a dashed path ----------
const TG: G = { ox: 330, oy: 330, k: 56 };
export const Thumb: React.FC = () => {
  const [tx, ty] = pos(P3, 80);
  const [ux, uy] = pos(P3, 85);
  const ang = (Math.atan2(Y(TG, uy) - Y(TG, ty), X(TG, ux) - X(TG, tx)) * 180) / Math.PI;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How many', 'turns?']}>
      <svg width={660} height={640} viewBox="0 -10 660 660" style={{ overflow: 'visible' }}>
        <g transform="translate(0 -10)">
          <FixedCoins g={TG} n={3} />
          <path d={trace(TG, P3)} fill="none" stroke={PATH} strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" />
          <g transform={`translate(${X(TG, tx)} ${Y(TG, ty)}) rotate(${ang})`}>
            <polygon points="0,0 -26,-18 -26,18" fill={PATH} />
          </g>
          <Rolling g={TG} p={P3} sw={0} />
          <text x={X(TG, 1.9)} y={Y(TG, 2.5)} fontSize={110} fontWeight={900} fill={ARROW} fontFamily="inherit">?</text>
        </g>
      </svg>
    </ThumbFrame>
  );
};
void Coin;
void cl;
