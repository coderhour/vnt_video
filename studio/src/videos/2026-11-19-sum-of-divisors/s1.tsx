import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Chime, D28, F, FormulaSmall, GRN, Mk, Pl, Row, SLATE, Strip, Tile, TokRow, VIO, bigPos, lerp, tA, tB, tG, tT, tV } from './parts';

// ---------------- intro ----------------
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const k = F(f, t(1, 0), 24);
  const pulse0 = t(0, 0.3);
  const sum = F(f, t(0, 0.55), 10);
  const dbl = F(f, t(0, 0.74), 10);
  const flash = ease(f, t(0, 0.74), 8) * (1 - ease(f, t(0, 0.74) + 20, 10));
  const q = pop(f, t(0, 0.93));
  const outBig = 1 - F(f, t(1, 0), 14);
  const titleP = F(f, t(1, 0.05), 18);
  return (
    <>
      {/* big tile row, then it shrinks into the strip */}
      {D28.map((n, i) => {
        const [bx, by] = bigPos(i);
        const pl = Math.sin(Math.min(1, Math.max(0, (f - pulse0 - i * 4) / 14)) * Math.PI);
        const sc = (n === 28 ? 1 + 0.14 * flash : 1) * (1 + 0.14 * pl);
        return (
          <Tile key={n} x={lerp(bx, 140 + i * 84, k)} y={lerp(by, 215, k)} text={String(n)} start={-100} scale={(1 - 0.55 * k) * sc} outline={n === 1 ? AMB : undefined} />
        );
      })}
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} style={{ position: 'absolute', left: bigPos(i)[0] + 70, top: bigPos(i)[1] - 36, fontSize: 52, fontWeight: 900, color: C.muted, opacity: outBig }}>+</div>
      ))}
      <div style={{ position: 'absolute', left: 1500, top: 372, fontSize: 96, fontWeight: 900, color: GRN, opacity: sum * outBig, transform: `translateY(${(1 - sum) * 16}px)`, whiteSpace: 'nowrap' }}>= 56</div>
      <Row x={960} y={560} center tex={`${tG('56')} = ${tB('2')} \\times 28`} start={t(0, 0.74)} out={t(1, 0)} size={120} />
      {q > 0.01 && (
        <div style={{ position: 'absolute', left: 1480, top: 600, width: 130, height: 130, borderRadius: 65, background: VIO, color: '#fff', fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${q * (1 - 0.0 * dbl)})`, opacity: outBig }}>?</div>
      )}
      <div style={{ position: 'absolute', left: 800, width: 760, top: 128, textAlign: 'center', fontSize: 104, fontWeight: 900, whiteSpace: 'nowrap', opacity: titleP, transform: `translateX(${(1 - titleP) * 140}px)` }}>
        Sum of <span style={{ color: GRN }}>Divisors</span>
      </div>
      {k > 0.95 && (
        <>
          {D28.slice(0, 5).map((n, i) => (
            <div key={n} style={{ position: 'absolute', left: 140 + i * 84 + 28, top: 190, fontSize: 36, fontWeight: 900, color: C.muted }}>+</div>
          ))}
          <div style={{ position: 'absolute', left: 140 + 5 * 84 + 40, top: 180, fontSize: 48, fontWeight: 900, color: GRN, whiteSpace: 'nowrap' }}>= 56</div>
        </>
      )}
    </>
  );
};

const StripStatic: React.FC<{ flash?: number }> = ({ flash = 0 }) => <Strip k={1} flash={flash} />;

// ---------------- says ----------------
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const r1 = [
    { tex: 'n = {}', show: t(1, 0.2) },
    { tex: `${tB('p')}^{${tB('a')}}`, show: t(1, 0.55), pop: true },
    { tex: `${tV('q')}^{${tV('b')}}`, show: t(1, 0.82), pop: true },
  ];
  const r2 = [
    { tex: '\\text{sum} = {}', show: t(2, 0.05) },
    { tex: `(${tA('1')}`, show: t(2, 0.2) },
    { tex: `{}+ ${tB('p')}`, show: t(2, 0.38) },
    { tex: `{}+ ${tB('p^2')}`, show: t(2, 0.55) },
    { tex: `{}+ \\cdots + ${tB('p^a')})`, show: t(2, 0.78) },
    { tex: '{}\\times{}', show: t(3, 0.04), pop: true },
    { tex: `(${tA('1')} + ${tV('q')} + \\cdots + ${tV('q^b')})`, show: t(3, 0.14) },
  ];
  return (
    <>
      <StripStatic />
      <Pl cx={960} y={330} start={t(0, 0.05)} out={t(1, 0)} size={64}>Not luck: one formula</Pl>
      <Pl cx={960} y={450} start={t(0, 0.55)} out={t(1, 0)} size={52} color={GRN}>AMC 10: again and again</Pl>
      <TokRow x={640} y={290} toks={r1} size={104} />
      <Pl cx={880} y={440} start={t(1, 0.6)} size={40} color={SLATE}>different primes</Pl>
      <TokRow x={110} y={540} toks={r2} size={62} />
      <Row x={960} y={655} center tex={`= ${tG('\\text{sum of all the divisors}')}`} start={t(3, 0.62)} size={72} />
      <Row x={960} y={755} center tex={'\\sigma(n) = \\text{sum of the divisors of } n'} start={t(3, 0.8)} size={48} color={C.muted} />
    </>
  );
};

// ---------------- check ----------------
export const Check: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, p = 0) => at(scene, i, p);
  const flash = ease(f, t(2, 0.7), 8) * (1 - ease(f, t(2, 0.7) + 20, 10));
  const SL = '#64748b';
  const tS = (s: string) => `{\\color{${SL}}${s}}`;
  return (
    <>
      <StripStatic flash={flash} />
      <Mk x={760} y={186} ok start={t(2, 0.72)} />
      <Chime at={t(2, 0.97)} />
      <FormulaSmall />
      <Row x={860} y={290} tex={`28 = 4 \\times ${tS('7')}`} start={t(0, 0.5)} size={72} />
      <Row x={860} y={390} tex={`= ${tB('2^2')} \\times ${tS('7')}`} start={t(0, 0.78)} size={72} />
      <Row x={860} y={500} tex={`${tB('\\text{2s: }')}${tA('1')} + ${tB('2 + 4')} = 7`} start={t(1, 0.12)} size={72} />
      <Row x={860} y={600} tex={`${tS('\\text{7s: }')}${tA('1')} + ${tS('7')} = 8`} start={t(1, 0.58)} size={72} />
      <Row x={860} y={720} tex={`7 \\times 8 = ${tG('56')}`} start={t(2, 0.1)} size={80} />
      <Pl cx={420} y={380} start={t(3, 0.22)} size={44} color={VIO}>p, q: different primes</Pl>
      <Pl cx={420} y={500} start={t(3, 0.62)} size={44} color={AMB}>every bracket starts at 1</Pl>
    </>
  );
};
