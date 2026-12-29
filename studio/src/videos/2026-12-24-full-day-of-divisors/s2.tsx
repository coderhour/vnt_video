import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { type Scene } from '../../lib/Explainer';
import { Answer, Confetti } from '../../lib/ui';
import {
  A, C, Card, CHIME, ChoiceChips, ease, Hid, lend, lineAt, nextStart, OK, pc, RED, ShapeCard, SHAPES28, T, Tag, Tex, Tile, V, wf,
} from './parts';

type SC = React.FC<{ scene: Scene }>;

// ---------------------------------------------------------------- sol1-compare
export const Compare: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const nums = [2 ** 23, 2 ** 11 * 3, 1152, 864, 480, 360, 420];
  const tags = ['24', '12 × 2', '8 × 3', '6 × 4', '6 × 2 × 2', '4 × 3 × 2', '3 × 2 × 2 × 2'];
  const order = [...nums.keys()].sort((a, b) => nums[a] - nums[b]); // sorted position -> index
  const p = ease(f, wf(s, 1, 'the winner'), 24);
  const cx = (pos: number) => 170 + pos * 262;
  const tWin = wf(s, 2, 'three hundred');
  const tA = lend(s, 2);
  const val = (i: number) => {
    if (i === 0) return <Tex tex={T`${pc(2)}^{23}`} size={80} />;
    if (i === 1) return <Tex tex={T`${pc(2)}^{11} \times ${pc(3)}`} size={64} />;
    if (i === 5) return <span style={{ fontSize: 92, color: f >= tWin ? OK : C.muted }}>{f >= tWin ? '360' : '?'}</span>;
    return <span style={{ fontSize: 80 }}>{nums[i]}</span>;
  };
  return (
    <>
      <ChoiceChips x={160} y={140} size={56} gap={20} lit={0} litAt={tWin} />
      <A at={wf(s, 0, 'every number')} x={160} y={290} style={{ fontSize: 56, fontWeight: 900, color: V }}>every 24-divisor number fits a shape</A>
      {nums.map((_, i) => (
        <A key={i} at={wf(s, 0, 'line up') + i * 5} x={cx(i + (order.indexOf(i) - i) * p) - 120} y={460} w={240}>
          <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>{val(i)}</div>
          <div style={{ marginTop: 14, height: 140, borderRadius: 24, background: V, color: '#fff', fontSize: 48, fontWeight: 900, lineHeight: 1.2, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
            {i === 6 ? <>3 × 2<br />× 2 × 2</> : tags[i]}
          </div>
        </A>
      ))}
      {f >= tWin && <div style={{ position: 'absolute', left: cx(0) - 130, top: 446, width: 260, height: 300, borderRadius: 32, border: `8px solid ${OK}`, boxSizing: 'border-box', opacity: ease(f, tWin, 8) }} />}
      <Confetti x={1700} y={270} start={tA} seed={7} />
      <Answer x={1700} y={270} value="A" start={tA} chime={CHIME} />
    </>
  );
};

// ---------------------------------------------------------------- sol2
const PAIRS: [number, number, number, string][] = [
  [1, 360, 1, 'one and three'], [2, 180, 1, 'two and one'], [3, 120, 1, 'three and one'], [4, 90, 1, 'four and ninety'],
  [5, 72, 2, 'five and seventy'], [6, 60, 2, 'six and sixty'], [8, 45, 2, 'eight and forty'], [9, 40, 2, 'nine and forty'],
  [10, 36, 2, 'ten and thirty'], [12, 30, 2, 'twelve and thirty'], [15, 24, 2, 'fifteen and'], [18, 20, 2, 'eighteen and'],
];
export const Sol2: SC = ({ scene: s }) => {
  const Y0 = 270;
  const ROW = 78;
  const tNo = wf(s, 3, 'no other');
  return (
    <>
      <A at={0} x={160} y={135}>
        <span style={{ background: OK, color: '#fff', borderRadius: 20, padding: '6px 28px', fontSize: 62, fontWeight: 900 }}><span style={{ opacity: 0.8, fontSize: 48, marginRight: 14 }}>A</span>360</span>
      </A>
      <A at={wf(s, 0, 'smallest choice')} x={470} y={146} style={{ fontSize: 52, fontWeight: 800, color: C.muted }}>smallest choice</A>
      <A at={wf(s, 0, 'does it')} x={920} y={136}><Tag size={54}>24 divisors?</Tag></A>
      {PAIRS.map(([a, b, i, cue], k) => (
        <A key={a} at={wf(s, i, cue)} x={k < 6 ? 160 : 690} y={Y0 + (k % 6) * ROW}><Tex tex={T`${k > 5 && a < 10 ? T`\phantom{0}` : ''}${a} \times ${b} = 360`} size={58} color={OK} /></A>
      ))}
      {[7, 11, 13, 14, 16, 17].map((n, k) => (
        <A key={n} at={tNo + k * 7} x={1190 + k * 110} y={Y0 + 4} w={96} style={{ textAlign: 'center' }}>
          <span style={{ position: 'relative', fontSize: 58, fontWeight: 900, color: C.muted }}>{n}
            <span style={{ position: 'absolute', left: -8, right: -8, top: '48%', height: 7, borderRadius: 4, background: RED }} />
          </span>
        </A>
      ))}
      <A at={wf(s, 3, 'nineteen times')} x={1200} y={Y0 + ROW + 32}><Tex tex={T`19 \times 19 > 360`} size={58} color={RED} /></A>
      <A at={wf(s, 3, 'past three')} x={1685} y={Y0 + ROW + 30}><Tag color={RED} size={48}>stop</Tag></A>
      <A at={wf(s, 3, 'twelve pairs')} x={1200} y={Y0 + ROW * 3 + 10} style={{ fontSize: 72, fontWeight: 900, color: OK }}>12 pairs</A>
      <A at={wf(s, 3, 'twenty-four divisors')} x={1200} y={Y0 + ROW * 4 + 20} style={{ fontSize: 72, fontWeight: 900, color: OK }}>24 divisors ✓</A>
      <A at={wf(s, 4, 'the smallest choice')} x={160} y={Y0 + ROW * 6 + 16} style={{ fontSize: 54, fontWeight: 900, color: V }}>smallest choice that works = the answer (multiple choice)</A>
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
  const E = (i: number) => nextStart(s, i) - (i > 2 ? 0 : 4); // D's verdict and E's 30 stay up longer
  const TX = (k: number) => 160 + k * 126;
  const swap = wf(s, 1, 'trade');
  const t4 = wf(s, 0, 'uses four');
  const five = wf(s, 3, 'it uses');
  return (
    <>
      {/* L0 + L1: B, its 7 tile becomes a 2 and a 3 */}
      <TrapChip letter="B" val="420" at={lineAt(s, 0)} out={E(1)} />
      {[2, 2, 3, 5].map((p, k) => (
        <A key={k} at={t4 + k * 5} out={E(1)} x={TX(k)} y={300}><Tile p={p} size={110} /></A>
      ))}
      <A at={t4 + 20} out={swap + 14} x={TX(4)} y={300}><Tile p={7} size={110} /></A>
      <A at={wf(s, 1, 'a two')} out={E(1)} x={TX(4)} y={300}><Tile p={2} size={110} /></A>
      <A at={wf(s, 1, 'a three')} out={E(1)} x={TX(5)} y={300}><Tile p={3} size={110} /></A>
      <A at={t4 + 26} out={swap - 4} x={160} y={460}><Tex tex={T`420 = ${pc(2)}^2 \times ${pc(3)} \times ${pc(5)} \times ${pc(7)}`} size={84} /></A>
      <A at={wf(s, 0, 'twenty-four divisors')} out={swap} x={1010} y={314}><Tag color={OK} size={56}>24 divisors ✓</Tag></A>
      <A at={wf(s, 1, 'still')} out={E(1)} x={1010} y={314}><Tag color={OK} size={56}>24 divisors ✓</Tag></A>
      <A at={wf(s, 1, 'times six')} out={E(1)} x={160} y={450}><Tex tex={T`\times\, ${pc(7)} \;\to\; \times\, 6`} size={76} /></A>
      <A at={wf(s, 1, 'still')} out={E(1)} x={160} y={570}><Tex tex={T`3 \times 2 \times 2 \times 2 = 24 \;\to\; 4 \times 3 \times 2 = 24`} size={66} /></A>
      <A at={wf(s, 1, 'seven still')} out={E(1)} x={160} y={680}><Tex tex={T`420 \;\to\; \textcolor{${OK}}{360}`} size={84} /></A>

      {/* L2: C */}
      <TrapChip letter="C" val="480" at={lineAt(s, 2)} out={E(2)} />
      <A at={wf(s, 2, 'four hundred')} out={E(2)} x={160} y={330}><Tex tex={T`480 = ${pc(2)}^5 \times ${pc(3)} \times ${pc(5)}`} size={90} /></A>
      <A at={wf(s, 2, 'shape')} out={E(2)} x={160} y={620}><Tag size={60}>6 × 2 × 2</Tag></A>
      <A at={wf(s, 2, 'too big')} out={E(2)} x={160} y={480}><Tag color={RED} size={60}>too big: 480 &gt; 360</Tag></A>

      {/* L3: D */}
      <TrapChip letter="D" val="504" at={lineAt(s, 3)} out={E(3)} />
      <A at={wf(s, 3, 'two cubed')} out={E(3)} x={160} y={300}><Tex tex={T`504 = ${pc(2)}^3 \times ${pc(3)}^2 \times ${pc(7)}`} size={90} /></A>
      {[2, 2, 2, 3, 3, 7].map((p, k) => (
        <A key={k} at={wf(s, 3, 'two cubed') + 10 + k * 4} out={E(3)} x={TX(k)} y={450}><Tile p={p} size={110} /></A>
      ))}
      <A at={five} out={E(3)} x={TX(6) + 6} y={450}><span style={{ fontSize: 84, lineHeight: '110px', fontWeight: 900, color: C.muted }}>→</span></A>
      <A at={five} out={E(3)} x={TX(7)} y={450}><Tile p={5} size={110} /></A>
      <A at={five} out={E(3)} x={160} y={630}><Tag color={RED} size={60}>too big: 504 &gt; 360</Tag></A>

      {/* L4: E */}
      <TrapChip letter="E" val="720" at={lineAt(s, 4)} out={E(4)} />
      <A at={wf(s, 4, 'has four')} out={E(4)} x={160} y={330}><Tex tex={T`720 = ${pc(2)}^4 \times ${pc(3)}^2 \times ${pc(5)}`} size={90} /></A>
      <A at={wf(s, 4, 'five times')} out={E(4)} x={160} y={480}>
        <Tex tex={T`5 \times 3 \times 2`} size={90} /><span style={{ opacity: ease(f, wf(s, 4, 'thirty'), 8) }}><Tex tex={T`\;= 30`} size={90} /></span>
      </A>
      <A at={wf(s, 4, 'thirty')} out={E(4)} x={160} y={630}><Tag color={RED} size={60}>30 divisors ✗</Tag></A>

      {/* L5: the habit */}
      <A at={wf(s, 5, 'remember') + 10} x={160} y={300} w={1560} style={{ whiteSpace: 'normal' }}>
        <div style={{ background: C.card, border: `5px solid ${V}`, borderRadius: 28, padding: '34px 44px', fontSize: 62, fontWeight: 800, lineHeight: 1.3, boxShadow: '0 8px 28px rgba(30,40,80,0.09)' }}>
          24 divisors isn't enough.<br />
          <span style={{ color: V }}>The answer must beat every other shape.</span>
        </div>
      </A>
    </>
  );
};

// ---------------------------------------------------------------- variant
export const Variant: SC = () => (
  <Card x={160} y={260} w={1600} pad={44}>
    <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.3 }}>
      What is the smallest positive integer with exactly <span style={{ color: V, fontWeight: 900, fontSize: 96 }}>28</span> positive divisors?
    </div>
  </Card>
);

