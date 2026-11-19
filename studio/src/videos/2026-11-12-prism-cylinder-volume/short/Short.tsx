import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { F, FORM, L, T, clamp01 } from '../common';
import { proj, pts } from '../iso';
import { AMB, Chime, GRN, Lbl, SLUG, TokRow, VIO, type Tok } from '../parts';
import { layerCubes } from '../proof';
import { BoxSolid, Cubes, Cyl, gridCubes, type CubeSpec } from '../solids';
import { Glass, TankF, WaterBox } from '../tank';

export { SLUG };

// Formula short: hook (V = B x h + the empty 4 x 3 base) -> proof (cubes, 5 layers, cut, coins) -> use (Example 1) -> reveal (= frame 0).
// Every number comes from the long video: 4, 3, 12, 24, 36, 48, 60, 5, 6, 30, 50, 20, 1500, 30000.

const G = proj(240, 900, 110); // hook / reveal base grid
const PS = proj(230, 1180, 100); // proof box
const cell = (p: typeof G, cx: number, cz: number) => [p(cx, 0, cz), p(cx + 1, 0, cz), p(cx + 1, 0, cz + 1), p(cx, 0, cz + 1)];

const Header: React.FC<{ title?: React.ReactNode }> = ({ title }) => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 8 · Core Formula</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      {title ?? <Tex tex={FORM} size={110} />}
    </div>
  </>
);

const BaseGrid: React.FC<{ p?: typeof G; o?: number; lit?: number }> = ({ p = G, o = 1, lit = 0 }) => (
  <g opacity={o}>
    {[0, 1, 2].flatMap((z) => [0, 1, 2, 3].map((x) => <polygon key={`${x}${z}`} points={pts(cell(p, x, z))} fill={z * 4 + x < lit ? AMB : C.violetSoft} stroke={VIO} strokeWidth={5} strokeLinejoin="round" />))}
  </g>
);

const LEAN = 0.35; // screen shear: x += LEAN * height above the base
const lean = (p: typeof PS, t: number, children: React.ReactNode) => {
  const y0 = p(0, 0, 0)[1];
  return <g transform={`matrix(1 0 ${-t} 1 ${t * y0} 0)`}>{children}</g>;
};

const Hook: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // the 4 x 3 x 5 stack leans over from frame 0 (shear: every layer slides sideways, still 12 cubes each)
  const t = LEAN * ease(f, 0, 44);
  const nope = at(scene, 0, 0.86);
  const st = pop(f, nope);
  return (
    <>
      <Header
        title={
          <div style={{ fontSize: 72, fontWeight: 900, color: C.ink }}>
            Lean it: <span style={{ color: C.red }}>fewer</span> cubes?
          </div>
        }
      />
      <PushIn frames={scene.frames} origin="540px 850px">
        <Stage>{lean(PS, t, <BoxSolid p={PS} x1={4} y1={5} z1={3} layers={[1, 2, 3, 4]} />)}</Stage>
      </PushIn>
      {st > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 640, display: 'flex', justifyContent: 'center', transform: `rotate(-8deg) scale(${0.4 + 0.6 * st})`, opacity: Math.min(1, st * 1.6) }}>
          <div style={{ border: `14px solid ${C.red}`, color: C.red, borderRadius: 28, padding: '0 40px', fontSize: 170, fontWeight: 900, background: 'rgba(255,255,255,0.9)', letterSpacing: 6 }}>NOPE</div>
        </div>
      )}
      <Sfx at={nope} src={SFX.buzz} volume={0.35} />
    </>
  );
};

