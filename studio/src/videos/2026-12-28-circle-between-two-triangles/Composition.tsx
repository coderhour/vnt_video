import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-28-circle-between-two-triangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i; throws when the phrase is not there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- geometry (maths coordinates, y up) ----------
type Geo = { A: Pt; B: Pt; C: Pt; I: Pt; r: number; D: Pt; E: Pt; F: Pt };
const BIG: Geo = { B: [0, 0], C: [14, 0], A: [5, 12], I: [6, 4], r: 4, D: [6, 0], E: [46 / 5, 32 / 5], F: [30 / 13, 72 / 13] };
// 5-12-13, right angle at C; D on CB, E on CA, F on AB.
const VAR: Geo = { C: [0, 0], A: [12, 0], B: [0, 5], I: [2, 2], r: 2, D: [0, 2], E: [2, 0], F: [36 / 13, 50 / 13] };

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
const TINT = ['rgba(123,97,255,0.30)', 'rgba(60,131,246,0.30)', 'rgba(245,159,10,0.32)']; // corner A, B, C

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
const len = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);

/** Point `d` px away from the point at fraction t along pq, on the side away from `from`. */
const away = (p: Pt, q: Pt, from: Pt, d: number, t = 0.5): Pt => {
  const mx = p[0] + (q[0] - p[0]) * t;
  const my = p[1] + (q[1] - p[1]) * t;
  const l = len(p, q);
  let nx = -(q[1] - p[1]) / l;
  let ny = (q[0] - p[0]) / l;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const l = len(p, q);
  const ux = (q[0] - p[0]) / l;
  const uy = (q[1] - p[1]) / l;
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
    const l = len(a, b);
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

type N3 = number | [number, number, number];
const pick = (v: N3, i: number) => (Array.isArray(v) ? v[i] : v);

type FigProps = {
  g: Geo;
  m: Map;
  tri?: number;
  circ?: number;
  def?: number; // opacity of the DEF fill/outline (0..1)
  dots?: N3; // D, E, F dots
  letters?: number;
  under?: React.ReactNode;
  children?: React.ReactNode;
  dLetters?: N3;
};

/** Big triangle + incircle + touch-point triangle DEF. Overlays go in `children` (same pixel space). */
const Fig: React.FC<FigProps> = ({ g, m, tri = 1, circ = 1, def = 1, dots = 1, letters = 1, under, children, dLetters = 0 }) => {
  const k = kOf(m);
  const [A, B, Cc, I, D, E, F] = [g.A, g.B, g.C, g.I, g.D, g.E, g.F].map(m) as Pt[];
  const right = g === VAR;
  const perim = len(A, B) + len(B, Cc) + len(Cc, A);
  return (
    <>
      <polygon points={poly([A, B, Cc])} fill={C.card} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" strokeDasharray={perim} strokeDashoffset={perim * (1 - tri)} opacity={tri > 0 ? 1 : 0} />
      {under}
      {circ > 0 && <circle cx={I[0]} cy={I[1]} r={g.r * k} fill={C.violet} fillOpacity={0.07 * circ} stroke={C.violet} strokeWidth={6} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - circ} transform={`rotate(-90 ${I[0]} ${I[1]})`} />}
      {def > 0 && <polygon points={poly([D, E, F])} fill={GREEN} fillOpacity={0.28 * def} stroke={GREEN} strokeOpacity={def} strokeWidth={7} strokeLinejoin="round" />}
      {children}
      <Dot p={D} color={GREEN} o={pick(dots, 0)} />
      <Dot p={E} color={GREEN} o={pick(dots, 1)} />
      <Dot p={F} color={GREEN} o={pick(dots, 2)} />
      <Lbl p={away(B, Cc, I, 44, len(B, D) / len(B, Cc))} text="D" color={GREEN} o={pick(dLetters, 0)} />
      <Lbl p={away(Cc, A, I, 44, len(Cc, E) / len(Cc, A))} text="E" color={GREEN} o={pick(dLetters, 1)} />
      <Lbl p={away(A, B, I, 44, len(A, F) / len(A, B))} text="F" color={GREEN} o={pick(dLetters, 2)} />
      {!right && (
        <>
          <Lbl p={[A[0], A[1] - 42]} text="A" o={letters} />
          <Lbl p={[B[0] - 40, B[1] + 8]} text="B" o={letters} />
          <Lbl p={[Cc[0] + 40, Cc[1] + 8]} text="C" o={letters} />
        </>
      )}
      {right && (
        <>
          <Lbl p={[A[0] + 42, A[1] + 8]} text="A" o={letters} />
          <Lbl p={[B[0], B[1] - 42]} text="B" o={letters} />
          <Lbl p={[Cc[0] - 40, Cc[1] + 8]} text="C" o={letters} />
        </>
      )}
    </>
  );
};

/** Side-length labels 13 / 14 / 15 on the big triangle (each with its own opacity). */
const Sides: React.FC<{ g: Geo; m: Map; o: [number, number, number]; text?: [string, string, string]; color?: string; bcAt?: number }> = ({ g, m, o, text = ['13', '14', '15'], color = C.blue, bcAt = 0.75 }) => {
  const [A, B, Cc, I] = [g.A, g.B, g.C, g.I].map(m) as Pt[];
  return (
    <>
      <Lbl p={away(A, B, I, 46, 0.2)} text={text[0]} color={color} o={o[0]} />
      <Lbl p={away(B, Cc, I, 46, bcAt)} text={text[1]} color={color} o={o[1]} />
      <Lbl p={away(Cc, A, I, 46, 0.8)} text={text[2]} color={color} o={o[2]} />
    </>
  );
};

