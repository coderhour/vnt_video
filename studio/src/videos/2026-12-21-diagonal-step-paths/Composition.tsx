import { useCurrentFrame } from 'remotion';
import { ease, fadeTo, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Chime, Chip, FB, GRN, MUTED, OK, RED, SLUG, TICK, Tick, Txt, VIO, bump, cue, cues, Card, spread, type Pt } from './kit';
import { AMB, Arr, LArr, LS, Lattice, Legend, Mk, PLbl, PathS, Ring, Tag, makeFull, makeTable, px, walk, type Lt } from './lat';
import { Choices, Glyph, HX, LEDGER, LedgerRow, QCard, STRIP, Strip, StepWord, TXA, TXG, TXP, TXZ, TrapCard, ZEROS, ledgerYs, LH } from './parts';

export { SLUG };

const T5 = makeTable(5);
const g = (T: Record<string, number>, x: number, y: number) => T[`${x},${y}`] ?? 0;
const GREY = '#9aa5b1';

// ---------- shared drawing helpers ----------
/** Red zero tags above the line; tag i pops at times[i] (default: already there). */
const ZeroTags: React.FC<{ times?: number[]; o?: number; n?: number }> = ({ times, o = 1, n = 5 }) => (
  <g>
    {ZEROS.filter((z) => z[1] <= n).map((z, i) => (
      <Tag key={i} p={z} v={0} plain color={RED} at={times ? times[i] : -99} o={o} size={44} />
    ))}
  </g>
);
/** Table value tags for points on or below the line. `show` gives the pop frame (undefined: hidden). */
const Tab: React.FC<{ T: Record<string, number>; n: number; show: (x: number, y: number) => number | undefined; o?: number; size?: number; skip?: (x: number, y: number) => boolean }> = ({ T, n, show, o = 1, size = 48, skip }) => (
  <g>
    {Array.from({ length: (n + 1) * (n + 1) }, (_, k) => {
      const x = k % (n + 1);
      const y = Math.floor(k / (n + 1));
      if (y > x || skip?.(x, y)) return null;
      const a = show(x, y);
      if (a === undefined) return null;
      const v = g(T, x, y);
      return <Tag key={k} p={[x, y]} v={v} at={a} o={o} size={size} color={v === 1 && y === 0 ? GRN : C.ink} />;
    })}
  </g>
);

type Ev = { x: number; y: number; eq: number; pop: number; end?: number };
const ROLE = [GRN, VIO, AMB];
const nbs = (x: number, y: number): Pt[] => [[x - 1, y], [x, y - 1], [x - 1, y - 1]];
const evEnd = (evs: Ev[], i: number) => evs[i].end ?? (evs[i + 1] ? evs[i + 1].eq : evs[i].pop + 60);

/** SVG part of a sum: three arrows into the target, rings on the neighbours, the target tag. */
const FillSvg: React.FC<{ T: Record<string, number>; evs: Ev[]; size?: number; tagSkip?: (x: number, y: number) => boolean; blockedColor?: (p: Pt) => string | undefined }> = ({ T, evs, size = 48, tagSkip, blockedColor }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {evs.map((e, i) => {
        const end = evEnd(evs, i);
        const o = ease(f, e.eq, 8) * (1 - ease(f, end, 10));
        return (
          <g key={i}>
            {nbs(e.x, e.y).map((p, k) => {
              const zero = g(T, p[0], p[1]) === 0;
              const col = zero ? GREY : ROLE[k];
              const rc = blockedColor?.(p) ?? col;
              return (
                <g key={k}>
                  <LArr a={p} b={[e.x, e.y]} color={col} start={e.eq + k * 3} end={end} w={9} gap={zero ? 24 : 30} />
                  {!zero && <Ring p={p} color={rc} r={44} o={o * 0.9} w={6} />}
                  {zero && blockedColor?.(p) && <Ring p={p} color={rc} r={34} o={o} w={6} />}
                </g>
              );
            })}
            <Ring p={[e.x, e.y]} color={C.ink} r={46} o={o * 0.7} w={5} />
            {!tagSkip?.(e.x, e.y) && <Tag p={[e.x, e.y]} v={g(T, e.x, e.y)} at={e.pop} size={size} />}
          </g>
        );
      })}
    </g>
  );
};

/** HTML part: "at (x, y)" and the equation, then the result once the tag pops. */
const EqPanel: React.FC<{ T: Record<string, number>; evs: Ev[]; y: number; size?: number; winLast?: boolean; unknownLast?: boolean }> = ({ T, evs, y, size = 78, winLast, unknownLast }) => (
  <>
    {evs.map((e, i) => {
      const end = evEnd(evs, i);
      const v = nbs(e.x, e.y).map((p) => g(T, p[0], p[1]));
      const col = [TXG, TXP, TXA];
      const terms = v.map((n, k) => `${n === 0 ? TXZ : col[k]}${n}}`).join(' + ');
      const res = g(T, e.x, e.y);
      const last = winLast && i === evs.length - 1;
      return (
        <div key={i}>
          <Txt x={HX} y={y - 62} start={e.eq} end={end} size={40} color={MUTED}>
            point ({e.x}, {e.y})
          </Txt>
          <FB x={HX} y={y} start={e.eq} end={e.pop}>
            <Tex tex={`${terms} = {\\color{#7b61ff}?}`} size={size} />
          </FB>
          <FB x={HX} y={y} start={e.pop} end={end}>
            <Tex tex={`${terms} = {\\color{${last ? '#21c45d' : '#333333'}}${res}}`} size={size} />
          </FB>
        </div>
      );
    })}
    {unknownLast && null}
  </>
);

