import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';

export const SLUG = '2026-12-01-odd-solutions-mirror';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const GOLD = '#f6c224';
const GOLD_D = '#c9971a';
const GREY = '#9aa1b0';
const soft = (hex: string, a = '26') => `${hex}${a}`;
const red = (s: string) => `{\\color{${C.red}}${s}}`;
const grn = (s: string) => `{\\color{${C.green}}${s}}`;
const vio = (s: string) => `{\\color{${C.violet}}${s}}`;
/** struck term (both the term and its sign) */
const cx = (s: string) => red(`\\cancel{${s}}`);

// ---------- the pit: maths plane, y up, origin (360, 420), 55 px per x, 22 px per y ----------
const OX = 360;
const OY = 420;
const SX = 55;
const SY = 22;
const X = (x: number) => OX + SX * x;
const Y = (y: number) => OY - SY * y;
const BOX = { l: 60, r: 1040, t: 140, b: 820 };
const XMIN = (BOX.l - OX) / SX;
const XMAX = (BOX.r - OX) / SX;
const f = (a: number, x: number) => x * x - a * x + a;
const coinsOf = (a: number) => range(23).map((i) => i - 6).filter((x) => f(a, x) < 0 && x >= -5 && x <= 12);
const rootsOf = (a: number): [number, number] | null => {
  const d = a * a - 4 * a;
  return d > 0 ? [(a - Math.sqrt(d)) / 2, (a + Math.sqrt(d)) / 2] : null;
};
const curve = (a: number, x1 = XMIN, x2 = XMAX, n = 300) =>
  range(n + 1)
    .map((i) => {
      const x = x1 + ((x2 - x1) * i) / n;
      return `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(f(a, x)).toFixed(1)}`;
    })
    .join(' ');

/** current slider value from a list of [frame, a] steps */
const aAt = (fr: number, steps: [number, number][]) => {
  let a = steps[0][1];
  for (const [t, v] of steps) if (fr >= t) a = v;
  return a;
};

// ---------- small helpers ----------
const Abs: React.FC<{ x: number; y: number; w?: number; start?: number; end?: number; o?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, w, start = 0, end, o = 1, align = 'left', style, children,
}) => {
  const fr = useCurrentFrame();
  const p = ease(fr, start, 14) * (end === undefined ? 1 : 1 - ease(fr, end, 10));
  if (p <= 0 || o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: align === 'center' && w ? x - w / 2 : x, top: y, width: w, textAlign: align, whiteSpace: 'nowrap', opacity: p * o, transform: `translateY(${(1 - p) * 20}px)`, ...style }}>
      {children}
    </div>
  );
};

const TexA: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; start?: number; end?: number; w?: number; align?: 'left' | 'center' }> = ({
  x, y, tex, size = 52, color, start = 0, end, w, align = 'left',
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} end={end}>
    <Tex tex={tex} size={size} color={color} />
  </Abs>
);

/** a row whose maths changes (e.g. terms get struck) at frame `swap` */
const TexSwap: React.FC<{ x: number; y: number; a: string; b: string; swap: number; size?: number; start?: number; end?: number }> = ({ x, y, a, b, swap, size = 52, start = 0, end }) => {
  const fr = useCurrentFrame();
  return (
    <Abs x={x} y={y} start={start} end={end}>
      <Tex tex={fr >= swap ? b : a} size={size} />
    </Abs>
  );
};

const Txt: React.FC<{ x: number; y: number; size?: number; color?: string; weight?: number; start?: number; end?: number; w?: number; align?: 'left' | 'center'; style?: React.CSSProperties; children: React.ReactNode }> = ({
  x, y, size = 46, color = C.ink, weight = 800, start = 0, end, w, align = 'left', style, children,
}) => (
  <Abs x={x} y={y} w={w} align={align} start={start} end={end} style={{ fontSize: size, fontWeight: weight, color, ...style }}>
    {children}
  </Abs>
);

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Card: React.FC<{ x: number; y: number; w: number; h?: number; start?: number; end?: number; ring?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  x, y, w, h, start = 0, end, ring, children, style,
}) => {
  const fr = useCurrentFrame();
  const p = ease(fr, start, 14) * (end === undefined ? 1 : 1 - ease(fr, end, 10));
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '20px 34px', boxShadow: '0 10px 36px rgba(30,40,80,0.08)', border: ring ? `6px solid ${ring}` : undefined, opacity: p, transform: `translateY(${(1 - p) * 24}px)`, ...style }}>
      {children}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; color: string; start: number; end?: number; size?: number; children: React.ReactNode }> = ({ x, y, color, start, end, size = 48, children }) => (
  <Abs x={x} y={y} start={start} end={end} style={{ background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900 }}>
    {children}
  </Abs>
);

// ---------- slider widget ----------
const Slider: React.FC<{ a: number }> = ({ a }) => {
  const k = (a + 100) / 200;
  return (
    <div style={{ position: 'absolute', left: 700, top: 44, width: 340, height: 92, boxSizing: 'border-box', background: C.card, borderRadius: 24, boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }}>
      <div style={{ position: 'absolute', left: 22, top: 2, fontSize: 52 }}>
        <Tex tex={`a = ${a}`} size={52} />
      </div>
      <div style={{ position: 'absolute', left: 20, right: 20, top: 78, height: 6, borderRadius: 3, background: C.line }} />
      <div style={{ position: 'absolute', left: 20 + k * 300 - 10, top: 71, width: 20, height: 20, borderRadius: 10, background: C.violet }} />
    </div>
  );
};

