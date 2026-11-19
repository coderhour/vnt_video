import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Board, CHIME, ChoiceRow, Chip, L, Label, Pieces, RED, TICK, tA, tB, tR, tS, tV, type Fx } from './parts';

const FADE = (f: number, t: number) => 1 - ease(f, t, 12);

// ============================================================ traps
const TrapCard: React.FC<{ y: number; h: number; start: number; end: number; children: React.ReactNode }> = ({ y, h, start, end, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 150, top: y, width: 1620, height: h, boxSizing: 'border-box', background: 'rgba(239,67,67,0.08)', border: `5px solid ${RED}`, borderRadius: 24, ...fadeUp(f, start, 12), opacity: Math.min(ease(f, start, 12), FADE(f, end)) }}>
      {children}
    </div>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l7 = L(scene, 7, 0);
  const red = (t: number) => ({ c: 'red' as const, a: t });
  const marks = { 2: red(L(scene, 1, 0.1)), 1: red(L(scene, 3, 0.08)), 0: red(L(scene, 4, 0.08)), 4: red(L(scene, 5, 0.08)) };
  return (
    <>
      <div style={{ opacity: FADE(f, l7) }}>
        <ChoiceRow x={470} y={120} marks={marks} />
      </div>
      {/* C 73 */}
      <TrapCard y={240} h={110} start={L(scene, 1, 0.45)} end={l7}>
        <Pieces x={30} y={14} size={60} pieces={[{ tex: '220 \\div 3 \\approx 73', t: L(scene, 1, 0.5) }]} />
        <Label x={760} y={22} start={L(scene, 2, 0.45)} size={50} color={RED}>
          the sums don't split evenly
        </Label>
      </TrapCard>
      {/* B 64 */}
      <TrapCard y={365} h={110} start={L(scene, 3, 0.3)} end={l7}>
        <Pieces x={30} y={14} size={60} pieces={[{ tex: '4 \\times 4 \\times 4 = 64', t: L(scene, 3, 0.35) }]} />
        <Pieces x={760} y={14} size={60} pieces={[{ tex: `\\text{missing } ${tR('+ 12')}`, t: L(scene, 3, 0.65) }]} />
      </TrapCard>
      {/* A 12 */}
      <TrapCard y={490} h={110} start={L(scene, 4, 0.3)} end={l7}>
        <Pieces x={30} y={14} size={60} pieces={[{ tex: '3 \\times 4 = 12', t: L(scene, 4, 0.35) }]} />
        <Pieces x={760} y={14} size={60} pieces={[{ tex: `\\text{missing } ${tR('+ 64')}`, t: L(scene, 4, 0.65) }]} />
      </TrapCard>
      {/* E 88 */}
      <TrapCard y={615} h={205} start={L(scene, 5, 0.3)} end={l7}>
        <Pieces x={30} y={14} size={60} pieces={[{ tex: `64 + 12 + ${tR('\\cancel{12}')} = 88`, t: L(scene, 5, 0.4) }]} />
        <Pieces x={30} y={104} size={60} pieces={[{ tex: `64 + 12 = ${tS('76')}`, t: L(scene, 6, 0.5) }]} />
      </TrapCard>
      <div style={{ position: 'absolute', left: 310, top: 380, width: 1300, boxSizing: 'border-box', background: C.card, borderRadius: 32, padding: '24px 40px', textAlign: 'center', fontSize: 76, fontWeight: 900, lineHeight: 1.3, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, l7 + 6, 14) }}>
        <div>multiple of 3?</div>
        <div style={{ color: C.primary }}>sort by remainder first</div>
      </div>
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ x: number; y: number; w: number; size: number }> = ({ x, y, w, size }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 36px', fontSize: size, fontWeight: 700, lineHeight: 1.35, textWrap: 'balance', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    Choose 3 different numbers from 1 to <span style={{ color: C.red, fontWeight: 900 }}>10</span>. Their sum is a multiple of 3. How many picks?
  </div>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={fadeUp(f, 2, 12)}>
        <VCard x={110} y={110} w={1700} size={54} />
      </div>
      <Board n={10} o={ease(f, 8, 14)} />
      <Chip x={960} w={1200} y={400} start={L(scene, 2, 0.55)} color={C.ink} size={56}>
        groups not equal!
      </Chip>
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={110} y={250} w={1200} size={54} />
    <Countdown scene={scene} seconds={5} x={1570} y={560} tick={TICK} />
  </>
);

