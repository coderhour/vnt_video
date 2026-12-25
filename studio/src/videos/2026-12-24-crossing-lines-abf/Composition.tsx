import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-crossing-lines-abf';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const INK = C.ink;
const MET = '#8d9ab3';

type Pt = [number, number];
type Pts = Record<'A' | 'B' | 'C' | 'D' | 'E' | 'F', Pt>;
// Question figure, px, y down. OFF = drawn off scale (heights x 0.88) until the pause ends; ON = to scale.
const OFF: Pts = { A: [260, 780], B: [788, 780], C: [788, 470], D: [260, 470], E: [524, 470], F: [436, 573] };
const ON: Pts = { A: [260, 780], B: [788, 780], C: [788, 428], D: [260, 428], E: [524, 428], F: [436, 545] };
const VAR: Pts = { A: [260, 780], B: [656, 780], C: [656, 428], D: [260, 428], E: [392, 428], F: [359, 516] };
const SY = -40; // the whole figure layer sits 40 px up, so the captions keep the bottom

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pts = (...p: Pt[]) => p.map((q) => q.join(',')).join(' ');

// ---------- svg building blocks (inside <Fig>) ----------
const Seg: React.FC<{ a: Pt; b: Pt; start?: number; end?: number; dur?: number; color?: string; w?: number; dash?: string; op?: number }> = ({ a, b, start = 0, end = INF, dur = 18, color = INK, w = 6, dash, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  return <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={op * (1 - ease(f, end - 7, 7))} />;
};
const Poly: React.FC<{ p: Pt[]; start?: number; end?: number; color: string; op?: number; stroke?: string; w?: number }> = ({ p, start = 0, end = INF, color, op = 0.3, stroke, w = 6 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return <polygon points={pts(...p)} fill={color} fillOpacity={op * o} stroke={stroke ?? 'none'} strokeWidth={w} strokeLinejoin="round" strokeOpacity={o} />;
};
const Txt: React.FC<{ x: number; y: number; start?: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, start = 0, end = INF, size = 52, color = INK, anchor = 'middle', children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>{children}</text>;
};
const Dot: React.FC<{ p: Pt; start?: number; end?: number; color?: string; r?: number }> = ({ p, start = 0, end = INF, color = INK, r = 11 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <circle cx={p[0]} cy={p[1]} r={r * Math.min(1.1, pop(f, start))} fill={color} opacity={1 - ease(f, end - 7, 7)} />;
};
const Ring: React.FC<{ p: Pt; start: number; color?: string }> = ({ p, start, color = AMB }) => {
  const f = useCurrentFrame();
  if (f < start || f > start + 40) return null;
  const k = (f - start) / 40;
  return <circle cx={p[0]} cy={p[1]} r={16 + 40 * k} fill="none" stroke={color} strokeWidth={8} opacity={1 - k} />;
};
/** Angle arc at `v` between the directions to `a` and `b`; n = 1 or 2 strokes. */
const Arc: React.FC<{ v: Pt; a: Pt; b: Pt; start: number; color: string; n?: 1 | 2; end?: number }> = ({ v, a, b, start, color, n = 1, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const ang = (q: Pt) => Math.atan2(q[1] - v[1], q[0] - v[0]);
  const a0 = ang(a);
  let d = ang(b) - a0;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const arc = (r: number) => {
    const s = [v[0] + r * Math.cos(a0), v[1] + r * Math.sin(a0)];
    const e = [v[0] + r * Math.cos(a0 + d), v[1] + r * Math.sin(a0 + d)];
    return `M ${s[0]} ${s[1]} A ${r} ${r} 0 0 ${d > 0 ? 1 : 0} ${e[0]} ${e[1]}`;
  };
  return (
    <g opacity={ease(f, start, 10) * (1 - ease(f, end - 7, 7))} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round">
      <path d={arc(54)} />
      {n === 2 && <path d={arc(72)} />}
    </g>
  );
};
/** Two small chevrons on a segment = "these are parallel". */
const Par: React.FC<{ a: Pt; b: Pt; start: number; color: string }> = ({ a, b, start, color }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const m = mid(a, b);
  return (
    <g opacity={ease(f, start, 10)} stroke={color} strokeWidth={8} strokeLinecap="round" fill="none">
      {[-14, 14].map((o) => <polyline key={o} points={`${m[0] + o - 12},${m[1] - 20} ${m[0] + o + 8},${m[1]} ${m[0] + o - 12},${m[1] + 20}`} />)}
    </g>
  );
};
const Tick: React.FC<{ p: Pt; vertical?: boolean; start: number }> = ({ p, vertical = true, start }) => (
  <Seg a={vertical ? [p[0], p[1] - 18] : [p[0] - 18, p[1]]} b={vertical ? [p[0], p[1] + 18] : [p[0] + 18, p[1]]} start={start} dur={6} w={7} color={MET} />
);

/** The shared base drawing: rectangle, letters, given lengths, AE, BD, F. A start of INF hides a part. */
const Base: React.FC<{
  P: Pts; rect?: number; letters?: number; eLet?: number; ab?: string; ad?: string; dims?: number; ae?: number; bd?: number; f?: number; fLabel?: number; ticks?: number; dim?: number; de?: string; deAt?: number;
}> = ({ P, rect = 0, letters = 0, eLet = INF, ab = '12', ad = '8', dims = INF, ae = INF, bd = INF, f = INF, fLabel, ticks = INF, dim = 1, de, deAt }) => {
  const { A, B, C: Cc, D, E, F } = P;
  return (
    <g opacity={dim}>
      <Seg a={A} b={B} start={rect} w={7} />
      <Seg a={B} b={Cc} start={rect + 6} w={7} />
      <Seg a={Cc} b={D} start={rect + 12} w={7} />
      <Seg a={D} b={A} start={rect + 18} w={7} />
      <Seg a={A} b={E} start={ae} dur={24} w={6} color={VIO} />
      <Seg a={B} b={D} start={bd} dur={24} w={6} color={GRN} />
      <Txt x={A[0] - 46} y={A[1] + 58} start={letters}>A</Txt>
      <Txt x={B[0] + 46} y={B[1] + 58} start={letters}>B</Txt>
      <Txt x={Cc[0] + 46} y={Cc[1] - 14} start={letters}>C</Txt>
      <Txt x={D[0] - 46} y={D[1] - 14} start={letters}>D</Txt>
      <Dot p={E} start={eLet} />
      <Txt x={E[0]} y={E[1] - 24} start={eLet}>E</Txt>
      <Tick p={lerp(D, E, 0.5)} start={ticks} />
      <Tick p={lerp(E, Cc, 0.5)} start={ticks} />
      {de && <Txt x={mid(D, E)[0]} y={D[1] - 22} start={deAt ?? dims} size={48} color={MET}>{de}</Txt>}
      <Dot p={F} start={f} color={RED} r={13} />
      <Txt x={F[0] + 50} y={F[1] + 16} start={fLabel ?? f}>F</Txt>
      <Txt x={mid(A, B)[0]} y={A[1] + 70} start={dims} size={54} color={MET}>{ab}</Txt>
      <Txt x={A[0] - 50} y={mid(A, D)[1] + 18} start={dims} size={54} color={MET}>{ad}</Txt>
    </g>
  );
};

/** The figure layer: one svg, shifted up so the captions keep the bottom; HTML overlays go inside as children. */
const Fig: React.FC<{ dx?: number; dy?: number; children: React.ReactNode; html?: React.ReactNode }> = ({ dx = 0, dy = SY, children, html }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translate(${dx}px, ${dy}px)` }}>
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
    {html}
  </div>
);

// ---------- html building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = INK, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 46, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pop(f, start)})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 50, color = INK, center = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color: string }> = ({ x, y, w, h, start, end = INF, color }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- question card + the five value chips (no letters: A-E name points) ----------
const CHOICES = ['24', '30', '32', '36', '48'];
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; start?: number; mark?: number; text?: React.ReactNode }> = ({ x, y, w, sz, start = 0, mark = INF, text }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {text ?? (
        <>
          Rectangle ABCD has AB = 12 and AD = 8. Point E is the midpoint of CD. Segments AE and BD meet at F.{' '}
          {mark >= INF ? 'What is the area of triangle ABF?' : <Mark on={mark}>What is the area of triangle ABF?</Mark>}
        </>
      )}
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; start?: number; pulses?: number[]; greenAt?: number; w?: number }> = ({ x, y, size, start = 0, pulses = [], greenAt = INF, w }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexWrap: 'wrap', gap: 22, width: w, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        return (
          <div key={c} style={{ background: green ? OK : C.card, color: green ? '#fff' : INK, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 34px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * (green ? Math.min(1.12, pop(f, greenAt)) : 1)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const NotToScale: React.FC<{ x: number; y: number; start: number; end?: number }> = ({ x, y, start, end = INF }) => (
  <Chip x={x} y={y} start={start} end={end} color={MET} soft size={40}>not drawn to scale</Chip>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Fig dx={436}>
      <Base P={OFF} />
      <Seg a={OFF.A} b={OFF.E} start={at(scene, 0, 0.3)} dur={22} color={VIO} />
      <Seg a={OFF.B} b={OFF.D} start={at(scene, 0, 0.45)} dur={22} color={GRN} />
      <Poly p={[OFF.A, OFF.B, OFF.F]} start={at(scene, 0, 0.7)} color={AMB} op={0.45} />
      <Txt x={495} y={735} start={at(scene, 0, 0.75)} size={110} color={INK}>?</Txt>
    </Fig>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const flash = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L(3, 0.1)) / 40)));
  return (
    <>
      <Fig>
        <Base P={OFF} letters={L(1, 0.05)} dims={L(2, 0.35)} eLet={L(2, 0.5)} ticks={L(2, 0.6)} ae={L(2, 0.65)} bd={L(2, 0.75)} f={L(2, 0.9)} />
        {f >= L(3, 0.1) && <polygon points={pts(OFF.A, OFF.B, OFF.F)} fill={AMB} fillOpacity={0.5 * flash} />}
      </Fig>
      <QCard x={900} y={150} w={960} sz={44} start={L(1, 0.05)} mark={L(3, 0.1)} />
      <NotToScale x={900} y={500} start={L(2, 0.3)} />
      <ChoiceRow x={900} y={620} size={56} start={L(1, 0.3)} pulses={[0.1, 0.3, 0.5, 0.7, 0.95].map((t) => L(4, t))} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hf: Pt = [OFF.F[0], OFF.A[1]];
  return (
    <>
      <Fig>
        <Base P={OFF} letters={0} dims={0} eLet={0} ticks={0} ae={0} bd={0} f={0} />
        <Poly p={[OFF.A, OFF.B, OFF.F]} color={AMB} op={0.3} />
        <Seg a={OFF.A} b={OFF.B} start={L(0, 0.2)} color={AMB} w={14} />
        <Seg a={OFF.F} b={hf} start={L(1, 0.3)} dur={20} color={RED} w={7} dash="14 12" />
        <Txt x={hf[0] + 40} y={(OFF.F[1] + hf[1]) / 2 + 16} start={L(1, 0.55)} size={64} color={RED} anchor="start">?</Txt>
      </Fig>
      <Chip x={1000} y={300} start={L(0, 0.35)} color={AMB} size={60}>base = 12</Chip>
      <Chip x={1000} y={460} start={L(1, 0.2)} color={RED} soft size={60}>height = ?</Chip>
      <NotToScale x={1000} y={620} start={L(0, 0.5)} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1240} sz={46} />
    <Fig>
      <Base P={OFF} letters={0} dims={0} eLet={0} ticks={0} ae={0} bd={0} f={0} />
      <Poly p={[OFF.A, OFF.B, OFF.F]} color={AMB} op={0.3} />
    </Fig>
    <ChoiceRow x={880} y={420} size={48} w={480} />
    <NotToScale x={880} y={620} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const FigOn: React.FC<{ children?: React.ReactNode; html?: React.ReactNode }> = ({ children, html }) => (
  <Fig html={html}>
    <Base P={ON} letters={0} dims={0} eLet={0} ticks={0} ae={0} bd={0} f={0} />
    {children}
  </Fig>
);
const Match: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, D, E, F } = ON;
  return (
    <>
      <FigOn>
        <Poly p={[D, E, F]} start={L(0, 0.2)} color={AMB} op={0.4} />
        <Txt x={mid(D, E)[0]} y={D[1] - 56} start={L(1, 0.35)} size={54} color={AMB}>6</Txt>
        <Par a={D} b={E} start={L(1, 0.55)} color={AMB} />
        <Par a={A} b={B} start={L(1, 0.7)} color={AMB} />
        <Poly p={[B, A, F]} start={L(2, 0.1)} color={VIO} op={0.3} />
        <Arc v={D} a={E} b={F} start={L(2, 0.45)} color={AMB} />
        <Arc v={B} a={A} b={F} start={L(2, 0.5)} color={VIO} />
        <Arc v={E} a={D} b={F} start={L(2, 0.65)} color={AMB} n={2} />
        <Arc v={A} a={B} b={F} start={L(2, 0.7)} color={VIO} n={2} />
      </FigOn>
      <Eq x={1000} y={300} start={L(3, 0.2)} tex={T`6 : 12`} size={90} />
      <Chip x={1000} y={470} start={L(3, 0.5)} color={GRN} size={56}>half as wide</Chip>
      <Chip x={1000} y={600} start={L(3, 0.8)} color={VIO} size={56}>half as tall</Chip>
    </>
  );
};

const Height: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, D, E, F } = ON;
  const top: Pt = [F[0], D[1]], bot: Pt = [F[0], A[1]];
  const bx = 850;
  return (
    <>
      <FigOn>
        <Poly p={[D, E, F]} color={AMB} op={0.25} />
        <Poly p={[B, A, F]} color={VIO} op={0.2} />
        <Seg a={top} b={bot} start={L(0, 0.15)} dur={26} color={RED} w={6} dash="14 12" />
        {/* bracket on the right: 1 part above F, 2 parts below */}
        <Seg a={[bx, D[1]]} b={[bx, F[1]]} start={L(0, 0.55)} dur={14} color={AMB} w={9} />
        <Seg a={[bx, F[1]]} b={[bx, A[1]]} start={L(0, 0.75)} dur={14} color={VIO} w={9} />
        <Seg a={[F[0] + 80, F[1]]} b={[bx, F[1]]} start={L(0, 0.6)} dur={14} color={MET} w={4} dash="8 8" />
        <Txt x={bx + 24} y={mid(D, F)[1] + 18} start={L(0, 0.6)} end={L(1, 0.25)} size={46} color={AMB} anchor="start">1 part</Txt>
        <Txt x={bx + 24} y={mid(F, A)[1] + 18} start={L(0, 0.8)} end={L(1, 0.6)} size={46} color={VIO} anchor="start">2 parts</Txt>
        <Txt x={bx + 24} y={mid(D, F)[1] + 18} start={L(1, 0.3)} size={50} color={AMB} anchor="start">8/3</Txt>
        <Txt x={bx + 24} y={mid(F, A)[1] + 18} start={L(1, 0.65)} size={50} color={VIO} anchor="start">16/3</Txt>
      </FigOn>
      <Eq x={1120} y={520} start={L(1, 0.1)} tex={T`3 \text{ parts} = 8`} size={54} />
      <Eq x={1120} y={595} start={L(1, 0.3)} tex={T`1 \text{ part} = \dfrac83`} size={54} color={VIO} />
      <Eq x={1120} y={290} start={L(2, 0.55)} tex={T`\dfrac{16}{3} = 5\dfrac{1}{3}`} size={80} color={VIO} />
      <Label x={1120} y={730} start={L(2, 0.6)} size={46} color={C.muted}>how high F is above AB</Label>
    </>
  );
};

const AreaS: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const { A, B, F } = ON;
  const end = lineEnd(scene, 2);
  const win = L(2, 0.15);
  const hf: Pt = [F[0], A[1]];
  return (
    <>
      <FigOn>
        <Poly p={[A, B, F]} color={VIO} op={0.25} />
        <Seg a={F} b={hf} dur={1} color={RED} w={6} dash="14 12" />
        <Txt x={F[0] + 20} y={(F[1] + hf[1]) / 2 + 16} size={46} color={RED} anchor="start">16/3</Txt>
        <Txt x={590} y={752} start={win} size={76} color={OK}>32</Txt>
      </FigOn>
      <Eq x={900} y={150} start={L(0, 0.3)} tex={T`\dfrac12 \times 12 \times \dfrac{16}{3}`} size={72} />
      <Eq x={900} y={390} start={L(1, 0.2)} tex={T`6 \times \dfrac{16}{3} = \dfrac{96}{3} =`} size={72} />
      <Eq x={1500} y={426} start={win} tex={T`32`} size={80} color={OK} />
      <ChoiceRow x={900} y={650} size={56} greenAt={win} start={L(2, 0)} />
      {f >= end && <Confetti x={1500} y={560} start={end} seed={4} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const { A, B, D, E, F } = ON;
  const H: Pt = (() => { // foot of the perpendicular from A to BD
    const dx = B[0] - D[0], dy = B[1] - D[1];
    const t = ((A[0] - D[0]) * dx + (A[1] - D[1]) * dy) / (dx * dx + dy * dy);
    return [D[0] + t * dx, D[1] + t * dy];
  })();
  const end = lineEnd(scene, 5);
  const flash = (s: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 50)));
  return (
    <>
      <Fig>
        <Base P={ON} letters={0} dims={0} eLet={0} ticks={0} f={0} ae={0} bd={0} />
        <Poly p={[A, B, D]} start={L(0, 0.3)} end={L(1, 0.2)} color={AMB} op={0} stroke={VIO} w={10} />
        <Poly p={[A, B, D]} start={L(1, 0.2)} color={AMB} op={0.18} stroke={VIO} w={8} />
        <Ring p={F} start={L(2, 0.1)} />
        {f >= L(2, 0.4) && f < L(3) && (
          <g>
            <polygon points={pts(D, E, F)} fill={AMB} fillOpacity={0.5 * flash(L(2, 0.4))} />
            <polygon points={pts(B, A, F)} fill={VIO} fillOpacity={0.4 * flash(L(2, 0.4))} />
          </g>
        )}
        {/* BD in three equal parts: DF = 1, FB = 2 */}
        <Tick p={F} vertical={false} start={L(3, 0.1)} />
        <Seg a={D} b={F} start={L(3, 0.15)} dur={10} color={AMB} w={13} />
        <Seg a={F} b={B} start={L(3, 0.35)} dur={14} color={VIO} w={13} />
        <Txt x={318} y={540} start={L(3, 0.2)} size={52} color={AMB}>1</Txt>
        <Txt x={mid(F, B)[0] + 30} y={mid(F, B)[1] - 30} start={L(3, 0.4)} size={52} color={VIO}>2</Txt>
        {/* the shared height from A to BD (dashed, drawn beside AF so the two stay apart) */}
        <Poly p={[A, B, F]} start={L(4, 0.1)} color={VIO} op={0.22} />
        <Seg a={A} b={H} start={L(4, 0.45)} dur={18} color={OK} w={6} dash="12 10" />
        <Rect90 v={H} a={A} b={B} start={L(4, 0.7)} />
                <Dot p={F} color={RED} r={13} />
        <Txt x={F[0] + 50} y={F[1] + 16} size={52}>F</Txt>
      </Fig>
      <Chip x={920} y={520} start={L(4, 0.5)} end={L(5)} color={OK} soft size={46}>same height from A</Chip>
      <Eq x={920} y={140} start={L(1, 0.3)} tex={T`12 \times 8 = 96`} size={62} />
      <Eq x={920} y={225} start={L(1, 0.7)} tex={T`96 \div 2 = 48`} size={62} color={VIO} />
      <Eq x={920} y={320} start={L(3, 0.7)} tex={T`\dfrac{FB}{BD} = \dfrac{2}{3}`} size={60} />
      <Eq x={920} y={540} start={L(5, 0.15)} tex={T`\dfrac{2}{3} \times 48 =`} size={60} />
      <Eq x={1230} y={565} start={L(5, 0.6)} tex={T`32`} size={72} color={OK} />
      {f >= end && <Confetti x={1500} y={500} start={end} seed={6} />}
      <Chime start={end} />
      <Chip x={920} y={725} start={L(6, 0.5)} color={GRN} size={50}>when the height is messy</Chip>
    </>
  );
};
/** A small right-angle box at v between the directions to a and b. */
const Rect90: React.FC<{ v: Pt; a: Pt; b: Pt; start: number }> = ({ v, a, b, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const n = (q: Pt): Pt => { const l = Math.hypot(q[0] - v[0], q[1] - v[1]); return [(q[0] - v[0]) / l, (q[1] - v[1]) / l]; };
  const u = n(a), w = n([v[0] - (b[0] - v[0]), v[1] - (b[1] - v[1])].map((x) => x) as Pt);
  const s = 26;
  const p1: Pt = [v[0] + u[0] * s, v[1] + u[1] * s], p2: Pt = [p1[0] + w[0] * s, p1[1] + w[1] * s], p3: Pt = [v[0] + w[0] * s, v[1] + w[1] * s];
  return <polyline points={pts(p1, p2, p3)} fill="none" stroke={OK} strokeWidth={6} opacity={ease(f, start, 8)} />;
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; end?: number; value: string; children?: React.ReactNode }> = ({ start, end = INF, value, children }) => (
  <>
    <Card x={900} y={150} w={950} h={560} start={start} end={end} color={RED} />
    <Chip x={950} y={180} start={start + 4} end={end} color={RED} size={80}>{value} ✗</Chip>
    {children}
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, D, F } = ON;
  const centre: Pt = [524, 604];
  const f6: Pt = [392, 516];
  const g1: Pt = [260, 545.3], g1b: Pt = [788, 545.3], g2: Pt = [260, 662.7], g2b: Pt = [788, 662.7];
  const h = (p: Pt): Pt => [p[0], A[1]];
  return (
    <>
      <Fig>
        <Base P={ON} letters={0} dims={0} eLet={0} ticks={0} f={0} ae={0} bd={0} />
        {/* 48 */}
        <Poly p={[A, B, D]} start={L(0, 0.2)} end={L(1)} color={RED} op={0.18} stroke={RED} w={8} />
        <Poly p={[A, B, F]} start={L(0, 0.6)} end={L(1)} color={VIO} op={0.35} />
        {/* 24: a false F at the centre */}
        <Poly p={[A, B, centre]} start={L(1, 0.25)} end={L(3)} color={RED} op={0.12} stroke={RED} w={7} />
        <Seg a={centre} b={h(centre)} start={L(1, 0.5)} end={L(3)} color={RED} w={6} dash="12 10" />
        <Dot p={centre} start={L(1, 0.3)} end={L(3)} color={RED} r={14} />
        <Txt x={centre[0] + 28} y={(centre[1] + A[1]) / 2 + 14} start={L(1, 0.6)} end={L(3)} size={52} color={RED} anchor="start">4</Txt>
        <Ring p={F} start={L(2, 0.2)} color={OK} />
        <Seg a={centre} b={F} start={L(2, 0.3)} end={L(3)} dur={16} color={OK} w={7} />
        <Txt x={F[0] + 50} y={F[1] + 16} start={L(2, 0.3)} end={L(3)} size={52}>F</Txt>
        {/* 36: a false F at height 6 */}
        <Poly p={[A, B, f6]} start={L(3, 0.25)} end={L(4, 0.2)} color={RED} op={0.12} stroke={RED} w={7} />
        <Seg a={f6} b={h(f6)} start={L(3, 0.5)} end={L(4, 0.2)} color={RED} w={6} dash="12 10" />
        <Dot p={f6} start={L(3, 0.3)} end={L(4, 0.2)} color={RED} r={14} />
        <Txt x={f6[0] + 28} y={(f6[1] + A[1]) / 2 + 14} start={L(3, 0.6)} end={L(4, 0.2)} size={52} color={RED} anchor="start">6</Txt>
        {/* three equal bands */}
        <Seg a={g1} b={g1b} start={L(4, 0.3)} end={L(5)} dur={14} color={MET} w={4} dash="10 10" />
        <Seg a={g2} b={g2b} start={L(4, 0.4)} end={L(5)} dur={14} color={MET} w={4} dash="10 10" />
        <Txt x={815} anchor="start" y={487 + 18} start={L(4, 0.5)} end={L(5)} size={46} color={AMB}>1</Txt>
        <Txt x={815} anchor="start" y={604 + 18} start={L(4, 0.6)} end={L(5)} size={46} color={VIO}>2</Txt>
        <Txt x={815} anchor="start" y={721 + 18} start={L(4, 0.7)} end={L(5)} size={46} color={VIO}>3</Txt>
        {/* 30: the height rounded down */}
        <Seg a={F} b={h(F)} start={L(5, 0.15)} dur={16} color={RED} w={6} dash="12 10" />
        <Txt x={F[0] + 24} y={(F[1] + A[1]) / 2 + 14} start={L(5, 0.2)} size={50} color={MET} anchor="start">16/3</Txt>
        <Dot p={F} color={RED} r={13} />
        <Txt x={F[0] + 50} y={F[1] + 16} size={52} start={L(0, 0.1)} end={L(2, 0.3)}>F</Txt>
        <Txt x={F[0] + 50} y={F[1] + 16} size={52} start={L(3, 0.1)}>F</Txt>
      </Fig>
      <TrapCard start={L(0, 0.15)} end={L(1)} value="48">
        <Eq x={950} y={330} start={L(0, 0.4)} tex={T`\text{triangle } ABD = 48`} size={64} />
        <Label x={950} y={470} start={L(0, 0.7)} size={46} color={C.muted}>half the rectangle, too big</Label>
      </TrapCard>
      <TrapCard start={L(1, 0.15)} end={L(3)} value="24">
        <Eq x={950} y={330} start={L(1, 0.5)} tex={T`\dfrac12 \times 12 \times 4 = 24`} size={64} />
        <Label x={950} y={500} start={L(2, 0.15)} size={46} color={C.muted}>but F is higher than the center</Label>
      </TrapCard>
      <TrapCard start={L(3, 0.15)} end={L(5)} value="36">
        <Eq x={950} y={330} start={L(3, 0.5)} tex={T`\dfrac12 \times 12 \times 6 = 36`} size={64} />
        <Eq x={950} y={530} start={L(4, 0.3)} tex={T`1 + 2 = 3 \text{ parts, not } 4`} size={58} color={VIO} />
      </TrapCard>
      <TrapCard start={L(5, 0.1)} value="30">
        <Eq x={950} y={330} start={L(5, 0.25)} tex={T`\dfrac{16}{3} = 5\dfrac13 \;\to\; 5`} size={60} />
        <Eq x={950} y={510} start={L(5, 0.6)} tex={T`6 \times 5 = 30`} size={64} color={RED} />
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const VarFig: React.FC<{ rect?: number; letters?: number; dims?: number; eLet?: number; ae?: number; bd?: number; f?: number; children?: React.ReactNode }> = ({ rect = 0, letters = 0, dims = 0, eLet = INF, ae = INF, bd = INF, f = INF, children }) => (
  <Fig>
    <Base P={VAR} rect={rect} letters={letters} dims={dims} ab="9" ad="8" eLet={eLet} ae={ae} bd={bd} f={f} de="3" deAt={eLet} />
    {children}
  </Fig>
);
const Variant: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, F } = VAR;
  return (
    <>
      <VarFig rect={0} letters={L(0, 0.3)} dims={L(0, 0.55)} eLet={L(1, 0.35)} ae={L(1, 0.55)} bd={L(1, 0.7)} f={L(1, 0.9)}>
        <Poly p={[A, B, F]} start={L(2, 0.2)} color={AMB} op={0.4} />
        <Txt x={mid(A, B)[0] + 6} y={A[1] - 24} start={L(2, 0.3)} size={90}>?</Txt>
      </VarFig>
      <Chip x={900} y={180} start={0} color={GRN} size={58}>Your turn!</Chip>
      <Chip x={900} y={340} start={L(0, 0.6)} color={VIO} soft size={52}>9 by 8 rectangle</Chip>
      <Chip x={900} y={470} start={L(1, 0.5)} color={VIO} soft size={52}>E is 3 from D</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={130} w={1240} sz={46} text={<>Rectangle ABCD has AB = 9 and AD = 8. Point E is on CD with DE = 3. Segments AE and BD meet at F. What is the area of triangle ABF?</>} />
    <Fig dy={0}>
      <Base P={VAR} ab="9" ad="8" letters={0} dims={0} eLet={0} ae={0} bd={0} f={0} de="3" />
      <Poly p={[VAR.A, VAR.B, VAR.F]} color={AMB} op={0.3} />
    </Fig>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const { A, B, D, E, F } = VAR;
  const end = lineEnd(scene, 3);
  const bx = 720;
  const top: Pt = [F[0], D[1]], bot: Pt = [F[0], A[1]];
  return (
    <>
      <Fig>
        <Base P={VAR} ab="9" ad="8" letters={0} dims={0} eLet={0} ae={0} bd={0} f={0} de="3" />
        <Poly p={[D, E, F]} start={L(0, 0.25)} color={AMB} op={0.35} />
        <Poly p={[B, A, F]} start={L(0, 0.35)} color={VIO} op={0.22} />
        <Seg a={top} b={bot} start={L(1, 0.2)} dur={20} color={RED} w={6} dash="14 12" />
        <Seg a={[bx, D[1]]} b={[bx, F[1]]} start={L(1, 0.35)} dur={12} color={AMB} w={9} />
        <Seg a={[bx, F[1]]} b={[bx, A[1]]} start={L(1, 0.45)} dur={12} color={VIO} w={9} />
        <Seg a={[F[0] + 80, F[1]]} b={[bx, F[1]]} start={L(1, 0.4)} dur={12} color={MET} w={4} dash="8 8" />
        <Txt x={bx + 24} y={mid(D, F)[1] + 18} start={L(1, 0.4)} size={46} color={AMB} anchor="start">1 part</Txt>
        <Txt x={bx + 24} y={mid(F, A)[1] + 18} start={L(1, 0.5)} size={46} color={VIO} anchor="start">3 parts</Txt>
        <Txt x={F[0] + 70} y={mid(F, A)[1] + 18} start={L(2, 0.25)} size={46} color={RED} anchor="start" end={L(3, 0.1)}>6</Txt>
        <Txt x={430} y={755} start={end - 8} size={80} color={OK}>27</Txt>
      </Fig>
      <Eq x={1000} y={140} start={L(0, 0.55)} tex={T`3 : 9 = \dfrac13`} size={72} />
      <Chip x={1000} y={350} start={L(0, 0.8)} color={AMB} size={50}>1/3 as wide</Chip>
      <Chip x={1400} y={350} start={L(0, 0.9)} color={VIO} size={50}>1/3 as tall</Chip>
      <Eq x={1000} y={450} start={L(1, 0.3)} tex={T`4 \text{ parts} = 8`} size={60} />
      <Eq x={1000} y={530} start={L(1, 0.7)} tex={T`1 \text{ part} = 2`} size={60} color={VIO} />
      <Eq x={1000} y={610} start={L(2, 0.25)} tex={T`3 \times 2 = 6`} size={60} />
      <Eq x={1000} y={700} start={L(2, 0.6)} tex={T`\dfrac12 \times 9 \times 6 =`} size={60} />
      <Eq x={1400} y={710} start={L(3, 0.1)} tex={T`27`} size={80} color={OK} />
      {f >= end && <Confetti x={1560} y={520} start={end} seed={9} />}
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const { A, B, D, E, F } = ON;
  return (
    <>
      <Fig>
        <Base P={ON} letters={0} dims={0} eLet={0} ae={0} bd={0} f={0} />
        <Poly p={[D, E, F]} start={L(0, 0.35)} color={AMB} op={0.4} />
        <Poly p={[B, A, F]} start={L(0, 0.55)} color={VIO} op={0.28} />
      </Fig>
      <Eq x={1000} y={260} start={L(1, 0.2)} tex={T`\text{widths } 6 : 12`} size={70} />
      <Eq x={1000} y={400} start={L(1, 0.65)} tex={T`\text{heights } 1 : 2`} size={70} color={VIO} />
      <SignOff start={L(2, 0.65)} text="Nice work today!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-match': Match,
  'sol1-height': Height,
  'sol1-area': AreaS,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the off-scale rectangle with the two lines, ABF shaded, 12 and 8. No parts, no helper line, no answer.
export const Thumb: React.FC = () => {
  const { A, B, C: Cc, D, E, F } = OFF;
  const t = (x: number, y: number, s: string, c = INK) => <text x={x} y={y} fontSize={54} fontWeight={900} fill={c} textAnchor="middle">{s}</text>;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Two Lines,', <span key="u" style={{ color: RED }}>One Slice?</span>]}>
      <svg width={680} height={500} viewBox="190 400 700 520">
        <polygon points={pts(A, B, F)} fill={AMB} fillOpacity={0.5} />
        <polygon points={pts(A, B, Cc, D)} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        <line x1={A[0]} y1={A[1]} x2={E[0]} y2={E[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
        <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke={GRN} strokeWidth={9} strokeLinecap="round" />
        <circle cx={F[0]} cy={F[1]} r={13} fill={RED} />
        {t(A[0] - 36, A[1] + 50, 'A')}
        {t(B[0] + 40, B[1] + 50, 'B')}
        {t(Cc[0] + 40, Cc[1] - 12, 'C')}
        {t(D[0] - 40, D[1] - 12, 'D')}
        {t(E[0], E[1] - 20, 'E')}
        {t(F[0] + 46, F[1] + 14, 'F')}
        {t(mid(A, B)[0], A[1] + 84, '12', MET)}
        {t(A[0] - 56, mid(A, D)[1] + 18, '8', MET)}
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