// ---------- the pit figure ----------
type PitProps = {
  a: number;
  coinAt?: number; // frame when the coins start popping (undefined = no coins)
  coinGap?: number;
  coinOnly?: number[]; // restrict to these x
  shade?: { from: number; x1?: number; x2?: number };
  labels?: number[];
  labelAt?: number;
  curveLabel?: number;
  mirror?: { at: number; x: number };
  glow?: number;
  fade?: number; // curve opacity
  children?: React.ReactNode;
};
const Pit: React.FC<PitProps> = ({ a, coinAt, coinGap = 6, coinOnly, shade, labels = [], labelAt = 0, mirror, glow, fade = 1, children }) => {
  const fr = useCurrentFrame();
  const coins = coinsOf(a).filter((x) => !coinOnly || coinOnly.includes(x));
  const rs = rootsOf(a);
  let shadePath = '';
  if (shade && rs) {
    const lo = Math.max(rs[0], shade.x1 ?? -99);
    const hi = Math.min(rs[1], shade.x2 ?? 99);
    if (hi > lo) shadePath = `${curve(a, lo, hi, 120)} L${X(hi)} ${Y(0)} L${X(lo)} ${Y(0)} Z`;
  }
  const mp = mirror ? ease(fr, mirror.at, 16) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          <clipPath id="pitclip">
            <rect x={BOX.l} y={BOX.t} width={BOX.r - BOX.l} height={BOX.b - BOX.t} rx={8} />
          </clipPath>
        </defs>
        <rect x={BOX.l} y={BOX.t} width={BOX.r - BOX.l} height={BOX.b - BOX.t} rx={22} fill={C.card} stroke={C.line} strokeWidth={4} />
        <g clipPath="url(#pitclip)">
          <line x1={X(0)} y1={BOX.t} x2={X(0)} y2={BOX.b} stroke={C.line} strokeWidth={3} />
          {shadePath && <path d={shadePath} fill={C.primary} opacity={0.2 * ease(fr, shade!.from, 18)} />}
          <path d={curve(a)} fill="none" stroke={C.primary} strokeWidth={7} strokeLinejoin="round" opacity={fade} />
        </g>
        <line x1={BOX.l + 4} y1={Y(0)} x2={BOX.r - 4} y2={Y(0)} stroke={C.ink} strokeWidth={4} />
        {range(18).map((i) => i - 5).map((x) => (
          <line key={x} x1={X(x)} y1={Y(0) - 8} x2={X(x)} y2={Y(0) + 8} stroke={C.ink} strokeWidth={3} />
        ))}
        {labels.map((x) => (
          <text key={x} x={X(x)} y={Y(0) - 16} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.ink} opacity={ease(fr, labelAt, 12)}>
            {x < 0 ? `−${-x}` : x}
          </text>
        ))}
        {mirror && (
          <g opacity={mp}>
            <line x1={X(mirror.x)} y1={BOX.t + 8} x2={X(mirror.x)} y2={BOX.b - 8} stroke={C.violet} strokeWidth={5} strokeDasharray="16 12" />
          </g>
        )}
        {coinAt !== undefined &&
          coins.map((x, i) => {
            const s = Math.max(0, pop(fr, coinAt + i * coinGap));
            if (s <= 0) return null;
            const g = glow === x ? 0.5 + 0.5 * Math.sin(fr / 5) : 0;
            return (
              <g key={x} transform={`translate(${X(x)} ${Y(-1)}) scale(${s})`}>
                {glow === x && <circle r={34 + 6 * g} fill={GOLD} opacity={0.35 + 0.25 * g} />}
                <circle r={19} fill={GOLD} stroke={GOLD_D} strokeWidth={4} />
                <circle r={10} fill="none" stroke={GOLD_D} strokeWidth={3} opacity={0.7} />
              </g>
            );
          })}
        {children}
      </svg>
      {coinAt !== undefined &&
        coins.slice(0, 8).map((x, i) => (
          <Sequence key={x} from={Math.max(0, coinAt + i * coinGap)} durationInFrames={14} layout="none">
            <Audio src={TICK} volume={0.1} />
          </Sequence>
        ))}
    </>
  );
};

/** a dot on the curve (x, y in maths units) with an optional stem to the axis */
const Dot: React.FC<{ x: number; y: number; color: string; start: number; stem?: boolean; r?: number }> = ({ x, y, color, start, stem = true, r = 13 }) => {
  const fr = useCurrentFrame();
  const s = Math.max(0, pop(fr, start));
  if (s <= 0) return null;
  return (
    <g>
      {stem && <line x1={X(x)} y1={Y(y)} x2={X(x)} y2={Y(0)} stroke={color} strokeWidth={3} strokeDasharray="6 6" opacity={Math.min(1, s)} />}
      <circle cx={X(x)} cy={Y(y)} r={r * s} fill={color} stroke="#fff" strokeWidth={3} />
    </g>
  );
};

const SvgText: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, start, color = C.ink, size = 46, anchor = 'start', children }) => {
  const fr = useCurrentFrame();
  const p = ease(fr, start, 12);
  if (p <= 0) return null;
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={900} fill={color} opacity={p} stroke="#fff" strokeWidth={8} paintOrder="stroke">
      {children}
    </text>
  );
};

/** an arc under the coins pairing x1 with x2 */
const Arc: React.FC<{ x1: number; x2: number; start: number; color?: string }> = ({ x1, x2, start, color = C.violet }) => {
  const fr = useCurrentFrame();
  const p = ease(fr, start, 18);
  if (p <= 0) return null;
  const xa = X(x1);
  const xb = X(x2);
  const y0 = Y(-1) + 24;
  const depth = 26 + (xb - xa) * 0.28;
  const d = `M${xa} ${y0} C${xa} ${y0 + depth} ${xb} ${y0 + depth} ${xb} ${y0}`;
  const len = 2 * depth + (xb - xa);
  return <path d={d} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />;
};

