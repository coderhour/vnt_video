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
  Arrow, Box, CH_H, CH_W, Chain, Coin, CoinSlot, FlipCoin, GOLD, ListRow, SumArcs, Tick, Touch, chx, range,
} from './coin';
import { Card, ChoiceChip, ChoiceRow, ERR, Eq, EqRev, OK, SLUG, Say, Tag, TICK, VIO, CHIME } from './parts';
import WORDS from './words.json';

export { SLUG };

const BLU = C.blue;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame where `phrase` starts (e = 0) or ends (e = 1) in line i (word timing, words.json). */
const wt = (s: Scene, i: number, phrase: string, e = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      const a = ws[k][1];
      const b = k + toks.length < ws.length ? ws[k + toks.length][1] : ws[ws.length - 1][1] + 12;
      return s.lines[i].from + Math.round(a + (b - a) * e);
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const FR = ['\\dfrac{13}{64}', '\\dfrac{17}{64}', '\\dfrac{5}{16}', '\\dfrac{21}{64}', '\\dfrac{17}{32}'];
const CH = (size: number) => FR.map((t, i) => <Tex key={i} tex={t} size={size} />);

const QText: React.FC<{ m1?: number; m2?: number }> = ({ m1, m2 }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <>
      <M on={m1}>Kai flips a fair coin 6 times.</M> What is the probability that he <M on={m2}>never gets heads on two flips in a row?</M>
    </>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number }> = ({ x, y, w, size, m1, m2 }) => (
  <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    <QText m1={m1} m2={m2} />
  </Card>
);

/** "2^6 = 64 lists" chip, top right. */
const Chip64: React.FC<{ start: number; end?: number; pulse?: number }> = ({ start, end, pulse }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  const pu = pulse === undefined ? 0 : ease(f, pulse, 8) * (1 - ease(f, pulse + 24, 14));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 1440, top: 130, scale: `${1 + 0.14 * pu}`, background: C.card, borderRadius: 24, padding: '4px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: `5px solid ${GOLD}`, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14 }}>
      <Tex tex="2^6 = 64" size={56} />
      <span style={{ fontSize: 48, fontWeight: 800 }}>lists</span>
    </div>
  );
};

