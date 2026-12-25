import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-eleven-in-a-ring';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = '#f59e0b'; // odd numbers
const RED = C.red;
const GREY = '#8a91a0';
const PALE = '#c9cfdb';
const INK = C.ink;
const tc = (color: string, s: string | number) => T`\textcolor{${color}}{${s}}`;
const fr = (s: Scene, i: number, t: number) => at(s, i, t);
const lineEnd = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 10;

// ---------- small building blocks ----------
const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap',
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : '4px solid transparent', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 54, color = INK, weight = 800, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>{children}</div>
  );
};

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end = INF, tex, size = 64, color = INK }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** Pill with a sum equation, e.g. "3 + 4 = 7". */
const EqPill: React.FC<{ x: number; y: number; start: number; tone: 'g' | 'x'; text: string; word: string }> = ({ x, y, start, tone, text, word }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', whiteSpace: 'nowrap' }}>
      <div style={{ background: tone === 'g' ? GRN : PALE, color: tone === 'g' ? '#fff' : INK, borderRadius: 999, padding: '6px 30px', fontSize: 54, fontWeight: 900 }}>{text}</div>
      <div style={{ fontSize: 50, fontWeight: 800, color: tone === 'g' ? GRN : GREY }}>{word}</div>
    </div>
  );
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

const O: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: AMB }}>{children}</span>;
const E: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO }}>{children}</span>;

// ---------- the ring ----------
type TileV = { label?: string | number; col?: 'odd' | 'even' | 'neu'; op?: number; at?: number; outline?: string };
type GapV = { at: number; txt?: string; tone: 'g' | 'x' | 'ghost' | 'red' | 'plus'; sc?: number } | null;
const par = (v: number): 'odd' | 'even' => (v % 2 ? 'odd' : 'even');

const Ring: React.FC<{
  cx: number; cy: number; R: number; n: number; ts?: number; fs?: number;
  tile: (i: number, f: number) => TileV; gap?: (i: number, f: number) => GapV;
  swap?: { a: number; b: number; at: number; dur: number }; walk?: (f: number) => number | null;
}> = ({ cx, cy, R, n, ts = 96, fs = 52, tile, gap, swap, walk }) => {
  const f = useCurrentFrame();
  const ang = (p: number) => -Math.PI / 2 + (2 * Math.PI * p) / n;
  const P = (p: number): [number, number] => [cx + R * Math.cos(ang(p)), cy + R * Math.sin(ang(p))];
  const tilePos = (i: number): [number, number] => {
    const [x, y] = P(i);
    if (!swap || (i !== swap.a && i !== swap.b)) return [x, y];
    const o = i === swap.a ? swap.b : swap.a;
    const [ox, oy] = P(o);
    const e = ease(f, swap.at, swap.dur);
    const dx = ox - x, dy = oy - y, d = Math.hypot(dx, dy);
    const k = (i === swap.a ? 1 : -1) * 64 * Math.sin(Math.PI * e);
    return [x + dx * e - (dy / d) * k, y + dy * e + (dx / d) * k];
  };
  const w = walk ? walk(f) : null;
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const t = tile(i, f);
        const [x, y] = tilePos(i);
        const col = t.col ?? 'neu';
        const bg = col === 'odd' ? AMB : col === 'even' ? VIO : '#fff';
        const pulse = t.at === undefined ? 0 : Math.sin(Math.PI * interpolate(f, [t.at, t.at + 14], [0, 1], clamp));
        const q = (t.label ?? '?') === '?';
        return (
          <div key={i} style={{ position: 'absolute', left: x - ts / 2, top: y - ts / 2, width: ts, height: ts, borderRadius: '50%', boxSizing: 'border-box', background: bg,
            border: `6px solid ${t.outline ?? (col === 'neu' ? PALE : bg)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs, fontWeight: 900,
            color: col === 'neu' ? (q ? GREY : INK) : '#fff', opacity: t.op ?? 1, transform: `scale(${1 + 0.2 * pulse})`, boxShadow: '0 4px 12px rgba(30,40,80,0.12)' }}>
            {t.label ?? '?'}
          </div>
        );
      })}
      {gap && Array.from({ length: n }, (_, i) => {
        const g = gap(i, f);
        if (!g || f < g.at) return null;
        const [x1, y1] = P(i), [x2, y2] = P(i + 1);
        const bg = g.tone === 'g' ? GRN : g.tone === 'x' ? PALE : g.tone === 'red' ? RED : 'transparent';
        const plus = g.tone === 'plus';
        return (
          <div key={`g${i}`} style={{ position: 'absolute', left: (x1 + x2) / 2, top: (y1 + y2) / 2, transform: `translate(-50%,-50%) scale(${(plus ? 1 : pop(f, g.at)) * (g.sc ?? 1)})`, minWidth: plus ? 0 : 50, height: plus ? 60 : 54,
            boxSizing: 'border-box', padding: '0 6px', borderRadius: 999, background: bg, border: g.tone === 'ghost' ? `4px dashed ${PALE}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: plus ? 60 : 48, fontWeight: 900, color: g.tone === 'x' ? INK : plus ? INK : g.tone === 'ghost' ? GREY : '#fff', whiteSpace: 'nowrap' }}>
            {g.txt ?? ''}
          </div>
        );
      })}
      {w !== null && (() => {
        const [x, y] = P(w);
        return <div style={{ position: 'absolute', left: x - ts * 0.78, top: y - ts * 0.78, width: ts * 1.56, height: ts * 1.56, borderRadius: '50%', border: `9px solid ${C.blue}`, boxSizing: 'border-box', boxShadow: '0 0 0 6px rgba(60,131,246,0.18)' }} />;
      })()}
    </>
  );
};

