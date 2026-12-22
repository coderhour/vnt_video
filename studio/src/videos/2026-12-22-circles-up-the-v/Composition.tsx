import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-22-circles-up-the-v';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const ORN = C.amber;
const RED = C.red;
const BLU = C.blue;
const GRY = '#8d9ab3';
const MAG = '#e0509a';
const CIRC = [GRN, VIO, BLU];
const S5 = Math.sqrt(5);
const M = (3 + S5) / 2;

// ---------- geometry (maths coordinates, y up; corner O at the origin) ----------
type Geo = { s: number; h: number; q: number; H: number; sc: number; cx: number; oy: number };
const mkG = (s: number, H: number, sc: number, cx: number, oy: number): Geo => {
  const h = Math.sqrt(1 + s * s);
  return { s, h, q: (1 + 1 / h) / (1 - 1 / h), H, sc, cx, oy };
};
const MG = mkG(2, 24, 30, 470, 830);
const VG = mkG(4 / 3, 44, 15, 560, 830);
const X = (g: Geo, x: number) => g.cx + x * g.sc;
const Y = (g: Geo, y: number) => g.oy - y * g.sc;
const cr = (g: Geo, k: number) => {
  const r = Math.pow(g.q, k);
  return { r, cy: r * g.h };
};
/** Line touch point of circle k (right-hand line), maths coordinates. */
const tpt = (g: Geo, k: number) => {
  const { cy } = cr(g, k);
  return { x: (cy * g.s) / (1 + g.s * g.s), y: (cy * g.s * g.s) / (1 + g.s * g.s) };
};

const bump = (f: number, s: number, d = 30) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / d)));

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; w?: number; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 50, color = C.ink, w, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 90 : 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 6;

