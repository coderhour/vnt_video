import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark, Text } from '../../lib/ui';

export const SLUG = '2026-11-15-cevians-midpoint-third';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GREEN = C.primary; // segment AD
const VIO = C.violet; // segment BE
const ORG = '#f59e0b'; // helper line DF
const DARK = '#333333';

// ---------- geometry: the bank's figure (SVG units), mapped to pixels by a view ----------
const A0: Pt = [91.8, 30];
const B0: Pt = [30, 200];
const C0: Pt = [246.4, 200];
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
type View = { ox: number; oy: number; s: number };
const view = (ox: number, oy: number, s: number): View => ({ ox, oy, s });
const MV = view(80, 20, 3.6); // X = 80 + 3.6x, Y = 20 + 3.6y
const pxOf = (v: View) => (p: Pt): Pt => [v.ox + v.s * p[0], v.oy + v.s * p[1]];

/** AE = k * EC. Returns every named point in pixels. */
const geo = (k: number, v: View) => {
  const m = pxOf(v);
  const D0 = lerp(B0, C0, 0.5);
  return {
    A: m(A0),
    B: m(B0),
    C: m(C0),
    D: m(D0),
    E: m(lerp(A0, C0, k / (k + 1))),
    F: m(lerp(A0, C0, (2 * k + 1) / (2 * k + 2))),
    P: m(lerp(A0, D0, (2 * k) / (2 * k + 1))),
  };
};
type G = ReturnType<typeof geo>;
const pl = (a: Pt, b: Pt, t: number) => lerp(a, b, t);

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) => {
  if (o <= 0 || p <= 0) return null;
  const e = lerp(a, b, Math.min(1, p));
  return <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;
};

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color?: string; r?: number; o?: number }> = ({ p, color = DARK, r = 10, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />;

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 30 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={8} opacity={o} />;

const Shade: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={o} />;

/** Unit normal of ab pointing away from `from`. */
const outward = (a: Pt, b: Pt, from: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let n: Pt = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  const mx = (a[0] + b[0]) / 2 - from[0];
  const my = (a[1] + b[1]) / 2 - from[1];
  if (mx * n[0] + my * n[1] < 0) n = [-n[0], -n[1]];
  return n;
};

/** n tick marks across segment ab at fraction t. */
const Tk: React.FC<{ a: Pt; b: Pt; t?: number; n?: number; color?: string; o: number; len?: number }> = ({ a, b, t = 0.5, n = 1, color = DARK, o, len = 16 }) => {
  if (o <= 0) return null;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / l;
  const uy = (b[1] - a[1]) / l;
  const c = lerp(a, b, t);
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const d = (i - (n - 1) / 2) * 14;
        const cx = c[0] + ux * d;
        const cy = c[1] + uy * d;
        return <line key={i} x1={cx - uy * len} y1={cy + ux * len} x2={cx + uy * len} y2={cy - ux * len} />;
      })}
    </g>
  );
};

