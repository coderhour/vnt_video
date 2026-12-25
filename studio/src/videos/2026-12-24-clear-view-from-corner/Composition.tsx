import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-clear-view-from-corner';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = '#0cc281'; // dots (clear)
const OK = C.green; // answers
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const BLU = '#2f80ed';
const GREY = '#aab2c5';

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const clear = (x: number, y: number) => gcd(x, y) === 1;
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

// ---------- small building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 110, top: y - 110, width: 220, height: 220, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the plane: 0..n grid, y up, the eye at (0, 0) ----------
type DS = { fill?: string; r?: number; ring?: string; dash?: boolean; op?: number };
const OX = 180, OY = 790;
const Plane: React.FC<{ n?: number; u?: number; ticksAt?: number; dot: (x: number, y: number) => DS; children?: React.ReactNode }> = ({ n = 6, u = n === 7 ? 90 : 104, ticksAt = 0, dot, children }) => {
  const f = useCurrentFrame();
  const px = (x: number) => OX + u * x, py = (y: number) => OY - u * y;
  const ks = Array.from({ length: n }, (_, i) => i + 1);
  const tl = ease(f, ticksAt, 14);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
      <line x1={OX} y1={OY} x2={px(n + 0.6)} y2={OY} stroke="#8d9ab3" strokeWidth={5} strokeLinecap="round" />
      <line x1={OX} y1={OY} x2={OX} y2={py(n + 0.6)} stroke="#8d9ab3" strokeWidth={5} strokeLinecap="round" />
      {ks.map((k) => (
        <g key={k}>
          <line x1={px(k)} y1={OY - 8} x2={px(k)} y2={OY + 8} stroke="#8d9ab3" strokeWidth={4} />
          <line x1={OX - 8} y1={py(k)} x2={OX + 8} y2={py(k)} stroke="#8d9ab3" strokeWidth={4} />
          <text x={px(k)} y={OY + 50} fontSize={48} fontWeight={800} textAnchor="middle" fill={C.ink} opacity={tl}>{k}</text>
          <text x={OX - 24} y={py(k) + 17} fontSize={48} fontWeight={800} textAnchor="end" fill={C.ink} opacity={tl}>{k}</text>
        </g>
      ))}
      {ks.flatMap((x) => ks.map((y) => {
        const d = dot(x, y);
        return (
          <g key={`${x}-${y}`} opacity={d.op ?? 1}>
            {d.ring && <circle cx={px(x)} cy={py(y)} r={(d.r ?? 15) + 12} fill="none" stroke={d.ring} strokeWidth={6} strokeDasharray={d.dash ? '9 8' : undefined} />}
            <circle cx={px(x)} cy={py(y)} r={d.r ?? 15} fill={d.fill ?? GREY} />
          </g>
        );
      }))}
      <text x={OX} y={OY + 50} fontSize={48} fontWeight={800} textAnchor="middle" fill={C.muted} opacity={tl}>(0, 0)</text>
      {children}
      <Eye x={OX} y={OY} />
    </svg>
  );
};
const Eye: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -34 0 Q 0 -34 34 0 Q 0 34 -34 0 Z" fill="#fff" stroke={VIO} strokeWidth={6} />
    <circle r={13} fill={VIO} />
    <circle cx={4} cy={-4} r={4} fill="#fff" />
  </g>
);
const Seg: React.FC<{ x2: number; y2: number; u?: number; color: string; w?: number; op?: number; p?: number }> = ({ x2, y2, u = 104, color, w = 7, op = 1, p = 1 }) => (
  <line x1={OX} y1={OY} x2={OX + (u * x2 - 0) * p} y2={OY - u * y2 * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={op} />
);

// ---------- question panel (right) ----------
const LET = ['A', 'B', 'C', 'D', 'E'];
const VALS = [18, 21, 23, 25, 36];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 14, ...fadeUp(f, start, 8) }}>
      {VALS.map((v, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {LET[i]} {v}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};
const QCard: React.FC<{ y: number; sz: number; start?: number }> = ({ y, sz, start = 0 }) => {
  const f = useCurrentFrame();
  const t = (s: string) => <Tex tex={s} size={sz + 6} />;
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 32px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.42, ...fadeUp(f, start, 8) }}>
      How many points {t('(x, y)')} with {t('x')} and {t('y')} each in {t('\\{1, 2, 3, 4, 5, 6\\}')} have the property that the segment from {t('(0, 0)')} to {t('(x, y)')} passes through no other point with whole-number coordinates?
    </div>
  );
};
/** The pause-card countdown, scaled to fit under the question. */
const Pause: React.FC<{ scene: Scene }> = ({ scene }) => (
  <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: 'scale(0.6)', transformOrigin: '1440px 540px' }}>
    <Countdown scene={scene} seconds={5} x={1440} y={800} tick={TICK} />
  </div>
);

