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

export const SLUG = '2026-11-29-two-lamps-shadows';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary; // left lamp
const VIO = C.violet; // right lamp
const OK = C.green;
const RED = C.red;
const AMB = '#f5a524'; // light rays
const SHD = '#555555'; // shadows
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of a word in line i (words.json, whisper timing). */
const w1 = (s: Scene, i: number, tok: string, nth = 0, off = 0) => {
  let c = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === tok && c++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`token "${tok}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- geometry: units -> screen ----------
type G = { X0: number; Y0: number; k: number };
const sx = (g: G, x: number) => g.X0 + g.k * x;
const sy = (g: G, y: number) => g.Y0 - g.k * y;

// ---------- building blocks ----------
const Ov: React.FC<{ w?: number; h?: number; children: React.ReactNode }> = ({ w = 1920, h = 1080, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
    {children}
  </svg>
);

const EqSplit: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; scale?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF, scale = 1,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transformOrigin: center ? '50% 50%' : '0 50%', transform: `translateX(${center ? '-50%' : '0'}) scale(${scale})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.88, fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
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

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; unit: string; start: number; r?: number }> = ({ x, y, value, unit, start, r = 130 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: r === 130 ? 130 : 110, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: r === 130 ? 52 : 48, fontWeight: 800, lineHeight: 1.1 }}>{unit}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Straight line that draws itself from (x1,y1) to (x2,y2). */
const Ln: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; end?: number; dur?: number; color?: string; w?: number; dash?: string }> = ({
  x1, y1, x2, y2, start, end = INF, dur = 16, color = MET, w = 5, dash,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return (
    <Ov>
      <line x1={x1} y1={y1} x2={lerp(x1, x2, p)} y2={lerp(y1, y2, p)} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={1 - ease(f, end - 7, 7)} />
    </Ov>
  );
};

const Poly: React.FC<{ pts: [number, number][]; start: number; end?: number; fill: string; stroke?: string; sw?: number }> = ({ pts, start, end = INF, fill, stroke, sw = 4 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Ov>
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" opacity={ease(f, start, 12) * (1 - ease(f, end - 7, 7))} />
    </Ov>
  );
};

const Right: React.FC<{ x: number; y: number; start: number; end?: number; s?: number }> = ({ x, y, start, end = INF, s = 22 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <Ov>
      <path d={`M${x},${y - s} L${x + s},${y - s} L${x + s},${y}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={ease(f, start, 10)} />
    </Ov>
  );
};

/** Horizontal brace with a label (below by default). `pulse` = frames at which the label bounces. */
const HB: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number; color?: string; label?: React.ReactNode; size?: number; up?: boolean; pulse?: number[] }> = ({
  x1, x2, y, start, end = INF, color = C.ink, label, size = 48, up = false, pulse = [],
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const xe = lerp(x1, x2, p);
  const o = 1 - ease(f, end - 7, 7);
  const t = 12;
  const dir = up ? 1 : -1;
  const pl = pulse.reduce((a, s) => Math.max(a, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 22)))), 0);
  return (
    <>
      <Ov>
        <path d={`M${x1},${y + dir * t} L${x1},${y} L${xe},${y} M${xe},${y + dir * t} L${xe},${y}`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
      </Ov>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: up ? y - 10 : y + 8, transform: `translate(-50%, ${up ? '-100%' : '0'}) scale(${1 + 0.4 * pl})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, lineHeight: 1.2, color, opacity: ease(f, start + 6, 8) * o }}>{label}</div>
    </>
  );
};

