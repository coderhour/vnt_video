import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-01-touch-point-triangle';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y up) ----------
type Geo = { A: Pt; B: Pt; C: Pt; I: Pt; r: number; D: Pt; E: Pt; F: Pt };
const BIG: Geo = { B: [0, 0], C: [14, 0], A: [5, 12], I: [6, 4], r: 4, D: [6, 0], E: [46 / 5, 32 / 5], F: [30 / 13, 72 / 13] };
const VAR: Geo = { C: [0, 0], B: [6, 0], A: [0, 8], I: [2, 2], r: 2, D: [2, 0], E: [0, 2], F: [18 / 5, 16 / 5] };
// In VAR, D is on CB, E on CA, F on AB.

type Map = (p: Pt) => Pt;
const view = (ox: number, oy: number, k: number): Map => (p) => [ox + p[0] * k, oy - p[1] * k];
const kOf = (m: Map) => m([1, 0])[0] - m([0, 0])[0];

const GREEN = C.primary;
const VIO = C.violet;
const AMB = C.amber;
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;
const X = cl('#0cc281', 'x');
const Y = cl('#7b61ff', 'y');
const Z = cl('#f59f0a', 'z');
const TINT = ['rgba(123,97,255,0.30)', 'rgba(60,131,246,0.30)', 'rgba(245,159,10,0.32)']; // corner A, B, C (in order of the three corner triangles)

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string }> = ({ a, b, color, w = 8, o = 1, dash }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 11, o = 1 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} stroke="#fff" strokeWidth={3} opacity={o} />;

const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 28 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

/** Point `d` px away from the middle of pq, on the side away from `from`. */
const away = (p: Pt, q: Pt, from: Pt, d: number, t = 0.5): Pt => {
  const mx = p[0] + (q[0] - p[0]) * t;
  const my = p[1] + (q[1] - p[1]) * t;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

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

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 22 }) => {
  if (o <= 0) return null;
  const n = (a: Pt, b: Pt): Pt => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const d1 = n(t, toward);
  const d2 = n(t, along);
  const a: Pt = [t[0] + d1[0] * s, t[1] + d1[1] * s];
  const b: Pt = [a[0] + d2[0] * s, a[1] + d2[1] * s];
  const c: Pt = [t[0] + d2[0] * s, t[1] + d2[1] * s];
  return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${c[0]} ${c[1]}`} fill="none" stroke={C.ink} strokeWidth={4} opacity={o} />;
};

const poly = (pts: Pt[]) => pts.map((p) => p.join(',')).join(' ');

type FigProps = {
  g: Geo;
  m: Map;
  tri?: number;
  circ?: number;
  def?: number; // opacity of the DEF fill/outline (0..1)
  dots?: number;
  letters?: number;
  under?: React.ReactNode;
  children?: React.ReactNode;
  names?: [string, string, string]; // vertex letters at A, B, C
  dLetters?: number;
};

/** Big triangle + incircle + touch-point triangle DEF. Overlays go in `children` (same pixel space). */
const Fig: React.FC<FigProps> = ({ g, m, tri = 1, circ = 1, def = 1, dots = 1, letters = 1, under, children, dLetters = 0 }) => {
  const k = kOf(m);
  const [A, B, Cc, I, D, E, F] = [g.A, g.B, g.C, g.I, g.D, g.E, g.F].map(m) as Pt[];
  const right = g === VAR;
  const per = (A[0] + A[1]) * 0 + 0;
  void per;
  const len = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const perim = len(A, B) + len(B, Cc) + len(Cc, A);
  return (
    <>
      <polygon points={poly([A, B, Cc])} fill={C.card} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" strokeDasharray={perim} strokeDashoffset={perim * (1 - tri)} opacity={tri > 0 ? 1 : 0} />
      {under}
      {circ > 0 && <circle cx={I[0]} cy={I[1]} r={g.r * k} fill={C.violet} fillOpacity={0.07 * circ} stroke={C.violet} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${I[0]} ${I[1]})`} />}
      {def > 0 && <polygon points={poly([D, E, F])} fill={GREEN} fillOpacity={0.28 * def} stroke={GREEN} strokeOpacity={def} strokeWidth={7} strokeLinejoin="round" />}
      {children}
      <Dot p={D} color={GREEN} o={dots} />
      <Dot p={E} color={GREEN} o={dots} />
      <Dot p={F} color={GREEN} o={dots} />
      {dLetters > 0 && (
        <>
          <Lbl p={right ? [D[0] - 8, D[1] + 46] : [D[0], D[1] + 46]} text="D" color={GREEN} o={dLetters} />
          <Lbl p={away(Cc, A, I, 44, len(Cc, E) / len(Cc, A))} text="E" color={GREEN} o={dLetters} />
          <Lbl p={away(A, B, I, 44, len(A, F) / len(A, B))} text="F" color={GREEN} o={dLetters} />
        </>
      )}
      {!right && (
        <>
          <Lbl p={[A[0], A[1] - 42]} text="A" o={letters} />
          <Lbl p={[B[0] - 40, B[1] + 8]} text="B" o={letters} />
          <Lbl p={[Cc[0] + 40, Cc[1] + 8]} text="C" o={letters} />
        </>
      )}
      {right && (
        <>
          <Lbl p={[A[0], A[1] - 42]} text="A" o={letters} />
          <Lbl p={[B[0] + 40, B[1] + 8]} text="B" o={letters} />
          <Lbl p={[Cc[0] - 40, Cc[1] + 8]} text="C" o={letters} />
        </>
      )}
    </>
  );
};

