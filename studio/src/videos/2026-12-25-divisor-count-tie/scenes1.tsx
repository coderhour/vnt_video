import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { A, B, Card, Chip, Choices5, Lbl, PC, Pill, QCard, Slot, SwapArrow, Svg, TexAt, Tile, TICK, ta, tb, tp, win } from './parts';

const L = at;

// ============================================================ intro: a level balance, 144 vs 5,625
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = L(scene, 0, 0.8);
  const card = (cx: number, txt: string, col: string) => (
    <div style={{ position: 'absolute', left: cx - 160, top: 350, width: 320, height: 150, boxSizing: 'border-box', background: '#fff', border: `6px solid ${col}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, boxShadow: '0 6px 24px rgba(30,40,80,0.1)' }}>{txt}</div>
  );
  return (
    <>
      <Svg>
        <polygon points="960,520 890,770 1030,770" fill={C.line} />
        <rect x={820} y={770} width={280} height={26} rx={13} fill={C.line} />
        <line x1={380} y1={520} x2={1540} y2={520} stroke={C.muted} strokeWidth={16} strokeLinecap="round" />
        <circle cx={960} cy={520} r={22} fill={C.violet} />
      </Svg>
      {card(560, '144', C.primary)}
      {card(1360, '5,625', C.violet)}
      <Chip x={560 - 160} y={560 + 30 * (1 - ease(f, t, 12))} start={t} color={C.ink} size={50} w={320}>15 divisors</Chip>
      <Chip x={1360 - 160} y={560 + 30 * (1 - ease(f, t + 6, 12))} start={t + 6} color={C.ink} size={50} w={320}>15 divisors</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const marks = [L(scene, 0, 0.55), L(scene, 1, 0.1), L(scene, 1, 0.65)];
  return (
    <>
      <QCard x={110} y={130} w={1700} size={56} marks={marks} />
      <Choices5 x={470} y={520} size={56} start={(i) => L(scene, 2, 0.05 + 0.18 * i)} />
    </>
  );
};

// ============================================================ asked
const PairBox: React.FC<{ cx: number; y: number; start: number; tex: string }> = ({ cx, y, start, tex }) => (
  <Card x={cx - 150} y={y} w={300} h={110} start={start} border={C.line}>
    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Tex tex={tex} size={72} /></div>
  </Card>
);
export const Asked: SceneComponent = ({ scene }) => {
  const l0 = L(scene, 0, 0.1), l1 = L(scene, 1, 0);
  return (
    <>
      <QCard x={110} y={110} w={1700} size={40} />
      <PairBox cx={620} y={320} start={l0} tex={`(${ta('a')}, ${tb('b')})`} />
      <SwapArrow cx={960} y={375} start={l0 + 12} />
      <PairBox cx={1300} y={320} start={l0 + 24} tex={`(${tb('b')}, ${ta('a')})`} />
      <Lbl x={960} y={460} w={1000} align="center" size={52} color={C.violet} start={L(scene, 0, 0.55)}>a ≠ b: two pairs</Lbl>
      <TexAt x={620} y={560} w={300} size={72} start={l1 + 6} tex={`${ta('a')} = ${tb('b')}`} />
      <Chip x={800} y={563} color={C.muted} size={46} start={l1 + 20}>not required</Chip>
      <Lbl x={960} y={690} w={1700} align="center" size={50} start={L(scene, 1, 0.45)}>
        <Mark on={L(scene, 1, 0.5)}>number of divisors of <span style={{ color: A }}>a</span> = number of divisors of <span style={{ color: B }}>b</span></Mark>
      </Lbl>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={110} y={110} w={1700} size={44} />
    <Choices5 x={140} y={470} size={48} start={() => 0} />
    <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-rule: divisor count of 144
export const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx2 = 640, cx3 = 1250;
  const row = (cx: number, p: number, n: number, st: number, tag: string, tagAt: number) => (
    <>
      {Array.from({ length: n }, (_, k) => (
        <div key={k} style={{ position: 'absolute', left: cx - (n * 110 - 14) / 2 + k * 110, top: 330, width: 96, height: 96, boxSizing: 'border-box', borderRadius: 22, background: '#fff', border: `5px solid ${PC[p]}`, color: PC[p], fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, st + k * 12, 8), transform: `scale(${0.6 + 0.4 * ease(f, st + k * 12, 8)})` }}>{k}</div>
      ))}
      <Chip x={cx - 150} y={455} w={300} color={PC[p]} solid size={46} start={tagAt}>{tag}</Chip>
    </>
  );
  return (
    <>
      <TexAt x={240} y={150} w={400} size={92} align="center" start={L(scene, 0, 0.5)} tex="144 =" />
      <TexAt x={cx2} y={140} w={300} size={96} start={L(scene, 0, 0.55)} tex={tp(2, '2^4')} />
      <TexAt x={940} y={150} w={120} size={92} start={L(scene, 0, 0.7)} tex="\times" />
      <TexAt x={cx3} y={140} w={300} size={96} start={L(scene, 0, 0.75)} tex={tp(3, '3^2')} />
      {row(cx2, 2, 5, L(scene, 1, 0.45), '5 choices', L(scene, 1, 0.8))}
      {row(cx3, 3, 3, L(scene, 2, 0.1), '3 choices', L(scene, 2, 0.6))}
      <TexAt x={960} y={560} size={84} start={L(scene, 3, 0.05)} w={1500} tex={`(${tp(2, '4')}+1)(${tp(3, '2')}+1) = 5 \\times 3 = 15`} />
      <Pill x={470} y={710} start={L(scene, 3, 0.45)}>add 1 to each exponent, then multiply</Pill>
    </>
  );
};

// ============================================================ sol1-share: 30^4 tiles into boxes a and b
export const TILE_X = (k: number) => 780 + 100 * k;
export const TILE_Y: Record<number, number> = { 2: 420, 3: 520, 5: 620 };
const A_POS = [320, 470];
const B_POS = (j: number) => [1500 + 100 * j, 470];
export const Boxes: React.FC<{ start: number; end?: number; y?: number }> = ({ start, end, y = 345 }) => (
  <>
    <Card x={120} y={y} w={400} h={250} start={start} end={end} border={A} />
    <Card x={1400} y={y} w={400} h={250} start={start} end={end} border={B} />
    <Lbl x={320} y={y - 66} w={400} align="center" size={50} color={A} start={start} end={end}>a (first)</Lbl>
    <Lbl x={1600} y={y - 66} w={400} align="center" size={50} color={B} start={start} end={end}>b (second)</Lbl>
  </>
);
export const SolShare: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const dim = 1 - 0.75 * ease(f, L(scene, 1, 0.1), 12);
  const slide = (k: number, st: number) => {
    const p = ease(f, st, 22);
    const to = k === 0 ? A_POS : B_POS(k - 1);
    return [TILE_X(k) + (to[0] - TILE_X(k)) * p, 420 + (to[1] - 420) * p];
  };
  const st = [L(scene, 2, 0.12), L(scene, 2, 0.55), L(scene, 2, 0.68), L(scene, 2, 0.8)];
  return (
    <>
      <TexAt x={960} y={120} size={72} start={L(scene, 0, 0.3)} tex={`30 = ${tp(2)} \\times ${tp(3)} \\times ${tp(5)}`} />
      <TexAt x={960} y={225} size={72} w={1400} start={L(scene, 0, 0.5)} tex={`30^4 = ${tp(2, '2^4')} \\times ${tp(3, '3^4')} \\times ${tp(5, '5^4')}`} />
      <Boxes start={L(scene, 2, 0)} />
      {[2, 3, 5].map((p) => (
        <div key={p} style={{ opacity: win(f, L(scene, 0, 0.75)) * (p === 2 ? 1 : dim) }}>
          {[0, 1, 2, 3].map((k) => {
            const [x, y] = p === 2 ? slide(k, st[k]) : [TILE_X(k), TILE_Y[p]];
            return (
              <div key={k}>
                {p === 2 && <Tile x={TILE_X(k)} y={420} p={2} o={0.12} />}
                <Tile x={x} y={y} p={p} />
              </div>
            );
          })}
        </div>
      ))}
      <TexAt x={320} y={635} w={500} size={72} start={L(scene, 3, 0.3)} tex={`${ta('1 + 1 = 2')}`} />
      <TexAt x={1600} y={635} w={500} size={72} start={L(scene, 3, 0.55)} tex={`${tb('3 + 1 = 4')}`} />
      <Lbl x={320} y={735} w={600} align="center" size={44} color={C.muted} start={L(scene, 3, 0.35)}>factor in a's count</Lbl>
      <Lbl x={1600} y={735} w={600} align="center" size={44} color={C.muted} start={L(scene, 3, 0.6)}>factor in b's count</Lbl>
    </>
  );
};

// ============================================================ sol1-scores: the table
const ROWS = [0, 1, 2, 3, 4];
const SCORE_TEX = ['1/5', '2/4 = 1/2', '3/3 = 1', '4/2 = 2', '5/1 = 5'];
const COLX = [195, 385, 575, 765, 1060];
export const SolScores: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const start: Record<number, number> = { 1: L(scene, 0, 0.02), 0: L(scene, 1, 0.02), 2: L(scene, 2, 0.02), 3: L(scene, 3, 0.02), 4: L(scene, 3, 0.55) };
  const scoreAt: Record<number, number> = { 1: L(scene, 0, 0.5), 0: L(scene, 1, 0.55), 2: L(scene, 2, 0.4), 3: L(scene, 3, 0.2), 4: L(scene, 3, 0.8) };
  const head = ['twos in a', 'twos in b', "a's factor", "b's factor", 'score'];
  const hcol = [A, B, A, B, C.ink];
  const l4 = L(scene, 4, 0);
  return (
    <>
      {head.map((h, i) => <Lbl key={i} x={COLX[i]} y={130} w={i === 4 ? 330 : 190} align="center" size={34} color={hcol[i]} start={0}>{h}</Lbl>)}
      {ROWS.map((r) => {
        const o = win(f, start[r]);
        const tie = r === 2;
        return (
          <div key={r}>
            {o > 0 && <div style={{ position: 'absolute', left: 100, top: 185 + 118 * r, width: 1125, height: 110, boxSizing: 'border-box', borderRadius: 20, background: tie ? 'rgba(33,196,93,0.14)' : '#fff', border: `4px solid ${tie ? C.green : C.line}`, opacity: o }} />}
            {[r, 4 - r, r + 1, 5 - r].map((v, i) => (
              <Lbl key={i} x={COLX[i]} y={207 + 118 * r} w={190} align="center" size={58} weight={900} color={i % 2 ? B : A} start={start[r]}>{v}</Lbl>
            ))}
            <TexAt x={COLX[4]} y={205 + 118 * r} w={330} size={48} start={scoreAt[r]} tex={SCORE_TEX[r]} />
          </div>
        );
      })}
      <Chip x={1240} y={400} color={C.green} solid size={46} start={L(scene, 2, 0.5)} end={l4}>tie</Chip>
      {[2, 3, 5].map((p, k) => (
        <div key={p}>
          <Tile x={1290} y={255 + 160 * k} p={p} s={60} o={win(f, l4 + 8 * k)} />
          {['1/5', '1/2', '1', '2', '5'].map((t, i) => (
            <div key={i} style={{ position: 'absolute', left: 1336 + 108 * i, top: 195 + 160 * k, width: 100, height: 120, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `5px solid ${PC[p]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: win(f, l4 + 8 * k + 4 * i) }}>
              <Tex tex={t} size={48} />
            </div>
          ))}
        </div>
      ))}
    </>
  );
};