/** Vertical brace; the label sits left or right of it. */
const VB: React.FC<{ x: number; y1: number; y2: number; start: number; end?: number; color?: string; label?: React.ReactNode; size?: number; side?: 'l' | 'r' }> = ({
  x, y1, y2, start, end = INF, color = C.ink, label, size = 48, side = 'l',
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const ye = lerp(y1, y2, p);
  const o = 1 - ease(f, end - 7, 7);
  const t = side === 'l' ? 12 : -12;
  return (
    <>
      <Ov>
        <path d={`M${x + t},${y1} L${x},${y1} L${x},${ye} M${x + t},${ye} L${x},${ye}`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
      </Ov>
      <div style={{ position: 'absolute', left: side === 'l' ? x - 14 : x + 14, top: (y1 + y2) / 2, transform: `translate(${side === 'l' ? '-100%' : '0'}, -50%)`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, lineHeight: 1.2, color, background: C.bg, borderRadius: 10, padding: '0 6px', opacity: ease(f, start + 6, 8) * o }}>{label}</div>
    </>
  );
};

const Arrow: React.FC<{ x1: number; x2: number; y: number; start: number; color: string; end?: number }> = ({ x1, x2, y, start, color, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const xe = lerp(x1, x2, p);
  const d = x2 > x1 ? 1 : -1;
  return (
    <Ov>
      <g opacity={1 - ease(f, end - 7, 7)}>
        <line x1={x1} y1={y} x2={xe} y2={y} stroke={color} strokeWidth={9} strokeLinecap="round" />
        <polygon points={`${xe + d * 6},${y} ${xe - d * 20},${y - 17} ${xe - d * 20},${y + 17}`} fill={color} opacity={p} />
      </g>
    </Ov>
  );
};

// ---------- the lamp figure ----------
const Person: React.FC<{ x: number; y: number; h: number; color: string }> = ({ x, y, h, color }) => {
  const r = Math.max(7, 0.13 * h);
  const neck = y - h + 2 * r;
  const hip = y - 0.4 * h;
  const sw = Math.max(4, 0.07 * h);
  return (
    <g stroke={color} strokeWidth={sw} strokeLinecap="round" fill="none">
      <circle cx={x} cy={y - h + r} r={r} fill={color} stroke="none" />
      <line x1={x} y1={neck} x2={x} y2={hip} />
      <line x1={x} y1={hip} x2={x - 0.13 * h} y2={y} />
      <line x1={x} y1={hip} x2={x + 0.13 * h} y2={y} />
      <line x1={x} y1={neck + 0.08 * h} x2={x - 0.17 * h} y2={hip - 0.04 * h} />
      <line x1={x} y1={neck + 0.08 * h} x2={x + 0.17 * h} y2={hip - 0.04 * h} />
    </g>
  );
};

type FigP = {
  g: G; w?: number; h?: number; gap: number; HL: number; HR: number; pd: number; ph: number; pcol?: string;
  opL?: number; opR?: number; glowL?: number; glowR?: number;
  rayL?: [number, number, number]; rayR?: [number, number, number]; shL?: number; shR?: number; post?: number;
};
/** Two lamp posts, a person between them, rays through the top of the head, shadows on the ground. Units: any (g.k px per unit). */
const Fig: React.FC<FigP> = ({ g, w = 1920, h = 1080, gap, HL, HR, pd, ph, pcol = '#e0527a', opL = 1, opR = 1, glowL = -99, glowR = -99, rayL, rayR, shL = INF, shR = INF, post = 16 }) => {
  const f = useCurrentFrame();
  const tipL = (pd * HL) / (HL - ph);
  const tipR = gap + ((pd - gap) * HR) / (HR - ph);
  const Y0 = g.Y0;
  const ray = (lampX: number, H: number, tip: number, t: [number, number, number] | undefined, op: number, key: string) => {
    if (!t) return null;
    const x1 = sx(g, lampX), y1 = sy(g, H), x2 = sx(g, tip), y2 = Y0;
    const dHead = Math.hypot(sx(g, pd) - x1, sy(g, ph) - y1);
    const dAll = Math.hypot(x2 - x1, y2 - y1);
    const p = interpolate(f, t, [0, dHead / dAll, 1], clamp);
    if (p <= 0) return null;
    const ex = lerp(x1, x2, p), ey = lerp(y1, y2, p);
    return (
      <g key={key} opacity={op}>
        <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={AMB} strokeWidth={16} opacity={0.2} strokeLinecap="round" />
        <line x1={x1} y1={y1} x2={ex} y2={ey} stroke={AMB} strokeWidth={5} strokeLinecap="round" />
      </g>
    );
  };
  const shadow = (tip: number, start: number, op: number, key: string) => {
    const e = ease(f, start, 16);
    if (e <= 0) return null;
    return <line key={key} x1={sx(g, pd)} y1={Y0} x2={lerp(sx(g, pd), sx(g, tip), e)} y2={Y0} stroke={SHD} strokeWidth={10} opacity={op} />;
  };
  const lamp = (x: number, H: number, tint: string, op: number, glow: number, key: string) => {
    const on = ease(f, glow, 12);
    return (
      <g key={key} opacity={op}>
        <circle cx={sx(g, x)} cy={sy(g, H)} r={72} fill="url(#lampglow)" opacity={on * 0.75} />
        <line x1={sx(g, x)} y1={Y0} x2={sx(g, x)} y2={sy(g, H)} stroke="#8b93a7" strokeWidth={post} strokeLinecap="round" />
        <rect x={sx(g, x) - 20} y={Y0 - 6} width={40} height={10} rx={4} fill="#8b93a7" />
        <circle cx={sx(g, x)} cy={sy(g, H)} r={19} fill={on > 0.4 ? '#fff3c4' : '#e4e7ef'} stroke={tint} strokeWidth={6} />
      </g>
    );
  };
  return (
    <Ov w={w} h={h}>
      <defs>
        <radialGradient id="lampglow">
          <stop offset="0" stopColor="#ffd25a" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffd25a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <line x1={sx(g, 0) - 60} y1={Y0} x2={sx(g, gap) + 60} y2={Y0} stroke="#aab2c4" strokeWidth={5} strokeLinecap="round" />
      {lamp(0, HL, GRN, opL, glowL, 'pl')}
      {lamp(gap, HR, VIO, opR, glowR, 'pr')}
      {shadow(tipL, shL, opL, 'sl')}
      {shadow(tipR, shR, opR, 'sr')}
      {ray(0, HL, tipL, rayL, opL, 'rl')}
      {ray(gap, HR, tipR, rayR, opR, 'rr')}
      <Person x={sx(g, pd)} y={Y0} h={g.k * ph} color={pcol} />
    </Ov>
  );
};

// ---------- the question and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m1b?: number; m2?: number; m2b?: number; m3?: number }> = ({ x = 60, y = 135, w, sz = 48, m1 = INF, m1b = INF, m2 = INF, m2b = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two lamp posts, {mk(m1, 'each 20 feet tall')}, stand {mk(m1b, '30 feet apart')}. Ava is {mk(m2, '5 feet tall')} and stands between them on the line joining their bases, {mk(m2b, '10 feet from one post')}. Each lamp gives her a shadow. What is the {mk(m3, 'total length of her two shadows')}, in feet?
    </div>
  );
};
const CH = ['5', '8', '10', '12', '15'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 54, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.14, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ fontSize: 48, fontWeight: 700, color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- fixed figures ----------
// Pre-pause figure: OFF-SCALE on purpose (verify.py): posts 620 tall, 900 apart, Ava 100 tall at x = 330.
const OFF = { gap: 900, HL: 620, HR: 620, pd: 330, ph: 100 };
const GQ: G = { X0: 110, Y0: 560, k: 0.55 }; // question / asked / pause layout
const GT: G = { X0: 140, Y0: 610, k: 22 }; // true scale, 22 px per foot (posts 20 ft, gap 30 ft, Ava 5 ft at 10 ft)
const TS = { gap: 30, HL: 20, HR: 20, pd: 10, ph: 5 };
const ROW0 = 10, ROWA = 84, ROWB = 158; // rows of braces below the ground line

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g: G = { X0: 532, Y0: 740, k: 0.95 };
  const lamps = w1(scene, 0, 'lamps');
  const shd = w1(scene, 0, 'shadows');
  const tL = (OFF.pd * OFF.HL) / (OFF.HL - OFF.ph), tR = OFF.gap + ((OFF.pd - OFF.gap) * OFF.HR) / (OFF.HR - OFF.ph);
  const q = w1(scene, 0, 'how');
  return (
    <>
      <Fig g={g} {...OFF} glowL={lamps} glowR={lamps} rayL={[lamps, lamps + 6, lamps + 22]} rayR={[lamps + 4, lamps + 10, lamps + 26]} shL={shd} shR={shd} />
      <HB x1={sx(g, OFF.pd)} x2={sx(g, tL)} y={g.Y0 + 14} start={q} color={GRN} size={64} label="?" />
      <HB x1={sx(g, tR)} x2={sx(g, OFF.pd)} y={g.Y0 + 14} start={q + 6} color={VIO} size={64} label="?" />
      <Chip x={1640} y={380} center start={w1(scene, 0, 'guess')} color={VIO} size={60}>Guess!</Chip>
    </>
  );
};

// ---------- question ----------
const gQ = (f: number): G => {
  const k = ease(f, 0, 26);
  return { X0: lerp(532, GQ.X0, k), Y0: lerp(740, GQ.Y0, k), k: lerp(0.95, GQ.k, k) };
};
const tipsOff = () => ({ tL: (OFF.pd * OFF.HL) / (OFF.HL - OFF.ph), tR: OFF.gap + ((OFF.pd - OFF.gap) * OFF.HR) / (OFF.HR - OFF.ph) });
const QFig: React.FC<{ g: G; labels?: boolean; l20?: number; l30?: number; l5?: number; l10?: number; l20b?: number; qAt?: number; pulse?: number[] }> = ({ g, l20 = INF, l30 = INF, l5 = INF, l10 = INF, l20b = INF, qAt = 0, pulse = [] }) => {
  const { tL, tR } = tipsOff();
  return (
    <>
      <Fig g={g} {...OFF} glowL={-99} glowR={-99} rayL={[-99, -90, -80]} rayR={[-99, -90, -80]} shL={-99} shR={-99} />
      <HB x1={sx(g, OFF.pd)} x2={sx(g, tL)} y={g.Y0 + ROW0 + 4} start={qAt} color={GRN} label="?" size={56} pulse={pulse} />
      <HB x1={sx(g, tR)} x2={sx(g, OFF.pd)} y={g.Y0 + ROW0 + 4} start={qAt} color={VIO} label="?" size={56} pulse={pulse} />
      <VB x={sx(g, 0) - 26} y1={g.Y0} y2={sy(g, OFF.HL)} start={l20} label="20" side="l" />
      <VB x={sx(g, OFF.gap) + 26} y1={g.Y0} y2={sy(g, OFF.HR)} start={l20} label="20" side="r" />
      <HB x1={sx(g, 0)} x2={sx(g, OFF.gap)} y={g.Y0 + ROWB} start={l30} label="30" />
      <VB x={sx(g, 205)} y1={g.Y0} y2={sy(g, OFF.ph)} start={l5} label="5" side="l" />
      <HB x1={sx(g, 0)} x2={sx(g, OFF.pd)} y={g.Y0 + ROWA} start={l10} label="10" color={GRN} />
      <HB x1={sx(g, OFF.pd)} x2={sx(g, OFF.gap)} y={g.Y0 + ROWA} start={l20b} label="20" color={VIO} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gQ(f);
  const pulses = [w1(scene, 4, 'five'), w1(scene, 4, 'eight'), w1(scene, 4, 'ten'), w1(scene, 4, 'twelve'), w1(scene, 4, 'fifteen')];
  return (
    <>
      <QFig g={g} l20={w1(scene, 1, 'twenty')} l30={w1(scene, 1, 'thirty')} l5={w1(scene, 2, 'five')} l10={w1(scene, 2, 'ten')} pulse={[w1(scene, 3, 'total'), w1(scene, 3, 'shadows')]} />
      <QCard x={770} y={130} w={1110} m1={w1(scene, 1, 'each')} m1b={w1(scene, 1, 'thirty')} m2={w1(scene, 2, 'five')} m2b={w1(scene, 2, 'ten')} m3={w1(scene, 3, 'total')} />
      <ChoiceRow x={770} y={615} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const g = GQ;
  const { tL, tR } = tipsOff();
  void tL; void tR;
  const ay = sy(g, 0) - 44;
  return (
    <>
      <QFig g={g} qAt={-99} l20={-99} l30={-99} l5={INF} l10={-99} l20b={w1(scene, 1, 'twenty')} />
      <Arrow x1={sx(g, OFF.pd) + 6} x2={sx(g, OFF.pd) + 96} y={ay} start={w1(scene, 0, 'away')} color={GRN} />
      <Arrow x1={sx(g, OFF.pd) - 6} x2={sx(g, OFF.pd) - 96} y={ay} start={w1(scene, 0, 'away', 0, 8)} color={VIO} />
      <Label x={770} y={140} center={false} size={60} weight={900} start={0}>What we know</Label>
      <Label x={770} y={235} center={false} size={50} start={w1(scene, 0, 'each')}>Each lamp throws her shadow away from it</Label>
      <Label x={770} y={335} center={false} size={50} start={w1(scene, 1, 'ten')}>Left post: <span style={{ color: GRN }}>10 ft</span> from Ava</Label>
      <Label x={770} y={425} center={false} size={50} start={w1(scene, 1, 'twenty')}>Right post: <span style={{ color: VIO }}>20 ft</span> from Ava</Label>
      <Label x={770} y={555} center={false} size={56} weight={900} start={w1(scene, 1, 'add')}>Goal: left shadow + right shadow</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1290} />
    <ChoiceRow x={60} y={600} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: left lamp ----------
const gT = GT;
const TSF: React.FC<{ opL?: number; opR?: number; rayL?: [number, number, number]; rayR?: [number, number, number]; shL?: number; shR?: number; pd?: number }> = ({ opL = 1, opR = 1, rayL, rayR, shL, shR, pd = TS.pd }) => (
  <Fig g={gT} {...TS} pd={pd} glowL={-99} glowR={-99} opL={opL} opR={opR} rayL={rayL} rayR={rayR} shL={shL} shR={shR} />
);
const PX = 900; // right panel x
const tipLt = (TS.pd * TS.HL) / (TS.HL - TS.ph); // 40/3 ft
const tipRt = TS.gap + ((TS.pd - TS.gap) * TS.HR) / (TS.HR - TS.ph); // 10/3 ft

const Sol1Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gT;
  const dim = w1(scene, 0, 'starting');
  const opR = 1 - 0.8 * ease(f, dim, 16);
  const rayT: [number, number, number] = [w1(scene, 1, 'from'), w1(scene, 1, 'head'), w1(scene, 1, 'ground')];
  const bigAt = w1(scene, 2, 'tall'), smallAt = w1(scene, 2, 'tiny'), sameAt = w1(scene, 2, 'same');
  const B: [number, number] = [sx(g, 0), g.Y0], Tp: [number, number] = [sx(g, 0), sy(g, 20)], Tip: [number, number] = [sx(g, tipLt), g.Y0];
  const F0: [number, number] = [sx(g, 10), g.Y0], Hd: [number, number] = [sx(g, 10), sy(g, 5)];
  const sc = 1 + 3 * ease(f, sameAt, 24);
  const ghostO = ease(f, sameAt - 2, 8) * (1 - ease(f, at(scene, 3) - 10, 10));
  return (
    <>
      <TSF opR={opR} rayL={rayT} shL={rayT[2]} />
      <Poly pts={[B, Tp, Tip]} start={bigAt} fill="rgba(12,194,129,0.13)" stroke={GRN} sw={3} />
      <Poly pts={[F0, Hd, Tip]} start={smallAt} fill="rgba(12,194,129,0.45)" />
      <Right x={B[0]} y={B[1]} start={w1(scene, 2, 'right')} />
      <Right x={F0[0]} y={F0[1]} start={smallAt} s={16} />
      {ghostO > 0 && (
        <Ov>
          <g opacity={ghostO} transform={`translate(${Tip[0]} ${Tip[1]}) scale(${sc}) translate(${-Tip[0]} ${-Tip[1]})`}>
            <polygon points={[F0, Hd, Tip].map((p) => p.join(',')).join(' ')} fill="none" stroke="#0a8f60" strokeWidth={5} vectorEffect="non-scaling-stroke" strokeDasharray="12 8" />
          </g>
        </Ov>
      )}
      <Chip x={330} y={250} start={sameAt + 8} end={at(scene, 3) - 6} color={GRN} soft size={48}>same shape</Chip>
      {/* L1 header */}
      <Chip x={PX} y={150} start={w1(scene, 0, 'left', 0, 0)} end={at(scene, 3)} color={GRN} size={48}>Left lamp first</Chip>
      {/* L4: x, small triangle 5 and x */}
      <HB x1={sx(g, TS.pd)} x2={sx(g, tipLt)} y={g.Y0 + ROW0} start={w1(scene, 3, 'x', 0)} color={GRN} label={<i>x</i>} />
      <VB x={sx(g, TS.pd) - 30} y1={g.Y0} y2={sy(g, TS.ph)} start={w1(scene, 3, 'five')} label="5" />
      <EqSplit x={PX} y={160} parts={[[W('small:'), w1(scene, 3, 'small')], [T`5 \text{ tall},`, w1(scene, 3, 'five')], [T`x \text{ wide}`, w1(scene, 3, 'x', 1)]]} />
      {/* L5: big triangle 20 and 10 + x */}
      <VB x={sx(g, 0) - 28} y1={g.Y0} y2={sy(g, 20)} start={w1(scene, 4, 'twenty')} label="20" />
      <HB x1={sx(g, 0)} x2={sx(g, tipLt)} y={g.Y0 + ROWA} start={w1(scene, 4, 'ten')} label={<span>10 + <i>x</i></span>} />
      <EqSplit x={PX} y={240} parts={[[W('big:'), w1(scene, 4, 'big')], [T`20 \text{ tall},`, w1(scene, 4, 'twenty')], [T`(10 + x) \text{ wide}`, w1(scene, 4, 'ten')]]} />
      {/* L6: the ratio */}
      <EqSplit x={PX} y={335} parts={[[T`\dfrac{x}{10 + x}`, w1(scene, 5, 'x')], [T`= \dfrac{5}{20}`, w1(scene, 5, 'five')], [T`= \dfrac{1}{4}`, w1(scene, 5, 'one')]]} />
      {/* L7 */}
      <EqSplit x={PX} y={490} parts={[[T`4x = 10 + x`, w1(scene, 6, 'four')], [T`\Rightarrow\; 3x = 10`, w1(scene, 6, 'three')]]} />
      {/* L8 */}
      <EqSplit x={PX} y={580} parts={[[T`x = \dfrac{10}{3}`, w1(scene, 7, 'ten')]]} lastColor={GRN} />
      <Chip x={PX} y={752} start={w1(scene, 7, 'or')} color={GRN} soft size={48}>left shadow = 10/3 ft = 3⅓ ft</Chip>
    </>
  );
};

// ---------- solution 1: right lamp ----------
const Sol1Right: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gT;
  const opL = 1 - 0.8 * ease(f, 0, 14);
  const rayR: [number, number, number] = [w1(scene, 0, 'lamp'), w1(scene, 0, 'twenty'), w1(scene, 0, 'left')];
  return (
    <>
      <TSF opL={opL} rayL={[-99, -90, -80]} shL={-99} rayR={rayR} shR={w1(scene, 0, 'this')} />
      <HB x1={sx(g, TS.pd)} x2={sx(g, TS.gap)} y={g.Y0 + ROWA} start={w1(scene, 0, 'twenty')} color={VIO} label="20" />
      <Chip x={PX} y={150} start={w1(scene, 0, 'right')} color={VIO} size={48}>Right lamp now</Chip>
      <HB x1={sx(g, tipRt)} x2={sx(g, TS.pd)} y={g.Y0 + ROW0} start={w1(scene, 1, 'y')} color={VIO} label={<i>y</i>} />
      <HB x1={sx(g, tipRt)} x2={sx(g, TS.gap)} y={g.Y0 + ROWB} start={w1(scene, 1, 'plus')} color={VIO} label={<span>20 + <i>y</i></span>} />
      <EqSplit x={PX} y={260} parts={[[T`\dfrac{y}{20 + y}`, w1(scene, 1, 'y', 1)], [T`= \dfrac{1}{4}`, w1(scene, 1, 'one')]]} />
      <EqSplit x={PX} y={420} parts={[[T`4y = 20 + y`, w1(scene, 2, 'four')]]} />
      <EqSplit x={PX} y={520} parts={[[T`3y = 20`, w1(scene, 2, 'three')]]} />
      <EqSplit x={PX} y={630} parts={[[T`y = \dfrac{20}{3}`, w1(scene, 2, 'twenty', 2)]]} lastColor={VIO} />
    </>
  );
};

// ---------- solution 1: the total ----------
const Sol1Total: SceneComponent = ({ scene }) => {
  const g = gT;
  const end = lineEnd(scene, 1);
  const tenAt = w1(scene, 1, 'ten');
  const chipAt = w1(scene, 1, 'choice');
  return (
    <>
      <TSF rayL={[-99, -90, -80]} rayR={[-99, -90, -80]} shL={-99} shR={-99} />
      <HB x1={sx(g, TS.pd)} x2={sx(g, tipLt)} y={g.Y0 + ROW0} start={-99} color={GRN} label={<i>x</i>} />
      <HB x1={sx(g, tipRt)} x2={sx(g, TS.pd)} y={g.Y0 + ROW0} start={-99} color={VIO} label={<i>y</i>} />
      <EqSplit x={PX} y={200} parts={[[T`\dfrac{10}{3}`, w1(scene, 0, 'ten')], [T`+ \dfrac{20}{3}`, w1(scene, 0, 'plus')], [T`= \dfrac{30}{3}`, w1(scene, 0, 'thirty')], [T`= 10`, tenAt]]} lastColor={OK} />
      <ChoiceRow x={PX} y={420} start={w1(scene, 0, 'total')} greenAt={chipAt} />
      <Confetti x={PX + 460} y={470} start={chipAt} seed={29} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: one third of the gap ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gT;
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6);
  const mv = w1(scene, 5, 'move');
  const d = interpolate(f, [mv, mv + 18, mv + 78, mv + 128], [10, 9, 21, 10], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  const sliding = f >= mv;
  const opR = 0.22 + 0.78 * ease(f, L4, 14);
  const rt: [number, number, number] = [L4, L4 + 10, L4 + 26];
  const headY = sy(g, TS.ph);
  const B: [number, number] = [sx(g, 0), g.Y0];
  const dlen = sliding ? d : TS.pd;
  const dEnd = L6 - 2;
  void dEnd;
  return (
    <>
      <TSF pd={dlen} opR={opR} rayL={[-99, -90, -80]} shL={-99} rayR={f >= L4 ? rt : undefined} shR={L4 + 14} />
      {/* L1: flat line at head height */}
      <Ln x1={sx(g, TS.pd)} y1={headY} x2={sx(g, 0)} y2={headY} start={w1(scene, 0, 'line')} end={L6} color={C.ink} w={4} dash="12 10" dur={22} />
      {/* L2: triangle above that line */}
      <Poly pts={[[sx(g, 0), sy(g, 20)], [sx(g, 0), headY], [sx(g, TS.pd), headY]]} start={at(scene, 1)} end={L6} fill="rgba(245,165,36,0.22)" stroke={AMB} sw={3} />
      <VB x={sx(g, 0) - 28} y1={headY} y2={sy(g, 20)} start={w1(scene, 1, 'fifteen')} end={L6} label="15" />
      <HB x1={sx(g, 0)} x2={sx(g, TS.pd)} y={headY - 12} start={w1(scene, 1, 'distance')} end={L6} up label="10" color={GRN} />
      <Label x={350} y={395} center={false} size={48} color={MET} start={w1(scene, 1, 'her', 1)} end={L4}>her distance</Label>
      {/* L3: shadow triangle below her head */}
      <Poly pts={[[sx(g, TS.pd), headY], [sx(g, TS.pd), g.Y0], [sx(g, tipLt), g.Y0]]} start={w1(scene, 2, 'shadow')} end={L6} fill="rgba(12,194,129,0.45)" />
      <VB x={sx(g, TS.pd) - 30} y1={g.Y0} y2={headY} start={w1(scene, 2, 'five')} end={L6} label="5" />
      <EqSplit x={PX} y={165} end={L6} parts={[[T`\dfrac{5}{15}`, w1(scene, 2, 'five', 1)], [T`= \dfrac{1}{3}`, w1(scene, 2, 'one')]]} />
      {/* L4: each shadow is a third of the distance */}
      <EqSplit x={PX} y={300} end={L6} parts={[[T`\text{shadow} =`, w1(scene, 3, 'shadow')], [T`\dfrac{1}{3}`, w1(scene, 3, 'one')], [T`\times \text{ distance}`, w1(scene, 3, 'distance')]]} />
      <HB x1={sx(g, 0)} x2={sx(g, TS.pd)} y={g.Y0 + ROWA} start={w1(scene, 3, 'each')} end={L6} label="10" color={GRN} />
      <HB x1={sx(g, TS.pd)} x2={sx(g, TS.gap)} y={g.Y0 + ROWA} start={w1(scene, 3, 'each')} end={L6} label="20" color={VIO} />
      <EqSplit x={PX} y={450} size={56} end={L5} parts={[[T`\dfrac{1}{3} \times 10 = \dfrac{10}{3}`, w1(scene, 3, 'lamp', 0, -20)]]} color={GRN} />
      <EqSplit x={PX + 500} y={450} size={56} end={L5} parts={[[T`\dfrac{1}{3} \times 20 = \dfrac{20}{3}`, w1(scene, 3, 'lamp', 0, -8)]]} color={VIO} />
      {/* L5: the whole gap */}
      <HB x1={sx(g, 0)} x2={sx(g, TS.gap)} y={g.Y0 + ROWB} start={w1(scene, 4, 'whole')} end={L6} label="10 + 20 = 30" />
      <EqSplit x={PX} y={450} end={L6} parts={[[T`\dfrac{1}{3} \times 30 =`, w1(scene, 4, 'one', 0)], [T`10`, w1(scene, 4, 'ten')]]} lastColor={OK} />
      {/* L6: slide Ava */}
      <Win from={L6} to={L7 + 400}>
        <Chip x={PX + 20} y={170} start={mv} color={OK} size={80}>total = 10</Chip>
        <Label x={PX + 20} y={310} center={false} size={50} color={MET} start={mv + 30}>move Ava: the total stays put</Label>
      </Win>
      {/* L7 */}
      <Card x={PX} y={480} w={960} h={320} start={L7} color={VIO} />
      <Label x={PX + 40} y={500} center={false} size={52} weight={900} start={w1(scene, 6, 'when')}>When to use it:</Label>
      <Label x={PX + 40} y={590} center={false} size={52} weight={900} color={VIO} start={w1(scene, 6, 'both')}>both lamps the same height</Label>
      <Label x={PX + 40} y={690} center={false} size={52} weight={900} color={GRN} start={w1(scene, 6, 'ratio', 0, -14)}>→ one ratio fits both shadows</Label>
      <Right x={B[0]} y={B[1]} start={at(scene, 1)} end={L6} />
    </>
  );
};

// ---------- traps ----------
const TABS: [string, string][] = [['A', '5'], ['E', '15'], ['B', '8'], ['D', '12']];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const act = [f < L(2), f >= L(2) && f < L(4), f >= L(4), f >= L(4)];
  const first = [w1(scene, 0, 'a'), w1(scene, 2, 'e'), w1(scene, 4, 'eight'), w1(scene, 4, 'twelve')];
  const CX = 400, CY = 160, CW = 1480, CH_ = 670;
  const TX = CX + 60;
  // A: height brace and rotating bar
  const gy = 740, ax = 1500, hA = 150;
  const rot = 90 * ease(f, w1(scene, 1, 'lie'), 30);
  // E mini figure
  const gE = { X0: 1290, Y0: 740, k: 16 };
  return (
    <>
      {TABS.map(([l, v], i) => (
        <Chip key={l} x={50} y={170 + i * 150} start={first[i]} color={RED} soft size={56}>
          <span style={{ opacity: act[i] ? 1 : 0.3 }}>{l}  {v}</span>
        </Chip>
      ))}
      <Card x={CX} y={CY} w={CW} h={CH_} start={0} />
      {/* A */}
      <Win from={0} to={L(2)}>
        <Label x={TX} y={200} center={false} size={52} weight={900} color={RED} start={w1(scene, 0, 'using')}>Ava's height used as the shadow</Label>
        <Ov>
          <line x1={ax - 300} y1={gy} x2={ax + 340} y2={gy} stroke="#aab2c4" strokeWidth={5} strokeLinecap="round" />
          <Person x={ax - 70} y={gy} h={hA} color="#e0527a" />
          <g transform={`rotate(${rot} ${ax} ${gy})`} opacity={ease(f, w1(scene, 0, 'five', 1), 10)}>
            <line x1={ax} y1={gy} x2={ax} y2={gy - hA} stroke={RED} strokeWidth={14} strokeLinecap="round" />
          </g>
        </Ov>
        <Label x={ax + 40} y={gy - hA / 2 - 36} center={false} size={56} weight={900} color={RED} start={w1(scene, 0, 'five', 1)} end={w1(scene, 1, 'lie')}>5</Label>
        <Chip x={TX} y={330} start={w1(scene, 1, 'flat')} color={RED} soft size={52}>height ≠ shadow</Chip>
        <Chip x={TX} y={450} start={w1(scene, 1, 'ratio')} color={GRN} soft size={52}>height sets the ratio</Chip>
      </Win>
      {/* E */}
      <Win from={L(2)} to={L(4)}>
        <Label x={TX} y={200} center={false} size={56} weight={900} color={RED} start={w1(scene, 2, 'fifteen')}>
          <span>15 ft shadow?</span>
        </Label>
        <Strike x={TX - 10} y={236} w={400} start={w1(scene, 3, 'shadow', 0, 6)} />
        <EqSplit x={TX} y={310} parts={[[T`20 - 5 =`, w1(scene, 2, 'twenty')], [T`15`, w1(scene, 2, 'five', 0, 4)]]} />
        <Ov>
          <line x1={sx(gE, 0) - 80} y1={gE.Y0} x2={sx(gE, 0) + 420} y2={gE.Y0} stroke="#aab2c4" strokeWidth={5} strokeLinecap="round" opacity={ease(f, w1(scene, 3, 'but'), 10)} />
          <g opacity={ease(f, w1(scene, 3, 'but'), 10)}>
            <line x1={sx(gE, 0)} y1={gE.Y0} x2={sx(gE, 0)} y2={sy(gE, 20)} stroke="#8b93a7" strokeWidth={14} strokeLinecap="round" />
            <circle cx={sx(gE, 0)} cy={sy(gE, 20)} r={18} fill="#fff3c4" stroke={GRN} strokeWidth={6} />
            <Person x={sx(gE, 10)} y={gE.Y0} h={gE.k * 5} color="#e0527a" />
            <line x1={sx(gE, 0)} y1={sy(gE, 5)} x2={sx(gE, 10)} y2={sy(gE, 5)} stroke={C.ink} strokeWidth={4} strokeDasharray="10 8" />
          </g>
        </Ov>
        <VB x={sx(gE, 0) + 30} y1={sy(gE, 5)} y2={sy(gE, 20)} start={w1(scene, 3, 'lamp')} label="15" side="r" color={RED} size={56} />
        <Label x={TX} y={470} center={false} w={640} size={50} weight={900} color={RED} start={w1(scene, 3, 'above')}>lamp above her head, not a shadow</Label>
      </Win>
      {/* B and D */}
      <Win from={L(4)} to={INF}>
        <Chip x={TX} y={200} start={w1(scene, 4, 'eight')} color={RED} soft size={64}>8 ?</Chip>
        <Chip x={TX + 230} y={200} start={w1(scene, 4, 'twelve')} color={RED} soft size={64}>12 ?</Chip>
        <Strike x={TX + 10} y={238} w={150} start={w1(scene, 5, 'eight')} />
        <Strike x={TX + 240} y={238} w={190} start={w1(scene, 5, 'twelve')} />
        <EqSplit x={TX} y={330} parts={[[T`\text{shadow} =`, w1(scene, 4, 'each')], [T`\dfrac{1}{3}`, w1(scene, 4, 'one')], [T`\times \text{ distance}`, w1(scene, 4, 'distance')]]} />
        <EqSplit x={TX} y={500} parts={[[T`\dfrac{1}{3} \times`, w1(scene, 5, 'one')], [T`30`, w1(scene, 5, 'thirty')], [T`= 10`, w1(scene, 5, 'thirty', 0, 14)]]} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const GV: G = { X0: 110, Y0: 570, k: 0.75 };
const VAR = { gap: 900, HL: 520, HR: 360, pd: 320, ph: 120 };
const vTipL = (VAR.pd * VAR.HL) / (VAR.HL - VAR.ph);
const vTipR = VAR.gap + ((VAR.pd - VAR.gap) * VAR.HR) / (VAR.HR - VAR.ph);
const VarFig: React.FC<{ show: number; ben?: number; rays?: number; l24?: number; l16?: number; l25?: number; l4?: number; l10?: number; qAt?: number; pulse?: number[]; shl?: React.ReactNode; shr?: React.ReactNode; shlAt?: number; shrAt?: number }> = ({
  show, ben = INF, rays = INF, l24 = INF, l16 = INF, l25 = INF, l4 = INF, l10 = INF, qAt = INF, pulse = [], shl = '?', shr = '?', shlAt, shrAt,
}) => {
  const f = useCurrentFrame();
  const g = GV;
  const o = ease(f, show, 10);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: o }}>
        <Ov>
          <line x1={sx(g, 0) - 60} y1={g.Y0} x2={sx(g, VAR.gap) + 60} y2={g.Y0} stroke="#aab2c4" strokeWidth={5} strokeLinecap="round" />
          {[[0, VAR.HL, GRN], [VAR.gap, VAR.HR, VIO]].map(([x, H, c], i) => (
            <g key={i}>
              <circle cx={sx(g, x as number)} cy={sy(g, H as number)} r={72} fill="url(#lampglow)" opacity={0.6} />
              <line x1={sx(g, x as number)} y1={g.Y0} x2={sx(g, x as number)} y2={sy(g, H as number)} stroke="#8b93a7" strokeWidth={16} strokeLinecap="round" />
              <rect x={sx(g, x as number) - 20} y={g.Y0 - 6} width={40} height={10} rx={4} fill="#8b93a7" />
              <circle cx={sx(g, x as number)} cy={sy(g, H as number)} r={19} fill="#fff3c4" stroke={c as string} strokeWidth={6} />
            </g>
          ))}
        </Ov>
      </div>
      {f >= ben && (
        <Ov>
          <g opacity={ease(f, ben, 10)}>
            {f >= rays && (
              <>
                {[[0, VAR.HL, vTipL], [VAR.gap, VAR.HR, vTipR]].map(([lx, H, tip], i) => {
                  const e = ease(f, rays + i * 4, 18);
                  const x1 = sx(g, lx), y1 = sy(g, H), x2 = sx(g, tip), y2 = g.Y0;
                  return (
                    <g key={i}>
                      <line x1={x1} y1={y1} x2={lerp(x1, x2, e)} y2={lerp(y1, y2, e)} stroke={AMB} strokeWidth={16} opacity={0.2} strokeLinecap="round" />
                      <line x1={x1} y1={y1} x2={lerp(x1, x2, e)} y2={lerp(y1, y2, e)} stroke={AMB} strokeWidth={5} strokeLinecap="round" />
                    </g>
                  );
                })}
                <line x1={sx(g, VAR.pd)} y1={g.Y0} x2={lerp(sx(g, VAR.pd), sx(g, vTipL), ease(f, rays + 14, 14))} y2={g.Y0} stroke={SHD} strokeWidth={10} />
                <line x1={sx(g, VAR.pd)} y1={g.Y0} x2={lerp(sx(g, VAR.pd), sx(g, vTipR), ease(f, rays + 18, 14))} y2={g.Y0} stroke={SHD} strokeWidth={10} />
              </>
            )}
            <Person x={sx(g, VAR.pd)} y={g.Y0} h={g.k * VAR.ph} color="#3c83f6" />
          </g>
        </Ov>
      )}
      <VB x={sx(g, 0) - 26} y1={g.Y0} y2={sy(g, VAR.HL)} start={l24} label="24" side="l" />
      <VB x={sx(g, VAR.gap) + 26} y1={g.Y0} y2={sy(g, VAR.HR)} start={l16} label="16" side="r" />
      <HB x1={sx(g, 0)} x2={sx(g, VAR.gap)} y={g.Y0 + ROWB} start={l25} label="25" />
      <Ln x1={sx(g, VAR.pd) + 14} y1={sy(g, VAR.ph)} x2={sx(g, vTipL) + 40} y2={sy(g, VAR.ph)} start={l4} color={MET} w={3} dash="8 8" />
      <VB x={sx(g, vTipL) + 40} y1={g.Y0} y2={sy(g, VAR.ph)} start={l4} label="4" side="r" />
      <HB x1={sx(g, 0)} x2={sx(g, VAR.pd)} y={g.Y0 + ROWA} start={l10} label="10" color={GRN} />
      <HB x1={sx(g, VAR.pd)} x2={sx(g, vTipL)} y={g.Y0 + ROW0 + 4} start={shlAt ?? qAt} color={GRN} label={shl} size={52} pulse={pulse} />
      <HB x1={sx(g, vTipR)} x2={sx(g, VAR.pd)} y={g.Y0 + ROW0 + 4} start={shrAt ?? qAt} color={VIO} label={shr} size={52} pulse={pulse} />
    </>
  );
};

const PXV = 940; // right panel of the variant scenes
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={PXV} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarFig
      show={w1(scene, 0, 'posts', 0, -8)}
      l24={w1(scene, 0, 'twenty-four')} l16={w1(scene, 0, 'sixteen')} l25={w1(scene, 0, 'twenty-five')}
      ben={w1(scene, 1, 'ben')} l4={w1(scene, 1, 'four')} l10={w1(scene, 1, 'ten')}
      rays={at(scene, 2)} qAt={w1(scene, 2, 'his')} pulse={[w1(scene, 2, 'total'), w1(scene, 2, 'shadows')]}
    />
    <Card x={PXV} y={290} w={920} h={170} start={w1(scene, 2, 'total')} color={VIO} />
    <Label x={PXV + 40} y={325} center={false} size={56} weight={900} start={w1(scene, 2, 'total')}>Total of his two shadows?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarFig show={-99} l24={-99} l16={-99} l25={-99} ben={-99} l4={-99} l10={-99} rays={-99} qAt={-99} />
    <Chip x={PXV} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Label x={PXV} y={290} center={false} w={440} size={52} weight={900} start={0}>Total of his two shadows?</Label>
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const g = GV;
  const end = lineEnd(scene, 6);
  const headY = sy(g, VAR.ph);
  const tw = w1(scene, 1, 'twenty');
  const ca = 940, cb = 1410; // columns
  return (
    <>
      <VarFig show={-99} l24={-99} l16={-99} l25={-99} ben={-99} l4={-99} l10={-99} rays={-99} qAt={-99}
        shlAt={INF} shrAt={INF} />
      {/* the question marks give way to the answers */}
      {/* L1 */}
      <Chip x={ca} y={150} start={w1(scene, 0, 'own')} color={GRN} soft size={48}>each lamp its own ratio</Chip>
      {/* L2: tall lamp */}
      <Ln x1={sx(g, VAR.pd)} y1={headY} x2={sx(g, 0)} y2={headY} start={w1(scene, 1, 'tall')} end={at(scene, 3)} color={C.ink} w={4} dash="12 10" dur={20} />
      <VB x={sx(g, 0) + 34} y1={headY} y2={sy(g, VAR.HL)} start={tw} end={at(scene, 3)} label="20" side="r" color={GRN} size={52} />
      <EqSplit x={ca} y={235} size={56} parts={[[T`24 - 4 =`, w1(scene, 1, 'twenty-four')], [T`20`, tw]]} color={GRN} />
      <EqSplit x={ca} y={320} size={56} parts={[[T`\dfrac{4}{20}`, w1(scene, 1, 'four', 1)], [T`= \dfrac{1}{5}`, w1(scene, 1, 'one')]]} color={GRN} />
      {/* L3 */}
      <EqSplit x={ca} y={475} size={56} parts={[[T`\dfrac{1}{5} \times 10 =`, w1(scene, 2, 'one')], [T`2`, w1(scene, 2, 'two')]]} color={GRN} lastColor={GRN} />
      {/* L4: short lamp */}
      <Ln x1={sx(g, VAR.pd)} y1={headY} x2={sx(g, VAR.gap)} y2={headY} start={at(scene, 3)} color={C.ink} w={4} dash="12 10" dur={20} end={at(scene, 5)} />
      <VB x={sx(g, VAR.gap) - 34} y1={headY} y2={sy(g, VAR.HR)} start={w1(scene, 3, 'twelve')} end={at(scene, 5)} label="12" side="l" color={VIO} size={52} />
      <EqSplit x={cb} y={235} size={56} parts={[[T`16 - 4 =`, w1(scene, 3, 'sixteen')], [T`12`, w1(scene, 3, 'twelve')]]} color={VIO} />
      <EqSplit x={cb} y={320} size={56} parts={[[T`\dfrac{4}{12}`, w1(scene, 3, 'four', 1)], [T`= \dfrac{1}{3}`, w1(scene, 3, 'one')]]} color={VIO} />
      {/* L5 */}
      <HB x1={sx(g, VAR.pd)} x2={sx(g, VAR.gap)} y={g.Y0 + ROWA} start={w1(scene, 4, 'fifteen')} label="15" color={VIO} />
      <EqSplit x={cb} y={475} size={56} parts={[[T`\dfrac{1}{3} \times 15 =`, w1(scene, 4, 'one')], [T`5`, w1(scene, 4, 'five')]]} color={VIO} lastColor={VIO} />
      {/* answers in place of the question marks */}
      <Label x={sx(g, (VAR.pd + vTipL) / 2)} y={g.Y0 + 12} start={w1(scene, 2, 'two')} color={GRN} size={48} weight={900}>2 ft</Label>
      <Label x={sx(g, (VAR.pd + vTipR) / 2)} y={g.Y0 + 12} start={w1(scene, 4, 'five')} color={VIO} size={48} weight={900}>5 ft</Label>
      {/* L6, L7 */}
      <EqSplit x={ca} y={660} size={72} parts={[[T`2 + 5`, w1(scene, 5, 'two')], [T`= 7`, w1(scene, 6, 'seven')]]} lastColor={OK} />
      <Badge x={1730} y={745} r={110} value="7" unit="feet" start={w1(scene, 6, 'seven')} />
      <Confetti x={1730} y={745} start={end} seed={13} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={230} start={w1(scene, 0, 'each')} end={L2} size={64} weight={900}>Each lamp makes its own shadow</Label>
      <Chip x={960} y={360} center start={w1(scene, 0, 'find')} end={L2} color={GRN} size={60}>find each with that lamp's ratio</Chip>
      <Chip x={960} y={500} center start={w1(scene, 0, 'add')} end={L2} color={VIO} soft size={60}>then add them</Chip>
      <Label x={960} y={230} start={w1(scene, 1, 'same-height')} end={L3 + 400} size={64} weight={900} color={GRN}>Same-height lamps:</Label>
      <Label x={960} y={340} start={w1(scene, 1, 'one')} end={L3 + 400} size={60} weight={800}>one ratio fits every shadow</Label>
      <Chip x={960} y={490} center start={w1(scene, 1, 'only')} end={L3 + 400} color={VIO} soft size={60}>only the gap between the posts matters</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Enjoy the glow!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-left': Sol1Left,
  'sol1-right': Sol1Right,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale figure with two glowing lamps and two "?" shadows. No answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { X0: 50, Y0: 470, k: 0.62 };
  const { tL, tR } = tipsOff();
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Long', <span key="u" style={{ color: RED }}>Together?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <Fig g={g} w={660} h={560} {...OFF} glowL={-99} glowR={-99} rayL={[-99, -90, -80]} rayR={[-99, -90, -80]} shL={-99} shR={-99} post={20} />
        <HB x1={sx(g, OFF.pd)} x2={sx(g, tL)} y={g.Y0 + 14} start={-99} color={GRN} size={84} label="?" />
        <HB x1={sx(g, tR)} x2={sx(g, OFF.pd)} y={g.Y0 + 14} start={-99} color={VIO} size={84} label="?" />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
