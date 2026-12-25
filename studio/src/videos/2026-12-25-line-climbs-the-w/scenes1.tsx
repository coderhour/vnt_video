import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { Arrow, CHIME, Choices5, Chip, Dot, HitDots, Lbl, Ln, P, P2, Plot, QCard, Ring, Row, Svg, TICK, WGraph, keys, lerpPf, pulse, win } from './parts';

const L = at;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = keys(f, [[0, -3], [80, 0], [140, 0], [220, -3]]);
  const ly = P(3.3, 3.3 + k)[1];
  return (
    <>
      <Svg>
        <Plot><WGraph /><Ln k={k} w={9} /></Plot>
        <Arrow x1={793} y1={ly + 100} x2={793} y2={ly + 26} w={9} />
      </Svg>
      <Lbl x={1000} y={170} size={80} weight={900} start={L(scene, 0, 0.6)}>Guess first!</Lbl>
      <Chip x={1000} y={320} color={C.violet} size={64} solid start={L(scene, 1, 0.3)}>one height?</Chip>
      <Chip x={1000} y={450} color={C.green} size={64} solid start={L(scene, 1, 0.5)}>more than one?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const marks = [L(scene, 1, 0.5), L(scene, 2, 0.35), L(scene, 3, 0.1)];
  return (
    <>
      <Svg><Plot><WGraph glow={pulse(f, L(scene, 1, 0.3))} /><Ln k={0} w={8 + 5 * pulse(f, L(scene, 2, 0.2))} /></Plot></Svg>
      <QCard x={930} y={105} w={950} size={46} marks={marks} />
      <Choices5 x={930} y={575} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = keys(f, [[L(scene, 0, 0.4), 0], [L(scene, 0, 0.7), 1.3], [L(scene, 0, 0.95), 0]]);
  const a = P(-1, k - 1), b = P(0, k - 1), c = P(0, k);
  const o = ease(f, L(scene, 0, 0.2), 12);
  return (
    <>
      <Svg>
        <Plot><WGraph /><Ln k={k} w={9} /></Plot>
        <g opacity={o}>
          <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={C.ink} strokeWidth={5} />
          <line x1={b[0]} y1={b[1]} x2={c[0]} y2={c[1]} stroke={C.ink} strokeWidth={5} />
        </g>
        <Arrow x1={793} y1={P(3.3, 3.3 + k)[1] + 100} x2={793} y2={P(3.3, 3.3 + k)[1] + 26} w={8} o={win(f, L(scene, 0, 0.45))} />
        <Arrow x1={793} y1={P(3.3, 3.3 + k)[1] + 26} x2={793} y2={P(3.3, 3.3 + k)[1] + 100} w={8} o={win(f, L(scene, 0, 0.45))} />
      </Svg>
      <div style={{ position: 'absolute', left: b[0] - 90, top: b[1] + 8, fontSize: 40, fontWeight: 800, opacity: o, whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.88)', padding: '0 8px', borderRadius: 8 }}>1 across</div>
      <div style={{ position: 'absolute', left: c[0] + 12, top: (b[1] + c[1]) / 2 - 24, fontSize: 40, fontWeight: 800, opacity: o, whiteSpace: 'nowrap', background: 'rgba(255,255,255,0.88)', padding: '0 8px', borderRadius: 8 }}>1 up</div>
      <Chip x={1000} y={150} color={C.violet} size={64} solid start={L(scene, 0, 0.1)}>slope 1: fixed</Chip>
      <Lbl x={1000} y={290} size={48} color={C.muted} start={L(scene, 0, 0.45)}>only k changes</Lbl>
      <Chip x={1000} y={430} color={C.violet} size={50} start={L(scene, 1, 0.1)}>1. find every height with 3 hits</Chip>
      <Chip x={1000} y={540} color={C.green} size={50} start={L(scene, 1, 0.55)}>2. add those k</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Svg><Plot><WGraph /><Ln k={0} w={8} /></Plot></Svg>
    <QCard x={930} y={105} w={950} size={38} tight />
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.82)', transformOrigin: '1400px 402px' }}><Countdown scene={scene} seconds={5} x={1400} y={662} tick={TICK} /></div>
  </>
);

// ============================================================ sol1-graph
export const SolGraph: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pf = lerpPf(P2, P, ease(f, L(scene, 3, 0.72), 36));
  const arms = ease(f, L(scene, 2, 0.2), 55);
  const mid = ease(f, L(scene, 3, 0.02), 12);
  const flip = ease(f, L(scene, 3, 0.3), 40);
  const dots = win(f, L(scene, 1, 0.1));
  return (
    <>
      <Svg>
        <Plot pf={pf} negDx={-26}>
          <WGraph pf={pf} arms={arms} mid={mid} flip={flip} />
          <Dot pf={pf} x={-2} y={0} color={C.primary} o={dots} r={13} />
          <Dot pf={pf} x={2} y={0} color={C.primary} o={dots} r={13} />
        </Plot>
      </Svg>
      <Row y={150} start={L(scene, 0, 0.5)} tex="x^2-4=0" />
      <Row y={270} start={L(scene, 1, 0.3)} tex="x=-2\text{ or }x=2" />
      <Row y={390} start={L(scene, 2, 0.15)} tex="x^2-4>0:\ \text{keep}" />
      <Row y={510} start={L(scene, 3, 0.4)} tex="\text{between: }4-x^2" color={C.primary} />
    </>
  );
};

// ============================================================ sol1-slide
const kSlide = (f: number, s: Parameters<typeof L>[0]) =>
  keys(f, [[0, -3], [L(s, 1, 0.05), -3], [L(s, 1, 0.5), -2], [L(s, 2, 0.05), -2], [L(s, 2, 0.55), 0], [L(s, 3, 0.05), 0], [L(s, 3, 0.55), 2]]);
export const SolSlide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = kSlide(f, scene);
  const n = f < L(scene, 1, 0.55) ? 0 : f < L(scene, 2, 0.6) ? 1 : f < L(scene, 3, 0.6) ? 2 : 3;
  const text = ['0 hits', '1 hit', '2 hits', '3 hits ✓'][n];
  return (
    <>
      <Svg>
        <Plot><WGraph /><Ln k={k} w={9} /><HitDots k={k} /><Ring x={-2} y={0} start={L(scene, 3, 0.6)} /></Plot>
      </Svg>
      <Chip x={1000} y={300} color={n === 3 ? C.green : C.violet} size={96} solid={n === 3} start={L(scene, 0, 0.5)}>{text}</Chip>
    </>
  );
};

