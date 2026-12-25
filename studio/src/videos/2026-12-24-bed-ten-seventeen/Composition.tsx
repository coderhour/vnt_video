import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-bed-ten-seventeen';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const SAIL = '#e6d3b0'; // soil
const SAIL_LINE = '#8a6a3f'; // fence
const INKS = '#3d4a6b';
const TEAL = 'rgba(12, 194, 129, 0.22)';
const PUR = 'rgba(123, 97, 255, 0.20)';

// ---------- line timing (character position inside the spoken line) ----------
/** Scene-relative frame of a phrase in line i: its character position within the line's text. `skip` is unused. */
const wf = (s: Scene, i: number, phrase: string, _skip = 0, off = 0, nth = 0) => {
  const txt = s.lines[i].text.toLowerCase();
  let idx = -1;
  for (let k = 0; k <= nth; k++) idx = txt.indexOf(phrase.toLowerCase(), idx + 1);
  if (idx < 0) throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
  return s.lines[i].from + Math.round(((s.lines[i].frames - 14) * idx) / txt.length) + off;
};
/** Frame just after line i's last word (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;

// ---------- geometry (px on the 1920x1080 frame) ----------
type P2 = [number, number];
type Tri = [P2, P2, P2]; // left base, right base, apex
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixTri = (a: Tri, b: Tri, t: number): Tri => a.map((p, i) => [lerp(p[0], b[i][0], t), lerp(p[1], b[i][1], t)]) as Tri;
const SM = { s: 0.72, tx: -34, ty: 205 };
const mapP = (p: P2): P2 => [p[0] * SM.s + SM.tx, p[1] * SM.s + SM.ty];
const P_: Tri = [[200, 740], [956, 740], [394, 560]]; // squat, off-scale (before the pause), 36 px per unit
const PS: Tri = P_.map(mapP) as Tri; // the same shape, small, on the left
const T_: Tri = [[200, 740], [956, 740], [416, 452]]; // true shape, 36 px per unit
const D_: P2 = [416, 740];
const VP: Tri = [[200, 740], [956, 740], [452, 446]]; // variant, off-scale
const VT: Tri = [[200, 740], [956, 740], [515, 320]]; // variant, true shape, 21 px per unit
const pts = (...ps: P2[]) => ps.map((p) => `${p[0]},${p[1]}`).join(' ');
const cl01 = (x: number) => Math.min(1, Math.max(0, x));
// ---------- building blocks ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

/** A centred label that appears at `start` (and leaves at `end`); `pulse` = frame of a short grow-and-back. */
const Tag: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; weight?: number; pulse?: number; children: React.ReactNode }> = ({
  x, y, start = -100, end = INF, size = 52, color = C.ink, weight = 800, pulse, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pl = pulse === undefined ? 0 : Math.sin(Math.PI * cl01((f - pulse) / 24));
  const sc = (0.85 + 0.15 * ease(f, start, 10)) * (1 + 0.3 * pl);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${sc})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, lineHeight: 1.1, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {children}
    </div>
  );
};

/** The length of one side of `tri`, written beside it. */
const SideLab: React.FC<{ tri: Tri; side: 'l' | 'r' | 'b'; text: string; start?: number; end?: number; pulse?: number; color?: string; hi?: [number, number]; size?: number; dx?: number }> = ({
  tri, side, text, start = -100, end = INF, pulse, color = C.ink, hi, size = 52, dx = 0,
}) => {
  const f = useCurrentFrame();
  const [A, B, Cc] = tri;
  let p: P2;
  let n: P2;
  if (side === 'b') {
    p = [(A[0] + B[0]) / 2, A[1]];
    n = [0, 56];
  } else {
    const [u, v] = side === 'l' ? [A, Cc] : [Cc, B];
    const d: P2 = [v[0] - u[0], v[1] - u[1]];
    const len = Math.hypot(d[0], d[1]);
    p = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
    n = [(d[1] / len) * 54, (-d[0] / len) * 54];
  }
  const col = hi && f >= hi[0] && f < hi[1] ? RED : color;
  return (
    <Tag x={p[0] + n[0] + (side === 'l' ? -dx : side === 'r' ? dx : 0)} y={p[1] + n[1]} start={start} end={end} pulse={pulse} color={col} weight={900} size={size}>
      {text}
    </Tag>
  );
};

type SP = [React.ReactNode, number, string?];
/** A row of parts on one baseline; each part fades in at its own frame. Strings are KaTeX; `alt` replaces the part from `swapAt`. */
const EqS: React.FC<{ x: number; y: number; parts: SP[]; size?: number; ns?: number; color?: string; end?: number; swapAt?: number; gap?: number; op?: number }> = ({
  x, y, parts, size = 60, ns = 52, color = C.ink, end = INF, swapAt = INF, gap = 8, op = 1,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] - 1 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', opacity: op * (1 - ease(f, end - 7, 7)) }}>
      {parts.map(([t, s, alt], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: ns, fontWeight: 800, color }}>
          {typeof t === 'string' ? <Tex tex={alt !== undefined && f >= swapAt ? alt : t} size={size} color={color} /> : t}
        </span>
      ))}
    </div>
  );
};
/** A single KaTeX row that appears at `start`. */
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink }) => (
  <EqS x={x} y={y} parts={[[tex, start]]} size={size} color={color} end={end} />
);

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

