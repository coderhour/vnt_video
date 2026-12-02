import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Poly, Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-trapezoid-two-segments';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // midline
const VIO = C.violet; // segment through P
const AMB = C.amber; // gap
const RED = C.red;
const PX = 1290; // right panel x

// ---------- geometry: maths coords (y up) -> px ----------
type Geo = ReturnType<typeof mk>;
const mk = (D: Pt, Cc: Pt, A: Pt, B: Pt, k: number, ox: number, oy: number) => {
  const h = A[1];
  const m = (p: Pt): Pt => [ox + p[0] * k, oy - p[1] * k];
  const xL = (y: number) => (A[0] * y) / h;
  const xR = (y: number) => Cc[0] + ((B[0] - Cc[0]) * y) / h;
  const t = (B[0] - A[0]) / (Cc[0] - D[0] + B[0] - A[0]);
  const P: Pt = [A[0] + t * (Cc[0] - A[0]), h * (1 - t)];
  const ym = h / 2;
  const yc = P[1];
  return {
    h, k, m, yM: ym, yC: yc,
    D: m(D), C: m(Cc), A: m(A), B: m(B), P: m(P),
    M: m([xL(ym), ym]), N: m([xR(ym), ym]),
    E: m([xL(yc), yc]), F: m([xR(yc), yc]),
    // maths-y -> px-y
    py: (y: number) => oy - y * k,
    px: (x: number) => ox + x * k,
  };
};
const MAIN = mk([0, 0], [24, 0], [5, 8], [13, 8], 45, 100, 750);
const VAR = mk([0, 0], [40, 0], [12, 10], [22, 10], 27, 90, 750);

const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- drawing helpers (px, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; p?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, p = 1, dash }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, p);
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 10, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const c = (i - (n - 1) / 2) * 14;
        const cx = mx + ux * c;
        const cy = my + uy * c;
        return <line key={i} x1={cx - uy * 16} y1={cy + ux * 16} x2={cx + uy * 16} y2={cy - ux * 16} />;
      })}
    </g>
  );
};

