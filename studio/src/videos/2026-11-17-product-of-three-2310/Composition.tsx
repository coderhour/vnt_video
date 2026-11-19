import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Answer } from '../../lib/ui';
import {
  ACC, Arrow, Badge, BX, Box, BoxDots, Capsule, Card, ChoiceRow, Chime, Dot, ERR, FigP, MarkIcon, MiniBoxes, OK, PC, PRIMES, PX, Rw, SLUG, ShapeCard, ShapeRow, Slot, Stg, Strike, TICK, CHIME,
  Tag, Vis, W, WayCard, X, Fx,
} from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const NEVER = [1e9, 1e9, 1e9, 1e9, 1e9];
const NOW = [-99, -99, -99, -99, -99];

// ---------- the question card ----------
const QCard: React.FC<{ x?: number; y?: number; w?: number; size?: number; m?: { a?: number; b?: number; c?: number } }> = ({ x = 120, y = 140, w = 1680, size = 46, m = {} }) => (
  <Card x={x} y={y} w={w} start={-99} style={{ padding: '22px 36px' }}>
    <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
      In how many ways can 2310 be written as a <Mark on={m.a ?? 1e9}>product of three whole numbers</Mark>, <Mark on={m.b ?? 1e9}>each greater than 1</Mark>? The order does not matter, so{' '}
      <Mark on={m.c ?? 1e9}>2 × 3 × 385</Mark> and 3 × 2 × 385 count once.
    </div>
  </Card>
);

/** Number tiles in a row: `2 × 3 × 385`. */
const Tile: React.FC<{ n: string; size?: number; o?: number; color?: string }> = ({ n, size = 48, o = 1, color = ACC }) => (
  <span style={{ display: 'inline-block', background: '#fff', border: `5px solid ${color}`, borderRadius: 18, padding: '2px 22px', fontSize: size, fontWeight: 900, opacity: o, minWidth: 40, textAlign: 'center' }}>{n}</span>
);
const TileRow: React.FC<{ nums: string[]; x: number; y: number; start: number; size?: number; c?: boolean; times?: boolean; color?: string }> = ({ nums, x, y, start, size = 48, c, times, color }) => (
  <Rw x={x} y={y} c={c} gap={14}>
    {nums.map((n, i) => (
      <Fx key={i} start={start} style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
        {times && i > 0 && <span style={{ fontSize: size, fontWeight: 800, color: C.muted }}>×</span>}
        <Tile n={n} size={size} color={color} />
      </Fx>
    ))}
  </Rw>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <QCard />
      <ChoiceRow x={190} y={398} size={46} starts={NOW} />
      <WayCard x={120} y={500} n={2} pulse={l(0, 0.5)} wobble={l(0, 0.9)} />
      <WayCard x={1000} y={500} n={3} pulse={l(0, 0.7)} wobble={l(0, 0.9)} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const rows = [['2', '3', '385'], ['3', '2', '385'], ['385', '2', '3']];
  return (
    <Bg>
      <QCard m={{ a: l(1, 0.4), b: l(1, 0.72), c: l(2, 0.3) }} />
      <ChoiceRow x={190} y={398} size={46} starts={NOW} pulse={[l(3, 0.4), l(3, 0.5), l(3, 0.6), l(3, 0.71), l(3, 0.82)]} />
      <WayCard x={1380} y={410} n={2} s={0.5} />
      <WayCard x={1380} y={590} n={3} s={0.5} />
      {rows.map((r, i) => (
        <TileRow key={i} nums={r} x={160} y={590 + i * 92} start={l(2, [0.32, 0.55, 0.7][i])} times />
      ))}
      <Tag x={680} y={640} start={l(2, 0.78)} color={OK} size={44}>all the same way: counts once</Tag>
      <div style={{ opacity: 0 * f }} />
    </Bg>
  );
};

// ---------- asked ----------
const Strip: React.FC = () => (
  <Card x={120} y={140} w={1680} start={-99} style={{ padding: '14px 36px', display: 'flex', alignItems: 'center', gap: 36 }}>
    <Tex tex="2310 = {?} \times {?} \times {?}" size={50} />
    <div style={{ fontSize: 44, fontWeight: 800, color: C.muted }}>each bigger than one · order doesn't matter</div>
  </Card>
);
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const ord = [[0, 1, 2], [1, 0, 2], [2, 1, 0]];
  const nums = ['2', '3', '385'];
  const slotX = [610, 810, 1060];
  const s1 = ease(f, l(1, 0.35), 18);
  const s2 = ease(f, l(1, 0.6), 18);
  const posOf = (i: number) => {
    const a = slotX[ord[0].indexOf(i)];
    const b = slotX[ord[1].indexOf(i)];
    const c = slotX[ord[2].indexOf(i)];
    return lerp(lerp(a, b, s1), c, s2);
  };
  return (
    <Bg>
      <Strip />
      <Vis b={l(1, 0)}>
        <Rw x={800} y={400} c>
          <Fx start={l(0, 0.1)}>
            <Strike at={l(0, 0.62)}>
              <Tex tex="2310 \times \textcolor{#ef4343}{1} \times \textcolor{#ef4343}{1}" size={64} />
            </Strike>
          </Fx>
        </Rw>
        <MarkIcon ok={false} size={80} x={1150} y={360} start={l(0, 0.66)} />
        <Tag x={1250} y={365} start={l(0, 0.7)} color={ERR} size={48}>no 1s</Tag>
      </Vis>
      <Vis a={l(1, 0.05)}>
        <div style={{ position: 'absolute', left: 430, top: 440, width: 760, height: 190, borderRadius: 36, border: `6px solid ${OK}`, background: 'rgba(33,196,93,0.08)' }} />
        {nums.map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: posOf(i) - 90 + 20, top: 505, width: 160, textAlign: 'center' }}>
            <Tile n={n} size={56} />
          </div>
        ))}
        <Tag x={810} y={660} c start={l(1, 0.75)} color={OK} size={48}>1 set of 3 = 1 way</Tag>
      </Vis>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={80} w={1240} y={150} size={44} />
    <ChoiceRow x={110} y={470} size={46} starts={NOW} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </Bg>
);

