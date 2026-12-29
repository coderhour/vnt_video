import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { type Scene } from '../../lib/Explainer';
import { Answer, Confetti } from '../../lib/ui';
import { PauseQ } from './s1';
import {
  A, C, Card, ChoiceChips, DChip, ease, ShapeCard, SHAPES12, SHAPES8, Tag, Tex, Tile, V, OK, RED, CHIME, pc, T, lend, nextStart, segStart, wf, lineAt,
} from './parts';

type SC = React.FC<{ scene: Scene }>;

// ---------------------------------------------------------------- sol1-compare
export const Compare: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  // card order: 12, 6x2, 4x3, 3x2x2
  const tags = ['12', '6 × 2', '4 × 3', '3 × 2 × 2'];
  const cx = (pos: number) => 360 + pos * 400;
  const tWin = wf(s, 1, 'eighty four');
  const tEnd = lend(s, 1);
  const won = f >= tWin;
  const dim = 1 - 0.6 * ease(f, wf(s, 0, 'smaller than'), 14);
  return (
    <>
      <ChoiceChips x={160} y={150} size={48} gap={20} lit={2} litAt={tWin} />
      <A at={wf(s, 0, 'twelve times')} x={160} y={290} style={{ fontSize: 56, fontWeight: 900, color: V }}>every shape gives a number: compare them</A>
      {tags.map((tag, i) => (
        <A key={i} at={lineAt(s, 0) + i * 6} x={cx(i) - 170} y={480} w={340} style={{ textAlign: 'center' }}>
          <div style={{ height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: i === 3 ? (won ? OK : V) : C.ink, opacity: i === 3 ? 1 : dim }}>
            {i === 0 ? <Tex tex={T`${pc(7)}^{11}`} size={96} /> : i === 1 ? '224' : i === 2 ? '392' : won ? '84' : f >= wf(s, 0, 'twelve times') ? <Tex tex={T`12 \times 7`} size={84} color={V} /> : '?'}
          </div>
          <div style={{ marginTop: 14, opacity: i === 3 ? 1 : dim }}><Tag size={48}>{tag}</Tag></div>
        </A>
      ))}
      {won && <div style={{ position: 'absolute', left: cx(3) - 190, top: 460, width: 380, height: 270, borderRadius: 30, border: `8px solid ${OK}`, opacity: ease(f, tWin, 8) }} />}
      <Confetti x={1560} y={260} start={tEnd} seed={7} />
      <Answer x={1560} y={260} value="C" start={tEnd} chime={CHIME} />
    </>
  );
};

// ---------------------------------------------------------------- sol2
const ROW = 70;
const Y0 = 380;
const Pair: React.FC<{ a: number; b: number; n: number; at: number; out?: number; k: number }> = ({ a, b, n, at, out, k }) => (
  <A at={at} out={out} x={160} y={Y0 + ROW * k}><Tex tex={T`${a} \times ${b} = ${n}`} size={56} color={OK} /></A>
);

export const Sol2: SC = ({ scene: s }) => {
  const E = (i: number) => nextStart(s, i) - 4;
  const res = (at: number, text: string, color: string, y: number) => (
    <A at={at} x={900} y={y}><Tag color={color} size={56}>{text}</Tag></A>
  );
  return (
    <>
      <ChoiceChips x={160} y={150} size={48} gap={20} pulses={[wf(s, 1, 'fifty six'), wf(s, 2, 'seventy'), wf(s, 3, 'eighty four')]} />
      <A at={wf(s, 0, 'multiples of seven')} x={160} y={262}><Tag size={52}>all multiples of 7</Tag></A>
      <A at={wf(s, 0, 'count divisors')} x={700} y={262}><Tag size={52} color={OK}>count the divisors</Tag></A>
      {/* 56 */}
      <Pair a={1} b={56} n={56} k={0} at={wf(s, 1, 'one and fifty six')} out={E(1)} />
      <Pair a={2} b={28} n={56} k={1} at={wf(s, 1, 'two and twenty eight')} out={E(1)} />
      <Pair a={4} b={14} n={56} k={2} at={wf(s, 1, 'four and fourteen')} out={E(1)} />
      <Pair a={7} b={8} n={56} k={3} at={wf(s, 1, 'seven and eight')} out={E(1)} />
      <A at={wf(s, 1, 'only eight')} x={1290} y={150}><Tag color={RED} size={48}>56: 8 divisors ✗</Tag></A>
      {/* 70 */}
      <Pair a={1} b={70} n={70} k={0} at={wf(s, 2, 'one and seventy')} out={E(2)} />
      <Pair a={2} b={35} n={70} k={1} at={wf(s, 2, 'two and thirty five')} out={E(2)} />
      <Pair a={5} b={14} n={70} k={2} at={wf(s, 2, 'five and fourteen')} out={E(2)} />
      <Pair a={7} b={10} n={70} k={3} at={wf(s, 2, 'seven and ten')} out={E(2)} />
      <A at={wf(s, 2, 'eight again')} x={1290} y={262}><Tag color={RED} size={48}>70: 8 divisors ✗</Tag></A>
      {/* 84 */}
      <Pair a={1} b={84} n={84} k={0} at={wf(s, 3, 'one and eighty four')} />
      <Pair a={2} b={42} n={84} k={1} at={wf(s, 3, 'two and forty two')} />
      <Pair a={3} b={28} n={84} k={2} at={wf(s, 3, 'three and twenty eight')} />
      <Pair a={4} b={21} n={84} k={3} at={wf(s, 4, 'four and twenty one')} />
      <Pair a={6} b={14} n={84} k={4} at={wf(s, 4, 'six and fourteen')} />
      <Pair a={7} b={12} n={84} k={5} at={wf(s, 4, 'seven and twelve')} />
      {res(wf(s, 4, 'nothing in between'), 'between 7 and 12: none', C.muted, Y0)}
      {res(wf(s, 4, 'six pairs'), '6 pairs', V, Y0 + 100)}
      {res(wf(s, 4, 'twelve divisors'), '12 divisors ✓', OK, Y0 + 200)}
      <A at={wf(s, 5, 'first one')} x={900} y={Y0 + 320} style={{ fontSize: 52, fontWeight: 900, color: V }}>first that works = the answer</A>
    </>
  );
};

