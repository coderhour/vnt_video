import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-hundred-survivors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';
const CIRC = [GRN, VIO, AMB];

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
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
  x, y, start, end = INF, color, size = 46, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 44, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.1, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number; end?: number }> = ({ x, y, value, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A number tile. */
const Tile: React.FC<{ x: number; y: number; n: string | number; w?: number; h?: number; size?: number; start?: number; end?: number; bg?: string; border?: string; color?: string; op?: number; dy?: number }> = ({
  x, y, n, w = 110, h = 100, size = 52, start = 0, end = INF, bg = NEU, border = '#cfd4e2', color = C.ink, op = 1, dy = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y + dy, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, background: bg, color, border: `5px solid ${border}`, opacity: ease(f, start, 8) * op * (1 - ease(f, end - 7, 7)) }}>{n}</div>
  );
};

const QCard: React.FC<{ y?: number; w: number; sz: number; m?: number; start?: number; text?: [string, string, string] }> = ({ y = 150, w, sz, m = INF, start = 0, text }) => {
  const f = useCurrentFrame();
  const [a, b, c] = text ?? ['How many whole numbers from 1 to 500 are ', 'not divisible by 2, 3 or 5', '?'];
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {a}<Mark on={m}>{b}</Mark>{c}
    </div>
  );
};

const CHOICES = ['A  100', 'B  118', 'C  133', 'D  134', 'E  135'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 30px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the three equal circles (never sized by count) ----------
const R = 175, D = 230, OX = 525, OY = 400;
const P = { A: [455, 370], B: [825, 370], C: [640, 665], AB: [640, 335], AC: [573, 505], BC: [707, 505], T: [640, 462] } as const;
const CPOS = [[OX, OY], [OX + D, OY], [OX + D / 2, OY + D * 0.866]];
const Venn: React.FC<{ names: [string, string, string]; start?: number; end?: number; pulses?: number[]; lit?: boolean; litAt?: number }> = ({ names, start = 0, end = INF, pulses = [], lit = false, litAt = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const labelPos = [[420, 165], [860, 165], [640, 778]];
  return (
    <>
      {CPOS.map(([cx, cy], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 30)));
        return (
          <div key={i} style={{ position: 'absolute', left: cx - R, top: cy - R, width: 2 * R, height: 2 * R, borderRadius: '50%', boxSizing: 'border-box', border: `6px solid ${CIRC[i]}`, background: CIRC[i] + (p > 0.05 ? '55' : '2a'), opacity: ease(f, start, 12) * (1 - ease(f, end - 7, 7)) }} />
        );
      })}
      {names.map((n, i) => (
        <Label key={i} x={labelPos[i][0]} y={labelPos[i][1]} start={start + 4} end={end} size={46} color={CIRC[i]}>{n}</Label>
      ))}
      {lit && f >= litAt && (
        <div style={{ position: 'absolute', left: P.T[0] - 78, top: P.T[1] - 60, width: 156, height: 120, borderRadius: 40, background: '#fff', boxShadow: `0 0 ${30 + 12 * Math.sin((f - litAt) / 6)}px 8px ${AMB}`, opacity: ease(f, litAt, 10) }} />
      )}
    </>
  );
};
const Num: React.FC<{ at: readonly number[]; start: number; end?: number; color?: string; size?: number; sub?: string; children: React.ReactNode }> = ({ at: p, start, end = INF, color = C.ink, size = 54, sub, children }) => (
  <>
    <Label x={p[0]} y={p[1] - (sub ? 14 : 28)} start={start} end={end} size={size} weight={900} color={color}>{children}</Label>
    {sub && <Label x={p[0]} y={p[1] - 62} start={start} end={end} size={38} weight={900} color={C.ink}>{sub}</Label>}
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const row = (a: number, y: number) => Array.from({ length: 12 }, (_, i) => <Tile key={a + i} x={240 + i * 120} y={y} n={a + i} start={i * 2 + (y > 300 ? 8 : 0)} size={48} />);
  const bob = (k: number) => Math.sin((f + k * 20) / 14) * 10;
  return (
    <>
      {row(1, 200)}
      {row(13, 320)}
      <Label x={960} y={450} start={30} size={80} color={C.muted}>…</Label>
      <Tile x={1500} y={450} n={500} w={170} h={110} size={60} start={36} bg="#fff" border={GRN} />
      {[['÷ 2', 420, GRN], ['÷ 3', 760, VIO], ['÷ 5', 1100, AMB]].map(([t, x, c], i) => (
        <Chip key={i} x={x as number} y={650 + bob(i)} start={50 + i * 14} color={c as string} size={72}>{t}</Chip>
      ))}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.1, 0.4, 0.7].map((t) => at(scene, 3, t)).concat([0.15, 0.55].map((t) => at(scene, 4, t)));
  return (
    <>
      <QCard y={200} w={1700} sz={58} start={0} m={at(scene, 2, 0.3)} />
      <ChoiceRow x={120} y={560} size={64} start={at(scene, 1, 0.1)} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tile x={400} y={260} n={7} w={200} h={200} size={120} start={L(0)} bg="#fff" border={OK} />
      {[2, 3, 5].map((d, i) => (
        <Chip key={d} x={260 + i * 200} y={500} start={L(0, 0.3 + i * 0.15)} color={C.muted} soft size={50}>{d} no</Chip>
      ))}
      <Chip x={500} y={640} center start={L(0, 0.75)} color={OK} size={56}>survives</Chip>
      <Win from={L(1)}>
        <Tile x={1160} y={260} n={9} w={200} h={200} size={120} start={L(1)} bg="#fff" border="#cfd4e2" />
        <Chip x={1160} y={500} start={L(1, 0.2)} color={RED} size={60}>3 divides 9</Chip>
        <Strike x={1130} y={370} w={260} start={L(1, 0.35)} />
        <Chip x={1260} y={640} center start={L(1, 0.65)} color={RED} soft size={56}>crossed off</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard y={170} w={1240} sz={46} />
    <ChoiceRow x={60} y={430} size={46} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const NAMES: [string, string, string] = ['multiples of 2', 'multiples of 3', 'multiples of 5'];
const PX = 1040;
const Groups: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Venn names={NAMES} start={L(0, 0.4)} pulses={[L(1, 0.3), L(2, 0.3), L(3, 0.3)]} />
      <Num at={P.A} start={L(1, 0.6)} color={GRN}>250</Num>
      <Num at={P.B} start={L(2, 0.7)} color={VIO}>166</Num>
      <Num at={P.C} start={L(3, 0.55)} color={AMB}>100</Num>
      <Eq x={PX} y={230} start={L(1, 0.3)} tex={T`500 \div 2 = 250`} size={62} />
      <Eq x={PX} y={350} start={L(2, 0.2)} tex={T`3 \times 166 = 498`} size={62} />
      <Eq x={PX} y={470} start={L(3, 0.2)} tex={T`5 \times 100 = 500`} size={62} />
      <Eq x={PX} y={620} start={L(4, 0.2)} tex={T`250 + 166 + 100 = 516`} size={62} color={GRN} />
      <Chip x={PX} y={740} start={L(4, 0.6)} color={RED} size={60}>516 &gt; 500</Chip>
    </>
  );
};