const Pill: React.FC<{ text: React.ReactNode; o?: number; y?: number; bg?: string }> = ({ text, o = 1, y = 290, bg = C.card }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ background: bg, borderRadius: 999, padding: '4px 54px 8px', fontSize: 96, fontWeight: 900, boxShadow: '0 8px 26px rgba(30,40,80,0.10)', whiteSpace: 'nowrap', color: bg === C.card ? C.ink : '#fff' }}>{text}</div>
    </div>
  );

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // P1: cells light, then 12 cubes drop
  const tc = L(scene, 1, 0.08);
  const nLit = Math.min(12, Math.max(0, Math.floor((f - tc) / 3) + 1));
  const t1 = L(scene, 1, 0.5);
  const bottom = layerCubes(f, 0, t1, 5, 8);
  const nDrop = bottom.filter((_, i) => f >= t1 + i * 5 + 8).length;
  // P2: slabs
  const land = [0.52, 0.64, 0.76, 0.9].map((t) => L(scene, 2, t));
  const slabs: CubeSpec[] = [];
  for (let k = 1; k <= 4; k++) {
    const s = land[k - 1] - 16;
    const p = clamp01((f - s) / 16);
    for (const c of gridCubes(4, 1, 3)) slabs.push({ ...c, y: k, dy: (1 - ease(f, s, 16)) * 1.6, o: f >= s ? Math.min(1, p * 4) : 0, tint: p < 1 ? 1 : 0 });
  }
  const landed = 1 + land.filter((l) => f >= l).length;
  const ruler = [1, ...land.map((l, i) => (f >= l ? i + 2 : 0)).filter(Boolean)];
  // P3: lean (shear): each layer slides sideways, still 12 cubes
  const tcut = L(scene, 3, 0.08);
  const leanT = LEAN * F(f, tcut, 30);
  const inCubes = f < L(scene, 3, 0);
  const inBox = f >= L(scene, 3, 0) && f < L(scene, 4, 0);
  const l4 = L(scene, 4, 0);
  const boxO = 1 - F(f, l4, 8);
  // P4: coins
  const CXc = 540;
  const CYc = 1180;
  const coinT = (k: number) => L(scene, 4, 0.06) + k * 12;
  const lastCoin = coinT(4) + 12;
  const cnt = f >= L(scene, 4, 0) ? null : f < L(scene, 2, 0) ? String(f < t1 ? nLit : nDrop) : String(landed * 12);
  const pillLabel = f < t1 ? 'base squares' : 'cubes';
  const pillColor = f < t1 ? VIO : C.ink;
  const cx = f >= L(scene, 4, 0) ? 0 : 1;
  const six = F(f, L(scene, 3, 0.5), 10);
  const piRow = F(f, L(scene, 4, 0.55), 10);
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      {[0, 3, 6, 9].map((i) => <Sfx key={i} at={t1 + i * 5} src={SFX.click} volume={0.22} />)}
      {land.map((l, i) => <Sfx key={`l${i}`} at={l - 6} src={SFX.click} volume={0.25} />)}
      <Sfx at={tcut} src={SFX.whoosh} volume={0.25} />
      <Sfx at={coinT(0)} src={SFX.click} volume={0.25} />
      <Sfx at={coinT(2)} src={SFX.click} volume={0.25} />
      <Sfx at={coinT(4)} src={SFX.click} volume={0.25} />
      {cnt !== null && <Pill o={cx} text={<><span style={{ color: pillColor }}>{cnt}</span> <span style={{ fontSize: 50, color: C.muted }}>{pillLabel}</span></>} />}
      <Stage>
        {/* P1 grid */}
        {f < L(scene, 2, 0) && (
          <g>
            {[0, 1, 2].flatMap((z) => [0, 1, 2, 3].map((x) => <polygon key={`${x}${z}`} points={pts(cell(PS, x, z))} fill={z * 4 + x < nLit ? C.violetSoft : 'none'} stroke={VIO} strokeWidth={4} strokeLinejoin="round" />))}
          </g>
        )}
        {inCubes && <Cubes p={PS} cubes={[...bottom, ...slabs]} />}
        {inCubes && <RulerS n={nDrop >= 12 ? ruler : []} p={PS} />}
        {inBox && (
          <g opacity={boxO}>
            {lean(PS, leanT, <BoxSolid p={PS} x1={4} y1={5} z1={3} layers={[1, 2, 3, 4]} />)}
            <RulerS n={[1, 2, 3, 4, 5]} p={PS} />
          </g>
        )}
        {/* P4 coins */}
        {[0, 1, 2, 3, 4].map((k) => {
          const p = ease(f, coinT(k), 12);
          return p > 0 && <Cyl key={k} cx={CXc} cy={CYc - 62 * k - (1 - p) * 300} rx={190} h={62} o={Math.min(1, p * 3)} hidden={k === 0} />;
        })}
        {f >= lastCoin && <Lbl p={[CXc, CYc - 62 * 5 + 10]} text="" size={10} />}
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 445, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: six * (f < l4 ? 1 : 0) }}>
        <Tex tex="5 \times 12 = 60" size={84} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 300, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: piRow }}>
        <Tex tex={`${T.V} = \\pi ${T.r}^2 \\times ${T.h}`} size={110} />
      </div>
    </>
  );
};

