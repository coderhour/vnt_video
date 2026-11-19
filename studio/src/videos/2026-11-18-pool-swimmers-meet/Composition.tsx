import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { AMB, ANA_T, BEN_T, type G, INK, LoopTrack, NumLine, Pool, RingAt, TDot, WATER, WATER_EDGE, cue, gR, gcy, gx, lin, pulse, trackPos, Fade } from './figs';
import { Card, Chime, ChoiceRow, ERR, Eq, GRN, MarkIcon, OK, Say, SLUG, Tag, TICK, VIO } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const CH = [6, 7, 8, 9, 10];
const Q = (
  <>
    A pool is 75 meters long. Ana starts at the west end, and Ben starts at the east end. Ana swims 3 meters per second, and Ben swims 5. Each turns around at once at a
    wall. In the first 2 minutes, how many times are they at the same spot at the same moment? (Passing in either direction counts.)
  </>
);

// ================================================================= intro .. try1
const Intro: SceneComponent = ({ scene }) => {
  const x = at(scene, 0, 0.42);
  return (
    <Bg>
      <Card x={960 - 330} y={200} w={660} start={6} color={ERR} style={{ textAlign: 'center', fontSize: 64, fontWeight: 900, padding: '14px 30px' }}>
        <span style={{ color: ERR }}>6</span> head-on passes?
        <MarkIcon ok={false} size={64} x={620} y={-18} start={x} />
      </Card>
      <Pool x={335} y={470} W={1250} H={130} start={-10} lenAt={at(scene, 0, 0.62)} />
    </Bg>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1680} start={0} style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.32, padding: '18px 34px' }}>
      A pool is <span style={{ fontWeight: 800 }}>75 meters</span> long. Ana starts at the west end, and Ben starts at the east end. Ana swims 3 meters per second, and Ben swims 5. Each turns around at once at a wall. In the{' '}
      <Mark on={at(scene, 2, 0.1)}>first 2 minutes</Mark>, how many times are they at the <Mark on={at(scene, 2, 0.5)}>same spot at the same moment</Mark>?{' '}
      <Mark on={at(scene, 3, 0.1)}>(Passing in either direction counts.)</Mark>
    </Card>
    <ChoiceRow x={590} y={430} items={CH} size={48} start={() => 4} pulse={(i) => (i < 0 ? 0 : at(scene, 3, 0.55 + 0.07 * i))} />
    <Pool x={335} y={650} W={1250} H={110} start={0} lenAt={at(scene, 0, 0.35)} spdAt={at(scene, 1, 0.1)} turnAt={at(scene, 1, 0.65)} />
  </Bg>
);

/** two little icons: face to face / from behind */
const Icon: React.FC<{ x: number; y: number; kind: 'face' | 'behind'; start: number; label: string }> = ({ x, y, kind, start, label }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const arrow = (ax: number, dir: 1 | -1, col: string) => <polygon points={`${ax},${y - 18} ${ax + 34 * dir},${y} ${ax},${y + 18}`} fill={col} />;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <Stage>
        <rect x={x - 330} y={y - 110} width={660} height={300} rx={28} fill={C.card} stroke={C.line} strokeWidth={4} />
        {kind === 'face' ? (
          <>
            <circle cx={x - 220} cy={y} r={34} fill={GRN} stroke="#fff" strokeWidth={5} />
            <circle cx={x + 220} cy={y} r={34} fill={VIO} stroke="#fff" strokeWidth={5} />
            {arrow(x - 170, 1, ANA_T)}
            {arrow(x + 170, -1, BEN_T)}
          </>
        ) : (
          <>
            <circle cx={x - 220} cy={y} r={34} fill={VIO} stroke="#fff" strokeWidth={5} />
            <circle cx={x} cy={y} r={34} fill={GRN} stroke="#fff" strokeWidth={5} />
            {arrow(x - 170, 1, BEN_T)}
            {arrow(x + 50, 1, ANA_T)}
          </>
        )}
        <text x={x} y={y + 130} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={54} fill={kind === 'face' ? INK : AMB}>{label}</text>
      </Stage>
    </div>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <Bg>
    <Tag x={960} y={170} center start={at(scene, 0, 0.04)} size={64} color="#2c3d55">2 min = 120 s</Tag>
    <Icon x={520} y={460} kind="face" start={cue(scene, 0, 'face to face')} label="face to face" />
    <Icon x={1400} y={460} kind="behind" start={cue(scene, 0, 'from behind')} label="from behind" />
  </Bg>
);

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1100} start={0} style={{ fontSize: 38, fontWeight: 600, lineHeight: 1.3, padding: '16px 30px' }}>{Q}</Card>
    <ChoiceRow x={120} y={530} items={CH} size={46} start={() => 4} />
    <Pool x={290} y={720} W={900} H={90} start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ================================================================= graph (Solution 1)
