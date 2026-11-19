import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';

export const SLUG = '2026-11-18-circle-in-grid-squares';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry: maths coords (y up), 80 px per unit, O at (540, 480) ----------
const U = 80;
const OX = 540;
const OY = 480;
const X = (x: number) => OX + U * x;
const Y = (y: number) => OY - U * y;
const IN = C.green;
const CUT = '#f59e0b';
const OUT = '#9ca3af';
const RED = C.red;
const VIO = C.violet;
const GRN = C.primary;

/** Far corner (a, b) of the cell whose lower-left corner is (i, j): a, b >= 1 in the upper-right quarter. */
const farAB = (i: number, j: number): [number, number] => [Math.max(Math.abs(i), Math.abs(i + 1)), Math.max(Math.abs(j), Math.abs(j + 1))];
const sumOf = (i: number, j: number) => {
  const [a, b] = farAB(i, j);
  return a * a + b * b;
};
const isIn = (i: number, j: number, h = 4) => sumOf(i, j) <= h * h;
/** The whole cell is outside the circle (its nearest corner is already outside). */
const isFarOut = (i: number, j: number, h = 4) => {
  const na = i >= 0 ? i : -(i + 1);
  const nb = j >= 0 ? j : -(j + 1);
  return na * na + nb * nb >= h * h;
};
const quarter = (i: number, j: number) => (i >= 0 ? 1 : 0) + (j >= 0 ? 0 : 2); // 0 UL, 1 UR, 2 LL, 3 LR
const isUR = (i: number, j: number) => i >= 0 && j >= 0;

type Fill = [string, number] | null;
const vis = (f: number, s: number, e?: number, d = 12) => ease(f, s, d) * (e === undefined ? 1 : 1 - ease(f, e, 10));
const pulse = (f: number, s: number, dur = 36) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / dur)));
const cellCenter = (i: number, j: number): [number, number] => [X(i) + U / 2, Y(j) - U / 2];

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** The grid + circle (h = half the grid side, in units). Fills go under the lines; children draw on top. */
const Fig: React.FC<{ h?: number; fill?: (i: number, j: number) => Fill; children?: React.ReactNode }> = ({ h = 4, fill, children }) => (
  <Stage>
    {range(2 * h).flatMap((ii) =>
      range(2 * h).map((jj) => {
        const i = ii - h;
        const j = jj - h;
        const fl = fill?.(i, j);
        return fl && fl[1] > 0.005 ? <rect key={`${i},${j}`} x={X(i)} y={Y(j + 1)} width={U} height={U} fill={fl[0]} fillOpacity={fl[1]} /> : null;
      }),
    )}
    {range(2 * h + 1).map((k) => {
      const v = -h + k;
      return (
        <g key={k} stroke="#333333" strokeWidth={1.5} strokeOpacity={0.5}>
          <line x1={X(v)} y1={Y(h)} x2={X(v)} y2={Y(-h)} />
          <line x1={X(-h)} y1={Y(v)} x2={X(h)} y2={Y(v)} />
        </g>
      );
    })}
    <rect x={X(-h)} y={Y(h)} width={2 * h * U} height={2 * h * U} fill="none" stroke="#333333" strokeWidth={3} />
    <circle cx={OX} cy={OY} r={h * U} fill="none" stroke={GRN} strokeWidth={4} />
    {children}
  </Stage>
);

const T: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; o?: number; children: React.ReactNode }> = ({ x, y, size = 48, color = C.ink, weight = 800, anchor = 'middle', o = 1, children }) =>
  o > 0.01 ? (
    <text x={x} y={y} fontSize={size} fontWeight={weight} fill={color} textAnchor={anchor} opacity={o} stroke="#f6f7fb" strokeWidth={7} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  ) : null;

const Ln: React.FC<{ a: [number, number]; b: [number, number]; o?: number; p?: number; color?: string; w?: number; dash?: boolean }> = ({ a, b, o = 1, p = 1, color = VIO, w = 5, dash }) =>
  o > 0.01 && p > 0.001 ? <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '12 10' : undefined} opacity={o} /> : null;

const Dt: React.FC<{ x: number; y: number; color?: string; r?: number; o?: number; s?: number }> = ({ x, y, color = VIO, r = 10, o = 1, s = 1 }) =>
  o > 0.01 && s > 0.01 ? <circle cx={x} cy={y} r={r * s} fill={color} stroke="#fff" strokeWidth={3} opacity={o} /> : null;

const Ring: React.FC<{ x: number; y: number; r: number; o: number; color?: string; w?: number }> = ({ x, y, r, o, color = RED, w = 6 }) =>
  o > 0.01 ? <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} /> : null;

// ---------- html helpers ----------
const Card: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, w, start, end, color, style, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', border: color ? `6px solid ${color}` : undefined, opacity: o, transform: `translateY(${(1 - o) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

const Say: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end, size = 50, color = C.ink, weight = 800, center, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o < 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>{children}</div>;
};

const Tag: React.FC<{ x: number; y: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, start, end, color = VIO, size = 44, children }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o < 0.01) return null;
  return <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{children}</div>;
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** A big outlined button-card: "inside" / "not inside", optionally with a line of maths under the label. */
const SidePill: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color: string; label: string; tex?: string; size?: number }> = ({ x, y, w = 380, start, end, color, label, tex, size = 52 }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, end, 14);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, border: `8px solid ${color}`, borderRadius: 36, padding: '16px 10px', textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
      <div style={{ fontSize: 56, fontWeight: 900, color: color === OUT ? '#6b7280' : color }}>{label}</div>
      {tex && (
        <div style={{ marginTop: 6 }}>
          <Tex tex={tex} size={size} />
        </div>
      )}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; end?: number; value: string; sub?: string; d?: number }> = ({ x, y, start, end, value, sub, d = 240 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {s > 0 && o > 0.01 && (
        <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, opacity: o, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {sub && <div style={{ fontSize: 38, fontWeight: 800, lineHeight: 1 }}>{sub}</div>}
          <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1 }}>{value}</div>
        </div>
      )}
    </>
  );
};