/** Side-length labels 13 / 14 / 15 on the big triangle. */
const Sides: React.FC<{ g: Geo; m: Map; o: [number, number, number]; text?: [string, string, string]; color?: string; bcAt?: number }> = ({ g, m, o, text = ['13', '14', '15'], color = C.blue, bcAt = 0.75 }) => {
  const [A, B, Cc, I] = [g.A, g.B, g.C, g.I].map(m) as Pt[];
  const bc = away(B, Cc, I, 46, bcAt);
  return (
    <>
      <Lbl p={away(A, B, I, 46, 0.2)} text={text[0]} color={color} o={o[0]} />
      <Lbl p={bc} text={text[1]} color={color} o={o[1]} />
      <Lbl p={away(Cc, A, I, 46, 0.8)} text={text[2]} color={color} o={o[2]} />
    </>
  );
};

/** Six tangent pieces, coloured by corner (A green, B violet, C amber) with ticks and labels. */
const Pieces: React.FC<{ g: Geo; m: Map; o: [number, number, number]; labels?: [string, string, string]; lo?: number }> = ({ g, m, o, labels = ['x', 'y', 'z'], lo = 1 }) => {
  const [A, B, Cc, I, D, E, F] = [g.A, g.B, g.C, g.I, g.D, g.E, g.F].map(m) as Pt[];
  const col: [string, string, string] = [GREEN, VIO, AMB];
  const segs: [Pt, Pt, number][] = [
    [A, F, 0],
    [A, E, 0],
    [B, F, 1],
    [B, D, 1],
    [Cc, D, 2],
    [Cc, E, 2],
  ];
  return (
    <>
      {segs.map(([p, q, c], i) => (
        <g key={i}>
          <Seg a={p} b={q} color={col[c]} w={14} o={o[c]} />
          <Ticks p={p} q={q} n={c + 1} color={col[c]} o={o[c]} />
          <Lbl p={away(p, q, I, 50)} text={labels[c]} color={col[c]} o={o[c] * lo} />
        </g>
      ))}
    </>
  );
};