// ---------- sol1-primes ----------
const Node: React.FC<{ x: number; y: number; t: string; start: number; end?: number; size?: number }> = ({ x, y, t, start, end, size = 56 }) => (
  <Rw x={x} y={y} c>
    <Fx start={start} end={end} style={{ background: '#fff', borderRadius: 20, padding: '2px 26px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>{t}</Fx>
  </Rw>
);
const TLine: React.FC<{ a: [number, number]; b: [number, number]; start: number; end?: number }> = ({ a, b, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  return (
    <Stg>
      <line x1={a[0]} y1={a[1]} x2={lerp(a[0], b[0], o ? 1 : 0)} y2={lerp(a[1], b[1], o ? 1 : 0)} stroke="#b9c0cf" strokeWidth={5} strokeLinecap="round" opacity={o} />
    </Stg>
  );
};

const TREE: Record<number, [number, number]> = { 2: [560, 560], 5: [840, 560], 3: [1060, 560], 7: [1250, 720], 11: [1510, 720] };
const Sol1Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const t0 = l(3, 0.04);
  const fly = ease(f, t0, 26);
  const arrived = f >= t0 + 26;
  const rootO = 1 - ease(f, t0, 10);
  const when: Record<number, number> = { 2: l(1, 0.55), 5: l(1, 0.58), 3: l(2, 0.25), 7: l(2, 0.62), 11: l(2, 0.66) };
  return (
    <Bg>
      <Vis b={t0}>
        <Node x={960} y={230} t="2310" start={l(0, 0.25)} size={64} />
        <Tag x={1100} y={190} start={l(0, 0.5)} end={l(1, 0)} color={C.primary} size={40}>primes = building blocks</Tag>
        <Tag x={1100} y={190} start={l(1, 0.1)} end={t0} color={C.amber} size={40}>ends in 0 → ÷ 10</Tag>
        <TLine a={[930, 270]} b={[700, 350]} start={l(1, 0.3)} />
        <TLine a={[990, 270]} b={[1220, 350]} start={l(1, 0.78)} />
        <Node x={700} y={390} t="10" start={l(1, 0.3)} />
        <Node x={1220} y={390} t="231" start={l(1, 0.78)} />
        <TLine a={[670, 430]} b={[570, 520]} start={l(1, 0.55)} />
        <TLine a={[730, 430]} b={[830, 520]} start={l(1, 0.58)} />
        <TLine a={[1190, 430]} b={[1075, 520]} start={l(2, 0.25)} />
        <TLine a={[1250, 430]} b={[1370, 520]} start={l(2, 0.3)} />
        <Node x={1390} y={560} t="77" start={l(2, 0.3)} />
        <TLine a={[1360, 600]} b={[1270, 690]} start={l(2, 0.62)} />
        <TLine a={[1420, 600]} b={[1500, 690]} start={l(2, 0.66)} />
      </Vis>
      {!arrived &&
        PRIMES.map((p) => {
          const [tx, ty] = TREE[p];
          const x = lerp(tx, PX[p], fly);
          const y = lerp(ty, 300, fly);
          return <Dot key={p} x={x} y={y} p={p} o={ease(f, when[p], 10)} />;
        })}
      <FigP start={t0 + 22} />
      <Tag x={1260} y={268} start={l(3, 0.72)} color={ACC} size={46}>5 different primes</Tag>
      <div style={{ opacity: 0 * rootO }} />
    </Bg>
  );
};

// ---------- sol1-groups ----------
const CAP = [
  { x: 560, w: 190 },
  { x: 900, w: 190 },
  { x: 1300, w: 400 },
];
const GTARGET: Record<number, [number, number]> = { 2: [560, 560], 3: [900, 560], 5: [1180, 560], 7: [1300, 560], 11: [1420, 560] };
const Sol1Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const go: Record<number, number> = { 2: l(1, 0.08), 3: l(1, 0.16), 5: l(1, 0.3), 7: l(1, 0.34), 11: l(1, 0.38) };
  const lift = ease(f, l(2, 0.52), 10) * (1 - ease(f, l(2, 0.86), 10)); // dot 2 lifts out of capsule 1 and back
  const pos: Record<number, [number, number]> = {};
  for (const p of PRIMES) {
    const k = ease(f, go[p], 18);
    pos[p] = [lerp(PX[p], GTARGET[p][0], k), lerp(300, GTARGET[p][1], k)];
  }
  pos[2] = [pos[2][0], pos[2][1] - lift * 120];
  const ao = 1 - ease(f, l(1, 0.05), 8);
  return (
    <Bg>
      <FigP pos={pos} xo={1 - ease(f, l(1, 0.05), 10)} />
      {CAP.map((c, i) => (
        <Capsule key={i} x={c.x} y={560} w={c.w} o={ease(f, l(0, 0.25 + i * 0.1), 12)} color={i === 0 && lift > 0.5 ? ERR : 'rgba(51,51,51,0.4)'} dashed={i === 0 && lift > 0.5} />
      ))}
      <Tag x={930} y={424} c start={l(0, 0.3)} end={l(2, 0)} color={ACC} size={46}>3 factors</Tag>
      {PRIMES.map((p) => (
        <Fx key={p} start={l(0, 0.5)} end={l(1, 0.05)} style={{ position: 'absolute', left: PX[p] - 20, top: 362 }}>
          <svg width={40} height={64} viewBox="0 0 40 64"><path d="M20 4 L20 52 M6 38 L20 54 L34 38" stroke="#9aa3b5" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </Fx>
      ))}
      <Rw x={560} y={680} c><W size={64} color={PC[2]} start={l(1, 0.15)} end={l(2, 0.52)}>2</W></Rw>
      <Rw x={900} y={680} c><W size={64} color={PC[3]} start={l(1, 0.22)}>3</W></Rw>
      <Rw x={1300} y={680} c><X tex="5 \times 7 \times 11 = 385" size={50} start={l(1, 0.42)} /></Rw>
      <Tag x={1300} y={428} c start={l(1, 0.6)} color={C.primary} size={44}>team up</Tag>
      <Tag x={930} y={788} c start={l(2, 0.04)} end={l(2, 0.45)} color={ACC} size={46}>5 primes → 3 groups</Tag>
      <Vis a={l(2, 0.55)} b={l(2, 0.9)}>
        <Rw x={560} y={680} c><Tex tex="= 1" size={56} color={ERR} /></Rw>
        <Rw x={560} y={760} c><W size={40} color={ERR}>empty → factor is 1</W></Rw>
        <MarkIcon ok={false} size={64} x={660} y={648} start={l(2, 0.58)} />
      </Vis>
      <div style={{ opacity: 0 * ao }} />
    </Bg>
  );
};

// ---------- sol1-shapes ----------
const Sol1Shapes: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Tag x={960} y={178} c start={l(0, 0.25)} color={ACC} size={44}>5 primes · 3 groups · at least 1 prime each</Tag>
      <ShapeCard x={140} y={270} w={760} h={250} groups={[3, 1, 1]} title="3 + 1 + 1" start={l(1, 0.35)} />
      <ShapeCard x={1020} y={270} w={760} h={250} groups={[2, 2, 1]} title="2 + 2 + 1" start={l(1, 0.7)} />
      <ShapeCard x={140} y={570} w={760} h={250} groups={[4, 1, 0]} title="4 + 1 + ?" start={l(2, 0.3)} strike={l(2, 0.78)} sub={<div style={{ position: 'absolute', right: 26, top: 24, fontSize: 40, fontWeight: 800, color: ERR }}>too few left</div>} />
      <ShapeCard x={1020} y={570} w={760} h={250} groups={[5, 0, 0]} title="5 + ? + ?" start={l(2, 0.5)} strike={l(2, 0.82)} />
    </Bg>
  );
};

