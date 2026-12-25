import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import {
  AMBER, AMBER_D, Reveal, BLUE, Bars, Bk, cen, Card, Chip, ChoiceGrid, Fig, GREEN, L, MAIN, PURPLE, QCard, RED, Seg, Svg, TICK, Tick, TexRow, Tx, XY, G, tris, lerp2, mid, pls,
} from './parts';

const { A, B, C: Cc, D, E, F } = MAIN;
const T = tris(MAIN);
const CEN = { abe: cen(T.abe), ecf: cen(T.ecf), fda: cen(T.fda), aef: cen(T.aef) };
export const NEUTRAL = (scene: { frames: number }) => scene.frames;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sn = [0.08, 0.38, 0.68].map((t) => ease(f, L(scene, 0, t), 14));
  const lift = ease(f, L(scene, 0, 0.8), 14) * 18;
  const fade = 1 - 0.7 * ease(f, L(scene, 1, 0.05), 14);
  const glow = pls(f, L(scene, 1, 0.2), 50);
  const tag = ease(f, L(scene, 0, 0.82), 12);
  const base = 0.3 * fade;
  return (
    <>
      <Svg>
        <Fig g={MAIN} letters={0} dots={0} cuts={1 - sn[2]} fa={{ abe: base, ecf: base, fda: base, aef: ease(f, L(scene, 1, 0.1), 12) * (0.25 + 0.35 * glow) }} lift={lift}>
          <Seg a={A} b={E} color={C.ink} w={9} start={L(scene, 0, 0.08)} dur={14} />
          <Seg a={E} b={F} color={C.ink} w={9} start={L(scene, 0, 0.38)} dur={14} />
          <Seg a={F} b={A} color={C.ink} w={9} start={L(scene, 0, 0.68)} dur={14} />
          <Tx x={CEN.aef[0]} y={CEN.aef[1]} color={RED} size={110} start={L(scene, 1, 0.25)}>?</Tx>
        </Fig>
      </Svg>
      {tag > 0 && (
        <div style={{ position: 'absolute', left: 1050, top: 330, opacity: tag, transform: `translateY(${(1 - tag) * 14}px)`, display: 'flex', alignItems: 'center', gap: 26 }}>
          {[GREEN, PURPLE, AMBER].map((c, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
              <div style={{ width: 90, height: 90, borderRadius: 18, background: c, opacity: 0.85 }} />
              {i < 2 && <span style={{ fontSize: 80, fontWeight: 900 }}>=</span>}
            </div>
          ))}
        </div>
      )}
      <Chip x={1050} y={460} start={L(scene, 0, 0.82)} color={C.violet} solid size={64}>same area</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d = ease(f, L(scene, 1, 0.1), 12) * 1.15;
  const p = [0, 0.3, 0.6].map((t) => pls(f, L(scene, 2, t), 28));
  const g = pls(f, L(scene, 3, 0.2), 50);
  const st = (i: number) => [L(scene, 4, 0.35), L(scene, 4, 0.48), L(scene, 4, 0.6), L(scene, 4, 0.72), L(scene, 4, 0.85)][i];
  return (
    <>
      <QCard x={1000} y={100} w={880} size={36} />
      <Svg>
        <Fig g={MAIN} dots={d} sides={ease(f, L(scene, 0, 0.5), 10)} fa={{ abe: 0.06 + 0.5 * p[0], ecf: 0.06 + 0.5 * p[1], fda: 0.06 + 0.5 * p[2], aef: ease(f, L(scene, 3, 0.05), 10) * (0.2 + 0.35 * g) }}>
          <Seg a={A} b={B} color={C.violet} w={16} start={L(scene, 0, 0.2)} end={L(scene, 1, 0.1)} />
          <Seg a={B} b={Cc} color={C.violet} w={16} start={L(scene, 0, 0.55)} end={L(scene, 1, 0.1)} />
          <Tx x={mid(CEN.abe, CEN.ecf)[0]} y={mid(CEN.abe, CEN.ecf)[1]} size={64} color={C.ink} start={L(scene, 2, 0.82)}>=</Tx>
          <Tx x={mid(CEN.ecf, CEN.fda)[0]} y={mid(CEN.ecf, CEN.fda)[1] - 20} size={64} color={C.ink} start={L(scene, 2, 0.88)}>=</Tx>
          <Tx x={CEN.aef[0]} y={CEN.aef[1]} color={RED} size={110} start={L(scene, 3, 0.4)}>?</Tx>
        </Fig>
      </Svg>
      <ChoiceGrid x={1000} y={415} start={st} />
      <Chip x={1000} y={720} start={L(scene, 5, 0.1)} color={C.muted} size={44}>Hi, I'm Vantee.</Chip>
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = pls(f, L(scene, 0, 0.1), 50);
  const c = ease(f, L(scene, 0, 0.55), 12);
  return (
    <>
      <Svg>
        <Fig g={MAIN} fa={{ abe: 0.28 * c, ecf: 0.28 * c, fda: 0.28 * c, aef: 0.2 + 0.35 * g }}>
          <Tx x={CEN.aef[0]} y={CEN.aef[1]} color={RED} size={110} start={L(scene, 0, 0.15)}>?</Tx>
        </Fig>
      </Svg>
      <Chip x={CEN.abe[0]} y={CEN.abe[1] + 16} center start={L(scene, 0, 0.55)} color="#07845a" size={38}>same area</Chip>
      <Chip x={CEN.ecf[0]} y={CEN.ecf[1] - 20} center start={L(scene, 0, 0.62)} color={AMBER_D} size={38}>same area</Chip>
      <Chip x={CEN.fda[0] + 4} y={CEN.fda[1] + 60} center start={L(scene, 0, 0.7)} color="#4b35c9" size={38}>same area</Chip>
      <TexRow x={1040} y={150} tex="6\times4=24" size={52} start={L(scene, 1, 0.55)} color={C.muted} />
      <TexRow x={1040} y={250} tex="AEF=24-3\times\text{corner}" size={62} start={L(scene, 1, 0.65)} glow={L(scene, 1, 0.75)} />
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={1000} y={95} w={880} size={34} />
    <Svg><Fig g={MAIN} /></Svg>
    <ChoiceGrid x={1000} y={350} start={() => 0} col w={380} gap={82} />
    <Countdown scene={scene} seconds={5} x={1660} y={590} tick={TICK} />
  </>
);

// ============================================================ sol1-test
export const Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Em: XY = [900, 490], Fm: XY = [510, 230];
  const j = ease(f, L(scene, 0, 0.5), 12);
  const back = ease(f, L(scene, 3, 0.55), 36);
  const e = back > 0 ? lerp2(Em, E, back) : lerp2(E, Em, j);
  const fp = back > 0 ? lerp2(Fm, F, back) : lerp2(F, Fm, j);
  const g: G = { ...MAIN, E: e, F: fp };
  const ar = ease(f, L(scene, 3, 0.1), 14) * (1 - ease(f, L(scene, 3, 0.55), 8));
  return (
    <>
      <Svg>
        <Fig g={g} sides={1} fa={{ abe: 0.3, ecf: 0.3, fda: 0.3 }}>
          <Tick a={B} b={Em} color={C.ink} start={L(scene, 0, 0.75)} />
          <Tick a={Em} b={Cc} color={C.ink} start={L(scene, 0, 0.75)} />
          <Tick a={D} b={Fm} color={C.ink} start={L(scene, 0, 0.85)} />
          <Tick a={Fm} b={Cc} color={C.ink} start={L(scene, 0, 0.85)} />
          <Seg a={A} b={B} color={GREEN} w={14} start={L(scene, 1, 0.1)} end={L(scene, 2, 0)} />
          <Seg a={B} b={Em} color={GREEN} w={14} start={L(scene, 1, 0.14)} end={L(scene, 2, 0)} />
          <Tx x={944} y={620} color="#07845a" start={L(scene, 1, 0.18)} end={L(scene, 2, 0)}>2</Tx>
          <Seg a={D} b={A} color={PURPLE} w={14} start={L(scene, 1, 0.55)} end={L(scene, 2, 0)} />
          <Seg a={D} b={Fm} color={PURPLE} w={14} start={L(scene, 1, 0.6)} end={L(scene, 2, 0)} />
          <Tx x={315} y={190} color="#4b35c9" start={L(scene, 1, 0.62)} end={L(scene, 2, 0)}>3</Tx>
          <Tx x={64} y={490} color="#4b35c9" start={L(scene, 1, 0.58)} end={L(scene, 2, 0)}>4</Tx>
          <Seg a={Em} b={Cc} color={AMBER} w={14} start={L(scene, 2, 0.5)} end={L(scene, 3, 0.1)} />
          <Seg a={Cc} b={Fm} color={AMBER} w={14} start={L(scene, 2, 0.55)} end={L(scene, 3, 0.1)} />
          <Tx x={850} y={390} color={AMBER_D} start={L(scene, 2, 0.55)} end={L(scene, 3, 0.1)}>2</Tx>
          <Tx x={705} y={190} color={AMBER_D} start={L(scene, 2, 0.58)} end={L(scene, 3, 0.1)}>3</Tx>
          {ar > 0 && (
            <g opacity={ar} stroke={RED} strokeWidth={10} strokeLinecap="round" fill="none">
              <path d="M830,420 L830,520" /><path d="M805,495 L830,525 L855,495" />
              <path d="M580,275 L450,275" /><path d="M480,250 L450,275 L480,300" />
            </g>
          )}
        </Fig>
      </Svg>
      <Chip x={1040} y={30} start={0} color={C.violet} size={44}>test: midpoints</Chip>
      <TexRow x={1040} y={125} tex="\dfrac12\cdot6\cdot2=6" size={50} color="#07845a" start={L(scene, 1, 0.15)} />
      <TexRow x={1040} y={265} tex="\dfrac12\cdot4\cdot3=6" size={50} color="#4b35c9" start={L(scene, 1, 0.6)} />
      <TexRow x={1040} y={405} tex="\dfrac12\cdot2\cdot3=3" size={50} color={AMBER_D} start={L(scene, 2, 0.55)} />
      <Chip x={1450} y={450} start={L(scene, 2, 0.85)} color={RED} solid size={52}>too small</Chip>
      <Chip x={1040} y={570} start={L(scene, 3, 0.08)} color={RED} size={44}>corner C too small: E down, F left</Chip>
      <Chip x={1040} y={660} start={L(scene, 3, 0.7)} color={C.violet} solid size={60}>x = ?</Chip>
    </>
  );
};

// ============================================================ sol1-fraction
export const Fraction: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Fig g={MAIN} fa={{ abe: 0.3, fda: 0.3 }}>
        <Bk a={E} b={B} off={[-34, 0]} color="#07845a" start={L(scene, 0, 0.35)} label="4x" lx={790} ly={650} />
        <Bk a={D} b={F} off={[0, 34]} color="#4b35c9" start={L(scene, 2, 0.7)} label="6x" lx={269} ly={318} />
        <Bars start={L(scene, 3, 0.1)} pill={L(scene, 3, 0.6)} />
      </Fig>
    </Svg>
    <TexRow x={1040} y={85} tex="\dfrac12\cdot6\cdot4x=12x" start={L(scene, 1, 0.5)} color="#07845a" size={48} />
    <TexRow x={1040} y={225} tex="\dfrac12\cdot4\cdot DF=12x" start={L(scene, 2, 0.15)} size={48} color="#4b35c9" />
    <TexRow x={1040} y={365} tex="2\cdot DF=12x" start={L(scene, 2, 0.4)} size={48} />
    <TexRow x={1040} y={440} tex="DF=6x" start={L(scene, 2, 0.6)} size={48} />
  </>
);

