import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-first-right-angle-after-five';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // minute hand
const VIO = C.violet; // hour hand
const OK = C.green;
const RED = C.red;
const AMB = C.amber;
const TA = 120 / 11; // the answer
const TV = 240 / 11; // the variant's answer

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

const W = (t: string, color?: string) => <span style={{ fontSize: 52, fontWeight: 800, color }}>{t}</span>;

// ---------- layout ----------
const CX = 380; // solution-scene clock
const CY = 366;
const CS = 0.66;
const RX = 820; // right column
const P = (cx: number, cy: number, s: number, r: number, deg: number) => ({ x: cx + s * r * Math.sin((deg * Math.PI) / 180), y: cy - s * r * Math.cos((deg * Math.PI) / 180) });

// ---------- the clock (clock coordinates: centre 0,0, radius 300, angles clockwise from the 12) ----------
const pt = (r: number, deg: number) => ({ x: r * Math.sin((deg * Math.PI) / 180), y: -r * Math.cos((deg * Math.PI) / 180) });
const sector = (a1: number, a2: number, r: number) => {
  const size = (((a2 - a1) % 360) + 360) % 360;
  if (size < 0.5) return '';
  const p1 = pt(r, a1);
  const p2 = pt(r, a2);
  return `M0 0 L${p1.x} ${p1.y} A${r} ${r} 0 ${size > 180 ? 1 : 0} 1 ${p2.x} ${p2.y} Z`;
};
const arcPath = (a1: number, a2: number, r: number) => {
  const p1 = pt(r, a1);
  const p2 = pt(r, a2);
  return `M${p1.x} ${p1.y} A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${p2.x} ${p2.y}`;
};
/** Arrow head at angle `deg` on a circle of radius r, pointing clockwise. */
const Head: React.FC<{ r: number; deg: number; color: string; w?: number }> = ({ r, deg, color, w = 12 }) => {
  const a = (deg * Math.PI) / 180;
  const tip = pt(r, deg);
  const tx = Math.cos(a), ty = Math.sin(a); // tangent
  const nx = -ty, ny = tx; // normal
  const b1 = { x: tip.x - 40 * tx + 24 * nx, y: tip.y - 40 * ty + 24 * ny };
  const b2 = { x: tip.x - 40 * tx - 24 * nx, y: tip.y - 40 * ty - 24 * ny };
  return <path d={`M${b1.x} ${b1.y} L${tip.x} ${tip.y} L${b2.x} ${b2.y}`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
};

/** The clock face + hands, in clock coordinates. t = minutes after hr:00 (both hands driven by t). */
const ClockG: React.FC<{ hr: number; t: number; mini?: boolean; glow?: Record<number, number>; only?: 'm' | 'h' }> = ({ hr, t, mini = false, glow = {}, only }) => {
  const m = 6 * t;
  const h = 30 * hr + t / 2;
  const mp = pt(205, m);
  const hp = pt(140, h);
  const k = mini ? 1.7 : 1;
  return (
    <>
      <circle r={300} fill="#fff" stroke="#b9bfce" strokeWidth={8} />
      {!mini && Array.from({ length: 60 }, (_, i) => {
        const a = pt(298, i * 6), b = pt(i % 5 === 0 ? 270 : 288, i * 6);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={i % 5 === 0 ? '#8d9ab3' : '#c4c9d6'} strokeWidth={i % 5 === 0 ? 7 : 3} strokeLinecap="round" />;
      })}
      {mini && Array.from({ length: 12 }, (_, i) => {
        const a = pt(298, i * 30), b = pt(250, i * 30);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#8d9ab3" strokeWidth={14} strokeLinecap="round" />;
      })}
      {only !== 'm' && <line x1={0} y1={0} x2={hp.x} y2={hp.y} stroke={VIO} strokeWidth={18 * k} strokeLinecap="round" />}
      {only !== 'h' && <line x1={0} y1={0} x2={mp.x} y2={mp.y} stroke={GRN} strokeWidth={12 * k} strokeLinecap="round" />}
      <circle r={18 * (mini ? 1.4 : 1)} fill={C.ink} />
      {!mini && Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const p = pt(232, n * 30);
        const g = glow[n] ?? 0;
        return (
          <g key={n}>
            {g > 0.02 && <circle cx={p.x} cy={p.y} r={40} fill={AMB} opacity={0.35 * g} stroke={AMB} strokeWidth={5} />}
            <text x={p.x} y={p.y} fontSize={56} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={g > 0.5 ? '#b36b00' : C.ink} stroke="#fff" strokeWidth={9} paintOrder="stroke">{n}</text>
          </g>
        );
      })}
    </>
  );
};

