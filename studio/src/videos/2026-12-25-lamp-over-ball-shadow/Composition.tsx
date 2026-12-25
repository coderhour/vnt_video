import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-lamp-over-ball-shadow';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary, PURP = C.violet, RED = C.red, OK = C.green, RAY = '#f59e0b', ACR = '#f97316', BES = '#3c83f6';
const NEVER = 1e9;
const PX = 1190; // right panel x
type V = [number, number];

const vis = (f: number, a: number, b = NEVER, d = 10) => ease(f, a, d) * (1 - ease(f, b, d));
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));

// ---------- cross-section geometry (maths coords, y up, table y = 0) ----------
type Geo = { s: number; dx: number; dy: number; r: number; H: number };
const G1: Geo = { s: 70, dx: 600, dy: 790, r: 3, H: 8 };
const G2: Geo = { s: 60, dx: 320, dy: 790, r: 4, H: 9 };
const px = (g: Geo, p: V): V => [g.dx + g.s * p[0], g.dy - g.s * p[1]];
const T1: V = [2.4, 4.8], E1: V = [6, 0], L1: V = [0, 8], O1: V = [0, 3], D0: V = [0, 0];
const mix = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

const Ln: React.FC<{ g: Geo; a: V; b: V; color?: string; w?: number; op?: number; dash?: string; p?: number }> = ({ g, a, b, color = C.ink, w = 6, op = 1, dash, p = 1 }) => {
  const A = px(g, a), B = px(g, mix(a, b, p));
  return op > 0 ? <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} /> : null;
};
const Dt: React.FC<{ g: Geo; p: V; color?: string; r?: number; op?: number }> = ({ g, p, color = C.ink, r = 11, op = 1 }) => {
  const A = px(g, p);
  return op > 0 ? <circle cx={A[0]} cy={A[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={op} /> : null;
};
const Poly: React.FC<{ g: Geo; pts: V[]; fill: string; op?: number; stroke?: string }> = ({ g, pts, fill, op = 1, stroke }) =>
  op > 0 ? <polygon points={pts.map((p) => px(g, p).join(',')).join(' ')} fill={fill} opacity={op} stroke={stroke} strokeWidth={stroke ? 5 : 0} strokeLinejoin="round" /> : null;
/** Right-angle mark at `at`, between unit directions u and v (maths coords). */
const Rm: React.FC<{ g: Geo; at: V; u: V; v: V; sz?: number; op?: number; color?: string }> = ({ g, at, u, v, sz = 24, op = 1, color = C.ink }) => {
  if (op <= 0) return null;
  const A = px(g, at);
  const a: V = [A[0] + u[0] * sz, A[1] - u[1] * sz], b: V = [A[0] + (u[0] + v[0]) * sz, A[1] - (u[1] + v[1]) * sz], c: V = [A[0] + v[0] * sz, A[1] - v[1] * sz];
  return <polyline points={`${a.join(',')} ${b.join(',')} ${c.join(',')}`} fill="none" stroke={color} strokeWidth={4} opacity={op} />;
};
/** Arc at maths point `c` from direction angle a0 to a1 (degrees, maths convention). */
const Arc: React.FC<{ g: Geo; c: V; r: number; a0: number; a1: number; color: string; op?: number }> = ({ g, c, r, a0, a1, color, op = 1 }) => {
  if (op <= 0) return null;
  const C0 = px(g, c), q = (a: number): V => [C0[0] + r * Math.cos((a * Math.PI) / 180), C0[1] - r * Math.sin((a * Math.PI) / 180)];
  const A = q(a0), B = q(a1);
  return <path d={`M ${A.join(' ')} A ${r} ${r} 0 0 ${a1 > a0 ? 0 : 1} ${B.join(' ')}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" opacity={op} />;
};
/** Absolute HTML label at a maths point. */
const Lab: React.FC<{ g: Geo; at: V; tex: string; size?: number; color?: string; op?: number }> = ({ g, at, tex, size = 52, color = C.ink, op = 1 }) => {
  const A = px(g, at);
  return op > 0 ? (
    <div style={{ position: 'absolute', left: A[0], top: A[1], transform: 'translate(-50%,-50%)', opacity: op, whiteSpace: 'nowrap', background: 'rgba(246,247,251,0.82)', borderRadius: 12, padding: '0 8px', lineHeight: 1.15, fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  ) : null;
};
/** Vertical bracket (x fixed) from y0 to y1 with end ticks. */
const Brk: React.FC<{ g: Geo; x: number; y0: number; y1: number; color?: string; op?: number; p?: number }> = ({ g, x, y0, y1, color = C.muted, op = 1, p = 1 }) => (
  <>
    <Ln g={g} a={[x, y0]} b={[x, y1]} color={color} w={5} op={op} p={p} />
    <Ln g={g} a={[x - 0.15, y0]} b={[x + 0.15, y0]} color={color} w={5} op={op} />
    <Ln g={g} a={[x - 0.15, y1]} b={[x + 0.15, y1]} color={color} w={5} op={op * (p > 0.99 ? 1 : 0)} />
  </>
);

/** Table, ball, lamp, shared by every cross-section. */
const Base: React.FC<{ g: Geo; ballLift?: number; ballOp?: number; vert?: number; lampOp?: number; table?: number }> = ({ g, ballLift = 0, ballOp = 1, vert = 0, lampOp = 1, table = 8 }) => {
  const O = px(g, [0, g.r + ballLift]), L = px(g, [0, g.H]);
  const tl = px(g, [-table, 0]), tr = px(g, [table, 0]);
  return (
    <>
      <rect x={tl[0]} y={tl[1]} width={tr[0] - tl[0]} height={16} rx={6} fill="#cdbba0" />
      <Ln g={g} a={[0, g.H]} b={[0, ballLift ? g.r + ballLift : 0]} color={C.muted} w={4} dash="12 10" op={vert} />
      <circle cx={O[0]} cy={O[1]} r={g.r * g.s} fill="rgba(12,194,129,0.14)" stroke={GREEN} strokeWidth={7} opacity={ballOp} />
      <line x1={L[0]} y1={L[1]} x2={L[0]} y2={L[1] - 90} stroke={C.muted} strokeWidth={4} opacity={lampOp} />
      <circle cx={L[0]} cy={L[1]} r={44} fill="rgba(255,210,74,0.30)" opacity={lampOp} />
      <circle cx={L[0]} cy={L[1]} r={24} fill="#ffd24a" stroke="#e0a800" strokeWidth={4} opacity={lampOp} />
    </>
  );
};
const Cross: React.FC<{ children: React.ReactNode; op?: number }> = ({ children, op = 1 }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>{children}</svg>
);

/** Ray from the lamp at angle th (deg from straight down, to the right if >0) stopping at the ball (if it hits) or the table. */
const rayEnd = (th: number, r = 3, H = 8): V => {
  const t = (th * Math.PI) / 180, lo = H - r, d = Math.sqrt(Math.max(0, lo * lo * Math.cos(t) ** 2 - (lo * lo - r * r)));
  const tt = lo * Math.cos(t) - d;
  const hit = lo * lo * Math.cos(t) ** 2 >= lo * lo - r * r && Math.sin(t) < r / lo - 1e-9;
  return hit ? [tt * Math.sin(t), H - tt * Math.cos(t)] : [H * Math.tan(t), 0];
};

// ---------- 3D-ish view (SVG, pixel coords; the table is an ellipse squashed 0.28) ----------
const SQ = 0.28;
const View3: React.FC<{ id: string; cx: number; cy: number; s: number; r?: number; H?: number; blur?: number; cone?: number; ell?: number; dashed?: number; dashR?: number; ballOp?: number }> = ({
  id, cx, cy, s, r = 3, H = 8, blur = 1, cone = 0, ell = 0, dashed = 0, dashR = 4.4, ballOp = 1,
}) => {
  const bR = r * 1.7;
  return (
    <>
      <defs>
        <radialGradient id={`${id}b`}><stop offset="0" stopColor="#2a2f45" stopOpacity={0.55} /><stop offset="1" stopColor="#2a2f45" stopOpacity={0} /></radialGradient>
        <radialGradient id={`${id}s`} cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#ffffff" /><stop offset="0.45" stopColor="#8fe3c0" /><stop offset="1" stopColor="#0a9a67" /></radialGradient>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd24a" stopOpacity={0.4} /><stop offset="1" stopColor="#ffd24a" stopOpacity={0.04} /></linearGradient>
      </defs>
      <ellipse cx={cx} cy={cy} rx={7.4 * s} ry={7.4 * s * SQ} fill="#e8ebf3" stroke={C.line} strokeWidth={4} />
      {cone > 0 && <polygon points={`${cx},${cy - H * s} ${cx - 5.4 * s},${cy + 0.4 * s} ${cx + 5.4 * s},${cy + 0.4 * s}`} fill={`url(#${id}c)`} opacity={cone} />}
      <ellipse cx={cx} cy={cy} rx={bR * s} ry={bR * s * SQ} fill={`url(#${id}b)`} opacity={blur} />
      {ell > 0 && <ellipse cx={cx} cy={cy} rx={6 * s} ry={6 * s * SQ} fill="rgba(123,97,255,0.28)" stroke={PURP} strokeWidth={6} opacity={ell} />}
      {dashed > 0 && <ellipse cx={cx} cy={cy} rx={dashR * s} ry={dashR * s * SQ} fill="none" stroke={PURP} strokeWidth={6} strokeDasharray="14 10" opacity={dashed} />}
      <circle cx={cx} cy={cy - r * s} r={r * s} fill={`url(#${id}s)`} stroke={GREEN} strokeWidth={4} opacity={ballOp} />
      <line x1={cx} y1={cy - H * s} x2={cx} y2={cy - H * s - 90} stroke={C.muted} strokeWidth={4} />
      <circle cx={cx} cy={cy - H * s} r={s * 0.75} fill="rgba(255,210,74,0.30)" />
      <circle cx={cx} cy={cy - H * s} r={s * 0.4} fill="#ffd24a" stroke="#e0a800" strokeWidth={4} />
    </>
  );
};
const HLab: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; op?: number }> = ({ x, y, tex, size = 52, color = C.ink, op = 1 }) =>
  op > 0 ? (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: op, whiteSpace: 'nowrap', background: 'rgba(246,247,251,0.85)', borderRadius: 12, padding: '0 8px', lineHeight: 1.15, fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  ) : null;
const QPill: React.FC<{ x: number; y: number; op: number; text?: string; color?: string }> = ({ x, y, op, text = '?', color = PURP }) =>
  op > 0 ? (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: op, background: '#fff', border: `5px solid ${color}`, borderRadius: 999, padding: '2px 26px', fontSize: text === '?' ? 70 : 46, fontWeight: 900, color, boxShadow: '0 6px 18px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>{text}</div>
  ) : null;

// ---------- panel pieces ----------
const Row: React.FC<{ y: number; tex: string; size?: number; start: number; end?: number; color?: string; x?: number }> = ({ y, tex, size = 54, start, end, color = C.ink, x = PX }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return o > 0 ? (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)`, whiteSpace: 'nowrap', fontWeight: 800 }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  ) : null;
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; bg?: string; w?: number; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = C.line, bg = C.card, w, size = 46, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  return o > 0 ? (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)`, background: bg, border: `5px solid ${color}`, borderRadius: 22, padding: '10px 22px', fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
      {children}
    </div>
  ) : null;
};
const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const CHOICES = ['9\\pi', '\\dfrac{225\\pi}{16}', '16\\pi', '\\dfrac{576\\pi}{25}', '36\\pi'];
const QCard: React.FC<{ x: number; y: number; w: number; size?: number; hl?: number; text?: string }> = ({ x, y, w, size = 40, hl = 0, text }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 24px rgba(30,40,80,0.07)' }}>
    {text ?? (
      <>
        A ball of radius 3 rests on a flat table. A small lamp L hangs 8 above the table, directly above the center of the ball.{' '}
        <span style={{ background: `linear-gradient(90deg, rgba(245,158,11,0.35) ${hl * 100}%, transparent ${hl * 100}%)`, borderRadius: 8 }}>What is the area of the ball&apos;s shadow on the table?</span>
      </>
    )}
  </div>
);
const ChoiceChips: React.FC<{ x: number; y: number; starts: number[]; end?: number; sel?: number; selColor?: string }> = ({ x, y, starts, end, sel, selColor = OK }) => (
  <>
    {CHOICES.map((c, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      return (
        <Chip key={i} x={x + col * 440} y={y + row * 156} start={starts[i]} end={end} w={420} color={sel === i ? selColor : C.line} bg={sel === i ? 'rgba(33,196,93,0.14)' : C.card}>
          <span style={{ color: C.muted, fontSize: 36 }}>{'ABCDE'[i]}</span><Tex tex={c} size={50} />
        </Chip>
      );
    })}
  </>
);

// ================= scenes =================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cx = 960, cy = 690, s = 54;
  const a = ease(f, l(0, 0.3), 16), b = ease(f, l(0, 0.6), 16);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <View3 id="in" cx={cx} cy={cy} s={s} />
        <g opacity={a}>
          <line x1={cx - 3 * s} y1={cy + 12} x2={cx + 3 * s} y2={cy + 12} stroke={GREEN} strokeWidth={9} strokeLinecap="round" />
          <line x1={cx - 3 * s} y1={cy - 6} x2={cx - 3 * s} y2={cy + 30} stroke={GREEN} strokeWidth={7} />
          <line x1={cx + 3 * s} y1={cy - 6} x2={cx + 3 * s} y2={cy + 30} stroke={GREEN} strokeWidth={7} />
        </g>
        <g opacity={b}>
          <line x1={cx - 3 * s} y1={cy + 88} x2={cx + 3 * s} y2={cy + 88} stroke={PURP} strokeWidth={9} strokeDasharray="22 14" opacity={0.45} strokeLinecap="round" />
        </g>
      </svg>
      <HLab x={cx - 3.9 * s - 70} y={cy + 12} tex="\text{the ball}" size={44} color={GREEN} op={a} />
      <HLab x={cx + 3 * s + 110} y={cy + 88} tex="\text{its shadow}" size={44} color={PURP} op={b} />
      <QPill x={cx} y={cy + 88} op={b} text="?" />
      <QPill x={1550} y={250} op={ease(f, l(0, 0.2), 14)} text="Which is wider?" />
    </>
  );
};

const QuestionScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cx = 1450, cy = 740, s = 44;
  const hl = ease(f, l(2, 0.1), 40);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <View3 id="q" cx={cx} cy={cy} s={s} blur={1 - 0.15 * hl} />
        <g opacity={ease(f, l(0, 0.5), 12)}>
          <line x1={cx} y1={cy - 3 * s} x2={cx + 3 * s} y2={cy - 3 * s} stroke={GREEN} strokeWidth={7} strokeLinecap="round" />
        </g>
        <g opacity={ease(f, l(1, 0.3), 14)}>
          <line x1={cx} y1={cy - 8 * s} x2={cx} y2={cy} stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" />
          <line x1={cx - 3.4 * s} y1={cy} x2={cx - 3.4 * s} y2={cy - 8 * s} stroke={C.ink} strokeWidth={6} />
          <line x1={cx - 3.7 * s} y1={cy} x2={cx - 3.1 * s} y2={cy} stroke={C.ink} strokeWidth={6} />
          <line x1={cx - 3.7 * s} y1={cy - 8 * s} x2={cx - 3.1 * s} y2={cy - 8 * s} stroke={C.ink} strokeWidth={6} />
        </g>
      </svg>
      <HLab x={cx + 1.5 * s} y={cy - 3 * s - 34} tex="3" size={56} color={GREEN} op={ease(f, l(0, 0.5), 12)} />
      <HLab x={cx - 4.2 * s} y={cy - 4 * s} tex="8" size={56} op={ease(f, l(1, 0.3), 14)} />
      <HLab x={cx - 1.2 * s} y={cy - 8 * s - 40} tex="L" size={50} color="#b58300" />
      <QPill x={cx + 2.9 * s} y={cy + 0.5 * s} op={ease(f, l(2, 0.2), 14)} />
      <QCard x={60} y={130} w={880} hl={hl} />
      <ChoiceChips x={60} y={440} starts={[l(3, 0.1), l(3, 0.45), l(3, 0.75), l(4, 0.1), l(4, 0.55)]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cx = 1230, cy = 760, s = 50;
  const cone = ease(f, l(0, 0.15), 20);
  const turn = ease(f, l(1, 0.05), 50), dash = ease(f, l(1, 0.6), 14);
  const ry = 4.6 * s * SQ, rx = 4.6 * s;
  const ang = (a: number) => [cx + rx * Math.cos(a), cy - 3 * s + ry * Math.sin(a)];
  const a0 = Math.PI * 0.15, a1 = a0 + turn * Math.PI * 1.5;
  const A = ang(a0), B = ang(a1);
  const dirx = -Math.sin(a1) * rx, diry = Math.cos(a1) * ry, n = Math.hypot(dirx, diry);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <View3 id="as" cx={cx} cy={cy} s={s} cone={cone} dashed={dash} dashR={4.4} />
        {turn > 0 && turn < 1.01 && (
          <g opacity={ease(f, l(1, 0.05), 6) * (1 - dash)}>
            <path d={`M ${A.join(' ')} A ${rx} ${ry} 0 ${turn > 0.67 ? 1 : 0} 1 ${B.join(' ')}`} fill="none" stroke={ACR} strokeWidth={8} strokeLinecap="round" />
            <polygon points={`${B[0]},${B[1]} ${B[0] - (dirx / n) * 26 - (diry / n) * 14},${B[1] - (diry / n) * 26 + (dirx / n) * 14} ${B[0] - (dirx / n) * 26 + (diry / n) * 14},${B[1] - (diry / n) * 26 - (dirx / n) * 14}`} fill={ACR} />
          </g>
        )}
        <g opacity={ease(f, l(2, 0.1), 12)}>
          <line x1={cx} y1={cy} x2={cx + 4.4 * s} y2={cy} stroke={PURP} strokeWidth={8} strokeLinecap="round" />
        </g>
      </svg>
      <HLab x={cx + 2.2 * s} y={cy - 30} tex="x" size={60} color={PURP} op={ease(f, l(2, 0.1), 12)} />
      <QPill x={cx + 4.4 * s + 170} y={cy - 70} op={dash} text="not to scale" color={C.muted} />
      <Chip x={60} y={200} start={l(0, 0.1)} color={ACR} bg="rgba(249,115,22,0.10)" size={44}>Hidden from the lamp = shadow</Chip>
      <Chip x={60} y={330} start={l(1, 0.7)} color={PURP} bg={C.violetSoft} size={44}>Same from every side: a circle</Chip>
      <Row x={80} y={470} tex="\text{area}=\pi x^2" size={64} start={l(2, 0.35)} color={PURP} />
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={900} hl={1} />
    <ChoiceChips x={60} y={440} starts={[0, 3, 6, 9, 12]} />
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

// ---------- Solution 1 ----------
const Slice: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  const cut = ease(f, l(0, 0.1), 24), cross = ease(f, l(0, 0.55), 20);
  const fan = ease(f, l(1, 0.05), 24);
  const sweep = ease(f, l(2, 0.2), 50);
  const th = 22 + (36.87 - 22) * sweep;
  const sw = rayEnd(sweep >= 1 ? 36.87 : th);
  const main = ease(f, l(2, 0.65), 12);
  const radius = ease(f, l(3, 0.15), 16), rm = ease(f, l(3, 0.55), 10);
  const pl = pulse(f, l(4, 0.05), l(4, 0.5)), alt = ease(f, l(4, 0.5), 16) * (1 - ease(f, l(5, 0), 14));
  const hitA = [-34, -28, -20, -12, -5, 5, 12, 20, 28, 34];
  const missA = [-45, -43, -40, 40, 43, 45];
  const shadeDark = ease(f, l(2, 0.75), 14);
  const A1: V = [1.5, 6], A2: V = [3.6, 3.2];
  return (
    <>
      <Cross op={cross}>
        <Base g={g} vert={0.6} />
        {fan > 0 && sweep < 0.02 && [...hitA, ...missA].map((a, i) => <Ln key={i} g={g} a={L1} b={rayEnd(Math.abs(a)).map((v, k) => (k === 0 ? Math.sign(a) * v : v)) as V} color={RAY} w={4} op={0.8 * fan} p={fan} />)}
        {sweep >= 0.02 && <Ln g={g} a={L1} b={sw} color={RAY} w={7} />}
        <Ln g={g} a={[-6, 0]} b={[6, 0]} color={PURP} w={14} op={shadeDark} />
        <Ln g={g} a={L1} b={[-6, 0]} color={RAY} w={4} op={0.4 * main} />
        <Ln g={g} a={O1} b={T1} color={GREEN} w={7} op={radius} />
        <Rm g={g} at={T1} u={[-0.8, -0.6]} v={[-0.6, 0.8]} op={rm} sz={22} />
        <Ln g={g} a={O1} b={A1} color={C.muted} w={4} dash="10 8" op={alt} />
        <Ln g={g} a={O1} b={A2} color={C.muted} w={4} dash="10 8" op={alt} />
        <Dt g={g} p={A1} color={C.muted} r={7} op={alt} /><Dt g={g} p={A2} color={C.muted} r={7} op={alt} />
        <Dt g={g} p={T1} color={ACR} r={11 + 8 * pl} op={radius} />
        <Dt g={g} p={E1} color={PURP} r={14} op={shadeDark} />
        <Dt g={g} p={[-6, 0]} color={PURP} r={14} op={shadeDark} />
      </Cross>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - cross }}>
        <View3 id="sl" cx={960} cy={760} s={52} blur={1 - cut * 0.4} />
        <polygon points={`${960 - 6.4 * 52},${760} ${960 + 6.4 * 52},${760} ${960 + 6.4 * 52},${760 - 9.5 * 52} ${960 - 6.4 * 52},${760 - 9.5 * 52}`} fill="rgba(60,131,246,0.10)" stroke={BES} strokeWidth={5} opacity={cut} />
      </svg>
      <Chip x={PX} y={200} start={l(1, 0.2)} end={l(2, 0)} color={RAY} bg="rgba(245,158,11,0.12)" size={44}>Blocked or lit?</Chip>
      <Chip x={PX} y={200} start={l(2, 0.7)} color={PURP} bg={C.violetSoft} size={44}>The edge ray just touches</Chip>
      <Chip x={PX} y={330} start={l(4, 0.1)} color={ACR} bg="rgba(249,115,22,0.10)" size={44}>Closest spot to the center</Chip>
      <Chip x={PX} y={460} start={l(5, 0.1)} color={GREEN} bg="rgba(12,194,129,0.12)" size={44}>Shortest path = right angle</Chip>
    </>
  );
};

