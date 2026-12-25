import { useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Card, Chip, FL, GR, Lbl, Mk, NEVER, PU, RD, Svg, TexAt, tc, TICK, win } from './parts';

const L = at;
const Piece = `1\\le(x-2)^2<2`;

// ============================================================ sol2-piece
export const SolPiece: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const cut = ease(f, L(scene, 0, 0.35), 18);
  const bx = 360, bw = 1000, cw = 230;
  return (
    <>
      <Svg>
        <rect x={bx} y={130} width={bw - cw} height={110} rx={10} fill={GR} />
        <rect x={bx + bw - cw + cut * 8} y={130 + cut * 40} width={cw} height={110} rx={10} fill={C.amber} />
        <path d={`M ${bx} 115 v -14 H ${bx + bw - cw + cut * 8 + cw} v 14`} stroke={C.muted} strokeWidth={4} fill="none" opacity={1 - cut * 0.5} />
      </Svg>
      <Lbl x={bx + (bw - cw) / 2} y={70} w={400} align="center" size={44} color={C.muted} start={2}>x²</Lbl>
      <TexAt x={bx + (bw - cw) / 2} y={138} w={600} size={56} start={L(scene, 0, 0.55)} tex={`\\textcolor{#ffffff}{\\left\\lfloor x^2\\right\\rfloor}`} />
      <Lbl x={bx + bw - cw / 2 + 8} y={295} w={420} align="center" size={44} color={C.amber} start={L(scene, 0, 0.7)}>chopped piece</Lbl>
      <TexAt x={960} y={370} w={1500} size={60} start={L(scene, 1, 0.3)} tex={`0\\le${tc(C.amber, 'x^2-' + FL('x^2'))}<1`} />
      <TexAt x={960} y={455} w={1500} size={60} start={L(scene, 2, 0.15)} tex={`0\\le x^2-(${tc(PU, '4x-3')})<1`} />
      <TexAt x={960} y={540} w={1500} size={60} start={L(scene, 2, 0.6)} tex={`0\\le x^2-4x+3<1`} />
      <TexAt x={960} y={625} w={1500} size={60} start={L(scene, 3, 0.2)} end={L(scene, 4, 0.0)} tex={`x^2-4x+3\\ \\ \\xrightarrow{\\ +1\\ }\\ \\ x^2-4x+4=(x-2)^2`} />
      <TexAt x={960} y={720} w={1500} size={64} start={L(scene, 4, 0.3)} tex={`1\\le(x-2)^2<2`} />
      <Svg><rect x={640} y={700} width={640} height={120} rx={18} fill="none" stroke={GR} strokeWidth={6} opacity={ease(f, L(scene, 4, 0.5), 10)} /></Svg>
    </>
  );
};

