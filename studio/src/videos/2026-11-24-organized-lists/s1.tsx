import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { At, Chip, KeyChip, Machine, QBox, STEPS, Stop, Svg, Tally, ROW, GREY } from './kit';
import { Chime, F, Pieces, Say, Tag, VIO, wf } from './parts';

// ---------------------------------------------------------------- intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const t1 = wf(scene, 1, 'every whole number');
  const t1e = wf(scene, 1, 'one idea');
  // scroll position (in chips): slow at first, a blur in line 1, then it freezes
  const slow = Math.min(f, t1) * 0.012;
  const fast = f > t1 ? (Math.min(f, t1e) - t1) ** 2 * 0.012 + (Math.min(f, t1e) - t1) * 0.05 : 0;
  const sc = slow + fast;
  const rolling = f >= t1 && f < t1e;
  const colO = F(f, 6, 12) * (1 - ease(f, L(2, 0), 10));
  const titleO = F(f, L(3, 0), 14);
  const base = Math.floor(sc);
  return (
    <>
      <div style={{ opacity: 1 - ease(f, L(2, 0), 10) }}>
        <Machine x={100} y={140} w={900} o={F(f, 0, 12)} size={72} />
        <QBox x={100} y={520} w={900} size={56} o={F(f, wf(scene, 0, 'how many'), 12)}>How many starts give <b style={{ color: VIO }}>1</b> after step 6?</QBox>
      </div>
      {/* the endless column of starting numbers, scrolling up */}
      <div style={{ position: 'absolute', left: 1280, top: 120, width: 420, height: 600, overflow: 'hidden', opacity: colO, filter: rolling ? 'blur(5px)' : undefined }}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
          const n = base + k;
          const y = (n - sc) * 108 + 20;
          const edge = Math.min(1, Math.max(0, y / 60)) * Math.min(1, Math.max(0, (560 - y) / 60));
          return (
            <div key={n} style={{ position: 'absolute', left: 90, top: y, width: 240, height: 84, borderRadius: 20, background: '#fff', border: '5px solid #d3d8e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, opacity: edge, boxShadow: '0 4px 12px rgba(30,40,80,0.1)' }}>{n + 1}</div>
          );
        })}
      </div>
      <Tag x={1490} y={728} center start={wf(scene, 1, "can't try")} out={L(2, 0)} color={VIO} size={56}>∞ starts?</Tag>
      {/* Hi, I'm Vantee. */}
      <Say x={960} y={190} w={1200} align="center" start={L(2, 0)} out={L(3, 0)} size={110} color={C.ink} weight={900}>Hi!</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, L(2, 0.05), 12) * (1 - ease(f, L(3, 0), 10)), transform: `scale(${pop(f, L(2, 0.05))})` }}>
        <BrandMark size={150} />
      </div>
      {/* title card */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 190, textAlign: 'center', opacity: titleO, transform: `translateY(${(1 - titleO) * 30}px)` }}>
        <div style={{ fontSize: 140, fontWeight: 900, color: VIO, lineHeight: 1.1 }}>Organized Lists &amp; Trees</div>
        <div style={{ marginTop: 24 }}><Pieces size={76} items={[['fixed order', wf(scene, 3, 'fixed order')], [<span key="n" style={{ color: ROW[0] }}> → nothing missed</span>, wf(scene, 3, 'nothing gets')]]} /></div>
      </div>
      {/* tiny ladder + tiny tree */}
      <Svg>
        <g opacity={F(f, wf(scene, 3, 'organized lists'), 14)}>
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x={420} y={560 + r * 90} width={110} height={56} rx={28} fill={ROW[r]} />
              {Array.from({ length: 3 - r }, (_, k) => (
                <rect key={k} x={560 + k * 100} y={560 + r * 90} width={84} height={56} rx={14} fill="#fff" stroke="#d3d8e4" strokeWidth={5} />
              ))}
              <rect x={560 + (3 - r) * 100} y={556 + r * 90} width={10} height={64} rx={5} fill={GREY} />
            </g>
          ))}
          {[[1200, 650, 1360, 560], [1200, 650, 1360, 740], [1360, 560, 1520, 515], [1360, 560, 1520, 605], [1360, 740, 1520, 695], [1360, 740, 1520, 785]].map((l, i) => (
            <line key={i} x1={l[0]} y1={l[1]} x2={l[2]} y2={l[3]} stroke={GREY} strokeWidth={6} strokeLinecap="round" />
          ))}
          {[[1200, 650], [1360, 560], [1360, 740], [1520, 515], [1520, 605], [1520, 695], [1520, 785]].map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={i === 0 ? 30 : 26} fill={i === 0 ? VIO : '#fff'} stroke={i === 0 ? VIO : ROW[0]} strokeWidth={6} />
          ))}
        </g>
      </Svg>
    </>
  );
};

