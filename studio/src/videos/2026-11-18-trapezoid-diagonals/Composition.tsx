import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, Poly, type Pt } from '../../lib/grid';
import { NUNITO, PACIFICO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';

export const SLUG = '2026-11-18-trapezoid-diagonals';
export const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
export const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const GRN = C.primary; // APB, the known piece
const VIO = C.violet; // CPD, the big copy
const AMB = '#f5a524'; // side pieces (solution 2)
const OK = C.green;
const ROSE = '#d6336c'; // the shared-height dash (solution 2)
const RED = C.red;
const MUTED = C.muted;
const INK = '#333333';
const RX = 840; // right panel left edge

// ---------- geometry ----------
type NodeName = 'A' | 'B' | 'C' | 'D' | 'P';
type Geo = Record<NodeName, Pt> & { m: (x: number, y: number) => Pt };
const mkGeo = (ox: number, oy: number, sc: number, u: Record<NodeName, [number, number]>): Geo => {
  const m = (x: number, y: number): Pt => [ox + sc * x, oy - sc * y];
  return { A: m(...u.A), B: m(...u.B), C: m(...u.C), D: m(...u.D), P: m(...u.P), m };
};
// to scale (verify.py): A (1,0) B (5,0) C (10,14) D (0,14) P (25/7, 4)
const G = mkGeo(200, 780, 42, { A: [1, 0], B: [5, 0], C: [10, 14], D: [0, 14], P: [25 / 7, 4] });
// variant: AB = 6, DC = 9, APB = 12
const GV = mkGeo(200, 780, 50, { A: [1, 0], B: [7, 0], C: [9, 10], D: [0, 10], P: [4.2, 4] });

type K = 'apb' | 'bpc' | 'cpd' | 'apd';
const PIECE: Record<K, NodeName[]> = { apb: ['A', 'P', 'B'], bpc: ['B', 'P', 'C'], cpd: ['C', 'P', 'D'], apd: ['A', 'P', 'D'] };
const ptsOf = (g: Geo, k: K): Pt[] => PIECE[k].map((n) => g[n]);
const cen = (g: Geo, k: K): Pt => {
  const p = ptsOf(g, k);
  return [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
};
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const unit = (a: Pt, b: Pt): Pt => {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
};
/** Foot of the perpendicular from p onto line a-b. */
const foot = (p: Pt, a: Pt, b: Pt): Pt => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  return [a[0] + t * dx, a[1] + t * dy];
};

// ---------- small SVG helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number; anchor?: 'start' | 'middle' | 'end'; weight?: number }> = ({ p, text, color = C.ink, size = 48, o = 1, anchor = 'middle', weight = 900 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={weight} fontSize={size} textAnchor={anchor} dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={8} strokeLinejoin="round">
      {text}
    </text>
  );

const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; o?: number }> = ({ a, b, color, w = 7, o = 1 }) =>
  o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} />;

const Dash: React.FC<{ a: Pt; b: Pt; p?: number; color?: string; w?: number; o?: number }> = ({ a, b, p = 1, color = INK, w = 5, o = 1 }) =>
  p <= 0 || o <= 0 ? null : <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeDasharray="12 10" strokeLinecap="round" opacity={o} />;

/** Right-angle mark at vertex `at`, between directions d1 and d2 (unit vectors). */
const RightAngle: React.FC<{ at: Pt; d1: Pt; d2: Pt; s?: number; o?: number }> = ({ at: v, d1, d2, s = 22, o = 1 }) =>
  o <= 0 ? null : (
    <path d={`M ${v[0] + d1[0] * s} ${v[1] + d1[1] * s} L ${v[0] + (d1[0] + d2[0]) * s} ${v[1] + (d1[1] + d2[1]) * s} L ${v[0] + d2[0] * s} ${v[1] + d2[1] * s}`} fill="none" stroke={INK} strokeWidth={4} opacity={o} />
  );