/** The three corner triangles AFE, BFD, CDE. */
const Corners: React.FC<{ g: Geo; m: Map; o: [number, number, number] }> = ({ g, m, o }) => {
  const [A, B, Cc, D, E, F] = [g.A, g.B, g.C, g.D, g.E, g.F].map(m) as Pt[];
  return (
    <>
      <polygon points={poly([A, F, E])} fill={TINT[0]} opacity={o[0]} />
      <polygon points={poly([B, F, D])} fill={TINT[1]} opacity={o[1]} />
      <polygon points={poly([Cc, D, E])} fill={TINT[2]} opacity={o[2]} />
    </>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 940, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Note: React.FC<{ x: number; y: number; w?: number; start: number; out?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w = 900, start, out, color = C.muted, size = 48, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <Text x={x} y={y} w={w} size={size} weight={800} color={color} style={{ ...fadeUp(f, start), opacity: (fadeUp(f, start).opacity as number) * o, whiteSpace: 'nowrap' }}>
      {children}
    </Text>
  );
};

const Boxed: React.FC<{ x: number; y: number; w: number; h: number; start: number; color?: string; out?: number }> = ({ x, y, w, h, start, color = C.green, out }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, border: `6px solid ${color}`, borderRadius: 20, opacity: ease(f, start, 12) * o }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = ['\\dfrac{336}{65}', '\\dfrac{672}{65}', '\\dfrac{1344}{65}', '21', '\\dfrac{2688}{65}'];
const Chips: React.FC<{ x: number; y: number; w: number; start: (i: number) => number; right?: number; wrong?: number }> = ({ x, y, w, start, right, wrong }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {CH.map((c, i) => {
        const r = i === 2 && right !== undefined ? ease(f, right, 8) : 0;
        const wr = i === 3 && wrong !== undefined ? ease(f, wrong, 8) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', background: r > 0 ? C.green : wr > 0 ? C.red : C.card, color: r > 0 || wr > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 14px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 44, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={52} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const M1 = view(210, 730, 44); // the standard figure, left side
const MI = view(190, 745, 48); // intro figure
const MQ = M1;

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [B, Cc, I] = [g.B, g.C, g.I].map(MI) as Pt[];
  const D = MI(g.D);
  const Mp = MI([7, 0]);
  const chip = at(scene, 0, 0.3);
  const strike = at(scene, 0, 0.62);
  const mids = at(scene, 1, 0.3);
  const mo = ease(f, mids, 10);
  const mAB = mid(MI(g.A), B);
  const mCA = mid(MI(g.A), Cc);
  return (
    <>
      <Stage>
        <Fig g={g} m={MI}>
          <Dot p={Mp} color={AMB} o={mo} r={14} />
          <Dot p={mAB} color={AMB} o={mo} r={14} />
          <Dot p={mCA} color={AMB} o={mo} r={14} />
          <Lbl p={[D[0] - 6, D[1] + 50]} text="6" color={GREEN} o={mo} />
          <Lbl p={[Mp[0] + 10, Mp[1] + 50]} text="7" color={AMB} o={mo} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 1130, top: 250, background: C.card, border: `6px solid ${C.red}`, borderRadius: 30, padding: '16px 56px', fontSize: 140, fontWeight: 900, color: C.red, boxShadow: '0 8px 30px rgba(239,67,67,0.18)', ...fadeUp(f, chip) }}>
        21?
        <div style={{ position: 'absolute', left: -20, top: '50%', height: 12, width: `${ease(f, strike, 10) * 110}%`, background: C.red, borderRadius: 6, transform: 'rotate(-8deg)', opacity: ease(f, strike, 4) }} />
      </div>
      <div style={{ position: 'absolute', left: 1130, top: 520, display: 'flex', flexDirection: 'column', gap: 26, fontSize: 52, fontWeight: 800, ...fadeUp(f, mids + 6) }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <span style={{ width: 28, height: 28, borderRadius: 14, background: GREEN, display: 'inline-block' }} /> touch point
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <span style={{ width: 28, height: 28, borderRadius: 14, background: AMB, display: 'inline-block' }} /> middle of the side
        </div>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [A, B, Cc] = [g.A, g.B, g.C].map(MQ) as Pt[];
  const o = [ease(f, at(scene, 0, 0.4), 10), ease(f, at(scene, 0, 0.55), 10), ease(f, at(scene, 0, 0.7), 10)] as [number, number, number];
  const p1 = pulse(f, at(scene, 1, 0.55), at(scene, 1, 0.9));
  const def = ease(f, at(scene, 2, 0.55), 16);
  const dots = ease(f, at(scene, 1, 0.5), 8);
  return (
    <>
      <div style={{ position: 'absolute', left: 840, top: 150, width: 1010, background: C.card, borderRadius: 32, padding: '34px 46px', fontSize: 46, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A triangle has <Mark on={at(scene, 0, 0.35)}>sides 13, 14 and 15</Mark>. Its inscribed circle <Mark on={at(scene, 1, 0.3)}>touches the three sides</Mark> at three points. What is the <Mark on={at(scene, 2, 0.5)}>area of the triangle with those three points as corners</Mark>?
      </div>
      <Chips x={890} y={610} w={1000} start={(i) => at(scene, 2, 0.75) + i * 7} />
      <Stage>
        <Fig g={g} m={MQ} tri={ease(f, 2, 22)} circ={ease(f, 12, 22)} def={def} dots={dots} dLetters={ease(f, at(scene, 1, 0.6), 8)}>
          {[g.D, g.E, g.F].map((p, i) => (
            <Ring key={i} p={MQ(p)} color={GREEN} o={p1} />
          ))}
        </Fig>
        <Sides g={g} m={MQ} o={o} />
        <Lbl p={[A[0] + 290, A[1] + 75]} text="Area = ?" color={GREEN} size={52} o={def} />
        <g opacity={0}>
          <circle cx={B[0]} cy={B[1]} r={1} />
          <circle cx={Cc[0]} cy={Cc[1]} r={1} />
        </g>
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const def = ease(f, at(scene, 1, 0.1), 16);
  return (
    <>
      <Stage>
        <Fig g={g} m={MQ} def={def} dLetters={def}>
          <Sides g={g} m={MQ} o={[1, 1, 1]} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 860, top: 230, display: 'flex', flexDirection: 'column', gap: 36, fontSize: 54, fontWeight: 700, lineHeight: 1.3 }}>
        <div style={fadeUp(f, 4)}>
          Big triangle: sides <Mark on={at(scene, 0, 0.1)}>13, 14, 15</Mark>
        </div>
        <div style={fadeUp(f, at(scene, 0, 0.45))}>
          Circle <Mark on={at(scene, 0, 0.5)}>touches all three sides</Mark>
        </div>
        <div style={fadeUp(f, at(scene, 1, 0.15))}>
          Goal: <Mark on={at(scene, 1, 0.45)}>area of DEF = ?</Mark>
        </div>
      </div>
    </>
  );
};

const makePause = (prompt: string, g: Geo, m: Map, lab: [string, string, string]): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={g} m={m} dLetters={1}>
          <Sides g={g} m={m} o={[1, 1, 1]} text={lab} bcAt={g === VAR ? 0.5 : 0.75} />
        </Fig>
      </Stage>
      <Text x={1330} y={150} w={900} size={52} align="center" style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={1330} y={600} tick={TICK} />
    </>
  );
};

// --- Solution 1 ---
const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [A, B, Cc, I] = [g.A, g.B, g.C, g.I].map(M1) as Pt[];
  const Hh = M1([5, 0]);
  const hl = ease(f, at(scene, 1, 0.45), 18);
  const hp: Pt = [A[0], A[1] + (Hh[1] - A[1]) * hl];
  const l2 = ease(f, at(scene, 2, 0.15), 10);
  const l3 = ease(f, at(scene, 3, 0.1), 10);
  return (
    <>
      <Stage>
        <Fig g={g} m={M1} def={0.0} dots={0} circ={1}>
          <Seg a={A} b={hp} color={C.ink} w={6} dash="12 9" />
          <RightMark at={Hh} toward={A} along={Cc} o={hl >= 1 ? 1 : 0} />
          <Dot p={Hh} color={C.ink} r={9} o={hl >= 1 ? 1 : 0} />
          <Lbl p={[Hh[0] - 6, Hh[1] + 44]} text="H" o={hl >= 1 ? 1 : 0} />
          {/* 5-12-13 piece, then 9-12-15 */}
          <Seg a={B} b={Hh} color={C.green} w={13} o={l2} />
          <Seg a={A} b={Hh} color={C.green} w={0} o={0} />
          <Lbl p={[(B[0] + Hh[0]) / 2 - 30, B[1] + 50]} text="5" color={C.green} o={l2} />
          <Lbl p={[Hh[0] + 40, (A[1] + Hh[1]) / 2]} text="12" color={C.green} o={l2} />
          <Lbl p={away(A, B, I, 46)} text="13" color={C.green} o={l2} />
          <Seg a={Hh} b={Cc} color={C.amber} w={13} o={l3} />
          <Lbl p={[(Hh[0] + Cc[0]) / 2 + 40, Hh[1] + 50]} text="9" color={C.amber} o={l3} />
          <Lbl p={away(Cc, A, I, 46)} text="15" color={C.amber} o={l3} />
        </Fig>
      </Stage>
      <Eq y={190} start={at(scene, 3, 0.55)} tex={'5 + 9 = 14'} size={60} />
      <Eq y={330} start={at(scene, 4, 0.2)} tex={'\\text{Area} = \\dfrac{1}{2}\\cdot 14\\cdot 12 = 84'} size={58} />
      <Boxed x={910} y={308} w={900} h={170} start={at(scene, 4, 0.7)} />
    </>
  );
};

const SolTangents: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const pc = [ease(f, at(scene, 0, 0.2), 10), ease(f, at(scene, 0, 0.45), 10), ease(f, at(scene, 0, 0.7), 10)] as [number, number, number];
  const lo = ease(f, at(scene, 1, 0.1), 10);
  const nums = ease(f, at(scene, 5, 0.75), 10);
  return (
    <>
      <Stage>
        <Fig g={g} m={M1} def={0}>
          {nums < 0.5 ? <Pieces g={g} m={M1} o={pc} labels={['x', 'y', 'z']} lo={lo} /> : <Pieces g={g} m={M1} o={pc} labels={['7', '6', '8']} lo={1} />}
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 2, 0.05)} tex={`${X} + ${Y} = 13`} />
      <Eq y={240} start={at(scene, 2, 0.55)} tex={`${Y} + ${Z} = 14`} />
      <Eq y={330} start={at(scene, 3, 0.1)} tex={`${Z} + ${X} = 15`} />
      <Eq y={430} start={at(scene, 4, 0.1)} tex={`2(${X} + ${Y} + ${Z}) = 42`} />
      <Eq y={520} start={at(scene, 4, 0.6)} tex={`${X} + ${Y} + ${Z} = 21`} />
      <Boxed x={910} y={506} w={560} h={100} start={at(scene, 4, 0.85)} />
      <Eq y={640} start={at(scene, 5, 0.1)} tex={`${X} = 21 - 14 = 7`} />
      <Eq y={730} start={at(scene, 5, 0.55)} tex={`${Y} = 6 \\qquad ${Z} = 8`} />
    </>
  );
};

