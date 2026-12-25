import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ana-needs-ben-needs-cara';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : C.ink} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Bdg: React.FC<{ x: number; y: number; value: string; start: number; d?: number; end?: number }> = ({ x, y, value, start, d = 190, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? d * 0.4 : d * 0.5, fontWeight: 900, transform: `scale(${pop(f, start)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 12px 30px rgba(33, 196, 93, 0.30)' }}>
      {value}
    </div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- people, seats, arrows ----------
type Kind = 'A' | 'B' | 'C' | 'G';
const COLK: Record<Kind, string> = { A: GRN, B: VIO, C: AMB, G: '#d9dce6' };

/** A member tile. `to` + `go` slide it from (x, y) to `to` starting at frame `go`; `dead` crosses it out. */
const Tok: React.FC<{ x: number; y: number; k: Kind; size?: number; start?: number; end?: number; txt?: string; ring?: string; dead?: number; to?: [number, number]; go?: number; dur?: number }> = ({
  x, y, k, size = 100, start = 0, end = INF, txt, ring, dead = INF, to, go = 0, dur = 14,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const m = to ? ease(f, go, dur) : 0;
  const cx = to ? lerp(x, to[0], m) : x;
  const cy = to ? lerp(y, to[1], m) - Math.sin(Math.PI * m) * 30 : y;
  const d = ease(f, dead, 8);
  return (
    <div style={{ position: 'absolute', left: cx - size / 2, top: cy - size / 2, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box',
      background: COLK[k], color: k === 'G' ? '#6b7285' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.52, fontWeight: 800, lineHeight: 1,
      transform: `scale(${Math.min(1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) * (1 - 0.6 * d),
      boxShadow: ring ? `0 0 0 8px ${ring}` : '0 3px 10px rgba(30,40,80,0.16)' }}>
      {txt ?? (k === 'G' ? '' : k)}
      {d > 0 && <div style={{ position: 'absolute', left: -6, top: size / 2 - 6, width: (size + 12) * d, height: 12, borderRadius: 6, background: RED, transform: 'rotate(-40deg)', transformOrigin: '50% 50%' }} />}
    </div>
  );
};

const Seat: React.FC<{ x: number; y: number; size?: number; start?: number; end?: number }> = ({ x, y, size = 96, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size, boxSizing: 'border-box', borderRadius: 20, border: '5px dashed #b3b9c8', background: 'rgba(255,255,255,0.7)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** One-way arrow arching over the gap between two tiles (y = tile top). */
const Arrow: React.FC<{ x1: number; x2: number; y: number; start: number; end?: number }> = ({ x1, x2, y, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 14);
  const mid = (x1 + x2) / 2;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7), pointerEvents: 'none' }}>
      <path d={`M ${x1 + 20} ${y} Q ${mid} ${y - 90} ${x2 - 20} ${y - 6}`} fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
      {p > 0.9 && <polygon points={`${x2 - 38},${y - 34} ${x2 - 6},${y - 4} ${x2 - 44},${y - 2}`} fill={VIO} />}
    </svg>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; variant?: boolean }> = ({ x = 60, y = 130, w, sz, m1 = INF, m2 = INF, variant = false }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? 'A club of 9 members picks a committee of 3. ' : 'A club of 8 members picks a committee of 4. '}
      {mk(m1, 'If Ana is on it, Ben must be too.')} {mk(m2, 'If Ben is on it, Cara must be too.')} How many committees{variant ? '?' : ' are possible?'}
    </div>
  );
};
const CHOICES = ['15', '25', '30', '35', '70'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, fontSize: size * 0.9, marginRight: 14 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** The row of members: Ana, Ben, Cara, then `n - 3` others; x(i) spacing `gap`. */
const Club: React.FC<{ n: number; x0: number; gap: number; y: number; size?: number; start: (i: number) => number; names?: number }> = ({ n, x0, gap, y, size = 100, start, names = INF }) => (
  <>
    {Array.from({ length: n }, (_, i) => <Tok key={i} x={x0 + gap * i} y={y} k={i < 3 ? (['A', 'B', 'C'] as Kind[])[i] : 'G'} txt={i >= 3 ? 'DEFGHI'[i - 3] : undefined} size={size} start={start(i)} />)}
    {['Ana', 'Ben', 'Cara'].map((nm, i) => <Label key={nm} x={x0 + gap * i} y={y + size / 2 + 8} start={names} size={48} color={COLK[(['A', 'B', 'C'] as Kind[])[i]]}>{nm}</Label>)}
  </>
);
const Rules: React.FC<{ x0: number; gap: number; top: number; s1: number; s2: number }> = ({ x0, gap, top, s1, s2 }) => (
  <>
    <Arrow x1={x0} x2={x0 + gap} y={top} start={s1} />
    <Arrow x1={x0 + gap} x2={x0 + 2 * gap} y={top} start={s2} />
  </>
);

// ---------- the case tree (reused) ----------
type TreeProps = { st: [number, number, number, number, number]; cs?: [number, number, number]; vals?: [string, string, string]; hi?: number };
const LEAF_TITLE = ['Ana in', 'Ana out, Ben in', 'Ana out, Ben out'];
const LEAF_X = [480, 1060, 1600];
const Tree: React.FC<TreeProps> = ({ st, cs = [INF, INF, INF], vals = ['', '', ''], hi = -1 }) => {
  const f = useCurrentFrame();
  const [rs, l1, ben, l2, l3] = st;
  const node = (x: number, y: number, s: number, t: string) => f >= s && (
    <div style={{ position: 'absolute', left: x - 170, top: y - 45, width: 340, height: 90, borderRadius: 999, background: VIO, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(f, s)})` }}>{t}</div>
  );
  const edge = (x1: number, y1: number, x2: number, y2: number, s: number, t: string) => f >= s && (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <line x1={x1} y1={y1} x2={lerp(x1, x2, ease(f, s, 12))} y2={lerp(y1, y2, ease(f, s, 12))} stroke="#b3b9c8" strokeWidth={8} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2 - 45, top: (y1 + y2) / 2 - 32, width: 90, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, background: C.bg, borderRadius: 14, opacity: ease(f, s + 6, 8) }}>{t}</div>
    </>
  );
  const leaf = (i: number, s: number) => f >= s && (
    <div style={{ position: 'absolute', left: LEAF_X[i] - 230, top: 440, width: 460, height: 190, boxSizing: 'border-box', background: '#fff', border: `6px solid ${hi === i ? OK : VIO}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', textAlign: 'center', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 12)) * 20}px)` }}>
      <div style={{ fontSize: 48, fontWeight: 800, color: C.ink, marginTop: 14, whiteSpace: 'nowrap' }}>{LEAF_TITLE[i]}</div>
      {f >= cs[i] && <div style={{ fontSize: 80, fontWeight: 900, color: OK, lineHeight: 1.1, whiteSpace: 'nowrap', transform: `scale(${pop(f, cs[i])})` }}>{vals[i]}</div>}
    </div>
  );
  return (
    <>
      {edge(960, 215, 480, 440, l1, 'in')}
      {edge(960, 215, 1330, 285, ben, 'out')}
      {edge(1330, 375, 1060, 440, l2, 'in')}
      {edge(1330, 375, 1600, 440, l3, 'out')}
      {node(960, 170, rs, 'Ana in?')}
      {node(1330, 330, ben, 'Ben in?')}
      {leaf(0, l1 + 6)}{leaf(1, l2 + 6)}{leaf(2, l3 + 6)}
    </>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    {(['A', 'B', 'C'] as Kind[]).map((k, i) => <Tok key={k} x={600 + 360 * i} y={450} k={k} size={150} start={i * 3} />)}
    {['Ana', 'Ben', 'Cara'].map((nm, i) => <Label key={nm} x={600 + 360 * i} y={540} start={i * 3 + 4} size={56} color={COLK[(['A', 'B', 'C'] as Kind[])[i]]}>{nm}</Label>)}
    <Arrow x1={600} x2={960} y={364} start={at(scene, 0, 0.3)} />
    <Arrow x1={960} x2={1320} y={364} start={at(scene, 0, 0.7)} />
    {[0, 1, 2, 3].map((i) => <Seat key={i} x={765 + 130 * i} y={740} start={8} />)}
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.34, 0.46, 0.58, 0.7, 0.86].map((t) => at(scene, 3, t));
  return (
    <>
      <QCard w={1800} sz={48} m1={at(scene, 2, 0.1)} m2={at(scene, 2, 0.55)} />
      <ChoiceRow x={120} y={330} size={52} pulses={pulses} start={at(scene, 1)} />
      <Club n={8} x0={250} gap={190} y={580} start={(i) => at(scene, 1, 0.3) + i * 4} names={at(scene, 2)} />
      {[0, 1, 2, 3].map((i) => <Seat key={i} x={765 + 130 * i} y={760} size={90} start={at(scene, 1, 0.8)} />)}
      <Rules x0={250} gap={190} top={524} s1={at(scene, 2, 0.3)} s2={at(scene, 2, 0.75)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    {(['A', 'B', 'C'] as Kind[]).map((k, i) => <Tok key={k} x={300 + 400 * i} y={330} k={k} size={110} start={i * 3} />)}
    {['Ana', 'Ben', 'Cara'].map((nm, i) => <Label key={nm} x={300 + 400 * i} y={395} start={4} size={48} color={COLK[(['A', 'B', 'C'] as Kind[])[i]]}>{nm}</Label>)}
    <Arrow x1={300} x2={700} y={268} start={0} />
    <Arrow x1={700} x2={1100} y={268} start={4} />
    <Chip x={100} y={510} start={at(scene, 0, 0.55)} color={OK} soft size={52}>Ben comes without Ana ✓</Chip>
    <Chip x={100} y={620} start={at(scene, 1, 0.55)} color={OK} soft size={52}>Cara comes without Ben ✓</Chip>
    {[0, 1, 2, 3, 4].map((i) => <Tok key={i} x={300 + 130 * i} y={770} k="G" txt={'DEFGH'[i]} size={100} start={at(scene, 2, 0.5) + i * 3} ring="rgba(12,194,129,0.35)" />)}
    <Chip x={1050} y={745} start={at(scene, 2, 0.6)} color={GRN} soft size={52}>5 others: no rules</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} />
    <ChoiceRow x={60} y={480} size={48} />
    <Club n={8} x0={150} gap={125} y={725} size={86} start={(i) => i * 2} />
    <Rules x0={150} gap={125} top={675} s1={4} s2={8} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Cases: SceneComponent = ({ scene }) => (
  <Tree st={[0, at(scene, 0, 0.7), at(scene, 1, 0.1), at(scene, 1, 0.45), at(scene, 1, 0.65)]} />
);

const POOLY = 680;
const poolX = (i: number) => 260 + 130 * i; // A B C D E F G H
const SEATY = 330;
const seatX = (i: number) => 760 + 130 * i;
const Seats4: React.FC = () => <>{[0, 1, 2, 3].map((i) => <Seat key={i} x={seatX(i)} y={SEATY} />)}</>;
const Pool: React.FC<{ move: Partial<Record<number, [number, number]>>; dead?: number[]; ring?: Partial<Record<number, number>> }> = ({ move, dead = [], ring = {} }) => (
  <>
    {Array.from({ length: 8 }, (_, i) => {
      const k: Kind = i < 3 ? (['A', 'B', 'C'] as Kind[])[i] : 'G';
      const m = move[i];
      return <Tok key={i} x={poolX(i)} y={POOLY} k={k} txt={i >= 3 ? 'DEFGH'[i - 3] : undefined} start={i} dead={dead.includes(i) ? 6 : INF}
        to={m ? seatPos(m[0]) : undefined} go={m ? m[1] : 0} ring={ring[i] !== undefined ? 'rgba(245,159,10,0.4)' : undefined} />;
    })}
  </>
);
const seatPos = (s: number): [number, number] => [seatX(s), SEATY];

const SolAna: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c0 = at(scene, 1, 0.35), c1 = at(scene, 1, 0.8);
  const cyc = f >= c0 && f < c1 ? Math.floor((f - c0) / 9) % 5 : 4;
  return (
    <>
      <Chip x={60} y={135} start={0} color={VIO} size={54}>Case 1: Ana in</Chip>
      <Seats4 />
      <Pool move={{ 0: [0, at(scene, 0, 0.2)], 1: [1, at(scene, 0, 0.5)], 2: [2, at(scene, 0, 0.8)] }} />
      <Arrow x1={seatX(0)} x2={seatX(1)} y={SEATY - 54} start={at(scene, 0, 0.45)} />
      <Arrow x1={seatX(1)} x2={seatX(2)} y={SEATY - 54} start={at(scene, 0, 0.75)} />
      <Tok x={seatX(3)} y={SEATY} k="G" txt={'DEFGH'[cyc]} start={c0 - 2} ring="rgba(245,159,10,0.4)" />
      <Label x={845} y={760} start={at(scene, 1, 0.5)} size={52}>5 others</Label>
      <Bdg x={1500} y={SEATY} value="5" start={c1} />
    </>
  );
};

