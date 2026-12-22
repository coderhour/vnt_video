import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import {
  Base, Bis, LAB, CA, CB, CCc, CNAME, CORN, Chip, CardBox, Circ, Dot, GRN, GREY, Half, INF, MIDP, NRM, ORA, P, Poly, Pulse, Q, RED, RightMark, S3, Seg, Sh, Stage, SvgText, T,
  Tick, Tx, VIO, BLU, ZA, ZB, ZC, ZONE, bisEnds, rot, type Vw, type XY,
} from './kit';

export const SLUG = '2026-12-22-center-vs-three-corners';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const V: Vw = { cx: 560, cy: 470, S: 150 };
const PX = 1000; // right panel
const lineEnd = (s: Scene, i: number) => at(s, i, 0.86);
const DK = '#0a9a66';

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
const Badge: React.FC<{ x: number; y: number; tex?: string; text?: string; start: number }> = ({ x, y, tex, text, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Chime start={start} />
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 115, top: y - 115, width: 230, height: 230, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', fontSize: 120, fontWeight: 900 }}>
          {tex ? <Tex tex={tex} size={72} color="#fff" /> : text}
        </div>
      )}
    </>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ s: Scene; x: number; y: number; w: number; size?: number; early?: boolean }> = ({ s, x, y, w, size = 44, early = false }) => {
  const f = useCurrentFrame();
  const sh = (i: number) => (early ? 1 : ease(f, at(s, i, 0.0), 10));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.32, ...(early ? {} : fadeUp(f, at(s, 1, 0), 10)) }}>
      <span style={{ opacity: sh(1) }}>An equilateral triangle has its three corners on a circle with center <b style={{ color: DK }}>O</b>. </span>
      <span style={{ opacity: sh(2) }}>A point is chosen at random inside the circle. </span>
      <span style={{ opacity: sh(3) }}>What is the probability that it is closer to <b style={{ color: DK }}>O</b> than to <b style={{ color: RED }}>each of the three corners</b>?</span>
    </div>
  );
};
const CHOICES = [T`\dfrac{3\sqrt3}{16\pi}`, T`\dfrac14`, T`\dfrac{3\sqrt3}{4\pi}`, T`1-\dfrac{3\sqrt3}{4\pi}`, T`\dfrac23+\dfrac{\sqrt3}{4\pi}`];
const ChoiceCard: React.FC<{ i: number; x: number; y: number; start: number; hi?: boolean }> = ({ i, x, y, start, hi }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10), background: C.card, border: `5px solid ${hi ? GRN : 'transparent'}`, borderRadius: 18, padding: '6px 22px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
      <span style={{ color: C.muted, fontSize: 44, fontWeight: 800 }}>{'ABCDE'[i]}</span>
      <Tex tex={CHOICES[i]} size={52} />
    </div>
  );
};

// ---------- intro ----------
const DOTP: XY = [0.25, 0.6];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = at(scene, 0, 0.1);
  const pul = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a0) / 40)));
  return (
    <>
      <Stage>
        <Base v={V} />
        <Seg v={V} p={DOTP} q={[0, 0]} color={GRN} sw={6} dash="14 12" a={a0 + 10} dur={14} />
        {CORN.map((p, i) => <Seg key={i} v={V} p={DOTP} q={p} color={RED} sw={6} dash="14 12" a={a0 + 18 + i * 6} dur={14} />)}
        <Dot v={V} p={DOTP} r={13 + 6 * pul} fill={VIO} a={a0} />
        <SvgText x={P(V, [-0.3, 0.5])[0]} y={P(V, [0, 0.62])[1]} a={at(scene, 1, 0.1)} size={96} color={GRN}>?</SvgText>
      </Stage>
      <Chip x={PX + 50} y={300} a={at(scene, 0, 0.45)} color={RED} size={60}>corners: MORE than half</Chip>
      <Chip x={PX + 50} y={440} a={at(scene, 1, 0.35)} color={GRN} soft size={56}>O keeps ?</Chip>
    </>
  );
};

// ---------- question ----------
const QV: Vw = { cx: 420, cy: 500, S: 120 };
const Question: SceneComponent = ({ scene }) => (
  <>
    <Stage><Base v={QV} /></Stage>
    <QCard s={scene} x={880} y={110} w={980} />
    {[0, 1, 2].map((i) => <ChoiceCard key={i} i={i} x={[880, 1150, 1330][i]} y={490} start={at(scene, 4, [0.15, 0.4, 0.62][i])} hi={false} />)}
    {[3, 4].map((i) => <ChoiceCard key={i} i={i} x={[880, 1300][i - 3]} y={660} start={at(scene, 5, [0.1, 0.55][i - 3])} />)}
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Base v={V} tri={0.5} />
      {CORN.map((p, i) => <Pulse key={i} v={V} p={p} color={RED} a={at(scene, 0, 0.35) + i * 10} />)}
    </Stage>
    <Chip x={PX + 50} y={190} a={at(scene, 0, 0.3)} color={RED} size={60}>3 rivals</Chip>
    <Q x={PX} y={360} a={at(scene, 1, 0.1)} tex={T`P=\dfrac{\text{area where O beats all three}}{\text{area of the circle}}`} size={52} color={VIO} />
  </>
);

// ---------- pause ----------
const PV: Vw = { cx: 290, cy: 540, S: 90 };
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Stage><Base v={PV} /></Stage>
    <QCard s={scene} x={560} y={130} w={880} size={40} early />
    <Countdown scene={scene} seconds={5} x={1650} y={580} tick={TICK} />
  </>
);

