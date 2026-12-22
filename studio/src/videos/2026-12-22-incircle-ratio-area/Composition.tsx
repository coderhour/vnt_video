import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { NUNITO } from '../../lib/fonts';

export const SLUG = '2026-12-22-incircle-ratio-area';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // x
const PURP = C.violet; // y
const AMB = '#f59e0b'; // r
const RED = C.red;
const OK = C.green;
const GRAY = '#6b7280';
const PX = 980; // right panel x
const NEVER = 1e9;

type V = [number, number];
type Geo = { A: V; B: V; C: V; I: V; D: V; E: V; F: V; G: V; r: number; U: number; ox: number; oy: number };

const meet = (p: V, q: V, r: V, s: V): V => {
  const d = (p[0] - q[0]) * (r[1] - s[1]) - (p[1] - q[1]) * (r[0] - s[0]);
  const t = ((p[0] - r[0]) * (r[1] - s[1]) - (p[1] - r[1]) * (r[0] - s[0])) / d;
  return [p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])];
};
/** Right angle at C = (0,0), B = (a,0), A = (0,b). Maths coordinates, y up. */
const make = (a: number, b: number, U: number, ox: number, oy: number): Geo => {
  const c = Math.hypot(a, b);
  const r = (a + b - c) / 2;
  const A: V = [0, b], B: V = [a, 0], Cc: V = [0, 0], D: V = [r, 0], E: V = [0, r];
  const k = (b - r) / c;
  const F: V = [A[0] + k * (B[0] - A[0]), A[1] + k * (B[1] - A[1])];
  return { A, B, C: Cc, I: [r, r], D, E, F, G: meet(A, D, B, E), r, U, ox, oy };
};
const MAIN = make(20, 21, 28, 300, 760);
const VAR = make(16, 12, 34, 230, 720);
const px = (g: Geo, p: V): V => [g.ox + p[0] * g.U, g.oy - p[1] * g.U];
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a: V, b: V): V => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));
const sA = px(MAIN, MAIN.A), sB = px(MAIN, MAIN.B), sC = px(MAIN, MAIN.C), sI = px(MAIN, MAIN.I);
const DA: V = [216, 180], DB: V = [905, 650], DC: V = [150, 775];
const sD = px(MAIN, MAIN.D), sE = px(MAIN, MAIN.E), sF = px(MAIN, MAIN.F), sG = px(MAIN, MAIN.G);

// ---------- small building blocks ----------

const Win: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b = NEVER, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (1 - ease(f, b - 6, 6));
  if (o <= 0) return null;
  return <div style={{ opacity: o }}>{children}</div>;
};

const Lbl: React.FC<{ x: number; y: number; tex: string; op?: number; size?: number; color?: string; halo?: boolean }> = ({ x, y, tex, op = 1, size = 52, color = C.ink, halo }) => {
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translate(-50%, -50%)', opacity: op, whiteSpace: 'nowrap', ...(halo && { background: 'rgba(255,255,255,0.93)', borderRadius: 14, padding: '0 8px' }) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Maths row in the right panel, fades up at `start`, optionally gone from `end`. */
const R: React.FC<{ y: number; tex: string; start: number; end?: number; x?: number; size?: number; color?: string }> = ({ y, tex, start, end = NEVER, x = PX, size = 52, color = C.ink }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 6));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode; w?: number }> = ({ x, y, start, end = NEVER, color = C.ink, size = 46, children, w }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 6));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, lineHeight: 1.25, ...s, opacity: o }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color: string; title: string; children?: React.ReactNode }> = ({ x, y, w, start, end = NEVER, color, title, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, end - 6, 6));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '20px 34px', border: `6px solid ${color}`, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', ...s, opacity: o }}>
      <div style={{ fontSize: 40, fontWeight: 900, color, marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 42, fontWeight: 700, lineHeight: 1.3 }}>{children}</div>
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; w?: number; bg?: string; children: React.ReactNode }> = ({ x, y, start, color, w, bg = C.card, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: bg, border: `6px solid ${color}`, borderRadius: 30, padding: '14px 32px', fontSize: 50, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>{children}</div>
  );
};

const Seg: React.FC<{ a: V; b: V; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = GRAY, w = 6, dash, op = 1 }) => {
  if (p <= 0 || op <= 0) return null;
  const e = lerp(a, b, Math.min(1, p));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};

