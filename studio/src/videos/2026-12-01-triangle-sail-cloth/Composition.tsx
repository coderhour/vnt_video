import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-triangle-sail-cloth';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const SAIL = '#fbf1d6';
const SAIL_LINE = '#c8a85a';
const INKS = '#3d4a6b';
const TEAL = 'rgba(12, 194, 129, 0.22)';
const PUR = 'rgba(123, 97, 255, 0.20)';

// ---------- word timing ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (words.json). `skip` = word of the phrase, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((w, j) => ws[k + j][0] === w)) {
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

// ---------- geometry (px on the 1920x1080 frame) ----------
type P2 = [number, number];
type Tri = [P2, P2, P2]; // left base, right base, apex
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixTri = (a: Tri, b: Tri, t: number): Tri => a.map((p, i) => [lerp(p[0], b[i][0], t), lerp(p[1], b[i][1], t)]) as Tri;
const SM = { s: 0.72, tx: -34, ty: 241.6 };
const mapP = (p: P2): P2 => [p[0] * SM.s + SM.tx, p[1] * SM.s + SM.ty];
const P_: Tri = [[200, 720], [960, 720], [405, 454]]; // squat, off-scale (before the pause)
const PS: Tri = P_.map(mapP) as Tri; // the same shape, small, on the left
const T_: Tri = [[180, 760], [1020, 760], [420, 310]]; // true shape, 30 px per unit
const D_: P2 = [420, 760];
const MAST: [P2, P2] = [[180, 740], [180, 420]];
const VP: Tri = [[200, 720], [960, 720], [382, 492]]; // variant, off-scale
const VT: Tri = [[200, 760], [956, 760], [380, 328]]; // variant, true shape, 36 px per unit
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
      A triangle has {mk(m1, 'sides 17, 25 and 28')}. What is its {mk(m2, 'area')}?
    </div>
  );
};
const CHOICES = ['168', '196', '210', '238', '420'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end || f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * cl01((f - pulses[i]) / 26));
        const green = i === 2 && f >= greenAt;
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
const Mast: React.FC<{ k: number; op?: number }> = ({ k, op = 1 }) => {
  const a: P2 = [lerp(MAST[0][0], mapP(MAST[0])[0], k), lerp(MAST[0][1], mapP(MAST[0])[1], k)];
  const b: P2 = [lerp(MAST[1][0], mapP(MAST[1])[0], k), lerp(MAST[1][1], mapP(MAST[1])[1], k)];
  return <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#9a7b4f" strokeWidth={10} strokeLinecap="round" opacity={op} />;
};

