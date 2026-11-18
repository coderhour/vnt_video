import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { ZH_FONT } from '../../../lib/fonts';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { AMB, BLU, Chime, GRN, SLUG, SRow, VIO, tA, tB, tG, tL } from '../parts';
import { Box, Card, VGroup, VennBase, VennCards, fly, type Kind, type P2 } from '../venn';

export { SLUG };

// Formula short, ~39 s: hook (the prime-card Venn + the formula) -> proof (cards, GCD, LCM, sort into two piles) -> use (Example 1, 84 x 120 floor)
// -> reveal (= frame 0). Every number comes from the long video (verify.py): 12, 18, 6, 36, 84, 120, 12, 7, 10, 70.

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const FORM = `${tG('\\text{GCD}')} \\times ${tL('\\text{LCM}')} = ${tA('a')} \\times ${tB('b')}`;

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={FORM} size={80} />
    </div>
  </>
);

const Fig0: React.FC = () => (
  <Stage>
    <VGroup cx={540} cy={900} s={1}>
      <VennBase labels={['12', '18']} />
      <VennCards l={['2']} m={['2', '3']} r={['3']} />
    </VGroup>
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 900px">
      <Fig0 />
    </PushIn>
  </>
);

// ---------------------------------------------------------------- proof
const PCY = 1000;
const row = (f: number, y: number, tex: string, start: number, out = 99999, size = 76) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, start, 10) * (1 - F(f, out, 10)) }}>
    <Tex tex={tex} size={size} />
  </div>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t: number) => at(scene, i, t);
  const shrink = F(f, T(3, 0.0), 18);
  const s = 1 - 0.2 * shrink;
  const cy = PCY + 60 * shrink;
  const zoom = 1 + 0.15 * (F(f, T(1, 0.15), 14) - F(f, T(1, 0.8), 14));
  const violet = F(f, T(2, 0.0), 24);
  const mGlow = F(f, T(1, 0.05), 8) * (1 - F(f, T(2, 0.0), 8)) + F(f, T(3, 0.05), 8) * (1 - F(f, T(3, 0.5), 10));
  const toS = (p: P2): P2 => [540 + (p[0] - 730) * 0.8, 1060 + (p[1] - 470) * 0.8];
  const LSs = toS([430, 470]);
  const M1s = toS([730, 400]);
  const M2s = toS([730, 540]);
  const RSs = toS([1030, 470]);
  const P1Y = 400;
  const P2Y = 580;
  const slot = (i: number): number => 210 + 100 * i;
  const D = 20;
  const t0 = T(3, 0.12);
  const st = (k: number) => t0 + k * 22;
  const flights: { a: P2; b: P2; t: string; kind: Kind }[] = [
    { a: LSs, b: [slot(0), P1Y], t: '2', kind: 'L' },
    { a: M1s, b: [slot(1), P1Y], t: '2', kind: 'M' },
    { a: M2s, b: [slot(2), P1Y], t: '3', kind: 'M' },
    { a: RSs, b: [slot(3), P1Y], t: '3', kind: 'R' },
    { a: M1s, b: [slot(0), P2Y], t: '2', kind: 'M' },
    { a: M2s, b: [slot(1), P2Y], t: '3', kind: 'M' },
  ];
  const vo = (k: number) => 1 - 0.6 * F(f, st(k), 8);
  const lab1 = f >= st(3) + D;
  const lab2 = f >= st(5) + D;
  const boxes = F(f, T(3, 0.08), 10);
  const rowsOut = T(3, 0.0);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={T(1, 0.15)} src={SFX.whoosh} volume={0.2} />
      {flights.map((_, k) => (k % 2 === 0 ? <Sfx key={k} at={st(k)} src={SFX.click} volume={0.25} /> : null))}
      {row(f, 270, `${tA('12')} = 2 \\times 2 \\times 3`, T(0, 0.1), rowsOut)}
      {row(f, 355, `${tB('18')} = 2 \\times 3 \\times 3`, T(0, 0.55), rowsOut)}
      <SRow x={215} y={440} size={76} out={rowsOut} parts={[[`${tG('\\text{GCD}')} = 2 \\times 3 =`, T(1, 0.62)], [tG('6'), T(1, 0.9)]]} />
      {row(f, 525, `${tL('\\text{LCM}')} = 36`, T(2, 0.4), rowsOut)}
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: `540px ${PCY}px` }}>
        <Stage>
          <VGroup cx={540} cy={cy} s={s}>
            <VennBase labels={['12', '18']} violet={violet} />
            <Card x={430} y={470} t="2" kind="L" o={vo(0)} />
            <Card x={730} y={400} t="2" kind="M" o={Math.max(vo(1), mGlow)} glow={mGlow} s={1 + 0.1 * mGlow} />
            <Card x={730} y={540} t="3" kind="M" o={Math.max(vo(2), mGlow)} glow={mGlow} s={1 + 0.1 * mGlow} />
            <Card x={1030} y={470} t="3" kind="R" o={vo(3)} />
          </VGroup>
        </Stage>
      </div>
      <Stage>
        <Box x={150} y={P1Y - 62} w={440} h={124} color={VIO} o={boxes} />
        <Box x={150} y={P2Y - 62} w={440} h={124} color={GRN} o={boxes} />
        {flights.map((c, k) => {
          const p = fly(f, st(k), D, c.a, c.b);
          if (f < st(k)) return null;
          return <Card key={k} x={p.x} y={p.y} t={c.t} kind={c.kind} lift={p.u > 0 && p.u < 1 ? p.lift : 0} />;
        })}
      </Stage>
      <div style={{ position: 'absolute', left: 610, top: P1Y - 34, whiteSpace: 'nowrap', opacity: boxes }}>
        <Tex tex={lab1 ? tL('2 \\times 2 \\times 3 \\times 3 = 36') : tL('\\text{LCM}')} size={42} />
      </div>
      <div style={{ position: 'absolute', left: 610, top: P2Y - 34, whiteSpace: 'nowrap', opacity: boxes }}>
        <Tex tex={lab2 ? tG('2 \\times 3 = 6') : tG('\\text{GCD}')} size={42} />
      </div>
      <SRow x={170} y={660} size={76} parts={[[`${tA('12')} \\times ${tB('18')} =`, T(4, 0.1)], [`${tL('36')} \\times ${tG('6')}`, T(4, 0.55)]]} />
    </>
  );
};

