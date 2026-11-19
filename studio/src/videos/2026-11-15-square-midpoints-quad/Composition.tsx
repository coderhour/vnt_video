import { staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-15-square-midpoints-quad';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const AEC = '#f08c00'; // path AE
const BFC = C.blue; // path BF
const GRN = C.primary; // shaded piece
const VIO = C.violet;
const RED = C.red;
const DARK = '#333333';
const X0 = 1000;

// ---------- geometry: maths coordinates (y up) → pixels ----------
type G = { A: Pt; B: Pt; C: Pt; D: Pt; E: Pt; F: Pt; G: Pt; m: (x: number, y: number) => Pt; s: number; u: number };
const mk = (ox: number, oy: number, u: number, s = 10): G => {
  const m = (x: number, y: number): Pt => [ox + u * x, oy - u * y];
  return { A: m(0, 0), B: m(s, 0), C: m(s, s), D: m(0, s), E: m(s, s / 2), F: m(s / 2, s), G: m(0.8 * s, 0.4 * s), m, s, u };
};
const g10 = mk(210, 760, 56);
const g20 = mk(210, 760, 28, 20);
const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const pulse = (f: number, a: number, b: number) => ease(f, a, 6) * (1 - ease(f, b, 6));
const win = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 9, o = 1, dash, p = 1 }) => {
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

const Shade: React.FC<{ pts: Pt[]; color: string; o: number; stroke?: string; sw?: number }> = ({ pts, color, o, stroke, sw = 8 }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} opacity={o} stroke={stroke} strokeWidth={stroke ? sw : 0} strokeLinejoin="round" />;

/** n tick marks across segment ab at fraction t. */
const Tk: React.FC<{ a: Pt; b: Pt; t?: number; n?: number; o: number; len?: number }> = ({ a, b, t = 0.5, n = 1, o, len = 16 }) => {
  if (o <= 0) return null;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / l;
  const uy = (b[1] - a[1]) / l;
  const c = lerp(a, b, t);
  return (
    <g opacity={o} stroke={DARK} strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: n }, (_, i) => {
        const d = (i - (n - 1) / 2) * 14;
        const cx = c[0] + ux * d;
        const cy = c[1] + uy * d;
        return <line key={i} x1={cx - uy * len} y1={cy + ux * len} x2={cx + uy * len} y2={cy - ux * len} />;
      })}
    </g>
  );
};

