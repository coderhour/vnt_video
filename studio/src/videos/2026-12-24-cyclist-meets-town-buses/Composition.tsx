import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';

export const SLUG = '2026-12-24-cyclist-meets-town-buses';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet; // buses, driving away from town (right)
const GRN = C.primary; // the cyclist, riding toward town (left)
const AMB = '#f59e0b'; // the space between two buses
const AMB_TXT = '#b36f00';
const OK = C.green;
const RED = C.red;
const MUTED = C.muted;
const AMB_SOFT = 'rgba(245, 158, 11, 0.22)';
const VIO_SOFT = 'rgba(123, 97, 255, 0.18)';

const cv = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const ROAD_X0 = 200; // town
const ROAD_X1 = 1720;
const STRIP_Y = 200;
const STRIP_K = 0.5;

// ---------- SVG helpers ----------
const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end' }> = ({ x, y, text, color = C.ink, size = 52, o = 1, anchor = 'middle' }) =>
  o <= 0.001 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

/** Bus facing right (dir 1) or left (dir -1), centred at (x, y). */
const BusG: React.FC<{ x: number; y: number; color?: string; dir?: 1 | -1; s?: number; o?: number; outline?: string }> = ({ x, y, color = VIO, dir = 1, s = 1, o = 1, outline }) =>
  o <= 0.001 ? null : (
    <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`} opacity={o}>
      <rect x={-55} y={-24} width={110} height={44} rx={12} fill={color} stroke={outline ?? 'none'} strokeWidth={outline ? 7 : 0} />
      <rect x={-42} y={-15} width={20} height={16} rx={4} fill="#fff" opacity={0.9} />
      <rect x={-14} y={-15} width={20} height={16} rx={4} fill="#fff" opacity={0.9} />
      <rect x={14} y={-15} width={20} height={16} rx={4} fill="#fff" opacity={0.9} />
      <rect x={38} y={-15} width={10} height={20} rx={3} fill="#fff" opacity={0.95} />
      <circle cx={-30} cy={20} r={9} fill="#333" />
      <circle cx={30} cy={20} r={9} fill="#333" />
    </g>
  );

/** The cyclist, facing right for dir 1 and left (toward the town) for dir -1. (x, y) = the wheel line. */
const CycG: React.FC<{ x: number; y: number; dir?: 1 | -1; s?: number; o?: number }> = ({ x, y, dir = -1, s = 1, o = 1 }) =>
  o <= 0.001 ? null : (
    <g transform={`translate(${x} ${y - 22 * s}) scale(${dir * s} ${s})`} opacity={o}>
      <circle cx={-34} cy={0} r={22} fill="none" stroke="#333" strokeWidth={6} />
      <circle cx={34} cy={0} r={22} fill="none" stroke="#333" strokeWidth={6} />
      <path d="M -34 0 L -8 -34 L 26 -34 L 34 0 M -8 -34 L 8 0 L 26 -34" fill="none" stroke="#333" strokeWidth={5} strokeLinejoin="round" />
      <line x1={-8} y1={-38} x2={10} y2={-74} stroke={GRN} strokeWidth={14} strokeLinecap="round" />
      <line x1={10} y1={-70} x2={28} y2={-42} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
      <line x1={-8} y1={-38} x2={8} y2={-4} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
      <circle cx={15} cy={-90} r={13} fill="#f3c9a0" />
      <path d="M 3 -94 A 13 13 0 0 1 28 -96 Z" fill={GRN} />
    </g>
  );

const Arrow: React.FC<{ x1: number; x2: number; y: number; color: string; o?: number; w?: number }> = ({ x1, x2, y, color, o = 1, w = 10 }) => {
  if (o <= 0.001) return null;
  const d = Math.sign(x2 - x1) || 1;
  return (
    <g opacity={o} stroke={color} fill={color}>
      <line x1={x1} y1={y} x2={x2 - d * 18} y2={y} strokeWidth={w} strokeLinecap="round" />
      <polygon points={`${x2},${y} ${x2 - d * 34},${y - 20} ${x2 - d * 34},${y + 20}`} stroke="none" />
    </g>
  );
};

/** Bracket from x1 to x2 at y, hooks pointing up (dir 1) or down (dir -1). */
const Brace: React.FC<{ x1: number; x2: number; y: number; color: string; dir?: 1 | -1; o?: number; w?: number }> = ({ x1, x2, y, color, dir = 1, o = 1, w = 8 }) =>
  o <= 0.001 ? null : <path d={`M ${x1} ${y - dir * 20} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y - dir * 20}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

