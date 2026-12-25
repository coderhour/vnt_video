import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-erase-middle-nine-times';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const a_ = vc('a');
const b_ = vc('b');
const c_ = vc('c');

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({ x, y, start, end = INF, tex, size = 60, color = C.ink, center = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string, number];
/** Several KaTeX parts on one baseline, each fading in at its own frame. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({ x, y, parts, size = 60, color = C.ink, lastColor, end = INF }) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
          <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} />
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, color, size = 50, center = false, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '4px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({ x, y, start, end = INF, size = 48, color = C.ink, center = true, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pop(f, start)})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>{value}</div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);

const Num: React.FC<{ x: number; y: number; start: number; color?: string; end?: number; strike?: boolean; children: React.ReactNode }> = ({ x, y, start, color = OK, end = INF, strike = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, height: 66, boxSizing: 'border-box', padding: '0 18px', display: 'flex', alignItems: 'center', background: '#fff', border: `4px solid ${color}`, borderRadius: 16, color, fontSize: 52, fontWeight: 900, textDecoration: strike ? 'line-through' : 'none', transform: `scale(${Math.min(1.1, pop(f, start))})`, opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; color?: string; children: React.ReactNode }> = ({ x, y, start, color = OK, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: 66, height: 66, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, transform: `scale(${Math.min(1.12, pop(f, start))})` }}>{children}</div>;
};

// ---------- digit tiles and the eraser ----------
const Tile: React.FC<{ x: number; y: number; ch: string; s?: number; border?: string; op?: number; color?: string; start?: number }> = ({ x, y, ch, s = 150, border = VIO, op = 1, color = C.ink, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', background: '#fff', border: `6px solid ${border}`, borderRadius: s * 0.16, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.68, fontWeight: 900, color, boxShadow: '0 6px 20px rgba(30,40,80,0.10)', opacity: op * ease(f, start, 10), transform: `translateY(${(1 - ease(f, start, 12)) * 14}px)` }}>{ch}</div>
  );
};
const Eraser: React.FC<{ cx: number; cy: number; start: number; dur?: number }> = ({ cx, cy, start, dur = 36 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= start + dur) return null;
  const p = (f - start) / dur;
  const o = Math.min(1, p * 6) * Math.min(1, (1 - p) * 6);
  const dx = Math.sin(p * Math.PI * 5) * 34 + (1 - Math.min(1, p * 4)) * 160;
  return (
    <div style={{ position: 'absolute', left: cx - 100 + dx, top: cy - 45, width: 200, height: 90, opacity: o, transform: 'rotate(-8deg)', borderRadius: 18, overflow: 'hidden', boxShadow: '0 8px 22px rgba(30,40,80,0.25)', display: 'flex' }}>
      <div style={{ flex: 1, background: '#ff9db1' }} />
      <div style={{ width: 70, background: '#4a6cf7' }} />
    </div>
  );
};

/** A row of digit tiles where `gone` fades and the rest slide together. n = digits, slot centres at cx. */
const Erase3: React.FC<{ cx: number; y: number; ch: [string, string, string]; s: number; erase: number; slide?: number; eraser?: boolean; colors?: [string, string, string]; start?: number }> = ({ cx, y, ch, s, erase, slide, eraser = true, colors = [VIO, RED, VIO], start = 0 }) => {
  const f = useCurrentFrame();
  const gap = s + 24;
  const k = ease(f, slide ?? erase + 22, 18);
  const X = (c: number) => c - s / 2;
  return (
    <>
      <Tile x={X(cx - gap + (gap / 2) * k)} y={y} ch={ch[0]} s={s} border={colors[0]} start={start} />
      <Tile x={X(cx)} y={y} ch={ch[1]} s={s} border={colors[1]} start={start} op={1 - ease(f, erase + 8, 10)} />
      <Tile x={X(cx + gap - (gap / 2) * k)} y={y} ch={ch[2]} s={s} border={colors[2]} start={start} />
      {eraser && <Eraser cx={cx} cy={y + s / 2} start={erase - 4} />}
    </>
  );
};

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; variant?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, variant = false }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {variant ? (
        <>How many three-digit numbers are 11 times the number left after erasing the middle digit?</>
      ) : (
        <>Erasing the middle digit of 135 leaves 15, and 135 = 9 × 15. How many {mk(m1, 'three-digit numbers')}, including 135, are 9 times the number left after erasing the middle digit?</>
      )}
    </div>
  );
};
const CHOICES = ['1', '3', '4', '5', '9'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 26, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : MET, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const er = at(scene, 0, 0.3);
  return (
    <>
      <Erase3 cx={960} y={260} ch={['1', '3', '5']} s={190} erase={er} start={-20} />
      <Label x={960} y={540} start={er + 40} size={96} color={GRN}>15</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const e = at(scene, 1, 0.5);
  const pulses = [0.5, 0.6, 0.7, 0.8, 0.92].map((t) => at(scene, 3, t));
  return (
    <>
      <QCard y={150} w={1800} sz={52} m1={at(scene, 2, 0.1)} />
      <ChoiceRow x={60} y={500} size={56} pulses={pulses} start={4} />
      <Eq x={960} y={680} center start={e} tex={T`135 = 9 \times 15`} size={80} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const er = at(scene, 0, 0.3);
  const L2 = at(scene, 1);
  return (
    <>
      <Erase3 cx={420} y={200} ch={['2', '3', '4']} s={150} erase={er} slide={er + 16} />
      <Label x={420} y={400} start={er + 40} size={64} color={VIO}>24</Label>
      <Eq x={420} y={560} center start={L2} tex={T`9 \times 24 = 216`} size={72} />
      <Eq x={1000} y={230} start={at(scene, 1, 0.55)} tex={T`216 \ne 234`} size={80} color={RED} />
      <Tag x={1480} y={245} start={at(scene, 1, 0.75)} color={RED}>✗</Tag>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={46} y={170} />
    <ChoiceRow x={60} y={560} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: last digit ----------
const SIZE = 110;
const Sol1Last: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1);
  const rows: [number, number, number, number][] = [ // d, line, t, column slot
    [1, 3, 0.12, 0], [2, 3, 0.3, 1], [3, 3, 0.5, 2], [4, 3, 0.7, 3],
    [6, 4, 0.1, 0], [7, 4, 0.35, 1], [8, 4, 0.6, 2], [9, 4, 0.8, 3],
    [5, 5, 0.12, 4], [0, 5, 0.5, 4],
  ];
  return (
    <>
      <Tile x={60} y={180} ch="1" s={SIZE} />
      <Tile x={190} y={180} ch="3" s={SIZE} border={MET} op={0.45} />
      <Tile x={320} y={180} ch="5" s={SIZE} />
      <Tile x={125} y={400} ch="1" s={SIZE} start={at(scene, 0, 0.3)} border={GRN} />
      <Tile x={255} y={400} ch="5" s={SIZE} start={at(scene, 0, 0.3)} border={GRN} />
      <Label x={215} y={540} start={at(scene, 0, 0.45)} color={GRN}>short number</Label>
      {/* L2: matching end digits */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, L1 + 30, 12) }}>
        <line x1={115} y1={295} x2={180} y2={398} stroke={OK} strokeWidth={8} strokeLinecap="round" />
        <line x1={375} y1={295} x2={310} y2={398} stroke={OK} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <Label x={215} y={620} start={L1 + 50} color={OK} size={48}>same ends</Label>
      {/* table: 9 × d */}
      {rows.map(([d, ln, t, slot]) => {
        const s = at(scene, ln, t);
        const n = 9 * d;
        const same = n % 10 === d;
        const col = slot === 4 ? (d === 5 ? 0 : 1) : slot < 4 && d < 5 ? 0 : 1;
        const row = d === 5 ? 4 : d === 0 ? 4 : d < 5 ? d - 1 : d - 6;
        const x = 640 + col * 650;
        const y = 180 + row * 120;
        const last = String(n).slice(-1);
        const head = String(n).slice(0, -1);
        const tex = T`9 \times ${d} = ${head}\textcolor{${same ? '#21c45d' : '#ef4343'}}{${last}}`;
        return (
          <div key={d}>
            <Eq x={x} y={y} start={s} tex={tex} size={64} />
            <Tag x={x + 470} y={y + 4} start={s + 12} color={same ? OK : RED}>{same ? '✓' : '✗'}</Tag>
          </div>
        );
      })}
      <Chip x={60} y={720} start={at(scene, 5, 0.75)} color={OK} size={52}>last digit: 5 or 0</Chip>
    </>
  );
};

