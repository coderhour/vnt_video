import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hands-line-up-past-five';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // minute hand
const VIO = C.violet; // hour hand
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const TA = 300 / 11; // the answer, minutes after 5:00
const TV = 480 / 11; // the variant's answer, minutes after 8:00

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

const W = (t: string, color?: string) => <span style={{ fontSize: 56, fontWeight: 800, color }}>{t}</span>;

// ---------- layout ----------
const CX = 380; // solution-scene clock
const CY = 410;
const CS = 0.7;
const RX = 820; // right column
const TIMEY = 654; // time chip under the clock
const CHY = 742; // choice row

// ---------- the clock (clock coordinates: centre 0,0, radius 300, angles clockwise from the 12) ----------
const pt = (r: number, deg: number) => ({ x: r * Math.sin((deg * Math.PI) / 180), y: -r * Math.cos((deg * Math.PI) / 180) });
/** Screen point on a clock drawn at (cx, cy) with scale s. */
const P = (cx: number, cy: number, s: number, r: number, deg: number) => ({ x: cx + s * pt(r, deg).x, y: cy + s * pt(r, deg).y });
const arcPath = (a1: number, a2: number, r: number) => {
  const p1 = pt(r, a1);
  const p2 = pt(r, a2);
  return `M${p1.x} ${p1.y} A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${p2.x} ${p2.y}`;
};

/** The clock face + hands, in clock coordinates. Both hands are driven by t = minutes after hr:00; `creep` < 1 holds the hour hand back (trap A only). */
const ClockG: React.FC<{ hr: number; t: number; creep?: number; glow?: Record<number, number>; under?: React.ReactNode }> = ({ hr, t, creep = 1, glow = {}, under }) => {
  const mp = pt(194, 6 * t);
  const hp = pt(140, 30 * hr + (creep * t) / 2);
  return (
    <>
      <circle r={300} fill="#fff" stroke="#b9bfce" strokeWidth={8} />
      {range(60).map((i) => {
        const a = pt(298, i * 6), b = pt(i % 5 === 0 ? 270 : 284, i * 6);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={i % 5 === 0 ? '#8d9ab3' : '#b4bacb'} strokeWidth={i % 5 === 0 ? 7 : 4} strokeLinecap="round" />;
      })}
      {under}
      <line x1={0} y1={0} x2={hp.x} y2={hp.y} stroke={VIO} strokeWidth={26} strokeLinecap="round" />
      <line x1={0} y1={0} x2={mp.x} y2={mp.y} stroke={GRN} strokeWidth={12} strokeLinecap="round" />
      <circle r={18} fill={C.ink} />
      {range(12).map((i) => {
        const n = i + 1;
        const p = pt(232, n * 30);
        const g = glow[n] ?? 0;
        return (
          <g key={n}>
            {g > 0.02 && <circle cx={p.x} cy={p.y} r={38} fill={AMB} opacity={0.35 * g} stroke={AMB} strokeWidth={5} />}
            <text x={p.x} y={p.y} fontSize={56} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={g > 0.5 ? '#b36b00' : C.ink} stroke="#fff" strokeWidth={9} paintOrder="stroke">{n}</text>
          </g>
        );
      })}
    </>
  );
};

const Clock: React.FC<{ cx?: number; cy?: number; s?: number; hr?: number; t?: number; creep?: number; glow?: Record<number, number>; under?: React.ReactNode; children?: React.ReactNode }> = ({
  cx = CX, cy = CY, s = CS, hr = 5, t = 0, creep = 1, glow = {}, under, children,
}) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <ClockG hr={hr} t={t} creep={creep} glow={glow} under={under} />
      {children}
    </g>
  </svg>
);
/** Amber arc on the rim from the minute hand forward to the hour hand (the marks still to gain); `p` draws it in. */
const GapArc: React.FC<{ hr: number; t: number; p: number }> = ({ hr, t, p }) => {
  const m = 6 * t, h = 30 * hr + t / 2;
  if (p <= 0.02 || h - m < 4) return null;
  return <path d={arcPath(m, m + (h - m) * p, 314)} stroke={AMB} strokeWidth={14} fill="none" strokeLinecap="butt" />;
};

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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, lineHeight: 1.1, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

