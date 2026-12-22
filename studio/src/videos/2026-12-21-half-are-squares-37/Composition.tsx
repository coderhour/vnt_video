import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Check, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-half-are-squares-37';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8d9ab3';

/** The squares club mod 37 (verify.py asserts it). */
const CLUB = [1, 3, 4, 7, 9, 10, 11, 12, 16, 21, 25, 26, 27, 28, 30, 33, 34, 36];
const IN = (n: number) => CLUB.includes(n);
const CLUB13 = [1, 3, 4, 9, 10, 12];

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 64, color = C.ink, center = false,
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
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = C.line }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number; d?: number }> = ({ x, y, value, start, d = 240 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - d / 2, top: y - d / 2, width: d, height: d, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: d * 0.5, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const Tick: React.FC<{ x: number; y: number; start: number; end?: number; color?: string }> = ({ x, y, start, end = INF, color = OK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }}>
      <circle cx={27} cy={27} r={27} fill={color} />
      <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
const Cross: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <svg width={64} height={64} viewBox="0 0 54 54" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})` }}>
      <circle cx={27} cy={27} r={27} fill={RED} />
      <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
    </svg>
  );
};

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number }> = ({ x = 60, y = 150, w, sz, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.45, ...fadeUp(f, start, 8) }}>
      How many ordered pairs <Tex tex="(x, y)" size={sz} /> with <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`0 \le x \le 36`} size={sz} /></span> and <span style={{ whiteSpace: 'nowrap' }}><Tex tex={T`0 \le y \le 36`} size={sz} /></span> make <Tex tex={T`x^2 - y^3`} size={sz} /> divisible by <Tex tex="37" size={sz} />?
    </div>
  );
};
const CHOICES = ['18', '19', '36', '37', '73'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; greenAt?: number; start?: number }> = ({ x, y, size, greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '2px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the remainder grid ----------
type TS = { green?: number; fill?: string; fg?: string; ring?: string; dim?: boolean; sub?: string };
const TILE = 88;
const GX = 120;
const GY = 170;
const tpos = (n: number) => {
  if (n === 0) return { x: 716, y: GY };
  return { x: GX + ((n - 1) % 6) * 98, y: GY + Math.floor((n - 1) / 6) * 98 };
};
const tc = (n: number) => ({ x: tpos(n).x + TILE / 2, y: tpos(n).y + TILE / 2 });

const Grid: React.FC<{ cfg: (n: number) => TS | undefined; zero?: boolean; opacity?: number; start?: number }> = ({ cfg, zero = true, opacity = 1, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: opacity * ease(f, start, 8) }}>
      {range(37).filter((n) => zero || n > 0).map((n) => {
        const s = cfg(n) ?? {};
        const g = s.green ?? 0;
        const p = tpos(n);
        const bounce = g > 0 && g < 1 ? 1 + 0.18 * Math.sin(Math.PI * g) : 1;
        return (
          <div key={n} style={{ position: 'absolute', left: p.x, top: p.y, width: TILE, height: TILE, boxSizing: 'border-box', borderRadius: 18, background: s.fill ?? '#fff', border: `4px solid ${s.ring ?? C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: g > 0.5 ? 900 : 700, color: s.fg ?? (g > 0.5 ? '#fff' : s.dim ? MET : C.ink), transform: `scale(${bounce})`, boxShadow: '0 3px 10px rgba(30,40,80,0.07)', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', inset: 0, background: GRN, opacity: g }} />
            <span style={{ position: 'relative' }}>{n}</span>
            {s.sub && <span style={{ position: 'absolute', right: 4, top: 0, fontSize: 24, fontWeight: 900, color: g > 0.5 ? '#fff' : VIO }}>{s.sub}</span>}
          </div>
        );
      })}
    </div>
  );
};
/** progress of a light-up that starts at `at` (frames). */
const lit = (f: number, atf: number) => ease(f, atf, 12);