// ---------- sol1-one-rival ----------
const OneRival: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = at(scene, 1, 0.1);
  const px = 1.45 * Math.sin((f - a1) / 24);
  const probe: XY = [px, 1];
  const dim = (i: number) => (i === 0 ? 1 : 1 - 0.8 * ease(f, at(scene, 1, 0.05), 12));
  const hideProbe = at(scene, 2, 0.2);
  const [l1, l2] = bisEnds(0);
  return (
    <>
      <Stage>
        <Base v={V} tri={0} ops={[dim(0), dim(1), dim(2)]} labels={false} />
        {CORN.map((p, i) => <g key={i} opacity={dim(i)}><SvgText x={P(V, LAB[i])[0]} y={P(V, LAB[i])[1]} size={56} color={RED} italic>{CNAME[i]}</SvgText></g>)}
        <Seg v={V} p={[0, 0]} q={CA} color={GREY} sw={5} a={at(scene, 0, 0.3)} />
        <SvgText x={P(V, [0.3, 1.55])[0]} y={P(V, [0.3, 1.55])[1]} a={at(scene, 0, 0.55)} size={56}>2</SvgText>
        {/* probe */}
        <Seg v={V} p={probe} q={[0, 0]} color={VIO} sw={5} dash="10 8" a={a1} b={hideProbe} dur={1} />
        <Seg v={V} p={probe} q={CA} color={VIO} sw={5} dash="10 8" a={a1} b={hideProbe} dur={1} />
        <Tick v={V} p={probe} q={[0, 0]} n={2} color={VIO} a={a1} b={hideProbe} />
        <Tick v={V} p={probe} q={CA} n={2} color={VIO} a={a1} b={hideProbe} />
        <Dot v={V} p={probe} r={15} fill={VIO} a={a1} b={hideProbe} />
        {/* the bisector */}
        <Half v={V} m={[0, 1]} n={[0, -1]} color={GRN} fo={0.14} a={at(scene, 3, 0.1)} />
        <Half v={V} m={[0, 1]} n={[0, 1]} color={RED} fo={0.16} a={at(scene, 3, 0.3)} />
        <Seg v={V} p={l1} q={l2} color={VIO} sw={9} a={at(scene, 2, 0.25)} dur={22} />
        <RightMark v={V} p={[0, 1]} d1={[1, 0]} d2={[0, -1]} a={at(scene, 2, 0.6)} />
        <Tick v={V} p={[0, 0]} q={[0, 1]} color={C.ink} a={at(scene, 2, 0.72)} />
        <Tick v={V} p={[0, 1]} q={CA} color={C.ink} a={at(scene, 2, 0.72)} />
        <SvgText x={P(V, [-1.0, 0.45])[0]} y={P(V, [-1.0, 0.45])[1]} a={at(scene, 3, 0.2)} size={52} color={DK}>O closer</SvgText>
        <SvgText x={P(V, [-0.95, 1.5])[0]} y={P(V, [-0.95, 1.5])[1]} a={at(scene, 3, 0.45)} size={52} color={RED}>A wins</SvgText>
        <Seg v={V} p={[0, 0]} q={[0, 1]} color={GRN} sw={10} a={at(scene, 4, 0.5)} />
        <SvgText x={P(V, [0.28, 0.5])[0]} y={P(V, [0.28, 0.5])[1]} a={at(scene, 4, 0.6)} size={56} color={DK}>1</SvgText>
      </Stage>
      <Chip x={PX + 50} y={140} a={at(scene, 0, 0.4)} color={GRN} soft size={52}>radius = 2</Chip>
      <Tx x={PX + 50} y={290} a={at(scene, 1, 0.5)} b={at(scene, 2, 0)} size={52} color={VIO}>same distance to O and A</Tx>
      <Chip x={PX + 50} y={290} a={at(scene, 2, 0.4)} color={VIO} size={52}>perpendicular bisector</Chip>
      <Q x={PX + 50} y={430} a={at(scene, 4, 0.2)} tex={T`OA=2`} size={60} />
      <Q x={PX + 50} y={530} a={at(scene, 4, 0.55)} tex={T`\text{O to the line}=1`} size={60} color={DK} />
    </>
  );
};

