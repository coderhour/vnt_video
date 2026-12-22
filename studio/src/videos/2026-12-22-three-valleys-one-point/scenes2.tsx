import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import type { SceneComponent } from '../../lib/Explainer';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Axis, Bracket, Houses, Pin } from './geo';
import { Badge, Chip, GOLD, GOLD_D, GREEN, L, Lbl, PURPLE, RED, Svg, TexRow, px, win } from './parts';
import { TwoRows } from './rows';

// ============================================================ sol1-sym
const GX = (s: number) => 130 + s * 80;
const GY = (g: number) => 780 - g * 2.2;
const Gf = (s: number) => range(20).reduce((a, i) => a + Math.abs(s - (i + 1)), 0);
const GPATH = range(211).map((i) => `${i === 0 ? 'M' : 'L'} ${GX(i / 10).toFixed(1)} ${GY(Gf(i / 10)).toFixed(1)}`).join(' ');

export const Sym: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sw = ease(f, L(scene, 0, 0.3), 36);
  const swapOut = 1 - ease(f, L(scene, 1, 0.1), 10);
  const reveal = ease(f, L(scene, 1, 0.12), 60);
  const g2 = ease(f, L(scene, 2, 0.1), 16);
  const gOff = 1 - ease(f, L(scene, 3, 0.0), 10);
  const mv = ease(f, L(scene, 3, 0.3), 36);
  const pinsIn = ease(f, L(scene, 3, 0.0), 10);
  const A: [number, number] = [4, 142], B: [number, number] = [16, 130];
  const xPos = 4 + 6 * mv, yPos = 16 - 6 * mv;
  return (
    <>
      <Svg>
        <defs>
          <clipPath id="gclip"><rect x={0} y={0} width={130 + reveal * 1700} height={1080} /></clipPath>
        </defs>
        <g opacity={ease(f, L(scene, 1, 0.05), 10) * (1 - 0.7 * ease(f, L(scene, 4, 0.0), 10))}>
          <Axis y={780} ox={130} u={80} fs={36} />
          <path d={GPATH} fill="none" stroke={C.blue} strokeWidth={8} strokeLinejoin="round" clipPath="url(#gclip)" />
          {reveal > 0.99 && (
            <>
              <circle cx={GX(10)} cy={GY(100)} r={11} fill={C.blue} />
              <circle cx={GX(11)} cy={GY(100)} r={11} fill={C.blue} />
              <circle cx={GX(0)} cy={GY(210)} r={11} fill={C.blue} />
              <circle cx={GX(21)} cy={GY(210)} r={11} fill={C.blue} />
            </>
          )}
        </g>
        {/* line 2: chord */}
        <g opacity={g2 * gOff}>
          <line x1={GX(A[0])} y1={GY(A[1])} x2={GX(B[0])} y2={GY(B[1])} stroke={RED} strokeWidth={6} />
          <circle cx={GX(A[0])} cy={GY(A[1])} r={13} fill={RED} />
          <circle cx={GX(B[0])} cy={GY(B[1])} r={13} fill={RED} />
          <circle cx={GX(10)} cy={GY(136)} r={12} fill="#fff" stroke={RED} strokeWidth={6} />
          <circle cx={GX(10)} cy={GY(100)} r={13} fill={C.green} stroke="#fff" strokeWidth={3} />
          <line x1={GX(10)} x2={GX(10)} y1={GY(136)} y2={GY(100)} stroke={C.ink} strokeWidth={4} strokeDasharray="8 8" />
        </g>
        {/* line 3: pins on the axis */}
        <Pin cx={GX(yPos)} ty={772} kind="y" h={84 + 84 * mv} op={pinsIn * (1 - ease(f, L(scene, 4, 0.0), 10))} />
        <Pin cx={GX(xPos)} ty={772} kind="x" h={84} op={pinsIn * (1 - ease(f, L(scene, 4, 0.0), 10))} />
        <Pin cx={GX(20)} ty={772} kind="xy" h={84} op={pinsIn * (1 - ease(f, L(scene, 4, 0.0), 10))} />
      </Svg>
      {/* line 0 */}
      <TexRow x={960} y={130} w={1200} tex={String.raw`F(x,y)=F(y,x)`} size={76} start={L(scene, 0, 0.05)} end={L(scene, 1, 0.1)} />
      {[0, 1].map((i) => {
        const left = i === 0 ? 640 + 480 * sw : 1120 - 480 * sw;
        const top = 300 + (i === 0 ? -1 : 1) * 60 * Math.sin(sw * Math.PI);
        const o = ease(f, L(scene, 0, 0.1), 8) * swapOut;
        return (
          <div key={i} style={{ position: 'absolute', left: left - 60, top, width: 120, height: 120, borderRadius: '50%', background: i === 0 ? GREEN : '#fff', border: `8px solid ${GREEN}`, color: i === 0 ? '#fff' : GREEN, fontSize: 72, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o, boxSizing: 'border-box' }}>
            {i === 0 ? 'x' : 'y'}
          </div>
        );
      })}
      {/* line 1 */}
      <TexRow x={960} y={118} w={1300} tex={String.raw`G(s)=\sum_{k=1}^{20}|s-k|`} size={60} start={L(scene, 1, 0.2)} />
      <TexRow x={170} y={222} tex={String.raw`G(0)=G(21)=210`} size={50} start={L(scene, 1, 0.9)} end={L(scene, 2, 0.0)} />
      <TexRow x={960} y={600} w={900} tex={String.raw`G(10)=G(11)=100`} size={52} start={L(scene, 1, 0.92)} end={L(scene, 2, 0.1)} />
      {/* line 2 */}
      <TexRow x={450} y={500} w={200} tex={String.raw`142`} size={52} start={L(scene, 2, 0.2)} end={L(scene, 3, 0.0)} color={RED} />
      <TexRow x={1410} y={528} w={200} tex={String.raw`130`} size={52} start={L(scene, 2, 0.3)} end={L(scene, 3, 0.0)} color={RED} />
      <TexRow x={960} y={380} w={800} tex={String.raw`\text{chord midpoint}=136`} size={48} start={L(scene, 2, 0.4)} end={L(scene, 3, 0.0)} color={RED} />
      <TexRow x={960} y={600} w={900} tex={String.raw`G(10)=100\ \text{(below!)}`} size={52} start={L(scene, 2, 0.5)} end={L(scene, 3, 0.0)} color="#0a8f60" />
      <Lbl x={960} y={240} w={1500} align="center" size={56} color={C.ink} weight={900} start={L(scene, 2, 0.6)} end={L(scene, 3, 0.0)}>midpoint height ≤ average height</Lbl>
      {/* line 3 */}
      <Chip x={960} y={250} center start={L(scene, 3, 0.4)} end={L(scene, 4, 0.0)} color={PURPLE} solid size={56}>x + y = 20 stays</Chip>
      <Lbl x={960} y={350} w={1200} align="center" size={56} color={GREEN} start={L(scene, 3, 0.75)} end={L(scene, 4, 0.0)}>F can't go up</Lbl>
      {/* line 4 */}
      <TexRow x={960} y={300} w={900} tex={String.raw`x=y=t`} size={130} start={L(scene, 4, 0.2)} box={C.green} />
    </>
  );
};

