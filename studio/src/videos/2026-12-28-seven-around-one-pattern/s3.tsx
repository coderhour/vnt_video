import { Fragment } from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type SceneComponent, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Arc, ArcArrow, COLT, Cd, Chime, Dots, EX, Eq, Flag, GN, MAIN, Pin, Pos, RD, Ring, TICK, Tx, XMark, OkMark, endOf, exCol, spot, wq, wt, win, type It } from './parts';
import { QCard, MT } from './s1';

const STEP = 360 / 7;
const NONE = (n = 7): It[] => Array.from({ length: n }, () => ({ c: -2 }));
const sty = (size: number, color: string): React.CSSProperties => ({ fontSize: size, fontWeight: 900, color });
const AMB = '#c47d00';
const PAT = [0, 1, 1, 1, 0, 2, 2];
const DIG = [3, 1, 4, 7, 6, 2, 5];

/** Equation pieces fading in inside a card (strings are KaTeX). */
const EqIn: React.FC<{ parts: [string, number][]; size?: number }> = ({ parts, size = 66 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      {parts.map(([t, a], i) => (
        <span key={i} style={{ opacity: i === 0 ? 1 : win(f, a) }}>
          <Tex tex={t} size={size} />
        </span>
      ))}
    </div>
  );
};

const Tag: React.FC<{ x: number; y: number; a: number; b?: number; color: string; children: React.ReactNode; size?: number; w?: number }> = ({ x, y, a, b, color, children, size = 52, w }) => (
  <Cd x={x} y={y} a={a} b={b} w={w} color={color} style={{ ...sty(size, color), padding: '10px 36px' }}>{children}</Cd>
);

// ---------- patterns ----------
export const Patterns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tLand = wt(scene, 1, 'landmark');
  const tStop = wt(scene, 1, 'stops');
  const tw = wq(scene, 2, 'gray purple purple gray');
  const t3 = at(scene, 3, 0);
  // seven single-spot turns, finished before "stops"
  const t0 = 8, per = (tStop - 14 - t0) / 7;
  let s = 0;
  for (let j = 0; j < 7; j++) s += ease(f, t0 + j * per, 14);
  const wk = [4, 5, 6, 0];
  const items: It[] = PAT.map((c, k) => {
    const j = wk.indexOf(k);
    const on = j >= 0 && f >= tw[j] && f < (j < 3 ? tw[j + 1] : tw[3] + 40);
    return { c, ring: on ? C.amber : undefined };
  });
  const glow = ease(f, tLand, 10) * (1 - ease(f, tw[0], 10)) * (0.55 + 0.45 * Math.sin((f - tLand) * 0.3));
  const fl = spot(MAIN.cx, MAIN.cy, MAIN.R + 70, 2 + s);
  const words = ['gray', 'purple', 'purple', 'gray'];
  return (
    <>
      <Arc from={0.5 + s} to={3.5 + s} color="rgba(245,159,10,0.8)" w={104} o={glow} />
      <Ring items={items} rot={s * STEP} />
      <Flag x={fl.x} y={fl.y} o={ease(f, tLand, 10)} />
      <ArcArrow R={205} from={3.2} to={6.6} color={C.blue} o={ease(f, tw[0] - 6, 10) * (1 - ease(f, t3, 10))} />
      <Tag x={1440} y={260} a={tLand} color={C.amber} size={56}>landmark</Tag>
      <Pos x={1440} y={420} a={tw[0]} style={{ display: 'flex', gap: 14, fontSize: 56, fontWeight: 900 }}>
        {words.map((w, i) => (
          <span key={i} style={{ opacity: win(f, tw[i]), color: COLT[w === 'gray' ? 0 : 2] }}>
            {w}
            {i < 3 ? ',' : ''}
          </span>
        ))}
      </Pos>
      <Tag x={1440} y={600} a={t3} color={GN} size={64}>1 pattern</Tag>
    </>
  );
};

