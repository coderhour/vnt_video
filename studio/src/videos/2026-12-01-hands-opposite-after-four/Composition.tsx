import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-hands-opposite-after-four';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // minute hand
const VIO = C.violet; // hour hand
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const TA = 240 / 11; // catch-up time
const TB = 600 / 11; // the answer
const TV = 300 / 11; // the variant's answer

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). `skip` = word within the phrase, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string, color?: string) => <span style={{ fontSize: 52, fontWeight: 800, color }}>{t}</span>;

// ---------- layout ----------
const CX = 380; // solution-scene clock
const CY = 390;
const CS = 0.66;
const RX = 820; // right column
const P = (cx: number, cy: number, s: number, r: number, deg: number) => ({ x: cx + s * r * Math.sin((deg * Math.PI) / 180), y: cy - s * r * Math.cos((deg * Math.PI) / 180) });

// ---------- the clock (clock coordinates: centre 0,0, radius 300, angles clockwise from the 12) ----------
const pt = (r: number, deg: number) => ({ x: r * Math.sin((deg * Math.PI) / 180), y: -r * Math.cos((deg * Math.PI) / 180) });
const sector = (a1: number, a2: number, r: number) => {
  const size = (((a2 - a1) % 360) + 360) % 360;
  if (size < 0.5) return '';
  const p1 = pt(r, a1);
  const p2 = pt(r, a2);
  return `M0 0 L${p1.x} ${p1.y} A${r} ${r} 0 ${size > 180 ? 1 : 0} 1 ${p2.x} ${p2.y} Z`;
};
const arcPath = (a1: number, a2: number, r: number) => {
  const p1 = pt(r, a1);
  const p2 = pt(r, a2);
  return `M${p1.x} ${p1.y} A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${p2.x} ${p2.y}`;
};
/** Arrow head at angle `deg` on a circle of radius r, pointing clockwise. */
const Head: React.FC<{ r: number; deg: number; color: string; w?: number }> = ({ r, deg, color, w = 12 }) => {
  const a = (deg * Math.PI) / 180;
  const tip = pt(r, deg);
  const tx = Math.cos(a), ty = Math.sin(a); // tangent
  const nx = -ty, ny = tx; // normal
  const b1 = { x: tip.x - 40 * tx + 24 * nx, y: tip.y - 40 * ty + 24 * ny };
  const b2 = { x: tip.x - 40 * tx - 24 * nx, y: tip.y - 40 * ty - 24 * ny };
  return <path d={`M${b1.x} ${b1.y} L${tip.x} ${tip.y} L${b2.x} ${b2.y}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
};

/** The clock face + hands, in clock coordinates. t = minutes after hr:00 (both hands driven by t). */
const ClockG: React.FC<{ hr: number; t: number; mini?: boolean; glow?: Record<number, number> }> = ({ hr, t, mini = false, glow = {} }) => {
  const m = 6 * t;
  const h = 30 * hr + t / 2;
  const mp = pt(205, m);
  const hp = pt(140, h);
  const k = mini ? 1.7 : 1;
  return (
    <>
      <circle r={300} fill="#fff" stroke="#b9bfce" strokeWidth={8} />
      {!mini && Array.from({ length: 60 }, (_, i) => {
        const a = pt(298, i * 6), b = pt(i % 5 === 0 ? 270 : 288, i * 6);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={i % 5 === 0 ? '#8d9ab3' : '#c4c9d6'} strokeWidth={i % 5 === 0 ? 7 : 3} strokeLinecap="round" />;
      })}
      {mini && Array.from({ length: 12 }, (_, i) => {
        const a = pt(298, i * 30), b = pt(250, i * 30);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#8d9ab3" strokeWidth={14} strokeLinecap="round" />;
      })}
      <line x1={0} y1={0} x2={hp.x} y2={hp.y} stroke={VIO} strokeWidth={18 * k} strokeLinecap="round" />
      <line x1={0} y1={0} x2={mp.x} y2={mp.y} stroke={GRN} strokeWidth={12 * k} strokeLinecap="round" />
      <circle r={18 * (mini ? 1.4 : 1)} fill={C.ink} />
      {!mini && Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const p = pt(232, n * 30);
        const g = glow[n] ?? 0;
        return (
          <g key={n}>
            {g > 0.02 && <circle cx={p.x} cy={p.y} r={40} fill={AMB} opacity={0.35 * g} stroke={AMB} strokeWidth={5} />}
            <text x={p.x} y={p.y} fontSize={56} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={g > 0.5 ? '#b36b00' : C.ink} stroke="#fff" strokeWidth={9} paintOrder="stroke">{n}</text>
          </g>
        );
      })}
    </>
  );
};

const Clock: React.FC<{ cx: number; cy: number; s: number; hr?: number; t?: number; mini?: boolean; opacity?: number; glow?: Record<number, number>; children?: React.ReactNode }> = ({
  cx, cy, s, hr = 4, t = 0, mini = false, opacity = 1, glow = {}, children,
}) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <ClockG hr={hr} t={t} mini={mini} glow={glow} />
      {children}
    </g>
  </svg>
);

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, textAlign: center && w ? 'center' : 'left', fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string; fill?: string }> = ({ x, y, w, h, start, end = INF, color = RED, fill = '#fff' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = RX, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 10) }}>
      How many minutes after {mk(m1, '4:00')} do the hour hand and the minute hand of a clock {mk(m2, 'first')} point in {mk(m3, 'exactly opposite directions')}?
    </div>
  );
};
const CHS = [T`\dfrac{240}{11}`, T`\dfrac{360}{11}`, T`\dfrac{600}{13}`, T`\dfrac{600}{11}`, T`\dfrac{720}{13}`];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; reds?: number[] }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 10) }}>
      {CHS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 56, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};
const CHY = 688; // choice row in clock scenes

// ---------- intro ----------
const ARC_R = 340;
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tq = wf(scene, 0, 'tariq');
  const half = wf(scene, 0, 'half a turn');
  const trap = wf(scene, 0, "that's the trap");
  const p = ease(f, half, 36);
  const flash = Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - trap) / 20))));
  const op = (1 - 0.6 * ease(f, trap + 18, 14));
  const th = 180 * p;
  const arc = th > 1 ? arcPath(0, th, ARC_R) : '';
  return (
    <>
      <Clock cx={960} cy={450} s={1} opacity={ease(f, 0, 8)}>
        {arc && <path d={arc} stroke={RED} strokeWidth={12 + 8 * flash} strokeDasharray="26 18" strokeLinecap="round" fill="none" opacity={op} />}
      </Clock>
      {f >= tq && (
        <div style={{ position: 'absolute', left: 1250, top: 130, opacity: ease(f, tq, 8), transform: `scale(${pop(f, tq)})`, transformOrigin: '0 100%', background: '#fff', border: `5px solid ${C.line}`, borderRadius: 36, padding: '6px 34px', fontSize: 56, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
          Tariq
          <div style={{ position: 'absolute', left: 24, bottom: -20, width: 30, height: 30, background: '#fff', borderRight: `5px solid ${C.line}`, borderBottom: `5px solid ${C.line}`, transform: 'rotate(45deg)' }} />
        </div>
      )}
      {f >= half + 10 && (
        <div style={{ position: 'absolute', left: 1340, top: 410, opacity: ease(f, half + 10, 10) * op, transform: `scale(${(0.9 + 0.1 * ease(f, half + 10, 12)) * (1 + 0.12 * flash)})`, transformOrigin: '0 50%', background: '#fff', border: `5px solid ${RED}`, color: RED, borderRadius: 999, padding: '4px 34px', fontSize: 72, fontWeight: 900 }}>½ turn?</div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [16, 86, 159, 224, 279].map((d) => at(scene, 3) + d);
  return (
    <>
      <Clock cx={960 - (960 - CX) * k} cy={450 - (450 - CY) * k} s={1 - 0.3 * k} />
      <QCard w={1060} sz={50} m1={wf(scene, 1, 'four')} m2={wf(scene, 2, 'first')} m3={wf(scene, 2, 'exactly')} />
      <Chip x={CX} y={596} center start={wf(scene, 1, 'four')} color={GRN} soft size={52}>4:00</Chip>
      <ChoiceRow x={140} y={CHY} start={4} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const LineIcon: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <circle cx={x} cy={y} r={60} fill="#fff" stroke="#b9bfce" strokeWidth={6} />
      <line x1={x} y1={y - 44} x2={x} y2={y + 44} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
      <circle cx={x} cy={y} r={7} fill={C.ink} />
    </svg>
  );
};
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={CX} cy={CY} s={CS} />
    <Chip x={CX} y={596} center start={0} color={GRN} soft size={52}>4:00</Chip>
    <LineIcon x={705} y={300} start={wf(scene, 0, 'one straight line')} />
    <Label x={RX} y={150} start={0} center={false} size={60} weight={900} color={GRN}>What we know</Label>
    <Label x={RX} y={250} start={wf(scene, 0, 'opposite')} center={false} w={1060} size={54}>Opposite = one straight line through the center</Label>
    <Label x={RX} y={410} start={wf(scene, 1, 'the very first')} center={false} w={1060} size={54}>the <span style={{ color: VIO }}>FIRST</span> time after 4:00</Label>
    <ChoiceRow x={140} y={CHY} start={0} />
  </>
);

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={250} cy={390} s={0.55} />
    <QCard x={470} y={150} w={880} sz={50} />
    <ChoiceRow x={60} y={CHY} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: the two hands ----------
const SolHands: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const a0 = w(0, 'clockwise');
  const sweep = 82 * ease(f, a0, 34);
  const arrowOn = f >= a0;
  const arrowEnd = L2;
  const hourArc = w(1, 'hour hand');
  const l0 = P(CX, CY, CS, 340, 0);
  const l120 = P(CX, CY, CS, 345, 120);
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS}>
        {arrowOn && f < arrowEnd && (
          <g opacity={1 - ease(f, arrowEnd - 7, 7)}>
            <path d={arcPath(2, 2 + sweep, 335)} stroke={GRN} strokeWidth={14} fill="none" strokeLinecap="round" />
            <Head r={335} deg={2 + sweep} color={GRN} w={14} />
          </g>
        )}
        {f >= hourArc && <path d={arcPath(0, 120, 150)} stroke={VIO} strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.35 * ease(f, hourArc, 14) * (1 - ease(f, L3 - 7, 7))} />}
      </Clock>
      <Chip x={CX} y={596} center start={0} color={GRN} soft size={52}>4:00</Chip>
      <Label x={RX} y={170} start={a0} end={L2} center={false} size={58}>angles from 12, clockwise</Label>
      <Label x={l0.x} y={l0.y - 30} start={w(1, 'zero')} end={L3} size={54} color={GRN} weight={900}>0°</Label>
      <Label x={l120.x + 50} y={l120.y - 30} start={w(1, 'one hundred twenty')} end={L3} size={54} color={VIO} weight={900}>120°</Label>
      {/* L2 rows */}
      <EqSplit x={RX} y={190} end={L3} parts={[[W('minute hand at', GRN), w(1, 'minute')], [T`0^\circ`, w(1, 'zero')]]} />
      <EqSplit x={RX} y={310} end={L3} parts={[[W('hour hand at', VIO), w(1, 'hour', 0, 0)], [T`120^\circ`, w(1, 'one hundred twenty')]]} />
      {/* L3 rows */}
      <EqSplit x={RX} y={190} end={L4} parts={[[W('minute:', GRN), w(2, 'minute')], [T`6^\circ`, w(2, 'six')], [W('per min'), w(2, 'per')]]} />
      <EqSplit x={RX} y={290} end={L4} parts={[[W('hour:', VIO), w(2, 'hour', 0, 0)], [T`\dfrac{1}{2}`, w(2, 'one')], [W('° per min'), w(2, 'a degree', 1)]]} />
      {/* L4 rows */}
      <EqSplit x={RX} y={190} size={72} parts={[[W('minute:', GRN), w(3, 'minute')], [T`6t`, w(3, 'six')]]} />
      <EqSplit x={RX} y={310} size={72} parts={[[W('hour:', VIO), w(3, 'hour', 0, 0)], [T`120`, w(3, 'one hundred twenty')], [T`+ \dfrac{t}{2}`, w(3, 'plus')]]} />
    </>
  );
};

// ---------- solution 1: solve ----------
const SolSolve: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const gAt = w(5, 'eleven');
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} />
      <Chip x={CX} y={596} center start={0} color={GRN} soft size={52}>4:00</Chip>
      <EqSplit x={RX} y={150} size={64} end={L3} parts={[[W('opposite: one hand is'), w(0, 'opposite')], [T`180^\circ`, w(0, 'one hundred eighty')], [W('ahead'), w(0, 'ahead')]]} />
      <EqSplit x={RX} y={250} size={64} end={L3} parts={[[W('hour hand: only'), w(1, 'the')], [T`120^\circ`, w(1, 'one hundred twenty')], [W('ahead, and slower'), w(1, 'ahead')]]} />
      <EqSplit x={RX} y={350} size={64} end={L3} parts={[[W('→ the minute hand must get ahead', GRN), w(1, 'so')]]} />
      <EqSplit x={RX} y={95} size={56} parts={[[T`6t =`, w(2, 'six')], [T`120`, w(2, 'one hundred twenty')], [T`+ \dfrac{t}{2}`, w(2, 'plus', 0, 0, 0)], [T`{}+ 180`, w(2, 'plus', 0, 0, 1)]]} />
      <EqSplit x={RX} y={235} size={56} parts={[[T`6t - \dfrac{t}{2} = 120 + 180`, w(3, 'take', 0, 6)]]} />
      <EqSplit x={RX} y={375} size={56} parts={[[T`\dfrac{11t}{2} =`, w(3, 'eleven')], [T`300`, w(3, 'three hundred')]]} />
      <Chip x={1250} y={395} start={w(4, 'two')} end={w(5, 'six')} color={GRN} soft size={50}><Tex tex={T`\times \dfrac{2}{11}`} size={56} color={GRN} /><span style={{ fontSize: 48 }}>both sides</span></Chip>
      <Box x={RX - 30} y={522} w={690} h={156} start={w(5, 'six')} color={OK} />
      <EqSplit x={RX} y={534} size={56} lastColor={OK} parts={[[T`t = \dfrac{600}{11}`, w(5, 'six')]]} />
      <ChoiceRow x={140} y={CHY} greenAt={gAt} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 1: check ----------
const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const t = TB * ease(f, L2 + 12, 66);
  const g11 = ease(f, w(1, 'eleven'), 10);
  const g5 = ease(f, w(1, 'five'), 10);
  const sAt = w(1, 'straight');
  const lineOp = ease(f, sAt, 12);
  const m = pt(255, 6 * TB);
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} t={t} glow={{ 11: g11, 5: g5 }}>
        {f >= sAt && <line x1={-m.x * 0.9} y1={-m.y * 0.9} x2={m.x * 1.02} y2={m.y * 1.02} stroke={OK} strokeWidth={9} strokeDasharray="20 14" strokeLinecap="round" opacity={lineOp} />}
      </Clock>
      <EqSplit x={RX} y={140} size={72} parts={[[T`\dfrac{600}{11} <`, w(0, 'just')], [T`55`, w(0, 'fifty-five')]]} />
      <Chip x={RX} y={350} start={w(0, 'fifty-five')} color={GRN} soft size={52}>54 minutes and a bit: just under 55</Chip>
      <Label x={RX} y={480} start={sAt} center={false} size={56} color={OK} weight={900}>a straight line through the center</Label>
      <ChoiceRow x={140} y={CHY} greenAt={0} />
    </>
  );
};

// ---------- solution 2: catch up, then pull away ----------
const BAR_X0 = 860, BAR_X1 = 1820, BAR_Y = 705;
const barPx = (deg: number) => BAR_X0 + (deg / 300) * (BAR_X1 - BAR_X0);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 0), L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const t1 = TA * ease(f, L3 + 37, 113);
  const t2 = (TB - TA) * ease(f, L5 + 34, 190);
  const t = t1 + t2;
  const d = 120 - 5.5 * t; // hour minus minute
  const gapOn = w(0, 'gap');
  const wedgeOp = ease(f, gapOn, 12);
  const hourA = 120 + t / 2, minA = 6 * t;
  const wedge = d >= 0 ? sector(minA, hourA, 170) : sector(hourA, minA, 170);
  const gain = 5.5 * t;
  const mid = d >= 0 ? (minA + hourA) / 2 : (hourA + minA) / 2;
  const lbl = P(CX, CY, CS, 105, mid);
  const barOn = L3;
  const stage1 = Math.min(gain, 120);
  const stage2 = Math.max(0, gain - 120);
  const rowEnd = L7;
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} t={t}>
        {wedge && <path d={wedge} fill={VIO} opacity={0.3 * wedgeOp * (1 - ease(f, L6, 10))} />}
      </Clock>
      <Chip x={CX} y={596} center start={0} end={at(scene, 2)} color={GRN} soft size={52}>4:00</Chip>
      {Math.abs(d) > 40 && <Label x={lbl.x} y={lbl.y - 28} start={gapOn} end={L6} size={50} color={VIO} weight={900}>gap</Label>}
      <EqSplit x={RX} y={100} size={56} end={rowEnd} parts={[[T`6 - \dfrac{1}{2} = \dfrac{11}{2}`, w(1, 'six')], [W('° gain per minute'), w(1, 'gains')]]} />
      <EqSplit x={RX} y={255} size={56} end={L6} parts={[[T`120 \div \dfrac{11}{2} =`, w(3, 'one hundred twenty')], [T`\dfrac{240}{11}`, w(3, 'two hundred forty')]]} lastColor={AMB} />
      <EqSplit x={RX} y={410} size={56} end={L6} parts={[[T`180 \div \dfrac{11}{2} =`, w(4, 'one hundred eighty')], [T`\dfrac{360}{11}`, w(4, 'three hundred sixty')]]} lastColor={OK} />
      <EqSplit x={RX} y={255} size={56} end={rowEnd} parts={[[T`240 + 360 = 600`, w(5, 'two hundred forty')]]} />
      <EqSplit x={RX} y={410} size={56} end={rowEnd} parts={[[T`\dfrac{240}{11} + \dfrac{360}{11} =`, w(5, 'two hundred forty')], [T`\dfrac{600}{11}`, w(5, 'six hundred', 0, 0, 1)]]} lastColor={OK} />
      <Chip x={1640} y={435} start={w(5, 'again')} end={rowEnd} color={OK} size={56}>✓</Chip>
      <Chip x={RX} y={575} start={L3 + 4} end={L5} color={AMB} size={50}>Stage 1: catch up</Chip>
      <Chip x={RX} y={575} start={L5 + 4} end={rowEnd} color={OK} size={50}>Stage 2: pull away</Chip>
      {/* the gap bar */}
      {f >= barOn && f < rowEnd && (
        <div style={{ position: 'absolute', inset: 0, opacity: ease(f, barOn, 10) * (1 - ease(f, rowEnd - 7, 7)) }}>
          <div style={{ position: 'absolute', left: BAR_X0, top: BAR_Y, width: BAR_X1 - BAR_X0, height: 40, borderRadius: 20, background: '#e3e6ee' }} />
          <div style={{ position: 'absolute', left: BAR_X0, top: BAR_Y, width: (stage1 / 300) * (BAR_X1 - BAR_X0), height: 40, borderRadius: 20, background: AMB }} />
          {stage2 > 0 && <div style={{ position: 'absolute', left: barPx(120), top: BAR_Y, width: (stage2 / 300) * (BAR_X1 - BAR_X0), height: 40, background: OK, borderRadius: '0 20px 20px 0' }} />}
          <div style={{ position: 'absolute', left: BAR_X0 - 40, top: BAR_Y + 48, width: 80, textAlign: 'center', fontSize: 48, fontWeight: 900 }}>0°</div>
          {f >= w(2, 'one hundred twenty') && <div style={{ position: 'absolute', left: barPx(120) - 60, top: BAR_Y + 48, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 900, color: AMB, opacity: ease(f, w(2, 'one hundred twenty'), 8) }}>120°</div>}
          {f >= w(4, 'one hundred eighty') && <div style={{ position: 'absolute', left: barPx(210) - 60, top: BAR_Y + 48, width: 120, textAlign: 'center', fontSize: 48, fontWeight: 900, color: OK, opacity: ease(f, w(4, 'one hundred eighty'), 8) }}>+180°</div>}
          <div style={{ position: 'absolute', left: BAR_X0, top: BAR_Y - 58, fontSize: 48, fontWeight: 800, color: C.muted }}>gain so far</div>
        </div>
      )}
      {/* L7 card */}
      <Box x={RX + 100} y={230} w={880} h={280} start={L7 + 6} color={GRN} />
      <Label x={RX + 540} y={290} start={L7 + 10} size={72} weight={900} color={GRN}>Chasing hands?</Label>
      <Label x={RX + 540} y={400} start={w(6, 'gap')} size={84} weight={900}>gap ÷ gain</Label>
    </>
  );
};

// ---------- traps ----------
const CARD_Y = 266, CARD_H = 575;
const CX_ = { A: 45, B: 445, C: 935, E: 1495 };
const CW_ = { A: 380, B: 470, C: 540, E: 380 };
const Letter: React.FC<{ x: number; y: number; start: number; end?: number; children: string }> = ({ x, y, start, end = INF, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 66, height: 66, borderRadius: '50%', background: RED, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>{children}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L9 = at(scene, 8);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const E9 = L9;
  type K = 'A' | 'B' | 'C' | 'E';
  const x0 = (k: K) => CX_[k] + 26;
  const head = (k: K, tex: string, lStart: number, vStart: number) => (
    <>
      <Box x={CX_[k]} y={CARD_Y} w={CW_[k]} h={CARD_H} start={lStart} end={E9} />
      <Letter x={x0(k)} y={CARD_Y + 34} start={lStart + 4} end={E9}>{k}</Letter>
      <EqSplit x={x0(k) + 84} y={CARD_Y + 20} size={56} end={E9} lastColor={RED} parts={[[tex, vStart]]} />
    </>
  );
  const row = (k: K, y: number, tex: string, start: number) => <EqSplit x={x0(k)} y={CARD_Y + y} size={56} end={E9} parts={[[tex, start]]} />;
  const note = (k: K, y: number, start: number, text: React.ReactNode, color = RED, wd = CW_[k] - 50) => (
    <Label x={x0(k)} y={CARD_Y + y} start={start} end={E9} center={false} w={wd} size={50} color={color}>{text}</Label>
  );
  const mini = (cx: number, cy: number, sc: number, start: number, t: number, extra?: React.ReactNode) => f >= start && (
    <Clock cx={cx} cy={cy} s={sc} mini t={t} opacity={ease(f, start, 10) * (1 - ease(f, E9 - 7, 7))}>{extra}</Clock>
  );
  const arrows = (
    <>
      <path d={arcPath(10, 105, 345)} stroke={GRN} strokeWidth={26} fill="none" strokeLinecap="round" />
      <Head r={345} deg={105} color={GRN} w={26} />
      <path d={arcPath(125, 170, 345)} stroke={VIO} strokeWidth={26} fill="none" strokeLinecap="round" />
      <Head r={345} deg={170} color={VIO} w={26} />
    </>
  );
  return (
    <>
      <ChoiceRow x={400} y={104} greenAt={0} />
      {/* B (Tariq) */}
      {head('B', T`\dfrac{360}{11}`, w(0, "tariq's"), w(0, 'three hundred sixty'))}
      <Chip x={x0('B') + 250} y={CARD_Y + 45} start={w(0, "tariq's")} end={E9} color={RED} soft size={50}>Tariq</Chip>
      {row('B', 170, T`180 \div \dfrac{11}{2}`, w(1, 'one hundred eighty'))}
      <Chip x={x0('B')} y={CARD_Y + 320} start={w(1, 'forgets')} end={E9} color={RED} soft size={52}>+ 120 ?</Chip>
      {note('B', 420, w(1, 'one hundred twenty'), 'forgot the 120° head start')}
      {/* A */}
      {head('A', T`\dfrac{240}{11}`, w(2, 'choice'), w(2, 'two hundred forty'))}
      {row('A', 170, T`120 \div \dfrac{11}{2}`, w(2, 'only'))}
      {mini(CX_.A + CW_.A / 2, CARD_Y + 355, 0.25, w(3, 'overlap'), TA)}
      {note('A', 440, w(3, 'same way'), 'same way, not opposite')}
      {/* C */}
      {head('C', T`\dfrac{600}{13}`, w(4, 'choice'), w(4, 'six hundred'))}
      {row('C', 170, T`6 + \dfrac{1}{2} = \dfrac{13}{2}`, w(4, 'adds'))}
      {row('C', 300, T`300 \div \dfrac{13}{2}`, w(4, 'three hundred'))}
      {mini(CX_.C + 440, CARD_Y + 250, 0.24, w(5, 'but'), 0, f >= w(5, 'the') + 30 ? arrows : undefined)}
      {note('C', 450, w(5, 'subtract'), 'chasing → subtract the speeds', RED, 480)}
      {/* E */}
      {head('E', T`\dfrac{720}{13}`, w(6, 'choice'), w(6, 'seven hundred'))}
      <Chip x={x0('E')} y={CARD_Y + 170} start={w(6, 'too')} end={E9} color={RED} size={52}>too late</Chip>
      {note('E', 265, w(7, "that's"), "what you'd get if…", C.muted)}
      {row('E', 390, T`360 \div \dfrac{13}{2}`, w(7, 'three hundred sixty'))}
      {/* L9 */}
      <EqSplit x={960} y={280} size={72} center parts={[[T`\dfrac{720}{13} > 55`, w(8, 'fifty-five')]]} lastColor={RED} />
      <EqSplit x={960} y={500} size={72} center parts={[[T`\dfrac{600}{11} < 55`, w(8, 'before')]]} lastColor={OK} />
    </>
  );
};

// ---------- variant ----------
const RightAngle: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <path d={`M${x} ${y - 60} L${x} ${y + 40} L${x + 100} ${y + 40}`} stroke={GRN} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${x} ${y + 4} L${x + 36} ${y + 4} L${x + 36} ${y + 40}`} stroke={GRN} strokeWidth={8} fill="none" />
    </svg>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={CX} cy={CY} s={CS} hr={2} />
    <Chip x={CX} y={596} center start={wf(scene, 0, 'two')} color={GRN} soft size={52}>2:00</Chip>
    <Box x={RX} y={170} w={1060} h={210} start={at(scene, 1)} color={VIO} />
    <Label x={RX + 40} y={190} start={at(scene, 1)} center={false} w={980} size={56} weight={800}>How many minutes after 2:00 do the hands first make a right angle?</Label>
    <RightAngle x={RX + 100} y={440} start={wf(scene, 1, 'right')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={250} cy={390} s={0.55} hr={2} />
    <Box x={470} y={150} w={900} h={270} start={0} color={VIO} />
    <Label x={510} y={175} start={0} center={false} w={820} size={56}>How many minutes after 2:00 do the hands first make a right angle?</Label>
    <RightAngle x={560} y={470} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ans = w(4, 'three hundred');
  const t = TV * ease(f, ans - 60, 60);
  const done = ease(f, ans, 10);
  const end = lineEnd(scene, 4);
  const arcOn = w(0, 'sixty');
  const lbl = P(CX, CY, CS, 345, 30);
  const m = 6 * TV, h = 60 + TV / 2;
  const u = pt(60, m), v = pt(60, h);
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} hr={2} t={t}>
        {f < L4 && f >= arcOn && <path d={arcPath(0, 60, 150)} stroke={VIO} strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.4 * ease(f, arcOn, 14)} />}
        {done > 0.01 && <path d={`M0 0 L${u.x} ${u.y} L${u.x + v.x} ${u.y + v.y} L${v.x} ${v.y} Z`} fill={OK} fillOpacity={0.35} stroke={OK} strokeWidth={8} opacity={done} />}
      </Clock>
      <Chip x={CX} y={596} center start={0} color={GRN} soft size={52}>2:00</Chip>
      <Label x={lbl.x + 30} y={lbl.y - 30} start={arcOn} end={L4} size={54} color={VIO} weight={900}>60°</Label>
      <EqSplit x={RX} y={150} size={64} parts={[[W('hour hand is', VIO), w(0, 'the')], [T`60^\circ`, w(0, 'sixty')], [W('ahead', VIO), w(0, 'ahead')]]} />
      <EqSplit x={RX} y={270} size={76} parts={[[T`60`, w(1, 'sixty')], [T`{}+ 90`, w(1, 'ninety')], [T`{}= 150`, w(1, 'one hundred fifty')]]} />
      <Label x={RX} y={375} start={w(1, 'catch')} center={false} size={50} color={C.muted}>catch up, then 90° ahead</Label>
      <Box x={RX - 30} y={480} w={1000} h={220} start={ans} color={OK} />
      <EqSplit x={RX} y={505} size={72} lastColor={OK} parts={[[T`150 \div \dfrac{11}{2}`, w(2, 'divide')], [T`= \dfrac{300}{11}`, ans]]} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const f = useCurrentFrame();
  const c1 = wf(scene, 0, 'to'), c2 = wf(scene, 1, 'then');
  return (
    <>
      <Box x={150} y={170} w={1620} h={230} start={c1} end={L3 + 400} color={GRN} />
      <Label x={960} y={190} start={c1} end={L3 + 400} size={56} weight={800} color={C.muted}>To get ahead by a gap:</Label>
      <div style={{ position: 'absolute', left: 0, top: 270, width: 1920, textAlign: 'center', fontSize: 72, fontWeight: 900, opacity: ease(f, wf(scene, 0, 'gain'), 10) * (1 - ease(f, L3 + 393, 7)) }}>
        <span style={{ color: GRN }}>degrees to gain</span> = <span style={{ color: AMB }}>head start</span> + <span style={{ color: VIO }}>gap</span>
      </div>
      <Box x={150} y={450} w={1620} h={340} start={c2} end={L3 + 400} color={VIO} />
      <div style={{ position: 'absolute', left: 0, top: 470, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, fontSize: 72, fontWeight: 900, opacity: ease(f, c2, 10) * (1 - ease(f, L3 + 393, 7)) }}>
        <span>time = <span style={{ color: VIO }}>degrees to gain</span> ÷</span>
        <Tex tex={T`\dfrac{11}{2}`} size={80} />
      </div>
      <Label x={960} y={690} start={wf(scene, 1, 'degrees')} end={L3 + 400} size={52} weight={800} color={C.muted}>degrees per minute</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the chase!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-hands': SolHands,
  'sol1-solve': SolSolve,
  'sol1-check': SolCheck,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): Tariq's half-turn idea on the 4:00 clock. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Just', <span key="a" style={{ color: RED }}>Half a</span>, <span key="b" style={{ color: RED }}>Turn?</span>]}>
    <svg width={660} height={660} viewBox="-365 -365 730 730">
      <ClockG hr={4} t={0} />
      <path d={arcPath(0, 180, ARC_R)} stroke={RED} strokeWidth={22} strokeDasharray="40 26" strokeLinecap="round" fill="none" />
    </svg>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
