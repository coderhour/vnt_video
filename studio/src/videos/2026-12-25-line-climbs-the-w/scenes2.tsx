import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { Answer, Mark } from '../../lib/ui';
import { BOX3, CHIME, Card, Choices5, Chip, Curve, Dot, HitDots, Lbl, Ln, P, P3, P4, P5, Plot, Ring, Row, Seg, Svg, TICK, WGraph, Wf, hits, keys, pulse, win } from './parts';

const L = at;
const G = (x: number) => Wf(x) - x; // |x^2 - 4| - x

// ============================================================ sol2-flat
export const Sol2Flat: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = keys(f, [[L(scene, 0, 0.6), 0], [L(scene, 1, 0.15), 1]]);
  const xs = hits(3);
  const v = ease(f, L(scene, 1, 0.25), 12);
  const cl = ease(f, L(scene, 2, 0.1), 10);
  return (
    <>
      <Svg>
        <Plot pf={P5}>
          {xs.map((x, i) => <Seg pf={P5} key={i} a={[x, 0]} b={[x, 8.5]} dash o={v * (1 - cl)} />)}
          <WGraph pf={P5} t={t} />
          <Ln pf={P5} k={3} s={1 - t} w={9} />
          {xs.map((x, i) => <Dot pf={P5} key={i} x={x} y={(1 - t) * x + 3} />)}
          <Dot pf={P5} x={-2} y={2} color={C.green} r={13} o={cl} /><Dot pf={P5} x={2} y={-2} color={C.green} r={13} o={cl} />
        </Plot>
      </Svg>
      <Row y={150} start={L(scene, 0, 0.4)} tex="|x^2-4|=x+k" />
      <Row y={270} start={L(scene, 0, 0.7)} tex="|x^2-4|-x=k" color={C.primary} />
      <Row y={430} start={L(scene, 2, 0.15)} tex="\text{left corner: }0-(-2)=2" />
      <Row y={540} start={L(scene, 2, 0.55)} tex="\text{right corner: }0-2=-2" />
      <Lbl x={290} y={494} w={100} align="center" size={52} color={C.green} start={L(scene, 2, 0.15)}>2</Lbl>
      <Lbl x={694} y={738} w={100} size={52} color={C.green} start={L(scene, 2, 0.55)}>−2</Lbl>
    </>
  );
};

// ============================================================ sol2-top
export const Sol2Top: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = ease(f, L(scene, 0, 0.1), 12);
  const d = ease(f, L(scene, 1, 0.3), 10);
  const ax = ease(f, L(scene, 2, 0.35), 10);
  const top = ease(f, L(scene, 3, 0.5), 10);
  const tp = P5(-0.5, 17 / 4);
  return (
    <>
      <Svg>
        <Plot pf={P5}>
          <Curve pf={P5} fn={G} lo={-2} hi={2} color={C.amber} w={22} o={0.4 * g} />
          <WGraph pf={P5} t={1} />
          <Dot pf={P5} x={-2} y={2} color={C.green} r={12} /><Dot pf={P5} x={2} y={-2} color={C.green} r={12} />
          <Seg pf={P5} a={[-3.4, 4]} b={[4, 4]} dash o={d} />
          <Dot pf={P5} x={-1} y={4} color={C.red} o={d} /><Dot pf={P5} x={0} y={4} color={C.red} o={d} />
          <Seg pf={P5} a={[-0.5, -2]} b={[-0.5, 8.5]} color={C.violet} dash w={6} o={ax} />
          <Seg pf={P5} a={[-0.5, 3.3]} b={[-1, 3.3]} color={C.violet} w={7} o={ax} /><Seg pf={P5} a={[-0.5, 3.3]} b={[0, 3.3]} color={C.violet} w={7} o={ax} />
          <Dot pf={P5} x={-0.5} y={17 / 4} color={C.green} r={13} o={top} />
        </Plot>
      </Svg>
      <Lbl x={tp[0] + 80} y={tp[1] - 100} w={200} align="center" size={54} color={C.green} start={L(scene, 3, 0.7)}>17/4</Lbl>
      <Row y={110} start={L(scene, 0, 0.3)} tex="4-x^2-x=4-x(x+1)" size={52} />
      <Row y={220} start={L(scene, 1, 0.35)} tex="x(x+1)=0:\ x=-1\text{ or }x=0" size={52} />
      <Row y={325} start={L(scene, 2, 0.45)} tex="\text{top: }x=-\dfrac12" size={52} />
      <Row y={485} start={L(scene, 3, 0.1)} tex="(-\dfrac12)(\dfrac12)=-\dfrac14" size={52} />
      <Row y={650} start={L(scene, 3, 0.45)} tex="4-(-\dfrac14)=\dfrac{17}4" color={C.green} size={58} />
    </>
  );
};

