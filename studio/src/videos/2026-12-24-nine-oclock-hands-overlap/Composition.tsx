import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-nine-oclock-hands-overlap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // minute hand
const VIO = C.violet; // hour hand
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const ICE = '#7cc7ee';
const ICE_TEXT = '#1f7fb0';
const TA = 540 / 11; // the answer, minutes after 9:00
const TV = 600 / 11; // the variant's answer, minutes after 10:00

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). `skip` = word within the phrase, `nth` = which occurrence. Throws when the phrase is missing. */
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

/** The hour hand as ice: wide enough to show on both sides of a minute hand lying on top of it. */
const FrozenHand: React.FC<{ deg: number; k: number }> = ({ deg, k }) => {
  const e = pt(140, deg);
  return (
    <>
      <line x1={0} y1={0} x2={e.x} y2={e.y} stroke={ICE} strokeWidth={32 * k} strokeLinecap="round" />
      {[0, 60, 120].map((d) => {
        const a = pt(34 * k, deg + d);
        return <line key={d} x1={e.x + a.x} y1={e.y + a.y} x2={e.x - a.x} y2={e.y - a.y} stroke={ICE} strokeWidth={8 * k} strokeLinecap="round" />;
      })}
    </>
  );
};

/** The clock face + hands. t = minutes after hr:00 (minute hand 6t, hour hand 30·hr + t/2), both from one t.
 *  `hourT` lets the hour hand use another t (frozen = 0); `ice` 0..1 turns the hour hand to ice, `crack` 0..1 throws ice shards off the frozen place; `ghost` leaves the frozen hand at hr:00. */
