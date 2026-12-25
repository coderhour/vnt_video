import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Badge, bx, Card, Chip, DistEq, DotRow, G, Lbl, Morph, O, px, Street, Svg, tc, TexAt, TICK, tx, V, win, XTick, RowLabels } from './parts';

const L = at;

// ============================================================ sol2-zones
const TINT = ['#e8e4ff', '#d8f5ea', '#fdebc8'];
const RT = [235, 430, 625];
const GX = (t: number) => 1240 + 110 * t, GY = (v: number) => 760 - 110 * v;
export const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const tabEnd = a(8, 0);
  const slot = (r: number, k: number) => RT[r] + 15 + 80 * k;
  const CX = 720;
  const dr = (from: number, p: number) => Math.min(1, Math.max(0, (f - from) / p));
  const s1 = dr(a(2, 0.5), 30), s2 = dr(a(5, 0.4), 30), s3 = dr(a(6, 0.7), 40);
  const glow = ease(f, a(8, 0.05), 12);
  const seg = (x1: number, y1: number, x2: number, y2: number, p: number, col: string, w: number) =>
    p > 0 ? <line x1={GX(x1)} y1={GY(y1)} x2={GX(x1 + (x2 - x1) * p)} y2={GY(y1 + (y2 - y1) * p)} stroke={col} strokeWidth={w} strokeLinecap="round" /> : null;
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 125, opacity: 1 }}><DistEq size={52} /></div>
      {RT.map((y, i) => <Card key={i} x={40} y={y - 12} w={1130} h={190} start={0} end={tabEnd} border={C.line} />)}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ position: 'absolute', left: 58, top: RT[i] + 8, width: 250, height: 130, borderRadius: 20, background: TINT[i], opacity: ease(f, [a(1, 0), a(4, 0), a(6, 0)][i], 8) * (1 - ease(f, tabEnd, 8)) }} />
      ))}
      <TexAt x={183} y={RT[0] + 36} w={240} size={60} start={a(1, 0.0)} end={tabEnd} tex={'t<2'} />
      <TexAt x={183} y={RT[1] + 40} w={240} size={50} start={a(4, 0.0)} end={tabEnd} tex={'2\\le t\\le3'} />
      <TexAt x={183} y={RT[2] + 36} w={240} size={60} start={a(6, 0.0)} end={tabEnd} tex={'t>3'} />
      {/* row 1 */}
      <TexAt x={CX} y={slot(0, 0)} w={640} size={50} start={a(1, 0.3)} end={a(2, 0.05)} tex={'t-2<0,\\ t-3<0'} />
      <Lbl x={CX} y={slot(0, 1) + 4} w={640} align="center" size={50} color={C.muted} start={a(1, 0.55)} end={a(2, 0.05)}>flip: 2 − t and 3 − t</Lbl>
      <TexAt x={CX} y={slot(0, 0)} w={640} size={50} start={a(2, 0.05)} end={tabEnd} tex={'(2-t)+(3-t)=5-2t'} />
      <TexAt x={CX} y={slot(0, 1)} w={640} size={50} start={a(2, 0.5)} end={tabEnd} tex={'5-2t=1,\\ t=2'} />
      <Lbl x={960} y={slot(0, 1) + 6} w={300} size={46} color={C.red} start={a(3, 0.3)} end={tabEnd}>none ✗</Lbl>
      {/* row 2 */}
      <TexAt x={CX} y={slot(1, 0)} w={640} size={50} start={a(4, 0.2)} end={a(5, 0.05)} tex={'t-2\\ge0,\\ t-3\\le0'} />
      <Lbl x={CX} y={slot(1, 1) + 4} w={640} align="center" size={50} color={C.muted} start={a(4, 0.55)} end={a(5, 0.05)}>flip only: 3 − t</Lbl>
      <Morph x={CX} y={slot(1, 0)} w={640} end={tabEnd} layers={[
        { from: a(5, 0.05), node: tx('(t-2)+(3-t)=1', 50) },
        { from: a(5, 0.35), node: tx('(\\cancel{t}-2)+(3-\\cancel{t})=1', 50) },
      ]} />
      <Lbl x={960} y={slot(1, 1) + 6} w={300} size={46} color={C.green} start={a(5, 0.8)} end={tabEnd}>every t ✓</Lbl>
      {/* row 3 */}
      <TexAt x={CX} y={slot(2, 0)} w={640} size={50} start={a(6, 0.15)} end={a(6, 0.35)} tex={'t-2>0,\\ t-3>0'} />
      <TexAt x={CX} y={slot(2, 0)} w={640} size={50} start={a(6, 0.35)} end={tabEnd} tex={'(t-2)+(t-3)=2t-5'} />
      <TexAt x={CX} y={slot(2, 1)} w={640} size={50} start={a(6, 0.65)} end={tabEnd} tex={'2t-5=1,\\ t=3'} />
      <Lbl x={960} y={slot(2, 1) + 6} w={300} size={46} color={C.red} start={a(7, 0.4)} end={tabEnd}>none ✗</Lbl>
      {/* graph */}
      <Svg>
        <rect x={GX(0)} y={GY(5.2)} width={GX(5.2) - GX(0)} height={GY(0) - GY(5.2)} fill="#fff" stroke={C.line} strokeWidth={3} rx={10} />
        <rect x={GX(0)} y={GY(5.2)} width={GX(2) - GX(0)} height={GY(0) - GY(5.2)} fill={TINT[0]} opacity={0.8} />
        <rect x={GX(2)} y={GY(5.2)} width={GX(3) - GX(2)} height={GY(0) - GY(5.2)} fill={TINT[1]} opacity={0.9} />
        <rect x={GX(3)} y={GY(5.2)} width={GX(5.2) - GX(3)} height={GY(0) - GY(5.2)} fill={TINT[2]} opacity={0.8} />
        <line x1={GX(0)} y1={GY(0)} x2={GX(5.2)} y2={GY(0)} stroke={C.muted} strokeWidth={4} />
        <line x1={GX(0)} y1={GY(0)} x2={GX(0)} y2={GY(5.2)} stroke={C.muted} strokeWidth={4} />
        {[0, 1, 2, 3, 4, 5].map((k) => <text key={k} x={GX(k)} y={GY(0) + 46} textAnchor="middle" fontSize={44} fontWeight={800} fill={C.muted}>{k}</text>)}
        {[1, 5].map((k) => <text key={k} x={GX(0) - 16} y={GY(k) + 15} textAnchor="end" fontSize={44} fontWeight={800} fill={C.muted}>{k}</text>)}
        <text x={GX(5.2) + 22} y={GY(0) + 46} fontSize={44} fontWeight={900} fill={V} fontStyle="italic">t</text>
        <line x1={GX(0)} y1={GY(1)} x2={GX(5.2)} y2={GY(1)} stroke={C.muted} strokeWidth={4} strokeDasharray="12 12" opacity={ease(f, a(1, 0.3), 12)} />
        <text x={GX(5.2) - 12} y={GY(1) + 52} textAnchor="end" fontSize={48} fontWeight={900} fill={C.muted} opacity={ease(f, a(1, 0.3), 12)}>total = 1</text>
        <text x={GX(0)} y={GY(5.2) - 18} textAnchor="middle" fontSize={48} fontWeight={900} fill={C.muted}>total</text>
        {seg(0, 5, 2, 1, s1, V, 10)}
        {seg(3, 1, 5, 5, s3, V, 10)}
        {s2 > 0 && glow > 0 && <line x1={GX(2)} y1={GY(1)} x2={GX(3)} y2={GY(1)} stroke={O} strokeWidth={32} strokeLinecap="round" opacity={0.45 * glow} />}
        {seg(2, 1, 3, 1, s2, G, 14)}
        <circle cx={GX(2)} cy={GY(1)} r={s1 >= 1 ? 17 : 0} fill={s2 > 0.1 ? G : '#fff'} stroke={s2 > 0.1 ? '#fff' : V} strokeWidth={s2 > 0.1 ? 4 : 7} />
        <circle cx={GX(3)} cy={GY(1)} r={s2 >= 1 ? 17 : 0} fill={G} stroke="#fff" strokeWidth={4} />
      </Svg>
      {/* conclusion (replaces the table) */}
      <TexAt x={CX} y={270} w={900} size={80} start={a(8, 0.1)} color={V} tex={'2\\le t\\le3'} />
      <TexAt x={CX} y={380} w={900} size={80} start={a(8, 0.4)} tex={'5\\le x\\le10'} />
      <Lbl x={CX} y={500} w={900} align="center" size={72} start={a(8, 0.65)}>6 integers</Lbl>
      <Badge x={CX} y={600} start={a(8, 0) + 134} text="C" size={80} />
      <Chip x={CX} y={725} color={V} size={50} center start={a(9, 0.05)}>Messier pieces? Split into zones.</Chip>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const [a1, a2, a3, a4, a5, a6] = [a(1), a(2), a(3), a(4), a(5), a(6)];
  const dot10 = 1 - 0.75 * ease(f, a(2, 0.3), 8) * (1 - ease(f, a(2, 0.62), 8));
  const st = 650;
  const Hd: React.FC<{ s: number; e?: number; ch: string; v: string }> = ({ s, e, ch, v }) => (
    <>
      <Card x={90} y={140} w={1740} h={700} start={s} end={e} border={C.red} />
      <Lbl x={140} y={160} w={400} size={72} color={C.red} start={s} end={e}>{ch} · {v}</Lbl>
    </>
  );
  return (
    <>
      <Hd s={0} e={a2} ch="A" v="2" />
      <Hd s={a2} e={a3} ch="B" v="5" />
      <Hd s={a3} e={a5} ch="D" v="7" />
      <Hd s={a5} ch="E" v="10" />
      {/* A */}
      <TexAt x={560} y={290} w={800} size={64} start={a(0, 0.25)} end={a2} tex={'t=2\\to x=5'} />
      <TexAt x={560} y={385} w={800} size={64} start={a(0, 0.55)} end={a2} tex={'t=3\\to x=10'} />
      <Lbl x={1360} y={320} w={460} align="center" size={56} color={C.green} start={a1 + 110} end={a2}>
        <Tex tex={'x=7:\\ t=\\sqrt6'} size={64} color={C.green} />
      </Lbl>
      {/* B */}
      <TexAt x={960} y={270} w={900} size={80} color={C.red} start={a(2, 0.2)} end={a3} tex={'10-5=5'} />
      <DotRow x0={560} y={410} items={['5', '6', '7', '8', '9', '10']} start={(i) => a(2, 0.1) + i * 6} fade={(i) => (i === 5 ? dot10 : 1) * win(f, a2, a3)} />
      <TexAt x={960} y={560} w={900} size={80} color={C.green} start={a(2, 0.62)} end={a3} tex={'10-5+1=6'} />
      {/* D */}
      <DotRow x0={480} y={380} items={['5', '6', '7', '8', '9', '10', '11']} ring={6} start={(i) => a3 + 10 + i * 7} fade={() => win(f, a3, a4)} />
      <TexAt x={960} y={330} w={1000} size={68} start={a(4, 0.3)} end={a5} tex={'t=\\sqrt{10}>\\sqrt9=3'} />
      <Chip x={960} y={440} color={C.red} solid size={52} center start={a(4, 0.6)} end={a5}>total more than 1 ✗</Chip>
      {/* A + D street */}
      <Svg>
        <g opacity={win(f, 0, a2) + win(f, a4, a5)}><Street mode="zoom" y={st} flags={[2, 3]} xa={150} xb={1770} /></g>
        <g opacity={win(f, 0, a2)}>
          <XTick mode="zoom" x={5} y={st} start={a(0, 0.3)} />
          <XTick mode="zoom" x={10} y={st} start={a(0, 0.6)} />
          {[6, 7, 8, 9].map((x, i) => <XTick key={x} mode="zoom" x={x} y={st} color={C.green} start={a1 + 15 + 12 * i} />)}
        </g>
        <g opacity={win(f, a4, a5)}><XTick mode="zoom" x={11} y={st} color={C.red} start={a(4, 0.2)} pre="x = " /></g>
      </Svg>
      <RowLabels y={st} x={190} start={a(0, 0.1)} end={a2} />
      <RowLabels y={st} x={190} start={a4} end={a5} />
      {/* E */}
      <TexAt x={960} y={280} w={1100} size={76} start={a5 + 12} tex={'(t-2)+(t-3)=1'} />
      <Chip x={960} y={400} color={C.red} solid size={52} center start={a(5, 0.45)}>absolute value bars missing</Chip>
      <TexAt x={960} y={510} w={1400} size={68} start={a6 + 12} tex={'2t-5=1\\ \\Rightarrow\\ t=3\\ \\Rightarrow\\ x=10'} />
      <Chip x={960} y={650} color={C.red} size={52} center start={a(6, 0.55)}>10 is an x, not how many</Chip>
    </>
  );
};

