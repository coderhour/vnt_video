import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { NUNITO } from '../../lib/fonts';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-15-lonely-dots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- grid geometry (maths coordinates, y up, equal scale) ----------
const SP = 56;
const OX = 110;
const OY = 812;
const px = (x: number) => OX + SP * x;
const py = (y: number) => OY - SP * y;
const pp = (x: number, y: number): Pt => [px(x), py(y)];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const GREY = '#bbb';
const GOOD = C.green;
const BAD = C.red;
const VIO = C.violet;
const PX = 900; // right panel left edge

type DS = { fill?: string; ring?: string; ringR?: number; o?: number; cross?: boolean };
type St = (x: number, y: number) => DS | undefined;

const Grid: React.FC<{ n?: number; st?: St; app?: (x: number, y: number) => number; children?: React.ReactNode }> = ({ n = 12, st, app, children }) => {
  const dots: React.ReactNode[] = [];
  for (let x = 1; x <= n; x++) {
    for (let y = 1; y <= n; y++) {
      const s = st?.(x, y) ?? {};
      const a = (app ? app(x, y) : 1) * (s.o ?? 1);
      if (a <= 0) continue;
      const [cx, cy] = pp(x, y);
      dots.push(
        <g key={`${x}-${y}`} opacity={a}>
          <circle cx={cx} cy={cy} r={5} fill={s.fill ?? GREY} />
          {s.ring && <circle cx={cx} cy={cy} r={s.ringR ?? 11} fill="none" stroke={s.ring} strokeWidth={3.5} />}
          {s.cross && <path d={`M ${cx - 8} ${cy - 8} L ${cx + 8} ${cy + 8} M ${cx + 8} ${cy - 8} L ${cx - 8} ${cy + 8}`} stroke="#999" strokeWidth={3} strokeLinecap="round" />}
        </g>,
      );
    }
  }
  return (
    <>
      {dots}
      {children}
      <circle cx={OX} cy={OY} r={6} fill={C.bg} stroke={C.ink} strokeWidth={2.5} />
      <text x={66} y={782} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={34} textAnchor="middle" dominantBaseline="central">
        (0, 0)
      </text>
    </>
  );
};

const rayT = (x: number, y: number) => 12.4 / Math.max(x, y);
const Ray: React.FC<{ x: number; y: number; p?: number; color?: string; w?: number }> = ({ x, y, p = 1, color = VIO, w = 3 }) => {
  if (p <= 0) return null;
  const t = rayT(x, y) * p;
  return <line x1={OX} y1={OY} x2={px(x * t)} y2={py(y * t)} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={0.85} />;
};

/** Lattice points on the ray through (x, y) within the n-grid, in order from the origin (includes (x, y) itself). */
const hitsOf = (x: number, y: number, n: number): Pt[] => {
  const g = gcd(x, y);
  const sx = x / g;
  const sy = y / g;
  const out: Pt[] = [];
  for (let k = 1; k * Math.max(sx, sy) <= n; k++) out.push([k * sx, k * sy]);
  return out;
};

const RingAt: React.FC<{ p: Pt; color: string; o?: number; r?: number }> = ({ p, color, o = 1, r = 12 }) =>
  o <= 0 ? null : <circle cx={px(p[0])} cy={py(p[1])} r={r} fill="none" stroke={color} strokeWidth={4} opacity={o} />;

/** Solid rings on every real hit: purple on the chosen dot, green on the others. os[i] = opacity of the i-th hit. */
const Hits: React.FC<{ x: number; y: number; n?: number; os: (i: number, p: Pt) => number }> = ({ x, y, n = 12, os }) => (
  <>
    {hitsOf(x, y, n).map((p, i) => (
      <RingAt key={i} p={p} color={p[0] === x && p[1] === y ? VIO : GOOD} o={os(i, p)} />
    ))}
  </>
);

const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 48, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Hop: React.FC<{ a: Pt; b: Pt; color?: string; o: number; bulge?: number }> = ({ a, b, color = C.amber, o, bulge = 30 }) => {
  if (o <= 0) return null;
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const nx = dy / L;
  const ny = -dx / L; // toward upper-left for an up-right hop
  const cx = mx + nx * bulge * 2;
  const cy = my + ny * bulge * 2;
  const tx = b[0] - cx;
  const ty = b[1] - cy;
  const tl = Math.hypot(tx, ty);
  const ux = tx / tl;
  const uy = ty / tl;
  const hd = (s: number, side: number) => `${b[0] - ux * s - uy * side * s * 0.6},${b[1] - uy * s + ux * side * s * 0.6}`;
  return (
    <g opacity={o}>
      <path d={`M ${a[0]} ${a[1]} Q ${cx} ${cy} ${b[0]} ${b[1]}`} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" />
      <polygon points={`${b[0]},${b[1]} ${hd(20, 1)} ${hd(20, -1)}`} fill={color} />
    </g>
  );
};

// ---------- L-shaped rings ----------
const Lpts = (m: number, a = 0.42): Pt[] => [pp(m - a, 0.55), pp(m + a, 0.55), pp(m + a, m + a), pp(0.55, m + a), pp(0.55, m - a), pp(m - a, m - a)];
const LRing: React.FC<{ m: number; color: string; w?: number; o?: number; fill?: string; dash?: string }> = ({ m, color, w = 3, o = 1, fill = 'none', dash }) =>
  o <= 0 ? null : <polygon points={Lpts(m).map((p) => p.join(',')).join(' ')} fill={fill} stroke={color} strokeWidth={w} strokeLinejoin="round" opacity={o} strokeDasharray={dash} />;

