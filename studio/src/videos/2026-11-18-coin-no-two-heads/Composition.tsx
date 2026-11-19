import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import {
  Arrow, Box, CH_H, CH_W, Chain, Coin, CoinRow, CoinSlot, Cross, FlipCoin, GOLD, ListRow, RowStrike, SumArcs, Tick, Touch, chx, range,
} from './coin';
import { Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqRev, OK, SLUG, Say, Tag, TICK, VIO, win, CHIME } from './parts';

export { SLUG };

const BLU = C.blue;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Frame where `phrase` starts (w = 0) or ends (w = 1) in line i, from its share of the line's characters. */
const wt = (s: Scene, i: number, phrase: string, w = 0) => {
  const t = s.lines[i].text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ');
  const k = t.indexOf(phrase);
  if (k < 0) throw new Error(`wt: "${phrase}" not in line ${i} of ${s.id}`);
  return at(s, i, Math.min(0.97, ((k + w * phrase.length) / t.length) * 0.94 + 0.02));
};

const FR = ['\\dfrac{21}{128}', '\\dfrac{1}{4}', '\\dfrac{17}{64}', '\\dfrac{55}{128}', '\\dfrac{17}{32}'];
const CH = (size: number) => FR.map((t, i) => <Tex key={i} tex={t} size={size} />);

const QText: React.FC<{ m1?: number; m2?: number }> = ({ m1, m2 }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <>
      <M on={m1}>A fair coin is flipped 7 times.</M> <M on={m2}>What is the probability that heads never comes up twice in a row?</M>
    </>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number }> = ({ x, y, w, size, m1, m2 }) => (
  <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    <QText m1={m1} m2={m2} />
  </Card>
);

/** "2^7 = 128 lists" chip, top right. */
const Chip128: React.FC<{ start: number; end?: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 1400, top: 118, background: C.card, borderRadius: 24, padding: '4px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: `5px solid ${GOLD}`, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14 }}>
      <Tex tex="2^7 = 128" size={56} />
      <span style={{ fontSize: 40, fontWeight: 800 }}>lists</span>
    </div>
  );
};

// ---------- intro ----------
const PRE = 'THTHTTH';
const ix = (i: number) => 505 + i * 130;
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const lose = wt(scene, 0, 'Two heads in a row');
  const p = ease(f, -10, 12);
  return (
    <Bg>
      <div style={{ position: 'absolute', left: 360, top: 150, width: 1200, height: 130, borderRadius: '24px 24px 0 0', background: 'repeating-linear-gradient(90deg, #ef4343 0 100px, #ffffff 100px 200px)', boxShadow: '0 6px 24px rgba(30,40,80,0.12)', opacity: p }} />
      <div style={{ position: 'absolute', left: 360, top: 280, width: 1200, height: 40, background: 'repeating-linear-gradient(90deg, #ef4343 0 100px, #ffffff 100px 200px)', clipPath: 'polygon(0 0, 100% 0, 100% 40%, 96% 100%, 88% 40%, 83% 100%, 75% 40%, 71% 100%, 63% 40%, 58% 100%, 50% 40%, 46% 100%, 38% 40%, 33% 100%, 25% 40%, 21% 100%, 13% 40%, 8% 100%, 0 40%)', opacity: p }} />
      <div style={{ position: 'absolute', left: 560, top: 350, width: 800, textAlign: 'center', fontSize: 104, fontWeight: 900, letterSpacing: 6, color: '#b91c1c', opacity: p }}>COIN GAME</div>
      {range(7).map((i) => <CoinSlot key={i} x={ix(i)} y={520} size={110} o={ease(f, 4, 10)} />)}
      {range(7).map((i) => {
        const t0 = Math.round(L * (0.1 + 0.055 * i));
        const opp = PRE[i] === 'H' ? 'T' : 'H';
        if (i === 5 && f >= lose) return <FlipCoin key={i} a="T" b="H" t0={lose} x={ix(i)} y={520} size={110} />;
        return f < t0 ? null : <FlipCoin key={i} a={opp} b={PRE[i]} t0={t0} x={ix(i)} y={520} size={110} />;
      })}
      <Touch x={ix(5)} y={520} i={0} j={1} size={110} gap={20} start={lose + 14} color={ERR} />
      <Tag x={(ix(5) + ix(6) + 110) / 2} y={660} center start={lose + 18} color={ERR} size={52}>LOSE</Tag>
      <Say x={ix(0) + 90} y={660} center start={at(scene, 0, 0.2)} size={48} color={C.muted}>7 flips</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCard x={120} y={135} w={1680} size={52} m1={at(scene, 0, 0.1)} m2={wt(scene, 1, 'What is the probability')} />
      <ChoiceRow x={150} y={430} items={CH(52)} size={52} start={() => -5} pulse={(i) => wt(scene, 1, 'Here are the choices') + 8 * i} />
      {range(7).map((i) => <CoinSlot key={i} x={505 + i * 130} y={680} size={110} o={ease(f, at(scene, 0, 0.3 + 0.05 * i), 10)} />)}
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (i: number) => 505 + i * 130;
  const l1 = at(scene, 0, 0);
  return (
    <Bg>
      <QCard x={120} y={135} w={1230} size={34} />
      {range(7).map((i) => <CoinSlot key={i} x={X(i)} y={330} size={110} />)}
      {range(7).map((i) => {
        const t0 = l1 + 6 + i * 7;
        const k = Math.floor(Math.max(0, f - t0) / 22);
        if (f < t0) return null;
        const a = (i + k) % 2 === 0 ? 'H' : 'T', b = a === 'H' ? 'T' : 'H';
        return <FlipCoin key={i} a={a} b={b} t0={t0 + k * 22} x={X(i)} y={330} size={110} />;
      })}
      {range(7).map((i) => <Say key={i} x={X(i) + 55} y={460} center start={at(scene, 0, 0.12 + 0.03 * i)} size={52} color={VIO}>×2</Say>)}
      <Chip128 start={wt(scene, 0, 'two to the seventh')} />
      <Tag x={960} y={540} center start={wt(scene, 0, 'all equally likely')} color={C.primary} size={46}>all equally likely</Tag>
      <Card x={160} y={680} w={1600} start={at(scene, 1, 0.05)} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Count the lists with no <span style={{ color: ERR }}>HH</span> touching
      </Card>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1150} size={42} />
    <ChoiceRow x={110} y={480} items={CH(48)} size={48} start={() => -5} gap={18} />
    <Chip128 start={-5} />
    <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
  </Bg>
);

