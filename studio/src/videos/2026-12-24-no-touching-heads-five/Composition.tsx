import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti, Mark } from '../../lib/ui';
import {
  Arrow, Box, CH_H, CH_W, Chain, Coin, CoinSlot, Cross, FlipCoin, GOLD, ListRow, SumArcs, Tick, Touch, chx, range,
} from './coin';
import { Badge, Card, ChoiceChip, ChoiceRow, Chime, ERR, Eq, EqRev, OK, SLUG, Say, Tag, TICK, VIO, CHIME } from './parts';
import WORDS from './words.json';

export { SLUG };

const BLU = C.blue;
const T = String.raw;
const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

// ---------- word timing (words.json) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const w = (WORDS as unknown as Words)[`${s.id}:${i}`];
  if (!w) throw new Error(`no words for ${s.id}:${i}`);
  return w.flatMap(([t, f]) => t.toLowerCase().split('-').map((p): [string, number] => [p, f]));
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Frame (scene-relative) of the spoken phrase in line i: token k of it (negative = from the end), nth occurrence. Throws if absent. */
const wt = (s: Scene, i: number, phrase: string, k = 0, nth = 0) => {
  const ws = WS(s, i);
  const p = toks(phrase);
  let seen = 0;
  for (let a = 0; a + p.length <= ws.length; a++) {
    if (p.every((t, j) => ws[a + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[a + (k < 0 ? p.length + k : k)][1];
    }
  }
  throw new Error(`phrase "${phrase}" (#${nth}) not in line ${i} of ${s.id}`);
};
/** Frames of single words said in this order in line i (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string) => {
  const ws = WS(s, i);
  let cur = 0;
  return toks(words).map((w) => {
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

/** KaTeX pieces on one baseline, each fading in at its own frame (a total shows only when said). */
const Terms: React.FC<{ x: number; y: number; items: [string, number][]; size?: number; end?: number; color?: string; lastColor?: string; center?: boolean }> = ({
  x, y, items, size = 68, end, color = C.ink, lastColor, center,
}) => {
  const f = useCurrentFrame();
  const o = end === undefined ? 1 : 1 - ease(f, end, 10);
  if (o < 0.01 || f < items[0][1] - 1) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: size * 0.22, opacity: o, transform: center ? 'translateX(-50%)' : undefined }}>
      {items.map(([t, a], i) => (
        <div key={i} style={{ opacity: ease(f, a, 10), transform: `translateY(${(1 - ease(f, a, 10)) * 12}px)` }}>
          <Tex tex={t} size={size} color={i === items.length - 1 && lastColor ? lastColor : color} />
        </div>
      ))}
    </div>
  );
};

// ---------- question text ----------
const FR = [T`\dfrac{5}{16}`, T`\dfrac{11}{32}`, T`\dfrac{3}{8}`, T`\dfrac{13}{32}`, T`\dfrac{1}{2}`];
const CH = (size: number) => FR.map((t, i) => <Tex key={i} tex={t} size={size} />);

const QText: React.FC<{ m1?: number; m2?: number }> = ({ m1, m2 }) => {
  const M = ({ on, children }: { on?: number; children: React.ReactNode }) => (on === undefined ? <>{children}</> : <Mark on={on}>{children}</Mark>);
  return (
    <>
      <M on={m1}>A fair coin is flipped 5 times.</M> <M on={m2}>What is the probability that two heads never come up in a row?</M>
    </>
  );
};
const QCard: React.FC<{ x: number; y: number; w: number; size: number; m1?: number; m2?: number }> = ({ x, y, w, size, m1, m2 }) => (
  <Card x={x} y={y} w={w} start={-10} style={{ fontSize: size, fontWeight: 600, lineHeight: 1.3, padding: '20px 34px' }}>
    <QText m1={m1} m2={m2} />
  </Card>
);

/** "2^5 = 32 lists" chip. */
const Chip32: React.FC<{ start: number; end?: number; x?: number; y?: number }> = ({ start, end, x = 1400, y = 118 }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12) * (end === undefined ? 1 : 1 - ease(f, end, 10));
  if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 24, padding: '4px 28px', boxShadow: '0 6px 24px rgba(30,40,80,0.10)', border: `5px solid ${GOLD}`, opacity: o, transform: `translateY(${(1 - o) * 14}px)`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14 }}>
      <Tex tex="2^5 = 32" size={56} />
      <span style={{ fontSize: 48, fontWeight: 800 }}>lists</span>
    </div>
  );
};

/** All 5-flip lists with no two heads touching, TTTTT last. */
const GOOD5 = Array.from({ length: 32 }, (_, n) => n.toString(2).padStart(5, '0').replace(/0/g, 'T').replace(/1/g, 'H')).filter((s) => !s.includes('HH'));
const L13 = [...GOOD5.filter((s) => s !== 'TTTTT'), 'TTTTT'];
if (L13.length !== 13) throw new Error('13 good lists expected');