/** n small tick marks across segment a-b (equal-length marks). */
const Ticks: React.FC<{ a: V; b: V; n: number; color: string; op: number }> = ({ a, b, n, color, op }) => {
  if (op <= 0) return null;
  const m = lerp(a, b, 0.5);
  const u = unit(a, b);
  const nrm: V = [-u[1], u[0]];
  return (
    <g stroke={color} strokeWidth={6} strokeLinecap="round" opacity={op}>
      {Array.from({ length: n }, (_, i) => {
        const c: V = [m[0] + u[0] * (i - (n - 1) / 2) * 14, m[1] + u[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - nrm[0] * 14} y1={c[1] - nrm[1] * 14} x2={c[0] + nrm[0] * 14} y2={c[1] + nrm[1] * 14} />;
      })}
    </g>
  );
};

const Disc: React.FC<{ x: number; y: number; tex: string; color: string; op?: number; r?: number; size?: number }> = ({ x, y, tex, color, op = 1, r = 64, size = 42 }) => {
  if (op <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: C.card, border: `7px solid ${color}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: op, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const XMk: React.FC<{ x: number; y: number; size?: number; op: number }> = ({ x, y, size = 60, op }) => (
  <g stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={op}>
    <line x1={x - size / 2} y1={y - size / 2} x2={x + size / 2} y2={y + size / 2} />
    <line x1={x + size / 2} y1={y - size / 2} x2={x - size / 2} y2={y + size / 2} />
  </g>
);

const Pivot: React.FC<{ at: V; dir: V; op?: number }> = ({ at: p, dir, op = 1 }) => {
  // triangle with apex at p, base 70 px away along `dir` (unit), half-width 34
  const n: V = [-dir[1], dir[0]];
  const b: V = [p[0] + dir[0] * 64, p[1] + dir[1] * 64];
  return <polygon points={`${p.join(',')} ${b[0] + n[0] * 34},${b[1] + n[1] * 34} ${b[0] - n[0] * 34},${b[1] - n[1] * 34}`} fill={GRAY} opacity={op} />;
};

const AnsChip: React.FC<{ x: number; y: number; start: number; chime: number }> = ({ x, y, start, chime }) => {
  const f = useCurrentFrame();
  const s = ease(f, start, 10);
  return (
    <>
      <Sequence from={chime} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: OK, color: '#fff', borderRadius: 36, padding: '8px 40px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)', opacity: s, transform: `scale(${0.85 + 0.15 * s})` }}>
          <Tex tex="C\cdot 210" size={84} color="#fff" />
        </div>
      )}
    </>
  );
};

// ---------- the figure ----------

type FigProps = {
  g?: Geo; tri?: number; circ?: number; ad?: number; be?: number; cf?: number; lineOp?: number;
  D?: number; E?: number; F?: number; Gd?: number; Id?: number; letters?: number;
  hyp?: string; hypOp?: number; svg?: React.ReactNode; html?: React.ReactNode; fillOp?: number; off?: number; rightMark?: boolean;
};
const Fig: React.FC<FigProps> = ({
  g = MAIN, tri = 1, circ = 1, ad = 0, be = 0, cf = 0, lineOp = 1, D = 0, E = 0, F = 0, Gd = 0, Id = 0, letters = 1,
  hyp, hypOp = 1, svg, html, fillOp = 1, off = 1, rightMark = true,
}) => {
  const A = px(g, g.A), B = px(g, g.B), Cc = px(g, g.C), I = px(g, g.I), Dp = px(g, g.D), Ep = px(g, g.E), Fp = px(g, g.F), Gp = px(g, g.G);
  const rm = g.U > 29 ? 30 : 24;
  const tri_d = `M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`;
  const fl = unit(I, Fp), el = unit(I, Ep);
  const mid = lerp(A, B, 0.64);
  return (
    <>
      <Stage>
        {tri > 0 && <path d={tri_d} fill={C.card} opacity={fillOp * Math.min(1, tri * 2)} />}
        {circ > 0 && <circle cx={I[0]} cy={I[1]} r={g.r * g.U} fill="none" stroke={C.blue} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${I[0]} ${I[1]})`} />}
        {tri > 0 && <path d={tri_d} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} />}
        {tri > 0.9 && rightMark && <path d={`M ${Cc[0] + rm} ${Cc[1]} L ${Cc[0] + rm} ${Cc[1] - rm} L ${Cc[0]} ${Cc[1] - rm}`} fill="none" stroke={C.ink} strokeWidth={4} />}
        <Seg a={A} b={Dp} p={ad} color={GREEN} w={8} op={lineOp} />
        <Seg a={B} b={Ep} p={be} color={PURP} w={8} op={lineOp} />
        <Seg a={Cc} b={Fp} p={cf} color={AMB} w={8} op={lineOp} />
        {[[Dp, D], [Ep, E], [Fp, F]].map(([p, o], i) => (o as number) > 0 && <circle key={i} cx={(p as V)[0]} cy={(p as V)[1]} r={9} fill={C.ink} opacity={o as number} />)}
        {Id > 0 && <circle cx={I[0]} cy={I[1]} r={9} fill={GRAY} stroke="#fff" strokeWidth={3} opacity={Id} />}
        {Gd > 0 && <circle cx={Gp[0]} cy={Gp[1]} r={11} fill={RED} stroke="#fff" strokeWidth={3} opacity={Gd} />}
        {svg}
      </Stage>
      <Lbl x={A[0] + 52 * off} y={A[1] + 30} tex="A" op={letters} />
      <Lbl x={B[0] + 40 * off} y={B[1] + 40} tex="B" op={letters} />
      <Lbl x={Cc[0] - 50 * off} y={Cc[1] + 32} tex="C" op={letters} />
      <Lbl x={Dp[0] + 14} y={Dp[1] + 44} tex="D" op={D} />
      <Lbl x={Ep[0] - 50} y={Ep[1] - 4} tex="E" op={E} />
      <Lbl x={Fp[0] + fl[0] * 52 + 8 * el[0]} y={Fp[1] + fl[1] * 52} tex="F" op={F} />
      <Lbl x={Gp[0] - 46} y={Gp[1] + 22} tex="G" op={Gd} color={RED} />
      {hyp && <Lbl x={mid[0] + 62} y={mid[1] - 30} tex={hyp} op={hypOp} halo />}
      {html}
    </>
  );
};

// ---------- tangent pieces ----------

type PK = 'AE' | 'AF' | 'BD' | 'BF' | 'CD' | 'CE';
const ends = (g: Geo): Record<PK, [V, V]> => ({
  AE: [px(g, g.A), px(g, g.E)], AF: [px(g, g.A), px(g, g.F)],
  BD: [px(g, g.B), px(g, g.D)], BF: [px(g, g.B), px(g, g.F)],
  CD: [px(g, g.C), px(g, g.D)], CE: [px(g, g.C), px(g, g.E)],
});
const COL: Record<PK, string> = { AE: GREEN, AF: GREEN, BD: PURP, BF: PURP, CD: AMB, CE: AMB };
const TICKN: Record<PK, number> = { AE: 1, AF: 1, BD: 2, BF: 2, CD: 3, CE: 3 };
const OFFS: Record<PK, V> = { AE: [-56, 0], AF: [40, -38], BD: [0, 46], BF: [44, -38], CD: [0, 46], CE: [-56, 0] };
const KEYS: PK[] = ['AE', 'AF', 'BD', 'BF', 'CD', 'CE'];

/** Highlighted tangent pieces (svg) + their letter / number labels (html). */
const PieceSvg: React.FC<{ g?: Geo; draw: Partial<Record<PK, number>>; tick?: Partial<Record<PK, number>>; w?: number }> = ({ g = MAIN, draw, tick = {}, w = 14 }) => {
  const e = ends(g);
  return (
    <>
      {KEYS.map((k) => <Seg key={k} a={e[k][0]} b={e[k][1]} p={draw[k] ?? 0} color={COL[k]} w={w} op={0.9} />)}
      {KEYS.map((k) => <Ticks key={k + 't'} a={e[k][0]} b={e[k][1]} n={TICKN[k]} color={COL[k]} op={tick[k] ?? 0} />)}
    </>
  );
};
const PieceLbls: React.FC<{ g?: Geo; lab: Partial<Record<PK, { tex: string; op: number }>>; size?: number }> = ({ g = MAIN, lab, size = 54 }) => {
  const e = ends(g);
  return (
    <>
      {KEYS.map((k) => {
        const l = lab[k];
        if (!l || l.op <= 0) return null;
        const m = lerp(e[k][0], e[k][1], 0.5);
        return <Lbl key={k} x={m[0] + OFFS[k][0]} y={m[1] + OFFS[k][1]} tex={l.tex} color={COL[k]} op={l.op} size={size} halo />;
      })}
    </>
  );
};
const LET: Record<PK, string> = { AE: 'x', AF: 'x', BD: 'y', BF: 'y', CD: 'r', CE: 'r' };
const letters = (op: number | ((k: PK) => number)): Partial<Record<PK, { tex: string; op: number }>> =>
  Object.fromEntries(KEYS.map((k) => [k, { tex: LET[k], op: typeof op === 'number' ? op : op(k) }]));