const Tangent: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  const three = ease(f, l(0, 0.5), 14), eight = ease(f, l(1, 0.1), 14), five = ease(f, l(1, 0.6), 14);
  const tri = ease(f, l(2, 0.1), 16), four = ease(f, l(3, 0.5), 14);
  const p5 = pulse(f, l(2, 0.1), l(2, 0.45)), p3 = pulse(f, l(2, 0.5), l(2, 0.95));
  return (
    <>
      <Cross>
        <Base g={g} vert={1} />
        <Ln g={g} a={L1} b={E1} color={RAY} w={6} />
        <Dt g={g} p={E1} color={PURP} r={13} />
        <Poly g={g} pts={[L1, T1, O1]} fill="rgba(60,131,246,0.22)" op={tri} />
        <Ln g={g} a={O1} b={T1} color={GREEN} w={7} />
        <Rm g={g} at={T1} u={[-0.8, -0.6]} v={[-0.6, 0.8]} sz={22} />
        <Ln g={g} a={[0, 0]} b={[0, 3]} color={GREEN} w={9} op={three} />
        <Brk g={g} x={-3.6} y0={0} y1={8} op={eight} />
        <Dt g={g} p={T1} color={ACR} r={11} />
      </Cross>
      <Lab g={g} at={[-0.5, 1.5]} tex="3" color={GREEN} op={three} />
      <Lab g={g} at={[-3.95, 4]} tex="8" op={eight} />
      <Lab g={g} at={[-0.5, 5.5]} tex="5" size={52 + 14 * p5} color={p5 > 0.3 ? BES : C.ink} op={five} />
      <Lab g={g} at={[1.45, 3.55]} tex="3" size={52 + 14 * p3} color={GREEN} op={tri} />
      <Lab g={g} at={[1.95, 6.95]} tex="4" color={BES} op={four} />
      <Row y={200} tex="8-3=5" start={l(1, 0.4)} />
      <Row y={320} tex="5^2-3^2=25-9=16" size={54} start={l(3, 0.15)} />
      <Row y={430} tex="16=4^2" size={54} start={l(3, 0.5)} />
    </>
  );
};

