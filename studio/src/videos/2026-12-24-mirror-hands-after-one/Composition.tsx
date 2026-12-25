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

export const SLUG = '2026-12-24-mirror-hands-after-one';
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
const BLU = C.blue;
const FOLD = '#4b5263'; // fold line
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const tok = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = tok(phrase);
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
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
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.85), fontWeight: 800, color }}>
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
  fold?: number; glow?: number;
  tickCol?: Record<number, string>;
  ghost?: { deg: number; color: string; op: number };
  children?: React.ReactNode;
};
const ClockG: React.FC<ClockProps> = ({ cx, cy, r, hour, minute, hourOp = 1, minuteOp = 1, numerals = 'all', fold, glow = 0, tickCol = {}, ghost, children }) => {
  const nr = r - 62;
  const nums = numerals === 'all' ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : numerals === 'quarter' ? [3, 6, 9, 12] : numerals === 'twelve' ? [12] : [];
  const hand = (deg: number, len: number, w: number, color: string, op: number, dash?: string) => {
    const [x, y] = pt(cx, cy, len, deg);
    return <line x1={cx} y1={cy} x2={x} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} strokeDasharray={dash} />;
  };
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={C.line} strokeWidth={8} />
      {Array.from({ length: 60 }, (_, k) => {
        const big = k % 5 === 0;
        const [x0, y0] = pt(cx, cy, r - (big ? 26 : 13), k * 6);
        const [x1, y1] = pt(cx, cy, r - 3, k * 6);
        const col = tickCol[k];
        return <line key={k} x1={x0} y1={y0} x2={x1} y2={y1} stroke={col ?? MET} strokeWidth={col ? 9 : big ? 6 : 3} strokeLinecap="round" />;
      })}
      {children}
      {fold !== undefined && fold > 0 && (
        <>
          {glow > 0 && <line x1={cx} y1={cy - r - 16} x2={cx} y2={cy - r - 16 + (2 * r + 32) * fold} stroke={FOLD} strokeWidth={26} opacity={0.22 * glow} strokeLinecap="round" />}
          <line x1={cx} y1={cy - r - 16} x2={cx} y2={cy - r - 16 + (2 * r + 32) * fold} stroke={FOLD} strokeWidth={5 + 3 * glow} strokeDasharray="16 12" strokeLinecap="butt" />
        </>
      )}
      {nums.map((n) => {
        const [x, y] = pt(cx, cy, nr, n * 30);
        return <text key={n} x={x} y={y} fontSize={48} fontWeight={900} fill={C.ink} stroke="#fff" strokeWidth={10} strokeLinejoin="round" paintOrder="stroke" textAnchor="middle" dominantBaseline="central">{n}</text>;
      })}
      {ghost && hand(ghost.deg, r * 0.56, 16, ghost.color, ghost.op, '2 22')}
      {hour !== undefined && hand(hour, r * 0.56, Math.max(10, r * 0.065), VIO, hourOp)}
      {minute !== undefined && hand(minute, r * 0.84, Math.max(7, r * 0.04), GRN, minuteOp)}
      <circle cx={cx} cy={cy} r={Math.max(8, r * 0.04)} fill={C.ink} />
    </g>
  );
};
const Arc: React.FC<{ cx: number; cy: number; r: number; a0: number; a1: number; color: string; w?: number; op?: number; wedge?: boolean; dash?: string }> = ({ cx, cy, r, a0, a1, color, w = 14, op = 1, wedge = false, dash }) => (
  <path d={arcD(cx, cy, r, a0, a1, wedge)} fill={wedge ? color : 'none'} fillOpacity={wedge ? 0.28 : undefined} stroke={wedge ? 'none' : color} strokeWidth={w} strokeLinecap="butt" opacity={op} strokeDasharray={dash} />
);
/** Reflect an SVG group across the fold line (x = cx): p 0 = as drawn, 1 = mirrored; in between it squashes like a flip. */
const Flip: React.FC<{ cx: number; p: number; children: React.ReactNode }> = ({ cx, p, children }) => (
  <g transform={`translate(${cx} 0) scale(${1 - 2 * p} 1) translate(${-cx} 0)`}>{children}</g>
);
const kf = (f: number, xs: number[], ys: number[]) => interpolate(f, xs, ys, { ...clamp, easing: Easing.inOut(Easing.cubic) });