const SolCorners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [A, B, Cc, I, D, E, F] = [g.A, g.B, g.C, g.I, g.D, g.E, g.F].map(M1) as Pt[];
  const sh = ease(f, at(scene, 0, 0.35), 14);
  const focus = ease(f, at(scene, 1, 0.1), 10) * (1 - ease(f, at(scene, 4, 0.0), 10));
  const arc = ease(f, at(scene, 1, 0.3), 12);
  const af = ease(f, at(scene, 2, 0.1), 10);
  // angle arc at A between AB and AC
  const ang = (p: Pt) => Math.atan2(p[1] - A[1], p[0] - A[0]);
  const a1 = ang(B);
  const a2 = ang(Cc);
  const rr = 70;
  const arcPath = `M ${A[0] + rr * Math.cos(a2)} ${A[1] + rr * Math.sin(a2)} A ${rr} ${rr} 0 0 1 ${A[0] + rr * Math.cos(a1)} ${A[1] + rr * Math.sin(a1)}`;
  const hot = (i: number) => (i === 0 ? 1 : 0.35 + 0.65 * (1 - focus));
  return (
    <>
      <Stage>
        <Fig g={g} m={M1} under={<Corners g={g} m={M1} o={[sh * (focus > 0 ? 0.35 + 0.65 * (1 - focus) + 0.65 * focus : 1) * 1, sh * hot(1), sh * hot(2)]} />}>
          <path d={arcPath} fill="none" stroke={C.red} strokeWidth={8} opacity={arc} />
          <Seg a={A} b={F} color={GREEN} w={14} o={af} />
          <Seg a={A} b={E} color={GREEN} w={14} o={af} />
          <Lbl p={away(A, F, I, 48)} text="7" color={GREEN} o={af} />
          <Lbl p={away(A, E, I, 48)} text="7" color={GREEN} o={af} />
          <Lbl p={away(F, B, I, 48)} text="6" color={VIO} o={ease(f, at(scene, 5, 0.0), 10)} />
          <Lbl p={away(D, Cc, I, 48)} text="8" color={AMB} o={ease(f, at(scene, 6, 0.0), 10)} />
          <Lbl p={away(Cc, E, I, 48)} text="8" color={AMB} o={ease(f, at(scene, 6, 0.0), 10)} />
          <Lbl p={away(B, D, I, 48)} text="6" color={VIO} o={ease(f, at(scene, 5, 0.0), 10)} />
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.3)} tex={'\\text{DEF} = 84 - (\\text{3 corners})'} size={54} />
      <Eq y={250} start={at(scene, 2, 0.15)} tex={'\\dfrac{AF}{AB} = \\dfrac{7}{13}'} size={50} out={at(scene, 4, 0)} />
      <Eq x={1400} y={250} start={at(scene, 2, 0.55)} tex={'\\dfrac{AE}{AC} = \\dfrac{7}{15}'} size={50} out={at(scene, 4, 0)} />
      <Note x={940} y={440} start={at(scene, 3, 0.1)} out={at(scene, 4, 0)} color={C.red}>
        same angle at A, so
      </Note>
      <Eq y={525} start={at(scene, 3, 0.45)} tex={'\\text{area} \\times \\dfrac{7}{13} \\times \\dfrac{7}{15}'} size={56} out={at(scene, 4, 0)} />
      <Boxed x={910} y={495} w={820} h={190} start={at(scene, 3, 0.7)} color={C.red} out={at(scene, 4, 0)} />
      <Eq y={230} start={at(scene, 4, 0.25)} tex={'A:\\ \\dfrac{7}{13}\\cdot\\dfrac{7}{15}\\cdot 84 = \\dfrac{1372}{65}'} size={50} />
      <Eq y={275} start={at(scene, 4, 0.55)} tex={'\\left(\\dfrac{4116}{195}\\right)'} size={36} color={C.muted} x={1610} />
      <Eq y={420} start={at(scene, 5, 0.25)} tex={'B:\\ \\dfrac{6}{13}\\cdot\\dfrac{6}{14}\\cdot 84 = \\dfrac{1080}{65}'} size={50} />
      <Eq y={465} start={at(scene, 5, 0.55)} tex={'\\left(\\dfrac{3024}{182}\\right)'} size={36} color={C.muted} x={1610} />
      <Eq y={610} start={at(scene, 6, 0.25)} tex={'C:\\ \\dfrac{8}{14}\\cdot\\dfrac{8}{15}\\cdot 84 = \\dfrac{1664}{65}'} size={50} />
      <Eq y={655} start={at(scene, 6, 0.55)} tex={'\\left(\\dfrac{5376}{210}\\right)'} size={36} color={C.muted} x={1610} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const d = at(scene, 2, 0.97);
  const aOn = ease(f, d, 10);
  return (
    <>
      <Stage>
        <Fig g={g} m={M1} under={<Corners g={g} m={M1} o={[1 - ease(f, at(scene, 2, 0.1), 14), 1 - ease(f, at(scene, 2, 0.1), 14), 1 - ease(f, at(scene, 2, 0.1), 14)]} />} def={0.4 + 0.6 * aOn} />
      </Stage>
      <Eq y={125} start={at(scene, 0, 0.35)} tex={'\\dfrac{1372 + 1080 + 1664}{65} = \\dfrac{4116}{65}'} size={52} />
      <Eq y={280} start={at(scene, 1, 0.35)} tex={'84 = \\dfrac{5460}{65}'} size={52} />
      <Eq y={445} start={at(scene, 2, 0.35)} tex={'\\text{DEF} = \\dfrac{5460 - 4116}{65} = \\dfrac{1344}{65}'} size={52} />
      <Boxed x={910} y={427} w={900} h={160} start={d} />
      <Chime start={d} />
      <Chips x={890} y={630} w={1000} start={(i) => at(scene, 3, 0.05) + i * 5} right={at(scene, 3, 0.2)} />
      <Note x={290} y={790} w={600} start={at(scene, 3, 0.55)} color={C.green}>
        ≈ 20.7, just under 21
      </Note>
      <Confetti x={1400} y={300} start={d + 4} seed={5} />
    </>
  );
};

