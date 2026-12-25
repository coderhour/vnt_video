import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { type Scene } from '../../lib/Explainer';
import { Answer, Confetti } from '../../lib/ui';
import { PauseQ } from './s1';
import {
  A, C, Card, ChoiceChips, DChip, ease, ShapeCard, SHAPES18, SHAPES12, Tag, Tex, Tile, V, OK, RED, CHIME, pc, T, lend, nextStart, segStart, wf, lineAt,
} from './parts';

type SC = React.FC<{ scene: Scene }>;

// ---------------------------------------------------------------- sol1-compare
export const Compare: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  // card order: 18, 9x2, 6x3, 3x3x2
  const tags = ['18', '9 × 2', '6 × 3', '3 × 3 × 2'];
  const sortedPos = [3, 2, 1, 0];
  const tSort = lineAt(s, 1);
  const p = ease(f, tSort, 30);
  const cx = (pos: number) => 360 + pos * 400;
  const tWin = lineAt(s, 2);
  const tEnd = lend(s, 2);
  const won = f >= tWin;
  return (
    <>
      <ChoiceChips x={160} y={150} size={48} gap={20} lit={0} litAt={tWin} />
      <A at={wf(s, 0, 'every number')} x={160} y={260} style={{ fontSize: 56, fontWeight: 900, color: V }}>every 18-divisor number fits a shape</A>
      {tags.map((tag, i) => {
        const x = cx(i + (sortedPos[i] - i) * p);
        const at = wf(s, 0, 'line up') + i * 6;
        const arc = (i % 2 ? 1 : -1) * Math.sin(Math.PI * p) * (i === 0 || i === 3 ? 150 : 70);
        return (
          <A key={i} at={at} x={x - 170} y={480 + arc} w={340} style={{ textAlign: 'center' }}>
            <div style={{ height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900, color: i === 3 ? (won ? OK : C.muted) : C.ink }}>
              {i === 0 ? <Tex tex={T`${pc(2)}^{17}`} size={96} /> : i === 1 ? '768' : i === 2 ? '288' : won ? '180' : '?'}
            </div>
            <div style={{ marginTop: 14 }}><Tag size={48}>{tag}</Tag></div>
          </A>
        );
      })}
      {won && <div style={{ position: 'absolute', left: cx(0) - 160, top: 460, width: 320, height: 270, borderRadius: 30, border: `8px solid ${OK}`, opacity: ease(f, tWin, 8) }} />}
      <Confetti x={1560} y={260} start={tEnd} seed={7} />
      <Answer x={1560} y={260} value="A" start={tEnd} chime={CHIME} />
    </>
  );
};

// ---------------------------------------------------------------- sol2
const ROW = 65;
const Pair: React.FC<{ a: number; b: number; at: number; x: number; y: number }> = ({ a, b, at, x, y }) => (
  <A at={at} x={x} y={y}><Tex tex={T`${a} \times ${b} = 180`} size={56} color={OK} /></A>
);
const Miss: React.FC<{ n: number; at: number; x: number; y: number }> = ({ n, at, x, y }) => (
  <A at={at} x={x} y={y}><span style={{ fontSize: 54, fontWeight: 900, color: RED }}>{n} ✗</span></A>
);

