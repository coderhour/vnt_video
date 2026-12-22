import { Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, fadeTo, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Dots, Poly, Stage, XMark, type Pt } from '../../lib/grid';
import { Check, Confetti, Mark, Pill, Text } from '../../lib/ui';
import { Tex } from '../../lib/Tex';
import { SignOff } from '../../lib/Brand';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-21-parallelograms-on-16-dots';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

// ---------- coordinates ----------
// Grid dot (x, y), y up: X = 230 + 150x, Y = 760 - 150y. Spot (sx, sy) = midpoint sums: X = 230 + 75sx, Y = 760 - 75sy.
const GP = (x: number, y: number): Pt => [230 + 150 * x, 760 - 150 * y];
const gp = (p: Pt): Pt => GP(p[0], p[1]);
const SP = (sx: number, sy: number): Pt => [230 + 75 * sx, 760 - 75 * sy];
const gpts = (ps: Pt[]) => ps.map(gp);

const RECT: Pt[] = [[0, 0], [2, 0], [2, 1], [0, 1]];
const SLANT: Pt[] = [[0, 1], [3, 2], [3, 3], [0, 2]];
const ABCD: Pt[] = [[0, 0], [3, 1], [3, 3], [0, 2]];
const GOLD = '#e0a000';
const DKRED = '#b91c1c';
const FAMC = [C.amber, C.blue, C.primary, C.violet, '#f97316', '#ec4899', '#0ea5e9'];

// ---------- maths (same as verify.py) ----------
const wid = (s: number, n: number) => Math.min(s, 2 * (n - 1) - s) + 1; // overlap width at midpoint sum s on an n-dot axis
const pairsAt = (sx: number, sy: number, nx: number, ny: number) => {
  const o = wid(sx, nx) * wid(sy, ny) - (sx % 2 === 0 && sy % 2 === 0 ? 1 : 0);
  const seg = o / 2;
  return (seg * (seg - 1)) / 2;
};
const rowSum = (sy: number, nx: number, ny: number) => range(2 * nx - 1).reduce((a, sx) => a + pairsAt(sx, sy, nx, ny), 0);

// ---------- building blocks ----------
const Seg: React.FC<{ a: Pt; b: Pt; color: string; w?: number; p?: number; o?: number; dash?: boolean }> = ({ a, b, color, w = 7, p = 1, o = 1, dash }) =>
  p <= 0 || o <= 0 ? null : (
    <line x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * p} y2={a[1] + (b[1] - a[1]) * p} stroke={color} strokeWidth={w} strokeLinecap="round" opacity={o} strokeDasharray={dash ? '14 16' : undefined} />
  );

const Tick: React.FC<{ at: Pt; dir: Pt; n: number; color: string; o: number }> = ({ at: m, dir, n, color, o }) => {
  const L = Math.hypot(dir[0], dir[1]);
  const u: Pt = [dir[0] / L, dir[1] / L];
  const v: Pt = [-u[1], u[0]];
  return (
    <g opacity={o} stroke={color} strokeWidth={6} strokeLinecap="round">
      {range(n).map((i) => {
        const c: Pt = [m[0] + u[0] * (i - (n - 1) / 2) * 14, m[1] + u[1] * (i - (n - 1) / 2) * 14];
        return <line key={i} x1={c[0] - v[0] * 16} y1={c[1] - v[1] * 16} x2={c[0] + v[0] * 16} y2={c[1] + v[1] * 16} />;
      })}
    </g>
  );
};

const Axes: React.FC<{ nx: number; ny: number; o: number }> = ({ nx, ny, o }) => (
  <g opacity={o} fontSize={44} fontWeight={800} fill={C.muted} textAnchor="middle" fontFamily="inherit">
    {range(nx).map((x) => <text key={`x${x}`} x={GP(x, 0)[0]} y={GP(0, 0)[1] + 66}>{x}</text>)}
    {range(ny).map((y) => <text key={`y${y}`} x={175} y={GP(0, y)[1] + 16}>{y}</text>)}
    <text x={GP(nx - 1, 0)[0] + 70} y={GP(0, 0)[1] + 16} fill={C.ink} fontStyle="italic">x</text>
    <text x={230} y={GP(0, ny - 1)[1] - 60} fill={C.ink} fontStyle="italic">y</text>
  </g>
);

const Letters: React.FC<{ o: number }> = ({ o }) => (
  <g opacity={o} fontSize={50} fontWeight={900} fill={C.ink} textAnchor="middle">
    <text x={185} y={795}>A</text>
    <text x={730} y={635}>B</text>
    <text x={730} y={325}>C</text>
    <text x={185} y={465}>D</text>
  </g>
);

const TexAt: React.FC<{ x: number; y: number; tex: string; size?: number; color?: string; style?: React.CSSProperties }> = ({ x, y, tex, size = 72, color = C.ink, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', ...style }}>
    <Tex tex={tex} size={size} color={color} />
  </div>
);

const Dot: React.FC<{ at: Pt; r?: number; color: string; o?: number }> = ({ at: p, r = 16, color, o = 1 }) => <circle cx={p[0]} cy={p[1]} r={r} fill={color} opacity={o} />;

const box = (x0: number, y0: number, x1: number, y1: number, pad = 0.25): Pt[] => gpts([[x0 - pad, y0 - pad], [x1 + pad, y0 - pad], [x1 + pad, y1 + pad], [x0 - pad, y1 + pad]]);

// ---------- pairs board ----------
const BX = 1010; // board centre of column sx = 0
const BY = 720; // board centre of row sy = 0 (rows go up)
const bpt = (bx: number, sx: number, sy: number): Pt => [bx + 90 * sx, BY - 90 * sy];
const heat = (v: number) => 0.14 + 0.78 * Math.min(1, Math.log(1 + v) / Math.log(29));

const Board: React.FC<{
  bx: number; ndx: number; rowAt: (sy: number) => number; showAt?: number;
  fillFor?: (sx: number, sy: number, v: number) => { c: string; a: number } | null;
  ring?: (sx: number, sy: number) => number;
}> = ({ bx, ndx, rowAt, showAt = 0, fillFor, ring }) => {
  const f = useCurrentFrame();
  const ncol = 2 * ndx - 1;
  return (
    <g>
      {range(7).flatMap((sy) =>
        range(ncol).map((sx) => {
          const [cx, cy] = bpt(bx, sx, sy);
          const v = pairsAt(sx, sy, ndx, 4);
          const o = ease(f, rowAt(sy) + sx * 2, 8);
          const shell = ease(f, showAt, 10);
          const fl = fillFor ? fillFor(sx, sy, v) : v > 0 ? { c: C.violet, a: heat(v) } : null;
          const strong = fl && fl.a > 0.5;
          const r = ring ? ring(sx, sy) : 0;
          return (
            <g key={`${sx}-${sy}`}>
              <rect x={cx - 42} y={cy - 42} width={84} height={84} rx={12} fill={C.card} stroke={C.line} strokeWidth={3} opacity={shell} />
              {fl && <rect x={cx - 42} y={cy - 42} width={84} height={84} rx={12} fill={fl.c} opacity={fl.a * o} />}
              <text x={cx} y={cy + 2} textAnchor="middle" dominantBaseline="middle" fontSize={48} fontWeight={900} fill={strong ? '#fff' : v > 0 ? C.ink : C.muted} opacity={o * (v > 0 ? 1 : 0.5)}>
                {v}
              </text>
              {r > 0 && <rect x={cx - 46} y={cy - 46} width={92} height={92} rx={14} fill="none" stroke={C.red} strokeWidth={8} opacity={r} />}
            </g>
          );
        }),
      )}
    </g>
  );
};

const WidthLabels: React.FC<{ bx: number; ndx: number; startBottom: number; startLeft: number }> = ({ bx, ndx, startBottom, startLeft }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(2 * ndx - 1).map((sx) => (
        <Text key={`b${sx}`} x={bpt(bx, sx, 0)[0]} y={778} w={80} size={46} weight={900} color={C.violet} align="center" style={fadeUp(f, startBottom + sx * 5, 10)}>{wid(sx, ndx)}</Text>
      ))}
      {range(7).map((sy) => (
        <Text key={`l${sy}`} x={bx - 112} y={bpt(bx, 0, sy)[1] - 30} w={60} size={46} weight={900} color={C.violet} align="center" style={fadeUp(f, startLeft + sy * 5, 10)}>{wid(sy, 4)}</Text>
      ))}
    </>
  );
};

