import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-clock-angles-in-sevens';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const MIN = '#0cc281'; // minute hand
const HRC = '#7b61ff'; // hour hand
const OK = C.green;
const RED = C.red;
const GOLD = '#f5b50a';
const INK = C.ink;
const MUTED = C.muted;
const GREY = '#c9cfdd';

const FR = (n: number | string, d: number | string) => T`\dfrac{${n}}{${d}}`;
void FR;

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

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string }> = ({ x, y, w, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: color, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; size?: number }> = ({ x, y, value, start, size = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the clock ----------
const pol = (cx: number, cy: number, r: number, deg: number): [number, number] => [cx + r * Math.sin((deg * Math.PI) / 180), cy - r * Math.cos((deg * Math.PI) / 180)];

const Dial: React.FC<{ cx: number; cy: number; R: number; start?: number; end?: number; numerals?: boolean }> = ({ cx, cy, R, start = 0, end = INF, numerals = true }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const fs = Math.max(48, Math.round(R * 0.2));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} width={1920} height={1080}>
      <circle cx={cx} cy={cy} r={R} fill="#fff" stroke="#cfd4e2" strokeWidth={Math.max(6, R * 0.03)} style={{ filter: 'drop-shadow(0 6px 14px rgba(30,40,80,0.10))' }} />
      {Array.from({ length: 12 }, (_, k) => {
        const [dx, dy] = pol(cx, cy, R * (numerals ? 0.93 : 0.9), k * 30);
        const [tx, ty] = pol(cx, cy, R * 0.74, k * 30);
        return (
          <g key={k}>
            <circle cx={dx} cy={dy} r={numerals ? Math.max(3, R * 0.014) : Math.max(5, R * 0.03)} fill="#b8bfd0" />
            {numerals && <text x={tx} y={ty} fontSize={fs} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={INK}>{k === 0 ? 12 : k}</text>}
          </g>
        );
      })}
    </svg>
  );
};

/** Hands from exact times: minute = 6m deg, hour = 30h + m/2 deg. A window [from, to) fades in/out (cut/fade, never a sweep). */
const Hands: React.FC<{ cx: number; cy: number; R: number; h: number; m: number; from?: number; to?: number }> = ({ cx, cy, R, h, m, from = 0, to = INF }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 8) * (1 - ease(f, to - 8, 8));
  const [mx, my] = pol(cx, cy, R * 0.82, 6 * m);
  const [hx, hy] = pol(cx, cy, R * 0.55, 30 * h + m / 2);
  const wm = Math.max(10, R * 0.045);
  const wh = Math.max(16, R * 0.075);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={HRC} strokeWidth={wh} strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={mx} y2={my} stroke={MIN} strokeWidth={wm} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={Math.max(9, R * 0.045)} fill={INK} />
    </svg>
  );
};