// ---------- intro: two heads try to touch, a spring pushes them apart ----------
const ix = (i: number) => 645 + i * 130;
const Spring: React.FC<{ x0: number; x1: number; y: number; o: number }> = ({ x0, x1, y, o }) => {
  const n = 9, dx = (x1 - x0) / n;
  const d = `M ${x0} ${y} ` + range(n).map((k) => `L ${x0 + dx * (k + 0.5)} ${y + (k % 2 ? 24 : -24)}`).join(' ') + ` L ${x1} ${y}`;
  return <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: o, pointerEvents: 'none' }}><path d={d} stroke={VIO} strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round" /></svg>;
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 470;
  const touch = wt(scene, 0, 'may touch', 1);
  const s0 = wt(scene, 0, 'five flips');
  const p1 = ease(f, touch - 12, 12);
  const p2 = ease(f, touch + 24, 14);
  const xb = ix(3) - 130 * (p1 - p2) + Math.sin(Math.PI * p2) * 22;
  const seq = ['T', 'H', '', 'H', 'T'];
  return (
    <Bg>
      {range(5).map((i) => <CoinSlot key={i} x={ix(i)} y={y} size={110} o={ease(f, s0 - 6, 10)} />)}
      {seq.map((c, i) => {
        if (!c || i === 3) return null;
        const t0 = s0 + 6 * i;
        return f < t0 ? null : <FlipCoin key={i} a={c === 'H' ? 'T' : 'H'} b={c} t0={t0} x={ix(i)} y={y} size={110} />;
      })}
      {f >= s0 + 18 && <FlipCoin a="T" b="H" t0={s0 + 18} x={xb} y={y} size={110} />}
      <Spring x0={ix(1) + 110} x1={xb} y={y + 55} o={ease(f, touch - 12, 8)} />
      <Touch x={ix(1)} y={y} i={0} j={1} size={110} gap={xb - ix(1) - 110} start={touch + 4} end={touch + 22} color={ERR} />
      <Tag x={ix(1) + 150} y={y + 160} center start={touch + 6} end={touch + 30} color={ERR} size={52}>No touching!</Tag>
      <Tick x={ix(2) + 27} y={y - 90} start={touch + 44} size={56} />
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCard x={120} y={135} w={1680} size={52} m1={at(scene, 0, 0.1)} m2={wt(scene, 1, 'what is the probability')} />
      <ChoiceRow x={150} y={430} items={CH(52)} size={52} start={() => -5} pulse={(i) => wt(scene, 1, 'here are the choices') + 8 * i} />
      {range(5).map((i) => <CoinSlot key={i} x={ix(i)} y={680} size={110} o={ease(f, at(scene, 0, 0.3 + 0.05 * i), 10)} />)}
    </Bg>
  );
};

// ---------- asked ----------
const FACE = 'THHTT';
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (i: number) => 1080 + i * 130;
  const l1 = at(scene, 0, 0), l2 = at(scene, 1, 0);
  const y = 350;
  return (
    <Bg>
      <QCard x={120} y={135} w={1680} size={48} />
      <ChoiceRow x={120} y={330} items={CH(48)} size={48} start={() => -5} gap={18} />
      {range(5).map((i) => <CoinSlot key={i} x={X(i)} y={y} size={100} />)}
      {range(5).map((i) => {
        const t0 = l1 + 6 + i * 7;
        if (f < t0) return null;
        if (f >= l2) {
          const k0 = Math.floor(Math.max(0, l2 - t0) / 22);
          const a = (i + k0) % 2 === 0 ? 'H' : 'T';
          return <FlipCoin key={i} a={a} b={FACE[i]} t0={l2 + 3 * i} x={X(i)} y={y} size={100} />;
        }
        const k = Math.floor((f - t0) / 22);
        const a = (i + k) % 2 === 0 ? 'H' : 'T', b = a === 'H' ? 'T' : 'H';
        return <FlipCoin key={i} a={a} b={b} t0={t0 + k * 22} x={X(i)} y={y} size={100} />;
      })}
      {range(5).map((i) => <Say key={i} x={X(i) + 50} y={460} center start={wt(scene, 0, 'heads or tails') + 4 * i} end={l2} size={48} color={VIO}>×2</Say>)}
      <Touch x={X(0)} y={y} i={1} j={2} size={100} gap={30} start={l2 + 28} color={ERR} />
      <Chip32 start={wt(scene, 0, 'two to the fifth')} x={160} y={550} />
      <Tag x={1180} y={562} start={wt(scene, 0, 'all equally likely')} color={C.primary} size={48}>all equally likely</Tag>
      <Card x={160} y={695} w={1600} start={at(scene, 1, 0.05)} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center', lineHeight: 1.3, padding: '14px 30px' }}>
        Count the lists with no <span style={{ color: ERR }}>HH</span> touching
      </Card>
    </Bg>
  );
};

