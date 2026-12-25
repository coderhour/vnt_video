import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { Answer } from '../../lib/ui';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { CHIME, Choices5, Chip, col, F, FormulaArrows, GX, GY, Graph, K, kf, Lbl, QCard, Slider, solveX, Svg, SwapRows, TexAt, TICK, U, V, win, Card, Mk } from './parts';

const L = at;

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const knob = kf(f, [[0, 1.3], [L(scene, 0, 0.9), 2.7]]);
  const q = ease(f, L(scene, 1, 0.12), 14);
  return (
    <>
      <FormulaArrows x={260} y={40} a1={ease(f, L(scene, 0, 0.35), 12)} a2={ease(f, L(scene, 0, 0.55), 12)} />
      <Svg>
        <Slider knob={knob} q={q} y={640} />
      </Svg>
    </>
  );
};

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => {
  const sh = [0.1, 0.3, 0.5, 0.68, 0.84].map((t) => L(scene, 2, t));
  return (
    <>
      <QCard x={100} y={90} w={1720} sw1={L(scene, 0, 0.35)} sw2={L(scene, 0, 0.75)} t1={L(scene, 1, 0.25)} t2={L(scene, 1, 0.55)} />
      <Choices5 x={100} y={620} show={() => 0} light={(i) => sh[i]} />
    </>
  );
};

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const bx = (x: number) => 360 + ((x - 1) / 8) * 1200;
  return (
    <>
      <TexAt x={960} y={30} w={1400} size={84} start={0} tex={`f(x)=${col(U, '2\\sqrt{x-1}')}+${col(V, '3\\sqrt{9-x}')}`} />
      <Svg>
        <Slider y={330} knob={6.4} />
        <g opacity={ease(f, t(1, 0.05), 12)}>
          <rect x={560} y={540} width={140} height={110} rx={26} fill={C.blue} />
          <text x={630} y={617} textAnchor="middle" fontSize={72} fontWeight={900} fill="#fff">x</text>
          <path d="M710 595 H830 M800 570 L832 595 L800 620" stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x={850} y={525} width={220} height={140} rx={30} fill={C.violetSoft} stroke={C.violet} strokeWidth={6} />
          <text x={960} y={620} textAnchor="middle" fontSize={78} fontWeight={900} fill={C.violet}>f</text>
          <path d="M1080 595 H1200 M1170 570 L1202 595 L1170 620" stroke={C.ink} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x={1220} y={540} width={260} height={110} rx={26} fill={K} />
          <text x={1350} y={617} textAnchor="middle" fontSize={68} fontWeight={900} fill="#fff">f(x)</text>
        </g>
        <path d={`M${bx(6.4)} 380 V470`} stroke={C.blue} strokeWidth={6} strokeDasharray="10 10" opacity={ease(f, t(1, 0.1), 10)} />
      </Svg>
      <Chip x={530} y={150} color={C.blue} size={52} start={t(0, 0.35)} end={t(1, 0.0)} solid>x: any real number, 1 to 9</Chip>
      <Chip x={600} y={700} color={C.primary} size={56} start={t(1, 0.6)} solid>count integer outputs</Chip>
    </>
  );
};

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard x={100} y={110} w={1250} size={44} />
    <Choices5 x={100} y={580} w={1250} size={58} show={() => 0} light={() => 0} />
    <Countdown scene={scene} seconds={5} x={1640} y={520} tick={TICK} />
  </>
);