/** Balance scale: tilt > 0 = right side lower (more on the right). */
const Balance: React.FC<{ x: number; y: number; start: number; tilt0?: number; tilt1: number; settle: number }> = ({ x, y, start, tilt0 = 0, tilt1, settle }) => {
  const f = useCurrentFrame();
  const o = vis(f, start, undefined, 14);
  const k = ease(f, settle, 24);
  const ang = ((tilt0 + (tilt1 - tilt0) * k) * Math.PI) / 180;
  const L = 190;
  const ex = Math.cos(ang) * L;
  const ey = Math.sin(ang) * L;
  const pan = (sx: number, color: string) => (
    <g>
      <line x1={sx * ex} y1={sx * ey} x2={sx * ex - 60} y2={sx * ey + 100} stroke={C.ink} strokeWidth={4} />
      <line x1={sx * ex} y1={sx * ey} x2={sx * ex + 60} y2={sx * ey + 100} stroke={C.ink} strokeWidth={4} />
      <path d={`M ${sx * ex - 78} ${sx * ey + 100} L ${sx * ex + 78} ${sx * ey + 100} Q ${sx * ex} ${sx * ey + 150} ${sx * ex - 78} ${sx * ey + 100} Z`} fill={color} fillOpacity={0.5} stroke={C.ink} strokeWidth={4} />
    </g>
  );
  return (
    <svg width={520} height={340} viewBox="-260 -40 520 340" style={{ position: 'absolute', left: x - 260, top: y - 40, opacity: o }}>
      <path d="M 0 0 L -50 200 L 50 200 Z" fill={C.card} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
      <line x1={-ex} y1={-ey} x2={ex} y2={ey} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      {pan(-1, IN)}
      {pan(1, OUT)}
      <circle r={13} fill={C.ink} />
    </svg>
  );
};

const FarIcon: React.FC<{ size?: number }> = ({ size = 110 }) => (
  <svg width={size} height={size} viewBox="0 0 120 120">
    <circle cx={60} cy={60} r={52} fill="none" stroke={GRN} strokeWidth={5} />
    <rect x={60} y={30} width={30} height={30} fill={IN} fillOpacity={0.4} stroke={C.ink} strokeWidth={3} />
    <circle cx={60} cy={60} r={6} fill={C.ink} />
    <circle cx={90} cy={30} r={8} fill={VIO} stroke="#fff" strokeWidth={2} />
  </svg>
);

const CH = [28, 32, 36, 52, 60];
const Chs: React.FC<{ x: number; y: number; start: (i: number) => number; pulseAt?: number }> = ({ x, y, start, pulseAt }) => {
  const f = useCurrentFrame();
  const pl = pulseAt === undefined ? 0 : pulse(f, pulseAt, 30);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, display: 'flex', gap: 14 }}>
      {CH.map((c, i) => {
        const o = ease(f, start(i), 10);
        return (
          <div key={i} style={{ opacity: o, transform: `translateY(${(1 - o) * 20}px) scale(${1 + 0.06 * pl})`, background: C.card, borderRadius: 18, padding: '12px 22px', fontSize: 46, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pl > 0.01 ? `4px solid ${VIO}` : '4px solid transparent' }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const RX = 1000;
const QTEXT = 'A circle is drawn in an 8 by 8 grid of unit squares, touching all four sides of the grid. How many of the 64 small squares lie completely inside the circle?';

/** Pause-card countdown, shrunk so it clears the captions. */
const SmallCountdown: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; x: number; top: number }> = ({ scene, x, top }) => (
  <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.6)', transformOrigin: `${x}px ${top}px` }}>
    <Countdown scene={scene} seconds={5} x={x} y={top + 260} tick={TICK} />
  </div>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  return (
    <Bg>
      <Fig />
      <Card x={RX} y={190} w={360} start={2} style={{ padding: '14px 10px', textAlign: 'center', fontSize: 62, fontWeight: 900 }}>
        64 squares
      </Card>
      <SidePill x={RX} y={430} w={360} start={a(0, 0.4)} color={IN} label="inside" />
      <Say x={1415} y={440} start={a(0, 0.45)} center size={90} color={C.muted} weight={900}>
        ?
      </Say>
      <SidePill x={1470} y={430} w={360} start={a(0, 0.5)} color={OUT} label="not inside" />
      {f < 0 && null}
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const tag = vis(f, 4);
  const touch: [number, number][] = [[OX, Y(4)], [X(4), OY], [OX, Y(-4)], [X(-4), OY]];
  return (
    <Bg>
      <Fig>
        <Ln a={[X(-4), 128]} b={[X(4), 128]} o={tag} color={C.ink} w={4} />
        <Ln a={[X(-4), 118]} b={[X(-4), 138]} o={tag} color={C.ink} w={4} />
        <Ln a={[X(4), 118]} b={[X(4), 138]} o={tag} color={C.ink} w={4} />
        <T x={OX} y={112} size={52} o={tag}>
          8
        </T>
        <Ln a={[188, Y(4)]} b={[188, Y(-4)]} o={tag} color={C.ink} w={4} />
        <Ln a={[178, Y(4)]} b={[198, Y(4)]} o={tag} color={C.ink} w={4} />
        <Ln a={[178, Y(-4)]} b={[198, Y(-4)]} o={tag} color={C.ink} w={4} />
        <T x={142} y={OY + 18} size={52} o={tag}>
          8
        </T>
        {touch.map(([x, y], i) => (
          <Dt key={i} x={x} y={y} r={13} color={RED} s={pop(f, a(1, 0.15 + 0.14 * i))} />
        ))}
      </Fig>
      <Card x={RX} y={130} w={880} start={0} style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.32, padding: '22px 32px' }}>
        A circle is drawn in an 8 by 8 grid of unit squares, <Mark on={a(1, 0.3)}>touching all four sides</Mark> of the grid. How many of the <Mark on={a(2, 0.6)}>64</Mark> small squares lie <Mark on={a(2, 0.3)}>completely inside</Mark> the circle?
      </Card>
      <Chs x={RX} y={470} start={(i) => 6 + 4 * i} pulseAt={a(3, 0.1)} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const c1 = vis(f, a(0, 0.5));
  const c2 = vis(f, a(1, 0.3));
  const dia = vis(f, a(2, 0.3));
  const rad = vis(f, a(2, 0.6));
  return (
    <Bg>
      <Fig fill={(i, j) => (i === 0 && j === 0 ? [IN, 0.4 * c1] : i === 3 && j === 0 ? [CUT, 0.4 * c2] : null)}>
        <Ln a={cellCenter(0, 0)} b={[RX - 8, 560]} o={c1 * 0.8} color={IN} w={3} dash />
        <Ln a={cellCenter(3, 0)} b={[RX - 8, 470]} o={c2 * 0.8} color={CUT} w={3} dash />
        <Ring x={X(4)} y={Y(1)} r={22 + 6 * pulse(f, a(1, 0.5), 30)} o={c2} />
        <Ln a={[X(-4), OY]} b={[X(4), OY]} o={dia} p={ease(f, a(2, 0.3), 20)} color={VIO} w={7} />
        <T x={X(-2.5)} y={OY - 18} size={56} color={VIO} o={dia}>
          8
        </T>
        <Ln a={[OX, OY]} b={[X(4), OY]} o={rad} p={ease(f, a(2, 0.6), 14)} color={RED} w={9} />
        <Dt x={OX} y={OY} r={8} color={C.ink} o={rad} />
        <T x={X(2)} y={OY + 56} size={52} color={RED} o={rad}>
          r = 4
        </T>
      </Fig>
      <Card x={RX} y={150} w={880} start={a(0, 0.05)} style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.3, padding: '18px 30px' }}>
        completely inside: no part pokes out
      </Card>
      <Tag x={RX} y={525} start={a(0, 0.5)} color={IN}>
        in ✓
      </Tag>
      <Tag x={RX} y={440} start={a(1, 0.3)} color={CUT}>
        cut ✗
      </Tag>
      <Eq x={RX} y={640} start={a(2, 0.85)} tex="r = 8 \div 2 = 4" size={64} />
    </Bg>
  );
};

// ---------- pause 1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig />
    <Card x={RX} y={120} w={880} start={0} style={{ fontSize: 42, fontWeight: 600, lineHeight: 1.32, padding: '20px 32px' }}>
      {QTEXT}
    </Card>
    <Chs x={RX} y={400} start={() => 2} />
    <SmallCountdown scene={scene} x={1440} top={520} />
  </Bg>
);