// ---------- try1 ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard x={120} y={130} w={1180} size={48} />
    <ChoiceRow x={110} y={390} items={CH(48)} size={48} start={() => -5} gap={14} />
    {range(5).map((i) => <CoinSlot key={i} x={150 + i * 130} y={590} size={110} />)}
    <Countdown scene={scene} seconds={5} x={1570} y={575} tick={TICK} />
  </Bg>
);

// ---------- sol1-small ----------
const S1S: SceneComponent = ({ scene }) => {
  const l1 = (t: number) => at(scene, 0, t), l2 = (t: number) => at(scene, 1, t), l3 = (t: number) => at(scene, 2, t);
  const CY = 640;
  const L3A = ['HHH', 'HHT', 'HTH', 'HTT'], L3B = ['THH', 'THT', 'TTH', 'TTT'];
  const badSet = ['HHH', 'HHT', 'THH'];
  const boxes: Box[] = [
    { label: '1 flip', labelAt: wt(scene, 0, 'one flip'), val: '2', valAt: wt(scene, 0, 'two good lists') },
    { label: '2 flips', labelAt: l2(0.05), val: '3', valAt: wt(scene, 1, 'leaves three', 1) },
    { label: '3 flips', labelAt: l3(0.05), val: '5', valAt: wt(scene, 2, 'five are left') },
  ];
  return (
    <Bg>
      <Chip32 start={-5} />
      <Say x={540} y={130} start={l1(0.02)} end={l2(0)} size={48} color={C.muted} weight={800}>Start small, then build up</Say>
      <Say x={150} y={205} start={wt(scene, 0, 'one flip')} size={48} color={C.muted}>1 flip</Say>
      {['H', 'T'].map((s, k) => <ListRow key={s} str={s} x={150} y={284 + 86 * k} start={wt(scene, 0, 'heads or tails') + 8 * k} ok={wt(scene, 0, 'two good lists')} />)}
      <Say x={470} y={205} start={l2(0.02)} size={48} color={C.muted}>2 flips</Say>
      {['HH', 'HT', 'TH', 'TT'].map((s, k) => (
        <ListRow key={s} str={s} x={470} y={284 + 86 * k} start={l2(0.1 + 0.05 * k)} ringAt={s === 'HH' ? wt(scene, 1, 'heads heads breaks') : undefined} ringIJ={[0, 1]} bad={s === 'HH' ? wt(scene, 1, 'breaks the rule') : undefined} ok={s !== 'HH' ? wt(scene, 1, 'leaves three', 1) + 4 * k : undefined} />
      ))}
      <Say x={860} y={205} start={l3(0.02)} size={48} color={C.muted}>3 flips</Say>
      {[...L3A, ...L3B].map((s, k) => {
        const col = k < 4 ? 0 : 1, row = k % 4, bad = badSet.includes(s);
        const ringIJ: [number, number] = s === 'THH' ? [1, 2] : [0, 1];
        return (
          <ListRow key={s} str={s} x={860 + col * 370} y={284 + 86 * row} start={l3(0.08 + 0.025 * k)} ringAt={bad ? wt(scene, 2, 'three of them') : undefined} ringIJ={ringIJ} bad={bad ? wt(scene, 2, 'two heads together') : undefined} />
        );
      })}
      <Tag x={1040} y={186} start={wt(scene, 2, 'three of them')} color={ERR} size={48}>3 have HH</Tag>
      <Chain y={CY} boxes={boxes} />
    </Bg>
  );
};

