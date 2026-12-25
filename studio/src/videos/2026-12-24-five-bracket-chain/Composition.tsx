import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-five-bracket-chain';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const GT = 'rgba(12, 194, 129, 0.16)';
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames;

// ---------- small building blocks ----------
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

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 48, color = C.ink, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: 800, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>;
};

/** KaTeX that changes with time: the last entry whose frame has passed (hidden before the first). */
const Seq: React.FC<{ x: number; y: number; items: [number, string][]; size?: number; color?: string; center?: boolean; end?: number }> = ({ x, y, items, size = 64, color = C.ink, center = false, end = INF }) => {
  const f = useCurrentFrame();
  const cur = [...items].reverse().find(([s]) => f >= s);
  if (!cur || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translateX(${center ? '-50%' : '0'})`, opacity: ease(f, cur[0], 8) * (1 - ease(f, end - 7, 7)), fontWeight: 800 }}>
      <Tex tex={cur[1]} size={size} color={color} />
    </div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * (1 - ease(f, to - 8, 8)) }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** The "extra × n" tag pinned at the top right while the helper is on. */
const Tag: React.FC<{ start: number; end?: number; n: number | string; flash?: number; x?: number; y?: number }> = ({ start, end = INF, n, flash = INF, x = 1380, y = 150 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const fl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - flash) / 40)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start) * (1 + 0.18 * fl)})`, transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7), whiteSpace: 'nowrap',
      background: '#fff', color: AMB, border: `5px solid ${AMB}`, borderRadius: 999, padding: '6px 30px', fontSize: 56, fontWeight: 900, boxShadow: fl > 0.1 ? `0 0 0 ${10 * fl}px ${AMB}55` : '0 4px 14px rgba(30,40,80,0.10)' }}>
      extra × {n}
    </div>
  );
};

// ---------- carriages and the helper engine ----------
const CW = 300, CH = 130, GAP = 20;
type Car = { tex: string; start: number; roll?: number; fold?: number; fade?: number; lit?: [number, number][]; color?: string; dashed?: boolean };
const Chain: React.FC<{ x0: number; y: number; cars: Car[]; w?: number; gap?: number; size?: number; engineX?: number }> = ({ x0, y, cars, w = CW, gap = GAP, size = 64, engineX = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {cars.map((c, k) => {
        const x = x0 + k * (w + gap);
        const rollE = c.roll === undefined ? 1 : ease(f, c.roll, 26);
        const foldE = c.fold === undefined ? 0 : ease(f, c.fold, 16);
        const fadeE = c.fade === undefined ? 0 : ease(f, c.fade, 8);
        const vis = ease(f, c.start, 6) * (1 - foldE) * (1 - fadeE);
        if (vis <= 0.01) return null;
        const lit = (c.lit ?? []).some(([a, b]) => f >= a && f < b);
        const col = c.color ?? GRN;
        const dx = (1 - rollE) * 1700 - (x - engineX) * foldE;
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, width: w, height: CH, boxSizing: 'border-box', borderRadius: 26, border: `${lit ? 9 : 6}px ${c.dashed ? 'dashed' : 'solid'} ${lit ? VIO : col}`, background: c.dashed ? '#fff' : GT,
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: col, fontWeight: 900, whiteSpace: 'nowrap', opacity: vis,
            transform: `translateX(${dx}px) scale(${(c.roll !== undefined ? 1 : pop(f, c.start)) * (1 - 0.4 * foldE) * (lit ? 1.06 : 1)})`, boxShadow: lit ? `0 0 0 10px ${VIO}33` : '0 4px 14px rgba(30,40,80,0.10)' }}>
            <Tex tex={c.tex} size={size} color={col} />
          </div>
        );
      })}
    </>
  );
};

const Engine: React.FC<{ x: number; y: number; w?: number; labels: [number, string][]; end?: number; size?: number }> = ({ x, y, w = CW, labels, end = INF, size = 64 }) => {
  const f = useCurrentFrame();
  const cur = [...labels].reverse().find(([s]) => f >= s);
  if (!cur || f >= end) return null;
  const since = f - cur[0];
  const bump = 1 + 0.1 * Math.sin(Math.PI * Math.min(1, since / 14));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: CH, boxSizing: 'border-box', borderRadius: 26, border: `6px solid ${VIO}`, background: VT, color: VIO, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      opacity: ease(f, labels[0][0], 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, labels[0][0]) * bump})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <Tex tex={cur[1]} size={size} color={VIO} />
    </div>
  );
};

