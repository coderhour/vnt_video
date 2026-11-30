import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-11-29-faster-slower-trip';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame at which spoken token `word` (nth occurrence) of line i starts (words.json). */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  let n = 0;
  for (const [w, f] of WS(s, i)) {
    if (w === word && n++ === nth) return s.lines[i].from + f;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const sp = T`\textcolor{#0cc281}{\text{speed}}`;
const hr = T`\textcolor{#7b61ff}{\text{hours}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; rot?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, rot = 0, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) rotate(${rot}deg)`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; dim?: number }> = ({ x, y, w, h, start, end = INF, color = RED, dim = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * dim }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; dim?: number; dimAt?: number; children: React.ReactNode }> = ({ from = 0, to = INF, dim = 1, dimAt = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8)) * (1 - ease(f, dimAt, 10) * (1 - dim));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Answer box: empty until `fillAt`, then pops with the value. */
const AnswerBox: React.FC<{ x: number; y: number; w?: number; value: string; fillAt: number; showAt: number }> = ({ x, y, w = 300, value, fillAt, showAt }) => {
  const f = useCurrentFrame();
  if (f < showAt) return null;
  const filled = f >= fillAt;
  const p = filled ? Math.min(1.1, pop(f, fillAt)) : ease(f, showAt, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 92, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap',
      background: filled ? OK : '#fff', color: '#fff', border: `5px ${filled ? 'solid' : 'dashed'} ${filled ? OK : MET}`, transform: `scale(${p})`, boxShadow: filled ? '0 12px 30px rgba(33,196,93,0.35)' : 'none' }}>
      {filled ? value : ''}
    </div>
  );
};

// ---------- the road (no ruler: no ticks, no km marks) ----------
const RW = 1400, RH = 260;
const P = [[80, 190], [430, 40], [860, 270], [1320, 110]];
const bez = (t: number): [number, number, number] => {
  const u = 1 - t;
  const x = u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0];
  const y = u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1];
  const dx = 3 * u * u * (P[1][0] - P[0][0]) + 6 * u * t * (P[2][0] - P[1][0]) + 3 * t * t * (P[3][0] - P[2][0]);
  const dy = 3 * u * u * (P[1][1] - P[0][1]) + 6 * u * t * (P[2][1] - P[1][1]) + 3 * t * t * (P[3][1] - P[2][1]);
  return [x, y, (Math.atan2(dy, dx) * 180) / Math.PI];
};
const Road: React.FC<{ cx: number; cy: number; scale: number; bus?: boolean; streak?: number; start?: number }> = ({ cx, cy, scale, bus = false, streak = INF, start = 0 }) => {
  const f = useCurrentFrame();
  const [vx, vy, va] = bez(0.1);
  const [ex, ey] = bez(1);
  const k = ease(f, streak, 10) * (1 - ease(f, streak + 50, 14));
  return (
    <>
      <svg width={RW} height={RH} viewBox={`0 0 ${RW} ${RH}`} style={{ position: 'absolute', left: cx - (RW * scale) / 2, top: cy - (RH * scale) / 2, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 10), overflow: 'visible' }}>
        <path d={`M${P[0][0]},${P[0][1]} C${P[1][0]},${P[1][1]} ${P[2][0]},${P[2][1]} ${P[3][0]},${P[3][1]}`} fill="none" stroke="#b6bdcc" strokeWidth={70} strokeLinecap="round" />
        <path d={`M${P[0][0]},${P[0][1]} C${P[1][0]},${P[1][1]} ${P[2][0]},${P[2][1]} ${P[3][0]},${P[3][1]}`} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="26 22" />
        {/* start flag */}
        <g transform={`translate(${P[0][0] - 60},${P[0][1] - 20})`}>
          <rect x={0} y={-110} width={8} height={130} fill="#5b6478" />
          <polygon points="8,-110 80,-90 8,-70" fill={GRN} />
        </g>
        {/* finish flag */}
        <g transform={`translate(${ex + 50},${ey - 30})`}>
          <rect x={0} y={-110} width={8} height={140} fill="#5b6478" />
          {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => (
            <rect key={`${r}${c}`} x={8 + c * 26} y={-110 + r * 26} width={26} height={26} fill={(r + c) % 2 ? '#333' : '#fff'} stroke="#333" strokeWidth={2} />
          )))}
        </g>
        {/* speed streaks */}
        {[-22, 0, 22].map((d, i) => (
          <line key={i} x1={vx - 70 - 90 * k} y1={vy + d - 12} x2={vx - 70 - 20} y2={vy + d - 12} stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={k} />
        ))}
        {/* vehicle */}
        <g transform={`translate(${vx},${vy - 20}) rotate(${va})`}>
          {bus ? (
            <>
              <rect x={-70} y={-40} width={140} height={64} rx={12} fill={AMB} />
              {[-50, -20, 10, 40].map((wx) => <rect key={wx} x={wx} y={-30} width={22} height={22} rx={4} fill="#fff" />)}
              <circle cx={-38} cy={26} r={13} fill="#333" /><circle cx={38} cy={26} r={13} fill="#333" />
            </>
          ) : (
            <>
              <rect x={-60} y={-8} width={120} height={36} rx={14} fill={VIO} />
              <path d="M-34,-8 L-20,-34 L22,-34 L38,-8 Z" fill={VIO} />
              <path d="M-26,-10 L-16,-28 L2,-28 L2,-10 Z M8,-10 L8,-28 L20,-28 L30,-10 Z" fill="#dfe6ff" />
              <circle cx={-32} cy={28} r={13} fill="#333" /><circle cx={32} cy={28} r={13} fill="#333" />
            </>
          )}
        </g>
      </svg>
      <div style={{ position: 'absolute', left: cx, top: cy - (RH * scale) / 2 - 78, transform: 'translateX(-50%)', fontSize: 56, fontWeight: 900, background: '#fff', border: `5px solid ${C.line}`, borderRadius: 999, padding: '0 30px', whiteSpace: 'nowrap', opacity: ease(f, start, 10), boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>? km</div>
    </>
  );
};

