import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Card, Chime, D8, DARKG, DC, Die, ERR, GREY, GREYT, GRN, MarkIcon, Pair, SLUG, Say, Struck, TICK, Tag, VIO, Vis, seqv } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean; strike?: number }> = ({ x, y, start, end, tex, size = 64, color = C.ink, center, strike }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.003) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', opacity: o, transform: `translate(${center ? '-50%' : '0'}, ${(1 - o) * 16}px)` }}>
      <Struck start={strike}>
        <Tex tex={tex} size={size} color={color} />
      </Struck>
    </div>
  );
};

const FT = ['\\dfrac{1}{12}', '\\dfrac{1}{9}', '\\dfrac{5}{36}', '\\dfrac{1}{6}', '\\dfrac{7}{36}'];
const ChRow: React.FC<{ x: number; y: number; start: (i: number) => number; size?: number; bad?: Record<number, number>; read?: Record<number, number>; good?: number }> = ({ x, y, start, size = 56, bad = {}, read = {}, good }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, alignItems: 'center' }}>
      {FT.map((v, i) => {
        const p = ease(f, start(i), 10);
        const isBad = bad[i] !== undefined && f >= bad[i];
        const isGood = good !== undefined && i === 2 && f >= good;
        const rd = read[i] === undefined ? 0 : ease(f, read[i], 6) * (1 - ease(f, read[i] + 26, 10));
        return (
          <div key={v} style={{ position: 'relative', opacity: p, transform: `translateY(${(1 - p) * 20}px)`, background: isBad ? 'rgba(239,67,67,0.14)' : isGood ? 'rgba(33,196,93,0.18)' : C.card, color: isBad ? ERR : C.ink, border: `5px solid ${isBad ? ERR : isGood ? C.green : rd > 0.2 ? GRN : 'transparent'}`, borderRadius: 22, padding: '4px 22px', display: 'flex', alignItems: 'center', gap: 10, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', whiteSpace: 'nowrap' }}>
            <span style={{ opacity: 0.6, fontSize: size * 0.62, fontWeight: 800 }}>{'ABCDE'[i]}</span>
            <Tex tex={v} size={size} />
            {isBad && <div style={{ position: 'absolute', right: -16, top: -22 }}><MarkIcon ok={false} size={44} start={bad[i]} /></div>}
          </div>
        );
      })}
    </div>
  );
};

const QTEXT = (size: number, m?: [number, number]) => (
  <>
    {m ? <Mark on={m[0]}>Two fair six-sided dice</Mark> : 'Two fair six-sided dice'} are rolled. What is the probability that {m ? <Mark on={m[1]}>the sum of the two numbers divides their product</Mark> : 'the sum of the two numbers divides their product'}?
  </>
);
const QCard: React.FC<{ x: number; y: number; w: number; size: number; children?: React.ReactNode }> = ({ x, y, w, size, children }) => (
  <Card x={x} y={y} w={w} start={0} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 32px' }}>{children ?? QTEXT(size)}</Card>
);

