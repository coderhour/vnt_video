import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Answer, Check, Confetti } from '../../lib/ui';
import { Arr, Axes, Card, CHIME, Chip, Curve, Dot, GX, GY, keys, Lbl, Level, lowAt, lowest, MapAxes, MapCurve, MapGeom, MAP_BIG, MAP_SMALL, MDot, Mk, MX, MY, QCard, Svg, TexAt, TICK, Tracker, Tray, win, Window } from './parts';
import { C } from '../../lib/theme';
import { Choices5 } from './parts';

const L = at;
const RX = 980;
const dy = (i: number) => 200 + 95 * i;

// ============================================================ sol2-map
export const Sol2Map: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g: MapGeom = MAP_SMALL;
  const p1 = ease(f, L(scene, 2, 0.2), 130);
  const p2 = ease(f, L(scene, 4, 0.1), 130);
  const p3 = ease(f, L(scene, 6, 0.3), 100);
  const l4 = L(scene, 4, 0), l5 = L(scene, 5, 0), l6 = L(scene, 6, 0);
  // slider a: glides from 2 to -8, then follows the map pieces
  let a: number;
  if (f < L(scene, 2, 0.2)) a = keys(f, [[L(scene, 1, 0.7), 2], [L(scene, 2, 0.2), -8]]);
  else if (f < l4) a = -8 + 8 * p1;
  else if (f < l5) a = 3 * p2;
  else if (f < l6) a = 3;
  else a = 3 + 1.6 * p3;
  const aMap = f < l6 ? a : Math.min(3 + 2 * p3, 4.6);
  const low = lowest(a);
  const showDot = f >= L(scene, 2, 0.15);
  const glow = win(f, L(scene, 1, 0.1), L(scene, 1, 0.9));
  return (
    <>
      <Svg>
        <Axes />
        <Window />
        <Curve a={a} />
        <Dot x={low.x} h={low.h} o={showDot && low.h > -14 ? 1 : 0} />
        <MapAxes g={g} glow={glow} />
        <MapCurve g={g} p1={p1} p2={p2} p3={p3} />
        <MDot g={g} a={aMap} h={lowAt(aMap)} o={showDot ? 1 : 0} />
        <MDot g={g} a={0} h={0} color={C.primary} o={ease(f, L(scene, 3, 0.3), 10)} />
        <MDot g={g} a={1} h={0} color={C.primary} o={ease(f, L(scene, 3, 0.65), 10)} />
        <MDot g={g} a={0.5} h={0.25} ring color={C.amber} o={ease(f, L(scene, 4, 0.7), 10)} />
        <MDot g={g} a={2} h={-2} color={C.primary} o={ease(f, L(scene, 5, 0.25), 10)} />
        <MDot g={g} a={3} h={-6} color={C.primary} o={ease(f, L(scene, 5, 0.7), 10)} />
        <line x1={MX(g, 3)} y1={MY(-6)} x2={MX(g, 4)} y2={MY(-6)} stroke={C.muted} strokeWidth={6} opacity={win(f, L(scene, 6, 0.7))} />
        <line x1={MX(g, 4)} y1={MY(-6)} x2={MX(g, 4)} y2={MY(-11)} stroke={C.muted} strokeWidth={6} opacity={win(f, L(scene, 6, 0.75))} />
        <MDot g={g} a={4} h={-11} color={C.primary} o={ease(f, L(scene, 6, 0.8), 10)} />
        {/* mirror arrows around the hill top, then a falling arrow */}
        <Arr x1={MX(g, 0.5) - 75} y1={MY(0) - 80} x2={MX(g, 0.5) - 35} y2={MY(0) - 80} color={C.amber} w={6} o={win(f, L(scene, 4, 0.75), l5)} />
        <Arr x1={MX(g, 0.5) + 75} y1={MY(0) - 80} x2={MX(g, 0.5) + 35} y2={MY(0) - 80} color={C.amber} w={6} o={win(f, L(scene, 4, 0.75), l5)} />
        <Arr x1={MX(g, 1.2) + 20} y1={MY(0) + 30} x2={MX(g, 2.2)} y2={MY(-1.6) + 14} color={C.red} w={6} o={win(f, L(scene, 4, 0.88), l5)} />
      </Svg>
      <TexAt x={1230} y={315} w={100} size={56} color={C.violet} start={L(scene, 2, 0.5)} tex="a" />
      <TexAt x={1665} y={150} w={300} size={48} color={C.violet} start={L(scene, 3, 0.2)} tex="a-a^2" />
      <TexAt x={1050} y={620} start={L(scene, 3, 0.4)} end={l5} size={52} tex="0-0^2=0" />
      <TexAt x={1050} y={700} start={L(scene, 3, 0.75)} end={l5} size={52} tex="1-1^2=0" />
      <Lbl x={1290} y={92} w={300} size={48} color={C.amber} start={L(scene, 4, 0.65)} end={l5}>top at ½</Lbl>
      <TexAt x={1050} y={620} start={L(scene, 5, 0.2)} end={l6} size={52} tex="2-2^2=-2" />
      <TexAt x={1050} y={700} start={L(scene, 5, 0.65)} end={l6} size={52} tex="3-3^2=-6" />
      <TexAt x={1330} y={540} w={400} size={52} color={C.violet} start={L(scene, 6, 0.35)} tex="9-5a" />
      <Lbl x={1740} y={720} w={420} align="right" size={44} color={C.muted} start={L(scene, 6, 0.8)}>+1 across, −5</Lbl>
    </>
  );
};

