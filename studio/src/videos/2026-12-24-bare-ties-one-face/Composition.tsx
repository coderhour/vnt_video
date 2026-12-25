import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark, Text } from '../../lib/ui';

export const SLUG = '2026-12-24-bare-ties-one-face';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const RED = C.red;
const GRN = C.green;
const VIO = '#7b61ff'; // bare cubes
const AMB = '#f59e0b'; // one-face cubes
const PAINT = '#3b82f6';
const INF = 1e9;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const S3 = 0.866;

// ---------- isometric boxes ----------
type Fl = { T: string; L: string; R: string };
const BLUE: Fl = { T: '#6aa6fa', L: PAINT, R: '#2d6be0' };
const VF: Fl = { T: '#a393ff', L: VIO, R: '#6247e6' };
const AF: Fl = { T: '#fbbf24', L: AMB, R: '#d98206' };
const WOOD: Fl = { T: '#f9f2e2', L: '#efe4cc', R: '#e0d3b4' };
const ONE: Fl = { T: '#f9f2e2', L: '#efe4cc', R: '#2d6be0' };
type P3 = (x: number, y: number, z: number) => [number, number];
const mkP = (ox: number, oy: number, u: number, n: number): P3 => (x, y, z) => [ox + (x - y) * u * S3, oy + (x + y - n) * u * 0.5 - (z - n / 2) * u];
const pts = (p: [number, number][]) => p.map((q) => q.join(',')).join(' ');

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080} viewBox="0 0 1920 1080">
    {children}
  </svg>
);

const Bx: React.FC<{ P: P3; x: [number, number]; y: [number, number]; z: [number, number]; fill: Fl; stroke?: string; sw?: number; o?: number }> = ({ P, x, y, z, fill, stroke = '#1d4ed8', sw = 3, o = 1 }) => {
  if (o <= 0) return null;
  const [x0, x1] = x, [y0, y1] = y, [z0, z1] = z;
  const faces: [string, [number, number][]][] = [
    [fill.T, [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)]],
    [fill.L, [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)]],
    [fill.R, [P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1)]],
  ];
  return (
    <g opacity={o}>
      {faces.map(([c, p], i) => (
        <polygon key={i} points={pts(p)} fill={c} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />
      ))}
    </g>
  );
};

const hex = (P: P3, a: number, b: number): [number, number][] => [P(a, a, b), P(b, a, b), P(b, a, a), P(b, b, a), P(a, b, a), P(a, b, b)];

/** One unit cube. */
const Die: React.FC<{ ox: number; oy: number; u: number; fill: Fl; stroke?: string; o?: number }> = ({ ox, oy, u, fill, stroke = '#8a7f68', o = 1 }) => (
  <Bx P={mkP(ox, oy, u, 1)} x={[0, 1]} y={[0, 1]} z={[0, 1]} fill={fill} stroke={stroke} sw={3} o={o} />
);

const Painted: React.FC<{ ox: number; oy: number; u: number; n?: number; o?: number }> = ({ ox, oy, u, n = 8, o = 1 }) => (
  <Svg>
    <Bx P={mkP(ox, oy, u, n)} x={[0, n]} y={[0, n]} z={[0, n]} fill={BLUE} sw={4} o={o} />
  </Svg>
);

// ---------- small UI ----------
const Fade: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Chip: React.FC<{ x: number; y: number; color?: string; fill?: string; size?: number; center?: boolean; style?: React.CSSProperties; children: React.ReactNode }> = ({ x, y, color = C.ink, fill = C.card, size = 48, center, style, children }) => (
  <div style={{ position: 'absolute', left: center ? x - 900 : x, top: y, width: center ? 1800 : undefined, display: center ? 'flex' : undefined, justifyContent: 'center', pointerEvents: 'none' }}>
    <div style={{ background: fill, border: `5px solid ${color === C.ink ? C.line : color}`, color, borderRadius: 22, padding: '8px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', ...style }}>
      {children}
    </div>
  </div>
);

const Mk: React.FC<{ ok: boolean; size?: number }> = ({ ok, size = 48 }) => (
  <svg width={size} height={size} viewBox="0 0 54 54" style={{ verticalAlign: 'middle' }}>
    <circle cx={27} cy={27} r={27} fill={ok ? GRN : RED} />
    {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
  </svg>
);

const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; center?: boolean }> = ({ x, y, tex, start, size = 64, color = C.ink, center }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={fadeUp(f, start)}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

/** A row that grows: each step replaces the previous one. */
const Build: React.FC<{ x: number; y: number; size?: number; color?: string; steps: { tex: string; at: number }[] }> = ({ x, y, size = 80, color = C.ink, steps }) => {
  const f = useCurrentFrame();
  const cur = [...steps].reverse().find((s) => f >= s.at);
  if (!cur) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...(steps.indexOf(cur) === 0 ? fadeUp(f, cur.at, 10) : {}) }}>
      <Tex tex={cur.tex} size={size} color={color} />
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 9, borderRadius: 5, background: RED }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; size?: number; children: React.ReactNode }> = ({ x, y, w, size = 46, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '20px 40px', fontSize: size, fontWeight: 600, lineHeight: 1.32, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, 0, 8) }}>
      {children}
    </div>
  );
};