/** Label centred on the rim of a clock at angle `deg`. */
const RimLabel: React.FC<{ cx?: number; cy?: number; s?: number; r?: number; deg: number; start: number; end?: number; color: string; children: React.ReactNode }> = ({ cx = CX, cy = CY, s = CS, r = 386, deg, start, end, color, children }) => {
  const p = P(cx, cy, s, r, deg);
  return <Label x={p.x} y={p.y - 32} start={start} end={end} size={54} weight={900} color={color}>{children}</Label>;
};
const TimeChip: React.FC<{ start?: number; end?: number; color?: string; solid?: boolean; children: React.ReactNode }> = ({ start = -30, end, color = GRN, solid = false, children }) => (
  <Chip x={CX} y={TIMEY} center start={start} end={end} color={color} soft={!solid} size={52}>{children}</Chip>
);
/** "5:__" → "5:27": the empty slot, then the answer in green. */
const AnswerBox: React.FC<{ y: number; hour: string; min: string; start: number; reveal: number; end?: number }> = ({ y, hour, min, start, reveal, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const on = f >= reveal;
  return (
    <div style={{ position: 'absolute', left: RX, top: y, width: 420, height: 140, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', border: `6px solid ${on ? OK : C.line}`, borderRadius: 30, fontSize: 100, lineHeight: 1, fontWeight: 900, color: on ? OK : C.ink, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${on ? Math.min(1.12, 0.8 + 0.2 * pop(f, reveal)) : 1})` }}>
      {hour}:{on ? min : <span style={{ display: 'inline-block', width: 116, height: 76, marginLeft: 10, borderBottom: `8px solid ${C.muted}` }} />}
    </div>
  );
};

// ---------- question card and choice row ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = RX, y = 140, w, sz, m1 = INF, m2 = INF, m3 = INF, start = -20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.32, ...fadeUp(f, start, 10) }}>
      {mk(m1, 'Between 5:00 and 6:00')}, the hour hand and the minute hand of a clock point in {mk(m2, 'exactly the same direction once')}. {mk(m3, 'To the nearest minute')}, at what time does this happen?
    </div>
  );
};
const CHS = ['5:25', '5:26', '5:27', '5:28', '5:30'];
/** The five choices. `red` = the trap on screen now (struck, with ✗). `cx` = centre of the row. */
const ChoiceRow: React.FC<{ cx?: number; y?: number; pulses?: number[]; greenAt?: number; start?: number; red?: number }> = ({ cx = 960, y = CHY, pulses = [], greenAt = INF, start = -20, red = -1 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: cx - 800, width: 1600, top: y, display: 'flex', justifyContent: 'center', gap: 22, ...fadeUp(f, start, 10) }}>
      {CHS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const bad = i === red;
        const bg = green ? OK : bad ? RED : C.card;
        return (
          <div key={c} style={{ width: greenAt < INF ? 280 : undefined, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, whiteSpace: 'nowrap', background: bg, color: green || bad ? '#fff' : C.ink, border: `4px solid ${green || bad ? bg : p > 0.01 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 24px', fontSize: 56, lineHeight: 1.3, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.1, 0.85 + 0.15 * pop(f, greenAt)) : 1)})` }}>
            <span style={{ fontSize: 48, color: green || bad ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <span style={{ textDecoration: bad ? 'line-through' : 'none', textDecorationThickness: 6 }}>{c}</span>
            {green && <span>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string) => wf(scene, 0, p);
  return (
    <>
      <Clock cx={960} cy={470} s={1} glow={{ 5: ease(f, w('five'), 10), 6: ease(f, w('six'), 10) }} />
      <Chip x={1330} y={420} start={w('match')} color={VIO} size={68}>Which minute?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['twenty-five', 'twenty-six', 'twenty-seven', 'twenty-eight', 'thirty'].map((n) => wf(scene, 3, `five ${n}`));
  return (
    <>
      <Clock cx={960 - (960 - CX) * k} cy={470 - (470 - CY) * k} s={1 - (1 - CS) * k} />
      <QCard w={1060} sz={52} start={18} m1={wf(scene, 1, 'between')} m2={wf(scene, 2, 'exactly')} m3={wf(scene, 3, 'nearest')} />
      <TimeChip start={26}>5:00</TimeChip>
      <ChoiceRow start={10} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
/** Schematic, not a time: both hands stacked, pointing at one dot on the rim. */
const SameIcon: React.FC<{ x: number; y: number; start: number; dot: number }> = ({ x, y, start, dot }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <circle cx={x} cy={y} r={62} fill="#fff" stroke="#b9bfce" strokeWidth={6} />
      <line x1={x} y1={y} x2={x} y2={y - 28} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
      <line x1={x} y1={y} x2={x} y2={y - 44} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
      <circle cx={x} cy={y} r={8} fill={C.ink} />
      <circle cx={x} cy={y - 62} r={13 * pop(f, dot)} fill={AMB} />
    </svg>
  );
};
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Clock />
    <TimeChip>5:00</TimeChip>
    <QCard w={1060} sz={50} m2={wf(scene, 0, 'same')} m3={wf(scene, 1, 'nearest')} />
    <SameIcon x={895} y={584} start={wf(scene, 0, 'both')} dot={wf(scene, 0, 'spot')} />
    <Label x={990} y={552} start={wf(scene, 0, 'very same spot')} center={false} size={54}>both hands at the <span style={{ color: '#b36b00' }}>same spot</span></Label>
    <Label x={RX} y={660} start={wf(scene, 1, 'exact')} center={false} size={54}>exact moment first,</Label>
    <Label x={RX + 510} y={660} start={wf(scene, 1, 'then')} center={false} size={54} color={VIO}>then round</Label>
    <ChoiceRow />
  </>
);

// ---------- pause card ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={250} cy={390} s={0.6} />
    <QCard x={470} y={150} w={880} sz={52} />
    <ChoiceRow cx={690} />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

// ---------- solution 1: count minute marks ----------
const SolMarks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const lit = 60 * ease(f, w(0, 'count'), w(0, 'clock') - w(0, 'count'));
  const mArc = ease(f, w(1, 'one mark'), 14);
  const hArc = ease(f, w(2, 'five marks'), 20);
  return (
    <>
      <Clock>
        {range(60).filter((i) => i < lit).map((i) => {
          const a = pt(300, i * 6), b = pt(266, i * 6);
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={AMB} strokeWidth={9} strokeLinecap="round" />;
        })}
        {mArc > 0.02 && <path d={arcPath(0, 6 * mArc, 324)} stroke={GRN} strokeWidth={22} fill="none" />}
        {hArc > 0.02 && <path d={arcPath(150, 150 + 30 * hArc, 324)} stroke={VIO} strokeWidth={22} fill="none" />}
      </Clock>
      <TimeChip start={w(0, 'sixty')} color="#b36b00">60 minute marks</TimeChip>
      <EqSplit x={RX} y={145} parts={[[W('minute hand:', GRN), w(1, 'minute')], [W('1 mark per minute'), w(1, 'one mark')]]} />
      <EqSplit x={RX} y={250} parts={[[W('hour hand:', VIO), w(2, 'hour')], [W('5 marks per hour'), w(2, 'five')]]} />
      <EqSplit x={RX + 60} y={350} parts={[[T`= \dfrac{5}{60} = \dfrac{1}{12}`, w(2, 'one over twelve')], [W('mark per minute'), w(2, 'mark per')]]} />
      <Label x={RX} y={535} start={w(3, 'gains')} center={false} size={56} color="#b36b00">gain each minute:</Label>
      <EqSplit x={RX} y={615} lastColor="#b36b00" parts={[[T`1`, w(3, 'one')], [T`{}- \dfrac{1}{12}`, w(3, 'minus')], [T`{}= \dfrac{11}{12}`, w(3, 'eleven')], [W('mark'), w(3, 'eleven')]]} />
    </>
  );
};

const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, sk = 0) => wf(scene, i, p, sk, 0, nth);
  const ans = w(4, 'five');
  const go = w(3, 'time'); // the chase starts here and lands on the reveal
  const L3 = at(scene, 2), L6 = at(scene, 5);
  const t = TA * ease(f, go, ans + 6 - go);
  return (
    <>
      <Clock t={t}>
        <GapArc hr={5} t={t} p={ease(f, w(1, 'gain'), 30)} />
      </Clock>
      <RimLabel deg={150} start={w(0, 'twenty-five')} end={go} color={VIO}>25</RimLabel>
      <RimLabel deg={0} r={374} start={w(0, 'zero')} end={go} color={GRN}>0</RimLabel>
      <TimeChip end={go}>5:00</TimeChip>
      <TimeChip start={ans} color={OK} solid>5:27</TimeChip>
      <EqSplit x={RX} y={170} end={L3} parts={[[W('hour hand at mark', VIO), w(0, 'hour')], [T`25`, w(0, 'twenty-five')]]} />
      <EqSplit x={RX} y={280} end={L3} parts={[[W('minute hand at mark', GRN), w(0, 'minute')], [T`0`, w(0, 'zero')]]} />
      <EqSplit x={RX} y={420} end={w(2, 'three hundred')} parts={[[W('must gain', '#b36b00'), w(1, 'gain')], [T`25`, w(1, 'twenty-five')], [W('marks'), w(1, 'marks')]]} />
      <EqSplit x={RX} y={122} end={L6} parts={[[T`25`, w(2, 'twenty-five')], [T`{}\div \dfrac{11}{12}`, w(2, 'eleven')], [T`{}= \dfrac{25 \times 12}{11}`, w(2, 'twenty-five', 1)]]} />
      <EqSplit x={RX} y={318} parts={[[W('minutes:'), w(2, 'three hundred')], [T`\dfrac{300}{11}`, w(2, 'three hundred')], [T`{}= 27\,\dfrac{3}{11}`, w(5, 'twenty-seven', 1)]]} />
      <AnswerBox y={515} hour="5" min="27" start={go} reveal={ans} end={at(scene, 6)} />
      <Chime start={lineEnd(scene, 4)} />
      <EqSplit x={RX} y={130} parts={[[T`11`, w(5, 'eleven')], [T`{}\times 27`, w(5, 'times')], [T`{}= 297`, w(5, 'two hundred')]]} />
      <EqSplit x={RX} y={220} parts={[[T`300 - 297 = 3`, w(5, 'three are')], [W('left'), w(5, 'left')]]} />
      <EqSplit x={RX} y={520} parts={[[T`\dfrac{3}{11}`, w(6, 'three')], [T`{} < \dfrac{1}{2}`, w(6, 'less')], [W('round down', OK), w(6, 'round')]]} />
      <ChoiceRow greenAt={ans} />
    </>
  );
};

// ---------- solution 2: degrees ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const L4 = at(scene, 3);
  const st = w(0, 'five steps');
  return (
    <>
      <Clock under={range(5).map((i) => {
          const a = pt(200, 30 * i), b = pt(200, 30 * i + 30);
          return <path key={i} d={`M0 0 L${a.x} ${a.y} A200 200 0 0 1 ${b.x} ${b.y} Z`} fill={VIO} fillOpacity={i % 2 ? 0.14 : 0.3} stroke={VIO} strokeWidth={3} opacity={ease(f, st + i * 8, 8)} />;
        })}>
        <path d={arcPath(0, 150, 322)} stroke={VIO} strokeWidth={14} fill="none" opacity={ease(f, w(0, 'one hundred'), 10)} />
      </Clock>
      <TimeChip>5:00</TimeChip>
      <RimLabel deg={75} r={440} start={w(0, 'one hundred')} color={VIO}>150°</RimLabel>
      <EqSplit x={RX} y={150} end={L4} parts={[[W('head start:', VIO), w(0, 'hour')], [T`5`, w(0, 'five steps')], [T`{}\times 30^\circ`, w(0, 'thirty')], [T`{}= 150^\circ`, w(0, 'one hundred')]]} />
      <EqSplit x={RX} y={275} end={L4} parts={[[W('minute hand:', GRN), w(1, 'minute')], [T`6^\circ`, w(1, 'six')], [W('per minute'), w(1, 'per')]]} />
      <EqSplit x={RX} y={375} end={L4} parts={[[W('hour hand:', VIO), w(1, 'hour')], [T`\dfrac{1}{2}`, w(1, 'one over two')], [W('degree per minute'), w(1, 'degree')]]} />
      <EqSplit x={RX} y={545} end={w(4, 'pick')} lastColor="#b36b00" parts={[[W('gain:', '#b36b00'), w(2, 'gains')], [T`6`, w(2, 'six')], [T`{}- \dfrac{1}{2}`, w(2, 'minus')], [T`{}= \dfrac{11}{2}`, w(2, 'eleven')], [W('degrees'), w(2, 'eleven')]]} />
      <EqSplit x={RX} y={170} size={68} parts={[[T`150`, w(3, 'one hundred')], [T`{}\div \dfrac{11}{2}`, w(3, 'divided')], [T`{}= \dfrac{300}{11}`, w(3, 'three hundred')]]} />
      <Chip x={RX} y={370} start={w(3, 'same')} color={OK} size={54}>✓ same as Solution 1</Chip>
      <Box x={RX} y={510} w={900} h={190} start={w(4, 'pick')} color={VIO} />
      <Label x={RX + 40} y={530} start={w(4, 'question')} center={false} size={56}>question about angles?</Label>
      <Label x={RX + 40} y={610} start={w(4, 'angles')} center={false} size={56} color={VIO} weight={900}>use degrees</Label>
    </>
  );
};

// ---------- traps ----------
const KX = 440, KY = 510, KS = 0.8; // trap clock
const TX = 860; // trap text
const NX = 360, NW = 1200, NY = 545; // number line 27..28
const nx = (v: number) => NX + NW * v;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const B = at(scene, 2), D = at(scene, 3), E = at(scene, 4);
  const red = f < B ? 0 : f < D ? 1 : f < E ? 3 : 4;
  const t = f < D ? 25 + ease(f, B, 14) : 30;
  const creep = ease(f, w(1, 'crept'), 40);
  const head = (start: number, end: number, time: string, tag: string, tagAt: number) => (
    <>
      {f >= start && f < end && <div style={{ position: 'absolute', left: TX, top: 270, fontSize: 110, lineHeight: 1.2, fontWeight: 900, color: RED }}>{time}</div>}
      <Chip x={TX + 290} y={300} start={tagAt} end={end} color={RED} soft size={56}>{tag}</Chip>
    </>
  );
  const up = w(3, 'up'), close = w(3, 'closer');
  const arrow = (from: number, to: number, y: number, p: number, color: string) => {
    const x = from + (to - from) * p, d = Math.sign(to - from);
    return p > 0.02 && <path d={`M${from} ${y} L${x} ${y} M${x - 26 * d} ${y - 20} L${x} ${y} L${x - 26 * d} ${y + 20}`} stroke={color} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
  };
  return (
    <>
      <ChoiceRow y={128} greenAt={-60} red={red} />
      {(f < D || f >= E) && (
        <Clock cx={KX} cy={KY} s={KS} t={t} creep={f < B ? creep : 1} glow={f < B ? { 5: ease(f, w(0, 'five', 1), 10) * (1 - creep) } : f >= E ? { 6: ease(f, w(4, 'six'), 10) } : {}}>
          {f < B && creep > 0.05 && <path d={arcPath(150, 150 + 12.5 * creep, 322)} stroke={VIO} strokeWidth={20} fill="none" />}
          {f >= w(2, 'is', 1) && f < D && <path d={arcPath(156, 163, 322)} stroke={AMB} strokeWidth={20} fill="none" />}
          {f >= w(5, 'fifteen') && <path d={arcPath(165, 180, 322)} stroke={AMB} strokeWidth={20} fill="none" />}
        </Clock>
      )}
      {/* A 5:25 */}
      {head(0, B, '5:25', 'hour hand frozen?', w(0, 'stood'))}
      <Label x={TX} y={460} start={w(0, 'still')} end={B} center={false} size={56}>as if it stayed on the 5</Label>
      <Label x={TX} y={560} start={w(1, 'crept')} end={B} center={false} size={56} color={VIO}>it crept about 2 marks</Label>
      <Label x={TX} y={660} start={w(1, 'ahead')} end={B} center={false} size={56} color={RED}>not caught yet</Label>
      {/* B 5:26 */}
      {head(B, D, '5:26', 'too early', w(2, 'too'))}
      <Label x={TX} y={480} start={w(2, 'minute')} end={D} center={false} size={56}>minute hand still <span style={{ color: '#b36b00', opacity: ease(f, w(2, 'is', 1), 8) }}>7° behind</span></Label>
      {/* D 5:28 */}
      {f >= D && f < E && (
        <>
          <Label x={1170} y={236} start={0} size={72} weight={900} color={RED}>5:28 rounds up</Label>
          <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
            <line x1={nx(0)} y1={NY} x2={nx(1)} y2={NY} stroke="#8d9ab3" strokeWidth={8} strokeLinecap="round" />
            {range(12).map((i) => <line key={i} x1={nx(i / 11)} x2={nx(i / 11)} y1={NY - (i % 11 ? 18 : 36)} y2={NY + (i % 11 ? 18 : 36)} stroke="#8d9ab3" strokeWidth={i % 11 ? 5 : 8} strokeLinecap="round" />)}
            {arrow(nx(3 / 11) + 30, nx(1) - 6, NY - 52, ease(f, up, 24), RED)}
            {arrow(nx(3 / 11) - 30, nx(0) + 6, NY - 52, ease(f, close, 18), OK)}
            <circle cx={nx(3 / 11)} cy={NY} r={20 * Math.min(1.1, pop(f, w(3, 'three')))} fill={AMB} stroke="#fff" strokeWidth={5} />
          </svg>
          <Label x={nx(0)} y={NY + 38} start={0} size={60} weight={900}>27</Label>
          <Label x={nx(1)} y={NY + 38} start={0} size={60} weight={900}>28</Label>
          <EqSplit x={nx(3 / 11)} y={NY - 238} center end={E} size={60} parts={[[T`27\,\dfrac{3}{11}`, w(3, 'three')]]} />
          <Label x={nx(7 / 11)} y={NY - 138} start={up} end={E} size={54} color={RED}>farther</Label>
          <EqSplit x={nx(0.5)} y={NY + 122} center end={E} size={60} parts={[[T`\dfrac{3}{11}`, w(3, 'three', 1)], [W('is closer to 0', OK), close], [W('than to 1'), close]]} />
        </>
      )}
      {/* E 5:30 */}
      {head(E, INF, '5:30', 'too late', w(4, 'too'))}
      <Label x={TX} y={440} start={w(4, 'aimed')} center={false} size={56}>as if you aimed at the 6</Label>
      <Label x={TX} y={550} start={w(5, 'hour')} center={false} size={56} color={VIO}>hour hand: halfway, 5 to 6</Label>
      <Label x={TX} y={660} start={w(5, 'minute')} center={false} size={56}>minute hand <span style={{ color: '#b36b00', opacity: ease(f, w(5, 'fifteen'), 8) }}>15° past it</span></Label>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; w: number; start?: number }> = ({ x, w, start = -20 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: 170, width: w, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 30, padding: '20px 40px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, textWrap: 'balance', opacity: ease(f, start, 10) }}>
      <span style={{ color: VIO }}>Between 8:00 and 9:00</span>
      , when do the hands point in exactly the same direction? To the nearest minute.
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Clock hr={8} glow={{ 8: ease(f, wf(scene, 0, 'eight'), 10), 9: ease(f, wf(scene, 0, 'nine'), 10) }} />
      <TimeChip>8:00</TimeChip>
      <VQ x={RX} w={1040} start={6} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={250} cy={390} s={0.6} hr={8} />
    <VQ x={470} w={880} />
    <Countdown scene={scene} seconds={5} x={1620} y={540} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0) => wf(scene, i, p, 0, 0, nth);
  const ans = w(3, 'eight');
  const go = w(2, 'time');
  const t = TV * ease(f, go, ans + 6 - go);
  return (
    <>
      <Clock hr={8} t={t}>
        <GapArc hr={8} t={t} p={ease(f, w(0, 'forty'), 20)} />
      </Clock>
      <RimLabel deg={240} start={w(0, 'forty')} end={go} color={VIO}>40</RimLabel>
      <TimeChip end={go}>8:00</TimeChip>
      <TimeChip start={ans} color={OK} solid>8:44</TimeChip>
      <EqSplit x={RX} y={330} end={w(1, 'four hundred')} parts={[[W('hour hand at mark', VIO), w(0, 'hour')], [T`40`, w(0, 'forty')]]} />
      <EqSplit x={RX} y={118} parts={[[T`40`, w(1, 'forty')], [T`{}\div \dfrac{11}{12}`, w(1, 'divided')], [T`{}= \dfrac{40 \times 12}{11}`, w(1, 'is')]]} />
      <EqSplit x={RX} y={294} parts={[[W('minutes:'), w(1, 'four hundred')], [T`\dfrac{480}{11}`, w(1, 'four hundred')], [T`{}= 43\,\dfrac{7}{11}`, w(2, 'forty-three')]]} />
      <EqSplit x={RX} y={470} parts={[[T`\dfrac{7}{11}`, w(2, 'seven', 1)], [T`{} > \dfrac{1}{2}`, w(2, 'more')], [W('round up', OK), w(2, 'round')]]} />
      <AnswerBox y={655} hour="8" min="44" start={go} reveal={ans} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string) => wf(scene, i, p);
  const o = (s: number) => ({ opacity: ease(f, s, 10) });
  return (
    <>
      <Box x={150} y={170} w={1620} h={290} start={-20} color={GRN} />
      <div style={{ position: 'absolute', left: 0, top: 205, width: 1920, textAlign: 'center', fontSize: 80, fontWeight: 900 }}>
        <span style={{ color: VIO, }}>head start</span> <span style={o(w(0, 'by'))}>÷</span> <span style={{ color: '#b36b00', ...o(w(0, 'gain')) }}>gain each minute</span>
      </div>
      <Label x={960} y={345} start={w(0, 'moment')} size={60}>= minutes until the hands meet</Label>
      <Box x={150} y={530} w={1620} h={190} start={w(1, 'save')} color={VIO} />
      <Label x={960} y={577} start={w(1, 'rounding')} size={76} weight={900}>Round at the very last step</Label>
      <SignOff start={at(scene, 2)} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-marks': SolMarks,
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

// YouTube thumbnail (`<slug>-thumb`): the 5:00 clock. No answer, no choices, no overlapping hands.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same', 'Spot', <span key="w" style={{ color: RED }}>When?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <svg width={570} height={570} viewBox="-315 -315 630 630">
        <ClockG hr={5} t={0} />
      </svg>
      <div style={{ position: 'absolute', right: -14, bottom: -14, background: RED, color: '#fff', borderRadius: 28, padding: '4px 30px', fontSize: 100, lineHeight: 1.2, fontWeight: 900 }}>5:??</div>
    </div>
  </ThumbFrame>
);