/** n concentric arcs at vertex v between the rays toward a and b. */
const Ang: React.FC<{ v: Pt; a: Pt; b: Pt; r?: number; n?: number; color: string; o?: number }> = ({ v, a, b, r = 50, n = 1, color, o = 1 }) => {
  if (o <= 0) return null;
  const a1 = Math.atan2(a[1] - v[1], a[0] - v[0]);
  const a2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
  let d = a2 - a1;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const sweep = d > 0 ? 1 : 0;
  return (
    <g opacity={o}>
      {Array.from({ length: n }, (_, i) => {
        const rr = r + i * 11;
        return <path key={i} d={`M ${v[0] + rr * Math.cos(a1)} ${v[1] + rr * Math.sin(a1)} A ${rr} ${rr} 0 0 ${sweep} ${v[0] + rr * Math.cos(a2)} ${v[1] + rr * Math.sin(a2)}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ---------- HTML helpers ----------
const Eq: React.FC<{ x: number; y: number; parts: { node: React.ReactNode; start: number }[]; end?: number; gap?: number }> = ({ x, y, parts, end, gap = 16 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap, opacity: end !== undefined ? fadeTo(f, end, 0, 10) : 1 }}>
      {parts.map((p, i) => (
        <span key={i} style={{ opacity: ease(f, p.start, 12), transform: `translateY(${(1 - ease(f, p.start, 12)) * 16}px)` }}>
          {p.node}
        </span>
      ))}
    </div>
  );
};

const TexRow: React.FC<{ x?: number; y: number; tex: string; start: number; size?: number; color?: string; end?: number }> = ({ x = RX, y, tex, start, size = 56, color, end }) => (
  <Eq x={x} y={y} end={end} parts={[{ start, node: <Tex tex={tex} size={size} color={color} /> }]} />
);

/** Pill chip. `cx` centres it on that x instead of anchoring the left edge at x. */
const Chip: React.FC<{ x: number; y: number; start: number; color?: string; bg?: string; size?: number; pad?: number; end?: number; cx?: boolean; solid?: boolean; children: React.ReactNode }> = ({ x, y, start, color = C.ink, bg = C.card, size = 52, pad = 30, end, cx = false, solid = false, children }) => {
  const f = useCurrentFrame();
  const inner = (
    <div style={{ background: solid ? color : bg, border: `5px solid ${color}`, color: solid ? '#fff' : color, borderRadius: 999, padding: `4px ${pad}px`, fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 20px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', gap: 14, ...fadeUp(f, start, 10), opacity: ease(f, start, 10) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      {children}
    </div>
  );
  return cx ? <div style={{ position: 'absolute', left: x - 500, top: y, width: 1000, display: 'flex', justifyContent: 'center' }}>{inner}</div> : <div style={{ position: 'absolute', left: x, top: y }}>{inner}</div>;
};

/** Red strike line through its children (draws left to right at `start`). */
const Strike: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  return (
    <span style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', whiteSpace: 'nowrap', flexShrink: 0 }}>
      {children}
      <span style={{ position: 'absolute', left: -8, top: '50%', marginTop: -4, height: 8, width: `calc(${p * 100}% + ${p * 16}px)`, background: RED, borderRadius: 4 }} />
    </span>
  );
};

const Chime: React.FC<{ at: number }> = ({ at: a }) => (
  <Sequence from={a} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the figure ----------
type Fill = { k: K; color: string; o: number };

const Fig: React.FC<{
  g: Geo;
  draw?: number;
  diag?: number;
  letters?: number;
  side?: [number, number];
  sideT?: [string, string];
  ticks?: number;
  fills?: Fill[];
  num?: { t: string; o: number };
  glow?: number;
  children?: React.ReactNode;
}> = ({ g, draw = 1, diag = 1, letters = 1, side = [0, 0], sideT = ['4', '10'], ticks = 0, fills = [], num, glow = 0, children }) => {
  const out: Pt[] = [g.A, g.B, g.C, g.D];
  const mAB = mid(g.A, g.B);
  const mDC = mid(g.D, g.C);
  const chev = (c: Pt) => <path d={`M ${c[0] - 9} ${c[1] - 14} L ${c[0] + 9} ${c[1]} L ${c[0] - 9} ${c[1] + 14}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={ticks} />;
  const nodes: [NodeName, Pt][] = [
    ['A', [-34, 46]],
    ['B', [34, 46]],
    ['C', [34, -30]],
    ['D', [-34, -30]],
  ];
  return (
    <g>
      {fills.map((fl) => (fl.o > 0 ? <polygon key={fl.k} points={ptsOf(g, fl.k).map((p) => p.join(',')).join(' ')} fill={fl.color} opacity={fl.o} /> : null))}
      {glow > 0 && <Poly pts={out} color={GRN} width={24} opacity={glow * 0.4} />}
      <Poly pts={out} progress={draw} color={INK} width={7} />
      <Seg a={g.A} b={g.C} color={INK} w={5} o={diag * (draw > 0.8 ? 1 : 0)} />
      <Seg a={g.B} b={g.D} color={INK} w={5} o={diag * (draw > 0.8 ? 1 : 0)} />
      {ticks > 0 && chev(mAB)}
      {ticks > 0 && chev(mDC)}
      {children}
      {num && <Lbl p={[cen(g, 'apb')[0], cen(g, 'apb')[1] + 10]} text={num.t} color={GRN} o={num.o} size={52} />}
      <circle cx={g.P[0]} cy={g.P[1]} r={9} fill={INK} opacity={letters} />
      <Lbl p={[g.P[0] + 40, g.P[1] - 2]} text="P" o={letters} />
      {nodes.map(([n, d]) => (
        <Lbl key={n} p={[g[n][0] + d[0], g[n][1] + d[1]]} text={n} o={letters} />
      ))}
      <Lbl p={[mAB[0], mAB[1] + 48]} text={sideT[0]} o={side[0]} color={INK} />
      <Lbl p={[mDC[0], mDC[1] - 46]} text={sideT[1]} o={side[1]} color={INK} />
    </g>
  );
};

/** Dashed heights through P (bottom to AB, top to DC), a bracket for the whole height, and their labels. */
const Heights: React.FC<{ g: Geo; bot?: number; top?: number; brk?: number; lbl?: [string, string, string]; lblO?: [number, number, number]; ra?: number }> = ({ g, bot = 0, top = 0, brk = 0, lbl = ['4', '10', '14'], lblO = [0, 0, 0], ra = 0 }) => {
  const fb: Pt = [g.P[0], g.A[1]];
  const ft: Pt = [g.P[0], g.D[1]];
  const bx = g.C[0] + 80;
  const bl = g.A[0] - 30;
  return (
    <g>
      <Dash a={g.P} b={fb} p={bot} />
      <Dash a={g.P} b={ft} p={top} />
      <RightAngle at={fb} d1={[1, 0]} d2={[0, -1]} o={ra * (bot > 0.95 ? 1 : 0)} />
      <RightAngle at={ft} d1={[1, 0]} d2={[0, 1]} o={top > 0.95 ? 1 : 0} />
      {lblO[0] > 0 && (
        <path d={`M ${bl + 14} ${g.P[1]} H ${bl} V ${fb[1]} H ${bl + 14}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={lblO[0]} />
      )}
      <Lbl p={[bl - 20, (g.P[1] + fb[1]) / 2]} text={lbl[0]} o={lblO[0]} anchor="end" color={INK} />
      <Lbl p={[g.P[0] + 46, (g.P[1] + ft[1]) / 2]} text={lbl[1]} o={lblO[1]} color={VIO} />
      {brk > 0 && (
        <g opacity={brk}>
          <path d={`M ${bx - 14} ${g.D[1]} H ${bx} V ${g.A[1]} H ${bx - 14}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
      <Lbl p={[bx + 22, (g.D[1] + g.A[1]) / 2]} text={lbl[2]} o={lblO[2] * brk} anchor="start" color={INK} />
    </g>
  );
};

const PN: React.FC<{ g: Geo; k: K; t: string; o: number; color?: string }> = ({ g, k, t, o, color = INK }) => <Lbl p={cen(g, k)} text={t} o={o} color={color} size={52} />;

// ---------- choices + question card ----------
const CHOICES = ['56', '70', '84', '98', '112'];
type CMark = { i: number; from: number; color: string };
const ChoiceRow: React.FC<{ x: number; y: number; start: (i: number) => number; pulse?: (i: number) => number; size?: number; marks?: CMark[] }> = ({ x, y, start, pulse, size = 52, marks = [] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 16 }}>
      {CHOICES.map((v, i) => {
        const on = pulse ? Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 26))) : 0;
        let ring = on > 0.05 ? `0 0 0 ${5 * on}px ${VIO}` : '0 4px 14px rgba(30,40,80,0.07)';
        let bg: string = C.card;
        let fg: string = C.ink;
        for (const m of marks) {
          if (m.i !== i) continue;
          const p = ease(f, m.from, 8);
          if (p > 0.05) {
            ring = `0 0 0 ${7 * p}px ${m.color}`;
            bg = m.color;
            fg = '#fff';
          }
        }
        return (
          <div key={v} style={{ ...fadeUp(f, start(i), 10), background: bg, color: fg, borderRadius: 18, padding: '6px 20px', display: 'flex', alignItems: 'center', fontSize: size, fontWeight: 800, boxShadow: ring, transform: `scale(${1 + 0.07 * on})` }}>
            <span style={{ color: bg === C.card ? MUTED : '#fff', fontSize: 36, fontWeight: 800, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const ColMark: React.FC<{ on: number; bg: string; children: React.ReactNode }> = ({ on, bg, children }) => {
  const f = useCurrentFrame();
  const p = ease(f, on, 18);
  return <span style={{ backgroundImage: `linear-gradient(${bg}, ${bg})`, backgroundSize: `${p * 100}% 100%`, backgroundRepeat: 'no-repeat', borderRadius: 8, padding: '0 4px', fontWeight: p > 0 ? 800 : 600 }}>{children}</span>;
};

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; start?: number; m?: [number, number, number, number] }> = ({ x, y, w, size = 46, start = 0, m = [-999, -999, -999, -999] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: C.card, borderRadius: 30, padding: '24px 38px', fontSize: size, fontWeight: 600, lineHeight: 1.38, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      In trapezoid ABCD, <ColMark on={m[0]} bg={C.primarySoft}>AB = 4</ColMark> is parallel to <ColMark on={m[1]} bg={C.violetSoft}>DC = 10</ColMark>. The diagonals meet at P, and <ColMark on={m[2]} bg={C.primarySoft}>triangle APB has area 8</ColMark>. What is the <ColMark on={m[3]} bg="rgba(245,165,36,0.28)">area of the trapezoid</ColMark>?
    </div>
  );
};

const APB_FILL = (o: number): Fill => ({ k: 'apb', color: GRN, o: 0.35 * o });

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const hy = G.m(0, 7)[1];
  const lineO = ease(f, s(0, 0.4), 10) * (1 - ease(f, s(0, 0.74), 14));
  const pr = ease(f, s(0, 0.7), 22);
  const lab = ease(f, 10, 10);
  return (
    <>
      <Stage>
        <Fig g={G} draw={ease(f, 0, 16)} diag={ease(f, 8, 12)} letters={lab} fills={[APB_FILL(ease(f, 10, 12))]} />
        <line x1={150} y1={hy} x2={700} y2={hy} stroke={RED} strokeWidth={7} strokeDasharray="16 12" opacity={lineO} />
        <Lbl p={[722, hy - 38]} text="halfway?" color={RED} size={54} anchor="start" o={lineO} />
        {pr > 0 && pr < 1 && <circle cx={G.P[0]} cy={G.P[1]} r={14 + 46 * pr} fill="none" stroke={OK} strokeWidth={10} opacity={1 - pr} />}
      </Stage>
      <Chip x={722} y={hy + 6} start={s(0, 0.06)} color={RED} size={72}>
        <Strike start={s(0, 0.74)}>56?</Strike>
      </Chip>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const pulse8 = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s(2, 0.3)) / 30)));
  const glow = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s(3, 0.3)) / 45)));
  return (
    <>
      <Stage>
        <Fig
          g={G}
          side={[ease(f, s(1, 0.3), 10), ease(f, s(1, 0.7), 10)]}
          ticks={ease(f, s(1, 0.7), 10)}
          fills={[{ k: 'apb', color: GRN, o: 0.35 + 0.25 * pulse8 }]}
          num={{ t: '8', o: ease(f, s(2, 0.55), 10) }}
          glow={glow}
        />
      </Stage>
      <QCard x={RX - 40} y={130} w={1080} start={2} m={[s(1, 0.2), s(1, 0.62), s(2, 0.3), s(3, 0.3)]} />
      <ChoiceRow x={RX - 40} y={500} start={(i) => 8 + i * 3} pulse={(i) => [s(4, 0.35), s(4, 0.5), s(4, 0.62), s(4, 0.75), s(4, 0.9)][i]} />
      <div style={{ position: 'absolute', left: RX - 40, top: 650, ...fadeUp(f, s(5, 0.05)) }}>
        <span style={{ fontFamily: PACIFICO, fontSize: 84, color: VIO }}>Vantee</span>
        <span style={{ fontSize: 40, fontWeight: 700, color: MUTED, marginLeft: 20 }}>your math tutor</span>
      </div>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const order: K[] = ['apb', 'bpc', 'cpd', 'apd'];
  const times = [s(0, 0.3), s(0, 0.5), s(0, 0.68), s(0, 0.86)];
  const g1 = ease(f, s(1, 0.3), 12);
  const fills: Fill[] = order.map((k, i) => {
    const flash = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - times[i]) / 20)));
    const on = ease(f, times[i], 6);
    if (k === 'apb') return { k, color: g1 > 0 ? GRN : '#8a91a0', o: (0.2 * on) * (1 - g1) + 0.35 * g1 + 0.2 * flash };
    return { k, color: '#8a91a0', o: 0.2 * on + 0.2 * flash };
  });
  return (
    <>
      <Stage>
        <Fig g={G} side={[1, 1]} ticks={1} fills={fills} num={{ t: '8', o: g1 }}>
          <PN g={G} k="bpc" t="?" o={g1} />
          <PN g={G} k="cpd" t="?" o={ease(f, s(1, 0.4), 12)} />
          <PN g={G} k="apd" t="?" o={ease(f, s(1, 0.5), 12)} />
        </Fig>
      </Stage>
      <QCard x={RX - 40} y={130} w={1080} size={42} start={-30} />
      <Chip x={RX - 40} y={470} start={s(0, 0.25)} color={MUTED} size={56}>
        4 triangles
      </Chip>
      <Chip x={RX - 40} y={590} start={s(1, 0.55)} color={GRN} size={56} solid>
        total = ?
      </Chip>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig g={G} side={[1, 1]} ticks={1} fills={[APB_FILL(1)]} num={{ t: '8', o: 1 }} />
    </Stage>
    <QCard x={RX - 40} y={130} w={1080} size={42} start={-30} />
    <ChoiceRow x={RX - 40} y={370} start={() => -30} size={46} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.7)', transformOrigin: '1380px 640px' }}>
      <Countdown scene={scene} seconds={5} x={1380} y={640} tick={TICK} />
    </div>
  </>
);