// ============================================================ sol1-corner
export const Corner: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = ease(f, L(scene, 3, 0.55), 10);
  return (
    <>
      <Svg>
        <Fig g={MAIN} sides={0} fa={{ ecf: 0.3 }}>
          <Bk a={Cc} b={E} off={[34, 0]} color={AMBER_D} start={L(scene, 1, 0.3)} label="4(1 − x)" lx={945} ly={330} anchor="start" size={40} />
          <Bk a={F} b={Cc} off={[0, 34]} color={AMBER_D} start={L(scene, 1, 0.6)} label="6(1 − x)" lx={700} ly={300} size={46} />
          <Bars start={0} lit={ease(f, L(scene, 0, 0.2), 12)} />
        </Fig>
      </Svg>
      <TexRow x={1140} y={85} tex="\dfrac12\cdot4(1-x)\cdot6(1-x)" size={44} start={L(scene, 2, 0.15)} color={AMBER_D} />
      <TexRow x={1140} y={215} tex="=12(1-x)^2" size={48} start={L(scene, 2, 0.6)} color={AMBER_D} />
      {sw < 0.5 && <TexRow x={1140} y={300} tex="12(1-x)^2=12x" size={48} start={L(scene, 3, 0.1)} />}
      <TexRow x={1140} y={300} tex="\cancel{12}(1-x)^2=\cancel{12}x" size={48} start={L(scene, 3, 0.55)} color={RED} />
      <TexRow x={1140} y={395} tex="\boxed{(1-x)^2=x}" size={52} start={L(scene, 3, 0.75)} />
    </>
  );
};

