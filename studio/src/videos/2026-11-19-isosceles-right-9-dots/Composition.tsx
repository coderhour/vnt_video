import { staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Dots, Poly, Stage, Step, XMark, makeGrid, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Answer, Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-11-19-isosceles-right-9-dots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// Dot (col, row): col 0..2 left to right, row 0..2 top to bottom.
const U = 180;
const OX = 300;
const OY = 340;
const G = makeGrid(OX, OY, U);
const TX = 1100; // right panel

const SMALL = C.primary;
const BIG = C.violet;
const TILT = C.amber;
const LONG = C.blue;

type Tri = [Pt, Pt, Pt];

const rightVertex = (t: Tri): number => {
  for (let i = 0; i < 3; i++) {
    const p = t[i];
    const a = t[(i + 1) % 3];
    const b = t[(i + 2) % 3];
    if ((a[0] - p[0]) * (b[0] - p[0]) + (a[1] - p[1]) * (b[1] - p[1]) === 0) return i;
  }
  return 0;
};

const norm = (v: Pt): Pt => {
  const l = Math.hypot(v[0], v[1]);
  return [v[0] / l, v[1] / l];
};

/** A right isosceles triangle on three dots: soft fill, outline, right-angle square and equal-leg ticks. */
const TriShape: React.FC<{ tri: Tri; color: string; progress?: number; opacity?: number; marks?: boolean; ticks?: number; width?: number; fillOpacity?: number }> = ({
  tri,
  color,
  progress = 1,
  opacity = 1,
  marks = true,
  ticks = 1,
  width = 8,
  fillOpacity = 0.2,
}) => {
  if (progress <= 0 || opacity <= 0) return null;
  const P = tri.map(G) as Pt[];
  const iv = rightVertex(tri);
  const p = P[iv];
  const a = P[(iv + 1) % 3];
  const b = P[(iv + 2) % 3];
  const e1 = norm([a[0] - p[0], a[1] - p[1]]);
  const e2 = norm([b[0] - p[0], b[1] - p[1]]);
  const s = 28;
  const sqm = `M ${p[0] + e1[0] * s} ${p[1] + e1[1] * s} L ${p[0] + (e1[0] + e2[0]) * s} ${p[1] + (e1[1] + e2[1]) * s} L ${p[0] + e2[0] * s} ${p[1] + e2[1] * s}`;
  const tick = (q: Pt, e: Pt, k: number) => {
    const m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const n: Pt = [-e[1], e[0]];
    return <line key={k} x1={m[0] - n[0] * 15} y1={m[1] - n[1] * 15} x2={m[0] + n[0] * 15} y2={m[1] + n[1] * 15} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />;
  };
  const showMarks = marks && progress > 0.95;
  return (
    <g opacity={opacity}>
      <Poly pts={P} color={color} fill={color} fillOpacity={fillOpacity} width={width} progress={progress} />
      {showMarks && <path d={sqm} fill="none" stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />}
      {showMarks && ticks > 0 && (
        <g opacity={ticks}>
          {tick(a, e1, 0)}
          {tick(b, e2, 1)}
        </g>
      )}
    </g>
  );
};

/** Steps a shape through `spots` (no tween: it sits on dots at every moment), leaving faint ghosts. */
function StepSlide<T>({ spots, draw, start, end, opacity = 1, ghosts = true }: { spots: T[]; draw: (s: T, ghost: boolean) => React.ReactNode; start: number; end: number; opacity?: number; ghosts?: boolean }) {
  const f = useCurrentFrame();
  if (f < start || opacity <= 0) return null;
  const n = spots.length;
  const step = (end - start) / n;
  const i = Math.min(n - 1, Math.floor((f - start) / step));
  const t = ease(f, start + i * step, 6);
  return (
    <g opacity={opacity}>
      {ghosts &&
        spots.slice(0, i).map((s, j) => (
          <g key={j} opacity={0.3}>
            {draw(s, true)}
          </g>
        ))}
      <g opacity={0.4 + 0.6 * t}>{draw(spots[i], false)}</g>
    </g>
  );
}

/** How many spots a StepSlide has reached. */
const slideCount = (f: number, start: number, end: number, n: number) => Math.min(n, 1 + Math.floor(Math.max(0, f - start) / ((end - start) / n)));

const Counter: React.FC<{ x: number; y: number; n: number; color: string; opacity?: number }> = ({ x, y, n, color, opacity = 1 }) =>
  opacity <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, fontSize: 72, fontWeight: 900, color, opacity }}>×{n}</div>
  );

const Eq: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, tex, size = 62, color = C.ink, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

const Ring: React.FC<{ p: Pt; color?: string; opacity?: number; r?: number }> = ({ p, color = C.amber, opacity = 1, r = 34 }) => {
  if (opacity <= 0) return null;
  const [cx, cy] = G(p);
  return <circle cx={cx} cy={cy} r={r} fill={color} fillOpacity={0.18} stroke={color} strokeWidth={7} opacity={opacity} />;
};

const Badge: React.FC<{ p: Pt; n: string; start: number }> = ({ p, n, start }) => {
  const f = useCurrentFrame();
  const t = ease(f, start, 10);
  if (t <= 0) return null;
  const [x, y] = G(p);
  const bx = x + (p[0] === 2 ? 52 : -52);
  const by = y - 52;
  return (
    <g opacity={t} transform={`translate(${bx} ${by}) scale(${0.6 + 0.4 * t})`}>
      <circle r={34} fill={C.ink} />
      <text textAnchor="middle" dominantBaseline="central" y={2} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill="#fff">
        {n}
      </text>
    </g>
  );
};

const Line: React.FC<{ a: Pt; b: Pt; color: string; width?: number; opacity?: number; dashed?: boolean }> = ({ a, b, color, width = 14, opacity = 1, dashed }) => {
  if (opacity <= 0) return null;
  const A = G(a);
  const B = G(b);
  return <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={color} strokeWidth={width} strokeLinecap="round" opacity={opacity} strokeDasharray={dashed ? '4 20' : undefined} />;
};

const sqPts = (c: number, r: number, k = 1): Pt[] => [
  [c, r],
  [c + k, r],
  [c + k, r + k],
  [c, r + k],
];
const rectPts = (c: number, r: number, w: number, h: number): Pt[] => [
  [c, r],
  [c + w, r],
  [c + w, r + h],
  [c, r + h],
];
const shift = (t: Tri, dx: number, dy: number): Tri => t.map((p) => [p[0] + dx, p[1] + dy] as Pt) as Tri;

