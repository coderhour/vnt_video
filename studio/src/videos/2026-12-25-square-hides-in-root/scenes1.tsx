import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { Badge, bx, Card, ChoiceRow, Chip, DistEq, EQ, G, Lbl, Morph, O, px, Street, Svg, tc, TexAt, TICK, tx, V, win, keys, XTick, RowLabels } from './parts';

const L = at;

const QText: React.FC<{ size: number; marks?: number }> = ({ size, marks = 1e9 }) => (
  <div style={{ fontSize: size, fontWeight: 600 }}>How many <Mark on={marks}>integers x</Mark> satisfy</div>
);

// ============================================================ intro
export const Intro: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', whiteSpace: 'nowrap' }}>{tx(EQ(), 70)}</div>
    <Chip x={380} y={520} color={V} solid size={64} start={L(scene, 0, 0.35)}>∞ endless solutions</Chip>
    <Chip x={1060} y={520} color={G} solid size={64} start={L(scene, 1, 0.1)}>integers: ?</Chip>
  </>
);

// ============================================================ question
export const Question: SceneComponent = ({ scene }) => (
  <>
    <Card x={110} y={150} w={1700} h={320} start={0}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 30, textAlign: 'center' }}><QText size={58} marks={L(scene, 2, 0.6)} /></div>
      <Morph x={850} y={150} w={1600} layers={[
        { from: 0, node: tx(EQ(), 58) },
        { from: L(scene, 0, 0.55), node: tx(EQ({ a: true }), 58) },
        { from: L(scene, 1, 0.5), node: tx(EQ({ a: true, b: true }), 58) },
        { from: L(scene, 2, 0.3), node: tx(EQ({ a: true, b: true, c: true }), 58) },
      ]} />
    </Card>
    <ChoiceRow x={500} y={600} show={L(scene, 3, 0.05)} />
  </>
);

// ============================================================ asked
export const Asked: SceneComponent = ({ scene }) => (
  <>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 130, textAlign: 'center', whiteSpace: 'nowrap' }}>{tx(EQ({ colour: true }), 56)}</div>
    <Chip x={960} y={330} color={V} size={64} center start={L(scene, 0, 0.15)}>integers: …, −1, 0, 1, 2, …</Chip>
    <Lbl x={960} y={450} w={900} align="center" size={52} color={C.red} start={L(scene, 0, 0.4)}>no fractions</Lbl>
    <Chip x={960} y={570} color={G} solid size={72} center start={L(scene, 0, 0.6)}>How many x work?</Chip>
  </>
);

// ============================================================ try1
export const Try1: SceneComponent = ({ scene }) => (
  <>
    <Card x={100} y={125} w={1720} h={215} start={0}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 12, textAlign: 'center' }}><QText size={44} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 78, textAlign: 'center', whiteSpace: 'nowrap' }}>{tx(EQ(), 54)}</div>
    </Card>
    <ChoiceRow x={100} y={400} show={0} size={52} />
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