// ---------- fill ----------
export const Fill: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tGn = wt(scene, 0, 'green numbers');
  const tG6 = wt(scene, 0, 'six ways');
  const tPn = wt(scene, 1, 'purple numbers');
  const tP2 = wt(scene, 1, 'two ways');
  const tYn = wt(scene, 1, 'gray numbers');
  const tY2 = wt(scene, 1, 'two ways', 0, 1);
  const t3 = at(scene, 3, 0);
  const items: It[] = PAT.map((c, k) => {
    const grp = c === 1 ? tGn : c === 2 ? tPn : tYn;
    return { c, d: DIG[k], dO: ease(f, grp + 6 * (c === 1 ? k - 1 : c === 2 ? k - 5 : k === 0 ? 0 : 1), 10) };
  });
  const fl = spot(MAIN.cx, MAIN.cy, MAIN.R + 70, 2);
  const row = (c: number, y: number, nums: string, a: number, tex: string, b: number) => (
    <>
      <Pos x={1000} y={y} a={a} anchor="l" style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
        <MT c={c} r={34} />
        <span style={sty(52, COLT[c])}>{nums}</span>
      </Pos>
      <Pos x={1460} y={y} a={b} anchor="l">
        <Tex tex={tex} size={64} color={COLT[c]} />
      </Pos>
    </>
  );
  const e1 = wt(scene, 2, 'six');
  return (
    <>
      <Ring items={items} />
      <Flag x={fl.x} y={fl.y} o={ease(f, t3, 10)} />
      {row(1, 300, '1, 4, 7', tGn, '3! = 6', tG6)}
      {row(2, 400, '2, 5', tPn, '2! = 2', tP2)}
      {row(0, 500, '3, 6', tYn, '2! = 2', tY2)}
      <Eq x={1395} y={650} size={84} parts={[['6', e1], ['{}\\times 2', wt(scene, 2, 'times two')], ['{}\\times 2', wt(scene, 2, 'times two', 0, 1)], ['{}= 24', wt(scene, 2, 'twenty four')]]} />
      <OkMark x={1790} y={650} a={wt(scene, 2, 'again')} size={64} />
      <Tag x={1440} y={780} a={t3 + 8} color={C.amber} size={50}>landmark = free pin</Tag>
    </>
  );
};

// ---------- traps ----------
const ORDERS = ['6GP', '6PG', 'GP6', 'PG6', 'G6P', 'P6G'];
const dotsOf = (o: string) => [...o].flatMap((ch) => (ch === '6' ? [0] : ch === 'G' ? [1, 1, 1] : [2, 2]));
const Head: React.FC<{ a: number; b?: number; label: string }> = ({ a, b, label }) => (
  <Pos x={1440} y={235} a={a} b={b} style={{ background: RD, color: '#fff', borderRadius: 999, padding: '8px 40px', fontSize: 52, fontWeight: 900 }}>{label}</Pos>
);
const Body: React.FC<{ a: number; b?: number; parts: [string, number][]; size?: number; y?: number }> = ({ a, b, parts, size = 66, y = 370 }) => (
  <Cd x={1440} y={y} a={a} b={b} w={860} color={RD} style={{ padding: '18px 14px' }}>
    <EqIn parts={parts} size={size} />
  </Cd>
);
const red = (t: string) => `\\textcolor{#ef4343}{${t}}`;

const exItems = (extra?: (n: number, k: number) => Partial<NonNullable<It>>): It[] => EX.map((n, k) => ({ c: exCol(n), d: n, ...(extra ? extra(n, k) : {}) }));