const Similar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  const back = ease(f, l(6, 0.05), 20);
  const big = ease(f, l(0, 0.1), 16);
  const arcs = ease(f, l(1, 0.1), 12), marks = ease(f, l(1, 0.4), 12);
  const copy = ease(f, l(2, 0.05), 18) * (1 - ease(f, l(4, 0), 12));
  const hiS = pulse(f, l(2, 0.3), l(3, 0));
  const hiB = ease(f, l(3, 0.05), 14);
  // copy of the small triangle: right angle bottom-left at (1300,720), across 3 (horizontal), beside 4 (vertical)
  const u = 50, C0: V = [1330, 770];
  const tc = (x: number, y: number): V => [C0[0] + x * u, C0[1] - y * u];
  const cA = tc(0, 0), cB = tc(3, 0), cC = tc(0, 4);
  const sixB = ease(f, l(6, 0.3), 14), twelveB = ease(f, l(6, 0.6), 14);
  const s3 = 52, cx = 760, cy = 700;
  return (
    <>
      <Cross op={1 - back}>
        <Base g={g} vert={1} />
        <Poly g={g} pts={[L1, D0, E1]} fill="rgba(123,97,255,0.16)" op={big} />
        <Poly g={g} pts={[L1, T1, O1]} fill="rgba(60,131,246,0.22)" />
        <Ln g={g} a={L1} b={E1} color={RAY} w={6} />
        <Ln g={g} a={O1} b={T1} color={GREEN} w={7} />
        <Ln g={g} a={D0} b={E1} color={PURP} w={10} op={big} />
        <Ln g={g} a={L1} b={D0} color={BES} w={6} op={big} />
        <Arc g={g} c={L1} r={80} a0={-90} a1={-90 + 36.87} color={RED} op={arcs} />
        <Rm g={g} at={T1} u={[-0.8, -0.6]} v={[-0.6, 0.8]} sz={22} op={marks} />
        <Rm g={g} at={D0} u={[0, 1]} v={[1, 0]} sz={26} op={marks} />
        <Dt g={g} p={E1} color={PURP} r={13} />
        <Dt g={g} p={T1} color={ACR} r={11} />
      </Cross>
      <Lab g={g} at={[-3.95, 4]} tex="8" color={BES} size={52 + 16 * hiB} op={(1 - back) * big} />
      <Lab g={g} at={[3, 0.62]} tex="x" color={ACR} size={58 + 16 * hiB} op={(1 - back) * big} />
      <Lab g={g} at={[1.45, 3.55]} tex="3" size={52 + 16 * hiS} color={ACR} op={(1 - back) * (1 - ease(f, l(4, 0), 12) * 0.0)} />
      <Lab g={g} at={[1.95, 6.95]} tex="4" size={52 + 16 * hiS} color={BES} op={(1 - back)} />
      <Lab g={g} at={[-0.5, 5.5]} tex="5" op={(1 - back)} />
      <Chip x={PX} y={150} start={l(1, 0.5)} end={l(6, 0)} color={RED} bg="rgba(239,67,67,0.08)" size={48}>similar triangles</Chip>
      {copy > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: copy }}>
          <polygon points={`${cA},${cB},${cC}`} fill="rgba(60,131,246,0.18)" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
          <polyline points={`${cA[0]},${cA[1] - 24} ${cA[0] + 24},${cA[1] - 24} ${cA[0] + 24},${cA[1]}`} fill="none" stroke={C.ink} strokeWidth={4} />
          <path d={`M ${cC[0] + 22} ${cC[1] + 35} A 50 50 0 0 0 ${cC[0] + 0} ${cC[1] + 50}`} fill="none" stroke={RED} strokeWidth={7} />
        </svg>
      )}
      <HLab x={cA[0] + 1.5 * u} y={cA[1] + 38} tex="3" size={56} color={ACR} op={copy} />
      <HLab x={cA[0] - 36} y={cA[1] - 2 * u} tex="4" size={56} color={BES} op={copy} />
      <HLab x={cB[0] - 28} y={cC[1] + 110} tex="5" size={52} op={copy * ease(f, l(2, 0.2), 10)} />
      <Row y={280} tex="\dfrac{\textcolor{#f97316}{x}}{\textcolor{#3c83f6}{8}}=\dfrac{\textcolor{#f97316}{3}}{\textcolor{#3c83f6}{4}}" size={64} start={l(3, 0.5)} end={l(6, 0)} />
      <Row y={485} tex="x=8\cdot\dfrac34=6" size={64} start={l(4, 0.3)} end={l(6, 0)} color={PURP} />
      <Row y={685} tex="\pi\cdot6^2=36\pi" size={64} start={l(5, 0.1)} end={l(6, 0)} />
      <Chip x={PX + 420} y={685} start={l(5, 0.5)} end={l(6, 0)} color={OK} bg="rgba(33,196,93,0.14)" size={54}>E</Chip>
      <Chime at={at(scene, 5, 1)} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: back }}>
        <View3 id="si" cx={cx} cy={cy} s={s3} blur={0} ell={back} />
        <g opacity={sixB}><line x1={cx - 3 * s3} y1={cy + 6} x2={cx + 3 * s3} y2={cy + 6} stroke={GREEN} strokeWidth={9} strokeLinecap="round" /></g>
        <g opacity={twelveB}><line x1={cx - 6 * s3} y1={cy + 52} x2={cx + 6 * s3} y2={cy + 52} stroke={PURP} strokeWidth={9} strokeLinecap="round" /></g>
      </svg>
      <HLab x={cx - 3 * s3 - 50} y={cy + 6} tex="6" size={58} color={GREEN} op={sixB} />
      <HLab x={cx + 6 * s3 + 70} y={cy + 52} tex="12" size={58} color={PURP} op={twelveB} />
      <Row x={1230} y={300} tex="12=2\times6" size={72} start={l(6, 0.7)} color={PURP} />
      <Chip x={1230} y={440} start={l(6, 0.85)} color={OK} bg="rgba(33,196,93,0.12)" size={46}>wider, by double</Chip>
    </>
  );
};

