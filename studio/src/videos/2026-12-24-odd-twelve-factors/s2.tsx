import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { type Scene } from '../../lib/Explainer';
import { Answer, Confetti } from '../../lib/ui';
import { PauseQ, Q8 } from './s1';
import {
  A, C, Card, ChoiceChips, DChip, ease, ShapeCard, SHAPES8, Strike, Tag, Tex, Tile, QText, V, OK, RED, CHIME, pc, T, lend, nextStart, sstart, wf, lineAt, PCOL,
} from './parts';

type SC = React.FC<{ scene: Scene }>;

// ---------------------------------------------------------------- sol1-compare
export const Compare: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  // card order: 12, 6x2, 4x3, 3x2x2
  const tags = ['12', '6 × 2', '4 × 3', '3 × 2 × 2'];
  const nums = [177147, 1215, 675, 315];
  const order = [...nums.keys()].sort((a, b) => nums[a] - nums[b]); // sorted position -> index
  const sortedPos = (i: number) => order.indexOf(i);
  const tSort = lineAt(s, 1);
  const p = ease(f, tSort, 30);
  const cx = (pos: number) => 320 + pos * 400;
  const win = 3;
  const tReveal = lineAt(s, 2) + 14;
  const tEnd = lend(s, 2);
  const val = (i: number): React.ReactNode => {
    const col = i === win && f >= tReveal ? OK : C.ink;
    if (i === 0) return <Tex tex={T`${pc(3)}^{11}`} size={92} />;
    const t = i === 1 ? '1,215' : i === 2 ? '675' : f >= tReveal ? '315' : '?';
    return <div style={{ fontSize: 92, fontWeight: 900, color: i === win && f < tReveal ? C.muted : col }}>{t}</div>;
  };
  return (
    <>
      <ChoiceChips x={160} y={150} size={48} gap={20} lit={1} litAt={tEnd} />
      <A at={wf(s, 0, 'every')} x={160} y={270} style={{ fontSize: 52, fontWeight: 900, color: V }}>every odd 12-factor number fits a shape</A>
      {tags.map((tg, i) => {
        const x = cx(i + (sortedPos(i) - i) * p);
        const at = wf(s, 0, 'one of these') + i * 6;
        return (
          <A key={i} at={at} x={x - 150} y={500} w={300} style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ height: 126, display: 'flex', alignItems: 'center' }}>{val(i)}</div>
            <div style={{ marginTop: 14 }}><Tag size={48}>{tg}</Tag></div>
          </A>
        );
      })}
      {f >= tReveal && (
        <div style={{ position: 'absolute', left: cx(0) - 150, top: 460, width: 300, height: 290, borderRadius: 30, border: `8px solid ${OK}`, opacity: ease(f, tReveal, 8) }} />
      )}
      <Confetti x={1560} y={250} start={tEnd} seed={7} />
      <Answer x={1560} y={260} value="B" start={tEnd} chime={CHIME} />
    </>
  );
};

// ---------------------------------------------------------------- sol2
const ROW = 72;
const Y0 = 290;
const Pair: React.FC<{ a: number; b: number; n: number; at: number; out: number; x: number; y: number }> = ({ a, b, n, at, out, x, y }) => (
  <A at={at} out={out} x={x} y={y}><Tex tex={T`${a} \times ${b} = ${n}`} size={60} color={OK} /></A>
);
const Miss: React.FC<{ n: number; at: number; out: number; x: number; y: number }> = ({ n, at, out, x, y }) => (
  <A at={at} out={out} x={x} y={y}><span style={{ fontSize: 60, fontWeight: 900, color: RED }}>{n} ✗</span></A>
);
const Head: React.FC<{ letter: string; val: string; at: number; out: number; color: string }> = ({ letter, val, at, out, color }) => (
  <A at={at} out={out} x={160} y={150}>
    <span style={{ background: C.card, border: `5px solid ${color}`, color, borderRadius: 22, padding: '6px 28px', fontSize: 62, fontWeight: 900 }}>
      <span style={{ opacity: 0.8, fontSize: 48, marginRight: 14 }}>{letter}</span>{val}
    </span>
  </A>
);