const Pairs: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const drop = (1 - ease(f, L(0, 0.2), 20)) * -160;
  return (
    <>
      <Venn names={NAMES} start={0} pulses={[L(0, 0.15), L(0, 0.15)]} />
      <Tile x={P.AB[0] - 40} y={P.AB[1] - 40} n={6} w={80} h={80} size={52} start={L(0, 0.2)} end={L(1, 0.4)} dy={drop} bg="#fff" border={AMB} />
      <Chip x={PX} y={250} start={L(0, 0.6)} color={AMB} size={56}>counted 2 times</Chip>
      <Num at={P.AB} start={L(1, 0.5)} color={C.ink} size={50}>83</Num>
      <Num at={P.AC} start={L(2, 0.4)} size={46}>50</Num>
      <Num at={P.BC} start={L(2, 0.75)} size={46}>33</Num>
      <Eq x={PX} y={250 + 120} start={L(1, 0.3)} tex={T`6 \times 83 = 498`} size={62} />
      <Label x={PX} y={500} center={false} size={50} start={L(2, 0.35)} color={C.muted}>multiples of 10: 50</Label>
      <Label x={PX} y={570} center={false} size={50} start={L(2, 0.7)} color={C.muted}>multiples of 15: 33</Label>
      <Eq x={PX} y={640} start={L(3, 0.2)} tex={T`83 + 50 + 33 = 166`} size={62} />
      <Eq x={PX} y={750} start={L(3, 0.55)} tex={T`516 - 166 = 350`} size={62} color={GRN} />
    </>
  );
};

