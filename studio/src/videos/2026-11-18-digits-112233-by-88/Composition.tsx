import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { type Scene, type SceneComponent, type Timeline, Explainer, at } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import { Answer, Confetti } from '../../lib/ui';
import {
  AMB, Brace, CHIME, Card, ChoiceRow, EVN, EndCard, Eq, ERR, Fx, GRN, GREY, MT, MarkIcon, NumCard, ORG, Pc, QCard, SLOT_Y, SLUG, Seq, Slots, StrikeLine, Struck,
  SumBox, T, TICK, TILE, Tag, Tile, VIO, Vis, W, mv, slotX,
} from './parts';
import WORDS from './words.json';

export { SLUG };

const L = (s: Scene) => (i: number, t = 0) => at(s, i, t);

/** Scene-relative frame of a spoken phrase in line i (from the WAV's speech timing, words.json). `skip` = tokens into the phrase, `nth` = which occurrence. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = (WORDS as unknown as Record<string, [string, number][]>)[`${s.id}:${i}`];
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};

const Bg: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;
const DIG = [1, 1, 2, 2, 3, 3];

/** Digits in the six slots, with an optional per-slot window. */
const SlotTiles: React.FC<{ digits: (number | null)[]; start?: number; end?: number; glow?: Record<number, string>; y?: number }> = ({ digits, start, end, glow = {}, y = SLOT_Y }) => (
  <>
    {digits.map((d, k) => (d === null ? null : <Tile key={k} d={d} cx={slotX(k)} cy={y} start={start} end={end} glow={glow[k]} />))}
  </>
);

const Dots: React.FC<{ x0: number; y0: number; start: number; green: number; n?: number; greenN?: number }> = ({ x0, y0, start, green, n = 90, greenN = 36 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {range(n).map((i) => {
        const c = i % 18;
        const r = Math.floor(i / 18);
        const o = ease(f, start + i * 0.35, 8);
        const g = i < greenN ? ease(f, green + i * 0.5, 8) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: x0 + c * 34 - 12, top: y0 + r * 34 - 12, width: 24, height: 24, borderRadius: '50%', background: '#c9cfda', opacity: o, transform: `scale(${0.6 + 0.4 * o})` }}>
            <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: GRN, opacity: g, transform: `scale(${1 + 0.25 * Math.sin(Math.PI * g)})` }} />
          </div>
        );
      })}
    </>
  );
};

// ---------- intro ----------
const SWAPS: [number, number, number][] = [[16, 1, 4], [46, 0, 2], [76, 3, 5], [106, 2, 5]];
const slotOfTile = (i: number, f: number) => {
  let cur = i;
  for (const [t, a, b] of SWAPS) {
    const p = ease(f, t, 16);
    if (cur === a || cur === b) {
      const to = cur === a ? b : a;
      if (p < 1) return cur + (to - cur) * p;
      cur = to;
    }
  }
  return cur;
};
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cx = (k: number) => 960 + (k - 2.5) * 190;
  return (
    <Bg>
      {DIG.map((d, i) => {
        const s = slotOfTile(i, f);
        return <Tile key={i} d={d} cx={cx(s)} cy={310} size={150} />;
      })}
      <Fx x={960} y={640} c start={wf(scene, 0, 'eleven loves')} style={{ flexDirection: 'column', gap: 0, textAlign: 'center' }}>
        <div style={{ fontSize: 100, fontWeight: 900, lineHeight: 1.2, color: C.ink }}>
          <Pc start={wf(scene, 0, 'eleven loves')}><span style={{ color: VIO }}>11</span> loves them,</Pc>
        </div>
        <div style={{ fontSize: 100, fontWeight: 900, lineHeight: 1.2, color: C.ink }}>
          <Pc start={wf(scene, 0, 'but eight')}>but <span style={{ color: GRN }}>8</span> is picky!</Pc>
        </div>
      </Fx>
    </Bg>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pulses = [wf(scene, 1, 'two four'), wf(scene, 1, 'four six'), wf(scene, 1, 'six eight'), wf(scene, 1, 'eight or'), wf(scene, 1, 'twelve')];
  const digitCue = (k: number) => wf(scene, 0, 'the digits one', k + 2);
  return (
    <Bg>
      <QCard markAt={wf(scene, 1, 'multiples')} />
      <ChoiceRow cx={960} y={400} start={0} pulse={pulses} />
      {DIG.map((d, k) => {
        const c = digitCue(k);
        const on = f >= c && f < c + 22;
        return <Tile key={k} d={d} cx={960 + (k - 2.5) * 175} cy={660} size={130} start={0} scale={on ? 1.14 : 1} glow={on ? C.primarySoft : undefined} />;
      })}
    </Bg>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const tx = (k: number) => 960 + (k - 2.5) * 175;
  const sw = [wf(scene, 1, 'halve that'), wf(scene, 1, 'that three', 1), wf(scene, 1, 'three times', 1, 4)];
  const pairCue = (k: number) => sw[Math.floor(k / 2)];
  const f = useCurrentFrame();
  const subs = ['1', '2', '1', '2', '1', '2'];
  return (
    <Bg>
      {DIG.map((d, k) => {
        const pc = pairCue(k);
        const p = ease(f, pc, 18);
        const partner = k % 2 === 0 ? k + 1 : k - 1;
        const x = tx(k) + (tx(partner) - tx(k)) * p;
        return <Tile key={k} d={d} cx={x} cy={290} size={130} pretend={k} sub={subs[k]} pre={l(1, 0.02)} merge={pc} />;
      })}
      <Fx x={960} y={560} c start={wf(scene, 1, 'six different')} end={l(2, 0.1)} gap={18}>
        <Eq
          size={72}
          parts={[
            ['6! = 720', wf(scene, 1, 'seven hundred')],
            ['{}\\div 2', sw[0] + 6],
            ['{}\\div 2', sw[1] + 6],
            ['{}\\div 2', sw[2] + 6],
            ['{}= 90', wf(scene, 1, 'ninety')],
          ]}
        />
      </Fx>
      <Card x={260} y={470} w={1400} start={wf(scene, 2, 'find how')} style={{ textAlign: 'center', fontSize: 64, fontWeight: 800, border: `6px solid ${GRN}` }}>
        How many of the <span style={{ color: GRN }}>90</span> are multiples of <span style={{ color: VIO }}>88</span>?
      </Card>
    </Bg>
  );
};

// ---------- pause cards ----------
const Try1: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard y={150} />
    <ChoiceRow cx={960} y={370} start={-99} />
    <Countdown scene={scene} seconds={5} x={960} y={750} tick={TICK} />
  </Bg>
);