// ============================================================ sol1-name
const C1 = 330, C2 = 900, C3 = 1485;
export const SolName: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => L(scene, i, t);
  return (
    <>
      <Morph x={960} y={125} w={1800} layers={[
        { from: 0, node: tx(EQ({ colour: true }), 56) },
        { from: a(0, 0.12), node: tx(EQ({ colour: true, small: true }), 56) },
        { from: a(0, 0.6), node: tx(EQ({ colour: true, t: true }), 56) },
      ]} />
      <TexAt x={C1} y={250} w={600} size={60} start={a(0, 0.62)} tex={`${tc(V, 't')}=${tc(V, '\\sqrt{x-1}')}`} />
      <TexAt x={C1} y={345} w={600} size={52} start={a(1, 0.1)} tex={'t\\ge0,\\ t^2=x-1'} />
      <TexAt x={C1} y={445} w={600} size={60} start={a(1, 0.55)} tex={'\\boxed{x=t^2+1}'} />
      {/* first big root */}
      <TexAt x={C2} y={250} w={600} size={56} start={a(2, 0.05)} color={G} tex={'x+3-4t'} />
      <TexAt x={C2} y={340} w={600} size={56} start={a(2, 0.3)} end={a(4, 0.1)} tex={'=(t^2+1)+3-4t'} />
      <TexAt x={C2} y={430} w={600} size={56} start={a(2, 0.65)} end={a(4, 0.1)} tex={'=t^2+4-4t'} />
      <TexAt x={C2} y={520} w={600} size={56} start={a(3, 0.1)} end={a(4, 0.1)} tex={'=t^2-4t+4'} />
      <TexAt x={C2} y={610} w={600} size={60} start={a(3, 0.4)} color={G} tex={'\\boxed{=(t-2)^2}'} />
      <TexAt x={C2} y={775} w={600} size={48} start={a(3, 0.7)} end={a(4, 0.1)} color={C.muted} tex={'(t-2)(t-2)'} />
      <TexAt x={C2} y={835} w={600} size={48} start={a(3, 0.7)} end={a(4, 0.1)} color={C.muted} tex={'=t^2-2t-2t+4'} />
      {/* second big root */}
      <TexAt x={C3} y={250} w={600} size={56} start={a(4, 0.04)} color={O} tex={'x+8-6t'} />
      <TexAt x={C3} y={340} w={600} size={56} start={a(4, 0.22)} tex={'=(t^2+1)+8-6t'} />
      <TexAt x={C3} y={430} w={600} size={56} start={a(4, 0.45)} tex={'=t^2-6t+9'} />
      <TexAt x={C3} y={520} w={600} size={60} start={a(4, 0.62)} color={O} tex={'\\boxed{=(t-3)^2}'} />
      <TexAt x={C3} y={685} w={600} size={48} start={a(4, 0.8)} color={C.muted} tex={'(t-3)(t-3)'} />
      <TexAt x={C3} y={745} w={600} size={48} start={a(4, 0.8)} color={C.muted} tex={'=t^2-3t-3t+9'} />
    </>
  );
};

// ============================================================ sol1-distance
export const SolDistance: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const fx = 800, y = 700;
  const t1 = keys(f, [[a(3, 0.1), 1150], [a(3, 0.5), 1150], [a(3, 0.62), 460]]);
  const bar = ease(f, a(3, 0.1) + 10, 10);
  const mid = (fx + t1) / 2;
  return (
    <>
      <Morph x={960} y={125} w={1800} layers={[
        { from: 0, node: tx(`${tc(G, '\\sqrt{(t-2)^2}')}+${tc(O, '\\sqrt{(t-3)^2}')}=1`, 68) },
        { from: a(4, 0.1), node: <DistEq size={68} labels /> },
      ]} />
      <Card x={100} y={290} w={780} h={350} start={a(1, 0.05)} end={a(3, 0)} border={C.line}>{null}</Card>
      <TexAt x={490} y={305} w={700} size={64} start={a(1, 0.15)} end={a(3, 0)} tex={'(-4)^2=16'} />
      <TexAt x={490} y={415} w={700} size={64} start={a(1, 0.4)} end={a(3, 0)} color={C.green} tex={'\\sqrt{16}=4'} />
      <TexAt x={490} y={525} w={700} size={64} start={a(1, 0.65)} end={a(3, 0)} color={C.red} tex={'\\cancel{\\sqrt{16}=-4}'} />
      <TexAt x={1370} y={380} w={800} size={92} start={a(2, 0.15)} end={a(3, 0)} tex={'\\sqrt{a^2}=|a|'} />
      <Lbl x={1370} y={520} w={800} align="center" size={48} color={C.muted} start={a(2, 0.5)} end={a(3, 0)}>the size of a, without its sign</Lbl>
      <Svg>
        <g opacity={win(f, a(3, 0.0), undefined)}>
          <line x1={140} y1={y} x2={1760} y2={y} stroke={C.muted} strokeWidth={8} strokeLinecap="round" />
          <line x1={fx} y1={y} x2={fx} y2={y - 92} stroke={G} strokeWidth={8} strokeLinecap="round" />
          <path d={`M${fx} ${y - 92} l52 20 l-52 20 z`} fill={G} />
          <text x={fx} y={y + 62} textAnchor="middle" fontSize={52} fontWeight={900} fill={G}>2</text>
          <line x1={fx} y1={y - 100} x2={fx + (t1 - fx) * bar} y2={y - 100} stroke={G} strokeWidth={16} strokeLinecap="round" />
          <circle cx={t1} cy={y} r={32} fill={V} stroke="#fff" strokeWidth={5} />
          <text x={t1} y={y + 17} textAnchor="middle" fontSize={50} fontWeight={900} fill="#fff" fontStyle="italic">t</text>
        </g>
      </Svg>
      <div style={{ position: 'absolute', left: mid - 150, top: y - 190, width: 300, textAlign: 'center', opacity: bar }}><Tex tex={'|t-2|'} size={60} color={G} /></div>
      <Lbl x={960} y={400} w={1200} align="center" size={44} color={C.muted} start={a(3, 0.7)}>distance, to the right or to the left</Lbl>
    </>
  );
};

