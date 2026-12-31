import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { ChipAt, Chs } from './choices';
import { ANN, Av, BEN, Chip, CYC, GREYK, LINK, Link, Loop, Mirror, Ov, swapAt, TIE } from './kit';
import { Chime, Eq, Hi, parts, QCard, Say, sq, TICK, wf } from './parts';

const RED = C.red;

// ================================================================= EXAMPLE 3
const CH3 = ['10', '20', '25', '40', '45'];
const Candies: React.FC<{ x: number; y: number; o: number }> = ({ x, y, o }) => (
  <>
    {Array.from({ length: 8 }, (_, i) => {
      const row = i < 3 ? 0 : i < 6 ? 1 : 2;
      const col = i < 3 ? i : i < 6 ? i - 3 : i - 6;
      const n = row === 2 ? 2 : 3;
      return <div key={i} style={{ position: 'absolute', left: x + (col - (n - 1) / 2) * 84 - 30, top: y + row * 62 - 22, width: 60, height: 44, borderRadius: 22, background: i % 2 ? '#f472b6' : TIE, opacity: o, boxShadow: '0 3px 8px rgba(30,40,80,0.2)' }} />;
    })}
  </>
);
const Ex3Layout: React.FC<{ scene: Scene; pause?: boolean }> = ({ scene, pause }) => {
  const f = useCurrentFrame();
  return (
    <>
      <QCard x={60} y={124} w={1800} size={50} pad="20px 40px">
        <span style={{ opacity: pause ? 1 : ease(f, 0, 12) }}>Ann, Ben and Cy share eight identical candies, and a kid may get none. </span>
        <span style={{ opacity: pause ? 1 : ease(f, wf(scene, 1, 'eight'), 12) }}>In how many ways does Ann get more than Ben?</span>
      </QCard>
      <Chs x={100} y={380} size={72} gap={22} items={CH3.map((c, i) => ({ label: c, start: pause ? 0 : wf(scene, 1, 'identical') + 4 * i }))} />
      <div style={{ opacity: pause ? 1 : ease(f, wf(scene, 0, 'example'), 12) }}>
        {[ANN, BEN, CYC].map((c, i) => (
          <div key={i}>
            <Av x={250 + i * 270} y={640} s={130} l={'ABC'[i]} color={c} />
            <div style={{ position: 'absolute', left: 250 + i * 270 - 100, width: 200, top: 715, textAlign: 'center', fontSize: 52, fontWeight: 800 }}>{['Ann', 'Ben', 'Cy'][i]}</div>
          </div>
        ))}
        <Candies x={1100} y={620} o={1} />
      </div>
      {pause && <Countdown scene={scene} seconds={5} x={1600} y={620} tick={TICK} />}
    </>
  );
};
export const Ex3: SceneComponent = ({ scene }) => <Ex3Layout scene={scene} />;
export const Try3: SceneComponent = ({ scene }) => <Ex3Layout scene={scene} pause />;

