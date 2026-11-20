import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Mark } from '../../lib/ui';
import { Arrow, Bag, BLUE, Chip, G, GameCard, Marble, type MS, RED, Slot, Sv, TA, TB, TRow, XMark, mk, mpos } from './bits';
import { Card, ChoiceChip, ChoiceRow, Chime, ERR, MarkIcon, OK, SLUG, Say, TICK, VIO } from './parts';
import VOICED_RAW from './voiced.json';

export { SLUG };

const VOICED = VOICED_RAW as Record<string, number[][]>;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame (scene-relative) where `needle` starts in line i: its character share mapped onto the voiced parts of the WAV. */
const W = (scene: Scene, i: number, needle: string, off = 0) => {
  const line = scene.lines[i];
  const t = line.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const k = t.toLowerCase().indexOf(needle.toLowerCase());
  if (k < 0) throw new Error(`"${needle}" not in line ${i}: ${t}`);
  const v = VOICED[line.file] ?? [[0, line.frames / 30]];
  const tot = v.reduce((a, [x, y]) => a + (y - x), 0);
  let rem = (k / t.length) * tot;
  let time = v[v.length - 1][1];
  for (const [x, y] of v) {
    if (rem <= y - x) {
      time = x + rem;
      break;
    }
    rem -= y - x;
  }
  return line.from + Math.round(time * 30) + off;
};
/** Frame where the last voiced part of line i ends (chimes go here). */
const endV = (scene: Scene, i: number, off = 0) => {
  const line = scene.lines[i];
  const v = VOICED[line.file];
  return line.from + Math.round((v ? v[v.length - 1][1] : line.frames / 30) * 30) + off;
};

const FR = ['\\dfrac{1}{3}', '\\dfrac{3}{8}', '\\dfrac{1}{2}', '\\dfrac{5}{8}', '\\dfrac{2}{3}'];
const CH = (size: number) => FR.map((c, i) => <Tex key={i} tex={c} size={size} />);

const QCard: React.FC<{ x: number; y: number; w: number; size: number; marks?: number[] }> = ({ x, y, w, size, marks }) => {
  const M = ({ k, children }: { k: number; children: React.ReactNode }) => (marks && marks[k] !== undefined ? <Mark on={marks[k]}>{children}</Mark> : <>{children}</>);
  return (
    <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
      Bag A has 3 red marbles and 1 blue marble. Bag B has 1 red marble and 3 blue marbles. Max <M k={0}>picks one of the bags at random</M> and draws a marble. The marble is red. He then draws a second marble from the same
      bag, <M k={1}>without putting the first one back</M>. What is the probability that <M k={2}>the second marble is also red</M>?
    </Card>
  );
};

/** Chip row of the five choices, with an optional green highlight on one. */
const Choices2: React.FC<{ x: number; y: number; size: number; hi?: number; hiAt?: number; pulse?: number }> = ({ x, y, size, hi, hiAt = 0, pulse }) => {
  const f = useCurrentFrame();
  const h = ease(f, hiAt, 8);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20 }}>
      {FR.map((c, i) => {
        const on = hi === i ? h : 0;
        const pu = pulse !== undefined ? ease(f, pulse + i * 4, 6) * (1 - ease(f, pulse + i * 4 + 8, 14)) : 0;
        return (
          <div key={i} style={{ background: on > 0.02 ? `rgba(33,196,93,${0.22 * on})` : C.card, borderRadius: 18, padding: '8px 24px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)', border: `5px solid ${on > 0.02 ? C.green : pu > 0.02 ? `rgba(12,194,129,${pu})` : 'transparent'}`, transform: `scale(${1 + 0.07 * pu})` }}>
            <span style={{ color: C.muted, fontSize: size * 0.72, marginRight: 12 }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} />
          </div>
        );
      })}
    </div>
  );
};

const Badge: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; tag?: string }> = ({ x, y, start, end, tex, tag }) => {
  const f = useCurrentFrame();
  const s = pop(f, start) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (s <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x - 250, top: y - 100, width: 500, height: 200, borderRadius: 48, background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 30, whiteSpace: 'nowrap', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      <Tex tex={tex} size={64} color="#fff" />
      {tag && <span style={{ fontSize: 56, fontWeight: 900, background: 'rgba(255,255,255,0.25)', borderRadius: 18, padding: '4px 20px' }}>{tag}</span>}
    </div>
  );
};

const Dim: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = (a < 0 ? 1 : ease(f, a, 10)) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  if (o < 0.01) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const popM = (f: number, t: number): { o: number; s: number } => ({ o: ease(f, t, 8), s: 0.6 + 0.4 * ease(f, t, 10) });

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sg = ease(f, -10, 12);
  const tr = W(scene, 0, 'red marble');
  const tq = W(scene, 0, 'Is the next');
  const rise = ease(f, tr - 26, 28);
  return (
    <Bg>
      <Sv>
        <Bag cx={560} cy={560} s={1.15} tint={TA} label="A" marbles={mk('....')} o={sg} />
        <Bag cx={1360} cy={560} s={1.15} tint={TB} label="B" marbles={mk('....')} o={sg} />
        <g opacity={sg}>
          <circle cx={960} cy={600} r={70} fill={C.violet} />
          <text x={960} y={635} textAnchor="middle" fontSize={100} fontWeight={900} fill="#fff">?</text>
        </g>
        <Marble x={960} y={600 - 250 * rise} c="R" r={58} o={ease(f, tr - 26, 10)} />
      </Sv>
      <Chip x={960} y={170} center start={-10} color={C.ink}>Max</Chip>
      <Card x={1130} y={190} w={620} start={tq} style={{ fontSize: 62, fontWeight: 800, textAlign: 'center' }}>next one red?</Card>
    </Bg>
  );
};

