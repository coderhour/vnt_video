import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { along, beside, DKG, Dot, Flag, Flip, gm, Gym, lerp, type P, Ov, Poly, PUR, pulse, RED, Ruby, Seg, sF, sMF, sMR, sO, span, sR, sU, sV, T, Tick, trial, YOU } from './kit';
import { Chime, EqRow, Mk, Say, Snap, wf } from './parts';

// ================================================================= EXAMPLE 1
const CO: P = [sMR[0], sMF[1]]; // the right angle under mirror Ruby
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const w = (i: number, s: string, skip = 0, off = 0, nth = 0) => wf(scene, i, s, skip, off, nth);
  const [tl, tb] = [w(1, 'left wall'), w(1, 'bottom wall')];
  const sweep = w(3, 'two lines');
  const [r1, r2] = [w(4, 'flip'), w(5, 'flip')];
  const snap = w(6, 'straight');
  const s = ease(f, snap, 10);
  const fold = w(9, 'fold');
  const fo = ease(f, fold, 34);
  const back = f >= fold + 34;
  const [u, v] = trial(f);
  const [tu, tv] = [lerp(gm(u), sU, s), lerp(gm(v), sV, s)];
  const dims = 1 - ease(f, r1 - 6, 8);
  const [e1, e2] = [w(4, 'every'), w(5, 'the same')];
  const slideL: P = gm([0, 3.6 + 2.6 * Math.sin((f - e1) / 17)]);
  const slideB: P = gm([8 + 4 * Math.sin((f - e2) / 11), 0]);
  const wob = ease(f, w(6, 'her'), 10);
  const out = wob * (1 - ease(f, fold, 6));
  const run = 0.94 * ease(f, w(9, 'can really'), 40); // stops just before the flag, so her face stays free
  const tw = w(10, 'twenty');
  const cor = w(10, 'touching');
  const c2 = ease(f, cor, 10);
  const legs = 1 - ease(f, fold - 8, 8);
  const img1 = ease(f, r1, 25) * (1 - ease(f, fold + 26, 10));
  const img2 = ease(f, r2, 25) * (1 - ease(f, fold + 26, 10));
  const glowL = Math.max(pulse(f, tl, 40), pulse(f, sweep, 40), pulse(f, w(9, 'left wall'), 30));
  const glowB = Math.max(pulse(f, tb, 40), pulse(f, sweep + 14, 40), pulse(f, w(9, 'bottom wall'), 30));
  const X = 1180;
  return (
    <>
      <Ov>
        <Gym l={glowL} b={glowB} ext={ease(f, sweep, 12) * (1 - ease(f, fold + 26, 10))} />
        {/* the gym from the text */}
        <g opacity={dims}>
          <Seg a={[460, sR[1]]} b={sR} p={ease(f, w(0, 'four'), 14)} c={C.muted} dash w={4} />
          <T x={542} y={212} s={52} o={ease(f, w(0, 'four'), 8)}>4 m</T>
          <Seg a={sR} b={[sR[0], 510]} p={ease(f, w(0, 'six'), 14)} c={C.muted} dash w={4} />
          <T x={700} y={400} s={52} o={ease(f, w(0, 'six'), 8)}>6 m</T>
          <Seg a={[646, 146]} b={[460, 146]} p={ease(f, w(2, 'twelve'), 16)} c={C.muted} w={4} /><Seg a={[802, 146]} b={[sF[0], 146]} p={ease(f, w(2, 'twelve'), 16)} c={C.muted} w={4} />
          <T x={724} y={146} s={52} o={ease(f, w(2, 'twelve'), 8)}>12 m</T>
          <Seg a={sF} b={[sF[0], 510]} p={ease(f, w(2, 'six'), 14)} c={C.muted} dash w={4} />
          <T x={930} y={446} s={52} o={ease(f, w(2, 'six'), 8)}>6 m</T>
          <T x={398} y={340} s={54} c={PUR} o={ease(f, tl, 8)}>1st</T>
          <T x={780} y={560} s={54} c={PUR} o={ease(f, tb, 8)}>2nd</T>
          <Poly pts={[sR, gm(u), gm(v), sF]} c={C.muted} w={7} o={ease(f, w(2, "what's"), 10)} />
        </g>
        {/* equal distances to a wall spot */}
        <g opacity={span(f, e1, r2 - 6)}>
          <Seg a={slideL} b={sR} c={C.ink} /><Seg a={slideL} b={sMR} c={PUR} dash />
          <Tick a={slideL} b={sR} /><Tick a={slideL} b={sMR} /><Dot p={slideL} c={PUR} r={14} />
        </g>
        <g opacity={span(f, e2, L(6) - 2)}>
          <Seg a={slideB} b={sF} c={C.ink} /><Seg a={slideB} b={sMF} c={PUR} dash />
          <Tick a={slideB} b={sF} n={3} /><Tick a={slideB} b={sMF} n={3} /><Dot p={slideB} c={PUR} r={14} />
        </g>
        {/* the run (ink), and the same length outside (purple); at "straight" both snap */}
        <Poly pts={[sR, tu, tv, sF]} c={C.muted} w={6} o={wob * (1 - s)} />
        <Poly pts={[sMR, tu, tv, sMF]} c={s > 0.5 ? YOU : PUR} w={s > 0.5 ? 10 : 7} dash={s <= 0.5} o={out} />
        {/* the right triangle */}
        <g opacity={legs}>
          <Seg a={CO} b={[sMF[0], CO[1]]} p={ease(f, w(7, 'across'), 18)} c={C.ink} />
          <Seg a={sMR} b={CO} p={ease(f, w(7, 'down'), 18)} c={C.ink} />
          <T x={700} y={816} s={56} o={ease(f, w(7, 'sixteen'), 8)}>16</T>
          <T x={232} y={600} s={56} o={ease(f, w(7, 'twelve', 0, 0, 1), 8)}>12</T>
          <path d={`M ${CO[0]} ${CO[1] - 28} h 28 v 28`} fill="none" stroke={C.ink} strokeWidth={5} opacity={ease(f, w(7, 'down') + 14, 8)} />
          <T at={beside(sU, sV, 0.5, 62)} s={60} c={DKG} o={ease(f, w(8, 'twenty meters'), 8)}>20</T>
        </g>
        {/* fold back: the outer parts turn over the walls onto the real run */}
        {f >= fold && (
          <g opacity={1 - 0.75 * c2}>
            <Flip at={460} p={fo}><Poly pts={[sMR, sU]} c={YOU} w={10} /></Flip>
            <Poly pts={[sU, sV]} c={YOU} w={10} />
            <Flip at={510} p={fo} axis="y"><Poly pts={[sV, sMF]} c={YOU} w={10} /></Flip>
          </g>
        )}
        <Poly pts={[sR, sO, sF]} c={C.muted} w={8} o={c2} />
        <Dot p={sU} c={PUR} o={ease(f, w(9, 'left wall'), 8)} ring={pulse(f, w(9, 'left wall'), 30)} />
        <Dot p={sV} c={PUR} o={ease(f, w(9, 'bottom wall'), 8)} ring={pulse(f, w(9, 'bottom wall'), 30)} />
        <Dot p={sO} c={RED} o={c2} ring={pulse(f, cor, 30)} r={14} />
        <g opacity={(back ? 1 : 0) * (1 - c2)}>
          <T at={[592, 338]} s={56} c={DKG} o={ease(f, w(10, 'five'), 8)}>5</T>
          <T at={[592, 424]} s={56} c={DKG} o={ease(f, w(10, 'five', 0, 0, 1), 8)}>5</T>
          <T at={beside(sV, sF, 0.5, -48)} s={56} c={DKG} o={ease(f, w(10, 'ten'), 8)}>10</T>
        </g>
        {/* mirror images (computed in kit.tsx) and the originals */}
        {img1 > 0 && <g opacity={img1}><Flip at={460} p={ease(f, r1, 25)}><Ruby p={sR} ghost /></Flip></g>}
        {img2 > 0 && <g opacity={img2}><Flip at={510} p={ease(f, r2, 25)} axis="y"><Flag p={sF} ghost /></Flip></g>}
        <Ruby p={f < L(10) ? along([sR, sU, sV, sF], run) : sR} o={ease(f, w(0, 'ruby'), 10) * (f < L(10) ? 1 - ease(f, L(10) - 8, 8) : ease(f, L(10), 8))} />
        <Flag p={sF} o={ease(f, w(1, 'a flag'), 8)} />
      </Ov>
      <Say x={X} y={170} w={680} start={0} out={L(1) - 2} size={64} weight={900}>A run in the gym</Say>
      <Say x={X} y={170} w={680} start={tl} out={L(3)} size={60} weight={900}><span style={{ color: PUR }}>1.</span> left wall</Say>
      <Say x={X} y={250} w={680} start={tb} out={L(3)} size={60} weight={900}><span style={{ color: PUR }}>2.</span> bottom wall</Say>
      <Say x={X} y={330} w={680} start={w(1, 'a flag')} out={L(3)} size={60} weight={900}><span style={{ color: PUR }}>3.</span> flag</Say>
      <Say x={X} y={450} w={680} start={w(2, 'shortest')} out={L(3)} size={72} weight={900} color={DKG}>Shortest run?</Say>
      <Say x={X} y={170} w={690} start={w(3, 'a shortest')} out={L(6)} size={60} weight={900}>Signal: path touches<br />a line</Say>
      <Say x={X} y={350} w={690} start={w(3, 'two lines')} out={L(6)} size={64} weight={900} color={PUR}>2 lines<span style={{ opacity: ease(f, w(3, 'flip'), 8) }}> → 2 flips</span></Say>
      <Say x={X} y={470} w={690} start={w(4, 'just as far')} out={L(6)} size={56} weight={900}>wall spot: same distance<br />to Ruby and mirror Ruby</Say>
      <Say x={X} y={640} w={690} start={w(5, 'same rule')} out={L(6)} size={56} weight={900}>… and to both flags</Say>
      <Say x={X} y={200} w={690} start={w(6, 'as long')} out={L(7)} size={60} weight={900}>her run = <span style={{ color: PUR }}>mirror run</span></Say>
      <Say x={X} y={310} w={690} start={snap} out={L(7)} size={72} weight={900} color={DKG}>shortest = straight!</Say>
      <EqRow x={X} y={170} size={68} plain ps={['4', '+12', '=16']} ts={[w(7, 'four'), w(7, 'plus twelve'), w(7, 'sixteen')]} out={fold} />
      <EqRow x={X} y={270} size={68} plain ps={['6', '+6', '=12']} ts={[w(7, 'six plus'), w(7, 'plus six'), w(7, 'is twelve', 1)]} out={fold} />
      <EqRow x={X} y={400} size={68} plain ps={['16^2', '+12^2', '=400']} ts={[w(8, 'sixteen'), w(8, 'plus'), w(8, 'four hundred')]} out={fold} />
      <EqRow x={X} y={500} size={68} plain ps={['400', '=20^2']} ts={[w(8, "that's"), w(8, 'twenty squared')]} out={fold} />
      <Say x={X} y={620} w={600} start={w(8, 'twenty meters')} size={100} weight={900} color={DKG} out={fold}>20 m</Say>
      <Chime at={w(8, 'twenty meters') + 2} />
      <Snap at={fold + 32} />
      <Say x={X} y={170} w={690} start={fold + 9} out={L(10) - 2} size={68} weight={900}>Fold it back</Say>
      <Say x={X} y={290} w={690} start={w(9, 'left wall')} out={L(10) - 2} size={60} weight={900}><span style={{ color: PUR }}>1.</span> left wall</Say>
      <Say x={X} y={370} w={690} start={w(9, 'bottom wall')} out={L(10) - 2} size={60} weight={900}><span style={{ color: PUR }}>2.</span> bottom wall</Say>
      <Say x={X} y={490} w={690} start={w(9, 'can really')} out={L(10) - 2} size={64} weight={900} color={DKG}>a real run!</Say>
      <EqRow x={X} y={190} size={76} ps={['5', '+5', '+10', '=20']} ts={[w(10, 'five'), w(10, 'plus five'), w(10, 'plus ten'), tw]} />
      <Say x={X} y={360} w={690} start={cor} size={64} weight={900}>through the corner:</Say>
      <Say x={X} y={450} w={500} start={w(10, 'about twenty')} size={84} weight={900} color={C.muted}>≈ 20.6 m</Say>
      <Mk x={X + 380} y={462} ok={false} start={w(10, 'longer')} size={76} />
      <Say x={X} y={570} w={500} start={w(10, 'longer')} size={64} weight={900} color={RED}>longer</Say>
    </>
  );
};
