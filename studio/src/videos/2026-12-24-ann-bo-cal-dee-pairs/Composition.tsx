import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-ann-bo-cal-dee-pairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const YEL = '#ffc83d';
const GRAY = '#94a3b8';
const MET = '#8d9ab3';

// friends: 0 Ann, 1 Bo (purple), 2 Cal, 3 Dee (green), the rest gray
const COL = (id: number) => (id < 2 ? VIO : id < 4 ? GRN : GRAY);
const NAMES = ['Ann', 'Bo', 'Cal', 'Dee'];

// ---------- building blocks ----------
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

/** Round friend token; label (name) below it. Moves from (x,y) to (tx,ty) at frame mv. */
const Tok: React.FC<{ id: number; x: number; y: number; s?: number; label?: string; lr?: boolean; start?: number; glow?: number; dim?: number; tx?: number; ty?: number; mv?: number }> = ({
  id, x, y, s = 1, label, lr = false, start = 0, glow = INF, dim = 1, tx = x, ty = y, mv = 0,
}) => {
  const f = useCurrentFrame();
  if (f < start - 1) return null;
  const k = ease(f, mv, 22);
  const px = x + (tx - x) * k, py = y + (ty - y) * k;
  const p = ease(f, start, 8);
  return (
    <div style={{ position: 'absolute', left: px, top: py, width: 0, height: 0, opacity: p * dim }}>
      <div style={{ position: 'absolute', left: -55, top: -55, width: 110, height: 110, transform: `scale(${s * (0.6 + 0.4 * p)})` }}>
        {f >= glow && <div style={{ position: 'absolute', left: -9, top: -9, width: 128, height: 128, borderRadius: '50%', border: `7px solid ${YEL}`, boxShadow: `0 0 26px ${YEL}` }} />}
        <svg width={110} height={110} viewBox="0 0 110 110" style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={55} cy={55} r={52} fill={COL(id)} stroke="#fff" strokeWidth={4} />
          <circle cx={38} cy={50} r={6} fill="#fff" /><circle cx={72} cy={50} r={6} fill="#fff" />
          <path d="M36 70 Q55 86 74 70" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" />
        </svg>
      </div>
      {label && <div style={{ position: 'absolute', left: lr ? 55 * s + 10 : -100, top: lr ? -24 : 55 * s + 2, width: 200, textAlign: lr ? 'left' : 'center', fontSize: 48, fontWeight: 900, lineHeight: 1.1, color: id === 4 ? '#475569' : COL(id) }}>{label}</div>}
    </div>
  );
};

