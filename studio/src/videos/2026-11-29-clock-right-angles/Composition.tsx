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

export const SLUG = '2026-11-29-clock-right-angles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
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
/** Scene-relative frame of a spoken phrase in line i; `nth` picks a repeat, `skip` a word inside the phrase. */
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

// ---------- clock maths (t = minutes after 12:00, exact) ----------
const T3 = 180;
const T9 = 540;
const OFF = 180 / 11; // a quarter turn of gain, in minutes
const CU = (k: number) => (720 * k) / 11; // hands on top of each other in hour k
const OPP = (j: number) => (360 + 720 * j) / 11; // hands opposite (j = 5 is 6:00)
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const eas = (f: number, a: number, b: number, x0: number, x1: number) => lerp(x0, x1, ease(f, a, b - a));
const lin = (f: number, a: number, b: number, x0: number, x1: number) => interpolate(f, [a, b], [x0, x1], clamp);
const dip = (f: number, a: number) => interpolate(f, [a - 7, a, a + 7], [1, 0.12, 1], clamp);

const rad = (d: number) => (d * Math.PI) / 180;
const P = (a: number, rr: number): [number, number] => [rr * Math.sin(rad(a)), -rr * Math.cos(rad(a))];

type Sector = { a0: number; a1: number; color: string; rr?: number; o?: number };
type Arc = { a0: number; a1: number; color: string; rr: number; w?: number; head?: boolean };
const Clock: React.FC<{
  cx: number; cy: number; r: number; t: number; marker?: boolean; numerals?: boolean; hands?: boolean;
  sectors?: Sector[]; arcs?: Arc[]; ghost?: number; opacity?: number; grey?: boolean; straight?: number;
}> = ({ cx, cy, r, t, marker = false, numerals, hands = true, sectors = [], arcs = [], ghost, opacity = 1, grey = false, straight = 0 }) => {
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
  const mw = Math.max(r * 0.036, 4);
  return (
    <svg style={{ position: 'absolute', left: cx - R, top: cy - R, overflow: 'visible', opacity, filter: grey ? 'grayscale(1)' : undefined }} width={2 * R} height={2 * R} viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`}>
      <circle r={r} fill="#fff" stroke="#cfd4e2" strokeWidth={Math.max(r * 0.04, 3)} />
      {sectors.map((sc, i) => {
        const rr = sc.rr ?? r * 0.9;
        const [x0, y0] = P(sc.a0, rr);
        const [x1, y1] = P(sc.a1, rr);
        return <path key={i} d={`M0 0 L${x0} ${y0} A${rr} ${rr} 0 ${sc.a1 - sc.a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`} fill={sc.color} fillOpacity={sc.o ?? 0.2} />;
      })}
      {straight > 0 && (() => {
        const [x0, y0] = P(am, r * 0.97);
        const [x1, y1] = P(am + 180, r * 0.97);
        return <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={AMB} strokeOpacity={0.55 * straight} strokeWidth={Math.max(r * 0.09, 6)} strokeLinecap="round" />;
      })()}
      {range(12).map((i) => {
        const [x0, y0] = P(i * 30, r * (nums ? 0.92 : 0.82));
        const [x1, y1] = P(i * 30, r * 0.97);
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#9aa3b5" strokeWidth={Math.max(r * 0.025, 2)} strokeLinecap="round" />;
      })}
      {nums && range(12).map((i) => {
        const [x, y] = P(i * 30, r * 0.76);
        return <text key={i} x={x} y={y} fontSize={48} fontWeight={800} textAnchor="middle" dominantBaseline="central" fill={INK} style={{ fontFamily: 'inherit' }}>{i === 0 ? 12 : i}</text>;
      })}
      {marker && <path d={`M0 0 L${ux} ${uy} L${ux + vx} ${uy + vy} L${vx} ${vy} Z`} fill="rgba(33,196,93,0.38)" stroke={OK} strokeWidth={Math.max(r * 0.03, 3)} strokeLinejoin="round" />}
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
      {ghost !== undefined && (() => {
        const [gx, gy] = P(ghost, r * (nums ? 0.6 : 0.8));
        return <line x1={0} y1={0} x2={gx} y2={gy} stroke={VIO} strokeOpacity={0.55} strokeWidth={mw} strokeDasharray={`${mw * 2} ${mw * 1.6}`} strokeLinecap="round" />;
      })()}
      {hands && (
        <>
          <line x1={hbx} y1={hby} x2={hx} y2={hy} stroke={INK} strokeWidth={hw} strokeLinecap="round" />
          <line x1={mbx} y1={mby} x2={mx} y2={my} stroke={VIO} strokeWidth={mw} strokeLinecap="round" />
          <circle r={Math.max(r * 0.05, 5)} fill={INK} />
        </>
      )}
    </svg>
  );
};

// ---------- building blocks (text never under 48 px) ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX; nodes are plain text (size * 0.78). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
const CHOICES = ['10', '11', '12', '22', '24'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      The hands of a clock form {mk(m1, 'a right angle at 3:00')}. {mk(m2, 'After 3:00')}, {mk(m3, 'up to and including 9:00')}, how many more times do they form a right angle?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; gap?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, gap = 30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- gain bar (sol2 and the variant) ----------
const BX0 = 720;
const BX1 = 1840;
const GainBar: React.FC<{ y: number; max?: number; step: number; extent: number; ticks: number[]; lit?: number[]; start: number; end?: number; labels?: [number, string, number][]; grey?: [number, number] }> = ({
  y, max = 1980, step, extent, ticks, lit = [], start, end = INF, labels = [], grey,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (d: number) => BX0 + (d / max) * (BX1 - BX0);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: BX0, top: y - 11, width: Math.max(0, px(extent) - BX0), height: 22, borderRadius: 11, background: VIO, opacity: 0.85 }} />
      {grey && f >= grey[1] && <div style={{ position: 'absolute', left: px(grey[0]), top: y - 11, width: px(max) - px(grey[0]), height: 22, borderRadius: 11, background: '#cfd4e2' }} />}
      {ticks.map((tf, k) => {
        const d = (k + 1) * step;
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
        <Label key={i} x={Math.min(px(d), 1740)} y={y + 36} start={s} size={52} weight={900}>{txt}</Label>
      ))}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (p: string, nth = 0) => wf(scene, 0, p, 0, 0, nth);
  const glow = ease(f, w('square'), 14);
  const q = w('how');
  return (
    <>
      <Clock cx={560} cy={480} r={300} t={T3} sectors={[{ a0: 0, a1: 90, color: OK, rr: 215, o: 0.3 * glow }]} />
      <Chip x={960} y={230} start={0} color={VIO} soft size={54}>Kai's clock</Chip>
      <Label x={960} y={335} center={false} start={w('three')} size={96} weight={900}>3:00</Label>
      <div style={{ position: 'absolute', left: 1380 - 110, top: 400, width: 220, height: 220, borderRadius: '50%', background: VIO, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 150, fontWeight: 900, transform: `scale(${pop(f, q)})`, opacity: ease(f, q, 6), boxShadow: '0 16px 40px rgba(123,97,255,0.35)' }}>?</div>
      <EqSplit x={1380} y={650} center size={88} parts={[[W('by'), w('by')], [W('9:00?'), w('nine')]]} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const w = (i: number, p: string) => wf(scene, i, p);
  const pulses = [w(3, 'ten'), w(3, 'eleven'), w(3, 'twelve'), w(3, 'twenty two'), w(3, 'twenty four')];
  return (
    <>
      <Clock cx={lerp(560, 330, k)} cy={lerp(480, 420, k)} r={lerp(300, 200, k)} t={T3} />
      <QCard x={680} y={140} w={1180} m1={w(1, 'right angle')} m2={w(2, 'after')} m3={w(2, 'up to')} />
      <ChoiceRow x={330} y={690} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const nin = w(0, 'ninety');
  const on = f >= nin;
  return (
    <>
      <Clock cx={330} cy={420} r={200} t={T3}
        sectors={on ? [{ a0: 0, a1: 90, color: VIO, rr: 150, o: 0.2 * ease(f, nin, 12) }] : []}
        arcs={on ? [{ a0: 0, a1: 90, color: VIO, rr: 118, w: 7 }] : []} />
      <Label x={520} y={205} center={false} start={nin} size={72} weight={900} color={VIO}>90°</Label>
      <Label x={700} y={140} center={false} start={0} size={56} weight={900} color={C.muted}>What we know</Label>
      <EqSplit x={700} y={235} parts={[[W('Right angle = hands'), w(0, 'right')], [W('90° apart'), nin]]} size={72} />
      <EqSplit x={700} y={365} parts={[[W('AFTER 3:00 →'), w(1, 'after')], [<span key="g" style={{ color: C.muted, textDecoration: 'line-through', textDecorationThickness: 6 }}>3:00 is out</span>, w(1, 'itself')]]} size={72} />
      <EqSplit x={700} y={490} parts={[[W('INCLUDING 9:00 →'), w(1, 'including')]]} size={72} />
      <EqSplit x={700} y={575} parts={[[W('a right angle at 9:00 would count'), w(1, 'a')]]} size={72} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={520} size={52} gap={24} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: catch-ups ----------
const SolCatch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const CU3 = CU(3);
  let t = T3;
  if (f < L2) t = eas(f, w(0, 'catches'), w(0, 'catches') + 40, T3, CU3);
  else if (f < L3) t = f < L2 + 18 ? eas(f, L2, L2 + 14, CU3, T3) : lin(f, L2 + 22, L2 + 172, T3, 240);
  else t = eas(f, L3, L3 + 34, 240, CU3);
  const ah = t / 2;
  const wedge = f >= L2 + 20 && f < L3 ? [{ a0: 90, a1: Math.max(90, ah), color: VIO, rr: 150, o: 0.3 }] : [];
  const hrs = [3, 4, 5, 6, 7, 8];
  const smallAt = [w(2, 'sixteen'), w(3, 'four'), w(3, 'five'), w(3, 'six'), w(3, 'seven'), w(3, 'eight')];
  return (
    <>
      <Clock cx={420} cy={450} r={260} t={t} sectors={wedge} />
      <Chip x={700} y={400} start={w(0, 'hand', 1)} end={L2 + 10} color={AMB} size={60}>catch-up!</Chip>
      <Label x={420} y={725} start={w(2, 'sixteen')} size={68} weight={900}>≈ 3:16</Label>
      <Label x={1000} y={250} center={false} start={w(2, 'sixteen')} size={52} color={C.muted}>one catch-up each hour</Label>
      {hrs.map((h, k) => (
        <div key={h}>
          {f >= smallAt[k] && (
            <div style={{ opacity: ease(f, smallAt[k], 8) }}>
              <Clock cx={1070 + 140 * k} cy={400} r={62} t={CU(h)} />
              <Label x={1070 + 140 * k} y={478} start={smallAt[k]} size={56} weight={900}>{h}</Label>
            </div>
          )}
        </div>
      ))}
      <EqSplit x={1000} y={600} size={76} parts={[[W('6 catch-ups before'), w(3, 'six', 1)], [W('9:00'), w(3, 'nine')]]} />
    </>
  );
};

// ---------- solution 1: pairs around one catch-up ----------
const SolPair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const CU3 = CU(3);
  const T332 = T3 + 2 * OFF; // 3:32.73
  let t = CU3;
  let marker = false;
  let op = 1;
  if (f < L2) {
    t = eas(f, w(1, 'before'), w(1, 'quarter') + 5, CU3, T3);
    marker = f >= w(1, 'behind');
  } else if (f < L3) {
    t = lin(f, L2 + 6, L2 + 84, T3, T332);
    marker = f >= w(2, 'ahead');
  } else if (f < L4) {
    t = T332; marker = true;
  } else if (f < L5) {
    t = eas(f, L4 + 10, L4 + 60, T332, T3);
    marker = f >= L4 + 62;
  } else {
    const jump = L5 + 14;
    op = dip(f, jump);
    t = f < jump ? T3 : f < L5 + 104 ? CU(8) : lin(f, L5 + 104, L5 + 134, CU(8), T9);
    marker = f < jump - 4 || f >= L5 + 134;
  }
  const TX0 = 900, TXC = 1350, TX1 = 1800, TY = 400;
  const lineP = ease(f, w(3, 'gains'), 20);
  const showTl = f >= w(3, 'gains');
  return (
    <>
      <Clock cx={400} cy={400} r={240} t={t} marker={marker} opacity={op} />
      <Chip x={400} y={665} center start={w(1, 'quarter')} end={L2} color={OK} soft size={56}>¼ turn behind</Chip>
      <Chip x={400} y={665} center start={w(2, 'quarter')} end={L3} color={OK} soft size={56}>¼ turn ahead</Chip>
      {showTl && (
        <>
          <div style={{ position: 'absolute', left: TX0, top: TY - 4, width: (TX1 - TX0) * lineP, height: 8, borderRadius: 4, background: MET }} />
          <div style={{ position: 'absolute', left: TXC - 20, top: TY - 20, width: 40, height: 40, borderRadius: '50%', background: VIO, opacity: lineP }} />
          <Corner x={TX0} y={TY} start={w(3, 'right')} o={f >= L5 ? 0.35 : 1} />
          <Corner x={TX1} y={TY} start={w(3, 'angles')} />
          {f >= w(3, 'same') && (
            <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(3, 'same'), 10) }} width={1920} height={600}>
              <path d={`M${TX0} ${TY - 50} v-24 h${TXC - TX0} v24`} fill="none" stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
              <path d={`M${TXC} ${TY - 50} v-24 h${TX1 - TXC} v24`} fill="none" stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
            </svg>
          )}
          <Chip x={TXC} y={TY - 200} center start={w(3, 'time')} color={AMB} size={56}>same time</Chip>
          <Label x={TX0} y={TY + 56} start={w(3, 'right')} end={L4} size={52} color={C.muted}>corner</Label>
          <Label x={TX1} y={TY + 56} start={w(3, 'angles')} end={w(5, 'nine')} size={52} color={C.muted}>corner</Label>
          <Label x={TXC} y={TY + 56} start={w(3, 'catch up')} end={w(4, 'sixteen')} size={52} color={C.muted}>catch-up</Label>
          <Label x={TXC} y={TY + 56} start={w(4, 'sixteen')} end={L5} size={60} weight={900}>≈ 3:16</Label>
          <Label x={TX0} y={TY + 56} start={w(4, 'three', 1)} end={L5} size={60} weight={900} color={OK}>3:00</Label>
          <Flash x={TX0} y={TY} start={w(4, 'three', 1)} />
          <Label x={TXC} y={TY + 56} start={w(5, 'forty four')} size={60} weight={900}>≈ 8:44</Label>
          <Label x={TX1} y={TY + 56} start={w(5, 'nine')} size={60} weight={900} color={OK}>9:00</Label>
          <Flash x={TX1} y={TY} start={w(5, 'nine')} />
        </>
      )}
    </>
  );
};

// ---------- solution 1: count ----------
const GX = (k: number) => 270 + k * 270;
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const outAt = w(1, 'out');
  return (
    <>
      {range(6).map((k) => {
        const h = k + 3;
        const s = w(0, 'catch ups') + k * 4;
        const p0 = 46 + k * 12;
        return (
          <div key={k}>
            {f >= s && (
              <>
                <div style={{ opacity: ease(f, s, 8) }}><Clock cx={GX(k)} cy={175} r={56} t={CU(h)} /></div>
                {f >= p0 && (
                  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={400}>
                    <path d={`M${GX(k)} 232 L${GX(k) - 62} 270 M${GX(k)} 232 L${GX(k) + 62} 270`} stroke="#cfd4e2" strokeWidth={5} fill="none" opacity={ease(f, p0, 8)} />
                  </svg>
                )}
                {f >= p0 && <div style={{ opacity: ease(f, p0, 8) }}><Clock cx={GX(k) - 62} cy={312} r={42} t={CU(h) - OFF} marker grey={k === 0 && f >= outAt} opacity={k === 0 && f >= outAt ? 0.6 : 1} /></div>}
                {f >= p0 + 5 && <div style={{ opacity: ease(f, p0 + 5, 8) }}><Clock cx={GX(k) + 62} cy={312} r={42} t={CU(h) + OFF} marker /></div>}
              </>
            )}
          </div>
        );
      })}
      <Label x={GX(0) - 62} y={358} start={w(0, 'three')} size={48} weight={900}>3:00</Label>
      <Label x={GX(5) + 62} y={358} start={w(0, 'nine')} size={48} weight={900}>9:00</Label>
      <Strike x={GX(0) - 62 - 50} y={308} w={100} start={outAt} color={C.muted} />
      <Chip x={GX(0) - 62} y={448} center start={w(1, 'after')} color={C.muted} soft size={52}>AFTER 3</Chip>
      {f >= w(0, 'from') && (
        <div style={{ position: 'absolute', left: GX(0) - 110, top: 436, width: (GX(5) + 110) - (GX(0) - 110), height: 12, borderRadius: 6, background: AMB, opacity: ease(f, w(0, 'from'), 12) }} />
      )}
      <EqSplit x={945} y={455} center size={72} parts={[[W('3:00'), w(0, 'three')], [W('→ 9:00'), w(0, 'nine')]]} color={C.ink} />
      <EqSplit x={160} y={548} parts={[[T`6 \times 2 = {}`, w(0, 'six', 1)], [T`12`, w(0, 'twelve')]]} size={72} />
      <EqSplit x={160} y={645} parts={[[T`12 - {}`, w(1, 'take')], [T`1`, w(1, 'one')], [T`= 11`, L3]]} size={72} lastColor={OK} />
      <ChoiceRow x={160} y={755} size={52} greenAt={L3} gap={26} />
      <Confetti x={1600} y={620} start={end} seed={11} />
      <Badge x={1600} y={640} value="11" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: degrees ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 6), L7 = at(scene, 7), L8 = at(scene, 8), L9 = at(scene, 9);
  const CX = 280, CY = 430, RR = 200;
  let t = T3;
  let op = 1;
  if (f < L2) t = eas(f, w(0, 'pulls'), w(0, 'pulls') + 60, T3, 215);
  else if (f < L4) { op = dip(f, L2 + 8); t = f < L2 + 8 ? 215 : lin(f, L2 + 30, L2 + 170, T3, 240); }
  else if (f < L8) { op = dip(f, L4 + 8); t = f < L4 + 8 ? 240 : T3; }
  else { const j = w(8, 'on'); op = dip(f, j); t = f < j ? T3 : T9; }
  const ah = (t / 2) % 360, am = (6 * t) % 360;
  const ahead = (am - ah + 360) % 360;
  const showArc = f < L2 && ahead > 8 && ahead < 180;
  const ghostOn = f >= w(3, 'ahead') && f < L6;
  const arcs: Arc[] = [];
  if (showArc) arcs.push({ a0: ah, a1: ah + ahead, color: AMB, rr: RR + 26, w: 9, head: true });
  if (f >= w(3, 'ninety') && f < w(3, 'ahead')) arcs.push({ a0: 0, a1: 90, color: VIO, rr: 118, w: 7 });
  if (ghostOn) arcs.push({ a0: 0, a1: 180, color: AMB, rr: RR + 26, w: 9, head: true });
  const marker = f >= w(8, 'nine') && f >= L8;
  // gain bar: ticks every 180 degrees, 11 of them
  const ext = f < L6 ? 1080 : lin(f, w(6, 'thousand'), w(6, 'thousand') + 42, 1080, 1980);
  const tickAt = range(11).map((k) => (k === 0 ? w(4, 'one') : k < 6 ? w(4, 'another') + 4 * (k - 1) : w(6, 'thousand') + 4 + Math.round(((k - 5) / 5) * 40)));
  const litAt = range(11).map((k) => w(7, 'is') + 4 * k);
  const BY = 700;
  return (
    <>
      <Clock cx={CX} cy={CY} r={RR} t={t} opacity={op} arcs={arcs} ghost={ghostOn ? (ah + 90) % 360 : undefined} marker={marker} />
      <Chip x={CX} y={665} center start={w(3, 'ninety')} end={L6} color={VIO} soft size={52}>90° behind</Chip>
      <Label x={535} y={485} center={false} start={w(3, 'one')} end={L6} size={64} weight={900} color={AMB}>+180°</Label>
      <Chip x={CX} y={665} center start={w(8, 'nine')} color={OK} size={56}>9:00</Chip>
      {/* L2-L5: the facts */}
      <Win from={L2} to={L6}>
        <EqSplit x={720} y={165} parts={[[W('minute hand:'), w(1, 'minute')], [T`360^{\circ}`, w(1, 'three')], [W('per hour'), w(1, 'degrees')]]} />
        <EqSplit x={720} y={255} parts={[[W('hour hand:'), w(1, 'hour', 1)], [T`30^{\circ}`, w(1, 'thirty')], [W('per hour'), w(1, 'thirty', 0, 10)]]} />
        <EqSplit x={720} y={355} parts={[[T`360 - {}`, w(2, 'three')], [T`30`, w(2, 'thirty')], [T`= 330^{\circ}`, w(2, 'three', 1)], [W('gained per hour'), w(2, 'degrees')]]} lastColor={C.ink} />
      </Win>
      <Win from={L6} to={L9}>
        <EqSplit x={720} y={165} parts={[[T`3 \to`, w(6, 'three')], [T`9`, w(6, 'nine')], [T`: 6`, w(6, 'six')], [W('hours'), w(6, 'hours')]]} />
        <EqSplit x={720} y={255} parts={[[T`6 \times {}`, w(6, 'six', 1)], [T`330`, w(6, 'three', 1)], [T`= 1980^{\circ}`, w(6, 'thousand')]]} />
      </Win>
      <Win from={L7} to={L9}>
        <EqSplit x={720} y={355} size={72} parts={[[T`1980`, w(7, 'one')], [T`\div`, w(7, 'divided')], [T`180`, w(7, 'one', 1)], [T`= 11`, w(7, 'eleven')]]} lastColor={OK} />
      </Win>
      <Chip x={720} y={470} start={w(8, 'left')} end={L9} color={OK} soft size={56}>no remainder</Chip>
      <GainBar y={BY} step={180} extent={ext} ticks={tickAt} lit={litAt} start={L5}
        labels={[[180, '180', w(4, 'one')], [1980, '1980°', w(6, 'thousand')]]} />
      {[['ahead', w(5, 'ahead')], ['behind', w(5, 'behind')], ['ahead', w(5, 'ahead', 1)]].map(([txt, st], k) => (
        <Label key={k} x={BX0 + ((k + 1) * 180 / 1980) * (BX1 - BX0)} y={[545, 490, 435][k]} start={st as number} end={L6} size={48} weight={800} color={C.muted}>{txt}</Label>
      ))}
      <Flash x={BX1} y={BY} start={w(8, 'last')} color={AMB} size={70} />
      <Chip x={720} y={200} start={L9} color={VIO} size={60}>When to use it</Chip>
      <Chip x={720} y={310} start={w(9, 'messy')} color={OK} size={60}>messy moments, equal gaps</Chip>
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

const HX = (j: number) => 150 + j * 236; // hour strip cell x
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L = range(8).map((i) => at(scene, i));
  const hours = [3, 4, 5, 6, 7, 8, 9];
  const numAt = [w(2, 'three', 1), w(3, 'four') , w(3, 'four') + 6, w(3, 'four') + 12, w(3, 'four') + 18, w(2, 'eight'), w(3, 'nine')];
  const dotAt = (j: number, d: number): number => {
    if (j === 0) return w(2, 'one');
    if (j === 5) return w(2, 'one', 1);
    if (j === 6) return w(3, 'one');
    return w(3, 'give') + (j - 1) * 8 + d * 4;
  };
  const dotCount = (j: number) => (j >= 1 && j <= 4 ? 2 : 1);
  const faceDots = (n: number, start: number, col: string) =>
    range(n).map((k) => {
      const [dx, dy] = P((n === 22 ? 90 : 0) + (k * 360) / n, 238);
      const s = start + k * 1.2;
      return f >= s ? <div key={k} style={{ position: 'absolute', left: 430 + dx - 12, top: 500 + dy - 12, width: 24, height: 24, borderRadius: '50%', background: col, transform: `scale(${Math.min(1, pop(f, s))})` }} /> : null;
    });
  return (
    <>
      <Card x={60} y={225} w={1800} h={545} start={0} />
      <TabChip x={700} y={130} letter="C" val="12" start={0} wins={[[0, L[4]]]} strikeAt={w(3, 'eleven')} />
      <TabChip x={940} y={130} letter="A" val="10" start={L[4]} wins={[[L[4], L[5]]]} />
      <TabChip x={1180} y={130} letter="D" val="22" start={L[5]} wins={[[L[5], L[6]], [L[7], INF]]} />
      <TabChip x={1420} y={130} letter="E" val="24" start={L[6]} wins={[[L[6], INF]]} strikeAt={w(7, 'twenty four')} />

      {/* C 12 */}
      <Win from={0} to={L[2]}>
        <Clock cx={330} cy={470} r={175} t={T3} marker numerals />
        <Chip x={330} y={660} center start={w(0, 'count')} color={RED} size={52}>counted</Chip>
        <EqSplit x={640} y={300} size={80} color={RED} parts={[[W('12 ='), w(0, 'twelve')], [W('counting 3:00 too'), w(0, 'count')]]} />
        <Chip x={640} y={430} start={w(0, 'after')} color={OK} soft size={56}>AFTER 3:00</Chip>
        <Chip x={1280} y={430} start={w(1, 'two')} end={INF} color={RED} soft size={56}>2 per hour</Chip>
      </Win>
      <EqSplit x={lin(f, L[2], L[2] + 14, 640, 1100)} y={lin(f, L[2], L[2] + 14, 580, 640)} end={L[4]} parts={[[T`6`, w(1, 'six')], [W('hours'), w(1, 'hours')], [T`{}\times 2 = 12`, w(1, 'two', 1)]]} />
      <Strike x={1100} y={680} w={420} start={w(3, 'eleven')} end={L[4]} />
      {/* the hour strip */}
      <Win from={L[2]} to={L[4]}>
        {hours.map((h, j) => (
          <div key={h} style={{ position: 'absolute', left: HX(j), top: 290, width: 220, height: 110, boxSizing: 'border-box', borderRadius: 22, background: '#f1f3f9', border: '5px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: INK }}>
            <span style={{ opacity: f >= numAt[j] ? ease(f, numAt[j], 8) : 0 }}>{h}</span>
          </div>
        ))}
        {hours.map((_, j) => range(dotCount(j)).map((d) => {
          const s = dotAt(j, d);
          const cx = HX(j) + 110 + (dotCount(j) === 2 ? (d === 0 ? -34 : 34) : 0);
          return f >= s ? <div key={`${j}-${d}`} style={{ position: 'absolute', left: cx - 20, top: 430, width: 40, height: 40, borderRadius: '50%', background: OK, transform: `scale(${Math.min(1, pop(f, s))})` }} /> : null;
        }))}
        <Label x={HX(0) + 110} y={490} start={w(2, 'one')} size={64} weight={900}>1</Label>
        <Label x={HX(5) + 110} y={490} start={w(2, 'one', 1)} size={64} weight={900}>1</Label>
        <Label x={HX(6) + 110} y={490} start={w(3, 'one')} size={64} weight={900}>1</Label>
        {f >= w(3, 'eight') && (
          <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, w(3, 'eight'), 10) }} width={1920} height={700}>
            <path d={`M${HX(1) + 10} 495 v18 h${HX(4) + 200 - HX(1)} v-18`} fill="none" stroke={AMB} strokeWidth={7} strokeLinejoin="round" />
          </svg>
        )}
        <Label x={(HX(1) + HX(4) + 220) / 2} y={520} start={w(3, 'eight')} size={64} weight={900} color={AMB}>8</Label>
        <EqSplit x={150} y={640} size={76} lastColor={OK}
          parts={[[T`1`, w(3, 'one', 1)], [T`{}+ 8`, w(3, 'eight', 1)], [T`{}+ 1`, w(3, 'one', 2)], [T`{}+ 1`, w(3, 'one', 3)], [T`= 11`, w(3, 'eleven')]]} />
      </Win>
      {/* A 10 */}
      <Win from={L[4]} to={L[5]}>
        <EqSplit x={120} y={300} size={80} color={RED} parts={[[T`10 =`, w(4, 'ten')], [W('leaving out'), w(4, 'leave')], [W('9:00'), w(4, 'nine')]]} />
        <Clock cx={1350} cy={465} r={175} numerals t={T9} marker={f >= w(4, 'right')} opacity={ease(f, w(4, 'hands'), 8)} />
        <Chip x={1350} y={655} center start={w(4, 'included')} color={OK} size={56}>included ✓</Chip>
      </Win>
      {/* D 22 */}
      <Win from={L[5]} to={L[7]}>
        <Clock cx={430} cy={500} r={200} t={0} hands={false} sectors={f >= w(5, 'six') ? [{ a0: 90, a1: 270, color: VIO, rr: 190, o: 0.28 * ease(f, w(5, 'six'), 14) }] : []} />
        {f < L[6] && faceDots(22, w(5, 'twenty two'), RED)}
        {f >= L[6] && faceDots(24, w(6, 'twenty four'), RED)}
        <EqSplit x={860} y={290} size={76} parts={[[W('22 counts every right angle'), w(5, 'twenty two')]]} end={L[6]} />
        <EqSplit x={860} y={385} size={76} parts={[[W('in all'), w(5, 'all')], [W('12 hours'), w(5, 'twelve')]]} end={L[6]} />
        <EqSplit x={860} y={510} size={76} parts={[[W('we want:'), w(5, 'we')], [W('6 hours'), w(5, 'six')]]} end={L[6]} />
        <EqSplit x={860} y={610} size={76} parts={[[W('3 →'), w(5, 'three')], [W('9'), w(5, 'nine')]]} end={L[6]} />
        <Chip x={860} y={290} start={w(6, 'two')} color={RED} soft size={56}>2 per hour</Chip>
        <EqSplit x={860} y={430} size={80} parts={[[T`2 \times {}`, w(6, 'two')], [T`12`, w(6, 'twelve')], [T`= 24`, w(6, 'twelve', 0, 14)]]} />
      </Win>
      {/* L8: 12 hours, 11 catch-ups */}
      <Win from={L[7]} to={INF}>
        <EqSplit x={160} y={300} size={80} parts={[[T`12`, w(7, 'twelve')], [W('hours →'), w(7, 'hours')], [T`11`, w(7, 'eleven')], [W('catch-ups'), w(7, 'eleven', 0, 6)]]} />
        <EqSplit x={160} y={430} size={80} parts={[[T`11 \times 2 = {}`, w(7, 'eleven', 1)], [T`22`, w(7, 'twenty two')]]} lastColor={RED} />
        <Chip x={160} y={580} start={w(7, 'not')} color={RED} soft size={56}>not 24</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  return (
    <>
      <Chip x={700} y={150} start={0} color={GRN} size={64}>Your turn!</Chip>
      <Clock cx={400} cy={470} r={250} t={360} straight={ease(f, w(0, 'straight'), 12)} />
      <Label x={400} y={735} start={w(0, 'six')} size={72} weight={900}>6:00</Label>
      <Label x={700} y={300} center={false} start={w(0, 'opposite')} end={L2} size={64} weight={900} color={VIO}>opposite directions</Label>
      <Chip x={700} y={420} start={w(0, 'straight')} end={L2} color={AMB} soft size={64}>one straight line</Chip>
      <Win from={L2} to={INF}>
        <div style={{ position: 'absolute', left: 780, top: 270, width: 1080, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 700, lineHeight: 1.4 }}>
          {mk(w(1, 'after'), 'After 6:00')}, {mk(w(1, 'up'), 'up to and including 12:00 midnight')}: how many more times do the hands point in opposite directions?
        </div>
      </Win>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 260, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 54, fontWeight: 700, lineHeight: 1.4 }}>
      After 6:00, up to and including 12:00 midnight: how many more times do the hands point in opposite directions?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const end = lineEnd(scene, 6);
  const jump = w(4, 'midnight');
  const t = f < jump ? 360 : 720;
  const op = f >= L5 && f < L6 ? dip(f, jump) : 1;
  const BY = 700;
  const turnAt = range(5).map((k) => w(3, 'only') + 4 * k);
  return (
    <>
      <Clock cx={290} cy={430} r={210} t={t} opacity={f < L5 ? 1 : op} straight={f < L5 ? 1 : 0} />
      <Chip x={290} y={665} center start={w(0, 'one', 1)} end={L5} color={VIO} soft size={52}>180° behind</Chip>
      <Chip x={380} y={665} center start={w(4, 'together')} end={INF} color={RED} size={52}>together, NOT opposite</Chip>
      <Label x={1250} y={200} start={w(4, 'midnight')} end={L6} size={64} weight={900} color={C.muted}>midnight</Label>
      <Win from={0} to={L5}>
        <EqSplit x={720} y={165} parts={[[W('opposite ='), w(0, 'opposite')], [T`180^{\circ}`, w(0, 'one')], [W('apart'), w(0, 'apart')]]} />
        <EqSplit x={720} y={260} parts={[[W('each new opposite:'), w(1, 'gain')], [T`+360^{\circ}`, w(1, 'three')]]} />
        <EqSplit x={720} y={355} parts={[[T`6 \times {}`, w(2, 'six', 1)], [T`330`, w(2, 'three')], [T`= 1980^{\circ}`, w(2, 'one')]]} />
        <EqSplit x={720} y={455} size={80} parts={[[T`1980`, w(3, 'one')], [T`\div 360`, w(3, 'three')], [T`= 5\tfrac{1}{2}`, w(3, 'five')]]} />
        <GainBar y={BY} step={360} extent={1980} ticks={turnAt} lit={turnAt} start={w(2, 'one')} grey={[1800, w(3, 'half')]}
          labels={[[1980, '1980°', w(2, 'one')]]} />
      </Win>
      {range(5).map((k) => {
        const s = w(5, 'after') + 24 + k * 12;
        return f >= s && f < INF ? (
          <div key={k} style={{ opacity: ease(f, s, 8) }}>
            <Clock cx={790 + 230 * k} cy={330} r={90} t={OPP(6 + k)} straight={1} />
          </div>
        ) : null;
      })}
      <Chip x={1250} y={580} center start={end - 8} color={OK} size={120}>5 times</Chip>
      <Confetti x={1250} y={640} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, nth = 0, off = 0) => wf(scene, i, p, 0, off, nth);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={w(0, 'find')} end={L2} size={76} weight={900}>Find how often the moment repeats</Label>
      <Label x={960} y={380} start={w(0, 'count')} end={L2} size={68} weight={800} color={GRN}>→ count the repeats in your time span</Label>
      <Label x={960} y={260} start={w(1, 'check')} end={L3 + 400} size={76} weight={900} color={VIO}>Check each end:</Label>
      <Label x={960} y={380} start={w(1, 'is')} end={L3 + 400} size={68} weight={800}>Is it included? Does it really happen there?</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Keep ticking!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 3:00 clock with its square corner. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Square', <span key="u" style={{ color: RED }}>Corners?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <Clock cx={330} cy={290} r={240} t={T3} marker arcs={[{ a0: 105, a1: 262, color: 'rgba(123,97,255,0.45)', rr: 268, w: 14, head: true }]} />
      <div style={{ position: 'absolute', left: 0, width: 660, top: 560, textAlign: 'center', fontSize: 64, fontWeight: 900, color: 'rgba(123,97,255,0.55)' }}>→ 9:00</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
