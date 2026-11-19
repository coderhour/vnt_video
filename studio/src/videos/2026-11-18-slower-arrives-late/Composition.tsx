import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Choices, Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-18-slower-arrives-late';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const USUAL = C.primary; // usual-speed road
const SLOW = C.amber; // slowed (3/4) road
const LATE = C.violet; // lateness / extra time
const GREY = '#8a91a0';
const INF = 1e9;

// Road geometry: one "usual hour" = U px, the bar starts at X0.
const U = 300;
const X0 = 220;
const X = (h: number) => X0 + U * h;
const BAR = 44;
// Before the pause the road is drawn OFF scale (pieces never match the answer): plan 1 slows at XO1, plan 2 at XO2.
const XO1 = X0 + 240;
const XO2 = X0 + 624;

const rc = (s: string) => `\\textcolor{${C.red}}{${s}}`;
const lc = (s: string) => `\\textcolor{${LATE}}{${s}}`;
const sc = (s: string) => `\\textcolor{${SLOW}}{${s}}`;
const uc = (s: string) => `\\textcolor{${USUAL}}{${s}}`;

// ---------- layout helpers ----------
const Win: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b = INF, children }) => {
  const f = useCurrentFrame();
  if (f < a || f >= b) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, a, 10) * (1 - ease(f, b - 7, 7)), transform: `translateY(${(1 - ease(f, a, 12)) * 14}px)` }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; weight?: number; strike?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 46, color = C.ink, center = true, weight = 800, strike, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sp = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      {children}
      {sp > 0 && <div style={{ position: 'absolute', left: -6, top: '52%', height: 7, width: `calc(${sp * 100}% + 12px)`, background: C.red, borderRadius: 4, transform: 'rotate(-4deg)' }} />}
    </div>
  );
};

/** Bordered chip. (x, y) is its left/top; with `center` (x, y) is the middle of it. */
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; center?: boolean; fill?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, color = C.ink, size = 48, center = false, fill = C.card, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translate(-50%, -50%)' : undefined }}>
      <div style={{ background: fill, border: `4px solid ${color}`, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 900, color, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${0.92 + 0.08 * p})` }}>
        {children}
      </div>
    </div>
  );
};

/** Lateness chip beside the city icon at the end of a bar at height y. */
const LateChip: React.FC<{ y: number; start: number; end?: number; children: React.ReactNode }> = ({ y, start, end, children }) => (
  <Chip x={1540} y={y} center={false} start={start} end={end} color={LATE} size={44} fill="#fff">
    {children}
  </Chip>
);

/** Answer badge: a green pill with the chime at its start (place the start at the END of the line). */
const Badge: React.FC<{ x: number; y: number; start: number; text: string; size?: number }> = ({ x, y, start, text, size = 84 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, background: C.green, color: '#fff', borderRadius: 999, padding: '12px 48px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {text}
        </div>
      )}
    </>
  );
};

const CheckMark: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={32} fill={C.green} />
      <path d="M-15 1 L-5 12 L16 -12" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// ---------- icons ----------
const House: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-34 -4 L0 -36 L34 -4 Z" fill={C.ink} />
    <rect x={-24} y={-6} width={48} height={36} rx={4} fill={C.ink} />
    <rect x={-7} y={8} width={14} height={22} rx={2} fill="#fff" />
  </g>
);
const City: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} fill={C.ink}>
    <rect x={-34} y={-6} width={26} height={36} rx={3} />
    <rect x={-10} y={-34} width={30} height={64} rx={3} />
    <rect x={22} y={-16} width={22} height={46} rx={3} />
    {[-22, -4].map((yy) => (
      <rect key={yy} x={-1} y={yy} width={8} height={8} rx={2} fill="#fff" />
    ))}
  </g>
);
const Car: React.FC<{ x: number; y: number; color?: string }> = ({ x, y, color = C.blue }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-34} y={-30} width={68} height={22} rx={9} fill={color} />
    <rect x={-48} y={-14} width={96} height={24} rx={10} fill={color} />
    <circle cx={-26} cy={12} r={9} fill={C.ink} />
    <circle cx={26} cy={12} r={9} fill={C.ink} />
  </g>
);
const Turtle: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={38} ry={24} fill={SLOW} />
    <circle cx={44} cy={-4} r={13} fill="#7a8a3a" />
    <rect x={-26} y={16} width={14} height={14} rx={5} fill="#7a8a3a" />
    <rect x={14} y={16} width={14} height={14} rx={5} fill="#7a8a3a" />
    <circle cx={48} cy={-8} r={3} fill="#fff" />
  </g>
);

/** A road bar with a house at the start and a city at the end. `split` = usual hours driven at the usual speed,
 * `total` = usual hours in all (the bar is drawn U px per usual hour). `draw` 0..1 draws it left to right. */
const Road: React.FC<{ y: number; split: number; total?: number; draw?: number; o?: number; id: string; dim?: boolean; hideCity?: boolean; px?: number }> = ({ y, split, total = 4, draw = 1, o = 1, id, dim = false, hideCity = false, px }) => {
  const SX = px === undefined ? X(split) : X0 + px; // px = off-scale split (before the pause the road is NOT to scale)
  const W = total * U;
  const dw = Math.max(1, W * draw);
  return (
    <g opacity={o * (dim ? 0.45 : 1)}>
      <clipPath id={`road-${id}`}>
        <rect x={X0} y={y - BAR / 2} width={dw} height={BAR} rx={BAR / 2} />
      </clipPath>
      <rect x={X0} y={y - BAR / 2 - 6} width={W} height={BAR + 12} rx={BAR / 2 + 6} fill="#e7e9f1" opacity={draw < 1 ? 0.6 : 0} />
      <g clipPath={`url(#road-${id})`}>
        <rect x={X0} y={y - BAR / 2} width={SX - X0} height={BAR} fill={USUAL} />
        <rect x={SX} y={y - BAR / 2} width={W - (SX - X0)} height={BAR} fill={SLOW} />
      </g>
      <House x={X0 - 60} y={y - 6} />
      {!hideCity && <City x={X(total) + 60} y={y - 6} />}
    </g>
  );
};

