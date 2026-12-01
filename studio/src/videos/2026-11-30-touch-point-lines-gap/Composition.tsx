import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { Confetti, Text } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { NUNITO } from '../../lib/fonts';

export const SLUG = '2026-11-30-touch-point-lines-gap';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // AD, tangent from A
const PURP = C.violet; // BE, tangent from B
const AMB = '#f59e0b'; // CF, tangent from C
const RED = C.red;
const GRAY = '#6b7280';
const PX = 720; // right panel x

type V = [number, number];
type Geo = { A: V; B: V; C: V; I: V; D: V; E: V; F: V; G: V; r: number; U: number; ox: number; oy: number; a: number; b: number };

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
  return { A, B, C: Cc, I: [r, r], D, E, F, G: meet(A, D, B, E), r, U, ox, oy, a, b };
};
const MAIN = make(8, 15, 43, 160, 775);
const VAR = make(3, 4, 150, 200, 770);
const px = (g: Geo, p: V): V => [g.ox + p[0] * g.U, g.oy - p[1] * g.U];
const P = (x: number, y: number): V => px(MAIN, [x, y]);
const lerp = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const unit = (a: V, b: V): V => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));
const NEVER = 1e9;

/** Frame of a phrase inside a line (by character position in the caption). */
const cue = (scene: Scene, i: number, phrase: string, off = 0) => {
  const cap = scene.lines[i].caption.toLowerCase();
  const k = cap.indexOf(phrase.toLowerCase());
  return at(scene, i, Math.max(0, k < 0 ? 0 : k / cap.length) * 0.97) + off;
};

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

/** Maths row in the right panel, fades up at `start`. */
const R: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; op?: number }> = ({ y, tex, start, x = PX, size = 52, color = C.ink, op = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * op }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; children: React.ReactNode; w?: number }> = ({ x, y, start, color = C.ink, size = 46, children, w }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, lineHeight: 1.25, ...fadeUp(f, start) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; start: number; color: string; title: string; children?: React.ReactNode }> = ({ x, y, w, start, color, title, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: '22px 34px', border: `6px solid ${color}`, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>
      <div style={{ fontSize: 42, fontWeight: 900, color, marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.3 }}>{children}</div>
    </div>
  );
};

const Seg: React.FC<{ a: V; b: V; p?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, p = 1, color = GRAY, w = 6, dash, op = 1 }) => {
  if (p <= 0 || op <= 0) return null;
  const e = lerp(a, b, Math.min(1, p));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op} />;
};