// --- Solution 2 ---
const SolPoints: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const M = view(210, 740, 44);
  const [A, B, Cc, I, D, E, F] = [g.A, g.B, g.C, g.I, g.D, g.E, g.F].map(M) as Pt[];
  const o1 = ease(f, at(scene, 1, 0.2), 12);
  const dOn = ease(f, at(scene, 2, 0.5), 8);
  const a1 = ease(f, at(scene, 3, 0.1), 16);
  const fOn = ease(f, at(scene, 4, 0.5), 8);
  const a2 = ease(f, at(scene, 5, 0.1), 16);
  const eOn = ease(f, at(scene, 6, 0.6), 8);
  const along = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const arrow = (p: Pt, q: Pt, color: string, o: number) => {
    if (o <= 0) return null;
    const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const ux = (q[0] - p[0]) / len;
    const uy = (q[1] - p[1]) / len;
    const s = 22;
    return (
      <g opacity={o > 0 ? 1 : 0}>
        <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={13} strokeLinecap="round" />
        <polygon points={poly([q, [q[0] - ux * s - uy * s * 0.6, q[1] - uy * s + ux * s * 0.6], [q[0] - ux * s + uy * s * 0.6, q[1] - uy * s - ux * s * 0.6]])} fill={color} />
      </g>
    );
  };
  const grid = Array.from({ length: 15 }, (_, i) => i);
  return (
    <>
      <Stage>
        {/* axes */}
        <g opacity={ease(f, 4, 12)}>
          {grid.map((i) => (
            <line key={`v${i}`} x1={M([i, 0])[0]} y1={M([i, 0])[1]} x2={M([i, 0])[0]} y2={M([i, 13])[1]} stroke={C.line} strokeWidth={i === 0 ? 0 : 2} />
          ))}
          {Array.from({ length: 14 }, (_, i) => i).map((i) => (
            <line key={`h${i}`} x1={M([0, i])[0]} y1={M([0, i])[1]} x2={M([14, i])[0]} y2={M([14, i])[1]} stroke={C.line} strokeWidth={i === 0 ? 0 : 2} />
          ))}
          <line x1={M([0, 0])[0]} y1={M([0, 0])[1]} x2={M([0, 13])[0]} y2={M([0, 13])[1]} stroke={C.muted} strokeWidth={4} />
          <line x1={M([0, 0])[0]} y1={M([0, 0])[1]} x2={M([15, 0])[0]} y2={M([15, 0])[1]} stroke={C.muted} strokeWidth={4} />
        </g>
        <polygon points={poly([A, B, Cc])} fill={C.card} fillOpacity={0.6} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" opacity={o1} />
        <circle cx={I[0]} cy={I[1]} r={4 * kOf(M)} fill={C.violet} fillOpacity={0.07} stroke={C.violet} strokeWidth={6} opacity={o1} />
        {/* B->A and C->A arrows */}
        {arrow(B, along(B, A, (6 / 13) * a1), VIO, a1)}
        {arrow(Cc, along(Cc, A, (8 / 15) * a2), AMB, a2)}
        <Dot p={B} color={C.ink} o={o1} />
        <Dot p={Cc} color={C.ink} o={o1} />
        <Dot p={A} color={C.ink} o={o1} />
        <Dot p={D} color={GREEN} o={dOn} />
        <Dot p={F} color={GREEN} o={fOn} />
        <Dot p={E} color={GREEN} o={eOn} />
        <Lbl p={[B[0], B[1] + 46]} text="(0, 0)" o={o1} />
        <Lbl p={[Cc[0] + 20, Cc[1] + 46]} text="(14, 0)" o={o1} />
        <Lbl p={[A[0] + 10, A[1] - 44]} text="(5, 12)" o={o1} />
        <Lbl p={[D[0], D[1] - 38]} text="D" color={GREEN} o={dOn} />
        <Lbl p={away(A, B, I, 42, 0.36)} text="F" color={GREEN} o={fOn} />
        <Lbl p={away(Cc, A, I, 42, 0.5)} text="E" color={GREEN} o={eOn} />
        <Lbl p={away(B, A, I, 78, 0.22)} text="6/13" color={VIO} o={ease(f, at(scene, 3, 0.5), 8)} size={44} />
        <Lbl p={away(Cc, A, I, 80, 0.2)} text="8/15" color={AMB} o={ease(f, at(scene, 5, 0.5), 8)} size={44} />
      </Stage>
      <Eq y={140} start={at(scene, 2, 0.55)} tex={'D = (6,\\ 0)'} size={54} />
      <Eq x={1330} y={125} start={at(scene, 3, 0.5)} tex={`\\dfrac{6}{13}\\cdot(5,\\ 12)`} size={50} color={VIO} />
      <Eq y={290} start={at(scene, 4, 0.2)} tex={'F = \\left(\\dfrac{30}{13},\\ \\dfrac{72}{13}\\right)'} size={52} />
      <Eq y={490} start={at(scene, 5, 0.4)} tex={'x:\\ 14 - \\dfrac{8}{15}\\cdot 9 = \\dfrac{46}{5}'} size={44} color={AMB} />
      <Eq x={1470} y={490} start={at(scene, 5, 0.7)} tex={'y:\\ \\dfrac{8}{15}\\cdot 12 = \\dfrac{32}{5}'} size={44} color={AMB} />
      <Eq y={660} start={at(scene, 6, 0.2)} tex={'E = \\left(\\dfrac{46}{5},\\ \\dfrac{32}{5}\\right)'} size={52} />
    </>
  );
};

