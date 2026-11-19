import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { Tex } from '../../lib/Tex';
import { Choices } from '../../lib/ui';
import { AMB, AMB_D, Badge, Cl, GRN, GRN_D, GREY, KeyFact, MiniFig, Pie, PolyFig, QuestionCard, VIO } from './figs';
import { Chime, Eq, Mk, Say, Tag, TICK, TokRow } from './parts';

const F = (f: number, a: number, d = 12) => ease(f, a, d);

// =====================================================================================
export const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = (i: number) => 250 + i * 90;
  const facs = ['1\\times36', '2\\times18', '3\\times12', '4\\times9', '6\\times6'];
  const res = ['(7,\\,42)', '(8,\\,24)', '(9,\\,18)', '(10,\\,15)'];
  const pairs: [number, number][] = [[7, 42], [8, 24], [9, 18], [10, 15]];
  const tiles: Pt[] = [[1060, 265], [1470, 265], [1060, 545], [1470, 545]];
  const strike = F(f, at(scene, 2, 0.3), 10);
  return (
    <>
      <KeyFact start={0} x={940} y={112} tex={`(b-6)(c-6)=36`} />
      <Tag x={100} y={150} start={at(scene, 0, 0.45)} color={GRN_D} size={40}>
        b − 6 {'>'} 0 and c − 6 {'>'} 0
      </Tag>
      {facs.map((t, i) => (
        <div key={i}>
          <TokRow x={140} y={y(i)} size={60} toks={[{ tex: t, show: F(f, at(scene, 1, 0.08 + i * 0.17), 10), strike: i === 4 ? strike : 0 }]} />
          {i < 4 && <Eq x={470} y={y(i)} start={at(scene, 3, 0.1 + i * 0.2)} size={60} tex={`+6\\ \\to\\ ${res[i]}`} color={C.ink} />}
        </div>
      ))}
      <Eq x={470} y={y(4)} start={at(scene, 2, 0.15)} size={60} tex={`+6\\ \\to\\ (12,\\,12)`} color={C.muted} />
      <Tag x={470} y={y(4) + 78} start={at(scene, 2, 0.45)} out={at(scene, 3, 0)} color={C.red} size={42}>
        b {'<'} c ✗
      </Tag>
      <Stage>
        {pairs.map((p, i) => (
          <MiniFig key={i} first={3} b={p[0]} c={p[1]} x={tiles[i][0]} y={tiles[i][1]} w={400} h={270} s={52} title={`(${p[0]}, ${p[1]})`} uid={`pf${i}`} o={F(f, at(scene, 3, 0.15 + i * 0.2), 10)} grow={F(f, at(scene, 3, 0.15 + i * 0.2), 16)} />
        ))}
      </Stage>
      <Tag x={140} y={725} start={at(scene, 4, 0.1)} color={C.green} size={50}>
        4 pairs
      </Tag>
      <Say x={430} y={734} start={at(scene, 4, 0.5)} size={38} w={640} color={C.muted}>
        pick this when the list is long
      </Say>
    </>
  );
};

