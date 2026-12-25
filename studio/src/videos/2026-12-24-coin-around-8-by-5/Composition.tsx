import { createContext, useContext } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-coin-around-8-by-5';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f5a623';
const BLU = '#3c83f6';
const RED = C.red;
const GREY = '#d9d9d9';
const INK = '#333333';
const PI = Math.PI;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const cl01 = (x: number) => Math.max(0, Math.min(1, x));
const lap = (f: number, from: number, dur: number) => cl01((f - from) / dur);
const r2 = (n: number) => Math.round(n * 100) / 100;
const deg = (r: number) => (r * 180) / PI;
/** Frame near the end of line i (answer chimes go here, so they never cover the spoken answer). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 8;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const Row: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={color} /> : t}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- geometry (figure-local px, y down, rectangle's top-left corner = origin) ----------
type Seg = { t: 'L'; x0: number; y0: number; x1: number; y1: number; len: number; h: number } | { t: 'A'; cx: number; cy: number; a0: number; len: number };
/** The coin's center path round a W x H rectangle at distance r: four straights + four quarter arcs. */
function mk(W: number, H: number, r: number) {
  const L = (x0: number, y0: number, x1: number, y1: number, len: number, h: number): Seg => ({ t: 'L', x0, y0, x1, y1, len, h });
  const A = (cx: number, cy: number, a0: number): Seg => ({ t: 'A', cx, cy, a0, len: (PI * r) / 2 });
  const segs: Seg[] = [
    L(0, -r, W, -r, W, 0), A(W, 0, -PI / 2),
    L(W + r, 0, W + r, H, H, PI / 2), A(W, H, 0),
    L(W, H + r, 0, H + r, W, PI), A(0, H, PI / 2),
    L(-r, H, -r, 0, H, -PI / 2), A(0, 0, PI),
  ];
  const d = `M 0 ${-r} L ${W} ${-r} A ${r} ${r} 0 0 1 ${W + r} 0 L ${W + r} ${H} A ${r} ${r} 0 0 1 ${W} ${H + r} L 0 ${H + r} A ${r} ${r} 0 0 1 ${-r} ${H} L ${-r} 0 A ${r} ${r} 0 0 1 0 ${-r} Z`;
  const total = segs.reduce((a, s) => a + s.len, 0);
  const pt = (u: number) => {
    let s = cl01(u) * total;
    for (const g of segs) {
      if (s <= g.len + 1e-9) {
        const k = g.len ? s / g.len : 0;
        if (g.t === 'L') return { x: g.x0 + (g.x1 - g.x0) * k, y: g.y0 + (g.y1 - g.y0) * k, h: g.h, s: u * total };
        const th = g.a0 + (PI / 2) * k;
        return { x: g.cx + r * Math.cos(th), y: g.cy + r * Math.sin(th), h: th + PI / 2, s: u * total };
      }
      s -= g.len;
    }
    return { x: 0, y: -r, h: 0, s: total };
  };
  const lines = segs.filter((g): g is Extract<Seg, { t: 'L' }> => g.t === 'L');
  const corners = [
    { cx: W, cy: 0, a0: -PI / 2 }, { cx: W, cy: H, a0: 0 }, { cx: 0, cy: H, a0: PI / 2 }, { cx: 0, cy: 0, a0: PI },
  ];
  return { W, H, r, d, total, pt, lines, corners };
}
type G = ReturnType<typeof mk>;
const OFF = mk(300, 210, 24); // before the pause: NOT to scale (bank figure is to scale: don't reuse)
const TRU = mk(480, 300, 60); // 60 px per unit
const VOFF = mk(360, 150, 40);
const VTRU = mk(252, 144, 108); // 36 px per unit

const secG = (cx: number, cy: number, r: number, a0: number, a1: number) =>
  `M ${r2(cx)} ${r2(cy)} L ${r2(cx + r * Math.cos(a0))} ${r2(cy + r * Math.sin(a0))} A ${r} ${r} 0 ${Math.abs(a1 - a0) > PI ? 1 : 0} ${a1 > a0 ? 1 : 0} ${r2(cx + r * Math.cos(a1))} ${r2(cy + r * Math.sin(a1))} Z`;
const arcG = (cx: number, cy: number, r: number, a0: number, a1: number) =>
  `M ${r2(cx + r * Math.cos(a0))} ${r2(cy + r * Math.sin(a0))} A ${r} ${r} 0 0 ${a1 > a0 ? 1 : 0} ${r2(cx + r * Math.cos(a1))} ${r2(cy + r * Math.sin(a1))}`;