/** The road: town at the left end (x = 200), open to the right. k = 1 full size, 0.5 the top strip. */
const RoadG: React.FC<{ y: number; k?: number; town?: boolean }> = ({ y, k = 1, town = true }) => (
  <g>
    <rect x={ROAD_X0} y={y - 55 * k} width={ROAD_X1 - ROAD_X0} height={110 * k} fill="#d7dbe6" />
    <line x1={ROAD_X0} y1={y} x2={ROAD_X1} y2={y} stroke="#fff" strokeWidth={4 * k + 1} strokeDasharray={`${26 * k} ${22 * k}`} />
    {town && (
      <g>
        <rect x={ROAD_X0 - 75 * k} y={y - 125 * k} width={150 * k} height={250 * k} rx={22 * k} fill="#e9ecf5" stroke="#cfd5e6" strokeWidth={4} />
        <Lbl x={ROAD_X0} y={y - 88 * k} text="Town" size={Math.max(48, 48 * k * 1.2)} />
      </g>
    )}
  </g>
);

// bus lane is the upper one, the cyclist's lane the lower one
const laneB = (y: number, k = 1) => y - 26 * k;
const laneC = (y: number, k = 1) => y + 34 * k;

// ---------- HTML helpers ----------
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; end?: number; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, end, solid = false, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y }}>
      <div style={{ background: solid ? color : bg, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: '4px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
        {children}
      </div>
    </div>
  );
};

/** A row of pieces (text or Tex) that fade up one by one. */
const Parts: React.FC<{ x: number; y: number; items: { start: number; node: React.ReactNode }[]; end?: number; gap?: number }> = ({ x, y, items, end, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {items.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          {p.node}
        </span>
      ))}
    </div>
  );
};

const Row: React.FC<{ x: number; y: number; start: number; tex: string; color?: string; size?: number; end?: number }> = ({ x, y, start, tex, color = C.ink, size = 64, end }) => <Parts x={x} y={y} end={end} items={[{ start, node: <Tex tex={tex} size={size} color={color} /> }]} />;

const Note: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start, size = 50, color = C.ink, w, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 800, color, lineHeight: 1.25, ...fadeUp(f, start, 12), opacity: ease(f, start, 12) }}>{children}</div>
  );
};

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};