// ---------------------------------------------------------------- traps
const TrapChip: React.FC<{ letter?: string; val: string; at: number; out: number; x?: number }> = ({ letter, val, at, out, x = 160 }) => (
  <A at={at} out={out} x={x} y={150}>
    <span style={{ background: C.card, border: `5px solid ${RED}`, color: RED, borderRadius: 22, padding: '8px 30px', fontSize: 64, fontWeight: 900 }}>
      {letter && <span style={{ fontSize: 48, marginRight: 14, opacity: 0.8 }}>{letter}</span>}{val}
    </span>
  </A>
);

export const Traps: SC = ({ scene: s }) => {
  // each card stays until the next trap's number is spoken, so its verdict is readable for 2 s
  const next = [wf(s, 1, 'one hundred twelve'), wf(s, 2, 'one hundred forty'), wf(s, 3, 'sixty')];
  const E = (i: number) => next[i] - 10;
  return (
    <>
      {/* L0: A and B */}
      <TrapChip letter="A" val="56" at={wf(s, 0, 'choices a')} out={E(0)} />
      <TrapChip letter="B" val="70" at={wf(s, 0, 'seventy')} out={E(0)} x={460} />
      <A at={wf(s, 0, 'eight divisors')} out={E(0)} x={160} y={340}><Tag color={RED} size={64}>8 divisors each</Tag></A>
      <A at={wf(s, 0, 'are smaller')} out={E(0)} x={160} y={480}><Tag size={56}>smaller than 84</Tag></A>

      {/* L1: D */}
      <TrapChip letter="D" val="112" at={next[0]} out={E(1)} />
      <A at={wf(s, 1, 'two to the fourth')} out={E(1)} x={160} y={340}><Tex tex={T`${pc(2)}^4 \times ${pc(7)}`} size={96} /></A>
      <A at={wf(s, 1, 'five times two')} out={E(1)} x={160} y={490}><Tex tex={T`5 \times 2 \phantom{= 10}`} size={84} /></A>
      <A at={wf(s, 1, 'is ten')} out={E(1)} x={160} y={490}><Tex tex={T`\phantom{5 \times 2} = 10`} size={84} /></A>
      <A at={wf(s, 1, 'ten divisors')} out={E(1)} x={160} y={640}><Tag color={RED} size={56}>10 divisors, not 12</Tag></A>

      {/* L2: E */}
      <TrapChip letter="E" val="140" at={next[1]} out={E(2)} />
      <A at={wf(s, 2, 'one hundred forty') + 30} out={E(2)} x={160} y={340}><Tex tex={T`${pc(2)}^2 \times ${pc(5)} \times ${pc(7)}`} size={96} /></A>
      <A at={wf(s, 2, 'does have')} out={E(2)} x={900} y={366}><Tag color={OK} size={56}>12 divisors ✓</Tag></A>
      <A at={wf(s, 2, 'a five where')} out={E(2)} x={160} y={490}><Tag size={56}>a 5 where a 3 would do</Tag></A>
      <A at={wf(s, 2, 'too big')} out={E(2)} x={160} y={640}><Tag color={RED} size={56}>too big</Tag></A>

      {/* L3: sixty */}
      <TrapChip val="60" at={next[2]} out={s.frames} />
      <A at={wf(s, 3, 'twelve divisors')} x={160} y={340}><Tag color={OK} size={56}>12 divisors ✓</Tag></A>
      <A at={wf(s, 3, 'seven doesn\'t')} x={160} y={490}><Tag color={RED} size={56}>not a multiple of 7</Tag></A>
    </>
  );
};