const Triple: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Venn names={NAMES} start={0} lit litAt={L(0, 0.05)} />
      <Tile x={P.T[0] - 40} y={P.T[1] - 40} n={30} w={80} h={80} size={46} start={L(0, 0.1)} end={L(1, 0.5)} bg="#fff" border={AMB} />
      <Chip x={PX} y={230} start={L(0, 0.3)} color={GRN} size={56}>counted +3</Chip>
      <Chip x={PX} y={340} start={L(0, 0.55)} color={RED} size={56}>taken off −3</Chip>
      <Eq x={PX} y={450} start={L(0, 0.75)} tex={T`3 - 3 = 0`} size={64} />
      <Num at={P.T} start={L(1, 0.65)} color={AMB} size={54}>16</Num>
      <Eq x={PX} y={570} start={L(1, 0.3)} tex={T`30 \times 16 = 480`} size={62} />
      <Eq x={PX} y={690} start={L(2, 0.25)} tex={T`350 + 16 = 366`} size={62} />
      <Chip x={PX} y={790} start={L(2, 0.8)} color={RED} soft size={46}>366 crossed off</Chip>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 1);
  return (
    <>
      <Eq x={960} y={190} center start={L(0, 0.1)} tex={T`500 - 366 = \boxed{\phantom{000}}`} size={90} />
      {f >= end - 8 && <Confetti x={960} y={470} start={end} seed={4} />}
      <Badge x={960} y={470} value="134" start={end - 8} />
      <Chime start={end} />
      <ChoiceRow x={120} y={700} size={60} greenAt={L(2, 0.1)} />
    </>
  );
};

