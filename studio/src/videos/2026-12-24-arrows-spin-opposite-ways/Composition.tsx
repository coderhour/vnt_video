import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-arrows-spin-opposite-ways';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = '#7b61ff';
const ORG = '#f59e0b';
const RED = C.red;
const MET = '#8d9ab3';

const rad = (d: number) => (d * Math.PI) / 180;
const P = (a: number, rr: number): [number, number] => [rr * Math.sin(rad(a)), -rr * Math.cos(rad(a))];
const lin = (f: number, a: number, b: number, x0: number, x1: number) => interpolate(f, [a, b], [x0, x1], clamp);

// ---------- the dial: angles are clockwise from the top; A turns +8 deg/s, B turns -10 deg/s ----------
type Arc = { a0: number; a1: number; color: string; rr: number; w?: number; head?: boolean };
const arcPath = (a0: number, a1: number, rr: number) => {
  const [x0, y0] = P(a0, rr);
  const [x1, y1] = P(a1, rr);
  return `M${x0} ${y0} A${rr} ${rr} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${x1} ${y1}`;
};
const Dial: React.FC<{
  cx: number; cy: number; r: number; a?: number; b?: number; arrows?: boolean; curved?: number; pulse?: number;
  ray?: number; rayO?: number; arcs?: Arc[]; dots?: [number, number]; pond?: boolean; grey?: boolean;
  colA?: string; colB?: string;
}> = ({ cx, cy, r, a = 0, b = 0, arrows = true, curved = 1, pulse = 0, ray, rayO = 1, arcs = [], dots, pond = false, grey = false, colA = VIO, colB = ORG }) => {
  const R = r + 90;
  const cA = grey ? MET : colA;
  const cB = grey ? MET : colB;
  const w = Math.max(r * 0.035, 5);
  const Ar = (ang: number, len: number, wd: number, col: string) => {
    const [x, y] = P(ang, len);
    const [hx0, hy0] = P(ang, len - r * 0.16);
    const nx = Math.cos(rad(ang)), ny = Math.sin(rad(ang));
    const hw = Math.max(r * 0.07, 8);
    return (
      <g>
        <line x1={0} y1={0} x2={hx0} y2={hy0} stroke={col} strokeWidth={wd} strokeLinecap="round" />
        <polygon points={`${x},${y} ${hx0 + nx * hw},${hy0 + ny * hw} ${hx0 - nx * hw},${hy0 - ny * hw}`} fill={col} />
      </g>
    );
  };
  const head = (a1: number, rr: number, dir: 1 | -1, col: string) => {
    const [x1, y1] = P(a1, rr);
    const tx = Math.cos(rad(a1)) * dir, ty = Math.sin(rad(a1)) * dir;
    const nx = -ty, ny = tx;
    return <polygon points={`${x1 + tx * 26},${y1 + ty * 26} ${x1 + nx * 16},${y1 + ny * 16} ${x1 - nx * 16},${y1 - ny * 16}`} fill={col} />;
  };
  const pr = 1 + 0.06 * Math.sin(pulse);
  return (
    <svg style={{ position: 'absolute', left: cx - R, top: cy - R, overflow: 'visible' }} width={2 * R} height={2 * R} viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`}>
      <circle r={r} fill={pond ? '#e3effd' : '#fff'} stroke="#cfd4e2" strokeWidth={Math.max(r * 0.04, 3)} />
      {(() => {
        const [x0, y0] = P(0, r * 0.84);
        const [x1, y1] = P(0, r * 1.0);
        return <line x1={x0} y1={y0} x2={x1} y2={y1} stroke="#6b7488" strokeWidth={Math.max(r * 0.04, 4)} strokeLinecap="round" />;
      })()}
      {arcs.map((ar, i) => (
        <path key={i} d={arcPath(ar.a0, ar.a1, ar.rr)} fill="none" stroke={ar.color} strokeWidth={ar.w ?? 12} strokeLinecap="round" strokeOpacity={0.75} />
      ))}
      {ray !== undefined && (() => {
        const [x, y] = P(ray, r * 0.98);
        return <line x1={0} y1={0} x2={x} y2={y} stroke={OK} strokeOpacity={0.55 * rayO} strokeWidth={Math.max(r * 0.09, 10)} strokeLinecap="round" />;
      })()}
      {curved > 0 && !grey && !pond && (
        <g opacity={curved} transform={`scale(${pr})`}>
          <path d={arcPath(25, 80, r + 36)} fill="none" stroke={cA} strokeWidth={10} strokeLinecap="round" />
          {head(80, r + 36, 1, cA)}
          <path d={arcPath(-25, -80, r + 36)} fill="none" stroke={cB} strokeWidth={10} strokeLinecap="round" />
          {head(-80, r + 36, -1, cB)}
        </g>
      )}
      {arrows && (
        <>
          {Ar(a, r * 0.92, w, cA)}
          {Ar(b, r * 0.7, w * 2.1, cB)}
          <circle r={Math.max(r * 0.05, 6)} fill="#333" />
        </>
      )}
      {dots && (
        <>
          <circle cx={P(dots[0], r)[0]} cy={P(dots[0], r)[1]} r={18} fill={VIO} stroke="#fff" strokeWidth={4} />
          <circle cx={P(dots[1], r)[0]} cy={P(dots[1], r)[1]} r={18} fill={ORG} stroke="#fff" strokeWidth={4} />
        </>
      )}
    </svg>
  );
};

// ---------- building blocks (text never under 48 px) ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};
const Badge: React.FC<{ x: number; y: number; value: string; start: number; color?: string }> = ({ x, y, value, start, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;

/** A turn counter: a ring with a little arrow head at its top (n rings drawn in a row). */
const Ring: React.FC<{ x: number; y: number; r: number; color: string; start: number; ccw?: boolean }> = ({ x, y, r, color, start, ccw }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = ease(f, start, 14);
  return (
    <svg style={{ position: 'absolute', left: x - r - 20, top: y - r - 20, overflow: 'visible' }} width={2 * r + 40} height={2 * r + 40} viewBox={`${-r - 20} ${-r - 20} ${2 * r + 40} ${2 * r + 40}`}>
      <path d={arcPath(0, ccw ? -359.9 * p : 359.9 * p, r)} fill="none" stroke={color} strokeWidth={12} strokeLinecap="round" />
      <polygon points={`0,${-r - 14} ${ccw ? -22 : 22},${-r} 0,${-r + 14}`} fill={color} opacity={p} />
    </svg>
  );
};

// ---------- question card and the five choice chips ----------
const CHOICES = ['1', '4', '5', '8', '9'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz = 48, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Two arrows start pointing straight up. {mk(m1, <span style={{ color: VIO }}>Arrow A turns clockwise ↻ once every 45 seconds</span>)}, and {mk(m2, <span style={{ color: '#d97706' }}>arrow B turns counterclockwise ↺ once every 36 seconds</span>)}. {mk(m3, 'After the start, up to and including exactly 3 minutes later')}, how many times do the arrows point in the same direction?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; gap?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, gap = 30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, 0, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: 48, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Dial cx={560} cy={470} r={250} pulse={f / 6} />
      <Chip x={1000} y={400} start={at(scene, 0, 0.35)} color={VIO} size={72}>How often together?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = range(5).map((i) => at(scene, 5, 0.1 + 0.16 * i));
  return (
    <>
      <Dial cx={lin(k, 0, 1, 560, 330)} cy={lin(k, 0, 1, 470, 400)} r={lin(k, 0, 1, 250, 190)} />
      <QCard x={680} y={120} w={1180} sz={44} m1={at(scene, 2, 0.1)} m2={at(scene, 3, 0.1)} m3={at(scene, 4, 0.3)} />
      <ChoiceRow x={330} y={690} size={56} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const xs = (s: number) => 1120 + (s / 180) * 640;
  const open = at(scene, 1, 0.15), full = at(scene, 1, 0.65);
  return (
    <>
      {[90, 230].map((ang, i) => (
        <div key={i} style={{ opacity: ease(f, at(scene, 0, 0.2 + 0.35 * i), 12) }}>
          <Dial cx={260 + 420 * i} cy={430} r={130} a={ang} b={ang} grey curved={0} />
          <Label x={260 + 420 * i} y={610} start={at(scene, 0, 0.2 + 0.35 * i)} size={52} weight={900} color={OK}>same way ✓</Label>
        </div>
      ))}
      <Win from={L2}>
        <div style={{ position: 'absolute', left: 1120, top: 393, width: 640, height: 14, borderRadius: 7, background: '#cfd4e2' }} />
        <div style={{ position: 'absolute', left: xs(0) - 22, top: 378, width: 44, height: 44, borderRadius: 22, background: '#fff', border: `8px solid ${MET}`, boxSizing: 'border-box', opacity: ease(f, open, 8) }} />
        <div style={{ position: 'absolute', left: xs(180) - 24, top: 376, width: 48, height: 48, borderRadius: 24, background: OK, opacity: ease(f, full, 8), transform: `scale(${pop(f, full)})` }} />
      </Win>
      <Label x={xs(0)} y={450} start={open} size={48} color={MET}>start: not counted</Label>
      <Label x={xs(180) - 80} y={450} start={full} size={48} color={OK} weight={900}>3 min: counts</Label>
    </>
  );
};

// ---------- pause ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={44} y={130} />
    <ChoiceRow x={60} y={560} size={52} gap={24} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: speeds ----------
const SolSpeed: SceneComponent = ({ scene }) => {
  const L = (i: number) => at(scene, i);
  return (
    <>
      <Dial cx={330} cy={430} r={200} />
      <Eq x={720} y={170} start={at(scene, 0, 0.5)} tex={T`1 \text{ full circle} = 360^{\circ}`} />
      <Eq x={720} y={330} start={at(scene, 1, 0.45)} tex={T`360 \div 45 = 8^{\circ}\text{ per second}`} color={VIO} />
      <Eq x={720} y={490} start={at(scene, 2, 0.45)} tex={T`360 \div 36 = 10^{\circ}\text{ per second}`} color="#d97706" />
      <Chip x={720} y={640} start={L(1)} end={L(2)} color={VIO} soft size={52}>A ↻ 45 s</Chip>
      <Chip x={720} y={640} start={L(2)} color={ORG} soft size={52}>B ↺ 36 s</Chip>
    </>
  );
};

// ---------- solution 1: meeting ----------
const SolMeet: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const pondEnd = L(2);
  const M = L(1, 0.7);
  const th = 180 * ease(f, 20, M - 20);
  const pond = f < pondEnd;
  const aA = f < L(4) ? 0 : 160 * ease(f, L(4, 0.25), 55);
  const bB = f < L(5) ? 0 : -200 * ease(f, L(5, 0.12), 70);
  const done = f >= L(5, 0.12) + 70;
  const arcs: Arc[] = pond
    ? [{ a0: 0, a1: th, color: VIO, rr: 200, w: 18 }, { a0: 0, a1: -th, color: ORG, rr: 200, w: 18 }]
    : [
        ...(aA > 0 ? [{ a0: 0, a1: aA, color: VIO, rr: 105, w: 14 }] : []),
        ...(bB < 0 ? [{ a0: 0, a1: bB, color: ORG, rr: 130, w: 14 }] : []),
      ];
  return (
    <>
      <Dial cx={330} cy={430} r={200} pond={pond} arrows={!pond} dots={pond ? [th, -th] : undefined} a={aA} b={bB} arcs={arcs} ray={done ? 160 : undefined} rayO={ease(f, L(5, 0.12) + 70, 10)} curved={pond ? 0 : 0.5} />
      <Chip x={330} y={690} center start={0} end={pondEnd} color={MET} soft size={48}>a round pond</Chip>
      <Eq x={720} y={150} start={L(2, 0.5)} tex={T`8 + 10 = 18^{\circ}\text{ per second}`} />
      <Eq x={720} y={265} start={L(3, 0.4)} tex={T`360 \div 18 = 20 \text{ s}`} color={OK} />
      <Eq x={720} y={380} start={L(4, 0.4)} tex={T`8 \times 20 = 160^{\circ}`} color={VIO} />
      <Eq x={720} y={495} start={L(5, 0.15)} tex={T`10 \times 20 = 200^{\circ}`} color="#d97706" />
      <Eq x={720} y={610} start={L(5, 0.55)} tex={T`160 + 200 = 360`} color={OK} />
    </>
  );
};

// ---------- solution 1: count ----------
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X0 = 760, X1 = 1800, Y = 360;
  const px = (s: number) => X0 + (s / 180) * (X1 - X0);
  const tk = range(9).map((k) => L(1, 0.04 + 0.84 * (k / 8)));
  const fired = tk.filter((t) => f >= t).length;
  const ang = fired === 0 ? 0 : (160 * fired) % 360;
  const angB = fired === 0 ? 0 : -(200 * fired);
  const glow = ease(f, L(2), 14);
  const q = L(2, 0.45), nine = L(3, 0.05), end = lineEnd(scene, 3);
  return (
    <>
      <Dial cx={330} cy={430} r={200} a={ang} b={angB} ray={fired ? ang : undefined} rayO={0.9} />
      <Eq x={760} y={150} start={L(0, 0.4)} tex={T`3 \times 60 = 180 \text{ s}`} />
      <div style={{ position: 'absolute', left: X0, top: Y - 8, width: X1 - X0, height: 16, borderRadius: 8, background: '#cfd4e2', opacity: ease(f, L(0, 0.55), 10) }} />
      <Label x={X0} y={Y + 30} start={L(0, 0.55)} size={48} color={MET}>0</Label>
      {tk.map((t, k) => {
        if (f < t) return null;
        const last = k === 8;
        const g = last ? 1 + 0.5 * glow : 1;
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: px(20 * (k + 1)) - 6 * g, top: Y + 40 - 80 * g, width: 12 * g, height: 80 * g, borderRadius: 5, background: OK, opacity: ease(f, t, 6) }} />
            <Label x={px(20 * (k + 1))} y={Y + 50} start={t} size={48} weight={900} color={OK}>{20 * (k + 1)}</Label>
          </div>
        );
      })}
      <Label x={1560} y={505} start={L(2)} size={60} weight={900} color={OK}>3:00 · included</Label>
      <Chip x={1300} y={640} center start={q} end={nine} color={VIO} size={110}>?</Chip>
      <Badge x={1300} y={710} value="9" start={nine} />
      <Chip x={1620} y={620} start={nine} color={OK} size={80}>E ✓</Chip>
      <Confetti x={1300} y={730} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Dial cx={330} cy={400} r={180} />
      <Chip x={330} y={660} center start={L(0, 0.3)} end={L(4)} color={GRN} size={52}>count whole turns</Chip>
      <Eq x={720} y={130} start={L(1, 0.3)} tex={T`180 \div 45 = 4 \text{ turns}`} color={VIO} />
      {range(4).map((k) => <Ring key={k} x={800 + 150 * k} y={300} r={55} color={VIO} start={L(1, 0.55 + 0.1 * k)} />)}
      <Eq x={720} y={390} start={L(2, 0.3)} tex={T`180 \div 36 = 5 \text{ turns}`} color="#d97706" />
      {range(5).map((k) => <Ring key={k} x={800 + 150 * k} y={560} r={55} color={ORG} start={L(2, 0.55 + 0.08 * k)} ccw />)}
      <Eq x={720} y={650} end={L(4)} start={L(3, 0.45)} tex={T`4 + 5 = 9 \text{ circles} = 9 \text{ matches}`} color={OK} size={60} />
      <Chip x={960} y={730} center start={L(4, 0.3)} color={GRN} soft size={52}>pick it when both end on whole turns</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const CX = 700, W = 1160, H = 130, Y0 = 130, GAP = 150;
  const y = (i: number) => Y0 + GAP * i;
  const f = useCurrentFrame();
  const first = L(4, 0.5);
  const ang = f < first ? 0 : 160;
  return (
    <>
      <Dial cx={330} cy={430} r={190} a={ang} b={-ang * 1.25} ray={f >= first ? 160 : undefined} />
      {[0, 1, 2, 3].map((i) => (
        <Card key={i} x={CX} y={y(i)} w={W} h={H} start={[L(0), L(1), L(2), L(3)][i]} />
      ))}
      {/* A: 1 — only the first tick lit */}
      <Label x={CX + 50} y={y(0) + 30} center={false} start={L(0)} size={56} weight={900} color={RED}>A · 1</Label>
      {range(9).map((k) => <div key={k} style={{ position: 'absolute', left: 1000 + 90 * k, top: y(0) + 30, width: 12, height: 70, borderRadius: 5, background: k === 0 ? OK : '#cfd4e2', opacity: f >= L(0, 0.1 + 0.02 * k) ? 1 : 0 }} />)}
      {/* D: 8 — the tick at 180 struck out */}
      <Label x={CX + 50} y={y(1) + 30} center={false} start={L(1)} size={56} weight={900} color={RED}>D · 8</Label>
      {range(9).map((k) => (
        <div key={k} style={{ position: 'absolute', left: 1000 + 90 * k, top: y(1) + 30, width: 12, height: 70, borderRadius: 5, background: k === 8 ? '#cfd4e2' : OK, opacity: f >= L(1, 0.1 + 0.02 * k) ? 1 : 0 }} />
      ))}
      <Label x={1000 + 90 * 8 + 6} y={y(1) + 18} start={L(1, 0.6)} size={90} weight={900} color={RED}>✕</Label>
      {/* B: 4 — violet rings only */}
      <Label x={CX + 50} y={y(2) + 30} center={false} start={L(2)} size={56} weight={900} color={RED}>B · 4</Label>
      {range(4).map((k) => <Ring key={k} x={1050 + 130 * k} y={y(2) + 65} r={38} color={VIO} start={L(2, 0.3 + 0.1 * k)} />)}
      {/* C: 5 — orange rings only */}
      <Label x={CX + 50} y={y(3) + 30} center={false} start={L(3)} size={56} weight={900} color={RED}>C · 5</Label>
      {range(5).map((k) => <Ring key={k} x={1050 + 130 * k} y={y(3) + 65} r={38} color={ORG} start={L(3, 0.3 + 0.08 * k)} ccw />)}
      <Label x={330} y={680} start={first} size={52} weight={900} color={OK}>first match: lower right</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; sz: number; part2: number }> = ({ x, y, w, sz, part2 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <span style={{ color: VIO, whiteSpace: 'nowrap' }}>Arrow C ↻ clockwise: 60 s a turn.</span><br />
      <span style={{ color: '#d97706', whiteSpace: 'nowrap' }}>Arrow D ↺ counterclockwise: 40 s a turn.</span><br />
      Both start straight up.
      <div style={{ opacity: ease(f, part2, 10) }}>After the start, through exactly 4 minutes, <span style={{ whiteSpace: 'nowrap' }}>how many matches?</span></div>
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Dial cx={330} cy={430} r={200} />
    <Chip x={680} y={110} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={680} y={230} w={1160} sz={48} part2={at(scene, 1)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1240} sz={48} part2={0} />
    <Dial cx={680} cy={700} r={95} />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 3);
  return (
    <>
      <Dial cx={330} cy={430} r={200} />
      <Eq x={720} y={130} start={L(0, 0.1)} tex={T`360 \div 60 = 6^{\circ}`} color={VIO} />
      <Eq x={1300} y={130} start={L(0, 0.4)} tex={T`360 \div 40 = 9^{\circ}`} color="#d97706" />
      <Eq x={720} y={226} start={L(0, 0.7)} tex={T`6 + 9 = 15^{\circ}\text{ per second}`} />
      <Eq x={720} y={322} start={L(1, 0.4)} tex={T`360 \div 15 = 24 \text{ s}`} color={OK} />
      <Eq x={720} y={418} start={L(2, 0.1)} tex={T`4 \text{ min} = 240 \text{ s}`} />
      <Eq x={720} y={514} start={L(2, 0.45)} end={L(3)} tex={T`240 \div 24 = \,?`} />
      <Eq x={720} y={514} start={L(3)} tex={T`240 \div 24 = 10`} color={OK} />
      <Badge x={1500} y={470} value="10" start={L(3, 0.05)} />
      <Eq x={720} y={616} start={L(4, 0.33)} tex={T`240 \div 60 = 4`} color={VIO} />
      <Eq x={1300} y={616} start={L(4, 0.58)} tex={T`240 \div 40 = 6`} color="#d97706" />
      <Eq x={720} y={712} start={L(4, 0.78)} tex={T`4 + 6 = 10 \text{ turns}`} color={OK} />
      <Confetti x={1500} y={530} start={end} seed={10} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const p = ease(f, 10, 60);
  return (
    <>
      <Dial cx={480} cy={430} r={210} pond arrows={false} arcs={[{ a0: 0, a1: 180 * p, color: VIO, rr: 210, w: 20 }, { a0: 0, a1: -180 * p, color: ORG, rr: 210, w: 20 }]} />
      <Label x={1230} y={240} start={L(1, 0.1)} end={L(2)} size={64} weight={900} color={VIO}>1 · add the speeds</Label>
      <Label x={1230} y={360} start={L(1, 0.4)} end={L(2)} size={64} weight={900} color={GRN}>2 · count the matches</Label>
      <Label x={1230} y={480} start={L(1, 0.7)} end={L(2)} size={64} weight={900} color="#d97706">3 · check the end</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy spinning!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-speed': SolSpeed,
  'sol1-meet': SolMeet,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the dial with both arrows straight up. No answer, no match ray.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Same Way', <span key="u" style={{ color: RED }}>Again?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <Dial cx={330} cy={320} r={230} />
    </div>
  </ThumbFrame>
);

export type { Scene };