const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; m1?: number; m2?: number; m3?: number }> = ({ x = 900, y = 150, w = 920, size = 44, m1 = INF, m2 = INF, m3 = INF }) => (
  <Card x={x} y={y} w={w} size={size}>
    {mk(m1, 'A cube is painted on all six faces and then cut into equal unit cubes.')}{' '}
    {mk(m2, 'The number of unit cubes with no paint equals the number with exactly one painted face.')}{' '}
    {mk(m3, 'How many unit cubes are there in all?')}
  </Card>
);
const VCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; m1?: number; m2?: number }> = ({ x = 900, y = 150, w = 920, size = 44, m1 = INF, m2 = INF }) => (
  <Card x={x} y={y} w={w} size={size}>
    {mk(m1, 'In another painted cube, there are twice as many bare cubes as one-face cubes.')}{' '}
    {mk(m2, 'There are some of each kind. How many unit cubes are there in all?')}
  </Card>
);

const CHOICES = ['64', '125', '216', '343', '512'];
const ChoiceRow: React.FC<{ y: number; start?: number; pulses?: number[]; hi?: number; hiAt?: number; end?: number }> = ({ y, start = 0, pulses = [], hi = -1, hiAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: 0, width: 1920, top: y, display: 'flex', justifyContent: 'center', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const g = i === hi && f >= hiAt;
        return (
          <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 8, background: g ? GRN : C.card, color: g ? '#fff' : C.ink, border: `4px solid ${g ? GRN : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${1 + 0.1 * p})` }}>
            <span style={{ color: g ? '#fff' : C.muted, fontSize: 40, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
            {g && <span style={{ fontSize: 52 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

const TrapCard: React.FC<{ x: number; y: number; letter: string; value: string; start: number; strike?: number }> = ({ x, y, letter, value, start, strike = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 420, boxSizing: 'border-box', background: C.card, border: `6px solid ${RED}`, borderRadius: 26, padding: '12px 28px', display: 'flex', alignItems: 'center', gap: 22, fontSize: 64, fontWeight: 900, boxShadow: '0 8px 30px rgba(239,67,67,0.16)', ...fadeUp(f, start) }}>
      <span style={{ color: C.muted, fontSize: 44 }}>{letter}</span>
      <span style={{ color: RED }}>{value}</span>
      <span style={{ marginLeft: 'auto' }}>
        <Mk ok={false} size={58} />
      </span>
      {f >= strike && <Strike x={14} y={46} w={392} start={strike} />}
    </div>
  );
};

/** A row of unit cells along one edge: 'b' paint, 'v' bare inside, 'g' missing (dashed). */
const Strip: React.FC<{ x: number; y: number; cell?: number; cells: ('b' | 'v' | 'g')[]; starts: number[] }> = ({ x, y, cell = 64, cells, starts }) => {
  const f = useCurrentFrame();
  return (
    <>
      {cells.map((k, i) => {
        const o = ease(f, starts[i], 8);
        if (o <= 0) return null;
        const col = k === 'b' ? PAINT : k === 'v' ? VIO : '#9ca3af';
        return <div key={i} style={{ position: 'absolute', left: x + i * (cell + 4), top: y, width: cell, height: cell, boxSizing: 'border-box', borderRadius: 10, background: k === 'g' ? 'transparent' : col, border: k === 'g' ? `5px dashed ${col}` : `4px solid ${k === 'b' ? '#1d4ed8' : '#4c33c4'}`, opacity: o }} />;
      })}
    </>
  );
};

const Pair: React.FC<{ x: number; y: number; size?: number; start: number }> = ({ x, y, size = 60, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, ...fadeUp(f, start) }}>
      <span style={{ color: VIO }}>bare</span> = <span style={{ color: AMB }}>one-face</span>
    </div>
  );
};

// ---------- balance ----------
const Heap: React.FC<{ x: number; y: number; fill: Fl; u?: number; o?: number }> = ({ x, y, fill, u = 28, o = 1 }) => (
  <g opacity={o}>
    {range(4).flatMap((r) =>
      range(4 - r).map((i) => <Die key={`${r}-${i}`} ox={x + (i - (3 - r) / 2) * u * 2} oy={y - 30 - r * u * 1.1} u={u} fill={fill} />),
    )}
  </g>
);

const QTag: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={52} fill="#fff" stroke={C.muted} strokeWidth={6} />
      <text x={x} y={y + 2} fill={C.ink} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={76} textAnchor="middle" dominantBaseline="central">?</text>
    </g>
  );

/** Scale: `a` degrees (positive = right pan lower); `left` / `right` draw what sits on each plate (at plate centre). */
const Balance: React.FC<{ cx: number; cy: number; arm: number; a: number; left: (x: number, y: number) => React.ReactNode; right: (x: number, y: number) => React.ReactNode }> = ({ cx, cy, arm, a, left, right }) => {
  const r = (a * Math.PI) / 180;
  const ex = arm * Math.cos(r), ey = arm * Math.sin(r);
  const lx = cx - ex, ly = cy - ey, rx = cx + ex, ry = cy + ey;
  const drop = 150;
  const Pan = ({ x, y }: { x: number; y: number }) => (
    <g>
      <line x1={x} y1={y} x2={x - 150} y2={y + drop} stroke={C.muted} strokeWidth={5} />
      <line x1={x} y1={y} x2={x + 150} y2={y + drop} stroke={C.muted} strokeWidth={5} />
      <path d={`M${x - 170} ${y + drop} L${x + 170} ${y + drop} Q${x + 150} ${y + drop + 36} ${x} ${y + drop + 36} Q${x - 150} ${y + drop + 36} ${x - 170} ${y + drop} Z`} fill="#dfe4ee" stroke={C.muted} strokeWidth={5} />
    </g>
  );
  return (
    <>
      <rect x={cx - 150} y={cy + 360} width={300} height={30} rx={14} fill="#c9d0de" />
      <line x1={cx} y1={cy} x2={cx} y2={cy + 360} stroke="#aeb7c8" strokeWidth={20} strokeLinecap="round" />
      <line x1={lx} y1={ly} x2={rx} y2={ry} stroke="#8d96a9" strokeWidth={16} strokeLinecap="round" />
      <Pan x={lx} y={ly} />
      <Pan x={rx} y={ry} />
      <circle cx={cx} cy={cy} r={22} fill="#8d96a9" />
      {left(lx, ly + drop)}
      {right(rx, ry + drop)}
    </>
  );
};

// ---------- the cube with its inside ----------
const CUBE = { ox: 470, oy: 440, u: 36 };
const PC = mkP(CUBE.ox, CUBE.oy, CUBE.u, 8);
const SL = [7, 6, 5, 4, 3, 2, 1]; // slab bottoms are z = 1..6

const InsideCube: React.FC<{ lift?: number; shellO?: number; ghost?: number; vio?: number; layers?: number; amb?: number[]; hint?: number }> = ({ lift = 0, shellO = 1, ghost = 0, vio = 0, layers = 0, amb = [], hint = 0 }) => (
  <Svg>
    {ghost > 0 && <polygon points={pts(hex(PC, 0, 8))} fill="none" stroke={C.muted} strokeWidth={5} strokeDasharray="14 10" opacity={ghost} />}
    {vio > 0 && (
      <g opacity={vio}>
        {layers > 0.5
          ? range(6).map((i) => <Bx key={i} P={PC} x={[1, 7]} y={[1, 7]} z={[1 + i, 2 + i]} fill={VF} stroke="#4c33c4" sw={3} />)
          : <Bx P={PC} x={[1, 7]} y={[1, 7]} z={[1, 7]} fill={VF} stroke="#4c33c4" sw={3} />}
        {/* reversed: the top slab (j = 0) is painted last */}
        {amb.map((a, j) => (a > 0 ? <Bx key={j} P={PC} x={[1, 7]} y={[1, 7]} z={[6 - j, 7 - j]} fill={AF} stroke="#b45309" sw={4} o={a} /> : null)).reverse()}
      </g>
    )}
    {shellO > 0 && (
      <g transform={`translate(0 ${-lift})`}>
        <Bx P={PC} x={[0, 8]} y={[0, 8]} z={[0, 8]} fill={BLUE} sw={4} o={shellO} />
      </g>
    )}
    {hint > 0 && (
      <g opacity={hint}>
        <polygon points={pts(hex(PC, 1, 7))} fill={VIO} fillOpacity={0.2} stroke={VIO} strokeWidth={6} strokeDasharray="12 9" />
      </g>
    )}
  </Svg>
);

/** The whole cube cut up: `top` = the 8 × 8 top layer lights up, `cuts[k]` = the cut under layer k + 1 from the top. */
const BigLayers: React.FC<{ top: number; cuts: number[] }> = ({ top, cuts }) => {
  const line = (key: string, p: [number, number][], o = 1) => <polyline key={key} points={pts(p)} fill="none" stroke="#1e3a8a" strokeWidth={3} strokeLinejoin="round" opacity={o} />;
  return (
    <Svg>
      <g opacity={top}>
        <Bx P={PC} x={[0, 8]} y={[0, 8]} z={[7, 8]} fill={{ T: '#dbeafe', L: '#bfdbfe', R: '#93c5fd' }} stroke="#1e3a8a" sw={4} />
        {range(7).map((i) => line(`x${i}`, [PC(i + 1, 0, 8), PC(i + 1, 8, 8), PC(i + 1, 8, 7)]))}
        {range(7).map((i) => line(`y${i}`, [PC(0, i + 1, 8), PC(8, i + 1, 8), PC(8, i + 1, 7)]))}
      </g>
      {cuts.map((o, k) => line(`z${k}`, [PC(0, 8, 7 - k), PC(8, 8, 7 - k), PC(8, 0, 7 - k)], o))}
    </Svg>
  );
};

/** The middle zone of the three visible sides, amber. */
const Zones: React.FC<{ o: number }> = ({ o }) =>
  o <= 0 ? null : (
    <Svg>
      <g opacity={o}>
        {[
          [PC(1, 1, 8), PC(7, 1, 8), PC(7, 7, 8), PC(1, 7, 8)],
          [PC(1, 8, 1), PC(7, 8, 1), PC(7, 8, 7), PC(1, 8, 7)],
          [PC(8, 1, 1), PC(8, 7, 1), PC(8, 7, 7), PC(8, 1, 7)],
        ].map((p, i) => (
          <polygon key={i} points={pts(p)} fill={AMB} fillOpacity={0.95} stroke="#b45309" strokeWidth={4} strokeLinejoin="round" />
        ))}
      </g>
    </Svg>
  );

const QMark: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 220 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x - 150, top: y - size / 2 - 20, width: 300, textAlign: 'center', fontSize: size, fontWeight: 900, color: '#fff', textShadow: '0 4px 18px rgba(20,40,120,0.5)', ...fadeUp(f, start) }}>?</div>;
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = lerp(7, 0, ease(f, at(scene, 0, 0.45), 30));
  const q = 1 - ease(f, at(scene, 0, 0.9), 10);
  return (
    <Svg>
      <Balance
        cx={960}
        cy={300}
        arm={470}
        a={a}
        left={(x, y) => (
          <>
            <Heap x={x} y={y} fill={WOOD} />
            <QTag x={x} y={y - 58} o={q} />
          </>
        )}
        right={(x, y) => (
          <>
            <Heap x={x} y={y} fill={ONE} />
            <QTag x={x} y={y - 58} o={q} />
          </>
        )}
      />
    </Svg>
  );
};