// ---------- solution 2 ----------
const CW = 120, CH = 100;
const SURV = [1, 7, 11, 13, 17, 19, 23, 29];
const Cell: React.FC<{ n: number; x: number; y: number; on?: number; start: number; end?: number }> = ({ n, x, y, on = INF, start, end = INF }) => {
  const f = useCurrentFrame();
  const lit = f >= on;
  return <Tile x={x} y={y} n={n} w={CW - 10} h={CH - 10} size={n > 99 ? 48 : 52} start={start} end={end} bg={lit ? OK : NEU} border={lit ? OK : '#cfd4e2'} color={lit ? '#fff' : C.ink} op={1} />;
};
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const gx = 340, gy = 190;
  const fade = ease(f, L(1), 12);
  const survOn = (n: number) => L(1, 0.12 + 0.1 * SURV.indexOf(n));
  const topSurv = [1, 7, 11, 13, 17, 19];
  // grid of 1..30 until line 4, then the 1..20 spots + piece
  const showGrid = f < L(3, 0.2);
  const dim = (n: number) => (SURV.includes(n) ? 1 : 1 - 0.8 * fade);
  return (
    <>
      {showGrid && Array.from({ length: 30 }, (_, i) => {
        const n = i + 1, x = gx + (i % 10) * CW, y = gy + Math.floor(i / 10) * CH;
        const o = f >= L(2) ? 0.35 : dim(n);
        return (
          <div key={n} style={{ opacity: o * (1 - ease(f, L(3, 0.2) - 8, 8)) }}>
            <Cell n={n} x={x} y={y} start={Math.floor(i / 10) * 6} on={SURV.includes(n) ? survOn(n) : INF} />
          </div>
        );
      })}
      <Label x={340} y={500} center={false} size={50} color={C.muted} start={L(0, 0.4)} end={L(2)}>one block: 1 to 30</Label>
      {/* L3: the block copies 16 times */}
      <Win from={L(2)} to={L(3, 0.2)}>
        {Array.from({ length: 16 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', left: 110 + i * 106, top: 620, width: 96, height: 70, borderRadius: 14, background: GRN, opacity: ease(f, L(2, 0.05 + i * 0.03), 8), transform: `translateX(${(1 - ease(f, L(2, 0.05 + i * 0.03), 12)) * -30}px)` }} />
        ))}
        <Label x={960} y={540} size={50} start={L(2, 0.1)}>each bar is one block of 30</Label>
        <Label x={1748} y={540} size={60} weight={900} color={GRN} start={L(2, 0.55)}>480</Label>
        <Eq x={960} y={730} center start={L(2, 0.6)} tex={T`16 \times 8 = 128`} size={72} color={GRN} />
      </Win>
      {/* L4: the last 20 numbers line up under spots 1 to 20 */}
      <Win from={L(3, 0.2)} to={L(5)}>
        {Array.from({ length: 20 }, (_, i) => {
          const n = i + 1, x = gx + (i % 10) * CW, y = 170 + Math.floor(i / 10) * CH;
          return <Cell key={n} n={n} x={x} y={y} start={0} on={topSurv.includes(n) ? L(3, 0.25) : INF} />;
        })}
        {Array.from({ length: 20 }, (_, i) => {
          const n = 481 + i, x = gx + (i % 10) * CW, y = 470 + Math.floor(i / 10) * CH;
          const s = [481, 487, 491, 493, 497, 499].indexOf(n);
          return <Cell key={n} n={n} x={x} y={y} start={0} on={s >= 0 ? L(3, 0.4 + 0.08 * s) : INF} />;
        })}
        <Label x={200} y={200} size={44} color={C.muted} start={0}>spots</Label>
        <Label x={200} y={500} size={44} color={C.muted} start={0}>last 20</Label>
      </Win>
      <Eq x={960} y={730} center start={L(4, 0.2)} end={L(5)} tex={T`128 + 6 = 134`} size={80} color={GRN} />
      <Win from={L(5)}>
        <Label x={960} y={250} size={64} weight={900} start={L(5, 0.15)}>One block short enough to list?</Label>
        <Chip x={960} y={400} center start={L(5, 0.45)} color={GRN} size={64}>count by blocks</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const f = useCurrentFrame();
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('B  118', L(0, 0.05), L(1))}
      {hdr('C  133', L(1, 0.05), L(3))}
      {hdr('E  135', L(3, 0.05), L(4))}
      {hdr('A  100', L(4, 0.05), INF)}
      {/* B */}
      <Eq x={150} y={350} start={L(0, 0.4)} end={L(1)} tex={T`350 + 16 + 16 = 382`} size={78} />
      <Eq x={150} y={500} start={L(0, 0.7)} end={L(1)} tex={T`500 - 382 = 118`} size={78} />
      <Label x={150} y={650} center={false} size={48} color={RED} start={L(0, 0.8)} end={L(1)}>16 added back twice</Label>
      {/* C */}
      <Eq x={150} y={340} start={L(1, 0.4)} end={L(3)} tex={T`\dfrac{8}{30} \times 500 = 133\tfrac{1}{3} \to 133`} size={78} />
      {Array.from({ length: 16 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: 150 + i * 96, top: 560, width: 86, height: 64, borderRadius: 12, background: GRN, opacity: ease(f, L(2, 0.1 + i * 0.03), 8) * (1 - ease(f, L(3) - 6, 6)) }} />
      ))}
      <div style={{ position: 'absolute', left: 150 + 16 * 96, top: 560, width: 60, height: 64, borderRadius: 12, background: AMB, opacity: ease(f, L(2, 0.65), 8) * (1 - ease(f, L(3) - 6, 6)) }} />
      <Label x={150} y={650} center={false} size={46} start={L(2, 0.3)} end={L(3)}>16 full blocks</Label>
      <Label x={1562} y={650} center={false} size={46} color={AMB} start={L(2, 0.65)} end={L(3)}>loose 20</Label>
      {/* E */}
      {Array.from({ length: 20 }, (_, i) => {
        const n = 481 + i, s = [481, 487, 491, 493, 497, 499].indexOf(n);
        return <Cell key={n} n={n} x={240 + (i % 10) * CW} y={330 + Math.floor(i / 10) * CH} start={L(3, 0.1)} end={L(4)} on={s >= 0 ? L(3, 0.35 + 0.05 * s) : INF} />;
      })}
      <Chip x={240} y={600} start={L(3, 0.7)} end={L(4)} color={OK} size={52}>6 survivors</Chip>
      <Chip x={760} y={600} start={L(3, 0.8)} end={L(4)} color={RED} soft size={52}>7?</Chip>
      <Strike x={750} y={635} w={130} start={L(3, 0.9)} end={L(4)} />
      {/* A */}
      <div style={{ position: 'absolute', left: 150, top: 330, width: 340, height: 340, borderRadius: '50%', boxSizing: 'border-box', border: `6px solid ${AMB}`, background: AMB + '2a', opacity: ease(f, L(4, 0.1), 10) }} />
      <Label x={320} y={690} size={44} start={L(4, 0.2)} color={AMB}>multiples of 5</Label>
      <Label x={320} y={470} size={90} weight={900} start={L(4, 0.25)} color={AMB}>100</Label>
      <Chip x={560} y={470} start={L(4, 0.5)} color={RED} size={60}>crossed off</Chip>
    </>
  );
};