/** Bracket spanning x1..x2 at height y with end ticks, drawn out over a few frames. */
const Brace: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string }> = ({ x1, x2, y, start, end = INF, color = C.ink }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14) * (1 - ease(f, end - 7, 7));
  if (p <= 0.01) return null;
  const xe = x1 + (x2 - x1) * ease(f, start, 14);
  return (
    <g opacity={Math.min(1, p * 2)} stroke={color} strokeWidth={7} strokeLinecap="round" fill="none">
      <path d={`M ${x1} ${y - 16} V ${y + 16} M ${x1} ${y} H ${xe}`} />
      {ease(f, start, 14) > 0.95 && <path d={`M ${x2} ${y - 16} V ${y + 16}`} />}
    </g>
  );
};

/** Label sitting on a line (opaque background so the line doesn't run through the text). */
const OnLine: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 44, color = C.ink, children }) => (
  <Chip x={x} y={y} center start={start} end={end} color={color} size={size} fill={C.bg}>
    {children}
  </Chip>
);

const Pulse: React.FC<{ x: number; y: number; start: number; color?: string }> = ({ x, y, start, color = LATE }) => {
  const f = useCurrentFrame();
  const k = f - start;
  if (k < 0 || k > 40) return null;
  const p = k / 40;
  return <circle cx={x} cy={y} r={30 + 34 * p} fill="none" stroke={color} strokeWidth={8 * (1 - p) + 1} opacity={1 - p} />;
};

/** Slice of a road into equal blocks: white dividers. */
const Dividers: React.FC<{ y: number; xs: number[]; start: number; end?: number }> = ({ y, xs, start, end = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  if (p <= 0.01) return null;
  return (
    <g opacity={p} stroke="#fff" strokeWidth={6} strokeLinecap="round">
      {xs.map((x) => (
        <line key={x} x1={x} y1={y - BAR / 2 + 3} x2={x} y2={y + BAR / 2 - 3} />
      ))}
    </g>
  );
};

/** A violet "+N" chip above a road block that can slide to a target point and vanish there. */
const MoveChip: React.FC<{ x: number; y: number; tx: number; ty: number; start: number; go: number; text: string }> = ({ x, y, tx, ty, start, go, text }) => {
  const f = useCurrentFrame();
  const m = ease(f, go, 18);
  const o = ease(f, start, 10) * (1 - ease(f, go + 14, 6));
  if (o <= 0.01) return null;
  const px = x + (tx - x) * m;
  const py = y + (ty - y) * m;
  return (
    <div style={{ position: 'absolute', left: px, top: py, transform: 'translate(-50%, -50%)', opacity: o, background: '#fff', border: `4px solid ${LATE}`, borderRadius: 20, padding: '2px 20px', fontSize: 42, fontWeight: 900, color: LATE, whiteSpace: 'nowrap' }}>
      {text}
    </div>
  );
};

// ---------- time blocks (sol1 / variant-answer): width = time ----------
const TX = 300; // left edge
const TW = 480; // one usual hour
type TB = { n: number; slowChunk: number; y: number };
const Chunk: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; label?: string }> = ({ x, y, w, h, color, start, label }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <g opacity={Math.min(1, p)} transform={`translate(${x + w / 2} ${y + h / 2}) scale(${p}) translate(${-(x + w / 2)} ${-(y + h / 2)})`}>
      <rect x={x + 3} y={y} width={w - 6} height={h} rx={14} fill={color} />
      {label && (
        <text x={x + w / 2} y={y + h / 2 + 15} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={44} fill="#fff">
          {label}
        </text>
      )}
    </g>
  );
};

// ---------- question text ----------
const PROMPT =
  'Lena drove from home to a city. After 1 hour at her usual speed, she slowed to 3/4 of that speed for the rest of the trip and arrived 1 hour later than usual. If she had slowed down 60 kilometers farther along, she would have arrived only 20 minutes later than usual. How many kilometers is it from her home to the city?';
const VARIANT = 'Max drives 1 hour at his usual speed, then slows to 2/3 of it for the rest of the trip. He is 1 hour late. If he had slowed down 45 kilometers farther along, he would be only 30 minutes late. How many kilometers is his trip?';
const CHOICES = ['90', '100', '120', '150', '180'];

const Frac: React.FC<{ a: number; b: number; size?: number; tiny?: boolean }> = ({ a, b, size = 46, tiny = false }) => (
  <span style={{ display: 'inline-block', verticalAlign: tiny ? '-0.35em' : 'middle', lineHeight: 1 }}>
    <Tex tex={`\\${tiny ? 't' : 'd'}frac{${a}}{${b}}`} size={size} />
  </span>
);

/** "3/4 speed": stacked fraction + plain word (height about 115 px), in the slow colour. */
const Speed: React.FC<{ a: number; b: number; size?: number }> = ({ a, b, size = 54 }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12, color: SLOW, fontWeight: 900, fontSize: size * 0.85 }}>
    <Tex tex={`\\dfrac{${a}}{${b}}`} size={size} color={SLOW} />
    speed
  </span>
);

