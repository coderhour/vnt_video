import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage, type Pt } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { Bracket, CutLines, Disc, Ln, Rim, Slices, Strip48, pzGeom, type PzCfg } from '../figs';
import { Chime, DISC, GRN, SLATE, SLUG, TexAt, VIO, pulse, tAa, tCc, tr } from '../parts';

export { SLUG };

// Formula short, ~35 s: hook (the 16-slice circle + A = pi r^2) -> proof (pizza slices -> rectangle) -> use (Example 1: 36pi -> r = 6 -> 12pi) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 16 slices, 36pi, r = 6, 12pi).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const FORM = `${tAa('A')} = \\pi ${tr('r')}^2`;
const HG: PzCfg = { r: 300, cx: 540, cy: 880, x0: 0, base: 0 };
const PG: PzCfg = { r: 240, cx: 540, cy: 560, x0: 124, base: 1230 };
const Pc = pzGeom(PG).c;

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · Core Formula</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={FORM} size={96} />
    </div>
  </>
);

const Fig0: React.FC = () => (
  <Stage>
    <Slices g={HG} />
  </Stage>
);

/** The trap first: "A = 2πr?" (that's the rim) from frame 0, the rim draws itself, NOPE, then A = πr² (the reveal's header). */
const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nope = at(scene, 0, 0.88);
  const sw = F(f, nope - 2, 8);
  const st = pop(f, nope);
  const rim = F(f, 2, Math.max(10, nope - 8));
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · Core Formula</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, whiteSpace: 'nowrap', opacity: 1 - sw }}>
        <Tex tex={`${tAa('A')} = 2\\pi ${tr('r')}`} size={110} />
        <span style={{ fontSize: 110, fontWeight: 900, color: C.red }}>?</span>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: sw }}>
        <Tex tex={FORM} size={96} />
      </div>
      <PushIn frames={scene.frames} origin="540px 880px">
        <Stage>
          <Slices g={HG} />
          <Rim c={[HG.cx, HG.cy]} r={HG.r + 12} color={C.red} w={14} p={rim} o={1 - sw} />
        </Stage>
      </PushIn>
      {st > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 760, display: 'flex', justifyContent: 'center', transform: `rotate(-8deg) scale(${0.4 + 0.6 * st})`, opacity: Math.min(1, st * 1.6) }}>
          <div style={{ border: `14px solid ${C.red}`, color: C.red, borderRadius: 28, padding: '0 40px', fontSize: 170, fontWeight: 900, background: 'rgba(255,255,255,0.9)', letterSpacing: 6 }}>NOPE</div>
        </div>
      )}
      <Sfx at={nope} src={SFX.buzz} volume={0.35} />
    </>
  );
};

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sliced = f >= at(scene, 0, 0.3);
  const cut = F(f, at(scene, 0, 0.02), 36);
  const e = F(f, at(scene, 0, 0.3), 16);
  const glowT = pulse(f, at(scene, 0, 0.5), at(scene, 0, 0.74));
  const glowB = pulse(f, at(scene, 0, 0.76), at(scene, 0, 0.98));
  const l1 = scene.lines[1].frames;
  const stepT = Math.min(5, (l1 * 0.45 - 18) / 7);
  const startT = (m: number) => at(scene, 1, 0.02) + m * stepT;
  const startB = (m: number) => at(scene, 1, 0.5) + m * stepT;
  const prog = (k: number) => (k < 8 ? F(f, startT(7 - k), 18) : F(f, startB(k - 8), 18));
  const hot = (k: number) => {
    const s0 = k < 8 ? startT(7 - k) : startB(k - 8);
    return pulse(f, s0 + 2, s0 + 18);
  };
  const lab = F(f, at(scene, 1, 0.9), 10);
  const cross = F(f, at(scene, 2, 0.05), 12);
  const morph = F(f, at(scene, 2, 0.3), 50);
  const ghost = 0.55 * (F(f, at(scene, 1, 0.05), 10) - F(f, at(scene, 2, 0.0), 10));
  const rectC: Pt = [124 + (Math.PI * 240) / 2, 1110];
  const zoom = 1 + 0.12 * (F(f, at(scene, 3, 0.05), 14) - F(f, at(scene, 3, 0.75), 14));
  const lb = F(f, at(scene, 2, 0.5), 10);
  const l3 = at(scene, 3, 0.0);
  const pulseR = pulse(f, at(scene, 3, 0.55), at(scene, 3, 0.9));
  const row = (y: number, tex: string, s: number, size = 84) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
  const topLabelO = Math.max(0, F(f, at(scene, 0, 0.55), 10) * (1 - F(f, at(scene, 1, 0.0), 8)));
  const botLabelO = Math.max(0, F(f, at(scene, 0, 0.8), 10) * (1 - F(f, at(scene, 1, 0.0), 8)));
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[0, 3, 5].map((m) => <Sfx key={`t${m}`} at={startT(m)} src={SFX.click} volume={0.25} />)}
      {[0, 3, 5].map((m) => <Sfx key={`b${m}`} at={startB(m)} src={SFX.click} volume={0.25} />)}
      <Sfx at={at(scene, 2, 0.3)} src={SFX.whoosh} volume={0.25} />
      <Sfx at={at(scene, 3, 0.05)} src={SFX.whoosh} volume={0.2} />
      <Chime at={at(scene, 3, 0.96)} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `${rectC[0]}px ${rectC[1]}px` }}>
        <Stage>
          {!sliced && <Disc c={[PG.cx, PG.cy]} r={PG.r} fill={DISC} />}
          {!sliced && <CutLines g={PG} p={cut} />}
          {ghost > 0 && <Disc c={[PG.cx, PG.cy]} r={PG.r} stroke={C.muted} dash="10 10" o={ghost} />}
          {sliced && <Slices g={PG} top={`rgba(60,131,246,${0.22 + 0.18 * e})`} bot={`rgba(60,131,246,${0.22 - 0.04 * e})`} crust={e} glowTop={glowT} glowBot={glowB} prog={prog} hot={hot} o={1 - cross} />}
          {cross > 0 && <Strip48 r={240} x0={PG.x0} base={PG.base} m={morph} o={cross} />}
          <Bracket x0={PG.x0} x1={PG.x0 + 8 * Pc} y={965} dir={-1} color={GRN} o={lab * (1 - cross)} />
          <Bracket x0={PG.x0} x1={PG.x0 + Math.PI * 240} y={965} dir={-1} color={GRN} o={cross * lab} />
          <Bracket x0={PG.x0 + Pc / 2} x1={PG.x0 + 8.5 * Pc} y={1262} dir={1} color={GRN} o={lab * (1 - cross)} />
          <Ln a={[PG.x0 + Pc / 2, 1230]} b={[PG.x0, 994.6]} color={VIO} w={9} o={lab * (1 - cross)} />
          <Ln a={[PG.x0, 1230]} b={[PG.x0, 990]} color={VIO} w={9} o={cross * morph} />
          {l3 > 0 && <rect x={PG.x0 - 6} y={984} width={Math.PI * 240 + 12} height={252} rx={10} fill="none" stroke={GRN} strokeWidth={7 * pulseR} opacity={pulseR} />}
        </Stage>
        <TexAt p={[PG.cx, 285]} tex="\pi r" size={76} color={GRN} o={topLabelO} />
        <TexAt p={[PG.cx, 862]} tex="\pi r" size={76} color={GRN} o={botLabelO} />
        <TexAt p={[PG.x0 + 4 * Pc, 915]} tex="\pi r" size={72} color={GRN} o={lab * 1} />
        <TexAt p={[PG.x0 + 4.5 * Pc, 1305]} tex="\pi r" size={72} color={GRN} o={lab * (1 - cross)} />
        <TexAt p={[PG.x0 - 44, 1110]} tex={tr('r')} size={72} o={lab} />
      </div>
      {row(330, `${tAa('A')} = \\text{base} \\times \\text{height}`, l3 + 4, 72)}
      {row(430, `= \\pi ${tr('r')} \\times ${tr('r')} = \\pi ${tr('r')}^2`, at(scene, 3, 0.42), 84)}
    </>
  );
};