// ============================================================ sol1-corner
export const SolCorner: SceneComponent = ({ scene }) => {
  return (
    <>
      <Svg>
        <Plot xt={[-2, 2, 1, 3]}>
          <WGraph /><Ln k={2} w={9} /><HitDots k={2} />
          <Ring x={-2} y={0} start={L(scene, 0, 0.3)} />
          <Ring x={1} y={3} start={L(scene, 2, 0.5)} />
          <Ring x={3} y={5} start={L(scene, 2, 0.5)} />
        </Plot>
      </Svg>
      <Lbl x={290} y={752} w={220} align="center" size={48} color={C.red} start={L(scene, 0, 0.4)}>(−2, 0)</Lbl>
      <Row y={130} start={L(scene, 1, 0)} tex="y=x+k" />
      <Row y={240} start={L(scene, 1, 0.2)} tex="0=-2+k" />
      <Row y={350} start={L(scene, 1, 0.55)} tex="k=2" color={C.green} size={64} />
      <Row y={500} start={L(scene, 2, 0.35)} tex="x=1:\ |1-4|=3=1+2" size={52} />
      <Row y={620} start={L(scene, 2, 0.6)} tex="x=3:\ |9-4|=5=3+2" size={52} />
    </>
  );
};

// ============================================================ sol1-four
export const SolFour: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = L(scene, 0, 0.4), b = L(scene, 2, 0.1);
  const k = keys(f, [[0, 2], [a, 2], [a + 45, 3], [b, 3], [b + 80, 17 / 4]]);
  const text = f < a + 30 ? '3 hits' : f < b + 70 ? '4 hits' : f < L(scene, 3, 0) ? '3 hits' : '3 hits ✓';
  const num = [-2.4155, -0.5, 3.4155].map((x) => P(x, x + 17 / 4));
  const off: [number, number][] = [[12, -92], [-44, -78], [-68, -24]];
  const a1 = P(-1.618, 1.382), a2 = P(0.618, 3.618);
  const ao = win(f, L(scene, 1, 0.15), L(scene, 2, 0));
  return (
    <>
      <Svg>
        <Plot><WGraph /><Ln k={k} w={9} /><HitDots k={k} /><Ring x={-0.5} y={17 / 4 - 0.5} start={b + 78} />
          <Arrow x1={a1[0] + 18} y1={a1[1] - 30} x2={a1[0] + 80} y2={a1[1] - 30} color={C.red} o={ao} />
          <Arrow x1={a2[0] - 18} y1={a2[1] + 30} x2={a2[0] - 80} y2={a2[1] + 30} color={C.red} o={ao} />
        </Plot>
      </Svg>
      <Chip x={1000} y={300} color={text.includes('✓') ? C.green : C.violet} size={96} solid={text.includes('✓')} start={L(scene, 0, 0.2)}>{text}</Chip>
      {[1, 2, 3].map((n, i) => <Lbl key={n} x={num[i][0] + off[i][0]} y={num[i][1] + off[i][1]} w={60} size={52} color={C.ink} start={L(scene, 3, 0.2 + i * 0.22)}>{n}</Lbl>)}
    </>
  );
};