/** thick arrow along the curve from x1 toward x2 (a "keeps climbing" marker) */
const ArmArrow: React.FC<{ a: number; x1: number; x2: number; start: number; color?: string }> = ({ a, x1, x2, start, color = C.green }) => {
  const fr = useCurrentFrame();
  const p = ease(fr, start, 18);
  if (p <= 0) return null;
  const xe = x1 + (x2 - x1) * p;
  const dx = Math.sign(x2 - x1);
  const ex = X(xe);
  const ey = Y(f(a, xe));
  const slope = (f(a, xe + 0.01) - f(a, xe - 0.01)) / 0.02; // dy/dx in maths units
  const ang = Math.atan2(-slope * SY * dx, SX * dx);
  return (
    <g>
      <path d={curve(a, Math.min(x1, xe), Math.max(x1, xe), 40)} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" opacity={0.85} />
      <g transform={`translate(${ex} ${ey}) rotate(${(ang * 180) / Math.PI})`}>
        <path d="M0 0 L-26 -17 L-26 17 Z" fill={color} />
      </g>
    </g>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} start={start} ring={C.violet}>
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.5 }}>
      <Tex tex="-100 \le a \le 100" size={size} /> is a whole number. For how many values of <Tex tex="a" size={size} /> does{' '}
      <span style={{ whiteSpace: 'nowrap' }}><Tex tex="x^2 - ax + a < 0" size={size} /></span> have an <b>odd</b> number of{' '}
      <span style={{ whiteSpace: 'nowrap' }}>integer solutions <Tex tex="x" size={size} />?</span>
    </div>
  </Card>
);

const ChoiceRow: React.FC<{ x: number; y: number; size?: number; start?: (i: number) => number }> = ({ x, y, size = 48, start = () => 0 }) => {
  const fr = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, whiteSpace: 'nowrap' }}>
      {['50', '96', '98', '99', '101'].map((c, i) => {
        const p = ease(fr, start(i), 10);
        return (
          <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: C.card, borderRadius: 18, padding: '10px 14px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: size, marginRight: 6 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

// =====================================================================
// intro
// =====================================================================
const Intro: SceneComponent = ({ scene }) => {
  const fr = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const steps: [number, number][] = [[0, 3], [40, 5], [84, 8]];
  const a = aAt(fr, steps);
  const coinAt = a === 8 ? 90 : a === 5 ? 46 : undefined;
  return (
    <>
      <Slider a={a} />
      <Pit a={a} coinAt={coinAt} coinGap={7} labels={[]}>
        <SvgText x={X(4)} y={Y(1.8)} start={l(1, 0.45)} color={C.violet} size={96} anchor="middle">
          {a === 8 ? 'odd?' : ''}
        </SvgText>
      </Pit>
      <Txt x={1100} y={260} w={760} size={56} weight={900} start={l(0, 0.2)} style={{ whiteSpace: 'normal' }}>
        Slider <span style={{ color: C.violet }}>a</span> runs from −100 to 100
      </Txt>
      <TexA x={1100} y={440} tex={T`y = x^2 - ax + a`} size={68} start={l(1, 0.05)} />
      <Txt x={1100} y={580} w={760} size={48} color={C.muted} start={l(1, 0.35)} style={{ whiteSpace: 'normal' }}>
        Coins = whole numbers below the axis
      </Txt>
    </>
  );
};

// =====================================================================
// question
// =====================================================================
const Question: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Slider a={8} />
      <Pit a={8} coinAt={0} coinGap={0} labels={[]} />
      <QCard x={1060} y={110} w={840} size={48} start={l(0, 0.1)} />
      <ChoiceRow x={1060} y={700} size={48} start={(i) => (i < 3 ? l(4, 0.1 + i * 0.25) : l(5, 0.1 + (i - 3) * 0.3))} />
    </>
  );
};

// =====================================================================
// asked
// =====================================================================
const Asked: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Slider a={8} />
      <Pit a={8} coinAt={l(1, 0.25)} coinGap={8} shade={{ from: l(1, 0.05) }} labels={[2, 3, 4, 5, 6]} labelAt={l(1, 0.3)}>
        <SvgText x={80} y={Y(-6)} start={0} color={C.green} size={48}>y = x² − ax + a</SvgText>
      </Pit>
      <Txt x={1100} y={180} w={780} size={56} weight={900} start={l(0, 0.55)}>
        The curve is a <span style={{ color: C.primary }}>U-shaped pit</span>
      </Txt>
      <Txt x={1100} y={330} w={780} size={56} weight={900} start={l(1, 0.4)}>
        solutions = <span style={{ color: GOLD_D }}>coins</span>
      </Txt>
      <Card x={1100} y={500} w={760} start={l(2, 0.3)} ring={C.violet}>
        <div style={{ fontSize: 50, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
          <svg width={52} height={52}>
            <circle cx={26} cy={26} r={21} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="7 6" />
          </svg>
          0 coins → <span style={{ color: C.violet }}>even</span>
        </div>
      </Card>
    </>
  );
};

// =====================================================================
// pause scenes
// =====================================================================
const Pause1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={80} y={150} w={1180} size={52} start={0} />
    <ChoiceRow x={80} y={620} size={50} />
    <Countdown scene={scene} seconds={5} x={1580} y={560} tick={TICK} />
  </>
);

// =====================================================================
// sol1-secret
// =====================================================================
const Secret: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = 1090;
  return (
    <>
      <Slider a={8} />
      <Pit a={8} labels={[]}>
        <Dot x={1} y={1} color={C.green} start={l(4, 0.15)} />
        <Dot x={7} y={1} color={C.green} start={l(4, 0.3)} />
        <SvgText x={X(1) + 22} y={Y(1) - 4} start={l(4, 0.3)} color={C.green} size={48}>height 1</SvgText>
        <SvgText x={X(7) - 22} y={Y(1) - 58} start={l(4, 0.45)} color={C.green} size={48} anchor="end">height 1</SvgText>
      </Pit>
      <TexSwap x={P} y={150} a={T`x=1:\;\; 1 - a + a`} b={T`x=1:\;\; 1 ${cx('-a')} ${cx('+a')} = ${grn('\\boxed{1}')}`} swap={l(1, 0.28)} start={l(0, 0.5)} />
      <TexA x={P} y={290} tex={T`x=a-1:`} size={50} start={l(2, 0.3)} />
      <TexA x={P} y={365} tex={T`(a-1)^2 - a(a-1) + a`} size={50} start={l(2, 0.45)} />
      <TexSwap
        x={P}
        y={470}
        a={T`=\; a^2 - 2a + 1 - a^2 + a + a`}
        b={T`=\; ${cx('a^2')} ${cx('-2a')} + 1 ${cx('-a^2')} ${cx('+a')} ${cx('+a')}`}
        swap={l(3, 0.45)}
        start={l(3, 0.05)}
        size={48}
      />
      <TexA x={P} y={570} tex={T`=\; ${grn('\\boxed{1}')}`} start={l(3, 0.62)} />
    </>
  );
};