// ============================================================ sol1-test
export const Sol1Test: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const pop = ease(f, t(6, 0.55), 18);
  const R = 1100;
  const lab = (x: number, y: number, s: string, a: number) => <text x={x} y={y} fontSize={46} fontWeight={900} fill={K} opacity={ease(f, a, 10)}>{s}</text>;
  return (
    <>
      <Svg>
        <Graph axes={ease(f, 2, 14)} dots={{ 1: ease(f, t(2, 0.4), 10), 9: ease(f, t(4, 0.75), 10), 5: ease(f, t(6, 0.55), 10) }} />
        {lab(GX(1) + 30, GY(F(1)) - 20, '3√8', t(2, 0.4))}
        {lab(GX(9) - 110, GY(F(9)) - 24, '2√8', t(4, 0.75))}
        {lab(GX(5) + 34, GY(10) - 14, '10', t(6, 0.55))}
        <circle cx={GX(5)} cy={GY(10)} r={17 + 55 * pop} fill="none" stroke={K} strokeWidth={8} opacity={pop > 0 && pop < 1 ? 1 - pop : 0} />
      </Svg>
      <TexAt x={R} y={105} w={780} align="left" size={52} start={t(0, 0.35)} tex={'f(1)=2\\sqrt{0}+3\\sqrt{8}=3\\sqrt{8}'} />
      <TexAt x={R} y={173} w={780} align="left" size={52} start={t(1, 0.3)} tex={'(3\\sqrt{8})^2=9\\cdot 8=72'} />
      <TexAt x={R} y={241} w={780} align="left" size={52} start={t(1, 0.65)} tex={'64<72<81'} />
      <TexAt x={R} y={309} w={780} align="left" size={52} start={t(2, 0.3)} tex={'8<f(1)<9'} />
      <TexAt x={R} y={395} w={780} align="left" size={52} start={t(3, 0.3)} tex={'f(9)=2\\sqrt{8}+3\\sqrt{0}=2\\sqrt{8}'} />
      <TexAt x={R} y={463} w={780} align="left" size={52} start={t(4, 0.1)} tex={'(2\\sqrt{8})^2=4\\cdot 8=32'} />
      <TexAt x={R} y={531} w={780} align="left" size={52} start={t(4, 0.4)} tex={'25<32<36'} />
      <TexAt x={R} y={599} w={780} align="left" size={52} start={t(4, 0.65)} tex={'5<f(9)<6'} />
      <TexAt x={R} y={685} w={500} align="left" size={52} start={t(5, 0.35)} tex={'f(5)=2\\sqrt{4}+3\\sqrt{4}'} />
      <TexAt x={1640} y={685} w={240} align="left" size={52} start={t(5, 0.7)} tex={'\\sqrt{4}=2'} />
      <TexAt x={R} y={765} w={780} align="left" size={52} start={t(6, 0.1)} tex={`=2\\cdot 2+3\\cdot 2=${col(K, '10')}`} />
    </>
  );
};

// ============================================================ sol1-glide
export const HITS = [10, 9, 8, 7, 6];
export const Sol1Glide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const hitT = (k: number) => t(1, 0.14 + 0.15 * k); // frame the rider reaches HITS[k]
  const r0 = kf(f, [[t(0, 0.05), 5], [t(0, 0.88), 9]]);
  const r1 = kf(f, [[t(1, 0.0), 9], [t(1, 0.09), 5], [hitT(0), 5], ...HITS.slice(1).map((n, i) => [hitT(i + 1), solveX(n)] as [number, number]), [t(1, 0.97), 9]]);
  const rider = f < t(1, 0) ? r0 : f < t(1, 0.99) ? r1 : null;
  const xe = f < t(1, 0) ? r0 : 9;
  const lit: Record<number, number> = {}, hits: Record<number, number> = {};
  HITS.forEach((n, k) => { lit[n] = ease(f, hitT(k), 8); hits[n] = ease(f, hitT(k), 8); });
  const qq = ease(f, t(2, 0.45), 12);
  return (
    <>
      <Svg>
        <Graph curves={[[5, xe]]} rider={rider} lit={lit} hits={hits} dots={{ 1: 1, 5: 1, 9: 1 }} q={{ 5: qq, 11: qq }} />
      </Svg>
      <Chip x={1100} y={90} color={C.blue} size={58} start={t(0, 0.45)} solid>no jumps</Chip>
      {HITS.map((n, k) => <Chip key={n} x={1100 + k * 150} y={300} color={K} size={64} start={hitT(k)} solid>{n}</Chip>)}
      <Chip x={1100} y={520} color={C.violet} size={58} start={t(2, 0.15)}>5 so far</Chip>
    </>
  );
};

