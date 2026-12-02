import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-street-coin-walk';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MUT = '#9aa1b3';
const PX0 = 960; // left edge of the work panel

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, nth = 0, off = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- html building blocks ----------
type Part = [string | React.ReactNode, number, number?];
/** Several parts on one baseline, each appearing at its own frame (and optionally leaving at its third value). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s, e], i) => {
        if (f < s || (e !== undefined && f >= e)) return null;
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
          </span>
        );
      })}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-3deg)', transformOrigin: '0 50%', opacity: 1 - ease(f, end - 7, 7) }} />;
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
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 3 ? 84 : 100, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** A coin as an html disc (optionally flipping into a letter). */
const HCoin: React.FC<{ x: number; y: number; start: number; flipAt?: number; letter?: string; red?: boolean; size?: number; end?: number }> = ({ x, y, start, flipAt = INF, letter = '', red = false, size = 104, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const fl = Math.min(1, Math.max(0, (f - flipAt) / 14));
  const sx = f >= flipAt ? Math.abs(Math.cos(Math.PI * 2 * fl)) : 1;
  const show = f >= flipAt + 7;
  const col = letter === 'U' ? VIO : GRN;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, borderRadius: '50%', boxSizing: 'border-box', transform: `scale(${pop(f, start)}) scaleX(${Math.max(0.05, sx)})`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: show ? '#fff' : '#f8d56b', border: `7px solid ${show ? (red ? RED : col) : '#d9a920'}`, fontSize: 60, fontWeight: 900, color: red ? RED : col, boxShadow: '0 4px 14px rgba(30,40,80,0.12)' }}>
      {show ? letter : ''}
    </div>
  );
};

/** A string of R / U tiles. */
const StrRow: React.FC<{ x: number; y: number; s: string; start: number; end?: number; tile?: number; dim?: boolean; markRed?: number }> = ({ x, y, s, start, end = INF, tile = 78, dim = false, markRed = -1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 10, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) * (dim ? 0.5 : 1), transform: `translateY(${(1 - ease(f, start, 10)) * 14}px)` }}>
      {s.split('').map((ch, i) => (
        <div key={i} style={{ width: tile, height: tile, boxSizing: 'border-box', borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
          background: ch === 'U' ? VIO : '#fff', color: ch === 'U' ? '#fff' : i === markRed ? RED : GRN, border: `5px solid ${ch === 'U' ? VIO : i === markRed ? RED : GRN}` }}>{ch}</div>
      ))}
    </div>
  );
};

// ---------- the street grid (svg, main position) ----------
type P2 = [number, number];
const px = (p: P2): P2 => [300 + 150 * p[0], 760 - 150 * p[1]];
const X = (i: number) => 300 + 150 * i;
const Y = (j: number) => 760 - 150 * j;

const GridSVG: React.FC<{ tx?: number; ty?: number; s?: number; pMode?: 'green' | 'grey'; qAt?: number; pPulse?: number[]; labelPx?: number; children?: React.ReactNode }> = ({
  tx = 0, ty = 0, s = 1, pMode = 'green', qAt = INF, pPulse = [], labelPx = 52, children,
}) => {
  const f = useCurrentFrame();
  const L = labelPx / s;
  const green = pMode === 'green';
  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform={`translate(${tx} ${ty}) scale(${s})`}>
        {[0, 1, 2, 3].map((i) => <line key={`v${i}`} x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(3)} stroke="#333" strokeWidth={6} strokeLinecap="square" />)}
        {[0, 1, 2, 3].map((j) => <line key={`h${j}`} x1={X(0)} y1={Y(j)} x2={X(3)} y2={Y(j)} stroke="#333" strokeWidth={6} strokeLinecap="square" />)}
        {pPulse.map((p, k) => {
          const e = Math.min(1, Math.max(0, (f - p) / 26));
          return e > 0 && e < 1 ? <circle key={k} cx={X(3)} cy={Y(1)} r={14 + 56 * e} fill="none" stroke={GRN} strokeWidth={8} opacity={1 - e} /> : null;
        })}
        {children}
        <circle cx={X(3)} cy={Y(1)} r={green ? 15 : 11} fill={green ? GRN : MUT} />
        {qAt < INF && f >= qAt && <circle cx={X(3)} cy={Y(2)} r={18 * pop(f, qAt)} fill={VIO} stroke="#fff" strokeWidth={4} />}
        <text x={X(0) - 28} y={Y(0) + 14} fontSize={L} fontWeight={900} fill={C.ink} textAnchor="end">A</text>
        <text x={X(3) + 30} y={Y(3) - 24} fontSize={L} fontWeight={900} fill={C.ink}>B</text>
        <text x={X(3) + 30} y={Y(1) + 18} fontSize={L} fontWeight={900} fill={green ? GRN : MUT}>P</text>
        {qAt < INF && f >= qAt && <text x={X(3) + 30} y={Y(2) + 18} fontSize={L} fontWeight={900} fill={VIO} opacity={ease(f, qAt, 8)}>Q</text>}
      </g>
    </svg>
  );
};