const SolShoelace: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = at(scene, 2, 0.5);
  return (
    <>
      <Eq x={100} y={95} start={at(scene, 0, 0.15)} tex={'2\\cdot\\text{Area} = x_D(y_E - y_F) + x_E(y_F - y_D) + x_F(y_D - y_E)'} size={34} color={C.violet} />
      <Eq x={100} y={200} start={at(scene, 0, 0.3)} tex={'D = (6,\\ 0)'} size={52} />
      <Eq x={100} y={310} start={at(scene, 0, 0.5)} tex={'E = \\left(\\dfrac{46}{5},\\ \\dfrac{32}{5}\\right)'} size={52} />
      <Eq x={100} y={490} start={at(scene, 0, 0.7)} tex={'F = \\left(\\dfrac{30}{13},\\ \\dfrac{72}{13}\\right)'} size={52} />
      <Eq x={1150} y={120} start={at(scene, 1, 0.05)} tex={'6\\left(\\dfrac{32}{5} - \\dfrac{72}{13}\\right) = \\dfrac{336}{65}'} size={42} />
      <Eq x={1150} y={255} start={at(scene, 1, 0.25)} tex={'\\dfrac{46}{5}\\cdot\\dfrac{72}{13} = \\dfrac{3312}{65}'} size={42} />
      <Eq x={1150} y={385} start={at(scene, 1, 0.45)} tex={'\\dfrac{30}{13}\\left(0 - \\dfrac{32}{5}\\right) = -\\dfrac{960}{65}'} size={42} />
      <Eq x={1150} y={535} start={at(scene, 1, 0.7)} tex={'\\text{total} = \\dfrac{2688}{65}'} size={46} />
      <Eq x={1150} y={665} start={d} tex={'\\div 2 = \\dfrac{1344}{65}'} size={54} />
      <Boxed x={1120} y={640} w={640} h={160} start={d + 10} />
      <div style={{ position: 'absolute', left: 1790, top: 680, ...fadeUp(f, d + 14) }}>
        <svg width={80} height={80} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={C.primary} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <Note x={100} y={640} w={700} start={at(scene, 3, 0.45)} color={C.violet}>
        Pick it when the corners
        <br />
        land on easy grid points
      </Note>
    </>
  );
};

