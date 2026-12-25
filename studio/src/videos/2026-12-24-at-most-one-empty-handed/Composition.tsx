import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-at-most-one-empty-handed';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const AMB = C.amber;
const DOT = '#9aa5bd';
const CANDY = '#ff6b8b'; // one colour: the candies are identical
const KIDS = [
  { name: 'Mia', col: GRN },
  { name: 'Leo', col: VIO },
  { name: 'Sam', col: AMB },
];

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (strings are KaTeX). */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 22, alignItems: 'center', opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => {
        const col = i === parts.length - 1 && lastColor ? lastColor : color;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(50, size * 0.8), fontWeight: 800, color: col }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={col} /> : t}
          </span>
        );
      })}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `scale(${pop(f, start)})`, transformOrigin: '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; right?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, right = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${right ? '-100%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

/** A group that fades in at `from` and out at `to`. */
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

const Full: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style }}>{children}</svg>
);

const Candy: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <polygon points="-27,-11 -13,0 -27,11" fill={CANDY} />
    <polygon points="27,-11 13,0 27,11" fill={CANDY} />
    <circle r={17} fill={CANDY} stroke="#fff" strokeWidth={3} />
    <path d="M-8,-8 Q0,-14 8,-8" stroke="#fff" strokeWidth={3} fill="none" />
  </g>
);

const Avatar: React.FC<{ r?: number; col: string }> = ({ r = 50, col }) => (
  <g>
    <circle r={r} fill="#fff" stroke={col} strokeWidth={7} />
    <circle cx={-r * 0.32} cy={-r * 0.12} r={r * 0.08} fill={C.ink} />
    <circle cx={r * 0.32} cy={-r * 0.12} r={r * 0.08} fill={C.ink} />
    <path d={`M${-r * 0.35},${r * 0.2} Q0,${r * 0.55} ${r * 0.35},${r * 0.2}`} stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

/** One kid's card: avatar, optional name, optional amount badge. */
const KidCard: React.FC<{ k: number; x: number; y: number; start?: number; nameAt?: number; val?: string | number; valAt?: number; greyAt?: number; w?: number; q?: number; plain?: boolean; valColor?: string }> = ({
  k, x, y, start = 0, nameAt = INF, val, valAt = 0, greyAt = INF, w = 400, q = INF, plain = false, valColor,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const col = plain ? DOT : KIDS[k].col;
  const grey = f >= greyAt;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 150, boxSizing: 'border-box', background: grey ? '#e9ebf1' : '#fff', border: `6px solid ${grey ? '#c5cad6' : col}`, borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (grey ? 0.75 : 1), transform: `scale(${Math.min(1.04, pop(f, start))})`, display: 'flex', alignItems: 'center', padding: '0 24px', gap: 18 }}>
      <svg width={100} height={100} viewBox="-55 -55 110 110"><Avatar col={grey ? '#c5cad6' : col} /></svg>
      <div style={{ flex: 1, fontSize: 56, fontWeight: 900, color: col, opacity: ease(f, nameAt, 8) }}>{KIDS[k].name}</div>
      {val !== undefined && (
        <div style={{ minWidth: 84, textAlign: 'center', background: valColor ?? col, color: '#fff', borderRadius: 999, padding: '0 20px', fontSize: 72, fontWeight: 900, opacity: ease(f, valAt, 8), transform: `scale(${Math.min(1.1, pop(f, valAt))})` }}>{val}</div>
      )}
      {f >= q && <div style={{ position: 'absolute', right: -24, top: -52, width: 88, height: 88, borderRadius: 44, background: '#fff', border: `7px solid ${RED}`, color: RED, fontSize: 70, fontWeight: 900, textAlign: 'center', lineHeight: '78px', transform: `scale(${Math.min(1.1, pop(f, q))})` }}>?</div>}
    </div>
  );
};
const CX = [60, 760, 1460]; // card left edges, width 400 (right edge 1860)