const cevOn = { ad: 1, be: 1, cf: 1 };
const PinXY: React.FC<{ start: number; boxed?: number }> = ({ start, boxed }) => (
  <>
    <R x={PX} y={96} start={start} tex="x+y=29" size={56} color={C.ink} />
    {boxed !== undefined && <R x={1380} y={96} start={boxed} tex="\boxed{xy=35r}" size={56} />}
  </>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g1 = ease(f, l(0, 0.15), 26), g2 = ease(f, l(0, 0.5), 26);
  const lift = ease(f, l(1, 0.05), 30);
  const ring = pulse(f, l(0, 0.55), l(0, 0.85));
  const gC: V = lerp(lerp(sA, sF, 0.5), [1120, 330], lift);
  const pC: V = lerp(lerp(sF, sB, 0.5), [1450, 330], lift);
  const Wg = 260, Wp = 240;
  return (
    <>
      <Fig F={1} fillOp={1} svg={
        <>
          <Seg a={sA} b={sF} p={g1} color={GREEN} w={20} op={1 - lift} />
          <Seg a={sF} b={sB} p={g2} color={PURP} w={20} op={1 - lift} />
          <circle cx={sF[0]} cy={sF[1]} r={14 + 22 * ring} fill="none" stroke={RED} strokeWidth={6} opacity={ring} />
          <polygon points={`${sA} ${sB} ${sC}`} fill={C.primarySoft} opacity={ease(f, l(1, 0.3), 20) * 0.7} />
        </>
      } />
      {lift > 0 && (
        <>
          <div style={{ position: 'absolute', left: gC[0] - Wg / 2, top: gC[1] - 30, width: Wg, height: 60, borderRadius: 14, background: GREEN, opacity: lift }} />
          <div style={{ position: 'absolute', left: pC[0] - Wp / 2, top: pC[1] - 30, width: Wp, height: 60, borderRadius: 14, background: PURP, opacity: lift }} />
          <Lbl x={1296} y={330} tex="\times" size={64} op={lift} />
          <Lbl x={1612} y={330} tex="=" size={64} op={lift} />
          <Lbl x={1735} y={330} tex="\text{Area}" size={64} op={lift} />
        </>
      )}
      <Tag x={PX} y={470} start={l(1, 0.5)} size={56} color={C.primary} w={880}>true for every right triangle</Tag>
    </>
  );
};