// ============================================================ sol1-low
export const Sol1Low: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const R = 1100;
  const boxY = kf(f, [[0, 395], [t(2, 0.0), 395], [t(2, 0.12), 40]]);
  const lit: Record<number, number> = { 6: 1, 7: 1, 8: 1, 9: 1, 10: 1 };
  const x5 = ease(f, t(4, 0.8), 12);
  return (
    <>
      <Svg>
        <Graph curves={[[5, 9]]} lit={lit} hits={lit} dots={{ 1: 1, 5: 1, 9: 1 }} q={{ 5: 1 - x5, 11: 1 }} cross={{ 5: x5 }} />
      </Svg>
      {/* L0, L1: names, and u²+v² */}
      <div style={{ opacity: 1 - ease(f, t(2, 0.0), 8) }}>
        <TexAt x={R} y={40} w={780} align="left" size={60} start={t(0, 0.3)} tex={`${col(U, 'u')}=${col(U, '\\sqrt{x-1}')}`} />
        <TexAt x={R} y={125} w={780} align="left" size={60} start={t(0, 0.65)} tex={`${col(V, 'v')}=${col(V, '\\sqrt{9-x}')}`} />
        <TexAt x={R} y={215} w={380} align="left" size={56} start={t(1, 0.1)} tex={`${col(U, 'u^2')}=x-1`} />
        <TexAt x={1480} y={215} w={380} align="left" size={56} start={t(1, 0.2)} tex={`${col(V, 'v^2')}=9-x`} />
        <TexAt x={R} y={300} w={780} align="left" size={52} start={t(1, 0.35)} end={t(1, 0.62)} tex={`${col(U, 'u^2')}+${col(V, 'v^2')}=(x-1)+(9-x)`} />
        <TexAt x={R} y={300} w={780} align="left" size={52} start={t(1, 0.62)} tex={`${col(U, 'u^2')}+${col(V, 'v^2')}=(\\cancel{x}-1)+(9-\\cancel{x})`} />
      </div>
      <div style={{ position: 'absolute', left: R - 12, top: boxY, border: `6px solid ${K}`, borderRadius: 20, padding: '2px 26px', opacity: win(f, t(1, 0.8)), background: 'rgba(245,159,10,0.1)' }}>
        <Tex tex={`${col(U, 'u^2')}+${col(V, 'v^2')}=8`} size={60} />
      </div>
      {/* L2..L4 */}
      <TexAt x={R} y={140} w={780} align="left" size={56} start={t(2, 0.14)} tex={`f=${col(U, '2u')}+${col(V, '3v')}`} />
      <TexAt x={R} y={225} w={780} align="left" size={50} start={t(2, 0.45)} tex={`f^2=${col(U, '4u^2')}+12uv+${col(V, '9v^2')}`} />
      <TexAt x={R} y={310} w={780} align="left" size={48} start={t(3, 0.1)} tex={`f^2=(${col(U, '4u^2')}+${col(V, '4v^2')})+${col(V, '5v^2')}+12uv`} />
      <TexAt x={R} y={395} w={780} align="left" size={50} start={t(3, 0.55)} tex={`${col(U, '4u^2')}+${col(V, '4v^2')}=4\\cdot 8=32`} />
      <TexAt x={R} y={480} w={780} align="left" size={50} start={t(4, 0.12)} tex={`f^2=32+5v^2+12uv`} />
      <TexAt x={R} y={565} w={780} align="left" size={50} start={t(4, 0.35)} tex={`f^2\\ge 32>25`} />
      <Chip x={R} y={660} color={C.muted} size={48} start={t(4, 0.3)}>u, v ≥ 0</Chip>
      
    </>
  );
};