// ---------- the triangle of splits ----------
// dot (r, i): Mia has r, Leo has i, Sam has n - r - i. Row r (bottom = 0) has n - r + 1 dots.
type DS = { at?: number; cs?: [string, number][]; rings?: [string, number][]; gone?: number } | null;
const triPos = (n: number, r: number, i: number, cx: number, base: number, k: number) => ({ x: cx + (i - (n - r) / 2) * 56 * k, y: base - r * 48.5 * k });
const Tri: React.FC<{ n: number; cx: number; base: number; k: number; spec: (r: number, i: number, j: number) => DS; end?: number }> = ({ n, cx, base, k, spec, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const dots: React.ReactNode[] = [];
  for (let r = 0; r <= n; r++) {
    for (let i = 0; i <= n - r; i++) {
      const d = spec(r, i, n - r - i);
      if (!d) continue;
      const a = d.at ?? 0;
      if (f < a) continue;
      const { x, y } = triPos(n, r, i, cx, base, k);
      let fill = DOT;
      for (const [c, t] of d.cs ?? []) if (f >= t) fill = c;
      const away = d.gone !== undefined ? 1 - ease(f, d.gone, 12) : 1;
      if (away <= 0) continue;
      dots.push(
        <g key={`${r}-${i}`} transform={`translate(${x} ${y})`}>
          <circle r={13 * k * Math.min(1.15, pop(f, a)) * away} fill={fill} />
          {(d.rings ?? []).map(([c, t0], q) => (f >= t0 ? <circle key={q} r={21 * k * away} fill="none" stroke={c} strokeWidth={Math.max(3, 6 * k)} opacity={ease(f, t0, 8)} /> : null))}
        </g>,
      );
    }
  }
  return <Full style={{ opacity: 1 - ease(f, end - 7, 7) }}>{dots}</Full>;
};
/** Mia's amount, written left of row r. */
const RowLabels: React.FC<{ n: number; cx: number; base: number; k: number; at: (r: number) => number; end?: number }> = ({ n, cx, base, k, at: when, end = INF }) => (
  <>
    {Array.from({ length: n + 1 }, (_, r) => {
      const p = triPos(n, r, 0, cx, base, k);
      return <Label key={r} x={p.x - 40 * k} y={p.y - 30} right start={when(r)} end={end} size={52} color={GRN} weight={900}>{r}</Label>;
    })}
  </>
);
const Legend: React.FC<{ start: number; end?: number }> = ({ start, end }) => (
  <Label x={60} y={140} start={start} end={end} size={46} color={C.muted}>Row: Mia's candies. Dots: Leo 0, 1, 2...</Label>
);
const isCorner = (n: number, r: number, i: number) => (r === n && i === 0) || (r === 0 && (i === 0 || i === n));

/** Boxed amounts such as 7 0 0 (colour per kid). */
const Triple: React.FC<{ x: number; y: number; v: [number, number, number]; start: number; end?: number; ring?: number[]; ringAt?: number; strike?: number; size?: number }> = ({ x, y, v, start, end = INF, ring = [], ringAt = INF, strike = INF, size = 64 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {v.map((n, i) => (
        <div key={i} style={{ width: 84, height: 84, boxSizing: 'border-box', borderRadius: 18, background: KIDS[i].col, color: '#fff', fontSize: size, fontWeight: 900, textAlign: 'center', lineHeight: '84px', outline: ring.includes(i) && f >= ringAt ? `7px solid ${RED}` : 'none', outlineOffset: 5 }}>{n}</div>
      ))}
      {f >= strike && <div style={{ position: 'absolute', left: -14, top: 36, width: 300 * ease(f, strike, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%' }} />}
    </div>
  );
};

// ---------- the question card and the choice row ----------
const CHOICES = ['15', '18', '30', '33', '36'];
const LET = 'ABCDE';
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; n?: string; start?: number }> = ({ y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, n = '7', start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 600, lineHeight: 1.4, ...fadeUp(f, start, 8) }}>
      {mk(m1, 'Three kids')} share {mk(m2, `${n} identical candies`)}. {mk(m3, 'At most one kid gets no candies')}. In how many ways can the candies be shared?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{LET[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const PILE: [number, number][] = [[-120, 50], [-40, 50], [40, 50], [120, 50], [-80, 0], [0, 0], [80, 0]];
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Full>
        {PILE.map(([dx, dy], c) => (f >= at(scene, 0, 0.05 + c * 0.04) ? <Candy key={c} x={960 + dx * 1.3} y={290 + dy * 1.3} s={1.7 * Math.min(1.1, pop(f, at(scene, 0, 0.05 + c * 0.04)))} /> : null))}
      </Full>
      {[0, 1, 2].map((k) => <KidCard key={k} k={k} x={CX[k]} y={520} plain start={at(scene, 0, 0.3 + k * 0.08)} q={k === 2 ? at(scene, 0, 0.72) : INF} />)}
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0.05, 0.22, 0.4, 0.58, 0.78].map((t) => at(scene, 3, t));
  return (
    <>
      <QCard y={170} w={1800} sz={58} m1={at(scene, 1, 0.5)} m2={at(scene, 1, 0.78)} m3={at(scene, 2, 0.02)} />
      <ChoiceRow x={60} y={560} size={68} pulses={pulses} start={at(scene, 0, 0.5)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={44} y={140} />
    <ChoiceRow x={60} y={355} size={48} />
    <Chip x={1050} y={355} start={at(scene, 0, 0.5)} color={GRN} soft size={52}>Only the amounts matter</Chip>
    {[0, 1, 2].map((k) => <KidCard key={k} k={k} x={CX[k]} y={560} plain={false} nameAt={at(scene, 1, 0.6)} start={at(scene, 0, 0.7)} />)}
    <Chip x={60} y={745} start={at(scene, 2, 0.32)} color={OK} soft size={48}>✓ 0 kids with none</Chip>
    <Chip x={760} y={745} start={at(scene, 2, 0.7)} color={OK} soft size={48}>✓ 1 kid with none</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={480} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: all ways, then take away the bad ones ----------
const N7 = { n: 7, cx: 560, base: 740, k: 1.4 };
const Sol1All: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  // when each row of dots appears
  const rowAt = (r: number) =>
    r === 0 ? L(1, 0.2) : r === 1 ? L(2, 0.2) : L(3, 0.1 + (r - 2) * 0.13);
  const dotAt = (r: number, i: number) => (r === 0 ? L(1, 0.2 + i * 0.07) : r === 1 ? L(2, 0.25 + i * 0.07) : rowAt(r));
  return (
    <>
      <Tri {...N7} spec={(r, i) => ({ at: dotAt(r, i), cs: [[DOT, 0], ...(r <= 1 ? ([[r === 0 ? GRN : VIO, dotAt(r, i)]] as [string, number][]) : [])] })} />
      <RowLabels {...N7} at={rowAt} />
      {Array.from({ length: 8 }, (_, i) => <Label key={i} x={triPos(7, 0, i, N7.cx, N7.base, N7.k).x - 14} y={770} start={dotAt(0, i)} size={48} color={VIO} weight={900}>{i}</Label>)}
      <Legend start={L(1, 0.1)} />
      <Chip x={1010} y={200} start={L(0, 0.5)} color={GRN} size={54}>all ways − bad ways</Chip>
      <Chip x={1010} y={320} start={L(1, 0.85)} color={GRN} soft size={52}>Mia 0: 8 ways</Chip>
      <Chip x={1010} y={420} start={L(2, 0.85)} color={VIO} soft size={52}>Mia 1: 7 ways</Chip>
      <EqSplit x={950} y={560} size={68} parts={[[T`8 \,+`, L(4, 0.05)], [T`7 \,+`, L(4, 0.2)], [T`6 \,+`, L(4, 0.33)], [T`\cdots \,+`, L(4, 0.45)], [T`1`, L(4, 0.65)], [T`=\ 36`, L(4, 0.82)]]} lastColor={OK} />
    </>
  );
};

const Sol1Bad: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const cA = L(3, 0.3), cB = L(3, 0.5), cC = L(3, 0.7);
  return (
    <>
      <Tri {...N7} spec={(r, i) => {
        const col: [string, number][] = [[DOT, 0]];
        if (r === 7 && i === 0) col.push([RED, cA]);
        if (r === 0 && i === 7) col.push([RED, cB]);
        if (r === 0 && i === 0) col.push([RED, cC]);
        return { at: 0, cs: col, rings: isCorner(7, r, i) ? [[RED, r === 7 ? cA : i === 7 ? cB : cC]] : [] };
      }} />
      <Label x={80} y={140} start={0} size={46} color={C.muted}>The same triangle of ways</Label>
      <Chip x={1010} y={190} start={L(0, 0.55)} color={RED} size={52}>2 or more kids with none</Chip>
      <Triple x={1010} y={320} v={[0, 0, 0]} start={L(1, 0.3)} strike={L(1, 0.7)} />
      <Label x={1360} y={330} start={L(1, 0.3)} size={48} color={C.muted}>7 candies left over!</Label>
      <Triple x={1010} y={450} v={[7, 0, 0]} start={L(2, 0.35)} />
      <Label x={1360} y={460} start={L(2, 0.5)} size={48} color={RED}>2 kids with none</Label>
      <Label x={cA === 0 ? 0 : triPos(7, 7, 0, 560, 740, 1.4).x + 50} y={triPos(7, 7, 0, 560, 740, 1.4).y - 30} start={cA} size={50} color={RED} weight={900}>7 0 0</Label>
      <Label x={triPos(7, 0, 7, 560, 740, 1.4).x - 60} y={770} start={cB} size={50} color={RED} weight={900}>0 7 0</Label>
      <Label x={triPos(7, 0, 0, 560, 740, 1.4).x - 60} y={770} start={cC} size={50} color={RED} weight={900}>0 0 7</Label>
      <Chip x={1010} y={600} start={L(3, 0.8)} color={RED} soft size={56}>3 bad ways</Chip>
    </>
  );
};

const Sol1Answer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const f = useCurrentFrame();
  const shown = f >= L(1, 0.05);
  return (
    <>
      <Tri {...N7} spec={(r, i) => ({ at: 0, cs: [[isCorner(7, r, i) ? RED : DOT, 0]] })} />
      <EqSplit x={1010} y={300} size={90} parts={[[T`36`, L(0, 0.1)], [T`-`, L(0, 0.35)], [T`3`, L(0, 0.55)], [T`=`, L(0, 0.75)], [<span key="a" style={{ color: shown ? OK : C.ink }}>{shown ? '33' : '?'}</span>, L(0, 0.78)]]} />
      <ChoiceRow x={890} y={500} size={48} greenAt={L(1, 0.05)} start={L(0, 0.1)} />
      <Chime start={L(1, 0.95)} />
    </>
  );
};

// ---------- solution 2: count the good ways ----------
const Sol2Some: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const N4 = { n: 4, cx: 560, base: 720, k: 1.7 };
  return (
    <>
      <Chip x={60} y={150} start={L(0, 0.3)} color={GRN} soft size={50}>Case 1: every kid gets some</Chip>
      <Chip x={60} y={250} start={L(0, 0.7)} color={VIO} soft size={50}>Case 2: exactly one kid gets none</Chip>
      <Win from={L(1, 0)} to={L(2, 0)}>
        {[0, 1, 2].map((k) => <KidCard key={k} k={k} x={CX[k]} y={400} nameAt={0} val={1} valAt={L(1, 0.3 + k * 0.1)} />)}
        <Chip x={60} y={640} start={L(1, 0.75)} color={AMB} size={56}>4 candies left</Chip>
      </Win>
      <Tri {...N4} spec={(r, i) => ({ at: L(2, 0.1 + r * 0.1 + i * 0.02), cs: [[VIO, 0]] })} />
      <RowLabels {...N4} at={(r) => L(2, 0.1 + r * 0.1)} />
      <EqSplit x={1010} y={460} size={68} parts={[[T`5 \,+`, L(2, 0.2)], [T`4 \,+`, L(2, 0.4)], [T`3 \,+`, L(2, 0.52)], [T`2 \,+`, L(2, 0.62)], [T`1`, L(2, 0.72)], [T`=\ 15`, L(2, 0.84)]]} lastColor={GRN} />
    </>
  );
};

/** Mia's and Leo's amounts side by side. */
const Pair: React.FC<{ x: number; y: number; a: number; b: number; start: number }> = ({ x, y, a, b, start }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, opacity: ease(useCurrentFrame(), start, 8) }}>
    <div style={{ background: GRN, color: '#fff', borderRadius: 14, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900 }}>{a}</div>
    <div style={{ background: VIO, color: '#fff', borderRadius: 14, width: 80, textAlign: 'center', fontSize: 64, fontWeight: 900 }}>{b}</div>
  </div>
);

const Sol2One: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const pairs: [number, number][] = [[1, 6], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1]];
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} soft size={46}>Case 1: 15 ways</Chip>
      <Chip x={620} y={150} start={0} color={VIO} soft size={46}>Case 2: exactly one kid gets none</Chip>
      <Win from={0} to={L(3, 0)}>
        {[0, 1, 2].map((k) => <KidCard key={k} k={k} x={CX[k]} y={250} nameAt={0} greyAt={k === 2 ? L(0, 0.55) : INF} />)}
        <Chip x={60} y={430} start={L(0, 0.78)} color={VIO} size={52}>3 ways to pick</Chip>
        <Label x={60} y={540} start={L(1, 0.15)} size={44} color={C.muted}>Mia, Leo</Label>
        {pairs.map(([a, b], q) => (
          <Pair key={q} x={60 + q * 290} y={600} a={a} b={b} start={L(1, 0.3 + q * 0.09)} />
        ))}
        <Chip x={60} y={720} start={L(1, 0.88)} color={OK} size={52}>6 ways</Chip>
        <EqSplit x={700} y={700} size={70} parts={[[T`3 \,\times`, L(2, 0.05)], [T`6 \,=`, L(2, 0.15)], [T`18`, L(2, 0.25)]]} />
        <EqSplit x={1250} y={700} size={70} parts={[[T`15 \,+`, L(2, 0.4)], [T`18 \,=`, L(2, 0.52)], [T`33`, L(2, 0.62)]]} lastColor={OK} />
      </Win>
      <Chip x={60} y={330} start={L(3, 0.2)} color={GRN} size={56}>Only a few bad ways?</Chip>
      <Chip x={60} y={450} start={L(3, 0.5)} color={VIO} soft size={56}>Count them all, take the few away</Chip>
    </>
  );
};