const Clock: React.FC<{ cx: number; cy: number; s: number; hr?: number; t?: number; mini?: boolean; opacity?: number; glow?: Record<number, number>; only?: 'm' | 'h'; children?: React.ReactNode }> = ({
  cx, cy, s, hr = 5, t = 0, mini = false, opacity = 1, glow = {}, only, children,
}) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, opacity }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <ClockG hr={hr} t={t} mini={mini} glow={glow} only={only} />
      {children}
    </g>
  </svg>
);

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

// ---------- question card and choice row ----------
/** Before its cue a key word already has Mark's bold weight and padding, so the line never shifts. */
const mk = (f: number, on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : f <= on ? <span style={{ padding: '0 4px', fontWeight: 800 }}>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; start?: number }> = ({ x = RX, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 10) }}>
      How many minutes after {mk(f, m1, '5:00')} do the hands of a clock {mk(f, m2, 'first')} form a {mk(f, m3, 'right angle')}?
    </div>
  );
};
const CHS = [T`9\dfrac{3}{13}`, T`10\dfrac{10}{11}`, T`16\dfrac{4}{11}`, T`27\dfrac{3}{11}`, T`43\dfrac{7}{11}`];
const ChoiceRow: React.FC<{ x: number; y: number; pulses?: number[]; greenAt?: number; start?: number; end?: number; reds?: number[] }> = ({ x, y, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 10) }}>
      {CHS.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '14px 24px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 56, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};
const EX = 700; // equation column of sol1-solve
const CHY = 664; // choice row in clock scenes

// ---------- figure helpers ----------
/** Right-angle square at the hub between the two hands of hr:00 + t (clock coordinates). */
const Corner: React.FC<{ t: number; opacity: number; hr?: number; r?: number }> = ({ t, opacity, hr = 5, r = 60 }) => {
  if (opacity < 0.01) return null;
  const u = pt(r, 6 * t), v = pt(r, 30 * hr + t / 2);
  return <path d={`M0 0 L${u.x} ${u.y} L${u.x + v.x} ${u.y + v.y} L${v.x} ${v.y} Z`} fill={OK} fillOpacity={0.35} stroke={OK} strokeWidth={8} opacity={opacity} />;
};
/** n (may be fractional) 30° steps, clockwise from the 12. */
const Steps: React.FC<{ n: number; opacity?: number }> = ({ n, opacity = 1 }) => (
  <g opacity={opacity}>
    {Array.from({ length: Math.ceil(n) }, (_, i) => (
      <path key={i} d={sector(i * 30, (i + 1) * 30, 185)} fill={VIO} fillOpacity={i % 2 ? 0.34 : 0.2} stroke={VIO} strokeWidth={4} opacity={Math.min(1, n - i)} />
    ))}
  </g>
);
/** A separate square corner (not on the dial). */
const RightAngle: React.FC<{ x: number; y: number; start: number; dash?: boolean; k?: number }> = ({ x, y, start, dash = false, k = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, start, 10) }} width={1920} height={1080} viewBox="0 0 1920 1080">
      <g transform={`translate(${x} ${y}) scale(${k})`} stroke={VIO} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 -100 L0 0 L100 0" strokeWidth={12} strokeDasharray={dash ? '18 18' : undefined} />
        {!dash && <path d="M0 -36 L36 -36 L36 0" strokeWidth={8} />}
      </g>
    </svg>
  );
};
const BX = 860, BW = 960;
/** Bar for the clockwise lead of the hour hand: full width = `from` degrees, filled to `lead`, a mark at 90. */
const LeadBar: React.FC<{ y: number; from: number; lead: number; name: string; start: number; end?: number; fromAt: number; markAt: number; markText?: string; gainAt?: number; gain?: string }> = ({
  y, from, lead, name, start, end = INF, fromAt, markAt, markText = '', gainAt = INF, gain,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const px = (d: number) => BX + (d / from) * BW;
  const txt: React.CSSProperties = { position: 'absolute', fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap', lineHeight: 1.1 };
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <div style={{ position: 'absolute', left: BX, top: y, width: BW, height: 44, borderRadius: 10, background: '#e3e6ee' }} />
      <div style={{ position: 'absolute', left: BX, top: y, width: px(lead) - BX, height: 44, borderRadius: 10, background: VIO }} />
      <div style={{ ...txt, left: BX, top: y - 64, color: VIO }}>{name}</div>
      <div style={{ ...txt, left: BX + BW, top: y - 64, transform: 'translateX(-100%)', color: VIO, opacity: ease(f, fromAt, 8) }}>{from}°</div>
      <div style={{ opacity: ease(f, markAt, 8) }}>
        <div style={{ position: 'absolute', left: px(90) - 4, top: y - 14, width: 8, height: 72, borderRadius: 4, background: C.ink }} />
        <div style={{ ...txt, left: px(90) + (gain ? 6 : 0), top: y + 64, transform: `translateX(${gain ? -100 : -50}%)` }}>90°{markText}</div>
      </div>
      {gain && (
        <div style={{ opacity: ease(f, gainAt, 8) }}>
          <div style={{ position: 'absolute', left: px(90) + 10, top: y + 54, width: px(from) - px(90) - 10, height: 18, boxSizing: 'border-box', border: `6px solid ${GRN}`, borderTop: 'none' }} />
          <div style={{ ...txt, left: (px(90) + px(from)) / 2 + 20, top: y + 78, transform: 'translateX(-50%)', color: GRN }}>{gain}</div>
        </div>
      )}
    </div>
  );
};
const Start: React.FC<{ hr?: number; start?: number; end?: number }> = ({ hr = 5, start = 0, end }) => (
  <Chip x={CX} y={568} center start={start} end={end} color={GRN} soft size={48}>{hr}:00</Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const strike = wf(scene, 0, 'strikes');
  const sq = wf(scene, 0, 'square corner');
  return (
    <>
      <Clock cx={960} cy={450} s={1}>
        {[0, 12, 24].map((d) => {
          const p = Math.min(1, Math.max(0, (f - strike - d) / 26));
          return p > 0 && p < 1 && <circle key={d} r={306 + 44 * p} fill="none" stroke={AMB} strokeWidth={10} opacity={1 - p} />;
        })}
      </Clock>
      <RightAngle x={1420} y={500} start={sq} dash k={1.5} />
      <Label x={1530} y={345} start={sq} size={110} weight={900} color={VIO}>?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = ['nine', 'ten', 'sixteen', 'twenty-seven', 'forty-three'].map((p) => wf(scene, 3, p));
  return (
    <>
      <Clock cx={960 - (960 - CX) * k} cy={450 - (450 - CY) * k} s={1 - (1 - CS) * k} />
      <QCard w={1060} sz={50} m1={wf(scene, 1, 'five')} m2={wf(scene, 2, 'first')} m3={wf(scene, 2, 'right angle')} />
      <Start start={wf(scene, 1, 'five')} />
      <ChoiceRow x={200} y={CHY} start={4} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={CX} cy={CY} s={CS} />
    <Start />
    <QCard w={1060} sz={50} m1={0} m2={0} m3={0} />
    <RightAngle x={RX + 20} y={490} start={wf(scene, 0, 'right angle')} />
    <EqSplit x={RX + 170} y={405} size={60} parts={[[W('right angle ='), wf(scene, 0, 'right angle')], [T`90^\circ`, wf(scene, 0, 'ninety')], [W('apart'), wf(scene, 0, 'apart')]]} />
    <Label x={RX + 170} y={545} start={wf(scene, 1, 'the very first')} center={false} size={54}>the <span style={{ color: VIO }}>FIRST</span> time after 5:00</Label>
    <ChoiceRow x={200} y={CHY} start={0} />
  </>
);

// ---------- pause card ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={250} cy={390} s={0.55} />
    <QCard x={470} y={190} w={880} sz={56} />
    <ChoiceRow x={60} y={CHY} />
    <Countdown scene={scene} seconds={5} x={1600} y={490} tick={TICK} />
  </>
);

// ---------- solution 1: the two hands ----------
const SolHands: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const w = (i: number, p: string, sk = 0, off = 0) => wf(scene, i, p, sk, off);
  const a0 = w(0, 'clockwise');
  const sweep = 82 * ease(f, a0, 34);
  const l0 = P(CX, CY, CS, 340, 0);
  const one = w(2, 'one number'), five = w(2, 'five of');
  const n = f < one ? 0 : ease(f, one, 14) + 4 * ease(f, five, 32);
  const run = 60 * ease(f, w(3, 'goes'), 50);
  const runH = 60 * ease(f, w(3, 'moves'), 30);
  const D4 = L4 + 14; // the 150° row stays 2 s
  const dialOp = ease(f, D4, 10) * (1 - ease(f, L5 - 7, 7));
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} glow={{ 5: ease(f, wf(scene, 1, 'the five', 1), 8) * (1 - ease(f, L3, 8)) }}>
        {n > 0 && <Steps n={n} opacity={1 - 0.55 * ease(f, L4, 12)} />}
        {f >= a0 && f < L2 && (
          <g opacity={1 - ease(f, L2 - 7, 7)}>
            <path d={arcPath(2, 2 + sweep, 335)} stroke={GRN} strokeWidth={14} fill="none" strokeLinecap="round" />
            <Head r={335} deg={2 + sweep} color={GRN} w={14} />
          </g>
        )}
      </Clock>
      <Start />
      <Label x={RX} y={170} start={a0} end={L2} center={false} size={58}>angles from the 12, clockwise</Label>
      <Label x={l0.x} y={l0.y - 29} start={w(1, 'zero')} end={L3} size={48} color={GRN} weight={900}>0°</Label>
      {/* L2 */}
      <EqSplit x={RX} y={190} end={L3} parts={[[W('minute hand at', GRN), w(1, 'minute')], [T`0^\circ`, w(1, 'zero')]]} />
      <EqSplit x={RX} y={310} end={L3} parts={[[W('hour hand', VIO), w(1, 'hour')], [W('on the 5'), w(1, 'on')]]} />
      {/* L3 */}
      <EqSplit x={RX} y={190} end={D4} parts={[[W('one number to the next ='), one], [T`30^\circ`, w(2, 'thirty')]]} />
      <EqSplit x={RX} y={310} size={72} end={D4} parts={[[T`5 \times 30^\circ`, five], [T`= 150^\circ`, w(2, 'one hundred fifty')]]} />
      {/* L4: one hand per dial, 60 minutes */}
      {f >= D4 && f < L5 && (
        <>
          <Clock cx={1080} cy={350} s={0.55} t={run} only="m" opacity={dialOp}>
            {run > 1 && <path d={arcPath(0, Math.min(359.9, 6 * run), 335)} stroke={GRN} strokeWidth={18} fill="none" strokeLinecap="round" />}
          </Clock>
          <Clock cx={1580} cy={350} s={0.55} t={runH} only="h" opacity={dialOp}>
            {runH > 1 && <path d={arcPath(150, 150 + runH / 2, 335)} stroke={VIO} strokeWidth={18} fill="none" strokeLinecap="round" />}
          </Clock>
        </>
      )}
      <Label x={1330} y={125} start={D4} end={L5} size={54} weight={900}>60 min</Label>
      <Label x={1080} y={570} start={w(3, 'all')} end={L5} size={54} color={GRN} weight={900}>full turn</Label>
      <Label x={1580} y={570} start={w(3, 'just one')} end={L5} size={54} color={VIO} weight={900}>one number</Label>
      {/* L5 */}
      <EqSplit x={RX} y={190} end={w(5, 'minute hand')} parts={[[W('minute:', GRN), w(4, 'minute')], [T`360^\circ \div 60 =`, w(4, 'turns')], [T`6^\circ`, w(4, 'six')], [W('per min'), w(4, 'per')]]} />
      <EqSplit x={RX} y={320} end={w(5, 'minute hand')} parts={[[W('hour:', VIO), w(4, 'hour')], [T`30^\circ \div 60 =`, w(4, 'only')], [T`\dfrac{1}{2}`, w(4, 'one')], [W('° per min'), w(4, 'two')]]} />
      {/* L6 */}
      <Label x={RX} y={130} start={w(5, 'after')} center={false} size={54} color={C.muted}>after t minutes</Label>
      <EqSplit x={RX} y={230} size={72} parts={[[W('minute:', GRN), w(5, 'minute hand')], [T`6t`, w(5, 'six')]]} />
      <EqSplit x={RX} y={345} size={72} parts={[[W('hour:', VIO), w(5, 'hour')], [T`150`, w(5, 'one hundred fifty')], [T`{}+ \dfrac{t}{2}`, w(5, 'plus')]]} />
    </>
  );
};