// ---- use: Example 1 ----
const UC: Pt = [540, 940];
const UR = 190;

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = at(scene, 1, 0.86);
  const rad = F(f, at(scene, 0, 0.78), 14);
  const lab = pop(f, hit);
  const row = (y: number, tex: string, s: number, size = 80) => (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, s, 10) }}>
      <Tex tex={tex} size={size} />
    </div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      {row(262, `\\pi ${tr('r')}^2 = 36\\pi`, at(scene, 0, 0.12))}
      {row(362, `${tr('r')}^2 = 36`, at(scene, 0, 0.42))}
      {row(462, `${tr('r')} = 6`, at(scene, 0, 0.72))}
      {row(580, `${tCc('C')} = 2\\pi \\cdot 6`, at(scene, 1, 0.3))}
      <Stage>
        <circle cx={UC[0]} cy={UC[1]} r={UR} fill={DISC} stroke={SLATE} strokeWidth={2} />
        <circle cx={UC[0]} cy={UC[1]} r={UR} fill="none" stroke={GRN} strokeWidth={6 + 10 * pulse(f, at(scene, 1, 0.3), at(scene, 1, 0.8))} />
        <Ln a={UC} b={[UC[0] + UR, UC[1]]} color={VIO} w={7} p={rad} />
        <circle cx={UC[0]} cy={UC[1]} r={9} fill={C.ink} />
      </Stage>
      <TexAt p={[UC[0], UC[1] - 70]} tex={`${tAa('A')} = 36\\pi`} size={52} o={1} />
      <TexAt p={[UC[0] + UR / 2, UC[1] + 50]} tex={tr('6')} size={64} o={rad >= 1 ? 1 : 0} />
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 1130, display: 'flex', justifyContent: 'center', transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '2px 46px', boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
            <Tex tex="12\pi" size={110} color="#fff" />
          </div>
        </div>
      )}
      <Confetti x={540} y={1210} start={hit + 4} seed={13} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => (
  <>
    <Sfx at={0} src={SFX.whoosh} />
    <Header />
    <Fig0 />
    <CtaPill start={at(scene, 0)} y={1215} />
  </>
);

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · Core Formula" captions="words" music={MUSIC} /> : null;
