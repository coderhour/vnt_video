import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { CB, CV, FigA, FigF, HitChip, InsetZ, Ring, ValleyFig } from './fig';
import { Ab, Card, CHIME, Choices, EqSplit, GR, Hl, Lbl, NEVER, ON, OK, OR, PU, RD, TexAt, TICK, Tiles, lineEnd, ramp, tc, wf, type TileLook } from './parts';

const PX = 1000;
const ok = tc(OK, String.raw`\;\checkmark`);

// ============================================================ solution 2: name the root
export const Sol2Name: SceneComponent = ({ scene }) => (
  <>
    <Ab x={960} y={50} start={ON} align="center"><Tex tex={String.raw`\sqrt{x}=x-k`} size={80} /></Ab>
    <EqSplit x={660} y={200} size={72} parts={[[String.raw`t=\sqrt{x}`, wf(scene, 0, 'root t', 1)], [String.raw`,\;t\ge0`, wf(scene, 0, 'be negative', 1)]]} />
    <EqSplit x={660} y={325} size={72} parts={[[String.raw`x=`, wf(scene, 1, 'x is')], [String.raw`t^2`, wf(scene, 1, 'squared')]]} />
    <EqSplit x={660} y={450} size={72} parts={[[String.raw`t=`, wf(scene, 1, 't equals')], [String.raw`t^2`, wf(scene, 1, 'squared', 0, 0, 1)], [String.raw`-k`, wf(scene, 1, 'minus')]]} />
    <EqSplit x={660} y={575} size={72} parts={[[String.raw`k=`, wf(scene, 2, 'k equals')], [String.raw`t^2`, wf(scene, 2, 't squared')], [String.raw`-t`, wf(scene, 2, 'minus t')]]} />
    <EqSplit x={660} y={700} size={72} parts={[[String.raw`k=t`, wf(scene, 3, 'becomes')], [String.raw`(t-1)`, wf(scene, 3, 'one')]]} color={PU} />
  </>
);