const RuleTex = '\\text{number}={\\color{#0cc281}\\text{left}}+{\\color{#7b61ff}\\text{below}}+{\\color{#f59f0a}\\text{lower-left}}';

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = at(scene, 1, 0);
  const [c1, c2] = cues(scene, 1, ['double', 'way more'], 0);
  return (
    <>
      <Stage>
        <Lattice w={5} />
        <PathS word="RRURUURRUU" prog={ease(f, 8, 80)} />
        <Legend x={580} y={108} dAt={d + 4} />
      </Stage>
      <FB x={HX} y={300} start={14} end={d + 4}>
        <div style={{ display: 'inline-block', background: '#fff', border: `6px solid ${GRN}`, borderRadius: 40, padding: '8px 50px', fontSize: 140, fontWeight: 900, color: GRN, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>42 paths</div>
      </FB>
      <FB x={HX} y={300} start={d + 6}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 22, background: '#fff', border: `6px solid ${VIO}`, borderRadius: 40, padding: '8px 50px', fontSize: 140, fontWeight: 900, color: GRN, boxShadow: '0 8px 30px rgba(30,40,80,0.08)' }}>
          42
          <svg width={130} height={80} viewBox="0 0 130 80">
            <path d="M8 40 H118 M88 12 L118 40 L88 68" stroke={VIO} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{ color: VIO }}>?</span>
        </div>
      </FB>
      <Chip x={HX} y={580} start={c1} color={AMB} size={72}>double?</Chip>
      <Chip x={HX + 410} y={580} start={c2} color={VIO} size={72}>more?</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = [at(scene, 0, 0.05), cue(scene, 1, 'each step', 0), cue(scene, 2, 'never go above', 0), cue(scene, 2, 'how many', 0)];
  const c0 = at(scene, 0, 0.05);
  const c1 = cue(scene, 0, 'the point five', 0);
  const a4 = at(scene, 1, 0.12);
  const a5 = at(scene, 2, 0.02);
  const arrEnd = a5;
  const lo = ease(f, a4 + 12, 10) * fadeTo(f, a5, 0, 10);
  const pl = bump(f, a5 + 6, 44);
  return (
    <>
      <Stage>
        <Lattice w={5} lbl={ease(f, a5 + 4, 10)} lineW={6 + 8 * pl} tint={1 + 0.9 * pl} />
        <Legend x={580} y={108} dAt={-99} />
        <Ring p={[0, 0]} color={GRN} r={34 + 8 * bump(f, c0, 24)} o={ease(f, c0, 8)} />
        <Ring p={[5, 5]} color={GRN} r={34 + 8 * bump(f, c1, 24)} o={ease(f, c1, 8)} />
        <PLbl p={[0, 0]} text="start" dx={-48} anchor="end" o={ease(f, c0, 8)} />
        <PLbl p={[5, 5]} text="end" dx={20} dy={46} o={ease(f, c1, 8)} />
        <LArr a={[0, 0]} b={[1, 0]} color={GRN} start={a4} end={arrEnd} gap={16} w={11} />
        <LArr a={[0, 0]} b={[0, 1]} color={VIO} start={a4 + 12} end={arrEnd} gap={16} w={11} />
        <LArr a={[0, 0]} b={[1, 1]} color={AMB} start={a4 + 24} end={arrEnd} gap={16} w={11} />
        <PLbl p={[1, 0]} text="right" dx={26} dy={-6} color={GRN} o={lo} anchor="start" />
        <PLbl p={[0, 0.62]} text="up" dx={-50} color={VIO} o={ease(f, a4 + 24, 10) * fadeTo(f, a5, 0, 10)} anchor="end" />
        <PLbl p={[1, 1]} text="diagonal" dx={24} dy={-34} color={AMB} o={ease(f, a4 + 36, 10) * fadeTo(f, a5, 0, 10)} />
      </Stage>
      <QCard x={HX} y={150} w={900} m={m} />
      <Choices x={HX} y={520} start={at(scene, 2, 0.05)} size={48} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const W1 = 'RRDURUDU';
  const demo = [s(0, 0.18), s(0, 0.42), s(0, 0.66)];
  const demoEnd = s(1, 0);
  const p1 = s(1, 0.04);
  const p2 = cue(scene, 1, 'so does this one', 0);
  const bad = s(2, 0.1);
  const l1 = Array.from({ length: 8 }, (_, k) => p1 + k * 7);
  const l2 = Array.from({ length: 5 }, (_, k) => p2 + k * 7);
  const l3 = [bad, bad + 8, bad + 16];
  const gone = s(3, 0);
  return (
    <>
      <Stage>
        <Lattice w={5} off={ease(f, 4, 10)} />
        <LArr a={[3, 0]} b={[4, 0]} color={GRN} start={demo[0]} end={demoEnd - 6} gap={14} w={11} />
        <LArr a={[4, 0]} b={[4, 1]} color={VIO} start={demo[1]} end={demoEnd - 6} gap={14} w={11} />
        <LArr a={[3, 0]} b={[4, 1]} color={AMB} start={demo[2]} end={demoEnd + 20} gap={14} w={15} />
        <PathS word={W1} prog={ease(f, p1, 56)} o={(f < p2 ? 1 : 0.28) * (1 - ease(f, bad - 6, 10))} />
        <PathS word="DDDDD" prog={ease(f, p2, 40)} w={15} o={1 - ease(f, bad - 6, 10)} />
        <PathS word="URD" prog={ease(f, bad, 36)} color={RED} o={1 - ease(f, gone - 4, 10)} />
        <g opacity={1 - ease(f, gone, 10)}>
          <Mk x={px(LS, 0, 1)[0]} y={px(LS, 0, 1)[1]} ok={false} at={bad + 12} />
        </g>
      </Stage>
      <FB x={HX} y={170} start={s(0, 0.25)}>
        <span style={{ fontSize: 76, fontWeight: 900 }}>
          <Glyph ch="D" size={86} /> = <Glyph ch="R" size={86} /> + <Glyph ch="U" size={86} />
        </span>
      </FB>
      <Txt x={HX} y={270} start={s(0, 0.4)} size={46} color={MUTED}>a diagonal step does both in one move</Txt>
      <StepWord x={HX} y={360} word={W1} show={l1} />
      <Tick x={HX + 610} y={368} start={p1 + 60} />
      <StepWord x={HX} y={470} word="DDDDD" show={l2} />
      <Tick x={HX + 400} y={478} start={p2 + 42} />
      <StepWord x={HX} y={580} word="URD" show={l3} />
      <FB x={HX + 280} y={586} start={bad + 12}>
        <svg width={64} height={64} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={RED} />
          <path d="M17 17 L37 37 M37 17 L17 37" stroke="#fff" strokeWidth={6} strokeLinecap="round" />
        </svg>
      </FB>
      <Card x={HX} y={700} w={880} start={gone + 4} size={46}>Count paths on or below y = x</Card>
    </>
  );
};

