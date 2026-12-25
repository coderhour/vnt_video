import { Audio, Sequence, staticFile, useCurrentFrame, interpolate } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-flip-divisors-of-sixty';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const BLU = C.blue;
const RED = C.red;
const MET = '#8d9ab3';

// ---------- building blocks ----------
const EqSplit: React.FC<{ x: number; y: number; parts: [string, number][]; size?: number; center?: boolean; color?: string; lastColor?: string }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1]) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})` }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 88, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;

/** A card that flips (scaleX through 0) from face `a` to face `b` at frame `at`. */
const FlipCard: React.FC<{ x: number; y: number; w: number; h: number; a: string; b: string; flipAt: number; start?: number; fs?: number; colA?: string; colB?: string; rot?: number; still?: boolean }> = ({
  x, y, w, h, a, b, flipAt, start = 0, fs = 80, colA = MET, colB = GRN, rot = 0, still = false,
}) => {
  const f = useCurrentFrame();
  if (!still && f < start) return null;
  const t = still ? 1 : interpolate(f, [flipAt, flipAt + 16], [0, 1], clamp);
  const back = t >= 0.5;
  const sx = Math.abs(Math.cos(Math.PI * t));
  const col = back ? colB : colA;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `8px solid ${col}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink,
      opacity: still ? 1 : ease(f, start, 6), transform: `rotate(${rot}deg) scaleX(${sx})`, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>
      {back ? b : a}
    </div>
  );
};