// ---------- solution 1: solve ----------
const SolSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L3 = w(2, 'hour'); // the lead rows stay until the equation starts
  const creep = w(0, 'faster');
  const t = 4 * ease(f, creep, 60);
  const lead = 150 - 60 * ease(f, w(1, 'the lead'), w(1, 'ninety') - w(1, 'the lead'));
  const g = w(6, 'ten');
  const lb = P(CX, CY, CS, 345, 88);
  const wedge = ease(f, w(0, 'one hundred fifty'), 12) * (1 - ease(f, L3 - 7, 7));
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} t={t}>
        <path d={sector(6 * t, 150 + t / 2, 185)} fill={VIO} opacity={0.3 * wedge} />
      </Clock>
      <Start end={creep} />
      <Label x={lb.x + 8} y={lb.y - 32} start={w(0, 'one hundred fifty')} end={L3} center={false} size={54} color={VIO} weight={900}>lead</Label>
      <EqSplit x={RX} y={140} size={64} end={L3} parts={[[W('hour hand starts', VIO), w(0, 'hour')], [T`150^\circ`, w(0, 'one hundred fifty')], [W('ahead'), w(0, 'ahead')]]} />
      <EqSplit x={RX} y={240} end={L3} parts={[[W('minute hand is faster', GRN), w(0, 'minute')], [W('→ the lead shrinks'), w(0, 'so')]]} />
      <LeadBar y={450} from={150} lead={lead} name="lead" start={w(1, 'on')} end={L3} fromAt={w(1, 'one hundred fifty')} markAt={w(1, 'ninety')} markText={f >= w(1, "that's") ? ' = first right angle' : ''} />
      <EqSplit x={EX} y={100} parts={[[W('hour hand', VIO), w(2, 'hour')], [W('='), w(2, 'ninety')], [W('minute hand', GRN), w(2, 'ninety')], [T`{}+ 90^\circ`, w(2, 'ninety')]]} />
      <EqSplit x={EX} y={182} size={60} parts={[[T`6t`, w(3, 'six')], [T`{}+ 90`, w(3, 'plus')], [T`= 150`, w(3, 'equals')], [T`{}+ \dfrac{t}{2}`, w(3, 'plus', 0, 0, 1)]]} />
      <EqSplit x={EX} y={324} size={60} parts={[[T`6t - \dfrac{t}{2} = 150 - 90`, w(4, 'take', 0, 6)], [W('→'), w(4, 'eleven')], [T`5\dfrac{1}{2}\,t = \dfrac{11t}{2}`, w(4, 'eleven')], [T`= 60`, w(4, 'equals')]]} />
      <Box x={EX} y={482} w={240} h={170} start={w(5, 'two')} color={GRN} />
      <EqSplit x={EX + 120} y={498} size={56} center color={GRN} parts={[[T`\times \dfrac{2}{11}`, w(5, 'two')]]} />
      <Box x={1110} y={482} w={580} h={170} start={w(5, 'comes')} color={OK} />
      <EqSplit x={1400} y={498} size={56} center parts={[[T`10\dfrac{10}{11}`, g], [W('minutes', OK), w(6, 'minutes')]]} color={OK} />
      <ChoiceRow x={200} y={CHY} greenAt={g} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- solution 1: check ----------