// ---------- SVG building blocks ----------
const SCtx = createContext(1);
const Fig: React.FC<{ tx: number; ty: number; s: number; opacity?: number; children: React.ReactNode }> = ({ tx, ty, s, opacity = 1, children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity }} width={1920} height={1080} viewBox="0 0 1920 1080">
    <SCtx.Provider value={s}>
      <g transform={`translate(${tx} ${ty}) scale(${s})`}>{children}</g>
    </SCtx.Provider>
  </svg>
);
const Lbl: React.FC<{ x: number; y: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; start?: number; end?: number; children: React.ReactNode }> = ({
  x, y, size = 54, color = INK, anchor = 'middle', start = 0, end = INF, children,
}) => {
  const f = useCurrentFrame();
  const s = useContext(SCtx);
  if (f < start || f >= end) return null;
  return (
    <text x={x} y={y} fontSize={size / s} fontWeight={900} fill={color} textAnchor={anchor} dominantBaseline="central" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>
      {children}
    </text>
  );
};
const Rect: React.FC<{ g: G; fill?: string }> = ({ g, fill = '#fff' }) => (
  <rect x={0} y={0} width={g.W} height={g.H} fill={fill} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
);
/** Side labels 8 and 5 (or 7 and 4). */
const SideLabels: React.FC<{ g: G; a: string; b: string; start: number; size?: number }> = ({ g, a, b, start, size = 54 }) => (
  <>
    <Lbl x={g.W / 2} y={44} start={start} size={size}>{a}</Lbl>
    <Lbl x={40} y={g.H / 2} start={start} size={size}>{b}</Lbl>
  </>
);
/** The grey track, painted along the coin's center path up to fraction p (a 2r-wide stroke). */
const Track: React.FC<{ g: G; p?: number; color?: string; opacity?: number; w?: number; d?: string }> = ({ g, p = 1, color = GREY, opacity = 1, w, d }) =>
  p <= 0 ? null : <path d={d ?? g.d} fill="none" stroke={color} strokeWidth={w ?? g.r * 2} pathLength={1000} strokeDasharray={p >= 1 ? undefined : 1000} strokeDashoffset={p >= 1 ? undefined : 1000 * (1 - p)} opacity={opacity} />;
const Coin: React.FC<{ g: G; u: number; fade?: number }> = ({ g, u, fade = 1 }) => {
  const q = g.pt(u);
  return (
    <g transform={`translate(${q.x} ${q.y})`} opacity={fade}>
      <circle r={g.r} fill="rgba(12,194,129,0.20)" stroke={GRN} strokeWidth={6} />
      <g transform={`rotate(${deg(q.s / g.r)})`}>
        <line x1={0} y1={0} x2={g.r * 0.78} y2={0} stroke={GRN} strokeWidth={6} strokeLinecap="round" />
      </g>
      <circle r={5} fill={GRN} />
    </g>
  );
};
const WCOL = [AMB, VIO, GRN, BLU];
/** The four corner quarters (radius R), or just their arcs, sliding into one disc whose center is (dx, dy) in figure coordinates. */
const Assemble: React.FC<{ g: G; R: number; p: number; dx: number; dy: number; arc?: boolean; opacity?: number }> = ({ g, R, p, dx, dy, arc = false, opacity = 0.7 }) => (
  <>
    {g.corners.map((w, i) => {
      const a1 = w.a0 + PI / 2;
      const pa = Math.min(1, p / 0.65), pb = Math.max(0, (p - 0.65) / 0.35);
      const gap = 0.45 * R * (1 - pb) * (p > 0 ? 1 : 0);
      const mid = w.a0 + PI / 4;
      const tX = dx + gap * Math.cos(mid), tY = dy + gap * Math.sin(mid);
      const tr = `translate(${(tX - w.cx) * pa} ${(tY - w.cy) * pa})`;
      return arc ? (
        <path key={i} d={arcG(w.cx, w.cy, R, w.a0, a1)} transform={tr} fill="none" stroke={WCOL[i]} strokeWidth={10} strokeLinecap="round" />
      ) : (
        <path key={i} d={secG(w.cx, w.cy, R, w.a0, a1)} transform={tr} fill={WCOL[i]} fillOpacity={opacity} stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
      );
    })}
  </>
);
/** The four strips round the rectangle (each 2r wide), lifted outward by `lift`. */
const Strips: React.FC<{ g: G; lift?: number; colors?: boolean; opacity?: number }> = ({ g, lift = 0, colors = false, opacity = 1 }) => {
  const T2 = 2 * g.r;
  const hz = colors ? '#cfeee0' : '#e0e3ec', vt = colors ? '#e1dbff' : '#e0e3ec';
  const st = colors ? undefined : '#b6bccb';
  return (
    <g opacity={opacity} strokeWidth={3} strokeLinejoin="round">
      <rect x={0} y={-T2 - lift} width={g.W} height={T2} fill={hz} stroke={colors ? GRN : st} />
      <rect x={0} y={g.H + lift} width={g.W} height={T2} fill={hz} stroke={colors ? GRN : st} />
      <rect x={-T2 - lift} y={0} width={T2} height={g.H} fill={vt} stroke={colors ? VIO : st} />
      <rect x={g.W + lift} y={0} width={T2} height={g.H} fill={vt} stroke={colors ? VIO : st} />
    </g>
  );
};
/** Dashed outlines of the four corner quarter discs (radius 2r). */
const GapOutlines: React.FC<{ g: G; color?: string; opacity?: number }> = ({ g, color = INK, opacity = 1 }) => (
  <g fill="none" stroke={color} strokeWidth={5} strokeDasharray="12 9" opacity={opacity}>
    {g.corners.map((w, i) => <path key={i} d={secG(w.cx, w.cy, 2 * g.r, w.a0, w.a0 + PI / 2)} />)}
  </g>
);