const NumCard: React.FC<{ x: number; y: number; w?: number; h?: number; num: string; fs?: number; color?: string; start?: number; still?: boolean; rot?: number }> = ({
  x, y, w = 190, h = 150, num, fs = 90, color = GRN, start = 0, still = false, rot = 0,
}) => {
  const f = useCurrentFrame();
  if (!still && f < start) return null;
  const sc = still ? 1 : Math.min(1.06, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `8px solid ${color}`, borderRadius: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900, color: C.ink,
      opacity: still ? 1 : ease(f, start, 6), transform: `rotate(${rot}deg) scale(${sc})`, boxShadow: '0 6px 18px rgba(30,40,80,0.12)' }}>{num}</div>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; n?: string }> = ({ x = 60, y = 150, w, sz, m1 = INF, n = '60' }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      What is the sum of the reciprocals of {mk(m1, `all the positive divisors of ${n}`)}? (The reciprocal of n is <Tex tex={T`\dfrac{1}{n}`} size={sz} />.)
    </div>
  );
};
const CHOICES = [T`\dfrac{9}{5}`, T`\dfrac{12}{5}`, T`\dfrac{167}{60}`, T`\dfrac{14}{5}`, T`\dfrac{17}{5}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * interpolate(f, [pulses[i], pulses[i] + 26], [0, 1], clamp));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, fontSize: size * 0.8 }}>{'ABCDE'[i]}</span> <Tex tex={c} size={size} />{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the divisor row (key visual) ----------
const DIV = [1, 2, 3, 4, 5, 6, 10, 12, 15, 20, 30, 60];
const PITCH = 1520 / 12;
const cx = (i: number) => 200 + i * PITCH + 60; // cell centre
const ROW_Y = 330;

const Cell: React.FC<{ i: number; start: number; y?: number; color?: string; dead?: number; drop?: number }> = ({ i, start, y = ROW_Y, color = GRN, dead = INF, drop = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const d = ease(f, drop, 16);
  const dark = f >= dead;
  return (
    <div style={{ position: 'absolute', left: cx(i) - 60, top: y + d * 120, width: 120, height: 110, boxSizing: 'border-box', background: dark ? '#cfd3dc' : '#fff', border: `7px solid ${dark || d > 0 ? RED : color}`, borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 62, fontWeight: 900, color: dark ? '#7b8294' : C.ink,
      opacity: ease(f, start, 8) * (1 - d * 0.8), transform: `scale(${Math.min(1.06, pop(f, start))})`, boxShadow: '0 4px 12px rgba(30,40,80,0.10)' }}>
      {DIV[i]}
    </div>
  );
};

/** top / bar / bottom, centred on x. `top` fades in at `topAt`. */
const Slot: React.FC<{ x: number; y: number; top: number; bottom: string; topAt: number; botAt: number; color?: string }> = ({ x, y, top, bottom, topAt, botAt, color = VIO }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x - 55, top: y, width: 110, textAlign: 'center', fontWeight: 900, fontSize: 60, lineHeight: '66px' }}>
      <div style={{ height: 66, color, opacity: ease(f, topAt, 10), transform: `translateY(${(1 - ease(f, topAt, 10)) * 12}px)` }}>{top}</div>
      <div style={{ height: 6, borderRadius: 3, background: C.ink, width: 100 * ease(f, botAt, 8), margin: '2px auto 6px' }} />
      <div style={{ height: 66, opacity: ease(f, botAt, 10) }}>{bottom}</div>
    </div>
  );
};

const Arc: React.FC<{ i: number; j: number; start: number; color?: string; y?: number }> = ({ i, j, start, color = VIO, y = ROW_Y - 8 }) => {
  const f = useCurrentFrame();
  const x1 = cx(i), x2 = cx(j), top = y - Math.abs(x2 - x1) * 0.28;
  const len = 1400;
  return (
    <svg width={1920} height={860} style={{ position: 'absolute', left: 0, top: 0 }}>
      <path d={`M ${x1} ${y} Q ${(x1 + x2) / 2} ${top} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - ease(f, start, 22))} opacity={f >= start ? 1 : 0} />
    </svg>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const fl = at(scene, 0, 0.35);
  return (
    <>
      <NumCard x={250} y={250} w={400} h={310} num="60" fs={200} start={0} />
      <Label x={450} y={600} start={10} size={56} color={GRN}>its divisors</Label>
      {[0, 1, 2].map((k) => (
        <FlipCard key={k} x={850 + k * 330} y={310} w={260} h={190} a="" b="1/?" flipAt={fl + k * 14} start={10 + k * 8} fs={100} />
      ))}
      <Chip x={1230} y={620} center start={at(scene, 0, 0.75)} color={VIO} size={64}>add them up!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((k) => at(scene, 3, 0.1 + k * 0.17));
  return (
    <>
      <NumCard x={90} y={200} w={190} h={150} num="60" start={0} />
      <QCard x={330} y={180} w={1530} sz={50} m1={at(scene, 2, 0.35)} />
      <ChoiceRow x={120} y={560} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  return (
    <>
      <Win from={0} to={L2}>
        <NumCard x={480} y={300} w={300} h={230} num="4" fs={150} start={4} />
        <FlipCard x={1140} y={300} w={300} h={230} a="" b="1/4" flipAt={at(scene, 0, 0.55)} start={4} fs={120} />
        <Label x={960} y={380} start={at(scene, 0, 0.5)} size={110} color={MET} weight={900}>→</Label>
        <Label x={960} y={600} start={at(scene, 0, 0.7)} size={56} color={GRN}>flip it upside down</Label>
      </Win>
      <Win from={L2}>
        <Label x={960} y={190} start={L2 + 4} size={72} weight={900}>every divisor of 60</Label>
        <Chip x={560} y={380} center start={at(scene, 1, 0.32)} color={OK} soft size={60}>1 counts</Chip>
        <Chip x={1330} y={380} center start={at(scene, 1, 0.42)} color={OK} soft size={60}>60 counts</Chip>
        <Chip x={640} y={600} center start={at(scene, 1, 0.62)} color={VIO} size={72}>flip</Chip>
        <Label x={960} y={600} start={at(scene, 1, 0.74)} size={72} color={MET} weight={900}>then</Label>
        <Chip x={1280} y={600} center start={at(scene, 1, 0.82)} color={GRN} size={72}>add</Chip>
      </Win>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={470} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const PAIRS: [number, number][] = [[1, 60], [2, 30], [3, 20], [4, 15], [5, 12], [6, 10]];
const PairRow: React.FC<{ y: number; a: number; b: number; start: number }> = ({ y, a, b, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: 560, top: y, width: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 40, fontSize: 70, fontWeight: 900, ...fadeUp(f, start, 10) }}>
      <div style={{ width: 150, textAlign: 'right', color: GRN }}>{a}</div>
      <div style={{ color: MET, fontSize: 56 }}>×</div>
      <div style={{ width: 150, color: VIO }}>{b}</div>
    </div>
  );
};
const List: SceneComponent = ({ scene }) => {
  return (
    <>
      <Label x={750} y={170} start={4} size={52} color={GRN}>small divisor</Label>
      <Label x={1170} y={170} start={4} size={52} color={VIO}>its partner</Label>
      {PAIRS.map(([a, b], i) => (
        <PairRow key={a} y={250 + i * 90} a={a} b={b} start={i < 3 ? at(scene, 1, 0.1 + i * 0.28) : at(scene, 2, 0.1 + (i - 3) * 0.28)} />
      ))}
      {[7, 8, 9].map((n, i) => (
        <Label key={n} x={160} y={300 + i * 100} center={false} start={at(scene, 3, 0.05 + i * 0.12)} size={68} color={RED} weight={900}>{n} ✗</Label>
      ))}
      <Chip x={1400} y={470} start={at(scene, 3, 0.7)} color={GRN} size={64}>12 divisors</Chip>
    </>
  );
};

const Flip: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L5 = at(scene, 4);
  const SY = 590;
  const tops = DIV.map((_, i) => 60 / DIV[i]);
  const topAt = (i: number) => (i === 1 ? at(scene, 1, 0.3) : i === 2 ? at(scene, 1, 0.75) : i === 10 ? at(scene, 3, 0.55) : L5 + 6 + (11 - i) * 5);
  const lab: [number, number][] = [[1, at(scene, 1, 0.1)], [2, at(scene, 1, 0.55)], [10, at(scene, 3, 0.3)]];
  return (
    <>
      {DIV.map((_, i) => <Cell key={i} i={i} start={4 + i * 3} />)}
      {DIV.map((_, i) => <Slot key={i} x={cx(i)} y={SY} top={tops[i]} bottom="60" topAt={topAt(i)} botAt={at(scene, 0, 0.45) + i * 4} />)}
      {lab.map(([i, s]) => (
        <Label key={i} x={cx(i)} y={450} start={s} size={52} color={GRN}>{`1/${DIV[i]}`}</Label>
      ))}
      {lab.map(([i, s]) => (
        <Label key={`e${i}`} x={cx(i)} y={512} start={s + 6} size={52} color={MET}>=</Label>
      ))}
      <Arc i={1} j={10} start={L3 + 6} />
      <Arc i={2} j={9} start={L3 + 26} color={AMB} />
      <Label x={cx(5.5)} y={78} start={L3 + 40} size={48} color={VIO}>partners!</Label>
    </>
  );
};