// ---------- sol1-ends ----------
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
        const y = 265 + 88 * k;
        const a = ease(f, start(k), 10);
        return (
          <div key={s}>
            {[...s].map((ch, i) => <Coin key={i} ch={ch} x={x + i * 82} y={y + (1 - a) * 16} size={72} o={a} glow={i === 2 ? gl : i === 1 ? sl : 0} />)}
            <Touch x={x} y={y} i={boxTo[0]} j={boxTo[1]} size={72} gap={10} start={boxFrom} color={VIO} dashed pad={7} />
          </div>
        );
      })}
    </div>
  );
};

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
    { val: '?', valAt: t(0, 0.6), labelAt: t(0, 0.6), dashed: true },
  ];
  const rings: { i: number; c: string; a: number }[] = [{ i: 1, c: VIO, a: t(3, 0.1) }, { i: 0, c: BLU, a: t(3, 0.55) }];
  return (
    <Bg>
      <Chip32 start={-5} />
      <Chain y={CY} boxes={boxes} />
      {rings.map((r) => <Ring key={r.i} i={r.i} y={CY} color={r.c} start={r.a} end={l5} />)}
      <EqRev x={960} y={290} center size={104} start={wt(scene, 4, 'three plus two', 0)} revAt={wt(scene, 4, 'is five', 1)} pre="3 + 2 =" post="5" />
      <Card x={160} y={150} w={1180} start={wt(scene, 4, 'each new count')} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>
        new count = sum of the two counts before it
      </Card>
      <Say x={160} y={185} start={t(0, 0.6)} end={gEnd} size={48} color={VIO}>ends in T</Say>
      <Say x={900} y={185} start={t(0, 0.7)} end={gEnd} size={48} color={BLU}>ends in H</Say>
      <Grp g={G_T} x={160} start={(k) => t(0, 0.65 + 0.06 * k)} end={gEnd} glow={t(1, 0.2)} boxFrom={t(1, 0.45)} boxTo={[0, 1]} />
      <Grp g={G_H} x={900} start={(k) => t(0, 0.75 + 0.06 * k)} end={gEnd} glow={t(2, 0.15)} boxFrom={t(2, 0.6)} boxTo={[0, 0]} silver={t(2, 0.2)} />
      <Tag x={470} y={330} start={t(1, 0.4)} end={t(3, 0)} color={VIO} size={48}>any good list</Tag>
      <Tag x={1200} y={265} start={t(2, 0.3)} end={t(3, 0)} color={C.muted} size={48}>must be T (no HH)</Tag>
      <Tag x={1200} y={360} start={t(2, 0.6)} end={t(3, 0)} color={VIO} size={48}>any good list</Tag>
      <Say x={160} y={525} start={t(3, 0.1)} end={gEnd} size={48} color={VIO}>the 3 good 2-flip lists + T</Say>
      <Say x={900} y={525} start={t(3, 0.55)} end={gEnd} size={48} color={BLU}>the 2 good 1-flip lists + T H</Say>
    </Bg>
  );
};

// ---------- sol1-build ----------
const S1B: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  const CY = 640;
  const v8 = wt(scene, 0, 'is eight', 1), v13 = wt(scene, 1, 'thirteen');
  const boxes: Box[] = [
    { label: '1 flip', labelAt: -20, val: '2', valAt: -20 },
    { label: '2 flips', labelAt: -20, val: '3', valAt: -20 },
    { label: '3 flips', labelAt: -20, val: '5', valAt: -20 },
    { label: '4 flips', labelAt: t(0, 0.05), val: '8', valAt: v8 },
    { label: '5 flips', labelAt: wt(scene, 0, 'five flips'), val: '13', valAt: v13, glow: v13 + 6 },
  ];
  const reveal = wt(scene, 3, 'choice d', 1);
  return (
    <Bg>
      <Chip32 start={-5} />
      <Card x={160} y={150} w={1100} start={-10} end={t(2, 0)} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>
        new count = sum of the two counts before it
      </Card>
      <Chain y={CY} boxes={boxes} />
      <SumArcs y={CY} from={[1, 2]} to={3} start={t(0, 0.1)} end={t(1, 0)} />
      <SumArcs y={CY} from={[2, 3]} to={4} start={wt(scene, 0, 'five plus eight')} end={t(2, 0)} />
      <EqRev x={960} y={265} center size={76} start={t(0, 0.05)} end={t(2, 0)} revAt={v8} pre="3 + 5 =" post="8" />
      <Eq x={960} y={375} center size={76} start={wt(scene, 0, 'five plus eight')} end={v13} tex={T`5 + 8 =\ ?`} />
      <EqRev x={960} y={375} center size={76} start={v13 - 4} end={t(2, 0)} revAt={v13} pre="5 + 8 =" post="13" />
      <Card x={150} y={240} w={560} start={t(2, 0.05)} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center' }} color={OK}>13 good lists</Card>
      <Say x={740} y={260} start={wt(scene, 2, 'out of')} size={52} color={C.muted}>out of</Say>
      <Card x={920} y={240} w={620} start={wt(scene, 2, 'thirty two')} style={{ fontSize: 56, fontWeight: 800, textAlign: 'center' }}>32 lists in all</Card>
      <Eq x={760} y={390} size={90} start={wt(scene, 3, 'thirteen over thirty two')} tex={T`\dfrac{13}{32}`} color={OK} />
      <Confetti x={1560} y={550} start={reveal} seed={11} />
      <Answer x={1560} y={550} value="D" start={reveal} chime={CHIME} />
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
  const yy = y + 8 - (1 - p) * 220 - back * 150;
  return <Coin ch="H" x={slot[g] + SW / 2 - 32} y={yy} size={64} o={o} />;
};
const TALLY: [string, string][] = [['0', '1'], ['1', '5'], ['2', '6'], ['3', '1'], ['4', '0'], ['5', '0']];
const TX = 1290, TY = 240;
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
      <div style={{ width: 340, textAlign: 'center' }}>{TALLY[k][1]}</div>
    </div>
  );
};