/** The pre-pause sail: squat, off-scale, cream, with its mast outside it. `k` 0 = big, 1 = small on the left. */
const Sail: React.FC<{ k: number; labelAt?: [number, number, number]; pulses?: [number | undefined, number | undefined, number | undefined] }> = ({ k, labelAt = [-100, -100, -100], pulses = [undefined, undefined, undefined] }) => {
  const tri = mixTri(P_, PS, k);
  return (
    <>
      <Svg>
        <polygon points={pts(...tri)} fill={SAIL} stroke={SAIL_LINE} strokeWidth={7} strokeLinejoin="round" />
        <Mast k={k} />
      </Svg>
      <SideLab tri={tri} side="l" text="17" start={labelAt[0]} pulse={pulses[0]} />
      <SideLab tri={tri} side="r" text="25" start={labelAt[1]} pulse={pulses[1]} />
      <SideLab tri={tri} side="b" text="28" start={labelAt[2]} pulse={pulses[2]} />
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
      <SideLab tri={T_} side="l" text="17" pulse={lp} dx={dx} hi={redAC} />
      <SideLab tri={T_} side="r" text="25" pulse={rp} dx={dx} />
      <SideLab tri={T_} side="b" text="28" pulse={bp} />
    </>
  );
};
// label slots on the true triangle
const LEG_L: P2 = [300, 722];
const LEG_R: P2 = [720, 722];
const H_LAB: P2 = [468, 556];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 208, 24);
  const lab: [number, number, number] = [wf(scene, 0, 'seventeen'), wf(scene, 0, 'twenty-five'), wf(scene, 0, 'twenty-eight')];
  const cl = wf(scene, 0, 'cloth');
  return (
    <>
      <Sail k={k} labelAt={lab} />
      <Chip x={522} y={590} center start={cl} end={212} color={VIO} size={64}>cloth?</Chip>
      <QCard w={1180} appear={222} />
      <ChoiceRow x={60} y={375} size={52} start={226} />
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'one hundred sixty-eight'), wf(scene, 3, 'one hundred ninety-six'), wf(scene, 3, 'two hundred ten'), wf(scene, 3, 'two hundred thirty-eight'), wf(scene, 3, 'four hundred twenty')];
  const lp = wf(scene, 1, 'seventeen'), rp = wf(scene, 1, 'twenty-five'), bp = wf(scene, 1, 'twenty-eight');
  return (
    <>
      <Sail k={1} pulses={[lp, rp, bp]} />
      <QCard w={1180} m1={wf(scene, 1, 'sides')} m2={wf(scene, 2, 'area')} />
      <ChoiceRow x={60} y={375} size={52} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Sail k={1} />
    <Label x={760} y={190} start={wf(scene, 0, 'all three sides')} size={60}><span style={{ color: VIO }}>Know:</span> all three sides</Label>
    <EqS x={760} y={310} size={60} parts={[[T`\text{Want: area} =`, wf(scene, 0, 'area')], [T`\dfrac{1}{2} \times \text{base}`, wf(scene, 0, 'base')], [T`\times \text{height}`, wf(scene, 0, 'its height')]]} />
    <Label x={760} y={470} start={wf(scene, 1, "isn't given")} size={60}><span style={{ color: VIO }}>Height:</span> not given</Label>
    <Chip x={310} y={440} center start={wf(scene, 1, 'no right angle')} color={C.muted} soft size={52}>no right angle</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Sail k={1} />
    <QCard w={1180} />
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
  const mastOp = 1 - ease(f, 6, 12);
  const L4 = at(scene, 3);
  return (
    <>
      <Svg>
        <polygon points={pts(...tri)} fill={SAIL} stroke={SAIL_LINE} strokeWidth={7} strokeLinejoin="round" />
        {mastOp > 0 && <line x1={mapP(MAST[0])[0]} y1={mapP(MAST[0])[1]} x2={mapP(MAST[1])[0]} y2={mapP(MAST[1])[1]} stroke="#9a7b4f" strokeWidth={10} strokeLinecap="round" opacity={mastOp} />}
        <polygon points={pts(A, Cc, D)} fill={TEAL} opacity={ease(f, tl, 14)} />
        <polygon points={pts(D, Cc, B)} fill={PUR} opacity={ease(f, tr, 14)} />
        <polygon points={pts(...tri)} fill="none" stroke={INKS} strokeWidth={6} strokeLinejoin="round" opacity={ease(f, tl, 14)} />
        {f >= hs && <line x1={Cc[0]} y1={Cc[1]} x2={hx[0]} y2={hx[1]} stroke={GRN} strokeWidth={8} strokeDasharray="16 12" opacity={1 - ease(f, sol, 10)} />}
        {f >= hs && <line x1={Cc[0]} y1={Cc[1]} x2={hx[0]} y2={hx[1]} stroke={GRN} strokeWidth={8} opacity={ease(f, sol, 10)} />}
        {f >= same && <line x1={Cc[0]} y1={Cc[1]} x2={D[0]} y2={D[1]} stroke={GRN} strokeWidth={26} strokeLinecap="round" opacity={0.35 * ease(f, same, 10) * (0.6 + 0.4 * Math.sin(f / 4))} />}
        <polyline points={pts([D[0] - sq, D[1]], [D[0] - sq, D[1] - sq], [D[0], D[1] - sq])} fill="none" stroke={GRN} strokeWidth={5} opacity={ease(f, ra, 8)} />
        <polyline points={pts([D[0] + sq, D[1]], [D[0] + sq, D[1] - sq], [D[0], D[1] - sq])} fill="none" stroke={GRN} strokeWidth={5} opacity={ease(f, tr, 8)} />
      </Svg>
      <SideLab tri={tri} side="l" text="17" pulse={wf(scene, 3, 'seventeen')} />
      <SideLab tri={tri} side="r" text="25" pulse={wf(scene, 3, 'twenty-five')} />
      <SideLab tri={tri} side="b" text="28" pulse={wf(scene, 0, 'twenty-eight')} />
      <Tag x={505} y={556} start={sol} end={same} color={GRN} size={52} weight={900}>height</Tag>
      <Tag x={600} y={620} start={same} color={GRN} size={52} weight={900}>same height</Tag>
      <Note x={1100} y={250} w={760} start={wf(scene, 1, 'longest')} end={L4} color={VIO} size={52}>Longest side as the base</Note>
      <Note x={1100} y={380} w={760} start={wf(scene, 1, 'lands')} end={L4} color={GRN} size={52}>height lands inside</Note>
      <Note x={1100} y={280} w={760} start={wf(scene, 4, 'hunt')} color={VIO} size={52}>hunt for whole-number right triangles</Note>
    </>
  );
};