// ============================================================ sol2-hits
export const Sol2Hits: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = MAP_BIG;
  const lv = ease(f, L(scene, 1, 0.1), 14);
  const dr = ease(f, L(scene, 2, 0.15), 20);
  return (
    <>
      <Svg>
        <MapAxes g={g} />
        <MapCurve g={g} />
        <Arr x1={MX(g, -4.4)} y1={MY(-3.5)} x2={MX(g, -1.2)} y2={MY(-0.3)} color={C.green} o={ease(f, L(scene, 0, 0.25), 12)} />
        <Arr x1={MX(g, 3.35) + 60} y1={MY(-7.5)} x2={MX(g, 4.05) + 60} y2={MY(-11)} color={C.amber} o={ease(f, L(scene, 0, 0.7), 12)} />
        <line x1={MX(g, -8)} y1={MY(-6)} x2={MX(g, 5)} y2={MY(-6)} stroke={C.red} strokeWidth={5} strokeDasharray="14 12" opacity={lv} />
        <MDot g={g} a={-6} h={-6} ring color={C.red} o={ease(f, L(scene, 1, 0.45), 10)} />
        <MDot g={g} a={3} h={-6} ring color={C.red} o={ease(f, L(scene, 1, 0.7), 10)} />
        <line x1={MX(g, -6)} y1={MY(-6)} x2={MX(g, -6)} y2={MY(0) + (MY(-6) - MY(0)) * (1 - dr)} stroke={C.green} strokeWidth={6} strokeDasharray="8 8" opacity={dr > 0 ? 1 : 0} />
        <line x1={MX(g, 3)} y1={MY(-6)} x2={MX(g, 3)} y2={MY(0) + (MY(-6) - MY(0)) * (1 - dr)} stroke={C.green} strokeWidth={6} strokeDasharray="8 8" opacity={dr > 0 ? 1 : 0} />
      </Svg>
      <Lbl x={MX(g, -8) + 14} y={MY(-6) - 58} w={200} size={48} color={C.red} start={L(scene, 1, 0.15)}>−6</Lbl>
      <Lbl x={MX(g, -6) + 14} y={MY(0) + 14} w={200} size={56} color={C.green} start={L(scene, 2, 0.3)}>−6</Lbl>
      <Lbl x={MX(g, 3) + 14} y={MY(0) + 14} w={200} size={56} color={C.green} start={L(scene, 2, 0.45)}>3</Lbl>
      <TexAt x={260} y={640} size={68} start={L(scene, 2, 0.75)} tex={'-6+3=-3'} />
      <Card x={200} y={740} w={640} start={L(scene, 3, 0.15)} border={C.violet} size={44}>cases → find each a</Card>
      <Card x={900} y={740} w={640} start={L(scene, 3, 0.45)} border={C.green} size={44}>map → none missed</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = ease(f, L(scene, 2, 0.1), 12);
  const c0 = ease(f, L(scene, 0, 0.1), 10) * (1 - ease(f, L(scene, 1, 0), 10));
  const c1 = ease(f, L(scene, 1, 0.1), 10) * (1 - ease(f, L(scene, 2, 0), 10));
  const l4 = L(scene, 4, 0);
  return (
    <>
      <Svg>
        <Axes />
        <Window />
        <Level h={-6} o={ease(f, 0, 10)} />
        <Curve a={-6} o={c0} id="t0" />
        <Curve a={3} o={c1} id="t1" />
        <Dot x={0} h={-6} o={c0} />
        <Dot x={3} h={-6} o={c1} />
        <Curve a={-2} o={sw} id="t2" />
        <Dot x={-2} h={-6} color={C.red} o={ease(f, L(scene, 3, 0.45), 10)} />
        <Dot x={0} h={-2} o={ease(f, L(scene, 3, 0.8), 10)} />
      </Svg>
      <Choices5 x={940} y={100} markB={0} light={(i) => (i === 0 ? L(scene, 0, 0.1) : i === 4 ? L(scene, 1, 0.1) : i === 2 ? L(scene, 2, 0.1) : i === 3 ? L(scene, 4, 0.1) : 1e9)} />
      <Card x={940} y={250} w={900} start={L(scene, 0, 0.25)} end={L(scene, 1, 0)} border={C.red} size={48}>✗ left edge only: a = −6</Card>
      <Card x={940} y={365} w={900} start={L(scene, 0, 0.6)} end={L(scene, 1, 0)} border={C.red} size={48}>missing a = 3</Card>
      <Card x={940} y={250} w={900} start={L(scene, 1, 0.25)} end={L(scene, 2, 0)} border={C.red} size={48}>✗ right edge only: a = 3</Card>
      <Card x={940} y={365} w={900} start={L(scene, 1, 0.6)} end={L(scene, 2, 0)} border={C.red} size={48}>missing a = −6</Card>
      <TexAt x={940} y={270} start={L(scene, 2, 0.3)} end={L(scene, 4, 0)} tex={'a^2-a-6=0\\ \\Rightarrow\\ a=-2\\ ?'} />
      <Lbl x={110} y={GY(-6) - 58} w={200} size={48} color={C.red} start={0}>−6</Lbl>
      <Lbl x={GX(-2) - 80} y={GY(-6) + 24} w={400} size={48} color={C.red} start={L(scene, 3, 0.5)} end={l4}>−6 here</Lbl>
      <Lbl x={GX(0) + 25} y={GY(-2) + 6} w={420} size={48} color={C.green} start={L(scene, 3, 0.85)} end={l4}>lowest −2</Lbl>
      <Card x={940} y={250} w={900} start={L(scene, 4, 0.25)} border={C.red} size={48}>✗ 3 + (−2) = 1</Card>
      <Card x={940} y={365} w={900} start={L(scene, 4, 0.6)} border={C.red} size={48}>−2 fails the window check</Card>
    </>
  );
};