// ============================================================ sol2-steps
export const Sol2Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (v: number) => 260 + v * 350;
  const Y = 430;
  const dot = (v: number, t: number, col = GR) => <circle key={v} cx={X(v)} cy={Y} r={17} fill={col} opacity={ease(f, t, 8)} />;
  const arc = (a: number, b: number, h: number, t: number, col: string) => <path key={a} d={`M ${X(a)} ${Y - 30} Q ${(X(a) + X(b)) / 2} ${Y - 30 - h} ${X(b)} ${Y - 30}`} stroke={col} strokeWidth={7} fill="none" strokeLinecap="round" opacity={ease(f, t, 14)} />;
  return (
    <>
      <TexAt x={1250} y={26} w={900} size={64} start={0} tex={tc(GR, Piece)} />
      <Svg>
        <rect x={X(1)} y={Y - 45} width={X(3) - X(1)} height={90} fill="rgba(138,145,160,0.25)" opacity={win(f, L(scene, 1, 0.1), L(scene, 2, 0.35))} />
        <line x1={X(0)} y1={Y} x2={X(4)} y2={Y} stroke={C.muted} strokeWidth={6} />
        {range(17).map((k) => <line key={k} x1={X(k / 4)} y1={Y - (k % 4 === 0 ? 20 : 12)} x2={X(k / 4)} y2={Y + (k % 4 === 0 ? 20 : 12)} stroke={C.muted} strokeWidth={k % 4 === 0 ? 5 : 3} />)}
        {range(5).map((k) => <text key={k} x={X(k)} y={Y + 80} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{k}</text>)}
        <circle cx={X(2)} cy={Y} r={17} fill="#fff" stroke={C.ink} strokeWidth={6} />
        {[-1, 1].map((d) => <path key={d} d={`M ${X(2) + d * 30} ${Y - 60} h ${d * 70} m ${-d * 22} ${-16} l ${d * 22} 16 l ${-d * 22} 16`} stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={win(f, L(scene, 0, 0.6), L(scene, 1, 0.1))} />)}
        {dot(1, L(scene, 2, 0.5))}
        {dot(3, L(scene, 2, 0.55))}
        {dot(0.75, L(scene, 3, 0.45))}
        {dot(3.25, L(scene, 3, 0.5))}
        {arc(1, 3, 130, L(scene, 5, 0.3), GR)}
        {arc(0.75, 3.25, 230, L(scene, 5, 0.55), PU)}
      </Svg>
      <Lbl x={X(2)} y={Y - 140} w={500} align="center" size={46} color={C.ink} start={L(scene, 0, 0.6)} end={L(scene, 1, 0.1)}>quarter steps</Lbl>
      <Lbl x={X(2)} y={Y - 125} w={500} align="center" size={52} color={C.muted} start={L(scene, 1, 0.1)} end={L(scene, 2, 0.35)}>too close</Lbl>
      <TexAt x={960} y={140} w={1200} size={56} start={L(scene, 1, 0.3)} end={L(scene, 2, 0.1)} tex={'(x-2)^2<1'} />
      <TexAt x={960} y={140} w={1200} size={56} start={L(scene, 2, 0.2)} end={L(scene, 3, 0.1)} tex={tc(GR, '1^2=1\\ \\checkmark')} />
      <TexAt x={960} y={140} w={1500} size={56} start={L(scene, 3, 0.2)} end={L(scene, 4, 0.1)} tex={tc(GR, '\\left(\\dfrac54\\right)^2=\\dfrac{25}{16}<2\\ \\checkmark')} />
      <TexAt x={960} y={140} w={1500} size={56} start={L(scene, 4, 0.2)} end={L(scene, 5, 0.1)} tex={tc(RD, '\\left(\\dfrac32\\right)^2=\\dfrac94>2')} />
      <TexAt x={X(0.75)} y={Y + 105} w={120} size={48} start={L(scene, 3, 0.55)} tex={'\\dfrac34'} />
      <TexAt x={X(3.25)} y={Y + 105} w={140} size={48} start={L(scene, 3, 0.6)} tex={'3\\dfrac14'} />
      {[0.5, 3.5].map((v) => (
        <div key={v}>
          <Mk x={X(v) - 25} y={Y - 25} ok={false} start={L(scene, 4, 0.5)} size={50} />
          <TexAt x={X(v)} y={Y - 185} w={140} size={48} start={L(scene, 4, 0.55)} tex={tc(RD, v === 0.5 ? '\\dfrac12' : '3\\dfrac12')} />
        </div>
      ))}
      <Lbl x={960} y={Y + 140} w={900} align="center" size={46} color={RD} start={L(scene, 4, 0.85)}>and farther is worse</Lbl>
      <TexAt x={520} y={715} w={600} size={72} start={L(scene, 6, 0.55)} tex={`${tc(GR, '4\\times2=8')}`} />
      <Card x={880} y={720} w={940} start={L(scene, 7, 0.4)} border={PU} bg={C.violetSoft} size={46}>Long table? Trap the piece!</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const slot = (x: number, y: number, start: number) => (
    <div style={{ position: 'absolute', left: x, top: y, width: 190, height: 170, border: `5px dashed ${RD}`, borderRadius: 16, opacity: win(f, start) }} />
  );
  return (
    <>
      {/* A */}
      <Card x={60} y={125} w={840} start={L(scene, 0, 0.2)} border={RD} size={48}>A · 4 &nbsp;<span style={{ color: C.muted }}>erase the floor</span></Card>
      <TexAt x={80} y={228} w={800} align="left" size={48} start={L(scene, 1, 0.1)} tex={'x^2=4x-3'} />
      <TexAt x={80} y={292} w={800} align="left" size={48} start={L(scene, 1, 0.3)} tex={'x^2-4x+3=0'} />
      <TexAt x={80} y={356} w={800} align="left" size={48} start={L(scene, 1, 0.5)} tex={'(x-1)(x-3)=0'} />
      <TexAt x={80} y={420} w={800} align="left" size={48} start={L(scene, 1, 0.65)} tex={'1+3=4'} />
      <TexAt x={80} y={490} w={160} align="left" size={56} start={L(scene, 2, 0.1)} tex={tc(GR, '1')} />
      <Mk x={140} y={500} ok start={L(scene, 2, 0.15)} size={44} />
      <TexAt x={240} y={490} w={160} align="left" size={56} start={L(scene, 2, 0.1)} tex={tc(GR, '3')} />
      <Mk x={300} y={500} ok start={L(scene, 2, 0.2)} size={44} />
      {slot(400, 420, L(scene, 2, 0.35))}
      {slot(620, 420, L(scene, 2, 0.4))}
      <TexAt x={495} y={437} w={190} size={56} start={L(scene, 2, 0.75)} tex={tc(PU, '\\dfrac34')} />
      <TexAt x={715} y={437} w={190} size={56} start={L(scene, 2, 0.85)} tex={tc(PU, '3\\dfrac14')} />
      <Lbl x={830} y={490} w={420} size={40} color={RD} start={L(scene, 2, 0.35)}>missing</Lbl>
      {/* B */}
      <Card x={1000} y={125} w={760} start={L(scene, 3, 0.2)} border={RD} size={48}>B · 6 &nbsp;<span style={{ color: C.muted }}>if you add 1, 2, 3</span></Card>
      <TexAt x={1020} y={232} w={700} align="left" size={56} start={L(scene, 3, 0.55)} tex={'1+2+3=6'} />
      <TexAt x={1020} y={325} w={800} align="left" size={52} start={L(scene, 4, 0.3)} tex={`${FL('2^2')}=4,\\ \\ 4\\cdot2-3=5`} />
      <TexAt x={1020} y={410} w={500} align="left" size={56} start={L(scene, 4, 0.6)} tex={tc(RD, '4\\ne5')} />
      <Mk x={1230} y={415} ok={false} start={L(scene, 4, 0.8)} size={44} />
      {/* E */}
      <Card x={60} y={603} w={840} start={L(scene, 5, 0.2)} border={RD} size={48}>E · 10 &nbsp;<span style={{ color: C.muted }}>all four, plus 2</span></Card>
      <TexAt x={80} y={708} w={830} align="left" size={52} start={L(scene, 5, 0.55)} tex={`\\dfrac34+1+3+3\\dfrac14+${tc(RD, '2')}=10`} />
      {/* C */}
      <Card x={1000} y={603} w={760} start={L(scene, 6, 0.2)} border={RD} size={48}>C · 7 &nbsp;<span style={{ color: C.muted }}>forget the 1</span></Card>
      <TexAt x={1020} y={708} w={830} align="left" size={52} start={L(scene, 6, 0.55)} tex={`\\dfrac34+${tc(RD, '\\boxed{\\ \\ ?\\ \\ }')}+3+3\\dfrac14=7`} />
    </>
  );
};