// ---------- panel pieces ----------

type Row = { label: string; color: string; show: number; val: string; valAt: number };
const Tally: React.FC<{ rows: Row[]; y0?: number }> = ({ rows, y0 = 210 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {rows.map((r, i) => (
        <div key={i} style={{ position: 'absolute', left: TX, top: y0 + i * 100, display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', ...fadeUp(f, r.show) }}>
          <div style={{ width: 290, fontSize: 46, fontWeight: 800, color: r.color }}>{r.label}</div>
          {f >= r.valAt ? <Tex tex={r.val} size={64} /> : <div style={{ fontSize: 56, fontWeight: 800, color: C.muted }}>__</div>}
        </div>
      ))}
    </>
  );
};

const Prompt: React.FC<{ text: React.ReactNode; y?: number }> = ({ text, y = 130 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 980, top: y, width: 880, background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 42, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      {text}
    </div>
  );
};

const CHOICES = ['16', '20', '24', '28', '44'];
const Chips: React.FC<{ x: number; y: number; appear?: number; pulse?: (i: number) => number; bad?: Record<number, number>; good?: [number, number] }> = ({ x, y, appear = 4, pulse, bad = {}, good }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, appear, 10) }}>
      {CHOICES.map((c, i) => {
        const isBad = bad[i] !== undefined && f >= bad[i];
        const isGood = good && good[0] === i && f >= good[1];
        const pl = pulse ? 1 + 0.14 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulse(i)) / 20))) : 1;
        return (
          <div
            key={i}
            style={{
              background: isGood ? C.green : isBad ? '#fde8e8' : C.card,
              color: isGood ? '#fff' : isBad ? C.red : C.ink,
              borderRadius: 18,
              padding: '12px 22px',
              fontSize: 46,
              fontWeight: 800,
              boxShadow: '0 4px 14px rgba(30,40,80,0.07)',
              transform: `scale(${pl})`,
              textDecoration: isBad ? 'line-through' : 'none',
            }}
          >
            <span style={{ color: isGood ? '#fff' : C.muted, fontSize: 32, marginRight: 10, textDecoration: 'none', display: 'inline-block' }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const GridLabel: React.FC<{ text: string; start: number; cols?: number }> = ({ text, start, cols = 3 }) => {
  const f = useCurrentFrame();
  return (
    <Text x={OX + ((cols - 1) * U) / 2} y={OY + 2 * U + 50} w={860} size={42} weight={800} color={C.muted} align="center" style={fadeUp(f, start)}>
      {text}
    </Text>
  );
};

// ---------- scenes ----------

const SQ4: Tri[] = [
  [[0, 0], [1, 0], [0, 1]],
  [[1, 0], [0, 1], [1, 1]],
  [[0, 0], [0, 1], [1, 1]],
  [[0, 0], [1, 0], [1, 1]],
];

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (t: number) => at(scene, 0, t);
  const others: Pt[] = [[2, 0], [2, 1], [2, 2], [0, 2], [1, 2]];
  const pulse = 1 + 0.25 * Math.sin(((f - L(0.62)) / 14) * Math.PI);
  return (
    <>
      <Stage>
        <Poly pts={sqPts(0, 0).map(G)} color={SMALL} fill={SMALL} fillOpacity={0.08} width={4} progress={ease(f, 8, 12)} opacity={fadeTo(f, L(0.55), 0.35)} />
        <StepSlide spots={SQ4} start={L(0.06)} end={L(0.4)} ghosts={false} opacity={fadeTo(f, L(0.5))} draw={(t) => <TriShape tri={t} color={SMALL} marks={false} />} />
        {others.map((p, i) => {
          const [cx, cy] = G(p);
          const o = ease(f, L(0.6), 8);
          return <circle key={i} cx={cx} cy={cy} r={34 * pulse} fill="none" stroke={C.amber} strokeWidth={7} opacity={o} />;
        })}
        <Dots cols={3} rows={3} at={G} start={0} r={13} />
      </Stage>
      <Text x={820} y={400} w={900} size={64} weight={900} color={SMALL} style={{ ...fadeUp(f, L(0.3)), opacity: ease(f, L(0.3), 10) * fadeTo(f, L(0.55)) }}>
        4 dots → 4 triangles
      </Text>
      <Text x={820} y={380} w={900} size={150} weight={900} color={C.violet} style={fadeUp(f, L(0.6))}>
        9 dots?
      </Text>
    </>
  );
};

const QuestionBase: React.FC<{ text: React.ReactNode; chips?: boolean; pulse?: (i: number) => number }> = ({ text, chips = true, pulse }) => (
  <>
    <Prompt text={text} />
    {chips && <Chips x={990} y={340} pulse={pulse} />}
  </>
);

const Question: SceneComponent = ({ scene }) => {
  return (
    <>
      <Stage>
        <Dots cols={3} rows={3} at={G} start={0} r={13} />
      </Stage>
      <GridLabel text="9 dots · 3 rows of 3 · equally spaced" start={at(scene, 0, 0.6)} />
      <QuestionBase
        text={
          <>
            How many <Mark on={at(scene, 1, 0.3)}>right triangles with 2 equal sides</Mark> have <Mark on={at(scene, 1, 0.65)}>all 3 corners</Mark> on these dots?
          </>
        }
        pulse={(i) => at(scene, 2, 0.12 + i * 0.17)}
      />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tri: Tri = [[0, 0], [1, 0], [0, 1]];
  const turns: Tri[] = [
    [[0, 0], [1, 0], [0, 1]],
    [[1, 0], [1, 1], [0, 0]],
    [[1, 1], [0, 1], [1, 0]],
    [[0, 1], [0, 0], [1, 1]],
  ];
  const t0 = at(scene, 1, 0.45);
  const k = f < t0 ? 0 : Math.min(3, Math.floor((f - t0) / 22));
  const legs = ease(f, at(scene, 0, 0.55), 12) * fadeTo(f, at(scene, 1, 0.1));
  return (
    <>
      <Stage>
        <Poly pts={sqPts(0, 0).map(G)} color={C.muted} width={3} fill={C.muted} fillOpacity={0.05} progress={ease(f, 4, 12)} />
        <TriShape tri={turns[k]} color={SMALL} progress={ease(f, 8, 16)} ticks={ease(f, at(scene, 1, 0.12), 10)} />
        <Line a={[0, 0]} b={[1, 0]} color={C.ink} width={13} opacity={legs * 0.7} />
        <Line a={[0, 0]} b={[0, 1]} color={C.ink} width={13} opacity={legs * 0.7} />
        <Dots cols={3} rows={3} at={G} start={0} r={13} />
      </Stage>
      <Text x={OX + 90} y={OY - 100} w={300} size={56} weight={900} style={{ opacity: legs }}>
        legs
      </Text>
      <Text x={OX - 190} y={OY + 60} w={160} size={56} weight={900} style={{ opacity: legs }}>
        legs
      </Text>
      <Text x={OX + 20} y={OY + 2 * U + 50} w={800} size={56} weight={900} color={SMALL} style={fadeUp(f, at(scene, 1, 0.12))}>
        equal legs
      </Text>
      <div style={{ position: 'absolute', left: TX - 60, top: 330, width: 760, background: C.card, borderRadius: 28, padding: '28px 40px', fontSize: 52, fontWeight: 800, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.45)) }}>
        any way it's turned counts
      </div>
    </>
  );
};