// ============================================================ sol1-walk
export const SolWalk: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const [l1, l2, l3, l4, l5] = [a(1), a(2), a(3), a(4), a(5)];
  const t = keys(f, [[0, 4], [l1 + 5, 4], [l1 + 45, 2.4], [l1 + 100, 2.4], [l1 + 130, 2.7], [l2, 2.7], [l2 + 15, 3], [l2 + 45, 3], [l2 + 68, 2], [l3 + 10, 2], [l3 + 50, 1.2], [l4 - 5, 1.2], [l4 + 10, 1.2], [l4 + 50, 4.1]]);
  const tO = ease(f, a(0, 0.5), 10) * (1 - ease(f, l5 + 5, 10));
  const bars = ease(f, l1 + 30, 12) * (1 - ease(f, l5, 10));
  const gap = ease(f, a(0, 0.45), 12);
  const [x2, x3] = [px('wide', 2), px('wide', 3)];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 125, textAlign: 'center' }}><DistEq size={56} /></div>
      <Svg>
        <Street mode="wide" flags={[2, 3]} flagO={ease(f, a(0, 0.15), 10)} t={t} tO={tO} barO={bars} seg={ease(f, l5 + 20, 20)} />
        <g opacity={gap * (1 - ease(f, l5, 10))} stroke={C.muted} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={`M${x2} 395 v-24 h${x3 - x2} v24`} />
        </g>
      </Svg>
      <Lbl x={(x2 + x3) / 2} y={305} w={400} align="center" size={52} color={C.muted} start={a(0, 0.45)} end={l5}>gap 1</Lbl>
      <Chip x={1500} y={260} color={C.green} solid size={52} center start={l1 + 55} end={l2 - 5}>total = 1 ✓</Chip>
      <Chip x={1500} y={260} color={C.green} size={56} center start={l2 + 18} end={l2 + 48}>1 + 0 = 1</Chip>
      <Chip x={1500} y={260} color={C.green} size={56} center start={l2 + 68} end={l3 - 5}>0 + 1 = 1</Chip>
      <Chip x={1500} y={260} color={C.red} solid size={52} center start={l3 + 55} end={l4 - 5}>more than 1</Chip>
      <Chip x={1500} y={260} color={C.red} solid size={52} center start={l4 + 55} end={l5 - 5}>more than 1</Chip>
      <TexAt x={960} y={250} w={900} size={92} start={a(5, 0.35)} color={V} tex={'2\\le t\\le 3'} />
    </>
  );
};