// =====================================================================
// sol1-right (a = 10)
// =====================================================================
const Right: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = 1090;
  return (
    <>
      <Slider a={10} />
      <Pit a={10} coinAt={l(5, 0.55)} coinGap={9} shade={{ from: l(3, 0.35), x1: 2, x2: 8 }} labels={[2, 3, 8]} labelAt={l(5, 0.55)}>
        <Dot x={1} y={1} color={C.green} start={0} />
        <Dot x={9} y={1} color={C.green} start={0} />
        <Dot x={2} y={-6} color={C.red} start={l(0, 0.55)} />
        <Dot x={8} y={-6} color={C.red} start={l(2, 0.55)} />
        <ArmArrow a={10} x1={1} x2={0} start={l(4, 0.15)} />
        <ArmArrow a={10} x1={9} x2={10.1} start={l(4, 0.35)} />
        <SvgText x={X(5)} y={Y(-6) + 60} start={l(2, 0.7)} color={C.red} size={48} anchor="middle">below 0</SvgText>
      </Pit>
      <TexA x={P} y={150} tex={T`x=2:\;\; 4 - 2a + a = 4 - a`} size={48} start={l(0, 0.55)} />
      <TexA x={P} y={220} tex={T`a>4 \;\Rightarrow\; ${red('4 - a < 0')}`} size={48} start={l(1, 0.12)} />
      <TexA x={P} y={290} tex={T`x=a-2:`} size={48} start={l(2, 0.1)} />
      <TexA x={P} y={360} tex={T`(a-2)^2 - a(a-2) + a`} size={48} start={l(2, 0.15)} />
      <TexSwap x={P} y={430} a={T`=\; a^2 - 4a + 4 - a^2 + 2a + a`} b={T`=\; ${cx('a^2')} - 4a + 4 ${cx('-a^2')} + 2a + a`} swap={l(2, 0.5)} size={48} start={l(2, 0.25)} />
      <TexA x={P} y={500} tex={T`=\; ${red('4 - a')}`} size={48} start={l(2, 0.7)} />
      <TexA x={P} y={590} tex={T`\text{coins: } 2, 3, \dots, a-2`} size={48} start={l(5, 0.3)} />
      <TexA x={P} y={665} tex={T`${grn('a - 3')} \text{ coins}`} size={56} start={l(5, 0.7)} />
      <TexA x={P} y={750} tex={T`a=10:\;\; 10 - 3 = ${grn('7')} \text{ coins}`} size={52} start={l(6, 0.45)} />
    </>
  );
};

// =====================================================================
// sol1-left (a = -3)
// =====================================================================
const Left: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = 1090;
  return (
    <>
      <Slider a={-3} />
      <Pit a={-3} coinAt={l(2, 0.6)} coinGap={9} labels={[-3, 0]} labelAt={l(2, 0.6)} shade={{ from: l(2, 0.55) }}>
        <Dot x={0} y={-3} color={C.red} start={l(0, 0.5)} />
        <Dot x={-3} y={-3} color={C.red} start={l(1, 0.5)} />
        <Dot x={-4} y={1} color={C.green} start={l(2, 0.2)} />
        <Dot x={1} y={1} color={C.green} start={l(2, 0.35)} />
        <SvgText x={X(-4) + 16} y={Y(1) - 64} start={l(2, 0.35)} color={C.green} size={48}>height 1</SvgText>
        <SvgText x={X(1) + 22} y={Y(1) - 20} start={l(2, 0.35)} color={C.green} size={48}>height 1</SvgText>
      </Pit>
      <TexA x={P} y={150} tex={T`x=0:\;\; ${red('a < 0')}`} size={50} start={l(0, 0.55)} />
      <TexSwap x={P} y={250} a={T`x=a:\;\; a^2 - a^2 + a`} b={T`x=a:\;\; ${cx('a^2')} ${cx('-a^2')} + a = ${red('a')}`} swap={l(1, 0.5)} size={50} start={l(1, 0.3)} />
      <TexA x={P} y={400} tex={T`\text{coins: } a, \dots, 0`} size={50} start={l(3, 0.05)} />
      <TexA x={P} y={490} tex={T`${grn('1 - a')} \text{ coins}`} size={56} start={l(3, 0.15)} />
      <TexA x={P} y={610} tex={T`a=-3:\;\; 1 - (-3) = ${grn('4')} \text{ coins}`} size={50} start={l(3, 0.55)} />
    </>
  );
};