const ClockG: React.FC<{ hr: number; t: number; hourT?: number; ice?: number; crack?: number; mini?: boolean; glow?: Record<number, number>; ghost?: boolean; under?: React.ReactNode }> = ({
  hr, t, hourT, ice = 0, crack = 0, mini = false, glow = {}, ghost = false, under,
}) => {
  const m = 6 * t;
  const h = 30 * hr + (hourT ?? t) / 2;
  const mp = pt(205, m);
  const hp = pt(140, h);
  const k = mini ? 1.7 : 1;
  return (
    <>
      <circle r={300} fill="#fff" stroke="#b9bfce" strokeWidth={8} />
      {under}
      {!mini && Array.from({ length: 60 }, (_, i) => {
        const a = pt(298, i * 6), b = pt(i % 5 === 0 ? 270 : 288, i * 6);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={i % 5 === 0 ? '#8d9ab3' : '#c4c9d6'} strokeWidth={i % 5 === 0 ? 7 : 3} strokeLinecap="round" />;
      })}
      {mini && Array.from({ length: 12 }, (_, i) => {
        const a = pt(298, i * 30), b = pt(250, i * 30);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#8d9ab3" strokeWidth={14} strokeLinecap="round" />;
      })}
      {ghost && <FrozenHand deg={30 * hr} k={k} />}
      {ice > 0.5 ? <FrozenHand deg={h} k={k} /> : <line x1={0} y1={0} x2={hp.x} y2={hp.y} stroke={VIO} strokeWidth={18 * k} strokeLinecap="round" />}
      <line x1={0} y1={0} x2={mp.x} y2={mp.y} stroke={GRN} strokeWidth={12 * k} strokeLinecap="round" />
      {crack > 0 && crack < 1 && [0, 60, 120, 180, 240, 300].map((d) => {
        const c = pt(100, 30 * hr), a = pt(28 + 60 * crack, d), b = pt(56 + 60 * crack, d);
        return <line key={d} x1={c.x + a.x} y1={c.y + a.y} x2={c.x + b.x} y2={c.y + b.y} stroke={ICE} strokeWidth={12} strokeLinecap="round" opacity={1 - crack} />;
      })}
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

type ClockProps = { cx: number; cy: number; s: number; hr?: number; t?: number; hourT?: number; ice?: number; crack?: number; mini?: boolean; opacity?: number; glow?: Record<number, number>; ghost?: boolean; under?: React.ReactNode; children?: React.ReactNode };
const Clock: React.FC<ClockProps> = ({ cx, cy, s, hr = 9, t = 0, hourT, ice, crack, mini = false, opacity = 1, glow = {}, ghost = false, under, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <ClockG hr={hr} t={t} hourT={hourT} ice={ice} crack={crack} mini={mini} glow={glow} ghost={ghost} under={under} />
      {children}
    </g>
  </svg>
);

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; start?: number; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, start = 0, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < Math.max(start, parts[0][1]) || f >= end) return null;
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; strike?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, strike = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, textAlign: center && w ? 'center' : 'left', fontSize: size, fontWeight: weight, color, textDecoration: strike ? 'line-through' : 'none', textDecorationThickness: 6, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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
      At some time {mk(m1, 'between 9:00 and 10:00')}, the hour hand and the minute hand point in {mk(m2, 'exactly the same direction')}. {mk(m3, 'To the nearest minute')}, what time is it?
    </div>
  );
};
const TIMES = ['9:45', '9:47', '9:49', '9:50', '9:54'];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 10) }}>
      {TIMES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, fontSize: 56, fontWeight: 800 }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <span>{c}</span>
            {green && <span style={{ fontSize: 56, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};
const CHY = 716; // choice row in clock scenes

/** Wedges of 30° from `from` clockwise, one per step (hour steps), each appearing at start + k·gap. */
const Wedges: React.FC<{ n: number; start: number; gap: number; color?: string }> = ({ n, start, gap, color = AMB }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, k) => f >= start + gap * k && (
        <path key={k} d={sector(30 * k, 30 * k + 30, 190)} fill={color} fillOpacity={0.3 * ease(f, start + gap * k, 6)} stroke="#fff" strokeWidth={6} />
      ))}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 0, 'what');
  return (
    <>
      <Clock cx={960} cy={450} s={1} opacity={ease(f, 0, 8)} />
      <Chip x={1330} y={400} start={q} color={VIO} size={72}>What time?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['forty-five', 'forty-seven', 'forty-nine', 'fifty', 'fifty-four'].map((p) => wf(scene, 3, p));
  return (
    <>
      <Clock cx={960 - (960 - CX) * k} cy={450 - (450 - CY) * k} s={1 - 0.34 * k} />
      <QCard w={1060} sz={50} m1={wf(scene, 1, 'between')} m2={wf(scene, 2, 'exactly')} m3={at(scene, 3)} start={4} />
      <Chip x={CX} y={596} center start={wf(scene, 1, 'nine')} color={GRN} soft size={52}>9:00</Chip>
      <ChoiceRow x={140} y={CHY} start={4} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const StackIcon: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <circle cx={x} cy={y} r={70} fill="#fff" stroke="#b9bfce" strokeWidth={6} />
      <line x1={x} y1={y} x2={x} y2={y - 46} stroke={VIO} strokeWidth={18} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x} y2={y - 60} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
      <circle cx={x} cy={y} r={8} fill={C.ink} />
    </svg>
  );
};
const Ruler: React.FC<{ x0: number; x1: number; y: number; start: number }> = ({ x0, x1, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const n = 8;
  const step = (x1 - x0) / n;
  const dotX = x0 + step * 3.3;
  const land = x0 + step * 3;
  const mv = ease(f, start + 20, 30);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <line x1={x0} y1={y} x2={x1} y2={y} stroke="#8d9ab3" strokeWidth={8} strokeLinecap="round" />
      {Array.from({ length: n + 1 }, (_, i) => <line key={i} x1={x0 + i * step} y1={y - 22} x2={x0 + i * step} y2={y + 22} stroke="#8d9ab3" strokeWidth={8} strokeLinecap="round" />)}
      <circle cx={dotX + (land - dotX) * mv} cy={y} r={20} fill={VIO} />
    </svg>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} />
      <Chip x={CX} y={596} center start={0} color={GRN} soft size={52}>9:00</Chip>
      <QCard x={RX} y={130} w={1060} sz={48} start={0} />
      <StackIcon x={900} y={575} start={wf(scene, 0, 'one')} end={L2} />
      <Label x={1000} y={520} start={0} end={L2} center={false} w={880} size={52}>Same direction = one hand right on top of the other</Label>
      <Label x={RX} y={500} start={wf(scene, 1, 'round')} center={false} w={1060} size={52}>Round to the nearest <span style={{ color: VIO }}>whole minute</span></Label>
      <Ruler x0={860} x1={1820} y={620} start={wf(scene, 1, 'round')} />
      <ChoiceRow x={140} y={CHY} start={0} />
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={250} cy={390} s={0.55} />
    <QCard x={470} y={130} w={900} sz={48} />
    <ChoiceRow x={60} y={CHY} />
    <Countdown scene={scene} seconds={5} x={1635} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: gain on the hour hand ----------
const SolStart: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const wStart = w(1, 'nine', 0, 0, 0);
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} under={<Wedges n={9} start={wStart} gap={8} />} />
      <Chip x={CX} y={596} center start={0} color={GRN} soft size={52}>9:00</Chip>
      {/* L1 */}
      <EqSplit x={RX} y={170} end={L2} parts={[[W('minute hand: on the 12', GRN), w(0, 'minute')]]} />
      <EqSplit x={RX} y={270} end={L2} parts={[[W('hour hand: on the 9', VIO), w(0, 'hour')]]} />
      {/* L2 */}
      <EqSplit x={RX} y={170} size={64} end={L3} parts={[[T`9 \times 30^\circ`, wStart], [T`= 270^\circ`, w(1, 'two')]]} lastColor={AMB} />
      <Label x={RX} y={290} start={w(1, 'clockwise')} end={L3} center={false} size={52} color={C.muted}>clockwise from the 12</Label>
      {/* L3 */}
      <EqSplit x={RX} y={170} parts={[[W('minute hand:', GRN), w(2, 'minute')], [T`6^\circ`, w(2, 'six')], [W('per minute'), w(2, 'per')]]} start={L3} />
      <EqSplit x={RX} y={270} parts={[[W('hour hand:', VIO), w(2, 'hour')], [T`\dfrac{1}{2}^\circ`, w(2, 'one')], [W('per minute'), w(2, 'degree')]]} start={L3} />
      {/* L4 */}
      <Box x={RX - 30} y={440} w={1000} h={220} start={w(3, 'each')} color={GRN} />
      <EqSplit x={RX} y={465} size={64} parts={[[T`6`, w(3, 'six')], [T`{}- \dfrac{1}{2}`, w(3, 'minus')], [T`{}= \dfrac{11}{2}^\circ`, w(3, 'eleven')], [W('gained per minute'), w(3, 'degrees')]]} />
    </>
  );
};