// ----------------------------------------------------------------- ex3-total
export const Ex3Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 1, 'none');
  const tSplit = wf(scene, 1, 'split by');
  const tExtra = wf(scene, 2, 'each extra');
  const t8 = wf(scene, 2, 'down to one way', 2);
  // Cy's column drops in at "split by Cy's candies"; each count comes when the voice reaches it
  const cntT = (r: number) => (r === 0 ? wf(scene, 1, 'nine ways') : r === 1 ? wf(scene, 2, 'eight ways') : Math.round(tExtra + ((t8 - tExtra) * (r - 1)) / 7));
  const sum = ['9', '+8', '+\\cdots+1', '=45'];
  const tRole = wf(scene, 0, 'play');
  const tA = wf(scene, 0, 'ann');
  const o0 = 1 - ease(f, tSplit - 10, 10);
  const pa = swapAt(f, tRole, [760, 500], [1160, 500], -1, 80);
  const pb = swapAt(f, tRole, [1160, 500], [760, 500], 1, 80);
  return (
    <>
      {o0 > 0 && (
        <>
          <QCard x={60} y={124} w={1800} size={50} pad="20px 40px" o={o0}>In how many ways does Ann get <Hi on={wf(scene, 0, 'more than')}>more than</Hi> Ben?</QCard>
          <Ov><Mirror x={960} y1={330} y2={670} o={ease(f, tA, 10) * o0} /></Ov>
          <Av x={pa[0]} y={pa[1]} s={150} l="A" color={ANN} o={ease(f, tA, 10) * o0} />
          <Av x={pb[0]} y={pb[1]} s={150} l="B" color={BEN} o={ease(f, wf(scene, 0, 'ben'), 10) * o0} />
          <Say x={960} y={700} w={900} align="center" start={tRole} out={tSplit - 10} size={56} color={LINK} weight={900}>same role</Say>
        </>
      )}
      <Say x={120} y={128} w={600} start={tSplit} size={52} color={C.muted} weight={900}>Cy gets → ways</Say>
      {Array.from({ length: 9 }, (_, r) => {
        const o = ease(f, tSplit + 4 * r, 10);
        return (
          <div key={r} style={{ position: 'absolute', left: 120, top: 208 + r * 68, display: 'flex', alignItems: 'center', gap: 24, lineHeight: 1.1, opacity: o, transform: `translateY(${(1 - o) * -16}px)` }}>
            <div style={{ width: 150, boxSizing: 'border-box', textAlign: 'center', background: '#fff', border: `4px solid ${CYC}`, color: CYC, borderRadius: 14, fontSize: 48, fontWeight: 900 }}>{r}</div>
            <div style={{ fontSize: 48, fontWeight: 900, color: C.muted }}>→</div>
            <div style={{ width: 90, textAlign: 'center', background: LINK, color: '#fff', borderRadius: 999, fontSize: 48, fontWeight: 900, opacity: ease(f, cntT(r), 8), transform: `scale(${0.7 + 0.3 * pop(f, cntT(r))})` }}>{9 - r}</div>
          </div>
        );
      })}
      <Say x={700} y={215} w={1100} start={t0} size={52} color={CYC} weight={900}>Cy gets 0: Ann + Ben share all 8</Say>
      <Say x={700} y={295} w={1180} start={wf(scene, 1, 'zero to eight')} size={52}>0+8, 1+7, 2+6, 3+5, 4+4, 5+3, 6+2, 7+1, 8+0</Say>
      {sq(scene, 3, 'nine eight one five').map((t, i) => <Eq key={i} x={700} y={500} start={t} size={84} color={i === 3 ? C.green : C.ink} tex={parts(sum, i)} />)}
    </>
  );
};