/** Test chip for one roll: "sum 4 | product 4" + verdict. */
const Test: React.FC<{ x: number; y: number; w: number; start: number; end?: number; sum: number; prod: number; ok: boolean; note: string; size?: number }> = ({ x, y, w, start, end, sum, prod, ok, note, size = 54 }) => (
  <Card x={x} y={y} w={w} start={start} end={end} color={ok ? C.green : ERR} style={{ padding: '10px 20px', textAlign: 'center' }}>
    <div style={{ fontSize: size, fontWeight: 900, whiteSpace: 'nowrap' }}>sum {sum} <span style={{ color: C.muted }}>|</span> product {prod}</div>
    <div style={{ fontSize: size * 0.8, fontWeight: 800, color: ok ? C.green : ERR, marginTop: 4, display: 'flex', gap: 14, justifyContent: 'center', alignItems: 'center' }}>
      <MarkIcon ok={ok} size={size * 0.8} start={start + 8} />
      {note}
    </div>
  </Card>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const f = useCurrentFrame();
  const sc = (i: number) => 1 + 0.04 * Math.sin((f - i * 8) / 10);
  return (
    <Bg>
      <Stage>
        <Die x={370} y={430} s={170} v={5} color={DC[0]} sc={sc(0)} />
        <Die x={560} y={430} s={170} v={5} color={DC[1]} sc={sc(1)} />
        <Die x={1370} y={430} s={170} v={4} color={DC[0]} sc={sc(2)} />
        <Die x={1560} y={430} s={170} v={5} color={DC[1]} sc={sc(3)} />
      </Stage>
      <Tag x={960} y={190} center start={4} color={VIO} size={52}>more likely?</Tag>
      <Say x={465} y={570} center start={Math.round(L * 0.3)} size={58} color={DARKG} weight={900}>doubles</Say>
      <Say x={1465} y={570} center start={Math.round(L * 0.62)} size={58} color={VIO} weight={900}>sum divides product</Say>
      <Say x={965} y={385} center start={Math.round(L * 0.5)} size={120} color={C.muted} weight={900}>?</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1680} start={0} style={{ fontSize: 50, fontWeight: 600, lineHeight: 1.3, padding: '22px 36px' }}>
      {QTEXT(50, [at(scene, 2, 0.3), at(scene, 2, 0.45)])}
    </Card>
    <ChRow x={170} y={480} start={() => 2} read={{ 0: at(scene, 3, 0.2), 1: at(scene, 3, 0.35), 2: at(scene, 3, 0.5), 3: at(scene, 3, 0.65), 4: at(scene, 3, 0.8) }} />
    <Stage>
      <Die x={330} y={720} s={110} v={5} color={DC[0]} start={6} />
      <Die x={470} y={720} s={110} v={2} color={DC[1]} start={10} />
    </Stage>
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const second = f >= a(1, 0);
  return (
    <Bg>
      <Stage>
        <Die x={840} y={345} s={170} v={2} color={DC[0]} />
        <Die x={1080} y={345} s={170} v={second ? 3 : 2} color={DC[1]} />
      </Stage>
      <Tag x={960} y={150} center start={a(0, 0.05)} color={VIO}>divides = goes in evenly</Tag>
      <Test x={560} y={475} w={800} start={a(0, 0.5)} end={a(1, 0)} sum={4} prod={4} ok note="goes in evenly" />
      <Test x={560} y={475} w={800} start={a(1, 0.12)} sum={5} prod={6} ok={false} note="5 doesn't go into 6" />
      <Card x={420} y={715} w={1080} start={a(1, 0.65)} color={GRN} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', padding: '10px 20px' }}>
        What fraction of all rolls work?
      </Card>
    </Bg>
  );
};

// ---------- try ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1020} size={42} />
    <ChRow x={125} y={540} start={() => 4} size={44} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);
const VTEXT = (size: number) => (
  <>
    Roll 2 fair eight-sided dice, numbered <Tex tex="1" size={size} /> to <Tex tex="8" size={size} />. What is the probability that the sum divides the product?
  </>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1020} size={46}>{VTEXT(46)}</QCard>
    <Stage>
      <D8 x={400} y={620} s={200} label="8" color={DC[0]} />
      <D8 x={700} y={620} s={200} label="8" color={DC[1]} />
    </Stage>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </Bg>
);

// ---------- solution 1 ----------
const SolTotal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g0 = at(scene, 1, 0.55);
  return (
    <Bg>
      <Stage>
        <Die x={420} y={380} s={170} v={6} color={DC[0]} start={at(scene, 0, 0.55)} />
        <Die x={720} y={380} s={170} v={6} color={DC[1]} start={at(scene, 0, 0.7)} />
      </Stage>
      <Tag x={150} y={160} start={at(scene, 0, 0.1)} color={VIO}>make an organized list</Tag>
      <Say x={420} y={480} center start={at(scene, 1, 0.2)} size={46} color={C.muted}>6 faces</Say>
      <Say x={720} y={480} center start={at(scene, 1, 0.3)} size={46} color={C.muted}>6 faces</Say>
      <Eq x={150} y={620} start={at(scene, 1, 0.5)} tex="6 \times 6 = 36 \text{ rolls}" size={84} />
      <div style={{ position: 'absolute', left: 1180, top: 190, opacity: ease(f, g0 - 6, 12), padding: 10, border: `6px solid ${GRN}`, borderRadius: 18, background: '#fff', display: 'grid', gridTemplateColumns: 'repeat(6, 64px)', gap: 8 }}>
        {Array.from({ length: 36 }, (_, i) => (
          <div key={i} style={{ width: 64, height: 64, borderRadius: 10, background: f >= g0 + i ? (Math.floor(i / 6) % 2 === 0 ? 'rgba(12,194,129,0.35)' : 'rgba(123,97,255,0.3)') : '#eef0f6' }} />
        ))}
      </div>
    </Bg>
  );
};