// ---------- solution 1: solve ----------
const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L6b = w(5, 'forty-nine'); // the remainder row stays up until then
  const end = at(scene, 3) + scene.lines[3].frames - 8;
  const reveal = w(3, 'nine');
  const t = TA * ease(f, reveal, 80);
  const arcP = ease(f, w(0, 'gain'), 40);
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} t={t}>
        {f >= w(0, 'gain') && f < reveal && (
          <g opacity={1 - ease(f, reveal - 7, 7)}>
            <path d={arcPath(2, 2 + 268 * arcP, 335)} stroke={AMB} strokeWidth={14} fill="none" strokeLinecap="round" />
            <Head r={335} deg={2 + 268 * arcP} color={AMB} w={14} />
          </g>
        )}
      </Clock>
      <EqSplit x={RX} y={150} size={60} end={L5} parts={[[W('gain needed:'), w(0, 'gain')], [T`270^\circ`, w(0, 'two')]]} lastColor={AMB} />
      <EqSplit x={RX} y={265} size={56} end={L5} parts={[[T`t = 270 \div {}`, w(1, 'two')], [T`\dfrac{11}{2}`, w(1, 'eleven')], [T`{}= 270 \times \dfrac{2}{11}`, w(1, 'is')], [T`{}= \dfrac{540}{11}`, w(1, 'five')]]} />
      <Label x={RX} y={480} start={w(1, 'two')} end={L3} center={false} size={52} color={C.muted}>t = minutes after 9:00</Label>
      {/* L5: the check */}
      <EqSplit x={RX} y={150} size={60} start={L5} end={L6b} parts={[[T`11 \times 49`, w(4, 'eleven')], [T`{}= 539`, w(4, 'five')]]} />
      <EqSplit x={RX} y={265} size={60} start={L5} end={L6b} parts={[[T`540 - 539`, w(4, 'and')], [T`{}= 1`, w(4, 'one')]]} />
      {/* L6 */}
      <EqSplit x={RX} y={150} size={60} start={L6b} parts={[[T`t = 49`, w(5, 'forty-nine')], [T`\dfrac{1}{11}`, w(5, 'one')]]} />
      <EqSplit x={RX} y={320} size={60} start={L6b} parts={[[T`\dfrac{1}{11} <`, w(5, 'less')], [T`\dfrac{1}{2}`, w(5, 'half')]]} />
      <Chip x={RX} y={500} start={w(5, 'round')} color={OK} size={54}>round down</Chip>
      {/* the time box */}
      <Box x={1330} y={440} w={500} h={150} start={w(2, 'time')} end={reveal} color={VIO} />
      <Label x={1580} y={458} start={w(2, 'time')} end={reveal} size={84} weight={900} color={VIO}>9:__</Label>
      <Box x={1330} y={440} w={500} h={150} start={reveal} color={OK} />
      <Label x={1580} y={458} start={reveal} size={84} weight={900} color={OK}>9:49</Label>
      <ChoiceRow x={140} y={CHY} greenAt={reveal} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: guess, then fix it ----------