/** A wrapping note box (fixed width), for sentences. */
const Note: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, w, start, end = INF, color, size = 52, soft = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: soft ? '#fff' : color, color: soft ? color : '#fff', border: `4px solid ${color}`, borderRadius: 30, padding: '10px 28px', fontSize: size, fontWeight: 900, lineHeight: 1.25, boxShadow: '0 4px 14px rgba(30,40,80,0.10)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 12)) * 12}px)` }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = -100, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card and the five choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; appear?: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz = 52, appear = -100, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  if (f < appear) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, appear, 8) }}>
      A triangular garden bed has {mk(m1, 'sides of 10, 17 and 21 meters')}. What is its {mk(m2, 'area')} in square meters?
    </div>
  );
};
const CHOICES = ['42', '84', '85', '105', '168'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * cl01((f - pulses[i]) / 26));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{String.fromCharCode(65 + i)}</span> {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- figures ----------
const mixP = (tri: Tri, w: [number, number, number]): P2 => [tri[0][0] * w[0] + tri[1][0] * w[1] + tri[2][0] * w[2], tri[0][1] * w[0] + tri[1][1] * w[1] + tri[2][1] * w[2]];
const SPROUT_W: [number, number, number][] = [[0.6, 0.3, 0.1], [0.26, 0.64, 0.1], [0.36, 0.54, 0.1]];
const Sprout: React.FC<{ p: P2; s?: number }> = ({ p, s = 1 }) => (
  <g transform={`translate(${p[0]} ${p[1]}) scale(${s})`}>
    <path d="M0 0 L0 -30" stroke="#21a35d" strokeWidth={6} strokeLinecap="round" />
    <ellipse cx={-12} cy={-30} rx={13} ry={7} transform="rotate(-30 -12 -30)" fill="#21c45d" />
    <ellipse cx={12} cy={-34} rx={13} ry={7} transform="rotate(30 12 -34)" fill="#21c45d" />
  </g>
);

/** The pre-pause garden bed: squat, off-scale, soil with sprouts and a fence. `k` 0 = big, 1 = small on the left. `draw` = fence frames. */
const Bed: React.FC<{ k: number; draw?: boolean; labelAt?: [number, number, number]; pulses?: [number | undefined, number | undefined, number | undefined]; sprouts?: number }> = ({ k, draw = false, labelAt = [-100, -100, -100], pulses = [undefined, undefined, undefined], sprouts = 1 }) => {
  const f = useCurrentFrame();
  const tri = mixTri(P_, PS, k);
  const [A, B, Cc] = tri;
  const seg = (a: P2, b: P2, s: number) => {
    const g = draw ? ease(f, s, 18) : 1;
    return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * g} y2={a[1] + (b[1] - a[1]) * g} stroke={SAIL_LINE} strokeWidth={11} strokeLinecap="round" strokeDasharray="26 9" />;
  };
  const fill = draw ? ease(f, 52, 14) : 1;
  return (
    <>
      <Svg>
        <polygon points={pts(...tri)} fill={SAIL} opacity={fill} />
        {SPROUT_W.map((w, i) => (
          <g key={i} opacity={fill * sprouts}>
            <Sprout p={mixP(tri, w)} s={lerp(1, 0.72, k)} />
          </g>
        ))}
        {seg(A, Cc, 0)}
        {seg(Cc, B, 14)}
        {seg(B, A, 28)}
      </Svg>
      <SideLab tri={tri} side="l" text="10" start={labelAt[0]} pulse={pulses[0]} />
      <SideLab tri={tri} side="r" text="17" start={labelAt[1]} pulse={pulses[1]} />
      <SideLab tri={tri} side="b" text="21" start={labelAt[2]} pulse={pulses[2]} />
    </>
  );
};