// ---------- variant ----------
const VTEXT: [string, string, string] = ['How many whole numbers from 1 to 200 are ', 'not divisible by 2, 3 or 7', '?'];
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <QCard y={330} w={1750} sz={62} start={at(scene, 0, 0.1)} m={at(scene, 0, 0.55)} text={VTEXT} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard y={330} w={1240} sz={50} text={VTEXT} m={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = lineEnd(scene, 4);
  const f = useCurrentFrame();
  return (
    <>
      <Win from={0} to={L(3)}>
        <Venn names={['multiples of 2', 'multiples of 3', 'multiples of 7']} start={0} />
        <Num at={P.A} start={L(0, 0.2)} color={GRN}>100</Num>
        <Num at={P.B} start={L(0, 0.5)} color={VIO}>66</Num>
        <Num at={P.C} start={L(0, 0.75)} color={AMB}>28</Num>
        <Eq x={PX} y={230} start={L(0, 0.6)} tex={T`100 + 66 + 28 = 194`} size={60} />
        <Num at={P.AB} start={L(1, 0.2)} size={46}>33</Num>
        <Num at={P.AC} start={L(1, 0.4)} size={44}>14</Num>
        <Num at={P.BC} start={L(1, 0.6)} size={44}>9</Num>
        <Label x={PX} y={315} center={false} size={46} color={C.muted} start={L(1, 0.15)}>multiples of 6, 14 and 21</Label>
        <Eq x={PX} y={395} start={L(1, 0.75)} tex={T`194 - (33 + 14 + 9) = 138`} size={60} />
        <Num at={P.T} start={L(2, 0.2)} size={46} color={AMB}>4</Num>
        <Label x={PX} y={485} center={false} size={46} color={C.muted} start={L(2, 0.1)}>multiples of 42</Label>
        <Eq x={PX} y={555} start={L(2, 0.55)} tex={T`138 + 4 = 142`} size={60} color={GRN} />
      </Win>
      <Win from={L(3)}>
        <Eq x={960} y={230} center start={L(3, 0.1)} tex={T`200 - 142 = \boxed{\phantom{000}}`} size={90} />
      </Win>
      {f >= end - 8 && <Confetti x={960} y={560} start={end} seed={7} />}
      <Badge x={960} y={560} value="58" start={end - 8} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const k = ease(f, L(1, 0.2), 24);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Chip x={960} y={200} center start={L(0, 0.4)} color={GRN} size={64}>add the groups</Chip>
        <Chip x={960} y={340} center start={L(0, 0.6)} color={VIO} size={64}>take off the pairs</Chip>
        <Chip x={960} y={480} center start={L(0, 0.8)} color={AMB} size={64}>add back all three</Chip>
      </Win>
      <Win from={L(1)} to={INF}>
        <div style={{ position: 'absolute', left: 260, top: 360, width: 1400, height: 110, borderRadius: 24, overflow: 'hidden', display: 'flex', boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
          <div style={{ width: `${70 * k}%`, background: RED }} />
          <div style={{ flex: 1, background: OK }} />
        </div>
        <Label x={610} y={500} size={56} weight={900} color={RED} start={L(1, 0.3)}>crossed off</Label>
        <Label x={1500} y={500} size={56} weight={900} color={OK} start={L(1, 0.55)}>survivors</Label>
      </Win>
      <SignOff start={L(2, 0.25)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-groups': Groups,
  'sol1-pairs': Pairs,
  'sol1-triple': Triple,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a few number tiles, the three stamps and tile 500. No counts, no crossed-off result.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Still', <span key="u" style={{ color: RED }}>Standing?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 34 }}>
      <div style={{ display: 'flex', gap: 12 }}>
        {['1', '2', '3', '4'].map((t) => (
          <div key={t} style={{ width: 130, height: 150, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 100, fontWeight: 900, background: NEU, color: C.ink, border: '6px solid #cfd4e2' }}>{t}</div>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ fontSize: 100, fontWeight: 900, color: C.muted }}>…</div>
        <div style={{ width: 270, height: 150, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, background: '#fff', color: C.ink, border: `6px solid ${GRN}` }}>500</div>
      </div>
      <div style={{ display: 'flex', gap: 18 }}>
        {[['÷ 2', GRN, -5], ['÷ 3', VIO, 3], ['÷ 5', AMB, -3]].map(([t, c, r], i) => (
          <div key={i} style={{ background: c as string, color: '#fff', borderRadius: 999, padding: '4px 32px', fontSize: 74, fontWeight: 900, whiteSpace: 'nowrap', transform: `rotate(${r}deg)`, boxShadow: '0 6px 16px rgba(30,40,80,0.2)' }}>{t}</div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
