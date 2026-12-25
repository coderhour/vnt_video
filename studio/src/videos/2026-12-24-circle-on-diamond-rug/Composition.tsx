import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-circle-on-diamond-rug';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const SIDE = '#e08a2e';
const GT = 'rgba(12, 194, 129, 0.16)';
const RT = 'rgba(239, 67, 67, 0.30)';
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const rng = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));

// ---------- building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 56, color = C.ink, weight = 900, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, -50%)`, whiteSpace: 'nowrap', lineHeight: 1, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)),
      textShadow: '0 0 6px #fff, 0 0 6px #fff, 0 0 10px #fff' }}>{children}</div>
  );
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame (a total shows only when said). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the rug ----------
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);
type P = [number, number];
const pts = (a: P[]) => a.map((p) => p.join(',')).join(' ');
const diamond = (cx: number, cy: number, a: number, b: number): P[] => [[cx - a, cy], [cx, cy - b], [cx + a, cy], [cx, cy + b]];

/** The rug: a rhombus with half diagonals a (horizontal) and b (vertical), warm fill, woven border. Flat, no words. */
const Rug: React.FC<{ cx: number; cy: number; a: number; b: number; glow?: [P, P][]; opacity?: number }> = ({ cx, cy, a, b, glow = [], opacity = 1 }) => {
  const f = useCurrentFrame();
  const o = opacity * ease(f, 0, 10);
  return (
    <g opacity={o}>
      <polygon points={pts(diamond(cx, cy, a, b))} fill="#f6dcab" stroke={SIDE} strokeWidth={10} strokeLinejoin="round" />
      <polygon points={pts(diamond(cx, cy, a * 0.9, b * 0.9))} fill="none" stroke="#d9a85c" strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" />
      {glow.map(([p, q], i) => (
        <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={VIO} strokeWidth={16} strokeLinecap="round" opacity={0.85} />
      ))}
    </g>
  );
};

