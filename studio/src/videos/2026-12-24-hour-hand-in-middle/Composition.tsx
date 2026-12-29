import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-hour-hand-in-middle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const MIN = '#0cc281'; // minute hand
const HRC = '#7b61ff'; // hour hand
const OK = C.green;
const RED = C.red;
const AMB = '#f5b50a';
const MET = '#8d9ab3';
const INK = C.ink;
const MUTED = C.muted;

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
/** Scene-relative frame of the nth spoken occurrence of `word` in line i (words.json), plus `off`. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (const [w, t] of ws) {
    if (w === word) {
      if (seen++ === nth) return s.lines[i].from + t + off;
    }
  }
  throw new Error(`word "${word}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
const FR = (n: number | string, d: number | string) => T`\dfrac{${n}}{${d}}`;
const HALF = FR(1, 2);
const T2 = FR('t', 2);

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 72, color = INK, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 72, center = false, color = INK, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : INK }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = INK, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`; `cut` = hard cut at both ends (no blank frames between two groups). */
const Win: React.FC<{ from?: number; to?: number; cut?: boolean; children: React.ReactNode }> = ({ from = 0, to = INF, cut = false, children }) => {
  const f = useCurrentFrame();
  if (f < (cut ? from : from - 1) || f >= to) return null;
  const o = cut ? 1 : ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the clock (all angles in degrees, clockwise from the 12) ----------
type Clk = { cx: number; cy: number; R: number };
const LM = 0.63, LH = 0.43, LS = 0.61; // minute hand, hour hand, sector: all end short of the numbers
const pol = (c: Clk, r: number, deg: number): [number, number] => [c.cx + c.R * r * Math.sin((deg * Math.PI) / 180), c.cy - c.R * r * Math.cos((deg * Math.PI) / 180)];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const run = (f: number, s: number, e: number, a: number, b: number) => interpolate(f, [s, e], [a, b], clamp);
const Svg: React.FC<{ o?: number; children: React.ReactNode }> = ({ o = 1, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>{children}</svg>
);

/** `nums` = opacity of the numbers 1 to 11; the 12 always stays (the angle is measured from it). */
const Dial: React.FC<{ c: Clk; nums?: number }> = ({ c, nums = 1 }) => (
  <Svg>
    <circle cx={c.cx} cy={c.cy} r={c.R} fill="#fff" stroke="#cfd4e2" strokeWidth={Math.max(6, c.R * 0.03)} style={{ filter: 'drop-shadow(0 6px 14px rgba(30,40,80,0.10))' }} />
    {Array.from({ length: 12 }, (_, k) => {
      const [tx, ty] = pol(c, 0.8, k * 30);
      return (
        <text key={k} opacity={k ? nums : 1} x={tx} y={ty} fontSize={Math.max(48, Math.round(c.R * 0.2))} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={INK}>{k || 12}</text>
      );
    })}
  </Svg>
);

const Hands: React.FC<{ c: Clk; hour: number; min: number; hourO?: number; hourColor?: string; hl?: 'min' | 'hour' | null }> = ({ c, hour, min, hourO = 1, hourColor = HRC, hl = null }) => {
  const [mx, my] = pol(c, LM, min);
  const [hx, hy] = pol(c, LH, hour);
  const wm = Math.max(10, c.R * 0.045), wh = Math.max(16, c.R * 0.075);
  const l = (x: number, y: number, stroke: string, w: number, o = 1) => <line x1={c.cx} y1={c.cy} x2={x} y2={y} stroke={stroke} strokeWidth={w} strokeLinecap="round" opacity={o} />;
  return (
    <Svg>
      {hl === 'hour' && l(hx, hy, HRC, wh + 26, 0.25)}
      {hl === 'min' && l(mx, my, MIN, wm + 26, 0.25)}
      {l(mx, my, MIN, wm)}
      {l(hx, hy, hourColor, wh, hourO)}
      <circle cx={c.cx} cy={c.cy} r={Math.max(9, c.R * 0.045)} fill={INK} />
    </Svg>
  );
};

/** Pale sector from a0 to a1, optionally with a small equal-angle mark. */
const Sector: React.FC<{ c: Clk; a0: number; a1: number; color: string; start?: number; tick?: number; r?: number }> = ({ c, a0, a1, color, start = -20, tick = INF, r = LS }) => {
  const f = useCurrentFrame();
  if (f < start || a1 - a0 < 0.5) return null;
  const [x0, y0] = pol(c, r, a0), [x1, y1] = pol(c, r, a1), mid = (a0 + a1) / 2;
  const [t0, u0] = pol(c, r - 0.1, mid), [t1, u1] = pol(c, r + 0.08, mid);
  return (
    <Svg o={ease(f, start, 10)}>
      <path d={`M ${c.cx} ${c.cy} L ${x0} ${y0} A ${c.R * r} ${c.R * r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`} fill={color} fillOpacity={0.26} stroke={color} strokeOpacity={0.55} strokeWidth={4} strokeLinejoin="round" />
      {f >= tick && <line x1={t0} y1={u0} x2={t1} y2={u1} stroke={INK} strokeWidth={9} strokeLinecap="round" opacity={ease(f, tick, 8)} />}
    </Svg>
  );
};

/** Arc outside the rim, drawn from a0 to a1. */
const Rim: React.FC<{ c: Clk; a0: number; a1: number; color: string; start: number; dur?: number; end?: number }> = ({ c, a0, a1, color, start, dur = 24, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const r = c.R * 1.08, circ = 2 * Math.PI * r, sweep = (a1 - a0) * ease(f, start, dur);
  if (sweep < 1) return null;
  return (
    <Svg o={1 - ease(f, end - 7, 7)}>
      <circle cx={c.cx} cy={c.cy} r={r} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" strokeDasharray={`${(circ * sweep) / 360} ${circ}`} transform={`rotate(${a0 - 90} ${c.cx} ${c.cy})`} />
    </Svg>
  );
};
/** Degree label just outside the rim arc (pushed out by its own half size, so it never touches the arc). */
const Deg: React.FC<{ c: Clk; a: number; start: number; end?: number; color: string; children: string }> = ({ c, a, children, ...p }) => {
  const [x, y] = pol(c, 1.13, a), t = (a * Math.PI) / 180;
  return <Label x={x + Math.sin(t) * (children.length * 16 + 10)} y={y - Math.cos(t) * 38 - 36} size={60} weight={900} {...p}>{children}</Label>;
};
/** The ghost hand: dashed, always at double the hour hand's angle. */
const Ghost: React.FC<{ c: Clk; a: number; start?: number }> = ({ c, a, start = -20 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const [x, y] = pol(c, LM, a);
  return <Svg o={ease(f, start, 12)}><line x1={c.cx} y1={c.cy} x2={x} y2={y} stroke={HRC} strokeOpacity={0.6} strokeWidth={22} strokeDasharray="30 13" /></Svg>;
};

/** The clue on a blank dial, off-scale: hour hand at 45, minute hand at 90. */
const SK = { hour: 45, min: 90 };
const Sketch: React.FC<{ c: Clk; s1?: number; s2?: number; tick?: number; tag?: boolean }> = ({ c, s1 = -20, s2 = -20, tick = -20, tag = true }) => (
  <>
    <Dial c={c} nums={0} />
    <Sector c={c} a0={0} a1={SK.hour} color={HRC} start={s1} tick={Math.max(s1, tick)} />
    <Sector c={c} a0={SK.hour} a1={SK.min} color={MIN} start={s2} tick={Math.max(s2, tick)} />
    <Hands c={c} hour={SK.hour} min={SK.min} />
    {tag && <Label x={c.cx} y={c.cy + c.R + 14} start={-20} size={48} color={MUTED}>not to scale</Label>}
  </>
);

// ---------- the choice row and the question cards ----------
const CHOICES = [['A', '2:20'], ['B', '2:22'], ['C', '2:24'], ['D', '2:30'], ['E', '2:40']];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; redAt?: (number | undefined)[] }> = ({ x, y, pulses = [], greenAt = INF, start = -20, redAt = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const r = redAt[i];
        const red = r !== undefined && f >= r;
        const now = red && !redAt.some((o) => o !== undefined && o > r && f >= o); // the trap being told
        const on = green || now;
        const bg = green ? OK : now ? RED : C.card;
        return (
          <div key={l} style={{ position: 'relative', width: 226, boxSizing: 'border-box', textAlign: 'center', whiteSpace: 'nowrap', background: bg, color: on ? '#fff' : red ? RED : INK, border: `4px solid ${on ? bg : p > 0.01 ? HRC : 'transparent'}`, borderRadius: 18, padding: '6px 0', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${green ? lerp(0.85, 1, pop(f, greenAt)) : 1 + 0.08 * p})` }}>
            <span style={{ color: on ? '#fff' : red ? RED : HRC, marginRight: 10 }}>{l}</span>
            {v}
            {green && <span style={{ position: 'absolute', right: -20, top: -34, width: 64, height: 64, borderRadius: 32, background: '#fff', border: `5px solid ${OK}`, boxSizing: 'border-box', color: OK, fontSize: 48, lineHeight: '52px' }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const cardStyle = (x: number, y: number, w: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 50, fontWeight: 700, lineHeight: 1.36 });
/** Highlight at a constant weight: lib's Mark turns bolder and re-wraps the card. */
const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = on >= INF ? 0 : ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8 }}>{children}</span>;
};
const NB = '\u00a0';
const QCard: React.FC<{ x: number; y: number; w: number; start?: number; m1?: number; m2?: number; m3?: number }> = ({ x, y, w, start = -20, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardStyle(x, y, w), ...fadeUp(f, start, 8) }}>
      At a time <Hi on={m1}>between 2:00 and{NB}3:00</Hi>, the hour hand <Hi on={m3}>exactly splits in half</Hi> the angle <Hi on={m2}>measured clockwise from the{NB}12 to the minute hand</Hi>. What time is it?
    </div>
  );
};
const VCard: React.FC<{ x: number; y: number; w: number; start?: number }> = ({ x, y, w, start = -20 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...cardStyle(x, y, w), ...fadeUp(f, start, 8) }}>
      Now it is between 1:00 and{NB}2:00. When does the hour hand exactly split in half the angle measured clockwise from the{NB}12 to the minute hand?
    </div>
  );
};

/** "t = [box]": dashed and empty until `fill`. */
const Box: React.FC<{ x: number; y: number; start: number; fill: number; label: React.ReactNode; value: string; w?: number }> = ({ x, y, start, fill, label, value, w = 220 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const on = f >= fill;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 24, whiteSpace: 'nowrap', fontSize: 60, fontWeight: 900, opacity: ease(f, start, 10) }}>
      {label}
      <div style={{ width: w, height: 104, boxSizing: 'border-box', borderRadius: 26, border: `6px ${on ? 'solid' : 'dashed'} ${on ? OK : MET}`, background: on ? OK : '#fff', color: on ? '#fff' : MET, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, transform: `scale(${on ? lerp(0.9, 1, pop(f, fill)) : 1})` }}>{on ? value : '?'}</div>
    </div>
  );
};

// ---------- scene geometry ----------
const BIG: Clk = { cx: 560, cy: 460, R: 310 };
const LEFT: Clk = { cx: 330, cy: 400, R: 220 };
const PC: Clk = { cx: 270, cy: 380, R: 200 };
const SC: Clk = { cx: 300, cy: 440, R: 215 }; // solutions and variant answer
const X = 720; // left edge of the working

// ---------- question ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const beat = wd(scene, 0, 'watch');
  const pulse = 1 + 0.03 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - beat) / 24)));
  const [qx, qy] = pol(BIG, 0.44, 30);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${pulse})`, transformOrigin: `${BIG.cx}px ${BIG.cy}px` }}>
        <Dial c={BIG} />
        <Hands c={BIG} hour={60} min={0} />
        <Label x={qx} y={qy - 60} start={wd(scene, 0, 'angle')} size={100} weight={900} color={MET}>?</Label>
      </div>
      <Label x={1010} y={330} center={false} start={wd(scene, 0, 'share')} size={88} weight={900}>A fair share</Label>
      <Label x={1010} y={450} center={false} start={wd(scene, 0, 'angle')} size={64} color={MUTED}>of an angle?</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 24);
  const c = { cx: lerp(BIG.cx, LEFT.cx, k), cy: lerp(BIG.cy, LEFT.cy, k), R: lerp(BIG.R, LEFT.R, k) };
  const L3 = at(scene, 2);
  const m0 = wd(scene, 2, 'clockwise'), m1 = wd(scene, 2, 'minute');
  const hour = wd(scene, 3, 'hour'), half = wd(scene, 3, 'half');
  const min = SK.min * ease(f, m0, m1 - m0);
  return (
    <>
      <Dial c={c} nums={1 - ease(f, L3 - 4, 14)} />
      <Sector c={c} a0={0} a1={SK.hour} color={HRC} start={half} tick={half} />
      <Sector c={c} a0={SK.hour} a1={SK.min} color={MIN} start={half} tick={half} />
      {f >= m0 && <Rim c={c} a0={0} a1={Math.max(1, min)} color={MIN} start={-60} dur={1} />}
      <Hands c={c} hour={f < hour ? 60 : SK.hour} min={min} hourO={f < hour ? 1 - ease(f, L3 - 4, 14) : ease(f, hour, 10)} />
      <Label x={c.cx} y={c.cy + c.R + 14} start={L3 + 6} size={48} color={MUTED}>not to scale</Label>
      <QCard x={640} y={140} w={1230} start={10} m1={wd(scene, 1, 'two')} m2={wd(scene, 2, 'clockwise')} m3={wd(scene, 3, 'splits')} />
      <ChoiceRow x={640} y={500} start={36} pulses={[wd(scene, 4, 'two'), wd(scene, 4, 'twenty-two'), wd(scene, 4, 'twenty-four'), wd(scene, 4, 'thirty'), wd(scene, 4, 'forty')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const s1 = wd(scene, 0, 'one'), s2 = wd(scene, 1, 'one');
  return (
    <>
      <Sketch c={LEFT} s1={s1} s2={s2} />
      <QCard x={640} y={140} w={1230} m3={wd(scene, 0, 'splitting')} />
      <ChoiceRow x={640} y={500} />
      <Chip x={640} y={690} start={s1} color={HRC} size={50}>12 to hour hand</Chip>
      <Label x={1120} y={690} start={s2} size={64} weight={900}>=</Label>
      <Chip x={1170} y={690} start={s2} color={MIN} size={50}>hour hand to minute hand</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Sketch c={PC} />
    <QCard x={510} y={140} w={840} />
    <ChoiceRow x={60} y={690} />
    <Countdown scene={scene} seconds={5} x={1610} y={480} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Half = () => <span style={{ fontSize: '1.4em', lineHeight: 0.8 }}>½</span>;
const Speeds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const rows = wd(scene, 3, 'hour', 0, -12); // the head start chip stays until the new rows start
  const sixty = wd(scene, 2, 'sixty');
  return (
    <>
      <Dial c={SC} />
      <Rim c={SC} a0={0} a1={359} color={MIN} start={wd(scene, 0, 'turns')} dur={40} end={L2} />
      <Rim c={SC} a0={60} a1={90} color={HRC} start={wd(scene, 1, 'turns')} dur={24} end={L3} />
      <Sector c={SC} a0={0} a1={60} color={HRC} start={sixty} />
      <Hands c={SC} hour={60} min={0} hl={f >= L3 ? 'hour' : f >= L2 ? 'hour' : f >= wd(scene, 0, 'minute') ? 'min' : null} />
      <Label x={SC.cx} y={740} start={-20} size={56} color={MUTED}>2:00</Label>
      <Deg c={SC} a={76} start={wd(scene, 1, 'thirty')} end={L3} color={HRC}>30°</Deg>
      <Deg c={SC} a={34} start={sixty} color={HRC}>60°</Deg>
      <Win cut from={-20} to={rows}>
        <EqSplit x={X} y={140} size={68} parts={[[<span key="m" style={{ color: MIN }}>minute hand:</span>, -20], [T`360^\circ`, wd(scene, 0, 'three')], [T`\div\;60 = 6^\circ`, wd(scene, 0, 'six')], [W('per minute'), wd(scene, 0, 'per')]]} />
        <EqSplit x={X} y={260} size={68} parts={[[<span key="h" style={{ color: HRC }}>hour hand:</span>, wd(scene, 1, 'hour')], [T`30^\circ`, wd(scene, 1, 'thirty')], [T`\div\;60 = ${HALF}{}^\circ`, wd(scene, 1, 'one')], [W('per minute'), wd(scene, 1, 'per')]]} />
        <Chip x={X} y={490} start={wd(scene, 2, 'head')} color={HRC} soft size={56}>head start at 2:00: 60°</Chip>
      </Win>
      <Win cut from={rows}>
        <Label x={X} y={140} center={false} start={rows - 12} size={56} color={MUTED}>t minutes after 2:00</Label>
        <EqSplit x={X} y={230} size={84} parts={[[<span key="h" style={{ color: HRC }}>hour hand:</span>, wd(scene, 3, 'hour')], [T`60`, wd(scene, 3, 'sixty')], [T`+\;${T2}`, wd(scene, 3, 'plus')]]} />
        <Label x={X} y={450} center={false} start={wd(scene, 3, 'plus')} size={50} color={MUTED}>head start, then <Half />° each minute</Label>
        <EqSplit x={X} y={575} size={84} parts={[[<span key="m" style={{ color: MIN }}>minute hand:</span>, wd(scene, 3, 'minute')], [T`6t`, wd(scene, 3, 'six')]]} />
        <Label x={X} y={695} center={false} start={wd(scene, 3, 'six')} size={50} color={MUTED}>no head start, 6° each minute</Label>
      </Win>
    </>
  );
};

const Bars: React.FC<{ s1: number; s2: number; s3: number; s4: number }> = ({ s1, s2, s3, s4 }) => {
  const f = useCurrentFrame();
  const W1 = 480;
  const bar = (x: number, y: number, w: number, color: string, start: number, text: string) => (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 92, boxSizing: 'border-box', borderRadius: 16, background: `${color}42`, border: `4px solid ${color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 800, opacity: ease(f, start, 10) }}>{text}</div>
  );
  return (
    <>
      {bar(X, 300, W1, HRC, s1, 'hour angle')}
      {bar(X + W1 + 8, 300, W1, HRC, s2, 'hour angle')}
      {bar(X, 410, 2 * W1 + 8, MIN, s3, 'minute angle')}
      <Label x={X + W1} y={530} start={s4} size={54} color={MUTED}>two equal parts make the whole</Label>
    </>
  );
};

const Double: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L7 = at(scene, 6);
  const a = wd(scene, 5, 'twenty-four'), end = lineEnd(scene, 5);
  const m = run(f, a, a + 14, 0, 24);
  const s72 = wd(scene, 6, 'seventy-two'), s144 = wd(scene, 7, 'one'), half = wd(scene, 7, 'half');
  return (
    <>
      <Confetti x={1500} y={600} start={end} seed={7} />
      {f < a + 10 && <Sketch c={SC} />}
      {f >= a && (
        <Win from={a}>
          <Dial c={SC} />
          <Sector c={SC} a0={0} a1={72} color={HRC} start={L7} />
          <Sector c={SC} a0={72} a1={144} color={MIN} start={half} />
          <Rim c={SC} a0={0} a1={144} color={MIN} start={wd(scene, 7, 'six')} dur={50} />
          <Hands c={SC} hour={60 + m / 2} min={6 * m} />
          <Label x={SC.cx} y={740} start={a} size={56} color={OK} weight={900}>2:24</Label>
        </Win>
      )}
      <Deg c={SC} a={36} start={s72} color={HRC}>72°</Deg>
      <Deg c={SC} a={144} start={s144} color={MIN}>144°</Deg>
      <Deg c={SC} a={106} start={wd(scene, 7, 'seventy-two')} color={MIN}>72°</Deg>
      <EqSplit x={X} y={116} size={70} parts={[[<span key="m" style={{ color: MIN }}>minute angle</span>, wd(scene, 0, 'minute')], [T`= 2\,\times`, wd(scene, 0, 'double')], [<span key="h" style={{ color: HRC }}>hour angle</span>, wd(scene, 0, 'hour')]]} />
      <Win cut from={-20} to={L2}><Bars s1={wd(scene, 0, 'two')} s2={wd(scene, 0, 'equal')} s3={-20} s4={wd(scene, 0, 'parts')} /></Win>
      <Win cut from={L2} to={L7}>
        <EqSplit x={X} y={226} size={62} parts={[[T`2\left(60 + ${T2}\right)`, L2 - 12], [T`= 120`, wd(scene, 1, 'one')], [T`+\;t`, wd(scene, 1, 'just')]]} />
        <EqSplit x={X} y={410} size={72} parts={[[T`6t`, wd(scene, 2, 'six')], [T`= 120`, wd(scene, 2, 'one')], [T`+\;t`, wd(scene, 2, 'plus')]]} />
        <EqSplit x={X} y={494} size={72} parts={[[T`5t`, wd(scene, 3, 'five')], [T`= 120`, wd(scene, 3, 'one')]]} />
        <Label x={1240} y={508} center={false} start={wd(scene, 3, 'both')} end={at(scene, 5)} size={50} color={MUTED}>take t from both sides</Label>
      </Win>
      <Win cut from={L7}>
        <EqSplit x={X} y={235} size={76} parts={[[<span key="h" style={{ color: HRC }}>hour hand:</span>, L7 - 12], [T`60 + 12`, wd(scene, 6, 'twelve')], [T`= 72`, s72]]} />
        <Label x={1580} y={250} center={false} start={wd(scene, 6, 'twelve')} size={50} color={MUTED}>24 ÷ 2 = 12</Label>
        <EqSplit x={X} y={345} size={76} parts={[[<span key="m" style={{ color: MIN }}>minute hand:</span>, wd(scene, 7, 'minute')], [T`6 \times 24`, wd(scene, 7, 'six')], [T`= 144`, s144]]} />
        <EqSplit x={X} y={455} size={76} parts={[[T`144 \div 2`, half], [T`= 72`, wd(scene, 7, 'seventy-two')], [<span key="c" style={{ color: OK, fontSize: 76 }}>✓</span>, wd(scene, 7, 'works')]]} />
      </Win>
      <Box x={X} y={582} start={wd(scene, 4, 'time')} fill={a} label={<Tex tex="t =" size={80} color={INK} />} value="24" />
      <Label x={1140} y={600} center={false} start={wd(scene, 4, 'five')} end={wd(scene, 5, 'minutes')} size={56} color={MUTED}>120 ÷ 5</Label>
      <Label x={1140} y={600} center={false} start={wd(scene, 5, 'minutes')} size={56}>minutes past 2:00</Label>
      <ChoiceRow x={640} y={720} start={wd(scene, 4, 'divide')} greenAt={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = run(f, wd(scene, 4, 'divide'), wd(scene, 4, 'twenty-four'), 0, 24);
  const s120 = wd(scene, 1, 'one'), gap = wd(scene, 4, 'gap');
  return (
    <>
      <Dial c={SC} />
      <Rim c={SC} a0={0} a1={120} color={HRC} start={s120} dur={30} end={gap} />
      <Sector c={SC} a0={6 * m} a1={120 + m} color={AMB} start={gap} />
      <Ghost c={SC} a={120 + m} start={wd(scene, 0, 'ghost')} />
      <Hands c={SC} hour={60 + m / 2} min={6 * m} />
      <Deg c={SC} a={90} start={s120} end={wd(scene, 4, 'divide')} color={HRC}>120°</Deg>
      <Label x={SC.cx} y={740} start={-20} size={56} color={MUTED}>{m >= 24 ? '2:24' : m > 0 ? '…' : '2:00'}</Label>
      <Label x={X} y={140} center={false} start={-20} end={wd(scene, 0, 'double')} size={60}>Another way: a chase</Label>
      <Chip x={X} y={135} start={wd(scene, 0, 'double')} color={HRC} size={52}>ghost hand = 2 × hour hand</Chip>
      <Label x={X} y={228} center={false} start={wd(scene, 1, 'ghost')} size={56}>at 2:00: <span style={{ color: HRC, opacity: ease(f, s120, 8) }}>120°, on the 4</span></Label>
      <Win cut from={at(scene, 2)} to={at(scene, 3)}>
        <EqSplit x={X} y={315} size={76} parts={[[<span key="h" style={{ color: HRC }}>hour hand:</span>, wd(scene, 2, 'hour')], [T`${HALF}{}^\circ`, wd(scene, 2, 'half')], [W('per minute'), wd(scene, 2, 'each')]]} />
        <EqSplit x={X} y={555} size={76} parts={[[<span key="g" style={{ color: HRC }}>ghost:</span>, wd(scene, 2, 'so')], [T`2 \times ${HALF}{}^\circ`, wd(scene, 2, 'ghost')], [T`= 1^\circ`, wd(scene, 2, 'one')], [W('per minute'), wd(scene, 2, 'whole')]]} />
      </Win>
      <Win cut from={at(scene, 3)}>
        <EqSplit x={X} y={315} size={68} parts={[[<span key="g" style={{ color: HRC }}>ghost:</span>, -20], [T`1^\circ`, -20], [W('per minute'), -20]]} />
      </Win>
      <EqSplit x={X} y={410} size={68} parts={[[<span key="m" style={{ color: MIN }}>minute hand:</span>, wd(scene, 3, 'minute')], [T`6^\circ`, wd(scene, 3, 'six')], [W('per minute'), wd(scene, 3, 'degrees')]]} />
      <EqSplit x={X} y={505} size={68} parts={[[W('gain:'), wd(scene, 3, 'gains')], [T`6 - 1 = 5^\circ`, wd(scene, 3, 'five')], [W('per minute'), wd(scene, 3, 'every')]]} />
      <EqSplit x={X} y={610} size={80} parts={[[T`120`, wd(scene, 4, 'one')], [T`\div\;5`, wd(scene, 4, 'five')], [T`= 24`, wd(scene, 4, 'twenty-four')], [W('minutes'), wd(scene, 4, 'minutes')], [<span key="c" style={{ color: OK, fontSize: 76 }}>✓</span>, wd(scene, 4, 'same')]]} />
      <Chip x={X} y={738} start={wd(scene, 5, 'picture')} color={HRC} size={50} soft>Pick it to picture a race</Chip>
    </>
  );
};

// ---------- traps: one clock, its hands cut to each true time together with the choice chip ----------
const TX = 720;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // A, B, D, E: each card switches on its spoken time, so the last result before it stays up 2 s
  const s = [-20, wd(scene, 3, 'twenty-two'), wd(scene, 5, 'two'), wd(scene, 6, 'forty')];
  const now = f >= s[3] ? 3 : f >= s[2] ? 2 : f >= s[1] ? 1 : 0;
  const m = [20, 22, 30, 40][now], min = 6 * m;
  const crept = wd(scene, 2, 'crept');
  const hour = now ? 60 + m / 2 : run(f, crept, wd(scene, 2, 'seventy'), 60, 70);
  const frozen = now === 0 && f < crept;
  const from = [wd(scene, 1, 'sixty'), s[1] - 12, INF, s[3] - 12][now];
  const s60 = wd(scene, 0, 'sixty'), s70 = wd(scene, 2, 'seventy'), s90 = wd(scene, 5, 'ninety'), s75 = wd(scene, 5, 'seventy-five');
  const [d0, d1] = [pol(SC, LS, 90), pol(SC, LS, 160)];
  const shares = wd(scene, 6, 'double');
  return (
    <>
      <Dial c={SC} />
      <Sector key={now} c={SC} a0={0} a1={hour} color={HRC} start={now === 0 ? s60 : from} />
      <Sector key={`${now}b`} c={SC} a0={hour} a1={min} color={MIN} start={from} />
      {now === 2 && f >= s90 && <Svg o={ease(f, s90, 8)}><line x1={SC.cx} y1={SC.cy} x2={d0[0]} y2={d0[1]} stroke={RED} strokeWidth={9} strokeDasharray="20 12" /></Svg>}
      {now === 3 && f >= shares && <Svg o={ease(f, shares, 8)}><line x1={SC.cx} y1={SC.cy} x2={d1[0]} y2={d1[1]} stroke={MIN} strokeWidth={6} strokeDasharray="16 10" /></Svg>}
      <Hands c={SC} hour={hour} min={min} hourColor={frozen ? MET : HRC} />
      <Label x={SC.cx} y={740} start={-20} size={56} color={RED}>{CHOICES[[0, 1, 3, 4][now]][1]}</Label>
      <Deg c={SC} a={34} start={s60} end={s70} color={MUTED}>60°</Deg>
      <Deg c={SC} a={34} start={s70} end={s[1]} color={HRC}>70°</Deg>
      <Deg c={SC} a={102} start={wd(scene, 3, 'sixty')} end={s[2]} color={RED}>60°?</Deg>
      <Deg c={SC} a={96} start={s90} end={s[3]} color={RED}>90°</Deg>
      <Deg c={SC} a={42} start={s75} end={s[3]} color={HRC}>75°</Deg>
      <ChoiceRow x={640} y={140} redAt={[s[0], s[1], undefined, s[2], s[3]]} />
      <Win cut from={-20} to={s[1]}>
        <Label x={TX} y={300} center={false} start={-20} end={wd(scene, 0, 'freezes')} size={60}>What goes wrong at 2:20?</Label>
        <Label x={TX} y={300} center={false} start={wd(scene, 0, 'freezes')} size={60} color={RED}>hour hand frozen on the 2 ✗</Label>
        <EqSplit x={TX} y={415} size={64} parts={[[T`2 \times 60`, wd(scene, 1, 'double')], [T`= 120`, wd(scene, 1, 'one')]]} />
        <EqSplit x={TX + 490} y={415} size={64} parts={[[T`120 \div 6`, wd(scene, 1, 'gets')], [T`= 20`, wd(scene, 1, 'twenty', 1)], [W('minutes'), wd(scene, 1, 'minutes')]]} />
        <Label x={TX} y={530} center={false} start={wd(scene, 2, 'hour')} size={60} color={HRC}>really: the hour hand crept on</Label>
        <EqSplit x={TX} y={630} size={76} parts={[[T`2 \times 70`, wd(scene, 2, 'double')], [T`= 140`, wd(scene, 2, 'one')], [<span key="n" style={{ color: RED }}>not 120</span>, wd(scene, 2, 'not')]]} />
      </Win>
      <Win cut from={s[1]} to={s[2]}>
        <Label x={TX} y={300} center={false} start={s[1] - 12} size={60}>Are the two parts equal?</Label>
        <Label x={TX} y={410} center={false} start={wd(scene, 3, 'kept')} size={60} color={RED}>second part kept at 60° ✗</Label>
        <Label x={TX} y={520} center={false} start={wd(scene, 4, 'first')} size={60} color={HRC}>first part: already past 60°</Label>
        <Label x={TX} y={630} center={false} start={wd(scene, 4, "aren't")} size={64} weight={900} color={RED}>not equal</Label>
      </Win>
      <Win cut from={s[2]} to={s[3]}>
        <Label x={TX} y={300} center={false} start={s[2] - 12} size={60}>Is the hour hand in the middle?</Label>
        <Label x={TX} y={410} center={false} start={wd(scene, 5, 'half')} size={60}>half of the minute angle: <span style={{ color: RED, opacity: ease(f, s90, 8) }}>90°</span></Label>
        <Label x={TX} y={520} center={false} start={wd(scene, 5, 'hour')} size={60} color={HRC}>hour hand: <span style={{ opacity: ease(f, s75, 8) }}>only 75°</span></Label>
      </Win>
      <Win cut from={s[3]}>
        <Label x={TX} y={300} center={false} start={s[3] - 12} size={60}>Where does the hour hand cut?</Label>
        <Label x={TX} y={410} center={false} start={wd(scene, 6, 'second')} size={60} color={RED}>second part = 2 × first part ✗</Label>
        <EqSplit x={TX} y={530} size={80} parts={[[W('hour hand cuts off'), wd(scene, 7, 'cuts')], [FR(1, 3), wd(scene, 7, 'one')]]} />
        <EqSplit x={TX + 720} y={530} size={80} parts={[[<span key="n" style={{ color: RED }}>not</span>, wd(scene, 7, 'not')], [FR(1, 2), wd(scene, 7, 'half')]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Dial c={LEFT} />
    <Hands c={LEFT} hour={30} min={0} />
    <Chip x={640} y={150} start={0} color={HRC} size={56}>Your turn!</Chip>
    <VCard x={640} y={270} w={1230} start={wd(scene, 0, 'same')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Dial c={PC} />
    <Hands c={PC} hour={30} min={0} />
    <VCard x={510} y={140} w={840} />
    <Countdown scene={scene} seconds={5} x={1610} y={480} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = wd(scene, 3, 'twelve'), end = lineEnd(scene, 3);
  const m = run(f, a, a + 14, 0, 12);
  const s36 = wd(scene, 4, 'thirty-six'), s72 = wd(scene, 4, 'seventy-two'), ex = wd(scene, 4, 'exactly');
  return (
    <>
      <Confetti x={1550} y={620} start={end} seed={11} />
      <Dial c={SC} />
      <Sector c={SC} a0={0} a1={36} color={HRC} start={s36} tick={ex} />
      <Sector c={SC} a0={36} a1={72} color={MIN} start={s72} tick={ex} />
      <Rim c={SC} a0={0} a1={72} color={MIN} start={wd(scene, 4, 'minute')} dur={30} />
      <Hands c={SC} hour={30 + m / 2} min={6 * m} />
      <Deg c={SC} a={15} start={wd(scene, 0, 'thirty')} end={a} color={HRC}>30°</Deg>
      <Deg c={SC} a={22} start={s36} color={HRC}>36°</Deg>
      <Deg c={SC} a={76} start={s72} color={MIN}>72°</Deg>
      <Label x={SC.cx} y={740} start={-20} size={56} color={f >= a ? OK : MUTED} weight={900}>{f >= a ? '1:12' : '1:00'}</Label>
      <EqSplit x={X} y={112} size={68} parts={[[<span key="h" style={{ color: HRC }}>hour hand:</span>, wd(scene, 0, 'hour')], [T`30`, wd(scene, 0, 'thirty')], [T`+\;${T2}`, wd(scene, 0, 'plus')]]} />
      <EqSplit x={X} y={280} size={70} parts={[[<span key="d" style={{ color: HRC }}>doubled:</span>, wd(scene, 1, 'double')], [T`60`, wd(scene, 1, 'sixty')], [T`+\;t`, wd(scene, 1, 'plus')]]} />
      <EqSplit x={X} y={370} size={70} parts={[[T`6t`, wd(scene, 1, 'six')], [T`= 60`, wd(scene, 1, 'sixty', 1)], [T`+\;t`, wd(scene, 1, 'plus', 1)]]} />
      <EqSplit x={X} y={460} size={70} parts={[[T`5t`, wd(scene, 2, 'five')], [T`= 60`, wd(scene, 2, 'sixty')]]} />
      <Box x={X} y={560} start={wd(scene, 2, 'time')} fill={a} label="time:" value="1:12" w={260} />
      <EqSplit x={X} y={690} size={76} parts={[[T`72 \div 2 = 36`, ex], [<span key="c" style={{ color: OK, fontSize: 76 }}>✓</span>, wd(scene, 4, 'half')]]} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const look = wd(scene, 2, 'look');
  return (
    <>
      <Win from={-20} to={look + 14}>
        <EqSplit x={960} y={118} center size={84} parts={[[W('angle'), -20], [T`=`, wd(scene, 0, 'as')], [W('head start'), wd(scene, 0, 'head')], [T`+`, wd(scene, 0, 'plus')], [W('speed'), wd(scene, 0, 'speed')], [T`\times`, wd(scene, 0, 'times')], [W('time'), wd(scene, 0, 'time')]]} />
        <EqSplit x={560} y={258} size={68} parts={[[<span key="h" style={{ color: HRC }}>hour hand:</span>, -20], [T`60 + ${T2}`, wd(scene, 0, 'head')]]} />
        <EqSplit x={560} y={430} size={68} parts={[[<span key="m" style={{ color: MIN }}>minute hand:</span>, -20], [T`6t`, wd(scene, 0, 'head')]]} />
        <EqSplit x={960} y={548} center size={72} parts={[[W('two equal angles'), wd(scene, 1, 'clue')], [T`\rightarrow`, wd(scene, 1, 'into')], [T`6t = 2\left(60 + ${T2}\right)`, wd(scene, 1, 'equation')]]} />
      </Win>
      <SignOff start={look} text="Look for the fair split!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-speeds': Speeds,
  'sol1-double': Double,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// Thumbnail: the off-scale clue on a blank dial. No numbers besides the 12, no time.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Fair', <span key="s" style={{ color: RED }}>Split?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 600 }}>
      <Sketch c={{ cx: 310, cy: 300, R: 285 }} tag={false} />
    </div>
  </ThumbFrame>
);
