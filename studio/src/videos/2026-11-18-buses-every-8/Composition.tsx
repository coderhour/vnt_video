import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';

export const SLUG = '2026-11-18-buses-every-8';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const VIO = C.violet; // Jo's bus (A -> B)
const ORG = '#f59e0b'; // buses B -> A
const GRN = C.primary; // counted meetings
const OK = C.green; // the answer
const RED = C.red; // traps
const MUTED = C.muted;
const GREY = '#aab1c0'; // town meetings: do not count
const VIO_SOFT = 'rgba(123, 97, 255, 0.18)';
const GREY_SOFT = 'rgba(138, 145, 160, 0.28)';

const cv = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const tw = (t: string, size: number) => t.length * size * 0.56;

// ---------- road geometry ----------
const X = (p: number) => 200 + 1520 * p; // 0 = A, 1 = B
const joX = (s: number, trip = 40) => X(s / trip);
const bX = (s: number, t: number, trip = 40) => X(1 - (s - t) / trip);
const laneO = (y: number, k = 1) => y - 28 * k; // B -> A lane (upper)
const laneV = (y: number, k = 1) => y + 28 * k; // Jo's lane (lower)
const ROAD_Y = 430;
const STRIP_Y = 200;
const STRIP_K = 0.5;

// ---------- SVG helpers ----------
const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ x, y, text, color = C.ink, size = 52, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0.001 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const XS: React.FC<{ x: number; y: number; o?: number; s?: number; color?: string }> = ({ x, y, o = 1, s = 14, color = RED }) =>
  o <= 0.001 ? null : (
    <g opacity={o} stroke={color} strokeWidth={s * 0.38} strokeLinecap="round">
      <line x1={x - s} y1={y - s} x2={x + s} y2={y + s} />
      <line x1={x + s} y1={y - s} x2={x - s} y2={y + s} />
    </g>
  );

const CKm: React.FC<{ x: number; y: number; o?: number; s?: number }> = ({ x, y, o = 1, s = 20 }) =>
  o <= 0.001 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={s} fill={OK} />
      <path d={`M ${x - s * 0.5} ${y + s * 0.05} L ${x - s * 0.1} ${y + s * 0.45} L ${x + s * 0.55} ${y - s * 0.4}`} stroke="#fff" strokeWidth={s * 0.25} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/** Bus facing right (dir 1) or left (dir -1), centred at (x, y). */
const BusG: React.FC<{ x: number; y: number; color: string; dir?: 1 | -1; s?: number; o?: number; outline?: string }> = ({ x, y, color, dir = 1, s = 1, o = 1, outline }) =>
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

const TownG: React.FC<{ x: number; y: number; label: string; k?: number; grey?: number }> = ({ x, y, label, k = 1, grey = 0 }) => (
  <g>
    <rect x={x - 75 * k} y={y - 125 * k} width={150 * k} height={250 * k} rx={22 * k} fill={grey > 0 ? '#e2e4ea' : '#e9ecf5'} stroke={grey > 0 ? GREY : '#cfd5e6'} strokeWidth={4} />
    <Lbl x={x} y={y - 88 * k} text={label} size={Math.max(48, 64 * k)} color={grey > 0 ? MUTED : C.ink} />
  </g>
);

/** The road, A at x = 200, B at x = 1720, with both towns. k = 1 is the full-size road, 0.5 the top strip. */
const RoadG: React.FC<{ y: number; k?: number; greyA?: number; greyB?: number }> = ({ y, k = 1, greyA = 0, greyB = 0 }) => (
  <g>
    <rect x={200} y={y - 55 * k} width={1520} height={110 * k} fill="#d7dbe6" />
    <line x1={200} y1={y} x2={1720} y2={y} stroke="#fff" strokeWidth={4 * k + 1} strokeDasharray={`${26 * k} ${22 * k}`} />
    <TownG x={200} y={y} label="A" k={k} grey={greyA} />
    <TownG x={1720} y={y} label="B" k={k} grey={greyB} />
  </g>
);

/** Rounded chip in SVG, optional leader line down to (lx, ly) and an X / check icon. */
const TagG: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; icon?: 'x' | 'ck'; lead?: number; fill?: string }> = ({ x, y, text, color = ORG, size = 44, o = 1, icon, lead, fill = C.card }) => {
  if (o <= 0.001) return null;
  const pad = 22;
  const iw = icon ? size * 0.9 : 0;
  const w = tw(text, size) + pad * 2 + iw;
  const h = size * 1.45;
  return (
    <g opacity={o}>
      {lead !== undefined && <line x1={x} y1={y + h / 2} x2={x} y2={lead} stroke={color} strokeWidth={4} strokeDasharray="2 10" strokeLinecap="round" />}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={h / 2} fill={fill} stroke={color} strokeWidth={5} />
      {icon === 'x' && <XS x={x - w / 2 + pad + size * 0.35} y={y} s={size * 0.28} color={color === GREY ? MUTED : RED} />}
      {icon === 'ck' && <CKm x={x - w / 2 + pad + size * 0.35} y={y} s={size * 0.36} />}
      <text x={x + iw / 2} y={y} fill={color === GREY ? MUTED : color === ORG ? '#b36f00' : color} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
        {text}
      </text>
    </g>
  );
};

