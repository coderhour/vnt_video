import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-equal-sides-100-140';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = '#333333';
const GREY = '#7a8194';

type P2 = [number, number];
// ---- the figure (absolute px, y down, side 400, to scale) ----
const A: P2 = [160.5, 306.1], B: P2 = [230, 700], Cc: P2 = [630, 700], D: P2 = [936.4, 442.9];
const E: P2 = [430, 353.6], F: P2 = [560.5, 306.1];
const VA: P2 = [93.2, 324.1], VD: P2 = [887.1, 393.6];
type Q4 = { A: P2; D: P2 };
const Q1: Q4 = { A, D };
const Q2: Q4 = { A: VA, D: VD };

const pl = (f: number, s: number, d = 34) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));
const ang = (v: P2, a: P2) => Math.atan2(a[1] - v[1], a[0] - v[0]);
const dAng = (v: P2, a: P2, b: P2) => {
  let d = ang(v, b) - ang(v, a);
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};
const polar = (v: P2, a0: number, r: number): P2 => [v[0] + r * Math.cos(a0), v[1] + r * Math.sin(a0)];
const bis = (v: P2, a: P2, b: P2, r: number): P2 => polar(v, ang(v, a) + dAng(v, a, b) / 2, r);
const lerp = (a: P2, b: P2, t: number): P2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const arcD = (v: P2, a: P2, b: P2, r: number) => {
  const a1 = ang(v, a);
  const d = dAng(v, a, b);
  const p1 = polar(v, a1, r);
  const p2 = polar(v, a1 + d, r);
  return `M ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`;
};
const wedgeD = (v: P2, a: P2, b: P2, r: number) => {
  const a1 = ang(v, a);
  const d = dAng(v, a, b);
  const p1 = polar(v, a1, r);
  const p2 = polar(v, a1 + d, r);
  return `M ${v[0]} ${v[1]} L ${p1[0]} ${p1[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${p2[0]} ${p2[1]} Z`;
};

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.8, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; pad?: string; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, soft = false, pad = '6px 28px', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${p})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: pad, fontSize: size, lineHeight: 1.2, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number; vol?: number }> = ({ start, vol = 0.3 }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={vol} />
  </Sequence>
);