/** Six tangent pieces, coloured by corner (A green, B violet, C amber) with ticks and labels. */
const Pieces: React.FC<{ g: Geo; m: Map; o: [number, number, number]; labels?: [string, string, string]; lo?: [number, number, number] }> = ({ g, m, o, labels = ['x', 'y', 'z'], lo = [1, 1, 1] }) => {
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
          <Lbl p={away(p, q, I, 50)} text={labels[c]} color={col[c]} o={o[c] * lo[c]} />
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
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 940, size = 56, color = C.ink, out }) => {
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

/** Red card for a wrong choice. */
const Card: React.FC<{ x: number; y: number; start: number; out?: number; children: React.ReactNode }> = ({ x, y, start, out, children }) => {
  const f = useCurrentFrame();
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.red, color: '#fff', borderRadius: 18, padding: '8px 28px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start), opacity: (fadeUp(f, start).opacity as number) * o }}>
      {children}
    </div>
  );
};

const CH = ['\\dfrac{1344}{65}', '21', '28', '\\dfrac{2688}{65}', '42'];
const Chips: React.FC<{ x: number; y: number; w: number; start: (i: number) => number; right?: number }> = ({ x, y, w, start, right }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {CH.map((c, i) => {
        const r = i === 0 && right !== undefined ? ease(f, right, 8) : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), display: 'flex', alignItems: 'center', background: r > 0 ? C.green : C.card, color: r > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '8px 14px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 48, marginRight: 10 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={56} />
          </div>
        );
      })}
    </div>
  );
};

/** The question card (the full question with D, E, F named); marks light up as the voice reaches them. */
const QCard: React.FC<{ x: number; y: number; w: number; m: [number, number, number]; pad?: number }> = ({ x, y, w, m, pad = 30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 32, padding: `${pad}px 44px`, fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      Triangle ABC has <Mark on={m[0]}>AB = 13, BC = 14 and CA = 15</Mark>. Its inscribed circle <Mark on={m[1]}>touches BC, CA and AB at D, E and F</Mark>. What is the <Mark on={m[2]}>area of triangle DEF</Mark>?
    </div>
  );
};

/** Pause countdown at 0.7 size (centre x, top y). */
const SmallCountdown: React.FC<{ scene: Scene; cx: number; top: number }> = ({ scene, cx, top }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.7)', transformOrigin: '0 0' }}>
    <Countdown scene={scene} seconds={5} x={cx / 0.7} y={top / 0.7 + 260} tick={TICK} label={<span style={{ fontSize: 70, whiteSpace: 'nowrap' }}>Pause &amp; try<span style={{ color: C.primary }}>!</span></span>} />
  </div>
);

// ---------- scenes ----------
const M1 = view(210, 730, 44); // the standard figure, left side
const MI = view(190, 745, 48); // intro figure

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const p = pulse(f, wf(scene, 0, 'three points'), wf(scene, 0, 'where'));
  const def = ease(f, wf(scene, 0, 'touches'), 16);
  const chip = wf(scene, 1, 'a quarter');
  return (
    <>
      <Stage>
        <Fig g={g} m={MI} def={def}>
          {[g.D, g.E, g.F].map((q, i) => (
            <Ring key={i} p={MI(q)} color={GREEN} o={p} />
          ))}
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 1060, top: 330, width: 780, background: C.card, border: `6px solid ${C.violet}`, borderRadius: 30, padding: '24px 40px', fontSize: 84, fontWeight: 900, lineHeight: 1.15, color: C.ink, boxShadow: '0 8px 30px rgba(123,97,255,0.18)', ...fadeUp(f, chip) }}>
        <span style={{ color: GREEN }}>1/4</span> of the big triangle?
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const o = [ease(f, wf(scene, 0, 'is thirteen', 1), 10), ease(f, wf(scene, 0, 'is fourteen', 1), 10), ease(f, wf(scene, 0, 'is fifteen', 1), 10)] as [number, number, number];
  const pd = [wf(scene, 1, 'at d', 1), wf(scene, 1, 'at e', 1), wf(scene, 1, 'at f', 1)];
  const ps = pd.map((a) => pulse(f, a, a + 22));
  const dd = pd.map((a) => ease(f, a, 8)) as [number, number, number];
  const def = ease(f, wf(scene, 2, 'triangle d'), 16);
  return (
    <>
      <QCard x={860} y={110} w={1010} m={[wf(scene, 0, 'side'), wf(scene, 1, 'circle'), wf(scene, 2, 'area')]} />
      <Chips x={860} y={500} w={1020} start={(i) => 80 + i * 8} />
      <Stage>
        <Fig g={g} m={M1} tri={ease(f, 2, 22)} circ={ease(f, 12, 22)} def={def} dots={dd} dLetters={dd}>
          {[g.D, g.E, g.F].map((q, i) => (
            <Ring key={i} p={M1(q)} color={GREEN} o={ps[i]} />
          ))}
        </Fig>
        <Sides g={g} m={M1} o={o} />
        <Lbl p={[M1(g.A)[0] + 290, M1(g.A)[1] + 75]} text="Area = ?" color={GREEN} size={52} o={def} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const dt = ease(f, wf(scene, 1, 'touch'), 8);
  const def = ease(f, wf(scene, 1, 'points'), 16);
  return (
    <>
      <QCard x={860} y={110} w={1010} m={[1e6, 1e6, wf(scene, 1, 'area')]} />
      <Chips x={860} y={500} w={1020} start={() => 0} />
      <Stage>
        <Fig g={g} m={M1} tri={ease(f, wf(scene, 0, 'big triangle'), 22)} circ={ease(f, wf(scene, 0, 'circle'), 24)} def={def} dots={dt} dLetters={dt}>
          <Sides g={g} m={M1} o={[1, 1, 1]} />
        </Fig>
      </Stage>
    </>
  );
};

