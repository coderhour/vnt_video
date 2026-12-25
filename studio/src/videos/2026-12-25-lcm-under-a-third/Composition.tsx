import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { Answer, Text } from '../../lib/ui';

export const SLUG = '2026-12-25-lcm-under-a-third';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const GREY = '#64748b';
const PUR = C.violet;
const GRN = C.primary;
const RED = C.red;
const OK = C.green;
const AMB = C.amber;
const NEVER = 1e9;
const tt = (scene: Scene) => (i: number, p = 0) => at(scene, i, p);

// ---------- primitives ----------
/** Absolutely-filled layer that fades in at s and out at o. */
const A: React.FC<{ s?: number; o?: number; dy?: number; z?: number; children: React.ReactNode }> = ({ s = 0, o = NEVER, dy = 16, z, children }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 12);
  const p = a * (1 - ease(f, o, 10));
  if (p < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, zIndex: z, opacity: p, transform: `translateY(${(1 - a) * dy}px)` }}>{children}</div>;
};

const Tx: React.FC<{ x: number; y: number; w?: number; size?: number; color?: string; s?: number; o?: number; weight?: number; children: React.ReactNode }> = ({ x, y, w = 1500, size = 64, color = C.ink, s = 0, o, weight = 800, children }) => (
  <A s={s} o={o}>
    <Text x={x} y={y} w={w} align="center" size={size} color={color} weight={weight} style={{ whiteSpace: 'nowrap' }}>{children}</Text>
  </A>
);

const Chip: React.FC<{ cx: number; y: number; color: string; size?: number; s?: number; o?: number; children: React.ReactNode }> = ({ cx, y, color, size = 56, s = 0, o, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: cx, top: y, transform: 'translateX(-50%)', background: color, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{children}</div>
  </A>
);

const Card: React.FC<{ x: number; y: number; w: number; h: number; s?: number; o?: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, s = 0, o, color, children }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: color ? `6px solid ${color}` : 'none', boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>{children}</div>
  </A>
);

/** Icon (tick or cross) centred at (x, y). */
const Icon: React.FC<{ x: number; y: number; ok: boolean; s?: number; o?: number; d?: number }> = ({ x, y, ok, s = 0, o, d = 84 }) => {
  const f = useCurrentFrame();
  const k = pop(f, s);
  return (
    <A s={s} o={o}>
      <svg width={d} height={d} viewBox="0 0 54 54" style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, transform: `scale(${Math.min(k, 1.15)})` }}>
        <circle cx={27} cy={27} r={27} fill={ok ? OK : RED} />
        {ok ? <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />}
      </svg>
    </A>
  );
};

/** Curved line between two x positions at height y; depth > 0 dips downward, < 0 bulges up. Draws itself over 20 frames. */
const Arc: React.FC<{ x1: number; x2: number; y: number; depth: number; color: string; s: number; o?: number; arrow?: boolean; op?: number; width?: number }> = ({ x1, x2, y, depth, color, s, o, arrow, op = 1, width = 7 }) => {
  const f = useCurrentFrame();
  const p = ease(f, s, 20);
  const mx = (x1 + x2) / 2;
  const cy = y + 2 * depth;
  const ang = Math.atan2(y - cy, x2 - mx);
  const hx = x2;
  const L = 22;
  const pts = [[hx, y], [hx - L * Math.cos(ang - 0.45), y - L * Math.sin(ang - 0.45)], [hx - L * Math.cos(ang + 0.45), y - L * Math.sin(ang + 0.45)]];
  return (
    <A s={s} o={o}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: op }}>
        <path d={`M ${x1} ${y} Q ${mx} ${cy} ${x2} ${y}`} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        {arrow && p > 0.85 && <polygon points={pts.map((q) => q.join(',')).join(' ')} fill={color} />}
      </svg>
    </A>
  );
};

/** Dashed vertical mirror line at x. */
const Mir: React.FC<{ x: number; y1: number; y2: number; s: number; o?: number; color?: string }> = ({ x, y1, y2, s, o, color = AMB }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x - 3, top: y1, height: y2 - y1, borderLeft: `6px dashed ${color}`, opacity: 0.85 }} />
  </A>
);

/** Bracket over [x1, x2] with a label. */
const Brk: React.FC<{ x1: number; x2: number; y: number; color: string; label: string; s: number; o?: number; size?: number }> = ({ x1, x2, y, color, label, s, o, size = 52 }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: x1, top: y, width: x2 - x1, height: 22, borderLeft: `6px solid ${color}`, borderRight: `6px solid ${color}`, borderTop: `6px solid ${color}`, borderRadius: '10px 10px 0 0', boxSizing: 'border-box' }} />
    <div style={{ position: 'absolute', left: x1, top: y - size * 1.35, width: x2 - x1, textAlign: 'center', fontSize: size, fontWeight: 900, color }}>{label}</div>
  </A>
);