// ---- Solution 1 ----
const Sol1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const abHi = ease(f, s(1, 0.1), 10) * (1 - ease(f, s(2, 0.7), 10) * 0.6);
  return (
    <>
      <Chip x={RX} y={150} start={s(0, 0.2)} color={GRN} size={46} pad={24}>
        find the height
      </Chip>
      <Stage>
        <Fig g={G} side={[1, 1]} ticks={1} fills={[APB_FILL(1)]} num={{ t: '8', o: 1 }}>
          <Seg a={G.A} b={G.B} color={GRN} w={14} o={abHi} />
          <Heights g={G} bot={ease(f, s(0, 0.5), 18)} lbl={['4', '10', '14']} lblO={[ease(f, s(2, 0.78), 10), 0, 0]} ra={1} />
        </Fig>
      </Stage>
      <TexRow y={260} tex={String.raw`\text{area} = \tfrac12 \times \text{base} \times \text{height}`} start={s(1, 0.55)} size={54} />
      <TexRow y={400} tex={String.raw`\tfrac12 \times 4 = 2`} start={s(2, 0.12)} />
      <TexRow y={500} tex={String.raw`2 \times h = 8`} start={s(2, 0.42)} />
      <TexRow y={600} tex={String.raw`h = 4`} start={s(2, 0.72)} color={OK} />
    </>
  );
};