// ---------- svg helpers ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
    {children}
  </svg>
);
const Tx: React.FC<{ x: number; y: number; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; o?: number; children: React.ReactNode }> = ({ x, y, size = 52, fill = C.ink, anchor = 'middle', o = 1, children }) => (
  <text x={x} y={y} fontSize={size} fontWeight={900} fill={fill} textAnchor={anchor} opacity={o} stroke="#fff" strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">{children}</text>
);
const Seg: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; w?: number; dash?: string; p?: number; o?: number }> = ({ x1, y1, x2, y2, color = GRY, w = 6, dash, p = 1, o = 1 }) => (p < 0.01 ? null : (
  <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />
));
const Dot: React.FC<{ x: number; y: number; r?: number; color?: string; o?: number }> = ({ x, y, r = 8, color = C.ink, o = 1 }) => (
  <circle cx={x} cy={y} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />
);
/** Right-angle square with the corner at p, its sides along unit vectors u and v (screen coordinates). */
const RightAngle: React.FC<{ p: [number, number]; u: [number, number]; v: [number, number]; a?: number; o?: number }> = ({ p, u, v, a = 26, o = 1 }) => (
  <path d={`M${p[0] + u[0] * a},${p[1] + u[1] * a} L${p[0] + (u[0] + v[0]) * a},${p[1] + (u[1] + v[1]) * a} L${p[0] + v[0] * a},${p[1] + v[1] * a}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={o} />
);
const unit = (ax: number, ay: number, bx: number, by: number): [number, number] => {
  const d = Math.hypot(bx - ax, by - ay);
  return [(bx - ax) / d, (by - ay) / d];
};
/** The corner angle at O between the y-axis and the right-hand line (same shape in every triangle). */
const CornerArc: React.FC<{ x: number; y: number; r?: number; o?: number; s?: number }> = ({ x, y, r = 50, o = 1, s = 2 }) => {
  const h = Math.sqrt(1 + s * s);
  return <path d={`M${x},${y - r} A${r},${r} 0 0 1 ${x + (r * s) / h},${y - r / h}`} fill="none" stroke={MAG} strokeWidth={8} strokeLinecap="round" opacity={o} />;
};

/** The V with its circles. ops = per-circle opacity, hi = per-circle pulse (0-1). */
const VFig: React.FC<{
  g: Geo; n?: number; ops?: number[]; hi?: number[]; fills?: (string | null)[]; lineHi?: number; lineLabels?: number; axis?: number;
  lineDots?: number; axisDots?: number; dotPulse?: number; one?: number; q?: number; m?: number; labels?: [string, string]; o?: number;
}> = ({ g, n = 3, ops = [], hi = [], fills = [], lineHi = 0, lineLabels = 0, axis = 0, lineDots = 0, axisDots = 0, dotPulse = 0, one = 0, q = 0, m = 0, labels = ['y = 2x', 'y = −2x'], o = 1 }) => {
  const ex = g.H / g.s;
  const ox = X(g, 0);
  const oy = Y(g, 0);
  const small = g.sc < 20;
  return (
    <g opacity={o}>
      {lineHi > 0 && (
        <path d={`M${X(g, -ex)},${Y(g, g.H)} L${ox},${oy} L${X(g, ex)},${Y(g, g.H)}`} fill="none" stroke={ORN} strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" opacity={0.45 * lineHi} />
      )}
      <Seg x1={ox} y1={oy} x2={ox} y2={Y(g, g.H * 0.97)} dash="14 12" w={5} o={axis} />
      {Array.from({ length: n }, (_, k) => {
        const { r, cy } = cr(g, k);
        const col = fills[k] ?? CIRC[k];
        const h = hi[k] ?? 0;
        return (
          <g key={k} opacity={ops[k] ?? 1}>
            {h > 0 && <circle cx={ox} cy={Y(g, cy)} r={r * g.sc + 9} fill="none" stroke={col} strokeOpacity={0.5 * h} strokeWidth={12} />}
            <circle cx={ox} cy={Y(g, cy)} r={r * g.sc} fill={col} fillOpacity={fills[k] ? 0.9 : 0.14} stroke={col} strokeWidth={5 + 2 * h} />
          </g>
        );
      })}
      <path d={`M${X(g, -ex)},${Y(g, g.H)} L${ox},${oy} L${X(g, ex)},${Y(g, g.H)}`} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      {Array.from({ length: n }, (_, k) => {
        const t = tpt(g, k);
        const { r, cy } = cr(g, k);
        const pul = 1 + 0.9 * dotPulse * bump(dotPulse, 0, 1);
        void pul;
        return (
          <g key={k} opacity={ops[k] ?? 1}>
            <Dot x={X(g, t.x)} y={Y(g, t.y)} r={8 + 7 * dotPulse} color={RED} o={lineDots} />
            <Dot x={X(g, -t.x)} y={Y(g, t.y)} r={8 + 7 * dotPulse} color={RED} o={lineDots} />
            {k < n - 1 && <Dot x={ox} y={Y(g, (g.h + 1) * r)} r={9 + 7 * dotPulse} color={RED} o={axisDots} />}
            <Dot x={ox} y={Y(g, cy)} r={6} color={C.ink} o={axis} />
          </g>
        );
      })}
      <Tx x={X(g, ex) - 62 / g.s - 24} y={Y(g, g.H) + 62} fill={C.ink} anchor="end" size={small ? 50 : 48} o={lineLabels}>{labels[0]}</Tx>
      <Tx x={X(g, -ex) + 62 / g.s + 24} y={Y(g, g.H) + 62} fill={C.ink} anchor="start" size={small ? 50 : 48} o={lineLabels}>{labels[1]}</Tx>
      {small ? (
        <>
          <Seg x1={ox} y1={Y(g, g.h)} x2={ox - 120} y2={Y(g, g.h)} color={GRN} w={4} dash="8 8" o={one} />
          <Tx x={ox - 132} y={Y(g, g.h) + 18} anchor="end" size={52} fill={GRN} o={one}>r = 1</Tx>
        </>
      ) : (
        <Tx x={ox} y={Y(g, g.h) + 16} size={46} fill={GRN} o={one}>1</Tx>
      )}
      {n > 2 && <Tx x={ox} y={Y(g, cr(g, 2).cy) + 46} size={140} fill={RED} o={q}>?</Tx>}
      {n > 1 && <Tx x={ox} y={Y(g, cr(g, 1).cy) + 24} size={g.sc < 20 ? 40 : 76} fill={VIO} o={m}>m</Tx>}
    </g>
  );
};

/** A circle grown from the corner by factor t from the bottom circle (stays tangent to both lines). */
const Ghost: React.FC<{ g: Geo; t: number; o?: number; color?: string }> = ({ g, t, o = 1, color = ORN }) => (
  <circle cx={X(g, 0)} cy={Y(g, g.h * t)} r={t * g.sc} fill={color} fillOpacity={0.07} stroke={color} strokeWidth={7} strokeDasharray="14 10" opacity={o} />
);

/** Curved factor arrow from circle k to circle k+1 along the right-hand line, with a pill label. */
const Step: React.FC<{ g: Geo; k: number; label: string; start: number; color?: string; size?: number; end?: number }> = ({ g, k, label, start, color = ORN, size = 46, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 18);
  const a = tpt(g, k);
  const b = tpt(g, k + 1);
  const A: [number, number] = [X(g, a.x) + 14, Y(g, a.y) + 6];
  const B: [number, number] = [X(g, b.x) + 14, Y(g, b.y) + 6];
  const dist = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const nx = g.s / g.h;
  const ny = 1 / g.h;
  const bow = 0.22 * dist + 36;
  const Cc: [number, number] = [(A[0] + B[0]) / 2 + nx * bow * 2, (A[1] + B[1]) / 2 + ny * bow * 2];
  const mid: [number, number] = [0.25 * A[0] + 0.5 * Cc[0] + 0.25 * B[0], 0.25 * A[1] + 0.5 * Cc[1] + 0.25 * B[1]];
  const d = unit(Cc[0], Cc[1], B[0], B[1]);
  const w = 40 + label.length * size * 0.62;
  return (
    <g opacity={p * (1 - ease(f, end - 7, 7))}>
      <path d={`M${A[0]},${A[1]} Q${Cc[0]},${Cc[1]} ${B[0]},${B[1]}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={`${dist * 1.5 * p} 9999`} />
      <polygon points={`${B[0]},${B[1]} ${B[0] - d[0] * 24 - d[1] * 13},${B[1] - d[1] * 24 + d[0] * 13} ${B[0] - d[0] * 24 + d[1] * 13},${B[1] - d[1] * 24 - d[0] * 13}`} fill={color} />
      <rect x={mid[0] - w / 2} y={mid[1] - size * 0.75} width={w} height={size * 1.35} rx={size * 0.67} fill={color} />
      <text x={mid[0]} y={mid[1] + size * 0.33} fontSize={size} fontWeight={900} fill="#fff" textAnchor="middle">{label}</text>
    </g>
  );
};