// ---------- helpers for this video ----------
const bump = (f: number, s: number) => 1 + 0.09 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 22)));
const N = <i>n</i>;
const hl = (a: number): React.CSSProperties => ({ backgroundImage: `linear-gradient(${C.primarySoft}, ${C.primarySoft})`, backgroundSize: `${a * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 6px', fontWeight: a > 0 ? 900 : 700 });
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

const Frac: React.FC<{ top: React.ReactNode; bot: React.ReactNode; size?: number; topBg?: string; botRing?: string }> = ({ top, bot, size = 64, topBg, botRing }) => (
  <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', fontSize: size, fontWeight: 800, margin: '0 28px', verticalAlign: 'middle' }}>
    <div style={{ padding: '4px 16px', borderRadius: 14, background: topBg ?? 'transparent' }}>{top}</div>
    <div style={{ height: 6, alignSelf: 'stretch', background: C.ink, borderRadius: 3, margin: '6px 0' }} />
    <div style={{ padding: '4px 22px', borderRadius: 40, border: `6px solid ${botRing ?? 'transparent'}` }}>{bot}</div>
  </div>
);

/** The shared rule chip (kept up until the traps). */
const RuleChip: React.FC<{ s: number; o?: number }> = ({ s, o }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', right: 40, top: 100, background: C.card, border: `4px solid ${GRN}`, borderRadius: 18, padding: '4px 22px', fontSize: 40, fontWeight: 900, whiteSpace: 'nowrap' }}>
      lcm = <span style={{ whiteSpace: 'nowrap' }}>(a × b) ÷ gcd</span>
    </div>
  </A>
);

/** The pair card of the intro (also reused in sol1-link L6). */
const Pair: React.FC<{ x: number; y: number; w: number; h: number; a: string; b: string; color: string; sub: React.ReactNode; s: number; pulse?: number; ring?: number; size?: number }> = ({ x, y, w, h, a, b, color, sub, s, pulse = NEVER, ring = NEVER, size = 110 }) => {
  const f = useCurrentFrame();
  const r = ease(f, ring, 12);
  return (
    <A s={s}>
      <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 32, border: `8px solid ${color}`, boxShadow: r > 0 ? `0 0 0 ${14 * r}px ${C.primarySoft}, 0 8px 28px rgba(30,40,80,0.09)` : '0 8px 28px rgba(30,40,80,0.09)', transform: `scale(${bump(f, pulse)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        <div style={{ fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>{a}, {b}</div>
        <div style={{ fontSize: size * 0.5, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap' }}>{sub}</div>
      </div>
    </A>
  );
};

// ---------- question card + choices ----------
const LCM = String.raw`\operatorname{lcm}`;
const QCard: React.FC<{ x: number; y: number; w: number; h: number; size: number; gap?: number; m1?: number; m2?: number; m3?: number; m4?: number; s?: number }> = ({ x, y, w, h, size, gap = 12, m1 = NEVER, m2 = NEVER, m3 = NEVER, m4 = NEVER, s = -30 }) => {
  const f = useCurrentFrame();
  const gc = gap === 12 ? C.ink : PUR;
  const g = String.raw`\color{${gc}}{${gap}}`;
  return (
    <Card x={x} y={y} w={w} h={h} s={s}>
      <div style={{ padding: '24px 40px', fontSize: size, fontWeight: 700, lineHeight: 1.4 }}>
        <span style={hl(ease(f, m4, 18))}>For how many</span> positive integers <span style={hl(ease(f, m1, 18))}>{N} ≤ 100</span> is
        <div style={{ marginTop: 10, textAlign: 'center' }}>
          <span style={{ ...hl(ease(f, m2, 18)), display: 'inline-block', verticalAlign: 'middle' }}><Tex size={size * 1.25} tex={String.raw`${LCM}(n,\; n+${g})`} /></span>
          <span style={{ margin: '0 14px', fontSize: size * 1.25 }}>&lt;</span>
          <span style={{ ...hl(ease(f, m3, 18)), display: 'inline-block', verticalAlign: 'middle' }}><Tex size={size * 1.25} tex={String.raw`\dfrac{n(n+${g})}{3}`} /></span>
          <span style={{ fontSize: size * 1.25 }}> ?</span>
        </div>
      </div>
    </Card>
  );
};
const CH = ['25', '32', '33', '41', '50'];
const Chips: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; w?: number; gap?: number; win?: number }> = ({ x, y, start, pulse, size = 56, w = 235, gap = 24, win = NEVER }) => {
  const f = useCurrentFrame();
  const wn = ease(f, win, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap }}>
      {CH.map((c, i) => {
        const isC = i === 2 && wn > 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), width: w, boxSizing: 'border-box', background: isC ? OK : C.card, color: isC ? '#fff' : C.ink, borderRadius: 22, padding: '10px 0', fontSize: size, fontWeight: 900, textAlign: 'center', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap', transform: `scale(${pulse ? bump(f, pulse(i)) : 1})` }}>
            <span style={{ color: isC ? '#fff' : C.muted, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// ============================== intro ==============================
const Intro: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <Pair x={230} y={190} w={600} h={330} a="7" b="19" color={PUR} sub="lcm = ?" s={-30} pulse={t(0, 0.55)} />
      <Pair x={1090} y={190} w={600} h={330} a="8" b="20" color={GRN} sub="lcm = ?" s={-30} pulse={t(0, 0.88)} />
      <Tx x={960} y={310} w={200} size={72} color={C.muted} s={-30}>or</Tx>
      <Tx x={530} y={560} w={300} size={150} color={PUR} s={t(1, 0)}>?</Tx>
      <Tx x={1390} y={560} w={300} size={150} color={GRN} s={t(1, 0.05)}>?</Tx>
    </>
  );
};

// ============================== question ==============================
const Question: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <QCard x={160} y={110} w={1600} h={400} size={64} m1={t(0, 0.6)} m2={t(1, 0.45)} m3={t(1, 0.8)} m4={t(2, 0.05)} />
      <Chips x={299} y={640} start={(i) => t(3, 0.1 + i * 0.17)} pulse={(i) => t(3, 0.12 + i * 0.17)} size={60} w={250} />
    </>
  );
};

// ============================== asked ==============================
const Asked: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const tile = (x: number, label: string, s: number, col: string) => (
    <A s={s}>
      <div style={{ position: 'absolute', left: x - 90, top: 190, width: 180, height: 130, boxSizing: 'border-box', borderRadius: 24, border: `7px solid ${col}`, background: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{label}</div>
    </A>
  );
  return (
    <>
      <Tx x={960} y={70} size={84} s={t(0, 0.05)}>{N} = 12</Tx>
      {tile(720, '12', t(0, 0.25), PUR)}
      {tile(1200, '24', t(0, 0.4), GRN)}
      <Tx x={960} y={235} w={300} size={64} color={C.muted} s={t(0, 0.3)}>and</Tx>
      <Tx x={960} y={340} size={68} s={t(0, 0.6)}>lcm(12, 24) = <span style={{ color: GRN }}>24</span></Tx>
      <Tx x={960} y={420} size={68} s={t(1, 0.05)}>12 × 24 = 288</Tx>
      <Tx x={960} y={500} size={68} s={t(1, 0.55)}>288 ÷ 3 = <span style={{ color: PUR }}>96</span></Tx>
      <Tx x={960} y={585} size={72} s={t(2, 0.1)}>24 &lt; 96 <span style={{ color: OK }}>✓</span></Tx>
      <Tx x={960} y={670} size={56} color={OK} s={t(2, 0.25)}>{N} = 12 counts</Tx>
      <Chip cx={960} y={745} color={PUR} size={52} s={t(2, 0.6)}>How many {N} ≤ 100?</Chip>
    </>
  );
};

// ============================== pause cards ==============================
const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1250} h={430} size={50} s={0} />
    <Chips x={100} y={600} start={() => 0} size={48} w={220} gap={18} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1250} h={430} size={50} s={0} gap={18} />
    <Countdown scene={scene} seconds={5} x={1620} y={560} tick={TICK} />
  </>
);

// ============================== sol1-link ==============================
const FT: React.FC<{ cx: number; y: number; d: string; col?: string; s: number; o?: number }> = ({ cx, y, d, col, s, o }) => (
  <A s={s} o={o}>
    <div style={{ position: 'absolute', left: cx - 55, top: y, width: 110, height: 110, boxSizing: 'border-box', borderRadius: 22, background: col ?? '#fff', color: col ? '#fff' : C.ink, border: col ? 'none' : '4px solid #cbd2e0', fontSize: 70, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{d}</div>
  </A>
);
const Link: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const O = t(4, 0);
  const four = (extra?: React.CSSProperties) => <span style={{ color: GRN, ...extra }}>4</span>;
  const fade4 = 1 - 0.8 * ease(f, t(2, 0.1), 12);
  return (
    <>
      {/* L1: tiles */}
      <Tx x={720} y={85} w={300} size={64} s={t(0, 0.05)} o={O}>8 =</Tx>
      <FT cx={860} y={70} d="4" col={GRN} s={t(0, 0.1)} o={O} />
      <FT cx={990} y={70} d="2" s={t(0, 0.25)} o={O} />
      <Tx x={1250} y={85} w={300} size={64} s={t(0, 0.5)} o={O}>20 =</Tx>
      <FT cx={1410} y={70} d="4" col={GRN} s={t(0, 0.55)} o={O} />
      <FT cx={1540} y={70} d="5" s={t(0, 0.7)} o={O} />
      {/* L2: product */}
      <Tx x={960} y={185} size={60} s={t(1, 0.05)} o={O}>
        8 × 20 = {four({ background: C.primarySoft, borderRadius: 10, padding: '0 8px' })} × 2 × <span style={{ color: GRN, background: C.primarySoft, borderRadius: 10, padding: '0 8px', opacity: fade4 }}>4</span> × 5 = 160
      </Tx>
      <Tx x={960} y={262} size={46} color={GRN} s={t(1, 0.5)} o={O}>4 used twice</Tx>
      {/* L3: lcm */}
      <Tx x={960} y={335} size={60} s={t(2, 0.3)} o={O}>lcm = <span style={{ color: GRN }}>4</span> × 2 × 5 = <span style={{ color: PUR }}>40</span></Tx>
      <Tx x={960} y={410} size={60} s={t(2, 0.6)} o={O}>160 ÷ 4 = 40</Tx>
      <Tx x={1560} y={345} w={560} size={40} color={C.muted} s={t(2, 0.75)} o={O}>2 and 5 share nothing more</Tx>
      <Tx x={960} y={495} size={46} color={PUR} s={t(2, 0.45)} o={O}>lcm = least common multiple</Tx>
      {/* L4: gcd + rule */}
      <Tx x={960} y={555} size={46} color={GRN} s={t(3, 0.2)} o={O}>gcd = greatest common divisor</Tx>
      <A s={t(3, 0.6)} o={O}>
        <div style={{ position: 'absolute', left: 380, top: 615, width: 1160, height: 205, boxSizing: 'border-box', borderRadius: 26, border: `7px solid ${GRN}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex size={54} tex={String.raw`\operatorname{lcm}(a,b)=\dfrac{a\times b}{\gcd(a,b)}`} />
        </div>
      </A>
      <RuleChip s={O} />
      {/* L5 */}
      <Tx x={960} y={190} size={88} s={t(4, 0.12)} o={t(5, 0)}>gcd(7, 19) = <span style={{ color: GRN }}>1</span></Tx>
      <Tx x={960} y={330} size={88} s={t(4, 0.5)} o={t(5, 0)}>lcm = 7 × 19 = <span style={{ color: PUR }}>133</span></Tx>
      {/* L6 */}
      <Pair x={260} y={200} w={600} h={330} a="7" b="19" color={PUR} sub={<>lcm = <b style={{ color: PUR }}>133</b></>} s={t(5, 0)} ring={t(5, 0.5)} />
      <Pair x={1060} y={200} w={600} h={330} a="8" b="20" color={GRN} sub={<>lcm = <b style={{ color: GRN }}>40</b></>} s={t(5, 0.1)} />
      <Tx x={560} y={570} w={600} size={56} color={OK} s={t(5, 0.55)}>bigger lcm ✓</Tx>
    </>
  );
};

// ============================== sol1-test ==============================
const Test: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const top = (
    <span>
      {N}({N} + 12)
    </span>
  );
  const L2 = t(1, 0.1);
  const f = useCurrentFrame();
  const a = ease(f, L2, 14);
  const b = ease(f, t(1, 0.35), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', justifyContent: 'center', alignItems: 'center', ...fadeUp(f, t(0, 0.15)) }}>
        <Frac top={top} bot={<>gcd({N}, {N} + 12)</>} size={76} topBg={a > 0 ? `rgba(12,194,129,${0.2 * a})` : undefined} botRing={b > 0 ? `rgba(123,97,255,${b})` : undefined} />
        <span style={{ fontSize: 96, fontWeight: 900 }}>&lt;</span>
        <Frac top={top} bot="3" size={76} topBg={a > 0 ? `rgba(12,194,129,${0.2 * a})` : undefined} botRing={b > 0 ? `rgba(123,97,255,${b})` : undefined} />
      </div>
      <Tx x={960} y={510} size={46} color={C.muted} s={t(1, 0.1)} weight={700}>same top on both sides</Tx>
      <A s={t(1, 0.6)}>
        <div style={{ position: 'absolute', left: 560, top: 610, width: 800, height: 150, boxSizing: 'border-box', borderRadius: 26, border: `7px solid ${GRN}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 78, fontWeight: 900 }}>
          <span>gcd({N}, {N} + 12) &gt; 3</span>
        </div>
      </A>
      <RuleChip s={0} />
    </>
  );
};

// ============================== sol1-gap ==============================
const Gap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const X0 = 220;
  const U = 262;
  const px = (k: number) => X0 + k * U;
  const Y = 340;
  const labs = ['1', '2', '3', '4', '6', '12'];
  const f = useCurrentFrame();
  const gr = ease(f, t(4, 0.62), 12);
  return (
    <>
      {/* number line */}
      <A s={t(0, 0.05)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <line x1={X0 - 30} y1={Y} x2={px(5) + 80} y2={Y} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
          {[0, 2, 5].map((k) => <line key={k} x1={px(k)} y1={Y - 22} x2={px(k)} y2={Y + 22} stroke={C.ink} strokeWidth={7} strokeLinecap="round" />)}
        </svg>
        <Text x={px(0)} y={Y + 34} w={200} align="center" size={56} weight={900}>0</Text>
        <Text x={px(2)} y={Y + 34} w={200} align="center" size={56} weight={900}>{N}</Text>
        <Text x={px(5)} y={Y + 34} w={300} align="center" size={56} weight={900}>{N} + 12</Text>
      </A>
      {[0, 1, 2, 3, 4].map((k) => (
        <Arc key={k} x1={px(k) + 8} x2={px(k + 1) - 8} y={Y - 10} depth={-48} color={GRN} s={t(0, 0.2 + k * 0.1)} arrow />
      ))}
      {[0, 1, 2, 3, 4].map((k) => (
        <Tx key={k} x={(px(k) + px(k + 1)) / 2} y={Y - 128} w={120} size={52} color={GRN} s={t(0, 0.3 + k * 0.1)}><i>d</i></Tx>
      ))}
      {/* L2 gap bracket and pulses */}
      <A s={t(1, 0.1)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M ${px(2)} 470 L ${px(2)} 490 L ${px(5)} 490 L ${px(5)} 470`} stroke={PUR} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Text x={(px(2) + px(5)) / 2} y={504} w={500} align="center" size={56} weight={900} color={PUR}>gap = 12</Text>
      </A>
      {[2, 3, 4].map((k) => (
        <Arc key={k} x1={px(k) + 8} x2={px(k + 1) - 8} y={Y - 10} depth={-48} color={PUR} width={13} s={t(1, 0.45 + (k - 2) * 0.1)} o={t(2, 0)} />
      ))}
      <Tx x={960} y={600} size={60} s={t(1, 0.55)} o={t(2, 0)}><i>d</i> divides 12</Tx>
      {/* L3 reversed */}
      {[0, 1].map((k) => (
        <Arc key={k} x1={px(k) + 8} x2={px(k + 1) - 8} y={Y - 10} depth={-48} color={GRN} width={13} s={t(2, 0.15 + k * 0.08)} o={t(3, 0)} />
      ))}
      {[2, 3, 4].map((k) => (
        <Arc key={k} x1={px(k) + 8} x2={px(k + 1) - 8} y={Y - 10} depth={-48} color={PUR} width={13} s={t(2, 0.5 + (k - 2) * 0.08)} o={t(3, 0)} />
      ))}
      <Tx x={960} y={600} size={56} s={t(2, 0.3)} o={t(3, 0)}><i>d</i> divides {N} and 12 → lands on {N} + 12</Tx>
      {/* L4 */}
      <A s={t(3, 0.15)} o={t(4, 0)}>
        <div style={{ position: 'absolute', left: 380, top: 590, width: 1160, height: 120, boxSizing: 'border-box', borderRadius: 26, border: `7px solid ${GRN}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900 }}>
          <span>gcd({N}, {N} + 12) = gcd({N}, 12)</span>
        </div>
      </A>
      {/* L5 */}
      {labs.map((v, i) => (
        <A key={v} s={t(4, 0.35 + i * 0.07)}>
          <div style={{ position: 'absolute', left: 280 + i * 220, top: 600, width: 180, height: 100, boxSizing: 'border-box', borderRadius: 50, background: i < 3 ? `rgb(${Math.round(12 + (203 - 12) * gr)},${Math.round(194 + (210 - 194) * gr)},${Math.round(129 + (224 - 129) * gr)})` : GRN, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
        </A>
      ))}
      <Tx x={610} y={720} w={700} size={50} color={C.muted} s={t(4, 0.65)}>not &gt; 3</Tx>
      <RuleChip s={0} />
    </>
  );
};

// ============================== sol1-count ==============================
const CX = (i: number) => 960 + (i - 5.5) * 128;
const PASS = [3, 5, 7, 11];
const FAIL = [0, 1, 2, 4, 6, 8, 9, 10];
const RY = (r: number) => (r === 0 ? 126 : 258 + (r - 1) * 58);
const SLOT_Y = 192;
const Cell: React.FC<{ x: number; y: number; label: string; pass: boolean; s: number; fillAt?: number; size?: number }> = ({ x, y, label, pass, s, fillAt = s, size = 44 }) => {
  const f = useCurrentFrame();
  const a = ease(f, s, 10);
  const k = ease(f, fillAt, 10);
  if (a < 0.01) return null;
  const bg = pass ? `rgba(12,194,129,${k})` : `rgba(233,208,208,${k})`;
  return (
    <div style={{ position: 'absolute', left: x - 56, top: y, width: 112, height: y === 126 ? 56 : 52, opacity: a, boxSizing: 'border-box', borderRadius: 12, background: k > 0.02 ? bg : '#fff', border: k > 0.5 ? 'none' : '3px solid #cbd2e0', color: k > 0.5 && pass ? '#fff' : k > 0.5 ? '#8a5656' : C.ink, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {label}
    </div>
  );
};
const Count: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const G = t(6, 0.12);
  const passT = (c: number) => t(1, 0.1 + PASS.indexOf(c) * 0.22);
  const failT = (c: number) => t(2, 0.3 + FAIL.indexOf(c) * 0.05);
  const slot = (c: number, v: number, ok: boolean) => (
    <div key={c} style={{ position: 'absolute', left: CX(c) - 56, top: SLOT_Y, width: 112, height: 56, boxSizing: 'border-box', borderRadius: 12, border: `4px dashed ${ok && f >= passT(c) ? GRN : '#cbd2e0'}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 44, fontWeight: 900, color: ok ? GRN : GREY }}>
      {f >= (ok ? passT(c) : failT(c)) ? v : ''}
    </div>
  );
  const rowOf = (r: number) => (r === 8 ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  return (
    <A s={-30} o={G}>
      {/* header */}
      <A s={t(0, 0.1)}>
        <Text x={12} y={186} w={190} size={38} weight={800} color={C.muted} style={{ lineHeight: 1.1 }}>gcd with {12}</Text>
      </A>
      {/* row 0 */}
      {Array.from({ length: 12 }, (_, i) => (
        <Cell key={i} x={CX(i)} y={RY(0)} label={String(i + 1)} pass={PASS.includes(i)} s={t(0, 0.05 + i * 0.03)} fillAt={PASS.includes(i) ? passT(i) : failT(i)} />
      ))}
      <A s={t(0, 0.4)}>
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: CX(i) - 56, top: SLOT_Y, width: 112, height: 56, boxSizing: 'border-box', borderRadius: 12, border: '4px dashed #cbd2e0', background: '#fff' }} />
        ))}
      </A>
      {PASS.map((c) => slot(c, gcd(c + 1, 12), true))}
      {FAIL.map((c) => slot(c, gcd(c + 1, 12), false))}
      {/* rows 1..8 */}
      {[1, 2, 3, 4, 5, 6, 7, 8].map((r) =>
        rowOf(r).map((i) => (
          <Cell key={`${r}-${i}`} x={CX(i)} y={RY(r)} label={String(12 * r + i + 1)} pass={PASS.includes(i)} s={r === 8 ? t(5, 0.05 + i * 0.05) : t(3, 0.2 + (r - 1) * 0.1)} size={44} />
        )),
      )}
      {/* L4 arrow */}
      <A s={t(3, 0.08)} o={t(4, 0)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M 1748 152 Q 1778 206 1748 278`} stroke={PUR} strokeWidth={9} fill="none" strokeLinecap="round" />
          <polygon points="1748,292 1730,266 1766,266" fill={PUR} />
        </svg>
        <Text x={1790} y={186} w={120} size={44} weight={900} color={PUR}>+12</Text>
      </A>
      {/* L5 bracket */}
      <A s={t(4, 0.1)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d={`M 1740 ${RY(0)} L 1762 ${RY(0)} L 1762 ${RY(7) + 52} L 1740 ${RY(7) + 52}`} stroke={AMB} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <Text x={1772} y={330} w={140} size={46} weight={900} color={AMB} style={{ lineHeight: 1.1 }}>8 rows</Text>
      </A>
      <Tx x={560} y={765} w={700} size={56} s={t(4, 0.25)}>8 × 12 = 96</Tx>
      <Tx x={1360} y={765} w={700} size={56} color={GRN} s={t(4, 0.6)}>8 × 4 = 32</Tx>
      {/* L6 */}
      <Tx x={1210} y={706} w={900} size={44} s={t(5, 0.5)}>100 = 96 + 4 <span style={{ color: OK }}>✓</span> &nbsp; gcd(100, 12) = <span style={{ color: GRN }}>4</span></Tx>
    </A>
  );
};
const CountEnd: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const G = t(6, 0.12);
  return (
    <>
      <Tx x={900} y={160} w={1500} size={112} s={t(6, 0.1)}>32 + 1 = <span style={{ color: OK, opacity: ease(f, t(6, 0.64), 10) }}>33</span></Tx>
      <Chips x={299} y={520} start={() => G} size={60} w={250} win={t(6, 0.87)} />
      <Answer x={1560} y={330} value="33" start={t(6, 1)} chime={CHIME} />
    </>
  );
};
const Counting: SceneComponent = (p) => (
  <>
    <Count {...p} />
    <CountEnd {...p} />
  </>
);

// ============================== sol2 ==============================
const Sol2: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const C1 = { x: 800, y: 460 };
  const C2 = { x: 1120, y: 460 };
  const R = 280;
  const L2 = t(1, 0);
  const ov = [12, 24, 36, 48, 60, 72, 84, 96];
  return (
    <>
      <A s={t(0, 0.05)}>
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={C1.x} cy={C1.y} r={R} fill="rgba(123,97,255,0.10)" stroke={PUR} strokeWidth={8} />
          <circle cx={C2.x} cy={C2.y} r={R} fill="rgba(12,194,129,0.10)" stroke={GRN} strokeWidth={8} />
        </svg>
        <Text x={C1.x - 130} y={118} w={560} align="center" size={50} weight={900} color={PUR}>multiples of 4</Text>
        <Text x={C2.x + 130} y={118} w={560} align="center" size={50} weight={900} color={GRN}>multiples of 6</Text>
      </A>
      {/* L1 */}
      {['4', '6', '12'].map((v, i) => (
        <Chip key={v} cx={640 + i * 320} y={762} color={i === 2 ? AMB : PUR} size={56} s={t(0, 0.25 + i * 0.1)} o={t(0, 0.62)}>gcd = {v}</Chip>
      ))}
      <Tx x={960} y={762} size={58} s={t(0, 0.65)} o={L2}>4 divides {N} <span style={{ color: C.muted }}>or</span> 6 divides {N}</Tx>
      {/* L2 */}
      <Tx x={420} y={762} w={560} size={52} s={t(1, 0.1)} o={t(3, 0.5)}>4 | 12 <span style={{ color: OK }}>✓</span></Tx>
      <Tx x={940} y={762} w={560} size={52} s={t(1, 0.35)} o={t(3, 0.5)}>6 | 12 <span style={{ color: OK }}>✓</span></Tx>
      <Tx x={1500} y={762} w={700} size={52} color={GRN} s={t(1, 0.6)} o={t(3, 0.5)}>so gcd({N}, 12) ≥ 4</Tx>
      {/* L3 */}
      <Tx x={C1.x - R - 230} y={430} w={440} size={48} color={PUR} s={t(2, 0.25)}>100 ÷ 4 = 25</Tx>
      <Tx x={C2.x + R + 230} y={430} w={440} size={48} color={GRN} s={t(2, 0.62)}>6 × 16 = 96 → <span style={{ fontWeight: 900 }}>16</span></Tx>
      {/* L4 */}
      {ov.map((v, i) => (
        <Tx key={v} x={918 + (i % 2) * 84} y={350 + Math.floor(i / 2) * 58} w={90} size={42} color={AMB} s={t(3, 0.1 + i * 0.06)} weight={900}>{v}</Tx>
      ))}
      <Tx x={960} y={762} size={56} color={AMB} s={t(3, 0.55)} o={t(4, 0)}>8 counted twice</Tx>
      <Tx x={960} y={760} size={70} s={t(4, 0.2)} o={t(5, 0)}>25 + 16 − 8 = <span style={{ color: OK }}>33</span> <span style={{ color: OK }}>✓</span></Tx>
      {/* L6 */}
      <A s={t(5, 0.2)}>
        <div style={{ position: 'absolute', left: 190, top: 758, width: 760, height: 80, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `5px solid ${PUR}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900 }}>rows → see the pattern</div>
      </A>
      <A s={t(5, 0.55)}>
        <div style={{ position: 'absolute', left: 990, top: 758, width: 740, height: 80, boxSizing: 'border-box', borderRadius: 24, background: C.card, border: `5px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 46, fontWeight: 900 }}>two lists → fast</div>
      </A>
    </>
  );
};

// ============================== traps ==============================
const Trap: React.FC<{ x: number; y: number; head: string; s: number; children: React.ReactNode }> = ({ x, y, head, s, children }) => (
  <A s={s}>
    <div style={{ position: 'absolute', left: x, top: y, width: 560, height: 360, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: `6px solid ${RED}`, boxShadow: '0 8px 28px rgba(30,40,80,0.09)', overflow: 'hidden' }}>
      <div style={{ background: RED, color: '#fff', fontSize: 52, fontWeight: 900, padding: '8px 28px' }}>{head}</div>
      <div style={{ padding: '16px 28px', fontSize: 46, fontWeight: 800, lineHeight: 1.35 }}>{children}</div>
    </div>
  </A>
);
const Traps: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const fl = (s: number) => (Math.floor((f - s) / 8) % 2 === 0 && f >= s && f < s + 48 ? 1 : f >= s + 48 ? 1 : 0.35);
  return (
    <>
      <Trap x={80} y={120} head="A · 25" s={t(0, 0.05)}>
        <div>only multiples of 4</div>
        <div style={{ opacity: ease(f, t(0, 0.45), 10) }}>gcd(6, 18) = 6 &gt; 3 <span style={{ color: OK }}>✓</span></div>
        <div style={{ color: RED, opacity: ease(f, t(0, 0.65), 10) }}>6 is missing</div>
      </Trap>
      <Trap x={680} y={120} head="B · 32" s={t(1, 0.05)}>
        <div>8 × 4 = 32</div>
        <div style={{ color: RED, opacity: ease(f, t(1, 0.5), 10) }}>100 is missing</div>
      </Trap>
      <Trap x={1280} y={120} head="D · 41" s={t(2, 0.05)}>
        <div>25 + 16 = 41</div>
        <div style={{ fontSize: 42, color: AMB, opacity: fl(t(2, 0.35)), fontWeight: 900 }}>12 24 36 48<br />60 72 84 96</div>
        <div style={{ color: RED, fontSize: 40, opacity: ease(f, t(2, 0.6), 10) }}>counted twice</div>
      </Trap>
      <Trap x={80} y={488} head="E · 50" s={t(3, 0.05)}>
        <div>gcd = 3, 4, 6 or 12</div>
        <div>gcd ≥ 3 → 50</div>
        <div style={{ color: RED, opacity: ease(f, t(3, 0.6), 10) }}>3 let in</div>
      </Trap>
      <Trap x={680} y={488} head={'n = 3'} s={t(4, 0.05)}>
        <div style={{ fontSize: 44 }}>lcm(3, 15) = 15</div>
        <div style={{ fontSize: 44, opacity: ease(f, t(4, 0.4), 10) }}>45 ÷ 3 = 15</div>
        <div style={{ color: RED, opacity: ease(f, t(4, 0.7), 10) }}>15 &lt; 15 ✗</div>
      </Trap>
      <Trap x={1280} y={488} head="Just luck" s={t(5, 0.05)}>
        <div>100 ÷ 3 → 33</div>
        <div style={{ opacity: ease(f, t(5, 0.45), 10) }}>3 <span style={{ color: RED }}>✗</span> &nbsp; 4 <span style={{ color: OK }}>✓</span></div>
        <div style={{ fontSize: 46, opacity: ease(f, t(5, 0.7), 10) }}>gcd(4, 16) = 4 &gt; 3</div>
      </Trap>
    </>
  );
};

// ============================== variant ==============================
const Variant: SceneComponent = () => {
  return <QCard x={160} y={170} w={1600} h={420} size={68} gap={18} s={2} />;
};

// ============================== variant-sol ==============================
const VSol: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  const f = useCurrentFrame();
  const labs = ['1', '2', '3', '6', '9', '18'];
  const g = ease(f, t(0, 0.55), 12);
  return (
    <>
      <Tx x={960} y={40} size={84} color={PUR} s={t(0, 0.05)}>gap = 18</Tx>
      {labs.map((v, i) => (
        <A key={v} s={t(0, 0.2 + i * 0.05)}>
          <div style={{ position: 'absolute', left: 340 + i * 220, top: 150, width: 180, height: 100, boxSizing: 'border-box', borderRadius: 50, background: i < 3 ? `rgb(${Math.round(12 + 191 * g)},${Math.round(194 + 16 * g)},${Math.round(129 + 95 * g)})` : GRN, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{v}</div>
        </A>
      ))}
      <Tx x={900} y={310} w={1400} size={64} s={t(1, 0.2)}>6 × 16 = 96 → <span style={{ color: PUR }}>16</span></Tx>
      <Tx x={900} y={400} w={1400} size={64} s={t(1, 0.6)}>9 × 11 = 99 → <span style={{ color: GRN }}>11</span></Tx>
      <Tx x={900} y={500} w={1400} size={64} color={AMB} s={t(2, 0.3)}>18 36 54 72 90 → <span style={{ color: AMB }}>5</span></Tx>
      <Tx x={900} y={585} w={1400} size={42} color={C.muted} s={t(2, 0.55)}>18 = the first number on both lists</Tx>
      <Tx x={900} y={690} w={1400} size={92} s={t(3, 0.2)}>16 + 11 − 5 = <span style={{ color: OK, opacity: ease(f, t(3, 0.86), 10) }}>22</span></Tx>
      <Answer x={1660} y={560} value="22" start={t(3, 1)} chime={CHIME} />
    </>
  );
};

// ============================== recap ==============================
const Recap: SceneComponent = ({ scene }) => {
  const t = tt(scene);
  return (
    <>
      <A s={t(0, 0.1)}>
        <div style={{ position: 'absolute', left: 160, top: 190, width: 740, height: 190, boxSizing: 'border-box', borderRadius: 28, background: C.card, border: `7px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>lcm = product ÷ gcd</div>
      </A>
      <A s={t(0, 0.5)}>
        <div style={{ position: 'absolute', left: 1020, top: 190, width: 740, height: 190, boxSizing: 'border-box', borderRadius: 28, background: C.card, border: `7px solid ${PUR}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900 }}>gcd divides the gap</div>
      </A>
      <Tx x={960} y={470} size={76} s={t(1, 0.05)} o={t(1, 0.55)}>lcm({N}, {N} + 12)</Tx>
      {['4', '6', '12'].map((v, i) => (
        <Chip key={v} cx={660 + i * 300} y={620} color={GRN} size={72} s={t(1, 0.6 + i * 0.08)}>{v}</Chip>
      ))}
      <SignOff start={t(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-link': Link,
  'sol1-test': Test,
  'sol1-gap': Gap,
  'sol1-count': Counting,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ============================== thumbnail ==============================
export const Thumb: React.FC = () => {
  const card = (a: string, b: string, col: string) => (
    <div style={{ width: 600, height: 205, boxSizing: 'border-box', borderRadius: 32, border: `10px solid ${col}`, background: '#fff', boxShadow: '0 8px 24px rgba(30,40,80,0.12)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontSize: 100, fontWeight: 900, lineHeight: 1 }}>{a}, {b}</div>
      <div style={{ fontSize: 44, fontWeight: 800, color: C.muted, marginTop: 6 }}>lcm = ?</div>
    </div>
  );
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Which', 'Pair', <span key="w" style={{ color: RED }}>Wins?</span>]}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        {card('7', '19', PUR)}
        <div style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>VS</div>
        {card('8', '20', GRN)}
      </div>
    </ThumbFrame>
  );
};