// ============================================================ sol2-answer
const STRIP: [string, string, boolean][] = [['above 17/4', '2', false], ['k = 17/4', '3', true], ['2 < k < 17/4', '4', false], ['k = 2', '3', true], ['−2 < k < 2', '2', false], ['k = −2', '1', false], ['below −2', '0', false]];
export const Sol2Answer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = keys(f, [[0, -1], [L(scene, 0, 0.25), 2], [L(scene, 0, 0.45), 2], [L(scene, 0, 0.7), 17 / 4], [L(scene, 1, 0), 17 / 4]]);
  const st = win(f, L(scene, 0, 0.3), L(scene, 2, 0));
  return (
    <>
      <Svg>
        <Plot pf={P5}>
          <WGraph pf={P5} t={1} />
          <Ln pf={P5} k={k} s={0} w={9} />
          {hits(k).map((x, i) => <Dot pf={P5} key={i} x={x} y={k} />)}
        </Plot>
        <g opacity={st}>
          {STRIP.map(([h, n, hi], i) => (
            <g key={i}>
              <rect x={950} y={185 + i * 62} width={900} height={54} rx={16} fill={hi ? 'rgba(33,196,93,0.16)' : '#fff'} stroke={hi ? C.green : C.line} strokeWidth={4} />
              <text x={985} y={185 + i * 62 + 40} fontSize={44} fontWeight={800} fill={hi ? C.green : C.ink}>{h}</text>
              <text x={1760} y={185 + i * 62 + 41} fontSize={50} fontWeight={900} fill={hi ? C.green : C.violet} textAnchor="middle">{n}</text>
            </g>
          ))}
        </g>
      </Svg>
      <Lbl x={950} y={118} size={40} color={C.muted} start={L(scene, 0, 0.3)} end={L(scene, 2, 0)}>height k</Lbl>
      <Lbl x={1660} y={118} size={40} color={C.muted} start={L(scene, 0, 0.3)} end={L(scene, 2, 0)}>hits</Lbl>
      <Row y={630} start={L(scene, 1, 0.15)} tex="2+\dfrac{17}4=\dfrac{25}4" size={62} color={C.green} />
      <Chip x={960} y={200} color={C.violet} size={50} start={L(scene, 2, 0.35)}>see the hits move → slide</Chip>
      <Chip x={960} y={320} color={C.primary} size={50} start={L(scene, 2, 0.6)}>compare heights → flatten</Chip>
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ s: Parameters<typeof L>[0]; i: number; to: number; label: string; tex: string }> = ({ s, i, to, label, tex }) => (
  <Card x={940} y={270} w={940} border={C.red} start={L(s, i, 0.1)} end={L(s, to, 0)}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
      <span style={{ color: C.red, fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>Choice {label}</span>
      <Tex tex={tex} size={56} />
    </div>
  </Card>
);
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (a: number, b: number) => win(f, L(scene, a, 0), L(scene, b, 0));
  const lit = [L(scene, 0, 0.1), L(scene, 2, 0.1), L(scene, 3, 0.1), NEVERF, L(scene, 5, 0.1)];
  const oM2 = w(1, 2), oT = w(2, 3), o1 = win(f, L(scene, 3, 0.6), L(scene, 5, 0)), oG = win(f, L(scene, 5, 0));
  const cut = ease(f, L(scene, 5, 0.55), 12);
  return (
    <>
      <Svg>
        <Plot negDx={18 - 36 * o1}>
          <WGraph />
          <Ring x={2} y={0} start={L(scene, 0, 0.3)} color={C.red} />
          <Ln k={-2} o={oM2} w={9} /><HitDots k={-2} o={oM2} />
          <Ln k={17 / 4} o={oT} w={9} /><HitDots k={17 / 4} o={oT} />
          <Ring x={-2} y={0} start={L(scene, 2, 0.4)} color={C.red} />
          <Ln k={1} o={o1} w={9} /><HitDots k={1} o={o1} />
          <Ln k={2} color={C.green} o={oG} w={9} /><Ln k={17 / 4} color={C.green} o={oG} w={9} />
        </Plot>
      </Svg>
      <Choices5 x={930} y={110} lit={(i) => lit[i]} size={46} />
      <TrapCard s={scene} i={0} to={2} label="A" tex="\dfrac{17}4+(-2)=\dfrac94" />
      <TrapCard s={scene} i={2} to={3} label="B" tex="\dfrac{17}4" />
      <TrapCard s={scene} i={3} to={5} label="C" tex="\dfrac{17}4+1=\dfrac{21}4" />
      <Card x={940} y={270} w={940} border={C.red} start={L(scene, 5, 0.1)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
          <span style={{ color: C.red, fontSize: 50, fontWeight: 900, whiteSpace: 'nowrap' }}>Choice E</span>
          {cut < 0.5 ? <Tex tex="\dfrac{17}4+2+2=\dfrac{33}4" size={56} /> : <Tex tex="\dfrac{17}4+2+\textcolor{#ef4343}{\underline{2}}=\dfrac{33}4" size={56} />}
        </div>
      </Card>
      <Chip x={1000} y={470} color={C.violet} size={72} start={L(scene, 1, 0.45)} end={L(scene, 2, 0)}>k = −2: 1 hit</Chip>
      <Chip x={1000} y={470} color={C.violet} size={72} start={L(scene, 4, 0.35)} end={L(scene, 5, 0)}>k = 1: 2 hits</Chip>
      <Lbl x={1000} y={470} size={52} color={C.red} start={L(scene, 2, 0.45)} end={L(scene, 3, 0)}>touching line only</Lbl>
      <Lbl x={120} y={752} w={420} size={48} color={C.red} start={L(scene, 2, 0.45)} end={L(scene, 3, 0)}>forgot k = 2</Lbl>
      <Lbl x={1000} y={470} size={52} color={C.red} start={L(scene, 5, 0.6)}>each k counts once</Lbl>
    </>
  );
};
const NEVERF = 1e9;

// ============================================================ variant
const VarFig: React.FC<{ glowL?: number; glowW?: number }> = ({ glowL = 0, glowW = 0 }) => {
  const w3 = (x: number) => Math.abs(x * x - 9);
  return (
    <Svg>
      <Plot pf={P3} box={BOX3} xt={[-3, 3]} yt={[9]}>
        <Curve pf={P3} fn={w3} lo={-6} hi={6} corners={[-3, 3]} color={C.amber} w={24} o={0.4 * glowW} />
        <Curve pf={P3} fn={w3} lo={-6} hi={6} corners={[-3, 3]} />
        <Ln pf={P3} k={0} s={2} w={8 + 6 * glowL} />
      </Plot>
    </Svg>
  );
};
const VarCard: React.FC<{ y: number; size: number; marks?: number[] }> = ({ y, size, marks = [1e9, 1e9, 1e9] }) => (
  <div style={{ position: 'absolute', left: 930, top: y, width: 950, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div>The line <Mark on={marks[0]}><Tex tex="y=2x+k" size={size} /></Mark> meets <Mark on={marks[1]}><Tex tex="y=|x^2-9|" size={size} /></Mark> at exactly three points.</div>
    <div><Mark on={marks[2]}>What is the sum of all such <Tex tex="k" size={size} />?</Mark></div>
  </div>
);
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <VarFig glowL={pulse(f, L(scene, 0, 0.45))} glowW={pulse(f, L(scene, 1, 0.45))} />
      <VarCard y={150} size={50} marks={[L(scene, 0, 0.45), L(scene, 1, 0.45), L(scene, 2, 0.2)]} />
    </>
  );
};
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <VarFig />
    <VarCard y={105} size={44} />
    <Countdown scene={scene} seconds={5} x={1400} y={640} tick={TICK} />
  </>
);

// ============================================================ variant-solve
const G9 = (x: number) => Math.abs(x * x - 9) - 2 * x;
export const VariantSolve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const d2 = ease(f, L(scene, 2, 0.25), 10);
  const top = ease(f, L(scene, 3, 0.15), 10);
  const lines = ease(f, L(scene, 3, 0.45), 12);
  return (
    <>
      <Svg>
        <Plot pf={P4} box={BOX3} xt={[-3, 3]} yt={[9]}>
          <Curve pf={P4} fn={G9} lo={-6} hi={6} corners={[-3, 3]} />
          <Dot pf={P4} x={-3} y={6} color={C.green} r={13} o={ease(f, L(scene, 0, 0.45), 10)} />
          <Dot pf={P4} x={3} y={-6} color={C.muted} r={13} />
          <Seg pf={P4} a={[-5.2, 9]} b={[6, 9]} dash o={d2} />
          <Dot pf={P4} x={-2} y={9} color={C.red} o={d2} /><Dot pf={P4} x={0} y={9} color={C.red} o={d2} />
          <Seg pf={P4} a={[-1, -4]} b={[-1, 12]} color={C.violet} dash w={6} o={d2} />
          <Dot pf={P4} x={-1} y={10} color={C.green} r={13} o={top} />
          <Ln pf={P4} k={6} s={0} color={C.green} w={8} o={lines} /><Ln pf={P4} k={10} s={0} color={C.green} w={8} o={lines} />
        </Plot>
      </Svg>
      <Chip x={232} y={752} color={C.muted} size={40} start={L(scene, 0, 0.75)}>right corner: 1 hit</Chip>
      <Row y={110} start={L(scene, 0, 0.5)} tex="0-2(-3)=6" />
      <Row y={220} start={L(scene, 1, 0.4)} tex="9-x^2-2x=9-x(x+2)" size={52} />
      <Row y={330} start={L(scene, 2, 0.15)} tex="x(x+2)=0:\ x=-2\text{ or }x=0" size={52} />
      <Row y={430} start={L(scene, 2, 0.7)} tex="\text{top: }x=-1" size={52} />
      <Row y={530} start={L(scene, 3, 0.1)} tex="9-(-1)(1)=9+1=10" />
      <Row y={650} start={L(scene, 3, 0.72)} tex="6+10=16" color={C.green} size={70} />
      <Answer x={1700} y={760} value="16" start={L(scene, 3, 0.88)} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const nums = ['2', '3', '4', '3', '2'];
  return (
    <>
      <Svg>
        <Plot>
          <WGraph />
          <Ln k={2} color={C.green} w={9} /><Ln k={17 / 4} color={C.green} w={9} />
          <Ring x={-2} y={0} start={L(scene, 0, 0.35)} />
          <Ring x={-0.5} y={3.75} start={L(scene, 0, 0.7)} />
          <Dot x={-2} y={0} color={C.red} o={ease(f, L(scene, 0, 0.35), 8)} /><Dot x={-0.5} y={3.75} color={C.red} o={ease(f, L(scene, 0, 0.7), 8)} />
        </Plot>
      </Svg>
      <Lbl x={960} y={150} size={52} color={C.red} start={L(scene, 0, 0.3)}>corners</Lbl>
      <Lbl x={960} y={250} size={52} color={C.red} start={L(scene, 0, 0.65)}>touching a curve</Lbl>
      <Lbl x={960} y={400} size={48} color={C.muted} start={L(scene, 1, 0.05)}>hits as the line climbs</Lbl>
      {nums.map((n, i) => (
        <Chip key={i} x={960 + i * 175} y={490} color={i === 1 || i === 3 ? C.green : C.violet} size={70} solid={i === 1 || i === 3} start={L(scene, 1, 0.15 + i * 0.14)}>{n}</Chip>
      ))}
      <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};