// ---------- pause 1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Lattice w={5} off={1} lbl={1} />
      <Legend x={580} y={108} dAt={-99} />
    </Stage>
    <QCard x={900} y={130} w={520} size={31} start={-30} />
    <Choices x={900} y={560} start={-30} size={48} wrapW={520} />
    <Countdown scene={scene} seconds={5} x={1660} y={500} tick={TICK} />
  </>
);

// ---------- solution 1: the rule ----------
const SolRule: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const [cl, cb, cll] = cues(scene, 1, ['left', 'below', 'lower left'], 0);
  const gone = s(3, 0);
  const zt = spread(scene, 3, 15, 0.1, 0.78);
  const ones = cue(scene, 4, 'all ones', 0);
  return (
    <>
      <Stage>
        <Lattice w={5} off={ease(f, s(3, 0.2), 10)} lbl={1} />
        <PathS word="RRRRR" prog={ease(f, ones + 4, 60)} w={10} />
        <ZeroTags times={zt} />
        {[0, 1, 2, 3, 4, 5].map((x) => (
          <Tag key={x} p={[x, 0]} v={1} at={ones + x * 9} color={GRN} />
        ))}
        <g opacity={fadeTo(f, gone, 0, 10)}>
          <Tag p={[3, 2]} v="?" at={s(0, 0.4)} color={VIO} ring={VIO} />
          <LArr a={[2, 2]} b={[3, 2]} color={GRN} start={cl} gap={34} w={10} />
          <LArr a={[3, 1]} b={[3, 2]} color={VIO} start={cb} gap={34} w={10} />
          <LArr a={[2, 1]} b={[3, 2]} color={AMB} start={cll} gap={34} w={10} />
        </g>
      </Stage>
      <Txt x={HX} y={160} start={s(0, 0.25)} size={50} w={880} wrap>number = paths that reach this point</Txt>
      <Txt x={HX} y={290} start={cl} end={gone} size={50} color={GRN}><Glyph ch="R" /> from the left</Txt>
      <Txt x={HX} y={370} start={cb} end={gone} size={50} color={VIO}><Glyph ch="U" /> from below</Txt>
      <Txt x={HX} y={450} start={cll} end={gone} size={50} color={AMB}><Glyph ch="D" /> from the lower left</Txt>
      <FB x={HX} y={560} start={s(2, 0.3)}>
        <div style={{ background: '#fff', borderRadius: 26, padding: '14px 28px', boxShadow: '0 8px 30px rgba(30,40,80,0.07)', borderLeft: `14px solid ${GRN}` }}>
          <Tex tex={RuleTex} size={42} />
        </div>
      </FB>
      <Txt x={HX} y={700} start={s(3, 0.2)} end={s(4, 0)} size={52} color={RED}>above the line: zero</Txt>
      <Txt x={HX} y={700} start={ones} size={52} color={GRN}>only one way: straight right</Txt>
    </>
  );
};

