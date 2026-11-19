import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import {
  ANT, AntGlyph, Arc, BumpRow, Card, Chime, Chip, ChoiceRow, Cross, DIRS, DirArrow, EVENTS, Eq, GREY, Lab, MARKS, Say, SLUG, Spark, Stick, Svg, TICK, Tag, VDIRS, WOOD, lin, px,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const clampN = (v: number) => Math.max(0, Math.min(1, v));

const PauseWrap: React.FC<{ scene: Scene; x: number; y: number; k: number }> = ({ scene, x, y, k }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: `${x}px ${y}px`, transform: `scale(${k})` }}>
    <Countdown scene={scene} seconds={5} x={x} y={y} tick={TICK} />
  </div>
);

// ---------- the question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[] }> = ({ x, y, w, size, marks = [9e6, 9e6, 9e6] }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, opacity: ease(f, 0, 14) }}>
      Six ants stand on a 100 centimeter stick, at the marks 10, 25, 40, 60, 75 and 90 centimeters from the left end. The ants at 10, 40 and 60 walk right. The ants at 25, 75 and 90 walk left. All walk at 1 centimeter per
      second. When two ants meet, <Mark on={marks[0]}>each turns around at once</Mark>. An ant <Mark on={marks[1]}>falls off when it reaches an end</Mark>.{' '}
      <Mark on={marks[2]}>How many times in all do two ants meet?</Mark>
    </Card>
  );
};

