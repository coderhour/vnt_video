import { Audio, Sequence, interpolateColors, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage, type Pt } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-paths-never-meet';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const ANN = C.violet; // Ann = purple, Bo = orange, fixed for the whole video
const BO = '#ff9f1c';

// ---------- grids and paths (maths coordinates, y up; see brief.md and verify.py) ----------
type G = { ox: number; oy: number; u: number; n: number };
type XY = [number, number];
const G5: G = { ox: 260, oy: 780, u: 130, n: 5 };
const G4: G = { ox: 260, oy: 780, u: 170, n: 4 };
const P = (g: G, x: number, y: number): Pt => [g.ox + g.u * x, g.oy - g.u * y];
const walk = (s: XY, m: string): XY[] => {
  const out: XY[] = [s];
  for (const ch of m) {
    const [x, y] = out[out.length - 1];
    out.push(ch === 'R' ? [x + 1, y] : [x, y + 1]);
  }
  return out;
};
const GOOD_A = walk([0, 1], 'URURUR'), GOOD_B = walk([1, 0], 'RURURU');
const MEET_A = walk([0, 1], 'URRUUR'), MEET_B = walk([1, 0], 'RUURRU');
const CROSS_A = walk([0, 1], 'URRRRU'), CROSS_B = walk([1, 0], 'RUUUUR');
const TWICE_A = walk([0, 1], 'URRURU'), TWICE_B = walk([1, 0], 'RUURUR');
const V_A = walk([0, 1], 'URUR'), V_B = walk([1, 0], 'RURU'); // variant, no shared dot
const VC_A = walk([0, 1], 'URRR'), VC_B = walk([1, 0], 'RUUU'); // variant crossed

const lerp = (p: Pt, q: Pt, t: number): Pt => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
const pulse = (f: number, a: number, b: number) => ease(f, a, 8) * (1 - ease(f, b, 8));

// ---------- drawing helpers ----------
const Lbl: React.FC<{ p: Pt; text: string; color?: string; size?: number; o?: number }> = ({ p, text, color = C.ink, size = 40, o = 1 }) =>
  o <= 0 ? null : (
    <text x={p[0]} y={p[1]} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" paintOrder="stroke" stroke={C.bg} strokeWidth={9} strokeLinejoin="round">
      {text}
    </text>
  );

const Tag: React.FC<{ p: Pt; text: string; bg: string; size?: number; o?: number }> = ({ p, text, bg, size = 34, o = 1 }) => {
  if (o <= 0) return null;
  const w = text.length * size * 0.56 + 36;
  const h = size * 1.15 + 18;
  return (
    <g transform={`translate(${p[0]} ${p[1]})`} opacity={o}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.4} fill={bg} />
      <text x={0} y={0} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central">{text}</text>
    </g>
  );
};

const Ring: React.FC<{ p: Pt; t: number; color: string }> = ({ p, t, color }) =>
  t <= 0 || t >= 1 ? null : <circle cx={p[0]} cy={p[1]} r={26 + 36 * t} fill="none" stroke={color} strokeWidth={8} opacity={1 - t} />;

const Halo: React.FC<{ p: Pt; color: string; o?: number; r?: number; w?: number }> = ({ p, color, o = 1, r = 30, w = 8 }) =>
  o <= 0 ? null : <circle cx={p[0]} cy={p[1]} r={r} fill="none" stroke={color} strokeWidth={w} opacity={o} />;

/** Dot grid with axis numbers. */
const Grid: React.FC<{ g?: G; lit?: XY[]; litColor?: string; axis?: boolean; o?: number }> = ({ g = G5, lit = [], litColor = C.green, axis = true, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: g.n }).flatMap((_, x) =>
      Array.from({ length: g.n }).map((__, y) => {
        const [px, py] = P(g, x, y);
        const on = lit.some((l) => l[0] === x && l[1] === y);
        return <circle key={`${x}-${y}`} cx={px} cy={py} r={on ? 17 : 10} fill={on ? litColor : '#b9bfcd'} />;
      }),
    )}
    {axis &&
      Array.from({ length: g.n }).map((_, i) => (
        <g key={i}>
          <Lbl p={P(g, i, 0).map((v, k) => (k === 1 ? v + 52 : v)) as Pt} text={`${i}`} color={C.muted} size={36} />
          <Lbl p={P(g, 0, i).map((v, k) => (k === 0 ? v - 42 : v)) as Pt} text={`${i}`} color={C.muted} size={36} />
        </g>
      ))}
  </g>
);

/** A polyline path along grid lines, drawn up to progress p. */
const Route: React.FC<{ g?: G; pts: XY[]; color: string; w?: number; p?: number; o?: number; from?: number; to?: number }> = ({ g = G5, pts, color, w = 14, p = 1, o = 1, from = 0, to }) => {
  if (p <= 0 || o <= 0) return null;
  const sl = pts.slice(from, (to ?? pts.length - 1) + 1);
  const d = sl.map((q, i) => `${i ? 'L' : 'M'} ${P(g, q[0], q[1]).join(' ')}`).join(' ');
  return <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - p} />;
};