const PromptCard: React.FC<{ marks?: number[]; width?: number; size?: number; y?: number }> = ({ marks, width = 1760, size = 38, y = 130 }) => {
  const M = (i: number, t: React.ReactNode) => (marks ? <Mark on={marks[i]}>{t}</Mark> : t);
  return (
    <div style={{ position: 'absolute', left: 80, top: y, width, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
      Lena drove from home to a city. After {M(0, '1 hour')} at her usual speed, she slowed to <Frac a={3} b={4} size={42} tiny /> of that speed for the rest of the trip and arrived {M(1, '1 hour later than usual')}. If she had slowed down {M(2, '60 kilometers farther along')}, she would have arrived only {M(3, '20 minutes later than usual')}. {M(4, 'How many kilometers is it from her home to the city?')}
    </div>
  );
};

const VariantCard: React.FC<{ width?: number; size?: number; y?: number }> = ({ width = 1130, size = 42, y = 150 }) => (
  <div style={{ position: 'absolute', left: 80, top: y, width, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
    Max drives 1 hour at his usual speed, then slows to <Frac a={2} b={3} size={44} tiny /> of it for the rest of the trip. He is 1 hour late. If he had slowed down 45 kilometers farther along, he would be only 30 minutes late. How many kilometers is his trip?
  </div>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const run = ease(f, 4, Math.round(L * 0.7));
  const carX = X0 + 4 * U * run;
  const slowFrom = XO1;
  return (
    <>
      <Stage>
        <Road y={480} split={1} px={240} draw={run} id="intro" />
        <Car x={Math.min(carX, X(4))} y={480 - 46} color={carX > slowFrom ? SLOW : C.blue} />
        {f > L * 0.25 && (
          <g opacity={ease(f, L * 0.25, 10)}>
            <Turtle x={X0 + 720} y={400} s={1.4} />
          </g>
        )}
      </Stage>
      <Label x={X0 + 760} y={300} start={Math.round(L * 0.3)} size={56} color={SLOW}>
        slow patch
      </Label>
      <Chip x={X(4) + 120} y={450} start={Math.round(L * 0.78)} color={LATE} size={52} fill="#fff">
        late!
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const pulse = 1 + 0.05 * Math.sin(Math.min(1, Math.max(0, (f - t(4, 0.5)) / 24)) * Math.PI);
  return (
    <>
      <div style={fadeUp(f, 0, 10)}>
        <PromptCard marks={[t(0, 0.5), t(1, 0.45), t(2, 0.25), t(2, 0.7), t(3, 0.1)]} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '960px 430px', transform: `scale(${pulse})`, ...fadeUp(f, 6, 10) }}>
        <Choices x={560} y={405} start={() => 6} items={CHOICES} />
      </div>
      <Stage>
        <Road y={650} split={1} px={240} id="q1" o={ease(f, 0, 10)} />
        <Road y={790} split={3} px={624} id="q2" o={ease(f, t(2), 14)} />
        <Brace x1={XO1} x2={XO2} y={720} start={t(2, 0.35)} />
      </Stage>
      <Label x={X0 + 120} y={575} start={t(0, 0.55)} size={44}>
        1 hour
      </Label>
      <Label x={X0 + 720} y={650 - 162} start={t(0, 0.8)} size={44} color={SLOW} center>
        <Speed a={3} b={4} />
      </Label>
      <LateChip y={650 - 39} start={t(1, 0.5)}>
        +1 h late
      </LateChip>
      <LateChip y={790 - 39} start={t(2, 0.75)}>
        +20 min late
      </LateChip>
      <OnLine x={(XO1 + XO2) / 2} y={720} start={t(2, 0.5)}>
        60 km
      </OnLine>
      <Chip x={X(4) + 60} y={560} center start={t(3, 0.2)} color={C.blue} size={50} fill="#fff">
        ? km
      </Chip>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const y1 = 330;
  const y2 = 580;
  return (
    <>
      <Stage>
        <Road y={y1} split={1} px={240} id="a1" o={ease(f, 2, 12)} />
        <Road y={y2} split={3} px={624} id="a2" o={ease(f, t(0, 0.15), 12)} />
        <Pulse x={XO1} y={y1} start={t(0, 0.2)} color={SLOW} />
        <Pulse x={XO2} y={y2} start={t(0, 0.35)} color={SLOW} />
        {/* arrow: the start of the slow patch moves right */}
        <ArrowRight x1={XO1} x2={XO2} y={455} start={t(0, 0.25)} end={t(0, 0.5)} />
        <Brace x1={XO1} x2={XO2} y={455} start={t(0, 0.52)} />
        <DownArrow x={1700} y1={y1 + 62} y2={y2 - 62} start={t(0, 0.78)} />
      </Stage>
      <Label x={X0} y={y1 - 110} start={4} size={46} center={false}>
        Plan 1
      </Label>
      <Label x={X0} y={y2 - 110} start={t(0, 0.15)} size={46} center={false}>
        Plan 2
      </Label>
      <OnLine x={(XO1 + XO2) / 2} y={455} start={t(0, 0.55)}>
        60 km
      </OnLine>
      <LateChip y={y1 - 39} start={t(0, 0.7)}>
        +1 hour late
      </LateChip>
      <LateChip y={y2 - 39} start={t(0, 0.88)}>
        +20 min late
      </LateChip>
    </>
  );
};

const ArrowRight: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number }> = ({ x1, x2, y, start, end = INF }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  const o = (1 - ease(f, end, 8)) * Math.min(1, p * 3);
  if (o <= 0.01) return null;
  const xe = x1 + (x2 - x1) * p;
  return (
    <g opacity={o} stroke={SLOW} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={x1} y1={y} x2={xe} y2={y} />
      <path d={`M ${xe - 24} ${y - 20} L ${xe} ${y} L ${xe - 24} ${y + 20}`} />
    </g>
  );
};
const DownArrow: React.FC<{ x: number; y1: number; y2: number; start: number }> = ({ x, y1, y2, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0.01) return null;
  const ye = y1 + (y2 - y1) * p;
  return (
    <g opacity={Math.min(1, p * 3)} stroke={LATE} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={x} y1={y1} x2={x} y2={ye} />
      <path d={`M ${x - 20} ${ye - 24} L ${x} ${ye} L ${x + 20} ${ye - 24}`} />
    </g>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? <VariantCard /> : <PromptCard width={1130} size={40} y={140} />}
      {!variant && <Choices x={80} y={680} start={() => 10} items={CHOICES} />}
      <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

// ---------- Solution 1 ----------
/** Rule card: each usual hour driven slowly costs +20 min (kept top-left from sol1 L4). */
const RuleCard: React.FC<{ start: number; end?: number; w?: number; x?: number; y?: number; min?: number }> = ({ start, end = INF, w = 640, x = 80, y = 150, min = 20 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const o = Math.min(1, p) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', border: `5px solid ${LATE}`, borderRadius: 26, padding: '10px 28px', fontSize: 40, fontWeight: 800, lineHeight: 1.25, color: C.ink, opacity: o, transform: `scale(${0.9 + 0.1 * Math.min(1, p)})`, transformOrigin: 'left top', boxShadow: '0 8px 24px rgba(123,97,255,0.18)' }}>
      each usual hour driven slowly
      <div style={{ color: LATE, fontSize: 52, fontWeight: 900 }}>→ +{min} min</div>
    </div>
  );
};

/** The two time bars. `n` = chunks in a usual hour, `slow` = chunks covered per usual hour when slowed.
 * Green chunks are TW/n wide; orange chunks are TW/slow wide (width = time). */
const TimeBlocks: React.FC<{ n: number; slow: number; gy: number; starts: { green: number[]; orange: number[]; ruler: number; mark: number; extra: number }; extraLabel: React.ReactNode; o?: number }> = ({ n, slow, gy, starts, extraLabel, o = 1 }) => {
  const f = useCurrentFrame();
  const gw = TW / n;
  const ow = TW / slow;
  const oy = gy + 200;
  const ry = gy + 110;
  const pr = ease(f, starts.ruler, 12);
  const pm = ease(f, starts.mark, 12);
  const pe = ease(f, starts.extra, 14);
  const totalO = n * ow;
  return (
    <>
      <Stage>
        <g opacity={o}>
          {Array.from({ length: n }, (_, i) => (
            <Chunk key={`g${i}`} x={TX + i * gw} y={gy} w={gw} h={70} color={USUAL} start={starts.green[i]} label={`${i + 1}`} />
          ))}
          {/* ruler: 0 .. 1 h, then the violet extra slice */}
          <g opacity={pr}>
            <line x1={TX} y1={ry} x2={TX + TW * pr} y2={ry} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
            <line x1={TX} y1={ry - 14} x2={TX} y2={ry + 14} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
          </g>
          <g opacity={pm}>
            <line x1={TX + TW} y1={ry - 14} x2={TX + TW} y2={ry + 14} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
            <line x1={TX + TW} y1={gy - 20} x2={TX + TW} y2={oy + 90} stroke={GREY} strokeWidth={4} strokeDasharray="10 12" />
          </g>
          {pe > 0 && <line x1={TX + TW} y1={ry} x2={TX + TW + (totalO - TW) * pe} y2={ry} stroke={LATE} strokeWidth={12} strokeLinecap="round" />}
          {Array.from({ length: n }, (_, i) => (
            <Chunk key={`o${i}`} x={TX + i * ow} y={oy} w={ow} h={70} color={SLOW} start={starts.orange[i]} label={`${i + 1}`} />
          ))}
        </g>
      </Stage>
      <Label x={TX} y={ry + 16} start={starts.ruler} size={40} color={GREY}>
        0
      </Label>
      <Label x={TX + TW - 36} y={ry + 16} start={starts.mark} size={40} color={GREY}>
        1 h
      </Label>
      <Label x={TX + totalO + 26} y={ry - 50} start={starts.extra} size={42} color={LATE} center={false}>
        {extraLabel}
      </Label>
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const t = (i: number, p = 0) => at(scene, i, p);
  const gy = 360;
  return (
    <>
      <Label x={TX + TW / 2} y={gy - 70} start={t(0, 0.1)} size={44} color={USUAL}>
        1 usual hour
      </Label>
      <TimeBlocks
        n={4}
        slow={3}
        gy={gy}
        starts={{
          green: [0, 1, 2, 3].map((i) => t(0, 0.62 + i * 0.09)),
          orange: [0, 1, 2, 3].map((i) => t(1, 0.35 + i * 0.12)),
          ruler: t(0, 0.2),
          mark: t(1, 0.1),
          extra: t(2, 0.35),
        }}
        extraLabel={<Tex tex={'\\dfrac{1}{3}\\text{ h}'} size={44} color={LATE} />}
      />
      <Label x={1010} y={gy + 185} start={t(1, 0.15)} size={44} center={false} color={SLOW}>
        <Speed a={3} b={4} />
      </Label>
      <Label x={1010} y={gy + 330} start={t(1, 0.5)} size={44} center={false} color={SLOW}>
        3 chunks / hour
      </Label>
      <Eq x={1010} y={gy - 70} start={t(2, 0.2)} end={t(3, 0.1)} tex={`4\\text{ chunks} = 1\\text{ h} + ${lc('\\dfrac{1}{3}\\text{ h}')}`} size={54} />
      <Eq x={1010} y={gy - 70} start={t(3, 0.2)} tex={`${lc('\\dfrac{1}{3}\\text{ h} = 20\\text{ min}')}`} size={56} />
      <RuleCard start={t(3, 0.55)} />
    </>
  );
};

/** Plan bars shared by sol1-plans / sol1-check / recap: positions. */
const Plans: React.FC<{ y1: number; y2: number; id: string; o1?: number; o2?: number }> = ({ y1, y2, id, o1 = 1, o2 = 1 }) => (
  <>
    <Road y={y1} split={1} id={`${id}1`} o={o1} />
    <Road y={y2} split={3} id={`${id}2`} o={o2} />
  </>
);

const Sol1Plans: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const y1 = 400;
  const y2 = 610;
  const rowX = 800;
  const rowY = 735;
  const blockC = [X(1.5), X(2.5), X(3.5)];
  const hl = ease(f, t(2, 0.05), 12) * (1 - ease(f, t(3, 0.7), 10));
  return (
    <>
      <RuleCard start={0} />
      <Stage>
        <Plans y1={y1} y2={y2} id="p" o1={ease(f, 0, 10)} o2={ease(f, t(0, 0.6), 12)} />
        <Dividers y={y1} xs={[X(2), X(3)]} start={t(0, 0.1)} />
        <Brace x1={X(1)} x2={X(3)} y={505} start={t(2, 0.15)} end={t(4)} />
        {hl > 0.01 && <rect x={X(1) + 2} y={y1 - BAR / 2 - 6} width={2 * U - 4} height={BAR + 12} rx={12} fill="none" stroke={LATE} strokeWidth={8} opacity={hl} />}
        <Brace x1={X(1)} x2={X(4)} y={y1 + 52} start={t(4, 0.45)} end={t(5, 0.8)} color={SLOW} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i} opacity={ease(f, t(5, 0.82), 10)}>
            <line x1={X(i)} y1={y1 + 30} x2={X(i)} y2={y1 + 48} stroke={C.ink} strokeWidth={5} />
          </g>
        ))}
      </Stage>
      <Label x={X0} y={y1 - 90} start={t(0, 0.05)} end={t(1, 0.05)} size={0.1} center={false}>
        {''}
      </Label>
      {/* L0: three +20 chips slide into +1 h late */}
      {blockC.map((cx, i) => (
        <MoveChip key={i} x={cx} y={y1 - 70} tx={1700} ty={y1} start={t(0, 0.3 + i * 0.12)} go={t(0, 0.75)} text="+20" />
      ))}
      <LateChip y={y1 - 39} start={t(0, 0.85)}>
        +1 h late
      </LateChip>
      <Eq x={rowX} y={rowY} center start={t(0, 0.45)} end={t(1, 0.1)} tex={`60 \\div 20 = 3\\text{ usual hours}`} />
      {/* L1: plan 2 */}
      <MoveChip x={X(3.5)} y={y2 - 70} tx={1700} ty={y2} start={t(1, 0.2)} go={t(1, 0.65)} text="+20" />
      <LateChip y={y2 - 39} start={t(1, 0.8)}>
        +20 min late
      </LateChip>
      <Eq x={rowX} y={rowY} center start={t(1, 0.4)} end={t(2, 0.1)} tex={`20 \\div 20 = 1\\text{ usual hour}`} />
      {/* L2: the 60 km part is 2 of plan 1's 3 blocks */}
      <OnLine x={X(2)} y={505} start={t(2, 0.3)} end={t(4)}>
        60 km
      </OnLine>
      <Eq x={rowX} y={rowY} center start={t(2, 0.4)} end={t(3, 0.1)} tex={`3 - 1 = 2\\text{ usual hours} = 60\\text{ km}`} />
      {/* L3: speed */}
      <Eq x={rowX} y={rowY} center start={t(3, 0.35)} end={t(4, 0.1)} tex={`60\\text{ km} \\div 2\\text{ h} = 30\\text{ km/h}`} />
      <Chip x={780} y={165} start={t(3, 0.6)} color={USUAL} size={44}>
        usual speed: 30 km/h
      </Chip>
      {/* L4: four usual hours */}
      <Label x={X(0.5)} y={y1 + 36} start={t(4, 0.25)} end={t(5, 0.8)} size={42} color={USUAL}>
        1 h
      </Label>
      <Label x={X(2.5)} y={y1 + 70} start={t(4, 0.5)} end={t(5, 0.8)} size={42} color={SLOW}>
        3 h
      </Label>
      <Eq x={rowX} y={rowY} center start={t(4, 0.55)} end={t(5, 0.1)} tex={`1 + 3 = 4\\text{ usual hours}`} />
      {/* L5: the answer */}
      <Eq x={rowX} y={rowY} center start={t(5, 0.5)} tex={`4 \\times 30 = ${uc('120')}\\text{ km}`} size={62} />
      {[0, 30, 60, 90, 120].map((v, i) => (
        <Label key={v} x={X(i)} y={y1 + 46} start={t(5, 0.82)} size={40} color={C.ink}>
          {v}
        </Label>
      ))}
      <Stage>
        <Confetti x={1560} y={735} start={t(5, 0.8)} seed={7} />
      </Stage>
      <Badge x={1560} y={735} start={t(5, 0.8)} text="C 120 km" />
    </>
  );
};