// ---------- solution 1: first digit ----------
const Sol1First: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 3);
  const W = (i: number, t = 0) => at(scene, i, t);
  const mid = at(scene, 8, 0.1);
  return (
    <>
      <Win from={0} to={L3}>
        <Eq x={60} y={170} start={0} tex={T`9k = 10k - k`} size={80} />
        <Label x={900} y={180} center={false} start={W(0, 0.55)} color={VIO}>k = short number</Label>
        <EqSplit x={60} y={320} parts={[[T`k = 20\text{:}\quad`, W(1, 0.25)], [T`200 - 20 = 180`, W(1, 0.4)]]} size={68} />
        <Chip x={1120} y={316} start={W(1, 0.7)} color={RED} soft size={52}>below 200 ✗</Chip>
        <Chip x={60} y={470} start={W(2, 0.1)} color={RED} soft size={56}>k ends in 0</Chip>
        <Label x={560} y={475} center={false} start={W(2, 0.35)} color={RED} size={56}>always drops ✗</Label>
      </Win>
      <Win from={L3} to={INF}>
        <Eq x={60} y={150} start={L3} tex={T`150 - 15 = 135`} size={64} />
        <Tag x={720} y={152} start={W(3, 0.7)}>✓</Tag>
        <Eq x={60} y={260} start={W(4, 0.05)} tex={T`250 - 25 = 225`} size={64} />
        <Tag x={720} y={262} start={W(4, 0.55)}>✓</Tag>
        <Eq x={60} y={370} start={W(5, 0.02)} tex={T`9 \times 35 = 315`} size={64} />
        <Tag x={720} y={372} start={W(5, 0.22)}>✓</Tag>
        <Eq x={60} y={480} start={W(5, 0.3)} tex={T`9 \times 45 = 405`} size={64} />
        <Tag x={720} y={482} start={W(5, 0.6)}>✓</Tag>
        <Eq x={60} y={590} start={W(6, 0.02)} tex={T`550 - 55 = 495`} size={64} />
        <Chip x={720} y={587} start={W(6, 0.65)} color={RED} soft size={52}>below 500 ✗</Chip>
        <Eq x={60} y={705} start={W(7, 0.02)} tex={T`65,\ 75,\ 85,\ 95`} size={64} color={MET} />
        <Chip x={720} y={702} start={W(7, 0.3)} color={RED} soft size={52}>take away over 50 ✗</Chip>
        <Num x={835} y={152} start={W(3, 0.6)}>135</Num>
        <Num x={835} y={262} start={W(4, 0.55)}>225</Num>
        <Num x={835} y={372} start={W(5, 0.25)}>315</Num>
        <Num x={835} y={482} start={W(5, 0.58)}>405</Num>
        <Badge x={1640} y={560} value="4" start={mid} />
        <Confetti x={1640} y={560} start={mid} seed={4} />
      </Win>
      <ChoiceRow x={1000} y={142} size={48} start={mid} greenAt={mid} />
      <Chime start={at(scene, 8, 0.95)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const W = (i: number, t = 0) => at(scene, i, t);
  const L4 = at(scene, 3);
  return (
    <>
      <Win from={0} to={L4}>
        <Tile x={60} y={150} ch="a" s={SIZE} color={VIO} start={W(0, 0.35)} />
        <Tile x={190} y={150} ch="b" s={SIZE} color={VIO} start={W(0, 0.45)} />
        <Tile x={320} y={150} ch="c" s={SIZE} color={VIO} start={W(0, 0.55)} />
        <Chip x={520} y={170} start={W(0, 0.1)} color={OK} size={52}>Choice C ✓</Chip>
        <EqSplit x={60} y={300} parts={[[T`\text{long}\ =\ 100${a_} + 10${b_} + ${c_}`, W(1, 0.1)]]} size={60} />
        <EqSplit x={60} y={400} parts={[[T`\text{short}\ =\ 10${a_} + ${c_}`, W(1, 0.6)]]} size={60} />
        <EqSplit x={60} y={500} parts={[[T`9 \times \text{short} =\ 90${a_} + 9${c_}`, W(2, 0.1)]]} size={60} />
        <EqSplit x={60} y={610} parts={[[T`90${a_} + 9${c_}`, W(2, 0.6)], [T`=`, W(2, 0.7)], [T`100${a_} + 10${b_} + ${c_}`, W(2, 0.75)]]} size={60} />
      </Win>
      <Win from={L4} to={INF}>
        <Eq x={60} y={150} start={L4} tex={T`90${a_} + 9${c_} = 100${a_} + 10${b_} + ${c_}`} size={60} />
        <Eq x={1000} y={150} start={W(3, 0.1)} end={W(4)} tex={T`-90${a_},\ -${c_}\ \text{ on both sides}`} size={60} color={RED} />
        <EqSplit x={60} y={245} parts={[[T`10${a_} + 10${b_} = 8${c_}`, W(3, 0.35)]]} size={60} />
        <EqSplit x={60} y={340} parts={[[T`5${a_} + 5${b_} = 4${c_}`, W(3, 0.75)]]} size={60} />
        <EqSplit x={60} y={450} parts={[[T`${c_} = 0 \Rightarrow ${a_} = 0`, W(4, 0.4)]]} size={60} color={RED} />
        <Tag x={640} y={460} start={W(4, 0.55)} color={RED}>✗</Tag>
        <EqSplit x={60} y={545} parts={[[T`${c_} = 5`, W(4, 0.85)]]} size={60} lastColor={OK} />
        <EqSplit x={60} y={660} parts={[[T`${a_} + ${b_} = 4`, W(5, 0.05)]]} size={64} lastColor={OK} />
        {[[1, 3, 135], [2, 2, 225], [3, 1, 315], [4, 0, 405]].map(([a, b, n], i) => (
          <Eq key={n} x={1000} y={160 + i * 110} start={W(5, 0.3 + i * 0.12)} tex={T`${a_} = ${a},\ ${b_} = ${b}:\ ${n}`} size={60} color={OK} />
        ))}
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, t = 0) => at(scene, i, t);
  const L = [at(scene, 1), at(scene, 2), at(scene, 4)];
  const hdr = (val: string, s: number, e: number) => <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>;
  const fours = [135, 225, 315, 405];
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {/* B */}
      {hdr('B · 3', W(0, 0.1), L[0])}
      {[135, 225, 315].map((n, i) => <Num key={n} x={150 + i * 200} y={330} start={W(0, 0.3 + i * 0.05)} end={L[0]}>{n}</Num>)}
      <Num x={750} y={330} start={W(0, 0.45)} end={L[0]} color={RED} strike>405</Num>
      <Label x={150} y={450} center={false} start={W(0, 0.55)} end={L[0]} color={RED} size={52}>left out 405</Label>
      <Label x={150} y={560} center={false} start={W(0, 0.8)} end={L[0]} color={OK} size={52}>but a 0 in the middle is fine!</Label>
      {/* A */}
      {hdr('A · 1', W(1, 0.1), L[1])}
      <Num x={150} y={330} start={W(1, 0.55)} end={L[1]}>135</Num>
      <Label x={150} y={450} center={false} start={W(1, 0.7)} end={L[1]} color={RED} size={52}>stopped at 135</Label>
      {/* D */}
      {hdr('D · 5', W(2, 0.05), L[2])}
      {fours.map((n, i) => <Num key={n} x={150 + i * 200} y={310} start={W(2, 0.12)} end={L[2]}>{n}</Num>)}
      <Num x={950} y={310} start={W(2, 0.55)} end={L[2]} color={RED}>495</Num>
      <Eq x={150} y={420} start={W(2, 0.82)} end={L[2]} tex={T`9 \times 55 = 495`} size={64} />
      <Win from={W(3, 0)} to={L[2]}>
        <Erase3 cx={400} y={580} ch={['4', '9', '5']} s={120} erase={W(3, 0.1)} slide={W(3, 0.3)} colors={[VIO, RED, VIO]} />
        <Eq x={720} y={600} start={W(3, 0.55)} tex={T`45 \ne 55`} size={72} color={RED} />
      </Win>
      {/* E */}
      {hdr('E · 9', W(4, 0.05), INF)}
      {[15, 25, 35, 45, 55, 65, 75, 85, 95].map((n, i) => (
        <Num key={n} x={150 + i * 180} y={330} start={W(4, 0.55 + i * 0.045)} color={i < 4 ? OK : RED}>{n}</Num>
      ))}
      <Label x={150} y={470} center={false} start={W(4, 0.4)} color={RED} size={52}>every two-digit number ending in 5</Label>
      {f < 0 && null}
    </>
  );
};
const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const er = at(scene, 0, 0.3);
  return (
    <>
      <Chip x={60} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
      <QCard x={60} y={290} w={1800} sz={54} variant />
      <Erase3 cx={330} y={560} ch={['1', '3', '2']} s={130} erase={er} slide={er + 20} />
      <Label x={330} y={730} start={er + 50} size={56} color={VIO}>12</Label>
      <Eq x={760} y={590} start={at(scene, 0, 0.7)} tex={T`132 = 11 \times 12`} size={76} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <QCard x={60} y={290} w={1240} sz={52} variant />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const W = (i: number, t = 0) => at(scene, i, t);
  const L4 = at(scene, 3);
  const end = at(scene, 5, 0.5);
  const counts = [9, 8, 7, 6, 5, 4, 3, 2, 1];
  const barAt = (a: number) => (a === 1 ? W(3, 0.25) : a === 2 ? W(3, 0.8) : W(4, 0.12 + (a - 3) * 0.075));
  return (
    <>
      <Win from={0} to={L4}>
        <EqSplit x={60} y={190} parts={[[T`11 \times (10${a_} + ${c_}) = 110${a_} + 11${c_}`, W(0, 0.15)]]} size={60} />
        <EqSplit x={60} y={310} parts={[[T`110${a_} + 11${c_} = 100${a_} + 10${b_} + ${c_}`, W(1, 0.2)]]} size={60} />
        <EqSplit x={60} y={430} parts={[[T`10${b_} = 10${a_} + 10${c_}`, W(1, 0.7)]]} size={60} />
        <EqSplit x={60} y={560} parts={[[T`${b_} = ${a_} + ${c_}`, W(2, 0.2)]]} size={72} lastColor={OK} />
        <EqSplit x={60} y={690} parts={[[T`${a_} + ${c_} \le 9`, W(2, 0.6)]]} size={64} />
      </Win>
      <Win from={L4} to={INF}>
        {counts.map((n, i) => {
          const s = barAt(i + 1);
          return (
            <div key={i}>
              <Eq x={60} y={150 + i * 66} start={s} tex={T`${a_} = ${i + 1}`} size={48} />
              <BarX x={250} y={158 + i * 66} w={n * 70} start={s} />
              <Label x={250 + n * 70 + 20} y={150 + i * 66} center={false} start={s + 6} color={OK} size={48}>{n}</Label>
            </div>
          );
        })}
        <EqSplit x={1000} y={170} parts={[[T`${a_} = 1:\ ${c_} = 0 \text{ to } 8`, W(3, 0.2)]]} size={52} />
        <EqSplit x={1000} y={260} parts={[[T`${a_} = 2:\ ${c_} = 0 \text{ to } 7`, W(3, 0.75)]]} size={52} />
        <Eq x={1000} y={400} start={W(4, 0.65)} tex={T`9 + 8 + \dots + 1`} size={64} />
        <Badge x={1500} y={680} value="45" start={end} />
        <Confetti x={1500} y={680} start={end} seed={9} />
      </Win>
      <Chime start={at(scene, 5, 0.95)} />
    </>
  );
};
const BarX: React.FC<{ x: number; y: number; w: number; start: number }> = ({ x, y, w, start }) => {
  const f = useCurrentFrame();
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 14), height: 46, borderRadius: 12, background: GRN, opacity: f < start ? 0 : 1 }} />;
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const er = at(scene, 0, 0.45);
  return (
    <>
      <Tile x={600} y={170} ch="a" s={140} color={VIO} />
      <Tile x={790} y={170} ch="b" s={140} color={VIO} border={RED} />
      <Tile x={980} y={170} ch="c" s={140} color={VIO} />
      <Eraser cx={860} cy={240} start={er} />
      <Eq x={600} y={400} start={at(scene, 0, 0.2)} tex={T`100${a_} + 10${b_} + ${c_}`} size={72} />
      <Eq x={600} y={520} start={at(scene, 0, 0.35)} tex={T`10${a_} + ${c_}`} size={72} />
      <SignOff start={at(scene, 1, 0.1)} text="Happy hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-last': Sol1Last,
  'sol1-first': Sol1First,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): tiles 1 3 5 with the eraser on the 3, and the 15 left. No answer, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Rub Out', <span key="u" style={{ color: RED }}>The 3</span>]}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      {['1', '3', '5'].map((d, i) => (
        <div key={d} style={{ position: 'absolute', left: 10 + i * 205, top: 90, width: 180, height: 180, boxSizing: 'border-box', background: '#fff', border: `8px solid ${i === 1 ? RED : VIO}`, borderRadius: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 124, fontWeight: 900, boxShadow: '0 8px 24px rgba(30,40,80,0.12)' }}>{d}</div>
      ))}
      <div style={{ position: 'absolute', left: 195, top: 215, width: 210, height: 90, transform: 'rotate(-10deg)', borderRadius: 20, overflow: 'hidden', display: 'flex', boxShadow: '0 10px 26px rgba(30,40,80,0.3)' }}>
        <div style={{ flex: 1, background: '#ff9db1' }} />
        <div style={{ width: 80, background: '#4a6cf7' }} />
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', fontSize: 150, fontWeight: 900, color: GRN }}>15</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