// ---------- sol1-eleven ----------
const Eleven: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const oddCue = wf(scene, 1, 'odd places');
  const evenCue = wf(scene, 1, 'even places');
  const boxX = [1010, 1480];
  const six = wf(scene, 5, 'to six', 1);
  const t7 = wf(scene, 7, 'one two and three');
  const glowMap: Record<number, string> = {};
  for (const k of [0, 2, 4]) if (f >= oddCue && f < evenCue - 4) glowMap[k] = ORG;
  for (const k of [1, 3, 5]) if (f >= evenCue && f < l(2, 0)) glowMap[k] = EVN;
  return (
    <Bg>
      {/* L0: 88 = 8 x 11, two tests */}
      <Vis b={l(1, 0)}>
        <Fx x={960} y={290} c gap={20}>
          <Eq size={110} parts={[['88', wf(scene, 0, 'eighty eight', 0, -2)], ['{}= 8', wf(scene, 0, 'is eight', 1)], ['{}\\times 11', wf(scene, 0, 'times eleven')]]} />
        </Fx>
        <Fx x={960} y={520} c start={wf(scene, 0, 'so test both')} gap={40}>
          {(() => {
            const first = wf(scene, 0, 'starting');
            const lit = f >= first;
            return (
              <>
                <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 56, fontWeight: 900 }}>÷ 8 test</div>
                <div style={{ fontSize: 44, fontWeight: 900, color: C.muted }}>BOTH</div>
                <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 56, fontWeight: 900, outline: lit ? `8px solid ${AMB}` : undefined, outlineOffset: 4, transform: `scale(${lit ? 1.1 : 1})` }}>÷ 11 test</div>
              </>
            );
          })()}
        </Fx>
        <Fx x={960} y={660} c start={wf(scene, 0, 'share no factor', 0, -6)}>
          <W size={48} color={C.muted}>8 and 11 share no factor</W>
        </Fx>
      </Vis>

      {/* slots, bands, example */}
      <Slots start={l(1, 0)} bands={oddCue} bandLegend={evenCue + 30} />
      <SlotTiles digits={DIG} start={l(1, 0.05)} glow={glowMap} />
      <Tag x={boxX[0]} y={150} start={l(1, 0.02)} color={VIO} size={44}>÷ 11 test</Tag>
      <SumBox x={boxX[0]} y={235} kind="odd" start={l(1, 0.05)} lit={oddCue}>
        <Seq items={[{ at: 0, node: <W size={90} color={C.muted}>?</W> }, { at: six, node: <T tex="6" size={96} /> }, { at: t7, node: <T tex="1 + 2 + 3 = 6" size={50} color={GRN} /> }]} />
      </SumBox>
      <SumBox x={boxX[1]} y={235} kind="even" start={l(1, 0.05)} lit={evenCue}>
        <Seq items={[{ at: 0, node: <W size={90} color={C.muted}>?</W> }, { at: six, node: <T tex="6" size={96} /> }, { at: t7 + 12, node: <T tex="1 + 2 + 3 = 6" size={50} color={GRN} /> }]} />
      </SumBox>
      <Fx x={1445} y={335} c start={wf(scene, 4, 'must be equal', 2)} end={l(5, 0.0)}>
        <W size={90} color={GRN} weight={900}>=</W>
      </Fx>

      {/* L2 rule */}
      <Card x={200} y={565} w={1520} start={wf(scene, 2, 'when those sums', 0, -6)} end={l(3, 0)} style={{ textAlign: 'center', fontSize: 58, fontWeight: 800 }}>
        <Pc start={wf(scene, 2, 'equal', 0, -2)}>Equal sums,</Pc> <Pc start={wf(scene, 2, 'or differ', 0, 0)}>or sums that differ by</Pc>{' '}
        <Pc start={wf(scene, 2, 'differ by eleven', 2)}><span style={{ color: VIO }}>11</span>,</Pc> <Pc start={wf(scene, 2, 'twenty two')}><span style={{ color: VIO }}>22</span>, …</Pc>
      </Card>

      {/* L3 at least / at most */}
      <Fx x={960} y={600} c start={wf(scene, 3, 'at least')} end={l(4, 0.0)} gap={26}>
        <Pc start={wf(scene, 3, 'at least')}><W size={52} color={C.muted}>at least</W></Pc>
        <Eq parts={[['1 + 1 + 2', wf(scene, 3, 'one plus one plus two')], ['{}= 4', wf(scene, 3, 'two four', 1)]]} />
      </Fx>
      <Fx x={960} y={720} c start={wf(scene, 3, 'at most')} end={l(4, 0.0)} gap={26}>
        <Pc start={wf(scene, 3, 'at most')}><W size={52} color={C.muted}>at most</W></Pc>
        <Eq parts={[['3 + 3 + 2', wf(scene, 3, 'three plus three plus two')], ['{}= 8', wf(scene, 3, 'two eight', 1)]]} />
      </Fx>

      {/* L4 differ by four at most */}
      <Fx x={960} y={600} c start={wf(scene, 4, 'differ by four')} end={l(5, 0.0)} gap={26}>
        <Eq parts={[['8 - 4 = 4', wf(scene, 4, 'by four', 1)]]} />
        <Pc start={wf(scene, 4, 'at most')}><W size={50} color={C.muted}>at most</W></Pc>
      </Fx>
      <Fx x={960} y={720} c start={wf(scene, 4, 'for eleven', 1)} end={l(5, 0.0)} gap={26}>
        <W size={56}>differ by</W>
        <T tex="11" size={64} color={ERR} />
        <MarkIcon ok={false} size={64} start={wf(scene, 4, 'for eleven', 1, 8)} />
      </Fx>

      {/* L5 totals */}
      <Fx x={960} y={600} c start={wf(scene, 5, 'all six digits')} end={l(6, 0.0)} gap={18}>
        <Eq parts={[['1 + 1 + 2 + 2 + 3 + 3', wf(scene, 5, 'all six digits')], ['{}= 12', wf(scene, 5, 'up to twelve', 2)]]} />
      </Fx>
      <Fx x={960} y={720} c start={wf(scene, 5, 'so each group')} end={l(6, 0.0)} gap={18}>
        <Eq parts={[['12 = 6 + 6', wf(scene, 5, 'so each group')]]} />
      </Fx>

      {/* L6 impossible triples */}
      {[
        { y: 595, tex: '1 + 1 + {?} = 6', note: 'needs a 4', a: wf(scene, 6, 'one one needs'), n: wf(scene, 6, 'needs a four', 2) },
        { y: 695, tex: '3 + 3 + {?} = 6', note: 'needs a 0', a: wf(scene, 6, 'three three needs'), n: wf(scene, 6, 'needs a zero', 2) },
        { y: 795, tex: '2 + 2 + 2 = 6', note: 'needs a third 2', a: wf(scene, 6, 'two two needs'), n: wf(scene, 6, 'a third', 1) },
      ].map((r, i) => (
        <Fx key={i} x={960} y={r.y} c start={r.a} end={l(7, 0)} gap={30}>
          <Struck at={r.n + 8}>
            <T tex={r.tex} size={60} />
            <Pc start={r.n}><W size={48} color={VIO}>{r.note}</W></Pc>
          </Struck>
        </Fx>
      ))}

      {/* L7 orders chips */}
      {[1200, 1670].map((x, i) => (
        <Fx key={i} x={x} y={500} c start={wf(scene, 7, 'three times two', 0, i * 10)} end={l(8, 0)} style={{ flexDirection: 'column', gap: 0 }}>
          <T tex="3 \times 2 \times 1 = 6" size={52} color={i === 0 ? ORG : EVN} />
          <Pc start={wf(scene, 7, 'six orders', 0, i * 6)}><W size={40} color={C.muted}>orders</W></Pc>
        </Fx>
      ))}

      {/* L8: 6 x 6 = 36, dots */}
      <Fx x={420} y={605} c start={wf(scene, 8, 'six times six', 0, -2)} gap={18}>
        <Eq size={72} parts={[['6 \\times 6', wf(scene, 8, 'six times six')], ['{}= 36', wf(scene, 8, 'thirty six')]]} />
      </Fx>
      <Fx x={900} y={605} start={wf(scene, 8, 'one number')} gap={18}>
        <W size={46} color={C.muted}>usually only about 1 in 11</W>
      </Fx>
      <Dots x0={330} y0={685} start={wf(scene, 8, 'of the ninety')} green={wf(scene, 8, 'of the ninety', 0, 26)} />
      <Fx x={1020} y={750} start={wf(scene, 8, 'of the ninety', 0, 20)} gap={14}>
        <W size={56} color={GRN}>36</W>
        <W size={56}>of the 90</W>
      </Fx>
    </Bg>
  );
};