/** The two clue badges. kind: fast = +10 km/h -> 1 h sooner, slow = -10 km/h -> 1.5 h longer, bus = -10 km/h -> 2 h later. */
const BADGES = {
  fast: { text: '+10 km/h → 1 h sooner', color: GRN },
  slow: { text: '−10 km/h → 1.5 h longer', color: AMB },
  bus: { text: '−10 km/h → 2 h later', color: AMB },
};
const ClueBadge: React.FC<{ x: number; y: number; kind: keyof typeof BADGES; start: number; size?: number; center?: boolean }> = ({ x, y, kind, start, size = 56, center = false }) => (
  <Chip x={x} y={y} start={start} color={BADGES[kind].color} soft size={size} center={center}>{BADGES[kind].text}</Chip>
);

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'If a car drove 10 kilometers per hour faster, it would finish a trip 1 hour sooner.')}{' '}
      {mk(m2, 'If it drove 10 kilometers per hour slower, it would take 1.5 hours longer.')}{' '}
      {mk(m3, 'How many kilometers long is the trip?')}
    </div>
  );
};
const CHOICES = ['150', '200', '240', '250', '300'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number}> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- rectangles (speed = height, hours = width): schematic, NOT to the solution's proportions ----------
const RX0 = 260, RY0 = 380, RX1 = 780, RY1 = 680; // usual rectangle 520 x 300
const Box: React.FC<{ x0: number; y0: number; x1: number; y1: number; start: number; end?: number; fill?: string; stroke?: string; sw?: number; dash?: boolean; grow?: boolean }> = ({
  x0, y0, x1, y1, start, end = INF, fill = 'transparent', stroke = 'transparent', sw = 6, dash = false, grow = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, grow ? 20 : 10);
  return (
    <div style={{ position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, boxSizing: 'border-box', background: fill, border: `${sw}px ${dash ? 'dashed' : 'solid'} ${stroke}`, opacity: p * (1 - ease(f, end - 8, 8)), clipPath: grow ? `inset(0 ${(1 - p) * 100}% 0 0)` : undefined }} />
  );
};
const PALE = 'rgba(123, 97, 255, 0.10)';
const REDF = 'rgba(239, 67, 67, 0.34)';
const GRNF = 'rgba(33, 196, 93, 0.38)';
/** The usual rectangle with its "speed" and "hours" labels. */
const Usual: React.FC<{ start?: number; speedAt?: number; hoursAt?: number; distAt?: number; end?: number }> = ({ start = 0, speedAt = 0, hoursAt = 0, distAt = INF, end = INF }) => (
  <>
    <Box x0={RX0} y0={RY0} x1={RX1} y1={RY1} start={start} end={end} fill={distAt < INF ? 'transparent' : PALE} stroke={C.ink} sw={7} grow />
    <Box x0={RX0} y0={RY0} x1={RX1} y1={RY1} start={distAt} end={end} fill={PALE} stroke={C.ink} sw={7} />
    <Label x={200} y={500} rot={-90} start={speedAt} end={end} color={GRN} weight={900}>speed</Label>
    <Label x={520} y={702} start={hoursAt} end={end} color={VIO} weight={900}>hours</Label>
    <Label x={520} y={505} start={distAt} end={end} color={C.muted} weight={900}>distance</Label>
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const faster = wd(scene, 0, 'faster');
  return (
    <>
      <Road cx={960} cy={520} scale={1} streak={faster} />
      <ClueBadge x={260} y={730} kind="fast" start={wd(scene, 0, 'hour', 1)} size={60} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 5, 'one'), wd(scene, 5, 'two'), wd(scene, 5, 'two', 1), wd(scene, 5, 'two', 2), wd(scene, 5, 'three')];
  return (
    <>
      <Road cx={960} cy={520 - 335 * k} scale={1 - 0.58 * k} start={-100} />
      <QCard y={290} w={1800} sz={50} m1={at(scene, 2)} m2={at(scene, 3)} m3={at(scene, 4)} />
      <ChoiceRow x={60} y={560} size={54} pulses={pulses} />
      <Chip x={60} y={160} start={wd(scene, 1, 'road')} color={VIO} soft size={52}>Road trip</Chip>
      <ClueBadge x={60} y={690} kind="fast" start={wd(scene, 2, 'one')} />
      <ClueBadge x={1000} y={690} kind="slow" start={wd(scene, 3, 'one')} size={54} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={130} />
    <ChoiceRow x={60} y={395} size={48} />
    <Chip x={100} y={540} start={wd(scene, 0, 'speed')} color={GRN} soft size={56}>usual speed = ?</Chip>
    <Chip x={800} y={540} start={wd(scene, 0, 'hours')} color={VIO} soft size={56}>usual hours = ?</Chip>
    <Chip x={100} y={680} start={wd(scene, 1, 'distance')} color={AMB} size={60}>distance = ? km</Chip>
    <Label x={800} y={692} center={false} size={52} color={C.muted} start={wd(scene, 1, 'same')}>same road every time</Label>
  </>
);