const S2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, k = 0, nth = 0) => wt(scene, i, p, k, nth);
  // line 2: zero heads, then one head hopping through the 5 gaps
  const hop0 = w(2, 'five gaps');
  const hopEnd = w(2, 'so five lists');
  const hopStep = (hopEnd - hop0) / 5;
  const hopIdx = Math.max(-1, Math.min(4, Math.floor((f - hop0) / hopStep)));
  const gp = gapLayout(4);
  const [e1, e5, e6, e1b, e13] = sq(scene, 6, 'one five six one thirteen');
  return (
    <Bg>
      <Chip32 start={-5} />
      <Say x={130} y={150} start={t(0, 0.05)} end={t(2, 0)} size={52}>Sort by number of heads</Say>
      <TallyHead start={t(0, 0.3)} />
      {/* L1 */}
      <GapRow t={3} start={t(1, 0.3)} end={t(2, 0)} />
      <Head t={3} g={1} at={w(1, 'one head per gap')} end={t(2, 0)} />
      <Head t={3} g={1} at={w(1, 'at most')} end={t(2, 0)} bounce />
      <Tag x={130} y={530} start={w(1, 'one head per gap')} end={t(2, 0)} color={ERR} size={48}>one head per gap</Tag>
      {/* L2 */}
      <div style={{ position: 'absolute', left: SX0, top: SY, display: 'flex', gap: 12, opacity: ease(f, t(2, 0.02), 10) * (1 - ease(f, w(2, 'one head'), 8)) }}>
        {range(5).map((i) => <Coin key={i} ch="T" size={CS} inline />)}
      </div>
      <TallyRow k={0} start={w(2, 'just one list')} />
      <GapRow t={4} start={w(2, 'one head', 0) + 4} end={t(3, 0)} nums={hop0} />
      {hopIdx >= 0 && f < t(3, 0) && range(5).map((i) => (i <= hopIdx ? <Coin key={i} ch="H" x={gp.slot[i] + SW / 2 - 32} y={SY + 8} size={64} o={i === hopIdx ? 1 : 0.22} /> : null))}
      <Say x={960} y={290} start={hop0} end={t(3, 0)} size={60} color={VIO}>×{Math.max(1, hopIdx + 1)}</Say>
      <TallyRow k={1} start={hopEnd} />
      {/* L3 */}
      <GapRow t={3} start={t(3, 0.02)} end={t(4, 0)} />
      <Head t={3} g={0} at={w(3, 'pick two')} end={t(4, 0)} />
      <Head t={3} g={2} at={w(3, 'pick two', 1)} end={t(4, 0)} />
      <EqRev x={130} y={560} size={68} start={w(3, 'four times three')} end={w(4, 'three gaps')} revAt={w(3, 'six', 0, 0)} pre={T`4 \times 3 \div 2 =`} post="6" />
      <Tag x={130} y={680} start={w(3, "order doesn't matter")} end={w(4, 'three gaps')} color={VIO} size={48}>order doesn't matter</Tag>
      <TallyRow k={2} start={w(3, 'six', 0, 0)} />
      {/* L4 */}
      <GapRow t={2} start={t(4, 0.02)} end={t(5, 0)} />
      {[0, 1, 2].map((g) => <Head key={g} t={2} g={g} at={w(4, 'every gap filled') + 5 * g} end={t(5, 0)} />)}
      <TallyRow k={3} start={w(4, 'just one list')} />
      {/* L5 */}
      <GapRow t={1} start={t(5, 0.02)} end={w(5, 'five leave')} />
      {[0, 1, 2, 3].map((k) => <Coin key={k} ch="H" x={SX0 + k * 80} y={SY + 170} size={64} o={ease(f, w(5, 'four heads'), 10) * (1 - ease(f, w(5, 'five leave'), 8))} />)}
      <Cross x={SX0 + 4 * 80 + 30} y={SY + 202} start={w(5, 'only two gaps')} end={w(5, 'five leave')} size={64} />
      <Tag x={SX0 + 480} y={SY + 170} start={w(5, 'only two gaps')} end={w(5, 'five leave')} color={ERR} size={48}>4 heads won't fit</Tag>
      {[0, 1, 2, 3, 4].map((k) => <Coin key={k} ch="H" x={SX0 + k * 80} y={SY} size={64} o={ease(f, w(5, 'five leave'), 10) * (1 - ease(f, t(6, 0), 8))} />)}
      <div style={{ opacity: 1 - ease(f, t(6, 0), 8) }}>
        <Touch x={SX0} y={SY} i={0} j={4} size={64} gap={16} start={w(5, 'no tails')} color={ERR} />
        <Tag x={SX0} y={SY + 100} start={w(5, 'no tails')} color={ERR} size={48}>no tails: all touch</Tag>
      </div>
      {[4, 5].map((k, i) => <TallyRow key={k} k={k} gray start={w(5, 'never fit') + 4 * i} />)}
      {/* L6 */}
      <Terms x={130} y={380} size={68} items={[['1', e1], ['+', e5 - 6], ['5', e5], ['+', e6 - 6], ['6', e6], ['+', e1b - 6], ['1', e1b], ['=', e13 - 6], ['13', e13]]} lastColor={OK} />
      <Say x={130} y={510} start={w(6, 'same answer')} size={56} color={OK}>Same answer!</Say>
      <Tick x={580} y={525} start={w(6, 'same answer')} />
    </Bg>
  );
};