// ---------- solution 1: fill ----------
const SolFill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const c = (i: number, ph: string[]) => cues(scene, i, ph, 0);
  const [a0, a1] = c(0, ['gets zero', "that's two"]);
  const [b0, b1, b2, b3, b4] = c(1, ['next', 'is four', 'six,', 'eight', 'ten.']);
  const [d0, d1] = c(2, ['so four', 'is six']);
  const [e0, e1, e2, e3] = c(3, ['six plus six', 'is sixteen', 'sixteen plus eight', 'is thirty']);
  const [h0, h1] = c(4, ['thirty plus', 'is forty']);
  const [i0, i1] = c(5, ['sixteen plus', 'is twenty']);
  const [j0, j1] = c(6, ['twenty-two plus', 'is sixty']);
  const [k0, k1] = c(7, ['sixty-eight plus', 'is one hundred']);
  const [l0, l1] = c(8, ['sixty-eight plus', 'is ninety']);
  const [m0, m1] = c(9, ['ninety plus', 'is three hundred']);
  const n0 = cue(scene, 10, 'three hundred four plus', 0);
  const n1 = s(11, 0.04);
  const dAt = cue(scene, 11, 'choice d', 0);
  const evs: Ev[] = [
    { x: 1, y: 1, eq: a0, pop: a1 },
    { x: 2, y: 1, eq: b0, pop: b1 },
    { x: 3, y: 1, eq: b1 + 14, pop: b2 },
    { x: 4, y: 1, eq: b2 + 12, pop: b3 },
    { x: 5, y: 1, eq: b3 + 12, pop: b4, end: s(2, 0) },
    { x: 2, y: 2, eq: d0, pop: d1 },
    { x: 3, y: 2, eq: e0, pop: e1 },
    { x: 4, y: 2, eq: e2, pop: e3 },
    { x: 5, y: 2, eq: h0, pop: h1 },
    { x: 3, y: 3, eq: i0, pop: i1 },
    { x: 4, y: 3, eq: j0, pop: j1 },
    { x: 5, y: 3, eq: k0, pop: k1 },
    { x: 4, y: 4, eq: l0, pop: l1 },
    { x: 5, y: 4, eq: m0, pop: m1 },
    { x: 5, y: 5, eq: n0, pop: n1, end: s(12, 0) },
  ];
  // the corner shows "?" until line 28
  const known = (x: number, y: number) => {
    const e = evs.find((q) => q.x === x && q.y === y);
    return e ? e.pop : y === 0 || y > x ? -99 : undefined;
  };
  const bars = s(12, 0.04);
  const nine = cue(scene, 12, 'nine times', 0);
  const endCh = s(11, 0.9);
  return (
    <>
      <Stage>
        <Lattice w={5} lbl={1} />
        <ZeroTags />
        <Tab T={T5} n={5} show={(x, y) => (y === 0 ? -99 : known(x, y))} skip={(x, y) => x === 5 && y === 5} />
        <Tag p={[5, 5]} v="?" at={-99} color={VIO} ring={VIO} o={fadeTo(f, n1, 0, 6)} />
        <FillSvg T={T5} evs={evs.slice(0, 14)} />
        <FillSvg T={T5} evs={evs.slice(14)} tagSkip={() => true} />
        <Tag p={[5, 5]} v={394} at={n1} grow={bump(f, n1, 24)} ring={OK} color={OK} />
        <Ring p={[5, 5]} color={OK} r={58} o={ease(f, n1, 10)} w={7} />
      </Stage>
      <FB x={HX} y={150} start={a0 - 20} end={bars - 4}>
        <div style={{ background: '#fff', borderRadius: 22, padding: '8px 24px', borderLeft: `12px solid ${GRN}`, boxShadow: '0 6px 22px rgba(30,40,80,0.07)' }}>
          <Tex tex={RuleTex} size={42} />
        </div>
      </FB>
      <EqPanel T={T5} evs={evs.slice(0, 14)} y={320} />
      <EqPanel T={T5} evs={evs.slice(14)} y={320} winLast />
      <Choices x={HX} y={770} start={a0 - 20} size={48} okAt={dAt} />
      <Chime at={endCh} />
      {/* L29: 42 vs 394 */}
      <Txt x={HX} y={380} start={bars} size={44} color={MUTED}>right and up only</Txt>
      <FB x={HX} y={434} start={bars}>
        <div style={{ width: 84, height: 70, background: GRN, borderRadius: 14, color: '#fff', fontSize: 40, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>42</div>
      </FB>
      <Txt x={HX} y={520} start={bars + 14} size={44} color={MUTED}>with diagonal steps</Txt>
      <div style={{ position: 'absolute', left: HX, top: 574, display: 'flex' }}>
        {Array.from({ length: 10 }, (_, k) => {
          const w = k < 9 ? 84 : 32;
          const o = ease(f, k < 9 ? nine + k * 3 : nine + 30, 6);
          return (
            <div key={k} style={{ width: w, height: 70, boxSizing: 'border-box', background: k < 9 ? VIO : OK, borderRight: '3px solid #fff', borderRadius: k === 0 ? '14px 0 0 14px' : k === 9 ? '0 14px 14px 0' : 0, color: '#fff', fontSize: 36, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o * ease(f, bars + 14, 8) }}>
              {k < 9 ? '42' : ''}
            </div>
          );
        })}
      </div>
      <Txt x={HX} y={668} start={nine + 28} size={70} color={VIO}>more than 9 × 42</Txt>
    </>
  );
};

// ---------- solution 2: sort by diagonal steps ----------
const T2 = makeTable(5, [], false);
const BOFF: Pt[] = [[44, -40], [0, -50], [-46, -42], [46, 40], [-50, 8], [46, 40], [-50, 8], [50, 40], [50, 40]];
const Sol2Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const W1 = 'RRDURUDU';
  const pts1 = walk(W1);
  const dist = pts1.map((p) => p[0] - p[1]);
  const st1 = s(1, 0.05);
  const hiAt = cue(scene, 1, 'stays the same', 0);
  const rem = s(2, 0.1);
  const W2 = 'RRURUU';
  const slideA = s(3, 0.05);
  const slideB = s(3, 0.5);
  const t34 = s(4, 0);
  const t35 = s(5, 0);
  const cells: [number, number][] = [];
  for (let y = 0; y <= 5; y++) for (let x = y; x <= 5; x++) cells.push([x, y]);
  const cellT = (x: number, y: number) => t34 + 14 + cells.findIndex((q) => q[0] === x && q[1] === y) * 6;
  const sc = cues(scene, 5, ['one,', 'one,', 'two,', 'five,', 'fourteen', 'forty'], 0).map((t) => t + 4);
  const letters = (st: number) => Array.from({ length: 8 }, (_, k) => st + k * 6);
  const showMain = f < rem - 6;
  return (
    <>
      <Stage>
        <Lattice w={5} lbl={1} />
        <ZeroTags />
        {/* L31: path 1 with the distance x - y at every point */}
        <g opacity={fadeTo(f, rem + 10, 0, 12)}>
          <PathS word={W1} prog={ease(f, st1, 70)} hi={[2, 6]} hiO={Math.max(0, ease(f, hiAt, 10) * (1 - ease(f, rem, 10)))} />
          {pts1.map((p, i) => (
            <Tag key={i} p={p} v={dist[i]} at={st1 + 4 + i * 8} size={44} color={dist[i] === 0 ? GRN : VIO} dx={BOFF[i][0]} dy={BOFF[i][1]} />
          ))}
        </g>
        {/* L32: the diagonals taken out */}
        <PathS word={W2} prog={ease(f, rem + 8, 50)} o={ease(f, rem + 8, 6) * (1 - ease(f, slideA - 6, 8))} />
        <Tag p={[3, 3]} v="(3, 3)" at={rem + 50} size={44} color={MUTED} plain dx={78} dy={34} o={1 - ease(f, slideA - 6, 8)} />
        {/* L33: the diagonals slid back in */}
        <PathS word="DRRURUUD" prog={ease(f, slideA, 60)} o={(1 - ease(f, slideB - 6, 8)) * ease(f, slideA, 4)} />
        <PathS word="RDRUUDRU" prog={ease(f, slideB, 60)} o={ease(f, slideB, 4) * (1 - ease(f, t34 - 6, 8))} />
        {/* L34-35: the two-neighbour table */}
        <g opacity={ease(f, t34 - 4, 8)}>
          <Tab T={T2} n={5} show={(x, y) => (f >= t34 - 4 ? cellT(x, y) : undefined)} />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <Ring key={k} p={[k, k]} color={VIO} r={46} o={ease(f, sc[k] ?? 9999, 8)} w={7} />
          ))}
        </g>
        <rect x={0} y={0} width={0} height={0} />
      </Stage>
      {/* panel */}
      <Txt x={HX} y={150} start={s(0, 0.1)} size={46} color={MUTED}>number of diagonal steps:</Txt>
      {[5, 4, 3, 2, 1, 0].map((n, i) => (
        <FB key={n} x={HX + i * 100} y={212} start={s(0, 0.35) + i * 6}>
          <div style={{ width: 80, height: 80, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
        </FB>
      ))}
      <Txt x={HX} y={340} start={s(1, 0.05)} end={slideA - 6} size={50}>distance below the line = x − y</Txt>
      <Txt x={HX} y={408} start={hiAt} end={rem} size={50} color={AMB}><Glyph ch="D" /> keeps it the same</Txt>
      <StepWord x={HX} y={480} word={W1} show={letters(st1)} hide={[slideA - 6, slideA - 6, rem, slideA - 6, slideA - 6, slideA - 6, rem, slideA - 6]} hi={[2, 6]} hiAt={hiAt} />
      <FB x={HX} y={570} start={rem + 40} end={slideA}>
        <span style={{ fontSize: 48, fontWeight: 800, color: GRN }}>
          a right-and-up path, still under the line
        </span>
      </FB>
      <Txt x={HX} y={570} start={slideA} end={t34 - 8} size={48} color={AMB}>slide the <Glyph ch="D" /> steps back in, anywhere</Txt>
      <StepWord x={HX} y={640} word="DRRURUUD" show={letters(slideA)} hide={Array(8).fill(slideB - 6)} />
      <StepWord x={HX} y={640} word="RDRUUDRU" show={letters(slideB)} hide={Array(8).fill(t34 - 6)} />
      <Txt x={HX} y={340} start={t34 + 4} size={50} color={MUTED}>right and up only: left + below</Txt>
      <Tick x={HX + 600} y={650} start={slideB + 66} end={t34 - 6} />
      <FB x={HX} y={420} start={t34 + 8}>
        <div style={{ background: '#fff', borderRadius: 22, padding: '8px 24px', borderLeft: `12px solid ${GRN}`, boxShadow: '0 6px 22px rgba(30,40,80,0.07)' }}>
          <Tex tex={`\\text{number}={\\color{#0cc281}\\text{left}}+{\\color{#7b61ff}\\text{below}}`} size={54} />
        </div>
      </FB>
      <Strip x={HX} y={580} starts={sc} />
      {showMain && null}
      <Txt x={HX} y={690} start={t35} size={46} color={VIO}>along the line</Txt>
    </>
  );
};