// ---------- sol1-small ----------
const S1S: SceneComponent = ({ scene }) => {
  const l1 = (t: number) => at(scene, 0, t), l2 = (t: number) => at(scene, 1, t), l3 = (t: number) => at(scene, 2, t);
  const CY = 640;
  const L3A = ['HHH', 'HHT', 'HTH', 'HTT'], L3B = ['THH', 'THT', 'TTH', 'TTT'];
  const badSet = ['HHH', 'HHT', 'THH'];
  const boxes: Box[] = [
    { label: '1 flip', labelAt: wt(scene, 0, 'One flip'), val: '2', valAt: wt(scene, 0, 'two good lists') },
    { label: '2 flips', labelAt: l2(0.05), val: '3', valAt: wt(scene, 1, 'That leaves three') },
    { label: '3 flips', labelAt: l3(0.05), val: '5', valAt: wt(scene, 2, 'five are left') },
  ];
  return (
    <Bg>
      <Chip128 start={-5} />
      <Say x={740} y={130} start={l1(0.02)} end={l2(0)} size={40} color={C.muted} weight={800}>Seven flips is a lot, so start small</Say>
      {/* 1 flip */}
      <Say x={150} y={205} start={wt(scene, 0, 'One flip')} size={46} color={C.muted}>1 flip</Say>
      {['H', 'T'].map((s, k) => <ListRow key={s} str={s} x={150} y={290 + 80 * k} start={wt(scene, 0, 'heads or tails', 0) + 8 * k} ok={wt(scene, 0, 'two good lists')} />)}
      {/* 2 flips */}
      <Say x={470} y={205} start={l2(0.02)} size={46} color={C.muted}>2 flips</Say>
      {['HH', 'HT', 'TH', 'TT'].map((s, k) => (
        <ListRow key={s} str={s} x={470} y={290 + 80 * k} start={l2(0.1 + 0.05 * k)} ringAt={s === 'HH' ? wt(scene, 1, 'heads, heads breaks') : undefined} ringIJ={[0, 1]} bad={s === 'HH' ? wt(scene, 1, 'breaks the rule') : undefined} ok={s !== 'HH' ? wt(scene, 1, 'That leaves three') + 4 * k : undefined} />
      ))}
      {/* 3 flips */}
      <Say x={860} y={205} start={l3(0.02)} size={46} color={C.muted}>3 flips</Say>
      {[...L3A, ...L3B].map((s, k) => {
        const col = k < 4 ? 0 : 1, row = k % 4, bad = badSet.includes(s);
        const ringIJ: [number, number] = s === 'THH' ? [1, 2] : [0, 1];
        return (
          <ListRow key={s} str={s} x={860 + col * 370} y={290 + 80 * row} start={l3(0.08 + 0.025 * k)} ringAt={bad ? wt(scene, 2, 'Three of them') : undefined} ringIJ={ringIJ} bad={bad ? wt(scene, 2, 'two heads together') : undefined} />
        );
      })}
      <Tag x={1080} y={205} start={wt(scene, 2, 'Three of them')} color={ERR} size={40}>3 struck</Tag>
      <Chain y={CY} boxes={boxes} />
    </Bg>
  );
};