export const Sol2: SC = ({ scene: s }) => {
  const E = (i: number) => nextStart(s, i) - 4;
  const hold = (i: number) => nextStart(s, i) + 40;
  const L = 160;
  const R = 1000;
  return (
    <>
      {/* L0 */}
      <ChoiceChips x={160} y={150} size={48} gap={20} at={wf(s, 0, 'test the choices')} out={E(0)} />
      <A at={wf(s, 0, 'odd factors') } out={E(0)} x={160} y={270}><Tag color={OK} size={54}>odd factors only</Tag></A>

      {/* L1 + L2: choice A, 225 */}
      <Head letter="A" val="225" at={lineAt(s, 1)} out={E(2)} color={V} />
      <A at={lineAt(s, 1)} out={E(5)} x={900} y={156}><Tag size={52}>12 factors?</Tag></A>
      <Pair a={1} b={225} n={225} at={wf(s, 1, 'one and')} out={E(2)} x={L} y={Y0} />
      <Pair a={3} b={75} n={225} at={wf(s, 1, 'three and')} out={E(2)} x={L} y={Y0 + ROW} />
      <Pair a={5} b={45} n={225} at={wf(s, 1, 'five and')} out={E(2)} x={L} y={Y0 + ROW * 2} />
      <Pair a={9} b={25} n={225} at={wf(s, 1, 'nine and')} out={E(2)} x={L} y={Y0 + ROW * 3} />
      <A at={wf(s, 2, 'fifteen times')} out={E(2)} x={L} y={Y0 + ROW * 4}><Tex tex={T`15 \times 15 = 225`} size={60} color={OK} /></A>
      <A at={wf(s, 2, 'just one')} out={E(2)} x={620} y={Y0 + ROW * 4 + 4}><Tag size={48}>counts once</Tag></A>
      <Miss n={7} at={wf(s, 2, 'seven')} out={E(2)} x={L} y={Y0 + ROW * 5 + 20} />
      <Miss n={11} at={wf(s, 2, 'eleven')} out={E(2)} x={L + 190} y={Y0 + ROW * 5 + 20} />
      <Miss n={13} at={wf(s, 2, 'thirteen')} out={E(2)} x={L + 420} y={Y0 + ROW * 5 + 20} />
      <A at={wf(s, 2, 'four pairs')} out={hold(2)} x={R} y={Y0 + 50}><Tex tex={T`4 \text{ pairs} + 1 \phantom{= 9}`} size={66} /></A>
      <A at={wf(s, 2, 'nine')} out={hold(2)} x={R} y={Y0 + 50}><Tex tex={T`\phantom{4 \text{ pairs} + 1} = 9`} size={66} /></A>
      <A at={wf(s, 2, 'nine')} out={hold(2)} x={R} y={Y0 + 150}><Tag color={RED} size={56}>225: 9 factors ✗</Tag></A>

      {/* L3 - L5: choice B, 315 */}
      <Head letter="B" val="315" at={lineAt(s, 3)} out={E(5)} color={OK} />
      <Pair a={1} b={315} n={315} at={wf(s, 3, 'one and')} out={E(5)} x={L} y={Y0} />
      <Pair a={3} b={105} n={315} at={wf(s, 3, 'three and')} out={E(5)} x={L} y={Y0 + ROW} />
      <Pair a={5} b={63} n={315} at={wf(s, 3, 'five and')} out={E(5)} x={L} y={Y0 + ROW * 2} />
      <Pair a={7} b={45} n={315} at={wf(s, 4, 'seven and')} out={E(5)} x={L} y={Y0 + ROW * 3} />
      <Pair a={9} b={35} n={315} at={wf(s, 4, 'nine and')} out={E(5)} x={L} y={Y0 + ROW * 4} />
      <Pair a={15} b={21} n={315} at={wf(s, 4, 'fifteen and')} out={E(5)} x={L} y={Y0 + ROW * 5} />
      <Miss n={11} at={wf(s, 4, 'eleven')} out={E(5)} x={R} y={Y0} />
      <Miss n={13} at={wf(s, 4, 'thirteen')} out={E(5)} x={R} y={Y0 + ROW} />
      <Miss n={17} at={wf(s, 4, 'seventeen')} out={E(5)} x={R} y={Y0 + ROW * 2} />
      <A at={wf(s, 5, 'nineteen times')} out={E(5)} x={R} y={Y0 + ROW * 3 + 30}><Tex tex={T`19 \times 19 \phantom{> 315}`} size={60} color={RED} /></A>
      <A at={wf(s, 5, 'three hundred')} out={E(5)} x={R} y={Y0 + ROW * 3 + 30}><Tex tex={T`\phantom{19 \times 19} > 315`} size={60} color={RED} /></A>
      <A at={wf(s, 5, 'so the list')} out={E(5)} x={1550} y={Y0 + ROW * 3 + 30}><Tag color={RED} size={52}>stop</Tag></A>
      <A at={wf(s, 5, 'six pairs')} out={E(5)} x={R} y={Y0 + ROW * 4 + 50} style={{ fontSize: 66, fontWeight: 900, color: OK }}>6 pairs</A>
      <A at={wf(s, 5, 'twelve factors')} out={E(5)} x={R} y={Y0 + ROW * 5 + 50} style={{ fontSize: 66, fontWeight: 900, color: OK }}>12 factors ✓</A>

      {/* L6 */}
      <ChoiceChips x={160} y={150} size={48} gap={20} at={lineAt(s, 6)} lit={1} litAt={lineAt(s, 6)} />
      <A at={wf(s, 6, 'so')} x={160} y={380} style={{ fontSize: 88, fontWeight: 900 }}>
        <span style={{ color: RED }}>A ✗</span> <span style={{ color: C.muted }}>→</span> <span style={{ color: OK }}>B ✓</span>
      </A>
      <A at={wf(s, 6, 'first one')} x={160} y={560}><Tag color={V} size={58}>first that works = the answer</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- traps
const TrapChip: React.FC<{ letter: string; val: string; at: number; out: number; strike?: number }> = ({ letter, val, at, out, strike }) => {
  const chip = (
    <span style={{ background: C.card, border: `5px solid ${RED}`, color: RED, borderRadius: 22, padding: '8px 30px', fontSize: 64, fontWeight: 900 }}>
      <span style={{ fontSize: 48, marginRight: 14, opacity: 0.8 }}>{letter}</span>{val}
    </span>
  );
  return <A at={at} out={out} x={160} y={150}>{strike === undefined ? chip : <Strike at={strike}>{chip}</Strike>}</A>;
};

export const Traps: SC = ({ scene: s }) => {
  const H = (i: number) => nextStart(s, i) + 24; // a trap's chip and working leave together
  const N = (i: number) => H(i - 1) + 6; // then the next chip comes, as its number is said
  const X = 1000;
  return (
    <>
      {/* L0: A */}
      <TrapChip letter="A" val="225" at={lineAt(s, 0)} out={H(0)} strike={wf(s, 0, 'not twelve')} />
      <A at={wf(s, 0, 'three squared')} out={H(0)} x={160} y={330}><Tex tex={T`${pc(3)}^2 \times ${pc(5)}^2`} size={84} /></A>
      <A at={wf(s, 0, 'three times three')} out={H(0)} x={160} y={470}><Tex tex={T`3 \times 3 \phantom{= 9}`} size={84} /></A>
      <A at={wf(s, 0, 'nine')} out={H(0)} x={160} y={470}><Tex tex={T`\phantom{3 \times 3} = 9`} size={84} /></A>
      <A at={wf(s, 0, 'nine')} out={H(0)} x={X} y={470}><Tag color={RED} size={56}>9 factors</Tag></A>
      <A at={wf(s, 0, 'not twelve')} out={H(0)} x={X} y={580}><Tag color={RED} size={56}>not 12</Tag></A>

      {/* L1: C */}
      <TrapChip letter="C" val="405" at={N(1)} out={H(1)} strike={wf(s, 1, 'not twelve')} />
      <A at={wf(s, 1, 'three to the')} out={H(1)} x={160} y={330}><Tex tex={T`${pc(3)}^4 \times ${pc(5)}`} size={84} /></A>
      <A at={wf(s, 1, 'five times two')} out={H(1)} x={160} y={470}><Tex tex={T`5 \times 2 \phantom{= 10}`} size={84} /></A>
      <A at={wf(s, 1, 'ten')} out={H(1)} x={160} y={470}><Tex tex={T`\phantom{5 \times 2} = 10`} size={84} /></A>
      <A at={wf(s, 1, 'ten')} out={H(1)} x={X} y={470}><Tag color={RED} size={56}>10 factors</Tag></A>
      <A at={wf(s, 1, 'not twelve')} out={H(1)} x={X} y={580}><Tag color={RED} size={56}>not 12</Tag></A>

      {/* L2: D */}
      <TrapChip letter="D" val="675" at={N(2)} out={H(2)} />
      <A at={wf(s, 2, 'does have')} out={H(2)} x={160} y={330}><Tex tex={T`${pc(3)}^3 \times ${pc(5)}^2`} size={84} /></A>
      <A at={wf(s, 2, 'twelve factors')} out={H(2)} x={X} y={340}><Tag color={OK} size={56}>12 factors ✓</Tag></A>
      <A at={wf(s, 2, 'four times three')} out={H(2)} x={160} y={470}><Tag size={56}>4 × 3</Tag></A>
      <A at={wf(s, 2, 'too big')} out={H(2)} x={X} y={470}><Tag color={RED} size={56}>too big</Tag></A>

      {/* L3: E */}
      <TrapChip letter="E" val="945" at={N(3)} out={H(3)} strike={wf(s, 3, 'sixteen')} />
      <A at={wf(s, 3, 'three cubed')} out={H(3)} x={160} y={330}><Tex tex={T`${pc(3)}^3 \times ${pc(5)} \times ${pc(7)}`} size={84} /></A>
      <A at={wf(s, 3, 'four times')} out={H(3)} x={160} y={470}><Tex tex={T`4 \times 2 \times 2 \phantom{= 16}`} size={84} /></A>
      <A at={wf(s, 3, 'sixteen')} out={H(3)} x={160} y={470}><Tex tex={T`\phantom{4 \times 2 \times 2} = 16`} size={84} /></A>
      <A at={wf(s, 3, 'sixteen')} out={H(3)} x={X + 200} y={470}><Tag color={RED} size={56}>16 factors</Tag></A>

      {/* L4: even */}
      <A at={N(4)} x={0} y={0}>
        <Card x={160} y={150} w={1600} pad={28}><QText size={58} marks={[undefined, wf(s, 4, 'odd'), undefined]} /></Card>
      </A>
      <A at={wf(s, 4, 'sixty')} x={160} y={480}>
        <div style={{ width: 200, height: 130, borderRadius: 30, background: C.violetSoft, border: `6px solid ${V}`, color: V, fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>60</div>
      </A>
      <A at={wf(s, 4, 'sixty') + 14} x={440} y={500}><Tag color={RED} size={64}>even</Tag></A>
      <A at={wf(s, 4, 'but the')} x={140} y={540} style={{ width: 240, height: 8, borderRadius: 4, background: RED }}>{' '}</A>
    </>
  );
};

// ---------------------------------------------------------------- variant
export const Variant: SC = ({ scene: s }) => (
  <A at={wf(s, 0, 'what is')} x={0} y={0}>
    <Card x={160} y={260} w={1600} pad={44}>
      <Q8 size={76} at8={wf(s, 0, 'eight')} />
    </Card>
  </A>
);

// ---------------------------------------------------------------- variant-answer
const VRow: React.FC<{ tag: string; parts: [string, number][]; y: number; dim?: number; tagAt?: number; extra?: React.ReactNode }> = ({ tag, parts, y, dim = 1, tagAt = parts[0][1], extra }) => (
  <>
    <A at={tagAt} x={160} y={y + 6} w={260} style={{ textAlign: 'center', opacity: dim }}><Tag size={52}>{tag}</Tag></A>
    {parts.map(([tex, at], k) => (
      <A key={k} at={at} x={450} y={y} style={{ opacity: dim }}><Tex tex={tex} size={70} /></A>
    ))}
    {extra}
  </>
);

export const VAnswer: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tWin = lineAt(s, 5) + 10;
  const tEnd = lend(s, 5);
  const dim = 1 - 0.55 * ease(f, lineAt(s, 4), 14);
  const shapeAt = [wf(s, 0, 'eight alone'), wf(s, 0, 'four times two'), wf(s, 0, 'two times two times two')];
  const t3 = wf(s, 3, 'three times five');
  return (
    <>
      {SHAPES8.map((_, k) => <ShapeCard key={k} arr={SHAPES8} i={k} at={shapeAt[k]} y={150} />)}
      <VRow tag="8" y={330} dim={dim} parts={[[T`${pc(3)}^7 \phantom{> 2{,}000}`, wf(s, 1, 'three to the')], [T`\phantom{3^7} > 2{,}000`, wf(s, 1, 'two thousand')]]} />
      <VRow tag="4 × 2" y={455} dim={dim} parts={[[T`${pc(3)}^3 \times ${pc(5)} \phantom{= 135}`, wf(s, 2, 'three cubed')], [T`\phantom{3^3 \times 5} = 135`, wf(s, 2, 'one hundred')]]} />
      <VRow
        tag="2 × 2 × 2"
        y={590}
        tagAt={lineAt(s, 3)}
        parts={[[T`${pc(3)} \times ${pc(5)} \times ${pc(7)} =`, t3]]}
        extra={<A at={t3} x={904} y={580} style={{ fontSize: 80, fontWeight: 900, color: f >= tWin ? OK : C.muted }}>{f >= tWin ? '105' : '?'}</A>}
      />
      <A at={wf(s, 3, 'three different')} out={t3 - 10} x={450} y={600} style={{ fontSize: 56, fontWeight: 900, color: V }}>3 different primes</A>
      {f >= tWin && <div style={{ position: 'absolute', left: 135, top: 568, width: 950, height: 138, borderRadius: 26, border: `7px solid ${OK}`, opacity: ease(f, tWin, 8) }} />}
      <Confetti x={1560} y={470} start={tEnd} seed={11} />
      <Answer x={1560} y={470} value="105" start={tEnd} chime={CHIME} />
    </>
  );
};

// ---------------------------------------------------------------- recap
export const Recap: SC = ({ scene: s }) => {
  const tP = wf(s, 0, 'for each prime');
  const xs = [470, 700, 930];
  return (
    <>
      <A at={wf(s, 0, 'write')} x={160} y={150}><Tex tex={T`12 =`} size={110} /></A>
      {xs.map((x, k) => (
        <A key={k} at={wf(s, 0, 'write') + 8 + k * 8} x={x} y={150}><Tex tex={k === 0 ? '3' : '2'} size={110} color={V} /></A>
      ))}
      {[575, 805].map((x, k) => (
        <A key={k} at={wf(s, 0, 'write') + 12 + k * 8} x={x} y={160}><Tex tex={T`\times`} size={90} /></A>
      ))}
      {[3, 5, 7].map((p, k) => (
        <A key={p} at={tP + k * 8} x={xs[k] - 25} y={310}><Tile p={p} size={100} /></A>
      ))}
      <A at={wf(s, 1, 'odd')} x={160} y={470}><Tag size={56}>odd: start at 3</Tag></A>
      <A at={wf(s, 1, 'big powers')} x={160} y={580} w={1600} style={{ whiteSpace: 'normal' }}>
        <div style={{ background: C.card, border: `5px solid ${OK}`, borderRadius: 28, padding: '24px 40px', fontSize: 54, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
          <span style={{ color: OK }}>Big powers on small primes,</span> then compare every shape
        </div>
      </A>
      <A at={wf(s, 2, 'eighteen')} x={850} y={470}><Tag color={OK} size={56}>odd, 18 factors?</Tag></A>
      <SignOff start={wf(s, 2, 'happy') - 24} text="Happy hunting!" />
    </>
  );
};

export { PauseQ, ChoiceChips, DChip, Strike, PCOL, sstart, Tile };
