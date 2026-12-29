import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-noon-to-six-corners';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // minute hand
const OK = C.green;
const VIO = '#7b61ff'; // hour hand
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const INK = '#333333';

// ---------- word timing (words.json, hyphenated words split into their pieces) ----------
type Words = Record<string, [string, number][]>;
const WCACHE: Record<string, [string, number][]> = {};
const WS = (s: Scene, i: number) => {
  const key = `${s.id}:${i}`;
  if (!WCACHE[key]) {
    const out: [string, number][] = [];
    for (const [w, fr] of (WORDS as unknown as Words)[key]) {
      for (const p of w.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean)) out.push([p, fr]);
    }
    WCACHE[key] = out;
  }
  return WCACHE[key];
};
/** Scene-relative frame of a spoken phrase in line i; `nth` picks a repeat, `skip` a word inside the phrase. Throws if it isn't spoken. */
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

// ---------- clock maths (t = minutes after 12:00 noon, exact) ----------
const T10 = 600; // 10:00, the clock shown before the pause (hands 60 degrees apart)
const OFF = 180 / 11; // a quarter turn of gain, in minutes
const CU = (k: number) => (720 * k) / 11; // hands on top of each other in hour k
const RA = range(11).map((k) => (180 + 360 * k) / 11); // the 11 right angles, 12:16.36 ... 5:43.64
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const eas = (f: number, a: number, b: number, x0: number, x1: number) => lerp(x0, x1, ease(f, a, Math.max(1, b - a)));
const lin = (f: number, a: number, b: number, x0: number, x1: number) => interpolate(f, [a, b], [x0, x1], clamp);
const dip = (f: number, a: number) => interpolate(f, [a - 7, a, a + 7], [1, 0.12, 1], clamp);
/** The hands are exactly a quarter turn apart (gain 90 or 270). */
const isRight = (t: number) => {
  const g = (5.5 * t) % 360;
  return Math.abs(g - 90) < 1.5 || Math.abs(g - 270) < 1.5;
};

const rad = (d: number) => (d * Math.PI) / 180;
const P = (a: number, rr: number): [number, number] => [rr * Math.sin(rad(a)), -rr * Math.cos(rad(a))];