// ---------- sol1-count ----------
const colX = (k: number) => 310 + k * 62;
const rowY = (k: number) => 490 + k * 60;
const PairCard: React.FC<{ x: number; y: number; a: [number, number]; b: [number, number]; start: number; hot?: number }> = ({ x, y, a, b, start, hot }) => {
  const f = useCurrentFrame();
  const hl = hot !== undefined ? ease(f, hot, 10) : 0;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 270, height: 124, background: '#fff', borderRadius: 24, boxShadow: '0 4px 16px rgba(30,40,80,0.10)', opacity: ease(f, start, 12) }}>
      {[a, b].map((g, gi) => (
        <div key={gi}>
          <Capsule x={67 + gi * 136} y={62} w={118} h={64} color={gi === 0 ? ACC : 'rgba(51,51,51,0.4)'} o={1} />
          {g.map((p, k) => (
            <Dot key={p} x={67 + gi * 136 + (k - 0.5) * 52} y={62} p={p} size={44} />
          ))}
        </div>
      ))}
      <div style={{ position: 'absolute', inset: 0, borderRadius: 24, boxShadow: `0 0 0 ${6 * hl}px ${OK}`, opacity: hl }} />
    </div>
  );
};

const Sol1Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const fin = l(5, 0.02);
  const cells: { r: number; c: number }[] = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) cells.push({ r, c });
  const mirror = ease(f, l(1, 0.55), 14);
  const ring = (i: number) => {
    const a = l(2, 0.15 + i * 0.1);
    return f >= a && f < a + 26;
  };
  return (
    <Bg>
      <Vis b={fin}>
        {/* left: 3 + 1 + 1 */}
        <Rw x={500} y={175} c><W size={58} start={l(0, 0.08)} color={ACC}>3 + 1 + 1</W></Rw>
        <div style={{ opacity: ease(f, l(0, 0.1), 12) }}>
          <ShapeRow cx={500} y={290} groups={[3, 1, 1]} glow={f >= l(0, 0.35) ? [1, 2] : []} />
        </div>
        <Tag x={388} y={338} c start={l(0, 0.55)} end={l(1, 0.02)} color={C.muted} size={36}>team</Tag>
        <Tag x={620} y={338} c start={l(0, 0.35)} end={l(1, 0.02)} color={ACC} size={36}>loners</Tag>
        <Vis a={l(1, 0.05)}>
          <Rw x={225} y={380} c><W size={36} color={C.muted}>1st loner</W></Rw>
          <Rw x={colX(2)} y={380} c><W size={36} color={C.muted}>2nd loner</W></Rw>
          {PRIMES.map((p, k) => (
            <div key={p}>
              <Dot x={colX(k)} y={430} p={p} size={44} />
              <Dot x={225} y={rowY(k)} p={p} size={44} />
            </div>
          ))}
          {cells.map(({ r, c }) => {
            const diag = r === c;
            const low = r > c;
            const idx = r * 5 + c;
            const a = ease(f, l(1, 0.22 + 0.2 * (idx / 25)), 8);
            return (
              <div key={idx} style={{ position: 'absolute', left: colX(c) - 26, top: rowY(r) - 26, width: 52, height: 52, borderRadius: 12, boxSizing: 'border-box', background: diag ? '#eceff5' : low ? `rgba(123,97,255,${0.55 - 0.43 * mirror})` : 'rgba(123,97,255,0.55)', border: diag ? '3px dashed #c4cad6' : 'none', opacity: diag ? 1 : a }} />
            );
          })}
        </Vis>
        <Rw x={620} y={520}><X tex="5 \times 4 = 20" size={50} start={l(1, 0.36)} /></Rw>
        <Rw x={620} y={620}><X tex="20 \div 2 = 10" size={50} start={l(1, 0.6)} /></Rw>
        <Badge x={780} y={730} start={l(1, 0.84)} color={C.primary}>10 ways</Badge>

        {/* right: 2 + 2 + 1 */}
        <Rw x={1430} y={175} c><W size={58} start={l(2, 0.04)} color={ACC}>2 + 2 + 1</W></Rw>
        <div style={{ opacity: ease(f, l(2, 0.04), 12) }}>
          <ShapeRow cx={1430} y={290} groups={[2, 2, 1]} glow={[2]} />
        </div>
        <Vis a={l(2, 0.1)}>
          {PRIMES.map((p, i) => (
            <Dot key={p} x={1230 + i * 100} y={410} p={p} size={56} ring={ring(i)} o={f > l(3, 0.02) && p === 2 ? 1 : 1} />
          ))}
        </Vis>
        <Tag x={1430} y={462} c start={l(2, 0.78)} end={l(3, 0.3)} color={C.primary} size={44}>5 choices</Tag>
        <Vis a={l(3, 0.1)}>
          <Rw x={1230} y={480} c><W size={36} color={ACC}>loner</W></Rw>
        </Vis>
        <PairCard x={1010} y={520} a={[3, 5]} b={[7, 11]} start={l(3, 0.38)} hot={l(3, 0.78)} />
        <PairCard x={1295} y={520} a={[3, 7]} b={[5, 11]} start={l(3, 0.52)} hot={l(3, 0.82)} />
        <PairCard x={1580} y={520} a={[3, 11]} b={[5, 7]} start={l(3, 0.66)} hot={l(3, 0.86)} />
        <Tag x={1010} y={652} start={l(3, 0.5)} color={C.primary} size={44}>3 choices</Tag>
        <Rw x={1010} y={790}><X tex="5 \times 3 = 15" size={50} start={l(4, 0.2)} /></Rw>
        <Badge x={1640} y={790} start={l(4, 0.65)} color={C.primary}>15 ways</Badge>
      </Vis>
      <Vis a={fin}>
        <Confetti x={800} y={420} start={l(5, 0.8)} seed={7} />
        <Rw x={760} y={440} c><X tex="10 + 15 = 25" size={80} start={fin + 4} /></Rw>
        <Answer x={1470} y={440} value="C" start={l(5, 0.84)} chime={CHIME} />
      </Vis>
    </Bg>
  );
};