const CH = ['105', '174', '210', '240', '420'];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; step?: number; strike?: (number | null)[]; size?: number; win?: number | null }> = ({ x, y, start, step = 8, strike = [], size = 44, win = null }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 12 }}>
      {CH.map((n, i) => {
        const s = strike[i] == null ? 0 : ease(f, strike[i] as number, 10);
        const w = i === 2 && win != null ? ease(f, win, 10) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * step, 10), position: 'relative', background: w > 0 ? 'rgba(33,196,93,0.16)' : C.card, border: `5px solid ${w > 0 ? OK : 'transparent'}`, borderRadius: 18, padding: '8px 16px', fontWeight: 800, fontSize: size, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <div style={{ opacity: 1 - 0.55 * s, display: 'flex', alignItems: 'center' }}>
              <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
              {n}
            </div>
            {s > 0 && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 8, borderRadius: 4, background: RED, transform: `scaleX(${s})`, transformOrigin: 'left' }} />}
          </div>
        );
      })}
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const hl = ease(f, l(3, 0.15), 16);
  return (
    <>
      <Fig tri={ease(f, 4, 36)} circ={ease(f, 24, 36)} hyp="29" hypOp={ease(f, l(0, 0.6), 12)}
        D={ease(f, l(1, 0.62), 8)} E={ease(f, l(1, 0.72), 8)} F={ease(f, l(1, 0.85), 8)}
        ad={ease(f, l(2, 0.25), 24)} be={ease(f, l(2, 0.45), 24)} cf={ease(f, l(2, 0.65), 24)} Gd={ease(f, l(2, 0.9), 8)}
        svg={
          <>
            <Seg a={sC} b={sG} p={hl} color={OK} w={14} />
            <Seg a={sG} b={sF} p={ease(f, l(3, 0.3), 16)} color={PURP} w={14} />
          </>
        } />
      <div style={{ position: 'absolute', left: PX, top: 90, width: 900, background: C.card, borderRadius: 32, padding: '22px 34px', boxShadow: '0 10px 40px rgba(30,40,80,0.08)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 36, fontWeight: 900, color: C.primary, marginBottom: 4 }}>Question</div>
        <div style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.3 }}>
          Right triangle ABC has ∠C = 90° and AB = 29. The incircle touches BC, CA, AB at D, E, F. AD, BE, CF meet at G, and CG : GF = 29 : 35. What is the area?
        </div>
      </div>
      <Tag x={PX} y={500} start={l(3, 0.35)} size={54} w={900}>
        <span style={{ color: OK }}>CG</span> : <span style={{ color: PURP }}>GF</span> = 29 : 35
      </Tag>
      <ChoiceRow x={PX - 30} y={640} start={l(4, 0.55)} step={14} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig D={1} E={1} F={1} {...cevOn} Gd={1} hyp="29" />
      <Chip x={PX} y={110} start={l(0, 0.05)} color={C.primary}><Mark on={l(0, 0.45)}>AB = 29</Mark></Chip>
      <Chip x={PX} y={250} start={l(0, 0.3)} color={C.primary}><Mark on={l(0, 0.7)}>CG : GF = 29 : 35</Mark></Chip>
      <Win a={l(1, 0.1)}>
        <Chip x={PX} y={430} start={l(1, 0.1)} color={GRAY} bg="#eef0f5">legs ?</Chip>
        <Chip x={1280} y={430} start={l(1, 0.25)} color={GRAY} bg="#eef0f5">radius ?</Chip>
      </Win>
      <Chip x={PX} y={600} start={l(1, 0.6)} color={RED} w={500}>
        <Tex tex="\text{Area}=\;?" size={72} color={RED} />
      </Chip>
    </>
  );
};
const Mark: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return (
    <span style={{ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px' }}>{children}</span>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig D={1} E={1} F={1} {...cevOn} Gd={1} hyp="29" />
      <div style={{ position: 'absolute', left: PX, top: 110, background: C.card, border: `7px solid ${RED}`, borderRadius: 32, padding: '10px 40px', ...fadeUp(f, 6) }}>
        <Tex tex="\text{Area}=\;?" size={96} color={RED} />
      </div>
      <ChoiceRow x={PX - 30} y={770} start={8} step={3} />
      <Countdown scene={scene} seconds={5} x={1420} y={550} tick={TICK} />
    </>
  );
};

const Pieces: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const m = 28;
  const sq = ease(f, l(2, 0.45), 14);
  const lab = letters((k) => {
    if (k === 'AE' || k === 'AF') return ease(f, l(1, 0.3), 10);
    if (k === 'BD' || k === 'BF') return ease(f, l(1, 0.75), 10);
    return ease(f, l(2, 0.55), 10);
  });
  const draw: Partial<Record<PK, number>> = {
    AE: ease(f, l(0, 0.25), 14) * (1 - 0.5 * ease(f, l(1, 0.1), 10)), AF: ease(f, l(0, 0.4), 14) * (1 - 0.5 * ease(f, l(1, 0.1), 10)),
    BD: ease(f, l(1, 0.5), 14) * 0.6, BF: ease(f, l(1, 0.6), 14) * 0.6,
    CD: ease(f, l(2, 0.4), 14) * 0.6, CE: ease(f, l(2, 0.5), 14) * 0.6,
  };
  const tick: Partial<Record<PK, number>> = { AE: ease(f, l(0, 0.45), 8), AF: ease(f, l(0, 0.5), 8), BD: ease(f, l(1, 0.55), 8), BF: ease(f, l(1, 0.65), 8), CD: ease(f, l(2, 0.45), 8), CE: ease(f, l(2, 0.5), 8) };
  return (
    <>
      <Fig D={1} E={1} F={1} {...cevOn} lineOp={0.3} Gd={0.5} Id={ease(f, l(2, 0.2), 8)} hyp="29" hypOp={ease(f, l(3, 0.3), 10)}
        svg={
          <>
            <polygon points={`${sC} ${sD} ${sI} ${sE}`} fill={C.primarySoft} opacity={sq} />
            <Seg a={sI} b={sD} p={ease(f, l(2, 0.2), 14)} color={C.blue} w={5} dash="10 8" />
            <Seg a={sI} b={sE} p={ease(f, l(2, 0.3), 14)} color={C.blue} w={5} dash="10 8" />
            <g fill="none" stroke={C.ink} strokeWidth={4} opacity={sq}>
              <path d={`M ${sD[0] - m} ${sD[1]} L ${sD[0] - m} ${sD[1] - m} L ${sD[0]} ${sD[1] - m}`} />
              <path d={`M ${sE[0]} ${sE[1] + m} L ${sE[0] + m} ${sE[1] + m} L ${sE[0] + m} ${sE[1]}`} />
              <path d={`M ${sI[0]} ${sI[1] + m} L ${sI[0] - m} ${sI[1] + m} L ${sI[0] - m} ${sI[1]}`} />
            </g>
            <PieceSvg draw={draw} tick={tick} />
          </>
        }
        html={
          <>
            <PieceLbls lab={lab} />
            <Lbl x={sI[0] + 62} y={sI[1] - 36} tex="\text{center}" size={40} color={GRAY} op={ease(f, l(2, 0.3), 10)} />
          </>
        } />
      <Tag x={PX} y={230} start={l(0, 0.1)} size={50} w={900}>Two tangents from one corner are equal</Tag>
      <R y={370} start={l(1, 0.3)} tex="AE=AF=x" color={GREEN} />
      <R y={470} start={l(1, 0.75)} tex="BD=BF=y" color={PURP} />
      <R y={570} start={l(2, 0.55)} tex="CD=CE=r" color={AMB} />
      <R y={96} start={l(3, 0.2)} tex="x+y=29" size={64} />
    </>
  );
};

const Weights: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const dA = DA, dB = DB, dC = DC;
  const s0 = ease(f, l(0, 0.1), 12) * (1 - ease(f, l(1, 0) - 6, 8));
  const nF = unit(sF, sI);
  const piv = ease(f, l(2, 0.05), 10);
  const glow = pulse(f, l(3, 0.6), l(3, 0.95));
  return (
    <>
      <Fig D={1} E={1} F={1} {...cevOn} lineOp={0.3 + 0.7 * glow} Gd={ease(f, l(3, 0.8), 10)} hyp="29"
        svg={
          <>
            <Seg a={sA} b={sB} p={piv} color={GRAY} w={14} op={0.5} />
            <Pivot at={sF} dir={nF} op={piv} />
            <PieceSvg draw={{}} />
          </>
        }
        html={
          <>
            <PieceLbls lab={letters(1)} />
            <Disc x={dA[0]} y={dA[1]} tex="\dfrac1x" color={GREEN} op={ease(f, l(1, 0.25), 10)} />
            <Disc x={dB[0]} y={dB[1]} tex="\dfrac1y" color={PURP} op={ease(f, l(1, 0.65), 10)} />
            <Disc x={dC[0]} y={dC[1]} tex="\dfrac1r" color={AMB} op={ease(f, l(3, 0.1), 10)} />
          </>
        } />
      <Stage>
        <g opacity={s0}>
          <line x1={1000} y1={340} x2={1500} y2={340} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
          <polygon points="1250,344 1212,404 1288,404" fill={GRAY} />
          <rect x={1105} y={240} width={90} height={96} rx={10} fill={C.primarySoft} stroke={GREEN} strokeWidth={6} />
          <rect x={1425} y={286} width={50} height={50} rx={8} fill={C.violetSoft} stroke={PURP} strokeWidth={6} />
        </g>
      </Stage>
      <Lbl x={1150} y={288} tex="2" size={48} op={s0} />
      <Lbl x={1450} y={311} tex="1" size={40} op={s0} />
      <Lbl x={1250} y={470} tex="2\times1=1\times2" size={56} op={s0} />
      <Lbl x={1250} y={185} tex="\text{weight}\times\text{distance}" size={52} op={s0} />
      <R y={96} start={l(1, 0)} tex="x+y=29" size={56} />
      <R y={200} start={l(2, 0.35)} tex="\dfrac1x\cdot x=1" />
      <R y={350} start={l(2, 0.55)} tex="\dfrac1y\cdot y=1" />
      <Tag x={1400} y={260} start={l(2, 0.75)} size={50} color={OK} w={480}>✓ balanced</Tag>
      <R y={520} start={l(3, 0.35)} tex="D:\;\dfrac1y\cdot y=\dfrac1r\cdot r" size={50} />
      <R y={670} start={l(3, 0.55)} tex="E:\;\dfrac1x\cdot x=\dfrac1r\cdot r" size={50} />
      <Tag x={1380} y={96} start={l(3, 0.8)} size={44} color={RED} w={520}>all three lines meet at G</Tag>
    </>
  );
};

const Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const dA0 = DA, dB0 = DB, dC = DC;
  const mv = ease(f, l(0, 0.2), 40);
  const pill = ease(f, l(0, 0.8), 12);
  const dA = lerp(dA0, [740, 380], mv), dB = lerp(dB0, [850, 380], mv);
  const beam = ease(f, l(1, 0.1), 14);
  const dir = unit(sC, sF);
  const nrm: V = [Math.abs(dir[1]), Math.abs(dir[0])];
  return (
    <>
      <Fig D={1} E={1} F={1} {...cevOn} lineOp={0.25} Gd={1} hyp="29"
        svg={
          <>
            <Seg a={sC} b={sF} p={beam} color={AMB} w={16} />
            <Pivot at={[sG[0] + nrm[0] * 24, sG[1] + nrm[1] * 24]} dir={nrm} op={beam} />
            <PieceSvg draw={{}} />
          </>
        }
        html={
          <>
            <PieceLbls lab={letters(1)} />
            <Disc x={dC[0]} y={dC[1]} tex="\dfrac1r" color={AMB} r={beam > 0.5 ? 72 : 64} size={beam > 0.5 ? 48 : 42} />
            {mv < 1 || pill < 1 ? (
              <>
                <Disc x={dA[0]} y={dA[1]} tex="\dfrac1x" color={GREEN} op={1 - pill} />
                <Disc x={dB[0]} y={dB[1]} tex="\dfrac1y" color={PURP} op={1 - pill} />
              </>
            ) : null}
            {pill > 0 && (
              <div style={{ position: 'absolute', left: 676, top: 296, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 26, padding: '6px 22px', opacity: pill }}>
                <Tex tex="\dfrac1x+\dfrac1y" size={50} />
              </div>
            )}
          </>
        } />
      <PinXY start={0} />
      <Tag x={PX} y={175} start={l(1, 0.45)} size={44} color={GRAY} w={900}>G is the balance point of C F</Tag>
      <R y={235} start={l(2, 0.2)} tex="\dfrac{CG}{GF}=\dfrac{\frac1x+\frac1y}{\frac1r}" size={54} />
      <R y={450} start={l(3, 0.05)} tex="\dfrac1x+\dfrac1y=\dfrac{x+y}{xy}" size={50} />
      <R y={600} start={l(3, 0.5)} end={l(4, 0.3)} tex="\dfrac{CG}{GF}=\dfrac{r(x+y)}{xy}" size={50} />
      <R y={600} start={l(4, 0.35)} end={l(5, 0.0)} tex="\dfrac{CG}{GF}=\dfrac{29r}{xy}" size={50} />
      <R y={600} start={l(5, 0.1)} tex="\dfrac{29r}{xy}=\dfrac{29}{35}" size={50} />
      <R y={745} start={l(5, 0.7)} tex="\boxed{xy=35r}" size={64} color={C.ink} />
    </>
  );
};

const Pyth: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const lab = letters((k) => (k === 'AE' || k === 'CE' || k === 'CD' || k === 'BD' ? 0 : 1));
  const o = ease(f, l(0, 0.5), 10);
  return (
    <>
      <Fig D={1} E={1} F={1} {...cevOn} lineOp={0.25} Gd={1} hyp="29" svg={<PieceSvg draw={{}} />}
        html={
          <>
            <PieceLbls lab={lab} />
            <Lbl x={sC[0] - 90} y={sC[1] - 294} tex="r+x" size={54} color={C.ink} op={o} halo />
            <Lbl x={sC[0] + 340} y={sC[1] + 52} tex="r+y" size={54} color={C.ink} op={o} halo />
          </>
        } />
      <PinXY start={0} boxed={0} />
      <R y={190} start={l(1, 0.35)} tex="(r+x)^2+(r+y)^2=(x+y)^2" size={52} />
      <R y={290} start={l(2, 0.1)} tex={`2r^2+2rx+2ry+\\color{${RED}}{\\cancel{x^2}}+\\color{${RED}}{\\cancel{y^2}}`} size={50} />
      <R y={370} start={l(2, 0.3)} tex={`=\\color{${RED}}{\\cancel{x^2}}+2xy+\\color{${RED}}{\\cancel{y^2}}`} size={50} />
      <R y={470} start={l(2, 0.65)} tex="r^2+rx+ry=xy" size={52} />
      <R y={590} start={l(3, 0.1)} tex="r^2+r(x+y)=xy" size={52} />
      <R y={715} start={l(3, 0.5)} tex="\boxed{r^2+29r=xy}" size={64} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const isR6 = f >= l(1, 0.78);
  const isXY = f >= l(2, 0.82);
  const legs = ease(f, l(3, 0.55), 10);
  const lab = letters((k) => {
    if (k === 'AE' || k === 'CE' || k === 'CD' || k === 'BD') return 1 - legs;
    return 1;
  });
  const num: Partial<Record<PK, { tex: string; op: number }>> = {};
  KEYS.forEach((k) => {
    const v = LET[k] === 'r' ? (isR6 ? '6' : 'r') : LET[k] === 'x' ? (isXY ? '15' : 'x') : isXY ? '14' : 'y';
    num[k] = { tex: v, op: lab[k]!.op };
  });
  const ans = l(5, 0.8);
  const chime = scene.lines[5].from + scene.lines[5].frames - 6;
  return (
    <>
      <Fig D={1} E={1} F={1} {...cevOn} lineOp={0.25} Gd={1} hyp="29" svg={<PieceSvg draw={{}} />}
        html={
          <>
            <PieceLbls lab={num} />
            <Lbl x={sC[0] - 90} y={sC[1] - 294} tex="21" size={58} op={legs} halo />
            <Lbl x={sC[0] + 340} y={sC[1] + 52} tex="20" size={58} op={legs} halo />
          </>
        } />
      <R y={110} start={l(0, 0.3)} end={l(2, 0)} tex="35r=r^2+29r" size={56} />
      <R y={240} start={l(1, 0.2)} end={l(2, 0)} tex="35=r+29" size={56} />
      <R y={360} start={l(1, 0.7)} end={l(2, 0)} tex="r=6" size={72} color={AMB} />
      <R y={110} start={l(2, 0.1)} end={l(3, 0)} tex="x+y=29" size={56} />
      <R y={230} start={l(2, 0.2)} end={l(3, 0)} tex="xy=210" size={56} />
      <R y={370} start={l(2, 0.75)} end={l(3, 0)} tex="x=15,\;y=14" size={64} color={C.ink} />
      <R y={110} start={l(3, 0.15)} end={l(5, 0)} tex="6+15=21" size={56} />
      <R x={1420} y={110} start={l(3, 0.6)} end={l(5, 0)} tex="6+14=20" size={56} />
      <R y={300} start={l(4, 0.15)} end={l(5, 0)} tex="20^2+21^2=400+441=841" size={52} />
      <R y={420} start={l(4, 0.7)} end={l(5, 0)} tex={`841=29^2\\;\\color{${OK}}\\checkmark`} size={56} />
      <R y={190} start={l(5, 0.2)} tex="\dfrac{20\times21}{2}=210" size={64} />
      <AnsChip x={PX} y={430} start={ans} chime={chime} />
      <Confetti x={1300} y={420} start={ans} seed={5} />
    </>
  );
};