// ============================================================ variant-q
export const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const wr = keys(f, [[L(scene, 0, 0.35), 3], [L(scene, 0, 0.8), 5]]);
  return (
    <>
      <Svg>
        <Axes ticks={[0]} />
        <Window wr={wr} label />
        <Curve a={2} wr={wr} />
        <Level h={-12} o={ease(f, L(scene, 1, 0.55), 14)} />
      </Svg>
      <Lbl x={110} y={GY(-12) - 58} w={200} size={48} color={C.red} start={L(scene, 1, 0.6)}>−12</Lbl>
      <QCard x={940} y={90} w={940} variant size={46} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Axes ticks={[0]} />
      <Window wr={5} label />
      <Curve a={2} wr={5} />
      <Level h={-12} />
    </Svg>
    <Lbl x={110} y={GY(-12) - 58} w={200} size={48} color={C.red} start={0}>−12</Lbl>
    <QCard x={940} y={60} w={940} variant size={46} />
    <Countdown scene={scene} seconds={5} x={1410} y={620} tick={TICK} />
  </>
);

// ============================================================ variant-a
export const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const lit = f < l(1) ? 0 : f < l(3) ? 1 : 2;
  const s1 = ease(f, l(1, 0.05), 12); // -12 -> 4
  const s2 = ease(f, l(3, 0.35), 12); // 4 -> 37/9
  const mk = l(5, 1);
  const aC = 37 / 9;
  const rowsEnd = [l(1), l(3), l(5)];
  return (
    <>
      <Svg>
        <Axes ticks={[0]} />
        <Window wr={5} label />
        <Level h={-12} />
        <Curve a={-12} wr={5} o={1 - s1} id="c1" />
        <Curve a={4} wr={5} o={s1 * (1 - s2)} id="c2" />
        <Curve a={aC} wr={5} o={s2} id="c3" />
        <Dot x={0} h={-12} o={ease(f, l(0, 0.5), 10) * (1 - s1)} />
        <Dot x={4} h={-12} o={ease(f, l(2, 0.1), 10) * (1 - s2)} />
        <Dot x={aC} h={aC - aC * aC} color={C.red} o={ease(f, l(4, 0.45), 10)} />
      </Svg>
      <Lbl x={110} y={GY(-12) - 58} w={200} size={48} color={C.red} start={0}>−12</Lbl>
      <Lbl x={110} y={GY(-12) + 8} w={420} size={40} color={C.red} start={l(4, 0.5)}>lower spot is inside</Lbl>
      <Tracker lit={lit} w={['a \u2264 0', '0 < a < 5', 'a \u2265 5']} start={-30} />
      {/* case 1 */}
      <TexAt x={RX} y={dy(0)} start={l(0, 0.1)} end={rowsEnd[0]} tex="a=-12" />
      <TexAt x={RX} y={dy(1)} start={l(0, 0.55)} end={rowsEnd[0]} tex={'-12\\le0'} />
      <Mk x={RX + 290} y={dy(1) + 4} ok start={l(0, 0.65)} end={rowsEnd[0]} />
      {/* case 2 */}
      <TexAt x={RX} y={dy(0)} start={l(1, 0.1)} end={rowsEnd[1]} tex="a-a^2=-12" />
      <TexAt x={RX} y={dy(1)} start={l(1, 0.3)} end={rowsEnd[1]} tex="a^2-a-12=0" />
      <TexAt x={RX} y={dy(2)} start={l(1, 0.5)} end={rowsEnd[1]} tex="(a-4)(a+3)=0" />
      <TexAt x={RX} y={dy(3)} start={l(1, 0.75)} end={rowsEnd[1]} tex={'a=4,\\quad a=-3'} />
      <TexAt x={RX} y={dy(4)} start={l(2, 0.1)} end={rowsEnd[1]} tex={'0<4<5'} />
      <Mk x={RX + 310} y={dy(4) + 4} ok start={l(2, 0.2)} end={rowsEnd[1]} />
      <TexAt x={RX + 430} y={dy(4)} start={l(2, 0.55)} end={rowsEnd[1]} tex={'-3<0'} />
      <Mk x={RX + 690} y={dy(4) + 4} ok={false} start={l(2, 0.65)} end={rowsEnd[1]} />
      {/* case 3 */}
      <TexAt x={RX} y={dy(0)} start={l(3, 0.1)} end={rowsEnd[2]} tex={'5^2-2a\\cdot5+a'} />
      <TexAt x={RX} y={dy(1)} start={l(3, 0.3)} end={rowsEnd[2]} tex={'=25-10a+a=25-9a'} />
      <TexAt x={RX} y={dy(2)} start={l(3, 0.5)} end={rowsEnd[2]} tex={'25-9a=-12'} />
      <TexAt x={RX} y={dy(3)} start={l(4, 0.05)} end={rowsEnd[2]} tex={'9a=37'} />
      <TexAt x={RX} y={dy(4)} start={l(4, 0.3)} end={rowsEnd[2]} tex={'a=\\dfrac{37}{9}\\approx4.1'} />
      <TexAt x={RX + 540} y={dy(4)} start={l(4, 0.65)} end={rowsEnd[2]} tex={'4.1<5'} />
      <Mk x={RX + 800} y={dy(4) + 4} ok={false} start={l(4, 0.75)} end={rowsEnd[2]} />
      <TexAt x={RX} y={300} size={84} start={l(5, 0.35)} tex={f >= l(5, 0.83) ? '-12+4=-8' : '-12+4=\\phantom{-8}'} />
      <Tray items={[{ tex: '-12', start: l(0, 0.85) }, { tex: '4', start: l(2, 0.35) }]} />
      <Answer x={1500} y={560} value="−8" start={mk} chime={CHIME} />
      <Confetti x={1500} y={560} start={mk} seed={23} />
    </>
  );
};

