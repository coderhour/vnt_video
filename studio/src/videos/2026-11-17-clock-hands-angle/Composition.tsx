import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Choices, Confetti, Mark } from '../../lib/ui';
import {
  AnswerChip, Arc, Arrowhead, CHIME, Card, Cross, Diameter, Dot, FAR, Face, G7, GHOST, H7, H8, Hand, Hub, INK, Lab, Legend, M, MIR, NEAR, OK, P, Pulse, RED, SLUG, TICK, Tag, TexAt, Txt,
  V5, V8, V8h, VFAR, VNEAR, Wedge, hourAt, minAt, vis, wordT,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const m = <Tex tex="m" size={44} />;
const SOFT_G = 'rgba(12, 194, 129, 0.2)';
const SOFT_V = 'rgba(123, 97, 255, 0.2)';
const SOFT_M = 'rgba(245, 159, 10, 0.22)';
const SOFT_R = 'rgba(239, 67, 67, 0.16)';
const TINT = 'rgba(60, 131, 246, 0.10)';

/** A clock with its hands, relative to (cx, cy, r). */
const hourLen = (r: number) => r * 0.56;
const minLen = (r: number) => r * 0.84;

// ---------- the question card, shared by question / name / try1 ----------
const QCard: React.FC<{ scene: Scene; w?: number; y?: number; size?: number; marks?: boolean }> = ({ scene, w = 950, y = 160, size = 44, marks = true }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const M_ = (on: number, c: React.ReactNode) => (marks ? <Mark on={on}>{c}</Mark> : c);
  return (
    <Card x={80} y={y} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      Here {m} is a number of minutes between {M_(a(0, 0.5), '0 and 30')}. The smaller angle between the hands at {M_(a(1, 0.45), <>{m} minutes after 7:00</>)} is {M_(a(2, 0.05), 'the same')} as the smaller angle at{' '}
      {M_(a(2, 0.45), <>{m} minutes after 8:00</>)}. {M_(a(3, 0.1), 'What is that angle, in degrees?')}
    </Card>
  );
};
const CHOICE_ITEMS = (scene: Scene | null) =>
  [15, 30, 150, 165, 180].map((v, i) => {
    if (!scene) return <span key={i}>{v}</span>;
    const l = scene.lines[4];
    const words = ['fifteen', 'thirty', 'one hundred fifty', 'one hundred sixty-five', 'one hundred eighty'];
    return (
      <Pulse key={i} at={at(scene, 4, wordT(l.text, words[i]))}>
        {v}
      </Pulse>
    );
  });
const ChoiceRow: React.FC<{ scene: Scene | null; y: number; start?: number }> = ({ scene, y, start = 6 }) => <Choices x={80} y={y} start={(i) => start + i * 3} items={CHOICE_ITEMS(scene)} />;

/** Two small clocks, hour hands only (minute hand hidden, or a ghost "?"). */
const TwoClocks: React.FC<{ cx1: number; cx2: number; cy: number; r: number; ns?: number; ghost?: number; start?: number; ring1?: number; ring2?: number; label?: boolean }> = ({ cx1, cx2, cy, r, ns = 48, ghost, ring1, ring2 }) => {
  const f = useCurrentFrame();
  const ring = (cx: number, at_: number | undefined) =>
    at_ === undefined ? null : <circle cx={cx} cy={cy} r={r + 14} fill="none" stroke={MIR} strokeWidth={10} opacity={Math.max(0, 1 - Math.abs(f - at_ - 14) / 22) * 1.2} />;
  return (
    <>
      <Face cx={cx1} cy={cy} r={r} ns={ns} />
      <Face cx={cx2} cy={cy} r={r} ns={ns} />
      {ring(cx1, ring1)}
      {ring(cx2, ring2)}
      <Hand cx={cx1} cy={cy} len={hourLen(r)} t={H7} color={G7} w={r * 0.06} />
      <Hand cx={cx2} cy={cy} len={hourLen(r)} t={H8} color={V8} w={r * 0.06} />
      {ghost !== undefined && (
        <>
          <Hand cx={cx1} cy={cy} len={minLen(r)} t={GHOST} color={C.muted} w={r * 0.04} dashed o={ghost} q={ns} />
          <Hand cx={cx2} cy={cy} len={minLen(r)} t={GHOST} color={C.muted} w={r * 0.04} dashed o={ghost} q={ns} />
        </>
      )}
      <Hub cx={cx1} cy={cy} />
      <Hub cx={cx2} cy={cy} />
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const r = 290;
  const cy = 440;
  const o2 = vis(f, a(0, 0.5));
  return (
    <Bg>
      <Stage>
        <TwoClocks cx1={470} cx2={1450} cy={cy} r={r} ns={56} />
        <g opacity={o2}>
          <path d="M800 440 H1000 M960 395 L1005 440 L960 485" stroke={C.muted} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </Stage>
      <Txt x={470} y={770} w={600} align="center" start={2} size={50}>
        just after 7:00
      </Txt>
      <Txt x={1450} y={770} w={600} align="center" start={a(0, 0.5)} size={50}>
        one hour later
      </Txt>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <QCard scene={scene} />
      <ChoiceRow scene={scene} y={620} />
      <Stage>
        <TwoClocks cx1={1250} cx2={1650} cy={440} r={190} ns={46} ring1={a(1, 0.4)} ring2={a(2, 0.4)} />
      </Stage>
      <Txt x={1250} y={655} w={380} align="center" start={a(1, 0.4)} size={42}>
        m minutes after 7:00
      </Txt>
      <Txt x={1650} y={655} w={380} align="center" start={a(2, 0.4)} size={42}>
        m minutes after 8:00
      </Txt>
    </Bg>
  );
};

const Name: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard scene={scene} marks={false} />
    <ChoiceRow scene={null} y={620} start={0} />
    <Stage>
      <TwoClocks cx1={1250} cx2={1650} cy={440} r={190} ns={46} />
    </Stage>
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const r = 235;
  const cy = 400;
  return (
    <Bg>
      <Stage>
        <TwoClocks cx1={450} cx2={1470} cy={cy} r={r} ghost={vis(f, a(0, 0.25))} />
      </Stage>
      <Txt x={960} y={290} w={420} align="center" start={a(0, 0.5)} size={42} color={C.ink}>
        same m
        <br />
        same minute hand
      </Txt>
      <Txt x={450} y={660} w={560} align="center" start={a(1, 0.2)} size={44} color={G7}>
        a bit past 7
      </Txt>
      <Txt x={1470} y={660} w={560} align="center" start={a(1, 0.5)} size={44} color={V8}>
        a bit past 8
      </Txt>
      <Tag x={510} y={740} w={900} start={a(1, 0.7)} size={44} color={C.primary}>
        Find the angle both times share
      </Tag>
    </Bg>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard scene={scene} marks={false} />
    <ChoiceRow scene={null} y={620} start={4} />
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </Bg>
);

// ---------- Solution 1 ----------
const BC = { cx: 560, cy: 470, r: 300 };
const BigFace = () => <Face cx={BC.cx} cy={BC.cy} r={BC.r} ns={54} />;
const Legends: React.FC<{ start: number; l5?: boolean }> = ({ start, l5 }) => (
  <>
    <Legend x={1000} y={170} start={start} color={G7}>
      {l5 ? '5:m' : '7:m'} hour hand
    </Legend>
    <Legend x={1000} y={240} start={start + 6} color={V8}>
      8:m hour hand
    </Legend>
  </>
);

const Facts: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const { cx, cy, r } = BC;
  const sweep = ease(f, a(1, 0.3), 40);
  const th = H7 + 30 * sweep;
  const [lx, ly] = P(cx, cy, 175, 15);
  const [l2x, l2y] = P(cx, cy, r + 48, (H7 + H8) / 2 - 12);
  return (
    <Bg>
      <Stage>
        <BigFace />
        <Wedge cx={cx} cy={cy} r={r * 0.93} t0={0} t1={30} fill={SOFT_G} o={vis(f, a(0, 0.35), a(1, 0.05))} />
        <Lab x={lx} y={ly} size={46} color={G7} o={vis(f, a(0, 0.55), a(1, 0.05))}>
          30°
        </Lab>
        {f >= a(1, 0.0) && f < a(2, 0.0) && <Arc cx={cx} cy={cy} r={125} t0={H7} t1={th} color={MIR} w={12} />}
        {f >= a(2, 0.0) && <Wedge cx={cx} cy={cy} r={r * 0.93} t0={H7} t1={H8} fill={SOFT_M} o={vis(f, a(2, 0.0))} />}
        {f >= a(2, 0.0) && (
          <Lab x={l2x} y={l2y} size={46} color={MIR} o={vis(f, a(2, 0.2))}>
            30°
          </Lab>
        )}
        <Hand cx={cx} cy={cy} len={hourLen(r)} t={f < a(2, 0) ? th : H7} color={G7} w={18} o={f < a(2, 0) ? 1 : 1} />
        {f >= a(2, 0.15) && <Hand cx={cx} cy={cy} len={hourLen(r)} t={H8} color={V8} w={18} o={vis(f, a(2, 0.15))} />}
        <Hub cx={cx} cy={cy} />
      </Stage>
      <TexAt x={1000} y={210} tex={`360° \\div 12 = 30°`} start={a(0, 0.2)} size={72} />
      <TexAt x={1000} y={360} tex={`1 \\text{ hour} \\to 30°`} start={a(1, 0.3)} size={72} color={MIR} />
      <Txt x={1000} y={510} w={880} start={a(2, 0.2)} size={52}>
        <span style={{ color: V8 }}>8:m</span> hour hand
        <br />= <span style={{ color: G7 }}>7:m</span> hour hand + 30°
      </Txt>
    </Bg>
  );
};

const Overlay: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const { cx, cy, r } = BC;
  const slide = ease(f, a(1, 0.05), 24);
  const gt = GHOST + (NEAR - GHOST) * slide;
  const ghostO = f < a(2, 0.35) ? vis(f, a(0, 0.5)) : 1 - ease(f, a(2, 0.35), 12);
  const [h1x, h1y] = P(cx, cy, r + 64, 221.6 - 4);
  const [h2x, h2y] = P(cx, cy, r + 64, 236.6 + 4);
  return (
    <Bg>
      <Stage>
        <BigFace />
        <Wedge cx={cx} cy={cy} r={r * 0.93} t0={H7} t1={H8} fill={SOFT_M} o={vis(f, a(2, 0.2))} />
        <Arc cx={cx} cy={cy} r={125} t0={H7} t1={NEAR} color={G7} w={14} p={ease(f, a(1, 0.4), 22)} />
        <Arc cx={cx} cy={cy} r={125} t0={NEAR} t1={H8} color={V8} w={14} p={ease(f, a(1, 0.55), 22)} />
        <Diameter cx={cx} cy={cy} r={r} t={FAR} color={MIR} p={ease(f, a(2, 0.25), 28)} w={10} />
        <Hand cx={cx} cy={cy} len={hourLen(r)} t={H7} color={G7} w={18} o={vis(f, 0)} />
        <Hand cx={cx} cy={cy} len={hourLen(r)} t={H8} color={V8} w={18} o={vis(f, 2)} />
        <Hand cx={cx} cy={cy} len={minLen(r)} t={f < a(1, 0.05) ? GHOST : gt} color={C.muted} w={11} dashed o={ghostO} q={56} />
        <Hub cx={cx} cy={cy} />
        <Lab x={h1x} y={h1y} size={46} color={G7} o={vis(f, a(2, 0.6))} anchor="end">
          15°
        </Lab>
        <Lab x={h2x} y={h2y} size={46} color={V8} o={vis(f, a(2, 0.7))} anchor="end">
          15°
        </Lab>
      </Stage>
      <Legends start={a(0, 0.15)} />
      <Txt x={1000} y={340} w={880} start={a(0, 0.5)} end={a(1, 0.0)} size={50}>
        both hour hands, one minute hand
      </Txt>
      <Txt x={1000} y={340} w={880} start={a(1, 0.3)} end={a(2, 0.0)} size={50}>
        <span style={{ color: C.muted }}>?</span> is equally far from both
      </Txt>
      <Txt x={1000} y={340} w={880} start={a(2, 0.35)} end={a(3, 0.0)} size={50} color={MIR}>
        mirror line: 30° = 15° + 15°
      </Txt>
      <Txt x={1000} y={340} w={880} start={a(3, 0.15)} size={50}>
        equally far = <span style={{ color: MIR }}>on the mirror line</span>
      </Txt>
    </Bg>
  );
};

