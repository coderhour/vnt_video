import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Confetti, Mark } from '../../lib/ui';
import { Arrow, Brace, NLine, RedX, Ring, type St, Tile, WordSlot, cx } from './nl';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqRev, GRN, OK, SLUG, Say, TICK, Tag, VIO, posAt, range } from './parts';
import WORDS from './words.json';

export { SLUG };

// ---------- timing: every reveal sits on a spoken word (words.json) ----------
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
/** Scene frame where the nth `phrase` of line i starts. Throws when it isn't there. */
const wf = (s: Scene, i: number, phrase: string, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t) && seen++ === nth) return s.lines[i].from + ws[k][1];
  }
  throw new Error(`phrase "${phrase}" (${nth}) not in line ${i} of ${s.id}`);
};
const lf = (s: Scene, i: number) => s.lines[i].from;
/** Just after the last spoken word of line i (chimes). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(lf(s, i) + s.lines[i].frames - 4, lf(s, i) + ws[ws.length - 1][1] + 14);
};

/** Equation whose pieces fade in one by one, each at its own frame; the layout never shifts. */
const Parts: React.FC<{ x: number; y: number; parts: [string, number, string?][]; size?: number; end?: number }> = ({ x, y, parts, size = 72, end }) => {
  const f = useCurrentFrame();
  const out = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (out < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: size * 0.26, whiteSpace: 'nowrap', opacity: out }}>
      {parts.map(([tex, t, color], k) => <div key={k} style={{ opacity: ease(f, t, 8) }}><Tex tex={tex} size={size} color={color ?? C.ink} /></div>)}
    </div>
  );
};

const CH = ['48', '56', '64', '84', '120'];
const TS = 116; // tile size
const TOP = 330; // upper line in the two-line scenes
const BOT = 590; // lower line

const QCard: React.FC<{ x: number; y: number; w: number; size?: number; m1?: number; m2?: number }> = ({ x, y, w, size = 48, m1, m2 }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <Card x={x} y={y} w={w} start={-20} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
      How many ways can you choose <M on={m1}>3 different numbers from 1 to 10</M> so that no two of the chosen numbers are <M on={m2}>consecutive</M>, like 4 and 5? The order does not matter.
    </Card>
  );
};