// ----------------------------------------------------------------- ex3-ties
export const Ex3Ties: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const tSwap = wf(scene, 0, 'turns into', 0, -4);
  const MX = 960;
  const a0: [number, number] = [760, 260];
  const b0: [number, number] = [1160, 260];
  const pa = swapAt(f, tSwap, a0, b0, -1, 40, 26);
  const pb = swapAt(f, tSwap, b0, a0, 1, 60, 26);
  const done = f >= tSwap + 26;
  const o0 = 1 - ease(f, L(1, 0), 10); // the sample split leaves before the ties come
  const tags = ease(f, wf(scene, 0, 'ann gets'), 8) * o0;
  const tc = sq(scene, 2, 'zero one two three four');
  const tDrop = L(3, 0);
  const drop = ease(f, tDrop, 26);
  const tM = sq(scene, 3, 'five five forty');
  const tSplit = wf(scene, 3, 'splits');
  const t20 = wf(scene, 4, 'twenty');
  const tB = wf(scene, 4, 'answer is b');
  const sub = ['45', '-5', '=40'];
  const hv = ['40\\div 2', '=20'];
  return (
    <>
      <Ov>
        <Mirror x={MX} y1={150} y2={780} o={ease(f, 0, 10)} />
        {tc.map((t, i) => <Loop key={i} x={1150} y={357 + i * 84} o={ease(f, t + 4, 8) * (1 - drop)} />)}
        <Link a={[900, 375]} b={[1020, 375]} p={ease(f, tSplit, 14)} bend={0} />
        <rect x={1320} y={345} width={520} height={475} rx={26} fill="none" stroke={C.muted} strokeWidth={6} strokeDasharray="14 12" opacity={ease(f, tDrop, 14)} />
      </Ov>
      <Say x={760} y={126} w={200} align="center" start={0} size={52} color={ANN} weight={900}>Ann</Say>
      <Say x={1160} y={126} w={200} align="center" start={0} size={52} color={BEN} weight={900}>Ben</Say>
      <Av x={pa[0]} y={pa[1]} s={110} l="5" color={GREYK} o={ease(f, 0, 10) * o0} />
      <Av x={pb[0]} y={pb[1]} s={110} l="1" color={GREYK} o={ease(f, 0, 10) * o0} />
      <Chip x={625} y={340} w={270} t="Ann more" color={ANN} solid o={(done ? 0 : tags) + ease(f, tSplit, 8)} />
      <Chip x={1025} y={340} w={270} t="Ben more" color={BEN} solid o={(done ? tags : 0) + ease(f, tSplit, 8)} />
      <Chip x={700} y={215} w={520} t="tie: Ann = Ben" color={TIE} solid o={ease(f, wf(scene, 1, 'ties'), 8) * (1 - ease(f, tDrop, 10))} />
      {tc.map((t, i) => (
        <div key={i}>
          <Chip x={860 + 620 * drop} y={320 + i * 84 + (110 - 10 * i) * drop} w={200} size={48} t={`${i} | ${i}`} color={TIE} solid o={ease(f, t, 8)} />
          <Say x={640} y={325 + i * 84} w={170} start={t} out={tDrop} size={48} color={CYC} weight={900}>Cy {8 - 2 * i}</Say>
        </div>
      ))}
      <Say x={1580} y={358} w={480} align="center" start={tDrop} size={52} color={C.muted} weight={900}>ties: 5</Say>
      {tM.map((t, i) => <Eq key={i} x={1370} y={120} start={t} size={72} tex={parts(sub, i)} />)}
      {[wf(scene, 3, 'half'), t20].map((t, i) => <Eq key={i} x={1370} y={220} start={t} size={72} color={i ? C.green : C.ink} tex={parts(hv, i)} />)}
      <Say x={760} y={440} w={270} align="center" start={t20} size={110} color={ANN} weight={900}>20</Say>
      <Say x={1160} y={440} w={270} align="center" start={t20} size={110} color={BEN} weight={900}>20</Say>
      {CH3.map((c, i) => <ChipAt key={i} cx={150} y={300 + i * 98} i={i} size={56} c={{ label: c, start: -20, right: i === 1 ? tB : undefined, dim: i !== 1 ? tB : undefined }} />)}
      <Chime at={tB + 4} />
      <Confetti x={400} y={600} start={tB} seed={7} />
    </>
  );
};

// ----------------------------------------------------------------- ex3-check
const R3: [number, string, number][] = [
  [3, 'Ann more + Ben more', 0],
  [4, 'ignores the rule', 0],
  [2, '20 + 5 ties: at least as many', 1],
  [0, 'halved twice', 2],
];
export const Ex3Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tw = (i: number, line: number) => (line === 0 ? (i === 3 ? wf(scene, 0, 'forty') : wf(scene, 0, 'forty five')) : line === 1 ? wf(scene, 1, 'twenty five') : wf(scene, 2, 'ten'));
  void f;
  return (
    <>
      <Say x={60} y={126} w={900} start={0} size={56} color={C.muted} weight={900}>The wrong choices</Say>
      {CH3.map((c, i) => {
        const r = R3.find((q) => q[0] === i);
        const y = 220 + i * 120;
        return (
          <div key={i}>
            <ChipAt cx={220} y={y} i={i} size={72} c={{ label: c, start: 0, right: i === 1 ? 0 : undefined, red: r ? tw(i, r[2]) : undefined }} />
            {r && <Say x={400} y={y + 14} w={1300} start={tw(i, r[2]) + 4} size={60} color={RED} weight={800}>{r[1]}</Say>}
          </div>
        );
      })}
      <Say x={400} y={220 + 120 + 14} w={1300} start={0} size={60} color={C.green} weight={800}>Ann more only</Say>
    </>
  );
};

