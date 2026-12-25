import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-both-hits-right-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- colours and views ----------
const LINEC = '#7b61ff';
const GREEN = '#0cc281';
const ORANGE = '#f97316';
const GOLD = '#e0a100';
const RED = C.red;
const PX = 980; // right panel x
const NEVER = 1e9;

type V = [number, number];
type View = { ox: number; oy: number; U: number };
const CLIP: [number, number, number, number] = [40, 140, 920, 836];
const LOW: View = { ox: 440, oy: 382, U: 44 };
const MID: View = { ox: 480, oy: 470, U: 48 };
const VARW: View = { ox: 480, oy: 670, U: 25 };
const mix = (a: View, b: View, t: number): View => ({ ox: a.ox + (b.ox - a.ox) * t, oy: a.oy + (b.oy - a.oy) * t, U: a.U + (b.U - a.U) * t });
const sm = (t: number) => t * t * (3 - 2 * t);
/** Piecewise smooth value: pts = [[frame, value], ...] with non-decreasing frames. */
const path = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (f <= pts[i][0]) {
      const [f0, a] = pts[i - 1], [f1, b] = pts[i];
      return a + (b - a) * sm((f - f0) / Math.max(1, f1 - f0));
    }
  }
  return pts[pts.length - 1][1];
};
const S20 = Math.sqrt(20);
const S40 = Math.sqrt(40);
const bump = (f: number, a: number, dur = 24) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a) / dur)));

/** Intersections of y = m x + k with x² + y² = n (the formula in verify.py). Tangent: one point; miss: none. */
const hitsOf = (m: number, n: number, k: number): V[] => {
  const a = 1 + m * m;
  const d = a * n - k * k;
  if (d < -1e-9) return [];
  const xs = d < 1e-9 ? [(-m * k) / a] : [(-m * k - Math.sqrt(d)) / a, (-m * k + Math.sqrt(d)) / a];
  return xs.map((x) => [x, m * x + k] as V);
};