const MIRD = [3, 5, 2, 6, 7, 4, 1];

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const c0 = at(scene, 0, 0), c2 = at(scene, 2, 0), d3 = at(scene, 3, 0), d4 = at(scene, 4, 0), e5 = at(scene, 5, 0), a6 = at(scene, 6, 0), a7 = at(scene, 7, 0);
  const cEnd = c2 - 4, dEnd = e5 - 4, eEnd = a6 - 4;
  // C: swap 3 and 6, then turn the 3 back to the top
  const tSw = wt(scene, 1, 'swap');
  const tTurn = wt(scene, 1, 'turn');
  const tRuns = wt(scene, 1, 'the runs');
  const m = ease(f, tSw, 26);
  const swapped = f >= tSw + 26;
  const p0 = spot(MAIN.cx, MAIN.cy, MAIN.R, 0), p4 = spot(MAIN.cx, MAIN.cy, MAIN.R, 4);
  const per = (tRuns - tTurn - 14) / 3;
  const turn = [0, 1, 2].reduce((a, j) => a + ease(f, tTurn + j * per, 14), 0);
  const cItems = exItems((_n, k) => {
    if (k === 0) return swapped ? { d: 6 } : { dx: (p4.x - p0.x) * m, dy: (p4.y - p0.y) * m };
    if (k === 4) return swapped ? { d: 3 } : { dx: (p0.x - p4.x) * m, dy: (p0.y - p4.y) * m };
    return {};
  });
  // D: the six hops anywhere
  const tHop = wt(scene, 2, 'six');
  const hop = Math.max(0, Math.min(5, Math.floor(((f - tHop) / (d3 - 10 - tHop)) * 6)));
  const dItems: It[] = NONE().map((x, k): It => (k === 0 ? { c: 0, d: 3 } : f >= tHop && k === 1 + hop ? { c: 0, d: 6 } : x));
  const dRing = win(f, c2, d3 - 4);
  const tFour = wt(scene, 4, 'four');
  const tOnly = wt(scene, 4, 'only two');
  const X0 = [120, 560];
  const stripXY = (i: number) => ({ x: X0[i % 2], y: [330, 430, 530][Math.floor(i / 2)] });
  const junction = (o: string) => {
    const cs = dotsOf(o);
    const i = cs.findIndex((c, j) => j < cs.length - 1 && c * cs[j + 1] === 2);
    return i < 0 ? -1 : i;
  };
  // A: mirror
  const rA = { cx: 260, cy: 520, R: 150, r: 44 };
  const rB = { cx: 700, cy: 520, R: 150, r: 44 };
  const tMir = wt(scene, 6, 'mirror');
  return (
    <>
      {/* C */}
      <Ring items={cItems} rot={turn * STEP} o={win(f, c0, cEnd)} />
      <Head a={c0} b={cEnd} label="Choice C" />
      <Body a={wt(scene, 0, 'pinning')} b={cEnd} parts={[['2 \\times 6 \\times 2', wt(scene, 0, 'pinning')], ['{}' + red('{}\\times{} 2'), wt(scene, 0, 'swapping')], ['{}= 48', wt(scene, 0, 'swapping') + 14]]} />
      <Tag x={MAIN.cx} y={440} a={wt(scene, 1, 'we counted')} b={cEnd} color={GN} size={48} w={490}>already counted</Tag>
      {/* D */}
      <Ring items={dItems} o={dRing} />
      <Head a={c2} b={dEnd} label="Choice D" />
      <Body a={wt(scene, 2, 'letting')} b={dEnd} parts={[[`${red('6')} \\times 6 \\times 2 = 72`, wt(scene, 2, 'letting')]]} />
      <Tx x={530} y={250} a={wt(scene, 3, 'after the three')} b={dEnd} size={52} color={C.ink}>after the 3, in order:</Tx>
      {ORDERS.map((o, i) => {
        const { x, y } = stripXY(i);
        const j = junction(o);
        const bad = j >= 0;
        const jx = x + 14 + (j + 1) * 58 - 5;
        return (
          <Fragment key={o}>
            <Dots x={x} y={y} cols={dotsOf(o)} a={wt(scene, 3, 'the six') + 10 * i} b={dEnd} />
            {bad && <XMark x={jx} y={y} a={tFour + 8 * i} b={dEnd} size={44} />}
            {!bad && <OkMark x={x + 400} y={y} a={tOnly + 8 * (i - 4)} b={dEnd} size={44} />}
          </Fragment>
        );
      })}
      <Tx x={1440} y={500} a={tOnly} b={dEnd} size={50} color={RD}>should be 2, not 6</Tx>
      {/* E */}
      <Head a={e5} b={eEnd} label="Choice E" />
      <Body a={wt(scene, 5, 'making both')} b={eEnd} parts={[[`${red('6')} \\times 6 \\times 2 \\times ${red('2')} = 144`, wt(scene, 5, 'making both')]]} />
      <Tag x={530} y={380} a={at(scene, 5, 0.5)} b={eEnd} color={RD} size={52} w={760}>extra swap: × 2</Tag>
      <Tag x={530} y={520} a={at(scene, 5, 0.65)} b={eEnd} color={RD} size={52} w={760}>6 orders, not 2</Tag>
      {/* A */}
      <Head a={a6} label="Choice A" />
      <Body a={wt(scene, 6, 'treating')} parts={[['24 \\div 2 = 12', wt(scene, 6, 'treating')]]} />
      <Ring {...rA} items={EX.map((n) => ({ c: exCol(n), d: n }))} o={win(f, tMir)} />
      <Ring {...rB} items={MIRD.map((n) => ({ c: exCol(n), d: n }))} o={win(f, tMir + 10)} />
      <Tx x={rA.cx} y={770} a={a7} size={48} color={COLT[1]}>greens: 1, 4, 7</Tx>
      <Tx x={rB.cx} y={770} a={a7} size={48} color={COLT[1]}>greens: 7, 4, 1</Tx>
      <Tag x={480} y={250} a={a7} color={C.violet} size={52} w={640}>mirror = different</Tag>
      <Tx x={1440} y={520} a={wt(scene, 7, 'only says')} size={48} color={C.ink}>turns: same · mirror: different</Tx>
    </>
  );
};