const inBox = (x: number, y: number, b: number) => x <= b && y <= b;
const goodDot = (x: number, y: number, n: number) => gcd(x, y) > 1 || (2 * x <= n && 2 * y <= n);
const lonelyDot = (x: number, y: number, n: number) => !goodDot(x, y, n);
const BoxRect: React.FC<{ b: number; o: number }> = ({ b, o }) => {
  const [x0, y0] = pp(0.5, 0.5);
  const [x1, y1] = pp(b + 0.5, b + 0.5);
  return o <= 0 ? null : <rect x={x0} y={y1} width={x1 - x0} height={y0 - y1} rx={10} fill={GOOD} fillOpacity={0.13 * o} stroke={GOOD} strokeWidth={4} strokeOpacity={o} />;
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = PX, size = 56, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Say: React.FC<{ y: number; start: number; x?: number; size?: number; color?: string; weight?: number; out?: number; children: React.ReactNode }> = ({ y, start, x = PX, size = 48, color = C.ink, weight = 800, out, children }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', fontSize: size, fontWeight: weight, color, ...s, opacity: o }}>{children}</div>
  );
};

const Tag: React.FC<{ p: Pt; text: string; color: string; o: number; dx?: number; dy?: number }> = ({ p, text, color, o, dx = 18, dy = -46 }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <rect x={p[0] + dx} y={p[1] + dy} width={text.length * 22 + 36} height={50} rx={25} fill={color} />
      <text x={p[0] + dx + (text.length * 22 + 36) / 2} y={p[1] + dy + 26} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={34} textAnchor="middle" dominantBaseline="central">
        {text}
      </text>
    </g>
  );

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the question card (also stays up during the pause) ----------
const CH = ['\\dfrac{17}{36}', '\\dfrac{1}{2}', '\\dfrac{19}{36}', '\\dfrac{7}{12}', '\\dfrac{23}{36}'];
const QCard: React.FC<{ mark?: number; chStart: (i: number) => number; right?: { idx: number; at: number } }> = ({ mark = 9999, chStart, right }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: PX - 20, top: 120, width: 1000, background: C.card, borderRadius: 32, padding: '34px 46px', fontSize: 44, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A point <Tex tex="(x, y)" size={48} /> is picked at random, where <Tex tex="x" size={48} /> and <Tex tex="y" size={48} /> are whole numbers from <Tex tex="1" size={48} /> to <Tex tex="12" size={48} />. What is the chance that the line through <Tex tex="(0, 0)" size={48} /> and <Tex tex="(x, y)" size={48} /> passes through{' '}
        <Mark on={mark}>at least one other</Mark> of these <Tex tex="144" size={48} /> dots?
      </div>
      <div style={{ position: 'absolute', left: PX - 20, top: 560, width: 1000, display: 'flex', flexWrap: 'wrap', gap: 22 }}>
        {CH.map((c, i) => {
          const win = right && right.idx === i ? ease(f, right.at, 8) : 0;
          return (
            <div key={i} style={{ ...fadeUp(f, chStart(i), 10), background: win > 0 ? C.green : C.card, color: win > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '10px 28px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center' }}>
              <span style={{ opacity: 0.6, fontSize: 36, marginRight: 14 }}>{'ABCDE'[i]}</span>
              <Tex tex={c} size={56} color={win > 0 ? '#fff' : C.ink} />
            </div>
          );
        })}
      </div>
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s2 = at(scene, 1, 0.05);
  const strike = ease(f, s2, 14);
  const wob = f > s2 ? Math.sin((f - s2) * 0.7) * 6 * Math.max(0, 1 - (f - s2) / 60) : 0;
  return (
    <>
      <Stage>
        <Grid app={() => ease(f, 0, 6)}>
          <Ray x={4} y={6} p={1} />
          <Hits x={4} y={6} os={() => 1} />
        </Grid>
      </Stage>
      <div style={{ position: 'absolute', left: 1020, top: 300, transform: `rotate(${wob}deg)`, background: C.card, border: `8px solid ${C.red}`, borderRadius: 40, padding: '10px 60px', fontSize: 170, fontWeight: 900, color: C.red, boxShadow: '0 8px 30px rgba(239,67,67,0.18)', ...fadeUp(f, 4) }}>
        17/36?
      </div>
      <div style={{ position: 'absolute', left: 1000, top: 396, width: 560 * strike, height: 12, background: C.red, borderRadius: 6, transform: 'rotate(-8deg)', transformOrigin: 'left center' }} />
      <Say y={560} start={at(scene, 1, 0.45)} x={1020} color={C.red} size={58}>
        ⟲ the opposite question
      </Say>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fill = (x: number, y: number) => ease(f, 2 + ((x - 1) * 12 + (y - 1)) * 0.9 + (x + y) * 0.4, 8);
  const rayP = ease(f, at(scene, 2, 0.1), 40);
  const ringsO = ease(f, at(scene, 3, 0.05), 10);
  return (
    <>
      <Stage>
        <Grid app={(x, y) => Math.min(1, fill(x, y))}>
          <Ray x={4} y={6} p={rayP} />
          {rayP > 0.99 && <Hits x={4} y={6} os={() => ease(f, at(scene, 2, 0.8), 8)} />}
          <Lbl p={[620, 90]} text="144 dots" color={VIO} size={56} o={ease(f, at(scene, 1, 0.45), 10)} />
        </Grid>
      </Stage>
      <QCard mark={at(scene, 3, 0.3)} chStart={(i) => at(scene, 3, 0.55 + i * 0.07) - 0 + 0 * ringsO} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = ease(f, at(scene, 0, 0.35), 10);
  const lone = ease(f, at(scene, 0, 0.7), 10);
  return (
    <>
      <Stage>
        <Grid
          st={(x, y) => {
            if (x === 4 && y === 6) return { fill: GOOD, ring: GOOD, o: 1, ringR: 11 * (a > 0 ? 1 : 0) };
            if (x === 7 && y === 3 && lone > 0) return { fill: BAD, ring: BAD, ringR: 11 };
            return undefined;
          }}
        >
          <Ray x={4} y={6} p={a} />
          <Hits x={4} y={6} os={(i) => a} />
          <g opacity={0.55}>
            <Ray x={7} y={3} p={lone} color={BAD} w={3} />
          </g>
          <Tag p={pp(7, 3)} text="lonely" color={BAD} o={ease(f, at(scene, 0, 0.78), 8)} dx={-190} dy={-72} />
        </Grid>
      </Stage>
      <Pill x={PX} y={230} color={C.green} style={{ ...fadeUp(f, at(scene, 0, 0.35)), fontSize: 64, padding: '14px 50px' }}>
        good
      </Pill>
      <Say y={252} x={PX + 290} start={at(scene, 0, 0.45)} size={44} weight={700}>its line hits another dot</Say>
      <div style={{ position: 'absolute', left: PX, top: 380, background: C.card, border: `7px solid ${C.red}`, color: C.red, borderRadius: 999, padding: '10px 50px', fontSize: 64, fontWeight: 900, ...fadeUp(f, at(scene, 0, 0.7)) }}>
        lonely
      </div>
      <Say y={402} x={PX + 350} start={at(scene, 0, 0.78)} size={44} weight={700}>it doesn't</Say>
      <Eq y={600} start={at(scene, 1, 0.3)} size={72} tex={'P = \\dfrac{\\#\\text{ good dots}}{144}'} />
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard chStart={() => 0} />
    <Countdown scene={scene} seconds={5} x={430} y={520} tick={TICK} />
  </>
);

const Stops: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hop = (i: number) => ease(f, at(scene, 2, 0.1 + i * 0.17), 8);
  const stops: Pt[] = [[2, 3], [4, 6], [6, 9], [8, 12]];
  const pts: Pt[] = [[0, 0], ...stops];
  return (
    <>
      <Stage>
        <Grid st={(x, y) => (x === 4 && y === 6 ? { fill: VIO } : undefined)}>
          <Ray x={4} y={6} p={ease(f, 8, 20)} />
          <RingAt p={[4, 6]} color={VIO} o={ease(f, 8, 8)} />
          {f > at(scene, 1, 0.5) && f < at(scene, 2, 0) && (
            <path d={`M ${px(0)} ${py(0)} L ${px(2)} ${py(0)} L ${px(2)} ${py(3)}`} fill="none" stroke={C.amber} strokeWidth={5} strokeDasharray="12 9" opacity={ease(f, at(scene, 1, 0.5), 8)} />
          )}
          {stops.map((p, i) => (
            <RingAt key={i} p={p} color={p[0] === 4 ? VIO : GOOD} o={p[0] === 4 ? 1 : hop(i)} />
          ))}
          {pts.slice(1).map((p, i) => (
            <Hop key={i} a={pp(pts[i][0], pts[i][1])} b={pp(p[0], p[1])} o={ease(f, at(scene, 2, 0.06 + i * 0.17), 8)} bulge={8} />
          ))}
          <Tag p={pp(4, 6)} text="good" color={GOOD} o={ease(f, at(scene, 2, 0.88), 8)} dx={-190} dy={-30} />
        </Grid>
      </Stage>
      <Eq y={190} start={at(scene, 0, 0.55)} tex={'\\gcd(4,\\,6) = 2'} size={64} />
      <Eq y={320} start={at(scene, 1, 0.15)} tex={'(4,\\,6) \\div 2 = (2,\\,3)'} size={64} />
      <Say y={450} start={at(scene, 1, 0.55)} color={C.amber} size={52}>step: 2 across, 3 up</Say>
      <Say y={560} start={at(scene, 2, 0.05)} size={48} weight={700} color={C.muted}>stops on the line:</Say>
      <div style={{ position: 'absolute', left: PX, top: 630, display: 'flex', gap: 14, whiteSpace: 'nowrap', alignItems: 'center' }}>
        {['(0,0)', '(2,3)', '(4,6)', '(6,9)', '(8,12)'].map((t, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: i === 0 ? ease(f, at(scene, 2, 0), 8) : hop(i - 1) }}>
            {i > 0 && <span style={{ fontSize: 44, color: C.amber, fontWeight: 900 }}>→</span>}
            <Tex tex={t} size={50} color={i === 2 ? VIO : C.ink} />
          </div>
        ))}
      </div>
    </>
  );
};