const Sol1Shape: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const gp = ease(f, s(0, 0.42), 40);
  const ghostO = ease(f, s(0, 0.38), 8) * (1 - ease(f, s(1, 0.05), 12));
  const arcFade = 1 - ease(f, s(3, 0.5), 12);
  const hi = ease(f, s(3, 0.12), 10) * (1 - ease(f, s(4, 0.5), 10));
  const ghost = ptsOf(G, 'apb')
    .map((p) => p.join(','))
    .join(' ');
  return (
    <>
      <Stage>
        <Fig g={G} side={[1, 1]} ticks={1} fills={[APB_FILL(1), { k: 'cpd', color: VIO, o: 0.3 * ease(f, s(0, 0.08), 12) }]} num={{ t: '8', o: 1 }}>
          <Seg a={G.A} b={G.B} color={GRN} w={14} o={hi} />
          <Seg a={G.D} b={G.C} color={VIO} w={14} o={hi} />
          <Heights g={G} bot={1} top={ease(f, s(4, 0.65), 16)} brk={ease(f, s(6, 0.4), 14)} lbl={['4', '10', '14']} lblO={[1, ease(f, s(5, 0.75), 10), ease(f, s(6, 0.75), 10)]} ra={1} />
          <g transform={`translate(${G.P[0]} ${G.P[1]}) rotate(${180 * gp}) scale(${1 + 1.5 * gp}) translate(${-G.P[0]} ${-G.P[1]})`} opacity={ghostO}>
            <polygon points={ghost} fill={GRN} fillOpacity={0.25} stroke={GRN} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </g>
          <Ang v={G.A} a={G.B} b={G.C} n={1} color={C.blue} o={ease(f, s(1, 0.3), 10) * arcFade} />
          <Ang v={G.C} a={G.D} b={G.A} n={1} color={C.blue} o={ease(f, s(1, 0.3), 10) * arcFade} />
          <Ang v={G.B} a={G.A} b={G.D} n={2} color={AMB} o={ease(f, s(1, 0.65), 10) * arcFade} />
          <Ang v={G.D} a={G.C} b={G.B} n={2} color={AMB} o={ease(f, s(1, 0.65), 10) * arcFade} />
          <Ang v={G.P} a={G.A} b={G.B} r={40} n={3} color={GRN} o={ease(f, s(2, 0.3), 10) * arcFade} />
          <Ang v={G.P} a={G.C} b={G.D} r={40} n={3} color={GRN} o={ease(f, s(2, 0.3), 10) * arcFade} />
        </Fig>
      </Stage>
      <Chip x={RX} y={190} start={s(2, 0.55)} end={s(3, 0.1)} color={GRN} size={50}>
        same angles = same shape
      </Chip>
      <TexRow y={170} tex={String.raw`\dfrac{10}{4} = 2\tfrac12`} start={s(3, 0.35)} />
      <Eq x={RX} y={330} parts={[{ start: s(4, 0.2), node: <span style={{ fontSize: 52, fontWeight: 800 }}>every length</span> }, { start: s(4, 0.45), node: <Tex tex={String.raw`\times 2\tfrac12`} size={56} color={VIO} /> }]} />
      <TexRow y={450} tex={String.raw`4 \times 2\tfrac12 = 10`} start={s(5, 0.5)} />
      <TexRow y={570} tex={String.raw`4 + 10 = 14`} start={s(6, 0.45)} color={OK} />
    </>
  );
};