// ---------- Solution 2 ----------
const Tangents: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  const pl = pulse(f, l(0, 0.2), l(0, 0.8)), rm = ease(f, l(0, 0.55), 12);
  const ray = ease(f, l(1, 0.05), 20);
  const hiE = ease(f, l(1, 0.5), 14);
  const eo = ease(f, l(2, 0.05), 16), fold = ease(f, l(2, 0.35), 40);
  const ticks = ease(f, l(2, 0.8), 12);
  const xs = ease(f, l(3, 0.15), 12), xr = ease(f, l(3, 0.6), 12);
  const four = ease(f, l(4, 0.1), 12), mini = ease(f, l(4, 0.3), 14);
  const th: V = mix(D0, T1, fold);
  const mid = (a: V, b: V): V => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const tk = (a: V, b: V, op: number) => {
    const m = px(g, mid(a, b));
    const d = [b[0] - a[0], b[1] - a[1]], n = Math.hypot(d[0], d[1]);
    const nx = (-d[1] / n) * 16, ny = (d[0] / n) * 16;
    return <line x1={m[0] - nx} y1={m[1] + ny} x2={m[0] + nx} y2={m[1] - ny} stroke={ACR} strokeWidth={8} opacity={op} />;
  };
  const u = 55, c0: V = [1380, 700];
  return (
    <>
      <Cross>
        <Base g={g} vert={0} />
        <Ln g={g} a={L1} b={E1} color={RAY} w={6} op={ray} p={ray} />
        <Ln g={g} a={D0} b={E1} color={PURP} w={13} op={hiE} />
        <Ln g={g} a={T1} b={E1} color={PURP} w={13} op={hiE} />
        <Ln g={g} a={O1} b={D0} color={GREEN} w={7} op={ease(f, l(0, 0.4), 12)} />
        <Ln g={g} a={O1} b={T1} color={GREEN} w={7} op={ease(f, l(2, 0.1), 12)} />
        <Poly g={g} pts={[E1, th, O1]} fill="rgba(60,131,246,0.26)" op={eo * (1 - ease(f, l(3, 0), 12) * 0.6)} />
        <Ln g={g} a={E1} b={O1} color={BES} w={5} dash="12 9" op={eo} p={eo} />
        <Rm g={g} at={D0} u={[0, 1]} v={[1, 0]} sz={26} op={rm} />
        {tk(D0, E1, ticks)}{tk(T1, E1, ticks)}
        <Dt g={g} p={D0} color={ACR} r={11 + 8 * pl} op={ease(f, l(0, 0.2), 8)} />
        <Dt g={g} p={E1} color={PURP} r={13} op={ray} />
        <Dt g={g} p={T1} color={ACR} r={11} op={ease(f, l(1, 0.5), 8)} />
      </Cross>
      <Lab g={g} at={[3, 0.87]} tex="x" size={60} color={PURP} op={xs} />
      <Lab g={g} at={[5.0, 3.05]} tex="x" size={60} color={PURP} op={xr} />
      <Lab g={g} at={[1.95, 6.95]} tex="4" color={BES} op={four} />
      <Chip x={PX} y={170} start={l(1, 0.4)} color={PURP} bg={C.violetSoft} size={44}>two touching lines</Chip>
      <Chip x={PX} y={290} start={l(2, 0.6)} color={ACR} bg="rgba(249,115,22,0.10)" size={44}>fold: same length</Chip>
      {mini > 0 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: mini }}>
          <polygon points={`${c0},${[c0[0] + 3 * u, c0[1]]},${[c0[0], c0[1] - 4 * u]}`} fill="rgba(60,131,246,0.18)" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
        </svg>
      )}
      <HLab x={c0[0] + 1.5 * u} y={c0[1] + 38} tex="3" size={54} color={GREEN} op={mini} />
      <HLab x={c0[0] - 34} y={c0[1] - 2 * u} tex="4" size={54} color={BES} op={mini} />
      <HLab x={c0[0] + 2.1 * u + 28} y={c0[1] - 2.2 * u} tex="5" size={54} op={mini} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  const tri = ease(f, l(0, 0.1), 16);
  const lift = ease(f, l(6, 0.2), 30);
  const sq = 52, ys = [170, 250, 330, 410, 490, 570, 650];
  return (
    <>
      <Cross>
        <Base g={g} ballLift={lift} vert={0.7} ballOp={1} />
        <Poly g={g} pts={[L1, D0, E1]} fill="rgba(123,97,255,0.14)" op={tri * (1 - lift)} />
        <Ln g={g} a={L1} b={E1} color={RAY} w={6} op={1 - lift} />
        <Ln g={g} a={D0} b={E1} color={PURP} w={10} op={tri * (1 - lift)} />
        <Dt g={g} p={E1} color={PURP} r={13} op={1 - lift} />
        <Dt g={g} p={T1} color={ACR} r={9} op={1 - lift} />
      </Cross>
      <Lab g={g} at={[-0.5, 5.5]} tex="8" op={tri * (1 - lift)} />
      <Lab g={g} at={[3, 0.62]} tex="x" size={58} color={PURP} op={tri * (1 - lift)} />
      <Lab g={g} at={[1.95, 6.95]} tex="4" color={BES} op={tri * (1 - lift)} />
      <Lab g={g} at={[4.7, 2.85]} tex="x" size={58} color={PURP} op={tri * (1 - lift)} />
      <Lab g={g} at={[4.1, 5.35]} tex="x+4" size={52} color={ACR} op={ease(f, l(0, 0.6), 12) * (1 - lift)} />
      <Row y={ys[0]} tex="(x+4)^2=x^2+64" size={sq} start={l(1, 0.5)} end={l(2, 0.1)} />
      <HLab x={290} y={450} tex="8^2=64" size={48} op={ease(f, l(1, 0.65), 12) * (1 - lift)} color={BES} />
      <Row y={ys[0]} tex="x^2+8x+16=x^2+64" size={sq} start={l(2, 0.5)} />
      <Row y={ys[1]} tex="\cancel{x^2}+8x+16=\cancel{x^2}+64" size={sq} start={l(3, 0.15)} />
      <Row y={ys[2]} tex="8x+16=64" size={sq} start={l(3, 0.55)} />
      <Row y={ys[3]} tex="8x=48" size={sq} start={l(4, 0.1)} />
      <Row y={ys[4]} tex="x=6" size={sq} start={l(4, 0.3)} color={PURP} />
      <Row y={ys[5]} tex="\pi\cdot6^2=36\pi" size={sq} start={l(4, 0.55)} />
      <Chime at={at(scene, 4, 1)} />
      <Chip x={1160} y={740} start={l(5, 0.2)} end={l(6, 0.1)} color={PURP} bg={C.violetSoft} size={36}>Ball on the table → equal tangents</Chip>
      <Chip x={1160} y={740} start={l(6, 0.4)} color={BES} bg="rgba(60,131,246,0.10)" size={36}>Ball floating → Solution 1</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  const pA = ease(f, l(0, 0), 12) * (1 - ease(f, l(2, 0), 10));
  const swing = ease(f, l(1, 0.15), 40);
  const pB = vis(f, l(2, 0), l(4, 0), 10);
  const pBcross = ease(f, l(3, 0.1), 20);
  const pC = vis(f, l(4, 0), l(5, 0), 10);
  const pD = ease(f, l(5, 0), 12);
  const chunk = ease(f, l(6, 0.2), 16);
  const showTrue = ease(f, l(6, 0.2), 14);
  const dTrap: V = [4.8, 0], dMid: V = [3, 3];
  const card = (a: number, b: number | undefined, label: string, tex: string, key: string) => (
    <Chip key={key} x={PX} y={140} start={a} end={b} color={RED} bg="rgba(239,67,67,0.10)" size={54}>
      <span>{label}</span><Tex tex={tex} size={56} color={RED} />
    </Chip>
  );
  return (
    <>
      <Cross>
        <Base g={g} vert={0.4} />
        {/* A: parallel rays swing into rays from the lamp */}
        {pA > 0 && (
          <>
            <Ln g={g} a={mix([3, 8], L1, swing)} b={mix([3, 0], E1, swing)} color={RAY} w={6} op={pA} />
            <Ln g={g} a={mix([-3, 8], L1, swing)} b={mix([-3, 0], [-6, 0], swing)} color={RAY} w={6} op={pA} />
            <Ln g={g} a={[-3, 0]} b={[3, 0]} color={RED} w={14} op={pA * (1 - swing)} />
            <Ln g={g} a={mix([-3, 0], [-6, 0], swing)} b={mix([3, 0], E1, swing)} color={swing > 0.05 ? PURP : RED} w={14} op={pA * swing} />
          </>
        )}
        {/* B */}
        {pB > 0 && (
          <>
            <Ln g={g} a={L1} b={E1} color={RAY} w={6} op={pB} />
            <Ln g={g} a={[0, 3]} b={[3.75, 3]} color={RED} w={8} dash="12 9" op={pB} />
            <Dt g={g} p={[3.75, 3]} color={RED} r={11} op={pB} />
            <Ln g={g} a={[3.75, 3]} b={E1} color={RED} w={6} op={pB * pBcross} p={pBcross} />
            <Brk g={g} x={-3.6} y0={0} y1={8} op={pB * pBcross} color={C.muted} />
          </>
        )}
        {/* C */}
        {pC > 0 && (
          <>
            <Ln g={g} a={L1} b={E1} color={RAY} w={6} op={pC} />
            <Ln g={g} a={L1} b={T1} color={RED} w={12} op={pC} />
            <Ln g={g} a={[0, 0]} b={[4, 0]} color={RED} w={14} dash="14 10" op={pC * ease(f, l(4, 0.5), 14)} />
          </>
        )}
        {/* D */}
        {pD > 0 && (
          <>
            <Ln g={g} a={L1} b={dTrap} color={RED} w={6} dash="14 9" op={pD} />
            <Dt g={g} p={dMid} color={RED} r={11} op={pD} />
            <Ln g={g} a={D0} b={dTrap} color={RED} w={14} op={pD} />
            <Ln g={g} a={[24 / 17, 96 / 17]} b={dMid} color={RED} w={14} op={chunk} />
            <Ln g={g} a={L1} b={E1} color={RAY} w={7} op={showTrue} />
            <Dt g={g} p={T1} color={ACR} r={11} op={showTrue} />
            <Dt g={g} p={E1} color={PURP} r={13} op={showTrue} />
          </>
        )}
      </Cross>
      {card(l(0, 0), l(2, 0), 'A', '9\\pi', 'a')}
      <Row y={270} tex="\pi\cdot3^2=9\pi" start={l(0, 0.5)} end={l(2, 0)} color={RED} />
      <Chip x={PX} y={400} start={l(1, 0.5)} end={l(2, 0)} color={PURP} bg={C.violetSoft} size={42}>rays spread out: wider</Chip>
      {card(l(2, 0), l(4, 0), 'B', '\\dfrac{225\\pi}{16}', 'b')}
      <Row y={345} tex="5\cdot\dfrac34=\dfrac{15}{4}" start={l(2, 0.35)} end={l(4, 0)} color={RED} />
      <Row y={490} tex="\pi\left(\dfrac{15}{4}\right)^2=\dfrac{225\pi}{16}" size={48} start={l(2, 0.65)} end={l(4, 0)} color={RED} />
      <Lab g={g} at={[1.9, 3.5]} tex="\dfrac{15}{4}" size={48} color={RED} op={pB * ease(f, l(2, 0.35), 10)} />
      <Lab g={g} at={[-4.25, 4]} tex="8" op={pB * pBcross} />
      <Lab g={g} at={[-0.55, 5.5]} tex="5" color={RED} op={pB * pBcross} />
      {card(l(4, 0), l(5, 0), 'C', '16\\pi', 'c')}
      <Row y={290} tex="\pi\cdot4^2=16\pi" start={l(4, 0.35)} end={l(5, 0)} color={RED} />
      <Lab g={g} at={[1.95, 6.95]} tex="4" size={64} color={RED} op={pC} />
      <Chip x={PX} y={420} start={l(4, 0.6)} end={l(5, 0)} color={PURP} bg={C.violetSoft} size={42}>a slanted piece, not the table</Chip>
      {card(l(5, 0), undefined, 'D', '\\dfrac{576\\pi}{25}', 'd')}
      <Row y={345} tex="8\cdot\dfrac35=\dfrac{24}{5}" start={l(5, 0.4)} color={RED} />
      <Row y={490} tex="\pi\left(\dfrac{24}{5}\right)^2=\dfrac{576\pi}{25}" size={48} start={l(5, 0.7)} color={RED} />
      <Chip x={PX} y={670} start={l(6, 0.3)} color={RED} bg="rgba(239,67,67,0.08)" size={42}>cuts through the ball!</Chip>
    </>
  );
};

