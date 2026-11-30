import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { type Scene } from '../../lib/Explainer';
import { Answer, Confetti } from '../../lib/ui';
import { PauseQ } from './s1';
import {
  A, C, Card, ChoiceChips, DChip, ease, ShapeCard, SHAPES16, SHAPES18, Strike, Tag, Tex, Tile, V, OK, RED, CHIME, pc, T, lend, nextStart, sstart, wf, cardX, lineAt, PCOL,
} from './parts';

type SC = React.FC<{ scene: Scene }>;

// ---------------------------------------------------------------- sol1-compare
export const Compare: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  // card order: 16, 8x2, 4x4, 4x2x2, 2x2x2x2
  const vals = ['32,768', '384', '216', '120', '210'];
  const tags = ['16', '8 × 2', '4 × 4', '4 × 2 × 2', '2 × 2 × 2 × 2'];
  const nums = [32768, 384, 216, 120, 210];
  const order = [...nums.keys()].sort((a, b) => nums[a] - nums[b]); // sorted position -> index
  const sortedPos = (i: number) => order.indexOf(i);
  const tSort = wf(s, 2, 'one hundred') - 4; // "one hundred twenty"
  const p = ease(f, tSort, 30);
  const cx = (pos: number) => 320 + pos * 320;
  const win = 3;
  const tEnd = lend(s, 2);
  return (
    <>
      <ChoiceChips x={160} y={150} size={44} gap={20} lit={0} litAt={tSort + 30} />
      <A at={wf(s, 0, 'every number')} x={160} y={250} style={{ fontSize: 52, fontWeight: 900, color: V }}>every 16-divisor number fits a shape</A>
      {vals.map((v, i) => {
        const x = cx(i + (sortedPos(i) - i) * p);
        const at = wf(s, 0, 'line up') + i * 6;
        return (
          <A key={i} at={at} x={x - 150} y={500} w={300} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: i === 0 ? 84 : 92, fontWeight: 900, color: i === win && p > 0.9 ? OK : C.ink }}>{v}</div>
            <div style={{ marginTop: 14 }}><Tag size={34}>{tags[i]}</Tag></div>
          </A>
        );
      })}
      {p > 0.9 && (
        <div style={{ position: 'absolute', left: cx(0) - 150, top: 468, width: 300, height: 250, borderRadius: 30, border: `8px solid ${OK}`, opacity: ease(f, tSort + 26, 8) }} />
      )}
      <Confetti x={1560} y={250} start={tEnd} seed={7} />
      <Answer x={1560} y={260} value="A" start={tEnd} chime={CHIME} />
    </>
  );
};

// ---------------------------------------------------------------- sol2
const ROW = 66;
const Pair: React.FC<{ a: number; b: number; at: number; x: number; y: number }> = ({ a, b, at, x, y }) => (
  <A at={at} x={x} y={y}><Tex tex={T`${a} \times ${b} = 120`} size={54} color={OK} /></A>
);
const Miss: React.FC<{ n: number; at: number; x: number; y: number }> = ({ n, at, x, y }) => (
  <A at={at} x={x} y={y}><span style={{ fontSize: 54, fontWeight: 900, color: RED }}>{n} ✗</span></A>
);

export const Sol2: SC = ({ scene: s }) => {
  const Y0 = 330;
  const L = [160, 760];
  return (
    <>
      <A at={0} x={160} y={150}>
        <span style={{ background: OK, color: '#fff', borderRadius: 20, padding: '6px 28px', fontSize: 62, fontWeight: 900 }}><span style={{ opacity: 0.8, fontSize: 44, marginRight: 14 }}>A</span>120</span>
      </A>
      <A at={wf(s, 0, 'smallest choice')} x={470} y={162} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>smallest choice</A>
      <A at={wf(s, 0, 'does it have')} x={1050} y={150}><Tag size={52}>16 divisors?</Tag></A>
      <Pair a={1} b={120} at={wf(s, 1, 'one and one hundred')} x={L[0]} y={Y0} />
      <Pair a={2} b={60} at={wf(s, 1, 'two and sixty')} x={L[0]} y={Y0 + ROW} />
      <Pair a={3} b={40} at={wf(s, 2, 'three and forty')} x={L[0]} y={Y0 + ROW * 2} />
      <Pair a={4} b={30} at={wf(s, 2, 'four and thirty')} x={L[0]} y={Y0 + ROW * 3} />
      <Pair a={5} b={24} at={wf(s, 2, 'five and twenty-four')} x={L[0]} y={Y0 + ROW * 4} />
      <Pair a={6} b={20} at={wf(s, 2, 'six and twenty')} x={L[0]} y={Y0 + ROW * 5} />
      <Miss n={7} at={wf(s, 3, 'seven')} x={L[1]} y={Y0} />
      <Pair a={8} b={15} at={wf(s, 3, 'eight and fifteen')} x={L[1]} y={Y0 + ROW} />
      <Miss n={9} at={wf(s, 3, 'nine')} x={L[1]} y={Y0 + ROW * 2} />
      <Pair a={10} b={12} at={wf(s, 3, 'ten and twelve')} x={L[1]} y={Y0 + ROW * 3} />
      <A at={wf(s, 4, 'eleven times')} x={L[1]} y={Y0 + ROW * 4 + 10}><Tex tex={T`11 \times 11 > 120`} size={54} color={RED} /></A>
      <A at={wf(s, 4, 'already past')} x={L[1] + 520} y={Y0 + ROW * 4 + 8}><Tag color={RED} size={44}>stop</Tag></A>
      <A at={wf(s, 4, 'eight pairs')} x={1280} y={Y0 + 30} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 66, fontWeight: 900, color: OK }}>8 pairs</div>
        <div style={{ fontSize: 66, fontWeight: 900, color: OK }}>16 divisors</div>
      </A>
      <A at={wf(s, 5, 'the smallest choice')} x={160} y={Y0 + ROW * 6 + 8} style={{ fontSize: 50, fontWeight: 900, color: V }}>smallest choice that works = the answer (multiple choice)</A>
    </>
  );
};