const Lonely: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Z = 224; // zoom x4
  const zx = (x: number) => 220 + (x - 2.5) * Z;
  const zy = (y: number) => 250 - (y - 4) * Z;
  const zo = ease(f, at(scene, 1, 0.35), 12);
  const off = ease(f, at(scene, 2, 0.1), 24);
  const topY = 135;
  // dashed hop from (5, 8) toward (10, 16), clipped at the top of the stage
  const [ax, ay] = pp(5, 8);
  const [bx, by] = pp(10, 16);
  const k = (ay - topY) / (ay - by);
  const ex = ax + (bx - ax) * k * off;
  const ey = ay + (topY - ay) * off;
  return (
    <>
      <Stage>
        <Grid st={(x, y) => (x === 5 && y === 8 ? { fill: VIO, ring: VIO } : undefined)}>
          <Ray x={5} y={8} p={ease(f, 8, 20)} />
          <line x1={ax} y1={ay} x2={ex} y2={ey} stroke={BAD} strokeWidth={5} strokeDasharray="12 10" opacity={off > 0 ? 1 : 0} />
          <Lbl p={[800, 100]} text="× off the grid" color={BAD} size={52} o={ease(f, at(scene, 2, 0.35), 10)} />
          <Tag p={[ax, ay]} text="lonely" color={BAD} o={ease(f, at(scene, 2, 0.8), 8)} dx={-190} dy={-30} />
        </Grid>
        <g opacity={zo}>
          <svg x={1380} y={135} width={440} height={500} viewBox="0 0 440 500">
            <rect x={0} y={0} width={440} height={500} rx={18} fill="#fff" stroke={C.violet} strokeWidth={6} />
            <line x1={zx(1.2)} y1={zy(1.92)} x2={zx(3.8)} y2={zy(6.08)} stroke={VIO} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
            {[2, 3].flatMap((x) => [3, 4, 5].map((y) => (
              <circle key={`${x}${y}`} cx={zx(x)} cy={zy(y)} r={7} fill={GREY} />
            )))}
            <text x={zx(2) + 20} y={zy(3)} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={34} textAnchor="start" dominantBaseline="central">(2, 3)</text>
            <text x={zx(3) - 20} y={zy(5) + 4} fill={C.ink} fontFamily={NUNITO} fontWeight={800} fontSize={34} textAnchor="end" dominantBaseline="central">(3, 5)</text>
          </svg>
          <text x={1600} y={690} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={44} textAnchor="middle">zoom ×4: it misses</text>
        </g>
      </Stage>
      <Eq y={200} start={at(scene, 0, 0.5)} tex={'\\gcd(5,\\,8) = 1'} size={60} />
      <Say y={310} start={at(scene, 0, 0.6)} size={52}>step = (5, 8) itself</Say>
      <Eq y={430} start={at(scene, 1, 0.12)} tex={'\\dfrac{8}{5}'} size={80} />
      <Say y={460} x={PX + 160} start={at(scene, 1, 0.2)} size={46} color={C.muted}>lowest terms</Say>
    </>
  );
};