// ============================================================ sol1-touch
export const SolTouch: SceneComponent = ({ scene }) => {
  const up = 100 * ease(useCurrentFrame(), L(scene, 3, 0), 15);
  return (
    <>
      <Svg><Plot><WGraph /><Ln k={17 / 4} w={9} /><HitDots k={17 / 4} /></Plot></Svg>
      <Row y={110} start={L(scene, 0, 0.4)} end={L(scene, 3, 0) - 6} tex="4-x^2=x+k" />
      <Row y={215 - up} start={L(scene, 1, 0.5)} tex="x^2+x+\textcolor{#7b61ff}{(k-4)}=0" />
      <Lbl x={960} y={325 - up} size={46} color={C.red} start={L(scene, 2, 0.3)}>perfect square = 0 → just one x</Lbl>
      <Row y={310} start={L(scene, 3, 0.45)} tex="(x+\dfrac12)^2=x^2+x+\textcolor{#7b61ff}{\dfrac14}" />
      <Row y={470} start={L(scene, 4, 0.15)} tex="\textcolor{#7b61ff}{k-4}=\textcolor{#7b61ff}{\dfrac14}" />
      <Row y={640} start={L(scene, 4, 0.6)} tex="k=4+\dfrac14=\dfrac{17}{4}" color={C.green} size={58} />
      <Lbl x={466} y={338} w={300} align="right" size={48} color={C.ink} start={L(scene, 4, 0.7)}>x = −1/2</Lbl>
    </>
  );
};

// ============================================================ sol1-answer
export const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = keys(f, [[0, 17 / 4], [L(scene, 0, 0.2), 17 / 4], [L(scene, 0, 0.2) + 40, 19 / 4]]);
  const two = ease(f, L(scene, 1, 0.1), 10);
  return (
    <>
      <Svg>
        <Plot>
          <WGraph />
          <Ln k={k} w={9} o={1 - two} /><HitDots k={k} o={1 - two} />
          <Ln k={2} w={10} color={C.green} o={two} /><Ln k={17 / 4} w={10} color={C.green} o={two} />
        </Plot>
      </Svg>
      <Chip x={1000} y={130} color={C.violet} size={80} start={L(scene, 0, 0.45)} end={L(scene, 1, 0)}>2 hits</Chip>
      <Chip x={960} y={140} color={C.green} size={64} solid start={L(scene, 1, 0.25)}>k = 2</Chip>
      <Chip x={1220} y={140} color={C.green} size={64} solid start={L(scene, 1, 0.4)}>k = 17/4</Chip>
      <Chip x={960} y={275} color={C.green} size={54} start={L(scene, 1, 0.6)}>more than one ✓</Chip>
      <Row y={420} start={L(scene, 2, 0.05)} tex="2=\dfrac84" size={52} />
      <Row y={600} start={L(scene, 2, 0.4)} tex="\dfrac84+\dfrac{17}4=\dfrac{25}4" size={60} />
      <Answer x={1740} y={700} value="D" start={L(scene, 2, 0.88)} chime={CHIME} />
    </>
  );
};