/** Horizontal bracket from x1 to x2 at y, hooks pointing `dir` (1 = down, -1 = up). */
const Brace: React.FC<{ x1: number; x2: number; y: number; color: string; dir?: 1 | -1; o?: number; w?: number }> = ({ x1, x2, y, color, dir = 1, o = 1, w = 8 }) =>
  o <= 0.001 ? null : (
    <path d={`M ${x1} ${y - dir * 20} L ${x1} ${y} L ${x2} ${y} L ${x2} ${y - dir * 20}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
  );

// ---------- HTML helpers ----------
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; cx?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, cx = false, solid = false, children }) => {
  const f = useCurrentFrame();
  const inner = (
    <div style={{ background: solid ? color : bg, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 500, top: y, width: 1000, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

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

const TextRow: React.FC<{ x: number; y: number; start: number; size?: number; color?: string; weight?: number; end?: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode }> = ({ x, y, start, size = 52, color = C.ink, weight = 800, end, w, align = 'left', children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1);
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: p, transform: `translateY(${(1 - ease(f, start, 14)) * 24}px)` }}>
      {children}
    </div>
  );
};

const ClockChip: React.FC<{ minute: number | ((f: number) => number); start: number; end?: number }> = ({ minute, start, end }) => {
  const f = useCurrentFrame();
  const m = typeof minute === 'function' ? minute(f) : minute;
  return (
    <Chip x={1600} y={100} start={start} end={end} color={C.ink} size={54} cx>
      minute {m}
    </Chip>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card + choices ----------
const CHOICES = ['5', '7', '9', '10', '11'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; o?: number }> = ({ x, y, start, pulse, size = 56, o = 1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: o }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * cv((f - pulse(i)) / 26, 0, 1)) : 0;
        const ring = on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)';
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '6px 24px', display: 'flex', alignItems: 'center', boxShadow: ring, transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: MUTED, fontSize: 36, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>
  );
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: [number, number, number, number] }> = ({ x, y, w, size = 46, start = 0, m = [-999, -999, -999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.38, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Buses leave town A and town B <ColMark on={m[0]} bg={C.primarySoft}>every 8 minutes</ColMark> all day, at the same times in both towns. Every bus takes <ColMark on={m[1]} bg={VIO_SOFT}>40 minutes</ColMark> to drive between the towns at a steady speed. Jo rides a bus from A to B. <ColMark on={m[2]} bg={C.primarySoft}>How many buses from B to A</ColMark> does she meet on the way? <ColMark on={m[3]} bg={GREY_SOFT}>Do not count a bus she meets while she or the bus is in a town.</ColMark>
    </div>
  );
};

/** The top strip: road with Jo and a few oncoming buses, used while the question is up. */
const Strip: React.FC<{ greyA?: number; greyB?: number }> = ({ greyA, greyB }) => (
  <Stage>
    <RoadG y={STRIP_Y} k={STRIP_K} greyA={greyA} greyB={greyB} />
    <BusG x={200} y={laneV(STRIP_Y, STRIP_K)} color={VIO} s={STRIP_K} />
    <BusG x={1000} y={laneO(STRIP_Y, STRIP_K)} color={ORG} dir={-1} s={STRIP_K} />
    <BusG x={1400} y={laneO(STRIP_Y, STRIP_K)} color={ORG} dir={-1} s={STRIP_K} />
  </Stage>
);

// ---------- scenes ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const y = ROAD_Y;
  return (
    <Stage>
      <RoadG y={y} />
      <BusG x={200} y={laneV(y)} color={VIO} />
      <Lbl x={200} y={y + 160} text="Jo" color={VIO} size={60} />
      {[0, 1, 2].map((i) => {
        const x = 1800 - ((f * 7 + i * 620) % 1950);
        const o = cv((x - 130) / 80, 0, 1) * cv((1840 - x) / 80, 0, 1);
        return <BusG key={i} x={x} y={laneO(y)} color={ORG} dir={-1} o={o} />;
      })}
    </Stage>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const p = ease(f, 0, 26);
  const y = lerp(ROAD_Y, STRIP_Y, p);
  const k = lerp(1, STRIP_K, p);
  return (
    <>
      <Stage>
        <RoadG y={y} k={k} />
        <BusG x={200} y={laneV(y, k)} color={VIO} s={k} />
        <BusG x={1000} y={laneO(y, k)} color={ORG} dir={-1} s={k} />
        <BusG x={1400} y={laneO(y, k)} color={ORG} dir={-1} s={k} />
        <Lbl x={200} y={y + 160 * k} text="Jo" color={VIO} size={60} o={1 - p} />
      </Stage>
      <QCard x={120} y={290} w={1680} start={4} m={[s(0, 0.5), s(1, 0.5), s(2, 0.45), s(3, 0.05)]} />
      <ChoiceRow x={120} y={700} start={(i) => 10 + i * 3} pulse={(i) => s(4, 0.45 + i * 0.1)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const br = ease(f, s(0, 0.3), 16);
  const tg = ease(f, s(1, 0.15), 10);
  return (
    <>
      <Stage>
        <RoadG y={STRIP_Y} k={STRIP_K} greyA={tg} greyB={tg} />
        <BusG x={200} y={laneV(STRIP_Y, STRIP_K)} color={VIO} s={STRIP_K} />
        <BusG x={1000} y={laneO(STRIP_Y, STRIP_K)} color={ORG} dir={-1} s={STRIP_K} />
        <BusG x={1400} y={laneO(STRIP_Y, STRIP_K)} color={ORG} dir={-1} s={STRIP_K} />
        <Brace x1={400} x2={400 + 1120 * br} y={292} color={GRN} dir={-1} o={br} w={10} />
        <TagG x={200} y={300} text="in town" color={GREY} icon="x" o={tg} />
        <TagG x={1720} y={300} text="in town" color={GREY} icon="x" o={tg} />
      </Stage>
      <div style={{ position: 'absolute', left: 120, top: 380, width: 1680, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: 52, fontWeight: 700, lineHeight: 1.35, border: `6px solid ${GRN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, s(0, 0.05)) }}>
        Count the buses that Jo passes <ColMark on={s(0, 0.5)} bg={C.primarySoft}>on the open road</ColMark>.
      </div>
      <ChoiceRow x={120} y={640} start={() => 0} o={0.9} />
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