// ---------- sol1-ends ----------
const S1E: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  const CY = 640;
  const l5 = t(4);
  const gEnd = l5 + 2;
  const G_T = ['HTT', 'THT', 'TTT'], G_H = ['HTH', 'TTH'];
  const boxes: Box[] = [
    { label: '1 flip', labelAt: -20, val: '2', valAt: -20, ring: VIO, ringAt: t(0, 0.05), ringEnd: t(0, 0.4) },
    { label: '2 flips', labelAt: -20, val: '3', valAt: -20, ring: VIO, ringAt: t(0, 0.2), ringEnd: t(0, 0.5), color: VIO },
    { label: '3 flips', labelAt: -20, val: '5', valAt: -20, ring: VIO, ringAt: t(0, 0.35), ringEnd: t(0, 0.6), check: l5 + 14 },
    { val: '?', valAt: t(0, 0.45), labelAt: t(0, 0.45), dashed: true },
  ];
  const rings: { i: number; c: string; a: number }[] = [{ i: 1, c: VIO, a: t(3, 0.1) }, { i: 0, c: BLU, a: t(3, 0.55) }];
  return (
    <Bg>
      <Chip128 start={-5} />
      <Chain y={CY} boxes={boxes} />
      {rings.map((r) => <Ring key={r.i} i={r.i} y={CY} color={r.c} start={r.a} end={l5} />)}
      <Eq x={960} y={290} center size={104} start={l5 + 4} tex="3 + 2 = 5" />
      <Card x={160} y={150} w={1180} start={wt(scene, 4, 'So each new count')} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center' }}>
        new count = sum of the two counts before it
      </Card>
      {/* groups */}
      <Say x={160} y={185} start={t(0, 0.6)} end={gEnd} size={48} color={VIO}>ends in T</Say>
      <Say x={900} y={185} start={t(0, 0.7)} end={gEnd} size={48} color={BLU}>ends in H</Say>
      <Grp g={G_T} x={160} start={(k) => t(0, 0.65 + 0.06 * k)} end={gEnd} glow={t(1, 0.2)} boxFrom={t(1, 0.45)} boxTo={[0, 1]} />
      <Grp g={G_H} x={900} start={(k) => t(0, 0.75 + 0.06 * k)} end={gEnd} glow={t(2, 0.15)} boxFrom={t(2, 0.6)} boxTo={[0, 0]} silver={t(2, 0.2)} />
      <Tag x={400} y={330} start={t(1, 0.4)} end={t(3, 0)} color={VIO} size={40}>any good list</Tag>
      <Tag x={1150} y={290} start={t(2, 0.3)} end={t(3, 0)} color={C.muted} size={40}>must be T</Tag>
      <Tag x={1150} y={370} start={t(2, 0.6)} end={t(3, 0)} color={VIO} size={40}>any good list</Tag>
      <Say x={160} y={525} start={t(3, 0.1)} end={gEnd} size={40} color={VIO}>the 3 good 2-flip lists + T</Say>
      <Say x={900} y={525} start={t(3, 0.55)} end={gEnd} size={40} color={BLU}>the 2 good 1-flip lists + T H</Say>
    </Bg>
  );
};

const Ring: React.FC<{ i: number; y: number; color: string; start: number; end?: number }> = ({ i, y, color, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o < 0.01) return null;
  return <div style={{ position: 'absolute', left: chx(i) - 10, top: y - 10, width: CH_W + 20, height: CH_H + 20, boxSizing: 'border-box', borderRadius: 30, border: `8px solid ${color}`, opacity: o }} />;
};