const PauseBig: SceneComponent = ({ scene }) => {
  const g = BIG;
  const m = view(150, 758, 31);
  return (
    <>
      <QCard x={40} y={124} w={1830} m={[1e6, 1e6, 1e6]} pad={14} />
      <Chips x={800} y={312} w={1070} start={() => 0} />
      <Stage>
        <Fig g={g} m={m} dLetters={1}>
          <Sides g={g} m={m} o={[1, 1, 1]} />
        </Fig>
      </Stage>
      <SmallCountdown scene={scene} cx={1250} top={472} />
    </>
  );
};

// --- Solution 1 ---
const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [A, B, Cc, I] = [g.A, g.B, g.C, g.I].map(M1) as Pt[];
  const Hh = M1([5, 0]);
  const hl = ease(f, wf(scene, 0, 'drop a height'), 18);
  const hp: Pt = [A[0], A[1] + (Hh[1] - A[1]) * hl];
  const l1 = ease(f, wf(scene, 1, 'five', 0), 10);
  const l2 = ease(f, wf(scene, 2, 'nine'), 10);
  return (
    <>
      <Stage>
        <Fig g={g} m={M1} def={0} dots={0} dLetters={0}>
          <Seg a={A} b={hp} color={C.ink} w={6} dash="12 9" />
          <RightMark at={Hh} toward={A} along={Cc} o={hl >= 1 ? 1 : 0} />
          <Dot p={Hh} color={C.ink} r={9} o={hl >= 1 ? 1 : 0} />
          <Seg a={B} b={Hh} color={C.green} w={13} o={l1} />
          <Lbl p={[(B[0] + Hh[0]) / 2 - 30, B[1] + 50]} text="5" color={C.green} o={l1} />
          <Lbl p={[Hh[0] + 40, (A[1] + Hh[1]) / 2]} text="12" color={C.green} o={ease(f, wf(scene, 1, 'twelve'), 10)} />
          <Lbl p={away(A, B, I, 46)} text="13" color={C.green} o={ease(f, wf(scene, 1, 'thirteen'), 10)} />
          <Seg a={Hh} b={Cc} color={C.amber} w={13} o={l2} />
          <Lbl p={[(Hh[0] + Cc[0]) / 2 + 40, Hh[1] + 50]} text="9" color={C.amber} o={l2} />
          <Lbl p={away(Cc, A, I, 46)} text="15" color={C.amber} o={ease(f, wf(scene, 2, 'fifteen'), 10)} />
        </Fig>
      </Stage>
      <Eq y={190} start={wf(scene, 2, 'and five')} tex={'5 + 9 = 14'} size={60} />
      <Eq y={330} start={wf(scene, 3, 'one over two')} tex={'\\text{Area} = \\dfrac{1}{2}\\cdot 14\\cdot 12'} size={58} />
      <Eq y={510} start={wf(scene, 3, 'eighty four')} tex={'= 84'} size={58} />
      <Boxed x={910} y={495} w={240} h={100} start={wf(scene, 3, 'eighty four', 0, 14)} />
    </>
  );
};

const SolTangents: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const t0 = wf(scene, 0, 'tangent');
  const pc = [ease(f, t0, 10), ease(f, t0 + 12, 10), ease(f, t0 + 24, 10)] as [number, number, number];
  const lo = [ease(f, wf(scene, 1, 'x'), 10), ease(f, wf(scene, 1, 'y'), 10), ease(f, wf(scene, 1, 'z'), 10)] as [number, number, number];
  const n7 = wf(scene, 5, 'is seven', 1);
  const n6 = wf(scene, 5, 'is six', 1);
  const n8 = wf(scene, 5, 'is eight', 1);
  const lab = (a: number, c: string, n: string): string => (f >= a ? n : c);
  return (
    <>
      <Stage>
        <Fig g={g} m={M1} def={0} dots={0}>
          <Pieces g={g} m={M1} o={pc} labels={[lab(n7, 'x', '7'), lab(n6, 'y', '6'), lab(n8, 'z', '8')]} lo={[f >= n7 ? 1 : lo[0], f >= n6 ? 1 : lo[1], f >= n8 ? 1 : lo[2]]} />
        </Fig>
      </Stage>
      <Eq y={120} start={wf(scene, 2, 'equals thirteen', 1)} tex={`${X} + ${Y} = 13`} />
      <Eq y={200} start={wf(scene, 2, 'equals fourteen', 1)} tex={`${Y} + ${Z} = 14`} />
      <Eq y={280} start={wf(scene, 3, 'equals fifteen', 1)} tex={`${Z} + ${X} = 15`} />
      <Eq y={375} start={wf(scene, 4, 'forty two')} tex={`2(${X} + ${Y} + ${Z}) = 42`} />
      <Eq y={475} start={wf(scene, 4, 'twenty one')} tex={`${X} + ${Y} + ${Z} = 21`} />
      <Boxed x={910} y={463} w={500} h={94} start={wf(scene, 4, 'twenty one', 0, 12)} />
      <Eq y={585} start={wf(scene, 5, 'twenty one')} tex={`${X} = 21 - 14`} />
      <Eq x={1310} y={585} start={n7} tex={'= 7'} />
      <Eq y={665} start={n6} tex={`${Y} = 21 - 15 = 6`} />
      <Eq y={745} start={n8} tex={`${Z} = 21 - 13 = 8`} />
    </>
  );
};