// ============================================================ solution 2: the valley k = t(t - 1)
export const Sol2Valley: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const M = CB.map;
  const t0 = wf(scene, 1, 'zero'), t1 = wf(scene, 1, 'one'), dip = wf(scene, 1, 'k is zero'), pastOne = wf(scene, 2, 'past one');
  const drawTo = ramp(f, [[dip, 0], [dip + 30, 1], [pastOne, 1], [pastOne + 60, 3.9]]);
  // flat lines
  const one = wf(scene, 3, 'flat line'), a = wf(scene, 3, 'from one', 1), b = wf(scene, 3, 'to ten', 1), out = wf(scene, 4, 'between');
  const startK = (k: number) => (k === 3 ? one : a + ((k - 1) * (b - a)) / 9);
  const flats = Array.from({ length: 10 }, (_, i) => {
    const k = i + 1, o = ease(f, startK(k), 8) * (1 - ease(f, out, 10));
    return { k, op: o, dots: o };
  });
  const zc = wf(scene, 4, 'dips'), half = wf(scene, 4, 'halfway'), there = wf(scene, 5, 'there');
  const lvl = wf(scene, 6, 'negative'), mid = ease(f, wf(scene, 7, 'square root'), 10);
  const showY = ease(f, one, 10);
  return (
    <>
      <ValleyFig cfg={CB} drawTo={drawTo} dashed={ease(f, dip, 10)} flats={flats}
        marks={[{ t: 0, k: 0, op: ease(f, t0, 8), color: OR }, { t: 1, k: 0, op: ease(f, t1, 8), color: OR }, { t: 0.5, k: -0.25, op: ease(f, there, 8) }]}
        vline={{ t: 0.5, op: ease(f, half, 10) * (1 - ease(f, wf(scene, 6, 'negative'), 10)) }}
        xt={[[0, '0', ease(f, t0, 10)], [1, '1', ease(f, t1, 10)], [2, '2', ease(f, pastOne, 10)], [3, '3', ease(f, pastOne + 20, 10)]]}
        yt={[[1, '1', showY * (1 - ease(f, out, 10))], [10, '10', ease(f, b, 10) * (1 - ease(f, out, 10))]]} />
      <InsetZ op={ease(f, zc, 12)} vline={ease(f, half, 10)} bottom={ease(f, there, 8)} level={ease(f, lvl, 10)} labels={ease(f, wf(scene, 4, 'half'), 10)} />
      <TexAt x={PX} y={100} start={wf(scene, 0, 'each t')} tex={String.raw`\text{one }t\ge0\;\leftrightarrow\;\text{one }x=t^2`} size={56} />
      <TexAt x={PX} y={180} start={wf(scene, 1, 'at t equals zero')} tex={String.raw`t=0:\;0\cdot(-1)=0`} size={56} />
      <TexAt x={PX} y={258} start={wf(scene, 1, 'at t equals one')} tex={String.raw`t=1:\;1\cdot 0=0`} size={56} />
      <TexAt x={PX} y={336} start={wf(scene, 2, 'both')} tex={String.raw`t>1:\;t>0,\;t-1>0`} size={56} />
      <Lbl x={PX} y={410} start={wf(scene, 3, 'once')} end={out} size={48} color={RD}>t can't be negative</Lbl>
      <EqSplit x={PX} y={420} size={56} parts={[[String.raw`k=`, wf(scene, 5, 'k is')], [String.raw`\dfrac{1}{2}`, wf(scene, 5, 'one half')], [String.raw`\cdot\left(-\dfrac{1}{2}\right)`, wf(scene, 5, 'times')], [String.raw`=-\dfrac{1}{4}`, wf(scene, 5, 'negative one fourth')]]} />
      <Lbl x={215} y={331} start={wf(scene, 6, 'so no')} size={48} color={RD}>0 hits</Lbl>
      <Lbl x={215} y={381} start={lvl} size={48} color={RD}>k = −1</Lbl>
      <EqSplit x={PX} y={570} size={56} parts={[[String.raw`k=1,\dots,10:\;10`, wf(scene, 6, 'same answer')], [ok, wf(scene, 6, 'answer')]]} />
      <Ab x={PX} y={690} w={870} start={wf(scene, 7, 'square root')} style={{ whiteSpace: 'normal', opacity: mid }}>
        <div style={{ background: PU, color: '#fff', borderRadius: 40, padding: '10px 36px', fontSize: 48, fontWeight: 900, lineHeight: 1.2 }}>√x and plain x together<br />→ name the root</div>
      </Ab>
    </>
  );
};