// ---------- sol1-eight ----------
const POOL_L: [number, number][] = [[220, 690], [380, 690], [540, 690]];
const POOL_R: [number, number][] = [[1150, 720], [1310, 720], [1470, 720]];
const SL = (k: number): [number, number] => [slotX(k), SLOT_Y];
const Eight: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const tOdd = wf(scene, 0, 'only two');
  const tDrop = wf(scene, 0, 'ends in two', 1, -4);
  const evenCue = wf(scene, 1, 'even places');
  const ENDS = ['112', '122', '132', '312', '322', '332'];
  const ex = (i: number) => (i < 3 ? 1000 : 1440);
  const ey = (i: number) => 235 + (i % 3) * 110;
  const cardStart = wf(scene, 2, 'six endings', 0, -4);
  const okAt = [wf(scene, 3, 'eight times fourteen'), wf(scene, 3, 'eight times thirty nine')];
  const leave4 = wf(scene, 4, 'other four');
  const leave2 = wf(scene, 4, 'a remainder');
  const stateOf = (i: number) => (i === 0 || i === 3 ? 'ok' : 'bad');
  const stateAtOf = (i: number) => (i === 0 ? okAt[0] : i === 3 ? okAt[1] : i === 2 || i === 5 ? leave4 : leave2);
  const texOf = (i: number) => (i === 0 ? '= 8 \\times 14' : i === 3 ? '= 8 \\times 39' : undefined);
  const noteOf = (i: number) => (i === 2 || i === 5 ? 'leaves 4' : i === 1 || i === 4 ? 'leaves 2' : undefined);
  const t5 = wf(scene, 5, 'ending one one two', 1);
  const drop3 = wf(scene, 5, 'digit is three', 2, -6);
  const a6 = wf(scene, 6, 'are two and three', 1, -4);
  const b6 = wf(scene, 6, 'are two and three', 3, -4);
  const swap6 = wf(scene, 6, 'one one two or', 3, -6);
  const a7 = wf(scene, 7, 'way two one three', 1, -4);
  const b7 = wf(scene, 7, 'way two one three', 2, -4);
  const c7 = wf(scene, 7, 'way two one three', 3, -4);
  const swap7 = wf(scene, 7, 'one two or three', 2, -6);
  const CARDS = ['233112', '332112', '213312', '312312'];
  const small = [[140, 575], [480, 575], [140, 700], [480, 700]];
  const big = [[300, 290], [650, 290], [300, 440], [650, 440]];
  const cardStarts = [
    wf(scene, 6, 'two three three one one two', 5, 2),
    wf(scene, 6, 'three three two one one two', 5, 2),
    wf(scene, 7, 'two one three three one two', 5, 2),
    wf(scene, 7, 'three one two three one two', 5, 2),
  ];
  const f = useCurrentFrame();
  const fly = ease(f, l(8, 0.0), 22);
  const ans = wf(scene, 8, 'choice b');
  const arc = (p: number) => Math.sin(p * Math.PI) * 90;
  return (
    <Bg>
      <Vis b={l(8, 0) + 4}>
        <Slots bands={-99} />
        {/* L0: the last three digits, only 2 is even */}
        <Brace x1={slotX(3) - 65} x2={slotX(5) + 65} y={495} label="÷ 8 test: last 3 digits" start={wf(scene, 0, 'last three digits', 0, -4)} end={l(5, 0)} dy={60} size={42} />
        <Tile d={1} cx={POOL_L[0][0]} cy={POOL_L[0][1]} start={wf(scene, 0, 'a multiple of eight')} end={l(2, 0)} dim={f >= tOdd} />
        <Tile d={3} cx={POOL_L[2][0]} cy={POOL_L[2][1]} start={wf(scene, 0, 'a multiple of eight')} end={l(2, 0)} dim={f >= tOdd} />
        <MT d={2} from={POOL_L[1]} to={SL(5)} at={tDrop} start={wf(scene, 0, 'a multiple of eight')} />
        {[0, 2].map((i) => (
          <Fx key={i} x={POOL_L[i][0]} y={POOL_L[i][1] + 95} c start={tOdd} end={l(1, 0.3)}>
            <W size={40} color={C.muted}>odd</W>
            <MarkIcon ok={false} size={44} start={tOdd + 6} />
          </Fx>
        ))}
        {/* L1: even places and their chips */}
        {[1, 3, 5].map((k) => (
          <Vis key={k} a={evenCue} b={l(2, 0)}>
            <div style={{ position: 'absolute', left: slotX(k) - 75, top: SLOT_Y - 75, width: 150, height: 150, borderRadius: 30, border: `6px solid ${EVN}`, boxShadow: `0 0 0 8px ${EVN}33` }} />
          </Vis>
        ))}
        <Tag x={slotX(1)} y={195} c start={wf(scene, 1, 'second and fourth')} end={l(2, 0)} color={EVN} size={36} pad="4px 14px">1 or 3</Tag>
        <Tag x={slotX(3)} y={195} c start={wf(scene, 1, 'second and fourth', 2)} end={l(5, 0)} color={EVN} size={36} pad="4px 14px">1 or 3</Tag>
        <Tag x={slotX(4)} y={195} c start={wf(scene, 2, 'fifth')} end={l(5, 0)} color={ORG} size={36} pad="4px 14px">1, 2 or 3</Tag>
        {/* L2-L4: the six endings */}
        <Tag x={1000} y={150} start={cardStart} end={l(5, 0)} color={VIO} size={42}>6 endings</Tag>
        {ENDS.map((n, i) => (
          <EndCard
            key={n} x={ex(i)} y={ey(i)} n={n} start={cardStart + (i % 3) * 5 + (i > 2 ? 15 : 0)} w={420} size={50}
            state={stateOf(i)} stateAt={stateAtOf(i)} tex={texOf(i)} note={noteOf(i)}
            dim={i === 0 ? l(7, 0) : l(5, 0)} dimTo={0.3} undim={i === 3 ? l(7, 0) : undefined}
          />
        ))}
        {/* L5-L6: ending 112 */}
        <Tile d={1} cx={slotX(3)} cy={SLOT_Y} start={t5} end={l(7, 0)} />
        <Tile d={1} cx={slotX(4)} cy={SLOT_Y} start={t5} end={l(7, 0)} />
        <MT d={2} from={POOL_R[0]} to={SL(0)} at={a6} to2={SL(2)} swapAt={swap6} start={t5} end={l(7, 0)} />
        <MT d={3} from={POOL_R[1]} to={SL(1)} at={drop3} start={t5} end={l(7, 0)} />
        <MT d={3} from={POOL_R[2]} to={SL(2)} at={b6} to2={SL(0)} swapAt={swap6} start={t5} end={l(7, 0)} />
        {f >= swap6 && f < l(7, 0) && (
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, swap6, 8) * (1 - ease(f, swap6 + 40, 10)) }}>
            <path d={`M ${slotX(0)} ${SLOT_Y - 110} Q ${slotX(1)} ${SLOT_Y - 200} ${slotX(2)} ${SLOT_Y - 110}`} fill="none" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
          </svg>
        )}
        {/* L7: ending 312 */}
        <Tile d={3} cx={slotX(3)} cy={SLOT_Y} start={l(7, 0.02)} />
        <Tile d={1} cx={slotX(4)} cy={SLOT_Y} start={l(7, 0.02)} />
        <MT d={2} from={POOL_R[1]} to={SL(0)} at={a7} to2={SL(2)} swapAt={swap7} start={l(7, 0.02)} />
        <MT d={1} from={POOL_R[0]} to={SL(1)} at={b7} start={l(7, 0.02)} />
        <MT d={3} from={POOL_R[2]} to={SL(2)} at={c7} to2={SL(0)} swapAt={swap7} start={l(7, 0.02)} />
        {f >= swap7 && (
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, swap7, 8) * (1 - ease(f, swap7 + 40, 10)) }}>
            <path d={`M ${slotX(0)} ${SLOT_Y - 110} Q ${slotX(1)} ${SLOT_Y - 200} ${slotX(2)} ${SLOT_Y - 110}`} fill="none" stroke={GREY} strokeWidth={6} strokeLinecap="round" />
          </svg>
        )}
      </Vis>
      {CARDS.map((n, i) => {
        const x = small[i][0] + (big[i][0] - small[i][0]) * fly;
        const y = small[i][1] + (big[i][1] - small[i][1]) * fly - arc(fly) * 0;
        return <NumCard key={n} x={x} y={y} n={n} start={cardStarts[i]} w={310} size={56} />;
      })}
      <Fx x={1030} y={365} start={wf(scene, 8, 'two endings')} gap={18}>
        <Eq size={84} parts={[['2 \\times 2', wf(scene, 8, 'two endings')], ['{}= 4', ans]]} />
      </Fx>
      <Tag x={1560} y={440} c start={ans} color={GRN} size={50}>Choice B</Tag>
      <Confetti x={1560} y={640} start={ans} seed={88} />
      <Answer x={1560} y={640} value="4" start={ans} chime={CHIME} />
    </Bg>
  );
};