/** A group of 3-flip lists: rows with a glowing last coin, plus violet outlines on coins boxTo[0]..[1]. */
const Grp: React.FC<{ g: string[]; x: number; start: (k: number) => number; end: number; glow: number; boxFrom: number; boxTo: [number, number]; silver?: number }> = ({ g, x, start, end, glow, boxFrom, boxTo, silver }) => {
  const f = useCurrentFrame();
  const o = 1 - ease(f, end, 10);
  const gl = ease(f, glow, 12);
  const sl = silver === undefined ? 0 : ease(f, silver, 12);
  return (
    <div style={{ opacity: o }}>
      {g.map((s, k) => {
        const y = 265 + 80 * k;
        const a = ease(f, start(k), 10);
        return (
          <div key={s}>
            {[...s].map((ch, i) => <Coin key={i} ch={ch} x={x + i * 74} y={y + (1 - a) * 16} size={64} o={a} glow={i === 2 ? gl : i === 1 ? sl : 0} />)}
            <Touch x={x} y={y} i={boxTo[0]} j={boxTo[1]} size={64} gap={10} start={boxFrom} color={VIO} dashed pad={7} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- sol1-build ----------
const S1B: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  const CY = 640;
  const V = ['2', '3', '5', '8', '13', '21', '34'];
  const w = (i: number, p: string, e = 1) => wt(scene, i, p, e);
  const vals = [-20, -20, -20, w(0, 'is eight'), w(0, 'is thirteen'), w(1, 'is twenty-one'), w(1, 'is thirty-four')];
  const labelAt = [-20, -20, -20, t(0, 0.05), w(0, 'Five flips', 0), t(1, 0.05), w(1, 'Seven flips', 0)];
  const boxes: Box[] = V.map((v, i) => ({ label: `${i + 1} flip${i ? 's' : ''}`, labelAt: labelAt[i], val: v, valAt: vals[i], glow: i === 6 ? vals[6] + 6 : undefined }));
  const l4 = t(3);
  return (
    <Bg>
      <Chip128 start={-5} />
      <Card x={160} y={150} w={1100} start={-10} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center' }}>
        new count = sum of the two counts before it
      </Card>
      <Chain y={CY} boxes={boxes} />
      <SumArcs y={CY} from={[1, 2]} to={3} start={t(0, 0.1)} end={t(1, 0)} />
      <SumArcs y={CY} from={[2, 3]} to={4} start={w(0, 'Five flips', 0)} end={t(1, 0)} />
      <SumArcs y={CY} from={[3, 4]} to={5} start={t(1, 0.1)} end={t(2, 0)} />
      <SumArcs y={CY} from={[4, 5]} to={6} start={w(1, 'Seven flips', 0)} end={t(2, 0)} />
      <EqRev x={960} y={265} center size={76} start={t(0, 0.05)} end={t(1, 0)} revAt={vals[3]} pre="3 + 5 =" post="8" />
      <EqRev x={960} y={375} center size={76} start={w(0, 'Five flips', 0)} end={t(1, 0)} revAt={vals[4]} pre="5 + 8 =" post="13" />
      <EqRev x={960} y={265} center size={76} start={t(1, 0.05)} end={t(2, 0)} revAt={vals[5]} pre="8 + 13 =" post="21" />
      <EqRev x={960} y={375} center size={76} start={w(1, 'Seven flips', 0)} end={t(2, 0)} revAt={vals[6]} pre="13 + 21 =" post="34" />
      <Arrow x0={1480} y0={630} x1={790} y1={460} start={w(2, 'thirty-four', 0)} end={l4} color={GOLD} />
      <Arrow x0={1560} y0={205} x1={790} y1={360} start={w(2, 'one hundred', 0)} end={l4} color={VIO} />
      <EqRev x={560} y={330} size={120} start={t(2, 0.3)} revAt={wt(scene, 3, 'seventeen over')} pre="\dfrac{34}{128}" post="=\ \dfrac{17}{64}" postColor={OK} />
      <Say x={945} y={335} center start={wt(scene, 3, 'Divide both by two')} size={42} color={ERR}>÷ 2</Say>
      <Say x={945} y={500} center start={wt(scene, 3, 'Divide both by two', 0.5)} size={42} color={ERR}>÷ 2</Say>
      <Confetti x={1560} y={440} start={t(3, 0) + scene.lines[3].frames - 8} seed={11} />
      <Answer x={1560} y={440} value="C" start={t(3, 0) + scene.lines[3].frames - 8} chime={CHIME} />
    </Bg>
  );
};

// ---------- sol2 ----------
const SW = 64, CS = 80, GP = 10, SY = 400, SX0 = 130;
const gapLayout = (t: number) => {
  const slot: number[] = [], coin: number[] = [];
  let x = SX0;
  for (let i = 0; i <= t; i++) {
    slot.push(x);
    x += SW + GP;
    if (i < t) {
      coin.push(x);
      x += CS + GP;
    }
  }
  return { slot, coin };
};
const GapRow: React.FC<{ t: number; y?: number; start: number; end?: number; hi?: number[]; hiAt?: number; nums?: number }> = ({ t, y = SY, start, end, hi = [], hiAt = 0, nums }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  const hl = ease(f, hiAt, 10);
  if (o < 0.01) return null;
  const { slot, coin } = gapLayout(t);
  return (
    <div style={{ opacity: o }}>
      {coin.map((x, i) => <Coin key={i} ch="T" x={x} y={y} size={CS} />)}
      {slot.map((x, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x, top: y, width: SW, height: CS, boxSizing: 'border-box', borderRadius: 16, border: `${hi.includes(i) ? 7 : 4}px ${hi.includes(i) ? 'solid' : 'dashed'} ${hi.includes(i) && hl > 0.3 ? VIO : C.muted}`, background: hi.includes(i) && hl > 0.3 ? C.violetSoft : 'transparent' }} />
          {nums !== undefined && <div style={{ position: 'absolute', left: x - 10, top: y + CS + 6, width: SW + 20, textAlign: 'center', fontSize: 40, fontWeight: 800, color: C.muted, opacity: ease(f, nums, 10) }}>{i + 1}</div>}
        </div>
      ))}
    </div>
  );
};
/** A head dropping into gap `g` of a t-tail row at frame `at`. */
const Head: React.FC<{ t: number; g: number; at: number; y?: number; end?: number; bounce?: boolean }> = ({ t, g, at: a, y = SY, end, bounce }) => {
  const f = useCurrentFrame();
  const { slot } = gapLayout(t);
  const p = ease(f, a, 12);
  const back = bounce ? ease(f, a + 16, 14) : 0;
  const o = (end === undefined ? 1 : 1 - ease(f, end, 8)) * (bounce ? 1 - ease(f, a + 26, 10) : 1);
  if (p <= 0.01 || o < 0.01) return null;
  const yy = y + 8 - (1 - p) * 220 - back * 150 + (bounce ? Math.sin(Math.PI * Math.min(1, back * 2)) * 0 : 0);
  return <Coin ch="H" x={slot[g] + SW / 2 - 32} y={yy} size={64} o={o} />;
};
const TALLY: [string, string][] = [['0', '1'], ['1', '7'], ['2', '15'], ['3', '10'], ['4', '1'], ['5', '0'], ['6', '0'], ['7', '0']];
const TX = 1290, TY = 215;
const TallyHead: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: TX, top: TY, width: 560, height: 66, opacity: o, display: 'flex', fontSize: 40, fontWeight: 900, color: C.muted, borderBottom: `5px solid ${C.line}`, boxSizing: 'border-box' }}>
      <div style={{ width: 220, textAlign: 'center' }}>heads</div>
      <div style={{ width: 340, textAlign: 'center' }}>lists</div>
    </div>
  );
};
const TallyRow: React.FC<{ k: number; start: number; gray?: boolean }> = ({ k, start, gray }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: TX, top: TY + 76 + k * 66, width: 560, height: 60, opacity: o * (gray ? 0.35 : 1), transform: `translateX(${(1 - o) * 30}px)`, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 900, background: gray ? 'transparent' : C.card, borderRadius: 14, color: gray ? C.muted : C.ink }}>
      <div style={{ width: 220, textAlign: 'center' }}>{TALLY[k][0]}</div>
      <div style={{ width: 340, textAlign: 'center', color: gray ? C.muted : k === 4 || true ? C.ink : C.ink }}>{TALLY[k][1]}</div>
    </div>
  );
};