/** Start and finish dots with name tags. swap (0..1) exchanges the two finish tags (crossed finishes). */
const Ends: React.FC<{ g?: G; as: XY; af: XY; bs: XY; bf: XY; swap?: number; o?: number; labels?: boolean }> = ({ g = G5, as, af, bs, bf, swap = 0, o = 1, labels = true }) => {
  const s = swap > 0.5;
  const fa = s ? BO : ANN, fb = s ? ANN : BO;
  const add = (p: Pt, d: Pt): Pt => [p[0] + d[0], p[1] + d[1]];
  return (
    <g opacity={o}>
      <circle {...cxy(P(g, as[0], as[1]))} r={20} fill={ANN} />
      <circle {...cxy(P(g, bs[0], bs[1]))} r={20} fill={BO} />
      <circle {...cxy(P(g, af[0], af[1]))} r={20} fill={fa} />
      <circle {...cxy(P(g, bf[0], bf[1]))} r={20} fill={fb} />
      {labels && (
        <>
          <Tag p={add(P(g, as[0], as[1]), [-105, 0])} text="Ann" bg={ANN} />
          <Tag p={add(P(g, bs[0], bs[1]), [-62, -46])} text="Bo" bg={BO} />
          <Tag p={add(P(g, af[0], af[1]), [0, -52])} text={s ? 'Bo' : 'Ann'} bg={fa} />
          <Tag p={add(P(g, bf[0], bf[1]), [72, 0])} text={s ? 'Ann' : 'Bo'} bg={fb} />
        </>
      )}
    </g>
  );
};
const cxy = (p: Pt) => ({ cx: p[0], cy: p[1] });

const E5 = { as: [0, 1] as XY, af: [3, 4] as XY, bs: [1, 0] as XY, bf: [4, 3] as XY };
const E4 = { as: [0, 1] as XY, af: [2, 3] as XY, bs: [1, 0] as XY, bf: [3, 2] as XY };

const Token: React.FC<{ g?: G; pts: XY[]; k: number; color: string; letter: string; o?: number }> = ({ g = G5, pts, k, color, letter, o = 1 }) => {
  const i = Math.max(0, Math.min(pts.length - 1, Math.floor(k)));
  const j = Math.min(pts.length - 1, i + 1);
  const t = ease(k - i, 0, 1) > 0 ? Math.max(0, Math.min(1, k - i)) : 0;
  const a = P(g, pts[i][0], pts[i][1]), b = P(g, pts[j][0], pts[j][1]);
  const [x, y] = lerp(a, b, t);
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={27} fill={color} stroke="#fff" strokeWidth={5} />
      <text x={x} y={y} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={32} textAnchor="middle" dominantBaseline="central">{letter}</text>
    </g>
  );
};

// ---------- panel helpers ----------
const Eq: React.FC<{ y: number; tex: string; start: number; x?: number; size?: number; color?: string; out?: number }> = ({ y, tex, start, x = 1000, size = 52, color = C.ink, out }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...s, opacity: o }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Card: React.FC<{ x?: number; y: number; w?: number; start: number; out?: number; border?: string; children: React.ReactNode; size?: number }> = ({ x = 1000, y, w = 880, start, out, border, children, size = 44 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 28px', fontSize: size, fontWeight: 700, lineHeight: 1.3, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', border: border ? `7px solid ${border}` : undefined, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; color: string; out?: number; children: React.ReactNode; size?: number }> = ({ x, y, start, color, out, children, size = 42 }) => {
  const f = useCurrentFrame();
  const s = fadeUp(f, start);
  const o = (s.opacity as number) * (out === undefined ? 1 : 1 - ease(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 10, transform: s.transform, opacity: o }}>
      {children}
    </div>
  );
};

