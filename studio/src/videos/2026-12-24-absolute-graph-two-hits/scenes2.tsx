import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Answer } from '../../lib/ui';
import { SignOff } from '../../lib/Brand';
import { Axes, Card, Chip, Choices5, CHIME, Dot, exitPt, Graph, GRAPH, Inset, Lbl, Ln, MLine, NEVER, P, PL, Seg, Svg, TexAt, TICK, VGRAPH, win } from './parts';

const L = at;
const H = (a: number, b: number) => [a, b] as [number, number];

// ============================================================ sol1-two
export const SolTwo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0);
  const lit = (i: number) => (f >= L(scene, 2, 0.1 + 0.2 * i) && f < L(scene, 2, 0.3 + 0.2 * i) ? [i] : []);
  const hi = [0, 1, 2, 3].flatMap(lit);
  const ex = P(...exitPt(1.5));
  return (
    <>
      <Svg>
        <Axes />
        <Graph hi={hi} />
        <Ln m={1.25} o={win(f, L(scene, 0, 0.15), l1)} w={7} />
        <Ln m={1.5} o={ease(f, l1, 10)} w={7} />
        <Dot x={2.8} y={4.2} color={C.violet} o={ease(f, L(scene, 1, 0.55), 10)} />
        <Dot x={6} y={9} color={C.violet} o={ease(f, L(scene, 1, 0.7), 10)} />
        <Inset cx={1350} cy={570} m={1.25} off={0.25} o={win(f, L(scene, 0, 0.3), l1)} />
      </Svg>
      <Lbl x={940} y={90} w={940} size={44} color={C.muted} start={L(scene, 0, 0.25)} end={l1}>zoom in at the corner</Lbl>
      <Lbl x={940} y={190} w={940} size={46} color={C.red} start={L(scene, 0, 0.55)} end={l1}>the corner is below the line</Lbl>
      <Lbl x={ex[0] - 250} y={ex[1] - 66} w={240} size={44} color={C.violet} start={l1}>y = mx</Lbl>
      <PL at={[0.35, 9.6]} dx={0} dy={0} start={L(scene, 1, 0.3)} end={l2} color={C.primary} size={44} w={200}>above</PL>
      <PL at={[4, 3.2]} dx={-60} dy={0} start={L(scene, 1, 0.4)} end={l2} color={C.primary} size={44} w={200}>below</PL>
      <PL at={[4.6, 10.5]} dx={0} dy={0} start={L(scene, 1, 0.5)} end={l2} color={C.primary} size={44} w={200}>above</PL>
      <Chip x={1100} y={320} color={C.green} size={60} solid start={L(scene, 1, 0.75)} end={l2}>2 hits</Chip>
      <Card x={940} y={110} w={940} start={l2 + 6} border={C.primary} size={50}>bends upward: at most 2 hits</Card>
      {[['−3', 0.2, 8.4], ['−1', 2, 5], ['+1', 4, 5], ['+3', 6, 9]].map(([t, x, y], i) => (
        <PL key={i} at={H(x as number, y as number)} dx={i === 3 ? -120 : i === 0 ? 40 : -10} dy={i === 2 ? 20 : -70} start={L(scene, 2, 0.1 + 0.2 * i)} color={C.amber} size={52} w={120}>{t as string}</PL>
      ))}
    </>
  );
};