// ---------- sol1-three-lines ----------
const OneLines: React.FC<{ scene: Scene; ang: number; showB: number; showC: number; zoneA: number }> = ({ scene, ang, showB, showC, zoneA }) => (
  <g transform={`rotate(${ang} ${V.cx} ${V.cy})`}>
    <Half v={V} m={MIDP[0]} n={NRM[0]} color={RED} fo={0.14} />
    <Half v={V} m={MIDP[1]} n={NRM[1]} color={RED} fo={0.14} a={at(scene, 1, 0.45)} />
    <Half v={V} m={MIDP[2]} n={NRM[2]} color={RED} fo={0.14} a={at(scene, 1, 0.6)} />
    <Poly v={V} pts={ZONE} fill={GRN} fo={0.28} a={zoneA} />
    <Bis v={V} i={0} />
    <Bis v={V} i={1} a={showB} />
    <Bis v={V} i={2} a={showC} />
  </g>
);
const ThreeLines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ang = 120 * ease(f, at(scene, 3, 0.25), 60);
  const marksOff = at(scene, 3, 0);
  const one: XY[] = [[-0.3, 0.5], [-0.58, -0.02], [0.58, -0.02]];
  return (
    <>
      <Stage>
        <Base v={V} tri={0} />
        <OneLines scene={scene} ang={ang} showB={at(scene, 0, 0.15)} showC={at(scene, 0, 0.4)} zoneA={at(scene, 2, 0.2)} />
        {/* ghost of the zone outline while it turns */}
        <Poly v={V} pts={ZONE} stroke={GREY} sw={5} dash="12 10" a={at(scene, 3, 0.1)} />
        {[1, 2].map((i) => <Seg key={i} v={V} p={[0, 0]} q={MIDP[i]} color={GREY} sw={5} dash="10 8" a={at(scene, 0, 0.55 + 0.1 * i)} b={marksOff} />)}
        <RightMark v={V} p={MIDP[1]} d1={[-NRM[1][1], NRM[1][0]]} d2={[-NRM[1][0], -NRM[1][1]]} a={at(scene, 0, 0.7)} b={marksOff} />
        <RightMark v={V} p={MIDP[2]} d1={[NRM[2][1], -NRM[2][0]]} d2={[-NRM[2][0], -NRM[2][1]]} a={at(scene, 0, 0.8)} b={marksOff} />
        <RightMark v={V} p={MIDP[0]} d1={[1, 0]} d2={[0, -1]} a={at(scene, 0, 0.5)} b={marksOff} />
        {[0, 1, 2].map((i) => <Seg key={i} v={V} p={[0, 0]} q={MIDP[i]} color={GRN} sw={9} a={at(scene, 1, 0.1 + 0.08 * i)} b={marksOff} />)}
        {[0, 1, 2].map((i) => <SvgText key={i} x={P(V, one[i])[0]} y={P(V, one[i])[1]} a={at(scene, 1, 0.2 + 0.08 * i)} b={marksOff} size={56} color={DK}>1</SvgText>)}
        {/* three tracer dots on the zone corners */}
        <g transform={`rotate(${ang} ${V.cx} ${V.cy})`}>
          {[ZA, ZB, ZC].map((p, i) => <Dot key={i} v={V} p={p} r={13} fill={[ORA, BLU, VIO][i]} a={at(scene, 3, 0.1)} b={at(scene, 4, 0)} />)}
        </g>
        {ZONE.map((_, i) => <Tick key={i} v={V} p={ZONE[i]} q={ZONE[(i + 1) % 3]} color={C.ink} a={at(scene, 4, 0.2)} />)}
      </Stage>
      <Chip x={PX + 50} y={160} a={at(scene, 1, 0.3)} color={VIO} soft size={52}>1 unit from O, each</Chip>
      <Chip x={PX + 50} y={300} a={at(scene, 2, 0.4)} color={GRN} size={56}>O wins here</Chip>
      <Chip x={PX + 50} y={440} a={at(scene, 3, 0.3)} color={BLU} soft size={52}>turn 120°: same picture</Chip>
      <Chip x={PX + 50} y={580} a={at(scene, 4, 0.3)} color={DK} soft size={52}>equilateral, O at its center</Chip>
    </>
  );
};

