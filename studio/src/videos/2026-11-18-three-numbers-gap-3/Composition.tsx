import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Check, Confetti, Mark } from '../../lib/ui';
import { Arrow, Brace, NLine, PITCH, RedX, Tile, WordSlot, cx, inSet } from './nl';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqRev, GRN, OK, SLUG, Say, Strike, TICK, Tag, VIO, posAt, range, win } from './parts';

export { SLUG };

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame where `phrase` starts (w = 0) or ends (w = 1) in line i, from its share of the line's characters. */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.97, ((k + w * phrase.length) / t.length) * 0.94 + 0.02));
};
/** Frame (relative to the scene) a given number of frames before the end of line i (for the chime). */
const endOf = (s: Scene, i: number, before = 14) => s.lines[i].from + s.lines[i].frames - before;
/** Answer words start after the spoken pause: frame offsets into the line, measured from the WAV. */
const REV = { table6: 136, back5: 115, va4: 121 };

const CH = ['120', '165', '220', '286', '455'];
const TOP = 330; // y of the 1…15 line in the two-line scenes
const BOT = 640; // y of the lower line
const TS = 96; // tile size

// ---------- question card ----------
const QCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number }> = ({ x, y, w, size, m1, m2 }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
      How many ways can you choose <M on={m1}>3 of the numbers 1 to 15</M> so that <M on={m2}>any two chosen numbers differ by at least 3</M>?
    </Card>
  );
};

