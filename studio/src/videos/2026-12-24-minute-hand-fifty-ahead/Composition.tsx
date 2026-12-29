import { Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-minute-hand-fifty-ahead';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // minute hand
const OK = C.green;
const VIO = C.violet; // hour hand
const AMB = C.amber;
const AMBT = '#c77700';
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if the phrase isn't spoken. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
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

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const EqSplit: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.85, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Dash: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px dashed ${AMB}`, borderRadius: 18, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Stage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>{children}</svg>
);

// ---------- the clock (angles clockwise from 12) ----------
const pt = (cx: number, cy: number, r: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
};
const arcD = (cx: number, cy: number, r: number, a0: number, a1: number, wedge = false) => {
  const span = Math.min(a1 - a0, 359.9);
  if (span < 0.2) return '';
  const [x0, y0] = pt(cx, cy, r, a0);
  const [x1, y1] = pt(cx, cy, r, a0 + span);
  return `${wedge ? `M ${cx} ${cy} L ${x0} ${y0}` : `M ${x0} ${y0}`} A ${r} ${r} 0 ${span > 180 ? 1 : 0} 1 ${x1} ${y1}${wedge ? ' Z' : ''}`;
};

type ClockProps = {
  cx: number; cy: number; r: number;
  hour?: number; minute?: number; hourOp?: number; minuteOp?: number;
  numerals?: 'all' | 'quarter' | 'twelve' | 'none';
  bare?: boolean; // a plain ring: no ticks, no numerals (the off-scale sketch)
  ghost?: { deg: number; color: string; op: number };
  children?: React.ReactNode;
};
const ClockG: React.FC<ClockProps> = ({ cx, cy, r, hour, minute, hourOp = 1, minuteOp = 1, numerals = 'all', bare = false, ghost, children }) => {
  const nr = r - 62;
  const nums = bare ? [] : numerals === 'all' ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : numerals === 'quarter' ? [3, 6, 9, 12] : numerals === 'twelve' ? [12] : [];
  const hand = (deg: number, len: number, w: number, color: string, op: number, dash?: string) => {
    const [x, y] = pt(cx, cy, len, deg);
    return <line x1={cx} y1={cy} x2={x} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} strokeDasharray={dash} />;
  };
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={C.line} strokeWidth={8} />
      {!bare && Array.from({ length: 60 }, (_, k) => {
        const big = k % 5 === 0;
        const [x0, y0] = pt(cx, cy, r - (big ? 26 : 13), k * 6);
        const [x1, y1] = pt(cx, cy, r - 3, k * 6);
        return <line key={k} x1={x0} y1={y0} x2={x1} y2={y1} stroke={MET} strokeWidth={big ? 6 : 3} strokeLinecap="round" />;
      })}
      {nums.map((n) => {
        const [x, y] = pt(cx, cy, nr, n * 30);
        return <text key={n} x={x} y={y} fontSize={48} fontWeight={900} fill={C.ink} textAnchor="middle" dominantBaseline="central">{n}</text>;
      })}
      {children}
      {ghost && hand(ghost.deg, r * 0.56, 16, ghost.color, ghost.op, '2 22')}
      {hour !== undefined && hand(hour, r * 0.56, Math.max(10, r * 0.065), VIO, hourOp)}
      {minute !== undefined && hand(minute, r * 0.84, Math.max(7, r * 0.04), GRN, minuteOp)}
      <circle cx={cx} cy={cy} r={Math.max(8, r * 0.04)} fill={C.ink} />
    </g>
  );
};
const Arc: React.FC<{ cx: number; cy: number; r: number; a0: number; a1: number; color: string; w?: number; op?: number; wedge?: boolean; dash?: string; arrow?: boolean }> = ({ cx, cy, r, a0, a1: tip, color, w = 14, op = 1, wedge = false, dash, arrow = false }) => {
  const a1 = arrow ? tip - (30 / r) * (180 / Math.PI) : tip; // the arrowhead (30 px) ends on the angle
  const [x, y] = pt(cx, cy, r, a1);
  const ca = Math.cos((a1 * Math.PI) / 180), sa = Math.sin((a1 * Math.PI) / 180); // clockwise tangent = (cos, sin)
  return (
    <>
      <path d={arcD(cx, cy, r, a0, a1, wedge)} fill={wedge ? color : 'none'} fillOpacity={wedge ? 0.28 : undefined} stroke={wedge ? 'none' : color} strokeWidth={w} strokeLinecap="butt" opacity={op} strokeDasharray={dash} />
      {arrow && a1 - a0 > 8 && <polygon points={`${x + 30 * ca},${y + 30 * sa} ${x - 18 * sa},${y + 18 * ca} ${x + 18 * sa},${y - 18 * ca}`} fill={color} opacity={op} />}
    </>
  );
};
/** Keyframes that never throw on equal or out-of-order frames. */
const kf = (f: number, xs: number[], ys: number[]) => {
  const x = [...xs];
  for (let i = 1; i < x.length; i++) if (x[i] <= x[i - 1]) x[i] = x[i - 1] + 1;
  return interpolate(f, x, ys, { ...clamp, easing: Easing.inOut(Easing.cubic) });
};

// off-scale sketch (hands 80° apart, labelled 50°): never to scale, on purpose
const SK_H = 100, SK_M = 180;

// ---------- question card and choices ----------
const CH = ['15', '18', '20', '22', '25'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; variant?: boolean }> = ({ x, y, w, m1 = INF, m2 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>Now between 5:00 and 6:00, the minute hand of a clock is exactly 70° ahead of the hour hand, measured clockwise. How many minutes after 5:00 is it?</>
      ) : (
        <>At some time {mk(m1, 'between 2:00 and 3:00')}, the minute hand of a clock is exactly {mk(m2, '50° ahead of the hour hand')}, measured clockwise. How many minutes after 2:00 is it?</>
      )}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 16px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, Math.max(0.9, gp))})` }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <span style={{ fontSize: 56, fontWeight: 900 }}>{c}</span>
            {green && <span style={{ fontSize: 56, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// shared right-hand sketch for question / asked / pause
const SK = { cx: 1530, cy: 470, r: 230 };

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 960, cy = 520, r = 290;
  const arcAt = wf(scene, 0, 'lead');
  const [lx, ly] = pt(cx, cy, r * 0.64, 140);
  return (
    <>
      <Stage>
        <ClockG cx={cx} cy={cy} r={r} bare hour={SK_H} minute={SK_M}>
          <Arc cx={cx} cy={cy} r={r * 0.4} a0={SK_H} a1={SK_H + (SK_M - SK_H) * ease(f, arcAt, 24)} color={AMB} w={18} arrow />
        </ClockG>
      </Stage>
      <Label x={lx} y={ly - 36} start={wf(scene, 0, 'fifty')} size={64} color={AMBT} weight={900}>50°</Label>
      <Chip x={960} y={120} center start={wf(scene, 0, 'one race')} color={GRN} soft>one race</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [wf(scene, 4, 'fifteen'), wf(scene, 4, 'eighteen'), wf(scene, 4, 'twenty'), wf(scene, 4, 'twenty two'), wf(scene, 4, 'twenty five')];
  const { cx, cy, r } = SK;
  const a2 = wf(scene, 2, 'fifty degrees ahead');
  const [lx, ly] = pt(cx, cy, r * 0.64, 140);
  return (
    <>
      <Stage>
        <ClockG cx={cx} cy={cy} r={r} bare hour={SK_H} minute={SK_M}>
          <Arc cx={cx} cy={cy} r={r * 0.4} a0={SK_H} a1={SK_H + (SK_M - SK_H) * ease(f, a2, 24)} color={AMB} w={18} arrow />
        </ClockG>
      </Stage>
      <QCard x={60} y={150} w={1100} m1={wf(scene, 1, 'between two and three')} m2={a2} />
      <ChoiceRow x={60} y={600} pulses={pulses} />
      <Label x={lx} y={ly - 32} start={a2 + 14} size={56} color={AMBT} weight={900}>50°</Label>
      <Chip x={cx} y={740} center start={wf(scene, 3, 'how many')} color={GRN} size={52}>? minutes after 2:00</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { cx, cy, r } = SK;
  const L1 = at(scene, 1);
  const cw = wf(scene, 0, 'clockwise');
  const creep = ease(f, L1, 60);
  const hour = SK_H + 6 * creep;
  const minute = SK_M + 20 * creep;
  const [lx, ly] = pt(cx, cy, r * 0.64, 140);
  return (
    <>
      <Stage>
        <ClockG cx={cx} cy={cy} r={r} bare hour={hour} minute={minute}>
          <Arc cx={cx} cy={cy} r={r * 0.4} a0={hour} a1={minute} color={AMB} w={18} arrow />
        </ClockG>
      </Stage>
      <QCard x={60} y={150} w={1100} />
      <ChoiceRow x={60} y={600} />
      <Chip x={cx - 200} y={730} center start={wf(scene, 0, 'hour hand')} color={VIO} size={48}>hour hand</Chip>
      <Chip x={cx + 150} y={730} center start={wf(scene, 0, 'minute hand')} color={GRN} size={48}>minute hand</Chip>
      <Label x={lx} y={ly - 32} start={wf(scene, 0, 'fifty')} end={L1} size={56} color={AMBT} weight={900}>50°</Label>
      <Chip x={60} y={740} start={cw} end={L1} color={AMB} soft size={48}>clockwise</Chip>
      <Chip x={60} y={740} start={wf(scene, 1, 'keep moving')} color={RED} soft size={48}>both keep moving</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1200} />
    <ChoiceRow x={60} y={600} />
    <Stage>
      <ClockG cx={1130} cy={650} r={180} bare hour={SK_H} minute={SK_M}>
        <Arc cx={1130} cy={650} r={72} a0={SK_H} a1={SK_M} color={AMB} w={16} arrow />
      </ClockG>
    </Stage>
    <Label x={1212} y={714} start={0} size={52} color={AMBT} weight={900}>50°</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: speeds ----------
const Speeds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 470, cy = 470, r = 260;
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const sweep = ease(f, wf(scene, 0, 'three hundred sixty'), 70);
  const nudge = ease(f, wf(scene, 1, 'thirty degrees'), 40);
  const run = ease(f, wf(scene, 2, 'each minute'), 90); // ten minutes of the race
  const mAng = f < L1 ? 360 * sweep : f < L2 ? 0 : 60 * run;
  const hAng = f < L1 ? 0 : f < L2 ? 30 * nudge : 5 * run;
  return (
    <>
      <Stage>
        <ClockG cx={cx} cy={cy} r={r} numerals="quarter" hour={f >= L1 ? hAng : undefined} minute={mAng} minuteOp={f >= L1 && f < L2 ? 0.35 : 1}>
          {f < L1 && <Arc cx={cx} cy={cy} r={r * 0.5} a0={0} a1={mAng} color={GRN} wedge />}
          {f >= L1 && f < L2 && <Arc cx={cx} cy={cy} r={r * 0.5} a0={0} a1={hAng} color={VIO} wedge />}
          {f >= L2 && <Arc cx={cx} cy={cy} r={r * 0.5} a0={hAng} a1={mAng} color={AMB} wedge />}
        </ClockG>
      </Stage>
      <Win from={0} to={L1}>
        <EqSplit x={960} y={230} color={GRN} parts={[[T`360^\circ \text{ per hour}`, wf(scene, 0, 'three hundred sixty')]]} />
        <EqSplit x={960} y={380} color={GRN} parts={[[T`360 \div 60 = {}`, wf(scene, 0, "that's")], [T`6^\circ \text{ per minute}`, wf(scene, 0, 'six degrees')]]} />
      </Win>
      <Win from={L1} to={L2}>
        <EqSplit x={960} y={230} color={VIO} parts={[[T`30^\circ \text{ per hour}`, wf(scene, 1, 'thirty')]]} />
        <EqSplit x={960} y={380} color={VIO} parts={[[T`30 \div 60 = {}`, wf(scene, 1, "that's")], [T`\dfrac{1}{2}^\circ \text{ per minute}`, wf(scene, 1, 'one over two')]]} />
      </Win>
      <EqSplit x={960} y={230} parts={[[T`6^\circ - \dfrac{1}{2}^\circ`, wf(scene, 2, 'each minute')], [T`= 5\dfrac{1}{2}^\circ`, wf(scene, 2, 'five and a half')]]} />
      <Chip x={960} y={430} start={wf(scene, 2, 'gains')} color={AMB} soft size={56}>gained every minute</Chip>
    </>
  );
};

// ---------- solution 1: the gain ----------
const Gain: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 470, cy = 470, r = 260;
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const end4 = lineEnd(scene, 4);
  const t5 = wf(scene, 5, 'twenty past');
  const minute = kf(f, [t5, t5 + 45], [0, 120]);
  const hour = kf(f, [t5, t5 + 45], [60, 70]);
  const nr = r - 62;
  const ring = (a: number, s: number, key: string) => {
    const [x, y] = pt(cx, cy, nr, a);
    return <circle key={key} cx={x} cy={y} r={36} fill="none" stroke={AMB} strokeWidth={7} opacity={ease(f, s, 8)} />;
  };
  const gapArc = ease(f, wf(scene, 1, 'sixty'), 20);
  const arc2 = ease(f, wf(scene, 6, 'one hundred twenty'), 20);
  const k = 6; // px per degree in the bar
  return (
    <>
      <Stage>
        <ClockG cx={cx} cy={cy} r={r} numerals="all" hour={hour} minute={minute}>
          {ring(0, wf(scene, 0, 'twelve'), 'r12')}
          {ring(60, wf(scene, 0, 'the two', 1), 'r2')}
          {f >= L[5] && ring(120, wf(scene, 5, 'four'), 'r4')}
          {f >= L[1] && f < L[5] && <Arc cx={cx} cy={cy} r={r * 0.42} a0={0} a1={60 * gapArc} color={AMB} w={18} />}
          {f >= L[6] && (
            <>
              <Arc cx={cx} cy={cy} r={r * 0.42} a0={0} a1={hour} color={VIO} w={18} op={arc2} />
              <Arc cx={cx} cy={cy} r={r * 0.42} a0={hour} a1={minute} color={OK} w={22} op={arc2} />
            </>
          )}
        </ClockG>
      </Stage>
      {/* L1 */}
      <Chip x={960} y={215} start={wf(scene, 1, 'thirty')} end={L[2]} color={AMB} soft size={52}>1 number = 30°</Chip>
      <Chip x={960} y={335} start={wf(scene, 1, 'behind')} end={L[2]} color={RED} soft size={52}>minute hand: 60° behind</Chip>
      {/* L2: the bar */}
      <Win from={L[2]} to={L[3]}>
        <div style={{ position: 'absolute', left: 960, top: 230, width: 60 * k * ease(f, wf(scene, 2, 'gain'), 16), height: 90, background: AMB, borderRadius: '16px 0 0 16px', overflow: 'hidden' }} />
        <div style={{ position: 'absolute', left: 960 + 60 * k, top: 230, width: 50 * k * ease(f, wf(scene, 2, 'fifty'), 16), height: 90, background: OK, borderRadius: '0 16px 16px 0', overflow: 'hidden' }} />
        <Label x={960 + 30 * k} y={246} start={wf(scene, 2, 'catch up')} size={48} color="#fff" weight={900}>60° catch up</Label>
        <Label x={960 + 60 * k + 25 * k} y={246} start={wf(scene, 2, 'ahead')} size={48} color="#fff" weight={900}>50° ahead</Label>
        <EqSplit x={960 + 55 * k} y={350} center color={C.ink} size={72} parts={[[T`60 + 50 = 110^\circ`, wf(scene, 2, 'one hundred ten')]]} />
      </Win>
      {/* L3 */}
      <EqSplit x={960} y={175} end={L[5]} parts={[[T`110 \div 5\dfrac{1}{2}`, wf(scene, 3, 'one hundred ten')]]} />
      <Chip x={1450} y={190} start={wf(scene, 3, 'double')} end={L[5]} color={GRN} soft size={52}>× 2 on both</Chip>
      <EqSplit x={960} y={355} end={L[5]} parts={[[T`= \dfrac{220}{11}`, wf(scene, 3, 'two hundred twenty')]]} />
      <EqSplit x={960} y={540} end={L[4]} parts={[[T`\text{time} =`, wf(scene, 3, 'so')]]} />
      <Dash x={1215} y={530} w={150} h={90} start={wf(scene, 3, 'so')} end={L[4]} />
      {/* L4: the answer */}
      <EqSplit x={960} y={540} end={wf(scene, 6, 'one hundred twenty')} color={OK} parts={[[T`\text{time} = {}`, L[4]], [T`20 \text{ minutes}`, wf(scene, 4, 'twenty')]]} />
      <ChoiceRow x={760} y={700} start={L[3]} greenAt={end4} />
      <Confetti x={1650} y={420} start={end4} seed={3} />
      <Chime start={end4} />
      {/* L5-L6: the check (the rows above stay) */}
      <EqSplit x={960} y={215} color={GRN} parts={[[T`\text{minute hand: }`, wf(scene, 5, 'minute hand')], [T`120^\circ`, wf(scene, 5, 'one hundred twenty')]]} />
      <Chip x={960} y={335} start={t5} end={L[6]} color={AMB} soft size={52}>20 minutes after 2:00</Chip>
      <EqSplit x={960} y={330} color={VIO} parts={[[T`\text{hour hand: }`, wf(scene, 6, 'hour hand')], [T`60^\circ`, wf(scene, 6, 'sixty')], [T`{} \to 70^\circ`, wf(scene, 6, 'seventy')]]} />
      <EqSplit x={960} y={450} color={OK} parts={[[T`120^\circ - 70^\circ`, wf(scene, 6, 'one hundred twenty')], [T`{} = 50^\circ`, wf(scene, 6, 'fifty')]]} />
      <Chip x={960} y={575} start={wf(scene, 6, 'fifty')} color={OK} size={52}>✓ lead is 50°</Chip>
    </>
  );
};

// ---------- solution 2: ten-minute jumps ----------
const px2 = (v: number) => 200 + ((v + 60) / 110) * 1500;
const Jumps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const cx = 430, cy = 650, r = 190, ly = 330;
  const a1 = wf(scene, 1, 'sixty');
  const t2 = wf(scene, 2, 'one jump');
  const tj = wf(scene, 3, 'jump again');
  const tf = wf(scene, 3, 'first');
  const tg = wf(scene, 3, 'other');
  const dotV = kf(f, [t2, t2 + 20, tf, tf + 12, tg, tg + 22], [-60, -5, -5, 0, 0, 50]);
  const dotOn = ease(f, wf(scene, 2, 'sixty'), 10);
  const minute = kf(f, [a1, a1 + 24, L[2], L[2] + 10, t2, t2 + 20, tj, tj + 30], [0, 60, 60, 0, 0, 60, 60, 120]);
  const hour = kf(f, [a1, a1 + 24, L[2], L[2] + 10, t2, t2 + 20, tj, tj + 30], [60, 65, 65, 60, 60, 65, 65, 70]);
  const jump = (a: number, b: number, s: number, lab: string) => {
    const p = ease(f, s, 22);
    if (p <= 0) return null;
    const xa = px2(a), xb = px2(b), xm = (xa + xb) / 2;
    const h = (xb - xa) * 0.16 + 40;
    // quadratic arc drawn up to p of its length via dash
    return (
      <g key={lab}>
        <path d={`M ${xa} ${ly} Q ${xm} ${ly - 2 * h} ${xb} ${ly}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} />
      </g>
    );
  };
  const cardAt = L[5];
  const tick = (v: number, col: string) => <line x1={px2(v)} y1={ly - 22} x2={px2(v)} y2={ly + 22} stroke={col} strokeWidth={8} strokeLinecap="round" />;
  return (
    <>
      <Win from={0} to={cardAt}>
        <Stage>
          <line x1={160} y1={ly} x2={1760} y2={ly} stroke={MET} strokeWidth={8} strokeLinecap="round" />
          {f >= wf(scene, 2, 'sixty') && tick(-60, RED)}
          {f >= t2 + 14 && tick(-5, AMBT)}
          {f >= tf && tick(0, OK)}
          {f >= tg + 14 && tick(50, OK)}
          {jump(-60, -5, t2, 'j1')}
          {jump(-5, 50, tj, 'j2')}
          <circle cx={px2(dotV)} cy={ly} r={20} fill={RED} opacity={dotOn} />
          <ClockG cx={cx} cy={cy} r={r} numerals="quarter" hour={hour} minute={minute} />
        </Stage>
        <Label x={160} y={420} center={false} start={wf(scene, 2, 'behind')} size={48} color={RED} weight={900}>behind</Label>
        <Label x={1760} y={420} center={false} start={wf(scene, 3, 'ahead')} size={48} color={OK} weight={900}>
          <span style={{ position: 'absolute', right: 0, top: 0 }}>ahead</span>
        </Label>
        <Label x={px2(-60)} y={350} start={wf(scene, 2, 'sixty')} size={48} color={RED} weight={900}>−60°</Label>
        <Label x={px2(-5) + 20} y={350} start={wf(scene, 2, 'only five')} size={48} color={AMBT} weight={900}>
          <span style={{ position: 'absolute', right: 0, top: 0 }}>−5°</span>
        </Label>
        <Label x={px2(0) + 12} y={350} start={tf} size={48} color={OK} weight={900}>
          <span style={{ position: 'absolute', left: 0, top: 0 }}>0°</span>
        </Label>
        <Label x={px2(50)} y={350} start={wf(scene, 3, 'exactly fifty')} size={56} color={OK} weight={900}>50° ✓</Label>
        <Label x={px2(-32.5)} y={215} start={t2 + 10} size={56} color={AMBT} weight={900}>+55°</Label>
        <Label x={px2(22.5)} y={215} start={tj + 14} size={56} color={AMBT} weight={900}>+55°</Label>
        <Label x={px2(0)} y={480} start={wf(scene, 3, 'catch up')} end={tg} size={48} color={OK} weight={900}>caught up</Label>
        {/* L0 */}
        <Chip x={960} y={470} start={wf(scene, 0, 'jump')} end={L[1]} color={AMB} soft size={56}>jump 10 minutes at a time</Chip>
        {/* L1 */}
        <Win from={L[1]} to={L[3]}>
          <EqSplit x={800} y={500} color={GRN} parts={[[T`\text{minute hand: } 60^\circ`, wf(scene, 1, 'minute hand')]]} />
          <EqSplit x={800} y={610} color={VIO} parts={[[T`\text{hour hand: } 5^\circ`, wf(scene, 1, 'hour hand')]]} />
          <EqSplit x={800} y={720} parts={[[T`60 - 5 = 55^\circ`, wf(scene, 1, 'gains')]]} />
        </Win>
        {/* L4 */}
        <EqSplit x={800} y={520} color={OK} parts={[[T`2 \times 10 = {}`, wf(scene, 4, 'two jumps')], [T`20 \text{ minutes}`, wf(scene, 4, 'twenty')]]} />
        <Chip x={800} y={650} start={wf(scene, 4, 'again')} color={OK} size={52}>✓ same answer</Chip>
      </Win>
      <Card x={300} y={230} w={1320} h={380} start={cardAt} color={VIO} />
      <Label x={960} y={270} start={cardAt + 10} size={64} weight={900}>When to use it</Label>
      <Label x={960} y={390} start={wf(scene, 5, 'half degrees')} size={60} weight={900} color={VIO}>Half degrees feel messy?</Label>
      <Label x={960} y={500} start={wf(scene, 5, 'whole numbers')} size={56} weight={900} color={C.muted}>Jump 10 minutes: whole numbers</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const hdr = (letter: string, num: string, s: number, e: number) => (
    <Win from={s} to={e}>
      <div style={{ position: 'absolute', left: 150, top: 200, width: 84, height: 84, borderRadius: '50%', background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 260, top: 198 }}><Tex tex={num} size={56} color={RED} /></div>
    </Win>
  );
  const mx = 1450, my = 440, mr = 185;
  const mini = (hour: number, minute: number, ghost?: { deg: number; color: string; op: number }) => (
    <Stage>
      <ClockG cx={mx} cy={my} r={mr} numerals="quarter" hour={hour} minute={minute} ghost={ghost} />
    </Stage>
  );
  // L0: the lead only grows
  const lp = (v: number) => 220 + ((v + 60) / 330) * 1460;
  const g0 = wf(scene, 0, 'gains');
  const grow = ease(f, g0, 90);
  const lv = -60 + 330 * grow;
  const onceAt = wf(scene, 0, 'fifty');
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {/* L0 */}
      <Win from={0} to={wf(scene, 1, 'fifteen')}>
        <Stage>
          <line x1={lp(-60)} y1={500} x2={lp(270)} y2={500} stroke={MET} strokeWidth={8} strokeLinecap="round" />
          <line x1={lp(-60)} y1={500} x2={lp(lv)} y2={500} stroke={AMB} strokeWidth={16} strokeLinecap="round" />
          <circle cx={lp(lv)} cy={500} r={22} fill={RED} opacity={ease(f, g0, 8)} />
          <line x1={lp(50)} y1={455} x2={lp(50)} y2={545} stroke={OK} strokeWidth={8} strokeLinecap="round" opacity={ease(f, onceAt, 8)} />
        </Stage>
        <Chip x={960} y={235} center start={wf(scene, 0, 'from two to three')} color={AMB} soft size={56}>from 2:00 to 3:00</Chip>
        <Chip x={960} y={350} center start={g0} color={GRN} size={56}>the lead only grows</Chip>
        <Label x={lp(-60)} y={570} start={wf(scene, 0, 'from two to three')} size={56} color={C.muted} weight={900}>2:00</Label>
        <Label x={lp(270)} y={570} start={wf(scene, 0, 'from two to three')} size={56} color={C.muted} weight={900}>3:00</Label>
        <Label x={lp(50)} y={570} start={onceAt} size={64} color={OK} weight={900}>50°</Label>
        <Chip x={960} y={680} center start={onceAt} color={OK} size={56}>50° happens once</Chip>
      </Win>
      {hdr('A', '15', wf(scene, 1, 'fifteen'), L[3])}
      {hdr('B', '18', wf(scene, 3, 'eighteen'), L[5])}
      {hdr('D', '22', wf(scene, 5, 'twenty two'), L[7])}
      {hdr('E', '25', wf(scene, 7, 'twenty five'), INF)}
      {/* A: 2:15 */}
      <Win from={wf(scene, 1, 'fifteen')} to={L[3]}>{mini(67.5, 90)}</Win>
      <Chip x={150} y={370} start={wf(scene, 1, 'too early')} end={L[3]} color={RED} soft size={56}>too early</Chip>
      <Label x={mx} y={650} start={wf(scene, 1, 'ninety')} end={L[3]} size={52} color={GRN} weight={900}>minute hand: 90°</Label>
      <Label x={mx} y={710} start={wf(scene, 1, 'sixty seven')} end={L[3]} size={52} color={VIO} weight={900}>hour hand: 67½°</Label>
      <EqSplit x={150} y={500} end={L[3]} parts={[[T`90^\circ - 67\dfrac{1}{2}^\circ`, wf(scene, 2, 'lead')], [T`= 22\dfrac{1}{2}^\circ`, wf(scene, 2, 'twenty two')]]} />
      {/* B: 2:18 */}
      <Chip x={150} y={370} start={wf(scene, 3, 'stayed')} end={L[4]} color={RED} soft size={52}>hour hand stays at 2</Chip>
      <Win from={wf(scene, 3, 'stayed')} to={L[4]}>{mini(60, 110)}</Win>
      <EqSplit x={150} y={500} end={L[5]} parts={[[T`110 \div 6`, wf(scene, 3, 'one hundred ten')], [T`{} = 18\dfrac{1}{3}`, wf(scene, 3, 'just over')]]} />
      <Chip x={150} y={370} start={wf(scene, 4, 'creeps')} end={L[5]} color={AMB} soft size={52}>hour hand creeps forward</Chip>
      <Win from={wf(scene, 4, 'eighteen')} to={L[5]}>{mini(69, 108)}</Win>
      <Label x={mx} y={680} start={wf(scene, 4, 'thirty nine')} end={L[5]} size={64} color={RED} weight={900}>lead: 39°</Label>
      {/* D: 22 */}
      <Chip x={150} y={370} start={wf(scene, 5, 'whole degree')} end={L[7]} color={RED} soft size={52}>hour hand: 1° a minute?</Chip>
      <Strike x={140} y={425} w={680} start={wf(scene, 6, 'but')} end={L[7]} />
      <EqSplit x={150} y={500} end={L[7]} parts={[[T`6 - 1 = 5`, wf(scene, 6, 'five')]]} />
      <EqSplit x={150} y={620} end={L[7]} parts={[[T`110 \div 5 = 22`, wf(scene, 6, 'twenty two')]]} />
      <Win from={wf(scene, 5, 'twenty two')} to={L[7]}>{mini(82 - 11 * ease(f, wf(scene, 6, 'but'), 24), 132)}</Win>
      <Label x={mx} y={680} start={wf(scene, 6, 'half a degree')} end={L[7]} size={56} color={OK} weight={900}>really ½° a minute</Label>
      {/* E: 2:25 */}
      <Chip x={150} y={370} start={wf(scene, 7, 'too late')} color={RED} soft size={56}>too late</Chip>
      <Win from={wf(scene, 7, 'twenty five')} to={INF}>{mini(72.5, 150)}</Win>
      <Label x={mx} y={680} start={wf(scene, 7, 'seventy seven')} size={64} color={RED} weight={900}>lead: 77½°</Label>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <ClockG cx={560} cy={500} r={290} hour={150} minute={0} />
    </Stage>
    <Chip x={1000} y={230} start={wf(scene, 0, 'your turn')} color={GRN} size={56}>Your turn!</Chip>
    <Chip x={1000} y={350} start={wf(scene, 0, 'between')} color={VIO} soft size={56}>between 5:00 and 6:00</Chip>
    <Chip x={1000} y={470} start={wf(scene, 1, 'seventy degrees ahead')} color={AMB} soft size={56}>minute hand 70° ahead</Chip>
    <Chip x={1000} y={590} start={wf(scene, 1, 'clockwise')} color={AMB} soft size={52}>measured clockwise</Chip>
    <Chip x={1000} y={710} start={wf(scene, 1, 'how many')} color={GRN} size={56}>minutes after 5:00?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={150} w={1200} variant />
    <Stage>
      <ClockG cx={420} cy={700} r={140} hour={150} minute={0} numerals="twelve" />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 470, cy = 480, r = 260;
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const end3 = lineEnd(scene, 3);
  const hour = kf(f, [L[3], L[3] + 36], [150, 170]);
  const minute = kf(f, [L[3], L[3] + 36], [0, 240]);
  const wedge = ease(f, wf(scene, 0, 'five numbers'), 16);
  const arcs = ease(f, L[3] + 30, 18);
  const nr = r - 62;
  const nums = [1, 2, 3, 4, 5];
  const lx = (v: number) => 160 + ((v + 150) / 220) * 1600;
  const ly = 520;
  const stops: [number, string, number][] = [
    [-150, '−150°', wf(scene, 4, 'one hundred fifty')],
    [-95, '−95°', wf(scene, 4, 'ninety five')],
    [-40, '−40°', wf(scene, 4, 'forty')],
    [15, '15°', wf(scene, 4, 'fifteen')],
    [70, '70°', wf(scene, 4, 'seventy')],
  ];
  return (
    <>
      <Win from={0} to={L[4]}>
        <Stage>
          <ClockG cx={cx} cy={cy} r={r} numerals="all" hour={hour} minute={minute}>
            <Arc cx={cx} cy={cy} r={r * 0.6} a0={0} a1={150} color={VIO} wedge op={wedge * (1 - ease(f, L[1], 10))} />
            {nums.map((n, i) => {
              const [x, y] = pt(cx, cy, nr, n * 30);
              return <circle key={n} cx={x} cy={y} r={36} fill="none" stroke={AMB} strokeWidth={7} opacity={ease(f, wf(scene, 0, 'five numbers') + i * 5, 8) * (1 - ease(f, L[1], 10))} />;
            })}
            {f >= L[3] && (
              <>
                <Arc cx={cx} cy={cy} r={r * 0.4} a0={hour} a1={minute} color={OK} w={22} op={arcs} />
              </>
            )}
          </ClockG>
        </Stage>
        <EqSplit x={960} y={190} end={L[1]} color={VIO} parts={[[T`5 \text{ numbers}`, wf(scene, 0, 'five numbers')], [T`= 150^\circ`, wf(scene, 0, 'one hundred fifty')]]} />
        <EqSplit x={960} y={170} parts={[[T`150`, wf(scene, 1, 'one hundred fifty')], [T`{} + 70`, wf(scene, 1, 'seventy')], [T`{} = 220^\circ`, wf(scene, 1, 'two hundred twenty')]]} />
        <EqSplit x={960} y={285} parts={[[T`220 \div 5\dfrac{1}{2}`, wf(scene, 2, 'two hundred twenty')]]} />
        <Chip x={1450} y={300} start={wf(scene, 2, 'double')} end={L[3]} color={GRN} soft size={52}>× 2 on both</Chip>
        <EqSplit x={960} y={475} parts={[[T`= \dfrac{440}{11}`, wf(scene, 2, 'four hundred forty')]]} />
        <EqSplit x={960} y={660} end={L[3]} parts={[[T`\text{time} =`, wf(scene, 2, 'so')]]} />
        <Dash x={1215} y={670} w={150} h={90} start={wf(scene, 2, 'so')} end={L[3]} />
        <EqSplit x={960} y={660} color={OK} parts={[[T`\text{time} = {}`, L[3]], [T`40 \text{ minutes}`, wf(scene, 3, 'forty')]]} />
        <Confetti x={1620} y={430} start={end3} seed={7} />
        <Chime start={end3} />
      </Win>
      {/* L4: the jump check */}
      <Win from={L[4]} to={INF}>
        <Stage>
          <line x1={160} y1={ly} x2={1760} y2={ly} stroke={MET} strokeWidth={8} strokeLinecap="round" />
          {stops.map(([v, , s], i) => (
            <g key={v} opacity={ease(f, s, 8)}>
              <line x1={lx(v)} y1={ly - 24} x2={lx(v)} y2={ly + 24} stroke={i < 3 ? RED : OK} strokeWidth={8} strokeLinecap="round" />
              <circle cx={lx(v)} cy={ly} r={14} fill={i < 3 ? RED : OK} />
              {i > 0 && (
                <path d={`M ${lx(stops[i - 1][0])} ${ly} Q ${(lx(stops[i - 1][0]) + lx(v)) / 2} ${ly - 160} ${lx(v)} ${ly}`} fill="none" stroke={AMB} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={`${ease(f, s, 18)} 1`} />
              )}
            </g>
          ))}
        </Stage>
        {stops.map(([v, lab, s]) => (
          <Label key={v} x={lx(v)} y={ly + 40} start={s} size={56} color={v < 0 ? RED : OK} weight={900}>{lab}</Label>
        ))}
        {stops.slice(1).map(([v, , s], i) => (
          <Label key={v} x={(lx(stops[i][0]) + lx(v)) / 2} y={ly - 150} start={s + 10} size={52} color={AMBT} weight={900}>+55°</Label>
        ))}
        <Chip x={960} y={250} center start={L[4]} color={AMB} soft size={56}>40 minutes: check with 10-minute jumps</Chip>
        <Chip x={960} y={720} center start={wf(scene, 4, 'four jumps')} color={OK} size={56}>4 jumps = 40 minutes ✓</Chip>
      </Win>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const cx = 440, cy = 480, r = 250;
  return (
    <>
      <Stage>
        <ClockG cx={cx} cy={cy} r={r} numerals="quarter" hour={70} minute={120}>
          <Arc cx={cx} cy={cy} r={r * 0.34} a0={70} a1={120} color={OK} w={22} op={ease(f, wf(scene, 0, 'gains'), 20)} />
        </ClockG>
      </Stage>
      <Label x={900} y={250} center={false} start={wf(scene, 0, 'each minute')} end={L1} size={64} weight={900}>Each minute, the minute hand</Label>
      <Label x={900} y={370} center={false} start={wf(scene, 0, 'five and a half')} end={L1} size={72} weight={900} color={OK}>gains 5½°</Label>
      <Label x={900} y={490} center={false} start={wf(scene, 0, 'hour hand')} end={L1} size={56} weight={800} color={C.ink}>on the hour hand</Label>
      <EqSplit x={740} y={330} end={L2} parts={[[T`\text{minutes} = (\text{catch up} + \text{lead})`, wf(scene, 1, 'add')], [T`{} \div 5\dfrac{1}{2}`, wf(scene, 1, 'divide')]]} />
      <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-speeds': Speeds,
  'sol1-gain': Gain,
  sol2: Jumps,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the bare off-scale clock with the 50° arc. No numerals, no time, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Race the', <span key="u" style={{ color: RED }}>Hour Hand</span>]}>
    <div style={{ position: 'relative', width: 620, height: 640 }}>
      <svg width={620} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
        <ClockG cx={310} cy={310} r={260} bare hour={SK_H} minute={SK_M}>
          <Arc cx={310} cy={310} r={105} a0={SK_H} a1={SK_M} color={AMB} w={22} arrow />
        </ClockG>
      </svg>
      <div style={{ position: 'absolute', left: 372, top: 392, color: AMBT, fontSize: 96, fontWeight: 900 }}>50°</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void W;