// the sum table: one row per sum, pairs as chips
const ROWS: Record<number, [number, number][]> = {
  2: [[1, 1]], 3: [[1, 2]], 4: [[1, 3], [2, 2]], 5: [[1, 4], [2, 3]], 6: [[1, 5], [2, 4], [3, 3]], 7: [[1, 6], [2, 5], [3, 4]],
  8: [[2, 6], [3, 5], [4, 4]], 9: [[3, 6], [4, 5]], 10: [[4, 6], [5, 5]], 11: [[5, 6]], 12: [[6, 6]],
};
const rowPos = (s: number) => (s <= 7 ? { x: 50, y: 170 + (s - 2) * 105 } : { x: 960, y: 170 + (s - 8) * 105 });
const SolList: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  // line index that reveals each sum's row
  const LINE: Record<number, number> = { 2: 2, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6, 8: 7, 9: 8, 10: 9, 11: 10, 12: 10 };
  const T: Record<number, number> = { 2: 0.1, 3: 0.5, 4: 0.05, 5: 0.05, 6: 0.05, 7: 0.05, 8: 0.05, 9: 0.05, 10: 0.05, 11: 0.05, 12: 0.55 };
  return (
    <Bg>
      {Object.keys(ROWS).map((k) => {
        const s = Number(k);
        const { x, y } = rowPos(s);
        const t0 = a(LINE[s], T[s]);
        return (
          <div key={s}>
            <div style={{ position: 'absolute', left: x, top: y + 4, width: 165, whiteSpace: 'nowrap', fontSize: 42, fontWeight: 900, color: C.muted, opacity: ease(f, a(0, 0.1), 12) }}>sum {s}</div>
            <div style={{ position: 'absolute', left: x + 165, top: y, display: 'flex', gap: 10 }}>
              {ROWS[s].map(([p, q], j) => {
                const prod = p * q;
                const win = prod % s === 0;
                const ts = t0 + j * 9;
                return <Pair key={j} start={ts} label={`${p}-${q}`} prod={prod} state={win ? 'ok' : 'no'} mark={win} verdict={ts + 10} size={44} />;
              })}
            </div>
            {s === 9 && <Say x={x + 165} y={y + 64} start={a(8, 0.35)} size={38} color={DARKG}>18 ÷ 9 = 2</Say>}
          </div>
        );
      })}
      <Say x={960} y={718} start={a(0, 0.3)} end={a(1, 0)} size={44} color={C.ink}>sums 2 to 12</Say>
      <Vis a={a(1, 0.1)} b={a(1, 0.62)}>
        <Card x={960} y={680} w={830} start={a(1, 0.1)} style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: 20 }}>
          <svg width={400} height={95} viewBox="0 0 420 100">
            <Die x={45} y={50} s={80} v={2} color={DC[0]} />
            <Die x={135} y={50} s={80} v={3} color={DC[1]} />
            <text x={210} y={52} fontSize={50} fontWeight={900} fill={C.muted} textAnchor="middle" dominantBaseline="central">=</text>
            <Die x={285} y={50} s={80} v={3} color={DC[0]} />
            <Die x={375} y={50} s={80} v={2} color={DC[1]} />
          </svg>
          <div style={{ fontSize: 34, fontWeight: 800, lineHeight: 1.15, whiteSpace: 'nowrap' }}>swap the dice:<br />same sum, same product</div>
        </Card>
      </Vis>
      <Tag x={960} y={718} start={a(1, 0.7)} end={a(2, 0)} color={VIO} size={38}>smaller number first</Tag>
      <Tag x={470} y={218} start={a(2, 0.7)} color={GREYT} size={38}>both too small</Tag>
      <Tag x={712} y={382} start={a(3, 0.75)} color={C.green} size={26}>first winner!</Tag>
    </Bg>
  );
};

