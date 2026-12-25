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
  Arrow, Box, CH_H, CH_W, Chain, Coin, CoinRow, CoinSlot, Cross, FlipCoin, GOLD, ListRow, SumArcs, Tick, Touch, chx, range,
} from './coin';
import { Badge, Card, ChoiceChip, Chime, ChoiceRow, ERR, Eq, EqRev, OK, SLUG, Say, Tag, TICK, VIO, win, CHIME } from './parts';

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

const FR = ['\\dfrac{1}{4}', '\\dfrac{3}{8}', '\\dfrac{13}{32}', '\\dfrac{1}{2}', '\\dfrac{19}{32}'];
const CH = (size: number) => FR.map((t, i) => <Tex key={i} tex={t} size={size} />);
const X5 = (i: number) => 645 + i * 130; // five 110-px coins, centred

const QText: React.FC<{ m1?: number; m2?: number }> = ({ m1, m2 }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <>
      <M on={m1}>A fair coin is flipped 5 times.</M> <M on={m2}>What is the probability that heads never comes up two times in a row?</M>
    </>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number }> = ({ x, y, w, size, m1, m2 }) => (
  <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    <QText m1={m1} m2={m2} />
  </Card>
);

/** "2^5 = 32 lists" chip, top right. */
const Chip32: React.FC<{ start: number; end?: number }> = ({ start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 1400, top: 118, background: C.card, borderRadius: 24, padding: '4px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: `5px solid ${GOLD}`, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14 }}>
      <Tex tex="2^5 = 32" size={56} />
      <span style={{ fontSize: 40, fontWeight: 800 }}>lists</span>
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const tH = Math.round(L * 0.12), tT = Math.round(L * 0.22), tQ = Math.round(L * 0.45);
  return (
    <Bg>
      {range(5).map((i) => <CoinSlot key={i} x={X5(i)} y={420} size={110} o={ease(f, -10, 10)} />)}
      {f >= tH && <FlipCoin a="T" b="H" t0={tH} x={X5(0)} y={420} size={110} />}
      {f >= tT && <FlipCoin a="H" b="T" t0={tT} x={X5(1)} y={420} size={110} />}
      {[2, 3, 4].map((i) => (
        <Say key={i} x={X5(i) + 55} y={425} center start={tQ + 8 * (i - 2)} size={92} color={C.muted} weight={900}>?</Say>
      ))}
      <Say x={960} y={580} center start={at(scene, 0, 0.05)} size={52} color={C.muted}>5 flips</Say>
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
      {range(5).map((i) => <CoinSlot key={i} x={X5(i)} y={680} size={110} o={ease(f, at(scene, 0, 0.3 + 0.05 * i), 10)} />)}
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = at(scene, 0, 0);
  return (
    <Bg>
      <QCard x={120} y={135} w={1230} size={34} />
      {range(5).map((i) => <CoinSlot key={i} x={X5(i)} y={300} size={110} />)}
      {range(5).map((i) => {
        const t0 = l1 + 6 + i * 7;
        const k = Math.floor(Math.max(0, f - t0) / 22);
        if (f < t0) return null;
        const a = (i + k) % 2 === 0 ? 'H' : 'T', b = a === 'H' ? 'T' : 'H';
        return <FlipCoin key={i} a={a} b={b} t0={t0 + k * 22} x={X5(i)} y={300} size={110} />;
      })}
      {range(5).map((i) => <Say key={i} x={X5(i) + 55} y={430} center start={at(scene, 0, 0.12 + 0.03 * i)} size={52} color={VIO}>×2</Say>)}
      <Chip32 start={wt(scene, 0, 'two to the fifth')} />
      <Tag x={960} y={520} center start={wt(scene, 0, 'all equally likely')} color={C.primary} size={46}>all equally likely</Tag>
      <Card x={160} y={620} w={1600} start={at(scene, 1, 0.05)} style={{ fontSize: 50, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Count the lists with no <span style={{ color: ERR }}>HH</span> touching
      </Card>
      <ListRow str="HTTHT" x={420} y={750} size={80} gap={14} start={at(scene, 1, 0.45)} ok={at(scene, 1, 0.55)} />
      <ListRow str="THHTT" x={1060} y={750} size={80} gap={14} start={at(scene, 1, 0.6)} ringAt={at(scene, 1, 0.75)} ringIJ={[1, 2]} />
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={150} w={1150} size={42} />
    <ChoiceRow x={110} y={480} items={CH(48)} size={48} start={() => -5} gap={18} />
    <Chip32 start={-5} />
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
      <Chip32 start={-5} />
      <Say x={150} y={130} start={l1(0.02)} end={l2(0)} size={40} color={C.muted} weight={800}>Start small</Say>
      <Say x={150} y={205} start={wt(scene, 0, 'One flip')} size={46} color={C.muted}>1 flip</Say>
      {['H', 'T'].map((s, k) => <ListRow key={s} str={s} x={150} y={290 + 80 * k} start={wt(scene, 0, 'heads or tails', 0) + 8 * k} ok={wt(scene, 0, 'two good lists')} />)}
      <Say x={470} y={205} start={l2(0.02)} size={46} color={C.muted}>2 flips</Say>
      {['HH', 'HT', 'TH', 'TT'].map((s, k) => (
        <ListRow key={s} str={s} x={470} y={290 + 80 * k} start={l2(0.1 + 0.05 * k)} ringAt={s === 'HH' ? wt(scene, 1, 'heads, heads breaks') : undefined} ringIJ={[0, 1]} bad={s === 'HH' ? wt(scene, 1, 'breaks the rule') : undefined} ok={s !== 'HH' ? wt(scene, 1, 'That leaves three') + 4 * k : undefined} />
      ))}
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
      <Chip32 start={-5} />
      <Chain y={CY} boxes={boxes} />
      {rings.map((r) => <Ring key={r.i} i={r.i} y={CY} color={r.c} start={r.a} end={l5} />)}
      <Eq x={960} y={290} center size={104} start={l5 + 4} tex="3 + 2 = 5" />
      <Card x={160} y={150} w={1180} start={wt(scene, 4, 'So each new count')} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center' }}>
        new count = sum of the two counts before it
      </Card>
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
  const V = ['2', '3', '5', '8', '13'];
  const w = (i: number, p: string, e = 0) => wt(scene, i, p, e);
  const vals = [-20, -20, -20, w(0, 'is eight', 1), t(1, 0.1)];
  const labelAt = [-20, -20, -20, t(0, 0.05), w(0, 'One more step', 0)];
  const boxes: Box[] = V.map((v, i) => ({ label: `${i + 1} flip${i ? 's' : ''}`, labelAt: labelAt[i], val: v, valAt: vals[i], glow: i === 4 ? vals[4] + 6 : undefined }));
  const l4 = t(3);
  return (
    <Bg>
      <Chip32 start={-5} />
      <Card x={160} y={150} w={1100} start={-10} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center' }}>
        new count = sum of the two counts before it
      </Card>
      <Chain y={CY} boxes={boxes} />
      <SumArcs y={CY} from={[1, 2]} to={3} start={t(0, 0.1)} end={w(0, 'One more step', 0)} />
      <SumArcs y={CY} from={[2, 3]} to={4} start={w(0, 'five plus eight', 0)} end={t(2, 0)} />
      <EqRev x={960} y={265} center size={76} start={t(0, 0.05)} end={t(2, 0)} revAt={vals[3]} pre="3 + 5 =" post="8" />
      <EqRev x={960} y={375} center size={76} start={w(0, 'five plus eight', 0)} end={t(2, 0)} revAt={vals[4]} pre="5 + 8 =" post="13" />
      <Arrow x0={chx(4) + 90} y0={630} x1={700} y1={350} start={t(2, 0.1)} end={l4} color={GOLD} />
      <Eq x={560} y={300} size={96} start={t(2, 0.3)} end={l4} tex="\dfrac{?}{32}" />
      <Eq x={560} y={300} size={96} start={l4} color={OK} tex="\dfrac{13}{32}" />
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
const GapRow: React.FC<{ t: number; y?: number; start: number; end?: number; hi?: number[]; nums?: number }> = ({ t, y = SY, start, end, nums }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10) * (end === undefined ? 1 : 1 - ease(f, end, 8));
  if (o < 0.01) return null;
  const { slot, coin } = gapLayout(t);
  return (
    <div style={{ opacity: o }}>
      {coin.map((x, i) => <Coin key={i} ch="T" x={x} y={y} size={CS} />)}
      {slot.map((x, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x, top: y, width: SW, height: CS, boxSizing: 'border-box', borderRadius: 16, border: `4px dashed ${C.muted}` }} />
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
  const yy = y + 8 - (1 - p) * 220 - back * 150;
  return <Coin ch="H" x={slot[g] + SW / 2 - 32} y={yy} size={64} o={o} />;
};
const TALLY: [string, string][] = [['0', '1'], ['1', '5'], ['2', '6'], ['3', '1'], ['4', '0'], ['5', '0']];
const TX = 1290, TY = 240;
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
      <div style={{ width: 340, textAlign: 'center' }}>{TALLY[k][1]}</div>
    </div>
  );
};

const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, e = 0) => wt(scene, i, p, e);
  const hop0 = w(2, 'four tails make');
  const hopEnd = w(2, 'so five lists');
  const hopStep = (hopEnd - hop0) / 5;
  const hopIdx = Math.max(-1, Math.min(4, Math.floor((f - hop0) / hopStep)));
  const gp = gapLayout(4);
  return (
    <Bg>
      <Chip32 start={-5} />
      <Say x={130} y={150} start={t(0, 0.05)} end={t(2, 0)} size={52}>Sort by number of heads</Say>
      <TallyHead start={t(0, 0.3)} />
      {/* L1: tails first, one head per gap */}
      <GapRow t={3} start={t(1, 0.3)} end={t(2, 0)} />
      <Head t={3} g={1} at={w(1, 'one head per gap')} end={t(2, 0)} />
      <Head t={3} g={1} at={w(1, 'at most', 0)} end={t(2, 0)} bounce />
      <Tag x={130} y={530} start={w(1, 'one head per gap')} end={t(2, 0)} color={ERR} size={40}>one head per gap</Tag>
      {/* L2: zero heads, then one head hopping through 5 gaps */}
      <div style={{ position: 'absolute', left: SX0, top: SY, display: 'flex', gap: 12, opacity: ease(f, t(2, 0.02), 10) * (1 - ease(f, w(2, 'One head'), 8)) }}>
        {range(5).map((i) => <Coin key={i} ch="T" size={CS} inline />)}
      </div>
      <TallyRow k={0} start={w(2, 'just one list')} />
      <GapRow t={4} start={hop0 - 6} end={t(3, 0)} nums={hop0} />
      {hopIdx >= 0 && f < t(3, 0) && range(5).map((i) => (i <= hopIdx ? <Coin key={i} ch="H" x={gp.slot[i] + SW / 2 - 32} y={SY + 8} size={64} o={i === hopIdx ? 1 : 0.22} /> : null))}
      <Say x={900} y={290} start={hop0} end={t(3, 0)} size={60} color={VIO}>×{Math.max(1, hopIdx + 1)}</Say>
      <TallyRow k={1} start={hopEnd} />
      {/* L3: two heads */}
      <GapRow t={3} start={t(3, 0.02)} end={t(4, 0)} />
      <Head t={3} g={0} at={w(3, 'Pick two')} end={t(4, 0)} />
      <Head t={3} g={2} at={w(3, 'Pick two', 0.5)} end={t(4, 0)} />
      <EqRev x={130} y={560} size={68} start={w(3, 'four times three')} end={t(4, 0)} revAt={w(3, 'Six.')} pre="4 \times 3 \div 2 =" post="6" />
      <Tag x={130} y={660} start={w(3, "order doesn't matter")} end={t(4, 0)} color={VIO} size={40}>order doesn't matter</Tag>
      <TallyRow k={2} start={w(3, 'Six.')} />
      {/* L4: three heads fill every gap -> HTHTH */}
      <GapRow t={2} start={t(4, 0.02)} end={t(5, 0)} />
      {[0, 1, 2].map((g) => <Head key={g} t={2} g={g} at={w(4, 'every gap filled') + 5 * g} end={t(5, 0)} />)}
      <div style={{ opacity: 1 - ease(f, t(5, 0), 8) }}>
        <ListRow str="HTHTH" x={130} y={560} size={80} gap={14} start={w(4, 'Just one list')} />
      </div>
      <TallyRow k={3} start={w(4, 'Just one list')} />
      {/* L5: four or five heads never fit */}
      <GapRow t={1} start={t(5, 0.02)} end={t(6, 0)} />
      {[0, 1].map((g) => <Head key={g} t={1} g={g} at={w(5, 'Four heads leave') + 5 * g} end={t(6, 0)} />)}
      {[0, 1].map((k) => <Coin key={k} ch="H" x={470 + k * 80} y={SY + 8} size={64} o={ease(f, w(5, 'only two gaps'), 10) * (1 - ease(f, t(6, 0), 8))} />)}
      <Tag x={430} y={500} start={w(5, 'only two gaps')} end={t(6, 0)} color={ERR} size={44}>won't fit</Tag>
      {[4, 5].map((k, i) => <TallyRow key={k} k={k} gray start={w(5, 'and five leave') + 4 * i} />)}
      {/* L6: total */}
      <Eq x={130} y={380} start={t(6, 0.05)} end={t(7, 0)} size={68} tex="1 + 5 + 6 + 1 = 13" />
      <Say x={130} y={510} start={w(6, 'Same answer')} end={t(7, 0)} size={56} color={OK}>Same answer!</Say>
      <div style={{ opacity: 1 - ease(f, t(7, 0), 8) }}><Tick x={530} y={525} start={w(6, 'Same answer')} /></div>
      {/* L7 */}
      <Card x={130} y={360} w={520} start={t(7, 0.1)} style={{ fontSize: 42, fontWeight: 800, textAlign: 'center' }}>Start small: any length</Card>
      <Card x={690} y={360} w={520} start={w(7, 'exact number of heads', 0) - 20} style={{ fontSize: 42, fontWeight: 800, textAlign: 'center' }} color={VIO}>Tails first: exact number of heads</Card>
    </Bg>
  );
};

// ---------- traps ----------
const TCY = 330;
const PILE = ['HTHTH', 'HTHTT', 'HTTHT', 'HTTTH', 'HTTTT', 'THTHT', 'THTTH', 'THTTT', 'TTHTH', 'TTHTT', 'TTTHT', 'TTTTH', 'TTTTT'];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, e = 0) => wt(scene, i, p, e);
  const V = ['2', '3', '5', '8', '13'];
  const base: Box[] = V.map((v, i) => ({ label: `${i + 1} flip${i ? 's' : ''}`, labelAt: -20, val: v, valAt: -20 }));
  const boxes: Box[] = base.map((b, i) => (i === 3 ? { ...b, ring: ERR, ringAt: w(0, 'eight over'), ringEnd: t(2, 0) } : b));
  const chainEnd = t(2, 0);
  // B: the 13-list pile (12 + TTTTT slipping off and back)
  const px = (k: number) => 520 + Math.floor(k / 5) * 340, py = (k: number) => 300 + (k % 5) * 70;
  const slip = ease(f, w(2, 'missed one list'), 14) * (1 - ease(f, w(3, 'It counts'), 14));
  const pileO = ease(f, t(2, 0.15), 10) * (1 - ease(f, t(4, 0), 8));
  const rowsGood = PILE.slice(0, 12);
  return (
    <Bg>
      <Chip32 start={-5} end={t(7, 0)} />
      <ChoiceChip x={120} y={150} letter="A" value="1/4" start={t(0, 0)} end={t(2, 0)} />
      <ChoiceChip x={120} y={150} letter="B" value="3/8" start={t(2, 0)} end={t(4, 0)} />
      <ChoiceChip x={120} y={150} letter="D" value="1/2" start={t(4, 0)} end={t(7, 0)} />
      <ChoiceChip x={120} y={150} letter="E" value="19/32" start={t(7, 0)} />
      <div style={{ opacity: 1 - ease(f, chainEnd, 10) }}>
        <Chain y={TCY} boxes={boxes} />
      </div>
      {/* A */}
      <EqRev x={120} y={540} size={84} start={w(0, 'eight over')} end={chainEnd} revAt={w(0, 'thirty-two', 1)} pre="\dfrac{8}{32}" post="=\ \dfrac{1}{4}" />
      <Tag x={760} y={560} start={w(1, 'But thirty-two')} end={chainEnd} color={ERR} size={40}>32 = all 5-flip lists</Tag>
      {/* B */}
      <div style={{ opacity: pileO }}>
        {rowsGood.map((s, k) => <ListRow key={s} str={s} x={px(k)} y={py(k)} size={50} gap={8} start={t(2, 0.15 + 0.012 * k)} />)}
        <div style={{ transform: `translateY(${slip * 150}px)`, opacity: 1 - 0.55 * slip }}>
          <ListRow str="TTTTT" x={px(12)} y={py(12)} size={50} gap={8} start={t(2, 0.3)} />
        </div>
      </div>
      <EqRev x={120} y={330} size={84} start={w(2, 'twelve over')} end={t(4, 0)} revAt={w(2, 'twelve over', 1)} pre="\dfrac{12}{32}" post="" />
      <Tag x={px(12) - 30} y={py(12) + 240} start={w(2, 'missed one list')} end={w(3, 'It counts')} color={ERR} size={40}>TTTTT left out!</Tag>
      <div style={{ opacity: 1 - ease(f, t(4, 0), 8) }}><Tick x={px(12) + 290} y={py(12) + 2} start={w(3, 'It counts')} /></div>
      <Say x={120} y={570} start={w(3, 'no heads at all')} end={t(4, 0)} size={44} color={OK}>no heads, no HH</Say>
      {/* D */}
      <Eq x={120} y={330} size={84} start={t(4, 0.25)} end={t(7, 0)} tex="\dfrac{16}{32}" />
      <Say x={120} y={540} start={w(4, 'AT MOST two heads')} end={t(7, 0)} size={44} color={ERR}>at most 2 heads</Say>
      <Eq x={120} y={620} size={68} start={t(5, 0.05)} end={t(6, 0)} tex="1 + 5 + 10 = 16" />
      <Eq x={120} y={710} size={60} start={w(5, 'The ten')} end={t(6, 0)} tex="10 = 5 \times 4 \div 2" />
      <div style={{ opacity: 1 - ease(f, t(7, 0), 8) }}>
      <ListRow str="HHTTT" x={800} y={330} size={74} gap={10} start={t(6, 0.05)} ringAt={w(6, 'two heads can still')} ringIJ={[0, 1]} />
      <Tag x={1230} y={340} start={w(6, 'side by side')} end={t(7, 0)} color={ERR} size={38}>counted, but HH touch</Tag>
      <ListRow str="HTHTH" x={800} y={470} size={74} gap={10} start={t(6, 0.45)} />
      </div>
      <Tag x={1230} y={480} start={w(6, 'three heads can')} end={t(7, 0)} color={ERR} size={38}>left out, but it's good</Tag>
      {/* E */}
      <EqRev x={120} y={330} size={84} start={t(7, 0.05)} revAt={w(7, 'nineteen over')} pre="\dfrac{32 - 13}{32}" post="=\ \dfrac{19}{32}" />
      <ListRow str="THHTT" x={160} y={620} size={74} gap={10} start={w(7, 'two heads DO')} ringAt={w(7, 'DO come up')} ringIJ={[1, 2]} />
      <Tag x={640} y={635} start={w(7, 'DO come up')} color={ERR} size={40}>at least one HH</Tag>
      <Tag x={160} y={740} start={w(7, 'We want')} color={OK} size={44}>we want the opposite</Tag>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ start: number }> = ({ start }) => (
  <Card x={160} y={150} w={1600} start={start} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
    7 flips. Probability heads never comes up <span style={{ color: ERR }}>3 times</span> in a row?
  </Card>
);
const X7 = (i: number) => 505 + i * 130;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  return (
    <Bg>
      <Card x={560} y={160} w={800} start={t(0, 0.05)} end={t(1, 0.0)} style={{ fontSize: 76, fontWeight: 900, textAlign: 'center', color: C.primary }}>Your turn!</Card>
      <VCard start={t(1, 0.05)} />
      {range(7).map((i) => <CoinSlot key={i} x={X7(i)} y={500} size={110} o={ease(f, t(0, 0.3 + 0.08 * i), 10)} />)}
      {range(3).map((i) => <Coin key={i} ch="H" x={X7(i)} y={500} size={110} o={ease(f, wt(scene, 1, 'THREE', 0), 10)} />)}
      <Touch x={X7(0)} y={500} i={0} j={2} size={110} gap={20} start={wt(scene, 1, 'THREE', 0) + 8} color={ERR} />
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const X = (i: number) => 160 + i * 130;
  return (
    <Bg>
      <Card x={160} y={150} w={1250} start={-10} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        7 flips. Probability heads never comes up <span style={{ color: ERR }}>3 times</span> in a row?
      </Card>
      {range(7).map((i) => <CoinSlot key={i} x={X(i)} y={500} size={110} />)}
      <Countdown scene={scene} seconds={5} x={1570} y={600} tick={TICK} />
    </Bg>
  );
};

// ---------- variant-answer ----------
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
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, e = 0) => wt(scene, i, p, e);
  const CY = 380;
  const end7 = t(6, 0) + Math.round(scene.lines[6].frames * 0.92);
  const tiles = ['T', 'TH', 'THH'];
  const tAt = [w(0, 'end in tails'), w(0, 'in tails, heads,'), w(0, 'tails, heads, heads.')];
  const boxes: Box[] = [
    { label: '1 flip', labelAt: t(2, 0.02), val: '2', valAt: w(2, 'two lists') },
    { label: '2 flips', labelAt: w(2, 'Two flips'), val: '4', valAt: w(2, 'all four') },
    { label: '3 flips', labelAt: w(2, 'Three flips'), val: '7', valAt: w(2, "That's seven") },
    { label: '4 flips', labelAt: t(3, 0.02), val: '13', valAt: w(3, 'is thirteen') },
    { label: '5 flips', labelAt: w(3, 'Five flips'), val: '24', valAt: w(3, 'twenty-four') },
    { label: '6 flips', labelAt: t(4, 0.02), val: '44', valAt: w(4, 'is forty-four') },
    { label: '7 flips', labelAt: w(4, 'Seven flips'), val: '81', valAt: w(5, 'eighty-one', 0), glow: w(5, 'eighty-one', 0) + 6 },
  ];
  return (
    <Bg>
      {tiles.map((s, k) => (
        <VTile key={s} s={s} y={260 + 110 * k} start={tAt[k]} end={t(2, 0)} />
      ))}
      <Card x={160} y={150} w={1250} start={t(1, 0.05)} style={{ fontSize: 44, fontWeight: 800, textAlign: 'center' }}>
        new count = sum of the <span style={{ color: ERR }}>THREE</span> counts before it
      </Card>
      <Chain y={CY} boxes={boxes} />
      <SumArcs y={CY} from={[0, 1, 2]} to={3} start={t(3, 0.1)} end={w(3, 'Five flips', 0)} />
      <SumArcs y={CY} from={[1, 2, 3]} to={4} start={w(3, 'Five flips', 0)} end={t(4, 0)} />
      <SumArcs y={CY} from={[2, 3, 4]} to={5} start={t(4, 0.1)} end={w(4, 'Seven flips', 0)} />
      <SumArcs y={CY} from={[3, 4, 5]} to={6} start={w(4, 'Seven flips', 0)} end={t(5, 0.6)} />
      <div style={{ opacity: 1 - ease(f, w(3, 'Four flips'), 8) }}>
        <ListRow str="HHH" x={chx(2) + 20} y={CY + 170} size={56} start={w(2, 'minus heads')} bad={w(2, 'heads, heads, heads')} />
      </div>
      <EqRev x={chx(2) - 80} y={CY + 250} size={64} start={w(2, 'eight, minus')} end={w(3, 'Four flips', 0)} revAt={w(2, "That's seven")} pre="8 - 1 =" post="7" />
      <EqRev x={160} y={CY + 210} size={68} start={t(3, 0.05)} end={t(4, 0)} revAt={w(3, 'is thirteen')} pre="2 + 4 + 7 =" post="13" />
      <EqRev x={160} y={CY + 310} size={68} start={w(3, 'Five flips')} end={t(4, 0)} revAt={w(3, 'twenty-four')} pre="4 + 7 + 13 =" post="24" />
      <EqRev x={160} y={CY + 210} size={68} start={t(4, 0.05)} end={t(5, 0)} revAt={w(4, 'is forty-four')} pre="7 + 13 + 24 =" post="44" />
      <Eq x={160} y={CY + 310} size={68} start={w(4, 'Seven flips')} end={t(5, 0)} tex="13 + 24 + 44" />
      <Eq x={160} y={CY + 210} size={72} start={w(5, 'Seven flips make')} tex="2^7 = 128" />
      <Say x={160} y={CY + 310} start={w(5, 'eighty-one good')} size={52} color={C.muted}>81 good lists out of 128</Say>
      <Eq x={900} y={CY + 215} size={110} start={w(6, 'Eighty-one over')} color={OK} tex="\dfrac{81}{128}" />
      <Confetti x={1560} y={CY + 300} start={end7} seed={7} />
      <Badge x={1560} y={CY + 300} start={end7} text="81/128" />
      <Chime at={end7} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  const V = ['2', '3', '5', '8', '13'];
  const boxes: Box[] = V.map((v, i) => ({ val: v, valAt: t(0, 0.6 + 0.07 * i), labelAt: t(0, 0.6 + 0.07 * i) }));
  return (
    <Bg>
      <Card x={160} y={150} w={1600} start={t(0, 0.05)} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
        Count the good lists by how they end
      </Card>
      <ListRow str="T" x={640} y={330} size={96} gap={16} start={t(0, 0.25)} />
      <ListRow str="TH" x={960} y={330} size={96} gap={16} start={t(0, 0.4)} />
      <Say x={590} y={350} center start={t(0, 0.25)} size={64} color={C.muted}>…</Say>
      <Say x={910} y={350} center start={t(0, 0.4)} size={64} color={C.muted}>…</Say>
      <Card x={160} y={500} w={1600} start={t(0, 0.5)} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
        No HH: new count = sum of the two before it
      </Card>
      <Chain y={640} boxes={boxes} hideLabels />
      <SignOff start={t(1, 0.1)} text="Try it with real coins!" />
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

// ---------- thumbnail: five coins, H T and three unknowns ----------
export const Thumb: React.FC = () => {
  const cx = (i: number) => 64 + i * 128;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Spot the</span>, <span key="b" style={{ color: ERR }}>Streak?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {range(5).map((i) => {
          const c = i === 0 ? 'H' : i === 1 ? 'T' : '?';
          const known = c !== '?';
          return (
            <g key={i}>
              <circle cx={cx(i)} cy={300} r={58} fill={c === 'H' ? GOLD : c === 'T' ? '#cbd2d9' : '#ffffff'} stroke={c === 'H' ? '#c78f00' : c === 'T' ? '#8f99a5' : '#8f99a5'} strokeWidth={known ? 8 : 7} strokeDasharray={known ? undefined : '14 10'} />
              <text x={cx(i)} y={322} textAnchor="middle" fontSize={64} fontWeight={900} fill={c === 'H' ? '#6b4a00' : '#4b5563'}>{c}</text>
            </g>
          );
        })}
      </svg>
    </ThumbFrame>
  );
};