// ---- Solution 1: freeze the road ----
const CHIP_Y = 265;
const FIFTH = [1, 2, 3, 4]; // minutes ago = 8 * n; x = X(1 - n/5)

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const y = ROAD_Y;
  const busStart = [s(2, 0.1), s(2, 0.55), s(3, 0.1), s(3, 0.55)];
  const lblStart = [s(1, 0.55), s(2, 0.6), s(3, 0.15), s(3, 0.6)];
  const town = ease(f, s(4, 0.55), 10);
  const bA = ease(f, s(4, 0.2), 10);
  const mins = ['8', '16', '24', '32'];
  return (
    <>
      <Stage>
        <RoadG y={y} greyA={town} />
        {FIFTH.map((n, i) => {
          const x = X(1 - n / 5);
          return (
            <g key={n}>
              <line x1={x} y1={y - 55} x2={x} y2={y + 55} stroke={MUTED} strokeWidth={5} strokeDasharray="10 8" opacity={ease(f, s(1, 0.3), 10)} />
              <Lbl x={x} y={y + 100} text={`${n}/5`} color={MUTED} size={50} o={ease(f, lblStart[i], 10)} />
            </g>
          );
        })}
        <BusG x={200} y={laneV(y)} color={VIO} />
        <Lbl x={200} y={y + 160} text="Jo" color={VIO} size={60} />
        {FIFTH.map((n, i) => {
          const p = ease(f, busStart[i], 12);
          const x = X(1 - n / 5);
          return (
            <g key={n}>
              <BusG x={x + (1 - p) * 120} y={laneO(y)} color={ORG} dir={-1} o={p} />
              <TagG x={x} y={CHIP_Y} text={`${mins[i]} min ago`} color={ORG} lead={laneO(y) - 30} o={p} />
            </g>
          );
        })}
        <BusG x={200} y={laneO(y)} color={lerpColor(ORG, GREY, town)} dir={-1} o={bA} />
        <TagG x={200} y={CHIP_Y} text="40 min ago" color={town > 0.5 ? GREY : ORG} lead={laneO(y) - 30} o={bA} />
        <TagG x={200} y={y + 235} text="in town" color={GREY} icon="x" o={town} />
      </Stage>
      <Chip x={960} y={120} start={s(0, 0.1)} color={VIO} cx>
        freeze the road
      </Chip>
      <ClockChip minute={0} start={s(0, 0.5)} />
      <Parts
        x={420}
        y={610}
        items={[{ start: s(1, 0.1), node: <Tex tex="1/5 \times 40 = 8" size={58} /> }]}
      />
      <TextRow x={420} y={720} start={s(1, 0.55)} size={52} color="#b36f00">8 min = 1/5 of the road</TextRow>
    </>
  );
};

const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
function lerpColor(a: string, b: string, p: number) {
  const A = hex(a);
  const B = hex(b);
  return `rgb(${Math.round(lerp(A[0], B[0], p))},${Math.round(lerp(A[1], B[1], p))},${Math.round(lerp(A[2], B[2], p))})`;
}