const Pause = (cols: number, prompt: React.ReactNode, chips: boolean, label: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Dots cols={cols} rows={3} at={G} start={0} r={13} />
      </Stage>
      <GridLabel text={label} start={0} cols={cols} />
      <QuestionBase text={prompt} chips={chips} />
      <div style={{ position: 'absolute', left: 1200, top: 362, width: 460, height: 523, transform: 'scale(0.7)', transformOrigin: '50% 50%' }}>
        <Countdown scene={scene} seconds={5} x={230} y={260} tick={TICK} />
      </div>
    </>
  );
};

const PROMPT9 = 'How many right triangles with 2 equal sides have all 3 corners on these dots?';

// ---------- Solution 1 ----------

const Sol1Square: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const corners: Pt[] = [[0, 0], [1, 0], [0, 1]];
  const squares: Pt[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
  const big: Tri[] = [
    [[0, 0], [2, 0], [0, 2]],
    [[2, 0], [2, 2], [0, 0]],
    [[2, 2], [0, 2], [2, 0]],
    [[0, 2], [0, 0], [2, 2]],
  ];
  const s2 = L(2, 0.5);
  const e2 = L(2, 0.78);
  const small = fadeTo(f, L(3));
  return (
    <>
      <Text x={TX} y={120} w={800} size={60} weight={900} style={fadeUp(f, L(0, 0.05))}>
        Sort by size
      </Text>
      <Tally
        rows={[
          { label: 'Legs 1', color: SMALL, show: L(0, 0.78), val: '16', valAt: L(2, 0.93) },
          { label: 'Legs 2', color: BIG, show: L(3, 0.15), val: '4', valAt: L(3, 0.85) },
        ]}
      />
      <Stage>
        {/* line 2: one little square, pick 3 of its 4 corners */}
        <g opacity={small}>
          <Poly pts={sqPts(0, 0).map(G)} color={SMALL} fill={SMALL} fillOpacity={0.1} width={4} progress={ease(f, L(1, 0.05), 12)} opacity={fadeTo(f, s2)} />
          {corners.map((p, i) => (
            <Ring key={i} p={p} opacity={ease(f, L(1, 0.3 + i * 0.1), 8) * fadeTo(f, L(1, 0.7))} />
          ))}
          <g opacity={f < L(1, 0.65) ? 0 : fadeTo(f, L(2, 0.08))}>
            <TriShape tri={SQ4[0]} color={SMALL} progress={ease(f, L(1, 0.65), 14)} />
          </g>
          {/* line 3: leave out each corner in turn, then slide the square */}
          <StepSlide spots={SQ4} start={L(2, 0.1)} end={L(2, 0.46)} ghosts={false} opacity={fadeTo(f, s2)} draw={(t) => <TriShape tri={t} color={SMALL} />} />
          <StepSlide
            spots={squares}
            start={s2}
            end={e2}
            draw={(p, ghost) => <Poly pts={sqPts(p[0], p[1]).map(G)} color={SMALL} fill={SMALL} fillOpacity={ghost ? 0.1 : 0.2} width={ghost ? 4 : 7} />}
          />
        </g>
        {/* line 4: the whole grid as one big square */}
        <Poly pts={sqPts(0, 0, 2).map(G)} color={BIG} dashed width={7} progress={ease(f, L(3, 0.03), 14)} />
        <StepSlide spots={big} start={L(3, 0.18)} end={L(3, 0.78)} ghosts={false} opacity={ease(f, L(3, 0.18), 6)} draw={(t) => <TriShape tri={t} color={BIG} />} />
        <Dots cols={3} rows={3} at={G} start={0} r={13} />
      </Stage>
      <div style={{ opacity: fadeTo(f, L(2, 0.05)) }}>
        <Check x={TX} y={540} start={L(1, 0.6)}>
          any 3 of 4 corners
        </Check>
      </div>
      <Text x={TX} y={540} w={800} size={52} weight={800} color={SMALL} style={fadeUp(f, L(2, 0.42))}>
        <span style={{ opacity: fadeTo(f, L(3, 0.05)) }}>4 per square</span>
      </Text>
      <Counter x={720} y={400} n={slideCount(f, s2, e2, 4)} color={SMALL} opacity={ease(f, s2, 8) * fadeTo(f, L(3))} />
      <Eq x={TX} y={640} tex="4 \times 4 = 16" style={{ ...fadeUp(f, L(2, 0.9)), opacity: ease(f, L(2, 0.9), 10) * fadeTo(f, L(3, 0.05)) }} />
      <Text x={TX} y={540} w={800} size={50} weight={800} color={BIG} style={fadeUp(f, L(3, 0.45))}>
        legs 2: any 3 of the 4 corners
      </Text>
    </>
  );
};

const T1: Tri = [[0, 0], [2, 0], [1, 1]];
const T2: Tri = [[0, 1], [2, 1], [1, 0]];