const Sol1Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const ans = s(2, 0.86);
  return (
    <>
      <Stage>
        <Fig g={G} side={[1, 1]} ticks={1} fills={[APB_FILL(1), { k: 'cpd', color: VIO, o: 0.3 }]} num={{ t: '8', o: 1 }}>
          <Heights g={G} bot={1} top={1} brk={1} lbl={['4', '10', '14']} lblO={[1, 1, 1]} ra={1} />
        </Fig>
      </Stage>
      <TexRow y={150} tex={String.raw`\text{area} = \dfrac{\text{top} + \text{bottom}}{2} \times \text{height}`} start={s(0, 0.4)} size={52} />
      <TexRow y={310} tex={String.raw`4 + 10 = 14`} start={s(1, 0.12)} />
      <TexRow y={410} tex={String.raw`\dfrac{14}{2} = 7`} start={s(1, 0.55)} />
      <Eq
        x={RX}
        y={560}
        parts={[
          { start: s(2, 0.1), node: <Tex tex={String.raw`7 \times 14 =`} size={60} /> },
          { start: ans, node: <Tex tex="98" size={68} color={OK} /> },
        ]}
      />
      <ChoiceRow x={RX} y={730} start={() => -30} size={44} marks={[{ i: 3, from: ans, color: OK }]} />
      <Confetti x={1680} y={440} start={ans} seed={7} />
      <Answer x={1680} y={440} value="98" start={ans} chime={CHIME} />
    </>
  );
};

// ---- Solution 2 ----
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const seg = ease(f, s(1, 0.2), 12);
  const hiL2 = ease(f, s(2, 0.1), 10) * (1 - ease(f, s(4, 0.1), 10));
  const hiL4 = ease(f, s(4, 0.1), 10);
  const fB = foot(G.B, G.A, G.C);
  const fA = foot(G.A, G.B, G.D);
  const qo = (a: number) => ease(f, a, 10);
  return (
    <>
      <Stage>
        <Fig
          g={G}
          side={[1, 1]}
          ticks={1}
          fills={[APB_FILL(1), { k: 'bpc', color: AMB, o: 0.3 * hiL2 }, { k: 'apd', color: AMB, o: 0.3 * hiL4 }]}
          num={{ t: '8', o: 1 }}
        >
          {(['bpc', 'cpd', 'apd'] as K[]).map((k, i) => (
            <Poly key={k} pts={ptsOf(G, k)} color={MUTED} width={5} dashed progress={ease(f, [s(0, 0.3), s(0, 0.55), s(0, 0.8)][i], 14)} />
          ))}
          <Seg a={G.A} b={G.P} color={GRN} w={13} o={seg} />
          <Seg a={G.P} b={G.C} color={VIO} w={13} o={seg} />
          <Seg a={G.B} b={G.P} color={GRN} w={13} o={ease(f, s(1, 0.55), 12)} />
          <Seg a={G.P} b={G.D} color={VIO} w={13} o={ease(f, s(1, 0.55), 12)} />
          <Dash a={G.B} b={fB} p={ease(f, s(2, 0.5), 14)} o={1 - ease(f, s(4, 0.1), 10)} color={ROSE} w={9} />
          <RightAngle at={fB} d1={unit(fB, G.B)} d2={unit(fB, G.C)} s={18} o={ease(f, s(2, 0.7), 8) * (1 - ease(f, s(4, 0.1), 10))} />
          <Dash a={G.A} b={fA} p={ease(f, s(4, 0.35), 14)} />
          <RightAngle at={fA} d1={unit(fA, G.A)} d2={unit(fA, G.D)} s={18} o={ease(f, s(4, 0.55), 8)} />
          <PN g={G} k="bpc" t="?" o={qo(s(0, 0.3)) * (1 - ease(f, s(3, 0.8), 8))} />
          <PN g={G} k="cpd" t="?" o={qo(s(0, 0.55))} />
          <PN g={G} k="apd" t="?" o={qo(s(0, 0.8)) * (1 - ease(f, s(4, 0.8), 8))} />
          <PN g={G} k="bpc" t="20" o={ease(f, s(3, 0.8), 8)} color={AMB} />
          <PN g={G} k="apd" t="20" o={ease(f, s(4, 0.8), 8)} color={AMB} />
        </Fig>
        <line x1={(G.B[0] + fB[0]) / 2} y1={(G.B[1] + fB[1]) / 2} x2={G.B[0] + 74} y2={G.B[1] - 100} stroke={ROSE} strokeWidth={4} opacity={ease(f, s(2, 0.75), 10) * (1 - ease(f, s(4, 0.1), 10))} />
        <Lbl p={[G.B[0] + 84, G.B[1] - 100]} text="same height" color={ROSE} size={44} anchor="start" o={ease(f, s(2, 0.75), 10) * (1 - ease(f, s(4, 0.1), 10))} />
      </Stage>
      <Eq x={RX} y={170} parts={[{ start: s(1, 0.3), node: <Tex tex={String.raw`PC = 2\tfrac12 \times AP`} size={56} color={VIO} /> }]} />
      <Eq x={RX} y={290} parts={[{ start: s(1, 0.7), node: <Tex tex={String.raw`PD = 2\tfrac12 \times BP`} size={56} color={VIO} /> }]} />
      <TexRow y={430} tex={String.raw`\triangle CPB = 8 \times 2\tfrac12 = 20`} start={s(3, 0.5)} size={56} />
      <TexRow y={550} tex={String.raw`\triangle APD = 8 \times 2\tfrac12 = 20`} start={s(4, 0.55)} size={56} />
    </>
  );
};