// ---------- traps ----------
const TrapRow: React.FC<{ i: number; letter: string; val: string; start: number; children: React.ReactNode }> = ({ i, letter, val, start, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 60, top: 150 + i * 120, display: 'flex', alignItems: 'center', gap: 30, whiteSpace: 'nowrap', opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      <div style={{ background: RED, color: '#fff', borderRadius: 18, padding: '4px 26px', fontSize: 60, fontWeight: 900, minWidth: 190 }}>{letter} {val}</div>
      <div style={{ fontSize: 54, fontWeight: 800 }}>{children}</div>
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapRow i={0} letter="E" val="36" start={L(0, 0.4)}>every way, rule ignored</TrapRow>
      <TrapRow i={1} letter="C" val="30" start={L(1, 0.4)}><Tex tex={T`36 - 6`} size={56} /> <span style={{ color: C.muted }}>bad ways twice</span></TrapRow>
      <Triple x={1250} y={290} v={[7, 0, 0]} start={L(2, 0.3)} ring={[1, 2]} ringAt={L(2, 0.5)} />
      <Chip x={1100} y={400} start={L(2, 0.65)} color={AMB} soft size={52}>one way, not two</Chip>
      <TrapRow i={2} letter="A" val="15" start={L(3, 0.4)}>only case 1</TrapRow>
      <TrapRow i={3} letter="B" val="18" start={L(4, 0.35)}>only case 2</TrapRow>
      <Chip x={60} y={680} start={L(4, 0.7)} color={OK} soft size={52}>✓ Case 1</Chip>
      <Chip x={430} y={680} start={L(4, 0.78)} color={OK} soft size={52}>✓ Case 2</Chip>
      <Label x={820} y={690} start={L(4, 0.85)} size={48} color={C.muted}>at most one needs both</Label>
    </>
  );
};