// ---------- sol2 ----------
const ENDS8 = ['112', '122', '132', '212', '232', '312', '322', '332'];
const Sol2: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const gx = (i: number) => 70 + (i % 4) * 450;
  const gy = (i: number) => 250 + Math.floor(i / 4) * 120;
  const ok = (i: number) => i === 0 || i === 4 || i === 5;
  const okAt = (i: number) => (i === 0 ? wf(scene, 1, 'one hundred twelve') : i === 5 ? wf(scene, 1, 'three hundred twelve') : wf(scene, 1, 'eight times twenty nine'));
  const failAt = wf(scene, 1, 'one more works');
  const cardsAt = wf(scene, 0, 'every ending');
  const orders = wf(scene, 2, 'for the front', 2);
  const diff = wf(scene, 3, 'differ by two');
  const notMul = wf(scene, 3, 'not a multiple');
  const FRONTS = ['113232', '131232', '311232'];
  return (
    <Bg>
      <Tag x={960} y={150} c start={wf(scene, 0, 'eight test')} end={l(2, 0)} color={VIO} size={48}>÷ 8 first</Tag>
      <Vis b={l(2, 0)}>
        {ENDS8.map((n, i) => (
          <EndCard key={n} x={gx(i)} y={gy(i)} n={n} start={cardsAt + i * 5} w={430} size={52}
            state={ok(i) ? 'ok' : 'bad'} stateAt={ok(i) ? okAt(i) : failAt} tex={i === 4 ? '= 8 \\times 29' : undefined} dim={ok(i) ? undefined : failAt + 14} dimTo={0.45} />
        ))}
      </Vis>
      {/* L2-L3: ending 232 */}
      <Slots start={l(2, 0)} end={l(4, 0)} bands={wf(scene, 3, 'odd and even')} bandLegend={wf(scene, 3, 'odd and even', 2)} />
      <SlotTiles digits={[null, null, null, 2, 3, 2]} start={l(2, 0.03)} end={l(4, 0)} />
      {[1, 1, 3].map((d, i) => (
        <Tile key={i} d={d} cx={220 + i * 160} cy={640} start={wf(scene, 2, 'leaves one one')} end={l(4, 0)} />
      ))}
      {FRONTS.map((n, i) => (
        <Vis key={n} a={-1} b={l(4, 0)}>
          <NumCard x={1090} y={225 + i * 125} n={n} start={orders + i * 12} w={380} size={60} color="#b9c0cc" fill="#fff" />
          <Fx x={1490} y={225 + i * 125 + 46} start={diff + i * 10} end={l(4, 0)} gap={12}>
            <W size={42} color={ERR}>differ by 2</W>
            <MarkIcon ok={false} size={54} start={notMul + i * 8} />
          </Fx>
        </Vis>
      ))}
      <Fx x={1480} y={640} c start={notMul} end={l(4, 0)}>
        <W size={46} color={ERR}>2 is not a multiple of 11</W>
      </Fx>
      {/* L4 */}
      <Fx x={390} y={195} start={wf(scene, 4, 'other two endings')}>
        <W size={44} color={C.muted}>2 endings</W>
      </Fx>
      <NumCard x={380} y={250} n="112" start={wf(scene, 4, 'other two endings')} w={200} size={52} />
      <NumCard x={380} y={380} n="312" start={wf(scene, 4, 'other two endings', 0, 6)} w={200} size={52} />
      <Fx x={700} y={340} c start={wf(scene, 4, 'same four')}>
        <W size={90} color={GRN}>→</W>
      </Fx>
      <Fx x={820} y={195} start={wf(scene, 4, 'same four')}>
        <W size={44} color={C.muted}>the same 4</W>
      </Fx>
      {['233112', '332112', '213312', '312312'].map((n, i) => (
        <NumCard key={n} x={820 + (i % 2) * 340} y={250 + Math.floor(i / 2) * 130} n={n} start={wf(scene, 4, 'same four', 0, 8 + i * 6)} w={310} size={56} />
      ))}
      <Card x={240} y={580} w={1440} start={wf(scene, 4, 'when few')} style={{ textAlign: 'center', fontSize: 56, fontWeight: 800 }}>
        Few endings pass the <span style={{ color: VIO }}>÷ 8</span> test? Start there.
      </Card>
    </Bg>
  );
};