// ---------------------------------------------------------------- signals
const SIG = [
  { pre: '(A) 5  (B) 7  (C) 8  (D) 9  (E) 36', mark: '', post: '', tag: 'small count' },
  { pre: 'A coin is flipped ', mark: 'three times', post: '…', tag: 'a choice at each step' },
  { pre: '…in a different order ', mark: 'count as the same', post: '', tag: "order doesn't matter" },
];
const miniY = (lv: number, k: number) => (200 * (k + 0.5)) / 2 ** lv;
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const markT = [wf(scene, 0, 'five seven and eight'), wf(scene, 1, 'three times'), wf(scene, 2, 'count as the same')];
  const tagT = [wf(scene, 0, 'count is small'), wf(scene, 1, 'choice at each step'), wf(scene, 2, "order doesn't matter")];
  const first = ease(f, wf(scene, 2, 'smallest first'), 10);
  return (
    <>
      {SIG.map((s, i) => {
        const y = 135 + i * 232;
        const st = L(i, 0);
        const p = ease(f, st, 14);
        return (
          <div key={i} style={{ position: 'absolute', left: 120, top: y, width: 1680, height: 210, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
            <div style={{ position: 'absolute', left: 30, top: 55, width: 100, height: 100, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ position: 'absolute', left: 170, top: 22, fontSize: 62, fontWeight: 600, whiteSpace: 'nowrap' }}>
              {i === 0 ? (
                <>
                  <Mark on={markT[0]}>(A) 5  (B) 7  (C) 8</Mark>  (D) 9  (E) 36
                </>
              ) : (
                <>
                  {s.pre}
                  <Mark on={markT[i]}>{s.mark}</Mark>
                  {s.post}
                </>
              )}
            </div>
            <div style={{ position: 'absolute', left: 170, top: 120, display: 'flex', alignItems: 'center', gap: 24, opacity: ease(f, tagT[i], 10), transform: `translateY(${(1 - ease(f, tagT[i], 10)) * 10}px)` }}>
              <div style={{ background: '#fff', color: ROW[1], border: `4px solid ${ROW[1]}`, borderRadius: 999, padding: '0 24px', fontSize: 48, fontWeight: 900 }}>{s.tag}</div>
              {i === 2 && <div style={{ opacity: first, fontSize: 48, fontWeight: 900, color: ROW[0] }}>list smallest first</div>}
            </div>
            {i === 1 && (
              <svg width={300} height={200} viewBox="0 0 300 200" style={{ position: 'absolute', right: 40, top: 5, opacity: ease(f, wf(scene, 1, 'a tree'), 12) }}>
                {[1, 2, 3].flatMap((lv) => Array.from({ length: 2 ** lv }, (_, k) => <line key={`${lv}-${k}`} x1={20 + (lv - 1) * 85} y1={miniY(lv - 1, k >> 1)} x2={20 + lv * 85} y2={miniY(lv, k)} stroke={GREY} strokeWidth={5} strokeLinecap="round" />))}
                {[0, 1, 2, 3].flatMap((lv) => Array.from({ length: 2 ** lv }, (_, k) => <circle key={`${lv}-${k}`} cx={20 + lv * 85} cy={miniY(lv, k)} r={lv === 0 ? 14 : 9} fill={lv === 0 ? VIO : '#fff'} stroke={lv === 0 ? VIO : ROW[0]} strokeWidth={5} />))}
              </svg>
            )}
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- steps
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const starts = [wf(scene, 0, 'pick a fixed order'), wf(scene, 0, 'list or branch'), wf(scene, 1, 'cross out'), wf(scene, 1, "count what's left")];
  return (
    <div style={{ position: 'absolute', left: 160, top: 130, width: 1600, boxSizing: 'border-box', opacity: F(f, 0, 12), background: C.card, borderRadius: 40, padding: '30px 50px', boxShadow: '0 8px 28px rgba(30,40,80,0.1)' }}>
      <div style={{ fontSize: 60, fontWeight: 900, color: VIO, marginBottom: 12 }}>Organized lists in 4 steps</div>
      {STEPS.map((s, i) => (
        <div key={i} style={{ ...fadeUp(f, starts[i], 12), display: 'flex', alignItems: 'center', gap: 36, minHeight: 130 }}>
          <div style={{ flex: 'none', width: 90, height: 90, borderRadius: '50%', background: ROW[i], color: '#fff', fontSize: 58, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.15 }}>{s}</div>
        </div>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------- demo
export const DEMO_Q = 'Pick two different numbers from 1, 2, 3, 4 and add them. How many different sums?';
const RY = [430, 550, 670];
const KX = 100;
const IX = 380;
const IW = 220;
const IG = 250;
const ROWS = [
  { key: '1 +', items: [['1+2', '3'], ['1+3', '4'], ['1+4', '5']] },
  { key: '2 +', items: [['2+3', '5'], ['2+4', '6']] },
  { key: '3 +', items: [['3+4', '7']] },
];
type DT = { key: number[]; item: number[][]; flip: number[][]; stop: number[]; strike: number; tally1: number; tally2: number };
const timesOf = (s: Scene): DT => ({
  key: [wf(s, 1, 'start with one', 0, 2), wf(s, 2, 'start with two', 0, 2), wf(s, 2, 'then three', 0, 1)],
  item: [[wf(s, 1, 'one plus two'), wf(s, 1, 'one plus three'), wf(s, 1, 'one plus four')], [wf(s, 2, 'two plus three'), wf(s, 2, 'two plus four')], [wf(s, 2, 'three plus four') + 8]],
  flip: [[wf(s, 3, 'three'), wf(s, 3, 'four'), wf(s, 3, 'five')], [wf(s, 3, 'five', 1), wf(s, 3, 'six')], [wf(s, 3, 'seven')]],
  stop: [wf(s, 1, 'one plus four', 0, 2) + 12, wf(s, 2, 'two plus four', 0, 2) + 12, wf(s, 2, 'three plus four', 0, 2) + 12],
  strike: wf(s, 4, 'cross one out'),
  tally1: wf(s, 2, 'six pairs'),
  tally2: wf(s, 4, 'five different sums'),
});
const Ladder: React.FC<{ T: DT; pulse?: number[]; flash?: number[] }> = ({ T, pulse, flash }) => (
  <>
    {ROWS.map((r, ri) => (
      <div key={ri}>
        <KeyChip x={KX} y={RY[ri]} w={220} t={r.key} color={ROW[ri]} start={T.key[ri]} pulse={pulse?.[ri]} />
        {r.items.map(([a, b], k) => (
          <Chip key={k} x={IX + k * IG} y={RY[ri]} w={IW} t={a} start={T.item[ri][k]} flip={{ to: b, at: T.flip[ri][k] }} strike={ri === 1 && k === 0 ? T.strike : undefined} />
        ))}
        <Stop x={IX + r.items.length * IG - 10} y={RY[ri]} start={T.stop[ri]} flash={flash?.[ri]} />
      </div>
    ))}
  </>
);
/** The four number cards, each shown when it is said. */
const DemoTop: React.FC<{ starts: number[] }> = ({ starts }) => {
  const f = useCurrentFrame();
  return (
    <div>
      {[1, 2, 3, 4].map((n, i) => (
        <div key={n} style={{ position: 'absolute', left: 100 + i * 150, top: 308, width: 120, height: 100, borderRadius: 24, background: '#fff', border: `5px solid ${ROW[i]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, ...fadeUp(f, starts[i], 10) }}>{n}</div>
      ))}
    </div>
  );
};
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const T = timesOf(scene);
  const from = ['one two three and four', 'two three and four', 'three and four', 'four and'].map((p) => wf(scene, 0, p));
  return (
    <>
      <QBox x={100} y={125} w={1720} size={48} o={F(f, wf(scene, 0, "let's try"), 12)}>{DEMO_Q}</QBox>
      <DemoTop starts={from} />
      <Ladder T={T} />
      <Tally x={1280} y={320} w={540} start={T.tally1} text="6 pairs" t2={T.tally2} text2="5 different sums" />
      <Chime at={T.tally2} />
    </>
  );
};

// ---------------------------------------------------------------- safe
const NEVER = 1e6;
export const Safe: SceneComponent = ({ scene }) => {
  const done: DT = { key: [-200, -200, -200], item: [[-200, -200, -200], [-200, -200], [-200]], flip: [[NEVER, NEVER, NEVER], [NEVER, NEVER], [NEVER]], stop: [-200, -200, -200], strike: NEVER, tally1: -200, tally2: -200 };
  const pulse = [wf(scene, 0, 'its smaller number', 0, 1), wf(scene, 0, 'tells you'), wf(scene, 0, 'which row')];
  const flash = [0, 8, 16].map((d) => wf(scene, 1, 'then stops', 0, 1) + d);
  return (
    <>
      <DemoTop starts={[-200, -200, -200, -200]} />
      <Ladder T={done} pulse={pulse} flash={flash} />
      <Tally x={1280} y={320} w={540} start={-200} text="6 pairs" />
      <Say x={100} y={190} w={1500} start={wf(scene, 0, 'its smaller number')} size={60} color={VIO} weight={900}>smaller number = its row</Say>
      <At x={100} y={762}>
        <Pieces size={56} color={C.green} items={[['nothing missed', wf(scene, 1, 'nothing is missed')], [' · nothing twice', wf(scene, 1, 'no pair')]]} />
      </At>
    </>
  );
};