// ============================================================ common traps
const TX = 414, TY = 430;
const TCard: React.FC<{ start: number; end?: number; letter: string; value: string; children?: React.ReactNode }> = ({ start, end, letter, value, children }) => (
  <>
    <Card x={400} y={110} w={1120} h={290} start={start} end={end} border={RD} />
    <Ab x={440} y={122} start={start} end={end} style={{ display: 'flex', alignItems: 'baseline', gap: 24 }}>
      <span style={{ fontSize: 56, fontWeight: 900, color: RD }}>Choice {letter}</span>
      <span style={{ fontSize: 64, fontWeight: 900, color: RD, textDecoration: 'line-through', textDecorationThickness: 7 }}>{`\u00a0${value}\u00a0`}</span>
    </Ab>
    {children}
  </>
);
export const Traps: SceneComponent = ({ scene }) => {
  const a = wf(scene, 1, 'choice'), c = wf(scene, 2, 'choice'), d = wf(scene, 3, 'choice'), e = wf(scene, 4, 'choice');
  const pulseA = wf(scene, 1, 'out ten', 1), litA = wf(scene, 1, 'can be ten', 2), pulseC = wf(scene, 2, 'counting zero', 1), none = wf(scene, 3, 'ten negative');
  const cnt: TileLook = { bg: 'rgba(245,159,10,0.18)', bd: OR, fg: C.ink };
  const good: TileLook = { bg: 'rgba(33,196,93,0.2)', bd: OK, fg: OK };
  const look = (k: number, f: number): TileLook => {
    const p = (t: number) => 1 + 0.18 * Math.sin(Math.min(1, Math.max(0, (f - t) / 24)) * Math.PI);
    if (f >= e) return cnt;
    if (f >= d) return k >= 1 ? good : k === 0 ? {} : f >= none ? { bg: '#fff', bd: RD, fg: RD } : cnt;
    if (f >= c) return k === 0 && f >= pulseC ? { bg: 'rgba(239,67,67,0.15)', bd: RD, fg: RD, scale: p(pulseC) } : k >= 0 ? cnt : {};
    if (f >= a) return k >= 1 && k <= 9 ? good : k === 10 ? (f >= litA ? { ...good, scale: p(litA) } : f >= pulseA ? { bg: 'rgba(239,67,67,0.15)', bd: RD, fg: RD, scale: p(pulseA) } : {}) : {};
    return {};
  };
  return (
    <>
      <Choices x={560} y={400} w={900} show={(i) => wf(scene, 0, 'now') + 8 * i} end={a} />
      <Tiles x={TX} y={TY} tw={150} th={96} gap={6} size={56} show={a} look={look} />
      <TCard start={a} end={c} letter="A" value="9">
        <Lbl x={440} y={226} start={wf(scene, 1, 'leaving out')} end={c} size={52} color={C.ink}>leaves out k = 10</Lbl>
        <Lbl x={440} y={310} start={litA} end={c} size={52} color={OK}>10 is included</Lbl>
      </TCard>
      <TCard start={c} end={d} letter="C" value="11">
        <Lbl x={440} y={226} start={wf(scene, 2, 'also counting')} end={d} size={52} color={C.ink}>also counts k = 0</Lbl>
        <TexAt x={440} y={310} start={wf(scene, 2, 'zero gives')} end={d} tex={String.raw`k=0:\;x=0\text{ and }x=1`} size={56} color={RD} />
      </TCard>
      <TCard start={d} end={e} letter="D" value="20">
        <TexAt x={440} y={226} start={wf(scene, 3, 'twenty')} end={e} tex={String.raw`10+10=20`} size={60} />
        <Lbl x={440} y={310} start={none} end={e} size={52} color={RD}>negative k: 0 hits</Lbl>
      </TCard>
      <TCard start={e} letter="E" value="21">
        <TexAt x={440} y={226} start={wf(scene, 4, 'twenty-one')} tex={String.raw`\text{all }21\text{ integers}`} size={56} />
        <Lbl x={440} y={310} start={wf(scene, 4, 'even')} size={52} color={RD}>even 0 and the negatives</Lbl>
      </TCard>
    </>
  );
};

