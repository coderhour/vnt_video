import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeTo, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { NUNITO } from '../../lib/fonts';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Audio, Sequence, useVideoConfig } from 'remotion';
import { pop } from '../../lib/anim';
import { Answer, Confetti, Pill, Text } from '../../lib/ui';

/** Answer badge for three-digit numbers (lib Answer's 120 px font overflows a 240 px circle). */
const Badge3: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sc = pop(f, start, fps);
  return (
    <>
      <Sequence from={start} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
      {sc > 0 && (
        <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 92, fontWeight: 900, transform: `scale(${sc})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
          {value}
        </div>
      )}
    </>
  );
};

export const SLUG = '2026-11-17-six-squares-rectangle';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- geometry (maths coordinates, y UP, origin = bottom-left of the rectangle) ----------
// Rectangle 22 wide x 26 tall. The variant is the SAME picture x1.5 in units, drawn at the same pixel size,
// so one figure serves both (only the labels differ). Names are internal; the narration never says them.
type K = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
const KEYS: K[] = ['F', 'E', 'D', 'C', 'A', 'B'];
const SQ: Record<K, [number, number, number]> = {
  A: [0, 0, 10],
  D: [0, 10, 8],
  F: [0, 18, 8],
  C: [8, 10, 2],
  B: [10, 0, 12],
  E: [8, 12, 14],
};
const W = 22;
const H = 26;
const PANEL = 900;
const plane = (ox: number, oy: number, u: number) => (p: Pt): Pt => [ox + p[0] * u, oy - p[1] * u];
const M = plane(230, 786, 23);
const COL: Record<K, string> = { A: C.blue, B: C.primary, C: C.amber, D: C.violet, E: '#e0449b', F: C.violet };

const pls = (f: number, s: number, d = 24) => interpolate(f, [s, s + d / 2, s + d], [0, 1, 0], clamp);
const win = (f: number, a: number, b: number) => ease(f, a, 10) * fadeTo(f, b, 0, 10);

// ---------- drawing helpers ----------
const Label: React.FC<{ p: Pt; text: string; color?: string; size?: number; opacity?: number }> = ({ p, text, color = C.ink, size = 48, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={opacity} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.card} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

type FigProps = {
  m?: (p: Pt) => Pt;
  prog?: number; // 0..1 self-drawing of all six squares
  labels?: Partial<Record<K, string>>;
  lcol?: Partial<Record<K, string>>;
  lop?: Partial<Record<K, number>>;
  hi?: Partial<Record<K, number>>; // fill tint 0..1
  hcol?: Partial<Record<K, string>>;
  lsize?: number;
  children?: React.ReactNode;
};

const sqRect = (m: (p: Pt) => Pt, k: K) => {
  const [x, y, s] = SQ[k];
  const tl = m([x, y + s]);
  const br = m([x + s, y]);
  return { x: tl[0], y: tl[1], w: br[0] - tl[0], h: br[1] - tl[1], c: [(tl[0] + br[0]) / 2, (tl[1] + br[1]) / 2] as Pt };
};

const Fig: React.FC<FigProps> = ({ m = M, prog = 1, labels = {}, lcol = {}, lop = {}, hi = {}, hcol = {}, lsize = 48, children }) => (
  <g>
    {KEYS.map((k, i) => {
      const r = sqRect(m, k);
      const p = Math.max(0, Math.min(1, prog * 2.2 - i * 0.24));
      if (p <= 0) return null;
      const per = 2 * (r.w + r.h);
      return (
        <g key={k}>
          <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={C.card} opacity={Math.min(1, p * 2)} />
          {(hi[k] ?? 0) > 0 && <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={hcol[k] ?? COL[k]} opacity={0.5 * (hi[k] ?? 0)} />}
          <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" strokeDasharray={per} strokeDashoffset={per * (1 - p)} />
        </g>
      );
    })}
    {children}
    {KEYS.map((k) => {
      const t = labels[k];
      if (t === undefined) return null;
      const r = sqRect(m, k);
      return <Label key={k} p={r.c} text={t} color={lcol[k] ?? C.ink} size={lsize} opacity={(lop[k] ?? 1) * (prog >= 1 ? 1 : 0)} />;
    })}
  </g>
);

/** A straight highlight between two maths points. */
const Seg: React.FC<{ a: Pt; b: Pt; color: string; op: number; w?: number; dash?: boolean; m?: (p: Pt) => Pt }> = ({ a, b, color, op, w = 12, dash, m = M }) => {
  if (op <= 0) return null;
  const p = m(a);
  const q = m(b);
  return <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={color} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '14 10' : undefined} opacity={op} />;
};

/** A bracket along a side, offset outwards, with a label. dir = outward unit vector in px. */
const Brace: React.FC<{ a: Pt; b: Pt; dir: Pt; color: string; op: number; text?: string; off?: number; lsize?: number; ldx?: number; ldy?: number }> = ({ a, b, dir, color, op, text, off = 34, lsize = 48, ldx = 0, ldy = 0 }) => {
  if (op <= 0) return null;
  const p = M(a);
  const q = M(b);
  const P: Pt = [p[0] + dir[0] * off, p[1] + dir[1] * off];
  const Q: Pt = [q[0] + dir[0] * off, q[1] + dir[1] * off];
  const e = 14;
  return (
    <g opacity={op}>
      <path d={`M ${p[0] + dir[0] * (off - e)} ${p[1] + dir[1] * (off - e)} L ${P[0]} ${P[1]} L ${Q[0]} ${Q[1]} L ${q[0] + dir[0] * (off - e)} ${q[1] + dir[1] * (off - e)}`} fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      {text && <Label p={[(P[0] + Q[0]) / 2 + dir[0] * 46 + ldx, (P[1] + Q[1]) / 2 + dir[1] * 40 + ldy]} text={text} color={color} size={lsize} />}
    </g>
  );
};

const UP: Pt = [0, -1];
const DOWN: Pt = [0, 1];
const LEFT: Pt = [-1, 0];
const RIGHT: Pt = [1, 0];

// perimeter walk: top (left→right), right (down), bottom (right→left), left (up). d in 0..96 units.
const WALK: Pt[] = [[0, H], [W, H], [W, 0], [0, 0], [0, H]];
const LENS = [W, H, W, H];
const posAt = (d: number): Pt => {
  let r = d;
  for (let i = 0; i < 4; i++) {
    if (r <= LENS[i] || i === 3) {
      const t = Math.min(1, r / LENS[i]);
      const a = WALK[i];
      const b = WALK[i + 1];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    r -= LENS[i];
  }
  return WALK[0];
};

/** The tracer: a coloured trail around the outside edge with a dot at its head. t in 0..1. */
const Tracer: React.FC<{ t: number; color?: string; op?: number }> = ({ t, color = C.red, op = 1 }) => {
  if (t <= 0 || op <= 0) return null;
  const d = 96 * t;
  const pts = WALK.map(M);
  const dd = `M ${pts.map((q) => q.join(' ')).join(' L ')}`;
  const head = M(posAt(d));
  return (
    <g opacity={op}>
      <path d={dd} fill="none" stroke={color} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" pathLength={96} strokeDasharray={`${d} 200`} />
      <circle cx={head[0]} cy={head[1]} r={17} fill={color} stroke="#fff" strokeWidth={5} />
    </g>
  );
};

// the nine edge pieces of the walk, as [from, to, square]
const PIECES: [number, number, K][] = [
  [0, 8, 'F'],
  [8, 22, 'E'],
  [22, 36, 'E'],
  [36, 48, 'B'],
  [48, 60, 'B'],
  [60, 70, 'A'],
  [70, 80, 'A'],
  [80, 88, 'D'],
  [88, 96, 'F'],
];
const flashFor = (d: number): Partial<Record<K, number>> => {
  const o: Partial<Record<K, number>> = {};
  for (const [a, b, k] of PIECES) o[k] = Math.max(o[k] ?? 0, interpolate(d, [a - 0.5, a + 1.5, b - 1.5, b + 0.5], [0, 1, 1, 0], clamp));
  return o;
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; opacity?: number }> = ({ y, tex, start, x = PANEL, size = 54, color = C.ink, opacity = 1 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: (s.opacity as number) * opacity }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Fade: React.FC<{ o: number; children: React.ReactNode }> = ({ o, children }) => <div style={{ opacity: o, position: 'absolute', inset: 0 }}>{children}</div>;

const Tick: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, ...fadeUp(f, start, 10) }}>
      <svg width={52} height={52} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={C.green} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
};

const CHOICES = ['72', '84', '90', '96', '104'];
const ChipRow: React.FC<{ x: number; y: number; start?: (i: number) => number; pulse?: (i: number) => number; state?: (i: number) => 'wrong' | 'right' | null; size?: number }> = ({ x, y, start = () => 0, pulse = () => 0, state = () => null, size = 48 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {CHOICES.map((c, i) => {
        const st = state(i);
        const border = st === 'wrong' ? C.red : st === 'right' ? C.green : 'transparent';
        return (
          <div key={c} style={{ position: 'relative', ...fadeUp(f, start(i), 10), transform: `scale(${1 + 0.16 * pulse(i)})`, background: C.card, borderRadius: 18, border: `6px solid ${border}`, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', color: st === 'wrong' ? C.red : st === 'right' ? C.green : C.ink }}>
            <span style={{ color: C.muted, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}
            {st && (
              <div style={{ position: 'absolute', top: -26, right: -20, width: 52, height: 52, borderRadius: '50%', background: st === 'wrong' ? C.red : C.green, color: '#fff', fontSize: 34, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {st === 'wrong' ? '✗' : '✓'}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const X = (s: string) => `{\\color{${C.violet}}${s}}`;

// algebra labels on the solved-by-x figure
const ALG: Partial<Record<K, string>> = { D: 'x', F: 'x', A: 'x+2', C: '2', B: 'x+4', E: 'x+6' };
const SOLVED: Partial<Record<K, string>> = { D: '8', F: '8', A: '10', C: '2', B: '12', E: '14' };

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const trace = ease(f, at(scene, 0, 0.12), 80);
  return (
    <>
      <Stage>
        <Fig prog={ease(f, -10, 40)} labels={{ C: '2' }} lcol={{ C: C.amber }} lop={{ C: ease(f, 36, 8) }} hi={{ C: ease(f, 36, 8) * 0.6 }} />
        <Tracer t={trace} />
      </Stage>
      <Pill x={PANEL} y={300} color={C.violet} style={{ ...fadeUp(f, at(scene, 0, 0.3)), fontSize: 64 }}>
        over 100?
      </Pill>
      <Text x={PANEL + 40} y={420} w={600} size={72} weight={900} color={C.muted} style={fadeUp(f, at(scene, 0, 0.45))}>
        or
      </Text>
      <Pill x={PANEL} y={540} color={C.blue} style={{ ...fadeUp(f, at(scene, 0, 0.55)), fontSize: 64 }}>
        under 100?
      </Pill>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0);
  const sqOn = (i: number) => at(scene, 0, 0.22 + i * 0.09);
  const trace = ease(f, at(scene, 1, 0.1), 60);
  const cnt = range(6).filter((i) => f >= sqOn(i)).length;
  const hi: Partial<Record<K, number>> = {};
  KEYS.forEach((k, i) => (hi[k] = pls(f, sqOn(i), 18) * 0.6));
  hi.C = Math.max(hi.C ?? 0, ease(f, at(scene, 0, 0.85), 10) * 0.6);
  return (
    <>
      <Pill x={PANEL - 120} y={160} color={C.violet} style={fadeUp(f, 0)}>
        AMC 8-style
      </Pill>
      <div style={{ position: 'absolute', left: PANEL - 120, top: 255, width: 1100, background: C.card, borderRadius: 32, padding: '36px 46px', fontSize: 50, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
        A rectangle is made of six squares. The smallest square has side 2. What is the perimeter of the rectangle?
      </div>
      <ChipRow x={PANEL - 120} y={640} pulse={(i) => pls(f, at(scene, 2, 0.35 + i * 0.12), 22)} />
      <Stage>
        <Fig labels={{ C: '2' }} lcol={{ C: C.amber }} hi={hi} hcol={{ C: C.amber }} />
        <Tracer t={trace} op={fadeTo(f, at(scene, 2, 0))} />
        <rect x={M([0, H])[0] - 8} y={M([0, H])[1] - 8} width={W * 23 + 16} height={H * 23 + 16} fill="none" stroke={C.primary} strokeWidth={10} rx={6} opacity={pls(f, l1 + 4, 36) * 0.9} />
      </Stage>
      {f >= sqOn(0) && f < at(scene, 1, 0) && (
        <Text x={PANEL - 120} y={745} w={700} size={52} weight={900} color={C.violet}>
          squares: {cnt}
        </Text>
      )}
      <Pill x={PANEL + 540} y={780} color={C.red} style={{ ...fadeUp(f, at(scene, 1, 0.3)), fontSize: 46 }}>
        perimeter = ?
      </Pill>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0.12);
  const l1 = at(scene, 1, 0.15);
  const q = (i: number) => ease(f, l0 + 12 + i * 5, 8);
  const lab: Partial<Record<K, string>> = { C: '2', D: '?', F: '?', A: '?', B: '?', E: '?' };
  const lop: Partial<Record<K, number>> = { D: q(0), F: q(1), A: q(2), B: q(3), E: q(4) };
  const bw = ease(f, l1, 10);
  const bh = ease(f, l1 + 22, 10);
  return (
    <>
      <Stage>
        <Fig labels={lab} lcol={{ C: C.amber, D: C.muted, F: C.muted, A: C.muted, B: C.muted, E: C.muted }} lop={lop} hi={{ C: pls(f, l0, 40) * 0.7 }} hcol={{ C: C.amber }} />
        <Brace a={[0, H]} b={[W, H]} dir={UP} color={C.red} op={bw} text="width = ?" off={30} lsize={46} />
        <Brace a={[W, H]} b={[W, 0]} dir={RIGHT} color={C.red} op={bh} text="height = ?" off={30} lsize={46} ldx={90} />
      </Stage>
      <Text x={PANEL + 90} y={250} w={900} size={56} weight={900} style={fadeUp(f, l0 + 4)}>
        We know just one size.
      </Text>
      <Text x={PANEL + 90} y={640} w={900} size={46} weight={800} style={fadeUp(f, l1 + 20)}>
        perimeter = width + height
        <br />+ width + height
      </Text>
    </>
  );
};

const makePause = (labels: Partial<Record<K, string>>, prompt: string | null): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Fig labels={labels} lcol={{ C: C.amber }} />
      </Stage>
      <Countdown scene={scene} seconds={5} x={1380} y={430} tick={TICK} />
      {prompt && (
        <Text x={PANEL + 40} y={690} w={900} size={40} weight={600} color={C.muted} style={fadeUp(f, 8)}>
          {prompt}
        </Text>
      )}
    </>
  );
};

const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const o = (i: number, t = 0.1) => ease(f, at(scene, i, t), 10);
  const l1 = o(1);
  const l2 = o(2, 0.35);
  const l3 = o(3, 0.45);
  const l4 = o(4, 0.45);
  const l5 = o(5, 0.45);
  const labels: Partial<Record<K, string>> = { C: '2', D: 'x', A: 'x+2', B: 'x+4', E: 'x+6', F: 'y' };
  const lop: Partial<Record<K, number>> = { D: l1, A: l2, B: l3, E: l4, F: l5 };
  const rows = (
    <>
      <Eq y={300} start={at(scene, 2, 0.5)} tex="x + 2" color={C.blue} />
      <Eq y={400} start={at(scene, 3, 0.55)} tex="(x + 2) + 2 = x + 4" color={C.primary} />
      <Eq y={500} start={at(scene, 4, 0.55)} tex="2 + (x + 4) = x + 6" color={'#e0449b'} />
    </>
  );
  const strategy = { ...fadeUp(f, at(scene, 0, 0.2)), opacity: ease(f, at(scene, 0, 0.2), 14) * fadeTo(f, at(scene, 1, 0), 0, 10) };
  return (
    <>
      <Stage>
        <Fig
          labels={labels}
          lcol={{ C: C.amber, D: C.violet, A: C.blue, B: C.primary, E: '#e0449b', F: C.violet }}
          lop={lop}
          hi={{ D: pls(f, at(scene, 1, 0.1), 50) * 0.7, A: l2 * 0.2, B: l3 * 0.2, E: l4 * 0.2, F: pls(f, at(scene, 5, 0.1), 40) * 0.7 }}
        >
          <Seg a={[0, 10]} b={[8, 10]} color={C.violet} op={win(f, at(scene, 2, 0.05), at(scene, 3, 0))} />
          <Seg a={[8, 10]} b={[10, 10]} color={C.amber} op={win(f, at(scene, 2, 0.05), at(scene, 3, 0))} />
          <Seg a={[10, 0]} b={[10, 10]} color={C.blue} op={win(f, at(scene, 3, 0.05), at(scene, 4, 0))} />
          <Seg a={[10, 10]} b={[10, 12]} color={C.amber} op={win(f, at(scene, 3, 0.05), at(scene, 4, 0))} />
          <Seg a={[8, 12]} b={[10, 12]} color={C.amber} op={win(f, at(scene, 4, 0.05), at(scene, 5, 0))} />
          <Seg a={[10, 12]} b={[22, 12]} color={C.primary} op={win(f, at(scene, 4, 0.05), at(scene, 5, 0))} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 190, width: 900, background: C.card, borderRadius: 28, padding: '28px 40px', fontSize: 56, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...strategy }}>
        <span style={{ color: C.violet }}>Name one square,</span> build the rest
      </div>
      <Eq y={200} start={at(scene, 1, 0.5)} tex={`\\text{side} = ${X('x')}`} />
      {rows}
    </>
  );
};

const Sol1b: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gone = fadeTo(f, at(scene, 3, 0));
  const gone2 = fadeTo(f, at(scene, 5, 0.3));
  const L = (i: number, t = 0) => at(scene, i, t);
  const topHi = ease(f, L(0, 0.15), 10) * fadeTo(f, L(3), 0, 10);
  const labels: Partial<Record<K, string>> = { C: '2', D: 'x', A: 'x+2', B: 'x+4', E: 'x+6', F: f >= L(2, 0.6) ? 'x' : 'y' };
  const lcol: Partial<Record<K, string>> = { C: C.amber, D: C.violet, A: C.blue, B: C.primary, E: '#e0449b', F: f >= L(2, 0.6) ? C.violet : C.ink };
  const sideOp = win(f, L(3, 0.05), L(4, 0));
  const rightOp = win(f, L(4, 0.05), L(5, 0));
  const found = L(5, 0.78);
  return (
    <>
      <Stage>
        <Fig labels={labels} lcol={lcol} hi={{ F: pls(f, L(2, 0.5), 30) * 0.5 }}>
          <Seg a={[0, H]} b={[8, H]} color={C.violet} op={topHi} />
          <Seg a={[8, H]} b={[W, H]} color={'#e0449b'} op={topHi} />
          <Seg a={[0, 0]} b={[10, 0]} color={C.blue} op={topHi} />
          <Seg a={[10, 0]} b={[W, 0]} color={C.primary} op={topHi} />
          <Seg a={[0, 18]} b={[0, H]} color={C.violet} op={sideOp} />
          <Seg a={[0, 10]} b={[0, 18]} color={C.violet} op={sideOp} />
          <Seg a={[0, 0]} b={[0, 10]} color={C.blue} op={sideOp} />
          <Seg a={[W, 0]} b={[W, 12]} color={C.primary} op={rightOp} />
          <Seg a={[W, 12]} b={[W, H]} color={'#e0449b'} op={rightOp} />
        </Fig>
      </Stage>
      <Fade o={gone}>
        <Eq y={170} start={L(1, 0.05)} size={50} tex={`\\text{top} = y + (x + 6)`} />
        <Eq y={260} start={L(1, 0.5)} size={44} tex={`\\text{bottom} = (x + 2) + (x + 4) = 2x + 6`} />
        <Eq y={380} start={L(2, 0.1)} size={54} tex="y + x + 6 = 2x + 6" />
        <Eq y={460} start={L(2, 0.4)} size={44} color={C.red} tex={`-(x + 6) \\text{ on both sides}`} />
        <Eq y={560} start={L(2, 0.65)} size={62} color={C.green} tex="y = x" />
      </Fade>
      <Fade o={gone2}>
        <Eq y={170} start={L(3, 0.2)} size={50} tex={`\\text{left} = x + x + (x + 2) = 3x + 2`} />
        <Eq y={260} start={L(4, 0.2)} size={44} tex={`\\text{right} = (x + 4) + (x + 6) = 2x + 10`} />
        <Eq y={380} start={L(5, 0.12)} size={56} tex="3x + 2 = 2x + 10" />
        <Eq y={460} start={L(5, 0.3)} size={44} color={C.red} tex={`-2x \\text{ on both sides}`} />
        <Eq y={560} start={L(5, 0.45)} size={56} tex="x + 2 = 10" />
        <Eq y={680} start={found} size={66} color={C.green} tex="x = 8" />
      </Fade>
    </>
  );
};

const Sol1c: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const m1 = f >= L(0, 0.15);
  const m2 = f >= L(1, 0.08);
  const labels: Partial<Record<K, string>> = {
    C: '2',
    D: m2 ? '8' : 'x',
    F: m2 ? '8' : 'x',
    A: m1 ? '10' : 'x+2',
    B: m1 ? '12' : 'x+4',
    E: m1 ? '14' : 'x+6',
  };
  const lcol: Partial<Record<K, string>> = { C: C.amber, D: m2 ? C.ink : C.violet, F: m2 ? C.ink : C.violet, A: m1 ? C.ink : C.blue, B: m1 ? C.ink : C.primary, E: m1 ? C.ink : '#e0449b' };
  const walk = ease(f, L(3, 0.1), Math.round(scene.lines[3].frames * 0.8));
  const d = 96 * walk;
  const flash = flashFor(d);
  const hi: Partial<Record<K, number>> = {};
  KEYS.forEach((k) => (hi[k] = walk > 0 ? (flash[k] ?? 0) * 0.6 * fadeTo(f, at(scene, 4, 0), 0, 6) : 0));
  const o4 = (t: number) => L(4, t);
  const fadeRows = fadeTo(f, L(3, 0));
  const tr = ease(f, L(4, 0.0), 6) * 0;
  void tr;
  const tot = (t: number) => ease(f, o4(t), 8);
  const done = L(4, 0.95);
  const cardOp = ease(f, L(4, 0.55), 12);
  return (
    <>
      <Stage>
        <Fig labels={labels} lcol={lcol} hi={hi} hcol={{ A: C.red, B: C.red, D: C.red, E: C.red, F: C.red }}>
          <Brace a={[0, 0]} b={[W, 0]} dir={DOWN} color={C.primary} op={win(f, L(1, 0.2), L(3, 0)) * 0.8} off={26} />
          <Brace a={[0, H]} b={[W, H]} dir={UP} color={C.primary} op={win(f, L(1, 0.4), L(3, 0)) * 0.8} off={26} />
          <Brace a={[0, 0]} b={[0, H]} dir={LEFT} color={C.blue} op={win(f, L(2, 0.2), L(3, 0)) * 0.8} off={26} />
          <Brace a={[W, 0]} b={[W, H]} dir={RIGHT} color={C.blue} op={win(f, L(2, 0.4), L(3, 0)) * 0.8} off={26} />
        </Fig>
        <Tracer t={walk} op={fadeTo(f, L(4, 0))} />
        <Label p={[M([W / 2, H])[0], M([0, H])[1] - 40]} text="22" color={C.primary} opacity={tot(0.02)} size={54} />
        <Label p={[M([W, H / 2])[0] + 56, M([W, H / 2])[1]]} text="26" color={C.blue} opacity={tot(0.15)} size={54} />
        <Label p={[M([W / 2, 0])[0], M([0, 0])[1] + 40]} text="22" color={C.primary} opacity={tot(0.3)} size={54} />
        <Label p={[M([0, H / 2])[0] - 56, M([0, H / 2])[1]]} text="26" color={C.blue} opacity={tot(0.43)} size={54} />
      </Stage>
      <Fade o={fadeRows}>
        <Eq y={170} start={L(0, 0.22)} size={48} tex="x + 2 = 10" />
        <Eq y={170} x={PANEL + 330} start={L(0, 0.5)} size={48} tex="x + 4 = 12" />
        <Eq y={170} x={PANEL + 680} start={L(0, 0.78)} size={48} tex="x + 6 = 14" />
        <Eq y={290} start={L(1, 0.4)} size={52} tex="10 + 12 = 22" />
        <Tick x={PANEL + 420} y={298} start={L(1, 0.55)} />
        <Eq y={370} start={L(1, 0.7)} size={52} tex="8 + 14 = 22" />
        <Tick x={PANEL + 420} y={378} start={L(1, 0.85)} />
        <Eq y={470} start={L(2, 0.3)} size={52} tex="8 + 8 + 10 = 26" />
        <Tick x={PANEL + 470} y={478} start={L(2, 0.45)} />
        <Eq y={550} start={L(2, 0.6)} size={52} tex="12 + 14 = 26" />
        <Tick x={PANEL + 420} y={558} start={L(2, 0.72)} />
        <Pill x={PANEL} y={660} color={C.green} style={{ ...fadeUp(f, L(2, 0.8)), fontSize: 46 }}>
          It fits!
        </Pill>
      </Fade>
      <Eq y={230} start={L(4, 0.5)} size={64} color={C.green} tex="22 + 26 + 22 + 26 = 96" />
      <Pill x={PANEL} y={380} color={C.green} style={{ ...fadeUp(f, L(4, 0.8)), fontSize: 46, opacity: cardOp }}>
        under 100 ✓
      </Pill>
      <Confetti x={1560} y={640} start={done} seed={7} />
      <Answer x={1560} y={640} value="96" chime={CHIME} start={done} />
      <Pill x={1560 - 100} y={400} color={C.violet} style={{ ...fadeUp(f, done), fontSize: 40 }}>
        Choice D
      </Pill>
    </>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const guess = f >= L(1, 0.1) && f < L(3, 0);
  const final8 = f >= L(5, 0.0);
  const labels: Partial<Record<K, string>> = guess
    ? { C: '2', D: '4', F: '4', A: '6', B: '8', E: '10' }
    : final8
      ? { C: '2', D: '8', F: '8', A: '10', B: '12', E: '14' }
      : { C: '2', D: 'x', F: 'x', A: 'x+2', B: 'x+4', E: 'x+6' };
  const grow = (ks: K[], s: number) => ks.reduce((o, k) => ({ ...o, [k]: pls(f, s, 40) * 0.7 }), {} as Partial<Record<K, number>>);
  const hi = { ...grow(['F', 'D', 'A'], L(3, 0.28)), ...grow(['B', 'E'], L(3, 0.6)) };
  const colx = [PANEL, PANEL + 110, PANEL + 520];
  const rowY = [310, 390, 470, 550, 630];
  const cell = (c: number, y: number, tex: string, start: number, color = C.ink, size = 44) => <Eq key={`${c}-${y}-${tex}`} x={colx[c]} y={y} start={start} size={size} color={color} tex={tex} />;
  const xs = ['4', '5', '6', '7', '8'];
  const gaps = ['4', '3', '2', '1', '0'];
  const barOp = ease(f, L(2, 0.1), 10) * fadeTo(f, L(3, 0));
  const barL = ease(f, L(2, 0.25), 20) * 14 * 11;
  const barR = ease(f, L(2, 0.5), 20) * 18 * 11;
  const bump = ease(f, L(3, 0.28), 10) * fadeTo(f, L(4, 0));
  return (
    <>
      <Stage>
        <Fig labels={labels} lcol={{ C: C.amber }} hi={hi} hcol={{ A: C.violet, D: C.violet, F: C.violet, B: C.blue, E: C.blue }} />
        <g opacity={barOp}>
          <rect x={764} y={786 - barL} width={44} height={barL} fill={C.violet} rx={6} />
          <rect x={830} y={786 - barR} width={44} height={barR} fill={C.blue} rx={6} />
          <text x={786} y={824} fontSize={28} fontWeight={800} fill={C.muted} textAnchor="middle" fontFamily={NUNITO}>left</text>
          <text x={852} y={824} fontSize={28} fontWeight={800} fill={C.muted} textAnchor="middle" fontFamily={NUNITO}>right</text>
        </g>
        <Label p={[150, 480]} text="+3" color={C.violet} opacity={bump} size={64} />
        <Label p={[800, 560]} text="+2" color={C.blue} opacity={bump} size={64} />
      </Stage>
      <Fade o={fadeTo(f, L(6, 0), 0, 10)}>
      <Eq x={colx[0]} y={170} start={L(0, 0.3)} size={44} tex="x" color={C.muted} />
      <Eq x={colx[1]} y={170} start={L(0, 0.4)} size={44} tex="\text{left}" color={C.violet} />
      <Eq x={colx[1]} y={225} start={L(0, 0.5)} size={32} tex="x + x + (x + 2)" color={C.muted} />
      <Eq x={colx[2]} y={170} start={L(0, 0.6)} size={44} tex="\text{right}" color={C.blue} />
      <Eq x={colx[2]} y={225} start={L(0, 0.7)} size={32} tex="(x + 4) + (x + 6)" color={C.muted} />
      <Eq x={colx[2] + 340} y={170} start={L(0, 0.8)} size={44} tex="\text{gap}" color={C.red} />
      {/* row x = 4 */}
      {cell(0, rowY[0], '4', L(1, 0.5))}
      {cell(1, rowY[0], '4 + 4 + 6 = 14', L(2, 0.5), C.violet)}
      {cell(2, rowY[0], '8 + 10 = 18', L(2, 0.75), C.blue)}
      <Eq x={colx[2] + 340} y={rowY[0]} start={L(2, 0.95)} size={44} color={C.red} tex="4" />
      {/* rows 5..8: only x and gap */}
      {[1, 2, 3, 4].map((r) => (
        <div key={r}>
          {cell(0, rowY[r], xs[r], L(4, 0.03 + r * 0.07), r === 4 && final8 ? C.green : C.ink)}
          <Eq x={colx[1]} y={rowY[r]} start={L(4, 0.03 + r * 0.07)} size={44} color={C.muted} tex={r === 4 && final8 ? '26' : '\\ldots'} opacity={r === 4 && final8 ? 0 : 1} />
          <Eq x={colx[2]} y={rowY[r]} start={L(4, 0.03 + r * 0.07)} size={44} color={C.muted} tex={r === 4 && final8 ? '26' : '\\ldots'} opacity={r === 4 && final8 ? 0 : 1} />
          <Eq x={colx[2] + 340} y={rowY[r]} start={L(4, 0.34 + r * 0.07)} size={44} color={r === 4 ? C.green : C.red} tex={gaps[r]} />
        </div>
      ))}
      <Eq x={colx[0]} y={720} start={L(4, 0.84)} size={50} color={C.violet} tex="4 + 4 = 8" />
      {/* final row cells */}
      <Eq x={colx[1]} y={rowY[4]} start={L(5, 0.65)} size={44} color={C.green} tex="26" />
      <Eq x={colx[2]} y={rowY[4]} start={L(5, 0.8)} size={44} color={C.green} tex="26" />
      <div style={{ position: 'absolute', left: PANEL - 20, top: rowY[4] - 14, width: 960, height: 84, border: `6px solid ${C.green}`, borderRadius: 20, opacity: ease(f, L(5, 0.6), 10) * fadeTo(f, L(6, 0)) }} />
      </Fade>
      <div style={{ position: 'absolute', left: PANEL, top: 300, width: 900, background: C.card, borderRadius: 28, padding: '28px 40px', fontSize: 52, fontWeight: 800, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, L(6, 0.3), 12) }}>
        Pick it when an equation feels slippery, or to check
      </div>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const wrongE = L(1, 0.92);
  const wrongB = L(2, 0.92);
  const wrongA = L(3, 0.92);
  const wrongC = L(4, 0.92);
  const state = (i: number) => {
    if (i === 3) return f >= L(0, 0.0) ? null : null;
    if (i === 4) return f >= wrongE ? 'wrong' : null;
    if (i === 1) return f >= wrongB ? 'wrong' : null;
    if (i === 0) return f >= wrongA ? 'wrong' : null;
    if (i === 2) return f >= wrongC ? 'wrong' : null;
    return null;
  };
  const pulse = (i: number) => (i === 4 ? pls(f, L(0, 0.05), 24) : i === 1 ? pls(f, L(2, 0.05), 24) : i === 0 ? pls(f, L(3, 0.05), 24) : i === 2 ? pls(f, L(4, 0.05), 24) : 0);
  // ghost 26 x 26 square
  const g0 = ease(f, L(0, 0.35), 16) * fadeTo(f, L(1, 0.05), 0, 14);
  const g = M([26, 26]);
  const o = M([0, 0]);
  const b12 = ease(f, L(2, 0.05), 10) * fadeTo(f, L(4, 0), 0, 10);
  const flash = pls(f, L(2, 0.25), 30);
  const er1 = ease(f, L(2, 0.55), 12) * fadeTo(f, L(4, 0), 0, 10);
  const er2 = ease(f, L(3, 0.35), 12) * fadeTo(f, L(4, 0), 0, 10);
  const w22 = ease(f, L(1, 0.15), 10) * fadeTo(f, L(2, 0), 0, 10);
  return (
    <>
      <ChipRow x={PANEL - 20} y={170} state={state} pulse={pulse} size={44} />
      <Stage>
        <Fig labels={SOLVED} lcol={{ C: C.amber }} hi={{ B: b12 * 0.35 }} hcol={{ B: C.red }}>
          {/* ghost square */}
          <rect x={o[0]} y={g[1]} width={g[0] - o[0]} height={o[1] - g[1]} fill="none" stroke={C.red} strokeWidth={6} strokeDasharray="16 12" opacity={g0} />
          <Brace a={[0, H]} b={[W, H]} dir={UP} color={C.red} op={w22} text="22" off={26} />
          {/* the two sides of the 12 square on the outline */}
          <Seg a={[W, 0]} b={[W, 12]} color={C.red} op={b12 * (0.3 + 0.7 * flash)} w={14} />
          <Seg a={[10, 0]} b={[W, 0]} color={C.red} op={b12 * (0.3 + 0.7 * flash)} w={14} />
          {/* erased */}
          <Seg a={[10, 0]} b={[W, 0]} color={C.bg} op={er1} w={16} />
          <Seg a={[10, 0]} b={[W, 0]} color={C.red} op={er1} w={5} dash />
          <Seg a={[W, 0]} b={[W, 12]} color={C.bg} op={er2} w={16} />
          <Seg a={[W, 0]} b={[W, 12]} color={C.red} op={er2} w={5} dash />
        </Fig>
      </Stage>
      <Fade o={ease(f, L(0), 6) * fadeTo(f, L(2, 0), 0, 10)}>
        <Eq y={300} start={L(0, 0.55)} size={58} color={C.red} tex="4 \times 26 = 104" />
        <Text x={PANEL} y={400} w={900} size={48} weight={900} color={C.red} style={fadeUp(f, L(1, 0.35))}>
          width is 22, not 26
        </Text>
        <Pill x={PANEL} y={500} color={C.red} style={{ ...fadeUp(f, L(1, 0.6)), fontSize: 44 }}>
          over 100 ✗
        </Pill>
      </Fade>
      <Fade o={ease(f, L(2), 6) * fadeTo(f, L(4, 0), 0, 10)}>
        <Eq y={300} start={L(2, 0.7)} size={58} color={C.red} tex="96 - 12 = 84" />
        <Eq y={410} start={L(3, 0.6)} size={58} color={C.red} tex="96 - 12 - 12 = 72" />
      </Fade>
      <Fade o={ease(f, L(4), 6)}>
        <Pill x={PANEL} y={300} color={C.red} style={{ ...fadeUp(f, L(4, 0.05)), fontSize: 44 }}>
          90 → width + height = 45
        </Pill>
        <Eq y={420} start={L(4, 0.3)} size={46} tex="90 = 2 \times 45" />
        <Eq y={510} start={L(4, 0.6)} size={46} tex="22 + 26 = 48 \ne 45" color={C.red} />
      </Fade>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Stage>
        <Fig prog={ease(f, L(0, 0.2), 40)} labels={{ C: '3' }} lcol={{ C: C.amber }} hi={{ C: ease(f, L(0, 0.55), 10) * 0.6 }} hcol={{ C: C.amber }} />
        <Tracer t={ease(f, L(1, 0.1), 70)} />
      </Stage>
      <Pill x={PANEL} y={200} color={C.violet} style={{ ...fadeUp(f, L(0, 0.1)), fontSize: 46 }}>
        Your turn!
      </Pill>
      <Text x={PANEL} y={330} w={900} size={52} weight={900} style={fadeUp(f, L(0, 0.5))}>
        same picture · 6 squares
      </Text>
      <Eq y={460} start={L(1, 0.3)} size={64} color={C.amber} tex={`\\text{perimeter} = {?}`} />
    </>
  );
};

const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const stage = f >= L(4, 0.3) ? 2 : 1;
  const labels: Partial<Record<K, string>> =
    stage === 2
      ? { C: '3', D: '12', F: '12', A: '15', B: '18', E: '21' }
      : { C: '3', D: 'x', A: 'x+3', B: 'x+6', E: 'x+9', F: 'x' };
  const lop: Partial<Record<K, number>> =
    stage === 2 ? {} : { D: ease(f, L(0, 0.1), 8), A: ease(f, L(0, 0.4), 8), B: ease(f, L(0, 0.62), 8), E: ease(f, L(0, 0.84), 8), F: ease(f, L(1, 0.5), 8) };
  const lcol: Partial<Record<K, string>> = { C: C.amber, D: C.violet, F: C.violet, A: C.blue, B: C.primary, E: '#e0449b' };
  const done = L(6, 0.95);
  const early = fadeTo(f, L(2, 0));
  const g3 = fadeTo(f, L(5, 0));
  const late = fadeTo(f, L(7, 0));
  const arrow = (start: number) => <Tex tex="\xrightarrow{+3}" size={40} color={C.amber} />;
  const piece = (tex: string, s: number, color: string) => (
    <div style={fadeUp(f, s, 10)}>
      <Tex tex={tex} size={52} color={color} />
    </div>
  );
  const arr = (s: number) => <div style={fadeUp(f, s, 10)}>{arrow(s)}</div>;
  return (
    <>
      <Stage>
        <Fig labels={labels} lcol={lcol} lop={lop}>
          <Brace a={[0, 0]} b={[W, 0]} dir={DOWN} color={C.primary} op={win(f, L(5, 0.1), L(6, 0)) * 0.8} off={26} />
          <Brace a={[0, 0]} b={[0, H]} dir={LEFT} color={C.blue} op={win(f, L(5, 0.5), L(6, 0)) * 0.8} off={26} />
        </Fig>
      </Stage>
      <div style={{ position: 'absolute', left: PANEL, top: 180, display: 'flex', alignItems: 'center', gap: 12, opacity: early }}>
        {piece('x', L(0, 0.1), C.violet)}
        {arr(L(0, 0.3))}
        {piece('x+3', L(0, 0.4), C.blue)}
        {arr(L(0, 0.55))}
        {piece('x+6', L(0, 0.62), C.primary)}
        {arr(L(0, 0.75))}
        {piece('x+9', L(0, 0.84), '#e0449b')}
      </div>
      <Fade o={early}>
        <Eq y={320} start={L(1, 0.25)} size={46} tex="y + (x + 9) = (x + 3) + (x + 6)" />
        <Eq y={410} start={L(1, 0.7)} size={56} color={C.green} tex="y = x" />
      </Fade>
      <Fade o={ease(f, L(2), 6) * fadeTo(f, L(3, 0))}>
        <Eq y={200} start={L(2, 0.2)} size={48} tex={`\\text{left} = x + x + (x + 3) = 3x + 3`} />
        <Eq y={300} start={L(2, 0.6)} size={48} tex={`\\text{right} = (x + 6) + (x + 9) = 2x + 15`} />
      </Fade>
      <Fade o={ease(f, L(3), 6) * g3}>
        <Eq y={200} start={L(3, 0.1)} size={56} tex="3x + 3 = 2x + 15" />
        <Eq y={290} start={L(3, 0.45)} size={56} tex="x + 3 = 15" />
        <Eq y={400} start={L(3, 0.75)} size={66} color={C.green} tex="x = 12" />
      </Fade>
      <Fade o={ease(f, L(5), 6) * fadeTo(f, L(6, 0), 0, 10)}>
        <Eq y={200} start={L(5, 0.1)} size={54} tex="15 + 18 = 33" />
        <Eq y={300} start={L(5, 0.55)} size={54} tex="12 + 12 + 15 = 39" />
      </Fade>
      <Fade o={ease(f, L(6), 6) * late}>
        <Eq y={200} start={L(6, 0.05)} size={54} tex="33 + 39 = 72" />
        <Eq y={300} start={L(6, 0.5)} size={64} color={C.green} tex="2 \times 72 = 144" />
      </Fade>
      <Fade o={ease(f, L(7), 6)}>
        <Eq y={200} start={L(7, 0.1)} size={54} tex="3 = 1.5 \times 2" />
        <Eq y={300} start={L(7, 0.5)} size={54} tex="96 \times 1.5 = 144" />
        <Tick x={PANEL + 590} y={312} start={L(7, 0.85)} />
      </Fade>
      <Confetti x={1560} y={640} start={done} seed={11} />
      <Badge3 x={1560} y={640} value="144" start={done} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const out = fadeTo(f, L(2, 0.02));
  const br = ease(f, L(1, 0.2), 12);
  return (
    <>
      <div style={{ opacity: out }}>
        <Stage>
          <Fig labels={ALG} lcol={{ C: C.amber, D: C.violet, F: C.violet, A: C.blue, B: C.primary, E: '#e0449b' }}>
            <Brace a={[0, H]} b={[W, H]} dir={UP} color={C.violet} op={br} off={26} />
            <Brace a={[0, 0]} b={[W, 0]} dir={DOWN} color={C.violet} op={br} off={26} />
            <Brace a={[0, 0]} b={[0, H]} dir={LEFT} color={C.blue} op={ease(f, L(1, 0.6), 12)} off={26} />
            <Brace a={[W, 0]} b={[W, H]} dir={RIGHT} color={C.blue} op={ease(f, L(1, 0.6), 12)} off={26} />
          </Fig>
        </Stage>
        <Pill x={PANEL} y={190} color={C.primary} style={fadeUp(f, 4)}>
          The big idea
        </Pill>
        <Text x={PANEL} y={310} w={960} size={60} weight={900} style={fadeUp(f, L(0, 0.35))}>
          Name one square x. Build the rest from it.
        </Text>
        <Text x={PANEL} y={500} w={960} size={52} weight={800} color={C.violet} style={fadeUp(f, L(1, 0.3))}>
          Width two ways, height two ways. Make each pair match.
        </Text>
      </div>
      <SignOff start={L(2, 0.1)} text="See you at the next one!" />
      <Confetti x={960} y={380} start={L(2, 0.2)} seed={3} />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause({ C: '2' }, 'A rectangle is made of six squares. The smallest square has side 2. What is the perimeter?'),
  sol1: Sol1,
  sol1b: Sol1b,
  sol1c: Sol1c,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause({ C: '3' }, null),
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh → poster.jpg): the six squares, the small 2, a ? in the others, no answer.
const TM = plane(110, 612, 21);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Over or', <span style={{ color: C.red }}>under 100?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Fig m={TM} labels={{ C: '2', D: '?', F: '?', A: '?', B: '?', E: '?' }} lcol={{ C: C.amber, D: C.muted, F: C.muted, A: C.muted, B: C.muted, E: C.muted }} hi={{ C: 0.7 }} hcol={{ C: C.amber }} lsize={56}>
        <rect x={TM([0, H])[0] - 8} y={TM([0, H])[1] - 8} width={W * 21 + 16} height={H * 21 + 16} fill="none" stroke={C.red} strokeWidth={10} rx={8} opacity={0.9} />
      </Fig>
      <text x={340} y={30} fontFamily={NUNITO} fontWeight={900} fontSize={50} fill={C.red} textAnchor="middle" dominantBaseline="central">
        perimeter = ?
      </text>
    </svg>
  </ThumbFrame>
);

export type { Scene };