const SolEnd: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const { cx, cy, r } = BC;
  const [nx, ny] = P(cx, cy, r, NEAR);
  const [fx, fy] = P(cx, cy, r + 50, FAR);
  const swing = ease(f, a(2, 0.15), 26);
  return (
    <Bg>
      <Stage>
        <BigFace />
        {/* left half = 180..360, right half = 0..180 */}
        <Wedge cx={cx} cy={cy} r={r * 0.99} t0={180} t1={360} fill={TINT} o={vis(f, a(0, 0.3))} />
        <Wedge cx={cx} cy={cy} r={r * 0.99} t0={0} t1={180} fill={SOFT_G} o={vis(f, a(1, 0.2))} />
        <Diameter cx={cx} cy={cy} r={r} t={FAR} color={MIR} w={10} />
        <Hand cx={cx} cy={cy} len={hourLen(r)} t={H7} color={G7} w={18} />
        <Hand cx={cx} cy={cy} len={hourLen(r)} t={H8} color={V8} w={18} />
        {f >= a(2, 0.1) && <Hand cx={cx} cy={cy} len={minLen(r)} t={swing * FAR} color={INK} w={12} />}
        <Hub cx={cx} cy={cy} />
        <Dot x={nx} y={ny} color={MIR} o={vis(f, a(0, 0.25))} />
        <Lab x={nx - 38} y={ny + 44} size={46} color={MIR} anchor="end" o={vis(f, a(0, 0.3))}>
          near end
        </Lab>
        <Cross x={nx} y={ny} o={vis(f, a(1, 0.5))} />
        <Lab x={fx + 12} y={fy - 8} size={46} color={INK} anchor="start" o={vis(f, a(2, 0.55))}>
          far end
        </Lab>
      </Stage>
      <Txt x={30} y={440} w={230} size={46} color={C.blue} start={a(0, 0.35)}>
        left half
      </Txt>
      <Txt x={900} y={330} w={760} size={46} color={G7} start={a(1, 0.15)}>
        before half past, the minute hand is on this side
      </Txt>
    </Bg>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const { cx, cy, r } = BC;
  const [l1x, l1y] = P(cx, cy, 150, H7 - 18);
  const [l2x, l2y] = P(cx, cy, 148, (FAR + H7) / 2);
  const [l3x, l3y] = P(cx, cy, 168, (H8 + FAR + 360) / 2);
  const [l4x, l4y] = P(cx, cy, 150, H8 + 18);
  return (
    <Bg>
      <Stage>
        <BigFace />
        <Diameter cx={cx} cy={cy} r={r} t={FAR} color={MIR} w={f >= a(0, 0.1) && f < a(1, 0) ? 16 : 10} />
        {/* L1: 15 deg between near end and the 7:m hand */}
        <Arc cx={cx} cy={cy} r={180} t0={H7} t1={NEAR} color={G7} w={14} p={ease(f, a(1, 0.4), 18)} />
        {/* L2: the 165 arc, minute hand -> 7:m hand */}
        <Arc cx={cx} cy={cy} r={85} t0={FAR} t1={H7} color={OK} w={16} p={ease(f, a(2, 0.4), 40)} />
        {/* L3: 15 past the near end, and 165 the other way round */}
        <Arc cx={cx} cy={cy} r={180} t0={NEAR} t1={H8} color={V8} w={14} p={ease(f, a(3, 0.15), 18)} />
        <Arc cx={cx} cy={cy} r={125} t0={H8} t1={FAR + 360} color={OK} w={16} dashed p={ease(f, a(3, 0.4), 40)} />
        <Hand cx={cx} cy={cy} len={hourLen(r)} t={H7} color={G7} w={18} />
        <Hand cx={cx} cy={cy} len={hourLen(r)} t={H8} color={V8} w={18} />
        <Hand cx={cx} cy={cy} len={minLen(r)} t={FAR} color={INK} w={12} />
        <Hub cx={cx} cy={cy} />
        <Lab x={l1x} y={l1y} size={46} color={G7} o={vis(f, a(1, 0.5))}>
          15°
        </Lab>
        <Lab x={l4x} y={l4y} size={46} color={V8} o={vis(f, a(3, 0.3))}>
          15°
        </Lab>
        <Lab x={l2x} y={l2y} size={46} color={OK} o={vis(f, a(2, 0.75))}>
          165°
        </Lab>
        <Lab x={l3x} y={l3y} size={46} color={OK} o={vis(f, a(3, 0.8))}>
          165°
        </Lab>
      </Stage>
      <Legends start={0} />
      <TexAt x={1000} y={300} tex={`\\text{far end} \\to \\text{near end} = 180°`} start={a(0, 0.35)} size={54} color={MIR} />
      <TexAt x={1000} y={390} tex={`15° \\text{ back from the near end}`} start={a(1, 0.45)} size={50} color={G7} />
      <TexAt x={1000} y={490} tex={`180° - 15° = 165°`} start={a(2, 0.35)} size={72} color={OK} />
      <TexAt x={1000} y={600} tex={`15° \\text{ past the near end}`} start={a(3, 0.15)} size={50} color={V8} />
      <Check x={1000} y={690} start={a(3, 0.7)}>
        Choice D
      </Check>
      <Txt x={1000} y={770} w={800} start={a(4, 0.45)} size={54} color={C.primary}>
        We never needed m!
      </Txt>
      <Confetti x={1740} y={700} start={a(2, 0.9)} seed={7} />
      <AnswerChip x={1740} y={700} value="165°" start={a(2, 0.9)} chime={CHIME} />
    </Bg>
  );
};