// ============================================================ trap: the fake solution
export const TrapFake: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d1 = wf(scene, 0, 'one', 0, 0, 1), d4 = wf(scene, 0, 'four');
  const neg = wf(scene, 1, 'is negative one'), chk = wf(scene, 2, 'check each');
  return (
    <>
      <FigF d1={ease(f, d1, 8)} d4={ease(f, d4, 8)} fake={ease(f, neg, 10)} ok={ease(f, chk, 12)} />
      <TexAt x={960} y={90} start={wf(scene, 0, 'square both')} tex={String.raw`x=(x-2)^2`} size={56} />
      <TexAt x={960} y={190} start={wf(scene, 0, 'you get')} tex={String.raw`x^2-5x+4=0`} size={56} />
      <EqSplit x={960} y={290} parts={[[String.raw`x=1`, d1], [String.raw`\;\text{or }x=4`, d4]]} />
      <EqSplit x={960} y={400} color={RD} parts={[[String.raw`x=1:`, wf(scene, 1, 'x equals one')], [String.raw`\sqrt{1}=1`, wf(scene, 1, 'root is one')]]} />
      <EqSplit x={960} y={490} color={RD} parts={[[String.raw`1-2`, wf(scene, 1, 'one minus two')], [String.raw`=-1`, neg], [String.raw`\ne 1`, wf(scene, 1, 'fake')]]} />
      <EqSplit x={960} y={590} color={OK} parts={[[String.raw`x=4:\;\sqrt{4}=2`, chk]]} />
      <EqSplit x={960} y={680} color={OK} parts={[[String.raw`4-2=2`, chk + 10], [ok, chk + 20]]} />
      <Lbl x={960} y={775} start={wf(scene, 2, 'squaring')} size={52} color={RD}>squaring can add a fake root</Lbl>
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ x: number; y: number; w: number; size: number; pulseAt?: number; hl?: number }> = ({ x, y, w, size, pulseAt = NEVER, hl = NEVER }) => {
  const f = useCurrentFrame();
  const c = f >= pulseAt && f < pulseAt + 60 ? OR : C.ink;
  return (
    <Card x={x} y={y} w={w} start={ON} style={{ fontSize: size, fontWeight: 700, textAlign: 'center', padding: '16px 36px' }}>
      <div style={{ whiteSpace: 'nowrap' }}>For how many integers <Hl on={hl}><Tex tex={String.raw`-6\le k\le 6`} size={size + 8} /></Hl></div>
      <div>does <Tex tex={String.raw`\textcolor{${c}}{4}\sqrt{x}=x-k`} size={size + 28} /></div>
      <div style={{ whiteSpace: 'nowrap' }}>have exactly one real solution?</div>
    </Card>
  );
};
export const Variant: SceneComponent = ({ scene }) => <VCard x={200} y={230} w={1520} size={68} pulseAt={wf(scene, 0, 'four')} hl={wf(scene, 1, 'negative six')} />;
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={90} y={250} w={1100} size={52} />
    <Countdown scene={scene} seconds={5} x={1550} y={560} tick={TICK} />
  </>
);