/** Chevron showing "parallel" on ab at fraction t. */
const Par: React.FC<{ a: Pt; b: Pt; t?: number; color: string; o: number }> = ({ a, b, t = 0.5, color, o }) => {
  if (o <= 0) return null;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / l;
  const uy = (b[1] - a[1]) / l;
  const c = lerp(a, b, t);
  const arm = 20;
  const h = (s: number): Pt => [c[0] - arm * (ux * Math.cos(0.6) - s * uy * Math.sin(0.6)), c[1] - arm * (uy * Math.cos(0.6) + s * ux * Math.sin(0.6))];
  const tip: Pt = [c[0] + ux * 6, c[1] + uy * 6];
  return <path d={`M ${h(1).join(' ')} L ${tip.join(' ')} L ${h(-1).join(' ')}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={o} />;
};

/** n arcs at vertex v between the directions towards p and q. */
const Arc: React.FC<{ v: Pt; p: Pt; q: Pt; r?: number; n?: number; color: string; o: number }> = ({ v, p, q, r = 64, n = 1, color, o }) => {
  if (o <= 0) return null;
  const u = (t: Pt): Pt => {
    const l = Math.hypot(t[0] - v[0], t[1] - v[1]);
    return [(t[0] - v[0]) / l, (t[1] - v[1]) / l];
  };
  const u1 = u(p);
  const u2 = u(q);
  const sweep = u1[0] * u2[1] - u1[1] * u2[0] > 0 ? 1 : 0;
  return (
    <g opacity={o} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const rr = r + i * 14;
        return <path key={i} d={`M ${v[0] + u1[0] * rr} ${v[1] + u1[1] * rr} A ${rr} ${rr} 0 0 ${sweep} ${v[0] + u2[0] * rr} ${v[1] + u2[1] * rr}`} />;
      })}
    </g>
  );
};

/** A measuring bracket beside ab, offset `off` px along the unit normal `n`, with its label. */
const Bracket: React.FC<{ a: Pt; b: Pt; n: Pt; off: number; label: string; color?: string; o: number; size?: number; gap?: number }> = ({ a, b, n, off, label, color = DARK, o, size = 48, gap = 40 }) => {
  if (o <= 0) return null;
  const a1: Pt = [a[0] + n[0] * off, a[1] + n[1] * off];
  const b1: Pt = [b[0] + n[0] * off, b[1] + n[1] * off];
  const cap = 8;
  const mid = lerp(a1, b1, 0.5);
  return (
    <g opacity={o}>
      <line x1={a1[0]} y1={a1[1]} x2={b1[0]} y2={b1[1]} stroke={color} strokeWidth={5} strokeLinecap="round" />
      <line x1={a1[0]} y1={a1[1]} x2={a1[0] - n[0] * cap} y2={a1[1] - n[1] * cap} stroke={color} strokeWidth={5} strokeLinecap="round" />
      <line x1={b1[0]} y1={b1[1]} x2={b1[0] - n[0] * cap} y2={b1[1] - n[1] * cap} stroke={color} strokeWidth={5} strokeLinecap="round" />
      <Lbl p={[mid[0] + n[0] * gap, mid[1] + n[1] * gap]} text={label} color={color} size={size} />
    </g>
  );
};

/** Seesaw weight badge. */
const Badge: React.FC<{ p: Pt; text: string; color?: string; o?: number; s?: number; r?: number }> = ({ p, text, color = VIO, o = 1, s = 1, r = 36 }) =>
  o <= 0 || s <= 0 ? null : (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
      <circle r={r} fill={color} stroke="#fff" strokeWidth={5} />
      <text fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={48} textAnchor="middle" dominantBaseline="central" y={2}>
        {text}
      </text>
    </g>
  );

const sideLbl = (a: Pt, b: Pt, t: number, d = 58): Pt => {
  const c = lerp(a, b, t);
  return [c[0] - d, c[1]];
};

/** Badge position: a point inside the triangle, `d` px from the vertex towards the centroid. */
const BI = (g: G, k: 'A' | 'B' | 'C' | 'D' | 'E', d = 58): Pt => {
  const c: Pt = [(g.A[0] + g.B[0] + g.C[0]) / 3, (g.A[1] + g.B[1] + g.C[1]) / 3];
  const v = g[k];
  const l = Math.hypot(c[0] - v[0], c[1] - v[1]);
  return [v[0] + ((c[0] - v[0]) / l) * d, v[1] + ((c[1] - v[1]) / l) * d];
};

const lineFrame = (scene: Scene, i: number, t = 0) => at(scene, i, t);

// ---------- the figure ----------
type FigProps = {
  g: G;
  tri?: number;
  ad?: number;
  be?: number;
  lab?: number;
  showD?: number;
  showE?: number;
  showP?: number;
  showF?: number;
  under?: React.ReactNode;
  children?: React.ReactNode;
};
const Fig: React.FC<FigProps> = ({ g, tri = 1, ad = 1, be = 1, lab = 1, showD = 1, showE = 1, showP = 1, showF = 0, under, children }) => {
  const { A, B, C: Cc, D, E, F, P } = g;
  const d = `M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} Z`;
  return (
    <>
      <path d={d} fill={C.card} stroke={DARK} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - tri} />
      {under}
      <Seg a={A} b={D} color={GREEN} w={9} p={ad} />
      <Seg a={B} b={E} color={VIO} w={9} p={be} />
      {children}
      <Dot p={D} o={showD * lab} r={9} />
      <Dot p={E} o={showE * lab} r={9} />
      <Dot p={P} o={showP * lab} r={11} />
      <Dot p={F} o={showF} r={9} color={ORG} />
      <Lbl p={[A[0] - 46, A[1] + 14]} text="A" o={lab} />
      <Lbl p={[B[0] - 46, B[1] + 14]} text="B" o={lab} />
      <Lbl p={[Cc[0] + 46, Cc[1] + 14]} text="C" o={lab} />
      <Lbl p={[D[0], D[1] + 52]} text="D" o={lab * showD} />
      <Lbl p={[E[0] + 54, E[1] + 2]} text="E" o={lab * showE} />
      <Lbl p={[P[0] - 46, P[1] - 32]} text="P" o={lab * showP} />
      <Lbl p={[F[0] + 46, F[1] + 6]} text="F" color={ORG} o={showF * lab} />
    </>
  );
};

const FigStage: React.FC<FigProps> = (p) => (
  <Stage>
    <Fig {...p} />
  </Stage>
);

/** helper line D→F, dashed orange, drawing on with progress p */
const DF: React.FC<{ g: G; p: number; o?: number }> = ({ g, p, o = 1 }) => <Seg a={g.D} b={g.F} color={ORG} w={9} dash="16 12" p={p} o={o} />;

// ---------- right-panel pieces ----------
const X0 = 1060;

const Eq: React.FC<{ x?: number; y: number; start: number; tex: string; size?: number; color?: string; end?: React.ReactNode; style?: React.CSSProperties }> = ({ x = X0, y, start, tex, size = 56, color = C.ink, end, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, start), ...style }}>
      <Tex tex={tex} size={size} color={color} />
      {end}
    </div>
  );
};

const Chip: React.FC<{ x?: number; y: number; start: number; color?: string; children: React.ReactNode; size?: number }> = ({ x = X0, y, start, color = VIO, children, size = 44 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 34px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{children}</div>
  );
};

const Card: React.FC<{ x?: number; y: number; w: number; start: number; border?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ x = X0, y, w, start, border, children, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 28, padding: '22px 34px', fontSize: 46, fontWeight: 700, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `6px solid ${border}` : undefined, ...fadeUp(f, start), ...style }}>
      {children}
    </div>
  );
};

const CHOICES = ['10', '12', '15', '16', '18'];
const ChoiceRow: React.FC<{ x?: number; y: number; start: (i: number) => number; win?: { i: number; from: number } }> = ({ x = X0, y, start, win }) => {
  const f = useCurrentFrame();
  const on = win ? ease(f, win.from, 8) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CHOICES.map((c, i) => {
        const w = win && win.i === i;
        return (
          <div
            key={c}
            style={{
              ...fadeUp(f, start(i), 10),
              background: w ? `rgba(33,196,93,${0.15 * on})` : C.card,
              border: w && on > 0 ? `5px solid ${C.green}` : '5px solid transparent',
              borderRadius: 18,
              padding: '10px 22px',
              fontSize: 46,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              color: w && on > 0 ? C.green : C.ink,
              transform: w ? `scale(${1 + 0.08 * on})` : undefined,
            }}
          >
            <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const T = (s: string) => <Tex tex={s} size={46} />;

// ---------- seesaw icon ----------
type Wt = { u: number; n: string; o: number; color?: string };
const Seesaw: React.FC<{ cx: number; cy: number; unit?: number; items: Wt[]; o: number; half?: number }> = ({ cx, cy, unit = 100, items, o, half = 3 }) =>
  o <= 0 ? null : (
    <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: o }}>
      <path d={`M ${cx} ${cy + 6} L ${cx - 48} ${cy + 86} L ${cx + 48} ${cy + 86} Z`} fill="#b9bfce" />
      <rect x={cx - half * unit - 20} y={cy - 12} width={2 * half * unit + 40} height={24} rx={12} fill={DARK} />
      {Array.from({ length: 2 * half + 1 }, (_, i) => (
        <rect key={i} x={cx + (i - half) * unit - 3} y={cy + 12} width={6} height={16} fill={C.muted} />
      ))}
      {items.map((w, i) => (
        <Badge key={i} p={[cx + w.u * unit, cy - 12 - 38]} text={w.n} o={w.o} s={1} color={w.color} />
      ))}
    </svg>
  );

// ---------- scenes ----------
const gM = geo(2, MV);

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mid = pl(gM.A, gM.D, 0.5);
  const ghost = ease(f, at(scene, 0, 0.35), 8);
  const x = ease(f, at(scene, 0, 0.8), 6);
  const real = Math.sin(Math.max(0, f - at(scene, 0, 0.85)) * 0.25) * 0.5 + 0.5;
  const q = ease(f, at(scene, 0, 0.88), 10);
  return (
    <>
      <FigStage g={gM}>
        <Ring p={gM.P} color={VIO} o={q * (0.4 + 0.6 * real)} r={22 + 14 * real} />
        <Dot p={mid} color={C.red} r={16} o={ghost} />
        <XMark at={mid} size={64} opacity={x} />
        <Lbl p={[gM.P[0] + 56, gM.P[1] + 44]} text="?" color={VIO} size={56} o={q} />
      </FigStage>
      <Card y={250} w={760} start={at(scene, 0, 0.3)} border={C.red} style={{ color: C.red, fontSize: 72, fontWeight: 900, textAlign: 'center' }}>
        <Tex tex="AP = 10\,?" size={78} color={C.red} />
      </Card>
      <Text x={X0 + 380} y={470} w={760} size={62} weight={900} align="center" style={fadeUp(f, at(scene, 0, 0.85))}>
        So where is P?
      </Text>
    </>
  );
};

const QCard: React.FC<{ scene: Scene; marks: number[] }> = ({ scene, marks }) => {
  const f = useCurrentFrame();
  return (
    <Card y={140} w={820} start={0} style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.55, padding: '24px 32px' }}>
      In triangle {T('ABC')}, <Mark on={marks[0]}>D is the midpoint of {T('\\overline{BC}')}</Mark>. E is on {T('\\overline{AC}')}, and{' '}
      <Mark on={marks[1]}>
        {T('AE')} is twice {T('EC')}
      </Mark>
      . {T('\\overline{AD}')} and {T('\\overline{BE}')} cross at <Mark on={marks[2]}>P</Mark>. If <Mark on={marks[3]}>{T('AD = 20')}</Mark>, what is <Mark on={marks[4]}>{T('AP')}</Mark>?
      <span style={{ display: 'none' }}>{f}</span>
    </Card>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gM;
  const nAC = outward(g.A, g.C, g.B);
  const tkBC = ease(f, at(scene, 1, 0.55), 8);
  const br = ease(f, at(scene, 2, 0.5), 10);
  const thick = pulseWin(f, at(scene, 3, 0.3), at(scene, 3, 0.8));
  const ad = ease(f, at(scene, 4, 0.05), 10);
  return (
    <>
      <FigStage g={g}>
        <Tk a={g.B} b={g.D} o={tkBC} />
        <Tk a={g.D} b={g.C} o={tkBC} />
        <Bracket a={g.A} b={g.E} n={nAC} off={78} label="2" o={br} gap={36} />
        <Bracket a={g.E} b={g.C} n={nAC} off={78} label="1" o={br} gap={36} />
        <Seg a={g.A} b={g.D} color={GREEN} w={9 + 6 * thick} />
        <Seg a={g.B} b={g.E} color={VIO} w={9 + 6 * thick} />
        <Lbl p={sideLbl(g.A, g.D, 0.5)} text="20" color={GREEN} size={52} o={ad} />
        <Lbl p={[pl(g.A, g.P, 0.5)[0] + 52, pl(g.A, g.P, 0.5)[1]]} text="?" color={GREEN} o={ad} size={56} />
      </FigStage>
      <QCard scene={scene} marks={[at(scene, 1, 0.5), at(scene, 2, 0.5), at(scene, 3, 0.4), at(scene, 4, 0.1), at(scene, 4, 0.3)]} />
      <ChoiceRow y={640} start={(i) => at(scene, 4, 0.4 + i * 0.1)} />
    </>
  );
};

const pulseWin = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gM;
  const nAC = outward(g.A, g.C, g.B);
  const t3 = ease(f, at(scene, 0, 0.3), 10);
  const hl = pulseWin(f, at(scene, 1, 0.45), at(scene, 2, 0.1)) + (f > at(scene, 1, 0.45) ? 0 : 0);
  const ap = ease(f, at(scene, 1, 0.45), 10);
  return (
    <>
      <FigStage g={g}>
        <Tk a={g.A} b={g.C} t={1 / 3} o={t3} len={22} />
        <Tk a={g.A} b={g.C} t={2 / 3} o={t3} len={22} />
        <Bracket a={g.A} b={g.E} n={nAC} off={78} label="2" o={t3} gap={36} />
        <Bracket a={g.E} b={g.C} n={nAC} off={78} label="1" o={t3} gap={36} />
        <Lbl p={sideLbl(g.A, g.D, 0.5)} text="20" color={GREEN} size={52} o={ease(f, at(scene, 1, 0.05), 10)} />
        <Seg a={g.A} b={g.P} color={GREEN} w={9 + 9 * ap} o={ap} />
        <Lbl p={[pl(g.A, g.P, 0.5)[0] + 52, pl(g.A, g.P, 0.5)[1]]} text="?" color={GREEN} o={ap} size={56} />
        <Ring p={g.P} color={GREEN} o={hl} />
      </FigStage>
      <Card y={170} w={800} start={at(scene, 0, 0.1)} style={{ fontSize: 46 }}>
        {T('\\overline{AC}')} is <b>3 equal pieces</b>
      </Card>
      <Card y={330} w={840} start={at(scene, 1, 0.1)} style={{ fontSize: 42, padding: '22px 28px' }}>
        Whole {T('\\overline{AD}')} is 20.<br />We want only {T('AP')}.
      </Card>
      <div style={{ position: 'absolute', left: X0, top: 520, ...fadeUp(f, at(scene, 2, 0.2)) }}>
        <div style={{ background: C.primarySoft, borderRadius: 24, padding: '14px 36px' }}>
          <Tex tex="AP : PD = \;?" size={64} />
        </div>
      </div>
    </>
  );
};

const makePause = (seconds: number, k: number, adLen: string, textTex: string, showChoices: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const g = geo(k, MV);
  return (
    <>
      <FigStage g={g}>
        <Tk a={g.B} b={g.D} o={1} />
        <Tk a={g.D} b={g.C} o={1} />
        <Lbl p={sideLbl(g.A, g.D, 0.5)} text={adLen} color={GREEN} size={52} />
        <Lbl p={[pl(g.A, g.P, 0.5)[0] + 52, pl(g.A, g.P, 0.5)[1]]} text="?" color={GREEN} size={56} />
      </FigStage>
      <Text x={X0} y={140} w={820} size={52} weight={900} style={fadeUp(f, 4)}>
        <Tex tex={textTex} size={56} />
      </Text>
      {showChoices && <ChoiceRow y={235} start={() => 0} />}
      <Countdown scene={scene} seconds={seconds} x={1470} y={600} tick={TICK} />
    </>
  );
};

const Sol1Line: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gM;
  const dfp = ease(f, at(scene, 1, 0.45), 26);
  const par = ease(f, at(scene, 1, 0.8), 10);
  const s1 = ease(f, at(scene, 2, 0.3), 14);
  const s2 = ease(f, at(scene, 2, 0.65), 14);
  const ang = ease(f, at(scene, 3, 0.3), 10);
  const half = ease(f, at(scene, 4, 0.45), 10);
  const mf = ease(f, at(scene, 6, 0.3), 10);
  return (
    <>
      <FigStage
        g={g}
        showF={ease(f, at(scene, 1, 0.9), 8)}
        under={
          <>
            <Shade pts={[g.C, g.B, g.E]} color={VIO} o={0.13 * s1} />
            <Shade pts={[g.C, g.D, g.F]} color={ORG} o={0.3 * s2} />
          </>
        }
      >
        <DF g={g} p={dfp} />
        <Par a={g.D} b={g.F} t={0.5} color={ORG} o={par} />
        <Par a={g.B} b={g.E} t={0.22} color={VIO} o={par} />
        <Arc v={g.C} p={g.B} q={g.A} r={70} n={1} color={DARK} o={ang} />
        <Arc v={g.D} p={g.C} q={g.F} r={90} n={2} color={ORG} o={ang} />
        <Arc v={g.B} p={g.C} q={g.E} r={90} n={2} color={VIO} o={ang} />
        <Tk a={g.B} b={g.D} o={half} />
        <Tk a={g.D} b={g.C} o={half} />
        <Tk a={g.E} b={g.F} n={2} o={mf} />
        <Tk a={g.F} b={g.C} n={2} o={mf} />
      </FigStage>
      <Chip y={140} start={at(scene, 0, 0.4)} color={ORG}>Strategy: draw a helper line</Chip>
      <Eq y={300} start={at(scene, 4, 0.45)} tex={'CD = \\dfrac{1}{2}\\,CB'} />
      <Eq y={450} start={at(scene, 5, 0.55)} tex={'CF = \\dfrac{1}{2}\\,CE'} />
      <Chip y={620} start={at(scene, 6, 0.3)} color={C.green}>F is the midpoint of EC</Chip>
    </>
  );
};

const Sol1Units: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gM;
  const nAC = outward(g.A, g.C, g.B);
  const u = ease(f, at(scene, 0, 0.1), 14);
  const b0 = ease(f, at(scene, 0, 0.35), 10);
  const b1 = ease(f, at(scene, 1, 0.3), 10);
  const b2 = ease(f, at(scene, 2, 0.3), 10);
  const at6 = (k: number) => pl(g.A, g.C, k / 6);
  return (
    <>
      <FigStage g={g} showF={1}>
        <DF g={g} p={1} />
        {[1, 2, 3, 5].map((k) => (
          <Tk key={k} a={at6(k)} b={at6(k)} o={0} />
        ))}
        <g opacity={u}>
          {[0, 1, 2, 3, 4, 5, 6].map((k) => {
            const c = at6(k);
            return <circle key={k} cx={c[0]} cy={c[1]} r={7} fill={DARK} />;
          })}
        </g>
        <Bracket a={g.A} b={g.E} n={nAC} off={78} label="4" o={b0} gap={36} />
        <Bracket a={g.E} b={g.C} n={nAC} off={78} label="2" o={b0 * (1 - b1)} gap={36} />
        <Bracket a={g.E} b={g.F} n={nAC} off={78} label="1" o={b1} gap={36} />
        <Bracket a={g.F} b={g.C} n={nAC} off={78} label="1" o={b1} gap={36} />
        <Bracket a={g.A} b={g.F} n={nAC} off={140} label="5" color={C.green} o={b2} gap={40} />
      </FigStage>
      <Eq y={150} start={at(scene, 0, 0.3)} tex={'EC = 2\\text{ units}'} />
      <Eq y={270} start={at(scene, 0, 0.6)} tex={'AE = 4\\text{ units}'} />
      <Eq y={420} start={at(scene, 1, 0.3)} tex={'EF = 1,\\quad FC = 1'} />
      <Eq y={570} start={at(scene, 2, 0.35)} tex={'AF = 4 + 1 = 5'} />
    </>
  );
};

const Sol1Ratio: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gM;
  const sh1 = ease(f, at(scene, 0, 0.3), 14);
  const sh2 = ease(f, at(scene, 1, 0.2), 14);
  const thick = ease(f, at(scene, 0, 0.5), 10);
  const reveal = ease(f, at(scene, 3, 0.5), 8);
  return (
    <>
      <FigStage
        g={g}
        showF={1}
        under={
          <>
            <Shade pts={[g.A, g.D, g.F]} color={GREEN} o={0.14 * sh1} />
            <Shade pts={[g.A, g.P, g.E]} color={GREEN} o={0.3 * sh2} />
          </>
        }
      >
        <DF g={g} p={1} />
        <Seg a={g.P} b={g.E} color={VIO} w={9 + 7 * thick} />
        <Par a={g.D} b={g.F} t={0.5} color={ORG} o={thick} />
        <Par a={g.P} b={g.E} t={0.5} color={VIO} o={thick} />
      </FigStage>
      <Eq y={130} start={at(scene, 2, 0.25)} tex={'\\dfrac{AP}{AD} = \\dfrac{AE}{AF} = \\dfrac{4}{5}'} />
      <div style={{ position: 'absolute', left: X0, top: 300, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.02)) }}>
        <Tex tex={'AP = \\dfrac{4}{5}\\times 20'} size={60} />
        <div style={{ opacity: reveal, transform: `scale(${0.8 + 0.2 * reveal})` }}>
          <Tex tex={'= 16'} size={72} color={C.green} />
        </div>
      </div>
      <ChoiceRow y={470} start={() => 0} win={{ i: 3, from: at(scene, 3, 0.88) }} />
      <Answer x={1700} y={690} value="D" start={at(scene, 3, 0.88)} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gM;
  const nAC = outward(g.A, g.C, g.B);
  const sea = ease(f, at(scene, 0, 0.3), 12);
  const wBC = ease(f, at(scene, 2, 0.3), 10);
  const ticks = ease(f, at(scene, 2, 0.1), 8);
  const plank = ease(f, at(scene, 3, 0.2), 10);
  const wA = ease(f, at(scene, 4, 0.55), 10);
  const merge = ease(f, at(scene, 5, 0.3), 20);
  const dBadge = ease(f, at(scene, 5, 0.55), 10);
  const bPos = lerp(BI(g, 'B'), BI(g, 'D'), merge);
  const cPos = lerp(BI(g, 'C'), BI(g, 'D'), merge);
  return (
    <>
      <FigStage g={g}>
        <Tk a={g.B} b={g.D} o={ticks} />
        <Tk a={g.D} b={g.C} o={ticks} />
        <Bracket a={g.A} b={g.E} n={nAC} off={78} label="2" o={plank} gap={36} />
        <Bracket a={g.E} b={g.C} n={nAC} off={78} label="1" o={plank} gap={36} />
        <Badge p={bPos} text="2" o={wBC * (1 - dBadge)} s={pop(f, at(scene, 2, 0.3))} />
        <Badge p={cPos} text="2" o={wBC * (1 - dBadge)} s={pop(f, at(scene, 2, 0.3))} />
        <Badge p={BI(g, 'A')} text="1" o={wA} s={pop(f, at(scene, 4, 0.55))} />
        <Badge p={BI(g, 'D')} text="4" o={dBadge} s={pop(f, at(scene, 5, 0.55))} color={GREEN} />
      </FigStage>
      <Chip y={140} start={at(scene, 0, 0.3)}>Strategy: balance</Chip>
      <Seesaw cx={1480} cy={330} unit={105} o={sea} items={[{ u: -1, n: '2', o: ease(f, at(scene, 1, 0.5), 10) }, { u: 2, n: '1', o: ease(f, at(scene, 1, 0.5), 10) }]} />
      <Eq y={470} start={at(scene, 1, 0.2)} tex={'\\text{weight}\\times\\text{distance}: \\text{left} = \\text{right}'} size={46} />
      <Eq y={590} start={at(scene, 4, 0.6)} tex={'1\\times 2 = 2\\times 1'} />
      <Eq x={1130} y={720} start={at(scene, 5, 0.5)} tex={'2 + 2 = 4'} />
    </>
  );
};

const Sol2Balance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gM;
  const nBE = outward(g.B, g.E, g.A);
  const t5 = ease(f, at(scene, 2, 0.15), 10);
  const t16 = ease(f, at(scene, 2, 0.6), 10);
  const bw = ease(f, at(scene, 3, 0.2), 10);
  const t5be = ease(f, at(scene, 4, 0.35), 10);
  const short = ease(f, at(scene, 1, 0.5), 10);
  return (
    <>
      <FigStage g={g}>
        {[1, 2, 3, 4].map((k) => {
          const p = pl(g.A, g.D, k / 5);
          return <Tk key={k} a={p} b={p} o={0} />;
        })}
        <Seg a={g.P} b={g.D} color={GREEN} w={9 + 9 * short} o={short} />
        {[1, 2, 3, 4].map((k) => (
          <Tk key={k} a={g.A} b={g.D} t={k / 5} len={20} o={t5} />
        ))}
        <Lbl p={sideLbl(g.A, g.P, 0.5, 62)} text="16" color={GREEN} size={52} o={t16} />
        {[1, 2, 3, 4].map((k) => (
          <Tk key={`b${k}`} a={g.B} b={g.E} t={k / 5} len={20} color={VIO} o={t5be} />
        ))}
        <Badge p={BI(g, 'A')} text="1" o={ease(f, at(scene, 0, 0.2), 8)} s={pop(f, at(scene, 0, 0.2))} />
        <Badge p={BI(g, 'D')} text="4" o={ease(f, at(scene, 0, 0.35), 8)} s={pop(f, at(scene, 0, 0.35))} color={GREEN} />
        <Badge p={BI(g, 'B')} text="2" o={bw} s={pop(f, at(scene, 3, 0.2))} />
        <Badge p={BI(g, 'E')} text="3" o={ease(f, at(scene, 3, 0.55), 8)} s={pop(f, at(scene, 3, 0.55))} />
        <Lbl p={[lerp(g.B, g.E, 0.3)[0] + 18, lerp(g.B, g.E, 0.3)[1] + 50]} text="3" color={VIO} size={52} o={ease(f, at(scene, 4, 0.5), 10)} />
        <Lbl p={[lerp(g.B, g.E, 0.8)[0] + 18, lerp(g.B, g.E, 0.8)[1] + 50]} text="2" color={VIO} size={52} o={ease(f, at(scene, 4, 0.5), 10)} />
      </FigStage>
      <Eq y={140} start={at(scene, 1, 0.45)} tex={'AP : PD = 4 : 1'} end={<span style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>heavier = closer</span>} />
      <Eq y={270} start={at(scene, 2, 0.6)} tex={'AP = 4\\times 4 = 16'} />
      <Eq y={410} start={at(scene, 3, 0.5)} tex={'E:\\ 1 + 2 = 3'} />
      <Eq y={530} start={at(scene, 4, 0.2)} tex={'BP : PE = 3 : 2'} />
      <Eq y={640} start={at(scene, 4, 0.55)} tex={'BP = \\dfrac{3}{5}\\,BE'} />
      <span style={{ display: 'none' }}>{nBE[0]}</span>
    </>
  );
};

const Sol2Pick: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gM;
  return (
    <>
      <FigStage g={g} showF={0} />
      <Card y={170} w={820} start={at(scene, 0, 0.1)} style={{ fontSize: 46 }}>
        <b style={{ color: C.primary }}>Pick it when:</b> lines from two corners cross inside a triangle
      </Card>
      <Card y={430} w={820} start={at(scene, 1, 0.1)} border={ORG}>
        Parallel line <span style={{ color: ORG }}>→</span> shows <b>WHY</b>
      </Card>
      <Card y={580} w={820} start={at(scene, 1, 0.5)} border={VIO}>
        Seesaw <span style={{ color: VIO }}>→</span> <b>fast</b>
      </Card>
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

// traps: small figure left
const SV = view(40, 190, 2.6);
const gS = geo(2, SV);

const TrapCard: React.FC<{ y: number; letter: string; val: string; start: number; tex: string; note?: string; dim?: number }> = ({ y, letter, val, start, tex, note, dim = 1 }) => {
  const f = useCurrentFrame();
  const xo = ease(f, start + 8, 8);
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, width: 880, height: 112, background: C.card, borderRadius: 26, border: `6px solid ${C.red}`, display: 'flex', alignItems: 'center', gap: 24, padding: '0 28px', boxShadow: '0 8px 24px rgba(239,67,67,0.12)', ...fadeUp(f, start), opacity: Number(fadeUp(f, start).opacity) * dim }}>
      <div style={{ fontSize: 52, fontWeight: 900, color: C.red, minWidth: 130 }}>
        <span style={{ fontSize: 34, color: C.muted, marginRight: 8 }}>{letter}</span>
        {val}
      </div>
      <div style={{ flex: 1, whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={50} />
        {note && <span style={{ fontSize: 38, fontWeight: 800, color: C.muted, marginLeft: 14 }}>{note}</span>}
      </div>
      <svg width={56} height={56} viewBox="-30 -30 60 60" style={{ opacity: xo }}>
        <XMark at={[0, 0]} size={40} opacity={1} />
      </svg>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gS;
  const mid = pl(g.A, g.D, 0.5);
  const ghost = pulseWin(f, at(scene, 0, 0.3), at(scene, 1, 0.0));
  const x0 = ease(f, at(scene, 0, 0.55), 6) * (1 - ease(f, at(scene, 1, 0.0), 8));
  const bad = ease(f, at(scene, 3, 0.15), 8);
  const fix = ease(f, at(scene, 4, 0.3), 10);
  const dim = 1 - 0.88 * ease(f, at(scene, 6, 0.15), 10);
  const hab = ease(f, at(scene, 6, 0.2), 10);
  const bw = Math.min(bad, 1 - fix * 0);
  return (
    <>
      <FigStage g={g} showF={0}>
        <Dot p={mid} color={C.red} r={14} o={ghost} />
        <XMark at={mid} size={50} opacity={x0} />
        <Badge p={BI(g, 'B')} text={fix > 0.5 ? '2' : '1'} color={fix > 0.5 ? C.green : C.red} o={bad} s={0.9} r={32} />
        <Badge p={BI(g, 'C')} text="2" o={bad} s={0.9} r={32} />
        <Badge p={BI(g, 'D')} text={fix > 0.5 ? '4' : '3'} color={fix > 0.5 ? C.green : C.red} o={bad} s={0.9} r={32} />
      </FigStage>
      <TrapCard y={130} letter="A" val="10" start={at(scene, 0, 0.1)} tex={'\\tfrac{1}{2}\\times 20 = 10'} note="P is lower" dim={dim} />
      <TrapCard y={262} letter="B" val="12" start={at(scene, 1, 0.1)} tex={'\\tfrac{3}{5}\\times 20 = 12'} dim={dim} />
      <div style={{ position: 'absolute', left: 1000, top: 388, display: 'flex', gap: 20, ...fadeUp(f, at(scene, 2, 0.35)), opacity: Number(fadeUp(f, at(scene, 2, 0.35)).opacity) * dim }}>
        <div style={{ background: GREEN, color: '#fff', borderRadius: 22, padding: '8px 26px' }}>
          <Tex tex="AD\ \ 4:1" size={50} color="#fff" />
        </div>
        <div style={{ background: VIO, color: '#fff', borderRadius: 22, padding: '8px 26px' }}>
          <Tex tex="BE\ \ 3:2" size={50} color="#fff" />
        </div>
      </div>
      <TrapCard y={498} letter="C" val="15" start={at(scene, 3, 0.1)} tex={'\\tfrac{3}{4}\\times 20 = 15'} dim={dim} />
      <TrapCard y={630} letter="E" val="18" start={at(scene, 5, 0.1)} tex={'PD = 2,\\ 9:1'} dim={dim} />
      <Card y={330} x={1000} w={880} start={at(scene, 6, 0.2)} border={C.green} style={{ fontSize: 52, fontWeight: 900, textAlign: 'center', opacity: hab, transform: `translateY(${(1 - hab) * 24}px)` }}>
        Don't guess a split from the picture. <span style={{ color: C.primary }}>Prove it.</span>
      </Card>
      <span style={{ display: 'none' }}>{bw}</span>
    </>
  );
};

const gV = geo(3, MV);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gV;
  const nAC = outward(g.A, g.C, g.B);
  const o1 = ease(f, at(scene, 1, 0.2), 10);
  return (
    <>
      <FigStage g={g}>
        <Tk a={g.B} b={g.D} o={ease(f, at(scene, 0, 0.5), 8)} />
        <Tk a={g.D} b={g.C} o={ease(f, at(scene, 0, 0.5), 8)} />
        <Bracket a={g.A} b={g.E} n={nAC} off={78} label="3" o={o1} gap={36} />
        <Bracket a={g.E} b={g.C} n={nAC} off={78} label="1" o={o1} gap={36} />
        <Lbl p={sideLbl(g.A, g.D, 0.5)} text="28" color={GREEN} size={52} o={ease(f, at(scene, 1, 0.55), 10)} />
        <Lbl p={[pl(g.A, g.P, 0.5)[0] + 52, pl(g.A, g.P, 0.5)[1]]} text="?" color={GREEN} o={ease(f, at(scene, 1, 0.75), 10)} size={56} />
      </FigStage>
      <Card y={170} w={820} start={at(scene, 0, 0.15)}>
        Same triangle, {T('D')} is still the midpoint of {T('\\overline{BC}')}.
      </Card>
      <Card y={380} w={840} start={at(scene, 1, 0.1)} style={{ fontSize: 42, padding: '22px 28px' }}>
        {T('AE = 3\\,EC')}, {T('AD = 28')}.<br />What is <Mark on={at(scene, 1, 0.7)}>{T('AP')}</Mark>?
      </Card>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gV;
  const nAC = outward(g.A, g.C, g.B);
  const wA = ease(f, at(scene, 1, 0.15), 10);
  const wBC = ease(f, at(scene, 1, 0.4), 10);
  const wD = ease(f, at(scene, 2, 0.3), 10);
  const t7 = ease(f, at(scene, 3, 0.1), 10);
  const t24 = ease(f, at(scene, 3, 0.62), 8);
  const dfp = ease(f, at(scene, 4, 0.1), 22);
  const bk = ease(f, at(scene, 4, 0.45), 10);
  const chk = ease(f, at(scene, 5, 0.65), 10);
  return (
    <>
      <FigStage g={g} showF={dfp > 0.9 ? 1 : 0}>
        <DF g={g} p={dfp} />
        {[1, 2, 3, 4, 5, 6].map((k) => (
          <Tk key={k} a={g.A} b={g.D} t={k / 7} len={20} o={t7} />
        ))}
        <Lbl p={sideLbl(g.A, g.P, 0.5, 62)} text="24" color={GREEN} size={52} o={t24} />
        <Badge p={BI(g, 'B')} text="3" o={wBC} s={pop(f, at(scene, 1, 0.4))} />
        <Badge p={BI(g, 'C')} text="3" o={wBC} s={pop(f, at(scene, 1, 0.4))} />
        <Badge p={BI(g, 'A')} text="1" o={wA} s={pop(f, at(scene, 1, 0.15))} />
        <Badge p={BI(g, 'D')} text="6" o={wD} s={pop(f, at(scene, 2, 0.3))} color={GREEN} />
        <Bracket a={g.A} b={g.E} n={nAC} off={78} label="6" o={bk} gap={36} />
        <Bracket a={g.E} b={g.C} n={nAC} off={78} label="2" o={bk} gap={36} />
        <Bracket a={g.A} b={g.F} n={nAC} off={140} label="7" color={C.green} o={bk} gap={40} />
      </FigStage>
      <Eq y={130} start={at(scene, 1, 0.7)} tex={'1\\times 3 = 3\\times 1'} />
      <Eq y={250} start={at(scene, 2, 0.55)} tex={'AP : PD = 6 : 1'} />
      <div style={{ position: 'absolute', left: X0, top: 380, display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 3, 0.1)) }}>
        <Tex tex={'6\\times 4'} size={60} />
        <div style={{ opacity: t24, transform: `scale(${0.8 + 0.2 * t24})` }}>
          <Tex tex={'= 24'} size={72} color={C.green} />
        </div>
      </div>
      <Eq y={505} start={at(scene, 5, 0.1)} tex={'\\dfrac{6}{7}\\times 28 = 24'} end={<span style={{ fontSize: 46, fontWeight: 900, color: C.green, opacity: chk }}>✓ matches</span>} />
      <Answer x={1760} y={725} value="24" start={at(scene, 3, 0.9)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = gM;
  const s = ease(f, at(scene, 1, 0.2), 14);
  return (
    <>
      <FigStage
        g={g}
        showF={1}
        under={
          <>
            <Shade pts={[g.A, g.D, g.F]} color={GREEN} o={0.14 * s} />
            <Shade pts={[g.A, g.P, g.E]} color={GREEN} o={0.3 * s} />
          </>
        }
      >
        <DF g={g} p={ease(f, at(scene, 0, 0.5), 20)} />
      </FigStage>
      <Card y={150} w={820} start={at(scene, 0, 0.2)} style={{ fontSize: 46 }}>
        Lines cross in a triangle? <b style={{ color: ORG }}>Draw a parallel line</b> through a midpoint.
      </Card>
      <Eq y={420} start={at(scene, 1, 0.3)} tex={'\\dfrac{AP}{AD} = \\dfrac{AE}{AF}'} />
      <Seesaw cx={1450} cy={690} unit={80} half={4} o={ease(f, at(scene, 2, 0.15), 12)} items={[{ u: -4, n: '1', o: 1 }, { u: 1, n: '4', o: 1, color: GREEN }]} />
      <Text x={X0} y={780} w={820} size={48} weight={900} color={VIO} style={fadeUp(f, at(scene, 2, 0.45))}>
        Two tools, one answer
      </Text>
      <SignOff start={at(scene, 3, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={330} start={at(scene, 3, 0.3)} seed={7} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(5, 2, '20', 'AD = 20,\\ AP = ?', true),
  'sol1-line': Sol1Line,
  'sol1-units': Sol1Units,
  'sol1-ratio': Sol1Ratio,
  sol2: Sol2,
  'sol2-balance': Sol2Balance,
  'sol2-pick': Sol2Pick,
  traps: Traps,
  variant: Variant,
  try2: makePause(5, 3, '28', '\\begin{array}{l}AE = 3\\,EC,\\ AD = 28\\\\ AP = ?\\end{array}', false),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the trap question + the figure, no answer.
export const Thumb: React.FC = () => {
  const g = geo(2, view(0, 38, 2.4));
  const nAC = outward(g.A, g.C, g.B);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Is P halfway', 'down AD?']}>
      <svg viewBox="0 0 690 620" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} showF={0}>
          <Tk a={g.B} b={g.D} o={1} />
          <Tk a={g.D} b={g.C} o={1} />
          <Ring p={g.P} color={C.red} o={1} r={26} />
          <Bracket a={g.A} b={g.E} n={nAC} off={78} label="2" o={1} size={44} gap={34} />
          <Bracket a={g.E} b={g.C} n={nAC} off={78} label="1" o={1} size={44} gap={34} />
        </Fig>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
void fadeTo;
void lineFrame;