const Zoom: React.FC<{ vx: number; vy: number; len: number; gap: number; start: number; end: number }> = ({ vx, vy, len, gap, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const a = (gap * Math.PI) / 180;
  const tip = { x: vx + len * Math.sin(a), y: vy - len * Math.cos(a) };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <path d={`M${vx} ${vy} L${vx} ${vy - len} A${len} ${len} 0 0 1 ${tip.x} ${tip.y} Z`} fill={VIO} fillOpacity={0.28} />
      <line x1={vx} y1={vy} x2={tip.x} y2={tip.y} stroke={VIO} strokeWidth={18} strokeLinecap="round" />
      <line x1={vx} y1={vy} x2={vx} y2={vy - len} stroke={GRN} strokeWidth={12} strokeLinecap="round" />
      <circle cx={vx} cy={vy} r={20} fill={C.ink} />
    </svg>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  // clock time: minute hand sweeps to the 9 (line 2), then four steps (line 5)
  const sweep = 45 * ease(f, L2, w(1, 'nine') - L2 + 4);
  const s0 = w(4, 'four');
  const steps = [0, 1, 2, 3].map((k) => ease(f, s0 + 12 * k, 10));
  const t = sweep + steps.reduce((a, b) => a + b, 0) + ease(f, w(6, 'tiny'), 20) / 11; // ends at 49 1/11: the hands meet
  const jump = ease(f, w(1, "didn't"), 14); // the real hour hand moves
  const ice = f >= w(0, 'frozen') && f < w(1, "didn't") ? 1 : 0;
  const crack = ease(f, w(1, "didn't"), 36);
  const hourT = jump * t; // frozen at the 9 until it "didn't wait"
  const gap = 22.5 - 5.5 * (t - 45); // degrees the minute hand is still behind (valid from 9:45 on)
  const showGap = f >= w(2, "that's", 0, 0, 0);
  const zoomGap = f >= L6 ? 7 * ease(f, L6, 20) + gap * (1 - ease(f, L6, 20)) : gap;
  const wedge = showGap && f < L7 && gap > 1 ? sector(6 * t, 270 + t / 2, 170) : '';
  const VX = 980, VY = 720, LEN = 440;
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} t={t} hourT={hourT} ice={ice} crack={crack} ghost={f >= w(1, "didn't") && f < L3}>
        {wedge && <path d={wedge} fill={VIO} opacity={0.3 * ease(f, w(2, "that's"), 12) * (1 - ease(f, L7 - 7, 7))} />}
      </Clock>
      {/* chip under the clock */}
      <Chip x={CX} y={596} center start={0} end={L2} color={GRN} soft size={52}>9:00</Chip>
      <Chip x={CX} y={596} center start={w(1, 'forty-five')} end={L5} color={GRN} soft size={52}>9:45</Chip>
      <Chip x={CX} y={596} center start={w(6, 'nine')} color={OK} soft size={52}>9:49</Chip>
      {/* L1-L2 */}
      <Label x={RX} y={170} start={w(0, 'pretend')} end={L3} center={false} w={1000} size={56}>Pretend: the <span style={{ color: ICE_TEXT }}>hour hand</span> is frozen</Label>
      <Label x={RX} y={300} start={w(1, 'minute')} end={L3} center={false} w={1000} size={56} color={GRN}>The minute hand arrives at 9:45</Label>
      <Label x={RX} y={420} start={w(1, 'real')} end={L3} center={false} w={1000} size={56} color={VIO}>But the real hour hand moved!</Label>
      {/* L3: 45 halves */}
      <EqSplit x={1300} y={130} size={56} start={w(2, 'forty-five', 0, 0, 1)} end={L5} parts={[[T`45 \times \dfrac{1}{2}`, w(2, 'forty-five', 0, 0, 1)], [T`{}= 22\dfrac{1}{2}^\circ`, w(2, 'twenty-two')]]} lastColor={VIO} />
      {/* zoomed wedge */}
      <Zoom vx={VX} vy={VY} len={LEN} gap={zoomGap} start={w(2, "that's")} end={L7} />
      <Label x={VX - 100} y={VY - 500} start={w(3, 'minute')} end={L5} size={48} color={GRN} weight={900}>minute</Label>
      <Label x={VX + 215} y={VY - 500} start={w(3, 'minute')} end={L5} size={48} color={VIO} weight={900}>hour</Label>
      <Label x={VX + 150} y={VY - 240} start={w(2, 'twenty-two')} end={s0} center={false}><Tex tex={T`22\dfrac{1}{2}^\circ`} size={60} color={VIO} /></Label>
      <Label x={VX + 150} y={VY - 240} start={w(5, 'half')} end={L7} center={false}><Tex tex={T`\dfrac{1}{2}^\circ`} size={60} color={VIO} /></Label>
      <Chip x={VX + 150} y={VY - 150} start={s0} end={L6} color={AMB} size={50}>shrinks each minute</Chip>
      <Label x={VX + 70} y={VY - 440} start={L6} end={L7} center={false} w={220} size={48} color={C.muted}>zoomed in a lot</Label>
      {/* L5: rows */}
      <EqSplit x={1300} y={130} size={56} start={L5} end={w(5, 'five')} parts={[[T`5\dfrac{1}{2}^\circ`, w(4, 'five')], [W('per minute'), w(4, 'minute')]]} />
      <EqSplit x={1300} y={290} size={56} start={L5} end={w(5, 'five')} parts={[[T`4 \times 5\dfrac{1}{2}`, w(4, 'four')], [T`{}= 22^\circ`, w(4, 'twenty-two')]]} />
      {/* L6 */}
      <EqSplit x={1300} y={290} size={56} start={w(5, 'so')} end={L7 + 60} parts={[[T`\dfrac{1}{2} \div \dfrac{11}{2}`, w(5, 'so')], [T`{}= \dfrac{1}{11}`, w(5, 'one')]]} lastColor={OK} />
      <EqSplit x={1300} y={130} size={56} start={w(5, 'five')} end={L7 + 60} parts={[[T`5\dfrac{1}{2} = \dfrac{11}{2}`, w(5, 'five')]]} />
      {/* L7 */}
      <EqSplit x={RX} y={470} size={64} start={L7} parts={[[T`45 + 4`, w(6, 'forty-five')], [T`{}+ \dfrac{1}{11}`, w(6, 'tiny')], [T`{}= 49\dfrac{1}{11}`, w(6, 'nine')]]} lastColor={OK} />
      {/* L8 */}
      <Chip x={RX} y={720} start={w(7, 'guess')} color={AMB} size={56}>guess, then fix</Chip>
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- traps ----------
const CARD_Y = 140, CARD_H = 680, CARD_W = 350;
const cardX = (k: number) => 40 + k * 370;
const Letter: React.FC<{ x: number; y: number; start: number; color: string; children: string }> = ({ x, y, start, color, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 66, height: 66, borderRadius: '50%', background: color, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>{children}</div>;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  // card order on screen A B C D E; spoken order A D B E C
  const card = (k: number, letter: string, time: string, start: number, tt: number, color: string, extra?: React.ReactNode, ghost = false) => {
    const x = cardX(k);
    return (
      <>
        <Box x={x} y={CARD_Y} w={CARD_W} h={CARD_H} start={start} color={color} />
        <Letter x={x + 22} y={CARD_Y + 16} start={start + 4} color={color}>{letter}</Letter>
        <Label x={x + 104} y={CARD_Y + 14} start={start + 4} center={false} size={60} weight={900} color={color}>{time}</Label>
        {f >= start + 8 && (
          <Clock cx={x + CARD_W / 2} cy={CARD_Y + 230} s={0.44} mini t={tt} opacity={ease(f, start + 8, 10)} ghost={ghost} />
        )}
        {extra}
      </>
    );
  };
  const gapRow = (k: number, tex: string, start: number, color: string) => <EqSplit x={cardX(k) + 24} y={CARD_Y + 388} size={56} parts={[[tex, start]]} lastColor={color} />;
  const note = (k: number, y: number, start: number, text: React.ReactNode, color = RED, strike = false) => (
    <Label x={cardX(k) + 24} y={CARD_Y + y} start={start} center={false} w={CARD_W - 48} size={50} color={color} strike={strike}>{text}</Label>
  );
  return (
    <>
      {card(0, 'A', '9:45', 0, 45, RED, <>
        <EqSplit x={cardX(0) + 24} y={CARD_Y + 375} size={56} parts={[[T`270 \div 6`, w(0, 'two')]]} />
        {note(0, 465, w(0, 'frozen'), 'frozen hour hand', RED, true)}
        {note(0, 590, w(1, 'moves'), 'it moves too', VIO)}
      </>, f >= w(0, 'frozen'))}
      {card(3, 'D', '9:50', at(scene, 2), 50, RED, <>
        {note(3, 375, w(2, 'rounds'), 'rounded to 5 minutes', RED, true)}
        {note(3, 505, w(2, 'question'), 'nearest minute', OK)}
      </>)}
      {card(1, 'B', '9:47', at(scene, 3), 47, RED, <>
        {gapRow(1, T`11\dfrac{1}{2}^\circ`, w(3, 'eleven'), RED)}
        {note(1, 548, w(3, 'behind'), 'behind', RED)}
      </>)}
      {card(4, 'E', '9:54', at(scene, 4), 54, RED, <>
        {note(4, 465, w(4, 'too'), 'too far', RED)}
        {gapRow(4, T`27^\circ`, w(4, 'twenty-seven'), RED)}
        {note(4, 530, w(4, 'past'), 'past the hour hand', RED)}
      </>)}
      {card(2, 'C', '9:49', at(scene, 5), 49, OK, <>
        {gapRow(2, T`\dfrac{1}{2}^\circ`, w(5, 'half'), OK)}
        {note(2, 548, w(5, 'no'), 'closest ✓', OK)}
      </>)}
    </>
  );
};

// ---------- variant ----------
const VQ = 'Between 10:00 and 11:00, when do the hands point in exactly the same direction? To the nearest minute.';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={CX} cy={CY} s={CS} hr={10} />
    <Chip x={CX} y={596} center start={wf(scene, 0, 'ten')} color={GRN} soft size={52}>10:00</Chip>
    <Box x={RX} y={150} w={1060} h={270} start={wf(scene, 0, 'between')} color={VIO} />
    <Label x={RX + 40} y={175} start={wf(scene, 0, 'between')} center={false} w={980} size={56} weight={800}>{VQ}</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={250} cy={390} s={0.55} hr={10} />
    <Chip x={250} y={600} center start={0} color={GRN} soft size={52}>10:00</Chip>
    <Box x={470} y={150} w={880} h={300} start={0} color={VIO} />
    <Label x={510} y={172} start={0} center={false} w={800} size={52}>{VQ}</Label>
    <Countdown scene={scene} seconds={5} x={1635} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const reveal = w(3, 'ten');
  const t = TV * ease(f, reveal, 45);
  const end = at(scene, 3) + scene.lines[3].frames - 8;
  const ws = w(0, 'ten', 0, 0, 1);
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} hr={10} t={t} under={f < reveal && <Wedges n={10} start={ws} gap={9} />} />
      <Chip x={CX} y={596} center start={0} end={reveal} color={GRN} soft size={52}>10:00</Chip>
      <EqSplit x={RX} y={150} size={60} end={L3} parts={[[T`10 \times 30^\circ`, ws], [T`{}= 300^\circ`, w(0, 'three')]]} lastColor={AMB} />
      <EqSplit x={RX} y={265} size={56} start={L2} end={L3} parts={[[T`t = 300 \div {}`, w(1, 'three')], [T`\dfrac{11}{2}`, w(1, 'eleven')], [T`{}= 300 \times \dfrac{2}{11}`, w(1, 'is')], [T`{}= \dfrac{600}{11}`, w(1, 'six')]]} />
      <EqSplit x={RX} y={150} size={60} start={L3} parts={[[T`t = 54`, w(2, 'fifty-four')], [T`\dfrac{6}{11}`, w(2, 'six', 0, 0, 0)]]} />
      <EqSplit x={RX} y={320} size={60} start={L3} parts={[[T`\dfrac{6}{11}`, w(2, 'six', 0, 0, 1)], [T`{}> \dfrac{1}{2}`, w(2, 'more')]]} />
      <Chip x={RX} y={500} start={w(2, 'round')} color={OK} size={54}>round up</Chip>
      <Box x={1330} y={440} w={500} h={150} start={w(2, 'time')} end={reveal} color={VIO} />
      <Label x={1580} y={458} start={w(2, 'time')} end={reveal} size={84} weight={900} color={VIO}>10:__</Label>
      <Box x={1330} y={440} w={500} h={150} start={reveal} color={OK} />
      <Label x={1580} y={458} start={reveal} size={84} weight={900} color={OK}>10:55</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const c1 = wf(scene, 0, 'far'), c2 = wf(scene, 0, 'divide');
  return (
    <>
      <Box x={150} y={160} w={1620} h={200} start={c1} color={GRN} />
      <Label x={960} y={205} start={c1} size={80} weight={900} color={GRN}>how far to gain</Label>
      <Box x={150} y={400} w={1620} h={200} start={c2} color={VIO} />
      <Label x={960} y={445} start={c2} size={80} weight={900} color={VIO}>÷ gain per minute</Label>
      <Label x={960} y={650} start={wf(scene, 1, 'hour')} size={64} weight={800} color={C.muted}>the hour hand never waits!</Label>
      <SignOff start={wf(scene, 1, 'see')} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-start': SolStart,
  'sol1-solve': SolSolve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 9:00 clock with a "9:??" tag. No overlap, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Two', 'Become', <span key="a" style={{ color: RED }}>One?</span>]}>
    <svg width={660} height={660} viewBox="-365 -365 730 730">
      <ClockG hr={9} t={0} />
      <rect x={-150} y={40} width={300} height={110} rx={55} fill="#fff" stroke={VIO} strokeWidth={10} />
      <text x={0} y={98} fontSize={96} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={VIO}>9:??</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