// ---------- variant ----------
const VQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cx = 1330, cy = 760, s = 42;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <View3 id="vq" cx={cx} cy={cy} s={s} r={4} H={9} />
        <g opacity={ease(f, l(0, 0.5), 12)}><line x1={cx} y1={cy - 4 * s} x2={cx + 4 * s} y2={cy - 4 * s} stroke={GREEN} strokeWidth={7} strokeLinecap="round" /></g>
        <g opacity={ease(f, l(0, 0.75), 12)}>
          <line x1={cx - 4.4 * s} y1={cy} x2={cx - 4.4 * s} y2={cy - 9 * s} stroke={C.ink} strokeWidth={6} />
          <line x1={cx - 4.7 * s} y1={cy} x2={cx - 4.1 * s} y2={cy} stroke={C.ink} strokeWidth={6} />
          <line x1={cx - 4.7 * s} y1={cy - 9 * s} x2={cx - 4.1 * s} y2={cy - 9 * s} stroke={C.ink} strokeWidth={6} />
        </g>
      </svg>
      <HLab x={cx + 2 * s} y={cy - 4 * s - 34} tex="4" size={56} color={GREEN} op={ease(f, l(0, 0.5), 12)} />
      <HLab x={cx - 5.1 * s} y={cy - 4.5 * s} tex="9" size={56} op={ease(f, l(0, 0.75), 12)} />
      <QPill x={cx} y={cy + 0.7 * s} op={ease(f, l(0, 0.8), 12)} />
      <QCard x={60} y={160} w={640} size={44} text="Now the ball has radius 4, and the lamp hangs 9 above the table." />
      <Row x={80} y={420} tex="\text{area of the shadow}=\;?" size={54} start={l(0, 0.8)} color={PURP} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const cx = 1000, cy = 760, s = 40;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <View3 id="t2" cx={cx} cy={cy} s={s} r={4} H={9} />
        <line x1={cx} y1={cy - 4 * s} x2={cx + 4 * s} y2={cy - 4 * s} stroke={GREEN} strokeWidth={7} strokeLinecap="round" />
        <line x1={cx - 4.4 * s} y1={cy} x2={cx - 4.4 * s} y2={cy - 9 * s} stroke={C.ink} strokeWidth={6} />
        <line x1={cx - 4.7 * s} y1={cy} x2={cx - 4.1 * s} y2={cy} stroke={C.ink} strokeWidth={6} />
        <line x1={cx - 4.7 * s} y1={cy - 9 * s} x2={cx - 4.1 * s} y2={cy - 9 * s} stroke={C.ink} strokeWidth={6} />
      </svg>
      <HLab x={cx + 2 * s} y={cy - 4 * s - 34} tex="4" size={56} color={GREEN} />
      <HLab x={cx - 5.1 * s} y={cy - 4.5 * s} tex="9" size={56} />
      <QPill x={cx} y={cy + 0.7 * s} op={1} />
      <QCard x={60} y={160} w={560} size={42} text="Ball radius 4, lamp 9 above the table. Area of the shadow?" />
      <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
    </>
  );
};

