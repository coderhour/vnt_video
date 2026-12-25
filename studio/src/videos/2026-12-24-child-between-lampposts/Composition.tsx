import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-child-between-lampposts';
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

/** Frame just before the end of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => at(s, i, 0.9);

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
  opL?: number; opR?: number; pOp?: number; glowL?: number; glowR?: number;
  rayL?: [number, number, number]; rayR?: [number, number, number]; shL?: number; shR?: number; post?: number;
};
/** Two lamp posts, a person between them, rays through the top of the head, shadows on the ground. Units: any (g.k px per unit). */
const Fig: React.FC<FigP> = ({ g, w = 1920, h = 1080, gap, HL, HR, pd, ph, pcol = '#e0527a', opL = 1, opR = 1, pOp = 1, glowL = -99, glowR = -99, rayL, rayR, shL = INF, shR = INF, post = 16 }) => {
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
      <g opacity={pOp}><Person x={sx(g, pd)} y={Y0} h={g.k * ph} color={pcol} /></g>
    </Ov>
  );
};

// ---------- the question and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m1b?: number; m2?: number; m3?: number }> = ({ x = 60, y = 135, w, sz = 48, m1 = INF, m1b = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two lampposts, {mk(m1, 'each 8 m tall')}, stand {mk(m1b, '36 m apart')}. A child {mk(m2, '2 m tall')} stands somewhere between them, so each lamp makes one shadow of the child on the ground. What is the {mk(m3, 'total length of the two shadows')}, in meters?
    </div>
  );
};
const CH = ['6', '9', '12', '18', '24'];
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
// Pre-pause figure: OFF-SCALE on purpose (verify.py): posts 620 tall, 900 apart, child 100 tall at x = 330.
const OFF = { gap: 900, HL: 620, HR: 620, pd: 330, ph: 100 };
const tipLo = (o: typeof OFF, pd: number) => (pd * o.HL) / (o.HL - o.ph);
const tipRo = (o: typeof OFF, pd: number) => o.gap + ((pd - o.gap) * o.HR) / (o.HR - o.ph);
const GQ: G = { X0: 170, Y0: 560, k: 0.5 }; // question / asked layout
// True scale, meters: posts 8, gap 36, child 2 at 12 m.
const TS = { gap: 36, HL: 8, HR: 8, pd: 12, ph: 2 };
const tL = (pd: number) => (pd * 8) / 6; // left lamp's shadow tip (m from the left post)
const tR = (pd: number) => 36 + ((pd - 36) * 8) / 6;
const GA: G = { X0: 150, Y0: 740, k: 42 }; // sol1-left (zoomed)
const GT: G = { X0: 330, Y0: 620, k: 28 }; // sol1-total, sol2, recap
const ROW0 = 10, ROWA = 84, ROWB = 150;
const ease2 = (x: number) => x * x * (3 - 2 * x);
const RAYS: [number, number, number] = [-99, -90, -80]; // drawn from the first frame

const TSF: React.FC<{ g: G; pd?: number; opL?: number; opR?: number; rayL?: [number, number, number]; rayR?: [number, number, number]; shL?: number; shR?: number }> = ({ g, pd = TS.pd, opL = 1, opR = 1, rayL, rayR, shL, shR }) => (
  <Fig g={g} {...TS} pd={pd} glowL={-99} glowR={-99} opL={opL} opR={opR} rayL={rayL} rayR={rayR} shL={shL} shR={shR} />
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const g: G = { X0: 532, Y0: 740, k: 0.95 };
  const lamps = at(scene, 0, 0.28), shd = at(scene, 0, 0.5), q = at(scene, 0, 0.68);
  return (
    <>
      <Fig g={g} {...OFF} glowL={lamps} glowR={lamps} rayL={[lamps, lamps + 6, lamps + 22]} rayR={[lamps + 4, lamps + 10, lamps + 26]} shL={shd} shR={shd} />
      <HB x1={sx(g, OFF.pd)} x2={sx(g, tipLo(OFF, OFF.pd))} y={g.Y0 + 14} start={q} color={GRN} size={64} label="?" />
      <HB x1={sx(g, tipRo(OFF, OFF.pd))} x2={sx(g, OFF.pd)} y={g.Y0 + 14} start={q + 6} color={VIO} size={64} label="?" />
    </>
  );
};