// ---------- solution 1 ----------
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const q = vis(f, a(0, 0.1));
  const dim = 0.62 * q;
  const o1 = vis(f, a(1, 0.1));
  const corners: [number, number][] = [[620, 320], [700, 320], [620, 240], [700, 240]];
  const outline = vis(f, a(2, 0.05));
  const inAt = a(6, 0.55);
  const green = ease(f, inAt, 10);
  const leg = ease(f, a(4, 0.45), 14);
  const leg2 = ease(f, a(4, 0.7), 14);
  const dd = vis(f, a(5, 0.0));
  return (
    <Bg>
      <Fig fill={(i, j) => (i === 1 && j === 2 ? [IN, 0.4 * green] : null)}>
        <rect x={OX} y={Y(4)} width={4 * U} height={4 * U} fill={VIO} fillOpacity={0.1 * q} />
        <Ln a={[OX, Y(4)]} b={[OX, Y(-4)]} o={q * 0.8} color={VIO} w={3} />
        <Ln a={[X(-4), OY]} b={[X(4), OY]} o={q * 0.8} color={VIO} w={3} />
        <rect x={X(-4)} y={Y(4)} width={4 * U} height={8 * U} fill={C.bg} fillOpacity={dim} />
        <rect x={OX} y={OY} width={4 * U} height={4 * U} fill={C.bg} fillOpacity={dim} />
        <rect x={620} y={240} width={80} height={80} fill="none" stroke={VIO} strokeWidth={5} opacity={outline * (1 - green)} />
        {corners.map(([x, y], i) => {
          const far = i === 3;
          const p = ease(f, a(2, 0.15 + 0.1 * i), 12);
          return <Ln key={i} a={[OX, OY]} b={[x, y]} p={p} o={(far ? 1 : 0.6) * (far ? 1 : 1 - 0.6 * ease(f, a(3, 0), 10))} color={far ? VIO : C.muted} w={far ? 7 : 3} />;
        })}
        <Ln a={[OX, OY]} b={[700, OY]} p={leg} dash o={vis(f, a(4, 0.45), a(5, 0.9))} />
        <Ln a={[700, OY]} b={[700, 240]} p={leg2} dash o={vis(f, a(4, 0.7), a(5, 0.9))} />
        <T x={620} y={OY + 56} size={52} color={VIO} o={vis(f, a(4, 0.5), a(5, 0.9))}>
          2
        </T>
        <T x={730} y={372} size={52} color={VIO} anchor="start" o={vis(f, a(4, 0.75), a(5, 0.9))}>
          3
        </T>
        <Ln a={[OX, OY]} b={[700, 240]} o={dd} color={VIO} w={6} />
        <T x={595} y={352} size={52} color={VIO} anchor="end" o={dd}>
          d
        </T>
        <Dt x={OX} y={OY} r={7} color={C.ink} o={o1} />
        <T x={450} y={OY + 56} size={44} color={C.muted} o={o1}>
          center
        </T>
        <Dt x={700} y={240} r={11} color={green > 0.5 ? IN : VIO} o={vis(f, a(4, 0.8))} />
      </Fig>
      <Tag x={RX} y={160} start={a(1, 0.2)} size={46}>
        4 × 4
      </Tag>
      <Card x={RX} y={250} w={880} start={a(2, 0.5)} style={{ fontSize: 44, fontWeight: 800, padding: '14px 28px' }}>
        far corner = <span style={{ color: VIO }}>farthest</span> point
      </Card>
      <Card x={RX} y={370} w={880} start={a(3, 0.2)} color={IN} style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 44, fontWeight: 800, padding: '12px 28px' }}>
        <FarIcon size={96} />
        <span>
          far corner inside <Tex tex="\Rightarrow" size={52} /> whole square inside
        </span>
      </Card>
      <Eq x={RX} y={575} start={a(5, 0.4)} tex="d^2 = 2^2 + 3^2" size={56} />
      <Eq x={RX + 390} y={575} start={a(5, 0.75)} tex="= 4 + 9 = 13" size={56} />
      <Eq x={RX} y={660} start={a(6, 0.05)} tex="r^2 = 4 \times 4 = 16" size={56} />
      <Eq x={RX} y={745} start={a(6, 0.4)} tex="13 < 16" size={60} color={IN} />
      <Tag x={1320} y={755} start={inAt} color={IN} size={44}>
        in ✓
      </Tag>
    </Bg>
  );
};