// ============================================================ sol1-forty
export const Forty: SceneComponent = ({ scene }) => {
  const GY_ = 425, PY = 500, AY = 615;
  const sw: [number, number] = [L(scene, 3, 0.05), L(scene, 3, 0.75)];
  const f = useCurrentFrame();
  const n = Math.floor(ease(f, sw[0], sw[1] - sw[0]) * 19 + 0.0001);
  return (
    <>
      <TexRow x={150} y={112} tex={String.raw`|2t-k| = 2\,\left|t-\dfrac{k}{2}\right|`} size={64} start={L(scene, 0, 0.15)} end={L(scene, 1, 0.02)} />
      <TexRow x={150} y={140} tex={String.raw`F = 2\times(\text{distance from } t \text{ to 40 points})`} size={56} start={L(scene, 1, 0.1)} />
      <Svg>
        <TwoRows K={20} ox={100} u={82} gy={GY_} py={PY} ay={AY} T={7} start={L(scene, 1, 0.3)} sweep={sw} gold={L(scene, 4, 0.2)} tMark={L(scene, 5, 0.2)} hideCount={L(scene, 4, 0.0)} />
      </Svg>
      <Chip x={150} y={250} start={L(scene, 1, 0.4)} color={GREEN} size={40}>1 to 20</Chip>
      <Chip x={420} y={250} start={L(scene, 1, 0.6)} color={PURPLE} size={40}>halves: 0.5 to 10</Chip>
      <Lbl x={960} y={705} w={1400} align="center" size={60} color={GOLD_D} weight={900} start={L(scene, 2, 0.15)} end={L(scene, 3, 0.0)}>stand in the middle of all 40</Lbl>
      {f >= sw[0] && f < L(scene, 4, 0.0) && (
        <Lbl x={150} y={715} w={420} size={60} start={sw[0]} end={L(scene, 4, 0.0)} color={C.ink}>counted: {n}</Lbl>
      )}
      <TexRow x={700} y={700} tex={String.raw`6+13=19`} size={68} start={L(scene, 3, 0.8)} end={L(scene, 4, 0.0)} box={C.green} />
      <TexRow x={150} y={690} tex={String.raw`\text{point }20=7,\quad \text{point }21=\dfrac{14}{2}`} size={52} start={L(scene, 4, 0.25)} end={L(scene, 5, 0.0)} color={GOLD_D} />
      <TexRow x={150} y={705} tex={String.raw`t=7:\ x=y=7,\ x+y=14`} size={68} start={L(scene, 5, 0.3)} box={C.green} />
    </>
  );
};