// ---------- variant ----------
const V6 = { cx: 1400, cy: 470, R: 250, r: 44, n: 6 };
const VQ = '1 to 6 around a circle. Turns are the same. No two neighbors add to a multiple of 3. How many?';
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Ring {...V6} items={NONE(6)} />
    <Cd x={520} y={450} a={at(scene, 0, 0.1)} w={800} style={{ textAlign: 'left', padding: '24px 34px', whiteSpace: 'normal' }}>
      <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>{VQ}</div>
    </Cd>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Cd x={960} y={250} a={-1} w={1500} style={{ textAlign: 'left', padding: '24px 34px', whiteSpace: 'normal' }}>
      <div style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.3 }}>{VQ}</div>
    </Cd>
    <Ring cx={560} cy={610} R={180} r={44} n={6} items={NONE(6)} />
    <Countdown scene={scene} seconds={5} x={1400} y={640} tick={TICK} />
  </>
);

export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tG = [wt(scene, 0, 'three'), wt(scene, 0, 'six')];
  const tArcs = wt(scene, 0, 'two runs');
  const tR1 = wt(scene, 1, 'one and four'), tR2 = wt(scene, 1, 'two and five'), tSp = wt(scene, 1, 'two spots');
  const tPin = wt(scene, 2, 'pin the three'), tSix = wt(scene, 2, 'six'), tSteps = wt(scene, 2, 'three steps');
  const t3 = at(scene, 3, 0);
  const tWhich = wt(scene, 3, 'which run');
  const tTwo = wt(scene, 3, 'two ways');
  const tThen = wt(scene, 3, 'then');
  const tGr = wt(scene, 3, 'greens');
  const tPu = wt(scene, 3, 'purples');
  const tEight = wt(scene, 4, 'eight');
  const items: It[] = NONE(6);
  items[0] = { c: 0, o: ease(f, tG[0], 10), sc: 0.6 + 0.4 * ease(f, tG[0], 10) };
  items[3] = { c: 0, o: ease(f, tG[1], 10), sc: 0.6 + 0.4 * ease(f, tG[1], 10) };
  if (f >= tPin) items[0] = { c: 0, d: 3, dO: ease(f, tPin, 10) };
  if (f >= tSix) items[3] = { c: 0, d: 6, dO: ease(f, tSix, 10) };
  let aC = -1, bC = -1;
  if (f >= tWhich) { aC = 1; bC = 2; }
  if (f >= tTwo) { aC = 2; bC = 1; }
  if (f >= tThen) { aC = 1; bC = 2; }
  if (aC >= 0) {
    [1, 2].forEach((k, i) => (items[k] = { c: aC, o: ease(f, tWhich + 4 * i, 8), d: f >= tGr ? [1, 4][i] : undefined, dO: ease(f, tGr + 8 * i, 10) }));
    [4, 5].forEach((k, i) => (items[k] = { c: bC, o: ease(f, tWhich + 4 * i + 2, 8), d: f >= tPu ? [2, 5][i] : undefined, dO: ease(f, tPu + 8 * i, 10) }));
  }
  const p0 = spot(V6.cx, V6.cy, V6.R, 0, 6), p3 = spot(V6.cx, V6.cy, V6.R, 3, 6);
  const pb = pop(f, tEight, fps);
  const rowCd = (y: number, c: number, txt: string, a: number) => (
    <Cd x={500} y={y} a={a} b={t3 - 4} w={600} color={COLT[c]} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, padding: '10px 24px' }}>
      <MT c={c} r={30} />
      <MT c={c} r={30} />
      <span style={sty(52, COLT[c])}>{txt}</span>
    </Cd>
  );
  return (
    <>
      <Arc cx={V6.cx} cy={V6.cy} R={V6.R} n={6} from={0.5} to={2.5} color="rgba(60,131,246,0.13)" w={100} o={ease(f, tArcs, 14)} />
      <Arc cx={V6.cx} cy={V6.cy} R={V6.R} n={6} from={3.5} to={5.5} color="rgba(60,131,246,0.13)" w={100} o={ease(f, tArcs, 14)} />
      <Ring {...V6} items={items} />
      <Pin x={p0.x} y={p0.y - 36} o={ease(f, tPin, 4)} dy={-140 * (1 - ease(f, tPin, 6))} />
      <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: ease(f, tSteps, 10) * (1 - ease(f, t3, 10)) }}>
        <path d={`M ${p0.x} ${p0.y + 50} L ${p3.x} ${p3.y - 50}`} stroke={C.blue} strokeWidth={8} strokeDasharray="4 16" strokeLinecap="round" />
      </svg>
      <Pos x={V6.cx} y={V6.cy} a={tSteps} b={t3} style={{ background: C.bg, padding: '2px 18px', borderRadius: 16, fontSize: 56, fontWeight: 800, color: C.blue }}>3 steps</Pos>
      {rowCd(230, 1, '1, 4: green', tR1)}
      {rowCd(350, 2, '2, 5: purple', tR2)}
      <Tag x={500} y={480} a={tSp} b={t3 - 4} color={C.amber} size={56}>2 spots each</Tag>
      <Eq x={500} y={330} size={90} parts={[['2', wt(scene, 3, 'two ways')], ['{}\\times 2', tGr], ['{}\\times 2', tPu], ['{}= 8', tEight]]} />
      {pb > 0 && (
        <div style={{ position: 'absolute', left: 390, top: 520, width: 220, height: 220, borderRadius: '50%', background: GN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 130, fontWeight: 900, transform: `scale(${pb})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>8</div>
      )}
      <Chime at={endOf(scene, 4, 6)} />
    </>
  );
};

// ---------- recap ----------
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const steps = ['numbers', 'remainders', 'pattern', 'fill'];
  const ts = [wt(scene, 0, 'numbers'), wt(scene, 0, 'remainders'), wt(scene, 0, 'color pattern'), wt(scene, 0, 'fill in')];
  const tPin = wt(scene, 1, 'pin one number');
  const t2 = at(scene, 2, 0);
  const cols = [COLT[0], COLT[1], COLT[2], C.blue];
  const cx = 960, cy = 560, R = 210;
  const p0 = spot(cx, cy, R, 0);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20 }}>
        {steps.map((s, i) => (
          <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, ts[i], 10), transform: `translateY(${(1 - ease(f, ts[i], 12)) * 20}px)` }}>
            {i > 0 && <span style={{ fontSize: 64, fontWeight: 900, color: C.muted }}>→</span>}
            <div style={{ background: C.card, border: `6px solid ${cols[i]}`, borderRadius: 26, padding: '14px 34px', fontSize: 54, fontWeight: 900, color: cols[i], boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>{s}</div>
          </div>
        ))}
      </div>
      <Ring cx={cx} cy={cy} R={R} r={44} items={EX.map((n) => ({ c: exCol(n), d: n, dO: ease(f, ts[3], 10) }))} o={win(f, ts[2], t2)} />
      <Pin x={p0.x + 26} y={p0.y - 24} rot={88} o={ease(f, tPin, 4) * (1 - ease(f, t2, 6))} dy={-140 * (1 - ease(f, tPin, 6))} />
      <SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />
    </>
  );
};