const GX0 = 400;
const GX1 = 1440;
const GY0 = 715;
const GY1 = 200;
const gT = (t: number) => GX0 + (t * (GX1 - GX0)) / 120;
const gP = (p: number) => GY0 - (p * (GY0 - GY1)) / 75;
const tri = (u: number) => {
  const m = ((u % 150) + 150) % 150;
  return m <= 75 ? m : 150 - m;
};
const ANA: [number, number][] = [[0, 0], [25, 75], [50, 0], [75, 75], [100, 0], [120, 60]];
const BEN: [number, number][] = [[0, 75], [15, 0], [30, 75], [45, 0], [60, 75], [75, 0], [90, 75], [105, 0], [120, 75]];
const partial = (pts: [number, number][], p: number) => {
  const n = Math.min(Math.floor(p), pts.length - 1);
  const out = pts.slice(0, n + 1).map(([t, q]) => [gT(t), gP(q)]);
  if (n < pts.length - 1) {
    const fr = p - n;
    const [t0, q0] = pts[n];
    const [t1, q1] = pts[n + 1];
    out.push([gT(t0 + (t1 - t0) * fr), gP(q0 + (q1 - q0) * fr)]);
  }
  return out.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join(' ');
};
type X = { t: number; p: number; k: 'h' | 'c' };
const XS: X[] = [
  { t: 9.375, p: 28.125, k: 'h' },
  { t: 28.125, p: 65.625, k: 'h' },
  { t: 37.5, p: 37.5, k: 'c' },
  { t: 46.875, p: 9.375, k: 'h' },
  { t: 65.625, p: 46.875, k: 'h' },
  { t: 84.375, p: 46.875, k: 'h' },
  { t: 103.125, p: 9.375, k: 'h' },
  { t: 112.5, p: 37.5, k: 'c' },
];

const txt = (x: number, y: number, s: string, size = 46, fill = INK, anchor: 'start' | 'middle' | 'end' = 'start', o = 1, weight = 900) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily={NUNITO} fontWeight={weight} fontSize={size} fill={fill} opacity={o}>{s}</text>
);

const Axes: React.FC<{ a0: number; l0?: number; l120?: number; lE?: number; lW?: number; eastArrow?: number; n75?: number; tlab?: number }> = ({ a0, l0 = a0, l120 = a0, lE = a0, lW = a0, eastArrow = 1e9, n75 = 1e9, tlab = a0 }) => {
  const f = useCurrentFrame();
  const p = ease(f, a0, 22);
  const xe = GX0 + (GX1 - GX0 + 36) * p;
  const ye = GY0 - (GY0 - GY1 + 36) * p;
  return (
    <Stage>
      <line x1={GX0} y1={GY1} x2={GX1 + 20} y2={GY1} stroke="#cfd5e3" strokeWidth={4} strokeDasharray="12 10" opacity={p} />
      <line x1={GX0} y1={GY0} x2={xe} y2={GY0} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <line x1={GX0} y1={GY0} x2={GX0} y2={ye} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      {p > 0.97 && (
        <>
          <polygon points={`${GX1 + 24},${GY0 - 14} ${GX1 + 52},${GY0} ${GX1 + 24},${GY0 + 14}`} fill={INK} />
          <polygon points={`${GX0 - 14},${GY1 - 4} ${GX0},${GY1 - 36} ${GX0 + 14},${GY1 - 4}`} fill={INK} />
        </>
      )}
      {Array.from({ length: 9 }, (_, i) => (
        <line key={i} x1={gT(i * 15)} y1={GY0} x2={gT(i * 15)} y2={GY0 + 14} stroke={INK} strokeWidth={5} opacity={p} />
      ))}
      {txt(GX0, GY0 + 58, '0', 46, INK, 'middle', ease(f, l0, 10))}
      {txt(GX1, GY0 + 58, '120', 46, INK, 'middle', ease(f, l120, 10))}
      {txt((GX0 + GX1) / 2, GY0 + 100, 'time (s)', 42, C.muted, 'middle', ease(f, tlab, 10), 800)}
      {txt(GX0 - 24, GY1 + 15, 'East wall', 44, INK, 'end', ease(f, lE, 10))}
      {txt(GX0 - 24, GY0 + 15, 'West wall', 44, INK, 'end', ease(f, lW, 10))}
      {txt(GX0 - 24, GY1 + 64, '75 m', 44, C.muted, 'end', ease(f, n75, 10), 800)}
      <g opacity={ease(f, eastArrow, 12)}>
        <line x1={150} y1={620} x2={150} y2={330} stroke="#5b6b8c" strokeWidth={7} strokeLinecap="round" />
        <polygon points="132,350 150,300 168,350" fill="#5b6b8c" />
        <text transform="translate(100 470) rotate(-90)" textAnchor="middle" fontFamily={NUNITO} fontWeight={800} fontSize={42} fill="#5b6b8c">swimming east</text>
      </g>
    </Stage>
  );
};