const Sol1Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const y1 = 330;
  const y2 = 670;
  return (
    <>
      <Stage>
        <Plans y1={y1} y2={y2} id="c" o1={1} o2={ease(f, t(2), 12)} />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <line x1={X(i)} y1={y1 + 28} x2={X(i)} y2={y1 + 46} stroke={C.ink} strokeWidth={5} />
          </g>
        ))}
        <Pulse x={X(1)} y={y1} start={t(0, 0.1)} color={USUAL} />
      </Stage>
      {[0, 30, 60, 90, 120].map((v, i) => (
        <Label key={v} x={X(i)} y={y1 + 44} start={0} size={38} color={GREY}>
          {v}
        </Label>
      ))}
      {/* L0: first hour, the other 90, slow speed */}
      <Label x={X(0.5)} y={y1 - 90} start={t(0, 0.2)} size={44} color={USUAL}>
        30 km
      </Label>
      <Label x={X(2.5)} y={y1 - 100} start={t(0, 0.4)} size={44} color={SLOW}>
        <Tex tex={'120 - 30 = 90\\text{ km}'} size={50} color={SLOW} />
      </Label>
      <Eq x={960} y={440} center start={t(0, 0.68)} end={t(1, 0.1)} tex={`${sc('\\dfrac{3}{4}')} \\times 30 = ${sc('22.5')}\\text{ km/h}`} size={56} />
      {/* L1 */}
      <Eq x={560} y={440} center start={t(1, 0.25)} end={t(2, 0.1)} tex={`${sc('90 \\div 22.5 = 4')}\\text{ h}`} size={52} />
      <Eq x={1340} y={440} center start={t(1, 0.5)} end={t(2, 0.1)} tex={`${uc('90 \\div 30 = 3')}\\text{ h}`} size={52} />
      <LateChip y={y1 - 39} start={t(1, 0.75)} end={t(2, 0.1)}>
        +1 h ✓
      </LateChip>
      {/* L2: plan 2 */}
      <Label x={X(3.5) + 20} y={y2 - 120} start={t(2, 0.25)} size={44} color={SLOW}>
        <Tex tex={'90 - 60 = 30\\text{ km}'} size={50} color={SLOW} />
      </Label>
      <Eq x={X0 - 10} y={y2 + 60} start={t(2, 0.5)} tex={`${sc('30 \\div 22.5 = 1\\text{ h }20\\text{ min}')}`} size={50} />
      <Chip x={1180} y={y2 + 62} start={t(2, 0.65)} color={USUAL} size={44}>
        usual: 1 h
      </Chip>
      <LateChip y={y2 - 39} start={t(2, 0.85)}>
        +20 min ✓
      </LateChip>
    </>
  );
};