/** Slope triangle: O (corner), Q straight above, P across. across = a, up = b, drawn u px per unit. */
type InT = { line: number; across: number; up: number; ra: number; arc: number; lab: number; pulse?: number };
const Inset: React.FC<{ ox: number; oy: number; u: number; a: number; b: number; labs: [string, string, string]; st: InT; s?: number; o?: number }> = ({ ox, oy, u, a, b, labs, st, s = 2, o = 1 }) => {
  const f = useCurrentFrame();
  const Q: [number, number] = [ox, oy - b * u];
  const P: [number, number] = [ox + a * u, oy - b * u];
  const pu = 1 + 0.35 * bump(f, st.pulse ?? INF, 36);
  const lab = ease(f, st.lab, 8);
  return (
    <g opacity={o}>
      <Seg x1={ox} y1={oy} x2={ox + (P[0] - ox) * 1.5} y2={oy + (P[1] - oy) * 1.5} color={GRY} w={4} dash="10 10" p={ease(f, st.line, 18)} o={0.7} />
      <Seg x1={Q[0]} y1={Q[1]} x2={P[0]} y2={P[1]} color={ORN} w={9 * pu} p={ease(f, st.across, 20)} />
      <Seg x1={ox} y1={oy} x2={Q[0]} y2={Q[1]} color={GRY} w={9} p={ease(f, st.up, 20)} />
      <Seg x1={ox} y1={oy} x2={P[0]} y2={P[1]} color={VIO} w={9 * pu} p={ease(f, st.line, 18)} />
      <RightAngle p={Q} u={[0, 1]} v={[1, 0]} a={24} o={ease(f, st.ra, 8)} />
      <CornerArc x={ox} y={oy} r={Math.min(u * 0.4, 60)} o={ease(f, st.arc, 10)} s={s} />
      <Tx x={(Q[0] + P[0]) / 2} y={Q[1] - 18} fill={ORN} o={lab}>{labs[0]}</Tx>
      <Tx x={ox - 22} y={(oy + Q[1]) / 2 + 18} fill={GRY} anchor="end" o={lab}>{labs[1]}</Tx>
      <Tx x={(ox + P[0]) / 2 + 24} y={(oy + P[1]) / 2 + 52} fill={VIO} anchor="start" o={ease(f, st.line + 40, 8) * lab}>{labs[2]}</Tx>
    </g>
  );
};

// ---------- question card + choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; sz?: number; m?: number[]; start?: number }> = ({ x, y, w, sz = 46, m = [], start = 0 }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, start, 8) }}>
      Three circles sit inside the V made by {mk(g(0), 'y = 2x and y = −2x')}. {mk(g(1), 'Each circle touches both lines and the next circle.')} {mk(g(2), 'The bottom circle has radius 1.')} What is the {mk(g(3), 'radius of the top circle')}?
    </div>
  );
};
const CH = [T`\dfrac{3+\sqrt5}{2}`, T`3+\sqrt5`, T`\dfrac{7+3\sqrt5}{2}`, T`5+2\sqrt5`, T`9+4\sqrt5`];
const Choice1: React.FC<{ i: number; size?: number; green?: boolean }> = ({ i, size = 48, green = false }) => (
  <div style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '4px 16px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
    <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{'ABCDE'[i]}</span>
    <Tex tex={CH[i]} size={size} color={green ? '#fff' : C.ink} />
    {green ? <span>✓</span> : null}
  </div>
);
const ChoiceBlock: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 16, ...fadeUp(f, start, 8) }}>
      {CH.map((_, i) => <Choice1 key={i} i={i} />)}
    </div>
  );
};

const Pinned: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 1180, top: 118, background: '#fff', border: `4px solid ${VIO}`, borderRadius: 22, padding: '4px 22px', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      <Tex tex={T`\text{center height}=\sqrt5\cdot r`} size={50} color={C.ink} />
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const t1 = 1 + (M - 1) * ease(f, 24, 50);
  const t2 = M + (M * M - M) * ease(f, 96, 50);
  const o1 = ease(f, 20, 6) * (1 - ease(f, 80, 14));
  const o2 = ease(f, 94, 6) * (1 - ease(f, 152, 14));
  return (
    <>
      <Svg>
        <VFig g={MG} one={1} q={1} />
        <Ghost g={MG} t={t1} o={o1} />
        <Ghost g={MG} t={t2} o={o2} />
        <Step g={MG} k={0} label="×?" start={L2 + 6} />
        <Step g={MG} k={1} label="×?" start={L2 + 30} />
      </Svg>
      <Chip x={1000} y={380} start={L2 + 4} color={VIO} size={120}>×  ?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 0, 0.55);
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L3b = at(scene, 2, 0.45);
  return (
    <>
      <Svg>
        <VFig g={MG} lineLabels={ease(f, L1, 10)} lineHi={bump(f, L1, 50)} lineDots={ease(f, L2 + 40, 10)} axisDots={ease(f, L2 + 50, 10)} dotPulse={bump(f, L2 + 60, 40)} one={ease(f, L3, 8)} q={ease(f, L3b, 8)} />
      </Svg>
      <QCard x={880} y={112} w={1000} m={[L1 - 20, L2, L3, L3b]} start={4} />
      <ChoiceBlock x={880} y={560} w={1000} start={24} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <VFig g={MG} lineLabels={1} one={1} q={1} hi={[0, 0, bump(f, 100, 50)]} />
      </Svg>
      <Label x={940} y={170} start={4} size={52} color={C.muted}>What we know</Label>
      <Chip x={940} y={260} start={14} color={ORN} soft size={62}>y = ±2x</Chip>
      <Chip x={940} y={380} start={50} color={GRN} soft size={62}>bottom r = 1</Chip>
      <Label x={940} y={540} start={86} size={52} color={C.muted}>What we want</Label>
      <Chip x={940} y={630} start={104} color={RED} size={62}>top radius = ?</Chip>
    </>
  );
};