// ---------- solution 1, counting ----------
const swStart = (a: (i: number, t?: number) => number, aa: number, b: number) => a(1, 0.08 + 0.3 * (b - 1) + 0.055 * (aa - 1));
const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const c0 = a(3, 0.3);
  const qStart = [0, a(3, 0.34), a(3, 0.5), a(3, 0.66)]; // index by copy order: UL, LL, LR
  const copyAt = (i: number, j: number) => {
    const qq = quarter(i, j);
    if (qq === 1) return 0;
    return qq === 0 ? qStart[1] : qq === 2 ? qStart[2] : qStart[3];
  };
  const grey = ease(f, a(4, 0.2), 14);
  const fill = (i: number, j: number): Fill => {
    const inn = isIn(i, j);
    if (isUR(i, j)) {
      const aa = i + 1;
      const b = j + 1;
      if (i === 1 && j === 2) return [IN, 0.4];
      if (b === 3 && aa === 3 && f < a(1, 0)) return [CUT, 0.4 * vis(f, a(0, 0.55))];
      const s = b <= 3 ? swStart(a, aa, b) + 8 : a(2, 0.15 + 0.07 * (aa - 1)) + 8;
      const o = ease(f, s, 10);
      if (inn) return [IN, 0.4 * o];
      if (isFarOut(i, j)) return [OUT, 0.4 * Math.max(o, 0) * (1 - 0) ];
      return [CUT, 0.4 * o * (1 - grey) + 0.4 * grey * 0];
    }
    if (inn) return [IN, 0.4 * ease(f, copyAt(i, j), 12)];
    return null;
  };
  // after the tie, every cell that is not green turns grey
  const fill2 = (i: number, j: number): Fill => {
    const fl = fill(i, j);
    if (isIn(i, j)) return fl;
    if (grey < 0.01) return fl;
    const base = fl ? fl[1] : 0;
    return [OUT, base * (1 - grey) + 0.4 * grey];
  };
  const sweepDots = range(3).flatMap((bb) => range(4).map((aa) => [aa + 1, bb + 1] as [number, number]));
  const topDots = range(4).map((aa) => [aa + 1, 4] as [number, number]);
  const dotAt = (aa: number, b: number) => (b <= 3 ? swStart(a, aa, b) : a(2, 0.15 + 0.07 * (aa - 1)));
  const fade45 = 1 - ease(f, a(4, 0), 10);
  const dim = 0.62 * (1 - ease(f, c0, 12));
  const chips = [[1, 3, a(1, 0.57)], [2, 3, a(1, 0.69)], [3, 2, a(1, 0.81)], [4, 0, a(2, 0.4)]] as [number, number, number][];
  const kk = 1 + (f >= qStart[1] ? 1 : 0) + (f >= qStart[2] ? 1 : 0) + (f >= qStart[3] ? 1 : 0);
  const legO = vis(f, a(0, 0.15), a(1, 0));
  const topFocus = vis(f, a(2, 0.55), a(3, 0));
  return (
    <Bg>
      <Fig fill={fill2}>
        <rect x={OX} y={Y(4)} width={4 * U} height={4 * U} fill={VIO} fillOpacity={0.1 * fade45} />
        <Ln a={[OX, Y(4)]} b={[OX, Y(-4)]} o={0.8 * (1 - ease(f, c0, 12))} color={VIO} w={3} />
        <Ln a={[X(-4), OY]} b={[X(4), OY]} o={0.8 * (1 - ease(f, c0, 12))} color={VIO} w={3} />
        <rect x={X(-4)} y={Y(4)} width={4 * U} height={8 * U} fill={C.bg} fillOpacity={dim} />
        <rect x={OX} y={OY} width={4 * U} height={4 * U} fill={C.bg} fillOpacity={dim} />
        <Dt x={OX} y={OY} r={7} color={C.ink} />
        {/* first example: three across, three up */}
        <Ln a={[OX, OY]} b={[780, OY]} dash o={legO} p={ease(f, a(0, 0.15), 12)} />
        <Ln a={[780, OY]} b={[780, 240]} dash o={legO} p={ease(f, a(0, 0.3), 12)} />
        <T x={660} y={OY + 56} size={52} color={VIO} o={legO}>
          3
        </T>
        <T x={806} y={372} size={52} color={VIO} anchor="start" o={legO}>
          3
        </T>
        <Dt x={780} y={240} r={11} color={RED} o={vis(f, a(0, 0.5), a(1, 0))} />
        {/* sweep */}
        {sweepDots.map(([aa, b]) => {
          const s = dotAt(aa, b);
          const sm = aa * aa + b * b;
          const green = sm <= 16;
          const [cx, cy] = cellCenter(aa - 1, b - 1);
          return (
            <g key={`${aa}${b}`}>
              <Dt x={X(aa)} y={Y(b)} r={8} color={green ? IN : RED} s={pop(f, s)} o={fade45} />
              <T x={cx} y={cy + 24} size={36} color={green ? '#15803d' : RED} o={vis(f, s + 3) * fade45}>
                {sm}
              </T>
            </g>
          );
        })}
        {topDots.map(([aa, b]) => {
          const s = dotAt(aa, b);
          const sm = aa * aa + b * b;
          const [cx, cy] = cellCenter(aa - 1, b - 1);
          return (
            <g key={`t${aa}`}>
              <Dt x={X(aa)} y={Y(b)} r={8} color={RED} s={pop(f, s)} o={fade45} />
              <T x={cx} y={cy + 24} size={36} color={RED} o={vis(f, s + 3) * fade45}>
                {sm}
              </T>
            </g>
          );
        })}
        <Ring x={X(1)} y={Y(4)} r={24 + 6 * pulse(f, a(2, 0.55), 30)} o={topFocus} />
        {chips.map(([b, n, s]) => (
          <g key={b} opacity={vis(f, s) * fade45}>
            <circle cx={915} cy={Y(b) + 40} r={34} fill="#fff" stroke={C.ink} strokeWidth={4} />
            <T x={915} y={Y(b) + 56} size={46}>
              {n}
            </T>
          </g>
        ))}
      </Fig>
      <Eq x={RX} y={250} start={a(0, 0.6)} end={a(1, 0)} tex="3^2 + 3^2 = 9 + 9 = 18 > 16" size={56} />
      <Eq x={RX} y={250} start={a(2, 0.68)} end={a(3, 0)} tex="17 > 16" size={64} color={RED} />
      <Eq x={RX} y={190} start={a(3, 0.0)} end={a(4, 0)} tex="3 + 3 + 2 = 8" size={64} />
      <Say x={RX} y={300} start={a(3, 0.3)} end={a(4, 0)} size={52} color={VIO}>
        quarters ×{kk}
      </Say>
      <Eq x={RX} y={395} start={a(3, 0.6)} end={a(4, 0)} tex="8 \times 4" size={72} color={IN} />
      <Eq x={RX + 225} y={395} start={a(3, 0.86)} end={a(4, 0)} tex="= 32" size={72} color={IN} />
      <Confetti x={1560} y={690} start={a(3, 0.9)} seed={5} />
      <Badge x={1560} y={690} start={a(3, 0.9)} end={a(4, 0)} value="32" sub="Choice B" />
      <SidePill x={RX} y={170} start={a(4, 0.08)} color={IN} label="inside" tex="32" />
      <SidePill x={1420} y={170} w={460} size={48} start={a(4, 0.3)} color={OUT} label="not inside" tex="64 - 32 = 32" />
      <Balance x={1330} y={440} start={a(4, 0.3)} tilt0={7} tilt1={0} settle={a(4, 0.75)} />
      <Say x={1600} y={540} start={a(4, 0.85)} size={110} color={VIO} weight={900}>
        TIE!
      </Say>
    </Bg>
  );
};