// ---------- Solution 2 ----------
const SC = { cx: 400, cy: 470, r: 220 };
const SmallFace = () => <Face cx={SC.cx} cy={SC.cy} r={SC.r} ns={48} />;
const RX = 740; // equation column

const Rates: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const { cx, cy, r } = SC;
  const arrowP = ease(f, a(0, 0.35), 40);
  const tm = 360 * ease(f, a(1, 0.3), a(1, 0.85) - a(1, 0.3));
  const th = 30 * ease(f, a(2, 0.3), a(2, 0.85) - a(2, 0.3));
  return (
    <Bg>
      <Stage>
        <SmallFace />
        <Arc cx={cx} cy={cy} r={r * 0.4} t0={0} t1={150} color={C.blue} w={10} p={arrowP} o={vis(f, 0, a(1, 0.1))} />
        {arrowP > 0.02 && <Arrowhead cx={cx} cy={cy} r={r * 0.4} t={150 * arrowP} color={C.blue} o={vis(f, 0, a(1, 0.1))} />}
        {f >= a(2, 0) && <Wedge cx={cx} cy={cy} r={r * 0.93} t0={0} t1={th} fill={SOFT_G} />}
        {f >= a(1, 0) && <Hand cx={cx} cy={cy} len={r * 0.66} t={tm} color={INK} w={10} o={vis(f, a(1, 0.1))} />}
        {f >= a(2, 0) && <Hand cx={cx} cy={cy} len={hourLen(r)} t={th} color={C.blue} w={14} o={vis(f, a(2, 0.1))} />}
        <Hub cx={cx} cy={cy} />
      </Stage>
      <Txt x={RX} y={210} w={1100} start={a(0, 0.2)} size={54} color={C.blue}>
        measure clockwise from 12
      </Txt>
      <Txt x={RX} y={350} w={600} start={a(1, 0.15)} size={40} color={C.muted}>
        minute hand
      </Txt>
      <TexAt x={RX} y={395} tex={`360° \\div 60 = 6° \\text{ per min}`} start={a(1, 0.3)} size={60} />
      <Txt x={RX} y={530} w={600} start={a(2, 0.15)} size={40} color={C.muted}>
        hour hand
      </Txt>
      <TexAt x={RX} y={575} tex={`30° \\div 60 = \\dfrac{1}{2}° \\text{ per min}`} start={a(2, 0.3)} size={60} />
    </Bg>
  );
};

