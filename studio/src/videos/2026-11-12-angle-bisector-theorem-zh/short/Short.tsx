import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import type { Pt } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { FA, FB, FC, FD, FH, FP, FQ, FigF, Glow, RtMark, flipPx, lerpP, mid, pul } from '../figs';
import { BLU, Chime, GRN, GREY, Lbl, SLT, SLUG, Seg, VIO, a2, v1, view } from '../parts';
import { E1Fig } from '../s2';

export { SLUG };

// Formula short: hook (Figure F + the formula card) -> proof (heights, the fold) -> use (Example 1 only) -> reveal (= frame 0).
// Numbers: 3, 5, 6, 10 (Example 1, verify.py). No Example 2/3 answers.

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const CARD = `\\dfrac{${v1('BD')}}{${a2('DC')}} = \\dfrac{${v1('AB')}}{${a2('AC')}}`;
const m = view(90, 1282, 115);
const pA = m(FA);
const pB = m(FB);
const pC = m(FC);
const pD = m(FD);
const pH = m(FH);
const pP = m(FP);
const pQ = m(FQ);

const Header: React.FC<{ card?: boolean }> = ({ card = true }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 262, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    {card && (
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 395, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={CARD} size={62} />
      </div>
    )}
  </>
);

const Fig0: React.FC<{ pulseArcs?: number }> = () => (
  <Stage>
    <FigF m={m} c={{ ab: 1, bd: 1, ac: 1, dc: 1 }} />
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 1000px">
      <Fig0 />
    </PushIn>
  </>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, at(scene, i, t), d);
  // line 0: both halves share the height
  const t1 = g(0, 0.1, 12);
  const t2 = g(0, 0.2, 12);
  const hP = g(0, 0.3, 18);
  const hOut = 1 - g(1, 0.0, 10);
  const hTop = lerpP(pA, pH, hP);
  // line 1: drops + fold
  const dp = g(1, 0.02, 12);
  const dq = g(1, 0.1, 12);
  const marks = g(1, 0.2, 8);
  const fold = g(1, 0.3, 10);
  const foldT = F(f, at(scene, 1, 0.4), 40) - F(f, at(scene, 1, 0.82), 26);
  const flapOn = foldT > 0.003;
  const flash = pul(f, at(scene, 1, 0.64), at(scene, 1, 0.8));
  const landed = F(f, at(scene, 1, 0.4) + 36, 6) * (1 - F(f, at(scene, 1, 0.82), 6));
  const fl = (p: Pt) => flipPx(p, pA, pD, foldT);
  const flap = [pA, pB, pD].map(fl);
  const dpEnd = fl(pP);
  const bp = fl(pB);
  // line 2: the drops are heights
  const lab = g(2, 0.1, 8);
  const pbAB = pul(f, at(scene, 2, 0.35), at(scene, 2, 0.55));
  const pbAC = pul(f, at(scene, 2, 0.55), at(scene, 2, 0.8));
  // line 3: merge into the card
  const rowsOut = 1 - g(3, 0.12, 10);
  const card = pop(f, at(scene, 3, 0.35));
  const zoom = 1 + 0.3 * F(f, at(scene, 3, 0.42), 14);
  const row = (y: number, tex: string, s: number, glow = 0, out = 1e9) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10) * rowsOut * (1 - F(f, out, 8)) }}>
      <div style={{ borderRadius: 24, padding: '0 24px', boxShadow: glow > 0 ? `0 0 0 6px rgba(12,194,129,${0.6 * glow})` : undefined }}>
        <Tex tex={tex} size={54} />
      </div>
    </div>
  );
  const lhsGlow = pul(f, at(scene, 3, 0.02), at(scene, 3, 0.3));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={at(scene, 0, 0.1)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 0, 0.3)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 1, 0.4)} src={SFX.whoosh} volume={0.3} />
      <Sfx at={at(scene, 1, 0.82)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 2, 0.3)} src={SFX.click} volume={0.25} />
      <Sfx at={at(scene, 3, 0.35)} src={SFX.whoosh} volume={0.25} />
      <Chime at={at(scene, 3, 0.95)} />
      <Header card={false} />
      <Stage>
        <FigF m={m} c={{ ab: 1, bd: 1, ac: 1, dc: 1 }} fold={fold} tint={[flapOn ? 0 : t1 * (1 + 0.8 * pbAB), t2 * (1 + 0.8 * pbAC)]} />
        <g opacity={hP > 0 ? hOut : 0}>
          <line x1={pA[0]} y1={pA[1]} x2={hTop[0]} y2={hTop[1]} stroke={BLU} strokeWidth={7} strokeDasharray="14 10" strokeLinecap="round" />
          <RtMark at={pH} toward={pA} along={pC} o={g(0, 0.5, 8)} s={24} />
          <Lbl p={[pH[0] + 38, mid(pA, pH)[1]]} text="h" color={BLU} size={64} o={g(0, 0.5, 8)} />
        </g>
        {!flapOn && <Seg a={pD} b={lerpP(pD, pP, dp)} color={SLT} w={7} dash="12 9" o={dp > 0 ? 1 : 0} />}
        <Seg a={pD} b={lerpP(pD, pQ, dq)} color={SLT} w={7} dash="12 9" o={dq > 0 ? 1 : 0} />
        {flash > 0 && <Seg a={pD} b={pQ} color={C.green} w={16} o={0.55 * flash} />}
        {!flapOn && <RtMark at={pP} toward={pD} along={pA} o={marks} s={22} />}
        <RtMark at={pQ} toward={pD} along={pA} o={marks} s={22} />
        {foldT > 0.003 && <polygon points={[pA, pB, pD].map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={0.07} stroke={GREY} strokeWidth={4} strokeDasharray="10 8" />}
        {flapOn && (
          <g>
            <polygon points={flap.map((p) => p.join(',')).join(' ')} fill={VIO} fillOpacity={0.26} stroke={VIO} strokeWidth={9} strokeLinejoin="round" />
            <line x1={pD[0]} y1={pD[1]} x2={dpEnd[0]} y2={dpEnd[1]} stroke={SLT} strokeWidth={9} strokeLinecap="round" />
            <circle cx={bp[0]} cy={bp[1]} r={12} fill={VIO} opacity={landed} />
          </g>
        )}
        <Glow p={pD} color={GRN} o={pul(f, at(scene, 1, 0.55), at(scene, 1, 0.75))} r={50} />
        {!flapOn && <Lbl p={[mid(pD, pP)[0] - 8, mid(pD, pP)[1] - 40]} text="d" color={SLT} size={62} o={lab * g(2, 0.0, 6)} />}
        {!flapOn && <Lbl p={[mid(pD, pQ)[0] + 44, mid(pD, pQ)[1] + 26]} text="d" color={SLT} size={62} o={lab * g(2, 0.0, 6)} />}
      </Stage>
      {row(372, `\\dfrac{${v1('BD')}}{${a2('DC')}} = \\dfrac{[ABD]}{[ADC]}`, at(scene, 0, 0.7), lhsGlow, at(scene, 2, 0.35))}
      {row(372, `\\dfrac{${v1('BD')}}{${a2('DC')}} = \\dfrac{[ABD]}{[ADC]} = \\dfrac{${v1('AB')}}{${a2('AC')}}`, at(scene, 2, 0.35), lhsGlow)}
      {card > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 395, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: C.card, border: `8px solid ${GRN}`, borderRadius: 40, padding: '10px 50px', boxShadow: '0 16px 60px rgba(12,194,129,0.35)', transform: `scale(${card * zoom})`, transformOrigin: '50% 50%', opacity: Math.min(1, card * 2) }}>
            <Tex tex={CARD} size={62} />
          </div>
        </div>
      )}
    </>
  );
};