const Sol1Tilted: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t2on = L(2, 0.42);
  const boxLabel = ease(f, L(1, 0.78), 10) * fadeTo(f, L(3));
  const wideSpots: Pt[] = [[0, 0], [0, 1]];
  const tallSpots: Pt[] = [[0, 0], [1, 0]];
  const tallTris: Tri[] = [[[0, 0], [0, 2], [1, 1]], [[1, 0], [1, 2], [0, 1]]];
  const wideOn = L(3, 0.1);
  const tallOn = L(4, 0.05);
  return (
    <>
      <Tally
        rows={[
          { label: 'Legs 1', color: SMALL, show: -100, val: '16', valAt: -100 },
          { label: 'Legs 2', color: BIG, show: -100, val: '4', valAt: -100 },
          { label: 'Tilted', color: TILT, show: L(0, 0.5), val: f >= L(4, 0.88) ? '4 + 4 = 8' : '4', valAt: L(3, 0.92) },
        ]}
      />
      <Stage>
        {/* lines 1-3: the first triangle and its box */}
        <g opacity={fadeTo(f, wideOn)}>
          <Poly pts={sqPts(0, 0).map(G)} color={C.muted} width={3} progress={ease(f, L(0, 0.1), 10)} />
          <Poly pts={sqPts(1, 0).map(G)} color={C.muted} width={3} progress={ease(f, L(0, 0.1), 10)} />
          <g opacity={f < t2on ? 1 : 0}>
            <TriShape tri={T1} color={TILT} progress={ease(f, L(0, 0.15), 16)} />
          </g>
          <g opacity={f < t2on ? 0 : 1}>
            <TriShape tri={T2} color={TILT} progress={ease(f, t2on, 14)} />
          </g>
          <Line a={[0, 0]} b={[1, 1]} color={C.ink} width={12} opacity={ease(f, L(0, 0.5), 10) * fadeTo(f, L(1, 0.05)) * 0.6} />
          <Line a={[2, 0]} b={[1, 1]} color={C.ink} width={12} opacity={ease(f, L(0, 0.62), 10) * fadeTo(f, L(1, 0.05)) * 0.6} />
          <Line a={[0, 0]} b={[2, 0]} color={C.ink} width={16} opacity={ease(f, L(1, 0.15), 10) * fadeTo(f, L(2))} />
          <Poly pts={rectPts(0, 0, 2, 1).map(G)} color={TILT} dashed width={8} progress={ease(f, L(1, 0.5), 14)} />
        </g>
        {/* line 4: wide box slides down one row */}
        <StepSlide
          spots={wideSpots}
          start={wideOn}
          end={L(3, 0.7)}
          opacity={fadeTo(f, tallOn)}
          draw={(p, ghost) => (
            <>
              <Poly pts={rectPts(p[0], p[1], 2, 1).map(G)} color={TILT} dashed width={8} />
              {!ghost && <TriShape tri={shift(T1, p[0], p[1])} color={TILT} />}
            </>
          )}
        />
        {/* line 5: tall box, then slides one column right */}
        <g opacity={ease(f, tallOn, 8)}>
          <StepSlide
            spots={tallSpots}
            start={L(4, 0.35)}
            end={L(4, 0.7)}
            draw={(p, ghost) => (
              <>
                <Poly pts={rectPts(p[0], p[1], 1, 2).map(G)} color={TILT} dashed width={8} />
                {!ghost && <TriShape tri={shift(tallTris[0], p[0], p[1])} color={TILT} />}
              </>
            )}
          />
          {f < L(4, 0.35) && (
            <>
              <Poly pts={rectPts(0, 0, 1, 2).map(G)} color={TILT} dashed width={8} />
              <TriShape tri={f < L(4, 0.2) ? tallTris[0] : tallTris[1]} color={TILT} progress={ease(f, tallOn + 6, 12)} />
            </>
          )}
        </g>
        <Dots cols={3} rows={3} at={G} start={0} r={13} />
      </Stage>
      <Text x={G([1, 0])[0]} y={OY - 90} w={300} size={52} weight={900} align="center" style={{ opacity: ease(f, L(1, 0.4), 10) * fadeTo(f, L(2)) }}>
        2 units
      </Text>
      <Text x={720} y={OY + 55} w={380} size={46} weight={800} color={C.amber} style={{ opacity: boxLabel }}>
        2 wide × 1 tall
      </Text>
      <Text x={TX} y={540} w={800} size={52} weight={800} color={TILT} style={{ opacity: ease(f, L(2, 0.82), 10) * fadeTo(f, L(3, 0.05)) }}>
        2 per box
      </Text>
      <Eq x={TX} y={540} tex="2 \text{ spots} \times 2 = 4" style={{ opacity: ease(f, L(3, 0.9), 10) * fadeTo(f, L(4, 0.02)) }} />
      <Eq x={TX} y={540} tex="2 \text{ spots} \times 2 = 4 \text{ more}" style={{ opacity: ease(f, L(4, 0.7), 10) }} />
      <Counter x={720} y={400} n={slideCount(f, wideOn, L(3, 0.7), 2)} color={TILT} opacity={ease(f, wideOn, 8) * fadeTo(f, tallOn)} />
      <Counter x={720} y={400} n={slideCount(f, L(4, 0.35), L(4, 0.7), 2)} color={TILT} opacity={ease(f, L(4, 0.35), 8)} />
    </>
  );
};