// ============================================================ variant answer
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fx: Record<number, Fx> = {};
  [3, 6, 9].forEach((k, i) => (fx[k] = { move: L(scene, 1, 0.12 + i * 0.06) }));
  [1, 4, 7, 10].forEach((k, i) => (fx[k] = { move: L(scene, 1, 0.38 + i * 0.06) }));
  [2, 5, 8].forEach((k, i) => (fx[k] = { move: L(scene, 1, 0.74 + i * 0.06) }));
  const ans = L(scene, 5, 0.93);
  const rem = (r: number, t: number) => `\\text{rem } ${r}\\text{: } `;
  void rem;
  return (
    <>
      <Board
        n={10}
        rowY={720}
        o={ease(f, 0, 10)}
        fx={fx}
        hdr={[L(scene, 1, 0.05), L(scene, 1, 0.3), L(scene, 1, 0.66)]}
        badge={[L(scene, 2, 0.2), L(scene, 2, 0.8), L(scene, 2, 0.38)]}
        badgeText={['×3', '×4', '×3']}
      />
      <Pieces x={900} y={190} size={60} pieces={[{ tex: `${tB('\\text{rem } 0\\text{: } 1 \\text{ way}')}`, t: L(scene, 2, 0.22) }]} />
      <Label x={1400} y={202} start={L(scene, 2, 0.28)} size={48} color={C.muted}>
        take all 3
      </Label>
      <Pieces x={900} y={280} size={60} pieces={[{ tex: `${tV('\\text{rem } 1\\text{: } 4 \\text{ ways}')}`, t: L(scene, 2, 0.78) }]} />
      <Label x={1400} y={292} start={L(scene, 2, 0.84)} size={48} color={C.muted}>
        leave one out
      </Label>
      <Pieces x={900} y={370} size={60} pieces={[{ tex: `${tA('\\text{rem } 2\\text{: } 1 \\text{ way}')}`, t: L(scene, 2, 0.4) }]} />
      <Label x={1400} y={382} start={L(scene, 2, 0.46)} size={48} color={C.muted}>
        take all 3
      </Label>
      <Pieces x={900} y={480} size={64} pieces={[{ tex: `${tB('1')} + ${tV('4')} + ${tA('1')} =`, t: L(scene, 3, 0.15) }, { tex: '6', t: L(scene, 3, 0.75) }]} />
      <Pieces x={900} y={580} size={64} pieces={[{ tex: `${tB('3')} \\times ${tV('4')} \\times ${tA('3')} =`, t: L(scene, 4, 0.3) }, { tex: '36', t: L(scene, 4, 0.8) }]} />
      <Pieces x={900} y={690} size={72} pieces={[{ tex: '6 + 36 =', t: L(scene, 5, 0.2) }, { tex: tS('42'), t: L(scene, 5, 0.66) }]} />
      <Answer x={1640} y={740} value="42" start={ans} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1 = L(scene, 1, 0.1), t2 = L(scene, 2, 0.1);
  const box = (y: number, h: number, t: number) => (
    <div style={{ position: 'absolute', left: 150, top: y, width: 1620, height: h, boxSizing: 'border-box', background: '#fff', borderRadius: 28, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, t, 12), transform: `translateY(${(1 - ease(f, t, 12)) * 20}px)` }} />
  );
  const same = `${tB('0\\,0\\,0')} \\;/\\; ${tV('1\\,1\\,1')} \\;/\\; ${tA('2\\,2\\,2')}`;
  const diff = `${tB('0')}\\,${tV('1')}\\,${tA('2')}`;
  return (
    <>
      {box(140, 150, t1)}
      <Label x={210} y={178} start={t1 + 4} size={64} w={1500}>
        only the remainders matter
      </Label>
      {box(340, 360, t2)}
      <Label x={210} y={372} start={t2 + 4} size={52} w={1500}>
        3 numbers: remainders all the same, or all different
      </Label>
      <Label x={210} y={480} start={t2 + 12} size={52} w={300} color={C.muted}>
        same
      </Label>
      <Pieces x={560} y={470} size={64} pieces={[{ tex: same, t: t2 + 12 }]} />
      <Label x={210} y={590} start={t2 + 20} size={52} w={300} color={C.muted}>
        different
      </Label>
      <Pieces x={560} y={580} size={64} pieces={[{ tex: diff, t: t2 + 20 }]} />
      <SignOff start={L(scene, 3, 0.1)} text="Happy counting!" />
    </>
  );
};
void [ChoiceRow, tR];