const DicePair: React.FC<{ start: number; y: number }> = ({ start, y }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, ...fadeUp(f, start) }}>
      <Svg>
        <Die ox={1060} oy={y} u={60} fill={WOOD} />
        <Die ox={1520} oy={y} u={60} fill={ONE} />
      </Svg>
      <Text x={1290} y={y - 52} w={100} size={90} weight={900} color={C.ink} align="center">=</Text>
      <Text x={1060} y={y + 70} w={240} size={48} weight={900} color={VIO} align="center">bare</Text>
      <Text x={1520} y={y + 70} w={240} size={48} weight={900} color={AMB} align="center">one face</Text>
    </div>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Painted {...CUBE} />
      <QMark x={CUBE.ox} y={CUBE.oy} start={L(3, 0.1)} />
      <QCard m1={L(1, 0.35)} m2={L(2, 0.05)} m3={L(3, 0.05)} />
      <DicePair start={L(2, 0.45)} y={610} />
      <ChoiceRow y={755} start={L(4, 0)} pulses={range(5).map((i) => L(4, 0.15 + i * 0.16))} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Painted {...CUBE} />
      <Zones o={ease(f, L(0, 0.35), 14)} />
      <InsideCube shellO={0} hint={ease(f, L(0, 0.6), 14)} />
      <QCard />
      <Pair x={960} y={540} size={64} start={L(1, 0.05)} />
      <Fade from={L(1, 0.5)}>
        <Svg>
          <polygon points={pts(hex(PC, -0.1, 8.1))} fill="none" stroke={GRN} strokeWidth={10} strokeLinejoin="round" strokeDasharray="22 12" />
        </Svg>
        <Text x={900} y={640} w={800} size={52} weight={900} color="#14833b">◂ all the unit cubes: how many?</Text>
      </Fade>
      <ChoiceRow y={742} start={-100} />
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      {variant ? (
        <>
          <VCard x={100} y={165} w={1720} size={48} />
          <Painted ox={400} oy={560} u={24} />
        </>
      ) : (
        <>
          <QCard x={100} y={165} w={1720} size={46} />
          <ChoiceRow y={420} start={-100} />
        </>
      )}
      <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: `960px ${variant ? 590 : 530}px`, opacity: ease(f, 0, 6) }}>
        <Countdown scene={scene} seconds={5} x={960} y={variant ? 880 : 800} tick={TICK} />
      </div>
    </>
  );
};

