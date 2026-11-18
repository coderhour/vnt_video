import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../../lib/anim';
import { at, type SceneComponent, type Timeline } from '../../../lib/Explainer';
import { Stage } from '../../../lib/grid';
import { CtaPill, MUSIC, PushIn, SFX, Sfx, ShortFrame } from '../../../lib/Short';
import { Tex } from '../../../lib/Tex';
import { C } from '../../../lib/theme';
import { ZH_FONT } from '../../../lib/fonts';
import { Confetti } from '../../../lib/ui';
import { AMB, BLU, Braces, Chime, FORMULA, Pieces, SLUG, Spots, Star, T, VIO, seg, tB, tN, type Lay, type Pc } from '../parts';
import { GreenPop } from '../s1';

export { SLUG };

// Formula short, ~38 s: hook (six stars, Ava/Ben/Cy, the formula) -> proof (bars, braces, 8 spots, 28) -> use (Example 1: 126) -> reveal (= frame 0).
// Every number comes from the long video (verify.py: 6, 3, 2, 1, 0, 8, 28, 4, 5, 9, 126).

const FORM = FORMULA;
const HOOK_X = (i: number) => 540 + (i - 2.5) * 120;
const HOOK_Y = 760;

const Header: React.FC = () => (
  <>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 262, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 52, fontWeight: 900 }}>AMC 10 · 核心公式</div>
    </div>
    <div style={{ position: 'absolute', left: 0, width: 1080, top: 405, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
      <Tex tex={FORM} size={80} />
    </div>
  </>
);

const Fig0: React.FC = () => (
  <Stage>
    {range(6).map((i) => (
      <Star key={i} x={HOOK_X(i)} y={HOOK_Y} R={54} />
    ))}
    {[0, 1, 2].map((k) => (
      <T key={k} x={300 + k * 240} y={890} size={60} color={BLU}>{['小安', '小明', '小红'][k]}</T>
    ))}
  </Stage>
);

const Hook: SceneComponent = ({ scene }) => (
  <>
    <Header />
    <PushIn frames={scene.frames} origin="540px 800px">
      <Fig0 />
    </PushIn>
  </>
);

// ---------------------------------------------------------------- proof

const L8: Lay = { L: 8, p: 120, cx: 540, cy: 700 };
const PILE = (i: number): [number, number] => [HOOK_X(i), HOOK_Y];
const NAMES = ['小安', '小明', '小红'];

const Chip: React.FC<{ y: number; o: number; tex: string; size?: number }> = ({ y, o, tex, size = 84 }) => (
  <div style={{ position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', opacity: o }}>
    <div style={{ background: C.card, borderRadius: 30, padding: '6px 40px', boxShadow: '0 6px 22px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>
      <Tex tex={tex} size={size} />
    </div>
  </div>
);

const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, p: number) => at(scene, i, p);
  const tSl = A(0, 0.03);
  const tB1 = A(0, 0.5);
  const tB2 = A(0, 0.68);
  const tMove = A(1, 0.6);
  const tOut = A(2, 0.0);
  const tSpots = A(2, 0.04);
  const tBars = A(3, 0.03);
  const tFill = A(3, 0.22);
  const hit = A(3, 0.78);

  const starsFinal = [0, 1, 3, 4, 5, 7];
  const starsB = [0, 1, 4, 5, 6, 7];
  const stars: Pc[] = range(6).map((i) => {
    const mv = [{ t: tSl + i * 2, d: 22, to: i }];
    if (i >= 2) mv.push({ t: tB1 - 4, d: 16, to: i + 1 });
    if (i === 5) mv.push({ t: tB2 - 4, d: 16, to: 7 });
    if (starsFinal[i] !== starsB[i]) mv.push({ t: tMove + 3, d: 16, to: starsB[i] });
    return { k: 's', s0: i, px0: PILE(i), at: -999, mv, out: tOut } as Pc;
  });
  const barL: Pc = { k: 'b', s0: 2, at: tB1, drop: 320, out: tOut };
  const barR: Pc = { k: 'b', s0: 6, at: tB2, drop: 320, out: tOut, mv: [{ t: tMove, d: 20, to: 3 }] };
  const barA2: Pc = { k: 'b', s0: 2, at: tBars, drop: 320 };
  const barB2: Pc = { k: 'b', s0: 5, at: tBars + 9, drop: 320 };
  const fillSlots = [0, 1, 3, 4, 6, 7];
  const fills: Pc[] = fillSlots.map((slot, i) => ({ k: 's', s0: slot, at: tFill + i * 6, drop: 140 }));

  const fadeA = 1 - ease(f, tMove, 8);
  const fadeB = ease(f, tMove + 18, 10) * (1 - ease(f, tOut, 8));
  const base = 1 - ease(f, tOut, 8);
  const specA = [
    { b: ease(f, A(1, 0.05), 10) * base, n: ease(f, 0, 6) * base, c: ease(f, A(1, 0.2), 8) * base },
    { b: ease(f, A(1, 0.05), 10) * fadeA, n: ease(f, 0, 6) * fadeA, c: ease(f, A(1, 0.3), 8) * fadeA },
    { b: ease(f, A(1, 0.05), 10) * fadeA, n: ease(f, 0, 6) * fadeA, c: ease(f, A(1, 0.4), 8) * fadeA },
  ];
  const specB = [{ b: 0, n: 0, c: 0 }, { b: fadeB, n: fadeB, c: ease(f, A(1, 0.86), 8) * fadeB }, { b: fadeB, n: fadeB, c: ease(f, A(1, 0.9), 8) * fadeB }];
  const zoom = 1 + 0.1 * (ease(f, hit - 6, 12) - ease(f, hit + 40, 12));
  const chipO = ease(f, A(2, 0.45), 10);
  const t8 = A(2, 0.82);
  const chipTex = `${seg(f, A(2, 0.45), '#f59f0a', '6')} + ${seg(f, A(2, 0.6), '#7b61ff', '2')} = ${seg(f, t8, '#333333', '8')}`;
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={tB1} src={SFX.whoosh} volume={0.2} />
      <Sfx at={tB2} src={SFX.whoosh} volume={0.2} />
      <Sfx at={tMove} src={SFX.click} volume={0.25} />
      <Sfx at={tBars} src={SFX.whoosh} volume={0.2} />
      <Sfx at={tBars + 9} src={SFX.whoosh} volume={0.2} />
      {[0, 2, 4].map((i) => <Sfx key={i} at={tFill + i * 6} src={SFX.click} volume={0.25} />)}
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={A(3, 0.97)} />
      <Stage>
        <Spots lay={L8} o={ease(f, tSpots, 10)} nums={ease(f, tSpots + 8, 10)} />
        <Pieces lay={L8} pcs={[...stars, barL, barR]} />
        <Pieces lay={L8} pcs={[barA2, barB2, ...fills]} />
        <Braces row="**|***|*" lay={L8} specs={specA} names={NAMES} nameSize={56} countSize={72} />
        <Braces row="**||****" lay={L8} specs={specB} names={NAMES} nameSize={56} countSize={72} />
      </Stage>
      <Chip y={380} o={chipO * (1 - 0)} tex={chipTex + '\\text{ 个位置}'} />
      <div style={{ position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '490px 1000px' }}>
        <div style={{ position: 'absolute', left: 0, width: 980, top: 840, display: 'flex', justifyContent: 'center', opacity: ease(f, A(3, 0.5), 10), whiteSpace: 'nowrap' }}>
          <Tex tex={`\\dbinom{8}{2} = ${seg(f, hit, '#0cc281', '28')}`} size={84} />
        </div>
      </div>
      <GreenPop start={hit} x={490} y={1160} text="28 种" size={78} />
    </>
  );
};

// ---------------------------------------------------------------- use: Example 1

const L9: Lay = { L: 9, p: 100, cx: 500, cy: 600 };
const ROW9 = '*||**|||*';

const Use: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const A = (i: number, p: number) => at(scene, i, p);
  const starSlots = [0, 3, 4, 8];
  const barSlots = [1, 2, 5, 6, 7];
  const pcs: Pc[] = [
    ...starSlots.map((s, i) => ({ k: 's', s0: s, at: A(0, 0.36) + i * 3, drop: 100 }) as Pc),
    ...barSlots.map((s, i) => ({ k: 'b', s0: s, at: A(0, 0.56) + i * 5, drop: 260 }) as Pc),
  ];
  const hit = A(1, 0.74);
  const specs = range(6).map((i) => ({ b: ease(f, A(0, 0.86) + i * 2, 8), n: ease(f, A(0, 0.86) + i * 2, 8), c: ease(f, A(0, 0.9) + i * 2, 8) }));
  const tubO = (i: number) => ease(f, A(0, 0.1 + 0.03 * i), 10);
  const tubsOut = 1 - ease(f, A(0, 0.5), 10);
  const chipPos = (x: number, t: number, tex: string) => (
    <div style={{ position: 'absolute', left: x, top: 380, opacity: ease(f, t, 10) }}>
      <div style={{ background: C.card, borderRadius: 26, padding: '4px 28px', boxShadow: '0 6px 22px rgba(30,40,80,0.10)', whiteSpace: 'nowrap' }}>
        <Tex tex={tex} size={52} />
      </div>
    </div>
  );
  return (
    <>
      <Sfx at={0} src={SFX.whoosh} />
      <Sfx at={hit - 31} src={SFX.riser} />
      <Chime at={A(1, 0.97)} />
      {starSlots.map((_, i) => <Sfx key={i} at={A(0, 0.36) + i * 3} src={SFX.click} volume={0.2} />)}
      <Stage>
        <g opacity={tubsOut}>
          {range(6).map((i) => (
            <g key={i} opacity={tubO(i)}>
              <rect x={540 + (i - 2.5) * 150 - 62} y={240} width={124} height={110} rx={26} fill="rgba(60,131,246,0.14)" stroke={BLU} strokeWidth={7} />
              <T x={540 + (i - 2.5) * 150} y={297} size={60} color={BLU}>{i + 1}</T>
            </g>
          ))}
        </g>
        <Pieces lay={L9} pcs={pcs} />
        <Braces row={ROW9} lay={L9} specs={specs} names={['1', '2', '3', '4', '5', '6']} nameSize={44} countSize={56} />
      </Stage>
      {chipPos(30, A(0, 0.38), `${tN('4')} \\text{ 颗星星}`)}
      {chipPos(370, A(0, 0.56), `${tB('5')} \\text{ 根隔板}`)}
      {chipPos(710, A(0, 0.8), `${seg(f, A(0, 0.8), '#333333', '9')} \\text{ 个位置}`)}
      <div style={{ position: 'absolute', left: 0, width: 980, top: 870, display: 'flex', justifyContent: 'center', opacity: ease(f, A(1, 0.2), 10), whiteSpace: 'nowrap' }}>
        <Tex tex={`\\dbinom{9}{4} = ${seg(f, hit, '#0cc281', '126')}`} size={84} />
      </div>
      <GreenPop start={hit} x={490} y={1160} text="126 杯" size={78} />
      <Confetti x={490} y={1180} start={A(1, 0.97)} seed={7} />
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
      <div style={{ opacity: 1 - ease(f, scene.frames - 14, 8) }}>
        <CtaPill start={at(scene, 0)} y={1515} text="练习更多题，就在 vantee.ai" />
      </div>
    </>
  );
};

const SCENES: Record<string, SceneComponent> = { hook: Hook, proof: Proof, use: Use, reveal: Reveal };

export const Short: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <ShortFrame timeline={timeline} scenes={SCENES} badge="AMC 10 · 核心公式" font={ZH_FONT} captions="box" music={MUSIC} /> : null;

void [AMB, VIO];