/** An arc (clockwise from angle a0 by `sweep` degrees) at radius r, drawn progressively. */
const Arc: React.FC<{ cx: number; cy: number; r: number; a0: number; sweep: number; color: string; start: number; dur?: number; end?: number; width?: number }> = ({ cx, cy, r, a0, sweep, color, start, dur = 24, end = INF, width = 14 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  if (p * sweep < 1) return null;
  const circ = 2 * Math.PI * r;
  const len = (circ * sweep * p) / 360;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${len} ${circ}`} transform={`rotate(${a0 - 90} ${cx} ${cy})`} />
    </svg>
  );
};

// ---------- the lead ring (360 spots, not a clock) ----------
type Grp = { spots: number[]; color: string; start: number; stagger?: number; starts?: number[]; r?: number; end?: number };
const Ring: React.FC<{ cx: number; cy: number; R: number; start?: number; end?: number; groups?: Grp[]; labels?: number[]; baseOpacity?: number; lblSize?: number }> = ({
  cx, cy, R, start = 0, end = INF, groups = [], labels = [0, 90, 180, 270], baseOpacity = 1, lblSize = 48,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 14) * (1 - ease(f, end - 7, 7));
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: o }} width={1920} height={1080}>
      {range(360).map((a) => {
        const [x, y] = pol(cx, cy, R, a);
        return <circle key={a} cx={x} cy={y} r={2.5} fill={GREY} opacity={baseOpacity} />;
      })}
      {labels.map((a) => {
        const [x, y] = pol(cx, cy, a === 0 ? R - 46 : R + 46, a); // 0 goes inside: the chapter pill covers the spot above
        return <text key={a} x={x} y={y} fontSize={lblSize} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={MUTED}>{a}</text>;
      })}
      {groups.map((g, gi) =>
        g.spots.map((s, i) => {
          const st = g.starts ? g.starts[i] : g.start + i * (g.stagger ?? 0);
          if (f < st || f >= (g.end ?? INF)) return null;
          const [x, y] = pol(cx, cy, R, s);
          const sc = Math.min(1.15, pop(f, st));
          const fade = 1 - ease(f, (g.end ?? INF) - 7, 7);
          return <circle key={`${gi}-${i}`} cx={x} cy={y} r={(g.r ?? 8) * sc} fill={g.color} opacity={fade} />;
        }),
      )}
    </svg>
  );
};

/** The gold marker: sits on the spot of the last hop at or before the current frame. */
const Marker: React.FC<{ cx: number; cy: number; R: number; hops: [number, number][]; end?: number }> = ({ cx, cy, R, hops, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  let cur = -1;
  hops.forEach(([t], i) => { if (f >= t) cur = i; });
  if (cur < 0) return null;
  const [t, s] = hops[cur];
  const [x, y] = pol(cx, cy, R, s);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <circle cx={x} cy={y} r={15 * Math.min(1.2, pop(f, t))} fill={GOLD} stroke="#fff" strokeWidth={4} style={{ filter: 'drop-shadow(0 0 8px rgba(245,181,10,0.8))' }} />
    </svg>
  );
};

// ---------- the choice row and the question card ----------
const CHOICES = [['A', '25'], ['B', '26'], ['C', '50'], ['D', '51'], ['E', '100']];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; gap?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, end = INF, gap = 18 }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? HRC : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : HRC, marginRight: 10 }}>{l}</span>
            {v}
            {green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number; m5?: number }> = ({ x = 60, y = 150, w, sz = 46, m1 = INF, m2 = INF, m3 = INF, m4 = INF, m5 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      At how many whole-minute times {mk(m1, 'between 12:00 noon and 12:00 midnight')} ({mk(m2, 'not counting noon or midnight')}) is the {mk(m3, 'smaller angle')} between the hour hand and the minute hand {mk(m4, 'a whole number of degrees')} that is {mk(m5, 'a multiple of 7')}?
    </div>
  );
};

const VCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; a?: number; b?: number }> = ({ x = 60, y = 150, w, sz = 46, a = 0, b = 0 }) => {
  const f = useCurrentFrame();
  const o = (s: number) => ease(f, s, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      <span style={{ opacity: o(a) }}>Same clock, same times: every whole minute between noon and midnight (not counting them).</span>
      <span style={{ opacity: o(b) }}> At how many of them is the smaller angle a multiple of 9°?</span>
    </div>
  );
};

// ---------- geometry ----------
const BIG = { cx: 620, cy: 430, R: 300 };
const LEFT = { cx: 330, cy: 400, R: 200 };
const RING = { cx: 560, cy: 440, R: 300 };
const SC = { cx: 400, cy: 440, R: 260 };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fmtT = (min: number) => {
  const h = ((12 + Math.floor(min / 60) - 1) % 12) + 1;
  return `${h}:${String(min % 60).padStart(2, '0')}`;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulse = 1 + 0.04 * Math.sin(Math.min(1, f / 26) * Math.PI);
  const a = at(scene, 0, 0.3);
  const b = at(scene, 0, 0.5);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${pulse})`, transformOrigin: `${BIG.cx}px ${BIG.cy}px` }}>
        <Dial {...BIG} />
        <Hands {...BIG} h={10} m={8} />
      </div>
      {/* an empty mirror frame: no reflection yet */}
      <div style={{ position: 'absolute', left: 1100, top: 170, width: 460, height: 520, boxSizing: 'border-box', borderRadius: 40, border: '14px solid #b9c2d8', background: 'linear-gradient(135deg, #eef3ff 0%, #ffffff 55%, #e6edfb 100%)', boxShadow: '0 10px 30px rgba(30,40,80,0.12)' }} />
      <div style={{ position: 'absolute', left: 1180, top: 230, width: 14, height: 300, borderRadius: 7, background: 'rgba(255,255,255,0.9)', transform: 'rotate(24deg)' }} />
      <div style={{ position: 'absolute', left: 1230, top: 250, width: 8, height: 180, borderRadius: 4, background: 'rgba(255,255,255,0.9)', transform: 'rotate(24deg)' }} />
      <Chip x={1330} y={708} center start={a} color={RED} size={72}>25?</Chip>
      <Strike x={1222} y={755} w={216} start={b} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const c = { cx: lerp(BIG.cx, LEFT.cx, k), cy: lerp(BIG.cy, LEFT.cy, k), R: lerp(BIG.R, LEFT.R, k) };
  const pulses = [0.1, 0.27, 0.45, 0.62, 0.8].map((t) => at(scene, 3, t));
  return (
    <>
      <Dial {...c} />
      <Hands {...c} h={10} m={8} />
      <QCard x={640} y={130} w={1230} sz={44} m1={at(scene, 1, 0.3)} m2={at(scene, 1, 0.65)} m3={at(scene, 2, 0.2)} m4={at(scene, 2, 0.45)} m5={at(scene, 2, 0.75)} />
      <ChoiceRow x={640} y={520} size={46} start={at(scene, 1)} pulses={pulses} gap={14} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const cx = 960, cy = 640;
  const arc = ease(f, L1 + 10, 24);
  const [lx, ly] = pol(cx, cy, 250, 270);
  const [rx, ry] = pol(cx, cy, 250, 90);
  return (
    <>
      <Dial {...LEFT} />
      <Hands {...LEFT} h={10} m={8} />
      <EqSplit x={640} y={130} size={84} parts={[[T`7^\circ,\; 14^\circ,\; 21^\circ,\; \ldots`, at(scene, 0, 0.2)]]} color={OK} />
      <EqSplit x={640} y={260} size={84} parts={[[T`10\tfrac12^\circ`, at(scene, 0, 0.62)], [<span key="x" style={{ color: RED, fontWeight: 900 }}>✗</span>, at(scene, 0, 0.75)]]} color={RED} />
      {f >= L1 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L1, 10) }} width={1920} height={1080}>
          <line x1={lx} y1={ly} x2={rx} y2={ry} stroke={MUTED} strokeWidth={8} strokeLinecap="round" />
          <line x1={cx} y1={cy} x2={lx} y2={ly} stroke={HRC} strokeWidth={22} strokeLinecap="round" />
          <line x1={cx} y1={cy} x2={rx} y2={ry} stroke={MIN} strokeWidth={14} strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={14} fill={INK} />
          <path d={`M ${cx - 130} ${cy} A 130 130 0 0 1 ${cx + 130} ${cy}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arc} fill="none" stroke={GOLD} strokeWidth={14} strokeLinecap="round" />
        </svg>
      )}
      <Label x={cx} y={440} start={L1 + 14} size={64} color={GOLD} weight={900}>180°</Label>
      <Label x={cx} y={720} start={L1 + 24} size={56}>smaller angle ≤ 180°</Label>
    </>
  );
};

// ---------- try1 ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1240} sz={44} />
    <ChoiceRow x={60} y={520} size={52} />
    <Dial cx={1200} cy={700} R={130} numerals={false} />
    <Hands cx={1200} cy={700} R={130} h={10} m={8} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- sol1-lead ----------
const Lead: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 760;
  return (
    <>
      <Dial {...SC} />
      <Hands {...SC} h={10} m={8} />
      <Arc cx={SC.cx} cy={SC.cy} r={SC.R * 0.4} a0={304} sweep={104} color={MIN} start={L(1, 0.55)} width={18} />
      <Label x={SC.cx} y={SC.cy + SC.R + 28} start={L(1, 0.6)} size={52} color={MIN}>green arc = lead</Label>
      <Label x={X} y={115} center={false} start={L(0, 0.2)} size={56} color={MIN}>minute hand: 6° per minute</Label>
      <Label x={X} y={182} center={false} start={L(0, 0.6)} size={56} color={HRC}>hour hand: <Tex tex={T`\tfrac12^\circ`} size={76} color={HRC} /> per minute</Label>
      <Eq x={X} y={312} tex={T`6 - \tfrac12 = 5\tfrac12`} start={L(1, 0.15)} size={84} />
      <Label x={X + 640} y={334} center={false} start={L(1, 0.5)} size={52} color={MIN}>lead per minute</Label>
      <Eq x={X} y={460} tex={T`5\tfrac12 \times \text{odd} = \ldots\tfrac12`} start={L(2, 0.1)} end={L(3)} size={76} />
      <EqSplit x={X} y={590} size={76} end={L(3)} parts={[[T`1 \to 5\tfrac12 \qquad`, L(2, 0.45)], [T`3 \to 16\tfrac12`, L(2, 0.6)], [<span key="x" style={{ color: RED, fontWeight: 900 }}>✗</span>, L(2, 0.75)]]} />
      <Eq x={X} y={460} tex={T`2 \times 5\tfrac12 = 11`} start={L(3, 0.35)} size={84} />
      <Chip x={X} y={610} start={L(3, 0.6)} color={OK} size={56}>+11° every 2 minutes</Chip>
    </>
  );
};

// ---------- sol1-ring ----------
const STOPS = range(33).map((k) => 11 * k); // 0, 11, ..., 352
const Ring1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const slow = [L(1, 0.2), L(1, 0.46), L(1, 0.58), L(1, 0.7)];
  const times = STOPS.map((_, k) => (k < 4 ? slow[k] : Math.round(L(1, 0.78) + ((k - 4) * (L(1, 1.0) - L(1, 0.78))) / 28)));
  const hops: [number, number][] = STOPS.map((s, k) => [times[k], s]);
  const t3 = L(2, 0.7);
  hops.push([t3, 3]);
  // centre readout: lead + time for the first four stops, then the last stop of lap one
  let cur = -1;
  times.forEach((t, k) => { if (f >= t) cur = k; });
  const X = 1010;
  return (
    <>
      <Ring {...RING} groups={[{ spots: STOPS, color: OK, start: 0, starts: times, r: 8 }, { spots: [3], color: GOLD, start: t3, r: 11 }]} />
      <Marker {...RING} hops={hops} />
      <Label x={RING.cx} y={RING.cy - 90} start={times[0]} end={times[4]} size={84} weight={900}>{cur >= 0 && cur < 4 ? `lead ${STOPS[cur]}` : ''}</Label>
      <Label x={RING.cx} y={RING.cy + 10} start={times[0]} end={times[4]} size={56} color={MUTED}>{cur >= 0 && cur < 4 ? fmtT(2 * cur) : ''}</Label>
      <Label x={RING.cx} y={RING.cy - 40} start={times[32]} end={t3} size={84} weight={900}>lead 352</Label>
      <Label x={X + 300} y={130} start={L(0, 0.3)} end={L(2)} size={56} color={MUTED}>lead (degrees)</Label>
      <Chip x={X + 300} y={230} center start={L(0, 0.55)} end={L(2)} color={HRC} size={64}>360 spots</Chip>
      <Eq x={X} y={170} tex={T`33 \times 11 = 363 = 360 + 3`} start={L(2, 0.15)} size={62} />
      {/* zoom inset: spots 0 to 12 */}
      {f >= L(2, 0.4) && (
        <div style={{ position: 'absolute', left: X - 30, top: 330, width: 840, height: 270, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `5px solid ${GREY}`, opacity: ease(f, L(2, 0.4), 10) * (1 - ease(f, L(3, 0.95), 8)) }}>
          <Label x={30} y={14} center={false} start={L(2, 0.4)} size={48} color={MUTED}>zoom: spots 0 to 12</Label>
          <svg width={840} height={270} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={60} y1={170} x2={780} y2={170} stroke={GREY} strokeWidth={8} strokeLinecap="round" />
            {range(13).map((a) => {
              const x = 60 + a * 60;
              const col = a === 0 || a === 11 ? OK : a === 3 && f >= t3 ? GOLD : GREY;
              const r = a === 0 || a === 11 || a === 3 ? 14 : 8;
              return <circle key={a} cx={x} cy={170} r={r * (a === 3 && f >= t3 ? Math.min(1.3, pop(f, t3)) : 1)} fill={col} />;
            })}
            {[0, 3, 11].map((a) => (
              <text key={a} x={60 + a * 60} y={238} fontSize={48} fontWeight={900} textAnchor="middle" fill={a === 3 ? GOLD : INK}>{a}</text>
            ))}
          </svg>
        </div>
      )}
      <Chip x={X + 400} y={650} center start={L(3, 0.25)} end={L(3, 0.55)} color={GOLD} size={64}>new!</Chip>
      <Chip x={X + 400} y={650} center start={L(3, 0.65)} color={HRC} size={64} soft>same spot twice?</Chip>
    </>
  );
};

// ---------- sol1-once ----------
const Once: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 960;
  const all = range(359).map((a) => a + 1);
  const fillAt = L(4, 0.25);
  const [zx, zy] = pol(RING.cx, RING.cy, RING.R, 0);
  return (
    <>
      <Ring {...RING} groups={[
        { spots: [...STOPS, 3], color: OK, start: 0, r: 7, end: fillAt },
        { spots: all, color: OK, start: fillAt, stagger: 0.12, r: 6 },
      ]} />
      {f >= L(3, 0.1) && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L(3, 0.1), 10) }} width={1920} height={1080}>
          <circle cx={zx} cy={zy} r={16} fill={GREY} stroke={RED} strokeWidth={6} />
          <line x1={zx - 11} y1={zy - 11} x2={zx + 11} y2={zy + 11} stroke={RED} strokeWidth={5} />
        </svg>
      )}
      {/* page A */}
      <Label x={X} y={130} center={false} start={L(0, 0.15)} end={L(2)} size={56} color={HRC}>same spot twice</Label>
      <Eq x={X} y={210} tex={T`\text{jumps} \times 11 = \text{multiple of } 360`} start={L(0, 0.5)} end={L(2)} size={54} />
      <Eq x={X} y={330} tex={T`360 = 2\cdot2\cdot2\cdot3\cdot3\cdot5`} start={L(1, 0.25)} end={L(2)} size={64} />
      <Chip x={X} y={450} start={L(1, 0.5)} end={L(2)} color={RED} size={56}>no 11 inside</Chip>
      <Eq x={X} y={560} tex={T`\text{jumps} = \text{multiple of } 360`} start={L(1, 0.75)} end={L(2)} size={54} />
      {/* page B */}
      <Eq x={X} y={170} tex={T`360 \times 2 \text{ min} = 720 \text{ min}`} start={L(2, 0.2)} end={L(4)} size={64} />
      <Eq x={X} y={270} tex={T`= 12 \text{ h}`} start={L(2, 0.6)} end={L(4)} size={64} />
      <Chip x={X} y={400} start={L(2, 0.8)} end={L(4)} color={RED} size={56}>midnight: not counted ✗</Chip>
      <Chip x={X} y={530} start={L(3, 0.25)} end={L(4)} color={OK} size={64}>no repeats</Chip>
      {/* page C */}
      <Eq x={X} y={170} tex={T`359 \text{ times} \leftrightarrow 359 \text{ spots}`} start={L(4, 0.1)} size={64} />
      <Label x={X} y={290} center={false} start={L(4, 0.2)} size={52} color={MUTED}>spots 1 to 359</Label>
      <Chip x={X} y={400} start={L(4, 0.6)} color={OK} size={64}>each spot once</Chip>
    </>
  );
};

// ---------- sol1-count ----------
const R7 = range(25).map((i) => 7 * (i + 1)); // 7 .. 175
const M7 = range(25).map((i) => 360 - 7 * (i + 1)); // 353 .. 185
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 1010;
  const mc = { cx: 1400, cy: 340, R: 190 };
  const [ax, ay] = pol(RING.cx, RING.cy, RING.R, 70);
  const [bx, by] = pol(RING.cx, RING.cy, RING.R, 290);
  const lk = ease(f, L(3, 0.6), 18);
  return (
    <>
      <Ring {...RING} groups={[
        { spots: [7], color: OK, start: L(0, 0.2), r: 11 },
        { spots: [353], color: HRC, start: L(1, 0.2), r: 11 },
        { spots: R7, color: OK, start: L(2, 0.25), stagger: 4, r: 9 },
        { spots: M7, color: HRC, start: L(3, 0.1), stagger: 3, r: 9 },
      ]} />
      {lk > 0.01 && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={bx} y1={by} x2={lerp(bx, ax, lk)} y2={by} stroke={GOLD} strokeWidth={6} strokeDasharray="14 10" opacity={0.9} />
        </svg>
      )}
      <Label x={RING.cx} y={RING.cy - 40} start={L(3, 0.6)} end={L(4)} size={64} color={GOLD}>70 ↔ 290</Label>
      {/* L0 / L1: the two mini clocks */}
      <Dial {...mc} start={L(0, 0.2)} end={L(2)} />
      <Hands {...mc} h={6} m={34} from={L(0, 0.25)} to={L(1, 0.1)} />
      <Hands {...mc} h={5} m={26} from={L(1, 0.2)} to={L(2)} />
      <Arc cx={mc.cx} cy={mc.cy} r={mc.R * 0.62} a0={197} sweep={7} color={GOLD} start={L(0, 0.5)} end={L(1, 0.1)} width={18} />
      <Arc cx={mc.cx} cy={mc.cy} r={mc.R * 0.62} a0={156} sweep={7} color={GOLD} start={L(1, 0.5)} end={L(2)} width={18} />
      <Label x={mc.cx} y={560} start={L(0, 0.5)} end={L(1, 0.1)} size={56} color={MIN}>6:34 · 7° ahead</Label>
      <Label x={mc.cx} y={560} start={L(1, 0.5)} end={L(2)} size={56} color={HRC}>5:26 · 7° behind</Label>
      <Eq x={mc.cx} y={640} center tex={T`360 - 353 = 7`} start={L(1, 0.6)} end={L(2)} size={72} />
      {/* L2 / L3 rows */}
      <Eq x={X} y={150} tex={T`7,\; 14,\; 21,\; \ldots,\; 175`} start={L(2, 0.15)} end={L(4)} size={72} />
      <Eq x={X} y={270} tex={T`175 = 25 \times 7`} start={L(2, 0.5)} end={L(4)} size={72} />
      <Chip x={X} y={400} start={L(2, 0.75)} end={L(4)} color={OK} size={60}>25 angles</Chip>
      <Label x={X} y={520} center={false} start={L(3, 0.2)} end={L(4)} size={52} color={HRC}>left side: 360 − 7k</Label>
      <Label x={X} y={600} center={false} start={L(3, 0.35)} end={L(4)} size={48} color={MUTED}>(not multiples of 7!)</Label>
      {/* L4 */}
      <EqSplit x={X + 340} y={150} center size={110} parts={[[T`25 \times 2 =`, L(4, 0.05)], [T`50`, L(4, 0.66)]]} lastColor={OK} />
      <ChoiceRow x={950} y={380} size={44} gap={12} start={L(4, 0.1)} greenAt={L(4, 0.8)} />
      <Badge x={X + 340} y={650} value="50" start={L(4, 0.82)} />
      <Confetti x={X + 340} y={650} start={L(4, 0.82)} seed={7} />
      <Chime start={L(4, 1)} />
    </>
  );
};

// ---------- sol2-hop ----------
const Hop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 960;
  const clk = { cx: 430, cy: 440, R: 270 };
  const c0 = L(3, 0.85);
  return (
    <>
      <Dial {...clk} />
      <Hands {...clk} h={4} m={22} from={c0} />
      <Chip x={clk.cx - 140} y={clk.cy + clk.R + 30} center start={c0} color={HRC} size={60}>4:22</Chip>
      <Label x={X} y={125} center={false} start={L(0, 0.4)} size={56} color={GOLD}>goal: lead = 1°</Label>
      <Eq x={X} y={200} tex={T`11 \times 131 = 1441`} start={L(1, 0.5)} size={68} />
      <Eq x={X} y={295} tex={T`= 4 \times 360 + 1`} start={L(2, 0.3)} size={68} />
      <Eq x={X} y={395} tex={T`131 \times 2 = 262 \text{ min}`} start={L(3, 0.35)} size={68} />
      {/* zoom inset of the two hand directions */}
      {f >= L(4, 0.1) && (
        <div style={{ position: 'absolute', left: 940, top: 520, width: 930, height: 300, boxSizing: 'border-box', borderRadius: 28, background: '#fff', border: `5px solid ${GREY}`, opacity: ease(f, L(4, 0.1), 10) }}>
          <svg width={930} height={300} style={{ position: 'absolute', left: 0, top: 0 }}>
            <line x1={60} y1={170} x2={60 + 760 * Math.cos((5 * Math.PI) / 180)} y2={170 - 760 * Math.sin((5 * Math.PI) / 180)} stroke={HRC} strokeWidth={14} strokeLinecap="round" />
            <line x1={60} y1={170} x2={60 + 760 * Math.cos((5 * Math.PI) / 180)} y2={170 + 760 * Math.sin((5 * Math.PI) / 180)} stroke={MIN} strokeWidth={10} strokeLinecap="round" />
            <circle cx={60} cy={170} r={12} fill={INK} />
          </svg>
          <Label x={30} y={14} center={false} start={L(4, 0.15)} size={48} color={MUTED}>zoomed in</Label>
          <Label x={640} y={30} start={L(4, 0.35)} size={48} color={HRC}>hour 131°</Label>
          <Label x={420} y={222} start={L(4, 0.5)} size={48} color={MIN}>minute 132°</Label>
          <Label x={820} y={140} start={L(4, 0.65)} size={56} color={GOLD} weight={900}>1°</Label>
        </div>
      )}
      <Chip x={clk.cx + 150} y={clk.cy + clk.R + 30} center start={L(4, 0.8)} color={OK} size={56}>lead 1° ✓</Chip>
    </>
  );
};

// ---------- sol2-all ----------
const All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const loop = { cx: 760, cy: 400, R: 90 };
  const arcP = ease(f, L(1, 0.2), 40);
  const items = ['1°', '2°', '3°', '…', '359°'];
  const xs = [70, 470, 870, 1270, 1620];
  const cw = [118, 118, 118, 104];
  return (
    <>
      <Chip x={960} y={140} center start={L(0, 0.25)} end={L(3)} color={HRC} size={64}>wait 262 min → lead +1°</Chip>
      {f >= L(1, 0.05) && f < L(3) && (
        <>
          <Dial {...loop} numerals={false} start={L(1, 0.05)} end={L(3)} />
          <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, L(3) - 7, 7) }} width={1920} height={1080}>
            <circle cx={loop.cx} cy={loop.cy} r={loop.R + 30} fill="none" stroke={GOLD} strokeWidth={12} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * (loop.R + 30) * 0.85 * arcP} ${2 * Math.PI * (loop.R + 30)}`} transform={`rotate(-80 ${loop.cx} ${loop.cy})`} />
          </svg>
          <Label x={loop.cx + 230} y={loop.cy - 70} center={false} start={L(1, 0.4)} end={L(3)} size={52} color={GOLD}>12 h later:</Label>
          <Label x={loop.cx + 230} y={loop.cy} center={false} start={L(1, 0.4)} end={L(3)} size={52} color={GOLD}>same clock face</Label>
        </>
      )}
      {/* chain */}
      {items.map((t, i) => (
        <div key={i}>
          <Chip x={xs[i]} y={640} start={L(2, 0.1 + 0.16 * i)} end={L(3)} color={i === 3 ? MUTED : OK} size={64}>{t}</Chip>
          {i < items.length - 1 && f >= L(2, 0.2 + 0.16 * i) && f < L(3) && (
            <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L(2, 0.2 + 0.16 * i), 10) * (1 - ease(f, L(3) - 7, 7)) }} width={1920} height={1080}>
              <line x1={xs[i] + cw[i] + 14} y1={672} x2={xs[i + 1] - 30} y2={672} stroke={HRC} strokeWidth={6} strokeLinecap="round" />
              <polygon points={`${xs[i + 1] - 12},672 ${xs[i + 1] - 34},658 ${xs[i + 1] - 34},686`} fill={HRC} />
            </svg>
          )}
          {i < items.length - 1 && (
            <Label x={(xs[i] + cw[i] + xs[i + 1]) / 2} y={580} start={L(2, 0.2 + 0.16 * i)} end={L(3)} size={48} color={HRC}>+262 min</Label>
          )}
        </div>
      ))}
      {/* two rows matched */}
      <Chip x={960} y={200} center start={L(3, 0.2)} color={HRC} size={64}>360 leads (0 to 359)</Chip>
      <Label x={960} y={340} start={L(3, 0.5)} size={64} color={OK} weight={900}>↕ one to one</Label>
      <Chip x={960} y={470} center start={L(3, 0.35)} color={OK} size={64}>360 even minutes (720 ÷ 2)</Chip>
    </>
  );
};

