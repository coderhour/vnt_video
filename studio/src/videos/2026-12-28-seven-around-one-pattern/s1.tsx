import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { type SceneComponent, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { COLF, COLS, COLT, Cd, EX, GN, It, MAIN, Pos, RD, Ring, TICK, Tok, Tx, TexAt, XMark, OkMark, exCol, spot, tc, wt, win } from './parts';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const STEP = 360 / 7;

export const exItems = (c: number, extra?: (n: number, k: number) => Partial<NonNullable<It>>): It[] =>
  EX.map((n, k) => ({ c: c === -1 ? -1 : exCol(n), d: n, ...(extra ? extra(n, k) : {}) }));

// ---------- intro ----------
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = wt(scene, 0, 'by remainder');
  const t2 = wt(scene, 0, 'just one');
  const tint = ease(f, t1, 14);
  const dO = 1 - ease(f, t1 + 14, 12);
  const glow = ease(f, t2, 14) * (0.55 + 0.45 * Math.sin((f - t2) * 0.25));
  return (
    <>
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: glow }}>
        <circle cx={MAIN.cx} cy={MAIN.cy} r={MAIN.R} fill="none" stroke={C.amber} strokeWidth={30} opacity={0.5} />
      </svg>
      <Ring items={EX.map((n) => ({ c: exCol(n), d: n, tint, dO }))} />
      <Tx x={1440} y={470} a={t2 + 6} size={120} weight={900} color={C.ink}>1 pattern</Tx>
    </>
  );
};

// ---------- question ----------
const Q1 = 'The numbers 1 through 7 are placed around a circle, one on each of seven spots.';
const Q2 = 'Arrangements that differ only by a rotation are the same.';
export const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[] }> = ({ x, y, w, size, marks }) => {
  const M = ({ i, children }: { i: number; children: React.ReactNode }) => (marks ? <Mark on={marks[i]}>{children}</Mark> : <>{children}</>);
  return (
    <Cd x={x} y={y} a={-1} w={w} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, textAlign: 'left', whiteSpace: 'normal', padding: '20px 34px' }}>
      <M i={0}>{Q1}</M> <M i={1}>{Q2}</M> How many arrangements have <M i={2}>no two neighbors</M> whose sum is a <M i={3}>multiple of 3</M>?
    </Cd>
  );
};

export const CH = ['12', '24', '48', '72', '144'];
export const Chips: React.FC<{ x: number; y: number; size?: number; a: number; w?: number; pulse?: (i: number) => number }> = ({ x, y, size = 48, a, w, pulse }) => {
  const f = useCurrentFrame();
  const o = win(f, a);
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, display: 'flex', flexWrap: 'wrap', gap: 14, opacity: o }}>
      {CH.map((c, i) => {
        const pu = pulse ? ease(f, pulse(i), 6) * (1 - ease(f, pulse(i) + 10, 16)) : 0;
        return (
          <div key={i} style={{ background: C.card, borderRadius: 18, padding: '10px 18px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: pu > 0.02 ? `4px solid rgba(123,97,255,${pu})` : '4px solid transparent', transform: `scale(${1 + 0.08 * pu})`, display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ color: C.muted }}>{'ABCDE'[i]}</span>
            {c}
          </div>
        );
      })}
    </div>
  );
};

export const EmptyRing: React.FC<{ o?: number }> = ({ o = 1 }) => <Ring items={range(7).map(() => ({ c: -2 }))} o={o} />;

