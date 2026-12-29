import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { Explainer, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-half-spinner-sum-six';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const INF = 1e9;
const COL: Record<number, string> = { 1: '#0cc281', 2: '#7b61ff', 3: '#f59e0b' };
const GREY = '#9aa1b0';
const frac = (a: number | string, b: number) => String.raw`\dfrac{${a}}{${b}}`;

/** Scene-relative frame of a spoken phrase in line i (words.json; hyphenated words stay whole). Throws if absent. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.split(' ');
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" #${nth} not in line ${i} of ${s.id}`);
};

// ---------- spinner ----------
type Sec = { a0: number; a1: number; n: number }; // clockwise degrees from 12 o'clock
const quarters = (n: [number, number, number, number]): Sec[] => n.map((v, i) => ({ a0: i * 90, a1: i * 90 + 90, n: v }));
const halfRight = (big: number, low: number, up: number): Sec[] => [{ a0: 0, a1: 180, n: big }, { a0: 180, a1: 270, n: low }, { a0: 270, a1: 360, n: up }];
const MAIN = halfRight(1, 2, 3);
const MAIN4 = quarters([1, 1, 2, 3]);
const NEW = halfRight(2, 1, 3);
const NEW4 = quarters([2, 2, 1, 3]);
/** p = 0: three equal sectors; p = 1: the real spinner. */
const morph = (p: number): Sec[] => {
  const m = (a: number, b: number) => a + (b - a) * p;
  return [{ a0: m(30, 0), a1: m(150, 180), n: 1 }, { a0: m(150, 180), a1: 270, n: 2 }, { a0: 270, a1: m(390, 360), n: 3 }];
};
const pt = (cx: number, cy: number, r: number, a: number): [number, number] => {
  const t = (a * Math.PI) / 180;
  return [cx + r * Math.sin(t), cy - r * Math.cos(t)];
};

type Hl = { on: number[]; from: number; to?: number }; // sector indexes kept bright in this window, the others dim
const Spinner: React.FC<{ cx: number; cy: number; R: number; secs?: Sec[]; cut?: number; hl?: Hl[]; arrow?: number; ghosts?: number }> = ({
  cx, cy, R, secs = MAIN, cut = 0, hl = [], arrow = 35, ghosts = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <circle cx={cx} cy={cy} r={R + 5} fill="#fff" stroke={C.ink} strokeWidth={6} />
      {secs.map((s, i) => {
        const [x0, y0] = pt(cx, cy, R, s.a0);
        const [x1, y1] = pt(cx, cy, R, s.a1);
        const [lx, ly] = pt(cx, cy, R * 0.68, (s.a0 + s.a1) / 2);
        const dim = Math.max(0, ...hl.map((h) => (h.on.includes(i) ? 0 : ease(f, h.from, 8) * (1 - ease(f, (h.to ?? INF) - 8, 8)))));
        const d = `M ${cx} ${cy} L ${x0} ${y0} A ${R} ${R} 0 ${s.a1 - s.a0 > 180 ? 1 : 0} 1 ${x1} ${y1} Z`;
        return (
          <g key={i} opacity={1 - 0.75 * dim}>
            <path d={d} fill={COL[s.n]} stroke={secs.length === 4 ? 'none' : '#fff'} strokeWidth={6} strokeLinejoin="round" />
            <text x={lx} y={ly + 3} fontFamily={NUNITO} fontWeight={900} fontSize={R * 0.32} fill="#fff" textAnchor="middle" dominantBaseline="central">{s.n}</text>
          </g>
        );
      })}
      {secs.length === 4 && <path d={`M ${cx} ${cy - R} V ${cy + R} M ${cx - R} ${cy} H ${cx}`} stroke="#fff" strokeWidth={6} />}
      {cut > 0 && <line x1={cx + R} y1={cy} x2={cx + R - R * cut} y2={cy} stroke="#fff" strokeWidth={8} />}
      {range(ghosts + 1).reverse().map((g) => (
        <g key={g} transform={`rotate(${arrow - g * 13} ${cx} ${cy})`} opacity={g ? 0.4 - g * 0.07 : 1}>
          <line x1={cx} y1={cy} x2={cx} y2={cy - 0.34 * R} stroke={C.ink} strokeWidth={R * 0.05} strokeLinecap="round" />
          <path d={`M ${cx} ${cy - 0.5 * R} l ${-R * 0.08} ${R * 0.17} h ${R * 0.16} Z`} fill={C.ink} />
        </g>
      ))}
      <circle cx={cx} cy={cy} r={R * 0.07} fill={C.ink} />
    </g>
  );
};

// ---------- pieces ----------
/** A result: a coloured number tile, or an empty "?" slot. */
const Tile: React.FC<{ n?: number; s?: number; grey?: boolean }> = ({ n, s = 80, grey }) => (
  <span style={{ display: 'inline-flex', flexShrink: 0, width: s, height: s, boxSizing: 'border-box', borderRadius: s * 0.2, alignItems: 'center', justifyContent: 'center', fontSize: Math.max(48, s * 0.64), lineHeight: 1, fontWeight: 900,
    background: n === undefined ? '#fff' : grey ? GREY : COL[n], color: n === undefined ? GREY : '#fff', border: n === undefined ? `4px dashed ${GREY}` : 'none' }}>{n ?? '?'}</span>
);
/** A slot whose "?" becomes the number at frame `on`. */
const Slot: React.FC<{ n: number; on: number; s?: number }> = ({ n, on, s }) => <Tile n={useCurrentFrame() >= on ? n : undefined} s={s} />;
const Trio: React.FC<{ v: number[]; s?: number; grey?: boolean }> = ({ v, s = 72, grey }) => (
  <span style={{ display: 'inline-flex', gap: 8 }}>{v.map((n, i) => <Tile key={i} n={n} s={s} grey={grey} />)}</span>
);
const F: React.FC<{ a: number | string; b: number; size?: number; color?: string }> = ({ a, b, size = 60, color }) => <Tex tex={frac(a, b)} size={size} color={color} />;

type Part = [React.ReactNode, number];
/** Parts on one line, vertically centred on y, each appearing at its own frame. Space is reserved, so nothing shifts. */
const Row: React.FC<{ x: number; y: number; parts: Part[]; size?: number; color?: string; gap?: number; end?: number; center?: boolean }> = ({ x, y, parts, size = 60, color = C.ink, gap = 20, end = INF, center }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, -50%)`, display: 'flex', alignItems: 'center', gap, whiteSpace: 'nowrap', fontSize: size, fontWeight: 800, color, lineHeight: 1.15 }}>
      {parts.map(([n, s], i) => <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}>{n}</span>)}
    </div>
  );
};
const PillTag: React.FC<{ x: number; y: number; start: number; color: string; tall?: boolean; children: React.ReactNode }> = ({ x, y, start, color, tall, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) scale(${pop(f, start)})`, background: color, color: '#fff', borderRadius: tall ? 40 : 999, padding: tall ? '16px 40px' : '10px 36px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 20 }}>{children}</div>;
};
const Panel: React.FC<{ x: number; y: number; w: number; h: number; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, color, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: C.card, borderRadius: 28, border: color ? `6px solid ${color}` : 'none', padding: '24px 34px', fontSize: 48, fontWeight: 700, lineHeight: 1.28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{children}</div>
);
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
);
/** Group shown in [from, to), cut hard at both ends; its first part starts 10 frames early, so it is fully up at the cut (no blink). */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  return f >= from && f < to ? <>{children}</> : null;
};