const Trace: React.FC<{ pts: [number, number][]; p: number; color: string; w?: number; o?: number }> = ({ pts, p, color, w = 8, o = 1 }) =>
  p <= 0 ? null : <path d={partial(pts, p)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

const Sol1Graph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = [cue(scene, 2, 'So she touches'), cue(scene, 2, 'twenty-five,', 'touches'), cue(scene, 2, 'fifty', 'touches'), cue(scene, 2, 'seventy-five and', 'touches'), cue(scene, 2, 'one hundred', 'touches'), at(scene, 2, 0.99)];
  const pa = interpolate(f, k, [0, 1, 2, 3, 4, 5], clamp);
  const bs = cue(scene, 3, 'He touches');
  const pb = lin(f, bs, at(scene, 3, 0.97), 0, 8);
  const walls: [number, number, boolean][] = [[25, 75, true], [50, 0, false], [75, 75, true], [100, 0, false]];
  return (
    <Bg>
      <Axes a0={4} l0={cue(scene, 0, 'zero')} l120={cue(scene, 0, 'one hundred twenty')} tlab={cue(scene, 0, 'Time goes')} lE={cue(scene, 1, 'top is the east')} lW={cue(scene, 1, 'bottom is the west')} eastArrow={cue(scene, 1, 'Going up')} n75={cue(scene, 2, 'seventy-five over three')} />
      <Stage>
        <Trace pts={ANA} p={pa} color={GRN} />
        <Trace pts={BEN} p={pb} color={VIO} />
        {walls.map(([t, q, top], i) => {
          const s = pop(f, k[i + 1]);
          if (s <= 0.01) return null;
          return (
            <g key={t}>
              <circle cx={gT(t)} cy={gP(q)} r={14 * s} fill="#fff" stroke={GRN} strokeWidth={6} />
              {txt(gT(t), gP(q) + (top ? -26 : 62), String(t), 46, ANA_T, 'middle', Math.min(1, s))}
            </g>
          );
        })}
      </Stage>
      <Tag x={1490} y={190} start={cue(scene, 2, 'One length')} color={GRN} size={44}>Ana</Tag>
      <Eq x={1490} y={268} start={cue(scene, 2, 'seventy-five over three')} tex={'75 \\div 3 = 25 \\text{ s}'} size={52} color={ANA_T} />
      <Tag x={1490} y={420} start={cue(scene, 3, "Ben's")} color={VIO} size={44}>Ben</Tag>
      <Eq x={1490} y={498} start={cue(scene, 3, 'seventy-five over five')} tex={'75 \\div 5 = 15 \\text{ s}'} size={52} color={BEN_T} />
      <Tag x={1490} y={650} start={cue(scene, 3, 'every fifteen')} color="#2c3d55" size={44}>every 15 s</Tag>
    </Bg>
  );
};

// ---- Solution 1: count
const LineArrow: React.FC<{ who: 'a' | 'b'; t: number; start: number }> = ({ who, t, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0.01) return null;
  const pos = who === 'a' ? (s: number) => tri(3 * s) : (s: number) => tri(75 + 5 * s);
  const x0 = gT(t);
  const y0 = gP(pos(t));
  const dx = gT(t + 0.3) - x0;
  const dy = gP(pos(t + 0.3)) - y0;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <g transform={`translate(${x0} ${y0}) rotate(${ang})`} opacity={o}>
      <polygon points="22,0 -14,-17 -14,17" fill={who === 'a' ? GRN : VIO} stroke="#fff" strokeWidth={4} />
    </g>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const scan = lin(f, 6, at(scene, 0, 0.9), GX0, GX1);
  const scanO = ease(f, 4, 8) * (1 - ease(f, at(scene, 1, 0), 10));
  const rt: number[] = [
    cue(scene, 1, 'crossing one'),
    cue(scene, 2, 'Crossing two'),
    cue(scene, 2, 'crossing three'),
    cue(scene, 4, 'four to seven', undefined, 0.0),
    cue(scene, 4, 'four to seven', undefined, 0.05),
    cue(scene, 4, 'all head-on', undefined, 0.0),
    cue(scene, 4, 'all head-on', undefined, 0.07),
    cue(scene, 4, 'both lines go up'),
  ];
  const e8 = cue(scene, 5, 'eight times');
  const tau = lin(f, cue(scene, 3, 'Both swim'), at(scene, 3, 0.9));
  const sg = 1720 - 60 * tau;
  const sp = 1840 - 100 * tau;
  const ansAt = at(scene, 5, 0.9);
  return (
    <Bg>
      <Axes a0={-40} />
      <Stage>
        <rect x={scan - 14} y={GY1 - 20} width={28} height={GY0 - GY1 + 40} fill="rgba(60,131,246,0.16)" opacity={scanO} />
        <Trace pts={ANA} p={5} color={GRN} />
        <Trace pts={BEN} p={8} color={VIO} />
        {XS.map((x, i) => (
          <RingAt key={i} x={gT(x.t)} y={gP(x.p)} start={rt[i]} kind={x.k} label={i === 7 ? (f >= e8 ? '8' : undefined) : String(i + 1)} />
        ))}
        <LineArrow who="a" t={9.375 - 3} start={cue(scene, 1, 'goes up')} />
        <LineArrow who="b" t={9.375 - 3} start={cue(scene, 1, 'goes up')} />
        <LineArrow who="a" t={37.5 + 3} start={cue(scene, 2, 'BOTH lines')} />
        <LineArrow who="b" t={37.5 + 3} start={cue(scene, 2, 'BOTH lines')} />
        <LineArrow who="a" t={112.5 - 4} start={cue(scene, 4, 'both lines go up')} />
        <LineArrow who="b" t={112.5 - 4} start={cue(scene, 4, 'both lines go up')} />
        {/* legend */}
        <g opacity={ease(f, cue(scene, 1, 'head-on pass'), 10)}>
          <circle cx={1520} cy={160} r={22} fill="#fff" stroke={INK} strokeWidth={8} />
          {txt(1560, 175, 'head-on', 44, INK)}
        </g>
        <g opacity={ease(f, cue(scene, 3, 'catch-up'), 10)}>
          <circle cx={1520} cy={232} r={22} fill="#fff" stroke={AMB} strokeWidth={8} />
          {txt(1560, 247, 'catch-up', 44, INK)}
        </g>
        {/* mini pool: purple catching green from behind, both heading west */}
        <g opacity={ease(f, cue(scene, 3, 'Both swim'), 10)}>
          <rect x={1490} y={300} width={380} height={76} rx={8} fill={WATER} stroke={WATER_EDGE} strokeWidth={4} />
          <circle cx={sg} cy={338} r={24} fill={GRN} stroke="#fff" strokeWidth={4} />
          <circle cx={sp} cy={338} r={24} fill={VIO} stroke="#fff" strokeWidth={4} />
          <polygon points={`${sg - 54},338 ${sg - 30},326 ${sg - 30},350`} fill={ANA_T} />
          <polygon points={`${sp - 54},338 ${sp - 30},326 ${sp - 30},350`} fill={BEN_T} />
          {txt(1680, 416, 'both swim west', 40, C.muted, 'middle', 1, 800)}
        </g>
      </Stage>
      <Confetti x={1700} y={790} start={ansAt} seed={7} />
      <Say x={1490} y={190} start={at(scene, 0, 0.3)} end={at(scene, 1, 0)} size={44}>same spot =</Say>
      <Say x={1490} y={245} start={at(scene, 0, 0.3)} end={at(scene, 1, 0)} size={44}>lines cross</Say>
      <Eq x={1490} y={470} start={cue(scene, 5, 'Six head-on')} tex={'6 \\text{ head-on}'} size={50} />
      <Eq x={1490} y={545} start={cue(scene, 5, 'plus two')} tex={'+ \\, 2 \\text{ catch-ups}'} size={50} />
      <Eq x={1490} y={620} start={e8} tex={'= 8'} size={60} color={OK} />
      <AnsChip x={1700} y={790} start={ansAt} text="C  8" />
      <Chime at={ansAt} />
    </Bg>
  );
};