// ---- solution 2 ----

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const A2: V = [sB[0], sA[1]]; // top right corner of the rectangle
  const rx = sD[0], ry = sE[1]; // cell borders
  const rect = ease(f, l(1, 0.3), 20) * (1 - ease(f, l(3, 0.05), 8)) + ease(f, l(5, 0.05), 10) * (1 - ease(f, l(6, 0.1), 8));
  const split = ease(f, l(2, 0.15), 14);
  const cellFade = (o: number) => 1 - ease(f, l(5, 0.45), 14) * (1 - o);
  const xyHi = ease(f, l(5, 0.55), 12);
  const slices = ease(f, l(3, 0.3), 16) * (1 - ease(f, l(5, 0.0), 8));
  const lblPos = (x0: number, y0: number, x1: number, y1: number): V => [(x0 + x1) / 2, (y0 + y1) / 2];
  const c1 = lblPos(sC[0], ry, rx, sC[1]), c2 = lblPos(rx, ry, sB[0], sC[1]), c3 = lblPos(sC[0], sA[1], rx, ry), c4 = lblPos(rx, sA[1], sB[0], ry);
  const wMix = ease(f, l(0, 0.3), 10);
  const area1 = l(5, 0.0);
  const barG = 250, barP = 230;
  return (
    <>
      <Fig D={1} E={1} F={1} Id={1} lineOp={0.25} {...cevOn} Gd={0}
        svg={
          <>
            <polygon points={`${sA} ${sB} ${A2}`} fill="rgba(123,97,255,0.10)" stroke={GRAY} strokeWidth={5} strokeDasharray="12 8" opacity={rect} />
            <rect x={sC[0]} y={sA[1]} width={sB[0] - sC[0]} height={sC[1] - sA[1]} fill="none" stroke={GRAY} strokeWidth={5} opacity={rect} />
            <g opacity={rect * split}>
              <rect x={sC[0]} y={ry} width={rx - sC[0]} height={sC[1] - ry} fill="rgba(245,158,11,0.22)" opacity={cellFade(0.12)} />
              <rect x={rx} y={ry} width={sB[0] - rx} height={sC[1] - ry} fill="rgba(123,97,255,0.2)" opacity={cellFade(0.12)} />
              <rect x={sC[0]} y={sA[1]} width={rx - sC[0]} height={ry - sA[1]} fill="rgba(12,194,129,0.22)" opacity={cellFade(0.12)} />
              <rect x={rx} y={sA[1]} width={sB[0] - rx} height={ry - sA[1]} fill={`rgba(33,196,93,${0.18 + 0.2 * xyHi})`} stroke={OK} strokeWidth={6 * xyHi} />
              <line x1={rx} y1={sA[1]} x2={rx} y2={sC[1]} stroke={GRAY} strokeWidth={4} />
              <line x1={sC[0]} y1={ry} x2={sB[0]} y2={ry} stroke={GRAY} strokeWidth={4} />
            </g>
            <g opacity={slices}>
              <polygon points={`${sI} ${sA} ${sB}`} fill="rgba(12,194,129,0.16)" />
              <polygon points={`${sI} ${sB} ${sC}`} fill="rgba(123,97,255,0.14)" />
              <polygon points={`${sI} ${sC} ${sA}`} fill="rgba(245,158,11,0.16)" />
              <Seg a={sI} b={sD} color={AMB} w={7} />
              <Seg a={sI} b={sE} color={AMB} w={7} />
              <Seg a={sI} b={sF} color={AMB} w={7} />
            </g>
          </>
        }
        html={
          <>
            <PieceLbls lab={letters(1 - 0.6 * rect)} size={48} />
            <Lbl x={c1[0]} y={c1[1]} tex="r^2" size={52} op={rect * split * cellFade(0)} />
            <Lbl x={c2[0]} y={c2[1]} tex="ry" size={52} op={rect * split * cellFade(0)} />
            <Lbl x={c3[0]} y={c3[1]} tex="rx" size={52} op={rect * split * cellFade(0)} />
            <Lbl x={690} y={300} tex="xy" size={72} color={OK} op={rect * split} />
            <Lbl x={sI[0] + 38} y={sI[1] + 80} tex="r" size={48} color={AMB} op={slices} />
            <Lbl x={sI[0] - 82} y={sI[1] - 32} tex="r" size={48} color={AMB} op={slices} />
            <Lbl x={sI[0] + 52} y={sI[1] - 62} tex="r" size={48} color={AMB} op={slices} />
          </>
        } />
      {/* L0: the opening fact comes back */}
      <Win a={l(0, 0.05)} b={l(1, 0.05)}>
        <div style={{ position: 'absolute', left: PX, top: 230, width: barG, height: 60, borderRadius: 14, background: GREEN, opacity: wMix }} />
        <Lbl x={PX + barG + 50} y={260} tex="\times" size={64} />
        <div style={{ position: 'absolute', left: PX + barG + 100, top: 230, width: barP, height: 60, borderRadius: 14, background: PURP }} />
        <Lbl x={PX + barG + barP + 150} y={260} tex="=" size={64} />
        <Lbl x={PX + barG + barP + 290} y={260} tex="\text{Area}" size={64} />
        <R y={340} start={l(0, 0.5)} tex="x\cdot y=\text{Area}\;?" size={64} />
      </Win>
      <R y={96} start={l(1, 0.5)} end={l(5, 0)} tex="2\cdot\text{Area}=(r+x)(r+y)" size={52} />
      <R y={206} start={l(2, 0.55)} end={l(5, 0)} tex="2\cdot\text{Area}=r^2+rx+ry+xy" size={52} />
      <R y={320} start={l(3, 0.25)} end={l(5, 0)} tex="\text{Area}=r\times\text{half perimeter}" size={52} />
      <R x={950} y={440} start={l(4, 0.1)} end={l(5, 0)} tex="\dfrac{(r+x)+(r+y)+(x+y)}{2}=r+x+y" size={42} />
      <R y={600} start={l(4, 0.6)} end={l(5, 0)} tex="\text{Area}=r^2+rx+ry" size={52} />
      <R y={330} start={area1 + 10} end={l(6, 0)} tex="2\cdot\text{Area}-\text{Area}=xy" size={52} />
      <R y={96} start={l(5, 0.6)} tex="\boxed{\text{Area}=xy}" size={72} color={OK} />
      <R y={255} start={l(6, 0.15)} tex="\text{Area}=xy=35r" size={56} />
      <R y={375} start={l(7, 0.05)} end={l(8, 0)} tex="\text{Area}=r(r+29)" size={56} />
      <R y={470} start={l(7, 0.3)} end={l(8, 0)} tex="35=r+29" size={56} />
      <R y={580} start={l(7, 0.55)} end={l(8, 0)} tex="r=6" size={56} color={AMB} />
      <R y={690} start={l(7, 0.75)} end={l(8, 0)} tex={`35\\times6=210\\;\\color{${OK}}\\checkmark`} size={64} />
      <Win a={l(8, 0.1)}>
        <Chip x={PX} y={430} start={l(8, 0.1)} color={C.primary} w={880}>Only the area asked?<br />Skip the legs.</Chip>
      </Win>
    </>
  );
};