// ---------- sol1-corners ----------
const Zone: React.FC<{ a?: number; fo?: number }> = ({ a = -40, fo = 0.26 }) => (
  <>
    <Poly v={V} pts={ZONE} fill={GRN} fo={fo} a={a} />
    {[0, 1, 2].map((i) => <Bis key={i} v={V} i={i} a={a} />)}
  </>
);
const Corners: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 2);
  const f = useCurrentFrame();
  const flash = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - at(scene, 2, 0.15)) / 50)));
  const ghost = at(scene, 3, 0.1);
  return (
    <>
      <Stage>
        <Base v={V} tri={0} dots={false} labels={false} oPos={[0.24, -0.26]} />
        <Zone />
        <Seg v={V} p={ZA} q={[0, 1]} color={ORA} sw={9} a={at(scene, 0, 0.15)} dur={30} />
        <SvgText x={P(V, [0.3, 0.5])[0]} y={P(V, [0.3, 0.5])[1]} a={at(scene, 0, 0.55)} size={56} color="#c07800">1</SvgText>
        <SvgText x={P(V, [0.42, -1.0])[0]} y={P(V, [0.42, -1.0])[1]} a={at(scene, 0, 0.7)} size={56} color="#c07800">2</SvgText>
        {ZONE.map((p, i) => <Seg key={i} v={V} p={[0, 0]} q={p} color={DK} sw={6} dash="10 8" a={at(scene, 1, 0.45) + i * 8} b={at(scene, 3, 0)} />)}
        {ZONE.map((p, i) => <Tick key={i} v={V} p={[0, 0]} q={p} n={2} color={DK} a={at(scene, 1, 0.6) + i * 8} b={at(scene, 3, 0)} />)}
        <Circ v={V} color={GRN} sw={10} a={at(scene, 2, 0.1)} b={at(scene, 2, 0.1) + 60} />
        {ZONE.map((p, i) => <Dot key={i} v={V} p={p} r={16} fill={GRN} a={at(scene, 2, 0.15)} />)}
        {ZONE.map((p, i) => <Pulse key={i} v={V} p={p} color={GRN} a={at(scene, 2, 0.15) + i * 6} />)}
        <Poly v={V} pts={CORN} stroke={RED} sw={6} dash="14 10" a={ghost} />
        {CORN.map((p, i) => <Dot key={i} v={V} p={p} r={15} fill={RED} a={ghost + 6 * i} />)}
        <Dot v={V} p={[0, 0]} r={17} fill={GRN} />
        {flash > 0 && <circle cx={V.cx} cy={V.cy} r={V.S * 2} fill="none" stroke={GRN} strokeWidth={4 + 8 * flash} opacity={0.0} />}
      </Stage>
      <Chip x={PX + 50} y={150} a={at(scene, 0, 0.3)} color={ORA} size={60}>2 : 1</Chip>
      <Q x={PX + 50} y={290} a={at(scene, 1, 0.1)} tex={T`\text{O to side}=1`} size={60} color={DK} />
      <Q x={PX + 50} y={390} a={at(scene, 1, 0.35)} tex={T`\text{O to corner}=2\times1=2`} size={60} color={DK} />
      <Chip x={PX + 50} y={540} a={at(scene, 2, 0.3)} b={at(scene, 3, 0)} color={GRN} size={56}>on the circle!</Chip>
      <Chip x={PX + 50} y={540} a={at(scene, 3, 0.3)} color={VIO} soft size={52}>same triangle, upside down</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- sol1-area ----------
const Area: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 5);
  const f = useCurrentFrame();
  void f;
  return (
    <>
      <Stage>
        <Base v={V} tri={0} dots={false} labels={false} oPos={[0.24, -0.26]} />
        <Zone />
        {ZONE.map((p, i) => <Dot key={i} v={V} p={p} r={15} fill={GRN} />)}
        <Seg v={V} p={[0, 1]} q={ZA} color={ORA} sw={9} a={at(scene, 0, 0.1)} dur={30} />
        <SvgText x={P(V, [-0.28, 0.5])[0]} y={P(V, [-0.28, 0.5])[1]} a={at(scene, 0, 0.45)} size={56} color="#c07800">1</SvgText>
        <SvgText x={P(V, [-0.28, -1.0])[0]} y={P(V, [-0.28, -1.0])[1]} a={at(scene, 0, 0.6)} size={56} color="#c07800">2</SvgText>
        <Poly v={V} pts={[[0, 0], [0, 1], ZB]} fill={ORA} fo={0.3} stroke={ORA} sw={6} a={at(scene, 1, 0.1)} />
        <RightMark v={V} p={[0, 1]} d1={[1, 0]} d2={[0, -1]} a={at(scene, 1, 0.3)} />
        <SvgText x={P(V, [0.87, 1.3])[0]} y={P(V, [0.87, 1.3])[1]} a={at(scene, 1, 0.45)} size={52} color="#c07800">{'√3'}</SvgText>
        <SvgText x={P(V, [1.1, 0.26])[0]} y={P(V, [1.1, 0.26])[1]} a={at(scene, 1, 0.6)} size={52} color="#c07800">2</SvgText>
        <Seg v={V} p={ZC} q={ZB} color={C.ink} sw={11} a={at(scene, 2, 0.2)} dur={20} />
        <SvgText x={P(V, [-0.87, 1.3])[0]} y={P(V, [-0.87, 1.3])[1]} a={at(scene, 2, 0.1)} size={52} color="#c07800">{'√3'}</SvgText>
        <SvgText x={P(V, [0, 1.62])[0]} y={P(V, [0, 1.62])[1]} a={at(scene, 2, 0.35)} size={52} color={C.ink}>{'2√3'}</SvgText>
        <Circ v={V} color={VIO} sw={11} a={at(scene, 3, 0.45)} b={at(scene, 3, 0.45) + 70} />
      </Stage>
      <Q x={PX + 30} y={95} a={at(scene, 0, 0.3)} tex={T`1+2=3`} size={56} color="#c07800" />
      <Q x={PX + 30} y={170} a={at(scene, 1, 0.5)} tex={T`\sqrt{2^2-1^2}=\sqrt3`} size={56} color="#c07800" />
      <Q x={PX + 30} y={250} a={at(scene, 2, 0.3)} tex={T`\text{side}=2\sqrt3`} size={56} />
      <Q x={PX + 30} y={345} a={at(scene, 2, 0.6)} tex={T`\text{Area}=\dfrac12\times2\sqrt3\times3`} size={56} />
      <Q x={PX + 30} y={490} a={at(scene, 3, 0.1)} tex={T`\text{Area}=3\sqrt3`} size={56} color={DK} />
      <Q x={PX + 30} y={575} a={at(scene, 3, 0.5)} tex={T`\text{Circle}=\pi\times2^2=4\pi`} size={56} color={VIO} />
      <CardBox x={PX - 10} y={645} w={620} h={218} a={at(scene, 5, 0.1)} color={GRN} />
      <Q x={PX + 30} y={655} a={at(scene, 4, 0.3)} tex={T`\dfrac{3\sqrt3}{4\pi}\approx0.41`} size={64} />
      <Badge x={1750} y={730} text="C" start={end} />
    </>
  );
};

// ---------- sol2-flip ----------
const Flip: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const th = Math.PI * ease(f, at(scene, 3, 0.25), 60);
  const R = (p: XY) => rot(p, th);
  const lab = LAB;
  const deg = (th * 180) / Math.PI;
  const ghost = at(scene, 3, 0.1);
  const flash = ease(f, at(scene, 5, 0.6), 8) * (1 - ease(f, at(scene, 5, 0.6) + 40, 20));
  const [l1, l2] = bisEnds(0);
  return (
    <>
      <Stage>
        <Circ v={V} />
        <Poly v={V} pts={CORN} stroke={GREY} sw={5} dash="12 10" a={ghost} />
        <g transform={`rotate(${deg} ${V.cx} ${V.cy})`}>
          <Poly v={V} pts={CORN} stroke={C.ink} sw={5} a={-40} />
          <Seg v={V} p={[0, 0]} q={[0, 2]} color={GRN} sw={9} a={at(scene, 1, 0.2)} />
          <Seg v={V} p={[0, 0]} q={[0, -1]} color={GRN} sw={6} dash="10 8" a={at(scene, 1, 0.4)} />
          <Seg v={V} p={CB} q={CCc} color={ORA} sw={11} a={at(scene, 1, 0.3)} />
          <RightMark v={V} p={[0, -1]} d1={[1, 0]} d2={[0, 1]} a={at(scene, 1, 0.65)} />
          {CORN.map((p, i) => <Dot key={i} v={V} p={p} r={15} fill={RED} a={-40} />)}
        </g>
        {lab.map((p, i) => { const q = R(p); return <SvgText key={i} x={P(V, q)[0]} y={P(V, q)[1]} size={56} color={RED} italic>{CNAME[i]}</SvgText>; })}
        <Dot v={V} p={[0, 0]} r={17} fill={GRN} />
        <SvgText x={P(V, [0.2, -0.2])[0] + 8} y={P(V, [0.2, -0.2])[1] + 6} size={52} color={DK} italic a={-40}>O</SvgText>
        <SvgText x={P(V, [-0.3, -0.5])[0]} y={P(V, [-0.3, -0.5])[1]} a={at(scene, 2, 0.3)} b={at(scene, 3, 0.3)} size={56} color={DK}>1</SvgText>
        <SvgText x={P(V, [-0.3, 0.5])[0]} y={P(V, [-0.3, 0.5])[1]} a={at(scene, 4, 0.3)} size={56} color={DK}>1</SvgText>
        <Tick v={V} p={[0, 0]} q={[0, 1]} color={C.ink} a={at(scene, 5, 0.3)} />
        <Tick v={V} p={[0, 1]} q={CA} color={C.ink} a={at(scene, 5, 0.3)} />
        {flash > 0 && <line x1={P(V, l1)[0]} y1={P(V, l1)[1]} x2={P(V, l2)[0]} y2={P(V, l2)[1]} stroke={VIO} strokeWidth={14} strokeLinecap="round" opacity={flash} />}
        <Seg v={V} p={l1} q={l2} color={VIO} sw={8} a={at(scene, 5, 0.6) + 20} dur={6} />
      </Stage>
      <Chip x={PX + 50} y={140} a={at(scene, 0, 0.4)} color={VIO} size={56}>flip the triangle</Chip>
      <Q x={PX + 50} y={290} a={at(scene, 2, 0.3)} tex={T`\text{O to }BC=1`} size={60} color={DK} />
      <Chip x={PX + 50} y={440} a={at(scene, 5, 0.5)} color={VIO} soft size={52}>perpendicular bisector!</Chip>
    </>
  );
};