// ---- use: Example 1 only ----
const U = view(120, 1190, 95);

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (t: number, d = 8) => F(f, at(scene, 0, t), d);
  const hit = at(scene, 0, 0.93);
  const chip = pop(f, hit);
  const lA = U([0, 6]);
  const lC = U([8, 0]);
  const mAC = mid(lA, lC);
  const row = (y: number, tex: string, s: number) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10) }}>
      <Tex tex={tex} size={66} />
    </div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 0, 0.99)} />
      <Header card={false} />
      <Stage>
        <E1Fig m={U} c={{ ab: g(0.42), bd: g(0.1), ac: 0, dc: g(0.25) }} n3={g(0.1)} n5={g(0.25)} n6={g(0.42)} q={chip > 0.05 ? 0 : g(0.5)} acText="?" pulse={{}} />
      </Stage>
      {row(375, `${v1('6')} = 2 \\times ${v1('3')}`, at(scene, 0, 0.55))}
      {row(455, `${a2('AC')} = 2 \\times ${a2('5')} = {\\color{${f >= hit ? '#21c45d' : 'transparent'}}10}`, at(scene, 0, 0.75))}
      {chip > 0 && (
        <div style={{ position: 'absolute', left: mAC[0] + 90, top: mAC[1] - 190, transform: `scale(${chip})`, opacity: Math.min(1, chip * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 44, padding: '4px 44px', fontSize: 110, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>10</div>
        </div>
      )}
      <Confetti x={mAC[0] + 170} y={mAC[1] - 120} start={hit + 4} seed={21} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Fig0 />
      <div style={{ opacity: 1 - F(f, scene.frames - 22, 12) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void [FB, FC, VIO];
