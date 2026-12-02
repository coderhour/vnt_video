import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { type SceneComponent, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { COLF, COLS, COLT, Cd, EX, FourRings, GN, GREY, It, MAIN, Pos, RD, Ring, TICK, Tok, Tx, TexAt, XMark, OkMark, exCol, spot, tc, wt, win } from './parts';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const exItems = (c: number, extra?: (n: number, k: number) => Partial<NonNullable<It>>): It[] =>
  EX.map((n, k) => ({ c: c === -1 ? -1 : exCol(n), d: n, ...(extra ? extra(n, k) : {}) }));

// ---------- intro ----------
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wt(scene, 0, 'by remainder');
  const t2 = wt(scene, 0, 'just four');
  const tint = ease(f, t1, 14);
  const dO = 1 - ease(f, t1 + 14, 12);
  const sh = ease(f, t2, 20);
  const cx = lerp(MAIN.cx, 330, sh), R = lerp(MAIN.R, 200, sh), r = lerp(MAIN.r, 34, sh);
  return (
    <>
      <Ring cx={cx} cy={MAIN.cy} R={R} r={r} items={EX.map((n) => ({ c: exCol(n), d: n, tint, dO }))} />
      <FourRings a={t2 + 12} />
    </>
  );
};

// ---------- question ----------
const Q1 = 'The numbers 1 to 9 go around a circle, one at each of 9 equally spaced spots.';
const Q2 = "Turning the circle doesn't make a new placement, but a mirror image does.";
const Q3 = 'In how many placements is the sum of every two neighbors ';
export const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[] }> = ({ x, y, w, size, marks }) => (
  <Cd x={x} y={y} a={-1} w={w} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, textAlign: 'left', whiteSpace: 'normal', padding: '20px 34px' }}>
    {marks ? <Mark on={marks[0]}>{Q1}</Mark> : Q1} {marks ? <Mark on={marks[1]}>{Q2}</Mark> : Q2}{' '}
    {marks ? <Mark on={marks[2]}>{Q3}</Mark> : Q3}
    <b>NOT</b> a multiple of 3?
  </Cd>
);