/** The true triangle with its height and the two tinted right triangles. `dx` slides the pieces apart. */
const TBase: React.FC<{ dx?: number; lp?: number; rp?: number; bp?: number; glowAt?: number; redAC?: [number, number]; rect?: [number, number]; hOn?: number }> = ({
  dx = 0, lp, rp, bp, glowAt = INF, redAC, rect, hOn = -100,
}) => {
  const f = useCurrentFrame();
  const [A, B, Cc] = T_;
  const D = D_;
  const glow = glowAt < INF ? ease(f, glowAt, 10) * (0.55 + 0.45 * Math.sin(f / 4)) : 0;
  const rectOp = rect ? ease(f, rect[0], 10) * (1 - ease(f, rect[1] - 8, 8)) : 0;
  const L: P2[] = [[A[0] - dx, A[1]], [Cc[0] - dx, Cc[1]], [D[0] - dx, D[1]]];
  const R: P2[] = [[D[0] + dx, D[1]], [Cc[0] + dx, Cc[1]], [B[0] + dx, B[1]]];
  const sq = 26;
  return (
    <>
      <Svg>
        <polygon points={pts(...L)} fill={SAIL} />
        <polygon points={pts(...R)} fill={SAIL} />
        <polygon points={pts(...L)} fill={TEAL} stroke={INKS} strokeWidth={6} strokeLinejoin="round" />
        <polygon points={pts(...R)} fill={PUR} stroke={INKS} strokeWidth={6} strokeLinejoin="round" />
        {rect && <rect x={A[0]} y={Cc[1]} width={B[0] - A[0]} height={D[1] - Cc[1]} fill="none" stroke={AMB} strokeWidth={8} strokeDasharray="22 14" opacity={rectOp} />}
        {redAC && <line x1={A[0]} y1={A[1]} x2={Cc[0]} y2={Cc[1]} stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={ease(f, redAC[0], 10) * (1 - ease(f, redAC[1] - 8, 8))} />}
        {glow > 0 && <line x1={Cc[0]} y1={Cc[1]} x2={D[0]} y2={D[1]} stroke={GRN} strokeWidth={26} opacity={0.4 * glow} strokeLinecap="round" />}
        <line x1={Cc[0] - dx} y1={Cc[1]} x2={D[0] - dx} y2={D[1]} stroke={GRN} strokeWidth={8} opacity={ease(f, hOn, 6)} />
        <line x1={Cc[0] + dx} y1={Cc[1]} x2={D[0] + dx} y2={D[1]} stroke={GRN} strokeWidth={8} opacity={ease(f, hOn, 6)} />
        <polyline points={pts([D[0] - dx - sq, D[1]], [D[0] - dx - sq, D[1] - sq], [D[0] - dx, D[1] - sq])} fill="none" stroke={GRN} strokeWidth={5} />
        <polyline points={pts([D[0] + dx + sq, D[1]], [D[0] + dx + sq, D[1] - sq], [D[0] + dx, D[1] - sq])} fill="none" stroke={GRN} strokeWidth={5} />
      </Svg>
      <SideLab tri={T_} side="l" text="10" pulse={lp} dx={dx} hi={redAC} />
      <SideLab tri={T_} side="r" text="17" pulse={rp} dx={dx} />
      <SideLab tri={T_} side="b" text="21" pulse={bp} />
    </>
  );
};
// label slots on the true triangle
const LEG_L: P2 = [308, 712];
const LEG_R: P2 = [686, 712];
const H_LAB: P2 = [462, 596];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  return (
    <>
      <Bed k={0} draw labelAt={[24, 38, 52]} />
      <Tag x={520} y={655} start={wf(scene, 0, 'ground')} color={VIO} size={120} weight={900}>?</Tag>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 6, 26);
  const pulses = [wf(scene, 3, 'forty-two'), wf(scene, 3, 'eighty-four'), wf(scene, 3, 'eighty-five'), wf(scene, 3, 'one hundred five'), wf(scene, 3, 'one hundred sixty-eight')];
  const lp = wf(scene, 1, 'ten'), rp = wf(scene, 1, 'seventeen'), bp = wf(scene, 1, 'twenty-one');
  return (
    <>
      <Bed k={k} pulses={[lp, rp, bp]} sprouts={1 - ease(f, 6, 12)} />
      <QCard w={1500} appear={30} m1={wf(scene, 1, 'sides of')} m2={wf(scene, 2, 'area')} />
      <ChoiceRow x={60} y={375} size={52} pulses={pulses} start={34} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Bed k={1} sprouts={0} />
    <Label x={760} y={190} start={wf(scene, 0, 'all three sides')} size={60}><span style={{ color: VIO }}>Know:</span> all three sides</Label>
    <EqS x={760} y={310} size={60} parts={[[T`\text{Want: area} =`, wf(scene, 0, 'area')], [T`\dfrac{1}{2} \times \text{base}`, wf(scene, 0, 'base')], [T`\times \text{height}`, wf(scene, 0, 'its height')]]} />
    <Label x={760} y={470} start={wf(scene, 1, "isn't given")} size={60}><span style={{ color: VIO }}>Height:</span> not given</Label>
    <Chip x={380} y={500} center start={wf(scene, 1, 'no right angle')} color={C.muted} soft size={52}>no right angle</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Bed k={1} sprouts={0} />
    <QCard w={1500} />
    <ChoiceRow x={60} y={375} size={52} />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: split into two right triangles ----------
const SolSplit: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 6, 26);
  const tri = mixTri(PS, T_, m);
  const [A, B, Cc] = tri;
  const D: P2 = [Cc[0], A[1]];
  const hs = wf(scene, 2, 'drop');
  const sol = wf(scene, 2, 'height');
  const ra = wf(scene, 2, 'base');
  const g = ease(f, hs, 40);
  const hx: P2 = [Cc[0] + (D[0] - Cc[0]) * g, Cc[1] + (D[1] - Cc[1]) * g];
  const tl = wf(scene, 3, 'two right');
  const tr = wf(scene, 3, 'triangles');
  const same = wf(scene, 4, 'same');
  const sq = 26;
  const L4 = at(scene, 3);
  return (
    <>
      <Svg>
        <polygon points={pts(...tri)} fill={SAIL} stroke={SAIL_LINE} strokeWidth={7} strokeLinejoin="round" />
        <polygon points={pts(A, Cc, D)} fill={TEAL} opacity={ease(f, tl, 14)} />
        <polygon points={pts(D, Cc, B)} fill={PUR} opacity={ease(f, tl, 14)} />
        <polygon points={pts(...tri)} fill="none" stroke={INKS} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, tl, 14)} />
        {f >= hs && <line x1={Cc[0]} y1={Cc[1]} x2={hx[0]} y2={hx[1]} stroke={GRN} strokeWidth={8} strokeDasharray="16 12" opacity={1 - ease(f, sol, 10)} />}
        {f >= hs && <line x1={Cc[0]} y1={Cc[1]} x2={hx[0]} y2={hx[1]} stroke={GRN} strokeWidth={8} opacity={ease(f, sol, 10)} />}
        {f >= same && <line x1={Cc[0]} y1={Cc[1]} x2={D[0]} y2={D[1]} stroke={GRN} strokeWidth={26} strokeLinecap="round" opacity={0.35 * ease(f, same, 10) * (0.6 + 0.4 * Math.sin(f / 4))} />}
        <polyline points={pts([D[0] - sq, D[1]], [D[0] - sq, D[1] - sq], [D[0], D[1] - sq])} fill="none" stroke={GRN} strokeWidth={5} opacity={ease(f, ra, 8)} />
        <polyline points={pts([D[0] + sq, D[1]], [D[0] + sq, D[1] - sq], [D[0], D[1] - sq])} fill="none" stroke={GRN} strokeWidth={5} opacity={ease(f, tr, 8)} />
      </Svg>
      <SideLab tri={tri} side="l" text="10" pulse={wf(scene, 3, 'ten')} />
      <SideLab tri={tri} side="r" text="17" pulse={wf(scene, 3, 'seventeen')} />
      <SideLab tri={tri} side="b" text="21" pulse={wf(scene, 0, 'twenty-one')} />
      <Tag x={H_LAB[0] + 70} y={H_LAB[1]} start={sol} end={same} color={GRN} size={52} weight={900}>height</Tag>
      <Tag x={612} y={706} start={same} color={GRN} size={52} weight={900}>same height</Tag>
      <Note x={1100} y={250} w={760} start={wf(scene, 1, 'longest')} end={L4} color={VIO} size={52}>Longest side as the base</Note>
      <Note x={1100} y={380} w={760} start={wf(scene, 1, 'lands')} end={L4} color={GRN} size={52}>height lands inside</Note>
      <Note x={1100} y={280} w={760} start={wf(scene, 4, 'hunt')} color={VIO} size={52}>hunt for whole-number right triangles</Note>
    </>
  );
};