export const Sol2: SC = ({ scene: s }) => {
  const Y0 = 290;
  const L = [160, 720];
  const y = (k: number) => Y0 + ROW * k;
  return (
    <>
      <A at={0} x={160} y={150}>
        <span style={{ background: C.card, border: `5px solid ${V}`, color: C.ink, borderRadius: 20, padding: '6px 28px', fontSize: 62, fontWeight: 900 }}><span style={{ color: C.muted, fontSize: 48, marginRight: 14 }}>A</span>180</span>
      </A>
      <A at={wf(s, 0, 'smallest choice')} x={490} y={166} style={{ fontSize: 48, fontWeight: 800, color: C.muted }}>smallest choice</A>
      <A at={wf(s, 0, 'does it have')} x={1000} y={156}><Tag size={52}>18 divisors?</Tag></A>
      <Pair a={1} b={180} at={wf(s, 1, 'one and one hundred')} x={L[0]} y={y(0)} />
      <Pair a={2} b={90} at={wf(s, 1, 'two and ninety')} x={L[0]} y={y(1)} />
      <Pair a={3} b={60} at={wf(s, 2, 'three and sixty')} x={L[0]} y={y(2)} />
      <Pair a={4} b={45} at={wf(s, 2, 'four and forty')} x={L[0]} y={y(3)} />
      <Pair a={5} b={36} at={wf(s, 2, 'five and thirty')} x={L[0]} y={y(4)} />
      <Pair a={6} b={30} at={wf(s, 2, 'six and thirty')} x={L[0]} y={y(5)} />
      <Miss n={7} at={wf(s, 3, 'seven')} x={L[1]} y={y(0)} />
      <Miss n={8} at={wf(s, 3, 'eight')} x={L[1] + 140} y={y(0)} />
      <Pair a={9} b={20} at={wf(s, 3, 'nine and twenty')} x={L[1]} y={y(1)} />
      <Pair a={10} b={18} at={wf(s, 3, 'ten and eighteen')} x={L[1]} y={y(2)} />
      <Miss n={11} at={wf(s, 4, 'eleven')} x={L[1]} y={y(3)} />
      <Pair a={12} b={15} at={wf(s, 4, 'twelve and fifteen')} x={L[1]} y={y(4)} />
      <Miss n={13} at={wf(s, 4, 'thirteen')} x={L[1]} y={y(5)} />
      <A at={wf(s, 5, 'fourteen times')} x={160} y={y(6) + 8}><Tex tex={T`14 \times 14 > 180`} size={56} color={RED} /></A>
      <A at={wf(s, 5, 'already past')} x={720} y={y(6) + 6}><Tag color={RED} size={48}>stop</Tag></A>
      <A at={wf(s, 5, 'nine pairs')} x={1300} y={y(1)} w={520} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 72, fontWeight: 900, color: OK }}>9 pairs</div>
      </A>
      <A at={segStart(s, 5, -1)} x={1300} y={y(1) + 98} w={520} style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 72, fontWeight: 900, color: OK }}>18 divisors</div>
      </A>
      <A at={wf(s, 6, 'the smallest choice')} x={160} y={y(7) + 26} style={{ fontSize: 52, fontWeight: 900, color: V }}>smallest choice that works = the answer (multiple choice)</A>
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
  const slide = ease(f, wf(s, 2, 'square the three'), 24);
  const Sq: React.FC<{ x: number; y: number }> = ({ x, y }) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 70, height: 70, borderRadius: 18, background: V, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>2</div>
  );
  return (
    <>
      {/* L0: B */}
      <TrapChip letter="B" val="288" at={lineAt(s, 0)} out={E(0)} />
      <A at={wf(s, 0, 'two primes')} out={E(0)} x={160} y={340}><Tex tex={T`${pc(2)}^5 \times ${pc(3)}^2`} size={96} /></A>
      <A at={wf(s, 0, 'six times three')} out={E(0)} x={160} y={490}><Tag size={56}>6 × 3</Tag></A>
      <A at={wf(s, 0, 'six times three') + 8} out={E(0)} x={160} y={610}><Tag color={RED} size={56}>too big</Tag></A>

      {/* L1 + L2: C */}
      <TrapChip letter="C" val="300" at={lineAt(s, 1)} out={E(2)} />
      {[2, 3, 5].map((p, k) => (
        <A key={p} at={lineAt(s, 1) + k * 6} out={E(2)} x={160 + k * 230} y={400}><Tile p={p} size={140} /></A>
      ))}
      <A at={wf(s, 1, 'two squared')} out={E(2)} x={0} y={0}><Sq x={270} y={365} /></A>
      <A at={wf(s, 1, 'times five')} out={E(2)} x={0} y={0}><Sq x={730 - 230 * slide} y={365 - Math.sin(Math.PI * slide) * 70} /></A>
      <A at={wf(s, 2, 'eighteen divisors')} out={E(2)} x={900} y={430}><Tag color={OK} size={56}>18 divisors ✓</Tag></A>
      <A at={wf(s, 2, 'instead')} out={E(2)} x={160} y={620}><Tex tex={T`300 \;\to\; 180`} size={96} /></A>

      {/* L3: D */}
      <TrapChip letter="D" val="576" at={lineAt(s, 3)} out={E(3)} />
      <A at={wf(s, 3, 'two to the sixth')} out={E(3)} x={160} y={340}><Tex tex={T`${pc(2)}^6 \times ${pc(3)}^2`} size={96} /></A>
      <A at={wf(s, 3, 'seven times three')} out={E(3)} x={160} y={490}><Tex tex={T`7 \times 3 \phantom{= 21}`} size={84} /></A>
      <A at={wf(s, 3, 'twenty one')} out={E(3)} x={160} y={490}><Tex tex={T`\phantom{7 \times 3} = 21`} size={84} /></A>
      <A at={wf(s, 3, 'twenty one') + 8} out={E(3)} x={160} y={640}><Tag color={RED} size={56}>21 divisors, not 18</Tag></A>

      {/* L4: E */}
      <TrapChip letter="E" val="768" at={lineAt(s, 4)} out={E(4)} />
      <A at={lineAt(s, 4) + 30} out={E(4)} x={160} y={340}><Tex tex={T`${pc(2)}^8 \times ${pc(3)}`} size={96} /></A>
      <A at={wf(s, 4, 'nine times two')} out={E(4)} x={160} y={490}><Tag size={56}>9 × 2</Tag></A>
      <A at={wf(s, 4, 'nine times two') + 8} out={E(4)} x={160} y={610}><Tag color={RED} size={56}>too big</Tag></A>

      {/* L5: the habit */}
      <A at={wf(s, 5, 'remember')} x={160} y={300} w={1560} style={{ whiteSpace: 'normal' }}>
        <div style={{ background: C.card, border: `5px solid ${V}`, borderRadius: 28, padding: '34px 44px', fontSize: 62, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
          18 divisors isn't enough.<br />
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
      What is the smallest positive integer with exactly <span style={{ color: V, fontWeight: 900, fontSize: 96 }}>12</span> positive divisors?
    </div>
  </Card>
);

// ---------------------------------------------------------------- variant-answer
const VRow: React.FC<{ tag: string; tex: string; at: number; y: number; dim?: number; extra?: React.ReactNode }> = ({ tag, tex, at, y, dim = 1, extra }) => (
  <A at={at} x={160} y={y}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 30, opacity: dim }}>
      <div style={{ width: 290, textAlign: 'center' }}><Tag size={48}>{tag}</Tag></div>
      <Tex tex={tex} size={66} />
      {extra}
    </div>
  </A>
);