const SolBen: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={135} start={0} color={VIO} size={54}>Case 2: Ana out, Ben in</Chip>
    <Seats4 />
    <Pool move={{ 1: [0, at(scene, 0, 0.55)], 2: [1, at(scene, 0, 0.8)], 3: [2, at(scene, 1, 0.38)], 4: [3, at(scene, 1, 0.58)] }} dead={[0]} />
    <Arrow x1={seatX(0)} x2={seatX(1)} y={SEATY - 54} start={at(scene, 0, 0.78)} />
    <Eq x={960} y={450} center end={at(scene, 2)} parts={[['5', at(scene, 1, 0.3)], [T`\times 4`, at(scene, 1, 0.5)], [T`= 20`, at(scene, 1, 0.8)]]} size={96} />
    {['D', 'E', 'E', 'D'].map((t, i) => <Tok key={i} x={[1400, 1494, 1646, 1740][i]} y={500} k="G" txt={t} size={84} start={at(scene, 2, i < 2 ? 0.1 : 0.35)} />)}
    <Label x={1570} y={468} start={at(scene, 2, 0.35)} size={56} color={C.muted}>=</Label>
    <Label x={1570} y={552} start={at(scene, 2, 0.35)} size={50} color={C.muted}>same pair, counted twice</Label>
    <Eq x={960} y={450} center parts={[[T`20 \div 2`, at(scene, 2, 0.1)], [T`= 10`, at(scene, 2, 0.6)]]} size={96} lastColor={OK} />
    <Bdg x={1570} y={SEATY} value="10" start={at(scene, 2, 0.8)} />
  </>
);