const Sol2Add: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const fC = foot(G.C, G.B, G.D);
  const hi = ease(f, s(0, 0.2), 10);
  const ans = s(2, 0.86);
  const pick = ease(f, s(3, 0.3), 14);
  const pulse = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s(3, 0.5)) / 40)));
  return (
    <>
      <Stage>
        <Fig
          g={G}
          side={[1, 1]}
          ticks={1}
          fills={[APB_FILL(1), { k: 'bpc', color: AMB, o: 0.3 }, { k: 'apd', color: AMB, o: 0.3 }, { k: 'cpd', color: VIO, o: 0.3 * hi + 0.25 * pulse }]}
          num={{ t: '8', o: 1 }}
        >
          <Seg a={G.B} b={G.P} color={GRN} w={13} o={1} />
          <Seg a={G.P} b={G.D} color={VIO} w={13} o={1} />
          <Dash a={G.C} b={fC} p={ease(f, s(0, 0.45), 16)} />
          <RightAngle at={fC} d1={unit(fC, G.C)} d2={unit(fC, G.P)} s={18} o={ease(f, s(0, 0.7), 8)} />
          <PN g={G} k="bpc" t="20" o={1} color={AMB} />
          <PN g={G} k="apd" t="20" o={1} color={AMB} />
          <PN g={G} k="cpd" t="?" o={1 - ease(f, s(1, 0.8), 8)} />
          <PN g={G} k="cpd" t="50" o={ease(f, s(1, 0.8), 8)} color={VIO} />
        </Fig>
      </Stage>
      <TexRow y={190} tex={String.raw`\triangle CPD = 20 \times 2\tfrac12 = 50`} start={s(1, 0.4)} size={56} />
      <Eq
        x={RX}
        y={330}
        parts={[
          { start: s(2, 0.3), node: <Tex tex={String.raw`8 + 20 + 20 + 50 =`} size={60} /> },
          { start: ans, node: <Tex tex="98" size={68} color={OK} /> },
        ]}
      />
      <Chip x={RX} y={470} start={ans} color={OK} solid size={50}>
        same answer!
      </Chip>
      <Chime at={ans} />
      <div style={{ position: 'absolute', left: RX, top: 610, width: 900, background: C.card, border: `6px solid ${VIO}`, borderRadius: 26, padding: '16px 34px', fontSize: 50, fontWeight: 900, opacity: pick, transform: `translateY(${(1 - pick) * 24}px)` }}>
        Pick it when you need ONE piece
      </div>
    </>
  );
};