const Gaps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const { cx, cy, r } = SC;
  return (
    <Bg>
      <Stage>
        <SmallFace />
        {/* L4: one gap clockwise, the same angle the other way round */}
        <Arc cx={cx} cy={cy} r={r * 0.3} t0={FAR} t1={H7} color={OK} w={14} p={ease(f, a(4, 0.1), 30)} />
        <Arc cx={cx} cy={cy} r={r * 0.56} t0={H7} t1={FAR + 360} color={OK} w={14} dashed p={ease(f, a(4, 0.45), 40)} />
        <Hand cx={cx} cy={cy} len={hourLen(r)} t={H7} color={G7} w={14} o={vis(f, a(0, 0.3))} />
        {f >= a(1, 0) && <Hand cx={cx} cy={cy} len={minLen(r)} t={FAR} color={INK} w={10} o={vis(f, a(1, 0.1))} />}
        {f >= a(2, 0) && <Hand cx={cx} cy={cy} len={hourLen(r)} t={H8} color={V8} w={14} o={vis(f, a(2, 0.1))} />}
        <Hub cx={cx} cy={cy} />
        <Lab x={P(cx, cy, r + 68, (FAR + H7) / 2)[0]} y={P(cx, cy, r + 68, (FAR + H7) / 2)[1]} size={46} color={OK} o={vis(f, a(4, 0.5))}>
          165°
        </Lab>
        <Lab x={P(cx, cy, r + 68, (H7 + FAR + 360) / 2)[0]} y={P(cx, cy, r + 68, (H7 + FAR + 360) / 2)[1]} size={46} color={OK} o={vis(f, a(4, 0.9))}>
          165°
        </Lab>
        {/* brace between the two gap rows */}
        <path d="M1340 520 Q1380 520 1380 555 V610 Q1380 643 1412 643 Q1380 643 1380 675 V740 Q1380 775 1340 775" fill="none" stroke={MIR} strokeWidth={9} strokeLinecap="round" opacity={vis(f, a(3, 0.1))} />
      </Stage>
      <TexAt x={RX} y={140} tex={`7 \\times 30 = 210`} start={a(0, 0.1)} size={52} color={G7} />
      <TexAt x={RX} y={200} tex={`\\text{hour} = 210 + \\dfrac{1}{2}m`} start={a(0, 0.5)} size={52} color={G7} />
      <TexAt x={RX} y={312} tex={`\\text{minute} = 6m`} start={a(1, 0.1)} size={52} />
      <TexAt x={RX} y={388} tex={`210 + \\dfrac{1}{2}m - 6m`} start={a(1, 0.4)} size={52} />
      <TexAt x={RX} y={512} tex={`\\text{gap}_7 = 210 - 5.5m`} start={a(1, 0.7)} size={52} color={G7} />
      <TexAt x={RX} y={620} tex={`8 \\times 30 = 240`} start={a(2, 0.1)} size={52} color={V8} />
      <TexAt x={RX} y={702} tex={`\\text{gap}_8 = 240 - 5.5m`} start={a(2, 0.55)} size={52} color={V8} />
      <Txt x={1425} y={610} w={440} start={a(3, 0.2)} size={46} color={MIR}>
        always differ by 30
      </Txt>
      <Txt x={SC.cx} y={705} w={560} align="center" start={a(4, 0.5)} size={40} color={OK}>
        same angle, measured the other way around
      </Txt>
    </Bg>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const RC = 1100; // right column
  return (
    <Bg>
      <Txt x={130} y={150} w={900} start={a(0, 0.05)} size={50}>
        both ways round = 360°
      </Txt>
      <TexAt x={130} y={215} tex={`(210 - 5.5m) + (240 - 5.5m) = 360`} start={a(0, 0.5)} size={54} />
      <TexAt x={130} y={335} tex={`210 + 240 = 450`} start={a(1, 0.4)} size={54} />
      <TexAt x={130} y={410} tex={`5.5m + 5.5m = 11m`} start={a(2, 0.15)} size={54} />
      <TexAt x={130} y={525} tex={`450 - 11m = 360`} start={a(2, 0.65)} size={54} />
      <TexAt x={RC} y={335} tex={`11m = 90`} start={a(3, 0.12)} size={60} />
      <TexAt x={RC} y={425} tex={`m = \\dfrac{90}{11} \\approx 8.2`} start={a(3, 0.4)} size={60} />
      <Check x={RC} y={575} start={a(3, 0.8)}>
        0 ≤ m ≤ 30
      </Check>
      <TexAt x={130} y={620} tex={`5.5m = \\dfrac{1}{2}(11m) = \\dfrac{1}{2}(90) = 45`} start={a(4, 0.3)} size={54} />
      <TexAt x={1060} y={690} tex={`210 - 45 = 165`} start={a(5, 0.3)} size={60} color={OK} />
      <Txt x={130} y={765} w={1000} start={a(6, 0.35)} size={46} color={V8}>
        Pick this way when you need the time.
      </Txt>
      <Confetti x={1760} y={700} start={a(5, 0.9)} seed={11} />
      <AnswerChip x={1760} y={700} value="165°" start={a(5, 0.9)} chime={CHIME} />
    </Bg>
  );
};