// ----- sol1 -----
const FS = { x: 1050, y: 190, s: 392 }; // one painted side, seen flat
const FlatSide: React.FC<{ border: number; mid: number; midO?: number; o?: number }> = ({ border, mid, midO = 1, o = 1 }) => {
  const { x, y, s } = FS;
  const k = s / 8;
  return (
    <Svg>
      <g opacity={o}>
        <rect x={x} y={y} width={s} height={s} rx={10} fill="#b6d4fe" stroke="#1d4ed8" strokeWidth={5} />
        <path d={`M${x} ${y} h${s} v${s} h${-s} Z M${x + k} ${y + k} v${6 * k} h${6 * k} v${-6 * k} Z`} fillRule="evenodd" fill="#6b7280" fillOpacity={0.6 * border} />
        <rect x={x + k} y={y + k} width={6 * k} height={6 * k} fill={AMB} fillOpacity={0.9 * mid * midO} stroke="#b45309" strokeWidth={5} />
      </g>
    </Svg>
  );
};

const Bracket: React.FC<{ a: [number, number]; b: [number, number]; n: [number, number]; o: number; color?: string }> = ({ a, b, n, o, color = VIO }) =>
  o <= 0 ? null : (
    <g opacity={o} stroke={color} strokeWidth={8} strokeLinecap="round" fill="none">
      <path d={`M${a[0] + n[0]} ${a[1] + n[1]} L${b[0] + n[0]} ${b[1] + n[1]} M${a[0]} ${a[1]} L${a[0] + n[0] * 1.3} ${a[1] + n[1] * 1.3} M${b[0]} ${b[1]} L${b[0] + n[0] * 1.3} ${b[1] + n[1] * 1.3}`} />
    </g>
  );

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lift = 30 * ease(f, L(0, 0.35), 26) * (1 - ease(f, L(7, 0), 24));
  const shellO = lerp(1, 0.16, ease(f, L(0, 0.35), 26));
  const shellBack = ease(f, L(7, 0), 24);
  const sO = lerp(shellO, 1, shellBack);
  const ghost = ease(f, L(0, 0.7), 12) * (1 - shellBack);
  const lay = f >= L(5, 0.15) ? 1 : 0;
  const amb = range(6).map((j) => (f >= L(5, 0.55 + j * 0.07) ? 1 : 0));
  const a0 = ease(f, L(4, 0.62), 10);
  const ambList = lay ? amb.map((v, j) => (j === 0 ? Math.max(v, a0) : v)) : [a0];
  // flat square -> top face morph
  const m = ease(f, L(4, 0.1), 34);
  const sq = [[FS.x + FS.s / 8, FS.y + FS.s / 8], [FS.x + (7 * FS.s) / 8, FS.y + FS.s / 8], [FS.x + (7 * FS.s) / 8, FS.y + (7 * FS.s) / 8], [FS.x + FS.s / 8, FS.y + (7 * FS.s) / 8]];
  const tp = [PC(1, 1, 7), PC(7, 1, 7), PC(7, 7, 7), PC(1, 7, 7)];
  const tile = sq.map((p, i) => [lerp(p[0], tp[i][0], m), lerp(p[1] - 0, tp[i][1], m)] as [number, number]);
  // bracket along the front-left bottom edge
  const e0 = PC(1, 7, 1), e1 = PC(7, 7, 1);
  const nrm: [number, number] = [-10, 17];
  return (
    <>
      <InsideCube lift={lift} shellO={sO} ghost={ghost} vio={ease(f, L(0, 0.3), 14)} layers={lay} amb={ambList} />
      <Fade from={L(7, 0)} to={L(9, 0)}>
        <BigLayers top={ease(f, L(7, 0.27), 12)} cuts={range(7).map((k) => ease(f, L(7, 0.68 + k * 0.03), 6))} />
      </Fade>
      <Svg>
        <Bracket a={e0} b={e1} n={nrm} o={ease(f, L(1, 0.3), 12) * (1 - ease(f, L(5, 0), 10))} />
        {f >= L(4, 0.05) && f < L(4, 0.62) + 12 && (
          <polygon points={pts(tile)} fill={AMB} fillOpacity={0.95} stroke="#b45309" strokeWidth={5} strokeLinejoin="round" opacity={1 - ease(f, L(4, 0.62), 10)} />
        )}
      </Svg>
      <Fade from={L(1, 0.3)} to={L(4, 0)}>
        <Text x={CUBE.ox} y={775} w={500} size={52} weight={900} color={VIO} align="center">inside length</Text>
      </Fade>
      {/* one painted side, flat */}
      <Fade from={L(2, 0)} to={L(5, 0)}>
        <FlatSide border={ease(f, L(2, 0.3), 14)} mid={ease(f, L(3, 0.2), 14)} midO={1 - 0.65 * ease(f, L(4, 0.1), 10)} />
        <Text x={FS.x + FS.s + 40} y={FS.y + 10} w={400} size={48} weight={900} color={C.muted} style={fadeUp(f, L(2, 0.35))}>
          border: touches another side
        </Text>
        <Svg>
          <Bracket a={[FS.x + FS.s / 8, FS.y + FS.s / 8]} b={[FS.x + (7 * FS.s) / 8, FS.y + FS.s / 8]} n={[0, -22]} o={ease(f, L(3, 0.35), 12)} />
          <Bracket a={[FS.x + FS.s / 8, FS.y + FS.s / 8]} b={[FS.x + FS.s / 8, FS.y + (7 * FS.s) / 8]} n={[-22, 0]} o={ease(f, L(3, 0.55), 12)} />
        </Svg>
        <Text x={FS.x + FS.s + 40} y={FS.y + 220} w={400} size={52} weight={900} color={VIO} style={fadeUp(f, L(3, 0.35))}>inside length</Text>
      </Fade>
      <Fade from={L(4, 0.6)} to={L(5, 0)}>
        <Chip x={FS.x} y={640} size={52} color={AMB} fill="rgba(245,158,11,0.12)">one side = one layer</Chip>
      </Fade>
      {/* six tiles, six layers */}
      <Fade from={L(5, 0)} to={L(6, 0)}>
        {range(6).map((i) => (
          <div key={i} style={{ position: 'absolute', left: 1050 + i * 120, top: 220, width: 100, height: 100, borderRadius: 14, background: AMB, border: '4px solid #b45309', opacity: ease(f, L(5, 0.05 + i * 0.07), 8) * (1 - 0.7 * (amb[i] ?? 0)) }} />
        ))}
        <Chip x={1050} y={380} size={52} color={AMB} fill="rgba(245,158,11,0.12)" style={fadeUp(f, L(5, 0.5))}>6 sides = 6 layers</Chip>
      </Fade>
      {/* 6 + 2 = 8 */}
      <Fade from={L(6, 0)} to={L(9, 0)}>
        <Build x={1050} y={180} size={88} steps={[{ tex: '6', at: L(6, 0.12) }, { tex: '6 + 2', at: L(6, 0.5) }, { tex: '6 + 2 = 8', at: L(6, 0.8) }]} />
        <Strip x={1050} y={320} cell={80} cells={['b', 'v', 'v', 'v', 'v', 'v', 'v', 'b']} starts={[L(6, 0.55), ...range(6).map(() => L(6, 0.12)), L(6, 0.55)]} />
        <Text x={1134} y={412} w={420} size={48} weight={900} color={VIO} style={fadeUp(f, L(6, 0.15))}>inside length</Text>
      </Fade>
      <Fade from={L(7, 0)} to={L(9, 0)}>
        <Eq x={1050} y={470} tex={'8 \\times 8 = 64'} start={L(7, 0.25)} size={76} />
        <Eq x={1050} y={590} tex={f >= L(8, 0.1) ? '8 \\times 64 = 512' : '8 \\times 64 = ?'} start={L(7, 0.7)} size={76} color={f >= L(8, 0.1) ? GRN : C.ink} />
      </Fade>
      <Fade from={L(8, 0)} to={L(9, 0)}>
        <ChoiceRow y={755} start={L(8, 0)} hi={4} hiAt={L(8, 0.75)} />
      </Fade>
      {f >= L(8, 0.75) && <Confetti x={1400} y={650} start={L(8, 0.75)} seed={5} />}
      <Chime start={L(8, 0.9)} />
      {/* tiny cubes */}
      <Fade from={L(9, 0)}>
        <Svg>
          <Die ox={1160} oy={330} u={70} fill={BLUE} stroke="#1d4ed8" o={ease(f, L(9, 0.1), 10)} />
          <g opacity={ease(f, L(9, 0.25), 10)}>
            {range(8).map((i) => {
              const x = i & 1, y = (i >> 1) & 1, z = i >> 2;
              return <Bx key={i} P={mkP(1560, 330, 50, 2)} x={[x, x + 1]} y={[y, y + 1]} z={[z, z + 1]} fill={BLUE} />;
            })}
          </g>
        </Svg>
        <Text x={1160} y={435} w={200} size={52} weight={900} align="center" style={fadeUp(f, L(9, 0.1))}>1</Text>
        <Text x={1560} y={435} w={200} size={52} weight={900} align="center" style={fadeUp(f, L(9, 0.25))}>2</Text>
        <Eq x={1360} y={510} center tex={'0 = 0'} start={L(9, 0.45)} size={84} />
        <Chip x={1360} y={640} center size={52} color={RED} fill="rgba(239,67,67,0.1)" style={fadeUp(f, L(9, 0.7))}>not a choice</Chip>
      </Fade>
    </>
  );
};