const SolNeither: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={135} start={0} color={VIO} size={54}>Case 3: Ana, Ben out</Chip>
    <Seats4 />
    <Pool move={{ 2: [0, at(scene, 1, 0.1)], 3: [1, at(scene, 1, 0.2)], 4: [2, at(scene, 1, 0.3)], 5: [3, at(scene, 1, 0.4)] }} dead={[0, 1]} ring={{ 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1 }} />
    <Label x={845} y={765} start={at(scene, 0, 0.6)} end={at(scene, 1, 0.2)} size={52}>6 people left</Label>
    <Label x={1105} y={765} start={at(scene, 1, 0.65)} size={52} color={RED}>2 stay off</Label>
    <Eq x={960} y={450} center parts={[[T`(6 \times 5) \div 2`, at(scene, 2, 0.3)], [T`= 15`, at(scene, 2, 0.75)]]} size={96} lastColor={OK} />
    <Bdg x={1600} y={SEATY} value="15" start={at(scene, 2, 0.8)} />
  </>
);

const SolTotal: SceneComponent = ({ scene }) => {
  const g = at(scene, 1, 0.1);
  const cards: [string, string, number][] = [['Ana in', '5', 0.35], ['Ana out, Ben in', '10', 0.55], ['neither', '15', 0.75]];
  const f = useCurrentFrame();
  return (
    <>
      <Eq x={960} y={180} center parts={[['5', at(scene, 0, 0.35)], [T`+ 10`, at(scene, 0, 0.55)], [T`+ 15`, at(scene, 0, 0.75)], [T`= 30`, g]]} size={120} lastColor={OK} />
      {cards.map(([t, n, s], i) => (
        <div key={t} style={{ position: 'absolute', left: 120 + 580 * i, top: 440, width: 520, height: 170, boxSizing: 'border-box', background: '#fff', border: `6px solid ${VIO}`, borderRadius: 28, textAlign: 'center', ...fadeUp(f, at(scene, 0, s), 8) }}>
          <div style={{ fontSize: 48, fontWeight: 800, marginTop: 10 }}>{t}</div>
          <div style={{ fontSize: 72, fontWeight: 900, color: OK, lineHeight: 1.1 }}>{n}</div>
        </div>
      ))}
      <ChoiceRow x={300} y={700} size={56} greenAt={g} />
      <Bdg x={1740} y={260} value="30" start={g} d={200} />
      <Chime start={at(scene, 1, 0.75)} />
    </>
  );
};