const SolCorners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const [A, B, Cc, I, D, E, F] = [g.A, g.B, g.C, g.I, g.D, g.E, g.F].map(M1) as Pt[];
  const sh = ease(f, wf(scene, 0, 'corner'), 14);
  const l4 = scene.lines[4].from;
  const focus = ease(f, wf(scene, 1, 'look'), 10) * (1 - ease(f, l4, 10));
  const arc = ease(f, wf(scene, 1, 'same angle'), 12);
  const afO = ease(f, wf(scene, 2, 'seven', 0, -4), 10);
  const aeO = ease(f, wf(scene, 2, 'seven', 0, -4, 1), 10);
  const st1 = wf(scene, 3, 'shrink');
  const st2 = wf(scene, 3, 'area shrinks');
  const s1 = ease(f, st1, 12) * (1 - ease(f, st2, 10));
  const s2 = ease(f, st2, 12) * (1 - ease(f, l4, 10));
  const ang = (p: Pt) => Math.atan2(p[1] - A[1], p[0] - A[0]);
  const rr = 70;
  const arcPath = `M ${A[0] + rr * Math.cos(ang(Cc))} ${A[1] + rr * Math.sin(ang(Cc))} A ${rr} ${rr} 0 0 1 ${A[0] + rr * Math.cos(ang(B))} ${A[1] + rr * Math.sin(ang(B))}`;
  const hot = (i: number) => (i === 0 ? 1 : 0.35 + 0.65 * (1 - focus));
  const six = ease(f, wf(scene, 5, 'six'), 10);
  const eight = ease(f, wf(scene, 6, 'eight'), 10);
  return (
    <>
      <Stage>
        <Fig g={g} m={M1} dLetters={1} under={<Corners g={g} m={M1} o={[sh, sh * hot(1), sh * hot(2)]} />}>
          <polygon points={poly([A, F, Cc])} fill="none" stroke={C.red} strokeWidth={7} strokeDasharray="14 10" strokeLinejoin="round" opacity={s1} />
          <polygon points={poly([A, F, E])} fill="none" stroke={C.red} strokeWidth={8} strokeLinejoin="round" opacity={s2} />
          <path d={arcPath} fill="none" stroke={C.red} strokeWidth={8} opacity={arc} />
          <Seg a={A} b={F} color={GREEN} w={14} o={afO} />
          <Seg a={A} b={E} color={GREEN} w={14} o={aeO} />
          <Lbl p={away(A, F, I, 48)} text="7" color={GREEN} o={afO} />
          <Lbl p={away(A, E, I, 48)} text="7" color={GREEN} o={aeO} />
          <Lbl p={away(F, B, I, 48)} text="6" color={VIO} o={six} />
          <Lbl p={away(B, D, I, 48)} text="6" color={VIO} o={six} />
          <Lbl p={away(D, Cc, I, 48)} text="8" color={AMB} o={eight} />
          <Lbl p={away(Cc, E, I, 48)} text="8" color={AMB} o={eight} />
        </Fig>
      </Stage>
      <Eq y={140} start={wf(scene, 0, 'minus')} tex={'\\text{DEF} = 84 - (\\text{3 corners})'} size={56} out={l4} />
      <Eq y={245} start={wf(scene, 2, 'thirteen')} tex={'\\dfrac{AF}{AB} = \\dfrac{7}{13}'} size={56} out={l4} />
      <Eq x={1400} y={245} start={wf(scene, 2, 'fifteen')} tex={'\\dfrac{AE}{AC} = \\dfrac{7}{15}'} size={56} out={l4} />
      <Eq y={430} start={st1} tex={'AB \\to AF:\\ \\text{area}\\times\\dfrac{7}{13}'} size={56} out={l4} />
      <Eq y={615} start={st2} tex={'AC \\to AE:\\ \\text{area}\\times\\dfrac{7}{15}'} size={56} out={l4} />
      <Eq y={140} start={wf(scene, 4, 'times', 0, -6, 1)} tex={'A:\\ \\dfrac{7}{13}\\cdot\\dfrac{7}{15}\\cdot 84'} size={56} />
      <Eq x={1480} y={140} start={wf(scene, 4, 'eighty four')} tex={'= \\dfrac{1372}{65}'} size={56} />
      <Eq y={330} start={wf(scene, 5, 'times', 0, -6, 1)} tex={'B:\\ \\dfrac{6}{13}\\cdot\\dfrac{6}{14}\\cdot 84'} size={56} />
      <Eq x={1480} y={330} start={wf(scene, 5, 'eighty four')} tex={'= \\dfrac{1080}{65}'} size={56} />
      <Eq y={520} start={wf(scene, 6, 'times', 0, -6, 1)} tex={'C:\\ \\dfrac{8}{14}\\cdot\\dfrac{8}{15}\\cdot 84'} size={56} />
      <Eq x={1480} y={520} start={wf(scene, 6, 'eighty four')} tex={'= \\dfrac{1664}{65}'} size={56} />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const d = lineEnd(scene, 2);
  const aOn = ease(f, d, 10);
  const fade = ease(f, scene.lines[2].from + 4, 14);
  const l4 = scene.lines[4].from;
  const l2 = scene.lines[2].from;
  return (
    <>
      <Stage>
        <Fig g={g} m={M1} under={<Corners g={g} m={M1} o={[1 - fade, 1 - fade, 1 - fade]} />} def={0.4 + 0.6 * aOn} dLetters={1} />
      </Stage>
      <Eq y={140} start={wf(scene, 0, 'four thousand')} tex={'\\dfrac{1372 + 1080 + 1664}{65} = \\dfrac{4116}{65}'} size={56} out={l2} />
      <Eq y={330} start={wf(scene, 1, 'five thousand')} tex={'84 = \\dfrac{5460}{65}'} size={56} out={l2} />
      <Eq y={104} start={wf(scene, 2, 'subtract')} tex={'\\text{DEF} = \\dfrac{5460 - 4116}{65}'} size={56} />
      <Eq y={280} start={wf(scene, 2, 'one thousand')} tex={'= \\dfrac{1344}{65}'} size={56} />
      <Boxed x={910} y={262} w={280} h={178} start={d} />
      <Chime start={d} />
      <Chips x={860} y={466} w={1020} start={(i) => wf(scene, 3, 'choice a') + i * 4} right={wf(scene, 3, 'choice a', 1)} />
      <Eq y={660} start={wf(scene, 3, 'sixteen')} tex={'\\dfrac{1344}{5460} = \\dfrac{16}{65}'} size={56} out={l4} />
      <Eq y={660} start={wf(scene, 4, 'sixteen')} tex={'\\dfrac{1}{4} = \\dfrac{16}{64}'} size={56} />
      <Eq x={1380} y={660} start={wf(scene, 4, 'just under')} tex={'\\dfrac{16}{65} < \\dfrac{16}{64}'} size={56} />
      <Confetti x={1400} y={360} start={d + 4} seed={5} />
    </>
  );
};