// ---------- traps ----------
const ChoiceChip: React.FC<{ letter: string; val: string; a: number; b: number }> = ({ letter, val, a, b }) => (
  <Vis a={a} b={b}>
    <div style={{ position: 'absolute', left: 150, top: 230, width: 190, height: 190, borderRadius: 36, background: ERR, color: '#fff', textAlign: 'center', boxShadow: '0 8px 24px rgba(239,67,67,0.3)' }}>
      <div style={{ fontSize: 40, fontWeight: 800, marginTop: 14 }}>Choice {letter}</div>
      <div style={{ fontSize: 100, fontWeight: 900, lineHeight: 1.05 }}>{val}</div>
    </div>
  </Vis>
);
const Traps: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const f = useCurrentFrame();
  const forgot = wf(scene, 0, 'forgot');
  const row = (n: number) => 225 + n * 110;
  return (
    <Bg>
      <ChoiceChip letter="A" val="2" a={-1} b={l(1, 0)} />
      <ChoiceChip letter="C" val="6" a={l(1, 0)} b={l(2, 0)} />
      <ChoiceChip letter="D" val="8" a={l(2, 0)} b={l(4, 0)} />
      <ChoiceChip letter="E" val="12" a={l(4, 0)} b={1e9} />

      {/* A */}
      <Vis b={l(1, 0)}>
        {['233112', '332112', '213312', '312312'].map((n, i) => {
          const swapped = i === 1 || i === 3;
          const x = 440 + (i % 2) * 380;
          const y = 230 + Math.floor(i / 2) * 130;
          return (
            <div key={n}>
              <NumCard x={x} y={y} n={n} start={0} end={swapped ? forgot : undefined} w={340} size={58} />
              {swapped && <NumCard x={x} y={y} n={n} start={forgot} w={340} size={58} color={GREY} fill="#eef0f4" dim />}
            </div>
          );
        })}
        <Tag x={800} y={520} c start={forgot} color={ERR} size={52}>forgot the front swap</Tag>
      </Vis>

      {/* C */}
      <Vis a={l(1, 0)} b={l(2, 0)}>
        {[['112', l(1, 0.01)], ['232', wf(scene, 1, 'eleven test on two three two', 4)], ['312', l(1, 0.03)]].map(([n, st], i) => (
          <Card key={n as string} x={430 + i * 350} y={230} w={310} start={st as number} style={{ display: 'flex', alignItems: 'center', gap: 18, justifyContent: 'center', padding: '16px 20px' }}>
            <W size={58}>{n}</W>
            <Pc start={wf(scene, 1, 'two numbers each', 0, i * 8)}><T tex="\times 2" size={56} /></Pc>
          </Card>
        ))}
        <StrikeLine x={780} y={230 + 52} w={310} at={l(1, 0.93)} />
        <Fx x={700} y={450} c start={wf(scene, 1, 'all three')} gap={30}>
          <T tex="3 \times 2 = 6" size={72} />
          <MarkIcon ok={false} size={64} start={l(1, 0.93)} />
        </Fx>
      </Vis>

      {/* D */}
      <Vis a={l(2, 0)} b={l(3, 0)}>
        {range(6).map((k) => (
          <div key={k} style={{ position: 'absolute', left: 470 + 122 * k, top: 250, width: 100, height: 100, borderRadius: 22, border: `5px dashed ${C.line}`, background: 'rgba(255,255,255,0.6)', boxSizing: 'border-box' }} />
        ))}
        <Brace x1={470 + 122 * 4} x2={470 + 122 * 5 + 100} y={372} label="÷ 4 test" start={wf(scene, 2, 'last two digits')} size={48} dy={62} />
        <Fx x={790} y={560} c start={wf(scene, 2, 'test for four')}>
          <W size={54} color={VIO}>that's the test for 4</W>
        </Fx>
      </Vis>
      <Vis a={l(3, 0)} b={l(4, 0)}>
        {[['12', wf(scene, 3, 'twelve')], ['32', wf(scene, 3, 'thirty two')]].map(([n, st], i) => (
          <Fx key={n as string} x={430} y={265 + i * 100} start={st as number} gap={22}>
            <T tex={n as string} size={72} />
            <W size={50} color={GRN}>÷ 4</W>
            <MarkIcon ok size={54} start={st as number} />
          </Fx>
        ))}
        <EndCard x={860} y={220} n="112" start={l(3, 0.03)} w={270} size={50} state="ok" stateAt={l(3, 0.03)} />
        <EndCard x={860} y={330} n="312" start={l(3, 0.05)} w={270} size={50} state="ok" stateAt={l(3, 0.05)} />
        <EndCard x={1190} y={220} n="132" start={wf(scene, 3, 'one hundred thirty two')} w={270} size={50} state="bad" stateAt={wf(scene, 3, 'one hundred thirty two')} />
        <EndCard x={1190} y={330} n="332" start={wf(scene, 3, 'three hundred thirty two')} w={270} size={50} state="bad" stateAt={wf(scene, 3, 'three hundred thirty two')} />
        <Tag x={1190} y={440} start={wf(scene, 3, 'sneak in')} color={ERR} size={40}>passes ÷ 4, fails ÷ 8</Tag>
        <Tag x={860} y={560} start={wf(scene, 3, 'doubles the')} color={VIO} size={52}>count doubles → 8</Tag>
      </Vis>

      {/* E */}
      <Vis a={l(4, 0)} b={l(5, 0)}>
        <Fx x={430} y={330} start={l(4, 0.03)}>
          <Struck at={wf(scene, 4, 'skipped')}>
            <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '12px 48px', fontSize: 76, fontWeight: 900 }}>÷ 11 test</div>
          </Struck>
        </Fx>
        <Tag x={1000} y={300} start={wf(scene, 4, 'skipped')} color={ERR} size={56}>skipped</Tag>
      </Vis>
      <Vis a={l(5, 0)}>
        {[['112', '3', 1], ['232', '3', 2], ['312', '6', 4]].map(([n, k, sk], i) => (
          <Card key={n as string} x={430} y={row(i) - 10} w={620} start={l(5, 0.03) + i * 4} style={{ display: 'flex', alignItems: 'center', gap: 30, padding: '12px 30px' }}>
            <W size={58}>{n}</W>
            <Pc start={wf(scene, 5, 'give three three and six', sk as number)}>
              <W size={52} color={VIO}>{k} fronts</W>
            </Pc>
          </Card>
        ))}
        <Fx x={430} y={620} start={wf(scene, 5, 'three plus three plus six')} gap={30}>
          <Eq size={72} parts={[['3 + 3 + 6', wf(scene, 5, 'three plus three plus six')], ['{}= 12', wf(scene, 5, 'six is twelve', 2)]]} />
          <MarkIcon ok={false} size={64} start={wf(scene, 5, 'six is twelve', 2, 12)} />
        </Fx>
      </Vis>
    </Bg>
  );
};

