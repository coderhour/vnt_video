import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-cable-cars-pass';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // car 1
const VIO = C.violet; // car 2
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of `word` in line i (words.json is lower case, hyphens kept). */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === word && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (repeats allowed); `after` = a word to start behind. */
const seq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const k = ws.findIndex(([t]) => t === after);
    if (k < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
    cur = k + 1;
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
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

const PassBadge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${pop(f, start)})`, background: OK, color: '#fff', borderRadius: 999, padding: '10px 64px', fontSize: 120, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};

// ---------- the cable figure ----------
const cX = (p: number) => 260 + 1400 * p;
const cY = (p: number) => 700 - 440 * p;
const CAR1 = GRN;
const CAR2 = VIO;
const Car: React.FC<{ p: number; up: boolean; color: string }> = ({ p, up, color }) => {
  const x = cX(p), y = cY(p);
  const top = up ? y - 110 : y + 30;
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={up ? y - 30 : y + 30} stroke="#5b6478" strokeWidth={10} />
      <rect x={x - 55} y={top} width={110} height={80} rx={18} fill={color} />
      <rect x={x - 40} y={top + 16} width={32} height={30} rx={6} fill="#fff" opacity={0.9} />
      <rect x={x + 8} y={top + 16} width={32} height={30} rx={6} fill="#fff" opacity={0.9} />
    </g>
  );
};
const Spark: React.FC<{ x: number; y: number; r: number; o: number }> = ({ x, y, r, o }) => (
  <polygon opacity={o} fill="#ffc83d" stroke="#f59f0a" strokeWidth={4}
    points={`${x},${y - r} ${x + r * 0.28},${y - r * 0.28} ${x + r},${y} ${x + r * 0.28},${y + r * 0.28} ${x},${y + r} ${x - r * 0.28},${y + r * 0.28} ${x - r},${y} ${x - r * 0.28},${y - r * 0.28}`} />
);
/** Cable, two stations and two cars. (x, y, s) place the 1520x720 viewBox on the frame; p = position along the cable (0 = bottom). */
const CableFig: React.FC<{ x: number; y: number; s: number; p1: number; p2: number; tint?: boolean; labels?: boolean; opacity?: number; children?: React.ReactNode }> = ({
  x, y, s, p1, p2, tint = false, labels = false, opacity = 1, children,
}) => (
  <svg style={{ position: 'absolute', left: x, top: y, opacity, overflow: 'visible' }} width={1520 * s} height={720 * s} viewBox="200 120 1520 720">
    <line x1={cX(0)} y1={cY(0)} x2={cX(1)} y2={cY(1)} stroke="#5b6478" strokeWidth={12} strokeLinecap="round" />
    <rect x={cX(0) - 80} y={cY(0) - 18} width={160} height={36} rx={14} fill="#c3c9d8" />
    <rect x={cX(1) - 80} y={cY(1) - 18} width={160} height={36} rx={14} fill="#c3c9d8" />
    {labels && <text x={cX(0)} y={cY(0) - 40} fontSize={52} fontWeight={800} fill={C.muted} textAnchor="middle">bottom</text>}
    {labels && <text x={cX(1) - 150} y={cY(1) - 30} fontSize={52} fontWeight={800} fill={C.muted} textAnchor="middle">top</text>}
    <Car p={p1} up={false} color={tint ? '#7fe3bd' : CAR1} />
    <Car p={p2} up color={tint ? '#b9acff' : CAR2} />
    {children}
  </svg>
);
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color: string; o?: number }> = ({ x1, y1, x2, y2, color, o = 1 }) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (d: number, w: number) => `${x2 - Math.cos(a) * d - Math.sin(a) * w},${y2 - Math.sin(a) * d + Math.cos(a) * w}`;
  return (
    <g opacity={o}>
      <line x1={x1} y1={y1} x2={x2 - Math.cos(a) * 20} y2={y2 - Math.sin(a) * 20} stroke={color} strokeWidth={16} strokeLinecap="round" />
      <polygon fill={color} points={`${x2},${y2} ${hx(46, 28)} ${hx(46, -28)}`} />
    </g>
  );
};

// ---------- the timeline ----------
const X0 = 140;
type Rev = [number, number][]; // keyframes [frame, minute]: the minute the bars are drawn up to
type Mk = { m: number; at: number; ghost?: boolean; label?: boolean; pulse?: number[] };
type Band = { a: number; b: number; at: number; color: string };
const revAt = (f: number, r: Rev) => {
  const fr: number[] = [];
  r.forEach(([a], i) => fr.push(i && a <= fr[i - 1] ? fr[i - 1] + 1 : a));
  return interpolate(f, fr, r.map(([, m]) => m), clamp);
};
const upArrow = (cx: number, cy: number, up: boolean, col: string) => {
  const d = up ? -1 : 1;
  return <polygon fill={col} points={`${cx},${cy + d * 22} ${cx + 17},${cy - d * 2} ${cx + 7},${cy - d * 2} ${cx + 7},${cy - d * 22} ${cx - 7},${cy - d * 22} ${cx - 7},${cy - d * 2} ${cx - 17},${cy - d * 2}`} />;
};
const TL: React.FC<{
  start?: number; M?: number; ppm?: number; ride?: number; wait?: number; axisY?: number; r1: Rev; r2: Rev; marks?: Mk[]; ticks?: [number, number][];
  flash?: number[]; hops?: [number, number, number][]; hopTxt?: string; bands?: Band[]; hi?: [number, number, number]; flagLabel?: string; end?: number;
}> = ({ start = 0, M = 60, ppm = 25, ride = 6, wait = 2, axisY = 640, r1, r2, marks = [], ticks = [], flash = [], hops = [], hopTxt = '+8', bands = [], hi, flagLabel = '60', end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const X = (m: number) => X0 + m * ppm;
  const ys = [axisY - 170, axisY - 90];
  const cyc = ride + wait;
  const rev = [revAt(f, r1), revAt(f, r2)];
  const flashK = Math.max(0, ...flash.map((s) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 36)))));
  const grow = ease(f, start, 22);
  const bars: React.ReactNode[] = [];
  for (let row = 0; row < 2; row++) {
    for (let k = 0; k * cyc < M; k++) {
      const a = k * cyc, b = Math.min(a + ride, M);
      const w = (Math.min(b, rev[row]) - a) * ppm;
      const trip = row === 0 ? k % 2 === 0 : k % 2 === 1; // car 1 goes up on even trips, car 2 the other way
      if (w > 0) {
        bars.push(<rect key={`r${row}-${k}`} x={X(a)} y={ys[row] - 32} width={w} height={64} rx={12} fill={row === 0 ? CAR1 : CAR2} />);
        if (w >= (b - a) * ppm - 1 && (b - a) * ppm > 100) bars.push(<g key={`a${row}-${k}`}>{upArrow(X(a) + ((b - a) * ppm) / 2, ys[row], trip, '#fff')}</g>);
      }
      const wa = a + ride, wb = Math.min(a + cyc, M);
      const ww = (Math.min(wb, rev[row]) - wa) * ppm;
      if (wa < M && ww > 0) {
        bars.push(<rect key={`w${row}-${k}`} x={X(wa)} y={ys[row] - 32} width={ww} height={64} rx={8} fill="url(#tlh)" stroke={flashK > 0.05 ? AMB : '#b8bfd0'} strokeWidth={flashK > 0.05 ? 3 + 7 * flashK : 3} />);
      }
    }
  }
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <defs>
        <pattern id="tlh" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width={14} height={14} fill="#e9ebf2" />
          <line x1={0} y1={0} x2={0} y2={14} stroke="#b8bfd0" strokeWidth={5} />
        </pattern>
      </defs>
      {bands.map((b, i) => (
        <rect key={i} x={X(b.a)} y={axisY - 215} width={(b.b - b.a) * ppm} height={215} fill={b.color} opacity={ease(f, b.at, 10)} />
      ))}
      <circle cx={70} cy={ys[0]} r={26} fill={CAR1} />
      <circle cx={70} cy={ys[1]} r={26} fill={CAR2} />
      <line x1={X0} y1={axisY} x2={X0 + (M * ppm) * grow} y2={axisY} stroke={MET} strokeWidth={8} strokeLinecap="round" />
      {/* the stop flag */}
      <g opacity={ease(f, start + 14, 10)}>
        <line x1={X(M)} y1={axisY - 215} x2={X(M)} y2={axisY + 80} stroke={RED} strokeWidth={8} />
        <polygon points={`${X(M)},${axisY - 215} ${X(M) - 46},${axisY - 192} ${X(M)},${axisY - 169}`} fill={RED} />
        <text x={X(M) - 56} y={axisY - 214} fontSize={48} fontWeight={900} fill={RED} textAnchor="end">stop</text>
        <text x={X(M)} y={axisY + 120} fontSize={50} fontWeight={900} fill={RED} textAnchor="middle" opacity={ease(f, start + 14, 8)}>{flagLabel}</text>
      </g>
      {bars}
      {hi && (
        <rect x={X(hi[0]) - 6} y={axisY - 215} width={(hi[1] - hi[0]) * ppm + 12} height={215} rx={14} fill="none" stroke={AMB} strokeWidth={8} opacity={ease(f, hi[2], 8)} />
      )}
      {ticks.map(([m, s]) => (
        <g key={m} opacity={ease(f, s, 8)}>
          <line x1={X(m)} y1={axisY - 10} x2={X(m)} y2={axisY + 10} stroke={MET} strokeWidth={6} />
          <text x={X(m)} y={axisY + 62} fontSize={50} fontWeight={800} fill={C.muted} textAnchor="middle">{m}</text>
        </g>
      ))}
      {hops.map(([a, b, s], i) => {
        const xa = X(a), xb = X(b), yy = axisY - 232;
        const o = ease(f, s, 10);
        return (
          <g key={i} opacity={o}>
            <path d={`M ${xa} ${yy} Q ${(xa + xb) / 2} ${yy - 70} ${xb - 8} ${yy - 6}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
            <polygon fill={C.ink} points={`${xb},${yy} ${xb - 26},${yy - 24} ${xb - 8},${yy + 8}`} />
            <text x={(xa + xb) / 2} y={yy - 80} fontSize={48} fontWeight={900} fill={C.ink} textAnchor="middle">{hopTxt}</text>
          </g>
        );
      })}
      {marks.map((mk) => {
        const x = X(mk.m);
        const col = mk.ghost ? RED : '#e8a600';
        const pls = Math.max(0, ...(mk.pulse ?? []).map((q) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - q) / 24)))));
        const p = Math.min(1, pop(f, mk.at));
        if (f < mk.at) return null;
        return (
          <g key={mk.m} opacity={Math.min(1, ease(f, mk.at, 6))}>
            <line x1={x} y1={axisY - 215} x2={x} y2={axisY} stroke={col} strokeWidth={5} strokeDasharray="12 10" />
            {mk.ghost ? (
              <g transform={`translate(${x} ${axisY - 130}) scale(${p})`}>
                <circle r={22} fill="#fff" stroke={RED} strokeWidth={6} />
                <line x1={-12} y1={-12} x2={12} y2={12} stroke={RED} strokeWidth={6} strokeLinecap="round" />
                <line x1={12} y1={-12} x2={-12} y2={12} stroke={RED} strokeWidth={6} strokeLinecap="round" />
              </g>
            ) : (
              <circle cx={x} cy={axisY - 130} r={(21 + 9 * pls) * p} fill="#ffc83d" stroke={col} strokeWidth={6} />
            )}
            {mk.label !== false && <text x={mk.ghost ? x + 4 : M - mk.m <= 2 ? x + 6 : x} y={axisY + 62} fontSize={50} fontWeight={900} fill={mk.ghost ? RED : C.ink} textAnchor={mk.ghost ? 'start' : M - mk.m <= 2 ? 'end' : 'middle'}>{mk.m}</text>}
          </g>
        );
      })}
    </svg>
  );
};