// ---------------------------------------------------------------- traps
const TrapChip: React.FC<{ letter: string; val: string; at: number; out: number }> = ({ letter, val, at, out }) => (
  <A at={at} out={out} x={160} y={150}>
    <span style={{ background: C.card, border: `5px solid ${RED}`, color: RED, borderRadius: 22, padding: '8px 30px', fontSize: 64, fontWeight: 900 }}>
      <span style={{ fontSize: 44, marginRight: 14, opacity: 0.8 }}>{letter}</span>{val}
    </span>
  </A>
);

export const Traps: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const E = (i: number) => nextStart(s, i) - 4;
  const B0 = lineAt(s, 0);
  const t1 = lineAt(s, 1);
  const swap = wf(s, 1, 'swap');
  const morph = ease(f, swap + 4, 14);
  const rowsAt = wf(s, 1, 'times four');
  return (
    <>
      {/* L0 + L1: choice B */}
      <TrapChip letter="B" val="210" at={B0} out={E(1)} />
      {[2, 3, 5, 7].map((p, k) => {
        const seven = p === 7;
        return (
          <A key={p} at={wf(s, 0, 'four different primes') + k * 6} out={E(1)} x={160 + k * 130} y={330}>
            <div style={{ opacity: seven ? 1 - morph : 1 }}><Tile p={p} size={110} /></div>
          </A>
        );
      })}
      {[0, 1].map((k) => (
        <A key={k} at={swap + 8} out={E(1)} x={160 + (3 + k) * 130 - 130 + 130} y={330}><Tile p={2} size={110} /></A>
      ))}
      <A at={wf(s, 0, 'does have')} out={E(1)} x={880} y={346}><Tag color={OK} size={46}>16 divisors ✓</Tag></A>
      <A at={rowsAt} out={E(1)} x={160} y={500}><Tex tex={T`\times 7 \;\to\; \times 4`} size={66} /></A>
      <A at={wf(s, 1, 'smaller')} out={E(1)} x={160} y={600}><Tex tex={T`210 \;\to\; 120`} size={66} /></A>
      <A at={wf(s, 1, 'still sixteen')} out={E(1)} x={160} y={700}><Tex tex={T`2 \times 2 \times 2 \times 2 = 16 \;\to\; 4 \times 2 \times 2 = 16`} size={54} /></A>

      {/* L2: C */}
      <TrapChip letter="C" val="216" at={lineAt(s, 2)} out={E(2)} />
      <A at={wf(s, 2, 'two cubed')} out={E(2)} x={160} y={340}><Tex tex={T`${pc(2)}^3 \times ${pc(3)}^3`} size={84} /></A>
      <A at={wf(s, 2, 'its shape')} out={E(2)} x={160} y={470}><Tag size={52}>4 × 4</Tag></A>
      <A at={wf(s, 2, 'too big')} out={E(2)} x={160} y={580}><Tag color={RED} size={56}>too big</Tag></A>

      {/* L3: D */}
      <TrapChip letter="D" val="384" at={lineAt(s, 3)} out={E(3)} />
      <A at={wf(s, 3, 'smallest of')} out={E(3)} x={160} y={340}><Tex tex={T`${pc(2)}^7 \times ${pc(3)}`} size={84} /></A>
      <A at={wf(s, 3, 'shape')} out={E(3)} x={160} y={470}><Tag size={52}>8 × 2</Tag></A>
      <A at={wf(s, 3, 'too big')} out={E(3)} x={160} y={580}><Tag color={RED} size={56}>too big</Tag></A>

      {/* L4: E */}
      <TrapChip letter="E" val="480" at={lineAt(s, 4)} out={E(4)} />
      <A at={lineAt(s, 4) + 30} out={E(4)} x={160} y={340}><Tex tex={T`${pc(2)}^5 \times ${pc(3)} \times ${pc(5)}`} size={84} /></A>
      <A at={wf(s, 4, 'twenty-four')} out={E(4)} x={160} y={470}><Tex tex={T`6 \times 2 \times 2 = 24`} size={84} /></A>
      <A at={wf(s, 4, 'twenty-four divisors')} out={E(4)} x={160} y={615}><Tag color={RED} size={56}>24 divisors ✗</Tag></A>

      {/* L5: the habit */}
      <A at={wf(s, 5, 'remember')} x={160} y={300} w={1560} style={{ whiteSpace: 'normal' }}>
        <div style={{ background: C.card, border: `5px solid ${V}`, borderRadius: 28, padding: '34px 44px', fontSize: 62, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
          16 divisors isn't enough.<br />
          <span style={{ color: V }}>The answer must beat every other shape.</span>
        </div>
      </A>
    </>
  );
};

// ---------------------------------------------------------------- variant
export const Variant: SC = ({ scene: s }) => (
  <Card x={160} y={260} w={1600} pad={44}>
    <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.3, whiteSpace: 'normal' }}>
      What is the smallest positive integer with exactly <span style={{ color: V, fontWeight: 900, fontSize: 96 }}>18</span> positive divisors?
    </div>
  </Card>
);