// --- Solution 2 ---
const SolPoints: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  const M = view(210, 740, 44);
  const [A, B, Cc, I, D, E, F] = [g.A, g.B, g.C, g.I, g.D, g.E, g.F].map(M) as Pt[];
  const gridO = ease(f, wf(scene, 0, 'a grid', 1), 12);
  const bO = ease(f, wf(scene, 1, 'zero zero', 1), 8);
  const cO = ease(f, wf(scene, 1, 'fourteen'), 8);
  const aO = ease(f, wf(scene, 1, 'five twelve', 1), 8);
  const triO = ease(f, 0, 12);
  const circO = ease(f, wf(scene, 2, 'touch point'), 14);
  const six1 = ease(f, wf(scene, 2, 'six from'), 8);
  const dOn = ease(f, wf(scene, 2, 'six zero'), 8);
  const a1 = ease(f, wf(scene, 3, 'six thirteenths'), 16);
  const fOn = ease(f, wf(scene, 4, 'thirty'), 8);
  const a2 = ease(f, wf(scene, 5, 'eight fifteenths'), 16);
  const eOn = ease(f, wf(scene, 6, 'forty six'), 8);
  const along = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const arrow = (p: Pt, q: Pt, color: string, o: number) => {
    if (o <= 0) return null;
    const l = len(p, q);
    const ux = (q[0] - p[0]) / l;
    const uy = (q[1] - p[1]) / l;
    const s = 22;
    return (
      <g>
        <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={13} strokeLinecap="round" />
        <polygon points={poly([q, [q[0] - ux * s - uy * s * 0.6, q[1] - uy * s + ux * s * 0.6], [q[0] - ux * s + uy * s * 0.6, q[1] - uy * s - ux * s * 0.6]])} fill={color} />
      </g>
    );
  };
  const grid = Array.from({ length: 15 }, (_, i) => i);
  return (
    <>
      <Stage>
        <g opacity={gridO}>
          {grid.map((i) => (
            <line key={`v${i}`} x1={M([i, 0])[0]} y1={M([i, 0])[1]} x2={M([i, 0])[0]} y2={M([i, 13])[1]} stroke={C.line} strokeWidth={i === 0 ? 0 : 2} />
          ))}
          {Array.from({ length: 14 }, (_, i) => i).map((i) => (
            <line key={`h${i}`} x1={M([0, i])[0]} y1={M([0, i])[1]} x2={M([14, i])[0]} y2={M([14, i])[1]} stroke={C.line} strokeWidth={i === 0 ? 0 : 2} />
          ))}
          <line x1={M([0, 0])[0]} y1={M([0, 0])[1]} x2={M([0, 13])[0]} y2={M([0, 13])[1]} stroke={C.muted} strokeWidth={4} />
          <line x1={M([0, 0])[0]} y1={M([0, 0])[1]} x2={M([15, 0])[0]} y2={M([15, 0])[1]} stroke={C.muted} strokeWidth={4} />
        </g>
        <polygon points={poly([A, B, Cc])} fill={C.card} fillOpacity={0.6} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" opacity={triO} />
        <circle cx={I[0]} cy={I[1]} r={4 * kOf(M)} fill={C.violet} fillOpacity={0.07} stroke={C.violet} strokeWidth={6} opacity={circO} />
        <Seg a={B} b={D} color={GREEN} w={13} o={six1} />
        <Lbl p={[(B[0] + D[0]) / 2, B[1] - 40]} text="6" color={GREEN} o={six1} />
        {arrow(B, along(B, A, (6 / 13) * a1), VIO, a1)}
        {arrow(Cc, along(Cc, A, (8 / 15) * a2), AMB, a2)}
        <Dot p={B} color={C.ink} o={bO} />
        <Dot p={Cc} color={C.ink} o={cO} />
        <Dot p={A} color={C.ink} o={aO} />
        <Dot p={D} color={GREEN} o={dOn} />
        <Dot p={F} color={GREEN} o={fOn} />
        <Dot p={E} color={GREEN} o={eOn} />
        <Lbl p={[B[0] - 20, B[1] + 46]} text={bO > 0 ? 'B (0, 0)' : 'B'} o={triO} />
        <Lbl p={[Cc[0], Cc[1] + 46]} text={cO > 0 ? 'C (14, 0)' : 'C'} o={triO} />
        <Lbl p={[A[0], A[1] - 44]} text={aO > 0 ? 'A (5, 12)' : 'A'} o={triO} />
        <Lbl p={[D[0], D[1] - 38]} text="D" color={GREEN} o={dOn} />
        <Lbl p={away(A, B, I, 44, 0.5)} text="F" color={GREEN} o={fOn} />
        <Lbl p={away(Cc, A, I, 44, 8 / 15)} text="E" color={GREEN} o={eOn} />
        <Lbl p={away(B, A, I, 124, 0.22)} text="6/13" color={VIO} o={ease(f, wf(scene, 3, 'six thirteenths', 0, 10), 8)} size={48} />
        <Lbl p={away(Cc, A, I, 80, 0.2)} text="8/15" color={AMB} o={ease(f, wf(scene, 5, 'eight fifteenths', 0, 10), 8)} size={48} />
      </Stage>
      <Eq y={135} start={wf(scene, 2, 'six zero')} tex={'D = (6,\\ 0)'} />
      <Eq x={1420} y={104} start={wf(scene, 3, 'six thirteenths')} tex={'\\dfrac{6}{13}\\cdot(5,\\ 12)'} color={VIO} />
      <Eq y={262} start={wf(scene, 4, 'seventy two')} tex={'F = \\left(\\dfrac{30}{13},\\ \\dfrac{72}{13}\\right)'} />
      <Eq x={1440} y={318} start={wf(scene, 5, 'eight fifteenths')} tex={'5 - 14 = -9'} color={AMB} />
      <Eq y={468} start={wf(scene, 6, 'puts')} tex={'E = (14,\\ 0) + \\dfrac{8}{15}\\cdot(-9,\\ 12)'} />
      <Eq x={1000} y={645} start={wf(scene, 6, 'thirty two')} tex={'= \\left(\\dfrac{46}{5},\\ \\dfrac{32}{5}\\right)'} />
    </>
  );
};