const Rule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const r1 = ease(f, at(scene, 1, 0.1), 8);
  const r3 = ease(f, at(scene, 3, 0.1), 8);
  const pick = f >= at(scene, 2, 0) ? [3, 5] : [4, 6];
  return (
    <>
      <Stage>
        <Grid
          st={(x, y) => {
            if (f >= at(scene, 3, 0) && lonelyDot(x, y, 12)) return { ring: BAD, ringR: 9 };
            if (x === pick[0] && y === pick[1]) return { fill: VIO };
            return undefined;
          }}
        >
          {f < at(scene, 3, 0) && <Ray x={pick[0]} y={pick[1]} p={f >= at(scene, 2, 0) ? ease(f, at(scene, 2, 0.1), 16) : r1} />}
          {f < at(scene, 2, 0) && <Hits x={4} y={6} os={(i) => (i === 0 ? r1 : r1)} />}
          {f >= at(scene, 2, 0) && f < at(scene, 3, 0) && <Hits x={3} y={5} os={() => ease(f, at(scene, 2, 0.5), 8)} />}
        </Grid>
      </Stage>
      <Text x={PX} y={170} w={980} size={62} weight={900} color={VIO} style={fadeUp(f, 6)}>Good if ① or ② <span style={{ color: C.muted, fontWeight: 700 }}>(or both)</span></Text>
      <Say y={290} start={at(scene, 1, 0.1)} size={50}><span style={{ color: C.primary }}>①</span> shares a factor → smaller dot</Say>
      <Say y={390} start={at(scene, 2, 0.1)} size={50}><span style={{ color: C.primary }}>②</span> both ≤ 6 → double still fits</Say>
      <div style={{ position: 'absolute', left: PX - 10, top: 500, width: 960, background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '18px 30px', fontSize: 50, fontWeight: 900, color: C.red, ...fadeUp(f, at(scene, 3, 0.1)), opacity: r3 }}>
        lonely = no shared factor AND a number ≥ 7
      </div>
      <Eq y={690} start={at(scene, 3, 0.6)} size={60} tex={'7 \\times 2 = 14 > 12'} />
    </>
  );
};

const Box: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bx = ease(f, 6, 18);
  const ar = (i: number) => ease(f, at(scene, 0, 0.55 + i * 0.2), 10);
  return (
    <>
      <Stage>
        <BoxRect b={6} o={bx} />
        <Grid st={(x, y) => (inBox(x, y, 6) && bx > 0.5 ? { fill: GOOD } : undefined)}>
          <Hop a={pp(6, 5)} b={pp(12, 10)} o={ar(0)} bulge={40} />
          <Hop a={pp(1, 6)} b={pp(2, 12)} o={ar(1)} bulge={20} />
          <RingAt p={[12, 10]} color={GOOD} o={ar(0)} />
          <RingAt p={[2, 12]} color={GOOD} o={ar(1)} />
        </Grid>
      </Stage>
      <Say y={200} start={at(scene, 0, 0.3)} size={50}>every dot in the box doubles</Say>
      <Say y={290} start={at(scene, 0, 0.6)} size={50} color={C.amber}>(6, 5) → (12, 10)</Say>
      <Say y={370} start={at(scene, 0, 0.8)} size={50} color={C.amber}>(1, 6) → (2, 12)</Say>
      <Eq y={520} start={at(scene, 1, 0.3)} size={96} tex={'6 \\times 6 = 36'} />
    </>
  );
};

// sol1-rings data: ring -> shared-factor numbers (per arm) and good count
const SH = (m: number, n = 12) => Array.from({ length: m - 1 }, (_, i) => i + 1).filter((k) => gcd(m, k) > 1 && k <= n);
const ROWS1: { m: number; nums: string; tex: string }[] = [
  { m: 7, nums: '—', tex: '1' },
  { m: 8, nums: '2, 4, 6', tex: '2 \\cdot 3 + 1 = 7' },
  { m: 9, nums: '3, 6', tex: '2 \\cdot 2 + 1 = 5' },
  { m: 10, nums: '2, 4, 5, 6, 8', tex: '2 \\cdot 5 + 1 = 11' },
  { m: 11, nums: '—', tex: '1' },
  { m: 12, nums: '2, 3, 4, 6, 8, 9, 10', tex: '2 \\cdot 7 + 1 = 15' },
];
const ROW_IDX = [3, 4, 5, 6, 7, 9]; // narration line where each row appears
const ARM_IDX: Record<number, number> = { 8: 4, 9: 5, 10: 6, 12: 8 };
const CORNER_IDX: Record<number, number> = { 7: 3, 8: 4, 9: 5, 10: 6, 11: 7, 12: 9 };
const CUR_RING = [0, 7, 7, 7, 8, 9, 10, 11, 12, 12, 12];