// ---------- question ----------
const gQ = (f: number): G => {
  const k = ease(f, 0, 26);
  return { X0: lerp(532, GQ.X0, k), Y0: lerp(740, GQ.Y0, k), k: lerp(0.95, GQ.k, k) };
};
type QF = { g: G; pd?: number; l8?: number; l36?: number; l2?: number; qAt?: number; pulse?: number[] };
const QFig: React.FC<QF> = ({ g, pd = OFF.pd, l8 = INF, l36 = INF, l2 = INF, qAt = 0, pulse = [] }) => (
  <>
    <Fig g={g} {...OFF} pd={pd} glowL={-99} glowR={-99} rayL={RAYS} rayR={RAYS} shL={-99} shR={-99} />
    <HB x1={sx(g, pd)} x2={sx(g, tipLo(OFF, pd))} y={g.Y0 + ROW0 + 4} start={qAt} color={GRN} label="?" size={56} pulse={pulse} />
    <HB x1={sx(g, tipRo(OFF, pd))} x2={sx(g, pd)} y={g.Y0 + ROW0 + 4} start={qAt} color={VIO} label="?" size={56} pulse={pulse} />
    <VB x={sx(g, 0) - 26} y1={g.Y0} y2={sy(g, OFF.HL)} start={l8} label="8 m" side="l" />
    <VB x={sx(g, OFF.gap) + 26} y1={g.Y0} y2={sy(g, OFF.HR)} start={l8} label="8 m" side="r" />
    <HB x1={sx(g, 0)} x2={sx(g, OFF.gap)} y={g.Y0 + ROWB} start={l36} label="36 m" />
    <VB x={sx(g, pd) + 40} y1={g.Y0} y2={sy(g, OFF.ph)} start={l2} label="2 m" side="r" />
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gQ(f);
  const l2 = at(scene, 2, 0.5);
  const sway = f > l2 && f < l2 + 80 ? 28 * Math.sin(((f - l2) / 80) * Math.PI * 2) : 0;
  const pulses = [0.5, 0.6, 0.7, 0.8, 0.9].map((t) => at(scene, 3, t));
  return (
    <>
      <QFig g={g} pd={OFF.pd + sway} l8={at(scene, 1, 0.55)} l36={at(scene, 1, 0.85)} l2={l2} pulse={[at(scene, 3, 0.2), at(scene, 3, 0.3)]} />
      <Chip x={150} y={135} start={at(scene, 1, 0.9)} color={MET} soft size={48}>Not to scale</Chip>
      <QCard x={770} y={130} w={1110} m1={at(scene, 1, 0.5)} m1b={at(scene, 1, 0.82)} m2={at(scene, 2, 0.3)} m3={at(scene, 3, 0.2)} />
      <ChoiceRow x={770} y={635} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GQ;
  const s0 = at(scene, 1, 0.45);
  const pd = interpolate(f, [s0, s0 + 40, s0 + 100, s0 + 150], [OFF.pd, 600, 230, OFF.pd], { ...clamp, easing: ease2 });
  const ay = sy(g, 0) - 100, ax = sx(g, OFF.pd);
  const a0 = at(scene, 0, 0.35), aEnd = at(scene, 1, 0);
  return (
    <>
      <QFig g={g} pd={pd} l8={-99} l36={-99} l2={-99} qAt={-99} />
      <Arrow x1={ax + 40} x2={ax + 130} y={ay} start={a0} end={aEnd} color={GRN} />
      <Arrow x1={ax - 40} x2={ax - 130} y={ay} start={a0 + 8} end={aEnd} color={VIO} />
      <Label x={770} y={140} center={false} size={60} weight={900} start={0}>What we know</Label>
      <Label x={770} y={235} center={false} size={50} start={at(scene, 0, 0.35)}>Each lamp throws a shadow away from itself</Label>
      <Label x={770} y={335} center={false} size={50} start={at(scene, 1, 0.1)}>Goal: <span style={{ color: VIO }}>one shadow</span> + <span style={{ color: GRN }}>the other</span></Label>
      <Label x={770} y={435} center={false} size={50} color={RED} start={at(scene, 1, 0.55)}>Where does the child stand? Not told!</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1290} />
    <ChoiceRow x={60} y={640} />
    <Countdown scene={scene} seconds={5} x={1630} y={560} tick={TICK} />
  </>
);

// ---------- solution 1: left lamp ----------
const Sol1Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GA;
  const opR = 1 - 0.8 * ease(f, at(scene, 0, 0.5), 16);
  const rayT: [number, number, number] = [at(scene, 1, 0.1), at(scene, 1, 0.5), at(scene, 1, 0.8)];
  const headY = sy(g, TS.ph);
  const Tp: [number, number] = [sx(g, 0), sy(g, 8)], Pp: [number, number] = [sx(g, 0), headY];
  const Hd: [number, number] = [sx(g, 12), headY], F0: [number, number] = [sx(g, 12), g.Y0], Tip: [number, number] = [sx(g, 16), g.Y0];
  const sameAt = at(scene, 6, 0.4), L7 = at(scene, 7);
  const ge = ease(f, sameAt, 26); // ghost: shadow triangle grows x3 onto the upper triangle
  const ghostO = ease(f, sameAt - 2, 8) * (1 - ease(f, L7 - 10, 10));
  return (
    <>
      <TSF g={g} opR={opR} rayL={rayT} shL={rayT[2]} />
      <Chip x={1000} y={150} start={at(scene, 0, 0.5)} end={at(scene, 3)} color={GRN} size={48}>Left lamp first</Chip>
      <Ln x1={sx(g, 12)} y1={headY} x2={sx(g, 0)} y2={headY} start={at(scene, 2, 0.35)} color={C.ink} w={4} dash="12 10" dur={22} />
      <Poly pts={[Tp, Pp, Hd]} start={at(scene, 3, 0.1)} fill="rgba(245,165,36,0.22)" stroke={AMB} sw={3} />
      <VB x={sx(g, 0) - 26} y1={headY} y2={sy(g, 8)} start={at(scene, 3, 0.55)} label="6" side="l" />
      <EqSplit x={150} y={140} parts={[[T`8 - 2 =`, at(scene, 3, 0.4)], [T`6`, at(scene, 3, 0.65)]]} lastColor={GRN} />
      <HB x1={sx(g, 0)} x2={sx(g, 12)} y={g.Y0 + ROW0 + 4} start={at(scene, 4, 0.4)} color={GRN} label="distance to the lamp" />
      <Poly pts={[F0, Hd, Tip]} start={at(scene, 5, 0.1)} fill="rgba(12,194,129,0.45)" />
      <VB x={sx(g, 12) - 34} y1={g.Y0} y2={headY} start={at(scene, 5, 0.3)} label="2" side="l" />
      <EqSplit x={150} y={235} parts={[[T`2 =`, at(scene, 5, 0.5)], [T`\dfrac{1}{3} \times 6`, at(scene, 5, 0.68)]]} />
      <Right x={Pp[0]} y={Pp[1]} start={at(scene, 6, 0.15)} />
      <Right x={F0[0]} y={F0[1]} start={at(scene, 6, 0.15)} s={16} />
      {ghostO > 0 && (
        <Ov>
          <g opacity={ghostO} transform={`translate(${lerp(F0[0], Pp[0], ge)} ${lerp(F0[1], Pp[1], ge)}) scale(${1 + 2 * ge}) translate(${-F0[0]} ${-F0[1]})`}>
            <polygon points={[F0, Hd, Tip].map((p) => p.join(',')).join(' ')} fill="none" stroke="#0a8f60" strokeWidth={5} vectorEffect="non-scaling-stroke" strokeDasharray="12 8" />
          </g>
        </Ov>
      )}
      <Chip x={1000} y={150} start={sameAt + 8} end={L7 - 6} color={GRN} soft size={48}>same shape</Chip>
      <EqSplit x={900} y={150} parts={[[T`\text{shadow} =`, at(scene, 7, 0.35)], [T`\dfrac{1}{3}`, at(scene, 7, 0.5)], [T`\times \text{ distance}`, at(scene, 7, 0.7)]]} lastColor={GRN} />
    </>
  );
};