/** The two diagonals, drawn from `start` over `dur` frames. */
const Diags: React.FC<{ cx: number; cy: number; a: number; b: number; start?: number; dur?: number; end?: number }> = ({ cx, cy, a, b, start = 0, dur = 30, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return (
    <g opacity={1 - ease(f, end - 8, 8)}>
      <line x1={cx - a * p} y1={cy} x2={cx + a * p} y2={cy} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
      <line x1={cx} y1={cy - b * p} x2={cx} y2={cy + b * p} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
    </g>
  );
};

const Circle: React.FC<{ cx: number; cy: number; r: number; red?: boolean; dashed?: boolean; w?: number }> = ({ cx, cy, r, red = false, dashed = false, w = 9 }) =>
  r <= 0 ? null : <circle cx={cx} cy={cy} r={r} fill={red ? RT : GT} stroke={red ? RED : GRN} strokeWidth={w} strokeDasharray={dashed ? '18 14' : undefined} />;

/** Right-angle mark at a point `p`, on the side where the radius arrives along unit vector u (pointing out). */
const RightAngle: React.FC<{ p: P; u: P; s?: number; color?: string }> = ({ p, u, s = 28, color = C.ink }) => {
  const t: P = [-u[1], u[0]];
  const a: P = [p[0] - s * u[0], p[1] - s * u[1]];
  const b: P = [a[0] + s * t[0], a[1] + s * t[1]];
  const c: P = [p[0] + s * t[0], p[1] + s * t[1]];
  return <polyline points={pts([a, b, c])} fill="none" stroke={color} strokeWidth={5} />;
};

// true scale: 18 px per inch. Half diagonals 20 (horizontal) and 15 (vertical), snug circle radius 12.
const TA = 360, TB = 270, TR = 216;
// unit vectors from the centre to the four touch points: (±0.6, ±0.8) in screen coordinates (y down)
const NE: P = [0.6, -0.8], SW: P = [-0.6, 0.8], NW: P = [-0.6, -0.8], SE: P = [0.6, 0.8];
const at4 = (cx: number, cy: number, r: number, u: P): P => [cx + r * u[0], cy + r * u[1]];
const edgeNE = (cx: number, cy: number, a = TA, b = TB): [P, P] => [[cx + a, cy], [cx, cy - b]];
const edgeSW = (cx: number, cy: number, a = TA, b = TB): [P, P] => [[cx - a, cy], [cx, cy + b]];

// off-scale figure before the pause: half diagonals 198 (vertical) and 440 (horizontal), a small dashed circle
const OA = 440, OB = 198, OR = 90;

// ---------- question card and the choices ----------
const QCard: React.FC<{ w: number; sz: number; y?: number; m1?: number; m2?: number }> = ({ w, sz, y = 130, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}>{c}</Mark>);
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      A rug is a rhombus with diagonals of {mk(m1, <>30</>)} and {mk(m1, <>40</>)} inches. What is the {mk(m2, <>radius</>)}, in inches, of the largest circle that fits on the rug?
    </div>
  );
};
const CHOICES = ['10', '12', '15', '20', '24'];
const ChoiceCol: React.FC<{ x: number; y: number; size: number; step?: number; start: (i: number) => number; greenAt?: number }> = ({ x, y, size, step = 100, start, greenAt = INF }) => {
  const f = useCurrentFrame();
  return (
    <>
      {CHOICES.map((c, i) => {
        const st = start(i);
        if (f < st) return null;
        const green = i === 1 && f >= greenAt;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y + i * step, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : C.line}`, borderRadius: 18, padding: '6px 32px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', whiteSpace: 'nowrap',
            opacity: ease(f, st, 6), transform: `scale(${Math.min(1.1, pop(f, green ? greenAt : st))})`, transformOrigin: '0 50%' }}>
            {String.fromCharCode(65 + i)}: {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </>
  );
};

// ---------- the off-scale figure (before the pause) ----------
const OffFig: React.FC<{ cx: number; cy: number; diagAt?: number; labelAt?: number; rAt?: number; pulse?: boolean; circle?: P }> = ({ cx, cy, diagAt = INF, labelAt = INF, rAt = INF, pulse = false, circle = [0, 0] }) => {
  const f = useCurrentFrame();
  const r = OR + (pulse ? 8 * Math.sin(f / 7) : 0);
  const ccx = cx + circle[0], ccy = cy + circle[1];
  return (
    <>
      <Svg>
        <Rug cx={cx} cy={cy} a={OA} b={OB} />
        <Diags cx={cx} cy={cy} a={OA} b={OB} start={diagAt} />
        <Circle cx={ccx} cy={ccy} r={r} dashed w={8} />
        {f >= rAt && (
          <line x1={cx} y1={cy} x2={cx - 64} y2={cy + 64} stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={ease(f, rAt, 10)} />
        )}
      </Svg>
      {pulse && <Label x={ccx} y={ccy} size={96} color={GRN} start={0}>?</Label>}
      <Label x={cx + 40} y={cy - 130} size={60} color={VIO} start={labelAt}>30</Label>
      <Label x={cx + 280} y={cy - 40} size={60} color={VIO} start={labelAt + 8}>40</Label>
      <Label x={cx - 150} y={cy + 30} size={52} color={GRN} start={rAt}>r = ?</Label>
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = () => <OffFig cx={960} cy={500} pulse />;

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const m = at(scene, 1, 0.4);
  const ch = (i: number) => at(scene, 3, 0.35 + i * 0.12);
  return (
    <>
      <Win from={at(scene, 1, 0)}>
        <QCard w={1800} sz={46} m1={m} m2={at(scene, 2, 0.45)} />
      </Win>
      <OffFig cx={700} cy={590} diagAt={at(scene, 1, 0.4)} labelAt={at(scene, 1, 0.6)} rAt={at(scene, 2, 0.5)} />
      <ChoiceCol x={1450} y={340} size={52} start={ch} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.1), b = at(scene, 0, 0.42), c = at(scene, 0, 0.6), d = at(scene, 0, 0.85);
  const dx = 370 * (ease(f, a, b - a) - ease(f, c, d - c));
  const over = f >= b - 6 && f < c + 6;
  const cx = 700, cy = 590;
  return (
    <>
      <QCard w={1800} sz={46} />
      <Svg>
        <Rug cx={cx} cy={cy} a={OA} b={OB} />
        <Diags cx={cx} cy={cy} a={OA} b={OB} start={0} dur={1} />
        <Circle cx={cx + dx} cy={cy} r={OR} dashed={!over} red={over} w={8} />
        {f >= at(scene, 1, 0.1) && <line x1={cx} y1={cy} x2={cx - 64} y2={cy + 64} stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={ease(f, at(scene, 1, 0.1), 10)} />}
      </Svg>
      <Label x={cx + 40} y={cy - 130} size={60} color={VIO} start={0}>30</Label>
      <Label x={cx + 280} y={cy - 40} size={60} color={VIO} start={0}>40</Label>
      <Chip x={1180} y={420} center start={b} end={d + 10} color={RED} size={52}>over the edge!</Chip>
      <Label x={cx - 150} y={cy + 30} size={52} color={GRN} start={at(scene, 1, 0.15)}>r</Label>
      <Chip x={1230} y={560} start={at(scene, 1, 0.3)} color={GRN} soft size={50}>radius: center to rim</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={44} />
    <OffFig cx={700} cy={610} diagAt={0} labelAt={0} rAt={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: grow the circle ----------
const GX = 700, GY = 500;
const Grow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g0 = at(scene, 0, 0.45), g1 = at(scene, 1, 0.45);
  const r = TR * ease(f, g0, g1 - g0, );
  // nudge towards the NE side during line 3 (index 2): it crosses and flashes red
  const n0 = at(scene, 2, 0.25), n1 = at(scene, 2, 0.5), n2 = at(scene, 2, 0.8);
  const nudge = 36 * (ease(f, n0, n1 - n0) - ease(f, n1 + 6, n2 - n1));
  const over = nudge > 12;
  const ccx = GX + nudge * NE[0], ccy = GY + nudge * NE[1];
  const glowOn = f >= at(scene, 2, 0.55);
  const dia0 = at(scene, 3, 0.15), dia1 = at(scene, 3, 0.6), diaEnd = at(scene, 4, 0.2);
  const dp = ease(f, dia0, dia1 - dia0);
  const sw = at4(GX, GY, TR, SW), ne = at4(GX, GY, TR, NE);
  const L4 = at(scene, 4, 0.15);
  return (
    <>
      <Svg>
        <Rug cx={GX} cy={GY} a={TA} b={TB} glow={glowOn ? [edgeNE(GX, GY), edgeSW(GX, GY)] : []} />
        <Circle cx={ccx} cy={ccy} r={r} red={over} />
        {[NE, SE, SW, NW].map((u, i) => {
          const st = at(scene, 1, 0.55 + i * 0.1);
          const p = at4(GX, GY, TR, u);
          return f >= st ? <circle key={i} cx={p[0]} cy={p[1]} r={12 * pop(f, st)} fill={SIDE} stroke="#fff" strokeWidth={4} /> : null;
        })}
        {f >= dia0 && f < diaEnd + 8 && (
          <line x1={sw[0]} y1={sw[1]} x2={lerp(sw[0], ne[0], dp)} y2={lerp(sw[1], ne[1], dp)} stroke={VIO} strokeWidth={9} strokeLinecap="round" opacity={1 - ease(f, diaEnd, 8)} />
        )}
        {f >= L4 && (
          <>
            <line x1={GX} y1={GY} x2={lerp(GX, ne[0], ease(f, L4, 20))} y2={lerp(GY, ne[1], ease(f, L4, 20))} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
            {f >= L4 + 18 && <RightAngle p={ne} u={NE} />}
          </>
        )}
      </Svg>
      <Label x={GX + 78} y={GY - 40} size={60} color={GRN} start={L4 + 24}>r</Label>
      <Chip x={1180} y={300} start={at(scene, 1, 0.7)} color={GRN} soft size={46}>touches all 4 sides</Chip>
      <Chip x={1180} y={400} start={at(scene, 2, 0.6)} color={VIO} soft size={46}>between 2 opposite sides</Chip>
      <Chip x={1180} y={500} start={at(scene, 3, 0.2)} color={VIO} size={46}>it fills the gap</Chip>
      <Chip x={1180} y={600} start={at(scene, 4, 0.5)} color={GRN} size={46}>radius ⟂ side</Chip>
    </>
  );
};

// ---------- solution 1: the side ----------
const LX = 1250, LY = 560; // right-angle corner of the lifted triangle
const Side: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const lift = ease(f, at(scene, 1, 0.12), 32);
  const q: P[] = [[GX, GY], [GX + TA, GY], [GX, GY - TB]]; // NE quarter in the rug
  const d: P[] = [[LX, LY], [LX + 280, LY], [LX, LY - 210]]; // lifted copy: legs 20 and 15 at 14 px per inch
  const tri = q.map((p, i) => [lerp(p[0], d[i][0], lift), lerp(p[1], d[i][1], lift)] as P);
  const L1 = at(scene, 1, 0);
  return (
    <>
      <Svg>
        <Rug cx={GX} cy={GY} a={TA} b={TB} />
        <Diags cx={GX} cy={GY} a={TA} b={TB} start={0} dur={12} />
        {/* ticks: each half diagonal is half of the whole */}
        {f >= at(scene, 0, 0.35) && (
          <g stroke={C.ink} strokeWidth={6} opacity={ease(f, at(scene, 0, 0.35), 8)}>
            {[[GX + TA / 2, GY], [GX - TA / 2, GY]].map(([x, y], i) => <line key={`h${i}`} x1={x} y1={y - 16} x2={x} y2={y + 16} />)}
            {[[GX, GY + TB / 2], [GX, GY - TB / 2]].map(([x, y], i) => <line key={`v${i}`} x1={x - 16} y1={y} x2={x + 16} y2={y} />)}
          </g>
        )}
        {f >= at(scene, 0, 0.6) && <RightAngle p={[GX, GY]} u={[-1, 0]} s={30} />}
        {f >= L1 && <polygon points={pts(q)} fill={GT} stroke={GRN} strokeWidth={6} opacity={ease(f, L1, 10)} />}
        {f >= L1 && <polygon points={pts(tri)} fill={GT} stroke={GRN} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, L1, 10)} />}
        {f >= at(scene, 1, 0.7) && <RightAngle p={d[0]} u={[-1, 0]} s={26} />}
      </Svg>
      <Label x={LX - 55} y={LY - 105} size={56} color={VIO} start={at(scene, 1, 0.7)}>15</Label>
      <Label x={LX + 140} y={LY + 52} size={56} color={VIO} start={at(scene, 1, 0.85)}>20</Label>
      <EqSplit x={1020} y={690} size={52} parts={[[T`15^2 + 20^2 =`, at(scene, 2, 0.08)], [T`225 + 400 =`, at(scene, 2, 0.42)], [T`625`, at(scene, 2, 0.75)]]} />
      <EqSplit x={1020} y={770} size={52} parts={[[T`625 = 25^2`, at(scene, 3, 0.1)]]} />
      <Label x={LX + 185} y={LY - 150} size={56} color={SIDE} start={at(scene, 3, 0.6)}>25</Label>
      <Chip x={1520} y={770} start={at(scene, 3, 0.55)} color={SIDE} size={46}>side 25</Chip>
    </>
  );
};

// ---------- solution 1: area two ways ----------
const BX = 260, BY = 450; // B = top of the vertical leg (the 15 leg); O is 270 px below, A 360 px right of O
const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const turn = ease(f, at(scene, 1, 0.1), 40);
  const ang = -36.87 * turn;
  const rad = (ang * Math.PI) / 180;
  const rot = (p: P): P => [BX + (p[0] - BX) * Math.cos(rad) - (p[1] - BY) * Math.sin(rad), BY + (p[0] - BX) * Math.sin(rad) + (p[1] - BY) * Math.cos(rad)];
  const o = rot([BX, BY + TB]), a = rot([BX + TA, BY + TB]);
  const foot: P = [BX + 162, BY];
  const R1 = at(scene, 1, 0.6);
  return (
    <>
      <Svg>
        <polygon points={pts([[BX, BY], a, o])} fill={GT} stroke={GRN} strokeWidth={8} strokeLinejoin="round" opacity={ease(f, 0, 10)} />
        {turn < 0.05 && <RightAngle p={o} u={[-1, 0]} s={30} />}
        {f >= R1 && (
          <>
            <line x1={o[0]} y1={o[1]} x2={lerp(o[0], foot[0], ease(f, R1, 16))} y2={lerp(o[1], foot[1], ease(f, R1, 16))} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
            {f >= R1 + 14 && <RightAngle p={foot} u={[0, -1]} s={26} />}
          </>
        )}
      </Svg>
      <Label x={BX - 52} y={BY + 135} size={56} color={VIO} start={at(scene, 0, 0.3)} end={at(scene, 1, 0.1)}>15</Label>
      <Label x={BX + 180} y={BY + TB + 56} size={56} color={VIO} start={at(scene, 0, 0.5)} end={at(scene, 1, 0.1)}>20</Label>
      <Label x={BX + 225} y={BY - 52} size={56} color={SIDE} start={at(scene, 1, 0.55)}>25</Label>
      <Label x={BX + 190} y={BY + 110} size={56} color={GRN} start={R1 + 14}>r</Label>
      <EqSplit x={860} y={230} size={64} parts={[[T`15 \times 20 \div 2`, at(scene, 0, 0.55)]]} />
      <EqSplit x={860} y={350} size={64} parts={[[T`25 \times r \div 2`, at(scene, 1, 0.7)]]} />
      <EqSplit x={860} y={490} size={64} parts={[[T`25 \times r =`, at(scene, 2, 0.4)], [T`15 \times 20 =`, at(scene, 2, 0.62)], [T`300`, at(scene, 2, 0.82)]]} />
      <Chip x={860} y={620} start={at(scene, 2, 0.12)} color={GRN} soft size={50}>same triangle, same area</Chip>
    </>
  );
};

// ---------- answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 620, cy = 500;
  const ne = at4(cx, cy, TR, NE);
  const L1 = at(scene, 1, 0), L2 = at(scene, 2, 0);
  return (
    <>
      <Svg>
        <Rug cx={cx} cy={cy} a={TA} b={TB} />
        <Circle cx={cx} cy={cy} r={TR} />
        <line x1={cx} y1={cy} x2={ne[0]} y2={ne[1]} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
        <RightAngle p={ne} u={NE} />
      </Svg>
      <Label x={cx + 78} y={cy - 40} size={60} color={f >= L1 ? OK : GRN} start={0}>{f >= L1 ? '12' : 'r'}</Label>
      <EqSplit x={1100} y={170} size={64} parts={[[T`300 \div 25 =`, at(scene, 0, 0.1)]]} />
      {f >= L1 && <Chip x={1100} y={290} start={L1 + 4} color={OK} size={84}>12 inches</Chip>}
      {f >= L1 && <Confetti x={1400} y={330} start={L1 + 4} seed={5} />}
      <ChoiceCol x={1100} y={450} size={46} step={82} start={() => 0} greenAt={L2 + 4} />
      <Chime start={endOf(scene, 1) - 8} />
    </>
  );
};

// ---------- solution 2: the whole rug ----------
const S2X = 150, S2Y = 300, K = 18;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = 560, cy = 500;
  const quarters: P[][] = [
    [[cx, cy], [cx + TA, cy], [cx, cy - TB]],
    [[cx, cy], [cx, cy - TB], [cx - TA, cy]],
    [[cx, cy], [cx - TA, cy], [cx, cy + TB]],
    [[cx, cy], [cx, cy + TB], [cx + TA, cy]],
  ];
  const qCol = [GRN, VIO, AMB, '#3c83f6'];
  const L1 = at(scene, 1, 0), L3 = at(scene, 3, 0);
  const swap = ease(f, L1 + 6, 18); // diamond -> rug lying on a side
  const slide = ease(f, at(scene, 1, 0.55), 40) * 25 * K;
  const P_: P[] = [[0, 0], [25, 0], [32, 24], [7, 24]].map(([x, y]) => [S2X + x * K, S2Y + y * K] as P);
  const tri: P[] = [[S2X, S2Y], [S2X + 7 * K, S2Y], [S2X + 7 * K, S2Y + 24 * K]];
  const cc: P = [S2X + 19.5 * K, S2Y + 12 * K];
  const body: P[] = [[7, 0], [25, 0], [32, 24], [7, 24]].map(([x, y]) => [S2X + x * K, S2Y + y * K] as P);
  return (
    <>
      <Svg>
        {swap < 1 && (
          <g opacity={1 - swap}>
            <Rug cx={cx} cy={cy} a={TA} b={TB} />
            <Diags cx={cx} cy={cy} a={TA} b={TB} start={0} dur={1} />
            {quarters.map((q, i) => {
              const st = at(scene, 0, 0.12 + i * 0.17);
              return f >= st ? <polygon key={i} points={pts(q)} fill={qCol[i]} opacity={0.45 * ease(f, st, 8)} /> : null;
            })}
          </g>
        )}
        {swap > 0 && (
          <g opacity={swap}>
            <polygon points={pts(f >= at(scene, 1, 0.55) ? body : P_)} fill="#f6dcab" stroke={SIDE} strokeWidth={10} strokeLinejoin="round" />
            <polygon points={pts(tri.map(([x, y]) => [x + slide, y] as P))} fill="rgba(123, 97, 255, 0.40)" stroke={VIO} strokeWidth={8} strokeLinejoin="round" />
            {f >= at(scene, 1, 0.55) && f < at(scene, 1, 0.55) + 60 && slide < 25 * K - 2 && <polygon points={pts(tri)} fill="none" stroke={VIO} strokeWidth={4} strokeDasharray="10 10" />}
          </g>
        )}
        {f >= at(scene, 3, 0.35) + 6 && <Circle cx={cc[0]} cy={cc[1]} r={12 * K * ease(f, at(scene, 3, 0.35) + 6, 20)} />}
      </Svg>
      <Label x={S2X + 19.5 * K} y={S2Y - 36} size={56} color={SIDE} start={at(scene, 2, 0.15)}>25</Label>
      <Label x={S2X + 32 * K + 50} y={S2Y + 12 * K} size={60} color={f >= at(scene, 3, 0.35) ? OK : VIO} start={at(scene, 2, 0.55)}>{f >= at(scene, 3, 0.35) ? '24' : '?'}</Label>
      <EqSplit x={1050} y={230} size={56} parts={[[T`15 \times 20 \div 2 =`, at(scene, 0, 0.3)], [T`150`, at(scene, 0, 0.65)]]} />
      <EqSplit x={1050} y={330} size={56} parts={[[T`4 \times 150 =`, at(scene, 0, 0.8)], [T`600`, at(scene, 0, 0.9)]]} />
      <EqSplit x={1050} y={450} size={56} parts={[[T`600 \div 25 =`, at(scene, 3, 0.05)], [T`24`, at(scene, 3, 0.35)]]} />
      <EqSplit x={1050} y={550} size={56} parts={[[T`24 \div 2 = 12`, at(scene, 3, 0.6)]]} lastColor={OK} />
      <Chip x={1050} y={640} start={at(scene, 4, 0.3)} color={VIO} soft size={46}>know the whole area?</Chip>
      <Chip x={1050} y={730} start={at(scene, 4, 0.45)} color={GRN} size={46}>area ÷ side = gap</Chip>
    </>
  );
};

// ---------- common traps ----------
const TX = 560, TY = 470, TK = 14; // true scale, 14 px per inch
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = 20 * TK, b = 15 * TK;
  const L = [at(scene, 0, 0), at(scene, 1, 0), at(scene, 2, 0), at(scene, 3, 0)];
  const stage = f >= L[3] ? 3 : f >= L[2] ? 2 : f >= L[1] ? 1 : 0;
  const R = [12, 15, 20, 10][stage] * TK;
  const sw = at4(TX, TY, 12 * TK, SW), ne = at4(TX, TY, 12 * TK, NE);
  const clip = `url(#rugclip)`;
  const tipTo: P[] = [[TX, TY - b], [TX + a, TY]];
  const gapSegs = [NE, SE, SW, NW].map((u) => [at4(TX, TY, 10 * TK, u), at4(TX, TY, 12 * TK, u)]);
  return (
    <>
      <Svg>
        <defs>
          <clipPath id="rugclip"><polygon points={pts(diamond(TX, TY, a, b))} /></clipPath>
        </defs>
        {stage === 1 || stage === 2 ? (
          <>
            <circle cx={TX} cy={TY} r={R} fill={RT} stroke={RED} strokeWidth={8} />
            <polygon points={pts(diamond(TX, TY, a, b))} fill="#f6dcab" stroke={SIDE} strokeWidth={10} strokeLinejoin="round" />
            <polygon points={pts(diamond(TX, TY, a * 0.9, b * 0.9))} fill="none" stroke="#d9a85c" strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" />
            <circle cx={TX} cy={TY} r={R} fill="none" stroke={RED} strokeWidth={8} strokeDasharray="14 10" clipPath={clip} />
            <line x1={TX} y1={TY} x2={tipTo[stage - 1][0]} y2={tipTo[stage - 1][1]} stroke={RED} strokeWidth={9} strokeLinecap="round" />
          </>
        ) : (
          <>
            <Rug cx={TX} cy={TY} a={a} b={b} />
            <Circle cx={TX} cy={TY} r={R} />
            {stage === 0 && <line x1={sw[0]} y1={sw[1]} x2={ne[0]} y2={ne[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />}
            {stage === 3 && gapSegs.map(([p, q], i) => (
              <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={AMB} strokeWidth={14} strokeLinecap="round" opacity={ease(f, L[3] + 20 + i * 5, 8)} />
            ))}
          </>
        )}
      </Svg>
      <Label x={TX + 30} y={TY - 20} size={56} color={VIO} start={L[0] + 20} end={L[1]}>24</Label>
      <Label x={TX + 58} y={TY - 100} size={56} color={RED} start={L[1] + 12} end={L[2]}>15</Label>
      <Label x={TX + 170} y={TY - 30} size={56} color={RED} start={L[2] + 12} end={L[3]}>20</Label>
      <Chip x={980} y={230} start={at(scene, 0, 0.35)} color={RED} size={46}>E: 24 = the whole gap</Chip>
      <Chip x={980} y={340} start={at(scene, 1, 0.3)} color={RED} size={46}>C: 15 = half of 30</Chip>
      <Chip x={980} y={450} start={at(scene, 2, 0.3)} color={RED} size={46}>D: 20 = half of 40</Chip>
      <Chip x={980} y={560} start={at(scene, 3, 0.45)} color={AMB} size={46}>A: 10 fits, 2 to spare</Chip>
    </>
  );
};

// ---------- variant ----------
// off-scale on purpose (side : radius is about 13 : 5 here): half diagonals 380 and 170, snug circle radius 155
const VX = 560, VY = 490, VA = 380, VB = 170, VR = 155;
const vu: P = [VB / Math.hypot(VA, VB), -VA / Math.hypot(VA, VB)]; // unit vector to the NE touch point (y up is negative)
const VarFig: React.FC<{ rAt?: number; diaAt?: number; diaEnd?: number }> = ({ rAt = INF, diaAt = INF, diaEnd = INF }) => {
  const f = useCurrentFrame();
  const ne = at4(VX, VY, VR, vu);
  const sw = at4(VX, VY, VR, [-vu[0], -vu[1]]);
  const dp = ease(f, diaAt, 24);
  return (
    <Svg>
      <Rug cx={VX} cy={VY} a={VA} b={VB} />
      <Circle cx={VX} cy={VY} r={VR} />
      {f >= rAt && f < diaAt && <line x1={VX} y1={VY} x2={ne[0]} y2={ne[1]} stroke={GRN} strokeWidth={8} strokeLinecap="round" opacity={ease(f, rAt, 10)} />}
      {f >= rAt && f < diaAt && f >= rAt + 12 && <RightAngle p={ne} u={vu} s={24} />}
      {f >= diaAt && f < diaEnd && <line x1={sw[0]} y1={sw[1]} x2={lerp(sw[0], ne[0], dp)} y2={lerp(sw[1], ne[1], dp)} stroke={VIO} strokeWidth={9} strokeLinecap="round" />}
    </Svg>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VarFig rAt={at(scene, 1, 0.2)} />
    <Label x={VX + 228} y={VY - 132} size={56} color={SIDE} start={at(scene, 0, 0.55)}>13</Label>
    <Label x={VX + 48} y={VY - 20} size={56} color={GRN} start={at(scene, 1, 0.3)}>6</Label>
    <Chip x={980} y={300} start={at(scene, 0, 0.6)} color={SIDE} size={50}>sides 13 in.</Chip>
    <Chip x={980} y={410} start={at(scene, 1, 0.3)} color={GRN} size={50}>radius 6 in.</Chip>
    <Chip x={980} y={520} start={at(scene, 1, 0.7)} color={VIO} soft size={50}>rug area = ?</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VarFig rAt={0} />
    <Label x={VX + 228} y={VY - 132} size={56} color={SIDE} start={0}>13</Label>
    <Label x={VX + 48} y={VY - 20} size={56} color={GRN} start={0}>6</Label>
    <Chip x={980} y={300} start={0} color={SIDE} size={50}>sides 13 in.</Chip>
    <Chip x={980} y={410} start={0} color={GRN} size={50}>radius 6 in.</Chip>
    <Chip x={980} y={520} start={0} color={VIO} soft size={50}>rug area = ?</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      <VarFig diaAt={at(scene, 0, 0.35)} />
      <Label x={VX + 62} y={VY + 30} size={60} color={VIO} start={at(scene, 0, 0.7)}>12</Label>
      <Label x={VX + 228} y={VY - 132} size={56} color={SIDE} start={0}>13</Label>
      <Chip x={980} y={240} start={at(scene, 0, 0.7)} color={VIO} soft size={50}>12 = side to side</Chip>
      <EqSplit x={980} y={360} size={64} parts={[[T`13 \times 12`, L1 + 18], [T`= 156`, L2 + 6]]} />
      <Chip x={980} y={480} start={L2 + 10} color={OK} size={64}>156 square inches</Chip>
      <Confetti x={1400} y={520} start={L2 + 10} seed={11} />
      <EqSplit x={980} y={650} size={56} parts={[[T`13 \times 6 = 78`, L3 + 10]]} color={RED} />
      <Chip x={980} y={740} start={L3 + 20} color={RED} soft size={44}>78 used the radius</Chip>
      <Chime start={endOf(scene, 2) - 8} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const sw = at4(TX, TY, 12 * TK, SW), ne = at4(TX, TY, 12 * TK, NE);
  return (
    <>
      <Win to={at(scene, 1, 0.62)}>
        <Svg>
          <Rug cx={TX} cy={TY} a={20 * TK} b={15 * TK} />
          <Circle cx={TX} cy={TY} r={12 * TK} />
          <line x1={sw[0]} y1={sw[1]} x2={ne[0]} y2={ne[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
        </Svg>
        <Chip x={980} y={250} start={at(scene, 0, 0.45)} color={VIO} size={52}>circle = the gap</Chip>
        <Chip x={980} y={400} start={at(scene, 1, 0.1)} color={GRN} soft size={52}>1. area ÷ side = gap</Chip>
        <Chip x={980} y={520} start={at(scene, 1, 0.35)} color={OK} soft size={52}>2. halve the gap</Chip>
      </Win>
      <SignOff start={at(scene, 1, 0.66)} text="See you at the next puzzle!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-grow': Grow,
  'sol1-side': Side,
  'sol1-area': Area,
  answer: Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the rug with 30 and 40 on its diagonals and a dashed circle too big for it. No answer, no side length.
export const Thumb: React.FC = () => {
  const a = 250, b = 188, cx = 330, cy = 300;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Will It', <span key="u" style={{ color: RED }}>Fit?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <svg width={660} height={600} viewBox="0 0 660 600" style={{ position: 'absolute', left: 0, top: 0 }}>
          <polygon points={pts(diamond(cx, cy, a, b))} fill="#f6dcab" stroke={SIDE} strokeWidth={10} strokeLinejoin="round" />
          <polygon points={pts(diamond(cx, cy, a * 0.9, b * 0.9))} fill="none" stroke="#d9a85c" strokeWidth={5} strokeDasharray="4 12" strokeLinecap="round" />
          <line x1={cx - a} y1={cy} x2={cx + a} y2={cy} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          <line x1={cx} y1={cy - b} x2={cx} y2={cy + b} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          <circle cx={cx} cy={cy} r={80} fill="rgba(12,194,129,0.14)" stroke={OK} strokeWidth={9} strokeDasharray="20 14" />
          <text x={cx} y={cy + 28} textAnchor="middle" fontSize={84} fontWeight={900} fill={OK}>?</text>
        </svg>
        <div style={{ position: 'absolute', left: cx + 28, top: cy - 170, fontSize: 80, fontWeight: 900, color: VIO, textShadow: '0 0 8px #fff, 0 0 8px #fff' }}>30</div>
        <div style={{ position: 'absolute', left: cx + 120, top: cy - 92, fontSize: 80, fontWeight: 900, color: VIO, textShadow: '0 0 8px #fff, 0 0 8px #fff' }}>40</div>
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