// ---------- sol2 ----------
const BoxLabel: React.FC<{ x: number; t: string; start: number; end?: number; size?: number; color?: string }> = ({ x, t, start, end, size = 48, color = C.muted }) => (
  <Rw x={x} y={522} c><W size={size} color={color} start={start} end={end}>{t}</W></Rw>
);
const RR: React.FC<{ y: number; label?: string; tex: string; start: number; end?: number; color?: string }> = ({ y, label, tex, start, end, color }) => (
  <Rw x={1260} y={y} gap={18}>
    {label && <W size={40} color={C.muted} start={start} end={end}>{label}</W>}
    <X tex={tex} size={46} start={start} end={end} color={color} />
  </Rw>
);
const SOL2_FINAL: Record<number, [number, number]> = { 2: [BX[0] + 150, 432], 3: [BX[1] + 150, 432], 5: [BX[2] + 150 - 78, 432], 7: [BX[2] + 150, 432], 11: [BX[2] + 150 + 78, 432] };

const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const gone = l(6, 0);
  const drop = (p: number) => ease(f, l(6, 0.1 + 0.05 * PRIMES.indexOf(p)), 20);
  const sweep = (i: number) => f >= l(1, 0.12 + 0.07 * i) && f < l(1, 0.12 + 0.07 * (i + 1));
  const orders = [['2', '3', '385'], ['2', '385', '3'], ['3', '2', '385'], ['3', '385', '2'], ['385', '2', '3'], ['385', '3', '2']];
  return (
    <Bg>
      {BX.map((x, i) => (
        <Box key={i} x={x} y={260} o={ease(f, l(0, 0.25 + 0.12 * i), 12)} color={i === 2 && f >= l(6, 0.1) ? ACC : '#9aa3b5'} />
      ))}
      <BoxLabel x={BX[0] + 150} t="1st" start={l(0, 0.3)} end={l(6, 0.4)} />
      <BoxLabel x={BX[1] + 150} t="2nd" start={l(0, 0.4)} end={l(6, 0.4)} />
      <BoxLabel x={BX[2] + 150} t="3rd" start={l(0, 0.5)} end={l(6, 0.4)} />
      <Vis a={l(0, 0.6)} b={l(6, 0.4)}>
        <Rw x={710} y={582} c><W size={44} color={C.muted}>the 3 factors</W></Rw>
      </Vis>
      {/* primes hover above, then drop in */}
      {PRIMES.map((p, i) => {
        const [fx, fy] = SOL2_FINAL[p];
        const d = drop(p);
        return <Dot key={p} x={lerp(PX[p] - 200 + 40 * i, fx, d)} y={lerp(192, fy, d)} p={p} o={ease(f, l(1, 0.02 + 0.02 * i), 10)} ring={sweep(i)} />;
      })}
      {/* right panel */}
      <Vis b={gone}>
        <Tag x={1260} y={148} start={l(1, 0.1)} end={l(1, 0.9)} color={ACC} size={40}>each prime: 3 choices</Tag>
        <RR y={270} tex="3 \times 3 \times 3 \times 3 \times 3 = 243" start={l(1, 0.7)} />
        <RR y={350} label="all in one box:" tex="3" start={l(2, 0.5)} />
        <RR y={430} label="pick the pair:" tex="3" start={l(3, 0.3)} />
        <RR y={510} tex="2 \times 2 \times 2 \times 2 \times 2 = 32" start={l(4, 0.1)} />
        <RR y={590} tex="32 - 2 = 30" start={l(4, 0.45)} />
        <RR y={670} tex="3 \times 30 = 90" start={l(4, 0.75)} />
        <RR y={750} tex="243 - 3 - 90 = 150" start={l(5, 0.35)} />
        <Tag x={1260} y={792} start={l(5, 0.7)} color={C.primary} size={40}>150 ordered lists</Tag>
      </Vis>
      {/* mini pictures */}
      <Vis a={l(2, 0.1)} b={l(3, 0)}>
        {range(3).map((i) => (
          <MiniBoxes key={i} x={BX[i] - 10} y={620} w={320} assign={[i, i, i, i, i]} empty={[0, 1, 2].filter((b) => b !== i)} o={ease(f, l(2, 0.15 + 0.2 * i), 10)} />
        ))}
        <Rw x={710} y={780} c><W size={44} color={C.muted} start={l(2, 0.8)}>one box only</W></Rw>
      </Vis>
      <Vis a={l(3, 0.1)} b={l(4, 0.4)}>
        <MiniBoxes x={BX[0] - 10} y={620} w={320} assign={[0, 1, 0, 1, 0]} empty={[2]} o={ease(f, l(3, 0.15), 10)} />
        <MiniBoxes x={BX[1] - 10} y={620} w={320} assign={[0, 2, 0, 2, 0]} empty={[1]} o={ease(f, l(3, 0.3), 10)} />
        <MiniBoxes x={BX[2] - 10} y={620} w={320} assign={[1, 2, 1, 2, 1]} empty={[0]} o={ease(f, l(3, 0.45), 10)} />
        <Tag x={710} y={750} c start={l(3, 0.62)} color={ACC} size={44}>each prime: 2 choices</Tag>
      </Vis>
      <Vis a={l(4, 0.4)} b={l(5, 0)}>
        <MiniBoxes x={BX[0] - 10} y={620} w={320} assign={[0, 0, 0, 0, 0]} empty={[1, 2]} o={0.5} />
        <MiniBoxes x={BX[1] - 10} y={620} w={320} assign={[1, 1, 1, 1, 1]} empty={[0, 2]} o={0.5} />
        <Tag x={710} y={750} c start={l(4, 0.5)} color={ERR} size={44}>the 2 with an empty box</Tag>
      </Vis>
      {/* L7: labels + note */}
      <BoxLabel x={BX[0] + 150} t="2" start={l(6, 0.45)} size={62} color={C.ink} />
      <BoxLabel x={BX[1] + 150} t="3" start={l(6, 0.45)} size={62} color={C.ink} />
      <BoxLabel x={BX[2] + 150} t="385" start={l(6, 0.45)} size={62} color={C.ink} />
      <Vis a={l(6, 0.6)} b={l(7, 0)}>
        <div style={{ position: 'absolute', left: 1300, top: 300, width: 540, fontSize: 48, fontWeight: 800, color: ACC, lineHeight: 1.3 }}>never equal: they share no prime</div>
      </Vis>
      {/* L8 */}
      <Vis a={l(7, 0.02)} b={l(8, 0)}>
        {orders.map((o, i) => (
          <TileRow key={i} nums={o} x={1300} y={240 + i * 74} start={l(7, 0.08 + 0.07 * i)} size={44} />
        ))}
        <Rw x={1300} y={690}><X tex="3 \times 2 \times 1 = 6" size={46} start={l(7, 0.5)} /></Rw>
        <Rw x={1300} y={770}><X tex="150 \div 6 = 25" size={46} start={l(7, 0.76)} color={OK} /></Rw>
      </Vis>
      <Vis a={l(7, 0.85)} b={l(8, 0)}>
        <Rw x={1830} y={770} c><MarkIcon ok size={64} start={l(7, 0.86)} /></Rw>
      </Vis>
      <Vis a={l(8, 0.2)}>
        <Card x={180} y={640} w={1060} start={l(8, 0.2)} style={{ fontSize: 46, fontWeight: 800, textAlign: 'center', textWrap: 'balance' }}>
          Lots of shapes? <span style={{ color: ACC }}>Boxes count them all at once.</span>
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- hook ----------
const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const w2 = f >= l(1, 0.45);
  const w3 = f >= l(1, 0.7);
  return (
    <Bg>
      <Box x={140} y={200} o={ease(f, l(0, 0.1), 12)} />
      <Box x={520} y={200} o={ease(f, l(0, 0.14), 12)} />
      <Rw x={290} y={474} c><W size={48} color={C.muted} start={l(0, 0.12)}>1st</W></Rw>
      <Rw x={670} y={474} c><W size={48} color={C.muted} start={l(0, 0.14)}>2nd</W></Rw>
      <Rw x={140} y={580}><X tex="2 \times 2 \times 2 \times 2 \times 2 = 32" size={50} start={l(0, 0.45)} /></Rw>
      <Rw x={140} y={670}><X tex="32 - 2 = 30" size={50} start={l(0, 0.7)} /></Rw>
      <Rw x={560} y={670}><W size={40} color={C.muted} start={l(0, 0.75)}>the 2 with an empty box</W></Rw>
      <Rw x={140} y={760}><X tex="30 \div 2 = 15" size={50} start={l(1, 0.1)} /></Rw>
      <WayCard x={1230} y={170} n={2} s={0.7} val={w2 ? '15' : '?'} />
      <WayCard x={1230} y={440} n={3} s={0.7} val={w3 ? '25' : '?'} win={f >= l(1, 0.8)} />
      <Rw x={1510} y={760} c><X tex="25 > 15" size={64} start={l(1, 0.82)} color={OK} /></Rw>
      <Chime at={l(1, 0.9)} />
    </Bg>
  );
};