// ---------- pause ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <VFig g={MG} lineLabels={1} one={1} q={1} />
    </Svg>
    <QCard x={880} y={100} w={1000} sz={42} />
    <Countdown scene={scene} seconds={5} x={1380} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: slope triangle ----------
const INS = { ox: 1060, oy: 760, u: 150 };
const Slope: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  return (
    <>
      <Svg>
        <VFig g={MG} lineLabels={1} one={1} q={1} axis={ease(f, 8, 14)} o={0.9} />
        {/* mirror ticks: equal distances left and right of the dashed axis */}
        {[0.45, 0.75].map((v, i) => {
          const k = cr(MG, 1);
          const yy = Y(MG, k.cy);
          const dx = k.r * MG.sc * v;
          return <g key={i} opacity={ease(f, 60 + i * 14, 10) * (1 - ease(f, L2 - 10, 10))}><Seg x1={MG.cx - dx} y1={yy - 18} x2={MG.cx - dx} y2={yy + 18} color={MAG} w={6} /><Seg x1={MG.cx + dx} y1={yy - 18} x2={MG.cx + dx} y2={yy + 18} color={MAG} w={6} /></g>;
        })}
        <Inset {...INS} a={1} b={2} labs={['1', '2', '√5']} st={{ line: L2 + 6, across: L2 + 50, up: L2 + 100, ra: L3 + 6, arc: INF, lab: L2 + 50, pulse: L4 }} />
      </Svg>
      <Label x={940} y={190} start={L2} size={52} color={C.muted}>The line y = 2x</Label>
      <Eq x={1380} y={470} start={L4} tex={T`\sqrt{1^2+2^2}=\sqrt5`} size={56} />
    </>
  );
};

// ---------- solution 1: tangent triangle ----------
const Tangent: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 0);
  const L2 = at(scene, 1);
  const L3 = at(scene, 2);
  const L4 = at(scene, 3);
  const L5 = at(scene, 4);
  const L6 = at(scene, 5);
  const k = cr(MG, 2);
  const t = tpt(MG, 2);
  const O: [number, number] = [X(MG, 0), Y(MG, 0)];
  const Cc: [number, number] = [X(MG, 0), Y(MG, k.cy)];
  const Tp: [number, number] = [X(MG, t.x), Y(MG, t.y)];
  const pl = 1 + 0.25 * bump(f, L5, 36);
  void pl;
  return (
    <>
      <Svg>
        <VFig g={MG} lineLabels={1} one={1} q={0} ops={[0.3, 0.3, 1]} axis={1} />
        <polygon points={`${O[0]},${O[1]} ${Tp[0]},${Tp[1]} ${Cc[0]},${Cc[1]}`} fill={BLU} fillOpacity={0.14 * ease(f, L2, 14)} />
        <Seg x1={Cc[0]} y1={Cc[1]} x2={Tp[0]} y2={Tp[1]} color={ORN} w={9} p={ease(f, L1 + 8, 20)} />
        <Seg x1={O[0]} y1={O[1]} x2={Tp[0]} y2={Tp[1]} color={C.ink} w={4} o={0} />
        <RightAngle p={Tp} u={unit(Tp[0], Tp[1], Cc[0], Cc[1])} v={unit(Tp[0], Tp[1], O[0], O[1])} a={28} o={ease(f, L1 + 70, 8)} />
        <Seg x1={O[0]} y1={O[1]} x2={Cc[0]} y2={Cc[1]} color={VIO} w={9} p={ease(f, L2 + 10, 24)} />
        <CornerArc x={O[0]} y={O[1]} r={92} o={ease(f, L3 + 20, 10)} />
        <Inset ox={1060} oy={760} u={150} a={1} b={2} labs={['1', '2', '√5']} st={{ line: L3, across: L3, up: L3, ra: L3, arc: L3 + 20, lab: L4, pulse: L4 + 40 }} />
        <Tx x={(Cc[0] + Tp[0]) / 2 + 8} y={(Cc[1] + Tp[1]) / 2 - 24} fill={ORN} size={64} o={ease(f, L5 + 20, 8)}>r</Tx>
        <Tx x={O[0] - 30} y={Y(MG, 11) - 0} fill={VIO} anchor="end" size={56} o={ease(f, L6 + 40, 8)}>√5·r</Tx>
      </Svg>
      <Pinned start={L6 + 70} />
      <Label x={940} y={130} start={L3 + 20} end={L6} size={50} color={C.muted}>same corner, same shape</Label>
    </>
  );
};

