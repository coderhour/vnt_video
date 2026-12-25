import { Audio, Sequence, useCurrentFrame } from 'remotion';
import { ease, range } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Confetti } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Card, Checklist, Chip, Circ, CHIME, Curve, CurveK, Dot, GL, GOLD, GX, GY, keys, Lbl, NEVER, NumLine, Pin, Plane, Post, QCard, rootsK, rootsOf, Svg, TexAt, TICK, VLine, ChoiceRow, win } from './parts';

const L = at;
const R11 = rootsK(11)!;
const TX: [string, string, string] = ['k>0', 'k>8', 'k<12.5'];

// number line used by solution 2: 0..10 at 80 px per unit
const NX = (v: number) => 900 + 90 * v;
const arc = (a: number, b: number, y: number) => {
  const h = Math.min(80, 0.12 * Math.abs(b - a) + 22);
  return `M${a},${y} Q${(a + b) / 2},${y - 2 * h} ${b},${y}`;
};

// ============================================================ sol2-pin
export const Sol2Pin: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = keys(f, [[0, 11], [28, 5], [60, 13], [92, 11]]);
  const Y = 790;
  const a3 = L(scene, 3, 0);
  const rr = NX(R11[0]), ss = NX(R11[1]);
  const gh = ease(f, L(scene, 4, 0.1), 10) * (1 - ease(f, L(scene, 5, 0.5), 12));
  const posts3 = ease(f, a3, 12);
  return (
    <>
      <Svg>
        <Plane />
        {[[5, 28], [8, 44], [13, 60], [9.5, 76]].map(([g, s]) => <CurveK key={g} k={g} o={0.22 * ease(f, s, 8) * (1 - ease(f, L(scene, 0, 0.9), 10))} w={6} />)}
        <CurveK k={k} />
        <Pin start={-20} pulse={L(scene, 0, 0.55)} />
        <VLine x={2} start={L(scene, 0, 0.6)} color={GOLD} />
        {posts3 > 0 && <><Post x={0} start={a3} /><Post x={10} start={a3} /></>}
        {f >= a3 && <><Dot x={R11[0]} start={a3} /><Dot x={R11[1]} start={a3} /></>}
        <g opacity={ease(f, a3, 12)}>
          <rect x={NX(2)} y={Y - 56} width={NX(10) - NX(2)} height={56} fill={C.green} opacity={0.16 * ease(f, L(scene, 5, 0.6), 14)} />
          <NumLine x0={NX(0)} x1={NX(10)} y={Y} min={0} max={10} ticks={[0, 2, 4, 6, 8, 10]}>
            {() => (
              <>
                <rect x={NX(0) - 6} y={Y - 62} width={12} height={62} rx={5} fill={GOLD} />
                <rect x={NX(10) - 6} y={Y - 62} width={12} height={62} rx={5} fill={GOLD} />
                <circle cx={NX(2)} cy={Y} r={28} fill="none" stroke={GOLD} strokeWidth={7} />
                <circle cx={NX(2)} cy={Y} r={10} fill="#333" />
                <circle cx={rr} cy={Y} r={13} fill={C.primary} /><circle cx={ss} cy={Y} r={13} fill={C.primary} />
                <path d={arc(NX(2), rr, Y - 22)} fill="none" stroke={C.violet} strokeWidth={7} strokeLinecap="round" opacity={ease(f, L(scene, 3, 0.5), 14)} />
                <path d={arc(NX(2), ss, Y - 22)} fill="none" stroke={C.violet} strokeWidth={7} strokeLinecap="round" opacity={ease(f, L(scene, 3, 0.55), 14)} />
                {[0.5, 1.2].map((g) => (
                  <g key={g} opacity={gh}>
                    <circle cx={NX(g)} cy={Y} r={13} fill={C.red} />
                    <path d={arc(NX(2), NX(g), Y - 22)} fill="none" stroke={C.red} strokeWidth={6} strokeLinecap="round" strokeDasharray="10 10" />
                  </g>
                ))}
              </>
            )}
          </NumLine>
        </g>
      </Svg>
      <GL x={2} h={4} dx={44} dy={-62} w={200} size={50} color="#333" start={L(scene, 1, 0.6)}>(2, 4)</GL>
      <Lbl x={NX(R11[1]) - 150} y={Y - 140} w={300} size={36} color={C.violet} start={L(scene, 3, 0.65)}>distance</Lbl>
      <Lbl x={rr - 30} y={Y + 8} w={40} size={46} color={C.primary} start={a3}>r</Lbl>
      <Lbl x={ss + 14} y={Y + 8} w={40} size={46} color={C.primary} start={a3}>s</Lbl>
      <TexAt y={190} start={L(scene, 1, 0.05)} tex={'2^2-k\\cdot2+2k'} size={54} />
      <TexAt y={265} start={L(scene, 1, 0.3)} end={L(scene, 1, 0.62)} tex={'=4-2k+2k=4'} size={54} />
      <TexAt y={265} start={L(scene, 1, 0.62)} tex={'=4-\\cancel{2k}+\\cancel{2k}=4'} size={54} />
      <TexAt y={355} start={L(scene, 2, 0.1)} tex={'\\text{height at }2=(2-r)(2-s)=4'} size={52} />
      <Lbl x={860} y={440} w={1020} size={42} color={C.muted} start={L(scene, 3, 0.2)}>product 4 is positive → same side</Lbl>
      <TexAt y={500} start={L(scene, 3, 0.45)} tex={'\\text{distance}\\times\\text{distance}=4'} size={52} />
      <Lbl x={860} y={595} w={400} size={40} color={C.red} start={L(scene, 4, 0.15)} end={L(scene, 5, 0.5)}>each distance &lt; 2</Lbl>
      <TexAt y={570} start={L(scene, 5, 0.1)} tex={'\\text{product}<2\\times2=4\\ \\times'} size={52} color={C.red} />
    </>
  );
};