const PS: [number, number][] = [[1, 60], [2, 30], [3, 20], [4, 15], [5, 12], [6, 10]];
const Add: SceneComponent = ({ scene }) => {
  const L4 = at(scene, 3), L5 = at(scene, 4);
  const end = endOf(scene, 3);
  return (
    <>
      {PS.map(([a, b], i) => (
        <div key={a}>
          <EqSplit x={100} y={180 + i * 108} size={62} parts={[[`${a} + ${b} =`, at(scene, 0, 0.04 + i * 0.03)], [`${a + b}`, at(scene, 0, 0.2 + i * 0.12)]]} lastColor={VIO} />
        </div>
      ))}
      <Label x={1130} y={190} start={at(scene, 1, 0.45)} size={44} color={MET}>all the tops</Label>
      <NumCard x={980} y={250} w={320} h={190} num="168" fs={130} start={at(scene, 1, 0.55)} color={VIO} />
      <EqSplit x={700} y={520} size={74} parts={[[T`\dfrac{168}{60}`, at(scene, 2, 0.35)], [T`= \dfrac{168 \div 12}{60 \div 12}`, at(scene, 2, 0.62)], [T`= \dfrac{14}{5}`, at(scene, 3, 0.5)]]} lastColor={OK} />
      <Win from={L4} to={INF}>
        <Confetti x={1700} y={740} start={end} seed={11} />
        <Badge x={1700} y={740} value="14/5" start={end} />
      </Win>
      <Chip x={700} y={770} start={L5 + 8} color={OK} size={64}>D 14/5 ✓</Chip>
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const PR: [string, number, string][] = [['2', 480, VIO], ['2', 660, VIO], ['3', 860, AMB], ['5', 1060, BLU]];
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5), L7 = at(scene, 6), L8 = at(scene, 7);
  const lit = f >= L5 && f < L6;
  const br: [string, string, number, number][] = [
    [T`\left(1+\dfrac12+\dfrac14\right)=\dfrac74`, T`\left(1+\dfrac12+\textcolor{#ef4343}{\dfrac14}\right)=\dfrac74`, 90, L3 + 8],
    [T`\left(1+\dfrac13\right)=\dfrac43`, T`\left(1+\textcolor{#ef4343}{\dfrac13}\right)=\dfrac43`, 820, at(scene, 3, 0.05)],
    [T`\left(1+\dfrac15\right)=\dfrac65`, T`\left(\textcolor{#ef4343}{1}+\dfrac15\right)=\dfrac65`, 1350, at(scene, 3, 0.5)],
  ];
  return (
    <>
      <Label x={100} y={170} center={false} start={6} size={80} weight={900}>60 =</Label>
      {PR.map(([p, x, col], i) => (
        <Label key={i} x={x} y={170} start={at(scene, 0, 0.35 + i * 0.15)} size={84} color={col} weight={900}>{p}</Label>
      ))}
      {[0, 1, 2].map((i) => <Label key={`x${i}`} x={[570, 760, 960][i]} y={176} start={at(scene, 0, 0.4 + i * 0.15)} size={64} color={MET}>×</Label>)}
      <Chip x={480} y={280} center start={at(scene, 1, 0.3)} color={VIO} soft size={48}>0, 1 or 2 twos</Chip>
      <Chip x={880} y={280} center start={at(scene, 1, 0.55)} color={AMB} soft size={48}>3: in or out</Chip>
      <Chip x={1260} y={280} center start={at(scene, 1, 0.8)} color={BLU} soft size={48}>5: in or out</Chip>
      {br.map(([a, b, x, s], i) => (
        <EqSplit key={i} x={x} y={455} size={58} parts={[[lit ? b : a, s]]} />
      ))}
      <Win from={L5} to={L6}>
        <EqSplit x={100} y={655} size={66} parts={[[T`\dfrac14 \cdot \dfrac13 \cdot 1`, L5 + 40], [T`= \dfrac{1}{12}`, at(scene, 4, 0.7)]]} />
        <Label x={1160} y={690} center={false} start={at(scene, 4, 0.75)} size={48} color={MET}>one term from each bracket</Label>
      </Win>
      <Win from={L6} to={L7}>
        <EqSplit x={100} y={655} size={72} parts={[[T`\dfrac{7}{\textcolor{#ef4343}{\cancel{4}}} \times \dfrac{\textcolor{#ef4343}{\cancel{4}}}{3}`, L6 + 6], [T`= \dfrac{7}{3}`, at(scene, 5, 0.7)]]} />
      </Win>
      <Win from={L7} to={INF}>
        <EqSplit x={100} y={655} size={72} parts={[[T`\dfrac{7}{3} \times \dfrac{6}{5}`, L7 + 4], [T`= \dfrac{42}{15}`, at(scene, 6, 0.35)], [T`= \dfrac{42 \div 3}{15 \div 3}`, at(scene, 6, 0.55)], [T`= \dfrac{14}{5}`, at(scene, 6, 0.8)]]} lastColor={OK} />
      </Win>
      <Chip x={1560} y={690} center start={L8 + 6} color={GRN} soft size={52}>Too many to list?</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4].map((i) => at(scene, i));
  const row = (win: [number, number], opts: { drop?: number; dropAt?: number; dead?: number[]; deadAt?: number }) => (
    <Win from={win[0]} to={win[1]}>
      {DIV.map((_, i) => (
        <Cell key={i} i={i} start={win[0] + 2 + i} drop={opts.drop === i ? opts.dropAt : INF} dead={opts.dead?.includes(i) ? opts.deadAt : INF} />
      ))}
    </Win>
  );
  return (
    <>
      <Win from={L[0]} to={L[1]}>
        <Chip x={100} y={170} start={L[0] + 4} color={RED} soft size={60}>C 167/60 ✗</Chip>
      </Win>
      {row([L[0], L[1]], { drop: 11, dropAt: at(scene, 0, 0.45) })}
      <Label x={cx(11) - 80} y={640} start={at(scene, 0, 0.5)} end={L[1]} size={56} color={RED}>1/60 left out</Label>
      <Win from={L[1]} to={L[2]}>
        <Chip x={100} y={170} start={L[1] + 4} color={RED} soft size={60}>A 9/5 ✗</Chip>
        <EqSplit x={960} y={600} center size={72} parts={[[T`\dfrac{1}{1} = 1 = \dfrac{5}{5}`, at(scene, 1, 0.55)]]} color={RED} />
      </Win>
      {row([L[1], L[2]], { drop: 0, dropAt: at(scene, 1, 0.45) })}
      <Win from={L[2]} to={L[3]}>
        <Chip x={100} y={170} start={L[2] + 4} color={RED} soft size={60}>B 12/5 ✗</Chip>
        <EqSplit x={960} y={400} center size={92} parts={[[T`60 = 2 \times \textcolor{#ef4343}{\cancel{2}} \times 3 \times 5`, L[2] + 10]]} />
        <Label x={960} y={600} start={at(scene, 2, 0.6)} size={52} color={RED}>only a single 2</Label>
      </Win>
      {row([L[3], L[4]], { dead: [3, 7, 9, 11], deadAt: at(scene, 3, 0.35) })}
      <Win from={L[3]} to={L[4]}>
        <Chip x={100} y={170} start={L[3] + 4} color={RED} soft size={60}>B 12/5 ✗</Chip>
        <Label x={960} y={600} start={at(scene, 3, 0.4)} size={60} color={RED}>4, 12, 20 and 60 go missing</Label>
      </Win>
      <Win from={L[4]} to={INF}>
        <Chip x={100} y={170} start={L[4] + 4} color={RED} soft size={60}>E 17/5 ✗</Chip>
        <EqSplit x={420} y={320} size={96} parts={[[T`\dfrac{17}{5} = \dfrac{204}{60}`, at(scene, 4, 0.2)]]} color={RED} />
        <EqSplit x={420} y={560} size={96} parts={[[T`12 \text{ tops reach } \dfrac{168}{60}`, at(scene, 4, 0.62)]]} />
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <NumCard x={760} y={560} w={400} h={230} num="40" fs={150} start={at(scene, 0, 0.6)} />
    <QCard n="40" w={1800} sz={56} y={290} m1={at(scene, 0, 0.7)} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard n="40" w={1240} sz={48} y={260} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const D40 = [1, 2, 4, 5, 8, 10, 20, 40];
const VarAnswer: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const end = endOf(scene, 3);
  const px = (i: number) => 280 + i * 190;
  return (
    <>
      <Win from={0} to={L2}>
        {[[1, 40], [2, 20], [4, 10], [5, 8]].map(([a, b], i) => (
          <PairRow key={a} y={220 + i * 110} a={a} b={b} start={at(scene, 0, 0.45 + i * 0.12)} />
        ))}
      </Win>
      <Win from={L2} to={L3}>
        {D40.map((_, i) => (
          <Slot key={i} x={px(i)} y={230} top={40 / D40[i]} bottom="40" topAt={L2 + 6 + i * 6} botAt={L2 + 4} />
        ))}
        <EqSplit x={960} y={520} center size={64} parts={[[T`40+20+10+8+5+4+2+1`, at(scene, 1, 0.4)], [T`= 90`, at(scene, 1, 0.85)]]} />
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={100} y={260} size={92} parts={[[T`\dfrac{90}{40}`, L3 + 6], [T`= \dfrac{90 \div 10}{40 \div 10}`, at(scene, 2, 0.5)], [T`= \dfrac{9}{4}`, L4 + 14]]} lastColor={OK} />
        <Confetti x={1560} y={650} start={end} seed={5} />
        <Badge x={1560} y={650} value="9/4" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Win from={0} to={L2}>
        <EqSplit x={960} y={250} center size={70} parts={[[T`\text{sum of } \dfrac{1}{\text{divisor}} = \dfrac{\text{sum of the divisors}}{\text{the number}}`, 8]]} />
      </Win>
      <Win from={L2} to={L3}>
        <NumCard x={560} y={330} w={180} h={150} num="2" start={L2 + 4} color={GRN} />
        <NumCard x={1180} y={330} w={200} h={150} num="30" start={L2 + 10} color={VIO} />
        <svg width={1920} height={860} style={{ position: 'absolute', left: 0, top: 0 }}>
          <path d="M 650 322 Q 960 150 1280 322" fill="none" stroke={VIO} strokeWidth={8} strokeLinecap="round" strokeDasharray={1000} strokeDashoffset={1000 * (1 - ease(f, L2 + 14, 24))} />
        </svg>
        <EqSplit x={960} y={590} center size={90} parts={[[T`\dfrac{1}{2} = \dfrac{30}{60}`, at(scene, 1, 0.5)]]} />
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
  'sol1-list': List,
  'sol1-flip': Flip,
  'sol1-add': Add,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: import('../../lib/Explainer').Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): tiles 1/1, 1/2, 1/3 tumbling out of a big 60. No sum, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Upside', <span key="t" style={{ color: RED }}>Down?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <NumCard x={20} y={160} w={330} h={260} num="60" fs={180} still />
      <NumCard x={370} y={0} w={200} h={150} num="1/1" fs={84} rot={10} still color={VIO} />
      <NumCard x={440} y={170} w={200} h={150} num="1/2" fs={84} rot={-8} still color={VIO} />
      <NumCard x={400} y={340} w={200} h={150} num="1/3" fs={84} rot={7} still color={VIO} />
      <div style={{ position: 'absolute', left: 150, top: 440, fontSize: 110, fontWeight: 900, color: MET }}>…</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