const Dots4: React.FC<{ start?: number; cols?: number }> = ({ start, cols = 4 }) => <Dots cols={cols} rows={4} at={gp} r={11} start={start} />;

const SpotDots: React.FC<{ o: number }> = ({ o }) => (
  <g opacity={o}>
    {range(7).flatMap((sy) => range(7).filter((sx) => !(sx % 2 === 0 && sy % 2 === 0)).map((sx) => { const p = SP(sx, sy); return <circle key={`${sx}-${sy}`} cx={p[0]} cy={p[1]} r={5} fill={C.violet} opacity={0.6} />; }))}
  </g>
);

const Badge: React.FC<{ x: number; y: number; label: string; start: number; chimeAt: number }> = ({ x, y, label, start, chimeAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = pop(f, start, fps);
  return (
    <>
      <Sequence from={chimeAt} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
      {s > 0 && (
        <div style={{ position: 'absolute', left: x - 130, top: y - 60, width: 260, height: 120, borderRadius: 40, background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)', whiteSpace: 'nowrap' }}>{label}</div>
      )}
    </>
  );
};

// ---------- scenes ----------

const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Poly pts={gpts(RECT)} color={C.primary} fill={C.primary} width={9} progress={ease(f, 22, 18)} />
        <Poly pts={gpts(SLANT)} color={C.violet} fill={C.violet} width={9} progress={ease(f, at(scene, 0, 0.45), 20)} />
        <Dots4 />
      </Stage>
      <Pill x={940} y={170} color={C.primary} style={{ fontSize: 56, ...fadeUp(f, 30) }}>Upright rectangles</Pill>
      <Text x={940} y={290} w={900} size={250} weight={900} color={C.amber} align="center" style={fadeUp(f, at(scene, 0, 0.6))}>?</Text>
      <Pill x={940} y={640} color={C.violet} style={{ fontSize: 56, ...fadeUp(f, at(scene, 0, 0.45)) }}>Everything else</Pill>
      <Pill x={1130} y={770} color={C.amber} style={{ fontSize: 56, ...fadeUp(f, at(scene, 0, 0.85)) }}>Guess now!</Pill>
    </>
  );
};

