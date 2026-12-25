import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-divisors-total-91';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary; // twos
const VIO = C.violet; // threes
const OK = C.green;
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';

const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 12;
const tc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />;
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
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

/** A number tile: teal = twos, violet = threes, neutral otherwise. `hot` = frame it lights up amber. */
const Tile: React.FC<{ x: number; y: number; text: string; start: number; end?: number; color?: string; w?: number; h?: number; size?: number; hot?: number; red?: boolean }> = ({
  x, y, text, start, end = INF, color, w = 170, h = 100, size = 56, hot = INF, red = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const lit = f >= hot;
  const col = red ? RED : color;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap',
      background: lit ? `${AMB}33` : col ? `${col}29` : NEU, color: col ?? C.ink, border: `6px solid ${lit ? AMB : col ?? '#cfd4e2'}`,
      transform: `scale(${Math.min(1, pop(f, start)) * (lit ? 1 + 0.06 * Math.sin(Math.PI * Math.min(1, (f - hot) / 18)) : 1)})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>
      {text}
    </div>
  );
};

const Pill: React.FC<{ x: number; y: number; size?: number; start: number; children: React.ReactNode }> = ({ x, y, size = 100, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: ease(f, start, 10), transform: `scale(${0.9 + 0.1 * ease(f, start, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '4px 36px', fontSize: size, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>{children}</div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      A number has {mk(m1, <>no prime factors other than <b style={{ color: TEAL }}>2</b> and <b style={{ color: VIO }}>3</b></>)}, and {mk(m2, 'the sum of all its positive divisors is 91')}. What is the number?
    </div>
  );
};
const CHOICES = ['18', '24', '36', '48', '54'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 36px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 14, 40);
  const X0 = 360;
  return (
    <>
      {[0, 1, 2, 3].map((i) => {
        const fx = X0 + i * 240;
        const sx = 960 - 75 + (i - 1.5) * 40;
        const tx = sx + (fx - sx) * k, ty = 330 + (i % 2 ? 40 : -40) * (1 - k);
        // third tile is an open ellipsis: the number of divisors is not given
        return i === 2 ? <Label key={i} x={tx + 75} y={ty + 20} start={0} size={96} color={C.muted} weight={900}>⋯</Label> : <Tile key={i} x={tx} y={ty} w={150} h={150} size={96} text="?" start={0} />;
      })}
      {[0, 1, 2].map((i) => (
        <Label key={i} x={X0 + i * 240 + 195} y={350} start={at(scene, 0, 0.35) + i * 3} size={90} color={C.muted} weight={900}>+</Label>
      ))}
      <Chip x={1330} y={352} start={at(scene, 0, 0.55)} color={AMB} size={80}>= 91</Chip>
      <Label x={960} y={600} start={at(scene, 0, 0.75)} size={56} color={C.muted}>divisors of a mystery number</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pulses = [0.1, 0.3, 0.5, 0.7, 0.95].map((t) => L(3, t));
  return (
    <>
      <QCard y={170} w={1800} sz={52} start={0} m1={L(1, 0.7)} m2={L(2, 0.35)} />
      <ChoiceRow x={150} y={470} size={64} start={L(1, 0.3)} pulses={pulses} />
      <Chip x={150} y={680} start={L(1, 0.8)} color={TEAL} size={64}>2</Chip>
      <Chip x={290} y={680} start={L(1, 0.9)} color={VIO} size={64}>3</Chip>
      <Chip x={470} y={680} start={L(2, 0.5)} color={AMB} soft size={56}>divisor sum = 91</Chip>
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard w={1800} sz={46} y={140} />
      <Win from={0} to={INF}>
        <Eq x={960} y={400} center start={L(0, 0.3)} tex={T`? = ${tc('2')} \times \cdots \times ${vc('3')} \times \cdots`} size={90} />
      </Win>
      <Label x={100} y={590} center={false} size={46} color={C.muted} start={L(1, 0.15)}>divisors:</Label>
      <Tile x={330} y={570} w={150} text="1" start={L(1, 0.3)} />
      {[0, 1, 2].map((i) => i === 2 ? <Label key={i} x={510 + i * 190 + 75} y={575} start={L(1, 0.45 + i * 0.08)} size={64} color={C.muted} weight={900}>⋯</Label> : <Tile key={i} x={510 + i * 190} y={570} w={150} text="?" start={L(1, 0.45 + i * 0.08)} />)}
      <Tile x={1080} y={570} w={420} text="the number" size={52} start={L(1, 0.8)} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={170} />
    <ChoiceRow x={60} y={560} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the 3 x 2 grid for twelve ----------
const GX = 420, GS = 200;
const Grid12: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const top = ['1', '2', '4'], bot = ['3', '6', '12'];
  return (
    <>
      <Eq x={960} y={140} center start={L(0, 0.35)} tex={T`12 = ${tc('2')} \times ${tc('2')} \times ${vc('3')}`} size={64} />
      <Label x={GX + GS} y={256} size={48} weight={900} color={TEAL} start={L(1, 0.2)}>× 2 each step →</Label>
      {top.map((t, i) => <Tile key={t} x={GX + i * GS} y={330} text={t} color={TEAL} start={L(1, [0.30, 0.38, 0.44][i])} />)}
      <Label x={250} y={490} size={48} weight={900} color={VIO} start={L(1, 0.6)}>× 3</Label>
      {bot.map((t, i) => <Tile key={t} x={GX + i * GS} y={470} text={t} color={VIO} start={L(1, [0.79, 0.87, 0.94][i])} />)}
      <Chip x={1100} y={342} start={L(2, 0.15)} end={L(4)} color={TEAL} soft size={56}>= 7</Chip>
      <Chip x={1100} y={482} start={L(2, 0.5)} end={L(4)} color={VIO} soft size={56}>= 3 × 7</Chip>
      <Eq x={960} y={650} center start={L(3, 0.35)} end={L(4)} tex={T`7 \times 4 = 28`} size={80} />
      <Eq x={960} y={650} center start={L(4, 0.1)} tex={T`(${tc('1 + 2 + 4')})(${vc('1 + 3')}) = 7 \times 4 = 28`} size={66} />
    </>
  );
};

// ---------- solution 1: shelves and matching ----------
const SX = 260, SD = 235;
const Match: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const twos = ['1', '3', '7', '15', '31', '63'], threes = ['1', '4', '13', '40'];
  const tex2 = ['1', '1 + 2', '1 + 2 + 4'], tex3 = ['1', '1 + 3', '1 + 3 + 9'];
  return (
    <>
      <Eq x={960} y={120} center start={L(0, 0.2)} tex={T`\text{divisor sum} = ${tc('\\text{twos total}')} \times ${vc('\\text{threes total}')}`} size={56} />
      <Chip x={40} y={262} start={L(1, 0.05)} color={TEAL} size={44}>twos</Chip>
      {twos.map((t, i) => <Tile key={'a' + t} x={SX + i * SD} y={250} w={190} text={t} color={TEAL} start={L(1, [0.38, 0.45, 0.52, 0.60, 0.69, 0.77][i])} hot={i === 2 ? L(4, 0.55) : INF} />)}
      <Tile x={SX + 6 * SD} y={250} w={190} text="> 91" red start={L(1, 0.87)} size={50} />
      {tex2.map((t, i) => <Label key={t} x={SX + i * SD + 95} y={358} size={48} color={TEAL} start={L(1, [0.40, 0.47, 0.54][i])}>{t}</Label>)}
      <Chip x={40} y={482} start={L(2, 0.05)} color={VIO} size={44}>threes</Chip>
      {threes.map((t, i) => <Tile key={'b' + t} x={SX + i * SD} y={470} w={190} text={t} color={VIO} start={L(2, [0.46, 0.55, 0.64, 0.74][i])} hot={i === 2 ? L(4, 0.8) : INF} />)}
      <Tile x={SX + 4 * SD} y={470} w={190} text="> 91" red start={L(2, 0.84)} size={50} />
      {tex3.map((t, i) => <Label key={t} x={SX + i * SD + 95} y={578} size={48} color={VIO} start={L(2, [0.48, 0.57, 0.66][i])}>{t}</Label>)}
      <Chip x={560} y={740} start={L(3, 0.35)} end={L(5)} color={AMB} soft size={56}>1 × 91</Chip>
      <Chip x={1000} y={740} start={L(3, 0.7)} end={L(5)} color={AMB} soft size={56}>7 × 13</Chip>
      <Chip x={1480} y={482} start={L(4, 0.15)} color={RED} soft size={48}>91 ✗</Chip>
      <Chip x={440} y={740} start={L(5, 0.5)} color={TEAL} size={52}>twos part: 4</Chip>
      <Chip x={1000} y={740} start={L(6, 0.5)} color={VIO} size={52}>threes part: 9</Chip>
    </>
  );
};

const Answer1: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const rows = [['1', '2', '4'], ['3', '6', '12'], ['9', '18', '36']];
  const end = lineEnd(scene, 1);
  return (
    <>
      <Eq x={960} y={150} center start={L(0, 0.55)} end={L(1)} tex={T`${tc('4')} \times ${vc('9')} = ?`} size={100} />
      <Eq x={960} y={150} center start={L(1)} tex={T`${tc('4')} \times ${vc('9')} = 36`} size={84} />
      {rows.map((r, ri) => r.map((t, ci) => (
        <Tile key={t} x={GX + 100 + ci * GS} y={290 + ri * 120} w={170} h={100} text={t} color={ci === 0 && ri === 0 ? undefined : ri === 0 ? TEAL : ci === 0 ? VIO : '#8d9ab3'} start={L(1, 0.05) + ri * 3 + ci * 2} />
      )))}
      <Chip x={1200} y={400} start={L(1, 0.2)} color={AMB} size={56}>total 91</Chip>
      <ChoiceRow x={440} y={690} size={56} start={L(1, 0.3)} greenAt={L(2, 0.1)} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: odd or even ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const BX = 380, BS = 240;
  const boxes = [
    ['18', 'two 3s', false], ['24', 'one 3', true], ['36', 'two 3s', false], ['48', 'one 3', true], ['54', 'three 3s', true],
  ] as const;
  return (
    <>
      <Win from={0} to={L(1)}>
        <Eq x={960} y={220} center start={L(0, 0.3)} tex={T`91 = \text{odd} \times \text{odd}`} size={84} />
        <Chip x={560} y={430} center start={L(0, 0.65)} color={TEAL} size={52}>twos total: odd</Chip>
        <Chip x={1280} y={430} center start={L(0, 0.8)} color={VIO} size={52}>threes total: odd</Chip>
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Eq x={960} y={250} center start={L(1, 0.15)} tex={T`1 + ${tc('2 + 4 + 8 + \\cdots')}`} size={84} />
        <Label x={960} y={440} size={56} weight={900} start={L(1, 0.45)}>1 + evens = odd. Always!</Label>
      </Win>
      <Win from={L(2)} to={L(3)}>
        {['1', '3', '9', '27'].map((t, i) => <Tile key={t} x={560 + i * 200} y={240} w={160} text={t} color={VIO} start={L(2, 0.1 + i * 0.1)} />)}
        <Label x={960} y={400} size={54} weight={900} color={VIO} start={L(2, 0.45)}>every one is odd</Label>
        <Label x={960} y={500} size={54} weight={900} start={L(2, 0.7)}>so only an ODD count of them adds to odd</Label>
      </Win>
      <Win from={L(3)} to={L(4)}>
        <Eq x={160} y={230} start={L(3, 0.15)} tex={T`\text{one } 3: \; ${vc('1 + 3')} \quad (2 \text{ numbers})`} size={58} />
        <Eq x={160} y={380} start={L(3, 0.5)} tex={T`\text{three } 3\text{s}: \; ${vc('1 + 3 + 9 + 27')} \quad (4 \text{ numbers})`} size={58} />
        <Chip x={960} y={560} center start={L(3, 0.8)} color={RED} soft size={56}>even count, even total</Chip>
      </Win>
      <Win from={L(4)} to={L(6)}>
        {boxes.map(([n, lab, out], i) => (
          <div key={n}>
            <Tile x={BX + i * BS} y={250} w={200} text={n} start={L(4, 0.02) + i} />
            {lab ? <Label x={BX + i * BS + 100} y={365} size={48} color={out ? RED : C.muted} start={L(4, 0.1 + i * 0.1)}>{lab}</Label> : null}
            {out ? <Strike x={BX + i * BS - 6} y={298} w={212} start={L(4, 0.3 + (i === 1 ? 0 : i === 3 ? 0.25 : 0.5))} /> : null}
          </div>
        ))}
      </Win>
      <Win from={L(5)} to={L(6)}>
        <Eq x={200} y={470} start={L(5, 0.12)} tex={T`18:\; 1+2+3+6+9+18 = ${rc('39')}`} size={60} />
        <Chip x={200} y={600} start={L(5, 0.7)} color={OK} size={60}>36 ✓</Chip>
      </Win>
      <Win from={L(6)} to={INF}>
        <Label x={960} y={230} size={56} weight={900} start={L(6, 0.15)}>Pick this when the choices are easy to break into primes</Label>
        <Eq x={960} y={400} center start={L(6, 0.5)} tex={T`36 = ${tc('2')} \times ${tc('2')} \times ${vc('3')} \times ${vc('3')}`} size={84} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const splits: Record<string, string> = {
    A: `18 = ${tc('2')} \\times ${vc('9')}`, B: `24 = ${tc('8')} \\times ${vc('3')}`, D: `48 = ${tc('16')} \\times ${vc('3')}`, E: `54 = ${tc('2')} \\times ${vc('27')}`,
  };
  const defs: [string, string, string, string, number, number, number][] = [
    ['A', '18', '3 \\times 13 = 39', 'too small', 100, 170, 1],
    ['B', '24', '15 \\times 4 = 60', 'too small', 980, 170, 2],
    ['D', '48', '31 \\times 4 = 124', 'too big', 100, 490, 3],
    ['E', '54', '3 \\times 40 = 120', 'too big', 980, 490, 4],
  ];
  return (
    <>
      <Label x={960} y={380} size={72} weight={900} start={L(0, 0.2)} end={L(1)}>Check the sum every time</Label>
      {defs.map(([ch, n, eq, note, x, y, li]) => (
        <div key={ch}>
          <Card x={x} y={y} w={840} h={290} start={L(li, 0.02)} />
          <Chip x={x + 40} y={y + 25} start={L(li, 0.05)} color={RED} size={48}>{ch}: {n}</Chip>
          <Eq x={x + 40} y={y + 120} start={L(li, 0.5)} tex={T`${eq.replace(/= (\d+)$/, `= ${rc('$1')}`)}`} size={64} />
          <Eq x={x + 460} y={y + 28} start={L(li, 0.3)} tex={T`${splits[ch]}`} size={48} />
          <Label x={x + 40} y={y + 220} center={false} size={44} color={RED} start={L(li, 0.75)}>{note}</Label>
        </div>
      ))}
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={TEAL} size={56}>Your turn!</Chip>
    <Pill x={400} y={340} size={80} start={at(scene, 0, 0.35)}>only 2s and 3s</Pill>
    <Pill x={400} y={520} size={80} start={at(scene, 0, 0.65)}>divisors add to 195</Pill>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={TEAL} size={50}>Your turn!</Chip>
    <Pill x={60} y={330} size={64} start={0}>only 2s and 3s</Pill>
    <Pill x={60} y={500} size={64} start={0}>divisors add to 195</Pill>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const end = lineEnd(scene, 5);
  const pairs = ['1 × 195', '3 × 65', '5 × 39', '13 × 15'];
  return (
    <>
      <Win from={0} to={L(1)}>
        {pairs.map((p, i) => <Chip key={p} x={110 + i * 440} y={330} start={L(0, 0.2 + i * 0.17)} color={AMB} soft size={54}>{p}</Chip>)}
      </Win>
      <Win from={L(1)} to={L(2)}>
        <Chip x={60} y={230} start={L(1, 0.05)} color={TEAL} size={44}>twos</Chip>
        <Tile x={380} y={210} w={200} text="127" color={TEAL} start={L(1, 0.1)} />
        <Chip x={720} y={222} start={L(1, 0.3)} color={RED} soft size={50}>195 ✗</Chip>
        <Tile x={1120} y={210} w={200} text="255" color={TEAL} start={L(1, 0.2)} />
        <Chip x={60} y={470} start={L(1, 0.45)} color={VIO} size={44}>threes</Chip>
        <Tile x={380} y={450} w={200} text="121" color={VIO} start={L(1, 0.5)} />
        <Chip x={720} y={462} start={L(1, 0.7)} color={RED} soft size={50}>195 ✗</Chip>
        <Tile x={1120} y={450} w={200} text="364" color={VIO} start={L(1, 0.6)} />
      </Win>
      <Win from={L(2)} to={L(3)}>
        <Tile x={600} y={290} w={240} h={140} text="15" size={84} color={TEAL} start={L(2, 0.35)} hot={L(2, 0.4)} />
        <Label x={960} y={320} size={90} weight={900} color={C.muted} start={L(2, 0.5)}>×</Label>
        <Tile x={1080} y={290} w={240} h={140} text="13" size={84} color={VIO} start={L(2, 0.55)} hot={L(2, 0.65)} />
        <Label x={720} y={450} size={44} color={TEAL} start={L(2, 0.4)}>twos total</Label>
        <Label x={1200} y={450} size={44} color={VIO} start={L(2, 0.7)}>threes total</Label>
      </Win>
      <Win from={L(3)} to={INF}>
        <Eq x={200} y={190} start={L(3, 0.1)} tex={T`${tc('15 = 1 + 2 + 4 + 8')} \;\to\; ${tc('8')}`} size={64} />
        <Eq x={200} y={340} start={L(3, 0.6)} tex={T`${vc('13 = 1 + 3 + 9')} \;\to\; ${vc('9')}`} size={64} />
      </Win>
      <Eq x={760} y={560} center start={L(4, 0.5)} end={L(5)} tex={T`${tc('8')} \times ${vc('9')} = ?`} size={96} />
      <Eq x={760} y={560} center start={L(5)} tex={T`${tc('8')} \times ${vc('9')} = 72`} size={96} />
      {f >= end && <Confetti x={1560} y={600} start={end} seed={9} />}
      <Badge x={1560} y={600} value="72" start={L(5, 0.1)} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Eq x={960} y={230} center start={at(scene, 0, 0.3)} end={L2} tex={T`\text{divisor sum} = ${tc('\\text{twos total}')} \times ${vc('\\text{threes total}')}`} size={64} />
      <Label x={960} y={400} start={at(scene, 0, 0.7)} end={L2} size={54} weight={800} color={C.muted}>for numbers built from 2s and 3s</Label>
      <Chip x={960} y={260} center start={L2 + 6} end={L3 + 400} color={AMB} soft size={64}>split the sum</Chip>
      <Chip x={960} y={420} center start={at(scene, 1, 0.55)} end={L3 + 400} color={VIO} soft size={64}>match each factor</Chip>
      <SignOff start={at(scene, 2, 0.6)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-grid': Grid12,
  'sol1-match': Match,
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

// YouTube thumbnail (`<slug>-thumb`): "?" divisor tiles, chips 2 and 3, sum = 91. No grid, no factor pair, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who', <span key="u" style={{ color: RED }}>am I?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36 }}>
      <div style={{ display: 'flex', gap: 14 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 170, height: 170, boxSizing: 'border-box', borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, background: NEU, color: C.ink, border: '6px solid #cfd4e2' }}>?</div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 24 }}>
        <div style={{ width: 120, height: 120, borderRadius: '50%', background: TEAL, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</div>
        <div style={{ width: 120, height: 120, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>3</div>
      </div>
      <div style={{ background: AMB, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 80, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg)', whiteSpace: 'nowrap' }}>sum = 91</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