const Arrow: React.FC<{ a: number; b: number; start: number; end?: number; color: string; bend?: number; dur?: number; loop?: boolean }> = ({ a, b, start, end = INF, color, bend = 0.25, dur = 16, loop = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const A = tc(a);
  const B = tc(b);
  let d: string;
  let hx: number;
  let hy: number;
  let ang: number;
  if (loop) {
    d = `M ${A.x - 42} ${A.y - 24} C ${A.x - 128} ${A.y - 100} ${A.x - 128} ${A.y + 100} ${A.x - 42} ${A.y + 24}`;
    hx = A.x - 42;
    hy = A.y + 24;
    ang = Math.atan2(-76, 86);
  } else {
    const dx = B.x - A.x;
    const dy = B.y - A.y;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const sx = A.x + ux * 40;
    const sy = A.y + uy * 40;
    hx = B.x - ux * 46;
    hy = B.y - uy * 46;
    const mx = (sx + hx) / 2 - uy * len * bend;
    const my = (sy + hy) / 2 + ux * len * bend;
    d = `M ${sx} ${sy} Q ${mx} ${my} ${hx} ${hy}`;
    ang = Math.atan2(hy - my, hx - mx);
  }
  const p = ease(f, start, dur);
  const o = 1 - ease(f, end - 7, 7);
  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o }}>
      <path d={d} pathLength={1} stroke={color} strokeWidth={9} strokeLinecap="round" fill="none" strokeDasharray="1 1" strokeDashoffset={1 - p} />
      {p > 0.9 && <polygon points="0,0 -26,-14 -26,14" fill={color} transform={`translate(${hx} ${hy}) rotate(${(ang * 180) / Math.PI})`} />}
    </svg>
  );
};