/** Right-angle square at v between directions towards p and q. */
const RAngle: React.FC<{ v: Pt; p: Pt; q: Pt; size?: number; color?: string; o: number }> = ({ v, p, q, size = 30, color = DARK, o }) => {
  if (o <= 0) return null;
  const u = (t: Pt): Pt => {
    const l = Math.hypot(t[0] - v[0], t[1] - v[1]);
    return [(t[0] - v[0]) / l, (t[1] - v[1]) / l];
  };
  const a = u(p);
  const b = u(q);
  const P1: Pt = [v[0] + a[0] * size, v[1] + a[1] * size];
  const P3: Pt = [v[0] + b[0] * size, v[1] + b[1] * size];
  const P2: Pt = [P1[0] + b[0] * size, P1[1] + b[1] * size];
  return <path d={`M ${P1.join(' ')} L ${P2.join(' ')} L ${P3.join(' ')}`} fill="none" stroke={color} strokeWidth={6} strokeLinejoin="round" opacity={o} />;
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
const Bracket: React.FC<{ a: Pt; b: Pt; n: Pt; off: number; label: string; color?: string; o: number; size?: number; gap?: number }> = ({ a, b, n, off, label, color = DARK, o, size = 48, gap = 38 }) => {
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

const Disc: React.FC<{ p: Pt; text: string; color: string; o: number; r?: number }> = ({ p, text, color, o, r = 30 }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]}) scale(${0.7 + 0.3 * o})`}>
      <circle r={r} fill={color} stroke="#fff" strokeWidth={4} />
      <text fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={r > 32 ? 46 : 44} textAnchor="middle" dominantBaseline="central" y={2}>{text}</text>
    </g>
  );

const Grid: React.FC<{ g: G; o: number }> = ({ g, o }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={C.line} strokeWidth={2.5}>
      {Array.from({ length: g.s + 1 }, (_, i) => (
        <g key={i}>
          <line x1={g.m(i, 0)[0]} y1={g.m(i, 0)[1]} x2={g.m(i, g.s)[0]} y2={g.m(i, g.s)[1]} />
          <line x1={g.m(0, i)[0]} y1={g.m(0, i)[1]} x2={g.m(g.s, i)[0]} y2={g.m(g.s, i)[1]} />
        </g>
      ))}
    </g>
  );

const FLOWERS: [number, number, string][] = [
  [9, 8, '#f06595'],
  [8.2, 6.5, '#f59f0a'],
  [9.4, 9.2, '#7b61ff'],
  [7.2, 9.2, '#f06595'],
  [9.2, 5.7, '#f59f0a'],
  [6.8, 8.8, '#7b61ff'],
];

// ---------- the figure ----------
type FigProps = {
  g: G;
  garden?: number; // 1 = lawn, sand paths and a flower bed; 0 = clean maths figure
  bed?: number; // flower-bed / shaded piece strength 0..1 (clean shade opacity = 0.3 * bed)
  pAE?: number;
  pBF?: number;
  segW?: number;
  segO?: number;
  lab?: number; // A B C D
  labE?: number;
  labF?: number;
  labG?: number;
  dotG?: number;
  gOff?: Pt;
  dim?: number; // 0..1 fade of the paths
  under?: React.ReactNode;
  children?: React.ReactNode;
};
const Fig: React.FC<FigProps> = ({ g, garden = 0, bed = 1, pAE = 1, pBF = 1, segW = 9, segO = 1, lab = 1, labE = 1, labF = 1, labG = 1, dotG = 1, gOff, dim = 0, under, children }) => {
  const { A, B, C: Cc, D, E, F, G: Gp } = g;
  const sq = `M ${A.join(' ')} L ${B.join(' ')} L ${Cc.join(' ')} L ${D.join(' ')} Z`;
  const shade = `M ${Gp.join(' ')} L ${E.join(' ')} L ${Cc.join(' ')} L ${F.join(' ')} Z`;
  const go = gOff ?? [-46, 36];
  return (
    <>
      <path d={sq} fill={C.card} stroke={DARK} strokeWidth={7} strokeLinejoin="round" />
      {garden > 0 && <path d={sq} fill="rgba(33,196,93,0.2)" opacity={garden} />}
      {under}
      <path d={shade} fill={GRN} opacity={0.3 * bed * (1 - garden * 0.3)} />
      {garden > 0 && (
        <g opacity={garden}>
          <Seg a={A} b={E} color="#e6cf9a" w={22} p={pAE} />
          <Seg a={B} b={F} color="#e6cf9a" w={22} p={pBF} />
          {FLOWERS.map(([x, y, c], i) => (
            <circle key={i} cx={g.m(x, y)[0]} cy={g.m(x, y)[1]} r={9 * Math.min(1, bed * 1.2)} fill={c} />
          ))}
        </g>
      )}
      <g opacity={(1 - garden) * (1 - dim) * segO}>
        <Seg a={A} b={E} color={AEC} w={segW} p={pAE} />
        <Seg a={B} b={F} color={BFC} w={segW} p={pBF} />
      </g>
      {children}
      <Dot p={E} o={garden < 1 ? labE : 0} r={9} />
      <Dot p={F} o={garden < 1 ? labF : 0} r={9} />
      <Dot p={Gp} o={garden < 1 ? dotG : 0} r={11} />
      <Lbl p={[A[0] - 42, A[1] + 36]} text="A" o={lab} />
      <Lbl p={[B[0] + 42, B[1] + 36]} text="B" o={lab} />
      <Lbl p={[Cc[0] + 44, Cc[1] - 32]} text="C" o={lab} />
      <Lbl p={[D[0] - 44, D[1] - 32]} text="D" o={lab} />
      <Lbl p={[E[0] + 46, E[1]]} text="E" o={labE} />
      <Lbl p={[F[0], F[1] - 44]} text="F" o={labF} />
      <Lbl p={[Gp[0] + go[0], Gp[1] + go[1]]} text="G" o={labG} />
    </>
  );
};

const FigStage: React.FC<FigProps> = (p) => (
  <Stage>
    <Fig {...p} />
  </Stage>
);

// ---------- right-panel pieces ----------
const Eq: React.FC<{ x?: number; y: number; start: number; tex: string; size?: number; color?: string; end?: React.ReactNode; style?: React.CSSProperties }> = ({ x = X0, y, start, tex, size = 56, color = C.ink, end, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, start), ...style }}>
      <Tex tex={tex} size={size} color={color} />
      {end}
    </div>
  );
};

const Chip: React.FC<{ x?: number; y: number; start: number; color?: string; children: React.ReactNode; size?: number; style?: React.CSSProperties }> = ({ x = X0, y, start, color = VIO, children, size = 44, style }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start), ...style }}>{children}</div>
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

const Ok: React.FC<{ bad?: boolean; o: number }> = ({ bad, o }) => (
  <span style={{ fontSize: 56, fontWeight: 900, color: bad ? RED : C.green, opacity: o }}>{bad ? '✗' : '✓'}</span>
);

const CHOICES = ['15', '16', '20', '24', '25'];
const ChoiceRow: React.FC<{ x?: number; y: number; start: (i: number) => number; pulseAt?: (i: number) => number }> = ({ x = X0, y, start, pulseAt }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14 }}>
      {CHOICES.map((c, i) => {
        const pu = pulseAt ? pulse(f, pulseAt(i), pulseAt(i) + 12) : 0;
        return (
          <div
            key={c}
            style={{
              ...fadeUp(f, start(i), 10),
              background: C.card,
              border: `5px solid ${pu > 0.05 ? GRN : 'transparent'}`,
              borderRadius: 18,
              padding: '10px 18px',
              fontSize: 46,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              transform: `scale(${1 + 0.1 * pu})`,
            }}
          >
            <span style={{ color: C.muted, fontSize: 32, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const T = (s: string) => <Tex tex={s} size={42} />;

const Tag: React.FC<{ p: Pt; text: string; color: string; o: number; size?: number }> = ({ p, text, color, o, size = 44 }) => (
  <Lbl p={p} text={text} color={color} o={o} size={size} />
);

/** Tiny green check disc at a point. */
const Tick: React.FC<{ p: Pt; o: number }> = ({ p, o }) =>
  o <= 0 ? null : (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]})`}>
      <circle r={20} fill={C.green} />
      <path d="M-9 1 L-3 8 L10 -8" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = g10;
  const bed = ease(f, at(scene, 1, 0.1), 16);
  const q = ease(f, at(scene, 1, 0.45), 10);
  const bc = g.m(8.6, 7.6);
  const bob = 1 + 0.08 * Math.sin(Math.max(0, f - at(scene, 1, 0.5)) * 0.3);
  return (
    <>
      <FigStage g={g} garden={1} bed={bed} lab={0} labE={0} labF={0} labG={0} pAE={ease(f, at(scene, 0, 0.3), 22)} pBF={ease(f, at(scene, 0, 0.58), 22)}>
        <g transform={`translate(${bc[0]} ${bc[1]}) scale(${q * bob})`}>
          <circle r={34} fill={VIO} stroke="#fff" strokeWidth={5} />
          <text fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={52} textAnchor="middle" dominantBaseline="central" y={3}>?</text>
        </g>
      </FigStage>
      <Card y={250} w={800} start={at(scene, 0, 0.1)} style={{ fontSize: 66, fontWeight: 900, textAlign: 'center' }}>
        A square garden
      </Card>
      <Card y={420} w={800} start={at(scene, 0, 0.55)} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', color: '#a9822e' }}>
        two straight paths
      </Card>
      <Card y={590} w={800} start={at(scene, 1, 0.2)} border={GRN} style={{ fontSize: 66, fontWeight: 900, textAlign: 'center', color: GRN }}>
        corner flower bed = ?
      </Card>
    </>
  );
};