// ---------- question card and choices ----------
const CH = [T`46\dfrac{2}{13}`, T`49\dfrac{1}{11}`, T`50\dfrac{10}{13}`, T`54\dfrac{6}{11}`, T`55\dfrac{5}{13}`];
const HA = 720 / 13; // hour hand at the answer (deg)
const MA = 3960 / 13; // minute hand at the answer (deg)
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m1?: number; m2?: number; variant?: boolean }> = ({ x, y, w, m1 = INF, m2 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>Between 7:00 and 8:00, when are the hour hand and minute hand mirror images of each other across the line from 12 to 6? How many minutes after 7:00 is it?</>
      ) : (
        <>At a time {mk(m1, 'between 1:00 and 2:00')}, the hour hand and minute hand are {mk(m2, 'mirror images of each other across the line from 12 to 6')}. How many minutes after 1:00 is it?</>
      )}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 8, ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 10px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.08, gp)})` }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 56, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};
const Dash: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number }> = ({ x, y, w, h, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px dashed ${AMB}`, borderRadius: 18, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const foldAt = wf(scene, 0, 'mirror');
  const p = Math.min(1, Math.max(0, (f - foldAt - 10) / 70));
  const sx = 1 - 0.24 * Math.sin(Math.PI * p);
  const cx = 960, cy = 480, r = 320;
  return (
    <>
      <Stage>
        <ClockG cx={cx} cy={cy} r={r} hour={30} minute={0} fold={ease(f, foldAt, 24)} glow={Math.sin(Math.PI * p)}>
          <g transform={`translate(${cx} 0) scale(${sx} 1) translate(${-cx} 0)`}>
            <path d={`M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} Z`} fill={VIO} fillOpacity={0.12 * ease(f, foldAt, 10)} />
          </g>
        </ClockG>
      </Stage>
      <Chip x={1285} y={300} start={wf(scene, 0, 'when')} color={GRN} size={50}>When do they match?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 3, 'forty-six'), wf(scene, 3, 'forty-nine'), wf(scene, 4, 'fifty'), wf(scene, 4, 'fifty-four'), wf(scene, 4, 'fifty-five')];
  return (
    <>
      <Stage>
        <ClockG cx={960 - 570 * k} cy={480} r={320 - 100 * k} hour={30} minute={0} fold={1} />
      </Stage>
      <QCard x={700} y={150} w={1170} m1={wf(scene, 1, 'between')} m2={wf(scene, 2, 'mirror images')} />
      <ChoiceRow x={700} y={630} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 520, cy = 480, r = 290;
  const L1 = at(scene, 1);
  const cw = wf(scene, 0, 'clockwise');
  const cc = wf(scene, 0, 'counterclockwise');
  const twelve = wf(scene, 0, 'twelve');
  const glow = ease(f, L1, 14);
  const [gx, gy] = pt(cx, cy, r * 0.56, 321);
  const [ax, ay] = pt(cx, cy, r * 0.4, 342);
  const dx = -Math.cos((336 * Math.PI) / 180), dy = -Math.sin((336 * Math.PI) / 180);
  const ap = ease(f, cc + 14, 8);
  const [tx, ty] = pt(cx, cy, r - 62, 0);
  const ix = 1330, iy = 475, ir = 215;
  const [h1x, h1y] = pt(ix, iy, ir * 0.56, 65);
  const [h2x, h2y] = pt(ix, iy, ir * 0.88, 65);
  return (
    <>
      <Stage>
        <ClockG cx={cx} cy={cy} r={r} hour={30} fold={1} glow={glow}>
          <Arc cx={cx} cy={cy} r={r * 0.4} a0={0} a1={30 * ease(f, cw, 24)} color={VIO} w={18} />
          <Arc cx={cx} cy={cy} r={r * 0.4} a0={360 - 18 * ease(f, cc, 24)} a1={360} color={GRN} w={18} />
          <polygon points={`${ax + 26 * dx},${ay + 26 * dy} ${ax - 16 * dy},${ay + 16 * dx} ${ax + 16 * dy},${ay - 16 * dx}`} fill={GRN} opacity={ap} />
          <circle cx={tx} cy={ty} r={36} fill="none" stroke={AMB} strokeWidth={7} opacity={ease(f, twelve, 8)} />
        </ClockG>
        <text x={gx} y={gy} fontSize={72} fontWeight={900} fill={GRN} textAnchor="middle" dominantBaseline="central" opacity={ease(f, cc + 8, 8)}>?</text>
        <g opacity={ease(f, L1 + 6, 12)}>
          <path d={`M ${ix} ${iy - ir} A ${ir} ${ir} 0 0 1 ${ix} ${iy + ir} Z`} fill="#fff" stroke={C.line} strokeWidth={8} />
          <line x1={ix} y1={iy - ir - 14} x2={ix} y2={iy + ir + 14} stroke={FOLD} strokeWidth={6} strokeDasharray="16 12" />
          <line x1={ix} y1={iy} x2={h2x} y2={h2y} stroke={GRN} strokeWidth={10} strokeLinecap="round" />
          <line x1={ix} y1={iy} x2={h1x} y2={h1y} stroke={VIO} strokeWidth={22} strokeLinecap="round" />
          <circle cx={ix} cy={iy} r={11} fill={C.ink} />
        </g>
      </Stage>
      <Chip x={960} y={270} start={cw} end={L1} color={VIO} size={52}>clockwise from 12</Chip>
      <Chip x={960} y={390} start={cc} end={L1} color={GRN} soft size={52}>counterclockwise from 12</Chip>
      <Label x={1400} y={170} start={wf(scene, 1, 'fold')} size={56} color={C.muted}>folded in half</Label>
      <Chip x={1400} y={718} center start={wf(scene, 1, 'their lengths')} color={BLU} size={56}>direction only</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={150} w={1330} />
    <ChoiceRow x={60} y={400} />
    <Stage>
      <ClockG cx={620} cy={712} r={122} hour={30} minute={0} fold={1} numerals="none" />
    </Stage>
    <Label x={790} y={680} center={false} start={0} size={52} color={C.muted}>the clock at 1:00</Label>
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

const Cw: React.FC<{ end?: number }> = ({ end }) => (
  <Label end={end} x={960} y={120} center={false} start={0} size={48} color={C.muted}>angles are measured clockwise from 12</Label>
);

// ---------- solution 1: speeds ----------
const Speeds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 470, cy = 470, r = 260;
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const sweep = ease(f, wf(scene, 0, 'three hundred sixty'), 70);
  const nudge = ease(f, wf(scene, 1, 'thirty degrees'), 40);
  const back = ease(f, L2, 14);
  const hourD = f < L2 ? 30 + 30 * nudge : 60 - 30 * back;
  const mAng = f < L1 ? 360 * sweep : 0;
  const head = wf(scene, 2, 'thirty');
  return (
    <>
      <Stage>
        <ClockG cx={cx} cy={cy} r={r} numerals="quarter" fold={0} hour={f >= L1 ? hourD : undefined} minute={mAng} minuteOp={f < L1 ? 1 : 0.35}>
          {f < L1 && <Arc cx={cx} cy={cy} r={r * 0.5} a0={0} a1={mAng} color={GRN} wedge />}
          {f >= L1 && f < L2 && <Arc cx={cx} cy={cy} r={r * 0.72} a0={30} a1={hourD} color={VIO} wedge />}
          {f >= L2 && <Arc cx={cx} cy={cy} r={r * 0.72} a0={0} a1={30 * ease(f, head, 20)} color={VIO} wedge />}
        </ClockG>
      </Stage>
      <Cw />
      <Win from={0} to={L1}>
        <EqSplit x={960} y={230} color={GRN} parts={[[T`360^\circ \text{ per hour}`, wf(scene, 0, 'three hundred sixty')]]} />
        <EqSplit x={960} y={380} color={GRN} parts={[[T`360 \div 60 ={}`, wf(scene, 0, "that's")], [T`6^\circ \text{ per minute}`, wf(scene, 0, 'six degrees')]]} />
      </Win>
      <Win from={L1} to={L2}>
        <EqSplit x={960} y={230} color={VIO} parts={[[T`30^\circ \text{ per hour}`, wf(scene, 1, 'thirty')]]} />
        <EqSplit x={960} y={380} color={VIO} parts={[[T`\dfrac{1}{2} \text{ degree per minute}`, wf(scene, 1, 'one over two')]]} />
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={960} y={230} color={VIO} parts={[[T`\text{at 1:00: }`, wf(scene, 2, 'at exactly one')], [T`30^\circ`, head]]} />
        <Chip x={960} y={380} start={wf(scene, 2, 'head start')} color={AMB} size={56}>head start!</Chip>
      </Win>
      <Label x={cx + 95} y={cy - 338} start={head} end={L3} size={56} color={VIO} weight={900}>30°</Label>
      <Chip x={960} y={215} start={wf(scene, 3, 't minutes')} color={AMB} soft size={52}>t minutes after 1:00</Chip>
      <EqSplit x={960} y={330} color={VIO} parts={[[T`\text{hour hand: }`, wf(scene, 3, 'the hour hand')], [T`30`, wf(scene, 3, 'thirty')], [T`{}+ \dfrac{t}{2}`, wf(scene, 3, 'plus')]]} />
      <EqSplit x={960} y={480} color={GRN} parts={[[T`\text{minute hand: }`, wf(scene, 3, 'the minute hand')], [T`6t`, wf(scene, 3, 'six')]]} />
    </>
  );
};

// ---------- solution 1: mirror ----------
const Mirror: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 470, cy = 470, r = 260;
  const [L1, L2, L3, L4, L5, L6, L7, L8] = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => at(scene, i));
  const end6 = lineEnd(scene, 6);
  const minute = kf(f, [0, 24, L8, L8 + 40], [0, 235, 235, MA]);
  const hour = kf(f, [0, 24, L8, L8 + 40], [30, 50, 50, HA]);
  const longA = ease(f, wf(scene, 0, 'must be on the left'), 24);
  const gapOn = ease(f, wf(scene, 1, 'gap'), 14);
  const flipP = ease(f, wf(scene, 2, "hour hand's"), 30);
  const ring = ease(f, wf(scene, 2, 'add'), 20);
  const row3 = kf(f, [L5 - 2, L5 + 12], [440, 345]);
  const early = f < L8;
  const arcs = ease(f, L8 + 36, 16);
  return (
    <>
      <Stage>
        <ClockG cx={cx} cy={cy} r={r} numerals="quarter" fold={1} hour={hour} minute={minute}>
          {early && <Arc cx={cx} cy={cy} r={r * 0.34} a0={0} a1={minute * longA} color={GRN} w={16} op={0.45} />}
          {early && <Arc cx={cx} cy={cy} r={r * 0.34} a0={minute} a1={360} color={AMB} w={22} op={gapOn} />}
          {f >= L2 && f < L3 && (
            <>
              <Arc cx={cx} cy={cy} r={r * 0.34} a0={0} a1={hour} color={VIO} w={22} op={ease(f, wf(scene, 2, "hour hand's"), 8)} />
              <Flip cx={cx} p={flipP}>
                <Arc cx={cx} cy={cy} r={r * 0.5} a0={235} a1={360} color={AMB} w={18} dash="2 16" op={ease(f, L2 + 36, 10)} />
              </Flip>
              <Arc cx={cx} cy={cy} r={r + 34} a0={0} a1={hour} color={VIO} w={16} op={ring} />
              <Arc cx={cx} cy={cy} r={r + 34} a0={hour} a1={235} color={C.line} w={16} op={ring} />
              <Arc cx={cx} cy={cy} r={r + 34} a0={235} a1={360} color={AMB} w={16} op={ring} />
            </>
          )}
          {f >= L8 && (
            <>
              <Arc cx={cx} cy={cy} r={r * 0.34} a0={0} a1={hour} color={OK} w={22} op={arcs} />
              <Arc cx={cx} cy={cy} r={r * 0.34} a0={minute} a1={360} color={OK} w={22} op={arcs} />
            </>
          )}
        </ClockG>
      </Stage>
      <Cw end={L3} />
      <Label x={cx} y={cy + 304} start={wf(scene, 2, 'equals')} end={L3} size={48} color={AMBT} weight={900}>must be equal</Label>
      <EqSplit x={960} y={215} end={L2} color={AMBT} parts={[[T`\text{gap: }`, wf(scene, 1, 'gap')], [T`360`, wf(scene, 1, 'three hundred sixty')], [T`{}-{}`, wf(scene, 1, 'minus')], [T`6t`, wf(scene, 1, 'six')]]} />
      <EqSplit x={cx + 130} y={cy + 100} center end={L3} size={56} color={GRN} parts={[[T`6t`, wf(scene, 0, 'must be on the left')]]} />
      <Win from={L2} to={L3}>
        <EqSplit x={960} y={200} parts={[[T`360 - 6t`, wf(scene, 2, 'gap')], [T`{}={}`, wf(scene, 2, 'equals')], [T`30 + \dfrac{t}{2}`, wf(scene, 2, 'angle')]]} />
        <Chip x={960} y={375} start={wf(scene, 2, 'add')} color={BLU} soft size={52}>the two angles add to a full turn</Chip>
        <EqSplit x={960} y={490} color={BLU} parts={[[T`360^\circ`, wf(scene, 2, 'full')]]} />
      </Win>
      <EqSplit x={960} y={135} size={56} end={L7} parts={[[T`6t`, wf(scene, 3, 'six')], [T`{}+ 30`, wf(scene, 3, 'plus')], [T`{}+ \dfrac{t}{2}`, wf(scene, 3, 'plus', 0, 0, 1)], [T`{}= 360`, wf(scene, 3, 'equals')]]} />
      <EqSplit x={960} y={287} size={56} end={L5} parts={[[T`6t + \dfrac{t}{2}`, wf(scene, 4, 'six')], [T`{}= \dfrac{13t}{2}`, wf(scene, 4, 'thirteen')]]} />
      <Chip x={1450} y={465} start={wf(scene, 4, 'take')} end={L5} color={AMB} soft size={52}>− 30</Chip>
      <EqSplit x={960} y={row3} size={56} end={L7} parts={[[T`\dfrac{13t}{2}`, wf(scene, 4, 'take')], [T`{}= 330`, wf(scene, 4, 'equals')]]} />
      <Chip x={1400} y={370} start={wf(scene, 5, 'multiply')} end={L7} color={GRN} soft size={52}>× 2</Chip>
      <Chip x={1610} y={370} start={wf(scene, 5, 'divide')} end={L7} color={VIO} soft size={52}>÷ 13</Chip>
      <EqSplit x={960} y={553} size={56} end={L6} parts={[[T`t ={}`, wf(scene, 5, 'so')]]} />
      <Dash x={1075} y={534} w={200} h={125} start={wf(scene, 5, 'so')} end={L6} />
      <EqSplit x={960} y={530} size={56} color={OK} parts={[[T`t ={}`, L6], [T`50\dfrac{10}{13}`, L6 + 2], [T`\text{minutes}`, wf(scene, 6, 'minutes')]]} />
      <ChoiceRow x={655} y={700} start={L5} greenAt={end6} />
      <Confetti x={1500} y={600} start={end6} seed={3} />
      <Chime start={end6} />
      <EqSplit x={960} y={135} size={56} parts={[[T`t = \dfrac{660}{13}`, wf(scene, 7, 'six hundred sixty')]]} />
      <EqSplit x={960} y={305} size={56} parts={[[T`50 \times 13`, wf(scene, 7, 'fifty times')], [T`{}= 650`, wf(scene, 7, 'six hundred fifty')]]} />
      <EqSplit x={960} y={415} size={56} parts={[[T`660 - 650`, wf(scene, 7, 'with ten')], [T`{}= 10`, wf(scene, 7, 'ten')]]} />
      <EqSplit x={cx - 155} y={cy - 334} center size={56} color={OK} parts={[[T`\approx 55^\circ`, wf(scene, 8, 'fifty-five')]]} />
      <EqSplit x={cx + 155} y={cy - 334} center size={56} color={OK} parts={[[T`\approx 55^\circ`, wf(scene, 8, 'fifty-five')]]} />
    </>
  );
};