const CHOICES = ['6', '8', '10', '12', '15'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; ok?: { i: number; start: number } }> = ({ x, y, start, pulse, size = 56, ok }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * cv((f - pulse(i)) / 26, 0, 1)) : 0;
        const good = ok && ok.i === i ? ease(f, ok.start, 10) : 0;
        const ring = good > 0.05 ? `0 0 0 ${6 * good}px ${OK}` : on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)';
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: good > 0.5 ? 'rgba(33,196,93,0.16)' : C.card, borderRadius: 18, padding: '6px 24px', display: 'flex', alignItems: 'center', boxShadow: ring, transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: MUTED, fontSize: 36, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: [number, number, number, number] }> = ({ x, y, w, size = 46, start = 0, m = [-999, -999, -999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.38, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Buses leave a town <ColMark on={m[0]} bg={AMB_SOFT}>every 10 minutes</ColMark> and drive away from the town along a road at <ColMark on={m[0] + 20} bg={VIO_SOFT}>40 kilometers per hour</ColMark>. A cyclist rides toward the town on this road at <ColMark on={m[1]} bg={C.primarySoft}>10 kilometers per hour</ColMark>. <ColMark on={m[2]} bg={AMB_SOFT}>How many minutes pass between one bus passing her and the next bus passing her?</ColMark>
    </div>
  );
};

/** Top strip: the road with three buses and the cyclist between two of them. */
const Strip: React.FC<{ glow?: number }> = ({ glow = 0 }) => (
  <Stage>
    <RoadG y={STRIP_Y} k={STRIP_K} />
    {[500, 900, 1300].map((x) => (
      <BusG key={x} x={x} y={laneB(STRIP_Y, STRIP_K)} s={STRIP_K} />
    ))}
    <CycG x={1100} y={laneC(STRIP_Y, STRIP_K) + 14} s={STRIP_K * 0.9} />
    <Arrow x1={1060} x2={960} y={STRIP_Y + 78} color={GRN} o={glow} w={7} />
    <Arrow x1={560} x2={660} y={STRIP_Y - 78} color={VIO} o={glow} w={7} />
  </Stage>
);

// ---------- scenes ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const y = 430;
  return (
    <Stage>
      <RoadG y={y} />
      {[0, 1, 2].map((i) => {
        const x = 330 + ((f * 6 + i * 430) % 1290);
        const o = cv((x - 270) / 60, 0, 1) * cv((1400 - x) / 80, 0, 1);
        return <BusG key={i} x={x} y={laneB(y)} o={o} />;
      })}
      <CycG x={1560} y={laneC(y) + 20} s={1.15} />
      <Lbl x={1560} y={y - 190 + 8 * Math.sin(f / 8)} text="?" color={GRN} size={110} />
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const p = ease(f, 0, 26);
  const y = lerp(430, STRIP_Y, p);
  const k = lerp(1, STRIP_K, p);
  return (
    <>
      <Stage>
        <RoadG y={y} k={k} />
        {[500, 900, 1300].map((x) => (
          <BusG key={x} x={x} y={laneB(y, k)} s={k} />
        ))}
        <CycG x={1100} y={laneC(y, k) + 14 * k} s={k * 0.9 + 0.1 * (1 - p)} />
        <Arrow x1={1060} x2={960} y={STRIP_Y + 78} color={GRN} o={ease(f, s(2, 0.5), 10)} w={7} />
      </Stage>
      <QCard x={120} y={315} w={1680} start={4} m={[s(1, 0.5), s(2, 0.45), s(3, 0.05), 0]} />
      <ChoiceRow x={120} y={700} start={(i) => 10 + i * 3} pulse={(i) => s(4, 0.45 + i * 0.1)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const y = 380;
  const a = ease(f, s(0, 0.2), 16);
  const w = ease(f, s(1, 0.15), 14);
  return (
    <>
      <Stage>
        <RoadG y={y} />
        <BusG x={600} y={laneB(y)} />
        <BusG x={1400} y={laneB(y)} o={w} />
        <CycG x={1400} y={laneC(y) + 20} s={1.1} />
        <Arrow x1={680} x2={680 + 330 * a} y={y - 120} color={VIO} o={a} />
        <Arrow x1={1320} x2={1320 - 330 * a} y={y - 120} color={GRN} o={a} />
        <Lbl x={900} y={y - 190} text="toward each other" color={C.ink} size={52} o={a} />
        <Brace x1={600} x2={1400} y={y + 150} color={AMB} dir={1} o={w} w={10} />
      </Stage>
      <Chip x={620} y={y + 190} start={s(1, 0.2)} color={AMB_TXT} size={56}>
        from one bus to the next: ? min
      </Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={170} w={1160} size={40} start={-30} />
    <ChoiceRow x={100} y={680} start={() => 4} size={50} />
    <Countdown scene={scene} seconds={5} x={1580} y={480} tick={TICK} />
  </>
);

// ---- Solution 1: close the space (1 km = 150 px: the space of 20/3 km = 1000 px) ----
const Sol1Space: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const y = 330;
  const roll = ease(f, s(3, 0.25), 60) * 150;
  const b1 = ease(f, s(0, 0.5), 12);
  const b2 = ease(f, s(0, 0.8), 12);
  const hi = ease(f, s(0, 0.9), 10);
  const sp = ease(f, s(2, 0.6), 14);
  const bx = 420 + roll;
  const fx = 1420 + roll;
  return (
    <>
      <Stage>
        <RoadG y={y} />
        <BusG x={bx} y={laneB(y)} o={b1} outline={hi > 0.5 ? AMB : undefined} />
        <BusG x={fx} y={laneB(y)} o={b2} outline={hi > 0.5 ? AMB : undefined} />
        <rect x={bx + 55} y={y - 56} width={fx - bx - 110} height={112} fill={AMB} opacity={0.22 * sp} />
        <Brace x1={bx} x2={fx} y={y + 120} color={AMB} dir={1} o={sp} w={10} />
        <Lbl x={(bx + fx) / 2} y={y + 175} text="20/3 km" color={AMB_TXT} size={56} o={sp} />
        <Lbl x={(bx + fx) / 2} y={y - 100} text="the space" color={AMB_TXT} size={52} o={ease(f, s(0, 0.9), 10) * (1 - sp)} />
        <Lbl x={(bx + fx) / 2} y={y - 100} text="same space" color={AMB_TXT} size={52} o={ease(f, s(3, 0.3), 10)} />
      </Stage>
      <Row x={140} y={610} start={s(1, 0.55)} tex="10\text{ minutes} = \dfrac{1}{6}\text{ h}" />
      <Row x={900} y={590} start={s(2, 0.35)} tex="\dfrac{1}{6} \times 40 = \dfrac{40}{6} = \dfrac{20}{3}\text{ km}" color={AMB_TXT} />
    </>
  );
};

const Sol1Close: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const y = 250;
  const pp = ease(f, s(3, 0.4), Math.max(20, s(5, 0) - s(3, 0.4)));
  const a = ease(f, s(1, 0.3), 14);
  const gone = ease(f, s(1, 0.1), 20);
  const ans = s(5, 0.95);
  return (
    <>
      <Stage>
        <RoadG y={y} />
        <BusG x={400 + 800 * pp} y={laneB(y)} />
        <BusG x={1400 + 500 * gone} y={laneB(y)} o={ease(f, 0, 8) * (1 - gone)} />
        <CycG x={1400 - 200 * pp} y={laneC(y) + 20} />
        <Brace x1={400} x2={1400} y={y + 112} color={AMB} dir={1} o={ease(f, s(0, 0.4), 12)} w={8} />
        <Lbl x={900} y={y + 160} text="20/3 km" color={AMB_TXT} size={52} o={ease(f, s(0, 0.4), 12)} />
        <Arrow x1={620} x2={840} y={y - 110} color={VIO} o={a * (1 - pp)} />
        <Lbl x={730} y={y - 160} text="40 km" color={VIO} size={52} o={a * (1 - pp)} />
        <Arrow x1={1400} x2={1290} y={y - 110} color={GRN} o={a * (1 - pp)} />
        <Lbl x={1345} y={y - 160} text="10 km" color={GRN} size={52} o={a * (1 - pp)} />
      </Stage>
      <Row x={140} y={430} start={s(2, 0.3)} tex="40 + 10 = 50\text{ km per hour}" />
      <Row x={140} y={550} start={s(3, 0.45)} size={58} tex="\dfrac{20}{3} \div 50 = \dfrac{20}{150} = \dfrac{2}{15}\text{ h}" />
      <Row x={140} y={748} start={s(4, 0.3)} size={58} tex="\dfrac{1}{15}\text{ h} = 4\text{ min}" />
      <Row x={800} y={750} start={s(5, 0.1)} tex="2 \times 4 = 8\text{ min}" color={OK} />
      <Confetti x={1560} y={470} start={ans} seed={5} />
      <Answer x={1560} y={470} value="8" start={ans} chime={CHIME} />
      <Chip x={1400} y={620} start={ans} color={OK} solid size={50}>
        Choice B
      </Chip>
    </>
  );
};

// ---- Solution 2: count for two hours ----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const buses = Array.from({ length: 12 }, (_, i) => i);
  const showBuses = ease(f, s(1, 0.2), 8) * fadeTo(f, s(2, 0.3), 0, 10);
  const bar = ease(f, s(2, 0.4), 14);
  const seg = [s(3, 0.35), s(3, 0.6), s(3, 0.85)];
  return (
    <>
      <Stage>
        {buses.map((i) => (
          <BusG key={i} x={230 + i * 120} y={250} s={0.62} o={ease(f, s(1, 0.2 + i * 0.045), 8) * showBuses} />
        ))}
        <Lbl x={800} y={170} text="12 buses" color={VIO} size={52} o={showBuses} />
        <Lbl x={280} y={340} text="she rides 20 km" color={GRN} size={50} o={bar} anchor="start" />
        <rect x={300} y={225} width={1200} height={50} rx={10} fill="#d7dbe6" opacity={bar} />
        {[0, 1, 2].map((i) => {
          const o = ease(f, seg[i], 12);
          return (
            <g key={i}>
              <rect x={300 + i * 400 + 3} y={225} width={394} height={50} rx={8} fill={AMB} opacity={0.4 * o} />
              <Lbl x={500 + i * 400} y={200} text="20/3 km" color={AMB_TXT} size={48} o={o} />
            </g>
          );
        })}
        <Arrow x1={1500} x2={310} y={300} color={GRN} o={bar * 0.9} w={7} />
      </Stage>
      <Chip x={140} y={440} start={s(0, 0.3)} color={C.ink} size={58}>
        2 hours = 120 minutes
      </Chip>
      <Row x={140} y={550} start={s(1, 0.7)} tex="120 \div 10 = 12\text{ buses}" />
      <Row x={1000} y={440} start={s(2, 0.55)} tex="2 \times 10 = 20\text{ km}" color={GRN} />
      <Row x={1000} y={540} start={s(3, 0.9)} tex="3 \times \dfrac{20}{3} = 20" color={AMB_TXT} />
      <Row x={140} y={650} start={s(4, 0.2)} tex="12 + 3 = 15" />
      <Row x={140} y={745} start={s(4, 0.65)} tex="120 \div 15 = 8\text{ min}" color={OK} />
      <Note x={1000} y={725} w={820} start={s(5, 0.6)} size={46} color={C.ink}>
        Pick it when the space is a messy fraction.
      </Note>
    </>
  );
};

// ---- Traps ----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const my = 450;
  const lane = ease(f, s(3, 0.1), 12);
  return (
    <>
      <Chip x={100} y={130} start={s(0, 0.2)} color={RED} size={54}>
        C &nbsp;10 min
        <span style={{ fontSize: 44, color: C.ink }}>&nbsp;used only the bus speed</span>
      </Chip>
      <Note x={140} y={240} start={s(1, 0.4)} size={46} color={MUTED}>
        Right for someone standing still. She rides toward the bus.
      </Note>
      <Chip x={100} y={315} start={s(2, 0.2)} color={RED} size={54}>
        D &nbsp;12
      </Chip>
      <Chip x={400} y={315} start={s(2, 0.45)} color={RED} size={54}>
        E &nbsp;15
      </Chip>
      <Note x={720} y={323} start={s(2, 0.7)} size={46} color={C.ink}>
        both longer than 10
      </Note>
      <Stage>
        <g opacity={lane}>
          <RoadG y={my} k={0.5} town={false} />
          <BusG x={1300} y={laneB(my, 0.5)} s={0.5} />
          <Arrow x1={1250} x2={1370} y={my - 62} color={VIO} w={6} />
          <CycG x={1600} y={laneC(my, 0.5) + 14} dir={1} s={0.45} />
          <Arrow x1={1560} x2={1670} y={my + 78} color={GRN} w={6} />
        </g>
      </Stage>
      <Note x={140} y={510} start={s(3, 0.3)} size={44} color={MUTED}>
        A longer wait: riding away from town, the buses catch up.
      </Note>
      <Chip x={100} y={580} start={s(4, 0.2)} color={RED} size={54}>
        A &nbsp;6
        <span style={{ fontSize: 44, color: C.ink }}>&nbsp;6 buses an hour, not 6 minutes</span>
      </Chip>
      <Row x={140} y={695} start={s(5, 0.5)} tex="\dfrac{1}{10} \times 50 = 5\text{ km} < \dfrac{20}{3}\text{ km}" color={RED} size={60} />
    </>
  );
};