const Sol1More: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const revealT = 0.69; // "Twenty-eight!" follows the pause (WAV silence 3.67 to 4.32 s of 6.27 s)
  const reveal = L(3, revealT);
  const end = L(3, 0.95);
  const o1 = fadeTo(f, L(1, 0.02));
  const o2 = ease(f, L(1, 0.02), 10) * fadeTo(f, L(2, 0.02));
  const o3 = ease(f, L(2, 0.02), 10) * fadeTo(f, L(3, 0.02));
  const far = G([2, -1]);
  const redDash = [C.red] as const;
  const ray = (dx: number, dy: number, k: number) => {
    const a = G([0, 0]);
    const b: Pt = [a[0] + dx * U * 0.85, a[1] + dy * U * 0.85];
    return (
      <g key={k} opacity={o3}>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={redDash[0]} strokeWidth={8} strokeDasharray="14 14" strokeLinecap="round" />
        <XMark at={b} size={46} opacity={ease(f, L(2, 0.5), 8)} />
      </g>
    );
  };
  return (
    <>
      <Tally
        rows={[
          { label: 'Legs 1', color: SMALL, show: -100, val: '16', valAt: -100 },
          { label: 'Legs 2', color: BIG, show: -100, val: '4', valAt: -100 },
          { label: 'Tilted', color: TILT, show: -100, val: '8', valAt: -100 },
        ]}
      />
      <Stage>
        {/* line 1: a leg of "1 across, 2 down" and its partner, which leaves the grid */}
        <g opacity={o1}>
          <Step a={G([0, 0])} b={G([1, 2])} label="" color={LONG} opacity={ease(f, L(0, 0.22), 10)} />
          <Step a={G([0, 0])} b={far} label="" color={LONG} opacity={ease(f, L(0, 0.62), 10)} />
          <circle cx={far[0]} cy={far[1]} r={16} fill={C.bg} stroke={C.red} strokeWidth={7} opacity={ease(f, L(0, 0.75), 10)} />
        </g>
        {/* line 2: its box is 3 tall, the grid is 2 */}
        <g opacity={o2}>
          <Step a={G([0, 0])} b={G([1, 2])} label="" color={LONG} opacity={1} />
          <Step a={G([0, 0])} b={far} label="" color={LONG} opacity={1} />
          <circle cx={far[0]} cy={far[1]} r={16} fill={C.bg} stroke={C.red} strokeWidth={7} />
          <Poly pts={rectPts(0, -1, 2, 3).map(G)} color={C.red} dashed width={7} progress={ease(f, L(1, 0.2), 14)} />
          <XMark at={[far[0] + 52, far[1]]} size={44} opacity={ease(f, L(1, 0.7), 8)} />
        </g>
        {/* line 3: corner to corner */}
        <Step a={G([0, 0])} b={G([2, 2])} label="" color={LONG} opacity={o3} />
        {ray(1, -1, 0)}
        {ray(-1, 1, 1)}
        <Dots cols={3} rows={3} at={G} start={0} r={13} />
      </Stage>
      <Text x={TX} y={620} w={800} size={46} weight={800} color={LONG} style={{ opacity: o1 * ease(f, L(0, 0.42), 10) }}>
        leg: 1 across, 2 down
      </Text>
      <Text x={TX} y={690} w={800} size={46} weight={800} color={C.red} style={{ opacity: o1 * ease(f, L(0, 0.85), 10) }}>
        partner: 2 across, 1 up
      </Text>
      <Text x={720} y={OY - 40} w={380} size={50} weight={900} color={C.red} style={{ opacity: o2 * ease(f, L(1, 0.3), 10) }}>
        3 units tall
      </Text>
      <Text x={OX + U} y={OY + 2 * U + 50} w={860} size={44} weight={800} color={C.muted} align="center" style={{ opacity: o2 * ease(f, L(1, 0.8), 10) }}>
        grid: 2 units each way
      </Text>
      <Text x={TX} y={640} w={800} size={50} weight={900} color={C.red} style={{ opacity: o2 * ease(f, L(1, 0.7), 10) }}>
        no room
      </Text>
      <Text x={TX} y={640} w={800} size={50} weight={900} color={C.red} style={{ opacity: o3 * ease(f, L(2, 0.5), 10) }}>
        leaves the grid
      </Text>
      <div style={{ position: 'absolute', left: TX, top: 540, display: 'flex', gap: 24, alignItems: 'center', opacity: ease(f, L(3, 0.5), 10), whiteSpace: 'nowrap' }}>
        <Tex tex="16 + 4 + 8" size={64} />
        <div style={{ opacity: ease(f, reveal, 8) }}>
          <Tex tex="= 28" size={64} color={C.green} />
        </div>
      </div>
      <Pill x={1590} y={450} color={C.green} style={{ opacity: ease(f, end, 8) }}>
        Choice D
      </Pill>
      <Confetti x={1700} y={280} start={end} seed={5} />
      <Answer x={1700} y={280} value="28" chime={CHIME} start={end} />
    </>
  );
};

// ---------- Solution 2 ----------

const CORNERS: Pt[] = [[0, 0], [2, 0], [0, 2], [2, 2]];
const EDGES: Pt[] = [[1, 0], [0, 1], [2, 1], [1, 2]];

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const path: Pt[] = [[0, 0], [1, 0], [2, 0], [1, 1], [0, 1], [2, 2]];
  const k = Math.max(0, Math.min(path.length - 1, Math.floor((f - L(0, 0.45)) / 14)));
  const ringAt: Pt = f < L(1) ? path[k] : f < L(3) ? [0, 0] : [1, 0];
  const ringOn = f < L(0, 0.3) ? ease(f, L(0, 0.2), 8) * 0 : 1;
  const flash = ease(f, L(1, 0.55), 6) * fadeTo(f, L(1, 0.9), 0, 8);
  const cornerBadgeT = [L(2, 0.42), L(2, 0.52), L(2, 0.6), L(2, 0.68)];
  const hasCornerTris = f >= L(2) && f < L(3);
  const hasEdgeTris = f >= L(3);
  return (
    <>
      <Text x={TX} y={120} w={800} size={56} weight={900} style={fadeUp(f, L(0, 0.05))}>
        Stand on the right angle
      </Text>
      <Tally
        rows={[
          { label: 'Corners', color: C.ink, show: L(2, 0.55), val: '4 \\times 2 = 8', valAt: L(2, 0.9) },
          { label: 'Edge dots', color: C.ink, show: L(5, 0.4), val: '4 \\times 3 = 12', valAt: L(5, 0.9) },
        ]}
      />
      <Stage>
        {/* line 2: along the edges, or the partner leaves the grid */}
        <g opacity={ease(f, L(1, 0.12), 10) * fadeTo(f, L(2))}>
          <Line a={[0, 0]} b={[2, 0]} color={C.ink} width={12} opacity={0.3} />
          <Line a={[0, 0]} b={[0, 2]} color={C.ink} width={12} opacity={0.3} />
        </g>
        <g opacity={flash}>
          <Step a={G([0, 0])} b={G([1, 1])} label="" color={LONG} opacity={1} />
          <Step a={G([0, 0])} b={G([1, -1])} label="" color={C.red} opacity={1} />
          <circle cx={G([1, -1])[0]} cy={G([1, -1])[1]} r={16} fill={C.bg} stroke={C.red} strokeWidth={7} />
        </g>
        {/* line 3: the corner's two triangles */}
        {hasCornerTris && (
          <>
            <TriShape tri={[[0, 0], [2, 0], [0, 2]]} color={BIG} progress={ease(f, L(2, 0.28), 14)} />
            <TriShape tri={[[0, 0], [1, 0], [0, 1]]} color={SMALL} progress={ease(f, L(2, 0.12), 14)} />
          </>
        )}
        {/* lines 4 and 5: an edge dot */}
        {hasEdgeTris && (
          <>
            <TriShape tri={[[1, 0], [0, 0], [1, 1]]} color={SMALL} progress={ease(f, L(3, 0.4), 14)} opacity={fadeTo(f, L(4, 0.3), 0.3)} />
            <TriShape tri={[[1, 0], [2, 0], [1, 1]]} color={SMALL} progress={ease(f, L(3, 0.7), 14)} opacity={fadeTo(f, L(4, 0.3), 0.3)} />
            <TriShape tri={[[1, 0], [0, 1], [2, 1]]} color={TILT} progress={ease(f, L(4, 0.4), 16)} />
          </>
        )}
        <Dots cols={3} rows={3} at={G} start={0} r={13} />
        <Ring p={ringAt} opacity={f < L(0, 0.4) ? 0 : ringOn * ease(f, L(0, 0.4), 8)} />
        {CORNERS.map((p, i) => (
          <Badge key={i} p={p} n="2" start={cornerBadgeT[i]} />
        ))}
        {EDGES.map((p, i) => (
          <Badge key={i} p={p} n="3" start={L(5, 0.12 + i * 0.1)} />
        ))}
      </Stage>
    </>
  );
};