// ---- traps ----

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const t1 = l(0, 0), t2 = l(1, 0), t3 = l(2, 0), t4 = l(3, 0);
  const num: Partial<Record<PK, { tex: string; op: number }>> = {
    AE: { tex: '6', op: 0 }, CE: { tex: '6', op: 0 }, CD: { tex: '6', op: 0 }, BD: { tex: '6', op: 0 },
    AF: { tex: '15', op: 1 }, BF: { tex: '14', op: 1 },
  };
  const isD = f >= t4 - 4;
  const lab: Partial<Record<PK, { tex: string; op: number }>> = isD ? {} : num;
  const Card2: React.FC<{ a: number; b: number; title: string; children: React.ReactNode }> = ({ a, b, title, children }) => (
    <Win a={a} b={b}>
      <div style={{ position: 'absolute', left: PX, top: 90, fontSize: 46, fontWeight: 900, color: RED, background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '6px 28px' }}>{title}</div>
      {children}
    </Win>
  );
  return (
    <>
      <Fig D={1} E={1} F={1} {...cevOn} lineOp={0.25} Gd={1} hyp="29"
        svg={<PieceSvg draw={{}} />}
        html={
          <>
            <PieceLbls lab={lab} />
            <Lbl x={sC[0] - 90} y={sC[1] - 294} tex={isD ? 'b' : '21'} size={58} op={1} halo />
            <Lbl x={sC[0] + 340} y={sC[1] + 52} tex={isD ? 'a' : '20'} size={58} op={1} halo />
          </>
        } />
      <Card2 a={t1} b={t2} title="Trap A · 105">
        <R y={240} start={t1 + 40} tex={`\\dfrac{xy}{2}=\\dfrac{210}{2}=105\\;\\color{${RED}}\\times`} size={56} />
        <R y={420} start={t1 + 110} tex={`\\text{Area}=xy=210\\;\\color{${OK}}\\checkmark`} size={56} />
      </Card2>
      <Card2 a={t2} b={t3} title="Trap B · 174">
        <R y={240} start={t2 + 40} tex={`6\\times29=174\\;\\color{${RED}}\\times`} size={56} />
        <R y={380} start={t2 + 110} tex="\dfrac{20+21+29}{2}=35" size={52} />
        <R y={540} start={t2 + 150} tex={`6\\times35=210\\;\\color{${OK}}\\checkmark`} size={56} />
      </Card2>
      <Card2 a={t3} b={t4} title="Trap E · 420">
        <R y={240} start={t3 + 40} tex={`20\\times21=420\\;\\color{${RED}}\\times`} size={56} />
        <R y={380} start={t3 + 120} tex={`\\dfrac{20\\times21}{2}=210\\;\\color{${OK}}\\checkmark`} size={56} />
      </Card2>
      <Win a={t4}>
        <div style={{ position: 'absolute', left: PX, top: 90, fontSize: 46, fontWeight: 900, color: RED, background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '6px 28px' }}>Trap D · 240</div>
        <R y={230} start={t4 + 10} tex="a^2+b^2=841" size={56} />
        <R y={350} start={l(4, 0.1)} tex="(a-b)^2\ge0\;\Rightarrow\;2ab\le841" size={52} />
        <R y={480} start={l(5, 0.1)} tex="\text{Area}=\dfrac{ab}{2}\le\dfrac{841}{4}=210\tfrac14" size={52} />
      </Win>
      <ChoiceRow x={PX - 30} y={750} start={t1} step={0} strike={[t1 + 120, t2 + 200, null, l(5, 0.7), t3 + 200]} />
    </>
  );
};

// ---- variant ----