// ---------- intro ----------
const PRE = 'HTH';
const sx = (i: number) => 580 + i * 130;
const KaiTag: React.FC<{ x: number; y: number; start: number; size?: number }> = ({ x, y, start, size = 56 }) => (
  <Tag x={x} y={y} center start={start} color={BLU} size={size}>Kai</Tag>
);
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = scene.lines[0].frames;
  const back = wt(scene, 0, 'back to back');
  return (
    <Bg>
      {/* notebook page */}
      <div style={{ position: 'absolute', left: 360, top: 180, width: 1200, height: 620, borderRadius: 28, background: 'repeating-linear-gradient(180deg, #ffffff 0 76px, #dbe6fb 76px 80px)', boxShadow: '0 6px 24px rgba(30,40,80,0.12)', opacity: ease(f, -10, 12) }} />
      <div style={{ position: 'absolute', left: 470, top: 180, width: 5, height: 620, background: '#f3a5a5', opacity: ease(f, -10, 12) }} />
      <KaiTag x={960} y={260} start={-5} size={88} />
      {range(6).map((i) => <CoinSlot key={i} x={sx(i)} y={470} size={110} o={ease(f, 4, 10)} />)}
      {range(3).map((i) => {
        const t0 = Math.round(L * (0.08 + 0.12 * i));
        const opp = PRE[i] === 'H' ? 'T' : 'H';
        return f < t0 ? null : <FlipCoin key={i} a={opp} b={PRE[i]} t0={t0} x={sx(i)} y={470} size={110} />;
      })}
      {[3, 4, 5].map((i) => <Say key={i} x={sx(i) + 55} y={488} center start={back} size={64} color={VIO} weight={900}>?</Say>)}
      <Say x={960} y={650} center start={wt(scene, 0, 'Six flips')} size={56} color={C.muted}>6 flips</Say>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCard x={120} y={135} w={1680} size={52} m1={at(scene, 0, 0.1)} m2={wt(scene, 1, 'never gets heads')} />
      <ChoiceRow x={470} y={430} items={CH(56)} size={56} start={() => -5} pulse={(i) => wt(scene, 1, 'Here are the choices') + 8 * i} />
      <KaiTag x={400} y={705} start={-5} />
      {range(6).map((i) => <CoinSlot key={i} x={sx(i)} y={680} size={110} o={ease(f, at(scene, 0, 0.3 + 0.05 * i), 10)} />)}
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l0 = at(scene, 0, 0), l1 = at(scene, 1, 0);
  const out = 1 - ease(f, l1, 10);
  const inn = ease(f, l1 + 8, 10);
  return (
    <Bg>
      <QCard x={120} y={135} w={1230} size={48} />
      <div style={{ opacity: out }}>
        {range(6).map((i) => <CoinSlot key={i} x={sx(i)} y={390} size={110} />)}
        {range(6).map((i) => {
          const t0 = l0 + 6 + i * 7;
          const k = Math.floor(Math.max(0, f - t0) / 22);
          if (f < t0) return null;
          const a = (i + k) % 2 === 0 ? 'H' : 'T', b = a === 'H' ? 'T' : 'H';
          return <FlipCoin key={i} a={a} b={b} t0={t0 + k * 22} x={sx(i)} y={390} size={110} />;
        })}
        {range(6).map((i) => <Say key={i} x={sx(i) + 55} y={515} center start={at(scene, 0, 0.12 + 0.03 * i)} size={52} color={VIO}>×2</Say>)}
        <Tag x={960} y={600} center start={wt(scene, 0, 'all equally likely')} color={C.primary} size={48}>all equally likely</Tag>
      </div>
      <Chip64 start={wt(scene, 0, 'two to the sixth')} />
      <div style={{ opacity: inn }}>
        <ListRow str="HTTHTH" x={660} y={370} size={88} gap={14} start={l1 + 8} ok={wt(scene, 1, 'no two heads', 1)} />
        <ListRow str="THHTTH" x={660} y={500} size={88} gap={14} start={l1 + 14} ringAt={wt(scene, 1, 'side by side')} ringIJ={[1, 2]} />
      </div>
      <Card x={160} y={680} w={1600} start={at(scene, 1, 0.05)} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Count the lists with no <span style={{ color: ERR }}>HH</span> touching
      </Card>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={200} w={1230} size={48} />
    <ChoiceRow x={110} y={520} items={CH(56)} size={56} start={() => -5} gap={16} />
    <Chip64 start={-5} />
    <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
  </Bg>
);

// ---------- sol1-small ----------
const S1S: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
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
      <Chip64 start={-5} />
      <Say x={640} y={130} start={l1(0.02)} end={l2(0)} size={48} color={C.muted} weight={800}>Six flips is a lot, so start small</Say>
      {/* six slots shrink away: too many flips to list at once */}
      <div style={{ opacity: 1 - ease(f, wt(scene, 0, 'One flip') - 12, 10) }}>
        {range(6).map((i) => <CoinSlot key={i} x={sx(i)} y={400} size={110} o={ease(f, l1(0.02) + 3 * i, 10)} />)}
      </div>
      {/* 1 flip */}
      <Say x={150} y={205} start={wt(scene, 0, 'One flip')} size={48} color={C.muted}>1 flip</Say>
      {['H', 'T'].map((s, k) => <ListRow key={s} str={s} x={150} y={290 + 80 * k} start={wt(scene, 0, 'heads or tails', 0) + 8 * k} ok={wt(scene, 0, 'two good lists')} />)}
      {/* 2 flips */}
      <Say x={470} y={205} start={l2(0.02)} size={48} color={C.muted}>2 flips</Say>
      {['HH', 'HT', 'TH', 'TT'].map((s, k) => (
        <ListRow key={s} str={s} x={470} y={290 + 80 * k} start={l2(0.1 + 0.05 * k)} ringAt={s === 'HH' ? wt(scene, 1, 'heads, heads breaks') : undefined} ringIJ={[0, 1]} bad={s === 'HH' ? wt(scene, 1, 'breaks the rule') : undefined} ok={s !== 'HH' ? wt(scene, 1, 'That leaves three') + 4 * k : undefined} />
      ))}
      {/* 3 flips */}
      <Say x={860} y={205} start={l3(0.02)} size={48} color={C.muted}>3 flips</Say>
      {[...L3A, ...L3B].map((s, k) => {
        const col = k < 4 ? 0 : 1, row = k % 4, bad = badSet.includes(s);
        const ringIJ: [number, number] = s === 'THH' ? [1, 2] : [0, 1];
        return (
          <ListRow key={s} str={s} x={860 + col * 370} y={290 + 80 * row} start={l3(0.08 + 0.025 * k)} ringAt={bad ? wt(scene, 2, 'Three of them') : undefined} ringIJ={ringIJ} bad={bad ? wt(scene, 2, 'two heads together') : undefined} ok={bad ? undefined : wt(scene, 2, 'five are left')} />
        );
      })}
      <Tag x={1100} y={186} start={wt(scene, 2, 'Three of them')} color={ERR} size={48}>3 struck</Tag>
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
      <Chip64 start={-5} />
      <Chain y={CY} boxes={boxes} />
      {rings.map((r) => <Ring key={r.i} i={r.i} y={CY} color={r.c} start={r.a} end={l5} />)}
      <EqRev x={960} y={290} center size={104} start={wt(scene, 4, 'Three plus two')} revAt={wt(scene, 4, 'five')} pre="3 + 2 =" post="5" />
      <Card x={160} y={150} w={1180} start={wt(scene, 4, 'So each new count')} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>
        new count = sum of the two counts before it
      </Card>
      {/* groups */}
      <Say x={160} y={185} start={t(0, 0.6)} end={gEnd} size={48} color={VIO}>ends in T</Say>
      <Say x={900} y={185} start={t(0, 0.7)} end={gEnd} size={48} color={BLU}>ends in H</Say>
      <Grp g={G_T} x={160} start={(k) => t(0, 0.65 + 0.06 * k)} end={gEnd} glow={t(1, 0.2)} boxFrom={t(1, 0.45)} boxTo={[0, 1]} />
      <Grp g={G_H} x={900} start={(k) => t(0, 0.75 + 0.06 * k)} end={gEnd} glow={t(2, 0.15)} boxFrom={t(2, 0.6)} boxTo={[0, 0]} silver={t(2, 0.2)} />
      <Tag x={400} y={330} start={t(1, 0.4)} end={t(3, 0)} color={VIO} size={48}>any good list</Tag>
      <Tag x={1150} y={255} start={t(2, 0.3)} end={t(3, 0)} color={C.muted} size={48}>must be T</Tag>
      <Tag x={1150} y={355} start={t(2, 0.6)} end={t(3, 0)} color={VIO} size={48}>any good list</Tag>
      <Say x={160} y={525} start={wt(scene, 3, 'the three good')} end={gEnd} size={48} color={VIO}>the 3 good 2-flip lists + T</Say>
      <Say x={900} y={525} start={wt(scene, 3, 'and the two')} end={gEnd} size={48} color={BLU}>the 2 good 1-flip lists + T H</Say>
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
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const CY = 640;
  const V = ['2', '3', '5', '8', '13', '21'];
  const w = (i: number, p: string, e = 1) => wt(scene, i, p, e);
  const vals = [-20, -20, -20, w(0, 'is eight'), w(0, 'is thirteen'), w(2, 'Twenty-one', 0)];
  const labelAt = [-20, -20, -20, t(0, 0.05), w(0, 'Five flips', 0), w(1, 'six flips', 0)];
  const boxes: Box[] = V.map((v, i) => ({ label: `${i + 1} flip${i ? 's' : ''}`, labelAt: labelAt[i], val: v, valAt: vals[i], glow: i === 5 ? vals[5] + 6 : undefined }));
  const reveal = w(4, 'Twenty-one over sixty-four', 0);
  const chime = lineEnd(scene, 4);
  const r = ease(f, reveal, 10);
  return (
    <Bg>
      <Chip64 start={-5} pulse={w(3, 'sixty-four', 0)} />
      <Card x={160} y={150} w={1200} start={-10} end={t(3, 0)} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>
        new count = sum of the two counts before it
      </Card>
      <Chain y={CY} boxes={boxes} />
      <SumArcs y={CY} from={[1, 2]} to={3} start={t(0, 0.1)} end={t(1, 0)} />
      <SumArcs y={CY} from={[2, 3]} to={4} start={w(0, 'Five flips', 0)} end={t(1, 0)} />
      <SumArcs y={CY} from={[3, 4]} to={5} start={t(1, 0.1)} end={t(3, 0)} />
      <EqRev x={760} y={285} center size={76} start={t(0, 0.05)} end={t(1, 0)} revAt={vals[3]} pre="3 + 5 =" post="8" />
      <EqRev x={760} y={395} center size={76} start={w(0, 'Five flips', 0)} end={t(1, 0)} revAt={vals[4]} pre="5 + 8 =" post="13" />
      <EqRev x={760} y={335} center size={96} start={w(1, 'eight plus', 0)} end={t(3, 0)} revAt={vals[5]} pre="8 + 13 =" post="21" />
      <div style={{ opacity: 1 - r }}>
        <Eq x={760} y={260} center size={120} start={t(3, 0.05)} tex="\dfrac{\phantom{21}}{64}" />
      </div>
      <Eq x={760} y={260} center size={120} start={reveal} color={OK} tex="\dfrac{21}{64}" />
      <Arrow x0={chx(5) + 90} y0={630} x1={830} y1={296} start={w(3, 'probability', 0)} end={t(4, 0)} color={GOLD} />
      <Confetti x={1400} y={370} start={chime} seed={11} />
      <Answer x={1400} y={370} value="D" start={chime} chime={CHIME} />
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
          {nums !== undefined && <div style={{ position: 'absolute', left: x - 10, top: y + CS + 6, width: SW + 20, textAlign: 'center', fontSize: 48, fontWeight: 800, color: C.muted, opacity: ease(f, nums, 10) }}>{i + 1}</div>}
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
const TALLY: [string, string][] = [['0', '1'], ['1', '6'], ['2', '10'], ['3', '4'], ['4', '0'], ['5', '0'], ['6', '0']];
const TX = 1290, TY = 260;
const TallyHead: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  return (
    <div style={{ position: 'absolute', left: TX, top: TY, width: 560, height: 66, opacity: o, display: 'flex', fontSize: 48, fontWeight: 900, color: C.muted, borderBottom: `5px solid ${C.line}`, boxSizing: 'border-box' }}>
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
      <div style={{ width: 340, textAlign: 'center', color: gray ? C.muted : C.ink }}>{TALLY[k][1]}</div>
    </div>
  );
};

const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, e = 0) => wt(scene, i, p, e);
  // line 2: zero heads then one head hopping through 6 gaps
  const hop0 = w(2, 'five tails make');
  const hopEnd = w(2, 'so six lists');
  const hopStep = (hopEnd - hop0) / 6;
  const hopIdx = Math.max(-1, Math.min(5, Math.floor((f - hop0) / hopStep)));
  const gp = gapLayout(5);
  // line 4: three heads, the one empty gap hops through the 4 places
  const e0 = w(4, 'Just one gap');
  const eEnd = w(4, 'four ways', 1);
  const empty = Math.max(0, Math.min(3, Math.floor((f - e0) / ((eEnd - e0) / 4))));
  return (
    <Bg>
      <Chip64 start={-5} />
      <Say x={130} y={160} start={t(0, 0.05)} end={t(2, 0)} size={52}>Sort by number of heads</Say>
      <TallyHead start={t(0, 0.3)} />
      <div style={{ opacity: 1 - ease(f, t(1, 0), 10) }}>
        {[['0 heads', 'TTTTTT'], ['1 head', 'THTTTT'], ['2 heads', 'HTTHTT']].map(([n, str], k) => (
          <div key={n}>
            <Say x={130} y={302 + 100 * k} start={w(0, 'how many heads') + 8 * k} size={48} color={C.muted}>{n}</Say>
            <ListRow str={str} x={400} y={300 + 100 * k} start={w(0, 'sort all') + 8 * k} />
          </div>
        ))}
      </div>
      {/* L1 */}
      <GapRow t={3} start={t(1, 0.3)} end={t(2, 0)} />
      <Head t={3} g={1} at={w(1, 'between')} end={t(2, 0)} />
      <Head t={3} g={1} at={w(1, 'at most')} end={t(2, 0)} bounce />
      <Tag x={130} y={530} start={w(1, 'one head per gap')} end={t(2, 0)} color={ERR} size={48}>one head per gap</Tag>
      {/* L2 */}
      <div style={{ position: 'absolute', left: SX0, top: SY, display: 'flex', gap: 12, opacity: ease(f, t(2, 0.02), 10) * (1 - ease(f, w(2, 'One head'), 8)) }}>
        {range(6).map((i) => <Coin key={i} ch="T" size={CS} inline />)}
      </div>
      <TallyRow k={0} start={w(2, 'just one list')} />
      <GapRow t={5} start={hop0 - 6} end={t(3, 0)} nums={hop0} />
      {hopIdx >= 0 && f < t(3, 0) && range(6).map((i) => (i <= hopIdx ? <Coin key={i} ch="H" x={gp.slot[i] + SW / 2 - 32} y={SY + 8} size={64} o={i === hopIdx ? 1 : 0.22} /> : null))}
      <Say x={1100} y={400} start={hop0} end={t(3, 0)} size={64} color={VIO}>×{Math.max(1, hopIdx + 1)}</Say>
      <TallyRow k={1} start={hopEnd} />
      {/* L3 */}
      <GapRow t={4} start={t(3, 0.02)} end={t(4, 0)} />
      <Head t={4} g={1} at={w(3, 'Pick two')} end={t(4, 0)} />
      <Head t={4} g={3} at={w(3, 'Pick two', 1)} end={t(4, 0)} />
      <EqRev x={130} y={560} start={w(3, 'five times four')} end={t(4, 0)} size={68} revAt={w(3, 'Ten')} pre="5 \times 4 \div 2 =" post="10" />
      <Tag x={130} y={680} start={w(3, "order doesn't matter")} end={t(4, 0)} color={VIO} size={48}>order doesn't matter</Tag>
      <TallyRow k={2} start={w(3, 'Ten')} />
      {/* L4 */}
      <GapRow t={3} start={t(4, 0.02)} end={t(5, 0)} />
      {f >= t(4, 0) && f < t(5, 0) && [0, 1, 2, 3].filter((g) => g !== (f < e0 ? 3 : empty)).map((g) => <Coin key={g} ch="H" x={gapLayout(3).slot[g]} y={SY + 8} size={64} o={ease(f, w(4, 'three tails', 0), 10)} />)}
      <Say x={130} y={560} start={e0} end={t(5, 0)} size={56} color={VIO}>empty gap: {empty + 1} of 4</Say>
      <TallyRow k={3} start={w(4, 'four ways')} />
      {/* L5 */}
      <GapRow t={2} start={t(5, 0.02)} end={t(6, 0)} />
      {[0, 1, 2].map((g) => <Head key={g} t={2} g={g} at={w(5, 'Four heads leave') + 5 * g} end={t(6, 0)} />)}
      <Coin ch="H" x={620} y={SY + 8} size={64} o={ease(f, w(5, 'only three gaps'), 10) * (1 - ease(f, t(6, 0), 8))} />
      <Tag x={580} y={500} start={w(5, 'only three gaps')} end={t(6, 0)} color={ERR} size={48}>won't fit</Tag>
      {[4, 5, 6].map((k, i) => <TallyRow key={k} k={k} gray start={w(5, 'it only gets worse') + 4 * i} />)}
      {/* L6 */}
      <EqRev x={130} y={380} start={t(6, 0.05)} end={t(7, 0)} size={76} revAt={w(6, 'twenty-one')} pre="1 + 6 + 10 + 4 =" post="21" />
      <Say x={130} y={510} start={w(6, 'Same answer')} end={t(7, 0)} size={56} color={OK}>Same answer!</Say>
      <div style={{ opacity: 1 - ease(f, t(7, 0), 8) }}><Tick x={560} y={525} start={w(6, 'Same answer')} /></div>
      {/* L7 */}
      <Card x={130} y={360} w={520} start={t(7, 0.1)} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>Start small: any length</Card>
      <Card x={690} y={360} w={520} start={w(7, 'exact number of heads') - 20} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }} color={VIO}>Tails first: exact number of heads</Card>
    </Bg>
  );
};