// ---------- solution 2: minute marks ----------
const Marks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 470, cy = 480, r = 270;
  const L = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(scene, i));
  const lit = Math.round(60 * ease(f, wf(scene, 0, 'sixty'), 50));
  const tc: Record<number, string> = {};
  if (f < L[1]) for (let k = 0; k < lit; k++) tc[k] = GRN;
  if (f >= L[1] && f < L[2]) { tc[0] = GRN; if (f > wf(scene, 1, 'one mark') + 10) tc[1] = GRN; }
  if (f >= L[2] && f < L[3]) for (let k = 0; k < 5; k++) if (f > wf(scene, 2, 'five marks') + k * 8) tc[5 + k] = VIO;
  if (f >= L[3] && f < L[4]) { tc[5] = AMB; tc[0] = GRN; }
  const p1 = ease(f, wf(scene, 4, 'ten and fifty'), 14);
  const p2 = ease(f, wf(scene, 4, 'fifteen and forty-five'), 14);
  if (f >= L[4] && f < L[5]) { if (p1 > 0) { tc[10] = AMB; tc[50] = AMB; } if (p2 > 0) { tc[15] = BLU; tc[45] = BLU; } }
  const minute = f < L[1] ? undefined : f < L[2] ? 6 * ease(f, wf(scene, 1, 'one mark'), 12) : f < L[5] ? 0 : kf(f, [L[5], L[5] + 30], [0, MA]);
  const hour = f < L[2] ? undefined : f < L[5] ? 30 : kf(f, [L[5], L[5] + 30], [30, HA]);
  const cardAt = L[7];
  const row = (x: number, y: number, ps: [string | React.ReactNode, number][], col?: string, end?: number) => <EqSplit x={x} y={y} parts={ps} color={col} end={end} />;
  const mid = (a: number, dr: number): [number, number] => pt(cx, cy, r + dr, a);
  const [l10x, l10y] = mid(60, 52);
  const [l50x, l50y] = mid(300, 52);
  const [l15x, l15y] = mid(90, 58);
  const [l45x, l45y] = mid(270, 58);
  const [c10x, c10y] = pt(cx, cy, r - 14, 60);
  const [c50x] = pt(cx, cy, r - 14, 300);
  const [c15x] = pt(cx, cy, r - 14, 90);
  const [c45x] = pt(cx, cy, r - 14, 270);
  return (
    <>
      <Win from={0} to={cardAt}>
        <Stage>
          <ClockG cx={cx} cy={cy} r={r} numerals="quarter" fold={ease(f, L[4], 20)} tickCol={tc} hour={hour} minute={minute}>
            {f >= L[4] && f < L[5] && (
              <>
                <line x1={c50x} y1={c10y} x2={c50x + (c10x - c50x) * p1} y2={c10y} stroke={AMB} strokeWidth={8} opacity={p1} strokeLinecap="round" />
                <line x1={c45x} y1={cy} x2={c45x + (c15x - c45x) * p2} y2={cy} stroke={BLU} strokeWidth={8} opacity={p2} strokeLinecap="round" />
              </>
            )}
          </ClockG>
        </Stage>
        <Win from={0} to={L[1]}>
          <Chip x={1100} y={230} center start={wf(scene, 0, 'sixty')} color={GRN} size={64}>{lit} marks</Chip>
        </Win>
        {row(960, 230, [[W('minute hand:'), wf(scene, 1, 'the minute hand')], [T`1`, wf(scene, 1, 'one mark')], [T`\text{mark per minute}`, wf(scene, 1, 'per')]], GRN, L[2])}
        {row(960, 230, [[W('hour hand:'), wf(scene, 2, 'the hour hand')], [T`5 \text{ marks per hour}`, wf(scene, 2, 'five marks')]], VIO, L[3])}
        {row(960, 370, [[T`\dfrac{1}{12} \text{ mark per minute}`, wf(scene, 2, 'one over twelve')]], VIO, L[3])}
        <Chip x={960} y={250} start={wf(scene, 3, 'mark five')} end={L[4]} color={VIO} size={60}>hour hand: mark 5</Chip>
        <Chip x={960} y={390} start={wf(scene, 3, 'exactly one')} end={L[4]} color={GRN} soft size={52}>minute hand: mark 0</Chip>
        <Label x={l10x} y={l10y - 30} start={wf(scene, 4, 'ten and fifty')} end={L[5]} size={48} color={AMBT} weight={900}>10</Label>
        <Label x={l50x} y={l50y - 30} start={wf(scene, 4, 'fifty')} end={L[5]} size={48} color={AMBT} weight={900}>50</Label>
        <Label x={l15x + 20} y={l15y - 60} start={wf(scene, 4, 'fifteen')} end={L[5]} size={48} color={BLU} weight={900}>15</Label>
        <Label x={l45x - 20} y={l45y - 60} start={wf(scene, 4, 'forty-five')} end={L[5]} size={48} color={BLU} weight={900}>45</Label>
        {row(960, 270, [[T`10 + 50 = 60`, wf(scene, 4, 'ten and fifty')]], AMBT, L[5])}
        {row(960, 410, [[T`15 + 45 = 60`, wf(scene, 4, 'fifteen')]], BLU, L[5])}
        {row(960, 160, [[T`t`, wf(scene, 5, 't')], [T`{}+ 5`, wf(scene, 5, 'five')], [T`{}+ \dfrac{t}{12}`, wf(scene, 5, 'plus', 0, 0, 1)], [T`{}= 60`, wf(scene, 5, 'equals')]])}
        {row(960, 325, [[T`\dfrac{13t}{12}`, wf(scene, 6, 'thirteen')], [T`{}= 55`, wf(scene, 6, 'equals')]])}
        {row(960, 500, [[T`13t`, wf(scene, 6, 'so')], [T`{}= 660`, wf(scene, 6, 'six hundred sixty')]], OK)}
        <Chip x={960} y={650} start={wf(scene, 6, 'same')} color={OK} size={52}>✓ same answer</Chip>
      </Win>
      <Card x={300} y={230} w={1320} h={380} start={cardAt} color={VIO} />
      <Label x={960} y={270} start={cardAt + 10} size={64} weight={900}>When to use it</Label>
      <Label x={960} y={390} start={wf(scene, 7, 'skip degrees')} size={60} weight={900} color={VIO}>Skip degrees: count minute marks</Label>
      <Label x={960} y={500} start={wf(scene, 7, 'keep the numbers')} size={52} color={C.muted}>and keep the numbers small</Label>
    </>
  );
};