// ============================================================ sol1-top
export const SolTop: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l1 = L(scene, 1, 0), l2 = L(scene, 2, 0), l3 = L(scene, 3, 0), l4 = L(scene, 4, 0), l5 = L(scene, 5, 0);
  const s3a = L(scene, 3, 0.05), s4a = L(scene, 3, 0.5);
  const armGlow = win(f, 0, l5) > 0 ? [3] : [];
  const [tx, ty] = P(6, 12);
  const [nx0, nx1] = [1000, 1760];
  const mx = (m: number) => nx0 + ((nx1 - nx0) * m) / 4;
  return (
    <>
      <Svg>
        <Axes />
        <Graph hi={armGlow} />
        <Ln m={2} o={win(f, l1 + 10, l2)} w={7} />
        <path d={`M ${tx} ${ty - 6} l -18 34 l 36 0 z`} fill={C.violet} opacity={win(f, L(scene, 1, 0.55), l2)} transform={`translate(0 -10)`} />
        <Ln m={3} o={win(f, l2 + 5, s4a)} w={7} />
        <Dot x={1.75} y={5.25} color={C.violet} o={win(f, s3a + 20, s4a)} />
        <Ln m={4} color={C.red} w={9} o={win(f, s4a, l4)} />
        <Dot x={1.4} y={5.6} color={C.red} o={win(f, s4a + 20, l4)} />
        <Ln m={-2} color={C.muted} dash o={win(f, L(scene, 4, 0.1), l5)} />
        <Ln m={-4} color={C.muted} dash o={win(f, L(scene, 4, 0.5), l5)} />
        <g opacity={win(f, l5)}>
          <MLine x0={nx0} x1={nx1} y={560} ticks={[0, 1, 2, 3, 4]}>
            <line x1={mx(1.2)} y1={560} x2={mx(3)} y2={560} stroke={C.green} strokeWidth={18} strokeLinecap="round" opacity={ease(f, L(scene, 5, 0.45), 14)} />
            <circle cx={mx(1.2)} cy={560} r={18} fill="#fff" stroke={C.green} strokeWidth={7} />
            <circle cx={mx(3)} cy={560} r={18} fill="#fff" stroke={C.green} strokeWidth={7} />
          </MLine>
        </g>
      </Svg>
      <Chip x={940} y={100} color={C.amber} size={56} start={0} end={l1}>+3 per step</Chip>
      <PL at={[6.3, 10]} dx={30} dy={-30} start={0} end={l1} color={C.amber} size={44} w={200}>+3</PL>
      <Card x={940} y={110} w={940} start={l1 + 10} end={l2} border={C.violet} size={46}>slope 2 meets the arm at <Tex tex="x=9" size={50} /></Card>
      <Lbl x={940} y={230} w={940} size={42} color={C.muted} start={L(scene, 1, 0.45)} end={l2}>(off the plot, past the top edge)</Lbl>
      <TexAt x={940} y={110} w={600} align="left" size={64} start={L(scene, 2, 0.3)} end={l3} tex={'\\text{line: }3x'} />
      <TexAt x={940} y={220} w={940} align="left" size={44} start={L(scene, 2, 0.4)} end={l3} tex={'\\text{arm: }(x-1)+(x-3)+(x-5)'} />
      <TexAt x={1048} y={300} w={800} align="left" size={64} start={L(scene, 2, 0.5)} end={l3} tex={'=3x-9'} />
      <TexAt x={940} y={430} w={900} align="left" size={64} color={C.red} start={L(scene, 2, 0.75)} end={l3} tex={'\\text{gap: }9\\text{ always}'} />
      <PL at={[3.4, 10.6]} dx={0} dy={-30} start={L(scene, 2, 0.5)} end={s4a} color={C.violet} size={56} w={80}>∥</PL>
      <PL at={[6.6, 10.5]} dx={-70} dy={-30} start={L(scene, 2, 0.5)} end={s4a} color={C.amber} size={56} w={80}>∥</PL>
      <Chip x={1000} y={120} color={C.violet} size={56} start={s3a} end={s4a}>slope 3: 1 hit</Chip>
      <Chip x={1000} y={120} color={C.red} size={56} start={s4a + 6} end={l4}>1 hit</Chip>
      <Chip x={1000} y={260} color={C.red} size={64} solid start={L(scene, 3, 0.62)} end={l4}>fewer!</Chip>
      <Card x={940} y={110} w={940} start={L(scene, 4, 0.1)} end={l5} border={C.muted} size={46}>downhill <Tex tex={'-2'} size={50} />: 0 hits</Card>
      <Card x={940} y={250} w={940} start={L(scene, 4, 0.5)} end={l5} border={C.muted} size={46}>downhill <Tex tex={'-4'} size={50} />: 1 hit, far left</Card>
      <Lbl x={940} y={390} w={940} size={42} color={C.muted} start={L(scene, 4, 0.6)} end={l5}>(meets the left arm at x = −9, off the plot)</Lbl>
      <TexAt x={mx(1.2)} y={350} w={200} size={64} start={l5 + 10} tex={'\\dfrac65'} />
      <TexAt x={mx(3)} y={440} w={200} size={64} start={l5 + 10} tex={'3'} />
      <Lbl x={mx(2.1)} y={650} w={700} align="center" size={44} color={C.green} start={L(scene, 5, 0.55)}>both ends left out</Lbl>
    </>
  );
};

