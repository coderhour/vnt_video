import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Badge, Card, Chime, Disc, Edge, ERR, GREYC, GRN, MarkIcon, OK, type P, Say, SLUG, Stage, Tag, TICK, VIO, Vis, W, pairs, polyPts } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const AMB = '#d98e04';
const VALS = ['7', '8', '9', '10', '12'];
const LET = 'ABCDEF';

// ---------- geometry ----------
const HEX = polyPts(520, 480, 260, 6);
const PEN = polyPts(520, 480, 240, 5);
const SMALL = polyPts(300, 650, 105, 6);

/** Score-badge spot: radially outside the dot. */
const bpos = (pts: P[], i: number, c: P, d = 80): P => {
  const dx = pts[i][0] - c[0];
  const dy = pts[i][1] - c[1];
  const L = Math.hypot(dx, dy);
  const dd = d + 36 * Math.abs(dx / L);
  return [pts[i][0] + (dx / L) * dd, pts[i][1] + (dy / L) * dd];
};
const HB: P[] = range(6).map((i) => (i === 3 ? [650, 790] : bpos(HEX, i, [520, 480])));
const PB: P[] = range(5).map((i) => bpos(PEN, i, [520, 480], 82));

// ---------- score badge (whole-step changes only) ----------
type Tone = 'q' | 'n' | 'up' | 'dn' | 'bad';
const TONE: Record<Tone, [string, string, string]> = {
  q: ['#ffffff', GREYC, C.muted],
  n: ['#ffffff', VIO, C.ink],
  up: ['#e3f7ea', OK, '#168a3d'],
  dn: ['#fde2e2', ERR, ERR],
  bad: ['#fde2e2', ERR, ERR],
};
const Bdg: React.FC<{ p: P; seq: [number, string, Tone?][]; w?: number; h?: number; size?: number }> = ({ p, seq, w = 100, h = 78, size = 52 }) => {
  const f = useCurrentFrame();
  let cur: [number, string, Tone?] | null = null;
  for (const e of seq) if (e[0] <= f) cur = e;
  if (!cur) return null;
  const tone = TONE[cur[2] ?? 'n'];
  const first = seq[0][0];
  const o = ease(f, first, 8);
  const sc = cur[0] === first ? 0.8 + 0.2 * pop(f, cur[0]) : 0.82 + 0.18 * pop(f, cur[0]);
  return (
    <g opacity={o} transform={`translate(${p[0]} ${p[1]}) scale(${sc})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={24} fill={tone[0]} stroke={tone[1]} strokeWidth={6} />
      <text x={0} y={3} fill={tone[2]} fontSize={size} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">
        {cur[1]}
      </text>
    </g>
  );
};

// ---------- the league figure ----------
type Arrow = [number, number, number, number?]; // a beats b, from frame s (until e)
type Extra = [number, number, number, number, string];
const League: React.FC<{ pts: P[]; r?: number; arrows?: Arrow[]; extra?: Extra[]; rings?: Record<number, [number, number, string]>; size?: number; s0?: number; labels?: boolean; w?: number; aw?: number; show?: number }> = ({
  pts, r = 36, arrows = [], extra = [], rings = {}, size = 44, s0 = -1000, labels = true, w = 3.5, aw = 8, show,
}) => {
  const n = pts.length;
  const find = (a: number, b: number) => arrows.find((x) => (x[0] === a && x[1] === b) || (x[0] === b && x[1] === a));
  return (
    <Stage>
      {pairs(n).map(([a, b], k) => {
        const ar = find(a, b);
        const diag = n === 6 && b - a === 3;
        return (
          <g key={k}>
            <Edge a={pts[a]} b={pts[b]} r={r} w={w} color="#cfd6dc" o={diag ? 0.7 : 1} s={s0 + (s0 > -500 ? k : 0)} end={ar?.[2]} />
            {ar && ar[3] !== undefined && <Edge a={pts[a]} b={pts[b]} r={r} w={w} color="#cfd6dc" o={diag ? 0.7 : 1} s={ar[3]} />}
          </g>
        );
      })}
      {extra.map(([a, b, s, e, col], k) => (
        <Edge key={`x${k}`} a={pts[a]} b={pts[b]} r={r} w={w + 3} color={col} s={s} end={e} />
      ))}
      {arrows.map(([a, b, s, e], k) => (
        <Edge key={`a${k}`} a={pts[a]} b={pts[b]} r={r} w={aw} color={VIO} arrow s={s} end={e} />
      ))}
      {pts.map((p, i) => (
        <Disc key={i} p={p} r={r} kinds={[[-1000, 'green']]} labels={[[-1000, labels ? LET[i] : '']]} size={size} s={show ?? -1000} ring={rings[i]} />
      ))}
    </Stage>
  );
};

const ALL = (s: number, e: number, col: string, n = 6): Extra[] => pairs(n).map(([a, b], k): Extra => [a, b, s + k * 2, e, col]);

// ---------- text helpers ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string }> = ({ x, y, start, end, tex, size = 56, color = C.ink }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

/** tag + sum, with a result part that appears later (space is reserved, so nothing shifts). */
const SumRow: React.FC<{ x: number; y: number; tag: string; a: string; b?: string; s: number; s2?: number; end?: number; size?: number; after?: React.ReactNode }> = ({ x, y, tag, a, b, s, s2 = 0, end, size = 56, after }) => {
  const f = useCurrentFrame();
  const o = ease(f, s, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.002) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 24px', fontSize: 42, fontWeight: 800 }}>{tag}</div>
      <Tex tex={a} size={size} />
      {b && <span style={{ opacity: ease(f, s2, 10) }}><Tex tex={b} size={size} /></span>}
      {after}
    </div>
  );
};

// ---------- answer-choice row ----------
const ChRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; read?: Record<number, number> }> = ({ x, y, start, size = 56, read = {} }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22 }}>
      {VALS.map((v, i) => {
        const p = ease(f, start(i), 10);
        const rd = read[i] === undefined ? 0 : ease(f, read[i], 6) * (1 - ease(f, read[i] + 26, 10));
        return (
          <div key={v} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: C.card, color: C.ink, border: `5px solid ${rd > 0.2 ? GRN : 'transparent'}`, borderRadius: 22, padding: '6px 26px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

const Q = (sz: number) => (
  <>
    Six teams play a tournament in which every two teams play each other once. A win earns 3 points, a draw earns 1 point for each team, and a loss earns 0 points. At the end, all six teams have different point totals. What is the least possible number of points for the team in first place?
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Bg>
    <League pts={HEX} extra={ALL(W(scene, 0, 'everyone plays'), W(scene, 0, 'no ties'), VIO)} />
    <Tag x={1000} y={190} start={4} color={GRN} size={54}>⚽ the league</Tag>
    <Stage>
      {HB.map((p, i) => (
        <Bdg key={i} p={p} seq={[[W(scene, 0, 'no ties', i * 0.03), '?', 'q']]} />
      ))}
    </Stage>
    <Say x={1400} y={400} center start={W(scene, 0, 'no ties', 0.08)} size={120} color={C.muted}>? ≠ ?</Say>
    <Tag x={1400} y={580} center start={W(scene, 0, 'on points')} color={ERR} size={54}>no ties</Tag>
    <Tag x={1400} y={700} center start={W(scene, 0, 'How low')} color={VIO} size={54}>champion: how low?</Tag>
  </Bg>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={130} w={1720} start={0} style={{ fontSize: 44, fontWeight: 600, lineHeight: 1.3, padding: '20px 36px' }}>
      Six teams play a tournament in which every two teams play each other once.{' '}
      <Mark on={at(scene, 1, 0.1)}>A win earns 3 points, a draw earns 1 point for each team, and a loss earns 0 points.</Mark>{' '}
      At the end, <Mark on={at(scene, 2, 0.15)}>all six teams have different point totals</Mark>. What is{' '}
      <Mark on={at(scene, 3, 0.1)}>the least possible number of points for the team in first place</Mark>?
    </Card>
    <League pts={SMALL} r={26} size={30} labels={false} w={3} aw={5} s0={at(scene, 0, 0.4)} />
    <div style={{ position: 'absolute', left: 560, top: 520, display: 'flex', gap: 22 }}>
      {[['Win', '3', OK, 0.08], ['Draw', '1 + 1', AMB, 0.4], ['Loss', '0', ERR, 0.72]].map(([l, v, col, t]) => (
        <Card key={l as string} x={0} y={0} w={390} start={at(scene, 1, t as number)} color={col as string} style={{ position: 'relative', fontSize: 50, fontWeight: 800, textAlign: 'center', padding: '10px 14px', whiteSpace: 'nowrap' }}>
          {l} = {v}
        </Card>
      ))}
    </div>
    <ChRow x={560} y={700} start={(i) => at(scene, 4, 0.1 + 0.14 * i)} read={{ 0: at(scene, 4, 0.1), 1: at(scene, 4, 0.24), 2: at(scene, 4, 0.38), 3: at(scene, 4, 0.5), 4: at(scene, 4, 0.66) }} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <Card x={100} y={130} w={1720} start={0} style={{ fontSize: 34, fontWeight: 600, lineHeight: 1.3, padding: '12px 30px' }}>{Q(34)}</Card>
      <League pts={SMALL} r={26} size={30} labels={false} w={3} aw={5} />
      <Card x={560} y={410} w={1260} start={at(scene, 0, 0.15)} color={GRN} style={{ fontSize: 56, fontWeight: 800, padding: '12px 30px' }}>
        winner&apos;s score: as <Mark on={at(scene, 0, 0.5)}>SMALL</Mark> as possible
      </Card>
      <Card x={560} y={570} w={600} start={at(scene, 1, 0.1)} color={GRN} style={{ fontSize: 50, fontWeight: 800, padding: '10px 24px', textAlign: 'center' }}>
        low winner<br />→ many draws
      </Card>
      <Card x={1220} y={570} w={600} start={at(scene, 1, 0.5)} color={ERR} style={{ fontSize: 50, fontWeight: 800, padding: '10px 24px', textAlign: 'center' }}>
        many draws<br />→ <span style={{ color: ERR }}>ties</span>
      </Card>
      <div style={{ position: 'absolute', left: 1190, top: 640, transform: 'translate(-50%, -50%)', fontSize: 80, fontWeight: 900, color: ERR, opacity: ease(f, at(scene, 1, 0.6), 10) }}>⇄</div>
    </Bg>
  );
};

// ---------- try 1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={130} w={1020} start={0} style={{ fontSize: 40, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>{Q(40)}</Card>
    <ChRow x={110} y={690} start={() => 4} size={50} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- solution 1: count the points ----------
const Points: SceneComponent = ({ scene }) => {
  const L5 = at(scene, 5, 0);
  return (
    <Bg>
      <League pts={HEX} extra={[...ALL(at(scene, 0, 0.5), at(scene, 0, 0.95), VIO), ...ALL(at(scene, 4, 0.3), at(scene, 4, 0.8), AMB)]} />
      {/* phase 1: where the 45 comes from (rows fade when the top-score tries start) */}
      <Eq x={1000} y={100} start={at(scene, 0, 0.55)} end={L5} tex="6 \times 5 \div 2 = 15\ \text{games}" size={58} />
      <Say x={1000} y={178} start={at(scene, 0, 0.75)} end={L5} size={48} color={C.muted}>each game counted twice</Say>
      <Say x={1000} y={240} start={at(scene, 1, 0.3)} end={L5} size={48} color={OK}>game with a winner: 3 + 0 = 3</Say>
      <Say x={1000} y={302} start={at(scene, 1, 0.65)} end={L5} size={48} color={AMB}>draw: 1 + 1 = 2</Say>
      <Eq x={1000} y={364} start={at(scene, 2, 0.45)} end={L5} tex="\text{all winners: } 15 \times 3 = 45" size={54} color={OK} />
      <Eq x={1000} y={438} start={at(scene, 3, 0.5)} tex="\text{league total} = 45 - \text{draws}" size={54} />
      <Eq x={1000} y={510} start={at(scene, 4, 0.35)} tex="\text{all draws: } 15 \times 2 = 30" size={54} color={AMB} />
      {/* phase 2: try a top of 7, then 8 */}
      <SumRow x={1000} y={105} tag="top 7" a="7+6+5+4+3+2" s={at(scene, 5, 0.35)} size={52} />
      <Eq x={1190} y={180} start={at(scene, 6, 0.2)} tex="= 27 < 30" size={52} />
      <MarkIcon ok={false} size={60} x={1490} y={186} start={at(scene, 6, 0.6)} />
      <SumRow x={1000} y={272} tag="top 8" a="8+7+6+5+4+3" s={at(scene, 7, 0.4)} size={52} />
      <Eq x={1190} y={347} start={at(scene, 8, 0.15)} tex="= 33" size={52} />
      <Eq x={1000} y={582} start={at(scene, 8, 0.55)} tex="45 - \text{draws} \le 33" size={54} />
      <Card x={1000} y={660} w={860} start={at(scene, 9, 0.2)} color={VIO} style={{ padding: '8px 30px' }}>
        <Tex tex="\text{draws} \ge 12" size={54} />
        <div style={{ marginTop: 2 }}><Tex tex="\Rightarrow\ \text{games with a winner} \le 3" size={50} color={VIO} /></div>
      </Card>
    </Bg>
  );
};

// ---------- solution 1: seats ----------
const SeatCard: React.FC<{ x: number; y: number; k: number; start: number; fill: number[]; hl: number }> = ({ x, y, k, start, fill, hl }) => {
  const f = useCurrentFrame();
  const hv = ease(f, hl, 8) * (1 - ease(f, hl + 40, 12));
  return (
    <Card x={x} y={y} w={270} start={start} style={{ padding: '10px 16px', textAlign: 'center', boxShadow: hv > 0.05 ? `0 0 0 6px ${VIO}` : undefined }}>
      <div style={{ fontSize: 38, fontWeight: 800, color: C.muted }}>Game {k + 1}</div>
      <div style={{ display: 'flex', gap: 24, justifyContent: 'center', marginTop: 8 }}>
        {[0, 1].map((j) => (
          <div key={j} style={{ width: 86, height: 86, borderRadius: 20, border: `5px dashed ${VIO}`, background: f >= fill[j] ? 'rgba(123, 97, 255, 0.5)' : '#f1f3fa', boxSizing: 'border-box' }} />
        ))}
      </div>
    </Card>
  );
};

const Seats: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = W(scene, 2, 'Win that game');
  const tB = W(scene, 2, 'Lose it');
  const L4 = at(scene, 3, 0);
  const t7 = at(scene, 6, 0);
  const spill = at(scene, 6, 0.7);
  return (
    <Bg>
      <League
        pts={HEX}
        arrows={[[0, 1, at(scene, 2, 0.2)]]}
        extra={[[5, 0, at(scene, 1, 0.3), at(scene, 1, 0.8), AMB], [5, 1, at(scene, 1, 0.3), at(scene, 1, 0.8), AMB], [5, 2, at(scene, 1, 0.3), at(scene, 1, 0.8), AMB], [5, 3, at(scene, 1, 0.3), at(scene, 1, 0.8), AMB], [5, 4, at(scene, 1, 0.3), at(scene, 1, 0.8), AMB]]}
        rings={{ 5: [at(scene, 1, 0.25), at(scene, 1, 0.9), AMB] }}
      />
      <Stage>
        <Bdg p={HB[5]} seq={[[at(scene, 1, 0.5), '5', 'n']]} />
        <Bdg p={HB[0]} seq={[[tA, '7', 'up']]} />
        <Bdg p={HB[1]} seq={[[tB, '4', 'dn']]} />
        <Bdg p={HB[2]} seq={[[at(scene, 3, 0.55), '5', 'bad'], [at(scene, 4, 0.2), '2+', 'q']]} />
        <Bdg p={HB[3]} seq={[[at(scene, 4, 0.3), '2+', 'q']]} />
        <Bdg p={HB[4]} seq={[[at(scene, 4, 0.4), '2+', 'q']]} />
      </Stage>
      <Vis a={at(scene, 3, 0.55)} b={at(scene, 4, 0.2)}>
        <MarkIcon ok={false} size={54} x={915} y={640} start={at(scene, 3, 0.7)} />
      </Vis>
      <Say x={1000} y={120} start={at(scene, 0, 0.2)} size={42} color={VIO}>decisive game = a game with a winner</Say>
      {range(3).map((k) => (
        <SeatCard key={k} x={1000 + k * 295} y={190} k={k} start={at(scene, 0, 0.5 + k * 0.1)} fill={[at(scene, 6, 0.15 + k * 0.2), at(scene, 6, 0.25 + k * 0.2)]} hl={at(scene, 5, 0.3 + k * 0.15)} />
      ))}
      <Tag x={1000} y={385} start={at(scene, 5, 0.5)} color={VIO}>seats: 6</Tag>
      <Vis a={spill}>
        {[0, 1].map((j) => (
          <div key={j} style={{ position: 'absolute', left: 1230 + j * 84, top: 385, width: 66, height: 66, borderRadius: 16, border: `5px solid ${ERR}`, background: '#fde2e2', boxSizing: 'border-box' }} />
        ))}
        <Say x={1400} y={381} start={spill} size={48} color={ERR}>2 spill out</Say>
      </Vis>
      {/* L2 + L3 rows (fade when the badges summarise them) */}
      <Say x={1000} y={480} start={at(scene, 1, 0.3)} end={L4} size={48} color={AMB}>no decisive game: 5 × 1 = 5</Say>
      <Say x={1000} y={545} start={tA} end={L4} size={48} color={OK}>one win: 4 + 3 = 7</Say>
      <Say x={1000} y={610} start={tB} end={L4} size={48} color={ERR}>one loss: 4 + 0 = 4</Say>
      {/* L4: one team each */}
      <div style={{ position: 'absolute', left: 1000, top: 480, display: 'flex', gap: 22, alignItems: 'center', opacity: ease(f, L4 + 8, 10) }}>
        {['5', '7', '4'].map((v) => (
          <div key={v} style={{ background: C.card, border: `6px solid ${VIO}`, borderRadius: 22, width: 100, textAlign: 'center', fontSize: 52, fontWeight: 900 }}>{v}</div>
        ))}
        <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginLeft: 8 }}>one team each</div>
      </div>
      <Vis a={at(scene, 3, 0.5)} b={at(scene, 4, 0.2)}>
        <div style={{ position: 'absolute', left: 1000, top: 570, display: 'flex', gap: 22, alignItems: 'center' }}>
          <div style={{ background: '#fde2e2', border: `6px solid ${ERR}`, borderRadius: 22, width: 100, textAlign: 'center', fontSize: 52, fontWeight: 900, color: ERR }}>5</div>
          <div style={{ fontSize: 52, fontWeight: 900, color: ERR }}>= 5 ?</div>
          <div style={{ fontSize: 44, fontWeight: 800, color: ERR }}>a tie!</div>
        </div>
      </Vis>
      <Say x={1000} y={590} start={at(scene, 4, 0.3)} end={at(scene, 5, 0)} size={48} color={C.ink}>the rest: 3+ teams, 2+ seats each</Say>
      <Eq x={1000} y={600} start={at(scene, 6, 0.3)} tex="1 + 1 + 2 + 2 + 2 = 8\ \text{seats}" size={56} />
      <Eq x={1000} y={700} start={at(scene, 7, 0.35)} tex="8 > 6" size={64} color={ERR} />
      <MarkIcon ok={false} size={64} x={1230} y={707} start={at(scene, 7, 0.6)} />
      <Say x={1330} y={705} start={at(scene, 7, 0.65)} size={48} color={ERR}>top 8 is impossible</Say>
    </Bg>
  );
};

// ---------- solution 1: build ----------
const Build: SceneComponent = ({ scene }) => {
  const arrows: Arrow[] = [
    [0, 1, W(scene, 1, 'Team A')],
    [0, 2, W(scene, 1, 'and C')],
    [1, 2, W(scene, 1, 'B beats')],
    [3, 4, W(scene, 1, 'D beats')],
  ];
  const t9 = at(scene, 2, 0.55);
  const t4 = (k: number) => at(scene, 3, 0.1 + k * 0.1);
  const q = (i: number): [number, string, Tone?][] => [[at(scene, 0, 0.3), '?', 'q']];
  const A9 = at(scene, 4, 0.6);
  return (
    <Bg>
      <League pts={HEX} arrows={arrows} />
      <Stage>
        <Bdg p={HB[0]} seq={[...q(0), [t9, '9', 'n']]} />
        <Bdg p={HB[1]} seq={[...q(1), [t4(1), '6', 'n']]} />
        <Bdg p={HB[2]} seq={[...q(2), [t4(2), '3', 'n']]} />
        <Bdg p={HB[3]} seq={[...q(3), [t4(3), '7', 'n']]} />
        <Bdg p={HB[4]} seq={[...q(4), [t4(4), '4', 'n']]} />
        <Bdg p={HB[5]} seq={[...q(5), [t4(5), '5', 'n']]} />
      </Stage>
      <Tag x={1000} y={130} start={at(scene, 0, 0.25)} color={VIO} size={54}>Try 9</Tag>
      <Say x={1000} y={230} start={arrows[0][2]} size={44} color={OK}>A beats B</Say>
      <Say x={1000} y={290} start={arrows[1][2]} size={44} color={OK}>A beats C</Say>
      <Say x={1000} y={350} start={arrows[2][2]} size={44} color={OK}>B beats C</Say>
      <Say x={1000} y={410} start={arrows[3][2]} size={44} color={OK}>D beats E</Say>
      <Say x={1000} y={470} start={at(scene, 1, 0.9)} size={44} color={C.muted}>every other game: a draw</Say>
      <Eq x={1000} y={560} start={t9} tex="3 + 3 + 1 + 1 + 1 = 9" size={58} />
      <Say x={1000} y={635} start={t9 + 8} size={38} color={C.muted}>two wins, three draws</Say>
      <Eq x={1000} y={700} start={at(scene, 3, 0.55)} tex="9 > 7 > 6 > 5 > 4 > 3" size={56} />
      <div style={{ position: 'absolute', left: 1000, top: 775, display: 'flex', alignItems: 'center', gap: 14, fontSize: 40, fontWeight: 800, opacity: ease(useCurrentFrame(), at(scene, 3, 0.75), 10) }}>
        <svg width={50} height={50} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={GRN} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        all different
      </div>
      <Confetti x={1700} y={300} start={A9} seed={5} />
      <Badge x={1700} y={300} value="9" start={A9} />
      <Vis a={A9 + 10}>
        <div style={{ position: 'absolute', left: 1590, top: 440, background: C.card, border: `5px solid ${GRN}`, borderRadius: 22, padding: '6px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
          <span style={{ opacity: 0.6, fontSize: 34, marginRight: 12 }}>C</span>9
        </div>
      </Vis>
      <Chime at={at(scene, 4, 0.93)} />
    </Bg>
  );
};

// ---------- solution 2: start from all draws ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dem = at(scene, 2, 0.15);
  const demEnd = at(scene, 2, 0.88);
  const lit = f >= dem && f < demEnd;
  const tot = lit ? '31' : '30';
  const five = (i: number): [number, string, Tone?][] => [[at(scene, 1, 0.15 + i * 0.07), '5', 'n']];
  return (
    <Bg>
      <League pts={HEX} arrows={[[3, 4, dem, demEnd]]} />
      <Stage>
        {range(6).map((i) => (
          <Bdg
            key={i}
            p={HB[i]}
            seq={i === 3 ? [...five(i), [dem + 10, '7', 'up'], [demEnd, '5', 'n']] : i === 4 ? [...five(i), [dem + 10, '4', 'dn'], [demEnd, '5', 'n']] : five(i)}
          />
        ))}
      </Stage>
      <Tag x={1000} y={130} start={at(scene, 1, 0.5)} color={AMB} size={54}>league total {tot}</Tag>
      <Say x={1000} y={235} start={dem + 10} end={demEnd} size={48} color={OK}>winner +2</Say>
      <Say x={1000} y={300} start={dem + 14} end={demEnd} size={48} color={ERR}>loser −1</Say>
      <Say x={1000} y={365} start={dem + 20} end={demEnd} size={48} color={AMB}>league total +1</Say>
      <Eq x={1000} y={440} start={at(scene, 3, 0.1)} tex="\text{score} = 5 + 2\times\text{wins} - \text{losses}" size={52} />
      <Eq x={1000} y={540} start={at(scene, 4, 0.35)} tex="\text{top } 8:\ \text{total} \le 33 = 30 + 3" size={54} />
      <Card x={1000} y={625} w={860} start={at(scene, 4, 0.7)} color={VIO} style={{ fontSize: 50, fontWeight: 800, padding: '8px 28px' }}>
        only 3 decisive games
      </Card>
      <div style={{ position: 'absolute', left: 1000, top: 745, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap', fontSize: 50, fontWeight: 800, color: ERR, opacity: ease(f, at(scene, 5, 0.1), 10) }}>
        <MarkIcon ok={false} size={60} start={at(scene, 5, 0.6)} />
        top 8: can&apos;t pull 6 teams apart
      </div>
    </Bg>
  );
};

// ---------- solution 2: build ----------
const Build2: SceneComponent = ({ scene }) => {
  const sD = at(scene, 0, 0.6);
  const s1 = at(scene, 1, 0.1);
  const s2 = at(scene, 1, 0.45);
  const s3 = at(scene, 1, 0.78);
  const base: [number, string, Tone?][] = [[-1000, '5', 'n']];
  const pF = at(scene, 2, 0.05);
  return (
    <Bg>
      <League pts={HEX} arrows={[[3, 4, sD], [0, 1, s1], [0, 2, s2], [1, 2, s3]]} rings={{ 5: [pF, pF + 60, AMB] }} />
      <Stage>
        <Bdg p={HB[0]} seq={[...base, [s1, '7', 'up'], [s2, '9', 'up']]} />
        <Bdg p={HB[1]} seq={[...base, [s1, '4', 'dn'], [s3, '6', 'up']]} />
        <Bdg p={HB[2]} seq={[...base, [s2, '4', 'dn'], [s3, '3', 'dn']]} />
        <Bdg p={HB[3]} seq={[...base, [sD, '7', 'up']]} />
        <Bdg p={HB[4]} seq={[...base, [sD, '4', 'dn']]} />
        <Bdg p={HB[5]} seq={base} />
      </Stage>
      <Say x={1000} y={130} start={sD} size={48} color={C.ink}>D beats E → D 7, E 4</Say>
      <Say x={1000} y={200} start={s1} size={48} color={C.ink}>A beats B → A 7, B 4</Say>
      <Say x={1000} y={270} start={s2} size={48} color={C.ink}>A beats C → A 9, C 4</Say>
      <Say x={1000} y={340} start={s3} size={48} color={C.ink}>B beats C → B 6, C 3</Say>
      <Eq x={1000} y={440} start={at(scene, 2, 0.45)} tex="9,\ 7,\ 6,\ 5,\ 4,\ 3" size={56} />
      <div style={{ position: 'absolute', left: 1000, top: 505, display: 'flex', alignItems: 'center', gap: 14, fontSize: 42, fontWeight: 800, opacity: ease(useCurrentFrame(), at(scene, 2, 0.6), 10) }}>
        <svg width={50} height={50} viewBox="0 0 54 54"><circle cx={27} cy={27} r={27} fill={GRN} /><path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        no ties
      </div>
      <Eq x={1000} y={570} start={at(scene, 2, 0.75)} tex="\text{total } 30 + 4 = 34" size={54} />
      <Card x={1000} y={655} w={880} start={at(scene, 3, 0.15)} color={GRN} style={{ fontSize: 34, fontWeight: 800, padding: '10px 28px' }}>
        Draws allowed?<br />Start from all draws, then count the changes.
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ x: number; y: number; head: string; start: number; children: React.ReactNode }> = ({ x, y, head, start, children }) => (
  <Card x={x} y={y} w={860} start={start} color={ERR} style={{ minHeight: 300, padding: '12px 28px' }}>
    <div style={{ display: 'inline-block', background: ERR, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 46, fontWeight: 900, marginBottom: 2 }}>{head}</div>
    {children}
  </Card>
);
const TR: React.FC<{ start: number; children: React.ReactNode }> = ({ start, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return <div style={{ opacity: o, transform: `translateY(${(1 - o) * 12}px)`, display: 'flex', alignItems: 'center', gap: 16, minHeight: 60, whiteSpace: 'nowrap', fontSize: 48, fontWeight: 800 }}>{children}</div>;
};

const Traps: SceneComponent = ({ scene }) => (
  <Bg>
    <TrapCard x={100} y={120} head="B: 8" start={at(scene, 0, 0.2)}>
      <TR start={at(scene, 1, 0.3)}><Tex tex="8+7+6+5+4+3=33\ge30" size={48} /></TR>
      <TR start={at(scene, 1, 0.7)}><span style={{ color: C.muted }}>✓ points OK</span></TR>
      <TR start={at(scene, 2, 0.5)}><span>3 games = 6 seats &lt; 8 needed</span><MarkIcon ok={false} size={44} start={at(scene, 2, 0.75)} /></TR>
    </TrapCard>
    <TrapCard x={980} y={120} head="A: 7" start={at(scene, 3, 0.1)}>
      <TR start={at(scene, 3, 0.3)}><Tex tex="7+6+5+4+3+2=27<30" size={48} /></TR>
      <TR start={at(scene, 3, 0.55)}><span style={{ color: ERR }}>fewer points than all draws</span><MarkIcon ok={false} size={44} start={at(scene, 3, 0.7)} /></TR>
    </TrapCard>
    <TrapCard x={100} y={450} head="D: 10" start={at(scene, 4, 0.1)}>
      <TR start={at(scene, 4, 0.35)}><span style={{ fontSize: 38, color: C.muted }}>what you&apos;d get if you forgot draws</span></TR>
      <TR start={at(scene, 4, 0.55)}><Tex tex="15 \times 3 = 45" size={48} /></TR>
      <TR start={at(scene, 5, 0.25)}><Tex tex="10+9+8+7+6+5=45" size={48} /></TR>
      <TR start={at(scene, 5, 0.6)}><Tex tex="\Rightarrow\ \text{top} \ge 10" size={48} color={ERR} /></TR>
    </TrapCard>
    <TrapCard x={980} y={450} head="E: 12" start={at(scene, 6, 0.1)}>
      <TR start={at(scene, 6, 0.3)}><Tex tex="4 \text{ wins} \times 3 = 12" size={48} /></TR>
      <TR start={at(scene, 6, 0.65)}><span style={{ color: C.muted }}>but</span><span style={{ background: OK, color: '#fff', borderRadius: 999, width: 64, height: 64, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900 }}>9</span><span style={{ color: C.muted }}>works</span></TR>
    </TrapCard>
  </Bg>
);

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <League pts={PEN} />
    <Card x={1000} y={170} w={860} start={at(scene, 0, 0.25)} color={VIO} style={{ fontSize: 50, fontWeight: 800, padding: '14px 30px', lineHeight: 1.3 }}>
      5 teams<br />win 3 · draw 1 · loss 0<br />all totals different
    </Card>
    <Card x={1000} y={500} w={860} start={at(scene, 1, 0.25)} color={GRN} style={{ fontSize: 52, fontWeight: 800, padding: '14px 30px' }}>
      least score for <Mark on={at(scene, 1, 0.6)}>first place</Mark>?
    </Card>
  </Bg>
);

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <League pts={PEN} />
    <Card x={1000} y={120} w={860} start={0} color={VIO} style={{ fontSize: 44, fontWeight: 800, padding: '10px 28px', lineHeight: 1.25 }}>
      5 teams · win 3 · draw 1 · loss 0<br />all totals different<br />least score for first place?
    </Card>
    <Countdown scene={scene} seconds={5} x={1440} y={660} tick={TICK} />
  </Bg>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const sA = [at(scene, 4, 0.18), at(scene, 4, 0.34), at(scene, 4, 0.5), at(scene, 4, 0.66)];
  const four = (i: number): [number, string, Tone?][] => [[at(scene, 0, 0.5 + i * 0.07), '4', 'n']];
  const tie = at(scene, 3, 0.3);
  const L5 = at(scene, 4, 0);
  const A7 = at(scene, 5, 0.7);
  return (
    <Bg>
      <League pts={PEN} arrows={[[0, 1, sA[0]], [0, 2, sA[1]], [1, 2, sA[2]], [3, 0, sA[3]]]} />
      <Stage>
        <Bdg p={PB[0]} seq={[...four(0), [tie, '4', 'bad'], [sA[0], '6', 'up'], [sA[1], '8', 'up'], [sA[3], '7', 'up']]} />
        <Bdg p={PB[1]} seq={[...four(1), [tie, '4', 'bad'], [sA[0], '3', 'dn'], [sA[2], '5', 'up']]} />
        <Bdg p={PB[2]} seq={[...four(2), [tie, '4', 'bad'], [sA[1], '3', 'dn'], [sA[2], '2', 'dn']]} />
        <Bdg p={PB[3]} seq={[...four(3), [tie, '4', 'bad'], [sA[3], '6', 'up']]} />
        <Bdg p={PB[4]} seq={[...four(4), [tie, '4', 'bad'], [sA[3] + 20, '4', 'n']]} />
      </Stage>
      <Eq x={1000} y={120} start={at(scene, 0, 0.1)} end={L5} tex="5 \times 4 \div 2 = 10\ \text{games}" size={54} />
      <Say x={1000} y={195} start={at(scene, 0, 0.5)} end={L5} size={44} color={AMB}>all draws: 4 points each = 20</Say>
      <SumRow x={1000} y={270} tag="top ≤ 6" a="6+5+4+3+2" b="=20" s={at(scene, 1, 0.4)} s2={at(scene, 1, 0.85)} end={L5} size={52} />
      <Eq x={1000} y={370} start={at(scene, 2, 0.15)} end={L5} tex="\text{total} = 20 + \text{decisive games}" size={52} />
      <Say x={1000} y={450} start={at(scene, 2, 0.6)} end={L5} size={46} color={ERR}>any winner → total over 20</Say>
      <Say x={1000} y={530} start={tie} end={L5} size={46} color={ERR}>all tie at 4: impossible</Say>
      <Vis b={L5}><MarkIcon ok={false} size={64} x={1780} y={522} start={tie + 20} /></Vis>
      <Vis b={at(scene, 5, 0)} a={L5 + 6}>
        <Say x={1000} y={130} start={sA[0] - 6} size={46} color={C.ink}>A beats B</Say>
        <Say x={1000} y={195} start={sA[1] - 6} size={46} color={C.ink}>A beats C</Say>
        <Say x={1000} y={260} start={sA[2] - 6} size={46} color={C.ink}>B beats C</Say>
        <Say x={1000} y={325} start={sA[3] - 6} size={46} color={C.ink}>D beats A</Say>
      </Vis>
      <Eq x={1000} y={420} start={at(scene, 5, 0.25)} tex="7,\ 6,\ 5,\ 4,\ 2" size={58} />
      <Confetti x={1640} y={640} start={A7} seed={9} />
      <Badge x={1640} y={640} value="7" start={A7} />
      <Chime at={at(scene, 5, 0.94)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sm = polyPts(1380, 552, 92, 6);
  return (
    <Bg>
      <Card x={140} y={170} w={780} start={at(scene, 0, 0.1)} color={GRN} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', minHeight: 520, padding: '30px 24px' }}>
        1. Count the points the games must hand out
        <div style={{ color: VIO, marginTop: 24 }}>→ forces draws</div>
      </Card>
      <Card x={1000} y={170} w={780} start={at(scene, 1, 0.1)} color={GRN} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', minHeight: 520, padding: '30px 24px' }}>
        2. Can the few decisive games still pull every team apart?
      </Card>
      <div style={{ opacity: ease(f, at(scene, 1, 0.5), 14) }}>
        <League pts={sm} r={26} size={30} labels={false} w={3} aw={6} arrows={[[0, 1, at(scene, 1, 0.55)], [0, 2, at(scene, 1, 0.65)], [1, 2, at(scene, 1, 0.75)], [3, 4, at(scene, 1, 0.85)]]} />
      </div>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-points': Points,
  'sol1-seats': Seats,
  'sol1-build': Build,
  sol2: Sol2,
  'sol2-build': Build2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail: six teams, "?" pills, a few win arrows ----------
export const Thumb: React.FC = () => {
  const c: P = [340, 330];
  const T = polyPts(c[0], c[1], 200, 6);
  const B = range(6).map((i) => bpos(T, i, c, 88));
  const arrows: [number, number][] = [[0, 1], [3, 4], [1, 2]];
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Is <span style={{ color: ERR }}>8</span></span>, 'Enough?']}>
      <svg viewBox="0 0 680 660" style={{ width: '100%', height: '100%' }}>
        {pairs(6).map(([a, b], k) => (
          <Edge key={k} a={T[a]} b={T[b]} r={40} w={5} color="#cfd6dc" />
        ))}
        {arrows.map(([a, b], k) => (
          <Edge key={`a${k}`} a={T[a]} b={T[b]} r={40} w={11} color={VIO} arrow />
        ))}
        {T.map((p, i) => (
          <Disc key={i} p={p} r={40} kinds={[[-1000, 'green']]} labels={[[-1000, LET[i]]]} size={48} />
        ))}
        {B.map((p, i) => (
          <g key={i}>
            <rect x={p[0] - 44} y={p[1] - 34} width={88} height={68} rx={22} fill="#fff" stroke={VIO} strokeWidth={6} />
            <text x={p[0]} y={p[1] + 3} fontSize={50} fontWeight={900} textAnchor="middle" dominantBaseline="central" fill={C.muted} fontFamily="inherit">?</text>
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};