const Tally: React.FC<{ rows: { label: string; value: string; start: number; color?: string; sub?: { text: string; start: number } }[]; end?: number }> = ({ rows, end }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 140, top: 630, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {rows.map((r, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', height: 72, fontSize: 46, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, r.start, 12), transform: `translateY(${(1 - ease(f, r.start, 12)) * 16}px)` }}>
          <span style={{ width: 480, color: r.color ?? C.ink }}>{r.label}</span>
          <span style={{ width: 70, fontSize: 60, color: r.color ?? C.ink }}>{r.value}</span>
          {r.sub && <span style={{ fontSize: 60, color: GRN, opacity: ease(f, r.sub.start, 12) }}>{r.sub.text}</span>}
        </div>
      ))}
    </div>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const y = ROAD_Y;
  const minutes = ['8', '16', '24', '32'];
  const mins = ['8', '16', '24', '32'];
  // L4/L5: Jo and the minute-32 bus on true positions
  const l4 = s(3, 0.02);
  const mv = ease(f, s(3, 0.5), 40);
  const sa = lerp(32, 40, mv);
  const phaseOld = 1 - ease(f, l4, 8); // minute-0 picture
  const l5 = f >= s(4, 0);
  const pulse = Math.sin(Math.PI * cv((f - s(0, 0.2)) / 30, 0, 1));
  const cross = ease(f, s(3, 0.82), 10);
  const ghost = ease(f, s(4, 0.15), 10);
  const clockMin = (ff: number) => (ff >= s(4, 0) ? 40 : ff >= s(3, 0.5) ? 40 : ff >= l4 ? 32 : 0);
  return (
    <>
      <Confetti x={1100} y={725} start={s(5, 0.92)} seed={18} />
      <Stage>
        <RoadG y={y} greyA={phaseOld} />
        {/* minute-0 picture: Jo at A, the four buses on the road, the 40-min bus in town, the one leaving now */}
        <BusG x={200} y={laneV(y)} color={VIO} o={phaseOld} />
        {FIFTH.map((n, i) => {
          const x = X(1 - n / 5);
          return (
            <g key={n} opacity={phaseOld}>
              <BusG x={x} y={laneO(y)} color={ORG} dir={-1} s={1 + 0.14 * pulse} />
              <TagG x={x} y={CHIP_Y} text={`${mins[i]} min ago`} color={ORG} lead={laneO(y) - 30} o={0.5} />
            </g>
          );
        })}
        <BusG x={200} y={laneO(y)} color={GREY} dir={-1} o={phaseOld} />
        <BusG x={1720} y={laneO(y)} color={ORG} dir={-1} o={ease(f, s(1, 0.1), 10) * phaseOld} />
        <TagG x={1720} y={CHIP_Y} text="leaves now" color={ORG} lead={laneO(y) - 30} o={ease(f, s(1, 0.1), 10) * phaseOld} />
        {/* queue of later buses */}
        {minutes.map((m, i) => {
          const st = s(2, 0.3 + i * 0.15);
          const p = ease(f, st, 12);
          const x = 910 + i * 280;
          return (
            <g key={m} opacity={fadeTo(f, l4, 0, 8)}>
              <BusG x={x} y={690 - (1 - p) * 60} color={ORG} dir={-1} o={p * 0.65} />
              <TagG x={x} y={615 - (1 - p) * 60} text={`minute ${m}`} color={ORG} size={42} o={p} />
            </g>
          );
        })}
        {/* minute 32 -> 40: true positions */}
        <g opacity={1 - phaseOld}>
          <BusG x={joX(sa)} y={laneV(y)} color={VIO} />
          <BusG x={bX(sa, 32)} y={laneO(y)} color={ORG} dir={-1} />
          <TagG x={bX(sa, 32)} y={CHIP_Y} text="minute 32" color={ORG} lead={laneO(y) - 30} />
          <circle cx={1568} cy={y} r={30} fill="none" stroke={GRN} strokeWidth={9} opacity={cross} />
        </g>
        <BusG x={1720} y={laneO(y)} color={GREY} dir={-1} o={ghost} />
        <TagG x={1720} y={CHIP_Y} text="minute 40" color={GREY} lead={laneO(y) - 30} o={ghost} />
        <TagG x={1720} y={y + 215} text="in town" color={GREY} icon="x" o={ghost} />
        <TagG x={1290} y={y + 215} text="crossed on the road" color={GRN} icon="ck" size={42} o={cross * (1 - ease(f, s(5, 0), 8))} />
      </Stage>
      <ClockChip minute={clockMin} start={0} />
      <Tally
        end={s(5, 0.0)}
        rows={[
          { label: 'already on the road', value: '4', start: s(0, 0.3) },
          { label: '+ leaving now', value: '1', start: s(1, 0.3), sub: { text: '= 5', start: s(1, 0.75) } },
          { label: '+ later', value: '4', start: s(2, 0.85) },
        ]}
      />
      <Parts
        x={260}
        y={640}
        items={[
          { start: s(5, 0.05), node: <Tex tex="4" size={84} /> },
          { start: s(5, 0.28), node: <Tex tex="+ \; 1" size={84} /> },
          { start: s(5, 0.5), node: <Tex tex="+ \; 4" size={84} /> },
          { start: s(5, 0.76), node: <Tex tex="= \; 9" size={84} color={OK} /> },
        ]}
      />
      <Chip x={1290} y={690} start={s(5, 0.92)} color={OK} solid size={56}>
        Choice C
      </Chip>
      <Answer x={1100} y={725} value="9" start={s(5, 0.92)} chime={CHIME} />
    </>
  );
};