const VarA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G2;
  const O: V = [0, 4], L: V = [0, 9], T: V = [2.4, 7.2], E: V = [12, 0];
  const tri = ease(f, l(0, 0.4), 14), three = ease(f, l(1, 0.5), 14);
  const big = ease(f, l(2, 0.05), 14), hi = ease(f, l(2, 0.4), 14);
  const end = ease(f, l(4, 0), 12);
  const u = 50, a0: V = [1270, 640], b0: V = [1735, 640];
  const sw = ease(f, l(4, 0.3), 14);
  const tri2 = (o: V, w: number, h: number, id: string) => (
    <>
      <polygon points={`${o},${[o[0] + w * u, o[1]]},${[o[0], o[1] - h * u]}`} fill="rgba(60,131,246,0.18)" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
      <polyline points={`${o[0]},${o[1] - 22} ${o[0] + 22},${o[1] - 22} ${o[0] + 22},${o[1]}`} fill="none" stroke={C.ink} strokeWidth={4} key={id} />
    </>
  );
  const lampBeside = 3, across = 4;
  void lampBeside; void across;
  return (
    <>
      <Cross>
        <Base g={g} vert={1} table={12.8} />
        <Poly g={g} pts={[L, D0, E]} fill="rgba(123,97,255,0.14)" op={big} />
        <Poly g={g} pts={[L, T, O]} fill="rgba(60,131,246,0.22)" op={tri} />
        <Ln g={g} a={L} b={E} color={RAY} w={6} op={tri} />
        <Ln g={g} a={O} b={T} color={GREEN} w={7} />
        <Rm g={g} at={T} u={[-0.8, -0.6]} v={[-0.6, 0.8]} sz={22} op={tri} />
        <Ln g={g} a={D0} b={E} color={PURP} w={10} op={big} />
        <Dt g={g} p={T} color={ACR} r={11} />
        <Dt g={g} p={E} color={PURP} r={13} op={big} />
      </Cross>
      <Lab g={g} at={[-0.5, 6.5]} tex="5" op={tri} />
      <Lab g={g} at={[1.45, 5.5]} tex="4" color={hi > 0.5 ? ACR : GREEN} size={52 + 14 * hi} op={tri} />
      <Lab g={g} at={[2.15, 8.8]} tex="3" color={BES} size={52 + 14 * hi} op={three} />
      <Lab g={g} at={[6, 0.7]} tex="x" size={58} color={ACR} op={big} />
      <Lab g={g} at={[-0.55, 4]} tex="9" color={BES} op={big} />
      <Row y={170} tex="9-4=5" start={l(0, 0.3)} end={l(2, 0)} />
      <Row y={270} tex="25-16=9=3^2" start={l(1, 0.15)} end={l(2, 0)} />
      <Row y={200} tex="\dfrac{\textcolor{#f97316}{x}}{\textcolor{#3c83f6}{9}}=\dfrac{\textcolor{#f97316}{4}}{\textcolor{#3c83f6}{3}}" size={64} start={l(2, 0.5)} end={l(4, 0)} />
      <Row y={390} tex="x=9\cdot\dfrac43=12" size={64} start={l(3, 0.05)} end={l(4, 0)} color={PURP} />
      <Row y={610} tex="\pi\cdot12^2=144\pi" size={64} start={l(3, 0.45)} end={l(4, 0)} />
      <Chime at={at(scene, 3, 1)} />
      {end > 0 && (
        <>
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: end }}>
            {tri2(a0, 4, 3, 'p')}
            {tri2(b0, 3, 4, 'q')}
          </svg>
          <HLab x={a0[0] + 2 * u} y={a0[1] + 38} tex="4" size={54} color={ACR} op={end} />
          <HLab x={a0[0] - 34} y={a0[1] - 1.5 * u} tex="3" size={54} color={BES} op={end} />
          <HLab x={b0[0] + 1.5 * u} y={b0[1] + 38} tex="3" size={54} color={ACR} op={end} />
          <HLab x={b0[0] - 34} y={b0[1] - 2 * u} tex="4" size={54} color={BES} op={end} />
          <HLab x={(a0[0] + b0[0]) / 2 + 60} y={a0[1] - 75} tex="\text{swap!}" size={52} color={RED} op={sw} />
          <HLab x={(a0[0] + b0[0]) / 2 + 60} y={a0[1] + 10} tex="\leftrightarrow" size={72} color={RED} op={sw} />
          <HLab x={a0[0] + 80} y={a0[1] - 250} tex="\text{this problem}" size={42} color={C.muted} op={end} />
          <HLab x={b0[0] + 80} y={b0[1] - 250} tex="\text{the first}" size={42} color={C.muted} op={end} />
        </>
      )}
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = G1;
  const grow = ease(f, l(1, 0.1), 30);
  const rm = ease(f, l(0, 0.6), 10);
  return (
    <>
      <Cross>
        <Base g={g} vert={0.5} />
        <Ln g={g} a={L1} b={E1} color={RAY} w={6} />
        <Ln g={g} a={O1} b={T1} color={GREEN} w={7} />
        <Poly g={g} pts={[L1, T1, O1]} fill="rgba(60,131,246,0.22)" />
        <Poly g={g} pts={[L1, D0, E1]} fill="rgba(123,97,255,0.16)" op={grow} />
        <Ln g={g} a={D0} b={E1} color={PURP} w={10} op={grow} />
        <Rm g={g} at={T1} u={[-0.8, -0.6]} v={[-0.6, 0.8]} sz={22} op={rm} />
        <Rm g={g} at={D0} u={[0, 1]} v={[1, 0]} sz={26} op={grow} />
        <Dt g={g} p={T1} color={ACR} r={11} />
      </Cross>
      <Chip x={PX} y={200} start={l(0, 0.3)} color={GREEN} bg="rgba(12,194,129,0.12)" size={46}>radius ⟂ touching ray</Chip>
      <Chip x={PX} y={340} start={l(1, 0.4)} color={PURP} bg={C.violetSoft} size={46}>bigger triangle, same shape</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: QuestionScene,
  asked: Asked,
  try1: Try1,
  'sol1-slice': Slice,
  'sol1-tangent': Tangent,
  'sol1-similar': Similar,
  'sol2-tangents': Tangents,
  'sol2-solve': Solve,
  traps: Traps,
  'variant-q': VQ,
  try2: Try2,
  'variant-a': VarA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 3D view, big. Lamp, ball with radius 3, height 8, edgeless blur with "?". No answer, no true edge.
export const Thumb: React.FC = () => {
  const cx = 330, cy = 560, s = 42;
  const lab = (x: number, y: number, t: string, col: string, size = 72) => (
    <text x={x} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" fill={col} paintOrder="stroke" stroke="#fff" strokeWidth={12}>{t}</text>
  );
  void clamp;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Same', <span key="w" style={{ color: C.red }}>width?</span>]}>
      <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
        <View3 id="th" cx={cx} cy={cy} s={s} />
        <line x1={cx} y1={cy - 3 * s} x2={cx + 3 * s} y2={cy - 3 * s} stroke={GREEN} strokeWidth={8} strokeLinecap="round" />
        {lab(cx + 1.5 * s, cy - 3 * s - 36, '3', GREEN)}
        <line x1={cx - 3.6 * s} y1={cy} x2={cx - 3.6 * s} y2={cy - 8 * s} stroke={C.ink} strokeWidth={7} />
        <line x1={cx - 3.9 * s} y1={cy} x2={cx - 3.3 * s} y2={cy} stroke={C.ink} strokeWidth={7} />
        <line x1={cx - 3.9 * s} y1={cy - 8 * s} x2={cx - 3.3 * s} y2={cy - 8 * s} stroke={C.ink} strokeWidth={7} />
        {lab(cx - 4.6 * s, cy - 4 * s, '8', C.ink)}
        {lab(cx, cy + 20, '?', PURP, 110)}
      </svg>
    </ThumbFrame>
  );
};