// ---------- solution 1: the triples ----------
const SolTriples: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const dx = 26 * Math.sin(Math.PI * cl01((f - (L4 + 40)) / 92));
  const e15 = wf(scene, 0, 'fifteen', 0, 6);
  const bold = f >= wf(scene, 5, 'fifteen');
  const PXr = 1100;
  const brk = wf(scene, 4, 'eight');
  return (
    <>
      <TBase dx={dx} glowAt={L4} />
      {/* triangle legs, said one by one */}
      <Tag x={LEG_L[0] - dx} y={LEG_L[1]} start={wf(scene, 0, 'eight')}>8</Tag>
      <Tag x={H_LAB[0] + dx} y={H_LAB[1]} start={e15} color={bold ? OK : C.ink} weight={bold ? 900 : 800} size={bold ? 64 : 52} pulse={L4}>15</Tag>
      <Tag x={LEG_R[0] + dx} y={LEG_R[1]} start={wf(scene, 1, 'twenty')}>20</Tag>
      {/* bracket under the base */}
      <Svg>
        <polyline points={pts([180, 770], [180, 782], [1020, 782], [1020, 770])} fill="none" stroke={INKS} strokeWidth={5} opacity={ease(f, brk, 10)} />
        <line x1={420} y1={770} x2={420} y2={782} stroke={INKS} strokeWidth={5} opacity={ease(f, brk, 10)} />
      </Svg>
      <Card x={1060} y={150} w={820} h={680} color={C.line} />
      <Label x={PXr} y={168} start={0} size={52} color={C.muted}>triples I know</Label>
      <EqS x={PXr} y={225} parts={[[T`8^2 + 15^2 =`, wf(scene, 0, 'eight')], [T`17^2`, wf(scene, 0, 'seventeen', 0, 0, 1)]]} />
      <EqS x={PXr} y={305} parts={[[T`15^2 +`, wf(scene, 1, 'fifteen')], [T`20^2 =`, wf(scene, 1, 'twenty')], [T`25^2`, wf(scene, 1, 'twenty-five', 0, 0, 1)]]} />
      <EqS x={PXr} y={385} parts={[[T`(3,`, wf(scene, 1, 'three')], [T`4,`, wf(scene, 1, 'four')], [T`5)`, wf(scene, 1, 'five')], [T`\times 5`, wf(scene, 1, 'times')]]} gap={10} />
      <EqS x={PXr} y={485} color={C.muted} parts={[[T`7^2 +`, wf(scene, 2, 'seven')], [T`24^2 =`, wf(scene, 2, 'twenty-four')], [T`25^2`, wf(scene, 2, 'twenty-five', 0, 0, 1)]]} />
      <EqS x={PXr} y={565} color={C.muted} ns={52} parts={[[W('17 has no'), wf(scene, 2, 'seventeen')], [W('7'), wf(scene, 2, 'seven', 0, 0, 1)], [W('or'), wf(scene, 2, 'or')], [W('24'), wf(scene, 2, 'twenty-four', 0, 0, 1)]]} />
      <EqS x={PXr} y={645} parts={[[T`8 +`, wf(scene, 4, 'eight')], [T`20 =`, wf(scene, 4, 'twenty')], [T`28`, wf(scene, 4, 'twenty-eight')]]} />
      <Chip x={PXr} y={725} start={wf(scene, 4, 'perfect')} color={OK} soft size={52}>perfect fit ✓</Chip>
      <Note x={150} y={150} w={880} start={L6} color={VIO} size={52}>3 sides → only one triangle shape</Note>
    </>
  );
};
const W = (t: string) => <span>{t}</span>;