const AnsChip: React.FC<{ x: number; y: number; start: number; text: string; w?: number }> = ({ x, y, start, text, w = 330 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 62, width: w, height: 124, borderRadius: 40, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      {text}
    </div>
  );
};

// ================================================================= Solution 2: the loop
const G1: G = { x0: 420, len: 1100, yt: 310, yb: 620 };
const G2: G = { x0: 230, len: 700, yt: 320, yb: 530 };

const SolLoop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const R = gR(G1);
  const x1 = G1.x0 + G1.len;
  const behind = ease(f, cue(scene, 3, 'half a lap'), 14);
  const dAt = cue(scene, 3, 'Ben starts');
  const path = `M${x1 + R} ${gcy(G1)} A${R} ${R} 0 0 1 ${x1} ${G1.yb} H${G1.x0} A${R} ${R} 0 0 1 ${G1.x0 - R} ${gcy(G1)}`;
  return (
    <Bg>
      <LoopTrack g={G1} lane={110} topAt={-30} botAt={cue(scene, 0, 'turn the pool')} arcAt={cue(scene, 0, 'loop track', 'turn the pool')} arrowAt={cue(scene, 1, 'The trip east')} />
      <Say x={960} y={430} center start={cue(scene, 0, 'loop track', 'turn the pool')} end={at(scene, 2, 0)} size={60} color="#2c3d55">loop track</Say>
      <Say x={970} y={180} center start={cue(scene, 1, 'The trip east')} size={50} color={ANA_T}>trip east →</Say>
      <Say x={970} y={690} center start={cue(scene, 1, 'The trip west')} size={50} color={ANA_T}>← trip west</Say>
      <Eq x={960} y={410} center start={cue(scene, 2, 'seventy-five plus')} end={at(scene, 3, 0)} tex={'75 + 75 = 150 \\text{ m}'} size={56} />
      <Say x={960} y={500} center start={cue(scene, 2, 'Now nobody')} end={at(scene, 3, 0)} size={54} color={ERR}>no turning!</Say>
      <Stage>
        <path d={path} fill="none" stroke={VIO} strokeWidth={10} strokeDasharray="4 16" strokeLinecap="round" opacity={behind} />
      </Stage>
      <TDot g={G1} u={0} color={GRN} letter="A" a={dAt} />
      <TDot g={G1} u={75} color={VIO} letter="B" a={dAt} />
      <Eq x={960} y={425} center start={cue(scene, 3, 'half a lap')} tex={'\\dfrac{1}{2} \\text{ lap} = 75 \\text{ m behind}'} size={52} color={BEN_T} />
    </Bg>
  );
};

