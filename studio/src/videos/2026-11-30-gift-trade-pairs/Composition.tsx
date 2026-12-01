import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, XMark, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Answer, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-30-gift-trade-pairs';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- the gift ring ----------
type Net = { pos: Pt[]; names: string[] };
const N5: Net = { pos: [[560, 170], [807, 350], [713, 640], [407, 640], [313, 350]], names: ['Ava', 'Ben', 'Cal', 'Dot', 'Eli'] };
const N4: Net = { pos: [[360, 230], [760, 230], [760, 630], [360, 630]], names: ['Ava', 'Ben', 'Cal', 'Dot'] };
const FC = [C.violet, C.blue, C.amber, '#e056a0', C.primary];
const GREY = '#7d8597';
const TRADE = C.green;
const R0 = 54;

const O_NO = [1, 2, 0, 4, 1]; // no trade
const O_TR = [1, 0, 3, 4, 0]; // Ava<->Ben
const O_DBL = [1, 0, 3, 2, 0]; // Ava<->Ben + Cal<->Dot, Eli->Ava
const O_NO2 = [2, 3, 4, 0, 1];
const O_NO3 = [1, 2, 3, 4, 0];

const pairsOf = (n: number): [number, number][] => {
  const out: [number, number][] = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) out.push([i, j]);
  return out;
};

const arc = (a: Pt, b: Pt, curv: number, r: number) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const m: Pt = [(a[0] + b[0]) / 2 - (dy / L) * curv, (a[1] + b[1]) / 2 + (dx / L) * curv];
  const dir = (p: Pt, q: Pt) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
  };
  const d0 = dir(a, m);
  const d1 = dir(b, m);
  const s: Pt = [a[0] + d0[0] * r, a[1] + d0[1] * r];
  const e: Pt = [b[0] + d1[0] * (r + 3), b[1] + d1[1] * (r + 3)];
  return { s, m, e };
};

