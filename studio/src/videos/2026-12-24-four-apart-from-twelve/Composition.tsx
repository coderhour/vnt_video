import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Confetti, Mark } from '../../lib/ui';
import { Arrow, Brace, NLine, RedX, Tile, WordSlot, cx, type St } from './nl';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqRev, GRN, OK, SLUG, Say, TICK, Tag, VIO, posAt, range } from './parts';
import WORDS from './words.json';

export { SLUG };

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
const endOf = (s: Scene, i: number, before = 14) => s.lines[i].from + s.lines[i].frames - before;

const CH = ['70', '126', '210', '330', '495'];
const TS = 96;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const Fade: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, a, 10) * (b === undefined ? 1 : 1 - ease(f, b, 10));
  return o < 0.01 ? null : <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
/** Dashed empty pick rings, centred on x = mid. */
const Rings: React.FC<{ n: number; y: number; start: number; mid?: number }> = ({ n, y, start, mid = 960 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((k) => (
        <div key={k} style={{ position: 'absolute', left: mid + (k - (n - 1) / 2) * 140 - 50, top: y + Math.sin((f + 12 * k) / 14) * 6, width: 100, height: 100, boxSizing: 'border-box', borderRadius: '50%', border: `6px dashed ${VIO}`, opacity: ease(f, start + 6 * k, 10) }} />
      ))}
    </>
  );
};

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number }> = ({ x, y, w, size, m1, m2 }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 700, lineHeight: 1.3, padding: '20px 34px' }}>
      How many ways can you choose <M on={m1}>4 of the numbers 1 to 12</M> so that <M on={m2}>no two chosen numbers are consecutive</M>?
    </Card>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const tBad = wf(scene, 0, 'no next');
  return (
    <Bg>
      <Say x={960} y={150} center start={0} size={84}>Pick 4 of 12</Say>
      <Rings n={4} y={290} start={4} />
      <NLine n={12} y={470} st={(i, f) => (f >= tBad && (i === 6 || i === 7) ? 'grey' : 'plain')} appear={(i) => 4 + i * 2} />
      <Brace x1={cx(6)} x2={cx(7)} y={470 + TS + 30} below label="next door!" color={ERR} start={tBad} />
      <RedX x={cx(6.5)} y={680} start={tBad + 6} size={70} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1680} size={52} m1={wf(scene, 0, 'four of')} m2={wf(scene, 1, 'no two')} />
    <NLine n={12} y={440} appear={(i) => 6 + i * 2} />
    <ChoiceRow x={390} y={650} items={CH} start={() => -10} pulse={(i) => wf(scene, 1, 'choices') + 6 * i} />
  </Bg>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const Y = 420;
  const tA = wf(scene, 0, 'one three');
  const tOk = wf(scene, 0, 'works');
  const tB = wf(scene, 0, 'one two');
  const tNo = wf(scene, 0, 'one two') + 24;
  const l1 = at(scene, 1, 0);
  const st = (i: number, f: number): St => {
    if (f >= tB && f < l1) return [1, 2, 6, 10].includes(i) ? 'pick' : 'plain';
    return f >= tA && [1, 3, 6, 10].includes(i) ? 'pick' : 'plain';
  };
  return (
    <Bg>
      <QCard x={60} y={140} w={1800} size={48} />
      <NLine n={12} y={Y} st={st} />
      <Fade a={tOk} b={tB}><Check x={760} y={600} start={tOk}><span style={{ fontSize: 56 }}>works</span></Check></Fade>
      <Brace x1={cx(1)} x2={cx(2)} y={Y + TS + 30} below label="next door" color={ERR} start={tNo} end={l1 + 45} />
      <RedX x={cx(1.5)} y={640} start={tNo + 6} end={l1 + 45} size={70} />
      <Eq x={520} y={610} center start={wf(scene, 1, 'ten six')} tex="\{10,\ 6,\ 3,\ 1\}" size={72} />
      <Say x={960} y={610} center start={wf(scene, 1, 'same')} size={80} color={VIO}>=</Say>
      <Eq x={1400} y={610} center start={wf(scene, 1, 'picking one')} tex="\{1,\ 3,\ 6,\ 10\}" size={72} />
      <Tag x={960} y={750} center start={wf(scene, 1, 'same') + 6}>same pick</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1180} size={50} />
    <ChoiceRow x={140} y={480} items={CH} size={52} start={() => -5} />
    <NLine n={12} y={680} size={84} pitch={100} x0={180} />
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </Bg>
);