// =====================================================================
// sol1-middle (a = 2, then 0 and 4)
// =====================================================================
const Middle: SceneComponent = ({ scene }) => {
  const fr = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a = aAt(fr, [[0, 2], [l(2, 0.3), 0], [l(2, 0.62), 4]]);
  const P = 1090;
  const vx = a / 2;
  const vy = a - (a * a) / 4;
  return (
    <>
      <Slider a={a} />
      <Pit a={a} labels={[]}>
        <line x1={X(vx)} y1={Y(vy)} x2={X(vx)} y2={Y(0)} stroke={C.violet} strokeWidth={4} strokeDasharray="8 8" opacity={ease(fr, l(0, 0.4), 12)} />
        <Dot x={vx} y={vy} color={C.violet} start={l(0, 0.4)} stem={false} r={14} />
      </Pit>
      <TexA x={P} y={150} tex={T`\text{lowest point: } x = \dfrac{a}{2}`} size={50} start={l(0, 0.5)} />
      <TexA x={P} y={270} tex={T`f(\tfrac a2) = \dfrac{a^2}{4} - \dfrac{a^2}{2} + a`} size={48} start={l(1, 0.15)} />
      <TexA x={P} y={420} tex={T`= a - \dfrac{a^2}{4}`} size={52} start={l(1, 0.55)} />
      <TexA x={P} y={580} tex={T`0 \le a \le 4 \;\Rightarrow\; a - \dfrac{a^2}{4} \ge 0`} size={50} start={l(2, 0.08)} />
      <Card x={P} y={740} w={560} start={l(2, 0.55)} ring={GREY}>
        <div style={{ fontSize: 50, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
          <svg width={52} height={52}>
            <circle cx={26} cy={26} r={21} fill="none" stroke={GREY} strokeWidth={5} strokeDasharray="7 6" />
          </svg>
          0 coins (even)
        </div>
      </Card>
    </>
  );
};

// =====================================================================
// sol1-count
// =====================================================================
const NL = { x0: 130, x1: 1790, y: 450 };
const nlx = (v: number) => NL.x0 + ((v + 100) / 200) * (NL.x1 - NL.x0);
const Count: SceneComponent = ({ scene }) => {
  const fr = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TexA x={100} y={130} tex={T`a \ge 5:\;\; a - 3 \text{ coins}`} size={54} start={0} />
      <TexA x={100} y={200} tex={T`a \le -1:\;\; 1 - a \text{ coins}`} size={54} start={0} />
      <TexA x={100} y={270} tex={T`0 \text{ to } 4:\;\; 0 \text{ coins}`} size={54} start={0} />
      <TexA x={1050} y={130} tex={T`a - 3 \text{ odd} \iff ${grn('a \\text{ even}')}`} size={54} start={l(0, 0.5)} />
      <TexA x={1050} y={200} tex={T`1 - a \text{ odd} \iff ${grn('a \\text{ even}')}`} size={54} start={l(1, 0.35)} />
      <TexA x={1050} y={270} tex={T`{\color{#9aa1b0}a = 0, 2, 4:\; \text{0 coins}}`} size={54} start={l(2, 0.3)} />
      {/* number line */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <g opacity={ease(fr, l(2, 0.15), 14)}>
          <line x1={NL.x0 - 20} y1={NL.y} x2={NL.x1 + 20} y2={NL.y} stroke={C.ink} strokeWidth={4} />
          {range(101).map((i) => {
            const v = -100 + 2 * i;
            const bad = v === 0 || v === 2 || v === 4;
            const p = ease(fr, l(2, 0.15) + i * 0.4, 8);
            return <circle key={i} cx={nlx(v)} cy={NL.y} r={bad ? 9 : 5.5} fill={bad ? C.red : C.primary} opacity={p} />;
          })}
        </g>
        {[0, 2, 4].map((v, i) => {
          const p = ease(fr, l(2, 0.45 + i * 0.1), 10);
          return (
            <path key={v} d={`M${nlx(v) - 14} ${NL.y - 34} L${nlx(v) + 14} ${NL.y - 8} M${nlx(v) + 14} ${NL.y - 34} L${nlx(v) - 14} ${NL.y - 8}`} stroke={C.red} strokeWidth={5} strokeLinecap="round" opacity={p} />
          );
        })}
        {/* braces */}
        {[
          { x1: nlx(-100), x2: nlx(-2), s: 3.1 },
          { x1: nlx(2), x2: nlx(100), s: 3.25 },
        ].map((b, i) => {
          const p = ease(fr, l(3, 0.28 + i * 0.12), 14);
          return <path key={i} d={`M${b.x1} ${NL.y + 28} Q${b.x1} ${NL.y + 52} ${(b.x1 + b.x2) / 2} ${NL.y + 52} Q${b.x2} ${NL.y + 52} ${b.x2} ${NL.y + 28}`} fill="none" stroke={C.violet} strokeWidth={5} opacity={p} />;
        })}
      </svg>
      <Txt x={nlx(-100)} y={NL.y + 62} w={200} align="center" size={48} color={C.muted} start={l(2, 0.2)}>−100</Txt>
      <Txt x={nlx(100)} y={NL.y + 62} size={48} color={C.muted} w={200} align="center" start={l(2, 0.2)}>100</Txt>
      <Txt x={nlx(0)} y={NL.y - 92} w={400} align="center" size={48} color={C.red} start={l(2, 0.6)}>0, 2, 4 struck</Txt>
      <Txt x={nlx(-50)} y={NL.y + 62} w={400} align="center" size={52} color={C.violet} start={l(3, 0.3)}>50 below zero</Txt>
      <Txt x={nlx(50)} y={NL.y + 62} w={400} align="center" size={52} color={C.violet} start={l(3, 0.4)}>50 above</Txt>
      <TexA x={100} y={575} tex={T`50 + 50 + 1 = 101 \text{ even values}`} size={58} start={l(3, 0.5)} />
      <TexA x={100} y={670} tex={T`101 - 3 = ${grn('98')}`} size={72} start={l(4, 0.15)} />
      {/* zoomed inset: a = -4 ... 8 */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <g opacity={ease(fr, l(2, 0.55), 14)}>
          <line x1={1030} y1={705} x2={1590} y2={705} stroke={C.ink} strokeWidth={4} />
          {[-4, -2, 0, 2, 4, 6, 8].map((v) => {
            const bad = v === 0 || v === 2 || v === 4;
            const cxv = 1230 + 40 * v;
            return (
              <g key={v}>
                <circle cx={cxv} cy={705} r={bad ? 9 : 6} fill={bad ? C.red : C.primary} />
                {bad && <path d={`M${cxv - 16} 650 L${cxv + 16} 682 M${cxv + 16} 650 L${cxv - 16} 682`} stroke={C.red} strokeWidth={7} strokeLinecap="round" />}
                <text x={cxv} y={768} textAnchor="middle" fontSize={48} fontWeight={800} fill={bad ? C.red : C.muted}>{v}</text>
              </g>
            );
          })}
        </g>
      </svg>
      <Answer x={1660} y={715} value="C" start={l(4, 0.95)} chime={CHIME} />
      <Confetti x={1660} y={715} start={l(4, 0.96)} seed={11} />
    </>
  );
};

// =====================================================================
// sol2
// =====================================================================
const Sol2: SceneComponent = ({ scene }) => {
  const fr = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const a = aAt(fr, [[0, 7], [l(6, 0), 8]]);
  const odd = a === 7;
  const P = 1090;
  return (
    <>
      <Slider a={a} />
      <Pit
        a={a}
        coinAt={odd ? l(2, 0.3) : l(6, 0.35)}
        coinGap={8}
        labels={odd ? [2, 3, 4, 5] : [2, 3, 4, 5, 6]}
        labelAt={odd ? l(2, 0.3) : l(6, 0.35)}
        mirror={{ at: l(odd ? 0 : 6, 0.35), x: a / 2 }}
        glow={!odd ? 4 : undefined}
      >
        {odd ? (
          <>
            <Arc x1={2} x2={5} start={l(2, 0.6)} />
            <Arc x1={3} x2={4} start={l(2, 0.75)} />
            <SvgText x={X(3.5) + 14} y={BOX.t + 60} start={l(1, 0.45)} color={C.violet} size={48}>x = a/2</SvgText>
            <SvgText x={X(3.5) + 14} y={Y(-11)} start={l(4, 0.55)} color={C.violet} size={52}>3.5</SvgText>
          </>
        ) : (
          <>
            <Arc x1={2} x2={6} start={l(6, 0.7)} />
            <Arc x1={3} x2={5} start={l(6, 0.8)} />
            <SvgText x={X(4) + 14} y={BOX.t + 60} start={l(6, 0.4)} color={C.violet} size={48}>x = 4</SvgText>
            <SvgText x={X(4)} y={Y(0) - 78} start={l(6, 0.6)} color={GOLD_D} size={48} anchor="middle">lone coin</SvgText>
          </>
        )}
      </Pit>
      {/* mirror check */}
      <TexA x={P} y={235} tex={T`(a-x)^2 - a(a-x) + a`} size={48} start={l(3, 0.12)} end={l(4, 0)} />
      <TexA x={P} y={310} tex={T`= ${cx('a^2')} - 2ax + x^2 ${cx('-a^2')} + ax + a`} size={48} start={l(3, 0.35)} end={l(4, 0)} />
      <TexA x={P} y={385} tex={T`= x^2 - ax + a = f(x)`} size={48} start={l(3, 0.62)} end={l(4, 0)} />
      {/* a = 7 notes */}
      <TexA x={P} y={150} tex={T`f(x) = f(a - x)`} size={60} start={l(2, 0.25)} end={l(6, 0)} />
      <TexA x={P} y={260} tex={T`a \text{ odd} \Rightarrow a/2 = 3.5`} size={50} start={l(4, 0.25)} end={l(6, 0)} />
      <TexA x={P} y={350} tex={T`\text{no coin on the line}`} size={50} start={l(4, 0.75)} end={l(6, 0)} />
      <TexA x={P} y={450} tex={T`\text{every coin has a partner}`} size={50} start={l(5, 0.25)} end={l(6, 0)} />
      <Tag x={P} y={550} color={C.violet} start={l(5, 0.55)} end={l(6, 0)}>4 coins: even</Tag>
      {/* a = 8 notes */}
      <TexA x={P} y={150} tex={T`a \text{ even} \Rightarrow a/2 = 4`} size={50} start={l(6, 0.2)} end={l(8, 0)} />
      <TexA x={P} y={250} tex={T`\text{middle coin: no partner}`} size={50} start={l(6, 0.8)} end={l(8, 0)} />
      <Tag x={P} y={350} color={C.violet} start={l(7, 0.2)} end={l(8, 0)}>5 coins: odd</Tag>
      <TexA x={P} y={450} tex={T`\text{if the middle is below } 0`} size={50} start={l(7, 0.45)} end={l(8, 0)} />
      {/* middle height */}
      <TexA x={P} y={150} tex={T`\text{even } a:\; a - \dfrac{a^2}{4} < 0`} size={54} start={l(8, 0.15)} end={l(10, 0)} />
      <TexA x={P} y={320} tex={T`\text{unless } a = ${red('0')}, ${red('2')}, ${red('4')}`} size={56} start={l(8, 0.55)} end={l(10, 0)} />
      <TexA x={P} y={460} tex={T`101 - 3 = ${grn('98')}`} size={72} start={l(9, 0.4)} end={l(10, 0)} />
      <Card x={P} y={170} w={780} start={l(10, 0.3)} ring={C.violet}>
        <div style={{ fontSize: 52, fontWeight: 900, lineHeight: 1.3, whiteSpace: 'normal' }}>
          <span style={{ color: C.violet }}>Pick this when…</span>
          <br />
          Only odd or even asked? <span style={{ color: C.primary }}>Pair by the mirror.</span>
        </div>
      </Card>
    </>
  );
};

// =====================================================================
// traps
// =====================================================================
const TrapCard: React.FC<{ y: number; letter: string; head: React.ReactNode; sub: React.ReactNode; start: number }> = ({ y, letter, head, sub, start }) => (
  <Card x={1080} y={y} w={800} h={160} start={start} ring={C.red} style={{ padding: '14px 28px', display: 'flex', alignItems: 'center', gap: 24 }}>
    <div style={{ flex: 'none', width: 78, height: 78, borderRadius: 39, background: C.red, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    <div style={{ whiteSpace: 'nowrap' }}>
      <div style={{ fontSize: 48, fontWeight: 900 }}>{head}</div>
      <div style={{ fontSize: 48, fontWeight: 700, color: C.ink }}>{sub}</div>
    </div>
  </Card>
);

const Traps: SceneComponent = ({ scene }) => {
  const fr = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const dOn = fr >= l(2, 0.05) && fr < l(4, 0);
  const bOn = fr >= l(4, 0.05);
  return (
    <>
      <TrapCard y={140} letter="A" start={l(0, 0.08)} head={<>50: only negative even <Tex tex="a" size={48} /></>} sub={<><Tex tex="-100, -98, \dots, -2" size={48} /></>} />
      <TrapCard y={315} letter="E" start={l(1, 0.08)} head={<>101: every even <Tex tex="a" size={48} /></>} sub={<>0, 2, 4 have 0 coins</>} />
      <TrapCard y={490} letter="D" start={l(2, 0.1)} head={<>99 = 101 − 2</>} sub={<>kept <Tex tex="a = 4" size={48} /></>} />
      <TrapCard y={665} letter="B" start={l(4, 0.1)} head={<>96 = 101 − 5</>} sub={<>removed 0, 1, 2, 3, 4</>} />
      <Txt x={110} y={170} w={880} size={50} color={C.green} start={l(0, 0.55)} end={l(1, 0)}>Positive values count too!</Txt>
      <Txt x={110} y={300} w={880} size={220} weight={900} color={C.red} start={l(0, 0.1)} end={l(1, 0)}>50</Txt>
      <Txt x={110} y={300} w={880} size={220} weight={900} color={C.red} start={l(1, 0.1)} end={l(2, 0)}>101</Txt>
      <Txt x={110} y={170} w={880} size={50} color={C.red} start={l(1, 0.5)} end={l(2, 0)}>0, 2, 4: nothing to count</Txt>
      {/* D figure: a = 4 */}
      {dOn && (
        <>
          <Slider a={4} />
          <Pit a={4} labels={[2]} labelAt={l(2, 0.1)} fade={ease(fr, l(2, 0.1), 12)}>
            <Dot x={2} y={0} color={C.red} start={l(3, 0.15)} stem={false} />
            <SvgText x={X(2) + 40} y={Y(0) + 110} start={l(3, 0.4)} color={C.red} size={52}>= 0, not &lt; 0</SvgText>
          </Pit>
          <TexA x={110} y={640} tex={T`(x-2)^2 < 0 \;?`} size={56} start={l(3, 0.3)} />
        </>
      )}
      {/* B strip */}
      {bOn && (
        <>
          {range(5).map((i) => {
            const odd = i % 2 === 1;
            const p = ease(fr, l(4, 0.1 + i * 0.07), 10);
            const strike = odd ? ease(fr, l(5, 0.1 + (i - 1) * 0.1), 10) : 0;
            return (
              <div key={i} style={{ position: 'absolute', left: 110 + i * 170, top: 330, width: 130, height: 130, borderRadius: 65, background: odd ? C.card : soft(C.red, '22'), border: `7px solid ${odd ? GREY : C.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: odd ? GREY : C.red, opacity: p }}>
                {i}
                {strike > 0 && (
                  <svg width={130} height={130} style={{ position: 'absolute', left: -7, top: -7 }}>
                    <path d="M26 26 L104 104" stroke={C.green} strokeWidth={9} strokeLinecap="round" strokeDasharray={120} strokeDashoffset={120 * (1 - strike)} />
                  </svg>
                )}
              </div>
            );
          })}
          <Txt x={110} y={500} w={880} size={50} color={C.red} start={l(4, 0.55)}>removed all five</Txt>
          <Txt x={110} y={590} w={880} size={52} color={C.green} start={l(5, 0.25)}>1 and 3 are odd:</Txt>
          <Txt x={110} y={660} w={880} size={52} color={C.green} start={l(5, 0.3)}>never counted</Txt>
        </>
      )}
    </>
  );
};

// =====================================================================
// variant
// =====================================================================
const VCard: React.FC<{ x: number; y: number; w: number; size: number; start: number }> = ({ x, y, w, size, start }) => (
  <Card x={x} y={y} w={w} start={start} ring={C.violet}>
    <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.5 }}>
      <Tex tex="1 \le a \le 50" size={size} />. For how many values of <Tex tex="a" size={size} /> is the number of solutions of{' '}
      <Tex tex="x^2 - ax + a < 0" size={size} /> <b>even, but not 0</b>?
    </div>
  </Card>
);

const Variant: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VCard x={200} y={160} w={1520} size={58} start={l(0, 0.3)} />
      <Txt x={960} y={560} w={1400} align="center" size={60} weight={900} color={C.violet} start={l(1, 0.4)}>Same pit, a new range</Txt>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={200} y={130} w={1520} size={52} start={0} />
    <Countdown scene={scene} seconds={5} x={960} y={620} tick={TICK} />
  </>
);

const VAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  const P = 1090;
  return (
    <>
      <Slider a={5} />
      <Pit a={5} coinAt={l(2, 0.5)} coinGap={10} labels={[2, 3]} labelAt={l(2, 0.5)} mirror={{ at: l(0, 0.3), x: 2.5 }}>
        <SvgText x={X(2.5) + 14} y={BOX.t + 60} start={l(0, 0.4)} color={C.violet} size={48}>x = 2.5</SvgText>
      </Pit>
      <TexA x={P} y={140} tex={T`\text{even} \iff a \text{ odd}`} size={56} start={l(0, 0.3)} />
      <TexA x={P} y={225} tex={T`\text{mirror line at a half}`} size={48} start={l(0, 0.6)} />
      <TexA x={P} y={320} tex={T`\text{not } 0 \iff a > 4`} size={56} start={l(1, 0.15)} />
      <TexA x={P} y={405} tex={T`a = 5, 7, 9, \dots, 49`} size={56} start={l(1, 0.55)} />
      <TexA x={P} y={500} tex={T`\dfrac{49 - 5}{2} + 1 = ${grn('23')}`} size={60} start={l(2, 0.05)} />
      <Answer x={1730} y={730} value="23" start={l(2, 0.96)} chime={CHIME} />
    </>
  );
};

// =====================================================================
// recap
// =====================================================================
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Txt x={960} y={90} w={1200} align="center" size={64} weight={900} start={l(0, 0.1)}>The big idea</Txt>
      <Card x={260} y={210} w={1400} start={l(0, 0.3)} ring={C.violet} style={{ padding: '26px 40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 44, whiteSpace: 'nowrap' }}>
          <svg width={230} height={120} style={{ flex: 'none' }}>
            <line x1={115} y1={0} x2={115} y2={120} stroke={C.violet} strokeWidth={5} strokeDasharray="12 9" />
            {[40, 190].map((cxx) => (
              <circle key={cxx} cx={cxx} cy={40} r={19} fill={GOLD} stroke={GOLD_D} strokeWidth={4} />
            ))}
            <path d="M40 66 C40 120 190 120 190 66" fill="none" stroke={C.violet} strokeWidth={5} />
          </svg>
          <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.25 }}>
            Coins pair up across <Tex tex="x = a/2" size={54} />
          </div>
        </div>
      </Card>
      <Card x={260} y={470} w={1400} start={l(1, 0.15)} ring={C.primary} style={{ padding: '26px 40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 44, whiteSpace: 'nowrap' }}>
          <svg width={230} height={120} style={{ flex: 'none' }}>
            <line x1={115} y1={0} x2={115} y2={120} stroke={C.violet} strokeWidth={5} strokeDasharray="12 9" />
            {[40, 190].map((cxx) => (
              <circle key={cxx} cx={cxx} cy={40} r={19} fill={GOLD} stroke={GOLD_D} strokeWidth={4} />
            ))}
            <circle cx={115} cy={40} r={25} fill={GOLD} stroke={GOLD_D} strokeWidth={4} />
          </svg>
          <div style={{ fontSize: 54, fontWeight: 900, lineHeight: 1.25 }}>
            Whole-number middle
            <br />
            <span style={{ color: C.primary }}>→ one lone coin → odd</span>
          </div>
        </div>
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

// =====================================================================
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-secret': Secret,
  'sol1-right': Right,
  'sol1-left': Left,
  'sol1-middle': Middle,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Think It's 101?", the a = 8 pit with 5 coins, mirror line at x = 4, pair arcs and a glowing middle coin. No answer.
const TX = (x: number) => 50 + x * 68;
const TY = (y: number) => 330 - y * 20;
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={["Think It's", <span key="n" style={{ color: C.red }}>101?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <div style={{ position: 'absolute', left: 0, top: 6, width: 660, textAlign: 'center' }}>
        <Tex tex="x^2 - ax + a < 0" size={62} />
      </div>
      <svg width={660} height={560} style={{ position: 'absolute', left: 0, top: 90 }}>
        <defs>
          <clipPath id="tclip">
            <rect x={0} y={0} width={660} height={560} />
          </clipPath>
        </defs>
        <g clipPath="url(#tclip)">
          <path d={range(81).map((i) => { const x = i / 10; return `${i ? 'L' : 'M'}${TX(x)} ${TY(f(8, x)) + 40}`; }).join(' ') + ` L${TX(8)} ${TY(0) + 40} L${TX(0)} ${TY(0) + 40} Z`} fill={C.primary} opacity={0.0} />
          <path d={range(81).map((i) => { const x = 0.4 + (i / 80) * 7.2; return `${i ? 'L' : 'M'}${TX(x)} ${TY(f(8, x)) + 40}`; }).join(' ')} fill="none" stroke={C.primary} strokeWidth={13} strokeLinejoin="round" />
          <line x1={20} y1={TY(0) + 40} x2={640} y2={TY(0) + 40} stroke={C.ink} strokeWidth={7} />
          <line x1={TX(4)} y1={20} x2={TX(4)} y2={540} stroke={C.violet} strokeWidth={8} strokeDasharray="20 14" />
          <path d={`M${TX(2)} ${TY(-1) + 76} C${TX(2)} ${TY(-1) + 170} ${TX(6)} ${TY(-1) + 170} ${TX(6)} ${TY(-1) + 76}`} fill="none" stroke={C.violet} strokeWidth={9} strokeLinecap="round" />
          <path d={`M${TX(3)} ${TY(-1) + 76} C${TX(3)} ${TY(-1) + 130} ${TX(5)} ${TY(-1) + 130} ${TX(5)} ${TY(-1) + 76}`} fill="none" stroke={C.violet} strokeWidth={9} strokeLinecap="round" />
          <circle cx={TX(4)} cy={TY(-1) + 40} r={50} fill={GOLD} opacity={0.4} />
          {[2, 3, 4, 5, 6].map((x) => (
            <circle key={x} cx={TX(x)} cy={TY(-1) + 40} r={x === 4 ? 31 : 28} fill={GOLD} stroke={GOLD_D} strokeWidth={6} />
          ))}
        </g>
      </svg>
    </div>
  </ThumbFrame>
);

export type { Scene };