// ---------- variant ----------
const VDIG = [1, 1, 2, 2, 5, 5];
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <Bg>
      <QCard five y={150} markAt={wf(scene, 0, 'multiples of')} />
      {VDIG.map((d, k) => {
        const c = wf(scene, 0, 'the digits one', k + 2);
        const on = f >= c && f < c + 22;
        return <Tile key={k} d={d} cx={960 + (k - 2.5) * 175} cy={540} size={130} start={0} scale={on ? 1.14 : 1} glow={on ? C.primarySoft : undefined} />;
      })}
    </Bg>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <Bg>
    <QCard five y={150} />
    {VDIG.map((d, k) => (
      <Tile key={k} d={d} cx={960 + (k - 2.5) * 140} cy={420} size={100} />
    ))}
    <Countdown scene={scene} seconds={5} x={960} y={790} tick={TICK} />
  </Bg>
);

// ---------- variant-answer ----------
const ENDSV = ['112', '122', '152', '512', '522', '552'];
const VariantAnswer: SceneComponent = ({ scene }) => {
  const l = L(scene);
  const eight = wf(scene, 2, 'up to eight', 2);
  const t125 = wf(scene, 2, 'so one two five', 1);
  const cardStart = wf(scene, 3, 'fifth', 0, 4);
  const first = wf(scene, 4, 'divide by');
  const second = wf(scene, 4, 'so do');
  const leave2 = wf(scene, 4, 'fifty two', 1, 12);
  const stateAt = (i: number) => (i === 0 || i === 2 ? first : i === 3 || i === 5 ? second : leave2);
  const ex = (i: number) => (i < 3 ? 1000 : 1440);
  const ey = (i: number) => 235 + (i % 3) * 110;
  const ans = wf(scene, 5, 'each eight', 1, 10);
  return (
    <Bg>
      <Slots start={l(0, 0)} bands={l(0, 0.03)} bandLegend={l(0, 0.1)} />
      <SlotTiles digits={VDIG} start={l(0, 0.04)} end={l(3, 0)} />
      <SumBox x={1010} y={235} kind="odd" start={l(0, 0.05)} end={l(3, 0)}>
        <Seq items={[{ at: 0, node: <W size={90} color={C.muted}>?</W> }, { at: eight, node: <T tex="8" size={96} /> }, { at: t125, node: <T tex="1 + 2 + 5 = 8" size={50} color={GRN} /> }]} />
      </SumBox>
      <SumBox x={1480} y={235} kind="even" start={l(0, 0.05)} end={l(3, 0)}>
        <Seq items={[{ at: 0, node: <W size={90} color={C.muted}>?</W> }, { at: eight, node: <T tex="8" size={96} /> }, { at: t125 + 12, node: <T tex="1 + 2 + 5 = 8" size={50} color={GRN} /> }]} />
      </SumBox>

      {/* L0 */}
      <Fx x={960} y={600} c start={wf(scene, 0, 'these digits')} end={l(1, 0)} gap={18}>
        <Eq parts={[['1 + 1 + 2 + 2 + 5 + 5', wf(scene, 0, 'these digits')], ['{}= 16', wf(scene, 0, 'up to sixteen', 2)]]} />
      </Fx>
      <Fx x={960} y={720} c start={wf(scene, 0, 'at least')} end={l(1, 0)} gap={26}>
        <Pc start={wf(scene, 0, 'at least')}><W size={52} color={C.muted}>at least</W></Pc>
        <Eq parts={[['1 + 1 + 2', wf(scene, 0, 'one plus one plus two')], ['{}= 4', wf(scene, 0, 'two four', 1)]]} />
      </Fx>
      {/* L1 */}
      <Fx x={960} y={585} c start={wf(scene, 1, 'at most')} end={l(2, 0)} gap={26}>
        <Pc start={wf(scene, 1, 'at most')}><W size={52} color={C.muted}>at most</W></Pc>
        <Eq parts={[['5 + 5 + 2', wf(scene, 1, 'five plus five plus two')], ['{}= 12', wf(scene, 1, 'two twelve', 1)]]} />
      </Fx>
      <Fx x={960} y={685} c start={wf(scene, 1, 'differ by eight', 2)} end={l(2, 0)} gap={26}>
        <Eq parts={[['12 - 4 = 8', wf(scene, 1, 'differ by eight', 2)]]} />
        <Pc start={wf(scene, 1, 'by eight at most', 2)}><W size={50} color={C.muted}>at most</W></Pc>
      </Fx>
      <Fx x={960} y={785} c start={wf(scene, 1, 'for eleven', 1)} end={l(2, 0)} gap={26}>
        <Eq parts={[['8 < 11', wf(scene, 1, 'for eleven', 1)]]} />
      </Fx>
      {/* L2 */}
      <Fx x={960} y={560} c start={wf(scene, 2, 'so each group')} end={l(3, 0)} gap={18}>
        <Eq size={56} parts={[['16 = 8 + 8', wf(scene, 2, 'so each group')]]} />
      </Fx>
      {[
        { y: 645, tex: '1 + 1 + {?} = 8', note: 'needs a 6', a: wf(scene, 2, 'one one needs'), n: wf(scene, 2, 'needs a six', 2) },
        { y: 725, tex: '2 + 2 + {?} = 8', note: 'needs a 4', a: wf(scene, 2, 'two two a four'), n: wf(scene, 2, 'a four', 1) },
        { y: 805, tex: '5 + 5 + {?} = 8', note: 'too big', a: wf(scene, 2, 'five five is'), n: wf(scene, 2, 'too big') },
      ].map((r, i) => (
        <Fx key={i} x={960} y={r.y} c start={r.a} end={t125 - 6} gap={30}>
          <Struck at={r.n + 8}>
            <T tex={r.tex} size={52} />
            <Pc start={r.n}><W size={44} color={VIO}>{r.note}</W></Pc>
          </Struck>
        </Fx>
      ))}
      {/* L3: endings */}
      <Tile d={2} cx={slotX(5)} cy={SLOT_Y} start={wf(scene, 3, 'ends in', 1)} />
      <Tag x={slotX(3)} y={195} c start={wf(scene, 3, 'fourth digit')} end={l(4, 0)} color={EVN} size={36} pad="4px 14px">1 or 5</Tag>
      <Tag x={slotX(4)} y={195} c start={wf(scene, 3, 'fifth')} end={l(4, 0)} color={ORG} size={36} pad="4px 14px">1, 2 or 5</Tag>
      <Tag x={1000} y={150} start={cardStart} color={VIO} size={42}>6 endings</Tag>
      {ENDSV.map((n, i) => (
        <EndCard key={n} x={ex(i)} y={ey(i)} n={n} start={cardStart + (i % 3) * 5 + (i > 2 ? 15 : 0)} w={420} size={50}
          state={i === 1 || i === 4 ? 'bad' : 'ok'} stateAt={stateAt(i)} tex={i === 1 || i === 4 ? undefined : '\\div 8'} note={i === 1 || i === 4 ? 'leaves 2' : undefined} />
      ))}
      {/* L6 */}
      <Fx x={1150} y={650} c start={wf(scene, 5, 'four endings')} gap={18}>
        <Eq size={72} parts={[['4 \\times 2', wf(scene, 5, 'four endings')], ['{}= 8', wf(scene, 5, 'each eight', 1)]]} />
      </Fx>
      <Confetti x={1640} y={700} start={ans} seed={77} />
      <Answer x={1640} y={700} value="8" start={ans} chime={CHIME} />
    </Bg>
  );
};