// ---------- solution 1: the second number first ----------
/** Stair of dots: row = third number (5…10), dots = choices for the fourth (6…1). */
const Stair: React.FC<{ x: number; y: number; start: (k: number) => number; gone?: (k: number) => number | undefined }> = ({ x, y, start, gone }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(6).map((k) => {
        const g = gone?.(k);
        const o = ease(f, start(k), 10) * (g === undefined ? 1 : 1 - ease(f, g, 12));
        if (o < 0.01) return null;
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y + 60 * k, height: 56, display: 'flex', alignItems: 'center', gap: 12, opacity: o }}>
            <div style={{ width: 80, fontSize: 48, fontWeight: 900, color: VIO }}>{5 + k}</div>
            {range(6 - k).map((d) => <div key={d} style={{ width: 32, height: 32, borderRadius: '50%', background: GRN }} />)}
          </div>
        );
      })}
    </>
  );
};

const Second: SceneComponent = ({ scene }) => {
  const Y = 280;
  const l = range(7).map((i) => at(scene, i, 0));
  const t3 = wf(scene, 1, 'three');
  const t2 = wf(scene, 1, "can't be two");
  const t1 = wf(scene, 1, 'one');
  const tNb = wf(scene, 2, "can't be neighbors");
  const tPool = wf(scene, 2, 'five');
  const t5 = wf(scene, 3, 'five');
  const t7 = wf(scene, 3, 'seven');
  const st = (i: number, f: number): St => {
    if (i === 3 && f >= t3) return 'mid';
    if (i === 2 && f >= t2) return 'grey';
    if (i === 1 && f >= t1) return 'pick';
    if (i === 4 && f >= tNb) return 'grey';
    if (f >= t5 && f < l[4]) {
      if (i === 5) return 'mid';
      if (i === 6) return 'grey';
      if (i >= 7 && f >= t7) return 'pick';
    }
    if (i >= 5 && f >= tPool) return 'glow';
    return 'plain';
  };
  const slots = ['first', 'second', 'third', 'fourth'];
  const fills = [t1, wf(scene, 0, 'second'), t5, t7];
  const rowAt = (k: number) => {
    if (k === 0) return l[4];
    if (k === 1) return wf(scene, 4, 'six');
    const a = wf(scene, 4, 'step'), b = wf(scene, 4, 'one choice');
    return Math.round(a + ((b - a) * (k - 2)) / 3);
  };
  return (
    <Bg>
      {slots.map((t, k) => <WordSlot key={t} x={510 + 300 * k} y={160} w={260} text={t} start={4 + 6 * k} fill={fills[k]} />)}
      <NLine n={12} y={Y} st={st} />
      <Tag x={cx(1)} y={410} center color={GRN} start={wf(scene, 1, 'choice')} end={l[2]}>1 choice</Tag>
      <Say x={960} y={420} center start={tNb} end={t5} color={ERR} size={56}>third and fourth: from 5 to 12, not neighbors</Say>
      <Tag x={cx(9.5)} y={410} center color={GRN} start={wf(scene, 3, 'six')} end={l[4]} size={52}>6 choices</Tag>
      <Stair x={260} y={458} start={rowAt} />
      <Say x={260} y={392} start={l[4]} size={48} color={C.muted}>third</Say>
      <EqRev x={1300} y={540} center start={l[5]} revAt={wf(scene, 5, 'twenty one')} pre="6+5+4+3+2+1 =" post="21" size={72} postColor={OK} />
      <Tag x={1300} y={650} center color={OK} start={wf(scene, 5, 'pairs')} end={l[6]}>21 pairs</Tag>
      <Card x={950} y={670} w={700} start={wf(scene, 6, 'three')} style={{ fontSize: 56, fontWeight: 900, textAlign: 'center', padding: '16px 24px' }}>
        second <span style={{ color: VIO }}>3</span>: <span style={{ color: OK }}>1 × 21</span>
      </Card>
    </Bg>
  );
};