// ---------- small pieces ----------
const Lbl: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; op?: number }> = ({ x, y, tex, size = 48, color = C.ink, op = 1 }) => {
  if (op <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: op, whiteSpace: 'nowrap', background: 'rgba(246,247,251,0.82)', borderRadius: 12, padding: '0 8px' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; children: React.ReactNode }> = ({ x, y, start, end = NEVER, size = 44, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.9 + 0.1 * o})`, opacity: o, background: '#fff', border: `4px solid ${color}`, color, borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A row of maths (or any node) on the right panel. */
const R: React.FC<{ x?: number; y: number; tex?: string; size?: number; start: number; end?: number; color?: string; children?: React.ReactNode }> = ({ x = PX, y, tex, size = 54, start, end = NEVER, color = C.ink, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      {tex ? <Tex tex={tex} size={size} color={color} /> : children}
    </div>
  );
};

const Note: React.FC<{ x?: number; y: number; start: number; end?: number; children: React.ReactNode }> = ({ x = PX, y, start, end, children }) => (
  <R x={x} y={y} start={start} end={end}><span style={{ fontSize: 40, fontWeight: 700, color: C.muted }}>{children}</span></R>
);

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; end?: number; border?: string; bg?: string; glow?: number; children: React.ReactNode }> = ({ x = PX, y, w = 880, start, end = NEVER, border = C.line, bg = C.card, glow = 0, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 10));
  if (o <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', opacity: o, transform: `translateY(${(1 - o) * 18}px)`, background: bg, border: `${5 + 3 * glow}px solid ${border}`, borderRadius: 24, padding: '12px 28px', fontSize: 46, fontWeight: 800, boxShadow: glow > 0 ? `0 0 ${30 * glow}px ${border}` : '0 6px 20px rgba(30,40,80,0.08)' }}>
      {children}
    </div>
  );
};

const Arrow: React.FC<{ a: V; b: V; p?: number; color?: string; w?: number; both?: boolean }> = ({ a, b, p = 1, color = RED, w = 8, both }) => {
  if (p <= 0.01) return null;
  const e: V = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  const head = (from: V, to: V) => {
    const d = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    const u: V = [(to[0] - from[0]) / d, (to[1] - from[1]) / d];
    const n: V = [-u[1], u[0]];
    const s = 22;
    return `${to[0]},${to[1]} ${to[0] - u[0] * s + n[0] * s * 0.55},${to[1] - u[1] * s + n[1] * s * 0.55} ${to[0] - u[0] * s - n[0] * s * 0.55},${to[1] - u[1] * s - n[1] * s * 0.55}`;
  };
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={head(a, e)} fill={color} />
      {both && <polygon points={head(e, a)} fill={color} />}
    </g>
  );
};

const RightMark: React.FC<{ at: V; to1: V; to2: V; size?: number; op?: number }> = ({ at: p, to1, to2, size = 26, op = 1 }) => {
  if (op <= 0.01) return null;
  const u = (t: V): V => { const d = Math.hypot(t[0] - p[0], t[1] - p[1]) || 1; return [(t[0] - p[0]) / d, (t[1] - p[1]) / d]; };
  const a = u(to1), b = u(to2);
  return <path d={`M ${p[0] + a[0] * size} ${p[1] + a[1] * size} L ${p[0] + (a[0] + b[0]) * size} ${p[1] + (a[1] + b[1]) * size} L ${p[0] + b[0] * size} ${p[1] + b[1] * size}`} fill="none" stroke={C.ink} strokeWidth={5} opacity={op} />;
};

const Open: React.FC<{ c: V; r?: number; op?: number }> = ({ c, r = 12, op = 1 }) => (op <= 0.01 ? null : <circle cx={c[0]} cy={c[1]} r={r} fill="#fff" stroke={C.ink} strokeWidth={5} opacity={op} />);

/** The line's step triangle (1 right, `up` up) on the right panel; it turns a quarter turn (dir -1 clockwise, +1 anticlockwise). */
const Step: React.FC<{ S: V; u: number; up: number; dir: 1 | -1; turn: number; op: number }> = ({ S, u, up, dir, turn, op }) => {
  if (op <= 0.02) return null;
  const th = dir * (Math.PI / 2) * turn;
  const rot = (vx: number, vy: number): V => [vx * Math.cos(th) - vy * Math.sin(th), vx * Math.sin(th) + vy * Math.cos(th)];
  const sp = (q: V): V => [S[0] + q[0] * u, S[1] - q[1] * u];
  const A1 = sp(rot(1, 0)), A2 = sp(rot(1, up));
  const cen: V = [(S[0] + A1[0] + A2[0]) / 3, (S[1] + A1[1] + A2[1]) / 3];
  const out = (a: V, b: V): V => {
    const m: V = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const d = Math.hypot(m[0] - cen[0], m[1] - cen[1]) || 1;
    return [m[0] + ((m[0] - cen[0]) / d) * 52, m[1] + ((m[1] - cen[1]) / d) * 52];
  };
  const l1 = out(S, A1), l2 = out(A1, A2);
  return (
    <>
      <Stage>
        <g opacity={op}>
          <line x1={S[0]} y1={S[1]} x2={S[0] + u * 2} y2={S[1] - u * 2 * up} stroke={LINEC} strokeWidth={4} strokeDasharray="10 10" opacity={(1 - turn) * 0.6} />
          <polygon points={`${S} ${A1} ${A2}`} fill="rgba(123,97,255,0.16)" stroke={turn > 0.5 ? C.ink : LINEC} strokeWidth={7} strokeLinejoin="round" />
        </g>
      </Stage>
      <Lbl x={l1[0]} y={l1[1]} tex="1" size={54} color={LINEC} op={op} />
      <Lbl x={l2[0]} y={l2[1]} tex={String(up)} size={54} color={LINEC} op={op} />
    </>
  );
};

// ---------- the figure ----------
type FigP = {
  v: View; k?: number | null; m?: number; n?: number; want?: 1 | -1;
  lineOp?: number; lineGlow?: number; circGlow?: number; tint?: number; tintSide?: 1 | -1; dots?: number; dia?: number; axisGlow?: number;
  extra?: (p: (x: number, y: number) => V) => React.ReactNode;
  html?: (p: (x: number, y: number) => V) => React.ReactNode;
  dotR?: number; clip?: [number, number, number, number];
};

const Fig: React.FC<FigP> = ({ v, k = null, m = 2, n = 20, want = 1, lineOp = 1, lineGlow = 0, circGlow = 0, tint = 0, tintSide = 1, dots = 1, dia = 0, axisGlow = 0, extra, html, dotR = 15, clip = CLIP }) => {
  const p = (x: number, y: number): V => [v.ox + x * v.U, v.oy - y * v.U];
  const [x0, y0, x1, y1] = clip;
  const rad = Math.sqrt(n) * v.U;
  const hs = k === null ? [] : hitsOf(m, n, k);
  const a = p(-60, m * -60 + (k ?? 0)), b = p(60, m * 60 + (k ?? 0));
  const dia1: V = p(0, k ?? 0);
  return (
    <>
      <Stage>
        <defs><clipPath id="figclip"><rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} /></clipPath></defs>
        <g clipPath="url(#figclip)">
          {tint > 0 && <rect x={tintSide > 0 ? v.ox : x0} y={y0} width={tintSide > 0 ? x1 - v.ox : v.ox - x0} height={y1 - y0} fill="rgba(12,194,129,0.13)" opacity={tint} />}
          <line x1={x0} y1={v.oy} x2={x1} y2={v.oy} stroke="#9aa1b0" strokeWidth={3} />
          <line x1={v.ox} y1={y0} x2={v.ox} y2={y1} stroke="#9aa1b0" strokeWidth={3} />
          {axisGlow > 0 && <line x1={v.ox} y1={v.oy - rad} x2={v.ox} y2={v.oy + rad} stroke={GOLD} strokeWidth={12} opacity={axisGlow} strokeLinecap="round" />}
        </g>
        <text x={x1 - 24} y={v.oy - 12} fontFamily={NUNITO} fontWeight={800} fontSize={36} fill="#8a91a0">x</text>
        <text x={v.ox + 14} y={y0 + 30} fontFamily={NUNITO} fontWeight={800} fontSize={36} fill="#8a91a0">y</text>
        <circle cx={v.ox} cy={v.oy} r={rad} fill="none" stroke="#333" strokeWidth={7 + 6 * circGlow} />
        {k !== null && lineOp > 0 && (
          <g clipPath="url(#figclip)" opacity={lineOp}>
            {lineGlow > 0 && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={LINEC} strokeWidth={20} opacity={0.3 * lineGlow} />}
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={LINEC} strokeWidth={7} strokeLinecap="round" />
          </g>
        )}
        {extra?.(p)}
        {k !== null && dia > 0 && dia1[1] > y0 && dia1[1] < y1 && (
          <rect x={dia1[0] - 12} y={dia1[1] - 12} width={24} height={24} fill={GOLD} stroke="#fff" strokeWidth={3} transform={`rotate(45 ${dia1[0]} ${dia1[1]})`} opacity={dia} />
        )}
        {dots > 0 && hs.map(([x, y], i) => {
          const c = p(x, y);
          const good = x * want > 1e-6;
          return <circle key={i} cx={c[0]} cy={c[1]} r={dotR * (0.4 + 0.6 * dots)} fill={good ? GREEN : ORANGE} stroke="#fff" strokeWidth={4} opacity={dots} />;
        })}
      </Stage>
      {html?.(p)}
    </>
  );
};

// ---------- question card and choices ----------
const CH = ['4', '5', '6', '9', '10'];
const ChoiceRow: React.FC<{ x?: number; y: number; lit?: number[]; green?: number | null; red?: Record<number, number> }> = ({ x = PX, y, lit = [], green = null, red = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CH.map((c, i) => {
        const t = lit[i] != null ? ease(f, lit[i], 10) : 0;
        const r = red[i] != null ? ease(f, red[i], 10) : 0;
        const g = green === i;
        const col = g ? GREEN : r > 0.5 ? RED : t > 0.5 ? LINEC : 'transparent';
        return (
          <div key={i} style={{ background: g ? 'rgba(12,194,129,0.16)' : r > 0.5 ? 'rgba(239,67,67,0.10)' : C.card, border: `5px solid ${col}`, borderRadius: 18, padding: '6px 18px', fontSize: 34, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={50} />
          </div>
        );
      })}
    </div>
  );
};

const TextBox: React.FC<{ x?: number; y: number; children: React.ReactNode }> = ({ x = PX - 20, y, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 890, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 32px', fontSize: 42, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 24px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {children}
    </div>
  );
};

const QCard: React.FC<{ marks?: number[]; x?: number; y?: number }> = ({ marks = [NEVER, NEVER, NEVER, NEVER], x, y = 100 }) => (
  <TextBox x={x} y={y}>
    For how many integers <Tex tex="k" size={46} /> does the line <Mark on={marks[0]}><Tex tex="y=2x+k" size={46} /></Mark> meet the circle{' '}
    <Mark on={marks[1]}><Tex tex="x^2+y^2=20" size={46} /></Mark> at <Mark on={marks[2]}>two points</Mark> that both have <Mark on={marks[3]}>positive x-coordinates</Mark>?
  </TextBox>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const gap = ease(f, l(0, 0.2), 28);
  const dots = pop(f, l(1, 0.3));
  const eye = ease(f, l(1, 0), 30);
  return (
    <>
      <Fig v={LOW} k={-9} dots={dots} dia={1} lineGlow={eye * (1 - ease(f, l(1, 0.5), 10))}
        extra={(p) => <Arrow a={p(0, -S20)} b={p(0, -9)} p={gap} color={RED} w={9} />} />
      <Tag x={290} y={690} start={l(0, 0.45)} color={RED}>far below</Tag>
      {dots > 0.05 && (
        <div style={{ position: 'absolute', left: 1330, top: 420, transform: `translate(-50%,-50%) scale(${dots})`, background: GREEN, color: '#fff', borderRadius: 999, padding: '18px 70px', fontSize: 120, fontWeight: 900, boxShadow: '0 12px 30px rgba(12,194,129,0.35)' }}>TWICE</div>
      )}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const lit = [l(2, 0.12), l(2, 0.3), l(2, 0.48), l(2, 0.66), l(2, 0.84)];
  return (
    <>
      <Fig v={LOW} k={-9} lineGlow={bump(f, l(0, 0.35), 40)} circGlow={bump(f, l(0, 0.7), 30)} />
      <QCard marks={[l(0, 0.35), l(0, 0.7), l(1, 0.25), l(1, 0.65)]} />
      <ChoiceRow y={470} lit={lit} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const end0 = l(1, 0), s0 = l(0, 0.1);
  const k = f < end0 ? -6 + 2.5 * Math.sin(((f - s0) / (end0 - s0)) * Math.PI * 2) * ease(f, s0, 8) : -6;
  const dia = ease(f, l(0, 0.05), 12);
  return (
    <>
      <Fig v={LOW} k={k} dia={dia} tint={ease(f, l(1, 0.05), 20)}
        extra={(p) => {
          const d = p(0, k);
          return <Arrow a={[LOW.ox - 70, d[1] + 40]} b={[LOW.ox - 70, d[1] - 40]} p={ease(f, s0, 12) * (1 - ease(f, l(1, 0), 10))} color={GOLD} w={7} both />;
        }}
        html={(p) => <Lbl x={LOW.ox + 44} y={p(0, k)[1] + 4} tex="k" size={56} color={GOLD} op={dia} />} />
      <R y={250} tex="y=2x+\textcolor{#e0a100}{k}" size={72} start={l(0, 0.1)} />
      <Tag x={1330} y={420} start={l(0, 0.4)} color={GOLD} size={40}>k = where it crosses the y-axis</Tag>
      <Tag x={760} y={235} start={l(1, 0.1)} color={GREEN} size={48}>x &gt; 0</Tag>
      <Tag x={PX + 190} y={600} start={l(2, 0.1)} color={LINEC} size={72}>count k</Tag>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={130} />
    <ChoiceRow x={130} y={470} />
    <Countdown scene={scene} seconds={5} x={1450} y={560} tick={TICK} />
  </>
);

// ---- solution 1: slide the line
const Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const k = path(f, [[0, 2], [l(4, 0.05), 2], [l(4, 0.45), 6], [l(5, 0.05), 6], [l(5, 0.6), -6], [NEVER, -6]]);
  const lineOp = ease(f, l(2, 0.05), 12);
  const radius = ease(f, l(0, 0.2), 24) * (1 - ease(f, l(2, 0), 12));
  const axisGlow = ease(f, l(2, 0.2), 14) * (1 - ease(f, l(3, 0), 10));
  const th = (35 * Math.PI) / 180;
  const topOp = ease(f, l(1, 0.5), 12);
  const wantL = ease(f, l(4, 0.5), 10) * (1 - ease(f, l(5, 0), 10));
  const wantR = ease(f, l(5, 0.62), 10);
  const arr = ease(f, l(3, 0.1), 20) * (1 - ease(f, l(4, 0), 10));
  const strong = ease(f, l(6, 0.2), 10);
  return (
    <>
      <Fig v={MID} k={f >= l(2, 0) ? k : null} lineOp={lineOp} dia={lineOp} dots={ease(f, l(3, 0.25), 10)} axisGlow={axisGlow}
        extra={(p) => {
          const o = p(0, 0), e = p(S20 * Math.cos(th), S20 * Math.sin(th));
          const top = p(0, S20), bot = p(0, -S20);
          const at0 = p(0, k), right = p(9, 2 * 9 + k), left = p(-9, -18 + k);
          const dTo = (q: V, s: number): V => [at0[0] + (q[0] - at0[0]) * s, at0[1] + (q[1] - at0[1]) * s];
          return (
            <>
              <Arrow a={o} b={e} p={radius} color={GREEN} w={7} />
              <circle cx={top[0]} cy={top[1]} r={9} fill={GOLD} opacity={topOp} />
              <circle cx={bot[0]} cy={bot[1]} r={9} fill={GOLD} opacity={topOp} />
              <line x1={CLIP[0]} y1={top[1]} x2={CLIP[2]} y2={top[1]} stroke={RED} strokeWidth={4} strokeDasharray="14 12" opacity={ease(f, l(4, 0.3), 12) * (1 - ease(f, l(5, 0), 10))} />
              <line x1={CLIP[0]} y1={bot[1]} x2={CLIP[2]} y2={bot[1]} stroke={GREEN} strokeWidth={4} strokeDasharray="14 12" opacity={ease(f, l(5, 0.4), 12)} />
              <g clipPath="url(#figclip)">{wantL > 0.02 && <line x1={at0[0]} y1={at0[1]} x2={right[0]} y2={right[1]} stroke={RED} strokeWidth={14} opacity={0.5 * wantL} strokeLinecap="round" />}
              {wantR > 0.02 && <line x1={at0[0]} y1={at0[1]} x2={left[0]} y2={left[1]} stroke={GREEN} strokeWidth={14} opacity={0.45 * wantR} strokeLinecap="round" />}</g>
              <Arrow a={at0} b={dTo(right, 0.12)} p={arr} color={GREEN} w={7} />
              <Arrow a={at0} b={dTo(left, 0.12)} p={arr} color={ORANGE} w={7} />
            </>
          );
        }}
        html={(p) => {
          const m = p((S20 * Math.cos(th)) / 2, (S20 * Math.sin(th)) / 2);
          return (
            <>
              <Lbl x={m[0] + 50} y={m[1] + 36} tex="\sqrt{20}" size={50} color="#0a6e4a" op={radius} />
              <Lbl x={p(0, S20)[0] - 80} y={p(0, S20)[1] - 36} tex="\sqrt{20}" size={50} op={topOp * (1 - ease(f, l(4, 0.2), 8))} />
              <Lbl x={p(0, -S20)[0] - 90} y={p(0, -S20)[1] + 34} tex="-\sqrt{20}" size={50} op={topOp} />
            </>
          );
        }} />
      <R y={160} tex="x^2+y^2=20" size={60} start={l(0, 0.1)} end={l(2, 0)} />
      <R y={260} tex="\text{radius}=\sqrt{20}" size={60} start={l(0, 0.5)} end={l(2, 0)} color="#0a6e4a" />
      <R y={400} tex="4^2=16<20<25=5^2" size={56} start={l(1, 0.12)} end={l(2, 0)} />
      <R y={500} tex="4<\sqrt{20}<5" size={60} start={l(1, 0.5)} end={l(2, 0)} />
      <Card y={150} start={l(2, 0.3)}>crosses inside{f > l(3, 0.5) && <span style={{ fontSize: 40, color: RED }}> → 1 left, 1 right ✗</span>}</Card>
      <Card y={300} start={l(4, 0.3)} border={RED} bg="rgba(239,67,67,0.06)">crosses above <span style={{ fontSize: 40, color: RED }}>→ hits on the left ✗</span></Card>
      <Card y={450} start={l(5, 0.4)} border={GREEN} bg="rgba(12,194,129,0.10)" glow={strong}>crosses below <span style={{ fontSize: 40, color: '#0a6e4a' }}>→ hits on the right ✓</span></Card>
      <R y={620} tex="k<-\sqrt{20}" size={62} start={l(6, 0.2)} color="#0a6e4a" />
      <R y={620} x={PX + 400} tex="\Rightarrow\; k\le-5" size={62} start={l(6, 0.6)} color="#0a6e4a" />
      <Note y={730} start={l(6, 0.75)}>at exactly −√20, one hit has x = 0: not positive</Note>
    </>
  );
};

const Touch: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const k = path(f, [[0, -6], [l(0, 0.45), -11.4], [l(0, 0.55), -11.4], [l(0, 0.85), -10], [NEVER, -10]]);
  const t = 0.4 + 1.6 * ease(f, l(3, 0.1), 50);
  const grow = ease(f, l(3, 0.05), 8);
  const turn = ease(f, l(2, 0.45), 45);
  const stepOn = ease(f, l(2, 0.05), 12) * (1 - ease(f, l(3, 0), 10));
  return (
    <>
      <Fig v={LOW} k={k} dia={1}
        extra={(p) => {
          const o = p(0, 0), tp = p(4, -2), along = p(7, 4);
          const gx = p(2 * t, 0), gy = p(2 * t, -t);
          return (
            <>
              <line x1={o[0]} y1={o[1]} x2={tp[0]} y2={tp[1]} stroke={C.ink} strokeWidth={5} opacity={ease(f, l(1, 0.1), 14)} />
              <RightMark at={tp} to1={o} to2={along} op={ease(f, l(1, 0.5), 10)} />
              {grow > 0.02 && (
                <>
                  <polygon points={`${o} ${gx} ${gy}`} fill="rgba(12,194,129,0.16)" stroke={GREEN} strokeWidth={5} opacity={grow} />
                  <line x1={o[0]} y1={o[1]} x2={gy[0]} y2={gy[1]} stroke={C.ink} strokeWidth={6} opacity={grow} />
                </>
              )}
            </>
          );
        }}
        html={(p) => {
          const o = p(0, 0), gx = p(2 * t, 0), gy = p(2 * t, -t);
          return (
            <>
              <Lbl x={(o[0] + gx[0]) / 2} y={o[1] - 36} tex="2t" size={50} color="#0a6e4a" op={grow} />
              <Lbl x={gx[0] + 44} y={(gx[1] + gy[1]) / 2} tex="t" size={50} color="#0a6e4a" op={grow} />
              <Lbl x={gy[0] + 100} y={gy[1] + 50} tex="(2t,-t)" size={50} op={grow * (1 - ease(f, l(5, 0.1), 8))} />
              <Lbl x={p(4, -2)[0] + 100} y={p(4, -2)[1] + 56} tex="(4,-2)" size={52} op={ease(f, l(5, 0.05), 10)} />
            </>
          );
        }} />
      <Tag x={800} y={600} start={l(0, 0.82)} end={l(1, 0)} color={ORANGE}>just touching</Tag>
      <Step S={[1250, 620]} u={100} up={2} dir={-1} turn={turn} op={stepOn} />
      <Tag x={1250} y={290} start={l(2, 0.1)} end={l(3, 0)} size={44} color={LINEC}>{turn > 0.5 ? 'quarter turn' : 'the line’s step'}</Tag>
      <R y={170} tex="(2t)^2+(-t)^2=20" size={56} start={l(4, 0.08)} />
      <R y={260} tex="4t^2+t^2=5t^2=20" size={56} start={l(4, 0.3)} />
      <R y={350} tex="t^2=4" size={56} start={l(4, 0.55)} />
      <R y={440} tex="t=2" size={60} start={l(4, 0.78)} color="#0a6e4a" />
      <Note x={PX + 230} y={450} start={l(4, 0.85)}>t &gt; 0, it’s a length</Note>
      <R y={570} tex="-2=2\cdot4+k" size={56} start={l(5, 0.3)} />
      <R y={660} tex="-2=8+k" size={56} start={l(5, 0.5)} />
      <R y={750} tex="k=-10" size={62} start={l(5, 0.72)} color="#0a6e4a" />
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const nlx = (v: number) => 1010 + (v + 11) * 100; // number line −11..−3
  const NY = 320;
  const steps = [l(1, 0.32), l(1, 0.46), l(1, 0.6), l(1, 0.73), l(1, 0.87)];
  const ks = [-5, -6, -7, -8, -9];
  const cnt = steps.filter((s) => f >= s).length;
  const kk = f >= l(3, 0) ? -6 : cnt === 0 ? -10 : ks[cnt - 1];
  const l3 = ease(f, l(3, 0), 14);
  const numOp = 1 - ease(f, l(3, 0), 12);
  const glow = ease(f, l(0, 0.55), 20);
  const chipAt = l(2, 0.82);
  const chime = l(2, 0.98);
  const chip = pop(f, chipAt);
  return (
    <>
      <Fig v={LOW} k={kk}
        html={(p) => (
          <>
            <Tag x={p(4, -2)[0] + 120} y={p(4, -2)[1] + 60} start={l(0, 0.2)} end={l(1, 0)} color={ORANGE} size={40}>one point</Tag>
            <Lbl x={p(4, 2)[0] + 90} y={p(4, 2)[1] - 10} tex="(4,2)" size={50} op={l3} />
            <Lbl x={p(0.8, -4.4)[0] + 130} y={p(0.8, -4.4)[1] + 50} tex="(\dfrac45,-\dfrac{22}{5})" size={48} op={l3} />
          </>
        )} />
      <Stage>
        <g opacity={numOp}>
          <line x1={nlx(-11)} y1={NY} x2={nlx(-3)} y2={NY} stroke={C.ink} strokeWidth={5} />
          {[-11, -10, -9, -8, -7, -6, -5, -4, -3].map((v) => <line key={v} x1={nlx(v)} y1={NY - 10} x2={nlx(v)} y2={NY + 10} stroke={C.ink} strokeWidth={4} />)}
          <line x1={nlx(-10)} y1={NY} x2={nlx(-S20)} y2={NY} stroke={GREEN} strokeWidth={16} opacity={glow} strokeLinecap="round" />
          {ks.map((v, i) => { const q = pop(f, steps[i]); return q > 0 ? <circle key={v} cx={nlx(v)} cy={NY} r={16 * q} fill={GREEN} stroke="#fff" strokeWidth={3} /> : null; })}
          <Open c={[nlx(-10), NY]} op={ease(f, l(0, 0.3), 8)} />
          <Open c={[nlx(-S20), NY]} op={ease(f, l(0, 0.4), 8)} />
        </g>
      </Stage>
      <div style={{ opacity: numOp }}>
        <Lbl x={nlx(-10)} y={NY + 62} tex="-10" size={50} op={ease(f, l(0, 0.3), 8)} />
        <Lbl x={nlx(-S20) + 6} y={NY + 62} tex="-\sqrt{20}" size={50} op={ease(f, l(0, 0.4), 8)} />
        {ks.map((v, i) => <Lbl key={v} x={nlx(v)} y={NY - 60} tex={String(v)} size={50} color="#0a6e4a" op={ease(f, steps[i], 8)} />)}
      </div>
      <R y={450} tex="-10<k<-\sqrt{20}" size={62} start={l(0, 0.65)} end={l(3, 0)} />
      {chip > 0.02 && (
        <div style={{ position: 'absolute', left: 1400, top: 700, transform: `translate(-50%,-50%) scale(${chip})`, background: GREEN, color: '#fff', borderRadius: 999, padding: '10px 54px', fontSize: 100, fontWeight: 900, boxShadow: '0 12px 30px rgba(12,194,129,0.35)', opacity: 1 - l3 }}>5 · B</div>
      )}
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={1400} y={700} start={chipAt} seed={7} />
      <R y={150} tex="k=-6:\;y=2x-6" size={56} start={l(3, 0.05)} color={LINEC} />
      <R y={250} tex="x=4,\quad x=\dfrac45" size={62} start={l(3, 0.6)} />
      <R y={400} tex="4^2+2^2=16+4=20" size={56} start={l(3, 0.82)} color="#0a6e4a" />
    </>
  );
};

// ---- solution 2: algebra
const MiniFig: React.FC<{ k?: number; dropAt?: number }> = ({ k = -7, dropAt = NEVER }) => {
  const f = useCurrentFrame();
  const v: View = { ox: 1580, oy: 330, U: 26 };
  const d = ease(f, dropAt, 24);
  const hs = hitsOf(2, 20, k);
  return (
    <Fig v={v} k={k} clip={[1330, 150, 1880, 560]} dotR={11}
      extra={(p) => hs.map(([x, y], i) => {
        const a = p(x, y), b = p(x, 0);
        return <line key={i} x1={a[0]} y1={a[1]} x2={a[0]} y2={a[1] + (b[1] - a[1]) * d} stroke={C.ink} strokeWidth={4} strokeDasharray="8 8" opacity={d > 0 ? 1 : 0} />;
      })}
      html={(p) => hs.map(([x], i) => <Lbl key={i} x={p(x, 0)[0] + (i === 0 ? 0 : 46)} y={p(x, 0)[1] + (i === 0 ? -36 : 36)} tex={i === 0 ? 'r' : 's'} size={50} op={d} />)} />
  );
};

const Quad: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const chip = ease(f, l(0, 0.35), 40);
  return (
    <>
      <MiniFig dropAt={l(3, 0.15)} />
      <R x={110} y={150} tex="y=2x+\textcolor{#7b61ff}{k}" size={56} start={l(0, 0.05)} />
      <R x={110} y={250} tex="x^2+y^2=20" size={56} start={l(0, 0.1)} />
      <R x={110} y={350} tex="x^2+\textcolor{#7b61ff}{(2x+k)}^2=20" size={56} start={l(0, 0.5)} />
      <R x={110} y={450} tex="(2x+k)^2=4x^2+4kx+k^2" size={56} start={l(1, 0.3)} />
      <R x={110} y={550} tex="x^2+4x^2+4kx+k^2=20" size={56} start={l(2, 0.2)} />
      <R x={110} y={660} tex="5x^2+4kx+(k^2-20)=0" size={60} start={l(2, 0.62)} color="#5b3fd9" />
      {chip > 0 && chip < 1 && (
        <div style={{ position: 'absolute', left: 210 + chip * 40, top: 150 + chip * 200, opacity: 1 - chip * 0.2, background: 'rgba(123,97,255,0.16)', borderRadius: 14, padding: '0 10px' }}>
          <Tex tex="2x+k" size={48} color={LINEC} />
        </div>
      )}
    </>
  );
};

const Rules: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const A = l(3, 0), B = l(5, 0), Cc = l(6, 0);
  const cells = [-4, -5, -6, -7, -8, -9, -10];
  const lit = ease(f, l(6, 0.5), 14) > 0.3;
  return (
    <>
      <R x={110} y={130} tex="5x^2+4kx+(k^2-20)=0" size={52} start={0} end={B} color="#5b3fd9" />
      <R x={110} y={225} tex="5(x-r)(x-s)" size={56} start={l(0, 0.3)} end={A} />
      <R x={110} y={320} tex="=5x^2-5(r+s)x+5rs" size={56} start={l(1, 0.1)} end={A} />
      <R x={110} y={430} tex="r+s=-\dfrac{4k}{5}" size={58} start={l(1, 0.5)} end={A} color="#5b3fd9" />
      <R x={110} y={600} tex="rs=\dfrac{k^2-20}{5}" size={58} start={l(1, 0.78)} end={A} color="#5b3fd9" />
      <Card x={1010} y={300} w={820} start={l(2, 0.2)} end={A} border={LINEC}><span style={{ fontSize: 42 }}>rs &gt; 0: same sign</span></Card>
      <Card x={1010} y={440} w={820} start={l(2, 0.55)} end={A} border={GREEN}><span style={{ fontSize: 42 }}>r + s &gt; 0: so both are positive</span></Card>
      <R x={110} y={240} tex="-\dfrac{4k}{5}>0\;\Rightarrow\;k<0" size={58} start={A} end={B} />
      <R x={110} y={430} tex="\dfrac{k^2-20}{5}>0\;\Rightarrow\;k^2>20" size={58} start={l(3, 0.55)} end={B} />
      <R x={1010} y={250} tex="x=\dfrac{-b\pm\sqrt{\textcolor{#f59e0b}{b^2-4ac}}}{2a}" size={58} start={l(4, 0.1)} end={B} />
      <R x={1010} y={430} tex="b^2-4ac>0" size={58} start={l(4, 0.6)} end={B} color="#b45309" />
      <R x={110} y={170} tex="b^2-4ac=(4k)^2-4\cdot5\cdot(k^2-20)" size={54} start={B + 8} end={Cc} />
      <R x={110} y={270} tex="=16k^2-20k^2+400" size={54} start={l(5, 0.3)} end={Cc} />
      <R x={110} y={370} tex="=400-4k^2>0" size={54} start={l(5, 0.5)} end={Cc} color="#b45309" />
      <R x={110} y={480} tex="4k^2<400\;\Rightarrow\;k^2<100" size={58} start={l(5, 0.75)} end={Cc} color="#0a6e4a" />
      <R x={110} y={130} tex="k<0\ \text{and}\ 20<k^2<100" size={60} start={Cc + 6} color="#0a6e4a" />
      {f >= Cc && (
        <>
          <div style={{ position: 'absolute', left: 110, top: 275, fontSize: 50, fontWeight: 800, color: C.muted, fontStyle: 'italic' }}>k</div>
          <div style={{ position: 'absolute', left: 100, top: 385 }}><Tex tex="k^2" size={50} color={C.muted} /></div>
          {cells.map((v, i) => {
            const mid = v <= -5 && v >= -9;
            const o = ease(f, Cc + 14 + i * 5, 10);
            return [v, v * v].map((val, r) => (
              <div key={`${v}-${r}`} style={{ position: 'absolute', left: 240 + i * 125, top: 255 + r * 120, width: 112, height: 96, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 18, opacity: o, background: lit && mid ? 'rgba(12,194,129,0.20)' : C.card, border: `4px solid ${lit && mid ? GREEN : C.line}` }}>
                <Tex tex={String(val)} size={50} color={lit && !mid ? C.muted : C.ink} />
                {lit && !mid && <div style={{ position: 'absolute', left: 8, right: 8, top: 46, height: 6, background: RED, borderRadius: 3, transform: 'rotate(-14deg)' }} />}
              </div>
            ));
          })}
          <Tag x={1540} y={400} start={l(6, 0.7)} color={GREEN} size={80}>5 ✓</Tag>
        </>
      )}
      <Card x={110} y={600} w={800} start={l(7, 0.15)} border={LINEC} bg="rgba(123,97,255,0.06)"><span style={{ fontSize: 42 }}>picture: slide it</span></Card>
      <Card x={990} y={600} w={800} start={l(7, 0.5)} border={ORANGE} bg="rgba(249,115,22,0.06)"><span style={{ fontSize: 42 }}>algebra: when it’s hard to draw</span></Card>
    </>
  );
};

// ---- traps
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const red = { 3: l(0, 0.05), 4: l(2, 0.05), 2: l(3, 0.05), 0: l(4, 0.05) };
  const k = f < l(1, 0) ? -7 : f < l(2, 0) ? -4 : f < l(3, 0) ? 6 : f < l(4, 0) ? -10 : f < l(5, 0) ? -7 : -5;
  const toMid = ease(f, l(2, 0), 14) * (1 - ease(f, l(3, 0), 14));
  const v = mix(LOW, MID, toMid);
  const Inset: React.FC<{ kk: number; start: number; end: number }> = ({ kk, start, end }) => {
    const o = ease(f, start, 12) * (1 - ease(f, end, 10));
    if (o <= 0.01) return null;
    const BX = 620, BY = 590, SZ = 250, Sc = 250, cy = -4.2;
    const w = (x: number, y: number): V => [BX + SZ / 2 + x * Sc, BY + SZ / 2 - (y - cy) * Sc];
    const h = hitsOf(2, 20, kk);
    const c0 = w(0, 0), a = w(-3, -6 + kk), b = w(3, 6 + kk), dg = w(0, kk);
    return (
      <g opacity={o}>
        <defs><clipPath id="inset"><rect x={BX} y={BY} width={SZ} height={SZ} rx={20} /></clipPath></defs>
        <rect x={BX} y={BY} width={SZ} height={SZ} rx={20} fill="#fff" />
        <g clipPath="url(#inset)">
          <line x1={w(0, 0)[0]} y1={BY} x2={w(0, 0)[0]} y2={BY + SZ} stroke="#6b7280" strokeWidth={4} />
          <circle cx={c0[0]} cy={c0[1]} r={S20 * Sc} fill="none" stroke="#333" strokeWidth={6} />
          <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={LINEC} strokeWidth={6} />
          {kk > -4.5 && <rect x={dg[0] - 9} y={dg[1] - 9} width={18} height={18} fill={GOLD} transform={`rotate(45 ${dg[0]} ${dg[1]})`} />}
          {h.map(([x, y], i) => { const q = w(x, y); return <circle key={i} cx={q[0]} cy={q[1]} r={13} fill={x > 0 ? GREEN : ORANGE} stroke="#fff" strokeWidth={3} />; })}
        </g>
        <rect x={BX} y={BY} width={SZ} height={SZ} rx={20} fill="none" stroke={C.ink} strokeWidth={5} />
        <line x1={BX + 40} y1={BY} x2={LOW.ox + 8} y2={LOW.oy + S20 * LOW.U} stroke={C.muted} strokeWidth={3} strokeDasharray="8 8" opacity={0.7} />
      </g>
    );
  };
  return (
    <>
      <Fig v={v} k={k} dia={f >= l(1, 0) ? 1 : 0} />
      <Stage>
        <Inset kk={-4} start={l(1, 0.35)} end={l(2, 0)} />
        <Inset kk={-5} start={l(5, 0.1)} end={NEVER} />
      </Stage>
      <ChoiceRow y={100} green={1} red={red} />
      <R y={230} tex="-1,-2,\dots,-9\;\to\;9\;\textcolor{#ef4343}{✗}" size={56} start={l(0, 0.3)} end={l(2, 0)} />
      <R y={340} tex="\cancel{-4},\cancel{-3},\cancel{-2},\cancel{-1}" size={56} start={l(1, 0.5)} end={l(2, 0)} color={RED} />
      <R y={230} tex="-9,\dots,-5\ \text{and}\ 5,\dots,9" size={56} start={l(2, 0.35)} end={l(3, 0)} />
      <R y={330} tex="\to\;5+5=10\;\textcolor{#ef4343}{✗}" size={56} start={l(2, 0.6)} end={l(3, 0)} />
      <R y={230} tex="-10,-9,\dots,-5\;\to\;6\;\textcolor{#ef4343}{✗}" size={56} start={l(3, 0.3)} end={l(4, 0)} />
      <R y={230} tex="-9,-8,-7,-6\;\to\;4\;\textcolor{#ef4343}{✗}" size={56} start={l(4, 0.3)} end={l(5, 0)} />
      <R y={230} tex="5x^2-20x+5=0" size={56} start={l(5, 0.1)} />
      <R y={330} tex="x^2-4x+1=0" size={56} start={l(5, 0.3)} />
      <R y={430} tex="x=2\pm\sqrt3" size={60} start={l(5, 0.5)} color="#0a6e4a" />
      <R y={540} tex="\sqrt3<2\;\Rightarrow\;2-\sqrt3\approx0.27>0" size={52} start={l(5, 0.75)} color="#0a6e4a" />
      <Tag x={205} y={620} start={l(1, 0.3)} end={l(2, 0)} color={ORANGE} size={34}>one hit on the left</Tag>
    </>
  );
};

// ---- variant
const VCard: React.FC<{ marks?: number[]; x?: number }> = ({ marks = [NEVER, NEVER, NEVER, NEVER], x }) => (
  <TextBox x={x} y={130}>
    For how many integers <Tex tex="k" size={46} /> does the line <Mark on={marks[0]}><Tex tex="y=3x+k" size={46} /></Mark> meet the circle{' '}
    <Mark on={marks[1]}><Tex tex="x^2+y^2=40" size={46} /></Mark> at <Mark on={marks[2]}>two points</Mark> that both have <span style={{ color: ORANGE }}><Mark on={marks[3]}>NEGATIVE</Mark></span> x-coordinates?
  </TextBox>
);

const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig v={VARW} n={40} m={3} tint={ease(f, l(1, 0.4), 18)} tintSide={-1} />
      <VCard marks={[l(0, 0.3), l(0, 0.62), l(1, 0.1), l(1, 0.4)]} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={110} />
    <Countdown scene={scene} seconds={5} x={1450} y={560} tick={TICK} />
  </>
);

const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const k = path(f, [[0, 10], [l(2, 0), 10], [l(2, 0.3), 20], [NEVER, 20]]);
  const tp: V = [-6, 2];
  const turn = ease(f, l(2, 0.5), 45);
  const stepOn = ease(f, l(2, 0.35), 12) * (1 - ease(f, l(3, 0), 10));
  const nlx = (v: number) => 1000 + (v - 5) * 51.25;
  const NY = 300;
  const glow = ease(f, l(5, 0.2), 20);
  const chipAt = l(5, 0.82);
  const chime = l(5, 0.97);
  const chip = pop(f, chipAt);
  const nl = ease(f, l(5, 0.05), 10);
  return (
    <>
      <Fig v={VARW} n={40} m={3} k={k} want={-1} tint={1} tintSide={-1} dia={1}
        extra={(p) => {
          const o = p(0, 0), q = p(tp[0], tp[1]);
          return (
            <>
              <line x1={o[0]} y1={o[1]} x2={q[0]} y2={q[1]} stroke={C.ink} strokeWidth={5} opacity={ease(f, l(3, 0.05), 14)} />
              <RightMark at={q} to1={o} to2={p(-3, 11)} size={20} op={ease(f, l(3, 0.8), 10)} />
            </>
          );
        }}
        html={(p) => {
          const q = p(tp[0], tp[1]);
          return (
            <>
              <Lbl x={q[0] - 115} y={q[1] - 50} tex="(-3t,\,t)" size={46} op={ease(f, l(3, 0.05), 8) * (1 - ease(f, l(3, 0.8), 8))} />
              <Lbl x={q[0] - 115} y={q[1] - 50} tex="(-6,2)" size={46} op={ease(f, l(3, 0.8), 10)} />
            </>
          );
        }} />
      <R y={150} tex="6^2=36<40<49=7^2" size={56} start={l(1, 0.15)} end={l(2, 0)} />
      <R y={250} tex="k>\sqrt{40}\;\Rightarrow\;k\ge7" size={60} start={l(1, 0.6)} end={l(2, 0)} color="#0a6e4a" />
      <Step S={[1400, 600]} u={80} up={3} dir={1} turn={turn} op={stepOn} />
      <R y={150} tex="(-3t)^2+t^2=10t^2=40" size={54} start={l(3, 0.15)} end={l(5, 0)} />
      <R y={245} tex="t^2=4" size={54} start={l(3, 0.5)} end={l(5, 0)} />
      <R y={335} tex="t=2" size={58} start={l(3, 0.62)} end={l(5, 0)} color="#0a6e4a" />
      <R y={450} tex="2=3\cdot(-6)+k=-18+k" size={54} start={l(4, 0.15)} end={l(5, 0)} />
      <R y={545} tex="k=20" size={62} start={l(4, 0.5)} end={l(5, 0)} color={RED} />
      <Tag x={1520} y={680} start={l(4, 0.6)} end={l(5, 0)} color={RED} size={44}>only touches ✗</Tag>
      <Stage>
        <g opacity={nl}>
          <line x1={nlx(5)} y1={NY} x2={nlx(21)} y2={NY} stroke={C.ink} strokeWidth={5} />
          <line x1={nlx(7)} y1={NY} x2={nlx(19)} y2={NY} stroke={GREEN} strokeWidth={16} opacity={glow} strokeLinecap="round" />
          {[7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map((q) => <circle key={q} cx={nlx(q)} cy={NY} r={13} fill={GREEN} stroke="#fff" strokeWidth={3} opacity={glow} />)}
          <Open c={[nlx(S40), NY]} />
          <Open c={[nlx(20), NY]} />
        </g>
      </Stage>
      <Lbl x={nlx(S40)} y={NY + 60} tex="\sqrt{40}" size={50} op={nl} />
      <Lbl x={nlx(20)} y={NY + 60} tex="20" size={50} op={nl} />
      <Lbl x={nlx(7)} y={NY - 56} tex="7" size={50} color="#0a6e4a" op={ease(f, l(5, 0.3), 8)} />
      <Lbl x={nlx(19)} y={NY - 56} tex="19" size={50} color="#0a6e4a" op={ease(f, l(5, 0.45), 8)} />
      <R y={440} tex="19-6=13" size={62} start={l(5, 0.55)} />
      <Note y={535} start={l(5, 0.6)}>1 to 19, minus 1 to 6</Note>
      {chip > 0.02 && (
        <div style={{ position: 'absolute', left: 1500, top: 700, transform: `translate(-50%,-50%) scale(${chip})`, background: GREEN, color: '#fff', borderRadius: 999, padding: '10px 70px', fontSize: 110, fontWeight: 900, boxShadow: '0 12px 30px rgba(12,194,129,0.35)' }}>13</div>
      )}
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <Confetti x={1500} y={700} start={chipAt} seed={11} />
    </>
  );
};

// ---- recap
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const k = path(f, [[0, 2], [l(0, 0.35), -6], [l(0, 0.45), -6], [l(0, 0.8), -10], [NEVER, -10]]);
  const t1 = l(0, 0.35), t2 = l(0, 0.8);
  const nlx = (v: number) => 1010 + (v + 11) * 100;
  const NY = 440;
  const b1 = bump(f, l(1, 0.05), 26), b2 = bump(f, l(1, 0.4), 26);
  const f1 = bump(f, t1 - 6), f2 = bump(f, t2 - 6);
  const nl = ease(f, l(1, 0.3), 12);
  const ks = [-5, -6, -7, -8, -9];
  const ring = (c: V, q: number, col: string) => (q > 0.02 ? <circle cx={c[0]} cy={c[1]} r={14 + 30 * q} fill="none" stroke={col} strokeWidth={8} opacity={q} /> : null);
  return (
    <>
      <Fig v={LOW} k={f < l(1, 0) ? k : -10} dia={f < l(1, 0) ? 1 : 0}
        extra={(p) => {
          const bt = p(0, -S20), tp = p(4, -2);
          return (
            <>
              {ring(bt, f < l(1, 0) ? f1 : b1, GOLD)}
              {ring(tp, f < l(1, 0) ? f2 : b2, RED)}
            </>
          );
        }} />
      <Tag x={1330} y={250} start={t1} end={l(1, 0)} color={GOLD} size={50}>1st change: bottom point</Tag>
      <Tag x={1330} y={350} start={t2} end={l(1, 0)} color={RED} size={50}>2nd change: touching</Tag>
      <Stage>
        <g opacity={nl}>
          <line x1={nlx(-11)} y1={NY} x2={nlx(-3)} y2={NY} stroke={C.ink} strokeWidth={5} />
          <line x1={nlx(-10)} y1={NY} x2={nlx(-S20)} y2={NY} stroke={GREEN} strokeWidth={16} strokeLinecap="round" />
          {ks.map((v) => <circle key={v} cx={nlx(v)} cy={NY} r={16} fill={GREEN} stroke="#fff" strokeWidth={3} />)}
          <Open c={[nlx(-10), NY]} />
          <Open c={[nlx(-S20), NY]} />
        </g>
      </Stage>
      <Lbl x={nlx(-10)} y={NY + 62} tex="-10" size={50} op={nl} />
      <Lbl x={nlx(-S20) + 6} y={NY + 62} tex="-\sqrt{20}" size={50} op={nl} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-slide': Slide,
  'sol1-touch': Touch,
  'sol1-count': Count,
  'sol2-quad': Quad,
  'sol2-rules': Rules,
  traps: Traps,
  'variant-q': VariantQ,
  try2: Try2,
  'variant-a': VariantA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): thick circle, right half tinted, the k = -7 line with two big green dots, a faint k = 2 ghost line. No numbers, no answer.
export const Thumb: React.FC = () => {
  const ox = 255, oy = 300, U = 52;
  const pt = (x: number, y: number): V => [ox + x * U, oy - y * U];
  const ln = (k: number) => [pt(-8, -16 + k), pt(8, 16 + k)];
  const [a, b] = ln(-7);
  const [ga, gb] = ln(2);
  const hs = hitsOf(2, 20, -7).map(([x, y]) => pt(x, y));
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Right', 'side', <span key="o" style={{ color: C.red }}>only?</span>]}>
      <svg viewBox="0 0 640 620" style={{ width: '100%', height: '100%' }}>
        <defs><clipPath id="tclip"><rect x={0} y={0} width={640} height={620} /></clipPath></defs>
        <g clipPath="url(#tclip)">
          <rect x={ox} y={0} width={640 - ox} height={620} fill="rgba(12,194,129,0.16)" />
          <line x1={0} y1={oy} x2={640} y2={oy} stroke="#9aa1b0" strokeWidth={4} />
          <line x1={ox} y1={0} x2={ox} y2={620} stroke="#9aa1b0" strokeWidth={4} />
          <line x1={ga[0]} y1={ga[1]} x2={gb[0]} y2={gb[1]} stroke="#9aa1b0" strokeWidth={7} strokeDasharray="14 12" opacity={0.55} />
          <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={LINEC} strokeWidth={12} strokeLinecap="round" />
        </g>
        <circle cx={ox} cy={oy} r={S20 * U} fill="none" stroke="#333" strokeWidth={13} />
        {hs.map((h, i) => <circle key={i} cx={h[0]} cy={h[1]} r={25} fill={GREEN} stroke="#fff" strokeWidth={7} />)}
      </svg>
    </ThumbFrame>
  );
};