// ---------------------------------------------------------------- use: Example 1
const FX = 230;
const FYT = 520;
const PXC = 5.5;
const TILE = 12 * PXC;

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t: number) => at(scene, i, t);
  const hit = T(1, 0.52);
  const tiles: React.ReactNode[] = [];
  for (let c = 0; c < 10; c++)
    for (let r = 0; r < 7; r++) {
      const t = T(1, 0.02 + 0.04 * c) + r * 1.5;
      const o = F(f, t, 5);
      if (o <= 0) continue;
      tiles.push(<rect key={`${c}-${r}`} x={FX + c * TILE + 2} y={FYT + r * TILE + 2} width={TILE - 4} height={TILE - 4} rx={6} fill="rgba(12,194,129,0.22)" stroke={GRN} strokeWidth={3} opacity={o} />);
    }
  const tileDrop = F(f, T(0, 0.8), 12);
  const lab = pop(f, hit);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={T(1, 0.97)} />
      {row(f, 270, `${tG('\\text{GCD}')} = ${tG('12')}`, T(0, 0.75), 99999, 90)}
      <div style={{ position: 'absolute', left: 150, top: 385, whiteSpace: 'nowrap', opacity: F(f, T(1, 0.02), 10) }}>
        <Tex tex="7 \times 10 =" size={80} />
      </div>
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 690, top: 392, transform: `scale(${lab})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 36, padding: '0 36px', fontSize: 84, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>70</div>
      )}
      <Stage>
        <rect x={FX} y={FYT} width={660} height={462} fill="#fff" stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
        <text x={FX + 330} y={FYT + 462 + 52} fontFamily={ZH_FONT} fontWeight={900} fontSize={52} fill={AMB} textAnchor="middle" dominantBaseline="central">120 cm</text>
        <text x={FX - 18} y={FYT + 231} fontFamily={ZH_FONT} fontWeight={900} fontSize={52} fill={BLU} textAnchor="end" dominantBaseline="central">84 cm</text>
        {tiles}
        {tileDrop > 0 && f < T(1, 0.02) && <rect x={FX + 2} y={FYT - 80 * (1 - tileDrop) + 2} width={TILE - 4} height={TILE - 4} rx={6} fill="rgba(12,194,129,0.22)" stroke={GRN} strokeWidth={4} opacity={tileDrop} />}
      </Stage>
      <Confetti x={720} y={420} start={hit + 4} seed={5} />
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
      <div style={{ opacity: 1 - F(f, scene.frames - 26, 10) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;