// ============================================================ sol1-answer
export const SolAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const mk = L(scene, 0, 1); // chime after the spoken "D"
  const nx0 = 1000, nx1 = 1760;
  const mx = (m: number) => nx0 + ((nx1 - nx0) * m) / 4;
  return (
    <>
      <Svg>
        <Axes /><Graph />
        <path d={`M ${P(0, 0).join(',')} L ${P(7.2, 8.64).join(',')} L ${P(7.2, 12).join(',')} L ${P(4, 12).join(',')} Z`} fill={C.green} opacity={0.16} />
        <Ln m={1.2} /><Ln m={3} />
        <MLine x0={nx0} x1={nx1} y={250} ticks={[0, 1, 2, 3, 4]}>
          <line x1={mx(1.2)} y1={250} x2={mx(3)} y2={250} stroke={C.green} strokeWidth={18} strokeLinecap="round" />
          <circle cx={mx(1.2)} cy={250} r={18} fill="#fff" stroke={C.green} strokeWidth={7} />
          <circle cx={mx(3)} cy={250} r={18} fill="#fff" stroke={C.green} strokeWidth={7} opacity={ease(f, 0, 1)} />
        </MLine>
      </Svg>
      <TexAt x={1400} y={330} w={1000} size={62} start={L(scene, 0, 0.35)} tex={'3-\\dfrac65=\\dfrac{15}{5}-\\dfrac65=\\dfrac95'} />
      <Choices5 x={920} y={740} size={40} w={960} gap={10} show={L(scene, 0, 0.6)} light={() => NEVER} markD={mk} dim />
      <Answer x={1750} y={635} value="D" start={mk} chime={CHIME} />
    </>
  );
};