/** svg text with a halo so street lines never cut through it. */
const STxt: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, anchor = 'middle', children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <text x={x} y={y} fontSize={size} fontWeight={900} fill={color} textAnchor={anchor} stroke={C.bg} strokeWidth={14} paintOrder="stroke" strokeLinejoin="round" opacity={ease(f, start, 8) * (1 - ease(f, end - 7, 7))}>{children}</text>;
};

/** A rounded tag on the grid. */
const STag: React.FC<{ x: number; y: number; w: number; start: number; end?: number; color: string; soft?: boolean; children: React.ReactNode }> = ({ x, y, w, start, end = INF, color, soft = false, children }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`} opacity={1 - ease(f, end - 7, 7)}>
      <rect x={-w / 2} y={-36} width={w} height={72} rx={36} fill={soft ? '#fff' : color} stroke={color} strokeWidth={5} />
      <text x={0} y={17} fontSize={50} fontWeight={900} fill={soft ? color : '#fff'} textAnchor="middle">{children}</text>
    </g>
  );
};

const Seg: React.FC<{ a: P2; b: P2; start: number; dur?: number; end?: number; color: string; w?: number; dash?: string; op?: number; dimAt?: number; dimTo?: number }> = ({
  a, b, start, dur = 14, end = INF, color, w = 14, dash, op = 1, dimAt = INF, dimTo = 0.3,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x1, y1] = px(a);
  const [x2, y2] = px(b);
  const p = ease(f, start, dur);
  const o = op * (1 - ease(f, end - 7, 7)) * (1 - (1 - dimTo) * ease(f, dimAt, 10));
  return <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={o} />;
};

/** A route drawn segment by segment (starts[k] = when segment k begins). */
const Route: React.FC<{ pts: P2[]; starts: number[]; color: string; w?: number; end?: number; dimAt?: number; dimTo?: number; op?: number }> = ({ pts, starts, color, w = 14, end = INF, dimAt = INF, dimTo = 0.3, op = 1 }) => (
  <>
    {pts.slice(1).map((p, k) => <Seg key={k} a={pts[k]} b={p} start={starts[k]} color={color} w={w} end={end} dimAt={dimAt} dimTo={dimTo} op={op} />)}
  </>
);

const Arr: React.FC<{ a: P2; b: P2; start: number; end?: number; color: string; w?: number; dur?: number; head?: number; op?: number }> = ({ a, b, start, end = INF, color, w = 10, dur = 12, head = 26, op = 1 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, dur);
  const tx = a[0] + (b[0] - a[0]) * p;
  const ty = a[1] + (b[1] - a[1]) * p;
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const hp = [[tx, ty], [tx - head * Math.cos(ang - 0.45), ty - head * Math.sin(ang - 0.45)], [tx - head * Math.cos(ang + 0.45), ty - head * Math.sin(ang + 0.45)]];
  return (
    <g opacity={op * (1 - ease(f, end - 7, 7))}>
      <line x1={a[0]} y1={a[1]} x2={tx - 8 * Math.cos(ang)} y2={ty - 8 * Math.sin(ang)} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <polygon points={hp.map((q) => q.join(',')).join(' ')} fill={color} />
    </g>
  );
};

const CoinI: React.FC<{ x: number; y: number; start: number; end?: number; r?: number; slash?: boolean; flip?: [number, number] }> = ({ x, y, start, end = INF, r = 22, slash = false, flip }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const sy = flip && f >= flip[0] && f < flip[1] ? Math.max(0.12, Math.abs(Math.cos((f - flip[0]) / 4))) : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${pop(f, start)} ${pop(f, start) * sy})`} opacity={1 - ease(f, end - 7, 7)}>
      <circle r={r} fill={slash ? '#e3e6ee' : '#f8d56b'} stroke={slash ? MUT : '#d9a920'} strokeWidth={5} />
      {!slash && <circle r={r * 0.55} fill="none" stroke="#d9a920" strokeWidth={3} />}
      {slash && <line x1={-r * 0.8} y1={r * 0.8} x2={r * 0.8} y2={-r * 0.8} stroke={RED} strokeWidth={6} strokeLinecap="round" />}
    </g>
  );
};