const PROMPT = (marks: number[]) => (
  <>
    Square {T('ABCD')} has <Mark on={marks[0]}>side length {T('10')}</Mark>. <Mark on={marks[1]}>{T('E')} is the midpoint of {T('\\overline{BC}')}, and {T('F')} is the midpoint of {T('\\overline{CD}')}</Mark>.{' '}
    <Mark on={marks[2]}>{T('\\overline{AE}')} and {T('\\overline{BF}')} meet at {T('G')}</Mark>. What is the area of <Mark on={marks[3]}>the shaded quadrilateral {T('GECF')}</Mark>?
  </>
);

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = g10;
  const garden = 1 - ease(f, 4, 16);
  const labs = ease(f, at(scene, 1, 0.3), 10);
  const side = ease(f, at(scene, 1, 0.5), 10);
  const eT = ease(f, at(scene, 2, 0.25), 10);
  const fT = ease(f, at(scene, 2, 0.6), 10);
  const thick = pulse(f, at(scene, 3, 0.35), at(scene, 3, 0.9));
  const gP = pulse(f, at(scene, 3, 0.5), at(scene, 3, 0.95));
  const glow = pulse(f, at(scene, 4, 0.45), at(scene, 4, 0.95));
  return (
    <>
      <FigStage g={g} garden={garden} bed={1} lab={labs} labE={eT} labF={fT} labG={ease(f, at(scene, 3, 0.5), 8)} segW={9 + 6 * thick} dotG={ease(f, at(scene, 3, 0.5), 8)}>
        <Lbl p={[(g.A[0] + g.B[0]) / 2, g.A[1] + 52]} text="10" color={C.ink} size={52} o={side} />
        <Tk a={g.B} b={g.E} t={0.5} o={eT} />
        <Tk a={g.E} b={g.C} t={0.5} o={eT} />
        <Tk a={g.C} b={g.F} t={0.5} o={fT} n={2} />
        <Tk a={g.F} b={g.D} t={0.5} o={fT} n={2} />
        <Ring p={g.G} color={VIO} o={gP} r={26} />
        <Shade pts={[g.G, g.E, g.C, g.F]} color={GRN} o={0.35 * glow} stroke={GRN} />
        {(['A', 'B', 'C', 'D'] as const).map((k, i) => (
          <Ring key={k} p={g[k]} color={VIO} o={pulse(f, at(scene, 1, 0.15 + i * 0.12), at(scene, 1, 0.3 + i * 0.12)) * 0.9} r={24} />
        ))}
      </FigStage>
      <Chip y={125} start={0} color={VIO} size={38}>AMC 8-style</Chip>
      <Card y={205} w={880} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.55, padding: '22px 30px' }}>
        {PROMPT([at(scene, 1, 0.3), at(scene, 2, 0.2), at(scene, 3, 0.3), at(scene, 4, 0.2)])}
      </Card>
      <ChoiceRow y={660} start={() => 0} pulseAt={(i) => at(scene, 5, 0.1 + i * 0.15)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = g10;
  const order: ['G' | 'E' | 'C' | 'F', number][] = [['G', 0.12], ['E', 0.28], ['C', 0.4], ['F', 0.52]];
  const shadeGlow = ease(f, at(scene, 0, 0.1), 10);
  const q = ease(f, at(scene, 0, 0.7), 10);
  return (
    <>
      <FigStage g={g}>
        <Shade pts={[g.G, g.E, g.C, g.F]} color={GRN} o={0.15 * shadeGlow} />
        {order.map(([k, t]) => (
          <Ring key={k} p={g[k]} color={k === 'G' ? VIO : GRN} o={pulse(f, at(scene, 0, t), at(scene, 0, t + 0.12))} r={28} />
        ))}
        <Tick p={[g.E[0] + 44, g.E[1] - 38]} o={ease(f, at(scene, 0, 0.32), 8)} />
        <Tick p={[g.C[0] + 44, g.C[1] + 22]} o={ease(f, at(scene, 0, 0.44), 8)} />
        <Tick p={[g.F[0] + 44, g.F[1] - 78]} o={ease(f, at(scene, 0, 0.56), 8)} />
        <Lbl p={[g.G[0] + 44, g.G[1] + 24]} text="?" color={VIO} size={60} o={q} />
      </FigStage>
      <Card y={170} w={800} start={at(scene, 0, 0.3)} style={{ fontSize: 44 }}>
        <span style={{ color: C.green, fontWeight: 900 }}>✓</span> {T('E')}, {T('C')}, {T('F')}: known corners
      </Card>
      <Card y={330} w={800} start={at(scene, 0, 0.62)} border={VIO} style={{ fontSize: 44 }}>
        <span style={{ color: VIO, fontWeight: 900 }}>?</span> {T('G')}: where the paths cross
      </Card>
      <Chip y={520} start={at(scene, 1, 0.3)} color={GRN} size={50}>1. Find G</Chip>
      <Chip y={620} start={at(scene, 1, 0.65)} color={VIO} size={50}>2. Find the shaded area</Chip>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  const g = variant ? g20 : g10;
  return (
    <>
      <FigStage g={g} bed={variant ? 0 : 1}>
        {variant && <Shade pts={[g.A, g.B, g.G]} color={VIO} o={0.3} />}
        <Tk a={g.B} b={g.E} o={1} />
        <Tk a={g.E} b={g.C} o={1} />
        <Tk a={g.C} b={g.F} n={2} o={1} />
        <Tk a={g.F} b={g.D} n={2} o={1} />
        <Lbl p={[(g.A[0] + g.B[0]) / 2, g.A[1] + 52]} text={variant ? '20' : '10'} size={52} />
        {variant && <Lbl p={[(g.A[0] + g.B[0]) / 2 - 20, g.A[1] - 38]} text="?" color={VIO} size={56} />}
      </FigStage>
      {variant ? (
        <Card y={135} w={880} start={4} style={{ fontSize: 42 }}>
          Side {T('20')}, {T('E')} and {T('F')} midpoints. Area of triangle {T('ABG')}?
        </Card>
      ) : (
        <>
          <Card y={105} w={880} start={4} style={{ fontSize: 42 }}>
            Area of the shaded {T('GECF')} = ?
          </Card>
          <ChoiceRow y={215} start={() => 0} />
        </>
      )}
      <Countdown scene={scene} seconds={5} x={1470} y={590} tick={TICK} />
      <span style={{ display: 'none' }}>{f}</span>
    </>
  );
};

/** staircase of k steps from p, each `dx` across (px) then `dy` up (px, screen) */
const Stairs: React.FC<{ from: Pt; steps: number; dx: number; dy: number; color: string; shown: number; o?: number; labels?: [string, string]; mid?: number }> = ({ from, steps, dx, dy, color, shown, o = 1, labels, mid = 2 }) => (
  <g opacity={o} stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none">
    {Array.from({ length: steps }, (_, k) => {
      const s = Math.max(0, Math.min(1, shown * steps - k));
      if (s <= 0) return null;
      const p0: Pt = [from[0] + dx * k, from[1] + dy * k];
      const p1: Pt = [p0[0] + dx, p0[1]];
      const p2: Pt = [p1[0], p1[1] + dy];
      return <path key={k} d={`M ${p0.join(' ')} L ${p1.join(' ')} L ${p2.join(' ')}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - s} />;
    })}
    {labels && shown > 0.05 && (
      <>
        <Lbl p={[from[0] + dx * (mid + 0.5), from[1] + dy * mid + 34]} text={labels[0]} color={color} size={44} />
        <Lbl p={[from[0] + dx * (mid + 1) + (dx > 0 ? 32 : -32), from[1] + dy * (mid + 0.5)]} text={labels[1]} color={color} size={44} />
      </>
    )}
  </g>
);

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = g10;
  const u = g.u;
  const grid = ease(f, at(scene, 0, 0.2), 14);
  const sAE = ease(f, at(scene, 1, 0.25), 60);
  const sBF = ease(f, at(scene, 2, 0.3), 60);
  return (
    <>
      <FigStage g={g} bed={0.5} labG={0} dotG={0} labE={1} labF={1} under={<Grid g={g} o={grid} />}>
        <Lbl p={[g.A[0] - 62, g.A[1] - 30]} text="(0,0)" size={36} color={C.muted} o={ease(f, at(scene, 0, 0.35), 10)} />
        <Stairs from={g.A} steps={5} dx={2 * u} dy={-u} color={AEC} shown={sAE} o={1 - 0.7 * ease(f, at(scene, 2, 0.2), 10)} labels={['2', '1']} />
        <Stairs from={g.B} steps={5} dx={-u} dy={-2 * u} color={BFC} shown={sBF} labels={['1', '2']} mid={3} />
      </FigStage>
      <Chip y={150} start={at(scene, 0, 0.5)} color={C.muted}>{'E = (10, 5)'}</Chip>
      <Chip y={240} start={at(scene, 0, 0.7)} color={C.muted}>{'F = (5, 10)'}</Chip>
      <Eq y={380} start={at(scene, 1, 0.7)} tex={'\\text{on } AE:\\ \\text{up} = \\dfrac{1}{2}\\times\\text{across}'} size={50} color={AEC} />
      <Eq y={520} start={at(scene, 2, 0.75)} tex={'\\text{on } BF:\\ 1\\text{ left},\\ 2\\text{ up}'} size={50} color={BFC} />
    </>
  );
};

const Walk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = g10;
  const s1 = ease(f, at(scene, 1, 0.3), 10);
  const s2 = ease(f, at(scene, 2, 0.25), 10);
  const hop = (a: Pt, b: Pt, t: number): Pt => lerp(a, b, t);
  const P0 = g.B;
  const P1 = g.m(9, 2);
  const P2 = g.G;
  const dot = s2 > 0 ? hop(P1, P2, s2) : hop(P0, P1, s1);
  const gl = ease(f, at(scene, 3, 0.3), 10);
  const gap = ease(f, at(scene, 1, 0.6), 10);
  const ae9 = g.m(9, 4.5);
  return (
    <>
      <FigStage g={g} bed={0.5} labG={ease(f, at(scene, 3, 0.2), 8)} dotG={ease(f, at(scene, 3, 0.2), 8)} gOff={[-46, 36]} under={<Grid g={g} o={0.8} />}>
        {/* dashed gap to path AE at the first stop */}
        <Seg a={P1} b={ae9} color={RED} w={6} dash="10 8" o={gap * (1 - s2)} />
        <Dot p={dot} color={BFC} r={17} />
        <XMark at={[P1[0] - 44, P1[1] + 8]} size={30} opacity={0} />
        {/* G guides */}
        <Seg a={g.G} b={g.m(8, 0)} color={C.muted} w={5} dash="10 8" o={gl} />
        <Seg a={g.G} b={g.m(0, 4)} color={C.muted} w={5} dash="10 8" o={gl} />
        <Lbl p={[g.m(8, 0)[0], g.m(8, 0)[1] + 34]} text="8" size={46} color={C.muted} o={gl} />
        <Lbl p={[g.m(0, 4)[0] - 34, g.m(0, 4)[1]]} text="4" size={46} color={C.muted} o={gl} />
      </FigStage>
      <Eq y={135} start={at(scene, 0, 0.3)} tex={'\\text{stop}\\ (\\text{across},\\ \\text{up})\\quad \\text{half of across}'} size={40} color={C.muted} />
      <Eq y={235} start={at(scene, 1, 0.3)} tex={'(9,\\,2):\\ \\dfrac{1}{2}\\cdot 9 = 4.5 \\ne 2'} size={52} end={<Ok bad o={ease(f, at(scene, 1, 0.75), 8)} />} />
      <Eq y={385} start={at(scene, 2, 0.25)} tex={'(8,\\,4):\\ \\dfrac{1}{2}\\cdot 8 = 4'} size={52} end={<Ok o={ease(f, at(scene, 2, 0.7), 8)} />} />
      <Chip y={560} start={at(scene, 3, 0.35)} color={VIO} size={54}>{'G = (8, 4)'}</Chip>
    </>
  );
};

const Split: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = g10;
  const diag = ease(f, at(scene, 0, 0.3), 24);
  const split = ease(f, at(scene, 0, 0.7), 12);
  const xe = g.m(10, 4);
  const yt = g.m(8, 10);
  const hA = ease(f, at(scene, 2, 0.15), 16);
  const hB = ease(f, at(scene, 5, 0.15), 16);
  const triE = [g.G, g.E, g.C];
  const triF = [g.G, g.C, g.F];
  const nIn: Pt = [0, 1];
  return (
    <>
      <FigStage g={g} bed={0} under={<><Grid g={g} o={0.35} /><Shade pts={triE} color={GRN} o={0.4 * split} /><Shade pts={triF} color={VIO} o={0.3 * split} /></>}>
        <Seg a={g.G} b={g.C} color={DARK} w={6} dash="12 9" p={diag} />
        {/* GEC: base EC bracket on the right, height G → line BC */}
        <Bracket a={g.E} b={g.C} n={[1, 0]} off={100} label="5" color={GRN} o={ease(f, at(scene, 1, 0.3), 10) * (1 - ease(f, at(scene, 3, 0.55), 8))} />
        <Seg a={g.G} b={xe} color={GRN} w={7} dash="10 8" p={hA} />
        <Lbl p={[(g.G[0] + xe[0]) / 2 + 4, xe[1] + 34]} text="2" color={GRN} size={44} o={(hA > 0.8 ? 1 : 0) * (1 - ease(f, at(scene, 3, 0.55), 8))} />
        <Disc p={g.m(9.3, 6.7)} text="5" color={GRN} o={ease(f, at(scene, 3, 0.6), 10)} />
        {/* GCF: base CF along the top, height G → top line */}
        <Bracket a={g.F} b={g.C} n={nIn} off={36} label="5" color={VIO} o={ease(f, at(scene, 4, 0.3), 10) * (1 - ease(f, at(scene, 6, 0.55), 8))} gap={36} />
        <Seg a={g.G} b={yt} color={VIO} w={7} dash="10 8" p={hB} />
        <Lbl p={g.m(7.4, 6.1)} text="6" color={VIO} size={44} o={(hB > 0.8 ? 1 : 0) * (1 - ease(f, at(scene, 6, 0.55), 8))} />
        <Disc p={g.m(7.6, 8.4)} text="15" color={VIO} o={ease(f, at(scene, 6, 0.6), 10)} r={36} />
      </FigStage>
      <Chip y={120} start={at(scene, 1, 0.1)} color={GRN} size={40}>Triangle GEC</Chip>
      <Eq y={195} start={at(scene, 2, 0.5)} tex={'10 - 8 = 2'} size={52} />
      <Eq y={285} start={at(scene, 3, 0.2)} tex={'\\dfrac{1}{2}\\cdot 5\\cdot 2 = 5'} size={54} />
      <Chip y={420} start={at(scene, 4, 0.1)} color={VIO} size={40}>Triangle GCF</Chip>
      <Eq y={480} start={at(scene, 5, 0.5)} tex={'10 - 4 = 6'} size={52} />
      <Eq y={570} start={at(scene, 6, 0.2)} tex={'\\dfrac{1}{2}\\cdot 5\\cdot 6 = 15'} size={54} />
      <Eq
        y={705}
        start={at(scene, 7, 0.12)}
        tex={'5 + 15'}
        size={62}
        end={<span style={{ opacity: ease(f, at(scene, 7, 0.78), 8) }}><Tex tex={'= 20'} size={72} color={C.green} /></span>}
      />
      <Answer x={1730} y={540} value="20" start={at(scene, 7, 0.8)} chime={CHIME} />
      <Chip y={335} x={1620} start={at(scene, 7, 0.85)} color={C.green} size={44}>Choice C</Chip>
      <Confetti x={1730} y={540} start={at(scene, 7, 0.82)} seed={11} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = g10;
  const big = ease(f, at(scene, 1, 0.1), 14);
  const small = ease(f, at(scene, 2, 0.15), 12);
  const cut = ease(f, at(scene, 2, 0.55), 14);
  return (
    <>
      <FigStage g={g} bed={0} under={<>
        <Shade pts={[g.B, g.C, g.F]} color={VIO} o={0.16 * big} />
        <Shade pts={[g.B, g.G, g.E]} color={RED} o={0.35 * small} />
        <Shade pts={[g.G, g.E, g.C, g.F]} color={GRN} o={0.3 * cut} />
      </>}>
        <Shade pts={[g.B, g.C, g.F]} color="none" o={big} stroke={VIO} />
        <Lbl p={[g.B[0] + 46, g.B[1] - 110]} text="10" color={VIO} size={52} o={ease(f, at(scene, 1, 0.35), 8) * (1 - ease(f, at(scene, 2, 0.05), 6))} />
        <Lbl p={[(g.F[0] + g.C[0]) / 2 + 10, g.C[1] + 42]} text="5" color={VIO} size={52} o={ease(f, at(scene, 1, 0.5), 8) * (1 - ease(f, at(scene, 2, 0.05), 6))} />
        <Shade pts={[g.B, g.G, g.E]} color="none" o={small} stroke={RED} sw={6} />
      </FigStage>
      <Card y={150} w={870} start={at(scene, 0, 0.2)} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>
        <span style={{ color: VIO }}>big triangle</span> − <span style={{ color: RED }}>small triangle</span>
      </Card>
      <Eq y={330} start={at(scene, 1, 0.55)} tex={'\\text{Area }BCF = \\dfrac{1}{2}\\cdot 10\\cdot 5 = 25'} size={50} />
      <Eq
        y={480}
        start={at(scene, 2, 0.45)}
        tex={'\\text{Area }GECF = 25 - '}
        size={56}
        end={<span style={{ background: RED, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 50, fontWeight: 900 }}>Area BGE = ?</span>}
      />
    </>
  );
};

const rot = (p: Pt, c: Pt, deg: number): Pt => {
  const a = (deg * Math.PI) / 180;
  const dx = p[0] - c[0];
  const dy = p[1] - c[1];
  return [c[0] + dx * Math.cos(a) - dy * Math.sin(a), c[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};

const Turn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = g10;
  const c = g.m(5, 5);
  const t = ease(f, at(scene, 1, 0.12), 54);
  const ang = -90 * t; // visual counter-clockwise
  const tri = [g.A, g.B, g.E];
  const rt = tri.map((p) => rot(p, c, ang));
  const flash = pulse(f, at(scene, 2, 0.15), at(scene, 2, 0.6));
  const inward = (p: Pt): Pt => lerp(p, c, 0.13);
  const names = ['A', 'B', 'E'];
  const l0 = ease(f, at(scene, 0, 0.1), 10);
  const l1 = ease(f, at(scene, 0, 0.5), 10);
  return (
    <>
      <FigStage g={g} bed={0.3} dim={0} labG={1}>
        <Shade pts={tri} color={GRN} o={0.18 * l0} stroke={GRN} sw={7} />
        <Lbl p={[(g.A[0] + g.B[0]) / 2, g.A[1] + 52]} text="10" color={GRN} size={52} o={l0 * (1 - t)} />
        <Lbl p={[g.B[0] + 46, g.B[1] - 140]} text="5" color={GRN} size={52} o={l1 * (1 - t)} />
        <Dot p={c} r={9} color={VIO} o={ease(f, at(scene, 1, 0.05), 8)} />
        {t > 0 && <Shade pts={rt} color={AEC} o={0.22} stroke={AEC} sw={7} />}
        {t > 0 && names.map((n, i) => <Lbl key={n} p={inward(rt[i])} text={n} color={AEC} size={40} o={ease(f, at(scene, 1, 0.12), 6)} />)}
        <Seg a={g.B} b={g.F} color={BFC} w={9 + 8 * flash} o={flash} />
        <Shade pts={[g.B, g.C, g.F]} color="none" o={flash} stroke={AEC} sw={12} />
        <RAngle v={g.G} p={g.E} q={g.B} color={DARK} o={ease(f, at(scene, 3, 0.25), 8)} size={30} />
        <Lbl p={[g.G[0] - 56, g.G[1] - 60]} text="90°" color={DARK} size={44} o={ease(f, at(scene, 3, 0.4), 8)} />
      </FigStage>
      <Chip y={140} start={at(scene, 0, 0.3)} color={GRN} size={42}>ABE: legs 10 and 5</Chip>
      <Chip y={240} start={at(scene, 1, 0.1)} color={AEC} size={42}>Quarter turn about the center</Chip>
      <Eq y={360} start={at(scene, 1, 0.55)} tex={'A \\to B,\\quad B \\to C,\\quad E \\to F'} size={52} color={AEC} />
      <Eq y={480} start={at(scene, 2, 0.35)} tex={'ABE \\to BCF,\\quad AE \\to BF'} size={52} color={C.ink} />
      <Card y={620} w={870} start={at(scene, 3, 0.15)} border={DARK} style={{ fontSize: 44, textAlign: 'center' }}>
        A quarter turn = <b>90°</b>, so <Tex tex={'AE \\perp BF'} size={46} />
      </Card>
    </>
  );
};

const Shapes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = g10;
  const bg = ease(f, at(scene, 0, 0.3), 14);
  const tint = ease(f, at(scene, 1, 0.3), 12);
  const arcs = ease(f, at(scene, 2, 0.3), 10);
  const hyp = ease(f, at(scene, 3, 0.2), 10);
  const hyp2 = ease(f, at(scene, 3, 0.6), 10);
  const mini = ease(f, at(scene, 4, 0.1), 12) * (1 - ease(f, at(scene, 5, 0.02), 8));
  const bar = ease(f, at(scene, 6, 0.1), 12);
  const s6 = ease(f, at(scene, 6, 0.65), 10);
  const f7 = ease(f, at(scene, 7, 0.05), 10);
  // mini triangles (right angle bottom-left, horizontal leg short)
  const bx = 1040;
  const by = 540;
  const sm = 45;
  const tr = (x: number, h: number, w: number): Pt[] => [[x, by], [x + w, by], [x, by - h]];
  const big = tr(bx, 4 * sm, 2 * sm);
  const smt = tr(bx + 2 * sm + 130, 2 * sm, sm);
  return (
    <>
      <FigStage g={g} bed={0.1 + 0.9 * f7} dim={0.5 * (1 - f7)} labG={1}>
        <Shade pts={[g.A, g.B, g.E]} color="none" o={1 - f7} stroke={GRN} sw={8} />
        <Shade pts={[g.B, g.G, g.E]} color={RED} o={0.35 * tint * (1 - f7)} />
        <Shade pts={[g.A, g.G, g.B]} color={GRN} o={0.25 * tint * (1 - f7)} />
        <Shade pts={[g.B, g.C, g.F]} color={VIO} o={0.1 * f7} />
        <Shade pts={[g.B, g.C, g.F]} color="none" o={f7} stroke={VIO} sw={7} />
        <Seg a={g.B} b={g.G} color={DARK} w={8} p={bg} />
        <Seg a={g.A} b={g.E} color={AEC} w={9} />
        <RAngle v={g.G} p={g.E} q={g.B} color={DARK} o={arcs * (1 - f7)} size={26} />
        <RAngle v={g.G} p={g.A} q={g.B} color={DARK} o={arcs * (1 - f7)} size={26} />
        <RAngle v={g.B} p={g.A} q={g.E} color={DARK} o={arcs * (1 - f7)} size={26} />
        <Arc v={g.E} p={g.B} q={g.A} r={70} n={1} color={C.amber} o={arcs * (1 - f7)} />
        <Arc v={g.A} p={g.B} q={g.E} r={86} n={2} color={C.blue} o={arcs * (1 - f7)} />
        <Lbl p={[g.B[0] + 46, g.B[1] - 110]} text="5" color={RED} size={52} o={hyp * (1 - f7)} />
        <Lbl p={[(g.A[0] + g.B[0]) / 2, g.A[1] + 52]} text="10" color={GRN} size={52} o={hyp2 * (1 - f7)} />
      </FigStage>
      <Chip y={125} start={at(scene, 0, 0.5)} color={DARK} size={40}>BG is the height of ABE</Chip>
      <div style={{ opacity: 1 - ease(f, at(scene, 5, 0.02), 8) }}>
        <Card y={200} w={870} start={at(scene, 2, 0.5)} border={C.amber} style={{ fontSize: 44, textAlign: 'center' }}>same angles <span style={{ color: C.muted }}>→</span> same shape
        </Card>
      </div>
      {mini > 0 && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: mini }}>
          <Shade pts={big} color={GRN} o={0.3} stroke={GRN} sw={7} />
          <Shade pts={smt} color={RED} o={0.35} stroke={RED} sw={7} />
          <RAngle v={big[0]} p={big[1]} q={big[2]} o={1} size={22} />
          <RAngle v={smt[0]} p={smt[1]} q={smt[2]} o={1} size={22} />
          <Lbl p={[bx + 2 * sm + 46, by - 2 * sm]} text="10" color={GRN} size={50} />
          <Lbl p={[bx + 2 * sm + 130 + sm + 40, by - sm]} text="5" color={RED} size={50} />
        </svg>
      )}
      <div style={{ opacity: 1 - ease(f, at(scene, 5, 0.02), 8) }}>
        <Eq y={575} start={at(scene, 4, 0.2)} tex={'\\times 2\\text{ wide},\\ \\times 2\\text{ tall} \\Rightarrow \\times 4\\text{ area}'} size={44} />
      </div>
      <Eq y={205} start={at(scene, 5, 0.2)} tex={'\\text{Area }ABE = \\dfrac{1}{2}\\cdot 10\\cdot 5 = 25'} size={50} />
      {bar > 0 && (
        <div style={{ position: 'absolute', left: X0, top: 340, display: 'flex', gap: 8, opacity: bar }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ width: 150, height: 78, borderRadius: 14, background: i === 0 ? RED : GRN, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, at(scene, 6, 0.1 + i * 0.07))})` }}>5</div>
          ))}
        </div>
      )}
      {bar > 0 && (
        <>
          <div style={{ position: 'absolute', left: X0, top: 425, width: 150, textAlign: 'center', fontSize: 38, fontWeight: 800, color: RED, opacity: bar }}>BGE</div>
          <div style={{ position: 'absolute', left: X0 + 158, top: 425, width: 600, textAlign: 'center', fontSize: 38, fontWeight: 800, color: GRN, opacity: bar }}>AGB</div>
        </>
      )}
      <Eq y={480} start={at(scene, 6, 0.4)} tex={'25 \\div 5 = 5,\\ \\text{Area }BGE = 5'} size={40} />
      <Eq y={575} start={at(scene, 7, 0.1)} tex={'\\text{Area }BCF - \\text{Area }BGE'} size={40} />
      <Eq
        y={650}
        start={at(scene, 7, 0.3)}
        tex={'= 25 - 5'}
        size={50}
        end={<span style={{ opacity: ease(f, at(scene, 7, 0.78), 8) }}><Tex tex={'= 20'} size={64} color={C.green} /></span>}
      />
      <Answer x={1790} y={575} value="20" start={at(scene, 7, 0.8)} chime={CHIME} />
      <Chip y={745} start={at(scene, 8, 0.25)} color={VIO} size={38} style={{ padding: '10px 24px' }}>G hard to find? Look for the right angle.</Chip>
      <span style={{ display: 'none' }}>{s6}</span>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = g10;
  const pE = win(f, at(scene, 0, 0.0), at(scene, 1, 0.0));
  const pA = win(f, at(scene, 1, 0.0), at(scene, 4, 0.0));
  const pB = win(f, at(scene, 4, 0.0), at(scene, 6, 0.0));
  const pD = ease(f, at(scene, 6, 0.0), 8);
  const hRed = ease(f, at(scene, 2, 0.2), 14);
  const hGrn = ease(f, at(scene, 3, 0.3), 14);
  const leg = ease(f, at(scene, 4, 0.3), 14);
  const rd = ease(f, at(scene, 5, 0.2), 10);
  const glow = ease(f, at(scene, 5, 0.5), 10);
  const A8 = g.m(8, 0);
  const xe = g.m(10, 4);
  return (
    <>
      <FigStage g={g} bed={0.5 + 0.5 * glow} under={<>
        <Shade pts={[g.B, g.C, g.F]} color={VIO} o={0.18 * pE} />
        <Shade pts={[g.B, g.G, g.E]} color={RED} o={0.3 * pA} />
        <Shade pts={[g.A, A8, g.G]} color={RED} o={0.3 * rd * pB} />
      </>}>
        <Seg a={g.G} b={A8} color={RED} w={7} dash="10 8" p={hRed} o={pA * (1 - 0.6 * hGrn)} />
        <Lbl p={[g.G[0] - 30, (g.G[1] + A8[1]) / 2]} text="4" color={RED} size={46} o={hRed > 0.8 ? pA : 0} />
        <XMark at={[g.G[0], (g.G[1] + A8[1]) / 2 + 52]} size={30} opacity={pA * hGrn * 0.9} />
        <Seg a={g.G} b={xe} color={C.green} w={8} dash="10 8" p={hGrn} o={pA} />
        <Lbl p={[(g.G[0] + xe[0]) / 2, xe[1] + 34]} text="2" color={C.green} size={46} o={hGrn > 0.8 ? pA : 0} />
        <Seg a={g.A} b={A8} color={RED} w={7} dash="10 8" p={leg} o={pB} />
        <Seg a={A8} b={g.G} color={RED} w={7} dash="10 8" p={leg} o={pB} />
        <Seg a={g.A} b={g.G} color={RED} w={7} dash="10 8" p={leg} o={pB} />
        <Lbl p={[(g.A[0] + A8[0]) / 2, g.A[1] - 36]} text="8" color={RED} size={46} o={leg > 0.8 ? pB : 0} />
        <Lbl p={[A8[0] - 30, (A8[1] + g.G[1]) / 2 + 10]} text="4" color={RED} size={46} o={leg > 0.8 ? pB : 0} />
      </FigStage>
      {/* E */}
      <div style={{ opacity: pE }}>
        <Card y={135} w={870} start={0} border={RED} style={{ fontSize: 50, fontWeight: 900, color: RED }}>E: 25</Card>
        <Eq y={268} start={0} tex={'\\dfrac{1}{2}\\cdot 10\\cdot 5 = 25'} size={56} />
        <Chip y={425} x={X0} start={0} color={RED} size={44}>forgot to take away BGE</Chip>
      </div>
      {/* A */}
      <div style={{ opacity: pA }}>
        <Card y={135} w={870} start={0} border={RED} style={{ fontSize: 50, fontWeight: 900, color: RED }}>A: 15 <span style={{ fontSize: 38, color: C.ink, fontWeight: 700 }}> wrong height for BGE</span></Card>
        <Eq y={268} start={at(scene, 2, 0.35)} tex={'\\dfrac{1}{2}\\cdot 5\\cdot 4 = 10'} size={56} color={RED} />
        <Eq y={405} start={at(scene, 2, 0.7)} tex={'25 - 10 = 15'} size={56} color={RED} />
        <Card y={530} w={870} start={at(scene, 3, 0.4)} border={C.green} style={{ fontSize: 42 }}>
          BE is on the right side, so the height goes <b>sideways</b>: 2
        </Card>
      </div>
      {/* B */}
      <div style={{ opacity: pB }}>
        <Card y={135} w={870} start={0} border={RED} style={{ fontSize: 50, fontWeight: 900, color: RED }}>B: 16</Card>
        <Eq y={268} start={at(scene, 4, 0.45)} tex={'\\dfrac{1}{2}\\cdot 8\\cdot 4 = 16'} size={56} color={RED} />
        <Chip y={425} start={at(scene, 5, 0.45)} color={RED} size={42}>near corner A: not the shaded piece</Chip>
      </div>
      {/* D */}
      <div style={{ opacity: pD }}>
        <Card y={135} w={870} start={at(scene, 6, 0.0)} border={RED} style={{ fontSize: 50, fontWeight: 900, color: RED }}>D: 24</Card>
        <Card y={265} w={870} start={at(scene, 6, 0.2)} style={{ fontSize: 44 }}>a near miss: no step gives 24</Card>
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = g20;
  const sq = ease(f, 0, 12);
  const p = ease(f, at(scene, 1, 0.1), 16);
  return (
    <>
      <FigStage g={g} bed={0} pAE={p} pBF={p} segO={sq} lab={sq} labE={ease(f, at(scene, 0, 0.55), 8)} labF={ease(f, at(scene, 0, 0.7), 8)} labG={p} dotG={p} under={<Shade pts={[g.A, g.B, g.G]} color={VIO} o={0.3 * ease(f, at(scene, 1, 0.55), 12)} />}>
        <Tk a={g.B} b={g.E} o={ease(f, at(scene, 0, 0.55), 8)} />
        <Tk a={g.E} b={g.C} o={ease(f, at(scene, 0, 0.55), 8)} />
        <Tk a={g.C} b={g.F} n={2} o={ease(f, at(scene, 0, 0.7), 8)} />
        <Tk a={g.F} b={g.D} n={2} o={ease(f, at(scene, 0, 0.7), 8)} />
        <Lbl p={[(g.A[0] + g.B[0]) / 2, g.A[1] + 52]} text="20" size={52} o={ease(f, at(scene, 0, 0.3), 8)} />
        <Lbl p={[(g.A[0] + g.B[0]) / 2 - 20, g.A[1] - 38]} text="?" color={VIO} size={56} o={ease(f, at(scene, 1, 0.7), 8)} />
      </FigStage>
      <Card y={170} w={880} start={at(scene, 1, 0.5)} border={VIO} style={{ fontSize: 44 }}>
        Side {T('20')}, {T('E')} and {T('F')} midpoints. Area of triangle {T('ABG')}?
      </Card>
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = g20;
  const stops = [g.B, g.m(19, 2), g.m(18, 4), g.m(17, 6), g.m(16, 8)];
  const idx = [0.15, 0.32, 0.5, 0.68].map((t) => ease(f, at(scene, 0, t), 8));
  const dot = idx.reduce<Pt>((acc, e, i) => (e > 0 ? lerp(stops[i], stops[i + 1], e) : acc), stops[0]);
  const trail = idx.map((e, i) => (e > 0 ? <Seg key={i} a={stops[i]} b={stops[i + 1]} color={BFC} w={8} p={e} /> : null));
  const hs = ease(f, at(scene, 2, 0.15), 14);
  return (
    <>
      <FigStage g={g} bed={0} dim={0} under={<Shade pts={[g.A, g.B, g.G]} color={VIO} o={0.3} />}>
        {stops.slice(1).map((p, i) => <Dot key={i} p={p} r={9} color={BFC} o={idx[i]} />)}
        {trail}
        <Dot p={dot} color={BFC} r={15} />
        <Lbl p={[(g.A[0] + g.B[0]) / 2, g.A[1] + 52]} text="20" size={52} />
        <Seg a={g.G} b={g.m(16, 0)} color={VIO} w={7} dash="10 8" p={hs} />
        <Lbl p={[g.m(16, 0)[0] - 26, g.m(16, 4)[1]]} text="8" color={VIO} size={46} o={hs > 0.8 ? 1 : 0} />
      </FigStage>
      <Chip y={125} start={at(scene, 0, 0.1)} color={BFC} size={40}>1 left, 2 up</Chip>
      <Eq y={200} start={at(scene, 1, 0.1)} tex={'\\dfrac{1}{2}\\cdot 16 = 8'} size={54} end={<Ok o={ease(f, at(scene, 1, 0.55), 8)} />} />
      <Chip y={335} start={at(scene, 1, 0.65)} color={VIO} size={46}>{'G = (16, 8)'}</Chip>
      <Eq y={425} start={at(scene, 2, 0.1)} tex={'\\dfrac{1}{2}\\cdot 20\\cdot 8'} size={56} end={<span style={{ opacity: ease(f, at(scene, 2, 0.8), 8) }}><Tex tex={'= 80'} size={72} color={C.green} /></span>} />
      <Answer x={1760} y={400} value="80" start={at(scene, 2, 0.85)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = g10;
  const big = ease(f, at(scene, 0, 0.25), 14);
  const lift = ease(f, at(scene, 1, 0.2), 20);
  const dx = 150 * lift;
  const dy = -10 * lift;
  return (
    <>
      <FigStage g={g} bed={0} labE={0} dim={0.6} under={<Shade pts={[g.G, g.E, g.C, g.F]} color={GRN} o={0.3 * lift} />}>
        <Shade pts={[g.B, g.C, g.F]} color={VIO} o={0.12 * big * (1 - lift)} stroke={VIO} />
        <g transform={`translate(${dx} ${dy})`} opacity={1 - 0.3 * lift}>
          <Shade pts={[g.B, g.G, g.E]} color={RED} o={0.35 * lift} stroke={RED} sw={6} />
        </g>
        <Shade pts={[g.G, g.C, g.F]} color="none" o={lift} stroke={GRN} sw={6} />
      </FigStage>
      <Card y={170} w={870} start={at(scene, 0, 0.2)} style={{ fontSize: 48, fontWeight: 800 }}>
        Find a <span style={{ color: VIO }}>big triangle</span> that holds it
      </Card>
      <Card y={340} w={870} start={at(scene, 1, 0.2)} style={{ fontSize: 48, fontWeight: 800 }}>
        <span style={{ color: RED }}>− the overlap</span>
      </Card>
      <Eq y={510} start={at(scene, 1, 0.55)} tex={'\\dfrac{1}{2}\\times\\text{base}\\times\\text{height}'} size={58} />
      <SignOff start={at(scene, 2, 0.1)} text="Go sketch your own garden!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  sol1: Sol1,
  'sol1-walk': Walk,
  'sol1-split': Split,
  sol2: Sol2,
  'sol2-turn': Turn,
  'sol2-shapes': Shapes,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the question + the figure, no answer.
export const Thumb: React.FC = () => {
  const g = mk(60, 560, 48);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['How big', 'is this', 'piece?']}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} bed={1.6} segW={10}>
          <Lbl p={[(g.A[0] + g.B[0]) / 2, g.A[1] + 50]} text="10" size={48} />
          <Tk a={g.B} b={g.E} o={1} />
          <Tk a={g.E} b={g.C} o={1} />
          <Tk a={g.C} b={g.F} n={2} o={1} />
          <Tk a={g.F} b={g.D} n={2} o={1} />
        </Fig>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
void clamp;