// ---------- Solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const y1 = 380;
  const y2 = 620;
  // mini bars (not to scale): x 140..900
  const g1 = 290;
  const g2 = 600;
  const end = 900;
  const PX = 1000;
  const rows = [150, 320, 490, 660, 760];
  return (
    <>
      <Stage>
        <g opacity={ease(f, 4, 12)}>
          <MiniBar y={y1} split={g1} end={end} />
        </g>
        <g opacity={ease(f, t(0, 0.4), 12)}>
          <MiniBar y={y2} split={g2} end={end} />
        </g>
        <Brace x1={g1} x2={g2} y={500} start={t(3, 0.45)} />
        <CheckMark x={1840} y={rows[2] + 60} start={t(5, 0.75)} />
      </Stage>
      <Label x={140} y={y1 + 36} start={4} size={40} center={false}>
        Plan 1
      </Label>
      <Label x={140} y={y2 + 36} start={t(0, 0.4)} size={40} center={false}>
        Plan 2
      </Label>
      <Label x={(140 + g1) / 2} y={y1 - 90} start={t(0, 0.35)} size={44} color={USUAL}>
        <Tex tex={'v\\text{ km}'} size={50} color={USUAL} />
      </Label>
      <Label x={(g1 + end) / 2} y={y1 - 90} start={t(0, 0.7)} end={t(4, 0.3)} size={44} color={SLOW}>
        <Tex tex={'L\\text{ km}'} size={50} color={SLOW} />
      </Label>
      <Label x={(g1 + end) / 2} y={y1 - 90} start={t(4, 0.3)} size={44} color={SLOW}>
        <Tex tex={'3v'} size={50} color={SLOW} />
      </Label>
      <Label x={(g2 + end) / 2} y={y2 - 90} start={t(3, 0.2)} end={t(4, 0.3)} size={44} color={SLOW}>
        <Tex tex={'L - 60'} size={50} color={SLOW} />
      </Label>
      <Label x={(g2 + end) / 2} y={y2 - 90} start={t(4, 0.3)} size={44} color={SLOW}>
        <Tex tex={'3v - 60'} size={50} color={SLOW} />
      </Label>
      <OnLine x={(g1 + g2) / 2} y={500} start={t(3, 0.55)} size={40}>
        60 km
      </OnLine>
      {/* L0 */}
      <Eq x={PX} y={rows[0]} start={t(0, 0.4)} end={t(1, 0.1)} tex={`\\text{usual speed} = v`} />
      <Eq x={PX} y={rows[1]} start={t(0, 0.7)} end={t(1, 0.1)} tex={`\\text{slow part} = L\\text{ km}`} />
      {/* L1 */}
      <Eq x={PX} y={rows[0]} start={t(1, 0.18)} end={t(2)} tex={`\\text{usual time} = \\dfrac{L}{v}`} size={54} />
      <Eq x={PX} y={rows[1]} start={t(1, 0.45)} end={t(2)} tex={`\\text{slowed time} = ${sc('\\dfrac{4}{3}')} \\cdot \\dfrac{L}{v}`} size={54} />
      <Eq x={PX} y={rows[2]} start={t(1, 0.72)} end={t(2)} tex={`${lc('\\text{extra} = \\dfrac{1}{3} \\cdot \\dfrac{L}{v}')}`} size={54} />
      {/* L2 */}
      <Eq x={PX} y={rows[0]} start={t(2, 0.15)} end={t(3)} tex={`\\dfrac{1}{3} \\cdot \\dfrac{L}{v} = 1`} />
      <Eq x={PX} y={rows[1]} start={t(2, 0.45)} end={t(3)} tex={`\\dfrac{L}{v} = 3`} />
      <Eq x={PX} y={rows[2]} start={t(2, 0.75)} end={t(3)} tex={`L = 3v`} color={C.ink} />
      <Eq x={PX} y={rows[0]} start={t(3, 0.05)} end={t(5)} tex={`L = 3v`} color={LATE} />
      {/* L3 */}
      <Eq x={PX} y={rows[1]} start={t(3, 0.3)} end={t(4, 0.1)} tex={`\\dfrac{1}{3} \\cdot \\dfrac{L - 60}{v} = \\dfrac{1}{3}`} />
      <Eq x={PX} y={rows[2]} start={t(3, 0.65)} end={t(4, 0.1)} tex={`20\\text{ min} = \\dfrac{1}{3}\\text{ h}`} color={LATE} />
      {/* L4 */}
      <Eq x={PX} y={rows[1]} start={t(4, 0.12)} end={t(5)} tex={`\\dfrac{L - 60}{v} = 1`} />
      <Eq x={PX} y={rows[2]} start={t(4, 0.32)} end={t(5)} tex={`L - 60 = v`} />
      <Eq x={PX} y={rows[3]} start={t(4, 0.6)} end={t(5)} tex={`${lc('3v')} - 60 = v`} />
      {/* L5 */}
      <Eq x={PX} y={rows[0]} start={t(5, 0.12)} tex={`2v = 60`} />
      <Eq x={PX} y={rows[1]} start={t(5, 0.35)} tex={`v = 30`} />
      <Eq x={PX} y={rows[2]} start={t(5, 0.55)} tex={`\\text{trip} = v + L = 4v = ${uc('120')}`} size={56} />
      <Sequence from={t(5, 0.78)} durationInFrames={40} layout="none">
        <Audio src={CHIME} volume={0.25} />
      </Sequence>
      {/* L6 */}
      <Chip x={PX} y={690} start={t(6, 0.3)} color={LATE} size={42}>
        messy numbers → equations keep track
      </Chip>
    </>
  );
};