// ---------- recap ----------
const Mini: React.FC<{ x: number; start: number; title: string; sub: string; kind: 'bands' | 'brace' }> = ({ x, start, title, sub, kind }) => (
  <Card x={x} y={200} w={760} start={start} style={{ height: 400, textAlign: 'center' }}>
    <div style={{ fontSize: 80, fontWeight: 900, color: VIO }}>{title}</div>
    <div style={{ position: 'relative', height: 160, marginTop: 30 }}>
      {range(6).map((k) => (
        <div key={k}>
          <div style={{ position: 'absolute', left: 25 + k * 115, top: 0, width: 95, height: 95, borderRadius: 20, border: `5px dashed ${kind === 'brace' && k >= 3 ? VIO : C.line}`, background: kind === 'brace' && k >= 3 ? 'rgba(123,97,255,0.12)' : 'rgba(255,255,255,0.6)', boxSizing: 'border-box' }} />
          {kind === 'bands' && <div style={{ position: 'absolute', left: 25 + k * 115, top: 108, width: 95, height: 12, borderRadius: 6, background: k % 2 === 0 ? ORG : EVN }} />}
        </div>
      ))}
    </div>
    <div style={{ fontSize: 50, fontWeight: 800, marginTop: 20 }}>{sub}</div>
  </Card>
);
const Recap: SceneComponent = ({ scene }) => {
  const l = L(scene);
  return (
    <Bg>
      <Vis b={l(1, 0)}>
        <Fx x={960} y={290} c gap={20}>
          <Eq size={120} parts={[['88', wf(scene, 0, 'split eighty eight', 1)], ['{}= 8', wf(scene, 0, 'into eight')], ['{}\\times 11', wf(scene, 0, 'times eleven')]]} />
        </Fx>
        <Card x={240} y={470} w={1440} start={wf(scene, 0, 'no factor', 0, -10)} style={{ textAlign: 'center', fontSize: 58, fontWeight: 800 }}>
          No shared factor <span style={{ color: GRN }}>→</span> test each one fully
        </Card>
      </Vis>
      <Mini x={150} start={l(1, 0.02)} title="÷ 11" sub="odd places vs even places" kind="bands" />
      <Mini x={1010} start={wf(scene, 1, 'the eight test', 0, -4)} title="÷ 8" sub="last three digits" kind="brace" />
      <SignOff start={at(scene, 2, 0.1)} text="Shuffle some digits of your own!" />
    </Bg>
  );
};

