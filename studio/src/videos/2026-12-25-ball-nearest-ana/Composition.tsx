import { Audio, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Mark } from '../../lib/ui';

export const SLUG = '2026-12-25-ball-nearest-ana';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ANA = '#7b61ff';
const BEN = '#3c9cf6';
const CAL = '#f59e0b';
const RED = '#ef4343';
const GRN = '#0cc281';
const INK = '#333333';
const FIELD = '#e4f5e8';
const PINKC = '#e0529c';
const L = at;
const NEVER = 1e9;

type P = [number, number];
const X = (x: number) => 190 + 135 * x;
const Y = (y: number) => 780 - 135 * y;
const pts = (p: P[]) => p.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');

const BALL: P = [2.1, 1.6];
const PP: P = [1, 2];
const ANA_PIECE: P[] = [[0, 0], [2, 0], [2, 1.5], [0, 2.5]];
const CAL_PIECE: P[] = [[0, 2.5], [2, 1.5], [2, 4], [0, 4]];
const LEFT: P[] = [[0, 0], [2, 0], [2, 4], [0, 4]];
const RIGHT: P[] = [[2, 0], [4, 0], [4, 4], [2, 4]];

// ---------------------------------------------------------------- figure primitives (math coordinates, y up)
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>{children}</svg>
);

const Poly: React.FC<{ p: P[]; color: string; op?: number; start?: number; dur?: number; stroke?: string; sw?: number; dash?: boolean; end?: number }> = ({ p, color, op = 0.25, start = -30, dur = 12, stroke, sw = 0, dash, end = NEVER }) => {
  const f = useCurrentFrame();
  const e = ease(f, start, dur) * (1 - ease(f, end, 10));
  if (e <= 0) return null;
  return <polygon points={pts(p)} fill={color} fillOpacity={op * e} stroke={stroke ?? 'none'} strokeWidth={sw} strokeOpacity={e} strokeDasharray={dash ? '14 10' : undefined} strokeLinejoin="round" />;
};

const Ln: React.FC<{ a: P; b: P; color?: string; w?: number; start?: number; dur?: number; dash?: boolean; op?: number; end?: number }> = ({ a, b, color = INK, w = 6, start = -30, dur = 16, dash, op = 1, end = NEVER }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  const o = op * (1 - ease(f, end, 10));
  if (p <= 0 || o <= 0) return null;
  const x2 = a[0] + (b[0] - a[0]) * p;
  const y2 = a[1] + (b[1] - a[1]) * p;
  return <line x1={X(a[0])} y1={Y(a[1])} x2={X(x2)} y2={Y(y2)} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '16 12' : undefined} opacity={o} />;
};

const Head: React.FC<{ tip: P; from: P; color: string; size?: number; o?: number }> = ({ tip, from, color, size = 22, o = 1 }) => {
  const dx = X(tip[0]) - X(from[0]);
  const dy = Y(tip[1]) - Y(from[1]);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  return <polygon points={`0,0 ${-size},${-size * 0.55} ${-size},${size * 0.55}`} fill={color} opacity={o} transform={`translate(${X(tip[0])} ${Y(tip[1])}) rotate(${ang})`} />;
};

const Arrow: React.FC<{ a: P; b: P; color: string; w?: number; start?: number; dur?: number; end?: number }> = ({ a, b, color, w = 8, start = -30, dur = 16, end = NEVER }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, dur);
  const o = 1 - ease(f, end, 10);
  if (p <= 0 || o <= 0) return null;
  const t: P = [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p];
  return (
    <g>
      <Ln a={a} b={t} color={color} w={w} op={o} />
      <Head tip={t} from={a} color={color} o={o} />
    </g>
  );
};

const Dot: React.FC<{ at: P; color: string; r?: number; start?: number; end?: number }> = ({ at: a, color, r = 13, start = -30, end = NEVER }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (1 - ease(f, end, 8));
  if (s <= 0) return null;
  return <circle cx={X(a[0])} cy={Y(a[1])} r={r * s} fill={color} stroke="#fff" strokeWidth={3} />;
};

const Ring: React.FC<{ at: P; color: string; start: number; r?: number }> = ({ at: a, color, start, r = 34 }) => {
  const f = useCurrentFrame();
  const t = (f - start) / 26;
  if (t < 0 || t > 1) return null;
  return <circle cx={X(a[0])} cy={Y(a[1])} r={r + t * 36} fill="none" stroke={color} strokeWidth={6} opacity={1 - t} />;
};