// ============================================================ sol2
const MX = (m: number) => 1370 + 72 * m;
const THUMB_S = 0.32;
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const grp = (i: number) => win(f, l(i, 0.08), i === 9 ? undefined : l(i + 1, 0));
  const piece = f < l(4) ? 3 : f < l(5) ? 2 : f < l(6) ? 1 : 0;
  const sh = f >= l(1);
  const R1 = 550, R2 = 660;
  const bar = (a: number, b: number, y: number, col: string, from: number, o = 1) => (
    <rect x={MX(a)} y={y - 15} width={(MX(b) - MX(a)) * ease(f, from, 16)} height={30} rx={8} fill={col} opacity={o} />
  );
  const pl = [
    ['x\\ge5:\\ y=3x-9', 3],
    ['3\\le x\\le5:\\ y=x+1', 2],
    ['1\\le x\\le3:\\ y=7-x', 1],
    ['x\\le1:\\ y=9-3x', 0],
  ] as const;
  return (
    <>
      <Svg>
        <rect x={940} y={130} width={270} height={200} rx={14} fill="#fff" stroke={C.line} strokeWidth={3} opacity={ease(f, 0, 8)} />
        <g transform={`translate(${954 - 90 * THUMB_S} ${158 - 114 * THUMB_S}) scale(${THUMB_S})`} opacity={ease(f, 0, 8)}>
          <Graph hi={sh ? [piece] : []} w={20} />
        </g>
        <line x1={MX(-4) - 20} y1={760} x2={MX(7) + 30} y2={760} stroke={C.muted} strokeWidth={5} strokeLinecap="round" />
        {range(12).map((i) => i - 4).map((k) => (
          <g key={k}>
            <line x1={MX(k)} y1={750} x2={MX(k)} y2={770} stroke={C.muted} strokeWidth={4} />
            <text x={MX(k)} y={812} textAnchor="middle" fontSize={34} fontWeight={800} fill={C.muted}>{k}</text>
          </g>
        ))}
        {/* row 1: right arm 6/5 <= m < 3 */}
        {bar(6 / 5, 3, R1, C.violet, l(3, 0.3))}
        <circle cx={MX(6 / 5)} cy={R1} r={14} fill={C.violet} opacity={ease(f, l(3, 0.6), 8)} />
        <circle cx={MX(3)} cy={R1} r={14} fill="#fff" stroke={C.violet} strokeWidth={6} opacity={ease(f, l(3, 0.8), 8)} />
        {/* row 2: three bars end to end */}
        {bar(6 / 5, 4 / 3, R2, C.blue, l(4, 0.4))}
        {bar(4 / 3, 6, R2, C.amber, l(5, 0.4))}
        {bar(6, 7, R2, C.primary, l(6, 0.35))}
        <path d={`M ${MX(7) - 4} ${R2 - 26} l 30 26 l -30 26 z`} fill={C.primary} opacity={ease(f, l(6, 0.5), 8)} />
        {bar(-4, -3, R2, C.muted, l(6, 0.7))}
        <path d={`M ${MX(-4) + 4} ${R2 - 26} l -30 26 l 30 26 z`} fill={C.muted} opacity={ease(f, l(6, 0.8), 8)} />
        <rect x={MX(6 / 5)} y={R1 - 36} width={MX(3) - MX(6 / 5)} height={R2 - R1 + 72} rx={10} fill={C.green} opacity={0.2 * ease(f, l(7, 0.3), 14)} />
        <circle cx={MX(6 / 5)} cy={R1} r={14} fill="#fff" stroke={C.green} strokeWidth={6} opacity={ease(f, l(8, 0.2), 8)} />
        <circle cx={MX(6 / 5)} cy={R2} r={14} fill="#fff" stroke={C.green} strokeWidth={6} opacity={ease(f, l(8, 0.2), 8)} />
      </Svg>
      {/* piece list */}
      {pl.map(([t, idx], i) => (
        <TexAt key={i} x={1240} y={90 + i * 78} w={640} align="left" size={48} start={l(0, 0.2 + 0.18 * i)} color={sh && piece === idx ? C.amber : C.ink} tex={t} />
      ))}
      <Lbl x={MX(-3.9)} y={R1 - 20} w={420} size={36} color={C.muted} start={l(3, 0.3)}>right arm</Lbl>
      <Lbl x={MX(-2.95)} y={R2 - 20} w={420} size={34} color={C.muted} start={l(6, 0.8)}>the other pieces</Lbl>
      <TexAt x={MX(6 / 5)} y={R1 - 135} w={160} size={44} start={l(3, 0.6)} end={l(7, 0)} tex={'\\dfrac65'} />
      <TexAt x={MX(3)} y={R1 - 80} w={100} size={44} start={l(3, 0.8)} end={l(7, 0)} tex={'3'} />
      <Lbl x={MX(-3.5)} y={R2 + 30} w={300} align="center" size={36} color={C.muted} start={l(6, 0.8)}>1 hit</Lbl>
      {/* left working */}
      <g>
        <TexAt x={60} y={126} w={850} align="left" size={44} start={l(1, 0.1)} end={l(2, 0)} tex={'(x-1)+(x-3)+(x-5)=3x-9'} />
        <TexAt x={60} y={220} w={800} align="left" size={64} start={l(1, 0.6)} end={l(2, 0)} tex={'3x-9=mx'} />
        <TexAt x={60} y={200} w={800} align="left" size={64} start={l(2, 0.1)} end={l(3, 0)} tex={'(3-m)x=9'} />
        <TexAt x={60} y={330} w={850} align="left" size={60} start={l(2, 0.5)} end={l(3, 0)} tex={'x=\\dfrac{9}{3-m}\\ge5'} />
        <Lbl x={60} y={530} w={800} size={40} color={C.muted} start={l(2, 0.7)} end={l(3, 0)}>x is positive, so 3 − m is positive</Lbl>
        <TexAt x={60} y={200} w={800} align="left" size={64} start={l(3, 0.1)} end={l(4, 0)} tex={'9\\ge15-5m'} />
        <TexAt x={60} y={330} w={800} align="left" size={64} start={l(3, 0.35)} end={l(4, 0)} tex={'m\\ge\\dfrac65'} />
        <TexAt x={60} y={520} w={800} align="left" size={64} start={l(3, 0.6)} end={l(4, 0)} tex={'m<3'} />
        <TexAt x={60} y={126} w={850} align="left" size={44} start={l(4, 0.03)} end={l(5, 0)} tex={'(x-1)+(x-3)+(5-x)=x+1'} />
        <TexAt x={60} y={208} w={850} align="left" size={54} start={l(4, 0.1)} end={l(5, 0)} tex={'x+1=mx\\ \\Rightarrow \\ x=\\dfrac{1}{m-1}'} />
        <TexAt x={60} y={362} w={850} align="left" size={54} start={l(4, 0.3)} end={l(5, 0)} tex={'3\\le x\\le5'} />
        <TexAt x={60} y={460} w={850} align="left" size={48} start={l(4, 0.42)} end={l(5, 0)} tex={'x=5:\\ m=\\dfrac65\\quad x=3:\\ m=\\dfrac43'} />
        <TexAt x={60} y={630} w={850} align="left" size={60} start={l(4, 0.55)} end={l(5, 0)} color={C.violet} tex={'\\dfrac65\\le m\\le\\dfrac43'} />
        <TexAt x={60} y={126} w={850} align="left" size={44} start={l(5, 0.03)} end={l(6, 0)} tex={'(x-1)+(3-x)+(5-x)=7-x'} />
        <TexAt x={60} y={208} w={850} align="left" size={54} start={l(5, 0.1)} end={l(6, 0)} tex={'7-x=mx\\ \\Rightarrow \\ x=\\dfrac{7}{m+1}'} />
        <TexAt x={60} y={362} w={850} align="left" size={54} start={l(5, 0.3)} end={l(6, 0)} tex={'1\\le x\\le3'} />
        <TexAt x={60} y={460} w={850} align="left" size={48} start={l(5, 0.42)} end={l(6, 0)} tex={'x=3:\\ m=\\dfrac43\\quad x=1:\\ m=6'} />
        <TexAt x={60} y={630} w={850} align="left" size={60} start={l(5, 0.55)} end={l(6, 0)} color={C.violet} tex={'\\dfrac43\\le m\\le6'} />
        <TexAt x={60} y={126} w={850} align="left" size={44} start={l(6, 0.03)} end={l(7, 0)} tex={'(1-x)+(3-x)+(5-x)=9-3x'} />
        <TexAt x={60} y={208} w={850} align="left" size={54} start={l(6, 0.1)} end={l(7, 0)} tex={'9-3x=mx\\ \\Rightarrow \\ x=\\dfrac{9}{m+3}'} />
        <TexAt x={60} y={362} w={850} align="left" size={54} start={l(6, 0.3)} end={l(7, 0)} tex={'x\\le1'} />
        <TexAt x={60} y={460} w={850} align="left" size={48} start={l(6, 0.42)} end={l(7, 0)} tex={'m+3\\ge9\\ \\text{ or }\\ m+3<0'} />
        <TexAt x={60} y={630} w={850} align="left" size={60} start={l(6, 0.55)} end={l(7, 0)} color={C.violet} tex={'m\\ge6\\ \\text{ or }\\ m<-3'} />
        <TexAt x={60} y={250} w={800} align="left" size={60} start={l(7, 0.25)} end={l(8, 0)} tex={'\\dfrac65\\le m<3'} />
        <Lbl x={60} y={430} w={800} size={44} color={C.green} start={l(7, 0.4)} end={l(8, 0)}>both bars overlap here</Lbl>
        <Lbl x={60} y={250} w={800} size={44} color={C.ink} start={l(8, 0.15)} end={l(9, 0)}>at 6/5 both hits = (5, 6)</Lbl>
        <TexAt x={60} y={350} w={800} align="left" size={60} start={l(8, 0.6)} end={l(9, 0)} tex={'3-\\dfrac65=\\dfrac95\\ \\checkmark'} />
      </g>
      <Chip x={60} y={250} color={C.primary} size={52} start={l(9, 0.15)}>good sketch → spin</Chip>
      <Chip x={60} y={380} color={C.violet} size={52} start={l(9, 0.5)}>want proof → pieces</Chip>
      <div style={{ opacity: 0 }}>{grp(0)}</div>
    </>
  );
};

