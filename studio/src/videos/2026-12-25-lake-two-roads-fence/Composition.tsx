import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-lake-two-roads-fence';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const PUR = C.violet; // road A B (17)
const GRN = C.primary; // road A C (28)
const ORG = C.amber; // fence B C (39)
const BLU = C.blue; // lake, radius
const YEL = '#facc15';
const PNK = '#ec4899';
const GRY = '#9aa1b0';

// ---------- geometry (maths units, y up) ----------
type G = { A: Pt; B: Pt; C: Pt; P: Pt; r: number; T: Pt; U: Pt; D: Pt; nums: [string, string, string] };
const TRUE: G = { A: [171 / 13, 140 / 13], B: [0, 0], C: [39, 0], P: [25, -70], r: 70, T: [-19.344, -15.837], U: [51.923, -5.385], D: [25, 0], nums: ['17', '28', '39'] };
const SKETCH: G = { A: [6.031, 6.68], B: [0, 0], C: [16, 0], P: [9.5, -21.376], r: 21.376, T: [-6.366, -7.051], U: [21.4, -3.618], D: [9.5, 0], nums: ['17', '28', '39'] };
const VAR: G = { A: [8.8, 6.6], B: [0, 0], C: [20, 0], P: [11, -33], r: 33, T: [-8.8, -6.6], U: [27.754, -4.569], D: [11, 0], nums: ['11', '13', '20'] };
const O1: Pt = [14, 5]; // small circle
const R1 = 5;
const S_AB: Pt = [10.833, 8.869];
const S_AC: Pt = [15.923, 9.615];
const S_BC: Pt = [14, 0];