// ---------- solution 1: the total ----------
const Sol1Total: SceneComponent = ({ scene }) => {
  const g = GT;
  const end = lineEnd(scene, 3);
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const chipAt = at(scene, 3, 0.5);
  const rayR: [number, number, number] = [at(scene, 0, 0.15), at(scene, 0, 0.45), at(scene, 0, 0.7)];
  const ty = g.Y0 + ROWB;
  const tick = (m: number, s: number) => <line x1={sx(g, m)} y1={ty - 16} x2={sx(g, m)} y2={ty + 16} stroke={RED} strokeWidth={6} opacity={ease(useCurrentFrame(), s, 8)} />;
  return (
    <>
      <TSF g={g} rayL={RAYS} shL={-99} rayR={rayR} shR={rayR[2]} />
      <HB x1={sx(g, 0)} x2={sx(g, 12)} y={g.Y0 + ROWA} start={-99} end={L1} color={GRN} label="distance" />
      <HB x1={sx(g, 12)} x2={sx(g, 36)} y={g.Y0 + ROWA} start={at(scene, 0, 0.55)} end={L1} color={VIO} label="distance" />
      <EqSplit x={150} y={140} color={VIO} parts={[[T`\text{shadow} =`, at(scene, 0, 0.3)], [T`\dfrac{1}{3}`, at(scene, 0, 0.5)], [T`\times \text{ distance}`, at(scene, 0, 0.7)]]} />
      <HB x1={sx(g, 0)} x2={sx(g, 36)} y={ty} start={L1 + 30} label="36 m" />
      <EqSplit x={150} y={265} parts={[[T`\dfrac{1}{3} \times 36 =`, at(scene, 2, 0.55)], [T`12`, at(scene, 3, 0.1)]]} lastColor={OK} />
      <Ov>
        <g>{tick(12, L2 + 8)}{tick(24, L2 + 14)}</g>
        <rect x={sx(g, 0)} y={ty - 20} width={(sx(g, 12) - sx(g, 0)) * ease(useCurrentFrame(), L2 + 22, 16)} height={14} fill={OK} opacity={0.7} />
      </Ov>
      <ChoiceRow x={1000} y={250} start={at(scene, 3, 0.05)} greenAt={chipAt} />
      <Confetti x={1450} y={300} start={chipAt} seed={29} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the middle ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GT;
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const m0 = at(scene, 0, 0.3), m1 = at(scene, 0, 0.85);
  const s6 = at(scene, 6, 0.15);
  const pd = f < L6 ? interpolate(f, [m0, m1], [12, 18], { ...clamp, easing: ease2 }) : interpolate(f, [s6, s6 + 30, s6 + 100, s6 + 150], [18, 10, 26, 18], { ...clamp, easing: ease2 });
  const headY = sy(g, 2);
  const B: [number, number] = [sx(g, 0), g.Y0], Tp: [number, number] = [sx(g, 0), sy(g, 8)];
  const F0: [number, number] = [sx(g, 18), g.Y0], Hd: [number, number] = [sx(g, 18), headY], Tip: [number, number] = [sx(g, 24), g.Y0];
  return (
    <>
      <TSF g={g} pd={pd} rayL={RAYS} shL={-99} rayR={RAYS} shR={-99} />
      <Label x={150} y={140} center={false} size={56} weight={900} color={VIO} start={0} end={at(scene, 1)}>Pick the middle</Label>
      <HB x1={sx(g, 0)} x2={sx(g, 18)} y={g.Y0 + ROWA} start={at(scene, 1, 0.1)} end={L6} color={GRN} label="18" />
      <HB x1={sx(g, 18)} x2={sx(g, 36)} y={g.Y0 + ROWA} start={at(scene, 1, 0.1)} end={L6} color={VIO} label="18" />
      <HB x1={sx(g, 18)} x2={sx(g, 24)} y={g.Y0 + ROW0 + 4} start={at(scene, 1, 0.6)} end={L6} color={GRN} label={f >= at(scene, 5, 0.45) ? '6' : <i>x</i>} />
      <HB x1={sx(g, 12)} x2={sx(g, 18)} y={g.Y0 + ROW0 + 4} start={at(scene, 5, 0.45)} end={L6} color={VIO} label="6" />
      <Poly pts={[B, Tp, Tip]} start={L2 + 20} end={L6} fill="rgba(245,165,36,0.18)" stroke={AMB} sw={3} />
      <VB x={sx(g, 0) - 26} y1={g.Y0} y2={sy(g, 8)} start={at(scene, 2, 0.4)} end={L6} label="8" side="l" />
      <HB x1={sx(g, 0)} x2={sx(g, 24)} y={g.Y0 + ROWB} start={at(scene, 2, 0.6)} end={L6} label={<span>18 + <i>x</i></span>} />
      <Poly pts={[F0, Hd, Tip]} start={at(scene, 3, 0.1)} end={L6} fill="rgba(12,194,129,0.45)" />
      <VB x={sx(g, 18) - 34} y1={g.Y0} y2={headY} start={at(scene, 3, 0.1)} end={L6} label="2" side="l" />
      <EqSplit x={150} y={130} end={L5} parts={[[T`\dfrac{2}{8} = \dfrac{1}{4}`, at(scene, 3, 0.3)]]} />
      <EqSplit x={1430} y={130} end={L5} parts={[[T`x =`, at(scene, 3, 0.6)], [T`\dfrac{1}{4}(18 + x)`, at(scene, 3, 0.72)]]} />
      <EqSplit x={1430} y={275} end={L5} parts={[[T`4x = 18 + x`, at(scene, 4, 0.3)]]} />
      <EqSplit x={1430} y={360} end={L5} parts={[[T`3x = 18`, at(scene, 4, 0.7)]]} />
      <EqSplit x={150} y={140} end={L6} parts={[[T`x = 6`, at(scene, 5, 0.3)]]} lastColor={GRN} />
      <EqSplit x={150} y={235} end={L6} parts={[[T`6 + 6 =`, at(scene, 5, 0.6)], [T`12`, at(scene, 5, 0.8)]]} lastColor={OK} />
      <Win from={L6} to={INF}>
        <Chip x={150} y={140} start={L6 + 4} color={VIO} soft size={56}>A quick check</Chip>
        <Label x={150} y={235} center={false} size={50} start={at(scene, 6, 0.5)}>Only the 1/3 idea shows why every spot works</Label>
      </Win>
      <HB x1={sx(g, tR(pd))} x2={sx(g, tL(pd))} y={g.Y0 + ROWA} start={s6 - 10} color={OK} label="total 12 m" />
    </>
  );
};

// ---------- traps ----------
const Mini: React.FC<{ start: number; head?: number; tipR?: number; toChild?: number }> = ({ start, head = INF, tipR = INF, toChild = INF }) => {
  const f = useCurrentFrame();
  const g: G = { X0: 1250, Y0: 650, k: 24 };
  const o = ease(f, start, 10);
  return (
    <>
      <Ov>
        <g opacity={o}>
          <line x1={sx(g, 0) - 70} y1={g.Y0} x2={sx(g, 11)} y2={g.Y0} stroke="#aab2c4" strokeWidth={5} strokeLinecap="round" />
          <line x1={sx(g, 0)} y1={g.Y0} x2={sx(g, 0)} y2={sy(g, 8)} stroke="#8b93a7" strokeWidth={14} strokeLinecap="round" />
          <circle cx={sx(g, 0)} cy={sy(g, 8)} r={18} fill="#fff3c4" stroke={GRN} strokeWidth={6} />
          <Person x={sx(g, 6)} y={g.Y0} h={g.k * 2} color="#e0527a" />
        </g>
      </Ov>
      <Ln x1={sx(g, 6)} y1={sy(g, 2)} x2={sx(g, 0)} y2={sy(g, 2)} start={head} color={C.ink} w={4} dash="10 8" />
      <VB x={sx(g, 0) + 30} y1={sy(g, 2)} y2={sy(g, 8)} start={head + 10} label="6" side="r" color={RED} size={56} />
      <HB x1={sx(g, 0)} x2={sx(g, 6)} y={g.Y0 + 14} start={toChild} color={MET} label="to the child" size={48} />
      <HB x1={sx(g, 0)} x2={sx(g, 8)} y={g.Y0 + 94} start={tipR} color={GRN} label="to the tip" size={48} />
    </>
  );
};
const TABS: [string, string][] = [['A', '6'], ['B', '9'], ['D', '18'], ['E', '24']];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const act = [f < L(2), f >= L(2) && f < L(4), f >= L(4) && f < L(5), f >= L(5)];
  const first = [at(scene, 0, 0.2), at(scene, 2, 0.2), at(scene, 4, 0.2), at(scene, 5, 0.2)];
  const CX = 400, CY = 160, CW = 1480, CH_ = 670, TX = CX + 60;
  return (
    <>
      {TABS.map(([l, v], i) => (
        <Chip key={l} x={50} y={170 + i * 150} start={first[i]} color={RED} soft size={56}>
          <span style={{ opacity: act[i] ? 1 : 0.3 }}>{l}  {v}</span>
        </Chip>
      ))}
      <Card x={CX} y={CY} w={CW} h={CH_} start={0} />
      <Win from={0} to={L(2)}>
        <EqSplit x={TX} y={200} parts={[[T`8 - 2 =`, at(scene, 0, 0.45)], [T`6`, at(scene, 0, 0.75)]]} lastColor={RED} />
        <Mini start={at(scene, 1, 0.05)} head={at(scene, 1, 0.3)} />
        <Label x={TX} y={330} center={false} w={640} size={50} weight={900} color={RED} start={at(scene, 1, 0.3)}>How far the lamp is above the child's head, not a shadow</Label>
      </Win>
      <Win from={L(2)} to={L(4)}>
        <EqSplit x={TX} y={200} parts={[[T`\dfrac{1}{4} \times 36 =`, at(scene, 2, 0.4)], [T`9`, at(scene, 2, 0.55)]]} lastColor={RED} />
        <EqSplit x={TX} y={370} parts={[[T`\dfrac{2}{8} = \dfrac{1}{4}`, at(scene, 2, 0.8)]]} />
        <Mini start={at(scene, 3, 0.05)} toChild={at(scene, 3, 0.55)} tipR={at(scene, 3, 0.3)} />
        <Label x={TX} y={540} center={false} w={640} size={50} weight={900} color={GRN} start={at(scene, 3, 0.3)}>1/4 goes with the distance to the tip</Label>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <EqSplit x={TX} y={200} parts={[[T`\dfrac{1}{2} \times 36 =`, at(scene, 4, 0.12)], [T`18`, at(scene, 4, 0.3)]]} lastColor={RED} />
        <EqSplit x={TX} y={370} parts={[[T`\text{shadow} =`, at(scene, 4, 0.55)], [T`\dfrac{1}{3}`, at(scene, 4, 0.7)], [T`\times \text{ distance}`, at(scene, 4, 0.8)]]} lastColor={GRN} />
      </Win>
      <Win from={L(5)} to={INF}>
        <EqSplit x={TX} y={200} parts={[[T`\dfrac{1}{3} \times 36 =`, at(scene, 5, 0.45)], [T`12`, at(scene, 5, 0.6)]]} />
        <EqSplit x={TX} y={370} parts={[[T`12 + 12 =`, at(scene, 5, 0.7)], [T`24`, at(scene, 5, 0.85)]]} lastColor={RED} />
        <Label x={TX} y={520} center={false} w={1300} size={52} weight={900} color={GRN} start={at(scene, 6, 0.15)}>Each shadow uses only the child's own distance</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const GV: G = { X0: 190, Y0: 570, k: 0.58 };
const VAR = { gap: 900, HL: 620, HR: 620, pd: 400, ph: 170 };
const PXV = 940;
const VarFig: React.FC<{ show?: number; leo?: number; rays?: number; l20?: number; l60?: number; l4?: number; qAt?: number; pulse?: number[]; shl?: React.ReactNode; shr?: React.ReactNode }> = ({
  show = -99, leo = -99, rays = -99, l20 = -99, l60 = -99, l4 = -99, qAt = -99, pulse = [], shl = '?', shr = '?',
}) => {
  const f = useCurrentFrame();
  const g = GV;
  const tl = tipLo(VAR, VAR.pd), tr = tipRo(VAR, VAR.pd);
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: ease(f, show, 10) }}>
        <Fig g={g} {...VAR} pOp={ease(f, leo, 10)} glowL={-99} glowR={-99} rayL={rays >= INF ? undefined : [rays, rays + 8, rays + 24]} rayR={rays >= INF ? undefined : [rays + 4, rays + 12, rays + 28]} shL={rays + 24} shR={rays + 28} />
      </div>
      <VB x={sx(g, 0) - 26} y1={g.Y0} y2={sy(g, VAR.HL)} start={l20} label="20 ft" side="l" />
      <VB x={sx(g, VAR.gap) + 26} y1={g.Y0} y2={sy(g, VAR.HR)} start={l20} label="20 ft" side="r" />
      <HB x1={sx(g, 0)} x2={sx(g, VAR.gap)} y={g.Y0 + ROWB} start={l60} label="60 ft" />
      <VB x={sx(g, tl) + 18} y1={g.Y0} y2={sy(g, VAR.ph)} start={l4} label="4 ft" side="r" />
      <HB x1={sx(g, VAR.pd)} x2={sx(g, tl)} y={g.Y0 + ROW0 + 4} start={qAt} color={GRN} label={shl} size={52} pulse={pulse} />
      <HB x1={sx(g, tr)} x2={sx(g, VAR.pd)} y={g.Y0 + ROW0 + 4} start={qAt} color={VIO} label={shr} size={52} pulse={pulse} />
    </>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={PXV} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VarFig show={0} leo={at(scene, 1, 0.1)} rays={at(scene, 2, 0.15)} l20={at(scene, 0, 0.45)} l60={at(scene, 0, 0.8)} l4={at(scene, 1, 0.7)} qAt={at(scene, 2, 0.35)} pulse={[at(scene, 2, 0.5), at(scene, 2, 0.6)]} />
    <Card x={PXV} y={290} w={920} h={170} start={at(scene, 2, 0.4)} color={VIO} />
    <Label x={PXV + 40} y={325} center={false} size={56} weight={900} start={at(scene, 2, 0.4)}>Total of his two shadows?</Label>
    <Chip x={PXV} y={500} start={0} color={MET} soft size={48}>Not to scale</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarFig />
    <Chip x={PXV} y={150} start={0} color={GRN} size={50}>Your turn!</Chip>
    <Label x={PXV} y={290} center={false} w={440} size={52} weight={900} start={0}>Total of his two shadows?</Label>
    <Chip x={PXV} y={500} start={0} color={MET} soft size={48}>Not to scale</Chip>
    <Countdown scene={scene} seconds={5} x={1640} y={560} tick={TICK} />
  </>
);