const SolShoelace: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = lineEnd(scene, 2);
  return (
    <>
      <Note x={60} y={122} start={wf(scene, 0, 'shoelace')} color={C.violet}>
        Shoelace: add each x × (next y − previous y)
      </Note>
      <Eq x={60} y={227} start={wf(scene, 0, 'these')} tex={'D = (6,\\ 0)'} />
      <Eq x={500} y={192} start={wf(scene, 0, 'these', 0, 10)} tex={'E = \\left(\\dfrac{46}{5},\\ \\dfrac{32}{5}\\right)'} />
      <Eq x={1100} y={192} start={wf(scene, 0, 'these', 0, 20)} tex={'F = \\left(\\dfrac{30}{13},\\ \\dfrac{72}{13}\\right)'} />
      <Eq x={60} y={380} start={wf(scene, 1, 'the three')} tex={'6\\left(\\dfrac{32}{5} - \\dfrac{72}{13}\\right) = \\dfrac{336}{65}'} />
      <Eq x={900} y={380} start={wf(scene, 1, 'terms')} tex={'\\dfrac{46}{5}\\left(\\dfrac{72}{13} - 0\\right) = \\dfrac{3312}{65}'} />
      <Eq x={60} y={568} start={wf(scene, 1, 'add')} tex={'\\dfrac{30}{13}\\left(0 - \\dfrac{32}{5}\\right) = -\\dfrac{960}{65}'} />
      <Eq x={900} y={582} start={wf(scene, 1, 'two thousand')} tex={'\\text{total} = \\dfrac{2688}{65}'} />
      <Eq x={1370} y={582} start={wf(scene, 2, 'one thousand')} tex={'\\div 2 = \\dfrac{1344}{65}'} />
      <Boxed x={1345} y={564} w={385} h={178} start={d} />
      <Chime start={d} />
      <div style={{ position: 'absolute', left: 1760, top: 613, ...fadeUp(f, d + 4) }}>
        <svg width={80} height={80} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={C.primary} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <Note x={60} y={768} w={1700} start={wf(scene, 3, 'when the')} color={C.violet}>
        Pick it when the corners land on easy grid points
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
  const mt = ease(f, wf(scene, 0, 'midpoints'), 16);
  const six = ease(f, wf(scene, 1, 'six'), 10);
  const seven = ease(f, wf(scene, 1, 'seven'), 10);
  const out = scene.lines[4].from;
  const fo = 1 - ease(f, out, 10);
  const sh = ease(f, wf(scene, 3, 'three corners'), 14);
  return (
    <>
      <Stage>
        <Fig g={g} m={M1} dLetters={0} under={<Corners g={g} m={M1} o={[sh * fo, sh * fo, sh * fo]} />}>
          <g opacity={fo}>
            <polygon points={poly([mAB, mBC, mCA])} fill={AMB} fillOpacity={0.15 * mt} stroke={AMB} strokeOpacity={mt} strokeWidth={7} strokeDasharray="14 10" strokeLinejoin="round" />
            <Dot p={mAB} color={AMB} o={mt} r={13} />
            <Dot p={mBC} color={AMB} o={mt} r={13} />
            <Dot p={mCA} color={AMB} o={mt} r={13} />
            <Lbl p={[D[0] - 42, D[1] + 50]} text="D: 6" color={GREEN} o={six} />
            <Lbl p={[mBC[0] + 12, mBC[1] + 50]} text="7" color={AMB} o={seven} />
          </g>
        </Fig>
      </Stage>
      <Card x={940} y={100} start={wf(scene, 0, 'twenty one')} out={out}>
        B: 21
      </Card>
      <Eq y={205} start={wf(scene, 1, 'fourth')} tex={'\\dfrac{84}{4} = 21'} color={C.red} out={out} />
      <Note x={940} y={362} start={wf(scene, 1, 'six')} color={C.ink} out={out}>
        D is 6 from B, middle is 7
      </Note>
      <Eq y={452} start={wf(scene, 2, 'one third')} tex={'C:\\ \\dfrac{84}{3} = 28'} color={C.red} out={out} />
      <Eq x={1420} y={452} start={wf(scene, 2, 'one half')} tex={'E:\\ \\dfrac{84}{2} = 42'} color={C.red} out={out} />
      <Eq y={632} start={wf(scene, 3, 'three quarters')} tex={'\\text{corners:}\\ \\dfrac{4116}{5460} > \\dfrac{3}{4}'} out={out} />
      <Eq y={150} start={wf(scene, 4, 'double')} tex={'D:\\ \\dfrac{2688}{65} = 2\\times\\dfrac{1344}{65}'} color={C.red} />
      <Note x={940} y={325} start={wf(scene, 4, 'forgot')} color={C.red}>
        forgot to halve
      </Note>
    </>
  );
};