const SolCatch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 2, 0.04);
  const t1 = at(scene, 2, 0.5);
  const tau = lin(f, t0, t1, 0, 37.5);
  const ringAt = t1 + 2;
  const [rx, ry] = trackPos(G2, 112.5);
  return (
    <Bg>
      <LoopTrack g={G2} lane={84} arrowAt={-20} />
      <TDot g={G2} u={3 * tau} color={GRN} letter="A" />
      <TDot g={G2} u={75 + 5 * tau} color={VIO} letter="B" />
      <Stage>
        <RingAt x={rx} y={ry} start={ringAt} kind="c" r={48} hollow />
      </Stage>
      <Tag x={1120} y={140} start={at(scene, 0, 0.05)} color={VIO} size={44}>Ben gains</Tag>
      <Eq x={1120} y={215} start={cue(scene, 0, 'five minus three')} tex={'5 - 3 = 2 \\text{ m/s}'} size={54} />
      <Eq x={1120} y={310} start={cue(scene, 1, 'two times one hundred')} tex={'2 \\times 120 = 240 \\text{ m}'} size={54} />
      <Tag x={230} y={625} start={ringAt} end={at(scene, 3, 0)} color={AMB} size={46}>gained 75</Tag>
      <Tag x={520} y={625} start={cue(scene, 2, 'one more full lap')} end={at(scene, 3, 0)} color="#2c3d55" size={46}>+ one more lap</Tag>
      <NumLine x={1160} y={520} w={600} axisMax={240} barMax={240} barAt={at(scene, 3, 0.02)} title="meters gained"
        ticks={[
          { v: 75, at: cue(scene, 3, 'Seventy-five'), ok: true },
          { v: 225, at: cue(scene, 3, 'two hundred twenty-five'), ok: true },
        ]} />
      <Eq x={1120} y={700} start={cue(scene, 3, 'seventy-five plus', 'then')} tex={'75 + 150 = 225'} size={54} />
      <Card x={130} y={710} w={0} start={cue(scene, 3, 'two times')} color={AMB} style={{ width: 'auto', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, padding: '10px 32px' }}>2 catch-ups</Card>
    </Bg>
  );
};