// ---------- traps ----------
const TCY = 360;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, e = 0) => wt(scene, i, p, e);
  const out = (i: number) => 1 - ease(f, t(i, 0), 8);
  const boxes: Box[] = ['2', '3', '5', '8', '13', '21'].map((v, i) => ({ label: `${i + 1} flip${i ? 's' : ''}`, labelAt: -20, val: v, valAt: -20, ring: ERR, ringAt: i === 4 ? t(0, 0.2) : undefined }));
  const seven: Box[] = [...boxes.map((b) => ({ ...b, ringAt: undefined })), { label: '7 flips', labelAt: w(3, 'SEVEN flips'), val: '34', valAt: w(3, 'good lists'), dashed: true }];
  // C: the all-tails list slips off the pile, then comes back
  const slip = ease(f, w(4, 'missed one list'), 14) - ease(f, w(5, 'never breaks'), 14);
  return (
    <Bg>
      <Chip64 start={-5} end={t(8, 0)} />
      <ChoiceChip x={120} y={150} letter="A" value="13/64" start={t(0, 0)} end={t(2, 0)} />
      <ChoiceChip x={120} y={150} letter="B" value="17/64" start={t(2, 0)} end={t(4, 0)} />
      <ChoiceChip x={120} y={150} letter="C" value="5/16" start={t(4, 0)} end={t(6, 0)} />
      <ChoiceChip x={120} y={150} letter="E" value="17/32" start={t(6, 0)} end={t(8, 0)} />
      {/* A */}
      <div style={{ opacity: out(2) }}>
        <Chain y={TCY} boxes={boxes} />
        <Arrow x0={chx(4) + 90} y0={TCY + 185} x1={chx(5) + 90} y1={TCY + 185} start={w(0, 'one step early')} color={ERR} />
      </div>
      <Tag x={chx(4) + 90} y={TCY + 230} center start={w(1, 'FIVE flips')} end={t(2, 0)} color={ERR} size={48}>5 flips: 13 good lists</Tag>
      <Tag x={chx(5) + 200} y={TCY - 100} center start={w(1, 'sixty-four counts')} end={t(2, 0)} color={VIO} size={48}>6 flips: 64 lists</Tag>
      {/* B */}
      {f >= t(2, 0) && f < t(4, 0) && (
        <>
          <Chain y={TCY} boxes={seven} />
          <SumArcs y={TCY} from={[4, 5]} to={6} start={w(3, 'thirteen plus')} color={ERR} />
        </>
      )}
      <EqRev x={120} y={600} size={88} start={w(2, 'seventeen over')} end={t(3, 0)} revAt={w(2, 'thirty-four')} pre="\dfrac{17}{64}" post="=\ \dfrac{34}{128}" />
      <EqRev x={120} y={620} size={80} start={w(3, 'thirteen plus')} end={t(4, 0)} revAt={w(3, 'good lists')} pre="13 + 21 =" post="34" />
      <Tag x={1200} y={630} start={w(3, 'out of one hundred')} end={t(4, 0)} color={ERR} size={52}>7 flips: 128 lists</Tag>
      {/* C */}
      <EqRev x={120} y={320} size={96} start={w(4, 'five over sixteen')} end={t(6, 0)} revAt={w(4, 'twenty over')} pre="\dfrac{5}{16}" post="=\ \dfrac{20}{64}" />
      <Card x={900} y={300} w={760} start={t(4, 0.4)} end={t(6, 0)} style={{ fontSize: 56, fontWeight: 900, textAlign: 'center' }}>
        good lists: {f < w(5, 'never breaks', 1) ? 20 : 21}
      </Card>
      {f >= t(4, 0.4) && f < t(6, 0) && (
        <div style={{ transform: `translate(${-120 * slip}px, ${150 * slip}px) rotate(${-9 * slip}deg)`, transformOrigin: '1250px 510px', position: 'absolute', left: 0, top: 0 }}>
          <ListRow str="TTTTTT" x={1010} y={470} size={80} gap={14} start={t(4, 0.4)} ok={w(5, 'never breaks', 1)} />
        </div>
      )}
      <Tag x={120} y={600} start={w(5, 'no heads at all')} end={t(6, 0)} color={C.primary} size={48}>all tails is good</Tag>
      {/* E */}
      <EqRev x={120} y={320} size={96} start={w(6, 'seventeen over')} end={t(8, 0)} revAt={w(6, 'thirty-four')} pre="\dfrac{17}{32}" post="=\ \dfrac{34}{64}" />
      <Eq x={1000} y={360} size={80} start={w(6, 'two to the sixth')} end={t(7, 0)} tex="2^6 = 64" />
      <Card x={160} y={600} w={760} start={w(7, 'good lists')} end={t(8, 0)} color={ERR} style={{ fontSize: 52, fontWeight: 900, textAlign: 'center' }}>
        34 good lists: 7 flips
      </Card>
      <Card x={1000} y={600} w={760} start={w(7, 'total for six')} end={t(8, 0)} color={VIO} style={{ fontSize: 52, fontWeight: 900, textAlign: 'center' }}>
        64 lists: 6 flips
      </Card>
      {/* habit */}
      <Card x={160} y={150} w={1600} start={t(8, 0.05)} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
        Test your rule on tiny cases you can list by hand
      </Card>
      {['HT', 'TH', 'TT'].map((s, k) => <ListRow key={s} str={s} x={760} y={340 + 80 * k} start={t(8, 0.25 + 0.05 * k)} />)}
      {['H', 'T'].map((s, k) => <ListRow key={s} str={s} x={550} y={340 + 80 * k} start={t(8, 0.2 + 0.05 * k)} />)}
      {['HTT', 'THT', 'TTT', 'HTH', 'TTH'].map((s, k) => <ListRow key={s} str={s} x={1050} y={340 + 80 * k} start={t(8, 0.3 + 0.05 * k)} />)}
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ start: number }> = ({ start }) => (
  <Card x={160} y={150} w={1600} start={start} style={{ fontSize: 54, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
    5 flips. Probability heads never comes up <span style={{ color: ERR }}>4 times</span> in a row?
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
      {range(4).map((i) => <Coin key={i} ch="H" x={X(i)} y={500} size={110} o={ease(f, wt(scene, 1, 'FOUR', 0), 10)} />)}
      <Touch x={X(0)} y={500} i={0} j={3} size={110} gap={20} start={wt(scene, 1, 'FOUR', 0) + 8} color={ERR} />
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => {
  const X = (i: number) => 160 + i * 130;
  return (
    <Bg>
      <Card x={160} y={150} w={1250} start={-10} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
        5 flips. Probability heads never comes up <span style={{ color: ERR }}>4 times</span> in a row?
      </Card>
      {range(5).map((i) => <CoinSlot key={i} x={X(i)} y={500} size={110} />)}
      <Countdown scene={scene} seconds={5} x={1620} y={590} tick={TICK} />
    </Bg>
  );
};

// ---------- variant-answer ----------
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, e = 0) => wt(scene, i, p, e);
  const CY = 380;
  const chime = lineEnd(scene, 6);
  const tiles = ['T', 'TH', 'THH', 'THHH'];
  const tAt = [w(0, 'last tail'), w(0, 'one'), w(0, 'two'), w(0, 'three heads')];
  const boxes: Box[] = [
    { label: '1 flip', labelAt: w(2, 'One flip'), val: '2', valAt: w(2, 'two lists') },
    { label: '2 flips', labelAt: w(2, 'Two flips'), val: '4', valAt: w(2, 'four') },
    { label: '3 flips', labelAt: w(2, 'Three flips'), val: '8', valAt: w(2, 'eight') },
    { label: '4 flips', labelAt: w(3, 'Four flips'), val: '15', valAt: w(3, 'fifteen') },
    { label: '5 flips', labelAt: w(4, 'Five flips'), val: '29', valAt: w(4, 'twenty-nine') },
  ];
  const gone = t(5, 0);
  const reveal = w(6, 'Twenty-nine');
  return (
    <Bg>
      {tiles.map((s, k) => (
        <VTile key={s} s={s} y={290 + 110 * k} start={tAt[k]} end={t(2, 0)} />
      ))}
      <Card x={160} y={150} w={1250} start={t(1, 0.05)} end={t(2, 0)} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>
        new count = sum of the <span style={{ color: ERR }}>FOUR</span> counts before it
      </Card>
      <div style={{ opacity: 1 - ease(f, gone, 10) }}>
        <Chain y={CY} boxes={boxes} />
      </div>
      <Tag x={chx(1) + 90} y={CY + 200} center start={w(2, 'all of them')} end={t(3, 0)} color={C.primary} size={48}>all good</Tag>
      {f >= t(3, 0) && f < t(4, 0) && <ListRow str="HHHH" x={chx(3) - 40} y={CY + 230} size={64} start={w(3, 'Take away')} bad={w(3, 'all heads')} />}
      <EqRev x={160} y={CY + 225} size={68} start={w(3, 'sixteen')} end={t(4, 0)} revAt={w(3, 'fifteen')} pre="16 - 1 =" post="15" />
      <SumArcs y={CY} from={[0, 1, 2, 3]} to={4} start={t(4, 0.05)} end={gone} />
      <EqRev x={160} y={CY + 240} size={72} start={w(4, 'two plus')} end={gone} revAt={w(4, 'twenty-nine')} pre="2 + 4 + 8 + 15 =" post="29" />
      <Eq x={160} y={200} size={88} start={w(5, 'two to the fifth')} tex="2^5 = 32" />
      <Say x={560} y={474} start={gone + 10} size={56} color={VIO}>29 good lists</Say>
      <Say x={560} y={624} start={w(5, 'thirty-two lists')} size={56} color={C.muted}>32 lists in all</Say>
      <div style={{ opacity: 1 - ease(f, reveal, 8) }}>
        <Eq x={160} y={420} size={120} start={w(5, 'So the probability')} tex="\dfrac{\phantom{29}}{32}" />
      </div>
      <Eq x={160} y={420} size={120} start={reveal} color={OK} tex="\dfrac{29}{32}" />
      <Confetti x={1400} y={470} start={chime} seed={7} />
      <Answer x={1400} y={470} value="✓" start={chime} chime={CHIME} />
    </Bg>
  );
};
const VTile: React.FC<{ s: string; y: number; start: number; end: number }> = ({ s, y, start, end }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (1 - ease(f, end, 8));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: 230, top: y, opacity: o, display: 'flex', alignItems: 'center', gap: 20, transform: `translateY(${(1 - o) * 14}px)` }}>
      <div style={{ width: 330, height: 84, boxSizing: 'border-box', borderRadius: 20, border: `5px dashed ${VIO}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: VIO }}>any good list</div>
      {[...s].map((ch, i) => <Coin key={i} ch={ch} size={84} inline />)}
    </div>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  const V = ['2', '3', '5', '8', '13', '21'];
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
      <Card x={160} y={500} w={1600} start={t(1, 0.1)} style={{ fontSize: 52, fontWeight: 800, textAlign: 'center', lineHeight: 1.35, padding: '22px 40px' }}>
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

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null);

// ---------- thumbnail: Kai's notebook, two known coins and four hidden ones ----------
export const Thumb: React.FC = () => {
  const seq = 'HT????', cx = (i: number) => 60 + i * 112;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Two in a</span>, <span key="b" style={{ color: ERR }}>Row?</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        <rect x={240} y={90} width={200} height={110} rx={55} fill={BLU} />
        <text x={340} y={168} textAnchor="middle" fontSize={68} fontWeight={900} fill="#fff">Kai</text>
        {[...seq].map((c, i) => (
          <g key={i}>
            <circle cx={cx(i)} cy={350} r={52} fill={c === 'H' ? GOLD : c === 'T' ? '#cbd2d9' : '#ffffff'} stroke={c === 'H' ? '#c78f00' : c === 'T' ? '#8f99a5' : '#7b61ff'} strokeWidth={8} strokeDasharray={c === '?' ? '16 10' : undefined} />
            <text x={cx(i)} y={372} textAnchor="middle" fontSize={62} fontWeight={900} fill={c === 'H' ? '#6b4a00' : c === 'T' ? '#4b5563' : '#7b61ff'}>{c}</text>
          </g>
        ))}
      </svg>
    </ThumbFrame>
  );
};