const Shelf4: React.FC<{ y: number; starts: number[]; size?: number; x?: number }> = ({ y, starts, size = 56, x = 150 }) => (
  <>
    {['2-2', '4-4', '6-6', '3-6'].map((l, i) => <Pair key={l} x={x + i * 200} y={y} start={starts[i]} label={l} state="ok" size={size} />)}
  </>
);

const SolCount: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const end1 = a(1, 0.97);
  const strip = (n: number, y: number, s: number, col: string) => (
    <div style={{ position: 'absolute', left: 150, top: y, display: 'flex', gap: 2, opacity: ease(f, s, 12) }}>
      {Array.from({ length: 36 }, (_, i) => <div key={i} style={{ width: 18, height: 52, borderRadius: 4, background: i < n && f >= s + 4 + i * 2 ? col : '#e6e9f1' }} />)}
    </div>
  );
  return (
    <Bg>
      <Vis b={a(2, 0)}>
        <ChRow x={120} y={160} start={() => -100} good={end1 - 24} />
        <Shelf4 y={330} starts={[a(0, 0.12), a(0, 0.27), a(0, 0.42), a(0, 0.57)]} />
        <Vis a={a(0, 0.72)}>
          <Stage>
            <Die x={230} y={600} s={110} v={3} color={DC[0]} />
            <Die x={370} y={600} s={110} v={6} color={DC[1]} />
            <Die x={640} y={600} s={110} v={6} color={DC[0]} />
            <Die x={780} y={600} s={110} v={3} color={DC[1]} />
          </Stage>
          <Tag x={900} y={572} start={a(0, 0.78)} color={VIO}>2 ways</Tag>
        </Vis>
        <Eq x={1250} y={330} start={a(1, 0.05)} tex="\dfrac{5}{36}" size={100} />
      </Vis>
      <Vis a={a(2, 0.05)}>
        <Say x={150} y={165} start={a(2, 0.25)} size={52} color={DARKG} weight={900}>doubles: 1-1 … 6-6</Say>
        <Say x={900} y={165} start={a(2, 0.25)} size={52} color={DARKG} weight={900}><span style={{ color: C.ink }}>= </span>6 rolls</Say>
        {strip(6, 260, a(2, 0.25), DARKG)}
        <Say x={150} y={400} start={a(2, 0.4)} size={52} color={VIO} weight={900}>sum divides product</Say>
        <Say x={900} y={400} start={a(2, 0.4)} size={52} color={VIO} weight={900}><span style={{ color: C.ink }}>= </span>5 rolls</Say>
        {strip(5, 495, a(2, 0.4), VIO)}
        <Card x={150} y={640} w={900} start={a(2, 0.7)} color={DARKG} style={{ fontSize: 54, fontWeight: 900, textAlign: 'center', padding: '8px 20px' }}>doubles win by just 1 roll!</Card>
      </Vis>
      <Chime at={end1} />
    </Bg>
  );
};