// ---------- solution 2: rows ----------
const ROWW = [0, 2, 3, 3, 3, 3, 2, 0];
const ROWN = ROWW.map((w) => 2 * w);
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const rowY = (r: number) => Y(4 - r); // top edge of row r (0 = top)
  const rowFillAt = [Infinity, a(3, 0.5), a(4, 0.5), a(5, 0.5), a(6, 0.15), a(6, 0.3), a(6, 0.45), Infinity];
  const fill = (i: number, j: number): Fill => {
    const r = 3 - j;
    const w = ROWW[r];
    const stripe = r % 2 === 1 ? 0.05 * vis(f, a(0, 0.1)) : 0;
    const hl = (r === 0 && f >= a(1, 0) && f < a(2, 0)) || (r === 1 && f >= a(2, 0) && f < a(4, 0)) || (r === 2 && f >= a(4, 0) && f < a(5, 0)) || (r === 3 && f >= a(5, 0) && f < a(6, 0)) ? 0.1 : 0;
    if (w > 0 && i >= -w && i < w) {
      const o = ease(f, rowFillAt[r] + (i + w) * 0.8, 10);
      if (o > 0) return [IN, 0.4 * o];
    }
    if (hl) return [VIO, hl];
    return stripe ? [C.ink, stripe] : null;
  };
  const brk = (r: number, s: number, e: number, label: string) => {
    const o = vis(f, s, e);
    return (
      <g key={r} opacity={o}>
        <Ln a={[200, OY]} b={[200, rowY(r)]} color={VIO} w={5} />
        <Ln a={[188, OY]} b={[212, OY]} color={VIO} w={5} />
        <Ln a={[188, rowY(r)]} b={[212, rowY(r)]} color={VIO} w={5} />
        <T x={186} y={(OY + rowY(r)) / 2 + 18} size={48} color={VIO} anchor="end">
          {label}
        </T>
      </g>
    );
  };
  const mark = (aa: number, b: number, s: number, e: number, sum: number, green: boolean, across: boolean) => {
    const o = vis(f, s, e);
    const [cx, cy] = cellCenter(aa - 1, b - 1);
    return (
      <g key={`${aa}-${b}`} opacity={o}>
        {across && (
          <>
            <Ln a={[OX, OY]} b={[X(aa), OY]} dash w={4} />
            <Ln a={[X(aa), OY]} b={[X(aa), Y(b)]} dash w={4} />
            <T x={X(aa)} y={OY + 56} size={48} color={VIO}>
              {aa}
            </T>
          </>
        )}
        <Dt x={X(aa)} y={Y(b)} r={9} color={green ? IN : RED} s={pop(f, s)} />
        <T x={cx} y={cy + 24} size={36} color={green ? '#15803d' : RED}>
          {sum}
        </T>
      </g>
    );
  };
  const slot = (r: number, s: number) => {
    const y = 200 + 80 * r;
    const p = pop(f, s);
    return (
      <g key={r}>
        <rect x={900} y={y - 32} width={72} height={64} rx={14} fill="#fff" stroke={C.line} strokeWidth={3} opacity={vis(f, a(0, 0.35))} />
        {p > 0.01 && (
          <text x={936} y={y + 17} fontSize={52} fontWeight={900} textAnchor="middle" fill={ROWN[r] > 0 ? '#15803d' : RED} transform={`translate(936 ${y}) scale(${Math.min(p, 1.15)}) translate(-936 ${-y})`}>
            {ROWN[r]}
          </text>
        )}
      </g>
    );
  };
  const slotAt = [a(1, 0.85), a(3, 0.75), a(4, 0.87), a(5, 0.91), a(6, 0.55), a(6, 0.63), a(6, 0.72), a(6, 0.79)];
  const stair = 'M 380 240 L 700 240 L 700 320 L 780 320 L 780 640 L 700 640 L 700 720 L 380 720 L 380 640 L 300 640 L 300 320 L 380 320 Z';
  const trace = ease(f, a(7, 0.15), 40);
  const mir = vis(f, a(6, 0.05), a(7, 0));
  return (
    <Bg>
      <Fig fill={fill}>
        {brk(0, a(1, 0.1), a(2, 0), '4 up')}
        {brk(1, a(2, 0.15), a(4, 0), '3 up')}
        {brk(2, a(4, 0.1), a(5, 0), '2 up')}
        {brk(3, a(5, 0.1), a(6, 0), '1 up')}
        {mark(1, 4, a(1, 0.45), a(2, 0), 17, false, false)}
        {mark(2, 3, a(3, 0.15), a(4, 0), 13, true, true)}
        {mark(3, 3, a(3, 0.35), a(4, 0), 18, false, true)}
        {mark(3, 2, a(4, 0.2), a(5, 0), 13, true, true)}
        {mark(4, 2, a(4, 0.6), a(5, 0), 20, false, true)}
        {mark(3, 1, a(5, 0.28), a(6, 0), 10, true, true)}
        {mark(4, 1, a(5, 0.56), a(6, 0), 17, false, true)}
        <Ln a={[X(-4), OY]} b={[X(4), OY]} o={mir * 0.9} color={VIO} w={4} dash />
        {range(8).map((r) => slot(r, slotAt[r]))}
        <path d={stair} fill="none" stroke={VIO} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - trace} opacity={trace > 0 ? 1 : 0} />
      </Fig>
      <Eq x={RX + 20} y={190} start={a(1, 0.5)} end={a(2, 0)} tex="1^2 + 4^2 = 17" size={60} color={RED} />
      <Eq x={RX + 20} y={290} start={a(6, 0.8)} tex="0 + 4 + 6 + 6 + 6 + 6 + 4 + 0" size={50} />
      <Eq x={RX + 20} y={390} start={a(6, 0.9)} tex="= 32" size={72} color={IN} />
      <Tag x={RX + 20} y={560} start={a(7, 0.1)} size={46}>
        rows → staircase
      </Tag>
    </Bg>
  );
};