// ---------- table ----------
const ROWS = [[3, 1, 21], [4, 2, 15], [5, 3, 10], [6, 4, 6], [7, 5, 3], [8, 6, 1]];
const COL = { s: 200, f: 490, p: 870, w: 1190 };
const RY = (k: number) => 326 + 68 * k;
const Table: SceneComponent = ({ scene }) => {
  const l = range(7).map((i) => at(scene, i, 0));
  const t4 = wf(scene, 0, 'four');
  const tA = wf(scene, 0, 'one');
  const tB = wf(scene, 0, 'or two');
  const tGone = wf(scene, 1, 'gone');
  const t15 = wf(scene, 1, 'fifteen');
  const rowT = [0, wf(scene, 1, 'pairs'), wf(scene, 3, 'three times'), wf(scene, 3, 'four times'), wf(scene, 3, 'five times'), wf(scene, 3, 'six times')];
  const resT = ['twenty one', 'thirty', 'thirty', 'twenty four', 'fifteen', 'six'].map((w, k) => wf(scene, 5, w, k === 2 ? 1 : 0));
  const peel = (k: number) => (k === 0 ? tGone : k === 1 ? wf(scene, 2, 'lose') : rowT[k + 1]);
  const tStep = wf(scene, 2, 'step');
  const st = (i: number, ff: number): St => {
    if (ff < l[4]) {
      if (ff >= tStep) {
        // second = 5 on "step up", then 6, 7, 8 with their products
        const s = ff >= rowT[5] ? 8 : ff >= rowT[4] ? 7 : ff >= rowT[3] ? 6 : 5;
        return i === s ? 'mid' : i === s - 1 ? 'grey' : i < s - 1 ? 'pick' : 'plain';
      }
      if (ff >= t4) {
        if (i === 4) return 'mid';
        if (i === 3) return 'grey';
        if ((i === 1 && ff >= tA) || (i === 2 && ff >= tB)) return 'pick';
        return 'plain';
      }
      return i === 3 ? 'mid' : i === 1 ? 'pick' : 'plain';
    }
    if (ff < l[5]) {
      if (i === 8) return 'mid';
      if (i === 9 || i === 11) return 'grey';
      if ((i === 10 && ff >= wf(scene, 4, 'ten')) || (i === 12 && ff >= wf(scene, 4, 'twelve'))) return 'pick';
    }
    return 'plain';
  };
  const t6 = l[6];
  return (
    <Bg>
      <NLine n={12} y={132} size={90} st={st} />
      {([['second', COL.s], ['first', COL.f], ['pairs', COL.p], ['ways', COL.w]] as const).map(([t, x]) => (
        <Say key={t} x={x} y={250} center start={t === 'ways' ? l[5] : 0} size={48} color={C.muted}>{t}</Say>
      ))}
      {ROWS.map(([s, a, p], k) => (
        <div key={s}>
          <Eq x={COL.s} y={RY(k)} center start={k === 0 ? -10 : rowT[k]} tex={String(s)} color={VIO} />
          <Eq x={COL.f} y={RY(k)} center start={k === 0 ? -10 : rowT[k]} tex={String(a)} color={OK} />
          <Eq x={(COL.f + COL.p) / 2} y={RY(k)} center start={k === 0 ? -10 : rowT[k]} tex="\times" color={C.muted} />
          <Eq x={COL.p} y={RY(k)} center start={k === 0 ? -10 : rowT[k]} tex={String(p)} />
          <Eq x={COL.w} y={RY(k)} center start={resT[k]} tex={String(a * p)} color={OK} />
        </div>
      ))}
      <Tag x={960} y={746} center color={GRN} start={tB} end={l[1]}>2 choices</Tag>
      <Fade a={0} b={l[4]}>
        <Say x={1520} y={270} start={0} size={48} color={C.muted}>third</Say>
        <Stair x={1520} y={326} start={() => -10} gone={(k) => (k < 5 ? peel(k) : undefined)} />
      </Fade>
      <EqRev x={960} y={746} center start={wf(scene, 1, 'twenty one')} revAt={t15} end={l[2]} pre="21 - 6 =" post="15" size={64} />
      <Tag x={420} y={746} center start={wf(scene, 2, 'gains')} end={l[3]}>first: +1</Tag>
      <Tag x={1150} y={746} center color={ERR} start={wf(scene, 2, 'lose')} end={l[3]}>pairs: lose the longest row</Tag>
      <Tag x={960} y={746} center start={wf(scene, 4, 'ten')} end={l[5]}>second 8: third and fourth are 10 and 12</Tag>
      <Eq x={300} y={746} start={wf(scene, 5, 'add')} end={t6} tex="21+30+30+24+15+6 = \,?" size={64} />
      <Eq x={300} y={746} start={t6} tex="21+30+30+24+15+6 = 126" size={64} color={OK} />
      <Confetti x={1620} y={520} start={t6 + 2} seed={7} />
      <Badge x={1600} y={500} start={t6 + 2} text="B · 126" />
      <Chime at={endOf(scene, 6)} />
    </Bg>
  );
};

