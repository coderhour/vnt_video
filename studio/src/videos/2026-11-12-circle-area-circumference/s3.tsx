import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Disc, Ln, Rim, Slices } from './figs';
import { EarthFig, FigR } from './s1';
import { AMB, BLU, BOTT, Chip, DISC, Eq, GRN, Lbl, Mk, SKY, SLATE, Tag, TexAt, TOPT, VIO, pulse, tAa, tCc, tR, tr, td } from './parts';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const Red = C.red;

const TC: Pt = [420, 500];
const TCR = 190;

const ClipDisc: React.FC<{ c: Pt; r: number }> = ({ c, r }) => (
  <>
    <clipPath id="trapclip">
      <circle cx={c[0]} cy={c[1]} r={r} />
    </clipPath>
    <g clipPath="url(#trapclip)" stroke={C.muted} strokeWidth={1.8} opacity={0.7}>
      {Array.from({ length: 13 }, (_, i) => {
        const o = (i - 6) * (r / 6);
        return (
          <g key={i}>
            <line x1={c[0] + o} y1={c[1] - r} x2={c[0] + o} y2={c[1] + r} />
            <line x1={c[0] - r} y1={c[1] + o} x2={c[0] + r} y2={c[1] + o} />
          </g>
        );
      })}
    </g>
  </>
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out2 = at(scene, 1, 0.0);
  const out3 = at(scene, 2, 0.0);
  const s2 = f >= out2 && f < out3;
  const s5 = f >= out3;
  const FR: Pt = [420, 500];
  return (
    <>
      <Stage>
        {!s2 && !s5 && (
          <g opacity={F(f, 0, 10)}>
            <Disc c={TC} r={TCR} fill={DISC} />
            <Ln a={[TC[0] - TCR, TC[1]]} b={[TC[0] + TCR, TC[1]]} color={SKY} w={6} />
            <Ln a={TC} b={[TC[0] + TCR, TC[1]]} color={VIO} w={8} p={F(f, at(scene, 0, 0.55), 14)} />
            <circle cx={TC[0]} cy={TC[1]} r={8} fill={C.ink} />
          </g>
        )}
        {s2 && (
          <g opacity={F(f, out2, 10)}>
            <Disc c={TC} r={TCR} fill={DISC} />
            <ClipDisc c={TC} r={TCR} />
            <Disc c={TC} r={TCR} stroke={SLATE} sw={2.5} />
          </g>
        )}
        {s5 && <FigR c={FR} k={40} ring={1} labels={1} lblR="5" lblr="3" o={F(f, out3, 10)} sw={0.9} />}
        {f >= at(scene, 3, 0.3) && (
          <g opacity={F(f, at(scene, 3, 0.3), 12)}>
            <circle cx={1700} cy={380} r={100} fill="rgba(239,67,67,0.12)" stroke={Red} strokeWidth={5} />
            <Ln a={[1700, 380]} b={[1800, 380]} color={Red} w={6} />
          </g>
        )}
      </Stage>
      {/* trap 1 */}
      <div style={{ opacity: 1 - F(f, out2, 10) }}>
        <Tag x={900} y={140} start={0} color={Red} size={46}>Trap 1: the diameter</Tag>
        <TexAt p={[TC[0], TC[1] + 60]} tex={td('10')} size={64} o={F(f, at(scene, 0, 0.12), 8)} />
        <Eq x={900} y={250} start={at(scene, 0, 0.3)} tex={'\\pi \\cdot 10^2 = 100\\pi'} size={68} color={Red} />
        <Mk x={1560} y={268} ok={false} start={at(scene, 0, 0.45)} />
        <Eq x={900} y={370} start={at(scene, 0, 0.55)} tex={`${tr('r')} = 10 \\div 2 = 5`} size={68} />
        <Eq x={900} y={490} start={at(scene, 0, 0.75)} tex={'\\pi \\cdot 5^2 = 25\\pi'} size={68} />
        <Mk x={1440} y={508} ok start={at(scene, 0, 0.9)} />
      </div>
      {/* trap 2 */}
      <div style={{ opacity: F(f, out2, 10) * (1 - F(f, out3, 10)) }}>
        <Tag x={900} y={140} start={out2 + 1} color={Red} size={46}>Trap 2: mixing up the formulas</Tag>
        <Tag x={900} y={250} start={at(scene, 1, 0.45)} color={BLU} size={50}>area → squared</Tag>
        <Eq x={900} y={370} start={at(scene, 1, 0.65)} tex={`${tAa('A')} = \\pi ${tr('r')}^2`} size={68} />
        <Eq x={900} y={490} start={at(scene, 1, 0.85)} tex={`${tCc('C')} = 2\\pi ${tr('r')}`} size={68} />
      </div>
      {/* trap 3 */}
      <div style={{ opacity: F(f, out3, 10) }}>
        <Tag x={900} y={140} start={out3 + 1} color={Red} size={46}>Trap 3: the ring</Tag>
        <Eq x={900} y={240} start={at(scene, 2, 0.45)} tex={`\\pi(${tR('R')} - ${tr('r')})^2`} size={68} color={Red} />
        <Mk x={1330} y={258} ok={false} start={at(scene, 2, 0.7)} />
        <Eq x={900} y={350} start={at(scene, 3, 0.1)} tex={'5 - 3 = 2'} size={64} color={Red} />
        <Eq x={900} y={450} start={at(scene, 3, 0.3)} tex={'\\pi \\cdot 2^2 = 4\\pi'} size={64} color={Red} />
        <Mk x={1290} y={466} ok={false} start={at(scene, 3, 0.5)} />
        <TexAt p={[1700, 530]} tex="4\pi" size={60} color={Red} o={F(f, at(scene, 3, 0.5), 10)} />
        <Eq x={900} y={580} start={at(scene, 3, 0.75)} tex={'\\pi(25 - 9) = 16\\pi'} size={68} />
        <Mk x={1590} y={598} ok start={at(scene, 3, 0.9)} />
      </div>
    </>
  );
};