// ============================================================ traps
const TrapCard: React.FC<{ y: number; letter: string; tex: string; n1: React.ReactNode; n2?: React.ReactNode; t: number; t1: number; t2?: number }> = ({ y, letter, tex, n1, n2, t, t1, t2 = NEVER }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: 920, top: y, width: 960, height: 165, boxSizing: 'border-box', background: '#fff', border: `5px solid ${C.red}`, borderRadius: 24, ...fadeUp(f, t) }}>
      <div style={{ position: 'absolute', left: 22, top: 50, background: C.red, color: '#fff', borderRadius: '50%', width: 56, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 900 }}>{letter}</div>
      <div style={{ position: 'absolute', left: 100, top: 18, whiteSpace: 'nowrap' }}><Tex tex={tex} size={46} /></div>
      <div style={{ position: 'absolute', left: 440, top: 14, width: 500, fontSize: 44, fontWeight: 800, whiteSpace: 'nowrap', opacity: ease(f, t1, 10) }}>{n1}</div>
      {n2 && <div style={{ position: 'absolute', left: 440, top: 80, width: 500, fontSize: 44, fontWeight: 900, color: C.red, opacity: ease(f, t2, 10), whiteSpace: 'nowrap' }}>{n2}</div>}
    </div>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Svg>
        <Axes /><Graph />
        <Seg a={[0, 0]} b={[3, 4]} dash color={C.red} o={win(f, l(1, 0.3), l(2, 0))} />
        <Dot x={3} y={4} color={C.red} o={win(f, l(1, 0.3), l(2, 0))} />
        <Ln m={1.25} color={C.red} o={win(f, l(2, 0.1), l(3, 0))} w={7} />
        <Dot x={4} y={5} color={C.red} o={win(f, l(2, 0.45), l(3, 0))} />
        <Dot x={36 / 7} y={45 / 7} color={C.red} o={win(f, l(2, 0.6), l(3, 0))} />
        <Ln m={1.5} color={C.red} o={win(f, l(3, 0.1), l(4, 0))} w={7} />
        <Dot x={2.8} y={4.2} color={C.red} o={win(f, l(3, 0.5), l(4, 0))} />
        <Dot x={6} y={9} color={C.red} o={win(f, l(3, 0.6), l(4, 0))} />
        <Ln m={0.75} color={C.red} o={win(f, l(4, 0.3), l(5, 0))} w={7} />
        <Ln m={2} color={C.red} o={win(f, l(5, 0.1))} w={7} />
        <Dot x={7 / 3} y={14 / 3} color={C.red} o={win(f, l(5, 0.6))} />
        <path d={`M ${P(6, 12)[0]} ${P(6, 12)[1] - 4} l -16 32 l 32 0 z`} fill={C.red} opacity={win(f, l(5, 0.75))} />
      </Svg>
      <Lbl x={940} y={42} w={900} size={40} color={C.muted} start={l(0, 0.3)}>each wrong choice = one wrong end</Lbl>
      <PL at={[3, 4]} dx={24} dy={26} start={l(1, 0.3)} end={l(2, 0)} color={C.red} size={44} w={200}>4/3</PL>
      <PL at={[7.2, 2.4]} dx={-10} dy={0} start={l(2, 0.2)} end={l(3, 0)} color={C.red} size={44} w={300} align="right">slope 5/4</PL>
      <PL at={[7.2, 2.4]} dx={-10} dy={0} start={l(3, 0.15)} end={l(4, 0)} color={C.red} size={44} w={300} align="right">slope 3/2</PL>
      <PL at={[7.2, 2.4]} dx={-10} dy={0} start={l(4, 0.4)} end={l(5, 0)} color={C.red} size={44} w={300} align="right">slope 3/4</PL>
      <PL at={[7.2, 1.4]} dx={-10} dy={0} start={l(4, 0.6)} end={l(5, 0)} color={C.red} size={44} w={300} align="right">0 hits</PL>
      <PL at={[7.2, 2.4]} dx={-10} dy={0} start={l(5, 0.2)} color={C.red} size={44} w={300} align="right">slope 2</PL>
      <PL at={[2.4, 3.5]} dx={20} dy={0} start={l(5, 0.65)} color={C.red} size={40} w={200}>x = 7/3</PL>
      <PL at={[6, 12]} dx={-60} dy={0} start={l(5, 0.8)} color={C.red} size={40} w={200} align="right">x = 9</PL>
      <TrapCard y={100} letter="C" tex={'3-\\dfrac43=\\dfrac53'} n1="lowest point (3, 4)" n2="5/4 already hits twice" t={l(1, 0.1)} t1={l(1, 0.4)} t2={l(2, 0.35)} />
      <TrapCard y={280} letter="B" tex={'3-\\dfrac32=\\dfrac32'} n1="our very first line" n2="already 2 hits" t={l(3, 0.05)} t1={l(3, 0.3)} t2={l(3, 0.55)} />
      <TrapCard y={460} letter="E" tex={'3-\\dfrac34=\\dfrac94'} n1="4/3 flipped to 3/4" n2="0 hits" t={l(4, 0.1)} t1={l(4, 0.35)} t2={l(4, 0.6)} />
      <TrapCard y={640} letter="A" tex={'2-\\dfrac65=\\dfrac45'} n1="stops at slope 2" n2="hits at x = 7/3 and 9" t={l(5, 0.05)} t1={l(5, 0.3)} t2={l(5, 0.7)} />
    </>
  );
};