// ---- Solution 2: a meeting every four minutes ----
const AXY = 680;
const tx4 = (m: number) => 200 + 38 * m; // minute -> x on the 0..40 axis

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const y = 360;
  const mv = ease(f, s(2, 0.15), 40); // 0 -> 4 minutes
  const sa = 4 * mv;
  const road = 1 - ease(f, s(4, 0.0), 10); // road buses fade at the axis
  const b1 = bX(sa, -32);
  const b2 = bX(4, -24);
  const tickCount = (f - s(4, 0.3)) / ((at(scene, 4, 0.95) - s(4, 0.3)) / 11);
  const grey = ease(f, s(5, 0.2), 10);
  const cnt = (f - s(6, 0.15)) / ((at(scene, 6, 0.6) - s(6, 0.15)) / 9);
  const clock = f >= s(2, 0.15) + 40 ? 4 : 0;
  const ticks = Array.from({ length: 11 }, (_, i) => i);
  return (
    <>
      <Stage>
        <RoadG y={y} greyA={grey} greyB={grey} />
        <BusG x={joX(sa)} y={laneV(y)} color={VIO} o={road} />
        <BusG x={b1} y={laneO(y)} color={ORG} dir={-1} o={ease(f, s(1, 0.1), 10) * road} />
        <TagG x={504} y={y - 165} text="32 min ago" color={ORG} lead={laneO(y) - 30} o={ease(f, s(1, 0.1), 10) * (1 - ease(f, s(2, 0.1), 8))} />
        {/* L2: 8 minutes of driving left */}
        <Brace x1={200} x2={504} y={500} color={ORG} dir={-1} o={ease(f, s(1, 0.45), 10) * (1 - ease(f, s(2, 0.1), 8))} />
        <Lbl x={352} y={548} text="8 min of driving" color={ORG} size={48} o={ease(f, s(1, 0.5), 10) * (1 - ease(f, s(2, 0.1), 8))} />
        {/* L3: 4 + 4 */}
        <Brace x1={200} x2={joX(sa)} y={500} color={VIO} dir={-1} o={ease(f, s(2, 0.45), 10) * (1 - ease(f, s(4, 0), 8))} />
        <Brace x1={bX(sa, -32)} x2={504} y={500} color={ORG} dir={-1} o={ease(f, s(2, 0.45), 10) * (1 - ease(f, s(4, 0), 8))} />
        <Lbl x={276} y={548} text="4 min" color={VIO} size={48} o={ease(f, s(2, 0.5), 10) * (1 - ease(f, s(4, 0), 8))} />
        <Lbl x={428} y={548} text="4 min" color={ORG} size={48} o={ease(f, s(2, 0.55), 10) * (1 - ease(f, s(4, 0), 8))} />
        {/* L4: meeting dot and the next bus */}
        <circle cx={352} cy={y} r={30} fill="none" stroke={GRN} strokeWidth={9} opacity={ease(f, s(3, 0.1), 10) * road} />
        <BusG x={b2} y={laneO(y)} color={ORG} dir={-1} o={ease(f, s(3, 0.3), 10) * road} />
        <Brace x1={352} x2={b2} y={290} color={ORG} dir={1} o={ease(f, s(3, 0.5), 10) * road} />
        <Lbl x={504} y={245} text="8 min behind" color={ORG} size={48} o={ease(f, s(3, 0.55), 10) * road} />
        {/* axis */}
        <g opacity={ease(f, s(4, 0.2), 10) * (1 - ease(f, s(7, 0), 10))}>
          <line x1={200} y1={AXY} x2={1720} y2={AXY} stroke={MUTED} strokeWidth={6} strokeLinecap="round" />
          {ticks.map((i) => {
            const m = i * 4;
            const lit = cv(tickCount - i, 0, 1);
            const end = i === 0 || i === 10;
            const col = end && grey > 0.5 ? GREY : GRN;
            const x = tx4(m);
            const isCount = !end && i <= 9;
            const n = cv(Math.floor(cnt), 0, 9);
            return (
              <g key={i}>
                <circle cx={x} cy={AXY} r={16 + 4 * lit} fill={lit > 0.3 ? col : C.card} stroke={lit > 0.3 ? col : MUTED} strokeWidth={5} opacity={0.35 + 0.65 * lit} />
                <Lbl x={x} y={AXY - 48} text={String(m)} size={46} color={lit > 0.3 ? (end && grey > 0.5 ? MUTED : C.ink) : MUTED} o={lit > 0 ? 1 : 0} />
                {isCount && i <= n && cnt > 0 && <Lbl x={x} y={AXY + 56} text={String(i)} size={46} color={GRN} />}
              </g>
            );
          })}
          <TagG x={200} y={AXY + 70} text="in town" color={GREY} icon="x" o={grey} />
          <TagG x={1720} y={AXY + 70} text="in town" color={GREY} icon="x" o={grey} />
        </g>
      </Stage>
      <Chip x={960} y={120} start={s(0, 0.2)} color={VIO} cx end={s(1, 0)}>
        how often?
      </Chip>
      <ClockChip minute={clock} start={s(0, 0.5)} end={s(4, 0)} />
      <Parts x={720} y={450} end={s(2, 0.05)} items={[{ start: s(1, 0.5), node: <Tex tex="40 - 32 = 8" size={60} /> }]} />
      <Parts
        x={720}
        y={450}
        end={s(4, 0)}
        items={[
          { start: s(2, 0.6), node: <Tex tex="4" size={60} color={VIO} /> },
          { start: s(2, 0.72), node: <Tex tex="+ \; 4" size={60} color={ORG} /> },
          { start: s(2, 0.86), node: <Tex tex="= \; 8" size={60} /> },
        ]}
      />
      <Parts x={720} y={500} items={[{ start: s(6, 0.55), node: <Tex tex="36 \div 4 = 9" size={60} color={OK} /> }]} end={s(7, 0)} />
      <Chip x={1450} y={512} start={s(6, 0.8)} color={OK} size={50} end={s(7, 0)}>
        <svg width={40} height={40} viewBox="0 0 40 40">
          <circle cx={20} cy={20} r={20} fill={OK} />
          <path d="M10 21 L17 28 L30 13" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        9 again
      </Chip>
      <Chime at={s(6, 0.9)} />
      <div
        style={{
          position: 'absolute',
          left: 260,
          top: 520,
          width: 1400,
          background: C.card,
          borderRadius: 30,
          padding: '26px 44px',
          borderLeft: `14px solid ${GRN}`,
          boxShadow: '0 8px 30px rgba(30,40,80,0.07)',
          fontSize: 54,
          fontWeight: 800,
          lineHeight: 1.3,
          ...fadeUp(f, s(7, 0.1)),
        }}
      >
        <div style={{ color: GRN }}>Both buses go the same speed.</div>
        <div>An 8-minute gap closes in 4 minutes.</div>
      </div>
    </>
  );
};