// --- Traps ---
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [A, B, Cc, I, D] = [g.A, g.B, g.C, g.I, g.D].map(M1) as Pt[];
  const mAB = mid(A, B);
  const mBC = mid(B, Cc);
  const mCA = mid(Cc, A);
  const mt = ease(f, at(scene, 1, 0.3), 16);
  const gap = ease(f, at(scene, 2, 0.3), 10);
  const out = at(scene, 4, 0.0);
  const fo = 1 - ease(f, out, 10);
  return (
    <>
      <Stage>
        <Fig g={g} m={M1} dLetters={0}>
          <g opacity={fo}>
            <polygon points={poly([mAB, mBC, mCA])} fill={AMB} fillOpacity={0.15 * mt} stroke={AMB} strokeOpacity={mt} strokeWidth={7} strokeDasharray="14 10" strokeLinejoin="round" />
            <Dot p={mAB} color={AMB} o={mt} r={13} />
            <Dot p={mBC} color={AMB} o={mt} r={13} />
            <Dot p={mCA} color={AMB} o={mt} r={13} />
            <Lbl p={[D[0] - 4, D[1] + 50]} text="6" color={GREEN} o={gap} />
            <Lbl p={[mBC[0] + 12, mBC[1] + 50]} text="7" color={AMB} o={gap} />
          </g>
        </Fig>
      </Stage>
      <div style={{ opacity: fo }}>
        <div style={{ position: 'absolute', left: 940, top: 140, background: C.red, color: '#fff', borderRadius: 18, padding: '8px 28px', fontSize: 52, fontWeight: 900, ...fadeUp(f, at(scene, 0, 0.3)) }}>
          D: 21
        </div>
        <Eq y={255} start={at(scene, 1, 0.5)} tex={'\\dfrac{84}{4} = 21'} size={52} color={C.red} />
        <Note x={940} y={400} start={at(scene, 2, 0.4)} color={C.red}>
          D is 6 from B, middle is 7
        </Note>
        <Eq y={490} start={at(scene, 3, 0.4)} tex={'s = \\dfrac{13 + 14 + 15}{2} = 21'} size={52} color={C.red} />
      </div>
      <Eq y={150} start={at(scene, 4, 0.35)} tex={'E:\\ \\dfrac{2688}{65} = 2\\times\\dfrac{1344}{65}'} size={52} color={C.red} />
      <Note x={940} y={285} start={at(scene, 4, 0.55)} color={C.red}>
        forgot to halve
      </Note>
      <Eq y={380} start={at(scene, 5, 0.35)} tex={'B:\\ \\dfrac{672}{65} = \\dfrac{1344}{65}\\div 2'} size={52} color={C.red} />
      <Note x={940} y={515} start={at(scene, 5, 0.55)} color={C.red}>
        halved the leftover
      </Note>
      <Eq y={610} start={at(scene, 6, 0.35)} tex={'A:\\ \\dfrac{336}{65} = \\dfrac{1344}{65}\\div 4'} size={52} color={C.red} />
      <Note x={940} y={745} start={at(scene, 6, 0.55)} color={C.red}>
        halved twice
      </Note>
    </>
  );
};