// ============================================================ variant
const VCard: React.FC<{ y: number; size: number; tight?: boolean }> = ({ y, size, tight }) => (
  <div style={{ position: 'absolute', left: 920, top: y, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 34px', fontSize: size, fontWeight: 600, lineHeight: 1.5, boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
    <div>Graph: <Tex tex={'y=|x-2|+|x-6|'} size={size} /></div>
    <div style={{ display: tight ? 'inline' : 'block' }}>The line <Tex tex="y=mx" size={size} /> meets it in exactly two points exactly when <Tex tex="a<m<b" size={size} />. </div>
    <div style={{ display: tight ? 'inline' : 'block' }}>What is <Tex tex="b-a" size={size} />?</div>
  </div>
);
export const Variant: SceneComponent = () => (
  <>
    <Svg><Axes /><Graph pts={VGRAPH} /></Svg>
    <VCard y={110} size={48} />
  </>
);
export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Svg><Axes /><Graph pts={VGRAPH} /></Svg>
    <VCard y={96} size={38} tight />
    <Countdown scene={scene} seconds={5} x={1400} y={600} tick={TICK} />
  </>
);

export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const mk = l(3, 1); // chime after the spoken answer
  return (
    <>
      <Svg>
        <Axes /><Graph pts={VGRAPH} hi={f >= l(2) ? [2] : []} />
        <Dot x={2} y={4} color={C.primary} o={ease(f, l(0, 0.3), 8)} />
        <Dot x={6} y={4} color={C.primary} o={ease(f, l(0, 0.5), 8)} />
        <Seg a={[0, 0]} b={[2, 4]} dash color={C.muted} o={ease(f, l(1, 0.5), 10)} />
        <Seg a={[0, 0]} b={[6, 4]} dash color={C.violet} o={ease(f, l(1, 0.1), 10)} />
        <Ln m={2} color={C.violet} o={ease(f, l(2, 0.3), 10)} w={7} />
      </Svg>
      <PL at={[2, 4]} dx={-60} dy={34} start={l(0, 0.35)} end={l(1, 0)} size={44} w={260}>0 + 4 = 4</PL>
      <PL at={[6, 4]} dx={-110} dy={34} start={l(0, 0.55)} end={l(1, 0)} size={44} w={260}>4 + 0 = 4</PL>
      <TexAt x={1400} y={110} w={900} size={72} start={l(1, 0.25)} end={l(2, 0)} tex={'\\dfrac46=\\dfrac23'} />
      <Lbl x={940} y={300} w={940} size={44} color={C.violet} start={l(1, 0.3)} end={l(2, 0)}>the FAR corner (6, 4) is flattest</Lbl>
      <TexAt x={1400} y={380} w={900} size={56} color={C.muted} start={l(1, 0.6)} end={l(2, 0)} tex={'\\dfrac42=2\\ \\text{(steeper)}'} />
      <TexAt x={1400} y={110} w={900} size={72} start={l(2, 0.3)} end={l(3, 0)} tex={'2x-8'} />
      <Chip x={1100} y={260} color={C.amber} size={56} start={l(2, 0.45)} end={l(3, 0)}>+2 per step</Chip>
      <TexAt x={1400} y={230} w={1000} size={76} start={l(3, 0.3)} tex={'2-\\dfrac23=\\dfrac43'} />
      <Answer x={1640} y={640} value="✓" start={mk} chime={CHIME} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Axes /><Graph />
        <path d={`M ${P(0, 0).join(',')} L ${P(7.2, 8.64).join(',')} L ${P(7.2, 12).join(',')} L ${P(4, 12).join(',')} Z`} fill={C.green} opacity={0.16 * ease(f, 4, 14)} />
        <Ln m={1.2} o={ease(f, 4, 10)} /><Ln m={3} o={ease(f, L(scene, 1, 0.2), 10)} />
      </Svg>
      <Card x={940} y={150} w={940} start={L(scene, 0, 0.3)} border={C.violet} size={52}>low end = smallest <b>y/x</b> (x &gt; 0)</Card>
      <Card x={940} y={400} w={940} start={L(scene, 1, 0.3)} border={C.green} size={52}>high end = slope of the last arm</Card>
      <SignOff start={L(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};
void [GRAPH, Inset, Ln, MLine, Choices5];