// ============================================================ recap
const Mini: React.FC<{ x: number; y: number; ta: number; label: string; start: number }> = ({ x, y, ta, label, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  const lx = (u: number) => x + (u + 1.5) * 40;
  const U = (u: number) => y + 210 - 6 * (u - ta) * (u - ta); // a U on screen: arms go up
  const pts = (u0: number, u1: number) => Array.from({ length: 41 }, (_, i) => { const u = u0 + ((u1 - u0) * i) / 40; return `${lx(u).toFixed(1)},${U(u).toFixed(1)}`; }).join(' ');
  const ug = Math.min(Math.max(ta, 0), 3);
  return (
    <g opacity={o}>
      <clipPath id={`mini-${label}`}><rect x={x} y={y} width={280} height={240} rx={16} /></clipPath>
      <rect x={x} y={y} width={280} height={240} rx={16} fill="#fff" stroke={C.line} strokeWidth={3} />
      <g clipPath={`url(#mini-${label})`}>
        <rect x={lx(0)} y={y} width={lx(3) - lx(0)} height={240} fill={C.amber} opacity={0.16} />
        <line x1={lx(0)} y1={y} x2={lx(0)} y2={y + 240} stroke={C.amber} strokeWidth={5} />
        <line x1={lx(3)} y1={y} x2={lx(3)} y2={y + 240} stroke={C.amber} strokeWidth={5} />
        <polyline points={pts(-1.5, 5.5)} fill="none" stroke={C.violet} strokeWidth={4} opacity={0.35} />
        <polyline points={pts(0, 3)} fill="none" stroke={C.violet} strokeWidth={9} strokeLinecap="round" />
      </g>
      <circle cx={lx(ug)} cy={U(ug)} r={13} fill={C.green} stroke="#fff" strokeWidth={4} />
    </g>
  );
};

export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = ease(f, L(scene, 0, 0.3), 10);
  const mini = L(scene, 1, 0.1);
  return (
    <>
      <Svg>
        <Axes />
        <Window />
        <Curve a={4} />
        <Dot x={4} h={-12} color={C.violet} o={ease(f, 4, 10)} />
        <Mini x={RX - 20} y={270} ta={-0.9} label="left" start={mini} />
        <Mini x={RX + 300} y={270} ta={1.5} label="inside" start={mini + 12} />
        <Mini x={RX + 620} y={270} ta={4.3} label="right" start={mini + 24} />
      </Svg>
      <Lbl x={GX(4)} y={GY(-12) - 120} w={80} align="center" size={110} color={C.violet} start={4} end={L(scene, 1, 0)}>?</Lbl>
      <Card x={RX - 20} y={100} w={900} start={L(scene, 0, 0.25)} border={C.violet} size={52}>Where is the turning point?</Card>
      <Lbl x={RX + 120} y={520} w={300} align="center" size={44} color={C.muted} start={mini + 4}>left</Lbl>
      <Lbl x={RX + 440} y={520} w={300} align="center" size={44} color={C.muted} start={mini + 16}>inside</Lbl>
      <Lbl x={RX + 760} y={520} w={300} align="center" size={44} color={C.muted} start={mini + 28}>right</Lbl>
      <Lbl x={RX - 20} y={590} w={880} size={44} color={C.green} start={L(scene, 1, 0.3)}>green = the lowest spot in the window</Lbl>
      <Check x={RX - 20} y={690} start={L(scene, 1, 0.55)}>Does the answer fit its case?</Check>
      <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
      <div style={{ display: 'none', opacity: q }} />
    </>
  );
};

void [Chip, lowAt, QCard, Level, Choices5, Tracker, Tray];