const Pin: React.FC<{ at: P; color: string; start?: number; r?: number }> = ({ at: a, color, start = -30, r = 1 }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * r;
  if (s <= 0) return null;
  const cx = X(a[0]);
  const cy = Y(a[1]);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s * 1.25})`}>
      <path d="M0 -4 C-18 -4 -20 20 -20 20 L20 20 C20 20 18 -4 0 -4Z" transform="translate(0 -22)" fill={color} stroke="#fff" strokeWidth={3} />
      <circle cx={0} cy={-38} r={13} fill={color} stroke="#fff" strokeWidth={3} />
    </g>
  );
};

const RightAngle: React.FC<{ at: P; u: P; v: P; s?: number; start: number; color?: string }> = ({ at: a, u, v, s = 30, start, color = INK }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  if (o <= 0) return null;
  const cx = X(a[0]);
  const cy = Y(a[1]);
  const un: P = [u[0] * s, -u[1] * s];
  const vn: P = [v[0] * s, -v[1] * s];
  return <path d={`M${cx + un[0]} ${cy + un[1]} L${cx + un[0] + vn[0]} ${cy + un[1] + vn[1]} L${cx + vn[0]} ${cy + vn[1]}`} fill="none" stroke={color} strokeWidth={5} opacity={o} />;
};

/** HTML label centred on a math point (offset in px). */
const Tg: React.FC<{ at: P; dx?: number; dy?: number; start?: number; end?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({ at: a, dx = 0, dy = 0, start = -30, end = NEVER, size = 48, color = INK, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: X(a[0]) + dx, top: Y(a[1]) + dy, transform: 'translate(-50%, -50%)', fontSize: size, fontWeight: weight, color, opacity: o, whiteSpace: 'nowrap', lineHeight: 1 }}>
      {children}
    </div>
  );
};

/** The square field with its labels. `cal` = where Cal stands ('M' or 'C'). */
const Field: React.FC<{ start?: number; four?: boolean; cal?: 'M' | 'C'; people?: number[]; calAt?: P; tickMC?: number; bare?: boolean }> = ({ start = -30, four = true, cal = 'M', people = [-30, -30, -30], calAt, tickMC = NEVER, bare }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 22);
  const calP: P = calAt ?? (cal === 'M' ? [2, 4] : [4, 4]);
  const tk = ease(f, tickMC, 8);
  return (
    <>
      <Svg>
        <polygon points={pts([[0, 0], [4, 0], [4, 4], [0, 4]])} fill={FIELD} fillOpacity={p} stroke={INK} strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        {tk > 0 && (
          <g stroke={INK} strokeWidth={6} opacity={tk}>
            <line x1={X(1)} y1={Y(4) - 16} x2={X(1)} y2={Y(4) + 16} />
            <line x1={X(3)} y1={Y(4) - 16} x2={X(3)} y2={Y(4) + 16} />
          </g>
        )}
        <Pin at={[0, 0]} color={ANA} start={people[0]} />
        <Pin at={[4, 0]} color={BEN} start={people[1]} />
        <Pin at={calP} color={CAL} start={people[2]} />
      </Svg>
      {!bare && (
        <>
          <Tg at={[0, 0]} dy={42} start={start + 10}>A</Tg>
          <Tg at={[4, 0]} dy={42} start={start + 10}>B</Tg>
          <Tg at={[4, 4]} dy={cal === 'C' ? -100 : -80} start={start + 10}>C</Tg>
          <Tg at={[0, 4]} dy={-80} start={start + 10}>D</Tg>
          {cal === 'M' && <Tg at={[2, 4]} dy={-92} start={start + 10}>M</Tg>}
          {four && <Tg at={[2, 0]} dy={42} start={start + 14} color={C.muted}>4</Tg>}
          <Tg at={[0, 0]} dx={-62} dy={-62} start={people[0]} color={ANA} size={40} weight={900}>Ana</Tg>
          <Tg at={[4, 0]} dx={62} dy={-62} start={people[1]} color={BEN} size={40} weight={900}>Ben</Tg>
          {cal === 'M' ? (
            <Tg at={calP} dx={72} dy={-36} start={people[2]} color={CAL} size={40} weight={900}>Cal</Tg>
          ) : (
            <Tg at={calP} dx={-80} dy={-36} start={people[2]} color={CAL} size={40} weight={900}>Cal</Tg>
          )}
        </>
      )}
    </>
  );
};

const Ball: React.FC<{ drop?: number; at?: P; showLine?: boolean }> = ({ drop = -100, at: a = BALL }) => {
  const f = useCurrentFrame();
  const d = f - drop;
  if (d < 0) return null;
  let off = 0;
  if (d < 20) off = -520 * (1 - (d / 20) ** 2);
  else if (d < 34) off = -34 * Math.sin((Math.PI * (d - 20)) / 14);
  const sh = d < 20 ? 0.4 + 0.6 * (d / 20) : 1;
  const cx = X(a[0]);
  const cy = Y(a[1]);
  return (
    <Svg>
      <ellipse cx={cx} cy={cy + 14} rx={22 * sh} ry={7 * sh} fill="#000" opacity={0.18 * sh} />
      <circle cx={cx} cy={cy + off - 2} r={16} fill={RED} stroke="#fff" strokeWidth={3} />
    </Svg>
  );
};

// ---------------------------------------------------------------- right panel
const Box: React.FC<{ x?: number; y: number; w?: number; start: number; end?: number; color?: string; size?: number; align?: 'left' | 'center'; children: React.ReactNode; style?: React.CSSProperties }> = ({ x = 880, y, w = 960, start, end = NEVER, color, size = 44, align = 'left', children, style }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 14) * (1 - ease(f, end, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, opacity: o, transform: `translateY(${(1 - ease(f, start, 14)) * 24}px)`, textAlign: align, background: C.card, borderRadius: 22, padding: '14px 28px', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', fontSize: size, fontWeight: 700, lineHeight: 1.3, borderLeft: color ? `10px solid ${color}` : undefined, ...style }}>
      {children}
    </div>
  );
};

const Rw: React.FC<{ y: number; start: number; tex: string; end?: number; color?: string; size?: number; x?: number; w?: number }> = ({ y, start, tex, end, color, size = 58, x = 880, w = 960 }) => (
  <Box x={x} y={y} w={w} start={start} end={end} style={{ whiteSpace: 'nowrap', fontSize: size, lineHeight: tex.includes('dfrac') ? 2.2 : 1.7, padding: tex.includes('dfrac') ? '14px 28px' : '6px 28px' }}>
    <Tex tex={tex} size={size} color={color} />
  </Box>
);

const Badge: React.FC<{ x: number; y: number; start: number; chime?: number; text: string }> = ({ x, y, start, chime, text }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  return (
    <>
      {chime !== undefined && (
        <Sequence from={chime} durationInFrames={60} layout="none">
          <Audio src={CHIME} volume={0.3} />
        </Sequence>
      )}
      {s > 0 && (
        <div style={{ position: 'absolute', left: x, top: y, background: C.green, color: '#fff', borderRadius: 999, padding: '14px 48px', fontSize: 92, fontWeight: 900, transform: `scale(${s})`, transformOrigin: 'left center', boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>
          {text}
        </div>
      )}
    </>
  );
};

const endOf = (scene: Scene, i: number) => scene.lines[i].from + scene.lines[i].frames - 14;

const CH = ['\\dfrac{3}{16}', '\\dfrac{1}{4}', '\\dfrac{5}{16}', '\\dfrac{1}{3}', '\\dfrac{3}{8}'];
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; cur?: number }> = ({ x, y, start, cur }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, alignItems: 'center' }}>
      {CH.map((t, i) => {
        const on = ease(f, start(i), 10);
        const lit = cur === undefined ? on : i === cur ? 1 : 0;
        return (
          <div key={i} style={{ background: C.card, borderRadius: 18, padding: '8px 18px', display: 'flex', alignItems: 'center', gap: 8, opacity: cur === undefined ? 0.4 + 0.6 * on : i === cur ? 1 : 0.4, boxShadow: lit > 0.5 ? `0 0 0 4px ${cur === undefined ? C.primary : cur === 1 ? GRN : RED}` : '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 32, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={t} size={50} />
          </div>
        );
      })}
    </div>
  );
};

const PROMPT = 'Ana, Ben and Cal stand in square field ABCD with side length 4: Ana at corner A, Ben at corner B, and Cal at M, the midpoint of side CD, as shown. A ball lands at a random point in the field. ';

// ================================================================ intro
const Intro: SceneComponent = ({ scene }) => {
  const pulse = at(scene, 1, 0.05);
  return (
    <>
      <Field four={false} bare />
      <Field start={-100} four={false} />
      <Ball drop={L(scene, 0, 0.35)} />
      <Svg><Ring at={[0, 0]} color={ANA} start={pulse} /></Svg>
      <Tg at={BALL} dy={-70} start={L(scene, 1, 0.1)} color={ANA} size={90} weight={900}>?</Tg>
      <Box x={900} y={300} w={900} start={L(scene, 0, 0.1)} align="center" style={{ fontSize: 76, fontWeight: 900 }}>
        <span style={{ color: ANA }}>Ana</span>, <span style={{ color: BEN }}>Ben</span>, <span style={{ color: CAL }}>Cal</span>
        <div style={{ fontSize: 58, marginTop: 6 }}>and one ball</div>
      </Box>
      <Box x={900} y={540} w={900} start={L(scene, 1, 0.1)} align="center" style={{ fontSize: 58, fontWeight: 900 }}>
        Closest to <span style={{ color: ANA }}>Ana</span>?
      </Box>
    </>
  );
};

// ================================================================ question
const Question: SceneComponent = ({ scene }) => (
  <>
    <Field start={L(scene, 0, 0.05)} people={[L(scene, 1, 0.1), L(scene, 1, 0.35), L(scene, 1, 0.65)]} tickMC={L(scene, 1, 0.7)} />
    <Ball drop={L(scene, 2, 0.25)} />
    <Box x={850} y={100} w={1020} start={2} size={40} style={{ lineHeight: 1.35 }}>
      {PROMPT}What is the probability that the ball is <Mark on={L(scene, 3, 0.15)}>closer to Ana than to Ben</Mark> and also <Mark on={L(scene, 3, 0.55)}>closer to Ana than to Cal</Mark>?
    </Box>
    <ChoiceRow x={850} y={620} start={(i) => L(scene, 4, 0.1 + 0.16 * i)} />
  </>
);

// ================================================================ asked
const Asked: SceneComponent = ({ scene }) => (
  <>
    <Field />
    <Ball />
    <Box x={900} y={150} w={880} start={L(scene, 0, 0.1)} color={BEN} size={52}>
      <span style={{ color: ANA }}>Ana</span> vs <span style={{ color: BEN }}>Ben</span>
    </Box>
    <Box x={900} y={290} w={880} start={L(scene, 0, 0.55)} color={CAL} size={52}>
      <span style={{ color: ANA }}>Ana</span> vs <span style={{ color: CAL }}>Cal</span>
    </Box>
    <Box x={900} y={440} w={880} start={L(scene, 1, 0.1)} size={52}>
      she must win <Mark on={L(scene, 1, 0.2)}>both</Mark>
    </Box>
    <Rw y={590} start={L(scene, 1, 0.45)} tex="\text{probability} = \dfrac{\text{Ana's area}}{\text{field area}}" size={56} w={960} />
  </>
);

// ================================================================ try1
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Field />
    <Ball />
    <Box x={800} y={90} w={640} start={2} size={34} style={{ lineHeight: 1.3 }}>
      {PROMPT}What is the probability that the ball is closer to Ana than to Ben and also closer to Ana than to Cal?
    </Box>
    <ChoiceRow x={850} y={700} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1690} y={400} tick={TICK} />
  </>
);

// ================================================================ sol1-ben
const SolBen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [L(scene, 0, 0.1), L(scene, 0, 0.4)], [1, -1], clamp);
  const b = interpolate(f, [L(scene, 0, 0.62), L(scene, 0, 0.92)], [0, 2], clamp);
  const sx = b > 0 ? -1 + b : a;
  const fold = f >= L(scene, 0, 0.1) && f < L(scene, 1, 0.0);
  const t1 = L(scene, 1, 0.1);
  return (
    <>
      <Field four={false} />
      <Svg>
        {fold && (
          <g transform={`translate(${X(2)} 0) scale(${sx} 1) translate(${-X(2)} 0)`}>
            <polygon points={pts(LEFT)} fill={ANA} fillOpacity={0.3} stroke={ANA} strokeWidth={5} />
            <circle cx={X(0)} cy={Y(0)} r={14} fill={ANA} stroke="#fff" strokeWidth={3} />
          </g>
        )}
        <Poly p={RIGHT} color="#9aa0ae" op={0.4} start={L(scene, 3, 0.1)} />
        <Poly p={LEFT} color={ANA} op={0.25} start={L(scene, 3, 0.1)} />
        <Ln a={[2, 0]} b={[2, 4]} color={INK} dash w={6} start={t1} />
        <Ln a={[2, 3]} b={[0, 0]} color={ANA} w={5} start={L(scene, 1, 0.45)} end={L(scene, 2, 0.1)} />
        <Ln a={[2, 3]} b={[4, 0]} color={BEN} w={5} start={L(scene, 1, 0.45)} end={L(scene, 2, 0.1)} />
        <Dot at={[2, 3]} color={INK} start={L(scene, 1, 0.35)} end={L(scene, 2, 0.1)} />
        <Ln a={[0.865, 1.59]} b={[1.135, 1.41]} color={INK} w={7} start={L(scene, 1, 0.7)} dur={6} end={L(scene, 2, 0.1)} />
        <Ln a={[2.865, 1.41]} b={[3.135, 1.59]} color={INK} w={7} start={L(scene, 1, 0.7)} dur={6} end={L(scene, 2, 0.1)} />
      </Svg>
      <Tg at={[1, 3.55]} start={L(scene, 2, 0.15)} color={ANA} size={40} weight={900}>Ana closer</Tg>
      <Tg at={[3, 3.55]} start={L(scene, 2, 0.35)} color={BEN} size={40} weight={900}>Ben closer</Tg>
      <Box x={900} y={160} w={880} start={L(scene, 0, 0.1)} color={ANA} size={52}>Fold A onto B</Box>
      <Box x={900} y={300} w={880} start={L(scene, 1, 0.1)} size={48}>The crease is a tie: same distance to A and B</Box>
      <Box x={900} y={490} w={880} start={L(scene, 3, 0.1)} color={GRN} size={52}>Keep the left half</Box>
    </>
  );
};

// ================================================================ shared figure for the Cal solutions
const Creases: React.FC<{ c1?: boolean; c2?: number; half?: number }> = ({ c1 = true, c2, half = -30 }) => (
  <Svg>
    <Poly p={LEFT} color={ANA} op={0.18} start={half} />
    {c1 && <Ln a={[2, 0]} b={[2, 4]} dash w={6} />}
    {c2 !== undefined && <Ln a={[0, 2.5]} b={[4, 0.5]} dash w={6} start={c2} dur={26} />}
  </Svg>
);

// ================================================================ sol1-cal
const SolCal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const th0 = Math.atan2(2, 1);
  const th = th0 - (Math.PI / 2) * ease(f, L(scene, 3, 0.2), 40);
  const k = Math.sqrt(5);
  const tipR: P = [PP[0] + k * Math.cos(th), PP[1] + k * Math.sin(th)];
  const showRot = f >= L(scene, 3, 0.05);
  return (
    <>
      <Field four={false} />
      <Creases c2={L(scene, 1, 0.3)} />
      <Svg>
        <Arrow a={[0, 0]} b={[2, 4]} color={INK} w={5} start={L(scene, 0, 0.2)} />
        <Dot at={PP} color={GRN} r={15} start={L(scene, 1, 0.15)} />
        {/* stairs */}
        <Arrow a={[0, 0]} b={[0, 4]} color={CAL} w={11} start={L(scene, 2, 0.1)} dur={14} />
        <Arrow a={[0, 4]} b={[2, 4]} color={CAL} w={11} start={L(scene, 2, 0.2)} dur={14} />
        <Arrow a={[0, 0]} b={[1, 0]} color={PINKC} w={11} start={L(scene, 2, 0.55)} dur={12} />
        <Arrow a={[1, 0]} b={[1, 2]} color={PINKC} w={11} start={L(scene, 2, 0.62)} dur={14} />
        {showRot && <Arrow a={PP} b={tipR} color={PINKC} w={11} start={L(scene, 3, 0.05)} dur={10} />}
        <Arrow a={[1, 2]} b={[2, 2]} color={BEN} w={9} start={L(scene, 4, 0.1)} dur={12} />
        <Arrow a={[2, 2]} b={[2, 1.5]} color={BEN} w={9} start={L(scene, 4, 0.2)} dur={10} />
        <Ln a={[1, 2]} b={[1, 0]} color={GRN} w={6} dash start={L(scene, 4, 0.45)} />
      </Svg>
      <Svg><RightAngle at={PP} u={[1 / Math.sqrt(5), 2 / Math.sqrt(5)]} v={[2 / Math.sqrt(5), -1 / Math.sqrt(5)]} start={L(scene, 1, 0.55)} /></Svg>
      <Tg at={PP} dx={-34} dy={-30} start={L(scene, 1, 0.15)} color={GRN} size={48}>P</Tg>
      <Tg at={[1, 1]} dx={40} start={L(scene, 4, 0.5)} color={GRN} size={52}>2</Tg>
      <Box x={900} y={110} w={880} start={L(scene, 0, 0.1)} end={L(scene, 2, 0.05)} color={CAL} size={50}>Fold A onto M</Box>
      <Box x={900} y={240} w={880} start={L(scene, 1, 0.1)} end={L(scene, 2, 0.05)} size={46}>Crease: through the halfway point P, at a right angle</Box>
      <Box x={900} y={400} w={560} start={L(scene, 1, 0.6)} end={L(scene, 2, 0.05)} size={48} style={{ color: C.muted }}>perpendicular bisector</Box>
      <Rw y={110} start={L(scene, 2, 0.1)} tex="A \to M:\; 2 \text{ across},\; 4 \text{ up}" color={undefined} size={54} w={900} />
      <Rw y={240} start={L(scene, 2, 0.55)} tex="A \to P:\; 1 \text{ across},\; 2 \text{ up}" size={54} w={900} />
      <Rw y={380} start={L(scene, 3, 0.5)} tex="\text{quarter turn: } 2 \text{ across},\; 1 \text{ down}" size={54} w={900} />
      <Rw y={520} start={L(scene, 4, 0.2)} tex="1 \text{ across},\; \dfrac12 \text{ down}" size={54} w={900} />
      <Rw y={705} start={L(scene, 4, 0.55)} tex="\text{height at } P: 2" size={54} w={600} />
    </>
  );
};

// ================================================================ sol1-ends
const SolEnds: SceneComponent = ({ scene }) => (
  <>
    <Field four={false} />
    <Creases c2={-30} />
    <Svg>
      <Dot at={[0, 2.5]} color={CAL} start={L(scene, 0, 0.1)} />
      <Dot at={[2, 1.5]} color={CAL} start={L(scene, 0, 0.35)} />
      <Ln a={[0, 0]} b={[0, 2.5]} color={ANA} w={14} start={L(scene, 1, 0.1)} />
      <Poly p={[[0, 2.5], [0, 4], [2, 4]]} color={CAL} op={0.18} start={L(scene, 2, 0.1)} stroke={CAL} sw={5} />
      <Ln a={[0, 2.5]} b={[2, 4]} color={RED} w={6} start={L(scene, 2, 0.3)} />
    </Svg>
    <Tg at={[0.6, 2.9]} start={L(scene, 0, 0.12)} end={L(scene, 2, 0.0)} color={INK} size={54}><Tex tex="2\dfrac12" size={54} /></Tg>
    <Tg at={[1.6, 1.15]} start={L(scene, 0, 0.4)} color={INK} size={54}><Tex tex="1\dfrac12" size={54} /></Tg>
    <Tg at={[0, 1.25]} dx={-62} start={L(scene, 1, 0.2)}><Tex tex="2\dfrac12" size={54} color={ANA} /></Tg>
    <Tg at={[0, 3.25]} dx={-62} start={L(scene, 2, 0.15)}><Tex tex="1\dfrac12" size={54} /></Tg>
    <Tg at={[1, 4]} dy={-40} start={L(scene, 2, 0.2)}><Tex tex="2" size={54} /></Tg>
    <Rw y={100} start={L(scene, 0, 0.15)} tex="2 + \dfrac12 = 2\dfrac12" size={54} w={700} />
    <Rw y={255} start={L(scene, 0, 0.45)} tex="2 - \dfrac12 = 1\dfrac12" size={54} w={700} />
    <Rw y={415} start={L(scene, 2, 0.4)} tex="2^2 + 1.5^2 = 6.25 = 2.5^2" size={56} w={960} />
    <Check x={900} y={550} start={L(scene, 2, 0.8)}>
      a tie: <span style={{ color: CAL }}>Cal</span> is also 2.5 away
    </Check>
  </>
);

// ================================================================ sol1-area
const SolArea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rot = 180 * ease(f, L(scene, 3, 0.55), 40);
  const TIP: P[] = [[0, 2], [0, 2.5], [1, 2]];
  const BODY: P[] = [[0, 0], [2, 0], [2, 1.5], [1, 2], [0, 2]];
  const q = L(scene, 5, 0);
  return (
    <>
      <Field four={false} />
      <Svg>
        <Ln a={[0, 2.5]} b={[4, 0.5]} dash w={6} />
        <Ln a={[2, 0]} b={[2, 4]} dash w={6} />
        <Arrow a={[1.3, 0.9]} b={[1.3, 1.75]} color={CAL} w={9} start={L(scene, 0, 0.1)} dur={14} end={L(scene, 1, 0.3)} />
        <Arrow a={[0.55, 0.5]} b={[1.8, 0.5]} color={BEN} w={9} start={L(scene, 0, 0.55)} dur={14} end={L(scene, 1, 0.3)} />
        <Poly p={BODY} color={ANA} op={0.3} start={L(scene, 1, 0.3)} />
        <g transform={`rotate(${rot} ${X(1)} ${Y(2)})`}>
          <Poly p={TIP} color={ANA} op={0.3} start={L(scene, 1, 0.3)} />
        </g>
        <Poly p={ANA_PIECE} color="none" op={0} start={L(scene, 1, 0.3)} stroke={ANA} sw={6} end={L(scene, 3, 0.55)} />
        <Ln a={[0, 2]} b={[2, 2]} color={INK} w={4} dash start={L(scene, 3, 0.2)} />
        <Dot at={PP} color={GRN} r={13} start={L(scene, 3, 0.2)} />
        <Poly p={[[0, 0], [2, 0], [2, 2], [0, 2]]} color="none" op={0} start={L(scene, 3, 0.55) + 40} stroke={GRN} sw={7} />
      </Svg>
      <Tg at={[1, 0]} dy={40} start={L(scene, 2, 0.2)} color={ANA}>2</Tg>
      <Tg at={[0, 1.25]} dx={-62} start={L(scene, 2, 0.45)} end={L(scene, 3, 0.55)}><Tex tex="2\dfrac12" size={54} color={ANA} /></Tg>
      <Tg at={[0, 1]} dx={-40} start={L(scene, 3, 0.55) + 40} color={GRN} size={54}>2</Tg>
      <Tg at={[2, 0.75]} dx={62} start={L(scene, 2, 0.7)} end={L(scene, 3, 0.55)}><Tex tex="1\dfrac12" size={54} color={ANA} /></Tg>
      <Rw y={100} start={L(scene, 3, 0.15)} tex="(2\dfrac12 + 1\dfrac12) \div 2 = 2" size={54} w={780} />
      <Rw y={290} start={L(scene, 3, 0.35)} tex="2 \times 2 = 4" size={54} w={560} />
      <Rw y={410} start={L(scene, 4, 0.2)} tex="4 \times 4 = 16" size={54} w={560} />
      <Rw y={530} start={q + 6} tex="\dfrac{4}{16} = \dfrac14" size={54} w={640} />
      <Badge x={900} y={720} start={q + 20} chime={endOf(scene, 5)} text="B) 1/4" />
    </>
  );
};

// ================================================================ sol2-spin
const SolSpin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rot = 180 * ease(f, L(scene, 2, 0.8), 40);
  const landed = f >= L(scene, 2, 0.8) + 40;
  return (
    <>
      <Field four={false} bare people={[NEVER, NEVER, NEVER]} />
      <Svg>
        <Poly p={RIGHT} color="#f6f7fb" op={1} start={L(scene, 0, 0.15)} />
        <Poly p={LEFT} color="none" op={0} start={-30} stroke={INK} sw={6} />
        <Ln a={[2, 0]} b={[2, 4]} dash w={5} />
        <Poly p={LEFT} color="none" op={0} start={L(scene, 2, 0.1)} stroke="#9aa0ae" sw={4} dash />
        <g transform={`rotate(${rot} ${X(1)} ${Y(2)})`}>
          <Poly p={ANA_PIECE} color={ANA} op={0.3} start={L(scene, 2, 0.1)} />
          <Poly p={CAL_PIECE} color={CAL} op={0.3} start={L(scene, 2, 0.1)} />
          <Ln a={[0, 2.5]} b={[2, 1.5]} dash w={5} start={L(scene, 2, 0.1)} />
          <Dot at={[0, 0]} color={ANA} r={20} />
          <Dot at={[2, 4]} color={CAL} r={20} />
        </g>
        <Ring at={[0, 0]} color={ANA} start={L(scene, 1, 0.1)} />
        <Ring at={[2, 4]} color={CAL} start={L(scene, 1, 0.25)} />
        <Dot at={PP} color={GRN} r={16} start={L(scene, 2, 0.35)} />
      </Svg>
      <Tg at={[0, 0]} dx={-62} dy={-62} start={-30} end={L(scene, 2, 0.8) + 30} color={ANA} size={40} weight={900}>Ana</Tg>
      <Tg at={[2, 4]} dx={72} dy={-36} start={-30} end={L(scene, 2, 0.8) + 30} color={CAL} size={40} weight={900}>Cal</Tg>
      {landed && (
        <>
          <Tg at={[0, 0]} dx={-62} dy={-62} start={L(scene, 3, 0.45)} color={CAL} size={40} weight={900}>Cal</Tg>
          <Tg at={[2, 4]} dx={72} dy={-36} start={L(scene, 3, 0.45)} color={ANA} size={40} weight={900}>Ana</Tg>
        </>
      )}
      <Tg at={[0, 0]} dy={42} start={L(scene, 0, 0.2)}>A</Tg>
      <Tg at={[0, 4]} dy={-80} start={L(scene, 0, 0.2)}>D</Tg>
      <Tg at={[2, 4]} dy={-92} start={L(scene, 0, 0.2)}>M</Tg>
      <Box x={900} y={160} w={880} start={L(scene, 0, 0.3)} size={52}>The left half is a rectangle</Box>
      <Box x={900} y={300} w={880} start={L(scene, 1, 0.3)} color={ANA} size={52}>Ana and Cal: opposite corners</Box>
      <Box x={900} y={440} w={880} start={L(scene, 2, 0.3)} color={GRN} size={52}>Pin at the center, spin half a turn</Box>
      <Box x={900} y={580} w={880} start={L(scene, 3, 0.4)} size={52}>It lands on itself: they swap places</Box>
    </>
  );
};

// ================================================================ sol2-half
const SolHalf: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rot = 180 * ease(f, L(scene, 0, 0.25), 45);
  const sh = (p: P[], dx: number): P[] => p.map(([x, y]) => [x + dx, y]);
  const shape = ANA_PIECE;
  return (
    <>
      <Field four={false} bare people={[NEVER, NEVER, NEVER]} />
      <Svg>
        <Poly p={RIGHT} color="#f6f7fb" op={1} />
        <Poly p={LEFT} color="none" op={0} stroke={INK} sw={6} />
        <Ln a={[2, 0]} b={[2, 4]} dash w={5} />
        <Poly p={LEFT} color="none" op={0} stroke="#9aa0ae" sw={4} dash />
        <g transform={`rotate(${rot} ${X(1)} ${Y(2)})`}>
          <Poly p={ANA_PIECE} color={ANA} op={0.3} />
          <Poly p={CAL_PIECE} color={CAL} op={0.3} />
          <Ln a={[0, 2.5]} b={[2, 1.5]} dash w={8} color={INK} />
        </g>
        <Dot at={PP} color={GRN} r={18} />
        <Ring at={PP} color={GRN} start={L(scene, 0, 0.25)} r={22} />
        {/* the two pieces side by side */}
        <Poly p={sh(shape, 5.5)} color={ANA} op={0.3} start={L(scene, 1, 0.2)} stroke={ANA} sw={5} />
        <Poly p={sh(shape, 8.15)} color={CAL} op={0.3} start={L(scene, 1, 0.35)} stroke={CAL} sw={5} />
      </Svg>
      <Tg at={[7.82, 1.0]} start={L(scene, 1, 0.3)} size={80} weight={900}>=</Tg>
      <Box x={880} y={110} w={900} start={L(scene, 1, 0.5)} end={L(scene, 3, 0.1)} color={ANA} size={50}>Ana = half of the left half</Box>
      <Rw y={262} start={L(scene, 2, 0.2)} tex="\dfrac12 \times \dfrac12 = \dfrac14" size={64} w={520} x={880} />
      <Check x={1440} y={310} start={L(scene, 2, 0.5)}>it matches</Check>
      <Sequence from={endOf(scene, 2)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      <Box x={880} y={110} w={520} start={L(scene, 3, 0.2)} color={GRN} size={40}>Opposite corners of the kept rectangle: spin</Box>
      <Box x={1420} y={110} w={440} start={L(scene, 3, 0.5)} color={BEN} size={40}>Anything else: fold and measure</Box>
    </>
  );
};

// ================================================================ traps
const WRONG: P[] = [[0, 0], [4, 0], [4, 0.5], [0, 2.5]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  let li = 0;
  for (let i = 0; i < scene.lines.length; i++) if (f >= scene.lines[i].from) li = i;
  const curChoice = [4, 4, 3, 3, 2, 0, 1][li];
  const BEN_P: P[] = [[2, 0], [4, 0], [4, 2.5], [2, 1.5]];
  const CAL_BIG: P[] = [[0, 4], [4, 4], [4, 2.5], [2, 1.5], [0, 2.5]];
  const o = (a: number, b: number) => ease(f, a, 10) * (1 - ease(f, b, 10));
  return (
    <>
      <Field four={false} people={[-30, L(scene, 0, 0.1) - 40, -30]} />
      <Svg>
        {/* E: only crease 2 */}
        <Poly p={WRONG} color={RED} op={0.22} start={L(scene, 0, 0.4)} end={L(scene, 3, 0.05)} />
        <Ln a={[0, 2.5]} b={[4, 0.5]} dash w={6} start={L(scene, 0, 0.3)} end={L(scene, 3, 0.25)} />
        {/* the true map */}
        <Ln a={[0, 2.5]} b={[2, 1.5]} dash w={6} start={L(scene, 3, 0.25)} dur={2} />
        <Poly p={ANA_PIECE} color={ANA} op={0.3} start={L(scene, 3, 0.3)} />
        <Poly p={BEN_P} color={BEN} op={0.3} start={L(scene, 3, 0.45)} end={L(scene, 4, 0.0)} />
        <Poly p={CAL_BIG} color={CAL} op={0.3} start={L(scene, 3, 0.6)} end={L(scene, 4, 0.0)} />
        <Ln a={[2, 0]} b={[2, 1.5]} dash w={6} start={L(scene, 3, 0.25)} end={L(scene, 4, 0.0)} />
        <Ln a={[2, 1.5]} b={[4, 2.5]} dash w={6} start={L(scene, 3, 0.35)} end={L(scene, 4, 0.0)} />
        {/* C and A */}
        <Poly p={[[0, 0], [2, 0], [2, 2.5], [0, 2.5]]} color={RED} op={0} start={L(scene, 4, 0.15)} end={L(scene, 5, 0.0)} stroke={INK} sw={5} />
        <Poly p={[[0, 2.5], [2, 2.5], [2, 1.5]]} color={RED} op={0.4} start={L(scene, 4, 0.3)} end={L(scene, 5, 0.0)} />
        <Poly p={[[0, 0], [2, 0], [2, 1.5], [0, 1.5]]} color={RED} op={0} start={L(scene, 5, 0.15)} end={L(scene, 6, 0.0)} stroke={INK} sw={5} />
        <Poly p={[[0, 1.5], [2, 1.5], [0, 2.5]]} color={RED} op={0.4} start={L(scene, 5, 0.3)} end={L(scene, 6, 0.0)} />
        <Poly p={ANA_PIECE} color={ANA} op={0.3} start={L(scene, 4, 0.0)} end={L(scene, 6, 0.0)} />
        <Ln a={[0, 2.5]} b={[2, 1.5]} color={GRN} w={14} start={L(scene, 6, 0.1)} />
      </Svg>
      <Tg at={[1, 0.7]} start={L(scene, 3, 0.35)} end={L(scene, 4, 0.0)} color={ANA} size={64} weight={900}><Tex tex="\dfrac14" size={64} color={ANA} /></Tg>
      <Tg at={[3, 0.9]} start={L(scene, 3, 0.5)} end={L(scene, 4, 0.0)} size={64} weight={900}><Tex tex="\dfrac14" size={64} color={BEN} /></Tg>
      <Tg at={[2.4, 3.2]} start={L(scene, 3, 0.65)} end={L(scene, 4, 0.0)} size={64} weight={900}><Tex tex="\dfrac12" size={64} color={CAL} /></Tg>
      <Tg at={[3, 0.1]} dy={-24} start={L(scene, 0, 0.5)} end={L(scene, 3, 0.05)} color={C.muted} size={60}>?</Tg>
      <ChoiceRow x={850} y={90} start={() => 0} cur={curChoice} />
      {/* E */}
      <Rw y={250} start={L(scene, 1, 0.1)} end={L(scene, 2, 0.0)} tex="2\dfrac12 \text{ and } \dfrac12 \;\to\; \text{average } 1\dfrac12" color={RED} size={54} w={960} />
      <Rw y={405} start={L(scene, 1, 0.5)} end={L(scene, 2, 0.0)} tex="4 \times 1\dfrac12 = 6" color={RED} size={54} w={560} />
      <Rw y={560} start={L(scene, 1, 0.8)} end={L(scene, 2, 0.0)} tex="\dfrac{6}{16} = \dfrac38" color={RED} size={54} w={560} />
      {/* D */}
      <Rw y={260} start={L(scene, 2, 0.2)} end={L(scene, 4, 0.0)} tex="\dfrac13 + \dfrac13 + \dfrac13" color={RED} w={760} />
      <Svg>
        <line x1={890} y1={380} x2={1240} y2={295} stroke={RED} strokeWidth={9} strokeLinecap="round" opacity={o(L(scene, 2, 0.6), L(scene, 4, 0.0))} />
      </Svg>
      {/* C */}
      <Rw y={260} start={L(scene, 4, 0.4)} end={L(scene, 5, 0.0)} tex="2 \times 2\dfrac12 = 5" color={RED} w={760} />
      <Rw y={420} start={L(scene, 4, 0.7)} end={L(scene, 5, 0.0)} tex="\dfrac{5}{16}" color={RED} w={360} />
      {/* A */}
      <Rw y={260} start={L(scene, 5, 0.4)} end={L(scene, 6, 0.0)} tex="2 \times 1\dfrac12 = 3" color={RED} w={760} />
      <Rw y={420} start={L(scene, 5, 0.7)} end={L(scene, 6, 0.0)} tex="\dfrac{3}{16}" color={RED} w={360} />
      <Box x={900} y={300} w={900} start={L(scene, 6, 0.2)} color={GRN} size={50}>Slanted top edge: use the average height, 2</Box>
    </>
  );
};

// ================================================================ variant
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = ease(f, L(scene, 0, 0.35), 40);
  const calP: P = [2 + 2 * t, 4];
  return (
    <>
      <Field cal="C" calAt={calP} />
      <Tg at={[2, 4]} dy={-92} start={-30} end={L(scene, 0, 0.35) + 30}>M</Tg>
      <Box x={850} y={150} w={1020} start={L(scene, 1, 0.1)} size={42} style={{ lineHeight: 1.35 }}>
        What is the probability that the ball is closer to Ana than to Ben and also closer to Ana than to Cal?
      </Box>
      <Box x={850} y={400} w={800} start={L(scene, 0, 0.5)} color={CAL} size={50}>Cal moves from M to corner C</Box>
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Field cal="C" />
    <Box x={820} y={110} w={640} start={2} size={38} style={{ lineHeight: 1.35 }}>
      What is the probability that the ball is closer to Ana than to Ben and also closer to Ana than to Cal?
    </Box>
    <Countdown scene={scene} seconds={5} x={1690} y={400} tick={TICK} />
  </>
);

// ================================================================ var-sol
const VarSol: SceneComponent = ({ scene }) => {
  const VP: P[] = [[0, 0], [2, 0], [2, 2], [0, 4]];
  const q = L(scene, 4, 0);
  return (
    <>
      <Field cal="C" four={false} />
      <Svg>
        <Poly p={LEFT} color={ANA} op={0.18} start={L(scene, 0, 0.2)} end={L(scene, 2, 0.2)} />
        <Ln a={[2, 0]} b={[2, 4]} dash w={6} start={L(scene, 0, 0.15)} />
        <Ln a={[0, 0]} b={[4, 4]} color={INK} w={3} op={0.4} start={L(scene, 1, 0.55)} />
        <Ln a={[0, 4]} b={[4, 0]} dash w={6} start={L(scene, 1, 0.2)} />
        <Poly p={VP} color={ANA} op={0.3} start={L(scene, 2, 0.1)} />
        <Ring at={[4, 4]} color={CAL} start={L(scene, 5, 0.3)} />
        <Poly p={LEFT} color="none" op={0} start={L(scene, 5, 0.1)} stroke={ANA} sw={7} />
      </Svg>
      <Svg><RightAngle at={[2, 2]} u={[0.7071, 0.7071]} v={[0.7071, -0.7071]} start={L(scene, 1, 0.7)} /></Svg>
      <Tg at={[0, 2]} dx={-40} start={L(scene, 2, 0.4)} color={ANA}>4</Tg>
      <Tg at={[2, 1]} dx={36} start={L(scene, 2, 0.6)} color={ANA}>2</Tg>
      <Rw y={100} start={L(scene, 3, 0.2)} tex="\dfrac{4 + 2}{2} = 3" size={54} w={520} />
      <Rw y={262} start={L(scene, 3, 0.6)} tex="3 \times 2 = 6" size={54} w={520} />
      <Rw y={382} start={q + 4} tex="\dfrac{6}{16} = \dfrac38" size={54} w={560} />
      <Badge x={900} y={552} start={q + 20} chime={endOf(scene, 4)} text="3/8" />
      <Box x={900} y={110} w={880} start={L(scene, 0, 0.2)} end={L(scene, 3, 0.1)} size={48}>Ben is the same: keep the left half</Box>
      <Box x={900} y={240} w={880} start={L(scene, 1, 0.3)} end={L(scene, 3, 0.1)} size={44}>Crease D to B: a tie between A and C</Box>
      <Box x={900} y={740} w={940} start={L(scene, 5, 0.3)} size={44} color={RED}>
        <span style={{ position: 'relative', marginRight: 14 }}>↻<span style={{ position: 'absolute', left: -4, right: -4, top: '50%', height: 6, background: RED, transform: 'rotate(-35deg)', borderRadius: 3 }} /></span>
        No spin: corner C is outside the left half
      </Box>
    </>
  );
};

// ================================================================ recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Field four={false} />
    <Svg>
      <Ln a={[2, 0]} b={[2, 4]} dash w={6} start={L(scene, 0, 0.1)} />
      <Ln a={[0, 2.5]} b={[4, 0.5]} dash w={6} start={L(scene, 0, 0.3)} dur={26} />
      <Poly p={ANA_PIECE} color={ANA} op={0.3} start={L(scene, 0, 0.7)} />
    </Svg>
    <Box x={900} y={250} w={900} start={L(scene, 1, 0.2)} color={ANA} size={50}>Draw the crease, keep your point's side</Box>
    <Rw y={420} start={L(scene, 1, 0.5)} tex="\dfrac{\text{piece}}{\text{whole}}" size={72} w={560} />
    <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-ben': SolBen,
  'sol1-cal': SolCal,
  'sol1-ends': SolEnds,
  'sol1-area': SolArea,
  'sol2-spin': SolSpin,
  'sol2-half': SolHalf,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'var-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null;

/** Thumb: plain square, three pins, one ball with a short drop trail. No creases, shading, distances or numbers. */
export const Thumb: React.FC = () => {
  const s = 120;
  const px = (x: number) => 70 + s * x;
  const py = (y: number) => 600 - s * y;
  const pin = (x: number, y: number, c: string) => (
    <g transform={`translate(${px(x)} ${py(y)}) scale(1.5)`}>
      <path d="M0 -4 C-18 -4 -20 20 -20 20 L20 20 C20 20 18 -4 0 -4Z" transform="translate(0 -22)" fill={c} stroke="#fff" strokeWidth={3} />
      <circle cx={0} cy={-38} r={13} fill={c} stroke="#fff" strokeWidth={3} />
    </g>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Who</span>, <span key="b">gets <span style={{ color: RED }}>it?</span></span>]}>
      <svg width={620} height={680} viewBox="0 0 620 680">
        <polygon points={`${px(0)},${py(0)} ${px(4)},${py(0)} ${px(4)},${py(4)} ${px(0)},${py(4)}`} fill={FIELD} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
        {pin(0, 0, ANA)}
        {pin(4, 0, BEN)}
        {pin(2, 4, CAL)}
        <g stroke={RED} strokeWidth={6} strokeLinecap="round" opacity={0.55} strokeDasharray="4 16">
          <line x1={px(2.1)} y1={py(1.6) - 120} x2={px(2.1)} y2={py(1.6) - 34} />
        </g>
        <ellipse cx={px(2.1)} cy={py(1.6) + 22} rx={30} ry={9} fill="#000" opacity={0.18} />
        <circle cx={px(2.1)} cy={py(1.6)} r={26} fill={RED} stroke="#fff" strokeWidth={5} />
      </svg>
    </ThumbFrame>
  );
};