/** Link between two points. dashed = "wanted" / faint; solid = a real pair. */
const Link: React.FC<{ x0: number; y0: number; x1: number; y1: number; start: number; end?: number; color?: string; dashed?: boolean; w?: number; bend?: number; faint?: boolean }> = ({
  x0, y0, x1, y1, start, end = INF, color = GRN, dashed = false, w = 8, bend = 0, faint = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + bend;
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: ease(f, start, 8) * (faint ? 0.45 : 1) * (1 - ease(f, end - 7, 7)) }}>
      <path d={`M${x0},${y0} Q${cx},${cy} ${x1},${y1}`} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dashed ? '14 12' : undefined} strokeLinecap="round" />
    </svg>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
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
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Fx: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; tex: string }> = ({ x, y, start, end = INF, size = 96, color = C.ink, tex }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * pop(f, start)})`, whiteSpace: 'nowrap', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}><Tex tex={tex} size={size} color={color} /></div>;
};

const XMark: React.FC<{ cx: number; cy: number; start: number; end?: number; s?: number }> = ({ cx, cy, start, end = INF, s = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={90} height={90} viewBox="-45 -45 90 90" style={{ position: 'absolute', left: cx - 45, top: cy - 45, transform: `scale(${pop(f, start) * s})`, opacity: 1 - ease(f, end - 7, 7) }}>
      <circle r={40} fill="#fff" stroke={RED} strokeWidth={6} />
      <path d="M-18 -18 L18 18 M18 -18 L-18 18" stroke={RED} strokeWidth={11} strokeLinecap="round" />
    </svg>
  );
};

const PBox: React.FC<{ cx: number; cy: number; w?: number; h?: number; start?: number; end?: number; color?: string }> = ({ cx, cy, w = 300, h = 130, start = 0, end = INF, color = GRN }) => {
  const f = useCurrentFrame();
  if (f < start - 1 || f >= end) return null;
  const p = ease(f, start, 10);
  return <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 26, border: `6px solid ${color}`, background: 'rgba(12,194,129,0.07)', opacity: p * (1 - ease(f, end - 7, 7)), transform: `scale(${0.92 + 0.08 * p})` }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Card: React.FC<{ x: number; y: number; w: number; sz: number; children: React.ReactNode; start?: number }> = ({ x, y, w, sz, children, start = 0 }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>{children}</div>;
};

const CH = [T`\dfrac{1}{49}`, T`\dfrac{1}{42}`, T`\dfrac{1}{35}`, T`\dfrac{2}{35}`, T`\dfrac{1}{7}`];
const ChoiceRow: React.FC<{ x: number; y: number; w: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, w, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', justifyContent: 'center', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : C.muted }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
          </div>
        );
      })}
    </div>
  );
};

const R8 = (i: number, y: number, sp = 187): [number, number] => [960 + (i - 3.5) * sp, y];
const Q1 = 'Eight friends, including Ann, Bo, Cal and Dee, are split at random into 4 pairs. What is the probability that Ann is paired with Bo and Cal is paired with Dee?';

/** Fan of n tokens to the right of (cx, cy), `sp` px apart vertically. */
const fan = (n: number, cx: number, cy: number, rx = 620, sp = 110): [number, number][] =>
  range(n).map((k) => {
    const d = k - (n - 1) / 2;
    return [cx + rx - 14 * d * d, cy + d * sp] as [number, number];
  });

// ----- intro -----
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = [520, 760, 1160, 1400];
  const w = (i: number) => Math.sin(f / 7 + i * 2) * 10;
  return (
    <>
      {xs.map((x, i) => <Tok key={i} id={i} x={x + w(i)} y={470 + w(i + 3)} s={1.3} label={NAMES[i]} start={i * 3} />)}
      <Link x0={580} y0={470} x1={700} y1={470} start={20} dashed color={VIO} />
      <Link x0={1220} y0={470} x1={1340} y1={470} start={26} dashed color={GRN} />
      <Chip x={960} y={250} center start={40} color={RED} size={60}>will it happen?</Chip>
      {range(4).map((k) => <Tok key={k} id={4 + k} x={760 + k * 140 + w(k + 5) * 2} y={690 + w(k) * 2} s={0.8} start={30 + k * 3} />)}
    </>
  );
};

// ----- question -----
const Question: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const pulses = [0.1, 0.3, 0.5, 0.72, 0.9].map((t) => at(scene, 3, t));
  return (
    <>
      <Link x0={R8(0, 0)[0]} y0={185} x1={R8(1, 0)[0]} y1={185} start={L2} dashed color={VIO} bend={-70} />
      <Link x0={R8(2, 0)[0]} y0={185} x1={R8(3, 0)[0]} y1={185} start={L2 + 8} dashed color={GRN} bend={-70} />
      {range(8).map((i) => {
        const [x, y] = R8(i, 185);
        return <Tok key={i} id={i} x={x} y={y} s={0.7} label={i < 4 ? NAMES[i] : undefined} start={i * 2} />;
      })}
      <Card x={60} y={292} w={1800} sz={48} start={L1}>{Q1}</Card>
      {range(4).map((b) => <PBox key={b} cx={960 + (b - 1.5) * 400} cy={780} w={340} h={110} start={L1 + b * 4} />)}
      <Label x={(R8(0, 0)[0] + R8(1, 0)[0]) / 2} y={80} start={L2} size={48} color={VIO} weight={900}>?</Label>
      <Label x={(R8(2, 0)[0] + R8(3, 0)[0]) / 2} y={80} start={L2 + 8} size={48} color={GRN} weight={900}>?</Label>
      <ChoiceRow x={60} y={550} w={1800} size={54} start={L1} pulses={pulses} />
    </>
  );
};

// ----- asked -----
const Asked: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Label x={960} y={118} start={0} size={60} weight={900}>What we need</Label>
      {range(8).map((i) => {
        const [x, y] = R8(i, 440);
        return <Tok key={i} id={i} x={x} y={y} s={1} label={i < 4 ? NAMES[i] : undefined} start={i * 2} glow={i >= 4 ? L1 : INF} />;
      })}
      <Link x0={R8(0, 0)[0]} y0={440} x1={R8(1, 0)[0]} y1={440} start={at(scene, 0, 0.1)} dashed color={VIO} bend={-110} w={9} />
      <Link x0={R8(2, 0)[0]} y0={440} x1={R8(3, 0)[0]} y1={440} start={at(scene, 0, 0.35)} dashed color={GRN} bend={-110} w={9} />
      <Chip x={960} y={250} center start={at(scene, 0, 0.6)} color={VIO} size={56}>both</Chip>
      <Label x={R8(5.5, 0)[0]} y={640} start={L1} size={56} color="#475569" weight={900}>any way they like</Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={150} w={1260} sz={46}>{Q1}</Card>
    <ChoiceRow x={60} y={600} w={1260} size={46} />
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </>
);

// ----- solution 1: Ann -----
const Sol1Ann: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const P = fan(7, 300, 470, 640, 110);
  const bo = 3;
  return (
    <>
      <Win from={0} to={L1}>{range(7).map((i) => <Tok key={i} id={i + 1} x={R8(i + 1, 180)[0]} y={180} s={0.6} />)}</Win>
      <Tok id={0} x={R8(0, 180)[0]} y={180} tx={300} ty={470} mv={0} s={1.4} label="Ann" start={0} />
      <Win from={L1 - 2}>
        {P.map(([x, y], k) => (
          <div key={k}>
            <Link x0={380} y0={470} x1={x - 50} y1={y} start={at(scene, 1, 0.1) + k * 3} faint={!(k === bo && false)} color={MET} dashed={false} w={5} end={k === bo ? L2 : INF} />
            <Tok id={k === bo ? 1 : 4 + (k % 4)} x={x} y={y} s={0.75} label={k === bo ? 'Bo' : undefined} lr start={at(scene, 1, 0.1) + k * 3} glow={k === bo ? L2 : INF} />
          </div>
        ))}
        <Link x0={380} y0={470} x1={P[bo][0] - 50} y1={P[bo][1]} start={L2} color={OK} w={10} />
        <Chip x={1500} y={190} center start={at(scene, 1, 0.5)} color={VIO} soft size={56}>7 equally likely</Chip>
      </Win>
      <Fx x={1560} y={560} start={at(scene, 2, 0.55)} size={140} color={OK} tex={T`\dfrac{1}{7}`} />
    </>
  );
};

// ----- solution 1: Cal -----
const Sol1Cal: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5);
  const P = fan(5, 380, 520, 620, 125);
  const dee = 2;
  const f = useCurrentFrame();
  const cut = at(scene, 3, 0.45);
  const segW = 1400 / 7;
  return (
    <>
      <Win from={0} to={L3}>
        <PBox cx={330} cy={190} w={400} h={120} start={4} />
        <Tok id={0} x={250} y={190} s={0.8} start={4} />
        <Tok id={1} x={410} y={190} s={0.8} start={4} />
        <Link x0={300} y0={190} x1={360} y1={190} start={6} w={9} />
        <Label x={600} y={165} center={false} start={at(scene, 0, 0.5)} size={48} color={VIO} weight={900}>6 left</Label>
        <Tok id={2} x={380} y={520} s={1.3} label="Cal" start={at(scene, 0, 0.3)} />
        {P.map(([x, y], k) => (
          <div key={k}>
            <Tok id={k === dee ? 3 : 4 + k} x={x} y={y} s={0.75} label={k === dee ? 'Dee' : undefined} lr start={at(scene, 0, 0.3) + k * 3} glow={k === dee ? L2 : INF} />
            <Link x0={450} y0={520} x1={x - 50} y1={y} start={L1 + k * 3} faint color={MET} w={5} end={k === dee ? L2 : INF} />
          </div>
        ))}
        <Link x0={450} y0={520} x1={P[dee][0] - 50} y1={P[dee][1]} start={L2} color={OK} w={10} />
        <svg width={120} height={120} viewBox="-60 -60 120 120" style={{ position: 'absolute', left: 380 - 60, top: 520 - 118, opacity: ease(f, L1 + 14, 8) }}>
          <path d="M-22 18 C-60 -50 60 -50 22 18" fill="none" stroke={MET} strokeWidth={5} strokeDasharray="10 8" />
        </svg>
        <XMark cx={380} cy={400} start={L1 + 16} s={0.6} />
        <Chip x={1560} y={190} center start={L1 + 6} color={VIO} soft size={56}>5 possible partners</Chip>
        <Fx x={1560} y={520} start={at(scene, 2, 0.55)} size={140} color={OK} tex={T`\dfrac{1}{5}`} />
      </Win>
      <Win from={L3} to={L5}>
        <Label x={260} y={140} start={L3} center={false} size={54} weight={900}>Ann gets Bo</Label>
        {range(7).map((k) => (
          <div key={k} style={{ position: 'absolute', left: 260 + k * segW, top: 220, width: segW, height: 120, boxSizing: 'border-box', border: '5px solid #fff', background: k === 0 ? OK : '#cfd4e2', opacity: ease(f, L3 + k * 2, 8) }} />
        ))}
        <Label x={260 + segW / 2} y={348} start={L3 + 20} size={48} color={OK} weight={900}>Bo</Label>
        <Label x={260} y={420} start={cut} center={false} size={54} weight={900}>then Cal gets Dee</Label>
        {range(5).map((k) => (
          <div key={k} style={{ position: 'absolute', left: 260 + (k * segW) / 5, top: 490, width: segW / 5, height: 90, boxSizing: 'border-box', border: '4px solid #fff', background: k === 0 ? GRN : '#cfd4e2', opacity: ease(f, cut + k * 2, 8) }} />
        ))}
        <Fx x={720} y={135} start={L3 + 24} size={56} color={OK} tex={T`\dfrac{1}{7}`} />
        <Fx x={560} y={560} start={cut + 10} size={56} color={OK} tex={T`\dfrac{1}{5}`} />
        <Fx x={960} y={700} start={L4} size={110} tex={T`\dfrac{1}{7}\times\dfrac{1}{5}`} />
      </Win>
      <Win from={L5}>
        <Fx x={960} y={250} start={L5} size={150} color={OK} tex={T`\dfrac{1}{35}`} />
        <ChoiceRow x={60} y={520} w={1800} size={54} greenAt={L5} start={L5} />
      </Win>
      <Confetti x={960} y={250} start={L5} seed={5} />
      <Chime start={at(scene, 5, 0.9)} />
    </>
  );
};

// ----- solution 2: count all -----
const Sol2All: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const pairs: [number, number, number][] = [[0, 4, L1], [1, 2, L2], [3, 5, L3], [6, 7, at(scene, 3, 0.7)]];
  return (
    <>
      <Chip x={960} y={110} center start={0} color={VIO} size={56}>count every split</Chip>
      {pairs.map(([a, b, st], k) => <Link key={k} x0={R8(a, 0)[0]} y0={330} x1={R8(b, 0)[0]} y1={330} start={st} color={[GRN, VIO, GRN, VIO][k]} bend={a === 0 ? -150 : a === 1 ? -80 : 130} w={9} />)}
      {range(8).map((i) => {
        const [x, y] = R8(i, 330);
        return <Tok key={i} id={i} x={x} y={y} s={0.9} start={i * 2} label={i < 4 ? NAMES[i] : undefined} />;
      })}
      <Fx x={960} y={600} start={L1} size={130} tex={T`7`} end={L2} />
      <Fx x={960} y={600} start={L2} size={130} tex={T`7\times 5`} end={L3} />
      <Fx x={960} y={600} start={L3} size={130} tex={T`7\times 5\times 3`} end={at(scene, 3, 0.7)} />
      <Fx x={960} y={600} start={at(scene, 3, 0.7)} size={130} tex={T`7\times 5\times 3\times 1`} end={L4} />
      <Fx x={960} y={600} start={L4} size={130} color={OK} tex={T`7\times 5\times 3 = 105`} />
      <Chime start={at(scene, 4, 0.9)} />
    </>
  );
};

// ----- solution 2: the good splits -----
const Sol2Good: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const arcs: [number, number, number][][] = [[[0, 1, -70], [2, 3, -70]], [[0, 2, -150], [1, 3, 150]], [[0, 3, -190], [1, 2, 90]]];
  return (
    <>
      <PBox cx={330} cy={220} w={400} h={170} start={0} />
      <Link x0={300} y0={200} x1={360} y1={200} start={4} w={9} />
      <Tok id={0} x={250} y={200} s={0.8} start={0} label="Ann" /><Tok id={1} x={410} y={200} s={0.8} start={0} label="Bo" />
      <PBox cx={800} cy={220} w={400} h={170} start={6} />
      <Link x0={770} y0={200} x1={830} y1={200} start={10} w={9} />
      <Tok id={2} x={720} y={200} s={0.8} start={6} label="Cal" /><Tok id={3} x={880} y={200} s={0.8} start={6} label="Dee" />
      <Fx x={1380} y={250} start={L2} size={100} color={OK} tex={T`\dfrac{3}{105}=\dfrac{1}{35}`} />
      <Win from={L1}>
        {[0, 1, 2].map((p) => {
          const bx = 330 + p * 630;
          const xs = [0, 1, 2, 3].map((j) => bx + (j - 1.5) * 120);
          return (
            <div key={p}>
              {arcs[p].map(([a, b, bend], k) => <Link key={k} x0={xs[a]} y0={520} x1={xs[b]} y1={520} start={L1 + 10 + p * 8} bend={bend} color={k === 0 ? GRN : VIO} w={7} />)}
              {range(4).map((j) => <Tok key={j} id={j === 0 ? 4 : 5 + j - 1 < 8 ? 4 + j : 7} x={xs[j]} y={520} s={0.7} label={j === 0 ? 'Eve' : undefined} start={L1 + p * 5} />)}
            </div>
          );
        })}
        <Chip x={960} y={625} center start={at(scene, 1, 0.8)} color={GRN} size={56}>3 ways</Chip>
      </Win>
      <Chip x={420} y={740} center start={at(scene, 3, 0.3)} color={GRN} soft size={46}>step by step: fast</Chip>
      <Chip x={1400} y={740} center start={at(scene, 3, 0.65)} color={VIO} soft size={46}>count all: a check</Chip>
      <Chime start={at(scene, 2, 0.9)} />
    </>
  );
};

// ----- traps -----
const TRAPS: [string, string][] = [['E', T`\dfrac{1}{7}`], ['A', T`\dfrac{1}{49}`], ['B', T`\dfrac{1}{42}`], ['D', T`\dfrac{2}{35}`]];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = range(7).map((i) => at(scene, i));
  const act = (f: number) => (f < L[1] ? 0 : f < L[3] ? 1 : f < L[5] ? 2 : 3);
  const a = act(f);
  return (
    <>
      {TRAPS.map(([c, tex], k) => (
        <div key={k} style={{ position: 'absolute', left: 100 + k * 440, top: 125, width: 410, height: 200, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, opacity: (a === k ? 1 : 0.35) }}>
          <span style={{ fontSize: 52, fontWeight: 900, color: RED }}>{c}</span>
          <Tex tex={tex} size={a === k ? 60 : 52} color={C.ink} />
        </div>
      ))}
      {/* E: Ann's part only */}
      <Win from={0} to={L[1]}>
        <Tok id={0} x={620} y={520} s={1.2} label="Ann" /><Tok id={1} x={860} y={520} s={1.2} label="Bo" />
        <Link x0={680} y0={520} x1={800} y1={520} start={8} w={10} />
        <Tok id={2} x={1160} y={520} s={1.2} label="Cal" start={at(scene, 0, 0.6)} /><Tok id={3} x={1400} y={520} s={1.2} label="Dee" start={at(scene, 0, 0.6)} />
        <Label x={1280} y={420} start={at(scene, 0, 0.6)} size={64} color={RED} weight={900}>?</Label>
      </Win>
      {/* A: 1/7 twice */}
      <Win from={L[1]} to={L[2]}>
        <Label x={620} y={380} start={L[1]} size={56} weight={900}>Ann: 1 of 7</Label>
        <Label x={1280} y={380} start={at(scene, 1, 0.5)} size={56} weight={900} color={RED}>Cal: 1 of 7 again</Label>
        <Fx x={960} y={650} start={at(scene, 1, 0.5)} size={110} color={RED} tex={T`\dfrac{1}{7}\times\dfrac{1}{7}=\dfrac{1}{49}`} />
      </Win>
      {/* A: Ann and Bo taken */}
      <Win from={L[2]} to={L[3]}>
        <Tok id={0} x={500} y={520} s={1.2} dim={0.3} label="Ann" /><Tok id={1} x={740} y={520} s={1.2} dim={0.3} label="Bo" />
        <XMark cx={620} cy={520} start={L[2] + 6} s={0.9} />
        <Tok id={2} x={1180} y={520} s={1.3} label="Cal" glow={at(scene, 2, 0.4)} />
        <Link x0={1120} y0={520} x1={800} y1={520} start={at(scene, 2, 0.4)} dashed color={RED} />
      </Win>
      {/* B: six left, Cal counted */}
      <Win from={L[3]} to={L[5]}>
        {range(6).map((i) => <Tok key={i} id={i === 0 ? 2 : i + 3} x={410 + i * 220} y={530} s={0.85} label={i === 0 ? 'Cal' : undefined} start={L[3] + i * 2} glow={i === 0 ? at(scene, 3, 0.55) : INF} />)}
        <svg width={140} height={140} viewBox="-70 -70 140 140" style={{ position: 'absolute', left: 410 - 70, top: 530 - 150, opacity: ease(f, at(scene, 3, 0.55), 8) }}>
          <path d="M-24 18 C-70 -60 70 -60 24 18" fill="none" stroke={RED} strokeWidth={6} strokeDasharray="10 8" />
        </svg>
        <XMark cx={410} cy={395} start={L[4]} s={0.7} />
        <Label x={960} y={580} start={L[3] + 8} end={L[4]} size={72} weight={900} color={RED}>6</Label>
        <Fx x={960} y={765} start={L[3] + 10} size={56} tex={T`\dfrac{1}{7}\times\dfrac{1}{6}=\dfrac{1}{42}`} />
        <Fx x={960} y={632} start={L[4]} size={92} color={OK} tex={T`6\to 5`} />
      </Win>
      {/* D: both orders */}
      <Win from={L[5]}>
        <div style={{ position: 'absolute', left: 640, top: 420, display: 'flex', gap: 60, fontSize: 56, fontWeight: 900, whiteSpace: 'nowrap' }}>
          <span style={{ width: 290, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `5px solid ${RED}`, borderRadius: 22, padding: '10px 0', transform: `translateX(${ease(f, L[6], 20) * 175}px)`, opacity: 1 - ease(f, L[6] + 12, 8) }}>Ann–Bo</span>
          <span style={{ width: 290, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `5px solid ${RED}`, borderRadius: 22, padding: '10px 0', transform: `translateX(${-ease(f, L[6], 20) * 175}px)` }}>Bo–Ann</span>
        </div>
        <Label x={960} y={600} start={L[6]} size={64} color={OK} weight={900}>one pair, counted once</Label>
      </Win>
    </>
  );
};

// ----- variant -----
const TEN = (i: number): [number, number] => [960 + (i - 4.5) * 150, 140];
const TNAMES = ['Fay', 'Gus', 'Hal', 'Ivy'];
const Variant: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1);
  return (
    <>
      <Link x0={TEN(0)[0]} y0={190} x1={TEN(1)[0]} y1={190} start={L1} dashed color={VIO} bend={-70} />
      <Link x0={TEN(2)[0]} y0={190} x1={TEN(3)[0]} y1={190} start={L1 + 8} dashed color={GRN} bend={-70} />
      {range(10).map((i) => <Tok key={i} id={i} x={TEN(i)[0]} y={190} s={0.62} label={i < 4 ? TNAMES[i] : undefined} start={i * 2} />)}
      <Card x={60} y={292} w={1800} sz={48}>Ten friends, including Fay, Gus, Hal and Ivy, are split at random into 5 pairs. What is the probability that Fay is paired with Gus and Hal is paired with Ivy?</Card>
      {range(5).map((b) => <PBox key={b} cx={960 + (b - 2) * 340} cy={640} w={300} h={110} start={at(scene, 0, 0.7) + b * 4} />)}
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card x={60} y={170} w={1260} sz={46}>Ten friends, including Fay, Gus, Hal and Ivy, are split at random into 5 pairs. What is the probability that Fay is paired with Gus and Hal is paired with Ivy?</Card>
    <Countdown scene={scene} seconds={5} x={1620} y={420} tick={TICK} />
  </>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  return (
    <>
      <Link x0={TEN(0)[0]} y0={190} x1={TEN(1)[0]} y1={190} start={at(scene, 0, 0.5)} color={VIO} bend={-70} w={9} />
      <Link x0={TEN(2)[0]} y0={190} x1={TEN(3)[0]} y1={190} start={at(scene, 1, 0.45)} color={GRN} bend={-70} w={9} />
      {range(10).map((i) => <Tok key={i} id={i} x={TEN(i)[0]} y={190} s={0.62} label={i < 4 ? TNAMES[i] : undefined} glow={i === 0 ? at(scene, 0, 0.1) : INF} />)}
      <Win from={0} to={L1}>
        <Fx x={700} y={470} start={at(scene, 0, 0.7)} size={130} color={OK} tex={T`\dfrac{1}{9}`} />
        <Chip x={1250} y={440} center start={at(scene, 0, 0.3)} color={VIO} soft size={52}>9 possible partners</Chip>
      </Win>
      <Win from={L1} to={L2}>
        <Chip x={960} y={330} center start={L1} color={VIO} soft size={52}>8 friends left</Chip>
        <Fx x={960} y={600} start={at(scene, 1, 0.75)} size={130} color={OK} tex={T`\dfrac{1}{7}`} />
      </Win>
      <Win from={L2}>
        <Fx x={960} y={470} start={L2} size={130} tex={T`\dfrac{1}{9}\times\dfrac{1}{7}`} end={L3} />
        <Fx x={960} y={470} start={L3} size={150} color={OK} tex={T`\dfrac{1}{63}`} />
      </Win>
      <Confetti x={960} y={470} start={L3} seed={7} />
      <Chime start={at(scene, 3, 0.9)} />
    </>
  );
};

// ----- recap -----
const Recap: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L1}>
        {[8, 6, 4, 2].map((n, k) => (
          <div key={k}>
            <Label x={420 + k * 360} y={330} start={at(scene, 0, 0.3 + k * 0.17)} size={140} weight={900} color={k === 0 ? VIO : GRN}>{n}</Label>
            {k < 3 && <Label x={600 + k * 360} y={350} start={at(scene, 0, 0.38 + k * 0.17)} size={90} weight={900} color={MET}>→</Label>}
          </div>
        ))}
        <Label x={960} y={560} start={at(scene, 0, 0.4)} size={56} weight={800}>each pair leaves two fewer</Label>
      </Win>
      <Win from={L1} to={L2}>
        <Label x={960} y={340} start={L1} size={110} weight={900} color={GRN}>chance × chance</Label>
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="See you soon!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ann': Sol1Ann,
  'sol1-cal': Sol1Cal,
  'sol2-all': Sol2All,
  'sol2-good': Sol2Good,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): four friends, a dashed "?" link in each pair. No numbers, no answer.
export const Thumb: React.FC = () => {
  const tok = (x: number, y: number, col: string, ch: string) => (
    <div key={ch} style={{ position: 'absolute', left: x, top: y, width: 150, height: 150, borderRadius: '50%', background: col, border: '5px solid #fff', color: '#fff', fontSize: 92, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>{ch}</div>
  );
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Perfect', <span key="u" style={{ color: RED }}>Partners?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        {tok(50, 50, VIO, 'A')}{tok(460, 50, VIO, 'B')}{tok(50, 350, GRN, 'C')}{tok(460, 350, GRN, 'D')}
        <svg width={660} height={560} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M200,125 L460,125" stroke={VIO} strokeWidth={10} strokeDasharray="16 14" strokeLinecap="round" />
          <path d="M200,425 L460,425" stroke={GRN} strokeWidth={10} strokeDasharray="16 14" strokeLinecap="round" />
        </svg>
        {[125, 425].map((y) => <div key={y} style={{ position: 'absolute', left: 330 - 45, top: y - 45, width: 90, height: 90, borderRadius: '50%', background: '#fff', border: `7px solid ${RED}`, color: RED, fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>)}
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