const RulerS: React.FC<{ n: number[]; p: typeof PS }> = ({ n, p }) => {
  const a = p(0, 0, 0);
  const x = a[0] - 40;
  const top = n.length ? Math.max(...n) : 0;
  return (
    <g>
      {top > 0 && <line x1={x} x2={x} y1={a[1]} y2={p(0, top, 0)[1]} stroke={AMB} strokeWidth={9} strokeLinecap="round" />}
      {n.map((k) => (
        <g key={k}>
          <line x1={x - 14} x2={x + 14} y1={p(0, k, 0)[1]} y2={p(0, k, 0)[1]} stroke={AMB} strokeWidth={7} strokeLinecap="round" />
          <text x={x - 24} y={p(0, k - 0.5, 0)[1]} fontSize={50} fontWeight={900} fill={AMB} textAnchor="end" dominantBaseline="central">{k}</text>
        </g>
      ))}
    </g>
  );
};

// ---- use: Example 1 ----
const U = proj(130, 1150, 10);
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const hit = L(scene, 2, 0.86);
  const w = 20 * ease(f, L(scene, 1, 0.3), 36);
  const lab = pop(f, hit);
  const floor = [U(0, 0, 0), U(50, 0, 0), U(50, 0, 30), U(0, 0, 30)];
  const tok: Tok[] = [
    { tex: '1500', color: '#7b61ff', show: F(f, L(scene, 2, 0.04), 10) },
    { tex: '\\times', show: F(f, L(scene, 2, 0.2), 10) },
    { tex: '20', color: '#f59f0a', show: F(f, L(scene, 2, 0.28), 10) },
    { tex: '=', show: F(f, L(scene, 2, 0.4), 10) },
    { tex: '30000', color: '#0cc281', show: F(f, L(scene, 2, 0.46), 10) },
  ];
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={L(scene, 2, 0.97)} />
      <Stage>
        <TankF p={U} w={w} />
        <Lbl p={[U(25, 0, 0)[0], U(25, 0, 0)[1] + 52]} text="50" size={60} o={F(f, L(scene, 1, 0.3))} />
        <Lbl p={[U(50, 0, 15)[0] + 56, U(50, 0, 15)[1] + 14]} text="30" size={60} o={F(f, L(scene, 1, 0.5))} />
        <Lbl p={[U(0, 10, 0)[0] - 64, U(0, 10, 0)[1]]} text="20" size={64} color={AMB} o={F(f, L(scene, 1, 0.75))} />
        <polygon points={pts(floor)} fill={VIO} fillOpacity={0.4 * F(f, L(scene, 2, 0))} />
      </Stage>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 275, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, L(scene, 2, 0.0), 10) }}>
        <Tex tex="50 \times 30 = {\color{#7b61ff}1500}" size={72} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 375, display: 'flex', justifyContent: 'center' }}>
        <TokRow x={150} y={0} toks={tok} size={72} />
      </div>
      {lab > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1080, top: 490, display: 'flex', justifyContent: 'center', transform: `scale(${lab})`, opacity: Math.min(1, lab * 2) }}>
          <div style={{ background: C.green, color: '#fff', borderRadius: 40, padding: '4px 50px', fontSize: 110, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>30 L</div>
        </div>
      )}
      <Confetti x={540} y={600} start={hit + 4} seed={11} />
    </>
  );
};

const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <Stage>
        <BaseGrid />
      </Stage>
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, scene.frames - 22, 10) }}>
        <CtaPill start={L(scene, 1, 0)} y={1515} />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 8 · Core Formula" captions="words" music={MUSIC} /> : null;
void [GRN, Glass, WaterBox];