// ---------- Pro tips ----------
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const EC: Pt = [560, 470];
  const earth = 1;
  const grow = F(f, at(scene, 0, 0.55), 30);
  const a45 = (r: number): Pt => [EC[0] + r * Math.cos(Math.PI / 4), EC[1] - r * Math.sin(Math.PI / 4)];
  const kk = F(f, at(scene, 3, 0.2), 14);
  const dC = F(f, at(scene, 3, 0.3), 30);
  const four = F(f, at(scene, 3, 0.85), 14);
  const ar = F(f, at(scene, 4, 0.0), 12);
  const c1: Pt = [460, 480];
  const c2: Pt = [1000, 480];
  const hl = pulse(f, at(scene, 2, 0.45), at(scene, 2, 0.9));
  return (
    <>
      <Stage>
        <g opacity={earth}>
          <EarthFig cx={EC[0]} cy={EC[1]} grow={grow} />
          <Ln a={EC} b={a45(300)} color={AMB} w={7} p={F(f, at(scene, 0, 0.3), 14)} />
          <Ln a={a45(300)} b={a45(330)} color={AMB} w={14} p={grow} />
          <circle cx={EC[0]} cy={EC[1]} r={9} fill={C.ink} />
          <Lbl p={[a45(150)[0] - 26, a45(150)[1] - 36]} text="R" size={60} color={AMB} o={F(f, at(scene, 0, 0.35), 8)} />
          <Lbl p={[a45(345)[0] + 54, a45(345)[1] - 16]} text="+1" size={56} color={AMB} o={grow} />
        </g>
        {/* coin and belt icons */}
        {earth > 0 && (
          <g opacity={F(f, at(scene, 2, 0.5), 12) * earth}>
            <circle cx={1190} cy={600} r={38} fill="#fde68a" stroke={SLATE} strokeWidth={2} />
            <circle cx={1190} cy={600} r={58} fill="none" stroke={GRN} strokeWidth={5} />
            <circle cx={1190} cy={600} r={38} fill="none" stroke={GRN} strokeWidth={5} opacity={0.5} />
            <circle cx={1580} cy={600} r={32} fill="#e8edf5" stroke={SLATE} strokeWidth={2} />
            <circle cx={1700} cy={600} r={32} fill="#e8edf5" stroke={SLATE} strokeWidth={2} />
            <line x1={1580} y1={568} x2={1700} y2={568} stroke={SLATE} strokeWidth={5} />
            <line x1={1580} y1={632} x2={1700} y2={632} stroke={SLATE} strokeWidth={5} />
            <path d="M 1580 568 A 32 32 0 0 0 1580 632" fill="none" stroke={GRN} strokeWidth={5} />
            <path d="M 1700 632 A 32 32 0 0 0 1700 568" fill="none" stroke={GRN} strokeWidth={5} />
          </g>
        )}
        {earth < 1 && (
          <g opacity={1 - earth}>
            <circle cx={c1[0]} cy={c1[1]} r={100} fill={`rgba(60,131,246,${0.22 * four})`} stroke={SLATE} strokeWidth={2} />
            <circle cx={c2[0]} cy={c2[1]} r={200} fill={`rgba(60,131,246,${0.22 * four})`} stroke={SLATE} strokeWidth={2} />
            <Rim c={c1} r={100} p={dC} />
            <Rim c={c2} r={200} p={dC} />
            <Ln a={c1} b={[c1[0] + 100, c1[1]]} color={VIO} w={6} p={kk} />
            <Ln a={c2} b={[c2[0] + 200, c2[1]]} color={VIO} w={6} p={kk} />
            <circle cx={c1[0]} cy={c1[1]} r={7} fill={C.ink} />
            <circle cx={c2[0]} cy={c2[1]} r={7} fill={C.ink} />
          </g>
        )}
      </Stage>
      <div style={{ opacity: earth }}>
        <Eq x={1000} y={170} start={at(scene, 1, 0.3)} tex={`2\\pi(${tR('R')} + 1) = ${tCc('2\\pi')}${tR('R')} + 2\\pi`} size={56} />
        <Tag x={1000} y={290} start={at(scene, 2, 0.3)} color={GRN} size={50}>
          <Tex tex="\text{extra} = 2\pi" size={54} color="#fff" />
        </Tag>
        <TexAt p={[1190, 700]} tex="+2\pi" size={56} color={GRN} o={F(f, at(scene, 2, 0.55), 10)} />
        <TexAt p={[1640, 700]} tex="+4 \to +8\pi" size={56} color={GRN} o={F(f, at(scene, 2, 0.75), 10)} />
        <div style={{ display: 'none' }}>{hl}</div>
      </div>
      <div style={{ display: 'none' }}>{<Disc c={EC} r={1} />}{four}</div>
    </>
  );
};