const CH4 = [T`5 + 1`, T`5^{2} + 1`, T`5^{4} + 1`, T`5^{8} + 1`];
const CH3 = [T`3 + 1`, T`3^{2} + 1`, T`3^{4} + 1`, T`3^{8} + 1`, T`3^{16} + 1`];

// ---------- question card, choices ----------
const QCard: React.FC<{ w?: number; y?: number; size?: number }> = ({ w = 1500, y = 130, size = 64 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '10px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: size * 0.72, fontWeight: 800, display: 'flex', gap: 24, alignItems: 'center', opacity: ease(f, 0, 8), whiteSpace: 'nowrap' }}>
      What is <Tex tex={T`(5 + 1)(5^{2} + 1)(5^{4} + 1)(5^{8} + 1)`} size={size} /> ?
    </div>
  );
};
const CHOICES = [T`\dfrac{5^{8} - 1}{4}`, T`\dfrac{5^{16} - 1}{6}`, T`\dfrac{5^{16} - 1}{4}`, T`5^{16} - 1`, T`\dfrac{5^{32} - 1}{4}`];
const CPOS: [number, number][] = [[60, 440], [660, 440], [1260, 440], [60, 650], [660, 650]];
const Choice: React.FC<{ i: number; start: number; pulse?: number; green?: number }> = ({ i, start, pulse = INF, green = INF }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse) / 26)));
  const g = f >= green;
  const [x, y] = CPOS[i];
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 560, height: 200, boxSizing: 'border-box', background: g ? OK : C.card, color: g ? '#fff' : C.ink, border: `5px solid ${g ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px',
      fontWeight: 900, opacity: ease(f, start, 6), transform: `scale(${(1 + 0.08 * p) * (g ? Math.min(1.1, pop(f, green)) : 1)})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      <span style={{ fontSize: 56, color: g ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
      <Tex tex={CHOICES[i]} size={60} color={g ? '#fff' : C.ink} />
      {g ? <span style={{ fontSize: 56 }}>✓</span> : null}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Chain x0={120} y={340} cars={CH4.map((t, k) => ({ tex: t, start: 2 + k * 6, roll: 2 + k * 9 }))} />
    <Label x={1420} y={350} center={false} size={110} color={VIO} start={at(scene, 0, 0.7)}>= ?</Label>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const lit = (a: number, b: number): [number, number][] => [[a, b]];
  const cars: Car[] = CH4.map((t, k) => ({ tex: t, start: 0, lit: lit(at(scene, k < 2 ? 1 : 2, k % 2 ? 0.6 : 0.25), at(scene, k < 2 ? 1 : 2, k % 2 ? 1 : 0.6)) }));
  return (
    <>
      <QCard />
      <Chain x0={120} y={290} cars={cars} />
      {[0, 1, 2, 3, 4].map((i) => {
        const line = i < 2 ? 3 : i < 4 ? 4 : 5;
        const t = [0.1, 0.55, 0.1, 0.55, 0.2][i];
        return <Choice key={i} i={i} start={at(scene, line, t) - 4} pulse={at(scene, line, t)} />;
      })}
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const exps = ['1', '2', '4', '8'];
  const f = useCurrentFrame();
  const glow = (k: number) => f >= at(scene, 0, 0.35 + k * 0.12);
  const one = f >= at(scene, 0, 0.12);
  return (
    <>
      <Chain x0={120} y={200} cars={[T`5${one ? '^{1}' : ''} + 1`, ...CH4.slice(1)].map((t, k) => ({ tex: t, start: 0, lit: [[at(scene, 0, 0.35 + k * 0.12), at(scene, 0, 0.35 + k * 0.12 + 0.2)] as [number, number]] }))} />
      {exps.map((e, k) => (
        <Label key={k} x={120 + k * (CW + GAP) + CW / 2} y={380} size={96} color={glow(k) ? VIO : C.muted} start={at(scene, 0, 0.3 + k * 0.12)}>{e}</Label>
      ))}
      {[0, 1, 2].map((k) => (
        <Chip key={k} x={120 + (k + 1) * (CW + GAP) - GAP / 2} y={520} center soft color={VIO} size={52} start={at(scene, 0, 0.5 + k * 0.12)}>× 2</Chip>
      ))}
      {[0, 1, 2, 3, 4].map((i) => {
        const p = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - L2 - 8) / 30)));
        return (
          <div key={i} style={{ position: 'absolute', left: 360 + i * 240, top: 680, width: 190, height: 110, boxSizing: 'border-box', borderRadius: 22, background: C.card, border: `4px solid ${p > 0.05 ? VIO : 'transparent'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: VIO,
            opacity: ease(f, L2 + 4, 8), transform: `scale(${1 + 0.1 * p})`, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{'ABCDE'[i]}</div>
        );
      })}
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <Countdown scene={scene} seconds={5} x={960} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the helper ----------
const Tool: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cell = (r: number, c: number, tex: string, t: number, cancel = false) => {
    if (f < t) return null;
    const dim = cancel && f >= at(scene, 3, 0.15);
    return (
      <div style={{ position: 'absolute', left: 1330 + c * 250, top: 400 + r * 150, width: 230, height: 130, boxSizing: 'border-box', borderRadius: 20, border: `5px solid ${dim ? RED : VIO}`, background: dim ? '#fff' : VT, display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: ease(f, t, 6) * (dim ? 0.55 : 1), transform: `scale(${pop(f, t)})` }}>
        <Tex tex={tex} size={64} color={dim ? RED : VIO} />
      </div>
    );
  };
  return (
    <>
      <Seq x={80} y={170} size={72} color={VIO} items={[[at(scene, 0, 0.55), T`(n - 1)(n + 1)`]]} />
      <Seq x={80} y={300} size={72} items={[[at(scene, 1, 0.3), T`9 \times 11 = 99`], [at(scene, 1, 0.75), T`9 \times 11 = 99 = 10^{2} - 1`]]} />
      <Seq x={80} y={430} size={64} items={[[at(scene, 2, 0.45), T`(n - 1)(n + 1) = n^{2} + n - n - 1`], [at(scene, 3, 0.2), T`(n - 1)(n + 1) = n^{2} \cancel{+ n} \cancel{- n} - 1`]]} />
      <Seq x={80} y={560} size={72} color={OK} items={[[at(scene, 3, 0.5), T`(n - 1)(n + 1) = n^{2} - 1`]]} />
      <Label x={1330 + 125} y={330} size={56} color={C.muted} start={at(scene, 2, 0.1)}>n</Label>
      <Label x={1330 + 375} y={330} size={56} color={C.muted} start={at(scene, 2, 0.1)}>+ 1</Label>
      <Label x={1270} y={430} size={56} color={C.muted} start={at(scene, 2, 0.1)}>n</Label>
      <Label x={1270} y={580} size={56} color={C.muted} start={at(scene, 2, 0.1)}>− 1</Label>
      {cell(0, 0, 'n^{2}', at(scene, 2, 0.4))}
      {cell(0, 1, 'n', at(scene, 2, 0.55), true)}
      {cell(1, 0, '-n', at(scene, 2, 0.7), true)}
      {cell(1, 1, '-1', at(scene, 2, 0.85))}
    </>
  );
};

const FX = 380; // first carriage x in the folding chain
const fx = (k: number) => FX + k * (CW + GAP);
const ENG_X = 40;
const ChainScene: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const made = [L(1, 0.7), L(2, 0.7), L(3, 0.55), L(4, 0.5)]; // helper's new label, right as each fold ends
  const cars: Car[] = CH4.map((t, k) => ({ tex: t, start: 0, fold: made[k] - 16, lit: [[L(k + 1, 0.05), made[k] - 16] as [number, number]] }));
  return (
    <>
      <Chain x0={FX} y={380} cars={cars} engineX={ENG_X + CW} />
      <Engine x={ENG_X} y={380} labels={[[L(0, 0.5), T`5 - 1`], [made[0], T`5^{2} - 1`], [made[1], T`5^{4} - 1`], [made[2], T`5^{8} - 1`], [made[3], T`5^{16} - 1`]]} />
      <Seq x={ENG_X + 40} y={550} size={72} color={VIO} items={[[L(0, 0.7), T`= 4`]]} end={L(1)} />
      <Tag start={L(0, 0.85)} n={4} />
      <Seq x={960} y={640} center size={64} items={[[L(1, 0.6), T`(5 - 1)(5 + 1) = 5^{2} - 1`], [L(2, 0.6), T`(5^{2} - 1)(5^{2} + 1) = 5^{4} - 1`], [L(3, 0.45), T`(5^{4} - 1)(5^{4} + 1) = 5^{8} - 1`], [L(4, 0.4), T`(5^{8} - 1)(5^{8} + 1) = 5^{16} - 1`]]} />
    </>
  );
};

const Undo: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end = endOf(scene, 1);
  return (
    <>
      <Tag start={0} end={L2} n={4} />
      <Seq x={960} y={300} center size={84} items={[[at(scene, 0, 0.3), T`4 \times \text{product} = 5^{16} - 1`]]} end={L2} />
      <Chip x={960} y={460} center start={at(scene, 0, 0.75)} end={L2} color={VIO} size={72}>÷ 4</Chip>
      <Seq x={960} y={220} center size={110} color={OK} items={[[L2 + 4, T`\dfrac{5^{16} - 1}{4}`]]} />
      <Chip x={960} y={600} center start={L2 + 14} color={OK} size={72}>choice C ✓</Chip>
      <Confetti x={960} y={470} start={end} seed={3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: slots ----------
const SX = 160, SW = 100;
const Slots: React.FC<{ y: number; shift?: number; count: number; groups: { from: number; to: number; at: number; slide?: number; color: string }[]; dimAt?: number; keepFirst?: boolean; keepLast?: boolean; start: number }> = ({ y, shift = 0, count, groups, dimAt = INF, keepFirst, keepLast, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <>
      {Array.from({ length: count }, (_, k) => {
        const g = groups.find((q) => k >= q.from && k < q.to);
        if (!g) return null;
        const t = g.at + (k - g.from) * 2;
        if (f < t) return null;
        const e = g.slide ? ease(f, g.at, 26) : 1;
        const dx = g.slide ? -g.slide * SW * (1 - e) : 0;
        const dy = g.slide ? -50 * Math.sin(Math.PI * e) : 0;
        const keep = (keepFirst && k === 0) || (keepLast && k === count - 1);
        const dim = f >= dimAt && !keep;
        const exp = k + shift;
        return (
          <div key={k} style={{ position: 'absolute', left: SX + (k + shift) * SW, top: y, width: SW - 8, height: 100, boxSizing: 'border-box', borderRadius: 16, border: `5px solid ${dim ? RED : g.color}`, background: dim ? '#fff' : `${g.color}33`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900, color: dim ? RED : g.color, opacity: ease(f, t, 6) * (dim ? 0.35 : 1), transform: `translate(${dx}px, ${dy}px) scale(${keep && f >= dimAt ? 1.1 : 1})`,
            boxShadow: keep && f >= dimAt ? `0 0 0 8px ${OK}66` : 'none' }}>{exp}</div>
        );
      })}
    </>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const end = endOf(scene, 5);
  const gA = [{ from: 0, to: 4, at: L(1, 0.35), color: GRN }, { from: 4, to: 8, at: L(2, 0.3), slide: 4, color: VIO }, { from: 8, to: 16, at: L(3, 0.35), slide: 8, color: AMB }];
  const f = useCurrentFrame();
  return (
    <>
      <Seq x={SX} y={165} size={56} items={[[L(0, 0.45), T`(5 + 1)(5^{2} + 1)`], [L(0, 0.8), T`(5 + 1)(5^{2} + 1) = 5 \cdot 5^{2} + 5 + 5^{2} + 1`], [L(1, 0.2), T`(5 + 1)(5^{2} + 1) = 1 + 5 + 5^{2} + 5^{3}`], [L(2, 0.05), T`\cdots \times (5^{4} + 1)`], [L(3, 0.05), T`\cdots \times (5^{8} + 1)`]]} />
      <Label x={SX} y={250} center={false} size={44} color={C.muted} start={L(1, 0.3)}>each box is a power of 5; the number is its exponent, so box 0 is <Tex tex={T`5^{0} = 1`} size={50} color={C.muted} /></Label>
      <Seq x={SX} y={470} size={60} color={VIO} items={[[L(2, 0.3), T`5^{4} \times (1 + 5 + 5^{2} + 5^{3}) = 5^{4} + 5^{5} + 5^{6} + 5^{7}`]]} end={L(3)} />
      <Slots y={330} count={16} start={L(1, 0.3)} groups={gA} dimAt={L(4, 0.55)} keepFirst />
      <Label x={60} y={360} size={64} color={VIO} center={false} start={L(3, 0.6)}>S</Label>
      <Seq x={SX + 800} y={440} center size={52} color={C.muted} items={[[L(3, 0.6), T`S = \text{all powers up to } 5^{15}`]]} end={L(4)} />
      <Slots y={520} shift={1} count={16} start={L(4, 0.1)} groups={[{ from: 0, to: 16, at: L(4, 0.12), color: VIO }]} dimAt={L(4, 0.55)} keepLast />
      <Label x={60} y={550} size={60} color={VIO} center={false} start={L(4, 0.1)}>5S</Label>
      <Seq x={SX} y={680} size={72} items={[[L(4, 0.65), T`5S - S = 5^{16} - 1`], [L(5, 0.08), T`4S = 5^{16} - 1`]]} />
      <Seq x={SX + 760} y={650} size={72} color={OK} items={[[L(5, 0.55), T`\dfrac{5^{16} - 1}{4}`]]} />
      <Chip x={1560} y={705} start={L(5, 0.6)} color={OK} size={64}>C ✓</Chip>
      <Confetti x={1640} y={640} start={end} seed={5} />
      <Chime start={end} />
      {f < 0 ? null : null}
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const g1 = L(2);
  const g2 = L(5);
  const g3 = L(6);
  return (
    <>
      <Tag start={L(0, 0.3)} end={g1} n={4} />
      <Win from={L(0)} to={g1}>
        <Chip x={80} y={190} start={L(0, 0.05)} color={RED} size={56}>Choice D</Chip>
        <Seq x={560} y={165} size={110} color={RED} items={[[L(0, 0.2), T`5^{16} - 1`]]} />
        <Chip x={80} y={460} start={L(1, 0)} color={RED} size={56}>Choice B</Chip>
        <Seq x={560} y={390} size={96} color={RED} items={[[L(1, 0.05), T`\dfrac{5^{16} - 1}{6}`]]} />
        <Seq x={1040} y={410} size={72} items={[[L(1, 0.35), T`5 + 1 = 6`]]} />
        <Seq x={1040} y={530} size={72} color={OK} items={[[L(1, 0.6), T`\text{helper: } 5 - 1 = 4`]]} />
      </Win>
      <Win from={g1} to={g2}>
        <Seq x={100} y={190} size={80} items={[[L(2, 0.25), T`(5 + 1)(5^{2} + 1) = 6 \times 26 = 156`]]} />
        <Seq x={100} y={330} size={80} items={[[L(3, 0.05), T`(5 - 1)(5 + 1)(5^{2} + 1) = 5^{4} - 1 = 624`]]} />
        <Seq x={100} y={470} size={80} color={OK} items={[[L(3, 0.45), T`624 \div 4 = 156 \;\checkmark`]]} />
        <Seq x={100} y={610} size={80} color={RED} items={[[L(4, 0.1), T`624 \div 6 = 104 \;\times`]]} />
      </Win>
      <Win from={g2} to={g3}>
        <Chain x0={320} y={240} w={260} gap={12} engineX={300} cars={[...CH4.slice(0, 3).map((t) => ({ tex: t, start: 0 })), { tex: T`5^{8} + 1`, start: 0, dashed: true, color: '#9aa3b8' }]} />
        <Engine x={40} y={240} w={260} labels={[[g2 + 2, T`5 - 1`]]} />
        <Strike x={320 + 3 * 272} y={300} w={260} start={L(5, 0.3)} />
        <Seq x={960} y={500} center size={96} color={RED} items={[[L(5, 0.35), T`\dfrac{5^{8} - 1}{4}`]]} />
        <Chip x={1300} y={535} start={L(5, 0.4)} color={RED} size={56}>Choice A</Chip>
      </Win>
      <Win from={g3}>
        <Chain x0={320} y={240} w={260} gap={12} engineX={300} cars={[...CH4.map((t) => ({ tex: t, start: 0 })), { tex: T`5^{16} + 1`, start: L(6, 0.1), color: RED }]} />
        <Engine x={40} y={240} w={260} labels={[[g3 + 2, T`5 - 1`]]} />
        <Seq x={960} y={500} center size={96} color={RED} items={[[L(6, 0.45), T`\dfrac{5^{32} - 1}{4}`]]} />
        <Chip x={1300} y={535} start={L(6, 0.5)} color={RED} size={56}>Choice E</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VW = 290, VG = 14, VX = 60;
const VCars = (start: number[]): Car[] => CH3.map((t, k) => ({ tex: t, start: start[k] }));
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Chain x0={VX} y={330} w={VW} gap={VG} cars={VCars([at(scene, 0, 0.2), at(scene, 0, 0.5), at(scene, 0, 0.75), at(scene, 1, 0.2), at(scene, 1, 0.6)])} />
    <Label x={1600} y={340} center={false} size={110} color={VIO} start={at(scene, 2, 0.1)}>= ?</Label>
    <Chip x={460} y={560} start={at(scene, 2, 0.2)} color={VIO} size={56}>one short expression</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={160} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Chain x0={VX} y={280} w={VW} gap={VG} cars={VCars([0, 0, 0, 0, 0])} />
    <Label x={1600} y={310} center={false} size={110} color={VIO} start={0}>= ?</Label>
    <Countdown scene={scene} seconds={5} x={960} y={670} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L5 = L(4);
  const end = endOf(scene, 4);
  const EW = 240, X0 = 300, W = 260, G = 12;
  const folds = [L(1, 0.3), L(1, 0.55), L(1, 0.8), L(2, 0.2), L5];
  const cars: Car[] = CH3.map((t, k) => ({ tex: t, start: 0, fold: folds[k], lit: [[k < 4 ? folds[k] - 14 : L(2, 0.5), folds[k]] as [number, number]] }));
  return (
    <>
      <Chain x0={X0} y={380} w={W} gap={G} cars={cars} engineX={40 + EW} />
      <Engine x={40} y={380} w={EW} size={56} labels={[[L(0, 0.4), T`3 - 1`], [L(1, 0.4), T`3^{2} - 1`], [L(1, 0.65), T`3^{4} - 1`], [L(1, 0.9), T`3^{8} - 1`], [L(2, 0.3), T`3^{16} - 1`], [L5 + 16, T`3^{32} - 1`]]} />
      <Seq x={60} y={550} size={72} color={VIO} items={[[L(0, 0.65), T`= 2`]]} end={L(1)} />
      <Seq x={820} y={250} center size={64} items={[[L5, T`(3^{16} - 1)(3^{16} + 1) = 3^{32} - 1`]]} />
      <Tag start={L(0, 0.85)} end={L5 + 24} n={2} flash={L(3, 0.1)} />
      <Seq x={960} y={540} center size={96} color={OK} items={[[L5 + 24, T`\dfrac{3^{32} - 1}{2}`]]} />
      <Confetti x={960} y={640} start={end} seed={8} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const L2 = L(1);
  const folds = [L(1, 0.25), L(1, 0.38), L(1, 0.51), L(1, 0.64)];
  const X = [T`x + 1`, T`x^{2} + 1`, T`x^{4} + 1`, T`x^{8} + 1`];
  return (
    <>
      <Win to={L(2, 0.05)}>
        <Chain x0={FX} y={300} engineX={ENG_X + CW} cars={X.map((t, k) => ({ tex: t, start: L(0, 0.1 + k * 0.1), fold: folds[k] }))} />
        <Chain x0={ENG_X} y={300} cars={[{ tex: '?', start: L(0, 0.6), fade: L(1, 0.1), dashed: true, color: '#9aa3b8' }]} />
        <Engine x={ENG_X} y={300} labels={[[L(1, 0.1), T`x - 1`], ...folds.map((t, k): [number, string] => [t + 16, `x^{${2 ** (k + 1)}} - 1`])]} />
        <Tag start={L(1, 0.15)} end={folds[3] + 20} n="(x − 1)" y={150} />
        <Chip x={960} y={560} center start={folds[3] + 20} color={OK} size={72}>÷ (x − 1)</Chip>
      </Win>
      <SignOff start={L(2, 0.1)} text="See you next time!" />
      {L2 < 0 ? null : null}
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-tool': Tool,
  'sol1-chain': ChainScene,
  'sol1-undo': Undo,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the four carriages, then "= ?". No helper, no choices, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Four', 'Brackets,', <span key="o" style={{ color: RED }}>One</span>, 'Answer']}>
    <div style={{ position: 'relative', width: 640, height: 560 }}>
      {CH4.map((t, k) => (
        <div key={k} style={{ position: 'absolute', left: 70, top: 10 + k * 122, width: 310, height: 108, boxSizing: 'border-box', borderRadius: 24, border: `6px solid ${GRN}`, background: GT, display: 'flex', alignItems: 'center', justifyContent: 'center', color: GRN, fontWeight: 900 }}>
          <Tex tex={t} size={60} color={GRN} />
        </div>
      ))}
      {[1, 2, 3].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 5, top: 10 + k * 122, height: 108, display: 'flex', alignItems: 'center', fontSize: 80, fontWeight: 900, color: C.ink }}>×</div>
      ))}
      <div style={{ position: 'absolute', left: 400, top: 160, fontSize: 130, fontWeight: 900, color: VIO, whiteSpace: 'nowrap' }}>= ?</div>
    </div>
  </ThumbFrame>
);
export type { Scene };