// ---------- question card and choices ----------
const CHOICES = ['7', '8', '9', '10', '15'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[]; dim?: number; end?: number }> = ({ x = 60, y = 150, w, sz, m = [], dim = 1, end = INF }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8), opacity: ease(f, 0, 8) * dim * (1 - ease(f, end - 7, 7)) }}>
      Two cable cars hang on one cable, so {mk(g(0), 'one goes up while the other goes down')}. A trip from one end to the other takes {mk(g(1), '6 minutes')}, and each car
      waits {mk(g(2), '2 minutes at each end')} before its next trip. Both cars start their first trips {mk(g(3), 'at the same moment from opposite ends')}.
      During {mk(g(4), 'the first 60 minutes')}, {mk(g(5), 'how many times do the cars pass each other?')}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; redAt?: [number, number, number][]; start?: number; dim?: number }> = ({
  x, y, size = 48, pulses = [], greenAt = INF, redAt = [], start = 0, dim = 1,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8), opacity: ease(f, start, 8) * dim }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const red = redAt.some(([k, a, b]) => k === i && f >= a && f < b);
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : red ? '#fde3e3' : C.card, color: green ? '#fff' : red ? RED : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : red ? RED : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const meet = wd(scene, 0, 'spot', 0, -8);
  const p = Math.min(1, Math.max(0, (f / meet) * 0.5));
  const sp = Math.max(0, Math.min(1, (f - meet) / 20));
  return (
    <CableFig x={276} y={150} s={0.9} p1={p} p2={1 - p} labels>
      <Spark x={cX(0.5)} y={cY(0.5)} r={70 * Math.sin(Math.PI * sp) + 22 * (f > meet + 20 ? 1 : 0)} o={f >= meet ? (f > meet + 20 ? 0.45 : 1) : 0} />
    </CableFig>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = [wd(scene, 1, 'one', 1), wd(scene, 2, 'six'), wd(scene, 2, 'two'), wd(scene, 3, 'same'), wd(scene, 4, 'first'), wd(scene, 4, 'how')];
  const pulses = seq(scene, 5, 'seven eight nine ten fifteen');
  const k = ease(f, 0, 26);
  const a = ease(f, wd(scene, 1, 'goes'), 10) * (1 - ease(f, at(scene, 2), 8));
  return (
    <>
      <QCard y={150} w={1800} sz={48} m={m} />
      <ChoiceRow x={60} y={590} size={52} pulses={pulses} start={20} />
      <CableFig x={940 + 10 * k} y={585} s={0.36} p1={0} p2={1}>
        <Arrow x1={330} y1={800} x2={520} y2={742} color={GRN} o={a} />
        <Arrow x1={1590} y1={186} x2={1400} y2={244} color={VIO} o={a} />
      </CableFig>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const r1 = seq(scene, 0, 'six rests two again');
  const r2 = seq(scene, 1, 'count zero sixty');
  return (
    <>
      <QCard y={150} w={1800} sz={48} dim={0.5} />
      <ChoiceRow x={60} y={525} size={48} dim={0.5} />
      <Chip x={60} y={640} start={wd(scene, 0, 'rides')} color={GRN} size={50}>ride 6 min</Chip>
      <Label x={400} y={640} center={false} start={wd(scene, 0, 'rests')} size={56} weight={900}>→</Label>
      <Chip x={470} y={640} start={wd(scene, 0, 'rests')} color={AMB} soft size={50}>wait 2 min</Chip>
      <Label x={820} y={640} center={false} start={r1[3]} size={56} weight={900}>→</Label>
      <Chip x={890} y={640} start={r1[3]} color={GRN} size={50}>ride 6 min</Chip>
      <Label x={1240} y={640} center={false} start={r1[3] + 12} size={56} weight={900}>→ …</Label>
      <Chip x={60} y={745} start={r2[0]} color={VIO} soft size={50}>count passes out on the cable</Chip>
      <Chip x={900} y={745} start={r2[1]} color={C.ink} soft size={50}>minute 0</Chip>
      <Label x={1190} y={745} center={false} start={r2[1] + 8} size={56} weight={900}>to</Label>
      <Chip x={1270} y={745} start={r2[2]} color={RED} soft size={50}>minute 60</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={150} w={1260} sz={48} />
    <ChoiceRow x={60} y={690} size={48} />
    <CableFig x={940} y={655} s={0.26} p1={0} p2={1} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the timeline ----------
const CornerFig: React.FC<{ s?: number; x?: number; y?: number; p1?: number; p2?: number }> = ({ s = 0.4, x = 20, y = 105, p1 = 0, p2 = 1 }) => (
  <CableFig x={x} y={y} s={s} p1={p1} p2={p2} />
);

const AY = 660; // timeline axis in the solution scenes
const FULL: Rev = [[-100, 62], [-99, 62]];
const Cycle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const ride = seq(scene, 0, 'ride six minutes wait two');
  const l2 = seq(scene, 1, 'six plus two is eight');
  const tk = seq(scene, 1, 'zero eight sixteen', 'new');
  const andSo = wd(scene, 1, 'so', 1);
  const grow = ease(f, L4, 18) * (1 - ease(f, scene.frames - 30, 22));
  const meetP = Math.min(0.5, Math.max(0, ((f - L4) / (wd(scene, 3, 'meet') - L4)) * 0.5));
  const pp = f >= L4 ? meetP : 0;
  return (
    <>
      <TL start={wd(scene, 0, 'draw')} axisY={AY}
        r1={[[ride[0], 0], [ride[0] + 30, 6], [ride[3], 6], [ride[3] + 16, 8], [andSo, 8], [andSo + 40, 62]]}
        r2={[[L3 + 8, 0], [L3 + 70, 62]]}
        ticks={[[0, tk[0]], [8, tk[1]], [16, tk[2]]]} />
      <Label x={215} y={392} start={ride[0] + 10} end={L3} color={GRN}>ride 6</Label>
      <Label x={315} y={392} center={false} start={ride[3]} end={L3} color={C.muted}>wait 2</Label>
      <EqSplit x={720} y={215} parts={[[T`6 + 2 =`, l2[0]], [T`8`, l2[3]]]} lastColor={OK} />
      <div style={{ position: 'absolute', left: 0, top: 100, width: 1920, height: 760, background: C.bg, opacity: 0.95 * grow, pointerEvents: 'none' }} />
      <CableFig x={20 + 256 * grow} y={105 + 45 * grow} s={0.4 + 0.5 * grow} p1={pp} p2={1 - pp} labels={grow > 0.5} />
      <Label x={960} y={118} start={wd(scene, 3, 'halfway')} end={scene.frames - 24} size={60} color={OK} weight={900}>halfway</Label>
    </>
  );
};

const Meet: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3), L6 = at(scene, 5), L7 = at(scene, 6);
  const m3 = wd(scene, 0, 'three', 1, -10);
  const m11 = wd(scene, 2, 'eleven', 0, -8);
  const [m19, m27] = seq(scene, 3, 'nineteen twenty-seven').map((v) => v - 8);
  const [m35, m43, m51, m59] = seq(scene, 4, 'thirty-five forty-three fifty-one fifty-nine').map((v) => v - 8);
  const late = wd(scene, 4, 'sixty-seven', 0, -4);
  const p4 = [wd(scene, 3, 'three'), wd(scene, 3, 'eleven')];
  const p6 = (k: number) => L6 + 30 + k * 9;
  const marks: Mk[] = [
    { m: 3, at: m3, pulse: [p4[0], p6(0)] }, { m: 11, at: m11, pulse: [p4[1], p6(1)] }, { m: 19, at: m19, pulse: [p6(2)] }, { m: 27, at: m27, pulse: [p6(3)] },
    { m: 35, at: m35, pulse: [p6(4)] }, { m: 43, at: m43, pulse: [p6(5)] }, { m: 51, at: m51, pulse: [p6(6)] }, { m: 59, at: m59, pulse: [p6(7)] },
    { m: 67, at: late, ghost: true },
  ];
  const end = lineEnd(scene, 6);
  return (
    <>
      <TL start={-100} axisY={AY} r1={FULL} r2={FULL} ticks={[[0, -100], [8, -100], [16, -100]]} marks={marks}
        flash={[wd(scene, 1, 'waits'), wd(scene, 1, 'sit')]}
        hops={[[3, 11, wd(scene, 3, 'eight')], [11, 19, m19 - 4], [19, 27, m27 - 4]]} />
      <CableFig x={20} y={105} s={0.4} p1={0} p2={1} />
      <EqSplit x={720} y={215} end={L3} parts={[[T`6 \div 2 =`, wd(scene, 0, 'half')], [T`3`, wd(scene, 0, 'three')]]} lastColor={OK} />
      <Chip x={700} y={745} start={wd(scene, 1, 'no')} end={L3} color={RED} soft size={52}>no pass</Chip>
      <Label x={340} y={755} center={false} start={wd(scene, 2, 'three', 0, 4)} end={L4} size={50} color="#b36b00">3 min into trip 2</Label>
      <Label x={1620} y={800} center={false} start={wd(scene, 4, 'too')} end={L6} size={50} color={RED}>too late</Label>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, opacity: ease(useCurrentFrame(), L7 - 6, 8) }}>
        <ChoiceRow x={60} y={765} size={48} greenAt={wd(scene, 6, 'eight')} />
      </div>
      <PassBadge x={1250} y={160} value="8 passes" start={wd(scene, 6, 'eight')} />
      <Confetti x={1250} y={250} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const bs = (k: number) => wd(scene, 0, 'count') + k * 6;
  const tintA = 'rgba(123,97,255,0.18)', tintB = 'rgba(12,194,129,0.22)';
  const bands: Band[] = [0, 1, 2, 3, 4, 5, 6].map((k) => ({ a: 8 * k, b: 8 * k + 8, at: bs(k), color: k % 2 ? tintB : tintA }));
  bands.push({ a: 56, b: 60, at: wd(scene, 1, 'four'), color: 'rgba(245,159,10,0.30)' });
  const l2 = seq(scene, 1, 'sixty eight seven four');
  const dots = [0, 1, 2, 3, 4, 5, 6].map((k) => wd(scene, 2, 'full', 0, 4) + k * 10);
  const marks: Mk[] = [0, 1, 2, 3, 4, 5, 6].map((k) => ({ m: 3 + 8 * k, at: dots[k], label: false }));
  marks.push({ m: 59, at: wd(scene, 3, 'three'), label: false });
  const l5 = seq(scene, 4, 'four seven eight');
  void f;
  return (
    <>
      <TL start={-100} axisY={AY} r1={FULL} r2={FULL} bands={bands} marks={marks} hi={[56, 60, wd(scene, 3, 'start')]} />
      <EqSplit x={140} y={125} parts={[[T`60 \div 8 =`, l2[0]], [T`7`, l2[2]], [T`\text{ r } 4`, l2[3]]]} />
      <Chip x={1000} y={125} start={wd(scene, 0, 'eight-minute')} end={L4} color={VIO} soft size={52}>one cycle = 8 min</Chip>
      {[0, 1, 2, 3, 4, 5, 6].map((k) => (
        <Label key={k} x={240 + 200 * k} y={372} start={l2[2] + 4 * k} size={48} color={C.muted}>{k + 1}</Label>
      ))}
      <Chip x={1380} y={745} start={wd(scene, 1, 'four', 0, 6)} end={L6} color={AMB} soft size={50}>4 min left</Chip>
      <Chip x={140} y={745} start={wd(scene, 2, 'one')} end={L6} color={GRN} soft size={50}>1 pass each</Chip>
      <Chip x={500} y={745} start={wd(scene, 2, 'seven')} end={L6} color={OK} size={50}>→ 7 passes</Chip>
      <Chip x={1000} y={125} start={wd(scene, 3, 'minute')} end={L5} color={AMB} soft size={52}>minute 3 of the trip</Chip>
      <EqSplit x={140} y={205} parts={[[T`4 \ge 3`, l5[0]], [T`\Rightarrow\ +1`, wd(scene, 4, 'add')]]} />
      <EqSplit x={140} y={285} parts={[[T`7 + 1 =`, l5[1]], [T`8`, l5[2]]]} lastColor={OK} />
      <Chip x={800} y={745} center start={wd(scene, 5, 'time')} color={VIO} size={54}>long time limit → count cycles</Chip>
    </>
  );
};

