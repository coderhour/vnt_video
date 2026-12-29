import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import { AppleIcon, Bag, FruitHeap, OrangeIcon } from './figs';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqRev, GRN, MarkIcon, OK, Say, SLUG, Strike, TICK, Tag, VIO } from './parts';
import WORDS from './words.json';

export { SLUG };

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word `skip` of the phrase); throws when it isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped), after an optional phrase. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    cur = -1;
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (cur < 0) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};
const ls = (s: Scene, i: number) => at(s, i, 0); // start of line i

// ---------- small pieces ----------
const CH = ['1', '2', '3', '4', '5'];
const NB: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ whiteSpace: 'nowrap' }}>{children}</span>;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const Fade: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = (a === undefined ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  return o < 0.01 ? null : <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const FadeG: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = (a === undefined ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  return o < 0.01 ? null : <g opacity={o}>{children}</g>;
};

type Win = [number, number?];
const wv = (f: number, w?: Win) => (w ? ease(f, w[0], 10) * (w[1] === undefined ? 1 : 1 - ease(f, w[1], 10)) : 0);

/** A number in a cell. show = fade window; cross = red X window; dim = faded window; amber / green / flash = outline windows. */
const Cell: React.FC<{
  x: number; y: number; n: number | string; w?: number; h?: number; font?: number;
  show: Win; cross?: Win; dim?: Win; amber?: Win; green?: Win; flash?: Win;
}> = ({ x, y, n, w = 150, h = 120, font = 60, show, cross, dim, amber, green, flash }) => {
  const f = useCurrentFrame();
  const sp = wv(f, show);
  if (sp < 0.01) return null;
  const cp = wv(f, cross);
  const dp = wv(f, dim);
  const gp = wv(f, green);
  const ap = wv(f, amber);
  const fp = wv(f, flash);
  const bc = fp > 0.02 ? ERR : gp > 0.02 ? OK : ap > 0.02 ? C.amber : C.line;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: sp, transform: `scale(${0.8 + 0.2 * sp})` }}>
      <div style={{
        position: 'absolute', inset: 0, borderRadius: 22, boxSizing: 'border-box',
        background: gp > 0.01 ? `rgba(33,196,93,${0.22 * gp})` : C.card,
        border: `${fp > 0.02 || gp > 0.02 || ap > 0.02 ? 7 : 3}px solid ${bc}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: font, fontWeight: 900, color: C.ink,
        opacity: 1 - 0.72 * Math.max(cp, dp),
        boxShadow: gp > 0.3 ? '0 0 28px rgba(33,196,93,0.5)' : fp > 0.3 ? '0 0 24px rgba(239,67,67,0.45)' : undefined,
      }}>{n}</div>
      {cp > 0.01 && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: cp }}>
          <path d="M 18 18 L 82 82 M 82 18 L 18 82" stroke={ERR} strokeWidth={7} strokeLinecap="round" />
        </svg>
      )}
    </div>
  );
};

/** A vertical wall (the limit of n) with its label above. */
const Wall: React.FC<{ x: number; y: number; h: number; start: number; end?: number; label: string }> = ({ x, y, h, start, end, label }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ opacity: o }}>
      <div style={{ position: 'absolute', left: x - 5, top: y, width: 10, height: h * o, borderRadius: 5, background: C.amber }} />
      <div style={{ position: 'absolute', left: x, top: y - 70, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 50, fontWeight: 800, color: C.amber }}>{label}</div>
    </div>
  );
};

// ---------- the question card ----------
const QCard: React.FC<{ y?: number; size?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ y = 140, size = 48, m1, m2, m3, m4 }) => {
  const M: React.FC<{ on?: number; children: React.ReactNode }> = ({ on, children }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <Card x={330} y={y} w={1540} start={-20} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '16px 32px' }}>
      Leo has <M on={m1}>72 apples and <i>n</i> oranges</M>, where <M on={m2}>50 &lt; <i>n</i> &lt; 100</M>. The <M on={m3}>greatest number of identical fruit bags</M> he can make, using all the fruit, is <NB>18.</NB> <M on={m4}>How many values of <i>n</i> are possible?</M>
    </Card>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tA = wf(scene, 0, 'apples');
  const tO = wf(scene, 0, 'oranges');
  const tB = wf(scene, 0, 'empty');
  return (
    <Bg>
      <Stage>
        <g opacity={ease(f, 2, 14) * (f < tA ? 0.6 : 1)}><FruitHeap kind="apple" cx={400} cy={560} s={1.25} /></g>
        <g opacity={ease(f, tO - 6, 12)}><FruitHeap kind="orange" cx={880} cy={560} s={1.25} /></g>
        {range(4).map((i) => (
          <Bag key={i} x={1190 + i * 172} y={440} w={150} h={190} o={ease(f, tB + 5 * i, 10)} />
        ))}
      </Stage>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = ['one', 'two', 'three', 'four', 'five'].map((w) => wf(scene, 4, w));
  const tBag = wf(scene, 3, 'bags');
  return (
    <Bg>
      <Stage>
        <FruitHeap kind="apple" cx={300} cy={650} s={0.7} />
        <FruitHeap kind="orange" cx={700} cy={650} s={0.7} />
        {range(6).map((i) => (
          <Bag key={i} x={1060 + i * 130} y={580} w={112} h={140} o={ease(f, tBag + 4 * i, 10)} ribbon />
        ))}
      </Stage>
      <QCard m1={wf(scene, 1, 'seventy two')} m2={wf(scene, 2, 'more than fifty')} m3={wf(scene, 3, 'greatest number')} m4={wf(scene, 4, 'how many')} />
      <ChoiceRow x={560} y={445} items={CH} size={56} start={() => -20} pulse={(i) => pulses[i]} />
      <Tag x={300} y={745} center start={wf(scene, 1, 'seventy two')} color={VIO} size={48}>72 apples</Tag>
      <Tag x={700} y={745} center start={wf(scene, 1, 'n oranges')} color={C.blue} size={48}>n oranges</Tag>
      <Tag x={1110} y={745} center start={wf(scene, 2, 'more than fifty')} color={VIO} size={48}>50 &lt; n &lt; 100</Tag>
      <Tag x={1540} y={745} center start={wf(scene, 3, 'is eighteen', 1)} color={C.amber} size={48}>18 bags</Tag>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSame = wf(scene, 0, 'same number of apples');
  return (
    <Bg>
      <Stage>
        <g opacity={ease(f, ls(scene, 0) + 4, 12)}>
          <Bag x={140} y={550} w={340} h={255} q />
        </g>
      </Stage>
      <QCard m3={wf(scene, 3, 'eighteen')} />
      <ChoiceRow x={560} y={445} items={CH} size={56} start={() => -20} />
      <Say x={560} y={560} start={tSame} size={48}>same apples, same oranges in every bag</Say>
      <Say x={560} y={622} start={wf(scene, 1, 'nothing left over')} size={48}>nothing left over</Say>
      <Say x={560} y={684} start={wf(scene, 2, 'the most')} size={50} color={VIO}>18 bags = the MOST bags</Say>
      <Say x={560} y={746} start={wf(scene, 3, 'greatest common factor')} size={50}>18 = greatest common factor of 72 and n</Say>
    </Bg>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard y={130} />
    <ChoiceRow x={560} y={378} items={CH} size={56} start={() => -20} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.62)', transformOrigin: '960px 600px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={710} tick={TICK} />
    </div>
  </Bg>
);

// ---------- sol1-list ----------
const CX = { 18: 140, 36: 320, 54: 570, 72: 750, 90: 930, 108: 1160 } as const;
const SolList: SceneComponent = ({ scene }) => {
  const E1 = ls(scene, 1);
  const E2 = ls(scene, 2);
  const tSmall = wf(scene, 1, 'too small');
  const tBig = wf(scene, 2, 'too big');
  return (
    <Bg>
      <Fade b={E1}>
        <Stage>
          <FruitHeap kind="apple" cx={330} cy={480} s={1} />
          <FruitHeap kind="orange" cx={740} cy={480} s={1} />
          {range(4).map((i) => <Bag key={i} x={1060 + i * 180} y={385} w={150} h={190} />)}
        </Stage>
      </Fade>
      <Say x={140} y={150} start={wf(scene, 0, 'split seventy two')} end={E1} size={52}>bags split 72 AND n</Say>
      <Say x={140} y={150} start={wf(scene, 1, 'multiple of eighteen')} end={E2} size={52}>18 bags works, so n is a multiple of 18</Say>
      <Cell x={CX[18]} y={350} n={18} show={[wf(scene, 1, 'eighteen bags')]} cross={[tSmall]} />
      <Cell x={CX[36]} y={350} n={36} show={[wf(scene, 1, 'thirty six')]} cross={[tSmall]} />
      <Wall x={520} y={310} h={230} start={wf(scene, 1, 'more than fifty')} label="n > 50" />
      <Cell x={CX[54]} y={350} n={54} show={[wf(scene, 2, 'fifty four')]} />
      <Cell x={CX[72]} y={350} n={72} show={[wf(scene, 2, 'seventy two')]} />
      <Cell x={CX[90]} y={350} n={90} show={[wf(scene, 2, 'ninety')]} />
      <Cell x={CX[108]} y={350} n={108} w={170} show={[wf(scene, 2, 'one hundred eight')]} cross={[tBig]} />
      <Wall x={1115} y={310} h={230} start={tBig} label="n < 100" />
      <Tag x={750} y={600} center start={wf(scene, 2, 'three numbers')} color={VIO} size={52}>3 to test</Tag>
    </Bg>
  );
};

// ---------- sol1-cross ----------
const BIG: { res: number; div: number }[] = [{ res: 72, div: 1 }, { res: 36, div: 2 }, { res: 24, div: 3 }, { res: 18, div: 4 }];
const SolCross: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pillAt = [wf(scene, 1, 'seventy two'), wf(scene, 1, 'thirty six'), wf(scene, 1, 'twenty four'), wf(scene, 1, 'eighteen')];
  const divAt = [...sq(scene, 1, 'one two three', 'divided by'), wf(scene, 1, 'divided by four', 2)];
  const xAt = [wf(scene, 4, 'twenty four'), wf(scene, 4, 'thirty six'), wf(scene, 4, 'seventy two')];
  const tCross72 = wf(scene, 3, 'cross it out');
  const L4 = ls(scene, 4);
  const tBoth = wf(scene, 4, 'both stay');
  const tTwo = wf(scene, 6, 'two values');
  const e7 = ls(scene, 6);
  return (
    <Bg>
      <Say x={140} y={150} start={wf(scene, 0, 'bigger numbers')} size={54}>More than 18 bags?</Say>
      {BIG.map((b, i) => {
        const x = 140 + i * 420;
        const grey = i === 3;
        return (
          <div key={b.res}>
            <Tag x={x} y={245} start={pillAt[i]} color={grey ? '#8d9ab3' : VIO} size={52}>{b.res} bags</Tag>
            <Eq x={x} y={335} start={divAt[i]} tex={`72 \\div ${b.div}`} size={60} color={grey ? C.muted : C.ink} />
            {i < 3 && <MarkIcon ok={false} x={x + 270} y={252} start={xAt[2 - i]} />}
          </div>
        );
      })}
      <Say x={140} y={445} start={wf(scene, 2, 'also divides')} size={50} color={VIO}>divides n too? It beats 18!</Say>
      <Cell x={140} y={545} n={54} show={[wf(scene, 2, 'divides')]} flash={[wf(scene, 4, 'fifty four'), wf(scene, 4, 'fifty four') + 18]} green={[tTwo]} />
      <Cell x={340} y={545} n={72} show={[wf(scene, 2, 'divides')]} flash={[wf(scene, 3, 'test seventy two'), tCross72]} cross={[tCross72]} />
      <Cell x={540} y={545} n={90} show={[wf(scene, 2, 'divides')]} flash={[wf(scene, 4, 'ninety'), wf(scene, 4, 'ninety') + 18]} green={[tTwo]} />
      <MarkIcon ok x={282} y={535} start={tBoth} />
      <MarkIcon ok x={682} y={535} start={tBoth} />
      <Fade a={wf(scene, 3, 'seventy two bags', 2)} b={L4}>
        <Tag x={800} y={560} start={wf(scene, 3, 'seventy two bags', 2)} color={ERR} size={52}>72 bags!</Tag>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <Bag x={1420} y={520} w={160} h={210} apples={1} oranges={1} />
        </svg>
      </Fade>
      <Say x={960} y={655} start={tCross72} end={L4} size={48} color={ERR}>so 72 can't be n</Say>
      <Say x={800} y={560} start={wf(scene, 5, 'that leaves')} end={e7} size={64} color={VIO}>how many?</Say>
      <Badge x={1480} y={620} w={420} size={100} start={tTwo} text="2" />
      <ChoiceRow x={140} y={705} items={CH} size={56} start={() => -20} hi={{ i: 1, at: wf(scene, 6, 'choice b') }} />
      <Chime at={lineEnd(scene, 6)} />
    </Bg>
  );
};

// ---------- sol2 ----------
const BXs = (i: number) => 140 + i * 200;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = ls(scene, 2);
  const L3 = ls(scene, 3);
  const L4 = ls(scene, 4);
  const L5 = ls(scene, 5);
  const tAp = wf(scene, 0, 'four apples');
  const tBags = wf(scene, 0, 'eighteen bags');
  const tK = wf(scene, 1, 'k oranges');
  const tN = wf(scene, 1, 'eighteen times');
  const kT = sq(scene, 1, 'three four five', 'from our list');
  const tSplit = wf(scene, 2, 'split every bag');
  const tSmall = wf(scene, 2, 'four smaller ones', 2);
  const kTile = (i: number) => (
    <Cell key={i} x={780 + i * 150} y={640} n={i + 3} w={120} h={110} show={[kT[i], L5]}
      cross={i === 1 ? [wf(scene, 4, 'so k is')] : undefined}
      green={i !== 1 ? [wf(scene, 4, i === 0 ? 'three' : 'five')] : undefined} />
  );
  void f;
  return (
    <Bg>
      <Fade b={L2}>
        <Stage>
          {range(6).map((i) => (
            <Bag key={i} x={BXs(i)} y={190} w={160} h={230} apples={4} kLabel aO={ease(f, tAp, 10)} oO={ease(f, tK + 3 * i, 10)} o={ease(f, tBags + 4 * i, 10)} />
          ))}
        </Stage>
        <Say x={1330} y={260} start={tBags} size={72}>…</Say>
        <Tag x={1420} y={330} start={tBags} color={C.amber} size={52}>18 bags</Tag>
        <EqRev x={140} y={510} start={tBags} revAt={tAp} pre="72 \div 18 =" post="4\ \text{apples per bag}" size={60} />
      </Fade>
      <Fade a={L2} b={L3}>
        <Stage>
          <Bag x={140} y={190} w={330} h={320} apples={4} oranges={4} />
          <FadeG a={tSplit}><text x={560} y={380} textAnchor="middle" fontSize={96} fontWeight={900} fill={VIO}>→</text></FadeG>
          {range(4).map((i) => (
            <Bag key={i} x={660 + i * 190} y={210} w={160} h={230} apples={1} oranges={1} o={ease(f, tSmall + 5 * i, 10)} />
          ))}
        </Stage>
        <Tag x={660} y={530} start={wf(scene, 2, 'more bags')} color={C.amber} size={52}>more bags!</Tag>
      </Fade>
      <Fade a={wf(scene, 3, 'three')} b={L5}>
        <Stage>
          <Bag x={140} y={190} w={330} h={320} apples={4} oranges={3} o={ease(f, wf(scene, 3, 'three'), 10)} color={OK} />
          <Bag x={600} y={190} w={330} h={320} apples={4} oranges={5} o={ease(f, wf(scene, 3, 'five'), 10)} color={OK} />
        </Stage>
        <Say x={305} y={525} center start={wf(scene, 3, 'three')} size={52}>4 + 3</Say>
        <Say x={765} y={525} center start={wf(scene, 3, 'five')} size={52}>4 + 5</Say>
        <Tag x={1000} y={300} start={wf(scene, 3, 'shares no factor', 1)} color={VIO} size={52}>no shared factor &gt; 1</Tag>
        <MarkIcon ok x={400} y={170} start={wf(scene, 4, 'three')} />
        <MarkIcon ok x={860} y={170} start={wf(scene, 4, 'five')} />
      </Fade>
      <Eq x={140} y={650} start={tN} end={L5} tex="n = 18 \times k" size={60} />
      <Say x={680} y={660} start={kT[0] - 8} end={L5} size={52}>k:</Say>
      {[0, 1, 2].map(kTile)}
      <Tag x={1330} y={655} start={wf(scene, 4, 'two values')} end={L5} color={OK} size={52}>2 values</Tag>
      <Tag x={960} y={420} center start={wf(scene, 5, 'pick this one')} color={VIO} size={60}>Big limit? Look in the bag</Tag>
    </Bg>
  );
};

// ---------- traps ----------
const TX = [140, 310, 520, 690, 860];
const Traps: SceneComponent = ({ scene }) => {
  const L = (i: number) => ls(scene, i);
  const chips = [['C', '3', L(0), L(1)], ['E', '5', L(1), L(3)], ['D', '4', L(3), L(4)], ['A', '1', L(4), L(5)]] as const;
  const tTop = L(5);
  const tCrossA = wf(scene, 2, 'eighteen');
  const tCrossB = wf(scene, 2, 'thirty six');
  const t72 = wf(scene, 2, 'seventy two', 0, 0);
  const tKept = wf(scene, 3, 'still kept');
  const t54 = wf(scene, 4, 'fifty four');
  const t90 = wf(scene, 4, 'ninety');
  const tWall = wf(scene, 2, 'too small');
  return (
    <Bg>
      <FadeFrom b={tTop}>
        {chips.map(([l, v, a, b], i) => (
          <ChipSlot key={l} i={i} letter={l} value={v} start={wf(scene, [0, 1, 3, 4][i], `choice ${l.toLowerCase()}`)} a={a} b={b} />
        ))}
        <Cell x={TX[0]} y={400} n={18} show={[wf(scene, 1, 'every multiple'), L(5)]} cross={[tCrossA, L(3)]} amber={[tKept, L(4)]} dim={[t54, L(5)]} />
        <Cell x={TX[1]} y={400} n={36} show={[wf(scene, 1, 'every multiple'), L(5)]} cross={[tCrossB, L(3)]} amber={[tKept, L(4)]} dim={[t54, L(5)]} />
        <Wall x={487} y={360} h={190} start={tWall} end={L(3)} label="n > 50" />
        <Cell x={TX[2]} y={400} n={54} show={[wf(scene, 0, 'every multiple'), L(5)]} green={[t54, L(5)]} />
        <Cell x={TX[3]} y={400} n={72} show={[wf(scene, 0, 'every multiple') + 4, L(5)]} flash={[wf(scene, 0, 'seventy two bags', 2), L(1)]} cross={[t72, L(5)]} dim={[t54, L(5)]} />
        <Cell x={TX[4]} y={400} n={90} show={[wf(scene, 0, 'every multiple') + 8, L(5)]} green={[t90, L(5)]} dim={[t54, t90]} />
        <Tag x={765} y={580} center start={wf(scene, 0, 'seventy two bags', 2)} end={L(1)} color={ERR} size={52}>72 bags!</Tag>
        <Tag x={500} y={580} center start={wf(scene, 1, 'below one hundred')} end={L(2)} color={ERR} size={52}>5 numbers</Tag>
        <Tag x={500} y={580} center start={tKept} end={L(4)} color={ERR} size={52}>4 numbers</Tag>
        <Tag x={500} y={580} center start={t54} end={t90} color={ERR} size={52}>just 54</Tag>
        <Tag x={500} y={580} center start={t90} end={L(5)} color={OK} size={52}>54 and 90</Tag>
      </FadeFrom>
      <Tag x={960} y={300} center start={wf(scene, 5, 'great habit')} color={C.amber} size={64}>a great habit</Tag>
      <Say x={300} y={420} start={wf(scene, 6, 'apples inside')} size={54} color={OK}>oranges per bag vs apples per bag</Say>
      <MarkIcon ok x={1250} y={425} start={wf(scene, 6, 'inside each bag')} />
      <Say x={300} y={520} start={wf(scene, 6, 'number of bags')} size={54} color={ERR}>oranges per bag vs number of bags</Say>
      <MarkIcon ok={false} x={1250} y={525} start={wf(scene, 6, 'number of bags', 2)} />
    </Bg>
  );
};
const FadeFrom: React.FC<{ b: number; children: React.ReactNode }> = ({ b, children }) => <Fade b={b}>{children}</Fade>;
const ChipSlot: React.FC<{ i: number; letter: string; value: string; start: number; a: number; b: number }> = ({ i, letter, value, start, a, b }) => {
  const f = useCurrentFrame();
  const o = f >= a - 2 && f < b - 2 ? 1 : 0.3;
  return (
    <div style={{ opacity: o }}>
      <ChoiceChip x={140 + i * 245} y={160} letter={letter} value={value} start={start} size={60} />
    </div>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ y?: number; size?: number; m1?: number; m2?: number; m3?: number; m4?: number }> = ({ y = 250, size = 56, m1, m2, m3, m4 }) => {
  const M: React.FC<{ on?: number; children: React.ReactNode }> = ({ on, children }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <Card x={330} y={y} w={1480} start={-20} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '24px 36px' }}>
      Now Leo has <M on={m1}>75 apples</M> and <i>n</i> oranges, <M on={m2}>100 &lt; <i>n</i> &lt; 200</M>. The greatest number of identical bags is <M on={m3}>15</M>. <M on={m4}>How many values of <i>n</i>?</M>
    </Card>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard m1={wf(scene, 0, 'seventy five')} m2={wf(scene, 0, 'more than one hundred')} m3={wf(scene, 1, 'fifteen')} m4={wf(scene, 1, 'how many')} />
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <VCard y={150} size={52} />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.78)', transformOrigin: '960px 560px' }}>
      <Countdown scene={scene} seconds={5} x={960} y={720} tick={TICK} />
    </div>
  </Bg>
);

// ---------- variant-answer ----------
const VAns: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => ls(scene, i);
  const ks = range(7).map((i) => i + 7);
  const [t7, t13] = [wf(scene, 2, 'from seven', 1), wf(scene, 2, 'thirteen')];
  const tile = (k: number) => t7 + ((t13 - t7) * (k - 7)) / 6;
  const tSix = wf(scene, 5, 'six values');
  const t10 = wf(scene, 3, 'cross out ten', 2);
  void f;
  return (
    <Bg>
      <EqRev x={140} y={160} start={wf(scene, 0, 'seventy five')} revAt={wf(scene, 0, 'five apples per bag')} pre="75 \div 15 =" post="5\ \text{apples per bag}" size={60} />
      <Eq x={140} y={245} start={wf(scene, 0, 'n is fifteen times k')} tex="n = 15 \times k" size={60} />
      <Eq x={140} y={330} start={wf(scene, 1, 'fifteen times six')} tex="15 \times 6 = 90" size={60} color={ERR} />
      <MarkIcon ok={false} x={540} y={338} start={wf(scene, 1, 'too small')} />
      <Eq x={900} y={330} start={wf(scene, 1, 'fifteen times fourteen')} tex="15 \times 14 = 210" size={60} color={ERR} />
      <MarkIcon ok={false} x={1370} y={338} start={wf(scene, 1, 'too big')} />
      {ks.map((k) => (
        <Cell key={k} x={140 + (k - 7) * 130} y={440} n={k} w={118} h={118} font={56} show={[tile(k)]}
          cross={k === 10 ? [t10] : undefined} green={k !== 10 ? [tSix] : undefined} />
      ))}
      <Tag x={1100} y={460} start={wf(scene, 2, 'seven numbers', 0)} end={t10} color={VIO} size={52}>7 numbers</Tag>
      <Say x={140} y={600} start={wf(scene, 3, 'five is prime')} size={52}>5 is prime, so k isn't a multiple of 5</Say>
      <Say x={140} y={700} start={wf(scene, 4, 'that leaves')} end={L(5)} size={64} color={VIO}>how many?</Say>
      <Badge x={1450} y={700} w={760} size={92} start={wf(scene, 5, 'six values')} text="6 values of n" />
      <Chime at={lineEnd(scene, 5)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={560} y={140} w={800} start={wf(scene, 0, 'big idea')} color={GRN} style={{ textAlign: 'center', padding: '24px' }}>
      <Tex tex="n = 18 \times k" size={110} color={GRN} />
    </Card>
    <Tag x={560} y={390} start={wf(scene, 0, 'number of bags')} color={VIO} size={52}>18 = number of bags</Tag>
    <Tag x={560} y={492} start={wf(scene, 0, 'oranges in each bag')} color={C.blue} size={52}>k = oranges in each bag</Tag>
    <Say x={560} y={600} start={wf(scene, 1, 'stays the most')} end={ls(scene, 2)} size={52}>18 stays the most bags exactly when</Say>
    <Say x={560} y={665} start={wf(scene, 1, 'k shares')} end={ls(scene, 2)} size={52}>k shares no factor bigger than 1</Say>
    <Say x={560} y={730} start={wf(scene, 1, 'apples per bag')} end={ls(scene, 2)} size={52}>with the apples per bag</Say>
    <SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />
  </Bg>
);

// ---------- wiring ----------
const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-list': SolList,
  'sol1-cross': SolCross,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAns,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);
export type { Scene };

// ---------- thumbnail: a heap of apples (72), a heap of oranges (?), a row of bags (18) ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>Pack the</span>, <span key="b" style={{ color: ERR, whiteSpace: 'nowrap' }}>Oranges</span>]}>
    <svg viewBox="0 0 700 640" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
      <FruitHeap kind="apple" cx={170} cy={170} s={1.0} />
      <FruitHeap kind="orange" cx={530} cy={170} s={1.0} />
      <g transform="translate(40 320)">
        <rect width={220} height={84} rx={42} fill={VIO} />
        <text x={110} y={60} textAnchor="middle" fontSize={64} fontWeight={900} fill="#fff">72</text>
      </g>
      <g transform="translate(440 320)">
        <rect width={220} height={84} rx={42} fill={VIO} />
        <text x={110} y={60} textAnchor="middle" fontSize={64} fontWeight={900} fill="#fff">?</text>
      </g>
      {range(5).map((i) => (
        <Bag key={i} x={20 + i * 150} y={450} w={130} h={170} />
      ))}
      <g transform="translate(275 372)">
        <rect width={150} height={64} rx={32} fill={C.amber} />
        <text x={75} y={47} textAnchor="middle" fontSize={48} fontWeight={900} fill="#fff">18</text>
      </g>
    </svg>
  </ThumbFrame>
);
void [AppleIcon, OrangeIcon, Strike];
