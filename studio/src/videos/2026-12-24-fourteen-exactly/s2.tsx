import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { type Scene } from '../../lib/Explainer';
import { Answer, Confetti } from '../../lib/ui';
import { PauseQ } from './s1';
import {
  A, C, Card, ChoiceChips, ease, ShapeCard, SHAPES15, Tag, Tex, Tile, V, OK, RED, CHIME, pc, T, lend, nextStart, wf, lineAt,
} from './parts';

type SC = React.FC<{ scene: Scene }>;

// ---------------------------------------------------------------- sol1-compare
export const Compare: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tSort = lineAt(s, 1);
  const p = ease(f, tSort, 30);
  const cx = (pos: number) => 440 + pos * 560;
  const tWin = lineAt(s, 2);
  const tEnd = lend(s, 2);
  const won = f >= tWin;
  return (
    <>
      <ChoiceChips x={160} y={150} size={48} gap={20} lit={0} litAt={tWin} />
      <A at={wf(s, 0, 'every number')} x={160} y={270} style={{ fontSize: 56, fontWeight: 900, color: V }}>every 14-divisor number fits a shape</A>
      {['14', '7 × 2'].map((tag, i) => {
        const x = cx(i === 0 ? p : 1 - p);
        const arc = (i ? 1 : -1) * Math.sin(Math.PI * p) * 122;
        return (
          <A key={i} at={wf(s, 0, 'compare') + i * 6} x={x - 200} y={500 + arc} w={400} style={{ textAlign: 'center' }}>
            <div style={{ height: 140, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120, fontWeight: 900, color: i ? (won ? OK : C.muted) : C.ink }}>
              {i === 0 ? '8192' : won ? '192' : '?'}
            </div>
            <div style={{ marginTop: 14 }}><Tag size={56}>{tag}</Tag></div>
          </A>
        );
      })}
      {won && <div style={{ position: 'absolute', left: cx(0) - 200, top: 475, width: 400, height: 290, borderRadius: 30, border: `8px solid ${OK}`, boxSizing: 'border-box', opacity: ease(f, tWin, 8) }} />}
      <Confetti x={1560} y={440} start={tEnd} seed={7} />
      <Answer x={1560} y={440} value="A" start={tEnd} chime={CHIME} />
    </>
  );
};

// ---------------------------------------------------------------- sol2
const Pair: React.FC<{ a: number; b: number; at: number; x: number; y: number }> = ({ a, b, at, x, y }) => (
  <A at={at} x={x} y={y}><Tex tex={T`${a} \times ${b} = 192`} size={60} color={OK} /></A>
);

export const Sol2: SC = ({ scene: s }) => {
  const L = [160, 700];
  const y = (k: number) => 275 + 78 * k;
  const miss: [number, string][] = [[5, 'five'], [7, 'seven'], [9, 'nine'], [10, 'ten'], [11, 'eleven'], [13, 'thirteen']];
  return (
    <>
      <A at={0} x={160} y={150}>
        <span style={{ background: C.card, border: `5px solid ${V}`, color: C.ink, borderRadius: 20, padding: '6px 28px', fontSize: 62, fontWeight: 900 }}><span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>A</span>192</span>
      </A>
      <A at={wf(s, 0, 'smallest choice')} x={490} y={166} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>smallest choice</A>
      <A at={wf(s, 0, 'does it have')} x={1000} y={156}><Tag size={52}>14 divisors?</Tag></A>
      <Pair a={1} b={192} at={wf(s, 1, 'one and one hundred')} x={L[0]} y={y(0)} />
      <Pair a={2} b={96} at={wf(s, 1, 'two and ninety')} x={L[0]} y={y(1)} />
      <Pair a={3} b={64} at={wf(s, 2, 'three and sixty')} x={L[0]} y={y(2)} />
      <Pair a={4} b={48} at={wf(s, 2, 'four and forty')} x={L[0]} y={y(3)} />
      <Pair a={6} b={32} at={wf(s, 2, 'six and thirty')} x={L[1]} y={y(0)} />
      <Pair a={8} b={24} at={wf(s, 2, 'eight and twenty')} x={L[1]} y={y(1)} />
      <Pair a={12} b={16} at={wf(s, 2, 'twelve and sixteen')} x={L[1]} y={y(2)} />
      {miss.map(([n, w], k) => (
        <A key={n} at={wf(s, 3, w)} x={160 + k * 170} y={y(4) + 6} style={{ fontSize: 56, fontWeight: 900, color: RED }}>{n} ✗</A>
      ))}
      <A at={wf(s, 4, 'fourteen times')} x={160} y={y(5) + 6}><Tex tex={T`14 \times 14 > 192`} size={60} /></A>
      <A at={wf(s, 4, 'already past')} x={720} y={y(5) + 6}><Tag color={RED} size={48}>stop</Tag></A>
      <A at={wf(s, 4, 'seven pairs')} x={1260} y={y(0) + 20} w={560} style={{ textAlign: 'center', fontSize: 80, fontWeight: 900, color: OK }}>7 pairs</A>
      <A at={wf(s, 4, 'fourteen divisors')} x={1260} y={y(1) + 50} w={560} style={{ textAlign: 'center', fontSize: 80, fontWeight: 900, color: OK }}>14 divisors</A>
      <A at={wf(s, 5, 'the smallest choice')} x={160} y={y(6) + 14} style={{ fontSize: 52, fontWeight: 900, color: V }}>smallest choice that works = the answer (multiple choice)</A>
    </>
  );
};