const SolHeadon: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tau2 = lin(f, at(scene, 1, 0.3), at(scene, 1, 0.92), 0, 6);
  const tau5 = lin(f, at(scene, 4, 0.05), at(scene, 4, 0.42), 0, 9.375);
  const meet = at(scene, 4, 0.44);
  const l1 = at(scene, 1, 0);
  const l2e = at(scene, 2, 0);
  const l5s = at(scene, 4, 0);
  const l6s = at(scene, 5, 0);
  const tieX = (p: number) => gx(G2, p);
  const tl = (c: number) => cue(scene, 5, c === 75 ? 'seventy-five' : c === 225 ? 'two hundred twenty-five' : c === 375 ? 'three hundred seventy-five' : c === 525 ? 'five hundred twenty-five' : c === 675 ? 'six hundred seventy-five' : 'eight hundred twenty-five');
  return (
    <Bg>
      <LoopTrack g={G2} lane={84} arrowAt={-20} />
      {/* L1: same pool spot, opposite sides */}
      <Fade a={-5} b={l1}>
        <Stage>
          <line x1={tieX(45)} y1={G2.yt} x2={tieX(45)} y2={G2.yb} stroke={INK} strokeWidth={6} strokeDasharray="10 9" />
        </Stage>
        <TDot g={G2} u={45} color={GRN} letter="A" />
        <TDot g={G2} u={105} color={VIO} letter="B" />
      </Fade>
      <Say x={1120} y={160} start={at(scene, 0, 0.15)} end={l1} size={46} color={INK}>head-on = same pool spot,</Say>
      <Say x={1120} y={225} start={at(scene, 0, 0.35)} end={l1} size={46} color={INK}>opposite sides of the track</Say>
      {/* L2: mirror twin */}
      <Fade a={l1} b={at(scene, 2, 0)}>
        <Stage>
          <line x1={tieX(75 - 5 * tau2)} y1={G2.yt} x2={tieX(75 - 5 * tau2)} y2={G2.yb} stroke="#9aa3b5" strokeWidth={5} strokeDasharray="8 8" opacity={ease(f, at(scene, 1, 0.3), 8)} />
        </Stage>
        <TDot g={G2} u={0} color={GRN} letter="A" a={l1} />
        <TDot g={G2} u={75 + 5 * tau2} color={VIO} letter="B" a={l1} />
        <TDot g={G2} u={75 - 5 * tau2} color={VIO} letter="B" hollow a={at(scene, 1, 0.25)} />
      </Fade>
      <Say x={1120} y={160} start={at(scene, 1, 0.2)} end={at(scene, 2, 0)} size={50} color={BEN_T}>Ben's mirror twin</Say>
      {/* L3 .. L5 */}
      <Fade a={at(scene, 2, 0)} b={l5s}>
        <TDot g={G2} u={1.3} color={GRN} letter="A" />
        <TDot g={G2} u={73.7} color={VIO} letter="B" hollow />
        <Stage>
          <polygon points={`${gx(G2, 1.3) + 46},${G2.yt - 16} ${gx(G2, 1.3) + 78},${G2.yt} ${gx(G2, 1.3) + 46},${G2.yt + 16}`} fill={ANA_T} />
          <polygon points={`${gx(G2, 73.7) - 46},${G2.yt - 16} ${gx(G2, 73.7) - 78},${G2.yt} ${gx(G2, 73.7) - 46},${G2.yt + 16}`} fill={BEN_T} />
        </Stage>
      </Fade>
      <Fade a={l5s} b={l6s}>
        <TDot g={G2} u={3 * tau5} color={GRN} letter="A" />
        <TDot g={G2} u={75 - 5 * tau5} color={VIO} letter="B" hollow />
      </Fade>
      <Fade a={meet} b={l6s}>
        <Stage>
          <RingAt x={gx(G2, 28.125)} y={G2.yt} start={meet} kind="h" r={46} hollow />
        </Stage>
      </Fade>
      <Tag x={130} y={640} start={cue(scene, 4, 'seventy-five meters')} end={at(scene, 5, 0)} color={INK} size={46}>first: 75 m</Tag>
      <Tag x={130} y={720} start={cue(scene, 4, 'one hundred fifty')} end={at(scene, 5, 0)} color="#2c3d55" size={46}>then + 150 each lap</Tag>
      <Eq x={1120} y={170} start={cue(scene, 2, 'three plus five')} tex={'3 + 5 = 8 \\text{ m/s}'} size={54} />
      <Eq x={1120} y={265} start={cue(scene, 3, 'eight times')} tex={'8 \\times 120 = 960 \\text{ m}'} size={54} />
      <NumLine x={1140} y={470} w={700} axisMax={1000} barMax={960} barAt={l6s - 10} title="meters closed" end={at(scene, 7, 0)}
        ticks={[
          ...[75, 225, 375, 525, 675, 825].map((v) => ({ v, at: tl(v), ok: true })),
          { v: 975, at: cue(scene, 6, 'nine hundred seventy-five'), bad: true },
        ]} />
      <Eq x={1120} y={670} start={cue(scene, 6, 'Six head-on')} end={at(scene, 7, 0)} tex={'6 + 2 = 8'} size={60} color={OK} />
      <Say x={1480} y={680} start={cue(scene, 6, 'Eight again')} end={at(scene, 7, 0)} size={50} color={OK}>Eight again!</Say>
      <Card x={130} y={660} w={0} start={at(scene, 7, 0.15)} color={OK} style={{ width: 'auto', whiteSpace: 'nowrap', fontSize: 46, fontWeight: 800, lineHeight: 1.3, padding: '12px 30px' }}>
        use this one when the swim<br />is too long to draw
      </Card>
    </Bg>
  );
};

// ================================================================= traps
const TCard: React.FC<{ x: number; y: number; start: number; chip: string; h?: number; side?: React.ReactNode; children?: React.ReactNode }> = ({ x, y, start, chip, side, h = 330, children }) => (
  <Card x={x} y={y} w={830} start={start} color={ERR} style={{ padding: '16px 26px', minHeight: h }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
      <div style={{ background: ERR, color: '#fff', borderRadius: 18, padding: '2px 26px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>{chip}</div>
      {side}
    </div>
    {children}
  </Card>
);
const FadeIn: React.FC<{ a: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ a, children, style }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: ease(f, a, 12), ...style }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = at(scene, 0, 0.02);
  const forgot = cue(scene, 0, 'forgets');
  const ring = (cx: number) => (
    <g>
      <circle cx={cx} cy={36} r={30} fill="none" stroke="#b4bac6" strokeWidth={8} strokeDasharray="10 8" />
    </g>
  );
  return (
    <Bg>
      <TCard x={100} y={105} start={a0} chip="A  6" h={322}>
        <FadeIn a={cue(scene, 0, 'counts only')} style={{ marginTop: 10 }}>
          <Tex tex={'6 \\text{ head-on} + \\cancel{2 \\text{ catch-ups}}'} size={46} />
        </FadeIn>
        <FadeIn a={forgot} style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 4 }}>
          <svg width={160} height={72} viewBox="0 0 160 72">{ring(40)}{ring(120)}</svg>
          <span style={{ fontSize: 44, fontWeight: 800, color: ERR }}>forgot!</span>
        </FadeIn>
      </TCard>
      <TCard x={990} y={105} start={at(scene, 1, 0.02)} chip="B  7" h={322} side={<FadeIn a={at(scene, 1, 0.12)} style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.2 }}>every catch-up needs a full lap?</FadeIn>} />
      <NumLine x={1040} y={315} w={620} axisMax={240} barMax={240} barAt={cue(scene, 1, 'Two hundred forty')}
        ticks={[{ v: 150, at: cue(scene, 1, 'one hundred fifty') }]} />
      <Say x={1500} y={370} start={cue(scene, 1, 'only once')} size={40} color={ERR}>fits once</Say>
      <TCard x={100} y={432} h={325} start={at(scene, 2, 0.02)} chip="D  9" side={<FadeIn a={at(scene, 2, 0.12)} style={{ fontSize: 36, fontWeight: 800, lineHeight: 1.2 }}>a catch-up every 75 m?</FadeIn>} />
      <NumLine x={150} y={640} w={620} axisMax={240} barMax={240} barAt={cue(scene, 2, 'Three times')}
        ticks={[75, 150, 225].map((v, i) => ({ v, at: cue(scene, 2, 'every seventy-five', undefined, 0.04 * i) }))} />
      <Eq x={150} y={525} start={cue(scene, 2, 'Three times')} tex={'3 \\times 75 \\le 240'} size={46} />
      <TCard x={990} y={432} h={325} start={at(scene, 3, 0.02)} chip="E  10">
        <FadeIn a={at(scene, 3, 0.3)} style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 8 }}>
          <Tex tex={'975 \\div 8 \\approx 122 \\text{ s}'} size={44} />
          <MarkIcon ok={false} size={50} start={cue(scene, 3, 'about one hundred')} />
        </FadeIn>
        <FadeIn a={cue(scene, 3, 'next catch-up')} style={{ marginTop: 6 }}>
          <Tex tex={'225 + 150 = 375 \\text{ m}'} size={44} />
        </FadeIn>
        <FadeIn a={cue(scene, 3, 'is over three')} style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 4 }}>
          <Tex tex={'375 \\div 2 > 3 \\text{ min}'} size={44} />
          <MarkIcon ok={false} size={50} start={cue(scene, 3, 'over three')} />
        </FadeIn>
      </TCard>
    </Bg>
  );
};