const RX = 900; // right panel left edge

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const srcs: [number, number, string][] = [[2, 4, T`2^2 = 4`], [3, 9, T`3^2 = 9`], [6, 36, T`6^2 = 36`], [8, 27, T`8^2 = 64 \to 27`]];
  const starts = [at(scene, 0, 0.1), at(scene, 0, 0.32), at(scene, 0, 0.54), at(scene, 0, 0.76)];
  const rest = CLUB.filter((n) => ![4, 9, 36, 27].includes(n));
  const sweep = (n: number) => at(scene, 1, 0.08) + rest.indexOf(n) * 3;
  const cfg = (n: number): TS | undefined => {
    if (n === 0) return { dim: true };
    const k = srcs.findIndex((s) => s[1] === n);
    if (k >= 0) return { green: lit(f, starts[k] + 14) };
    if (rest.includes(n)) return { green: lit(f, sweep(n)) };
    const src = srcs.findIndex((s) => s[0] === n);
    return src >= 0 && f >= starts[src] ? { ring: VIO } : undefined;
  };
  return (
    <>
      <Grid cfg={cfg} />
      <Label x={RX} y={170} start={0} size={48} color={C.muted}>square it, divide by 37:</Label>
      {srcs.map(([, , t], i) => <Eq key={i} x={RX} y={250 + i * 95} start={starts[i] + 10} tex={t} size={64} />)}
      <Label x={RX} y={650} start={at(scene, 1, 0.15)} size={120} weight={900} color={GRN}>18 of 36</Label>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1760} sz={60} y={160} />
    <ChoiceRow x={150} y={430} size={72} start={at(scene, 1, 0.5)} />
  </>
);

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pitch = 13.5;
  const L1 = at(scene, 1, 0);
  const box = (x: number, tex: string, col: string, i: number) => (
    <div style={{ position: 'absolute', left: x, top: 470, width: 270, height: 150, borderRadius: 26, background: '#fff', border: `6px solid ${col}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, L1 + i * 8, 10), transform: `scale(${pop(f, L1 + i * 8)})`, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
      <Tex tex={tex} size={90} color={col} />
    </div>
  );
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: 0.55 * ease(f, 0, 14) }}>
        {range(37).map((i) => range(37).map((j) => <circle key={`${i}-${j}`} cx={150 + i * pitch} cy={230 + j * pitch} r={4.2} fill={VIO} />))}
      </svg>
      <Eq x={RX} y={210} start={at(scene, 0, 0.2)} tex={T`37 \times 37 = 1369`} size={92} />
      <Label x={RX} y={340} start={at(scene, 0, 0.55)} size={52} color={C.muted}>pairs (x, y)</Label>
      {box(RX - 40, T`x^2`, VIO, 0)}
      {box(RX + 520, T`y^3`, VIO, 1)}
      <Label x={RX + 360} y={500} start={L1 + 12} size={110} color={C.ink} center>=</Label>
      <Label x={RX - 40} y={650} start={L1 + 14} size={54}>
        <Mark on={at(scene, 1, 0.5)}>SAME</Mark> remainder ÷ 37
      </Label>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={50} y={165} />
    <ChoiceRow x={60} y={600} size={56} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const Plan: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1, 0);
  const L2 = at(scene, 2, 0);
  const cfg = (n: number): TS | undefined => (n === 0 ? { ring: VIO, fill: C.violetSoft } : { dim: true });
  return (
    <>
      <Grid cfg={cfg} opacity={0.5} />
      <Label x={RX} y={170} start={0} size={52}>
        <span style={{ color: VIO }}>y</span> | x that work
      </Label>
      <div style={{ position: 'absolute', left: RX, top: 245, width: 920, height: 6, background: C.line, borderRadius: 3, opacity: ease(f, 0, 10) }} />
      <Eq x={RX} y={280} start={at(scene, 0, 0.5)} tex={T`y = ${vc(0)}`} size={72} />
      <Eq x={RX + 330} y={280} start={L1 + 6} tex={T`37 \mid x^2`} size={72} />
      <Label x={RX} y={390} start={L1 + 30} size={48} color={C.muted}>37 | n means 37 divides n</Label>
      <Eq x={RX} y={450} start={at(scene, 2, 0.05)} tex={T`37 \text{ is prime} \Rightarrow x = 0`} size={64} />
      <Chip x={RX} y={600} start={at(scene, 2, 0.55)} color={VIO} size={64}>
        <Tex tex="(0, 0)" size={64} color="#fff" />
      </Chip>
      <Chip x={RX + 300} y={600} start={L2 + Math.round(scene.lines[2].frames * 0.7)} color={GRN} size={56} soft>1 pair</Chip>
    </>
  );
};

const Club: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const sweep = (n: number) => L(5, 0.35) + CLUB.indexOf(n) * 4;
  const cfg = (n: number): TS | undefined => {
    if (n === 0) return { dim: true };
    if (IN(n)) {
      let g = lit(f, sweep(n));
      if (n === 27) g = Math.max(g, lit(f, L(1, 0.5)));
      if (n === 1) g = Math.max(g, lit(f, L(1, 0.7)));
      if (n === 27 && f >= L(6, 0.1)) return { green: g, ring: VIO };
      if ((n === 27 || n === 1 || n === 36) && f >= L(1, 0.15) && f < L(2)) return { green: g, ring: VIO };
      return { green: g };
    }
    const d = f >= L(5, 0.3);
    if (n === 8 || n === 29) return f >= L(1, 0.1) && f < L(2) ? { ring: VIO, dim: d } : { dim: d };
    return { dim: d };
  };
  const out = L(2);
  return (
    <>
      <Grid cfg={cfg} />
      <Label x={RX} y={170} start={L(0, 0.2)} size={72} color={GRN} weight={900}>Squares club</Label>
      <Eq x={RX} y={300} start={L(1, 0.2)} end={out} tex={T`8^2 \equiv 27`} size={60} />
      <Eq x={RX + 440} y={300} start={L(1, 0.35)} end={out} tex={T`29^2 \equiv 27`} size={60} />
      <Eq x={RX} y={420} start={L(1, 0.65)} end={out} tex={T`1^2 \equiv 1`} size={60} />
      <Eq x={RX + 440} y={420} start={L(1, 0.8)} end={out} tex={T`36^2 \equiv 1`} size={60} />
      <Eq x={RX} y={540} start={L(1, 0.75)} end={out} tex={T`(37 - x)^2 = 37^2 - 74x + x^2`} size={56} />
      <Label x={RX} y={640} start={L(1, 0.85)} end={out} size={48} color={C.muted}>every term but x² is a multiple of 37</Label>
      <Eq x={RX} y={290} start={L(2, 0.1)} end={L(5)} tex={T`x^2 \equiv a^2`} size={64} />
      <Eq x={RX} y={390} start={L(3, 0.1)} end={L(5)} tex={T`37 \mid (x - a)(x + a)`} size={64} />
      <Eq x={RX} y={490} start={L(4, 0.1)} end={L(5)} tex={T`37 \mid x - a \;\text{ or }\; 37 \mid x + a`} size={60} />
      <Eq x={RX} y={600} start={L(4, 0.6)} tex={gc(T`x = a \;\text{ or }\; x = 37 - a`)} size={64} />
      <Label x={RX} y={715} start={L(5, 0.1)} size={54}>36 nonzero x → <span style={{ color: GRN }}>18 members</span></Label>
      <Label x={RX} y={785} start={L(6, 0.1)} size={48} color={VIO}>each member: exactly 2 values of x</Label>
    </>
  );
};

const Cube: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cfg = (n: number): TS | undefined => {
    if (n === 0) return { dim: true };
    if (n === 2 && f >= L(4, 0.3)) return { ring: VIO, dim: true };
    if (n === 19 && f >= L(4, 0.3)) return { ring: VIO, dim: true };
    return IN(n) ? { green: 1 } : { dim: true };
  };
  const A = L(2);
  const B = L(5);
  return (
    <>
      <Grid cfg={cfg} />
      {/* phase A: y^3 = y * y^2 */}
      <Eq x={RX} y={230} start={L(0, 0.15)} end={A} tex={T`y^3 = y \cdot ${gc(T`\boxed{y^2}`)}`} size={84} />
      <Label x={RX + 560} y={345} start={L(0, 0.6)} end={A} size={48} color={GRN}>in the club</Label>
      <Eq x={RX} y={470} start={L(1, 0.2)} end={A} tex={gc(T`a^2 \cdot b^2 = (ab)^2`)} size={84} />
      <Label x={RX} y={600} start={L(1, 0.6)} end={A} size={48} color={GRN}>member × member = member</Label>
      {/* phase B: not in club */}
      <Card x={RX - 30} y={190} w={960} h={260} start={A} end={B} color={RED} />
      <Eq x={RX + 20} y={220} start={A + 6} end={B} tex={rc(T`y \notin \text{club}`)} size={72} />
      <Eq x={RX + 20} y={330} start={L(2, 0.5)} end={B} tex={rc(T`\Rightarrow\; y \cdot s^2 \notin \text{club}`)} size={72} />
      <Chip x={RX} y={500} start={L(3, 0.2)} end={B} color={VIO} size={52} soft>
        <Tex tex={T`s \cdot p \equiv 1`} size={52} color={VIO} /> p = partner of s
      </Chip>
      <Chip x={RX} y={620} start={L(4, 0.2)} end={B} color={VIO} size={56}>
        <Tex tex={T`2 \times 19 = 38 = 37 + 1`} size={56} color="#fff" />
      </Chip>
      {/* phase C: the contradiction */}
      <Eq x={RX} y={200} start={B} tex={T`y\, s^2 \equiv t^2`} size={76} />
      <Label x={RX} y={310} start={B + 6} size={48} color={C.muted}>(assume it is a square)</Label>
      <Eq x={RX} y={385} start={L(5, 0.55)} tex={T`\times\, p^2 \;\Rightarrow\; y \equiv (t\, p)^2`} size={76} />
      <Chip x={RX} y={495} start={L(6, 0.1)} color={RED} size={56}>y would be a square!</Chip>
      <Cross x={RX + 600} y={505} start={L(6, 0.35)} />
      <Card x={RX - 30} y={600} w={960} h={140} start={L(7, 0.1)} color={OK} />
      <Eq x={RX + 20} y={625} start={L(7, 0.2)} tex={gc(T`y^3 \in \text{club} \iff y \in \text{club}`)} size={68} />
    </>
  );
};

const CheckScene: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cfg = (n: number): TS | undefined => {
    if (n === 0) return { dim: true };
    if (n === 2 && f >= L(0, 0.05)) return { ring: VIO, fill: '#eceef4', dim: true };
    if (n === 8 && f >= L(0, 0.55)) return { ring: MET, fill: '#eceef4', dim: true };
    if (n === 3 && f >= L(1, 0.05)) return { ring: VIO, green: 1 };
    return IN(n) ? { green: 1 } : { dim: true };
  };
  return (
    <>
      <Grid cfg={cfg} />
      <Arrow a={2} b={8} start={L(0, 0.35)} end={L(1)} color={MET} bend={0.25} />
      <Arrow a={3} b={27} start={L(1, 0.3)} color={VIO} bend={0.3} />
      <Eq x={RX} y={200} start={L(0, 0.2)} tex={T`2^3 = 8`} size={76} />
      <Label x={RX + 360} y={216} start={L(0, 0.5)} size={48} color={MET}>2 and 8: not in the club</Label>
      <Eq x={RX} y={330} start={L(1, 0.2)} tex={gc(T`3^3 = 27`)} size={76} />
      <Label x={RX + 360} y={346} start={L(1, 0.5)} size={48} color={GRN}>3 and 27: in the club</Label>
      <Eq x={RX} y={470} start={L(2, 0.1)} tex={T`8^2 = 64 = 27 + 37`} size={76} />
      <Chip x={RX} y={610} start={L(2, 0.65)} color={VIO} size={60}>
        <Tex tex="x = 8" size={60} color="#fff" />
      </Chip>
      <Chip x={RX + 270} y={610} start={L(2, 0.75)} color={VIO} size={60}>
        <Tex tex={T`\text{or } x = 29`} size={60} color="#fff" />
      </Chip>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const D = lineEnd(scene, 2);
  const cfg = (n: number): TS | undefined => {
    if (n === 0) return { dim: true, ring: f >= L(1, 0.7) ? VIO : undefined };
    if (IN(n)) return { green: 1, ring: f >= L(0, 0.35) + CLUB.indexOf(n) * 3 ? VIO : undefined };
    return { dim: true };
  };
  return (
    <>
      <Grid cfg={cfg} />
      <Label x={RX} y={200} start={L(0, 0.2)} size={60}>
        <span style={{ color: VIO }}>18 good y</span> × 2 values of x
      </Label>
      <Eq x={RX} y={330} start={L(1, 0.15)} tex={T`18 \times 2 = 36`} size={96} />
      <Chip x={RX} y={480} start={L(1, 0.6)} color={VIO} size={60}>
        + the pair <Tex tex="(0, 0)" size={60} color="#fff" />
      </Chip>
      <ChoiceRow x={RX} y={690} size={50} start={L(2, 0)} greenAt={D} />
      <Badge x={1700} y={420} value="37" start={D} d={260} />
      <Chime start={D} />
    </>
  );
};

const S2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const A = L(4); // clear the early rows
  const B = L(6);
  const C2 = L(9);
  return (
    <>
      <Label x={120} y={160} start={L(0, 0.2)} end={C2} size={60} color={VIO} weight={900}>Solution 2: a pair recipe</Label>
      <Card x={120} y={250} w={1100} h={150} start={L(1, 0.3)} end={C2} color={VIO} />
      <Eq x={170} y={275} start={L(1, 0.35)} end={C2} tex={T`x = ${vc('t^3')}, \quad y = ${vc('t^2')}`} size={84} />
      <Eq x={120} y={440} start={L(2, 0.35)} end={A} tex={T`x^2 = t^6 = y^3`} size={84} />
      <Tick x={900} y={456} start={L(2, 0.75)} end={A} />
      <Eq x={120} y={560} start={L(3, 0.2)} end={A} tex={T`t = 2 \;\Rightarrow\; (x, y) = (8, 4)`} size={72} />
      <Eq x={120} y={680} start={L(3, 0.6)} end={A} tex={T`8^2 = 64 = 4^3`} size={72} />
      {/* repeats */}
      <Eq x={120} y={440} start={L(4, 0.5)} end={B} tex={T`\text{same } y \;\Rightarrow\; t' = t \text{ or } 37 - t`} size={72} />
      <Eq x={120} y={570} start={L(5, 0.2)} end={B} tex={T`t = 2 \to x = 8, \qquad t = 35 \to x = 29`} size={64} />
      <Eq x={120} y={690} start={L(5, 0.55)} end={B} tex={T`8 + 29 = 37 \;\Rightarrow\; x \text{ changes}`} size={64} />
      <Stamp x={1300} y={265} start={L(5, 0.8)} end={B} />
      {/* catching every pair */}
      <Eq x={120} y={440} start={L(6, 0.3)} end={C2} tex={T`t = x \cdot \text{partner}(y)`} size={76} />
      <Eq x={120} y={570} start={L(7, 0.2)} end={C2} tex={gc(T`t^2 = y, \quad t^3 = x`)} size={76} />
      <Eq x={120} y={690} start={L(8, 0.35)} end={C2} tex={T`36 + 1 = 37`} size={84} />
      {/* tip */}
      <Card x={200} y={300} w={1500} h={300} start={C2} color={GRN} />
      <Label x={950} y={335} start={C2 + 6} size={56} color={GRN} center weight={900}>Tip: a square must match a cube</Label>
      <Eq x={950} y={450} start={C2 + 14} tex={T`\text{try } (x, y) = (t^3, t^2)`} size={84} center />
    </>
  );
};

const Stamp: React.FC<{ x: number; y: number; start: number; end: number }> = ({ x, y, start, end }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const s = 1 + 0.5 * (1 - ease(f, start, 8));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `rotate(-8deg) scale(${s})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), border: `8px solid ${OK}`, color: OK, borderRadius: 22, padding: '4px 30px', fontSize: 64, fontWeight: 900, whiteSpace: 'nowrap', background: '#fff' }}>
      No repeats!
    </div>
  );
};

const TrapCard: React.FC<{ x: number; y: number; head: string; start: number; end?: number }> = ({ x, y, head, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 260, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 12)) * 16}px)` }}>
      <div style={{ position: 'absolute', left: 30, top: 14, fontSize: 48, fontWeight: 900, color: RED }}>{head}</div>
    </div>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const X1 = 60;
  const X2 = 980;
  const Y1 = 150;
  const Y2 = 440;
  const endD = L(5, 0.85);
  return (
    <>
      <TrapCard x={X1} y={Y1} head="Choice A" start={L(0, 0.05)} />
      <Eq x={X1 + 40} y={Y1 + 100} start={L(0, 0.3)} tex={T`18 \times 1 = 18`} size={72} />
      <Label x={X1 + 40} y={Y1 + 190} start={L(0, 0.6)} size={44} color={RED}>forgot the ×2 for x</Label>

      <TrapCard x={X2} y={Y1} head="Choice B" start={L(1, 0.05)} />
      <Eq x={X2 + 40} y={Y1 + 100} start={L(1, 0.2)} tex={T`18 \times 1 + 1 = 19`} size={72} />
      <Label x={X2 + 40} y={Y1 + 190} start={L(1, 0.55)} size={44} color={RED}>but x and 37 − x both work</Label>

      <TrapCard x={X1} y={Y2} head="Choice C" start={L(2, 0.05)} />
      <Eq x={X1 + 40} y={Y2 + 90} start={L(2, 0.25)} tex={T`18 \times 2 = 36`} size={64} />
      <Label x={X1 + 470} y={Y2 + 102} start={L(2, 0.65)} size={44} color={RED}>(0, 0) forgotten</Label>
      <Eq x={X1 + 40} y={Y2 + 170} start={L(3, 0.2)} tex={gc(T`0 - 0 = 0, \quad 37 \mid 0`)} size={64} />

      <TrapCard x={X2} y={Y2} head="Choice E" start={L(4, 0.05)} />
      <Eq x={X2 + 40} y={Y2 + 90} start={L(4, 0.35)} tex={T`36 \times 2 + 1 = 73`} size={64} />
      <Eq x={X2 + 40} y={Y2 + 170} start={L(5, 0.15)} tex={T`72 + 1,\; 2^3 = 8 \notin \text{club}`} size={60} />
      <Check x={400} y={735} start={endD}>
        <span>Choice D · <span style={{ color: OK }}>37</span> is right</span>
      </Check>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 210, width: 1680, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '24px 50px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 62, fontWeight: 700, lineHeight: 1.5, ...fadeUp(f, at(scene, 0, 0.3), 10) }}>
        Use <Tex tex="13" size={62} /> instead: how many ordered pairs <Tex tex="(x, y)" size={62} />, each from <Tex tex="0" size={62} /> to <Tex tex="12" size={62} />, make <Tex tex={T`x^2 - y^5`} size={62} /> divisible by <Tex tex="13" size={62} />?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 60, top: 190, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 52, fontWeight: 700, lineHeight: 1.5 }}>
      <Tex tex={T`x^2 - y^5`} size={56} /> divisible by <Tex tex="13" size={52} />, with <Tex tex={T`0 \le x, y \le 12`} size={52} />: how many ordered pairs?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const GX2 = 120;
  const GY2 = 200;
  const D = lineEnd(scene, 4);
  const X0 = 740;
  return (
    <>
      {range(12).map((k) => {
        const n = k + 1;
        const r = Math.floor(k / 4);
        const c = k % 4;
        const g = CLUB13.includes(n) ? lit(f, L(0, 0.35) + CLUB13.indexOf(n) * 6) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: GX2 + c * 120, top: GY2 + r * 120, width: 104, height: 104, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `4px solid ${C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: g > 0.5 ? 900 : 700, color: g > 0.5 ? '#fff' : C.ink, overflow: 'hidden', transform: `scale(${1 + 0.18 * Math.sin(Math.PI * g * (g < 1 ? 1 : 0))})`, opacity: ease(f, 0, 8), boxShadow: '0 3px 10px rgba(30,40,80,0.07)' }}>
            <div style={{ position: 'absolute', inset: 0, background: GRN, opacity: g }} />
            <span style={{ position: 'relative' }}>{n}</span>
          </div>
        );
      })}
      <Label x={GX2} y={570} start={L(0, 0.6)} size={52} color={GRN}>squares club mod 13</Label>
      <Eq x={X0} y={200} start={L(1, 0.2)} tex={T`y^5 = y \cdot y^4 = y \cdot (y^2)^2`} size={72} />
      <Eq x={X0} y={330} start={L(2, 0.25)} tex={gc(T`y^5 \in \text{club} \iff y \in \text{club}`)} size={68} />
      <Eq x={X0} y={460} start={L(3, 0.3)} tex={T`6 \times 2 = 12`} size={88} />
      <Label x={X0 + 560} y={485} start={L(3, 0.5)} size={48} color={C.muted}>6 good y, 2 x each</Label>
      <Chip x={X0} y={620} start={D - 8} color={VIO} size={60}>+ <Tex tex="(0, 0)" size={60} color="#fff" /></Chip>
      <Badge x={1620} y={680} value="13" start={D} d={240} />
      <Chime start={D} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 110, top: 250, width: 1700, boxSizing: 'border-box', background: '#fff', border: `8px solid ${GRN}`, borderRadius: 36, padding: '40px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.10)', fontSize: 58, fontWeight: 800, lineHeight: 1.4, textAlign: 'center', ...fadeUp(f, at(scene, 0, 0.1), 12) }}>
        For a prime, multiplying by a nonzero square never changes whether a remainder is a <span style={{ color: GRN }}>square</span>.
      </div>
      <SignOff start={at(scene, 1, 0.1)} text="Happy solving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  's1-plan': Plan,
  's1-club': Club,
  's1-cube': Cube,
  's1-check': CheckScene,
  's1-count': Count,
  s2: S2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the big remainder grid with the 18 club tiles green. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Half Are', <span key="u" style={{ color: RED }}>Squares?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 640, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, background: '#fff', borderRadius: 24, padding: '4px 30px', boxShadow: '0 8px 24px rgba(30,40,80,0.14)' }}>
        <Tex tex={T`x^2 - y^3`} size={58} />
        <span style={{ fontSize: 54, fontWeight: 900, color: VIO }}>÷ 37</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 84px)', gap: 7 }}>
        {range(36).map((k) => {
          const n = k + 1;
          const m = IN(n);
          return (
            <div key={n} style={{ width: 84, height: 84, boxSizing: 'border-box', borderRadius: 14, background: m ? GRN : '#fff', border: `4px solid ${m ? GRN : C.line}`, color: m ? '#fff' : MET, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 42, fontWeight: 900 }}>
              {n}
            </div>
          );
        })}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