// ---------- traps ----------
const TX = (m: number) => X0 + m * 25;
const TAY = 740;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, word: string, nth = 0, off = 0) => wd(scene, i, word, nth, off);
  const redAt: [number, number, number][] = [[0, 0, L(1)], [2, L(1), L(3)], [3, L(3), L(6)], [4, L(6), INF]];
  const axisOn = w(0, 'misses', 0, -6);
  const axisEnd = L(6);
  const nw = [w(4, 'three'), w(4, 'nine'), w(4, 'fifteen')];
  const rest = [21, 27, 33, 39, 45, 51].map((_, k) => w(4, 'fifteen', 0, 10 + k * 9));
  const sweep = w(4, 'no', 0, 6);
  const barRev = interpolate(f, [sweep, sweep + 50], [0, 60], clamp);
  const AB = TAY - 60; // the ride row sits just above the axis
  const sparkMarks: [number, number, boolean][] = [[3, nw[0], true], [9, nw[1], true], [15, nw[2], true], ...[21, 27, 33, 39, 45, 51].map((m, k): [number, number, boolean] => [m, rest[k], false]), [57, w(4, 'fifty-seven', 0, -6), true]];
  const axisVis = f >= axisOn && f < axisEnd;
  return (
    <>
      <ChoiceRow x={60} y={150} size={52} redAt={redAt} />
      <Card x={60} y={245} w={1800} h={595} start={0} />
      {/* A */}
      <EqSplit x={140} y={275} end={L(1)} parts={[[T`60 \div 8 =`, w(0, 'sixty')], [T`7`, w(0, 'rounded')], [T`\text{ r } 4`, w(0, 'four')]]} />
      <Chip x={140} y={385} start={w(0, 'down')} end={L(1)} color={RED} soft size={52}>round down → 7</Chip>
      {/* the axis */}
      {axisVis && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, axisOn, 10) * (1 - ease(f, axisEnd - 7, 7)) }} width={1920} height={1080}>
          <line x1={X0} y1={TAY} x2={TX(60)} y2={TAY} stroke={MET} strokeWidth={8} strokeLinecap="round" />
          <line x1={TX(60)} y1={TAY - 70} x2={TX(60)} y2={TAY + 14} stroke={RED} strokeWidth={8} />
          <text x={TX(60) + 14} y={TAY + 64} fontSize={50} fontWeight={900} fill={RED} textAnchor="start">60</text>
          {f >= w(0, 'last') && f < L(1) && <rect x={TX(56)} y={TAY - 44} width={TX(60) - TX(56)} height={44} fill="rgba(245,159,10,0.40)" stroke={AMB} strokeWidth={4} />}
          {f >= w(0, 'pass') && f < L(1) && <circle cx={TX(59)} cy={TAY - 22} r={20 * Math.min(1, pop(f, w(0, 'pass')))} fill="none" stroke={RED} strokeWidth={7} />}
          {f >= w(1, 'zero') && f < L(3) && <circle cx={TX(0)} cy={TAY} r={22} fill="#fff" stroke={RED} strokeWidth={7} strokeDasharray="8 6" />}
          {f >= w(2, 'passed') && f < L(3) && (
            <g stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={ease(f, w(2, 'passed'), 6)}>
              <line x1={TX(0) - 20} y1={TAY - 20} x2={TX(0) + 20} y2={TAY + 20} />
              <line x1={TX(0) + 20} y1={TAY - 20} x2={TX(0) - 20} y2={TAY + 20} />
            </g>
          )}
          {/* D: back-to-back rides, no waits */}
          {f >= sweep && [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => {
            const ww = Math.max(0, Math.min(6, barRev - 6 * k)) * 25;
            return ww > 0 ? <rect key={k} x={TX(6 * k)} y={AB - 28} width={ww} height={56} rx={10} fill={k % 2 ? VIO : GRN} stroke="#fff" strokeWidth={3} /> : null;
          })}
          {sparkMarks.map(([m, s, lab]) => f >= s && (
            <g key={m}>
              <circle cx={TX(m)} cy={AB} r={18 * Math.min(1, pop(f, s))} fill="#ffc83d" stroke="#e8a600" strokeWidth={5} />
              {lab && <text x={TX(m)} y={TAY + 64} fontSize={50} fontWeight={900} fill={C.ink} textAnchor="middle" opacity={ease(f, s, 8)}>{m}</text>}
            </g>
          ))}
        </svg>
      )}
      <Label x={140} y={TAY - 100} center={false} start={w(1, 'zero', 0, 10)} end={L(2)} size={50} color={RED}>start?</Label>
      <Label x={TX(59) - 40} y={TAY - 120} start={w(0, 'misses')} end={L(1)} size={50} color={RED}>missed</Label>
      <Label x={TX(3)} y={AB - 98} start={w(4, 'six')} end={L(5)} size={50} color={C.muted}>6 min</Label>
      {/* C */}
      <EqSplit x={140} y={275} end={L(3)} parts={[[T`1 + 8 =`, w(1, 'counted')], [T`9`, w(1, 'zero', 0, 10)]]} />
      <Chip x={140} y={385} start={w(1, 'also')} end={L(3)} color={RED} soft size={52}>What if you count minute 0?</Chip>
      <Win from={w(2, 'at')} to={L(3)}>
        <CableFig x={1240} y={285} s={0.34} p1={0} p2={1} />
      </Win>
      {/* D */}
      <Chip x={140} y={275} start={w(3, 'forgetting')} end={L(6)} color={RED} soft size={52}>forgot the waits</Chip>
      <Chip x={700} y={275} start={w(3, 'two-minute')} end={L(6)} color={AMB} soft size={52}>wait 2 min</Chip>
      <Chip x={140} y={410} start={w(5, 'ten')} end={L(6)} color={RED} size={64}>10 passes</Chip>
      <Chip x={620} y={410} start={w(5, 'waits')} end={L(6)} color={OK} size={64}>waits matter</Chip>
      {/* E */}
      <Chip x={140} y={275} start={w(6, 'counted')} color={RED} soft size={52}>count each car's trips</Chip>
      <EqSplit x={140} y={368} parts={[[T`60 \div 8 =`, w(7, 'sixty')], [T`7\dfrac{1}{2}`, w(7, 'seven')], [T`\text{ trips per car}`, w(7, 'trips')]]} />
      <EqSplit x={140} y={512} parts={[[T`7\dfrac{1}{2} \times 2 =`, w(7, 'two')], [T`15`, w(7, 'fifteen')]]} lastColor={RED} />
      <Win from={w(8, 'every')}>
        <CableFig x={930} y={430} s={0.6} p1={0.5} p2={0.5}>
          {f >= w(8, 'counts') && <line x1={920} y1={270} x2={920} y2={320} stroke={RED} strokeWidth={12} strokeLinecap="round" />}
          {f >= w(8, 'twice') && <line x1={990} y1={270} x2={990} y2={320} stroke={RED} strokeWidth={12} strokeLinecap="round" />}
        </CableFig>
      </Win>
      <Chip x={140} y={690} start={w(8, 'twice')} color={RED} size={60}>counted twice</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <CableFig x={500} y={120} s={0.6} p1={0} p2={1} tint />
    <Chip x={60} y={610} start={wd(scene, 0, 'ten')} color={GRN} soft size={54}>Trip: 10 min</Chip>
    <Chip x={440} y={610} start={wd(scene, 0, 'four')} color={VIO} soft size={54}>Wait: 4 min at each end</Chip>
    <Chip x={1170} y={610} start={wd(scene, 1, 'hundred', 0, -10)} color={C.ink} soft size={54}>First 100 minutes</Chip>
    <Chip x={960} y={715} center start={wd(scene, 1, 'how')} color={AMB} size={58}>How many passes?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <CableFig x={60} y={150} s={0.5} p1={0} p2={1} tint />
    <Chip x={60} y={540} start={0} color={GRN} soft size={52}>Trip: 10 min</Chip>
    <Chip x={460} y={540} start={0} color={VIO} soft size={52}>Wait: 4 min at each end</Chip>
    <Chip x={60} y={640} start={0} color={C.ink} soft size={52}>First 100 minutes</Chip>
    <Chip x={640} y={640} start={0} color={AMB} size={52}>How many passes?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L6 = at(scene, 5);
  const t = wd(scene, 0, 'ten'), fo = wd(scene, 0, 'fourteen');
  const rev: Rev = [[t, 0], [t + 20, 10], [fo, 10], [fo + 14, 14], [wd(scene, 0, 'halfway'), 14], [at(scene, 1) + 30, 104]];
  const l2 = seq(scene, 1, 'five nineteen thirty-three forty-seven').map((v) => v - 8);
  const l3 = seq(scene, 2, 'sixty-one seventy-five eighty-nine').map((v) => v - 8);
  const ms = [5, 19, 33, 47, 61, 75, 89];
  const at7 = [...l2, ...l3];
  const pl = (k: number) => L4 + 8 + k * 7;
  const marks: Mk[] = ms.map((m, k) => ({ m, at: at7[k], pulse: [pl(k)] }));
  marks.push({ m: 103, at: wd(scene, 2, 'three', 0, -6), ghost: true });
  const end = lineEnd(scene, 4);
  return (
    <>
      <TL start={0} M={100} ppm={16} ride={10} wait={4} axisY={AY} flagLabel="100" r1={rev} r2={rev} marks={marks}
        hopTxt="+14" hops={[[5, 19, l2[1] - 4], [19, 33, l2[2] - 4], [33, 47, l2[3] - 4]]} />
      <EqSplit x={140} y={125} end={L6} parts={[[T`10 + 4 =`, wd(scene, 0, 'ten')], [T`14`, wd(scene, 0, 'fourteen')]]} lastColor={OK} />
      <EqSplit x={140} y={205} end={L6} parts={[[T`10 \div 2 =`, wd(scene, 0, 'halfway')], [T`5`, wd(scene, 0, 'five')]]} lastColor={OK} />
      <Label x={1380} y={780} center={false} start={wd(scene, 2, 'too')} end={L4} size={50} color={RED}>too late</Label>
      <PassBadge x={1250} y={170} value="7 passes" start={wd(scene, 4, 'seven')} />
      <Confetti x={1250} y={260} start={end} seed={7} />
      <Chime start={end} />
      <EqSplit x={140} y={125} parts={[[T`100 \div 14 =`, wd(scene, 5, 'hundred')], [T`7`, wd(scene, 5, 'seven')], [T`\text{ r } 2`, wd(scene, 5, 'two')]]} end={INF} />
      <EqSplit x={140} y={205} parts={[[T`2 < 5`, wd(scene, 5, 'two')], [T`\Rightarrow\ \text{no extra pass}`, wd(scene, 5, "can't")]]} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Card x={160} y={190} w={1600} h={230} start={wd(scene, 0, 'find')} color={GRN} />
      <Label x={210} y={222} center={false} w={1500} size={62} weight={900} start={wd(scene, 0, 'find', 0, 6)}>1. Find one cycle and the moment the event happens in it</Label>
      <Card x={160} y={470} w={1600} h={230} start={L2} color={VIO} />
      <Label x={210} y={502} center={false} w={1500} size={62} weight={900} start={L2 + 6}>2. List the moments, or count whole cycles + check the leftover</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the view!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cycle': Cycle,
  'sol1-meet': Meet,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the cable and two cars about to pass. No answer, no timeline, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Ride 6,', <span key="u" style={{ color: RED }}>Rest 2</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30 }}>
      <svg width={650} height={300} viewBox="190 120 1580 730">
        <line x1={cX(0)} y1={cY(0)} x2={cX(1)} y2={cY(1)} stroke="#5b6478" strokeWidth={16} strokeLinecap="round" />
        <rect x={cX(0) - 80} y={cY(0) - 18} width={160} height={36} rx={14} fill="#c3c9d8" />
        <rect x={cX(1) - 80} y={cY(1) - 18} width={160} height={36} rx={14} fill="#c3c9d8" />
        <Car p={0.36} up={false} color={CAR1} />
        <Car p={0.64} up color={CAR2} />
        <text x={960} y={400} fontSize={260} fontWeight={900} fill={RED} textAnchor="middle">?</text>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