// ---------------------------------------------------------------- variant
export const Variant: SC = () => (
  <Card x={160} y={260} w={1600} pad={44}>
    <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.3, whiteSpace: 'normal' }}>
      What is the smallest multiple of <span style={{ color: V, fontWeight: 900, fontSize: 96 }}>11</span> that has exactly <span style={{ color: V, fontWeight: 900, fontSize: 96 }}>8</span> positive divisors?
    </div>
  </Card>
);

// ---------------------------------------------------------------- variant-answer
const VRow: React.FC<{ tag: string; tex: string; at: number; y: number; dim?: number }> = ({ tag, tex, at, y, dim = 1 }) => (
  <A at={at} x={160} y={y}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 30, opacity: dim }}>
      <div style={{ width: 340, textAlign: 'center' }}><Tag size={48}>{tag}</Tag></div>
      <Tex tex={tex} size={66} />
    </div>
  </A>
);

export const VAnswer: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tWin = wf(s, 5, 'sixty six') - 2;
  const tEnd = lend(s, 5);
  const dim = 1 - 0.55 * ease(f, lineAt(s, 4), 14);
  const shapeAt = [wf(s, 0, 'eight alone'), wf(s, 0, 'four times two'), wf(s, 0, 'two times two times two')];
  const Part: React.FC<{ at: number; x: number; y: number; tex: string }> = ({ at, x, y, tex }) => (
    <A at={at} x={x} y={y}><div style={{ opacity: dim }}><Tex tex={tex} size={66} /></div></A>
  );
  return (
    <>
      {SHAPES8.map((_, k) => <ShapeCard key={k} arr={SHAPES8} i={k} at={shapeAt[k]} y={150} />)}

      <VRow tag="8" tex={T`${pc(11)}^{7}`} at={wf(s, 1, 'eleven to the')} y={330} dim={dim} />
      <A at={wf(s, 1, 'giant')} x={1000} y={338}><Tag color={RED} size={54}>giant</Tag></A>
      <VRow tag="4 × 2" tex={T`${pc(2)}^3 \times ${pc(11)} \phantom{= 88}`} at={wf(s, 2, 'two cubed')} y={470} dim={dim} />
      <Part at={wf(s, 2, 'eighty eight')} x={530} y={470} tex={T`\phantom{2^3 \times 11} = 88`} />
      <VRow tag="2 × 2 × 2" tex={T`${pc(2)} \times ${pc(3)} \times ${pc(11)} =`} at={wf(s, 3, 'two times three')} y={610} />
      <A at={wf(s, 3, 'two times three')} x={1010} y={610} style={{ fontSize: 76, fontWeight: 900, color: f >= tWin ? OK : C.muted }}>{f >= tWin ? '66' : '?'}</A>
      {f >= tWin && <div style={{ position: 'absolute', left: 150, top: 594, width: 1150, height: 136, borderRadius: 26, border: `7px solid ${OK}`, opacity: ease(f, tWin, 8) }} />}
      <Confetti x={1640} y={480} start={tEnd} seed={11} />
      <Answer x={1640} y={480} value="66" start={tEnd} chime={CHIME} />
    </>
  );
};

// ---------------------------------------------------------------- recap
export const Recap: SC = ({ scene: s }) => (
  <>
    <A at={0} x={160} y={170} w={1600} style={{ whiteSpace: 'normal' }}>
      <div style={{ background: C.card, border: `5px solid ${V}`, borderRadius: 28, padding: '28px 40px', fontSize: 50, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
        <span style={{ color: V }}>Divisor count</span> = multiply one plus-one number for each prime
      </div>
    </A>
    <A at={wf(s, 1, 'put in')} x={160} y={430} w={1600} style={{ whiteSpace: 'normal' }}>
      <div style={{ background: C.card, border: `5px solid ${OK}`, borderRadius: 28, padding: '28px 40px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
        <span style={{ color: OK }}>Required prime</span>, then the smallest primes, then compare every shape
      </div>
    </A>
    <A at={wf(s, 2, 'now try thirteen')} x={160} y={700}><Tag size={60}>multiple of 13, 8 divisors: ?</Tag></A>
    <SignOff start={wf(s, 2, 'happy')} text="Happy hunting!" />
  </>
);