const Chev: React.FC<{ at: Pt; o: number; color?: string }> = ({ at: p, o, color = C.ink }) =>
  o <= 0 ? null : <path d={`M ${p[0] - 9} ${p[1] - 15} L ${p[0] + 9} ${p[1]} L ${p[0] - 9} ${p[1] + 15}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

/** Vertical bracket at x spanning y1..y2, opening to the left (open=-1) or right (open=1). */
const Bracket: React.FC<{ x: number; y1: number; y2: number; color: string; o: number; open?: number }> = ({ x, y1, y2, color, o, open = -1 }) =>
  o <= 0 ? null : <path d={`M ${x + open * 16} ${y1} L ${x} ${y1} L ${x} ${y2} L ${x + open * 16} ${y2}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;

type Labels = { mid: string; cross: string; gap: string };
const LAB_MAIN: Labels = { mid: '16', cross: '12', gap: '2' };
const LAB_VAR: Labels = { mid: '25', cross: '16', gap: '3' };

type FS = {
  poly?: number; letters?: number; par?: number; mid?: number; midL?: number; dots?: number; ticks?: number;
  diag?: number; P?: number; cross?: number; crossL?: number; gap?: number;
  top?: string; bot?: string; topO?: number; botO?: number; topC?: string; botC?: string;
  hLine?: number; hLbl?: string; hC?: string; pm?: number; pc?: number; pg?: number; midW?: number; crossW?: number;
};
const FULL: FS = { poly: 1, letters: 1, mid: 1, midL: 1, dots: 1, ticks: 1, diag: 1, P: 1, cross: 1, crossL: 1, gap: 1 };

/** The trapezoid with every optional layer; `under` is drawn beneath the lines, `children` above. */
const Fig: React.FC<{ g: Geo; s?: FS; lab?: Labels; ls?: number; under?: React.ReactNode; children?: React.ReactNode }> = ({ g, s = {}, lab = LAB_MAIN, ls = 48, under, children }) => {
  const { poly = 0, letters = 0, par = 0, mid = 0, midL = 0, dots = 0, ticks = 0, diag = 0, P = 0, cross = 0, crossL = 0, gap = 0, topO = 1, botO = 1, hLine = 0, pm = 0, pc = 0, pg = 0 } = s;
  const { A, B, C: Cc, D, M, N, E, F, P: Pp } = g;
  const bx = N[0] + 45;
  const hx = A[0];
  return (
    <>
      <Poly pts={[D, Cc, B, A]} color={C.ink} width={7} fill={C.card} fillOpacity={1} progress={poly} />
      {under}
      <Seg a={A} b={Cc} color={C.muted} w={5} p={diag} />
      <Seg a={B} b={D} color={C.muted} w={5} p={diag} />
      <Chev at={lerp(A, B, 0.5)} o={par} color={AMB} />
      <Chev at={lerp(D, Cc, 0.5)} o={par} color={AMB} />
      <Seg a={M} b={N} color={GREEN} w={s.midW ?? 9} p={mid} />
      <Seg a={E} b={F} color={VIO} w={s.crossW ?? 9} p={cross} />
      <Dot p={M} color={GREEN} o={dots} />
      <Dot p={N} color={GREEN} o={dots} />
      <Ticks p={D} q={M} n={1} color={GREEN} o={ticks} />
      <Ticks p={M} q={A} n={1} color={GREEN} o={ticks} />
      <Ticks p={Cc} q={N} n={2} color={GREEN} o={ticks} />
      <Ticks p={N} q={B} n={2} color={GREEN} o={ticks} />
      <Dot p={Pp} color={C.ink} o={P} r={11} />
      {/* gap bracket on the right: guide lines from the two segments' right ends */}
      <Seg a={F} b={[bx, F[1]]} color={AMB} w={4} o={gap} dash="3 11" />
      <Seg a={N} b={[bx, N[1]]} color={AMB} w={4} o={gap} dash="3 11" />
      <Bracket x={bx} y1={F[1]} y2={N[1]} color={AMB} o={gap} open={-1} />
      <Lbl p={[bx + 40, (F[1] + N[1]) / 2]} text={lab.gap} color={AMB} size={ls * (1 + 0.3 * pg)} o={gap} />
      <Lbl p={[M[0] - 60, M[1]]} text={lab.mid} color={GREEN} size={ls * (1 + 0.3 * pm)} o={midL} />
      <Lbl p={[E[0] - 60, E[1]]} text={lab.cross} color={VIO} size={ls * (1 + 0.3 * pc)} o={crossL} />
      {s.top && <Lbl p={[(A[0] + B[0]) / 2, A[1] - 48]} text={s.top} color={s.topC ?? C.ink} size={ls} o={topO} />}
      {s.bot && <Lbl p={[(D[0] + Cc[0]) / 2, D[1] + 56]} text={s.bot} color={s.botC ?? C.ink} size={ls} o={botO} />}
      {hLine > 0 && (
        <>
          <Seg a={A} b={[hx, D[1]]} color={C.ink} w={5} o={hLine} dash="12 10" />
          <Lbl p={[hx - 42, D[1] - 62]} text={s.hLbl ?? 'h'} color={s.hC ?? C.ink} size={ls} o={hLine} />
        </>
      )}
      {children}
      <Lbl p={[A[0] - 40, A[1] - 8]} text="A" o={letters} size={ls} />
      <Lbl p={[B[0] + 40, B[1] - 8]} text="B" o={letters} size={ls} />
      <Lbl p={[Cc[0] + 42, Cc[1] + 30]} text="C" o={letters} size={ls} />
      <Lbl p={[D[0] - 42, D[1] + 30]} text="D" o={letters} size={ls} />
      <Lbl p={[Pp[0] + 6, Pp[1] + (ls >= 60 ? -40 : 40)]} text="P" o={P} size={ls * 0.9} />
    </>
  );
};

/** Angle arc at vertex v between rays v->a and v->b, n concentric arcs (equal-angle marks). */
const arc = (v: Pt, a: Pt, b: Pt, n: number, o: number) => {
  if (o <= 0) return null;
  const ang = (p: Pt) => Math.atan2(p[1] - v[1], p[0] - v[0]);
  let a0 = ang(a), a1 = ang(b);
  let d = a1 - a0;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const sweep = d > 0 ? 1 : 0;
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const r = 52 + i * 14;
        const p0 = [v[0] + r * Math.cos(a0), v[1] + r * Math.sin(a0)];
        const p1 = [v[0] + r * Math.cos(a0 + d), v[1] + r * Math.sin(a0 + d)];
        return <path key={i} d={`M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 ${sweep} ${p1[0]} ${p1[1]}`} fill="none" stroke={AMB} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

const tri = (a: Pt, b: Pt, c: Pt, color: string, o: number) =>
  o <= 0 ? null : <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]} Z`} fill={color} opacity={o} />;

// ---------- right-panel text ----------
const Eq: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x = PX, y, start, end, tex, size = 52, color }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  const o = p * (end == null ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: o, transform: `translateY(${(1 - p) * 18}px)`, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x?: number; y: number; w?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x = PX, y, w = 590, start, end, color = C.ink, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end == null ? 1 : 1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ opacity: o, transform: `translateY(${(1 - ease(f, start, 12)) * 18}px)` }}>
      {children}
    </Text>
  );
};

const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 8));

/** A card with a red edge for the trap products. */
const TrapCard: React.FC<{ y: number; start: number; tex: string; sub: string; active: boolean }> = ({ y, start, tex, sub, active }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: PX, top: y, width: 590, height: 150, background: C.card, borderRadius: 22, borderLeft: `12px solid ${RED}`, boxShadow: active ? '0 8px 28px rgba(239,67,67,0.28)' : '0 4px 14px rgba(30,40,80,0.07)', padding: '10px 24px', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={56} color={RED} />
      <div style={{ fontSize: 34, fontWeight: 800, color: C.muted, marginTop: 2 }}>{sub}</div>
    </div>
  );
};

/** Vertical n-part ruler at x, covering the figure's full height. */
const Ruler: React.FC<{ g: Geo; x: number; n: number; o: number; topColor: string; restColor: string }> = ({ g, x, n, o, topColor, restColor }) => {
  if (o <= 0) return null;
  const y0 = g.A[1];
  const y1 = g.D[1];
  const q = (y1 - y0) / n;
  return (
    <g opacity={o}>
      <line x1={x} y1={y0} x2={x} y2={y0 + q} stroke={topColor} strokeWidth={12} strokeLinecap="round" />
      <line x1={x} y1={y0 + q} x2={x} y2={y1} stroke={restColor} strokeWidth={12} strokeLinecap="round" />
      {Array.from({ length: n + 1 }, (_, i) => (
        <line key={i} x1={x - 16} y1={y0 + q * i} x2={x + 16} y2={y0 + q * i} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      ))}
    </g>
  );
};

// ================= scenes =================

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAIN;
  const s1 = at(scene, 0, 0.3);
  const s2 = at(scene, 0, 0.55);
  return (
    <>
      <Stage>
        <Fig g={g} s={{ ...FULL, letters: 0, ticks: 0, dots: 0 }} />
      </Stage>
      <Text x={PX} y={150} w={590} size={52} weight={900} color={RED} style={fadeUp(f, s1)}>
        The tempting answer
      </Text>
      <div style={{ position: 'absolute', left: PX, top: 230, width: 400, height: 190, background: C.card, borderRadius: 28, borderLeft: `14px solid ${RED}`, boxShadow: '0 8px 28px rgba(239,67,67,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, color: RED, ...fadeUp(f, s1) }}>
        96?
      </div>
      <Stage>
        <Seg a={[PX + 40, 330]} b={[PX + 360, 310]} color={RED} w={12} p={ease(f, s2, 10)} />
      </Stage>
      <Text x={PX} y={440} w={590} size={52} weight={900} color={RED} style={fadeUp(f, s2)}>
        It's wrong
      </Text>
      <Eq y={560} start={5} tex={'\\text{Area}=\\ ?'} size={76} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAIN;
  const s: FS = {
    poly: ease(f, 4, 40),
    letters: ease(f, c(1, 0.1), 10),
    par: ease(f, c(1, 0.3), 10),
    mid: ease(f, c(2, 0.25), 30),
    dots: ease(f, c(2, 0.4), 10),
    ticks: ease(f, c(2, 0.55), 10),
    midL: ease(f, c(2, 0.75), 10),
    diag: ease(f, c(3, 0.1), 30),
    P: ease(f, c(3, 0.3), 8),
    cross: ease(f, c(3, 0.5), 25),
    crossL: ease(f, c(3, 0.85), 10),
    gap: ease(f, c(4, 0.2), 12),
  };
  const items = ['64', '96', '128', '192', '256'];
  return (
    <>
      <Stage>
        <Fig g={g} s={s} />
      </Stage>
      <Eq y={140} start={c(1, 0.4)} tex={'AB\\parallel CD'} size={60} />
      <Eq y={235} start={c(4, 0.6)} tex={'\\text{Area}=\\ ?'} size={60} />
      {items.map((v, i) => (
        <div key={v} style={{ position: 'absolute', left: PX, top: 340 + i * 88, width: 330, ...fadeUp(f, c(5, 0.22 + i * 0.12), 10), background: C.card, borderRadius: 18, padding: '6px 28px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ color: C.muted, fontSize: 38, marginRight: 18 }}>{'ABCDE'[i]}</span>
          {v}
        </div>
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAIN;
  const q = ease(f, c(2, 0.3), 10);
  const s: FS = {
    ...FULL,
    pm: pulse(f, c(0, 0.25), c(0, 0.5)),
    pc: pulse(f, c(0, 0.55), c(0, 0.85)),
    pg: pulse(f, c(1, 0.3), c(1, 0.7)),
    top: '?', bot: '?', topO: q, botO: q, hLine: q, hLbl: '?',
  };
  return (
    <>
      <Stage>
        <Fig g={g} s={s} />
      </Stage>
      <Note y={150} start={c(0, 0.25)} color={GREEN} size={50}>Midline 16</Note>
      <Note y={220} start={c(0, 0.55)} color={VIO} size={50}>Segment through P: 12</Note>
      <Note y={300} start={c(1, 0.3)} color={AMB} size={50}>Gap between them: 2</Note>
      <Note y={450} start={c(2, 0.3)} color={RED} size={54}>bases = ?</Note>
      <Note y={530} start={c(2, 0.5)} color={RED} size={54}>h = ?</Note>
    </>
  );
};

const makePause = (prompt: string, g: Geo, lab: Labels): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={g} s={FULL} lab={lab} />
      </Stage>
      <Text x={120} y={150} w={1050} size={54} weight={900} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={1560} y={470} tick={TICK} />
    </>
  );
};

const Sol1Midline: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAIN;
  const bl = ease(f, c(0, 0.45), 10);
  const s: FS = { ...FULL, top: 'x', bot: 'y', topO: bl, botO: bl, topC: GREEN, botC: VIO, hLine: ease(f, c(3, 0.55), 10), hLbl: 'h', midW: 9 + 5 * pulse(f, c(1, 0.3), c(1, 0.8)) };
  return (
    <>
      <Stage>
        <Fig g={g} s={s} />
      </Stage>
      <Eq y={150} start={c(1, 0.45)} tex={'\\dfrac{x+y}{2}=16'} size={60} />
      <Eq y={300} start={c(2, 0.3)} tex={'x+y=32'} size={60} color={C.green} />
      <Eq y={430} start={c(3, 0.15)} tex={'\\text{Area}=\\text{midline}\\times h'} size={52} />
      <Eq y={510} start={c(3, 0.4)} tex={'=16\\cdot h'} size={56} />
      <Note y={620} start={c(3, 0.6)} color={RED} size={52}>need h</Note>
    </>
  );
};

const Sol1Cross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAIN;
  const { A, B, P, D, C: Cc, E, F } = g;
  const sh = ease(f, c(0, 0.45), 14);
  const dab = ease(f, c(2, 0.2), 14);
  const cab = ease(f, c(5, 0.15), 14);
  const dl = ease(f, c(1, 0.3), 12);
  const epHi = ease(f, c(2, 0.55), 10) * (1 - ease(f, c(5, 0), 10));
  const pfHi = ease(f, c(5, 0.6), 10);
  const s: FS = { ...FULL, top: 'x', bot: 'y', topC: GREEN, botC: VIO, ticks: 0, dots: 0, midL: 0.0, par: ease(f, c(3, 0.1), 10) };
  const mid = (a: Pt, b: Pt, d: number): Pt => {
    const m = lerp(a, b, 0.5);
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [m[0] + (-(b[1] - a[1]) / len) * d, m[1] + ((b[0] - a[0]) / len) * d];
  };
  const fade = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
  const arcO = ease(f, c(0, 0.5), 12) * (1 - ease(f, c(2, 0.1), 10));
  const C_ = Cc;
  return (
    <>
      <Stage>
        <Fig
          g={g}
          s={s}
          under={
            <>
              {tri(A, B, P, GREEN, 0.28 * sh * (1 - ease(f, c(2, 0.1), 10) * 0.6))}
              {tri(Cc, D, P, VIO, 0.2 * sh * (1 - ease(f, c(2, 0.1), 10) * 0.6))}
              {dab > 0 && <path d={`M ${D[0]} ${D[1]} L ${A[0]} ${A[1]} L ${B[0]} ${B[1]} Z`} fill="none" stroke={AMB} strokeWidth={8} strokeDasharray="14 10" opacity={dab * (1 - ease(f, c(5, 0), 10))} strokeLinejoin="round" />}
              {cab > 0 && <path d={`M ${Cc[0]} ${Cc[1]} L ${A[0]} ${A[1]} L ${B[0]} ${B[1]} Z`} fill="none" stroke={AMB} strokeWidth={8} strokeDasharray="14 10" opacity={cab} strokeLinejoin="round" />}
            </>
          }
        >
          {arc(A, B, Cc, 1, arcO)}
          {arc(Cc, D, A, 1, arcO)}
          {arc(B, A, D, 2, arcO)}
          {arc(D, C_, B, 2, arcO)}
          <Seg a={E} b={P} color={VIO} w={16} o={epHi} />
          <Seg a={P} b={F} color={VIO} w={16} o={pfHi} />
        </Fig>
      </Stage>
      <Note x={120} y={150} w={700} start={0} color={C.green} size={50}>x + y = 32</Note>
      <Eq y={135} start={c(1, 0.5)} end={c(6, 0.2)} tex={'AP:PC=BP:PD'} size={54} />
      <Eq y={205} start={c(1, 0.6)} end={c(6, 0.2)} tex={'=x:y'} size={54} />
      <Eq y={285} start={c(3, 0.35)} end={c(6, 0.2)} tex={'\\dfrac{DP}{DB}=\\dfrac{y}{x+y}'} size={54} />
      <Eq y={455} start={c(4, 0.45)} end={c(6, 0.2)} tex={'EP=\\dfrac{xy}{x+y}'} size={54} color={VIO} />
      <Eq y={620} start={c(5, 0.7)} end={c(6, 0.2)} tex={'PF=\\dfrac{xy}{x+y}'} size={54} color={VIO} />
      <Eq y={170} start={c(6, 0.45)} tex={'12=\\dfrac{2xy}{x+y}'} size={60} />
      <Eq y={355} start={c(7, 0.2)} tex={'12=\\dfrac{2xy}{32}'} size={60} />
      <Eq y={545} start={c(7, 0.6)} tex={'xy=192'} size={72} color={C.green} />
    </>
  );
};

const Sol1Bases: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAIN;
  const lb = ease(f, c(2, 0.6), 10);
  const s: FS = { ...FULL, top: lb > 0.5 ? '8' : 'x', bot: lb > 0.5 ? '24' : 'y', topC: lb > 0.5 ? GREEN : GREEN, botC: VIO, ticks: 0, dots: 0 };
  const X: React.FC<{ y: number; start: number }> = ({ y, start }) => (
    <svg width={64} height={64} viewBox="0 0 64 64" style={{ position: 'absolute', left: PX + 400, top: y + 4, ...fadeUp(f, start) }}>
      <circle cx={32} cy={32} r={30} fill={RED} />
      <path d="M20 20 L44 44 M44 20 L20 44" stroke="#fff" strokeWidth={7} strokeLinecap="round" />
    </svg>
  );
  return (
    <>
      <Stage>
        <Fig g={g} s={s} />
      </Stage>
      <Eq y={135} start={c(0, 0.45)} tex={'x+y=32'} size={54} />
      <Eq y={205} start={c(0, 0.7)} tex={'xy=192'} size={54} />
      <Eq y={270} start={c(1, 0.1)} tex={'16\\cdot16=256'} size={58} />
      <X y={268} start={c(1, 0.3)} />
      <Eq y={380} start={c(1, 0.5)} tex={'12\\cdot20=240'} size={58} />
      <X y={378} start={c(1, 0.7)} />
      <Note y={470} start={c(1, 0.75)} color={RED} size={40}>both too big</Note>
      <Eq y={560} start={c(2, 0.15)} tex={'8\\cdot24=192'} size={66} color={C.green} />
      <svg width={64} height={64} viewBox="0 0 64 64" style={{ position: 'absolute', left: PX + 440, top: 568, ...fadeUp(f, c(2, 0.3)) }}>
        <circle cx={32} cy={32} r={30} fill={C.green} />
        <path d="M17 33 L28 44 L47 21" stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );
};

const Sol1Height: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAIN;
  const rx = 1245;
  const q = (g.D[1] - g.A[1]) / 4;
  const y1 = g.A[1] + q; // P's tick
  const y2 = g.A[1] + 2 * q; // midline tick
  const ru = ease(f, c(1, 0.1), 12);
  const dh = ease(f, c(1, 0.35), 12);
  const s: FS = { ...FULL, top: '8', bot: '24', topC: GREEN, botC: VIO, ticks: 0, dots: 0, hLine: ease(f, c(5, 0.45), 10), hLbl: '8', hC: C.green, pc: pulse(f, c(2, 0.2), c(2, 0.7)), pm: pulse(f, c(3, 0.2), c(3, 0.7)) };
  const a1 = ease(f, c(2, 0.3), 10);
  const a2 = ease(f, c(3, 0.3), 10);
  const a3 = ease(f, c(4, 0.2), 10);
  const ring = (y: number, o: number) => (o <= 0 ? null : <circle cx={rx} cy={y} r={20} fill="none" stroke={AMB} strokeWidth={6} opacity={o} />);
  return (
    <>
      <Stage>
        <Fig g={g} s={s}>
          <Seg a={[g.P[0], g.A[1]]} b={g.P} color={GREEN} w={7} dash="12 9" o={dh} />
          <Seg a={g.P} b={[g.P[0], g.D[1]]} color={VIO} w={7} dash="12 9" o={dh} />
          <Ruler g={g} x={rx} n={4} o={ru} topColor={GREEN} restColor={VIO} />
          {ring(y1, a1 * (1 - ease(f, c(3, 0), 10) * 0.5))}
          {ring(y2, a2)}
          <Bracket x={rx - 18} y1={y1} y2={y2} color={AMB} o={a3} open={-1} />
          <Lbl p={[rx + 42, (g.A[1] + y1) / 2]} text="1" color={GREEN} o={dh} size={50} />
          <Lbl p={[rx + 42, (y1 + g.D[1]) / 2]} text="3" color={VIO} o={dh} size={50} />
          <Lbl p={[rx - 45, g.A[1] - 52]} text="4 parts" color={C.ink} o={ru} size={44} />
        </Fig>
      </Stage>
      <Eq x={1340} y={150} start={c(0, 0.5)} tex={'8:24=1:3'} size={60} />
      <Eq x={1340} y={265} start={c(4, 0.45)} tex={'\\text{gap}=\\tfrac14\\,h'} size={54} color={AMB} />
      <Eq x={1340} y={365} start={c(5, 0.25)} tex={'\\tfrac14\\,h=2'} size={58} />
      <Eq x={1340} y={465} start={c(5, 0.55)} tex={'h=8'} size={66} color={C.green} />
      <Eq x={1340} y={535} start={c(6, 0.45)} tex={'16\\times8'} size={66} />
      <Answer x={1500} y={750} value="128" start={c(6, 0.97)} chime={CHIME} />
      <Note x={1640} y={720} w={250} start={c(6, 0.98)} color={C.green} size={46}>Choice C</Note>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAIN;
  const { A, B, D, C: Cc } = g;
  const slideStart = c(1, 0.3);
  const slideEnd = c(1, 0.97);
  const u = ease(f, slideStart, slideEnd - slideStart);
  const ruler = Math.min(1, Math.max(0, (f - slideStart + 6) / 8)) * (1 - ease(f, c(2, 0), 8));
  const y = A[1] + (D[1] - A[1]) * u;
  const t = (y - A[1]) / (D[1] - A[1]);
  const xl = A[0] + (D[0] - A[0]) * t;
  const xr = B[0] + (Cc[0] - B[0]) * t;
  const hs = ease(f, c(4, 0.25), 10);
  const bx = 1245;
  const bo = hs * (1 - ease(f, c(6, 0.35), 10));
  const lb = ease(f, c(5, 0.3), 10);
  const s: FS = {
    ...FULL,
    ticks: 1,
    top: '16 − h', bot: '16 + h', topO: lb, botO: lb,
    hLine: hs, hLbl: 'h',
    pc: pulse(f, c(2, 0.15), c(2, 0.4)), pm: pulse(f, c(2, 0.4), c(2, 0.65)), pg: pulse(f, c(2, 0.55), c(2, 0.9)),
  };
  const nine = ease(f, c(9, 0.15), 12);
  return (
    <>
      <Stage>
        <Fig g={g} s={s}>
          {ruler > 0 && <line x1={xl} y1={y} x2={xr} y2={y} stroke={C.blue} strokeWidth={10} strokeLinecap="round" opacity={ruler} />}
          <Bracket x={bx} y1={A[1]} y2={g.M[1]} color={AMB} o={bo} open={-1} />
          <Bracket x={bx} y1={g.M[1]} y2={D[1]} color={AMB} o={bo} open={-1} />
          <Lbl p={[bx + 50, (A[1] + g.M[1]) / 2]} text="h/2" color={AMB} o={bo} size={48} />
          <Lbl p={[bx + 50, (D[1] + g.M[1]) / 2]} text="h/2" color={AMB} o={bo} size={48} />
        </Fig>
      </Stage>
      <Eq y={140} start={c(2, 0.3)} end={c(4, 0.1)} tex={'12\\to16:\\ +4'} size={56} />
      <Eq y={225} start={c(2, 0.7)} end={c(4, 0.1)} tex={'\\text{gap}=2'} size={56} color={AMB} />
      <Eq y={325} start={c(3, 0.3)} end={c(4, 0.1)} tex={'\\dfrac{4}{2}=2\\ \\text{per unit}'} size={56} color={C.green} />
      <Eq y={150} start={c(4, 0.5)} end={c(6, 0.1)} tex={'\\tfrac{h}{2}\\ \\text{each way}'} size={54} color={AMB} />
      <Eq y={250} start={c(5, 0.15)} end={c(6, 0.1)} tex={'\\tfrac{h}{2}\\times2=h'} size={54} />
      <Eq y={130} start={c(6, 0.45)} tex={'12=\\dfrac{2xy}{x+y}'} size={56} />
      <Eq y={280} start={c(7, 0.3)} tex={'12=\\dfrac{2(16-h)(16+h)}{32}'} size={44} />
      <Eq y={425} start={c(7, 0.65)} tex={'12=\\dfrac{256-h^2}{16}'} size={52} />
      <Eq y={570} start={c(8, 0.2)} tex={'h^2=64,\\ h=8'} size={56} />
      <Eq y={660} start={c(8, 0.6)} tex={'16\\times8=128'} size={62} color={C.green} />
      {nine > 0 && (
        <div style={{ position: 'absolute', left: 120, top: 130, width: 1000, background: C.card, borderRadius: 24, borderLeft: `12px solid ${C.primary}`, padding: '14px 30px', fontSize: 50, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', opacity: nine, transform: `translateY(${(1 - nine) * 16}px)` }}>
          Bases not nice? Use the rate.
        </div>
      )}
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAIN;
  const w = (a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));
  const l0 = w(c(0, 0.3), c(1, 0));
  const l1 = w(c(1, 0.1), c(2, 0));
  const l2 = w(c(2, 0.3), c(3, 0));
  const l3 = w(c(3, 0.3), c(4, 0));
  const l4 = ease(f, c(4, 0.3), 8);
  const s: FS = { ...FULL, top: '8', bot: '24', topC: GREEN, botC: VIO, ticks: 0, dots: 0, hLine: l0 + l1 * 0, hLbl: '8', crossW: 9 + 9 * l0 + 9 * l1, midW: 9 + 9 * l1 };
  return (
    <>
      <Stage>
        <Fig g={g} s={s}>
          <Seg a={g.D} b={g.C} color={RED} w={14} o={l2 + l3} />
          <Seg a={g.A} b={g.B} color={RED} w={14} o={l2 + l4} />
        </Fig>
      </Stage>
      <Note x={120} y={140} w={1000} start={c(1, 0.2)} end={c(2, 0)} color={C.ink} size={52}><span style={{ color: GREEN }}>midline 16</span> {'>'} <span style={{ color: VIO }}>12</span></Note>
      <TrapCard y={130} start={c(0, 0.3)} tex={'96=12\\times8'} sub="segment through P × height" active={l0 + l1 > 0.5} />
      <TrapCard y={295} start={c(2, 0.3)} tex={'256=32\\times8'} sub="both bases added, no halving" active={l2 > 0.5} />
      <TrapCard y={460} start={c(3, 0.3)} tex={'192=24\\times8'} sub="long base × height (also x · y)" active={l3 > 0.5} />
      <TrapCard y={625} start={c(4, 0.3)} tex={'64=8\\times8'} sub="short base × height" active={l4 > 0.5} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = VAR;
  const s: FS = {
    poly: ease(f, 4, 30), letters: ease(f, 20, 10),
    mid: ease(f, c(0, 0.2), 25), dots: ease(f, c(0, 0.3), 10), ticks: ease(f, c(0, 0.4), 10), midL: ease(f, c(0, 0.45), 10),
    diag: ease(f, c(0, 0.45), 25), P: ease(f, c(0, 0.6), 8), cross: ease(f, c(0, 0.65), 20), crossL: ease(f, c(0, 0.8), 10),
    gap: ease(f, c(0, 0.9), 12),
  };
  return (
    <>
      <Stage>
        <Fig g={g} s={s} lab={LAB_VAR} />
      </Stage>
      <Eq y={150} start={c(1, 0.2)} tex={'\\text{Area}=\\ ?'} size={72} />
      <Note y={290} start={c(0, 0.45)} color={GREEN} size={50}>Midline 25</Note>
      <Note y={360} start={c(0, 0.7)} color={VIO} size={50}>Segment through P: 16</Note>
      <Note y={430} start={c(0, 0.92)} color={AMB} size={50}>Gap: 3</Note>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = VAR;
  const rx = 1245;
  const q = (g.D[1] - g.A[1]) / 5;
  const y1 = g.A[1] + q;
  const ru = ease(f, c(2, 0.15), 12);
  const lb = ease(f, c(1, 0.85), 10);
  const hs = ease(f, c(3, 0.6), 10);
  const s: FS = { ...FULL, top: '10', bot: '40', topC: GREEN, botC: VIO, topO: lb, botO: lb, hLine: hs, hLbl: '10', hC: C.green };
  const end = c(4, 0);
  return (
    <>
      <Stage>
        <Fig g={g} s={s} lab={LAB_VAR}>
          <Ruler g={g} x={rx} n={5} o={ru} topColor={GREEN} restColor={VIO} />
          <circle cx={rx} cy={y1} r={20} fill="none" stroke={AMB} strokeWidth={6} opacity={ru} />
          <circle cx={rx} cy={g.M[1]} r={20} fill="none" stroke={AMB} strokeWidth={6} opacity={ease(f, c(3, 0.15), 10)} />
          <Lbl p={[rx - 78, y1]} text="1/5" color={AMB} o={ru} size={46} />
          <Lbl p={[rx - 78, g.M[1]]} text="1/2" color={AMB} o={ease(f, c(3, 0.15), 10)} size={46} />
        </Fig>
      </Stage>
      <Eq y={140} start={c(0, 0.5)} end={end} tex={'x+y=50'} size={54} />
      <Eq y={235} start={c(1, 0.12)} end={end} tex={'\\dfrac{2xy}{50}=16'} size={54} />
      <Eq y={385} start={c(1, 0.45)} end={end} tex={'xy=400'} size={54} color={C.green} />
      <Eq y={445} start={c(1, 0.8)} end={end} tex={'10+40=50\\ \\checkmark'} size={48} color={C.green} />
      <Eq y={510} start={c(1, 0.9)} end={end} tex={'10\\cdot40=400\\ \\checkmark'} size={48} color={C.green} />
      <Eq y={580} start={c(2, 0.4)} end={end} tex={'1:4'} size={52} />
      <Eq y={650} start={c(3, 0.15)} end={end} tex={'\\tfrac12-\\tfrac15=\\tfrac{3}{10}'} size={52} />
      <Eq y={730} start={c(3, 0.55)} end={end} tex={'\\tfrac{3}{10}h=3,\\ h=10'} size={52} color={C.green} />
      <Eq y={200} start={c(4, 0.35)} tex={'25\\times10'} size={70} />
      <Answer x={1560} y={560} value="250" start={c(4, 0.95)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const g = MAIN;
  return (
    <>
      <Stage>
        <Fig g={g} s={{ ...FULL, crossL: 0, midL: 0 }} />
      </Stage>
      <div style={{ position: 'absolute', left: PX, top: 150, width: 590, background: C.card, borderRadius: 24, borderLeft: `12px solid ${VIO}`, padding: '16px 28px', fontSize: 46, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', ...fadeUp(f, c(0, 0.3)) }}>
        Diagonals cut each other in the ratio of the bases
      </div>
      <div style={{ position: 'absolute', left: PX, top: 450, width: 590, background: C.card, borderRadius: 24, borderLeft: `12px solid ${GREEN}`, padding: '16px 28px', fontSize: 46, fontWeight: 900, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', ...fadeUp(f, c(2, 0.3)) }}>
        Area = midline × height
      </div>
      <SignOff start={at(scene, 3, 0.1)} text="Now go try the variant again without me!" />
      <Confetti x={960} y={380} start={at(scene, 3, 0.3)} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('What is the area of the trapezoid?', MAIN, LAB_MAIN),
  'sol1-midline': Sol1Midline,
  'sol1-cross': Sol1Cross,
  'sol1-bases': Sol1Bases,
  'sol1-height': Sol1Height,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause('Midline 25, segment 16, gap 3: area?', VAR, LAB_VAR),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + the main trapezoid with both segments, no answer, no bases/height.
const TG = mk([0, 0], [24, 0], [5, 8], [13, 8], 26, 36, 430);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Think', "it's", <span style={{ color: C.red }}>96?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Fig g={TG} s={{ ...FULL, ticks: 0, dots: 0, letters: 0, midW: 10, crossW: 10 }} ls={60}>
        <Lbl p={[TG.m([12, 2])[0], TG.m([12, 2])[1]]} text="Area?" size={56} color={C.ink} />
      </Fig>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void clamp;
