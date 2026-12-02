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

export const SLUG = '2026-12-01-hands-race-to-twelve';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const MIN = '#0cc281'; // minute hand (green, batch rule)
const HRC = '#7b61ff'; // hour hand (violet, batch rule)
const SEC = '#f5a524'; // second hand
const RED = '#ef4343';
const OK = '#21c45d';
const MET = '#8d9ab3';
const MT = 720 / 13; // the meeting time (minutes after noon)

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth occurrence of a spoken word in line i (words.json), plus an offset. */
const wd = (s: Scene, i: number, word: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let n = 0;
  for (const [w, fr] of ws) {
    if (w === word && n++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
/** Piecewise value over frames (eased per segment); frames are forced to increase. */
const tt = (f: number, pts: [number, number][]) => {
  let last = -1e9;
  const fr = pts.map(([a]) => (last = Math.max(last + 1, a)));
  return interpolate(f, fr, pts.map((p) => p[1]), { ...clamp, easing: Easing.inOut(Easing.cubic) });
};

const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);
const timeText = (t: number) => (t >= 59.999 ? '1:00' : `12:${pad2(Math.floor(t + 0.0001))}`);

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A word label (Nunito) followed by maths on one row. */
const LEq: React.FC<{ x: number; y: number; start: number; end?: number; label: string; tex: string; color?: string; size?: number }> = ({ x, y, start, end = INF, label, tex, color = C.ink, size = 60 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 16, transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <span style={{ fontSize: size * 0.8, fontWeight: 800, color }}>{label}</span>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color }}>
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${Math.min(1.1, p)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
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

const Pill: React.FC<{ x: number; y: number; start?: number; end?: number; children: React.ReactNode; size?: number }> = ({ x, y, start = 0, end = INF, children, size = 56 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), background: '#fff', border: `4px solid ${C.line}`, borderRadius: 999, padding: '2px 30px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>{children}</div>
  );
};

// ---------- the clock ----------
const dg = (a: number) => (a * Math.PI) / 180;
const px = (L: number, a: number): [number, number] => [L * Math.sin(dg(a)), -L * Math.cos(dg(a))];

type Lab = { tex: string; color: string; at: number; end?: number; a?: number; r?: number; x?: number; y?: number; size?: number; plain?: boolean };
type Arrow = { from: number; to: number; R: number; color: string; at: number };
const hiHalf = (t: number) => ((t % 360) + 360) % 360;

const Wedge: React.FC<{ theta: number; R: number; color: string; op: number }> = ({ theta, R, color, op }) => {
  const th = hiHalf(theta);
  if (op <= 0.01 || th < 0.3 || th > 359.7) return null;
  const a0 = th <= 180 ? 0 : th;
  const a1 = th <= 180 ? th : 360;
  const [x0, y0] = px(R, a0);
  const [x1, y1] = px(R, a1);
  return <path d={`M0 0 L${x0} ${y0} A${R} ${R} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`} fill={color} fillOpacity={0.25 * op} stroke={color} strokeWidth={4} strokeOpacity={op} strokeLinejoin="round" />;
};

const ArrowArc: React.FC<{ a: Arrow }> = ({ a }) => {
  const f = useCurrentFrame();
  const o = ease(f, a.at, 10);
  if (o <= 0) return null;
  const sg = a.to > a.from ? 1 : -1;
  const [x0, y0] = px(a.R, a.from);
  const [x1, y1] = px(a.R, a.to);
  const dx = sg * Math.cos(dg(a.to));
  const dy = sg * Math.sin(dg(a.to));
  const tipx = x1 + dx * 22;
  const tipy = y1 + dy * 22;
  return (
    <g opacity={o} stroke={a.color} fill={a.color}>
      <path d={`M${x0} ${y0} A${a.R} ${a.R} 0 ${Math.abs(a.to - a.from) > 180 ? 1 : 0} ${sg > 0 ? 1 : 0} ${x1} ${y1}`} fill="none" strokeWidth={9} strokeLinecap="round" />
      <polygon points={`${tipx},${tipy} ${x1 - dy * 15},${y1 + dx * 15} ${x1 + dy * 15},${y1 - dx * 15}`} strokeWidth={2} />
    </g>
  );
};

const Clock: React.FC<{
  cx: number; cy: number; r: number; m?: number | null; h?: number | null; s?: number | null;
  arcM?: number; arcH?: number; arcS?: number; labs?: Lab[]; nums?: 'all' | 'top' | 'few'; numSize?: number;
  glow?: { m?: number; h?: number; s?: number }; arrows?: Arrow[]; sArcR?: number; marker30?: number; opacity?: number;
}> = ({ cx, cy, r, m = null, h = null, s = null, arcM = 0, arcH = 0, arcS = 0, labs = [], nums = 'all', numSize = 48, glow = {}, arrows = [], sArcR = 170, marker30 = 0, opacity = 1 }) => {
  const f = useCurrentFrame();
  const sc = r / 300;
  const B = r + 70;
  const hand = (a: number, L: number, w: number, color: string, g = 0) => {
    const [x, y] = px(L * sc, a);
    return (
      <g>
        {g > 0.02 && <line x1={0} y1={0} x2={x} y2={y} stroke={color} strokeOpacity={0.35 * g} strokeWidth={w * sc + 26 * g} strokeLinecap="round" />}
        <line x1={0} y1={0} x2={x} y2={y} stroke={color} strokeWidth={Math.max(3, w * sc)} strokeLinecap="round" />
      </g>
    );
  };
  const numK = nums === 'all' ? [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : nums === 'few' ? [12, 3, 6, 9] : [12];
  return (
    <div style={{ position: 'absolute', left: cx - B, top: cy - B, width: 2 * B, height: 2 * B, opacity }}>
      <svg width={2 * B} height={2 * B} viewBox={`${-B} ${-B} ${2 * B} ${2 * B}`} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <circle r={r} fill="#fff" stroke="#333" strokeWidth={Math.max(4, 6 * sc)} />
        {Array.from({ length: 60 }, (_, i) => {
          const big = i % 5 === 0;
          const [x0, y0] = px(r - 8 * sc, i * 6);
          const [x1, y1] = px(r - (big ? 30 : 17) * sc, i * 6);
          return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#333" strokeWidth={big ? Math.max(2.5, 5 * sc) : Math.max(1.5, 2 * sc)} />;
        })}
        {numK.map((k) => {
          const [x, y] = px((nums === 'top' ? 0.74 : 0.8) * r, (k % 12) * 30);
          return <text key={k} x={x} y={y} fontSize={numSize} fontWeight={800} fill="#333" textAnchor="middle" dominantBaseline="central">{k}</text>;
        })}
        <circle cx={0} cy={-r - 24 * sc} r={Math.max(6, 9 * sc)} fill="#333" />
        {marker30 > 0 && (
          <g opacity={marker30}>
            <line x1={0} y1={0} x2={px(r + 30, 30)[0]} y2={px(r + 30, 30)[1]} stroke="#333" strokeWidth={4} strokeDasharray="10 9" opacity={0.45} />
          </g>
        )}
        {s !== null && <Wedge theta={s} R={sArcR * sc} color={SEC} op={arcS} />}
        {m !== null && <Wedge theta={m} R={120 * sc} color={MIN} op={arcM} />}
        {h !== null && <Wedge theta={h} R={80 * sc} color={HRC} op={arcH} />}
        {h !== null && hand(h, 165, 16, HRC, glow.h ?? 0)}
        {m !== null && hand(m, 250, 10, MIN, glow.m ?? 0)}
        {s !== null && hand(s, 270, 5, SEC, glow.s ?? 0)}
        <circle r={Math.max(8, 14 * sc)} fill="#333" />
        {arrows.map((a, i) => <ArrowArc key={i} a={a} />)}
      </svg>
      {labs.map((l, i) => {
        if (f < l.at || f >= (l.end ?? INF)) return null;
        const [lx, ly] = l.x !== undefined && l.y !== undefined ? [l.x, l.y] : px(l.r ?? 0.5 * r, l.a ?? 0);
        const o = ease(f, l.at, 10) * (1 - ease(f, (l.end ?? INF) - 7, 7));
        return (
          <div key={i} style={{ position: 'absolute', left: B + lx, top: B + ly, transform: 'translate(-50%, -50%)', whiteSpace: 'nowrap', opacity: o, color: l.color, fontWeight: 900, textShadow: '0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff' }}>
            {l.plain ? <span style={{ fontSize: l.size ?? 52 }}>{l.tex}</span> : <Tex tex={l.tex} size={l.size ?? 52} color={l.color} />}
          </div>
        );
      })}
    </div>
  );
};

/** Pulse value (0..1..0) for a glow starting at frame s. */
const pulse = (f: number, s: number, len = 26) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / len)));