const Pause: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    {variant ? (
      <>
        <Road cx={640} cy={440} scale={0.82} bus start={-100} />
        <Label x={640} y={150} start={0} size={56} color={C.ink} weight={900}>How long is the bus ride?</Label>
        <ClueBadge x={60} y={590} kind="fast" start={-100} size={52} />
        <ClueBadge x={60} y={700} kind="bus" start={-100} size={52} />
      </>
    ) : (
      <>
        <QCard w={1240} sz={48} y={140} />
        <ChoiceRow x={60} y={490} size={48} />
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Try1: SceneComponent = ({ scene }) => <Pause scene={scene} />;
const Try2: SceneComponent = ({ scene }) => <Pause scene={scene} variant />;

// ---------- solution 1: picture ----------
const Picture: SceneComponent = ({ scene }) => {
  const end = wd(scene, 2, 'area') + 24;
  return (
    <>
      <EqSplit x={980} y={190} size={64} parts={[[T`\text{distance} =`, wd(scene, 0, 'distance')], [sp, wd(scene, 0, 'speed')], [T`\times`, wd(scene, 0, 'times')], [hr, wd(scene, 0, 'time')]]} />
      <Usual start={at(scene, 1)} speedAt={at(scene, 1)} hoursAt={wd(scene, 1, 'hours')} distAt={wd(scene, 1, 'area')} />
      {/* L3: two ghost outlines, then fade back */}
      <Box x0={RX0} y0={320} x1={730} y1={RY1} start={wd(scene, 2, 'three')} end={end} stroke={GRN} sw={6} dash />
      <Box x0={RX0} y0={440} x1={870} y1={RY1} start={wd(scene, 2, 'trips')} end={end} stroke={AMB} sw={6} dash />
      <Label x={740} y={322} center={false} size={48} color={GRN} start={wd(scene, 2, 'all')} end={end}>same area</Label>
      <Label x={880} y={590} center={false} size={48} color={AMB} start={wd(scene, 2, 'cover')} end={end}>same area</Label>
      <Chip x={980} y={730} start={wd(scene, 2, 'three')} color={VIO} soft size={56}>3 trips, same road</Chip>
    </>
  );
};

// ---------- solution 1: fast trip ----------
const Fast: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const slide = wd(scene, 3, 'strips');
  const s = ease(f, slide, 30);
  const mix = (a: number, b: number) => a + (b - a) * s;
  return (
    <>
      <Usual />
      <Box x0={RX0} y0={320} x1={670} y1={RY1} start={wd(scene, 0, 'fast')} stroke={GRN} sw={8} grow />
      <Label x={190} y={335} start={wd(scene, 0, 'ten')} color={GRN} weight={900}>+10</Label>
      <Label x={725} y={704} start={wd(scene, 0, 'one')} color={RED} weight={900}>−1 h</Label>
      {/* lost strip (red) and gained strip (green): they slide side by side at L4 */}
      <Box x0={mix(670, 1000)} y0={mix(RY0, 380)} x1={mix(780, 1110)} y1={mix(RY1, 680)} start={wd(scene, 1, 'loses')} fill={REDF} stroke={RED} sw={4} />
      <Box x0={mix(RX0, 1230)} y0={mix(320, 500)} x1={mix(670, 1640)} y1={mix(380, 560)} start={wd(scene, 2, 'gains')} fill={GRNF} stroke={OK} sw={4} />
      <Label x={1170} y={466} start={wd(scene, 3, 'match')} size={72} weight={900}>=</Label>
      <Win from={L2} to={L4}>
        <Chip x={980} y={290} start={wd(scene, 1, 'loses')} color={RED} soft size={48}>lost strip</Chip>
        <EqSplit x={980} y={365} parts={[[T`1 \times`, wd(scene, 1, 'one')], [sp, wd(scene, 1, 'speed')], [T`=`, wd(scene, 1, `that's`)], [sp, wd(scene, 1, 'speed', 1)]]} />
      </Win>
      <Win from={L3} to={L4}>
        <Chip x={980} y={480} start={wd(scene, 2, 'gains')} color={OK} soft size={48}>gained strip</Chip>
        <EqSplit x={980} y={555} parts={[[T`10 \times (`, wd(scene, 2, 'ten')], [hr, wd(scene, 2, 'hours')], [T`- 1)`, wd(scene, 2, 'one')]]} />
      </Win>
      <EqSplit x={960} y={190} center size={56} parts={[[T`\text{speed} =`, wd(scene, 3, 'speed')], [T`10 \times (\text{hours} - 1)`, wd(scene, 3, 'ten')], [T`= 10 \times \text{hours} - 10`, wd(scene, 3, 'ten', 1)]]} />
    </>
  );
};

// ---------- clue pills ----------
const CluePill: React.FC<{ n: 1 | 2; y: number; tex: string; start?: number; hot?: [number, number] }> = ({ n, y, tex, start = 0, hot }) => {
  const f = useCurrentFrame();
  const glow = hot && f >= hot[0] && f < hot[1];
  return (
    <div style={{ position: 'absolute', left: 680, top: y, display: 'flex', alignItems: 'center', gap: 20, background: '#fff', border: `5px solid ${glow ? AMB : n === 1 ? GRN : VIO}`, borderRadius: 999, padding: '4px 36px', opacity: ease(f, start, 10), boxShadow: glow ? `0 0 28px ${AMB}` : '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
      <span style={{ fontSize: 48, fontWeight: 900, color: n === 1 ? GRN : VIO }}>Clue {n}</span>
      <Tex tex={tex} size={56} />
    </div>
  );
};
const CLUE1 = T`\text{speed} = 10 \times \text{hours} - 10`;
const CLUE2 = T`1.5 \times \text{speed} - 15 = 10 \times \text{hours}`;

// ---------- solution 1: slow trip ----------
const Slow: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  return (
    <>
      <CluePill n={1} y={130} tex={CLUE1} />
      <Win to={L4}>
        <Usual />
        <Box x0={RX0} y0={440} x1={930} y1={RY1} start={wd(scene, 0, 'slow')} stroke={AMB} sw={8} grow />
        <Label x={190} y={385} start={wd(scene, 0, 'ten')} color={AMB} weight={900}>−10</Label>
        <Label x={855} y={704} start={wd(scene, 0, 'one')} color={OK} weight={900}>+1.5 h</Label>
        <Box x0={RX0} y0={RY0} x1={RX1} y1={440} start={wd(scene, 1, 'loses')} fill={REDF} stroke={RED} sw={4} />
        <Box x0={RX1} y0={440} x1={930} y1={RY1} start={wd(scene, 2, 'gains')} fill={GRNF} stroke={OK} sw={4} />
        <Win from={L2} to={L3}>
          <Chip x={980} y={290} start={wd(scene, 1, 'loses')} color={RED} soft size={48}>lost strip</Chip>
          <EqSplit x={980} y={365} parts={[[T`10 \times`, wd(scene, 1, 'ten')], [hr, wd(scene, 1, 'hours')]]} />
        </Win>
        <Win from={L3} to={L4}>
          <Chip x={980} y={480} start={wd(scene, 2, 'gains')} color={OK} soft size={48}>gained strip</Chip>
          <EqSplit x={980} y={555} parts={[[T`1.5 \times (`, wd(scene, 2, 'half')], [sp, wd(scene, 2, 'speed')], [T`- 10)`, wd(scene, 2, 'speed') + 6]]} />
        </Win>
      </Win>
      <Win from={L4}>
        <EqSplit x={960} y={370} center size={56} parts={[[T`1.5 \times (\text{speed} - 10) =`, L4 + 4], [T`1.5 \times`, wd(scene, 3, 'one')], [sp, wd(scene, 3, 'speed')], [T`- 15`, wd(scene, 3, 'fifteen')]]} />
        <EqSplit x={960} y={500} center size={56} parts={[[T`1.5 \times \text{speed} - 15`, wd(scene, 3, 'it')], [T`= 10 \times`, wd(scene, 3, 'ten')], [hr, wd(scene, 3, 'hours')]]} />
      </Win>
    </>
  );
};

// ---------- solution 1: solve ----------
const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <CluePill n={1} y={130} tex={CLUE1} hot={[w(0, 'ten'), w(0, 'speed')]} />
      <CluePill n={2} y={240} tex={CLUE2} hot={[w(1, 'one'), w(1, 'equals')]} />
      {/* left: the equations */}
      <EqSplit x={60} y={350} parts={[[T`10 \times`, w(0, 'ten')], [hr, w(0, 'hours')], [T`=`, w(0, 'is')], [sp, w(0, 'speed')], [T`+ 10`, w(0, 'ten', 1)]]} />
      <EqSplit x={60} y={440} parts={[[T`1.5 \times`, w(1, 'one')], [sp, w(1, 'speed')], [T`- 15`, w(1, 'fifteen')], [T`=`, w(1, 'equals')], [sp, w(1, 'speed', 1)], [T`+ 10`, w(1, 'ten')]]} />
      <EqSplit x={60} y={530} parts={[[T`0.5 \times`, w(2, 'half')], [sp, w(2, 'speed')], [T`- 15`, w(2, 'fifteen')], [T`= 10`, w(2, 'ten')]]} />
      <EqSplit x={60} y={620} parts={[[T`0.5 \times`, w(2, 'half', 1)], [sp, w(2, 'speed', 1)], [T`= 25`, w(2, 'twenty-five')]]} lastColor={GRN} />
      {/* right: speed, hours, distance */}
      <div style={{ position: 'absolute', left: 985, top: 368, width: 600, height: 100, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${OK}`, opacity: ease(f, w(3, 'fifty'), 8) }} />
      <EqSplit x={1010} y={380} parts={[[T`\text{speed} =`, w(3, 'speed')], [T`50 \text{ km/h}`, w(3, 'fifty')]]} lastColor={OK} />
      <EqSplit x={1010} y={490} parts={[[T`10 \times`, w(3, 'ten')], [hr, w(3, 'hours')], [T`= 60`, w(3, 'sixty')]]} />
      <EqSplit x={1010} y={590} parts={[[T`\text{hours} =`, w(3, 'trip')], [T`6`, w(3, 'six')]]} lastColor={VIO} />
      <EqSplit x={1010} y={690} size={56} parts={[[T`\text{distance} = 50 \times 6 =`, w(4, 'fifty')]]} />
      <AnswerBox x={1600} y={688} w={270} value="300 km" showAt={w(4, 'fifty') + 8} fillAt={w(5, 'three')} />
      <Confetti x={1735} y={735} start={end} seed={5} />
      <ChoiceRow x={60} y={745} size={48} start={L6} greenAt={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: test the choices ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 5), L7 = at(scene, 7);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const fail200 = w(4, 'fails');
  const ok300 = w(6, 'well');
  const lift200 = ease(f, at(scene, 1), 10);
  const lift300 = ease(f, L5, 10);
  const chips = CHOICES.map((c, i) => {
    const lift = i === 1 ? lift200 : i === 4 ? lift300 : 0;
    const bad = i === 1 && f >= fail200;
    const good = i === 4 && f >= ok300;
    return (
      <div key={i} style={{ background: good ? OK : C.card, color: good ? '#fff' : bad ? MET : C.ink, border: `4px solid ${good ? OK : bad ? RED : lift > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: 54, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `translateY(${-14 * lift}px)`, textDecoration: bad ? 'line-through' : 'none' }}>
        {c}{bad ? ' ✗' : good ? ' ✓' : ''}
      </div>
    );
  });
  return (
    <>
      <div style={{ position: 'absolute', left: 240, top: 125, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>{chips}</div>
      <Label x={960} y={250} start={w(0, 'test')} end={L7} size={56} weight={900}>Test the choices: pass BOTH clues</Label>
      {/* 200 */}
      <Win from={at(scene, 1)} to={L5}>
        <EqSplit x={100} y={340} parts={[[T`200 \div 40 =`, w(2, 'forty')], [T`5 \text{ h}`, w(2, 'five')]]} />
        <EqSplit x={100} y={430} parts={[[T`200 \div 50 =`, w(2, 'fifty')], [T`4 \text{ h}`, w(2, 'four')]]} />
        <EqSplit x={100} y={520} parts={[[T`200 \div 30 =`, w(3, 'thirty')], [T`6\dfrac{2}{3} \text{ h}`, w(3, 'six')]]} />
        <EqSplit x={100} y={680} size={56} parts={[[T`6\dfrac{2}{3} - 5 =`, w(4, `that's`)], [T`1\dfrac{2}{3} \text{ h}`, w(4, 'two')], [T`\ne 1.5 \text{ h}`, w(4, 'not')]]} />
        <Chip x={1180} y={340} start={w(3, 'clue')} color={OK} soft size={56}>clue 1 ✓</Chip>
        <Chip x={1180} y={440} start={fail200} color={RED} soft size={56}>clue 2 ✗</Chip>
      </Win>
      {/* 300 */}
      <Win from={L5} to={L7}>
        <EqSplit x={100} y={340} parts={[[T`300 \div 50 =`, w(5, 'fifty')], [T`6 \text{ h}`, w(5, 'six')]]} />
        <EqSplit x={100} y={430} parts={[[T`300 \div 60 =`, w(5, 'sixty')], [T`5 \text{ h}`, w(5, 'five')]]} />
        <EqSplit x={100} y={540} parts={[[T`300 \div 40 =`, w(6, 'forty')], [T`7.5 \text{ h}`, w(6, 'seven')]]} />
        <EqSplit x={100} y={650} parts={[[T`7.5 - 6 =`, w(6, 'one')], [T`1.5 \text{ h}`, w(6, 'half')]]} />
        <Chip x={1180} y={340} start={w(5, 'passes')} color={OK} soft size={56}>clue 1 ✓</Chip>
        <Chip x={1180} y={440} start={w(6, 'passes')} color={OK} soft size={56}>clue 2 ✓</Chip>
      </Win>
      {/* when to use it */}
      <Card x={260} y={330} w={1400} h={380} start={L7} color={VIO} />
      <Label x={960} y={370} start={L7 + 10} size={62} weight={900}>When to use it</Label>
      <Label x={960} y={480} start={w(7, 'choices')} size={56} weight={900} color={VIO}>Choices that divide nicely → test them</Label>
      <Label x={960} y={590} start={w(7, 'always')} size={56} weight={900} color={GRN}>Check BOTH clues</Label>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; start: number; dim: number; dimAt: number; value: string; children: React.ReactNode }> = ({ x, y, start, dim, dimAt, value, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10) * (1 - ease(f, dimAt, 10) * (1 - dim));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 350, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: o, transform: `scale(${0.96 + 0.04 * ease(f, start, 10)})` }}>
      <div style={{ position: 'absolute', left: 30, top: 14, background: RED, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 52, fontWeight: 900 }}>{value}</div>
      {children}
    </div>
  );
};
const In: React.FC<{ y: number; x?: number; start: number; color?: string; size?: number; children: React.ReactNode }> = ({ y, x = 30, start, color = C.ink, size = 48, children }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>{children}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3].map((i) => at(scene, i));
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  const dimAt = (i: number) => L[i + 1] ?? INF;
  const cx = [60, 980, 60, 980];
  const cy = [115, 115, 480, 480];
  const dimv = 0.45;
  return (
    <>
      {/* 200 */}
      <TrapCard x={cx[0]} y={cy[0]} start={w(0, 'two')} dim={dimv} dimAt={dimAt(0)} value="200">
        <In y={110} start={w(0, 'it', 1)} color={OK}>✓ passes clue 1</In>
        <In y={175} start={w(0, 'but')} color={RED}>✗ fails clue 2</In>
        <In y={250} start={w(0, 'feels')} color={C.muted}>feels right, but isn't</In>
      </TrapCard>
      {/* 250 */}
      <TrapCard x={cx[1]} y={cy[1]} start={w(1, 'two')} dim={dimv} dimAt={dimAt(1)} value="250">
        <div style={{ position: 'absolute', left: 30, top: 94 }}><EqSplit x={0} y={0} parts={[[T`50 \times`, w(1, 'fifty', 1)], [T`5 = 250`, w(1, 'five')]]} /></div>
        <In y={195} start={w(1, 'speed')} color={GRN}>50 = usual speed</In>
        <In y={255} start={w(1, 'five')} color={RED}>5 h = the fast trip's hours</In>
      </TrapCard>
      {/* 240 */}
      <TrapCard x={cx[2]} y={cy[2]} start={w(2, 'two')} dim={dimv} dimAt={dimAt(2)} value="240">
        <div style={{ position: 'absolute', left: 30, top: 94 }}><EqSplit x={0} y={0} parts={[[T`40 \times`, w(2, 'forty', 1)], [T`6 = 240`, w(2, 'six')]]} /></div>
        <In y={195} start={w(2, 'slow')} color={AMB}>40 = the slow speed</In>
        <In y={255} start={w(2, 'six')} color={RED}>6 h = the usual hours</In>
      </TrapCard>
      {/* 150 */}
      <TrapCard x={cx[3]} y={cy[3]} start={w(3, 'one')} dim={1} dimAt={INF} value="150">
        <div style={{ position: 'absolute', left: 30, top: 94 }}><EqSplit x={0} y={0} parts={[[T`0.5 \times \text{speed} =`, w(3, 'half')], [T`25`, w(3, 'twenty-five')]]} /></div>
        <In y={110} x={590} start={w(3, 'stopped')} color={AMB}>stopped!</In>
        <div style={{ position: 'absolute', left: 30, top: 205 }}><EqSplit x={0} y={0} parts={[[T`25 \times 6 =`, w(3, 'twenty-five')], [rc('150'), w(3, 'six')]]} /></div>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Road cx={960} cy={430} scale={1} bus start={wd(scene, 0, 'bus')} />
    <ClueBadge x={60} y={610} kind="fast" start={wd(scene, 0, 'one')} />
    <ClueBadge x={60} y={710} kind="bus" start={wd(scene, 1, 'two')} />
    <Label x={1150} y={120} size={56} color={GRN} weight={900} start={wd(scene, 1, 'how')}>How long is the bus ride?</Label>
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L4 = at(scene, 3);
  const end = lineEnd(scene, 4);
  const w = (i: number, word: string, nth = 0) => wd(scene, i, word, nth);
  return (
    <>
      <CluePill n={1} y={130} tex={CLUE1} start={w(0, 'speed')} />
      {/* L2: small schematic slow rectangle (not to scale) */}
      <Win from={L2} to={L4}>
        <Box x0={100} y0={330} x1={540} y1={600} start={L2} fill={PALE} stroke={C.ink} sw={6} />
        <Box x0={100} y0={420} x1={680} y1={600} start={L2} stroke={AMB} sw={7} />
        <Box x0={540} y0={420} x1={680} y1={600} start={w(1, 'gains')} fill={GRNF} stroke={OK} sw={4} />
        <Box x0={100} y0={330} x1={540} y1={420} start={w(1, 'gains')} fill={REDF} stroke={RED} sw={4} />
        <Label x={610} y={612} start={w(1, 'two')} color={OK} weight={900}>2 h</Label>
        <EqSplit x={760} y={330} parts={[[T`2 \times (`, w(1, 'two')], [sp, w(1, 'speed')], [T`- 10)`, w(1, 'tall')]]} />
        <EqSplit x={760} y={420} parts={[[T`= 2 \times`, w(1, 'two', 1)], [sp, w(1, 'speeds')], [T`- 20`, w(1, 'twenty')]]} />
        <EqSplit x={760} y={540} parts={[[T`2 \times \text{speed} - 20 =`, w(2, 'it')], [T`10 \times`, w(2, 'ten')], [hr, w(2, 'hours')]]} />
        <EqSplit x={760} y={630} parts={[[T`= \text{speed} + 10`, w(2, 'speed')]]} />
        <Label x={320} y={345} size={48} color={RED} weight={900} start={w(2, 'hours')}>10 × hours</Label>
        <EqSplit x={760} y={730} parts={[[T`\text{speed} = 10 + 20 =`, w(2, 'speed', 1)], [T`30 \text{ km/h}`, w(2, 'thirty')]]} lastColor={OK} />
      </Win>
      <Win from={L4}>
        <EqSplit x={160} y={360} parts={[[T`10 \times`, w(3, 'ten')], [hr, w(3, 'hours')], [T`= 40`, w(3, 'forty')]]} />
        <EqSplit x={160} y={470} parts={[[T`\text{hours} =`, w(3, 'takes')], [T`4`, w(3, 'four')]]} lastColor={VIO} />
        <EqSplit x={160} y={600} parts={[[T`\text{distance} = 30 \times 4 =`, w(3, 'thirty')]]} />
        <AnswerBox x={900} y={594} w={330} value="120 km" showAt={w(3, 'thirty') + 8} fillAt={w(4, 'one')} />
        <Confetti x={1065} y={640} start={end} seed={9} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L2 + 400}>
        <Box x0={160} y0={400} x1={620} y1={720} start={0} fill={PALE} stroke={C.ink} sw={7} />
        <Box x0={540} y0={400} x1={620} y1={720} start={wd(scene, 0, 'strip', 1)} fill={REDF} stroke={RED} sw={4} />
        <Box x0={160} y0={320} x1={540} y1={400} start={wd(scene, 0, 'strip')} fill={GRNF} stroke={OK} sw={4} />
        <Label x={350} y={256} start={wd(scene, 0, 'gain')} color={OK} weight={900}>gain</Label>
        <Label x={580} y={730} start={wd(scene, 0, 'lose')} color={RED} weight={900}>lose</Label>
        <Label x={1240} y={340} start={wd(scene, 0, 'same')} size={64} weight={900}>Same distance = same area</Label>
        <Label x={1240} y={460} start={wd(scene, 0, 'strip')} size={52} weight={800} color={C.muted}>the strip you gain</Label>
        <Label x={1240} y={540} start={wd(scene, 0, 'must')} size={52} weight={800} color={C.muted}>matches the strip you lose</Label>
      </Win>
      <SignOff start={at(scene, 1, 0.1)} text="Enjoy the ride!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-picture': Picture,
  'sol1-fast': Fast,
  'sol1-slow': Slow,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the road with the two clue badges. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Road Trip', <span key="u" style={{ color: RED }}>Length?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <svg width={660} height={260} viewBox={`0 0 ${RW} ${RH}`} style={{ position: 'absolute', left: 0, top: 110, overflow: 'visible' }}>
        <path d={`M${P[0][0]},${P[0][1]} C${P[1][0]},${P[1][1]} ${P[2][0]},${P[2][1]} ${P[3][0]},${P[3][1]}`} fill="none" stroke="#b6bdcc" strokeWidth={90} strokeLinecap="round" />
        <path d={`M${P[0][0]},${P[0][1]} C${P[1][0]},${P[1][1]} ${P[2][0]},${P[2][1]} ${P[3][0]},${P[3][1]}`} fill="none" stroke="#fff" strokeWidth={7} strokeDasharray="30 24" />
        <g transform={`translate(${bez(0.12)[0]},${bez(0.12)[1] - 30}) rotate(${bez(0.12)[2]}) scale(1.6)`}>
          <rect x={-60} y={-8} width={120} height={36} rx={14} fill={VIO} />
          <path d="M-34,-8 L-20,-34 L22,-34 L38,-8 Z" fill={VIO} />
          <circle cx={-32} cy={28} r={13} fill="#333" /><circle cx={32} cy={28} r={13} fill="#333" />
        </g>
        <g transform={`translate(${P[3][0] + 40},${P[3][1] - 30})`}>
          <rect x={0} y={-110} width={8} height={140} fill="#5b6478" />
          {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={8 + c * 26} y={-110 + r * 26} width={26} height={26} fill={(r + c) % 2 ? '#333' : '#fff'} stroke="#333" strokeWidth={2} />))}
        </g>
      </svg>
      <div style={{ position: 'absolute', left: 90, top: 0, background: '#fff', border: `6px solid ${C.line}`, borderRadius: 999, padding: '0 36px', fontSize: 64, fontWeight: 900 }}>? km</div>
      <div style={{ position: 'absolute', left: 0, top: 400, width: 650, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `6px solid ${GRN}`, color: GRN, borderRadius: 999, padding: '6px 10px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>+10 km/h → 1 h sooner</div>
      <div style={{ position: 'absolute', left: 0, top: 500, width: 650, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `6px solid ${AMB}`, color: AMB, borderRadius: 999, padding: '6px 10px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap' }}>−10 km/h → 1.5 h longer</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