// ---------- solution 1: middle circle ----------
const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const c0 = cr(MG, 0);
  const c1 = cr(MG, 1);
  const ax = MG.cx;
  const touch = (MG.h + 1) * c0.r; // 3.236
  const brace = ease(f, L(2), 20);
  return (
    <>
      <Svg>
        <VFig g={MG} lineLabels={1} one={1 - ease(f, L(2), 8)} q={0} axis={1} m={ease(f, L(1, 0.3), 8) * (1 - ease(f, L(2), 8))} />
        {/* L1: center heights as tick + leader */}
        <Seg x1={ax} y1={Y(MG, c0.cy)} x2={ax + 190} y2={Y(MG, c0.cy)} color={GRY} w={4} dash="8 8" o={ease(f, L(0, 0.55), 10) * (1 - ease(f, L(2) - 10, 10))} />
        <Tx x={ax + 200} y={Y(MG, c0.cy) + 18} anchor="start" fill={VIO} o={ease(f, L(0, 0.55), 10) * (1 - ease(f, L(2) - 10, 10))}>√5</Tx>
        <Seg x1={ax} y1={Y(MG, c1.cy)} x2={ax + 290} y2={Y(MG, c1.cy)} color={GRY} w={4} dash="8 8" o={ease(f, L(1, 0.5), 10) * (1 - ease(f, L(2) - 10, 10))} />
        <Tx x={ax + 300} y={Y(MG, c1.cy) + 18} anchor="start" fill={VIO} o={ease(f, L(1, 0.5), 10) * (1 - ease(f, L(2) - 10, 10))}>√5·m</Tx>
        {/* L3: the gap between the centers, split at the touch point */}
        <Seg x1={ax} y1={Y(MG, c0.cy)} x2={ax} y2={Y(MG, touch)} color={GRN} w={12} p={brace} />
        <Seg x1={ax} y1={Y(MG, touch)} x2={ax} y2={Y(MG, c1.cy)} color={VIO} w={12} p={ease(f, L(2, 0.25), 20)} />
        <Dot x={ax} y={Y(MG, touch)} r={11} color={RED} o={brace} />
        <Tx x={ax - 60} y={Y(MG, 2.7) + 22} size={64} fill={GRN} anchor="end" o={ease(f, L(2, 0.2), 8)}>1</Tx>
        <Tx x={ax - 60} y={Y(MG, 4.5) + 22} size={64} fill={VIO} anchor="end" o={ease(f, L(2, 0.5), 8)}>m</Tx>
        <Seg x1={ax} y1={Y(MG, 4.0)} x2={ax + 170} y2={Y(MG, 4.0)} color={GRY} w={4} dash="8 8" o={ease(f, L(3), 10)} />
        <Tx x={ax + 180} y={Y(MG, 4.0) + 18} anchor="start" fill={C.ink} size={48} o={ease(f, L(3), 10)}>√5m − √5</Tx>
      </Svg>
      <Pinned start={0} />
      <Eq x={940} y={250} start={L(2, 0.6)} end={L(4)} tex={T`\text{gap}=1+m`} />
      <Eq x={940} y={350} start={L(3, 0.3)} end={L(4)} tex={T`\text{gap}=\sqrt5\,m-\sqrt5`} />
      <Eq x={940} y={250} start={L(4)} tex={T`\sqrt5\,m-\sqrt5=m+1`} />
      <Eq x={940} y={360} start={L(5)} tex={T`\sqrt5\,m-m=\sqrt5+1`} />
      <Eq x={940} y={470} start={L(5, 0.5)} tex={T`(\sqrt5-1)\,m=\sqrt5+1`} />
      <Eq x={940} y={590} start={L(6)} tex={T`m=\dfrac{\sqrt5+1}{\sqrt5-1}`} color={VIO} />
    </>
  );
};

// ---------- solution 1: clean up ----------
const Clean: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <VFig g={MG} lineLabels={1} one={1} q={0} m={1} axis={1} />
        <Step g={MG} k={0} label="×m" start={L(3)} />
      </Svg>
      <Eq x={920} y={140} start={L(0)} tex={T`m=\dfrac{\sqrt5+1}{\sqrt5-1}\cdot\dfrac{\sqrt5+1}{\sqrt5+1}`} size={48} />
      <Eq x={920} y={295} start={L(1, 0.1)} tex={T`(\sqrt5+1)^2=5+2\sqrt5+1=6+2\sqrt5`} size={48} />
      <Eq x={920} y={365} start={L(1, 0.6)} tex={T`(\sqrt5-1)(\sqrt5+1)=5-1=4`} size={48} />
      <Eq x={920} y={435} start={L(1, 0.85)} tex={T`m=\dfrac{6+2\sqrt5}{4}`} />
      <Win from={L(2)}>
        <div style={{ position: 'absolute', left: 905, top: 650, border: `6px solid ${OK}`, borderRadius: 24, padding: '6px 26px', background: '#fff', opacity: ease(f, L(2), 10) }}>
          <Tex tex={T`m=\dfrac{3+\sqrt5}{2}`} size={56} color={C.ink} />
        </div>
      </Win>
      <Eq x={1400} y={700} start={L(3)} tex={T`\approx 2.62`} size={50} color={C.muted} />
    </>
  );
};