const T = (s: string, size = 44) => <Tex tex={s} size={size} />;
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const CH = ['150', '175', '200', '225', '400'];
const ChoiceRow: React.FC<{ y: number; start: number; hi?: number; hc?: string; hs?: number; x?: number; size?: number }> = ({ y, start, hi, hc = C.red, hs = 0, x = 1000, size = 42 }) => {
  const f = useCurrentFrame();
  const p = hi === undefined ? 0 : ease(f, hs, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 880, display: 'flex', gap: 10 }}>
      {CH.map((c, i) => {
        const on = i === hi ? p : 0;
        return (
          <div key={i} style={{ ...fadeUp(f, start + i * 6, 10), background: on > 0 ? hc : C.card, color: on > 0 ? '#fff' : C.ink, borderRadius: 18, padding: '6px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.7, fontSize: size * 0.7, marginRight: 8 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

const QUESTION = (
  <>
    Ann walks from {T('(0,1)', 38)} to {T('(3,4)', 38)} and Bo walks from {T('(1,0)', 38)} to {T('(4,3)', 38)}. Each step moves 1 unit right or 1 unit up. In how many ways can they choose their two paths so that the paths have <b>no point in common</b>?
  </>
);

// ---------- tables (solution 2) ----------
const step = (prev: number[][], k: number): number[][] => {
  // table k+1 from table k: row a = Ann's x (0..k+1), column index b-1 (Bo's x 1..k+2); blank (0) where a >= b
  const out: number[][] = [];
  for (let a = 0; a <= k + 1; a++) {
    out.push([]);
    for (let b = 1; b <= k + 2; b++) {
      let v = 0;
      if (a < b) for (const da of [0, 1]) for (const db of [0, 1]) v += prev[a - da]?.[b - db - 1] ?? 0;
      out[a].push(v);
    }
  }
  return out;
};
const T1 = [[1, 1], [0, 1]];
const T2 = step(T1, 1);
const T3 = step(T2, 2);

const Tbl: React.FC<{ x: number; y: number; s: number; vals: number[][]; rev?: (a: number, b: number) => number; hl?: [number, number, string][]; sq?: boolean; o?: number; vsize?: number; label?: boolean }> = ({ x, y, s, vals, rev = () => 1, hl = [], sq = false, o = 1, vsize = 48, label = true }) => {
  if (o <= 0) return null;
  const k = vals.length; // rows a = 0..k-1, cols b = 1..k+1
  return (
    <g opacity={o}>
      {label && <Lbl p={[x + (s * (vals[0].length + 1)) / 2, y - 26]} text="Ann's x ↓   Bo's x →" size={32} color={C.muted} />}
      {Array.from({ length: vals[0].length }).map((_, j) => (
        <Lbl key={`c${j}`} p={[x + (j + 1) * s + s / 2, y + s / 2]} text={`${j + 1}`} color={BO} size={vsize} />
      ))}
      {vals.map((row, a) => (
        <g key={a}>
          <Lbl p={[x + s / 2, y + (a + 1) * s + s / 2]} text={`${a}`} color={ANN} size={vsize} />
          {row.map((v, jb) => {
            const b = jb + 1;
            const blank = a >= b;
            const h = hl.find((q) => q[0] === a && q[1] === b);
            const r = blank ? 1 : rev(a, b);
            const cx = x + (jb + 1) * s, cy = y + (a + 1) * s;
            return (
              <g key={jb}>
                <rect x={cx + 3} y={cy + 3} width={s - 6} height={s - 6} rx={12} fill={blank ? '#eceef5' : C.card} stroke={h ? h[2] : blank ? 'none' : C.line} strokeWidth={h ? 7 : 3} opacity={blank ? 0.7 : Math.max(h ? 1 : 0, 1)} />
                {!blank && r > 0 && (
                  <text x={cx + s / 2} y={cy + s / 2} opacity={r} fill={C.ink} fontFamily={NUNITO} fontWeight={900} fontSize={vsize} textAnchor="middle" dominantBaseline="central">
                    {v}{sq ? '²' : ''}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
};

/** First-move mini grid: Ann (0,1) and Bo (1,0) each move once. */
const Mini: React.FC<{ x: number; y: number; ann: XY; bo: XY; ok: boolean; o: number }> = ({ x, y, ann, bo, ok, o }) => {
  if (o <= 0) return null;
  const u = 56;
  const q = (p: XY): Pt => [x + 20 + p[0] * u, y + 20 + (2 - p[1]) * u];
  return (
    <g opacity={o}>
      <rect x={x - 10} y={y - 10} width={160} height={160} rx={22} fill={C.card} stroke={ok ? C.green : C.red} strokeWidth={6} />
      {[0, 1, 2].flatMap((a) => [0, 1, 2].map((b) => <circle key={`${a}${b}`} cx={q([a, b])[0]} cy={q([a, b])[1]} r={5} fill="#b9bfcd" />))}
      <circle {...cxy(q([0, 1]))} r={9} fill="none" stroke={ANN} strokeWidth={4} />
      <circle {...cxy(q([1, 0]))} r={9} fill="none" stroke={BO} strokeWidth={4} />
      <line x1={q([0, 1])[0]} y1={q([0, 1])[1]} x2={q(ann)[0]} y2={q(ann)[1]} stroke={ANN} strokeWidth={8} strokeLinecap="round" />
      <line x1={q([1, 0])[0]} y1={q([1, 0])[1]} x2={q(bo)[0]} y2={q(bo)[1]} stroke={BO} strokeWidth={8} strokeLinecap="round" />
      <circle {...cxy(q(ann))} r={12} fill={ann[0] === bo[0] && ann[1] === bo[1] ? C.red : ANN} />
      <circle {...cxy(q(bo))} r={12} fill={ann[0] === bo[0] && ann[1] === bo[1] ? C.red : BO} />
      <Lbl p={[x + 70, y + 176]} text={ok ? '✓' : '✕'} color={ok ? C.green : C.red} size={48} />
    </g>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const goodP = ease(f, 6, 26);
  const goodO = 1 - ease(f, c(0, 0.55), 8) + ease(f, c(1, 0.1), 8);
  const crossO = 1 - ease(f, c(1, 0.05), 8);
  const pl = pulse(f, c(0, 0.88), c(1, 0.05));
  return (
    <>
      <Chip x={1060} y={330} start={c(0, 0.2)} color={C.green} out={c(0, 0.55)} size={58}>never meet: no shared dot</Chip>
      <Chip x={1060} y={330} start={c(0, 0.62)} color={C.red} out={c(1, 0.05)} size={58}>must meet: they cross</Chip>
      <Chip x={1060} y={330} start={c(1, 0.15)} color={C.green} size={58}>never meet</Chip>
      <Stage>
        <Grid />
        <Route pts={GOOD_A} color={ANN} p={goodP} o={goodO} />
        <Route pts={GOOD_B} color={BO} p={goodP} o={goodO} />
        <Route pts={CROSS_A} color={ANN} p={ease(f, c(0, 0.6), 26)} o={crossO} />
        <Route pts={CROSS_B} color={BO} p={ease(f, c(0, 0.6), 26)} o={crossO} />
        <Halo p={P(G5, 2, 2)} color={C.red} o={pl} r={30 + 10 * pl} />
        <Ends {...E5} swap={f >= c(0, 0.85) && f < c(1, 0.05) ? 1 : 0} />
      </Stage>
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const [a0, a1] = [P(G5, 0, 1), P(G5, 3, 4)];
  const [b0, b1] = [P(G5, 1, 0), P(G5, 4, 3)];
  return (
    <>
      <Card y={90} start={4} size={38}>{QUESTION}</Card>
      <Chip x={1000} y={400} start={c(3, 0.25)} color={C.ink} size={46}>→ right</Chip>
      <Chip x={1250} y={400} start={c(3, 0.55)} color={C.ink} size={46}>↑ up</Chip>
      <ChoiceRow y={520} start={c(5, 0.1)} />
      <Stage>
        <Grid />
        <Route pts={GOOD_A} color={ANN} p={ease(f, c(4, 0.1), 40)} />
        <Route pts={GOOD_B} color={BO} p={ease(f, c(4, 0.1), 40)} />
        <Ends {...E5} />
        <Ring p={a0} t={(f - c(1, 0.4)) / 22} color={ANN} />
        <Ring p={a1} t={(f - c(1, 0.6)) / 22} color={ANN} />
        <Ring p={b0} t={(f - c(2, 0.3)) / 22} color={BO} />
        <Ring p={b1} t={(f - c(2, 0.5)) / 22} color={BO} />
      </Stage>
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const goodO = 1 - ease(f, c(0, 0.5), 8);
  const checkO = ease(f, c(0, 0.3), 8) * goodO;
  const meetP = ease(f, c(0, 0.52), 22);
  const ringO = ease(f, c(0, 0.82), 8);
  const inset = ease(f, c(1, 0.3), 12);
  return (
    <>
      <Card y={110} start={4} border={C.green} size={46}>No shared dot: paths may not meet.</Card>
      <Card y={270} start={c(1, 0.3)} size={42}>Two lines can only cross at a dot.</Card>
      <Stage>
        <Grid />
        <Route pts={GOOD_A} color={ANN} p={ease(f, c(0, 0.05), 24)} o={goodO} />
        <Route pts={GOOD_B} color={BO} p={ease(f, c(0, 0.05), 24)} o={goodO} />
        <Route pts={MEET_A} color={ANN} p={meetP} />
        <Route pts={MEET_B} color={BO} p={meetP} />
        <Ends {...E5} />
        <Lbl p={[900, 200]} text="✓" color={C.green} size={120} o={checkO} />
        <Halo p={P(G5, 2, 2)} color={C.red} o={ringO} r={34} />
        <Lbl p={[900, 200]} text="✕" color={C.red} size={120} o={ringO} />
        {inset > 0 && (
          <g opacity={inset} transform="translate(1370 560)">
            <circle r={150} fill={C.card} stroke={C.line} strokeWidth={4} />
            <line x1={-100} y1={-60} x2={100} y2={60} stroke={ANN} strokeWidth={14} strokeLinecap="round" />
            <line x1={-100} y1={60} x2={100} y2={-60} stroke={BO} strokeWidth={14} strokeLinecap="round" />
            <circle r={22} fill={C.red} />
            <Lbl p={[0, 105]} text="a dot" color={C.red} size={44} />
          </g>
        )}
      </Stage>
    </>
  );
};

const Pause1: SceneComponent = ({ scene }) => (
  <>
    <Card y={90} start={4} size={44}>How many pairs of paths have <b>no point in common</b>?</Card>
    <Countdown scene={scene} seconds={5} x={1440} y={600} tick={TICK} />
    <Stage>
      <Grid />
      <Ends {...E5} />
    </Stage>
  </>
);

const Tile: React.FC<{ x: number; y: number; start: number; color: string; right: boolean }> = ({ x, y, start, color, right }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 84, height: 84, borderRadius: 18, border: `6px solid ${color}`, background: C.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, ...fadeUp(f, start, 10) }}>
      {right ? '→' : '↑'}
    </div>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const order = [false, true, false, true, false, true];
  return (
    <>
      <Chip x={1000} y={100} start={c(1, 0.1)} color={ANN} size={40}>Ann</Chip>
      <Chip x={1000} y={210} start={c(1, 0.5)} color={BO} size={40}>Bo</Chip>
      {order.map((r, i) => (
        <Tile key={`a${i}`} x={1140 + i * 100} y={90} start={c(1, 0.1) + i * 4} color={ANN} right={r} />
      ))}
      {order.map((r, i) => (
        <Tile key={`b${i}`} x={1140 + i * 100} y={200} start={c(1, 0.5) + i * 4} color={BO} right={!r} />
      ))}
      <Chip x={1000} y={295} start={c(1, 0.8)} color={C.ink} size={40}>3 → and 3 ↑</Chip>
      <Eq y={410} start={c(2, 0.45)} size={52} tex={'\\binom{6}{3}=\\dfrac{6\\cdot5\\cdot4}{3\\cdot2\\cdot1}=20'} />
      <Chip x={1000} y={540} start={c(2, 0.8)} color={ANN} size={40}>Ann: 20</Chip>
      <Chip x={1250} y={540} start={c(2, 0.9)} color={BO} size={40}>Bo: 20</Chip>
      <Eq y={620} start={c(3, 0.35)} size={64} tex={'20\\times20=400\\text{ pairs}'} />
      <Eq y={720} start={c(4, 0.3)} size={48} color={C.muted} tex={'400-(\\text{pairs that meet})=\\ ?'} />
      <Stage>
        <Grid />
        <Route pts={GOOD_A} color={ANN} o={0.45 * ease(f, c(1, 0.1), 10)} p={1} />
        <Route pts={GOOD_B} color={BO} o={0.45 * ease(f, c(1, 0.1), 10)} p={1} />
        <Ends {...E5} />
      </Stage>
    </>
  );
};

const Swap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const draw = ease(f, 4, 28);
  const base = ease(f, c(1, 0.45), 26);
  const s = base * (1 - ease(f, c(3, 0.2), 20));
  const lift = Math.sin(Math.PI * Math.min(1, Math.max(0, s)));
  const tcA = interpolateColors(s, [0, 1], [ANN, BO]);
  const tcB = interpolateColors(s, [0, 1], [BO, ANN]);
  const cut = ease(f, c(1, 0.1), 10) * (1 - ease(f, c(3, 0.05), 8));
  const c22 = P(G5, 2, 2);
  return (
    <>
      <Chip x={1000} y={150} start={c(1, 0.15)} color={C.ink} out={c(3, 0)} size={44}>cut, then trade the tails</Chip>
      <Chip x={1000} y={270} start={c(2, 0.3)} color={ANN} out={c(3, 0)} size={44}>Ann → (4,3)</Chip>
      <Chip x={1000} y={390} start={c(2, 0.55)} color={BO} out={c(3, 0)} size={44}>Bo → (3,4)</Chip>
      <Chip x={1000} y={150} start={c(3, 0.1)} color={C.ink} out={c(4, 0)} size={52}>⇄ trade again</Chip>
      <Card y={110} start={c(4, 0.1)} size={44} border={C.red}>a meeting pair</Card>
      <Chip x={1380} y={225} start={c(4, 0.25)} color={C.ink} size={56}>⇄</Chip>
      <Card y={330} start={c(4, 0.3)} size={44} border={C.red}>a crossed pair that meets</Card>
      <Chip x={1000} y={520} start={c(4, 0.65)} color={C.green} size={52}>one to one</Chip>
      <Stage>
        <Grid />
        <g>
          <Route pts={MEET_A} to={3} color={ANN} p={draw} />
          <Route pts={MEET_B} to={3} color={BO} p={draw} />
          <Route pts={MEET_A} from={3} color={tcA} w={14 + 8 * lift} p={draw} />
          <Route pts={MEET_B} from={3} color={tcB} w={14 + 8 * lift} p={draw} />
        </g>
        {cut > 0 && (
          <g opacity={cut}>
            <line x1={c22[0] - 55} y1={c22[1] - 55} x2={c22[0] + 55} y2={c22[1] + 55} stroke={C.ink} strokeWidth={7} strokeDasharray="12 9" />
            <Tag p={[c22[0] + 105, c22[1] + 70]} text="cut" bg={C.ink} size={32} />
          </g>
        )}
        <Ends {...E5} swap={s} />
        <Halo p={c22} color={C.red} o={ease(f, c(0, 0.45), 8)} r={34} />
        <Tag p={[c22[0] + 120, c22[1] + (f < c(1, 0.1) ? 70 : 130)]} text="first shared dot" bg={C.red} size={30} o={ease(f, c(0, 0.5), 8) * 1} />
      </Stage>
    </>
  );
};

const rowLine = (r: number): [XY, XY] => {
  const lo = Math.max(0, r - 4), hi = Math.min(4, r);
  return [[lo, r - lo], [hi, r - hi]];
};
const GAPS = [1, 2, 1, 0, -1, -2, -1];

const Must: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const kf =
    ease(f, c(0, 0.7), 14) + ease(f, c(1, 0.3), 40) - 2 * ease(f, c(2, 0), 14) + 6 * ease(f, c(2, 0.5), 30) - 6 * ease(f, c(4, 0), 12) + 3 * ease(f, c(4, 0.2), 60);
  const tokO = 1;
  const kk = Math.min(6, Math.max(0, kf));
  const strip = ease(f, c(4, 0.1), 10);
  return (
    <>
      <Card y={110} start={c(1, 0.4)} out={c(2, 0)} size={44}>
        same row each step: {T('x+y=1,2,\\ldots,7', 44)}
      </Card>
      <Card y={110} start={c(2, 0.05)} out={c(3, 0)} size={44}>
        gap = Bo's <i>x</i> − Ann's <i>x</i>
      </Card>
      <Chip x={1000} y={250} start={c(2, 0.12)} color={C.green} out={c(3, 0)} size={52}>start: gap +1</Chip>
      <Chip x={1000} y={370} start={c(2, 0.62)} color={C.red} out={c(3, 0)} size={52}>finish: gap −1</Chip>
      <Card y={110} w={420} start={c(3, 0.15)} out={c(4, 0)} border={C.green} size={40}>
        same move: gap stays
        <div style={{ marginTop: 6 }}>→ → or ↑ ↑</div>
      </Card>
      <Card x={1460} y={110} w={420} start={c(3, 0.55)} out={c(4, 0)} border={ANN} size={40}>
        different moves: gap ± 1
        <div style={{ marginTop: 6 }}>→ ↑</div>
      </Card>
      {GAPS.map((gp, i) => {
        const lit = kk >= i - 0.05 ? strip : 0;
        const zero = gp === 0;
        return (
          <div key={i} style={{ position: 'absolute', left: 1000 + i * 124, top: 300, width: 108, height: 108, borderRadius: 20, background: lit > 0 ? (zero ? C.red : C.card) : 'transparent', color: zero && lit > 0 ? '#fff' : C.ink, border: `4px solid ${lit > 0 ? (zero ? C.red : C.line) : 'transparent'}`, fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: lit }}>
            {gp < 0 ? `−${-gp}` : gp}
          </div>
        );
      })}
      <Chip x={1000} y={440} start={c(4, 0.15)} color={C.ink} size={44}>gap, row by row</Chip>
      <Chip x={1000} y={560} start={c(4, 0.75)} color={C.red} size={52}>gap 0 = same dot</Chip>
      <Stage>
        <Grid />
        {[1, 2, 3, 4, 5, 6, 7].map((r, i) => {
          const [a, b] = rowLine(r);
          const pa = P(G5, a[0], a[1]), pb = P(G5, b[0], b[1]);
          return <line key={r} x1={pa[0] - 28} y1={pa[1] - 28} x2={pb[0] + 28} y2={pb[1] + 28} stroke={C.muted} strokeWidth={4} strokeDasharray="12 10" opacity={0.7 * ease(f, c(1, 0.12) + i * 5, 10)} />;
        })}
        <Route pts={CROSS_A} color={ANN} p={ease(f, 4, 24)} o={0.8} />
        <Route pts={CROSS_B} color={BO} p={ease(f, 4, 24)} o={0.8} />
        <Ends {...E5} swap={1} labels={false} />
        <Token pts={CROSS_A} k={kk} color={ANN} letter="A" o={tokO} />
        <Token pts={CROSS_B} k={kk} color={BO} letter="B" o={tokO} />
        <Halo p={P(G5, 2, 2)} color={C.red} o={f >= c(4, 0.7) ? 1 : 0} r={40} />
      </Stage>
    </>
  );
};

const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const aO = f < c(1, 0) ? 0.7 : f < c(2, 0) ? 1 : f < c(3, 0) ? 0.3 : 1;
  const bO = f < c(1, 0) ? 0.7 : f < c(2, 0) ? 0.3 : 1;
  return (
    <>
      <Card y={90} start={c(0, 0.2)} size={46}>meeting pairs = crossed pairs</Card>
      <Chip x={1000} y={185} start={c(1, 0.2)} color={ANN} size={42}>(0,1) → (4,3): 4 → and 2 ↑</Chip>
      <Eq y={275} start={c(1, 0.6)} size={52} tex={'\\binom{6}{2}=\\dfrac{6\\cdot5}{2}=15'} />
      <Chip x={1000} y={430} start={c(2, 0.2)} color={BO} size={42}>(1,0) → (3,4): 2 → and 4 ↑</Chip>
      <Eq y={520} start={c(2, 0.6)} size={52} tex={'\\binom{6}{2}=15'} />
      <Eq y={625} start={c(3, 0.3)} size={64} tex={'15\\times15=225'} />
      <Chip x={1480} y={635} start={c(3, 0.6)} color={C.red} size={44}>pairs meet</Chip>
      <Eq y={720} start={c(4, 0.45)} size={64} color={C.green} tex={'400-225=175'} />
      <Chip x={1560} y={715} start={c(4, 0.62)} color={C.green} size={64}>B · 175</Chip>
      <Chime start={c(4, 0.9)} />
      <Stage>
        <Grid />
        <Route pts={CROSS_A} color={ANN} p={ease(f, 4, 24)} o={aO} />
        <Route pts={CROSS_B} color={BO} p={ease(f, 4, 24)} o={bO} />
        <Ends {...E5} swap={1} />
      </Stage>
    </>
  );
};

const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const minis: { ann: XY; bo: XY; ok: boolean }[] = [
    { ann: [0, 2], bo: [1, 1], ok: true },
    { ann: [0, 2], bo: [2, 0], ok: true },
    { ann: [1, 1], bo: [2, 0], ok: true },
    { ann: [1, 1], bo: [1, 1], ok: false },
  ];
  const minO = ease(f, c(1, 0.1), 10) * (1 - ease(f, c(2, 0.1), 10));
  const t1O = ease(f, c(2, 0.15), 12) * (1 - ease(f, c(5, 0), 12));
  const t2In = ease(f, c(3, 0.2), 12) * (1 - ease(f, c(6, 0), 12));
  const mv = ease(f, c(5, 0), 18);
  const t2x = 1380 + (1000 - 1380) * mv, t2s = 100 + (80 - 100) * mv;
  const t3In = ease(f, c(5, 0.1), 12);
  const t3mv = ease(f, c(6, 0), 18);
  const t3x = 1380 + (1100 - 1380) * t3mv;
  const stagger = (start: number, n: number) => (a: number, b: number) => ease(f, start + (a * n + b) * 4, 8);
  const hl1: [number, number, string][] = f >= c(4, 0.15) && f < c(5, 0) ? [[1, 2, C.amber], [0, 2, C.amber], [0, 1, C.amber]] : [];
  const hlT2: [number, number, string][] = f >= c(4, 0.1) && f < c(5, 0) ? [[1, 2, C.green]] : [];
  const hlT3: [number, number, string][] = f >= c(5, 0.1) && f < c(6, 0) ? [[1, 3, C.green]] : [];
  const hl2: [number, number, string][] = f >= c(5, 0.3) && f < c(6, 0) ? [[1, 2, C.amber], [1, 3, C.amber], [0, 2, C.amber], [0, 3, C.amber]] : [];
  const lit: XY[] = f >= c(6, 0.2) ? [[0, 4], [1, 3], [2, 2], [3, 1], [4, 0]] : [];
  return (
    <>
      <Chip x={1000} y={90} start={c(0, 0.3)} color={C.ink} out={c(1, 0.1)} size={44}>one step at a time, both together</Chip>
      <Eq y={580} start={c(3, 0.2)} out={c(4, 0)} size={48} color={C.muted} tex={'\\text{each }x:\\ \\text{same or }+1'} />
      <Eq y={640} start={c(3, 0.4)} out={c(4, 0)} size={48} tex={'\\text{box}=\\text{itself}+\\text{left}'} />
      <Eq y={700} start={c(3, 0.5)} out={c(4, 0)} size={48} tex={'+\\text{above}+\\text{above-left}'} />
      <Eq y={700} start={c(4, 0.3)} out={c(5, 0)} size={64} tex={'1+1+1=3'} />
      <Eq y={700} start={c(5, 0.45)} out={c(6, 0)} size={64} tex={'3+2+2+1=8'} />
      <Stage>
        <Grid lit={lit} />
        <Token pts={[[0, 1]]} k={0} color={ANN} letter="A" />
        <Token pts={[[1, 0]]} k={0} color={BO} letter="B" />
        <Halo p={P(G5, 1, 1)} color={C.red} o={ease(f, c(1, 0.55), 8) * (1 - ease(f, c(2, 0.5), 8))} r={32} />
        {minis.map((m, i) => (
          <Mini key={i} x={1010 + i * 215} y={140} ann={m.ann} bo={m.bo} ok={m.ok} o={minO * ease(f, c(1, 0.1) + i * 14, 10)} />
        ))}
        <Tbl x={1000} y={150} s={100} vals={T1} o={t1O} rev={stagger(c(2, 0.2), 2)} hl={hl1} />
        <Tbl x={t2x} y={150} s={t2s} vals={T2} o={t2In} hl={[...hlT2, ...hl2]} rev={(a, b) => ease(f, c(4, 0.55) + (a * 3 + b) * 4, 8)} vsize={t2s > 90 ? 48 : 46} label={mv < 0.5} />
        {t3In > 0 && <Tbl x={t3x} y={150} s={100} vals={T3} o={t3In} hl={hlT3} rev={(a, b) => ease(f, c(5, 0.6) + (a * 4 + b) * 3, 8)} />}
      </Stage>
    </>
  );
};

const Fold: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const fold = ease(f, c(0, 0.35), 40);
  const a1 = lerp(P(G5, 3, 4), P(G5, 0, 1), fold);
  const b1 = lerp(P(G5, 4, 3), P(G5, 1, 0), fold);
  const tm = ease(f, c(2, 0), 18);
  const tx = 1100 + (975 - 1100) * ease(f, c(3, 0), 20);
  const ts = 100 + (80 - 100) * ease(f, c(3, 0), 20);
  const sums = ['1+9+9+1=20', '36+64+9=109', '36+9=45', '1'];
  const sumStart = [0.05, 0.25, 0.45, 0.6];
  return (
    <>
      <Chip x={1000} y={110} start={c(0, 0.5)} color={ANN} out={c(1, 0)} size={40}>lands on Ann's start</Chip>
      <Chip x={1000} y={210} start={c(0, 0.7)} color={BO} out={c(1, 0)} size={40}>lands on Bo's start</Chip>
      <Chip x={1000} y={110} start={c(1, 0.3)} color={C.green} out={c(2, 0)} size={48}>8 ways in</Chip>
      <Chip x={1000} y={230} start={c(1, 0.6)} color={C.green} out={c(2, 0)} size={48}>8 ways out</Chip>
      <Eq y={700} start={c(2, 0.2)} out={c(3, 0)} size={64} tex={'8\\times8=8^2'} />
      {[0, 1, 2, 3].map((i) => (
        <Eq key={i} x={1410} y={150 + (i + 1) * 80 + 14} start={c(3, sumStart[i])} out={c(4, 0)} size={48} tex={sums[i]} />
      ))}
      <Eq y={620} start={c(3, 0.78)} out={c(4, 0)} size={60} color={C.green} tex={'20+109+45+1=175'} />
      <Chime start={c(3, 0.95)} />
      <Card y={110} w={420} start={c(4, 0.1)} border={C.green} size={40}>swap tails: fast</Card>
      <Card x={1460} y={110} w={420} start={c(4, 0.45)} border={ANN} size={40}>table: a check on a small grid</Card>
      <Stage>
        <Grid lit={[[0, 4], [1, 3], [2, 2], [3, 1], [4, 0]]} />
        <line {...{ x1: P(G5, 0, 4)[0], y1: P(G5, 0, 4)[1], x2: P(G5, 4, 0)[0], y2: P(G5, 4, 0)[1] }} stroke={C.red} strokeWidth={7} strokeDasharray="16 10" opacity={ease(f, c(0, 0.1), 12)} />
        <circle {...cxy(P(G5, 0, 1))} r={20} fill={ANN} />
        <circle {...cxy(P(G5, 1, 0))} r={20} fill={BO} />
        <circle {...cxy(a1)} r={20} fill={ANN} opacity={1} />
        <circle {...cxy(b1)} r={20} fill={BO} opacity={1} />
        <Halo p={P(G5, 1, 3)} color={ANN} o={ease(f, c(1, 0.2), 8)} r={30} />
        <Halo p={P(G5, 3, 1)} color={BO} o={ease(f, c(1, 0.2), 8)} r={30} />
        {tm > 0 && <Tbl x={tx} y={150} s={ts} vals={T3} sq={ease(f, c(2, 0.45), 10) > 0.5} o={tm * (1 - ease(f, c(4, 0), 10))} label={false} />}
      </Stage>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const hi = f < c(1, 0) ? 3 : f < c(2, 0) ? 4 : f < c(3, 0) ? 2 : 0;
  const hs = f < c(1, 0) ? c(0, 0.1) : f < c(2, 0) ? c(1, 0.1) : f < c(3, 0) ? c(2, 0.1) : c(3, 0.1);
  return (
    <>
      <Card y={110} start={c(0, 0.15)} out={c(1, 0)} border={C.red} size={44}>
        <b style={{ color: C.red }}>Choice D</b>
        <div style={{ marginTop: 6 }}>{T('15\\times15=225', 56)}</div>
        <div>pairs that <b>MEET</b></div>
      </Card>
      <Card y={110} start={c(1, 0.15)} out={c(2, 0)} border={C.red} size={44}>
        <b style={{ color: C.red }}>Choice E</b>
        <div style={{ marginTop: 6 }}>{T('20\\times20=400', 56)}</div>
        <div>every pair</div>
      </Card>
      <Card y={110} start={c(2, 0.15)} out={c(3, 0)} border={C.red} size={44}>
        <b style={{ color: C.red }}>Choice C</b>
        <div style={{ marginTop: 6 }}>{T('400\\div2=200', 56)}</div>
        <div>225 of 400 meet: more than half</div>
      </Card>
      <Card y={110} start={c(3, 0.15)} border={C.red} size={44}>
        <b style={{ color: C.red }}>Choice A</b>
        <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 20 }}>
          {T('400-', 56)}
          <span style={{ position: 'relative', color: C.red, fontSize: 56, fontWeight: 900 }}>
            250
            <span style={{ position: 'absolute', left: -6, right: -6, top: '52%', height: 8, background: C.red, borderRadius: 4, transform: 'rotate(-5deg)' }} />
          </span>
          {T('=150', 56)}
        </div>
        <div>only 225 meet</div>
      </Card>
      <ChoiceRow y={520} start={-30} hi={hi} hs={hs} />
      <Stage>
        <Grid />
        <Route pts={MEET_A} color={ANN} p={ease(f, c(0, 0.2), 20)} o={f < c(1, 0) ? 1 : 0.25} />
        <Route pts={MEET_B} color={BO} p={ease(f, c(0, 0.2), 20)} o={f < c(1, 0) ? 1 : 0.25} />
        <Ends {...E5} />
        <Halo p={P(G5, 2, 2)} color={C.red} o={f < c(1, 0) ? ease(f, c(0, 0.5), 8) : 0} r={34} />
      </Stage>
    </>
  );
};

const VQ = (
  <>
    New grid: Ann from {T('(0,1)', 40)} to {T('(2,3)', 40)}, Bo from {T('(1,0)', 40)} to {T('(3,2)', 40)}. How many pairs of paths have <b>no point in common</b>?
  </>
);

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card y={110} start={4} border={ANN} size={40}>{VQ}</Card>
    <Stage>
      <Grid g={G4} />
      <Ends g={G4} {...E4} />
    </Stage>
  </>
);

const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Card y={110} start={4} border={ANN} size={40}>{VQ}</Card>
    <Countdown scene={scene} seconds={5} x={1440} y={600} tick={TICK} />
    <Stage>
      <Grid g={G4} />
      <Ends g={G4} {...E4} />
    </Stage>
  </>
);

const VarSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const goodO = f < c(1, 0.05) ? 1 : 0;
  const crossO = f >= c(1, 0.05) ? 1 : 0;
  const rev = (a: number, b: number) => ease(f, c(4, 0.35) + (a * 3 + b) * 4, 8);
  return (
    <>
      <Chip x={1000} y={100} start={c(0, 0.2)} color={C.ink} out={c(1, 0)} size={44}>2 → and 2 ↑</Chip>
      <Eq y={190} start={c(0, 0.3)} out={c(1, 0)} size={56} tex={'\\binom{4}{2}=6'} />
      <Eq y={290} start={c(0, 0.65)} out={c(4, 0)} size={56} tex={'6\\times6=36'} />
      <Chip x={1000} y={400} start={c(1, 0.2)} color={ANN} out={c(4, 0)} size={42}>(0,1) → (3,2): 3 → and 1 ↑</Chip>
      <Chip x={1000} y={480} start={c(1, 0.6)} color={BO} out={c(4, 0)} size={42}>(1,0) → (2,3): 1 → and 3 ↑</Chip>
      <Eq y={560} start={c(2, 0.3)} out={c(4, 0)} size={52} tex={'\\binom{4}{1}=4\\text{ each}'} />
      <Eq y={640} start={c(2, 0.7)} out={c(4, 0)} size={56} color={C.red} tex={'4\\times4=16\\text{ pairs meet}'} />
      <Eq y={740} start={c(3, 0.5)} size={64} color={C.green} tex={'36-16=20'} />
      <Chime start={c(3, 0.9)} />
      <Eq y={604} x={1000} start={c(4, 0.1)} size={52} tex={'1+4+1+9+4+1=20'} />
      <Stage>
        <Grid g={G4} />
        <Route g={G4} pts={V_A} color={ANN} p={ease(f, 4, 22)} o={goodO * (f < c(0, 1) ? 1 : 0.45)} />
        <Route g={G4} pts={V_B} color={BO} p={ease(f, 4, 22)} o={goodO * (f < c(0, 1) ? 1 : 0.45)} />
        <Route g={G4} pts={VC_A} color={ANN} p={ease(f, c(1, 0.1), 20)} o={crossO} />
        <Route g={G4} pts={VC_B} color={BO} p={ease(f, c(1, 0.1), 20)} o={crossO} />
        <Ends g={G4} {...E4} swap={crossO} />
        <Halo p={P(G4, 2, 2)} color={C.red} o={f >= c(2, 0.8) ? 1 : 0} r={34} />
        {f >= c(4, 0) && <Tbl x={1000} y={130} s={110} vals={T2} sq o={ease(f, c(4, 0), 10)} rev={rev} vsize={50} label={false} />}
      </Stage>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c = (i: number, t = 0) => at(scene, i, t);
  const osc = ease(f, c(1, 0.1), 20) * (1 - ease(f, c(1, 0.4), 20)) + ease(f, c(1, 0.65), 20);
  const s = Math.min(1, osc);
  return (
    <>
      <Card y={160} start={c(0, 0.2)} border={ANN} size={50}>{T('\\text{all pairs}-\\text{pairs that meet}', 56)}</Card>
      <Chip x={1000} y={420} start={c(1, 0.2)} color={C.ink} size={44}>swap at the first shared dot</Chip>
      <Stage>
        <Grid />
        <Route pts={MEET_A} to={3} color={ANN} />
        <Route pts={MEET_B} to={3} color={BO} />
        <Route pts={MEET_A} from={3} color={interpolateColors(s, [0, 1], [ANN, BO])} />
        <Route pts={MEET_B} from={3} color={interpolateColors(s, [0, 1], [BO, ANN])} />
        <Ends {...E5} swap={s} />
        <Halo p={P(G5, 2, 2)} color={C.red} o={1} r={34} />
      </Stage>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-total': Total,
  'sol1-swap': Swap,
  'sol1-must': Must,
  'sol1-count': Count,
  'sol2-table': Table,
  'sol2-fold': Fold,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-sol': VarSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): hook "Think it's 225?" + the dot grid with the no-shared-dot pair. No 175, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap', fontSize: 84 }}>Paths Can’t</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap', fontSize: 84 }}>Cross</span>]}>
    <svg viewBox="150 170 700 700" style={{ width: '100%', height: '100%' }}>
      <Grid axis={false} />
      <Route pts={GOOD_A} color={ANN} w={28} />
      <Route pts={GOOD_B} color={BO} w={28} />
      <Ends {...E5} labels={false} />
    </svg>
  </ThumbFrame>
);

export type { Scene };