// ----- sol2 -----
const TX = { ch: 130, ed: 400, ba: 640, on: 930 };
const RY = (i: number) => 330 + 88 * i;
const Cell: React.FC<{ x: number; y: number; w?: number; start: number; color?: string; size?: number; children: React.ReactNode }> = ({ x, y, w = 220, start, color = C.ink, size = 56, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: 900, color, whiteSpace: 'nowrap', ...fadeUp(f, start, 10) }}>{children}</div>
  );
};
const BARE_C = [8, 27, 64, 125, 216];
const ONE_C = [24, 54, 96, 150, 216];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const shown = (i: number) => (i < 2 ? L(2, 0.3 + i * 0.35) : i < 4 ? L(3, 0.2 + (i - 2) * 0.4) : L(4, 0.62));
  const row = (i: number) => {
    const sh = shown(i);
    const tie = i === 4;
    return (
      <div key={i}>
        {tie && f >= L(4, 0.62) && (
          <div style={{ position: 'absolute', left: TX.ch - 30, top: RY(i) - 8, width: 980, height: 78, borderRadius: 20, border: `5px solid ${GRN}`, background: 'rgba(33,196,93,0.12)', ...fadeUp(f, L(4, 0.62)) }} />
        )}
        <Cell x={TX.ch} y={RY(i)} w={240} start={L(0, 0.35 + i * 0.1)} color={C.muted}>
          <span style={{ fontSize: 44 }}>{'ABCDE'[i]}</span> <span style={{ color: C.ink }}>{CHOICES[i]}</span>
        </Cell>
        <Cell x={TX.ed} y={RY(i)} w={200} start={L(0, 0.4 + i * 0.1)}>{4 + i}</Cell>
        <Cell x={TX.ba} y={RY(i)} w={220} start={sh} color={VIO}>{BARE_C[i]}</Cell>
        <Cell x={TX.on} y={RY(i)} w={220} start={sh} color={AMB}>{ONE_C[i]}</Cell>
      </div>
    );
  };
  return (
    <>
      <Cell x={TX.ch} y={250} w={240} start={L(0, 0.2)} color={C.muted} size={48}>choice</Cell>
      <Cell x={TX.ed} y={250} w={200} start={L(0, 0.2)} color={C.muted} size={48}>edge</Cell>
      <Cell x={TX.ba} y={250} w={220} start={L(2, 0.0)} color={VIO} size={48}>bare</Cell>
      <Cell x={TX.on} y={250} w={260} start={L(2, 0.0)} color={AMB} size={48}>one-face</Cell>
      <Eq x={TX.ch} y={160} tex={'\\text{inside} = \\text{edge} - 2'} start={L(1, 0.1)} size={60} />
      {range(5).map(row)}
      {/* where the row's two counts come from */}
      {range(4).map((i) => (
        <Fade key={i} from={shown(i)} to={i < 3 ? shown(i + 1) : L(4, 0)}>
          <Eq x={1250} start={-100} size={64} y={330} tex={`${i + 2} \\times ${i + 2} \\times ${i + 2} = ${BARE_C[i]}`} color={VIO} />
          <Eq x={1250} start={-100} size={64} y={450} tex={`6 \\times (${i + 2} \\times ${i + 2}) = ${ONE_C[i]}`} color={AMB} />
        </Fade>
      ))}
      <Fade from={L(4, 0)} to={L(5, 0)}>
        <Build x={1250} y={330} size={64} color={VIO} steps={[{ tex: '6 \\times 6 \\times 6', at: L(4, 0.15) }, { tex: '6 \\times 6 \\times 6 = 216', at: L(4, 0.62) }]} />
        <Build x={1250} y={450} size={64} color={AMB} steps={[{ tex: '6 \\times 36', at: L(4, 0.4) }, { tex: '6 \\times 36 = 216', at: L(4, 0.62) }]} />
      </Fade>
      <Fade from={L(4, 0.85)}>
        <Chip x={1110} y={RY(4) - 17} size={52} color="#14833b" fill="rgba(33,196,93,0.15)">tie</Chip>
      </Fade>
      <Fade from={L(5, 0.05)}>
        <Eq x={1320} y={290} tex={'8 \\times 8 \\times 8 = 512'} start={L(5, 0.4)} size={64} color={GRN} />
        <Chime start={L(5, 0.9)} />
      </Fade>
      <ChoiceRow y={770} start={INF} />
      {f >= L(5, 0.6) && (
        <div style={{ position: 'absolute', left: 1320, top: 390, ...fadeUp(f, L(5, 0.6)) }}>
          <Chip x={0} y={0} size={56} color={GRN} fill={GRN} style={{ color: '#fff' }}>E 512 ✓</Chip>
        </div>
      )}
      <Fade from={L(6, 0)}>
        <Card x={1290} y={520} w={540} size={48}>
          <span style={{ fontWeight: 800 }}>Pick this</span> when every choice is a cube number you know.
        </Card>
      </Fade>
    </>
  );
};