// ---- Variant ----
const VarCard: React.FC<{ start: (i: number) => number }> = ({ start }) => {
  const y = 190;
  return (
    <>
      <Stage>
        <RoadG y={y} k={STRIP_K} />
        {[500, 900, 1300].map((x) => (
          <BusG key={x} x={x} y={laneB(y, STRIP_K)} s={STRIP_K} />
        ))}
        <CycG x={1100} y={laneC(y, STRIP_K) + 14} s={STRIP_K * 0.9} />
      </Stage>
      <Chip x={140} y={380} start={start(0)} color={AMB_TXT} size={58}>
        every 12 minutes
      </Chip>
      <Chip x={800} y={380} start={start(1)} color={VIO} size={58}>
        30 km/h
      </Chip>
      <Chip x={1180} y={380} start={start(2)} color={GRN} size={58}>
        10 km/h
      </Chip>
      <Chip x={140} y={540} start={start(3)} color={C.ink} solid size={70}>
        ? min
      </Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => <VarCard start={(i) => [at(scene, 0, 0.4), at(scene, 0, 0.75), at(scene, 1, 0.45), at(scene, 2, 0.6)][i]} />;

const Try2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 0, top: 60, width: 1920, height: 1080, transform: 'scale(0.72)', transformOrigin: '0 0' }}>
      <VarCard start={() => -30} />
    </div>
    <Countdown scene={scene} seconds={5} x={1580} y={480} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  const ans = s(3, 0.95);
  return (
    <>
      <Row x={140} y={140} start={s(0, 0.3)} tex="12\text{ min} = \dfrac{1}{5}\text{ h}" />
      <Row x={140} y={315} start={s(0, 0.7)} tex="\dfrac{1}{5} \times 30 = 6\text{ km}" color={AMB_TXT} />
      <Row x={140} y={500} start={s(1, 0.4)} tex="30 + 10 = 40\text{ km per hour}" />
      <Row x={980} y={140} start={s(2, 0.25)} tex="6 \div 40 = \dfrac{3}{20}\text{ h}" />
      <Row x={980} y={315} start={s(2, 0.6)} tex="\dfrac{1}{20}\text{ h} = 3\text{ min}" />
      <Confetti x={1500} y={600} start={ans} seed={9} />
      <Answer x={1500} y={600} value="9" start={ans} chime={CHIME} />
      <Row x={140} y={640} start={s(4, 0.2)} tex="4\tfrac{1}{2} + 1\tfrac{1}{2} = 6\text{ km}" color={OK} size={60} />
    </>
  );
};