// ---------------------------------------------------------------- traps
const TrapChip: React.FC<{ letter: string; val: string; at: number; out: number }> = ({ letter, val, at, out }) => (
  <A at={at} out={out} x={160} y={150}>
    <span style={{ background: C.card, border: `5px solid ${RED}`, color: RED, borderRadius: 22, padding: '8px 30px', fontSize: 64, fontWeight: 900 }}>
      <span style={{ fontSize: 48, marginRight: 14, opacity: 0.8 }}>{letter}</span>{val}
    </span>
  </A>
);

export const Traps: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const E = (i: number) => nextStart(s, i) - 4;
  const tSwap = wf(s, 1, 'swap them');
  const m = ease(f, tSwap, 20);
  const t6 = wf(s, 0, 'two to the sixth');
  const X7 = 160 + 6 * 135; // the seventh tile
  return (
    <>
      {/* L0 + L1: B */}
      <TrapChip letter="B" val="320" at={lineAt(s, 0)} out={E(1)} />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <A key={k} at={t6 + k * 3} out={E(1)} x={160 + k * 135} y={330}><Tile p={2} size={120} /></A>
      ))}
      <A at={wf(s, 0, 'times five')} out={E(1)} x={X7} y={330 - 90 * m}><div style={{ opacity: 1 - m }}><Tile p={5} size={120} /></div></A>
      <A at={wf(s, 1, 'a three')} out={E(1)} x={X7 + 190 * (1 - m)} y={330}><Tile p={3} size={120} /></A>
      <A at={t6} out={tSwap} x={160} y={500}><Tex tex={T`${pc(2)}^6 \phantom{\times 5}`} size={96} /></A>
      <A at={wf(s, 0, 'times five')} out={tSwap} x={160} y={500}><Tex tex={T`\phantom{2^6} \times ${pc(5)}`} size={96} /></A>
      <A at={tSwap + 10} out={E(1)} x={160} y={500}><Tex tex={T`${pc(2)}^6 \times ${pc(3)}`} size={96} /></A>
      <A at={wf(s, 0, 'does have')} out={E(1)} x={700} y={522}><Tag color={OK} size={56}>14 divisors ✓</Tag></A>
      <A at={tSwap + 14} out={E(1)} x={160} y={670}><Tex tex={T`320 \;\to\; 192`} size={96} /></A>

      {/* L2: C */}
      <TrapChip letter="C" val="1458" at={lineAt(s, 2)} out={E(2)} />
      <A at={wf(s, 2, 'big power')} out={E(2)} x={160} y={340}><Tex tex={T`${pc(2)} \times ${pc(3)}^6`} size={110} /></A>
      <A at={wf(s, 2, 'on three')} out={E(2)} x={160} y={510}><Tag size={56}>big power on 3, not 2</Tag></A>
      <A at={wf(s, 2, 'instead of')} out={E(2)} x={160} y={640}><Tag color={RED} size={56}>too big: 1458 &gt; 192</Tag></A>

      {/* L3: D */}
      <TrapChip letter="D" val="4096" at={lineAt(s, 3)} out={E(3)} />
      <A at={wf(s, 3, 'two to the twelfth')} out={E(3)} x={160} y={340}><Tex tex={T`${pc(2)}^{12}`} size={110} /></A>
      <A at={wf(s, 3, 'add one')} out={E(3)} x={160} y={500}><Tex tex={T`12 + 1 \phantom{= 13}`} size={96} /></A>
      <A at={wf(s, 3, 'thirteen divisors')} out={E(3)} x={160} y={500}><Tex tex={T`\phantom{12 + 1} = 13`} size={96} /></A>
      <A at={wf(s, 3, 'thirteen divisors') + 8} out={E(3)} x={160} y={650}><Tag color={RED} size={56}>13 divisors, not 14</Tag></A>

      {/* L4: E */}
      <TrapChip letter="E" val="8192" at={lineAt(s, 4)} out={E(4)} />
      <A at={wf(s, 4, 'two to the thirteenth')} out={E(4)} x={160} y={340}><Tex tex={T`${pc(2)}^{13}`} size={110} /></A>
      <A at={wf(s, 4, 'the count')} out={E(4)} x={160} y={510}><Tag color={OK} size={56}>14 divisors ✓</Tag></A>
      <A at={wf(s, 4, 'just one prime')} out={E(4)} x={160} y={640}><Tag color={RED} size={56}>just one prime: too big</Tag></A>

      {/* L5: the habit */}
      <A at={wf(s, 5, 'remember')} x={160} y={300} w={1560} style={{ whiteSpace: 'normal' }}>
        <div style={{ background: C.card, border: `5px solid ${V}`, borderRadius: 28, padding: '34px 44px', fontSize: 62, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
          14 divisors isn't enough.<br />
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
      What is the smallest positive integer with exactly <span style={{ color: V, fontWeight: 900, fontSize: 96 }}>15</span> positive divisors?
    </div>
  </Card>
);

// ---------------------------------------------------------------- variant-answer
export const VAnswer: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tWin = lineAt(s, 4);
  const tEnd = lend(s, 4);
  const won = f >= tWin;
  const dim = 1 - 0.55 * ease(f, lineAt(s, 3), 14);
  const tSix = wf(s, 2, 'sixteen times');
  return (
    <>
      <ShapeCard arr={SHAPES15} i={0} at={wf(s, 0, 'fifteen alone')} y={150} />
      <ShapeCard arr={SHAPES15} i={1} at={wf(s, 0, 'five times three')} y={150} />

      <div style={{ opacity: dim }}>
        <A at={lineAt(s, 1)} x={180} y={370} w={230} style={{ textAlign: 'center' }}><Tag size={56}>15</Tag></A>
        <A at={wf(s, 1, 'two to the')} x={450} y={356}><Tex tex={T`${pc(2)}^{14} \phantom{> 16{,}000}`} size={84} /></A>
        <A at={wf(s, 1, 'over sixteen')} x={450} y={356}><Tex tex={T`\phantom{2^{14}} > 16{,}000`} size={84} /></A>
      </div>

      <A at={lineAt(s, 2)} x={180} y={570} w={230} style={{ textAlign: 'center' }}><Tag size={56}>5 × 3</Tag></A>
      <A at={wf(s, 2, 'two to the fourth')} x={450} y={556}><Tex tex={T`${pc(2)}^4 \phantom{\times 3^2}`} size={84} /></A>
      <A at={wf(s, 2, 'times three squared')} x={450} y={556}><Tex tex={T`\phantom{2^4} \times ${pc(3)}^2`} size={84} /></A>
      <A at={tSix} x={450} y={676}><Tex tex={T`16 \times 9 =`} size={84} /></A>
      <A at={tSix} x={860} y={680} style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.2, color: won ? OK : C.muted }}>{won ? '144' : '?'}</A>
      {won && <div style={{ position: 'absolute', left: 150, top: 535, width: 960, height: 280, borderRadius: 30, border: `8px solid ${OK}`, boxSizing: 'border-box', opacity: ease(f, tWin, 8) }} />}
      <Confetti x={1520} y={480} start={tEnd} seed={11} />
      <Answer x={1520} y={480} value="144" start={tEnd} chime={CHIME} />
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
    <A at={wf(s, 1, 'to keep')} x={160} y={430} w={1600} style={{ whiteSpace: 'normal' }}>
      <div style={{ background: C.card, border: `5px solid ${OK}`, borderRadius: 28, padding: '28px 40px', fontSize: 58, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
        <span style={{ color: OK }}>Smallest number:</span> biggest powers on the smallest primes, then compare every shape
      </div>
    </A>
    <A at={wf(s, 2, 'twelve divisors')} x={160} y={700}><Tag size={60}>12 divisors?</Tag></A>
    <SignOff start={wf(s, 2, 'happy')} text="Happy hunting!" />
  </>
);