// ---------- traps ----------
const centerIn = (i: number, j: number) => (i + 0.5) ** 2 + (j + 0.5) ** 2 <= 16;
const TCard: React.FC<{ start: number; end?: number; letter: string; value: string; children?: React.ReactNode }> = ({ start, end, letter, value, children }) => (
  <Card x={RX} y={150} w={880} start={start} end={end} color={RED} style={{ padding: '18px 30px' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <span style={{ fontSize: 58, fontWeight: 900, color: RED }}>{letter}</span>
      <span style={{ fontSize: 72, fontWeight: 900 }}>{value}</span>
      <span style={{ fontSize: 60, fontWeight: 900, color: RED }}>✗</span>
    </div>
    {children}
  </Card>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const m = f < a(1, 0) ? 'A' : f < a(3, 0) ? 'C' : f < a(4, 0) ? 'D' : f < a(5, 0) ? 'E' : 'H';
  const qOrder = [1, 0, 2, 3]; // UR, UL, LL, LR
  const flash = vis(f, a(2, 0.05)) * (0.6 + 0.4 * Math.sin(f / 4));
  const fill = (i: number, j: number): Fill => {
    const inn = isIn(i, j);
    if (m === 'A') {
      if (inn) return [IN, 0.15];
      if (isFarOut(i, j)) return null;
      return [CUT, 0.4 * ease(f, a(0, 0.12 + 0.17 * qOrder.indexOf(quarter(i, j))), 10)];
    }
    if (m === 'C') {
      const corner = (i === -3 || i === 2) && (j === -3 || j === 2);
      if (corner && f >= a(2, 0.05)) return [RED, 0.55 * flash];
      return inn ? [IN, 0.15] : null;
    }
    if (m === 'D') {
      if (inn) return [IN, 0.4];
      if (centerIn(i, j)) return [CUT, 0.4 * ease(f, a(3, 0.3), 12)];
      return null;
    }
    if (m === 'E') {
      if (inn) return [IN, 0.4];
      if (isFarOut(i, j)) return [OUT, 0.5];
      return [CUT, 0.4];
    }
    return inn ? [IN, 0.4] : null;
  };
  const cornersGrid: [number, number][] = [[3, 3], [-4, 3], [-4, -4], [3, -4]]; // grid corner cells (i, j)
  return (
    <Bg>
      <Fig fill={fill}>
        {m === 'A' &&
          qOrder.map((qq, k) => {
            const [ci, cj] = cornersGrid[qq === 1 ? 0 : qq === 0 ? 1 : qq === 2 ? 2 : 3];
            const cx = X(ci > 0 ? 4 : -4) + (ci > 0 ? 46 : -46);
            const cy = Y(cj > 0 ? 4 : -4) + (cj > 0 ? 40 : -40);
            const s = a(0, 0.28 + 0.17 * k);
            return (
              <g key={k} opacity={vis(f, s)}>
                <circle cx={cx} cy={cy} r={34} fill="#fff" stroke={C.ink} strokeWidth={4} />
                <T x={cx} y={cy + 16} size={46}>
                  7
                </T>
              </g>
            );
          })}
        {m === 'C' && <rect x={300} y={240} width={480} height={480} fill="none" stroke={RED} strokeWidth={8} opacity={vis(f, a(1, 0.3))} />}
        {m === 'D' &&
          range(8).flatMap((ii) =>
            range(8).map((jj) => {
              const i = ii - 4;
              const j = jj - 4;
              if (!centerIn(i, j)) return null;
              const [cx, cy] = cellCenter(i, j);
              return <circle key={`${i},${j}`} cx={cx} cy={cy} r={8} fill={GRN} opacity={vis(f, a(3, 0.1 + 0.002 * (ii + jj * 8)))} />;
            }),
          )}
        {m === 'D' && (
          <>
            <Dt x={X(4)} y={Y(1)} r={12} color={RED} o={vis(f, a(3, 0.55))} />
            <Ring x={820} y={440} r={20 + 5 * pulse(f, a(3, 0.55), 30)} o={vis(f, a(3, 0.55))} color={VIO} />
          </>
        )}
      </Fig>
      <TCard start={a(0, 0.05)} end={a(1, 0)} letter="A" value="28">
        <div style={{ marginTop: 12 }}>
          <Tex tex={`7 \\times 4 = 28`} size={62} />
        </div>
        <div style={{ marginTop: 8, fontSize: 40, fontWeight: 700, color: C.muted }}>cut through, so they poke out</div>
      </TCard>
      <TCard start={a(1, 0.05)} end={a(3, 0)} letter="C" value="36">
        <div style={{ marginTop: 12, opacity: vis(f, a(1, 0.45)) }}>
          <Tex tex={`6 \\times 6 = 36`} size={62} />
        </div>
        <div style={{ marginTop: 8, opacity: vis(f, a(2, 0.5)) }}>
          <Tex tex={`3^2 + 3^2 = 18 > 16`} size={56} color={RED} />
        </div>
      </TCard>
      <TCard start={a(3, 0.05)} end={a(4, 0)} letter="D" value="52">
        <div style={{ marginTop: 10, fontSize: 40, fontWeight: 700, color: C.muted }}>every square whose center is inside</div>
        <div style={{ marginTop: 8, fontSize: 44, fontWeight: 800, opacity: vis(f, a(3, 0.6)) }}>
          <span style={{ color: '#15803d' }}>center in ✓</span>, <span style={{ color: RED }}>corner out ✗</span>
        </div>
      </TCard>
      <TCard start={a(4, 0.05)} end={a(5, 0)} letter="E" value="60">
        <div style={{ marginTop: 12, opacity: vis(f, a(4, 0.65)) }}>
          <Tex tex={`64 - 4 = 60`} size={62} />
        </div>
        <div style={{ marginTop: 8, fontSize: 40, fontWeight: 700, color: C.muted }}>any part inside counts</div>
      </TCard>
      <Card x={RX} y={150} w={880} start={a(5, 0.2)} color={IN} style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '22px 30px', fontSize: 52, fontWeight: 900, lineHeight: 1.2 }}>
        <FarIcon size={130} />
        <span>
          Completely inside? Test the <span style={{ color: VIO }}>far corner</span>.
        </span>
      </Card>
    </Bg>
  );
};