// ---------- solution 2 ----------
const SmallRow: React.FC<{ x: number; y: number; kinds: (Kind | 'X')[]; start: number; size?: number }> = ({ x, y, kinds, start, size = 90 }) => (
  <>
    {kinds.map((k, i) => (k === 'X' ? <Tok key={i} x={x + 110 * i} y={y} k="G" txt="" size={size} start={start + i * 3} /> : <Tok key={i} x={x + 110 * i} y={y} k={k} size={size} start={start + i * 3} />))}
  </>
);

const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end6 = L(7);
  const f = useCurrentFrame();
  const panelTop = 470;
  return (
    <>
      <Chip x={60} y={135} start={L(0, 0.4)} color={VIO} size={54} end={L(1)}>all committees − rule breakers</Chip>
      {/* L1-L2: all committees */}
      <Win from={L(1)} to={end6}>
        <Eq x={100} y={150} parts={[['8', L(1, 0.35)], [T`\times 7`, L(1, 0.5)], [T`\times 6`, L(1, 0.65)], [T`\times 5`, L(1, 0.8)], [T`\div 24`, L(2, 0.65)], [T`= 70`, L(2, 0.85)]]} size={72} />
        <Eq x={100} y={260} parts={[[T`4 \times 3 \times 2 \times 1`, L(2, 0.3)], [T`= 24`, L(2, 0.55)]]} size={72} />
        <Label x={1100} y={175} start={L(2, 0.35)} center={false} size={50} color={C.muted}>24 orders of any 4 people</Label>
        {[0, 1, 2, 3].map((i) => <Seat key={i} x={1180 + 120 * i} y={300} size={86} start={L(1, 0.2)} />)}
        {[0, 1, 2, 3].map((i) => <Tok key={i} x={1180 + 120 * i} y={300} k="G" txt={String(i + 1)} size={80} start={L(1, 0.35 + 0.15 * i)} />)}
      </Win>
      {/* L3-L4: Ana in, Ben out */}
      <Win from={L(3)} to={L(5)}>
        <Chip x={60} y={panelTop - 70} start={L(3)} color={RED} soft size={50}>rule breakers: Ana in, Ben out</Chip>
        {[0, 1, 2, 3].map((i) => <Seat key={i} x={200 + 120 * i} y={panelTop + 130} size={86} start={L(3)} />)}
        <Tok x={200} y={panelTop + 130} k="A" size={80} start={L(3, 0.2)} />
        <Tok x={920} y={panelTop + 130} k="B" size={80} start={L(3, 0.4)} dead={L(3, 0.45)} />
        {[0, 1, 2, 3, 4, 5].map((i) => <Tok key={i} x={1100 + 100 * i} y={panelTop + 130} k={i === 0 ? 'C' : 'G'} txt={i === 0 ? 'C' : 'DEFGH'[i - 1]} size={80} start={L(3, 0.55) + i * 3} />)}
        <Label x={1350} y={panelTop + 30} start={L(3, 0.6)} size={50} color={AMB}>6 people</Label>
      </Win>
      <Win from={L(4)} to={L(5)}>
        <Eq x={100} y={panelTop + 210} parts={[[T`(6 \times 5 \times 4) \div 6`, L(4, 0.25)], [T`= 20`, L(4, 0.85)]]} size={72} lastColor={RED} />
        <Chip x={1050} y={panelTop + 225} start={L(4, 0.55)} color={VIO} soft size={50}>6 = 3 × 2 × 1 orders</Chip>
      </Win>
      {/* L5: Ben in, Cara out */}
      <Win from={L(5)} to={L(6)}>
        <Chip x={60} y={panelTop - 70} start={L(5)} color={RED} soft size={50}>rule breakers: Ben in, Cara out</Chip>
        {[0, 1, 2, 3].map((i) => <Seat key={i} x={200 + 120 * i} y={panelTop + 130} size={86} start={L(5)} />)}
        <Tok x={200} y={panelTop + 130} k="B" size={80} start={L(5, 0.15)} />
        <Tok x={920} y={panelTop + 130} k="C" size={80} start={L(5, 0.3)} dead={L(5, 0.35)} />
        {[0, 1, 2, 3, 4, 5].map((i) => <Tok key={i} x={1100 + 100 * i} y={panelTop + 130} k={i === 0 ? 'A' : 'G'} txt={i === 0 ? 'A' : 'DEFGH'[i - 1]} size={80} start={L(5, 0.4) + i * 3} />)}
        <Label x={1350} y={panelTop + 30} start={L(5, 0.45)} size={50} color={GRN}>6 people</Label>
        <Eq x={100} y={panelTop + 210} parts={[[T`(6 \times 5 \times 4) \div 6`, L(5, 0.55)], [T`= 20`, L(5, 0.85)]]} size={72} lastColor={RED} />
      </Win>
      {/* L6: no overlap */}
      <Win from={L(6)} to={end6}>
        <div style={{ position: 'absolute', left: 120, top: 400, width: 760, height: 300, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, opacity: ease(f, L(6, 0.1), 8) }} />
        <div style={{ position: 'absolute', left: 1040, top: 400, width: 760, height: 300, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 28, opacity: ease(f, L(6, 0.55), 8) }} />
        <Label x={500} y={420} start={L(6, 0.1)} size={52} weight={900}>Ana in, Ben out</Label>
        <Tok x={400} y={580} k="A" size={96} start={L(6, 0.1)} />
        <Tok x={560} y={580} k="B" size={96} start={L(6, 0.2)} dead={L(6, 0.25)} />
        <Label x={1420} y={420} start={L(6, 0.55)} size={52} weight={900}>Ben in, Cara out</Label>
        <Tok x={1320} y={580} k="B" size={96} start={L(6, 0.55)} ring="rgba(33,196,93,0.45)" />
        <Tok x={1480} y={580} k="C" size={96} start={L(6, 0.6)} dead={L(6, 0.65)} />
        <Label x={960} y={540} start={L(6, 0.8)} size={80} weight={900} color={RED}>≠</Label>
      </Win>
      {/* L7 */}
      <Eq x={960} y={400} center parts={[['70', L(7, 0.15)], [T`- 20`, L(7, 0.4)], [T`- 20`, L(7, 0.55)], [T`= 30`, L(7, 0.75)]]} size={130} lastColor={OK} />
      <Bdg x={1720} y={490} value="30" start={L(7, 0.8)} d={200} />
      <Chime start={L(7, 0.9)} />
      {/* L8 */}
      <Chip x={960} y={640} center start={L(8, 0.45)} color={GRN} soft size={50}>rule breakers quicker to count → subtract</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const pulses = [L(0, 0.1), L(1, 0.1), INF, L(2, 0.1), L(4, 0.1)];
  const cards: [string, string][] = [['Ana in', '5'], ['Ana out, Ben in', '10'], ['neither', '15']];
  const st = (i: number): string => (f < L(1) ? (i === 2 ? OK : RED) : i === 0 ? RED : OK);
  return (
    <>
      <ChoiceRow x={120} y={135} size={56} pulses={pulses} />
      <Win from={0} to={L(2)}>
        {cards.map(([t, n], i) => (
          <div key={t} style={{ position: 'absolute', left: 120 + 580 * i, top: 320, width: 520, height: 170, boxSizing: 'border-box', background: '#fff', border: `6px solid ${st(i)}`, borderRadius: 28, textAlign: 'center', opacity: ease(f, i * 3, 8) * (st(i) === RED ? 0.55 : 1) }}>
            <div style={{ fontSize: 48, fontWeight: 800, marginTop: 10 }}>{t}</div>
            <div style={{ fontSize: 72, fontWeight: 900, color: st(i) === RED ? RED : OK, lineHeight: 1.1 }}>{n}</div>
          </div>
        ))}
        <Chip x={960} y={560} center start={L(0, 0.55)} end={L(1)} color={RED} soft size={52}>only this case counted</Chip>
        <Eq x={960} y={540} center end={L(2)} parts={[['10', L(1, 0.45)], [T`+ 15`, L(1, 0.6)], [T`= 25`, L(1, 0.75)]]} size={96} lastColor={RED} />
        <Chip x={160} y={620} start={L(1, 0.2)} color={RED} soft size={50}>Ana's 5 left out</Chip>
      </Win>
      <Win from={L(2)} to={L(4)}>
        <Eq x={960} y={330} center parts={[['30', L(2, 0.35)], [T`+ 5`, L(2, 0.65)], [T`= 35`, L(2, 0.85)]]} size={110} lastColor={RED} />
        <Win from={L(3)} to={L(4)}>
          {[0, 1, 2, 3].map((i) => <Seat key={i} x={720 + 130 * i} y={600} size={96} start={L(3)} />)}
          <Tok x={720} y={600} k="A" start={L(3, 0.1)} />
          <Tok x={850} y={600} k="B" start={L(3, 0.2)} ring="rgba(123,97,255,0.4)" />
          <Tok x={980} y={600} k="C" start={L(3, 0.3)} />
          <Tok x={1110} y={600} k="G" txt="D" start={L(3, 0.4)} />
          <Label x={915} y={700} start={L(3, 0.25)} size={52} color={VIO}>Ben is in here too</Label>
        </Win>
      </Win>
      <Win from={L(4)}>
        <Club n={8} x0={250} gap={190} y={380} start={(i) => L(4, 0.1) + i * 3} />
        {[0, 1, 2, 3].map((i) => <Seat key={i} x={765 + 130 * i} y={610} start={L(4, 0.2)} />)}
        <Chip x={960} y={715} center start={L(4, 0.5)} color={RED} soft size={56}>any 4 of 8 = 70: no rules</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VPOOL = 9;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={50} variant m1={at(scene, 1, 0.1)} m2={at(scene, 1, 0.4)} />
    <Club n={VPOOL} x0={240} gap={180} y={560} start={(i) => at(scene, 0, 0.45) + i * 4} names={at(scene, 1, 0.1)} />
    {[0, 1, 2].map((i) => <Seat key={i} x={830 + 130 * i} y={780} size={90} start={at(scene, 0, 0.8)} />)}
    <Rules x0={240} gap={180} top={504} s1={at(scene, 1, 0.2)} s2={at(scene, 1, 0.5)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} variant />
    <Club n={VPOOL} x0={120} gap={115} y={560} size={84} start={(i) => i * 2} />
    {[0, 1, 2].map((i) => <Seat key={i} x={420 + 130 * i} y={760} size={90} />)}
    <Rules x0={120} gap={115} top={510} s1={4} s2={8} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Tree st={[0, 0, 0, 0, 0]} cs={[L(0, 0.7), L(1, 0.85), L(2, 0.9)]} vals={['1', '6', '35']} />
      <Eq x={960} y={700} center end={L(3)} parts={[[T`(7 \times 6 \times 5) \div 6`, L(2, 0.3)], [T`= 35`, L(2, 0.85)]]} size={84} />
      <Eq x={960} y={700} center end={L(4)} parts={[['1', L(3, 0.2)], [T`+ 6`, L(3, 0.45)], [T`+ 35`, L(3, 0.65)]]} size={96} />
      <Eq x={960} y={700} center parts={[[T`1 + 6 + 35`, L(4)], [T`= 42`, L(4, 0.15)]]} size={96} lastColor={OK} />
      <Bdg x={1740} y={300} value="42" start={L(4, 0.2)} d={200} />
      <Chime start={L(4, 0.6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Win from={0} to={L(1)}>
        <Label x={960} y={260} start={L(0, 0.2)} size={80} weight={900}>One person needs another?</Label>
        <Chip x={960} y={440} center start={L(0, 0.55)} color={VIO} size={72}>In or out?</Chip>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Tree st={[L(1), L(1, 0.2), L(1, 0.35), L(1, 0.5), L(1, 0.6)]} cs={[L(1, 0.75), L(1, 0.8), L(1, 0.85)]} vals={['✓', '✓', '✓']} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you then!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cases': Cases,
  'sol1-ana': SolAna,
  'sol1-ben': SolBen,
  'sol1-neither': SolNeither,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): three members joined by one-way arrows, four empty chairs with "?". No counts.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who', <span key="u" style={{ color: RED }}>Joins?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
      {(['A', 'B', 'C'] as Kind[]).map((k, i) => (
        <div key={k} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: 120, height: 120, borderRadius: '50%', background: COLK[k], color: '#fff', fontSize: 70, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(30,40,80,0.2)' }}>{k}</div>
          {i < 2 && <div style={{ fontSize: 64, fontWeight: 900, color: VIO, lineHeight: 0.9 }}>↓</div>}
        </div>
      ))}
      <div style={{ display: 'flex', gap: 14, marginTop: 22, alignItems: 'center' }}>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 98, height: 98, boxSizing: 'border-box', borderRadius: 20, border: '6px dashed #b3b9c8', background: 'rgba(255,255,255,0.7)' }} />)}
        <div style={{ fontSize: 110, fontWeight: 900, color: AMB, lineHeight: 1 }}>?</div>
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