// ---------- solution 1: the triples ----------
const SolTriples: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const dx = 60 * Math.sin(Math.PI * cl01((f - (L3 + 20)) / (L4 - L3 - 40)));
  const bold = f >= L5;
  const PXr = 1100;
  const brk = wf(scene, 3, 'six');
  return (
    <>
      <TBase dx={dx} glowAt={L3} />
      <Tag x={LEG_L[0] - dx} y={LEG_L[1]} start={wf(scene, 0, 'six')}>6</Tag>
      <Tag x={H_LAB[0] + 40 + dx} y={H_LAB[1]} start={wf(scene, 1, 'eight')} color={bold ? OK : C.ink} weight={bold ? 900 : 800} size={bold ? 64 : 52}>8</Tag>
      <Tag x={H_LAB[0] - 80 - dx} y={H_LAB[1]} start={wf(scene, 0, 'eight')} end={L4} color={C.ink}>8</Tag>
      <Tag x={LEG_R[0] + dx} y={LEG_R[1]} start={wf(scene, 1, 'fifteen')}>15</Tag>
      <Svg>
        <polyline points={pts([200, 756], [200, 768], [956, 768], [956, 756])} fill="none" stroke={INKS} strokeWidth={5} opacity={ease(f, brk, 10)} />
        <line x1={416} y1={756} x2={416} y2={768} stroke={INKS} strokeWidth={5} opacity={ease(f, brk, 10)} />
      </Svg>
      <Card x={1060} y={150} w={820} h={680} color={C.line} />
      <Label x={PXr} y={168} start={0} size={52} color={C.muted}>triples I know</Label>
      <EqS x={PXr} y={225} parts={[[T`6^2 + 8^2 =`, wf(scene, 0, 'six')], [T`10^2`, wf(scene, 0, 'ten', 0, 0, 1)]]} />
      <EqS x={PXr} y={305} parts={[[T`(3,`, wf(scene, 0, 'three')], [T`4,`, wf(scene, 0, 'four')], [T`5)`, wf(scene, 0, 'five')], [T`\times 2`, wf(scene, 0, 'times')]]} gap={10} />
      <EqS x={PXr} y={415} parts={[[T`8^2 + 15^2 =`, wf(scene, 1, 'eight')], [T`17^2`, wf(scene, 1, 'seventeen', 0, 0, 1)]]} />
      <Label x={PXr} y={510} start={wf(scene, 2, 'eight is in both')} size={56} color={VIO}>8 is in both</Label>
      <EqS x={PXr} y={620} parts={[[T`6 +`, wf(scene, 3, 'six')], [T`15 =`, wf(scene, 3, 'fifteen')], [T`21`, wf(scene, 3, 'twenty-one')]]} />
      <Chip x={PXr} y={725} start={wf(scene, 3, 'perfect')} color={OK} soft size={52}>perfect fit ✓</Chip>
      <Note x={150} y={150} w={880} start={L5} color={VIO} size={52}>3 sides → only one triangle shape</Note>
    </>
  );
};