// ---------- traps ----------
const LC = 84, LX = (c: number) => 100 + c * 430, LY = (r: number) => 280 + r * LC;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, k = 0, nth = 0) => wt(scene, i, p, k, nth);
  const pos = (k: number): [number, number] => (k < 4 ? [0, k] : k < 7 ? [1, k - 4] : k < 10 ? [2, k - 7] : k < 12 ? [3, k - 10] : [3, 2]);
  const ghost = ease(f, w(0, 'missed one list'), 10) * (1 - ease(f, w(1, 'all tails'), 6));
  return (
    <Bg>
      <ChoiceChip x={120} y={140} letter="C" value="3/8" start={w(0, 'choice')} end={t(2, 0)} />
      <ChoiceChip x={120} y={140} letter="E" value="1/2" start={w(2, 'choice')} end={t(4, 0)} />
      <ChoiceChip x={120} y={140} letter="B" value="11/32" start={w(4, 'choice')} end={t(6, 0)} />
      <ChoiceChip x={120} y={140} letter="A" value="5/16" start={w(6, 'choice')} />
      {/* C: the 13 lists with TTTTT missing, then added */}
      <div style={{ opacity: 1 - ease(f, t(2, 0), 10) }}>
        {L13.map((s, k) => {
          const [c, r] = pos(k);
          return <ListRow key={s} str={s} x={LX(c)} y={LY(r)} start={s === 'TTTTT' ? w(1, 'all tails') : t(0, 0.08 + 0.04 * Math.min(k, 11))} />;
        })}
        {ghost > 0.01 && <div style={{ position: 'absolute', left: LX(3), top: LY(2), width: 400, height: 72, boxSizing: 'border-box', borderRadius: 36, border: `5px dashed ${ERR}`, opacity: ghost }} />}
        <Tick x={LX(3) + 414} y={LY(2) + 14} start={w(1, 'never breaks')} />
        <EqRev x={600} y={560} size={72} start={w(0, 'twelve over')} revAt={w(0, 'twelve over')} pre={T`\dfrac{3}{8} =`} post={T`\dfrac{12}{32}`} />
        <Tag x={1000} y={560} start={w(1, 'no heads')} color={OK} size={48}>no heads, so it counts</Tag>
      </div>
      {/* E */}
      <EqRev x={120} y={300} size={84} start={w(2, 'one over two')} end={t(3, 0)} revAt={w(2, 'sixteen over')} pre={T`\dfrac{1}{2} =`} post={T`\dfrac{16}{32}`} />
      <Terms x={900} y={290} size={84} end={t(4, 0)} items={[['8', w(2, 'the eight')], [T`{}\times 2`, w(2, 'doubled')], ['= 16', w(2, 'doubled') + 4]]} />
      <Say x={900} y={410} start={w(2, 'good lists')} end={t(4, 0)} size={48} color={C.muted}>8 good lists for 4 flips</Say>
      <div style={{ opacity: 1 - ease(f, t(4, 0), 8) }}>
      {['HTTH', 'THTH', 'TTTH'].map((s, k) => (
        <div key={s}>
          <ListRow str={s} x={160} y={290 + 100 * k} start={w(3, 'three of those')} />
          <Coin ch="H" x={160 + 4 * 82} y={290 + 100 * k} size={72} o={ease(f, w(3, 'another head'), 10) * (1 - ease(f, t(4, 0), 8))} glow={0} ring={ERR} />
          <Touch x={160} y={290 + 100 * k} i={3} j={4} size={72} gap={10} start={w(3, 'another head')} end={t(4, 0)} color={ERR} pad={6} />
          <Cross x={160 + 5 * 82 + 40} y={290 + 100 * k + 36} start={w(3, 'another head') + 6} end={t(4, 0)} size={48} />
        </div>
      ))}
      </div>
      <Terms x={900} y={530} size={84} end={w(4, 'eleven')} items={[['16', w(3, 'sixteen minus')], ['-', w(3, 'minus')], ['3', w(3, 'minus three', 1)], ['=', w(3, 'is thirteen')], ['13', w(3, 'is thirteen', 1)]]} lastColor={OK} />
      {/* B */}
      <div style={{ opacity: 1 - ease(f, t(5, 0), 8) }}>
        <ListRow str="HTTTH" x={760} y={330} start={w(4, 'what') + 8} bad={w(4, 'banned')} />
        <ListRow str="HTHTH" x={760} y={420} start={w(4, 'what') + 14} bad={w(4, 'banned') + 6} />
        <Eq x={960} y={520} center size={84} start={w(4, 'banned') + 14} tex="13 - 2 = 11" />
      </div>
      <div style={{ opacity: 1 - ease(f, t(6, 0), 8) }}>
        <ListRow str="HTTTH" x={760} y={330} start={t(5, 0) - 4} ok={w(5, "aren't side by side")} />
      </div>
      <Say x={796} y={430} center start={w(5, 'flip one')} end={t(6, 0)} size={48} color={VIO}>flip 1</Say>
      <Say x={1124} y={430} center start={w(5, 'flip five')} end={t(6, 0)} size={48} color={VIO}>flip 5</Say>
      {/* A */}
      <ListRow str="HHTTT" x={380} y={330} start={w(6, 'exactly two heads')} ringAt={w(6, 'touching or not')} ringIJ={[0, 1]} />
      <ListRow str="HTHTT" x={1100} y={330} start={w(6, 'exactly two heads')} ok={w(6, 'or not')} />
      <Say x={580} y={430} center start={w(6, 'exactly two heads')} size={48} color={C.muted}>2 heads</Say>
      <Say x={1300} y={430} center start={w(6, 'exactly two heads')} size={48} color={C.muted}>2 heads</Say>
      <Eq x={580} y={563} center size={72} start={w(6, 'two heads')} tex={T`5 \times 4 \div 2 = 10`} />
      <Eq x={1300} y={528} center size={72} start={w(6, 'two heads') + 10} tex={T`\dfrac{10}{32} = \dfrac{5}{16}`} />
      <Tag x={960} y={738} center start={w(6, 'wrong question')} color={ERR} size={52}>a different question</Tag>
    </Bg>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; size: number; start: number; three: number }> = ({ x, y, w, size, start, three }) => {
  const f = useCurrentFrame();
  return (
    <Card x={x} y={y} w={w} start={start} style={{ fontSize: size, fontWeight: 800, textAlign: 'center', lineHeight: 1.3 }}>
      6 flips. Probability heads never comes up <span style={{ color: f >= three ? ERR : C.ink }}>3 times</span> in a row?
    </Card>
  );
};
const VX = (i: number) => 580 + i * 130;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const three = wt(scene, 1, 'three');
  return (
    <Bg>
      <Card x={560} y={160} w={800} start={t(0, 0.05)} end={t(1, 0)} style={{ fontSize: 76, fontWeight: 900, textAlign: 'center', color: C.primary }}>Your turn!</Card>
      <VCard x={160} y={150} w={1600} size={54} start={t(1, 0.05)} three={three} />
      {range(6).map((i) => <CoinSlot key={i} x={VX(i)} y={500} size={110} o={ease(f, wt(scene, 0, 'six times') + 4 * i, 10)} />)}
      {range(3).map((i) => <Coin key={i} ch="H" x={VX(i)} y={500} size={110} o={ease(f, three, 10)} />)}
      <Touch x={VX(0)} y={500} i={0} j={2} size={110} gap={20} start={three + 8} color={ERR} />
    </Bg>
  );
};