const CHOICES = ['144', '152', '158', '168', '176'];

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const start = (i: number) => (i < 3 ? at(scene, 4, 0.08 + i * 0.3) : at(scene, 5, 0.05 + (i - 3) * 0.45));
  return (
    <>
      <div style={{ position: 'absolute', left: 780, top: 110, width: 1060, background: C.card, borderRadius: 32, padding: '36px 46px', fontSize: 46, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 2) }}>
        <Mark on={at(scene, 1, 0.3)}>The 16 points <Tex tex="(x, y)" size={46} /> with <Tex tex="x, y \in \{0, 1, 2, 3\}" size={46} /> are marked.</Mark>{' '}
        <Mark on={at(scene, 2, 0.2)}>How many parallelograms have all four corners among these points?</Mark>
      </div>
      <Pill x={780} y={500} color={C.violet} style={{ fontSize: 40, ...fadeUp(f, at(scene, 3, 0.15)) }}>rectangles &amp; squares count · area &gt; 0</Pill>
      <div style={{ position: 'absolute', left: 780, top: 640, display: 'flex', gap: 22 }}>
        {CHOICES.map((c, i) => (
          <div key={i} style={{ ...fadeUp(f, start(i), 10), background: C.card, borderRadius: 18, padding: '12px 26px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ color: C.muted, fontSize: 34, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        ))}
      </div>
      <Stage>
        <Dots4 />
        <Axes nx={4} ny={4} o={ease(f, 2, 12)} />
      </Stage>
    </>
  );
};

const Mini: React.FC<{ x: number; y: number; kind: 'slant' | 'tilt' | 'flat'; start: number }> = ({ x, y, kind, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const ok = kind !== 'flat';
  const label = kind === 'slant' ? 'Slanted' : kind === 'tilt' ? 'Tilted square' : 'Flat line';
  return (
    <>
      <g opacity={o}>
        {kind === 'slant' && <Poly pts={[[x, y + 90], [x + 100, y + 90], [x + 150, y], [x + 50, y]]} color={C.violet} fill={C.violet} width={7} />}
        {kind === 'tilt' && <Poly pts={[[x + 75, y], [x + 150, y + 45], [x + 75, y + 90], [x, y + 45]]} color={C.primary} fill={C.primary} width={7} />}
        {kind === 'flat' && <Seg a={[x, y + 45]} b={[x + 150, y + 45]} color={C.red} w={7} />}
        {kind === 'flat' && [0, 50, 100, 150].map((d) => <circle key={d} cx={x + d} cy={y + 45} r={11} fill={C.ink} />)}
        {kind !== 'flat' && gpAll(x, y, kind).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={11} fill={C.ink} />)}
      </g>
      <g opacity={ease(f, start + 12, 10)}>
        {ok ? (
          <>
            <circle cx={x + 640} cy={y + 45} r={27} fill={C.primary} />
            <path d={`M ${x + 628} ${y + 46} L ${x + 637} ${y + 55} L ${x + 653} ${y + 37}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : (
          <XMark at={[x + 640, y + 45]} size={46} opacity={1} />
        )}
      </g>
      <text x={x + 200} y={y + 62} fontSize={52} fontWeight={800} fill={ok ? C.ink : C.red} opacity={o}>{label}</text>
    </>
  );
};
const gpAll = (x: number, y: number, kind: 'slant' | 'tilt'): Pt[] =>
  kind === 'slant' ? [[x, y + 90], [x + 100, y + 90], [x + 150, y], [x + 50, y]] : [[x + 75, y], [x + 150, y + 45], [x + 75, y + 90], [x, y + 45]];

const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const corners = ABCD;
  return (
    <>
      <Stage>
        <Poly pts={gpts(ABCD)} color={C.violet} fill={C.violet} width={8} progress={ease(f, at(scene, 0, 0.6), 24)} opacity={fadeTo(f, at(scene, 1, 0.0))} />
        <Dots4 />
        {corners.map((c, i) => (
          <circle key={i} cx={gp(c)[0]} cy={gp(c)[1]} r={28} fill="none" stroke={C.amber} strokeWidth={7} opacity={ease(f, at(scene, 0, 0.2) + i * 8, 10) * fadeTo(f, at(scene, 1, 0.0))} />
        ))}
        <Mini x={850} y={200} kind="slant" start={at(scene, 1, 0.0)} />
        <Mini x={850} y={380} kind="tilt" start={at(scene, 1, 0.3)} />
        <Mini x={850} y={560} kind="flat" start={at(scene, 1, 0.62)} />
      </Stage>
      <Text x={830} y={190} w={1000} size={58} weight={900} style={{ ...fadeUp(f, at(scene, 0, 0.3)), opacity: ease(f, at(scene, 0, 0.3), 14) * fadeTo(f, at(scene, 1, 0)) }}>
        All four corners on the dots
      </Text>
    </>
  );
};

const makePause = (cols: number, prompt: string): SceneComponent => ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Dots4 cols={cols} />
        <Axes nx={cols} ny={4} o={1} />
      </Stage>
      <Text x={455} y={118} w={800} size={46} weight={800} align="center" style={fadeUp(f, 6)}>{prompt}</Text>
      <Countdown scene={scene} seconds={5} x={1400} y={500} tick={TICK} />
    </>
  );
};

const FLICK: Pt[][] = [
  [[0, 0], [2, 0], [3, 1], [1, 1]],
  [[0, 0], [1, 1], [1, 3], [0, 2]],
  [[1, 0], [3, 0], [3, 2], [1, 2]],
  [[0, 1], [1, 0], [2, 1], [1, 2]],
  [[1, 1], [3, 1], [2, 2], [0, 2]],
  [[0, 0], [2, 1], [3, 3], [1, 2]],
];

const Sol1Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1), l2 = at(scene, 2), l3 = at(scene, 3), l4 = at(scene, 4);
  const M = SP(3, 3);
  const [A, B, Cc, D] = gpts(ABCD);
  const mid = (p: Pt, q: Pt): Pt => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const sidesOn = f < l3;
  const redrawn = f >= at(scene, 2, 0.55);
  const sideProg = redrawn ? ease(f, at(scene, 2, 0.55), 24) : ease(f, l1, 30);
  const sideOp = f < l2 ? 1 : redrawn ? 1 : fadeTo(f, l2, 0, 12);
  const flick = Math.floor(f / 22);
  const fo = f < l1 - 4 ? Math.sin((Math.PI * (f % 22)) / 22) * 0.55 : 0;
  const diagO = 1;
  const ex = (i: number) => fadeUp(f, at(scene, 4, i));
  return (
    <>
      <Stage>
        {f < l1 && <Poly pts={gpts(FLICK[flick % FLICK.length])} color={C.violet} fill={C.violet} width={7} opacity={fo} />}
        {sidesOn && <Poly pts={[A, B, Cc, D]} color={C.violet} fill={C.violet} width={8} progress={sideProg} opacity={sideOp * fadeTo(f, l3)} fillOpacity={0.12} />}
        <g opacity={fadeTo(f, l3)}>
          <Seg a={A} b={Cc} color={C.primary} w={f >= l2 ? 10 : 7} p={ease(f, at(scene, 1, 0.35), 20)} />
          <Seg a={B} b={D} color={C.blue} w={f >= l2 ? 10 : 7} p={ease(f, at(scene, 1, 0.5), 20)} />
          <Tick at={mid(A, M)} dir={[Cc[0] - A[0], Cc[1] - A[1]]} n={1} color={C.primary} o={ease(f, at(scene, 1, 0.7), 10)} />
          <Tick at={mid(M, Cc)} dir={[Cc[0] - A[0], Cc[1] - A[1]]} n={1} color={C.primary} o={ease(f, at(scene, 1, 0.7), 10)} />
          <Tick at={mid(B, M)} dir={[D[0] - B[0], D[1] - B[1]]} n={2} color={C.blue} o={ease(f, at(scene, 1, 0.75), 10)} />
          <Tick at={mid(M, D)} dir={[D[0] - B[0], D[1] - B[1]]} n={2} color={C.blue} o={ease(f, at(scene, 1, 0.75), 10)} />
          <Dot at={M} r={diagO * 15} color={GOLD} o={ease(f, at(scene, 1, 0.8), 8)} />
          <Seg a={M} b={[780, 480]} color={GOLD} w={4} p={ease(f, at(scene, 1, 0.82), 14)} />
        </g>
        {f >= l3 && (
          <g>
            <Seg a={gp([0, 1])} b={gp([3, 1])} color={C.red} w={9} p={ease(f, l3, 20)} />
            <Seg a={gp([1, 1])} b={gp([2, 1])} color={DKRED} w={20} p={ease(f, at(scene, 3, 0.2), 14)} o={0.55} />
            <Dot at={SP(3, 2)} r={14} color={GOLD} o={ease(f, at(scene, 3, 0.35), 8)} />
            <XMark at={[790, 610]} size={50} opacity={ease(f, at(scene, 3, 0.55), 10)} />
          </g>
        )}
        <Dots4 />
        {f < l3 && <Letters o={ease(f, l1 + 6, 10)} />}
      </Stage>
      <Text x={790} y={190} w={1050} size={54} weight={900} style={{ ...fadeUp(f, l1 + 10), opacity: ease(f, l1 + 10, 12) * fadeTo(f, l2) }}>Diagonals cut each other in half</Text>
      <Text x={790} y={400} w={500} size={46} weight={800} color={GOLD} style={{ ...fadeUp(f, at(scene, 1, 0.82)), opacity: ease(f, at(scene, 1, 0.82), 12) * fadeTo(f, l3) }}>same midpoint</Text>
      <Text x={790} y={190} w={1050} size={54} weight={900} style={{ ...fadeUp(f, l2 + 6), opacity: ease(f, l2 + 6, 12) * fadeTo(f, l3) }}>2 segments, same midpoint → a parallelogram</Text>
      <Text x={790} y={190} w={1050} size={54} weight={900} color={C.muted} style={{ opacity: ease(f, 6, 12) * fadeTo(f, l1) }}>Drawing them all… forever!</Text>
      <Text x={790} y={190} w={1050} size={54} weight={900} color={C.red} style={{ opacity: ease(f, l3 + 20, 12) * fadeTo(f, l4) }}>Both on one line: flat!</Text>
      {f >= l4 && (
        <div style={{ position: 'absolute', left: 790, top: 150, width: 1000, background: C.card, borderRadius: 32, padding: '30px 44px', height: 440, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...ex(0) }}>
          <div style={{ fontSize: 56, fontWeight: 900, color: C.violet }}>A parallelogram's diagonals =</div>
        </div>
      )}
      <Check x={830} y={290} start={at(scene, 4, 0.1)}>2 segments</Check>
      <Check x={830} y={380} start={at(scene, 4, 0.3)}>the same midpoint</Check>
      <Check x={830} y={470} start={at(scene, 4, 0.55)}>not on one line</Check>
    </>
  );
};

const TWINS: [Pt, Pt][] = [
  [[0, 0], [3, 3]], [[1, 0], [2, 3]], [[2, 0], [1, 3]], [[3, 0], [0, 3]],
  [[0, 1], [3, 2]], [[1, 1], [2, 2]], [[2, 1], [1, 2]], [[3, 1], [0, 2]],
];

const HalfTurn: React.FC<{ c: Pt; o: number }> = ({ c, o }) => (
  <g opacity={o} fill="none" stroke={C.amber} strokeWidth={6} strokeLinecap="round">
    <path d={`M ${c[0] - 70} ${c[1]} a 70 70 0 1 1 140 0`} strokeDasharray="12 12" />
    <path d={`M ${c[0] + 56} ${c[1] - 8} L ${c[0] + 70} ${c[1] + 18} L ${c[0] + 86} ${c[1] - 8}`} />
  </g>
);

const Sol1Center: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const M = SP(3, 3);
  const segT = (i: number) => at(scene, 2, 0.04 + i * 0.09);
  const n = TWINS.filter((_, i) => f >= segT(i)).length;
  return (
    <>
      <Stage>
        <g opacity={fadeTo(f, at(scene, 2, 0), 0.35)}>
          <Seg a={gp(TWINS[0][0])} b={gp(TWINS[0][1])} color={C.violet} w={7} p={ease(f, at(scene, 1, 0.1), 18)} dash />
          <Seg a={gp(TWINS[1][0])} b={gp(TWINS[1][1])} color={C.blue} w={7} p={ease(f, at(scene, 1, 0.62), 18)} dash />
        </g>
        {TWINS.map(([a, b], i) => <Seg key={i} a={gp(a)} b={gp(b)} color={C.violet} w={6} p={ease(f, segT(i), 12)} o={0.8} />)}
        <HalfTurn c={M} o={ease(f, at(scene, 1, 0.3), 14) * fadeTo(f, at(scene, 2, 0))} />
        <Dot at={M} r={17} color={GOLD} o={ease(f, 8, 10)} />
        <circle cx={M[0]} cy={M[1]} r={17 + 22 * ease(f, 8, 40)} fill="none" stroke={GOLD} strokeWidth={5} opacity={0.7 * (1 - ease(f, 8, 40))} />
        <Dots4 />
      </Stage>
      <Text x={790} y={170} w={1000} size={54} weight={900} style={fadeUp(f, 6)}>The center spot</Text>
      <Text x={790} y={270} w={1000} size={50} weight={800} color={C.violet} style={fadeUp(f, at(scene, 1, 0.1))}>every dot has a twin</Text>
      {f >= at(scene, 2, 0) && (
        <Text x={790} y={380} w={1000} size={70} weight={900} color={C.violet} style={fadeUp(f, at(scene, 2, 0.02))}>{n} segments</Text>
      )}
      <TexAt x={790} y={500} tex="16 \div 2 = 8" size={72} style={fadeUp(f, at(scene, 2, 0.75))} />
      <TexAt x={790} y={640} tex="\dfrac{8 \times 7}{2} = 28" size={84} style={fadeUp(f, at(scene, 3, 0.55))} />
    </>
  );
};

const SPIN_C = SP(3, 2);
const SEG6: [Pt, Pt][] = [[[0, 0], [3, 2]], [[1, 0], [2, 2]], [[2, 0], [1, 2]], [[3, 0], [0, 2]], [[0, 1], [3, 1]], [[1, 1], [2, 1]]];
const SEG4: [Pt, Pt][] = [[[0, 0], [2, 2]], [[1, 0], [1, 2]], [[2, 0], [0, 2]], [[0, 1], [2, 1]]];

const Sol1Spin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1, 0.12), l2 = at(scene, 2), l3 = at(scene, 3), l4 = at(scene, 4);
  const rot = 180 * ease(f, l1, 70);
  const glow = ease(f, l1 + 70, 12);
  const part1 = fadeTo(f, l4);
  const sp = SP(2, 2);
  return (
    <>
      <Stage>
        {f < l4 && <Dot at={SPIN_C} r={16} color={GOLD} o={ease(f, 4, 8) * part1} />}
        <g opacity={ease(f, at(scene, 1, 0), 12) * fadeTo(f, l2, 0, 14)}>
          <g transform={`rotate(${rot} ${SPIN_C[0]} ${SPIN_C[1]})`}>
            {range(16).map((i) => { const p = GP(i % 4, Math.floor(i / 4)); return <circle key={i} cx={p[0]} cy={p[1]} r={11} fill={C.violet} opacity={0.65} />; })}
          </g>
        </g>
        {range(12).map((i) => { const p = GP(i % 4, Math.floor(i / 4)); return <circle key={i} cx={p[0]} cy={p[1]} r={27} fill="none" stroke={C.amber} strokeWidth={7} opacity={glow * fadeTo(f, l2 + 40, 0.5) * part1} />; })}
        <g opacity={part1}>
          <Poly pts={box(0, 0, 3, 2)} color={C.amber} width={5} dashed progress={ease(f, at(scene, 2, 0.05), 14)} />
          {SEG6.map(([a, b], i) => <Seg key={i} a={gp(a)} b={gp(b)} color={C.violet} w={6} p={ease(f, at(scene, 2, 0.6 + i * 0.05), 10)} o={0.75} />)}
        </g>
        {f >= l4 && (
          <g>
            <Dot at={sp} r={20} color={GOLD} o={0.0} />
            <circle cx={sp[0]} cy={sp[1]} r={26} fill="none" stroke={GOLD} strokeWidth={7} opacity={ease(f, l4, 10)} />
            <Poly pts={box(0, 0, 2, 2)} color={C.amber} width={5} dashed progress={ease(f, at(scene, 4, 0.08), 14)} />
            {SEG4.map(([a, b], i) => <Seg key={i} a={gp(a)} b={gp(b)} color={C.violet} w={6} p={ease(f, at(scene, 4, 0.5 + i * 0.07), 10)} o={0.75} />)}
          </g>
        )}
        <Dots4 />
        {f >= l4 && <XMark at={gp([1, 1])} size={34} opacity={ease(f, at(scene, 4, 0.22), 8)} />}
      </Stage>
      <Text x={790} y={180} w={1000} size={50} weight={800} color={GOLD} style={{ ...fadeUp(f, 4), opacity: ease(f, 4, 12) * fadeTo(f, l2) }}>Spot (1.5, 1)</Text>
      <TexAt x={790} y={170} tex="4 \times 3 = 12 \text{ dots}" size={66} style={{ ...fadeUp(f, at(scene, 2, 0.12)), opacity: ease(f, at(scene, 2, 0.12), 12) * part1 }} />
      <TexAt x={790} y={300} tex="12 \div 2 = 6 \text{ segments}" size={66} color={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.5)), opacity: ease(f, at(scene, 2, 0.5), 12) * part1 }} />
      <TexAt x={790} y={460} tex="\dfrac{6 \times 5}{2} = 15" size={84} style={{ ...fadeUp(f, at(scene, 3, 0.45)), opacity: ease(f, at(scene, 3, 0.45), 12) * part1 }} />
      <Text x={790} y={150} w={1000} size={46} weight={800} color={GOLD} style={fadeUp(f, l4 + 2)}>This spot is itself a dot</Text>
      <TexAt x={790} y={240} tex="9 - 1 = 8 \text{ dots}" size={66} style={fadeUp(f, at(scene, 4, 0.3))} />
      <TexAt x={790} y={360} tex="8 \div 2 = 4 \text{ segments}" size={66} color={C.violet} style={fadeUp(f, at(scene, 4, 0.55))} />
      <TexAt x={790} y={500} tex="\dfrac{4 \times 3}{2} = 6" size={84} style={fadeUp(f, at(scene, 4, 0.75))} />
    </>
  );
};

const ROW_SUMS = range(7).map((sy) => rowSum(sy, 4, 4));

const Sol1Board: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rowAtFn = (sy: number) => at(scene, 2, 0.02 + (sy <= 3 ? sy * 0.12 : (6 - sy) * 0.12 + 0.55 - (6 - sy) * 0.0 - 0.0)) ;
  return (
    <>
      <Stage>
        <Dots4 />
        <SpotDots o={ease(f, 6, 20)} />
        <Board bx={BX} ndx={4} rowAt={rowAtFn} showAt={at(scene, 0, 0.5)} />
        {range(7).map((sy) => (
          <line key={sy} x1={0} y1={0} x2={0} y2={0} />
        ))}
      </Stage>
      <WidthLabels bx={BX} ndx={4} startBottom={at(scene, 1, 0.08)} startLeft={at(scene, 1, 0.45)} />
      <Text x={100} y={140} w={790} size={48} weight={800} color={C.violet} style={{ ...fadeUp(f, at(scene, 2, 0.0)), lineHeight: 1.15 }}>
        overlap = width × height
        <br />
        (−1 if a dot) ÷ 2 → pairs
      </Text>
            {ROW_SUMS.map((s, sy) => (
        <Text key={sy} x={1700} y={bpt(BX, 0, sy)[1] - 31} w={200} size={52} weight={900} color={C.violet} align="center" style={fadeUp(f, at(scene, 3, 0.1 + (sy / 7) * 0.7), 10)}>{s}</Text>
      ))}
      <Text x={1710} y={775} w={260} size={64} weight={900} color={C.green} align="center" style={fadeUp(f, at(scene, 4, 0.1))}>= 168</Text>
      <Text x={1620} y={850} w={260} size={30} weight={800} color={C.muted} align="center" style={{ opacity: 0 }}>.</Text>
    </>
  );
};

const FLAT: [Pt, Pt, Pt, Pt][] = [
  ...range(4).map((y): [Pt, Pt, Pt, Pt] => [[0, y], [3, y], [1, y], [2, y]]),
  ...range(4).map((x): [Pt, Pt, Pt, Pt] => [[x, 0], [x, 3], [x, 1], [x, 2]]),
  [[0, 0], [3, 3], [1, 1], [2, 2]],
  [[3, 0], [0, 3], [2, 1], [1, 2]],
];
const FLATSPOT: [number, number][] = [[3, 0], [3, 2], [3, 4], [3, 6], [0, 3], [2, 3], [4, 3], [6, 3], [3, 3], [3, 3]];

const Sol1Flat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l3 = at(scene, 3), l4 = at(scene, 4), l5 = at(scene, 5);
  const stepT = (i: number) => at(scene, 2, 0.03 + i * 0.085);
  const k = FLAT.filter((_, i) => f >= stepT(i)).length;
  const ringFn = (sx: number, sy: number) => {
    const idx = FLATSPOT.findIndex(([a, b], i) => a === sx && b === sy && !(sx === 3 && sy === 3 && i === 9));
    if (idx < 0) return 0;
    return ease(f, stepT(idx) + 6, 8);
  };
  const counter = k <= 4 ? `${k}` : k <= 8 ? `4+${k - 4}` : k < 10 ? '4+4+1' : '4+4+2=10';
  const fadeAfter = fadeTo(f, l3, 0.0);
  const choiceHi = ease(f, l5 + 4, 10);
  return (
    <>
      <Stage>
        <Dots4 />
        <Board bx={BX} ndx={4} rowAt={() => -100} showAt={-100} ring={ringFn} />
        <Seg a={gp([0, 1])} b={gp([3, 1])} color={C.red} w={9} p={ease(f, at(scene, 1, 0.1), 20) * fadeTo(f, at(scene, 2, 0))} />
        <Seg a={gp([1, 1])} b={gp([2, 1])} color={DKRED} w={20} p={ease(f, at(scene, 1, 0.3), 14) * fadeTo(f, at(scene, 2, 0))} o={0.55 * fadeTo(f, at(scene, 2, 0))} />
        {FLAT.map(([a, b, c, d], i) => {
          const o = f >= stepT(i) ? (f < stepT(i) + 14 ? 1 : 0.35) : 0;
          const p = ease(f, stepT(i), 10);
          return (
            <g key={i} opacity={o * fadeAfter}>
              <Seg a={gp(a)} b={gp(b)} color={C.red} w={9} p={p} />
              <Seg a={gp(c)} b={gp(d)} color={DKRED} w={20} p={p} o={0.55} />
            </g>
          );
        })}
        <g opacity={ease(f, l3, 12) * fadeTo(f, l4)}>
          <Seg a={gp([0, 1])} b={gp([2, 3])} color={C.amber} w={9} p={ease(f, l3, 20)} />
          {([[0, 1], [1, 2], [2, 3]] as Pt[]).map((p, i) => <circle key={i} cx={gp(p)[0]} cy={gp(p)[1]} r={22} fill="none" stroke={C.amber} strokeWidth={6} />)}
        </g>
        <Dots4 />
        <circle cx={SP(3, 3)[0]} cy={SP(3, 3)[1]} r={0} />
      </Stage>
      <Text x={100} y={150} w={820} size={46} weight={800} color={C.red} style={{ opacity: ease(f, at(scene, 1, 0.1), 12) * fadeTo(f, at(scene, 2, 0)) }}>same midpoint, one line</Text>
      <TexAt x={100} y={110} tex={counter} size={80} color={C.red} style={{ opacity: ease(f, stepT(0), 10) * fadeTo(f, l3) }} />
      <Text x={100} y={215} w={820} size={40} weight={800} color={C.red} style={{ opacity: ease(f, stepT(0), 10) * fadeTo(f, l3) }}>flat pairs</Text>
      <Text x={100} y={140} w={820} size={46} weight={800} color={C.amber} style={{ opacity: ease(f, l3 + 8, 12) * fadeTo(f, l4) }}>3 dots: too few for 2 segments</Text>
      <TexAt x={100} y={120} tex="168 - 10 = 158" size={80} style={{ opacity: ease(f, l4 + 6, 12) * fadeTo(f, l5 + 10) }} />
      <div style={{ position: 'absolute', left: 40, top: 130, display: 'flex', gap: 10, opacity: ease(f, l5, 10) }}>
        {CHOICES.map((c, i) => (
          <div key={i} style={{ background: i === 2 ? C.green : C.card, color: i === 2 ? '#fff' : C.muted, borderRadius: 16, padding: '8px 12px', fontSize: 48, fontWeight: 800, whiteSpace: 'nowrap', transform: i === 2 ? `scale(${1 + 0.1 * choiceHi})` : undefined }}>{'ABCDE'[i]} {c}</div>
        ))}
      </div>
      <Badge x={1750} y={450} label="C 158" start={at(scene, 5, 0.6)} chimeAt={at(scene, 5, 0.88)} />
      <Confetti x={1750} y={450} start={at(scene, 5, 0.88)} seed={7} />
    </>
  );
};

// Board colours for the families scene.
const famOf = (sx: number, sy: number): number => {
  const dx = Math.abs(sx - 3), dy = Math.abs(sy - 3);
  const a = Math.min(dx, dy), b = Math.max(dx, dy);
  const key = `${a}${b}`;
  const m: Record<string, number> = { '00': 0, '01': 1, '11': 2, '02': 3, '12': 4, '22': 5, '03': 6 };
  return key in m ? m[key] : -1;
};

const Sol2Families: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const famT = [at(scene, 1, 0.05), at(scene, 1, 0.35), at(scene, 2, 0.15), at(scene, 2, 0.45), at(scene, 2, 0.75), at(scene, 3, 0.15), at(scene, 3, 0.5)];
  const fillFor = (sx: number, sy: number, v: number) => {
    const fam = famOf(sx, sy);
    if (fam >= 0 && v > 0) {
      const t = ease(f, famT[fam], 14);
      return { c: t > 0.5 ? FAMC[fam] : C.violet, a: t > 0.5 ? 0.9 : 0.12 };
    }
    return v > 0 ? { c: C.violet, a: 0.1 } : null;
  };
  const mx = BX + 270, my = BY - 270;
  const rowY = (i: number) => 140 + i * 95;
  const led = (i: number, t: number) => fadeUp(f, t);
  return (
    <>
      <Stage>
        <Board bx={BX} ndx={4} rowAt={() => -100} showAt={-100} fillFor={fillFor} />
        <g opacity={ease(f, at(scene, 0, 0.35), 14)}>
          <Seg a={[mx, my - 300]} b={[mx, my + 300]} color={C.ink} w={3} o={0.3} dash />
          <Seg a={[mx - 300, my]} b={[mx + 300, my]} color={C.ink} w={3} o={0.3} dash />
        </g>
      </Stage>
      <TexAt x={100} y={rowY(1)} tex="4 \times 15 = 60" size={64} color={FAMC[1]} style={led(0, at(scene, 1, 0.5))} />
      <TexAt x={100} y={rowY(2)} tex="6 \times 4 + 6 \times 4 + 3 \times 8 = 72" size={56} color={FAMC[2]} style={led(1, at(scene, 2, 0.75))} />
      <TexAt x={100} y={rowY(3)} tex="1 \times 4 + 1 \times 4 = 8" size={64} color={FAMC[5]} style={led(2, at(scene, 3, 0.65))} />
      <TexAt x={100} y={rowY(4)} tex="28 + 60 + 72 + 8 = 168" size={64} style={led(3, at(scene, 4, 0.55))} />
      <TexAt x={100} y={rowY(5)} tex="168 - 10 = 158" size={72} color={C.green} style={led(4, at(scene, 5, 0.5))} />
      <Pill x={100} y={720} color={C.violet} style={{ fontSize: 32, ...fadeUp(f, at(scene, 6, 0.55)) }}>mirror symmetry → add one family at a time</Pill>
      <TexAt x={100} y={rowY(0)} tex="\text{center } 28" size={64} color={FAMC[0]} style={led(0, at(scene, 1, 0.05))} />
    </>
  );
};

const Sol2Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 1);
  const gone = fadeTo(f, l1);
  return (
    <>
      <Stage>
        <Poly pts={gpts(RECT)} color={C.primary} fill={C.primary} width={9} progress={ease(f, 6, 16)} />
        <Dots4 />
        <rect x={940} y={570} width={ease(f, at(scene, 1, 0.35), 24) * 36 * 6} height={52} rx={14} fill={C.primary} />
        <rect x={940} y={650} width={ease(f, at(scene, 1, 0.55), 30) * 122 * 6} height={52} rx={14} fill={C.violet} opacity={0.9} />
      </Stage>
      <Pill x={940} y={130} color={C.primary} style={{ fontSize: 48, ...fadeUp(f, 8) }}>Upright rectangles</Pill>
      <Text x={940} y={240} w={900} size={46} weight={800} style={{ ...fadeUp(f, at(scene, 0, 0.2)), opacity: ease(f, at(scene, 0, 0.2), 14) * gone }}>choose 2 of 4 columns = 6</Text>
      <Text x={940} y={310} w={900} size={46} weight={800} style={{ ...fadeUp(f, at(scene, 0, 0.4)), opacity: ease(f, at(scene, 0, 0.4), 14) * gone }}>choose 2 of 4 rows = 6</Text>
      <TexAt x={940} y={380} tex="6 \times 6 = 36" size={72} color={C.primary} style={fadeUp(f, at(scene, 0, 0.62))} />
      <TexAt x={940} y={470} tex="158 - 36 = 122" size={72} color={C.violet} style={fadeUp(f, at(scene, 1, 0.2))} />
      <Text x={940 + 36 * 6 + 20} y={563} w={200} size={44} weight={900} color={C.primary} style={{ opacity: ease(f, at(scene, 1, 0.55), 10) }}>36</Text>
      <Text x={940 + 122 * 6 + 20} y={643} w={200} size={44} weight={900} color={C.violet} style={{ opacity: ease(f, at(scene, 1, 0.85), 10) }}>122</Text>
      <Pill x={940} y={735} color={C.violet} style={{ fontSize: 44, ...fadeUp(f, l1 + 2), boxShadow: f > l1 + 30 ? '0 0 36px rgba(123,97,255,0.7)' : undefined }}>Everything else</Pill>
    </>
  );
};

// ---------- traps ----------
const UPRIGHT14: Pt[][] = [
  ...range(9).map((i): Pt[] => { const x = i % 3, y = Math.floor(i / 3); return [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]]; }),
  ...range(4).map((i): Pt[] => { const x = i % 2, y = Math.floor(i / 2); return [[x, y], [x + 2, y], [x + 2, y + 2], [x, y + 2]]; }),
  [[0, 0], [3, 0], [3, 3], [0, 3]],
];
const TILTED6: Pt[][] = [
  [[1, 0], [2, 1], [1, 2], [0, 1]], [[2, 0], [3, 1], [2, 2], [1, 1]], [[1, 1], [2, 2], [1, 3], [0, 2]], [[2, 1], [3, 2], [2, 3], [1, 2]],
  [[1, 0], [3, 1], [2, 3], [0, 2]], [[2, 0], [3, 2], [1, 3], [0, 1]],
];

const TrapCard: React.FC<{ x: number; y: number; head: string; sub: React.ReactNode; start: number; children?: (g: (p: Pt) => Pt) => React.ReactNode }> = ({ x, y, head, sub, start, children }) => {
  const f = useCurrentFrame();
  const g = (p: Pt): Pt => [x + 70 + 64 * p[0], y + 250 - 64 * p[1]];
  return (
    <>
      <div style={{ position: 'absolute', left: x, top: y, width: 880, height: 320, background: C.card, borderRadius: 32, borderLeft: `14px solid ${C.red}`, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', ...fadeUp(f, start) }} />
      <Text x={x + 340} y={y + 30} w={500} size={64} weight={900} color={C.red} style={fadeUp(f, start + 4)}>{head}</Text>
      <Text x={x + 340} y={y + 120} w={520} size={48} weight={700} style={{ ...fadeUp(f, start + 10), lineHeight: 1.2 }}>{sub}</Text>
      <Stage>
        <g opacity={ease(f, start + 4, 10)}>{children?.(g)}</g>
      </Stage>
    </>
  );
};

const MiniDots: React.FC<{ g: (p: Pt) => Pt }> = ({ g }) => <Dots cols={4} rows={4} at={g} r={6} />;

const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const flashFrom = at(scene, 2, 0.1), flashTo = at(scene, 2, 0.95);
  const ui = Math.min(13, Math.floor(Math.max(0, f - flashFrom) / ((flashTo - flashFrom) / 14)));
  const bFrom = at(scene, 3, 0.1), bTo = at(scene, 3, 0.95);
  const bi = Math.min(5, Math.floor(Math.max(0, f - bFrom) / ((bTo - bFrom) / 6)));
  return (
    <>
      <TrapCard x={50} y={110} head="D · 168" start={at(scene, 0, 0.0)} sub="168: kept 10 flat pairs">
        {(g) => (
          <>
            <Seg a={g([0, 1])} b={g([3, 1])} color={C.red} w={8} p={ease(f, at(scene, 0, 0.3), 14)} />
            <Seg a={g([1, 1])} b={g([2, 1])} color={DKRED} w={16} p={ease(f, at(scene, 0, 0.45), 14)} o={0.55} />
            <MiniDots g={g} />
          </>
        )}
      </TrapCard>
      <TrapCard x={970} y={110} head="E · 176" start={at(scene, 1, 0.0)} sub="more than all 168 pairs">
        {() => null}
      </TrapCard>
      <Text x={1150} y={190} w={300} size={52} weight={900} color={C.red} align="center" style={fadeUp(f, at(scene, 1, 0.15))}>176 &gt; 168</Text>
      <Stage>
        <XMark at={[1150, 340]} size={70} opacity={ease(f, at(scene, 1, 0.5), 10)} />
      </Stage>
      <TrapCard x={50} y={470} head="A · 144" start={at(scene, 2, 0.0)} sub="158 − 14 = 144: dropped the upright squares">
        {(g) => (
          <>
            {f >= flashFrom && <Poly key={ui} pts={UPRIGHT14[ui].map(g)} color={ui < 9 ? C.primary : ui < 13 ? C.blue : C.amber} fill={C.red} fillOpacity={0.1} width={8} progress={1} />}
            <MiniDots g={g} />
          </>
        )}
      </TrapCard>
      <TrapCard x={970} y={470} head="B · 152" start={at(scene, 3, 0.0)} sub="158 − 6 = 152: dropped the tilted squares">
        {(g) => (
          <>
            {f >= bFrom && <Poly key={bi} pts={TILTED6[bi].map(g)} color={C.violet} fill={C.violet} fillOpacity={0.12} width={8} progress={1} />}
            <MiniDots g={g} />
          </>
        )}
      </TrapCard>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Stage>
        <Dots4 cols={3} start={4} />
        <Axes nx={3} ny={4} o={ease(f, 20, 16)} />
      </Stage>
      <TexAt x={800} y={190} tex="x \in \{0, 1, 2\}, \; y \in \{0, 1, 2, 3\}" size={64} style={fadeUp(f, at(scene, 0, 0.3))} />
      <Text x={800} y={330} w={1000} size={50} weight={800} color={C.violet} style={fadeUp(f, at(scene, 0, 0.6))}>12 dots</Text>
      <Text x={800} y={470} w={1050} size={80} weight={900} style={fadeUp(f, at(scene, 1, 0.1))}>How many parallelograms?</Text>
    </>
  );
};

const VBX = 760;
const VROWS = range(7).map((sy) => rowSum(sy, 3, 4));

const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l2 = at(scene, 2), l3 = at(scene, 3), l4 = at(scene, 4);
  const rowAtFn = (sy: number) => at(scene, 0, 0.22 + (sy <= 3 ? sy * 0.1 : sy * 0.1));
  const flatP = ease(f, l3 + 4, 18);
  return (
    <>
      <Stage>
        <Dots4 cols={3} />
        <Board bx={VBX} ndx={3} rowAt={rowAtFn} showAt={at(scene, 0, 0.1)} />
        <g opacity={ease(f, l2, 12) * fadeTo(f, l3)}>
          <Seg a={gp([0, 2])} b={gp([2, 2])} color={C.amber} w={9} p={ease(f, l2 + 4, 16)} />
          <Seg a={gp([0, 0])} b={gp([2, 2])} color={C.amber} w={9} p={ease(f, at(scene, 2, 0.5), 16)} />
        </g>
        {range(3).map((x) => (
          <g key={x} opacity={ease(f, l3, 10)}>
            <Seg a={gp([x, 0])} b={gp([x, 3])} color={C.red} w={9} p={flatP} />
            <Seg a={gp([x, 1])} b={gp([x, 2])} color={DKRED} w={20} p={flatP} o={0.55} />
          </g>
        ))}
        <Dots4 cols={3} />
      </Stage>
      <WidthLabels bx={VBX} ndx={3} startBottom={at(scene, 0, 0.03)} startLeft={at(scene, 0, 0.1)} />
      {VROWS.map((s, sy) => (
        <Text key={sy} x={VBX + 4 * 90 + 110} y={bpt(VBX, 0, sy)[1] - 31} w={90} size={46} weight={900} color={C.violet} align="center" style={fadeUp(f, at(scene, 0, 0.62 + sy * 0.04), 10)}>{s}</Text>
      ))}
      <Text x={1360} y={170} w={520} size={72} weight={900} color={C.green} style={fadeUp(f, at(scene, 1, 0.2))}>= 63 pairs</Text>
      <Text x={1360} y={300} w={520} size={46} weight={800} style={{ opacity: ease(f, l2 + 6, 12) * fadeTo(f, l3), }}>rows and slanted lines: only 3 dots</Text>
      <Text x={1360} y={300} w={520} size={46} weight={800} color={C.red} style={{ opacity: ease(f, l3 + 6, 12) }}>3 columns: 3 flat pairs</Text>
      <TexAt x={1360} y={470} tex="63 - 3 = 60" size={80} style={fadeUp(f, at(scene, 4, 0.3))} />
      <Badge x={1560} y={680} label="60" start={at(scene, 4, 0.55)} chimeAt={at(scene, 4, 0.85)} />
      <Confetti x={1560} y={680} start={at(scene, 4, 0.85)} seed={5} />
      <Text x={1300} y={570} w={400} size={1} weight={400} style={{ opacity: 0 }}>{l4 > 0 ? '' : ''}</Text>
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [A, B, Cc, D] = gpts(ABCD);
  const M = SP(3, 3);
  const cardOut = fadeTo(f, at(scene, 2, 0));
  return (
    <>
      <Stage>
        <g opacity={cardOut}>
          <Poly pts={[A, B, Cc, D]} color={C.violet} fill={C.violet} width={8} progress={ease(f, 4, 24)} />
          <Seg a={A} b={Cc} color={C.primary} w={9} p={ease(f, 22, 18)} />
          <Seg a={B} b={D} color={C.blue} w={9} p={ease(f, 30, 18)} />
          <Dot at={M} r={15} color={GOLD} o={ease(f, 46, 8)} />
          <Dots4 />
          <Letters o={ease(f, 20, 10)} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 790, top: 150, width: 1000, background: C.card, borderRadius: 32, padding: '28px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: ease(f, 6, 12) * cardOut }}>
        <div style={{ fontSize: 56, fontWeight: 900, color: C.violet }}>A parallelogram's diagonals =</div>
        <div style={{ fontSize: 52, fontWeight: 800, marginTop: 14 }}>2 segments · same midpoint · not on one line</div>
      </div>
      <div style={{ position: 'absolute', left: 790, top: 450, display: 'flex', alignItems: 'center', gap: 26, opacity: cardOut }}>
        <Pill x={0} y={0} color={C.violet} style={{ position: 'relative', fontSize: 44, ...fadeUp(f, at(scene, 1, 0.1)) }}>count pairs at each midpoint</Pill>
        <span style={{ fontSize: 60, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0.45)) }}>→</span>
        <Pill x={0} y={0} color={C.red} style={{ position: 'relative', fontSize: 44, ...fadeUp(f, at(scene, 1, 0.55)) }}>remove flat</Pill>
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(4, 'How many parallelograms?'),
  'sol1-test': Sol1Test,
  'sol1-center': Sol1Center,
  'sol1-spin': Sol1Spin,
  'sol1-board': Sol1Board,
  'sol1-flat': Sol1Flat,
  'sol2-families': Sol2Families,
  'sol2-guess': Sol2Guess,
  traps: Traps,
  variant: Variant,
  try2: makePause(3, '12 dots. How many parallelograms?'),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 4×4 grid with the upright rectangle and a slanted parallelogram, no numbers.
const tg = (p: Pt): Pt => [60 + 140 * p[0], 520 - 140 * p[1]];
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={[<span style={{ color: C.violet }}>Slanted</span>, 'Ones Too?']}>
    <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%' }}>
      <Poly pts={RECT.map(tg)} color={C.primary} fill={C.primary} fillOpacity={0.25} width={14} progress={1} />
      <Poly pts={SLANT.map(tg)} color={C.violet} fill={C.violet} fillOpacity={0.25} width={14} progress={1} />
      <Dots cols={4} rows={4} at={tg} r={15} />
      <text x={575} y={380} fontSize={300} fontWeight={900} fill={C.amber} textAnchor="middle" dominantBaseline="middle">?</text>
    </svg>
  </ThumbFrame>
);