// ---------- solution 1: area ----------
const SolArea: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const X = 1060;
  return (
    <>
      <TBase hOn={-100} rect={[wf(scene, 1, 'twenty-one'), L3]} />
      <Tag x={H_LAB[0] + 40} y={H_LAB[1]} color={OK} weight={900} size={64}>8</Tag>
      <ChoiceRow x={60} y={135} size={52} greenAt={L3} />
      <EqS x={X} y={290} parts={[[T`\text{Area} =`, wf(scene, 0, 'area')], [T`\dfrac{1}{2}`, wf(scene, 0, 'one over two')], [T`\times \text{base}`, wf(scene, 0, 'times base')], [T`\times \text{height}`, wf(scene, 0, 'times height')]]} size={56} gap={10} />
      <EqS x={X} y={430} parts={[[T`21 \times 8 =`, wf(scene, 1, 'twenty-one')], [T`168`, wf(scene, 1, 'one hundred sixty-eight')]]} />
      <Eq x={X} y={540} start={wf(scene, 1, 'half')} end={L3} tex={T`168 \div 2 = ?`} />
      <Eq x={X} y={540} start={L3} tex={T`168 \div 2 = \textcolor{#21c45d}{84}`} />
      <Badge x={1620} y={720} value="84" start={L3} />
      <Confetti x={1620} y={720} start={L3} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: subtract the squares ----------
const Sol2: SceneComponent = ({ scene }) => {
  const X = 1100;
  const L2 = at(scene, 1);
  const L6 = at(scene, 5), L8 = at(scene, 7), L9 = at(scene, 8);
  const cancel = wf(scene, 3, 'cancels');
  const hc = T`\textcolor{#ef4343}{\cancel{h^2}}`;
  const x6 = wf(scene, 7, 'six');
  const h8 = wf(scene, 8, 'height is eight');
  return (
    <>
      <TBase />
      <Tag x={LEG_L[0]} y={LEG_L[1]} start={wf(scene, 0, 'short piece x')} end={x6} color={VIO} weight={900}><i>x</i></Tag>
      <Tag x={LEG_L[0]} y={LEG_L[1]} start={x6} color={OK} weight={900}>6</Tag>
      <Tag x={LEG_R[0]} y={LEG_R[1]} start={wf(scene, 0, 'twenty-one minus x')} color={VIO} weight={900}>21 − <i>x</i></Tag>
      <Tag x={H_LAB[0] + 40} y={H_LAB[1]} start={wf(scene, 1, 'height')} end={h8} color={GRN} weight={900}><i>h</i></Tag>
      <Tag x={H_LAB[0] + 40} y={H_LAB[1]} start={h8} color={OK} weight={900} size={64}>8</Tag>
      <Card x={1060} y={150} w={820} h={680} color={C.line} start={L2 - 10} />
      <Win from={0} to={L6}>
        <EqS x={X} y={185} swapAt={cancel} parts={[[T`x^2 +`, wf(scene, 1, 'x squared')], [T`h^2`, wf(scene, 1, 'height'), hc], [T`= 10^2`, wf(scene, 1, 'ten squared')]]} gap={10} />
        <EqS x={X} y={275} parts={[[T`10^2 =`, wf(scene, 1, 'one hundred', 0, -12)], [T`100`, wf(scene, 1, 'one hundred')]]} />
        <EqS x={X} y={395} swapAt={cancel} parts={[[T`(21 - x)^2 +`, wf(scene, 2, 'twenty-one')], [T`h^2`, wf(scene, 2, 'height'), hc], [T`= 17^2`, wf(scene, 2, 'is two hundred')]]} gap={10} />
        <EqS x={X} y={485} parts={[[T`17^2 =`, wf(scene, 2, 'two hundred eighty-nine', 0, -10)], [T`289`, wf(scene, 2, 'two hundred eighty-nine')]]} />
        <EqS x={X} y={610} parts={[[T`289`, wf(scene, 4, 'two hundred eighty-nine')], [T`-`, wf(scene, 4, 'minus')], [T`100 =`, wf(scene, 4, 'one hundred')], [T`189`, wf(scene, 4, 'one hundred eighty-nine')]]} gap={10} />
      </Win>
      <Win from={L6} to={L8}>
        <Eq x={X} y={185} start={wf(scene, 5, 'difference')} tex={T`(21 - x)^2 - x^2`} />
        <EqS x={X} y={275} parts={[[T`= (\text{difference})`, wf(scene, 5, 'difference', 0, 0, 1)], [T`\times (\text{sum})`, wf(scene, 5, 'times')]]} gap={10} />
        <EqS x={X} y={390} parts={[[T`\text{sum} = (21 - x) + x`, wf(scene, 5, 'here the sum')], [T`= 21`, wf(scene, 5, 'just twenty-one')]]} gap={10} size={56} />
        <Eq x={X - 25} y={500} start={wf(scene, 6, 'twenty-one minus')} tex={T`\text{diff} = (21 - x) - x = 21 - 2x`} size={50} />
        <EqS x={X} y={600} parts={[[T`(21 - 2x)`, wf(scene, 6, 'twenty-one minus', 0, 20)], [T`\times 21 =`, wf(scene, 6, 'times')], [T`189`, wf(scene, 6, 'one hundred eighty-nine')]]} gap={10} />
        <EqS x={X} y={700} parts={[[T`189 \div 21 =`, wf(scene, 6, 'divide')], [T`9`, wf(scene, 6, ': nine', 0, 6)]]} />
      </Win>
      <Win from={L8} to={L9}>
        <EqS x={X} y={185} parts={[[T`21 -`, wf(scene, 7, 'twenty-one')], [T`2x =`, wf(scene, 7, 'two x')], [T`9`, wf(scene, 7, 'nine')]]} gap={10} />
        <EqS x={X} y={285} parts={[[T`2x =`, wf(scene, 7, 'so two', 1)], [T`12`, wf(scene, 7, 'twelve')]]} />
        <EqS x={X} y={385} parts={[[T`x =`, wf(scene, 7, 'and x', 1)], [T`6`, x6]]} />
      </Win>
      <Win from={L9} to={INF}>
        <EqS x={X} y={185} parts={[[T`100 -`, wf(scene, 8, 'one hundred')], [T`36 =`, wf(scene, 8, 'thirty-six')], [T`64`, wf(scene, 8, 'sixty-four')]]} gap={10} />
        <EqS x={X} y={285} parts={[[T`h^2 =`, wf(scene, 8, 'height squared')], [T`64`, wf(scene, 8, 'sixty-four')]]} />
        <EqS x={X} y={385} parts={[[T`h =`, wf(scene, 8, 'height is')], [T`8`, h8]]} />
        <Note x={1100} y={540} w={720} start={wf(scene, 9, 'when you')} color={VIO} size={52}>Pick this when you don't know a fitting triple.</Note>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const stamp = wf(scene, 3, 'eight');
  const tabs: [string, number, number, number][] = [
    ['168', 0, 0, L2],
    ['42', L2, L2, L3],
    ['105', wf(scene, 2, 'one hundred five'), L3, L5],
    ['85', L5, L5, INF],
  ];
  const X = 1100;
  const Ap: P2 = T_[2];
  const u1: P2 = [-0.6, 0.8], u2: P2 = [0.88, 0.47];
  const m = 44;
  return (
    <>
      <TBase redAC={[wf(scene, 2, 'side ten'), L5]} rect={[wf(scene, 0, 'whole rectangle'), L2]} />
      <Tag x={240} y={420} start={wf(scene, 2, 'as the height')} end={L5} color={RED} size={52} weight={900}>used as height</Tag>
      <Strike x={50} y={422} w={380} start={wf(scene, 3, 'slanted')} end={L5} />
      <Tag x={H_LAB[0] + 40} y={H_LAB[1]} start={wf(scene, 3, 'eight')} color={OK} weight={900} size={64}>8</Tag>
      <Svg>
        <polyline points={pts([Ap[0] + u1[0] * m, Ap[1] + u1[1] * m], [Ap[0] + (u1[0] + u2[0]) * m, Ap[1] + (u1[1] + u2[1]) * m], [Ap[0] + u2[0] * m, Ap[1] + u2[1] * m])} fill="none" stroke={RED} strokeWidth={7} opacity={ease(f, wf(scene, 4, 'right angle'), 8) * (1 - ease(f, wf(scene, 5, 'no right angle'), 8))} />
      </Svg>
      <Tag x={Ap[0]} y={Ap[1] - 70} start={wf(scene, 4, 'right angle')} color={VIO} size={80} weight={900}>?</Tag>
      <Strike x={Ap[0] - 60} y={Ap[1] - 72} w={120} start={wf(scene, 5, 'no right angle')} />
      <Card x={1060} y={150} w={820} h={680} />
      {tabs.map(([v, s, a, b], i) => {
        const cur = f >= a && f < b;
        return <Chip key={v} x={1095 + i * 190} y={170} start={s} color={RED} size={56}><span style={{ opacity: cur ? 1 : 0.4 }}>{v}</span></Chip>;
      })}
      {/* 168 */}
      <EqS x={X} y={310} end={L2} parts={[[T`21 \times 8 = 168`, wf(scene, 0, 'twenty-one times eight')]]} size={64} />
      <Chip x={X} y={410} start={wf(scene, 0, 'forgets')} end={L2} color={RED} soft size={52}><Tex tex={T`\text{forgot} \div 2`} size={56} color={RED} /></Chip>
      {/* 42 */}
      <EqS x={X} y={310} end={L3} parts={[[T`\dfrac{84}{2} = 42`, L2 + 10]]} size={64} />
      <Label x={X} y={470} start={wf(scene, 1, 'one time too many')} end={L3} color={C.muted} size={52}>halved twice</Label>
      {/* 105 */}
      <EqS x={X} y={310} end={L5} parts={[[T`\dfrac{21 \times 10}{2} = 105`, wf(scene, 2, 'half of')]]} size={64} />
      <EqS x={X} y={520} end={L5} parts={[[T`\textcolor{#21c45d}{8} < \textcolor{#ef4343}{10}`, wf(scene, 3, 'shorter')]]} size={64} />
      {/* 85 */}
      <EqS x={X} y={310} end={L6} parts={[[T`\dfrac{10 \times 17}{2} = 85`, wf(scene, 4, 'half of')]]} size={64} />
      <Label x={X} y={470} start={wf(scene, 4, 'needs a right angle')} end={L6} color={RED} size={52}>needs a right angle</Label>
      <EqS x={X} y={310} parts={[[T`100 + 289 = 389`, wf(scene, 5, 'one hundred plus')]]} size={60} />
      <EqS x={X} y={420} parts={[[T`21^2 = 441`, wf(scene, 5, 'twenty-one squared')]]} size={60} />
      <Chip x={X} y={540} start={wf(scene, 5, 'no right angle')} color={RED} soft size={52}><Tex tex={T`389 \neq 441`} size={56} color={RED} /> no right angle</Chip>
      <Chip x={1470} y={710} center start={stamp} color={OK} size={64}>height = 8</Chip>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ t1?: number; t2?: number; t3?: number; tq?: number; m?: number; appear?: number; y?: number }> = ({ t1 = -100, t2 = -100, t3 = -100, tq = -100, m = INF, appear = -100, y = 215 }) => {
  const f = useCurrentFrame();
  const o = (s: number, t: string) => <span style={{ opacity: ease(f, s, 8) }}>{t}</span>;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, appear, 8) }}>
      A triangle has sides {o(t1, '25')}, {o(t2, '29')} and {o(t3, '36')}.
      <span style={{ opacity: ease(f, tq, 8) }}> What is its {m >= INF ? 'area' : <Mark on={m}>area</Mark>}?</span>
    </div>
  );
};
const VarFig: React.FC<{ tri: Tri; labelAt?: [number, number, number] }> = ({ tri, labelAt = [-100, -100, -100] }) => (
  <>
    <Svg>
      <polygon points={pts(...tri)} fill={SAIL} stroke={INKS} strokeWidth={6} strokeLinejoin="round" />
    </Svg>
    <SideLab tri={tri} side="l" text="25" start={labelAt[0]} />
    <SideLab tri={tri} side="r" text="29" start={labelAt[1]} />
    <SideLab tri={tri} side="b" text="36" start={labelAt[2]} />
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'twenty-five'), b = wf(scene, 0, 'twenty-nine'), c = wf(scene, 0, 'thirty-six');
  return (
    <>
        <VCard t1={a} t2={b} t3={c} tq={wf(scene, 0, 'what is')} m={wf(scene, 0, 'area')} appear={wf(scene, 0, 'a triangle')} />
      <VarFig tri={VP} labelAt={[a, b, c]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard t1={-50} t2={-50} t3={-50} tq={-50} />
    <VarFig tri={VP} />
    <Countdown scene={scene} seconds={5} x={1560} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = ease(f, 6, 26);
  const tri = mixTri(VP, VT, m);
  const [A, B, Cc] = tri;
  const D: P2 = [Cc[0], A[1]];
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const hs = wf(scene, 0, 'drop');
  const g = ease(f, hs, 30);
  const hx: P2 = [Cc[0] + (D[0] - Cc[0]) * g, Cc[1] + (D[1] - Cc[1]) * g];
  const sq = 26;
  const X = 1090;
  const fifteen = wf(scene, 0, 'fifteen'), twenty = wf(scene, 0, 'twenty,'), tw1 = wf(scene, 1, 'twenty-one');
  return (
    <>
      <Svg>
        <polygon points={pts(...tri)} fill={SAIL} />
        <polygon points={pts(A, Cc, D)} fill={TEAL} opacity={ease(f, hs + 20, 14)} />
        <polygon points={pts(D, Cc, B)} fill={PUR} opacity={ease(f, hs + 20, 14)} />
        <polygon points={pts(...tri)} fill="none" stroke={INKS} strokeWidth={6} strokeLinejoin="round" />
        {f >= hs && <line x1={Cc[0]} y1={Cc[1]} x2={hx[0]} y2={hx[1]} stroke={GRN} strokeWidth={8} />}
        <polyline points={pts([D[0] - sq, D[1]], [D[0] - sq, D[1] - sq], [D[0], D[1] - sq])} fill="none" stroke={GRN} strokeWidth={5} opacity={ease(f, hs + 30, 8)} />
        <polyline points={pts([D[0] + sq, D[1]], [D[0] + sq, D[1] - sq], [D[0], D[1] - sq])} fill="none" stroke={GRN} strokeWidth={5} opacity={ease(f, hs + 30, 8)} />
      </Svg>
      <SideLab tri={tri} side="l" text="25" />
      <SideLab tri={tri} side="r" text="29" />
      <SideLab tri={tri} side="b" text="36" pulse={wf(scene, 0, 'thirty-six')} />
      <Tag x={(VT[0][0] + VT[2][0]) / 2 + 20} y={712} start={fifteen}>15</Tag>
      <Tag x={562} y={540} start={twenty} pulse={wf(scene, 2, 'twenty')}>20</Tag>
      <Tag x={(VT[2][0] + VT[1][0]) / 2} y={712} start={tw1}>21</Tag>
      <Win from={0} to={L4}>
        <EqS x={X} y={185} parts={[[T`15^2 + 20^2 =`, fifteen], [T`25^2`, wf(scene, 0, 'twenty-five.')]]} gap={10} />
        <EqS x={X} y={290} parts={[[T`20^2 + 21^2 =`, wf(scene, 1, 'twenty,')], [T`29^2`, wf(scene, 1, 'twenty-nine', 0, 0, 1)]]} gap={10} />
        <EqS x={X} y={395} parts={[[T`400 + 441 =`, wf(scene, 1, 'four hundred plus')], [T`841`, wf(scene, 1, 'eight hundred forty-one')]]} gap={10} />
        <EqS x={X} y={520} parts={[[T`15 +`, wf(scene, 2, 'fifteen')], [T`21 =`, wf(scene, 2, 'twenty-one')], [T`36`, wf(scene, 2, 'thirty-six')]]} gap={10} />
        <Chip x={X} y={625} start={wf(scene, 2, 'it fits')} color={OK} soft size={52}>fits ✓</Chip>
      </Win>
      <Win from={L4} to={INF}>
        <EqS x={X} y={185} parts={[[T`36 \times 20 =`, wf(scene, 3, 'thirty-six')], [T`720`, wf(scene, 3, 'seven hundred twenty')]]} gap={10} />
        <Eq x={X} y={300} start={wf(scene, 3, 'half')} end={L5} tex={T`720 \div 2 = ?`} />
        <Eq x={X} y={300} start={L5} tex={T`720 \div 2 = \textcolor{#21c45d}{360}`} />
        <Badge x={1500} y={650} value="360" start={L5} />
        <Confetti x={1500} y={650} start={L5} seed={9} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2);
  const hs = wf(scene, 0, 'drop');
  const A: P2 = [90, 600], B: P2 = [510, 600], Cc: P2 = [210, 375];
  const D: P2 = [210, 600];
  const g = ease(f, hs, 30);
  return (
    <>
      <Svg>
        <polygon points={pts(A, B, Cc)} fill={SAIL} stroke={INKS} strokeWidth={6} strokeLinejoin="round" opacity={1 - ease(f, L3, 8)} />
        <polygon points={pts(A, Cc, D)} fill={TEAL} opacity={ease(f, hs + 10, 14) * (1 - ease(f, L3, 8))} />
        <polygon points={pts(D, Cc, B)} fill={PUR} opacity={ease(f, hs + 10, 14) * (1 - ease(f, L3, 8))} />
        {f >= hs && <line x1={Cc[0]} y1={Cc[1]} x2={Cc[0]} y2={Cc[1] + (D[1] - Cc[1]) * g} stroke={GRN} strokeWidth={8} opacity={1 - ease(f, L3, 8)} />}
      </Svg>
      <Note x={640} y={180} w={1220} start={wf(scene, 0, 'the big idea')} end={L3} color={GRN} size={60}>No height? Drop one → two right triangles.</Note>
      <Note x={640} y={400} w={1220} start={wf(scene, 1, 'find')} end={L3} color={VIO} size={56}>Height: triples, or subtract the squares</Note>
      <Eq x={660} y={590} start={wf(scene, 1, 'then')} end={L3} tex={T`\text{Area} = \dfrac{1}{2} \times \text{base} \times \text{height}`} size={60} />
      <SignOff start={at(scene, 2, 0.1)} text="Keep growing!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-split': SolSplit,
  'sol1-triples': SolTriples,
  'sol1-area': SolArea,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the squat garden bed with sprouts. No height, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Much', <span key="u" style={{ color: RED }}>Soil?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <svg width={660} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
        <polygon points="40,470 646,470 196,326" fill={SAIL} stroke={SAIL_LINE} strokeWidth={11} strokeLinejoin="round" strokeDasharray="30 10" />
        <Sprout p={[330, 455]} s={1} />
        <Sprout p={[400, 455]} s={1} />
        <Sprout p={[165, 455]} s={1} />
      </svg>
      <div style={{ position: 'absolute', left: 235, top: 410, transform: 'translate(-50%, -50%)', fontSize: 100, fontWeight: 900, color: VIO }}>?</div>
      <div style={{ position: 'absolute', left: 92, top: 370, transform: 'translate(-50%, -50%)', fontSize: 64, fontWeight: 900 }}>10</div>
      <div style={{ position: 'absolute', left: 460, top: 360, transform: 'translate(-50%, -50%)', fontSize: 64, fontWeight: 900 }}>17</div>
      <div style={{ position: 'absolute', left: 344, top: 524, transform: 'translate(-50%, -50%)', fontSize: 64, fontWeight: 900 }}>21</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