// ---------- sol2-area ----------
const MiniTri: React.FC<{ cx: number; cy: number; r: number; up: boolean; color: string; fill?: boolean; a: number; b?: number }> = ({ cx, cy, r, up, color, fill, a, b }) => {
  const k = up ? 1 : -1;
  const pts: [number, number][] = [[cx, cy - k * r], [cx - k * r * 0.866, cy + k * r * 0.5], [cx + k * r * 0.866, cy + k * r * 0.5]];
  return <Sh a={a} b={b}><polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill ? color : 'none'} fillOpacity={0.28} stroke={color} strokeWidth={8} strokeLinejoin="round" /></Sh>;
};
const Area2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ghost = 1 - ease(f, at(scene, 2, 0), 10) * 0;
  void ghost;
  const zoneOff = at(scene, 2, 0.05);
  return (
    <>
      <Stage>
        <Circ v={V} />
        <Poly v={V} pts={CORN} stroke={RED} sw={5} dash="12 10" a={-40} b={at(scene, 2, 0)} />
        <Poly v={V} pts={ZONE} fill={GRN} fo={0.28} stroke={VIO} sw={9} a={at(scene, 0, 0.1)} b={zoneOff} />
        {[1, 2].map((i) => <Bis key={i} v={V} i={i} a={at(scene, 0, 0.05)} b={zoneOff} />)}
        <Poly v={V} pts={[[0, 0], CB, CCc]} fill={ORA} fo={0.3} a={at(scene, 2, 0.2)} />
        <Poly v={V} pts={[[0, 0], CCc, CA]} fill={BLU} fo={0.25} a={at(scene, 2, 0.4)} />
        <Poly v={V} pts={[[0, 0], CA, CB]} fill={VIO} fo={0.22} a={at(scene, 2, 0.6)} />
        <Poly v={V} pts={CORN} stroke={C.ink} sw={5} a={at(scene, 2, 0.1)} />
        {CORN.map((p, i) => <Seg key={i} v={V} p={[0, 0]} q={p} color={C.ink} sw={5} a={at(scene, 2, 0.15 + 0.1 * i)} />)}
        {CORN.map((p, i) => <Dot key={i} v={V} p={p} r={15} fill={RED} />)}
        {CORN.map((p, i) => <SvgText key={i} x={P(V, LAB[i])[0]} y={P(V, LAB[i])[1]} size={56} color={RED} italic>{CNAME[i]}</SvgText>)}
        <Dot v={V} p={[0, 0]} r={17} fill={GRN} />
        <Seg v={V} p={CB} q={CCc} color={C.ink} sw={12} a={at(scene, 3, 0.2)} />
        <SvgText x={P(V, [0, -1.33])[0]} y={P(V, [0, -1.33])[1]} a={at(scene, 3, 0.3)} size={52} color="#c07800">{'2√3'}</SvgText>
        <Seg v={V} p={[0, 0]} q={[0, -1]} color={GRN} sw={9} a={at(scene, 3, 0.5)} />
        <RightMark v={V} p={[0, -1]} d1={[1, 0]} d2={[0, 1]} a={at(scene, 3, 0.65)} />
        <SvgText x={P(V, [0.28, -0.5])[0]} y={P(V, [0.28, -0.5])[1]} a={at(scene, 3, 0.55)} size={56} color={DK}>1</SvgText>
        <MiniTri cx={1180} cy={290} r={110} up color={RED} a={at(scene, 1, 0.2)} b={at(scene, 2, 0)} />
        <MiniTri cx={1620} cy={290} r={110} up={false} color={GRN} fill a={at(scene, 1, 0.2)} b={at(scene, 2, 0)} />
      </Stage>
      <Chip x={PX + 50} y={110} a={at(scene, 0, 0.5)} b={at(scene, 2, 0)} color={GRN} size={56}>O's zone</Chip>
      <Tx x={1385} y={250} a={at(scene, 1, 0.35)} b={at(scene, 2, 0)} size={90} center>=</Tx>
      <Chip x={1400} y={460} a={at(scene, 1, 0.5)} b={at(scene, 2, 0)} color={VIO} size={52} center>same area</Chip>
      <Q x={PX + 30} y={150} a={at(scene, 3, 0.7)} tex={T`\text{Area}=\dfrac12\times2\sqrt3\times1=\sqrt3`} size={52} color="#c07800" />
      <Q x={PX + 30} y={300} a={at(scene, 4, 0.1)} tex={T`3\times\sqrt3=3\sqrt3`} size={60} />
      <Q x={PX + 30} y={400} a={at(scene, 4, 0.5)} tex={T`\dfrac{3\sqrt3}{4\pi}`} size={72} color={DK} />
      <Tx x={PX + 330} y={410} a={at(scene, 4, 0.7)} size={96} color={C.green}>✓</Tx>
      <CardBox x={PX - 10} y={650} w={860} h={165} a={at(scene, 5, 0.2)} color={VIO} />
      <Tx x={PX + 30} y={670} w={780} a={at(scene, 5, 0.3)} size={50} color={C.ink}>Tip: pick this way when the zone is a shape you know.</Tx>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ a: number; b: number; letter: string; h?: number }> = ({ a, b, letter, h = 560 }) => (
  <>
    <CardBox x={PX - 10} y={100} w={870} h={h} a={a} b={b} color={RED} />
    <Chip x={PX + 20} y={118} a={a + 3} b={b} color={RED} size={52}>{`Choice ${letter}`}</Chip>
  </>
);
const Cross: React.FC<{ x: number; y: number; a: number; b: number }> = ({ x, y, a, b }) => <Tx x={x} y={y} a={a} b={b} size={96} color={RED}>✗</Tx>;
const Traps: SceneComponent = ({ scene }) => {
  const sA = at(scene, 0, 0), eA = at(scene, 2, 0);
  const sB = eA, eB = at(scene, 3, 0);
  const sD = eB, eD = at(scene, 4, 0);
  const sE = eD, eE = INF;
  const tri: XY[] = [[0, 1], [-S3 / 2, -0.5], [S3 / 2, -0.5]];
  const cap = ease(useCurrentFrame(), at(scene, 4, 0.3), 12);
  void cap;
  const R = (p: XY, k: number): XY => [p[0] * k, p[1] * k];
  void R;
  return (
    <>
      <Stage>
        <Base v={V} tri={0} labels={false} />
        {CORN.map((p, i) => <SvgText key={i} x={P(V, LAB[i])[0]} y={P(V, LAB[i])[1]} size={56} color={RED} italic>{CNAME[i]}</SvgText>)}
        {/* A: small triangle with CORNERS 1 from O */}
        <Poly v={V} pts={tri} fill={RED} fo={0.3} stroke={RED} sw={6} a={at(scene, 0, 0.1)} b={eA} />
        {tri.map((p, i) => <Dot key={i} v={V} p={p} r={13} fill={RED} a={at(scene, 1, 0.1) + i * 6} b={eA} />)}
        <Seg v={V} p={[0, 0]} q={tri[0]} color={ORA} sw={8} a={at(scene, 1, 0.1)} b={eA} />
        <SvgText x={P(V, [-0.27, 0.5])[0]} y={P(V, [-0.27, 0.5])[1]} a={at(scene, 1, 0.15)} b={eA} size={52} color="#c07800">1</SvgText>
        {/* B: radius-1 disc */}
        <Circ v={V} r={1} color={RED} sw={7} fill={RED} fo={0.25} a={sB + 6} b={eB} />
        {/* D: the three corner zones */}
        {[0, 1, 2].map((i) => <Half key={i} v={V} m={MIDP[i]} n={NRM[i]} color={RED} fo={0.3} a={sD + 8 + i * 6} b={eD} />)}
        {[0, 1, 2].map((i) => <Bis key={i} v={V} i={i} a={sD + 4} b={eD} sw={6} />)}
        {/* E: only corner A */}
        <Half v={V} m={MIDP[0]} n={NRM[0]} color={RED} fo={0.3} a={sE + 6} />
        <Bis v={V} i={0} a={sE + 4} />
        <Poly v={V} pts={[[0, 0], [-S3, 1], [S3, 1]]} fill={ORA} fo={0.3} stroke={ORA} sw={5} a={at(scene, 5, 0.1)} />
        <Seg v={V} p={[0, 0]} q={[-S3, 1]} color={ORA} sw={6} dash="10 8" a={at(scene, 5, 0.15)} />
        <Seg v={V} p={[0, 0]} q={[S3, 1]} color={ORA} sw={6} dash="10 8" a={at(scene, 5, 0.15)} />
        <SvgText x={P(V, [0, 0.55])[0]} y={P(V, [0, 0.55])[1]} a={at(scene, 5, 0.3)} size={52} color="#c07800">120°</SvgText>
        {[1, 2].map((i) => <Pulse key={i} v={V} p={CORN[i]} color={RED} a={at(scene, 6, 0.6) + i * 8} r1={64} />)}
        {[1, 2].map((i) => <Dot key={i} v={V} p={CORN[i]} r={20} fill={RED} a={at(scene, 6, 0.6)} />)}
      </Stage>
      {/* A */}
      <TrapCard a={sA} b={eA} letter="A" h={610} />
      <Q x={PX + 30} y={230} a={at(scene, 0, 0.3)} b={eA} tex={T`\dfrac{3\sqrt3/4}{4\pi}=\dfrac{3\sqrt3}{16\pi}`} size={56} />
      <Tx x={PX + 30} y={390} a={at(scene, 0, 0.7)} b={eA} size={50} color={RED}>= ¼ of the answer</Tx>
      <Q x={PX + 30} y={480} a={at(scene, 1, 0.3)} b={eA} tex={T`\text{small triangle area}=\dfrac{3\sqrt3}{4}`} size={50} />
      <Cross x={PX + 700} y={230} a={at(scene, 0, 0.8)} b={eA} />
      {/* B */}
      <TrapCard a={sB} b={eB} letter="B" h={460} />
      <Q x={PX + 30} y={200} a={sB + 20} b={eB} tex={T`\dfrac{\pi\times1^2}{4\pi}=\dfrac14`} size={60} />
      <Tx x={PX + 30} y={390} w={800} a={sB + 70} b={eB} size={50} color={RED}>points closer to O than to the edge</Tx>
      <Cross x={PX + 600} y={200} a={sB + 50} b={eB} />
      {/* D */}
      <TrapCard a={sD} b={eD} letter="D" h={460} />
      <Q x={PX + 30} y={200} a={sD + 20} b={eD} tex={T`1-\dfrac{3\sqrt3}{4\pi}\approx0.59`} size={60} />
      <Tx x={PX + 30} y={390} w={800} a={sD + 70} b={eD} size={50} color={RED}>the corners' share: closer to SOME corner</Tx>
      <Cross x={PX + 700} y={190} a={sD + 50} b={eD} />
      {/* E */}
      <TrapCard a={sE} b={eE} letter="E" h={660} />
      <Tx x={PX + 30} y={215} w={800} a={at(scene, 4, 0.3)} size={50} color={RED}>only corner A's line</Tx>
      <Q x={PX + 30} y={270} a={at(scene, 5, 0.5)} tex={T`\text{cap}=\dfrac{4\pi}{3}-\sqrt3`} size={58} color="#c07800" />
      <Q x={PX + 30} y={400} a={at(scene, 6, 0.1)} tex={T`\text{O keeps}=\dfrac{8\pi}{3}+\sqrt3`} size={58} />
      <Q x={PX + 30} y={540} a={at(scene, 6, 0.35)} tex={T`\div4\pi=\dfrac23+\dfrac{\sqrt3}{4\pi}`} size={58} />
      <Cross x={PX + 720} y={540} a={at(scene, 6, 0.5)} b={INF} />
      <Chip x={PX + 500} y={118} a={at(scene, 6, 0.6)} color={RED} soft size={52}>rivals too!</Chip>
    </>
  );
};