// =====================================================================================
const Strip: React.FC<{ on: number[]; off: number[]; x: number; y: number }> = ({ on, off, x, y }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18 }}>
      {[2, 3, 4, 5, 6].map((v, i) => {
        const a = on[i] !== undefined && f >= on[i] && f < off[i];
        const done = on[i] !== undefined && f >= off[i];
        return (
          <div key={i} style={{ background: a ? C.red : done ? 'rgba(239,67,67,0.14)' : '#fff', color: a ? '#fff' : C.ink, borderRadius: 18, padding: '8px 26px', fontSize: 50, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.07)' }}>
            <span style={{ opacity: 0.6, fontSize: 32, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {v}
          </div>
        );
      })}
    </div>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const LL = (i: number, t = 0) => i === 0 ? at(scene, 0, 0.3 * t) : i === 1 ? at(scene, 0, 0.3 + 0.35 * t) : i === 2 ? at(scene, 0, 0.65 + 0.35 * t) : at(scene, i - 2, t);
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => LL(i, t);
  const dO = F(f, L(0, 0.05), 10) * (1 - F(f, L(3, 0), 8));
  const bO = F(f, L(3, 0.0), 10) * (1 - F(f, L(4, 0), 8));
  const eO = F(f, L(4, 0.0), 10) * (1 - F(f, L(5, 0), 8));
  const aO = F(f, L(5, 0.0), 10);
  const pairs = ['(7,\\,42)', '(8,\\,24)', '(9,\\,18)', '(10,\\,15)'];
  const grow = F(f, L(0, 0.15), 22);
  const eChips = [7, 8, 9, 10, 11, 12];
  return (
    <>
      <Strip on={[L(5), L(3), 1e9, L(0), L(4)]} off={[1e9, L(4), 1e9, L(3), L(5)]} x={560} y={130} />
      <Stage>
        {dO > 0 && <PolyFig first={3} b={12} c={12} P={[430, 600]} s={125} uid="trD" clip={[0, 0, 880, 860]} grow={[grow, grow, grow]} labelSize={50} ld={0.72} o={dO} />}
        {bO > 0 && <PolyFig first={3} b={7} c={42} P={[430, 600]} s={125} uid="trB" clip={[0, 0, 880, 860]} labelSize={50} o={bO} />}
      </Stage>
      {/* D: 5 */}
      <div style={{ opacity: dO }}>
        <Say x={900} y={250} start={L(0, 0.2)} size={50} w={900} color={C.red}>
          5 = counting (12, 12) too
        </Say>
        <Eq x={900} y={370} start={L(1, 0.3)} size={58} tex={`60^\\circ+150^\\circ+150^\\circ=360^\\circ`} />
        <Mk x={1730} y={390} ok start={L(1, 0.8)} />
        <Eq x={900} y={500} start={L(2, 0.3)} size={64} tex={`b=c`} color={C.red} />
        <Tag x={1100} y={504} start={L(2, 0.55)} color={C.red} size={42}>
          needs b {'<'} c ✗
        </Tag>
      </div>
      {/* B: 3 */}
      <div style={{ opacity: bO }}>
        {pairs.map((p, i) => (
          <TokRow key={i} x={1000} y={260 + i * 95} size={60} toks={[{ tex: p, strike: i === 0 ? F(f, L(3, 0.35), 10) : 0, show: F(f, L(3, 0.1 + i * 0.08), 8) }]} />
        ))}
        <Say x={900} y={680} start={L(3, 0.5)} size={40} w={900} color={C.muted}>
          7 sides: the corner isn't a whole number of degrees
        </Say>
      </div>
      {/* E: 6 */}
      <div style={{ opacity: eO }}>
        <Say x={560} y={260} start={L(4, 0.05)} size={50} w={900} color={C.red}>
          every b from 7 to 12
        </Say>
        {eChips.map((v, i) => {
          const o = F(f, L(4, 0.12 + i * 0.09), 8);
          const bad = i >= 4 ? F(f, L(4, 0.72), 8) : 0;
          return (
            <div key={i} style={{ position: 'absolute', left: 420 + i * 170, top: 380, width: 140, height: 120, borderRadius: 24, background: bad > 0 ? 'rgba(239,67,67,0.2)' : '#fff', boxShadow: '0 4px 14px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: bad > 0 ? C.red : C.ink, opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
              {v}
              {bad > 0 && <div style={{ position: 'absolute', width: 120, height: 8, background: C.red, borderRadius: 4, transform: 'rotate(-35deg)' }} />}
            </div>
          );
        })}
        <Tag x={680} y={560} start={L(4, 0.55)} color={C.red} size={56}>
          6 values counted
        </Tag>
      </div>
      {/* A: 2 */}
      <div style={{ opacity: aO }}>
        {pairs.map((p, i) => (
          <TokRow key={i} x={720} y={260 + i * 95} size={60} toks={[{ tex: p, show: i < 2 ? F(f, L(5, 0.05 + i * 0.1), 8) : F(f, L(5, 0.5 + (i - 2) * 0.1), 8), hl: i >= 2 ? F(f, L(5, 0.6), 10) : 0 }]} />
        ))}
        <Tag x={1050} y={320} start={L(5, 0.3)} color={C.red} size={40}>
          stopped here
        </Tag>
        <Say x={720} y={680} start={L(5, 0.62)} size={44} w={1000} color={C.muted}>
          test the whole range
        </Say>
      </div>
    </>
  );
};

// =====================================================================================
export const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const swap = F(f, at(scene, 0, 0.45), 14);
  const grow = F(f, at(scene, 0, 0.05), 20);
  const cols: [string, string, string] = [VIO, GREY, GREY];
  return (
    <>
      <Stage>
        <PolyFig first={3} b={7} c={42} generic={[125, 175]} cols={cols} texts={['3', 'b', 'c']} P={[470, 570]} s={150} uid="v1" clip={[0, 0, 880, 860]} grow={[grow, grow, grow]} labelSize={56} ld={0.62} o={1 - swap} />
        <PolyFig first={4} b={7} c={42} generic={[110, 160]} cols={cols} texts={['4', 'b', 'c']} P={[470, 570]} s={150} uid="v2" clip={[0, 0, 880, 860]} labelSize={56} ld={0.62} o={swap} />
      </Stage>
      <QuestionCard x={940} y={200} w={920} start={at(scene, 1, 0.02)} variant hl={at(scene, 1, 0.45)} />
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <QuestionCard x={100} y={160} w={1050} start={0} variant />
    <Countdown scene={scene} seconds={5} x={1530} y={520} tick={TICK} />
  </>
);

// =====================================================================================
export const VariantAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const X = 900;
  const pie = F(f, L(0, 0.3), 10) * (1 - F(f, L(3, 0.0), 10));
  const slice = F(f, L(0, 0.35), 24);
  const fig = F(f, L(3, 0.05), 12) * (1 - F(f, L(4, 0), 8));
  const minis = F(f, L(4, 0.1), 10);
  const rev = L(4, 0.84);
  return (
    <>
      <Stage>
        <Pie c={[470, 450]} r={170} deg={90} p={slice} color={VIO} o={pie} />
        {fig > 0 && <PolyFig first={4} b={8} c={8} P={[420, 520]} s={140} uid="va" clip={[0, 0, 880, 860]} labelSize={50} ld={0.66} o={fig} />}
        <MiniFig first={4} b={5} c={20} x={50} y={250} w={400} h={330} s={62} title="(5, 20)" uid="m1" o={minis} grow={F(f, L(4, 0.15), 14)} />
        <MiniFig first={4} b={6} c={12} x={470} y={250} w={400} h={330} s={62} title="(6, 12)" uid="m2" o={minis} grow={F(f, L(4, 0.55), 14)} />
      </Stage>
      <div style={{ position: 'absolute', left: 190, top: 690, opacity: pie }}>
        <Eq x={0} y={0} start={L(0, 0.45)} size={54} tex={`90^\\circ=\\dfrac14\\text{ of a full turn}`} />
      </div>
      <Eq x={X} y={130} start={L(0, 0.08)} size={52} tex={`${Cl(VIO, '90^\\circ')}+\\text{turn}_b+\\text{turn}_c=180^\\circ`} />
      <Eq x={X} y={215} start={L(0, 0.4)} size={52} tex={`\\text{turn}_b+\\text{turn}_c=90^\\circ`} />
      <Eq x={X} y={300} start={L(0, 0.72)} size={72} bg tex={`\\dfrac1b+\\dfrac1c=\\dfrac14`} />
      <Eq x={X} y={500} start={L(1, 0.3)} size={64} tex={`(b-4)(c-4)=16`} color={C.green} />
      <TokRow
        x={X}
        y={600}
        size={56}
        toks={[
          { tex: '1\\times16\\qquad', show: F(f, L(2, 0.35), 8) },
          { tex: '2\\times8\\qquad', show: F(f, L(2, 0.55), 8) },
          { tex: '4\\times4', show: F(f, L(2, 0.75), 8), strike: F(f, L(3, 0.4), 10) },
        ]}
      />
      <Tag x={X + 560} y={668} start={L(3, 0.5)} out={L(4, 0)} color={C.red} size={40}>
        b = c ✗
      </Tag>
      <Eq x={X} y={700} start={L(4, 0.2)} size={60} tex={`(5,\\,20)\\quad(6,\\,12)`} />
      <Badge x={1450} y={692} start={rev} text="2 pairs" size={64} />
      <Chime at={L(4, 0.95)} />
    </>
  );
};

// =====================================================================================
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const arcs = F(f, L(0, 0.1), 14);
  const X = 940;
  return (
    <>
      <Stage>
        <PolyFig first={3} b={7} c={42} P={[470, 590]} s={150} uid="rc" clip={[0, 0, 880, 860]} labelSize={52} ld={0.7} arcs={arcs} />
      </Stage>
      <Tag x={X} y={150} start={L(0, 0.4)} color={VIO} size={56}>
        corners = 360°
      </Tag>
      <Eq x={X} y={270} start={L(1, 0.35)} size={60} tex={`\\text{turn}=\\dfrac1n\\text{ of a full turn}`} />
      <Eq x={X} y={430} start={L(2, 0.1)} size={72} bg tex={`\\dfrac1b+\\dfrac1c=\\dfrac16`} />
      <Eq x={X} y={650} start={L(2, 0.55)} size={50} tex={`(7,42)\\ (8,24)\\ (9,18)\\ (10,15)`} />
      <SignOff start={L(3, 0.1)} text="Try the square without peeking!" />
      <div style={{ display: 'none' }}>{[Tex, Choices, Mk, AMB, AMB_D, GRN, KeyFact].length}</div>
    </>
  );
};