// ---- Common traps ----
const NLY = 500; // number line y
const nx = (k: number) => 200 + 152 * k; // k = 0..10 -> -40..+40

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const aVis = ease(f, 0, 10) * (1 - ease(f, s(2, 0), 10));
  const nlVis = ease(f, s(2, 0.05), 12);
  const border = lerpColor(RED, GRN, ease(f, s(8, 0), 12));
  const heads: { start: number; end?: number; label: string; sub?: string; color: string }[] = [
    { start: 0, end: s(2, 0), label: 'Choice A · 5', color: RED },
    { start: s(2, 0), end: s(4, 0), label: 'Choice D · 10', sub: 'when each bus leaves B', color: RED },
    { start: s(4, 0), end: s(6, 0), label: 'Choice E · 11', sub: 'when each bus leaves B', color: RED },
    { start: s(6, 0), end: s(8, 0), label: 'Choice B · 7', sub: 'when each bus leaves B', color: RED },
    { start: s(8, 0), label: 'Habit', color: GRN },
  ];
  // number line states
  const lightStart = s(4, 0.2);
  const lightEnd = s(4, 0.8);
  const lit = (k: number) => ease(f, lightStart + ((lightEnd - lightStart) * k) / 11, 6);
  const ends = ease(f, s(5, 0.1), 10); // end ticks grey
  const out32 = ease(f, s(6, 0.35), 8) * (1 - ease(f, s(7, 0.05), 8)); // red X on +-32
  const keep32 = ease(f, s(7, 0.1), 10);
  const gapT0 = s(3, 0.45);
  const gapD = (s(3, 0.95) - gapT0) / 10;
  const ring = ease(f, s(8, 0.3), 12);
  const missed = [640, 880, 1120, 1360];
  return (
    <>
      <div style={{ position: 'absolute', left: 90, top: 150, width: 1740, height: 612, borderRadius: 36, background: C.card, border: `7px solid ${border}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, 0, 10) }} />
      {heads.map((h, i) => (
        <Chip key={i} x={140} y={170} start={h.start} end={h.end} color={h.color} solid size={52}>
          {h.label}
        </Chip>
      ))}
      {heads.map((h, i) =>
        h.sub ? (
          <TextRow key={i} x={640} y={178} start={h.start + 4} end={h.end} size={46} color={MUTED} weight={700}>
            ({h.sub})
          </TextRow>
        ) : null,
      )}
      {/* card A: forty over eight */}
      <Parts
        x={700}
        y={170}
        end={s(2, 0)}
        items={[
          { start: s(0, 0.1), node: <Tex tex="40 \div 8" size={60} /> },
          { start: s(0, 0.4), node: <Tex tex="= \; 5" size={60} color={RED} /> },
        ]}
      />
      <Stage>
        <g opacity={aVis}>
          {[0, 1, 2, 3, 4].map((i) => {
            const p = ease(f, s(0, 0.5 + i * 0.07), 10);
            return <BusG key={i} x={520 + i * 240} y={440} color={ORG} dir={-1} o={p} />;
          })}
          <Lbl x={1000} y={360} text="leave B while she rides" color={ORG} size={50} o={ease(f, s(0, 0.5), 10)} />
          {missed.map((x, i) => {
            const p = ease(f, s(1, 0.2 + i * 0.1), 10);
            return (
              <g key={i}>
                <BusG x={x} y={640} color="#fff" outline={RED} dir={-1} o={p} />
                <TagG x={x} y={565} text="missed!" color={RED} size={42} o={p} />
              </g>
            );
          })}
          <Lbl x={230} y={640} text="missed 4" color={RED} size={60} anchor="start" o={ease(f, s(1, 0.2), 10)} />
        </g>
        {/* number line for D, E, B and the habit */}
        <g opacity={nlVis}>
          <line x1={200} y1={NLY} x2={1720} y2={NLY} stroke={MUTED} strokeWidth={6} strokeLinecap="round" />
          {/* 80 min bracket and flashing gaps */}
          <g opacity={ease(f, s(3, 0.1), 10) * (1 - ease(f, s(4, 0), 8))}>
            <Brace x1={200} x2={1720} y={385} color={VIO} dir={-1} />
            <Lbl x={960} y={340} text="80 min" color={VIO} size={56} />
          </g>
          {Array.from({ length: 10 }, (_, k) => {
            const fl = cv(1 - Math.abs(f - (gapT0 + k * gapD)) / (gapD * 1.3), 0, 1);
            const o = f > gapT0 + 11 * gapD ? 0 : Math.max(fl, f > gapT0 + k * gapD ? 0.25 : 0) * (1 - ease(f, s(4, 0), 8));
            return <line key={k} x1={nx(k) + 22} y1={NLY} x2={nx(k + 1) - 22} y2={NLY} stroke={GRN} strokeWidth={18} strokeLinecap="round" opacity={o} />;
          })}
          {Array.from({ length: 11 }, (_, k) => {
            const l = lit(k);
            const end = k === 0 || k === 10;
            const near = k === 1 || k === 9;
            const filled = l > 0.4;
            const col = end && ends > 0.5 ? GREY : near && keep32 > 0.5 ? GRN : ORG;
            return (
              <g key={k}>
                <circle cx={nx(k)} cy={NLY} r={22 + 4 * Math.sin(Math.PI * cv((f - lightStart - ((lightEnd - lightStart) * k) / 11) / 14, 0, 1))} fill={filled ? col : C.card} stroke={col} strokeWidth={6} opacity={ease(f, s(2, 0.3 + k * 0.03), 8)} />
                {near && out32 > 0 && <XS x={nx(k)} y={NLY} s={20} o={out32} />}
                {near && keep32 > 0 && <CKm x={nx(k)} y={NLY - 62 + 62} s={0} o={0} />}
              </g>
            );
          })}
          {/* ends: -40 and +40 */}
          <Lbl x={nx(0)} y={NLY - 72} text="−40" size={50} o={ease(f, s(2, 0.45), 10)} />
          <Lbl x={nx(10)} y={NLY - 72} text="+40" size={50} o={ease(f, s(2, 0.55), 10)} />
          <TagG x={nx(0) + 120} y={NLY + 90} text="40 min before" color={VIO} size={42} o={ease(f, s(2, 0.5), 10) * (1 - ease(f, s(3, 0), 10))} />
          <TagG x={nx(10) - 120} y={NLY + 90} text="40 min after" color={VIO} size={42} o={ease(f, s(2, 0.6), 10) * (1 - ease(f, s(3, 0), 10))} />
          <Lbl x={nx(5)} y={NLY + 62} text="Jo's start" color={VIO} size={44} o={ease(f, s(2, 0.65), 10)} />
          {/* in-town tags (E) */}
          <TagG x={nx(0) + 20} y={NLY + 130} text="in town" color={GREY} icon="x" size={42} o={ends} />
          <TagG x={nx(10) - 20} y={NLY + 130} text="in town" color={GREY} icon="x" size={42} o={ends} />
          {/* B: the +-32 labels and the meeting minutes */}
          <Lbl x={nx(1)} y={NLY - 72} text="−32" size={50} o={ease(f, s(6, 0.3), 10)} />
          <Lbl x={nx(9)} y={NLY - 72} text="+32" size={50} o={ease(f, s(6, 0.3), 10)} />
          <TagG x={nx(1) + 100} y={NLY - 150} text="meets at minute 4" color={GRN} icon="ck" size={42} o={ease(f, s(7, 0.35), 10) * (1 - ease(f, s(8, 0), 10))} />
          <TagG x={nx(9) - 100} y={NLY - 150} text="meets at minute 36" color={GRN} icon="ck" size={42} o={ease(f, s(7, 0.6), 10) * (1 - ease(f, s(8, 0), 10))} />
          {/* habit: circle both ends */}
          <circle cx={nx(0)} cy={NLY} r={38} fill="none" stroke={GRN} strokeWidth={9} opacity={ring} />
          <circle cx={nx(10)} cy={NLY} r={38} fill="none" stroke={GRN} strokeWidth={9} opacity={ring} />
        </g>
      </Stage>
      {/* rows under the number line */}
      <Parts
        x={520}
        y={640}
        end={s(4, 0)}
        items={[
          { start: s(3, 0.15), node: <Tex tex="80 \div 8 = 10" size={64} /> },
          { start: s(3, 0.6), node: <span style={{ fontSize: 48, fontWeight: 800, color: GRN }}>gaps, not buses</span> },
        ]}
      />
      <TextRow x={520} y={640} start={s(4, 0.5)} end={s(5, 0)} size={56} color={ORG}>
        10 gaps → 11 buses
      </TextRow>
      <Parts
        x={520}
        y={640}
        end={s(6, 0)}
        items={[
          { start: s(5, 0.1), node: <Tex tex="11" size={64} /> },
          { start: s(5, 0.4), node: <Tex tex="- \; 2" size={64} /> },
          { start: s(5, 0.75), node: <Tex tex="= \; 9" size={64} color={OK} /> },
        ]}
      />
      <TextRow x={520} y={640} start={s(6, 0.5)} end={s(7, 0)} size={56} color={RED}>
        7 left
      </TextRow>
      <TextRow x={520} y={680} start={s(8, 0.4)} size={60} color={GRN}>
        Counting in a row? Check both ends.
      </TextRow>
    </>
  );
};

// ---- Variant ----
const VCard: React.FC<{ start: number; s2: number; m: [number, number]; size?: number; x?: number; y?: number; w?: number }> = ({ start, s2, m, size = 54, x = 120, y = 300, w = 1680 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '26px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.4, borderLeft: `14px solid ${VIO}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      <div>
        Same setup, but buses leave <ColMark on={m[0]} bg={C.primarySoft}>every 6 minutes</ColMark>, and each trip takes <ColMark on={m[1]} bg={VIO_SOFT}>36 minutes</ColMark>.
      </div>
      <div style={{ marginTop: 16, ...fadeUp(f, s2) }}>Jo rides from A to B. How many buses from B to A does she meet on the road?</div>
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const s = (i: number, t: number) => at(scene, i, t);
  return (
    <>
      <Strip />
      <VCard start={4} s2={s(1, 0.05)} m={[s(0, 0.5), s(0, 0.8)]} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard start={-30} s2={-30} m={[-999, -999]} size={44} x={100} y={200} w={1160} />
    <Countdown scene={scene} seconds={5} x={1580} y={480} tick={TICK} />
  </>
);

const SIXTH_MIN = ['6', '12', '18', '24', '30'];
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const y = ROAD_Y;
  const town = ease(f, s(1, 0.2), 10);
  const now = ease(f, s(2, 0.1), 10);
  const g36 = ease(f, s(3, 0.3), 10);
  const l6 = ease(f, s(5, 0.0), 10);
  const road = 1 - l6;
  const tickCount = (f - s(5, 0.25)) / ((at(scene, 5, 0.7) - s(5, 0.25)) / 13);
  const grey = ease(f, s(5, 0.65), 10);
  const AX = 690;
  const tx = (m: number) => 200 + (1520 * m) / 36;
  return (
    <>
      <Confetti x={1250} y={720} start={s(4, 0.92)} seed={11} />
      <Stage>
        <RoadG y={y} greyA={town} greyB={g36} />
        <BusG x={200} y={laneV(y)} color={VIO} />
        {SIXTH_MIN.map((m, i) => {
          const p = ease(f, s(0, 0.3 + i * 0.1), 12);
          const x = bX(0, -Number(m), 36);
          return (
            <g key={m} opacity={road}>
              <BusG x={x + (1 - p) * 100} y={laneO(y)} color={ORG} dir={-1} o={p} />
              <TagG x={x} y={(Number(m) / 6) % 2 === 0 ? 215 : 285} text={`${m} min ago`} color={ORG} lead={laneO(y) - 30} o={p} />
            </g>
          );
        })}
        <g opacity={road}>
          <BusG x={200} y={laneO(y)} color={lerpColor(ORG, GREY, town)} dir={-1} o={ease(f, s(1, 0.1), 10)} />
          <TagG x={200} y={215} text="36 min ago" color={town > 0.5 ? GREY : ORG} lead={laneO(y) - 30} o={ease(f, s(1, 0.1), 10)} />
          <TagG x={200} y={y + 160} text="in town" color={GREY} icon="x" o={town} />
          <BusG x={1720} y={laneO(y)} color={ORG} dir={-1} o={now} />
          <TagG x={1720} y={215} text="leaves now" color={ORG} lead={laneO(y) - 30} o={now} />
          {SIXTH_MIN.map((m, i) => {
            const p = ease(f, s(2, 0.35 + i * 0.1), 12);
            const x = 780 + i * 200;
            return (
              <g key={m} opacity={fadeTo(f, s(4, 0), 0, 8)}>
                <BusG x={x} y={690 - (1 - p) * 60} color={ORG} dir={-1} o={p * 0.65} />
                <TagG x={x} y={625 - (1 - p) * 60} text={`min ${m}`} color={ORG} size={40} o={p} />
              </g>
            );
          })}
          <g opacity={fadeTo(f, s(4, 0), 0, 8)}>
            <BusG x={1780} y={690} color={GREY} dir={-1} o={g36 * 0.8} />
            <TagG x={1780} y={625} text="min 36" color={GREY} size={40} o={g36} />
            <TagG x={1780} y={775} text="in town" color={GREY} icon="x" size={40} o={g36} />
          </g>
        </g>
        {/* L6: sixth-of-the-trip check on an axis */}
        <g opacity={ease(f, s(5, 0.1), 10)}>
          <line x1={200} y1={AX} x2={1720} y2={AX} stroke={MUTED} strokeWidth={6} strokeLinecap="round" />
          {Array.from({ length: 13 }, (_, i) => {
            const m = i * 3;
            const lit = cv(tickCount - i, 0, 1);
            const end = i === 0 || i === 12;
            const col = end && grey > 0.5 ? GREY : GRN;
            return (
              <g key={i}>
                <circle cx={tx(m)} cy={AX} r={14 + 4 * lit} fill={lit > 0.3 ? col : C.card} stroke={lit > 0.3 ? col : MUTED} strokeWidth={5} opacity={0.35 + 0.65 * lit} />
                <Lbl x={tx(m)} y={AX - 46} text={String(m)} size={46} color={end && grey > 0.5 ? MUTED : C.ink} o={lit > 0 ? 1 : 0} />
              </g>
            );
          })}
          <TagG x={200} y={AX + 66} text="in town" color={GREY} icon="x" size={40} o={grey} />
          <TagG x={1720} y={AX + 66} text="in town" color={GREY} icon="x" size={40} o={grey} />
        </g>
      </Stage>
      <ClockChip minute={0} start={s(0, 0.05)} end={s(5, 0)} />
      <Tally
        end={s(4, 0.0)}
        rows={[
          { label: 'on the road', value: '5', start: s(0, 0.85) },
          { label: '+ leaving now', value: '1', start: s(2, 0.15) },
          { label: '+ later', value: '5', start: s(2, 0.8) },
        ]}
      />
      <Parts
        x={260}
        y={640}
        end={s(5, 0.0)}
        items={[
          { start: s(4, 0.05), node: <Tex tex="5" size={84} /> },
          { start: s(4, 0.22), node: <Tex tex="+ \; 1" size={84} /> },
          { start: s(4, 0.4), node: <Tex tex="+ \; 5" size={84} /> },
          { start: s(4, 0.7), node: <Tex tex="= \; 11" size={84} color={OK} /> },
        ]}
      />
      <div style={{ opacity: fadeTo(f, s(5, 0), 0, 8) }}>
        <Answer x={1250} y={720} value="11" start={s(4, 0.92)} chime={CHIME} />
      </div>
      <TextRow x={330} y={520} start={s(5, 0.1)} size={50} color="#b36f00">
        a 6-minute gap closes in 3 minutes
      </TextRow>
      <Parts x={640} y={735} items={[{ start: s(5, 0.8), node: <Tex tex="33 \div 3 = 11" size={64} color={OK} /> }]} />
    </>
  );
};

// ---- Recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 480;
  const tg = ease(f, at(scene, 1, 0.3), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 160, width: 1640, background: C.card, borderRadius: 28, padding: '24px 50px', borderLeft: `14px solid ${GRN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 52, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, at(scene, 0, 0.15)) }}>
        Count the buses already on the road coming at you, plus the ones that start while you ride.
      </div>
      <Stage>
        <g opacity={ease(f, at(scene, 0, 0.5), 12)}>
          <RoadG y={y} k={STRIP_K} greyA={tg} greyB={tg} />
          <BusG x={200} y={laneV(y, STRIP_K)} color={VIO} s={STRIP_K} />
          {[560, 900, 1240, 1720].map((x) => (
            <BusG key={x} x={x} y={laneO(y, STRIP_K)} color={ORG} dir={-1} s={STRIP_K} />
          ))}
        </g>
        <TagG x={200} y={y + 105} text="in town" color={GREY} icon="x" o={tg} />
        <TagG x={1720} y={y + 105} text="in town" color={GREY} icon="x" o={tg} />
      </Stage>
      <div style={{ position: 'absolute', left: 140, top: 640, width: 1640, background: C.card, borderRadius: 28, padding: '22px 50px', borderLeft: `14px solid ${GREY}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 50, fontWeight: 800, lineHeight: 1.3, ...fadeUp(f, at(scene, 1, 0.1)) }}>
        Check both ends: here, a bus you meet in a town doesn't count.
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Safe travels!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the road, Jo leaving A, oncoming buses. No count, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How many', <span key="b" style={{ color: ORG }}>buses?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <g transform="translate(0 0)">
        <rect x={90} y={250} width={500} height={110} fill="#d7dbe6" />
        <line x1={90} y1={305} x2={590} y2={305} stroke="#fff" strokeWidth={5} strokeDasharray="26 22" />
        <rect x={20} y={180} width={140} height={250} rx={22} fill="#e9ecf5" stroke="#cfd5e6" strokeWidth={5} />
        <rect x={520} y={180} width={140} height={250} rx={22} fill="#e9ecf5" stroke="#cfd5e6" strokeWidth={5} />
        <Lbl x={90} y={215} text="A" size={64} />
        <Lbl x={590} y={215} text="B" size={64} />
        <BusG x={130} y={333} color={VIO} s={1.05} />
        {[250, 370, 490].map((x) => (
          <BusG key={x} x={x} y={277} color={ORG} dir={-1} s={1.05} />
        ))}
        <Lbl x={340} y={120} text="every 8 min" color={ORG} size={56} />
        <Lbl x={340} y={500} text="40 min trip" color={VIO} size={56} />
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void pop;