const CK = 890;
const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const go = w(1, 'check');
  const t = TA * ease(f, go + 10, 80);
  const b2 = w(1, 'a bit'), b5 = w(2, 'same');
  const l2 = P(CX, CY, CS, 365, 63), l5 = P(CX, CY, CS, 365, 153);
  const bit = (deg: number, s: number) => f >= s && <path d={arcPath(deg, deg + TA / 2, 335)} stroke={AMB} strokeWidth={26} fill="none" opacity={ease(f, s, 8)} />;
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} t={t} glow={{ 2: ease(f, w(1, 'two'), 10), 5: ease(f, w(2, 'five'), 10) }}>
        {bit(60, b2)}
        {bit(150, b5)}
        <Corner t={TA} opacity={ease(f, w(2, 'ninety'), 10)} />
      </Clock>
      <Start end={go} />
      <Label x={l2.x + 14} y={l2.y - 40} start={b2} center={false} size={50} color={AMB} weight={900}>a bit past</Label>
      <Label x={l5.x + 14} y={l5.y - 30} start={b5} center={false} size={50} color={AMB} weight={900}>same bit past</Label>
      <EqSplit x={CK} y={130} size={64} parts={[[T`\dfrac{120}{11}`, w(0, 'one hundred twenty')], [W('→'), w(0, 'eleven', 0, 0, 1)], [T`11 \times 10 = 110`, w(0, 'eleven', 0, 0, 1)]]} />
      <EqSplit x={CK} y={300} size={64} parts={[[T`120 - 110 = 10`, w(0, 'and ten')], [W('left over'), w(0, 'left')]]} />
      <Chip x={CK} y={400} start={w(1, 'just')} color={GRN} soft size={52}>just before 5:11</Chip>
      <EqSplit x={CK + 60} y={510} size={64} color={OK} parts={[[W('3 numbers:'), w(2, 'three')], [T`3 \times 30^\circ`, w(2, 'three')], [T`= 90^\circ`, w(2, 'ninety')]]} />
      <ChoiceRow x={200} y={CHY} greenAt={0} />
    </>
  );
};