// ---------- a bracket between two marks ----------
const Bracket: React.FC<{ a: number; b: number; y: number; start: number; end?: number; label?: string; color?: string; lab?: React.ReactNode }> = ({ a, b, y, start, end, label, color = C.violet, lab }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <>
      {o > 0.002 && (
        <Svg o={o}>
          <path d={`M ${px(a)} ${y + 18} L ${px(a)} ${y} L ${px(b)} ${y} L ${px(b)} ${y + 18}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      )}
      {(label || lab) && (
        <Lab x={(px(a) + px(b)) / 2} y={y - 36} start={start + 4} end={end} size={54} color={color}>
          {label ?? lab}
        </Lab>
      )}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const SY = 430;
  const a = Math.round(L * 0.08);
  const b = Math.round(L * 0.78);
  const T = lin(f, a, b, 0, 10);
  const evF = Math.round(a + (7.5 / 10) * (b - a));
  const ringO = ease(f, b + 4, 12);
  return (
    <Bg>
      <Stick sy={SY} T={T} labels={0} />
      <Svg>
        <Spark cm={EVENTS[0].cm} sy={SY} at={evF} plain />
        <Spark cm={EVENTS[1].cm} sy={SY} at={evF} plain />
      </Svg>
      <Stick sy={SY} T={T} labels={0} ring={[3, 4]} ringO={ringO} bar={false} ants={() => 0} arrows={() => 0} />
      <Say x={960} y={640} center w={1500} start={Math.round(L * 0.2)} size={84}>
        these two bump <span style={{ color: C.violet }}>TWICE</span>
      </Say>
    </Bg>
  );
};

// ---------- question ----------
const QSY = 290;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <Bg>
      <Stick
        sy={QSY}
        labelAt={(i) => ease(f, t(1, 0.35 + i * 0.1), 10)}
        arrows={(i) => ease(f, t(2, i % 2 === 0 ? 0.05 + (i / 2) * 0.13 : 0.5 + ((i - 1) / 2) * 0.15), 10)}
      />
      <Lab x={960} y={QSY - 150} start={t(0, 0.5)} size={50} color={C.muted}>100 cm</Lab>
      <QCard x={180} y={455} w={1560} size={38} marks={[t(3, 0.5), t(4, 0.05), t(4, 0.4)]} />
      <ChoiceRow x={330} y={760} start={0} pulse={t(4, 0.55)} />
      <Tag x={1100} y={92} start={t(3, 0.2)} color={C.violet} size={44}>1 cm per second</Tag>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const SY = 330;
  const g = t(1, 0);
  const pulse = 1 + 0.05 * Math.sin((f - g) / 6) * ease(f, g, 6);
  return (
    <Bg>
      <Stick sy={SY} />
      <Tag x={420} y={560} start={t(0, 0.25)} size={52}>same speed</Tag>
      <Tag x={810} y={560} start={t(0, 0.6)} color={C.violet} size={52}>bump → both turn around</Tag>
      <div style={{ position: 'absolute', left: 420, top: 670, opacity: ease(f, g + 4, 12), transform: `scale(${pulse})`, transformOrigin: '0 50%' }}>
        <div style={{ background: C.card, border: `6px solid ${C.primary}`, borderRadius: 28, padding: '10px 36px', fontSize: 64, fontWeight: 900 }}>total bumps = ?</div>
      </div>
      <Tag x={1050} y={690} start={t(1, 0.55)} color="#5b6475" size={44}>same moment, 2 places = 2 bumps</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Stick sy={250} />
    <QCard x={100} y={420} w={1240} size={34} />
    <ChoiceRow x={140} y={740} start={0} size={44} />
    <PauseWrap scene={scene} x={1580} y={640} k={0.74} />
  </Bg>
);

// ---------- replay: Solution 1 ----------
const RSY = 430;
const Replay: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const segs: [number, number, number, number][] = [
    [t(2, 0.4), t(2, 0.97), 0, 7.5],
    [t(4, 0.3), t(4, 0.95), 7.5, 15],
    [t(5, 0.2), t(5, 0.9), 15, 17.5],
    [t(6, 0.15), t(6, 0.9), 17.5, 25],
    [t(7, 0.1), t(7, 0.45), 25, 32.5],
    [t(7, 0.5), t(7, 0.97), 32.5, 40],
    [t(8, 0.0), t(8, 0.12), 40, 41.5],
    [t(9, 0.1), t(9, 0.55), 41.5, 92],
  ];
  let T = 0;
  for (const [fa, fb, ta, tb] of segs) if (f >= fa) T = lin(f, fa, fb, ta, tb);
  const evFrame = EVENTS.map((e, k) => {
    if (k === 1) return t(3, 0.8);
    for (const [fa, fb, ta, tb] of segs) if (e.t > ta && e.t <= tb) return Math.round(fa + ((e.t - ta) / (tb - ta)) * (fb - fa));
    return 9e6;
  });
  const post = f >= t(4, 0.04);
  const fills = evFrame.map((fr) => (fr < 9e6 ? fr : null));
  const mid = (a: number, b: number) => (px(a) + px(b)) / 2;
  const BY = RSY - 215;
  return (
    <Bg>
      <BumpRow x={1000} y={60} start={t(0, 0.2)} fills={fills} />
      <Stick sy={RSY} T={T} post={post} />
      <Svg>
        {EVENTS.map((e, k) => (
          <Spark key={k} cm={e.cm} sy={RSY} at={evFrame[k]} n={k + 1} />
        ))}
      </Svg>
      {/* L1-L2: ants 10 and 25 */}
      <Bracket a={10} b={25} y={BY} start={t(1, 0.35)} end={t(2, 0.4)} label={f >= t(2, 0) ? '15' : undefined} />
      <Svg o={ease(f, t(1, 0.6), 10) * (1 - ease(f, t(2, 0.4), 10))}>
        <line x1={mid(10, 25)} y1={BY} x2={mid(10, 25)} y2={RSY - 140} stroke={C.violet} strokeWidth={5} strokeDasharray="10 8" />
      </Svg>
      <Lab x={mid(10, 25)} y={BY - 36} start={t(1, 0.6)} end={t(2, 0)} size={54} color={C.violet}>halfway</Lab>
      <Lab x={mid(10, 25)} y={RSY - 248} start={t(2, 0.55)} end={evFrame[0] + 50} size={54} color={C.red}>17.5</Lab>
      {/* L3: ants 60 and 75 */}
      <Bracket a={60} b={75} y={BY} start={t(3, 0.1)} end={t(3, 0.78)} label="15" />
      <Lab x={px(65)} y={RSY - 248} start={evFrame[4]} end={evFrame[4] + 54} size={54} color={C.amber}>again!</Lab>
      <Lab x={px(50)} y={RSY - 248} start={evFrame[6]} end={evFrame[6] + 54} size={54} color={C.amber}>again!</Lab>
      {/* L8 */}
      <Tag x={430} y={700} start={t(9, 0.0)} end={t(9, 0.6)} color="#5b6475" size={44}>nobody faces anybody</Tag>
      {/* L9 */}
      <Chip x={620} y={690} start={t(9, 0.72)}>B  7 bumps</Chip>
      <Chime at={t(9, 0.97)} />
    </Bg>
  );
};

// ---------- tally ----------
const Tally: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const SY = 360;
  const counts = [1, 2, 3, 4, 3, 1];
  return (
    <Bg>
      <Stick sy={SY} />
      {counts.map((c, i) => (
        <Lab key={i} x={px(MARKS[i])} y={SY + 190} start={t(0, 0.42 + i * 0.09)} size={78} color={ANT[i]}>
          {c}
        </Lab>
      ))}
      <Eq x={960} y={640} center start={t(1, 0.05)} size={66} tex={'1 + 2 + 3 + 4 + 3 + 1 = 14'} />
      <Eq x={960} y={750} center start={t(1, 0.45)} size={66} color={C.green} tex={'14 \\div 2 = 7'} />
    </Bg>
  );
};

// ---------- ghosts: Solution 2 ----------
const GSY = 470;
const G_A = '#0cc281';
const G_B = '#5b6475';
const GBar: React.FC<{ y: number; x1?: number; x2?: number; o?: number }> = ({ y, x1 = 300, x2 = 1620, o = 1 }) => (
  <rect x={x1} y={y - 9} width={x2 - x1} height={18} rx={9} fill={WOOD} opacity={o} />
);
const MEET = 960;
const SPD = 330;
/** Two generic ants (A from the left, B from the right) over tau 0..2. */
const Pair: React.FC<{ y: number; tau: number; mode: 'real' | 'ghost' | 'both'; s?: number; o?: number }> = ({ y, tau, mode, s = 1.7, o = 1 }) => {
  const bounced = tau > 1;
  const ax = MEET - SPD * 1 + SPD * Math.min(tau, 1) - (bounced ? SPD * (tau - 1) : 0);
  const bx = MEET + SPD * 1 - SPD * Math.min(tau, 1) + (bounced ? SPD * (tau - 1) : 0);
  const gax = MEET - SPD + SPD * tau;
  const gbx = MEET + SPD - SPD * tau;
  const by = y - 9;
  return (
    <g opacity={o}>
      {mode !== 'ghost' && (
        <g opacity={mode === 'both' ? 0.3 : 1}>
          <AntGlyph cx={ax} by={by} dir={bounced ? -1 : 1} color={G_A} s={s} />
          <AntGlyph cx={bx} by={by} dir={bounced ? 1 : -1} color={G_B} s={s} />
        </g>
      )}
      {mode !== 'real' && (
        <g>
          <AntGlyph cx={gax} by={by} dir={1} color={G_A} ghost s={s} />
          <AntGlyph cx={gbx} by={by} dir={-1} color={G_B} ghost s={s} />
        </g>
      )}
    </g>
  );
};

const Ghosts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const sY = 450;
  const gOn = (a: number, b: number) => ease(f, a, 12) * (1 - ease(f, b, 12));
  const tau1 = lin(f, t(1, 0.12), t(1, 0.9), 0, 1.6);
  const tau2 = lin(f, t(2, 0.1), t(2, 0.92), 0, 1.6);
  const tau5 = lin(f, t(5, 0.1), t(5, 0.92), 0, 1);
  const tau6 = lin(f, t(6, 0.15), t(6, 0.92), 0, 2);
  // L7-L10 stick
  const arcP = (a: number, b: number) => ease(f, a, Math.max(10, b - a));
  const SY = GSY;
  const AY = SY - 125;
  const sticky = ease(f, t(7, 0), 12);
  const dimTen = 1 - 0.7 * ease(f, t(8, 0.05), 10);
  return (
    <Bg>
      {/* L0 */}
      <Say x={960} y={360} center w={1500} start={4} end={t(1, 0)} size={110}>
        a <span style={{ color: C.primary }}>shortcut</span>
      </Say>
      {/* L1-L3 */}
      <Svg o={gOn(t(1, 0), t(3, 0))}>
        <GBar y={sY} />
        <Pair y={sY} tau={f < t(2, 0) ? tau1 : tau2} mode={f < t(2, 0) ? 'real' : 'both'} />
        {f >= t(2, 0) && null}
      </Svg>
      <Tag x={960} y={640} start={t(1, 0.62)} end={t(2, 0)} color={C.violet} size={50} center>both turn around</Tag>
      <Tag x={960} y={640} start={t(2, 0.55)} end={t(3, 0)} color="#5b6475" size={50} center>walk right through, like ghosts</Tag>
      {/* L3: bounce vs pass through */}
      <Svg o={gOn(t(3, 0), t(4, 0))}>
        <GBar y={290} x1={560} x2={1360} />
        <GBar y={560} x1={560} x2={1360} />
        <AntGlyph cx={800} by={281} dir={-1} color={G_A} s={1.5} />
        <AntGlyph cx={1120} by={281} dir={1} color={G_B} s={1.5} />
        <AntGlyph cx={800} by={551} dir={-1} color={G_B} ghost s={1.5} />
        <AntGlyph cx={1120} by={551} dir={1} color={G_A} ghost s={1.5} />
      </Svg>
      <Lab x={960} y={160} start={t(3, 0.1)} end={t(4, 0)} size={56} color={C.ink}>bounce</Lab>
      <Lab x={960} y={430} start={t(3, 0.35)} end={t(4, 0)} size={56} color={C.ink}>pass through</Lab>
      <Tag x={960} y={680} start={t(3, 0.6)} end={t(4, 0)} color={C.violet} size={56} center>only the names swap</Tag>
      {/* L4: rule */}
      <Card x={260} y={360} w={1400} start={t(4, 0.2)} end={t(5, 0)} color={C.primary} style={{ textAlign: 'center', fontSize: 78, fontWeight: 900 }}>
        1 bump = 1 ghost crossing
      </Card>
      {/* L5: same way, same speed */}
      <Svg o={gOn(t(5, 0), t(6, 0))}>
        <GBar y={sY} />
        <AntGlyph cx={560 + 330 * tau5} by={sY - 9} dir={1} color={G_A} ghost s={1.7} />
        <AntGlyph cx={1000 + 330 * tau5} by={sY - 9} dir={1} color={G_B} ghost s={1.7} />
        <DirArrow cx={560 + 330 * tau5} y={sY - 140} dir={1} color={G_A} />
        <DirArrow cx={1000 + 330 * tau5} y={sY - 140} dir={1} color={G_B} />
        <path d={`M ${560 + 330 * tau5} ${sY + 50} h ${440} `} stroke={C.violet} strokeWidth={6} strokeDasharray="10 8" />
      </Svg>
      <Tag x={960} y={640} start={t(5, 0.5)} end={t(6, 0)} color={C.violet} size={50} center>the gap stays the same</Tag>
      {/* L6: toward each other */}
      <Svg o={gOn(t(6, 0), t(7, 0))}>
        <GBar y={sY} />
        <Pair y={sY} tau={tau6} mode="ghost" />
        <DirArrow cx={MEET - SPD + SPD * tau6} y={sY - 140} dir={1} color={G_A} />
        <DirArrow cx={MEET + SPD - SPD * tau6} y={sY - 140} dir={-1} color={G_B} />
      </Svg>
      <Tag x={960} y={640} start={t(6, 0.55)} end={t(7, 0)} color={C.violet} size={50} center>they always cross</Tag>
      {/* L7-L10: the stick with ghost ants */}
      <div style={{ opacity: sticky }}>
        <Stick sy={SY} ghost />
        <Svg>
          <Arc a={10} b={25} y={AY} p={arcP(t(7, 0.3), t(7, 0.45))} color={ANT[0]} o={dimTen} w={6} />
          <Arc a={10} b={75} y={AY} p={arcP(t(7, 0.5), t(7, 0.66))} color={ANT[0]} o={dimTen} w={6} />
          <Arc a={10} b={90} y={AY} p={arcP(t(7, 0.7), t(7, 0.86))} color={ANT[0]} o={dimTen} w={6} />
          <Arc a={40} b={75} y={AY} p={arcP(t(8, 0.2), t(8, 0.3))} color={ANT[2]} w={6} />
          <Arc a={40} b={90} y={AY} p={arcP(t(8, 0.3), t(8, 0.4))} color={ANT[2]} w={6} />
          <Arc a={60} b={75} y={AY} p={arcP(t(8, 0.6), t(8, 0.7))} color={ANT[3]} w={6} />
          <Arc a={60} b={90} y={AY} p={arcP(t(8, 0.7), t(8, 0.8))} color={ANT[3]} w={6} />
        </Svg>
        <Lab x={px(10) - 6} y={SY - 205} start={t(7, 0.9)} size={60} color={ANT[0]}>3</Lab>
        <Lab x={px(40) - 30} y={SY - 200} start={t(8, 0.45)} size={60} color={ANT[2]}>2</Lab>
        <Lab x={px(60) - 30} y={SY - 200} start={t(8, 0.85)} size={60} color={ANT[3]}>2</Lab>
        <Eq x={960} y={650} center start={t(9, 0.1)} end={t(10, 0.05)} size={72} color={C.green} tex={'3 + 2 + 2 = 7'} />
      </div>
      <Chime at={t(9, 0.97)} />
      <Card x={160} y={640} w={1600} start={t(10, 0.15)} color={C.primary} style={{ textAlign: 'center', fontSize: 50, fontWeight: 900 }}>
        same speed + straight back → count the ghost crossings
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TSY = 520;
const TAY = TSY - 125;
const PAIRS: [number, number][] = [];
for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) PAIRS.push([i, j]);
const TrapCard: React.FC<{ letter: string; val: string; start: number; end?: number }> = ({ letter, val, start, end }) => (
  <Card x={1450} y={50} w={380} start={start} end={end} color={C.red} style={{ padding: '10px 24px', display: 'flex', alignItems: 'center', gap: 16, fontSize: 64, fontWeight: 900 }}>
    <span style={{ color: C.muted, fontSize: 46 }}>{letter}</span>
    {val}
    <span style={{ marginLeft: 'auto', color: C.red }}>✗</span>
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const on = (a: number, b: number) => ease(f, a, 12) * (1 - ease(f, b, 12));
  const dimC = (i: number) => 1 - 0.7 * ease(f, t(1, 0.05), 10) * (i === 0 || i === 2 || i === 3 ? 0 : 1);
  const bumps = ['10 & 25', '60 & 75', '75 & 90', '40 & 60', '60 & 75', '25 & 40', '40 & 60'];
  const right = (i: number) => DIRS[i] === 1;
  // L5: which pairs are real crossings
  const real = (i: number, j: number) => right(i) && !right(j);
  const apart = (i: number, j: number) => real(i, j) && false;
  void apart;
  const struck = (i: number, j: number) => !(DIRS[i] === 1 && DIRS[j] === -1);
  const walkApart = (i: number, j: number) => (i === 1 && (j === 2 || j === 3)) || false;
  const strike5 = ease(f, t(6, 0.3), 14);
  return (
    <Bg>
      {/* L0: A 6 */}
      <Svg o={on(t(0, 0), t(1, 0))}>
        <Stick sy={TSY} T={7.5} post={false} labels={0} bar={false} ants={() => 0} arrows={() => 0} />
      </Svg>
      <div style={{ opacity: on(t(0, 0), t(1, 0)) }}>
        <Stick sy={TSY} T={7.5} post={false} />
        <Svg>
          <Spark cm={17.5} sy={TSY} at={t(0, 0.2)} plain dur={400} />
          <Spark cm={67.5} sy={TSY} at={t(0, 0.2)} plain dur={400} />
          <path d={`M ${px(17.5)} ${TSY - 200} L ${px(17.5)} ${TSY - 235} L ${px(67.5)} ${TSY - 235} L ${px(67.5)} ${TSY - 200}`} fill="none" stroke={C.red} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, t(0, 0.5), 12)} />
        </Svg>
        <Tag x={(px(17.5) + px(67.5)) / 2} y={TSY - 330} start={t(0, 0.55)} color={C.red} size={52} center>counted as one</Tag>
      </div>
      <TrapCard letter="A" val="6" start={t(0, 0.35)} end={t(1, 0)} />
      {/* L1-L2: C 8 */}
      <div style={{ opacity: on(t(1, 0), t(2, 0)) }}>
        <Stick sy={TSY} ants={dimC} arrows={dimC} labelAt={(i) => dimC(i)} />
        {[0, 2, 3].map((i, k) => (
          <Lab key={i} x={px(MARKS[i])} y={TSY + 195} start={t(1, 0.45 + k * 0.12)} size={72} color={ANT[i]}>
            {[1, 3, 4][k]}
          </Lab>
        ))}
        <Eq x={820} y={150} center start={t(1, 0.8)} size={64} color={C.red} tex={'1 + 3 + 4 = 8'} />
      </div>
      <TrapCard letter="C" val="8" start={t(1, 0.35)} end={t(3, 0)} />
      {bumps.map((b, k) => {
        const col = k === 3 || k === 6 ? C.amber : k === 2 ? C.red : C.line;
        const x = 150 + k * 228;
        const o = on(t(2, 0.02 + k * 0.05), t(3, 0));
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: 380, width: 214, boxSizing: 'border-box', textAlign: 'center', background: C.card, border: `6px solid ${col}`, borderRadius: 20, padding: '8px 0', fontSize: 44, fontWeight: 900, opacity: o * (k === 2 ? 1 - 0.35 * ease(f, t(2, 0.7), 10) : 1), textDecoration: k === 2 && f > t(2, 0.7) ? 'line-through' : 'none', textDecorationColor: C.red, textDecorationThickness: 6 }}>
            {b}
          </div>
        );
      })}
      <Tag x={150 + 3 * 228 + 107} y={470} start={t(2, 0.32)} end={t(3, 0)} color={C.amber} size={40} center>counted twice each</Tag>
      <Tag x={150 + 6 * 228 - 20} y={470} start={t(2, 0.4)} end={t(3, 0)} color={C.amber} size={40} center>counted twice each</Tag>
      <Tag x={150 + 2 * 228 + 107} y={310} start={t(2, 0.72)} end={t(3, 0)} color={C.red} size={40} center>missed</Tag>
      {/* L3-L4: D 9 */}
      <div style={{ opacity: on(t(3, 0), t(5, 0)) }}>
        <Stick sy={TSY} />
        <Svg>
          {[0, 2, 3].flatMap((i, a) =>
            [1, 4, 5].map((j, b) => {
              const bad = j === 1 && (i === 2 || i === 3);
              const p = ease(f, t(3, 0.3 + (a * 3 + b) * 0.06), 12);
              const kill = bad ? ease(f, t(4, 0.1), 12) : 0;
              return (
                <Arc key={`${i}-${j}`} a={MARKS[i]} b={MARKS[j]} y={TAY} p={p} w={5} color={kill > 0.5 ? C.red : ANT[i]} o={f > t(4, 0) && !bad ? 0.28 : 1} dash={kill > 0.5} />
              );
            }),
          )}
          {[2, 3].map((i) => (
            <g key={i} opacity={ease(f, t(4, 0.3), 10)}>
              <text x={(px(MARKS[1]) + px(MARKS[i])) / 2} y={TAY - (40 + (px(MARKS[i]) - px(MARKS[1])) * 0.075) } fontSize={70} fontWeight={900} fill={C.red} textAnchor="middle" dominantBaseline="central">✗</text>
            </g>
          ))}
        </Svg>
        <Eq x={960} y={745} center start={t(3, 0.78)} end={t(4, 0)} size={60} color={C.red} tex={'3 \\times 3 = 9'} />
        <Tag x={960} y={745} start={t(4, 0.5)} color={C.violet} size={48} center>walk apart: no meeting</Tag>
      </div>
      <TrapCard letter="D" val="9" start={t(3, 0.2)} end={t(5, 0)} />
      {/* L5: E 15 */}
      <div style={{ opacity: on(t(5, 0), t(7, 0)) }}>
        <Stick sy={TSY} />
        <Svg>
          {PAIRS.map(([i, j], k) => {
            const keep = DIRS[i] === 1 && DIRS[j] === -1 && !walkApart(i, j) && !(i === 2 && j === 1) && j > i && !(i === 1 && (j === 2 || j === 3));
            const isReal = DIRS[i] === 1 && DIRS[j] === -1;
            const ok = isReal;
            void keep;
            const p = ease(f, t(5, 0.12 + k * 0.025), 10);
            const bad = !ok || (i === 1 && (j === 2 || j === 3)) || strike5 < 0;
            const dead = (!ok || (i === 1 && (j === 2 || j === 3))) && strike5 > 0.5;
            void bad;
            void struck;
            return <Arc key={k} a={MARKS[i]} b={MARKS[j]} y={TAY} p={p} w={5} color={dead ? C.red : ok && strike5 > 0.5 ? ANT[i] : '#7b84a0'} o={dead ? 1 - 0.8 * ease(f, t(6, 0.6), 10) : 1} dash={dead} />;
          })}
        </Svg>
        <Eq x={960} y={745} center start={t(5, 0.45)} size={60} color={C.red} tex={'5 + 4 + 3 + 2 + 1 = 15'} />
      </div>
      <TrapCard letter="E" val="15" start={t(5, 0.2)} end={t(7, 0)} />
      {/* L6: habit */}
      <Card x={240} y={380} w={1440} start={t(7, 0.1)} color={C.primary} style={{ textAlign: 'center', fontSize: 70, fontWeight: 900, lineHeight: 1.25 }}>
        messy bounces → <span style={{ color: C.violet }}>swap in ghosts</span>
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const VSY = 470;
const vArrows = (f: number, t: (i: number, p?: number) => number) => (i: number) => {
  const right = VDIRS[i] === 1;
  const order = right ? [1, 3, 4].indexOf(i) : [0, 2, 5].indexOf(i);
  const st = right ? t(0, 0.62 + order * 0.1) : t(1, 0.0 + order * 0.14);
  return ease(f, st, 10);
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  return (
    <Bg>
      <Stick sy={VSY} dirs={VDIRS} arrows={vArrows(f, t)} />
      <Tag x={960} y={680} start={t(1, 0.62)} color={C.violet} size={60} center>how many meetings?</Tag>
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Stick sy={300} dirs={VDIRS} />
    <Tag x={300} y={600} start={6} color={C.violet} size={56}>how many meetings?</Tag>
    <PauseWrap scene={scene} x={1300} y={700} k={0.7} />
  </Bg>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const SY = VSY;
  const AY = SY - 125;
  const arcP = (a: number, b: number) => ease(f, a, Math.max(10, b - a));
  const dim1 = 1 - 0.65 * ease(f, t(1, 0.05), 10);
  const T = lin(f, t(2, 0.12), t(2, 0.85), 0, 11.5);
  const walk = f >= t(2, 0);
  return (
    <Bg>
      <Stick sy={SY} dirs={VDIRS} T={0} ants={(i) => (walk && i === 0 ? 0 : 1)} labelAt={(i) => (walk && i === 0 ? 0 : 1)} />
      {walk && <Stick sy={SY} dirs={VDIRS} T={T} bar={false} ants={(i) => (i === 0 ? 1 : 0)} arrows={(i) => (i === 0 ? 1 : 0)} labelAt={(i) => (i === 0 ? 1 : 0)} />}
      <Svg>
        <Arc a={25} b={40} y={AY} p={arcP(t(0, 0.35), t(0, 0.5))} color={ANT[1]} o={dim1} w={6} />
        <Arc a={25} b={90} y={AY} p={arcP(t(0, 0.6), t(0, 0.85))} color={ANT[1]} o={dim1} w={6} />
        <Arc a={60} b={90} y={AY} p={arcP(t(1, 0.15), t(1, 0.3))} color={ANT[3]} w={6} />
        <Arc a={75} b={90} y={AY} p={arcP(t(1, 0.45), t(1, 0.6))} color={ANT[4]} w={6} />
      </Svg>
      <Lab x={px(25) - 8} y={SY - 205} start={t(0, 0.9)} size={60} color={ANT[1]}>2</Lab>
      <Lab x={px(60) - 30} y={SY - 190} start={t(1, 0.35)} size={60} color={ANT[3]}>1</Lab>
      <Lab x={px(75) - 30} y={SY - 190} start={t(1, 0.7)} size={60} color={ANT[4]}>1</Lab>
      <Tag x={130} y={SY - 235} start={t(2, 0.55)} color="#5b6475" size={48}>meets no one</Tag>
      <Eq x={960} y={650} center start={t(3, 0.05)} size={72} color={C.green} tex={'2 + 1 + 1 = 4'} />
      <Chip x={800} y={770} start={t(3, 0.8)} size={70}>4 bumps</Chip>
      <Chime at={t(3, 0.97)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const so = 1 - ease(f, t(2, 0.1), 10);
  return (
    <Bg>
      <div style={{ opacity: so }}>
        <Stick sy={300} ghost />
        <Card x={200} y={470} w={1520} start={t(0, 0.2)} color={C.primary} style={{ textAlign: 'center', fontSize: 58, fontWeight: 900 }}>
          same-speed bounces = passing through
        </Card>
        <Card x={200} y={640} w={1520} start={t(1, 0.15)} color={C.violet} style={{ textAlign: 'center', fontSize: 58, fontWeight: 900 }}>
          same meetings: count the ghost crossings
        </Card>
      </div>
      <SignOff start={t(2, 0.1)} text="See you at the next one!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  replay: Replay,
  tally: Tally,
  ghosts: Ghosts,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the stick, six ants with arrows, a spark between the ants from 10 and 25 ----------
const tx = (cm: number) => 18 + 6.25 * cm;
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={['How Many', <span key="b"><span style={{ color: C.primary }}>Bumps</span>?</span>]}
  >
    <svg width={660} height={560} viewBox="0 0 660 560" style={{ overflow: 'visible' }}>
      <rect x={tx(0) - 10} y={331} width={tx(100) - tx(0) + 20} height={22} rx={11} fill={WOOD} />
      {MARKS.map((m, i) => (
        <g key={m}>
          <AntGlyph cx={tx(m)} by={331} dir={DIRS[i]} color={ANT[i]} s={0.95} />
          <DirArrow cx={tx(m)} y={160} dir={DIRS[i]} color={ANT[i]} len={64} />
        </g>
      ))}
      <g stroke={C.red} strokeWidth={9} strokeLinecap="round">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
          const a = (k / 8) * Math.PI * 2;
          const cx = (tx(10) + tx(25)) / 2;
          return <line key={k} x1={cx + Math.cos(a) * 26} y1={248 + Math.sin(a) * 26} x2={cx + Math.cos(a) * 48} y2={248 + Math.sin(a) * 48} />;
        })}
      </g>
      <circle cx={(tx(10) + tx(25)) / 2} cy={248} r={14} fill={C.red} />
      <text x={330} y={470} fontSize={120} fontWeight={900} fill={GREY} textAnchor="middle" opacity={0}>?</text>
    </svg>
  </ThumbFrame>
);
void SLUG;
void Chip;