// ---------- traps ----------
const TC: React.FC<{ y: number; start: number; chip: string; val: string; ok?: boolean; children: React.ReactNode }> = ({ y, start, chip, val, children }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={120} y={y} w={1680} start={start} style={{ height: 112, padding: 0, borderRadius: 26, border: `4px solid ${ERR}55` }}>{null}</Card>
      <div style={{ position: 'absolute', left: 150, top: y + 20, display: 'flex', alignItems: 'center', gap: 12, opacity: ease(f, start, 12), background: 'rgba(239,67,67,0.10)', borderRadius: 20, padding: '2px 22px', fontSize: 52, fontWeight: 900, color: ERR }}>
        <span style={{ color: C.muted, fontSize: 38 }}>{chip}</span>
        {val}
      </div>
      <div style={{ opacity: ease(f, start + 6, 12) }}>{children}</div>
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const Y = [150, 272, 394, 516, 638];
  return (
    <Bg>
      <TC y={Y[0]} start={l(0, 0.1)} chip="A" val="10">
        <ShapeRow cx={600} y={Y[0] + 56} groups={[3, 1, 1]} />
        <Rw x={850} y={Y[0] + 56}><W size={50} start={l(0, 0.3)}>10 ways</W></Rw>
        <Fx start={l(0, 0.5)} style={{ position: 'absolute', left: 0, top: 0 }}><ShapeRow cx={1310} y={Y[0] + 56} groups={[2, 2, 1]} o={0.35} /></Fx>
        <Rw x={1565} y={Y[0] + 56}><W size={44} color={C.muted} start={l(0, 0.55)}>forgot</W></Rw>
        <MarkIcon ok={false} size={64} x={1710} y={Y[0] + 24} start={l(0, 0.75)} />
      </TC>
      <TC y={Y[1]} start={l(1, 0.1)} chip="B" val="15">
        <ShapeRow cx={600} y={Y[1] + 56} groups={[2, 2, 1]} />
        <Rw x={850} y={Y[1] + 56}><W size={50} start={l(1, 0.3)}>15 ways</W></Rw>
        <Fx start={l(1, 0.5)} style={{ position: 'absolute', left: 0, top: 0 }}><ShapeRow cx={1310} y={Y[1] + 56} groups={[3, 1, 1]} o={0.35} /></Fx>
        <Rw x={1565} y={Y[1] + 56}><W size={44} color={C.muted} start={l(1, 0.55)}>forgot</W></Rw>
        <MarkIcon ok={false} size={64} x={1710} y={Y[1] + 24} start={l(1, 0.75)} />
      </TC>
      <Vis a={l(1, 0.82)}>
        <Rw x={960} y={795} c gap={24}>
          <Tex tex="10 + 15 = 25" size={56} color={OK} />
          <MarkIcon ok size={56} start={l(1, 0.85)} />
        </Rw>
      </Vis>
      <TC y={Y[2]} start={l(2, 0.1)} chip="D" val="60">
        <Rw x={500} y={Y[2] + 56}><X tex="10 \times 6 = 60" size={50} start={l(2, 0.5)} /></Rw>
        <Rw x={940} y={Y[2] + 56}><W size={44} color={C.muted} start={l(2, 0.35)}>10 splits, each in 6 orders</W></Rw>
        <MarkIcon ok={false} size={64} x={1710} y={Y[2] + 24} start={l(2, 0.8)} />
      </TC>
      <TC y={Y[3]} start={l(3, 0.1)} chip="E" val="150">
        <div style={{ position: 'absolute', left: 520, top: Y[3] + 10 }}>
          <MiniBoxes x={0} y={0} w={220} assign={[0, 1, 2, 0, 1]} o={1} />
        </div>
        <Rw x={760} y={Y[3] + 56}><W size={44} color={ERR} start={l(3, 0.3)}>orders still counted</W></Rw>
        <MarkIcon ok={false} size={56} x={1175} y={Y[3] + 28} start={l(3, 0.45)} />
        <Rw x={1290} y={Y[3] + 56}><X tex="150 \div 6 = 25" size={50} start={l(3, 0.6)} color={OK} /></Rw>
        <MarkIcon ok size={56} x={1710} y={Y[3] + 28} start={l(3, 0.75)} />
      </TC>
      <Card x={120} y={Y[4]} w={1680} start={l(4, 0.2)} color={OK} style={{ height: 112, padding: '0 40px', display: 'flex', alignItems: 'center', fontSize: 46, fontWeight: 900, justifyContent: 'center' }}>
        List every shape → count groups of primes, not numbers
      </Card>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x?: number; w?: number; y?: number; start: number; size?: number }> = ({ x = 120, w = 1680, y = 580, start, size = 48 }) => (
  <Card x={x} y={y} w={w} start={start} style={{ padding: '22px 36px' }}>
    <div style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3 }}>
      In how many ways can 30030 be written as a product of three whole numbers, each greater than 1? (The order does not matter.)
    </div>
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Rw x={960} y={250} c gap={20}>
        <X tex="2310" size={70} start={l(0, 0.28)} />
        <X tex="\times" size={70} start={l(0, 0.35)} />
        <Fx start={l(0, 0.45)}><Dot x={32} y={32} p={13} size={64} /><span style={{ display: 'inline-block', width: 64, height: 64 }} /></Fx>
        <X tex="= 30030" size={70} start={l(0, 0.72)} />
      </Rw>
      <FigP y={450} label="30030 =" plus13 dotsAt={l(0, 0.5)} start={l(0, 0.6)} />
      <VCard start={l(1, 0.1)} />
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard x={80} w={1240} y={160} size={46} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const Arcs: React.FC<{ from: number; to: number[]; xs: number[]; y: number; start: number; color: string; h?: number }> = ({ from, to, xs, y, start, color, h = 34 }) => {
  const f = useCurrentFrame();
  return (
    <Stg>
      {to.map((t, i) => {
        const a = xs[from];
        const b = xs[t];
        const hh = h + (Math.abs(t - from) - 1) * 12;
        const o = ease(f, start + i * 9, 10);
        return <path key={t} d={`M${a},${y - 30} C${a},${y - 30 - hh * 1.4} ${b},${y - 30 - hh * 1.4} ${b},${y - 30}`} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o} />;
      })}
    </Stg>
  );
};