const Rings: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const li = (() => {
    let k = 0;
    for (let i = 0; i < scene.lines.length; i++) if (f >= at(scene, i, 0)) k = i;
    return k;
  })();
  const lt = (i: number, t = 0.3) => f >= at(scene, i, t);
  const cur = CUR_RING[li];
  const st: St = (x, y) => {
    if (inBox(x, y, 6)) return { fill: GOOD };
    const m = Math.max(x, y);
    const corner = x === y;
    if (corner) return lt(CORNER_IDX[m]) ? { fill: GOOD } : undefined;
    const other = Math.min(x, y);
    const armIdx = ARM_IDX[m];
    if (armIdx !== undefined && gcd(m, other) > 1 && lt(armIdx)) return { fill: GOOD };
    return undefined;
  };
  const ty = (i: number) => 290 + i * 78;
  return (
    <>
      <Stage>
        <BoxRect b={6} o={1} />
        <Grid st={st}>
          {[7, 8, 9, 10, 11, 12].map((m) => (
            <LRing key={m} m={m} color={GREY} w={2.5} o={ease(f, 4, 14) * (cur === m ? 0 : 0.8)} dash="7 7" />
          ))}
          {cur >= 7 && <LRing m={cur} color={VIO} w={5} fill={C.violetSoft} o={ease(f, at(scene, li, 0), 8)} />}
          {li === 1 && (
            <>
              <Lbl p={pp(8.1, 3.5)} text="arm" color={VIO} size={40} o={ease(f, at(scene, 1, 0.4), 8)} />
              <Lbl p={pp(3.5, 8.25)} text="arm" color={VIO} size={40} o={ease(f, at(scene, 1, 0.55), 8)} />
              <Lbl p={pp(8.5, 7.4)} text="corner" color={VIO} size={40} o={ease(f, at(scene, 1, 0.7), 8)} />
            </>
          )}
          {li === 2 &&
            [1, 2, 3, 4, 5, 6].map((k) => (
              <g key={k}>
                <Lbl p={pp(7.55, k)} text={String(k)} color={C.muted} size={30} o={ease(f, at(scene, 2, 0.1 + k * 0.1), 8)} />
                <Lbl p={pp(k, 7.55)} text={String(k)} color={C.muted} size={30} o={ease(f, at(scene, 2, 0.1 + k * 0.1), 8)} />
              </g>
            ))}
        </Grid>
      </Stage>
      {/* table */}
      <div style={{ position: 'absolute', left: PX, top: 190, display: 'flex', fontSize: 38, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', ...fadeUp(f, 6) }}>
        <div style={{ width: 100 }}>ring</div>
        <div style={{ width: 425 }}>shares a factor</div>
        <div>good</div>
      </div>
      <div style={{ position: 'absolute', left: PX - 10, top: 244, width: 960, height: 4, background: C.line, opacity: ease(f, 6, 10) }} />
      {ROWS1.map((r, i) => {
        const s0 = at(scene, ROW_IDX[i], 0.1);
        const o = ease(f, s0, 10);
        const numsAt = r.m === 12 ? at(scene, 9, 0.05) : s0;
        return (
          <div key={r.m}>
            <div style={{ position: 'absolute', left: PX, top: ty(i), display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', opacity: o }}>
              <div style={{ width: 100, fontSize: 52, fontWeight: 900, color: VIO }}>{r.m}</div>
              <div style={{ width: 425, fontSize: 48, fontWeight: 800, color: r.nums === '—' ? C.muted : C.ink, opacity: ease(f, numsAt, 8) }}>{r.nums}</div>
              <Tex tex={r.tex} size={50} color={C.green} />
            </div>
          </div>
        );
      })}
      <Say y={ty(5)} x={PX + 100} start={at(scene, 8, 0.45)} size={48} color={C.muted} out={at(scene, 9, 0.05)}>
        not 1, 5, 7, 11
      </Say>
      <Eq y={ty(6) + 20} start={at(scene, 10, 0.15)} size={58} tex={'1 + 7 + 5 + 11 + 1 + 15 = 40'} />
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = at(scene, 1, 0.9);
  return (
    <>
      <Stage>
        <BoxRect b={6} o={1} />
        <Grid st={(x, y) => (goodDot(x, y, 12) ? { fill: GOOD } : undefined)} />
      </Stage>
      <Eq y={150} start={at(scene, 0, 0.1)} size={80} tex={'36 + 40 = 76'} />
      <Eq y={290} start={at(scene, 1, 0.1)} size={80} tex={'\\dfrac{76}{144} = \\dfrac{19}{36}'} />
      <div style={{ position: 'absolute', left: PX, top: 520, display: 'flex', flexWrap: 'wrap', gap: 20, width: 960 }}>
        {CH.map((c, i) => {
          const win = i === 2 ? ease(f, end, 8) : 0;
          return (
            <div key={i} style={{ ...fadeUp(f, at(scene, 1, 0.1), 10), background: win > 0 ? C.green : C.card, borderRadius: 18, padding: '8px 26px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', display: 'flex', alignItems: 'center' }}>
              <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12, color: win > 0 ? '#fff' : C.ink }}>{'ABCDE'[i]}</span>
              <Tex tex={c} size={52} color={win > 0 ? '#fff' : C.ink} />
            </div>
          );
        })}
      </div>
      <Answer x={1730} y={300} value="C" start={end} chime={CHIME} />
      <Confetti x={1500} y={330} start={end} seed={5} />
    </>
  );
};

// sol2 rows: lonely numbers per arm
const LON = (m: number, n = 12) => Array.from({ length: m - 1 }, (_, i) => i + 1).filter((k) => gcd(m, k) === 1 && k <= n);
const ROWS2: { m: number; nums: string; c: number }[] = [
  { m: 7, nums: '1–6', c: 6 },
  { m: 8, nums: '1, 3, 5, 7', c: 4 },
  { m: 9, nums: '1, 2, 4, 5, 7, 8', c: 6 },
  { m: 10, nums: '1, 3, 7, 9', c: 4 },
  { m: 11, nums: '1–10', c: 10 },
  { m: 12, nums: '1, 5, 7, 11', c: 4 },
];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ringLine = (m: number) => (m <= 8 ? 2 : m <= 10 ? 3 : 4);
  const st: St = (x, y) => {
    const m = Math.max(x, y);
    if (m < 7) return undefined;
    if (x === y) return f >= at(scene, 1, 0.5) ? { cross: true } : undefined;
    if (gcd(x, y) === 1 && f >= at(scene, ringLine(m), m % 2 === 1 ? 0.5 : 0.1)) return { ring: BAD, ringR: 9 };
    return undefined;
  };
  const ty = (i: number) => 260 + i * 64;
  const done = ease(f, at(scene, 6, 0), 10);
  return (
    <>
      <Stage>
        <Grid st={st}>
          {[7, 8, 9, 10, 11, 12].map((m) => (
            <LRing key={m} m={m} color={GREY} w={2.5} o={ease(f, 6, 14) * 0.8} dash="7 7" />
          ))}
        </Grid>
      </Stage>
      <div style={{ opacity: 1 - done }}>
        <div style={{ position: 'absolute', left: PX, top: 190, display: 'flex', fontSize: 38, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', ...fadeUp(f, at(scene, 0, 0.5)) }}>
          <div style={{ width: 120 }}>ring</div>
          <div style={{ width: 440 }}>no shared factor</div>
          <div>dots</div>
        </div>
        {ROWS2.map((r, i) => {
          const s0 = at(scene, ringLine(r.m), r.m % 2 === 1 ? 0.55 : 0.12);
          return (
            <div key={r.m} style={{ position: 'absolute', left: PX, top: ty(i), display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', ...fadeUp(f, s0, 10) }}>
              <div style={{ width: 120, fontSize: 52, fontWeight: 900, color: VIO }}>{r.m}</div>
              <div style={{ width: 440, fontSize: 48, fontWeight: 800 }}>{r.nums}</div>
              <div style={{ fontSize: 52, fontWeight: 900, color: BAD }}>{r.c}</div>
            </div>
          );
        })}
      </div>
      <Eq y={ty(6) + 10} x={PX} start={at(scene, 5, 0.1)} size={52} tex={'6 + 4 + 6 + 4 + 10 + 4 = 34'} out={at(scene, 6, 0)} />
      <Eq y={ty(6) + 90} x={PX} start={at(scene, 5, 0.65)} size={52} tex={'2 \\times 34 = 68'} color={BAD} out={at(scene, 6, 0)} />
      <Eq y={150} start={at(scene, 6, 0.02)} size={72} tex={'2 \\times 34 = 68'} color={BAD} />
      <Eq y={290} start={at(scene, 6, 0.15)} size={80} tex={'144 - 68 = 76'} color={C.green} />
      <Say y={440} start={at(scene, 6, 0.55)} size={64} color={C.green} weight={900}>✓ same answer</Say>
      <div style={{ position: 'absolute', left: PX - 10, top: 600, width: 960, background: C.card, border: `6px solid ${VIO}`, borderRadius: 28, padding: '20px 34px', boxShadow: '0 8px 30px rgba(123,97,255,0.15)', ...fadeUp(f, at(scene, 7, 0.4)) }}>
        <div style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>When would you pick this one?</div>
        <div style={{ fontSize: 50, fontWeight: 900, color: VIO }}>Pick it when the bad cases follow one simple rule</div>
      </div>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ start: number; out: number; tex: string; sub: string; size?: number }> = ({ start, out, tex, sub, size = 64 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (1 - ease(f, out, 8));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: PX - 10, top: 200, width: 960, background: C.card, border: `7px solid ${C.red}`, borderRadius: 30, padding: '26px 36px', boxShadow: '0 8px 30px rgba(239,67,67,0.15)', ...s, opacity: o }}>
      <div style={{ whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} color={C.red} /></div>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.ink, marginTop: 12 }}>{sub}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const li = (() => {
    let k = 0;
    for (let i = 0; i < scene.lines.length; i++) if (f >= at(scene, i, 0)) k = i;
    return k;
  })();
  const flash = li === 3 ? 0.5 + 0.5 * Math.sin((f - at(scene, 3, 0.1)) * 0.35) : 0;
  const four: Pt[] = [[1, 6], [5, 6], [6, 1], [6, 5]];
  const dbl: Pt[] = [[2, 12], [10, 12], [12, 2], [12, 10]];
  const st: St = (x, y) => {
    if (li === 0) return lonelyDot(x, y, 12) ? { ring: BAD, ringR: 9 } : undefined;
    if (li === 1) return inBox(x, y, 5) ? { fill: GOOD } : undefined;
    if (li === 2) {
      if (four.some((p) => p[0] === x && p[1] === y)) return { fill: C.amber, ring: C.amber, ringR: 11 };
      if (dbl.some((p) => p[0] === x && p[1] === y)) return { fill: GOOD, ring: GOOD };
      return inBox(x, y, 5) ? { fill: GOOD } : undefined;
    }
    if (li === 3) {
      if (!lonelyDot(x, y, 12)) return undefined;
      return Math.max(x, y) === 12 ? { ring: BAD, ringR: 9 + 4 * flash } : { ring: BAD, ringR: 9, o: 0.35 };
    }
    if (li === 4) return goodDot(x, y, 12) ? { fill: GOOD } : undefined;
    return undefined;
  };
  const inBoxRect = li === 1 || li === 2;
  return (
    <>
      <Stage>
        <BoxRect b={5} o={inBoxRect ? 1 : 0} />
        <Grid st={st}>
          {li === 2 && four.map((p, i) => <Hop key={i} a={pp(p[0], p[1])} b={pp(dbl[i][0], dbl[i][1])} o={ease(f, at(scene, 2, 0.15 + i * 0.15), 8)} bulge={i % 2 ? -26 : 26} />)}
          {li === 5 && (
            <>
              <Ray x={3} y={5} p={ease(f, at(scene, 5, 0), 18)} />
              <RingAt p={[3, 5]} color={VIO} o={ease(f, at(scene, 5, 0.05), 8)} />
              <RingAt p={[6, 10]} color={GOOD} o={ease(f, at(scene, 5, 0.6), 8)} />
              <Lbl p={pp(1.1, 3.9)} text="nothing here" color={C.muted} size={36} o={ease(f, at(scene, 5, 0.3), 8)} />
            </>
          )}
        </Grid>
      </Stage>
      <TrapCard start={at(scene, 0, 0.1)} out={at(scene, 1, 0)} tex={'\\dfrac{17}{36} = \\dfrac{68}{144}'} sub="the lonely dots: the opposite question" />
      <TrapCard start={at(scene, 1, 0.1)} out={at(scene, 2, 0)} tex={'\\dfrac{1}{2} = \\dfrac{72}{144}'} sub="only dots up to 5 double: a 5 × 5 box" />
      <TrapCard start={at(scene, 2, 0.05)} out={at(scene, 3, 0)} tex={'76 - 4 = 72'} sub="the box drops 4 dots that still double" />
      <TrapCard start={at(scene, 3, 0.1)} out={at(scene, 4, 0)} size={56} tex={'\\dfrac{7}{12} = \\dfrac{84}{144} = 144 - (68 - 8)'} sub="forgot ring 12's 8 lonely dots" />
      <TrapCard start={at(scene, 4, 0.1)} out={at(scene, 5, 0)} tex={'\\dfrac{23}{36} = \\dfrac{92}{144}'} sub="92 − 76 = 16 too many" />
      <TrapCard start={at(scene, 5, 0.05)} out={99999} tex={'(3,\\,5) \\to (6,\\,10)'} sub="look past the dot, too" />
    </>
  );
};

// ---------- variant ----------
const VG: React.FC<{ st?: St; app?: (x: number, y: number) => number; children?: React.ReactNode }> = ({ st, app, children }) => (
  <Grid n={10} st={st} app={app}>{children}</Grid>
);

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <VG app={(x, y) => ease(f, 4 + (x + y) * 1.2, 8)} />
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 260, background: C.card, border: `6px solid ${VIO}`, borderRadius: 30, padding: '30px 44px', boxShadow: '0 8px 30px rgba(123,97,255,0.15)', ...fadeUp(f, at(scene, 0, 0.35)) }}>
        <Tex tex={'x,\\, y \\in \\{1, 2, \\dots, 10\\}'} size={64} />
        <div style={{ fontSize: 62, fontWeight: 900, color: VIO, marginTop: 14 }}>100 dots</div>
      </div>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <VG />
      </Stage>
      <div style={{ position: 'absolute', left: 900, top: 130, background: C.card, border: `6px solid ${VIO}`, borderRadius: 30, padding: '20px 40px', boxShadow: '0 8px 30px rgba(123,97,255,0.15)', ...fadeUp(f, 0) }}>
        <Tex tex={'x,\\, y \\in \\{1, 2, \\dots, 10\\}'} size={56} />
        <span style={{ fontSize: 54, fontWeight: 900, color: VIO, marginLeft: 26 }}>100 dots</span>
      </div>
      <Countdown scene={scene} seconds={5} x={1420} y={590} tick={TICK} />
    </>
  );
};