// ================================================================= variant
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Tag x={960} y={150} center start={at(scene, 0, 0.02)} size={70} color={GRN}>Your turn!</Tag>
    <Pool x={335} y={400} W={1250} H={120} len="60 m" aTag="Ana 1 m/s" bTag="Ben 5 m/s" start={at(scene, 0, 0.25)} lenAt={cue(scene, 0, 'sixty meters')} spdAt={cue(scene, 0, 'one meter')} />
    <Card x={210} y={620} w={1500} start={at(scene, 1, 0.02)} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.3, padding: '18px 34px' }}>
      They start at <Mark on={cue(scene, 1, 'opposite ends')}>opposite ends</Mark>. In the <Mark on={cue(scene, 1, 'first minute')}>first minute</Mark>, how many times are they at the same spot?
    </Card>
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={130} w={1100} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.32, padding: '18px 30px' }}>
      A pool is 60 meters long. Ana swims 1 meter per second, and Ben swims 5. They start at opposite ends. In the first minute, how many times are they at the same spot?
    </Card>
    <Pool x={290} y={560} W={900} H={100} len="60 m" aTag="Ana 1 m/s" bTag="Ben 5 m/s" start={0} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </Bg>
);

// ================================================================= variant answer
const G3: G = { x0: 230, len: 600, yt: 245, yb: 425 };
const VAnswer: SceneComponent = ({ scene }) => {
  const l2 = at(scene, 1, 0);
  const ansAt = at(scene, 3, 0.9);
  const tk = (v: number, phrase: string, from?: string, extra: Record<string, unknown> = {}) => ({ v, at: cue(scene, 1, phrase, from), ok: true, ...extra });
  return (
    <Bg>
      <Confetti x={1700} y={380} start={ansAt} seed={9} />
      <LoopTrack g={G3} lane={74} end={l2} arrowAt={-20} />
      <Eq x={1000} y={170} start={cue(scene, 0, 'sixty plus')} end={l2} tex={'60 + 60 = 120 \\text{ m}'} size={56} />
      <Eq x={1000} y={290} start={cue(scene, 0, 'one plus five')} end={l2} tex={'1 + 5 = 6 \\text{ m/s}'} size={56} />
      <Eq x={140} y={130} start={cue(scene, 1, 'Six times')} tex={'6 \\times 60 = 360 \\text{ m}'} size={54} />
      <NumLine x={220} y={300} w={1400} axisMax={360} barMax={360} barAt={at(scene, 1, 0.3)} title="meters closed"
        ticks={[tk(60, 'sixty', 'Meetings'), tk(180, 'one hundred eighty'), tk(300, 'three hundred')]} />
      <Say x={(220 + 1400 * 120 / 360)} y={235} center start={cue(scene, 1, 'every lap more')} size={44} color={C.muted}>+120</Say>
      <Say x={(220 + 1400 * 240 / 360)} y={235} center start={cue(scene, 1, 'one hundred eighty')} size={44} color={C.muted}>+120</Say>
      <Tag x={1330} y={130} start={cue(scene, 1, 'Three head-on')} color="#2c3d55" size={46}>3 head-on</Tag>
      <Eq x={140} y={490} start={cue(scene, 2, 'five minus one')} tex={'5 - 1 = 4 \\text{ m/s}'} size={54} />
      <Eq x={700} y={490} start={cue(scene, 2, 'Four times')} tex={'4 \\times 60 = 240 \\text{ m}'} size={54} />
      <NumLine x={220} y={690} w={1400} axisMax={360} barMax={240} barAt={at(scene, 3, 0.04)} title="meters gained"
        ticks={[
          { v: 60, at: cue(scene, 3, 'sixty'), ok: true },
          { v: 180, at: cue(scene, 3, 'one hundred eighty'), ok: true },
          { v: 300, at: cue(scene, 3, 'three hundred'), bad: true },
        ]} />
      <Eq x={1210} y={490} start={cue(scene, 3, 'Three plus two')} tex={'3 + 2 ='} size={60} />
      <AnsChip x={1700} y={540} start={ansAt} text="5" w={190} />
      <Chime at={ansAt} />
    </Bg>
  );
};