const grey = () => ({});
const final = (x: number, y: number): DS => (clear(x, y) ? { fill: GRN } : { fill: AMB });

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const th = ((10 + 66 * (0.5 - 0.5 * Math.cos(f / 36))) * Math.PI) / 180;
  const L = 820;
  return (
    <>
      <Plane dot={grey}>
        <line x1={OX} y1={OY} x2={OX + L * Math.cos(th)} y2={OY - L * Math.sin(th)} stroke={VIO} strokeWidth={14} strokeLinecap="round" opacity={0.2} />
      </Plane>
      <Label x={1440} y={330} center size={64} weight={900} start={at(scene, 0, 0.25)}>Which dots can you see?</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const pulses = [0.1, 0.3, 0.5, 0.7, 0.95].map((t) => L(4, t));
  const p = ease(f, L(2, 0.3), 24);
  return (
    <>
      <Plane n={6} dot={grey} ticksAt={-20} />
      <QCard y={125} sz={38} start={L(1, 0.05)} />
      <ChoiceRow x={1000} y={520} size={44} start={L(1, 0.3)} pulses={pulses} />
      {f >= L(2, 0.25) && (
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          <line x1={1060} y1={830} x2={1060 + 460 * p} y2={830 - 120 * p} stroke={VIO} strokeWidth={7} strokeLinecap="round" />
          <g transform="translate(1060 830)"><Eye x={0} y={0} s={0.8} /></g>
          <circle cx={1520} cy={710} r={15} fill={GREY} opacity={p} />
        </svg>
      )}
      <Label x={1555} y={655} size={52} color={C.ink} start={L(2, 0.55)}>(x, y)</Label>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const s0 = L(0, 0.12), s1 = L(0, 0.5);
  const e = ease(f, s0, 16);
  return (
    <>
      <Plane dot={grey} />
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={1100} y1={520} x2={1760} y2={520} stroke={VIO} strokeWidth={6} strokeDasharray="4 12" opacity={0.5 * e} />
        <line x1={1100} y1={520} x2={1400} y2={520} stroke={VIO} strokeWidth={8} opacity={e} strokeLinecap="round" />
        <g opacity={e}><Eye x={1100} y={520} s={1.2} /></g>
        <circle cx={1400} cy={520} r={24} fill={VIO} opacity={ease(f, s0 + 10, 12)} />
        <circle cx={1700} cy={520} r={24} fill={GREY} opacity={ease(f, s1, 12)} />
        <circle cx={1700} cy={520} r={38} fill="none" stroke={AMB} strokeWidth={6} strokeDasharray="9 8" opacity={ease(f, s1 + 14, 12)} />
      </svg>
      <Label x={1400} y={580} center size={52} start={s0 + 12}>near post</Label>
      <Label x={1700} y={580} center size={52} start={s1 + 2} color={C.muted}>far post</Label>
      <Label x={1700} y={640} center size={48} color={AMB} start={s1 + 16}>hidden</Label>
      <Chip x={1440} y={330} center start={L(1, 0.3)} color={OK} size={64}>clear view</Chip>
    </>
  );
};

const Try: SceneComponent = ({ scene }) => (
  <>
    <Plane dot={grey} />
    <QCard y={125} sz={34} />
    <ChoiceRow x={1000} y={405} size={42} />
    <Pause scene={scene} />
  </>
);

// ---------- solution 1: the test ----------
const Rule: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const a = f < L(2);
  const p1 = ease(f, L(0, 0.1), 22), p2 = ease(f, L(2, 0.1), 22);
  const dot = (x: number, y: number): DS => {
    if (a) {
      if (x === 4 && y === 2) return { fill: AMB, ring: AMB, op: 1 };
      if (x === 2 && y === 1 && f >= L(0, 0.55)) return { ring: VIO };
      return {};
    }
    if (x === 4 && y === 3 && f >= L(3, 0.3)) return { fill: GRN, ring: GRN };
    if (x === 4 && y === 3) return { ring: VIO };
    return {};
  };
  // arrow from (4,2) back to (2,1)
  const q = ease(f, L(1, 0.5), 20);
  return (
    <>
      <Plane dot={dot}>
        {a && <Seg x2={4} y2={2} color={VIO} p={p1} />}
        {!a && <Seg x2={4} y2={3} color={VIO} p={p2} />}
        {a && f >= L(1, 0.5) && (
          <path d={`M ${OX + 386} ${OY - 190} Q ${OX + 330} ${OY - 100} ${OX + 262 + 30 * (1 - q)} ${OY - 131 - 10 * (1 - q)}`} fill="none" stroke={AMB} strokeWidth={7} strokeLinecap="round" markerEnd="url(#ah)" opacity={q} />
        )}
        <defs><marker id="ah" markerWidth="4" markerHeight="4" refX="2.5" refY="2" orient="auto"><path d="M0,0 L4,2 L0,4 Z" fill={AMB} /></marker></defs>
      </Plane>
      <Win from={0} to={L(2)}>
        <Eq x={1000} y={170} start={L(0, 0.5)} tex={T`(4, 2)`} size={72} />
        <Chip x={1300} y={175} start={L(0, 0.7)} color={AMB} size={54}>blocked</Chip>
        <Eq x={1000} y={330} start={L(1, 0.35)} tex={T`4 \div 2 = 2`} size={64} />
        <Eq x={1000} y={450} start={L(1, 0.6)} tex={T`2 \div 2 = 1`} size={64} />
        <Label x={1000} y={580} size={50} color={VIO} start={L(1, 0.8)}>back to (2, 1)</Label>
      </Win>
      <Win from={L(2)} to={L(4)}>
        <Eq x={1000} y={170} start={L(2, 0.2)} tex={T`(4, 3)`} size={72} />
        <Label x={1000} y={300} w={820} size={50} color={C.muted} start={L(2, 0.5)}>a closer dot: just as steep, smaller numbers</Label>
        <Eq x={1000} y={440} start={L(3, 0.1)} tex={T`\dfrac{3}{4}`} size={84} />
        <Label x={1180} y={490} size={50} color={C.muted} start={L(3, 0.2)}>can't be reduced</Label>
        <Chip x={1000} y={700} start={L(3, 0.55)} color={GRN} size={56}>clear</Chip>
      </Win>
      <Card x={1000} y={260} w={860} h={340} start={L(4, 0.2)} color={AMB} />
      <Label x={1040} y={290} w={780} size={56} weight={900} start={L(4, 0.25)}>blocked</Label>
      <Label x={1040} y={375} w={780} size={56} weight={800} start={L(4, 0.55)} color={C.ink}>x and y share a factor bigger than 1</Label>
    </>
  );
};