const ROWS3: { m: number; nums: string; c: number }[] = [
  { m: 6, nums: '1, 5', c: 2 },
  { m: 7, nums: '1–6', c: 6 },
  { m: 8, nums: '1, 3, 5, 7', c: 4 },
  { m: 9, nums: '1, 2, 4, 5, 7, 8', c: 6 },
  { m: 10, nums: '1, 3, 7, 9', c: 4 },
];

const VSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowAt = (i: number) => at(scene, 1, 0.08 + i * 0.16);
  const st: St = (x, y) => {
    const m = Math.max(x, y);
    if (inBox(x, y, 5)) return { fill: GOOD };
    if (x !== y && gcd(x, y) === 1 && f >= rowAt(m - 6) + 6) return { ring: BAD, ringR: 9 };
    return undefined;
  };
  const ty = (i: number) => 240 + i * 70;
  const fin = at(scene, 2, 0);
  const tableOut = 1 - ease(f, fin, 10);
  const end = at(scene, 3, 0.92);
  return (
    <>
      <Stage>
        <BoxRect b={5} o={ease(f, 6, 16)} />
        <Grid n={10} st={st}>
          {[6, 7, 8, 9, 10].map((m) => (
            <LRing key={m} m={m} color={GREY} w={2.5} o={ease(f, at(scene, 0, 0.3), 12) * 0.8} dash="7 7" />
          ))}
        </Grid>
      </Stage>
      <Say y={150} start={at(scene, 0, 0.5)} size={48} out={fin}>5 × 2 = 10 fits, 6 × 2 = 12 doesn't</Say>
      <div style={{ opacity: tableOut }}>
        {ROWS3.map((r, i) => (
          <div key={r.m} style={{ position: 'absolute', left: PX, top: ty(i), display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', ...fadeUp(f, rowAt(i), 10) }}>
            <div style={{ width: 120, fontSize: 50, fontWeight: 900, color: VIO }}>{r.m}</div>
            <div style={{ width: 440, fontSize: 48, fontWeight: 800 }}>{r.nums}</div>
            <div style={{ fontSize: 50, fontWeight: 900, color: BAD }}>{r.c}</div>
          </div>
        ))}
        <Eq y={ty(5) + 20} start={at(scene, 1, 0.85)} size={56} tex={'2 + 6 + 4 + 6 + 4 = 22'} />
      </div>
      <Eq y={190} start={at(scene, 2, 0.1)} size={80} tex={'2 \\times 22 = 44'} color={BAD} />
      <Eq y={330} start={at(scene, 2, 0.6)} size={80} tex={'100 - 44 = 56'} color={C.green} />
      <Eq y={500} start={at(scene, 3, 0.15)} size={90} tex={'\\dfrac{56}{100} = \\dfrac{14}{25}'} color={C.green} />
      <Chime start={end} />
      <Confetti x={1400} y={560} start={end} seed={11} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const stops: Pt[] = [[0, 0], [2, 3], [4, 6], [6, 9], [8, 12]];
  const ic = (i: number) => ease(f, at(scene, 1, 0.1 + i * 0.35), 10);
  return (
    <>
      <Stage>
        <Grid st={(x, y) => (x === 4 && y === 6 ? { fill: VIO } : undefined)}>
          <Ray x={4} y={6} p={1} />
          {stops.slice(1).map((p, i) => (
            <RingAt key={i} p={p} color={p[0] === 4 ? VIO : GOOD} o={ease(f, at(scene, 0, 0.1 + i * 0.18), 8)} />
          ))}
          {stops.slice(1).map((p, i) => (
            <Hop key={`h${i}`} a={pp(stops[i][0], stops[i][1])} b={pp(p[0], p[1])} o={ease(f, at(scene, 0, 0.1 + i * 0.18), 8)} bulge={8} />
          ))}
        </Grid>
      </Stage>
      <Text x={PX} y={170} w={960} size={52} weight={900} color={VIO} style={fadeUp(f, at(scene, 0, 0.3))}>equal steps of the smallest dot</Text>
      <div style={{ position: 'absolute', left: PX - 10, top: 300, width: 960, display: 'flex', flexDirection: 'column', gap: 26 }}>
        <div style={{ background: C.card, borderRadius: 26, padding: '22px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 26, opacity: ic(0) }}>
          <svg width={150} height={110} viewBox="0 0 150 110">
            <circle cx={30} cy={90} r={6} fill={GREY} />
            <circle cx={110} cy={30} r={6} fill={GREY} />
            <circle cx={70} cy={60} r={6} fill={GREY} />
            <circle cx={70} cy={60} r={14} fill="none" stroke={GOOD} strokeWidth={4} />
            <path d="M 110 30 L 78 54" stroke={C.amber} strokeWidth={5} strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 50, fontWeight: 900 }}>shrinks <span style={{ color: C.muted, fontWeight: 700 }}>(shared factor)</span></div>
        </div>
        <div style={{ background: C.card, borderRadius: 26, padding: '22px 34px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 26, opacity: ic(1) }}>
          <svg width={150} height={110} viewBox="0 0 150 110">
            <circle cx={30} cy={90} r={6} fill={GREY} />
            <circle cx={70} cy={60} r={6} fill={GREY} />
            <circle cx={110} cy={30} r={6} fill={GREY} />
            <circle cx={110} cy={30} r={14} fill="none" stroke={GOOD} strokeWidth={4} />
            <path d="M 70 60 L 102 36" stroke={C.amber} strokeWidth={5} strokeLinecap="round" />
          </svg>
          <div style={{ fontSize: 50, fontWeight: 900 }}>doubles and fits</div>
        </div>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  stops: Stops,
  lonely: Lonely,
  rule: Rule,
  'sol1-box': Box,
  'sol1-rings': Rings,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-solve': VSolve,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the trap + ONE honest ray through (4, 6), no answer.
export const Thumb: React.FC = () => {
  const s = 44;
  const ox = 50;
  const oy = 592;
  const X = (x: number) => ox + s * x;
  const Y = (y: number) => oy - s * y;
  const t = 12.4 / 6;
  const dots: React.ReactNode[] = [];
  for (let x = 1; x <= 12; x++) for (let y = 1; y <= 12; y++) dots.push(<circle key={`${x}-${y}`} cx={X(x)} cy={Y(y)} r={7} fill={GREY} />);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Think It’s', <span style={{ color: C.red }}>17/36?</span>]}>
      <svg viewBox="0 0 640 640" style={{ width: '100%', height: '100%' }}>
        {dots}
        <line x1={X(0)} y1={Y(0)} x2={X(4 * t)} y2={Y(6 * t)} stroke={VIO} strokeWidth={5} strokeLinecap="round" />
        <circle cx={X(0)} cy={Y(0)} r={9} fill={C.bg} stroke={C.ink} strokeWidth={4} />
        <circle cx={X(4)} cy={Y(6)} r={16} fill="none" stroke={VIO} strokeWidth={6} />
        <text x={X(4 * t) + 26} y={Y(6 * t) + 14} fill={VIO} fontFamily={NUNITO} fontWeight={900} fontSize={84} textAnchor="middle" dominantBaseline="central">?</text>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