const Ring: React.FC<{ at: P2; start: number; end?: number; color?: string; r?: number }> = ({ at: p, start, end = INF, color = AMB, r = 34 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const [x, y] = px(p);
  const k = ease(f, start, 10);
  return <circle cx={x} cy={y} r={r + (1 - k) * 20 + 3 * Math.sin((f - start) / 5)} fill="none" stroke={color} strokeWidth={9} opacity={k * (1 - ease(f, end - 7, 7))} />;
};

/** The walking token: steps = [i, j, arrival frame]; slides along streets, never diagonally. */
const Token: React.FC<{ steps: [number, number, number][]; end?: number }> = ({ steps, end = INF }) => {
  const f = useCurrentFrame();
  if (f < steps[0][2] || f >= end) return null;
  let [x, y] = px([steps[0][0], steps[0][1]]);
  for (let k = 1; k < steps.length; k++) {
    const [x0, y0] = px([steps[k - 1][0], steps[k - 1][1]]);
    const [x1, y1] = px([steps[k][0], steps[k][1]]);
    const e = ease(f, steps[k][2] - 12, 12);
    x += (x1 - x0) * e;
    y += (y1 - y0) * e;
  }
  return <circle cx={x} cy={y} r={20 * pop(f, steps[0][2])} fill={VIO} stroke="#fff" strokeWidth={5} />;
};

const FORCED: P2[] = [[3, 0], [3, 1], [3, 2], [0, 3], [1, 3], [2, 3]];
/** The six corners where the coin is useless: slashed coin + the forced direction. */
const Forced: React.FC<{ coin: number[]; arrow: number[]; end?: number }> = ({ coin, arrow, end = INF }) => (
  <>
    {FORCED.map((p, k) => {
      const [x, y] = px(p);
      const right = k < 3; // right edge: forced up; top edge: forced right
      return (
        <g key={k}>
          <CoinI x={right ? x - 46 : x + 46} y={right ? y - 40 : y + 46} start={coin[k]} end={end} slash />
          <Arr a={[x, y]} b={right ? [x, y - 78] : [x + 78, y]} start={arrow[k]} end={end} color={GRN} w={12} />
        </g>
      );
    })}
  </>
);

// ---------- question card and the five value chips (no letters: A and B are corners) ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = PX0 - 60, y = 130, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      Ava walks {mk(m1, 'from A to B')} along the streets. {mk(m2, 'At each corner she flips a fair coin to move right or up; if one of these would leave the grid, she takes the other.')} What is the probability that she {mk(m3, 'passes through P')}?
    </div>
  );
};
const CHOICES = [T`\dfrac{3}{16}`, T`\dfrac{1}{5}`, T`\dfrac{1}{4}`, T`\dfrac{5}{16}`, T`\dfrac{3}{8}`];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, alignItems: 'center', ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : C.line}`, borderRadius: 20, padding: '6px 20px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', transform: `scale(${(1 + 0.12 * p) * gp})` }}>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green && <span style={{ fontSize: 52, fontWeight: 900 }}>✓</span>}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const u = wf(scene, 0, 'useless');
  return (
    <>
      <GridSVG tx={435}>
        <Forced coin={FORCED.map((_, k) => u + k * 7)} arrow={FORCED.map((_, k) => u + k * 7 + 4)} />
      </GridSVG>
      <Chip x={1500} y={500} center start={wf(scene, 0, 'guess')} color={VIO} size={60}>Guess!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wf(scene, 4, 'three'), wf(scene, 4, 'one'), wf(scene, 4, 'one', 1), wf(scene, 4, 'five', 1), wf(scene, 4, 'three', 1)];
  const aT = wf(scene, 1, 'ava');
  return (
    <>
      <GridSVG tx={435 * (1 - k)} pPulse={[wf(scene, 3, 'point')]}>
        <Token steps={[[0, 0, aT]]} />
        <CoinI x={236} y={686} start={wf(scene, 2, 'coin')} r={26} flip={[wf(scene, 2, 'coin'), wf(scene, 2, 'right') - 4]} />
        <Arr a={px([0, 0])} b={[X(0) + 96, Y(0)]} start={wf(scene, 2, 'right')} color={GRN} w={12} />
        <Arr a={px([0, 0])} b={[X(0), Y(0) - 96]} start={wf(scene, 2, 'up')} color={GRN} w={12} />
      </GridSVG>
      <QCard w={980} sz={48} m1={wf(scene, 1, 'from')} m2={wf(scene, 2, 'fair')} m3={wf(scene, 3, 'passes')} />
      <ChoiceRow x={PX0 - 60} y={596} start={14} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const r0 = wf(scene, 1, 'right');
  const t0 = wf(scene, 1, 'top');
  const c1 = wf(scene, 1, 'up');
  const c2 = wf(scene, 1, 'right', 1);
  const t3 = wf(scene, 0, 'three');
  const t1 = wf(scene, 0, 'one', 0);
  const L2 = at(scene, 1);
  const coin = [r0, r0 + 14, r0 + 28, t0, t0 + 8, t0 + 16];
  const arrow = [c1, c1 + 5, c1 + 10, c2, c2 + 5, c2 + 10];
  return (
    <>
      <GridSVG>
        <Seg a={[0, 0]} b={[3, 0]} start={t3} color={AMB} w={12} dash="2 22" end={L2} />
        <Seg a={[3, 0]} b={[3, 1]} start={t1} color={AMB} w={12} dash="2 22" end={L2} />
        <STxt x={X(1.5)} y={Y(0) + 62} start={t3} end={L2} color="#b97806">3 right</STxt>
        <STxt x={X(3) - 78} y={Y(0) - 62} start={t1} end={L2} color="#b97806">1 up</STxt>
        <Forced coin={coin} arrow={arrow} />
      </GridSVG>
      <QCard w={980} sz={48} />
      <ChoiceRow x={PX0 - 60} y={596} />
      <Chip x={PX0 - 60} y={745} start={wf(scene, 1, 'six')} color={GRN} soft size={52}>6 useless coins</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <GridSVG tx={-80} ty={48} s={0.62} />
    <QCard x={470} w={880} sz={48} />
    <ChoiceRow x={470} y={660} size={52} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: two ways into P ----------
const Ways: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  return (
    <>
      <GridSVG>
        <Ring at={[3, 1]} start={l(0, 'into')} color={GRN} r={24} />
        <Seg a={[2, 1]} b={[3, 1]} start={l(0, 'two')} color={AMB} w={26} op={0.7} />
        <Seg a={[3, 0]} b={[3, 1]} start={l(0, 'corners')} color={AMB} w={26} op={0.7} />
        <STxt x={X(2)} y={Y(1) + 62} start={l(1, 'left')} color={VIO}>left of P</STxt>
        <STxt x={X(3) + 34} y={Y(0) + 52} start={l(1, 'below')} anchor="start" color={VIO}>below P</STxt>
        <Arr a={px([2, 1])} b={px([3, 1])} start={l(1, 'right')} color={GRN} w={10} />
        <STxt x={X(2.5)} y={Y(1) - 40} start={l(1, 'right')} color={GRN}>right</STxt>
        <Arr a={px([3, 0])} b={px([3, 1])} start={l(1, 'up')} color={GRN} w={10} />
        <STxt x={X(3) + 34} y={Y(0.5) + 18} start={l(1, 'up')} anchor="start" color={GRN}>up</STxt>
      </GridSVG>
      <Chip x={PX0} y={170} start={l(0, 'two')} color={GRN} size={56}>2 ways in</Chip>
      <Label x={PX0} y={300} start={l(2, 'find')} size={56}>chance of passing P</Label>
      <Label x={PX0 + 40} y={385} start={l(2, 'each')} size={56} color={GRN}>= chance via left</Label>
      <Label x={PX0 + 40} y={470} start={l(2, 'add')} size={56} color={VIO}>+ chance via below</Label>
    </>
  );
};

// ---------- solution 1: the corner left of P ----------
const SolLeft: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const r1 = [l(1, 'right'), l(1, 'right', 1), l(1, 'up')];
  const r2 = [l(1, 'right', 2), l(1, 'up', 1), l(1, 'right', 3)];
  const r3 = [l(1, 'up', 2), l(1, 'right', 4), l(1, 'right', 5)];
  const c1 = l(2, 'three'), c2 = l(2, 'coin'), c3 = l(2, 'flips');
  return (
    <>
      <GridSVG>
        <Ring at={[2, 1]} start={l(0, 'corner')} color={AMB} />
        <Seg a={[0, 0]} b={[2, 0]} start={l(0, 'two')} color={AMB} w={12} dash="2 22" end={L2} />
        <Seg a={[2, 0]} b={[2, 1]} start={l(0, 'one')} color={AMB} w={12} dash="2 22" end={L2} />
        <STxt x={X(1)} y={Y(0) + 62} start={l(0, 'two')} end={L2} color="#b97806">2 right</STxt>
        <STxt x={X(2) - 70} y={Y(0) - 62} start={l(0, 'one')} end={L2} color="#b97806">1 up</STxt>
        {/* L2: three routes, each in its own shade */}
        <Route pts={[[0, 0], [1, 0], [2, 0], [2, 1]]} starts={r1} color="#4d33d6" end={L3} />
        <Route pts={[[0, 0], [1, 0], [1, 1], [2, 1]]} starts={r2} color="#8b74ff" end={L3} />
        <Route pts={[[0, 0], [0, 1], [1, 1], [2, 1]]} starts={r3} color="#b9a9ff" end={L3} />
        {/* L3: one route with three coins */}
        <Route pts={[[0, 0], [1, 0], [2, 0], [2, 1]]} starts={[L3, L3, L3]} color="#4d33d6" end={L4} />
        <CoinI x={X(0) + 36} y={Y(0) - 40} start={c1} end={L4} />
        <CoinI x={X(1) + 36} y={Y(0) - 40} start={c2} end={L4} />
        <CoinI x={X(2) + 36} y={Y(0) - 40} start={c3} end={L4} />
        <STag x={X(2) - 6} y={Y(1) - 80} w={150} start={l(3, 'eight')} color={GRN}>3/8</STag>
        {/* L5 */}
        <CoinI x={X(2) - 46} y={Y(1) + 42} start={l(4, 'one')} />
        <Arr a={px([2, 1])} b={px([3, 1])} start={l(4, 'right')} color={GRN} w={12} />
      </GridSVG>
      <Chip x={PX0} y={170} start={l(0, 'three')} color={GRN} size={56}>3 routes</Chip>
      <StrRow x={PX0} y={270} s="RRU" start={r1[0]} />
      <StrRow x={PX0 + 310} y={270} s="RUR" start={r2[0]} />
      <StrRow x={PX0 + 620} y={270} s="URR" start={r3[0]} />
      <EqSplit x={PX0} y={385} end={L4} parts={[[T`\dfrac12 \times`, c1], [T`\dfrac12 \times`, c2], [T`\dfrac12 =`, c3], [T`\dfrac18`, l(2, 'eight')]]} lastColor={GRN} />
      <EqSplit x={PX0} y={385} parts={[[T`3 \times`, l(3, 'three')], [T`\dfrac18 =`, l(3, 'routes')], [T`\dfrac38`, l(3, 'three', 1)]]} lastColor={GRN} />
      <EqSplit x={PX0} y={545} parts={[[T`\dfrac38 \times`, l(4, 'three')], [T`\dfrac12 =`, l(4, 'times')], [T`\dfrac{3}{16}`, l(4, 'three', 1)]]} lastColor={GRN} />
      <Chip x={PX0} y={735} start={l(4, 'sixteen')} color={GRN} soft size={52}>via left: 3/16</Chip>
    </>
  );
};

// ---------- solution 1: the corner below P ----------
const SolBelow: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const r = [l(1, 'right'), l(1, 'right', 1), l(1, 'right', 2)];
  return (
    <>
      <GridSVG>
        <Ring at={[3, 0]} start={l(0, 'below')} color={AMB} />
        <Seg a={[0, 0]} b={[3, 0]} start={l(0, 'three')} color={AMB} w={12} dash="2 22" end={L2} />
        <STxt x={X(1.5)} y={Y(0) + 62} start={l(0, 'three')} end={L2} color="#b97806">3 right</STxt>
        <Route pts={[[0, 0], [1, 0], [2, 0], [3, 0]]} starts={r} color="#4d33d6" />
        <STag x={X(3) + 110} y={Y(0) + 10} w={150} start={l(1, 'eight')} color={GRN}>1/8</STag>
        {/* L3: the coin at D, its right would leave the grid */}
        <CoinI x={X(3) - 46} y={Y(0) - 42} start={l(2, 'a')} flip={[l(2, 'a'), l(2, 'right') + 14]} />
        <Arr a={px([3, 0])} b={[X(3) + 100, Y(0)]} start={l(2, 'right')} end={l(2, 'would') + 30} color={RED} w={12} />
        <Arr a={px([3, 0])} b={px([3, 1])} start={l(2, 'so')} color={OK} w={14} />
        <STxt x={X(3) + 34} y={Y(0.5) + 18} start={l(2, 'up')} anchor="start" color={OK}>×1</STxt>
      </GridSVG>
      <EqSplit x={PX0} y={330} end={L3} parts={[[T`\dfrac12 \times`, l(1, 'three')], [T`\dfrac12 \times`, l(1, 'three', 0, 8)], [T`\dfrac12 =`, l(1, 'three', 0, 16)], [T`\dfrac18`, l(1, 'eight')]]} lastColor={GRN} />
      <Chip x={PX0} y={500} start={l(2, 'every')} color={GRN} soft size={52}>via below: 1/8</Chip>
      <Label x={PX0} y={620} start={l(2, 'right')} end={l(2, 'so')} size={52} color={RED}>right: off the grid</Label>
    </>
  );
};

// ---------- solution 1: add ----------
const SolAdd: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const L3 = at(scene, 2);
  const end = lineEnd(scene, 2);
  return (
    <>
      <GridSVG>
        <Ring at={[3, 1]} start={0} color={GRN} r={24} />
        <Arr a={px([2, 1])} b={px([3, 1])} start={l(0, 'add')} color={GRN} w={10} />
        <Arr a={px([3, 0])} b={px([3, 1])} start={l(0, 'add', 0, 6)} color={GRN} w={10} />
      </GridSVG>
      <EqSplit x={PX0} y={160} size={72} parts={[[T`\dfrac18 =`, l(0, 'one')], [T`\dfrac{2}{16}`, l(0, 'two', 1)]]} />
      <EqSplit x={PX0} y={390} size={72} parts={[[T`\dfrac{3}{16} +`, l(1, 'three')], [T`\dfrac{2}{16} =`, l(1, 'two')], ['?', l(1, 'total'), L3], [T`\dfrac{5}{16}`, L3]]} lastColor={OK} />
      <Badge x={1700} y={210} value="5/16" start={end} />
      <Win from={L3} to={INF}>
        <Confetti x={1560} y={520} start={end} seed={5} />
      </Win>
      <ChoiceRow x={PX0} y={660} greenAt={L3} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: four coins ----------
const Coins: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const ex = 'RURR';
  const cx = (k: number) => PX0 + k * 130;
  const fl = l(0, 'follows');
  const q = [l(0, 'four'), l(0, 'four', 0, 8), l(0, 'coins'), l(0, 'before')];
  return (
    <>
      <GridSVG>
        <Route pts={[[0, 0], [1, 0], [2, 0], [3, 0]]} starts={[L2 + 8, L2 + 22, L2 + 36]} color="#4d33d6" end={L3} />
        <Seg a={[3, 0]} b={[3, 1]} start={l(1, 'forced')} color="#4d33d6" end={L3} />
        <Token steps={[[0, 0, L2], [1, 0, L2 + 20], [2, 0, L2 + 34], [3, 0, L2 + 48], [3, 1, l(1, 'forced') + 12]]} end={L3} />
      </GridSVG>
      {ex.split('').map((ch, k) => (
        <HCoin key={k} x={cx(k)} y={230} start={q[k]} flipAt={fl + k * 9} letter={ch} end={L2} />
      ))}
      {'RRRR'.split('').map((ch, k) => (
        <HCoin key={`b${k}`} x={cx(k)} y={230} start={L2} flipAt={L2 + 2} letter={ch} red={k === 3} end={INF} />
      ))}
      <Label x={cx(3) - 20} y={350} start={l(1, 'skips')} size={52} color={RED}>skip: off grid</Label>
      <Strike x={cx(3)} y={282} w={104} start={l(1, 'skips')} />
      <Label x={PX0} y={480} start={l(2, 'passes')} size={56}>pass P when:</Label>
      <Label x={PX0 + 40} y={560} start={l(2, 'three')} size={56} color={GRN}>3 rights before the 2nd up</Label>
      <Label x={PX0} y={680} start={l(3, 'four')} size={56}>4 coins:</Label>
      <Label x={PX0 + 40} y={760} start={l(3, 'at')} size={56} color={GRN}>at least 3 R</Label>
    </>
  );
};

// ---------- solution 2: count ----------
const Count: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const L2 = at(scene, 1), L5 = at(scene, 4);
  const rows = ['URRR', 'RURR', 'RRUR', 'RRRU'];
  const st = [l(0, 'first'), l(0, 'second'), l(0, 'third'), l(0, 'fourth')];
  return (
    <>
      <Win from={0} to={L5}>
        {rows.map((s, k) => <StrRow key={k} x={150} y={170 + k * 100} s={s} start={st[k]} />)}
        <StrRow x={150} y={570} s="RRRR" start={l(1, 'one')} />
        <Label x={545} y={190} start={st[0]} size={52} color={MUT}>U is 1st</Label>
        <Label x={545} y={290} start={st[1]} size={52} color={MUT}>2nd</Label>
        <Label x={545} y={390} start={st[2]} size={52} color={MUT}>3rd</Label>
        <Label x={545} y={490} start={st[3]} size={52} color={MUT}>4th</Label>
        <Chip x={150} y={700} start={l(0, 'four')} end={L2} color={GRN} size={60}>4 strings</Chip>
        <Chip x={150} y={700} start={l(1, 'five')} color={OK} size={60}>5 strings</Chip>
        <EqSplit x={PX0 + 20} y={250} parts={[[T`2 \times 2 \times 2 \times 2 =`, l(2, 'four')], [T`16`, l(2, 'sixteen')]]} end={INF} />
        <Label x={PX0 + 20} y={360} start={l(2, 'all')} size={52} color={MUT}>all equally likely</Label>
        <EqSplit x={PX0 + 20} y={470} size={110} parts={[[T`\dfrac{5}{16}`, l(3, 'five')]]} lastColor={OK} />
        <Label x={PX0 + 340} y={500} start={l(3, 'same')} size={56} color={OK}>same answer!</Label>
      </Win>
      <Win from={L5} to={INF}>
        <Label x={960} y={260} center start={L5 + 4} size={64} weight={900}>Use it for a race:</Label>
        <Chip x={960} y={400} center start={l(4, 'three', 0)} color={VIO} size={72}>3 R before 2 U</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ tex: string; note: string; from: number; to: number; strikeAt: number }> = ({ tex, note, from, to, strikeAt }) => (
  <>
    <Card x={PX0 - 60} y={130} w={960} h={180} start={from} end={to} />
    <Win from={from} to={to}>
      <div style={{ position: 'absolute', left: PX0 - 20, top: 140, width: 150, height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Tex tex={tex} size={60} color={RED} />
      </div>
      <div style={{ position: 'absolute', left: PX0 + 150, top: 190, width: 700, fontSize: 48, fontWeight: 800, color: C.ink, lineHeight: 1.2 }}>{note}</div>
    </Win>
    <Strike x={PX0 - 20} y={214} w={130} start={strikeAt} end={to} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const A1 = at(scene, 1), A2 = at(scene, 2), A3 = at(scene, 3), A4 = at(scene, 4), A6 = at(scene, 6);
  const A5 = at(scene, 5);
  const q = l(1, 'four');
  const fan: [string, P2[], string][] = [
    ['URRR', [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1]], '#4d33d6'],
    ['RURR', [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1]], '#7b61ff'],
    ['RRUR', [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1]], '#9a85ff'],
    ['RRRU', [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1]], '#bcaeff'],
  ];
  return (
    <>
      <GridSVG>
        {/* L1: only the way from the left */}
        <Arr a={px([2, 1])} b={px([3, 1])} start={l(0, 'only')} end={A1} color={GRN} w={12} />
        <Arr a={px([3, 0])} b={px([3, 1])} start={l(0, 'only')} end={A1} color={MUT} w={12} op={0.45} />
        <STxt x={X(3) + 34} y={Y(0.5) + 18} start={l(0, 'below')} end={A1} anchor="start" color={RED}>missing</STxt>
        {/* L2: a fan of four routes through P */}
        {fan.map(([, pts, col], k) => (
          <Route key={k} pts={pts} starts={pts.slice(1).map(() => q + k * 6)} color={col} w={11} end={A2} op={0.75} />
        ))}
        {/* L3: RRRUUU */}
        <Route pts={[[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3]]} starts={[l(2, 'right', 0), l(2, 'right', 1), l(2, 'right', 2), l(2, 'up', 0), l(2, 'up', 1), l(2, 'up', 2)]} color="#4d33d6" end={A3} />
        {[0, 1, 2].map((k) => <CoinI key={k} x={X(k) + 36} y={Y(0) - 40} start={l(2, 'right', k, 4)} end={A3} />)}
        {/* L4: RURURU */}
        <Route pts={[[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2], [3, 3]]} starts={[l(3, 'right', 0), l(3, 'up', 0), l(3, 'right', 1), l(3, 'up', 1), l(3, 'right', 2), l(3, 'up', 2)]} color="#4d33d6" end={A4} />
        {([[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]] as P2[]).map((p, k) => <CoinI key={k} x={X(p[0]) + 36} y={Y(p[1]) - 40} start={l(3, 'five') + k * 7} end={A4} />)}
        {/* L5-L6: a coin at the bottom right corner too */}
        <CoinI x={X(3) - 46} y={Y(0) - 42} start={l(4, 'coin')} end={A6} flip={[l(4, 'coin'), l(4, 'bottom')]} />
        <Arr a={px([3, 0])} b={[X(3) + 100, Y(0)]} start={l(4, 'corner')} end={A6} color={RED} w={12} />
        <STxt x={X(3) + 34} y={Y(0.5) + 18} start={l(4, 'too')} end={A6} anchor="start" color={RED}>1/2 ?</STxt>
        {/* L7: stop at the corner left of P */}
        <Arr a={px([2, 1])} b={px([3, 1])} start={A6} color={MUT} w={12} op={0.5} />
        <STag x={X(2) - 6} y={Y(1) - 62} w={150} start={l(6, 'eight')} color={VIO}>3/8</STag>
        <STxt x={X(3) + 10} y={Y(1) + 68} start={l(6, 'forgot')} anchor="end" size={50} color={RED}>forgot ×1/2</STxt>
      </GridSVG>
      <TrapCard tex={T`\dfrac{3}{16}`} note="only the way from the left" from={0} to={A1} strikeAt={l(0, 'not')} />
      <TrapCard tex={T`\dfrac{1}{5}`} note="all 20 routes equal?" from={A1} to={A4} strikeAt={l(2, 'equally')} />
      <TrapCard tex={T`\dfrac{1}{4}`} note="a coin at the corner too" from={A4} to={A6} strikeAt={l(5, 'then')} />
      <TrapCard tex={T`\dfrac{3}{8}`} note="forgot the last flip" from={A6} to={INF} strikeAt={l(6, 'forgot')} />
      <Chip x={PX0} y={350} start={l(1, 'twenty')} end={A2} color={RED} size={56}>20 routes</Chip>
      <Label x={PX0 + 20} y={440} start={l(1, 'every')} end={A2} color={MUT}>RRRUUU, any order</Label>
      <EqSplit x={PX0} y={565} end={A2} parts={[[T`\dfrac{4}{20} =`, q], [T`\dfrac15`, l(1, 'p')]]} />
      <Chip x={PX0} y={350} start={l(2, 'right')} end={A3} color={VIO} soft size={56}>R R R U U U</Chip>
      <EqSplit x={PX0} y={480} end={A3} parts={[[T`\dfrac18`, l(2, 'eight')]]} size={80} />
      <Chip x={PX0} y={350} start={l(3, 'right')} end={A4} color={VIO} soft size={56}>R U R U R U</Chip>
      <Chip x={PX0} y={480} start={l(3, 'five')} end={A4} color={RED} size={56}>5 flips</Chip>
      <EqSplit x={PX0 + 330} y={460} end={A4} parts={[[T`\dfrac{1}{32}`, l(3, 'thirty-two')]]} size={80} />
      <EqSplit x={PX0} y={330} end={A6} parts={[[T`\dfrac18 \times \dfrac12 =`, l(5, 'below')], [T`\dfrac{1}{16}`, l(5, 'sixteen')]]} />
      <EqSplit x={PX0} y={520} end={A6} parts={[[T`\dfrac{3}{16} +`, l(5, 'three')], [T`\dfrac{1}{16} =`, l(5, 'one', 1)], [T`\dfrac14`, l(5, 'is', 1)]]} lastColor={RED} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = wf(scene, 0, 'q');
  return (
    <>
      <GridSVG pMode="grey" qAt={q}>
        <Ring at={[3, 2]} start={wf(scene, 0, 'point')} color={VIO} r={24} />
        <STxt x={X(3) - 20} y={Y(1.5) + 18} start={wf(scene, 0, 'one')} anchor="end" color={MUT}>1 block</STxt>
      </GridSVG>
      <div style={{ position: 'absolute', left: PX0 - 60, top: 230, width: 980, ...fadeUp(f, wf(scene, 0, 'same'), 12) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.ink }}>Same grid, same coin.</div>
        <div style={{ fontSize: 64, fontWeight: 900, color: GRN, marginTop: 24, opacity: ease(f, wf(scene, 0, "what's"), 10) }}>Chance she passes <span style={{ color: VIO }}>Q</span>?</div>
      </div>
    </>
  );
};

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <GridSVG tx={-80} ty={48} s={0.62} pMode="grey" qAt={0} />
    <Chip x={480} y={170} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 480, top: 310, width: 860, fontSize: 64, fontWeight: 900, lineHeight: 1.25 }}>
      Same grid, same coin. Chance she passes <span style={{ color: VIO }}>Q</span>?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const FourCoins: React.FC = () => (
  <span style={{ display: 'inline-flex', gap: 10, alignItems: 'center' }}>
    {[0, 1, 2, 3].map((k) => <span key={k} style={{ width: 56, height: 56, borderRadius: '50%', background: '#f8d56b', border: '6px solid #d9a920', boxSizing: 'border-box', display: 'inline-block' }} />)}
  </span>
);
const VarAnswer: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, n = 0, o = 0) => wf(scene, i, p, n, o);
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4);
  const end = lineEnd(scene, 4);
  const r6 = l(1, 'routes');
  return (
    <>
      <GridSVG pMode="grey" qAt={0}>
        <Ring at={[2, 2]} start={l(0, 'corner')} color={AMB} />
        <Seg a={[0, 0]} b={[2, 0]} start={l(0, 'two', 1)} color={AMB} w={12} dash="2 22" end={L2} />
        <Seg a={[2, 0]} b={[2, 2]} start={l(0, 'two', 2)} color={AMB} w={12} dash="2 22" end={L2} />
        <Route pts={[[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]]} starts={[r6, r6 + 4, r6 + 8, r6 + 12]} color="#4d33d6" w={10} op={0.55} end={L3} />
        <Route pts={[[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]]} starts={[r6 + 12, r6 + 16, r6 + 20, r6 + 24]} color="#8b74ff" w={10} op={0.55} end={L3} />
        <Route pts={[[0, 0], [0, 1], [1, 1], [1, 2], [2, 2]]} starts={[r6 + 24, r6 + 28, r6 + 32, r6 + 36]} color="#b9a9ff" w={10} op={0.55} end={L3} />
        <Ring at={[3, 1]} start={l(2, 'pass')} color={GRN} r={22} />
        <Arr a={px([3, 1])} b={px([3, 2])} start={l(2, 'edge')} color={OK} w={14} />
        <STag x={X(3) - 100} y={Y(1) - 66} w={150} start={l(2, 'five')} color={GRN}>5/16</STag>
      </GridSVG>
      <Chip x={PX0} y={170} start={l(0, 'two', 1)} end={L2} color={GRN} size={56}>2 right, 2 up</Chip>
      <Chip x={PX0} y={170} start={r6} end={L4} color={GRN} size={56}>6 routes</Chip>
      <EqSplit x={PX0} y={250} end={L4} parts={[[<FourCoins key="c" />, l(1, 'four')], [T`= \dfrac{1}{16}`, l(1, 'each')]]} />
      <EqSplit x={PX0} y={430} end={L4} parts={[[T`6 \times \dfrac{1}{16} =`, l(1, 'six', 1)], [T`\dfrac{6}{16}`, l(1, 'sixteen')]]} />
      <EqSplit x={PX0} y={610} end={L4} parts={[[T`\dfrac{6}{16} \times \dfrac12 =`, l(1, 'one')], [T`\dfrac{3}{16}`, l(1, 'three')]]} lastColor={GRN} />
      <EqSplit x={PX0} y={330} size={64} parts={[[T`\dfrac{3}{16} +`, l(3, 'three')], [T`\dfrac{5}{16} =`, l(3, 'five')], [T`\dfrac{8}{16} =`, l(3, 'eight')], ['?', l(3, 'which'), L5], [T`\dfrac12`, L5]]} lastColor={OK} />
      <Win from={L5} to={INF}>
        <Confetti x={1500} y={650} start={end} seed={7} />
      </Win>
      <Badge x={1650} y={650} value="1/2" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const l = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const m = l(0, 'multiply');
  return (
    <>
      <GridSVG>
        <Route pts={[[0, 0], [1, 0], [2, 0], [2, 1], [3, 1]]} starts={[m, m + 10, m + 20, m + 30]} color="#4d33d6" />
        {[0, 1, 2].map((k) => <CoinI key={k} x={X(k) + 36} y={Y(0) - 40} start={m + k * 10} />)}
        <CoinI x={X(2) - 46} y={Y(1) + 42} start={m + 30} />
        <CoinI x={1000} y={640} start={l(0, 'reach')} slash />
        <STxt x={1050} y={658} start={l(0, 'reach')} anchor="start" color={C.ink}>edges force moves</STxt>
      </GridSVG>
      <Label x={PX0} y={190} start={m} size={64} weight={900}>Multiply along each path</Label>
      <Label x={PX0} y={330} w={900} start={l(0, 'add')} size={64} weight={900} color={GRN}>Add the paths that reach your point</Label>
      <SignOff start={at(scene, 1, 0.1)} text="See you at the next corner!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-ways': Ways,
  'sol1-left': SolLeft,
  'sol1-below': SolBelow,
  'sol1-add': SolAdd,
  'sol2-coins': Coins,
  'sol2-count': Count,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the street grid, a coin at A, the six slashed edge coins. No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Six', 'Useless', <span key="u" style={{ color: RED }}>Coins?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <GridSVG tx={-205} ty={-225} s={1.05} labelPx={64}>
        <Forced coin={FORCED.map(() => -30)} arrow={FORCED.map(() => -30)} />
        <CoinI x={238} y={680} start={-30} r={30} />
        <Arr a={px([0, 0])} b={[X(0) + 100, Y(0)]} start={-30} color={GRN} w={14} head={30} />
        <Arr a={px([0, 0])} b={[X(0), Y(0) - 100]} start={-30} color={GRN} w={14} head={30} />
      </GridSVG>
    </div>
  </ThumbFrame>
);

export type { Scene };