// ---------- solution 2: the ledger ----------
const SAMPLES = ['DDDDD', 'DDRUDD', 'DRDURUD', 'RRDUURUD', 'RRURUDRUU', 'RRURUURRUU'];
const LYS = ledgerYs(198);
const Sol2Groups: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const starts = LEDGER.map((_, i) => s(i, 0.1));
  const tot = s(6, 0.35);
  const end = s(7, 0);
  const cur = Math.max(0, LEDGER.findIndex((_, i) => f >= starts[i] && (i === 5 || f < starts[i + 1])));
  return (
    <>
      <Stage>
        <Lattice w={5} lbl={1} />
        {SAMPLES.map((w, i) => (
          <PathS key={i} word={w} prog={ease(f, starts[i] + 4, 50)} w={i === 0 ? 15 : 12} o={ease(f, starts[i], 4) * (i < 5 ? 1 - ease(f, starts[i + 1] - 4, 8) : 1)} />
        ))}
      </Stage>
      <Strip x={HX + 20} y={112} starts={STRIP.map(() => -99)} hi={5 - LEDGER[cur].d} hiAt={0} cw={118} end={end} />
      {LEDGER.map((r, i) => (
        <LedgerRow key={i} x={HX - 20} y={LYS[i]} h={LH[i]} row={r} start={starts[i]} />
      ))}
      <FB x={HX - 20} y={LYS[6] + 4} start={tot}>
        <div style={{ background: '#fff', border: `6px solid ${OK}`, borderRadius: 24, padding: '4px 26px' }}>
          <Tex tex={'1\\,{+}\\,15\\,{+}\\,70\\,{+}\\,140\\,{+}\\,126\\,{+}\\,42\\,{=}\\,\\mathbf{394}'} size={46} color={OK} />
        </div>
      </FB>
      <Card x={HX} y={112} w={900} start={end + 4} size={34}>Pick it when you know the right-and-up counts</Card>
    </>
  );
};