type V = { k: number; x: number; y: number };
const lerpV = (a: V, b: V, t: number): V => ({ k: a.k + (b.k - a.k) * t, x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const mk = (v: V) => (p: Pt): Pt => [v.x + p[0] * v.k, v.y - p[1] * v.k];
type Map = (p: Pt) => Pt;
type Clip = [number, number, number, number];

const CROPV: V = { k: 11, x: 326, y: 345 };
const WHOLEV: V = { k: 4.4, x: 271, y: 207 };
const SKV: V = { k: 20, x: 313, y: 350 };
const CLV: V = { k: 20, x: 105, y: 520 };
const FLV: V = { k: 22, x: 280, y: 600 };
const VFV: V = { k: 40, x: 290, y: 640 };
const VCV: V = { k: 18, x: 292, y: 312 };
const CROPP: Clip = [30, 140, 965, 640];
const WHOLEP: Clip = [30, 140, 965, 840];
const SKP: Clip = [30, 140, 995, 840];
const CLP: Clip = [30, 140, 965, 640];
const FLP: Clip = [30, 200, 965, 700];
const VFP: Clip = [30, 130, 780, 700];
const VCP: Clip = [30, 140, 965, 540];
const lerpClip = (a: Clip, b: Clip, t: number): Clip => a.map((x, i) => x + (b[i] - x) * t) as Clip;

const pulse = (f: number, a: number, b: number) => ease(f, a, 5) * (1 - ease(f, b, 5));
const cl = (hex: string, s: string) => `{\\color{${hex}}${s}}`;

// ---------- drawing helpers (pixels, inside <Stage>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number; dash?: string; p?: number }> = ({ a, b, color, w = 8, o = 1, dash, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash} />;

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Dot: React.FC<{ p: Pt; color: string; r?: number; o?: number }> = ({ p, color, r = 9, o = 1 }) => (o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />);
const Ring: React.FC<{ p: Pt; color: string; o: number; r?: number }> = ({ p, color, o, r = 26 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={7} opacity={o} />;

const Fill: React.FC<{ pts: Pt[]; color: string; o: number }> = ({ pts, color, o }) =>
  o <= 0 ? null : <path d={`M ${pts.map((p) => p.join(' ')).join(' L ')} Z`} fill={color} fillOpacity={0.3 * o} />;

/** Point `d` px beside the middle of segment pq, on the side away from `from`. */
const away = (p: Pt, q: Pt, from: Pt, d: number): Pt => {
  const mx = (p[0] + q[0]) / 2;
  const my = (p[1] + q[1]) / 2;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  let nx = -(q[1] - p[1]) / len;
  let ny = (q[0] - p[0]) / len;
  if ((mx - from[0]) * nx + (my - from[1]) * ny < 0) {
    nx = -nx;
    ny = -ny;
  }
  return [mx + nx * d, my + ny * d];
};

const mid = (p: Pt, q: Pt, t = 0.5): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

const Ticks: React.FC<{ p: Pt; q: Pt; n: number; color: string; o: number }> = ({ p, q, n, color, o }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const ux = (q[0] - p[0]) / len;
  const uy = (q[1] - p[1]) / len;
  const [mx, my] = mid(p, q);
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

const RightMark: React.FC<{ at: Pt; toward: Pt; along: Pt; o: number; s?: number }> = ({ at: t, toward, along, o, s = 20 }) => {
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

/** Bracket parallel to pq, pushed `off` px to the side, with a label. */
const Bracket: React.FC<{ p: Pt; q: Pt; off: number; color: string; label: string; o: number; lp?: number }> = ({ p, q, off, color, label, o, lp = 0.5 }) => {
  if (o <= 0) return null;
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const nx = (-(q[1] - p[1]) / len) * off;
  const ny = ((q[0] - p[0]) / len) * off;
  const a: Pt = [p[0] + nx, p[1] + ny];
  const b: Pt = [q[0] + nx, q[1] + ny];
  const m = mid(a, b, lp);
  return (
    <g opacity={o}>
      <Seg a={a} b={b} color={color} w={7} />
      <Seg a={p} b={a} color={color} w={4} />
      <Seg a={q} b={b} color={color} w={4} />
      <Lbl p={[m[0] + nx * 0.9, m[1] + ny * 0.9]} text={label} color={color} />
    </g>
  );
};

type FigProps = {
  g: G;
  v: V;
  id: string;
  clip: Clip;
  glow?: [number, number, number];
  numsO?: number; // side length labels
  numsOne?: [number, number, number];
  ext?: number;
  circ?: number; // lake outline + fill
  letters?: number;
  lettersB?: number;
  touch?: number; // T U D dots + letters
  touchNames?: number;
  center?: number; // P dot + P label
  panel?: boolean;
  children?: React.ReactNode;
};
/** Triangle ABC in road/fence colours, dashed extensions, the outside circle. Overlays go in `children` (pixel space). */
const Fig: React.FC<FigProps> = ({ g, v, id, clip, glow = [0, 0, 0], numsO = 0, numsOne, ext = 0, circ = 1, letters = 0, lettersB = letters, touch = 0, touchNames = 0, center = 0, panel = true, children }) => {
  const m = mk(v);
  const [a, b, c, p, t, u, d] = [g.A, g.B, g.C, g.P, g.T, g.U, g.D].map(m) as Pt[];
  const no = numsOne ?? [numsO, numsO, numsO];
  return (
    <>
      <defs>
        <clipPath id={id}>
          <rect x={clip[0]} y={clip[1]} width={clip[2] - clip[0]} height={clip[3] - clip[1]} rx={24} />
        </clipPath>
      </defs>
      {panel && <rect x={clip[0]} y={clip[1]} width={clip[2] - clip[0]} height={clip[3] - clip[1]} rx={24} fill={C.card} stroke={C.line} strokeWidth={4} />}
      <g clipPath={`url(#${id})`}>
        {circ > 0 && <circle cx={p[0]} cy={p[1]} r={g.r * v.k} fill={BLU} fillOpacity={0.09 * circ} stroke={BLU} strokeWidth={6} strokeOpacity={circ} />}
        {glow[0] > 0 && <Seg a={a} b={b} color={PUR} w={22} o={0.3 * glow[0]} />}
        {glow[1] > 0 && <Seg a={a} b={c} color={GRN} w={22} o={0.3 * glow[1]} />}
        {glow[2] > 0 && <Seg a={b} b={c} color={ORG} w={22} o={0.3 * glow[2]} />}
        {ext > 0 && <Seg a={b} b={t} color={PUR} w={6} dash="14 10" o={ext} p={ext} />}
        {ext > 0 && <Seg a={c} b={u} color={GRN} w={6} dash="14 10" o={ext} p={ext} />}
        <Seg a={a} b={b} color={PUR} w={9} />
        <Seg a={a} b={c} color={GRN} w={9} />
        <Seg a={b} b={c} color={ORG} w={9} />
        {children}
      </g>
      <Lbl p={away(a, b, c, 44)} text={g.nums[0]} color={PUR} o={no[0]} />
      <Lbl p={away(a, c, b, 44)} text={g.nums[1]} color={GRN} o={no[1]} />
      <Lbl p={away(b, c, a, 44)} text={g.nums[2]} color={ORG} o={no[2]} />
      <Lbl p={[a[0], a[1] - 46]} text="A" o={letters} />
      <Lbl p={[b[0] - 36, b[1] - 30]} text="B" o={lettersB} />
      <Lbl p={[c[0] + 36, c[1] - 30]} text="C" o={letters} />
      <Dot p={t} color={PUR} r={11} o={touch} />
      <Dot p={u} color={GRN} r={11} o={touch} />
      <Dot p={d} color={ORG} r={11} o={touch} />
      <Lbl p={[t[0] - 12, t[1] - 38]} text="T" o={touchNames} />
      <Lbl p={[u[0] + 18, u[1] - 38]} text="U" o={touchNames} />
      <Lbl p={[d[0] + 22, d[1] + 42]} text="D" o={touchNames} />
      <Dot p={p} color={BLU} r={11} o={center} />
      <Lbl p={[p[0] + 40, p[1] + 6]} text="P" color={BLU} o={center} />
    </>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; out?: number; strong?: boolean }> = ({ y, tex, start, x = 1030, size = 52, out, strong }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * o }}>
      <Tex tex={tex} size={strong ? size + 8 : size} color={strong ? C.green : C.ink} />
    </div>
  );
};

const Card: React.FC<{ x: number; y: number; w?: number; start: number; out?: number; color?: string; children: React.ReactNode; size?: number }> = ({ x, y, w = 860, start, out, color = C.red, children, size = 46 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = out === undefined ? 1 : 1 - ease(f, out, 10);
  if ((s.opacity as number) * o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `6px solid ${color}`, borderRadius: 26, padding: '14px 30px', fontSize: size, fontWeight: 800, lineHeight: 1.25, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...s, opacity: (s.opacity as number) * o }}>
      {children}
    </div>
  );
};

const CH = ['5', '15', '35', '70', '140'];
type Mk = { wrong?: number; right?: number };
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; marks?: Mk[]; size?: number }> = ({ x, y, start, marks = [], size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {CH.map((c, i) => {
        const k = marks[i] ?? {};
        const wrong = k.wrong === undefined ? 0 : ease(f, k.wrong, 8);
        const right = k.right === undefined ? 0 : ease(f, k.right, 8);
        const bg = right > 0 ? C.green : wrong > 0 ? C.red : C.card;
        const fg = right > 0 || wrong > 0 ? '#fff' : C.ink;
        return (
          <div key={c} style={{ ...fadeUp(f, start(i), 10), background: bg, color: fg, borderRadius: 18, padding: '10px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.72, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const NotToScale: React.FC<{ o?: number; top?: number }> = ({ o = 1, top = 150 }) => (
  <div style={{ position: 'absolute', left: 690, top, background: C.amber, color: '#fff', borderRadius: 999, padding: '4px 20px', fontSize: 30, fontWeight: 900, opacity: o }}>sketch · not to scale</div>
);

const QTEXT = (
  <>
    A triangle has side lengths <b>17</b>, <b>28</b>, and <b>39</b>. A circle outside the triangle is tangent to the side of length <b>39</b> and to the extensions of the other two sides. What is its radius?
  </>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(CROPV);
  const g = TRUE;
  const [a, d] = [g.A, g.D].map(m) as Pt[];
  const glow = pulse(f, at(scene, 0, 0.2), at(scene, 0, 0.5));
  const ping = (i: number) => pulse(f, at(scene, 0, 0.55 + i * 0.12), at(scene, 0, 0.8 + i * 0.12));
  const arrow = ease(f, at(scene, 1, 0.1), 40);
  return (
    <>
      <Stage>
        <Fig g={g} v={CROPV} id="intro" clip={CROPP} glow={[glow, glow, glow]} ext={ease(f, 0, 1)} touch={ease(f, at(scene, 0, 0.55), 8)}>
          <path d={`M ${a[0] - 20} ${a[1] - 6} L ${a[0] - 20} ${a[1] - 34} L ${a[0]} ${a[1] - 54} L ${a[0] + 20} ${a[1] - 34} L ${a[0] + 20} ${a[1] - 6} Z`} fill={C.amber} stroke={C.ink} strokeWidth={4} />
          {[g.T, g.U, g.D].map((q, i) => <Ring key={i} p={m(q)} color={BLU} o={ping(i)} />)}
          <Seg a={d} b={[d[0], d[1] + 280]} color={BLU} w={8} dash="16 12" p={arrow} o={arrow} />
          <Lbl p={[d[0] + 54, d[1] + 130]} text="?" color={BLU} size={80} o={arrow} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: 1020, top: 220, display: 'flex', flexDirection: 'column', gap: 26, fontSize: 56, fontWeight: 900 }}>
        <Pill x={0} y={0} color={PUR} style={{ position: 'relative', fontSize: 56, ...fadeUp(f, at(scene, 0, 0.15)) }}>two roads</Pill>
        <Pill x={0} y={0} color={ORG} style={{ position: 'relative', fontSize: 56, ...fadeUp(f, at(scene, 0, 0.35)) }}>one fence</Pill>
        <Pill x={0} y={0} color={BLU} style={{ position: 'relative', fontSize: 56, ...fadeUp(f, at(scene, 0, 0.55)) }}>a round lake</Pill>
      </div>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(CROPV);
  const sideO = (i: number) => ease(f, at(scene, 0, 0.55 + i * 0.12), 8);
  const touchPulse = pulse(f, at(scene, 1, 0.35), at(scene, 1, 0.8));
  return (
    <>
      <Stage>
        <Fig g={TRUE} v={CROPV} id="q" clip={CROPP} numsOne={[sideO(0), sideO(1), sideO(2)]} glow={[pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.7)), pulse(f, at(scene, 0, 0.7), at(scene, 0, 0.85)), pulse(f, at(scene, 0, 0.85), at(scene, 0, 1))]} ext={ease(f, at(scene, 2, 0.1), 40)} touch={ease(f, at(scene, 1, 0.3), 8)}>
          <Ring p={m(TRUE.D)} color={BLU} o={touchPulse} />
        </Fig>
      </Stage>
      <Pill x={80} y={685} color={BLU} style={{ fontSize: 40, ...fadeUp(f, at(scene, 1, 0.45)) }}>tangent = just touches</Pill>
      <div style={{ position: 'absolute', left: 1000, top: 120, width: 880, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 44, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>{QTEXT}</div>
      <ChoiceRow x={1000} y={640} start={(i) => at(scene, 3, 0.45 + i * 0.1)} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const letters = ease(f, at(scene, 0, 0.05), 10);
  return (
    <>
      <Stage>
        <Fig g={TRUE} v={CROPV} id="asked" clip={CROPP} numsO={1} ext={1} letters={letters} touch={1} glow={[0, 0, pulse(f, at(scene, 0, 0.5), at(scene, 0, 1))]} />
      </Stage>
      <Card x={1010} y={200} w={820} color={GRN} start={at(scene, 1, 0.1)} size={54}>
        sides <b>17, 28, 39</b> ✓
      </Card>
      <Card x={1010} y={360} w={820} color={BLU} start={at(scene, 1, 0.55)} size={54}>
        radius <b>r = ?</b>
      </Card>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig g={TRUE} v={CROPV} id="try1" clip={CROPP} numsO={1} ext={1} letters={1} touch={1} />
      </Stage>
      <Text x={1440} y={110} w={880} size={58} weight={900} align="center" style={fadeUp(f, 4)}>
        radius r = ?
      </Text>
      <ChoiceRow x={40} y={700} start={() => 0} />
      <Countdown scene={scene} seconds={5} x={1440} y={560} tick={TICK} />
    </>
  );
};

const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = SKETCH;
  const m = mk(SKV);
  const [a, b, c, p, t, u, d] = [g.A, g.B, g.C, g.P, g.T, g.U, g.D].map(m) as Pt[];
  const sp = ease(f, at(scene, 0, 0.25), 8);
  const lines = ease(f, at(scene, 0, 0.5), 18);
  const rad = (i: number) => ease(f, at(scene, 1, 0.15 + i * 0.2), 12);
  const fabO = ease(f, at(scene, 2, 0.45), 14);
  const fac = ease(f, at(scene, 4, 0.1), 14);
  const fbc = ease(f, at(scene, 4, 0.55), 14);
  const bt = pulse(f, at(scene, 3, 0.1), at(scene, 3, 0.6));
  return (
    <>
      <Stage>
        <Fig g={g} v={SKV} id="split" clip={SKP} numsO={1} ext={1} letters={1} touch={1} center={sp}>
          <Fill pts={[p, a, b]} color={PUR} o={fabO} />
          <Fill pts={[p, a, c]} color={GRN} o={fac} />
          <Fill pts={[p, b, c]} color={ORG} o={fbc} />
          {[a, b, c].map((q, i) => <Seg key={i} a={p} b={q} color={GRY} w={5} p={lines} o={lines} />)}
          {[t, u, d].map((q, i) => <Seg key={i} a={p} b={q} color={BLU} w={8} p={rad(i)} o={rad(i)} />)}
          {[t, u, d].map((q, i) => <Lbl key={i} p={[mid(p, q)[0] + (i === 0 ? -30 : i === 1 ? 32 : 34), mid(p, q)[1] - 8]} text="r" color={BLU} o={rad(i)} />)}
          <RightMark at={t} toward={p} along={b} o={rad(0)} />
          <RightMark at={u} toward={p} along={c} o={rad(1)} />
          <RightMark at={d} toward={p} along={c} o={rad(2)} />
          <Seg a={b} b={t} color={PNK} w={14} o={bt * 0.7} />
        </Fig>
      </Stage>
      <NotToScale />
      <Eq y={290} start={at(scene, 2, 0.6)} tex={`${cl(PUR, '\\triangle PAB')} = \\dfrac{17r}{2}`} />
      <Card x={1030} y={170} w={760} color={PUR} start={at(scene, 2, 0.15)} size={44}>base <b>17</b>, height <b>r</b></Card>
      <Eq y={440} start={at(scene, 4, 0.2)} tex={`${cl(GRN, '\\triangle PAC')} = \\dfrac{28r}{2}`} />
      <Eq y={590} start={at(scene, 4, 0.6)} tex={`${cl(ORG, '\\triangle PBC')} = \\dfrac{39r}{2}`} />
    </>
  );
};

const SolTwoways: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = SKETCH;
  const m = mk(SKV);
  const [a, b, c, p, t, u, d] = [g.A, g.B, g.C, g.P, g.T, g.U, g.D].map(m) as Pt[];
  const outline = ease(f, at(scene, 0, 0.15), 24);
  const cut1 = ease(f, at(scene, 1, 0.1), 14);
  const cut2 = ease(f, at(scene, 2, 0.1), 14);
  const fade = 1 - cut2;
  return (
    <>
      <Stage>
        <Fig g={g} v={SKV} id="two" clip={SKP} numsO={1} ext={1} letters={1} touch={0.0} center={1}>
          <Fill pts={[p, a, b]} color={PUR} o={cut1 * fade} />
          <Fill pts={[p, a, c]} color={GRN} o={cut1 * fade} />
          <Fill pts={[a, b, c]} color={YEL} o={cut2} />
          <Fill pts={[p, b, c]} color={ORG} o={cut2} />
          {[t, u, d].map((q, i) => <Seg key={i} a={p} b={q} color={BLU} w={5} o={0.25} />)}
          <path d={`M ${a.join(' ')} L ${b.join(' ')} L ${p.join(' ')} L ${c.join(' ')} Z`} fill="none" stroke={BLU} strokeWidth={14} strokeLinejoin="round" opacity={0.55 * Math.min(1, outline) * (1 - 0.6 * cut1)} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - outline} />
          <Seg a={a} b={p} color={C.ink} w={7} dash="14 10" o={cut1 * fade} />
          <Seg a={b} b={c} color={C.ink} w={7} dash="14 10" o={cut2} />
        </Fig>
      </Stage>
      <NotToScale />
      <Eq y={170} start={at(scene, 1, 0.4)} out={at(scene, 3, 0.1)} tex={`\\dfrac{17r}{2} + \\dfrac{28r}{2} = \\dfrac{45r}{2}`} />
      <Eq y={335} start={at(scene, 2, 0.4)} out={at(scene, 3, 0.1)} tex={`${cl(YEL === '#facc15' ? '#c99a00' : YEL, '\\triangle ABC')} + \\dfrac{39r}{2}`} />
      <Eq y={170} start={at(scene, 3, 0.1) + 8} tex={`\\dfrac{45r}{2} = \\triangle ABC + \\dfrac{39r}{2}`} />
      <Eq y={330} start={at(scene, 3, 0.6)} tex={`\\triangle ABC = \\dfrac{45r - 39r}{2}`} />
      <Eq y={490} start={at(scene, 4, 0.3)} tex={`= \\dfrac{6r}{2} = 3r`} strong />
      <Card x={1030} y={660} w={560} color={C.violet} start={at(scene, 4, 0.75)} size={46}>area of △ABC = ?</Card>
    </>
  );
};

// FLAT triangle: A(0,0) C(28,0) B(-8,15)
const FA: Pt = [0, 0];
const FC: Pt = [28, 0];
const FB: Pt = [-8, 15];
const FH: Pt = [-8, 0];
const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(FLV);
  const [a, c, b, h] = [FA, FC, FB, FH].map(m) as Pt[];
  const ext = ease(f, at(scene, 0, 0.35), 20);
  const drop = ease(f, at(scene, 0, 0.6), 20);
  const lab = ease(f, at(scene, 1, 0.15), 10);
  const small = ease(f, at(scene, 2, 0.2), 14);
  const big = ease(f, at(scene, 3, 0.2), 14);
  const strike = ease(f, at(scene, 4, 0.5), 10);
  const area = ease(f, at(scene, 7, 0.55), 14);
  const sx = (s: string) => (strike > 0.5 ? `\\cancel{${s}}` : s);
  const sq = `${sx('x^2')} + ${sx('h^2')}`;
  return (
    <>
      <Stage>
        <rect x={30} y={200} width={935} height={500} rx={24} fill={C.card} stroke={C.line} strokeWidth={4} />
        <Fill pts={[h, a, b]} color={PUR} o={small} />
        <Fill pts={[h, c, b]} color={ORG} o={big * 0.6} />
        <Fill pts={[a, c, b]} color={YEL} o={area} />
        <Seg a={a} b={h} color={GRY} w={5} dash="12 9" p={ext} o={ext} />
        <Seg a={b} b={h} color={C.ink} w={6} dash="12 9" p={drop} o={drop} />
        <Seg a={a} b={b} color={PUR} w={9} />
        <Seg a={a} b={c} color={GRN} w={9} />
        <Seg a={b} b={c} color={ORG} w={9} />
        <RightMark at={h} toward={b} along={a} o={drop} />
        <Lbl p={[mid(h, a)[0], mid(h, a)[1] + 40]} text="x" o={lab} />
        <Lbl p={[h[0] - 36, mid(h, b)[1]]} text="h" o={lab} />
        <Lbl p={[mid(a, c)[0], a[1] + 44]} text="28" color={GRN} />
        <Lbl p={away(a, b, c, 44)} text="17" color={PUR} />
        <Lbl p={away(b, c, a, 44)} text="39" color={ORG} />
      </Stage>
      <Eq y={140} x={1000} size={50} start={at(scene, 2, 0.35)} tex={`${sq} = 17^2 = 289`} />
      <Eq y={220} x={1000} size={50} start={at(scene, 3, 0.45)} tex={`(28 + x)^2 + h^2 = 39^2 = 1521`} />
      <Eq y={300} x={1000} size={50} start={at(scene, 4, 0.15)} tex={`784 + 56x + ${sx('x^2')} + ${sx('h^2')} = 1521`} />
      <Eq y={380} x={1000} size={50} start={at(scene, 4, 0.75)} tex={`784 + 56x = 1521 - 289 = 1232`} />
      <Eq y={460} x={1000} size={50} start={at(scene, 5, 0.1)} tex={`56x = 1232 - 784 = 448`} />
      <Eq y={535} x={1000} size={50} start={at(scene, 5, 0.65)} tex={`x = 8`} strong />
      <Eq y={610} x={1000} size={50} start={at(scene, 6, 0.4)} tex={`8^2 + 15^2 = 17^2,\\; h = 15`} />
      <Eq y={690} x={1000} size={50} start={at(scene, 7, 0.45)} tex={`\\dfrac{1}{2} \\cdot 28 \\cdot 15 = 210`} strong />
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const back = ease(f, at(scene, 1, 0.08), 40);
  const v = lerpV(CROPV, WHOLEV, back);
  const clip = lerpClip(CROPP, WHOLEP, back);
  const m = mk(v);
  const [p, d] = [TRUE.P, TRUE.D].map(m) as Pt[];
  const wide = ease(f, at(scene, 1, 0.5), 14);
  return (
    <>
      <Stage>
        <Fig g={TRUE} v={v} id="ans" clip={clip} numsO={1 - back} ext={1} letters={1 - back} touch={1 - back} center={wide}>
          <Seg a={p} b={d} color={BLU} w={8} o={wide} p={wide} />
          <Lbl p={[p[0] + 64, mid(p, d)[1]]} text="70" color={BLU} o={wide} />
        </Fig>
      </Stage>
      <Eq y={170} start={at(scene, 0, 0.1)} tex={`3r = 210`} />
      <Eq y={290} start={at(scene, 0, 0.5)} tex={`r = 70`} strong />
      <ChoiceRow x={1000} y={400} start={() => 0} marks={[{}, {}, {}, { right: at(scene, 0, 0.88) }, {}]} />
      <Answer x={1440} y={640} value="D" start={at(scene, 0, 0.88)} chime={CHIME} />
    </>
  );
};

const SolZoom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = ease(f, at(scene, 2, 0.05), 55); // pull back to WHOLE
  const inn = ease(f, at(scene, 3, 0.05), 28); // and back
  const w = out * (1 - inn);
  const v = lerpV(CROPV, WHOLEV, w);
  const clip = lerpClip(CROPP, WHOLEP, w);
  const m = mk(v);
  const A = TRUE.A;
  const s = 1 + 13 * out * (1 - inn);
  const gc: Pt = [A[0] + s * (O1[0] - A[0]), A[1] + s * (O1[1] - A[1])];
  const small = ease(f, at(scene, 0, 0.3), 24);
  const o1 = m(O1);
  const touchP = pulse(f, at(scene, 1, 0.15), at(scene, 1, 0.5));
  const rays = ease(f, at(scene, 1, 0.5), 20);
  const br = ease(f, at(scene, 3, 0.4), 14);
  const [a, t, sab] = [TRUE.A, TRUE.T, S_AB].map(m) as Pt[];
  const gcp = m(gc);
  return (
    <>
      <Stage>
        <Fig g={TRUE} v={v} id="zoom" clip={clip} numsOne={[(1 - w) * (1 - br), 1 - w, 1 - w]} ext={1} letters={1 - w} lettersB={(1 - w) * (1 - br)} touch={1 - w}>
          <circle cx={o1[0]} cy={o1[1]} r={R1 * v.k} fill={BLU} fillOpacity={0.12 * small} stroke={BLU} strokeWidth={6} strokeOpacity={small} />
          {[S_AB, S_AC].map((q, i) => <Ring key={i} p={m(q)} color={BLU} o={touchP} r={18} />)}
          {[TRUE.T, TRUE.U].map((q, i) => <Ring key={i} p={m(q)} color={BLU} o={touchP} />)}
          <Seg a={a} b={m(TRUE.P)} color={GRY} w={4} dash="10 8" p={rays} o={rays * (1 - 0.7 * out)} />
          {out > 0 && inn < 1 && (
            <circle cx={gcp[0]} cy={gcp[1]} r={R1 * s * v.k} fill="none" stroke={BLU} strokeWidth={5} strokeDasharray="14 10" opacity={0.7 * (1 - inn)} />
          )}
          <Bracket p={a} q={sab} off={34} color={PNK} label="?" o={br} />
          <Bracket p={a} q={t} off={100} color={PNK} label="?" lp={0.8} o={br} />
        </Fig>
      </Stage>
      <Card x={1010} y={220} w={850} color={BLU} start={at(scene, 0, 0.5)} size={50}>both circles touch both roads</Card>
      <Card x={1010} y={400} w={850} color={PNK} start={at(scene, 3, 0.2)} size={50}>how many times bigger?</Card>
    </>
  );
};

const SolBig: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = TRUE;
  const m = mk(CROPV);
  const [a, b, c, t, u, d] = [g.A, g.B, g.C, g.T, g.U, g.D].map(m) as Pt[];
  const insetO = ease(f, 4, 10) * (1 - ease(f, at(scene, 1, 0.1), 10));
  const names = ease(f, at(scene, 1, 0.3), 10);
  const tk = ease(f, at(scene, 2, 0.2), 10);
  // inset: circle + outside point + two equal tangents
  const ic: Pt = [1380, 470];
  const ir = 80;
  const X: Pt = [1060, 470];
  const dd = ic[0] - X[0];
  const ang = Math.asin(ir / dd);
  const tl = Math.sqrt(dd * dd - ir * ir);
  const tp = (sg: number): Pt => [X[0] + tl * Math.cos(sg * ang), X[1] + tl * Math.sin(sg * ang)];
  return (
    <>
      <Stage>
        <Fig g={g} v={CROPV} id="big" clip={CROPP} numsO={1} ext={1} letters={1} touch={1} touchNames={names}>
          <Ticks p={b} q={d} n={1} color={PUR} o={tk} />
          <Ticks p={c} q={d} n={2} color={GRN} o={tk} />
          <Ticks p={c} q={u} n={2} color={GRN} o={tk} />
          <Seg a={b} b={t} color={PUR} w={14} o={0.45 * tk} />
          <Seg a={b} b={d} color={PUR} w={14} o={0.45 * tk} />
          <Seg a={c} b={d} color={GRN} w={14} o={0.45 * tk} />
          <Seg a={c} b={u} color={GRN} w={14} o={0.45 * tk} />
        </Fig>
        <Ticks p={b} q={t} n={1} color={PUR} o={tk} />
        <Ticks p={c} q={u} n={2} color={GRN} o={tk} />
        <g opacity={insetO}>
          <circle cx={ic[0]} cy={ic[1]} r={ir} fill={BLU} fillOpacity={0.1} stroke={BLU} strokeWidth={6} />
          <Dot p={X} color={C.ink} r={11} />
          <Seg a={X} b={tp(-1)} color={C.ink} w={7} />
          <Seg a={X} b={tp(1)} color={C.ink} w={7} />
          <Ticks p={X} q={tp(-1)} n={1} color={C.red} o={1} />
          <Ticks p={X} q={tp(1)} n={1} color={C.red} o={1} />
        </g>
      </Stage>
      <Text x={1030} y={640} w={800} size={46} weight={800} align="left" style={{ opacity: insetO }}>
        two touching lines from one outside point: <b style={{ color: C.red }}>equal</b>
      </Text>
      <Eq y={150} start={at(scene, 2, 0.5)} tex={`BT = BD,\\quad CU = CD`} size={50} />
      <Eq y={250} start={at(scene, 2, 0.8)} tex={`BT + CU = BD + DC = 39`} size={50} />
      <Eq y={400} start={at(scene, 3, 0.45)} tex={`AT + AU = 17 + 28 + 39 = 84`} size={50} />
      <Eq y={520} start={at(scene, 4, 0.4)} tex={`AT = AU = 42`} strong />
    </>
  );
};

const SolSmall: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = TRUE;
  const m = mk(CLV);
  const [a, b, c, o1] = [g.A, g.B, g.C, O1].map(m) as Pt[];
  const [sab, sac, sbc] = [S_AB, S_AC, S_BC].map(m) as Pt[];
  const l0 = ease(f, at(scene, 0, 0.3), 12);
  const l1 = ease(f, at(scene, 1, 0.2), 12);
  const t3 = ease(f, at(scene, 3, 0.3), 14);
  return (
    <>
      <Stage>
        <Fig g={g} v={CLV} id="small" clip={CLP} numsOne={[1 - l1, 1 - l1, 1]} ext={0} circ={0} letters={1}>
          <circle cx={o1[0]} cy={o1[1]} r={R1 * CLV.k} fill={BLU} fillOpacity={0.12} stroke={BLU} strokeWidth={6} />
          <Dot p={sab} color={BLU} o={1} />
          <Dot p={sac} color={BLU} o={1} />
          <Dot p={sbc} color={BLU} o={1} />
          <Seg a={a} b={sab} color={PNK} w={14} o={0.7 * l0} />
          <Seg a={a} b={sac} color={PNK} w={14} o={0.7 * l0} />
          <Lbl p={[mid(a, sab)[0] - 36, mid(a, sab)[1] - 8]} text="t" color={PNK} o={l0} />
          <Lbl p={[mid(a, sac)[0] + 36, mid(a, sac)[1] - 8]} text="t" color={PNK} o={l0} />
          <Seg a={b} b={sab} color={PUR} w={14} o={0.6 * l1} />
          <Seg a={c} b={sac} color={GRN} w={14} o={0.6 * l1} />
          <Seg a={b} b={sbc} color={PUR} w={14} o={0.6 * l1} />
          <Seg a={c} b={sbc} color={GRN} w={14} o={0.6 * l1} />
          <Lbl p={[mid(b, sab)[0] - 70, mid(b, sab)[1] - 10]} text="17−t" color={PUR} o={l1} />
          <Lbl p={[mid(c, sac)[0] + 70, mid(c, sac)[1] - 10]} text="28−t" color={GRN} o={l1} />
          <Lbl p={[mid(b, sbc)[0], mid(b, sbc)[1] + 70]} text="17−t" color={PUR} o={l1} />
          <Lbl p={[mid(c, sbc)[0], mid(c, sbc)[1] + 70]} text="28−t" color={GRN} o={l1} />
        </Fig>
      </Stage>
      <Eq y={150} start={at(scene, 2, 0.2)} tex={`(17 - t) + (28 - t) = 39`} size={50} />
      <Eq y={260} start={at(scene, 2, 0.5)} tex={`45 - 2t = 39`} size={50} />
      <Eq y={370} start={at(scene, 2, 0.75)} tex={`t = 3`} strong />
      <Eq y={520} start={at(scene, 3, 0.3)} tex={`42 \\div 3 = 14`} strong />
      <Card x={1030} y={650} w={850} color={BLU} start={at(scene, 3, 0.6)} size={46}>big radius = 14 × small radius</Card>
      <div style={{ opacity: 0 * t3 }} />
    </>
  );
};

const SolFinish: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = TRUE;
  const m = mk(CLV);
  const [a, b, c, o1] = [g.A, g.B, g.C, O1].map(m) as Pt[];
  const [sab, sac, sbc] = [S_AB, S_AC, S_BC].map(m) as Pt[];
  const join = ease(f, at(scene, 0, 0.1), 16);
  const fills = ease(f, at(scene, 0, 0.45), 16);
  const rad = ease(f, at(scene, 0, 0.7), 14);
  return (
    <>
      <Stage>
        <Fig g={g} v={CLV} id="fin" clip={CLP} numsO={1} ext={0} circ={0} letters={1}>
          <Fill pts={[o1, a, b]} color={PUR} o={fills} />
          <Fill pts={[o1, a, c]} color={GRN} o={fills} />
          <Fill pts={[o1, b, c]} color={ORG} o={fills} />
          <circle cx={o1[0]} cy={o1[1]} r={R1 * CLV.k} fill="none" stroke={BLU} strokeWidth={6} />
          {[a, b, c].map((q, i) => <Seg key={i} a={o1} b={q} color={GRY} w={5} p={join} o={join} />)}
          {[sab, sac, sbc].map((q, i) => <Seg key={i} a={o1} b={q} color={BLU} w={8} p={rad} o={rad} />)}
          <RightMark at={sab} toward={o1} along={b} o={rad} s={16} />
          <RightMark at={sac} toward={o1} along={c} o={rad} s={16} />
          <RightMark at={sbc} toward={o1} along={c} o={rad} s={16} />
        </Fig>
      </Stage>
      <Eq y={140} start={at(scene, 1, 0.15)} tex={`17 + 28 + 39 = 84`} size={50} />
      <Eq y={225} start={at(scene, 1, 0.5)} tex={`\\text{area} = \\dfrac{1}{2} \\cdot 84 \\cdot \\text{small radius}`} size={48} />
      <Eq y={365} start={at(scene, 1, 0.8)} tex={`= 42 \\times \\text{small radius}`} size={48} />
      <Eq y={450} start={at(scene, 2, 0.2)} tex={`210 \\div 42 = 5`} size={50} />
      <Eq y={530} start={at(scene, 2, 0.55)} tex={`5 \\times 14 = 70`} strong />
      <Card x={1030} y={640} w={850} color={PUR} start={at(scene, 3, 0.15)} size={42}>Area split: fewer steps</Card>
      <Card x={1030} y={740} w={850} color={BLU} start={at(scene, 3, 0.55)} size={42}>Zoom: both circles in the picture</Card>
      <Answer x={1700} y={470} value="70" start={at(scene, 2, 0.9)} chime={CHIME} />
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const marks: Mk[] = [{ wrong: at(scene, 0, 0.5) }, { wrong: at(scene, 1, 0.5) }, { wrong: at(scene, 2, 0.5) }, { wrong: at(scene, 3, 0.5) }].map((x) => x);
  marks[3] = { right: 0 };
  const rowMarks: Mk[] = [{ wrong: at(scene, 0, 0.4) }, { wrong: at(scene, 1, 0.4) }, { wrong: at(scene, 2, 0.4) }, { right: 0 }, { wrong: at(scene, 3, 0.4) }];
  void marks;
  const cur = [0, 1, 2, 3].map((i) => ease(f, at(scene, i, 0), 8) * (i === 3 ? 1 : 1 - ease(f, at(scene, i + 1, 0), 8)));
  // trap B figure: FLAT triangle with the circle under side A C
  const fm = mk({ k: 11, x: 190, y: 450 });
  const [fa, fc, fb] = [FA, FC, FB].map(fm) as Pt[];
  const cc = fm([25, -15]);
  // trap E: WHOLE view with the diameter
  const wv: V = { k: 3.6, x: 233, y: 290 };
  const wm = mk(wv);
  const top = wm([25, 0]);
  const bot = wm([25, -140]);
  return (
    <>
      <ChoiceRow x={40} y={130} start={() => 0} marks={rowMarks} />
      <Stage>
        <g opacity={cur[0]}>
          <Fig g={TRUE} v={{ k: 14, x: 60, y: 560 }} id="trapA" clip={[30, 230, 965, 760]} numsO={0} circ={0} ext={0} letters={0}>
            <circle cx={60 + 14 * 14} cy={560 - 5 * 14} r={5 * 14} fill={BLU} fillOpacity={0.12} stroke={BLU} strokeWidth={6} />
          </Fig>
        </g>
        <g opacity={cur[1]}>
          <rect x={30} y={230} width={935} height={620} rx={24} fill={C.card} stroke={C.line} strokeWidth={4} />
          <circle cx={cc[0]} cy={cc[1]} r={15 * 11} fill={BLU} fillOpacity={0.1} stroke={BLU} strokeWidth={6} />
          <Seg a={fb} b={fa} color={PUR} w={9} />
          <Seg a={fa} b={fc} color={GRN} w={9} />
          <Seg a={fb} b={fc} color={ORG} w={9} />
          <Seg a={fa} b={mid(fa, fb, -0.6)} color={PUR} w={6} dash="14 10" />
          <Seg a={fc} b={mid(fb, fc, 1.45)} color={ORG} w={6} dash="14 10" />
          <Lbl p={[cc[0], cc[1] + 70]} text="r = 15" color={BLU} />
          <Lbl p={[fa[0] - 20, fa[1] + 38]} text="A" />
          <Lbl p={[fb[0] - 34, fb[1] - 30]} text="B" />
          <Lbl p={[fc[0] + 36, fc[1] - 30]} text="C" />
          <Lbl p={away(fa, fb, fc, 44)} text="17" color={PUR} />
          <Lbl p={away(fb, fc, fa, 44)} text="39" color={ORG} />
          <Lbl p={[mid(fa, fc)[0] - 90, fa[1] - 36]} text="28" color={GRN} />
        </g>
        <g opacity={cur[3]}>
          <rect x={30} y={230} width={935} height={620} rx={24} fill={C.card} stroke={C.line} strokeWidth={4} />
          <circle cx={wm([25, -70])[0]} cy={wm([25, -70])[1]} r={70 * wv.k} fill={BLU} fillOpacity={0.09} stroke={BLU} strokeWidth={6} />
          <Seg a={wm(TRUE.B)} b={wm(TRUE.C)} color={ORG} w={8} />
          <Seg a={wm(TRUE.A)} b={wm(TRUE.B)} color={PUR} w={8} />
          <Seg a={wm(TRUE.A)} b={wm(TRUE.C)} color={GRN} w={8} />
          <Seg a={top} b={bot} color={C.red} w={9} />
          <Lbl p={[top[0] + 120, mid(top, bot)[1]]} text="2 × 70" color={C.red} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 1000, top: 130, width: 880 }}>
        <div style={{ opacity: cur[0] }}>
          <Eq x={0} y={120} start={at(scene, 0, 0.2)} tex={`210 \\div 42 = 5`} size={56} />
          <Text x={0} y={250} w={880} size={50} weight={900} color={C.red} style={fadeUp(f, at(scene, 0, 0.5))}>✗ the small circle</Text>
        </div>
        <div style={{ opacity: cur[1] }}>
          <Eq x={0} y={100} start={at(scene, 1, 0.1)} tex={`\\dfrac{(17 + 39 - 28)\\,r}{2} = 14r = 210`} size={50} />
          <Eq x={0} y={250} start={at(scene, 1, 0.45)} tex={`r = 15`} size={56} />
          <Text x={0} y={350} w={880} size={50} weight={900} color={C.red} style={fadeUp(f, at(scene, 1, 0.6))}>✗ took away 28, not 39</Text>
        </div>
        <div style={{ opacity: cur[2] }}>
          <Eq x={0} y={100} start={at(scene, 2, 0.1)} tex={`6r = 210 \\;\\Rightarrow\\; r = 35`} size={54} />
          <Eq x={0} y={240} start={at(scene, 2, 0.45)} tex={`\\dfrac{6r}{2} = 3r = 210`} size={54} />
          <Text x={0} y={380} w={880} size={50} weight={900} color={C.red} style={fadeUp(f, at(scene, 2, 0.6))}>✗ forgot to halve</Text>
        </div>
        <div style={{ opacity: cur[3] }}>
          <Eq x={0} y={120} start={at(scene, 3, 0.2)} tex={`2 \\times 70 = 140`} size={56} />
          <Text x={0} y={250} w={880} size={50} weight={900} color={C.red} style={fadeUp(f, at(scene, 3, 0.5))}>✗ that is the diameter</Text>
        </div>
      </div>
      {/* trap C needs no figure: a calm card instead */}
      <div style={{ position: 'absolute', left: 40, top: 300, width: 900, opacity: cur[2] }}>
        <Text x={0} y={0} w={900} size={96} weight={900} align="left" color={PUR} style={fadeUp(f, at(scene, 2, 0.05))}>6r ÷ 2</Text>
        <Text x={0} y={140} w={900} size={52} weight={800} align="left" color={C.muted}>halve it!</Text>
      </div>
    </>
  );
};

// variant
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = VAR;
  const m = mk(VCV);
  void m;
  return (
    <>
      <Stage>
        <Fig g={g} v={VCV} id="var" clip={VCP} numsOne={[ease(f, at(scene, 0, 0.6), 8), ease(f, at(scene, 0, 0.75), 8), ease(f, at(scene, 0, 0.9), 8)]} ext={ease(f, at(scene, 1, 0.3), 30)} circ={ease(f, at(scene, 1, 0.2), 14)} touch={ease(f, at(scene, 1, 0.3), 8)} />
      </Stage>
      <Card x={1010} y={180} w={860} color={PUR} start={0} size={54}>sides <b>11, 13, 20</b></Card>
      <Card x={1010} y={340} w={860} color={BLU} start={at(scene, 1, 0.7)} size={54}>radius <b>r = ?</b></Card>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig g={VAR} v={VCV} id="try2" clip={VCP} numsO={1} ext={1} touch={1} />
    </Stage>
    <Card x={1010} y={140} w={860} color={PUR} start={0} size={54}>sides <b>11, 13, 20</b></Card>
    <Countdown scene={scene} seconds={5} x={1440} y={620} tick={TICK} />
  </>
);

// variant flat: corner (0,0), end (11,0), top (-5,12), foot (-5,0)
const VA: Pt = [0, 0];
const VB: Pt = [-5, 12];
const VCc: Pt = [11, 0];
const VH: Pt = [-5, 0];
const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = mk(VFV);
  const [a, b, c, h] = [VA, VB, VCc, VH].map(m) as Pt[];
  const flat = ease(f, at(scene, 1, 0.05), 20);
  const lab = ease(f, at(scene, 1, 0.3), 10);
  const area = ease(f, at(scene, 2, 0.4), 14);
  return (
    <>
      <Stage>
        <rect x={30} y={130} width={750} height={610} rx={24} fill={C.card} stroke={C.line} strokeWidth={4} />
        <Fill pts={[a, c, b]} color={YEL} o={area} />
        <Seg a={a} b={h} color={GRY} w={5} dash="12 9" p={flat} o={flat} />
        <Seg a={b} b={h} color={C.ink} w={6} dash="12 9" p={flat} o={flat} />
        <Seg a={a} b={b} color={GRN} w={9} />
        <Seg a={a} b={c} color={PUR} w={9} />
        <Seg a={b} b={c} color={ORG} w={9} />
        <RightMark at={h} toward={b} along={a} o={flat} />
        <Lbl p={[mid(a, c)[0], a[1] + 44]} text="11" color={PUR} />
        <Lbl p={away(a, b, c, 44)} text="13" color={GRN} />
        <Lbl p={away(b, c, a, 44)} text="20" color={ORG} />
        <Lbl p={[mid(h, a)[0], a[1] + 44]} text="x" o={lab} />
        <Lbl p={[h[0] - 34, mid(h, b)[1]]} text="h" o={lab} />
      </Stage>
      <Eq x={830} y={140} size={50} start={at(scene, 0, 0.25)} tex={`\\dfrac{(11 + 13 - 20)\\,r}{2} = \\dfrac{4r}{2} = 2r = \\text{area}`} />
      <Eq x={830} y={295} size={48} start={at(scene, 1, 0.35)} tex={`x^2 + h^2 = 13^2 = 169`} />
      <Eq x={830} y={375} size={48} start={at(scene, 1, 0.5)} tex={`(11 + x)^2 + h^2 = 20^2 = 400`} />
      <Eq x={830} y={455} size={48} start={at(scene, 1, 0.62)} tex={`121 + 22x = 400 - 169 = 231`} />
      <Eq x={830} y={535} size={48} start={at(scene, 1, 0.72)} tex={`x = 5,\\; h = 12`} />
      <Eq x={830} y={620} size={48} start={at(scene, 2, 0.3)} tex={`\\dfrac{1}{2} \\cdot 11 \\cdot 12 = 66 = 2r`} />
      <Eq x={830} y={730} size={56} start={at(scene, 2, 0.65)} tex={`r = 33`} strong />
      <Answer x={1620} y={620} value="33" start={at(scene, 2, 0.9)} chime={CHIME} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = SKETCH;
  const m = mk(SKV);
  const [a, b, c, p] = [g.A, g.B, g.C, g.P].map(m) as Pt[];
  const j = ease(f, at(scene, 0, 0.3), 20);
  return (
    <>
      <Stage>
        <Fig g={g} v={SKV} id="recap" clip={SKP} ext={1} letters={1} center={j}>
          {[a, b, c].map((q, i) => <Seg key={i} a={p} b={q} color={GRY} w={6} p={j} o={j} />)}
          <Lbl p={away(a, b, c, 110)} text="stretched" color={PUR} size={48} o={ease(f, at(scene, 1, 0.1), 10)} />
          <Lbl p={away(a, c, b, 110)} text="stretched" color={GRN} size={48} o={ease(f, at(scene, 1, 0.3), 10)} />
          <Lbl p={away(b, c, a, 60)} text="touched" color={ORG} size={48} o={ease(f, at(scene, 1, 0.55), 10)} />
        </Fig>
      </Stage>
      <NotToScale top={785} />
      <Eq y={200} x={1010} size={48} start={at(scene, 1, 0.15)} tex={`\\text{area} = r \\times`} />
      <Eq y={290} x={1010} size={48} start={at(scene, 1, 0.15)} tex={`\\dfrac{\\text{stretched} + \\text{stretched} - \\text{touched}}{2}`} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-split': SolSplit,
  'sol1-twoways': SolTwoways,
  'sol1-area': SolArea,
  'sol1-answer': SolAnswer,
  'sol2-zoom': SolZoom,
  'sol2-big': SolBig,
  'sol2-small': SolSmall,
  'sol2-finish': SolFinish,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the crop with the three sides, the lake arc running off the frame, a "?" inside; no centre, no answer.
export const Thumb: React.FC = () => {
  const v: V = { k: 8.6, x: 215, y: 250 };
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Just Three', <span key="s" style={{ color: C.red }}>Sides?</span>]}>
      <svg viewBox="0 0 700 520" style={{ width: '100%', height: '100%' }}>
        <Fig g={TRUE} v={v} id="thumb" clip={[6, 40, 694, 500]} panel={false} numsO={1} ext={1} touch={0} letters={0} />
        <Lbl p={[mk(v)([25, -14])[0], mk(v)([25, -14])[1]]} text="?" color={BLU} size={110} />
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