// ---------- traps ----------
const TD = { cx: 500, cy: 470, r: 270 };
const TrapDial: React.FC<{ show: boolean; children: React.ReactNode }> = ({ children }) => <>{children}</>;
const TrapCard: React.FC<{ letter: string; val: string; start: number; end?: number; strike?: boolean }> = ({ letter, val, start, end, strike }) => (
  <Card x={950} y={170} w={880} start={start} end={end} color={RED} style={{ display: 'flex', alignItems: 'center', gap: 36, padding: '14px 36px' }}>
    <div style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>{letter}</div>
    <div style={{ fontSize: 110, fontWeight: 900, color: RED, textDecoration: strike ? 'line-through' : undefined, textDecorationThickness: 12 }}>{val}</div>
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const { cx, cy, r } = TD;
  const on = (i: number) => vis(f, a(i, 0), i + 1 < scene.lines.length ? a(i + 1, 0) : undefined);
  // one red arc + count number per 30 degree gap, starting at hour mark `from`
  const gaps = (from: number, n: number, line: number) =>
    Array.from({ length: n }, (_, k) => {
      const t0 = from + 30 * k;
      const [x, y] = P(cx, cy, r * 0.6, t0 + 15);
      const o = ease(f, a(line, 0.3 + k * 0.1), 8);
      return (
        <g key={k}>
          <Arc cx={cx} cy={cy} r={r * 0.45} t0={t0 + 3} t1={t0 + 27} color={RED} w={14} p={o} />
          <Lab x={x} y={y} size={46} color={RED} o={o}>
            {k + 1}
          </Lab>
        </g>
      );
    });
  const A41 = 450 / 11; // minutes at the trap-A clock (7:41)
  const hh7 = hourAt(7, A41);
  const hh8 = hourAt(8, A41);
  const mm = minAt(A41);
  const [nx, ny] = P(cx, cy, r, mm);
  const [a15x, a15y] = P(cx, cy, r + 62, (H7 + NEAR) / 2);
  const [b30x, b30y] = P(cx, cy, r + 62, (H7 + H8) / 2);
  return (
    <Bg>
      <Stage>
        <Face cx={cx} cy={cy} r={r} ns={48} />
        {/* L0: A, the 15 deg step */}
        <g opacity={on(0)}>
          <Wedge cx={cx} cy={cy} r={r * 0.93} t0={H7} t1={NEAR} fill={SOFT_R} />
          <Diameter cx={cx} cy={cy} r={r} t={FAR} color={MIR} w={8} />
          <Hand cx={cx} cy={cy} len={hourLen(r)} t={H7} color={G7} w={14} />
          <Hand cx={cx} cy={cy} len={hourLen(r)} t={H8} color={V8} w={14} />
          <Lab x={a15x} y={a15y} size={46} color={RED} anchor="end">
            15°
          </Lab>
        </g>
        {/* L1: A at about 7:41, minute hand on the near end */}
        <g opacity={on(1)}>
          <Wedge cx={cx} cy={cy} r={r * 0.93} t0={hh7} t1={mm} fill={SOFT_G} />
          <Wedge cx={cx} cy={cy} r={r * 0.93} t0={mm} t1={hh8} fill={SOFT_V} />
          <Hand cx={cx} cy={cy} len={hourLen(r)} t={hh7} color={G7} w={14} />
          <Hand cx={cx} cy={cy} len={hourLen(r)} t={hh8} color={V8} w={14} />
          <Hand cx={cx} cy={cy} len={minLen(r)} t={mm} color={INK} w={10} />
          <Cross x={nx} y={ny} s={18} />
        </g>
        {/* L2: B, the 30 deg between the hour hands */}
        <g opacity={on(2)}>
          <Wedge cx={cx} cy={cy} r={r * 0.93} t0={H7} t1={H8} fill={SOFT_R} />
          <Hand cx={cx} cy={cy} len={hourLen(r)} t={H7} color={G7} w={14} />
          <Hand cx={cx} cy={cy} len={hourLen(r)} t={H8} color={V8} w={14} />
          <Lab x={b30x} y={b30y} size={46} color={RED} anchor="end">
            30°
          </Lab>
        </g>
        {/* L3: C, exactly 7:00 */}
        <g opacity={on(3)}>
          {gaps(210, 5, 3)}
          <Hand cx={cx} cy={cy} len={hourLen(r)} t={210} color={G7} w={14} />
          <Hand cx={cx} cy={cy} len={r * 0.66} t={0} color={INK} w={10} />
        </g>
        {/* L4: exactly 8:00 */}
        <g opacity={on(4)}>
          {gaps(240, 4, 4)}
          <Hand cx={cx} cy={cy} len={hourLen(r)} t={240} color={V8} w={14} />
          <Hand cx={cx} cy={cy} len={r * 0.66} t={0} color={INK} w={10} />
        </g>
        {/* L5: E, the whole line */}
        <g opacity={on(5)}>
          <Diameter cx={cx} cy={cy} r={r} t={FAR} color={MIR} w={10} dashed={false} />
          <Arc cx={cx} cy={cy} r={r * 0.46} t0={H7} t1={NEAR} color={RED} w={14} p={ease(f, a(5, 0.5), 20)} />
          <circle cx={P(cx, cy, r * 0.46, 221.6)[0]} cy={P(cx, cy, r * 0.46, 221.6)[1]} r={46} fill="none" stroke={RED} strokeWidth={6} opacity={ease(f, a(5, 0.6), 10)} />
          <Hand cx={cx} cy={cy} len={hourLen(r)} t={H7} color={G7} w={14} />
          <Hand cx={cx} cy={cy} len={hourLen(r)} t={H8} color={V8} w={14} />
          <Hand cx={cx} cy={cy} len={minLen(r)} t={FAR} color={INK} w={10} />
        </g>
        <Hub cx={cx} cy={cy} />
      </Stage>
      <TrapCard letter="A" val="15" start={a(0, 0.1)} end={a(2, 0)} />
      <TrapCard letter="B" val="30" start={a(2, 0.1)} end={a(3, 0)} />
      <TrapCard letter="C" val="150" start={a(3, 0.1)} end={a(5, 0)} />
      <TrapCard letter="E" val="180" start={a(5, 0.1)} strike />
      <Txt x={950} y={370} w={880} start={a(0, 0.5)} end={a(1, 0)} size={50} color={RED}>
        a step, not the answer
      </Txt>
      <Txt x={950} y={370} w={880} start={a(1, 0.5)} end={a(2, 0)} size={50} color={RED}>
        only after half past
      </Txt>
      <Txt x={950} y={370} w={880} start={a(2, 0.5)} end={a(3, 0)} size={50} color={RED}>
        how far the hour hand moved
      </Txt>
      <TexAt x={950} y={370} tex={`5 \\times 30 = 150`} start={a(3, 0.5)} end={a(4, 0)} size={60} color={RED} />
      <TexAt x={950} y={370} tex={`4 \\times 30 = 120`} start={a(4, 0.35)} end={a(5, 0)} size={60} color={RED} />
      <TexAt x={950} y={470} tex={`150 \\neq 120`} start={a(4, 0.6)} end={a(5, 0)} size={60} color={RED} />
      <Txt x={950} y={560} w={880} start={a(4, 0.8)} end={a(5, 0)} size={50} color={RED}>
        so m can't be 0
      </Txt>
      <TexAt x={950} y={370} tex={`180 - 15 = 165`} start={a(5, 0.5)} size={60} color={OK} />
      <Txt x={950} y={470} w={880} start={a(5, 0.7)} size={50} color={RED}>
        forgot the 15
      </Txt>
    </Bg>
  );
};

