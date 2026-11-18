import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { Confetti } from '../../../lib/ui';
import { Chime, SLUG, SLATE_C, Spinner, cw, tE, tP, tT, tX } from '../parts';
import { PLAN, TFILL } from '../s1';
import { PICK, Sheet } from '../s3';

export { SLUG };

// Formula short, ~35 s: hook (spinner + F1) -> proof (100 spins -> 400 -> 4 < 5) -> use (Example 1 only) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 0/4/12 spinner, 50/25/25 of 100, 400, 4 < 5; Lee: 1/2 x 20 = 10).

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const F1 = `${tE('E')}=${tX('x_1')}${tP('p_1')}+${tX('x_2')}${tP('p_2')}+\\cdots+${tX('x_n')}${tP('p_n')}`;

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 280, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · Core Formula</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 385, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={F1} size={60} />
    </div>
  </>
);

const HookFig: React.FC = () => (
  <>
    <Stage>
      <Spinner cx={540} cy={880} r={330} />
    </Stage>
    <div style={{ position: 'absolute', left: 340, width: 400, top: 1238, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: SLATE_C, color: '#fff', borderRadius: 999, padding: '6px 38px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>$5 a spin</div>
    </div>
  </>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 880px">
      <HookFig />
    </PushIn>
  </>
);

// ---------------- proof ----------------
const GX = 82;
const GY = 660;
const PITCH = 46;
const TILE = 42;
const cell = (i: number): [number, number] => [GX + (i % 20) * PITCH, GY + Math.floor(i / 20) * PITCH];

const Row: React.FC<{ y: number; tex: string; start: number; size?: number; out?: number; x?: number; center?: boolean }> = ({ y, tex, start, size = 72, out, x = 100, center }) => {
  const f = useCurrentFrame();
  const o = F(f, start, 10) * (out === undefined ? 1 : 1 - F(f, out, 10));
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: center ? 0 : x, width: center ? 1080 : undefined, top: y, display: 'flex', justifyContent: center ? 'center' : undefined, whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 18}px)` }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tFill = 6;
  const tM1 = cw(scene, 0, 'About fifty zeros');
  const tM2 = cw(scene, 0, 'twenty-five fours');
  const D = 26;
  const tL3 = at(scene, 2, 0);
  const tL4 = at(scene, 3, 0);
  const dim = 1 - 0.8 * F(f, tL3, 10);
  const posOf = (x: (typeof PLAN)[number]): [number, number, boolean] => {
    const a = cell(x.p0);
    const b = cell(x.p1);
    const c = cell(x.p2);
    const e1 = ease(f, tM1, D);
    const e2 = ease(f, tM2, D);
    const off = (x.off * 14) / 24;
    const x1 = a[0] + (b[0] - a[0]) * e1;
    const y1 = a[1] + (b[1] - a[1]) * e1;
    const moving = (x.p0 !== x.p1 && e1 > 0 && e1 < 1) || ((x.p1 !== x.p2 || off !== 0) && e2 > 0 && e2 < 1);
    return [x1 + (c[0] + off - b[0]) * e2, y1 + (c[1] - b[1]) * e2, moving];
  };
  const tiles = PLAN.map((x, i) => {
    const [px, py, moving] = posOf(x);
    return { x, i, px, py, moving, s: ease(f, tFill + Math.floor(x.rank / 3), 6) };
  }).filter((t) => t.s > 0);
  const tile = (t: (typeof tiles)[number]) => (
    <g key={t.i} transform={`translate(${t.px + TILE / 2} ${t.py + TILE / 2}) scale(${t.s})`} opacity={dim}>
      <rect x={-TILE / 2} y={-TILE / 2} width={TILE} height={TILE} rx={7} fill={TFILL[t.x.v]} stroke={t.moving ? C.violet : SLATE_C} strokeWidth={t.moving ? 4 : 1.5} />
      <text x={0} y={1} textAnchor="middle" dominantBaseline="central" fontSize={t.x.v === 12 ? 22 : 26} fontWeight={900} fill={C.ink}>{t.x.v}</text>
    </g>
  );
  const chip = (cx: number, text: string, start: number) => (
    <div style={{ position: 'absolute', left: cx - 130, width: 260, top: 598, display: 'flex', justifyContent: 'center', opacity: F(f, start, 10) * (1 - F(f, tL3, 10)) }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '2px 22px', fontSize: 34, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );
  const rowsOut = tL3;
  const zoom = 1 + 0.12 * (F(f, cw(scene, 2, 'Each prize'), 12) - F(f, cw(scene, 2, 'Each prize') + 40, 14));
  const hitX = cw(scene, 3, "Don't play");
  const t2 = [cw(scene, 1, 'Zero'), cw(scene, 1, 'one hundred'), cw(scene, 1, 'three hundred'), cw(scene, 1, 'four hundred')];
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={tM1} src={SFX.whoosh} volume={0.2} />
      <Sfx at={tM2} src={SFX.whoosh} volume={0.2} />
      {[0, 10, 20].map((k) => <Sfx key={k} at={tFill + k} src={SFX.click} volume={0.2} />)}
      <Sfx at={tL3 + 4} src={SFX.whoosh} volume={0.2} />
      <Sfx at={hitX} src={SFX.buzz} volume={0.25} />
      {/* counter chip, then F1 */}
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 262, display: 'flex', justifyContent: 'center', opacity: F(f, 0, 8) * (1 - F(f, tL3, 8)) }}>
        <div style={{ background: C.blue, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 56, fontWeight: 900 }}>100 spins</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 275, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: F(f, tL3 + 6, 10), transform: `scale(${zoom})`, transformOrigin: '540px 40px' }}>
        <Tex tex={F1} size={60} />
      </div>
      <Stage>
        <Spinner cx={540} cy={480} r={110} prize={1} />
        {tiles.filter((t) => !t.moving).map(tile)}
        {tiles.filter((t) => t.moving).map(tile)}
      </Stage>
      {chip(312, '≈ 50 × $0', cw(scene, 0, 'About fifty'))}
      {chip(671, '≈ 25 × $4', cw(scene, 0, 'twenty-five fours'))}
      {chip(915, '≈ 25 × $12', cw(scene, 0, 'twenty-five twelves'))}
      <Row y={940} tex={`50\\times 0 = ${tT('0')}`} start={t2[0]} out={rowsOut} />
      <Row y={1035} tex={`25\\times 4 = ${tT('100')}`} start={t2[1] - 10} out={rowsOut} />
      <Row y={1130} tex={`25\\times 12 = ${tT('300')}`} start={t2[2] - 12} out={rowsOut} />
      <Row y={1225} tex={`0 + 100 + 300 = ${tT('400')}`} start={t2[3] - 8} out={rowsOut} />
      <Row y={960} tex={`400 \\div 100 = ${tE('4')}`} start={cw(scene, 2, 'that\'s four dollars')} out={tL4} size={96} center />
      <Row y={940} tex={`${tE('4')} < 5`} start={tL4} size={130} center />
      <div style={{ position: 'absolute', left: 0, width: 1080, top: 1120, display: 'flex', justifyContent: 'center', opacity: F(f, tL4 + 4, 10) }}>
        <div style={{ background: SLATE_C, color: '#fff', borderRadius: 999, padding: '6px 38px', fontSize: 58, fontWeight: 900, whiteSpace: 'nowrap' }}>$5 a spin</div>
      </div>
      <Stage>
        <g opacity={F(f, hitX, 8)} stroke={C.red} strokeWidth={16} strokeLinecap="round">
          <line x1={400} y1={1105} x2={680} y2={1220} />
          <line x1={680} y1={1105} x2={400} y2={1220} />
        </g>
      </Stage>
    </>
  );
};

// ---------------- use: Example 1 ----------------
const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tFill = cw(scene, 0, 'Guess all twenty');
  const fill = PICK.map((_, k) => ease(f, tFill + k * 2, 6));
  const hit = cw(scene, 1, 'ten!');
  const s1 = cw(scene, 0, 'if wrong', true);
  const s2 = cw(scene, 1, 'so the expected');
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={at(scene, 1, 0.97)} />
      {[cw(scene, 0, 'plus five'), cw(scene, 0, 'minus one')].map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: [150, 590][i], top: 258, background: C.amber, color: '#fff', borderRadius: 999, padding: '4px 30px', fontSize: 48, fontWeight: 900, opacity: F(f, t, 8), whiteSpace: 'nowrap' }}>{['right: +5', 'wrong: −1'][i]}</div>
      ))}
      <Stage>
        <g transform="translate(200 196) scale(0.85)">
          <Sheet fill={fill} />
        </g>
      </Stage>
      <Row y={925} tex={`5\\cdot${tP('\\dfrac14')}+(-1)\\cdot${tP('\\dfrac34')}=${tE('\\dfrac12')}`} start={s1} size={62} x={160} />
      <Row y={1090} tex={`20\\times ${tE('\\dfrac12')} = ${f >= hit ? tE('10') : ''}`} start={s2} size={76} x={160} />
      <Ans x={840} y={1210} start={hit} />
      <Confetti x={840} y={1210} start={hit + 4} seed={5} />
    </>
  );
};

const Ans: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const s = pop(f, start);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x - 100, top: y - 100, width: 200, height: 200, borderRadius: '50%', background: C.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 110, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>10</div>
  );
};

// ---------------- reveal (= frame 0) ----------------
const Reveal: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Header />
      <HookFig />
      <div style={{ opacity: 1 - F(f, scene.frames - 16, 10) }}>
        <CtaPill start={at(scene, 0)} y={1515} />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · Core Formula" captions="words" music={MUSIC} /> : null;