const Disc: React.FC<{ x: number; y: number; tex: string; color: string; op?: number; r?: number; size?: number }> = ({ x, y, tex, color, op = 1, r = 60, size = 46 }) => {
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

// ---------- the figure ----------

type FigProps = {
  g: Geo; tri?: number; circ?: number; ad?: number; be?: number; cf?: number; lineOp?: number;
  D?: number; E?: number; F?: number; Gd?: number; Id?: number; letters?: number; off?: number;
  sides?: [string, string, string]; sidesOp?: number; axes?: number; svg?: React.ReactNode; html?: React.ReactNode;
  fillOp?: number; hideD?: boolean;
};
const Fig: React.FC<FigProps> = ({
  g, tri = 1, circ = 1, ad = 0, be = 0, cf = 0, lineOp = 1, D = 0, E = 0, F = 0, Gd = 0, Id = 0, letters, off = 1,
  sides, sidesOp = 1, axes = 0, svg, html, fillOp = 1, hideD,
}) => {
  const f = useCurrentFrame();
  const A = px(g, g.A), B = px(g, g.B), Cc = px(g, g.C), I = px(g, g.I), Dp = px(g, g.D), Ep = px(g, g.E), Fp = px(g, g.F), Gp = px(g, g.G);
  const lop = letters ?? ease(f, 0, 10) * Math.min(1, tri * 3);
  const dl = unit(I, Dp), el = unit(I, Ep), fl = unit(I, Fp);
  const rm = g.U > 100 ? 40 : 28;
  const bcM = px(g, [g === MAIN ? 6.2 : 2.2, 0]), caM = px(g, [0, g.b / 2]), abM = g === MAIN ? px(g, [g.a / 2, g.b / 2]) : px(g, [0.9, 2.8]);
  const sp: V[] = [[bcM[0], bcM[1] + 44], [caM[0] - 62, caM[1]], [abM[0] + 58, abM[1] - 22]];
  const tri_d = `M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`;
  return (
    <>
      <Stage>
        {tri > 0 && <path d={tri_d} fill={C.card} opacity={fillOp * Math.min(1, tri * 2)} />}
        {circ > 0 && <circle cx={I[0]} cy={I[1]} r={g.r * g.U} fill="none" stroke={C.blue} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${I[0]} ${I[1]})`} />}
        {tri > 0 && <path d={tri_d} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} />}
        {tri > 0.9 && <path d={`M ${Cc[0] + rm} ${Cc[1]} L ${Cc[0] + rm} ${Cc[1] - rm} L ${Cc[0]} ${Cc[1] - rm}`} fill="none" stroke={C.ink} strokeWidth={4} />}
        {axes > 0 && (
          <g opacity={axes} stroke={GRAY} strokeWidth={4} fill={GRAY}>
            <line x1={B[0]} y1={B[1]} x2={B[0] + 130} y2={B[1]} />
            <path d={`M ${B[0] + 142} ${B[1]} l -22 -11 l 0 22 z`} stroke="none" />
            <line x1={A[0]} y1={A[1]} x2={A[0]} y2={A[1] - 20} />
          </g>
        )}
        <Seg a={A} b={Dp} p={ad} color={GREEN} w={8} op={lineOp} />
        <Seg a={B} b={Ep} p={be} color={PURP} w={8} op={lineOp} />
        <Seg a={Cc} b={Fp} p={cf} color={AMB} w={8} op={lineOp} />
        {[[Dp, D], [Ep, E], [Fp, F]].map(([p, o], i) => (o as number) > 0 && <circle key={i} cx={(p as V)[0]} cy={(p as V)[1]} r={9} fill={C.ink} opacity={o as number} />)}
        {Id > 0 && <circle cx={I[0]} cy={I[1]} r={10} fill={C.blue} stroke="#fff" strokeWidth={3} opacity={Id} />}
        {Gd > 0 && <circle cx={Gp[0]} cy={Gp[1]} r={11} fill={RED} stroke="#fff" strokeWidth={3} opacity={Gd} />}
        {svg}
      </Stage>
      <Lbl x={A[0] + 52 * off} y={A[1] + 30} tex="A" op={lop} />
      <Lbl x={B[0] + 40 * off} y={B[1] + 40} tex="B" op={lop} />
      <Lbl x={Cc[0] - 50 * off} y={Cc[1] + 32} tex="C" op={lop} />
      {!hideD && <Lbl x={Dp[0] + dl[0] * 30 + 14} y={Dp[1] + 40} tex="D" op={D} />}
      <Lbl x={Ep[0] + el[0] * 52} y={Ep[1] + el[1] * 52} tex="E" op={E} />
      <Lbl x={Fp[0] + fl[0] * 52} y={Fp[1] + fl[1] * 52} tex="F" op={F} />
      <Lbl x={Gp[0] - 50} y={Gp[1] + 18} tex="G" op={Gd} color={RED} />
      <Lbl x={I[0] + 44} y={I[1] - 40} tex="I" op={Id} color={C.blue} />
      {sides && sides.map((s, i) => <Lbl key={i} x={sp[i][0]} y={sp[i][1]} tex={s} op={sidesOp} />)}
      {html}
    </>
  );
};
const mainFull = (extra: Partial<FigProps> = {}): FigProps => ({ g: MAIN, ad: 1, be: 1, cf: 1, D: 1, E: 1, F: 1, Gd: 1, Id: 1, letters: 1, ...extra });

// ---------- zoom inset (x5 around the middle of I and G) ----------

const K = 5;
type InsetProps = {
  id: string; cx: number; cy: number; R: number; op?: number;
  legs?: number; across?: number; up?: number; slant?: number; slantTex?: string; path?: number; upHi?: number; slantOp?: number;
};
const Inset: React.FC<InsetProps> = ({ id, cx, cy, R: rad, op = 1, legs = 0, across = 0, up = 0, slant = 0, slantTex = '', path = 0, upHi = 0, slantOp = 0 }) => {
  const g = MAIN;
  const I = px(g, g.I), G = px(g, g.G);
  const M: V = [(I[0] + G[0]) / 2, (I[1] + G[1]) / 2];
  const m = (p: V): V => [cx + K * (p[0] - M[0]), cy - 40 + K * (p[1] - M[1])];
  const A = m(px(g, g.A)), B = m(px(g, g.B)), Cc = m(px(g, g.C)), D = m(px(g, g.D)), E = m(px(g, g.E)), F = m(px(g, g.F));
  const Ii = m(I), Gi = m(G);
  const corner: V = [Ii[0], Gi[1]];
  const acEnd = lerp(Gi, corner, Math.min(1, legs * 2));
  const upEnd = lerp(corner, Ii, Math.max(0, Math.min(1, legs * 2 - 1)));
  if (op <= 0) return null;
  return (
    <div style={{ opacity: op }}>
      <Stage>
        <defs><clipPath id={id}><circle cx={cx} cy={cy} r={rad} /></clipPath></defs>
        <circle cx={cx} cy={cy} r={rad} fill={C.card} />
        <g clipPath={`url(#${id})`}>
          <line x1={A[0]} y1={A[1]} x2={D[0]} y2={D[1]} stroke={GREEN} strokeWidth={9} />
          <line x1={B[0]} y1={B[1]} x2={E[0]} y2={E[1]} stroke={PURP} strokeWidth={9} />
          <line x1={Cc[0]} y1={Cc[1]} x2={F[0]} y2={F[1]} stroke={AMB} strokeWidth={9} />
          {legs > 0 && <line x1={Gi[0]} y1={Gi[1]} x2={acEnd[0]} y2={acEnd[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={across || 1} />}
          {legs > 0.5 && <line x1={corner[0]} y1={corner[1]} x2={upEnd[0]} y2={upEnd[1]} stroke={upHi > 0 ? RED : C.ink} strokeWidth={upHi > 0 ? 13 : 8} strokeLinecap="round" />}
          {legs > 0.5 && <path d={`M ${corner[0] - 28} ${corner[1]} L ${corner[0] - 28} ${corner[1] - 28} L ${corner[0]} ${corner[1] - 28}`} fill="none" stroke={C.ink} strokeWidth={4} />}
          {slant > 0 && <line x1={Gi[0]} y1={Gi[1]} x2={Ii[0]} y2={Ii[1]} stroke={RED} strokeWidth={8} strokeDasharray="14 10" opacity={slant} />}
          {path > 0 && (
            <>
              <line x1={Gi[0]} y1={Gi[1]} x2={corner[0]} y2={corner[1]} stroke={AMB} strokeWidth={15} strokeLinecap="round" opacity={0.85 * Math.min(1, path * 2)} />
              <line x1={corner[0]} y1={corner[1]} x2={lerp(corner, Ii, Math.max(0, path * 2 - 1))[0]} y2={lerp(corner, Ii, Math.max(0, path * 2 - 1))[1]} stroke={AMB} strokeWidth={15} strokeLinecap="round" opacity={0.85} />
            </>
          )}
          <circle cx={Ii[0]} cy={Ii[1]} r={13} fill={C.blue} stroke="#fff" strokeWidth={3} />
          <circle cx={Gi[0]} cy={Gi[1]} r={13} fill={RED} stroke="#fff" strokeWidth={3} />
        </g>
        <circle cx={cx} cy={cy} r={rad} fill="none" stroke={C.ink} strokeWidth={7} />
      </Stage>
      <Lbl x={Gi[0] - 50} y={Gi[1] + 22} tex="G" color={RED} />
      <Lbl x={Ii[0] + 46} y={Ii[1] - 40} tex="I" color={C.blue} />
      <Lbl x={(Gi[0] + corner[0]) / 2} y={Gi[1] + 80} tex="\dfrac{15}{37}" op={across} halo />
      <Lbl x={corner[0] + 84} y={(corner[1] + Ii[1]) / 2} tex="\dfrac{36}{37}" op={up} color={upHi > 0 ? RED : C.ink} halo />
      <Lbl x={(Gi[0] + Ii[0]) / 2 - 92} y={(Gi[1] + Ii[1]) / 2 - 10} tex={slantTex || '?'} op={slantOp} color={RED} halo />
      <div style={{ position: 'absolute', left: cx - 160, top: cy - rad - 52, width: 320, textAlign: 'center', fontSize: 38, fontWeight: 800, color: GRAY }}>zoom ×5</div>
    </div>
  );
};

// ---------- choices row ----------

const CH = [26, 33, 39, 45, 52];
const ChoiceRow: React.FC<{ x: number; y: number; start: number; step?: number; strike?: (number | null)[]; win?: number | null; hi37?: number | null; size?: number }> = ({ x, y, start, step = 8, strike = [], win = null, hi37 = null, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CH.map((n, i) => {
        const s = strike[i] == null ? 0 : ease(f, strike[i] as number, 10);
        const w = i === 2 && win != null ? ease(f, win, 10) : 0;
        const h = hi37 != null ? ease(f, hi37, 10) : 0;
        const tex = h > 0.5 ? `\\dfrac{${n}}{\\color{${RED}}\\mathbf{37}}` : `\\dfrac{${n}}{37}`;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * step, 10), position: 'relative', background: w > 0 ? 'rgba(33,196,93,0.16)' : C.card, border: `5px solid ${w > 0 ? C.green : h > 0.5 ? RED : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <div style={{ opacity: 1 - 0.55 * s, display: 'flex', alignItems: 'center' }}>
              <span style={{ color: C.muted, fontSize: 32, marginRight: 12 }}>{'ABCDE'[i]}</span>
              <Tex tex={tex} size={size} />
            </div>
            {s > 0 && <div style={{ position: 'absolute', left: 8, right: 8, top: '50%', height: 8, borderRadius: 4, background: RED, transform: `scaleX(${s})`, transformOrigin: 'left' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const G = px(MAIN, MAIN.G), I = px(MAIN, MAIN.I);
  const M: V = [(G[0] + I[0]) / 2, (G[1] + I[1]) / 2];
  const ring = (d: number) => {
    const t = (f - at(scene, 0, 0.55) - d) / 24;
    return t > 0 && t < 1 ? { r: 14 + 38 * t, o: 1 - t } : null;
  };
  const r1 = ring(0), r2 = ring(14);
  const sh = ease(f, l1 + 4, 14);
  return (
    <>
      <Fig {...mainFull({ Id: 1, Gd: 1, svg: (
        <>
          {r1 && <circle cx={G[0]} cy={G[1]} r={r1.r} fill="none" stroke={RED} strokeWidth={5} opacity={r1.o} />}
          {r2 && <circle cx={G[0]} cy={G[1]} r={r2.r} fill="none" stroke={RED} strokeWidth={5} opacity={r2.o} />}
          <ellipse cx={M[0]} cy={M[1]} rx={44} ry={56} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="12 8" opacity={sh} transform={`rotate(-20 ${M[0]} ${M[1]})`} />
        </>
      ) })} />
      <Tag x={PX} y={170} start={6} size={54} w={1100}>Do the three lines meet at the circle's center?</Tag>
      <Win a={l1}>
        <Stage><XMk x={1830} y={215} size={70} op={ease(f, l1 + 8, 8)} /></Stage>
        <Inset id="clipIntro" cx={1400} cy={600} R={230} />
        <Tag x={PX + 260} y={300} start={l1 + 14} size={60} color={RED} w={700}>how far?</Tag>
      </Win>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const G = px(MAIN, MAIN.G), I = px(MAIN, MAIN.I);
  const M: V = [(G[0] + I[0]) / 2, (G[1] + I[1]) / 2];
  return (
    <>
      <Fig g={MAIN} tri={ease(f, 4, 36)} circ={ease(f, 24, 36)} sides={['8', '15', '17']} sidesOp={ease(f, l(2, 0.15), 12)}
        D={ease(f, l(3, 0.35), 8)} E={ease(f, l(3, 0.55), 8)} F={ease(f, l(3, 0.8), 8)}
        ad={ease(f, l(4, 0.1), 26)} be={ease(f, l(4, 0.35), 26)} cf={ease(f, l(4, 0.6), 26)}
        Gd={ease(f, l(4, 0.88), 8)} Id={ease(f, l(5, 0.45), 8)}
        svg={<ellipse cx={M[0]} cy={M[1]} rx={44} ry={56} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="12 8" opacity={ease(f, l(5, 0.2), 10)} transform={`rotate(-20 ${M[0]} ${M[1]})`} />}
        html={<Lbl x={M[0] + 135} y={M[1] + 40} tex="?" color={RED} size={76} op={ease(f, l(5, 0.2), 10)} />} />
      <div style={{ position: 'absolute', left: PX, top: 150, width: 1100, background: C.card, borderRadius: 32, padding: '26px 36px', boxShadow: '0 10px 40px rgba(30,40,80,0.08)', ...fadeUp(f, 4) }}>
        <div style={{ fontSize: 38, fontWeight: 900, color: C.primary, marginBottom: 6 }}>Question</div>
        <div style={{ fontSize: 42, fontWeight: 700, lineHeight: 1.32 }}>
          Right triangle ABC, right angle at C. BC = 8, CA = 15, AB = 17. The incircle touches BC, CA, AB at D, E, F. AD, BE and CF meet at G. How far is G from the center of the circle?
        </div>
      </div>
      <ChoiceRow x={PX} y={640} start={l(5, 0.5)} step={10} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const A = px(MAIN, MAIN.A), B = px(MAIN, MAIN.B), Cc = px(MAIN, MAIN.C);
  const glow = pulse(f, l(0, 0.05), l(0, 0.95));
  return (
    <>
      <Fig {...mainFull({ sides: ['8', '15', '17'],
        svg: (
          <>
            <Seg a={A} b={B} color="#fbbf24" w={26} op={glow * 0.5} />
            <Seg a={B} b={Cc} color="#fbbf24" w={26} op={glow * 0.5} />
            <Seg a={Cc} b={A} color="#fbbf24" w={26} op={glow * 0.5} />
          </>
        ) })} />
      <Tag x={PX} y={200} start={l(0, 0.1)} size={52} w={1000}>Known: the three sides, 8, 15 and 17</Tag>
      <Win a={l(1, 0.35)}>
        <div style={{ position: 'absolute', left: PX, top: 360, background: C.card, border: `7px solid ${RED}`, borderRadius: 32, padding: '14px 44px' }}>
          <Tex tex="IG=\;?" size={110} color={RED} />
        </div>
        <Tag x={PX} y={590} start={l(1, 0.5)} size={46} color={C.blue} w={1000}>I = the center of the circle</Tag>
      </Win>
      <ChoiceRow x={PX} y={700} start={l(1, 0.6)} step={4} size={48} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig {...mainFull({ sides: ['8', '15', '17'] })} />
      <div style={{ position: 'absolute', left: PX, top: 170, background: C.card, border: `7px solid ${RED}`, borderRadius: 32, padding: '10px 40px', ...fadeUp(f, 6) }}>
        <Tex tex="IG=\;?" size={96} color={RED} />
      </div>
      <ChoiceRow x={PX} y={690} start={8} step={3} size={48} />
      <Countdown scene={scene} seconds={5} x={1450} y={425} tick={TICK} />
    </>
  );
};

type PK = 'CD' | 'CE' | 'BD' | 'BF' | 'AE' | 'AF';
const PIECES: { k: PK; a: 'A' | 'B' | 'C'; t: 'D' | 'E' | 'F'; col: string; n: number; sym: string; num: string; grp: number }[] = [
  { k: 'CD', a: 'C', t: 'D', col: AMB, n: 1, sym: 'x', num: '3', grp: 0 },
  { k: 'CE', a: 'C', t: 'E', col: AMB, n: 1, sym: 'x', num: '3', grp: 0 },
  { k: 'BD', a: 'B', t: 'D', col: PURP, n: 2, sym: '8-x', num: '5', grp: 1 },
  { k: 'BF', a: 'B', t: 'F', col: PURP, n: 2, sym: '8-x', num: '5', grp: 1 },
  { k: 'AE', a: 'A', t: 'E', col: GREEN, n: 3, sym: '15-x', num: '12', grp: 2 },
  { k: 'AF', a: 'A', t: 'F', col: GREEN, n: 3, sym: '15-x', num: '12', grp: 2 },
];
/** Segments + matching ticks for the tangent pieces. */
const PiecesSvg: React.FC<{ g: Geo; draw?: number; ticks?: number; only?: PK[] }> = ({ g, draw = 1, ticks = 1, only }) => (
  <>
    {PIECES.filter((p) => !only || only.includes(p.k)).map((p) => {
      const a = px(g, g[p.a]), t = px(g, g[p.t]);
      const m = lerp(a, t, 0.5);
      const d = unit(a, t);
      const nrm: V = [-d[1], d[0]];
      return (
        <g key={p.k}>
          <Seg a={a} b={t} p={draw} color={p.col} w={13} />
          {ticks > 0 && Array.from({ length: p.n }, (_, i) => {
            const c: V = [m[0] + d[0] * (i - (p.n - 1) / 2) * 14, m[1] + d[1] * (i - (p.n - 1) / 2) * 14];
            return <line key={i} x1={c[0] - nrm[0] * 18} y1={c[1] - nrm[1] * 18} x2={c[0] + nrm[0] * 18} y2={c[1] + nrm[1] * 18} stroke="#fff" strokeWidth={5} opacity={ticks} />;
          })}
        </g>
      );
    })}
  </>
);
/** Position of a piece's label: middle of the piece pushed away from I (hand-tuned for the bottom edge). */
const MAIN_OFF: Record<PK, V> = { CD: [0, 52], CE: [-54, 0], BD: [22, 52], BF: [84, -24], AE: [112, 95], AF: [100, -52] };
const piecePos = (g: Geo, p: (typeof PIECES)[number], dist = 58): V => {
  const a = px(g, g[p.a]), t = px(g, g[p.t]), I = px(g, g.I);
  const m = lerp(a, t, 0.5);
  if (g === MAIN) return [m[0] + MAIN_OFF[p.k][0], m[1] + MAIN_OFF[p.k][1]];
  const u = unit(I, m);
  return [m[0] + u[0] * dist, m[1] + u[1] * dist];
};
const PieceLabels: React.FC<{ g: Geo; only?: PK[]; sym?: (grp: number) => number; num?: (grp: number) => number; dist?: number }> = ({ g, only, sym, num, dist }) => (
  <>
    {PIECES.filter((p) => !only || only.includes(p.k)).map((p) => {
      const [x, y] = piecePos(g, p, dist);
      return (
        <div key={p.k}>
          {sym && <Lbl x={x} y={y} tex={p.sym} color={p.col} op={sym(p.grp) * (1 - (num ? num(p.grp) : 0))}  halo />}
          {num && <Lbl x={x} y={y} tex={String([g.r, g.a - g.r, g.b - g.r][p.grp])} color={p.col} op={num(p.grp)}  halo />}
        </div>
      );
    })}
  </>
);

const Tangents: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const A = px(MAIN, MAIN.A), B = px(MAIN, MAIN.B);
  const abHi = pulse(f, l(2, 0.05), l(2, 0.98));
  return (
    <>
      <Fig g={MAIN} D={1} E={1} F={1} Id={1} letters={1}
        svg={<><PiecesSvg g={MAIN} draw={ease(f, l(0, 0.35), 40)} ticks={ease(f, l(0, 0.75), 14)} /><Seg a={A} b={B} color="#fbbf24" w={26} op={abHi * 0.5} /></>}
        html={<PieceLabels g={MAIN}
          sym={(grp) => ease(f, l(1, 0.2 + grp * 0.28), 10)}
          num={(grp) => ease(f, l(4, 0.12 + grp * 0.2), 10)} />} />
      <Tag x={PX} y={170} start={l(0, 0.1)} size={48} w={1100}>Two tangents from one corner are equal</Tag>
      <R y={290} start={l(1, 0.1)} tex={`\\color{${AMB}}x\\color{${C.ink}},\\;\\color{${PURP}}8-x\\color{${C.ink}},\\;\\color{${GREEN}}15-x`} />
      <R y={410} start={l(2, 0.35)} tex="(8-x)+(15-x)=17" />
      <R y={530} start={l(3, 0.15)} tex="23-2x=17\;\Rightarrow\;x=3" />
      <R y={650} start={l(4, 0.25)} tex={`\\color{${AMB}}C:3,\\;\\color{${PURP}}B:5,\\;\\color{${GREEN}}A:12`} />
    </>
  );
};

const Coords: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const C0 = px(MAIN, MAIN.C), D = px(MAIN, MAIN.D), E = px(MAIN, MAIN.E), I = px(MAIN, MAIN.I);
  const sq = ease(f, l(2, 0.1), 16);
  const rmk = 24;
  return (
    <>
      <Fig g={MAIN} D={ease(f, l(1, 0.2), 8)} E={ease(f, l(1, 0.5), 8)} Id={ease(f, l(3, 0.5), 8)} letters={1} axes={ease(f, 4, 14)}
        svg={
          <g opacity={sq}>
            <polygon points={`${C0.join(',')} ${D.join(',')} ${I.join(',')} ${E.join(',')}`} fill={C.primarySoft} />
            <line x1={I[0]} y1={I[1]} x2={D[0]} y2={D[1]} stroke={C.blue} strokeWidth={6} />
            <line x1={I[0]} y1={I[1]} x2={E[0]} y2={E[1]} stroke={C.blue} strokeWidth={6} />
            <path d={`M ${D[0] - rmk} ${D[1]} L ${D[0] - rmk} ${D[1] - rmk} L ${D[0]} ${D[1] - rmk}`} fill="none" stroke={C.ink} strokeWidth={4} />
            <path d={`M ${E[0] + rmk} ${E[1]} L ${E[0] + rmk} ${E[1] + rmk} L ${E[0]} ${E[1] + rmk}`} fill="none" stroke={C.ink} strokeWidth={4} />
          </g>
        }
        html={
          <>
            <Lbl x={680} y={775} tex="x" op={ease(f, 8, 10)} color={GRAY} />
            <Lbl x={104} y={190} tex="y" op={ease(f, 8, 10)} color={GRAY} />
            <Lbl x={P(1.5, 0)[0]} y={P(1.5, 0)[1] + 44} tex="3" op={sq} color={C.primary} />
            <Lbl x={P(0, 1.5)[0] - 54} y={P(0, 1.5)[1]} tex="3" op={sq} color={C.primary} />
          </>
        } />
      <R y={170} start={l(0, 0.45)} tex="C=(0,0)" />
      <R y={270} start={l(0, 0.6)} tex="B=(8,0)" />
      <R y={370} start={l(0, 0.8)} tex="A=(0,15)" />
      <R x={1180} y={170} start={l(1, 0.25)} tex="D=(3,0)" />
      <R x={1180} y={270} start={l(1, 0.55)} tex="E=(0,3)" />
      <Tag x={PX} y={500} start={l(2, 0.25)} size={46} color={C.primary} w={1100}>Square CDIE: every side is 3</Tag>
      <R y={610} start={l(3, 0.3)} tex="r=3" color={C.blue} />
      <R x={1180} y={370} start={l(3, 0.55)} tex="I=(3,3)" color={C.blue} />
    </>
  );
};

const Lines: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const A = px(MAIN, MAIN.A), Cc = px(MAIN, MAIN.C), D = px(MAIN, MAIN.D), B = px(MAIN, MAIN.B), E = px(MAIN, MAIN.E);
  const t1 = ease(f, l(0, 0.05), 18), t2 = ease(f, l(2, 0.05), 18);
  return (
    <>
      <Fig g={MAIN} D={1} E={1} Id={1} letters={1} axes={1} ad={ease(f, l(0, 0.1), 22)} be={ease(f, l(2, 0.1), 22)}
        svg={
          <>
            <polygon points={`${A.join(',')} ${Cc.join(',')} ${D.join(',')}`} fill={C.primarySoft} opacity={t1 * (1 - ease(f, l(2, 0), 10))} />
            <polygon points={`${B.join(',')} ${Cc.join(',')} ${E.join(',')}`} fill={C.violetSoft} opacity={t2} />
          </>
        }
        html={
          <>
            <Lbl x={P(0, 7.5)[0] - 60} y={P(0, 7.5)[1]} tex="15" op={t1 * (1 - ease(f, l(2, 0), 10))} color={GREEN} />
            <Lbl x={P(1.5, 0)[0]} y={P(1.5, 0)[1] + 44} tex="3" op={t1 * (1 - ease(f, l(2, 0), 10))} color={GREEN} />
            <Lbl x={P(0, 1.5)[0] - 54} y={P(0, 1.5)[1]} tex="3" op={t2} color={PURP} />
            <Lbl x={P(6.2, 0)[0]} y={P(6.2, 0)[1] + 44} tex="8" op={t2} color={PURP} />
          </>
        } />
      <R y={190} start={l(0, 0.45)} tex={`\\text{slope of }AD=-\\dfrac{15}{3}=-5`} size={48} />
      <R y={340} start={l(1, 0.3)} tex={`AD:\\;y=15-5x`} color={GREEN} />
      <R y={480} start={l(2, 0.25)} tex={`BE:\\;y=3-\\dfrac{3}{8}x`} color={PURP} />
    </>
  );
};

const Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const G = px(MAIN, MAIN.G);
  const gp = l(2, 0.5);
  const r = (d: number) => {
    const t = (f - gp - d) / 22;
    return t > 0 && t < 1 ? { r: 12 + 36 * t, o: 1 - t } : null;
  };
  const r1 = r(0), r2 = r(24);
  return (
    <>
      <Fig g={MAIN} ad={1} be={1} D={1} E={1} Id={1} letters={1} axes={1} Gd={ease(f, gp, 8)}
        svg={<>{r1 && <circle cx={G[0]} cy={G[1]} r={r1.r} fill="none" stroke={RED} strokeWidth={5} opacity={r1.o} />}{r2 && <circle cx={G[0]} cy={G[1]} r={r2.r} fill="none" stroke={RED} strokeWidth={5} opacity={r2.o} />}</>} />
      <R y={150} start={l(0, 0.4)} tex={`\\color{${GREEN}}15-5x\\color{${C.ink}}=\\color{${PURP}}3-\\dfrac{3}{8}x`} />
      <R y={270} start={l(1, 0.35)} tex={`12=5x-\\dfrac{3}{8}x=\\dfrac{37}{8}x`} />
      <R y={390} start={l(2, 0.3)} tex={`x=\\dfrac{96}{37}`} />
      <R y={510} start={l(3, 0.3)} tex={`y=15-5\\cdot\\dfrac{96}{37}=\\dfrac{75}{37}`} />
      <R y={655} start={l(3, 0.8)} tex={`G=\\left(\\dfrac{96}{37},\\dfrac{75}{37}\\right)`} color={RED} />
    </>
  );
};

const Dist: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const G = px(MAIN, MAIN.G), I = px(MAIN, MAIN.I);
  const M: V = [(G[0] + I[0]) / 2, (G[1] + I[1]) / 2];
  const ans = at(scene, 3, 0.62);
  const lab = at(scene, 3, 0.25);
  const chime = scene.lines[3].from + scene.lines[3].frames - 6;
  return (
    <>
      <Fig {...mainFull({ axes: 1, svg: <ellipse cx={M[0]} cy={M[1]} rx={44} ry={56} fill="none" stroke={RED} strokeWidth={6} strokeDasharray="12 8" opacity={ease(f, 6, 12)} transform={`rotate(-20 ${M[0]} ${M[1]})`} /> })} />
      <Inset id="clipDist" cx={1610} cy={440} R={235}
        legs={ease(f, l(1, 0.3), 36)} across={ease(f, l(1, 0.3), 10)} up={ease(f, l(1, 0.6), 10)}
        slant={ease(f, l(2, 0.4), 14)} slantOp={ease(f, l(2, 0.4), 10) * (1 - ease(f, lab, 6))} slantTex="?" />
      <Win a={lab}>
        <Lbl x={1610 - 112} y={440 - 60} tex="\dfrac{39}{37}" color={RED} halo />
      </Win>
      <R y={95} start={l(0, 0.35)} tex={`3=\\dfrac{111}{37}`} size={48} />
      <R y={238} start={l(0, 0.6)} tex={`I=\\left(\\dfrac{111}{37},\\dfrac{111}{37}\\right)`} size={48} color={C.blue} />
      <R y={400} start={l(1, 0.3)} tex={`\\dfrac{111-96}{37}=\\dfrac{15}{37}`} size={48} />
      <R y={545} start={l(1, 0.62)} tex={`\\dfrac{111-75}{37}=\\dfrac{36}{37}`} size={48} />
      <R y={685} start={l(2, 0.1)} tex={`15=3\\cdot5,\\;\\;36=3\\cdot12`} size={48} />
      <R y={765} start={l(2, 0.45)} tex={`(5,12,13)\\times3=(15,36,39)`} size={48} />
      <Win a={ans}>
        <div style={{ position: 'absolute', left: 1470, top: 750, background: C.green, color: '#fff', borderRadius: 30, padding: '6px 30px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
          <Tex tex="\text{C: }IG=\tfrac{39}{37}" size={58} color="#fff" />
        </div>
      </Win>
      <Sequence from={chime} durationInFrames={45} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

/** Balance icon: a bar with the pivot D, C's weight 3 away on the left, B's weight 5 away on the right. */
const Balance: React.FC<{ cx: number; cy: number; left: { tex: string; op: number }; right: { tex: string; op: number }; start: number; checkOp?: number }> = ({ cx, cy, left, right, start, checkOp = 0 }) => {
  const f = useCurrentFrame();
  const u = 78;
  const o = ease(f, start, 12);
  const xl = cx - 3 * u, xr = cx + 5 * u;
  return (
    <div style={{ opacity: o }}>
      <Stage>
        <polygon points={`${cx - 44},${cy + 90} ${cx + 44},${cy + 90} ${cx},${cy}`} fill={C.muted} />
        <rect x={xl - 40} y={cy - 8} width={xr - xl + 80} height={16} rx={8} fill={C.ink} />
        <circle cx={xl} cy={cy - 8 - 52} r={52} fill={C.card} stroke={AMB} strokeWidth={7} />
        <circle cx={xr} cy={cy - 8 - 52} r={52} fill={C.card} stroke={PURP} strokeWidth={7} />
        {checkOp > 0 && <circle cx={cx} cy={cy - 8} r={14} fill={C.green} opacity={checkOp} />}
      </Stage>
      <Lbl x={xl} y={cy - 60} tex={left.tex} op={left.op} size={48} />
      <Lbl x={xr} y={cy - 60} tex={right.tex} op={right.op} size={48} />
      <Lbl x={xl} y={cy + 48} tex="C" color={AMB} size={48} />
      <Lbl x={xr} y={cy + 48} tex="B" color={PURP} size={48} />
      <Lbl x={cx} y={cy + 128} tex="D" size={48} />
      <Lbl x={(xl + cx) / 2} y={cy + 48} tex="3" size={48} />
      <Lbl x={(xr + cx) / 2} y={cy + 48} tex="5" size={48} />
    </div>
  );
};

const Weights: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const A = px(MAIN, MAIN.A), B = px(MAIN, MAIN.B), Cc = px(MAIN, MAIN.C), D = px(MAIN, MAIN.D);
  const blob = ease(f, l(0, 0.4), 10);
  const Ad: V = [A[0] + 24, A[1] + 78];
  const wt = (i: number) => ease(f, l(3, 0.2 + i * 0.25), 10);
  const x60 = ease(f, l(4, 0.3), 12);
  const chk = ease(f, l(5, 0.45), 10);
  const showD = ease(f, l(1, 0.1), 10);
  return (
    <>
      <Fig g={MAIN} D={1} E={1} F={1} Id={1} letters={1} off={1.9} ad={ease(f, 4, 20)} be={ease(f, 10, 20)} cf={ease(f, 16, 20)} lineOp={0.35}
        svg={<Seg a={Cc} b={D} color={AMB} w={13} op={showD * 0.6} />}
        html={
          <>
            <Disc x={Ad[0]} y={Ad[1]} tex="" color={GREEN} op={blob} r={56} />
            <Disc x={B[0]} y={B[1]} tex="" color={PURP} op={blob} r={56} />
            <Disc x={Cc[0]} y={Cc[1]} tex="" color={AMB} op={blob} r={56} />
            <Lbl x={Ad[0]} y={Ad[1]} tex={`\\tfrac{1}{12}`} color={GREEN} size={48} op={wt(0) * (1 - x60)} />
            <Lbl x={B[0]} y={B[1]} tex={`\\tfrac{1}{5}`} color={PURP} size={48} op={wt(1) * (1 - x60)} />
            <Lbl x={Cc[0]} y={Cc[1]} tex={`\\tfrac{1}{3}`} color={AMB} size={48} op={wt(2) * (1 - x60)} />
            <Lbl x={Ad[0]} y={Ad[1]} tex="5" color={GREEN} op={x60} />
            <Lbl x={B[0]} y={B[1]} tex="12" color={PURP} op={x60} />
            <Lbl x={Cc[0]} y={Cc[1]} tex="20" color={AMB} op={x60} />
            <Lbl x={P(1.5, 0)[0]} y={P(1.5, 0)[1] + 44} tex="3" op={showD} size={48} color={AMB} />
            <Lbl x={P(5.5, 0)[0]} y={P(5.5, 0)[1] + 44} tex="5" op={showD} size={48} color={PURP} />
          </>
        } />
      <Tag x={PX} y={170} start={l(0, 0.2)} size={48} w={1100}>Balance at D: heavier weight sits closer</Tag>
      <Balance cx={1180} cy={420} start={l(1, 0.15)}
        left={{ tex: x60 > 0.5 ? '20' : '\\tfrac{1}{3}', op: wt(2) }} right={{ tex: x60 > 0.5 ? '12' : '\\tfrac{1}{5}', op: wt(1) }} checkOp={chk} />
      <R y={600} start={l(4, 0.3)} tex={`\\dfrac{1}{12},\\dfrac{1}{5},\\dfrac{1}{3}\\;\\xrightarrow{\\times60}\\;5,\\;12,\\;20`} size={50} />
      <R y={730} start={l(5, 0.3)} tex={`12\\times5=60=20\\times3`} size={52} color={C.green} />
      <Win a={l(5, 0.5)}>
        <div style={{ position: 'absolute', left: 1330, top: 738, width: 60, height: 60 }}>
          <svg width={60} height={60} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={C.green} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </Win>
    </>
  );
};

const PointScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const Gp = px(MAIN, MAIN.G);
  const gAt = l(0, 0.85);
  const tip = ease(f, l(6, 0), 12);
  const ph2 = ease(f, l(2, 0), 10);
  const rr = (d: number) => {
    const t = (f - gAt - d) / 22;
    return t > 0 && t < 1 ? { r: 12 + 36 * t, o: 1 - t } : null;
  };
  const r1 = rr(0), r2 = rr(24);
  const E = px(MAIN, MAIN.E), Fp = px(MAIN, MAIN.F);
  const ring = (p: V, a: number) => { const t = (f - a) / 24; return t > 0 && t < 1 ? <circle cx={p[0]} cy={p[1]} r={14 + 30 * t} fill="none" stroke={C.green} strokeWidth={6} opacity={1 - t} /> : null; };
  return (
    <>
      <Fig g={MAIN} D={1} E={1} F={1} Id={1} letters={1} off={1.9} hideD={false}
        ad={ease(f, l(0, 0.55), 20)} be={ease(f, l(0, 0.7), 20)} cf={ease(f, l(0, 0.85), 20)} Gd={ease(f, gAt, 8)}
        svg={<>{ring(E, l(0, 0.12))}{ring(Fp, l(0, 0.4))}{r1 && <circle cx={Gp[0]} cy={Gp[1]} r={r1.r} fill="none" stroke={RED} strokeWidth={5} opacity={r1.o} />}{r2 && <circle cx={Gp[0]} cy={Gp[1]} r={r2.r} fill="none" stroke={RED} strokeWidth={5} opacity={r2.o} />}</>}
        />
      <div style={{ opacity: (1 - tip) * (1 - ph2) }}>
        <R y={130} start={l(0, 0.1)} tex={`E:\\;20\\times3=60=5\\times12`} size={50} />
        <R y={210} start={l(0, 0.4)} tex={`F:\\;5\\times12=60=12\\times5`} size={50} />
        <R y={290} start={l(1, 0.05)} tex={`5+12+20=37`} />
        <ChoiceRow x={PX} y={380} start={l(1, 0.35)} step={4} hi37={l(1, 0.6)} size={48} />
      </div>
      <div style={{ opacity: 1 - tip }}>
        <Tag x={PX} y={140} start={l(2, 0.1)} size={46} w={1100}>Balance point = (weight × corner) added up ÷ total weight</Tag>
        <R y={300} start={l(2, 0.5)} tex={`A(0,15),\\;B(8,0),\\;C(0,0)`} size={48} color={C.muted} />
        <Tag x={PX} y={385} start={l(3, 0.1)} size={46} color={C.primary} w={1100}>A and C have x = 0: only B counts across</Tag>
        <R y={470} start={l(4, 0.05)} tex={`x=\\dfrac{5\\cdot0+12\\cdot8+20\\cdot0}{37}=\\dfrac{96}{37}`} size={48} />
        <R y={620} start={l(4, 0.55)} tex={`y=\\dfrac{5\\cdot15+12\\cdot0+20\\cdot0}{37}=\\dfrac{75}{37}`} size={48} />
        <Tag x={PX} y={780} start={l(5, 0.1)} size={44} color={C.green} w={1000}>Same G as Solution 1!</Tag>
      </div>
      {tip > 0 && (
        <div style={{ position: 'absolute', left: PX, top: 240, width: 1000, background: C.card, borderRadius: 32, padding: '30px 40px', border: `6px solid ${C.primary}`, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', ...fadeUp(f, l(6, 0), 14) }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: C.primary }}>Pick the weights method when</div>
          <div style={{ fontSize: 52, fontWeight: 900, marginTop: 10, lineHeight: 1.25 }}>lines from the corners meet, and you know where they hit the sides.</div>
        </div>
      )}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const A = px(MAIN, MAIN.A), D = px(MAIN, MAIN.D), I = px(MAIN, MAIN.I), Cc = px(MAIN, MAIN.C), E = px(MAIN, MAIN.E);
  const ghostD: V = [Cc[0] + 5 * MAIN.U, Cc[1]];
  const t1 = l(0, 0), t2 = l(1, 0), t3 = l(2, 0);
  const inInset = f >= t3 - 4;
  const sq = ease(f, l(1, 0.35), 14);
  const insetOp = ease(f, t3, 12);
  return (
    <>
      <Fig {...mainFull({ lineOp: f >= t3 ? 0.4 : 1,
        svg: (
          <>
            <g opacity={ease(f, t1 + 24, 10) * (1 - ease(f, t2, 8))}>
              <line x1={D[0]} y1={D[1]} x2={I[0]} y2={I[1]} stroke={C.blue} strokeWidth={5} strokeDasharray="10 8" />
              <XMk x={I[0] + 4} y={I[1] - 4} size={54} op={1} />
            </g>
            <g opacity={ease(f, t2 + 6, 10) * (1 - ease(f, t3, 8))}>
              <polygon points={`${Cc.join(',')} ${D.join(',')} ${I.join(',')} ${E.join(',')}`} fill={C.primarySoft} opacity={sq} />
              <circle cx={ghostD[0]} cy={ghostD[1]} r={11} fill="none" stroke={RED} strokeWidth={5} />
              <XMk x={ghostD[0]} y={ghostD[1] - 56} size={44} op={ease(f, t2 + 14, 8)} />
            </g>
          </>
        ),
        html: (
          <Win a={t2 + 6} b={t3}>
            <Lbl x={ghostD[0]} y={ghostD[1] + 50} tex="5" color={RED} size={48} />
            <Lbl x={P(1.5, 0)[0]} y={P(1.5, 0)[1] + 44} tex="3" color={C.primary} size={48} />
          </Win>
        ),
      })} />
      <Win a={t1} b={t2}>
        <Card x={PX} y={200} w={1100} start={t1 + 4} color={RED} title="Trap 1: G is the center?">
          AD ends at D, straight below I. So AD misses I, and G is not the center.
        </Card>
      </Win>
      <Win a={t2} b={t3}>
        <Card x={PX} y={200} w={1100} start={t2 + 4} color={RED} title="Trap 2: mixing up the pieces">
          D is not 5 from C. The piece from C is 3, the side of the little square.
        </Card>
        <R y={560} start={t2 + 20} tex={`CD=5\\;\\color{${RED}}\\times`} />
        <R x={1150} y={560} start={t2 + 40} tex={`CD=3\\;\\color{${C.green}}\\checkmark`} />
      </Win>
      {inInset && (
        <>
          <Inset id="clipTraps" cx={1600} cy={400} R={215} op={insetOp} legs={ease(f, t3 + 4, 20)} across={ease(f, t3 + 12, 10)} up={ease(f, t3 + 4, 10)}
            upHi={pulse(f, l(2, 0.1), l(3, 0.0))} path={ease(f, l(4, 0.1), 40)} />
          <Win a={l(2, 0.15)} b={l(3, 0.3)}><R y={170} start={l(2, 0.15)} tex={`\\text{up gap}=\\dfrac{36}{37}`} size={56} color={RED} /></Win>
          <Win a={l(3, 0.45)} b={l(4, 0.3)}><R y={170} start={l(3, 0.45)} tex={`\\dfrac{26}{37},\\dfrac{33}{37}<\\dfrac{36}{37}`} size={56} /></Win>
          <Win a={l(4, 0.5)} b={l(5, 0.2)}><R y={170} start={l(4, 0.5)} tex={`\\dfrac{15}{37}+\\dfrac{36}{37}=\\dfrac{51}{37}`} size={56} color={AMB} /></Win>
          <Win a={l(5, 0.35)} b={l(6, 0.05)}><R y={170} start={l(5, 0.35)} tex={`\\dfrac{52}{37}>\\dfrac{51}{37}`} size={56} /></Win>
          <Win a={l(6, 0.1)}><R y={170} start={l(6, 0.1)} tex={`27^2+36^2=45^2`} size={56} /></Win>
          <Win a={l(6, 0.45)}><R y={310} start={l(6, 0.45)} tex={`\\text{but across is }15\\ne27`} size={56} /></Win>
          <ChoiceRow x={PX} y={690} start={t3 + 2} step={3} size={48}
            strike={[l(3, 0.55), l(3, 0.75), null, l(6, 0.7), l(5, 0.55)]}
            win={l(6, 0.9)} />
        </>
      )}
    </>
  );
};

const SIDES_V: [string, string, string] = ['3', '4', '5'];
const PXV = 820;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0);
  const g = VAR;
  const D = px(g, g.D), E = px(g, g.E);
  const glow = pulse(f, l1, l1 + 30);
  return (
    <>
      <Fig g={g} tri={ease(f, 6, 30)} circ={ease(f, 20, 30)} D={ease(f, at(scene, 0, 0.7), 8)} E={ease(f, at(scene, 0, 0.8), 8)} F={ease(f, at(scene, 0, 0.9), 8)}
        sides={SIDES_V} sidesOp={ease(f, 10, 14)}
        ad={ease(f, l1 + 6, 22)} be={ease(f, l1 + 14, 22)} cf={ease(f, l1 + 22, 22)} Gd={ease(f, l1 + 40, 8)} Id={ease(f, l1 + 30, 8)}
        svg={<><circle cx={D[0]} cy={D[1]} r={26 * glow} fill="none" stroke={AMB} strokeWidth={7} /><circle cx={E[0]} cy={E[1]} r={26 * glow} fill="none" stroke={AMB} strokeWidth={7} /></>} />
      <Card x={PXV} y={170} w={950} start={6} color={C.violet} title="Your turn">
        New triangle: BC = 3, CA = 4, AB = 5. Same lines AD, BE, CF meeting at G. How far is G from the center I?
      </Card>
      <R x={PXV} y={560} start={l1 + 10} tex={`IG=\\;?`} size={80} color={RED} />
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Fig g={VAR} D={1} E={1} F={1} ad={1} be={1} cf={1} Gd={1} Id={1} letters={1} sides={SIDES_V} />
      <div style={{ position: 'absolute', left: PXV, top: 170, background: C.card, border: `7px solid ${RED}`, borderRadius: 32, padding: '10px 40px', ...fadeUp(f, 6) }}>
        <Tex tex="IG=\;?" size={96} color={RED} />
      </div>
      <Countdown scene={scene} seconds={5} x={1560} y={540} tick={TICK} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const g = VAR;
  const A = px(g, g.A), B = px(g, g.B), Cc = px(g, g.C);
  const w = ease(f, l(2, 0.5), 10);
  const ans = at(scene, 5, 0.75);
  const chime = scene.lines[5].from + scene.lines[5].frames - 6;
  return (
    <>
      <Fig g={g} D={1} E={1} F={1} Id={ease(f, l(1, 0.6), 8)} Gd={ease(f, l(3, 0.55), 8)} ad={1} be={1} cf={1} letters={1} off={1.9}
        svg={<PiecesSvg g={g} draw={ease(f, l(1, 0.05), 20)} ticks={ease(f, l(1, 0.5), 10)} only={['CD', 'CE', 'BD', 'AE']} />}
        html={
          <>
            <PieceLabels g={g} only={['CD', 'CE', 'BD', 'AE']} num={(grp) => ease(f, l(1, 0.15 + grp * 0.25), 10)} dist={50} />
            <Disc x={A[0]} y={A[1]} tex="2" color={GREEN} r={48} size={50} op={w} />
            <Disc x={B[0]} y={B[1]} tex="3" color={PURP} r={48} size={50} op={w} />
            <Disc x={Cc[0]} y={Cc[1]} tex="6" color={AMB} r={48} size={50} op={w} />
          </>
        } />
      <R x={PXV} y={110} start={l(0, 0.3)} tex={`(3-x)+(4-x)=5\\;\\Rightarrow\\;x=1`} />
      <R x={1500} y={215} start={l(1, 0.5)} tex={`I=(1,1)`} color={C.blue} />
      <R x={PXV} y={200} start={l(2, 0.1)} tex={`\\dfrac{1}{3},\\dfrac{1}{2},1\\;\\xrightarrow{\\times6}\\;2,\\;3,\\;6`} size={50} />
      <R x={PXV} y={335} start={l(3, 0.1)} tex={`2+3+6=11`} />
      <R x={PXV} y={425} start={l(3, 0.5)} tex={`G=\\left(\\dfrac{3\\cdot3}{11},\\dfrac{2\\cdot4}{11}\\right)=\\left(\\dfrac{9}{11},\\dfrac{8}{11}\\right)`} size={48} color={RED} />
      <R x={PXV} y={580} start={l(4, 0.1)} tex={`1=\\dfrac{11}{11}:\\;\\dfrac{11-9}{11}=\\dfrac{2}{11},\\;\\dfrac{11-8}{11}=\\dfrac{3}{11}`} size={48} />
      <R x={PXV} y={730} start={l(5, 0.4)} tex={`\\sqrt{2^2+3^2}=\\sqrt{13}`} size={48} />
      <Win a={ans}>
        <div style={{ position: 'absolute', left: 1400, top: 722, background: C.green, color: '#fff', borderRadius: 30, padding: '8px 30px', boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>
          <Tex tex="\dfrac{\sqrt{13}}{11}" size={64} color="#fff" />
        </div>
      </Win>
      <Sequence from={chime} durationInFrames={45} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; w: number; children: React.ReactNode }> = ({ x, y, start, color, w, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, border: `6px solid ${color}`, borderRadius: 30, padding: '18px 34px', fontSize: 52, fontWeight: 900, lineHeight: 1.2, boxShadow: '0 10px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start) }}>{children}</div>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Fig {...mainFull()} />
      <Chip x={PX} y={190} w={1080} start={l(0, 0.1)} color={C.primary}>Equal tangents → touch points</Chip>
      <Chip x={PX} y={350} w={1080} start={l(0, 0.5)} color={C.violet}>Coordinates or weights → G</Chip>
      <Win a={l(1, 0.1)}>
        <div style={{ position: 'absolute', left: PX, top: 540, width: 1080, background: C.primarySoft, border: `6px solid ${C.primary}`, borderRadius: 30, padding: '20px 34px', fontSize: 58, fontWeight: 900, textAlign: 'center' }}>
          weight = <Tex tex="\dfrac{1}{\text{tangent piece}}" size={58} />
        </div>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.2)} seed={11} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-tangents': Tangents,
  'sol1-coords': Coords,
  'sol1-lines': Lines,
  'sol1-solve': Solve,
  'sol1-dist': Dist,
  'sol2-weights': Weights,
  'sol2-point': PointScene,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): 8-15-17 triangle, incircle, the three lines, I and G as two dots, a red loupe on the gap. No numbers, no answer.
export const Thumb: React.FC = () => {
  const g: Geo = { ...MAIN, U: 36, ox: 120, oy: 595 };
  const [A, B, Cc, I, D, E, Fp, G] = [g.A, g.B, g.C, g.I, g.D, g.E, g.F, g.G].map((p) => px(g, p));
  const M: V = [(I[0] + G[0]) / 2, (I[1] + G[1]) / 2];
  const lab = (p: V, dx: number, dy: number, t: string, color = C.ink) => (
    <text x={p[0] + dx} y={p[1] + dy} fontFamily={NUNITO} fontWeight={900} fontSize={54} textAnchor="middle" dominantBaseline="central" fill={color} paintOrder="stroke" stroke={C.bg} strokeWidth={8}>{t}</text>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['How Far', <span style={{ color: C.red }}>Off?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <path d={`M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`} fill={C.card} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <circle cx={I[0]} cy={I[1]} r={g.r * g.U} fill="none" stroke={C.blue} strokeWidth={7} />
        <line x1={A[0]} y1={A[1]} x2={D[0]} y2={D[1]} stroke={GREEN} strokeWidth={9} strokeLinecap="round" />
        <line x1={B[0]} y1={B[1]} x2={E[0]} y2={E[1]} stroke={PURP} strokeWidth={9} strokeLinecap="round" />
        <line x1={Cc[0]} y1={Cc[1]} x2={Fp[0]} y2={Fp[1]} stroke={AMB} strokeWidth={9} strokeLinecap="round" />
        <circle cx={I[0]} cy={I[1]} r={11} fill={C.blue} stroke="#fff" strokeWidth={3} />
        <circle cx={G[0]} cy={G[1]} r={11} fill={RED} stroke="#fff" strokeWidth={3} />
        <circle cx={M[0]} cy={M[1]} r={58} fill="none" stroke={RED} strokeWidth={9} />
        <line x1={M[0] + 41} y1={M[1] + 41} x2={M[0] + 100} y2={M[1] + 100} stroke={RED} strokeWidth={14} strokeLinecap="round" />
        {lab(A, 52, 20, 'A')}
        {lab(B, 44, 6, 'B')}
        {lab(Cc, -36, 6, 'C')}
        <text x={M[0] + 120} y={M[1] - 36} fontFamily={NUNITO} fontWeight={900} fontSize={110} textAnchor="middle" dominantBaseline="central" fill={RED} paintOrder="stroke" stroke={C.bg} strokeWidth={10}>?</text>
      </svg>
    </ThumbFrame>
  );
};