// ---------- sol2-mirror ----------
const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = { cx: 560, cy: 355, R: 210 };
  const B = { cx: 1360, cy: 355, R: 210 };
  const refl = L(0, 0.55);
  return (
    <>
      <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, 0, 10) }} width={1920} height={1080}>
        <line x1={960} y1={100} x2={960} y2={600} stroke="#b9c2d8" strokeWidth={10} strokeDasharray="22 14" strokeLinecap="round" />
      </svg>
      <Dial {...A} numerals={false} />
      <Hands {...A} h={5} m={40} />
      <Dial {...B} numerals={false} start={refl} />
      <Hands {...B} h={6} m={20} from={refl} />
      <Label x={A.cx} y={A.cy + A.R + 20} start={L(0, 0.35)} size={56} weight={900}>5:40</Label>
      <Label x={B.cx} y={B.cy + B.R + 20} start={L(0, 0.75)} size={56} weight={900}>6:20</Label>
      <Arc cx={A.cx} cy={A.cy} r={A.R * 0.4} a0={170} sweep={70} color={GOLD} start={L(1, 0.15)} width={18} />
      <Arc cx={B.cx} cy={B.cy} r={B.R * 0.4} a0={120} sweep={70} color={GOLD} start={L(1, 0.15)} width={18} />
      <Label x={pol(A.cx, A.cy, A.R * 0.66, 205)[0]} y={pol(A.cx, A.cy, A.R * 0.66, 205)[1] - 28} start={L(1, 0.2)} size={52} color={GOLD} weight={900}>70°</Label>
      <Label x={pol(B.cx, B.cy, B.R * 0.66, 155)[0]} y={pol(B.cx, B.cy, B.R * 0.66, 155)[1] - 28} start={L(1, 0.2)} size={52} color={GOLD} weight={900}>70°</Label>
      <Label x={A.cx} y={A.cy + A.R + 85} start={L(1, 0.35)} end={L(2)} size={48} color={MIN}>minute hand ahead</Label>
      <Label x={B.cx} y={B.cy + B.R + 85} start={L(1, 0.6)} end={L(2)} size={48} color={HRC}>hour hand ahead</Label>
      <Eq x={960} y={640} center tex={T`25 \times 2 = 50`} start={L(2, 0.15)} size={72} />
      <Chip x={960} y={750} center start={L(2, 0.6)} color={HRC} size={52}>use it to find the times</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const mini = { cx: 1400, cy: 470, R: 240 };
  const r51 = range(51).map((i) => 7 * (i + 1)); // 7 .. 357
  const [sx, sy] = pol(mini.cx, mini.cy, mini.R, 357);
  const big = ease(f, L(4, 0.3), 14);
  return (
    <>
      {/* A and B */}
      <Card x={100} y={170} w={820} h={380} start={L(0)} end={L(2)} />
      <Label x={140} y={190} center={false} start={L(0, 0.05)} end={L(2)} size={72} color={RED} weight={900}>A  25</Label>
      <Label x={140} y={300} center={false} start={L(0, 0.3)} end={L(2)} size={60} color={OK}>5:40 ✓</Label>
      <Label x={140} y={400} center={false} start={L(0, 0.6)} end={L(2)} size={60} color={RED}>6:20 forgotten</Label>
      <Card x={980} y={170} w={840} h={380} start={L(1)} end={L(2)} />
      <Label x={1020} y={190} center={false} start={L(1, 0.05)} end={L(2)} size={72} color={RED} weight={900}>B  26</Label>
      <Eq x={1020} y={285} tex={T`25 + 1 = 26`} start={L(1, 0.2)} end={L(2)} size={72} />
      <Label x={1020} y={395} center={false} w={760} start={L(1, 0.5)} end={L(2)} size={52}>whole minutes:<br />0° only at 12:00</Label>
      {/* D */}
      <Card x={60} y={150} w={780} h={340} start={L(2)} end={L(5)} />
      <Label x={100} y={170} center={false} start={L(2, 0.05)} end={L(5)} size={72} color={RED} weight={900}>D  51</Label>
      <Eq x={100} y={280} tex={T`50 + 1 = 51`} start={L(2, 0.2)} end={L(5)} size={72} />
      <Label x={100} y={400} center={false} start={L(2, 0.55)} end={L(5)} size={52}>noon is not counted</Label>
      <Ring {...mini} start={L(3, 0.05)} end={L(5)} labels={[0]} groups={[{ spots: r51, color: OK, start: L(3, 0.15), stagger: 1.5, r: 8 }]} />
      <Eq x={100} y={560} tex={T`357 = 51 \times 7`} start={L(3, 0.7)} end={L(4)} size={72} />
      {f >= L(4, 0.1) && f < L(5) && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <circle cx={sx} cy={sy} r={8 + 10 * big} fill={RED} stroke="#fff" strokeWidth={4} />
        </svg>
      )}
      <Label x={sx - 150} y={sy - 35} start={L(4, 0.1)} end={L(5)} size={52} color={RED} weight={900}>357</Label>
      <Eq x={100} y={560} tex={T`360 - 357 = 3`} start={L(4, 0.3)} end={L(5)} size={72} />
      <Label x={100} y={680} center={false} w={780} start={L(4, 0.55)} end={L(5)} size={52} color={RED}>3° is not a multiple of 7 ✗</Label>
      {/* E */}
      <Card x={100} y={170} w={820} h={380} start={L(5)} />
      <Label x={140} y={190} center={false} start={L(5, 0.05)} size={72} color={RED} weight={900}>E  100</Label>
      <Eq x={140} y={300} tex={T`50 + 50 = 100`} start={L(5, 0.25)} size={72} />
      <Label x={140} y={430} center={false} start={L(5, 0.5)} size={56} color={RED}>24 hours, not 12</Label>
    </>
  );
};

