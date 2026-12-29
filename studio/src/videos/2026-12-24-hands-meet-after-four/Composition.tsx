import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hands-meet-after-four';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // minute hand
const VIO = C.violet; // hour hand
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const TA = 240 / 11; // the answer: first overlap after 4:00
const TV = 120 / 11; // the variant's answer: first overlap after 2:00
const WAIT = 720 / 11; // minutes between two meetings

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
const CY = 365;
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

/** The clock face + hands, in clock coordinates. t = minutes after hr:00 (both hands driven by t). Children (wedges, arcs) go under the hands. */
const ClockG: React.FC<{ hr: number; t: number; mini?: boolean; glow?: Record<number, number>; children?: React.ReactNode }> = ({ hr, t, mini = false, glow = {}, children }) => {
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
      {children}
      <line x1={0} y1={0} x2={hp.x} y2={hp.y} stroke={VIO} strokeWidth={(mini ? 18 : 26) * k} strokeLinecap="round" />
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
      <ClockG hr={hr} t={t} mini={mini} glow={glow}>{children}</ClockG>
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
/** Like lib `Mark`, but the weight never changes: no thin words before the highlight, no reflow when it starts. */
const Hl: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${ease(f, on, 18) * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = RX, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35 }}>
    How many minutes after <Hl on={m1}>4:00</Hl> do the hour hand and minute hand <Hl on={m2}>first</Hl> point in exactly the <Hl on={m3}>same direction</Hl>?
  </div>
);
const CHS = [T`16\dfrac{4}{11}`, T`18\dfrac{6}{13}`, T`21\dfrac{9}{11}`, T`27\dfrac{3}{11}`, T`43\dfrac{7}{11}`];
const CHY = 668;
/** `bad` = [choice, from frame]: the latest one is outlined red, the earlier ones are dimmed. */
const ChoiceRow: React.FC<{ pulses?: number[]; greenAt?: number; bad?: [number, number][] }> = ({ pulses = [], greenAt = INF, bad = [] }) => {
  const f = useCurrentFrame();
  const on = bad.filter(([, s]) => f >= s).map(([i]) => i);
  return (
    <div style={{ position: 'absolute', left: 230, top: CHY, display: 'flex', gap: 34 }}>
      {CHS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const red = on[on.length - 1] === i;
        const main = green ? '#fff' : red ? RED : C.ink;
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 14, background: green ? OK : C.card, border: `4px solid ${green ? OK : red ? RED : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '2px 24px 10px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: on.includes(i) && !red ? 0.4 : 1, transform: `scale(${(1 + 0.1 * p) * (green ? 0.85 + 0.15 * pop(f, greenAt) : 1)})` }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: green ? '#fff' : red ? RED : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} color={main} />
            {green && <span style={{ position: 'absolute', right: -32, top: 40, width: 48, height: 48, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: `4px solid ${OK}`, color: OK, fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};
const TimeChip: React.FC<{ hr?: number; start?: number; end?: number }> = ({ hr = 4, start = 0, end }) => <Chip x={CX} y={571} center start={start} end={end} color={GRN} soft size={52}>{hr}:00</Chip>;

// ---------- intro ----------
const Intro: SceneComponent = () => {
  const f = useCurrentFrame();
  const q = pt(125, 60);
  return (
    <Clock cx={960} cy={470} s={1.1}>
      <text x={q.x} y={q.y} fontSize={130} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={AMB} opacity={0.75 + 0.25 * Math.sin(f / 7)}>?</text>
    </Clock>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'sixteen'), wf(scene, 3, 'eighteen'), wf(scene, 3, 'twenty-one'), wf(scene, 4, 'twenty-seven'), wf(scene, 4, 'forty-three')];
  return (
    <>
      <Clock cx={960 - (960 - CX) * k} cy={470 - (470 - CY) * k} s={1.1 - (1.1 - CS) * k} />
      <div style={{ opacity: ease(f, 8, 14) }}>
        <QCard w={1060} sz={54} m1={wf(scene, 1, 'four')} m2={wf(scene, 2, 'first')} m3={wf(scene, 2, 'same')} />
        <ChoiceRow pulses={pulses} />
      </div>
      <TimeChip start={wf(scene, 1, 'four')} />
    </>
  );
};

// ---------- asked ----------
/** Two hands stacked, pointing straight up (not the answer's angle). */
const StackIcon: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <svg style={{ position: 'absolute', left: x - 65, top: y - 65, opacity: ease(f, start, 10) }} width={130} height={130} viewBox="-65 -65 130 130">
      <circle r={60} fill="#fff" stroke="#b9bfce" strokeWidth={6} />
      <line x1={0} y1={20} x2={0} y2={-18} stroke={VIO} strokeWidth={18} strokeLinecap="round" />
      <line x1={0} y1={20} x2={0} y2={-42} stroke={GRN} strokeWidth={8} strokeLinecap="round" />
      <circle cy={20} r={8} fill={C.ink} />
    </svg>
  );
};
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={CX} cy={CY} s={CS} />
    <TimeChip />
    <QCard w={1060} sz={50} />
    <StackIcon x={885} y={470} start={wf(scene, 0, 'one hand')} />
    <Label x={980} y={440} start={wf(scene, 0, 'one hand')} center={false} size={50}>one hand right on top of the other</Label>
    <Label x={980} y={555} start={wf(scene, 1, 'the very first')} center={false} size={50}>the <span style={{ color: VIO }}>FIRST</span> time after 4:00</Label>
    <ChoiceRow />
  </>
);

// ---------- pause ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={250} cy={400} s={0.6} />
    <QCard x={480} y={190} w={860} sz={54} />
    <ChoiceRow />
    <Countdown scene={scene} seconds={5} x={1625} y={410} tick={TICK} />
  </>
);

// ---------- solution 1: where the hands start, how fast they turn ----------
const SolStart: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const a0 = w(0, 'clockwise');
  const sweep = 80 * ease(f, a0, 34);
  const h120 = w(1, 'one hundred twenty');
  const wedge = [w(2, 'thirty'), w(2, 'four'), w(2, 'times'), w(2, 'thirty', 0, 0, 1)];
  const l0 = P(CX, CY, CS, 340, 0), l120 = P(CX, CY, CS, 345, 120);
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS}>
        {f >= a0 && f < L2 && (
          <g opacity={1 - ease(f, L2 - 7, 7)}>
            <path d={arcPath(2, 4 + sweep, 335)} stroke={GRN} strokeWidth={14} fill="none" strokeLinecap="round" />
            <Head r={335} deg={6 + sweep} color={GRN} w={14} />
          </g>
        )}
        {f >= h120 && f < L3 + 10 && <path d={arcPath(0, 120, 95)} stroke={VIO} strokeWidth={12} fill="none" opacity={0.6 * ease(f, h120, 12) * (1 - ease(f, L3, 10))} />}
        {wedge.map((s, i) => f >= s && <path key={i} d={sector(30 * i, 30 * (i + 1), 185)} fill={AMB} fillOpacity={0.35} stroke={AMB} strokeWidth={5} opacity={ease(f, s, 6)} />)}
      </Clock>
      <TimeChip />
      <Label x={RX} y={190} start={w(0, 'measure')} end={L2} center={false} size={58}>angles from the 12, clockwise</Label>
      <Label x={l0.x + 75} y={l0.y - 24} start={w(1, 'zero')} size={50} color={GRN} weight={900}>0°</Label>
      <Label x={l120.x + 60} y={l120.y - 30} start={h120} size={54} color={VIO} weight={900}>120°</Label>
      <EqSplit x={RX} y={190} size={64} end={L3} parts={[[W('minute hand at', GRN), w(1, 'minute')], [T`0^\circ`, w(1, 'zero')]]} />
      <EqSplit x={RX} y={310} size={64} end={L3} parts={[[W('hour hand at', VIO), w(1, 'hour')], [T`120^\circ`, h120]]} />
      <EqSplit x={RX} y={190} size={64} end={L4} parts={[[W('each hour mark:'), w(2, 'each')], [T`30^\circ`, w(2, 'thirty')]]} />
      <EqSplit x={RX} y={310} size={64} end={L4} parts={[[T`4 \times 30^\circ`, w(2, 'four')], [T`{}= 120^\circ`, w(2, 'one hundred twenty')]]} />
      <EqSplit x={RX} y={190} size={64} parts={[[W('minute hand:', GRN), w(3, 'minute')], [T`6^\circ`, w(3, 'six')], [W('per minute'), w(3, 'per')]]} />
      <EqSplit x={RX} y={280} size={56} color={C.muted} parts={[[W('one turn in 60 minutes:', C.muted), w(3, 'minute', 0, 0, 1)], [T`360^\circ \div 60`, w(3, 'minute', 0, 0, 1)]]} />
      <EqSplit x={RX} y={410} size={64} parts={[[W('hour hand:', VIO), w(3, 'hour')], [T`\dfrac{1}{2}`, w(3, 'one')], [W('of a degree per minute'), w(3, 'of')]]} />
      <EqSplit x={RX} y={560} size={56} color={C.muted} parts={[[W('one hour mark in 60 minutes:', C.muted), w(3, 'one')], [T`30^\circ \div 60`, w(3, 'one')]]} />
    </>
  );
};

// ---------- solution 1: solve ----------
const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L6 = at(scene, 5), L7 = at(scene, 6);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ans = w(4, 'twenty-one');
  const head = w(1, 'head');
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} t={TA * ease(f, L7, 75)} glow={{ 4: ease(f, w(6, 'four'), 10) }}>
        {f >= head && f < L7 && <path d={sector(0, 120, 185)} fill={AMB} opacity={0.35 * ease(f, head, 12) * (1 - ease(f, L7 - 10, 10))} />}
      </Clock>
      <TimeChip end={L7} />
      <Label x={CX} y={576} start={w(6, 'a little')} size={50} color={OK} weight={900}>both a little past the 4</Label>
      <EqSplit x={RX} y={225} size={60} end={L3} parts={[[T`6 - \dfrac{1}{2}`, w(0, 'six')], [T`{}= \dfrac{11}{2}`, w(0, 'eleven')], [W('degrees gained per minute', GRN), w(0, 'degrees')]]} />
      <EqSplit x={RX} y={112} size={60} end={L6} parts={[[W('head start:', '#b36b00'), head], [T`120^\circ`, w(1, 'one hundred twenty')]]} />
      <EqSplit x={RX} y={225} size={60} end={L6} parts={[[T`120 \div \dfrac{11}{2}`, w(2, 'one hundred twenty')], [T`{}= \dfrac{120 \times 2}{11}`, w(2, 'one hundred twenty', 0, 0, 1)]]} />
      <EqSplit x={RX} y={165} size={64} parts={[[T`11 \times 21`, w(5, 'eleven')], [T`{}= 231`, w(5, 'two hundred thirty-one')]]} />
      <EqSplit x={RX} y={275} size={64} parts={[[T`231 + 9`, w(5, 'nine')], [T`{}= 240`, w(5, 'two hundred forty')], [W('✓', OK), w(5, 'two hundred forty')]]} />
      <Box x={RX - 30} y={420} w={720} h={184} start={ans} color={OK} />
      <EqSplit x={RX} y={432} size={60} parts={[[T`\dfrac{240}{11}`, w(3, 'two hundred forty')], [<Tex key="a" tex={T`{}= 21\dfrac{9}{11}`} size={60} color={OK} />, ans], [W('minutes', OK), w(4, 'minutes')]]} />
      <ChoiceRow greenAt={ans} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- solution 2: eleven equal waits ----------
const S2 = { cx: 400, cy: 425, s: 0.78 };
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  // one steady 12-hour run (constant speed), then a second run to the fourth meeting
  const r0 = w(1, 'the'), r1 = w(2, 'twelve', 0, 0, 1);
  const run1 = 720 * Math.min(1, Math.max(0, (f - r0) / (r1 - r0)));
  const q1 = w(4, 'lands');
  const run2 = 4 * WAIT * Math.min(1, Math.max(0, (f - L5) / (q1 - L5)));
  const t = f < L5 ? run1 : run2;
  const met = Math.floor(run1 / WAIT + 1e-6);
  const met2 = f < L5 ? 0 : Math.floor(run2 / WAIT + 1e-6);
  const eq = w(3, 'waits');
  const card = w(7, 'when', 0, 0, 1); // the sums stay up through "When would you pick this one?"
  return (
    <>
      <Clock cx={S2.cx} cy={S2.cy} s={S2.s} hr={0} t={t} glow={{ 4: ease(f, w(4, 'four'), 10) }}>
        {Array.from({ length: 11 }, (_, i) => {
          const a = (360 / 11) * i, s = eq + 3 * i;
          return f >= s && <path key={i} d={arcPath(a + 4, a + 360 / 11 - 4, 322)} stroke={AMB} strokeWidth={12} fill="none" strokeLinecap="round" opacity={ease(f, s, 6) * (f >= L5 && i > 3 ? 1 - 0.7 * ease(f, L5, 10) : 1)} />;
        })}
        {Array.from({ length: met }, (_, i) => {
          const p = pt(322, (360 / 11) * (i + 1));
          const lit = i < met2;
          const ours = i === 3 && lit;
          return <circle key={i} cx={p.x} cy={p.y} r={ours ? 22 : 16} fill={ours ? OK : lit ? C.ink : C.blue} stroke="#fff" strokeWidth={4} />;
        })}
        {Array.from({ length: met2 }, (_, i) => {
          const p = pt(376, (360 / 11) * (i + 1));
          return <text key={i} x={p.x} y={p.y} fontSize={64} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={i === 3 ? OK : C.ink}>{i + 1}</text>;
        })}
      </Clock>
      <Chip x={S2.cx} y={735} center start={0} end={r0} color={GRN} soft size={52}>12:00</Chip>
      <Chip x={S2.cx} y={735} center start={r0} end={L5} color={C.blue} soft size={52}>meetings: {met}</Chip>
      <Chip x={S2.cx} y={735} center start={w(4, 'ours')} color={OK} size={52}>the 4th is ours</Chip>
      <Label x={RX} y={190} start={w(0, 'no')} end={w(1, 'minute')} center={false} size={58}>no angles this time</Label>
      <Label x={RX} y={300} start={w(0, 'start')} end={w(1, 'minute')} center={false} size={58}>start: hands together at 12:00</Label>
      <EqSplit x={RX} y={150} size={60} end={L6} parts={[[W('minute hand:', GRN), w(1, 'minute')], [T`12`, w(1, 'twelve', 0, 0, 1)], [W('turns in 12 hours'), w(1, 'times')]]} />
      <EqSplit x={RX} y={245} size={60} end={L6} parts={[[W('hour hand:', VIO), w(1, 'hour')], [T`1`, w(1, 'once')], [W('turn'), w(1, 'once')]]} />
      <EqSplit x={RX} y={355} size={64} end={L6} parts={[[T`12 - 1`, w(2, 'twelve')], [T`{}= 11`, w(2, 'eleven')], [W('meetings'), w(2, 'catches')]]} />
      <EqSplit x={RX} y={465} size={60} end={L6} parts={[[W('each wait:', '#b36b00'), w(3, 'waits')], [T`\dfrac{12}{11}`, w(3, 'twelve')], [W('hours'), w(3, 'hours')]]} />
      <Label x={RX} y={640} start={w(4, 'lands')} end={L6} center={false} size={52} color={OK} weight={900}>4th meeting: in the 4 o'clock hour</Label>
      <EqSplit x={RX} y={125} size={56} end={card} parts={[[T`4 \times \dfrac{12}{11}`, w(5, 'four')], [T`{}= \dfrac{48}{11}`, w(5, 'forty-eight')], [W('hours'), w(5, 'hours')]]} />
      <EqSplit x={RX} y={293} size={56} end={card} parts={[[T`\dfrac{48}{11} = 4`, w(5, 'four hours')], [T`{}+ \dfrac{4}{11}`, w(5, 'four over')], [W('hours'), w(5, 'hour')]]} />
      <EqSplit x={RX} y={461} size={56} end={card} parts={[[T`\dfrac{4}{11} \times 60`, w(6, 'four over')], [T`{}= \dfrac{240}{11}`, w(6, 'two hundred forty')], [W('minutes'), w(6, 'minutes', 0, 0, 1)]]} />
      <EqSplit x={RX} y={629} size={56} end={card} color={OK} parts={[[T`{}= 21\dfrac{9}{11}`, w(6, 'minutes', 0, 0, 1)], [W('✓ same answer', OK), w(6, 'same')]]} />
      <Box x={RX} y={250} w={1030} h={290} start={card} color={GRN} />
      <Label x={RX + 515} y={290} start={w(7, 'keep')} size={64} weight={900} color={GRN}>Hands keep meeting?</Label>
      <Label x={RX + 515} y={410} start={w(7, 'evenly')} size={64} weight={900}>Meetings are evenly spaced</Label>
    </>
  );
};

// ---------- traps: one card, its content cuts from trap to trap together with the red chip ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const s = [at(scene, 0), at(scene, 2), at(scene, 4), at(scene, 6)];
  const cur = f >= s[3] ? 3 : f >= s[2] ? 2 : f >= s[1] ? 1 : 0;
  const X = 850;
  const way = w(1, 'way'), hs = w(1, 'head');
  const deg90 = w(4, 'ninety'), deg150 = w(6, 'one hundred fifty');
  const arrow = w(3, 'turn');
  const wrong = (label: string, tex: string, t0: number) => (
    <>
      <EqSplit x={X} y={303} size={60} parts={[[W('head start:'), s[cur]], [<Tex key="a" tex={label} size={60} color={RED} />, t0]]} />
      <EqSplit x={X} y={385} size={56} parts={[[tex, t0 + 8]]} />
    </>
  );
  const mini = (hr: number, start: number) => f >= start && (
    <>
      <Clock cx={1690} cy={420} s={0.42} mini hr={hr} opacity={ease(f, start, 8)}>
        <path d={sector(0, 30 * hr, 130)} fill={AMB} opacity={0.4} />
      </Clock>
      <Label x={1690} y={212} start={start} size={56} weight={900}>{hr}:00</Label>
    </>
  );
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS}>
        {cur === 0 && f >= way && <path d={sector(120, 360, 185)} fill={RED} opacity={0.28 * ease(f, way, 10)} />}
        {cur === 0 && f >= hs && <path d={sector(0, 120, 185)} fill={OK} opacity={0.4 * ease(f, hs, 10)} />}
        {cur === 1 && f >= arrow && (
          <g opacity={ease(f, arrow, 10)}>
            <path d={arcPath(4, 90, 340)} stroke={GRN} strokeWidth={16} fill="none" strokeLinecap="round" />
            <Head r={340} deg={94} color={GRN} w={16} />
            <path d={arcPath(122, 146, 340)} stroke={VIO} strokeWidth={16} fill="none" strokeLinecap="round" />
            <Head r={340} deg={150} color={VIO} w={16} />
          </g>
        )}
        {cur === 2 && f >= deg90 && <path d={sector(0, 90, 185)} fill={RED} opacity={0.3 * ease(f, deg90, 10)} />}
        {cur === 3 && f >= deg150 && <path d={sector(0, 150, 185)} fill={RED} opacity={0.3 * ease(f, deg150, 10)} />}
      </Clock>
      <TimeChip />
      <ChoiceRow greenAt={-60} bad={[[4, s[0]], [1, s[1]], [0, s[2]], [3, s[3]]]} />
      <div style={{ position: 'absolute', left: 810, top: 126, width: 1060, height: 534, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: X, top: 150, display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ width: 76, height: 76, borderRadius: '50%', background: RED, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{'EBAD'[cur]}</div>
        <Tex tex={CHS[[4, 1, 0, 3][cur]]} size={56} color={RED} />
      </div>
      {cur === 0 && (
        <>
          {wrong(T`240^\circ`, T`240 \div \dfrac{11}{2}`, w(0, 'two hundred forty'))}
          <Label x={1285} y={317} start={way} center={false} size={48} color={RED}>from the 4 on to the 12</Label>
          <Label x={X} y={560} start={hs} center={false} size={54} color={OK} weight={900}>head start = from the 12 to the 4</Label>
        </>
      )}
      {cur === 1 && (
        <>
          <EqSplit x={X} y={292} size={56} parts={[[W('speeds added:', RED), s[1]], [T`6 + \dfrac{1}{2} = \dfrac{13}{2}`, w(2, 'speeds')]]} />
          <Label x={X} y={437} start={w(3, 'one')} center={false} size={54} weight={900}>one hand chases the other</Label>
          <EqSplit x={X} y={503} size={56} parts={[[W('subtract:', OK), w(3, 'so', 0, -4)], [T`6 - \dfrac{1}{2} = \dfrac{11}{2}`, w(3, 'so', 0, -4)]]} />
        </>
      )}
      {cur === 2 && (
        <>
          {wrong(T`90^\circ`, T`90 \div \dfrac{11}{2}`, deg90)}
          {mini(3, w(5, 'three'))}
          <Label x={X} y={560} start={w(5, 'three')} center={false} size={54} weight={900}>right for 3:00, <span style={{ color: RED }}>not for 4:00</span></Label>
        </>
      )}
      {cur === 3 && (
        <>
          {wrong(T`150^\circ`, T`150 \div \dfrac{11}{2}`, deg150)}
          {mini(5, w(7, 'five'))}
          <Label x={X} y={560} start={w(7, 'one')} center={false} size={54} weight={900} color={RED}>one hour mark too far</Label>
        </>
      )}
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; w: number; start: number }> = ({ x, w, start }) => (
  <>
    <Box x={x} y={190} w={w} h={335} start={start} color={VIO} />
    <Label x={x + 45} y={220} start={start} center={false} w={w - 80} size={58}>How many minutes after 2:00 do the hour hand and minute hand first point in exactly the same direction?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={CX} cy={CY} s={CS} hr={2} />
    <TimeChip hr={2} start={wf(scene, 0, 'two')} />
    <VCard x={RX} w={1040} start={0} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={250} cy={400} s={0.6} hr={2} />
    <VCard x={480} w={900} start={-20} />
    <Countdown scene={scene} seconds={5} x={1640} y={430} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ans = w(3, 'ten');
  const arcOn = w(0, 'sixty');
  const lbl = P(CX, CY, CS, 350, 30);
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} hr={2} t={TV * ease(f, ans, 50)}>
        {f >= arcOn && f < ans + 10 && <path d={sector(0, 60, 185)} fill={AMB} opacity={0.4 * ease(f, arcOn, 12) * (1 - ease(f, ans, 10))} />}
      </Clock>
      <TimeChip hr={2} end={ans} />
      <Label x={CX} y={576} start={ans + 40} size={50} color={OK} weight={900}>the hands meet</Label>
      <Label x={lbl.x + 30} y={lbl.y - 40} start={arcOn} end={ans} size={54} color="#b36b00" weight={900}>60°</Label>
      <EqSplit x={RX} y={103} size={60} parts={[[W('head start:', '#b36b00'), w(0, 'hour')], [T`60^\circ`, arcOn]]} />
      <EqSplit x={RX} y={200} size={56} parts={[[W('gain:', GRN), w(1, 'gains')], [T`\dfrac{11}{2}`, w(1, 'eleven')], [W('degrees per minute'), w(1, 'degrees')]]} />
      <EqSplit x={RX} y={358} size={56} parts={[[T`60 \div \dfrac{11}{2}`, w(2, 'sixty')], [T`{}= \dfrac{120}{11}`, w(2, 'one hundred twenty')]]} />
      <Box x={RX - 30} y={515} w={720} h={174} start={ans} color={OK} />
      <EqSplit x={RX} y={527} size={56} parts={[[<Tex key="a" tex={T`\dfrac{120}{11} = 10\dfrac{10}{11}`} size={56} color={OK} />, ans], [W('minutes', OK), w(3, 'minutes')]]} />
      <EqSplit x={RX} y={697} size={56} parts={[[T`11 \times 10`, w(4, 'eleven')], [T`{}= 110`, w(4, 'one hundred ten')]]} />
      <EqSplit x={RX} y={772} size={56} parts={[[T`110 + 10`, w(4, 'ten more')], [T`{}= 120`, w(4, 'one hundred twenty')], [W('✓', OK), w(4, 'one hundred twenty')]]} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (p: string) => ({ opacity: ease(f, wf(scene, 0, p), 10) });
  return (
    <>
      <Box x={160} y={240} w={1600} h={370} start={0} color={GRN} />
      <Label x={960} y={285} start={0} size={64} weight={900} color={GRN}>One hand chases another?</Label>
      <div style={{ position: 'absolute', left: 0, top: 430, width: 1920, textAlign: 'center', fontSize: 76, fontWeight: 900, whiteSpace: 'nowrap' }}>
        <span style={o('divide')}>time = </span><span style={{ color: '#b36b00', ...o('head') }}>head start</span><span style={o('by')}> ÷ </span><span style={{ color: GRN, ...o('gain') }}>gain per minute</span>
      </div>
      <SignOff start={wf(scene, 1, 'see')} text="See you soon!" />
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

// YouTube thumbnail (`<slug>-thumb`): the 4:00 clock with a motion trail behind the minute hand. No answer, no angle.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Can It', 'Catch', <span key="a" style={{ color: RED }}>Up?</span>]}>
    <svg width={660} height={660} viewBox="-365 -365 730 730">
      <ClockG hr={4} t={0} />
      <path d={arcPath(-55, -6, 335)} stroke={GRN} strokeWidth={20} strokeDasharray="34 30" strokeLinecap="round" fill="none" />
    </svg>
  </ThumbFrame>
);