// ---------- traps ----------
const FULL5 = makeFull(5);
const TYS = ledgerYs(284, 0.9);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const A = s(0, 0);
  const E = s(1, 0);
  const E2 = s(2, 0);
  const B = s(3, 0);
  const B2 = s(4, 0);
  const Cc = s(5, 0);
  const fullT = (x: number, y: number) => E + 12 + (y * 6 + x) * 2;
  const top = [0, 1, 2, 3, 4, 5].map((x) => fullT(x, 5) + 6);
  const xs = [0, 1, 2, 3, 4].map((k) => px(LS, k + 0.5, k + 0.5));
  const tint = (1 - ease(f, E, 10)) + ease(f, B, 10) * (1 - ease(f, B, 10)) + ease(f, B, 10);
  const tintO = f < E ? 1 : f < B ? 1 - ease(f, E, 10) : ease(f, B, 10);
  void tint;
  const fadeFull = fadeTo(f, B, 0, 10);
  return (
    <>
      <Stage>
        <Lattice w={5} tint={tintO} off={0} lbl={1} />
        <ZeroTags o={f < E ? 1 : f < Cc ? 0 : 1} />
        {/* A */}
        <PathS word="RRURUURRUU" prog={ease(f, A + 10, 70)} o={1 - ease(f, E, 8)} />
        {/* E: the full table, no zeros */}
        <PathS word="UDRRDRUU" prog={ease(f, E2 + 20, 70)} color={RED} w={13} o={ease(f, E2, 6) * fadeFull} />
        <g opacity={fadeFull * ease(f, E, 6)}>
          <Tab T={FULL5} n={5} show={() => undefined} />
          {Array.from({ length: 36 }, (_, k) => {
            const x = k % 6;
            const y = Math.floor(k / 6);
            const v = g(FULL5, x, y);
            return <Tag key={k} p={[x, y]} v={v} at={fullT(x, y)} size={v > 999 ? 42 : 46} color={y === 5 ? RED : C.ink} />;
          })}
        </g>
        {/* B: diagonals along the line */}
        <PathS word="DDDDD" prog={ease(f, B + 6, 40)} w={15} o={ease(f, B, 4) * (1 - ease(f, Cc, 8))} />
        <g opacity={1 - ease(f, Cc, 8)}>
          {xs.map((p, k) => (
            <Mk key={k} x={p[0]} y={p[1]} ok={f >= B2} at={f >= B2 ? B2 + k * 4 : B + 30 + k * 6} r={24} />
          ))}
        </g>
        {/* C: the real table again */}
        <g opacity={ease(f, Cc, 8)}>
          <Tab T={T5} n={5} show={() => undefined} />
          {Array.from({ length: 36 }, (_, k) => {
            const x = k % 6;
            const y = Math.floor(k / 6);
            if (y > x) return null;
            return <Tag key={k} p={[x, y]} v={g(T5, x, y)} at={Cc + 4} size={48} grow={x === 5 && y === 5 ? bump(f, Cc + 20, 30) + bump(f, Cc + 70, 30) : 0} ring={x === 5 && y === 5 ? RED : undefined} />;
          })}
        </g>
      </Stage>
      {/* A */}
      <TrapCard start={A} end={E} letter="A" title="Choice A: 42" sub="no diagonal steps" />
      {LEDGER.map((r, i) => (
        <LedgerRow key={i} x={HX - 20} y={TYS[i]} h={LH[i] * 0.9} row={r} start={A + 4 + i * 4} end={E} size={44} hi={i === 5 ? ease(f, s(0, 0.3), 10) * (1 - ease(f, E, 8)) : 0} hiColor={RED} />
      ))}
      {/* E */}
      <TrapCard start={E} end={B} letter="E" title="Choice E: 1683" sub="ignores the line" />
      <Strip x={HX} y={310} starts={top} vals={[1, 11, 61, 231, 681, 1683]} color={RED} cw={124} end={B} fs={48} />
      <FB x={HX} y={430} start={E + 50} end={B}>
        <span style={{ fontSize: 46, fontWeight: 800, color: MUTED }}>no zeros: the top row</span>
      </FB>
      <Txt x={HX} y={520} start={E2} end={B} size={50} color={RED}>counts paths above the line too</Txt>
      {/* B */}
      <TrapCard start={B} end={Cc} letter="B" title="Choice B: 197" sub="bans diagonal steps on the line" />
      <Txt x={HX} y={310} start={B + 30} end={B2} size={50} color={RED}>banned: these steps along the line</Txt>
      <Txt x={HX} y={310} start={B2} end={Cc} size={50} color={OK}>touching the line is allowed</Txt>
      {/* C */}
      <TrapCard start={Cc} letter="C" title="Choice C: 325" sub="too small: check every sum" />
      <Txt x={HX} y={330} start={Cc + 20} size={64} color={RED}>325 &lt; 394</Txt>
    </>
  );
};