export const Question: SceneComponent = ({ scene }) => (
  <>
    <EmptyRing />
    <QCard x={1440} y={345} w={880} size={48} marks={[wt(scene, 1, 'the numbers'), wt(scene, 2, 'arrangements'), wt(scene, 3, 'no two neighbors'), wt(scene, 3, 'multiple of three')]} />
    <Pos x={560} y={470} a={wt(scene, 2, 'rotation')} b={at(scene, 3, 0)}>
      <div style={{ background: C.card, border: `6px solid ${GN}`, borderRadius: 999, padding: '10px 34px', fontSize: 52, fontWeight: 900, color: GN, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>turn = same</div>
    </Pos>
    <Chips
      x={1000}
      y={650}
      w={880}
      a={at(scene, 0, 0.4)}
      pulse={(i) => (i < 3 ? wt(scene, 4, `Choice ${'ABC'[i]}`) : wt(scene, 5, `Choice ${'DE'[i - 3]}`))}
    />
  </>
);

// ---------- asked ----------
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const t2 = at(scene, 2, 0);
  const tSpin = wt(scene, 2, 'spin');
  const tFlip = wt(scene, 2, 'flip');
  const rot = STEP * ease(f, tSpin + 14, 30);
  const mx = 1 - 2 * ease(f, tFlip + 10, 30);
  const hi1 = f >= t1 && f < t2;
  const p1 = spot(MAIN.cx, MAIN.cy, MAIN.R, 1);
  const p2 = spot(MAIN.cx, MAIN.cy, MAIN.R, 2);
  const mxp = (p1.x + p2.x) / 2, myp = (p1.y + p2.y) / 2;
  const d = Math.hypot(mxp - MAIN.cx, myp - MAIN.cy);
  const bx = MAIN.cx + ((mxp - MAIN.cx) / d) * (d + 90), by = MAIN.cy + ((myp - MAIN.cy) / d) * (d + 90);
  return (
    <>
      <Ring
        items={exItems(-1, (_n, k) => (hi1 && (k === 1 || k === 2) ? { ring: C.amber } : {}))}
        rot={rot}
        mx={mx}
        o={ease(f, 0, 14)}
      />
      <Pos x={bx} y={by} a={t1 + 8} b={t2}>
        <div style={{ width: 70, height: 70, borderRadius: '50%', background: C.amber, color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>+</div>
      </Pos>
      <Cd x={MAIN.cx} y={MAIN.cy} a={t1 + 14} b={t2} w={440} color={C.amber} style={{ fontSize: 48, fontWeight: 900, whiteSpace: 'normal' }}>
        <span style={{ color: RD }}>not</span> a multiple of 3
      </Cd>
      <Cd x={MAIN.cx} y={MAIN.cy} a={tSpin + 20} b={tFlip} w={440} color={GN} style={{ fontSize: 60, fontWeight: 900, color: GN }}>
        turn = same
      </Cd>
      <Cd x={MAIN.cx} y={MAIN.cy} a={tFlip + 18} w={440} color={C.violet} style={{ fontSize: 60, fontWeight: 900, color: C.violet }}>
        flip = new
      </Cd>
      <QCard x={1440} y={345} w={880} size={48} />
      <Chips x={1000} y={650} w={880} a={-1} />
    </>
  );
};

// ---------- try1 ----------
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={700} y={300} w={1150} size={48} />
    <Chips x={130} y={550} size={48} a={-1} w={600} />
    <Ring cx={1060} cy={665} R={125} r={26} items={range(7).map(() => ({ c: -2 }))} />
    <Countdown scene={scene} seconds={5} x={1560} y={585} tick={TICK} />
  </>
);

// ---------- colors ----------
const rowX = (n: number) => 410 + 180 * (n - 1);
const colX = [420, 960, 1500];
export const MT: React.FC<{ c: number; r?: number }> = ({ c, r = 44 }) => (
  <div style={{ width: 2 * r, height: 2 * r, borderRadius: '50%', background: COLF[c], border: `${r / 11}px solid ${COLS[c]}`, boxSizing: 'border-box', boxShadow: '0 3px 10px rgba(30,40,80,0.12)' }} />
);

export const Colors: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tEx = at(scene, 4, 0);
  const starts = [wt(scene, 1, 'three'), wt(scene, 2, 'one'), wt(scene, 3, 'two')];
  const out = 1 - ease(f, tEx - 4, 10);
  return (
    <>
      {range(7).map((i) => {
        const n = i + 1;
        const c = n % 3;
        const j = c === 0 ? n / 3 - 1 : (n - c) / 3;
        const t0 = starts[c] + 7 * j;
        const m = ease(f, t0, 24);
        const x = lerp(rowX(n), colX[c], m);
        const y = lerp(250, 540 + 100 * j, m);
        const it: It = { c, d: n, tint: ease(f, t0 + 6, 12), o: ease(f, 6 + 4 * i, 10) * out };
        return <Tok key={n} x={x} y={y} it={it} />;
      })}
      {[0, 1, 2].map((c) => (
        <Tx key={c} x={colX[c]} y={440} a={starts[c]} b={tEx - 4} size={52} color={COLT[c]} weight={900}>
          remainder {c}
        </Tx>
      ))}
      <TexAt x={960} y={310} a={tEx + 6} tex={`${tc(COLT[1], '4')} + ${tc(COLT[2], '5')} = 9`} size={84} />
      <Tx x={300} y={470} a={tEx + 20} size={48} color={C.muted} weight={800}>remainders</Tx>
      <TexAt x={960} y={470} a={tEx + 24} tex={`${tc(COLT[1], '1')} + ${tc(COLT[2], '2')} = 3`} size={84} />
      <Tx x={960} y={620} a={tEx + 50} size={54} color={GN}>9 and 3 are both multiples of 3</Tx>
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
  const t0 = at(scene, 0, 0.1), t1 = at(scene, 1, 0.1);
  return (
    <>
      <PairCard x={520} y={330} a={t0} cs={[0, 0]} tex="0 + 0 = 0" ok={false} />
      <PairCard x={520} y={620} a={t1} cs={[1, 2]} tex="1 + 2 = 3" ok={false} />
      <PairCard x={1090} y={330} a={wt(scene, 2, 'green plus green', 1)} cs={[1, 1]} tex="1 + 1 = 2" ok />
      <PairCard x={1560} y={330} a={wt(scene, 2, 'purple plus purple', 1)} cs={[2, 2]} tex="2 + 2 = 4" ok />
      <PairCard x={1090} y={620} a={wt(scene, 2, 'gray beside')} cs={[0, 1]} tex="0 + 1 = 1" ok />
      <PairCard x={1560} y={620} a={wt(scene, 2, 'either')} cs={[0, 2]} tex="0 + 2 = 2" ok />
    </>
  );
};

/** Small legend of the two banned pairs, top right (kept through the pin scene). */
export const Legend: React.FC<{ a: number }> = ({ a }) => (
  <Pos x={1640} y={190} a={a} style={{ background: C.card, borderRadius: 24, padding: '12px 26px', boxShadow: '0 4px 16px rgba(30,40,80,0.08)' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 10 }}>
      <MT c={0} r={24} /><span style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>+</span><MT c={0} r={24} />
      <span style={{ fontSize: 56, fontWeight: 900, color: RD, marginLeft: 12 }}>✕</span>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      <MT c={1} r={24} /><span style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>+</span><MT c={2} r={24} />
      <span style={{ fontSize: 56, fontWeight: 900, color: RD, marginLeft: 12 }}>✕</span>
    </div>
  </Pos>
);