// ---------- squeeze ----------
const TOP = 320;
const BOT = 630;
const PICKS = [1, 3, 6, 10];
const LOW = [1, 2, 4, 7];
const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = range(5).map((i) => at(scene, i, 0));
  const tP = [wf(scene, 0, 'one'), wf(scene, 0, 'three'), wf(scene, 0, 'six'), wf(scene, 0, 'ten')];
  const tFly = wf(scene, 2, 'becomes');
  const t12 = wf(scene, 4, 'twelve');
  const t9 = wf(scene, 4, 'nine');
  const topSt = (i: number, ff: number): St => {
    const k = PICKS.indexOf(i);
    if (k >= 0 && ff >= tP[k]) return ff >= tFly ? 'glow' : 'pick';
    if (i === 12 && ff >= t12) return 'mid';
    return 'plain';
  };
  const botSt = (i: number, ff: number): St => (i === 9 && ff >= t9 ? 'mid' : 'plain');
  const ay = TOP + TS;
  return (
    <Bg>
      <NLine n={12} y={TOP} st={topSt} />
      {range(12).map((i) => (
        <Tile key={i} n={i + 1} x={cx(i + 1)} y={BOT} st={botSt(i + 1, f)} o={ease(f, l[2] + 2 * i, 10) * (i + 1 >= 10 ? 1 - ease(f, t9, 14) : 1)} />
      ))}
      <Say x={cx(1)} y={ay + 16} center start={wf(scene, 1, 'first')} end={l[3]} size={48} color={VIO}>−0</Say>
      <Arrow x1={cx(3)} y1={ay + 66} x2={cx(2)} y2={ay + 66} start={wf(scene, 1, 'one off')} end={l[3]} label="−1" lx={cx(3) + 70} ly={ay + 66} />
      <Arrow x1={cx(6)} y1={ay + 120} x2={cx(4)} y2={ay + 120} start={wf(scene, 1, 'two off')} end={l[3]} label="−2" lx={cx(6) + 70} ly={ay + 120} />
      <Arrow x1={cx(10)} y1={ay + 174} x2={cx(7)} y2={ay + 174} start={wf(scene, 1, 'three off')} end={l[3]} label="−3" lx={cx(10) + 70} ly={ay + 174} />
      {PICKS.map((a, k) => {
        const t = tFly + 14 * k;
        const p = posAt(f, [[t, cx(a), TOP], [t + 26, cx(LOW[k]), BOT]]);
        return <Tile key={a} n={LOW[k]} x={p.x} y={p.y} st="pick" o={f >= t ? 1 : 0} />;
      })}
      <Say x={960} y={750} center start={wf(scene, 2, 'now')} end={l[3]} size={52} color={VIO}>neighbors are allowed!</Say>
      {/* every gap shrinks by 1 */}
      <Brace x1={cx(1)} x2={cx(3)} y={TOP - 24} label="gap 2" color={VIO} start={wf(scene, 3, 'gap')} end={l[4]} />
      <Brace x1={cx(1)} x2={cx(2)} y={BOT + TS + 26} below label="gap 1" color={VIO} start={wf(scene, 3, 'leaves')} end={l[4]} />
      <Eq x={960} y={470} center start={wf(scene, 3, 'shrinks')} end={l[4]} tex="\text{gap: } 2 - 1 = 1" size={72} />
      {/* the biggest */}
      <Say x={cx(12)} y={235} center start={t12} size={48}>at most 12</Say>
      <EqRev x={960} y={470} center start={wf(scene, 4, 'after')} revAt={t9} pre="12 - 3 =" post="9" size={80} />
      <Say x={cx(9)} y={BOT + TS + 20} center start={t9} size={48}>at most 9</Say>
    </Bg>
  );
};