const SB = [[1, 2, 3], [4, 5, 9], [6, 10, 11]];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = scene.lines[0].frames;
  const tw = (x: number) => Math.round(L * x);
  const st = (i: number, f: number) => (f >= tw(0.62) && (i === 2 || i === 4) ? 'grey' : 'plain');
  return (
    <Bg>
      <Say x={960} y={170} center start={tw(0.08)} size={96} color={C.ink}>Is it 286?</Say>
      <NLine n={15} y={400} size={TS} st={st} appear={(i) => 4 + i * 2} />
      <Brace x1={cx(2)} x2={cx(4)} y={400 + TS + 30} below label="2" color={ERR} start={tw(0.7)} />
      <RedX x={cx(3)} y={400 + TS + 120} start={tw(0.74)} />
      <Say x={960} y={720} center start={tw(0.8)} size={60} color={ERR}>too close!</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  void f;
  return (
    <Bg>
      <QCard x={120} y={140} w={1680} size={50} m1={at(scene, 0, 0.35)} m2={wt(scene, 1, 'differ by at least three')} />
      <NLine n={15} y={420} size={TS} appear={(i) => 6 + i * 2} />
      <ChoiceRow x={400} y={640} items={CH} size={56} start={() => -10} pulse={(i) => wt(scene, 1, 'Here are the choices') + 8 * i} />
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const Y = 430;
  const t159 = wt(scene, 1, 'Picking one, five, nine');
  const t951 = wt(scene, 1, 'nine, five, one');
  const t147 = wt(scene, 2, 'One, four, seven works');
  const t139 = wt(scene, 2, 'One, three, nine');
  const tonly = wt(scene, 2, 'only two apart');
  const st = (i: number, f: number) => {
    if (f >= t139) return [1, 3, 9].includes(i) ? 'pick' : 'plain';
    if (f >= t147) return [1, 4, 7].includes(i) ? 'pick' : 'plain';
    if (f >= t159) return [1, 5, 9].includes(i) && f < at(scene, 2, 0) ? 'pick' : 'plain';
    return 'plain';
  };
  return (
    <Bg>
      <QCard x={120} y={140} w={1680} size={34} />
      <NLine n={15} y={Y} size={TS} st={st} />
      <Eq x={560} y={640} center start={t159 + 8} end={at(scene, 2, 0)} tex="\{1,\ 5,\ 9\}" size={72} />
      <Eq x={1200} y={640} center start={t951} end={at(scene, 2, 0)} tex="\{9,\ 5,\ 1\}" size={72} />
      <Say x={880} y={650} center start={t951 - 4} end={at(scene, 2, 0)} size={64} color={VIO}>=</Say>
      <Say x={1200} y={730} center start={t951 + 10} end={at(scene, 2, 0)} size={48} color={VIO}>same pick</Say>
      <Tag x={420} y={650} color={GRN} start={t147 + 20} end={t139} size={52}>works</Tag>
      <Brace x1={cx(1)} x2={cx(3)} y={Y + TS + 30} below label="2" color={ERR} start={tonly - 12} />
      <RedX x={cx(2)} y={Y + TS + 120} start={tonly - 6} />
      <Tag x={cx(2) + 50} y={Y + TS + 110} color={ERR} start={tonly} size={44}>only 2 apart</Tag>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1060} size={42} />
    <ChoiceRow x={130} y={560} items={CH} size={44} start={() => -5} />
    <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
  </Bg>
);

// ---------- middle ----------
const MIDY = 340;
const Middle: SceneComponent = ({ scene }) => {
  const tMid = at(scene, 1, 0.12);
  const tSm = wt(scene, 1, 'at most');
  const tSm2 = wt(scene, 2, 'one, two, three or four');
  const tBg = wt(scene, 3, 'at least');
  const tBg2 = wt(scene, 3, 'Ten through');
  const st = (i: number, f: number) => {
    if (i === 7 && f >= tMid) return 'mid';
    if ((i === 5 || i === 6) && f >= tSm) return 'grey';
    if (i <= 4 && f >= tSm2) return 'glow';
    if ((i === 8 || i === 9) && f >= tBg) return 'grey';
    if (i >= 10 && f >= tBg2) return 'glow';
    return 'plain';
  };
  const cnt = range(6).map((k) => 10 + k);
  return (
    <Bg>
      <Tag x={120} y={160} start={4} size={48}>pick the middle first</Tag>
      <WordSlot x={cx(2.5)} y={250} text="small" start={wt(scene, 0, 'small')} fill={at(scene, 2, 0)} />
      <WordSlot x={cx(7)} y={250} text="middle" start={wt(scene, 0, 'middle')} fill={tMid} />
      <WordSlot x={cx(12.5)} y={250} text="big" start={wt(scene, 0, 'big')} fill={at(scene, 3, 0)} />
      <NLine n={15} y={MIDY} size={TS} st={st} />
      <Say x={cx(5.5)} y={MIDY + TS + 14} center start={tSm} size={40} color={ERR}>too close</Say>
      <Say x={cx(8.5)} y={MIDY + TS + 14} center start={tBg} size={40} color={ERR}>too close</Say>
      <Tag x={cx(2.5)} y={MIDY + TS + 70} center color={GRN} start={wt(scene, 2, 'four choices')} size={44}>4 choices</Tag>
      {cnt.map((n, k) => (
        <Say key={n} x={cx(n)} y={MIDY + TS + 10} center start={tBg2 + 7 * k} size={44} color={OK}>{k + 1}</Say>
      ))}
      <Tag x={cx(12.5)} y={MIDY + TS + 70} center color={GRN} start={wt(scene, 3, 'six choices')} size={44}>6 choices</Tag>
      <EqRev x={140} y={600} start={tSm} revAt={wt(scene, 1, 'which is four')} end={undefined} pre="7 - 3 =" post="4" size={64} />
      <EqRev x={900} y={600} start={tBg} revAt={wt(scene, 3, 'which is ten')} pre="7 + 3 =" post="10" size={64} />
      <EqRev x={960} y={690} center start={at(scene, 4, 0.05)} revAt={wt(scene, 4, 'twenty-four')} pre="4 \times 6 =" post="24" size={72} />
      <Tag x={960} y={790} center start={wt(scene, 4, 'twenty-four trios')} color={OK} size={44}>middle 7: 24 trios</Tag>
    </Bg>
  );
};

// ---------- table ----------
const ROWS = range(9).map((k) => {
  const m = 4 + k;
  const small = m - 3, big = 13 - m;
  return { m, small, big, prod: small * big };
});
const COLX = { m: 140, s: 300, b: 450, p: 580, r: 840 };
const RY = (k: number) => 330 + 54 * k;
const Table: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tRow4 = wt(scene, 1, 'Middle four');
  const t3 = wt(scene, 3, 'two times eight');
  const t3end = at(scene, 3, 0.97);
  const tres = (k: number) => (k < 5 ? wt(scene, 4, ['nine,', 'sixteen', 'twenty-one', 'twenty-four,', 'twenty-five'][k]) : wt(scene, 4, 'then the same') + 14 * (k - 4));
  const l1 = at(scene, 1, 0);
  const st = (i: number, ff: number) => {
    if (ff < at(scene, 1, 0)) {
      const base = wt(scene, 0, 'up to twelve');
      if (ff < wt(scene, 0, 'from four')) return 'plain';
      if (ff >= wt(scene, 0, 'with fifteen')) return i === 12 ? 'mid' : i === 15 ? 'glow' : 'plain';
      if (ff >= base) {
        const m = Math.min(12, 4 + Math.floor((ff - base) / 5));
        return i === m ? 'mid' : 'plain';
      }
      return i === 4 ? 'mid' : i === 1 ? 'glow' : 'plain';
    }
    if (ff < at(scene, 2, 0)) {
      if (i === 4) return 'mid';
      if (i === 1) return 'glow';
      if (i === 5 || i === 6) return 'grey';
      if (i >= 7 && ff >= wt(scene, 1, 'seven through fifteen')) return 'glow';
      return 'plain';
    }
    return 'plain';
  };
  const hdr = (x: number, t: string) => <Say x={x} y={278} start={tRow4 - 14} size={38} color={C.muted}>{t}</Say>;
  void f; void l1;
  const sumY = (a: number, b: number) => (RY(a) + RY(b) + 50) / 2 - 34;
  return (
    <Bg>
      <NLine n={15} y={150} size={84} st={st} />
      <Say x={140} y={236} start={wt(scene, 0, 'The middle can go')} end={at(scene, 1, 0)} size={36} color={VIO}>middle: 4 to 12</Say>
      {hdr(COLX.m, 'middle')}
      {hdr(COLX.s, 'small')}
      {hdr(COLX.b, 'big')}
      {hdr(COLX.r, 'trios')}
      {ROWS.map((r, k) => {
        const t = k === 0 ? tRow4 : t3 + Math.round(((t3end - t3) / 8) * (k - 1));
        const prodT = k === 0 ? wt(scene, 1, 'One times nine') : t;
        const isMid = k === 4;
        return (
          <div key={k}>
            <Eq x={COLX.m} y={RY(k)} start={t} tex={String(r.m)} size={48} color={C.muted} />
            <Eq x={COLX.s} y={RY(k)} start={t} tex={String(r.small)} size={48} color={OK} />
            <Eq x={COLX.b} y={RY(k)} start={t} tex={String(r.big)} size={48} color={ERR} />
            <Eq x={COLX.p} y={RY(k)} start={prodT} tex={`${r.small}\\times${r.big}`} size={48} />
            <Eq x={COLX.r} y={RY(k)} start={tres(k)} tex={String(r.prod)} size={48} color={isMid ? OK : C.ink} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: COLX.r - 34, top: RY(4) - 6, width: 140, height: 62, borderRadius: 16, border: `6px solid ${OK}`, boxSizing: 'border-box', opacity: ease(f, wt(scene, 4, 'twenty-five'), 10) * (1 - ease(f, at(scene, 5, 0), 10)) }} />
      {/* L2: what happens each step */}
      <Say x={1130} y={330} start={wt(scene, 2, 'Each step up')} end={at(scene, 4, 0)} size={48} color={VIO}>middle: one step up</Say>
      <Tag x={1130} y={410} color={OK} start={wt(scene, 2, 'gains')} end={at(scene, 4, 0)} size={48}>small: +1</Tag>
      <Tag x={1130} y={500} color={ERR} start={wt(scene, 2, 'loses')} end={at(scene, 4, 0)} size={48}>big: −1</Tag>
      {/* L5: the two halves */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M ${COLX.r + 130} ${RY(0) + 4} H ${COLX.r + 150} V ${RY(3) + 46} H ${COLX.r + 130}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" opacity={ease(f, wt(scene, 5, 'The four rows before'), 10) * (1 - ease(f, at(scene, 6, 0), 10))} />
        <path d={`M ${COLX.r + 130} ${RY(5) + 4} H ${COLX.r + 150} V ${RY(8) + 46} H ${COLX.r + 130}`} fill="none" stroke={VIO} strokeWidth={7} strokeLinecap="round" opacity={ease(f, wt(scene, 5, 'after it'), 10) * (1 - ease(f, at(scene, 6, 0), 10))} />
      </svg>
      <EqRev x={COLX.r + 190} y={sumY(0, 3)} start={wt(scene, 5, 'The four rows before')} revAt={wt(scene, 5, 'seventy')} end={at(scene, 6, 0)} pre="9 + 16 + 21 + 24 =" post="70" size={50} />
      <EqRev x={COLX.r + 190} y={sumY(5, 8)} start={wt(scene, 5, 'after it')} revAt={wt(scene, 5, 'do too')} end={at(scene, 6, 0)} pre="24 + 21 + 16 + 9 =" post="70" size={50} />
      {/* L6: the total */}
      <EqRev x={1060} y={300} start={at(scene, 6, 0.03)} revAt={at(scene, 6, 0) + REV.table6} pre="70 + 70 + 25 =" post="165" size={72} postColor={OK} />
      <Confetti x={1500} y={640} start={at(scene, 6, 0) + REV.table6} seed={7} />
      <Badge x={1500} y={640} start={at(scene, 6, 0) + REV.table6 + 4} text="B · 165" />
      <Chime at={endOf(scene, 6)} />
    </Bg>
  );
};

// ---------- squeeze ----------
const Squeeze: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t147 = wt(scene, 0, 'one, four, seven');
  const tFly = wt(scene, 2, 'becomes one');
  const tDown = (k: number) => tFly + 12 * k;
  const bottomSt = (i: number, ff: number) => {
    if (ff >= at(scene, 5, 0)) return inSet(SB, [at(scene, 5, 0.3), at(scene, 5, 0.58), at(scene, 5, 0.84)], i, ff);
    if (i === 11 && ff >= wt(scene, 4, 'at most eleven')) return 'glow';
    return 'plain';
  };
  const topSt = (i: number, ff: number) => {
    if (i === 15 && ff >= wt(scene, 4, 'at most fifteen')) return 'glow';
    if ([1, 4, 7].includes(i) && ff >= t147) return ff >= tDown(0) ? 'glow' : 'pick';
    return 'plain';
  };
  const picks = [[1, 1], [4, 2], [7, 3]];
  const out5 = at(scene, 5, 0);
  const ay = TOP + TS;
  return (
    <Bg>
      <Tag x={120} y={160} start={4} size={48}>squeeze the gaps</Tag>
      <NLine n={15} y={TOP} size={TS} st={topSt} end={out5} />
      <NLine n={11} y={BOT} size={TS} st={bottomSt} appear={(i) => at(scene, 2, 0) + 2 * i} />
      {/* L0: gaps of 3 */}
      <Brace x1={cx(1)} x2={cx(4)} y={TOP - 24} label="3" start={t147 + 10} end={out5} />
      <Brace x1={cx(4)} x2={cx(7)} y={TOP - 24} label="3" start={t147 + 20} end={out5} />
      {/* L1: shift arrows */}
      <Say x={cx(1)} y={ay + 40} center start={wt(scene, 1, 'Keep the small')} end={out5} size={48} color={VIO}>−0</Say>
      <Arrow x1={cx(4)} y1={ay + 74} x2={cx(2)} y2={ay + 74} start={wt(scene, 1, 'Take two')} end={out5} label="−2" lx={cx(3)} ly={ay + 38} />
      <Arrow x1={cx(7)} y1={ay + 140} x2={cx(3)} y2={ay + 140} start={wt(scene, 1, 'four off')} end={out5} label="−4" lx={cx(5)} ly={ay + 104} />
      {/* L2: the picks drop to the bottom line */}
      {picks.map(([a, b], k) => {
        const p = posAt(f, [[tDown(k), cx(a), TOP], [tDown(k) + 28, cx(b), BOT]]);
        const o = f >= tDown(k) ? 1 - ease(f, out5, 8) : 0;
        return <Tile key={k} n={b} x={p.x} y={p.y} size={TS} st="pick" o={o} />;
      })}
      <Eq x={110} y={760} start={tDown(2) + 24} end={at(scene, 3, 0)} tex="(1, 4, 7) \to (1, 2, 3)" size={56} />
      <Say x={930} y={766} start={wt(scene, 2, 'Spread-out')} end={at(scene, 3, 0)} size={44} color={VIO}>spread-out → plain trios</Say>
      {/* L3: every gap shrinks by 2 */}
      <Brace x1={cx(1)} x2={cx(2)} y={BOT + TS + 26} below label="1" color={VIO} start={wt(scene, 3, 'shrinks')} end={at(scene, 4, 0)} size={48} />
      <Brace x1={cx(2)} x2={cx(3)} y={BOT + TS + 26} below label="1" color={VIO} start={wt(scene, 3, 'shrinks') + 8} end={at(scene, 4, 0)} size={48} />
      <Eq x={cx(4)} y={778} start={wt(scene, 3, 'three minus two')} end={at(scene, 4, 0)} tex="3 - 2 = 1" size={56} />
      <Say x={cx(4) + 330} y={788} start={wt(scene, 3, 'Each gap')} end={at(scene, 4, 0)} size={44} color={VIO}>each gap shrinks by 2</Say>
      {/* L4: the big one */}
      <Say x={1560} y={250} center start={wt(scene, 4, 'at most fifteen')} end={out5} size={44} color={C.ink}>big: at most 15</Say>
      <EqRev x={1000} y={470} start={wt(scene, 4, 'after the squeeze')} revAt={wt(scene, 4, 'at most eleven')} end={out5} pre="15 - 4 =" post="11" size={60} />
      <Say x={cx(11)} y={BOT + TS + 12} center start={wt(scene, 4, 'at most eleven')} end={out5} size={44} color={C.ink}>big: at most 11</Say>
      {/* L5: plain picks */}
      <Tag x={960} y={420} center start={out5 + 4} size={52}>any 3 different numbers, 1 to 11</Tag>
    </Bg>
  );
};

// ---------- back ----------
const Back: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wt(scene, 0, 'Going back');
  const tpick = wt(scene, 0, 'becomes');
  const out2 = at(scene, 2, 0);
  const topSt = (i: number, ff: number) => ([2, 7, 15].includes(i) && ff >= tpick ? 'pick' : 'plain');
  const botSt = (i: number) => ([2, 5, 11].includes(i) ? 'pick' : 'plain');
  const arrows: [number, number, string, number][] = [[2, 2, '+0', wt(scene, 0, 'zero')], [5, 7, '+2', wt(scene, 0, 'two and')], [11, 15, '+4', wt(scene, 0, 'four.')]];
  const SX = [660, 960, 1260];
  const orders = ['123', '132', '213', '231', '312', '321'];
  const tOrd = wt(scene, 4, 'Three can go first');
  const t6 = at(scene, 6, 0);
  const t7 = at(scene, 7, 0);
  return (
    <Bg>
      <NLine n={15} y={TOP} size={TS} st={topSt} appear={() => t0} end={out2} />
      <NLine n={11} y={BOT} size={TS} st={botSt} end={out2} />
      {arrows.map(([a, b, lab, t]) => {
        const xa = cx(a), xb = cx(b);
        const dx = xb - xa;
        return <Arrow key={lab} x1={xa} y1={BOT - 10} x2={xb} y2={TOP + TS + 10} start={t} end={at(scene, 1, 0.9)} label={lab} lx={xa + dx / 2 + (dx === 0 ? 50 : dx > 0 ? 70 : -70)} ly={(BOT + TOP + TS) / 2} />;
      })}
      <Eq x={420} y={760} start={wt(scene, 0, 'seven')} end={at(scene, 1, 0)} tex="5 + 2 = 7" size={56} />
      <Eq x={1000} y={760} start={wt(scene, 0, 'fifteen')} end={at(scene, 1, 0)} tex="11 + 4 = 15" size={56} />
      <Brace x1={cx(2)} x2={cx(7)} y={TOP - 24} label="+2" start={wt(scene, 1, 'each gap')} end={out2} />
      <Brace x1={cx(7)} x2={cx(15)} y={TOP - 24} label="+2" start={wt(scene, 1, 'each gap') + 10} end={out2} />
      <Tag x={110} y={770} start={wt(scene, 1, 'from at least one')} end={out2} size={44}>each gap +2: at least 1 → at least 3</Tag>
      {/* L2: pick in order */}
      <Tag x={120} y={160} start={out2 + 4} end={at(scene, 5, 0)} size={48}>trios from 1 to 11</Tag>
      {['1st', '2nd', '3rd'].map((t, k) => (
        <div key={t}>
          <Say x={SX[k]} y={205} center start={out2 + 6 + 6 * k} end={at(scene, 4, 0)} size={40} color={C.muted}>{t}</Say>
          <Card x={SX[k] - 100} y={250} w={200} start={out2 + 8 + 6 * k} end={at(scene, 4, 0)} style={{ height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, padding: 0 }}>
            <span style={{ opacity: ease(f, [wt(scene, 2, 'eleven'), wt(scene, 2, 'then ten'), wt(scene, 2, 'nine choices')][k] + 4, 8), color: VIO }}>{[11, 10, 9][k]}</span>
          </Card>
        </div>
      ))}
      {/* L3: times */}
      <EqRev x={960} y={430} center start={at(scene, 3, 0.05)} revAt={wt(scene, 3, 'nine hundred ninety')} end={at(scene, 5, 0)} pre="11 \times 10 \times 9 =" post="990" size={76} />
      <Tag x={960} y={560} center color={VIO} start={wt(scene, 3, 'each trio')} end={at(scene, 4, 0)} size={44}>each trio counted once per order</Tag>
      {/* L4: the six orders */}
      {orders.map((o, k) => (
        <div key={o} style={{ position: 'absolute', left: 190 + k * 260, top: 560, opacity: ease(f, tOrd + 7 * k, 8) * (1 - ease(f, at(scene, 5, 0), 10)) }}>
          <div style={{ background: C.card, borderRadius: 20, padding: '8px 28px', fontSize: 64, fontWeight: 900, color: VIO, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', letterSpacing: 4 }}>{o}</div>
        </div>
      ))}
      <Eq x={960} y={700} center start={wt(scene, 4, 'six orders')} end={at(scene, 5, 0)} tex="3 \times 2 \times 1 = 6" size={72} />
      {/* L5: divide */}
      <EqRev x={960} y={560} center start={at(scene, 5, 0.03)} revAt={at(scene, 5, 0) + REV.back5} end={t6} pre="\dfrac{990}{6} =" post="165" size={84} postColor={OK} />
      <div style={{ opacity: 1 - ease(f, t6, 10) }}><Check x={1280} y={600} start={at(scene, 5, 0) + REV.back5 + 8}>165 again</Check></div>
      <Chime at={endOf(scene, 5)} />
      {/* L6: both roads agree */}
      <Say x={960} y={480} center start={wt(scene, 6, 'one hundred sixty-five')} end={t7} size={170} color={OK}>165</Say>
      <Say x={960} y={700} center start={wt(scene, 6, 'Two different roads')} end={t7} size={56} color={VIO}>middle first = squeeze</Say>
      {/* L7: when to use it */}
      <Card x={260} y={380} w={1400} start={t7 + 4} style={{ textAlign: 'center', fontSize: 58, fontWeight: 800, lineHeight: 1.35, padding: '28px 40px' }}>
        Use it when the range is big, or when you pick more than 3 numbers
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const RedLinkBar: React.FC<{ a: number; b: number; y: number; start: number; end?: number }> = ({ a, b, y, start, end }) => (
  <>
    <Brace x1={cx(a)} x2={cx(b)} y={y} below label="2" color={ERR} start={start} end={end} />
    <RedX x={(cx(a) + cx(b)) / 2 + 60} y={y + 6} start={start + 6} end={end} size={46} />
  </>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = range(6).map((i) => at(scene, i, 0));
  const Y = 340;
  const t3st = (i: number) => (i === 5 ? 'pick' : i === 8 ? 'mid' : i === 10 ? 'pick' : 'plain');
  const t4st = (i: number) => (i === 2 || i === 4 ? 'pick' : 'plain');
  const miniRows = ROWS;
  return (
    <Bg>
      <ChoiceChip x={110} y={150} letter="A" value="120" start={0} end={l[3]} />
      <ChoiceChip x={110} y={150} letter="C" value="220" start={l[3]} end={l[4]} />
      <ChoiceChip x={110} y={150} letter="D" value="286" start={l[4]} end={l[5]} />
      <ChoiceChip x={110} y={150} letter="E" value="455" start={l[5]} />
      {/* L0-L1: tiles 10…15 */}
      <Say x={960} y={250} center start={4} end={l[2]} size={48} color={C.ink}>big choices for middle 7</Say>
      <div style={{ opacity: 1 - ease(f, l[2], 10) }}>
        {range(6).map((k) => <Tile key={k} n={10 + k} x={cx(5 + k) + 240} y={Y} size={TS} st="glow" o={ease(f, 8 + 3 * k, 8)} />)}
        {range(6).map((k) => <Say key={k} x={cx(5 + k) + 240} y={Y + TS + 14} center start={wt(scene, 1, 'Count them') + 7 * k} size={44} color={OK}>{k + 1}</Say>)}
        <Eq x={170} y={500} start={wt(scene, 1, 'Ten through')} tex="15 - 10 = 5" size={64} />
        <Strike x={160} y={548} w={420} start={wt(scene, 1, 'Count them')} />
        <Say x={1420} y={580} center start={wt(scene, 1, "it's six")} size={90} color={OK}>6</Say>
      </div>
      {/* L2: the same slip in every row */}
      <div style={{ opacity: ease(f, l[2], 12) * (1 - ease(f, l[3], 10)) }}>
        {miniRows.map((r, k) => (
          <div key={k}>
            <Say x={420} y={260 + 52 * k} start={l[2] + 2} size={40} color={C.muted}>{r.m}</Say>
            <Say x={540} y={260 + 52 * k} start={l[2] + 2} size={40} color={C.muted}>{r.small}</Say>
            <Say x={660} y={260 + 52 * k} start={l[2] + 2} size={40} color={C.muted}>{r.big}</Say>
            <Say x={800} y={260 + 52 * k} start={wt(scene, 2, 'every row') + 4 * k} size={40} color={ERR}>−1</Say>
          </div>
        ))}
        <Say x={1000} y={300} start={wt(scene, 2, 'every row')} size={48} color={ERR}>same slip, every row</Say>
        <Eq x={1000} y={440} start={wt(scene, 2, 'one hundred twenty')} tex="\text{total} = 120" size={72} color={ERR} />
      </div>
      {/* L3: choice C */}
      <NLine n={15} y={Y} size={TS} st={(i) => t3st(i)} appear={() => l[3]} end={l[4]} />
      <Brace x1={cx(5)} x2={cx(8)} y={Y - 24} label="3 apart" color={OK} start={wt(scene, 3, 'three apart')} end={l[4]} size={48} />
      <RedLinkBar a={8} b={10} y={Y + TS + 26} start={wt(scene, 3, 'two above')} end={l[4]} />
      <Tag x={cx(10) + 20} y={Y + TS + 60} color={ERR} start={wt(scene, 3, 'two above') + 6} end={l[4]} size={44}>only 2 apart</Tag>
      {/* L4: choice D */}
      <NLine n={15} y={Y} size={TS} st={(i) => t4st(i)} appear={() => l[4]} end={l[5]} />
      <RedLinkBar a={2} b={4} y={Y + TS + 26} start={wt(scene, 4, 'two apart')} end={l[5]} />
      <Tag x={cx(5) + 20} y={Y + TS + 60} color={ERR} start={wt(scene, 4, 'slip by')} end={l[5]} size={44}>our opening trap</Tag>
      {/* L5: choice E */}
      <EqRev x={960} y={400} center start={l[5] + 6} revAt={wt(scene, 5, 'over six') + 8} pre="\dfrac{15 \times 14 \times 13}{6} =" post="455" size={84} postColor={ERR} />
      <Tag x={960} y={640} center color={ERR} start={wt(scene, 5, 'skips the rule')} size={50}>no gap rule</Tag>
    </Bg>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 480;
  const t147 = wt(scene, 1, 'Again');
  const ex = [1, 4, 7, 10];
  const tl = at(scene, 1, 0.45);
  void f;
  return (
    <Bg>
      <Card x={610} y={150} w={700} start={4} color={GRN} style={{ textAlign: 'center', fontSize: 56, fontWeight: 900, padding: '10px 30px' }}>Your turn!</Card>
      <NLine n={15} y={Y} size={TS} st={(i, ff) => (ff >= tl && ex.includes(i) ? 'pick' : 'plain')} />
      <Say x={960} y={270} center start={wt(scene, 0, 'FOUR')} end={t147} size={60} color={VIO}>choose 4</Say>
      {range(4).map((k) => (
        <WordSlot key={k} x={600 + k * 240} y={660} w={190} text="" start={wt(scene, 0, 'FOUR') + 8 * k} end={tl} />
      ))}
      <Say x={960} y={270} center start={t147} size={60} color={VIO}>any two at least 3 apart</Say>
      <Brace x1={cx(1)} x2={cx(4)} y={Y - 24} label="3" start={tl + 8} />
      <Brace x1={cx(4)} x2={cx(7)} y={Y - 24} label="3" start={tl + 16} />
      <Brace x1={cx(7)} x2={cx(10)} y={Y - 24} label="3" start={tl + 24} />
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={120} y={150} w={1100} start={-10} style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.3, padding: '22px 36px' }}>
      Choose 4 of the numbers 1 to 15. Any two chosen numbers must differ by at least 3. How many ways?
    </Card>
    {range(4).map((k) => <WordSlot key={k} x={300 + k * 240} y={560} w={190} text="" start={-5} />)}
    <Countdown scene={scene} seconds={5} x={1530} y={600} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  const t2 = at(scene, 2, 0);
  const t4 = at(scene, 4, 0);
  const ex = [1, 4, 7, 10];
  const dest = [1, 2, 3, 4];
  const TV = 280;
  const ay = TV + TS;
  const revT = t4 + REV.va4;
  const tFly = wt(scene, 0, 'take off');
  return (
    <Bg>
      <NLine n={15} y={TV} size={TS} st={(i, ff) => (ff >= 0 && ex.includes(i) ? (ff >= tFly + 30 ? 'glow' : 'pick') : 'plain')} appear={() => -20} end={t2} />
      <NLine n={9} y={BOT} size={TS} appear={(i) => (i <= 4 ? 0 : t1 + 4 + 3 * i)} end={t2} />
      {/* L0: shift arrows */}
      <Say x={cx(1)} y={ay + 40} center start={wt(scene, 0, 'zero')} end={t2} size={48} color={VIO}>−0</Say>
      <Arrow x1={cx(4)} y1={ay + 62} x2={cx(2)} y2={ay + 62} start={wt(scene, 0, 'two,')} end={t2} label="−2" lx={cx(3)} ly={ay + 28} />
      <Arrow x1={cx(7)} y1={ay + 122} x2={cx(3)} y2={ay + 122} start={wt(scene, 0, 'four and')} end={t2} label="−4" lx={cx(5)} ly={ay + 88} />
      <Arrow x1={cx(10)} y1={ay + 182} x2={cx(4)} y2={ay + 182} start={wt(scene, 0, 'six')} end={t2} label="−6" lx={cx(7)} ly={ay + 148} />
      {ex.map((a, k) => {
        const p = posAt(f, [[tFly + 34 + 8 * k, cx(a), TV], [tFly + 62 + 8 * k, cx(dest[k]), BOT]]);
        const o = f >= tFly + 34 + 8 * k ? 1 - ease(f, t2, 8) : 0;
        return <Tile key={k} n={dest[k]} x={p.x} y={p.y} size={TS} st="pick" o={o} />;
      })}
      <Tag x={120} y={160} start={4} size={48}>squeeze again</Tag>
      {/* L1: 15 - 6 = 9 */}
      <EqRev x={1000} y={400} start={wt(scene, 1, 'Fifteen minus six')} revAt={wt(scene, 1, 'is nine')} end={t2} pre="15 - 6 =" post="9" size={64} />
      <Tag x={960} y={750} center start={wt(scene, 1, 'any four')} end={t2} size={46}>any 4 different numbers, 1 to 9</Tag>
      {/* L2-L4 */}
      <EqRev x={960} y={190} center start={t2 + 4} revAt={wt(scene, 2, 'three thousand')} pre="9 \times 8 \times 7 \times 6 =" post="3024" size={76} />
      <EqRev x={960} y={350} center start={at(scene, 3, 0.05)} revAt={wt(scene, 3, "That's twenty-four")} pre="4 \times 3 \times 2 \times 1 =" post="24" size={76} />
      <Tag x={960} y={480} center color={VIO} start={wt(scene, 3, 'orders')} size={44}>orders of each group</Tag>
      <EqRev x={760} y={620} center start={t4 + 4} revAt={revT} pre="\dfrac{3024}{24} =" post="126" size={96} postColor={OK} />
      <Confetti x={1480} y={660} start={revT} seed={11} />
      <Badge x={1480} y={660} start={revT + 4} text="126" />
      <Chime at={endOf(scene, 4)} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = at(scene, 1, 0);
  return (
    <Bg>
      <Card x={160} y={150} w={1600} start={at(scene, 0, 0.1)} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
        At least 3 apart? Take off 0, 2, 4, and so on
      </Card>
      {[1, 4, 7].map((n, k) => <Tile key={n} n={n} x={440 + k * 130} y={450} size={100} st="pick" o={ease(f, at(scene, 0, 0.45) + 6 * k, 8)} />)}
      <Say x={960} y={450} center start={at(scene, 0, 0.6)} size={100} color={VIO}>→</Say>
      {[1, 2, 3].map((n, k) => <Tile key={n} n={n} x={1160 + k * 130} y={450} size={100} st="pick" o={ease(f, at(scene, 0, 0.65) + 6 * k, 8)} />)}
      <Card x={160} y={640} w={1600} start={t1 + 6} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
        Plain picks from a smaller range: the gap rule is gone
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

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: "Is It 286?" over one big 1…15 line with a too-close pair ----------
export const Thumb: React.FC = () => {
  const P = 82, S = 74, X0 = 8;
  const c = (i: number) => X0 + ((i - 1) % 8) * P + S / 2;
  const ry = (i: number) => (i <= 8 ? 150 : 290);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Is It</span>, <span key="b" style={{ color: VIO }}>286?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {range(15).map((k) => {
          const i = k + 1;
          const bad = i === 2 || i === 4;
          return (
            <g key={i}>
              <rect x={c(i) - S / 2} y={ry(i)} width={S} height={S} rx={14} fill={bad ? 'rgba(239,67,67,0.16)' : '#fff'} stroke={bad ? ERR : '#c4cad6'} strokeWidth={bad ? 7 : 4} />
              <text x={c(i)} y={ry(i) + 52} textAnchor="middle" fontSize={40} fontWeight={900} fill={bad ? ERR : C.ink}>{i}</text>
            </g>
          );
        })}
        <path d={`M ${c(2)} ${150 + 92} V ${150 + 106} H ${c(4)} V ${150 + 92}`} fill="none" stroke={ERR} strokeWidth={8} strokeLinecap="round" />
        <text x={340} y={500} textAnchor="middle" fontSize={64} fontWeight={900} fill={ERR}>too close!</text>
      </svg>
    </ThumbFrame>
  );
};