// ---- Recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const y = 480;
  const close = ease(f, s(0, 0.4), 90);
  const bx = 500 + 330 * close;
  const cx = 1400 - 330 * close;
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 150, width: 1640, background: C.card, borderRadius: 28, padding: '24px 50px', borderLeft: `14px solid ${AMB}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 52, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, s(0, 0.15)) }}>
        Space between the buses, divided by how fast it closes.
      </div>
      <Stage>
        <g opacity={ease(f, s(0, 0.3), 12)}>
          <RoadG y={y} k={STRIP_K} />
          <BusG x={bx} y={laneB(y, STRIP_K)} s={STRIP_K} />
          <CycG x={cx} y={laneC(y, STRIP_K) + 14} s={STRIP_K * 0.9} />
          <Brace x1={bx} x2={cx} y={y + 90} color={AMB} dir={1} w={8} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 140, top: 620, width: 1640, background: C.card, borderRadius: 28, padding: '22px 50px', borderLeft: `14px solid ${GRN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 50, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, s(1, 0.1)) }}>
        Toward each other: add the speeds.
      </div>
      <SignOff start={s(2, 0.1)} text="Keep pedaling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-space': Sol1Space,
  'sol1-close': Sol1Close,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail: buses driving toward the cyclist. No kilometers between them, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Coming', 'Her', <span key="w" style={{ color: AMB }}>Way</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <rect x={20} y={250} width={640} height={130} fill="#d7dbe6" />
      <line x1={20} y1={315} x2={660} y2={315} stroke="#fff" strokeWidth={5} strokeDasharray="26 22" />
      {[110, 280].map((x) => (
        <BusG key={x} x={x} y={285} s={1.15} />
      ))}
      <CycG x={520} y={365} s={1.35} />
      <Lbl x={340} y={150} text="every 10 min" color={AMB_TXT} size={56} />
      <Lbl x={190} y={450} text="40 km/h" color={VIO} size={56} />
      <Lbl x={520} y={470} text="10 km/h" color={GRN} size={56} />
    </svg>
  </ThumbFrame>
);