// ---- Traps ----
const TCard: React.FC<{ y: number; h: number; start: number; end?: number; head: string; children: React.ReactNode }> = ({ y, h, start, end, head, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX - 30, top: y, width: 1085, height: h, background: C.card, border: `6px solid ${RED}`, borderRadius: 24, display: 'flex', alignItems: 'center', gap: 26, padding: '0 28px', boxSizing: 'border-box', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start, 12), opacity: ease(f, start, 12) * (end !== undefined ? fadeTo(f, end, 0, 10) : 1) }}>
      <span style={{ fontSize: 50, fontWeight: 900, color: RED, width: 185, flexShrink: 0, whiteSpace: 'nowrap' }}>{head}</span>
      {children}
    </div>
  );
};
const Tag: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ fontSize: 34, fontWeight: 800, color: MUTED, whiteSpace: 'nowrap' }}>{children}</span>;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const hab = s(5, 0.1);
  const cardEnd = hab;
  const mid7 = G.m(0, 7)[1];
  const aO = ease(f, s(0, 0.5), 10) * (1 - ease(f, s(1, 0), 10));
  const bO = ease(f, s(1, 0.4), 10) * (1 - ease(f, s(2, 0), 10));
  const eO = ease(f, s(4, 0.4), 10) * (1 - ease(f, hab, 10));
  const hO = ease(f, hab + 6, 12);
  return (
    <>
      <Stage>
        <Fig g={G} side={[1, 1]} ticks={1} fills={[APB_FILL(1)]} num={{ t: '8', o: 1 }}>
          {/* A: P sitting halfway up */}
          <line x1={150} y1={mid7} x2={620} y2={mid7} stroke={RED} strokeWidth={6} strokeDasharray="14 10" opacity={aO} />
          <circle cx={G.P[0]} cy={mid7} r={12} fill="none" stroke={RED} strokeWidth={6} opacity={aO} />
          <Lbl p={[G.P[0] - 44, (mid7 + G.A[1]) / 2]} text="4" color={RED} o={aO} />
          <Lbl p={[G.P[0] - 44, (mid7 + G.D[1]) / 2]} text="4" color={RED} o={aO} />
          {/* B: only the top part */}
          <Dash a={G.P} b={[G.P[0], G.D[1]]} p={ease(f, s(1, 0.5), 14)} color={RED} w={7} o={bO} />
          <Lbl p={[G.P[0] + 46, (G.P[1] + G.D[1]) / 2]} text="10" color={RED} o={bO} />
          {/* E: the whole height */}
          <Heights g={G} bot={eO} top={eO} brk={eO} lbl={['4', '10', '14']} lblO={[0, 0, 1]} />
          {/* habit: the split */}
          <Heights g={G} bot={hO} top={hO} lbl={['4', '10', '14']} lblO={[hO, hO, 0]} />
        </Fig>
      </Stage>
      <Chip x={RX} y={140} start={s(0, 0.5)} end={cardEnd} color={GRN} size={40} pad={22}>
        average of sides = 7
      </Chip>
      <TCard y={215} h={110} start={s(0, 0.1)} end={cardEnd} head="A · 56">
        <Strike start={s(0, 0.95)}>
          <span style={{ display: 'inline-flex', gap: 40 }}>
            <Tex tex={String.raw`4 + 4 = 8`} size={50} />
            <Tex tex={String.raw`7 \times 8 = 56`} size={50} />
          </span>
        </Strike>
      </TCard>
      <TCard y={340} h={110} start={s(1, 0.1)} end={cardEnd} head="B · 70">
        <Strike start={s(1, 0.9)}>
          <Tex tex={String.raw`7 \times 10 = 70`} size={50} />
        </Strike>
        <Tag>only the top part</Tag>
      </TCard>
      <TCard y={465} h={200} start={s(2, 0.1)} end={cardEnd} head="C · 84">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
            <Tex tex={String.raw`10 - 4 = 6`} size={50} />
            <span style={{ opacity: ease(f, s(2, 0.6), 10), display: 'inline-flex', alignItems: 'center', gap: 14 }}>
              <Tex tex={String.raw`\tfrac{4+10}{2} = 7`} size={50} />
              <svg width={44} height={44} viewBox="0 0 54 54">
                <circle cx={27} cy={27} r={27} fill={OK} />
                <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 36, opacity: ease(f, s(3, 0.1), 10) }}>
            <Strike start={s(3, 0.55)}>
              <Tex tex={String.raw`6 \times 14 = 84`} size={50} />
            </Strike>
            <Tag>add, then halve</Tag>
          </div>
        </div>
      </TCard>
      <TCard y={680} h={110} start={s(4, 0.1)} end={cardEnd} head="E · 112">
        <Strike start={s(4, 0.85)}>
          <Tex tex={String.raw`8 \times 14 = 112`} size={50} />
        </Strike>
        <Tag>8 is an area, not a side</Tag>
      </TCard>
      <div style={{ position: 'absolute', left: RX - 30, top: 200, width: 1070, background: C.card, border: `6px solid ${GRN}`, borderRadius: 28, padding: '26px 40px', fontSize: 54, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: hO, transform: `translateY(${(1 - hO) * 24}px)` }}>
        Don&apos;t guess where P sits.
        <div style={{ color: GRN, fontWeight: 900 }}>The parallel sides tell you how P splits the height.</div>
      </div>
    </>
  );
};

// ---- Variant ----
const VCard: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: RX, top: 170, width: 900, background: C.card, borderRadius: 30, padding: '24px 40px', fontSize: 62, fontWeight: 900, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', borderLeft: `14px solid ${VIO}`, ...fadeUp(f, start) }}>
      Area of the trapezoid?
    </div>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const lab = ease(f, s(0, 0.3), 10);
  return (
    <>
      <Stage>
        <Fig g={GV} draw={ease(f, 0, 24)} diag={ease(f, 12, 12)} letters={ease(f, 14, 10)} side={[lab, lab]} sideT={['6', '9']} ticks={lab} fills={[APB_FILL(ease(f, s(1, 0.4), 12))]} num={{ t: '12', o: ease(f, s(1, 0.7), 10) }} />
      </Stage>
      <VCard start={s(1, 0.45)} />
    </>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Fig g={GV} side={[1, 1]} sideT={['6', '9']} ticks={1} fills={[APB_FILL(1)]} num={{ t: '12', o: 1 }} />
    </Stage>
    <VCard start={-30} />
    <Countdown scene={scene} seconds={5} x={1380} y={640} tick={TICK} />
  </>
);

const VSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const clear = s(3, 0.0);
  const ans = s(3, 0.86);
  const pcs = [s(4, 0.28), s(4, 0.45), s(4, 0.6), s(4, 0.75)];
  return (
    <>
      <Stage>
        <Fig g={GV} side={[1, 1]} sideT={['6', '9']} ticks={1} fills={[APB_FILL(1), { k: 'cpd', color: VIO, o: 0.3 * ease(f, s(1, 0.4), 12) }, { k: 'bpc', color: AMB, o: 0.3 * ease(f, pcs[1], 8) }, { k: 'apd', color: AMB, o: 0.3 * ease(f, pcs[2], 8) }]} num={{ t: '12', o: 1 - ease(f, s(4, 0.1), 8) }}>
          <g opacity={1 - ease(f, s(4, 0.05), 8)}>
            <Heights g={GV} bot={ease(f, s(0, 0.45), 16)} top={ease(f, s(1, 0.55), 16)} brk={ease(f, s(2, 0.35), 14)} lbl={['4', '6', '10']} lblO={[ease(f, s(0, 0.85), 10), ease(f, s(1, 0.8), 10), ease(f, s(2, 0.5), 10)]} ra={1} />
          </g>
          <PN g={GV} k="apb" t="12" o={ease(f, pcs[0], 8)} color={GRN} />
          <PN g={GV} k="bpc" t="18" o={ease(f, pcs[1], 8)} color={AMB} />
          <PN g={GV} k="apd" t="18" o={ease(f, pcs[2], 8)} color={AMB} />
          <PN g={GV} k="cpd" t="27" o={ease(f, pcs[3], 8)} color={VIO} />
        </Fig>
      </Stage>
      <TexRow y={160} tex={String.raw`\tfrac12 \times 6 = 3`} start={s(0, 0.2)} end={clear} />
      <TexRow y={250} tex={String.raw`3 \times h = 12`} start={s(0, 0.5)} end={clear} />
      <TexRow y={340} tex={String.raw`h = 4`} start={s(0, 0.8)} color={OK} end={clear} />
      <TexRow y={430} tex={String.raw`\dfrac{9}{6} = 1\tfrac12`} start={s(1, 0.1)} end={clear} />
      <TexRow y={560} tex={String.raw`4 \times 1\tfrac12 = 6`} start={s(1, 0.5)} end={clear} />
      <TexRow y={690} tex={String.raw`4 + 6 = 10`} start={s(2, 0.3)} end={clear} />
      <TexRow y={780} tex={String.raw`6 + 9 = 15`} start={s(2, 0.7)} end={clear} />
      <Eq
        x={RX}
        y={250}
        parts={[
          { start: s(3, 0.1), node: <Tex tex={String.raw`\dfrac{15}{2} \times 10 =`} size={58} /> },
          { start: s(3, 0.45), node: <Tex tex={String.raw`\dfrac{150}{2} =`} size={58} /> },
          { start: ans, node: <Tex tex="75" size={68} color={OK} /> },
        ]}
        end={s(4, 0.05)}
      />
      <Confetti x={1680} y={620} start={ans} seed={11} />
      <Answer x={1680} y={620} value="75" start={ans} chime={CHIME} />
      {[
        ['12', '18', 's1', 0],
        ['12', '18', 's2', 1],
        ['18', '27', 's3', 2],
      ].map(([a, b, key, i]) => (
        <Eq key={key as string} x={RX} y={150 + (i as number) * 120} parts={[{ start: pcs[(i as number) + 1] - 4, node: <Tex tex={`${a} \\xrightarrow{\\times 1\\frac12} ${b}`} size={52} /> }]} />
      ))}
      <TexRow y={560} tex={String.raw`12 + 18 + 18 + 27 = 75`} start={s(4, 0.88)} color={OK} size={48} />
    </>
  );
};

// ---- Recap ----
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t: number) => at(scene, i, t);
  const gp = ease(f, s(0, 0.5), 30);
  const ghostO = ease(f, s(0, 0.45), 6) * (1 - ease(f, s(0, 0.92), 8));
  const ghost = ptsOf(G, 'apb')
    .map((p) => p.join(','))
    .join(' ');
  const seg = ease(f, s(1, 0.2), 12);
  const cards = [
    { t: 'The diagonals split in the same ratio as the parallel sides.', c: GRN, i: 0 },
    { t: 'So does the height.', c: VIO, i: 1 },
  ];
  return (
    <>
      <Stage>
        <Fig g={G} side={[1, 1]} ticks={1} fills={[APB_FILL(1), { k: 'cpd', color: VIO, o: 0.3 }]} num={{ t: '8', o: 1 }}>
          <Seg a={G.A} b={G.P} color={GRN} w={13} o={seg} />
          <Seg a={G.B} b={G.P} color={GRN} w={13} o={seg} />
          <Seg a={G.P} b={G.C} color={VIO} w={13} o={seg} />
          <Seg a={G.P} b={G.D} color={VIO} w={13} o={seg} />
          <g transform={`translate(${G.P[0]} ${G.P[1]}) rotate(${180 * gp}) scale(${1 + 1.5 * gp}) translate(${-G.P[0]} ${-G.P[1]})`} opacity={ghostO}>
            <polygon points={ghost} fill={GRN} fillOpacity={0.25} stroke={GRN} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
          </g>
        </Fig>
      </Stage>
      <Chip x={RX} y={170} start={s(0, 0.3)} color={VIO} size={54}>
        same shape
      </Chip>
      {cards.map((c) => (
        <div key={c.i} style={{ position: 'absolute', left: RX, top: 330 + c.i * 190, width: 1000, background: C.card, borderRadius: 28, padding: '22px 44px', borderLeft: `14px solid ${c.c}`, fontSize: 52, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, s(1, 0.2 + c.i * 0.4)) }}>
          {c.t}
        </div>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  sol1: Sol1,
  'sol1-shape': Sol1Shape,
  'sol1-area': Sol1Area,
  sol2: Sol2,
  'sol2-add': Sol2Add,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, poster.jpg): the to-scale trapezoid with its diagonals and the known triangle. No answer, no heights, no choices.
const GT = mkGeo(170, 590, 36, { A: [1, 0], B: [5, 0], C: [10, 14], D: [0, 14], P: [25 / 7, 4] });
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Think', "it's", <span key="n" style={{ color: RED }}>56?</span>]}>
    <svg viewBox="0 0 680 660" style={{ width: '100%', height: '100%' }}>
      <Fig g={GT} side={[1, 1]} fills={[APB_FILL(1)]} num={{ t: '8', o: 1 }} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