// ---------- back ----------
const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = range(6).map((i) => at(scene, i, 0));
  const tTop = wf(scene, 0, 'becomes');
  const tAr = ['zero', 'one', 'two', 'three'].map((w) => wf(scene, 0, w));
  const tPick = wf(scene, 2, 'nine');
  const tSl = [tPick, wf(scene, 2, 'eight'), wf(scene, 2, 'seven'), wf(scene, 2, 'six')];
  const r = wf(scene, 4, 'one hundred');
  const botPick = [1, 2, 3, 9], topPick = [1, 3, 5, 12];
  return (
    <Bg>
      <Fade a={0} b={l[1]}>
        <NLine n={12} y={TOP} st={(i, ff) => (topPick.includes(i) && ff >= tTop ? 'pick' : 'plain')} />
        {botPick.map((a, k) => {
          const b = topPick[k];
          return <Arrow key={a} x1={cx(a)} y1={BOT - 10} x2={cx(b)} y2={TOP + TS + 10} start={tAr[k]} label={`+${k}`} lx={(cx(a) + cx(b)) / 2 + (k === 0 ? -50 : 60)} ly={(BOT + TOP + TS) / 2 + 20} />;
        })}
      </Fade>
      <Fade a={0} b={l[2]}>
        <NLine n={9} y={BOT} st={(i) => (botPick.includes(i) ? 'pick' : 'plain')} />
      </Fade>
      <Card x={360} y={260} w={1200} start={wf(scene, 1, 'any')} end={l[2]} style={{ fontSize: 58, fontWeight: 900, textAlign: 'center', padding: '22px 30px' }}>
        any 4 different numbers, 1 to 9
      </Card>
      <Fade a={l[2]} b={l[5]}>
        <Tag x={120} y={150} start={l[2]}>picks from 1 to 9</Tag>
        {['1st', '2nd', '3rd', '4th'].map((t, k) => (
          <div key={t}>
            <Say x={660 + 200 * k} y={150} center start={l[2]} size={48} color={C.muted}>{t}</Say>
            <Card x={580 + 200 * k} y={220} w={160} start={l[2] + 4 * k} style={{ height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, padding: 0 }}>
              <span style={{ color: VIO, opacity: ease(f, tSl[k], 8) }}>{9 - k}</span>
            </Card>
          </div>
        ))}
        <EqRev x={960} y={375} center start={tPick} revAt={wf(scene, 2, 'three thousand')} pre="9 \times 8 \times 7 \times 6 =" post="3024" size={76} />
        <EqRev x={960} y={490} center start={l[3]} revAt={wf(scene, 3, "that's twenty four") } pre="4 \times 3 \times 2 \times 1 =" post="24" size={76} />
        <Say x={1420} y={510} start={wf(scene, 3, 'orders')} size={48} color={VIO}>orders</Say>
        <EqRev x={860} y={640} center start={l[4]} revAt={r} pre="\dfrac{3024}{24} =" post="126" size={80} postColor={OK} />
        <Fade a={r + 6}><Check x={1260} y={705} start={r + 6}><span style={{ fontSize: 52 }}>126 again</span></Check></Fade>
        <Chime at={endOf(scene, 4)} />
      </Fade>
      <Card x={260} y={330} w={1400} start={l[5] + 4} style={{ textAlign: 'center', fontSize: 60, fontWeight: 800, lineHeight: 1.35, padding: '30px 40px' }}>
        Use the squeeze when the range is huge, or you pick more than 3 numbers
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
/** Choices A, C, D: the biggest number drops by the wrong amount. */
const Drop: React.FC<{ to: number; off: number; value: string; tOff: number; tTo: number; tVal: number }> = ({ to, off, value, tOff, tTo, tVal }) => {
  const Y = 390;
  return (
    <>
      <NLine n={12} y={Y} st={(i, f) => (f >= tTo && i > to ? 'grey' : f >= tTo && i === to ? 'mid' : i === 12 ? 'glow' : 'plain')} />
      <Arrow x1={cx(12)} y1={Y - 50} x2={cx(to)} y2={Y - 50} color={ERR} start={tOff} label={`−${off}`} lx={(cx(12) + cx(to)) / 2} ly={Y - 100} />
      <RedX x={(cx(12) + cx(to)) / 2 + 80} y={Y - 128} start={tTo + 10} />
      <Eq x={960} y={525} center start={tTo} tex={`12 - ${off} = ${to}`} size={80} />
      <Eq x={960} y={655} center start={tVal} tex={String.raw`\text{any 4 of 1 to ${to}: } \dfrac{${range(4).map((k) => to - k).join(' \\times ')}}{24} = ${value}`} size={64} color={ERR} />
    </>
  );
};
const Traps: SceneComponent = ({ scene }) => {
  const l = range(5).map((i) => at(scene, i, 0));
  const Y = 390;
  const tG = wf(scene, 3, 'three gaps');
  const tOff = wf(scene, 3, 'take off');
  return (
    <Bg>
      <ChoiceChip x={110} y={150} letter="A" value="70" start={0} end={l[1]} />
      <ChoiceChip x={110} y={150} letter="C" value="210" start={l[1]} end={l[2]} />
      <ChoiceChip x={110} y={150} letter="D" value="330" start={l[2]} end={l[3]} />
      <ChoiceChip x={110} y={150} letter="E" value="495" start={l[4]} />
      <Fade a={0} b={l[1]}><Drop to={8} off={4} value="70" tOff={wf(scene, 0, 'four off')} tTo={wf(scene, 0, 'biggest')} tVal={wf(scene, 0, 'biggest') + 10} /></Fade>
      <Fade a={l[1]} b={l[2]}><Drop to={10} off={2} value="210" tOff={wf(scene, 1, 'two off')} tTo={wf(scene, 1, 'ten')} tVal={wf(scene, 1, 'ten') + 10} /></Fade>
      <Fade a={l[2]} b={l[3]}><Drop to={11} off={1} value="330" tOff={wf(scene, 2, 'one off')} tTo={wf(scene, 2, 'one off') + 10} tVal={wf(scene, 2, 'one off') + 20} /></Fade>
      <Fade a={l[3]} b={l[4]}>
        <NLine n={12} y={Y} st={(i) => (PICKS.includes(i) ? 'pick' : 'plain')} />
        {[0, 1, 2].map((k) => <Brace key={k} x1={cx(PICKS[k])} x2={cx(PICKS[k + 1])} y={Y - 24} label={String(k + 1)} start={tG + 8 * k} size={60} />)}
        <Say x={960} y={560} center start={tG} size={56} color={VIO}>4 numbers, 3 gaps</Say>
        <Eq x={960} y={680} center start={tOff} tex="12 - 3 = 9" size={96} color={OK} />
      </Fade>
      <Fade a={l[4]}>
        <NLine n={12} y={Y} st={(i, f) => (f >= wf(scene, 4, 'any four') && [1, 2, 6, 10].includes(i) ? 'pick' : 'plain')} />
        <Brace x1={cx(1)} x2={cx(2)} y={Y + TS + 30} below label="neighbors" color={ERR} start={wf(scene, 4, 'any four') + 10} />
        <Say x={960} y={250} center start={wf(scene, 4, 'forgets')} size={60} color={ERR}>no gap rule</Say>
        <Eq x={960} y={655} center start={wf(scene, 4, 'any four')} tex={String.raw`\text{any 4 of 12: } \dfrac{12 \times 11 \times 10 \times 9}{24} = 495`} size={64} color={ERR} />
      </Fade>
    </Bg>
  );
};

// ---------- variant ----------
const X13 = 288;
const Variant: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={610} y={145} w={700} start={4} color={GRN} style={{ textAlign: 'center', fontSize: 56, fontWeight: 900, padding: '10px 30px' }}>Your turn!</Card>
    <Rings n={6} y={300} start={wf(scene, 0, 'six')} />
    <NLine n={13} y={470} x0={X13} />
    <Say x={960} y={620} center start={wf(scene, 0, 'choose')} size={60} color={VIO}>choose 6 of 1 to 13</Say>
    <Tag x={960} y={730} center color={ERR} start={wf(scene, 1, 'no two')} size={52}>no two consecutive</Tag>
  </Bg>
);
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1200} start={-10} style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.3, padding: '22px 36px' }}>
      Choose 6 of the numbers 1 to 13 so that no two chosen numbers are consecutive. How many ways?
    </Card>
    <Rings n={6} y={480} start={-30} mid={150 + 6 * 96} />
    <NLine n={13} y={680} size={84} pitch={96} x0={150} />
    <Countdown scene={scene} seconds={5} x={1600} y={480} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const SIX = [1, 3, 5, 8, 10, 13];