// ================================================================= TRAPS
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, phrase: string) => wf(scene, i, phrase);
  const p = (a: number) => ease(f, a, 10);
  const x1 = 1460;
  const rows: { y: number; size: number; ps: string[]; ts: number[] }[] = [
    { y: 480, size: 60, ps: ['64-20', '=44'], ts: [w(3, 'sixty four'), w(3, 'forty four')] },
    { y: 560, size: 60, ps: ['44\\div 2', '=22'], ts: [w(3, 'half'), w(3, 'twenty two')] },
    { y: 650, size: 60, ps: ['\\dfrac{22}{64}', '=\\dfrac{11}{32}', '\\ne\\dfrac{1}{2}'], ts: [w(4, 'twenty two'), w(4, 'eleven'), w(4, 'not')] },
  ];
  const tW = w(5, 'weighted');
  const tNoSwap = w(6, 'no swap keeps');
  return (
    <>
      {/* trap 1 */}
      <Chip x={60} y={130} t="Trap 1: forgetting the ties" color={RED} solid o={p(w(0, 'trap'))} />
      <Say x={60} y={222} w={960} start={w(1, 'fair')} size={48}>Fair coin, 6 flips: more heads than tails?</Say>
      <Chip x={60} y={310} w={200} t="1/2 ?" color={C.ink} size={56} o={p(w(1, 'one half'))} />
      <Ov>
        <g stroke={RED} strokeWidth={12} strokeLinecap="round" opacity={p(w(2, 'no'))}>
          <line x1={75} y1={325} x2={245} y2={375} />
          <line x1={245} y1={325} x2={75} y2={375} />
        </g>
      </Ov>
      <Chip x={290} y={310} w={400} t="tie: HHHTTT" color={TIE} solid size={56} o={p(w(2, 'three heads'))} />
      <Say x={60} y={405} w={960} start={w(2, 'twenty')} size={48} color={TIE} weight={900}>choose 3 of the 6 flips: 20 ways</Say>
      <Say x={560} y={490} w={440} start={w(2, 'sixty four')} size={48} color={C.muted}>all ways: 2<span style={{ fontSize: 34, position: 'relative', top: -18 }}>6</span> = 64</Say>
      {rows.map((r) => r.ps.map((_, i) => <Eq key={`${r.y}-${i}`} x={60} y={r.y} start={r.ts[i]} size={r.size} color={r.ps.length === 3 && i === 2 ? RED : C.ink} tex={parts(r.ps, i)} />))}
      {/* trap 2 */}
      <Chip x={1040} y={130} t="Trap 2: a broken swap" color={RED} solid o={p(L(5, 0))} />
      <Say x={1040} y={222} w={840} start={tW} size={48}>coin weighted toward heads</Say>
      <Ov>
        <Mirror x={x1} y1={300} y2={440} o={p(tW)} />
        <Link a={[1310, 365]} b={[1610, 365]} p={ease(f, w(5, 'heads and tails'), 16)} bend={0} />
        <g stroke={RED} strokeWidth={14} strokeLinecap="round" opacity={p(w(5, "aren't"))}>
          <line x1={x1 - 36} y1={329} x2={x1 + 36} y2={401} />
          <line x1={x1 + 36} y1={329} x2={x1 - 36} y2={401} />
        </g>
      </Ov>
      <Av x={1240} y={365} s={130} l="H" color={TIE} o={p(tW)} />
      <Av x={1670} y={365} s={90} l="T" color={GREYK} o={p(tW)} />
      {/* trap 3 */}
      <Chip x={1040} y={480} t="Trap 3: forcing a swap" color={RED} solid o={p(L(6, 0))} />
      <Say x={1040} y={575} w={840} start={tNoSwap} out={L(7, 0)} size={50}>no swap keeps every rule: don&apos;t force it</Say>
      <Say x={1040} y={568} w={840} start={w(7, 'at least one')} size={52} color={LINK} weight={900}>at least one?</Say>
      <Say x={1040} y={712} w={840} start={w(7, 'the complement')} size={48} color={C.muted}>Core Formula: Probability and the complement</Say>
      <Chip x={1040} y={638} t="count the opposite, subtract" color={LINK} solid o={p(w(7, 'count the opposite'))} />
    </>
  );
};