// ---------- traps ----------
/** Little square in the corner between two hands 90 degrees apart. */
const Corner: React.FC<{ cx: number; cy: number; a: number; b: number; op: number }> = ({ cx, cy, a, b, op }) => {
  const s = 46;
  const [ax, ay] = pt(cx, cy, s, a);
  const [bx, by] = pt(cx, cy, s, b);
  return <polyline points={`${ax},${ay} ${ax + bx - cx},${ay + by - cy} ${bx},${by}`} fill="none" stroke={RED} strokeWidth={7} opacity={op} />;
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const hdr = (letter: string, tex: string, s: number, e: number) => (
    <Win from={s} to={e}>
      <div style={{ position: 'absolute', left: 150, top: 222, width: 84, height: 84, borderRadius: '50%', background: RED, color: '#fff', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
      <div style={{ position: 'absolute', left: 260, top: 202 }}><Tex tex={tex} size={60} color={RED} /></div>
    </Win>
  );
  const cx = 1390, cy = 448, r = 235;
  const mini = (hour: number | undefined, minute: number | undefined, extra?: React.ReactNode, ghost?: { deg: number; color: string; op: number }) => (
    <Stage>
      <ClockG cx={cx} cy={cy} r={r} numerals="quarter" fold={1} hour={hour} minute={minute} ghost={ghost}>{extra}</ClockG>
    </Stage>
  );
  const HD = 630 / 11, MD = 3600 / 11, HB = 270 / 11, MB = 3240 / 11;
  const lost = wf(scene, 0, 'head start');
  const sq5 = ease(f, wf(scene, 5, 'ninety'), 12);
  const arc5 = ease(f, wf(scene, 5, 'not a mirror') - 20, 14);
  return (
    <>
      <Card x={100} y={165} w={1700} h={660} start={0} />
      {hdr('E', T`55\dfrac{5}{13}`, wf(scene, 0, 'fifty-five'), L[2])}
      {hdr('A', T`46\dfrac{2}{13}`, wf(scene, 2, 'forty-six'), L[4])}
      {hdr('D', T`54\dfrac{6}{11}`, wf(scene, 4, 'fifty-four'), L[6])}
      {hdr('B', T`49\dfrac{1}{11}`, wf(scene, 6, 'forty-nine'), INF)}
      {/* E */}
      <Win from={0} to={L[1]}>
        {mini(30, 0, <Arc cx={cx} cy={cy} r={r * 0.6} a0={0} a1={30} color={VIO} wedge op={1 - ease(f, lost, 18)} />)}
      </Win>
      <Chip x={150} y={400} start={wf(scene, 0, 'forgets')} end={L[2]} color={RED} soft size={52}>forgets the 30° head start</Chip>
      <EqSplit x={150} y={540} end={L[2]} color={RED} parts={[[T`6t`, wf(scene, 1, 'six')], [T`{}+ \dfrac{t}{2}`, wf(scene, 1, 'plus')], [T`{}= 360`, wf(scene, 1, 'equals')]]} />
      <Strike x={140} y={606} w={475} start={wf(scene, 1, 'not at one')} end={L[2]} />
      <Win from={L[1]} to={L[2]}>
        {mini(0, 0)}
        <Chip x={cx} y={712} center start={wf(scene, 1, 'started')} color={AMB} soft size={48}>a start at 12:00</Chip>
      </Win>
      {/* A */}
      <Win from={L[2]} to={L[4]}>
        {mini(f >= wf(scene, 3, 'at one') ? 30 : undefined, 0, undefined, { deg: 60, color: RED, op: ease(f, wf(scene, 2, 'at the two'), 10) * (1 - ease(f, wf(scene, 3, 'but'), 12)) })}
      </Win>
      <EqSplit x={150} y={400} end={L[4]} color={RED} parts={[[T`60^\circ \text{ head start}`, wf(scene, 3, 'sixty')]]} />
      <Strike x={140} y={447} w={465} start={wf(scene, 3, 'but')} end={L[4]} />
      <EqSplit x={150} y={560} end={L[4]} color={OK} parts={[[T`\text{at 1:00: }`, wf(scene, 3, 'at one')], [T`30^\circ \text{ only}`, wf(scene, 3, 'only')]]} />
      <Chip x={150} y={400} start={wf(scene, 2, 'at the two')} end={L[3]} color={AMB} soft size={48}>hour hand started at the 2?</Chip>
      {/* D */}
      <Win from={L[4]} to={L[6]}>
        {mini(HD, MD, (
          <>
            <Corner cx={cx} cy={cy} a={MD} b={HD + 360} op={sq5} />
            <Arc cx={cx} cy={cy} r={r * 0.46} a0={0} a1={HD} color={RED} w={16} op={arc5} />
            <Arc cx={cx} cy={cy} r={r * 0.46} a0={MD} a1={360} color={AMB} w={16} op={arc5} />
          </>
        ))}
      </Win>
      <Chip x={150} y={400} start={wf(scene, 4, 'right angle')} end={L[6]} color={AMB} soft size={52}>looked for a right angle</Chip>
      <Chip x={150} y={530} start={wf(scene, 5, 'ninety')} end={L[6]} color={RED} soft size={52}>90° behind</Chip>
      <Chip x={150} y={660} start={wf(scene, 5, 'not a mirror')} end={L[6]} color={RED} size={52}>not a mirror ✗</Chip>
      {/* B */}
      <Win from={L[6]} to={INF}>
        {mini(HB, MB, <Corner cx={cx} cy={cy} a={MB} b={HB + 360} op={ease(f, wf(scene, 6, 'right angle'), 12)} />)}
      </Win>
      <Chip x={150} y={400} start={wf(scene, 6, 'right angle')} color={AMB} soft size={52}>the same right angle…</Chip>
      <Chip x={150} y={540} start={wf(scene, 6, 'between')} color={RED} size={52}>between 12:00 and 1:00</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <ClockG cx={480} cy={490} r={300} hour={210} minute={0} fold={ease(f, at(scene, 1), 20)} />
      </Stage>
      <Chip x={900} y={250} start={wf(scene, 0, 'your turn')} color={GRN} size={56}>Your turn!</Chip>
      <Chip x={900} y={380} start={wf(scene, 0, 'between')} color={VIO} soft size={56}>between 7:00 and 8:00</Chip>
      <Chip x={900} y={510} start={wf(scene, 1, 'mirror images')} color={BLU} soft size={52}>mirror images across 12 to 6</Chip>
      <Chip x={900} y={650} start={wf(scene, 1, 'how many')} color={GRN} size={56}>minutes after 7:00?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={150} w={1330} variant />
    <Stage>
      <ClockG cx={620} cy={625} r={190} hour={210} minute={0} fold={1} numerals="quarter" />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 470, cy = 480, r = 260;
  const [L1, L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const end4 = lineEnd(scene, 4);
  const hour = kf(f, [L4, L4 + 36], [210, 2880 / 13]);
  const minute = kf(f, [L4, L4 + 36], [0, 1800 / 13]);
  const wedge = ease(f, wf(scene, 0, 'two hundred ten'), 16) * (1 - ease(f, L1, 10));
  const half = ease(f, wf(scene, 1, 'on the right'), 14) * (1 - ease(f, L2, 10));
  const arcs = ease(f, L4 + 30, 18);
  return (
    <>
      <Stage>
        <ClockG cx={cx} cy={cy} r={r} numerals="quarter" fold={1} hour={hour} minute={f < L4 ? undefined : minute}>
          <Arc cx={cx} cy={cy} r={r * 0.6} a0={0} a1={210} color={VIO} wedge op={wedge} />
          <Arc cx={cx} cy={cy} r={r * 0.96} a0={0} a1={180} color={GRN} wedge op={half} />
          {f >= L4 && (
            <>
              <Arc cx={cx} cy={cy} r={r * 0.34} a0={0} a1={minute} color={OK} w={22} op={arcs} />
              <Arc cx={cx} cy={cy} r={r * 0.34} a0={hour} a1={360} color={OK} w={22} op={arcs} />
            </>
          )}
        </ClockG>
      </Stage>
      <Cw end={L2} />
      <Label x={557} y={472} start={wf(scene, 0, 'two hundred ten')} end={L1} size={56} color={VIO} weight={900}>210°</Label>
      <EqSplit x={960} y={220} end={L1} color={VIO} parts={[[T`\text{at 7:00: }`, wf(scene, 0, 'at exactly seven')], [T`210^\circ`, wf(scene, 0, 'two hundred ten')]]} />
      <Chip x={960} y={370} start={wf(scene, 0, 'left')} end={L1} color={VIO} soft size={52}>hour hand on the left</Chip>
      <Chip x={960} y={260} start={wf(scene, 1, 'on the right')} end={L2} color={GRN} size={52}>minute hand on the right</Chip>
      <Chip x={960} y={400} start={wf(scene, 1, 'full turn')} end={L2} color={BLU} soft size={52}>they still add to a full turn</Chip>
      <EqSplit x={960} y={140} end={L5} parts={[[T`6t`, wf(scene, 2, 'six')], [T`{}+ 210`, wf(scene, 2, 'plus')], [T`{}+ \dfrac{t}{2}`, wf(scene, 2, 'plus', 0, 0, 1)], [T`{}= 360`, wf(scene, 2, 'equals')]]} />
      <EqSplit x={960} y={300} end={L5} parts={[[T`\dfrac{13t}{2}`, wf(scene, 3, 'thirteen')], [T`{}= 150`, wf(scene, 3, 'equals')]]} />
      <Chip x={1400} y={335} start={wf(scene, 3, 'multiply')} end={L5} color={GRN} soft size={52}>× 2</Chip>
      <Chip x={1610} y={335} start={wf(scene, 3, 'divide')} end={L5} color={VIO} soft size={52}>÷ 13</Chip>
      <EqSplit x={960} y={503} end={L4} parts={[[T`t ={}`, wf(scene, 3, 'and t')]]} />
      <Dash x={1085} y={486} w={200} h={125} start={wf(scene, 3, 'and t')} end={L4} />
      <EqSplit x={960} y={480} color={OK} parts={[[T`t ={}`, L4], [T`23\dfrac{1}{13}`, L4 + 2], [T`\text{minutes}`, wf(scene, 4, 'minutes')]]} />
      <Confetti x={1500} y={470} start={end4} seed={7} />
      <Chime start={end4} />
      <EqSplit x={960} y={135} size={56} end={L6} parts={[[T`t = \dfrac{300}{13}`, wf(scene, 5, 'three hundred')]]} />
      <EqSplit x={960} y={282} size={56} end={L6} parts={[[T`23 \times 13`, wf(scene, 5, 'twenty-three')], [T`{}= 299`, wf(scene, 5, 'two hundred ninety-nine')]]} />
      <EqSplit x={960} y={374} size={56} end={L6} parts={[[T`300 - 299`, wf(scene, 5, 'with one')], [T`{}= 1`, wf(scene, 5, 'one left')]]} />
      <Chip x={960} y={170} start={wf(scene, 6, 'thirty-five')} color={VIO} soft size={52}>hour hand starts at mark 35</Chip>
      <EqSplit x={960} y={290} parts={[[T`t`, wf(scene, 6, 't')], [T`{}+ 35`, wf(scene, 6, 'thirty-five')], [T`{}+ \dfrac{t}{12}`, wf(scene, 6, 'plus', 0, 0, 1)], [T`{}= 60`, wf(scene, 6, 'equals')]]} />
      <Chip x={960} y={650} start={wf(scene, 6, 'sixty') + 12} color={OK} size={52}>✓ same answer</Chip>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L1 = at(scene, 1);
  const cx = 440, cy = 480, r = 250;
  const arcs = ease(f, wf(scene, 0, 'across'), 20);
  return (
    <>
      <Stage>
        <ClockG cx={cx} cy={cy} r={r} numerals="quarter" fold={1} hour={HA} minute={MA}>
          <Arc cx={cx} cy={cy} r={r * 0.34} a0={0} a1={HA} color={OK} w={22} op={arcs} />
          <Arc cx={cx} cy={cy} r={r * 0.34} a0={MA} a1={360} color={OK} w={22} op={arcs} />
        </ClockG>
      </Stage>
      <Label x={900} y={250} center={false} start={wf(scene, 0, 'mirror')} end={L1} size={64} weight={900}>Mirror across the 12</Label>
      <Label x={900} y={360} center={false} start={wf(scene, 0, 'clockwise')} end={L1} size={56} weight={800} color={C.muted}>clockwise angles add up to</Label>
      <Label x={900} y={470} center={false} start={wf(scene, 0, 'full turn')} end={L1} size={72} weight={900} color={OK}>a full turn (360°)</Label>
      <EqSplit x={780} y={330} size={56} end={L2} parts={[[T`\text{angle} ={}`, wf(scene, 1, 'describe', 0, 8)], [T`\text{head start}`, wf(scene, 1, 'head start')], [T`{}+ \text{speed}`, wf(scene, 1, 'speed')], [T`{}\times \text{time}`, wf(scene, 1, 'times')]]} />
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
  'sol1-mirror': Mirror,
  sol2: Marks,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 1:00 clock with the fold line. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Perfect', <span key="u" style={{ color: RED }}>Match?</span>]}>
    <div style={{ position: 'relative', width: 620, height: 640 }}>
      <svg width={620} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
        <ClockG cx={310} cy={320} r={270} numerals="all" hour={30} minute={0} fold={1} glow={1} />
      </svg>
    </div>
  </ThumbFrame>
);