// ---------- question ----------
const QY = 662;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tCoin = W(scene, 1, 'at random');
  const tRed = W(scene, 1, "It's red");
  const mv = ease(f, tRed - 4, 26);
  const tNot = W(scene, 2, 'Without');
  const t2 = W(scene, 2, 'second');
  const t3 = W(scene, 3, 'also red');
  const a = [0, 1, 2].map((i) => popM(f, W(scene, 0, 'three red') + i * 5));
  const aB = popM(f, W(scene, 0, 'one blue'));
  const b0 = popM(f, W(scene, 0, 'one red'));
  const bb = [1, 2, 3].map((i) => popM(f, W(scene, 0, 'three blue') + (i - 1) * 5));
  const A: MS[] = [{ c: 'R', ...a[0] }, { c: 'R', ...a[1] }, { c: 'R', ...a[2] }, { c: 'B', ...aB }];
  const B: MS[] = [{ c: 'R', ...b0 }, { c: 'B', ...bb[0] }, { c: 'B', ...bb[1] }, { c: 'B', ...bb[2] }];
  return (
    <Bg>
      <QCard x={100} y={140} w={1720} size={38} marks={[W(scene, 1, 'at random'), tNot, t3]} />
      <Choices2 x={110} y={392} size={46} pulse={W(scene, 3, 'Here are')} />
      <Sv>
        <Bag cx={520} cy={QY} s={0.8} tint={TA} label="A" marbles={A} />
        <Bag cx={1020} cy={QY} s={0.8} tint={TB} label="B" marbles={B} />
        <G a={tCoin} b={tRed + 30}>
          <circle cx={770} cy={600} r={50} fill={C.violet} />
          <text x={770} y={634} textAnchor="middle" fontSize={76} fontWeight={900} fill="#fff">?</text>
        </G>
        <Slot x={1500} y={660} label="1st" o={ease(f, tCoin + 6, 10)} />
        <Marble x={770 + 730 * mv} y={600 + 60 * mv} c="R" r={38} o={ease(f, tRed - 4, 6)} />
        <G a={tNot} b={at(scene, 3, 0)}>
          <Arrow x1={1440} y1={660} x2={1140} y2={660} dashed color={C.ink} p={ease(f, tNot + 4, 16)} />
          <XMark x={1290} y={660} />
        </G>
        <Slot x={1730} y={660} label="2nd" q o={ease(f, t2, 10)} />
      </Sv>
      <Chip x={1290} y={555} center start={tNot + 6} end={at(scene, 3, 0)} color={C.ink}>not back</Chip>
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tEq = W(scene, 1, 'equally likely');
  const tKnow = W(scene, 1, 'KNOW');
  const tWant = W(scene, 2, 'We want');
  return (
    <Bg>
      <QCard x={100} y={140} w={1720} size={32} />
      <Choices2 x={110} y={325} size={40} />
      <Sv>
        <Bag cx={420} cy={650} s={0.75} tint={TA} label="A" marbles={mk('RRRB')} />
        <Bag cx={900} cy={650} s={0.75} tint={TB} label="B" marbles={mk('RBBB')} />
        <Slot x={1500} y={650} label="1st" fill="R" o={ease(f, tKnow, 10)} />
        <Slot x={1730} y={650} label="2nd" q o={ease(f, tWant, 10)} />
      </Sv>
      <Chip x={215} y={625} start={tEq} color={C.violet}>1/2</Chip>
      <Chip x={695} y={625} start={tEq + 6} color={C.violet}>1/2</Chip>
      <Chip x={1560} y={522} center start={tKnow + 8} color={OK}>known: 1st is red</Chip>
      <Chip x={1500} y={430} center start={tWant} color={C.ink}>chance 2nd is red = ?</Chip>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={100} y={150} w={1100} size={38} />
    <Choices2 x={110} y={560} size={50} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </Bg>
);

// ---------- Solution 1: 24 games ----------
const BX = [110, 640];
const BY = 380;
const cpos = (b: number, i: number): [number, number] => [BX[b] + (i % 4) * 112, BY + Math.floor(i / 4) * 92];
type CardSt = { b: number; i: number; first?: 'R' | 'B' | null; second?: 'R' | 'B' | null; o: number; glow?: number; strike?: number };
const Cards: React.FC<{ cards: CardSt[] }> = ({ cards }) => (
  <Sv>
    {cards.map((c) => {
      const [x, y] = cpos(c.b, c.i);
      return <GameCard key={`${c.b}-${c.i}`} x={x} y={y + (1 - c.o) * 14} first={c.first} second={c.second} o={c.o} glow={c.glow} strike={c.strike} tint={c.b === 0 ? TA : TB} />;
    })}
  </Sv>
);
// final outcome of each of the 24 games
const AF = (i: number): 'R' | 'B' => (i < 9 ? 'R' : 'B');
const AS = (i: number): 'R' | 'B' | null => (i < 6 ? 'R' : i < 9 ? 'B' : null);
const BF = (i: number): 'R' | 'B' => (i < 3 ? 'R' : 'B');
const BS = (i: number): 'R' | 'B' | null => (i < 3 ? 'B' : null);

const S1G: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const td = W(scene, 1, 'Picture');
  const tA1 = W(scene, 2, 'nine'), tA2 = W(scene, 3, 'six'), tB1 = W(scene, 4, 'three of its'), tB2 = W(scene, 5, 'none');
  const cards: CardSt[] = [];
  for (let b = 0; b < 2; b++) {
    for (let i = 0; i < 12; i++) {
      const k = b * 12 + i;
      const o = ease(f, td + k * 1.4, 8);
      const t1 = b === 0 ? tA1 : tB1, t2 = b === 0 ? tA2 : tB2;
      const first = f >= t1 + i * 1.5 ? (b === 0 ? AF(i) : BF(i)) : null;
      const s = b === 0 ? AS(i) : BS(i);
      const second = f >= t2 + i * 2 && s ? s : null;
      cards.push({ b, i, first, second, o });
    }
  }
  const iconX = 1300;
  return (
    <Bg>
      <Chip x={110} y={205} start={at(scene, 0, 0.5)} end={td - 4} color={C.violet}>over and over</Chip>
      <Chip x={110} y={205} start={W(scene, 1, 'Picture') + 6} color={C.violet}>24 games</Chip>
      <Say x={110} y={300} start={W(scene, 1, 'twelve with bag A')} size={46} color={TA} weight={900}>bag A: 12</Say>
      <Say x={640} y={300} start={W(scene, 1, 'twelve with bag B')} size={46} color={TB} weight={900}>bag B: 12</Say>
      <Cards cards={cards} />
      <Sv>
        <Bag cx={iconX} cy={260} s={0.46} tint={TA} marbles={mk('RRRB')} o={ease(f, W(scene, 2, 'In bag A'), 10)} />
        <Bag cx={iconX} cy={420} s={0.46} tint={TA} marbles={mk('RRB.')} o={ease(f, W(scene, 3, 'Then bag A'), 10)} />
        <Bag cx={iconX} cy={580} s={0.46} tint={TB} marbles={mk('RBBB')} o={ease(f, W(scene, 4, 'In bag B'), 10)} />
        <Bag cx={iconX} cy={740} s={0.46} tint={TB} marbles={mk('.BBB')} o={ease(f, W(scene, 5, 'Then bag B'), 10)} />
      </Sv>
      {[['A', 260, TA], ['A', 420, TA], ['B', 580, TB], ['B', 740, TB]].map(([l, y, c], i) => (
        <Say key={i} x={1180} y={(y as number) - 34} start={[W(scene, 2, 'In bag A'), W(scene, 3, 'Then bag A'), W(scene, 4, 'In bag B'), W(scene, 5, 'Then bag B')][i]} size={56} color={c as string} weight={900}>{l as string}</Say>
      ))}
      <TRow x={1400} y={210} start={W(scene, 2, 'three of the four')} tex={'\\dfrac{3}{4}\\times 12='} post="9" postAt={tA1} postColor={C.ink} />
      <TRow x={1400} y={370} start={W(scene, 3, 'two red left')} tex={'\\dfrac{2}{3}\\times 9='} post="6" postAt={tA2} postColor={C.ink} />
      <TRow x={1400} y={530} start={W(scene, 4, 'one of the four')} tex={'\\dfrac{1}{4}\\times 12='} post="3" postAt={tB1} postColor={C.ink} />
      <TRow x={1400} y={710} start={W(scene, 5, 'no red left')} label="0 red left → 0" lsize={46} />
    </Bg>
  );
};