// ============================================================ sol2-slide
export const Sol2Slide: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const q = keys(f, [[0, 6.37], [L(scene, 1, 0.1), 6.37], [L(scene, 1, 0.7), 2], [L(scene, 2, 0.15), 2], [L(scene, 2, 0.75), 4], [L(scene, 3, 0.1), 4], [L(scene, 3, 0.9), 6], [L(scene, 4, 0.2), 6], [L(scene, 4, 0.8), 8]]);
  const p = 4 / q;
  const k = 4 + p + q;
  const Y = 640, G = 795;
  const gx = (v: number) => 900 + (v - 7.5) * 170;
  const L7 = L(scene, 7, 0);
  const off = 1 - ease(f, L7, 10);
  const r = 2 + p, s = 2 + q;
  const arrow = (x1: number, x2: number, y: number, col: string) => <g><line x1={x1} y1={y} x2={x2} y2={y} stroke={col} strokeWidth={8} strokeLinecap="round" /><path d={`M${x2 - 16},${y - 14} L${x2},${y} L${x2 - 16},${y + 14}`} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /></g>;
  const a3 = ease(f, L(scene, 3, 0.1), 12) * (1 - ease(f, L(scene, 4, 0), 10));
  return (
    <>
      <Svg>
        <Plane />
        <Post x={0} start={-20} /><Post x={10} start={-20} />
        <CurveK k={k} />
        <Dot x={r} start={-20} /><Dot x={s} start={-20} />
        <g opacity={off}>
          <NumLine x0={NX(0)} x1={NX(10)} y={Y} min={0} max={10} ticks={[0, 2, 4, 6, 8, 10]}>
            {() => (
              <>
                <rect x={NX(0) - 6} y={Y - 62} width={12} height={62} rx={5} fill={GOLD} />
                <rect x={NX(10) - 6} y={Y - 62} width={12} height={62} rx={5} fill={GOLD} opacity={1} />
                <circle cx={NX(2)} cy={Y} r={26} fill="none" stroke={GOLD} strokeWidth={7} /><circle cx={NX(2)} cy={Y} r={10} fill="#333" />
                <path d={arc(NX(2), NX(r), Y - 22)} fill="none" stroke={C.violet} strokeWidth={7} strokeLinecap="round" />
                <path d={arc(NX(2), NX(s), Y - 22)} fill="none" stroke={C.primary} strokeWidth={7} strokeLinecap="round" />
                <circle cx={NX(r)} cy={Y} r={14} fill={C.violet} /><circle cx={NX(s)} cy={Y} r={14} fill={C.primary} />
              </>
            )}
          </NumLine>
          <g opacity={a3}>{arrow(NX(0), NX(0) + 90 * (p + q), 718, C.violet)}{arrow(NX(0), NX(0) + 90 * (q - p), 755, C.amber)}</g>
          <NumLine x0={gx(7.5)} x1={gx(13)} y={G} min={7.5} max={13} ticks={[8, 9, 10, 11, 12]} o={ease(f, L(scene, 0, 0.8), 10)}>
            {() => (
              <>
                <Circ cx={gx(8)} cy={G} open start={L(scene, 1, 0.8)} />
                <Circ cx={gx(12.5)} cy={G} open start={L(scene, 5, 0.6)} />
                <line x1={gx(8)} y1={G} x2={gx(12.5)} y2={G} stroke={C.green} strokeWidth={14} strokeLinecap="round" opacity={0.6 * ease(f, L(scene, 6, 0.1), 14)} />
                {[9, 10, 11, 12].map((v, i) => <Circ key={v} cx={gx(v)} cy={G} start={L(scene, 6, 0.3 + 0.1 * i)} color={C.green} r={18} />)}
                {f >= L(scene, 1, 0) && <circle cx={gx(Math.min(k, 13))} cy={G} r={13} fill={C.violet} opacity={ease(f, L(scene, 1, 0), 8) * (1 - ease(f, L(scene, 6, 0), 8))} />}
              </>
            )}
          </NumLine>
        </g>
      </Svg>
      {Math.abs(q - p) < 0.3
        ? <Lbl x={(NX(2) + NX(s)) / 2} y={Y - 22 - Math.min(80, 0.12 * 90 * q + 22) - 55} align="center" w={200} size={48} color={C.violet} start={L(scene, 0, 0.5)} end={L7}>p = q</Lbl>
        : <>
          <Lbl x={(NX(2) + NX(r)) / 2} y={Y - 22 - Math.min(80, 0.12 * 90 * p + 22) - 55} align="center" w={80} size={48} color={C.violet} start={L(scene, 0, 0.5)} end={L7}>p</Lbl>
          <Lbl x={(NX(2) + NX(s)) / 2} y={Y - 22 - Math.min(80, 0.12 * 90 * q + 22) - 55} align="center" w={80} size={44} color={C.primary} start={L(scene, 0, 0.5)} end={L7}>q</Lbl>
        </>}
      <Lbl x={820} y={G - 30} w={60} size={44} color={C.muted} start={L(scene, 0, 0.8)} end={L7}>k</Lbl>
      <TexAt y={190} start={L(scene, 0, 0.3)} end={L7} tex={'r=2+p,\\ \\ s=2+q'} size={54} />
      <TexAt y={265} start={L(scene, 0, 0.7)} end={L7} tex={'pq=4,\\ \\ k=4+p+q'} size={54} />
      <TexAt y={345} start={L(scene, 1, 0.2)} end={L(scene, 2, 0)} tex={'p=q=2\\Rightarrow k=4+2+2=8'} size={54} />
      <Chip x={1420} y={140} color={C.red} size={40} start={L(scene, 1, 0.85)} end={L(scene, 2, 0)}>same root ✗</Chip>
      <TexAt y={345} start={L(scene, 2, 0.8)} end={L(scene, 3, 0)} tex={'1\\times4=4'} size={58} />
      <TexAt y={345} start={L(scene, 3, 0.1)} end={L(scene, 4, 0)} tex={'(p+q)^2=(q-p)^2+16'} size={54} />
      <Lbl x={860} y={428} w={500} size={40} color={C.muted} start={L(scene, 3, 0.35)} end={L(scene, 4, 0)}>4pq = 4 × 4 = 16</Lbl>
      <Lbl x={NX(10) + 20} y={698} w={200} size={36} color={C.violet} start={L(scene, 3, 0.4)} end={L(scene, 4, 0)}>sum</Lbl>
      <Lbl x={NX(10) + 20} y={735} w={200} size={36} color={C.amber} start={L(scene, 3, 0.4)} end={L(scene, 4, 0)}>gap</Lbl>
      <TexAt y={345} start={L(scene, 4, 0.1)} end={L(scene, 5, 0)} tex={'2+q<10\\Rightarrow q<8'} size={56} />
      <TexAt y={335} start={L(scene, 5, 0.05)} end={L(scene, 6, 0)} tex={'q=8\\Rightarrow p=4/8=1/2'} size={52} />
      <TexAt y={410} start={L(scene, 5, 0.4)} end={L(scene, 6, 0)} tex={'k=4+1/2+8=12.5'} size={52} />
      <TexAt y={345} start={L(scene, 6, 0.05)} end={L7} tex={'8<k<12.5'} size={68} />
      <Lbl x={860} y={425} w={1020} size={40} color={C.muted} start={L(scene, 6, 0.5)} end={L7}>k slides through every value between</Lbl>
      <Card x={860} y={190} w={1020} border={C.violet} size={48} start={L(scene, 7, 0.15)}>k cancels at one input → a pinned point</Card>
      <Card x={860} y={400} w={1020} border={C.primary} size={48} start={L(scene, 7, 0.55)}>any quadratic → check one rule at a time</Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = keys(f, [[0, 8], [L(scene, 1, 0.9), 8], [L(scene, 2, 0.1), 5], [L(scene, 2, 0.9), 5], [L(scene, 3, 0.1), 13], [L(scene, 4, 0), 13], [L(scene, 4, 0.25), 12]]);
  const rt = rootsOf(k, 2 * k);
  const red = k > 12.5;
  return (
    <>
      <Svg>
        <Plane />
        <Post x={0} start={-20} /><Post x={10} start={-20} />
        <CurveK k={k} />
        {rt && <Dot x={rt[0]} start={-20} color={k < 8.01 ? C.amber : C.primary} />}
        {rt && k >= 8.01 && <Dot x={rt[1]} start={-20} color={red ? C.red : C.primary} />}
      </Svg>
      <ChoiceRow x={860} y={100} mark={0} light={(i) => [L(scene, 4, 0), NEVER, L(scene, 0, 0), L(scene, 3, 0), L(scene, 1, 0)][i]} />
      <GL x={1.2} h={-9} w={440} size={40} color={C.amber} start={L(scene, 0, 0.5)} end={L(scene, 1, 0)}>4 and 4: same root</GL>
      <GL x={0.6} h={-9} w={520} size={38} color={C.red} start={L(scene, 1, 0.3)} end={L(scene, 2, 0)}>skipped: two different roots</GL>
      <GL x={3.2} h={24} w={400} size={40} color={C.red} start={L(scene, 3, 0.4)} end={L(scene, 4, 0)}>height at 10 = −4</GL>
      <GL x={3.6} h={-8} w={300} size={42} color={C.red} start={L(scene, 2, 0.4)} end={L(scene, 3, 0)}>no roots</GL>
      <GL x={10.5} h={0} dx={-175} dy={-62} w={260} size={40} color={C.red} start={L(scene, 3, 0.5)} end={L(scene, 4, 0)}>≈ 10.53</GL>
      <GL x={9.46} h={0} dx={-90} dy={-78} w={200} size={40} color={C.green} start={L(scene, 5, 0.5)}>≈ 9.46</GL>
      <Card x={860} y={185} w={1020} border={C.red} size={46} start={L(scene, 0, 0.1)}>✗ 8, 9, 10, 11, 12 → 5</Card>
      <Card x={860} y={285} w={1020} border={C.red} size={46} start={L(scene, 1, 0.1)}>✗ 1, 2, …, 12 → 12</Card>
      <Card x={860} y={385} w={1020} border={C.red} size={46} start={L(scene, 2, 0.1)}>1 to 7: <TexInline t={'k^2-8k<0'} /></Card>
      <Card x={860} y={485} w={1020} border={C.red} size={46} start={L(scene, 3, 0.1)}>✗ 8, 9, …, 13 → 6</Card>
      <Card x={860} y={585} w={1020} border={C.red} size={46} start={L(scene, 4, 0.1)}>✗ 9, 10, 11 → 3</Card>
      <Card x={860} y={685} w={1020} border={C.green} size={46} start={L(scene, 5, 0.1)}>k = 12: height at 10 is 4 &gt; 0 ✓</Card>
    </>
  );
};
import { Tex } from '../../lib/Tex';
const TexInline: React.FC<{ t: string; s?: number }> = ({ t, s = 46 }) => <Tex tex={t} size={s} />;

