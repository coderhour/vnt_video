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

export const SLUG = '2026-12-24-late-start-second-pass';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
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
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 18, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, w, children,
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
/** Little pennant flag (a pass). */
const Flag: React.FC<{ x: number; y: number; color: string; h?: number; ghost?: boolean; o?: number }> = ({ x, y, color, h = 64, ghost = false, o = 1 }) => (
  <div style={{ position: 'absolute', left: x - 3, top: y - h, width: 6, height: h, background: ghost ? 'transparent' : color, borderLeft: ghost ? `4px dashed ${RED}` : 'none', opacity: o }}>
    <div style={{ position: 'absolute', left: ghost ? 0 : 6, top: 0, width: 0, height: 0, borderTop: '19px solid transparent', borderBottom: '19px solid transparent', borderLeft: `34px solid ${ghost ? RED : color}`, opacity: ghost ? 0.6 : 1 }} />
  </div>
);

// ---------- the gap bar ----------
type Tick = { m: number; at: number; label?: string; mark?: 'ok' | 'no' | 'flag'; okAt?: number };
type Fill = { from: number; to: number; at: number; dur: number };
const GapBar: React.FC<{ x0: number; x1: number; y: number; max: number; start: number; end?: number; fill?: Fill[]; ticks: Tick[]; color: string; fillText?: { at: number; text: string } }> = ({
  x0, x1, y, max, start, end = INF, fill = [], ticks, color,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (m: number) => x0 + (m / max) * (x1 - x0);
  let v = 0;
  for (const s of fill) if (f >= s.at) v = s.from + (s.to - s.from) * ease(f, s.at, s.dur);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: x0, top: y - 13, width: x1 - x0, height: 26, borderRadius: 13, background: '#e3e6ee' }} />
      <div style={{ position: 'absolute', left: x0, top: y - 13, width: Math.max(0, px(v) - x0), height: 26, borderRadius: 13, background: color }} />
      {ticks.map((t, i) => {
        const o = ease(f, t.at, 8);
        const done = t.mark === 'flag' && t.okAt !== undefined && f >= t.okAt;
        return (
          <div key={i} style={{ opacity: o }}>
            <div style={{ position: 'absolute', left: px(t.m) - 3, top: y - 30, width: 6, height: 60, borderRadius: 3, background: t.mark === 'no' ? C.muted : C.ink }} />
            <div style={{ position: 'absolute', left: px(t.m) - 100, top: y + 34, width: 200, textAlign: 'center', fontSize: 48, fontWeight: 900, color: t.mark === 'no' ? C.muted : C.ink, whiteSpace: 'nowrap' }}>{t.label ?? t.m}</div>
            {t.mark === 'flag' && !done && <Flag x={px(t.m)} y={y - 34} color={color} o={ease(f, t.at, 8)} />}
            {(t.mark === 'ok' || done) && <div style={{ position: 'absolute', left: px(t.m) - 40, top: y - 112, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900, color: OK, transform: `scale(${pop(f, done ? (t.okAt as number) : t.at)})` }}>✓</div>}
            {t.mark === 'no' && <div style={{ position: 'absolute', left: px(t.m) - 40, top: y - 112, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900, color: RED, transform: `scale(${pop(f, t.at)})` }}>✗</div>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- colours: Pia violet, Quin green ----------
const PIA = '#7b61ff';
const QUIN = '#0cc281';
const ARC = '#f5a524';
const ARCT = '#b86f00';
const frac = (x: number) => ((x % 1) + 1) % 1;
const dotTxt = (c: string) => <span style={{ width: 30, height: 30, borderRadius: '50%', background: c, display: 'inline-block', flex: 'none' }} />;

// ---------- the track: start line at the bottom, runners go counterclockwise ----------
type Dot = { lap: number; col: string; name?: string; dim?: number };
type Arc = { a: number; b: number };
const TrackG: React.FC<{ cx: number; cy: number; R: number; dots: Dot[]; ringW?: number; start?: boolean; startLabel?: boolean; arc?: Arc | null; arcLabel?: string; names?: boolean }> = ({
  cx, cy, R, dots, ringW = 44, start = true, startLabel = true, arc = null, arcLabel, names = true,
}) => {
  const P = (lap: number, r: number): [number, number] => {
    const th = -Math.PI / 2 + 2 * Math.PI * lap;
    return [cx + r * Math.cos(th), cy - r * Math.sin(th)];
  };
  const dr = ringW * 0.34;
  const lane = ringW * 0.17;
  const chev = [0.125, 0.375, 0.625, 0.875].map((l) => {
    const th = -Math.PI / 2 + 2 * Math.PI * l;
    const [x, y] = P(l, R);
    const tx = -Math.sin(th), ty = -Math.cos(th);
    const k = ringW * 0.22;
    return `${x + tx * k},${y + ty * k} ${x - tx * k - ty * k * 0.9},${y - ty * k + tx * k * 0.9} ${x - tx * k + ty * k * 0.9},${y - ty * k - tx * k * 0.9}`;
  });
  let arcPts = '';
  let arcMid: [number, number] | null = null;
  if (arc && arc.b - arc.a > 0.004) {
    const n = 64;
    arcPts = Array.from({ length: n + 1 }, (_, i) => P(arc.a + ((arc.b - arc.a) * i) / n, R).join(',')).join(' ');
    arcMid = P((arc.a + arc.b) / 2, R + ringW / 2 + 46);
  }
  return (
    <g>
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#e6e8ec" strokeWidth={ringW} />
      <circle cx={cx} cy={cy} r={R} fill="none" stroke="#fff" strokeWidth={3} strokeDasharray="14 12" />
      {chev.map((p, i) => <polygon key={i} points={p} fill="#b4bccd" />)}
      {arcPts && <polyline points={arcPts} fill="none" stroke={ARC} strokeWidth={ringW * 0.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />}
      {start && <line x1={cx} y1={cy + R - ringW / 2 - 8} x2={cx} y2={cy + R + ringW / 2 + 8} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />}
      {start && startLabel && R >= 150 && <text x={cx + 60} y={cy + R + ringW / 2 + 40} fontSize={48} fontWeight={800} textAnchor="start" fill={C.ink}>start</text>}
      {dots.map((d, i) => {
        const [x, y] = P(frac(d.lap), R + (i === 0 ? lane : -lane));
        const [lx, ly] = P(frac(d.lap), i === 0 ? R + ringW / 2 + 50 : R - ringW / 2 - 64);
        return (
          <g key={i} opacity={d.dim ?? 1}>
            <circle cx={x} cy={y} r={dr} fill={d.col} stroke="#fff" strokeWidth={4} />
            {names && d.name && R >= 150 && <text x={lx} y={ly + 16} fontSize={48} fontWeight={900} textAnchor="middle" fill={d.col}>{d.name}</text>}
          </g>
        );
      })}
      {arcMid && arcLabel && <text x={arcMid[0]} y={arcMid[1] + 16} fontSize={48} fontWeight={900} textAnchor="middle" fill={ARCT}>{arcLabel}</text>}
    </g>
  );
};
const TrackSvg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">{children}</svg>
);
/** The two runners T seconds after Quin starts (T < 0: Pia runs alone). Pia = dot 0 (outer lane, name outside), Quin = dot 1 (inner). */
const pq = (T: number): Dot[] => [
  { lap: (T + 10) / 60, col: PIA, name: 'Pia' },
  { lap: Math.max(0, T) / 40, col: QUIN, name: 'Quin' },
];
const arcAt = (T: number): Arc | null => {
  const a = Math.max(0, T) / 40, b = (T + 10) / 60;
  return b - a > 0.004 ? { a, b } : null;
};
/** Before the pause the figure is off-scale: Pia's lead is drawn as a quarter lap (it is really one sixth). */
const OFF = 0.25;
const off = (name1 = 'Pia', name2 = 'Quin', c1 = PIA, c2 = QUIN): Dot[] => [
  { lap: OFF, col: c1, name: name1 },
  { lap: 0, col: c2, name: name2 },
];

/** Stopwatch icon + reading. */
const Stopwatch: React.FC<{ x: number; y: number; start: number; end?: number; text: string; size?: number }> = ({ x, y, start, end = INF, text, size = 72 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <svg width={96} height={104} viewBox="0 0 96 104">
        <rect x={36} y={2} width={24} height={14} rx={4} fill={GRN} />
        <circle cx={48} cy={58} r={40} fill="#fff" stroke={GRN} strokeWidth={8} />
        <line x1={48} y1={58} x2={48} y2={32} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
        <line x1={48} y1={58} x2={66} y2={68} stroke={GRN} strokeWidth={7} strokeLinecap="round" />
      </svg>
      <span style={{ fontSize: size, fontWeight: 900, color: C.ink }}>{text}</span>
    </div>
  );
};

// ---------- question card (the bank's text) and the five choice chips ----------
const CHOICES = ['20', '120', '140', '150', '240'];
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[] }> = ({ x = 60, y = 110, w, sz, m = [] }) => {
  const f = useCurrentFrame();
  const k = (i: number, children: React.ReactNode) => ((m[i] ?? INF) >= INF ? <span>{children}</span> : <Mark on={m[i]}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      Pia and Quin run {k(0, 'in the same direction')} around a circular track. {k(1, 'Pia takes 60 seconds per lap and Quin takes 40 seconds per lap.')} Pia starts at the start line. Quin starts at the same line {k(2, '10 seconds later')}. How many seconds after Quin starts does he pass Pia {k(3, 'for the second time')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number }> = ({ x, y, size, pulses = [], greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 30px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
/** A runner chip: coloured dot + text. */
const Who: React.FC<{ x: number; y: number; start: number; col: string; children: React.ReactNode; end?: number }> = ({ x, y, start, col, children, end }) => (
  <Chip x={x} y={y} start={start} end={end} color={col} soft size={48}>{dotTxt(col)}{children}</Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <TrackSvg><TrackG cx={540} cy={450} R={230} dots={off()} ringW={48} /></TrackSvg>
    <Label x={540} y={768} start={8} size={48} color={C.muted}>Pia's lead: not to scale</Label>
    <Label x={1010} y={290} start={wf(scene, 0, 'head start')} size={104} weight={900} center={false} w={800}>A head start!</Label>
    <Label x={1010} y={560} start={wf(scene, 0, 'second time')} size={72} color={GRN} weight={900} center={false} w={800}>Quin passes her twice?</Label>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const m = [wf(scene, 1, 'same way'), wf(scene, 2, 'sixty'), wf(scene, 3, 'ten seconds'), wf(scene, 4, 'second time')];
  const ch = sq(scene, 5, 'twenty one hundred twenty one hundred forty one hundred fifty two hundred forty');
  const pulses = [ch[0], ch[1], ch[4], ch[7], ch[10]];
  return (
    <>
      <QCard w={1800} sz={48} y={124} m={m} />
      <ChoiceRow x={60} y={430} size={54} pulses={pulses} />
      <TrackSvg><TrackG cx={190} cy={690} R={100} dots={off()} ringW={26} names={false} /></TrackSvg>
      <Who x={400} y={542} start={wf(scene, 2, 'sixty')} col={PIA}>Pia: 60 s per lap</Who>
      <Who x={400} y={640} start={wf(scene, 2, 'forty')} col={QUIN}>Quin: 40 s per lap</Who>
      <Chip x={400} y={738} start={wf(scene, 3, 'ten seconds')} color={GRN} size={48}>Quin: +10 s later</Chip>
      <Label x={1000} y={600} start={0} size={48} color={C.muted} center={false}>(Pia's lead is not to scale)</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pLap = OFF * ease(f, 0, 50);
  return (
    <>
      <QCard w={1800} sz={48} y={124} />
      <ChoiceRow x={60} y={430} size={54} />
      <TrackSvg><TrackG cx={190} cy={690} R={100} dots={[{ lap: pLap, col: PIA, name: 'Pia' }, { lap: 0, col: QUIN, name: 'Quin' }]} ringW={26} names={false} /></TrackSvg>
      <Stopwatch x={400} y={560} start={wf(scene, 0, 'starts')} text="starts with Quin" size={56} />
      <Chip x={400} y={690} start={wf(scene, 0, 'second pass')} color={QUIN} size={52}>stops at his 2nd pass</Chip>
      <Label x={1000} y={600} start={0} size={48} color={C.muted} center={false}>(Pia's lead is not to scale)</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={124} />
    <ChoiceRow x={60} y={556} size={54} />
    <TrackSvg><TrackG cx={150} cy={756} R={68} dots={off()} ringW={22} names={false} /></TrackSvg>
    <Label x={300} y={725} start={0} size={48} color={C.muted} center={false}>(Pia's lead is not to scale)</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const TCX = 480, TCY = 440, TR = 190;
const RX = 1000;
const Center: React.FC<{ label: string; start?: number; end?: number }> = ({ label, start = 0, end }) => <Label x={TCX} y={TCY - 90} start={start} end={end} size={48} weight={800}>{label}</Label>;

const Sol1Speeds: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lg = wf(scene, 2, 'longer track'), L3 = at(scene, 3);
  const g = ease(f, lg, 40) * (1 - ease(f, L3 - 22, 20));
  const R = TR * (1 + 0.2 * g);
  return (
    <>
      <TrackSvg><TrackG cx={TCX} cy={TCY} R={R} dots={[{ lap: 0, col: PIA, name: 'Pia' }, { lap: 0, col: QUIN, name: 'Quin' }]} /></TrackSvg>
      <Center label="120 m" start={wf(scene, 0, 'one hundred twenty')} end={lg} />
      <Center label="longer" start={lg} end={L3 - 14} />
      <Center label="120 m" start={L3} />
      <Chip x={TCX} y={TCY - 26} center start={wf(scene, 0, 'pick')} end={lg} color={GRN} size={48}>we pick it</Chip>
      <Label x={RX} y={130} start={wf(scene, 1, 'sixty')} size={48} color={PIA} center={false}>Pia</Label>
      <EqSplit x={RX + 130} y={118} size={64} parts={[[T`120 \div 60`, wf(scene, 1, 'sixty')], [T`= 2\text{ m/s}`, wf(scene, 3, 'two meters')]]} />
      <Label x={RX} y={260} start={wf(scene, 1, 'forty')} size={48} color={QUIN} center={false}>Quin</Label>
      <EqSplit x={RX + 130} y={248} size={64} parts={[[T`120 \div 40`, wf(scene, 1, 'forty')], [T`= 3\text{ m/s}`, wf(scene, 4, 'three meters')]]} />
      <Label x={RX} y={420} start={wf(scene, 1, 'whole')} size={56} color={GRN} center={false}>Both speeds come out whole ✓</Label>
      <Label x={RX} y={540} start={wf(scene, 2, 'any length')} size={52} color={C.ink} center={false} w={740}>Longer track, faster runners: same times</Label>
    </>
  );
};

const Sol1First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a0 = wf(scene, 0, 'alone'), a1 = wf(scene, 0, 'ahead');
  const m0 = wf(scene, 2, 'takes');
  const run = wf(scene, 1, 'both run'), fp = wf(scene, 2, 'first pass');
  // Both run from "both run" to "first pass": T goes 0 to 20 s at one steady pace, so the gap shrinks 1 m per second.
  const Tm = f < run ? interpolate(f, [a0, a1], [-10, 0], clamp) : interpolate(f, [run, fp], [0, 20], clamp);
  const reading = Math.round(Math.max(0, Tm));
  const arc = arcAt(Tm);
  return (
    <>
      <TrackSvg>
        <TrackG cx={TCX} cy={TCY} R={TR} dots={pq(Tm)} startLabel={false} arc={arc} />
      </TrackSvg>
      <Label x={300} y={768} start={wf(scene, 0, 'twenty meters')} size={48} color={ARCT}>{`gap: ${20 - reading} m`}</Label>
      <Label x={690} y={768} start={0} size={48}>1 lap: 120 m</Label>
      <Label x={RX} y={112} start={a0} size={52} color={PIA} center={false}>Pia runs alone: 10 s</Label>
      <EqSplit x={RX} y={182} size={60} parts={[[T`2 \times 10 =`, wf(scene, 0, 'two meters')], [T`20\text{ m}`, wf(scene, 0, 'twenty meters')]]} />
      <EqSplit x={RX} y={290} size={60} parts={[[T`3 - 2 =`, wf(scene, 1, 'each second')], [T`1\text{ m a second}`, wf(scene, 1, 'one meter')]]} />
      <EqSplit x={RX} y={410} size={60} parts={[[T`20 \div 1 =`, m0], [T`20\text{ s}`, wf(scene, 2, 'twenty seconds')]]} />
      <Stopwatch x={RX} y={540} start={run} text={`${reading} s`} />
      <Chip x={RX + 400} y={560} start={fp} color={OK} size={56}>1st pass</Chip>
    </>
  );
};

const Sol1Second: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const end3 = lineEnd(scene, 3);
  const fwd = wf(scene, 3, 'one hundred forty');
  const g1 = wf(scene, 1, 'whole lap'), g2 = wf(scene, 1, 'one hundred twenty meters');
  // Quin pulls ahead (T 20 to 30), then both run on to the second pass (T = 140) while the bar fills with what he has gained.
  const Tm = f < g1 ? interpolate(f, [0, 40], [20, 30], clamp) : interpolate(f, [g1, lineEnd(scene, 1)], [30, 140], clamp);
  // What Quin still has to gain: from him forward to Pia, one lap further on.
  const left = { a: Tm / 40, b: 1 + (Tm + 10) / 60 };
  const arcOn = f >= wf(scene, 0, 'all the way') && f < L2 ? left : null;
  const t1 = wf(scene, 1, 'takes'), t2 = wf(scene, 1, 'one hundred twenty', 0, 0, 1);
  const q = sq(scene, 4, 'quin four three'), p = sq(scene, 5, 'pia three two');
  return (
    <>
      <TrackSvg><TrackG cx={TCX} cy={TCY} R={TR} dots={pq(Tm)} startLabel={false} arc={arcOn} /></TrackSvg>
      <Chip x={RX} y={140} start={0} end={fwd} color={OK} size={52}>1st pass: 20 s</Chip>
      <Label x={RX + 450} y={156} start={g1} end={L2} size={48} color={C.muted} center={false}>fast-forward »</Label>
      <Stopwatch x={RX} y={130} start={fwd} text="140 s" />
      <Label x={RX} y={300} start={wf(scene, 0, 'all the way')} end={L1} size={52} color={ARCT} center={false}>almost a whole lap to catch up</Label>
      <EqSplit x={RX} y={260} size={60} end={L4} parts={[[T`120 \div 1 =`, t1], [T`120\text{ s}`, t2]]} />
      <Label x={RX} y={350} start={g1} end={L4} size={48} color={C.muted} center={false}>gained so far</Label>
      <Label x={RX + 370} y={350} start={g2} end={L4} size={48} center={false}>1 lap = 120 m</Label>
      <GapBar x0={RX + 30} x1={RX + 770} y={470} max={120} start={g1} end={L4} color={ARC}
        fill={[{ from: 0, to: Tm - 20, at: g1, dur: 1 }]}
        ticks={[{ m: 120, at: g2, label: '1 lap' }]} />
      <EqSplit x={RX} y={640} size={60} end={L3} parts={[[T`20`, sq(scene, 2, 'twenty')[0]], [T`+\;120 =`, sq(scene, 2, 'twenty plus hundred')[2]], [T`?`, sq(scene, 2, 'twenty plus hundred is')[3]]]} />
      <Win from={L3} to={L4}>
        <Badge x={RX + 700} y={710} value="140" start={fwd} />
        <Confetti x={RX + 700} y={710} start={end3} seed={7} />
      </Win>
      <EqSplit x={RX} y={640} size={60} end={L4} parts={[[T`20 + 120 =`, fwd], [T`140\text{ s}`, fwd]]} />
      {/* check */}
      <EqSplit x={RX - 20} y={310} size={56} parts={[[T`3 \times 140 =`, q[0]], [T`420\text{ m}`, q[1]], [T`= 3\dfrac{1}{2}\text{ laps}`, q[2]]]} lastColor={QUIN} />
      <EqSplit x={RX - 20} y={470} size={56} parts={[[T`2 \times 150 =`, p[0]], [T`300\text{ m}`, wf(scene, 5, 'three hundred')], [T`= 2\dfrac{1}{2}\text{ laps}`, wf(scene, 5, 'two and a half')]]} lastColor={PIA} />
      <Chip x={RX} y={640} start={wf(scene, 5, 'one lap apart')} color={ARCT} soft size={52}>same spot, 1 lap apart</Chip>
      <ChoiceRow x={60} y={732} size={54} greenAt={end3} />
      <Chime start={end3} />
    </>
  );
};

// ---------- solution 2: count in laps ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L3 = at(scene, 3), L6 = at(scene, 6);
  const e = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const dim = L3;
  const m = sq(scene, 4, 'three two plus plus');
  const p1 = e(2, 'first pass'), far = e(2, 'far');
  const Tm = f < far ? interpolate(f, [L1, p1], [0, 20], clamp) : interpolate(f, [far, e(2, 'ahead')], [20, 140], clamp);
  return (
    <>
      <TrackSvg><TrackG cx={1580} cy={TCY} R={TR} dots={pq(Tm)} startLabel={false} /></TrackSvg>
      <Chip x={140} y={124} start={e(0, 'running')} color={GRN} soft size={56}>t = seconds Quin has run</Chip>
      <EqSplit x={140} y={238} size={64} end={dim} parts={[[T`\textcolor{#0cc281}{\text{Quin: }}`, e(1, 'quin')], [T`\dfrac{t}{40}\text{ laps}`, e(1, 'over')]]} />
      <EqSplit x={140} y={424} size={64} end={dim} parts={[[T`\textcolor{#7b61ff}{\text{Pia: }}`, e(1, 'pia')], [T`\dfrac{t + 10}{60}\text{ laps}`, e(1, 'plus')]]} />
      <Chip x={140} y={600} start={e(2, 'first pass')} end={dim} color={GRN} soft size={52}>1st pass: run equally far</Chip>
      <Chip x={140} y={706} start={e(2, 'second pass')} end={dim} color={ARCT} soft size={52}>2nd pass: Quin is 1 lap ahead</Chip>
      <EqSplit x={140} y={246} size={64} parts={[[T`\dfrac{t}{40} =`, e(3, 'so')], [T`\dfrac{t + 10}{60} + 1`, e(3, 'plus', 0, 0, 1)]]} />
      <EqSplit x={140} y={430} size={64} parts={[[T`3t =`, m[0]], [T`2t`, m[1]], [T`+\;20`, m[2]], [T`+\;120`, m[3]]]} />
      <Chip x={820} y={436} start={e(4, 'one hundred')} color={GRN} soft size={48}>× 120 on every part</Chip>
      <EqSplit x={140} y={550} size={64} parts={[[T`t = 20 + 120`, e(5, 'take')]]} />
      <EqSplit x={140} y={660} size={64} parts={[[T`t = 140`, e(5, 'one hundred forty')]]} lastColor={OK} />
      <Chip x={960} y={712} center start={L6} color={VIO} soft size={52}>Later pass? Change the 1.</Chip>
    </>
  );
};

// ---------- traps ----------
const CW = 430, CY0 = 125, CH = 705;
const cardX = (i: number) => 60 + i * 450;
const Dimmer: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1) return null;
  const o = ease(f, from, 8) * (1 - 0.55 * ease(f, to, 10));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const Head: React.FC<{ i: number; v: string; start: number; strikeAt?: number; w?: number }> = ({ i, v, start, strikeAt = INF, w = 132 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      <div style={{ position: 'absolute', left: cardX(i) + CW / 2 - 100, top: CY0 + 14, width: 200, textAlign: 'center', fontSize: 104, fontWeight: 900, color: RED, lineHeight: 1.1, transform: `scale(${pop(f, start)})` }}>{v}</div>
      <Strike x={cardX(i) + CW / 2 - w / 2} y={CY0 + 66} w={w} start={strikeAt} />
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const e = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const X = (i: number) => cardX(i) + 24;
  const lab = (i: number, y: number, start: number, text: string, color: string = C.ink, size = 50) => <Label x={X(i)} y={y} start={start} size={size} center={false} w={380} color={color}>{text}</Label>;
  return (
    <>
      {[0, 1, 2, 3].map((i) => <Card key={i} x={cardX(i)} y={CY0} w={CW} h={CH} start={[0, L(1), L(2), L(3)][i]} />)}
      {/* A 20 */}
      <Dimmer from={0} to={L(1)}>
        <Head i={0} v="20" start={e(0, 'twenty')} strikeAt={e(0, 'asks')} />
        {lab(0, 290, e(0, 'first pass'), 'This is the 1st pass', C.ink, 52)}
        {lab(0, 470, e(0, 'asks'), 'The question asks for the 2nd pass', RED, 52)}
      </Dimmer>
      {/* B 120 */}
      <Dimmer from={L(1)} to={L(2)}>
        <Head i={1} v="120" start={e(1, 'one hundred twenty')} strikeAt={e(1, 'leaves')} />
        {lab(1, 290, e(1, 'next'), 'Time from one pass to the next', C.ink, 52)}
        <EqSplit x={X(1)} y={485} size={56} parts={[[T`140 - 20`, e(1, 'next', 0, 20)]]} />
        {lab(1, 585, e(1, 'leaves'), 'Leaves out the first 20 s', RED, 52)}
      </Dimmer>
      {/* D 150 */}
      <Dimmer from={L(2)} to={L(3)}>
        <Head i={2} v="150" start={e(2, 'one hundred fifty')} strikeAt={e(2, 'stopwatch')} />
        {lab(2, 290, e(2, 'since'), 'Time since Pia started', C.ink, 52)}
        <EqSplit x={X(2)} y={440} size={56} parts={[[T`140 + 10`, e(2, 'since', 0, 18)]]} />
        {lab(2, 540, e(2, 'stopwatch'), 'Our stopwatch started 10 s later', RED, 52)}
      </Dimmer>
      {/* E 240 */}
      <Dimmer from={L(3)} to={INF}>
        <Head i={3} v="240" start={e(3, 'two hundred forty')} strikeAt={e(4, 'sooner', 0, -30)} />
        {lab(3, 290, e(3, 'together'), 'If they started together', C.ink, 52)}
        <EqSplit x={X(3)} y={418} size={56} parts={[[T`2 \times 120`, e(3, 'two whole')]]} />
        {lab(3, 498, e(3, 'two whole'), '2 whole laps to gain', C.muted, 50)}
        <div style={{ position: 'absolute', left: X(3), top: 692, width: 380, height: 22, borderRadius: 11, background: '#e3e6ee', opacity: ease(f, e(4, 'only') - 20, 8) }} />
        <div style={{ position: 'absolute', left: X(3), top: 692, width: 380 / 6 * ease(f, e(4, 'twenty meters'), 20), height: 22, borderRadius: 11, background: PIA }} />
        {lab(3, 628, e(4, 'only') - 20, '1 lap = 120 m', C.muted, 48)}
        {lab(3, 722, e(4, 'twenty meters'), 'head start: 20 m', PIA, 48)}
      </Dimmer>
    </>
  );
};

// ---------- variant ----------
const MIA = PIA, LEO = QUIN;
const VarCard: React.FC<{ start: number[]; x?: number; w?: number }> = ({ start, x: RX = 1000, w = 850 }) => (
  <>
    <Chip x={RX} y={126} start={0} color={GRN} size={60}>Your turn!</Chip>
    <Who x={RX} y={242} start={start[0]} col={MIA}>Mia: 50 s per lap</Who>
    <Who x={RX} y={342} start={start[1]} col={LEO}>Leo: 30 s per lap</Who>
    <Chip x={RX} y={442} start={start[2]} color={GRN} size={48}>Leo: +20 s later</Chip>
    <Label x={RX} y={560} start={start[3]} size={56} weight={900} center={false} w={w}>How many seconds after Leo starts does he pass Mia the 2nd time?</Label>
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const sx = wf(scene, 0, 'fifty'), ty = wf(scene, 0, 'thirty');
  return (
    <>
      <TrackSvg><TrackG cx={TCX} cy={TCY} R={TR} dots={off('Mia', 'Leo', MIA, LEO)} /></TrackSvg>
      <Label x={TCX} y={TCY - 34} start={4} size={48} color={C.muted}>not to scale</Label>
      <VarCard start={[sx, ty, wf(scene, 1, 'twenty seconds'), wf(scene, 2, 'how many')]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <TrackSvg><TrackG cx={1120} cy={440} R={150} ringW={36} dots={off('Mia', 'Leo', MIA, LEO)} /></TrackSvg>
    <Label x={1120} y={680} start={0} size={48} color={C.muted}>(not to scale)</Label>
    <VarCard start={[0, 0, 0, 0]} x={60} w={780} />
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const e = (i: number, p: string, sk = 0, off = 0, n = 0) => wf(scene, i, p, sk, off, n);
  const s75 = sq(scene, 2, 'seventy-five')[0], s75b = sq(scene, 3, 'seventy-five')[0];
  return (
    <>
      <Chip x={60} y={124} start={e(0, 'one hundred fifty')} color={C.ink} soft size={52}>150 m track</Chip>
      <Label x={60} y={238} start={e(0, 'mia')} size={52} color={MIA} center={false}>Mia</Label>
      <EqSplit x={190} y={228} size={60} parts={[[T`150 \div 50`, e(0, 'mia')], [T`= 3\text{ m/s}`, e(0, 'three')]]} />
      <Label x={60} y={333} start={e(0, 'leo')} size={52} color={LEO} center={false}>Leo</Label>
      <EqSplit x={190} y={323} size={60} parts={[[T`150 \div 30`, e(0, 'leo')], [T`= 5\text{ m/s}`, e(0, 'five')]]} />
      <EqSplit x={60} y={450} size={60} parts={[[T`3 \times 20 =`, e(1, 'twenty')], [T`60\text{ m}`, e(1, 'sixty')]]} />
      <EqSplit x={60} y={550} size={60} parts={[[T`5 - 3 =`, e(1, 'leo')], [T`2\text{ m/s}`, e(1, 'two meters')]]} />
      <EqSplit x={60} y={650} size={60} parts={[[T`60 \div 2 =`, e(1, 'thirty') - 14], [T`30\text{ s}`, e(1, 'thirty')]]} />
      <Label x={RX + 100} y={130} start={e(2, 'one whole lap')} size={52} color={ARCT} center={false}>1 whole lap = 150 m</Label>
      <EqSplit x={RX + 100} y={220} size={60} parts={[[T`150 \div 2 =`, e(2, 'one hundred fifty')], [T`75\text{ s}`, s75]]} />
      <EqSplit x={RX + 100} y={380} size={64} end={e(4, 'one hundred five')} parts={[[T`30 + 75 =`, e(3, 'thirty')], [T`?`, e(3, 'thirty', 0, 30)]]} />
      <Win from={e(4, 'one hundred five')} to={INF}>
        <EqSplit x={RX + 100} y={380} size={64} parts={[[T`30 + 75 =`, 0], [T`105\text{ s}`, 0]]} lastColor={OK} />
      </Win>
      <Confetti x={RX + 500} y={640} start={end} seed={6} />
      <Chip x={RX + 300} y={600} start={e(4, 'one hundred five')} color={OK} size={72}>105 s</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Label x={960} y={240} start={wf(scene, 0, 'first')} size={72} weight={900} color={GRN}>1st pass: close the head start</Label>
    <Label x={960} y={380} start={wf(scene, 0, 'after that')} size={72} weight={900}>Each later pass: gain 1 more lap</Label>
    <SignOff start={at(scene, 1, 0.1)} text="Ready, set, go!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-speeds': Sol1Speeds,
  'sol1-first': Sol1First,
  'sol1-second': Sol1Second,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the track, the violet runner ahead, the green one behind, "+10 s". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Catch Her', <span key="u" style={{ color: RED }}>Twice!</span>]}>
    <div style={{ position: 'relative', width: 800, height: 600 }}>
      <svg width={800} height={600} viewBox="0 0 800 600">
        <TrackG cx={400} cy={300} R={200} ringW={70} dots={[{ lap: 0.22, col: PIA }, { lap: 0, col: QUIN }]} names={false} />
        <text x={400} y={290} fontSize={96} fontWeight={900} textAnchor="middle" fill={GRN}>+10 s</text>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