// --- Variant ---
const MV = view(250, 760, 66);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const def = ease(f, at(scene, 1, 0.5), 16);
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} tri={ease(f, 4, 20)} circ={ease(f, at(scene, 1, 0.1), 20)} def={def} dots={def} dLetters={def}>
          <RightMark at={MV(g.C)} toward={MV(g.B)} along={MV(g.A)} o={1} s={26} />
          <Lbl p={[MV([3, 0])[0], MV([3, 0])[1] + 48]} text="6" color={C.blue} o={ease(f, at(scene, 0, 0.5), 10)} />
          <Lbl p={[MV([0, 4])[0] - 48, MV([0, 4])[1]]} text="8" color={C.blue} o={ease(f, at(scene, 0, 0.7), 10)} />
          <Lbl p={away(MV(g.A), MV(g.B), MV(g.I), 52, 0.2)} text="10" color={C.blue} o={ease(f, at(scene, 0, 0.9), 10)} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 300, fontSize: 56, fontWeight: 800, lineHeight: 1.4, ...fadeUp(f, at(scene, 0, 0.1)) }}>
        Right triangle
        <br />
        sides 6, 8, 10
      </div>
      <div style={{ position: 'absolute', left: 900, top: 540, fontSize: 60, fontWeight: 900, color: GREEN, ...fadeUp(f, at(scene, 1, 0.4)) }}>Area of DEF = ?</div>
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const pc = [ease(f, at(scene, 1, 0.55), 10), ease(f, at(scene, 1, 0.7), 10), ease(f, at(scene, 1, 0.3), 10)];
  const out = at(scene, 2, 0.0);
  const d = at(scene, 4, 0.97);
  // pieces: A corner 6, B corner 4, C corner 2 (colours: A green, B violet, C amber)
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} dLetters={1} under={<Corners g={g} m={MV} o={[ease(f, at(scene, 3, 0.1), 12) * 0.9, ease(f, at(scene, 3, 0.1), 12) * 0.9, ease(f, at(scene, 2, 0.1), 12) * 0.9]} />}>
          <RightMark at={MV(g.C)} toward={MV(g.B)} along={MV(g.A)} o={1} s={26} />
          <Pieces g={g} m={MV} o={[pc[0], pc[1], pc[2]]} labels={['6', '4', '2']} lo={1} />
        </Fig>
      </Stage>
      <Eq x={900} y={150} start={at(scene, 0, 0.35)} tex={'\\dfrac{1}{2}\\cdot 6\\cdot 8 = 24'} size={52} out={out} />
      <Eq x={900} y={290} start={at(scene, 0, 0.8)} tex={'s = 12'} size={52} out={out} />
      <Eq x={900} y={400} start={at(scene, 1, 0.3)} tex={`C:\\ 12 - 10 = 2`} size={50} color={AMB} out={out} />
      <Eq x={900} y={490} start={at(scene, 1, 0.55)} tex={`A:\\ 12 - 6 = 6`} size={50} color={GREEN} out={out} />
      <Eq x={900} y={580} start={at(scene, 1, 0.75)} tex={`B:\\ 12 - 8 = 4`} size={50} color={VIO} out={out} />
      <Eq x={900} y={150} start={at(scene, 2, 0.3)} tex={'C:\\ \\dfrac{2}{6}\\cdot\\dfrac{2}{8}\\cdot 24 = 2'} size={50} />
      <Eq x={900} y={285} start={at(scene, 3, 0.1)} tex={'A:\\ \\dfrac{6}{8}\\cdot\\dfrac{6}{10}\\cdot 24 = \\dfrac{54}{5}'} size={50} />
      <Eq x={900} y={425} start={at(scene, 3, 0.55)} tex={'B:\\ \\dfrac{4}{6}\\cdot\\dfrac{4}{10}\\cdot 24 = \\dfrac{32}{5}'} size={50} />
      <Eq x={900} y={585} start={at(scene, 4, 0.15)} tex={'24 - 2 - \\dfrac{54}{5} - \\dfrac{32}{5} = \\dfrac{24}{5}'} size={50} />
      <Boxed x={870} y={565} w={900} h={175} start={d} />
      <Chime start={d} />
      <Confetti x={1330} y={800} start={d + 4} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  return (
    <>
      <Stage>
        <Fig g={g} m={M1} under={<Corners g={g} m={M1} o={[0.9 * ease(f, 8, 12), 0.9 * ease(f, 14, 12), 0.9 * ease(f, 20, 12)]} />} />
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.3)} tex={'\\text{touch-point triangle}'} size={52} color={C.violet} />
      <Eq y={230} start={at(scene, 0, 0.5)} tex={'= \\text{whole} - 3\\text{ corners}'} size={52} color={C.violet} />
      <Eq y={350} start={at(scene, 1, 0.2)} tex={'\\text{corner} = \\text{area}\\times\\dfrac{t}{\\text{side}}\\times\\dfrac{t}{\\text{side}}'} size={52} />
      <Eq y={540} start={at(scene, 1, 0.6)} tex={'t = s - \\text{opposite side}'} size={52} />
      <Boxed x={910} y={330} w={940} h={170} start={at(scene, 1, 0.5)} color={C.violet} />
      <SignOff start={at(scene, 2, 0.1)} text="Now go try the variant again without me!" />
      <Confetti x={960} y={380} start={at(scene, 2, 0.3)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause('Area of DEF = ?', BIG, view(210, 730, 44), ['13', '14', '15']),
  'sol1-area': SolArea,
  'sol1-tangents': SolTangents,
  'sol1-corners': SolCorners,
  'sol1-answer': SolAnswer,
  'sol2-points': SolPoints,
  'sol2-shoelace': SolShoelace,
  traps: Traps,
  variant: Variant,
  try2: makePause('Area of DEF = ?', VAR, view(250, 760, 66), ['10', '6', '8']),
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the trap hook + the figure, no answer.
export const Thumb: React.FC = () => {
  const m = view(70, 560, 40);
  const g = BIG;
  const [A, B, Cc, I, D, E, F] = [g.A, g.B, g.C, g.I, g.D, g.E, g.F].map(m) as Pt[];
  const cen: Pt = [(D[0] + E[0] + F[0]) / 3, (D[1] + E[1] + F[1]) / 3];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It\u2019s', <span style={{ color: C.red }}>21?</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} m={m} letters={0}>
          <Sides g={g} m={m} o={[1, 1, 1]} bcAt={0.5} />
          <Lbl p={[cen[0] - 2, cen[1] + 2]} text="?" color="#fff" size={60} />
        </Fig>
        <g opacity={0}>
          <circle cx={A[0]} cy={A[1]} r={1} />
          <circle cx={B[0]} cy={B[1]} r={1} />
          <circle cx={Cc[0]} cy={Cc[1]} r={1} />
          <circle cx={I[0]} cy={I[1]} r={1} />
        </g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