// ---------- variant ----------
const SQ: XY[] = [[2, 0], [0, 2], [-2, 0], [0, -2]];
const VCard: React.FC<{ x: number; y: number; w: number; s: Scene; size?: number; early?: boolean }> = ({ x, y, w, s, size = 46, early = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.32, ...(early ? {} : fadeUp(f, at(s, 0, 0.1), 10)) }}>
      <span>Now a square has its four corners on a circle with center <b style={{ color: DK }}>O</b>. </span>
      <span style={{ opacity: early ? 1 : ease(f, at(s, 1, 0), 10) }}>What is the probability that a random point is closer to <b style={{ color: DK }}>O</b> than to <b style={{ color: RED }}>every corner</b>?</span>
    </div>
  );
};
const SqFig: React.FC<{ v: Vw }> = ({ v }) => (
  <>
    <Circ v={v} />
    <Poly v={v} pts={SQ} stroke={C.ink} sw={5} a={-40} />
    {SQ.map((p, i) => <Dot key={i} v={v} p={p} r={15} fill={RED} a={-40} />)}
    <Dot v={v} p={[0, 0]} r={17} fill={GRN} a={-40} />
    <SvgText x={P(v, [0.2, -0.2])[0] + 8} y={P(v, [0.2, -0.2])[1] + 6} size={52} color={DK} italic>O</SvgText>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage><SqFig v={V} /></Stage>
    <VCard x={PX - 40} y={120} w={880} s={scene} />
    <Chip x={PX + 40} y={520} a={at(scene, 1, 0.5)} color={RED} size={56}>4 rivals</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Stage><SqFig v={PV} /></Stage>
    <VCard x={560} y={150} w={820} s={scene} size={40} early />
    <Countdown scene={scene} seconds={5} x={1650} y={580} tick={TICK} />
  </>
);
const VarAns: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 2);
  const lines: [XY, XY][] = [[[1, -2.4], [1, 2.4]], [[-1, -2.4], [-1, 2.4]], [[-2.4, 1], [2.4, 1]], [[-2.4, -1], [2.4, -1]]];
  const d = Math.SQRT2;
  return (
    <>
      <Stage>
        <Circ v={V} />
        <Poly v={V} pts={SQ} stroke={GREY} sw={4} dash="10 8" a={-40} />
        {SQ.map((p, i) => <Dot key={i} v={V} p={p} r={15} fill={RED} a={-40} />)}
        <Poly v={V} pts={[[1, 1], [-1, 1], [-1, -1], [1, -1]]} fill={GRN} fo={0.26} a={at(scene, 0, 0.5)} />
        {lines.map(([p, q], i) => <Seg key={i} v={V} p={p} q={q} color={VIO} sw={8} a={at(scene, 0, 0.1 + 0.1 * i)} dur={18} />)}
        <Dot v={V} p={[0, 0]} r={17} fill={GRN} a={-40} />
        <SvgText x={P(V, [0, -1.3])[0]} y={P(V, [0, -1.3])[1]} a={at(scene, 0, 0.7)} size={52} color={DK}>side 2</SvgText>
        <Seg v={V} p={[0, 0]} q={[1, 1]} color={ORA} sw={9} a={at(scene, 1, 0.1)} />
        <Seg v={V} p={[1, 1]} q={[d, d]} color={GREY} sw={6} dash="10 8" a={at(scene, 1, 0.45)} />
        <Dot v={V} p={[1, 1]} r={14} fill="#fff" stroke={ORA} sw={7} a={at(scene, 1, 0.3)} />
        <Dot v={V} p={[d, d]} r={11} fill={GREY} a={at(scene, 1, 0.5)} />
        <SvgText x={P(V, [0.28, 0.75])[0] - 0} y={P(V, [0.28, 0.75])[1]} a={at(scene, 1, 0.25)} size={52} color="#c07800">{'√2'}</SvgText>
      </Stage>
      <Q x={PX + 30} y={150} a={at(scene, 0, 0.5)} tex={T`\text{side}=2`} size={60} />
      <Q x={PX + 30} y={260} a={at(scene, 1, 0.3)} tex={T`\sqrt{1^2+1^2}=\sqrt2<2`} size={60} color="#c07800" />
      <Chip x={PX + 30} y={380} a={at(scene, 1, 0.6)} color={GRN} soft size={52}>inside the circle</Chip>
      <Q x={PX + 30} y={510} a={at(scene, 2, 0.1)} tex={T`\text{Area}=2\times2=4`} size={60} />
      <Q x={PX + 30} y={620} a={at(scene, 2, 0.35)} tex={T`\dfrac{4}{4\pi}=\dfrac1\pi\approx0.32`} size={64} color={DK} />
      <Badge x={1730} y={700} tex={T`\dfrac1\pi`} start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const MV: Vw = { cx: 1450, cy: 430, S: 100 };
  const pp = (x: number, y: number): XY => [500 + x, 570 - y];
  return (
    <>
      <Tx x={110} y={120} w={880} a={at(scene, 0, 0.1)} size={56}>Closer to <b style={{ color: DK }}>P</b> than to <b style={{ color: RED }}>Q</b>? Keep P's side of the perpendicular bisector.</Tx>
      <Stage>
        <Sh a={at(scene, 0, 0.3)}>
          <line x1={pp(0, -130)[0]} y1={pp(0, -130)[1]} x2={pp(0, 130)[0]} y2={pp(0, 130)[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          <line x1={pp(-180, 0)[0]} y1={pp(-180, 0)[1]} x2={pp(180, 0)[0]} y2={pp(180, 0)[1]} stroke={GREY} strokeWidth={4} strokeDasharray="10 10" />
          <circle cx={pp(-180, 0)[0]} cy={pp(-180, 0)[1]} r={17} fill={GRN} stroke="#fff" strokeWidth={3} />
          <circle cx={pp(180, 0)[0]} cy={pp(180, 0)[1]} r={17} fill={RED} stroke="#fff" strokeWidth={3} />
          <path d={`M${pp(0, 0)[0]},${pp(0, 0)[1] - 24} L${pp(0, 0)[0] - 24},${pp(0, 0)[1] - 24} L${pp(0, 0)[0] - 24},${pp(0, 0)[1]}`} fill="none" stroke={C.ink} strokeWidth={5} />
        </Sh>
        <SvgText x={pp(-180, 0)[0]} y={pp(-180, 0)[1] - 50} a={at(scene, 0, 0.35)} size={52} color={DK} italic>P</SvgText>
        <SvgText x={pp(180, 0)[0]} y={pp(180, 0)[1] - 50} a={at(scene, 0, 0.35)} size={52} color={RED} italic>Q</SvgText>
        <Half v={MV} m={MIDP[0]} n={NRM[0]} color={RED} fo={0.14} a={at(scene, 1, 0.1)} />
        <Half v={MV} m={MIDP[1]} n={NRM[1]} color={RED} fo={0.14} a={at(scene, 1, 0.1)} />
        <Half v={MV} m={MIDP[2]} n={NRM[2]} color={RED} fo={0.14} a={at(scene, 1, 0.1)} />
        <Circ v={MV} a={at(scene, 1, 0.05)} />
        <Poly v={MV} pts={[ZA, ZB, ZC]} fill={GRN} fo={0.28} a={at(scene, 1, 0.55)} />
        {[0, 1, 2].map((i) => <Bis key={i} v={MV} i={i} a={at(scene, 1, 0.15 + 0.12 * i)} sw={7} />)}
        <Dot v={MV} p={[0, 0]} r={15} fill={GRN} a={at(scene, 1, 0.1)} />
        {[CA, CB, CCc].map((p, i) => <Dot key={i} v={MV} p={p} r={13} fill={RED} a={at(scene, 1, 0.1)} />)}
      </Stage>
      <Chip x={1010} y={730} a={at(scene, 1, 0.6)} color={VIO} soft size={52}>3 rivals, 3 cuts</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-one-rival': OneRival,
  'sol1-three-lines': ThreeLines,
  'sol1-corners': Corners,
  'sol1-area': Area,
  'sol2-flip': Flip,
  'sol2-area': Area2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// ---------- thumbnail: circle, upright triangle, O, a random dot with dashed lines. No zone, no numbers. ----------
const THV: Vw = { cx: 330, cy: 335, S: 128 };
export const Thumb: React.FC = () => {
  const D: XY = [0.25, 0.6];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Does O', <span key="h">Get <span style={{ color: RED }}>Half?</span></span>]}>
      <div style={{ position: 'relative', width: 660, height: 660 }}>
        <svg width={660} height={660} style={{ position: 'absolute', left: 0, top: 0 }}>
          <Base v={THV} labels={false} />
          <Seg v={THV} p={D} q={[0, 0]} color={GRN} sw={8} dash="16 12" a={-40} dur={1} />
          {CORN.map((p, i) => <Seg key={i} v={THV} p={D} q={p} color={RED} sw={8} dash="16 12" a={-40} dur={1} />)}
          <Dot v={THV} p={D} r={18} fill={VIO} a={-40} />
          <SvgText x={P(THV, [0.0, 0.0])[0] - 40} y={P(THV, [0, 0])[1] + 6} size={56} color={DK} italic>O</SvgText>
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
void bisEnds; void NRM; void T; void rot; void ZB; void ZC;