// ---------- solution 2 ----------
const TX = (n: number) => 190 + (n - 2) * 140;
const Tile: React.FC<{ n: number; x: number; y: number; start: number; size?: number; strike?: number; fade?: number; lift?: number; hot?: number }> = ({ n, x, y, start, size = 110, strike, fade, lift, hot }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (fade === undefined ? 1 : 1 - 0.85 * ease(f, fade, 12));
  const l = lift === undefined ? 0 : ease(f, lift, 10);
  const h = hot === undefined ? 0 : ease(f, hot, 8) * (1 - ease(f, hot + 26, 10));
  const s = strike === undefined ? 0 : ease(f, strike, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y - l * 24, width: size, height: size, boxSizing: 'border-box', borderRadius: 24, background: '#fff', border: `5px solid ${l > 0.5 || h > 0.3 ? GRN : C.line}`, opacity: o, transform: `scale(${1 + 0.1 * h + 0.06 * l})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.55, fontWeight: 900, color: s > 0.5 ? C.muted : C.ink, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
      {n}
      {s > 0 && <svg width={size} height={size} style={{ position: 'absolute', inset: -5 }}><line x1={14} y1={size - 14} x2={14 + (size - 28) * s} y2={size - 14 - (size - 28) * s} stroke={ERR} strokeWidth={8} strokeLinecap="round" /></svg>}
    </div>
  );
};

const Sol2: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const primes = [2, 3, 5, 7, 11];
  const strikeAt: Record<number, number> = { 7: a(2, 0.7), 2: a(3, 0.5), 3: a(3, 0.58), 5: a(3, 0.66), 11: a(3, 0.82) };
  const tilesOn = (f < a(4, 0)) || (f >= a(7, 0));
  const tf = 1 - ease(f, a(4, 0), 8);
  const back = ease(f, a(7, 0), 10);
  const sevenGroups: [number, number][] = [[1, 6], [2, 5], [3, 4]];
  return (
    <Bg>
      {/* tiles: all 11 up to line 3, then 4 6 8 9 10 12 return on line 7 */}
      <div style={{ position: 'absolute', inset: 0, opacity: (f < a(4, 0) ? tf : f >= a(7, 0) ? back : 0) * (1 - ease(f, a(9, 0), 8)) }}>
        {tilesOn && [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => {
          const late = f >= a(7, 0);
          if (late && ![4, 6, 8, 9, 10, 12].includes(n)) return null;
          const fade = primes.includes(n) ? strikeAt[n] + 18 : undefined;
          return <Tile key={n} n={n} x={TX(n)} y={265} start={late ? a(7, 0.05) : a(0, 0.35 + 0.03 * n)} strike={late ? undefined : strikeAt[n]} fade={late ? undefined : fade} lift={n === 7 && !late ? a(1, 0.45) : undefined} hot={late && n !== 12 ? a(7, 0.62 + 0.05 * [4, 6, 8, 9, 10].indexOf(n)) : undefined} />;
        })}
      </div>
      <Tag x={150} y={160} start={a(0, 0.25)} color={VIO}>check in batches</Tag>
      {/* line 1-2: seven */}
      <Vis a={a(1, 0.5)} b={a(3, 0)}>
        <Card x={150} y={400} w={820} start={a(1, 0.5)} style={{ padding: '14px 28px' }}>
          <Tex tex="7 = 7 \times 1" size={64} />
          <div style={{ fontSize: 40, fontWeight: 800, color: C.muted, marginTop: 6 }}>prime: no factors except 1 and itself</div>
        </Card>
      </Vis>
      <Vis a={a(2, 0.05)} b={a(3, 0)}>
        {sevenGroups.map(([p, q], i) => (
          <div key={i}>
            <Stage>
              <Die x={190 + i * 300} y={650} s={100} v={p} color={DC[0]} start={a(2, 0.1 + 0.08 * i)} />
              <Die x={310 + i * 300} y={650} s={100} v={q} color={DC[1]} start={a(2, 0.1 + 0.08 * i)} />
            </Stage>
          </div>
        ))}
        <Say x={1130} y={620} start={a(2, 0.55)} size={50} color={C.ink}>each die is smaller than 7</Say>
      </Vis>
      <Tag x={150} y={420} start={a(3, 0.3)} end={a(4, 0)} color={ERR} size={52}>prime sums: out</Tag>
      {/* line 4-5: double five */}
      <Vis a={a(4, 0.05)} b={a(6, 0)}>
        <Stage>
          <Die x={300} y={480} s={150} v={5} color={DC[0]} start={a(4, 0.05)} />
          <Die x={490} y={480} s={150} v={5} color={DC[1]} start={a(4, 0.08)} />
        </Stage>
        <Eq x={720} y={340} start={a(4, 0.35)} tex="\text{sum} = 2 \times 5" size={68} />
        <Eq x={720} y={450} start={a(4, 0.65)} tex="\text{product} = 5 \times 5" size={68} />
        <Eq x={720} y={600} start={a(5, 0.2)} tex="\dfrac{25}{10} = \dfrac{5}{2}" size={92} />
        <Tag x={1320} y={640} start={a(5, 0.65)} color={GREYT} size={42}>not whole</Tag>
      </Vis>
      {/* line 6: half the number */}
      <Vis a={a(6, 0.05)} b={a(7, 0)}>
        <Eq x={150} y={265} start={a(6, 0.1)} tex="\dfrac{\text{product}}{\text{sum}} = \text{half the number}" size={68} />
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <Pair key={n} x={150 + (n - 1) * 195} y={520} start={a(6, 0.35 + 0.04 * n)} label={`${n}-${n}`} state={n % 2 === 0 ? 'ok' : 'no'} verdict={a(6, 0.62)} size={52} />
        ))}
        <Say x={150} y={640} start={a(6, 0.7)} size={46} color={DARKG}>even doubles: 2, 4 and 6</Say>
      </Vis>
      {/* line 7-8: eight pairs */}
      <Vis a={a(7, 0.05)} b={a(9, 0)}>
        <Say x={TX(12) - 150} y={385} start={a(7, 0.3)} size={42} color={C.muted}>only 6-6, a double</Say>
        {[['1-3', 0], ['1-5', 1], ['2-4', 2], ['2-6', 3], ['3-5', 4], ['3-6', 5], ['4-5', 6], ['4-6', 7]].map(([l, i]) => (
          <Pair key={l as string} x={150 + ((i as number) % 4) * 215} y={480 + Math.floor((i as number) / 4) * 100} start={a(7, 0.75 + 0.02 * (i as number))} label={l as string} state={l === '3-6' ? 'ok' : 'no'} verdict={a(8, 0.15)} size={48} />
        ))}
        <Tag x={1100} y={510} start={a(7, 0.86)} end={a(8, 0)} color={VIO}>8 pairs</Tag>
        <Say x={1050} y={480} start={a(8, 0.3)} size={64} color={DARKG}>18 ÷ 9 = 2</Say>
        <Eq x={150} y={720} start={a(8, 0.6)} tex="3 \text{ doubles} + 2 \text{ ways} = 5 \text{ rolls}" size={64} />
      </Vis>
      <Vis a={a(9, 0.1)}>
        <Card x={260} y={400} w={1400} start={a(9, 0.1)} color={VIO} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', padding: '18px 28px' }}>
          pick this one when the list gets long
        </Card>
      </Vis>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const bad = { 0: a(0, 0.12), 1: a(1, 0.12), 3: a(2, 0.12), 4: a(4, 0.12) };
  const six = ['1-1', '2-2', '3-3', '4-4', '5-5', '6-6'];
  return (
    <Bg>
      <ChRow x={120} y={160} start={() => -100} size={44} bad={bad} />
      {/* A */}
      <Vis b={a(1, 0)}>
        {['2-2', '4-4', '6-6'].map((l, i) => <Pair key={l} x={150 + i * 200} y={350} start={a(0, 0.3 + 0.08 * i)} label={l} state="ok" size={56} />)}
        <Pair x={750} y={350} start={a(0, 0.5)} label="3-6" state="no" size={56} />
        <Pair x={950} y={350} start={a(0, 0.5)} label="6-3" state="no" size={56} />
        <Say x={150} y={470} start={a(0, 0.65)} size={46} color={C.muted}>3 doubles</Say>
        <Eq x={150} y={560} start={a(0, 0.7)} tex="\dfrac{3}{36} = \dfrac{1}{12}" size={88} strike={a(0, 0.88)} />
      </Vis>
      {/* B */}
      <Vis a={a(1, 0.02)} b={a(2, 0)}>
        <Shelf4 y={350} starts={[a(1, 0.25), a(1, 0.3), a(1, 0.35), a(1, 0.4)]} size={56} />
        <Pair x={950} y={350} start={a(1, 0.45)} label="6-3" state="ghost" size={56} />
        <Eq x={150} y={560} start={a(1, 0.65)} tex="\dfrac{4}{36} = \dfrac{1}{9}" size={88} strike={a(1, 0.9)} />
      </Vis>
      {/* D */}
      <Vis a={a(2, 0.02)} b={a(3, 0)}>
        {six.map((l, i) => <Pair key={l} x={150 + i * 195} y={350} start={a(2, 0.15 + 0.05 * i)} label={l} state="lit" size={52} />)}
        <Eq x={150} y={560} start={a(2, 0.55)} tex="\dfrac{6}{36} = \dfrac{1}{6}" size={88} strike={a(2, 0.88)} />
      </Vis>
      {/* odd doubles */}
      <Vis a={a(3, 0.02)} b={a(4, 0)}>
        <Stage>
          <Die x={420} y={420} s={150} v={3} color={DC[0]} start={a(3, 0.05)} />
          <Die x={610} y={420} s={150} v={3} color={DC[1]} start={a(3, 0.08)} />
        </Stage>
        <Test x={820} y={340} w={820} start={a(3, 0.3)} sum={6} prod={9} ok={false} note="6 doesn't go into 9" />
        <Tag x={820} y={620} start={a(3, 0.6)} color={ERR} size={46}>odd doubles never work</Tag>
      </Vis>
      {/* E */}
      <Vis a={a(4, 0.02)}>
        {six.map((l, i) => <Pair key={l} x={150 + i * 195} y={350} start={a(4, 0.1 + 0.04 * i)} label={l} state="lit" size={52} />)}
        <Pair x={150 + 6 * 195 - 10} y={350} start={a(4, 0.45)} label="3-6" state="lit" size={52} />
        <Eq x={150} y={450} start={a(4, 0.55)} tex="6 + 1 = 7" size={64} />
        <Eq x={150} y={595} start={a(4, 0.7)} tex="\dfrac{7}{36}" size={88} strike={a(4, 0.9)} />
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1680} size={52}>
      Roll <Mark on={at(scene, 0, 0.25)}>2 fair eight-sided dice</Mark>, numbered <Tex tex="1" size={52} /> to <Tex tex="8" size={52} />. What is the probability that the sum divides the product?
    </QCard>
    <Stage>
      <D8 x={760} y={620} s={220} label="8" color={DC[0]} start={at(scene, 0, 0.4)} />
      <D8 x={1060} y={620} s={220} label="8" color={DC[1]} start={at(scene, 0, 0.5)} />
    </Stage>
  </Bg>
);

const X16 = (n: number) => 130 + (n - 2) * 114;
const VP: [number, number][] = [[1, 3], [1, 5], [2, 4], [1, 7], [2, 6], [3, 5], [1, 8], [2, 7], [3, 6], [4, 5], [2, 8], [3, 7], [4, 6], [4, 8], [5, 7], [6, 8], [7, 8]];
const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, t: number) => at(scene, i, t);
  const f = useCurrentFrame();
  const end5 = a(5, 0.97);
  const prm = [2, 3, 5, 7, 11, 13];
  return (
    <Bg>
      <Vis b={a(1, 0)}>
        <Eq x={960} y={400} center start={a(0, 0.1)} tex="8 \times 8 = 64 \text{ rolls}" size={110} />
      </Vis>
      <Vis a={a(1, 0.02)} b={a(2, 0)}>
        {Array.from({ length: 15 }, (_, i) => i + 2).map((n) => (
          <Tile key={n} n={n} x={X16(n)} y={250} size={100} start={a(1, 0.1 + 0.015 * n)} strike={prm.includes(n) ? a(1, 0.45 + 0.04 * prm.indexOf(n)) : undefined} fade={prm.includes(n) ? a(1, 0.7) : undefined} />
        ))}
        <Say x={X16(13) - 50} y={370} start={a(1, 0.8)} size={44} color={ERR}>new!</Say>
        <Say x={900} y={170} start={a(1, 0.15)} size={50} color={C.ink}>8 + 8 = 16</Say>
      </Vis>
      <Vis a={a(2, 0.02)} b={a(3, 0)}>
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <Pair key={n} x={150 + (n - 1) * 205} y={350} start={a(2, 0.35 + 0.03 * n)} label={`${n}-${n}`} state={n % 2 === 0 ? 'ok' : 'no'} verdict={a(2, 0.7)} size={48} />
        ))}
        <Say x={150 + 7 * 205 - 10} y={440} start={a(2, 0.75)} size={40} color={DARKG}>new!</Say>
        <Say x={150} y={560} start={a(2, 0.75)} size={64} color={DARKG} weight={900}>4 doubles</Say>
      </Vis>
      <Vis a={a(3, 0.02)} b={a(4, 0)}>
        {VP.map(([p, q], i) => {
          const win = p === 3 && q === 6;
          return <Pair key={i} x={120 + (i % 9) * 190} y={290 + Math.floor(i / 9) * 90} start={a(3, 0.08 + 0.015 * i)} label={`${p}-${q}`} state={win ? 'ok' : 'no'} verdict={a(3, 0.45)} size={44} />;
        })}
        <Vis a={a(3, 0.6)}>
          <Stage>
            <Die x={300} y={620} s={110} v={3} color={DC[0]} />
            <Die x={440} y={620} s={110} v={6} color={DC[1]} />
            <Die x={710} y={620} s={110} v={6} color={DC[0]} />
            <Die x={850} y={620} s={110} v={3} color={DC[1]} />
          </Stage>
          <Tag x={980} y={592} start={a(3, 0.65)} color={VIO}>2 ways</Tag>
        </Vis>
      </Vis>
      <Vis a={a(4, 0.02)} b={a(5, 0)}>
        <Eq x={960} y={200} center start={a(4, 0.1)} tex="4 + 2 = 6 \text{ rolls}" size={100} />
      </Vis>
      <Vis a={a(5, 0.02)}>
        <Eq x={150} y={210} start={a(5, 0.1)} tex="\dfrac{6}{64} = \dfrac{6 \div 2}{64 \div 2} = \dfrac{3}{32}" size={84} />
      </Vis>
      <Confetti x={960} y={780} start={end5 - 24} seed={11} />
      <Vis a={a(5, 0.6)}>
        <Card x={700} y={540} w={520} start={a(5, 0.6)} color={C.green} style={{ fontSize: 80, fontWeight: 900, textAlign: 'center', padding: '12px 10px 6px', background: '#e3f7ea' }}>
          <Tex tex="\dfrac{3}{32}" size={100} />
        </Card>
      </Vis>
      <Chime at={end5} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const tiles: [string, string][] = [['prime sum', 'never works'], ['double', 'only if even'], ['different numbers', '2 ways']];
  return (
    <Bg>
      <Card x={160} y={170} w={1600} start={at(scene, 0, 0.1)} style={{ fontSize: 58, fontWeight: 800, padding: '16px 30px', textAlign: 'center' }}>
        test every roll against the rule, in batches
      </Card>
      {tiles.map(([k, v], i) => (
        <Card key={i} x={120 + i * 580} y={420} w={540} start={at(scene, 1, 0.1 + 0.3 * i)} color={[VIO, GRN, DARKG][i]} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', padding: '24px 14px', height: 200 }}>
          <div style={{ color: C.muted, fontSize: 44 }}>{k}</div>
          <div style={{ fontSize: 50, marginTop: 8 }}>{v}</div>
        </Card>
      ))}
      <SignOff start={at(scene, 2, 0.1)} text="Go test the rule!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-total': SolTotal,
  'sol1-list': SolList,
  'sol1-count': SolCount,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: doubles or sum-divides-product ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Doubles', <span key="a">or <span style={{ color: ERR }}>this?</span></span>]}>
    <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
      <Die x={95} y={170} s={125} v={5} color={DC[0]} />
      <Die x={235} y={170} s={125} v={5} color={DC[1]} />
      <Die x={445} y={170} s={125} v={4} color={DC[0]} />
      <Die x={585} y={170} s={125} v={5} color={DC[1]} />
      <text x={340} y={170} fill={C.muted} fontSize={90} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">?</text>
      <text x={165} y={300} fill={DARKG} fontSize={50} fontWeight={900} textAnchor="middle" fontFamily="inherit">doubles</text>
      <text x={515} y={292} fill={VIO} fontSize={42} fontWeight={900} textAnchor="middle" fontFamily="inherit">sum divides</text>
      <text x={515} y={338} fill={VIO} fontSize={42} fontWeight={900} textAnchor="middle" fontFamily="inherit">product</text>
      <rect x={110} y={400} width={460} height={110} rx={30} fill="#fff" stroke={C.line} strokeWidth={5} />
      <text x={340} y={456} fill={C.ink} fontSize={54} fontWeight={900} textAnchor="middle" dominantBaseline="central" fontFamily="inherit">4 + 5 into 4 × 5?</text>
    </svg>
  </ThumbFrame>
);