const VA: Record<string, number> = { a: 120, b: 700, c: 1280 };
const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const fin = l(5, 0.02);
  const six = [2, 3, 5, 7, 11, 13];
  const xs = range(6).map((k) => 1550 + (k - 2.5) * 78);
  return (
    <Bg>
      <FigP y={196} label="30030 =" plus13 size={56} />
      <Vis b={fin}>
        <ShapeCard x={VA.a} y={290} w={540} h={250} groups={[4, 1, 1]} title="4 + 1 + 1" start={l(0, 0.35)} />
        <ShapeCard x={VA.b} y={290} w={540} h={250} groups={[3, 2, 1]} title="3 + 2 + 1" start={l(0, 0.55)} />
        <ShapeCard x={VA.c} y={290} w={540} h={250} groups={[2, 2, 2]} title="2 + 2 + 2" start={l(0, 0.75)} />
        {/* 4 + 1 + 1 */}
        <Rw x={VA.a + 270} y={640} c><X tex="6 \times 5 \div 2 = 15" size={50} start={l(1, 0.6)} /></Rw>
        <Badge x={VA.a + 482} y={322} start={l(1, 0.85)} size={40}>15</Badge>
        {/* 3 + 2 + 1 */}
        <Rw x={VA.b + 270} y={600} c><W size={44} start={l(2, 0.3)}>loner: 6 choices</W></Rw>
        <Rw x={VA.b + 270} y={648} c><W size={44} start={l(2, 0.62)}>pair from the other 5</W></Rw>
        <Rw x={VA.b + 270} y={696} c><W size={44} start={l(2, 0.85)}>last 3 team up</W></Rw>
        <Rw x={VA.b + 270} y={752} c><X tex="5 \times 4 \div 2 = 10" size={46} start={l(3, 0.3)} /></Rw>
        <Rw x={VA.b + 270} y={806} c><X tex="6 \times 10 = 60" size={46} start={l(3, 0.62)} /></Rw>
        <Badge x={VA.b + 482} y={322} start={l(3, 0.85)} size={40}>60</Badge>
        {/* 2 + 2 + 2 */}
        {six.map((p, k) => (
          <Dot key={p} x={xs[k]} y={730} p={p} size={52} o={ease(f, l(4, 0.05), 10)} grey={f >= l(4, 0.5) && k < 2 && false} />
        ))}
        <Arcs from={0} to={[1, 2, 3, 4, 5]} xs={xs} y={730} start={l(4, 0.08)} color={PC[2]} h={22} />
        <Vis a={l(4, 0.38)}>
          <div style={{ position: 'absolute', left: xs[0] - 38, top: 692, width: 158, height: 76, borderRadius: 38, border: '4px solid rgba(51,51,51,0.45)', boxSizing: 'border-box' }} />
        </Vis>
        <Tag x={VA.c + 270} y={548} c start={l(4, 0.38)} end={l(4, 0.52)} color={PC[2]} size={40}>5 ways</Tag>
        <Vis a={l(4, 0.52)}>
          <Arcs from={2} to={[3, 4, 5]} xs={xs} y={730} start={l(4, 0.54)} color={PC[5]} h={22} />
        </Vis>
        <Tag x={VA.c + 270} y={548} c start={l(4, 0.62)} color={PC[5]} size={40}>3 ways</Tag>
        <Rw x={VA.c + 270} y={812} c><X tex="5 \times 3 = 15" size={44} start={l(4, 0.82)} /></Rw>
        <Badge x={VA.c + 482} y={322} start={l(4, 0.9)} size={40}>15</Badge>
      </Vis>
      <Vis a={fin}>
        <Confetti x={820} y={470} start={l(5, 0.7)} seed={11} />
        <Rw x={760} y={480} c><X tex="15 + 60 + 15 = 90" size={72} start={fin + 4} /></Rw>
        <Answer x={1520} y={480} value="90" start={l(5, 0.78)} chime={CHIME} />
      </Vis>
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = L(scene);
  const caps = [{ x: 560, w: 190 }, { x: 900, w: 190 }, { x: 1300, w: 400 }];
  const tgt: Record<number, number> = { 2: 560, 3: 900, 5: 1180, 7: 1300, 11: 1420 };
  return (
    <Bg>
      <Vis b={l(1, 0.02)}>
        <FigP y={230} />
        {caps.map((c, i) => (
          <Capsule key={i} x={c.x} y={560} w={c.w} o={ease(f, l(0, 0.1), 12)} />
        ))}
        <Stg>
          {PRIMES.map((p, i) => {
            const o = ease(f, l(0, 0.25 + 0.1 * i), 10);
            return <path key={p} d={`M${PX[p]},${280} L${PX[p] + (tgt[p] - PX[p]) * 0.5 * o},${280 + 230 * o * 0.5} L${PX[p] + (tgt[p] - PX[p]) * o},${280 + 230 * o}`} stroke={PC[p]} strokeWidth={6} fill="none" strokeLinecap="round" opacity={o} />;
          })}
        </Stg>
        <Rw x={960} y={700} c><W size={52} color={ACC} start={l(0, 0.6)}>each prime → exactly one factor</W></Rw>
      </Vis>
      {[
        { x: 120, t: 'all different primes' },
        { x: 720, t: 'split them into groups' },
        { x: 1320, t: 'count the splits, not numbers' },
      ].map((c, i) => (
        <Card key={i} x={c.x} y={400} w={480} start={l(1, 0.2 + 0.22 * i)} color={i === 2 ? OK : ACC} style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: 46, fontWeight: 900, lineHeight: 1.2 }}>
          {c.t}
        </Card>
      ))}
      <Vis a={l(1, 0.4)}><Rw x={660} y={480} c><Arrow start={l(1, 0.4)} w={100} /></Rw></Vis>
      <Vis a={l(1, 0.62)}><Rw x={1260} y={480} c><Arrow start={l(1, 0.62)} w={100} /></Rw></Vis>
      <SignOff start={l(2, 0.1)} text="Go split some primes!" />
    </Bg>
  );
};

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-primes': Sol1Primes,
  'sol1-groups': Sol1Groups,
  'sol1-shapes': Sol1Shapes,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  hook: Hook,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">2 factors</span>, <span key="b">or <span style={{ color: ACC }}>3?</span></span>]}>
    <div style={{ position: 'relative', width: 640, height: 600, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <div style={{ fontSize: 150, fontWeight: 900, letterSpacing: -2 }}>2310</div>
      <div style={{ position: 'relative', width: 560, height: 90 }}>
        {PRIMES.map((p, i) => (
          <Dot key={p} x={40 + i * 120} y={45} p={p} size={86} />
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 14 }}>
        {[2, 3].map((n) => (
          <div key={n} style={{ background: '#fff', borderRadius: 24, padding: '8px 30px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', display: 'flex', alignItems: 'center', gap: 20 }}>
            <Tex tex={n === 2 ? '{?} \\times {?}' : '{?} \\times {?} \\times {?}'} size={56} />
            <div style={{ width: 70, height: 70, borderRadius: 18, border: `5px dashed ${ACC}`, color: ACC, fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
          </div>
        ))}
      </div>
    </div>
  </ThumbFrame>
);
