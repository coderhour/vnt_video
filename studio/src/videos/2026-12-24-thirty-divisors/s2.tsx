import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { type Scene } from '../../lib/Explainer';
import { Answer, Confetti } from '../../lib/ui';
import {
  A, C, Card, ChoiceChips, ease, ShapeCard, SHAPES18, Tag, Tex, Tile, V, OK, RED, CHIME, pc, T, lend, nextStart, wf, lineAt,
} from './parts';

type SC = React.FC<{ scene: Scene }>;

// ---------------------------------------------------------------- sol1-compare
export const Compare: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  // card order: 30, 15x2, 10x3, 6x5, 5x3x2
  const nums = [2 ** 29, 2 ** 14 * 3, 4608, 2592, 720];
  const tags = ['30', '15 × 2', '10 × 3', '6 × 5', '5 × 3 × 2'];
  const order = [...nums.keys()].sort((a, b) => nums[a] - nums[b]); // sorted position -> index
  const tSort = wf(s, 1, 'the smallest');
  const p = ease(f, tSort, 30);
  const cx = (pos: number) => 320 + pos * 320;
  const tWin = wf(s, 2, 'seven hundred');
  const tB = wf(s, 2, 'choice');
  const vals = [
    <Tex tex={T`${pc(2)}^{29}`} size={90} />,
    <Tex tex={T`${pc(2)}^{14} \times ${pc(3)}`} size={70} />,
    <span style={{ fontSize: 88 }}>4608</span>,
    <span style={{ fontSize: 88 }}>2592</span>,
    <span style={{ fontSize: 100, color: f >= tWin ? OK : C.muted }}>{f >= tWin ? '720' : '?'}</span>,
  ];
  return (
    <>
      <ChoiceChips x={160} y={140} size={56} gap={20} lit={1} litAt={tWin} />
      <A at={wf(s, 0, 'every number')} x={160} y={290} style={{ fontSize: 56, fontWeight: 900, color: V }}>every 30-divisor number fits a shape</A>
      {vals.map((v, i) => {
        const x = cx(i + (order.indexOf(i) - i) * p);
        const at = wf(s, 0, 'line up') + i * 6;
        return (
          <A key={i} at={at} x={x - 150} y={460} w={300} style={{ textAlign: 'center' }}>
            <div style={{ height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{v}</div>
            <div style={{ marginTop: 14 }}><Tag size={48}>{tags[i]}</Tag></div>
          </A>
        );
      })}
      {f >= tWin && <div style={{ position: 'absolute', left: cx(0) - 150, top: 444, width: 300, height: 260, borderRadius: 30, border: `8px solid ${OK}`, opacity: ease(f, tWin, 8) }} />}
      <Confetti x={1720} y={270} start={tB} seed={7} />
      <Answer x={1720} y={270} value="B" start={tB} chime={CHIME} />
    </>
  );
};

// ---------------------------------------------------------------- sol2
/** A prime tile that slides from its split place to its sorted place. */
const Slide: React.FC<{ p: number; at: number; join: number; from: number; to: number; out?: number }> = ({ p, at, join, from, to, out }) => {
  const f = useCurrentFrame();
  const k = ease(f, join, 18);
  return (
    <A at={at} out={out} x={from + (to - from) * k} y={430}><Tile p={p} size={100} /></A>
  );
};
const TX = (j: number) => 160 + j * 115;

export const Sol2: SC = ({ scene: s }) => {
  const E2 = nextStart(s, 2) - 4;
  const join1 = wf(s, 1, "so that's");
  const join2 = wf(s, 4, "that's");
  const t4 = wf(s, 1, 'four twos');
  const t3 = wf(s, 1, 'a three');
  const t10 = wf(s, 1, 'ten is');
  const u = wf(s, 3, 'three twos');
  const u2 = wf(s, 3, 'two threes');
  const gap = 90;
  return (
    <>
      <ChoiceChips x={160} y={140} size={56} gap={20} pulses={[wf(s, 0, 'four hundred'), wf(s, 3, 'seven hundred')]} crossed={0} crossAt={wf(s, 2, 'not thirty')} lit={1} litAt={wf(s, 5, 'first one')} />

      {/* A: 480 */}
      <A at={wf(s, 0, 'forty-eight')} out={E2} x={160} y={290}><Tex tex={T`480 = 48 \times 10`} size={80} /></A>
      {[0, 1, 2, 3].map((k) => (
        <Slide key={k} p={2} at={t4 + k * 5} join={join1} from={TX(k)} to={TX(k)} out={E2} />
      ))}
      <Slide p={3} at={t3} join={join1} from={TX(4)} to={TX(5)} out={E2} />
      <Slide p={2} at={t10} join={join1} from={TX(5) + gap} to={TX(4)} out={E2} />
      <Slide p={5} at={wf(s, 1, 'a five')} join={join1} from={TX(6) + gap} to={TX(6)} out={E2} />
      <A at={join1 + 18} out={E2} x={160} y={560}><Tex tex={T`480 = ${pc(2)}^5 \times ${pc(3)} \times ${pc(5)}`} size={84} /></A>
      <A at={wf(s, 2, 'six times')} out={E2} x={160} y={680}><Tex tex={T`6 \times 2 \times 2 = 24`} size={84} /></A>
      <A at={wf(s, 2, 'divisors')} out={E2} x={920} y={696}><Tag color={RED} size={56}>24 divisors ✗</Tag></A>

      {/* B: 720 */}
      <A at={wf(s, 3, 'seventy-two')} x={160} y={290}><Tex tex={T`720 = 72 \times 10`} size={80} /></A>
      {[0, 1, 2].map((k) => (
        <Slide key={k} p={2} at={u + k * 5} join={join2} from={TX(k)} to={TX(k)} />
      ))}
      {[0, 1].map((k) => (
        <Slide key={k} p={3} at={u2 + k * 5} join={join2} from={TX(3 + k)} to={TX(4 + k)} />
      ))}
      <Slide p={2} at={wf(s, 4, 'with the ten')} join={join2} from={TX(5) + gap} to={TX(3)} />
      <Slide p={5} at={wf(s, 4, 'with the ten') + 8} join={join2} from={TX(6) + gap} to={TX(6)} />
      <A at={join2 + 18} x={160} y={560}><Tex tex={T`720 = ${pc(2)}^4 \times ${pc(3)}^2 \times ${pc(5)}`} size={84} /></A>
      <A at={wf(s, 4, 'five times')} x={160} y={680}><Tex tex={T`5 \times 3 \times 2 = 30`} size={84} /></A>
      <A at={wf(s, 4, 'thirty')} x={920} y={696}><Tag color={OK} size={56}>30 divisors ✓</Tag></A>

      {/* L5 */}
      <A at={wf(s, 5, 'in order')} x={1000} y={300} style={{ fontSize: 52, fontWeight: 900, color: V }}>smallest → biggest</A>
      <A at={wf(s, 5, 'first one')} x={1000} y={430} style={{ fontSize: 56, fontWeight: 900, color: V, lineHeight: 1.3 }}>first choice that works<br />= the answer</A>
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
  const E = (i: number) => nextStart(s, i) - 4;
  const swap = wf(s, 1, 'not the three');
  return (
    <>
      {/* L0: A */}
      <TrapChip letter="A" val="480" at={lineAt(s, 0)} out={E(0)} />
      <A at={wf(s, 0, 'smaller')} out={E(0)} x={640} y={170} style={{ fontSize: 52, fontWeight: 900, color: C.muted }}>smaller than 720</A>
      <A at={wf(s, 0, 'but')} out={E(0)} x={160} y={340}><Tex tex={T`${pc(2)}^5 \times ${pc(3)} \times ${pc(5)}`} size={90} /></A>
      <A at={wf(s, 0, 'only')} out={E(0)} x={160} y={490}><Tex tex={T`6 \times 2 \times 2 = 24`} size={90} /></A>
      <A at={wf(s, 0, 'twenty-four')} out={E(0)} x={160} y={650}><Tag color={RED} size={60}>24 divisors ✗</Tag></A>

      {/* L1: C */}
      <TrapChip letter="C" val="1200" at={lineAt(s, 1)} out={E(1)} />
      {[2, 2, 2, 2, 3, 5, 5].map((p, k) => (
        <A key={k} at={lineAt(s, 1) + 20 + k * 4} out={E(1)} x={160 + k * 125} y={330}><Tile p={p} size={110} /></A>
      ))}
      <A at={wf(s, 1, 'thirty divisors')} out={E(1)} x={1120} y={346}><Tag color={OK} size={52}>30 divisors ✓</Tag></A>
      <A at={lineAt(s, 1) + 50} out={E(1)} x={160} y={480}><Tex tex={T`1200 = ${pc(2)}^4 \times ${pc(3)} \times ${pc(5)}^2`} size={84} /></A>
      <A at={swap + 8} out={E(1)} x={1120} y={492}><Tag color={RED} size={56}>too big</Tag></A>
      <A at={swap} out={E(1)} x={160} y={620}><Tex tex={T`\phantom{0}720 = ${pc(2)}^4 \times ${pc(3)}^2 \times ${pc(5)}`} size={84} /></A>

      {/* L2: D */}
      <TrapChip letter="D" val="2592" at={lineAt(s, 2)} out={E(2)} />
      <A at={wf(s, 2, 'two primes')} out={E(2)} x={160} y={340}><Tex tex={T`2592 = ${pc(2)}^5 \times ${pc(3)}^4`} size={90} /></A>
      <A at={wf(s, 2, 'six times five')} out={E(2)} x={160} y={490}><Tag size={60}>6 × 5</Tag></A>
      <A at={wf(s, 2, "it's the smallest")} out={E(2)} x={160} y={620}><Tag color={RED} size={60}>too big: 2592 &gt; 720</Tag></A>

      {/* L3: E */}
      <TrapChip letter="E" val="5760" at={lineAt(s, 3)} out={E(3)} />
      <A at={lineAt(s, 3) + 20} out={E(3)} x={160} y={340}><Tex tex={T`5760 = ${pc(2)}^7 \times ${pc(3)}^2 \times ${pc(5)}`} size={90} /></A>
      <A at={wf(s, 3, 'eight times')} out={E(3)} x={160} y={490}><Tex tex={T`8 \times 3 \times 2 = 48`} size={90} /></A>
      <A at={wf(s, 3, 'forty-eight')} out={E(3)} x={160} y={650}><Tag color={RED} size={60}>48 divisors ✗</Tag></A>

      {/* L4: the habit */}
      <A at={wf(s, 4, 'remember')} x={160} y={300} w={1560} style={{ whiteSpace: 'normal' }}>
        <div style={{ background: C.card, border: `5px solid ${V}`, borderRadius: 28, padding: '34px 44px', fontSize: 62, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
          30 divisors isn't enough.<br />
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
      <div style={{ width: 270, textAlign: 'center' }}><Tag size={48}>{tag}</Tag></div>
      <Tex tex={tex} size={66} />
      {extra}
    </div>
  </A>
);

export const VAnswer: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tDim = wf(s, 5, 'the smallest');
  const tWin = wf(s, 6, 'one hundred');
  const gray = 1 - 0.55 * ease(f, tDim, 14);
  const shapeAt = [wf(s, 0, 'eighteen alone'), wf(s, 0, 'nine times two'), wf(s, 0, 'six times three'), wf(s, 0, 'three times three')];
  /** KaTeX that stays hidden (but keeps its place) until frame t. */
  const R: React.FC<{ t: number; tex: string }> = ({ t, tex }) => <span style={{ opacity: ease(f, t, 8) }}><Tex tex={tex} size={66} /></span>;
  return (
    <>
      {SHAPES18.map((_, k) => <ShapeCard key={k} arr={SHAPES18} i={k} at={shapeAt[k]} y={150} />)}
      <VRow tag="18" tex={T`${pc(2)}^{17}`} at={wf(s, 1, 'two to the')} y={330} dim={gray} extra={<span style={{ opacity: ease(f, wf(s, 1, 'over one'), 8) }}><Tag color={RED} size={48}>over 100,000</Tag></span>} />
      <VRow tag="9 × 2" tex={T`${pc(2)}^8 \times ${pc(3)}`} at={wf(s, 2, 'two to the eighth')} y={450} dim={gray} extra={<><R t={wf(s, 2, 'two hundred fifty-six')} tex={T`= 256 \times 3`} /><R t={wf(s, 2, 'seven hundred')} tex={T`= 768`} /></>} />
      <VRow tag="6 × 3" tex={T`${pc(2)}^5 \times ${pc(3)}^2`} at={wf(s, 3, 'two to the fifth')} y={570} dim={gray} extra={<><R t={wf(s, 3, 'thirty-two')} tex={T`= 32 \times 9`} /><R t={wf(s, 3, 'two hundred eighty-eight')} tex={T`= 288`} /></>} />
      <VRow
        tag="3 × 3 × 2"
        tex={T`${pc(2)}^2 \times ${pc(3)}^2 \times ${pc(5)}`}
        at={wf(s, 4, 'two squared')}
        y={690}
        extra={
          <span style={{ opacity: ease(f, wf(s, 4, 'four times'), 8), display: 'flex', alignItems: 'center', gap: 30 }}>
            <Tex tex={T`= 4 \times 9 \times 5 =`} size={66} />
            <span style={{ fontSize: 76, fontWeight: 900, color: f >= tWin ? OK : C.muted }}>{f >= tWin ? '180' : '?'}</span>
          </span>
        }
      />
      {f >= tWin && <div style={{ position: 'absolute', left: 150, top: 684, width: 1440, height: 116, borderRadius: 26, border: `7px solid ${OK}`, opacity: ease(f, tWin, 8) }} />}
      <Confetti x={1730} y={500} start={tWin} seed={11} />
      <Answer x={1730} y={500} value="180" start={tWin} chime={CHIME} />
    </>
  );
};

// ---------------------------------------------------------------- recap
export const Recap: SC = ({ scene: s }) => (
  <>
    <A at={0} x={160} y={170} w={1600} style={{ whiteSpace: 'normal' }}>
      <div style={{ background: C.card, border: `5px solid ${V}`, borderRadius: 28, padding: '28px 40px', fontSize: 54, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
        <span style={{ color: V }}>Divisor count</span> = multiply one plus-one number per prime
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