// ---------- solution 1: area ----------
const SolArea: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  const X = 1060;
  return (
    <>
      <TBase hOn={-100} rect={[wf(scene, 1, 'fifteen'), L3]} />
      <Tag x={H_LAB[0]} y={H_LAB[1]} color={OK} weight={900} size={64}>15</Tag>
      <ChoiceRow x={60} y={135} size={52} greenAt={L3} />
      <EqS x={X} y={290} parts={[[T`\text{Area} =`, wf(scene, 0, 'area')], [T`\dfrac{1}{2}`, wf(scene, 0, 'one over two')], [T`\times \text{base}`, wf(scene, 0, 'times base')], [T`\times \text{height}`, wf(scene, 0, 'times height')]]} size={56} gap={10} />
      <EqS x={X} y={430} parts={[[T`28 \times 15 =`, wf(scene, 1, 'twenty-eight')], [T`420`, wf(scene, 1, 'four hundred twenty')]]} />
      <Eq x={X} y={540} start={wf(scene, 1, 'half')} end={L3} tex={T`420 \div 2 = ?`} />
      <Eq x={X} y={540} start={L3} tex={T`420 \div 2 = \textcolor{#21c45d}{210}`} />
      <Badge x={1620} y={720} value="210" start={L3} />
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
  const x8 = wf(scene, 7, 'eight');
  const h15 = wf(scene, 8, 'fifteen');
  return (
    <>
      <TBase />
      <Tag x={LEG_L[0]} y={LEG_L[1]} start={wf(scene, 0, 'x')} end={x8} color={VIO} weight={900}><i>x</i></Tag>
      <Tag x={LEG_L[0]} y={LEG_L[1]} start={x8} color={OK} weight={900}>8</Tag>
      <Tag x={LEG_R[0]} y={LEG_R[1]} start={wf(scene, 0, 'twenty-eight')} color={VIO} weight={900}>28 − <i>x</i></Tag>
      <Tag x={H_LAB[0]} y={H_LAB[1]} start={wf(scene, 1, 'height')} end={h15} color={GRN} weight={900}><i>h</i></Tag>
      <Tag x={H_LAB[0]} y={H_LAB[1]} start={h15} color={OK} weight={900} size={64}>15</Tag>
      <Card x={1060} y={150} w={820} h={680} color={C.line} start={L2 - 10} />
      <Win from={0} to={L6}>
        <EqS x={X} y={185} swapAt={cancel} parts={[[T`x^2 +`, wf(scene, 1, 'x')], [T`h^2`, wf(scene, 1, 'height'), hc], [T`= 17^2`, wf(scene, 1, 'seventeen')]]} gap={10} />
        <EqS x={X} y={275} parts={[[T`17^2 =`, wf(scene, 1, 'two hundred eighty-nine', 0, -12)], [T`289`, wf(scene, 1, 'two hundred eighty-nine')]]} />
        <EqS x={X} y={395} swapAt={cancel} parts={[[T`(28 - x)^2 +`, wf(scene, 2, 'twenty-eight')], [T`h^2`, wf(scene, 2, 'height'), hc], [T`= 25^2`, wf(scene, 2, 'is six hundred')]]} gap={10} />
        <EqS x={X} y={485} parts={[[T`25^2 =`, wf(scene, 2, 'six hundred twenty-five', 0, -10)], [T`625`, wf(scene, 2, 'six hundred twenty-five')]]} />
        <EqS x={X} y={610} parts={[[T`625`, wf(scene, 4, 'six hundred twenty-five')], [T`-`, wf(scene, 4, 'minus')], [T`289 =`, wf(scene, 4, 'two hundred eighty-nine')], [T`336`, wf(scene, 4, 'three hundred thirty-six')]]} gap={10} />
      </Win>
      <Win from={L6} to={L8}>
        <Eq x={X} y={185} start={wf(scene, 5, 'difference')} tex={T`(28 - x)^2 - x^2`} />
        <EqS x={X} y={275} parts={[[T`= (\text{difference})`, wf(scene, 5, 'difference', 0, 0, 1)], [T`\times (\text{sum})`, wf(scene, 5, 'times')]]} gap={10} />
        <EqS x={X} y={390} parts={[[T`\text{sum} = (28 - x) + x`, wf(scene, 5, 'here the sum')], [T`= 28`, wf(scene, 5, 'twenty-eight')]]} gap={10} size={56} />
        <Eq x={X - 25} y={500} start={wf(scene, 6, 'twenty-eight')} tex={T`\text{diff} = (28 - x) - x = 28 - 2x`} size={50} />
        <EqS x={X} y={600} parts={[[T`(28 - 2x)`, wf(scene, 6, 'twenty-eight', 0, 20)], [T`\times 28 =`, wf(scene, 6, 'times')], [T`336`, wf(scene, 6, 'three hundred thirty-six')]]} gap={10} />
        <EqS x={X} y={700} parts={[[T`336 \div 28 =`, wf(scene, 6, 'divide')], [T`12`, wf(scene, 6, 'twelve')]]} />
      </Win>
      <Win from={L8} to={L9}>
        <EqS x={X} y={185} parts={[[T`28 -`, wf(scene, 7, 'twenty-eight')], [T`2x =`, wf(scene, 7, 'two x')], [T`12`, wf(scene, 7, 'twelve')]]} gap={10} />
        <EqS x={X} y={285} parts={[[T`2x =`, wf(scene, 7, 'so two', 1)], [T`16`, wf(scene, 7, 'sixteen')]]} />
        <EqS x={X} y={385} parts={[[T`x =`, wf(scene, 7, 'and x', 1)], [T`8`, x8]]} />
      </Win>
      <Win from={L9} to={INF}>
        <EqS x={X} y={185} parts={[[T`289`, wf(scene, 8, 'two hundred eighty-nine')], [T`- 8^2`, wf(scene, 8, 'minus')], [T`(= 64) =`, wf(scene, 8, 'sixty-four')], [T`225`, wf(scene, 8, 'two hundred twenty-five')]]} gap={10} />
        <EqS x={X} y={285} parts={[[T`h^2 =`, wf(scene, 8, 'height squared')], [T`225`, wf(scene, 8, 'two hundred twenty-five')]]} />
        <EqS x={X} y={385} parts={[[T`h =`, wf(scene, 8, 'height', 0, 0, 1)], [T`15`, h15]]} />
        <Note x={1100} y={540} w={720} start={wf(scene, 9, 'when you')} color={VIO} size={52}>Pick this when you don't know a fitting triple.</Note>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const t196 = wf(scene, 3, 'one hundred ninety-six');
  const stamp = wf(scene, 4, 'fifteen');
  const tabs: [string, number, number, number][] = [
    ['238', 0, 0, L3],
    ['420', wf(scene, 2, 'four hundred twenty'), L3, L4],
    ['168', wf(scene, 3, 'one hundred sixty-eight'), L4, t196],
    ['196', t196, t196, L5],
  ];
  const X = 1100;
  const dim = 1 - 0.65 * ease(f, L5, 10);
  return (
    <>
      <TBase redAC={[wf(scene, 0, 'side seventeen'), L3]} rect={[wf(scene, 2, 'whole'), L4]} />
      <Tag x={240} y={250} start={wf(scene, 0, 'height')} end={L3} color={RED} size={52} weight={900}>used as height</Tag>
      <Strike x={65} y={252} w={340} start={wf(scene, 1, 'slanted')} end={L3} />
      <Tag x={H_LAB[0]} y={H_LAB[1]} start={wf(scene, 1, 'fifteen')} color={OK} weight={900} size={64}>15</Tag>
      <Card x={1060} y={150} w={820} h={700} />
      {tabs.map(([v, s, a, b], i) => {
        const cur = f >= a && f < b;
        return <Chip key={v} x={1095 + i * 190} y={170} start={s} color={RED} size={56}><span style={{ opacity: cur ? 1 : 0.4 }}>{v}</span></Chip>;
      })}
      {/* 238 */}
      <EqS x={X} y={310} end={L3} parts={[[T`\dfrac{28 \times 17}{2} = 238`, wf(scene, 0, 'side seventeen')]]} size={64} />
      <EqS x={X} y={520} end={L3} parts={[[T`\textcolor{#21c45d}{15} < \textcolor{#ef4343}{17}`, wf(scene, 1, 'shorter')]]} size={64} />
      {/* 420 */}
      <EqS x={X} y={310} end={L4} parts={[[T`28 \times 15 = 420`, wf(scene, 2, 'twenty-eight')]]} size={64} />
      <Chip x={X} y={410} start={wf(scene, 2, 'one over two')} end={L4} color={RED} soft size={52}><Tex tex={T`\text{forgot} \div 2`} size={56} color={RED} /></Chip>
      <EqS x={X} y={600} end={L4} parts={[[T`\text{area} = 420`, wf(scene, 2, 'forgets')]]} size={64} />
      <Strike x={X - 12} y={640} w={400} start={wf(scene, 2, 'one over two')} end={L4} />
      {/* 168 and 196 */}
      <EqS x={X} y={285} parts={[[T`\dfrac{28 \times 12}{2} = 168`, wf(scene, 3, 'height')]]} size={60} op={dim} />
      <Label x={X} y={435} start={wf(scene, 3, 'twelve')} color={C.muted} size={52}>if height were 12</Label>
      <EqS x={X} y={515} parts={[[T`\dfrac{28 \times 14}{2} = 196`, wf(scene, 3, 'it were')]]} size={60} op={dim} />
      <Label x={X} y={660} start={wf(scene, 3, 'fourteen')} color={C.muted} size={52}>if height were 14</Label>
      <Chip x={1470} y={722} center start={stamp} color={OK} size={64}>height = 15</Chip>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ t13?: number; t20?: number; t21?: number; tq?: number; m?: number; appear?: number; y?: number }> = ({ t13 = -100, t20 = -100, t21 = -100, tq = -100, m = INF, appear = -100, y = 250 }) => {
  const f = useCurrentFrame();
  const o = (s: number, t: string) => <span style={{ opacity: ease(f, s, 8) }}>{t}</span>;
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: 1180, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, appear, 8) }}>
      A triangle has sides {o(t13, '13')}, {o(t20, '20')} and {o(t21, '21')}.
      <span style={{ opacity: ease(f, tq, 8) }}> What is its {m >= INF ? 'area' : <Mark on={m}>area</Mark>}?</span>
    </div>
  );
};
const VarFig: React.FC<{ tri: Tri; labelAt?: [number, number, number] }> = ({ tri, labelAt = [-100, -100, -100] }) => (
  <>
    <Svg>
      <polygon points={pts(...tri)} fill={SAIL} stroke={INKS} strokeWidth={6} strokeLinejoin="round" />
    </Svg>
    <SideLab tri={tri} side="l" text="13" start={labelAt[0]} />
    <SideLab tri={tri} side="r" text="20" start={labelAt[1]} />
    <SideLab tri={tri} side="b" text="21" start={labelAt[2]} />
  </>
);
const Variant: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'thirteen'), b = wf(scene, 0, 'twenty'), c = wf(scene, 0, 'twenty-one');
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <VCard t13={a} t20={b} t21={c} tq={at(scene, 1)} m={wf(scene, 1, 'area')} appear={wf(scene, 0, 'a triangle')} />
      <VarFig tri={VP} labelAt={[a, b, c]} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard t13={-50} t20={-50} t21={-50} tq={-50} />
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
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const hs = wf(scene, 0, 'drop');
  const g = ease(f, hs, 30);
  const hx: P2 = [Cc[0] + (D[0] - Cc[0]) * g, Cc[1] + (D[1] - Cc[1]) * g];
  const sq = 26;
  const X = 1090;
  const five = wf(scene, 0, 'five'), twelve = wf(scene, 0, 'twelve'), sixteen = wf(scene, 1, 'sixteen');
  return (
    <>
      <Svg>
        <polygon points={pts(...tri)} fill={SAIL} />
        <polygon points={pts(A, Cc, D)} fill={TEAL} opacity={ease(f, hs + 20, 14)} />
        <polygon points={pts(D, Cc, B)} fill={PUR} opacity={ease(f, hs + 20, 14)} />
        <polygon points={pts(...tri)} fill="none" stroke={INKS} strokeWidth={6} strokeLinejoin="round" />
        {f >= hs && <line x1={Cc[0]} y1={Cc[1]} x2={hx[0]} y2={hx[1]} stroke={GRN} strokeWidth={8} />}
        <polyline points={pts([D[0] - sq, D[1]], [D[0] - sq, D[1] - sq], [D[0], D[1] - sq])} fill="none" stroke={GRN} strokeWidth={5} opacity={ease(f, wf(scene, 0, 'height'), 8)} />
        <polyline points={pts([D[0] + sq, D[1]], [D[0] + sq, D[1] - sq], [D[0], D[1] - sq])} fill="none" stroke={GRN} strokeWidth={5} opacity={ease(f, wf(scene, 0, 'height'), 8)} />
      </Svg>
      <SideLab tri={tri} side="l" text="13" />
      <SideLab tri={tri} side="r" text="20" />
      <SideLab tri={tri} side="b" text="21" pulse={wf(scene, 0, 'twenty-one')} />
      <Tag x={(VT[0][0] + VT[2][0]) / 2} y={722} start={five}>5</Tag>
      <Tag x={440} y={560} start={twelve} pulse={wf(scene, 2, 'twelve')}>12</Tag>
      <Tag x={668} y={722} start={sixteen}>16</Tag>
      <Win from={0} to={L4}>
        <EqS x={X} y={185} parts={[[T`5^2 +`, five], [T`12^2 =`, twelve], [T`13^2`, wf(scene, 0, 'thirteen', 0, 0, 1)]]} gap={10} />
        <EqS x={X} y={290} parts={[[T`12^2 +`, wf(scene, 1, 'twelve')], [T`16^2 =`, sixteen], [T`20^2`, wf(scene, 1, 'twenty', 0, 0, 1)]]} gap={10} />
        <EqS x={X} y={395} parts={[[T`(3,`, wf(scene, 1, 'three')], [T`4,`, wf(scene, 1, 'four')], [T`5)`, wf(scene, 1, 'five')], [T`\times 4`, wf(scene, 1, 'times')]]} gap={10} />
        <EqS x={X} y={520} parts={[[T`5 +`, wf(scene, 2, 'five')], [T`16 =`, wf(scene, 2, 'sixteen')], [T`21`, wf(scene, 2, 'twenty-one')]]} gap={10} />
        <Chip x={X} y={625} start={wf(scene, 2, 'fits')} color={OK} soft size={52}>fits ✓</Chip>
      </Win>
      <Win from={L4} to={INF}>
        <EqS x={X} y={185} parts={[[T`21`, wf(scene, 3, 'twenty-one')], [T`\times`, wf(scene, 3, 'times')], [T`12 =`, wf(scene, 3, 'twelve')], [T`252`, wf(scene, 3, 'two hundred fifty-two')]]} gap={10} />
        <Eq x={X} y={300} start={wf(scene, 3, 'half')} end={L5} tex={T`252 \div 2 = ?`} />
        <Eq x={X} y={300} start={L5} tex={T`252 \div 2 = \textcolor{#21c45d}{126}`} />
        <Badge x={1500} y={650} value="126" start={L5} />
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
      <SignOff start={at(scene, 2, 0.1)} text="Smooth sailing!" />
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
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the squat sail with its mast. No height, no answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Much', <span key="u" style={{ color: RED }}>Cloth?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <svg width={660} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
        <polygon points="40,470 648,470 204,257" fill={SAIL} stroke={SAIL_LINE} strokeWidth={9} strokeLinejoin="round" />
        <line x1={16} y1={500} x2={16} y2={150} stroke="#9a7b4f" strokeWidth={14} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 215, top: 365, transform: 'translate(-50%, -50%)', fontSize: 120, fontWeight: 900, color: VIO }}>?</div>
      <div style={{ position: 'absolute', left: 92, top: 318, transform: 'translate(-50%, -50%)', fontSize: 64, fontWeight: 900 }}>17</div>
      <div style={{ position: 'absolute', left: 460, top: 318, transform: 'translate(-50%, -50%)', fontSize: 64, fontWeight: 900 }}>25</div>
      <div style={{ position: 'absolute', left: 344, top: 524, transform: 'translate(-50%, -50%)', fontSize: 64, fontWeight: 900 }}>28</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