// ---------- variant: 6 by 6 ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const o = vis(f, a(0, 0.5));
  return (
    <Bg>
      <Fig h={3}>
        <Ln a={[X(-3), 205]} b={[X(3), 205]} o={o} color={C.ink} w={4} />
        <Ln a={[X(-3), 195]} b={[X(-3), 215]} o={o} color={C.ink} w={4} />
        <Ln a={[X(3), 195]} b={[X(3), 215]} o={o} color={C.ink} w={4} />
        <T x={OX} y={190} size={52} o={o}>
          6
        </T>
      </Fig>
      <Tag x={RX} y={170} start={a(0, 0.5)} size={52}>
        6 × 6
      </Tag>
      <Card x={RX} y={290} w={880} start={a(1, 0.05)} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.3, padding: '20px 30px' }}>
        How many of the 36 squares are completely inside? Tie again?
      </Card>
      <SidePill x={RX} y={560} start={a(1, 0.5)} color={IN} label="inside" />
      <SidePill x={1500} y={560} w={360} start={a(1, 0.6)} color={OUT} label="not inside" />
      <Say x={1415} y={565} start={a(1, 0.7)} center size={80} color={C.muted} weight={900}>
        ?
      </Say>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Fig h={3} />
    <Card x={RX} y={170} w={880} start={0} style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.3, padding: '20px 30px' }}>
      How many of the 36 squares are completely inside? Tie again?
    </Card>
    <SmallCountdown scene={scene} x={1440} top={420} />
  </Bg>
);

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const h = 3;
  const q = vis(f, a(1, 0.0));
  const inA = a(1, 0.9);
  const cutA = a(2, 0.5);
  const cuts: [number, number][] = [[1, 3], [2, 3], [3, 1], [3, 2], [3, 3]];
  const copyAt = [0, a(3, 0.3), a(3, 0.45), a(3, 0.6)];
  const fill = (i: number, j: number): Fill => {
    const inn = isIn(i, j, h);
    if (isUR(i, j)) {
      const aa = i + 1;
      const b = j + 1;
      if (aa === 2 && b === 2 && f < a(2, 0)) return [IN, 0.4 * ease(f, inA, 10)];
      if (cuts.some(([x, y]) => x === aa && y === b)) return [CUT, 0.4 * ease(f, cutA, 12)];
      if (inn) return [IN, 0.4 * ease(f, a(2, 0.7), 12)];
      return null;
    }
    if (inn) return [IN, 0.4 * ease(f, copyAt[quarter(i, j) === 0 ? 1 : quarter(i, j) === 2 ? 2 : 3], 12)];
    return null;
  };
  const gone = 1 - ease(f, a(3, 0.25), 12);
  const bad = vis(f, a(2, 0.15), a(3, 0));
  const tie = ease(f, a(4, 0.5), 14);
  return (
    <Bg>
      <Fig h={3} fill={fill}>
        <rect x={OX} y={Y(3)} width={3 * U} height={3 * U} fill={VIO} fillOpacity={0.1 * q * gone} />
        <Ln a={[OX, OY]} b={[X(3), OY]} o={vis(f, a(0, 0.3), a(1, 0))} color={RED} w={9} />
        <Dt x={OX} y={OY} r={8} color={C.ink} />
        <T x={X(1.5)} y={OY + 56} size={52} color={RED} o={vis(f, a(0, 0.35), a(1, 0))}>
          r = 3
        </T>
        {/* far corner (2, 2) */}
        <Ln a={[OX, OY]} b={[X(2), OY]} dash o={vis(f, a(1, 0.15), a(2, 0))} />
        <Ln a={[X(2), OY]} b={[X(2), Y(2)]} dash o={vis(f, a(1, 0.3), a(2, 0))} />
        <T x={X(1)} y={OY + 56} size={52} color={VIO} o={vis(f, a(1, 0.2), a(2, 0))}>
          2
        </T>
        <T x={X(2) + 24} y={Y(1) + 18} size={52} color={VIO} anchor="start" o={vis(f, a(1, 0.35), a(2, 0))}>
          2
        </T>
        <Dt x={X(2)} y={Y(2)} r={11} color={f >= inA ? IN : VIO} o={vis(f, a(1, 0.3), a(2, 0))} />
        {/* far corner (1, 3) */}
        <Ln a={[OX, OY]} b={[X(1), OY]} dash o={bad} />
        <Ln a={[X(1), OY]} b={[X(1), Y(3)]} dash o={bad} />
        <T x={X(0.5)} y={OY + 56} size={52} color={VIO} o={bad}>
          1
        </T>
        <T x={X(1) + 24} y={Y(1.5) + 18} size={52} color={VIO} anchor="start" o={bad}>
          3
        </T>
        <Dt x={X(1)} y={Y(3)} r={11} color={RED} o={bad} />
        {cuts.map(([aa, b]) => {
          const [cx, cy] = cellCenter(aa - 1, b - 1);
          return (
            <T key={`${aa}${b}`} x={cx} y={cy + 14} size={32} color="#b45309" o={vis(f, cutA + 4) * (1 - ease(f, a(3, 0.25), 10))}>
              out
            </T>
          );
        })}
      </Fig>
      <Eq x={RX} y={170} start={a(0, 0.5)} tex="r^2 = 3^2 = 9" size={60} />
      <Eq x={RX} y={270} start={a(1, 0.6)} end={a(2, 0)} tex="2^2 + 2^2 = 4 + 4 = 8 < 9" size={56} color={IN} />
      <Eq x={RX} y={270} start={a(2, 0.35)} end={a(3, 0)} tex="1^2 + 3^2 = 1 + 9 = 10 > 9" size={56} color={RED} />
      <Tag x={RX} y={375} start={a(2, 0.75)} end={a(3, 0)} size={48} color={IN}>
        2 × 2
      </Tag>
      <Eq x={RX} y={270} start={a(3, 0.05)} end={a(4, 0)} tex="2 \times 2 = 4" size={64} />
      <Eq x={RX} y={375} start={a(3, 0.5)} end={a(4, 0)} tex="4 \times 4" size={72} color={IN} />
      <Eq x={RX + 225} y={375} start={a(3, 0.9)} end={a(4, 0)} tex="= 16" size={72} color={IN} />
      <Confetti x={1560} y={660} start={a(3, 0.93)} seed={9} />
      <Badge x={1560} y={660} start={a(3, 0.93)} end={a(4, 0)} value="16" />
      <SidePill x={RX} y={170} start={a(4, 0.1)} color={IN} label="inside" tex="16" />
      <SidePill x={1420} y={170} w={460} size={48} start={a(4, 0.45)} color={OUT} label="not inside" tex="36 - 16 = 20" />
      <Balance x={1330} y={440} start={a(4, 0.3)} tilt0={0} tilt1={9} settle={a(4, 0.5)} />
      <Tag x={1620} y={560} start={a(4, 0.6)} size={56} color={VIO}>
        no tie
      </Tag>
      {tie < 0 && null}
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const g = ease(f, a(1, 0.0), 14);
  const fill = (i: number, j: number): Fill => (isUR(i, j) && isIn(i, j) ? [IN, 0.4 * g] : null);
  return (
    <Bg>
      <Fig fill={fill}>
        <T x={X(-2)} y={Y(2) + 28} size={84} color={C.ink} o={g}>
          ×4
        </T>
      </Fig>
      <Card x={RX} y={160} w={880} start={a(0, 0.25)} color={IN} style={{ display: 'flex', alignItems: 'center', gap: 28, padding: '22px 30px', fontSize: 46, fontWeight: 800, lineHeight: 1.25 }}>
        <FarIcon size={130} />
        <span>
          Completely inside: the <span style={{ color: VIO }}>farthest corner</span> is inside
        </span>
      </Card>
      <Card x={RX} y={460} w={880} start={a(1, 0.3)} color={VIO} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.25, padding: '22px 30px' }}>
        Matching parts: count one, multiply
      </Card>
      <SignOff start={a(2, 0.1)} text="Go draw a circle!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: the plain grid and circle, no counts ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Inside</span>, <span key="b" style={{ color: GRN }}>or Not?</span>]}>
    <svg viewBox="196 136 688 688" style={{ width: '100%', height: '100%' }}>
      {range(9).map((k) => (
        <g key={k} stroke="#333333" strokeWidth={3} strokeOpacity={0.45}>
          <line x1={X(-4 + k)} y1={Y(4)} x2={X(-4 + k)} y2={Y(-4)} />
          <line x1={X(-4)} y1={Y(-4 + k)} x2={X(4)} y2={Y(-4 + k)} />
        </g>
      ))}
      <rect x={X(-4)} y={Y(4)} width={640} height={640} fill="none" stroke="#333333" strokeWidth={7} />
      <circle cx={OX} cy={OY} r={320} fill="none" stroke={GRN} strokeWidth={11} />
      <circle cx={OX} cy={OY} r={62} fill="#fff" stroke={VIO} strokeWidth={7} />
      <text x={OX} y={OY + 38} fontSize={100} fontWeight={900} textAnchor="middle" fill={VIO}>
        ?
      </text>
    </svg>
  </ThumbFrame>
);