// ---------- solution 1: column by column ----------
const NOTES = ['nothing shared', 'y odd', 'skip 3, 6', 'y odd', 'skip 5', 'only 1, 5'];
const CNT = [6, 3, 4, 3, 5, 2];
const Count: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const col = [0, 1, 2, 3, 4, 5].filter((i) => f >= L(i, 0.1)).length; // columns colored so far
  const cur = col - 1;
  const dot = (x: number, y: number): DS => (x <= col ? final(x, y) : {});
  return (
    <>
      <Plane dot={dot}>
        {cur >= 0 && <rect x={OX + 104 * (cur + 1) - 38} y={OY - 6 * 104 - 34} width={76} height={6 * 104 - 26} rx={30} fill="none" stroke={VIO} strokeWidth={6} />}
      </Plane>
      <Label x={1000} y={140} size={56} weight={900} color={C.muted} start={0}>x</Label>
      <Label x={1130} y={140} size={56} weight={900} color={GRN} start={0}>clear</Label>
      {CNT.map((c, i) => (
        <div key={i}>
          <Label x={1000} y={225 + i * 100} size={56} weight={900} start={L(i, 0.1)}>{i + 1}</Label>
          <Label x={1160} y={225 + i * 100} size={56} weight={900} color={GRN} start={L(i, 0.65)}>{c}</Label>
          <Label x={1280} y={232 + i * 100} size={48} weight={700} color={C.muted} start={L(i, 0.4)}>{NOTES[i]}</Label>
        </div>
      ))}
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 1);
  const fl = L(1, 0.15);
  const beams = [] as [number, number][];
  for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (clear(x, y)) beams.push([x, y]);
  const op = f < fl ? 0 : 0.28 + 0.7 * (1 - ease(f, fl + 6, 40));
  return (
    <>
      <Plane dot={final}>
        {beams.map(([x, y]) => <Seg key={`${x}${y}`} x2={x} y2={y} color={GRN} w={6} op={op} />)}
      </Plane>
      <Eq x={1000} y={170} start={L(0, 0.1)} tex={T`6 + 3 + 4 + 3 + 5 + 2`} size={72} />
      <Eq x={1000} y={300} start={fl} tex={T`= 23`} size={100} color={OK} />
      <ChoiceRow x={1000} y={600} size={44} greenAt={end} />
      {f >= end && <Confetti x={1560} y={470} start={end} seed={3} />}
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count the blocked ones ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const ev = (v: number) => v % 2 === 0;
  const dot = (x: number, y: number): DS => {
    if (f >= L(6)) return final(x, y);
    const d: DS = {};
    if (f >= L(1, 0.4) && ev(x) && ev(y)) { d.fill = AMB; d.ring = AMB; }
    if (f >= L(2, 0.4) && x % 3 === 0 && y % 3 === 0) { d.fill = VIO; d.ring = x === 6 && y === 6 && f >= L(3, 0.2) ? '#000' : VIO; }
    if (f >= L(4, 0.4) && x === 5 && y === 5) { d.fill = BLU; d.ring = BLU; }
    return d;
  };
  return (
    <>
      <Plane dot={dot}>
        {f >= L(3, 0.2) && f < L(6) && <circle cx={OX + 624} cy={OY - 624} r={40} fill="none" stroke={C.ink} strokeWidth={5} />}
      </Plane>
      <Win from={0} to={L(6)}>
        <Eq x={1000} y={150} start={L(0, 0.55)} tex={T`6 \times 6 = 36`} size={64} />
        <Label x={1000} y={270} size={48} color={AMB} start={L(1, 0.15)}>both even</Label>
        <Eq x={1380} y={256} start={L(1, 0.5)} tex={T`3 \times 3 = 9`} size={60} />
        <Label x={1000} y={380} size={48} color={VIO} start={L(2, 0.15)}>multiples of 3</Label>
        <Eq x={1380} y={366} start={L(2, 0.55)} tex={T`2 \times 2 = 4`} size={60} />
        <Eq x={1000} y={490} start={L(3, 0.35)} tex={T`9 + 4 - 1 = 12`} size={64} />
        <Label x={1000} y={610} size={48} color={BLU} start={L(4, 0.15)}>multiples of 5</Label>
        <Eq x={1000} y={680} start={L(4, 0.55)} tex={T`12 + 1 = 13`} size={64} />
        <Label x={1000} y={780} size={48} color={C.muted} start={L(5, 0.3)}>4 and 6: both already even</Label>
      </Win>
      <Win from={L(6)} to={L(7)}>
        <Eq x={1000} y={250} start={L(6, 0.3)} tex={T`36 - 13 = 23`} size={92} color={OK} />
      </Win>
      <Win from={L(7)}>
        <Chip x={1440} y={300} center start={L(7, 0.4)} color={VIO} soft size={56}>big grid</Chip>
        <Chip x={1440} y={420} center start={L(7, 0.6)} color={VIO} soft size={56}>few shared primes</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const phase = [0, 1, 3, 5].filter((i) => f >= L(i)).length - 1; // 0 E, 1 D, 2 A, 3 B
  const ev = (v: number) => v % 2 === 0;
  const dot = (x: number, y: number): DS => {
    if (phase === 0) return { fill: RED, ring: undefined };
    if (phase === 1) {
      const out = (ev(x) && ev(y)) || (x === 3 && y === 3) || (x === 5 && y === 5);
      if (out) return { fill: AMB, op: 0.6 };
      if (f >= L(2, 0.3) && ((x === 3 && y === 6) || (x === 6 && y === 3))) return { fill: GREY, ring: RED };
      return { fill: GREY };
    }
    if (phase === 2) {
      if (ev(x) !== ev(y)) return { fill: RED };
      if (f >= L(4, 0.3) && x === 3 && y === 5) return { fill: GRN, ring: GRN };
      if (f >= L(4, 0.3) && ev(x) === ev(y)) return { fill: GREY, op: 0.6 };
      return { fill: GREY };
    }
    const up = y >= x;
    const sw = (x === 1 && y === 2) || (x === 2 && y === 1);
    if (f >= L(6, 0.3) && sw) return { fill: sw ? RED : GREY, ring: RED };
    return up ? { fill: RED } : { fill: GREY, op: 0.55 };
  };
  const hdr = (val: string, s: number, e: number) => <Chip x={1000} y={150} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  return (
    <>
      <Plane dot={dot} />
      {hdr('Choice E: 36', L(0, 0.1), L(1))}
      {hdr('Choice D: 25', L(1, 0.05), L(3))}
      {hdr('Choice A: 18', L(3, 0.05), L(5))}
      {hdr('Choice B: 21', L(5, 0.05), INF)}
      <Win from={0} to={L(1)}>
        <Eq x={1000} y={300} start={L(0, 0.5)} tex={T`6 \times 6 = 36`} size={72} />
        <Label x={1000} y={440} size={52} color={C.muted} start={L(0, 0.7)}>no check for blocked dots</Label>
      </Win>
      <Win from={L(1)} to={L(3)}>
        <Eq x={1000} y={300} start={L(1, 0.5)} tex={T`36 - 9 - 1 - 1 = 25`} size={66} />
        <Label x={1000} y={440} w={840} size={52} color={RED} start={L(2, 0.2)}>(3, 6) and (6, 3) are blocked too</Label>
      </Win>
      <Win from={L(3)} to={L(5)}>
        <Eq x={1000} y={300} start={L(3, 0.5)} tex={T`9 + 9 = 18`} size={72} />
        <Label x={1000} y={400} size={44} color={C.muted} start={L(3, 0.7)}>even x, odd y: 9</Label>
        <Label x={1000} y={450} size={44} color={C.muted} start={L(3, 0.9)}>odd x, even y: 9</Label>
        <Label x={1000} y={525} size={52} color={GRN} start={L(4, 0.2)}>(3, 5) is clear too</Label>
      </Win>
      <Win from={L(5)}>
        <Eq x={1000} y={300} start={L(5, 0.5)} tex={T`1 + 2 + 3 + 4 + 5 + 6 = 21`} size={54} />
        <Label x={1000} y={520} w={840} size={52} color={C.muted} start={L(5, 0.8)}>pairs counted once</Label>
        <Label x={1000} y={600} w={840} size={52} color={RED} start={L(6, 0.3)}>(1, 2) and (2, 1) are different dots</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const U7 = 90;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Plane n={7} u={U7} dot={grey} />
    <Chip x={1000} y={160} start={0} color={GRN} size={60}>Your turn!</Chip>
    <Eq x={1000} y={320} start={at(scene, 0, 0.3)} tex={T`1 \le x \le 7,\; 1 \le y \le 7`} size={64} />
    <Label x={1000} y={480} w={840} size={56} weight={900} start={at(scene, 0, 0.7)}>How many dots can you see?</Label>
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Plane n={7} u={U7} dot={grey} />
    <Chip x={1000} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Eq x={1000} y={290} start={0} tex={T`1 \le x \le 7,\; 1 \le y \le 7`} size={60} />
    <Label x={1000} y={400} size={52} weight={900} start={0}>How many dots can you see?</Label>
    <Pause scene={scene} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const dot = (x: number, y: number): DS => {
    if (x <= 6 && y <= 6) return clear(x, y) ? { fill: GRN } : { fill: GREY, op: 0.5 };
    if (f < L(2, 0.2)) return { fill: GREY, op: 0.8, ring: f >= L(0, 0.5) ? VIO : undefined, dash: true };
    if (x === 7 && y === 7) return { fill: AMB, ring: AMB };
    return { fill: GRN, ring: GRN };
  };
  return (
    <>
      <Plane n={7} u={U7} dot={dot} />
      <Win from={L(1)} to={L(3)}>
        <Chip x={1000} y={170} start={L(1, 0.3)} color={VIO} size={60}>7 is prime</Chip>
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Chip x={1000} y={300} start={L(2, 0.25)} color={GRN} soft size={52}>new column: 6</Chip>
        <Chip x={1000} y={410} start={L(2, 0.5)} color={GRN} soft size={52}>new row: 6</Chip>
        <Chip x={1000} y={520} start={L(2, 0.75)} color={AMB} soft size={52}>(7, 7) is blocked</Chip>
      </Win>
      <Eq x={1000} y={260} start={L(3, 0.1)} tex={T`23 + 6 + 6`} size={88} />
      <Eq x={1000} y={400} start={L(4, 0.1)} tex={T`= 35`} size={110} color={OK} />
      {f >= end && <Confetti x={1560} y={620} start={end} seed={7} />}
      <Badge x={1560} y={620} value="35" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Tree: React.FC<{ x: number; y: number; op: number }> = ({ x, y, op }) => (
  <g opacity={op}>
    <rect x={x - 6} y={y} width={12} height={34} fill="#9a6b3f" />
    <circle cx={x} cy={y - 8} r={30} fill={GRN} />
  </g>
);
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  return (
    <>
      <Plane dot={final} />
      <Card x={1000} y={200} w={860} h={290} start={L(0, 0.35)} />
      <Label x={1040} y={230} w={780} size={52} weight={900} start={L(0, 0.4)}>You see a dot when</Label>
      <Label x={1040} y={320} w={780} size={50} weight={900} color={GRN} start={L(0, 0.6)}>x and y share only the factor&nbsp;1</Label>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => (
          <Tree key={`${r}${c}`} x={1080 + c * 150 + r * 40} y={560 + r * 90} op={ease(f, L(1, 0.05 + 0.03 * (r * 5 + c)), 10)} />
        )))}
        <line x1={1030} y1={640} x2={1800} y2={640} stroke={VIO} strokeWidth={6} strokeDasharray="4 12" opacity={ease(f, L(1, 0.4), 12)} />
      </svg>
      <SignOff start={L(1, 0.62)} text="Keep your eyes open!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try,
  'sol1-rule': Rule,
  'sol1-count': Count,
  'sol1-total': Total,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): grey dot grid, an eye at the corner, one beam between dots. No clear/blocked colors, no 23.
export const Thumb: React.FC = () => {
  const u = 92, ox = 62, oy = 610, slope = 2 / 7; // beam clears every dot (r 8) by ~4 px
  const ks = [1, 2, 3, 4, 5, 6];
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Who\u2019s', <span key="u" style={{ color: RED }}>Hiding?</span>]}>
      <svg width={640} height={660} viewBox="0 0 640 660">
        <line x1={ox} y1={oy} x2={ox + 560} y2={oy - 560 * slope} stroke={VIO} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
        {ks.flatMap((x) => ks.map((y) => <circle key={`${x}${y}`} cx={ox + u * x} cy={oy - u * y} r={8} fill={GREY} />))}
        <g transform={`translate(${ox} ${oy}) scale(1.5)`}><Eye x={0} y={0} /></g>
      </svg>
    </ThumbFrame>
  );
};

export type { Scene };