// ---------- solution 2: the gap ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const t = TA * ease(f, L4 + 10, 90);
  const lb = P(CX, CY, CS, 345, 88);
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} t={t}>
        <path d={sector(6 * t, 150 + t / 2, 185)} fill={VIO} opacity={0.3 * ease(f, w(0, 'gap'), 12)} />
        <Corner t={TA} opacity={ease(f, L4 + 96, 10)} />
      </Clock>
      <Start end={L4 + 10} />
      <Label x={lb.x + 8} y={lb.y - 32} start={w(0, 'gap')} center={false} size={54} color={VIO} weight={900}>gap</Label>
      <EqSplit x={RX} y={120} size={60} end={L5} parts={[[T`6 - \dfrac{1}{2}`, w(1, 'six')], [T`= 5\dfrac{1}{2} = \dfrac{11}{2}`, w(1, 'eleven')], [W('° gained per min'), w(1, 'degrees')]]} />
      <EqSplit x={RX} y={275} size={60} end={L5} parts={[[T`150`, w(2, 'one hundred fifty')], [T`{}- 90`, w(2, 'ninety')], [T`= 60`, w(2, 'sixty')], [W('degrees to gain'), w(2, 'degrees')]]} />
      <EqSplit x={RX} y={375} size={60} end={L5} lastColor={OK} parts={[[T`60`, w(3, 'sixty')], [T`{}\div \dfrac{11}{2} =`, w(3, 'divided')], [T`\dfrac{120}{11}`, w(3, 'one hundred twenty')]]} />
      <Chip x={1330} y={395} start={w(3, 'same')} end={L5} color={OK} size={52}>✓ same answer</Chip>
      <LeadBar y={635} from={150} lead={150 - 5.5 * t} name="gap" start={L3} end={L5} fromAt={w(2, 'one hundred fifty')} markAt={w(2, 'ninety')} gainAt={w(2, 'sixty')} gain="gain 60°" />
      <Box x={RX + 60} y={230} w={900} h={300} start={L5 + 6} color={GRN} />
      <Label x={RX + 510} y={270} start={w(4, 'one hand')} size={72} weight={900} color={GRN}>Chasing hands?</Label>
      <Label x={RX + 510} y={390} start={w(4, 'gap')} size={76} weight={900}>Watch the gap</Label>
    </>
  );
};