// ---------------------------------------------------------------- variant-answer
const VRow: React.FC<{ tag: string; tex: string; at: number; y: number; dim?: number; children?: React.ReactNode }> = ({ tag, tex, at, y, dim = 1, children }) => (
  <A at={at} x={160} y={y}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 30, opacity: dim, height: 90 }}>
      <div style={{ width: 270, textAlign: 'center' }}><Tag size={48}>{tag}</Tag></div>
      <Tex tex={tex} size={66} />
      {children}
    </div>
  </A>
);

export const VAnswer: SC = ({ scene: s }) => {
  const f = useCurrentFrame();
  const tWin = wf(s, 5, 'nine hundred');
  const tEnd = lend(s, 5);
  const gray = 1 - 0.55 * ease(f, wf(s, 4, 'the smallest'), 14);
  const shapeAt = [wf(s, 0, 'twenty-eight alone'), wf(s, 0, 'fourteen times'), wf(s, 0, 'seven times four'), wf(s, 0, 'seven times two')];
  return (
    <>
      {SHAPES28.map((_, k) => <ShapeCard key={k} arr={SHAPES28} i={k} at={shapeAt[k]} y={150} />)}
      <VRow tag="28" tex={T`${pc(2)}^{27}`} at={wf(s, 1, 'giants')} y={320} dim={gray}><Tag color={RED} size={48}>giant</Tag></VRow>
      <VRow tag="14 × 2" tex={T`${pc(2)}^{13} \times ${pc(3)}`} at={wf(s, 1, 'giants') + 8} y={440} dim={gray}>
        <Tag color={RED} size={48}>giant</Tag>
        <span style={{ opacity: ease(f, wf(s, 1, 'over twenty'), 8), fontSize: 56, fontWeight: 900 }}>over 24,000</span>
      </VRow>
      <VRow tag="7 × 4" tex={T`${pc(2)}^6 \times ${pc(3)}^3`} at={wf(s, 2, 'two to the')} y={560} dim={gray}>
        <Hid at={wf(s, 2, 'sixty-four')} tex={T`= 64 \times 27`} size={66} />
        <Hid at={wf(s, 2, 'one thousand')} tex="= 1728" size={66} />
      </VRow>
      <VRow tag="7 × 2 × 2" tex={T`${pc(2)}^6 \times ${pc(3)} \times ${pc(5)}`} at={wf(s, 3, 'two to the')} y={690}>
        <Hid at={wf(s, 3, 'sixty-four')} tex={T`= 64 \times 15 \; =`} size={66} />
        <span style={{ opacity: ease(f, wf(s, 3, 'sixty-four'), 8), fontSize: 76, fontWeight: 900, color: f >= tWin ? OK : C.muted }}>{f >= tWin ? '960' : '?'}</span>
      </VRow>
      {f >= tWin && <div style={{ position: 'absolute', left: 150, top: 677, width: 1340, height: 116, borderRadius: 26, border: `7px solid ${OK}`, boxSizing: 'border-box', opacity: ease(f, tWin, 8) }} />}
      <Confetti x={1700} y={480} start={tEnd} seed={11} />
      <Answer x={1700} y={480} value="960" start={tEnd} chime={CHIME} />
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
    <SignOff start={wf(s, 2, 'happy')} text="Happy hunting!" />
  </>
);