type Arc = { a0: number; a1: number; color: string; rr: number; w?: number; head?: boolean };
const Clock: React.FC<{
  cx: number; cy: number; r: number; t: number; marker?: boolean; numerals?: boolean; hands?: boolean; arcs?: Arc[]; opacity?: number; grey?: boolean;
}> = ({ cx, cy, r, t, marker = false, numerals, hands = true, arcs = [], opacity = 1, grey = false }) => {
  const R = r + 40;
  const nums = numerals ?? r >= 190;
  const ah = (t / 2) % 360;
  const am = (6 * t) % 360;
  const [hx, hy] = P(ah, r * (nums ? 0.42 : 0.5));
  const [mx, my] = P(am, r * (nums ? 0.6 : 0.8));
  const [hbx, hby] = P(ah + 180, r * 0.08);
  const [mbx, mby] = P(am + 180, r * 0.1);
  const s = Math.max(r * 0.24, 16);
  const [ux, uy] = P(ah, s);
  const [vx, vy] = P(am, s);
  const hw = Math.max(r * 0.06, 6);
  const mw = Math.max(r * 0.04, 4);
  return (
    <svg style={{ position: 'absolute', left: cx - R, top: cy - R, overflow: 'visible', opacity, filter: grey ? 'grayscale(1)' : undefined }} width={2 * R} height={2 * R} viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`}>
      <circle r={r} fill="#fff" stroke="#cfd4e2" strokeWidth={Math.max(r * 0.04, 3)} />
      {range(12).map((i) => {
        const [x0, y0] = P(i * 30, r * (nums ? 0.92 : 0.82));
        const [x1, y1] = P(i * 30, r * 0.97);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#9aa3b5" strokeWidth={Math.max(r * 0.025, 2)} strokeLinecap="round" />;
      })}
      {nums && range(12).map((i) => {
        const [x, y] = P(i * 30, r * 0.76);
        return <text key={i} x={x} y={y} fontSize={48} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={INK} style={{ fontFamily: 'inherit' }}>{i === 0 ? 12 : i}</text>;
      })}
      {marker && <path d={`M0 0 L${ux} ${uy} L${ux + vx} ${uy + vy} L${vx} ${vy} Z`} fill={AMB} fillOpacity={0.4} stroke={AMB} strokeWidth={Math.max(r * 0.03, 3)} strokeLinejoin="round" />}
      {arcs.map((a, i) => {
        const [x0, y0] = P(a.a0, a.rr);
        const [x1, y1] = P(a.a1, a.rr);
        const ang = rad(a.a1);
        const tx = Math.cos(ang), ty = Math.sin(ang);
        const nx = -ty, ny = tx;
        return (
          <g key={i}>
            <path d={`M${x0} ${y0} A${a.rr} ${a.rr} 0 ${a.a1 - a.a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`} fill="none" stroke={a.color} strokeWidth={a.w ?? 8} strokeLinecap="round" />
            {a.head && <polygon points={`${x1 + tx * 22},${y1 + ty * 22} ${x1 + nx * 15},${y1 + ny * 15} ${x1 - nx * 15},${y1 - ny * 15}`} fill={a.color} />}
          </g>
        );
      })}
      {hands && (
        <>
          <line x1={hbx} y1={hby} x2={hx} y2={hy} stroke={VIO} strokeWidth={hw} strokeLinecap="round" />
          <line x1={mbx} y1={mby} x2={mx} y2={my} stroke={GRN} strokeWidth={mw} strokeLinecap="round" />
          <circle r={Math.max(r * 0.05, 5)} fill={INK} />
        </>
      )}
    </svg>
  );
};

/** A loose set-square (right-angle triangle ruler). */
const SetSquare: React.FC<{ x: number; y: number; size: number; start?: number }> = ({ x, y, size, start = 0 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const k = size / 100;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 100%' }} width={size} height={size} viewBox="0 0 100 100">
      <path d="M6 94 V6 L94 94 Z" fill="rgba(245,166,35,0.22)" stroke={AMB} strokeWidth={5 / k * 1.6} strokeLinejoin="round" />
      <path d="M22 78 V46 L54 78 Z" fill="#fff" stroke={AMB} strokeWidth={3} strokeLinejoin="round" />
      <path d="M6 81 H19 V94" fill="none" stroke={OK} strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
};

// ---------- building blocks (text never under 48 px) ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX; nodes are plain text (size * 0.78). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={Math.max(56, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};
const W = (t: string) => <span>{t}</span>;

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Expanding ring: "look here". */
const Flash: React.FC<{ x: number; y: number; start: number; color?: string; size?: number }> = ({ x, y, start, color = OK, size = 90 }) => {
  const f = useCurrentFrame();
  const t = f - start;
  if (t < 0 || t > 30) return null;
  const p = t / 30;
  return <div style={{ position: 'absolute', left: x - size, top: y - size, width: 2 * size, height: 2 * size, borderRadius: '50%', border: `8px solid ${color}`, boxSizing: 'border-box', opacity: 1 - p, transform: `scale(${0.55 + 0.9 * p})` }} />;
};

/** A dot that pops in at `start`. */
const Dot: React.FC<{ x: number; y: number; start: number; r?: number; color?: string; end?: number }> = ({ x, y, start, r = 16, color = OK, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, transform: `scale(${Math.min(1, pop(f, start))})` }} />;
};

/** Little right-angle sign (an L with a square in its corner). */
const Corner: React.FC<{ x: number; y: number; start: number; size?: number; o?: number }> = ({ x, y, start, size = 64, o = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <svg style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: o, transform: `scale(${p})` }} width={size} height={size} viewBox="0 0 64 64">
      <path d="M12 8 V52 H56" stroke={OK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={12} y={30} width={22} height={22} fill="rgba(33,196,93,0.35)" stroke={OK} strokeWidth={5} />
    </svg>
  );
};

// ---------- question card and the five choice chips ----------
const CHOICES = ['5', '6', '10', '11', '12'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Between {mk(m1, '12:00 noon and 6:00 PM')}, {mk(m2, 'not counting those two times')}, how many times do the hour hand and minute hand of a clock form a {mk(m3, 'right angle')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; gap?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, gap = 30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- gain bar (sol2 and the variant): marks at first, first + step, ... ----------
const BX0 = 720;
const BX1 = 1800;
const GainBar: React.FC<{ y: number; max: number; first: number; step: number; extent: number; ticks: number[]; lit?: number[]; start: number; end?: number; labels?: [number, string, number][]; grey?: [number, number] }> = ({
  y, max, first, step, extent, ticks, lit = [], start, end = INF, labels = [], grey,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (d: number) => BX0 + (d / max) * (BX1 - BX0);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: BX0, top: y - 11, width: Math.max(0, px(extent) - BX0), height: 22, borderRadius: 11, background: VIO, opacity: 0.85 }} />
      {grey && f >= grey[1] && <div style={{ position: 'absolute', left: px(grey[0]), top: y - 11, width: px(max) - px(grey[0]), height: 22, borderRadius: 11, background: '#cfd4e2' }} />}
      {ticks.map((tf, k) => {
        const d = first + k * step;
        if (f < tf || d > extent + 0.5) return null;
        const on = lit[k] !== undefined && f >= lit[k];
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: px(d) - (on ? 6 : 3), top: y - (on ? 34 : 24), width: on ? 12 : 6, height: on ? 68 : 48, borderRadius: 4, background: on ? OK : MET, opacity: ease(f, tf, 6) }} />
            <Corner x={px(d)} y={y - 78} size={on ? 72 : 56} start={tf} o={on ? 1 : 0.8} />
          </div>
        );
      })}
      {labels.map(([d, txt, s], i) => (
        <div key={i}>
          {d === max && f >= s && <div style={{ position: 'absolute', left: px(d) - 3, top: y - 30, width: 6, height: 60, borderRadius: 3, background: INK, opacity: ease(f, s, 10) }} />}
          <Label x={px(d)} y={y + 36} start={s} size={52} weight={900}>{txt}</Label>
        </div>
      ))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (p: string, nth = 0) => wf(scene, 0, p, 0, 0, nth);
  return (
    <>
      <Clock cx={560} cy={480} r={300} t={T10} />
      <Chip x={960} y={200} start={0} color={VIO} soft size={54}>Ivy's clock</Chip>
      <EqSplit x={960} y={320} size={84} parts={[[W('12:00 noon'), w('noon')], [W('→ 6:00 PM'), w('six')]]} />
      <SetSquare x={1280} y={430} size={300} start={w('square')} />
      <Label x={1430} y={745} start={w('corners')} size={56} weight={900} color={AMB}>square corners</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const w = (i: number, p: string) => wf(scene, i, p);
  const pulses = [w(3, 'five'), w(3, 'six'), w(3, 'ten'), w(3, 'eleven'), w(3, 'twelve')];
  return (
    <>
      <Clock cx={lerp(560, 330, k)} cy={lerp(480, 420, k)} r={lerp(300, 200, k)} t={T10} />
      <QCard x={680} y={140} w={1180} m1={w(1, 'twelve')} m2={w(2, 'not')} m3={w(2, 'right')} />
      <ChoiceRow x={680} y={540} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const nin = w(0, 'ninety');
  return (
    <>
      <QCard w={1800} sz={48} y={140} />
      <ChoiceRow x={60} y={330} size={52} gap={24} />
      <Clock cx={1700} cy={590} r={130} t={T10} />
      <Label x={1700} y={740} start={0} size={56} weight={900}>10:00</Label>
      <Corner x={260} y={610} start={w(0, 'right')} size={300} />
      <Label x={470} y={545} center={false} start={nin} size={96} weight={900} color={OK}>90°</Label>
      <EqSplit x={720} y={450} parts={[[W('Right angle = hands'), w(0, 'right')], [W('90° apart'), nin]]} size={72} />
      <EqSplit x={720} y={545} parts={[[W('12:00 noon'), w(1, 'noon')], [<span key="g" style={{ color: RED, fontWeight: 900 }}>out</span>, w(1, 'out')]]} size={72} />
      <EqSplit x={720} y={640} parts={[[W('6:00 PM'), w(1, 'six')], [<span key="g" style={{ color: RED, fontWeight: 900 }}>out</span>, w(1, "o'clock")]]} size={72} />
      <EqSplit x={720} y={735} parts={[[<span key="h" style={{ color: C.muted }}>count everything in between</span>, w(1, 'count')]]} size={72} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={520} size={52} gap={24} />
    <Clock cx={1150} cy={700} r={110} t={T10} />
    <Countdown scene={scene} seconds={5} x={1600} y={570} tick={TICK} />
  </>
);

// ---------- solution 1: catch-ups ----------
const SolCatch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const go = w(1, 'then');
  let t = 0;
  if (f >= L1 && f < L2) t = f < go ? 0 : eas(f, go, w(1, 'around') + 10, 0, CU(1));
  else if (f >= L2) t = CU(1);
  const smallAt = [w(2, 'one'), w(3, 'two'), w(3, 'three'), w(3, 'four'), w(3, 'five')];
  return (
    <>
      <Clock cx={400} cy={450} r={260} t={t} />
      <Chip x={720} y={540} start={w(0, 'catches')} end={L1} color={AMB} size={60}>catch-up!</Chip>
      <Chip x={720} y={540} start={w(2, 'catches')} end={at(scene, 3)} color={AMB} size={60}>catch-up!</Chip>
      <Label x={400} y={725} start={w(1, 'noon')} end={go} size={68} weight={900}>12:00</Label>
      <Label x={400} y={725} start={w(2, 'five')} size={68} weight={900}>≈ 1:05</Label>
      {range(5).map((k) => (
        <div key={k}>
          {f >= smallAt[k] && (
            <div style={{ opacity: ease(f, smallAt[k], 8) }}>
              <Clock cx={980 + 170 * k} cy={330} r={62} t={CU(k + 1)} />
              <Label x={980 + 170 * k} y={410} start={smallAt[k]} size={56} weight={900}>{k + 1}</Label>
            </div>
          )}
        </div>
      ))}
      <EqSplit x={960} y={560} size={80} parts={[[W('5'), w(3, 'five', 1)], [W('catch-ups'), w(3, 'catch ups')], [W('before 6:00'), w(3, 'six')]]} />
    </>
  );
};

// ---------- solution 1: pairs around one catch-up ----------
const SolPair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const CU3 = CU(3);
  const T3 = 180; // 3:00, a quarter turn behind the 3:16 catch-up
  const T332 = CU3 + OFF; // 3:32.73, a quarter turn after it
  let t = CU3;
  let op = 1;
  if (f < L1) t = CU3;
  else if (f < L2) t = eas(f, w(1, 'before'), w(1, 'behind'), CU3, T3);
  else if (f < L3) t = eas(f, w(2, 'after'), w(2, 'ahead'), T3, T332);
  else {
    const jump = w(3, 'three');
    op = dip(f, jump);
    t = f < jump ? T332 : eas(f, w(3, 'to'), w(3, 'sixteen', 1, 12), T3, CU3);
  }
  const TX0 = 900, TXC = 1350, TY = 400;
  const lineP = ease(f, w(3, 'quarter'), 20);
  const showTl = f >= w(3, 'quarter');
  return (
    <>
      <Clock cx={400} cy={400} r={240} t={t} marker={isRight(t)} opacity={op} />
      <Chip x={700} y={380} start={w(0, 'one')} end={L1} color={AMB} size={56}>one catch-up</Chip>
      <Chip x={400} y={665} center start={w(1, 'quarter')} end={L2} color={OK} soft size={56}>¼ turn behind</Chip>
      <Chip x={400} y={665} center start={w(2, 'quarter')} end={L3} color={OK} soft size={56}>¼ turn ahead</Chip>
      {showTl && (
        <>
          <div style={{ position: 'absolute', left: TX0, top: TY - 4, width: (TXC - TX0) * lineP, height: 8, borderRadius: 4, background: MET }} />
          <Corner x={TX0} y={TY} start={w(3, 'quarter')} size={72} />
          <Dot x={TXC} y={TY} start={w(3, 'quarter', 0, 6)} r={20} color={AMB} />
          {f >= w(3, 'sixteen') && (
            <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(3, 'sixteen'), 10) }} width={1920} height={600}>
              <path d={`M${TX0} ${TY - 50} v-24 h${TXC - TX0} v24`} fill="none" stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
            </svg>
          )}
          <Chip x={(TX0 + TXC) / 2} y={TY - 190} center start={w(3, 'sixteen')} color={AMB} size={56}>≈ 16 min</Chip>
          <Label x={TX0} y={TY + 56} start={w(3, 'three')} size={60} weight={900} color={OK}>3:00</Label>
          <Flash x={TX0} y={TY} start={w(3, 'three')} />
          <Label x={TXC} y={TY + 56} start={w(3, 'sixteen', 1)} size={60} weight={900}>≈ 3:16</Label>
          <Flash x={TXC} y={TY} start={w(3, 'sixteen', 1)} color={AMB} />
        </>
      )}
    </>
  );
};

// ---------- solution 1: count ----------
const XT = (t: number) => 140 + (t * 1540) / 360;
const TLY = 290;
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L5 = at(scene, 4), L6 = at(scene, 5);
  const end = lineEnd(scene, 5);
  const lp = ease(f, 0, 20);
  const ks = range(5).map((k) => k + 1);
  return (
    <>
      {/* the timeline, noon to 6:00 */}
      <div style={{ position: 'absolute', left: XT(0), top: TLY - 4, width: 1540 * lp, height: 8, borderRadius: 4, background: MET }} />
      {f >= w(0, 'noon') && <div style={{ position: 'absolute', left: XT(0) - 3, top: TLY - 30, width: 6, height: 60, borderRadius: 3, background: INK }} />}
      {f >= w(0, 'six') && <div style={{ position: 'absolute', left: XT(360) - 3, top: TLY - 30, width: 6, height: 60, borderRadius: 3, background: INK }} />}
      <Label x={XT(0)} y={TLY + 38} start={w(0, 'noon')} size={52} weight={900}>12:00</Label>
      <Label x={XT(360)} y={TLY + 38} start={w(0, 'six')} size={52} weight={900}>6:00</Label>
      {/* five catch-ups, each with a right angle on both sides */}
      {ks.map((k) => {
        const s = w(0, 'catch ups') + (k - 1) * 6;
        const p = w(0, 'two') + (k - 1) * 9;
        return (
          <div key={k}>
            {f >= s && (
              <>
                <div style={{ opacity: ease(f, s, 8) }}><Clock cx={XT(CU(k))} cy={200} r={50} t={CU(k)} /></div>
                <div style={{ position: 'absolute', left: XT(CU(k)) - 2, top: 254, width: 4, height: 22, background: MET, opacity: ease(f, s, 8) }} />
              </>
            )}
            <Dot x={XT(CU(k))} y={TLY} start={s} r={18} color={AMB} />
            <Dot x={XT(CU(k) - OFF)} y={TLY} start={p} r={14} color={OK} />
            <Dot x={XT(CU(k) + OFF)} y={TLY} start={p + 4} r={14} color={OK} />
          </div>
        );
      })}
      {/* noon itself: hands together, but the first right angle comes after it */}
      <Win from={w(1, 'noon')} to={INF}>
        <Clock cx={XT(0)} cy={200} r={50} t={0} />
        <div style={{ position: 'absolute', left: XT(0) - 2, top: 254, width: 4, height: 22, background: MET }} />
      </Win>
      <Dot x={XT(0)} y={TLY} start={w(1, 'together')} r={18} color={AMB} />
      <Flash x={XT(0)} y={TLY} start={w(1, 'together')} color={AMB} size={60} />
      {/* one more right angle just after noon */}
      <Win from={w(2, 'quarter')} to={INF}>
        <Clock cx={330} cy={470} r={60} t={OFF} marker />
        <div style={{ position: 'absolute', left: 0, top: 0 }}>
          <svg width={1920} height={560} style={{ position: 'absolute', left: 0, top: 0, opacity: f >= w(2, 'ahead') ? 1 : 0 }}>
            <path d={`M${XT(OFF)} ${TLY + 18} L${XT(OFF) + 40} ${TLY + 80} L330 410`} stroke="#cfd4e2" strokeWidth={5} fill="none" />
          </svg>
        </div>
      </Win>
      <Dot x={XT(OFF)} y={TLY} start={w(2, 'ahead')} r={20} color={OK} />
      <Chip x={420} y={440} start={w(2, 'one')} color={OK} size={64}>+1</Chip>
      {/* the next catch-up is past 6:00 */}
      <Win from={w(3, 'thirty')} to={INF}>
        <Clock cx={XT(CU(6))} cy={200} r={42} t={CU(6)} opacity={0.5} grey />
      </Win>
      <Dot x={XT(CU(6))} y={TLY} start={w(3, 'thirty')} r={18} color="#c9ccd6" />
      <Label x={XT(CU(6)) - 30} y={400} start={w(3, 'thirty')} size={52} weight={900} color={C.muted}>≈ 6:33</Label>
      <Dot x={XT(CU(6) - OFF)} y={TLY} start={w(3, 'first')} r={14} color="#c9ccd6" />
      {f >= w(3, 'out') && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(3, 'out'), 8) }} width={1920} height={400}>
          <path d={`M${XT(CU(6) - OFF) - 22} ${TLY - 22} L${XT(CU(6) - OFF) + 22} ${TLY + 22} M${XT(CU(6) - OFF) + 22} ${TLY - 22} L${XT(CU(6) - OFF) - 22} ${TLY + 22}`} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
        </svg>
      )}
      {/* the sums */}
      <EqSplit x={700} y={425} size={80} parts={[[T`5`, w(0, 'five')], [T`{}\times 2`, w(0, 'two')], [T`= 10`, w(0, 'ten')]]} />
      <EqSplit x={700} y={535} size={80} end={L6} parts={[[T`10 \, +`, L5], [T`1`, w(4, 'one')], [T`= \ ?`, w(4, 'gives')]]} />
      <EqSplit x={700} y={535} size={80} lastColor={OK} parts={[[T`10 + 1 = 11`, L6]]} />
      <ChoiceRow x={160} y={710} size={52} greenAt={L6} gap={26} />
      <Confetti x={1600} y={640} start={end} seed={11} />
      <Badge x={1600} y={650} value="11" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: degrees ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L2 = at(scene, 1), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7), L9 = at(scene, 8);
  const CX = 280, CY = 430, RR = 200;
  let t = 0;
  let op = 1;
  if (f < L2) t = eas(f, w(0, 'pulls'), w(0, 'pulls') + 60, 0, 20);
  else if (f < L4) { op = dip(f, L2 + 8); t = f < L2 + 8 ? 20 : lin(f, L2 + 30, L2 + 170, 0, 60); }
  else if (f < L5) { op = dip(f, L4 + 8); t = f < L4 + 8 ? 60 : 0; }
  else if (f < L6) t = eas(f, w(4, 'gain'), w(4, 'ninety'), 0, OFF);
  else if (f < L7) t = eas(f, w(5, 'every'), w(5, 'degrees'), OFF, 3 * OFF);
  else t = 3 * OFF;
  const ah = (t / 2) % 360, am = (6 * t) % 360;
  const ahead = (am - ah + 360) % 360;
  const arcs: Arc[] = [];
  if (f < L2 && ahead > 8 && ahead < 180) arcs.push({ a0: ah, a1: ah + ahead, color: AMB, rr: RR + 26, w: 9, head: true });
  // gain bar: 11 marks at 90, 270, ..., 1890
  const ext = f < w(3, 'times') ? 0 : lin(f, w(3, 'times'), w(3, 'thousand', 0, 24), 0, 1980);
  const tickAt = range(11).map((k) => (k === 0 ? w(4, 'ninety') : w(5, 'another', 0, 4 * (k - 1))));
  const litAt = range(11).map((k) => (k === 0 ? w(7, 'so') : w(7, 'ten', 1, 4 * (k - 1))));
  const BY = 700;
  const sm = [[w(6, 'ahead'), OFF, 'ahead'], [w(6, 'behind'), 3 * OFF, 'behind'], [w(6, 'ahead', 1), 5 * OFF, 'ahead']] as [number, number, string][];
  return (
    <>
      <Clock cx={CX} cy={CY} r={RR} t={t} opacity={op} arcs={arcs} marker={isRight(t) && f >= L5} />
      {/* L2-L3: the facts */}
      <Win from={L2} to={L4}>
        <EqSplit x={720} y={165} parts={[[W('minute hand:'), w(1, 'minute')], [T`360^{\circ}`, w(1, 'three')], [W('per hour'), w(1, 'degrees')]]} />
        <EqSplit x={720} y={255} parts={[[W('hour hand:'), w(1, 'hour', 1)], [T`30^{\circ}`, w(1, 'thirty')], [W('per hour'), w(1, 'thirty', 0, 10)]]} />
      </Win>
      <EqSplit x={720} y={355} end={w(3, 'three')} parts={[[T`360 - {}`, w(2, 'three')], [T`30`, w(2, 'thirty')], [T`= 330^{\circ}`, w(2, 'three', 1)], [W('gained per hour'), w(2, 'degrees')]]} />
      {/* L4-L6: six hours, 1980, then 90 and 1890 */}
      <Win from={L4} to={L7}>
        <EqSplit x={720} y={165} parts={[[T`6`, w(3, 'six')], [W('hours'), w(3, 'hours')]]} />
        <EqSplit x={720} y={255} parts={[[T`6 \times {}`, w(3, 'six', 1)], [T`330`, w(3, 'three')], [T`= 1980^{\circ}`, w(3, 'thousand')]]} />
        <EqSplit x={720} y={345} lastColor={OK} parts={[[T`1980 - {}`, w(4, 'gain')], [T`90`, w(4, 'ninety')], [T`= 1890`, w(4, 'ninety', 1)]]} />
      </Win>
      <Chip x={CX} y={665} center start={w(4, 'ninety')} end={w(5, 'every')} color={VIO} soft size={52}>90° apart</Chip>
      <Chip x={CX} y={665} center start={w(5, 'degrees')} end={L7} color={VIO} soft size={52}>90° apart</Chip>
      <Label x={535} y={485} center={false} start={w(5, 'one')} end={L7} size={64} weight={900} color={AMB}>+180°</Label>
      {/* L7: ahead, behind, ahead */}
      <Win from={L7} to={L8 + 36}>
        {sm.map(([s, tt, txt], k) => (
          <div key={k}>
            {f >= s && (
              <div style={{ opacity: ease(f, s, 8) }}>
                <Clock cx={1000 + 280 * k} cy={330} r={80} t={tt} marker />
                <Label x={1000 + 280 * k} y={430} start={s} size={52} weight={900} color={C.muted}>{txt}</Label>
              </div>
            )}
          </div>
        ))}
      </Win>
      {/* L8: 1890 / 180 */}
      <Win from={L8} to={L9 + 30}>
        <EqSplit x={720} y={165} size={72} parts={[[T`1890`, w(7, 'one')], [T`\div`, w(7, 'over')], [T`180`, w(7, 'one', 1)], [T`= 10`, w(7, 'ten')], [T`\dfrac{1}{2}`, w(7, 'half')]]} />
        <EqSplit x={720} y={290} size={72} lastColor={OK} parts={[[T`1 + {}`, w(7, 'so')], [T`10`, w(7, 'ten', 1)], [T`= 11`, w(7, 'eleven')]]} />
      </Win>
      <GainBar y={BY} max={1980} first={90} step={180} extent={ext} ticks={tickAt} lit={litAt} start={w(3, 'times')} grey={[1890, w(7, 'half')]}
        labels={[[1980, '1980°', w(3, 'thousand')], [90, '90°', w(4, 'ninety')]]} />
      <Chip x={720} y={230} start={w(8, 'pick', 0, 22)} color={VIO} size={60}>When to use it</Chip>
      <Chip x={720} y={345} start={w(8, 'messy')} color={OK} size={60}>messy moments, equal gaps</Chip>
    </>
  );
};

// ---------- traps ----------
const TabChip: React.FC<{ x: number; y: number; letter: string; val: string; start: number; wins: [number, number][]; strikeAt?: number }> = ({ x, y, letter, val, start, wins, strikeAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const act = wins.some(([a, b]) => f >= a && f < b);
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 8) * (act ? 1 : 0.35), background: '#fff', border: `6px solid ${RED}`, borderRadius: 20, padding: '4px 26px', fontSize: 56, fontWeight: 900, color: RED, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span style={{ fontSize: 48, color: C.muted, marginRight: 12 }}>{letter}</span>{val}
      {f >= strikeAt && <div style={{ position: 'absolute', left: -6, top: '50%', width: `calc(${ease(f, strikeAt, 12) * 100}% + 12px)`, height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)' }} />}
    </div>
  );
};

// the hour strip: noon to 6:00, one SPAN per hour
const SPAN = 265;
const SB = (b: number) => 165 + SPAN * b;
const SX = (t: number) => SB(0) + (t / 60) * SPAN;
const SY = 430;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L = range(5).map((i) => at(scene, i));
  const per = [2, 2, 1, 2, 2, 2];
  // when each of the 11 right-angle dots shows
  const dotAt = RA.map((t, i) => {
    if (i === 4) return w(1, 'twenty');
    if (i === 5) return w(1, 'three');
    return w(2, 'misses') + i * 4;
  });
  const endC = L[3] + 26; // 5:44 stays 2 s, into the next line
  const dotRed = (i: number) => (i === 0 || i === 10) && f >= (i === 0 ? w(2, 'twelve') : w(2, 'five')) && f < endC;
  return (
    <>
      <Card x={60} y={225} w={1800} h={545} start={0} />
      <TabChip x={700} y={130} letter="E" val="12" start={w(0, 'twelve')} wins={[[0, L[2]]]} strikeAt={w(1, 'three')} />
      <TabChip x={940} y={130} letter="C" val="10" start={w(2, 'ten')} wins={[[L[2], L[3]]]} strikeAt={w(2, 'five', 0, 16)} />
      <TabChip x={1180} y={130} letter="B" val="6" start={w(3, 'six')} wins={[[L[3], L[4]]]} strikeAt={w(3, 'two')} />
      <TabChip x={1420} y={130} letter="A" val="5" start={w(4, 'five')} wins={[[L[4], INF]]} strikeAt={w(4, 'angles', 0, 10)} />

      <Win from={0} to={L[4]}>
        {/* the strip */}
        <div style={{ position: 'absolute', left: SB(0), top: SY - 6, width: 6 * SPAN, height: 12, borderRadius: 6, background: MET, opacity: ease(f, w(0, 'two'), 12) }} />
        {range(7).map((b) => (
          <div key={b}>
            <div style={{ position: 'absolute', left: SB(b) - 3, top: SY - 32, width: 6, height: 64, borderRadius: 3, background: INK, opacity: ease(f, w(0, 'two'), 12) }} />
            <Label x={SB(b)} y={SY + 50} start={w(0, 'two')} size={52} weight={800} color={b === 3 && f >= w(1, 'three') && f < L[2] ? OK : INK}>{`${b === 0 ? 12 : b}:00`}</Label>
          </div>
        ))}
        {/* counts above each hour */}
        {range(6).map((j) => {
          const s0 = w(0, 'right') + 12 * j;
          const s3 = w(3, 'most') + 8 * j;
          const wrong = j === 2 ? 1 - ease(f, w(1, 'just'), 8) : 1;
          return (
            <div key={j}>
              <Label x={SB(j) + SPAN / 2} y={320} start={s0} end={L[2]} size={72} weight={900} color={RED}>
                <span style={{ opacity: f < L[1] ? wrong : f < L[2] ? wrong : 0 }}>2</span>
              </Label>
              {j === 2 && <Label x={SB(j) + SPAN / 2} y={320} start={w(1, 'one')} end={L[2]} size={72} weight={900} color={OK}>1</Label>}
              <Label x={SB(j) + SPAN / 2} y={320} start={s3} size={72} weight={900} color={per[j] === 1 ? OK : INK}>{per[j]}</Label>
            </div>
          );
        })}
        {/* the 11 right angles */}
        {RA.map((t, i) => (
          <Dot key={i} x={SX(t)} y={SY} start={dotAt[i]} r={18} color={dotRed(i) ? RED : OK} />
        ))}
        <Label x={SX(RA[4])} y={SY + 120} start={w(1, 'twenty')} end={L[2]} size={52} weight={900} color={OK}>≈ 2:27</Label>
        <Flash x={SB(3)} y={SY} start={w(1, 'three')} />
        <Label x={SX(RA[0])} y={SY + 120} start={w(2, 'twelve')} end={endC} size={52} weight={900} color={RED}>≈ 12:16</Label>
        <Label x={SX(RA[10])} y={SY + 120} start={w(2, 'five')} end={endC} size={52} weight={900} color={RED}>≈ 5:44</Label>
        <Flash x={SX(RA[0])} y={SY} start={w(2, 'twelve')} color={RED} size={60} />
        <Flash x={SX(RA[10])} y={SY} start={w(2, 'five')} color={RED} size={60} />
      </Win>
      {/* line 1 and 3: the sums and notes */}
      <Win from={0} to={L[2]}>
        <EqSplit x={160} y={640} size={80} color={RED} parts={[[T`2`, w(0, 'two')], [W('per hour'), w(0, 'hour')], [T`{}\times 6`, w(0, 'six')], [T`= 12`, w(0, 'hours')]]} />
        <Chip x={1160} y={635} start={w(1, 'just')} color={OK} soft size={56}>one in the 2:00 hour</Chip>
      </Win>
      <Win from={L[2]} to={L[3]}>
        <EqSplit x={160} y={640} size={80} color={RED} parts={[[W('misses one at an end'), w(2, 'misses')]]} />
      </Win>
      <Win from={L[3]} to={L[4]}>
        <Chip x={160} y={640} start={w(3, 'one')} color={RED} soft size={56}>1 per hour</Chip>
        <Chip x={700} y={640} start={w(3, 'most')} color={OK} soft size={56}>most hours have 2</Chip>
      </Win>
      {/* A 5: the catch-ups */}
      <Win from={L[4]} to={INF}>
        <EqSplit x={160} y={300} size={80} color={RED} parts={[[W('5 catch-ups'), w(4, 'catch ups')], [W('≠ right angles'), w(4, 'right')]]} />
        {range(5).map((k) => {
          const s = w(4, 'five') + k * 6;
          return f >= s ? (
            <div key={k} style={{ opacity: ease(f, s, 8) }}>
              <Clock cx={330 + 300 * k} cy={540} r={90} t={CU(k + 1)} />
            </div>
          ) : null;
        })}
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ = 'Not counting 12:00 noon or 4:00 PM, how many times do the hands of the clock form a right angle?';
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L1 = at(scene, 1);
  return (
    <>
      <Chip x={700} y={150} start={0} color={GRN} size={64}>Your turn!</Chip>
      <Clock cx={400} cy={470} r={250} t={T10} />
      <EqSplit x={700} y={290} size={84} parts={[[W('12:00 noon'), w(0, 'noon')], [W('→ 4:00 PM'), w(0, 'four')]]} />
      <Win from={L1} to={INF}>
        <div style={{ position: 'absolute', left: 700, top: 440, width: 1160, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
          Not counting {mk(w(1, 'noon'), '12:00 noon or 4:00 PM')}, how many times do the hands of the clock form a {mk(w(1, 'right'), 'right angle')}?
        </div>
      </Win>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 270, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4 }}>
      {VQ}
    </div>
    <Clock cx={1150} cy={700} r={110} t={T10} />
    <Countdown scene={scene} seconds={5} x={1600} y={570} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L3 = at(scene, 3), L4 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const ext = lin(useCurrentFrame(), w(0, 'times'), w(0, 'twenty', 0, 14), 0, 1320);
  const BY = 700;
  const tickAt = range(7).map((k) => (k === 0 ? w(1, 'ninety') : w(2, 'one', 1, 4 * (k - 1))));
  const litAt = range(7).map((k) => (k === 0 ? w(1, 'ninety', 0, 6) : w(2, 'six', 1, 4 * (k - 1))));
  return (
    <>
      <Clock cx={290} cy={430} r={210} t={240} />
      <Chip x={290} y={665} center start={w(0, 'four')} color={VIO} soft size={52}>4:00 PM</Chip>
      <EqSplit x={720} y={160} parts={[[T`4 \times 330`, w(0, 'four', 1)], [T`= 1320^{\circ}`, w(0, 'thousand')]]} />
      <EqSplit x={720} y={240} parts={[[T`1320 - {}`, w(1, 'first')], [T`90`, w(1, 'ninety')], [T`= 1230`, w(1, 'thousand')]]} />
      <EqSplit x={720} y={320} parts={[[T`6 \times 180`, w(2, 'six')], [T`= 1080`, w(2, 'thousand')]]} />
      <Chip x={720} y={415} start={w(2, 'seventh')} color={RED} soft size={52}>1 more 180: too much</Chip>
      <EqSplit x={1380} y={450} size={72} end={L4} parts={[[T`1 + 6 = \ ?`, L3]]} />
      <EqSplit x={1380} y={450} size={72} lastColor={OK} parts={[[T`1 + 6 = 7`, L4]]} />
      <GainBar y={BY} max={1320} first={90} step={180} extent={ext} ticks={tickAt} lit={litAt} start={w(0, 'times')} grey={[1170, w(2, 'too')]}
        labels={[[1320, '1320°', w(0, 'thousand')]]} />
      <Confetti x={1720} y={260} start={end} seed={5} />
      <Badge x={1720} y={260} value="7" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={w(0, 'find')} end={L1} size={76} weight={900}>Find how often the moment repeats</Label>
      <Label x={960} y={380} start={w(0, 'count')} end={L1} size={68} weight={800} color={GRN}>→ count the repeats in your time span</Label>
      <Label x={960} y={260} start={w(1, 'check')} end={L2 + 400} size={76} weight={900} color={VIO}>Check each end:</Label>
      <Label x={960} y={380} start={w(1, 'is')} end={L2 + 400} size={68} weight={800}>Is it included? Does it really happen there?</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Go corner hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-catch': SolCatch,
  'sol1-pair': SolPair,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 10:00 clock and a loose set-square. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Count the', <span key="u" style={{ color: RED }}>Corners</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <Clock cx={260} cy={270} r={215} t={T10} />
      <SetSquare x={485} y={400} size={180} start={-60} />
    </div>
  </ThumbFrame>
);

export type { Scene };