// --- Variant ---
const MV = view(190, 640, 54);
const varSides = (g: Geo, m: Map, o: [number, number, number]) => {
  const [A, B, Cc, I] = [g.A, g.B, g.C, g.I].map(m) as Pt[];
  return (
    <>
      <Lbl p={away(B, Cc, I, 46, 0.25)} text="5" color={C.blue} o={o[0]} />
      <Lbl p={away(Cc, A, I, 46, 0.65)} text="12" color={C.blue} o={o[1]} />
      <Lbl p={away(A, B, I, 46, 0.65)} text="13" color={C.blue} o={o[2]} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const dt = ease(f, wf(scene, 1, 'touch'), 8);
  const def = ease(f, wf(scene, 1, 'points'), 16);
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} tri={ease(f, wf(scene, 0, 'right triangle'), 20)} circ={ease(f, wf(scene, 1, 'what'), 22)} def={def} dots={dt} dLetters={dt}>
          <RightMark at={MV(g.C)} toward={MV(g.A)} along={MV(g.B)} o={ease(f, wf(scene, 0, 'right triangle'), 20) >= 1 ? 1 : 0} s={26} />
          {varSides(g, MV, [ease(f, wf(scene, 0, 'five'), 10), ease(f, wf(scene, 0, 'twelve'), 10), ease(f, wf(scene, 0, 'thirteen'), 10)])}
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 250, fontSize: 60, fontWeight: 800, lineHeight: 1.4, ...fadeUp(f, wf(scene, 0, 'right triangle')) }}>
        Right triangle
        <br />
        sides 5, 12, 13
      </div>
      <div style={{ position: 'absolute', left: 960, top: 500, fontSize: 64, fontWeight: 900, color: GREEN, ...fadeUp(f, wf(scene, 1, 'area')) }}>Area of DEF = ?</div>
    </>
  );
};

