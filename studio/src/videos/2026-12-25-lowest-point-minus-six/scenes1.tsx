import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Answer, Confetti } from '../../lib/ui';
import { Arr, Axes, Card, CHIME, Choices5, Chip, Curve, Dot, GX, GY, keys, Lbl, Level, Mk, NEVER, QCard, Svg, TexAt, TICK, Tracker, Tray, Walk, Window, win } from './parts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';

const L = at;
const RX = 980; // right panel x
const Y0 = 200; // first row under the tracker
const dy = (i: number) => Y0 + 95 * i;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0);
  const w = ease(f, l1 + 4, 16);
  const pulse = f < l1 ? 9 * Math.abs(Math.sin(f / 9)) : 0;
  return (
    <>
      <Svg>
        <Axes ticks={[]} />
        <Window o={w} />
        <Curve a={4} winOn={w} />
        <Dot x={4} h={-12} color={C.violet} pulse={pulse} />
        <Dot x={3} h={-11} o={ease(f, l1 + 34, 10)} />
        <Arr x1={415} y1={818} x2={724} y2={796} color={C.violet} o={win(f, L(scene, 0, 0.3), l1)} w={7} />
      </Svg>
      <Lbl x={130} y={778} w={300} size={48} color={C.violet} start={L(scene, 0, 0.3)} end={l1}>turning point</Lbl>
      <Chip x={RX} y={330} color={C.green} size={60} solid start={l1 + 40}>lowest spot in the window?</Chip>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const marks = [L(scene, 1, 0.45), L(scene, 1, 0.85), L(scene, 2, 0.1)];
  return (
    <>
      <Svg>
        <Axes />
        <Window />
        <Curve a={4} />
        <Dot x={3} h={-11} />
      </Svg>
      <QCard x={940} y={90} w={940} size={46} marks={marks} />
      <Choices5 x={940} y={520} light={(i) => L(scene, 3, 0.08 + 0.19 * i)} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wOn = ease(f, L(scene, 1, 0.1), 14);
  const a = keys(f, [[10, -1], [50, 2], [95, 4], [140, 2]]);
  return (
    <>
      <Svg>
        <Axes ticks={wOn > 0.3 ? [0, 3] : []} />
        <Window o={wOn} />
        <Curve a={-1} thin o={ease(f, 40, 10)} id="g1" />
        <Curve a={2} thin o={ease(f, 85, 10)} id="g2" />
        <Curve a={4} thin o={ease(f, 130, 10)} id="g3" />
        <Curve a={a} winOn={wOn} />
        <Level h={-6} o={ease(f, L(scene, 2, 0.1), 14)} />
      </Svg>
      <Chip x={RX} y={250} color={C.violet} size={56} start={10} end={L(scene, 1, 0)}>pick a → get a curve</Chip>
      <Chip x={RX} y={250} color={C.amber} size={56} start={L(scene, 1, 0.1)}>window: x from 0 to 3</Chip>
      <Lbl x={110} y={GY(-6) - 58} w={200} size={48} color={C.red} start={L(scene, 2, 0.15)}>−6</Lbl>
      <Chip x={RX} y={420} color={C.green} size={56} solid start={L(scene, 2, 0.5)}>find every a, then add</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={940} y={90} w={940} size={46} />
    <Choices5 x={940} y={520} />
    <Countdown scene={scene} seconds={5} x={480} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-turn
export const SolTurn: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l5 = L(scene, 5, 0);
  const a = keys(f, [[l5 + 15, 2], [l5 + 100, -1], [l5 + 140, -1], [l5 + 158, 2], [l5 + 172, 2], [l5 + 192, 4]]);
  const t1 = L(scene, 2, 0.38), t2 = L(scene, 2, 0.7);
  const rowC = `x^2-2ax+a=(x-a)^2${f >= t1 ? '\\textcolor{#f59f0a}{-a^2}' : '-a^2'}${f >= t2 ? '\\textcolor{#7b61ff}{+a}' : '+a'}`;
  const lit = f < l5 + 105 ? -1 : f < l5 + 150 ? 0 : f < l5 + 178 ? 1 : 2;
  const rowEnd = l5;
  return (
    <>
      <Svg>
        <Axes />
        <Window />
        <Curve a={a} />
        <Dot x={a} h={a - a * a} color={C.violet} o={ease(f, L(scene, 3, 0.3), 10)} />
        <line x1={GX(2)} y1={GY(-2)} x2={GX(2)} y2={GY(0)} stroke={C.violet} strokeWidth={5} strokeDasharray="10 10" opacity={win(f, L(scene, 3, 0.45), l5)} />
      </Svg>
      <Lbl x={GX(2)} y={GY(0) - 90} w={150} align="center" size={48} color={C.violet} start={L(scene, 3, 0.55)} end={l5}>x = a</Lbl>
      <TexAt x={GX(2) - 150} y={GY(-2) + 22} w={300} size={52} color={C.violet} start={L(scene, 4, 0.45)} end={l5} tex="a-a^2" />
      <TexAt x={RX} y={120} start={L(scene, 0, 0.3)} end={rowEnd} tex="x^2-2ax+a" />
      <Chip x={RX} y={200} color={C.violet} size={44} start={L(scene, 0, 0.55)} end={rowEnd}>complete the square</Chip>
      <TexAt x={RX} y={300} start={L(scene, 1, 0.35)} end={rowEnd} tex="(x-a)^2=x^2-2ax+a^2" />
      <TexAt x={RX} y={410} size={48} start={L(scene, 2, 0.05)} end={rowEnd} tex={rowC} />
      <TexAt x={RX} y={520} start={L(scene, 3, 0.2)} end={rowEnd} tex={'(x-a)^2\\ge0,\\quad =0\\text{ at }x=a'} />
      <TexAt x={RX} y={640} start={L(scene, 4, 0.25)} end={rowEnd} color={C.violet} tex={'\\text{height}=a-a^2'} />
      <Tracker lit={lit} start={l5 + 10} />
    </>
  );
};

// ============================================================ sol1-left
export const SolLeft: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const jump = L(scene, 3, 0.35);
  const sw = ease(f, jump, 12);
  const walk = ease(f, L(scene, 1, 0.1), 110);
  const t1 = L(scene, 2, 0.45);
  const rowTex = f >= t1 ? '\\textcolor{#c4c8d2}{0^2-2a\\cdot0}+a=a' : '0^2-2a\\cdot0+a';
  return (
    <>
      <Svg>
        <Axes />
        <Window />
        <Level h={-6} />
        <Curve a={-1} o={1 - sw} id="c1" />
        <Curve a={-6} o={sw} id="c2" />
        <Dot x={-1} h={-2} color={C.violet} o={ease(f, L(scene, 0, 0.5), 10) * (1 - sw)} />
        <Walk a={-1} x0={-1} x1={3} p={walk} o={1 - ease(f, L(scene, 2, 0), 8)} />
        <Dot x={0} h={-1} o={ease(f, L(scene, 1, 0.55), 10) * (1 - sw)} />
        <Dot x={0} h={-6} o={sw} />
      </Svg>
      <Lbl x={110} y={GY(-6) - 58} w={200} size={48} color={C.red} start={0}>−6</Lbl>
      <Lbl x={GX(0) + 24} y={GY(-1) + 12} w={300} size={44} start={L(scene, 1, 0.6)} end={jump}>lowest spot</Lbl>
      <Tracker lit={0} start={-30} />
      <TexAt x={RX} y={dy(0)} start={L(scene, 0, 0.5)} tex="a\le0" />
      <TexAt x={RX} y={dy(1)} start={L(scene, 2, 0.05)} tex={rowTex} />
      <TexAt x={RX} y={dy(2)} start={L(scene, 3, 0.15)} tex="a=-6" />
      <TexAt x={RX} y={dy(3)} start={L(scene, 3, 0.45)} tex={'-6\\le0'} />
      <Mk x={RX + 230} y={dy(3) + 4} ok start={L(scene, 3, 0.55)} />
      <Tray items={[{ tex: '-6', start: L(scene, 3, 0.75) }]} />
    </>
  );
};

// ============================================================ sol1-middle
export const SolMiddle: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l4 = L(scene, 4, 0);
  const nx = (a: number) => 1000 + (800 / 7) * (a + 3);
  const NY = 480;
  const nl = win(f, l4 + 6);
  return (
    <>
      <Svg>
        <Axes />
        <Window />
        <Level h={-6} />
        <Curve a={2} />
        <Dot x={2} h={-2} color={C.violet} o={ease(f, L(scene, 0, 0.6), 10)} />
        <Dot x={2} h={-2} o={ease(f, L(scene, 1, 0.35), 10)} />
        <g opacity={nl}>
          <line x1={nx(-3)} y1={NY} x2={nx(4)} y2={NY} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          <line x1={nx(0)} y1={NY} x2={nx(3)} y2={NY} stroke={C.violet} strokeWidth={18} strokeLinecap="round" opacity={0.55} />
          <circle cx={nx(0)} cy={NY} r={17} fill="#fff" stroke={C.violet} strokeWidth={7} />
          <circle cx={nx(3)} cy={NY} r={17} fill="#fff" stroke={C.violet} strokeWidth={7} />
          <circle cx={nx(-2)} cy={NY} r={14} fill={C.red} />
          <text x={nx(0)} y={NY + 60} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>0</text>
          <text x={nx(3)} y={NY + 60} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>3</text>
          <text x={nx(-2)} y={NY + 60} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.red}>−2</text>
        </g>
      </Svg>
      <Lbl x={110} y={GY(-6) - 58} w={200} size={48} color={C.red} start={0}>−6</Lbl>
      <Tracker lit={1} start={-30} />
      <TexAt x={RX} y={dy(0)} start={L(scene, 0, 0.5)} tex="0<a<3" />
      <TexAt x={GX(2) - 150} y={GY(-2) + 22} w={300} size={52} color={C.violet} start={L(scene, 1, 0.55)} end={l4} tex="a-a^2" />
      <TexAt x={RX} y={dy(1)} start={L(scene, 2, 0.3)} end={l4} tex="a-a^2=-6" />
      <TexAt x={RX} y={dy(2)} start={L(scene, 2, 0.65)} end={l4} tex="a^2-a-6=0" />
      <TexAt x={RX} y={dy(3)} start={L(scene, 3, 0.1)} end={l4} tex="(a-3)(a+2)=0" />
      <TexAt x={RX} y={dy(4)} start={L(scene, 3, 0.55)} end={l4} tex={'a=3,\\quad a=-2'} />
      <TexAt x={nx(1.5)} y={NY - 100} w={500} align="center" size={52} color={C.violet} start={l4 + 14} tex="0<a<3" />
      <Mk x={nx(-2) - 28} y={NY - 110} ok={false} start={L(scene, 4, 0.25)} />
      <Lbl x={1860} y={NY + 100} w={900} align="right" size={44} color={C.muted} start={L(scene, 4, 0.55)}>3 is on the edge: case 3 checks it</Lbl>
      <Tray items={[{ tex: '-6', start: -40 }]} />
    </>
  );
};