// ----- traps -----
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const CX = 110;
  return (
    <>
      <TrapCard x={CX} y={180} letter="C" value="216" start={L(0, 0.05)} strike={L(0, 0.9)} />
      <TrapCard x={CX} y={330} letter="D" value="343" start={L(1, 0.1)} strike={L(2, 0.9)} />
      <TrapCard x={CX} y={480} letter="A" value="64" start={L(3, 0.1)} strike={L(3, 0.9)} />
      <TrapCard x={CX} y={630} letter="B" value="125" start={L(4, 0.1)} strike={L(4, 0.9)} />
      <Fade from={L(0, 0)} to={L(1, 0)}>
        <Svg>
          <Bx P={mkP(1250, 380, 40, 6)} x={[0, 6]} y={[0, 6]} z={[0, 6]} fill={VF} stroke="#4c33c4" sw={4} o={ease(f, L(0, 0.3), 12)} />
        </Svg>
        <Eq x={1000} y={640} tex={'216'} start={L(0, 0.55)} size={90} color={VIO} />
        <Text x={1180} y={672} w={640} size={52} weight={900} color={VIO} style={fadeUp(f, L(0, 0.55))}>bare cubes only</Text>
      </Fade>
      <Fade from={L(1, 0)} to={L(3, 0)}>
        <Build x={900} y={220} size={88} color={RED} steps={[{ tex: '6 + 1 = 7', at: L(1, 0.35) }]} />
        <Eq x={900} y={350} tex={'7 \\times 7 \\times 7 = 343'} start={L(1, 0.6)} size={88} color={RED} />
        <Strip x={900} y={500} cells={['b', 'v', 'v', 'v', 'v', 'v', 'v', 'b']} starts={[L(2, 0.35), ...range(6).map(() => L(1, 0.35)), L(1, 0.35)]} />
        <Text x={900} y={590} w={900} size={52} weight={900} color={C.muted} style={fadeUp(f, L(2, 0.35))}>a painted cube at BOTH ends: + 2</Text>
      </Fade>
      <Fade from={L(3, 0)} to={L(4, 0)}>
        <Chip x={900} y={500} size={64} color={VIO} fill="rgba(123,97,255,0.1)" style={fadeUp(f, L(3, 0.35))}>bare 8</Chip>
        <Chip x={1230} y={500} size={64} color={AMB} fill="rgba(245,158,11,0.12)" style={fadeUp(f, L(3, 0.5))}>one-face 24</Chip>
        <Text x={900} y={620} w={700} size={52} weight={900} color={RED} style={fadeUp(f, L(3, 0.6))}>3 × as many: no tie</Text>
      </Fade>
      <Fade from={L(4, 0)}>
        <Chip x={900} y={500} size={64} color={VIO} fill="rgba(123,97,255,0.1)" style={fadeUp(f, L(4, 0.35))}>bare 27</Chip>
        <Chip x={1230} y={500} size={64} color={AMB} fill="rgba(245,158,11,0.12)" style={fadeUp(f, L(4, 0.5))}>one-face 54</Chip>
        <Text x={900} y={620} w={700} size={52} weight={900} color={RED} style={fadeUp(f, L(4, 0.6))}>still no tie</Text>
      </Fade>
    </>
  );
};