const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <Card x={160} y={150} w={1150} start={-10} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3 }}>
      6 flips. Probability heads never comes up <span style={{ color: ERR, whiteSpace: 'nowrap' }}>3 times</span> in a row?
    </Card>
    {range(6).map((i) => <CoinSlot key={i} x={140 + i * 120} y={500} size={100} />)}
    <Countdown scene={scene} seconds={5} x={1570} y={575} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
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
const VA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x = 0) => at(scene, i, x);
  const w = (i: number, p: string, k = 0, nth = 0) => wt(scene, i, p, k, nth);
  const CY = 380;
  const gone = w(5, 'forty four over') - 8;
  const tiles = ['T', 'TH', 'THH'];
  const tAt = [w(0, 'in tails', 0, 0), w(0, 'in tails', 0, 1), w(0, 'in tails', 0, 2)];
  const [nTwo, nFour] = [w(2, 'two lists'), w(2, 'all four')];
  const boxes: Box[] = [
    { label: '1 flip', labelAt: t(2, 0.02), val: '2', valAt: nTwo },
    { label: '2 flips', labelAt: w(2, 'two flips'), val: '4', valAt: nFour },
    { label: '3 flips', labelAt: w(2, 'three flips'), val: '7', valAt: w(2, "that's seven") },
    { label: '4 flips', labelAt: t(3, 0.02), val: '13', valAt: w(3, 'is thirteen') },
    { label: '5 flips', labelAt: w(3, 'five flips'), val: '24', valAt: w(3, 'twenty four') },
    { label: '6 flips', labelAt: t(4, 0.02), val: '44', valAt: w(4, 'is forty four', 1) },
  ];
  const v11 = w(6, 'eleven over');
  const end6 = lineEnd(scene, 6);
  return (
    <Bg>
      {tiles.map((s, k) => <VTile key={s} s={s} y={270 + 110 * k} start={tAt[k]} end={t(2, 0)} />)}
      {[0, 1, 2].map((k) => <Arrow key={k} x0={930} y0={312 + 110 * k} x1={1220} y1={422} start={w(1, 'three') + 6 * k} end={t(2, 0)} color={VIO} />)}
      <Say x={1240} y={385} start={w(1, 'new count')} end={t(2, 0)} size={56} color={VIO}>new count</Say>
      <Card x={160} y={130} w={1350} start={t(1, 0.05)} end={gone} style={{ fontSize: 48, fontWeight: 800, textAlign: 'center' }}>
        new count = sum of the <span style={{ color: ERR }}>THREE</span> counts before it
      </Card>
      <div style={{ opacity: 1 - ease(f, gone, 10) }}>
        <Chain y={CY} boxes={boxes} />
      </div>
      <SumArcs y={CY} from={[0, 1, 2]} to={3} start={t(3, 0.1)} end={w(3, 'five flips')} />
      <SumArcs y={CY} from={[1, 2, 3]} to={4} start={w(3, 'five flips')} end={t(4, 0)} />
      <SumArcs y={CY} from={[2, 3, 4]} to={5} start={w(4, 'seven plus thirteen')} end={gone} />
      <div style={{ opacity: 1 - ease(f, w(3, 'four flips'), 8) }}>
        <ListRow str="HHH" x={chx(2) + 20} y={CY + 185} size={72} start={w(2, 'minus heads')} bad={w(2, 'heads heads heads')} />
      </div>
      <EqRev x={chx(2) - 80} y={CY + 270} size={64} start={w(2, 'eight minus')} end={w(3, 'four flips')} revAt={w(2, "that's seven")} pre="8 - 1 =" post="7" />
      <EqRev x={160} y={CY + 210} size={68} start={t(3, 0.05)} end={t(4, 0)} revAt={w(3, 'is thirteen')} pre="2 + 4 + 7 =" post="13" />
      <EqRev x={160} y={CY + 310} size={68} start={w(3, 'five flips')} end={t(4, 0)} revAt={w(3, 'twenty four')} pre="4 + 7 + 13 =" post="24" />
      <EqRev x={160} y={CY + 210} size={68} start={t(4, 0.05)} end={gone} revAt={w(4, 'is forty four', 1)} pre="7 + 13 + 24 =" post="44" />
      <Eq x={1470} y={385} size={80} start={w(5, 'sixty four')} tex="2^6 = 64" />
      <Terms x={160} y={310} size={84} items={[[T`\dfrac{44}{64}`, w(5, 'forty four over')], [T`= \dfrac{44 \div 4}{64 \div 4}`, w(5, 'divide both by four')], [T`= \dfrac{11}{16}`, v11]]} lastColor={OK} />
      <Say x={160} y={560} start={w(5, 'divide both')} size={52} color={ERR}>divide top and bottom by 4</Say>
      <Confetti x={1560} y={600} start={end6} seed={7} />
      <Badge x={1500} y={640} start={end6} text="11/16" />
      <Chime at={end6} />
    </Bg>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const t = (i: number, x = 0) => at(scene, i, x);
  const V = ['2', '3', '5', '8', '13'];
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
      <Say x={chx(5) + 20} y={650} start={t(1, 0.7)} size={72} color={C.muted}>…</Say>
      <SignOff start={t(2, 0.1)} text="Keep the heads apart!" />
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

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null);

// ---------- thumbnail: two heads pushed apart by a spring ----------
export const Thumb: React.FC = () => {
  const zig = `M 282 300 ${range(9).map((k) => `L ${282 + (k + 0.5) * 12.5} ${300 + (k % 2 ? 34 : -34)}`).join(' ')} L 395 300`;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Keep Them', <span key="b" style={{ color: ERR }}>Apart!</span>]}>
      <svg viewBox="0 0 680 600" style={{ width: '100%', height: '100%' }}>
        {[[170, 'H'], [510, 'H']].map(([cx]) => (
          <g key={cx as number}>
            <circle cx={cx as number} cy={300} r={112} fill={GOLD} stroke="#c78f00" strokeWidth={14} />
            <text x={cx as number} y={348} textAnchor="middle" fontSize={140} fontWeight={900} fill="#6b4a00">H</text>
          </g>
        ))}
        <path d={zig} stroke={VIO} strokeWidth={14} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </ThumbFrame>
  );
};