const PauseVar: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} dLetters={1}>
          <RightMark at={MV(g.C)} toward={MV(g.A)} along={MV(g.B)} o={1} s={26} />
          {varSides(g, MV, [1, 1, 1])}
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 110, width: 965, background: C.card, borderRadius: 32, padding: '30px 44px', fontSize: 48, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A right triangle has sides 5, 12 and 13. Its inscribed circle touches the sides at D, E and F. What is the area of triangle DEF?
      </div>
      <SmallCountdown scene={scene} cx={1382} top={470} />
    </>
  );
};

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const out = scene.lines[2].from;
  const l4 = scene.lines[4].from;
  const d = lineEnd(scene, 4);
  const pCx = wf(scene, 1, 'two', 0);
  const pA = wf(scene, 1, 'ten');
  const pB = wf(scene, 1, 'three');
  const pc = [ease(f, pA, 10), ease(f, pB, 10), ease(f, pCx, 10)] as [number, number, number];
  const sd = 1 - ease(f, pCx, 8);
  const cC = ease(f, wf(scene, 2, 'thirty'), 12) * 0.9;
  const cA = ease(f, wf(scene, 3, 'two hundred'), 12) * 0.9;
  const cB = ease(f, wf(scene, 3, 'fifty four'), 12) * 0.9;
  return (
    <>
      <Stage>
        <Fig g={g} m={MV} dLetters={1} under={<Corners g={g} m={MV} o={[cA, cB, cC]} />}>
          <RightMark at={MV(g.C)} toward={MV(g.A)} along={MV(g.B)} o={1} s={26} />
          {varSides(g, MV, [sd, sd, sd])}
          <Pieces g={g} m={MV} o={pc} labels={['10', '3', '2']} lo={[1, 1, 1]} />
        </Fig>
      </Stage>
      <Eq x={930} y={100} start={wf(scene, 0, 'is thirty', 1)} tex={'\\dfrac{1}{2}\\cdot 5\\cdot 12 = 30'} out={out} />
      <Eq x={930} y={250} start={wf(scene, 0, 'is fifteen', 1)} tex={'s = \\dfrac{5 + 12 + 13}{2} = 15'} out={out} />
      <Eq x={930} y={430} start={pCx} tex={`C:\\ 15 - 13 = 2`} color={AMB} out={out} />
      <Eq x={930} y={520} start={pA} tex={`A:\\ 15 - 5 = 10`} color={GREEN} out={out} />
      <Eq x={930} y={610} start={pB} tex={`B:\\ 15 - 12 = 3`} color={VIO} out={out} />
      <Eq x={930} y={110} start={wf(scene, 2, 'thirty')} tex={'C:\\ \\dfrac{2}{5}\\cdot\\dfrac{2}{12}\\cdot 30 = 2'} out={l4} />
      <Eq x={930} y={290} start={wf(scene, 3, 'two hundred')} tex={'A:\\ \\dfrac{10}{12}\\cdot\\dfrac{10}{13}\\cdot 30 = \\dfrac{250}{13}'} out={l4} />
      <Eq x={930} y={470} start={wf(scene, 3, 'fifty four')} tex={'B:\\ \\dfrac{3}{5}\\cdot\\dfrac{3}{13}\\cdot 30 = \\dfrac{54}{13}'} out={l4} />
      <Eq x={930} y={110} start={wf(scene, 4, 'thirty')} tex={'30 - 2 - \\dfrac{250}{13} - \\dfrac{54}{13}'} />
      <Eq x={930} y={290} start={wf(scene, 4, 'all three')} tex={'= \\dfrac{390 - 26 - 250 - 54}{13}'} />
      <Eq x={930} y={475} start={wf(scene, 4, 'sixty')} tex={'= \\dfrac{60}{13}'} />
      <Boxed x={900} y={457} w={230} h={178} start={d} />
      <Chime start={d} />
      <Confetti x={1500} y={500} start={d + 4} seed={9} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = BIG;
  return (
    <>
      <Stage>
        <Fig g={g} m={M1} under={<Corners g={g} m={M1} o={[0.9 * ease(f, wf(scene, 0, 'three corners'), 12), 0.9 * ease(f, wf(scene, 0, 'three corners', 0, 8), 12), 0.9 * ease(f, wf(scene, 0, 'three corners', 0, 16), 12)]} />} />
      </Stage>
      <Eq y={150} start={wf(scene, 0, 'touch point')} tex={'\\text{touch-point triangle}'} color={C.violet} />
      <Eq y={230} start={wf(scene, 0, 'minus')} tex={'= \\text{whole} - 3\\text{ corners}'} color={C.violet} />
      <Eq y={350} start={wf(scene, 1, 'times')} tex={'\\text{corner} = \\text{area}\\times\\dfrac{t}{\\text{side}}\\times\\dfrac{t}{\\text{side}}'} />
      <Eq y={540} start={wf(scene, 1, 'tangent')} tex={'t = \\text{tangent piece}'} />
      <Boxed x={910} y={332} w={900} h={178} start={wf(scene, 1, 'over', 0, 4)} color={C.violet} />
      <SignOff start={scene.lines[2].from + 6} text="See you at the next one!" />
      <Confetti x={960} y={380} start={scene.lines[2].from + 14} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseBig,
  'sol1-area': SolArea,
  'sol1-tangents': SolTangents,
  'sol1-corners': SolCorners,
  'sol1-answer': SolAnswer,
  'sol2-points': SolPoints,
  'sol2-shoelace': SolShoelace,
  traps: Traps,
  variant: Variant,
  try2: PauseVar,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook + the figure, no answer.
export const Thumb: React.FC = () => {
  const m = view(70, 560, 40);
  const g = BIG;
  const [D, E, F] = [g.D, g.E, g.F].map(m) as Pt[];
  const cen: Pt = [(D[0] + E[0] + F[0]) / 3, (D[1] + E[1] + F[1]) / 3];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Find the', 'Shaded', <span style={{ color: C.red }}>Part</span>]}>
      <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
        <Fig g={g} m={m} letters={0}>
          <Sides g={g} m={m} o={[1, 1, 1]} bcAt={0.5} />
          <Lbl p={[cen[0] - 2, cen[1] + 2]} text="?" color={C.ink} size={76} />
        </Fig>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