// ================================================================= TIPS
const Panel: React.FC<{ i: number; o: number; title: string }> = ({ i, o, title }) => (
  <>
    <div style={{ position: 'absolute', left: 40 + i * 620, top: 130, width: 580, height: 690, boxSizing: 'border-box', background: C.card, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', opacity: o }} />
    <div style={{ position: 'absolute', left: 70 + i * 620, top: 150, background: LINK, color: '#fff', borderRadius: 999, padding: '0 28px', fontSize: 48, fontWeight: 900, opacity: o }}>{title}</div>
  </>
);
const ORD = ['ABC', 'ACB', 'BAC', 'BCA', 'CAB', 'CBA'];
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const p = (a: number) => ease(f, a, 10);
  const nums = sq(scene, 0, 'twenty twenty five five');
  const labels = [wf(scene, 0, 'ann more'), wf(scene, 0, 'ben more'), wf(scene, 0, 'ties')];
  const tKids = wf(scene, 1, 'split');
  const kidT = [wf(scene, 1, 'ann'), wf(scene, 1, 'ben'), wf(scene, 1, 'cy')];
  const X = (i: number) => 40 + i * 620;
  const slotKid: Record<number, number> = { 1: 0, 3: 1, 6: 2 };
  const tip2 = ['5040\\div 6', '=840'];
  const fold = X(2) + 190;
  const tFold = wf(scene, 3, 'fold line');
  const flip = 1 - 2 * ease(f, wf(scene, 3, 'move pieces'), 30);
  const tri = `M ${X(2) + 50} 300 L ${fold} 300 L ${fold} 440 Z`;
  const arrow = p(wf(scene, 3, 'turn'));
  return (
    <>
      <Panel i={0} o={p(L(0, 0))} title="Tip 1: the total" />
      {(
        [
          ['20', 'Ann more', ANN],
          ['20', 'Ben more', BEN],
          ['5', 'ties', TIE],
          ['45', 'in all', C.green],
        ] as const
      ).map(([n, l, c], i) => (
        <div key={i} style={{ position: 'absolute', left: X(0) + 50, top: 260 + i * 110 + (i === 3 ? 20 : 0), display: 'flex', alignItems: 'center', gap: 24, color: c }}>
          <div style={{ width: 110, textAlign: 'right', fontSize: 72, fontWeight: 900, opacity: p(nums[i]) }}>{n}</div>
          <div style={{ fontSize: 52, fontWeight: 800, opacity: p(labels[i] ?? nums[3]) }}>{l}</div>
        </div>
      ))}
      <div style={{ position: 'absolute', left: X(0) + 50, top: 594, width: 480, height: 6, background: C.ink, opacity: p(nums[3] - 8) }} />
      <Panel i={1} o={p(L(1, 0))} title="Tip 2: three kids" />
      {Array.from({ length: 7 }, (_, k) => {
        const kid = slotKid[k];
        const x = X(1) + 62 + k * 76;
        return (
          <div key={k}>
            <Av x={x} y={300} s={64} l="" color={GREYK} o={p(tKids + 3 * k)} />
            {kid !== undefined && <Av x={x} y={300} s={64} l={'ABC'[kid]} color={[ANN, BEN, CYC][kid]} o={p(kidT[kid])} />}
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: X(1) + 60, top: 370, width: 460, display: 'flex', flexWrap: 'wrap', gap: '8px 40px', opacity: p(wf(scene, 2, 'six orders')) }}>
        {ORD.map((o, i) => <div key={i} style={{ width: 200, fontSize: 52, fontWeight: 900, letterSpacing: 6, textAlign: 'center', color: i === 0 ? '#fff' : C.ink, background: i === 0 ? C.green : 'transparent', borderRadius: 14 }}>{o}</div>)}
      </div>
      {[wf(scene, 2, 'five thousand forty'), wf(scene, 2, 'eight hundred forty')].map((t, i) => <Eq key={i} x={X(1) + 35} y={660} start={t} size={64} color={i ? C.green : C.ink} tex={parts(tip2, i)} />)}
      <Panel i={2} o={p(L(3, 0))} title="Tip 3: in a figure" />
      <Ov>
        <g opacity={p(wf(scene, 3, 'figure'))}>
          <rect x={X(2) + 50} y={300} width={280} height={280} fill="#fff" stroke={C.ink} strokeWidth={7} />
          {/* the piece folds over the line onto its matching spot; a dashed ghost stays behind */}
          <path d={tri} fill="none" stroke={LINK} strokeWidth={5} strokeDasharray="10 8" opacity={flip < 1 ? 1 : 0} />
          <path d={tri} fill="#c9c2ff" transform={`translate(${fold} 0) scale(${flip} 1) translate(${-fold} 0)`} />
          <line x1={fold} y1={280} x2={fold} y2={600} stroke={LINK} strokeWidth={7} strokeDasharray="14 10" opacity={p(tFold)} />
          <g fill="none" stroke={LINK} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={arrow}>
            <path d={`M ${X(2) + 380} 330 A 130 130 0 0 1 ${X(2) + 380} 550`} />
            <path d={`M ${X(2) + 412} 552 L ${X(2) + 380} 550 L ${X(2) + 388} 518`} />
          </g>
        </g>
      </Ov>
      <Say x={X(2) + 50} y={650} w={500} start={wf(scene, 3, 'matching spots')} size={50}>fold or turn: match the pieces</Say>
    </>
  );
};

// ================================================================= SUMMARY
const SUM_SIG = ['two equal partners compared', 'fair coins or dice', 'same after a flip or turn'];
const SUM_STEPS = ['Find the swap', 'Check it keeps every rule', 'Set aside the ties', 'Split the rest evenly'];
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tSig = ['two equal', 'fair coins', 'a figure'].map((p) => wf(scene, 0, p));
  const tStep = ['find', 'check', 'set aside', 'split'].map((p) => wf(scene, 1, p));
  return (
    <>
      <div style={{ position: 'absolute', left: 80, top: 126, width: 1760, height: 700, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '14px 50px' }}>
        <div style={{ fontSize: 92, fontWeight: 900, color: LINK, lineHeight: 1.1, ...fadeUp(f, 0, 12) }}>Symmetry</div>
        <div style={{ display: 'flex', gap: 50, marginTop: 8 }}>
          <div style={{ flex: 1, ...fadeUp(f, wf(scene, 0, 'signals'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: ANN, letterSpacing: 3, marginBottom: 4 }}>SIGNALS</div>
            {SUM_SIG.map((s, i) => <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, tSig[i], 10) }}><span style={{ color: ANN }}>● </span>{s}</div>)}
          </div>
          <div style={{ flex: 1, ...fadeUp(f, wf(scene, 1, 'steps'), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: LINK, letterSpacing: 3, marginBottom: 4 }}>STEPS</div>
            {SUM_STEPS.map((s, i) => <div key={i} style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.3, opacity: ease(f, tStep[i], 10) }}><span style={{ color: LINK }}>{i + 1}. </span>{s}</div>)}
          </div>
        </div>
        <div style={{ marginTop: 34, display: 'inline-block', background: C.primarySoft, border: `5px solid ${C.primary}`, borderRadius: 24, padding: '2px 34px', fontSize: 54, fontWeight: 900, ...fadeUp(f, wf(scene, 2, 'swap'), 12) }}>The swap pairs every case with exactly one partner</div>
        <div style={{ marginTop: 26, fontSize: 58, fontWeight: 900, color: C.ink, ...fadeUp(f, wf(scene, 3, 'count'), 12) }}>Count one side, and you know the other.</div>
      </div>
      <SignOff start={wf(scene, 3, 'keep looking')} text="Keep looking for mirrors!" />
    </>
  );
};