// ============================================================ sol1-high
export const Sol1High: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = (i: number, x: number) => L(scene, i, x);
  const R = 1100;
  const xl = 5 - 4 * ease(f, t(5, 0.45), 55);
  const c11 = ease(f, t(5, 0.85), 12);
  const lit: Record<number, number> = {};
  const hits: Record<number, number> = {};
  [6, 7, 8, 9, 10].forEach((n, k) => {
    const s = ease(f, t(6, 0.12 + 0.12 * k), 8);
    lit[n] = Math.max(0.2, s);
    hits[n] = 1;
  });
  const fadeL1 = win(f, t(1, 0.0), t(2, 0.0));
  const fade = (a: number, b: number) => win(f, a, b);
  return (
    <>
      <Svg>
        <Graph curves={[[5, 9], [xl, 5]]} lit={lit} hits={hits} dots={{ 1: 1, 5: 1, 9: 1 }} q={{ 5: 0, 11: 1 - c11 }} cross={{ 5: 1, 11: c11 }} />
        {[6, 7, 8, 9, 10].map((n, k) => (
          <g key={n} opacity={ease(f, t(6, 0.18 + 0.12 * k), 8)}>
            <circle cx={930} cy={GY(n)} r={26} fill={K} />
            <text x={930} y={GY(n) + 17} textAnchor="middle" fontSize={44} fontWeight={900} fill="#fff">{k + 1}</text>
          </g>
        ))}
      </Svg>
      <div style={{ position: 'absolute', left: R - 12, top: 40, border: `6px solid ${K}`, borderRadius: 20, padding: '2px 26px', background: 'rgba(245,159,10,0.1)' }}>
        <Tex tex={`${col(U, 'u^2')}+${col(V, 'v^2')}=8`} size={56} />
      </div>
      <div style={{ opacity: fade(t(0, 0.2), t(1, 0.0)) }}>
        <TexAt x={R} y={140} w={780} align="left" size={60} start={0} tex={'11^2=121\\ \\ ?'} />
      </div>
      <div style={{ opacity: fadeL1 }}>
        <SwapRows x={R} y={145} y2={350} start={t(1, 0.15)} arrows={t(1, 0.45)} />
      </div>
      {/* L2: squares */}
      <TexAt x={1080} y={150} w={780} align="left" size={48} start={t(2, 0.1)} end={t(3, 0.1)} tex={'\\begin{aligned}(2u+3v)^2&=4u^2+12uv+9v^2\\end{aligned}'} />
      <TexAt x={1080} y={150} w={780} align="left" size={48} start={t(3, 0.1)} tex={`(2u+3v)^2=4u^2\\,\\cancel{+12uv}+9v^2`} />
      <TexAt x={1080} y={235} w={780} align="left" size={48} start={t(2, 0.5)} end={t(3, 0.1)} tex={'\\begin{aligned}(3u-2v)^2&=9u^2-12uv+4v^2\\end{aligned}'} />
      <TexAt x={1080} y={235} w={780} align="left" size={48} start={t(3, 0.1)} tex={`(3u-2v)^2=9u^2\\,\\cancel{-12uv}+4v^2`} />
      <TexAt x={R} y={335} w={780} align="left" size={50} start={t(3, 0.5)} tex={'\\text{sum}=13u^2+13v^2'} />
      <TexAt x={R} y={425} w={780} align="left" size={50} start={t(4, 0.1)} tex={'=13\\cdot 8=104'} />
      <div style={{ position: 'absolute', left: R - 12, top: 515, border: `6px solid ${K}`, borderRadius: 20, padding: '2px 22px', opacity: win(f, t(4, 0.45)), background: 'rgba(245,159,10,0.1)' }}>
        <Tex tex={'f^2+(3u-2v)^2=104'} size={52} />
      </div>
      <div style={{ opacity: fade(t(5, 0.1), t(6, 0.0)) }}>
        <TexAt x={R} y={630} w={780} align="left" size={52} start={0} tex={'(3u-2v)^2\\ge 0'} />
      </div>
      <TexAt x={R} y={715} w={780} align="left" size={52} start={t(5, 0.3)} tex={'f^2\\le 104<121'} />
      <TexAt x={R} y={630} w={780} align="left" size={56} start={t(6, 0.1)} tex={`${col(K, '6,\\ 7,\\ 8,\\ 9,\\ 10')}`} />
      <Answer x={1740} y={735} value="D" start={t(6, 1)} chime={CHIME} />
    </>
  );
};

void [Card, Mk, Lbl];