const Panel: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Svg: React.FC<{ tf?: string; children: React.ReactNode }> = ({ tf, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
    <g transform={tf}>{children}</g>
  </svg>
);
const HALO = { paintOrder: 'stroke' as const, stroke: '#fff', strokeWidth: 10, strokeLinejoin: 'round' as const };

const Lab: React.FC<{ p: P2; text: string; color?: string; o?: number; size?: number; scale?: number; italic?: boolean }> = ({ p, text, color = INK, o = 1, size = 48, scale = 1, italic = false }) => {
  if (o <= 0.01) return null;
  return (
    <text x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={900} fontStyle={italic ? 'italic' : 'normal'} fill={color} opacity={o} style={HALO}
      transform={scale !== 1 ? `translate(${p[0]} ${p[1]}) scale(${scale}) translate(${-p[0]} ${-p[1]})` : undefined}>{text}</text>
  );
};

const Seg: React.FC<{ a: P2; b: P2; color?: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color = INK, w = 8, o = 1, dash, p = 1 }) => {
  if (o <= 0.01 || p <= 0.001) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

const Tint: React.FC<{ pts: P2[]; color: string; o: number }> = ({ pts, color, o }) =>
  o > 0.01 ? <polygon points={pts.map((p) => p.join(',')).join(' ')} fill={color} opacity={o} /> : null;

/** One tick across the middle of a side; `p` = pulse 0..1. */
const TickMark: React.FC<{ a: P2; b: P2; p?: number; o?: number; col?: string }> = ({ a, b, p = 0, o = 1, col = INK }) => {
  if (o <= 0.01) return null;
  const m: P2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const th = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
  const h = 20 + 12 * p;
  return (
    <g opacity={o}>
      {p > 0.05 && <circle cx={m[0]} cy={m[1]} r={36 + 10 * p} fill={AMB} opacity={0.28 * p} />}
      <line x1={m[0] - h * Math.cos(th)} y1={m[1] - h * Math.sin(th)} x2={m[0] + h * Math.cos(th)} y2={m[1] + h * Math.sin(th)} stroke={p > 0.05 ? AMB : col} strokeWidth={8 + 3 * p} strokeLinecap="round" />
    </g>
  );
};

/** Angle arc (n rings), optional soft wedge fill, optional label on the bisector (or at `lp`). */
const Ang: React.FC<{ v: P2; a: P2; b: P2; r: number; color: string; o?: number; w?: number; n?: number; fill?: number; label?: string; lr?: number; lp?: P2; sc?: number; size?: number; lcolor?: string; leader?: boolean }> = ({
  v, a, b, r, color, o = 1, w = 6, n = 1, fill = 0, label, lr, lp, sc = 1, size = 48, lcolor, leader = false,
}) => {
  if (o <= 0.01) return null;
  const pos = lp ?? bis(v, a, b, lr ?? r + 60);
  const from = bis(v, a, b, r + (n - 1) * 14);
  return (
    <g>
      <g opacity={o}>
        {fill > 0 && <path d={wedgeD(v, a, b, r)} fill={color} opacity={fill} />}
        {Array.from({ length: n }, (_, i) => <path key={i} d={arcD(v, a, b, r + i * 14)} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" />)}
        {leader && lp && <line x1={from[0]} y1={from[1]} x2={lp[0]} y2={lp[1] + (lp[1] < from[1] ? 28 : -28)} stroke={color} strokeWidth={4} />}
      </g>
      {label && <Lab p={pos} text={label} color={lcolor ?? color} o={o} scale={sc} size={size} />}
    </g>
  );
};

/** The quadrilateral: sides, ticks, vertex letters (and E / F when asked). */
const Quad: React.FC<{ q?: Q4; tick?: [number, number, number]; tickO?: number; glow?: [number, number, number]; sideO?: number; vo?: number; letters?: string; thick?: number }> = ({
  q = Q1, tick = [0, 0, 0], tickO = 1, glow = [0, 0, 0], vo = 1, letters = 'ABCD', thick = 8,
}) => {
  const pr = (k: string, p: P2): P2 => ({ A: [q.A[0] - 56, q.A[1] - 44], B: [B[0] - 50, B[1] + 40], C: [Cc[0] + 50, Cc[1] + 40], D: [q.D[0] + 56, q.D[1] - 30] } as Record<string, P2>)[k] ?? p;
  return (
    <>
      <Seg a={q.A} b={B} color={AMB} w={24} o={0.45 * glow[0]} />
      <Seg a={B} b={Cc} color={AMB} w={24} o={0.45 * glow[1]} />
      <Seg a={Cc} b={q.D} color={AMB} w={24} o={0.45 * glow[2]} />
      <Seg a={q.D} b={q.A} color={INK} w={thick} />
      <Seg a={q.A} b={B} color={GRN} w={thick + 2} />
      <Seg a={B} b={Cc} color={GRN} w={thick + 2} />
      <Seg a={Cc} b={q.D} color={GRN} w={thick + 2} />
      <TickMark a={q.A} b={B} p={tick[0]} o={tickO} col="#087a52" />
      <TickMark a={B} b={Cc} p={tick[1]} o={tickO} col="#087a52" />
      <TickMark a={Cc} b={q.D} p={tick[2]} o={tickO} col="#087a52" />
      {letters.split('').map((k) => <Lab key={k} p={pr(k, A)} text={k} size={52} italic o={vo} />)}
    </>
  );
};

/** Given angles at B and C. */
const Given: React.FC<{ q?: Q4; f: number; v: [string, string]; tB?: number; tC?: number; pB?: number; pC?: number; oB?: number; oC?: number; lB?: number; lC?: number }> = ({
  q = Q1, f, v, tB = 0, tC = 0, pB = 0, pC = 0, oB = 1, oC = 1, lB = 1, lC = 1,
}) => {
  const eB = ease(f, tB, 10) * oB, eC = ease(f, tC, 10) * oC;
  return (
    <>
      <Ang v={B} a={q.A} b={Cc} r={58} color={INK} o={eB} w={6 + 4 * pB} fill={0.1 * pB} />
      <Lab p={bis(B, q.A, Cc, 140)} text={v[0] + '°'} o={eB * lB} scale={1 + 0.14 * pB} />
      <Ang v={Cc} a={B} b={q.D} r={52} color={INK} o={eC} w={6 + 4 * pC} fill={0.1 * pC} />
      <Lab p={bis(Cc, B, q.D, 125)} text={v[1] + '°'} o={eC * lC} scale={1 + 0.14 * pC} />
    </>
  );
};

/** D's unknown: purple arc and "?" (becomes `ans` at `swap`). */
const DQ: React.FC<{ q?: Q4; f: number; o?: number; swap?: number; ans?: string; ac?: string }> = ({ q = Q1, f, o = 1, swap = INF, ans = '', ac = OK }) => {
  const done = f >= swap;
  const p = done ? Math.min(1.18, pop(f, swap)) : 1;
  return (
    <>
      <Ang v={q.D} a={Cc} b={q.A} r={46} color={done ? ac : VIO} o={o} w={7} fill={0.18} />
      <Lab p={bis(q.D, Cc, q.A, 92)} text={done ? ans : '?'} color={done ? ac : VIO} o={o} size={done ? 52 : 76} scale={p} />
    </>
  );
};

/** Small "?" marker on E, until it becomes a check. */
const EMark: React.FC<{ f: number; start: number; swap: number; end?: number }> = ({ f, start, swap, end = INF }) => {
  if (f < start || f >= end) return null;
  const ok = f >= swap;
  const p = ok ? Math.min(1.2, pop(f, swap)) : ease(f, start, 8);
  return <Lab p={[E[0] + 44, E[1] - 36]} text={ok ? '✓' : '?'} color={ok ? OK : AMB} size={ok ? 64 : 52} scale={p} />;
};

/** The helper triangle on BC with E: draw progress `p`, ticks on BE and CE. */
const Helper: React.FC<{ f: number; p: number; tickAt?: number; tintO?: number; tickP?: number; e?: boolean; letterAt?: number; dim?: number }> = ({ f, p, tickAt = INF, tintO = 0, tickP = 0, e = true, letterAt = INF, dim = 1 }) => (
  <>
    <Tint pts={[B, Cc, E]} color={VIO} o={tintO} />
    <Seg a={B} b={E} color={VIO} w={8} p={p} o={dim} />
    <Seg a={Cc} b={E} color={VIO} w={8} p={p} o={dim} />
    <TickMark a={B} b={E} o={ease(f, tickAt, 8) * dim} p={tickP} col={VIO} />
    <TickMark a={Cc} b={E} o={ease(f, tickAt, 8) * dim} p={tickP} col={VIO} />
    {e && <circle cx={E[0]} cy={E[1]} r={9} fill={VIO} opacity={ease(f, letterAt - 6, 6)} />}
    <Lab p={[E[0] - 38, E[1] - 36]} text="E" size={52} italic color={VIO} o={ease(f, letterAt, 8)} />
  </>
);

// ---------- question card and choices ----------
const CH = [40, 45, 50, 60, 70];
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ x, y, w, sz = 46, m1 = INF, m2 = INF, m3 = INF, m4 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      In convex quadrilateral <Tex tex="ABCD" size={sz} />, {mk(m1, <span style={{ whiteSpace: 'nowrap' }}><Tex tex="AB = BC = CD" size={sz} />,</span>)} <span style={{ whiteSpace: 'nowrap' }}>{mk(m2, <Tex tex={T`\angle ABC = 100^\circ`} size={sz} />)}</span> and <span style={{ whiteSpace: 'nowrap' }}>{mk(m3, <Tex tex={T`\angle BCD = 140^\circ`} size={sz} />)}</span>. What is {mk(m4, <Tex tex={T`\angle CDA`} size={sz} />)}?
    </div>
  );
};
const Opts: React.FC<{ x: number; y: number; w: number; pops?: number[]; greenAt?: number; sz?: number; gap?: number }> = ({ x, y, w, pops = [0, 0, 0, 0, 0], greenAt = INF, sz = 48, gap = 14 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap }}>
      {CH.map((c, i) => {
        const on = f >= pops[i];
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        if (!on) return null;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '4px 20px 4px 8px', fontSize: sz, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, pop(f, pops[i])) * (green ? Math.min(1.12, gp) : 1)})` }}>
            <span style={{ width: sz + 14, height: sz + 14, borderRadius: '50%', background: green ? '#fff' : '#e8eaf1', color: green ? OK : C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sz }}>{'ABCDE'[i]}</span>
            <span>{c}°{green ? ' ✓' : ''}</span>
          </div>
        );
      })}
    </div>
  );
};

/** Straight bar that sweeps along AD (the strong motion beat). */
const Bar: React.FC<{ f: number; start: number; dur?: number; q?: Q4; done?: number }> = ({ f, start, dur = 40, q = Q1, done = INF }) => {
  const p = ease(f, start, dur);
  if (p <= 0.001) return null;
  const e = lerp(q.A, q.D, p);
  return (
    <g>
      <Seg a={q.A} b={q.D} color={VIO} w={20} o={0.35} p={p} />
      <circle cx={e[0]} cy={e[1]} r={16} fill={VIO} opacity={f >= done ? 0 : 1} />
      <Seg a={q.A} b={q.D} color={f >= done ? OK : VIO} w={f >= done ? 14 : 10} p={p} />
    </g>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const s0 = at(scene, 0, 0.55);
  const pop0 = at(scene, 0, 0.3);
  return (
    <>
      <Svg>
        <Quad tick={[pl(f, l1 + 6, 40), pl(f, l1 + 16, 40), pl(f, l1 + 26, 40)]} tickO={ease(f, l1, 8)} glow={[pl(f, l1, 30), pl(f, l1 + 12, 30), pl(f, l1 + 24, 30)]} />
        <Given f={f} v={['100', '140']} />
        <DQ f={f} />
      </Svg>
      {f >= pop0 && (
        <div style={{ position: 'absolute', left: 1280, top: 330, transform: `scale(${pop(f, pop0)})`, fontSize: 190, fontWeight: 900, color: INK, whiteSpace: 'nowrap' }}>
          60°
          <div style={{ position: 'absolute', left: -20, top: 92, width: 330 * ease(f, s0, 12), height: 16, borderRadius: 8, background: RED, transform: 'rotate(-6deg)', transformOrigin: '0 50%' }} />
        </div>
      )}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0), l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3);
  const s100 = at(scene, 1, 0.45), s140 = at(scene, 1, 0.85);
  const pops = [0.12, 0.3, 0.45, 0.62, 0.8].map((t) => at(scene, 3, t));
  return (
    <>
      <Svg>
        <Quad tick={[pl(f, l0 + 40, 44), pl(f, l0 + 54, 44), pl(f, l0 + 68, 44)]} tickO={ease(f, l0 + 36, 8)} glow={[pl(f, l0 + 36, 44), pl(f, l0 + 50, 44), pl(f, l0 + 64, 44)]} />
        <Given f={f} v={['100', '140']} tB={s100} tC={s140} pB={pl(f, s100, 40)} pC={pl(f, s140, 40)} />
        <DQ f={f} o={ease(f, l2, 10)} />
      </Svg>
      <QCard x={1040} y={140} w={850} m1={at(scene, 0, 0.5)} m2={s100} m3={s140} m4={l2} />
      <Opts x={1040} y={520} w={850} pops={pops} gap={18} />
      {f >= l3 && f < l3 + 1 && null}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0), l1 = at(scene, 1), l2 = at(scene, 2);
  const g = pl(f, l1 + 20, 60);
  return (
    <>
      <Svg>
        <Quad glow={[pl(f, l0 + 6, 40), pl(f, l0 + 20, 40), pl(f, l0 + 34, 40)]} />
        <Given f={f} v={['100', '140']} pB={pl(f, l0 + 40, 40)} pC={pl(f, l0 + 54, 40)} />
        <DQ f={f} />
        {f >= l1 && (
          <>
            <circle cx={A[0]} cy={A[1]} r={30 * ease(f, l1 + 14, 10) + 4} fill="none" stroke={AMB} strokeWidth={8} opacity={ease(f, l1 + 14, 8)} />
            <circle cx={D[0]} cy={D[1]} r={30 * ease(f, l1 + 24, 10) + 4} fill="none" stroke={AMB} strokeWidth={8} opacity={ease(f, l1 + 24, 8) * (0.6 + 0.4 * g)} />
          </>
        )}
      </Svg>
      <Chip x={1040} y={170} start={l0} color={GRN} size={56}><Tex tex="AB = BC = CD" size={56} color="#fff" /></Chip>
      <EqSplit x={1040} y={330} parts={[[T`360^\circ - 100^\circ - 140^\circ =`, l1 + 4], [T`120^\circ`, at(scene, 1, 0.6)]]} lastColor={AMB} size={56} />
      <EqSplit x={1040} y={420} parts={[[T`A + D = 120^\circ`, at(scene, 1, 0.8)]]} lastColor={AMB} size={60} />
      <Chip x={1040} y={560} start={l2} color={AMB} soft size={60}><Tex tex={T`A = \;?`} size={60} color={AMB} /></Chip>
      <Chip x={1380} y={560} start={at(scene, 2, 0.4)} color={VIO} soft size={60}><Tex tex={T`D = \;?`} size={60} color={VIO} /></Chip>
    </>
  );
};

// ---------- pause cards ----------
const TF = 'translate(-29 275) scale(0.76)';
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg tf={TF}>
      <Quad />
      <Given f={999} v={['100', '140']} />
      <DQ f={999} />
    </Svg>
    <QCard x={60} y={124} w={1130} sz={42} />
    <Opts x={60} y={360} w={1130} sz={44} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sol1Build: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0), l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3);
  const p = ease(f, l0 + 12, 50);
  const z = pl(f, l3 + 6, 60);
  const arcs = ease(f, l2 + 10, 10);
  return (
    <>
      <Svg>
        <Helper f={f} p={p} tickAt={l1 + 20} tintO={0.14 * ease(f, l0 + 50, 20)} tickP={pl(f, l1 + 24, 40)} letterAt={l1 + 6} />
        <Quad tickO={1} />
        <Given f={f} v={['100', '140']} lB={0.45 * (1 - ease(f, l0 + 12, 20))} lC={0.45 * (1 - ease(f, l0 + 12, 20))} />
        <DQ f={f} />
        <Ang v={B} a={Cc} b={E} r={100} color={VIO} o={arcs} fill={0.2} label="60°" lp={bis(B, Cc, E, 175)} lcolor={VIO} />
        <Ang v={Cc} a={E} b={B} r={100} color={VIO} o={ease(f, l2 + 22, 10)} fill={0.2} label="60°" lp={bis(Cc, E, B, 175)} lcolor={VIO} />
        <Ang v={E} a={B} b={Cc} r={70} color={VIO} o={ease(f, l2 + 34, 10)} fill={0.2} label="60°" lp={bis(E, B, Cc, 140)} lcolor={VIO} />
        <EMark f={f} start={l1 + 6} swap={INF} />
        {f >= l3 && <circle cx={E[0]} cy={E[1]} r={30 + 14 * z} fill="none" stroke={AMB} strokeWidth={8} opacity={ease(f, l3, 8) * (0.5 + 0.5 * z)} />}
        {f >= l3 && <Seg a={A} b={D} color={AMB} w={14} o={0.25 * z} />}
      </Svg>
      <Chip x={1040} y={190} start={l1 + 8} color={VIO} soft size={52}>BE = CE = BC</Chip>
      <Chip x={1040} y={330} start={l2 + 14} color={VIO} size={56}>three 60° angles</Chip>
      <Chip x={1040} y={470} start={l3 + 4} color={AMB} soft size={52}>is E on AD?</Chip>
    </>
  );
};

const Sol1Left: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0), l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3);
  const hl = ease(f, l3, 10);
  return (
    <>
      <Svg>
        <Tint pts={[B, Cc, E]} color={VIO} o={0.1} />
        <Tint pts={[A, B, E]} color={GRN} o={0.22 * ease(f, l1, 16)} />
        <Helper f={f} p={1} tickAt={-99} letterAt={-99} tintO={0} />
        <TickMark a={B} b={E} col={VIO} />
        <TickMark a={Cc} b={E} col={VIO} />
        <Quad tick={[pl(f, l1 + 10, 40), 0, 0]} />
        <Given f={f} v={['100', '140']} oB={1 - ease(f, l0 + 30, 10)} lB={0} lC={0} />
        <DQ f={f} />
        <Ang v={B} a={Cc} b={E} r={80} color={VIO} fill={0.2} label="60°" lp={bis(B, Cc, E, 150)} />
        <Ang v={B} a={E} b={A} r={80} color={AMB} o={ease(f, l0 + 30, 10)} fill={0.3} label="40°" lp={bis(B, E, A, 145)} sc={1 + 0.1 * pl(f, l0 + 30, 24)} />
        <Ang v={A} a={B} b={E} r={70} n={2} color={GRN} o={ease(f, l1 + 14, 12)} fill={0.25} label={hl > 0.01 ? '70°' : undefined} lp={bis(A, B, E, 120)} lcolor={GRN} size={54} />
        <Ang v={E} a={A} b={B} r={70} n={2} color={GRN} o={ease(f, l1 + 22, 12)} fill={0.25} label={hl > 0.01 ? '70°' : undefined} lp={[E[0] - 105, E[1] + 62]} lcolor={GRN} size={54} />
      </Svg>
      <EqSplit x={1040} y={170} parts={[[T`100^\circ - 60^\circ =`, l0 + 6], [T`40^\circ`, at(scene, 0, 0.85)]]} lastColor={AMB} />
      <Chip x={1040} y={290} start={l1 + 4} color={GRN} soft size={52}><Tex tex={T`\triangle ABE`} size={52} color={GRN} /></Chip>
      <Chip x={1040} y={405} start={l1 + 10} color={GRN} size={50}>BA = BE</Chip>
      <EqSplit x={1040} y={510} parts={[[T`180^\circ - 40^\circ =`, l2 + 4], [T`140^\circ`, at(scene, 2, 0.8)]]} />
      <EqSplit x={1040} y={610} parts={[[T`140^\circ \div 2 =`, l3 + 2], [T`70^\circ`, at(scene, 3, 0.6)]]} lastColor={GRN} />
    </>
  );
};

const Sol1Right: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0), l1 = at(scene, 1), l2 = at(scene, 2);
  const s50 = at(scene, 2, 0.8);
  const hl = ease(f, s50, 10);
  return (
    <>
      <Svg>
        <Tint pts={[B, Cc, E]} color={VIO} o={0.1} />
        <Tint pts={[A, B, E]} color={GRN} o={0.1} />
        <Tint pts={[E, Cc, D]} color={AMB} o={0.25 * ease(f, l1, 16)} />
        <Helper f={f} p={1} tickAt={-99} letterAt={-99} tintO={0} />
        <TickMark a={B} b={E} col={VIO} />
        <TickMark a={Cc} b={E} col={VIO} />
        <Quad tick={[0, 0, pl(f, l1 + 10, 40)]} />
        <Given f={f} v={['100', '140']} oC={1 - ease(f, l0 + 30, 10)} lB={0} lC={0} />
        <DQ f={f} />
        <Ang v={A} a={B} b={E} r={60} color={GRN} o={0.5} />
        <Ang v={E} a={A} b={B} r={60} color={GRN} o={0.5} />
        <Ang v={Cc} a={B} b={E} r={80} color={VIO} fill={0.2} label="60°" lp={bis(Cc, B, E, 150)} />
        <Ang v={Cc} a={E} b={D} r={80} color={AMB} o={ease(f, l0 + 30, 10)} fill={0.3} label="80°" lp={bis(Cc, E, D, 150)} sc={1 + 0.1 * pl(f, l0 + 30, 24)} />
        <Ang v={E} a={Cc} b={D} r={70} n={2} color={AMB} o={ease(f, l1 + 14, 12)} fill={0.25} label={hl > 0.01 ? '50°' : undefined} lp={bis(E, Cc, D, 130)} size={54} />
        <Ang v={D} a={Cc} b={E} r={150} n={2} color={AMB} o={ease(f, l1 + 22, 12)} fill={0.25} label={hl > 0.01 ? '50°' : undefined} lp={bis(D, Cc, E, 205)} size={54} />
      </Svg>
      <EqSplit x={1040} y={170} parts={[[T`140^\circ - 60^\circ =`, l0 + 6], [T`80^\circ`, at(scene, 0, 0.85)]]} lastColor={AMB} />
      <Chip x={1040} y={290} start={l1 + 4} color={AMB} soft size={52}><Tex tex={T`\triangle ECD`} size={52} color={AMB} /></Chip>
      <Chip x={1040} y={405} start={l1 + 10} color={AMB} size={50}>CE = CD</Chip>
      <EqSplit x={1040} y={510} parts={[[T`180^\circ - 80^\circ =`, l2 + 4], [T`100^\circ`, at(scene, 2, 0.45)]]} />
      <EqSplit x={1040} y={610} parts={[[T`100^\circ \div 2 =`, at(scene, 2, 0.55)], [T`50^\circ`, s50]]} lastColor={AMB} />
    </>
  );
};

const Sol1Line: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0), l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3);
  const end = at(scene, 3, 0.9);
  const g = (s: number) => pl(f, s, 36);
  const wedges: [P2, P2, string, number, string][] = [
    [A, B, '70°', l0 + 4, GRN],
    [B, Cc, '60°', l0 + 34, VIO],
    [Cc, D, '50°', l0 + 64, AMB],
  ];
  const t0 = at(scene, 3, 0.4), sw = at(scene, 3, 0.64);
  const merge = ease(f, t0, sw - t0);
  return (
    <>
      <Svg>
        <Tint pts={[A, B, E]} color={GRN} o={0.15} />
        <Tint pts={[B, Cc, E]} color={VIO} o={0.15} />
        <Tint pts={[E, Cc, D]} color={AMB} o={0.15} />
        <Helper f={f} p={1} tickAt={-99} letterAt={-99} tintO={0} />
        <TickMark a={B} b={E} col={VIO} />
        <TickMark a={Cc} b={E} col={VIO} />
        <Quad tickO={1} />
        <Given f={f} v={['100', '140']} lB={0} lC={0} />
        {wedges.map(([a, b, t, s, col], i) => (
          <Ang key={i} v={E} a={a} b={b} r={78} color={col} fill={0.25 + 0.3 * g(s)} label={t} lp={bis(E, a, b, 150)} sc={1 + 0.2 * g(s)} w={6 + 4 * g(s)} />
        ))}
        <Bar f={f} start={l1 + 24} dur={44} done={l2 + 4} />
        <EMark f={f} start={0} swap={l2 + 4} />
        <Seg a={A} b={D} color={OK} w={14} o={ease(f, l2 + 10, 12)} />
        <DQ f={f} swap={sw} ans="50°" o={1} />
        {f >= t0 && f < sw && (
          <Lab p={lerp(bis(E, Cc, D, 150), bis(D, Cc, A, 88), merge)} text="50°" color={AMB} size={54} o={1} />
        )}
      </Svg>
      <EqSplit x={1040} y={170} parts={[[T`70^\circ + 60^\circ + 50^\circ =`, l1 + 6], [T`180^\circ`, at(scene, 1, 0.7)]]} lastColor={OK} size={56} />
      <Chip x={1040} y={290} start={l2 + 6} color={OK} soft size={52}>A, E, D: one straight line</Chip>
      <Chip x={1040} y={600} start={end} color={OK} size={76} pad="10px 40px">50° · C</Chip>
      <Confetti x={1500} y={700} start={end} seed={5} />
      <Chime start={at(scene, 3, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0), l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3), l4 = at(scene, 4);
  const k = ease(f, l0 + 14, 70);
  const mB = lerp(B, A, k), mC = lerp(Cc, F, k);
  return (
    <>
      <Svg>
        <Tint pts={[A, B, Cc, F]} color={VIO} o={0.15 * ease(f, l2, 16)} />
        <Quad tick={[0, 0, 0]} tickO={1} />
        <Given f={f} v={['100', '140']} lC={1 - ease(f, l0 + 40, 8)} oC={1 - 0.6 * ease(f, l4, 8)} pB={pl(f, l3 + 10, 36)} />
        <DQ f={f} />
        {f >= l0 + 14 && (
          <>
            <Seg a={Cc} b={F} color={GREY} w={5} dash="14 10" p={k} o={0.8} />
            <Seg a={B} b={A} color={GREY} w={5} dash="14 10" o={0.0} />
            <Seg a={mB} b={mC} color={VIO} w={12} o={1} />
            <circle cx={mC[0]} cy={mC[1]} r={10} fill={VIO} opacity={f < l1 ? 1 : 0} />
          </>
        )}
        {f >= l1 && <circle cx={F[0]} cy={F[1]} r={9} fill={VIO} />}
        <Lab p={[F[0] + 8, F[1] - 46]} text="F" size={52} italic color={VIO} o={ease(f, l1, 8)} />
        <Seg a={Cc} b={F} color={VIO} w={8} o={ease(f, l2 - 6, 8)} />
        <Seg a={A} b={F} color={VIO} w={8} o={ease(f, l2 - 6, 8)} />
        <TickMark a={Cc} b={F} col={VIO} o={ease(f, l2 + 10, 8)} />
        <TickMark a={A} b={F} col={VIO} o={ease(f, l2 + 16, 8)} />
        <Ang v={F} a={A} b={Cc} r={60} color={OK} o={ease(f, l3 + 4, 10)} fill={0.2} label="100°" lp={bis(F, A, Cc, 135)} sc={1 + 0.15 * pl(f, l3 + 10, 36)} />
        <Ang v={Cc} a={B} b={F} r={70} color={AMB} o={ease(f, l4 + 20, 10)} fill={0.3} label="80°" lp={bis(Cc, B, F, 140)} />
      </Svg>
      <Chip x={1040} y={170} start={l2 + 4} color={VIO} soft size={52}>ABCF: 4 equal sides</Chip>
      <EqSplit x={1040} y={330} parts={[[T`180^\circ - 100^\circ =`, l4 + 6], [T`80^\circ`, at(scene, 4, 0.75)]]} lastColor={AMB} />
    </>
  );
};

const Sol2Equal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0), l1 = at(scene, 1), l2 = at(scene, 2);
  return (
    <>
      <Svg>
        <Tint pts={[A, B, Cc, F]} color={VIO} o={0.08} />
        <Tint pts={[Cc, D, F]} color={AMB} o={0.25 * ease(f, l1, 16)} />
        <Seg a={Cc} b={F} color={VIO} w={8} />
        <Seg a={A} b={F} color={VIO} w={8} />
        <Seg a={F} b={D} color={AMB} w={8} o={ease(f, l1 - 4, 10)} />
        <Quad tickO={1} />
        <TickMark a={Cc} b={F} col={VIO} />
        <TickMark a={A} b={F} col={VIO} />
        <TickMark a={F} b={D} col="#b97100" o={ease(f, l1 + 24, 8) * (1 - 0.0)} />
        <Given f={f} v={['100', '140']} lC={0} oC={0.5} />
        <DQ f={f} />
        <circle cx={F[0]} cy={F[1]} r={9} fill={VIO} />
        <Lab p={[F[0] + 8, F[1] - 46]} text="F" size={52} italic color={VIO} />
        <Ang v={Cc} a={B} b={F} r={70} color={VIO} o={0.7} fill={0.15} label="80°" lp={bis(Cc, B, F, 140)} />
        <Ang v={Cc} a={F} b={D} r={70} color={AMB} o={ease(f, l0 + 30, 10)} fill={0.3} label="60°" lp={bis(Cc, F, D, 130)} sc={1 + 0.1 * pl(f, l0 + 30, 24)} />
        <Ang v={F} a={Cc} b={D} r={70} color={AMB} o={ease(f, l1 + 22, 10)} fill={0.25} label="60°" lp={bis(F, Cc, D, 130)} />
        <Ang v={D} a={Cc} b={F} r={150} color={AMB} o={ease(f, l1 + 30, 10)} fill={0.25} label="60°" lp={bis(D, Cc, F, 235)} />
        {f >= l2 && (
          <>
            <Seg a={F} b={A} color={AMB} w={22} o={0.5 * pl(f, l2 + 4, 40)} />
            <Seg a={F} b={D} color={AMB} w={22} o={0.5 * pl(f, l2 + 14, 40)} />
          </>
        )}
      </Svg>
      <EqSplit x={1040} y={170} parts={[[T`140^\circ - 80^\circ =`, l0 + 6], [T`60^\circ`, at(scene, 0, 0.85)]]} lastColor={AMB} />
      <Chip x={1040} y={290} start={l1 + 6} color={AMB} soft size={52}><Tex tex={T`\triangle CDF`} size={52} color={AMB} /></Chip>
      <EqSplit x={1040} y={400} parts={[[T`(180^\circ - 60^\circ) \div 2 =`, l1 + 12], [T`60^\circ`, l1 + 24]]} lastColor={AMB} size={52} />
      <Chip x={1040} y={510} start={l1 + 36} color={AMB} size={50}>CF = CD = FD</Chip>
      <Chip x={1040} y={620} start={l2 + 4} color={VIO} size={52}>FA = FD</Chip>
    </>
  );
};

const Sol2Thin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0), l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3);
  const end = at(scene, 2, 0.92);
  const mini = l3 + 6;
  const dimQ = ease(f, l3, 10);
  const miniFig = (ox: number, oy: number, slide: boolean) => {
    const s = 0.46;
    const m = (p: P2): P2 => [ox + (p[0] - 90) * s, oy + (p[1] - 250) * s];
    const pts = (a: P2[]) => a.map((p) => m(p).join(',')).join(' ');
    return (
      <g>
        <polygon points={pts([A, B, Cc, D])} fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        {slide ? <polygon points={pts([A, B, Cc, F])} fill={VIO} opacity={0.25} stroke={VIO} strokeWidth={4} /> : <polygon points={pts([B, Cc, E])} fill={VIO} opacity={0.3} stroke={VIO} strokeWidth={4} />}
        {slide && <polygon points={pts([Cc, D, F])} fill={AMB} opacity={0.3} stroke={AMB} strokeWidth={4} />}
      </g>
    );
  };
  return (
    <>
      <Svg>
        <g opacity={1 - 0.0 * dimQ}>
          <Tint pts={[A, F, D]} color={RED} o={0.16 * ease(f, l1, 16)} />
          <Tint pts={[Cc, D, F]} color={AMB} o={0.12} />
          <Seg a={Cc} b={F} color={VIO} w={8} />
          <Seg a={A} b={F} color={VIO} w={8} />
          <Seg a={F} b={D} color={AMB} w={8} />
          <Quad tickO={1} />
          <TickMark a={Cc} b={F} col={VIO} />
          <TickMark a={A} b={F} col={VIO} />
          <TickMark a={F} b={D} col="#b97100" />
          <Given f={f} v={['100', '140']} lC={0} oC={0.5} />
          <circle cx={F[0]} cy={F[1]} r={9} fill={VIO} />
          <Lab p={[F[0] + 8, F[1] - 46]} text="F" size={52} italic color={VIO} />
          <Ang v={F} a={A} b={Cc} r={60} color={OK} fill={0.2} label="100°" lp={bis(F, A, Cc, 130)} o={1 - 0.8 * ease(f, l1, 10)} />
          <Ang v={F} a={Cc} b={D} r={60} color={AMB} fill={0.2} label="60°" lp={bis(F, Cc, D, 120)} o={1 - 0.8 * ease(f, l1, 10)} />
          <Ang v={F} a={A} b={D} r={92} color={RED} o={ease(f, l0 + 40, 10) * (1 - ease(f, l1, 10))} fill={0.05} label="160°" lp={[F[0] + 16, F[1] + 205]} />
          <Ang v={A} a={F} b={D} r={110} color={RED} o={ease(f, l1 + 40, 10)} fill={0.4} label="10°" lp={[300, 226]} leader />
          <Ang v={D} a={F} b={A} r={150} color={RED} o={ease(f, l1 + 56, 10)} fill={0.4} label="10°" lp={[820, 330]} leader />
          <DQ f={f} swap={end} ans="50°" o={1} />
          {f >= l2 && <Ang v={D} a={Cc} b={F} r={190} color={AMB} o={ease(f, l2, 10) * (1 - ease(f, end, 8))} w={7} fill={0.1} label="60°" lp={bis(D, Cc, F, 270)} />}
          {f >= l2 + 40 && <Ang v={D} a={F} b={A} r={190} color={RED} o={ease(f, l2 + 40, 10) * (1 - ease(f, end, 8))} w={9} />}
        </g>
      </Svg>
      <EqSplit x={1040} y={170} parts={[[T`100^\circ + 60^\circ =`, l0 + 4], [T`160^\circ`, at(scene, 0, 0.75)]]} size={56} end={l1} />
      <Win2 from={l1} to={l2}>
        <EqSplit x={1040} y={170} parts={[[T`180^\circ - 160^\circ =`, l1 + 4], [T`20^\circ`, at(scene, 1, 0.6)]]} lastColor={RED} size={56} />
        <EqSplit x={1040} y={270} parts={[[T`20^\circ \div 2 =`, at(scene, 1, 0.7)], [T`10^\circ`, at(scene, 1, 0.9)]]} lastColor={RED} size={56} />
      </Win2>
      <EqSplit x={1040} y={480} parts={[[T`60^\circ - 10^\circ =`, l2 + 36], [T`50^\circ`, end - 4]]} lastColor={OK} size={60} end={l3} />
      <Win2 from={l3} to={INF}>
        <Panel x={1032} y={150} w={868} h={400} start={mini} color={VIO} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {miniFig(1040, 230, false)}
          {miniFig(1470, 230, true)}
        </svg>
        <Label x={1040} y={170} start={mini + 4} size={48} color={VIO} weight={900}>Hidden triangle</Label>
        <Label x={1470} y={170} start={mini + 14} size={48} color={AMB} weight={900}>Slide</Label>
        <Label x={1040} y={440} start={mini + 8} size={48} w={400}>quicker</Label>
        <Label x={1470} y={440} start={mini + 18} size={48} w={400}>parallel lines</Label>
      </Win2>
      <Chip x={1040} y={600} start={end} end={l3} color={OK} soft size={52}>✓ 50° again</Chip>
      <Chime start={at(scene, 2, 1)} vol={0.2} />
    </>
  );
};
const Win2: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

// ---------- traps ----------
const TCard: React.FC<{ from: number; to: number; letter?: string; val?: string; children: React.ReactNode }> = ({ from, to, letter, val, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  return (
    <div style={{ position: 'absolute', left: 1040, top: 150, width: 840, height: 400, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, from, 8) * (1 - ease(f, to - 6, 6)) }}>
      {letter && (
        <div style={{ position: 'absolute', left: 24, top: 20, display: 'flex', alignItems: 'center', gap: 10, background: RED, color: '#fff', borderRadius: 999, padding: '4px 26px 4px 8px', fontSize: 52, fontWeight: 900 }}>
          <span style={{ width: 62, height: 62, borderRadius: '50%', background: '#fff', color: RED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48 }}>{letter}</span>
          <span>{val}°</span>
        </div>
      )}
      {children}
    </div>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 110 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return <div style={{ position: 'absolute', left: x, top: y, fontSize: size, fontWeight: 900, color: RED, transform: `scale(${p})`, lineHeight: 1 }}>✗</div>;
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const win = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b - 6, 6));
  const o0 = win(L(0), L(2) - 0), o1 = win(L(1), L(2)), o2 = win(L(2), L(3)), o3 = win(L(3), L(4)), o4 = ease(f, L(4), 10);
  const pu = pl(f, L(1) + 20, 50);
  return (
    <>
      <Svg>
        <Quad tickO={0.7} />
        <Given f={f} v={['100', '140']} oB={1} oC={1} pB={pu * ease(f, L(1), 4)} pC={pu * ease(f, L(1), 4)} lB={(1 - 0.7 * o2) * (1 - o3)} lC={1 - 0.7 * (o2 + o3)} />
        <Ang v={D} a={Cc} b={A} r={46} color={RED} o={o0} w={7} fill={0.2} label="60°" lp={bis(D, Cc, A, 125)} />
        <Ang v={A} a={B} b={D} r={70} color={RED} o={o2} fill={0.25} label="70°" lp={bis(A, B, D, 135)} />
        {o3 > 0.01 && (
          <g opacity={o3}>
            <Seg a={B} b={E} color={GREY} w={6} dash="14 10" />
            <Ang v={B} a={E} b={A} r={80} color={RED} fill={0.3} label="40°" lp={bis(B, E, A, 150)} />
          </g>
        )}
        {o4 > 0.01 && (
          <g opacity={o4}>
            <Ang v={D} a={Cc} b={A} r={46} color={RED} w={7} fill={0.1} />
            <Lab p={[930, 560]} text="45°?" color={RED} size={60} />
            <g transform={`translate(930 640)`} stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round">
              <path d="M -50 0 Q 0 -44 50 0 Q 0 44 -50 0 Z" fill="#fff" />
              <circle cx={0} cy={0} r={14} fill={RED} />
            </g>
          </g>
        )}
        {o1 > 0.01 && <Lab p={lerp(bis(B, A, Cc, 250), bis(Cc, B, D, 230), 0.5)} text="≠" color={RED} size={120} o={o1} />}
      </Svg>
      <TCard from={L(0)} to={L(1)} letter="D" val="60">
        <EqSplit x={40} y={150} parts={[[T`120^\circ \div 2 =`, L(0, 0.35)], [T`60^\circ`, L(0, 0.55)]]} size={64} />
        <div style={{ position: 'absolute', left: 40, top: 270, fontSize: 48, fontWeight: 800, color: GREY, opacity: ease(f, L(0, 0.5), 10) }}>an even split is a guess</div>
        <Cross x={680} y={130} start={L(0, 0.8)} />
      </TCard>
      <TCard from={L(1)} to={L(2)}>
        <EqSplit x={40} y={80} parts={[[T`100^\circ \neq 140^\circ`, L(1, 0.25)]]} size={72} color={RED} />
        <div style={{ position: 'absolute', left: 40, top: 230, fontSize: 52, fontWeight: 800, color: INK, opacity: ease(f, L(1, 0.5), 10) }}>B and C differ,<br />so no symmetry</div>
      </TCard>
      <TCard from={L(2)} to={L(3)} letter="E" val="70">
        <EqSplit x={40} y={150} parts={[[T`\angle A = 70^\circ`, L(2, 0.55)]]} size={72} color={RED} />
        <div style={{ position: 'absolute', left: 40, top: 270, fontSize: 48, fontWeight: 800, color: GREY, opacity: ease(f, L(2, 0.6), 10) }}>real angle, wrong corner</div>
      </TCard>
      <TCard from={L(3)} to={L(4)} letter="A" val="40">
        <EqSplit x={40} y={150} parts={[[T`100^\circ - 60^\circ =`, L(3, 0.45)], [T`40^\circ`, L(3, 0.6)]]} size={64} color={RED} />
        <div style={{ position: 'absolute', left: 40, top: 270, fontSize: 48, fontWeight: 800, color: GREY, opacity: ease(f, L(3, 0.6), 10) }}>just a step on the way</div>
      </TCard>
      <TCard from={L(4)} to={INF} letter="B" val="45">
        <EqSplit x={40} y={150} parts={[[T`45^\circ ?`, L(4, 0.35)]]} size={80} color={RED} />
        <div style={{ position: 'absolute', left: 40, top: 280, fontSize: 48, fontWeight: 800, color: GREY, opacity: ease(f, L(4, 0.45), 10) }}>looks right, proves nothing</div>
      </TCard>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz?: number; s2?: number; s3?: number }> = ({ x, y, w, sz = 46, s2 = 0, s3 = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Again <Tex tex="AB = BC = CD" size={sz} />.{' '}
      <span style={{ opacity: ease(f, s2, 10) }}><span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`\angle ABC = 110^\circ`} size={sz} /></span> and <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`\angle BCD = 130^\circ`} size={sz} /></span>.</span>{' '}
      <span style={{ opacity: ease(f, s3, 10) }}>Find <Tex tex={T`\angle CDA`} size={sz} />.</span>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0), l1 = at(scene, 1);
  const s110 = at(scene, 1, 0.3), s130 = at(scene, 1, 0.55), fnd = at(scene, 1, 0.75);
  return (
    <>
      <Svg>
        <Quad q={Q2} tick={[pl(f, l0 + 6, 44), pl(f, l0 + 16, 44), pl(f, l0 + 26, 44)]} glow={[pl(f, l0 + 6, 40), pl(f, l0 + 16, 40), pl(f, l0 + 26, 40)]} />
        <Given q={Q2} f={f} v={['110', '130']} tB={s110} tC={s130} pB={pl(f, s110, 40)} pC={pl(f, s130, 40)} />
        <DQ q={Q2} f={f} o={ease(f, fnd, 10)} />
      </Svg>
      <Chip x={1040} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard x={1010} y={270} w={870} s2={s110} s3={fnd} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg tf="translate(40 270) scale(0.7)">
      <Quad q={Q2} />
      <Given q={Q2} f={999} v={['110', '130']} />
      <DQ q={Q2} f={999} />
    </Svg>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={60} y={250} w={1140} sz={44} s2={0} s3={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const EQ2: P2 = E;
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0), l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3);
  const end = at(scene, 3, 0.92);
  const g = pl(f, l2 + 24, 50);
  const q = Q2;
  return (
    <>
      <Svg>
        <Tint pts={[B, Cc, E]} color={VIO} o={0.14 * ease(f, l0 + 20, 16)} />
        <Seg a={B} b={E} color={VIO} w={8} p={ease(f, l0 + 4, 40)} />
        <Seg a={Cc} b={E} color={VIO} w={8} p={ease(f, l0 + 4, 40)} />
        <circle cx={E[0]} cy={E[1]} r={9} fill={VIO} opacity={ease(f, l0 + 30, 6)} />
        <Lab p={[E[0] - 38, E[1] - 36]} text="E" size={52} italic color={VIO} o={ease(f, l0 + 30, 8)} />
        <Quad q={q} tickO={1} />
        <TickMark a={B} b={E} col={VIO} o={ease(f, l0 + 40, 8)} />
        <TickMark a={Cc} b={E} col={VIO} o={ease(f, l0 + 40, 8)} />
        <Given q={q} f={f} v={['110', '130']} lB={0} lC={0} />
        <Ang v={B} a={Cc} b={E} r={100} color={VIO} o={ease(f, l0 + 30, 10)} fill={0.2} label="60°" lp={bis(B, Cc, E, 175)} />
        <Ang v={B} a={E} b={q.A} r={80} color={AMB} o={ease(f, at(scene, 0, 0.35), 10)} fill={0.3} label="50°" lp={bis(B, E, q.A, 150)} />
        <Ang v={q.A} a={B} b={E} r={70} n={2} color={GRN} o={ease(f, at(scene, 0, 0.75), 10)} fill={0.25} label="65°" lp={bis(q.A, B, E, 118)} lcolor={GRN} />
        <Ang v={E} a={q.A} b={B} r={70} n={2} color={GRN} o={ease(f, at(scene, 0, 0.8), 10)} fill={0.25} label="65°" lp={[E[0] - 100, E[1] + 78]} lcolor={GRN} />
        <Ang v={Cc} a={E} b={q.D} r={80} color={AMB} o={ease(f, at(scene, 1, 0.15), 10)} fill={0.3} label="70°" lp={bis(Cc, E, q.D, 150)} />
        <Ang v={E} a={Cc} b={q.D} r={70} n={2} color={AMB} o={ease(f, at(scene, 1, 0.7), 10)} fill={0.25} label="55°" lp={bis(E, Cc, q.D, 125)} lcolor={AMB} />
        <Ang v={q.D} a={Cc} b={E} r={150} n={2} color={AMB} o={ease(f, at(scene, 1, 0.75), 10)} fill={0.25} />
        <Bar f={f} start={l2 + 30} dur={44} q={q} done={l2 + 80} />
        <Seg a={q.A} b={q.D} color={OK} w={14} o={ease(f, l2 + 80, 12)} />
        <DQ q={q} f={f} swap={at(scene, 3, 0.72)} ans="55°" o={1} />
      </Svg>
      <EqSplit x={1040} y={160} parts={[[T`110^\circ - 60^\circ =`, l0 + 6], [T`50^\circ`, at(scene, 0, 0.35)]]} size={54} lastColor={AMB} />
      <EqSplit x={1040} y={240} parts={[[T`(180^\circ - 50^\circ) \div 2 =`, at(scene, 0, 0.5)], [T`65^\circ`, at(scene, 0, 0.75)]]} size={54} lastColor={GRN} />
      <EqSplit x={1040} y={340} parts={[[T`130^\circ - 60^\circ =`, l1 + 6], [T`70^\circ`, at(scene, 1, 0.15)]]} size={54} lastColor={AMB} />
      <EqSplit x={1040} y={420} parts={[[T`(180^\circ - 70^\circ) \div 2 =`, at(scene, 1, 0.35)], [T`55^\circ`, at(scene, 1, 0.7)]]} size={54} lastColor={AMB} />
      <EqSplit x={1040} y={540} parts={[[T`65^\circ + 60^\circ + 55^\circ =`, l2 + 6], [T`180^\circ`, at(scene, 2, 0.8)]]} size={54} lastColor={OK} />
      <Chip x={1040} y={650} start={end} color={OK} size={76} pad="10px 40px">55°</Chip>
      <Confetti x={1500} y={720} start={end} seed={11} />
      <Chime start={at(scene, 3, 1)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0), l1 = at(scene, 1), l2 = at(scene, 2);
  return (
    <>
      <Svg>
        <Tint pts={[B, Cc, E]} color={VIO} o={0.18 * ease(f, l0 + 10, 16)} />
        <Seg a={B} b={E} color={VIO} w={8} p={ease(f, l0 + 10, 30)} />
        <Seg a={Cc} b={E} color={VIO} w={8} p={ease(f, l0 + 10, 30)} />
        <Quad tickO={1} />
        <TickMark a={B} b={E} col={VIO} o={ease(f, l0 + 36, 8)} />
        <TickMark a={Cc} b={E} col={VIO} o={ease(f, l0 + 36, 8)} />
        <Given f={f} v={['100', '140']} lB={0} lC={0} />
        <Lab p={[B[0], B[1] + 110]} text="100°" size={52} o={0.7} />
        <Lab p={[Cc[0], Cc[1] + 110]} text="140°" size={52} o={0.7} />
        <circle cx={E[0]} cy={E[1]} r={9} fill={VIO} />
        <Lab p={[E[0] - 38, E[1] - 36]} text="E" size={52} italic color={VIO} o={ease(f, l0 + 36, 8)} />
        <Bar f={f} start={l2 + 8} dur={44} done={l2 + 56} />
        <Seg a={A} b={D} color={OK} w={14} o={ease(f, l2 + 56, 12)} />
        <Lab p={[E[0] + 44, E[1] - 36]} text="✓" color={OK} size={64} o={ease(f, l2 + 56, 8)} />
      </Svg>
      <Panel x={1050} y={150} w={830} h={200} start={l0} color={GRN} />
      <Label x={1080} y={170} start={l0 + 6} size={50} weight={900} w={780}>Equal sides in a row</Label>
      <Label x={1080} y={250} start={l0 + 30} size={50} weight={900} color={VIO} w={780}>→ build an equilateral triangle</Label>
      <Panel x={1050} y={390} w={830} h={240} start={l1} color={AMB} />
      <EqSplit x={1080} y={420} parts={[[T`100^\circ + 140^\circ = 240^\circ`, at(scene, 1, 0.3)]]} size={58} />
      <EqSplit x={1080} y={520} parts={[[T`110^\circ + 130^\circ = 240^\circ`, at(scene, 1, 0.6)]]} size={58} />
      <Chip x={1040} y={670} start={l2 + 50} color={OK} soft size={52}>✓ A, E, D on one line</Chip>
      <SignOff start={at(scene, 3, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-build': Sol1Build,
  'sol1-left': Sol1Left,
  'sol1-right': Sol1Right,
  'sol1-line': Sol1Line,
  'sol2-slide': Sol2Slide,
  'sol2-equal': Sol2Equal,
  'sol2-thin': Sol2Thin,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: big thick quadrilateral, three green ticked sides, 100° / 140°, purple "?" at D. No E, no helpers, no answer. */
export const Thumb: React.FC = () => {
  const s = 0.74;
  const m = (p: P2): P2 => [(p[0] - 70) * s + 20, (p[1] - 240) * s + 90];
  const [a, b, c, d] = [A, B, Cc, D].map(m);
  const mid = (p: P2, q: P2): P2 => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const tick = (p: P2, q: P2) => {
    const k = mid(p, q);
    const th = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2;
    return <line x1={k[0] - 22 * Math.cos(th)} y1={k[1] - 22 * Math.sin(th)} x2={k[0] + 22 * Math.cos(th)} y2={k[1] + 22 * Math.sin(th)} stroke="#087a52" strokeWidth={10} strokeLinecap="round" />;
  };
  const dq = bis(d, c, a, 100);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ color: RED }}>Is It</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>60°?</span>]}>
      <div style={{ position: 'relative', width: 680, height: 520 }}>
        <svg width={680} height={520} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <polygon points={[a, b, c, d].map((p) => p.join(',')).join(' ')} fill="#fff" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
          {[[a, b], [b, c], [c, d]].map(([p, q], i) => <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={GRN} strokeWidth={16} strokeLinecap="round" />)}
          {tick(a, b)}{tick(b, c)}{tick(c, d)}
          <Lab p={bis(b, a, c, 120)} text="100°" size={60} />
          <Lab p={bis(c, b, d, 105)} text="140°" size={60} />
          <circle cx={dq[0] - 4} cy={dq[1]} r={50} fill={VIO} />
          <text x={dq[0] - 4} y={dq[1] + 3} textAnchor="middle" dominantBaseline="central" fontSize={84} fontWeight={900} fill="#fff">?</text>
        </svg>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