// ============================================================ variant-q
export const VariantQ: SceneComponent = ({ scene }) => (
  <>
    <Svg>
      <Plane xm={14} />
      <Post x={0} xm={14} start={L(scene, 1, 0.3)} /><Post x={12} xm={14} start={L(scene, 1, 0.35)} />
      <CurveK k={14} c={3} xm={14} />
    </Svg>
    <QCard variant y={150} marks={[L(scene, 1, 0.25), L(scene, 1, 0.5)]} />
    <Chip x={860} y={470} color={C.violet} solid size={60} start={L(scene, 1, 0.7)}>how many k?</Chip>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QCard variant y={150} size={44} />
    <Countdown scene={scene} seconds={5} x={420} y={560} tick={TICK} />
  </>
);

// ============================================================ variant-a
export const VariantA: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = keys(f, [[L(scene, 4, 0), 14], [L(scene, 4, 0.25), 16], [L(scene, 5, 0.1), 16], [L(scene, 5, 0.4), 14]]);
  const rt = rootsOf(k, 3 * k)!;
  const rows = L(scene, 5, 0);
  const ans = L(scene, 5, 0.88);
  const Y = 430;
  const pops = [13, 14, 15].map((_, i) => L(scene, 5, 0.1 + 0.12 * i));
  return (
    <>
      <Svg>
        <Plane xm={14} />
        <Post x={0} xm={14} start={-20} /><Post x={12} xm={14} start={-20} glow={L(scene, 4, 0.5)} />
        <CurveK k={k} c={3} xm={14} />
        <Dot x={rt[0]} xm={14} start={-20} />
        <Dot x={rt[1]} xm={14} start={-20} color={k > 15.5 ? C.red : C.primary} />
        <VLine x={k / 2} xm={14} start={L(scene, 3, 0.2)} end={L(scene, 4, 0)} color={C.violet} />
        <NumLine x0={920} x1={1840} y={Y} min={11} max={17} ticks={[11, 12, 13, 14, 15, 16, 17]} o={ease(f, rows, 10)}>
          {(px) => (
            <>
              <line x1={px(12)} y1={Y} x2={px(16)} y2={Y} stroke={C.green} strokeWidth={14} strokeLinecap="round" opacity={0.6} />
              <Circ cx={px(12)} cy={Y} open start={rows + 4} /><Circ cx={px(16)} cy={Y} open start={rows + 8} />
              {[13, 14, 15].map((v, i) => <Circ key={v} cx={px(v)} cy={Y} start={pops[i]} color={C.green} r={20} />)}
            </>
          )}
        </NumLine>
      </Svg>
      <GL x={7} h={25} xm={14} dx={10} w={200} size={44} color={C.violet} start={L(scene, 3, 0.3)} end={L(scene, 4, 0)}>middle</GL>
      <GL x={12} h={0} xm={14} dx={-30} dy={-90} align="right" w={420} size={40} color={C.red} start={L(scene, 4, 0.5)} end={L(scene, 5, 0)}>not less than 12</GL>
      <Checklist labels={['fence at 0', 'different roots', 'fence at 12']} lit={[L(scene, 0, 0), L(scene, 1, 0), L(scene, 2, 0)]} fill={[L(scene, 0, 0.8), L(scene, 1, 0.85), L(scene, 2, 0.85)]} texts={['k>0', 'k>12', 'k<16']} />
      <TexAt y={250} end={rows} start={L(scene, 0, 0.15)} tex={'r+s=k>0,\\ rs=3k>0'} size={52} />
      <TexAt y={335} end={rows} start={L(scene, 1, 0.1)} tex={'k^2-12k=k(k-12)>0'} size={52} />
      <TexAt y={410} end={rows} start={L(scene, 1, 0.5)} tex={'\\Rightarrow\\ k>12'} size={52} />
      <TexAt y={495} end={rows} start={L(scene, 2, 0.1)} tex={'12^2-12k+3k=144-9k>0'} size={52} />
      <TexAt y={570} end={rows} start={L(scene, 2, 0.5)} tex={'\\Rightarrow\\ k<16'} size={52} />
      <TexAt y={655} end={L(scene, 4, 0.1)} start={L(scene, 3, 0.2)} tex={'\\dfrac k2<8<12'} size={52} />
      <TexAt y={670} end={rows} start={L(scene, 4, 0.15)} tex={'x^2-16x+48=(x-4)(x-12)'} size={50} />
      <Chip x={1250} y={520} color={C.green} solid size={100} start={ans}><span style={{ padding: '0 30px' }}>3</span></Chip>
      <Confetti x={1330} y={560} start={ans} seed={3} />
      <Sequence from={ans} durationInFrames={60} layout="none"><Audio src={CHIME} volume={0.3} /></Sequence>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t = [L(scene, 0, 0.2), L(scene, 0, 0.5), L(scene, 0, 0.78)];
  const Y = 720;
  const off = 1 - ease(f, L(scene, 1, 0), 10) * 0.0;
  const tick = (y: number, s: number) => <Lbl x={860} y={y} w={60} size={58} color={C.green} start={s + 12}>✓</Lbl>;
  return (
    <>
      <Svg>
        <Plane />
        <Post x={0} start={-20} /><Post x={10} start={-20} />
        <CurveK k={11} />
        <Dot x={R11[0]} start={-20} /><Dot x={R11[1]} start={-20} />
        <NumLine x0={920} x1={1840} y={Y} min={7} max={14} ticks={[8, 9, 10, 11, 12, 13]} o={ease(f, L(scene, 1, 0), 10) * off}>
          {(px) => (
            <>
              <line x1={px(8)} y1={Y} x2={px(12.5)} y2={Y} stroke={C.green} strokeWidth={14} strokeLinecap="round" opacity={0.5} />
              <Circ cx={px(8)} cy={Y} open start={L(scene, 1, 0.1)} color={C.red} />
              <Circ cx={px(12)} cy={Y} start={L(scene, 1, 0.4)} color={C.green} r={20} />
              <Circ cx={px(13)} cy={Y} open start={L(scene, 1, 0.7)} color={C.red} />
            </>
          )}
        </NumLine>
      </Svg>
      <GL x={0.4} h={26} w={160} size={44} color={C.amber} start={t[2]}>2k</GL>
      <GL x={5.6} h={26} w={260} size={44} color={C.amber} start={t[2]}>100 − 8k</GL>
      <TexAt x={920} y={140} w={960} start={t[0] - 10} tex={'\\text{different roots: }k^2-8k>0'} size={48} />
      <TexAt x={920} y={235} w={960} start={t[1] - 10} tex={'0<\\dfrac k2<10\\ \\text{(the middle)}'} size={48} />
      <TexAt x={920} y={385} w={960} start={t[2] - 10} tex={'\\text{height}>0\\text{ at both fences}'} size={48} />
      {tick(140, t[0])}{tick(262, t[1])}{tick(385, t[2])}
      <Lbl x={860} y={475} w={1020} size={40} color={C.muted} start={t[2] + 20}>for a curve that opens up</Lbl>
      <Lbl x={920} y={565} w={200} size={64} color={C.red} start={L(scene, 1, 0.1)}>8 ✗</Lbl>
      <Lbl x={1280} y={565} w={200} size={64} color={C.green} start={L(scene, 1, 0.4)}>12 ✓</Lbl>
      <Lbl x={1560} y={565} w={200} size={64} color={C.red} start={L(scene, 1, 0.7)}>13 ✗</Lbl>
      <SignOff start={L(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};