const Sol2Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const smalls: Tri[] = [
    [[1, 1], [0, 1], [1, 0]],
    [[1, 1], [1, 0], [2, 1]],
    [[1, 1], [2, 1], [1, 2]],
    [[1, 1], [1, 2], [0, 1]],
  ];
  const tilts: Tri[] = [
    [[1, 1], [0, 0], [2, 0]],
    [[1, 1], [2, 0], [2, 2]],
    [[1, 1], [2, 2], [0, 2]],
    [[1, 1], [0, 2], [0, 0]],
  ];
  return (
    <>
      <Tally
        rows={[
          { label: 'Corners', color: C.ink, show: -100, val: '4 \\times 2 = 8', valAt: -100 },
          { label: 'Edge dots', color: C.ink, show: -100, val: '4 \\times 3 = 12', valAt: -100 },
          { label: 'Center', color: C.ink, show: L(0, 0.1), val: '8', valAt: L(1, 0.88) },
        ]}
      />
      <Stage>
        <g opacity={fadeTo(f, L(1, 0.2))}>
          {smalls.map((t, i) => (
            <TriShape key={i} tri={t} color={SMALL} progress={ease(f, L(0, 0.3 + i * 0.15), 14)} marks={false} />
          ))}
        </g>
        {tilts.map((t, i) => (
          <TriShape key={i} tri={t} color={TILT} progress={ease(f, L(1, 0.3 + i * 0.13), 14)} marks={false} />
        ))}
        <Dots cols={3} rows={3} at={G} start={0} r={13} />
        <Ring p={[1, 1]} opacity={ease(f, 4, 8)} />
        <Badge p={[1, 1]} n="8" start={L(1, 0.9)} />
      </Stage>
      <Text x={TX} y={560} w={800} size={48} weight={800} color={SMALL} style={{ opacity: ease(f, L(0, 0.4), 10) * fadeTo(f, L(1, 0.1)) }}>
        4 small
      </Text>
      <Text x={TX} y={560} w={800} size={48} weight={800} color={TILT} style={{ opacity: ease(f, L(1, 0.2), 10) * fadeTo(f, L(2, 0.05)) }}>
        4 tilted
      </Text>
      <Eq x={TX} y={560} tex="8 + 12 + 8 = 28" style={{ opacity: ease(f, L(2, 0.62), 10) * fadeTo(f, L(3)) }} />
      <Pill x={TX} y={670} color={C.green} style={{ opacity: ease(f, L(2, 0.9), 10) * fadeTo(f, L(3)) }}>
        Choice D again
      </Pill>
      <div style={{ opacity: fadeTo(f, L(4)) }}>
        <Check x={TX} y={560} start={L(3, 0.35)}>
          1 right angle per triangle
        </Check>
      </div>
      <Text x={TX} y={640} w={780} size={46} weight={800} color={C.muted} style={{ opacity: ease(f, L(3, 0.6), 10) * fadeTo(f, L(4)) }}>
        so nothing is counted twice
      </Text>
      <div style={{ position: 'absolute', left: TX - 20, top: 560, width: 780, background: C.card, borderRadius: 28, padding: '26px 36px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, L(4, 0.1), 12) }}>
        <div style={{ fontSize: 46, fontWeight: 900, color: C.primary }}>Use it when:</div>
        <div style={{ fontSize: 46, fontWeight: 800, marginTop: 6 }}>the grid is small and each dot is quick to check</div>
      </div>
    </>
  );
};

// ---------- traps ----------

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cards: { tex: string; note: string; i: number }[] = [
    { tex: '4 \\times 4 = 16', note: 'only the small ones', i: 0 },
    { tex: '16 + 4 = 20', note: 'forgot the 8 tilted', i: 1 },
    { tex: '16 + 8 = 24', note: 'forgot the 4 big', i: 2 },
    { tex: '16 + 16 + 4 + 8 = 44', note: 'small ones counted twice', i: 3 },
  ];
  const sample: Tri[] = [[[0, 0], [1, 0], [0, 1]], [[0, 0], [2, 0], [1, 1]], [[0, 0], [2, 0], [0, 2]], [[0, 0], [1, 0], [0, 1]]];
  const cols = [SMALL, TILT, BIG, SMALL];
  return (
    <>
      <Chips x={990} y={180} bad={{ 0: L(0, 0.6), 1: L(1, 0.6), 2: L(2, 0.6), 4: L(3, 0.7) }} good={[3, L(4, 0.05)]} />
      {cards.map((c, j) => {
        const out = fadeTo(f, L(j + 1, 0.0));
        const tt = [0.7, 0.5, 0.45, 0.75][j];
        const nt = [0.35, 0.72, 0.75, 0.35][j];
        return (
          <div key={j} style={{ position: 'absolute', left: 990, top: 360, whiteSpace: 'nowrap', opacity: out }}>
            <div style={{ opacity: ease(f, L(j, tt), 10) }}>
              <Tex tex={c.tex} size={78} />
            </div>
            <div style={{ fontSize: 50, fontWeight: 800, color: C.red, marginTop: 16, opacity: ease(f, L(j, nt), 10) }}>{c.note}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 970, top: 350, width: 900, background: C.card, borderRadius: 32, padding: '40px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', opacity: ease(f, L(4, 0.2), 12) }}>
        <div style={{ fontSize: 64, fontWeight: 900, color: C.primary }}>Sort by size.</div>
        <div style={{ fontSize: 64, fontWeight: 900, marginTop: 10 }}>Check every leg length.</div>
      </div>
      <Stage>
        {sample.slice(0, 4).map((t, j) => (
          <g key={j} opacity={ease(f, L(j, 0.2), 10) * fadeTo(f, L(j + 1, 0.0), 0, 8)}>
            <TriShape tri={t} color={cols[j]} marks={false} />
            {j === 1 || j === 2 ? <XMark at={G(j === 1 ? [1, 0.45] : [0.7, 0.7])} size={70} opacity={ease(f, L(j, 0.6), 8)} /> : null}
          </g>
        ))}
        <Dots cols={3} rows={3} at={G} start={0} r={13} />
      </Stage>
    </>
  );
};

// ---------- variant: 12 dots ----------

const VariantPromptFade: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Dots cols={4} rows={3} at={G} start={0} r={13} />
      </Stage>
      <GridLabel text="12 dots · 3 rows of 4" start={at(scene, 0, 0.45)} cols={4} />
      <div style={{ position: 'absolute', left: 980, top: 130, width: 880, background: C.card, borderRadius: 32, padding: '30px 40px', fontSize: 42, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, at(scene, 1, 0.02)) }}>
        How many right triangles with 2 equal sides have all 3 corners on these dots?
      </div>
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const revealT = 0.829; // "Fifty triangles!" follows the pause (WAV silence 5.60 to 6.55 s of 7.9 s)
  const reveal = L(5, revealT);
  const end = L(5, 0.97);
  const sq6: Pt[] = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
  const big2: Pt[] = [[0, 0], [1, 0]];
  const wide: Pt[] = [[0, 0], [1, 0], [0, 1], [1, 1]];
  const tall: Pt[] = [[0, 0], [1, 0], [2, 0]];
  const flips: Tri[] = [
    [[2, 0], [3, 2], [0, 1]],
    [[1, 0], [0, 2], [3, 1]],
    [[2, 2], [3, 0], [0, 1]],
    [[1, 2], [0, 0], [3, 1]],
  ];
  const a1 = [L(0, 0.3), L(0, 0.8)] as const;
  const a2 = [L(1, 0.15), L(1, 0.5)] as const;
  const a3 = [L(2, 0.05), L(2, 0.42)] as const;
  const a3b = [L(2, 0.44), L(2, 0.7)] as const;
  const a5 = [L(4, 0.12), L(4, 0.78)] as const;
  const lineOf = (i: number) => fadeTo(f, L(i), 0, 8);
  return (
    <>
      <Tally
        rows={[
          { label: 'Legs 1', color: SMALL, show: L(0, 0.2), val: '24', valAt: L(0, 0.9) },
          { label: 'Legs 2', color: BIG, show: L(1, 0.05), val: '8', valAt: L(1, 0.85) },
          { label: 'Tilted', color: TILT, show: L(2, 0.05), val: '14', valAt: L(2, 0.85) },
          { label: 'Long slanted', color: LONG, show: L(3, 0.4), val: '4', valAt: L(4, 0.85) },
        ]}
        y0={190}
      />
      <Stage>
        <StepSlide spots={sq6} start={a1[0]} end={a1[1]} opacity={lineOf(1)} draw={(p, ghost) => <Poly pts={sqPts(p[0], p[1]).map(G)} color={SMALL} fill={SMALL} fillOpacity={ghost ? 0.1 : 0.2} width={ghost ? 4 : 7} />} />
        <StepSlide spots={big2} start={a2[0]} end={a2[1]} opacity={fadeTo(f, L(2), 0, 8) * lineOf(2)} draw={(p, ghost) => <Poly pts={sqPts(p[0], p[1], 2).map(G)} color={BIG} fill={BIG} fillOpacity={ghost ? 0.1 : 0.16} width={ghost ? 4 : 7} />} />
        <StepSlide spots={wide} start={a3[0]} end={a3[1]} opacity={fadeTo(f, a3b[0] - 4, 0, 8)} draw={(p, ghost) => <Poly pts={rectPts(p[0], p[1], 2, 1).map(G)} color={TILT} fill={TILT} fillOpacity={ghost ? 0.08 : 0.16} dashed={!ghost} width={ghost ? 4 : 7} />} />
        <StepSlide spots={tall} start={a3b[0]} end={a3b[1]} opacity={lineOf(3)} draw={(p, ghost) => <Poly pts={rectPts(p[0], p[1], 1, 2).map(G)} color={TILT} fill={TILT} fillOpacity={ghost ? 0.08 : 0.16} dashed={!ghost} width={ghost ? 4 : 7} />} />
        {/* line 4: 3 units wide, the long slanted triangle */}
        <g opacity={ease(f, L(3, 0.25), 10) * fadeTo(f, L(4))}>
          <path d={`M ${G([0, -0.5])[0]} ${G([0, -0.5])[1]} L ${G([0, -0.5])[0]} ${G([0, -0.5])[1] - 20} L ${G([3, -0.5])[0]} ${G([3, -0.5])[1] - 20} L ${G([3, -0.5])[0]} ${G([3, -0.5])[1]}`} fill="none" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        </g>
        <g opacity={fadeTo(f, L(4), 0, 6)}>
          <TriShape tri={flips[0]} color={LONG} progress={ease(f, L(3, 0.5), 18)} />
        </g>
        <g opacity={f >= L(4) ? fadeTo(f, L(5, 0.02), 0, 8) : 0}>
          <StepSlide spots={flips} start={a5[0]} end={a5[1]} ghosts={false} draw={(t) => <TriShape tri={t} color={LONG} />} />
        </g>
        <Dots cols={4} rows={3} at={G} start={0} r={13} />
      </Stage>
      <Text x={G([1.5, 0])[0]} y={OY - 205} w={500} size={52} weight={900} align="center" style={{ opacity: ease(f, L(3, 0.25), 10) * fadeTo(f, L(4)) }}>
        3 units wide
      </Text>
      <Counter x={900} y={420} n={slideCount(f, a1[0], a1[1], 6)} color={SMALL} opacity={ease(f, a1[0], 8) * lineOf(1)} />
      <Counter x={900} y={420} n={slideCount(f, a2[0], a2[1], 2)} color={BIG} opacity={ease(f, a2[0], 8) * fadeTo(f, L(2), 0, 8) * lineOf(2)} />
      <Counter x={900} y={420} n={slideCount(f, a3[0], a3[1], 4)} color={TILT} opacity={ease(f, a3[0], 8) * fadeTo(f, a3b[0] - 4, 0, 8)} />
      <Counter x={900} y={420} n={slideCount(f, a3b[0], a3b[1], 3)} color={TILT} opacity={ease(f, a3b[0], 8) * lineOf(3)} />
      <Counter x={900} y={420} n={slideCount(f, a5[0], a5[1], 4)} color={LONG} opacity={ease(f, a5[0], 8) * fadeTo(f, L(5, 0.02), 0, 8)} />
      <Eq x={TX} y={600} tex="6 \times 4 = 24" size={56} style={{ opacity: ease(f, L(0, 0.78), 10) * fadeTo(f, L(1), 0, 8) }} />
      <Eq x={TX} y={600} tex="2 \times 4 = 8" size={56} style={{ opacity: ease(f, L(1, 0.7), 10) * fadeTo(f, L(2), 0, 8) }} />
      <Eq x={TX} y={600} tex="(4 + 3) \times 2 = 14" size={56} style={{ opacity: ease(f, L(2, 0.85), 10) * fadeTo(f, L(3), 0, 8) }} />
      <Text x={TX} y={680} w={800} size={46} weight={800} color={TILT} style={{ opacity: ease(f, L(2, 0.3), 10) * fadeTo(f, L(3), 0, 8) }}>
        wide boxes: 4 spots
      </Text>
      <Text x={TX} y={745} w={800} size={46} weight={800} color={TILT} style={{ opacity: ease(f, L(2, 0.55), 10) * fadeTo(f, L(3), 0, 8) }}>
        tall boxes: 3 spots
      </Text>
      <div style={{ position: 'absolute', left: TX, top: 640, display: 'flex', gap: 24, alignItems: 'center', whiteSpace: 'nowrap', opacity: ease(f, L(5, 0.6), 10) }}>
        <Tex tex="24 + 8 + 14 + 4" size={62} />
        <div style={{ opacity: ease(f, reveal, 8) }}>
          <Tex tex="= 50" size={62} color={C.green} />
        </div>
      </div>
      <Confetti x={1730} y={330} start={end} seed={9} />
      <Answer x={1730} y={330} value="50" chime={CHIME} start={end} />
    </>
  );
};

