import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { ease, fadeTo, fadeUp, mulberry32, pop, range } from '../../lib/anim';
import { at as L, Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Check, Choices, Mark, Pill, Text } from '../../lib/ui';
import { staticFile } from 'remotion';

export const SLUG = '2026-12-24-exactly-five-tile-rectangles';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`);
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const TEAL = C.primary;
const RED = C.red;

// ---------------------------------------------------------------- tiles
type TilesProps = { r: number; c: number; ts: number; x?: number; y?: number; color?: string; start?: number; op?: number; glow?: number; rot?: number };
const gap = (ts: number) => Math.max(2, Math.round(ts / 12));
const wOf = (c: number, ts: number) => c * ts + (c - 1) * gap(ts);

/** r × c solid rectangle of equal square tiles with white gaps. */
const Tiles: React.FC<TilesProps> = ({ r, c, ts, x, y, color = TEAL, start = 0, op = 1, glow = 0, rot = 0 }) => {
  const f = useCurrentFrame();
  const g = gap(ts);
  const w = wOf(c, ts), h = wOf(r, ts);
  const p = ease(f, start, 12);
  return (
    <svg width={w + 24} height={h + 24} viewBox={`-12 -12 ${w + 24} ${h + 24}`} style={{ position: x === undefined ? 'relative' : 'absolute', left: x === undefined ? undefined : x - 12, top: y === undefined ? undefined : y - 12, opacity: p * op, transform: `rotate(${rot}deg) scale(${0.9 + 0.1 * p})`, overflow: 'visible' }}>
      {glow > 0 && <rect x={-10} y={-10} width={w + 20} height={h + 20} rx={14} fill="none" stroke={C.violet} strokeWidth={8} opacity={glow} />}
      {range(r).flatMap((i) => range(c).map((j) => <rect key={`${i}-${j}`} x={j * (ts + g)} y={i * (ts + g)} width={ts} height={ts} rx={Math.max(2, ts / 9)} fill={color} />))}
    </svg>
  );
};

/** Tiles plus its "a × b" label to the right. Returns the rectangle height through `h` for stacking. */
const Item: React.FC<{ r: number; c: number; ts: number; x: number; y: number; start: number; color?: string; strike?: boolean; glow?: number; labelColor?: string }> = ({ r, c, ts, x, y, start, color, strike, glow, labelColor }) => {
  const f = useCurrentFrame();
  const h = wOf(r, ts), w = wOf(c, ts);
  const a = Math.min(r, c), b = Math.max(r, c);
  return (
    <>
      <Tiles r={r} c={c} ts={ts} x={x} y={y} start={start} color={color} glow={glow} />
      <div style={{ position: 'absolute', left: x + w + 26, top: y + h / 2 - 32, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', color: labelColor ?? C.ink, opacity: ease(f, start + 4, 10), textDecoration: strike ? 'line-through' : undefined, textDecorationColor: RED, textDecorationThickness: 6 }}>
        {a} × {b}
      </div>
    </>
  );
};

/** Tiles with a rows-only label (no "a × b", so the total stays hidden until the reveal). */
const RowItem: React.FC<{ r: number; c: number; x: number; y: number; start: number; glow?: number; labelColor?: string }> = ({ r, c, x, y, start, glow, labelColor }) => {
  const f = useCurrentFrame();
  const h = wOf(r, 27), w = wOf(c, 27);
  return (
    <>
      <Tiles r={r} c={c} ts={27} x={x} y={y} start={start} glow={glow} />
      <div style={{ position: 'absolute', left: x + w + 26, top: y + h / 2 - 32, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', color: labelColor ?? C.ink, opacity: ease(f, start + 4, 10) }}>
        {r === c ? `${r} rows of ${c}` : `${r} ${r === 1 ? 'row' : 'rows'}`}
      </div>
    </>
  );
};

const Counter: React.FC<{ n: number; color?: string; start: number }> = ({ n, color = C.violet, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 1400, top: 118, background: color, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      rectangles: {n}
    </div>
  );
};

const Fade: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = 1e9, children }) => {
  const f = useCurrentFrame();
  if (f < from || f > to + 14) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: ease(f, from, 10) * fadeTo(f, to, 0, 12) }}>{children}</div>;
};

const Tag: React.FC<{ x: number; y: number; start: number; color?: string; size?: number; w?: number; children: React.ReactNode; align?: 'left' | 'center' }> = ({ x, y, start, color = C.ink, size = 48, w = 800, children, align }) => {
  const f = useCurrentFrame();
  return <Text x={x} y={y} w={w} size={size} weight={900} color={color} align={align} style={{ whiteSpace: 'nowrap', ...fadeUp(f, start) }}>{children}</Text>;
};

const CHOICES = ['24', '30', '36', '48', '60'];
const PROMPT = 'Nina can arrange all of her square tiles into exactly 5 different solid rectangles. (A 2 × 3 and a 3 × 2 rectangle count as the same.) What is the smallest number of tiles she could have?';

// ---------------------------------------------------------------- intro
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rnd = mulberry32(7);
  const pile = range(30).map(() => ({ x: 60 + rnd() * 380, y: 430 + rnd() * 300, a: rnd() * 90 - 45 }));
  const inA = ease(f, 14, 12) * (1 - ease(f, 70, 12)) + ease(f, 125, 12);
  const inB = ease(f, 70, 12) * (1 - ease(f, 125, 12));
  return (
    <>
      {pile.map((t, i) => <div key={i} style={{ position: 'absolute', left: t.x, top: t.y, width: 84, height: 84, borderRadius: 10, background: TEAL, border: '4px solid #fff', transform: `rotate(${t.a}deg)`, opacity: ease(f, 0, 8) }} />)}
      <div style={{ position: 'absolute', left: 560, top: 190, width: 700, height: 200, border: `6px dashed ${C.violet}`, borderRadius: 18 }} />
      <div style={{ position: 'absolute', left: 1400, top: 190, width: 330, height: 420, border: `6px dashed ${C.violet}`, borderRadius: 18 }} />
      <div style={{ position: 'absolute', left: 566, top: 196, width: 688, height: 188, borderRadius: 12, background: TEAL, opacity: inA }} />
      <div style={{ position: 'absolute', left: 1406, top: 196, width: 318, height: 408, borderRadius: 12, background: TEAL, opacity: inB }} />
      <Tag x={560} y={520} start={L(scene, 0, 0.45)} size={120} color={C.violet} w={800}>exactly 5?</Tag>
    </>
  );
};

// ---------------------------------------------------------------- question
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = L(scene, 3, 0.1);
  const rot = ease(f, t3, 22) * 90;
  const after = f > t3 + 11;
  return (
    <>
      <Text x={90} y={130} w={1060} size={40} weight={600} style={{ lineHeight: 1.35 }}>
        Nina can arrange all of her square tiles into <Mark on={L(scene, 2, 0.1)}>exactly 5 different solid rectangles</Mark>. (A 2 × 3 and a 3 × 2 rectangle count as <Mark on={L(scene, 3, 0.5)}>the same</Mark>.) <Mark on={L(scene, 4, 0.1)}>What is the smallest number of tiles she could have?</Mark>
      </Text>
      <Choices x={90} y={520} start={() => 8} items={CHOICES} />
      <div style={{ position: 'absolute', left: 1330, top: 270, width: wOf(3, 100), height: wOf(2, 100), transform: `rotate(${rot}deg)` }}>
        <Tiles r={2} c={3} ts={100} start={L(scene, 3, 0)} />
      </div>
      <Tag x={1330 + wOf(3, 100) / 2} y={600} start={L(scene, 3, 0)} size={56} align="center" w={400}>{after ? '3 × 2' : '2 × 3'}</Tag>
      <Pill x={1370} y={700} color={C.violet} style={{ opacity: ease(f, t3 + 24, 10) }}>same rectangle</Pill>
    </>
  );
};

// ---------------------------------------------------------------- asked
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0);
  const ring = [0, 1, 2, 3, 5, 6, 7, 8];
  return (
    <>
      <Fade to={t1 - 4}>
        <div style={{ position: 'absolute', left: 260, top: 250, width: wOf(3, 120), height: wOf(3, 120) }}>
          <svg width={400} height={400}>
            {ring.map((k) => <rect key={k} x={(k % 3) * 132} y={Math.floor(k / 3) * 132} width={120} height={120} rx={12} fill={TEAL} />)}
            <rect x={132} y={132} width={120} height={120} rx={12} fill="none" stroke={RED} strokeWidth={5} strokeDasharray="12 10" />
          </svg>
        </div>
        <Tag x={760} y={330} start={L(scene, 0, 0.3)} color={RED} size={64}>✗ not solid</Tag>
        <Tag x={760} y={450} start={L(scene, 0, 0.55)} size={52} color={C.ink}>use all the tiles</Tag>
      </Fade>
      <Fade from={t1}>
        <Tag x={160} y={180} start={t1 + 4} size={52}>6 tiles</Tag>
        <Item r={1} c={6} ts={90} x={160} y={300} start={L(scene, 1, 0.2)} />
        <Item r={2} c={3} ts={90} x={160} y={460} start={L(scene, 1, 0.45)} />
      </Fade>
      {f >= L(scene, 1, 0.2) && <Counter n={f >= L(scene, 1, 0.45) ? 2 : 1} start={L(scene, 1, 0.2)} />}
    </>
  );
};

// ---------------------------------------------------------------- pause cards
const PauseText: React.FC<{ v?: boolean }> = ({ v }) => (
  <>
    <Text x={90} y={140} w={1150} size={40} weight={600} style={{ lineHeight: 1.35 }}>
      {v ? 'Nina can arrange all of her square tiles into exactly 3 different solid rectangles. What is the smallest number of tiles she could have?' : PROMPT}
    </Text>
    {!v && <Choices x={90} y={470} start={() => 0} items={CHOICES} />}
  </>
);
const Try1: SceneComponent = ({ scene }) => (
  <>
    <PauseText />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <>
    <PauseText v />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- sol1-pairs
const stack = (pairs: number[][], ts: number, y0: number) => {
  let y = y0;
  return pairs.map(([r, c]) => {
    const p = { r, c, y };
    y += Math.max(wOf(r, ts), 56) + 26;
    return p;
  });
};

const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0), t4 = L(scene, 4, 0), t5 = L(scene, 5, 0), t6 = L(scene, 6, 0);
  const A = stack([[1, 24], [2, 12], [3, 8], [4, 6]], 40, 225);
  const B = stack([[1, 30], [2, 15], [3, 10], [5, 6]], 34, 225);
  const D = stack([[1, 36], [2, 18], [3, 12]], 27, 225);
  const Dr = stack([[4, 9], [6, 6]], 27, 355);
  const times = (i: number, ts: number[]) => ts.map((t) => L(scene, i, t));
  const tA = times(2, [0.4, 0.55, 0.7, 0.85]);
  const tB = times(4, [0.12, 0.32, 0.52, 0.72]);
  const tD = times(5, [0.3, 0.45, 0.6, 0.72, 0.86]);
  const n = (ts: number[]) => ts.filter((t) => f >= t).length;
  return (
    <>
      <Fade to={t2 - 4}>
        <Tag x={100} y={125} start={4} size={52} w={1300}>rows × columns = tiles</Tag>
        <Tiles r={2} c={3} ts={80} x={160} y={300} start={L(scene, 0, 0.3)} />
        <Tag x={560} y={330} start={L(scene, 0, 0.45)} size={64} color={C.ink}>2 × 3 = 6</Tag>
        <Pill x={560} y={450} color={C.violet} style={{ opacity: ease(f, L(scene, 0, 0.75), 10) }}>factor pair</Pill>
        <Tag x={160} y={560} start={L(scene, 1, 0.1)} size={52} color={TEAL} w={1300}>shorter side first: 2 × 3</Tag>
        <Tag x={160} y={650} start={L(scene, 1, 0.45)} size={52} color={C.muted} w={1300}>3 × 2 is the same rectangle</Tag>
      </Fade>
      <Fade from={t2} to={t4 - 4}>
        <Tag x={100} y={125} start={t2} size={52} w={900}>Choice A: 24 tiles</Tag>
        {A.map((p, i) => <Item key={i} r={p.r} c={p.c} ts={40} x={100} y={p.y} start={tA[i]} />)}
        <Tag x={1000} y={330} start={L(scene, 3, 0.05)} size={50} color={RED} w={800}>5 doesn't divide 24</Tag>
        <Tag x={1000} y={420} start={L(scene, 3, 0.45)} size={50} color={RED} w={800}>after 4 × 6, it flips</Tag>
        <Tag x={1000} y={510} start={L(scene, 3, 0.75)} size={56} color={RED} w={800}>only 4 ✗</Tag>
      </Fade>
      <Fade from={t4} to={t5 - 4}>
        <Tag x={100} y={125} start={t4} size={52} w={900}>Choice B: 30 tiles</Tag>
        {B.map((p, i) => <Item key={i} r={p.r} c={p.c} ts={34} x={100} y={p.y} start={tB[i]} />)}
        <Tag x={1000} y={470} start={L(scene, 4, 0.85)} size={56} color={RED} w={800}>only 4 ✗</Tag>
      </Fade>
      <Fade from={t5}>
        <Tag x={100} y={125} start={t5} size={52} w={700}>next choice</Tag>
        <div style={{ position: 'absolute', left: 430, top: 120, width: 76, height: 76, borderRadius: '50%', border: `6px solid ${C.violet}`, color: C.violet, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t5, 10) }}>C</div>
        {D.map((p, i) => <RowItem key={i} r={p.r} c={p.c} x={100} y={p.y} start={tD[i]} />)}
        <RowItem r={4} c={9} x={1320} y={Dr[0].y} start={tD[3]} />
        <RowItem r={6} c={6} x={1320} y={Dr[1].y + 20} start={tD[4]} glow={ease(f, t6, 10) * (0.6 + 0.4 * Math.sin((f - t6) / 5))} labelColor={f >= t6 ? C.violet : undefined} />
        <Tag x={1000} y={640} start={L(scene, 6, 0.3)} size={56} color={RED} w={800}>5 rows ✗</Tag>
      </Fade>
      {f >= tA[0] && f < t4 && <Counter n={n(tA)} color={f >= L(scene, 3, 0.75) ? RED : C.violet} start={tA[0]} />}
      {f >= t4 && f < t5 && <Counter n={n(tB)} color={f >= L(scene, 4, 0.85) ? RED : C.violet} start={tB[0]} />}
      {f >= t5 && <Counter n={n(tD)} color={f >= t6 ? C.green : C.violet} start={tD[0]} />}
    </>
  );
};

// ---------------------------------------------------------------- sol1-answer
const NL = { x0: 360, x1: 1560, lo: 20, hi: 40, y: 640 };
const nx = (v: number) => NL.x0 + ((v - NL.lo) / (NL.hi - NL.lo)) * (NL.x1 - NL.x0);
const Answered: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = L(scene, 1, 0.75);
  const show = f >= L(scene, 1, 0.4);
  return (
    <>
      <Tag x={960} y={140} start={0} size={96} align="center" w={1200}>smallest = {show ? <span style={{ color: C.green }}>36</span> : '?'}</Tag>
      <div style={{ position: 'absolute', left: 500, top: 320, display: 'flex', gap: 22, ...fadeUp(f, L(scene, 1, 0.1)) }}>
        {CHOICES.map((c, i) => (
          <div key={c} style={{ background: i === 2 && f >= tA ? C.green : C.card, color: i === 2 && f >= tA ? '#fff' : C.ink, borderRadius: 18, padding: '12px 26px', fontSize: 52, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 36, marginRight: 12 }}>{'ABCDE'[i]}</span>{c}
          </div>
        ))}
      </div>
      <Tag x={300} y={440} start={L(scene, 1, 0.1)} size={48} color={C.ink} w={1250}>{['1 × 36', '2 × 18', '3 × 12', '4 × 9', '6 × 6'].map((t, i) => <span key={t} style={{ marginRight: 56, color: i === 4 ? C.violet : undefined }}>{t}</span>)}</Tag>
      <Answer x={1620} y={430} value="36" start={tA} chime={CHIME} />
      <Fade from={L(scene, 2, 0)}>
        <div style={{ position: 'absolute', left: NL.x0, top: NL.y, width: NL.x1 - NL.x0, height: 6, background: C.ink, borderRadius: 3 }} />
        {[24, 30, 36].map((v) => (
          <div key={v}>
            <div style={{ position: 'absolute', left: nx(v) - 4, top: NL.y - 18, width: 8, height: 42, background: v === 36 ? C.green : C.ink }} />
            <Text x={nx(v)} y={NL.y + 36} w={160} size={52} weight={900} align="center" color={v === 36 ? C.green : C.ink}>{v}</Text>
          </div>
        ))}
        {[27, 33].map((v, i) => <Tag key={v} x={nx(v)} y={NL.y - 110} start={L(scene, 2, 0.45 + i * 0.15)} size={88} color={C.violet} align="center" w={160}>?</Tag>)}
      </Fade>
    </>
  );
};

// ---------------------------------------------------------------- sol1-why
const Why: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Tiles r={6} c={6} ts={62} x={130} y={190} start={L(scene, 0, 0.1)} />
      <Tag x={130} y={640} start={L(scene, 0, 0.3)} size={64} color={C.ink}>6 × 6 = 36</Tag>
      <Tag x={760} y={170} start={L(scene, 1, 0.05)} size={50} color={C.ink} w={1000}>shorter side</Tag>
      <div style={{ position: 'absolute', left: 760, top: 250, display: 'flex', gap: 22 }}>
        {[1, 2, 3, 4, 5].map((v, i) => (
          <div key={v} style={{ width: 100, height: 100, borderRadius: 22, background: C.violet, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', ...fadeUp(f, L(scene, 1, 0.25 + i * 0.1)) }}>{v}</div>
        ))}
      </div>
      <Tag x={760} y={430} start={L(scene, 2, 0.15)} size={52} color={C.ink} w={1100}>2, 3, 4, 5 all divide it</Tag>
      <Tag x={760} y={520} start={L(scene, 2, 0.45)} size={56} color={C.violet} w={1100}>→ 60 or more</Tag>
      <Tag x={760} y={620} start={L(scene, 2, 0.7)} size={64} color={RED} w={1100}>60 &gt; 36 ✗</Tag>
    </>
  );
};

// ---------------------------------------------------------------- sol2
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t3 = L(scene, 3, 0);
  const row = (start: number, y: number, tex: string, color?: string) => (
    <div style={{ position: 'absolute', left: 130, top: y, whiteSpace: 'nowrap', ...fadeUp(f, start) }}><Tex tex={tex} size={60} color={color} /></div>
  );
  return (
    <>
      <Fade to={t3 - 4}>
        <Tiles r={2} c={3} ts={70} x={1330} y={260} start={L(scene, 0, 0.2)} />
        <Tag x={1250} y={300} start={L(scene, 0, 0.45)} size={56} color={C.violet} w={80}>2</Tag>
        <Tag x={1400} y={190} start={L(scene, 0, 0.6)} size={56} color={C.violet} w={80}>3</Tag>
        <Tag x={130} y={150} start={L(scene, 0, 0.1)} size={52} w={1100}>1 rectangle = 2 factors</Tag>
        {row(L(scene, 1, 0.1), 290, '5 \\times 2 = 10\\ \\text{factors}')}
        {row(L(scene, 1, 0.5), 400, '4 \\times 2 + 1 = 9\\ \\text{with a square}', C.violet)}
        {row(L(scene, 2, 0.6), 690, '2^{2}:\\ \\text{use 0, 1 or 2 twos} \\to 3\\ \\text{ways}')}
        {row(L(scene, 2, 0.2), 560, '2^{a}\\cdot 3^{b}\\ \\to\\ (a+1)(b+1)\\ \\text{factors}')}
      </Fade>
      <Fade from={t3}>
        {row(L(scene, 3, 0.35), 170, '9 = (2+1)(2+1)\\ \\Rightarrow\\ 2^{2}\\cdot 3^{2} = 4 \\times 9 = 36', C.green)}
        {row(L(scene, 4, 0.35), 330, '10 = (4+1)(1+1)\\ \\Rightarrow\\ 2^{4}\\cdot 3 = 48', RED)}
        <Tag x={1300} y={345} start={L(scene, 4, 0.7)} size={48} color={RED} w={500}>bigger</Tag>
        {row(L(scene, 5, 0.3), 490, '9\\ \\text{from one prime} \\Rightarrow\\ 2^{8} = 256', RED)}
        <Tag x={130} y={640} start={L(scene, 5, 0.75)} size={64} color={C.green} w={1000}>36 wins again!</Tag>
        <Tag x={130} y={740} start={L(scene, 6, 0.2)} size={46} color={C.violet} w={1500}>big numbers? count factors instead of listing</Tag>
      </Fade>
    </>
  );
};

// ---------------------------------------------------------------- traps
const Card: React.FC<{ x: number; y: number; start: number; head: string; tag: string; pairs: string; note?: React.ReactNode; children?: React.ReactNode }> = ({ x, y, start, head, tag, pairs, note, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 860, height: 330, background: C.card, borderRadius: 24, borderTop: `10px solid ${RED}`, boxShadow: '0 6px 24px rgba(30,40,80,0.10)', padding: '18px 34px', ...fadeUp(f, start) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ fontSize: 56, fontWeight: 900 }}>{head}</div>
        <div style={{ background: RED, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 40, fontWeight: 900 }}>{tag}</div>
      </div>
      <div style={{ fontSize: 48, fontWeight: 800, marginTop: 10, lineHeight: 1.3 }}>{pairs}</div>
      {note && <div style={{ fontSize: 48, fontWeight: 800, color: RED, marginTop: 8 }}>{note}</div>}
      {children}
    </div>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Card x={90} y={130} start={L(scene, 0, 0.1)} head="A · 24" tag="4 rectangles" pairs="1×24  2×12  3×8  4×6" note="8 factors → only 4 pairs" />
      <Card x={990} y={130} start={L(scene, 1, 0.1)} head="B · 30" tag="4 rectangles" pairs="1×30  2×15  3×10  5×6" note="4 rows ✗" />
      <Card x={90} y={480} start={L(scene, 2, 0.1)} head="D · 48" tag="5 rectangles" pairs="1×48  2×24  3×16  4×12  6×8">
        <div style={{ fontSize: 48, fontWeight: 800, color: RED, marginTop: 8, opacity: ease(f, L(scene, 2, 0.8), 10) }}>not the smallest</div>
        <div style={{ fontSize: 48, fontWeight: 900, marginTop: 6, opacity: ease(f, L(scene, 3, 0.2), 10), color: RED }}>skipped 6 × 6?</div>
      </Card>
      <Card x={990} y={480} start={L(scene, 4, 0.05)} head="E · 60" tag="6 rectangles" pairs="1×60  2×30  3×20  4×15  5×12" note={<span style={{ opacity: ease(f, L(scene, 4, 0.6), 10) }}>+ 6 × 10: six rows too!</span>} />
    </>
  );
};

// ---------------------------------------------------------------- variant
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 260, top: 200, width: 1400, background: C.card, borderRadius: 28, padding: '40px 50px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', fontSize: 58, fontWeight: 800, lineHeight: 1.35, ...fadeUp(f, 4) }}>
        Nina's tiles make <Mark on={L(scene, 0, 0.5)}>exactly 3</Mark> different solid rectangles.
        <div style={{ color: C.violet, marginTop: 14 }}>Fewest tiles?</div>
      </div>
      <Tag x={960} y={600} start={L(scene, 1, 0.5)} size={110} color={C.violet} align="center" w={900}>? tiles</Tag>
    </>
  );
};

// ---------------------------------------------------------------- variant-answer
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = L(scene, 2, 0);
  const rows: [number, string, number][] = [[9, '2: 1×9, 3×3', 0.1], [10, '2: 1×10, 2×5', 0.4], [11, '1: 1×11', 0.7]];
  return (
    <>
      <Fade to={t2 - 4}>
        <Tiles r={3} c={3} ts={64} x={150} y={190} start={L(scene, 0, 0.15)} />
        <Tag x={150} y={430} start={L(scene, 0, 0.3)} size={60} w={600}>3 × 3 = 9</Tag>
        <Tag x={150} y={540} start={L(scene, 0, 0.6)} size={46} color={C.violet} w={800}>shorter side 1 or 2: at most 2</Tag>
        <Pill x={960} y={170} color={C.violet} style={{ opacity: ease(f, L(scene, 1, 0), 10) }}>tiles → rectangles</Pill>
        {rows.map(([n, k, t]) => (
          <Tag key={n} x={960} y={280 + (n - 9) * 120} start={L(scene, 1, t)} size={64} color={C.ink} w={900}>{n} → {k}</Tag>
        ))}
      </Fade>
      <Fade from={t2}>
        {[1, 2, 3].map((r, i) => {
          const sy = [190, 330, 500][i];
          const open = f < L(scene, 3, 0);
          return (
            <div key={r}>
              {open && <div style={{ position: 'absolute', left: 150, top: sy, width: 360, height: r * 52 + 20, border: `6px dashed ${C.violet}`, borderRadius: 16, opacity: ease(f, L(scene, 2, 0.45 + i * 0.12), 10) }} />}
              {open && <Tag x={560} y={sy + (r * 52 + 20) / 2 - 32} start={L(scene, 2, 0.45 + i * 0.12)} size={52} color={C.violet} w={400}>{r} {r === 1 ? 'row' : 'rows'}</Tag>}
            </div>
          );
        })}
        {f < L(scene, 3, 0) && <Tag x={1000} y={320} start={L(scene, 2, 0.4)} size={96} color={C.violet} w={700}>? tiles</Tag>}
        <Item r={1} c={12} ts={44} x={150} y={190} start={L(scene, 3, 0.1)} />
        <Item r={2} c={6} ts={44} x={150} y={330} start={L(scene, 3, 0.25)} />
        <Item r={3} c={4} ts={44} x={150} y={500} start={L(scene, 3, 0.4)} />
        <Answer x={1560} y={440} value="12" start={L(scene, 3, 0.9)} chime={CHIME} />
      </Fade>
    </>
  );
};

// ---------------------------------------------------------------- recap
const Recap: SceneComponent = ({ scene }) => (
  <>
    <Tag x={960} y={200} start={L(scene, 0, 0.2)} size={80} color={C.ink} align="center" w={1500}>rectangle = factor pair</Tag>
    <Tiles r={6} c={6} ts={62} x={760} y={340} start={L(scene, 1, 0.1)} />
    <Check x={1200} y={500} start={L(scene, 1, 0.5)}>the square counts</Check>
    <SignOff start={L(scene, 2, 0.1)} text="Bye for now!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-pairs': Pairs,
  'sol1-answer': Answered,
  'sol1-why': Why,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;

/** Thumb: 6 tiles as 1 × 6 and 2 × 3. No 6 × 6, no 36, no answer. */
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Same pile,</span>, <span key="b" style={{ color: RED, whiteSpace: 'nowrap' }}>new shape?</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 36, alignItems: 'center' }}>
      <Tiles r={1} c={6} ts={86} start={-30} />
      <Tiles r={2} c={3} ts={86} start={-30} />
    </div>
  </ThumbFrame>
);