const MIX = [1, 3, 4, 5, 6, 8, 7, 9, 2, 11, 10]; // a mixed order (never 1 to 11)
const PLAIN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const NINE = [1, 3, 5, 7, 9, 2, 4, 6, 8];
const sw = (o: number[], i: number) => o[i] % 2 !== o[(i + 1) % o.length] % 2;
const CX = 560, CY = 480, RR = 310;
const ghostTiles = (): TileV => ({ label: '?' });

// ---------- intro ----------
const PILE: [number, number, number][] = [[1050, 330, -8], [1240, 390, 7], [1430, 320, -5], [1620, 395, 10], [1120, 530, 6], [1330, 580, -9], [1530, 540, 5], [1700, 620, -7], [1070, 710, -4], [1280, 745, 9], [1490, 730, -10]];
const PILE_N = [7, 2, 10, 4, 11, 1, 8, 5, 3, 9, 6];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Ring cx={CX} cy={CY} R={RR} n={11} tile={ghostTiles} />
      {PILE.map(([x, y, r], i) => {
        const s = fr(scene, 0, 0.1 + i * 0.05);
        if (f < s) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x - 48, top: y - 48 + Math.sin(f / 18 + i) * 6, width: 96, height: 96, borderRadius: '50%', background: '#fff', border: `6px solid ${PALE}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 52, fontWeight: 900, transform: `rotate(${r}deg) scale(${pop(f, s)})`, boxShadow: '0 4px 12px rgba(30,40,80,0.12)' }}>{PILE_N[i]}</div>
        );
      })}
      <Chip x={1050} y={170} start={fr(scene, 0, 0.5)} color={VIO} size={60}>odd sums?</Chip>
    </>
  );
};

// ---------- question ----------
const CHOICES: [string, string][] = [['A', '5'], ['B', '6'], ['C', '9'], ['D', '10'], ['E', '11']];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; start?: number; greenAt?: number; redAt?: Record<number, number> }> = ({ x, y, size, pulses = [], start = 0, greenAt = INF, redAt = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map(([l, v], i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const red = redAt[i] !== undefined && f >= redAt[i];
        const hot = green || red;
        return (
          <div key={i} style={{ background: green ? OK : red ? RED : C.card, color: hot ? '#fff' : INK, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800,
            boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${1 + 0.1 * p})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: hot ? '#fff' : VIO, marginRight: 12 }}>{l}</span>{v}
          </div>
        );
      })}
    </div>
  );
};

const QSent: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  return <div style={{ ...fadeUp(f, start, 10), marginBottom: 12 }}>{children}</div>;
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [0, 0.2, 0.4, 0.6, 0.8].map((t) => fr(scene, 4, t));
  const g0 = fr(scene, 2, 0), g1 = fr(scene, 3, 0);
  const lg = fr(scene, 3, 0.5);
  return (
    <>
      <Ring cx={CX} cy={CY} R={RR} n={11} tile={ghostTiles}
        gap={(i) => (f >= g0 && f < g1 + 30 ? { at: g0 + i * 4, tone: 'ghost', sc: 1 + 0.18 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - (g0 + i * 4)) / 20))) } : null)} />
      <div style={{ position: 'absolute', left: 1000, top: 120, width: 840, background: '#fff', borderRadius: 28, padding: '28px 36px 16px', fontSize: 48, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.10)' }}>
        <QSent start={0}>The numbers 1 to 11 are placed around a circle.</QSent>
        <QSent start={4}>Each two neighbors are added, giving 11 sums.</QSent>
        <QSent start={8}>What is the <span style={{ borderBottom: `${6 * ease(f, lg, 14)}px solid ${VIO}`, color: VIO, fontWeight: 900 }}>largest</span> possible number of odd sums?</QSent>
      </div>
      <ChoiceRow x={1000} y={650} size={52} pulses={pulses} start={10} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const sA = fr(scene, 0, 0.3);
  const sB = fr(scene, 1, 0.1);
  const row = (x: number, v: number, s: number) => (
    <Chip x={x} y={200} start={s} color={GREY} soft size={60}>{v}</Chip>
  );
  return (
    <>
      <Ring cx={CX} cy={CY} R={RR} n={11} tile={(i) => ({ label: MIX[i], col: 'neu' })} swap={{ a: 3, b: 5, at: sA, dur: 28 }} />
      <Label x={1000} y={100} start={fr(scene, 0, 0.1)} size={52} color={VIO} weight={900}>different order, different sums</Label>
      {row(1000, 3, sB)}{row(1230, 4, sB + 4)}{row(1460, 8, sB + 8)}
      <EqPill x={1000} y={350} start={fr(scene, 1, 0.5)} tone="g" text="3 + 4 = 7" word="odd" />
      <EqPill x={1000} y={450} start={fr(scene, 1, 0.75)} tone="x" text="4 + 8 = 12" word="even" />
      <Chip x={1000} y={620} start={fr(scene, 2, 0.35)} color={GRN} soft size={50}>as many odd sums as possible</Chip>
    </>
  );
};

const PromptCard: React.FC<{ y: number; start: number; children: React.ReactNode }> = ({ y, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1000, top: y, width: 840, background: '#fff', borderRadius: 28, padding: '22px 36px', fontSize: 48, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', ...fadeUp(f, start, 10) }}>{children}</div>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Ring cx={CX} cy={CY} R={RR} n={11} tile={ghostTiles} />
    <PromptCard y={90} start={0}>1 to 11 in a circle. Largest number of odd sums?</PromptCard>
    <ChoiceRow x={1000} y={285} size={50} start={4} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.8)', transformOrigin: '1560px 717px' }}><Countdown scene={scene} seconds={5} x={1560} y={612} tick={TICK} /></div>
  </>
);

// ---------- sol1 ----------
const R1 = { cx: 1420, cy: 480, R: 280, ts: 88, fs: 48 };
const Sol1: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => fr(scene, i, t);
  const colAt = L(0, 0.3);
  const walk = (f: number) => {
    const s = L(2, 0.1);
    if (f < s) return null;
    return interpolate(f, [s, L(3, 0.05), L(3, 0.3), L(3, 0.55), L(3, 0.8), L(4, 0.1), L(4, 0.75)], [0, 0, 2, 3, 4, 4, 11], clamp);
  };
  const rows: [React.ReactNode, number][] = [
    [<><O>odd</O> + <E>even</E> = <O>odd</O></>, 0.3],
    [<><O>odd</O> + <O>odd</O> = <E>even</E></>, 0.55],
    [<><E>even</E> + <E>even</E> = <E>even</E></>, 0.8],
  ];
  const list: [React.ReactNode, number][] = [
    [<>0 switches: <O>odd</O></>, L(2, 0.5)],
    [<>1 switch: <E>even</E></>, L(3, 0.3)],
    [<>2 switches: <O>odd</O></>, L(3, 0.55)],
    [<>3 switches: <E>even</E></>, L(3, 0.8)],
  ];
  return (
    <>
      <Ring {...R1} n={11}
        tile={(i, f) => ({ label: f >= L(0, 0.1 + i * 0.02) ? MIX[i] : '?', col: f >= colAt ? par(MIX[i]) : 'neu' })}
        gap={(i) => (sw(MIX, i) ? { at: L(1, 0.3 + i * 0.04), tone: 'g', txt: '⇄' } : null)} walk={walk} />
      <Win from={0} to={L(2, 0)}>
        {rows.map(([t, s], i) => <Label key={i} x={80} y={150 + i * 95} start={L(0, s)} size={58} weight={900}>{t}</Label>)}
        <Chip x={80} y={480} start={L(1, 0.3)} color={GRN} size={52}>odd sum = a switch ⇄</Chip>
      </Win>
      <Win from={L(2, 0.4)} to={L(5, 0)}>
        {list.map(([t, s], i) => <Label key={i} x={80} y={150 + i * 90} start={s} size={56} weight={900}>{t}</Label>)}
      </Win>
      <Chip x={80} y={540} start={L(2, 0.1)} end={L(5, 0)} color={AMB} size={50}>start on an odd number</Chip>
      <Chip x={80} y={640} start={L(4, 0.65)} end={L(5, 0)} color={AMB} size={50}>lap done: home on odd</Chip>
      <Win from={L(5, 0.05)} to={INF}>
        <Chip x={80} y={150} start={L(5, 0.15)} color={GRN} size={56}>switches: always even</Chip>
        <Label x={80} y={270} start={L(5, 0.55)} size={50} color={RED}>odd number of switches → even ✗</Label>
      </Win>
      <Label x={80} y={450} start={L(6, 0.1)} size={64} color={VIO} weight={900}>11 is odd</Label>
      <Chip x={80} y={560} start={L(6, 0.5)} color={GREY} size={56}>at least 1 even sum</Chip>
    </>
  );
};

// ---------- sol1-build ----------
const Build: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => fr(scene, i, t);
  return (
    <>
      <Ring cx={CX} cy={CY} R={RR} n={11}
        tile={(i, f) => { const s = L(0, 0.05 + i * 0.07); return { label: f >= s ? PLAIN[i] : '?', col: f >= s ? par(PLAIN[i]) : 'neu', at: s }; }}
        gap={(i) => {
          if (i === 0) return { at: L(1, 0.15), tone: 'g', txt: '3' };
          if (i === 1) return { at: L(1, 0.4), tone: 'g', txt: '5' };
          if (i < 10) return { at: L(1, 0.55 + (i - 2) * 0.03), tone: 'g' };
          return { at: L(2, 0.3), tone: 'x', txt: '12' };
        }} />
      <Eq x={1000} y={130} start={L(1, 0.15)} tex={T`1 + 2 = 3`} size={64} color={GRN} />
      <Eq x={1000} y={230} start={L(1, 0.4)} tex={T`2 + 3 = 5`} size={64} color={GRN} />
      <Label x={1000} y={340} start={L(1, 0.6)} size={52} color={GRN}>every step up: odd</Label>
      <Eq x={1000} y={450} start={L(2, 0.3)} tex={T`11 + 1 = 12`} size={64} color={GREY} />
      <Eq x={1000} y={580} start={L(3, 0.1)} end={L(4, 0)} tex={T`11 - 1 =`} size={72} />
      <Eq x={1000} y={580} start={L(4, 0.2)} tex={T`11 - 1 = 10`} size={72} color={OK} />
      <Chip x={1000} y={700} start={L(4, 0.35)} color={OK} size={64}>✓ D</Chip>
      <Confetti x={1400} y={720} start={L(4, 0.35)} seed={5} />
      <Chime start={lineEnd(scene, 4)} />
    </>
  );
};

// ---------- sol2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => fr(scene, i, t);
  const evenIdx = (i: number) => PLAIN[i] % 2 === 0;
  return (
    <>
      <Ring cx={CX} cy={CY} R={RR} n={11}
        tile={(i, f) => {
          let op = 1;
          if (f >= L(1, 0.15) && f < L(2, 0)) op = evenIdx(i) ? 1 : 0.3;
          if (f >= L(2, 0)) op = i >= 4 && i <= 6 ? 1 : 0.3;
          if (f >= L(4, 0)) op = 1;
          return { label: PLAIN[i], col: par(PLAIN[i]), op, outline: f < L(1, 0) && i === 3 ? C.blue : undefined };
        }}
        gap={(i, f) => {
          if (f < L(1, 0)) return i === 2 ? { at: L(0, 0.4), tone: 'g', txt: '7' } : i === 3 ? { at: L(0, 0.5), tone: 'g', txt: '9' } : null;
          if (f < L(2, 0)) return null;
          if (f < L(4, 0)) return i === 4 ? { at: L(2, 0.3), tone: 'g', txt: '11' } : i === 5 ? { at: L(2, 0.45), tone: 'g', txt: '13' } : null;
          return i < 10 ? { at: L(4, 0.1 + i * 0.03), tone: 'g' } : { at: L(4, 0.5), tone: 'x' };
        }} />
      <Win from={0} to={L(1, 0)}>
        <Chip x={1000} y={160} start={L(0, 0.1)} color={VIO} size={52}>exactly one even inside</Chip>
        <Eq x={1000} y={280} start={L(0, 0.5)} tex={`${tc(AMB, 3)} + ${tc(VIO, 4)} = 7`} size={72} />
      </Win>
      <Win from={L(1, 0)} to={L(4, 0)}>
        <Label x={1000} y={150} start={L(1, 0.1)} size={64} color={VIO} weight={900}>2, 4, 6, 8, 10</Label>
        <Chip x={1000} y={250} start={L(1, 0.7)} color={VIO} size={56}>5 evens</Chip>
        <Chip x={1000} y={360} start={L(2, 0.3)} color={GRN} soft size={50}>2 sums each</Chip>
        <Eq x={1000} y={490} start={L(3, 0.3)} tex={T`5 \times 2 = 10`} size={80} color={VIO} />
        <Label x={1000} y={620} start={L(3, 0.6)} size={56} color={GRN} weight={900}>at most 10 odd sums</Label>
      </Win>
      <Win from={L(4, 0)} to={L(5, 0)}>
        <Chip x={1000} y={200} start={L(4, 0.4)} color={GRN} size={52}>no two evens touch ✓</Chip>
        <Chip x={1000} y={320} start={L(4, 0.88)} color={OK} size={60}>10 odd sums ✓</Chip>
      </Win>
      <Win from={L(5, 0)} to={INF}>
        <Chip x={1000} y={200} start={L(5, 0.1)} color={VIO} size={48}>when one type has fewer numbers</Chip>
        <Chip x={1000} y={310} start={L(5, 0.5)} color={VIO} soft size={48}>count what they can reach</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => fr(scene, i, t);
  return (
    <>
      <Ring cx={CX} cy={CY} R={RR} n={11}
        tile={(i) => ({ label: PLAIN[i], col: par(PLAIN[i]) })}
        gap={(i, f) => {
          if (f < L(2, 0)) return i < 10 ? { at: L(0, 0.3 + i * 0.03), tone: 'g' } : f >= L(1, 0.3) ? { at: L(1, 0.3), tone: 'red', txt: '✗' } : { at: L(0, 0.7), tone: 'ghost', txt: '?' };
          if (f < L(3, 0)) return i % 2 === 1 ? { at: L(2, 0.2 + i * 0.03), tone: 'g' } : i < 10 ? { at: L(2, 0.3 + i * 0.03), tone: 'ghost', txt: '?' } : null;
          if (f < L(4, 0)) return i < 10 ? { at: L(3, 0.1 + i * 0.03), tone: 'g' } : { at: L(3, 0.5), tone: 'x' };
          return null;
        }} />
      <Win from={0} to={L(2, 0)}>
        <Chip x={1000} y={130} start={L(0, 0.05)} color={RED} size={80}>E 11</Chip>
        <Label x={1000} y={280} start={L(0, 0.3)} size={54} color={RED}>every sum odd?</Label>
        <Label x={1000} y={380} start={L(1, 0.1)} size={54}><O>odd</O> · <E>even</E> · <O>odd</O> · <E>even</E> …</Label>
        <Label x={1000} y={480} start={L(1, 0.55)} size={58} color={RED} weight={900}>doesn't close ✗</Label>
      </Win>
      <Win from={L(2, 0)} to={L(3, 0)}>
        <Chip x={1000} y={130} start={L(2, 0.05)} color={RED} size={80}>A 5</Chip>
        <Label x={1000} y={280} start={L(2, 0.25)} size={52}>one sum per even number</Label>
        <Label x={1000} y={380} start={L(2, 0.6)} size={54} color={RED} weight={900}>2 neighbors, 2 sums!</Label>
      </Win>
      <Win from={L(3, 0)} to={L(4, 0)}>
        <Chip x={1000} y={130} start={L(3, 0.05)} color={AMB} size={80}>B 6</Chip>
        <Label x={1000} y={280} start={L(3, 0.25)} size={54}>6 can happen</Label>
        <Eq x={1000} y={380} start={L(3, 0.55)} tex={T`6 < 10`} size={72} color={GRN} />
      </Win>
      <Win from={L(4, 0)} to={INF}>
        <Chip x={1000} y={130} start={L(4, 0.05)} color={RED} size={80}>C 9</Chip>
        <Label x={1000} y={280} start={L(4, 0.2)} size={58} color={RED} weight={900}>9 switches: odd ✗</Label>
        <Label x={1000} y={380} start={L(4, 0.6)} size={52}>a lap needs an even number</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Ring cx={CX} cy={CY} R={RR} n={9} tile={ghostTiles} />
    <Chip x={1000} y={130} start={0} color={GRN} size={60}>Your turn!</Chip>
    <PromptCard y={260} start={fr(scene, 0, 0.2)}>1 to 9 in a circle.</PromptCard>
    <PromptCard y={390} start={fr(scene, 1, 0.1)}>Most <span style={{ color: VIO, fontWeight: 900 }}>EVEN</span> sums?</PromptCard>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Ring cx={CX} cy={CY} R={RR} n={9} tile={ghostTiles} />
    <PromptCard y={110} start={0}>1 to 9 in a circle. Most <span style={{ color: VIO, fontWeight: 900 }}>EVEN</span> sums?</PromptCard>
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => fr(scene, i, t);
  const rev = L(5, 0.1);
  return (
    <>
      <Ring cx={CX} cy={CY} R={RR} n={9}
        tile={(i, f) => {
          if (f >= L(1, 0.2) && f < L(2, 0)) return { label: '', col: 'odd' };
          const s = L(3, 0.1 + i * 0.07);
          return f >= s ? { label: NINE[i], col: par(NINE[i]), at: s } : { label: '?', col: 'neu' };
        }}
        gap={(i, f) => {
          if (f < L(4, 0)) return null;
          if (sw(NINE, i)) return { at: L(4, 0.1 + (i === 4 ? 0 : 0.15)), tone: 'g', txt: '⇄', sc: 1 };
          return { at: rev + i * 2, tone: 'x' };
        }} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(useCurrentFrame(), L(1, 0.5), 8) * (1 - ease(useCurrentFrame(), L(2, 0), 6)) }}>
        <line x1={CX - 340} y1={CY - 340} x2={CX + 340} y2={CY + 340} stroke={RED} strokeWidth={16} strokeLinecap="round" />
        <line x1={CX + 340} y1={CY - 340} x2={CX - 340} y2={CY + 340} stroke={RED} strokeWidth={16} strokeLinecap="round" />
      </svg>
      <Win from={0} to={L(1, 0)}>
        <Label x={1000} y={150} start={L(0, 0.3)} size={60} weight={900}><O>odd</O> + <O>odd</O> = <E>even</E></Label>
        <Label x={1000} y={250} start={L(0, 0.55)} size={60} weight={900}><E>even</E> + <E>even</E> = <E>even</E></Label>
        <Chip x={1000} y={370} start={L(0, 0.8)} color={GRN} size={50}>same type → even sum</Chip>
      </Win>
      <Win from={L(1, 0)} to={L(2, 0)}>
        <Label x={1000} y={150} start={L(1, 0.5)} size={58} color={RED} weight={900}>no switches ✗</Label>
        <Label x={1000} y={250} start={L(1, 0.7)} size={50}>the ring has both types</Label>
      </Win>
      <Win from={L(2, 0)} to={INF}>
        <Label x={1000} y={150} start={L(2, 0.2)} size={52}>switches: always even</Label>
        <Chip x={1000} y={250} start={L(2, 0.55)} color={VIO} size={56}>fewest switches: 2</Chip>
      </Win>
      <Eq x={1000} y={450} start={L(4, 0.6)} end={rev} tex={T`9 - 2 =`} size={72} />
      <Eq x={1000} y={450} start={rev} tex={T`9 - 2 = 7`} size={72} color={OK} />
      <Answer x={1560} y={640} value="7" start={lineEnd(scene, 5)} chime={CHIME} />
      <Confetti x={1560} y={640} start={lineEnd(scene, 5)} seed={11} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => fr(scene, i, t);
  return (
    <>
      <Ring cx={CX} cy={CY} R={RR} n={11}
        tile={(i) => ({ label: MIX[i], col: par(MIX[i]) })}
        gap={(i) => (sw(MIX, i) ? { at: L(0, 0.2 + i * 0.04), tone: 'g', txt: '⇄' } : null)}
        walk={(f) => (f >= L(1, 0.2) ? interpolate(f, [L(1, 0.2), L(1, 0.9)], [0, 11], clamp) : null)} />
      <Chip x={1000} y={160} start={L(0, 0.3)} color={GRN} size={56}>switches: always even</Chip>
      <Chip x={1000} y={280} start={L(1, 0.15)} color={VIO} size={56}>count the switches</Chip>
      <Chip x={1000} y={390} start={L(1, 0.6)} color={VIO} soft size={56}>close the lap</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Happy hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  sol1: Sol1,
  'sol1-build': Build,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a ring of numbers in a mixed order with "+" between neighbors. No sums, no count.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Add Your', <span key="u" style={{ color: RED }}>Neighbors</span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      <Ring cx={330} cy={310} R={250} n={11} ts={80} fs={44} tile={(i) => ({ label: MIX[i], col: 'neu', outline: VIO })} gap={() => ({ at: 0, tone: 'plus', txt: '+' })} />
    </div>
  </ThumbFrame>
);

export type { Scene };