// ---------- thumbnail ----------
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Which</span>, <span key="b">Shuffles</span>, <span key="c">Fit <span style={{ color: VIO }}>88?</span></span>]}>
    <div style={{ position: 'relative', width: 660, height: 620 }}>
      {[1, 3, 2, 1, 3, 2].map((d, k) => {
        const lifted = k === 0 || k === 4;
        return <Tile key={k} d={d} cx={50 + k * 112} cy={lifted ? 190 : 270} size={96} rot={lifted ? (k === 0 ? -8 : 8) : 0} />;
      })}
      <svg width={660} height={620} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d="M 62 112 Q 274 -10 486 112" fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
        <path d="M 486 112 l -4 -28 M 486 112 l -28 -2" fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
        <path d="M 62 112 l 4 -28 M 62 112 l 28 -2" fill="none" stroke={VIO} strokeWidth={9} strokeLinecap="round" />
      </svg>
      <div style={{ position: 'absolute', left: 330, top: 400, transform: 'translateX(-50%)', background: VIO, color: '#fff', borderRadius: 999, padding: '0 56px', fontSize: 104, fontWeight: 900, lineHeight: '140px', whiteSpace: 'nowrap' }}>÷ 88 ?</div>
    </div>
  </ThumbFrame>
);

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style" /> : null;
const SCENES: Record<string, SceneComponent> = {
  intro: Intro, question: Question, asked: Asked, try1: Try1, 'sol1-eleven': Eleven, 'sol1-eight': Eight,
  sol2: Sol2, traps: Traps, variant: Variant, try2: Try2, 'variant-answer': VariantAnswer, recap: Recap,
};