export const CH = ['288', '432', '864', '1,728', '7,776'];
export const Chips: React.FC<{ x: number; y: number; size?: number; a: number; w?: number; pulse?: (i: number) => number }> = ({ x, y, size = 44, a, w, pulse }) => {
  const f = useCurrentFrame();
  const o = win(f, a);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 18, opacity: o }}>
      {CH.map((c, i) => {
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 10, 16)) : 0;
        return (
          <div key={i} style={{ background: C.card, borderRadius: 18, padding: '10px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pu > 0.02 ? `4px solid rgba(123,97,255,${pu})` : '4px solid transparent', transform: `scale(${1 + 0.08 * pu})`, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: C.muted, fontSize: size * 0.72 }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

export const EmptyRing: React.FC<{ o?: number }> = ({ o = 1 }) => <Ring items={range(9).map(() => ({ c: -2 }))} o={o} />;

export const Question: SceneComponent = ({ scene }) => (
  <>
    <EmptyRing />
    <QCard x={1410} y={345} w={900} size={40} marks={[wt(scene, 1, 'The numbers'), wt(scene, 2, 'Turning'), wt(scene, 3, 'In how many')]} />
    <Pos x={560} y={420} a={wt(scene, 2, 'Turning')} b={at(scene, 3, 0)}>
      <div style={{ background: C.card, border: `6px solid ${GN}`, borderRadius: 999, padding: '10px 34px', fontSize: 50, fontWeight: 900, color: GN, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>turn = same</div>
    </Pos>
    <Pos x={560} y={530} a={wt(scene, 2, 'but a mirror')} b={at(scene, 3, 0)}>
      <div style={{ background: C.card, border: `6px solid ${C.violet}`, borderRadius: 999, padding: '10px 34px', fontSize: 50, fontWeight: 900, color: C.violet, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>mirror = different</div>
    </Pos>
    <Chips
      x={960}
      y={620}
      w={900}
      a={at(scene, 4, 0)}
      pulse={(i) => (i < 3 ? wt(scene, 4, `Choice ${'ABC'[i]}`) : wt(scene, 5, `Choice ${'DE'[i - 3]}`))}
    />
  </>
);

// ---------- asked ----------
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const t2 = at(scene, 2, 0);
  const tSpin = wt(scene, 2, 'Spin');
  const tFlip = wt(scene, 2, 'Flip');
  const rot = 40 * ease(f, tSpin + 14, 30);
  const mx = 1 - 2 * ease(f, tFlip + 10, 30);
  const hi1 = f >= t1 && f < t2;
  const p1 = spot(MAIN.cx, MAIN.cy, MAIN.R, 1);
  const p2 = spot(MAIN.cx, MAIN.cy, MAIN.R, 2);
  return (
    <>
      <Ring
        items={exItems(-1, (_n, k) => (hi1 && (k === 1 || k === 2) ? { ring: C.amber } : {}))}
        rot={rot}
        mx={mx}
        o={ease(f, 0, 14)}
      />
      <Pos x={(p1.x + p2.x) / 2 + 40} y={(p1.y + p2.y) / 2 - 30} a={t1 + 8} b={t2} sc={1}>
        <div style={{ width: 70, height: 70, borderRadius: '50%', background: C.amber, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>+</div>
      </Pos>
      <Cd x={1440} y={330} a={t1 + 14} b={t2} w={760} color={C.amber} style={{ fontSize: 56, fontWeight: 900 }}>
        sum is <span style={{ color: RD }}>not</span> a multiple of 3
      </Cd>
      <Cd x={1440} y={330} a={tSpin + 20} b={tFlip} w={700} color={GN} style={{ fontSize: 60, fontWeight: 900, color: GN }}>
        turn: same placement
      </Cd>
      <Cd x={1440} y={330} a={tFlip + 18} w={700} color={C.violet} style={{ fontSize: 60, fontWeight: 900, color: C.violet }}>
        flip: new placement
      </Cd>
    </>
  );
};

// ---------- try1 ----------
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={670} y={300} w={1100} size={42} />
    <Chips x={130} y={620} size={46} a={-1} w={1100} />
    <Countdown scene={scene} seconds={5} x={1560} y={600} tick={TICK} />
  </>
);

// ---------- colors ----------
const rowX = (n: number) => 320 + 160 * (n - 1);
const colX = [420, 960, 1500];
const MT: React.FC<{ c: number; r?: number }> = ({ c, r = 44 }) => (
  <div style={{ width: 2 * r, height: 2 * r, borderRadius: '50%', background: COLF[c], border: `${r / 11}px solid ${COLS[c]}`, boxSizing: 'border-box', boxShadow: '0 3px 10px rgba(30,40,80,0.12)' }} />
);

export const Colors: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tEx = at(scene, 4, 0);
  const starts = [wt(scene, 1, 'Three'), wt(scene, 2, 'One'), wt(scene, 3, 'Two')];
  const out = 1 - ease(f, tEx - 4, 10);
  return (
    <>
      {range(9).map((i) => {
        const n = i + 1;
        const c = n % 3;
        const j = c === 0 ? n / 3 - 1 : (n - c) / 3;
        const t0 = starts[c] + 7 * j;
        const m = ease(f, t0, 24);
        const col = c;
        const x = lerp(rowX(n), colX[col], m);
        const y = lerp(250, 540 + 100 * j, m);
        const it: It = { c: col, d: n, tint: ease(f, t0 + 6, 12), o: ease(f, 6 + 4 * i, 10) * out };
        return <Tok key={n} x={x} y={y} it={it} />;
      })}
      {[0, 1, 2].map((c) => (
        <Tx key={c} x={colX[c]} y={440} a={starts[c]} b={tEx - 4} size={52} color={COLT[c]} weight={900}>
          remainder {c}
        </Tx>
      ))}
      <TexAt x={960} y={310} a={tEx + 6} tex={`${tc(COLT[1], '4')} + ${tc(COLT[2], '8')} = 12`} size={84} />
      <Tx x={300} y={470} a={tEx + 20} size={44} color={C.muted} weight={800}>remainders</Tx>
      <TexAt x={960} y={470} a={tEx + 24} tex={`${tc(COLT[1], '1')} + ${tc(COLT[2], '2')} = 3`} size={84} />
      <Tx x={960} y={620} a={tEx + 50} size={54} color={GN}>12 and 3 are both multiples of 3</Tx>
    </>
  );
};

// ---------- rules ----------
const PairCard: React.FC<{ x: number; y: number; a: number; b?: number; cs: [number, number]; tex: string; ok: boolean }> = ({ x, y, a, b, cs, tex, ok }) => (
  <>
    <Cd x={x} y={y} a={a} b={b} w={430} color={ok ? GN : RD} style={{ padding: '18px 24px' }}>
      <div style={{ display: 'flex', gap: 26, justifyContent: 'center', alignItems: 'center', marginBottom: 6 }}>
        <MT c={cs[0]} />
        <span style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>+</span>
        <MT c={cs[1]} />
      </div>
      <Tex tex={tex} size={58} />
    </Cd>
    {ok ? <OkMark x={x + 205} y={y - 110} a={a + 8} b={b} /> : <XMark x={x + 205} y={y - 110} a={a + 8} b={b} />}
  </>
);

export const Rules: SceneComponent = ({ scene }) => {
  const t0 = at(scene, 0, 0.1), t1 = at(scene, 1, 0.1), t2 = at(scene, 2, 0.05);
  return (
    <>
      <PairCard x={520} y={330} a={t0} cs={[0, 0]} tex="0 + 0 = 0" ok={false} />
      <PairCard x={520} y={620} a={t1} cs={[1, 2]} tex="1 + 2 = 3" ok={false} />
      <PairCard x={1090} y={330} a={t2} cs={[1, 1]} tex="1 + 1 = 2" ok />
      <PairCard x={1560} y={330} a={t2 + 22} cs={[2, 2]} tex="2 + 2 = 4" ok />
      <PairCard x={1090} y={620} a={wt(scene, 2, 'gray beside')} cs={[0, 1]} tex="0 + 1 = 1" ok />
      <PairCard x={1560} y={620} a={wt(scene, 2, 'either')} cs={[0, 2]} tex="0 + 2 = 2" ok />
    </>
  );
};

/** Small legend of the two banned pairs, top right (kept through the runs scene). */
export const Legend: React.FC<{ a: number }> = ({ a }) => (
  <Pos x={1640} y={190} a={a} style={{ background: C.card, borderRadius: 24, padding: '12px 26px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 10 }}>
      <MT c={0} r={24} /><span style={{ fontSize: 44, fontWeight: 900, color: C.muted }}>+</span><MT c={0} r={24} />
      <span style={{ fontSize: 56, fontWeight: 900, color: RD, marginLeft: 12 }}>✕</span>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <MT c={1} r={24} /><span style={{ fontSize: 44, fontWeight: 900, color: C.muted }}>+</span><MT c={2} r={24} />
      <span style={{ fontSize: 56, fontWeight: 900, color: RD, marginLeft: 12 }}>✕</span>
    </div>
  </Pos>
);
export { GREY, XMark };
