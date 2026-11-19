import { useCurrentFrame } from 'remotion';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Answer, Confetti } from '../../lib/ui';
import { AMB, BLU, Card, DTile, E, PINK, Q, R, VIO, lerp, pitch } from './kit';
import { CHIME, Chime, Mk, TICK, cl, tA, tB, tC, tG, tR, tM2 } from './parts';
import { Layer } from './kit';
import { TokRow } from './parts';
import { ChoiceChips, type Chip } from './ui2';
import { Tag } from './parts';

const ab = `\\overline{${tA()}${tB()}}`;
const abc = `\\overline{${tA()}${tB()}${tC()}}`;
const cba = `\\overline{${tC()}${tB()}${tA()}}`;
const dg = (t: string, c: string) => cl(c, t);

// =============================================================== Example 1
export const Ex1: SceneComponent = ({ scene }) => (
  <>
    <Q x={100} y={125} w={1720} start={at(scene, 0, 0.05)}>A two-digit number is 7 times the sum of its digits.</Q>
    <Q x={100} y={215} w={1720} start={at(scene, 1, 0.05)}>Flip its digits, and you get a number 36 less. What is the number?</Q>
    <DTile x={120} y={420} ch="?" color={VIO} box glow={0.3 + 0.3 * Math.sin(useCurrentFrame() / 6)} o={E(useCurrentFrame(), at(scene, 0, 0.5), 10)} />
    <DTile x={120 + pitch(1)} y={420} ch="?" color={AMB} box glow={0.3 + 0.3 * Math.sin(useCurrentFrame() / 6)} o={E(useCurrentFrame(), at(scene, 0, 0.5), 10)} />
  </>
);

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  const filled = f >= at(sc, 5, 0.86);
  const X = 960;
  const Y = [130, 250, 370, 490, 610];
  const l2 = at(sc, 2, 0);
  const l3 = at(sc, 3, 0);
  const l4 = at(sc, 4, 0);
  const l5 = at(sc, 5, 0);
  const l6 = at(sc, 6, 0);
  return (
    <>
      <DTile x={120} y={220} ch={filled ? '8' : '?'} color={VIO} box={!filled} glow={filled ? 0.5 : 0} />
      <DTile x={120 + pitch(1)} y={220} ch={filled ? '4' : '?'} color={AMB} box={!filled} glow={filled ? 0.5 : 0} />
      <Card x={100} y={430} start={4} size={40}>number = 7 × digit sum</Card>
      <Card x={100} y={520} start={8} size={40}>flipped number = 36 less</Card>
      <Answer x={760} y={330} value="84" start={at(sc, 5, 0.93)} chime={CHIME} />

      <R x={X} y={Y[0]} start={at(sc, 0, 0.35)} out={l2} tex={`${ab} = 10${tA()} + ${tB()}`} />
      <R x={X} y={Y[1]} start={at(sc, 0, 0.7)} out={l2} tex={`\\text{digit sum} = ${tA()} + ${tB()}`} />
      <R x={X} y={Y[2]} start={at(sc, 1, 0.3)} out={l3} tex={`10${tA()} + ${tB()} = 7(${tA()} + ${tB()}) = 7${tA()} + 7${tB()}`} size={54} />
      <R x={X} y={Y[3]} start={at(sc, 2, 0.35)} out={l3} tex={`10${tA()} - 7${tA()} + ${tB()} = 7${tA()} - 7${tA()} + 7${tB()}`} size={50} />
      <R x={X} y={Y[4]} start={at(sc, 2, 0.7)} y2={Y[0]} mv={l3} out={l5} tex={`3${tA()} + ${tB()} = 7${tB()}`} />
      <R x={X} y={Y[1]} start={at(sc, 3, 0.45)} y2={Y[0]} mv={l5} out={l6} tex={`3${tA()} = 6${tB()} \\;\\Rightarrow\\; ${tA()} = 2${tB()}`} />
      <R x={X} y={Y[2]} start={at(sc, 4, 0.3)} y2={Y[1]} mv={l5} out={l6} tex={`9(${tA()} - ${tB()}) = 36 \\;\\Rightarrow\\; ${tA()} - ${tB()} = 4`} size={56} />
      <R x={X} y={Y[2]} start={at(sc, 5, 0.25)} out={l6} tex={`${tA()} - ${tB()} = 2${tB()} - ${tB()} = ${tB()}`} />
      <R x={X} y={Y[3]} start={at(sc, 5, 0.58)} y2={Y[0]} mv={l6} tex={`${tB()} = 4,\\ ${tA()} = 8`} />
      <R x={X} y={Y[1]} start={at(sc, 6, 0.3)} tex={`8 + 4 = 12`} />
      <R x={X} y={Y[2]} start={at(sc, 6, 0.6)} tex={`7 \\times 12 = 84`} />
      <Mk x={X + 400} y={Y[2] + 12} ok start={at(sc, 6, 0.85)} />
      <R x={X} y={Y[3]} start={at(sc, 7, 0.2)} tex={`84 - 48 = 36`} />
      <Mk x={X + 450} y={Y[3] + 12} ok start={at(sc, 7, 0.75)} />
    </>
  );
};