/** Red bar under two next-door tiles, with a cross. */
const Clash: React.FC<{ a: number; y: number; start: number; end?: number }> = ({ a, y, start, end }) => (
  <>
    <Brace x1={cx(a)} x2={cx(a + 1)} y={y + TS + 30} below label="" color={ERR} start={start} end={end} />
    <RedX x={cx(a + 0.5)} y={y + TS + 46} start={start + 6} end={end} />
  </>
);

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const t4 = wf(scene, 0, 'four'), t5 = wf(scene, 0, 'five'), tn = wf(scene, 0, 'neighbors'), th = wf(scene, 0, 'how many');
  return (
    <AbsoluteFill>
      {range(3).map((k) => <Ring key={k} x={760 + 200 * k} y={220} start={th + 6 * k} size={130} />)}
      <NLine n={10} y={440} st={(i, f) => ((i === 4 && f >= t4) || (i === 5 && f >= t5) ? 'bad' : 'plain')} appear={(i) => i - 8} />
      <Clash a={4} y={440} start={t5 + 6} />
      <Say x={960} y={690} center start={tn} size={64} color={ERR}>no neighbors</Say>
    </AbsoluteFill>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const t = wf(scene, 2, 'four and five');
  return (
    <AbsoluteFill>
      <QCard x={90} y={150} w={1740} size={52} m1={wf(scene, 1, 'three different')} m2={wf(scene, 2, 'consecutive')} />
      <NLine n={10} y={450} st={(i, f) => (f >= t && (i === 4 || i === 5) ? 'bad' : 'plain')} />
      <Clash a={4} y={450} start={t + 10} />
      <ChoiceRow x={960} y={710} items={CH} size={60} start={() => -20} pulse={(i) => wf(scene, 2, 'choices') - 10 + 8 * i} />
    </AbsoluteFill>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const Y = 420;
  const a = [wf(scene, 0, 'one'), wf(scene, 0, 'five'), wf(scene, 0, 'nine')];
  const b = wf(scene, 0, 'nine', 1);
  const l1 = lf(scene, 1);
  const g = [wf(scene, 1, 'one'), wf(scene, 1, 'four'), wf(scene, 1, 'seven')];
  const h = [wf(scene, 1, 'one', 1), wf(scene, 1, 'two'), wf(scene, 1, 'six')];
  const tb = wf(scene, 1, 'one and two');
  const st = (i: number, f: number): St => {
    if (f >= h[0]) {
      const k = [1, 2, 6].indexOf(i);
      return k < 0 || f < h[k] ? 'plain' : f >= tb && k < 2 ? 'bad' : 'pick';
    }
    const k = (f >= l1 ? [1, 4, 7] : [1, 5, 9]).indexOf(i);
    return k >= 0 && f >= (f >= l1 ? g : a)[k] ? 'pick' : 'plain';
  };
  return (
    <AbsoluteFill>
      <QCard x={80} y={140} w={1760} />
      <NLine n={10} y={Y} st={st} />
      <Eq x={560} y={590} center start={a[2]} end={l1} tex="\{1,\ 5,\ 9\}" size={68} />
      <Say x={960} y={600} center start={wf(scene, 0, 'same')} end={l1} size={52} color={VIO}>same pick as</Say>
      <Eq x={1360} y={590} center start={b} end={l1} tex="\{9,\ 5,\ 1\}" size={68} />
      <Tag x={960} y={590} center color={GRN} start={wf(scene, 1, 'works')} end={h[0]} size={52}>✓ works</Tag>
      <Clash a={1} y={Y} start={tb} />
      <Tag x={cx(2) + 60} y={590} color={ERR} start={wf(scene, 1, 'next-door')} size={48}>next-door neighbors</Tag>
      <ChoiceRow x={960} y={722} items={CH} size={52} start={() => -20} />
    </AbsoluteFill>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <QCard x={100} y={150} w={1100} />
    <NLine n={10} y={530} size={92} pitch={110} x0={155} />
    <ChoiceRow x={650} y={710} items={CH} size={48} start={() => -20} gap={16} />
    <Countdown scene={scene} seconds={5} x={1540} y={560} tick={TICK} />
  </AbsoluteFill>
);

// ---------- middle ----------
const Middle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 360, LB = Y + TS + 18;
  const t5 = wf(scene, 1, 'five'), t4 = wf(scene, 1, "can't be four"), tm = wf(scene, 1, 'three');
  const sm = ['one two', 'two or', 'three'].map((p) => wf(scene, 2, p));
  const t6 = wf(scene, 3, 'six'), t7 = wf(scene, 3, 'seven');
  const st = (i: number, ff: number): St => {
    if (i === 5) return ff >= t5 ? 'mid' : 'plain';
    if (i === 4) return ff >= t4 ? 'grey' : 'plain';
    if (i === 6) return ff >= t6 ? 'grey' : 'plain';
    if (i <= 3) return ff >= sm[i - 1] || (i === 3 && ff >= tm) ? 'glow' : 'plain';
    return ff >= t7 + 6 * (i - 7) ? 'glow' : 'plain';
  };
  const l4 = lf(scene, 4), t12 = wf(scene, 4, 'three');
  return (
    <AbsoluteFill>
      <Tag x={120} y={150} start={wf(scene, 0, 'choose')} size={48}>pick the middle first</Tag>
      <WordSlot x={cx(2)} y={260} text="small" start={wf(scene, 0, 'small')} fill={wf(scene, 2, 'small')} />
      <WordSlot x={cx(5)} y={260} text="middle" start={wf(scene, 0, 'middle')} fill={t5} />
      <WordSlot x={cx(8.5)} y={260} text="big" start={wf(scene, 0, 'big')} fill={wf(scene, 3, 'big')} />
      <NLine n={10} y={Y} st={st} />
      <Say x={cx(4)} y={LB} center start={t4} size={48} color={ERR}>too close</Say>
      <Say x={cx(6)} y={LB} center start={t6} size={48} color={ERR}>too close</Say>
      <Tag x={cx(2)} y={LB} center color={GRN} start={wf(scene, 2, 'three choices')}>3 choices</Tag>
      <Tag x={cx(8.5)} y={LB} center color={GRN} start={wf(scene, 3, 'four choices')}>4 choices</Tag>
      {/* the 12 trios: one row per small number, one column per big number */}
      {range(12).map((k) => {
        const r = Math.floor(k / 4), c = k % 4;
        const o = ease(f, l4 + 6 + 9 * k, 8);
        return (
          <div key={k} style={{ position: 'absolute', left: 150 + c * 225, top: 610 + r * 80, width: 205, height: 68, borderRadius: 18, background: C.card, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontSize: 48, fontWeight: 900, opacity: o }}>
            <span style={{ color: OK }}>{r + 1}</span><span style={{ color: VIO }}>5</span><span style={{ color: OK }}>{c + 7}</span>
          </div>
        );
      })}
      <EqRev x={1430} y={620} center start={t12} revAt={wf(scene, 4, 'twelve')} pre="3 \times 4 =" post="12" size={84} />
      <Tag x={1430} y={750} center start={wf(scene, 4, 'with five')} color={OK}>middle 5: 12 trios</Tag>
    </AbsoluteFill>
  );
};

// ---------- table ----------
const ROWS = range(6).map((k) => ({ m: 3 + k, small: k + 1, big: 6 - k, prod: (k + 1) * (6 - k) }));
const COLX = { m: 200, s: 430, b: 610, p: 850, r: 1100 }; // column centres
const RY = (k: number) => 370 + 76 * k;
/** Tiles for middle m: small and big choices glow, next-door tiles go grey. */
const midSt = (i: number, m: number): St => (i === m ? 'mid' : Math.abs(i - m) === 1 ? 'grey' : 'glow');
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l3, l5] = [1, 2, 3, 5].map((i) => lf(scene, i));
  const t3 = wf(scene, 0, 'three'), tb = wf(scene, 0, 'one below'), tup = wf(scene, 0, 'up to'), tab = wf(scene, 0, 'ten above');
  const r3 = wf(scene, 1, 'three'), s1 = wf(scene, 1, 'one small'), b6 = wf(scene, 1, 'six big'), t510 = wf(scene, 1, 'five'), p16 = wf(scene, 1, 'one times');
  const step = wf(scene, 2, 'up');
  const second = wf(scene, 3, 'two times'), last = wf(scene, 3, 'six times');
  const tRow = (k: number) => (k === 0 ? r3 : Math.round(second + ((last - second) * (k - 1)) / 4));
  const tRes = [wf(scene, 4, 'six'), wf(scene, 4, 'ten'), wf(scene, 4, 'twelve'), wf(scene, 4, 'twelve', 1), wf(scene, 4, 'ten', 1), wf(scene, 4, 'six', 1)];
  const st = (i: number, ff: number): St => {
    if (ff < t3) return 'plain';
    if (ff < l1) {
      const m = ff < tup ? 3 : Math.min(8, 4 + Math.floor((ff - tup) / 4));
      if (i === m) return 'mid';
      if (m === 3 && i === 1 && ff >= tb) return 'glow';
      return m === 8 && i === 10 && ff >= tab ? 'glow' : 'plain';
    }
    if (ff < l2) {
      if (i === 3) return 'mid';
      if (i === 1) return ff >= s1 ? 'glow' : 'plain';
      if (i === 2 || i === 4) return ff >= s1 ? 'grey' : 'plain';
      return ff >= t510 + 3 * (i - 5) ? 'glow' : 'plain';
    }
    if (ff < l3 + 6) return midSt(i, ff < step ? 3 : 4);
    if (ff < lf(scene, 4)) return midSt(i, 3 + Math.max(0, ...range(6).filter((k) => ff >= tRow(k))));
    return 'plain';
  };
  const hdr = (x: number, t: string) => <Say x={x} y={296} center start={r3 - 4} size={48} color={C.muted}>{t}</Say>;
  const half = wf(scene, 4, 'each half'), t28 = wf(scene, 4, 'twenty-eight'), dbl = wf(scene, 4, 'double');
  const bx = COLX.r + 60;
  return (
    <AbsoluteFill>
      <NLine n={10} y={150} st={st} />
      <Say x={960} y={310} center start={wf(scene, 0, 'eight')} end={l1 - 8} size={56} color={VIO}>middle: 3 to 8</Say>
      {hdr(COLX.m, 'middle')}
      {hdr(COLX.s, '# small')}
      {hdr(COLX.b, '# big')}
      {hdr(COLX.r, 'trios')}
      {ROWS.map((r, k) => (
        <div key={k}>
          <Eq x={COLX.m} y={RY(k)} center start={tRow(k)} tex={String(r.m)} color={VIO} />
          <Eq x={COLX.s} y={RY(k)} center start={k ? tRow(k) : s1} tex={String(r.small)} color={OK} />
          <Eq x={COLX.b} y={RY(k)} center start={k ? tRow(k) : b6} tex={String(r.big)} color={OK} />
          <Eq x={COLX.p} y={RY(k)} center start={k ? tRow(k) : p16} tex={`${r.small}\\times${r.big}`} />
          <Eq x={COLX.r} y={RY(k)} center start={tRes[k]} tex={String(r.prod)} />
        </div>
      ))}
      {/* each step up */}
      <Say x={1300} y={400} start={step} end={lf(scene, 4)} size={56} color={VIO}>middle: one step up</Say>
      <Tag x={1300} y={500} color={OK} start={wf(scene, 2, 'gains')} end={lf(scene, 4)} size={52}>small: +1</Tag>
      <Tag x={1300} y={600} color={ERR} start={wf(scene, 2, 'loses')} end={lf(scene, 4)} size={52}>big: −1</Tag>
      {/* the two halves */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, half, 10) }}>
        {[0, 3].map((k) => <path key={k} d={`M ${bx} ${RY(k) + 10} H ${bx + 22} V ${RY(k + 2) + 64} H ${bx}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />)}
      </svg>
      {[1, 4].map((k) => <Eq key={k} x={bx + 44} y={RY(k) - 4} start={t28} tex="28" size={64} color={VIO} />)}
      <Eq x={1620} y={290} center start={dbl} end={l5 - 6} tex="28 + 28 =\ \ ?" size={76} />
      <Eq x={1620} y={290} center start={l5 - 2} tex="28 + 28 = 56" size={76} />
      <Confetti x={1620} y={590} start={wf(scene, 5, 'choice')} seed={7} />
      <Badge x={1620} y={590} start={wf(scene, 5, 'choice')} text="B · 56" />
      <Chime at={lineEnd(scene, 5)} />
    </AbsoluteFill>
  );
};

// ---------- squeeze ----------
const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ay = TOP + TS;
  const pickT = wf(scene, 0, 'one three six');
  const drop = ['one two', 'two', 'four'].map((p) => wf(scene, 2, p));
  const l5 = lf(scene, 5);
  const t10 = wf(scene, 4, 'ten'), t8 = wf(scene, 4, 'eight');
  const topSt = (i: number, ff: number): St => {
    if (i === 10) return ff >= t10 ? 'glow' : 'plain';
    const k = [1, 3, 6].indexOf(i);
    return k < 0 || ff < pickT ? 'plain' : ff >= drop[k] ? 'glow' : 'pick';
  };
  const SETS = [[1, 2, 3], [4, 5, 8], [2, 6, 7]];
  const setT = [wf(scene, 5, 'every trio'), wf(scene, 5, 'becomes'), wf(scene, 5, 'numbers')];
  const botSt = (i: number, ff: number): St => {
    if (ff >= setT[0]) return SETS[ff >= setT[2] ? 2 : ff >= setT[1] ? 1 : 0].includes(i) ? 'pick' : 'plain';
    return i === 8 && ff >= t8 && ff < l5 ? 'glow' : 'plain';
  };
  const gap = wf(scene, 0, 'gaps'), shr = wf(scene, 3, 'shrinks');
  return (
    <AbsoluteFill>
      <Tag x={120} y={138} start={0}>squeeze the gaps</Tag>
      <NLine n={10} y={TOP} st={topSt} end={l5} />
      <NLine n={8} y={BOT} st={botSt} appear={() => lf(scene, 2)} />
      <div style={{ opacity: 1 - ease(f, t8, 14) }}>
        {[9, 10].map((i) => <Tile key={i} n={i} x={cx(i)} y={BOT} size={TS} o={ease(f, lf(scene, 2), 10)} />)}
      </div>
      <Brace x1={cx(1)} x2={cx(3)} y={TOP - 22} label="gap 2" start={Math.max(gap, pickT)} end={l5} />
      <Brace x1={cx(3)} x2={cx(6)} y={TOP - 22} label="gap 3" start={Math.max(gap, pickT) + 8} end={l5} />
      <Say x={cx(1)} y={ay + 24} center start={wf(scene, 1, 'keep')} end={l5} size={52} color={VIO}>−0</Say>
      <Arrow x1={cx(3)} y1={ay + 84} x2={cx(2)} y2={ay + 84} start={wf(scene, 1, 'one off')} end={l5} label="−1" lx={cx(2.5)} ly={ay + 42} size={52} />
      <Arrow x1={cx(6)} y1={ay + 84} x2={cx(4)} y2={ay + 84} start={wf(scene, 1, 'two off')} end={l5} label="−2" lx={cx(5)} ly={ay + 42} size={52} />
      {[[1, 1], [3, 2], [6, 4]].map(([a, b], k) => {
        const p = posAt(f, [[drop[k], cx(a), TOP], [drop[k] + 24, cx(b), BOT]]);
        return f < drop[k] ? null : <Tile key={k} n={p.y > (TOP + BOT) / 2 ? b : a} x={p.x} y={p.y} size={TS} st="pick" o={1 - ease(f, l5, 8)} />;
      })}
      <Eq x={600} y={735} center start={drop[2] + 24} end={shr - 10} tex="(1, 3, 6) \to (1, 2, 4)" size={64} />
      <Say x={1330} y={738} center start={wf(scene, 2, 'neighbors')} end={shr - 10} size={56} color={OK}>neighbors allowed</Say>
      {/* why: each gap shrinks by 1 */}
      <Brace x1={cx(1)} x2={cx(2)} y={BOT + TS + 24} below label="gap 1" start={shr} end={l5} />
      <Brace x1={cx(2)} x2={cx(4)} y={BOT + TS + 24} below label="gap 2" start={shr + 8} end={l5} />
      <Say x={1000} y={738} center start={shr} end={wf(scene, 4, 'after') - 12} size={52} color={VIO}>each gap −1</Say>
      <EqRev x={1430} y={735} center start={wf(scene, 3, 'gap of two')} revAt={wf(scene, 3, 'one', 1)} end={wf(scene, 4, 'after') - 12} pre="2 - 1 =" post="1" size={64} />
      {/* the biggest it can be */}
      <Say x={cx(9)} y={245} center start={wf(scene, 4, 'at most')} end={l5} size={52}>big: at most 10</Say>
      <Arrow x1={cx(10)} y1={ay + 84} x2={cx(8)} y2={ay + 84} start={wf(scene, 4, 'squeeze')} end={l5} label="−2" lx={cx(9)} ly={ay + 42} size={52} />
      <EqRev x={1335} y={735} center start={wf(scene, 4, 'after')} revAt={t8} end={wf(scene, 5, 'three different')} pre="10 - 2 =" post="8" size={68} />
      <Tag x={960} y={430} center start={wf(scene, 5, 'three different')} size={56}>any 3 different numbers, 1 to 8</Tag>
    </AbsoluteFill>
  );
};

// ---------- back ----------
const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l4, l5] = [1, 2, 4, 5].map((i) => lf(scene, i));
  const l6 = wf(scene, 6, 'this way'); // the second 56 stays up about 2 s
  const land = [wf(scene, 0, 'two four'), wf(scene, 0, 'four'), wf(scene, 0, 'ten')];
  const plus: [number, number, string, number][] = [[2, 2, '+0', wf(scene, 0, 'zero')], [3, 4, '+1', wf(scene, 0, 'one')], [8, 10, '+2', wf(scene, 0, 'two')]];
  const SX = [660, 960, 1260];
  const orders = ['1 2 4', '1 4 2', '2 1 4', '2 4 1', '4 1 2', '4 2 1'];
  const tf = wf(scene, 4, 'first'), t56 = wf(scene, 5, 'fifty-six');
  const grow = wf(scene, 1, 'grows');
  return (
    <AbsoluteFill>
      <NLine n={10} y={TOP} st={(i, ff) => ([2, 4, 10].includes(i) && ff >= land[[2, 4, 10].indexOf(i)] ? 'pick' : 'plain')} end={l2} />
      <NLine n={8} y={BOT} st={(i) => ([2, 3, 8].includes(i) ? 'pick' : 'plain')} end={l2} />
      {plus.map(([a, b, lab, t]) => (
        <Arrow key={lab} x1={cx(a)} y1={BOT - 14} x2={cx(b)} y2={TOP + TS + 14} start={t} end={l2} label={lab} lx={(cx(a) + cx(b)) / 2 + (a === b ? -60 : a === 3 ? 80 : -90)} ly={(BOT + TOP + TS) / 2 - (a === 8 ? 20 : 0)} size={56} />
      ))}
      <Brace x1={cx(2)} x2={cx(4)} y={TOP - 22} label="gap 1 → 2" start={grow} end={l2} />
      <Brace x1={cx(4)} x2={cx(10)} y={TOP - 22} label="gap 5 → 6" start={grow + 10} end={l2} />
      <Tag x={960} y={735} center start={wf(scene, 1, 'from at least')} end={l2} size={52}>gap at least 1 → at least 2</Tag>
      {/* pick in order */}
      <Tag x={120} y={150} start={l2} end={l5}>trios from 1 to 8</Tag>
      {['1st', '2nd', '3rd'].map((t, k) => (
        <div key={t}>
          <Say x={SX[k]} y={230} center start={wf(scene, 2, 'pick') + 6 * k} end={l5} size={48} color={C.muted}>{t}</Say>
          <Card x={SX[k] - 100} y={300} w={200} start={wf(scene, 2, 'pick') + 6 * k} end={l5} style={{ height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900, padding: 0 }}>
            <span style={{ opacity: ease(f, [wf(scene, 2, 'eight', 1), wf(scene, 2, 'seven'), wf(scene, 2, 'six')][k], 8), color: VIO }}>{8 - k}</span>
          </Card>
        </div>
      ))}
      <EqRev x={960} y={470} center start={lf(scene, 3)} revAt={wf(scene, 3, 'three hundred')} end={l5} pre="8 \times 7 \times 6 =" post="336" size={80} />
      <Tag x={960} y={620} center start={wf(scene, 3, 'each trio')} end={l4} size={52}>each trio is counted once per order</Tag>
      {/* the six orders of one trio */}
      {orders.map((o, k) => (
        <div key={o} style={{ position: 'absolute', left: 195 + k * 260, top: 600, width: 230, textAlign: 'center', background: C.card, borderRadius: 20, padding: '6px 0', fontSize: 60, fontWeight: 900, color: VIO, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, tf + 18 * k, 8) * (1 - ease(f, l6, 10)) }}>{o}</div>
      ))}
      <Parts x={960} y={715} size={72} end={l6} parts={[['3', tf], [String.raw`\times\ 2`, wf(scene, 4, 'two')], [String.raw`\times\ 1`, wf(scene, 4, 'one')], ['= 6', wf(scene, 4, 'six')]]} />
      {/* divide */}
      <EqRev x={800} y={250} center start={l5 + 8} revAt={t56} end={l6} pre="\dfrac{336}{6} =" post="56" size={110} postColor={OK} />
      <Tag x={1200} y={325} color={OK} start={t56 + 8} end={l6} size={60}>✓ 56 again</Tag>
      <Chime at={lineEnd(scene, 5)} />
      {/* when to use it */}
      <Say x={960} y={260} center start={l6} size={64} color={VIO}>Squeeze when…</Say>
      <Card x={360} y={390} w={1200} start={wf(scene, 6, 'range')} style={{ textAlign: 'center', fontSize: 64, fontWeight: 800 }}>the range is huge</Card>
      <Card x={360} y={550} w={1200} start={wf(scene, 6, 'you pick more')} style={{ textAlign: 'center', fontSize: 64, fontWeight: 800 }}>you pick more than 3 numbers</Card>
    </AbsoluteFill>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = range(8).map((i) => lf(scene, i));
  // each card leaves on the next choice's number, not on its letter, so its result stays up 2 s
  l[1] = wf(scene, 1, 'sixty-four');
  l[2] = wf(scene, 2, 'forty') + 6;
  l[6] = wf(scene, 6, 'eighty') + 16;
  const Y = 290, BY = Y + TS + 24;
  const cnt = wf(scene, 0, 'counts');
  // choice C: one bar of 120
  const BX = 260, BW = 1400, RW = (BW * 64) / 120;
  const oC = ease(f, l[1], 10) * (1 - ease(f, l[2], 10));
  // choice A: the nine neighbor pairs
  const t9 = wf(scene, 3, 'nine'), t12 = wf(scene, 3, 'one and two'), t8 = wf(scene, 3, 'eight');
  const run0 = wf(scene, 4, 'trio'), run = [wf(scene, 4, 'one two'), wf(scene, 4, 'two three'), wf(scene, 4, 'three')];
  const stA = (i: number, ff: number): St => {
    if (ff >= run0) return i <= 3 && ff >= run[i - 1] ? 'bad' : 'plain';
    if (ff >= l[4]) return 'plain';
    if (ff >= t12 && i <= 2) return 'bad';
    return ff >= t8 && i > 2 ? 'glow' : 'plain';
  };
  const eight = wf(scene, 5, 'eight');
  const m1 = [wf(scene, 5, 'one'), wf(scene, 5, 'two', 1)];
  const flash = (t: number) => ease(f, t, 5) * (1 - ease(f, t + 10, 14));
  const l5out = l[6];
  const d9 = wf(scene, 6, 'just one');
  const g1 = wf(scene, 7, 'two gaps'), ge = wf(scene, 7, 'each gap');
  const dOut = g1 - 10;
  return (
    <AbsoluteFill>
      <ChoiceChip x={110} y={150} letter="E" value="120" start={0} end={l[1]} />
      <ChoiceChip x={110} y={150} letter="C" value="64" start={l[1]} end={l[2]} />
      <ChoiceChip x={110} y={150} letter="A" value="48" start={l[2]} end={l5out} />
      <ChoiceChip x={110} y={150} letter="D" value="84" start={l5out} />
      {/* E */}
      <Tag x={960} y={160} center color={ERR} start={wf(scene, 0, 'skips')} end={l[1]} size={52}>skips the rule</Tag>
      <EqRev x={960} y={300} center start={wf(scene, 0, 'ten times')} revAt={cnt} end={l[1]} pre="\dfrac{10 \times 9 \times 8}{6} =" post="120" size={88} postColor={ERR} />
      <NLine n={10} y={580} st={(i, ff) => (ff < cnt ? 'plain' : i === 4 || i === 5 ? 'bad' : i === 9 ? 'pick' : 'plain')} end={l[1]} />
      <Clash a={4} y={580} start={cnt} end={l[1]} />
      <Say x={cx(7.5)} y={730} center start={cnt} end={l[1]} size={52} color={ERR}>this one is counted too</Say>
      {/* C */}
      <div style={{ opacity: oC }}>
        <div style={{ position: 'absolute', left: BX, top: 420, width: BW, height: 130, borderRadius: 24, overflow: 'hidden', background: '#e8eaf1' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: RW * ease(f, wf(scene, 1, 'sixty-four'), 16), height: 130, background: ERR }} />
          <div style={{ position: 'absolute', left: RW, top: 0, width: (BW - RW) * ease(f, wf(scene, 1, 'fifty-six'), 12), height: 130, background: OK }} />
        </div>
      </div>
      <Say x={BX + RW / 2} y={440} center start={wf(scene, 1, 'sixty-four') + 8} end={l[2]} size={64} color="#fff">64</Say>
      <Say x={BX + RW / 2} y={570} center start={wf(scene, 1, 'break')} end={l[2]} size={52} color={ERR}>break the rule</Say>
      <Brace x1={BX} x2={BX + BW} y={396} label="120" color={C.ink} start={wf(scene, 1, 'one hundred')} end={l[2]} size={60} />
      <Say x={BX + (BW + RW) / 2} y={440} center start={wf(scene, 1, 'fifty-six')} end={l[2]} size={64} color="#fff">56</Say>
      <Say x={BX + (BW + RW) / 2} y={570} center start={wf(scene, 1, 'fifty-six')} end={l[2]} size={52} color={OK}>no neighbors</Say>
      <Parts x={960} y={700} size={80} end={l[2]} parts={[['120', wf(scene, 1, 'one hundred')], ['-\\ 64', wf(scene, 1, 'sixty-four', 1)], ['= 56', wf(scene, 1, 'fifty-six'), OK]]} />
      {/* A */}
      <NLine n={10} y={Y} st={stA} appear={() => l[2]} end={l5out} />
      <Tag x={960} y={560} center color={ERR} start={wf(scene, 2, 'took')} end={l[3]} size={56}>some rule breakers taken away twice</Tag>
      {range(9).map((k) => {
        const keep = k < 2;
        const o = ease(f, t9 + 4 * k, 6) * (1 - ease(f, keep ? l5out : run0, 10));
        const fl = keep ? flash(m1[k]) : 0;
        return <div key={k} style={{ position: 'absolute', left: cx(k + 1) + 8, top: BY - 5 * fl, width: 134, height: 14 + 10 * fl, borderRadius: 12, background: ERR, opacity: o }} />;
      })}
      <Say x={960} y={BY + 34} center start={wf(scene, 3, 'pairs')} end={l[4]} size={56} color={ERR}>9 neighbor pairs</Say>
      <Say x={960} y={BY + 114} center start={t8} end={l[4]} size={56} color={OK}>8 other numbers for each</Say>
      <EqRev x={960} y={608} center start={wf(scene, 3, 'numbers')} revAt={wf(scene, 3, 'seventy-two')} end={run0} pre="9 \times 8 =" post="72" size={88} />
      <Parts x={960} y={712} size={88} end={l[5]} parts={[['120', l[4]], ['-\\ 72', wf(scene, 4, 'minus')], ['= 48', wf(scene, 4, 'forty-eight'), ERR]]} />
      <Tag x={cx(4) + 20} y={BY + 26} color={ERR} start={wf(scene, 4, 'twice')} end={l5out} size={52}>1, 2, 3 is taken away twice</Tag>
      {[0, 1].map((k) => <Say key={k} x={cx(k + 1.5)} y={BY + 26} center start={m1[k]} end={l5out} size={56} color={ERR}>−1</Say>)}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 600, display: 'flex', justifyContent: 'center', gap: 16, opacity: 1 - ease(f, l5out, 10) }}>
        {range(8).map((k) => <div key={k} style={{ background: C.card, borderRadius: 18, padding: '6px 20px', fontSize: 52, fontWeight: 900, color: VIO, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: ease(f, eight + 5 * k, 8) }}>{`${k + 1} ${k + 2} ${k + 3}`}</div>)}
      </div>
      <Parts x={960} y={712} size={88} end={l5out} parts={[['48', wf(scene, 5, 'add')], ['+\\ 8', wf(scene, 5, 'eight', 1)], ['= 56', wf(scene, 5, 'back'), OK]]} />
      {/* D */}
      <NLine n={10} y={Y} st={(i, ff) => (ff >= g1 ? ([3, 6, 10].includes(i) ? 'pick' : 'plain') : ff >= dOut ? 'plain' : i === 10 && ff >= d9 ? 'grey' : i === 9 && ff >= d9 + 12 ? 'bad' : 'plain')} appear={() => l5out} />
      <Arrow x1={cx(10)} y1={BY + 10} x2={cx(9)} y2={BY + 10} color={ERR} start={d9} end={dOut} label="−1" lx={cx(9.5)} ly={BY + 54} size={56} />
      <Say x={760} y={BY + 40} center start={wf(scene, 6, 'any trio')} end={dOut} size={56} color={ERR}>any trio from 1 to 9</Say>
      <EqRev x={960} y={595} center start={wf(scene, 6, 'any trio')} revAt={wf(scene, 6, 'any trio') + 8} end={dOut} pre="\dfrac{9 \times 8 \times 7}{6} =" post="84" size={88} postColor={ERR} />
      <Brace x1={cx(3)} x2={cx(6) - 8} y={BY + 6} below label={<>gap<span style={{ opacity: ease(f, ge, 10) }}>: −1</span></>} start={g1} size={60} />
      <Brace x1={cx(6) + 8} x2={cx(10)} y={BY + 6} below label={<>gap<span style={{ opacity: ease(f, ge, 10) }}>: −1</span></>} start={g1 + 8} size={60} />
      <EqRev x={960} y={640} center start={wf(scene, 7, 'so')} revAt={wf(scene, 7, 'drops') + 4} pre="10 - 2 =" post="8" size={96} postColor={OK} />
    </AbsoluteFill>
  );
};

// ---------- variant ----------
const VX = 210; // centre of tile 1 when 1 to 11 is centred
const vx = (i: number) => cx(i, 150, VX);
const Variant: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Card x={610} y={150} w={700} start={0} color={GRN} style={{ textAlign: 'center', fontSize: 60, fontWeight: 900, padding: '10px 30px' }}>Your turn!</Card>
    <Say x={960} y={290} center start={wf(scene, 0, 'five')} size={64} color={VIO}>choose 5 of these numbers</Say>
    <NLine n={11} x0={VX} y={410} appear={() => 4} />
    {range(5).map((k) => <Ring key={k} x={660 + k * 150} y={580} start={wf(scene, 0, 'five') + 6 * k} />)}
    <Say x={960} y={740} center start={wf(scene, 1, 'no two')} size={64} color={ERR}>no two consecutive</Say>
  </AbsoluteFill>
);
const Try2: SceneComponent = ({ scene }) => (
  <AbsoluteFill>
    <Card x={100} y={170} w={1130} start={-20} style={{ fontSize: 52, fontWeight: 700, lineHeight: 1.3, padding: '22px 36px' }}>
      How many ways can you choose 5 different numbers from 1 to 11 so that no two of them are consecutive?
    </Card>
    <NLine n={11} y={500} size={88} pitch={102} x0={155} />
    {range(5).map((k) => <Ring key={k} x={365 + k * 150} y={660} start={-20} />)}
    <Countdown scene={scene} seconds={5} x={1560} y={560} tick={TICK} />
  </AbsoluteFill>
);

// ---------- variant-answer ----------
const EX = [1, 3, 6, 8, 11];
const DEST = EX.map((a, k) => a - k);
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const [l1, l2, l4] = [1, 2, 4].map((i) => lf(scene, i));
  const TV = 250, ay = TV + TS;
  const tk = ['one', 'two', 'three', 'four'].map((p) => wf(scene, 0, p));
  const drop = wf(scene, 1, 'five');
  const keep = wf(scene, 2, 'five'), leave = wf(scene, 2, 'two');
  const X7 = 510;
  return (
    <AbsoluteFill>
      <Tag x={120} y={150} start={0} end={l2}>squeeze again</Tag>
      <NLine n={11} x0={VX} y={TV} st={(i, ff) => (EX.includes(i) ? (ff >= drop ? 'glow' : 'pick') : 'plain')} end={l2} />
      <Say x={vx(1)} y={ay + 14} center start={wf(scene, 0, 'zero')} end={l2} size={52} color={VIO}>−0</Say>
      {tk.map((t, j) => {
        const k = j + 1, row = k === 3 ? 1 : 0;
        const y = ay + 74 + 84 * row;
        return <Arrow key={k} x1={vx(EX[k])} y1={y} x2={vx(DEST[k])} y2={y} start={t} end={l2} label={`−${k}`} lx={(vx(EX[k]) + vx(DEST[k])) / 2} ly={y - 42} size={52} />;
      })}
      <NLine n={7} x0={VX} y={BOT} appear={(i) => wf(scene, 1, 'seven') + 2 * i} end={l2} />
      {EX.map((a, k) => {
        const p = posAt(f, [[drop + 6 * k, vx(a), TV], [drop + 6 * k + 24, vx(DEST[k]), BOT]]);
        return f < drop + 6 * k ? null : <Tile key={k} n={p.y > (TV + BOT) / 2 ? DEST[k] : a} x={p.x} y={p.y} size={TS} st="pick" o={1 - ease(f, l2, 8)} />;
      })}
      <EqRev x={960} y={145} center start={l1} revAt={wf(scene, 1, 'seven')} end={l2} pre="11 - 4 =" post="7" size={68} />
      <Tag x={960} y={735} center start={wf(scene, 1, 'any five')} end={l2} size={52}>any 5 different numbers, 1 to 7</Tag>
      {/* keep 5 = leave out 2 */}
      <NLine n={7} x0={X7} y={150} appear={() => l2} st={(i, ff) => (DEST.includes(i) ? (ff >= keep ? 'pick' : 'plain') : ff >= leave ? 'bad' : 'plain')} />
      <Tag x={700} y={285} center color={GRN} start={wf(scene, 2, 'keep')} size={52}>5 to keep</Tag>
      <Tag x={1220} y={285} center color={ERR} start={wf(scene, 2, 'leave')} size={52}>2 to leave out</Tag>
      <EqRev x={640} y={385} center start={wf(scene, 3, 'seven')} revAt={wf(scene, 3, 'forty-two')} pre="7 \times 6 =" post="42" size={84} />
      <Say x={640} y={495} center start={wf(scene, 3, 'pair')} size={56} color={VIO}>3, 6 and 6, 3: same pair</Say>
      <Eq x={640} y={590} center start={wf(scene, 3, 'half')} end={l4 - 6} tex="\dfrac{42}{2} =\ \ ?" size={84} />
      <Eq x={640} y={590} center start={l4 - 2} tex="\dfrac{42}{2} = 21" size={84} color={OK} />
      <Confetti x={1450} y={600} start={l4} seed={11} />
      <Badge x={1450} y={600} start={l4} text="21" />
      <Chime at={lineEnd(scene, 4)} />
    </AbsoluteFill>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const off = ['zero', 'one', 'two and'].map((p) => wf(scene, 0, p));
  const X = [660, 960, 1260];
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Card x={160} y={150} w={1600} start={wf(scene, 0, 'when')} style={{ fontSize: 60, fontWeight: 800, textAlign: 'center' }}>No two picks can be neighbors?</Card>
      {[1, 3, 6].map((n, k) => <Tile key={n} n={n} x={X[k]} y={300} size={TS} st="pick" o={ease(f, wf(scene, 0, 'picks') + 5 * k, 8)} />)}
      {X.map((x, k) => <Arrow key={k} x1={x} y1={430} x2={x} y2={525} start={off[k]} label={`−${k}`} lx={x + 64} ly={478} size={60} />)}
      <Say x={1420} y={435} start={wf(scene, 0, 'and so on')} size={60} color={VIO}>and so on</Say>
      {[1, 2, 4].map((n, k) => <Tile key={n} n={n} x={X[k]} y={540} size={TS} st="glow" o={ease(f, off[k] + 12, 8)} />)}
      <Card x={160} y={700} w={1600} start={wf(scene, 1, 'plain')} style={{ fontSize: 60, fontWeight: 800, textAlign: 'center' }}>
        Plain picks, smaller range<span style={{ color: OK, opacity: ease(f, wf(scene, 1, 'gap rule'), 10) }}>: no gap rule!</span>
      </Card>
      <SignOff start={lf(scene, 2) + 6} text="Go close some gaps!" />
    </AbsoluteFill>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  middle: Middle,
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

// ---------- thumbnail ----------
export const Thumb: React.FC = () => {
  const c = (i: number) => 84 + ((i - 1) % 5) * 128;
  const ry = (i: number) => (i <= 5 ? 210 : 400);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Which', 'Trios', <span key="c" style={{ color: ERR }}>Survive?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {[190, 340, 490].map((x) => (
          <g key={x}>
            <circle cx={x} cy={100} r={58} fill="none" stroke={VIO} strokeWidth={8} strokeDasharray="18 13" />
            <text x={x} y={126} textAnchor="middle" fontSize={76} fontWeight={900} fill={VIO}>?</text>
          </g>
        ))}
        {range(10).map((k) => {
          const i = k + 1, bad = i === 4 || i === 5;
          return (
            <g key={i}>
              <rect x={c(i) - 56} y={ry(i)} width={112} height={112} rx={20} fill={bad ? '#fde0e0' : '#fff'} stroke={bad ? ERR : '#c4cad6'} strokeWidth={bad ? 9 : 5} />
              <text x={c(i)} y={ry(i) + 78} textAnchor="middle" fontSize={64} fontWeight={900} fill={bad ? ERR : C.ink}>{i}</text>
            </g>
          );
        })}
        <path d={`M ${c(4)} 338 V 358 H ${c(5)} V 338`} fill="none" stroke={ERR} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </ThumbFrame>
  );
};