const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, e = 0) => wt(scene, i, p, e);
  // line 3: zero heads then one head hopping through 7 gaps
  const hop0 = w(2, 'six tails make');
  const hopEnd = w(2, 'so seven lists');
  const hopStep = (hopEnd - hop0) / 7;
  const hopIdx = Math.max(-1, Math.min(6, Math.floor((f - hop0) / hopStep)));
  const gp = gapLayout(6);
  return (
    <Bg>
      <Chip128 start={-5} />
      <Say x={130} y={150} start={t(0, 0.05)} end={t(2, 0)} size={52}>Sort by number of heads</Say>
      <TallyHead start={t(0, 0.3)} />
      {/* L2 */}
      <GapRow t={3} start={t(1, 0.3)} end={t(2, 0)} />
      <Head t={3} g={1} at={w(1, 'one head per gap')} end={t(2, 0)} />
      <Head t={3} g={1} at={w(1, 'at most', 0)} end={t(2, 0)} bounce />
      <Tag x={130} y={530} start={w(1, 'one head per gap')} end={t(2, 0)} color={ERR} size={40}>one head per gap</Tag>
      {/* L3 */}
      <div style={{ position: 'absolute', left: SX0, top: SY, display: 'flex', gap: 12, opacity: ease(f, t(2, 0.02), 10) * (1 - ease(f, w(2, 'One head'), 8)) }}>
        {range(7).map((i) => <Coin key={i} ch="T" size={CS} inline />)}
      </div>
      <TallyRow k={0} start={w(2, 'just one list')} />
      <GapRow t={6} start={hop0 - 6} end={t(3, 0)} nums={hop0} />
      {hopIdx >= 0 && f < t(3, 0) && range(7).map((i) => (i <= hopIdx ? <Coin key={i} ch="H" x={gp.slot[i] + SW / 2 - 32} y={SY + 8} size={64} o={i === hopIdx ? 1 : 0.22} /> : null))}
      <Say x={1020} y={290} start={hop0} end={t(3, 0)} size={60} color={VIO}>×{Math.max(1, hopIdx + 1)}</Say>
      <TallyRow k={1} start={hopEnd} />
      {/* L4 */}
      <GapRow t={5} start={t(3, 0.02)} end={t(4, 0)} />
      <Head t={5} g={1} at={w(3, 'Pick two')} end={t(4, 0)} />
      <Head t={5} g={4} at={w(3, 'Pick two', 0.5)} end={t(4, 0)} />
      <Eq x={130} y={560} start={w(3, 'six times five')} end={t(4, 0)} size={68} tex="6 \times 5 \div 2 = 15" />
      <Tag x={130} y={660} start={w(3, "order doesn't matter")} end={t(4, 0)} color={VIO} size={40}>order doesn't matter</Tag>
      <TallyRow k={2} start={w(3, 'Fifteen')} />
      {/* L5 */}
      <GapRow t={4} start={t(4, 0.02)} end={t(5, 0)} hi={[1, 3]} hiAt={w(4, 'Pick the two gaps')} />
      {[0, 2, 4].map((g, i) => <Head key={g} t={4} g={g} at={t(4, 0.12 + 0.07 * i)} end={t(5, 0)} />)}
      <Eq x={130} y={560} start={w(4, 'five times four')} end={t(5, 0)} size={68} tex="5 \times 4 \div 2 = 10" />
      <TallyRow k={3} start={w(4, 'is ten')} />
      {/* L6 */}
      <GapRow t={3} start={t(5, 0.02)} end={t(6, 0)} />
      {[0, 1, 2, 3].map((g) => <Head key={g} t={3} g={g} at={w(5, 'every gap filled') + 5 * g} end={t(6, 0)} />)}
      <TallyRow k={4} start={w(5, 'Just one list')} />
      {/* L7 */}
      <GapRow t={2} start={t(6, 0.02)} end={t(7, 0)} />
      {[0, 1, 2].map((g) => <Head key={g} t={2} g={g} at={w(6, 'Five heads') + 5 * g} end={t(7, 0)} />)}
      {[0, 1].map((k) => <Coin key={k} ch="H" x={560 + k * 80} y={SY + 8} size={64} o={ease(f, w(6, 'only three gaps'), 10) * (1 - ease(f, t(7, 0), 8))} />)}
      <Tag x={530} y={500} start={w(6, 'only three gaps')} end={t(7, 0)} color={ERR} size={44}>won't fit</Tag>
      {[5, 6, 7].map((k, i) => <TallyRow key={k} k={k} gray start={w(6, 'it only gets worse') + 4 * i} />)}
      {/* L8 */}
      <Eq x={130} y={380} start={t(7, 0.05)} end={t(8, 0)} size={68} tex="1 + 7 + 15 + 10 + 1 = 34" />
      <Say x={130} y={510} start={w(7, 'Same answer')} end={t(8, 0)} size={56} color={OK}>Same answer!</Say>
      <div style={{ opacity: 1 - ease(f, t(8, 0), 8) }}><Tick x={530} y={525} start={w(7, 'Same answer')} /></div>
      {/* L9 */}
      <Card x={130} y={360} w={520} start={t(8, 0.1)} style={{ fontSize: 42, fontWeight: 800, textAlign: 'center' }}>Start small: any length</Card>
      <Card x={690} y={360} w={520} start={w(8, 'exact number of heads', 0) - 20} style={{ fontSize: 42, fontWeight: 800, textAlign: 'center' }} color={VIO}>Tails first: exact number of heads</Card>
    </Bg>
  );
};