const VA: SceneComponent = ({ scene }) => {
  const l = range(5).map((i) => at(scene, i, 0));
  const tG = wf(scene, 0, 'five gaps');
  const t8 = wf(scene, 1, 'eight');
  const tKeep = wf(scene, 2, 'six');
  const tOut = wf(scene, 2, 'two');
  const r = l[4];
  return (
    <Bg>
      <Fade a={0} b={l[1]}>
        <Tag x={120} y={150} start={4}>squeeze again</Tag>
        <NLine n={13} y={420} x0={X13} st={(i) => (SIX.includes(i) ? 'pick' : 'plain')} />
        {range(5).map((k) => <Brace key={k} x1={cx(SIX[k], 112, X13)} x2={cx(SIX[k + 1], 112, X13)} y={396} label={String(k + 1)} start={tG + 6 * k} />)}
        <Say x={960} y={600} center start={wf(scene, 0, 'drops')} size={96} color={VIO}>−5</Say>
      </Fade>
      <Fade a={l[1]} b={l[3]}>
        <EqRev x={960} y={230} center start={l[1]} revAt={t8} end={l[2]} pre="13 - 5 =" post="8" size={96} />
        <NLine n={8} y={440} x0={cx(1, 112, 568)} appear={(i) => t8 + 3 * i} st={(i, f) => (f >= tOut && (i === 3 || i === 6) ? 'grey' : f >= tKeep && i !== 3 && i !== 6 ? 'pick' : 'plain')} />
        <Say x={960} y={600} center start={wf(scene, 1, 'any six')} end={l[2]} size={56} color={VIO}>any 6 different numbers, 1 to 8</Say>
        <Say x={960} y={260} center start={tKeep} size={64} color={OK}>keep 6</Say>
        <Say x={960} y={600} center start={tOut} size={64} color={ERR}>= leave out 2</Say>
      </Fade>
      <Fade a={l[3]}>
        <EqRev x={960} y={200} center start={l[3]} revAt={wf(scene, 3, 'fifty six')} pre="8 \times 7 =" post="56" size={96} />
        <Say x={960} y={350} center start={wf(scene, 3, 'two orders')} size={56} color={VIO}>each pair counted twice</Say>
        <Eq x={668} y={470} start={wf(scene, 3, 'half')} end={r} tex="56 \div 2 = \,?" size={96} />
        <Eq x={668} y={470} start={r} tex="56 \div 2 = 28" size={96} color={OK} />
      </Fade>
      <Confetti x={960} y={700} start={r + 2} seed={11} />
      <Badge x={960} y={730} start={r + 2} text="28" />
      <Chime at={endOf(scene, 4)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'take off');
  return (
    <Bg>
      <Card x={160} y={145} w={1600} start={at(scene, 0, 0.05)} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
        No neighbors? Take off 0, 1, 2, and so on
      </Card>
      {[1, 3, 6].map((n, k) => <Tile key={n} n={n} x={440 + k * 130} y={440} size={100} st="pick" o={ease(f, 20 + 6 * k, 8)} />)}
      {[0, 1, 2].map((k) => <Say key={k} x={440 + k * 130} y={560} center start={t0 + 10 * k} size={52} color={VIO}>{`−${k}`}</Say>)}
      <Say x={960} y={440} center start={t0 + 30} size={100} color={VIO}>→</Say>
      {[1, 2, 4].map((n, k) => <Tile key={n} n={n} x={1220 + k * 130} y={440} size={100} st="pick" o={ease(f, t0 + 36 + 6 * k, 8)} />)}
      <Card x={160} y={660} w={1600} start={wf(scene, 1, 'plain')} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center', padding: '22px 40px' }}>
        Plain picks from a smaller range: no gap rule
      </Card>
      <SignOff start={at(scene, 2, 0.1)} text="Go squeeze some gaps!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  second: Second,
  table: Table,
  squeeze: Squeeze,
  back: Back,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: 1…12 with four picks that never touch ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">No</span>, <span key="b">Touching</span>, <span key="c" style={{ color: ERR }}>Allowed!</span>]}>
    <svg viewBox="0 0 640 500" style={{ width: '100%', height: '100%' }}>
      {range(12).map((k) => {
        const i = k + 1, x = (k % 4) * 160 + 14, y = Math.floor(k / 4) * 160 + 24;
        const on = [1, 3, 8, 10].includes(i); // no two touch in the 4-column grid either
        return (
          <g key={i}>
            <rect x={x} y={y} width={132} height={132} rx={26} fill={on ? GRN : '#fff'} stroke={on ? GRN : '#c4cad6'} strokeWidth={6} />
            <text x={x + 66} y={y + 91} textAnchor="middle" fontSize={72} fontWeight={900} fill={on ? '#fff' : C.ink}>{i}</text>
          </g>
        );
      })}
    </svg>
  </ThumbFrame>
);