// ============================================================ sol1-value
export const Value: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const Y = 330;
  const p1 = ease(f, L(scene, 2, 0.0), 10);
  const A = 1 - p1; // line 0 visible
  const showXY = p1;
  return (
    <>
      <Svg>
        <Axis y={Y} />
        <Houses y={Y} start={0} gap={1} />
        <Pin cx={px(7)} ty={Y - 14} kind="x" h={84} op={ease(f, L(scene, 0, 0.03), 8) * A} />
        <Pin cx={px(14)} ty={Y - 14} kind="xy" h={84} op={showXY} />
        <Bracket x1={px(1)} x2={px(7)} y={470} color={GREEN} start={L(scene, 0, 0.25)} end={L(scene, 2, 0.0)} />
        <Bracket x1={px(7)} x2={px(20)} y={470} color={PURPLE} start={L(scene, 0, 0.5)} end={L(scene, 2, 0.0)} />
        <Bracket x1={px(1)} x2={px(14)} y={470} color={PURPLE} start={L(scene, 2, 0.25)} />
        <Bracket x1={px(14)} x2={px(20)} y={470} color={GREEN} start={L(scene, 2, 0.5)} />
      </Svg>
      <TexRow x={428} y={495} w={640} tex={String.raw`6+5+\cdots+1=21`} size={52} start={L(scene, 0, 0.3)} end={L(scene, 2, 0.0)} />
      <TexRow x={1207} y={495} w={760} tex={String.raw`1+2+\cdots+13=91`} size={52} start={L(scene, 0, 0.55)} end={L(scene, 2, 0.0)} />
      <TexRow x={960} y={600} w={900} tex={String.raw`21+91=112`} size={72} start={L(scene, 0, 0.8)} end={L(scene, 2, 0.0)} box={C.green} />
      <Chip x={150} y={130} start={L(scene, 1, 0.3)} end={L(scene, 2, 0.0)} color={C.ink} size={46}>y = 7: 112</Chip>
      <TexRow x={715} y={495} w={760} tex={String.raw`13+12+\cdots+1=91`} size={52} start={L(scene, 2, 0.3)} />
      <TexRow x={1494} y={495} w={560} tex={String.raw`1+2+\cdots+6=21`} size={52} start={L(scene, 2, 0.55)} />
      <TexRow x={960} y={600} w={900} tex={String.raw`91+21=112`} size={72} start={L(scene, 2, 0.8)} box={C.green} />
      <TexRow x={150} y={730} tex={String.raw`112+112+112=3\times112`} size={68} start={L(scene, 3, 0.05)} end={L(scene, 3, 0.6)} />
      <TexRow x={150} y={730} tex={String.raw`112+112+112=3\times112=336`} size={68} start={L(scene, 3, 0.6)} />
      <Badge x={1470} y={690} start={L(scene, 3, 0.93)} value="336" />
    </>
  );
};