// ================================================================= recap
const G4: G = { x0: 560, len: 600, yt: 400, yb: 590 };
const RowCard: React.FC<{ y: number; start: number; color: string; children: React.ReactNode }> = ({ y, start, color, children }) => (
  <Card x={160} y={y} w={1600} start={start} color={color} style={{ fontSize: 56, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 30, padding: '16px 40px' }}>{children}</Card>
);
const RingIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width={64} height={64} viewBox="0 0 64 64"><circle cx={32} cy={32} r={24} fill="#fff" stroke={color} strokeWidth={9} /></svg>
);
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <LoopTrack g={G4} lane={80} end={at(scene, 1, 0)} topAt={-30} botAt={at(scene, 0, 0.35)} arcAt={at(scene, 0, 0.55)} />
    <Say x={960} y={200} center start={at(scene, 0, 0.2)} end={at(scene, 1, 0)} size={64} color="#2c3d55">loop = 2 lengths</Say>
    <RowCard y={170} start={at(scene, 1, 0.05)} color={INK}>
      <RingIcon color={INK} /> head-on: speeds <span style={{ color: OK }}>ADDED</span>
    </RowCard>
    <RowCard y={340} start={cue(scene, 1, 'catch-ups use')} color={AMB}>
      <RingIcon color={AMB} /> catch-up: speeds <span style={{ color: ERR }}>SUBTRACTED</span>
    </RowCard>
    <Card x={160} y={540} w={1600} start={at(scene, 2, 0.05)} color={VIO} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, padding: '18px 40px', textAlign: 'center' }}>
      From opposite ends: the first meeting needs <span style={{ color: VIO }}>1 length</span> closed, then each later one <span style={{ color: VIO }}>a full lap</span> more.
    </Card>
    <SignOff start={at(scene, 3, 0.1)} text="Happy swimming!" />
  </Bg>
);

// ================================================================= wiring
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-graph': Sol1Graph,
  'sol1-count': Sol1Count,
  'sol2-loop': SolLoop,
  'sol2-catch': SolCatch,
  'sol2-headon': SolHeadon,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ================================================================= thumbnail: the pool, two swimmers, no answer
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Only <span style={{ color: ERR }}>6</span></span>, <span key="b">meetings?</span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <rect x={30} y={230} width={620} height={150} rx={8} fill={WATER} stroke={WATER_EDGE} strokeWidth={6} />
      <rect x={14} y={222} width={16} height={166} rx={4} fill="#4a5060" />
      <rect x={650} y={222} width={16} height={166} rx={4} fill="#4a5060" />
      <line x1={170} y1={170} x2={510} y2={170} stroke="#8a91a0" strokeWidth={6} />
      <line x1={170} y1={150} x2={170} y2={190} stroke="#8a91a0" strokeWidth={6} />
      <line x1={510} y1={150} x2={510} y2={190} stroke="#8a91a0" strokeWidth={6} />
      <rect x={250} y={130} width={180} height={80} fill={C.bg} />
      <text x={340} y={190} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={68} fill={INK}>75 m</text>
      <circle cx={100} cy={305} r={52} fill={GRN} stroke="#fff" strokeWidth={7} />
      <circle cx={580} cy={305} r={52} fill={VIO} stroke="#fff" strokeWidth={7} />
      <text x={170} y={324} fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={ANA_T}>→</text>
      <text x={510} y={324} textAnchor="end" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={BEN_T}>←</text>
      <text x={30} y={470} fontFamily={NUNITO} fontWeight={900} fontSize={72} fill={ANA_T}>3 m/s</text>
      <text x={650} y={470} textAnchor="end" fontFamily={NUNITO} fontWeight={900} fontSize={72} fill={BEN_T}>5 m/s</text>
      {[0, 1].map((i) => (
        <g key={i} transform={i ? 'translate(680 0) scale(-1 1)' : undefined}>
          <g transform="translate(26 222) scale(1.35)" fill="none" stroke="#8a91a0" strokeWidth={7} strokeLinecap="round">
            <path d="M12 0 C12 -44 76 -44 76 -4" />
            <polygon points="64,-10 76,6 88,-10" fill="#8a91a0" stroke="none" />
          </g>
        </g>
      ))}
    </svg>
  </ThumbFrame>
);