const VPX = 900;
const vsA = px(VAR, VAR.A), vsB = px(VAR, VAR.B), vsC = px(VAR, VAR.C);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig g={VAR} tri={ease(f, 6, 30)} circ={ease(f, 20, 30)} hyp="20" hypOp={ease(f, 40, 10)}
        D={ease(f, l(0, 0.25), 8)} E={ease(f, l(0, 0.3), 8)} F={ease(f, l(0, 0.35), 8)}
        ad={ease(f, l(0, 0.5), 22)} be={ease(f, l(0, 0.58), 22)} cf={ease(f, l(0, 0.66), 22)} Gd={ease(f, l(0, 0.85), 8)} />
      <Card x={VPX} y={120} w={980} start={6} color={C.violet} title="Your turn">
        Right triangle ABC, ∠C = 90°, AB = 20. The incircle touches the sides at D, E, F; AD, BE, CF meet at G, and CG : GF = 5 : 6. Area = ?
      </Card>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig g={VAR} D={1} E={1} F={1} {...cevOn} Gd={1} hyp="20" />
      <div style={{ position: 'absolute', left: VPX, top: 120, background: C.card, border: `7px solid ${RED}`, borderRadius: 32, padding: '10px 40px', ...fadeUp(f, 6) }}>
        <Tex tex="\text{Area}=\;?" size={96} color={RED} />
      </div>
      <Countdown scene={scene} seconds={5} x={1400} y={620} tick={TICK} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const done = ease(f, l(2, 0.55), 10);
  return (
    <>
      <Fig g={VAR} D={1} E={1} F={1} {...cevOn} Gd={1} hyp="20"
        html={
          <>
            <Lbl x={vsC[0] - 120} y={(vsA[1] + vsC[1]) / 2} tex="12" size={56} op={done} halo />
            <Lbl x={(vsB[0] + vsC[0]) / 2} y={vsC[1] + 56} tex="16" size={56} op={done} halo />
          </>
        } />
      <R x={VPX} y={96} start={l(0, 0.1)} end={l(2, 0)} tex="\dfrac{CG}{GF}=\dfrac{20r}{xy}" size={56} />
      <R x={VPX} y={270} start={l(0, 0.55)} end={l(2, 0)} tex="\dfrac56=\dfrac{20}{24}" size={56} />
      <R x={VPX} y={440} start={l(1, 0.1)} end={l(2, 0)} tex="xy=24r" size={56} />
      <R x={VPX} y={560} start={l(1, 0.5)} end={l(2, 0)} tex="\text{Area}=xy=r(r+20)" size={56} />
      <R x={VPX} y={140} start={l(2, 0.1)} tex="24=r+20\;\Rightarrow\;r=4" size={56} />
      <R x={VPX} y={270} start={l(2, 0.4)} tex="\text{Area}=24\times4=96" size={60} color={OK} />
      <R x={VPX} y={400} start={l(2, 0.6)} tex={`\\dfrac{12\\times16}{2}=96\\;\\color{${OK}}\\checkmark`} size={56} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const dA = DA, dB = DB, dC = DC;
  const hi = ease(f, l(1, 0.1), 12);
  return (
    <>
      <Fig D={1} E={1} F={1} {...cevOn} lineOp={0.4} Gd={1} hyp="29"
        svg={<PieceSvg draw={{ AF: hi * 0.9, BF: hi * 0.9 }} />}
        html={
          <>
            <PieceLbls lab={letters((k) => (k === 'AF' || k === 'BF' ? 1 : 0.5))} />
            <Disc x={dA[0]} y={dA[1]} tex="\dfrac1x" color={GREEN} op={1} />
            <Disc x={dB[0]} y={dB[1]} tex="\dfrac1y" color={PURP} op={1} />
            <Disc x={dC[0]} y={dC[1]} tex="\dfrac1r" color={AMB} op={1} />
          </>
        } />
      <Chip x={PX} y={190} w={880} start={l(0, 0.1)} color={C.primary}>Equal tangent pieces → weights → ratio</Chip>
      <Chip x={PX} y={380} w={880} start={l(1, 0.3)} color={OK}>
        Right triangle: Area = <span style={{ color: GREEN }}>x</span> · <span style={{ color: PURP }}>y</span>
      </Chip>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={11} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-pieces': Pieces,
  'sol1-weights': Weights,
  'sol1-ratio': Ratio,
  'sol1-pyth': Pyth,
  'sol1-solve': Solve,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): triangle, incircle, cevians meeting at G, CG green "29", GF purple "35", "?" weight blocks at A, B, C. No answer.
export const Thumb: React.FC = () => {
  const g: Geo = { ...MAIN, U: 23, ox: 150, oy: 580 };
  const [A, B, Cc, I, D, E, Fp, G] = [g.A, g.B, g.C, g.I, g.D, g.E, g.F, g.G].map((p) => px(g, p));
  const blk = (c: V, col: string) => (
    <g>
      <rect x={c[0] - 40} y={c[1] - 40} width={80} height={80} rx={14} fill={C.card} stroke={col} strokeWidth={8} />
      <text x={c[0]} y={c[1] + 3} fontFamily={NUNITO} fontWeight={900} fontSize={62} textAnchor="middle" dominantBaseline="central" fill={col}>?</text>
    </g>
  );
  const lab = (p: V, t: string, col: string) => (
    <text x={p[0]} y={p[1]} fontFamily={NUNITO} fontWeight={900} fontSize={60} textAnchor="middle" dominantBaseline="central" fill={col} paintOrder="stroke" stroke={C.bg} strokeWidth={10}>{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Weigh the', <span style={{ color: RED }}>Corners?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <circle cx={I[0]} cy={I[1]} r={g.r * g.U} fill="none" stroke={C.blue} strokeWidth={6} />
        <line x1={A[0]} y1={A[1]} x2={D[0]} y2={D[1]} stroke={GRAY} strokeWidth={6} strokeLinecap="round" />
        <line x1={B[0]} y1={B[1]} x2={E[0]} y2={E[1]} stroke={GRAY} strokeWidth={6} strokeLinecap="round" />
        <line x1={Cc[0]} y1={Cc[1]} x2={G[0]} y2={G[1]} stroke={OK} strokeWidth={11} strokeLinecap="round" />
        <line x1={G[0]} y1={G[1]} x2={Fp[0]} y2={Fp[1]} stroke={PURP} strokeWidth={11} strokeLinecap="round" />
        <circle cx={G[0]} cy={G[1]} r={11} fill={RED} stroke="#fff" strokeWidth={3} />
        {lab([G[0] - 50, G[1] + 40], '29', OK)}
        {lab([Fp[0] - 40, Fp[1] + 56], '35', PURP)}
        {blk([A[0] + 78, A[1] + 18], GREEN)}
        {blk([B[0] - 10, B[1] - 100], PURP)}
        {blk([Cc[0] - 56, Cc[1] - 40], AMB)}
      </svg>
    </ThumbFrame>
  );
};