// ============================================================ sol1-right
export const SolRight: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const jump = L(scene, 3, 0.45);
  const sw = ease(f, jump, 12);
  const walk = ease(f, L(scene, 1, 0.1), 110);
  const l4 = L(scene, 4, 0);
  const mk = L(scene, 4, 1);
  const dr = (i: number) => 190 + 88 * i;
  return (
    <>
      <Svg>
        <Axes />
        <Window />
        <Level h={-6} />
        <Curve a={4} o={1 - sw} id="c1" />
        <Curve a={3} o={sw} id="c2" />
        <Dot x={4} h={-12} color={C.violet} o={ease(f, L(scene, 0, 0.6), 10) * (1 - sw)} />
        <Walk a={4} x0={0} x1={3} p={walk} o={1 - ease(f, L(scene, 2, 0), 8)} />
        <Dot x={3} h={-11} o={ease(f, L(scene, 1, 0.6), 10) * (1 - sw)} />
        <Dot x={3} h={-6} o={sw} />
      </Svg>
      <Lbl x={110} y={GY(-6) - 58} w={200} size={48} color={C.red} start={0}>−6</Lbl>
      <Tracker lit={2} start={-30} />
      <TexAt x={RX} y={dr(0)} start={L(scene, 0, 0.5)} end={l4} tex={'a\\ge3'} />
      <TexAt x={RX} y={dr(1)} start={L(scene, 2, 0.3)} end={l4} tex={'3^2-2a\\cdot3+a'} />
      <TexAt x={RX} y={dr(2)} start={L(scene, 2, 0.65)} end={l4} tex={'=9-6a+a=9-5a'} />
      <TexAt x={RX} y={dr(3)} start={L(scene, 3, 0.1)} end={l4} tex={'9-5a=-6'} />
      <TexAt x={RX} y={dr(4)} start={L(scene, 3, 0.3)} end={l4} tex={'5a=15'} />
      <TexAt x={RX} y={dr(5)} start={L(scene, 3, 0.5)} end={l4} tex={'a=3'} />
      <TexAt x={RX + 330} y={dr(5)} start={L(scene, 3, 0.62)} end={l4} tex={'3\\ge3'} />
      <Mk x={RX + 540} y={dr(5) + 4} ok start={L(scene, 3, 0.7)} end={l4} />
      <TexAt x={RX} y={300} size={84} start={L(scene, 4, 0.35)} tex={f >= L(scene, 4, 0.61) ? '-6+3=-3' : '-6+3=\\phantom{-3}'} />
      <Tray items={[{ tex: '-6', start: -40 }, { tex: '3', start: L(scene, 3, 0.8) }]} />
      <Answer x={1500} y={560} value="B" start={mk} chime={CHIME} />
      <Confetti x={1500} y={560} start={mk} seed={11} />
    </>
  );
};

void [Card, NEVER, Tex];