// ---------- Summary ----------
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const c: Pt = [330, 330];
  const rc: Pt = [1560, 330];
  const k4 = g(2, 0.1);
  const X0 = 150;
  const GYm = 700;
  const rm = 34;
  const Tm = 2 * Math.PI * rm;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 120, width: 1800, height: 720, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Stage>
        <circle cx={c[0]} cy={c[1]} r={140} fill={DISC} stroke={SLATE} strokeWidth={2} opacity={g(0, 0.0)} />
        <Rim c={c} r={140} p={g(0, 0.2)} />
        <Ln a={c} b={[c[0] + 140, c[1]]} color={VIO} w={6} p={g(0, 0.3)} />
        <circle cx={c[0]} cy={c[1]} r={7} fill={C.ink} />
        <FigR c={rc} k={26} ring={1} labels={g(1, 0.3)} sw={0.7} o={g(1, 0.0)} />
        {/* L4 icons */}
        <g opacity={k4}>
          <line x1={X0 - 10} y1={GYm} x2={X0 + Tm + 2 * rm + 20} y2={GYm} stroke={SLATE} strokeWidth={2} />
          <line x1={X0} y1={GYm} x2={X0 + Tm} y2={GYm} stroke={GRN} strokeWidth={5} />
          <circle cx={X0 + Tm} cy={GYm - rm} r={rm} fill="rgba(60,131,246,0.10)" stroke={C.muted} strokeWidth={2} />
          {[0, 1, 2].map((i) => (
            <line key={i} x1={X0 + i * 2 * rm + 3} y1={GYm - 14} x2={X0 + (i + 1) * 2 * rm - 3} y2={GYm - 14} stroke={SKY} strokeWidth={6} strokeLinecap="round" />
          ))}
        </g>
        <g opacity={k4}>
          <Slices g={{ r: 60, cx: 720, cy: GYm - 62, x0: 0, base: 0 }} prog={() => 0} />
          <path d="M 800 650 L 860 650 M 840 630 L 860 650 L 840 670" fill="none" stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
          <rect x={900} y={GYm - 120} width={Math.PI * 60} height={120} fill="rgba(60,131,246,0.28)" stroke={SLATE} strokeWidth={2} />
          <line x1={900} y1={GYm - 120} x2={900 + Math.PI * 60} y2={GYm - 120} stroke={GRN} strokeWidth={6} />
          <line x1={900} y1={GYm} x2={900 + Math.PI * 60} y2={GYm} stroke={GRN} strokeWidth={6} />
        </g>
      </Stage>
      <Eq x={620} y={150} start={at(scene, 0, 0.4)} tex={`${tCc('C')} = 2\\pi ${tr('r')}`} size={104} />
      <Eq x={620} y={310} start={at(scene, 0, 0.75)} tex={`${tAa('A')} = \\pi ${tr('r')}^2`} size={104} />
      <TexAt p={[1560, 590]} tex={`\\pi(${tR('R')}^2 - ${tr('r')}^2)`} size={60} o={g(1, 0.4)} />
      <Tag x={620} y={470} start={at(scene, 0, 0.9)} color={VIO} size={44}>radius first (halve the diameter)</Tag>
      <TexAt p={[X0 + Tm / 2 + 110, 600]} tex="\pi" size={56} o={k4} />
      <Tag x={100} y={750} start={at(scene, 2, 0.2)} color={VIO} size={42}>Area → radius</Tag>
      <Tag x={560} y={750} start={at(scene, 2, 0.5)} color={GRN} size={42}>
        <Tex tex="+1\text{ radius} \to +2\pi\text{ of belt}" size={42} color="#fff" />
      </Tag>
      <Tag x={1340} y={750} start={at(scene, 2, 0.8)} color={BLU} size={42}>Ring: no radius needed</Tag>
      <SignOff start={at(scene, 3, 0.6)} text="Now go find some circles!" />
      <div style={{ display: 'none' }}>
        {AMB}
        {BLU}
        {BOTT}
        {TOPT}
        <Chip x={0} y={0} start={0}>x</Chip>
        <Lbl p={[0, 0]} text="" />
        {fadeUp(0, 0).opacity as number}
      </div>
    </>
  );
};