// ---------- cards and choices (HTML) ----------
const CHOICES = ['26 + π', '52 + π', '52 + 2π', '52 + 4π', '104 + 4π'];
const Hi: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ m?: number[] }> = ({ m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A <Hi on={g(0)}>coin of radius 1</Hi> rolls <Hi on={g(2)}>all the way around</Hi> the <Hi on={g(1)}>outside</Hi> of an 8 by 5 rectangle, <Hi on={g(3)}>always touching</Hi> it, as shown. What is the <Hi on={g(4)}>area of the region</Hi> the coin passes over?
    </div>
  );
};
const ChoiceGrid: React.FC<{ lights?: number[] }> = ({ lights = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 20, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const l = lights[i] === undefined ? 0 : ease(f, lights[i], 8);
        return (
          <div key={i} style={{ whiteSpace: 'nowrap', background: l > 0.5 ? 'rgba(123,97,255,0.14)' : C.card, border: `4px solid ${l > 0.5 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 24px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ color: VIO }}>{'ABCDE'[i]}</span>&nbsp;&nbsp;{c}
          </div>
        );
      })}
    </div>
  );
};
const QBox: React.FC<{ x: number; y: number; w: number; m?: number[]; lights?: number[] }> = ({ x, y, w, m, lights }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w }}>
    <QCard m={m} />
    <ChoiceGrid lights={lights} />
  </div>
);
const VCard: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.36, ...fadeUp(f, 0, 8) }}>
      A coin with radius 3 rolls all the way around the outside of a 7 by 4 rectangle. What is the area of the region it passes over?
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = lap(f, 0, 90) * 0.25; // rolls along the top side only
  const painted = Math.max(u, 0.0001);
  return (
    <>
      <Fig tx={735} ty={323} s={1.5}>
        <Track g={OFF} p={painted} />
        <Rect g={OFF} />
        <Coin g={OFF} u={u} />
      </Fig>
      <Chip x={1330} y={290} start={20} color={VIO} size={96}>?</Chip>
    </>
  );
};

// ---------- question ----------
const FIGQ = { tx: 260, ty: 330, s: 1.35 };
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const u = lap(f, L2 + 20, scene.lines[2].frames - 30);
  const pulse = Math.sin(PI * cl01((f - L3) / 45));
  const lights = [0.1, 0.3, 0.5, 0.7, 0.88].map((t) => at(scene, 4, t));
  const m = [at(scene, 1, 0.5), at(scene, 2, 0.55), at(scene, 2, 0.2), at(scene, 2, 0.8), at(scene, 3, 0.5)];
  return (
    <>
      <Fig {...FIGQ}>
        <Track g={OFF} />
        <Track g={OFF} color="#8f97aa" opacity={pulse * 0.8} />
        <Rect g={OFF} />
        <SideLabels g={OFF} a="8" b="5" start={L2 + 25} />
        <Coin g={OFF} u={u} />
      </Fig>
      <Chip x={FIGQ.tx + 150 * FIGQ.s} y={FIGQ.ty + 335} center start={at(scene, 1, 0.55)} end={L2} color={GRN} soft size={52}>r = 1</Chip>
      <Chip x={FIGQ.tx + 150 * FIGQ.s} y={FIGQ.ty + 435} center start={L1 + 10} color={INK} soft size={40}>Not to scale</Chip>
      <QBox x={1000} y={160} w={880} m={m} lights={lights} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const u = lap(f, 6, 130);
  const glow = ease(f, L2, 14);
  return (
    <>
      <Fig {...FIGQ}>
        <Track g={OFF} />
        <Track g={OFF} color={VIO} opacity={glow * 0.35} w={2 * OFF.r + 14} />
        <Rect g={OFF} />
        <SideLabels g={OFF} a="8" b="5" start={0} />
        <Coin g={OFF} u={u} fade={1 - glow} />
      </Fig>
      <Chip x={170} y={230} start={at(scene, 1, 0.5)} color={VIO} size={60}>area = ?</Chip>
      <QBox x={1000} y={160} w={880} />
    </>
  );
};

// ---------- pause (try1) ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Fig tx={100} ty={400} s={0.95}>
      <Track g={OFF} />
      <Rect g={OFF} />
      <SideLabels g={OFF} a="8" b="5" start={0} />
      <Coin g={OFF} u={0} />
    </Fig>
    <QBox x={540} y={110} w={840} />
    <Countdown scene={scene} seconds={5} x={1650} y={590} tick={TICK} />
  </>
);

// ---------- sol1: strips ----------
const FIG1 = { tx: 200, ty: 330, s: 1 };
const Sol1Strips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const cut = at(scene, 0, 0.45);
  const split = ease(f, cut, 20);
  const col = ease(f, L1, 12);
  const lift = 16 * split;
  const coinOn = ease(f, L1, 10) * (1 - ease(f, L2, 8));
  const blink = f >= L4 ? 0.25 + 0.75 * Math.abs(Math.sin((f - L4) / 11)) : 0;
  const g = TRU;
  const eq = [at(scene, 1, 0.5), at(scene, 1, 0.78), at(scene, 1, 0.92)];
  const sm = [0.2, 0.42, 0.62, 0.82, 0.95].map((t) => at(scene, 3, t));
  return (
    <>
      <Fig {...FIG1}>
        <Track g={g} opacity={1 - split} />
        <Strips g={g} lift={lift} opacity={split} />
        <Strips g={g} lift={lift} colors opacity={col * split} />
        <Rect g={g} />
        <SideLabels g={g} a="8" b="5" start={0} />
        <g transform={`translate(0 ${-lift})`} opacity={coinOn}>
          <circle cx={g.W / 2 - 120} cy={-g.r} r={g.r} fill="rgba(12,194,129,0.20)" stroke={GRN} strokeWidth={6} />
          <line x1={g.W / 2 - 120} y1={-2 * g.r} x2={g.W / 2 - 120} y2={0} stroke={INK} strokeWidth={5} />
          <polygon points={`${g.W / 2 - 120},${-2 * g.r} ${g.W / 2 - 130},${-2 * g.r + 16} ${g.W / 2 - 110},${-2 * g.r + 16}`} fill={INK} />
          <polygon points={`${g.W / 2 - 120},0 ${g.W / 2 - 130},-16 ${g.W / 2 - 110},-16`} fill={INK} />
          <Lbl x={g.W / 2 - 120 + g.r + 34} y={-g.r} color={INK} size={60} start={L1 + 20}>2</Lbl>
        </g>
        <Lbl x={g.W / 2} y={-g.r - lift} start={at(scene, 2, 0.5)} color={GRN} size={48}>8 × 2</Lbl>
        <Lbl x={g.W / 2} y={g.H + g.r + lift} start={at(scene, 2, 0.5)} color={GRN} size={48}>8 × 2</Lbl>
        <g transform={`rotate(90 ${-g.r - lift} ${g.H / 2})`}><Lbl x={-g.r - lift} y={g.H / 2} start={at(scene, 2, 0.8)} color={VIO} size={48}>5 × 2</Lbl></g>
        <g transform={`rotate(90 ${g.W + g.r + lift} ${g.H / 2})`}><Lbl x={g.W + g.r + lift} y={g.H / 2} start={at(scene, 2, 0.8)} color={VIO} size={48}>5 × 2</Lbl></g>
        <g opacity={blink}>
          <GapOutlines g={g} color={RED} />
        </g>
      </Fig>
      <Row x={1000} y={190} end={L3} parts={[[T`\text{width} =`, eq[0] - 12], [T`2 \times \text{radius} =`, eq[0]], [T`2`, eq[2]]]} />
      <Row x={1000} y={300} parts={[[T`16`, sm[0]], [T`{}+16`, sm[1]], [T`{}+10`, sm[2]], [T`{}+10`, sm[3]], [T`{}=52`, sm[4]]]} />
    </>
  );
};

// ---------- sol1: corners ----------
const Sol1Corners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5] = [1, 2, 3, 4, 5].map((i) => at(scene, i));
  const g = TRU, R = 2 * g.r;
  const zin = ease(f, 0, 24), zout = ease(f, L5, 26);
  const k = zin * (1 - zout);
  const s = lerp(1, 1.5, k), tx = lerp(200, -20, k), ty = lerp(330, 450, k);
  const swing = lap(f, 14, L1 - 24);
  const aNow = -PI / 2 + (PI / 4) * swing; // pivots from straight up to 45 degrees
  const cx = g.W, cy = 0;
  const coin = { x: cx + g.r * Math.cos(aNow), y: cy + g.r * Math.sin(aNow) };
  const ring = ease(f, at(scene, 2, 0.45), 50);
  const fullFill = ease(f, at(scene, 4, 0.55), 18);
  const rest = ease(f, L5 + 10, 20);
  const slide = ease(f, at(scene, 5, 0.5), 52);
  const DX = 1300 - 200, DY = 480 - 330;
  const mark = (a: number, z: number) => {
    const ux = Math.cos(a), uy = Math.sin(a), vx = Math.cos(a + PI / 2), vy = Math.sin(a + PI / 2);
    return `${cx},${cy} ${cx + ux * z},${cy + uy * z} ${cx + (ux + vx) * z},${cy + (uy + vy) * z} ${cx + vx * z},${cy + vy * z}`;
  };
  const q = [at(scene, 3, 0.3), at(scene, 3, 0.62), at(scene, 3, 0.8)];
  const gr = (t: number) => ease(f, t, 12);
  const a45 = -PI / 4;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, clipPath: 'inset(0 0 220px 0)' }}>
      <Fig tx={tx} ty={ty} s={s}>
        <Strips g={g} colors />
        <Rect g={g} />
        {/* the amber wedge: grows while the coin pivots, full 90 degrees on L4, the other three corners later */}
        {slide === 0 ? (
          <>
            <path d={secG(cx, cy, R, -PI / 2, aNow + (PI / 4) * fullFill)} fill={AMB} fillOpacity={0.62} />
            {g.corners.slice(1).map((w, i) => (
              <path key={i} d={secG(w.cx, w.cy, R, w.a0, w.a0 + PI / 2)} fill={WCOL[i + 1]} fillOpacity={0.62 * rest} opacity={rest} stroke="#fff" strokeWidth={3} />
            ))}
          </>
        ) : (
          <Assemble g={g} R={R} p={slide} dx={DX} dy={DY} />
        )}
        {f >= L1 - 4 && f < L4 && (
          <path d={secG(cx, cy, R, -PI / 2, 0)} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="10 8" opacity={ease(f, L1, 10)} />
        )}
        {/* L2 (line 1): radius 2 to the far edge, the crossed-out 1 */}
        <g opacity={ease(f, L1, 10) * (1 - ease(f, L2, 8))}>
          <line x1={cx} y1={cy} x2={cx + R * Math.cos(a45)} y2={cy + R * Math.sin(a45)} stroke={INK} strokeWidth={5} />
          <circle cx={cx + R * Math.cos(a45)} cy={cy + R * Math.sin(a45)} r={6} fill={INK} />
          <line x1={cx} y1={cy} x2={cx + g.r * Math.cos(a45)} y2={cy + g.r * Math.sin(a45)} stroke={RED} strokeWidth={5} strokeDasharray="8 6" />
        </g>
        <Lbl x={cx + 118 * Math.cos(a45) + 34} y={cy + 118 * Math.sin(a45) - 22} size={64} start={at(scene, 1, 0.55)} end={L2}>2</Lbl>
        <Lbl x={cx - 85} y={cy - 40} size={64} color={RED} start={at(scene, 1, 0.85)} end={L2}>1</Lbl>
        <line x1={cx - 113} y1={cy - 16} x2={cx - 57} y2={cy - 64} stroke={RED} strokeWidth={5} opacity={ease(f, at(scene, 1, 0.85), 10) * (1 - ease(f, L2, 8))} />
        {/* L3 (line 2): the full turn */}
        <circle cx={cx} cy={cy} r={R + 8} fill="none" stroke={VIO} strokeWidth={6} strokeDasharray={800} strokeDashoffset={800 * (1 - ring)} transform={`rotate(-90 ${cx} ${cy})`} opacity={1 - ease(f, L3, 10)} />
        {/* L4 (line 3): the three right angles go grey */}
        <g opacity={1 - ease(f, L4 - 6, 12)}>
          <path d={secG(cx, cy, R, PI / 2, PI)} fill="#8f97aa" fillOpacity={0.4 * gr(q[0])} />
          <path d={secG(cx, cy, R, PI, (3 * PI) / 2)} fill="#8f97aa" fillOpacity={0.4 * gr(q[1])} />
          <path d={secG(cx, cy, R, 0, PI / 2)} fill="#8f97aa" fillOpacity={0.4 * gr(q[2])} />
          <polygon points={mark(PI / 2, 36)} fill="none" stroke={INK} strokeWidth={4} opacity={gr(q[0])} />
          <polygon points={mark(PI, 36)} fill="none" stroke={INK} strokeWidth={4} opacity={gr(q[1])} />
          <polygon points={mark(0, 36)} fill="none" stroke={INK} strokeWidth={4} opacity={gr(q[2])} />
        </g>
        {/* L5 (line 4): the last right angle */}
        <polygon points={mark(-PI / 2, 40)} fill="none" stroke={INK} strokeWidth={5} opacity={ease(f, L4, 10) * (1 - ease(f, L5, 8))} />
        <g transform={`translate(${coin.x} ${coin.y})`} opacity={ease(f, 4, 8) * (1 - ease(f, L2, 12))}>
          <circle r={g.r} fill="rgba(12,194,129,0.20)" stroke={GRN} strokeWidth={6} />
          <circle r={5} fill={GRN} />
        </g>
      </Fig>
      </div>
      <Chip x={1100} y={250} start={at(scene, 2, 0.5)} end={L3 + 120} color={VIO} soft size={64}>360°</Chip>
      <Chip x={1100} y={250} start={at(scene, 4, 0.5)} end={L5} color={AMB} soft size={64}>90°</Chip>
    </>
  );
};

// ---------- sol1: total ----------
const Sol1Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const g = TRU;
  const row = [at(scene, 0, 0.45), at(scene, 0, 0.88)];
  const ans = [at(scene, 2, 0.05), at(scene, 2, 0.3), at(scene, 2, 0.55)];
  return (
    <>
      <Fig tx={0} ty={0} s={1}>
        <Assemble g={g} R={120} p={1} dx={1300} dy={480} />
        <line x1={1300} y1={480} x2={1420} y2={480} stroke={INK} strokeWidth={5} />
        <Lbl x={1360} y={448} size={56} start={at(scene, 0, 0.25)}>2</Lbl>
      </Fig>
      <Row x={1300} y={680} center parts={[[T`\pi \times 2 \times 2 =`, row[0]], [T`4\pi`, row[1]]]} />
      <Fig tx={320} ty={400} s={0.5} opacity={0.25 + 0.75 * ease(f, L1, 12)}>
        <Strips g={g} />
        <Rect g={g} />
      </Fig>
      <Label x={440} y={240} size={60} start={L1 + 6}>strips</Label>
      <Label x={880} y={440} size={96} start={L1 + 6}>+</Label>
      <Label x={1300} y={240} size={60} start={L1 + 6}>circle</Label>
      <Row x={960} y={130} center size={96} color={OK} parts={[[T`52`, ans[0]], [T`+`, ans[1]], [T`4\pi`, ans[2]]]} />
      <Chip x={960} y={780} center start={at(scene, 2, 0.8)} color={OK} size={60}>D&nbsp;&nbsp;52 + 4π ✓</Chip>
      <Chime start={Math.max(L2 + 30, lineEnd(scene, 2))} />
    </>
  );
};

// ---------- sol2: follow the center ----------
const DashPath: React.FC<{ g: G; p: number; color?: string; w?: number }> = ({ g, p, color = VIO, w = 8 }) => (
  <>
    <mask id="cpm" maskUnits="userSpaceOnUse" x={-300} y={-400} width={1200} height={900}>
      <path d={g.d} fill="none" stroke="#fff" strokeWidth={30} pathLength={1000} strokeDasharray={1000} strokeDashoffset={1000 * (1 - p)} />
    </mask>
    <path d={g.d} fill="none" stroke={color} strokeWidth={w} strokeDasharray="16 12" mask="url(#cpm)" />
  </>
);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4, L5, L6] = [1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const g = TRU;
  const trav = lap(f, 14, scene.lines[0].frames - 40);
  const dotU = f < L3 ? trav : 1;
  const hi = ease(f, L1, 10);
  const slide = ease(f, at(scene, 2, 0.6), 50);
  const arcOn = ease(f, at(scene, 2, 0.1), 10);
  const roll = lap(f, L3, scene.lines[3].frames * 0.8);
  const rq = g.pt(roll);
  const nx = -Math.sin(rq.h), ny = Math.cos(rq.h);
  const e3 = [0.25, 0.4, 0.55, 0.7, 0.92].map((t) => at(scene, 1, t));
  const e5 = [at(scene, 5, 0.05), at(scene, 5, 0.3), at(scene, 5, 0.7)];
  const bend = ease(f, L4, 12) * (1 - ease(f, L5, 12));
  // the zoomed bend (screen coordinates): corner at (700, 640), quarter disc of radius 2r = 200, center arc 100
  const BX = 640, BY = 700, BR = 240;
  return (
    <>
      <Fig {...FIG1} opacity={1 - bend}>
        <Track g={g} opacity={0.3} />
        {f >= L3 && <Track g={g} p={roll} color="#b7bfd0" />}
        <Rect g={g} />
        <SideLabels g={g} a="8" b="5" start={0} />
        <DashPath g={g} p={trav} />
        <g stroke={VIO} strokeWidth={12} strokeLinecap="round" opacity={hi * (1 - ease(f, L2, 8))}>
          {g.lines.map((l, i) => <line key={i} x1={l.x0} y1={l.y0} x2={l.x1} y2={l.y1} />)}
        </g>
        {f >= at(scene, 2, 0.1) && (
          <g opacity={arcOn}>
            <Assemble g={g} R={g.r} p={slide} dx={1480} dy={90} arc />
          </g>
        )}
        {f < L3 && (
          <g transform={`translate(${g.pt(dotU).x} ${g.pt(dotU).y})`}>
            <circle r={g.r} fill="none" stroke={GRN} strokeWidth={4} opacity={0.35} />
            <circle r={10} fill={GRN} />
          </g>
        )}
        <g opacity={ease(f, at(scene, 0, 0.55), 10)}>
          <line x1={300} y1={-g.r + 2} x2={300} y2={-2} stroke={INK} strokeWidth={4} />
          <polygon points="300,0 293,-12 307,-12" fill={INK} />
          <polygon points={`300,${-g.r} 293,${-g.r + 12} 307,${-g.r + 12}`} fill={INK} />
        </g>
        <Lbl x={332} y={-g.r / 2} size={54} start={at(scene, 0, 0.55)}>1</Lbl>
        {f >= L3 && f < L4 && (
          <line x1={rq.x - g.r * nx} y1={rq.y - g.r * ny} x2={rq.x + g.r * nx} y2={rq.y + g.r * ny} stroke={VIO} strokeWidth={16} strokeLinecap="round" />
        )}
      </Fig>
      {/* L4 (line 4): one bend zoomed, the center arc splits the corner quarter */}
      {bend > 0 && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: bend }} width={1920} height={1080}>
          <path d={secG(BX, BY, BR, -PI / 2, 0)} fill={AMB} fillOpacity={0.28} stroke={INK} strokeWidth={4} strokeDasharray="10 8" />
          <path d={secG(BX, BY, BR / 2, -PI / 2, 0)} fill={BLU} fillOpacity={0.3} />
          <path d={arcG(BX, BY, BR / 2, -PI / 2, 0)} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="14 10" />
          <line x1={BX - 150} y1={BY} x2={BX + BR} y2={BY} stroke={INK} strokeWidth={4} />
          <line x1={BX} y1={BY} x2={BX} y2={BY - BR - 40} stroke={INK} strokeWidth={4} />
        </svg>
      )}
      <Label x={BX + 88} y={BY - 196} size={56} color={AMB} start={at(scene, 4, 0.35)} end={L5}>more</Label>
      <Label x={BX + 52} y={BY - 64} size={48} color={BLU} start={at(scene, 4, 0.65)} end={L5}>less</Label>
      <Row x={1000} y={170} parts={[[T`8`, e3[0]], [T`{}+5`, e3[1]], [T`{}+8`, e3[2]], [T`{}+5`, e3[3]], [T`{}=26`, e3[4]]]} />
      <Label x={1680} y={500} size={50} color={VIO} start={at(scene, 2, 0.7)} end={L4}>2π long</Label>
      <Label x={1680} y={500} size={50} color={VIO} start={L5}>2π long</Label>
      <Row x={1000} y={300} parts={[[T`\text{path} =`, at(scene, 3, 0.8)], [T`26 + 2\pi`, at(scene, 3, 0.9)]]} />
      <Chip x={1000} y={400} start={at(scene, 3, 0.35)} color={VIO} soft size={56}>width 2</Chip>
      <Row x={1000} y={500} parts={[[T`\text{length} \times \text{width}`, at(scene, 3, 0.8)]]} end={L5} />
      <Row x={1000} y={620} color={OK} parts={[[T`(26 + 2\pi)`, e5[0]], [T`\times 2 =`, e5[1]], [T`52 + 4\pi`, e5[2]]]} />
      <Chip x={960} y={730} center start={L6} color={VIO} soft size={52}>Pick it when you know the center's path</Chip>
    </>
  );
};

// ---------- traps ----------
const FIGT = { tx: 700, ty: 470, s: 0.7 };
const TCard: React.FC<{ start: number; end?: number; text: string }> = ({ start, end = INF, text }) => (
  <>
    <Card x={80} y={170} w={600} h={120} start={start} end={end} />
    <Label x={110} y={190} center={false} size={72} color={RED} weight={900} start={start + 4} end={end}>{text}</Label>
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const g = TRU;
  const wide = ease(f, at(scene, 0, 0.62), 30); // A: 1 wide grows to 2 wide
  const thin = mk(g.W, g.H, lerp(g.r / 2, g.r, wide));
  const grow = ease(f, at(scene, 1, 0.65), 30);
  const rr = lerp(60, 120, grow);
  const whole = ease(f, at(scene, 2, 0.72), 20);
  const inner = ease(f, at(scene, 3, 0.5), 14);
  const e = [at(scene, 4, 0.1), at(scene, 4, 0.4)];
  return (
    <>
      <Fig {...FIGT}>
        <Track g={g} opacity={f < L3 ? 0.25 : 1} />
        {f < L1 && (
          <Track g={g} d={thin.d} w={lerp(g.r, 2 * g.r, wide)} color={wide > 0.5 ? OK : RED} opacity={0.75} />
        )}
        {f >= L1 && f < L3 && <GapOutlines g={g} color={f < L2 ? RED : INK} opacity={0.9} />}
        <Rect g={g} />
        {f >= L3 && (
          <>
            <clipPath id="tclip"><rect x={0} y={0} width={g.W} height={g.H} /></clipPath>
            <g clipPath="url(#tclip)" fill={RED} fillOpacity={0.4 * inner} stroke={RED} strokeWidth={3}>
              <rect x={0} y={0} width={g.W} height={120} />
              <rect x={0} y={g.H - 120} width={g.W} height={120} />
              <rect x={0} y={120} width={120} height={g.H - 240} />
              <rect x={g.W - 120} y={120} width={120} height={g.H - 240} />
            </g>
          </>
        )}
        {f >= L4 && (
          <g stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={ease(f, at(scene, 4, 0.5), 10)}>
            <line x1={g.W / 2 - 40} y1={g.H / 2 - 40} x2={g.W / 2 + 40} y2={g.H / 2 + 40} />
            <line x1={g.W / 2 + 40} y1={g.H / 2 - 40} x2={g.W / 2 - 40} y2={g.H / 2 + 40} />
          </g>
        )}
      </Fig>
      <TCard start={0} end={L1} text="A  26 + π" />
      <Label x={1560} y={620} size={60} color={RED} start={0} end={at(scene, 0, 0.62)}>width 1</Label>
      <Label x={1560} y={620} size={60} color={OK} start={at(scene, 0, 0.62)} end={L1}>width 2</Label>
      <TCard start={L1} end={L2} text="B  52 + π" />
      <TCard start={L2} end={L3} text="C  52 + 2π" />
      <TCard start={L3} text="E  104 + 4π" />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {f < L1 && null}
        {f >= L1 && f < L2 && (
          <g opacity={ease(f, L1, 10) * (1 - ease(f, L2 - 8, 8))}>
            <circle cx={1560} cy={470} r={rr} fill={grow > 0.5 ? 'rgba(33,196,93,0.22)' : 'rgba(239,67,67,0.18)'} stroke={grow > 0.5 ? OK : RED} strokeWidth={8} />
            <circle cx={1560} cy={470} r={6} fill={INK} />
          </g>
        )}
        {f >= L2 && f < L3 && (
          <g opacity={ease(f, L2, 10) * (1 - ease(f, L3 - 8, 8))}>
            <circle cx={1560} cy={470} r={110} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="10 8" />
            <path d={`M 1560 360 A 110 110 0 0 0 1560 580 Z`} fill="rgba(239,67,67,0.25)" stroke={RED} strokeWidth={6} />
            <path d={`M 1560 360 A 110 110 0 0 1 1560 580 Z`} fill="rgba(33,196,93,0.28)" stroke={OK} strokeWidth={6} opacity={whole} />
          </g>
        )}
      </svg>
      <Label x={1560} y={620} size={60} color={RED} start={at(scene, 1, 0.3)} end={at(scene, 1, 0.65)}>radius 1</Label>
      <Label x={1560} y={620} size={60} color={OK} start={at(scene, 1, 0.65)} end={L2}>radius 2</Label>
      <Label x={1560} y={620} size={60} color={RED} start={at(scene, 2, 0.4)} end={at(scene, 2, 0.72)}>only half</Label>
      <Label x={1560} y={620} size={60} color={OK} start={at(scene, 2, 0.72)} end={L3}>a whole circle</Label>
      <Row x={1200} y={330} parts={[[T`52 \times 2 =`, e[0]], [T`104`, e[0] + 18]]} end={INF} />
      <Label x={1200} y={450} center={false} size={56} color={RED} start={e[1]}>never inside ✗</Label>
    </>
  );
};

// ---------- variant ----------
const FIGV = { tx: 230, ty: 380, s: 1.2 };
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const u = lap(f, 20, 200);
  const g = VOFF;
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <Fig {...FIGV}>
        <Track g={g} p={Math.max(u, 0.0001)} />
        <Rect g={g} />
        <Lbl x={g.W / 2} y={44} start={at(scene, 0, 0.55)}>7</Lbl>
        <Lbl x={40} y={g.H / 2} start={at(scene, 0, 0.7)}>4</Lbl>
        <Coin g={g} u={u} />
      </Fig>
      <Chip x={FIGV.tx + 180 * FIGV.s} y={FIGV.ty + 280} center start={at(scene, 0, 0.35)} color={GRN} soft size={52}>r = 3</Chip>
      <Chip x={FIGV.tx + 180 * FIGV.s} y={FIGV.ty + 375} center start={at(scene, 0, 0.35)} color={INK} soft size={40}>Not to scale</Chip>
      <Chip x={1060} y={640} start={at(scene, 1, 0.3)} color={VIO} size={60}>area = ?</Chip>
      <VCard x={1060} y={250} w={800} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Fig tx={110} ty={420} s={0.9}>
      <Track g={VOFF} />
      <Rect g={VOFF} />
      <Lbl x={180} y={44} start={0}>7</Lbl>
      <Lbl x={40} y={75} start={0}>4</Lbl>
      <Coin g={VOFF} u={0} />
    </Fig>
    <VCard x={700} y={190} w={700} />
    <Countdown scene={scene} seconds={5} x={1670} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [L1, L2, L3, L4] = [1, 2, 3, 4].map((i) => at(scene, i));
  const g = VTRU;
  const s = 0.8, tx = 300, ty = 500;
  const slide = ease(f, at(scene, 2, 0.55), 50);
  const DX = (1450 - tx) / s, DY = (660 - ty) / s;
  const wide = at(scene, 0, 0.25);
  const sd = at(scene, 0, 0.8);
  return (
    <>
      <Fig tx={tx} ty={ty} s={s}>
        <Track g={g} />
        <Rect g={g} />
        <g opacity={ease(f, wide, 10) * (1 - ease(f, L1, 8))}>
          <line x1={g.W / 2} y1={-216} x2={g.W / 2} y2={0} stroke={INK} strokeWidth={5} />
          <polygon points={`${g.W / 2},-216 ${g.W / 2 - 10},-198 ${g.W / 2 + 10},-198`} fill={INK} />
          <polygon points={`${g.W / 2},0 ${g.W / 2 - 10},-18 ${g.W / 2 + 10},-18`} fill={INK} />
          <Lbl x={g.W / 2 + 40} y={-108} size={64} start={wide}>6</Lbl>
        </g>
        {f >= at(scene, 2, 0.1) && (
          <>
            <Assemble g={g} R={216} p={slide} dx={DX} dy={DY} />
            <line x1={DX} y1={DY} x2={DX + 216} y2={DY} stroke={INK} strokeWidth={5} opacity={slide} />
            <Lbl x={DX + 108} y={DY - 34} size={64} start={at(scene, 2, 0.35)}>6</Lbl>
          </>
        )}
      </Fig>
      <Row x={1000} y={100} parts={[[T`7+4+7+4 =`, sd - 10], [T`22`, sd + 8]]} />
      <Row x={1000} y={175} parts={[[T`22 \times 6 =`, at(scene, 1, 0.45)], [T`132`, at(scene, 1, 0.8)]]} />
      <Row x={1000} y={250} size={56} parts={[[T`\pi \times 6 \times 6 =`, at(scene, 2, 0.5)], [T`36\pi`, at(scene, 2, 0.88)]]} />
      <Row x={1000} y={335} size={56} parts={[[T`\text{strips} + \text{circle}`, L3 + 14]]} end={L4} />
      <Row x={1000} y={325} size={84} color={OK} parts={[[T`132`, at(scene, 4, 0.1)], [T`{}+`, at(scene, 4, 0.35)], [T`36\pi`, at(scene, 4, 0.5)]]} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- recap ----------
const RFIG = { tx: 200, ty: 380, s: 1 };
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const g = TRU;
  const slide = ease(f, at(scene, 1, 0.3), 50);
  const st = at(scene, 0, 0.45), co = at(scene, 0, 0.78);
  return (
    <>
      <Fig {...RFIG}>
        <Track g={g} opacity={0.3} />
        <Strips g={g} colors opacity={ease(f, st, 14)} />
        <Rect g={g} />
        {f >= co && <Assemble g={g} R={120} p={slide} dx={1300 - RFIG.tx} dy={480 - RFIG.ty} opacity={0.7 * ease(f, co, 14)} />}
      </Fig>
      <Chip x={440} y={150} center start={st} end={L2} color={GRN} soft size={64}>strips</Chip>
      <Chip x={1300} y={150} center start={co} end={L2} color={AMB} soft size={64}>corners</Chip>
      <Label x={1300} y={680} size={56} weight={900} start={at(scene, 1, 0.3) + 40} end={L2 + 300}>no dents → one full circle</Label>
      <Label x={1300} y={760} size={56} weight={900} color={VIO} start={at(scene, 1, 0.6)} end={L2 + 300}>radius = coin's width</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you on the next lap!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-strips': Sol1Strips,
  'sol1-corners': Sol1Corners,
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

// YouTube thumbnail (`<slug>-thumb`): off-scale rectangle, grey track, the coin mid-roll on the top side. No answer, no choices.
export const Thumb: React.FC = () => {
  const g = OFF;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Follow', <span key="u">the <span style={{ color: RED }}>Roll</span></span>]}>
      <svg width={640} height={540} viewBox="-70 -110 440 371" style={{ overflow: 'visible' }}>
        <Track g={g} />
        <Rect g={g} />
        <text x={150} y={46} fontSize={54} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">8</text>
        <text x={36} y={105} fontSize={54} fontWeight={900} fill={INK} textAnchor="middle" dominantBaseline="central">5</text>
        <Coin g={g} u={0.1} />
        <text x={g.pt(0.1).x + 26} y={g.pt(0.1).y - 40} fontSize={40} fontWeight={900} fill={GRN} dominantBaseline="central">1</text>
        <line x1={190} y1={-62} x2={290} y2={-62} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
        <polygon points="305,-62 282,-78 282,-46" fill={VIO} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