// ---------- geometry of the stage ----------
const LX = 470, LY = 455, LR = 280; // the clock on the left
const RX = 1040; // right panel x

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x = 900, y = 165, w, sz = 48, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Between {mk(m1, '12:00 noon and 1:00 p.m.')}, for {mk(m3, 'how many minutes')} is the minute hand of a clock {mk(m2, 'closer to the 12 than the hour hand is')}? {mk(m4, 'Measure closeness by the angle to the 12.')}
    </div>
  );
};
const CH: [number, number][] = [[30, 13], [60, 13], [60, 11], [72, 13], [120, 13]];
const ChoiceItem: React.FC<{ i: number; size?: number; green?: boolean; gp?: number; ring?: number; ringColor?: string; dim?: number; red?: boolean }> = ({ i, size = 52, green = false, gp = 1, ring = 0, ringColor = MIN, dim = 1, red = false }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : ring > 0.05 ? ringColor : 'transparent'}`, borderRadius: 18, padding: '4px 10px', fontWeight: 800, opacity: dim, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * ring) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
    <span style={{ fontSize: 48, color: green ? '#fff' : C.muted, fontWeight: 900 }}>{'ABCDE'[i]}</span>
    <Tex tex={T`\dfrac{${CH[i][0]}}{${CH[i][1]}}`} size={size} color={green ? '#fff' : C.ink} />
    {green && <span style={{ fontSize: 52 }}>✓</span>}
  </div>
);
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; gap?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0, gap = 10 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CH.map((_, i) => {
        const green = i === 1 && f >= greenAt;
        return <ChoiceItem key={i} i={i} size={size} green={green} gp={green ? pop(f, greenAt) : 1} ring={pulses[i] === undefined ? 0 : pulse(f, pulses[i])} />;
      })}
    </div>
  );
};

// ---------- the timeline strip (0 -> 60 min) ----------
const SX = (t: number) => 1000 + 14 * t;
type Rng = [number, number, number]; // from minute, to minute, start frame
const Strip: React.FC<{ y: number; start: number; grey?: Rng[]; purple?: Rng[]; ghost?: Rng[]; lab0?: number; lab30?: number; lab60?: number; mark?: [number, number] }> = ({
  y, start, grey = [], purple = [], ghost = [], lab0 = INF, lab30 = INF, lab60 = INF, mark,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 18);
  const rect = (r: Rng, color: string, op: number, k: number) => {
    const w = (SX(r[1]) - SX(r[0])) * ease(f, r[2], 24);
    return <rect key={k} x={SX(r[0])} y={y - 24} width={w} height={48} fill={color} fillOpacity={op} rx={6} />;
  };
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: p }} width={1920} height={1080}>
      {grey.map((r, k) => rect(r, MET, 0.4, k))}
      {purple.map((r, k) => rect(r, MIN, 0.55, 100 + k))}
      {ghost.map((r, k) => (
        <rect key={200 + k} x={SX(r[0])} y={y - 24} width={(SX(r[1]) - SX(r[0])) * ease(f, r[2], 18)} height={48} fill={RED} fillOpacity={0.25} stroke={RED} strokeWidth={3} strokeDasharray="8 6" rx={6} />
      ))}
      <line x1={SX(0)} y1={y} x2={SX(60)} y2={y} stroke="#555" strokeWidth={6} strokeLinecap="round" />
      {[0, 30, 60].map((t) => <line key={t} x1={SX(t)} y1={y - 24} x2={SX(t)} y2={y + 24} stroke="#555" strokeWidth={6} />)}
      {[[0, 'noon', lab0], [30, '30', lab30], [60, '1:00', lab60]].map(([t, s, at0]) => (
        <text key={String(t)} x={SX(t as number)} y={y + 78} fontSize={48} fontWeight={800} fill="#444" textAnchor="middle" opacity={ease(f, at0 as number, 8)}>{s}</text>
      ))}
      {mark && (
        <g transform={`translate(0, ${-120 * (1 - ease(f, mark[1], 14))})`} opacity={ease(f, mark[1], 6)}>
          <circle cx={SX(mark[0])} cy={y} r={17} fill={OK} />
        </g>
      )}
    </svg>
  );
};

// ---------- shared layouts ----------
const ClockLabel: React.FC<{ cx?: number; y?: number; start?: number; end?: number }> = ({ cx = LX, y = 752, start = 0, end = INF }) => (
  <Label x={cx} y={y} start={start} end={end} size={48} weight={800} color={C.muted}>12:00 noon → 1:00 p.m.</Label>
);
const Q_ANGLES = { m: 120, h: 10 }; // 12:20
const qLabs = (at0: number): Lab[] => [
  { tex: '?', color: MIN, at: at0, a: 70, r: 80, size: 60 },
  { tex: '?', color: HRC, at: at0, a: 26, r: 150, size: 60 },
];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const how = wd(scene, 0, 'how');
  return (
    <>
      <Clock cx={520} cy={455} r={290} m={Q_ANGLES.m} h={Q_ANGLES.h} arcM={1} arcH={1} labs={qLabs(0)} />
      <ClockLabel cx={520} y={765} start={0} />
      <Pill x={840} y={170}>12:20</Pill>
      <Chip x={1130} y={170} start={wd(scene, 0, 'guess')} color={MIN} size={56}>Guess first!</Chip>
      <div style={{ position: 'absolute', left: 940, top: 300, fontSize: 84, fontWeight: 900, lineHeight: 1.15, opacity: ease(f, how - 10, 12) }}>
        Minute hand nearer<br />the 12: <span style={{ color: MIN }}>how long?</span>
      </div>
      <Chip x={940} y={620} start={wd(scene, 0, 'noon')} color={C.ink} soft size={56}>noon</Chip>
      <Label x={1190} y={622} start={wd(scene, 0, 'one', 0, -6)} size={56} weight={900} color={C.muted}>→</Label>
      <Chip x={1280} y={620} start={wd(scene, 0, 'one')} color={C.ink} soft size={56}>1 p.m.</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 3, 'thirty'), wd(scene, 3, 'sixty'), wd(scene, 3, 'sixty', 1), wd(scene, 3, 'seventy-two'), wd(scene, 3, 'hundred')];
  return (
    <>
      <Clock cx={520 - 50 * k} cy={455} r={290 - 10 * k} m={Q_ANGLES.m} h={Q_ANGLES.h} arcM={1} arcH={1} labs={qLabs(0)} />
      <ClockLabel cx={520 - 50 * k} y={765} />
      <Pill x={780} y={170} end={0}>12:20</Pill>
      <QCard w={960} m1={wd(scene, 1, 'noon')} m3={wd(scene, 2, 'how')} m2={wd(scene, 2, 'closer')} />
      <ChoiceRow x={900} y={620} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const short = wd(scene, 0, 'short');
  const back = at(scene, 0, 1) - 10; // L1 over
  const t = tt(f, [[0, 20], [short - 28, 20], [short + 14, 40], [back, 40], [back + 28, 20]]);
  const l2 = at(scene, 1);
  const pm = pulse(f, wd(scene, 1, 'minute') - 6, 40);
  const ph = pulse(f, wd(scene, 1, 'hour') - 6, 40);
  return (
    <>
      <Clock cx={LX} cy={455} r={LR} m={6 * t} h={t / 2} arcM={1} arcH={1} glow={{ m: pm, h: ph }} labs={[
        { tex: 'short way', plain: true, color: MIN, at: short + 14, end: back, x: -330, y: -300, size: 52 },
        ...(f >= l2 ? qLabs(l2) : []),
      ]} />
      <ClockLabel end={wd(scene, 1, 'minute') - 4} />
      <Chip x={LX} y={750} center start={wd(scene, 1, 'minute') - 4} end={wd(scene, 1, 'hour') - 4} color={MIN} soft size={48}>minute hand's angle</Chip>
      <Chip x={LX} y={750} center start={wd(scene, 1, 'hour') - 4} color={HRC} soft size={48}>hour hand's angle</Chip>
      <QCard w={960} m4={wd(scene, 0, 'closeness')} />
      <ChoiceRow x={900} y={620} />
    </>
  );
};

// ---------- pause cards (small clock, question card, choices) ----------
const PauseQ: React.FC<{ scene: Scene; variant?: boolean }> = ({ scene, variant = false }) => (
  <>
    {variant ? (
      <>
        <div style={{ position: 'absolute', left: 60, top: 150, width: 1250, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
          For how many seconds is the <span style={{ color: SEC, fontWeight: 900 }}>second hand</span> closer to the 12 than the <span style={{ color: MIN, fontWeight: 900 }}>minute hand</span> is?
        </div>
        <Clock cx={230} cy={650} r={150} s={0} m={0} nums="top" />
        <Pill x={450} y={560}>12:00:00</Pill>
        <Label x={450} y={660} center={false} start={0} size={52} color={C.muted}>to 12:01:00</Label>
      </>
    ) : (
      <>
        <QCard x={60} y={150} w={1250} />
        <ChoiceRow x={60} y={490} />
        <Clock cx={1110} cy={700} r={125} m={120} h={10} arcM={1} arcH={1} nums="top" />
        <Pill x={60} y={660}>12:20</Pill>
        <Label x={60} y={760} center={false} start={0} size={48} color={C.muted}>12:00 noon → 1:00 p.m.</Label>
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <PauseQ scene={scene} />;
const Pause2: SceneComponent = ({ scene }) => <PauseQ scene={scene} variant />;

// ---------- solution 1: speeds ----------
const Speeds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 4), L4 = at(scene, 5);
  const sweep = wd(scene, 0, 'three');
  const hr = wd(scene, 2, 'thirty');
  // angles
  const m = tt(f, [[0, 0], [sweep, 0], [sweep + 40, 360], [L3, 360], [L3 + 40, 72], [L4, 72], [L4 + 14, 0], [L4 + 30, 0], [L4 + 160, 180]]);
  const h = tt(f, [[0, 0], [hr - 4, 0], [hr + 70, 30], [L3 + 10, 30], [L3 + 40, 6], [L4, 6], [L4 + 14, 0], [L4 + 30, 0], [L4 + 160, 15]]);
  const t4 = m / 6;
  const row = { size: 64 as number };
  return (
    <>
      <Clock cx={LX} cy={LY} r={LR} m={m} h={h} arcM={f >= L3 || f >= L4 ? 1 : 0} arcH={f >= hr - 4 ? 1 : 0} />
      <Pill x={LX + LR + 20} y={170} start={L4 + 30}>{timeText(t4)}</Pill>
      {/* L1-L2 */}
      <Eq x={RX} y={190} start={sweep} end={L3} tex={T`360^\circ \text{ in } 60 \text{ min}`} {...row} />
      <Eq x={RX} y={300} start={wd(scene, 1, 'six')} end={L3} tex={T`6^\circ/\text{min}`} color={MIN} {...row} />
      <Eq x={RX} y={430} start={hr} end={L3} tex={T`30^\circ \text{ in } 60 \text{ min}`} {...row} />
      <Eq x={RX} y={540} start={wd(scene, 3, 'over')} end={L3} tex={T`\dfrac{1}{2}\text{°}/\text{min}`} color={HRC} {...row} />
      {/* L3 */}
      <Chip x={RX} y={175} start={L3 + 2} end={L4} color={C.ink} soft size={52}><span style={{ fontStyle: 'italic' }}>t</span> min after noon</Chip>
      <LEq x={RX} y={300} start={wd(scene, 4, 'six')} end={L4} label="minute:" tex={T`6t^\circ`} color={MIN} size={64} />
      <LEq x={RX} y={430} start={wd(scene, 4, 't', 1)} end={L4} label="hour:" tex={T`\dfrac{t}{2}\text{°}`} color={HRC} size={64} />
      {/* L4 */}
      <EqSplit x={RX} y={190} parts={[[T`6t =`, wd(scene, 5, 'six')], [T`12 \times \dfrac{t}{2}`, wd(scene, 5, 'twelve')]]} size={64} />
      <Strip y={735} start={wd(scene, 5, 'half', 0, -10)} lab0={wd(scene, 5, 'half', 0, -10)} lab30={wd(scene, 5, 'half')} grey={[[0, 30, wd(scene, 5, 'half')]]} />
      <Chip x={SX(15)} y={610} center start={wd(scene, 5, 'farther')} color={MET} size={52}>minute hand farther</Chip>
    </>
  );
};

// ---------- solution 1: where the hands meet ----------
const Meet: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const t = tt(f, [[0, 30], [40, 30], [140, 45], [L4 + 34, 45], [L4 + 80, MT], [L5 + 6, MT], [L5 + 100, 60]]);
  const eqAt = wd(scene, 3, 'that\'s');
  const sevenAt = wd(scene, 3, 'seven');
  return (
    <>
      <Clock cx={LX} cy={LY} r={LR} m={6 * t} h={t / 2} arcM={1} arcH={1} />
      <Pill x={LX + LR + 20} y={170} end={L4 + 34}>{timeText(t)}</Pill>
      <Pill x={LX + LR + 20} y={170} start={L5 + 100}>1:00</Pill>
      <div style={{ position: 'absolute', left: LX - 36, top: LY - 196, width: 72, height: 72, borderRadius: 36, background: '#fff', border: `5px solid ${OK}`, color: OK, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, eqAt, 10) * (1 - ease(f, L5 + 2, 8)), lineHeight: 1 }}>=</div>
      <EqSplit x={RX} y={160} parts={[[T`360 - 6t`, wd(scene, 0, 'three', 0, 6)]]} color={MIN} size={60} />
      <EqSplit x={RX} y={260} parts={[[T`360 - 6t =`, wd(scene, 1, 'three')], [T`\dfrac{t}{2}`, wd(scene, 1, 't', 1)]]} size={60} />
      <EqSplit x={RX} y={410} parts={[[T`360 =`, wd(scene, 2, 'three')], [T`\dfrac{13t}{2}`, wd(scene, 2, 'thirteen')]]} size={60} />
      <EqSplit x={RX} y={560} parts={[[T`t =`, wd(scene, 3, 't')], [T`\dfrac{720}{13}`, sevenAt]]} size={60} lastColor={OK} />
      <Strip y={735} start={sevenAt - 6} lab0={sevenAt - 6} lab60={wd(scene, 4, 'one')} grey={[[0, MT, sevenAt]]} purple={[[MT, 60, wd(scene, 4, 'closer')]]} mark={[MT, sevenAt]} />
      <Label x={SX(MT) - 130} y={625} start={wd(scene, 3, 'fifty-five')} end={L5} size={52} weight={900} color={OK}>55 &lt; t &lt; 56</Label>
      <Chip x={1600} y={640} center start={wd(scene, 4, 'closer')} color={MIN} size={48}>minute hand closer</Chip>
    </>
  );
};

// ---------- solution 1: the total ----------
const Total: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 1);
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  return (
    <>
      <Clock cx={LX} cy={LY} r={LR} m={0} h={30} arcM={0} arcH={1} />
      <Pill x={LX + LR + 20} y={170}>1:00</Pill>
      <EqSplit x={RX} y={125} parts={[[T`60 =`, wd(scene, 0, 'sixty')], [T`\dfrac{780}{13}`, wd(scene, 0, 'seven')]]} size={60} />
      <EqSplit x={RX} y={305} lastColor={OK} parts={[[T`\dfrac{780}{13}`, wd(scene, 0, 'take')], [T`-\ \dfrac{720}{13}`, wd(scene, 0, 'seven', 1)], [T`=\ \dfrac{60}{13}\text{ min}`, wd(scene, 1, 'thirteen')]]} size={60} />
      {f >= end && (
        <div style={{ position: 'absolute', left: RX, top: 480, background: OK, color: '#fff', borderRadius: 28, padding: '14px 36px', transform: `scale(${Math.min(1.1, pop(f, end))})`, transformOrigin: '0 50%', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex={T`\dfrac{60}{13}`} size={60} color="#fff" />
          <span style={{ fontSize: 60, fontWeight: 900 }}>minutes</span>
        </div>
      )}
      <ChoiceRow x={RX - 50} y={685} start={L2} greenAt={end} />
      <Confetti x={1750} y={300} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: work backwards from one ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const XA = 8;
  const XB = 60 / 13;
  const xm = tt(f, [[0, 0], [L2 + 24, 0], [L2 + 100, XA], [L5 + 90, XA], [L5 + 140, XB]]);
  const xh = tt(f, [[0, 0], [L3 + 4, 0], [L3 + 60, XA], [L5 + 90, XA], [L5 + 140, XB]]);
  const m = 360 - 6 * xm;
  const h = 30 - xh / 2;
  const gl = pulse(f, wd(scene, 0, 'twelve') - 8, 40);
  return (
    <>
      <Clock cx={LX} cy={LY} r={LR} m={m} h={h} arcM={f >= L2 + 20 ? 1 : 0} arcH={f >= L3 ? 1 : 0} glow={{ m: gl }} marker30={f >= L3 ? 1 : 0}
        labs={[
          { tex: T`6x^\circ`, color: MIN, at: wd(scene, 1, 'six'), x: -130, y: -30, size: 60 },
          { tex: T`30^\circ`, color: C.muted, at: wd(scene, 2, 'thirty'), x: 205, y: -262, size: 52 },
        ]}
        arrows={[
          { from: 318, to: 346, R: 0.9 * LR, color: MIN, at: wd(scene, 3, 'close') },
          { from: 24, to: 12, R: 0.66 * LR, color: HRC, at: wd(scene, 3, 'close') },
        ]} />
      <Pill x={LX + LR + 20} y={170} start={wd(scene, 0, 'one')} end={L2}>1:00</Pill>
      <Label x={LX} y={752} start={L2} size={48} color={C.muted} weight={800}>x minutes before 1:00</Label>
      <LEq x={RX} y={170} start={wd(scene, 2, 'thirty')} end={L6} label="hour:" tex={T`30 - \dfrac{x}{2}\text{°}`} color={HRC} size={60} />
      <EqSplit x={RX} y={330} parts={[[T`6x + \dfrac{x}{2} =`, wd(scene, 3, 'six')], [T`30`, wd(scene, 3, 'thirty')]]} size={60} end={L5} />
      <Eq x={RX} y={330} start={wd(scene, 4, 'thirteen')} end={L6} tex={T`\dfrac{13x}{2} = 30`} size={60} />
      <Eq x={RX} y={490} start={wd(scene, 4, 'sixty')} end={L6} tex={T`x = \dfrac{60}{13}`} size={60} color={OK} />
      <Chip x={RX} y={650} start={wd(scene, 4, 'same')} end={L6} color={OK} size={52}>same answer</Chip>
      <Box x={RX - 40} y={250} w={860} h={270} start={L6} color={MIN} />
      <Label x={RX} y={280} center={false} w={780} start={L6 + 8} size={60} weight={900}>Pick it when the action is just before a hand reaches the 12</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const BY = 325;
  const slots = [
    { i: 2, x: 100, s: wd(scene, 0, 'sixty'), cur: [0, L(4)] },
    { i: 0, x: 340, s: wd(scene, 4, 'thirty'), cur: [L(4), L(6)] },
    { i: 4, x: 580, s: wd(scene, 6, 'hundred'), cur: [L(6), L(8)] },
    { i: 3, x: 840, s: wd(scene, 8, 'seventy-two'), cur: [L(8), INF] },
  ];
  const seq = (a: number, b: number) => f >= a && f < b;
  const dStrike = wd(scene, 10, 'farther');
  const oppo = wd(scene, 3, 'opposite');
  const showMin = f >= wd(scene, 7, 'minute');
  return (
    <>
      {slots.map((s) => {
        if (f < s.s - 6) return null;
        const cur = seq(s.cur[0], s.cur[1]);
        return (
          <div key={s.i} style={{ position: 'absolute', left: s.x, top: 150, opacity: ease(f, s.s - 6, 8) * (cur ? 1 : 0.35) }}>
            <ChoiceItem i={s.i} size={52} red />
            {s.i === 3 && f >= dStrike && <div style={{ position: 'absolute', left: -6, top: 70, width: 220 * ease(f, dStrike, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-14deg)', transformOrigin: '0 50%' }} />}
          </div>
        );
      })}
      <Box x={60} y={300} w={1800} h={540} start={0} />

      {/* C: 60/11 */}
      <Eq x={110} y={BY + 10} start={wd(scene, 0, 'eleven')} end={L(1)} tex={T`\dfrac{60}{11}`} size={110} color={RED} />
      <Label x={560} y={BY + 60} center={false} start={wd(scene, 0, 'big')} end={L(1)} size={64} weight={900} color={RED}>the big trap</Label>
      <EqSplit x={110} y={BY} end={L(2)} parts={[[T`6 - \dfrac{1}{2} =`, wd(scene, 1, 'speed')], [T`\dfrac{11}{2}`, wd(scene, 1, 'eleven')]]} size={60} />
      <Label x={110} y={BY + 150} center={false} size={48} color={C.muted} start={wd(scene, 1, 'difference')} end={L(2)}>the speed difference</Label>
      <EqSplit x={110} y={BY + 215} end={L(2)} color={RED} parts={[[T`30 \div`, wd(scene, 1, 'thirty')], [T`\dfrac{11}{2}`, wd(scene, 1, 'eleven')], [T`= \dfrac{60}{11}`, wd(scene, 1, 'two')]]} size={60} />
      {/* L3: chase vs ours */}
      <Win from={L(2)} to={L(4)}>
        <Clock cx={520} cy={510} r={135} m={110} h={40} arcM={0} arcH={0} nums="top"
          arrows={[{ from: 118, to: 150, R: 0.92 * 135, color: MIN, at: wd(scene, 2, 'chase') }, { from: 48, to: 76, R: 0.62 * 135, color: HRC, at: wd(scene, 2, 'chase') }]} />
        <Label x={520} y={670} start={wd(scene, 2, 'difference')} size={56} weight={900} color={MIN}>chase: subtract</Label>
        <Clock cx={1300} cy={510} r={135} m={320} h={40} arcM={f >= oppo ? 1 : 0} arcH={f >= oppo ? 1 : 0} nums="top"
          arrows={[{ from: 324, to: 350, R: 0.92 * 135, color: MIN, at: oppo }, { from: 34, to: 14, R: 0.62 * 135, color: HRC, at: oppo }]} />
        <Label x={1300} y={670} start={wd(scene, 3, 'add')} size={56} weight={900} color={OK}>ours: add</Label>
      </Win>

      {/* A: 30/13 */}
      <EqSplit x={110} y={BY} end={L(5)} parts={[[T`\dfrac{30}{13}`, wd(scene, 4, 'over')], [T`=\ \dfrac{1}{2} \times \dfrac{60}{13}`, wd(scene, 4, 'half')]]} size={60} />
      <Eq x={110} y={BY} start={L(5)} end={L(6)} tex={T`\dfrac{13x}{2} = 30`} size={60} />
      <Chip x={110} y={BY + 165} start={wd(scene, 5, 'doubled')} end={L(6)} color={RED} soft size={52}>× 2 on the left only</Chip>
      <EqSplit x={110} y={BY + 265} end={L(6) + 50} color={RED} parts={[[T`13x = 30`, wd(scene, 5, 'equals')], [T`\to\ x = \dfrac{30}{13}`, wd(scene, 5, 'thirty', 0, 8)]]} size={60} />
      <Strike x={100} y={BY + 305} w={260} start={wd(scene, 5, 'thirty', 0, 8)} end={L(6) + 50} />

      {/* E: 120/13 */}
      <Eq x={110} y={BY} start={wd(scene, 6, 'double')} end={L(7)} tex={T`\dfrac{120}{13} = 2 \times \dfrac{60}{13}`} size={60} />
      <Win from={L(7)} to={L(8)}>
        <Strip y={650} start={L(7) + 4} lab0={wd(scene, 7, 'noon')} ghost={[[0, 60 / 13, wd(scene, 7, 'after')]]} />
        <Label x={SX(2.3)} y={520} start={wd(scene, 7, 'after')} size={52} weight={900} color={RED}>after noon?</Label>
        <Strike x={SX(2.3) - 130} y={555} w={270} start={wd(scene, 7, 'runs')} />
        <Clock cx={440} cy={575} r={140} m={30} h={2.5} arcM={showMin ? 1 : 0} arcH={showMin ? 1 : 0} nums="top" />
        <Pill x={620} y={400} start={wd(scene, 7, 'minute')}>12:05</Pill>
      </Win>

      {/* D: 72/13 */}
      <EqSplit x={110} y={BY} end={L(9)} parts={[[T`\dfrac{72}{13} >`, wd(scene, 8, 'seventy-two', 0, 10)], [T`5`, wd(scene, 8, 'five')]]} size={60} />
      <Win from={L(8)} to={L(9)}>
        <Chip x={110} y={BY + 170} start={wd(scene, 8, 'before')} color={RED} soft size={52}>starts more than 5 min before 1:00</Chip>
      </Win>
      <Win from={L(9)} to={INF}>
        <Clock cx={500} cy={580} r={180} m={330} h={27.5} arcM={1} arcH={f >= wd(scene, 10, 'twenty-seven') ? 1 : 0} nums="all" numSize={48}
          labs={[
            { tex: T`30^\circ`, color: MIN, at: wd(scene, 9, 'thirty'), x: -135, y: -215, size: 56 },
            { tex: T`27\dfrac{1}{2}\text{°}`, color: HRC, at: wd(scene, 10, 'twenty-seven'), x: 225, y: -150, size: 56 },
          ]} />
        <Pill x={770} y={640} start={wd(scene, 9, 'one')}>12:55</Pill>
        <EqSplit x={1040} y={440} parts={[[T`30^\circ >`, wd(scene, 10, 'so')], [T`27\dfrac{1}{2}\text{°}`, wd(scene, 10, 'so')]]} size={60} color={RED} />
        <Chip x={1040} y={640} start={wd(scene, 10, 'still')} color={RED} soft size={52}>minute hand still farther</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ = 'For how many seconds is the second hand closer to the 12 than the minute hand is?';
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g1 = pulse(f, wd(scene, 0, 'second'), 34);
  const g2 = pulse(f, wd(scene, 0, 'minute'), 34);
  return (
    <>
      <Clock cx={LX} cy={LY} r={LR} s={0} m={0} glow={{ s: g1, m: g2 }} />
      <Pill x={LX - 300} y={750} start={wd(scene, 0, 'noon')} size={52}>12:00:00 → 12:01:00</Pill>
      <div style={{ position: 'absolute', left: 900, top: 165, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, at(scene, 1), 8) }}>
        {VQ.split('second hand').length > 1 ? (
          <>For how many seconds is the <span style={{ color: SEC, fontWeight: 900 }}>second hand</span> closer to the 12 than the <span style={{ color: MIN, fontWeight: 900 }}>minute hand</span> is?</>
        ) : VQ}
      </div>
      <LEq x={900} y={470} start={wd(scene, 2, 'six')} label="second hand:" tex={T`6^\circ/\text{s}`} color={SEC} size={64} />
      <LEq x={900} y={600} start={wd(scene, 2, 'one')} label="minute hand:" tex={T`\dfrac{1}{10}\text{°}/\text{s}`} color={MIN} size={64} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const XA = 6;
  const XB = 60 / 61;
  const sec = tt(f, [[0, 0], [wd(scene, 0, 'races'), 0], [wd(scene, 0, 'near'), 60], [L2 + 4, 60], [L2 + 50, 360], [L3 + 10, 360], [L3 + 70, 360 - 6 * XA], [L6 + 40, 360 - 6 * XA], [L6 + 90, 360 - 6 * XB]]);
  const mn = tt(f, [[0, 0], [wd(scene, 0, 'races'), 0], [wd(scene, 0, 'near'), 1], [L2 + 4, 1], [L2 + 50, 6], [L3 + 10, 6], [L3 + 70, 6 - XA / 10], [L6 + 40, 6 - XA / 10], [L6 + 90, 6 - XB / 10]]);
  return (
    <>
      <Clock cx={LX} cy={LY} r={LR} s={sec} m={mn} arcS={1} arcM={1} sArcR={150}
        labs={[
          { tex: T`6^\circ`, color: MIN, at: wd(scene, 1, 'six'), x: 60, y: -110, size: 56 },
          { tex: T`6x^\circ`, color: SEC, at: wd(scene, 2, 'six'), x: -130, y: -30, size: 56 },
        ]} />
      <Chip x={RX} y={200} start={wd(scene, 0, 'races')} end={L2} color={SEC} size={56}>races away</Chip>
      <LEq x={RX} y={170} start={wd(scene, 3, 'six')} label="minute:" tex={T`6 - \dfrac{x}{10}\text{°}`} color={MIN} size={60} />
      <Eq x={RX} y={320} start={wd(scene, 3, 'six', 1)} tex={T`6x + \dfrac{x}{10} = 6`} size={60} />
      <Chip x={RX} y={475} start={wd(scene, 4, 'ten')} color={C.ink} soft size={52}>× 10</Chip>
      <Eq x={RX} y={560} start={wd(scene, 4, 'sixty-one')} end={wd(scene, 5, 'sixty')} tex={T`61x = 60`} size={60} />
      <Eq x={RX} y={560} start={wd(scene, 5, 'sixty')} tex={T`x = \dfrac{60}{61}\text{ s}`} size={60} color={OK} />
      {f >= end && (
        <div style={{ position: 'absolute', left: RX, top: 680, background: OK, color: '#fff', borderRadius: 28, padding: '14px 36px', transform: `scale(${Math.min(1.1, pop(f, end))})`, transformOrigin: '0 50%', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
          <Tex tex={T`\dfrac{60}{61}`} size={60} color="#fff" />
          <span style={{ fontSize: 56, fontWeight: 900 }}>of a second</span>
        </div>
      )}
      <Confetti x={1750} y={250} start={end} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={250} center size={110} parts={[[<span key="a">Angle =</span>, wd(scene, 0, 'angle')], [<span key="b">speed</span>, wd(scene, 0, 'speed')], [<span key="c">× time</span>, wd(scene, 0, 'times')]]} />
        <Label x={960} y={420} start={wd(scene, 0, 'then')} size={64} weight={900} color={C.ink}>find when the <span style={{ color: OK }}>two</span> angles are equal</Label>
      </Win>
      <Win from={L2} to={L3 + 400}>
        <Clock cx={520} cy={400} r={150} m={320} h={40} arcM={1} arcH={1} nums="top"
          arrows={[{ from: 324, to: 350, R: 0.92 * 150, color: MIN, at: wd(scene, 1, 'closing') }, { from: 34, to: 14, R: 0.62 * 150, color: HRC, at: wd(scene, 1, 'closing') }]} />
        <Label x={520} y={600} start={wd(scene, 1, 'closing')} w={820} size={52} weight={800} color={C.ink}>closing in from opposite sides</Label>
        <Label x={520} y={730} start={wd(scene, 1, 'add')} size={64} weight={900} color={OK}>→ ADD speeds</Label>
        <Clock cx={1400} cy={400} r={150} m={110} h={40} arcM={0} arcH={0} nums="top"
          arrows={[{ from: 118, to: 150, R: 0.92 * 150, color: MIN, at: wd(scene, 1, 'one') }, { from: 48, to: 76, R: 0.62 * 150, color: HRC, at: wd(scene, 1, 'one') }]} />
        <Label x={1400} y={600} start={wd(scene, 1, 'one')} w={820} size={52} weight={800} color={C.ink}>one chases the other</Label>
        <Label x={1400} y={730} start={wd(scene, 1, 'subtract')} size={64} weight={900} color={MIN}>→ SUBTRACT</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy timekeeping!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-speeds': Speeds,
  'sol1-meet': Meet,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the clock at 12:40 with "?" wedges. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Race to', <span key="u" style={{ color: RED }}>the Top?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640 }}>
      <Clock cx={320} cy={330} r={255} m={240} h={20} arcM={1} arcH={1} numSize={46}
        labs={[
          { tex: '?', color: MIN, at: -100, a: 292, r: 105, size: 96 },
          { tex: '?', color: HRC, at: -100, a: 48, r: 135, size: 96 },
        ]} />
    </div>
  </ThumbFrame>
);

export type { Scene };