// =============================================================== Example 2
const chips2 = (sc: Scene, st: number[]): Chip[] => ['4', '6', '7', '8', '9'].map((v, i) => ({ label: `(${'ABCDE'[i]}) ${v}`, start: st[i] }));

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const S = 0.8;
  const p = pitch(S);
  const rv = lerp(f, at(scene, 0, 0.55), at(scene, 0, 0.55) + 30);
  const sl = (i: number) => (i === 0 ? '?' : i === 1 ? '?' : '2');
  const col = [VIO, AMB, BLU];
  return (
    <>
      <Q x={100} y={110} w={1720} start={at(scene, 0, 0.05)}>Lena reverses the digits of her 3-digit number.</Q>
      <Q x={100} y={185} w={1720} start={at(scene, 1, 0.05)}>She subtracts the new number from hers and gets 594. Her ones digit is 2.</Q>
      <Q x={100} y={325} w={1720} start={at(scene, 2, 0.05)}>What is her hundreds digit?</Q>
      {[0, 1, 2].map((i) => (
        <DTile key={i} x={120 + i * p} y={440} ch={sl(i)} color={col[i]} s={S} box={i < 2} />
      ))}
      {[0, 1, 2].map((i) => {
        // reversed row: slot j shows the tile from slot 2-j
        const src = 2 - i;
        return <DTile key={`r${i}`} x={120 + src * p + (i - src) * p * rv} y={440 + 130 * rv} ch={sl(src)} color={col[src]} s={S} box={src < 2} o={rv > 0 ? 1 : 0} />;
      })}
      <div style={{ position: 'absolute', left: 560, top: 470 }}>
        <Eqf tex={`${abc} - ${cba} = 594`} start={at(scene, 1, 0.55)} />
      </div>
      <ChoiceChips x={100} y={700} items={chips2(scene, [0, 1, 2, 3, 4].map((i) => at(scene, 2, 0.45 + 0.1 * i)))} gap={26} size={46} />
    </>
  );
};
import { Tex } from '../../lib/Tex';
import { fadeUp } from '../../lib/anim';
const Eqf: React.FC<{ tex: string; start: number; size?: number }> = ({ tex, start, size = 72 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ whiteSpace: 'nowrap', ...fadeUp(f, start) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

export const Try2: SceneComponent = ({ scene }) => {
  const S = 0.8;
  const p = pitch(S);
  const col = [VIO, AMB, BLU];
  return (
    <>
      <Q x={100} y={110} w={1720} start={0}>Lena reverses the digits of her 3-digit number.</Q>
      <Q x={100} y={185} w={1720} start={0}>She subtracts the new number from hers and gets 594. Her ones digit is 2.</Q>
      <Q x={100} y={325} w={1720} start={0}>What is her hundreds digit?</Q>
      {[0, 1, 2].map((i) => (
        <DTile key={i} x={120 + i * p} y={440} ch={i < 2 ? '?' : '2'} color={col[i]} s={S} box={i < 2} />
      ))}
      {[0, 1, 2].map((i) => (
        <DTile key={`r${i}`} x={120 + i * p} y={570} ch={i === 0 ? '2' : '?'} color={col[2 - i]} s={S} box={i > 0} />
      ))}
      <div style={{ position: 'absolute', left: 560, top: 470 }}>
        <Eqf tex={`${abc} - ${cba} = 594`} start={0} />
      </div>
      <ChoiceChips x={100} y={730} items={chips2(scene, [0, 0, 0, 0, 0])} gap={26} size={46} />
      <Countdown scene={scene} seconds={5} x={1560} y={640} tick={TICK} />
    </>
  );
};

export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  const S = 0.8;
  const p = pitch(S);
  const X = 560;
  const Y = [130, 240, 350, 460, 570];
  const l3 = at(sc, 3, 0);
  const l4 = at(sc, 4, 0);
  const l6 = at(sc, 6, 0);
  const a8 = f >= at(sc, 5, 0.86);
  const b1 = f >= at(sc, 6, 0.1);
  const glow = E(f, at(sc, 1, 0.45), 8) * (1 - E(f, at(sc, 2, 0.0), 10));
  const t = (ch: string, c: string, k: number, kind: 'a' | 'b' | 'c') => ({ ch, c, k, kind });
  void t;
  const topCh = [a8 ? '8' : '?', b1 ? '1' : '?', '2'];
  const botCh = ['2', b1 ? '1' : '?', a8 ? '8' : '?'];
  const topC = [VIO, AMB, BLU];
  const botC = [BLU, AMB, VIO];
  const ent = (i: number, bot: boolean) => {
    const k = bot ? 2 - i : i;
    return { ok: k === 0 && a8 && !bot ? false : false, box: !(k === 2 || (k === 0 && a8) || (k === 1 && b1)), glow: k === 1 ? glow : 0 };
  };
  const chipSt = chips2(sc, [0, 0, 0, 0, 0]).map((c) => ({ ...c, start: 0 }));
  const ts = at(sc, 6, 0);
  void ts;
  const items: Chip[] = chipSt.map((c, i) => ({
    ...c,
    right: i === 3 ? at(sc, 5, 0.9) : undefined,
    wrong: i === 1 ? at(sc, 7, 0.3) : i === 0 ? at(sc, 7, 0.7) : i === 2 ? at(sc, 8, 0.25) : i === 4 ? at(sc, 8, 0.65) : undefined,
  }));
  const tags: Record<number, { text: string; start: number; color?: string; dy?: number }> = {
    1: { text: '6 = a − c, not the digit', start: at(sc, 7, 0.35), color: C.red, dy: 56 },
    0: { text: '6 − 2 = 4', start: at(sc, 7, 0.75), color: C.red },
    2: { text: '99 × 5 = 495', start: at(sc, 8, 0.3), color: C.red },
    4: { text: '99 × 7 = 693', start: at(sc, 8, 0.7), color: C.red },
  };
  return (
    <>
      {[0, 1, 2].map((i) => (
        <DTile key={i} x={120 + i * p} y={130} ch={topCh[i]} color={topC[i]} s={S} {...ent(i, false)} box={topCh[i] === '?'} />
      ))}
      {[0, 1, 2].map((i) => (
        <DTile key={`r${i}`} x={120 + i * p} y={260} ch={botCh[i]} color={botC[i]} s={S} box={botCh[i] === '?'} glow={i === 1 ? glow : 0} />
      ))}
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateY(${-270 * E(f, at(sc, 6, 0.15), 16)}px)` }}>
        <ChoiceChips x={100} y={700} items={items} gap={26} size={46} tags={tags} />
      </div>

      <R x={X} y={Y[0]} start={at(sc, 0, 0.3)} out={l3} tex={`${abc} = 100${tA()} + 10${tB()} + ${tC()}`} size={56} />
      <R x={X} y={Y[1]} start={at(sc, 0, 0.7)} out={l3} tex={`${cba} = 100${tC()} + 10${tB()} + ${tA()}`} size={56} />
      <TokRowAt y={Y[2]} sc={sc} out={l3} />
      <R x={X} y={Y[3]} start={at(sc, 2, 0.25)} y2={Y[0]} mv={l3} out={l6} tex={`100${tA()} - ${tA()} = 99${tA()}`} />
      <R x={X} y={Y[4]} start={at(sc, 2, 0.6)} y2={Y[1]} mv={l3} out={l6} tex={`${tC()} - 100${tC()} = -99${tC()}`} />
      <R x={X} y={Y[2]} start={at(sc, 3, 0.4)} out={l6} tex={`99${tA()} - 99${tC()} = 99(${tA()} - ${tC()}) = 594`} />
      <R x={X} y={Y[3]} start={at(sc, 4, 0.3)} out={l6} tex={`594 \\div 99 = 6 \\;\\Rightarrow\\; ${tA()} - ${tC()} = 6`} />
      <R x={X} y={Y[4]} start={at(sc, 5, 0.3)} y2={Y[0]} mv={l6} tex={`${tA()} = 2 + 6`} />
      <R x={X + 305} y={Y[4]} start={at(sc, 5, 0.62)} y2={Y[0]} mv={l6} tex={`= ${tG('8')}`} />
      <R x={X} y={Y[1]} start={at(sc, 6, 0.35)} tex={`812 - 218 = 594`} />
      <Mk x={X + 590} y={Y[1] + 12} ok start={at(sc, 6, 0.8)} />
      <Chime at={at(sc, 5, 0.92)} />
    </>
  );
};

const TokRowAt: React.FC<{ y: number; sc: Scene; out: number }> = ({ y, sc, out }) => {
  const f = useCurrentFrame();
  const s = lerp(f, at(sc, 1, 0.5), at(sc, 1, 0.5) + 12);
  const sh = (a: number) => E(f, a, 10);
  const toks = [
    { tex: `100${tA()}`, show: sh(at(sc, 1, 0.1)) },
    { tex: `+ 10${tB()}`, show: sh(at(sc, 1, 0.14)), strike: s },
    { tex: `+ ${tC()}`, show: sh(at(sc, 1, 0.18)) },
    { tex: `- 100${tC()}`, show: sh(at(sc, 1, 0.22)) },
    { tex: `- 10${tB()}`, show: sh(at(sc, 1, 0.26)), strike: s },
    { tex: `- ${tA()}`, show: sh(at(sc, 1, 0.3)) },
  ];
  return <TokRow x={560} y={y} toks={toks} size={52} out={out} />;
};
import { TokRow as _TR } from './parts';
void _TR;

// =============================================================== Example 3
export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = at(scene, 0, 0.62);
  const h = lerp(f, t0, t0 + 30);
  const x0 = 120;
  const P = pitch(1);
  const hop = 110 * Math.sin(Math.PI * h);
  const ch = (a: number) => E(f, a, 8);
  return (
    <>
      <Q x={100} y={110} w={1720} start={at(scene, 0, 0.05)}>Move the first digit of 472 to the end, and you get 724.</Q>
      <Q x={100} y={185} w={1720} start={at(scene, 1, 0.05)}>For how many 3-digit numbers does this move give a number exactly 135 larger?</Q>
      <DTile x={x0 + 2 * P * h} y={400 - hop} ch="4" z={3} />
      <DTile x={x0 + P - P * h} y={400} ch="7" />
      <DTile x={x0 + 2 * P - P * h} y={400} ch="2" />
      <ChoiceChips x={100} y={700} items={['5', '6', '7', '8', '9'].map((v, i) => ({ label: `(${'ABCDE'[i]}) ${v}`, start: at(scene, 2, 0.3 + 0.12 * i) }))} gap={26} size={46} />
      <div style={{ position: 'absolute', left: 560, top: 430, opacity: ch(t0 + 30), fontSize: 64, fontWeight: 900 }}>472 → 724</div>
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => {
  const P = pitch(1);
  return (
    <>
      <Q x={100} y={110} w={1720} start={0}>Move the first digit of 472 to the end, and you get 724.</Q>
      <Q x={100} y={185} w={1720} start={0}>For how many 3-digit numbers does this move give a number exactly 135 larger?</Q>
      {['7', '2', '4'].map((c, i) => (
        <DTile key={i} x={120 + i * P} y={400} ch={c} />
      ))}
      <div style={{ position: 'absolute', left: 560, top: 430, fontSize: 64, fontWeight: 900 }}>472 → 724</div>
      <ChoiceChips x={100} y={700} items={['5', '6', '7', '8', '9'].map((v, i) => ({ label: `(${'ABCDE'[i]}) ${v}`, start: 0 }))} gap={26} size={46} />
      <Countdown scene={scene} seconds={5} x={1560} y={640} tick={TICK} />
    </>
  );
};

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sc: Scene = scene;
  const X = 700;
  const Y = [120, 250, 355, 460, 570];
  const P = pitch(1);
  // L0: a ? ? -> a [M]
  const mer = lerp(f, at(sc, 0, 0.62), at(sc, 0, 0.62) + 22);
  const brO = E(f, at(sc, 0, 0.45), 10);
  const hopT = at(sc, 2, 0.12);
  const h = lerp(f, hopT, hopT + 30);
  const hop = 110 * Math.sin(Math.PI * h);
  const l6 = at(sc, 6, 0);
  const l9 = at(sc, 9, 0);
  const tilesO = 1 - E(f, l9, 8);
  const x0 = 120;
  const Mw = 214;
  const aX = x0 + (Mw + 14) * h;
  const MX = x0 + P - P * h;
  // second tile row from L9 on: three neutral digits that hop
  const n9 = lerp(f, at(sc, 9, 0.35), at(sc, 9, 0.35) + 30);
  const n11 = lerp(f, at(sc, 11, 0.25), at(sc, 11, 0.25) + 30);
  const hopN = (v: number) => 110 * Math.sin(Math.PI * v);
  const chipList: Chip[] = ['5', '6', '7', '8', '9'].map((v, i) => ({
    label: `(${'ABCDE'[i]}) ${v}`,
    start: 0,
    right: i === 2 ? at(sc, 8, 0.85) : undefined,
    wrong: i === 3 || i === 4 ? at(sc, 10, 0.4) : i === 1 ? at(sc, 11, 0.5) : i === 0 ? at(sc, 12, 0.3) : undefined,
  }));
  const tags = {
    3: { text: 'a = 8 ⇒ M > 99', start: at(sc, 10, 0.45), color: C.red },
    4: { text: 'a = 9 ⇒ M > 99', start: at(sc, 10, 0.55), color: C.red, dy: 56 },
    1: { text: 'the zero is fine', start: at(sc, 11, 0.6), color: C.red },
    0: { text: 'too few', start: at(sc, 12, 0.35), color: C.red, dy: 56 },
  };
  const tile3 = (chs: string[], v: number, y: number, o: number) => {
    // first digit hops to the end
    const xs = [x0 + 2 * P * v, x0 + P - P * v, x0 + 2 * P - P * v];
    return chs.map((c, i) => <DTile key={i} x={xs[i]} y={y - (i === 0 ? hopN(v) : 0)} ch={c} o={o} z={i === 0 ? 3 : 1} />);
  };
  return (
    <>
      {/* a, ?, ? -> a, M */}
      <div style={{ opacity: tilesO }}>
        {h === 0 ? (
          <>
            <DTile x={x0} y={420} ch="a" color={VIO} />
            <DTile x={x0 + P} y={420} ch="?" box o={1 - mer} />
            <DTile x={x0 + 2 * P} y={420} ch="?" box o={1 - mer} />
            <DTile x={x0 + P} y={420} ch="M" color={PINK} w={Mw} o={mer} />
          </>
        ) : (
          <>
            <DTile x={aX} y={420 - hop} ch="a" color={VIO} z={3} />
            <DTile x={MX} y={420} ch="M" color={PINK} w={Mw} />
          </>
        )}
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
          <path d={`M ${x0 + P + 4} 560 Q ${x0 + P + 4} 585 ${x0 + P + 30} 585 L ${x0 + P + Mw - 30} 585 Q ${x0 + P + Mw - 4} 585 ${x0 + P + Mw - 4} 560`} fill="none" stroke={PINK} strokeWidth={6} strokeLinecap="round" opacity={brO * (1 - mer)} />
        </svg>
        <Lab x={h === 0 ? x0 + 50 : aX + 50} y={565} text={h === 0 ? '× 100' : '× 1'} o={E(f, at(sc, 1, 0.55), 8)} />
        <Lab x={(h === 0 ? x0 + P : MX) + Mw / 2} y={565} text={h === 0 ? '× 1' : '× 10'} o={E(f, at(sc, 1, 0.65), 8)} />
      </div>
      {/* L9: 126 -> 261 ; L11: 570 -> 705 */}
      {f < at(sc, 11, 0) ? tile3(['1', '2', '6'], n9, 420, E(f, at(sc, 9, 0.05), 8)) : tile3(['5', '7', '0'], n11, 420, E(f, at(sc, 11, 0.05), 8))}

      <R x={X} y={Y[0]} start={at(sc, 1, 0.3)} out={l6} tex={`\\overline{${tA()}${tM2()}} = 100${tA()} + ${tM2()}`} />
      <R x={X} y={Y[1]} start={at(sc, 2, 0.6)} out={l6} tex={`\\text{new} = 10${tM2()} + ${tA()}`} />
      <R x={X} y={Y[2]} start={at(sc, 3, 0.45)} out={l6} tex={`10${tM2()} + ${tA()} = 100${tA()} + ${tM2()} + 135`} size={54} />
      <R x={X} y={Y[3]} start={at(sc, 4, 0.5)} out={l6} tex={`9${tM2()} = 99${tA()} + 135`} />
      <R x={X} y={Y[4]} start={at(sc, 5, 0.45)} out={l9} y2={Y[0]} mv={l6} framed tex={`${tM2()} = 11${tA()} + 15`} />
      <R x={X} y={Y[1]} start={at(sc, 6, 0.1)} out={l9} tex={`${tM2()} \\le 99`} />
      <R x={X} y={Y[2]} start={at(sc, 6, 0.55)} out={l9} tex={`${tA()} = 7:\\ 11 \\cdot 7 + 15 = 92`} />
      <Mk x={X + 790} y={Y[2] + 12} ok start={at(sc, 6, 0.95)} out={l9} />
      <R x={X} y={Y[3]} start={at(sc, 7, 0.35)} out={l9} color={C.red} tex={`${tA('a')} = 8:\\ 11 \\cdot 8 + 15 = 103`} />
      <Mk x={X + 830} y={Y[3] + 12} ok={false} start={at(sc, 7, 0.55)} out={l9} />
      <R x={X} y={Y[4]} start={at(sc, 7, 0.75)} out={l9} tex={`${tA()} = 1, 2, \\dots, 7`} />
      <Tag x={X + 640} y={Y[4] + 10} start={at(sc, 7, 0.8)} out={l9} color={C.muted} size={40}>first digit ≥ 1</Tag>
      <Answer x={1740} y={330} value="7" start={at(sc, 8, 0.8)} chime={CHIME} />
      <Confetti x={1740} y={330} start={at(sc, 8, 0.8)} seed={11} />
      <div style={{ position: 'absolute', left: 1600, top: 470, width: 280, textAlign: 'center', fontSize: 52, fontWeight: 900, color: C.green, opacity: E(f, at(sc, 8, 0.85), 8) * (1 - E(f, l9, 8)) }}>numbers</div>
      <R x={X} y={Y[0]} start={at(sc, 9, 0.6)} tex={`261 - 126 = 135`} />
      <Mk x={X + 560} y={Y[0] + 12} ok start={at(sc, 9, 0.85)} out={at(sc, 11, 0)} />
      <R x={X} y={Y[1]} start={at(sc, 11, 0.7)} tex={`705 - 570 = 135`} />
      <Mk x={X + 560} y={Y[1] + 12} ok start={at(sc, 11, 0.85)} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `translateY(${-130 * E(f, l9, 16)}px)` }}>
        <ChoiceChips x={100} y={700} items={chipList} gap={26} size={46} tags={tags} />
      </div>
    </>
  );
};

const Lab: React.FC<{ x: number; y: number; text: string; o: number }> = ({ x, y, text, o }) => (
  <div style={{ position: 'absolute', left: x - 80, top: y, width: 160, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.muted, opacity: o }}>{text}</div>
);
void Layer;
void tR;