// ---------- variant ----------
const VC = { cx: 1390, cy: 470, r: 300 };
const VARIANT_TEXT = (scene: Scene, marks = true) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const M_ = (on: number, c: React.ReactNode) => (marks ? <Mark on={on}>{c}</Mark> : c);
  return (
    <>
      Your turn! Now it's {M_(a(0, 0.35), <>{m} minutes after 5:00 and after 8:00</>)}, with {m} between 0 and 30. {M_(a(1, 0.05), 'The smaller angles match again.')} What is that angle?
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, r } = VC;
  return (
    <Bg>
      <Card x={80} y={170} w={960} start={0} style={{ fontSize: 46, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
        {VARIANT_TEXT(scene)}
      </Card>
      <Legend x={80} y={600} start={at(scene, 0, 0.5)} color={G7}>
        5:m hour hand
      </Legend>
      <Legend x={80} y={670} start={at(scene, 0, 0.6)} color={V8}>
        8:m hour hand
      </Legend>
      <Stage>
        <Face cx={cx} cy={cy} r={r} ns={54} />
        <Hand cx={cx} cy={cy} len={hourLen(r)} t={V5} color={G7} w={18} />
        <Hand cx={cx} cy={cy} len={hourLen(r)} t={V8h} color={V8} w={18} />
        <Hand cx={cx} cy={cy} len={minLen(r)} t={GHOST} color={C.muted} w={11} dashed o={vis(f, 12)} q={56} />
        <Hub cx={cx} cy={cy} />
      </Stage>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={80} y={190} w={1000} start={0} style={{ fontSize: 48, fontWeight: 600, lineHeight: 1.32, padding: '22px 34px' }}>
      {VARIANT_TEXT(scene, false)}
    </Card>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

const VC2 = { cx: 560, cy: 470, r: 280 };
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const { cx, cy, r } = VC2;
  const [w90x, w90y] = P(cx, cy, r + 55, (V5 + V8h) / 2);
  const [l1x, l1y] = P(cx, cy, r + 55, (V5 + VNEAR) / 2);
  const [l2x, l2y] = P(cx, cy, r + 55, (VNEAR + V8h) / 2);
  const [nx, ny] = P(cx, cy, r, VNEAR);
  const [fx, fy] = P(cx, cy, r + 50, VFAR);
  const swing = ease(f, a(2, 0.25), 26);
  const t0 = a(0, 0);
  void t0;
  return (
    <Bg>
      <Stage>
        <Face cx={cx} cy={cy} r={r} ns={52} />
        <Wedge cx={cx} cy={cy} r={r * 0.93} t0={V5} t1={V8h} fill={SOFT_M} o={vis(f, a(0, 0.35))} />
        <Wedge cx={cx} cy={cy} r={r * 0.99} t0={180} t1={360} fill={TINT} o={vis(f, a(2, 0.05))} />
        <Diameter cx={cx} cy={cy} r={r} t={VFAR} color={MIR} p={ease(f, a(1, 0.1), 28)} w={10} />
        <Arc cx={cx} cy={cy} r={90} t0={VFAR} t1={V5} color={OK} w={16} p={ease(f, a(3, 0.3), 30)} />
        <Hand cx={cx} cy={cy} len={hourLen(r)} t={V5} color={G7} w={18} />
        <Hand cx={cx} cy={cy} len={hourLen(r)} t={V8h} color={V8} w={18} />
        {f >= a(2, 0.2) && <Hand cx={cx} cy={cy} len={minLen(r)} t={swing * VFAR} color={INK} w={12} />}
        <Hub cx={cx} cy={cy} />
        <Lab x={w90x} y={w90y} size={46} color={MIR} o={vis(f, a(0, 0.5), a(1, 0.1))}>
          90°
        </Lab>
        <Lab x={l1x} y={l1y} size={46} color={G7} anchor="start" o={vis(f, a(1, 0.5), a(2, 0.0))}>
          45°
        </Lab>
        <Lab x={l2x} y={l2y} size={46} color={V8} anchor="end" o={vis(f, a(1, 0.6), a(2, 0.0))}>
          45°
        </Lab>
        <Cross x={nx} y={ny} s={18} o={vis(f, a(2, 0.1))} />
        <Lab x={nx - 30} y={ny + 62} size={42} color={RED} anchor="end" o={vis(f, a(2, 0.1))}>
          near end
        </Lab>
        <Lab x={fx + 14} y={fy - 4} size={42} color={INK} anchor="start" o={vis(f, a(2, 0.6))}>
          far end
        </Lab>
      </Stage>
      <Legend x={1000} y={170} start={0} color={G7}>
        5:m hour hand
      </Legend>
      <Legend x={1000} y={240} start={6} color={V8}>
        8:m hour hand
      </Legend>
      <TexAt x={1000} y={330} tex={`3 \\times 30 = 90`} start={a(0, 0.3)} size={64} color={MIR} />
      <TexAt x={1000} y={470} tex={`180° - 45° = 135°`} start={a(3, 0.4)} size={68} color={OK} />
      <Confetti x={1660} y={680} start={a(3, 0.9)} seed={5} />
      <AnswerChip x={1660} y={680} value="135°" start={a(3, 0.9)} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const cx = 520;
  const cy = 590;
  const r = 215;
  return (
    <Bg>
      <Card x={160} y={150} w={1600} start={a(0, 0.1)} style={{ fontSize: 54, fontWeight: 800, lineHeight: 1.25, textAlign: 'center' }}>
        Same minutes, same angle? Then the minute hand is equally far from both hour hands.
      </Card>
      <Stage>
        <g opacity={vis(f, a(0, 0.3))}>
          <Face cx={cx} cy={cy} r={r} ns={48} />
          <Hand cx={cx} cy={cy} len={hourLen(r)} t={H7} color={G7} w={14} />
          <Hand cx={cx} cy={cy} len={hourLen(r)} t={H8} color={V8} w={14} />
          <Hand cx={cx} cy={cy} len={minLen(r)} t={FAR} color={INK} w={10} o={vis(f, a(0, 0.5))} />
          <Hub cx={cx} cy={cy} />
        </g>
        <Diameter cx={cx} cy={cy} r={r} t={FAR} color={MIR} w={9} p={ease(f, a(1, 0.05), 24)} />
      </Stage>
      <Txt x={900} y={500} w={900} start={a(1, 0.35)} size={56} color={MIR}>
        pick the end, then measure from there
      </Txt>
      <SignOff start={a(2, 0.1)} text="See you at the next one!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  name: Name,
  asked: Asked,
  try1: Try1,
  'sol1-facts': Facts,
  'sol1-overlay': Overlay,
  'sol1-end': SolEnd,
  'sol1-answer': SolAnswer,
  'sol2-rates': Rates,
  'sol2-gaps': Gaps,
  'sol2-solve': Solve,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: two clocks, "7:??" and "8:??", dashed "?" minute hands ----------
const ThumbClock: React.FC<{ cx: number; t: number; color: string; label: string }> = ({ cx, t, color, label }) => (
  <>
    <Face cx={cx} cy={235} r={165} ns={46} nums="quad" />
    <Hand cx={cx} cy={235} len={80} t={t} color={color} w={16} />
    <Hand cx={cx} cy={235} len={112} t={GHOST} color={C.muted} w={11} dashed q={64} />
    <Hub cx={cx} cy={235} />
    <text x={cx} y={520} textAnchor="middle" fontSize={96} fontWeight={900} fill={color} fontFamily="Nunito, sans-serif">
      {label}
    </text>
  </>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same', 'angle', <span key="h" style={{ color: RED }}>twice?</span>]}>
    <svg viewBox="0 0 700 620" style={{ width: '100%', height: '100%' }}>
      <ThumbClock cx={175} t={H7} color={G7} label="7:??" />
      <ThumbClock cx={525} t={H8} color={V8} label="8:??" />
    </svg>
  </ThumbFrame>
);