// true scale: 13 px per foot (posts 20, gap 60, Leo 4 at 24 ft); the shadows (6 and 9) are never labelled
const GW: G = { X0: 150, Y0: 640, k: 13 };
const WV = { gap: 60, HL: 20, HR: 20, pd: 24, ph: 4 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const g = GW;
  const end = lineEnd(scene, 4);
  const headY = sy(g, 4);
  const L3 = at(scene, 3);
  const ty = g.Y0 + 130;
  return (
    <>
      <Fig g={g} {...WV} glowL={-99} glowR={-99} rayL={RAYS} rayR={RAYS} shL={-99} shR={-99} />
      <Ln x1={sx(g, 24)} y1={headY} x2={sx(g, 0)} y2={headY} start={at(scene, 0, 0.3)} color={C.ink} w={4} dash="12 10" dur={20} />
      <VB x={sx(g, 0) - 26} y1={headY} y2={sy(g, 20)} start={at(scene, 0, 0.6)} label="16" side="l" />
      <EqSplit x={150} y={130} parts={[[T`20 - 4 =`, at(scene, 0, 0.35)], [T`16`, at(scene, 0, 0.65)]]} lastColor={GRN} />
      <EqSplit x={150} y={225} parts={[[T`4 =`, at(scene, 1, 0.55)], [T`\dfrac{1}{4} \times 16`, at(scene, 1, 0.7)]]} />
      <EqSplit x={1000} y={130} parts={[[T`\text{shadow} =`, at(scene, 2, 0.4)], [T`\dfrac{1}{4}`, at(scene, 2, 0.55)], [T`\times \text{ distance}`, at(scene, 2, 0.7)]]} lastColor={GRN} />
      <HB x1={sx(g, 0)} x2={sx(g, 24)} y={g.Y0 + ROW0 + 4} start={at(scene, 2, 0.8)} end={L3} color={GRN} label="distance" />
      <HB x1={sx(g, 24)} x2={sx(g, 60)} y={g.Y0 + ROW0 + 4} start={at(scene, 2, 0.8)} end={L3} color={VIO} label="distance" />
      <HB x1={sx(g, 0)} x2={sx(g, 60)} y={ty} start={L3 + 20} label="60 ft" />
      <EqSplit x={1000} y={265} parts={[[T`\dfrac{1}{4} \times 60 =`, at(scene, 3, 0.6)], [T`15`, at(scene, 4, 0.1)]]} lastColor={OK} />
      <Badge x={1700} y={680} r={110} value="15" unit="feet" start={at(scene, 4, 0.1)} />
      <Confetti x={1700} y={680} start={end} seed={13} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = GT;
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const s1 = at(scene, 1, 0.25);
  const pd = interpolate(f, [s1, s1 + 30, s1 + 100, s1 + 150], [12, 8, 28, 12], { ...clamp, easing: ease2 });
  return (
    <>
      <TSF g={g} pd={pd} rayL={RAYS} shL={-99} rayR={RAYS} shR={-99} />
      <EqSplit x={150} y={140} end={L1} parts={[[T`\text{shadow} =`, at(scene, 0, 0.3)], [T`\dfrac{1}{3}`, at(scene, 0, 0.45)], [T`\times \text{ distance}`, at(scene, 0, 0.6)]]} lastColor={GRN} />
      <HB x1={sx(g, pd)} x2={sx(g, tL(pd))} y={g.Y0 + ROW0 + 4} start={at(scene, 0, 0.5)} end={L2} color={GRN} label="1/3" />
      <HB x1={sx(g, tR(pd))} x2={sx(g, pd)} y={g.Y0 + ROW0 + 4} start={at(scene, 0, 0.55)} end={L2} color={VIO} label="1/3" />
      <HB x1={sx(g, tR(pd))} x2={sx(g, tL(pd))} y={g.Y0 + ROWA} start={at(scene, 1, 0.1)} end={L2} color={OK} label="total" />
      <Label x={150} y={140} center={false} size={52} weight={900} start={at(scene, 1, 0.1)} end={L2}>The two distances always add up to the gap</Label>
      <SignOff start={at(scene, 2, 0.35)} text="See you under the next streetlight!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-left': Sol1Left,
  'sol1-total': Sol1Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale figure, two "?" shadows, labels 8 m, 2 m, 36 m. No rays, no answer, no choices.
export const Thumb: React.FC = () => {
  const g: G = { X0: 170, Y0: 430, k: 0.46 };
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How Long', <span key="u" style={{ color: RED }}>Together?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <Fig g={g} w={660} h={600} {...OFF} glowL={-99} glowR={-99} rayL={RAYS} rayR={RAYS} shL={-99} shR={-99} post={18} />
        <HB x1={sx(g, OFF.pd)} x2={sx(g, tipLo(OFF, OFF.pd))} y={g.Y0 + 14} start={-99} color={GRN} size={72} label="?" />
        <HB x1={sx(g, tipRo(OFF, OFF.pd))} x2={sx(g, OFF.pd)} y={g.Y0 + 14} start={-99} color={VIO} size={72} label="?" />
        <VB x={sx(g, 0) - 24} y1={g.Y0} y2={sy(g, OFF.HL)} start={-99} label="8 m" side="l" size={60} />
        <VB x={sx(g, OFF.pd) + 40} y1={g.Y0} y2={sy(g, OFF.ph)} start={-99} label="2 m" side="r" size={60} />
        <HB x1={sx(g, 0)} x2={sx(g, OFF.gap)} y={g.Y0 + 120} start={-99} label="36 m" size={64} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