// ============================================================ sol1-solve
export const Solve: SceneComponent = ({ scene }) => (
  <>
    <Svg><Fig g={MAIN} fa={{ abe: 0.15, ecf: 0.15, fda: 0.15 }} /></Svg>
    <TexRow x={1040} y={80} tex="(1-x)^2=x" size={46} start={0} color={C.muted} />
    <TexRow x={1040} y={155} tex="1-2x+x^2=x" size={48} start={L(scene, 0, 0.55)} />
    <TexRow x={1040} y={230} tex="x^2-3x+1=0" size={48} start={L(scene, 1, 0.55)} />
    <TexRow x={1040} y={305} tex="x=\dfrac{3\pm\sqrt{9-4}}{2}" size={48} start={L(scene, 2, 0.3)} end={L(scene, 2, 0.72)} />
    <TexRow x={1040} y={305} tex="x=\dfrac{3\pm\sqrt{5}}{2}" size={48} start={L(scene, 2, 0.72)} />
    <TexRow x={1040} y={445} tex="\cancel{x=\dfrac{3+\sqrt5}{2}}" size={48} color={RED} start={L(scene, 3, 0.2)} />
    <Chip x={1500} y={490} start={L(scene, 3, 0.45)} color={RED} size={46}>{'> 2, but x ≤ 1'}</Chip>
    <TexRow x={1040} y={600} tex="\boxed{x=\dfrac{3-\sqrt5}{2}}" size={48} start={L(scene, 3, 0.8)} color="#07845a" />
  </>
);