// ---------- variant ----------
const NineChip: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return <div style={{ position: 'absolute', left: 150, top: 480, width: 280, height: 280, borderRadius: '50%', background: HRC, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 190, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 12px 30px rgba(123,97,255,0.35)' }}>9</div>;
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={130} w={1500} a={0} b={at(scene, 0, 0.5)} />
    <NineChip start={at(scene, 0, 0.7)} />
    <Chip x={960} y={560} center start={at(scene, 1, 0.45)} color={HRC} size={96} soft>a twist?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={130} w={1240} />
    <NineChip start={0} />
    <Chip x={800} y={600} center start={0} color={HRC} size={88} soft>a twist?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant-answer ----------
const R9 = range(20).map((i) => 9 * (i + 1)); // 9 .. 180
const M9 = range(19).map((i) => 360 - 9 * (i + 1)); // 351 .. 189
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 1010;
  const all = range(359).map((a) => a + 1);
  const mc = { cx: 1330, cy: 670, R: 150 };
  const [sx, sy] = pol(RING.cx, RING.cy, RING.R, 180);
  void sx; void sy;
  return (
    <>
      <Ring {...RING} groups={[
        { spots: all, color: OK, start: L(0, 0.15), stagger: 0.12, r: 6, end: L(1) },
        { spots: R9.slice(0, 19), color: OK, start: L(1, 0.35), stagger: 4, r: 9 },
        { spots: M9, color: HRC, start: L(2, 0.1), stagger: 2.5, r: 9 },
        { spots: [180], color: OK, start: L(1, 0.35) + 19 * 4, r: 9, end: L(3, 0.3) },
        { spots: [180], color: GOLD, start: L(3, 0.3), r: 15 },
      ]} />
      <Label x={X} y={140} center={false} start={L(0, 0.2)} end={L(1)} size={56}>leads 1 to 359: once each</Label>
      <Eq x={X} y={130} tex={T`9,\; 18,\; 27,\; \ldots,\; 180`} start={L(1, 0.2)} end={L(4)} size={68} />
      <Eq x={X} y={230} tex={T`180 = 20 \times 9`} start={L(1, 0.55)} end={L(4)} size={68} />
      <Chip x={X} y={340} start={L(1, 0.8)} end={L(4)} color={OK} size={56}>20 angles</Chip>
      <Label x={X} y={440} center={false} start={L(2, 0.25)} end={L(4)} size={52}>9 to 171: 19 angles × 2 spots</Label>
      <Dial {...mc} numerals={false} start={L(3, 0.35)} end={L(4)} />
      <Hands {...mc} h={6} m={0} from={L(3, 0.4)} to={L(4)} />
      <Chip x={mc.cx + 260} y={mc.cy - 90} start={L(3, 0.5)} end={L(4)} color={GOLD} size={56}>6:00</Chip>
      <Chip x={mc.cx + 260} y={mc.cy + 10} start={L(3, 0.65)} end={L(4)} color={GOLD} size={56} soft>1 spot</Chip>
      <EqSplit x={X + 340} y={170} center size={96} parts={[[T`19 \times 2 + 1 =`, L(4, 0.05)], [T`39`, L(4, 0.86)]]} lastColor={OK} />
      <Badge x={X + 340} y={560} value="39" start={L(4, 0.88)} />
      <Confetti x={X + 340} y={560} start={L(4, 0.88)} seed={9} />
      <Chime start={L(4, 1)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const all = range(360);
  const [ax, ay] = pol(RING.cx, RING.cy, RING.R, 70);
  const [bx, by] = pol(RING.cx, RING.cy, RING.R, 290);
  const f = useCurrentFrame();
  const lk = ease(f, L(1, 0.4), 18);
  return (
    <>
      <Ring {...RING} end={L(2)} groups={[
        { spots: all, color: OK, start: L(0, 0.05), stagger: 0.1, r: 6, end: L(1, 0.25) },
        { spots: [70, 290], color: HRC, start: L(1, 0.3), r: 14, end: L(2) },
      ]} />
      {lk > 0.01 && f < L(2) && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={bx} y1={by} x2={lerp(bx, ax, lk)} y2={by} stroke={HRC} strokeWidth={6} strokeDasharray="14 10" />
        </svg>
      )}
      <Label x={1380} y={200} start={L(0, 0.25)} end={L(1)} size={64} weight={900}>11 and 360:</Label>
      <Label x={1380} y={290} start={L(0, 0.4)} end={L(1)} size={56} color={MUTED}>no common factor</Label>
      <Chip x={1380} y={420} center start={L(0, 0.6)} end={L(1)} color={OK} size={60}>every spot, no repeats</Chip>
      <Label x={1380} y={200} start={L(1, 0.15)} end={L(2)} size={64} weight={900}>count spots,</Label>
      <Label x={1380} y={290} start={L(1, 0.2)} end={L(2)} size={64} weight={900}>not angles</Label>
      <Chip x={1380} y={420} center start={L(1, 0.5)} end={L(2)} color={HRC} size={60}>70° ↔ 290°: two spots</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-lead': Lead,
  'sol1-ring': Ring1,
  'sol1-once': Once,
  'sol1-count': Count,
  'sol2-hop': Hop,
  'sol2-all': All,
  'sol2-mirror': Mirror,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 5:40 clock with the 70 degree wedge. No answer, no mirror, no choices.
export const Thumb: React.FC = () => {
  const cx = 320, cy = 270, R = 250;
  const [hx, hy] = pol(cx, cy, R * 0.45, 170);
  const [mx, my] = pol(cx, cy, R * 0.68, 240);
  const [w0x, w0y] = pol(cx, cy, R * 0.6, 170);
  const [w1x, w1y] = pol(cx, cy, R * 0.6, 240);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think it\'s', <span key="n"><span style={{ color: RED }}>25</span>?</span>]}>
      <div style={{ position: 'relative', width: 640, height: 620 }}>
        <svg width={640} height={620} viewBox="0 0 640 620" style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={cx} cy={cy} r={R} fill="#fff" stroke="#cfd4e2" strokeWidth={14} />
          <path d={`M ${cx} ${cy} L ${w0x} ${w0y} A ${R * 0.6} ${R * 0.6} 0 0 1 ${w1x} ${w1y} Z`} fill={GOLD} opacity={0.4} />
          {Array.from({ length: 12 }, (_, k) => {
            const [tx, ty] = pol(cx, cy, R * 0.82, k * 30);
            return <text key={k} x={tx} y={ty} fontSize={50} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={INK}>{k === 0 ? 12 : k}</text>;
          })}
          <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={HRC} strokeWidth={26} strokeLinecap="round" />
          <line x1={cx} y1={cy} x2={mx} y2={my} stroke={MIN} strokeWidth={18} strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={16} fill={INK} />
        </svg>
        <div style={{ position: 'absolute', left: 320, top: 548, transform: 'translateX(-50%)', background: GOLD, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 60, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>70°</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