const S1X: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tx = W(scene, 0, 'cross out');
  const l1 = at(scene, 1, 0), l2 = at(scene, 2, 0), l3 = at(scene, 3, 0), l4 = at(scene, 4, 0);
  const tG = W(scene, 2, 'In six');
  const tBoth = W(scene, 3, 'both red');
  const tFirst = W(scene, 3, 'A red first');
  const cards: CardSt[] = [];
  for (let b = 0; b < 2; b++) {
    for (let i = 0; i < 12; i++) {
      const first = b === 0 ? AF(i) : BF(i);
      const second = b === 0 ? AS(i) : BS(i);
      const blueFirst = first === 'B';
      const st = ease(f, tx + i * 1.5 + (b === 1 ? 6 : 0), 14);
      const rr = b === 0 && i < 6;
      const surv = !blueFirst;
      const o = blueFirst ? 1 - 0.8 * st + 0.3 * ease(f, l3, 10) : 1;
      const glow = rr ? ease(f, tG, 10) : surv ? ease(f, tFirst, 10) : 0;
      void tBoth;
      cards.push({ b, i, first, second, o, strike: blueFirst ? st : 0, glow });
    }
  }
  const tEnd = endV(scene, 2, -2);
  return (
    <Bg>
      <Chip x={110} y={205} start={W(scene, 0, 'We know')} color={OK}>1st was red!</Chip>
      <Chip x={620} y={205} start={at(scene, 0, 0.1)} color={C.violet}>24 games</Chip>
      <Say x={110} y={300} start={-5} size={46} color={TA} weight={900}>bag A: 12</Say>
      <Say x={640} y={300} start={-5} size={46} color={TB} weight={900}>bag B: 12</Say>
      <Cards cards={cards} />
      <TRow x={1180} y={230} start={W(scene, 1, 'nine plus')} end={l2} tex="9+3=" post="12" postAt={W(scene, 1, 'which is')} postColor={C.ink} />
      <TRow x={1180} y={380} start={W(scene, 2, 'Six out of twelve')} end={l3} tex={'\\dfrac{6}{12}'} post={'=\\dfrac{1}{2}'} postAt={W(scene, 2, 'one over two')} postColor={C.green} />
      <Badge x={1500} y={640} start={tEnd} end={l3} tex={'\\dfrac{1}{2}'} tag="C" />
      <Chime at={tEnd} />
      <TRow x={1180} y={240} start={tBoth} end={l4 + 60} label="both red:" tex={'\\dfrac{6}{24}='} post={'\\dfrac{1}{4}'} postAt={W(scene, 3, 'one over four')} postColor={C.ink} />
      <TRow x={1180} y={430} start={tFirst} end={l4 + 60} label="red first:" tex={'\\dfrac{12}{24}='} post={'\\dfrac{1}{2}'} postAt={W(scene, 3, 'one over two')} postColor={C.ink} />
      <Say x={1180} y={560} start={W(scene, 4, 'Both, divided')} size={46} color={VIO} weight={900}>both ÷ first</Say>
      <TRow x={1180} y={625} start={at(scene, 4, 0.02)} tex={'\\dfrac{1}{4}\\div\\dfrac{1}{2}='} post={'\\dfrac{1}{2}'} postAt={W(scene, 4, 'is one over two')} postColor={C.green} size={62} />
      <Choices2 x={110} y={705} size={44} hi={2} hiAt={tEnd} />
    </Bg>
  );
};