const VALS: [number, number][] = [[1, 64], [3, 32], [13, 64], [1, 4], [7, 27]];
const CW = 192;
/** Choice chips (1040 px wide). `pulse[i]` = frame it is read out; `trap` = the chip outlined in red now. */
const Chips: React.FC<{ x: number; y: number; pulse?: number[]; trap?: number; start?: number }> = ({ x, y, pulse, trap, start = -99 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {VALS.map(([a, b], i) => {
        const t = pulse ? f - pulse[i] : -1;
        const pv = t > 0 && t < 40 ? Math.sin((Math.PI * t) / 40) : 0;
        const edge = trap === i ? C.red : pv > 0.01 ? C.violet : 'transparent';
        return (
          <div key={i} style={{ position: 'absolute', left: x + i * (CW + 20), top: y, width: CW, height: 152, boxSizing: 'border-box', background: C.card, borderRadius: 22, border: `6px solid ${edge}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, transform: `scale(${1 + 0.08 * pv})`, opacity: ease(f, start + i * 4, 8) * (trap !== undefined && trap !== i ? 0.45 : 1), boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
            <span style={{ fontSize: 48, fontWeight: 900, color: trap === i ? C.red : C.muted }}>{'ABCDE'[i]}</span>
            <F a={a} b={b} size={48} color={trap === i ? C.red : undefined} />
          </div>
        );
      })}
    </>
  );
};

const PROMPT = 'In the spinner shown, the sector labeled 1 is half of the circle, and the sectors labeled 2\u00a0and\u00a03 are each a quarter. It is spun 3\u00a0times. What is the probability that the sum of the three numbers is\u00a06?';
const PROMPT2 = 'On a new spinner, 2 fills half of the circle. 1\u00a0and\u00a03 fill a quarter each. It is spun 3\u00a0times. What is the probability that the sum\u00a0is\u00a05?';
const slots = (n: number, at: number, sum: number): Part[] => [[<><Tile s={n} />+<Tile s={n} />+<Tile s={n} /></>, at], [<>= {sum}</>, at]];

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const turn = ease(f, 0, 110);
  return (
    <>
      <Stage><Spinner cx={430} cy={460} R={290} arrow={35 - 1440 * (1 - turn)} ghosts={f < 80 ? 3 : 0} /></Stage>
      <Row x={900} y={320} size={96} parts={[['3 spins', -99]]} />
      <Row x={900} y={520} size={90} parts={[[<><Tile s={130} />+<Tile s={130} />+<Tile s={130} /></>, -99]]} />
      <PillTag x={1160} y={710} color={C.violet} start={wf(scene, 0, 'they')}>sum = 6?</PillTag>
    </>
  );
};

const Question: SceneComponent = ({ scene: s }) => {
  const l3 = wf(s, 3, 'three times');
  const f = useCurrentFrame();
  const sum = wf(s, 3, 'sum');
  return (
    <>
      <Stage>
        <Spinner cx={430} cy={460} R={290} hl={[{ on: [0], from: wf(s, 1, 'sector'), to: s.lines[2].from + 4 }, { on: [1, 2], from: s.lines[2].from, to: l3 }]} arrow={35 + 1080 * ease(f, l3, 60)} />
      </Stage>
      <Panel x={820} y={120} w={1040} h={370}>{PROMPT}</Panel>
      <Row x={1340} y={585} center size={72} parts={[[<><Tile s={92} />+<Tile s={92} />+<Tile s={92} /></>, l3], ['= 6', sum]]} />
      <Chips x={820} y={677} start={16} pulse={[wf(s, 4, 'choice a'), wf(s, 4, 'choice b'), wf(s, 4, 'choice c'), wf(s, 5, 'choice d'), wf(s, 5, 'choice e')]} />
    </>
  );
};

const Asked: SceneComponent = ({ scene: s }) => {
  const lo = wf(s, 0, 'smallest');
  const hi = wf(s, 0, 'largest');
  const plus = (n: number) => <><Tile n={n} s={68} />+<Tile n={n} s={68} />+<Tile n={n} s={68} /></>;
  const goal = wf(s, 1, 'six');
  return (
    <>
      <Stage><Spinner cx={430} cy={460} R={290} /></Stage>
      <Panel x={820} y={120} w={1040} h={370}>{PROMPT}</Panel>
      <Chips x={820} y={677} />
      <Win to={goal}>
        <Row x={830} y={585} gap={12} size={56} parts={[[plus(1), lo], ['= 3', wf(s, 0, 'three', 1)]]} />
        <Row x={1410} y={585} gap={12} size={56} parts={[[plus(3), hi], ['= 9', wf(s, 0, 'nine')]]} />
      </Win>
      <PillTag x={1340} y={585} color={C.violet} start={goal}>sum = 6 exactly</PillTag>
    </>
  );
};

const makePause = (variant: boolean): SceneComponent => ({ scene }) => (
  <>
    <Stage><Spinner cx={310} cy={400} R={225} secs={variant ? NEW : MAIN} /></Stage>
    <Panel x={590} y={120} w={780} h={variant ? 380 : 500}>{variant ? PROMPT2 : PROMPT}</Panel>
    {variant ? <Row x={980} y={600} center size={72} parts={slots(100, -99, 5)} /> : <Chips x={440} y={672} />}
    <Countdown scene={scene} seconds={5} x={1630} y={410} tick={TICK} />
  </>
);

const Sol1: SceneComponent = ({ scene: s }) => {
  const three = wf(s, 1, 'three');
  const no3 = wf(s, 2, 'no');
  const two = wf(s, 3, 'two'); // not the line start: '= 6' stays 2 s and the side never goes blank
  return (
    <>
      <Stage><Spinner cx={330} cy={450} R={240} hl={[{ on: [2], from: three, to: no3 }, { on: [0, 1], from: no3 - 8, to: two }]} /></Stage>
      <Win to={two}>
        <Row x={690} y={190} size={72} parts={[slots(92, wf(s, 0, 'three'), 6)[0], ['= 6', wf(s, 0, 'six')]]} />
        <Row x={690} y={350} size={56} parts={[['With a 3:', wf(s, 1, "there's")], [<><Tile n={3} />+<Slot n={1} on={wf(s, 1, 'one')} />+<Slot n={2} on={wf(s, 1, 'two', 1)} /></>, three], ['= 6', wf(s, 1, 'two', 1) + 8]]} />
        <Row x={690} y={470} size={52} color={C.violet} parts={[['the other two spins add to 3', wf(s, 1, 'add to three')]]} />
        <Row x={690} y={640} size={56} parts={[['No 3:', no3], [<Tile n={2} />, wf(s, 2, 'two')], [<>+<Tile n={2} /></>, wf(s, 2, 'two', 1)], [<>+<Tile n={2} /></>, wf(s, 2, 'two', 2)], ['= 6', wf(s, 2, 'six')]]} />
        <Row x={690} y={760} size={52} color={C.violet} parts={[['the most we can reach', wf(s, 2, 'most')]]} />
      </Win>
      <Win from={two}>
        <Row x={690} y={180} size={64} parts={[['Two kinds of results', two - 10]]} />
        <Row x={690} y={370} size={56} gap={40} parts={[[<Trio v={[2, 2, 2]} s={110} />, wf(s, 3, 'all')], ['all 2s', wf(s, 3, 'twos')]]} />
        <Row x={690} y={590} size={56} gap={10} parts={[[<Tile n={1} s={110} />, wf(s, 3, 'one')], [<Tile n={2} s={110} />, wf(s, 3, 'two', 1) + 8], [<Tile n={3} s={110} />, wf(s, 3, 'three')], [<span style={{ marginLeft: 30 }}>in any order</span>, wf(s, 3, 'two', 1)]]} />
      </Win>
    </>
  );
};

/** Three tiles with their chances multiplied under them. */
const Product: React.FC<{ v: number[]; x: number; y: number; step: number; tiles: number[]; fr: number[]; res: React.ReactNode; resAt: number; s?: number }> = ({ v, x, y, step, tiles, fr, res, resAt, s = 100 }) => (
  <>
    {v.map((n, i) => (
      <div key={i}>
        <Row x={x + i * step} y={y} center parts={[[<Tile n={n} s={s} />, tiles[i]]]} />
        <Row x={x + i * step} y={y + s / 2 + 98} center parts={[[<F a={1} b={n === 1 ? 2 : 4} size={56} color={COL[n]} />, fr[i]]]} />
        {i > 0 && <Row x={x + (i - 0.5) * step} y={y + s / 2 + 98} center size={64} parts={[['×', fr[i] - 6]]} />}
      </div>
    ))}
    <Row x={x + 2.5 * step - 20} y={y + s / 2 + 98} size={64} parts={[[<>= {res}</>, resAt]]} />
  </>
);

const Twos: SceneComponent = ({ scene: s }) => {
  const t = wf(s, 0, 'all');
  return (
    <>
      <Stage><Spinner cx={330} cy={450} R={240} hl={[{ on: [1], from: wf(s, 0, 'lands') }]} /></Stage>
      <Row x={690} y={180} size={56} parts={[['Each spin: chance of a 2 is', wf(s, 0, 'each')], [<F a={1} b={4} color={COL[2]} />, wf(s, 0, 'one')]]} />
      <Product v={[2, 2, 2]} x={780} y={400} step={230} s={120} tiles={[t, t + 5, t + 10]} fr={range(3).map((i) => wf(s, 1, 'one fourth', i))} res={<F a={1} b={64} size={72} />} resAt={wf(s, 1, 'one over')} />
    </>
  );
};

const ORDERS = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]];
/** The six orders, two per first number. `cols[k]` = frame the k-th tiles appear (the second column of orders starts at cols[1]); `hot` = the order outlined now. */
const OrderGrid: React.FC<{ x: number; y: number; cols?: number[]; hot?: number; grey?: boolean }> = ({ x, y, cols = [-99, -99, -99], hot, grey }) => {
  const f = useCurrentFrame();
  return (
    <>
      {ORDERS.map((o, i) => (
        <div key={i} style={{ position: 'absolute', left: x + (i % 2) * 300, top: y + Math.floor(i / 2) * 100, display: 'flex', gap: 8, padding: 7, borderRadius: 24, border: `6px solid ${hot === i ? C.ink : 'transparent'}`, opacity: ease(f, cols[0], 1) }}>
          {o.map((n, k) => <span key={k} style={{ opacity: ease(f, k === 0 && i % 2 ? cols[1] : cols[k], 8) }}><Tile n={n} s={72} grey={grey} /></span>)}
        </div>
      ))}
    </>
  );
};

const Mixed: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const step0 = s.lines[2].from;
  const k = f < step0 ? 0 : Math.min(5, Math.floor((f - step0) / 23));
  const hot = f >= step0 && f < s.lines[3].from ? k : undefined;
  const first = wf(s, 1, 'three choices');
  const next = wf(s, 1, 'two');
  const last = wf(s, 1, 'one');
  const ans = wf(s, 5, 'thirteen');
  const [h, q2, q3, res] = [wf(s, 0, 'one half'), wf(s, 0, 'one fourth'), wf(s, 0, 'one fourth', 1), wf(s, 0, 'one over')];
  return (
    <>
      <Win to={s.lines[3].from}>
        <Stage><Spinner cx={1400} cy={460} R={270} hl={[{ on: [0], from: h, to: q2 + 12 }, { on: [1], from: q2, to: q3 + 12 }, { on: [2], from: q3, to: res }]} /></Stage>
      </Win>
      <Product v={ORDERS[hot ?? 0]} x={200} y={182} step={210} s={88} tiles={[wf(s, 0, 'one'), wf(s, 0, 'two'), wf(s, 0, 'three')]} fr={[h, q2, q3]} res={<F a={1} b={32} size={56} />} resAt={res} />
      <OrderGrid x={140} y={422} cols={[first, next, last]} hot={hot} />
      <Row x={150} y={775} size={60} parts={[['3', first], ['× 2', next], ['× 1', last], ['= 6 orders', wf(s, 1, 'six')]]} />
      <Row x={1080} y={200} gap={18} parts={[['6', wf(s, 3, 'six') - 10], ['×', wf(s, 3, 'times')], [<F a={1} b={32} />, wf(s, 3, 'one')], [<>= <F a={6} b={32} /></>, wf(s, 3, 'six', 1)], [<>= <F a={12} b={64} /></>, wf(s, 3, 'twelve')]]} />
      <Row x={1175} y={445} center parts={[[<F a={12} b={64} />, s.lines[4].from]]} />
      <Row x={1175} y={560} center size={48} color={C.muted} parts={[['6 orders', s.lines[4].from]]} />
      <Row x={1310} y={445} center parts={[['+', s.lines[4].from]]} />
      <Row x={1450} y={445} center parts={[[<F a={1} b={64} color={COL[2]} />, wf(s, 4, 'one')]]} />
      <Row x={1450} y={560} center size={48} color={COL[2]} parts={[['all 2s', wf(s, 4, 'all')]]} />
      <Row x={1570} y={445} center parts={[['=', wf(s, 4, 'is')]]} />
      <Row x={1700} y={445} center parts={[[<F a={13} b={64} size={80} color={C.green} />, ans]]} />
      <PillTag x={1450} y={730} tall color={C.green} start={wf(s, 5, 'choice c')}>C <F a={13} b={64} size={48} color="#fff" /> ✓</PillTag>
      <Chime start={s.lines[5].from + s.lines[5].frames - 4} />
    </>
  );
};

const Sol2: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const cutAt = wf(s, 0, 'cut');
  const cut = ease(f, cutAt, 30);
  const done = f >= cutAt; // two labels from the first cut frame, so the cut never strikes through the "1"
  const either = wf(s, 3, 'either');
  const X = 850;
  return (
    <>
      <Stage>
        <Spinner cx={430} cy={460} R={290} secs={done ? MAIN4 : MAIN} cut={cut} hl={[
          { on: [2], from: s.lines[2].from, to: s.lines[3].from },
          { on: [0], from: either, to: either + 32 }, { on: [1], from: either + 24, to: either + 64 },
        ]} />
      </Stage>
      <Row x={X} y={165} size={56} gap={10} parts={[[<span style={{ marginRight: 14 }}>4 equal slices:</span>, wf(s, 0, 'four')], [<Tile n={1} />, wf(s, 0, 'one')], [<Tile n={1} />, wf(s, 0, 'one', 1)], [<Tile n={2} />, wf(s, 0, 'two')], [<Tile n={3} />, wf(s, 0, 'three')]]} />
      <Row x={X} y={278} size={60} parts={[['4', wf(s, 1, 'four', 1)], ['× 4', wf(s, 1, 'four', 2)], ['× 4', wf(s, 1, 'four', 3)], ['= 64', wf(s, 1, 'sixty-four')], ['results', wf(s, 1, 'results')]]} />
      <Row x={X} y={388} size={56} gap={30} parts={[[<Trio v={[2, 2, 2]} s={80} />, wf(s, 2, 'all')], ['1 way', wf(s, 2, 'one')]]} />
      <Row x={X} y={490} size={56} gap={16} parts={[[<Trio v={[1, 2, 3]} s={80} />, wf(s, 3, 'one')], [<span style={{ marginLeft: 14 }}>6 orders</span>, wf(s, 3, 'six')], ['× 2 slices', either], ['= 12', wf(s, 3, 'twelve')]]} />
      <Row x={X} y={614} size={60} parts={[['12', wf(s, 4, 'twelve')], ['+ 1', wf(s, 4, 'one')], ['= 13 ways', wf(s, 4, 'thirteen')], [<span style={{ marginLeft: 50, display: 'inline-flex', alignItems: 'center', gap: 20, color: C.green }}><F a={13} b={64} size={56} /> ✓</span>, wf(s, 4, 'sixty-four')]]} />
      <PillTag x={1350} y={757} color={C.violet} start={wf(s, 5, 'uneven')}>uneven sectors → equal slices</PillTag>
    </>
  );
};

const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const [a, e, , b] = s.lines.map((l) => l.from);
  const d = wf(s, 5, 'd'); // chip and picture switch on the letter, so trap B's last labels stay 2 s
  const but = wf(s, 2, 'but');
  const forgot = wf(s, 4, 'forgot');
  const slices = wf(s, 4, 'but');
  const trap = f < e ? 0 : f < b ? 4 : f < d ? 1 : 3;
  const RED = C.red;
  return (
    <>
      <Chips x={440} y={125} trap={trap} />
      <Win from={a} to={e}>
        <Row x={200} y={400} size={56} parts={[[<F a={1} b={64} size={56} />, a - 10], ['counts only', wf(s, 0, 'counts')]]} />
        <Row x={200} y={556} size={56} gap={30} parts={[[<Trio v={[2, 2, 2]} s={100} />, wf(s, 0, 'all')]]} />
        <Row x={200} y={676} size={56} parts={[['1 way', wf(s, 0, 'twos')]]} />
        <Row x={1000} y={400} size={56} color={RED} parts={[['Left out: every order of 1, 2, 3', wf(s, 0, 'leaves')]]} />
        <OrderGrid x={990} y={470} cols={[wf(s, 0, 'every'), wf(s, 0, 'every'), wf(s, 0, 'every')]} />
      </Win>
      <Win from={e} to={b}>
        <Stage><Spinner cx={430} cy={570} R={235} arrow={60} secs={morph(ease(f, but, 40))} hl={[{ on: [0], from: wf(s, 2, 'twice') }]} /></Stage>
        <Win to={but}>
          <Row x={800} y={410} size={56} color={RED} parts={[['three equal sectors?', wf(s, 1, 'treats')]]} />
          <Row x={800} y={540} size={56} parts={[[<F a={1} b={3} color={COL[1]} />, wf(s, 1, 'one')], [<F a={1} b={3} color={COL[2]} />, wf(s, 1, 'one') + 5], [<F a={1} b={3} color={COL[3]} />, wf(s, 1, 'one') + 10], ['each', wf(s, 1, 'each')]]} />
        </Win>
        <Row x={800} y={730} size={56} color={C.muted} parts={[['If equal: 7', wf(s, 2, 'seven')], ['of 27 results', wf(s, 2, 'twenty-seven')], ['make 6', wf(s, 2, 'make')]]} />
        <Win from={but}>
          <Row x={800} y={430} size={60} parts={[['Our spinner is not equal:', but]]} />
          <Row x={800} y={565} size={60} parts={[[<Tile n={1} s={90} />, wf(s, 2, 'one')], ['is twice as big', wf(s, 2, 'twice')]]} />
        </Win>
      </Win>
      <Win from={b} to={d}>
        <Row x={150} y={385} parts={[[<F a={3} b={32} size={56} />, b - 10], [<>= <F a={6} b={64} size={56} /></>, wf(s, 3, 'six')]]} />
        <OrderGrid x={140} y={490} cols={[wf(s, 3, 'six'), wf(s, 3, 'six'), wf(s, 3, 'six')]} />
        <Row x={470} y={390} size={56} parts={[['6 ways', wf(s, 4, 'once')]]} />
        <Row x={830} y={390} size={56} gap={24} parts={[[<Trio v={[2, 2, 2]} s={80} grey />, forgot], [<span style={{ color: RED }}>forgotten</span>, forgot]]} />
        <Win from={slices}>
          <Stage><Spinner cx={960} cy={650} R={170} secs={MAIN4} cut={1} hl={[{ on: [0, 1], from: slices }]} /></Stage>
          <Row x={1190} y={590} size={56} gap={16} parts={[[<><Tile n={1} s={80} /> has 2 slices:</>, slices]]} />
          <Row x={1190} y={710} size={56} color={RED} parts={[['count each order twice', slices]]} />
        </Win>
      </Win>
      <Win from={d}>
        <Row x={200} y={410} size={64} parts={[[<F a={1} b={4} size={56} />, d - 10], [<>= <F a={16} b={64} size={56} /></>, wf(s, 5, 'sixteen')]]} />
        <Row x={620} y={410} size={56} color={RED} parts={[['needs 16 ways', wf(s, 5, 'sixty-four') + 14]]} />
        <Row x={200} y={565} size={56} gap={24} parts={[[<Trio v={[1, 2, 3]} s={90} />, wf(s, 5, 'listed')], ['6 orders × 2 slices = 12 ways', wf(s, 5, 'listed') + 6]]} />
        <Row x={200} y={685} size={56} gap={24} parts={[[<Trio v={[2, 2, 2]} s={90} />, wf(s, 5, 'every')], ['1 way', wf(s, 5, 'every') + 4]]} />
        <PillTag x={1120} y={690} color={C.violet} start={wf(s, 5, 'only')}>only 13 ways</PillTag>
      </Win>
    </>
  );
};

const Variant: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const sp = wf(s, 1, 'three times');
  return (
    <>
      <Stage><Spinner cx={430} cy={460} R={290} secs={NEW} arrow={35 + 1080 * ease(f, sp, 60)} hl={[{ on: [0], from: wf(s, 0, 'two'), to: wf(s, 0, 'one') + 4 }, { on: [1, 2], from: wf(s, 0, 'one'), to: sp }]} /></Stage>
      <Panel x={820} y={160} w={1040} h={290}>{PROMPT2}</Panel>
      <Row x={1340} y={610} center size={80} parts={[[<><Tile s={120} />+<Tile s={120} />+<Tile s={120} /></>, sp], ['= 5', wf(s, 1, 'sum')]]} />
    </>
  );
};

const VariantAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const cutAt = s.lines[0].from;
  const X = 680;
  const pos = ['first', 'second', 'last'];
  const orders = (i: number, vs: number[][]): Part[] => vs.map((v, k) => [<Trio v={v} s={76} />, wf(s, i, pos[k])]);
  const either = wf(s, 3, 'either');
  const end = wf(s, 5, 'fifteen');
  const s0 = (w: string) => wf(s, 0, w);
  return (
    <>
      <Stage>
        <Spinner cx={330} cy={450} R={240} secs={f >= cutAt ? NEW4 : NEW} cut={ease(f, cutAt, 30)} hl={[{ on: [0], from: either, to: either + 32 }, { on: [1], from: either + 24, to: either + 64 }]} />
      </Stage>
      <Row x={X} y={165} size={56} gap={10} parts={[[<Tile n={1} />, s0('one')], [<Tile n={2} />, s0('two')], [<Tile n={2} />, s0('two') + 30], [<Tile n={3} />, s0('three')], [<span style={{ marginLeft: 50 }}>4 × 4 × 4 = 64 results</span>, s0('sixty-four')]]} />
      <Row x={X} y={300} size={56} gap={36} parts={[...orders(1, [[3, 1, 1], [1, 3, 1], [1, 1, 3]]), ['3 ways', wf(s, 1, 'three ways')]]} />
      <Row x={X} y={420} size={56} gap={36} parts={orders(2, [[1, 2, 2], [2, 1, 2], [2, 2, 1]])} />
      <Row x={X} y={540} size={56} parts={[['3 orders', wf(s, 3, 'three')], ['× 2', wf(s, 3, 'two', 2)], ['× 2', wf(s, 3, 'two', 3)], ['= 12 ways', wf(s, 3, 'twelve')]]} />
      <Row x={X} y={715} size={68} gap={26} parts={[[<Tex tex={String.raw`\dfrac{3+12}{${f < wf(s, 4, 'sixty-four') ? String.raw`\phantom{64}` : '64'}}`} size={72} />, wf(s, 4, 'twelve')], ['=', wf(s, 4, "that's")]]} />
      <PillTag x={1190} y={715} tall color={C.green} start={end}><F a={15} b={64} size={56} color="#fff" /></PillTag>
      <Chime start={s.lines[5].from + s.lines[5].frames - 4} />
    </>
  );
};

const Recap: SceneComponent = ({ scene: s }) => {
  const rows: [string, number][] = [
    ['List every order that gives the total', wf(s, 0, 'list')],
    ['Multiply the chances inside each order', wf(s, 0, 'multiply')],
    ['Add them all up', wf(s, 1, 'add')],
    ['Bigger sector: comes up more often', wf(s, 1, 'bigger')],
  ];
  return (
    <>
      <Stage><Spinner cx={330} cy={450} R={240} hl={[{ on: [0], from: rows[3][1] }]} /></Stage>
      {rows.map(([t, a], i) => (
        <Row key={i} x={660} y={210 + i * 155} size={58} gap={28} parts={[[<><span style={{ width: 84, height: 84, borderRadius: 42, background: C.violet, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900 }}>{i + 1}</span>{t}</>, a]]} />
      ))}
      <SignOff start={wf(s, 2, 'give')} text="Give it a whirl!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: makePause(false),
  sol1: Sol1,
  'sol1-twos': Twos,
  'sol1-mixed': Mixed,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: makePause(true),
  'variant-answer': VariantAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the uncut spinner, arrow in motion, three empty slots. No fractions.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Not a', 'Fair', <span key="w" style={{ color: C.red }}>Wheel</span>]}>
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
      <svg viewBox="0 0 500 500" width={500} height={500}><Spinner cx={250} cy={250} R={235} arrow={60} ghosts={4} /></svg>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 80, fontWeight: 900 }}><Tile s={96} />+<Tile s={96} />+<Tile s={96} />= 6</div>
    </div>
  </ThumbFrame>
);