// ============================================================ variant solution: k = t(t - 4)
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const v0 = wf(scene, 2, 'bottom'), half = wf(scene, 2, 'halfway'), there = wf(scene, 2, 'there'), n4 = wf(scene, 2, 'negative four');
  const drawTo = ramp(f, [[v0, 0], [v0 + 50, 5.3]]);
  // flat lines: -4 (touch), -3..0 (two hits), -5 and -6 (miss), 1..6 (one hit)
  const l4 = wf(scene, 3, 'negative four'), touch = wf(scene, 3, 'touches'), oneHit = wf(scene, 3, 'one hit');
  const from4 = wf(scene, 4, 'from'), a4 = wf(scene, 4, 'three'), b4 = wf(scene, 4, 'zero', 0, 0, 0), below = wf(scene, 4, 'below'), twice = wf(scene, 4, 'twice'), miss = wf(scene, 4, 'misses');
  const from5 = wf(scene, 5, 'and'), a5 = wf(scene, 5, 'from one', 1), b5 = wf(scene, 5, 'to six', 1), once = wf(scene, 5, 'hits once');
  const flats = [
    { k: -4, op: ease(f, l4, 10) * (1 - ease(f, from4, 10)), dots: ease(f, touch, 8) * (1 - ease(f, from4, 10)) },
    ...[-3, -2, -1, 0].map((k) => { const o = ease(f, a4 + ((k + 3) * (b4 - a4)) / 3, 8) * (1 - ease(f, below, 10)); return { k, op: o, dots: o }; }),
    ...[-5, -6].map((k) => ({ k, op: ease(f, below, 10) * (1 - ease(f, from5, 10)), color: RD })),
    ...[1, 2, 3, 4, 5, 6].map((k) => { const o = ease(f, a5 + ((k - 1) * (b5 - a5)) / 5, 8); return { k, op: o, dots: o }; }),
  ];
  // the chip hides while the next group of lines comes in, so it never counts the wrong lines
  const n = f >= once ? 1 : f >= from5 ? -1 : f >= miss ? 0 : f >= below ? -1 : f >= twice ? 2 : f >= from4 ? -1 : f >= oneHit ? 1 : -1;
  return (
    <>
      <ValleyFig cfg={CV} drawTo={drawTo} dashed={ease(f, v0, 10)} flats={flats}
        marks={[{ t: 0, k: 0, op: ease(f, wf(scene, 1, 'at t equals zero', 3), 8) }, { t: 4, k: 0, op: ease(f, wf(scene, 1, 'at t equals four', 3), 8) }, { t: 2, k: -4, op: ease(f, there, 8) }]}
        vline={{ t: 2, op: ease(f, half, 10) }}
        xt={[[0, '0', ease(f, wf(scene, 1, 'at t equals zero', 3), 10)], [4, '4', ease(f, wf(scene, 1, 'at t equals four', 3), 10)], [2, '2', ease(f, wf(scene, 2, 't equals two', 2), 10)]]}
        yt={[[-4, '−4', ease(f, n4, 10)]]} />
      {n >= 0 && <HitChip x={PX} y={760} n={n} op={ease(f, f >= once ? once : f >= miss ? miss : f >= twice ? twice : oneHit, 8)} />}
      <TexAt x={PX} y={90} start={wf(scene, 0, 'name the root')} tex={String.raw`t=\sqrt{x},\;x=t^2`} size={56} />
      <EqSplit x={PX} y={170} size={56} parts={[[String.raw`4t=`, wf(scene, 0, 'four t')], [String.raw`t^2`, wf(scene, 0, 't squared')], [String.raw`-k`, wf(scene, 0, 'minus k')]]} />
      <EqSplit x={PX} y={250} size={56} parts={[[String.raw`k=`, wf(scene, 0, 'k equals')], [String.raw`t^2`, wf(scene, 0, 't squared', 0, 0, 1)], [String.raw`-4t`, wf(scene, 0, 'minus four t')]]} />
      <EqSplit x={PX} y={330} size={56} color={PU} parts={[[String.raw`k=t`, wf(scene, 1, 't times')], [String.raw`(t-4)`, wf(scene, 1, 'four below')]]} />
      <EqSplit x={PX} y={410} size={56} parts={[[String.raw`k=2`, wf(scene, 2, 'k is two')], [String.raw`\cdot(-2)`, wf(scene, 2, 'times')], [String.raw`=-4`, n4]]} />
      <TexAt x={PX} y={500} start={b5} tex={String.raw`k=1,\dots,6:\;6`} size={56} />
      <TexAt x={PX} y={575} start={wf(scene, 5, 'one more')} tex={String.raw`k=-4:\;+1`} size={56} />
      <EqSplit x={PX} y={645} size={60} color={OK} parts={[['6', wf(scene, 5, 'six', 0, 0, 1)], [String.raw`+1`, wf(scene, 5, 'plus one')], [String.raw`=7`, wf(scene, 5, 'seven')]]} />
      <Answer x={1740} y={560} value="7" start={lineEnd(scene, 5)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const draw = wf(scene, 0, 'draw both'), chk = wf(scene, 1, 'check'), sd = wf(scene, 1, 'starting dot'), nh = wf(scene, 1, 'number of hits');
  const k = ramp(f, [[nh, 0], [nh + 24, 1]]);
  return (
    <>
      <FigA k={k} curve={ease(f, draw, 20)} line={ease(f, draw + 10, 14)} dots={ease(f, chk, 10)} chip={f >= chk}
        over={<Ring f={f} t={sd} x={0} y={0} color={OK} />} />
      <Lbl x={PX} y={130} start={draw} size={56} color={C.ink}>Draw both sides</Lbl>
      <Lbl x={PX} y={210} start={wf(scene, 0, 'places')} size={56} color={C.ink}>Count where they meet</Lbl>
      <Lbl x={PX} y={330} start={sd} size={52} color={OK}>starting dot: count can change</Lbl>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};