// ============================================================ sol1-count
export const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const l2 = a(2);
  const mv = ease(f, l2, 22);
  const xs = [5, 6, 7, 8, 9, 10];
  const fin = ease(f, a(1, 0.1), 12);
  return (
    <>
      <TexAt x={960} y={185} size={64} end={l2} start={a(0, 0.0)} tex={'2\\le t\\le3'} />
      <TexAt x={960} y={285} size={64} end={l2} start={a(0, 0.35)} tex={'4\\le t^2\\le9'} w={700} />
      <Lbl x={1180} y={252} w={600} size={48} color={V} start={a(0, 0.5)} end={l2}>t ≥ 0, so squaring<br />keeps the order</Lbl>
      <TexAt x={960} y={385} size={64} end={l2} start={a(0, 0.7)} tex={'4\\le x-1\\le9'} />
      <div style={{ position: 'absolute', left: 460, top: 500 - 370 * mv, width: 1000, textAlign: 'center', opacity: fin, transform: `scale(${1 - 0.3 * mv})`, transformOrigin: '50% 0', whiteSpace: 'nowrap' }}>
        <Tex tex={'\\boxed{5\\le x\\le10}'} size={100} color={G} />
      </div>
      <Svg>
        <g opacity={ease(f, l2, 12)}><Street mode="zoom" flags={[2, 3]} /></g>
        {xs.map((x, i) => <XTick key={x} mode="zoom" x={x} start={l2 + Math.round(227 * (0.14 + 0.13 * i))} />)}
      </Svg>
      {xs.map((x, i) => <Lbl key={x} x={px('zoom', Math.sqrt(x - 1))} y={430} w={120} align="center" size={64} color={V} start={a(3, 0.04 + 0.09 * i)}>{i + 1}</Lbl>)}
      <RowLabels y={600} start={l2 + 20} />
      <Lbl x={110} y={430} w={160} align="center" size={48} color={V} start={a(3, 0.04)}>count</Lbl>
      <Badge x={960} y={270} start={a(3, 0) + 116} text="C · 6" />
    </>
  );
};

// ============================================================ sol1-check
export const SolCheck: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => L(scene, i, t);
  const Y = 680;
  const t6 = Math.sqrt(6);
  const x6 = px('zoom', t6);
  return (
    <>
      <TexAt x={960} y={130} w={1200} size={64} start={a(0, 0.1)} tex={`${tc(V, 't')}=\\sqrt{7-1}=${tc(V, '\\sqrt6')}`} />
      <TexAt x={960} y={225} w={1200} size={64} start={a(0, 0.55)} tex={'\\sqrt4<\\sqrt6<\\sqrt9'} />
      <Svg>
        <XTick mode="zoom" x={7} y={Y} start={0} pre="x = " />
        <Street mode="zoom" y={Y} flags={[2, 3]} t={t6} barO={ease(f, a(1, 0.05), 12)} />
      </Svg>
      <RowLabels y={Y} start={a(0, 0.1)} />
      <Lbl x={(px('zoom', 2) + x6) / 2} y={Y - 192} w={400} align="center" size={56} color={G} start={a(1, 0.15)}>
        <Tex tex={'\\sqrt6-2'} size={56} color={G} />
      </Lbl>
      <Lbl x={(px('zoom', 3) + x6) / 2} y={Y - 252} w={400} align="center" size={56} color={O} start={a(1, 0.3)}>
        <Tex tex={'3-\\sqrt6'} size={56} color={O} />
      </Lbl>
      <Morph x={960} y={330} w={1500} layers={[
        { from: a(1, 0.42), node: tx('(\\sqrt6-2)+(3-\\sqrt6)=3-2=1', 64) },
        { from: a(1, 0.68), node: tx('(\\cancel{\\sqrt6}-2)+(3-\\cancel{\\sqrt6})=3-2=1', 64) },
      ]} />
    </>
  );
};

void bx;