// ============================================================ sol1-cancel
const Pair: React.FC<{ cx: number; y: number; start: number; a: string; b: string; col: string }> = ({ cx, y, start, a, b, col }) => {
  const f = useCurrentFrame();
  const o = win(f, start);
  if (o <= 0) return null;
  const box = (t: string) => <div style={{ border: `5px solid ${col}`, borderRadius: 20, background: '#fff', padding: '6px 30px' }}><Tex tex={t} size={44} /></div>;
  return <div style={{ position: 'absolute', left: cx - 300, top: y, width: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>{box(a)}<Tex tex="\leftrightarrow" size={52} />{box(b)}</div>;
};
export const SolCancel: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const prod = `(\\text{score of }${tp(2)})(\\text{score of }${tp(3)})(\\text{score of }${tp(5)})`;
  const l4 = L(scene, 4, 0);
  const br = ease(f, L(scene, 4, 0.5), 14);
  return (
    <>
      <TexAt x={960} y={130} w={1800} size={50} start={L(scene, 0, 0.25)} end={l1} tex={`${prod} = \\dfrac{\\text{divisors of } ${ta('a')}}{\\text{divisors of } ${tb('b')}}`} />
      <TexAt x={960} y={150} w={1800} size={56} start={l1 + 6} tex={`${prod} = 1`} />
      <Pair cx={500} y={280} start={L(scene, 2, 0.45)} a="5" b="\dfrac15" col={C.muted} />
      <TexAt x={500} y={470} w={600} size={52} start={L(scene, 2, 0.75)} tex="5 \times \dfrac15 = 1" />
      <Pair cx={1420} y={280} start={L(scene, 3, 0.35)} a="2" b="\dfrac12" col={C.muted} />
      <TexAt x={1420} y={470} w={600} size={52} start={L(scene, 3, 0.7)} tex="2 \times \dfrac12 = 1" />
      <Slot cx={700} y={700} start={l4} />
      <Slot cx={1000} y={700} start={l4 + 6} />
      <Slot cx={1300} y={700} start={l4 + 12} tex="1" color={C.green} border={C.green} />
      <Svg><path d={`M700 685 V660 H${700 + 300 * br} V685`} stroke={C.violet} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={br} /></Svg>
      <Lbl x={850} y={595} w={400} align="center" size={50} color={C.violet} start={L(scene, 4, 0.5)}>cancel</Lbl>
    </>
  );
};