// ---------------------------------------------------------------- variant-answer
const VRow: React.FC<{ tag: string; tex: string; at: number; y: number; dim?: number; extra?: React.ReactNode }> = ({ tag, tex, at, y, dim = 1, extra }) => (
  <A at={at} x={160} y={y}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 30, opacity: dim }}>
      <div style={{ width: 260, textAlign: 'center' }}><Tag size={46}>{tag}</Tag></div>
      <Tex tex={tex} size={66} />
      {extra}
    </div>
  </A>
);

export const VAnswer: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tWin = sstart(s, 5, 0) - 2;
  const tEnd = lend(s, 5);
  const gray = ease(f, tWin, 14);
  const shapeAt = [wf(s, 0, 'eighteen alone'), wf(s, 0, 'nine times two'), wf(s, 0, 'six times three'), wf(s, 0, 'three times three times two')];
  return (
    <>
      {SHAPES18.map((_, k) => <ShapeCard key={k} arr={SHAPES18} i={k} at={shapeAt[k]} y={150} />)}
      <VRow tag="18" tex={T`${pc(2)}^{17}`} at={wf(s, 0, 'eighteen alone')} y={330} dim={1 - 0.55 * gray} extra={<Tag color={RED} size={46}>giant</Tag>} />
      <VRow tag="9 × 2" tex={T`${pc(2)}^8 \times ${pc(3)} = 256 \times 3 = 768`} at={wf(s, 1, 'two to the eighth')} y={450} dim={1 - 0.55 * gray} />
      <VRow tag="6 × 3" tex={T`${pc(2)}^5 \times ${pc(3)}^2 = 32 \times 9 = 288`} at={wf(s, 2, 'two to the fifth')} y={570} dim={1 - 0.55 * gray} />
      <VRow
        tag="3 × 3 × 2"
        tex={T`${pc(2)}^2 \times ${pc(3)}^2 \times ${pc(5)} = 4 \times 9 \times 5 =`}
        at={wf(s, 3, 'two squared')}
        y={690}
        extra={
          <span style={{ fontSize: 76, fontWeight: 900, color: f >= tWin ? OK : C.muted }}>{f >= tWin ? '180' : '?'}</span>
        }
      />
      {f >= tWin && <div style={{ position: 'absolute', left: 150, top: 672, width: 1440, height: 110, borderRadius: 26, border: `7px solid ${OK}`, opacity: ease(f, tWin, 8) }} />}
      <Confetti x={1620} y={470} start={tEnd} seed={11} />
      <Answer x={1620} y={470} value="180" start={tEnd} chime={CHIME} />
    </>
  );
};

// ---------------------------------------------------------------- recap
export const Recap: SC = ({ scene: s }) => (
  <>
    <A at={0} x={160} y={170} w={1600} style={{ whiteSpace: 'normal' }}>
      <div style={{ background: C.card, border: `5px solid ${V}`, borderRadius: 28, padding: '28px 40px', fontSize: 54, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
        <span style={{ color: V }}>Divisor count</span> = multiply one plus-one number for each prime
      </div>
    </A>
    <A at={wf(s, 1, 'to keep')} x={160} y={430} w={1600} style={{ whiteSpace: 'normal' }}>
      <div style={{ background: C.card, border: `5px solid ${OK}`, borderRadius: 28, padding: '28px 40px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
        <span style={{ color: OK }}>Smallest number:</span> biggest powers on the smallest primes, then compare every shape
      </div>
    </A>
    <A at={wf(s, 2, 'twelve divisors')} x={160} y={700}><Tag size={60}>12 divisors?</Tag></A>
    <SignOff start={lineAt(s, 2) + Math.round(s.lines[2].frames * 0.1)} text="Happy hunting!" />
  </>
);

export { PauseQ, ChoiceChips, DChip, Strike, SHAPES16, PCOL, cardX };