// ---------- solution 1: the zoom ----------
const Zoom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t1 = 1 + (M - 1) * ease(f, L(0, 0.2), 60);
  const t2 = M + (M * M - M) * ease(f, L(1, 0.45), 60);
  const o1 = ease(f, L(0, 0.2), 6) * (1 - ease(f, L(1, 0.3), 14));
  const o2 = ease(f, L(1, 0.45), 6) * (1 - ease(f, L(2), 14));
  const end = lineEnd(scene, 4);
  return (
    <>
      <Svg>
        <VFig g={MG} lineLabels={1} one={1} q={0} m={1} axis={0} lineHi={bump(f, L(1), 90)} />
        <Ghost g={MG} t={t1} o={o1} />
        <Ghost g={MG} t={t2} o={o2} />
        <Step g={MG} k={0} label="×m" start={L(1, 0.5)} />
        <Step g={MG} k={1} label="×m" start={L(1, 0.7)} />
        <Tx x={MG.cx} y={Y(MG, cr(MG, 2).cy) + 24} size={76} fill={BLU} o={ease(f, L(2), 8)}>m²</Tx>
      </Svg>
      <Label x={740} y={560} start={L(1, 0.1)} end={L(2)} size={50} color={ORN}>lines stay put</Label>
      <Pinned start={0} />
      <Eq x={900} y={205} start={L(2)} tex={T`\text{top}=m^2`} />
      <Eq x={900} y={278} start={L(3)} tex={T`(3+\sqrt5)^2=9+6\sqrt5+5=14+6\sqrt5`} size={48} />
      <Eq x={900} y={338} start={L(3, 0.65)} tex={T`m^2=\dfrac{14+6\sqrt5}{4}`} />
      <Eq x={900} y={510} start={L(4, 0.1)} tex={T`m^2=\dfrac{7+3\sqrt5}{2}`} color={OK} />
      <Win from={L(4, 0.25)}>
        <div style={{ position: 'absolute', left: 900, top: 675 }}>
          <Choice1 i={2} green size={50} />
        </div>
      </Win>
      <Badge x={1600} y={600} value="C" start={L(4, 0.35)} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const PX = 1020;
const PO = 800;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const k0 = cr(MG, 0);
  const touchY = Y(MG, (MG.h + 1) * k0.r);
  const R = 100;
  const yc = PO - R * S5;
  const yl = PO - R * (S5 - 1);
  const yh = PO - R * (S5 + 1);
  const pf = ease(f, L(0, 0.5), 14) * (1 - ease(f, L(6) - 8, 8));
  const pulseT = bump(f, L(4, 0.45), 40);
  return (
    <>
      <Svg>
        <VFig g={MG} lineLabels={1} one={1} q={0} m={1} axis={1} axisDots={0} />
        <Dot x={MG.cx} y={touchY} r={11 + 8 * pulseT} color={RED} o={ease(f, L(4, 0.5), 8)} />
        <Step g={MG} k={0} label="×m" start={L(7, 0.3)} />
        <Step g={MG} k={1} label="×m" start={L(7, 0.5)} />
        <Tx x={MG.cx} y={Y(MG, cr(MG, 2).cy) + 24} size={76} fill={BLU} o={ease(f, L(7, 0.75), 8)}>m²</Tx>
        {/* the number line beside the V */}
        <g opacity={pf}>
          <Seg x1={PX - 190} y1={PO - 380} x2={PX} y2={PO} color={GRY} w={4} />
          <Seg x1={PX + 190} y1={PO - 380} x2={PX} y2={PO} color={GRY} w={4} />
          <circle cx={PX} cy={yc} r={R} fill={VIO} fillOpacity={0.14} stroke={VIO} strokeWidth={6} />
          <Seg x1={PX} y1={PO} x2={PX} y2={yh - 60} color={C.ink} w={7} />
          <Dot x={PX} y={PO} r={9} />
          <Seg x1={PX} y1={yc} x2={PX - R} y2={yc} color={ORN} w={8} o={ease(f, L(1, 0.2), 8)} />
          <Tx x={PX - 50} y={yc - 14} size={54} fill={ORN} o={ease(f, L(1, 0.2), 8)}>r</Tx>
          <Dot x={PX} y={yc} r={10} color={VIO} o={ease(f, L(1, 0.55), 8)} />
          <Seg x1={PX} y1={yc} x2={PX + 230} y2={yc} color={GRY} w={4} dash="8 8" o={ease(f, L(1, 0.55), 8)} />
          <Tx x={PX + 245} y={yc + 18} anchor="start" fill={VIO} o={ease(f, L(1, 0.55), 8)}>√5·r</Tx>
          <Dot x={PX} y={yl} r={10} color={GRN} o={ease(f, L(2, 0.5), 8)} />
          <Seg x1={PX} y1={yl} x2={PX + 230} y2={yl} color={GRY} w={4} dash="8 8" o={ease(f, L(2, 0.5), 8)} />
          <Tx x={PX + 245} y={yl + 18} anchor="start" fill={GRN} o={ease(f, L(2, 0.5), 8)}>(√5 − 1)·r</Tx>
          <Dot x={PX} y={yh} r={10} color={BLU} o={ease(f, L(3, 0.5), 8)} />
          <Seg x1={PX} y1={yh} x2={PX + 230} y2={yh} color={GRY} w={4} dash="8 8" o={ease(f, L(3, 0.5), 8)} />
          <Tx x={PX + 245} y={yh + 18} anchor="start" fill={BLU} o={ease(f, L(3, 0.5), 8)}>(√5 + 1)·r</Tx>
        </g>
      </Svg>
      <Pinned start={0} />
      <Label x={940} y={250} start={L(5)} end={L(6)} size={54} color={RED} w={900}>top of one circle = bottom of the next</Label>
      <Eq x={940} y={250} start={L(6)} end={L(8)} tex={T`(\sqrt5+1)\cdot1=(\sqrt5-1)\cdot m`} />
      <Eq x={940} y={380} start={L(7)} end={L(8)} tex={T`m=\dfrac{\sqrt5+1}{\sqrt5-1}`} color={VIO} />
      <Chip x={1520} y={420} start={L(7, 0.15)} end={L(8)} color={OK} size={48}>same m!</Chip>
      <Eq x={940} y={560} start={L(7, 0.8)} end={L(8)} tex={T`\text{top}=m\cdot m=m^2`} />
      <Win from={L(8)}>
        <Card x={940} y={300} w={920} h={210} start={L(8)} color={VIO} />
        <Label x={980} y={340} start={L(8)} size={62} w={850} color={C.ink}>Pick it when the touch points line up on one line</Label>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const c1 = cr(MG, 1);
  const c2 = cr(MG, 2);
  const ax = MG.cx;
  const fourth = ease(f, L(5, 0.35), 20);
  return (
    <>
      <Svg>
        <defs>
          <clipPath id="vclip"><rect x={0} y={100} width={1000} height={760} /></clipPath>
        </defs>
        <VFig g={MG} lineLabels={0} one={1} q={0} m={0} axis={0} ops={[1, 1 - 0.0, 1]} hi={[0, ease(f, L(0, 0.3), 10) * (1 - ease(f, L(1), 10)) * bump(f, L(0, 0.3), 90), 0]} />
        <g clipPath="url(#vclip)" opacity={0.6 * fourth}>
          <circle cx={ax} cy={Y(MG, MG.h * M * M * M)} r={M * M * M * MG.sc} fill="none" stroke={GRY} strokeWidth={7} strokeDasharray="16 12" />
        </g>
        {/* A: arrow from the card to the middle circle */}
        <path d={`M920,300 Q760,300 ${ax + c1.r * MG.sc * 0.72},${Y(MG, c1.cy) - c1.r * MG.sc * 0.7}`} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" opacity={ease(f, L(0, 0.55), 12) * (1 - ease(f, L(1) - 10, 10))} />
        {/* D: the gap between the middle and top centers */}
        <Seg x1={ax} y1={Y(MG, c1.cy)} x2={ax} y2={Y(MG, c2.cy)} color={RED} w={14} p={ease(f, L(4), 24)} o={1 - ease(f, L(5) - 6, 8)} />
        <Seg x1={ax} y1={Y(MG, 11)} x2={ax + 180} y2={Y(MG, 11)} color={GRY} w={4} dash="8 8" o={ease(f, L(4, 0.4), 10) * (1 - ease(f, L(5) - 6, 8))} />
        <Tx x={ax + 190} y={Y(MG, 11) + 18} anchor="start" fill={RED} size={48} o={ease(f, L(4, 0.4), 10) * (1 - ease(f, L(5) - 6, 8))}>gap</Tx>
      </Svg>
      {/* A */}
      <Win from={L(0)} to={L(1)}>
        <Card x={930} y={190} w={940} h={250} start={L(0)} />
        <Label x={970} y={210} start={L(0)} size={56} color={RED}>Choice A</Label>
        <Eq x={970} y={290} start={L(0, 0.2)} tex={T`\dfrac{3+\sqrt5}{2}\approx2.62=m`} size={52} />
        <Label x={930} y={470} start={L(0, 0.5)} size={54} color={RED} w={940}>one step early: the middle circle</Label>
      </Win>
      {/* B */}
      <Win from={L(1)} to={L(3)}>
        <Card x={930} y={190} w={940} h={420} start={L(1)} />
        <Label x={970} y={210} start={L(1)} size={56} color={RED}>Choice B</Label>
        <Eq x={970} y={300} start={L(1, 0.35)} tex={T`3+\sqrt5=2\times\dfrac{3+\sqrt5}{2}`} size={52} />
        <Eq x={970} y={470} start={L(2, 0.1)} tex={T`\times2`} size={64} color={RED} />
        <Strike x={960} y={505} w={120} start={L(2, 0.5)} />
        <Eq x={1180} y={470} start={L(2, 0.7)} tex={T`\text{zoom: }\times m`} size={64} color={OK} />
      </Win>
      {/* D */}
      <Win from={L(3)} to={L(5)}>
        <Card x={930} y={160} w={940} h={560} start={L(3)} />
        <Label x={970} y={180} start={L(3)} size={56} color={RED}>Choice D</Label>
        <Eq x={970} y={270} start={L(3, 0.2)} tex={T`5+2\sqrt5=\dfrac{3+\sqrt5}{2}+\dfrac{7+3\sqrt5}{2}`} size={50} />
        <Eq x={970} y={420} start={L(3, 0.6)} tex={T`=\dfrac{10+4\sqrt5}{2}`} size={52} />
        <Label x={970} y={570} start={L(4, 0.5)} size={48} color={RED} w={860}>a gap between centers, not a radius</Label>
      </Win>
      {/* E */}
      <Win from={L(5)}>
        <Card x={930} y={160} w={940} h={560} start={L(5)} />
        <Label x={970} y={180} start={L(5)} size={56} color={RED}>Choice E</Label>
        <Eq x={970} y={270} start={L(5, 0.15)} tex={T`9+4\sqrt5=\dfrac{7+3\sqrt5}{2}\times\dfrac{3+\sqrt5}{2}`} size={50} />
        <Eq x={970} y={420} start={L(5, 0.45)} tex={T`=\dfrac{36+16\sqrt5}{4}`} size={52} />
        <Label x={970} y={570} start={L(5, 0.6)} size={48} color={RED} w={860}>one ×m too many: a fourth circle</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x: number; y: number; w: number }> = ({ x, y, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 44, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 4, 8) }}>
      The lines are y = (4/3)x and y = −(4/3)x. The bottom radius is still 1. Three circles are stacked. What is the radius of the top circle?
    </div>
  );
};
const VarQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 0, 0.3);
  const L2 = at(scene, 1);
  return (
    <>
      <Svg>
        <VFig g={VG} lineLabels={0} one={ease(f, L2 + 20, 8)} q={ease(f, L2 + 60, 8)} lineHi={bump(f, L1, 60)} />
      </Svg>
      <Eq x={1120} y={200} start={L1} tex={T`y=\dfrac{4}{3}\,x`} size={64} />
      <Eq x={1120} y={370} start={L1 + 36} tex={T`y=-\dfrac{4}{3}\,x`} size={64} />
      <Chip x={1120} y={580} start={L2 + 10} color={GRN} soft size={56}>bottom r = 1</Chip>
      <Chip x={1120} y={700} start={L2 + 60} color={RED} size={56}>top radius = ?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <VFig g={VG} lineLabels={0} one={1} q={1} />
    </Svg>
    <VQ x={1120} y={100} w={760} />
    <Countdown scene={scene} seconds={5} x={1500} y={640} tick={TICK} />
  </>
);
const VarA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const fadeInset = 1 - ease(f, L(3) - 8, 8);
  return (
    <>
      <Svg>
        <VFig g={VG} lineLabels={0} one={1} q={0} hi={[0, 0, bump(f, L(4), 60)]} />
        <Inset ox={1200} oy={560} u={60} a={3} b={4} s={4 / 3} labs={['3', '4', '5']} st={{ line: L(0, 0.5), across: L(0, 0.15), up: L(0, 0.35), ra: L(0, 0.55), arc: INF, lab: L(0, 0.15), pulse: L(0, 0.75) }} o={fadeInset} />
        <Step g={VG} k={0} label="×4" start={L(3, 0.65)} />
        <Step g={VG} k={1} label="×4" start={L(4, 0.35)} />
      </Svg>
      <Eq x={1120} y={620} start={L(1)} end={L(2)} tex={T`\text{center}=\dfrac53\,r`} />
      <Eq x={1100} y={620} start={L(2, 0.05)} end={L(3)} tex={T`\text{low}=\dfrac23\,r`} />
      <Eq x={1500} y={620} start={L(2, 0.5)} end={L(3)} tex={T`\text{high}=\dfrac83\,r`} />
      <Eq x={1120} y={200} start={L(3)} end={L(4)} tex={T`\dfrac83\cdot1=\dfrac23\,m`} />
      <Eq x={1120} y={340} start={L(3, 0.5)} end={L(4)} tex={T`m=4`} color={VIO} />
      <Eq x={1120} y={200} start={L(4)} end={L(5)} tex={T`4\times4=16`} size={72} color={OK} />
      <Win from={L(4, 0.45)} to={L(5)}><Badge x={1500} y={420} value="16" start={L(4, 0.45)} /></Win>
      <Win from={L(5)}>
        <Card x={1100} y={240} w={780} h={420} start={L(5)} />
        <Eq x={1140} y={290} start={L(5, 0.1)} tex={T`1\to4\to7\;(+3,\,+3)`} size={56} color={RED} />
        <Strike x={1130} y={335} w={560} start={L(5, 0.4)} />
        <Eq x={1140} y={420} start={L(5, 0.5)} tex={T`1\to4\to16\;(\times4,\,\times4)`} size={56} color={OK} />
        <Label x={1140} y={560} start={L(5, 0.6)} size={46} color={RED}>steps multiply, not add</Label>
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Svg>
        <VFig g={MG} lineLabels={0} one={1} q={0} />
        <Step g={MG} k={0} label="×m" start={L(0, 0.2)} />
        <Step g={MG} k={1} label="×m" start={L(0, 0.4)} />
      </Svg>
      <Win from={0} to={L(1)}>
        <Card x={940} y={260} w={900} h={160} start={4} color={GRN} />
        <Label x={980} y={300} start={4} size={62} w={820}>Same factor at every step</Label>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Chip x={940} y={230} start={L(1, 0.1)} color={GRN} size={52}>1  One pair gives the factor</Chip>
        <Chip x={940} y={380} start={L(1, 0.5)} color={VIO} size={56}>2  Use it once per step</Chip>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-slope': Slope,
  'sol1-tangent': Tangent,
  'sol1-middle': Middle,
  'sol1-clean': Clean,
  'sol1-zoom': Zoom,
  sol2: Sol2,
  traps: Traps,
  'variant-q': VarQ,
  try2: Pause2,
  'variant-a': VarA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the V, bottom circle green "1", top circle a big red "?", faint "×?" arrows. No answer.
const TG = mkG(2, 24, 26, 330, 650);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Starts', 'at 1…']}>
    <svg width={660} height={660} viewBox="0 0 660 660">
      <VFig g={TG} lineLabels={0} fills={[GRN, null, null]} one={0} q={0} m={0} lineDots={0} />
      <text x={X(TG, 0)} y={Y(TG, cr(TG, 0).cy) + 17} fontSize={52} fontWeight={900} fill="#fff" textAnchor="middle">1</text>
      <text x={X(TG, 0)} y={Y(TG, cr(TG, 2).cy) + 80} fontSize={240} fontWeight={900} fill={RED} textAnchor="middle">?</text>
      <g opacity={0.55}>
        <Step g={TG} k={0} label="×?" start={-100} size={40} />
        <Step g={TG} k={1} label="×?" start={-100} size={40} />
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