const MiniBar: React.FC<{ y: number; split: number; end: number }> = ({ y, split, end }) => (
  <g>
    <clipPath id={`mini-${y}`}>
      <rect x={140} y={y - BAR / 2} width={end - 140} height={BAR} rx={BAR / 2} />
    </clipPath>
    <g clipPath={`url(#mini-${y})`}>
      <rect x={140} y={y - BAR / 2} width={split - 140} height={BAR} fill={USUAL} />
      <rect x={split} y={y - BAR / 2} width={end - split} height={BAR} fill={SLOW} />
    </g>
  </g>
);

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end: number; title: string; sub?: React.ReactNode; subStart?: number }> = ({ start, end, title, sub, subStart }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', left: 100, top: 150, width: 1720, height: 660, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 32, opacity: o, boxShadow: '0 8px 28px rgba(239,67,67,0.12)', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <div style={{ position: 'absolute', left: 40, top: 22, fontSize: 96, fontWeight: 900, color: C.red, display: 'flex', alignItems: 'center', gap: 24 }}>
        {title}
        <span style={{ fontSize: 80 }}>✗</span>
      </div>
      {sub && subStart !== undefined && f >= subStart && (
        <div style={{ position: 'absolute', right: 40, top: 40, fontSize: 44, fontWeight: 900, color: C.red, background: '#fff', border: `4px solid ${C.red}`, borderRadius: 22, padding: '6px 24px', opacity: ease(f, subStart, 10) }}>{sub}</div>
      )}
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const yb = 560;
  // block time bar for D
  const bw = 190;
  const bx = 330;
  return (
    <>
      {/* A */}
      <TrapCard start={0} end={t(1)} title="A 90" />
      {/* B */}
      <TrapCard start={t(1)} end={t(4)} title="B 100" sub="if 20 min = 0.2 h" subStart={t(2, 0.05)} />
      {/* D */}
      <TrapCard start={t(4)} end={t(5)} title="D 150" />
      {/* E */}
      <TrapCard start={t(5)} end={t(8) + 600} title="E 180" />

      {/* A: the road, only the orange part counted */}
      <Win a={t(0, 0.1)} b={t(1)}>
        <Stage>
          <Road y={yb} split={1} id="ta" />
        </Stage>
        <Label x={X(2.5)} y={yb - 100} start={t(0, 0.35)} size={64} color={SLOW}>
          90
        </Label>
        <Label x={X(0.5)} y={yb - 100} start={t(0, 0.65)} size={56} color={C.red}>
          +30 km
        </Label>
      </Win>

      {/* B */}
      <Win a={t(1, 0.3)} b={t(3, 0.1)}>
        <Eq x={170} y={330} start={t(1, 0.4)} tex={`20\\text{ min} =`} size={64} />
        <Label x={560} y={338} start={t(1, 0.52)} size={64} center={false} color={C.ink} strike={t(1, 0.62)}>
          0.2 h
        </Label>
        <Eq x={800} y={330} start={t(1, 0.82)} tex={`= ${lc('\\dfrac{1}{3}\\text{ h}')}`} size={64} />
      </Win>
      <Win a={t(2, 0.15)} b={t(3, 0.1)}>
        <Eq x={170} y={470} start={t(2, 0.2)} tex={`${rc('3 \\times 0.2 = 0.6')}\\text{ usual hours}`} size={60} />
        <Label x={170} y={600} start={t(2, 0.6)} size={56} center={false} color={C.red}>
          not 1
        </Label>
      </Win>
      <Win a={t(3, 0.1)} b={t(4)}>
        <Eq x={170} y={320} start={t(3, 0.1)} tex={`3 - 0.6 = 2.4\\text{ h}`} size={60} />
        <Eq x={170} y={450} start={t(3, 0.3)} tex={`60 \\div 2.4 = 25`} size={60} />
        <Eq x={170} y={580} start={t(3, 0.6)} tex={`4 \\times 25 = ${rc('100')}`} size={60} />
      </Win>

      {/* D */}
      <Win a={t(4, 0.05)} b={t(5)}>
        <Stage>
          {[0, 1, 2, 3, 4].map((i) => (
            <Chunk key={i} x={bx + i * bw} y={470} w={bw} h={80} color={i === 0 ? USUAL : SLOW} start={t(4, 0.2 + i * 0.04)} label="1" />
          ))}
        </Stage>
        <Label x={bx + bw / 2} y={405} start={t(4, 0.25)} size={42} color={USUAL}>
          1 h
        </Label>
        <Label x={bx + bw * 3} y={405} start={t(4, 0.35)} size={42} color={SLOW}>
          4 h
        </Label>
        <Eq x={170} y={600} start={t(4, 0.42)} end={t(4, 0.52)} tex={`1 + 4`} size={60} />
        <Eq x={170} y={600} start={t(4, 0.5)} tex={`1 + 4 = 5\\text{ h}`} size={60} />
        <Eq x={1060} y={600} start={t(4, 0.64)} tex={`5 \\times 30 = ${rc('150')}\\text{ km}`} size={60} />
        <Label x={bx + bw * 1.5 + 100} y={680} start={t(4, 0.82)} size={44} center={false} color={C.red}>
          but only the first hour was at 30!
        </Label>
      </Win>

      {/* E */}
      <Win a={t(5, 0.1)} b={t(6)}>
        <Chip x={170} y={330} start={t(5, 0.3)} color={C.red} size={46} fill="#fff">
          1 hour late = 1 usual hour of slow road
        </Chip>
      </Win>
      <Win a={t(6, 0.02)} b={t(8) + 600}>
        <Chip x={170} y={320} start={t(6, 0.02)} color={C.red} size={46} fill="#fff">
          1 hour late = 1 usual hour of slow road
        </Chip>
        <Eq x={170} y={405} start={t(6, 0.1)} tex={`20\\text{ min late} = 20\\text{ min}`} size={52} />
        <Eq x={170} y={490} start={t(6, 0.38)} tex={`60 - 20 = 40\\text{ min}`} size={52} />
        <Eq x={170} y={575} start={t(6, 0.68)} tex={`60\\text{ km in }40\\text{ min} \\to 90\\text{ km/h}`} size={52} />
      </Win>
      <Win a={t(7, 0.1)} b={t(8) + 600}>
        <Eq x={170} y={675} start={t(7, 0.15)} tex={`(1 + 1) \\times 90 = ${rc('180')}`} size={56} />
        <Chip x={880} y={680} start={t(7, 0.55)} color={LATE} size={46} fill="#fff">
          slowing adds only <Frac a={1} b={3} size={44} /> of the time
        </Chip>
      </Win>
      <div style={{ opacity: 0 * f }} />
    </>
  );
};