// ---------- traps ----------
const TCY = 330;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, e = 0) => wt(scene, i, p, e);
  const V = ['2', '3', '5', '8', '13', '21', '34'];
  const base: Box[] = V.map((v, i) => ({ label: `${i + 1} flip${i ? 's' : ''}`, labelAt: -20, val: v, valAt: -20 }));
  const boxes: Box[] = base.map((b, i) => (i === 5 ? { ...b, ring: ERR, ringAt: t(0, 0.2), ringEnd: t(2, 0) } : b));
  boxes.push({ label: '8 flips', labelAt: w(2, 'one step too far', 0), val: '55', valAt: w(3, 'fifty-five', 0), dashed: true });
  const chainEnd = t(4, 0);
  const ex = (i: number) => 560 + i * 120;
  const bc = 300;
  return (
    <Bg>
      <Chip128 start={-5} end={t(7, 0)} />
      <ChoiceChip x={120} y={150} letter="A" value="21/128" start={t(0, 0)} end={t(2, 0)} />
      <ChoiceChip x={120} y={150} letter="D" value="55/128" start={t(2, 0)} end={t(4, 0)} />
      <ChoiceChip x={120} y={150} letter="E" value="17/32" start={t(4, 0)} end={t(6, 0)} />
      <ChoiceChip x={120} y={150} letter="B" value="1/4" start={t(6, 0)} end={t(8, 0)} />
      <div style={{ opacity: 1 - ease(f, chainEnd, 10) }}>
        <Chain y={TCY} boxes={boxes} />
      </div>
      {/* A */}
      <Arrow x0={chx(5) + 90} y0={TCY + 185} x1={chx(6) + 90} y1={TCY + 185} start={t(1, 0.05)} end={t(2, 0)} color={ERR} />
      <Cross x={(chx(5) + chx(6)) / 2 + 90} y={TCY + 185} start={t(1, 0.35)} end={t(2, 0)} size={64} />
      <Tag x={chx(6) + 60} y={TCY + 235} center start={w(1, 'But the question has')} end={t(2, 0)} color={ERR} size={40}>the question has 7 flips</Tag>
      {/* D */}
      <Eq x={960} y={560} center size={80} start={t(3, 0.1)} end={chainEnd} tex="21 + 34 = 55" />
      <Tag x={960} y={680} center start={w(3, "That's the count for EIGHT")} end={chainEnd} color={ERR} size={44}>8 flips, but we flip 7</Tag>
      {/* E */}
      <EqRev x={120} y={330} size={84} start={t(4, 0.12)} end={t(6, 0)} revAt={w(4, 'is thirty-four over two to the sixth', 1)} pre="\dfrac{34}{2^6}" post="=\ \dfrac{34}{64}\ =\ \dfrac{17}{32}" />
      <div style={{ opacity: 1 - ease(f, t(6, 0), 8) }}><RowStrike x={120} y={432} w={880} start={t(5, 0.1)} /></div>
      <Eq x={120} y={560} size={84} start={w(5, 'But seven flips')} end={t(6, 0)} color={OK} tex="2^7 = 128" />
      <Tag x={620} y={575} start={w(5, 'But seven flips')} end={t(6, 0)} color={OK} size={44}>7 flips</Tag>
      {/* B */}
      {range(7).map((i) => (i < 2 ? <Coin key={i} ch="H" x={ex(i)} y={310} size={80} o={ease(f, t(6, 0.35), 10) * (1 - ease(f, t(8, 0), 8))} /> : <CoinSlot key={i} x={ex(i)} y={310} size={80} o={ease(f, t(6, 0.35), 10) * (1 - ease(f, t(8, 0), 8))} />))}
      <Touch x={ex(0)} y={310} i={0} j={1} size={80} gap={40} start={w(6, 'just flips one and two')} end={t(8, 0)} color={VIO} />
      <Say x={ex(0) + 40} y={410} center start={w(6, 'flips one and two')} end={t(8, 0)} size={38} color={VIO}>flip 1</Say>
      <Say x={ex(1) + 40} y={410} center start={w(6, 'flips one and two')} end={t(8, 0)} size={38} color={VIO}>flip 2</Say>
      <Eq x={960} y={500} center size={84} start={w(6, 'one over two times')} end={t(8, 0)} tex="\dfrac{1}{2} \times \dfrac{1}{2} = \dfrac{1}{4}" />
      <Tag x={960} y={745} center start={w(7, 'BOTH heads')} end={t(8, 0)} color={VIO} size={42}>chance flips 1 and 2 are BOTH heads</Tag>
      {range(6).map((k) => <Touch key={k} x={ex(0)} y={310} i={k} j={k + 1} size={80} gap={40} start={w(7, 'no two heads touching') + 7 * k} end={w(7, 'no two heads touching') + 7 * k + 9} color={C.primary} pad={8} />)}
      <Say x={960} y={215} center start={w(7, 'no two heads touching')} end={t(8, 0)} size={48} color={C.primary}>no HH anywhere</Say>
      <div style={{ opacity: 1 - ease(f, t(8, 0), 8) }}><RowStrike x={600} y={600} w={720} start={t(7, 0.8)} /></div>
      {/* habit */}
      <Card x={160} y={150} w={1600} start={t(8, 0.05)} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Test your rule on tiny cases you can list by hand
      </Card>
      {['HT', 'TH', 'TT'].map((s, k) => <ListRow key={s} str={s} x={560} y={340 + 80 * k} start={t(8, 0.25 + 0.05 * k)} />)}
      {['H', 'T'].map((s, k) => <ListRow key={s} str={s} x={300} y={340 + 80 * k} start={t(8, 0.2 + 0.05 * k)} />)}
      {['HTT', 'THT', 'TTT', 'HTH', 'TTH'].map((s, k) => <ListRow key={s} str={s} x={900} y={340 + 80 * k} start={t(8, 0.3 + 0.05 * k)} />)}
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ start: number }> = ({ start }) => (
  <Card x={160} y={150} w={1600} start={start} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
    5 flips. Probability heads never comes up <span style={{ color: ERR }}>3 times</span> in a row?
  </Card>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (i: number) => 645 + i * 130;
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <Bg>
      <Card x={560} y={160} w={800} start={t(0, 0.05)} end={t(1, 0.0)} style={{ fontSize: 76, fontWeight: 900, textAlign: 'center', color: C.primary }}>Your turn!</Card>
      <VCard start={t(1, 0.05)} />
      {range(5).map((i) => <CoinSlot key={i} x={X(i)} y={500} size={110} o={ease(f, t(0, 0.3 + 0.08 * i), 10)} />)}
      {range(3).map((i) => <Coin key={i} ch="H" x={X(i)} y={500} size={110} o={ease(f, wt(scene, 1, 'THREE', 0), 10)} />)}
      <Touch x={X(0)} y={500} i={0} j={2} size={110} gap={20} start={wt(scene, 1, 'THREE', 0) + 8} color={ERR} />
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const X = (i: number) => 160 + i * 130;
  return (
    <Bg>
      <Card x={160} y={150} w={1250} start={-10} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        5 flips. Probability heads never comes up <span style={{ color: ERR }}>3 times</span> in a row?
      </Card>
      {range(5).map((i) => <CoinSlot key={i} x={X(i)} y={500} size={110} />)}
      <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
    </Bg>
  );
};

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, e = 0) => wt(scene, i, p, e);
  const CY = 380;
  const end6 = t(4, 0) + Math.round(scene.lines[4].frames * 0.92);
  const tiles = ['T', 'TH', 'THH'];
  const tAt = [w(0, 'end in tails'), w(0, 'in tails, heads,'), w(0, 'tails, heads, heads.')];
  const boxes: Box[] = [
    { label: '1 flip', labelAt: t(2, 0.02), val: '2', valAt: w(2, 'two lists') },
    { label: '2 flips', labelAt: w(2, 'Two flips'), val: '4', valAt: w(2, 'all four') },
    { label: '3 flips', labelAt: w(2, 'Three flips'), val: '7', valAt: w(2, "That's seven") },
    { label: '4 flips', labelAt: t(3, 0.02), val: '13', valAt: w(3, 'is thirteen') },
    { label: '5 flips', labelAt: w(3, 'Five flips'), val: '24', valAt: w(3, 'twenty-four') },
  ];
  const gone = t(4, 0);
  return (
    <Bg>
      {tiles.map((s, k) => (
        <VTile key={s} s={s} y={260 + 110 * k} start={tAt[k]} end={t(2, 0)} />
      ))}
      <Card x={160} y={150} w={1250} start={t(1, 0.05)} end={gone} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center' }}>
        new count = sum of the <span style={{ color: ERR }}>THREE</span> counts before it
      </Card>
      <div style={{ opacity: 1 - ease(f, gone, 10) }}>
        <Chain y={CY} boxes={boxes} />
      </div>
      <SumArcs y={CY} from={[0, 1, 2]} to={3} start={t(3, 0.1)} end={w(3, 'Five flips', 0)} />
      <SumArcs y={CY} from={[1, 2, 3]} to={4} start={w(3, 'Five flips', 0)} end={gone} />
      <div style={{ opacity: 1 - ease(f, w(3, 'Four flips'), 8) }}>
        <ListRow str="HHH" x={chx(2) + 20} y={CY + 170} size={56} start={w(2, 'minus heads')} bad={w(2, 'heads, heads, heads')} />
      </div>
      <EqRev x={chx(2) - 80} y={CY + 250} size={64} start={w(2, 'eight, minus')} end={w(3, 'Four flips', 0)} revAt={w(2, "That's seven")} pre="8 - 1 =" post="7" />
      <EqRev x={160} y={CY + 210} size={68} start={t(3, 0.05)} end={gone} revAt={w(3, 'is thirteen')} pre="2 + 4 + 7 =" post="13" />
      <EqRev x={160} y={CY + 310} size={68} start={w(3, 'Five flips')} end={gone} revAt={w(3, 'twenty-four')} pre="4 + 7 + 13 =" post="24" />
      <Eq x={160} y={170} size={80} start={t(4, 0.05)} end={t(5, 0)} tex="2^5 = 32" />
      <EqRev x={160} y={330} size={100} start={w(4, 'Twenty-four over')} end={t(5, 0)} revAt={w(4, 'three over four')} pre="\dfrac{24}{32}" post="=\ \dfrac{3}{4}" postColor={OK} />
      <Confetti x={1560} y={470} start={end6} seed={7} />
      <div style={{ opacity: 1 - ease(f, t(5, 0), 8) }}>
        <Answer x={1560} y={470} value="3/4" start={end6} chime={CHIME} />
      </div>
      <Say x={160} y={150} start={t(5, 0.02)} size={52}>Check the bad lists</Say>
      {['HHHHH', 'HHHHT', 'HHHTH', 'HHHTT'].map((str, k) => (
        <Bad key={str} str={str} x={160} y={240 + 80 * k} start={t(5, 0.12 + 0.05 * k)} ring={[0, 2]} free={[3, 4]} ringAt={w(5, 'heads, heads,', 0)} freeAt={w(5, 'two free flips')} />
      ))}
      <Eq x={570} y={350} start={w(5, 'two times two')} size={56} tex="2 \times 2 = 4" />
      {['THHHH', 'THHHT'].map((str, k) => (
        <Bad key={str} str={str} x={1000} y={240 + 80 * k} start={t(6, 0.05 + 0.05 * k)} ring={[0, 3]} free={[4, 4]} ringAt={t(6, 0.1)} freeAt={w(6, 'one free flip')} />
      ))}
      {['HTHHH', 'TTHHH'].map((str, k) => (
        <Bad key={str} str={str} x={1420} y={240 + 80 * k} start={t(6, 0.25 + 0.05 * k)} ring={[1, 4]} free={[0, 0]} ringAt={w(6, 'and a pair end')} freeAt={w(6, 'one free flip')} />
      ))}
      <Say x={1000} y={415} start={w(6, 'one free flip')} size={40} color={C.muted}>1 free flip</Say>
      <Say x={1420} y={415} start={w(6, 'one free flip', 1)} size={40} color={C.muted}>1 free flip</Say>
      <Eq x={160} y={560} start={w(6, 'Eight bad')} size={64} tex="4 + 2 + 2 = 8\ \text{bad}" />
      <Eq x={160} y={650} start={w(6, 'so twenty-four good')} size={64} color={OK} tex="32 - 8 = 24\ \text{good}" />
      <Tick x={780} y={665} start={w(6, 'twenty-four good', 1)} />
    </Bg>
  );
};
const VTile: React.FC<{ s: string; y: number; start: number; end: number }> = ({ s, y, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 8));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 230, top: y, opacity: o, display: 'flex', alignItems: 'center', gap: 20, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ width: 330, height: 84, boxSizing: 'border-box', borderRadius: 20, border: `5px dashed ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 800, color: VIO }}>any good list</div>
      {[...s].map((ch, i) => <Coin key={i} ch={ch} size={84} inline />)}
    </div>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  const V = ['2', '3', '5', '8', '13', '21', '34'];
  const boxes: Box[] = V.map((v, i) => ({ val: v, valAt: t(1, 0.3 + 0.07 * i), labelAt: t(1, 0.3 + 0.07 * i) }));
  return (
    <Bg>
      <Card x={160} y={150} w={1600} start={t(0, 0.1)} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
        Count the good lists by how they end
      </Card>
      <ListRow str="T" x={640} y={330} size={96} gap={16} start={t(0, 0.5)} />
      <ListRow str="TH" x={960} y={330} size={96} gap={16} start={t(0, 0.7)} />
      <Say x={590} y={350} center start={t(0, 0.5)} size={64} color={C.muted}>…</Say>
      <Say x={910} y={350} center start={t(0, 0.7)} size={64} color={C.muted}>…</Say>
      <Card x={160} y={500} w={1600} start={t(1, 0.1)} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
        No HH: new count = sum of the two before it
      </Card>
      <Chain y={640} boxes={boxes} hideLabels />
      <SignOff start={t(2, 0.1)} text="Grab a coin and test it!" />
    </Bg>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-small': S1S,
  'sol1-ends': S1E,
  'sol1-build': S1B,
  sol2: S2,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null);

// ---------- thumbnail: carnival awning, seven coins, one touching H H pair ringed and crossed out ----------
export const Thumb: React.FC = () => {
  const seq = 'THTTHHT', cx = (i: number) => 52 + i * 96;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">No <span style={{ color: ERR }}>HH</span></span>, <span key="b">Allowed?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {range(7).map((i) => <rect key={i} x={i * 97.2} y={40} width={97.2} height={110} fill={i % 2 ? '#ffffff' : '#ef4343'} stroke="#e3e6ee" strokeWidth={2} />)}
        {range(7).map((i) => <path key={i} d={`M ${i * 97.2} 150 h 97.2 a 48.6 40 0 0 1 -97.2 0 z`} fill={i % 2 ? '#ffffff' : '#ef4343'} stroke="#e3e6ee" strokeWidth={2} />)}
        {[...seq].map((c, i) => (
          <g key={i}>
            <circle cx={cx(i)} cy={330} r={44} fill={c === 'H' ? GOLD : '#cbd2d9'} stroke={c === 'H' ? '#c78f00' : '#8f99a5'} strokeWidth={7} />
            <text x={cx(i)} y={348} textAnchor="middle" fontSize={50} fontWeight={900} fill={c === 'H' ? '#6b4a00' : '#4b5563'}>{c}</text>
          </g>
        ))}
        <rect x={cx(4) - 58} y={262} width={cx(5) - cx(4) + 116} height={136} rx={68} fill="none" stroke={ERR} strokeWidth={12} />
        <circle cx={(cx(4) + cx(5)) / 2} cy={480} r={52} fill={ERR} />
        <path d={`M ${(cx(4) + cx(5)) / 2 - 24} 456 l 48 48 m 0 -48 l -48 48`} stroke="#fff" strokeWidth={14} strokeLinecap="round" />
      </svg>
    </ThumbFrame>
  );
};

/** A bad list: coins, a red ring on coins ring[0]..ring[1], and a glow on the free coins. */
const Bad: React.FC<{ str: string; x: number; y: number; start: number; ring: [number, number]; free: [number, number]; ringAt: number; freeAt: number }> = ({ str, x, y, start, ring, free, ringAt, freeAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  const gl = ease(f, freeAt, 12);
  return (
    <>
      {[...str].map((ch, i) => <Coin key={i} ch={ch} x={x + i * 74} y={y + (1 - o) * 16} size={64} o={o} glow={i >= free[0] && i <= free[1] ? gl : 0} />)}
      <Touch x={x} y={y} i={ring[0]} j={ring[1]} size={64} gap={10} start={ringAt} pad={7} />
    </>
  );
};