// ---------- recap ----------

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const cardOut = fadeTo(f, L(2));
  const kinds: [Tri, string][] = [
    [[[0, 0], [1, 0], [0, 1]], SMALL],
    [[[0, 0], [2, 0], [0, 2]], BIG],
    [[[0, 0], [2, 0], [1, 1]], TILT],
    [[[1, 0], [0, 2], [2, 1]], LONG],
  ];
  const icon = (t: Tri, ox: number) => (t.map((p) => [ox + p[0] * 62, 100 + p[1] * 62]) as Pt[]);
  return (
    <>
      <div style={{ position: 'absolute', left: 160, top: 170, width: 1600, height: 560, background: C.card, borderRadius: 40, boxShadow: '0 10px 40px rgba(30,40,80,0.08)', opacity: ease(f, 0, 14) * cardOut }}>
        <div style={{ position: 'absolute', left: 70, top: 56, fontSize: 44, fontWeight: 900, color: C.primary, ...fadeUp(f, 4) }}>The big idea</div>
        <div style={{ position: 'absolute', left: 70, top: 140, width: 1000, fontSize: 60, fontWeight: 900, lineHeight: 1.2, ...fadeUp(f, L(0, 0.15)) }}>
          Sort by leg size, then count the spots where each size fits.
        </div>
        <div style={{ position: 'absolute', left: 70, top: 380, width: 940, fontSize: 56, fontWeight: 900, color: C.blue, ...fadeUp(f, L(1, 0.25)) }}>
          Check every leg size. A bigger grid may fit the long slanted ones.
        </div>
        <svg viewBox="0 0 560 560" style={{ position: 'absolute', left: 1020, top: 0, width: 560, height: 560 }}>
          {kinds.map(([t, c], i) => {
            const ox = 20 + (i % 2) * 250;
            const oy = Math.floor(i / 2) * 250 - 10;
            const pts = icon(t, ox).map((p) => [p[0], p[1] + oy] as Pt);
            return (
              <g key={i} opacity={ease(f, L(0, 0.35 + i * 0.12), 12)}>
                <Poly pts={pts} color={c} fill={c} fillOpacity={0.2} width={8} progress={1} />
              </g>
            );
          })}
        </svg>
      </div>
      <SignOff start={L(2, 0.1)} text="Happy triangle hunting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause(3, PROMPT9, true, '9 dots · 3 rows of 3'),
  'sol1-square': Sol1Square,
  'sol1-tilted': Sol1Tilted,
  'sol1-more': Sol1More,
  sol2: Sol2,
  'sol2-center': Sol2Center,
  traps: Traps,
  variant: VariantPromptFade,
  try2: Pause(4, 'How many right triangles with 2 equal sides have all 3 corners on these dots?', false, '12 dots · 3 rows of 4'),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 3x3 dots with one small right isosceles triangle, no count.
const TGRID = makeGrid(90, 110, 215);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['9 dots:', <span style={{ color: C.red, fontSize: 84, whiteSpace: 'nowrap' }}>how many?</span>]}>
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Poly pts={[[0, 0], [1, 0], [0, 1]].map((p) => TGRID(p as Pt))} color={SMALL} fill={SMALL} fillOpacity={0.25} width={11} progress={1} />
      <path d={`M ${90 + 34} ${110} L ${90 + 34} ${110 + 34} L ${90} ${110 + 34}`} fill="none" stroke={C.ink} strokeWidth={7} />
      <line x1={90 + 107} y1={110 - 18} x2={90 + 107} y2={110 + 18} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      <line x1={90 - 18} y1={110 + 107} x2={90 + 18} y2={110 + 107} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
      <Dots cols={3} rows={3} at={TGRID} r={19} />
      <text x={412} y={292} textAnchor="middle" fontFamily={NUNITO} fontWeight={900} fontSize={230} fill={C.violet}>
        ?
      </text>
    </svg>
  </ThumbFrame>
);