// ----- variant -----
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Painted {...CUBE} />
      <QMark x={CUBE.ox} y={CUBE.oy} start={L(1, 0.4)} />
      <VCard m1={L(0, 0.25)} m2={L(1, 0.05)} />
      <Fade from={L(0, 0.5)}>
        <Text x={900} y={560} w={920} size={64} weight={900} color={C.ink}>
          <span style={{ color: VIO }}>bare</span> = 2 × <span style={{ color: AMB }}>one-face</span>
        </Text>
      </Fade>
      <Fade from={L(1, 0.25)}>
        <Chip x={900} y={680} size={56} color={C.ink}>some of each kind</Chip>
      </Fade>
    </>
  );
};

// ----- variant answer -----
const Stack: React.FC<{ ox: number; oy: number; u: number; n: number; fill: Fl; stroke: string; starts: number[] }> = ({ ox, oy, u, n, fill, stroke, starts }) => {
  const f = useCurrentFrame();
  const P = mkP(ox, oy, u, 12);
  return (
    <Svg>
      {range(n).map((i) => (
        <g key={i} transform={`translate(0 ${-(1 - ease(f, starts[i], 8)) * 30})`}>
          <Bx P={P} x={[0, 12]} y={[0, 12]} z={[i, i + 1]} fill={fill} stroke={stroke} sw={3} o={ease(f, starts[i], 8)} />
        </g>
      ))}
    </Svg>
  );
};