// ============================================================ variant
const VEQ = (o: { small?: boolean; c?: boolean } = {}) => {
  const s = o.small ? bx(V, tc(V, '\\sqrt{x-2}')) : tc(V, '\\sqrt{x-2}');
  return `\\sqrt{x-1-2${s}}+\\sqrt{x+7-6${s}}${o.c ? bx(V, '=2') : '=2'}`;
};
export const Variant: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={150} w={1720} h={470} start={0}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 36, textAlign: 'center', fontSize: 56, fontWeight: 600 }}>Your turn! A new equation:</div>
      <Morph x={860} y={170} w={1640} layers={[
        { from: 0, node: tx(VEQ(), 62) },
        { from: L(scene, 0, 0.4), node: tx(VEQ({ small: true }), 62) },
        { from: L(scene, 1, 0.1), node: tx(VEQ({ small: true, c: true }), 62) },
      ]} />
    </Card>
    <Lbl x={960} y={505} w={1500} align="center" size={64} color={G} start={L(scene, 1, 0.45)}>How many integers x?</Lbl>
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={125} w={1720} h={260} start={0}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 22, textAlign: 'center', fontSize: 48, fontWeight: 600 }}>How many integers x satisfy</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', whiteSpace: 'nowrap' }}>{tx(VEQ(), 58)}</div>
    </Card>
    <Countdown scene={scene} seconds={5} x={960} y={670} tick={TICK} />
  </>
);

