import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Choices, Confetti, Mark, Pill } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-robot-dog-ten-walks';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // spots that work
const PUR = C.violet; // distances and arrows
const RED = C.red; // traps
const OK = C.green; // the answer
const GREY = '#b8bfcc';
const SOFT = '#8a91a0';

// ---------- the dog's rule: SAME formulas as verify.py ----------
const stepF = (x: number, k: number) => Math.abs(Math.abs(x) - k);
const runF = (x: number, k: number, n: number) => range(n).reduce((v) => stepF(v, k), x);
const rowXs = (n: number) => range(n + 1).map((i) => -n + 2 * i); // starts for n walks: -n, -n+2, ..., n
if (rowXs(10).some((x) => runF(x, 1, 10) !== 0)) throw new Error('rows are wrong');

// ---------- geometry ----------
const SP = (x: number) => 960 + 75 * x; // street
const LP = (x: number) => 1040 + 70 * x; // ladder
const LY = (n: number) => 120 + 58 * n;
const AXY = 745;

// ---------- drawing helpers ----------
const Dog: React.FC<{ x: number; y: number; s?: number; dir?: 1 | -1; color?: string; lift?: number; o?: number }> = ({ x, y, s = 1, dir = -1, color = '#5b6b8c', lift = 0, o = 1 }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y - lift}) scale(${s * dir} ${s})`} opacity={o}>
      <path d="M-32 -50 q-20 -8 -14 -34" stroke={color} strokeWidth={8} fill="none" strokeLinecap="round" />
      {[-26, -8, 14, 28].map((lx) => <rect key={lx} x={lx} y={-30} width={10} height={30} rx={4} fill={color} />)}
      <rect x={-36} y={-60} width={76} height={36} rx={15} fill={color} />
      <rect x={16} y={-94} width={42} height={38} rx={15} fill="#7d8db0" />
      <path d="M22 -92 l-6 -18 l16 10 z" fill={color} />
      <circle cx={45} cy={-78} r={7} fill="#fff" />
      <circle cx={47} cy={-78} r={3.5} fill="#222" />
      <circle cx={58} cy={-72} r={4.5} fill="#222" />
      <line x1={38} y1={-94} x2={38} y2={-110} stroke={color} strokeWidth={4} />
      <circle cx={38} cy={-113} r={6} fill={C.amber} />
    </g>
  );

const House: React.FC<{ x: number; y: number; s?: number; glow?: number }> = ({ x, y, s = 1, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <circle cx={0} cy={-34} r={54 + 26 * glow} fill={C.amber} opacity={0.28 * glow} />}
    <rect x={-26} y={-40} width={52} height={40} rx={4} fill="#fff" stroke={SOFT} strokeWidth={4} />
    <polygon points="-36,-40 0,-74 36,-40" fill={C.amber} stroke="#fff" strokeWidth={3} />
    <rect x={-8} y={-22} width={16} height={22} rx={3} fill={PUR} />
  </g>
);

const Lbl: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number; anchor?: 'middle' | 'start' | 'end'; weight?: number }> = ({ x, y, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="middle" paintOrder="stroke" stroke={C.bg} strokeWidth={color === '#fff' ? 0 : 8}>
      {text}
    </text>
  );

/** The street: a line with a tick at every integer and (optionally) a number under every even one. */
const Street: React.FC<{ y?: number; px?: (x: number) => number; lo?: number; hi?: number; labels?: boolean; every?: number; o?: number }> = ({ y = 560, px = SP, lo = -11, hi = 11, labels = true, every = 2, o = 1 }) => (
  <g opacity={o}>
    <line x1={px(lo) - 20} y1={y} x2={px(hi) + 20} y2={y} stroke={GREY} strokeWidth={6} strokeLinecap="round" />
    {range(hi - lo + 1).map((i) => {
      const v = lo + i;
      return (
        <g key={v}>
          <line x1={px(v)} y1={y - 9} x2={px(v)} y2={y + 9} stroke={SOFT} strokeWidth={3} />
          {labels && v % every === 0 && <Lbl x={px(v)} y={y + 58} text={String(v).replace('-', '−')} size={48} color={C.muted} />}
        </g>
      );
    })}
  </g>
);

const Arrow: React.FC<{ a: [number, number]; b: [number, number]; color?: string; w?: number; o?: number; head?: number; cut?: number }> = ({ a, b, color = PUR, w = 5, o = 1, head = 13, cut = 0 }) => {
  if (o <= 0) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ux = dx / L;
  const uy = dy / L;
  const p1: [number, number] = [a[0] + ux * cut, a[1] + uy * cut];
  const p2: [number, number] = [b[0] - ux * cut, b[1] - uy * cut];
  const h1: [number, number] = [p2[0] - ux * head - uy * head * 0.6, p2[1] - uy * head + ux * head * 0.6];
  const h2: [number, number] = [p2[0] - ux * head + uy * head * 0.6, p2[1] - uy * head - ux * head * 0.6];
  return (
    <g opacity={o} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none">
      <line x1={p1[0]} y1={p1[1]} x2={p2[0]} y2={p2[1]} />
      <polyline points={`${h1.join(',')} ${p2.join(',')} ${h2.join(',')}`} />
    </g>
  );
};

/** KaTeX at a left/top position, fading up at `start` (and out at `end`). */
const Eq: React.FC<{ x: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number; center?: boolean }> = ({ x, y, tex, start, size = 60, color = C.ink, end, center }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const out = end === undefined ? 1 : 1 - ease(f, end, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: center ? 'translateX(-50%)' : undefined }}>
      <div style={{ ...s, opacity: (s.opacity as number) * out }}>
        <Tex tex={tex} size={size} color={color} />
      </div>
    </div>
  );
};

/** One dog hop from pos[i] to pos[i+1] (blocks), evenly over [a, b]. Returns position, lift, walks done, facing. */
const hopAt = (f: number, a: number, b: number, pos: number[]) => {
  const k = pos.length - 1;
  if (k <= 0) return { x: pos[0], lift: 0, walks: 0, dir: -1 as 1 | -1 };
  const u = Math.max(0, Math.min(1, (f - a) / (b - a)));
  const w = u * k;
  const i = Math.min(k - 1, Math.floor(w));
  const fr = w - i;
  const e = fr < 0.5 ? 2 * fr * fr : 1 - 2 * (1 - fr) ** 2;
  return { x: pos[i] + (pos[i + 1] - pos[i]) * e, lift: Math.sin(Math.PI * fr) * 22, walks: Math.min(k, Math.floor(w + 0.5)), dir: (pos[i + 1] >= pos[i] ? 1 : -1) as 1 | -1 };
};

// ---------- the dot ladder ----------
const COUNTS: Record<number, string> = { 1: '2 starts', 2: '3 starts', 3: '4 starts' };
const rowLabel = (n: number) => `${n} walk${n === 1 ? '' : 's'}`;

type LadderProps = { rows: Record<number, number>; counts?: boolean; tint?: boolean; glow?: Record<number, number>; dim?: number; dimFrom?: number; ring?: [number, number][] };
const Ladder: React.FC<LadderProps> = ({ rows, counts, tint, glow = {}, dim = 1, dimFrom = 0, ring = [] }) => {
  const f = useCurrentFrame();
  const dm = 1 - (1 - dim) * ease(f, dimFrom, 12);
  return (
    <g>
      <line x1={LP(-11)} y1={AXY} x2={LP(11)} y2={AXY} stroke={GREY} strokeWidth={5} strokeLinecap="round" />
      {range(23).map((i) => <line key={i} x1={LP(i - 11)} y1={AXY - 8} x2={LP(i - 11)} y2={AXY + 8} stroke={SOFT} strokeWidth={3} />)}
      {range(11).map((i) => <Lbl key={i} x={LP(2 * i - 10)} y={792} text={String(2 * i - 10).replace('-', '−')} size={44} color={C.muted} />)}
      <House x={LP(0)} y={765} s={0.55} />
      {Object.entries(rows).map(([ks, st]) => {
        const n = Number(ks);
        const o = ease(f, st, 8) * (n <= 9 ? dm : 1);
        const g = glow[n] ?? 0;
        const col = tint ? (n % 2 ? PUR : GRN) : C.muted;
        return (
          <g key={n}>
            {g > 0 && <rect x={LP(-n) - 30} y={LY(n) - 24} width={LP(n) - LP(-n) + 60} height={48} rx={24} fill={PUR} opacity={0.2 * g} />}
            <Lbl x={60} y={LY(n)} text={rowLabel(n)} size={40} anchor="start" color={col} o={o} weight={800} />
            {rowXs(n).map((x, j) => {
              const p = ease(f, st + j * 2, 8);
              return <circle key={x} cx={LP(x)} cy={LY(n)} r={16 * (0.5 + 0.5 * p)} fill={GRN} stroke="#fff" strokeWidth={3} opacity={p * (n <= 9 ? dm : 1)} />;
            })}
            {counts && COUNTS[n] && <Lbl x={LP(n) + 44} y={LY(n)} text={COUNTS[n]} size={44} anchor="start" color={GRN} o={ease(f, st + 14, 10)} />}
          </g>
        );
      })}
      {ring.map(([n, x], i) => <circle key={i} cx={LP(x)} cy={LY(n)} r={26} fill="none" stroke={PUR} strokeWidth={6} opacity={0.9} />)}
    </g>
  );
};

/** Arrows from every spot of row n to the spots in row n+1 that really step onto it; `home`: only the ones back to 0 (true) or only the others (false). */
const StepArrows: React.FC<{ n: number; o: number; home?: boolean }> = ({ n, o, home }) =>
  o <= 0 ? null : (
    <g>
      {rowXs(n).flatMap((x) => [-1, 1].filter((d) => stepF(x + d, 1) === Math.abs(x) && (home === undefined || home === (x + d === 0))).map((d) => <Arrow key={`${x}${d}`} a={[LP(x), LY(n)]} b={[LP(x + d), LY(n + 1)]} cut={20} w={4} head={10} o={o} />))}
    </g>
  );

const flash = (f: number, a: number) => ease(f, a, 6) * (1 - ease(f, a + 28, 14));

// ---------- the question card (used by question, try1) ----------
const CHOICES = ['10', '11', '12', '20', '1024'];
type Sweep = { inner: number; minus: number; outer: number; ten: number; many: number; zero: number };
const QuestionCard: React.FC<{ sw?: Sweep }> = ({ sw }) => {
  const f = useCurrentFrame();
  const on = (v: number | undefined) => v !== undefined && f >= v;
  const c1 = on(sw?.inner) ? GRN : C.ink;
  const c2 = on(sw?.minus) ? GRN : C.ink;
  const c3 = on(sw?.outer) ? GRN : C.ink;
  const tex = `f(x)=\\textcolor{${c3}}{\\big|}\\,\\textcolor{${c1}}{|x|}\\,\\textcolor{${c2}}{-1}\\,\\textcolor{${c3}}{\\big|}`;
  const M = (v: number | undefined, kids: React.ReactNode) => (v === undefined ? <>{kids}</> : <Mark on={v}>{kids}</Mark>);
  return (
    <>
      <div style={{ position: 'absolute', left: 200, top: 290 }}><Tex tex={tex} size={80} /></div>
      <div style={{ position: 'absolute', left: 200, top: 420, fontSize: 52, fontWeight: 600, lineHeight: 1.35, whiteSpace: 'nowrap' }}>
        Apply f to a real number x {M(sw?.ten, 'ten times in a row')}.
        <br />
        For {M(sw?.many, 'how many real numbers x')} is the final result {M(sw?.zero, '0')}?
      </div>
      <Choices x={200} y={640} start={() => -30} items={CHOICES} />
    </>
  );
};

const SmallStreet: React.FC = () => (
  <Stage>
    <Street y={190} px={(x) => 960 + 45 * x} labels={false} lo={-14} hi={14} />
    <House x={960} y={190} s={0.8} />
    <Dog x={960 + 45 * 9} y={190} s={0.5} />
  </Stage>
);

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const h = hopAt(f, t(0, 0.1), t(0, 0.8), [7, 6, 5, 4]);
  const gone = ease(f, t(1, 0.15), 14);
  const pulse = 1 + 0.12 * Math.sin((f - t(1, 0.15)) / 5) * gone;
  const glow = ease(f, t(1, 0.3), 20) * (0.75 + 0.25 * Math.sin(f / 6));
  return (
    <>
      <Stage>
        <Street y={620} labels={false} />
        <House x={SP(0)} y={620} s={1.7} glow={glow} />
        <Dog x={SP(h.x)} y={620} s={1.5} lift={h.lift * 1.5} o={1 - gone} />
        <Lbl x={SP(4)} y={500} text="?" size={190 * pulse} color={PUR} o={gone} />
      </Stage>
      <Pill x={730} y={170} color={PUR} style={{ fontSize: 76, padding: '16px 56px' }}>10 walks</Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <>
      <SmallStreet />
      <QuestionCard sw={{ inner: t(1, 0.2), minus: t(1, 0.5), outer: t(1, 0.8), ten: t(2, 0.5), many: t(3, 0.15), zero: t(3, 0.7) }} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  // dog A: 3 -> 2, then dog B: 0.5 -> -0.5
  const a = hopAt(f, t(1, 0.04), t(1, 0.3), [3, 2]);
  const aO = 1 - ease(f, t(1, 0.4), 10);
  const b = hopAt(f, t(1, 0.62), t(1, 0.82), [0.5, -0.5]);
  const bO = ease(f, t(1, 0.45), 10) * (1 - ease(f, t(2, 0.0), 10));
  const br0 = (1 - ease(f, t(1, 0.0), 10)) * ease(f, t(0, 0.3), 10);
  const e2 = 1 - ease(f, t(2, 0.0), 10);
  const side = ease(f, t(2, 0.1), 14);
  return (
    <>
      <Stage>
        <Street />
        <House x={SP(0)} y={560} s={1} glow={ease(f, t(0, 0.05), 10) * 0.4} />
        {/* |x| = 3 bracket */}
        <g opacity={br0} stroke={PUR} strokeWidth={6} fill="none" strokeLinecap="round">
          <path d={`M ${SP(0)} 470 v-12 H ${SP(3)} v12`} />
        </g>
        {/* distance after one walk: from -0.5 to 0 */}
        <g opacity={ease(f, t(1, 0.84), 8) * e2} stroke={PUR} strokeWidth={6} fill="none" strokeLinecap="round">
          <path d={`M ${SP(-0.5)} 486 v-12 H ${SP(0)} v12`} />
        </g>
        <Dog x={SP(a.x)} y={560} s={0.8} lift={a.lift} o={ease(f, 0, 6) * aO} />
        <Dog x={SP(b.x)} y={560} s={0.8} lift={b.lift} dir={b.dir} o={bO} />
        {/* arrows from both sides, no particular start */}
        <Arrow a={[SP(-8), 500]} b={[SP(-1.6), 500]} w={8} head={18} o={side} />
        <Arrow a={[SP(8), 500]} b={[SP(1.6), 500]} w={8} head={18} o={side} />
      </Stage>
      <Eq x={SP(1.5)} y={350} tex="|x|=3" start={t(0, 0.3)} end={t(1, 0.0)} size={60} color={PUR} center />
      <Eq x={SP(0)} y={385} tex="0.5" start={t(1, 0.84)} end={t(2, 0)} size={52} color={PUR} center />
      <Eq x={120} y={220} tex="f(3)=2" start={t(1, 0.25)} end={t(2, 0)} size={56} />
      <Eq x={120} y={310} tex="f(0.5)=|0.5-1|=0.5" start={t(1, 0.62)} end={t(2, 0)} size={56} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: side, transform: `translateY(${(1 - side) * 20}px)` }}>
        <div style={{ display: 'inline-block', background: PUR, color: '#fff', borderRadius: 999, padding: '10px 36px', fontSize: 52, fontWeight: 900 }}>10 walks → distance 0</div>
      </div>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <SmallStreet />
    <QuestionCard />
    <Countdown scene={scene} seconds={5} x={1620} y={600} tick={TICK} />
  </>
);

// ---- solution 1: the ladder ----
const Eqs: React.FC<{ list: [string, number, number?, string?][]; y0?: number; gap?: number }> = ({ list, y0 = 380, gap = 85 }) => (
  <>{list.map(([tex, start, end, color], i) => <Eq key={i} x={340} y={y0 + gap * i} tex={tex} start={start} end={end} color={color ?? C.ink} />)}</>
);

const SolOne: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <>
      <Stage><Ladder rows={{ 1: t(1, 0.62) }} counts /></Stage>
      <Eqs list={[['\\big||x|-1\\big|=0', t(0, 0.45)], ['|x|=1', t(1, 0.1)], ['x=1\\ \\text{ or }\\ x=-1', t(1, 0.4)]]} y0={400} />
    </>
  );
};

const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const h = hopAt(f, t(3, 0.4), t(3, 0.85), [0, 1, 0]);
  const mO = ease(f, t(3, 0.25), 10);
  return (
    <>
      <Stage>
        <Ladder rows={{ 1: -50, 2: t(4, 0.35) }} counts />
        <g opacity={mO}>
          <line x1={1250} y1={600} x2={1550} y2={600} stroke={GREY} strokeWidth={6} strokeLinecap="round" />
          <line x1={1330} y1={591} x2={1330} y2={609} stroke={SOFT} strokeWidth={3} />
          <line x1={1430} y1={591} x2={1430} y2={609} stroke={SOFT} strokeWidth={3} />
          <House x={1330} y={600} s={0.9} />
          <Dog x={1330 + 100 * h.x} y={600} s={0.8} dir={h.dir} lift={h.lift} />
        </g>
      </Stage>
      <Eqs list={[['x\\xrightarrow{\\;f\\;}1\\xrightarrow{\\;f\\;}0', t(0, 0.35)], ['|x|-1=1\\ \\text{ or }\\ |x|-1=-1', t(1, 0.4)], ['|x|=2\\ \\text{ or }\\ |x|=0', t(2, 0.2)]]} y0={380} gap={85} />
      <Eq x={340} y={635} tex="0\to1\to0" start={t(3, 0.3)} color={PUR} />
    </>
  );
};

const SolThree: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <>
      <Stage><Ladder rows={{ 1: -50, 2: -50, 3: t(3, 0.5) }} counts /></Stage>
      <Eqs list={[['x\\xrightarrow{\\;f\\;}0\\ \\text{ or }\\ 2', t(0, 0.4)], ['0\\leftarrow1', t(1, 0.3)], ['2\\leftarrow3', t(2, 0.1)], ['\\textcolor{#ef4343}{\\cancel{|x|=1-2=-1}}', t(2, 0.62)]]} y0={380} gap={85} />
    </>
  );
};

const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const fill = (n: number) => t(1, 0.55 + 0.08 * (n - 4)); // rows 4-9 while the voice says zero comes back
  const rows: Record<number, number> = { 1: -50, 2: -50, 3: -50 };
  for (let n = 4; n <= 9; n++) rows[n] = fill(n);
  const keep = (a: number) => ease(f, a, 8) * (1 - ease(f, t(1, 0.5), 10));
  const edge = ease(f, t(0, 0.75), 14);
  const two = ease(f, t(2, 0.5), 12);
  return (
    <>
      <Stage>
        <Ladder rows={rows} tint={f >= t(2, 0.1)} ring={range(4).map((i) => 2 * i + 2).filter((n) => f < t(2, 0) && f >= (n === 2 ? t(1, 0.3) : fill(n))).map((n) => [n, 0])} />
        <StepArrows n={1} home={false} o={keep(t(0, 0.35))} />
        <StepArrows n={2} home={false} o={keep(t(0, 0.6))} />
        <StepArrows n={1} home o={keep(t(1, 0.1))} />
        <g opacity={edge} stroke={PUR} strokeWidth={5} strokeDasharray="10 10" strokeLinecap="round">
          <line x1={LP(-1)} y1={LY(1)} x2={LP(-3)} y2={LY(3)} />
          <line x1={LP(1)} y1={LY(1)} x2={LP(3)} y2={LY(3)} />
        </g>
        <g opacity={two}>
          <path d={`M ${LP(-9)} 670 v10 H ${LP(-7)} v-10`} stroke={PUR} strokeWidth={6} fill="none" strokeLinecap="round" />
          <Lbl x={LP(-8)} y={708} text="2" size={48} color={PUR} />
        </g>
        {range(6).map((i) => <StepArrows key={i} n={3 + i} o={flash(f, fill(4 + i))} />)}
      </Stage>
    </>
  );
};

const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const rows: Record<number, number> = { 10: t(0, 0.2) };
  for (let n = 1; n <= 9; n++) rows[n] = -50;
  const br = (a: number, b: number, st: number, lab: string) => (
    <g opacity={ease(f, st, 10)}>
      <path d={`M ${LP(a) - 12} 722 v10 H ${LP(b) + 12} v-10`} stroke={PUR} strokeWidth={6} fill="none" strokeLinecap="round" />
      <Lbl x={(LP(a) + LP(b)) / 2} y={636} text={lab} size={72} color={PUR} />
    </g>
  );
  return (
    <>
      <Stage>
        <Ladder rows={rows} dim={0.22} dimFrom={t(1, 0)} />
        {br(-10, -2, t(1, 0.08), '5')}
        {br(2, 10, t(1, 0.4), '5')}
        <g opacity={ease(f, t(1, 0.7), 10)}>
          <path d={`M ${LP(0) - 12} 722 v10 H ${LP(0) + 12} v-10`} stroke={PUR} strokeWidth={6} fill="none" strokeLinecap="round" />
          <Lbl x={LP(0)} y={636} text="1" size={72} color={PUR} />
        </g>
      </Stage>
      <Eq x={340} y={120} tex="-10,-8,\dots,8,10" start={t(0, 0.6)} size={56} color={GRN} />
      <Eq x={1280} y={110} tex="5+5+1" start={t(2, 0.05)} size={80} color={OK} />
      <Eq x={1280} y={110} tex="\phantom{5+5+1}=11" start={t(2, 0.5)} size={80} color={OK} />
      <Answer x={1650} y={380} value="B" chime={CHIME} start={t(2, 0.78)} />
      <Confetti x={1650} y={380} start={t(2, 0.78)} seed={11} />
    </>
  );
};

// ---- solution 2: forwards ----
type Tile = { v: string; color?: string };
const Tiles: React.FC<{ vals: string[]; y: number; shown: number; home?: boolean; arrows?: boolean; o?: number; color?: string; w?: number }> = ({ vals, y, shown, home, arrows, o = 1, color, w = 84 }) => {
  const gap = arrows ? 72 : 12;
  const total = vals.length * w + (vals.length - 1) * gap;
  const x0 = 960 - total / 2;
  return (
    <g opacity={o}>
      {vals.map((v, i) => {
        if (i >= shown) return null;
        const cur = i === shown - 1;
        const done = home && cur && v === '0';
        const bg = color ?? (done ? OK : cur ? PUR : '#fff');
        const fg = color || done || cur ? '#fff' : C.ink;
        const cx = x0 + i * (w + gap) + w / 2;
        return (
          <g key={i}>
            {arrows && i > 0 && <Arrow a={[cx - w / 2 - gap + 10, y]} b={[cx - w / 2 - 8, y]} w={5} head={11} />}
            <rect x={cx - w / 2} y={y - 40} width={w} height={80} rx={18} fill={bg} stroke={cur || color ? 'none' : GREY} strokeWidth={3} />
            <Lbl x={cx} y={y + 2} text={v} size={52} color={fg} />
          </g>
        );
      })}
    </g>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const down = (a: number, b: number) => range(a - b + 1).map((i) => a - i);
  // p = fraction of the line, w = hops done by then (from the word timing in the audio); default: evenly over the line
  const runs: { pos: number[]; arrows?: boolean; p?: number[]; w?: number[] }[] = [
    { pos: [10] },
    { pos: down(10, 0) },
    { pos: down(11, 1), p: [0.04, 0.6], w: [0, 10] },
    { pos: [...down(8, 0), 1, 0], p: [0.04, 0.41, 0.71, 0.81, 0.86, 0.95], w: [0, 8, 8, 9, 9, 10] },
    { pos: [0, 1, 0, 1], arrows: true, p: [0.24, 0.48], w: [0, 3] },
    { pos: [...down(9, 0), 1], p: [0.04, 0.35, 0.72, 0.86], w: [0, 9, 9, 10] },
  ];
  let li = 0;
  for (let i = 0; i < 7; i++) if (f >= t(i, 0)) li = i;
  const run = runs[li] ?? { pos: [0] };
  const k = run.pos.length - 1;
  const hops = interpolate((f - t(li, 0)) / (t(li, 1) - t(li, 0)), run.p ?? [0.04, 0.92], run.w ?? [0, k], clamp);
  const hp = hopAt(hops, 0, k, run.pos);
  const shown = k === 0 ? (li === 0 ? 0 : 1) : hp.walks + 1;
  const fin = hp.walks >= k && k > 0;
  const lineO = ease(f, t(li, 0), 8);
  const showCounter = li >= 1 && li <= 5 && li !== 4;
  const even = ease(f, t(4, 0.6), 10);
  const l6 = ease(f, t(6, 0.1), 12);
  return (
    <>
      <Stage>
        <Street />
        <House x={SP(0)} y={560} s={1} />
        {li === 6 && range(10).flatMap((i) => [-1, 1].map((sg) => (
          <circle key={`${i}${sg}`} cx={SP(sg * (i + 1))} cy={560} r={16} fill={(i + 1) % 2 === 0 ? GRN : 'none'} stroke={(i + 1) % 2 === 0 ? '#fff' : GREY} strokeWidth={(i + 1) % 2 === 0 ? 3 : 5} opacity={l6} />
        )))}
        {li !== 6 && <Dog x={SP(hp.x)} y={560} s={0.8} dir={hp.dir} lift={hp.lift} />}
        {li >= 1 && li <= 5 && <Tiles vals={run.pos.map((p) => String(Math.abs(p)))} y={740} shown={shown} home={li !== 2 && li !== 5 ? fin || hp.walks === (li === 1 ? k : 99) : false} arrows={run.arrows} o={lineO} />}
        {li === 6 && <Tiles vals={['0', '2', '4', '6', '8', '10']} y={690} shown={6} color={GRN} o={l6} />}
        {li === 6 && <Tiles vals={['1', '3', '5', '7', '9']} y={785} shown={5} color={GREY} o={l6} />}
      </Stage>
      {showCounter && (
        <Pill x={1380} y={330} color={PUR} style={{ opacity: lineO, fontSize: 48 }}>{hp.walks} walks</Pill>
      )}
      {li === 2 && fin && <Pill x={420} y={330} color={RED} style={{ opacity: ease(f, t(2, 0.65), 8), fontSize: 48 }}>not home yet</Pill>}
      {li === 4 && <Pill x={560} y={330} color={OK} style={{ opacity: even, fontSize: 48 }}>walks left over: even ✓</Pill>}
    </>
  );
};

const SolFractions: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const P2 = (x: number) => 960 + 240 * x;
  const pos = [2.5, 1.5, 0.5, -0.5, 0.5, -0.5];
  const h = hopAt(f, t(1, 0.05), t(1, 0.9), pos);
  const toks = ['2\\dfrac12', '1\\dfrac12', '\\dfrac12', '\\dfrac12', '\\dfrac12\\ \\cdots'];
  const shown = f < t(0, 0.5) ? 0 : f < t(1, 0.05) ? 1 : Math.min(5, 1 + h.walks);
  const row1 = 1 - ease(f, t(2, 0.02), 10);
  const ringO = ease(f, t(2, 0.35), 12);
  return (
    <>
      <Stage>
        <Street y={560} px={P2} lo={-3} hi={3} every={1} />
        <House x={P2(0)} y={560} s={1.6} />
        <circle cx={P2(0)} cy={520} r={84} fill="none" stroke={OK} strokeWidth={7} strokeDasharray="14 10" opacity={ringO} />
        <Dog x={P2(h.x)} y={560} s={1.5} dir={h.dir} lift={h.lift * 1.5} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 665, display: 'flex', justifyContent: 'center', gap: 34, alignItems: 'center', opacity: row1 }}>
        {toks.map((tk, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 34, opacity: ease(f, -9999, 1) * (i < shown ? 1 : 0) }}>
            {i > 0 && <span style={{ fontSize: 56, color: PUR, fontWeight: 900 }}>→</span>}
            <Tex tex={tk} size={64} color={PUR} />
          </div>
        ))}
      </div>
      <Eq x={960} y={700} center tex="\text{not whole}\xrightarrow{\;-1\;}\text{still not whole}" start={t(2, 0.2)} size={56} />
    </>
  );
};

const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const vals = [0, 2, 4, 6, 8, 10];
  const xs = (i: number) => 960 + (i - 2.5) * 170;
  const split = ease(f, t(1, 0.35), 14);
  const pill = (x: number, y: number, txt: string, st: number, color: string) => (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', whiteSpace: 'nowrap' }}>
      <div style={{ ...fadeUp(f, st), background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: 44, fontWeight: 900 }}>{txt}</div>
    </div>
  );
  return (
    <>
      <Stage>
        {vals.map((v, i) => {
          const o = ease(f, t(0, 0.1 + 0.11 * i), 10);
          const isZero = v === 0;
          return (
            <g key={v} opacity={o}>
              <rect x={xs(i) - 56} y={250} width={112} height={100} rx={22} fill={isZero ? GRN : '#fff'} stroke={isZero ? 'none' : GREY} strokeWidth={3} />
              <Lbl x={xs(i)} y={302} text={String(v)} size={64} color={isZero ? '#fff' : C.ink} />
            </g>
          );
        })}
        {/* the five others split into left and right */}
        {vals.slice(1).map((v, i) => (
          <g key={v} opacity={split}>
            <Arrow a={[xs(i + 1) - 14, 366]} b={[xs(i + 1) - 40, 420]} w={5} head={11} />
            <Arrow a={[xs(i + 1) + 14, 366]} b={[xs(i + 1) + 40, 420]} w={5} head={11} />
            <Lbl x={xs(i + 1) - 44} y={450} text="L" size={44} color={PUR} />
            <Lbl x={xs(i + 1) + 44} y={450} text="R" size={44} color={PUR} />
          </g>
        ))}
      </Stage>
      {pill(xs(0), 380, '1 start', t(1, 0.1), GRN)}
      <Eq x={xs(3)} y={490} center tex="5\times2=10" start={t(1, 0.55)} size={64} />
      <Eq x={960} y={590} center tex="10+1=11" start={t(2, 0.1)} size={80} color={OK} />
      {pill(620, 720, 'find → backwards', t(3, 0.2), PUR)}
      {pill(1300, 720, 'check → forwards', t(3, 0.62), GRN)}
    </>
  );
};

// ---- traps ----
const TopRow: React.FC<{ ring?: number; o?: number }> = ({ ring = 0, o = 1 }) => (
  <g opacity={o}>
    {rowXs(10).map((x) => <circle key={x} cx={960 + 60 * x} cy={150} r={12} fill={GRN} stroke="#fff" strokeWidth={2.5} />)}
    <circle cx={960} cy={150} r={24} fill="none" stroke={RED} strokeWidth={6} opacity={ring} />
  </g>
);

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  let li = 0;
  for (let i = 0; i < 5; i++) if (f >= t(i, 0)) li = i;
  const o = ease(f, t(li, 0), 10);
  const tag = (txt: string) => <Pill x={760} y={250} color={RED} style={{ opacity: o, fontSize: 52 }}>{txt}</Pill>;
  const odd = ease(f, t(2, 0.62), 12);
  const chips = range(10);
  const nodes: [string, number, number][] = [['0', 960, 340], ['−1', 760, 460], ['1', 1160, 460], ['−2', 660, 590], ['0', 960, 590], ['2', 1260, 590]];
  const edges: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5]];
  const tr = (a: number) => ease(f, t(4, a), 10);
  return (
    <>
      <Stage>
        <TopRow ring={li === 0 ? ease(f, t(0, 0.1), 10) : 0} />
        {li === 1 && (
          <g opacity={o}>
            <circle cx={880} cy={640} r={44} fill={GRN} stroke="#fff" strokeWidth={4} />
            <Lbl x={880} y={642} text="0" size={52} color="#fff" />
            <circle cx={1040} cy={640} r={44} fill="none" stroke={GREY} strokeWidth={6} strokeDasharray="12 9" opacity={0.9} />
            <Lbl x={1040} y={642} text="0" size={52} color={GREY} />
            <g opacity={ease(f, t(1, 0.62), 10)} stroke={RED} strokeWidth={9} strokeLinecap="round">
              <line x1={1000} y1={600} x2={1080} y2={680} />
              <line x1={1080} y1={600} x2={1000} y2={680} />
            </g>
          </g>
        )}
        {li === 2 && (
          <g opacity={o}>
            {range(21).map((i) => {
              const x = i - 10;
              if (x === 0) return null;
              const isOdd = Math.abs(x) % 2 === 1;
              return <circle key={x} cx={960 + 70 * x} cy={560} r={17} fill={isOdd && odd > 0.5 ? 'none' : RED} stroke={isOdd && odd > 0.5 ? GREY : '#fff'} strokeWidth={isOdd && odd > 0.5 ? 5 : 3} />;
            })}
          </g>
        )}
        {li === 4 && (
          <g>
            {edges.map(([a, b], i) => <Arrow key={i} a={[nodes[a][1], nodes[a][2]]} b={[nodes[b][1], nodes[b][2]]} cut={42} w={5} head={12} o={tr(0.1 + 0.07 * i)} />)}
            {nodes.map(([lab, x, y], i) => {
              const a = i === 0 ? tr(0.0) : i < 3 ? tr(0.2) : tr(0.4);
              return (
                <g key={i} opacity={a}>
                  <circle cx={x} cy={y} r={38} fill={i === 0 || i === 4 ? GRN : '#fff'} stroke={i === 0 || i === 4 ? '#fff' : GRN} strokeWidth={5} />
                  <Lbl x={x} y={y + 2} text={lab} size={48} color={i === 0 || i === 4 ? '#fff' : C.ink} />
                </g>
              );
            })}
            <Lbl x={360} y={460} text="one walk earlier" size={44} color={PUR} anchor="start" weight={800} o={tr(0.15)} />
          </g>
        )}
      </Stage>
      {li === 0 && <>{tag('Choice A · 10')}<Eq x={960} y={330} center tex="5+5=10" start={t(0, 0.05)} size={96} color={RED} /><Eq x={960} y={560} center tex="0\to1\to0\to\cdots\to0" start={t(0, 0.55)} size={64} color={PUR} /></>}
      {li === 1 && <>{tag('Choice C · 12')}<Eq x={960} y={380} center tex="6\times2=12" start={t(1, 0.05)} size={96} color={RED} /></>}
      {li === 2 && <>{tag('Choice D · 20')}<Eq x={960} y={380} center tex="10\times2=20" start={t(2, 0.05)} size={96} color={RED} /><Eq x={960} y={630} center tex="9\to8\to\cdots\to0\to1" start={t(2, 0.6)} size={64} color={PUR} /></>}
      {li === 3 && (
        <>
          {tag('Choice E · 1024')}
          <Eq x={960} y={380} center tex="2^{10}=1024" start={t(3, 0.05)} size={96} color={RED} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: 590, display: 'flex', justifyContent: 'center', gap: 14 }}>
            {chips.map((i) => (
              <div key={i} style={{ background: PUR, color: '#fff', borderRadius: 18, padding: '8px 18px', fontSize: 48, fontWeight: 900, ...fadeUp(f, t(3, 0.4 + 0.045 * i), 8) }}>×2</div>
            ))}
          </div>
        </>
      )}
      {li === 4 && (
        <>
          <Eq x={1560} y={440} center tex="\text{doubling says }4" start={t(4, 0.55)} size={52} color={RED} />
          <Eq x={1560} y={540} center tex="\text{really }3" start={t(4, 0.75)} size={64} color={OK} />
        </>
      )}
    </>
  );
};

// ---- variant ----
const GTEX = (c1: string, c2: string, c3: string) => `g(x)=\\textcolor{${c3}}{\\big|}\\,\\textcolor{${c1}}{|x|}\\,\\textcolor{${c2}}{-2}\\,\\textcolor{${c3}}{\\big|}`;
const VariantCard: React.FC<{ scene: Scene; sweep?: boolean; plain?: boolean }> = ({ scene, sweep, plain }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const on = (v: number) => sweep && f >= v;
  const tex = GTEX(on(t(1, 0.2)) ? GRN : C.ink, on(t(1, 0.5)) ? GRN : C.ink, on(t(1, 0.8)) ? GRN : C.ink);
  const so = plain ? 1 : ease(f, t(1, 0.0), 10);
  const to = plain ? 1 : ease(f, t(2, 0.0), 10);
  return (
    <>
      <div style={{ position: 'absolute', left: 300, top: plain ? 120 : 190, opacity: so }}><Tex tex={tex} size={80} /></div>
      <div style={{ position: 'absolute', left: 300, top: plain ? 250 : 320, fontSize: 52, fontWeight: 600, lineHeight: 1.35, whiteSpace: 'nowrap', opacity: to }}>
        Apply g five times in a row.
        <br />
        For how many real numbers x is the final result 0?
      </div>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const h = hopAt(f, t(0, 0.2), t(0, 0.95), [9, 7, 5, 3, 1]);
  return (
    <>
      <Stage>
        <Street y={720} labels={false} />
        <House x={SP(0)} y={720} s={1} />
        <Dog x={SP(h.x)} y={720} s={0.8} color={PUR} lift={h.lift} />
        {h.walks > 0 && <Lbl x={SP(h.x)} y={560} text="2 blocks" size={44} color={PUR} o={0.9} />}
      </Stage>
      <VariantCard scene={scene} sweep />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <VariantCard scene={scene} plain />
    <Countdown scene={scene} seconds={5} x={960} y={670} tick={TICK} label="Pause & try it!" />
  </>
);

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const VX = (i: number) => 260 + 350 * (i - 1);
  const VY = (d: number) => 700 - 45 * d;
  const cols: number[][] = [[2], [0, 4], [2, 6], [0, 4, 8], [2, 6, 10]];
  const starts = [t(0, 0.35), t(1, 0.1), t(1, 0.55), t(2, 0.1), t(2, 0.55)];
  const split = ease(f, t(3, 0.45), 12);
  const absent = ease(f, t(3, 0.1), 12);
  const goal = ease(f, t(0, 0.05), 10);
  return (
    <>
      <Stage>
        {range(5).map((i) => <Lbl key={i} x={VX(i + 1)} y={165} text={`${i + 1} step${i ? 's' : ''} back`} size={48} color={C.muted} weight={800} o={ease(f, starts[i], 10)} />)}
        <circle cx={100} cy={700} r={30} fill={GRN} stroke="#fff" strokeWidth={4} opacity={goal} />
        <Lbl x={100} y={702} text="0" size={44} color="#fff" o={goal} />
        <Arrow a={[100, 700]} b={[VX(1), VY(2)]} cut={26} w={4} head={10} o={ease(f, starts[0], 10)} />
        {cols.map((ds, ci) => (
          <g key={ci}>
            {ci < 4 && ds.flatMap((d) => [d - 2, d + 2].filter((e) => e >= 0 && stepF(e, 2) === d).map((e) => (
              <Arrow key={`${d}${e}`} a={[VX(ci + 1), VY(d)]} b={[VX(ci + 2), VY(e)]} cut={22} w={4} head={10} o={ease(f, starts[ci + 1], 10) * 0.9} />
            )))}
            {ds.map((d) => (
              <g key={d} opacity={ease(f, starts[ci], 10)}>
                <circle cx={VX(ci + 1)} cy={VY(d)} r={16} fill={GRN} stroke="#fff" strokeWidth={3} />
                <Lbl x={VX(ci + 1) + 26} y={VY(d)} text={ci === 4 && split > 0.5 ? `±${d}` : String(d)} size={48} anchor="start" color={ci === 4 && split > 0.5 ? PUR : C.ink} />
              </g>
            ))}
          </g>
        ))}
        {/* 0 is not on the list in the last column */}
        <circle cx={VX(5)} cy={VY(0)} r={20} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="8 7" opacity={absent} />
        <Lbl x={VX(5) + 36} y={VY(0)} text="no 0" size={44} anchor="start" color={RED} o={absent} />
      </Stage>
      <Eq x={520} y={225} tex="3\times2=6" start={t(4, 0.05)} size={84} color={OK} />
      <Answer x={330} y={400} value="6" chime={CHIME} start={t(4, 0.55)} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const rows: Record<number, number> = {};
  for (let n = 1; n <= 10; n++) rows[n] = -50;
  const out = fadeTo(f, t(2, 0.0));
  const ph = Math.max(0, Math.min(1, (f - t(0, 0.05)) / (t(0, 0.92) - t(0, 0.05))));
  const pos = 10 - 9 * (ph < 0.5 ? ph * 2 : 2 - 2 * ph);
  const glow: Record<number, number> = {};
  if (f < t(1, 0)) for (let n = 1; n <= 10; n++) glow[n] = Math.max(0, 1 - Math.abs(n - pos)) * (ph > 0 ? 1 : 0);
  const ring: [number, number][] = [];
  if (f >= t(1, 0.1)) [-10, -8, -6, -4, -2].forEach((x) => ring.push([10, x]));
  if (f >= t(1, 0.4)) [2, 4, 6, 8, 10].forEach((x) => ring.push([10, x]));
  const zeroO = ease(f, t(1, 0.7), 10);
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Ladder rows={rows} glow={glow} ring={ring} />
          <circle cx={LP(0)} cy={LY(10)} r={26} fill="none" stroke={C.amber} strokeWidth={7} opacity={zeroO} />
        </Stage>
        <Pill x={300} y={118} color={PUR} style={{ fontSize: 40, opacity: ease(f, t(0, 0.05), 10) }}>start at the end, step back</Pill>
      </div>
      <SignOff start={t(2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-one': SolOne,
  'sol1-two': SolTwo,
  'sol1-three': SolThree,
  'sol1-rule': SolRule,
  'sol1-answer': SolAnswer,
  sol2: Sol2,
  'sol2-fractions': SolFractions,
  'sol2-count': SolCount,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`2026-12-25-robot-dog-ten-walks-thumb`): the dog four blocks from home, one jump arrow, x10. No answer, no numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Every</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>Start?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 660 }}>
      <svg viewBox="0 0 660 660" style={{ width: '100%', height: '100%' }}>
        <line x1={20} y1={470} x2={650} y2={470} stroke={GREY} strokeWidth={10} strokeLinecap="round" />
        {range(6).map((i) => <line key={i} x1={90 + 105 * i} y1={456} x2={90 + 105 * i} y2={484} stroke={SOFT} strokeWidth={6} />)}
        <House x={90} y={470} s={2.3} />
        <Dog x={510} y={470} s={1.35} />
        <path d="M 500 285 Q 455 175 400 285" fill="none" stroke={PUR} strokeWidth={14} strokeLinecap="round" />
        <polyline points="400,245 400,285 435,277" fill="none" stroke={PUR} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        <text x={450} y={180} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={128} fill={RED}>×10</text>
      </svg>
    </div>
  </ThumbFrame>
);