// ---------- variant ----------
const VariantScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const y1 = 420;
  const y2 = 650;
  return (
    <>
      <Stage>
        <Road y={y1} split={1} total={3} id="v1" o={ease(f, 4, 12)} />
        <Road y={y2} split={2} total={3} id="v2" o={ease(f, t(1, 0.25), 12)} />
        <Brace x1={X(1)} x2={X(2)} y={535} start={t(1, 0.35)} />
      </Stage>
      <Label x={X0 - 60} y={y1 - 100} start={6} size={46} center color={C.ink}>
        Max
      </Label>
      <Label x={X(0.5)} y={y1 - 100} start={t(0, 0.35)} size={44} color={USUAL}>
        1 hour
      </Label>
      <Label x={X(2)} y={y1 - 162} start={t(0, 0.6)} size={44} color={SLOW}>
        <Speed a={2} b={3} />
      </Label>
      <Chip x={X(3) + 140} y={y1 - 33} start={t(1, 0.1)} color={LATE} size={42} fill="#fff">
        +1 h late
      </Chip>
      <Chip x={X(3) + 140} y={y2 - 33} start={t(1, 0.55)} color={LATE} size={42} fill="#fff">
        +30 min late
      </Chip>
      <OnLine x={X(1.5)} y={535} start={t(1, 0.5)} size={42}>
        45 km
      </OnLine>
      <Chip x={X(3) + 60} y={y1 - 115} center start={t(1, 0.85)} color={C.blue} size={50} fill="#fff">
        ? km
      </Chip>
    </>
  );
};

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const gy = 330;
  const y1 = 420;
  const y2 = 600;
  const tbO = 1 - ease(f, t(1, 0.05), 10);
  const roadO = ease(f, t(1, 0.2), 12);
  return (
    <>
      {tbO > 0.01 && (
        <>
          <Label x={TX + TW / 2} y={gy - 70} start={t(0, 0.05)} size={44} color={USUAL} end={t(1, 0.05)}>
            1 usual hour
          </Label>
          <TimeBlocks
            n={3}
            slow={2}
            gy={gy}
            starts={{
              green: [0, 1, 2].map((i) => t(0, 0.12 + i * 0.08)),
              orange: [0, 1, 2].map((i) => t(0, 0.5 + i * 0.1)),
              ruler: t(0, 0.1),
              mark: t(0, 0.35),
              extra: t(0, 0.85),
            }}
            extraLabel={<Tex tex={'1\\dfrac{1}{2}\\text{ h}'} size={44} color={LATE} />}
            o={tbO}
          />
          <Label x={1070} y={gy + 215} start={t(0, 0.4)} size={44} center={false} color={SLOW} end={t(1, 0.05)}>
            <Speed a={2} b={3} />
          </Label>
          <Label x={1070} y={gy + 350} start={t(0, 0.55)} size={44} center={false} color={SLOW} end={t(1, 0.05)}>
            2 chunks / hour
          </Label>
        </>
      )}
      <RuleCard start={t(1, 0.1)} min={30} />
      <Stage>
        <Road y={y1} split={1} total={3} id="w1" o={roadO} />
        <Road y={y2} split={2} total={3} id="w2" o={ease(f, t(2, 0.1), 12)} />
        <Dividers y={y1} xs={[X(2)]} start={t(1, 0.4)} />
        <Brace x1={X(1)} x2={X(2)} y={510} start={t(2, 0.5)} end={t(3, 0.9)} />
      </Stage>
            {[X(1.5), X(2.5)].map((cx, i) => (
        <MoveChip key={i} x={cx} y={y1 - 65} tx={X(3) + 255} ty={y1} start={t(1, 0.35 + i * 0.12)} go={t(1, 0.75)} text="+30" />
      ))}
      <Chip x={X(3) + 140} y={y1 - 33} start={t(1, 0.85)} color={LATE} size={42} fill="#fff">
        +1 h late
      </Chip>
      <MoveChip x={X(2.5)} y={y2 - 65} tx={X(3) + 255} ty={y2} start={t(2, 0.2)} go={t(2, 0.35)} text="+30" />
      <Chip x={X(3) + 140} y={y2 - 33} start={t(2, 0.45)} color={LATE} size={42} fill="#fff">
        +30 min late
      </Chip>
      <OnLine x={X(1.5)} y={510} start={t(2, 0.55)} end={t(3, 0.9)} size={42}>
        45 km
      </OnLine>
      <Eq x={X(1.5)} y={690} center start={t(2, 0.6)} end={t(3, 0.1)} tex={`2 - 1 = 1\\text{ usual hour}`} size={50} />
      <Chip x={800} y={165} start={t(3, 0.2)} color={USUAL} size={44}>
        usual speed: 45 km/h
      </Chip>
      <Eq x={X(0.5) + 80} y={690} center start={t(3, 0.45)} tex={`1 + 2 = 3\\text{ h}`} size={52} />
      <Eq x={X(2.2) + 60} y={690} center start={t(3, 0.62)} tex={`3 \\times 45 = ${uc('135')}\\text{ km}`} size={52} />
      <Stage>
        <Confetti x={1640} y={765} start={t(3, 0.88)} seed={11} />
      </Stage>
      <Badge x={1640} y={765} start={t(3, 0.88)} text="135 km" size={80} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const gy = 400;
  const y1 = 470;
  const y2 = 680;
  const o0 = 1 - ease(f, t(1, 0.05), 10);
  return (
    <>
      <Win a={4} b={t(1, 0.1)}>
        <Eq x={960} y={170} center start={4} tex={`\\text{slow to }${sc('\\dfrac{3}{4}')}\\text{ speed} \\Rightarrow ${lc('+\\dfrac{1}{3}')}\\text{ of that stretch's usual time}`} size={50} />
      </Win>
      {o0 > 0.01 && (
        <>
          <TimeBlocks
            n={4}
            slow={3}
            gy={gy}
            starts={{ green: [0, 1, 2, 3].map((i) => t(0, 0.2 + i * 0.05)), orange: [0, 1, 2, 3].map((i) => t(0, 0.4 + i * 0.07)), ruler: t(0, 0.15), mark: t(0, 0.3), extra: t(0, 0.7) }}
            extraLabel={<Tex tex={'\\dfrac{1}{3}'} size={46} color={LATE} />}
            o={o0}
          />
        </>
      )}
      <Win a={t(1, 0.05)} b={t(2)}>
        <Eq x={960} y={170} center start={t(1, 0.05)} tex={`${lc('\\text{change in lateness}')} = \\dfrac{1}{3} \\times \\text{usual time of the moved stretch}`} size={46} />
        <Stage>
          <Plans y1={y1} y2={y2} id="r" o1={ease(f, t(1, 0.1), 12)} o2={ease(f, t(1, 0.2), 12)} />
          <Brace x1={X(1)} x2={X(3)} y={575} start={t(1, 0.5)} color={LATE} />
        </Stage>
        <OnLine x={X(2)} y={575} start={t(1, 0.55)} color={LATE}>
          60 km
        </OnLine>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Drive safely!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  sol1: Sol1,
  'sol1-plans': Sol1Plans,
  'sol1-check': Sol1Check,
  sol2: Sol2,
  traps: Traps,
  variant: VariantScene,
  try2: makePause(true),
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the road with a slow patch, a turtle and the lateness chip. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ color: LATE }}>1 Hour</span>, <span key="b" style={{ color: LATE }}>Late.</span>, 'How Far?']}>
    <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
      <g transform="translate(0 40)">
        <House x={60} y={320} />
        <clipPath id="th1">
          <rect x={110} y={290} width={500} height={60} rx={30} />
        </clipPath>
        <g clipPath="url(#th1)">
          <rect x={110} y={290} width={105} height={60} fill={USUAL} />
          <rect x={215} y={290} width={395} height={60} fill={SLOW} />
        </g>
        <City x={650} y={320} />
        <Car x={170} y={265} />
        <Turtle x={430} y={225} s={1.9} />
        <text x={430} y={400} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={60} fill={SLOW}>
          3/4 speed
        </text>
        <g transform="translate(470 70) rotate(6)">
          <rect x={0} y={0} width={200} height={90} rx={26} fill="#fff" stroke={LATE} strokeWidth={7} />
          <text x={100} y={64} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={58} fill={LATE}>
            +1 h
          </text>
        </g>
        {/* ghost plan 2 */}
        <g opacity={0.45}>
          <clipPath id="th2">
            <rect x={110} y={480} width={500} height={44} rx={22} />
          </clipPath>
          <g clipPath="url(#th2)">
            <rect x={110} y={480} width={265} height={44} fill={USUAL} />
            <rect x={375} y={480} width={235} height={44} fill={SLOW} />
          </g>
          <path d="M215 460 V472 M215 466 H375 M375 460 V472" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
        <text x={365} y={575} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={C.ink}>
          60 km later?
        </text>
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