export const VAnswer: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tWin = wf(s, 6, 'sixty') - 2;
  const tEnd = lend(s, 6);
  const gray = ease(f, lineAt(s, 5), 14);
  const dim = 1 - 0.55 * gray;
  const shapeAt = [wf(s, 0, 'twelve alone'), wf(s, 0, 'six times two'), wf(s, 0, 'four times three'), wf(s, 0, 'three times two')];
  const Part: React.FC<{ at: number; x: number; y: number; tex: string }> = ({ at, x, y, tex }) => (
    <A at={at} x={x} y={y}><div style={{ opacity: dim }}><Tex tex={tex} size={66} /></div></A>
  );
  return (
    <>
      {SHAPES12.map((_, k) => <ShapeCard key={k} arr={SHAPES12} i={k} at={shapeAt[k]} y={150} />)}

      <VRow tag="12" tex={T`${pc(2)}^{11} \phantom{= 2048}`} at={wf(s, 1, 'two to the')} y={310} dim={dim} />
      <Part at={wf(s, 1, 'two thousand')} x={480} y={310} tex={T`\phantom{2^{11}} = 2048`} />
      <VRow tag="6 × 2" tex={T`${pc(2)}^5 \times ${pc(3)} \phantom{= 96}`} at={wf(s, 2, 'two to the fifth')} y={440} dim={dim} />
      <Part at={wf(s, 2, 'ninety six')} x={480} y={440} tex={T`\phantom{2^5 \times 3} = 96`} />
      <VRow tag="4 × 3" tex={T`${pc(2)}^3 \times ${pc(3)}^2 \phantom{= 8 \times 9 = 72}`} at={wf(s, 3, 'two cubed')} y={570} dim={dim} />
      <Part at={wf(s, 3, 'eight times nine')} x={480} y={570} tex={T`\phantom{2^3 \times 3^2} = 8 \times 9 \phantom{= 72}`} />
      <Part at={wf(s, 3, 'seventy two')} x={480} y={570} tex={T`\phantom{2^3 \times 3^2 = 8 \times 9} = 72`} />
      <A at={wf(s, 4, 'two squared')} x={160} y={700}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
          <div style={{ width: 290, textAlign: 'center' }}><Tag size={48}>3 × 2 × 2</Tag></div>
          <Tex tex={T`${pc(2)}^2 \times ${pc(3)} \times ${pc(5)}`} size={66} />
          {f >= wf(s, 4, 'four times fifteen') && <Tex tex={T`= 4 \times 15 =`} size={66} />}
          {f >= wf(s, 4, 'four times fifteen') && <span style={{ fontSize: 76, fontWeight: 900, color: f >= tWin ? OK : C.muted }}>{f >= tWin ? '60' : '?'}</span>}
        </div>
      </A>
      {f >= tWin && <div style={{ position: 'absolute', left: 150, top: 684, width: 1350, height: 136, borderRadius: 26, border: `7px solid ${OK}`, opacity: ease(f, tWin, 8) }} />}
      <Confetti x={1640} y={480} start={tEnd} seed={11} />
      <Answer x={1640} y={480} value="60" start={tEnd} chime={CHIME} />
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
    <A at={wf(s, 2, 'twenty divisors')} x={160} y={700}><Tag size={60}>20 divisors?</Tag></A>
    <SignOff start={wf(s, 2, 'happy')} text="Happy hunting!" />
  </>
);