// ============================================================ variant-sol
export const VariantSol: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const [a3, a4, a5] = [a(3), a(4), a(5)];
  const [x1, x3] = [px('var', 1), px('var', 3)];
  const y = 740;
  return (
    <>
      <TexAt x={960} y={130} w={1500} size={56} start={a(0, 0.25)} tex={`${tc(V, 't')}=\\sqrt{x-2},\\ t^2=x-2,\\ x=t^2+2`} />
      <TexAt x={960} y={215} w={1500} size={54} start={a(1, 0.15)} end={a3} color={G} tex={'(t^2+2)-1-2t=t^2-2t+1=(t-1)^2'} />
      <TexAt x={960} y={300} w={1500} size={54} start={a(2, 0.15)} end={a3} color={O} tex={'(t^2+2)+7-6t=t^2-6t+9=(t-3)^2'} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 215, textAlign: 'center', opacity: win(f, a3 + 6) }}><DistEq size={60} a={1} b={3} total="2" /></div>
      <Svg>
        <g opacity={win(f, a3 + 10, a4)}>
          <Street mode="var" flags={[1, 3]} flagO={1} seg={ease(f, a(3, 0.65), 20)} />
          <g stroke={C.muted} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ease(f, a(3, 0.4), 12)}>
            <path d={`M${x1} 625 v-24 h${x3 - x1} v24`} />
          </g>
        </g>
      </Svg>
      <Lbl x={(x1 + x3) / 2} y={530} w={400} align="center" size={52} color={C.muted} start={a(3, 0.4)} end={a4}>gap 2</Lbl>
      <TexAt x={960} y={295} w={900} size={66} start={a(3, 0.75)} color={V} tex={'1\\le t\\le3'} />
      <TexAt x={960} y={385} w={900} size={66} start={a(4, 0.1)} tex={'1\\le t^2\\le9'} />
      <TexAt x={960} y={470} w={900} size={66} start={a(4, 0.55)} tex={'3\\le x\\le11'} />
      <TexAt x={560} y={575} w={800} size={72} start={a5 + 12} tex={'11-3+1=9'} />
      <DotRow x0={400} y={700} step={120} items={['3', '4', '5', '6', '7', '8', '9', '10', '11']} start={(i) => a5 + 40 + i * 6} />
      <Badge x={1500} y={560} start={a5 + 157} text="9" size={110} />
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const [x2, x3] = [px('wide', 2), px('wide', 3)];
  return (
    <>
      <TexAt x={480} y={150} w={800} size={72} start={a(0, 0.05)} tex={'\\sqrt{\\ \\cdots\\ \\sqrt{\\ \\ \\ }\\ }'} />
      <Chip x={480} y={290} color={V} solid size={52} center start={a(0, 0.35)}>name it t</Chip>
      <TexAt x={480} y={380} w={800} size={76} start={a(0, 0.6)} color={V} tex={'(t-\\square)^2'} />
      <TexAt x={1400} y={150} w={800} size={84} start={a(1, 0.05)} tex={'\\sqrt{a^2}=|a|'} />
      <Lbl x={1400} y={265} w={800} align="center" size={52} color={C.muted} start={a(1, 0.2)}>= a distance</Lbl>
      <Svg>
        <g opacity={ease(f, a(1, 0.3), 10)}><Street mode="wide" y={720} flags={[2, 3]} seg={ease(f, a(1, 0.5), 20)} /></g>
      </Svg>
      <Lbl x={(x2 + x3) / 2} y={540} w={1500} align="center" size={56} color={V} start={a(1, 0.6)}>total = gap: stand anywhere from flag to flag</Lbl>
      <SignOff start={a(2, 0.1)} text="Keep that pencil moving!" />
    </>
  );
};