// ---------- variant ----------
const VarCard: React.FC<{ w: number; sz?: number; s1?: number; s2?: number }> = ({ w, sz = 56, s1 = INF, s2 = INF }) => <QCard y={230} w={w} sz={sz} n="6" m2={s1} m3={s2} />;
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VarCard w={1800} s1={at(scene, 0, 0.45)} s2={at(scene, 0, 0.7)} />
    {[0, 1, 2].map((k) => <KidCard key={k} k={k} x={CX[k]} y={540} plain start={at(scene, 0, 0.2 + k * 0.05)} />)}
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={52}>Your turn!</Chip>
    <VarCard w={1240} sz={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const N6 = { n: 6, cx: 520, base: 740, k: 1.5 };
const VarAnswer: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const N3 = { n: 3, cx: 520, base: 720, k: 1.8 };
  const bad = [L(1, 0.35), L(1, 0.55), L(1, 0.75)];
  return (
    <>
      <Tri {...N6} end={L(4, 0)} spec={(r, i) => {
        const col: [string, number][] = [[DOT, 0]];
        if (r === 6 && i === 0) col.push([RED, bad[0]]);
        if (r === 0 && i === 6) col.push([RED, bad[1]]);
        if (r === 0 && i === 0) col.push([RED, bad[2]]);
        return { at: L(0, 0.1 + r * 0.1), cs: col, rings: isCorner(6, r, i) ? [[RED, r === 6 ? bad[0] : i === 6 ? bad[1] : bad[2]]] : [] };
      }} />
      <Win from={0} to={L(4, 0)}>
        <RowLabels {...N6} at={(r) => L(0, 0.1 + r * 0.1)} />
        <EqSplit x={1010} y={190} size={64} parts={[[T`7 \,+`, L(0, 0.1)], [T`6 \,+`, L(0, 0.25)], [T`5 \,+`, L(0, 0.4)], [T`\cdots \,+`, L(0, 0.55)], [T`1`, L(0, 0.68)], [T`=\ 28`, L(0, 0.8)]]} />
        <Chip x={1010} y={320} start={L(1, 0.2)} color={RED} soft size={50}>1 kid takes all 6: 3 ways</Chip>
        <EqSplit x={1010} y={450} size={80} parts={[[T`28`, L(2, 0.1)], [T`-`, L(2, 0.3)], [T`3`, L(2, 0.5)], [T`=`, L(2, 0.7)], [<span key="a" style={{ color: useCurrentFrame() >= L(3, 0.05) ? OK : C.ink }}>{useCurrentFrame() >= L(3, 0.05) ? '25' : '?'}</span>, L(2, 0.72)]]} />
      </Win>
      <Tri {...N3} end={L(5, 0)} spec={(r, i) => ({ at: L(4, 0.25 + r * 0.08 + i * 0.02), cs: [[VIO, 0]] })} />
      <Win from={L(4, 0)}>
        <Chip x={60} y={160} start={L(4, 0.1)} end={L(5, 0)} color={AMB} size={52}>1 each first: 3 left</Chip>
        <EqSplit x={1010} y={300} size={68} parts={[[T`4 \,+`, L(4, 0.5)], [T`3 \,+`, L(4, 0.62)], [T`2 \,+`, L(4, 0.72)], [T`1`, L(4, 0.8)], [T`=\ 10`, L(4, 0.9)]]} lastColor={GRN} />
        <Chip x={1010} y={430} start={L(5, 0.05)} color={VIO} soft size={50}>exactly one kid with none</Chip>
        <Label x={60} y={250} start={L(5, 0.02)} size={48} color={C.muted}>Mia, Leo (Sam gets none)</Label>
        {[1, 2, 3, 4, 5].map((a, q) => <Pair key={a} x={60 + (q % 3) * 290} y={340 + Math.floor(q / 3) * 130} a={a} b={6 - a} start={L(5, 0.04 + q * 0.03)} />)}
        <Chip x={60} y={620} start={L(5, 0.21)} color={OK} size={52}>5 ways</Chip>
        <EqSplit x={1010} y={550} size={72} parts={[[T`3 \,\times`, L(5, 0.27)], [T`5 \,=`, L(5, 0.35)], [T`15`, L(5, 0.43)]]} />
        <EqSplit x={1010} y={670} size={72} parts={[[T`10 \,+`, L(5, 0.5)], [T`15 \,=`, L(5, 0.62)], [T`25`, L(5, 0.72)]]} lastColor={OK} />
      </Win>
      <Chime start={L(3, 0.95)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  const P = { n: 7, cx: 960, base: 700, k: 1.3 };
  const gone = L(0, 0.7);
  return (
    <>
      <Win from={0} to={L(2, 0)}>
        <Tri {...P} spec={(r, i) => {
          const c = isCorner(7, r, i);
          return { at: 0, cs: [[DOT, 0], ...(c ? ([[RED, L(0, 0.45)]] as [string, number][]) : [])], rings: c ? [[RED, L(0, 0.45)]] : [], gone: c ? gone : undefined };
        }} />
        <Chip x={560} y={150} start={L(0, 0.1)} color={GRN} size={56}>all ways − the few bad ones</Chip>
      </Win>
      <Win from={L(1, 0)} to={L(2, 0)}>
        <Chip x={560} y={770} start={L(1, 0.2)} color={VIO} size={56}>at most one = 0 or 1</Chip>
      </Win>
      <SignOff start={L(2, 0.1)} text="See you next time!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': Sol1All,
  'sol1-bad': Sol1Bad,
  'sol1-answer': Sol1Answer,
  'sol2-some': Sol2Some,
  'sol2-one': Sol2One,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a pile of 7 candies above three cards, the last one dark with a red "?". No split, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who Gets', <span key="u" style={{ color: RED }}>Nothing?</span>]}>
    <svg width={640} height={600} viewBox="0 0 640 600">
      {PILE.map(([dx, dy], c) => <Candy key={c} x={320 + dx * 1.45} y={130 + dy * 1.4} s={1.9} />)}
      {[0, 1, 2].map((k) => {
        const x = 40 + k * 195;
        return (
          <g key={k} transform={`translate(${x} 330)`}>
            <rect width={175} height={200} rx={28} fill={k === 2 ? '#d9dce5' : '#fff'} stroke={k === 2 ? '#aab0bf' : KIDS[k].col} strokeWidth={8} />
            <g transform="translate(87 85) scale(1.35)"><Avatar col={k === 2 ? '#aab0bf' : KIDS[k].col} /></g>
          </g>
        );
      })}
      <circle cx={512} cy={330} r={56} fill="#fff" stroke={RED} strokeWidth={8} />
      <text textAnchor="middle" x={512} y={365} fontSize={92} fontWeight={900} fill={RED}>?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