// ============================================================ variant
const VQ = (hot: boolean) => `${tc(GR, FL('x^2'))}=4x-${hot ? tc(C.amber, '4') : '4'}`;
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={960} y={230} w={1500} size={120} start={0} tex={VQ(true)} />
    <Lbl x={960} y={420} w={1200} align="center" size={64} start={L(scene, 0, 0.35)}>Sum of all x?</Lbl>
    <Chip x={1180} y={560} color={C.amber} size={48} start={L(scene, 0, 0.6)}>was 3</Chip>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={600} y={230} w={1100} size={96} start={0} tex={VQ(true)} />
    <Lbl x={600} y={420} w={1000} align="center" size={60} start={0}>Sum of all x?</Lbl>
    <Countdown scene={scene} seconds={5} x={1560} y={460} tick={TICK} />
  </>
);

// ============================================================ variant-solve
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const X = (v: number) => 300 + (v - 1) * 660;
  const Y = 520;
  const offs = [0, 0.25, 0.5, 0.75];
  const tm = [0.3, 0.5, 0.68, 0.88];
  const dots: { v: number; t: number }[] = [];
  offs.forEach((d, i) => {
    dots.push({ v: 2 + d, t: L(scene, 2, tm[i]) });
    if (d > 0) dots.push({ v: 2 - d, t: L(scene, 2, tm[i]) + 3 });
  });
  const lab = ['0', '\\dfrac14', '\\dfrac24', '\\dfrac34'];
  return (
    <>
      <TexAt x={100} y={150} w={900} align="left" size={64} start={0} tex={'x=\\dfrac m4'} />
      <TexAt x={560} y={150} w={1300} align="left" size={60} start={L(scene, 0, 0.4)} tex={'x^2-(4x-4)=x^2-4x+4'} />
      <TexAt x={1100} y={235} w={700} align="left" size={60} start={L(scene, 1, 0.1)} tex={`=${tc(GR, '(x-2)^2')}`} />
      <TexAt x={100} y={325} w={1300} align="left" size={64} start={L(scene, 1, 0.5)} tex={`0\\le(x-2)^2<1`} />
      <Svg>
        <g opacity={ease(f, L(scene, 2, 0.05), 12)}>
          <line x1={X(1)} y1={Y} x2={X(3)} y2={Y} stroke={C.muted} strokeWidth={6} />
          {range(9).map((k) => <line key={k} x1={X(1 + k / 4)} y1={Y - (k % 4 === 0 ? 20 : 12)} x2={X(1 + k / 4)} y2={Y + (k % 4 === 0 ? 20 : 12)} stroke={C.muted} strokeWidth={k % 4 === 0 ? 5 : 3} />)}
          {[1, 2, 3].map((k) => <text key={k} x={X(k)} y={Y - 45} textAnchor="middle" fontSize={48} fontWeight={800} fill={C.muted}>{k}</text>)}
          {[1, 3].map((k) => <circle key={k} cx={X(k)} cy={Y} r={17} fill="#fff" stroke={RD} strokeWidth={6} />)}
        </g>
        {dots.map((d, i) => <circle key={i} cx={X(d.v)} cy={Y} r={17} fill={d.v === 2 ? PU : GR} opacity={ease(f, d.t, 8)} />)}
      </Svg>
      {[-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75].map((d) => {
        const a = Math.abs(d);
        const i = offs.indexOf(a);
        return <TexAt key={d} x={X(2 + d)} y={Y + 40} w={140} size={48} start={L(scene, 2, tm[i]) + 6} tex={d === 0 ? '0' : `${d < 0 ? '-' : '+'}${lab[i]}`} color={C.muted} />;
      })}
      <Lbl x={X(2)} y={Y - 130} w={900} align="center" size={44} color={C.muted} start={L(scene, 2, 0.1)} end={L(scene, 3, 0.0)}>distance from 2</Lbl>
      <TexAt x={300} y={685} w={800} align="left" size={64} start={L(scene, 3, 0.45)} tex={`${tc(GR, '3')}+${tc(PU, '1')}+${tc(GR, '3')}=7`} />
      <TexAt x={1100} y={685} w={800} align="left" size={72} start={L(scene, 4, 0.5)} tex={`7\\times2=14`} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => (
  <>
    <TexAt x={960} y={190} w={1500} size={96} start={L(scene, 0, 0.1)} tex={`\\left\\lfloor\\ \\cdots\\ \\right\\rfloor=${tc(PU, '\\text{expression}')}`} />
    <Card x={400} y={380} w={1120} start={L(scene, 0, 0.55)} border={PU} bg={C.violetSoft} size={56}>expression is whole: name it</Card>
    <TexAt x={960} y={600} w={1500} size={80} start={L(scene, 1, 0.4)} tex={`0\\le${tc(C.amber, '\\text{piece}')}<1`} />
    <SignOff start={L(scene, 2, 0.1)} text="Keep exploring!" />
  </>
);
void [NEVER];