// ============================================================ sol1-area
export const Area: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out = 1 - ease(f, L(scene, 2, 0.05), 12);
  const g = pls(f, L(scene, 2, 0.3), 50);
  return (
    <>
      <Svg>
        <Fig g={MAIN} fa={{ abe: 0.3 * out, ecf: 0.3 * out, fda: 0.3 * out, aef: ease(f, L(scene, 2, 0.2), 12) * (0.3 + 0.25 * g) }} />
      </Svg>
      {(['abe', 'ecf', 'fda'] as const).map((k, i) => (
        <Chip key={k} x={CEN[k][0] + (k === 'fda' ? 4 : 0)} y={CEN[k][1] + (k === 'fda' ? 60 : k === 'abe' ? 16 : -20)} center start={L(scene, 0, 0.75) + i * 8} end={L(scene, 2, 0.05)} color={k === 'abe' ? '#07845a' : k === 'ecf' ? AMBER_D : '#4b35c9'} size={44}>
          <span style={{ fontWeight: 900 }}>18 − 6√5</span>
        </Chip>
      ))}
      <TexRow x={1040} y={80} tex="12x=12\cdot\dfrac{3-\sqrt5}{2}" size={48} start={L(scene, 0, 0.1)} />
      <TexRow x={1040} y={225} tex="=6(3-\sqrt5)=18-6\sqrt5" size={48} start={L(scene, 0, 0.45)} />
      <TexRow x={1040} y={305} tex="3(18-6\sqrt5)=54-18\sqrt5" size={48} start={L(scene, 1, 0.5)} />
      <TexRow x={1040} y={395} tex="24-(54-18\sqrt5)" size={48} start={L(scene, 2, 0.1)} />
      <TexRow x={1040} y={465} tex="=24-54+18\sqrt5" size={48} start={L(scene, 2, 0.5)} />
      <TexRow x={1040} y={540} tex="=18\sqrt5-30" size={56} start={L(scene, 2, 0.8)} color="#07845a" />
      <Reveal x={1040} y={670} w={800} start={L(scene, 2, 0.92)} chimeAt={L(scene, 2, 1) - 6}>
        <span>B</span><Tex tex="18\sqrt5-30" size={64} /><span style={{ fontSize: 40 }}>≈ 10.25</span>
      </Reveal>
    </>
  );
};
void Card; void BLUE;