const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stack ox={330} oy={500} u={16} n={6} fill={AF} stroke="#b45309" starts={range(6).map((i) => L(0, 0.25 + i * 0.09))} />
      <Stack ox={800} oy={500} u={16} n={12} fill={VF} stroke="#4c33c4" starts={range(12).map((i) => L(1, 0.1 + i * 0.05))} />
      <Text x={330} y={730} w={400} size={52} weight={900} color={AMB} align="center" style={fadeUp(f, L(0, 0.7))}>6 layers</Text>
      <Fade from={L(1, 0.3)}>
        <Text x={800} y={730} w={400} size={52} weight={900} color={VIO} align="center">12 layers</Text>
      </Fade>
      <Eq x={1200} y={170} tex={'12 + 2 = 14'} start={L(2, 0.55)} size={84} />
      <Strip x={1200} y={310} cell={38} cells={['b', ...range(12).map(() => 'v' as const), 'b']} starts={[L(2, 0.45), ...range(12).map(() => L(2, 0.1)), L(2, 0.45)]} />
      <Eq x={1200} y={400} tex={'14 \\times 14 = 196'} start={L(3, 0.2)} size={72} />
      <Build x={1200} y={520} size={72} steps={[{ tex: '14 \\times 196 = ?', at: L(3, 0.7) }, { tex: '14 \\times 196 = 2744', at: L(4, 0.1) }]} color={f >= L(4, 0.1) ? GRN : C.ink} />
      {f >= L(4, 0.5) && (
        <>
          <Confetti x={1500} y={620} start={L(4, 0.5)} seed={9} />
          <Chip x={1200} y={660} size={64} color={GRN} fill="rgba(33,196,93,0.12)" style={fadeUp(f, L(4, 0.5))}>2744 unit cubes</Chip>
        </>
      )}
      <Chime start={L(4, 0.8)} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const lay = 1;
  const m = ease(f, L(0, 0.15), 34);
  const sq = [[1150, 260], [1500, 260], [1500, 610], [1150, 610]];
  const tp = [PC(1, 1, 7), PC(7, 1, 7), PC(7, 7, 7), PC(1, 7, 7)];
  const tile = sq.map((p, i) => [lerp(p[0], tp[i][0], m), lerp(p[1], tp[i][1], m)] as [number, number]);
  return (
    <>
      <Fade to={L(2, 0)}>
        <InsideCube shellO={0.16} ghost={0} vio={1} layers={lay} amb={[ease(f, L(0, 0.6), 10)]} />
        <Svg>
          {f < L(0, 0.6) + 12 && f >= L(0, 0.1) && <polygon points={pts(tile)} fill={AMB} fillOpacity={0.95} stroke="#b45309" strokeWidth={5} strokeLinejoin="round" opacity={1 - ease(f, L(0, 0.6), 10)} />}
        </Svg>
        <Fade to={L(0, 0.5)}>
          <Text x={1325} y={640} w={350} size={52} weight={900} color={AMB} align="center">one side</Text>
        </Fade>
        <Fade from={L(1, 0)}>
          <Strip x={1000} y={250} cells={['b', 'v', 'v', 'v', 'v', 'v', 'v', 'b']} starts={[L(1, 0.35), ...range(6).map(() => L(1, 0)), L(1, 0.35)]} />
          <Eq x={1000} y={400} tex={'\\text{inside} + 2'} start={L(1, 0.4)} size={84} />
        </Fade>
      </Fade>
      <SignOff start={L(2, 0.1)} text="Take care!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a level balance, a bare cube against a cube with one blue face, the painted cube behind. No counts.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Perfect</span>, <span key="b" style={{ color: RED }}>balance?</span>]}>
    <svg viewBox="0 0 660 640" style={{ width: '100%', height: '100%' }}>
      <g opacity={0.9}>
        <Bx P={mkP(330, 250, 20, 8)} x={[0, 8]} y={[0, 8]} z={[0, 8]} fill={BLUE} sw={3} />
      </g>
      <g transform="translate(330 300) scale(0.45) translate(-960 -300)">
        <Balance
          cx={960}
          cy={300}
          arm={470}
          a={0}
          left={(x, y) => <Die ox={x} oy={y - 50} u={110} fill={WOOD} />}
          right={(x, y) => <Die ox={x} oy={y - 50} u={110} fill={ONE} />}
        />
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