// ---------- traps (2 x 2 cards) ----------
const KX = { A: 45, C: 970, D: 45, E: 970 };
const KY = { A: 122, C: 122, D: 480, E: 480 };
const KW = 905, KH = 346;
type K = keyof typeof KX;
const Letter: React.FC<{ x: number; y: number; start: number; children: string }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 70, height: 70, borderRadius: '50%', background: RED, color: '#fff', fontSize: 50, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, start)})` }}>{children}</div>;
};
/** The wrong idea, struck out at `strike`. */
const Wrong: React.FC<{ strike: number; children: React.ReactNode }> = ({ strike, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', color: RED }}>
      {children}
      <span style={{ position: 'absolute', left: -6, top: '52%', height: 7, borderRadius: 4, background: RED, width: `calc(${ease(f, strike, 12) * 100}% + ${ease(f, strike, 12) * 12}px)` }} />
    </span>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const card = (k: K, i: number, parts: Part[]) => (
    <>
      <Box x={KX[k]} y={KY[k]} w={KW} h={KH} start={at(scene, i)} />
      <Letter x={KX[k] + 28} y={KY[k] + 54} start={at(scene, i) + 4}>{k}</Letter>
      <EqSplit x={KX[k] + 118} y={KY[k] + 26} size={56} parts={parts} />
    </>
  );
  const note = (k: K, row: 0 | 1, start: number, text: React.ReactNode, color = C.ink) => (
    <Label x={KX[k] + 34} y={KY[k] + (row ? 256 : 172)} start={start} center={false} size={52} color={color} weight={900}>{text}</Label>
  );
  const mini = (k: K, start: number, t: number, extra?: React.ReactNode) => f >= start && (
    <Clock cx={KX[k] + 762} cy={KY[k] + 140} s={0.34} mini t={t} opacity={ease(f, start, 10)}>{extra}</Clock>
  );
  const tag = (k: K, start: number, text: string, color: string) => (
    <Label x={KX[k] + 762} y={KY[k] + 268} start={start} size={50} color={color} weight={900}>{text}</Label>
  );
  const tc = 180 / 11, te = 480 / 11; // choices C and E, in minutes: 16 4/11 and 43 7/11
  const both = w(1, 'same way');
  return (
    <>
      {card('A', 0, [[T`9\dfrac{3}{13}`, w(0, 'nine')], [T`= 60 \div \dfrac{13}{2}`, w(0, 'sixty')]])}
      {note('A', 0, w(0, 'adds'), <Wrong strike={w(1, 'but')}>add the speeds</Wrong>)}
      {note('A', 1, w(1, 'subtract'), 'subtract the speeds', OK)}
      {mini('A', at(scene, 1), 0, f >= both && (
        <g opacity={ease(f, both, 10)}>
          <path d={arcPath(8, 75, 350)} stroke={GRN} strokeWidth={24} fill="none" strokeLinecap="round" />
          <Head r={350} deg={75} color={GRN} w={24} />
          <path d={arcPath(150, 190, 350)} stroke={VIO} strokeWidth={24} fill="none" strokeLinecap="round" />
          <Head r={350} deg={190} color={VIO} w={24} />
        </g>
      ))}
      {tag('A', both, 'same way', C.ink)}

      {card('C', 2, [[T`16\dfrac{4}{11}`, w(2, 'sixteen')], [T`= 90 \div \dfrac{11}{2}`, w(2, 'ninety')]])}
      {note('C', 0, w(3, 'gain'), <Wrong strike={w(3, 'but')}>gain 90°</Wrong>)}
      {note('C', 1, w(3, 'end'), <>END at 90°{f >= w(3, 'sixty') && ': gain 60°'}</>, OK)}
      {mini('C', w(3, 'makes'), tc, <path d={sector(6 * tc, 150 + tc / 2, 170)} fill={RED} opacity={0.35} />)}
      {tag('C', w(3, 'gap'), 'gap is 60°', RED)}

      {card('D', 4, [[T`27\dfrac{3}{11}`, w(4, 'twenty-seven')], [T`= 150 \div \dfrac{11}{2}`, w(4, 'one hundred fifty')]])}
      {note('D', 0, w(5, 'closes'), <Wrong strike={w(5, 'so')}>close the whole gap</Wrong>)}
      {note('D', 1, w(5, 'no corner'), 'no corner at all', RED)}
      {mini('D', w(5, 'hands'), 300 / 11)}
      {tag('D', w(5, 'overlap'), 'overlap', RED)}

      {card('E', 6, [[T`43\dfrac{7}{11}`, w(6, 'forty-three')]])}
      <Chip x={KX.E + 285} y={KY.E + 54} start={w(6, 'second')} color={RED} size={48}>the 2nd one</Chip>
      {note('E', 0, w(7, 'pulled'), 'minute hand 90° ahead', GRN)}
      {note('E', 1, w(7, 'we want'), <>we want the <span style={{ color: VIO }}>FIRST</span></>)}
      {mini('E', w(6, 'really'), te, <Corner t={te} opacity={ease(f, w(6, 'right'), 10)} r={85} />)}
    </>
  );
};

// ---------- variant ----------
const VQ = 'How many minutes after 7:00 do the hands first make a right angle?';
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={CX} cy={CY} s={CS} hr={7} />
    <Start hr={7} start={wf(scene, 0, 'seven')} />
    <Box x={RX} y={170} w={1060} h={210} start={at(scene, 1)} color={VIO} />
    <Label x={RX + 40} y={200} start={at(scene, 1)} center={false} w={980} size={56}>{VQ}</Label>
    <RightAngle x={RX + 480} y={560} start={wf(scene, 1, 'right')} k={1.2} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Clock cx={250} cy={390} s={0.55} hr={7} />
    <Box x={470} y={150} w={880} h={280} start={0} color={VIO} />
    <Label x={510} y={180} start={0} center={false} w={800} size={60}>{VQ}</Label>
    <RightAngle x={850} y={610} start={0} k={1.2} />
    <Countdown scene={scene} seconds={5} x={1600} y={490} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const ans = w(5, 'twenty-one');
  const go = ans - 30;
  const t = TV * ease(f, go, 75);
  const s0 = w(0, 'seven numbers');
  const n = f < s0 ? 0 : 7 * ease(f, s0, 60);
  const lead = 210 - 120 * ease(f, w(1, 'shrinks'), w(1, 'ninety') - w(1, 'shrinks'));
  return (
    <>
      <Clock cx={CX} cy={CY} s={CS} hr={7} t={t}>
        {n > 0 && <Steps n={n} opacity={1 - ease(f, go - 12, 12)} />}
        <Corner hr={7} t={TV} opacity={ease(f, go + 78, 10)} />
      </Clock>
      <Start hr={7} end={go} />
      <EqSplit x={RX} y={120} size={64} parts={[[T`7 \times 30^\circ`, s0], [T`= 210^\circ`, w(0, 'two hundred ten')], [W('ahead, clockwise', VIO), w(0, 'two hundred ten')]]} />
      <EqSplit x={RX} y={215} size={64} parts={[[T`210`, w(2, 'two hundred ten')], [T`{}- 90`, w(2, 'ninety')], [T`= 120`, w(2, 'one hundred twenty')], [W('degrees to gain'), w(2, 'degrees')]]} />
      <EqSplit x={RX} y={318} size={64} parts={[[T`120`, w(3, 'one hundred twenty')], [T`{}\div \dfrac{11}{2}`, w(3, 'by')]]} />
      <Box x={1240} y={308} w={580} h={174} start={at(scene, 4)} color={OK} />
      <EqSplit x={1530} y={322} size={56} center color={OK} parts={[[T`21\dfrac{9}{11}`, ans], [W('minutes', OK), w(5, 'minutes')]]} />
      <EqSplit x={RX} y={500} size={56} parts={[[T`\dfrac{240}{11}`, w(6, 'two hundred forty')], [W('→'), w(6, 'eleven', 0, 0, 1)], [T`11 \times 21`, w(6, 'eleven', 0, 0, 1)], [T`= 231,`, w(6, 'two hundred thirty-one')], [W('9 left over'), w(6, 'nine')]]} />
      <LeadBar y={690} from={210} lead={lead} name="lead" start={L2} end={at(scene, 6)} fromAt={L2} markAt={w(1, 'ninety')} gainAt={w(2, 'one hundred twenty')} gain="gain 120°" />
      <Chime start={lineEnd(scene, 5)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const w = (i: number, p: string) => wf(scene, i, p);
  const row: React.CSSProperties = { position: 'absolute', left: 0, width: 1920, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, fontSize: 68, fontWeight: 900 };
  const out = 1 - ease(f, L3 - 7, 7);
  return (
    <>
      <Box x={150} y={170} w={1620} h={240} start={w(0, 'find')} end={L3} color={GRN} />
      <div style={{ ...row, top: 245, opacity: out }}>
        <span style={{ color: GRN, opacity: ease(f, w(0, 'degrees'), 10) }}>degrees to gain</span>
        <span style={{ opacity: ease(f, w(0, 'gap'), 10) }}>= <span style={{ color: VIO }}>gap now</span> − <span style={{ color: OK }}>gap you want</span></span>
      </div>
      <Box x={150} y={460} w={1620} h={330} start={w(1, 'then')} end={L3} color={VIO} />
      <div style={{ ...row, top: 490, opacity: out * ease(f, w(1, 'divide'), 10) }}>
        <span>minutes = <span style={{ color: GRN }}>degrees to gain</span></span>
        <span style={{ opacity: ease(f, w(1, 'eleven'), 10) }}><Tex tex={T`\div \dfrac{11}{2}`} size={76} /></span>
      </div>
      <Label x={960} y={694} start={w(1, 'degrees')} end={L3} size={54} color={C.muted}>gains 11/2 degrees each minute</Label>
      {f >= L3 && (
        <Clock cx={960} cy={420} s={0.95} t={TA} opacity={ease(f, L3, 10)}>
          <Corner t={TA} opacity={ease(f, w(2, 'corner'), 10)} />
        </Clock>
      )}
      <Chip x={960} y={735} center start={w(2, 'just')} color={GRN} soft size={56}>just before 5:11</Chip>
      <SignOff start={w(2, 'have')} text="Have a great evening!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-hands': SolHands,
  'sol1-solve': SolSolve,
  'sol1-check': SolCheck,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 5:00 clock and the question. No wedge, no answer position.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Soon', 'to', <span key="a" style={{ color: RED }}>90°?</span>]}>
    <svg width={660} height={660} viewBox="-315 -315 630 630">
      <ClockG hr={5} t={0} />
    </svg>
  </ThumbFrame>
);