// ---------- variant ----------
const PUD: Pt = [2, 2];
const Puddle: React.FC<{ at: number; zero?: number }> = ({ at: a, zero }) => {
  const f = useCurrentFrame();
  const c = px(LS, PUD[0], PUD[1]);
  const o = ease(f, a, 12);
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      <ellipse cx={c[0]} cy={c[1] + 4} rx={50 * (0.6 + 0.4 * o)} ry={36 * (0.6 + 0.4 * o)} fill="#8ec5ff" stroke={C.blue} strokeWidth={5} />
      <text x={c[0]} y={c[1] + 6} textAnchor="middle" dominantBaseline="central" fontFamily="inherit" fontWeight={900} fontSize={zero !== undefined && f >= zero ? 46 : 0} fill={C.blue}>0</text>
    </g>
  );
};
const VQ: React.FC<{ x: number; y: number; w: number; size: number; start?: number }> = ({ x, y, w, size, start = -30 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: '#fff', borderRadius: 30, padding: '22px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.4, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, start) }}>
      Same 3 steps, same line y&nbsp;=&nbsp;x, but go from <b>(0, 0)</b> to <b>(4, 4)</b>. A <b style={{ color: C.blue }}>puddle</b> sits at <b>(2, 2)</b>: no path may step on it. How many paths are there?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = cue(scene, 1, 'puddle', 0);
  const c1 = cue(scene, 0, 'four, four', 0);
  return (
    <>
      <Stage>
        <Lattice w={4} lbl={1} />
        <Legend x={580} y={108} dAt={-99} />
        <Ring p={[0, 0]} color={GRN} r={34} o={ease(f, at(scene, 0, 0.1), 8)} />
        <Ring p={[4, 4]} color={GRN} r={34 + 8 * bump(f, c1, 24)} o={ease(f, c1, 8)} />
        <Tag p={[4, 4]} v="?" at={c1 + 4} color={VIO} ring={VIO} dx={0} />
        <Puddle at={p} />
      </Stage>
      <VQ x={HX} y={170} w={880} size={42} start={at(scene, 0, 0.05)} />
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Lattice w={4} lbl={1} />
      <Legend x={580} y={108} dAt={-99} />
      <Tag p={[4, 4]} v="?" at={-99} color={VIO} ring={VIO} />
      <Puddle at={-99} />
    </Stage>
    <VQ x={900} y={130} w={520} size={32} start={-30} />
    <Countdown scene={scene} seconds={5} x={1660} y={500} tick={TICK} />
  </>
);

const TV = makeTable(4, [PUD]);
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const [o0, o1, o2, o3] = cues(scene, 0, ['all ones', 'two,', 'four,', 'six,'], 0);
  const r8 = cue(scene, 0, 'eight', 0);
  const zeroAt = s(0, 0.05);
  const [p0, p1] = cues(scene, 1, ['then zero plus', 'is ten'], 0);
  const [q0, q1] = cues(scene, 2, ['ten plus eight', 'is twenty'], 0);
  const [u0, u1] = cues(scene, 3, ['just the ten', 'then ten plus'], 0);
  const w1 = cue(scene, 3, 'is forty', 0);
  const [v0, v1] = cues(scene, 4, ['forty-four plus', 'fifty-four'], 0);
  const evs: Ev[] = [
    { x: 3, y: 2, eq: p0, pop: p1 },
    { x: 4, y: 2, eq: q0, pop: q1 },
    { x: 3, y: 3, eq: u0, pop: u0 + 26, end: u1 },
    { x: 4, y: 3, eq: u1, pop: w1 },
    { x: 4, y: 4, eq: v0, pop: v1, end: s(4, 1) + 60 },
  ];
  const rowT: Record<string, number> = { '1,1': o1, '2,1': o2, '3,1': o3, '4,1': r8 };
  const blockedColor = (p: Pt) => (p[0] === 2 && p[1] === 2 ? C.blue : p[1] > p[0] ? RED : undefined);
  const known = (x: number, y: number) => {
    if (y === 0) return o0 + x * 6;
    if (y === 1) return rowT[`${x},${y}`];
    const e = evs.find((q) => q.x === x && q.y === y);
    return e ? e.pop : undefined;
  };
  return (
    <>
      <Stage>
        <Lattice w={4} lbl={1} />
        <ZeroTags n={4} />
        <Tab T={TV} n={4} show={known} skip={(x, y) => (x === 2 && y === 2) || (x === 4 && y === 4) || evs.some((q) => q.x === x && q.y === y && !(x === 4 && y === 4))} />
        <Puddle at={-99} zero={zeroAt} />
        <Tag p={[4, 4]} v="?" at={-99} color={VIO} ring={VIO} o={fadeTo(f, v1, 0, 6)} />
        <FillSvg T={TV} evs={evs} blockedColor={blockedColor} tagSkip={(x, y) => x === 4 && y === 4} />
        <Tag p={[4, 4]} v={54} at={v1} ring={OK} color={OK} grow={bump(f, v1, 24)} />
        <Ring p={[4, 4]} color={OK} r={58} o={ease(f, v1, 10)} w={7} />
      </Stage>
      <EqPanel T={TV} evs={evs.slice(0, 4)} y={330} />
      <EqPanel T={TV} evs={evs.slice(4)} y={330} winLast />
      <Txt x={HX} y={170} start={zeroAt} end={p0} size={50} color={C.blue}>the puddle counts as 0</Txt>
      <Txt x={HX} y={470} start={u0} end={u1} size={44} color={MUTED} w={880} wrap>left: above the line, 0. lower left: the puddle, 0.</Txt>
      <FB x={HX} y={470} start={v1}>
        <div style={{ background: OK, color: '#fff', borderRadius: 28, padding: '10px 50px', fontSize: 100, fontWeight: 900, boxShadow: '0 12px 30px rgba(33,196,93,0.35)' }}>54 paths</div>
      </FB>
      <Chime at={s(4, 0.9)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const s = (i: number, t = 0) => at(scene, i, t);
  const [cl, cb, cll] = [s(0, 0.25), s(0, 0.32), s(0, 0.39)];
  const r2 = s(1, 0);
  const gone = s(1, 0) - 4;
  return (
    <>
      <Stage>
        <Lattice w={5} lbl={1} />
        <ZeroTags />
        <g opacity={fadeTo(f, gone, 0, 10)}>
          <Tag p={[3, 2]} v="?" at={s(0, 0.1)} color={VIO} ring={VIO} />
          <LArr a={[2, 2]} b={[3, 2]} color={GRN} start={cl} gap={34} w={10} />
          <LArr a={[3, 1]} b={[3, 2]} color={VIO} start={cb} gap={34} w={10} />
          <LArr a={[2, 1]} b={[3, 2]} color={AMB} start={cll} gap={34} w={10} />
        </g>
        <g opacity={ease(f, r2, 10)}>
          <PathS word="D" from={[3, 1]} prog={ease(f, r2 + 6, 24)} w={16} />
          <Tag p={[3, 1]} v={2} at={r2 + 4} size={44} color={VIO} dx={46} dy={36} />
          <Tag p={[4, 2]} v={2} at={r2 + 34} size={44} color={VIO} dx={46} dy={36} />
        </g>
      </Stage>
      <FB x={HX} y={200} start={s(0, 0.05)} end={r2} w={880} wrap>
        <div style={{ width: 880, boxSizing: 'border-box', background: '#fff', borderRadius: 26, padding: '22px 36px', borderLeft: `14px solid ${GRN}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', fontSize: 54, fontWeight: 900, lineHeight: 1.3 }}>
          Each point = the sum of the points one step back. <span style={{ color: RED }}>Blocked points = 0.</span>
        </div>
      </FB>
      <FB x={HX} y={200} start={r2 + 6} w={880} wrap>
        <div style={{ width: 880, boxSizing: 'border-box', background: '#fff', borderRadius: 26, padding: '22px 36px', borderLeft: `14px solid ${AMB}`, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }}>
          <div style={{ fontSize: 50, fontWeight: 900, color: AMB }}><Glyph ch="D" size={70} /> keeps the distance x − y</div>
          <div style={{ marginTop: 10 }}><Tex tex={`x-y:\\ \\ ${TXP}2}\\ \\to\\ ${TXP}2}`} size={84} /></div>
        </div>
      </FB>
      <SignOff start={s(2, 0.1)} text="You have got this!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-rule': SolRule,
  'sol1-fill': SolFill,
  'sol2-idea': Sol2Idea,
  'sol2-groups': Sol2Groups,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// ---------- thumbnail: no numbers except the small tag, no answer ----------
const LT: Lt = { X0: 62, Y0: 570, u: 84 };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Double,', 'or More?']}>
    <svg viewBox="0 0 560 690" style={{ width: '100%', height: '100%' }}>
      <Lattice L={LT} w={5} lineW={8} />
      <PathS L={LT} word="RRDURUDU" w={15} />
      <Ring L={LT} p={[0, 0]} color={GRN} r={22} w={7} />
      <Ring L={LT} p={[5, 5]} color={GRN} r={22} w={7} />
      <Legend x={150} y={66} dAt={-99} scale={1.2} />
      <g transform="translate(300 636)">
        <rect x={-6} y={-34} width={206} height={68} rx={34} fill="#fff" stroke={VIO} strokeWidth={6} />
        <text x={20} y={4} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={44} fill={GRN} dominantBaseline="central">42</text>
        <path d="M84 0 H128 M114 -12 L128 0 L114 12" stroke={VIO} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <text x={146} y={4} fontFamily="Nunito, sans-serif" fontWeight={900} fontSize={48} fill={VIO} dominantBaseline="central">?</text>
      </g>
    </svg>
  </ThumbFrame>
);

export type { Scene };
void Arr;
void Strip;