/** A gift: curved arrow from giver a to receiver b (both disc centres). */
const Arrow: React.FC<{ a: Pt; b: Pt; color?: string; p?: number; dash?: boolean; o?: number; w?: number; curv?: number; r?: number; shake?: number }> = ({
  a, b, color = GREY, p = 1, dash = false, o = 1, w = 8, curv = 56, r = R0, shake = 0,
}) => {
  if (p <= 0 || o <= 0) return null;
  const { s, m, e } = arc(a, b, curv, r);
  const ang = Math.atan2(e[1] - m[1], e[0] - m[0]);
  const hs = w * 3 + 6;
  const hp = (k: number): string => [e[0] - hs * Math.cos(ang + k), e[1] - hs * Math.sin(ang + k)].join(' ');
  const headO = dash ? 1 : Math.max(0, Math.min(1, (p - 0.8) / 0.2));
  return (
    <g opacity={dash ? o * p : o} transform={`translate(${shake} 0)`}>
      <path d={`M ${s.join(' ')} Q ${m.join(' ')} ${e.join(' ')}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={dash ? undefined : 1} strokeDasharray={dash ? '14 11' : 1} strokeDashoffset={dash ? 0 : 1 - p} />
      <path d={`M ${hp(0.5)} L ${e.join(' ')} L ${hp(-0.5)} Z`} fill={color} stroke={color} strokeWidth={3} strokeLinejoin="round" opacity={headO} />
    </g>
  );
};

const arcMid = (a: Pt, b: Pt, curv = 56, r = R0): Pt => {
  const { s, m, e } = arc(a, b, curv, r);
  return [(s[0] + 2 * m[0] + e[0]) / 4, (s[1] + 2 * m[1] + e[1]) / 4];
};

const Chord: React.FC<{ a: Pt; b: Pt; color?: string; w?: number; o?: number; p?: number }> = ({ a, b, color = GREY, w = 6, o = 1, p = 1 }) =>
  o <= 0 || p <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;

/** One arrow per friend (out[i] = receiver, -1 = none). Trades (both ways) are green. */
const Outcome: React.FC<{ net?: Net; out: number[]; p?: number; o?: number; w?: number; dim?: number[]; skip?: number[]; base?: string; tradeColor?: string; r?: number; curv?: number }> = ({
  net = N5, out, p = 1, o = 1, w = 8, dim = [], skip = [], base = GREY, tradeColor = TRADE, r = R0, curv = 56,
}) => (
  <>
    {out.map((t, i) => {
      if (t < 0 || skip.includes(i)) return null;
      const trade = out[t] === i;
      const faded = dim.includes(i) || dim.includes(t);
      return <Arrow key={i} a={net.pos[i]} b={net.pos[t]} color={trade ? tradeColor : base} p={p} o={o * (faded ? 0.22 : 1)} w={trade ? w + 2 : w} r={r} curv={curv} />;
    })}
  </>
);

const Friend: React.FC<{ p: Pt; name: string; color: string; o?: number; hl?: boolean; r?: number; size?: number }> = ({ p, name, color, o = 1, hl = false, r = R0, size = 48 }) => (
  <g opacity={o}>
    {hl && <circle cx={p[0]} cy={p[1]} r={r + 12} fill="none" stroke={color} strokeWidth={6} opacity={0.5} />}
    <circle cx={p[0]} cy={p[1]} r={r} fill={C.card} stroke={color} strokeWidth={7} />
    <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={0.16} />
    <text x={p[0]} y={p[1] + 2} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">
      {name}
    </text>
  </g>
);

const Discs: React.FC<{ net?: Net; dim?: number[]; dimO?: number; hl?: number[]; only?: number[] }> = ({ net = N5, dim = [], dimO = 0.3, hl = [], only }) => (
  <>
    {net.pos.map((p, i) => (only && !only.includes(i) ? null : <Friend key={i} p={p} name={net.names[i]} color={FC[i]} o={dim.includes(i) ? dimO : 1} hl={hl.includes(i)} />))}
  </>
);

/** Mini ring of the four friends A–D (a square) with some trades drawn. */
const MiniSq: React.FC<{ cx: number; cy: number; trades: [number, number][]; o?: number }> = ({ cx, cy, trades, o = 1 }) => {
  const pos: Pt[] = [[cx - 62, cy - 62], [cx + 62, cy - 62], [cx + 62, cy + 62], [cx - 62, cy + 62]];
  return (
    <g opacity={o}>
      {trades.map(([i, j]) => (
        <g key={`${i}${j}`}>
          <Arrow a={pos[i]} b={pos[j]} color={TRADE} w={7} curv={30} r={28} />
          <Arrow a={pos[j]} b={pos[i]} color={TRADE} w={7} curv={30} r={28} />
        </g>
      ))}
      {pos.map((p, i) => <Friend key={i} p={p} name={'ABCD'[i]} color={FC[i]} r={28} size={34} />)}
    </g>
  );
};

// ---------- panel helpers ----------
/** Absolute full-frame group that fades up at `start` and out at `end`. */
const G: React.FC<{ start: number; end?: number; children: React.ReactNode; rise?: boolean }> = ({ start, end = 1e9, children, rise = true }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 10));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o, transform: rise ? `translateY(${(1 - ease(f, start, 12)) * 20}px)` : undefined, pointerEvents: 'none' }}>{children}</div>;
};

const Eq: React.FC<{ x?: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x = 1100, y, start, end, tex, size = 56, color }) => (
  <G start={start} end={end}>
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  </G>
);

const Chip: React.FC<{ x: number; y: number; w?: number; tex: string; letter?: string; lit?: number; green?: boolean; start?: number }> = ({ x, y, w = 250, tex, letter, lit = 0, green = false, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: green ? C.green : lit > 0 ? C.violetSoft : C.card, border: `5px solid ${green ? C.green : lit > 0 ? C.violet : C.line}`, borderRadius: 20, padding: '8px 16px', boxShadow: '0 4px 14px rgba(30,40,80,0.07)', color: green ? '#fff' : C.ink, opacity: 0.55 + 0.45 * Math.max(lit, ease(f, start, 8)) , transform: `scale(${1 + 0.06 * Math.sin(Math.PI * Math.min(1, lit))})` }}>
      {letter && <span style={{ fontSize: 34, fontWeight: 900, color: green ? '#fff' : C.muted }}>{letter}</span>}
      <Tex tex={tex} size={48} />
    </div>
  );
};

const CH = ['\\dfrac{111}{256}', '\\dfrac{65}{128}', '\\dfrac{9}{16}', '\\dfrac{145}{256}', '\\dfrac{5}{8}'];
const CHX = [1070, 1334, 1598, 1070, 1334];
const CHY = [540, 540, 540, 690, 690];

/** Pair tiles AB … DE (5 columns × 2 rows) from (x, y). */
const PAIR_NAMES = ['AB', 'AC', 'AD', 'AE', 'BC', 'BD', 'BE', 'CD', 'CE', 'DE'];
const Tiles: React.FC<{ x: number; y: number; start: (i: number) => number; ticks?: Record<string, number> }> = ({ x, y, start, ticks = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      {PAIR_NAMES.map((n, i) => {
        const tx = x + (i % 5) * 160;
        const ty = y + Math.floor(i / 5) * 96;
        const tk = ticks[n] !== undefined ? ease(f, ticks[n], 8) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: tx, top: ty, width: 148, height: 80, boxSizing: 'border-box', borderRadius: 18, background: C.card, border: `4px solid ${tk > 0 ? C.green : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: C.ink, opacity: ease(f, start(i), 8), boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            {n}
            {tk > 0 && (
              <svg width={40} height={40} viewBox="0 0 54 54" style={{ position: 'absolute', right: -10, top: -14, transform: `scale(${tk})` }}>
                <circle cx={27} cy={27} r={27} fill={C.green} />
                <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

const Label: React.FC<{ x: number; y: number; w?: number; start: number; end?: number; color?: string; size?: number; children: React.ReactNode; align?: 'left' | 'center' }> = ({ x, y, w = 760, start, end, color = C.ink, size = 52, children, align = 'left' }) => (
  <G start={start} end={end}>
    <Text x={x} y={y} w={w} size={size} weight={900} color={color} align={align}>{children}</Text>
  </G>
);

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = f >= at(scene, 1, 0);
  const hl = ease(f, 8, 12) * (cut ? 0 : 1);
  return (
    <>
      <Stage>
        <Chord a={N5.pos[0]} b={N5.pos[1]} color={C.amber} w={26} o={hl * 0.45} />
        <Outcome out={cut ? O_TR : O_NO} />
        <Discs hl={cut ? [0, 1] : [0, 1].filter(() => hl > 0.5)} />
      </Stage>
      {!cut && (
        <div style={{ position: 'absolute', left: 700, top: 136, background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 64, fontWeight: 900, opacity: hl, transform: `scale(${0.7 + 0.3 * hl})` }}>1/16</div>
      )}
      {!cut && (
        <Text x={1090} y={340} w={760} size={68} weight={900} style={fadeUp(f, 4)}>
          Pick any <span style={{ color: C.violet }}>two friends</span>: a trade is rare.
        </Text>
      )}
      {cut && (
        <Text x={1090} y={320} w={790} size={72} weight={900} style={fadeUp(f, at(scene, 1, 0))}>
          But <span style={{ color: C.green }}>some</span> trade is <Mark on={at(scene, 1, 0.45)}>more likely than not</Mark>
        </Text>
      )}
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const litAt = [at(scene, 4, 0.1), at(scene, 4, 0.55), at(scene, 5, 0.08), at(scene, 5, 0.42), at(scene, 5, 0.78)];
  const lit = litAt.map((s) => Math.max(0, Math.min(1, (f - s) / 8)) * (1 - 0.0));
  return (
    <>
      <Stage>
        <Outcome out={O_NO} p={ease(f, at(scene, 1, 0.3), 20)} />
        <Discs />
      </Stage>
      <div style={{ position: 'absolute', left: 1060, top: 140, width: 820, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '26px 36px', fontSize: 37, fontWeight: 600, lineHeight: 1.42, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <Mark on={at(scene, 1, 0.55)}>Five friends each give one gift to one of the other four.</Mark> Each friend picks at random, and several friends may give to the same person. What is the{' '}
        <Mark on={at(scene, 3, 0.4)}>probability that at least one pair of friends give gifts to each other</Mark>?
      </div>
      {CH.map((c, i) => (
        <Chip key={i} x={CHX[i]} y={CHY[i]} tex={c} letter={'ABCDE'[i]} lit={lit[i]} start={at(scene, 3, 0.9)} />
      ))}
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = N5.pos[0];
  const l1 = at(scene, 1, 0.1);
  const l2 = at(scene, 2, 0.05);
  const dashO = ease(f, l1, 10) * (1 - ease(f, l2, 8));
  const swap = f >= l2;
  return (
    <>
      <Stage>
        {!swap && <Arrow a={a} b={N5.pos[1]} color={C.violet} p={ease(f, 6, at(scene, 0, 0.7) - 6)} w={10} />}
        {[2, 3, 4].map((j) => <Arrow key={j} a={a} b={N5.pos[j]} color={C.violet} dash o={dashO} w={7} curv={36} />)}
        {swap && (
          <>
            <Arrow a={a} b={N5.pos[1]} color={TRADE} p={1} w={10} />
            <Arrow a={N5.pos[1]} b={a} color={TRADE} p={ease(f, l2, 14)} w={10} />
          </>
        )}
        <Discs hl={swap ? [0, 1] : [0]} />
      </Stage>
      <Label x={1090} y={190} start={at(scene, 0, 0.1)} size={56}>Each gift is an arrow</Label>
      <Label x={1090} y={330} start={l1} color={C.violet} size={64}>Ava: 4 choices</Label>
      <Label x={1090} y={470} w={780} start={l2 + 4} color={C.green} size={56}>trade = arrows point at each other</Label>
      <G start={at(scene, 2, 0.55)}>
        <Pill x={1090} y={680} color={C.violet} style={{ fontSize: 50 }}>P(at least one trade)</Pill>
      </G>
    </>
  );
};

const makePause = (net: Net, out: number[], prompt: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Outcome net={net} out={out} />
        <Discs net={net} />
      </Stage>
      <Text x={1330} y={130} w={760} size={52} align="center" weight={900} style={fadeUp(f, 6)}>
        {prompt}
      </Text>
      <Countdown scene={scene} seconds={5} x={1330} y={540} tick={TICK} />
    </>
  );
};

const SolPair: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = N5.pos;
  const L1 = at(scene, 1, 0);
  const L2 = at(scene, 2, 0);
  const L3 = at(scene, 3, 0);
  const L4 = at(scene, 4, 0);
  const L5 = at(scene, 5, 0);
  const dim = f >= L1 && f < L4 ? [2, 3, 4] : [];
  const phase2 = f >= L2 && f < L3;
  const bStart = at(scene, 2, 0.5);
  const fan = (i: number) => {
    const s = at(scene, 4, 0.04 + 0.15 * i);
    const nxt = i < 4 ? at(scene, 4, 0.04 + 0.15 * (i + 1)) : L5;
    return ease(f, s, 10) * (1 - 0.65 * ease(f, nxt, 8));
  };
  const merged = ease(f, at(scene, 5, 0.05), 12);
  return (
    <>
      <Stage>
        {/* L4: each friend's four chords */}
        {f >= L4 && f < L5 + 40 && N5.pos.map((p, i) => P.map((q, j) => (j === i ? null : <Chord key={`${i}-${j}`} a={p} b={q} color={FC[i]} w={5} o={fan(i) * (1 - merged)} p={ease(f, at(scene, 4, 0.04 + 0.15 * i), 10)} />)))}
        {merged > 0 && pairsOf(5).map(([i, j]) => <Chord key={`${i}${j}`} a={P[i]} b={P[j]} color={GREY} w={7} o={merged * 0.75} />)}
        {/* L1: the two gifts that make a trade */}
        {f >= L1 && f < L2 && (
          <>
            <Arrow a={P[0]} b={P[1]} color={C.violet} p={ease(f, at(scene, 1, 0.3), 14)} w={10} />
            <Arrow a={P[1]} b={P[0]} color={C.blue} p={ease(f, at(scene, 1, 0.65), 14)} w={10} />
          </>
        )}
        {/* L2: 1/4 for each pick */}
        {phase2 && (
          <>
            {[2, 3, 4].map((j) => <Arrow key={`a${j}`} a={P[0]} b={P[j]} color={C.violet} dash o={ease(f, L2 + 2, 8) * (f < bStart ? 1 : 0.2)} w={6} curv={36} />)}
            <Arrow a={P[0]} b={P[1]} color={C.violet} w={10} />
            {f >= bStart && (
              <>
                {[2, 3, 4].map((j) => <Arrow key={`b${j}`} a={P[1]} b={P[j]} color={C.blue} dash o={ease(f, bStart, 8)} w={6} curv={36} />)}
                <Arrow a={P[1]} b={P[0]} color={C.blue} w={10} />
              </>
            )}
          </>
        )}
        {f >= L3 && f < L4 && (
          <>
            <Arrow a={P[0]} b={P[1]} color={TRADE} w={10} />
            <Arrow a={P[1]} b={P[0]} color={TRADE} w={10} />
          </>
        )}
        <Discs dim={dim} dimO={0.28} hl={f >= L1 && f < L4 ? [0, 1] : []} />
      </Stage>
      <Label x={1090} y={200} start={at(scene, 0, 0.3)} end={L2} size={58} color={C.violet}>Strategy: one pair first, then add up all the pairs</Label>
      <Eq y={190} start={at(scene, 2, 0.1)} end={L4} tex={'P(\\text{Ava} \\to \\text{Ben}) = \\dfrac{1}{4}'} size={52} />
      <Eq y={330} start={bStart} end={L4} tex={'P(\\text{Ben} \\to \\text{Ava}) = \\dfrac{1}{4}'} size={52} />
      <Eq y={490} start={at(scene, 3, 0.3)} end={L4} tex={'\\dfrac{1}{4} \\times \\dfrac{1}{4} = \\dfrac{1}{16}'} size={72} color={C.green} />
      <Eq y={150} start={at(scene, 4, 0.7)} tex={'5 \\times 4 = 20'} size={60} />
      <Eq y={270} start={at(scene, 5, 0.55)} tex={'20 \\div 2 = 10 \\text{ pairs}'} size={60} />
      <Tiles x={1090} y={400} start={(i) => at(scene, 5, 0.12 + i * 0.03)} />
      <Eq y={640} start={at(scene, 6, 0.3)} tex={'10 \\times \\dfrac{1}{16} = \\dfrac{10}{16}'} size={64} color={C.violet} />
    </>
  );
};

const SolOverlap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = N5.pos;
  const L = (i: number, t = 0) => at(scene, i, t);
  const left = Math.min(4, Math.floor(Math.max(0, f - L(4, 0.08)) / ((L(5, 0) - L(4, 0)) * 0.17)));
  const inL4 = f >= L(4, 0) && f < L(5, 0);
  const shk = Math.sin((f - L(3, 0.35)) * 1.2) * 9 * (1 - ease(f, L(3, 0.35), 24));
  const redO = ease(f, L(3, 0.3), 8);
  const pairing = f < L(5, 0.4) ? 0 : f < L(5, 0.7) ? 1 : 2;
  const PAIRINGS: [number, number][][] = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
  const dbl = f >= L(6, 0) && f < L(10, 0);
  const miniO = ease(f, L(5, 0.1), 12) * (1 - ease(f, L(6, 0), 10));
  return (
    <>
      <Stage>
        {f >= L(1, 0.1) && f < L(3, 0) && <Outcome out={O_DBL} p={ease(f, L(1, 0.1), 16)} />}
        {f >= L(3, 0) && f < L(4, 0) && (
          <>
            <Arrow a={P[0]} b={P[1]} color={TRADE} w={10} />
            <Arrow a={P[1]} b={P[0]} color={TRADE} w={10} />
            <g>
              <Arrow a={P[0]} b={P[2]} color={C.red} dash o={ease(f, L(3, 0.15), 8)} w={10} curv={30} shake={shk} />
              <XMark at={arcMid(P[0], P[2], 30)} size={60} opacity={redO * ease(f, L(3, 0.45), 8)} />
            </g>
          </>
        )}
        {f >= L(5, 0.1) && f < L(6, 0) && PAIRINGS[pairing].map(([i, j]) => (
          <g key={`${i}${j}`}>
            <Arrow a={P[i]} b={P[j]} color={TRADE} w={10} />
            <Arrow a={P[j]} b={P[i]} color={TRADE} w={10} />
          </g>
        ))}
        {dbl && (
          <>
            <Outcome out={[1, 0, 3, 2, -1]} />
            {f >= L(8, 0) && <Arrow a={P[4]} b={P[0]} color={GREY} dash w={7} curv={36} />}
          </>
        )}
        <Discs dim={inL4 ? [left] : f >= L(5, 0) && f < L(6, 0) ? [4] : f >= L(6, 0) && f < L(8, 0) ? [4] : []} dimO={0.28} hl={f >= L(3, 0) && f < L(4, 0) ? [0] : []} />
        {/* mini rings for the three ways to pair four friends */}
        {miniO > 0 && (
          <>
            <MiniSq cx={1220} cy={300} trades={[[0, 1], [2, 3]]} o={ease(f, L(5, 0.25), 10) * miniO} />
            <MiniSq cx={1500} cy={300} trades={[[0, 2], [1, 3]]} o={ease(f, L(5, 0.5), 10) * miniO} />
            <MiniSq cx={1780} cy={300} trades={[[0, 3], [1, 2]]} o={ease(f, L(5, 0.75), 10) * miniO} />
          </>
        )}
      </Stage>
      {/* L0–L2: tiles and the double count */}
      <G start={L(0, 0.2)} end={L(3, 0)}>
        <Tiles x={1090} y={190} start={() => 0} ticks={f >= L(1, 0.35) ? { AB: L(1, 0.35), CD: L(1, 0.55) } : {}} />
        {f >= L(1, 0.75) && (
          <div style={{ position: 'absolute', left: 1100, top: 400, background: C.red, color: '#fff', borderRadius: 999, padding: '4px 26px', fontSize: 56, fontWeight: 900, transform: `scale(${ease(f, L(1, 0.75), 8)})`, transformOrigin: 'left center' }}>
            ×2 counted twice
          </div>
        )}
      </G>
      <Eq y={520} start={L(2, 0.35)} end={L(3, 0)} tex={'-\\, P(\\text{two trades together})'} size={56} />
      {/* L3 */}
      <G start={L(3, 0.35)} end={L(4, 0)}>
        <div style={{ position: 'absolute', left: 1090, top: 260, background: C.card, border: `6px solid ${C.red}`, borderRadius: 26, padding: '20px 40px', fontSize: 62, fontWeight: 900, color: C.red }}>Ava has only 1 gift</div>
      </G>
      {/* L4 */}
      <G start={L(4, 0)} end={L(5, 0)}>
        <Text x={1090} y={200} w={760} size={56} weight={900}>Left out:</Text>
        <Text x={1090} y={290} w={760} size={96} weight={900} color={FC[left]}>{N5.names[left]}</Text>
        {f >= L(4, 0.9) && <Text x={1090} y={450} w={760} size={68} weight={900} color={C.violet}>5 ways</Text>}
      </G>
      <Label x={1090} y={540} start={L(4, 0.92)} end={L(5, 0)} color={C.violet} size={56}>pick who is left out</Label>
      {/* L5 */}
      {miniO > 0 && (
        <>
          <Eq x={1100} y={400} start={L(5, 0.25)} end={L(6, 0)} tex={'\\{AB,\\, CD\\}'} size={44} />
          <Eq x={1385} y={400} start={L(5, 0.5)} end={L(6, 0)} tex={'\\{AC,\\, BD\\}'} size={44} />
          <Eq x={1665} y={400} start={L(5, 0.75)} end={L(6, 0)} tex={'\\{AD,\\, BC\\}'} size={44} />
        </>
      )}
      <Eq y={550} start={L(5, 0.82)} end={L(6, 0.3)} tex={'5 \\times 3 = 15'} size={72} color={C.violet} />
      {/* L6–L7 */}
      <Eq y={200} start={L(6, 0.45)} end={L(8, 0)} tex={'\\dfrac{1}{16} \\times \\dfrac{1}{16}'} size={64} />
      <Eq y={390} start={L(7, 0.1)} end={L(8, 0)} tex={'= \\dfrac{1}{256}'} size={64} />
      <G start={L(7, 0.55)} end={L(8, 0)}>
        <Pill x={1480} y={420} color={C.violet} style={{ fontSize: 54 }}>× 15</Pill>
      </G>
      {/* L8 */}
      <G start={L(8, 0.05)} end={L(9, 0)}>
        <div style={{ position: 'absolute', left: 1090, top: 220, background: C.card, border: `5px solid ${C.violet}`, borderRadius: 24, padding: '16px 34px', fontSize: 50, fontWeight: 900, color: C.violet }}>3 trades need 6 friends</div>
        <div style={{ position: 'absolute', left: 1090, top: 360, display: 'flex', gap: 18 }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ width: 94, height: 94, borderRadius: '50%', boxSizing: 'border-box', background: i < 5 ? C.violetSoft : 'transparent', border: `5px ${i < 5 ? 'solid' : 'dashed'} ${i < 5 ? C.violet : C.red}` }} />
          ))}
        </div>
        <Text x={1090} y={490} w={760} size={46} weight={800} color={C.muted}>we only have 5 friends</Text>
      </G>
      <Stage>
        <XMark at={[1697, 407]} size={80} opacity={ease(f, L(8, 0.6), 10) * (1 - ease(f, L(9, 0), 10))} />
      </Stage>
      {/* L9–L11 */}
      <Eq y={150} start={L(9, 0.12)} tex={'\\dfrac{10}{16} = \\dfrac{160}{256}'} size={56} />
      <Eq y={335} start={L(9, 0.6)} tex={'\\dfrac{160}{256} - \\dfrac{15}{256}'} size={56} />
      <Eq y={515} start={L(11, 0.05)} tex={'= \\dfrac{145}{256}'} size={72} color={C.green} />
      <G start={L(11, 0.85)}>
        <Chip x={1090} y={750} w={330} tex={'\\dfrac{145}{256}'} letter="D" green />
      </G>
      <Answer x={1700} y={640} value="D" start={L(11, 0.85)} chime={CHIME} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const P = N5.pos;
  const L = (i: number, t = 0) => at(scene, i, t);
  const outs = [O_NO, O_NO2, O_NO3];
  const oi = f < L(1, 0.2) ? -1 : f < L(1, 0.5) ? 0 : f < L(1, 0.8) ? 1 : 2;
  const opts = (from: number, tos: number[], color: string, o: number, w = 6) =>
    tos.map((t) => <Arrow key={`${from}-${t}`} a={P[from]} b={P[t]} color={color} dash o={o} w={w} curv={36} />);
  const tr = (i: number, j: number, color = TRADE, p = 1) => (
    <g key={`t${i}${j}`}>
      <Arrow a={P[i]} b={P[j]} color={color} w={10} p={p} />
      <Arrow a={P[j]} b={P[i]} color={color} w={10} p={p} />
    </g>
  );
  const six = f >= L(6, 0) && f < L(7, 0);
  const trio = f < L(6, 0.35) ? 0 : f < L(6, 0.68) ? 1 : 2; // CD / CE / DE
  const TRIOS: [number, number, number][] = [[2, 3, 4], [2, 4, 3], [3, 4, 2]];
  const [ti, tj, tk] = TRIOS[trio];
  const tri = ease(f, L(5, 0.05), 12) * (1 - ease(f, L(6, 0), 10) * 0);
  return (
    <>
      <Stage>
        {f >= L(5, 0) && f < L(7, 0) && (
          <polygon points={[P[2], P[3], P[4]].map((p) => p.join(',')).join(' ')} fill={C.amber} opacity={0.2 * tri} stroke={C.amber} strokeWidth={6} strokeDasharray="14 10" />
        )}
        {oi >= 0 && f < L(2, 0) && <Outcome out={outs[oi]} />}
        {f >= L(2, 0) && f < L(4, 0) && (
          <>
            {tr(0, 1, C.violet)}
            {tr(2, 3, C.violet)}
            {opts(4, [0, 1, 2, 3], FC[4], ease(f, L(2, 0.55), 10), 7)}
          </>
        )}
        {f >= L(4, 0) && f < L(6, 0) && (
          <>
            {tr(0, 1)}
            {opts(2, [0, 1, 3, 4], FC[2], ease(f, L(4, 0.45), 10) * (f >= L(5, 0) ? 0.25 : 0.7), 4)}
            {opts(3, [0, 1, 2, 4], FC[3], ease(f, L(4, 0.55), 10) * (f >= L(5, 0) ? 0.25 : 0.7), 4)}
            {opts(4, [0, 1, 2, 3], FC[4], ease(f, L(4, 0.65), 10) * (f >= L(5, 0) ? 0.25 : 0.7), 4)}
          </>
        )}
        {six && (
          <>
            {tr(0, 1)}
            {tr(ti, tj, C.red)}
            {opts(tk, [0, 1, ti, tj], FC[tk], 1, 6)}
          </>
        )}
        {f >= L(7, 0) && f < L(8, 0) && tr(0, 1)}
        <Discs hl={f >= L(4, 0) && f < L(8, 0) ? [0, 1] : []} />
        {/* L0: four choices each */}
        {f < L(1, 0) &&
          P.map((p, i) => {
            const d = [(560 - p[0]) / 260, (430 - p[1]) / 260];
            const bx = p[0] + d[0] * 108;
            const by = p[1] + d[1] * 108;
            const o = ease(f, L(0, 0.15 + i * 0.1), 8);
            return (
              <g key={i} opacity={o}>
                <circle cx={bx} cy={by} r={30} fill={C.amber} />
                <text x={bx} y={by + 2} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={42} textAnchor="middle" dominantBaseline="central">4</text>
              </g>
            );
          })}
      </Stage>
      {f >= L(5, 0) && f < L(7, 0) && (
        <Text x={560} y={745} w={620} size={46} weight={900} color={C.amber} align="center" style={fadeUp(f, L(5, 0.3))}>
          2nd trade only here
        </Text>
      )}
      {/* panel */}
      <Eq y={140} start={L(1, 0.35)} end={L(8, 0)} tex={'4 \\times 4 \\times 4 \\times 4 \\times 4 = 1024'} size={54} />
      <G start={L(2, 0.05)} end={L(8, 0)}>
        <div style={{ position: 'absolute', left: 1070, top: 250, width: 790, height: 130, boxSizing: 'border-box', border: `6px solid ${C.violet}`, borderRadius: 24, background: C.violetSoft, padding: '8px 26px' }}>
          <div style={{ fontSize: 38, fontWeight: 900, color: C.violet }}>Case 1: two trades</div>
        </div>
      </G>
      <Eq x={1100} y={308} start={L(2, 0.4)} end={L(8, 0)} tex={'15 \\times 4 = 60'} size={54} />
      <G start={L(4, 0.05)} end={L(8, 0)}>
        <div style={{ position: 'absolute', left: 1070, top: 405, width: 790, height: 400, boxSizing: 'border-box', border: `6px solid ${C.green}`, borderRadius: 24, background: 'rgba(33,196,93,0.10)', padding: '8px 26px' }}>
          <div style={{ fontSize: 38, fontWeight: 900, color: '#16923f' }}>Case 2: exactly one trade</div>
        </div>
      </G>
      <Eq x={1100} y={470} start={L(4, 0.5)} end={L(8, 0)} tex={'4 \\times 4 \\times 4 = 64'} size={52} />
      <Eq x={1100} y={548} start={L(6, 0.55)} end={L(8, 0)} tex={'3 \\times 4 = 12 \\text{ to throw out}'} size={50} color={C.red} />
      <Eq x={1100} y={626} start={L(7, 0.05)} end={L(8, 0)} tex={'64 - 12 = 52'} size={52} />
      <Eq x={1100} y={704} start={L(7, 0.55)} end={L(8, 0)} tex={'52 \\times 10 = 520'} size={52} />
      <Eq y={150} start={L(8, 0.12)} end={L(10, 0)} tex={'520 + 60 = 580'} size={60} />
      <Eq y={275} start={L(8, 0.55)} end={L(10, 0)} tex={'\\dfrac{580}{1024}'} size={64} />
      <Eq y={475} start={L(9, 0.4)} end={L(10, 0)} tex={'= \\dfrac{145}{256}'} size={76} color={C.green} />
      <G start={L(9, 0.75)} end={L(10, 0)}>
        <Pill x={1090} y={715} color={C.green} style={{ fontSize: 50 }}>Same answer!</Pill>
      </G>
      <G start={L(10, 0.1)}>
        <div style={{ position: 'absolute', left: 1070, top: 520, width: 380, height: 200, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 26, padding: '22px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>Solution 1</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: C.violet, marginTop: 8 }}>add &amp; fix</div>
        </div>
        <div style={{ position: 'absolute', left: 1480, top: 520, width: 380, height: 200, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.green}`, borderRadius: 26, padding: '22px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted }}>Solution 2</div>
          <div style={{ fontSize: 56, fontWeight: 900, color: '#16923f', marginTop: 8 }}>cases</div>
        </div>
      </G>
    </>
  );
};

const TrapCard: React.FC<{ x: number; y: number; start: number; head: string; note: string; rows: { tex: string; start: number }[] }> = ({ x, y, start, head, note, rows }) => (
  <G start={start}>
    <div style={{ position: 'absolute', left: x, top: y, width: 850, height: 370, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.red}`, borderRadius: 28, padding: '14px 28px', boxShadow: '0 8px 30px rgba(239,67,67,0.12)' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 20, whiteSpace: 'nowrap' }}>
        <div style={{ fontSize: 50, fontWeight: 900, color: C.red }}>{head}</div>
        <div style={{ fontSize: 36, fontWeight: 800, color: C.muted }}>{note}</div>
      </div>
    </div>
    {rows.map((r, i) => (
      <Eq key={i} x={x + 28} y={y + 86 + i * 140} start={r.start} tex={r.tex} size={48} />
    ))}
  </G>
);

const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <TrapCard x={90} y={105} start={L(0, 0.1)} head="Choice E: 5/8" note="no fixing" rows={[{ tex: '\\dfrac{10}{16} = \\dfrac{5}{8}', start: L(0, 0.35) }, { tex: '\\text{double trades counted twice}', start: L(1, 0.15) }]} />
      <TrapCard x={980} y={105} start={L(2, 0.1)} head="Choice B: 65/128" note="subtracted twice" rows={[{ tex: '\\dfrac{160}{256} - \\dfrac{30}{256} = \\dfrac{130}{256} = \\dfrac{65}{128}', start: L(2, 0.5) }, { tex: '30 \\text{ taken away, not } 15', start: L(3, 0.35) }]} />
      <TrapCard x={90} y={485} start={L(4, 0.1)} head="Choice C: 9/16" note="overlap rounded" rows={[{ tex: '\\dfrac{10}{16} - \\dfrac{1}{16} = \\dfrac{9}{16} = \\dfrac{144}{256}', start: L(4, 0.5) }, { tex: '\\dfrac{1}{16} = \\dfrac{16}{256} \\text{ vs real } \\dfrac{15}{256}', start: L(5, 0.3) }]} />
      <TrapCard x={980} y={485} start={L(6, 0.1)} head="Choice A: 111/256" note="chance of NO trade" rows={[{ tex: '1 - \\dfrac{145}{256} = \\dfrac{111}{256}', start: L(6, 0.5) }, { tex: '\\dfrac{111}{256} + \\dfrac{145}{256} = 1', start: L(7, 0.4) }]} />
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Outcome net={N4} out={[1, 2, 3, 0]} p={ease(f, at(scene, 0, 0.45), 20)} />
        <Discs net={N4} />
      </Stage>
      <div style={{ position: 'absolute', left: 1060, top: 190, width: 820, boxSizing: 'border-box', background: C.card, borderRadius: 30, padding: '30px 38px', fontSize: 44, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        <Mark on={at(scene, 0, 0.3)}>Four friends</Mark> each give one gift to one of the other three, at random. What is the{' '}
        <Mark on={at(scene, 1, 0.3)}>probability that at least one pair trades</Mark>?
      </div>
    </>
  );
};

const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const P = N4.pos;
  const ch = pairsOf(4);
  const PAIRINGS: [number, number][][] = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]];
  const sheet = f >= L(1, 0) && f < L(2, 0);
  const which = f < L(1, 0.35) ? 0 : f < L(1, 0.65) ? 1 : 2;
  const done = f >= L(2, 0);
  const miniO = ease(f, L(1, 0.15), 10) * (1 - ease(f, L(2, 0), 10));
  return (
    <>
      <Stage>
        {!sheet && !done && ch.map(([i, j], k) => <Chord key={k} a={P[i]} b={P[j]} color={GREY} w={7} o={0.8} p={ease(f, L(0, 0.05 + k * 0.05), 10)} />)}
        {sheet && PAIRINGS[which].map(([i, j]) => (
          <g key={`${i}${j}`}>
            <Arrow a={P[i]} b={P[j]} color={TRADE} w={10} />
            <Arrow a={P[j]} b={P[i]} color={TRADE} w={10} />
          </g>
        ))}
        <Discs net={N4} />
        {miniO > 0 && (
          <>
            <MiniSq cx={1220} cy={300} trades={PAIRINGS[0]} o={ease(f, L(1, 0.2), 10) * miniO} />
            <MiniSq cx={1500} cy={300} trades={PAIRINGS[1]} o={ease(f, L(1, 0.45), 10) * miniO} />
            <MiniSq cx={1780} cy={300} trades={PAIRINGS[2]} o={ease(f, L(1, 0.7), 10) * miniO} />
          </>
        )}
      </Stage>
      <Eq y={130} start={L(0, 0.35)} end={L(1, 0.05)} tex={'\\dfrac{1}{3} \\times \\dfrac{1}{3} = \\dfrac{1}{9}'} size={56} />
      <Eq y={300} start={L(0, 0.75)} end={L(1, 0.05)} tex={'6 \\times \\dfrac{1}{9}'} size={56} />
      <Eq x={1100} y={420} start={L(1, 0.2)} end={L(2, 0)} tex={'\\{AB,CD\\}'} size={40} />
      <Eq x={1380} y={420} start={L(1, 0.45)} end={L(2, 0)} tex={'\\{AC,BD\\}'} size={40} />
      <Eq x={1660} y={420} start={L(1, 0.7)} end={L(2, 0)} tex={'\\{AD,BC\\}'} size={40} />
      <Eq y={520} start={L(1, 0.75)} end={L(2, 0)} tex={'3 \\times \\dfrac{1}{81}'} size={60} />
      <Eq y={140} start={L(2, 0.1)} tex={'\\dfrac{6}{9} = \\dfrac{54}{81}'} size={56} />
      <Eq y={300} start={L(2, 0.5)} tex={'- \\dfrac{3}{81}'} size={56} />
      <Eq y={470} start={L(3, 0.05)} tex={'= \\dfrac{51}{81} = \\dfrac{17}{27}'} size={68} color={C.green} />
      <Sequence from={L(3, 0.85)} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      <G start={L(3, 0.85)}>
        <Pill x={1100} y={700} color={C.green} style={{ fontSize: 56 }}>Answer: 17/27</Pill>
      </G>
      <Confetti x={1700} y={300} start={L(3, 0.85)} seed={5} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const o = ease(f, L(1, 0.1), 12);
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 150, width: 1400, boxSizing: 'border-box', background: C.card, border: `6px solid ${C.violet}`, borderRadius: 32, padding: '34px 50px', fontSize: 62, fontWeight: 900, lineHeight: 1.3, textAlign: 'center', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, 4) }}>
        <Mark on={L(0, 0.3)}>Add each event</Mark>, subtract the overlaps where two happen together.
      </div>
      <Stage>
        <g opacity={o}>
          <Arrow a={[640, 640]} b={[1000, 520]} color={C.red} w={10} curv={0} r={54} />
          <Arrow a={[640, 640]} b={[1000, 760]} color={C.red} w={10} curv={0} r={54} />
          <Friend p={[640, 640]} name="Ava" color={FC[0]} />
          <Friend p={[1000, 520]} name="Ben" color={FC[1]} />
          <Friend p={[1000, 760]} name="Cal" color={FC[2]} />
          <XMark at={[820, 640]} size={150} opacity={ease(f, L(1, 0.4), 8)} />
        </g>
      </Stage>
      <Text x={1130} y={600} w={700} size={52} weight={900} color={C.red} style={fadeUp(f, L(1, 0.3))}>Ava gives two gifts</Text>
      <SignOff start={L(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(N5, O_TR, 'P(at least one trade)?'),
  'sol1-pair': SolPair,
  'sol1-overlap': SolOverlap,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(N4, [1, 2, 3, 0], '4 friends: P(at least one trade)?'),
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the ring with an Ava<->Ben trade and a "?", no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Odds of', <span style={{ color: C.violet }}>a Swap?</span>]}>
    <svg viewBox="215 90 690 630" style={{ width: '100%', height: '100%' }}>
      <Outcome out={O_TR} w={11} curv={70} />
      <Discs />
      <circle cx={683} cy={260} r={40} fill={C.amber} />
      <text x={683} y={262} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={58} textAnchor="middle" dominantBaseline="central">?</text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