// ---------- Solution 2: the red marble is a clue ----------
const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const ax = 330, bx = 830, cy = 520;
  const tGrow = W(scene, 4, 'chance he has');
  const sA = 1.25 + 0.12 * ease(f, tGrow, 20), sB = 1.25;
  const t8 = W(scene, 2, 'one over eight');
  const tBlue = W(scene, 3, 'one of the four');
  const tRA = W(scene, 4, 'Three of those'), tRB = W(scene, 5, 'Only one');
  const tOutA = W(scene, 6, 'With bag A'), tOutB = W(scene, 6, 'With bag B');
  const tFour = W(scene, 1, 'its four');
  const blueO = 1 - 0.88 * ease(f, tBlue, 14);
  const noRing = f >= L(7);
  const ringA = (i: number): string | undefined => (noRing ? undefined : f >= tRA && i < 3 ? VIO : f >= tFour && f < L(2) ? VIO : undefined);
  const mA = (i: number): MS => {
    const c = 'RRRB'[i] as 'R' | 'B';
    const out = i === 0 ? ease(f, tOutA, 20) : 0;
    return { c, o: (c === 'B' ? blueO : 1) * (1 - ease(f, tOutA + 14, 10) * (i === 0 ? 1 : 0)), glow: c === 'R' ? ease(f, tBlue, 12) * (1 - ease(f, tRA, 8)) : 0, ring: ringA(i), dy: -150 * out };
  };
  const mB = (i: number): MS => {
    const c = 'RBBB'[i] as 'R' | 'B';
    const out = i === 0 ? ease(f, tOutB, 20) : 0;
    return { c, o: (c === 'B' ? blueO : 1) * (1 - ease(f, tOutB + 14, 10) * (i === 0 ? 1 : 0)), glow: c === 'R' ? ease(f, tBlue, 12) * (1 - ease(f, tRB, 8)) : 0, ring: !noRing && f >= tRB && i === 0 ? VIO : undefined, dy: -150 * out };
  };
  const tagO = ease(f, t8, 10) * (1 - ease(f, L(4), 10));
  const tag = (cx: number, s: number, i: number, c: 'R' | 'B', k: number) => {
    const [x, y] = mpos(cx, cy, s, i);
    const o = tagO * (c === 'B' ? blueO : 1) * ease(f, t8 + k * 2, 8);
    return o > 0.02 ? <text key={`${cx}-${i}`} x={x} y={y + 12} textAnchor="middle" fontSize={34} fontWeight={900} fill="#fff" opacity={o}>1/8</text> : null;
  };
  const t12 = W(scene, 1, 'one over two'), t14 = W(scene, 1, 'one over four');
  return (
    <Bg>
      <Sv>
        <Bag cx={ax} cy={cy} s={sA} tint={TA} label="A" labelSize={60} marbles={[0, 1, 2, 3].map(mA)} />
        <Bag cx={bx} cy={cy} s={sB} tint={TB} label="B" labelSize={60} marbles={[0, 1, 2, 3].map(mB)} />
        {[0, 1, 2, 3].map((i) => tag(ax, sA, i, 'RRRB'[i] as 'R' | 'B', i))}
        {[0, 1, 2, 3].map((i) => tag(bx, sB, i, 'RBBB'[i] as 'R' | 'B', i + 4))}
        <G a={-1} b={L(1)}>
          <circle cx={580} cy={cy} r={58} fill={C.violet} />
          <text x={580} y={cy + 36} textAnchor="middle" fontSize={84} fontWeight={900} fill="#fff">?</text>
        </G>
        <G a={t14} b={L(3)}>
          <line x1={152} y1={517} x2={243} y2={517} stroke={VIO} strokeWidth={7} strokeLinecap="round" />
        </G>
      </Sv>
      <Chip x={580} y={175} center start={W(scene, 0, 'which bag')} end={L(1)} color={C.violet}>which bag?</Chip>
      <Chip x={330} y={262} center start={t12} end={L(3)} color={C.violet}>1/2</Chip>
      <Chip x={830} y={262} center start={t12 + 8} end={L(3)} color={C.violet}>1/2</Chip>
      <Chip x={30} y={484} start={t14} end={L(3)} color={C.violet}>1/4</Chip>
      <Chip x={580} y={175} center start={W(scene, 2, 'all eight')} end={L(3)} color={C.ink}>all 8 equally likely</Chip>
      <Chip x={580} y={175} center start={W(scene, 3, 'one of the four')} end={L(4)} color={C.ink}>it&apos;s one of these 4</Chip>
      <TRow x={1040} y={230} start={W(scene, 2, 'one over two times')} end={L(4)} tex={'\\dfrac{1}{2}\\times\\dfrac{1}{4}='} post={'\\dfrac{1}{8}'} postAt={t8} postColor={C.ink} />
      <TRow x={1040} y={230} start={W(scene, 4, 'the chance he has')} end={L(7)} label="bag A:" tex="" post={'\\dfrac{3}{4}'} postAt={W(scene, 4, 'three over four')} postColor={C.ink} />
      <TRow x={1040} y={430} start={W(scene, 5, 'bag B')} end={L(7)} label="bag B:" tex="" post={'\\dfrac{1}{4}'} postAt={W(scene, 5, 'one over four')} postColor={C.ink} />
      <TRow x={1420} y={230} start={tOutA} end={L(7)} label="next red:" tex="" post={'\\dfrac{2}{3}'} postAt={W(scene, 6, 'two times')} postColor={C.ink} />
      <TRow x={1420} y={430} start={tOutB} end={L(7)} label="next red:" tex="" post="0" postAt={W(scene, 6, 'never')} postColor={C.ink} />
      <TRow x={1040} y={190} start={W(scene, 7, 'Three over four')} end={L(8)} tex={'\\dfrac{3}{4}\\times\\dfrac{2}{3}='} post={'\\dfrac{1}{2}'} postAt={W(scene, 7, 'is one over two')} postColor={C.ink} />
      <TRow x={1040} y={410} start={W(scene, 7, 'One over four times')} end={L(8)} tex={'\\dfrac{1}{4}\\times 0='} post="0" postAt={W(scene, 7, 'is zero')} postColor={C.ink} />
      <TRow x={1040} y={630} start={W(scene, 7, 'Total')} end={L(8)} tex={'\\dfrac{1}{2}+0='} post={'\\dfrac{1}{2}'} postAt={W(scene, 7, 'two!')} postColor={C.green} size={62} />
      <Dim a={-1} b={L(8)}><MarkIcon ok x={1470} y={660} start={W(scene, 7, 'two!')} /></Dim>
      <Chip x={1040} y={260} start={at(scene, 8, 0.05)} color={C.ink}>Solution 1: every case</Chip>
      <Chip x={1040} y={380} start={W(scene, 8, 'the clue points')} color={OK}>Solution 2: the clue</Chip>
    </Bg>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number) => at(scene, i, 0);
  const AXX = 330, BXX = 780, cy = 540, s = 0.95;
  const FRAME = { height: 676 };
  // E
  const tB = W(scene, 1, 'bag B is still');
  const eOut = ease(f, W(scene, 1, 'two red left'), 20);
  const mE = mk('RRRB');
  mE[0] = { c: 'R', dy: -90 * eOut, dx: 200 * eOut };
  // D
  const dBack = W(scene, 6, 'forgot');
  const mAfter = mk('.RRB');
  const full = f >= l(7);
  return (
    <Bg>
      <Card x={80} y={150} w={1760} start={l(0)} end={l(2)} color={ERR} style={FRAME} />
      <Card x={80} y={150} w={1760} start={l(2)} end={l(4)} color={ERR} style={FRAME} />
      <Card x={80} y={150} w={1760} start={l(4)} end={l(6)} color={ERR} style={FRAME} />
      <Card x={80} y={150} w={1760} start={l(6)} end={l(9)} color={ERR} style={FRAME} />
      <Card x={80} y={150} w={1760} start={l(9)} color={OK} style={FRAME} />
      {/* E: assume bag A for sure */}
      <ChoiceChip x={120} y={175} letter="E" value="2/3" start={W(scene, 0, 'two over three')} end={l(2)} />
      <Sv>
        <G a={l(0) + 4} b={l(2)}>
          <Bag cx={AXX} cy={cy} s={s} tint={TA} label="A" labelSize={60} marbles={mE} />
          <Bag cx={BXX} cy={cy} s={s} tint={TB} label="B" labelSize={60} marbles={mk('RBBB')} dim={0.85 * (1 - ease(f, tB, 12))} />
        </G>
      </Sv>
      <Chip x={BXX} y={300} center start={W(scene, 0, 'for sure')} end={tB} color={C.muted}>for sure?</Chip>
      <Chip x={BXX} y={300} center start={W(scene, 1, 'still possible')} end={l(2)} color={OK}>still possible!</Chip>
      <TRow x={1020} y={300} start={W(scene, 1, 'two red left')} end={l(2)} label="2 red left of 3 →" tex={'\\dfrac{2}{3}'} strikeAt={W(scene, 1, 'But bag B')} />
      {/* A: keep each bag at 1/2 */}
      <ChoiceChip x={120} y={175} letter="A" value="1/3" start={W(scene, 2, 'one over three')} end={l(4)} />
      <Sv>
        <G a={l(2) + 4} b={l(4)}>
          <Bag cx={AXX} cy={cy} s={s} tint={TA} label="A" labelSize={60} marbles={mk('RRRB')} />
          <Bag cx={BXX} cy={cy} s={s} tint={TB} label="B" labelSize={60} marbles={mk('RBBB')} />
          <Marble x={555} y={290} c="R" r={36} />
          <Arrow x1={540} y1={335} x2={450} y2={405} dashed color={C.muted} />
          <Arrow x1={570} y1={335} x2={660} y2={405} dashed color={C.muted} />
        </G>
      </Sv>
      <Chip x={AXX} y={320} center start={W(scene, 2, 'one over two')} end={l(4)} color={C.violet}>1/2</Chip>
      <Chip x={BXX} y={320} center start={W(scene, 2, 'one over two') + 8} end={l(4)} color={C.violet}>1/2</Chip>
      <TRow x={1020} y={300} start={at(scene, 3, 0.02)} end={l(4)} tex={'\\dfrac{1}{2}\\times\\dfrac{2}{3}+\\dfrac{1}{2}\\times 0='} post={'\\dfrac{1}{3}'} postAt={W(scene, 3, 'is one over three')} postColor={C.ink} strikeAt={W(scene, 3, 'The clue got')} />
      <Chip x={1020} y={470} start={W(scene, 3, 'The clue got')} end={l(4)} color={ERR}>clue ignored</Chip>
      {/* B: stopped after the first draw */}
      <ChoiceChip x={120} y={175} letter="B" value="3/8" start={W(scene, 4, 'three over eight')} end={l(6)} />
      <Sv>
        <G a={l(4) + 4} b={l(6)}>
          <Bag cx={AXX} cy={cy} s={s} tint={TA} label="A" labelSize={60} marbles={mAfter} />
          <Slot x={700} y={cy} label="1st" fill="R" />
          <Slot x={900} y={cy} label="2nd" q />
        </G>
      </Sv>
      <TRow x={1020} y={300} start={at(scene, 5, 0.02)} end={l(6)} tex={'\\dfrac{1}{2}\\times\\dfrac{3}{4}='} post={'\\dfrac{3}{8}'} postAt={W(scene, 5, 'is three over eight')} postColor={C.ink} strikeAt={W(scene, 5, "That's the first")} />
      <Chip x={1020} y={470} start={W(scene, 5, "That's the first")} end={l(6)} color={ERR}>1st draw only</Chip>
      {/* D: forgot the first marble stays out */}
      <ChoiceChip x={120} y={175} letter="D" value="5/8" start={W(scene, 6, 'five over eight')} end={l(9)} />
      <Sv>
        <G a={l(6) + 4} b={l(7)}>
          <Bag cx={AXX} cy={cy} s={s} tint={TA} label="A" labelSize={60} marbles={mAfter} />
          <Marble x={700} y={cy} c="R" r={46} />
          <Arrow x1={650} y1={cy} x2={470} y2={cy} dashed color={C.ink} p={ease(f, dBack, 16)} />
          <XMark x={565} y={cy} o={ease(f, dBack + 10, 8)} />
        </G>
        <G a={l(7)} b={l(9)}>
          <Bag cx={AXX} cy={cy} s={s} tint={TA} label="A" labelSize={60} marbles={mk('RRRB')} />
          <Bag cx={BXX} cy={cy} s={s} tint={TB} label="B" labelSize={60} marbles={mk('RBBB')} />
        </G>
      </Sv>
      <Chip x={700} y={415} center start={dBack} end={l(7)} color={ERR}>it stays out!</Chip>
      <Chip x={AXX} y={315} center start={W(scene, 7, 'chances')} end={l(9)} color={TA}>bag A: 3/4</Chip>
      <Chip x={BXX} y={315} center start={W(scene, 7, 'chances') + 10} end={l(9)} color={TB}>bag B: 1/4</Chip>
      <Say x={AXX} y={772} center start={W(scene, 7, 'all four')} end={l(9)} size={40} color={C.muted}>4 marbles</Say>
      <Say x={BXX} y={772} center start={W(scene, 7, 'all four')} end={l(9)} size={40} color={C.muted}>4 marbles</Say>
      <TRow x={1020} y={330} start={at(scene, 8, 0.02)} end={l(9)} tex={'\\dfrac{3}{4}\\times\\dfrac{3}{4}+\\dfrac{1}{4}\\times\\dfrac{1}{4}='} post={'\\dfrac{10}{16}=\\dfrac{5}{8}'} postAt={W(scene, 8, 'ten over sixteen')} postColor={C.ink} strikeAt={W(scene, 8, "That's five")} />
      {full ? null : null}
      <Say x={960} y={360} center start={l(9) + 6} size={58} color={OK} weight={900}>1st marble → update the bags</Say>
      <Say x={960} y={470} center start={W(scene, 9, 'keep it out')} size={58} color={ERR} weight={900}>Keep it OUT of the bag</Say>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tr = W(scene, 1, 'draws a red');
  const tCoin = W(scene, 1, 'at random');
  const mv = ease(f, tr - 4, 26);
  const aR = [0, 1, 2, 3].map((i) => popM(f, W(scene, 0, 'four red') + i * 5));
  const aB = popM(f, W(scene, 0, 'one blue'));
  const bR = [0, 1].map((i) => popM(f, W(scene, 0, 'two red') + i * 5));
  const bB = [0, 1, 2].map((i) => popM(f, W(scene, 0, 'three blue') + i * 5));
  const A: MS[] = [...aR.map((m) => ({ c: 'R' as const, ...m })), { c: 'B', ...aB }];
  const B: MS[] = [...bR.map((m) => ({ c: 'R' as const, ...m })), ...bB.map((m) => ({ c: 'B' as const, ...m }))];
  return (
    <Bg>
      <Card x={100} y={170} w={1720} start={-10} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center' }}>A: 4 red, 1 blue · B: 2 red, 3 blue</Card>
      <Sv>
        <Bag cx={460} cy={620} s={0.9} tint={TA} label="A" marbles={A} />
        <Bag cx={960} cy={620} s={0.9} tint={TB} label="B" marbles={B} />
        <G a={tCoin} b={tr + 30}>
          <circle cx={710} cy={590} r={44} fill={C.violet} />
          <text x={710} y={622} textAnchor="middle" fontSize={68} fontWeight={900} fill="#fff">?</text>
        </G>
        <Slot x={1450} y={640} label="1st" o={ease(f, tCoin + 6, 10)} />
        <Marble x={710 + 740 * mv} y={590 + 50 * mv} c="R" r={38} o={ease(f, tr - 4, 6)} />
        <Slot x={1690} y={640} label="2nd" q o={ease(f, W(scene, 1, 'next one'), 10)} />
      </Sv>
      <Chip x={1560} y={490} center start={W(scene, 1, 'chance')} color={C.ink}>chance 2nd is red?</Chip>
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={100} y={170} w={1720} start={-10} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center' }}>A: 4 red, 1 blue · B: 2 red, 3 blue</Card>
    <Sv>
      <Bag cx={460} cy={620} s={0.9} tint={TA} label="A" marbles={mk('RRRRB')} />
      <Bag cx={960} cy={620} s={0.9} tint={TB} label="B" marbles={mk('RRBBB')} />
    </Sv>
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i, 0);
  const ax = 270, bx = 740, cy = 540, s = 0.95;
  const tRed = W(scene, 0, 'Six are red');
  const blue = 1 - 0.85 * ease(f, tRed, 14);
  const tOut = W(scene, 2, 'Next');
  const mA = (i: number): MS => {
    const c = 'RRRRB'[i] as 'R' | 'B';
    const out = i === 0 ? ease(f, tOut, 20) : 0;
    return { c, o: (c === 'B' ? blue : 1) * (1 - (i === 0 ? ease(f, tOut + 14, 10) : 0)), glow: c === 'R' ? ease(f, tRed, 12) : 0, dy: -150 * out };
  };
  const mB = (i: number): MS => {
    const c = 'RRBBB'[i] as 'R' | 'B';
    const out = i === 0 ? ease(f, tOut, 20) : 0;
    return { c, o: (c === 'B' ? blue : 1) * (1 - (i === 0 ? ease(f, tOut + 14, 10) : 0)), glow: c === 'R' ? ease(f, tRed, 12) : 0, dy: -150 * out };
  };
  const tEnd = endV(scene, 4, -2);
  const badge = (x: number, n: string, t: number) => {
    const p = pop(f, t);
    return p > 0.01 ? (
      <g key={n} transform={`translate(${x} 330) scale(${p})`}>
        <circle r={44} fill={C.violet} />
        <text y={20} textAnchor="middle" fontSize={58} fontWeight={900} fill="#fff">{n}</text>
      </g>
    ) : null;
  };
  return (
    <Bg>
      <Sv>
        <Bag cx={ax} cy={cy} s={s} tint={TA} label="A" labelSize={60} marbles={[0, 1, 2, 3, 4].map(mA)} />
        <Bag cx={bx} cy={cy} s={s} tint={TB} label="B" labelSize={60} marbles={[0, 1, 2, 3, 4].map(mB)} />
        {badge(ax, '4', W(scene, 0, 'four in A'))}
        {badge(bx, '2', W(scene, 0, 'two in B'))}
      </Sv>
      <Chip x={110} y={175} start={-5} color={C.ink}>5 in each bag: all 10 equally likely</Chip>
      <TRow x={1000} y={240} start={W(scene, 1, "bag A's")} end={L(3)} label="bag A:" tex={'\\dfrac{4}{6}='} post={'\\dfrac{2}{3}'} postAt={W(scene, 1, 'two over three')} postColor={C.ink} />
      <TRow x={1000} y={440} start={W(scene, 1, "Bag B's")} end={L(3)} label="bag B:" tex="" post={'\\dfrac{1}{3}'} postAt={W(scene, 1, 'one over three')} postColor={C.ink} />
      <TRow x={1450} y={240} start={W(scene, 2, 'bag A has')} end={L(3)} label="next red:" tex="" post={'\\dfrac{3}{4}'} postAt={W(scene, 2, 'out of four')} postColor={C.ink} />
      <TRow x={1450} y={440} start={W(scene, 2, 'Bag B has')} end={L(3)} label="next red:" tex="" post={'\\dfrac{1}{4}'} postAt={W(scene, 2, 'one red left')} postColor={C.ink} />
      <TRow x={1000} y={230} start={at(scene, 3, 0.02)} end={L(4)} tex={'\\dfrac{2}{3}\\times\\dfrac{3}{4}='} post={'\\dfrac{1}{2}'} postAt={W(scene, 3, 'is one over two')} postColor={C.ink} />
      <TRow x={1000} y={440} start={W(scene, 3, 'One over three times')} end={L(4)} tex={'\\dfrac{1}{3}\\times\\dfrac{1}{4}='} post={'\\dfrac{1}{12}'} postAt={W(scene, 3, 'is one over twelve')} postColor={C.ink} />
      <TRow x={1000} y={230} start={at(scene, 4, 0.02)} tex={'\\dfrac{1}{2}='} post={'\\dfrac{6}{12}'} postAt={at(scene, 4, 0.04)} postColor={C.ink} />
      <TRow x={1000} y={440} start={at(scene, 4, 0.04)} tex={'\\dfrac{6}{12}+\\dfrac{1}{12}='} post={'\\dfrac{7}{12}'} postAt={tEnd} postColor={C.green} size={62} />
      <Badge x={1500} y={700} start={tEnd} tex={'\\dfrac{7}{12}'} />
      <Chime at={tEnd} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = W(scene, 1, 'update');
  const g = ease(f, t1, 18);
  const bar = (y: number, w: number, color: string, label: string, start: number) => {
    const p = ease(f, start, 18);
    return (
      <g key={label} opacity={Math.min(1, p * 3)}>
        <text x={1190} y={y + 46} fontSize={50} fontWeight={900} fill={color} textAnchor="end">{label}</text>
        <rect x={1220} y={y} width={w * p} height={64} rx={20} fill={color} />
      </g>
    );
  };
  return (
    <Bg>
      <Card x={100} y={190} w={900} start={at(scene, 0, 0.1)} style={{ fontSize: 58, fontWeight: 800 }}>chance of BOTH ÷ chance of the FIRST</Card>
      <Card x={100} y={470} w={900} start={at(scene, 1, 0.1)} style={{ fontSize: 58, fontWeight: 800 }}>1st result = a clue → update the bag</Card>
      <Sv>
        {bar(230, 300, TA, 'both', W(scene, 0, 'both'))}
        {bar(340, 560, TB, 'first', W(scene, 0, 'the first one'))}
        <G a={at(scene, 1, 0.05)}>
          <Marble x={1480} y={470} c="R" r={42} />
          <Arrow x1={1450} y1={520} x2={1340} y2={600} color={C.ink} />
          <Arrow x1={1510} y1={520} x2={1630} y2={600} color={C.ink} />
          <Bag cx={1300} cy={720} s={0.5 + 0.12 * g} tint={TA} marbles={mk('RRRB')} />
          <Bag cx={1680} cy={720} s={0.5 - 0.1 * g} tint={TB} marbles={mk('RBBB')} />
        </G>
      </Sv>
      <SignOff start={at(scene, 2, 0.1)} text="Happy marble hunting!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-games': S1G,
  'sol1-cross': S1X,
  sol2: S2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: two bags, a red marble floating above, a "?" between ----------
export const Thumb: React.FC = () => (
  <ThumbFrame
    chip="AMC 8 Practice"
    lines={[
      <span key="a">Which</span>,
      <span key="b" style={{ display: 'inline-flex', alignItems: 'center', gap: 16 }}>
        Bag?
        <svg width={80} height={80} viewBox="-40 -40 80 80">
          <Marble x={0} y={0} c="R" r={36} />
        </svg>
      </span>,
    ]}
  >
    <svg viewBox="0 0 680 640" style={{ width: '100%', height: '100%' }}>
      <Bag cx={170} cy={400} s={0.95} tint={TA} label="A" marbles={mk('RRRB')} />
      <Bag cx={510} cy={400} s={0.95} tint={TB} label="B" marbles={mk('RBBB')} />
      <circle cx={340} cy={420} r={52} fill={C.violet} />
      <text x={340} y={458} textAnchor="middle" fontSize={84} fontWeight={900} fill="#fff">?</text>
      <Marble x={340} y={110} c="R" r={62} />
    </svg>
  </ThumbFrame>
);
void BLUE;
void RED;
void GameCard;
void ChoiceRow;
void Chime;
