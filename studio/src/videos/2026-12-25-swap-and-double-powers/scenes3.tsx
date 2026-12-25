import { interpolateColors, useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at as L, type SceneComponent } from '../../lib/Explainer';
import { SignOff } from '../../lib/Brand';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, B, Card, Chip, EQ, K, Lb, M, Mk, N, NEVER, PairChip, Svg, T, TICK, win } from './parts';

// ============================================================ sol2-base
const Cluster: React.FC<{ cx: number; cy: number; s: number; e: number; color: string }> = ({ cx, cy, s, e, color }) => {
  const f = useCurrentFrame();
  const o = win(f, s, e);
  return (
    <g opacity={o}>
      <circle cx={cx} cy={cy} r={58} fill="none" stroke={C.blue} strokeWidth={6} />
      {[[-20, -20], [20, -20], [-20, 20], [20, 20]].map((d, i) => <circle key={i} cx={cx + d[0]} cy={cy + d[1]} r={13} fill={color} />)}
    </g>
  );
};

export const SolBase: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const rows = [
    `9 = 3^{2},\\quad 27 = 3^{3}`,
    `4 = 2^{2},\\quad 16 = 2^{4}`,
    `2 = 2^{1},\\quad 16 = 2^{4}`,
  ];
  const cp = (x: string) => `\\text{copies of } p \\text{ in } ${x}`;
  return (
    <>
      {rows.map((r, i) => <T key={i} x={800} y={200 + 120 * i} s={l(0, 0.1 + 0.2 * i)} e={l(1, 0)} tex={r} size={68} w={1300} />)}
      <Chip x={1500} y={330} s={l(0, 0.8)} e={l(1, 0)} color={C.amber} solid size={72}>Luck?</Chip>
      <T x={960} y={110} s={l(1, 0)} e={l(3, 0)} tex={EQ} size={70} />
      <T x={960} y={190} s={l(1, 0.2)} e={l(3, 0)} tex={`\\text{for one prime } p:`} size={56} color={C.muted} />
      <T x={960} y={275} s={l(1, 0.4)} e={l(3, 0)} tex={`(${cp(A)})\\times ${B} = (${cp(B)})\\times 2${A}`} size={52} w={1800} />
      <T x={960} y={365} s={l(2, 0.1)} e={l(3, 0)} tex={`${cp(A)} : ${cp(B)} = 2${A} : ${B}`} size={52} w={1800} />
      <Chip x={960} y={470} w={620} s={l(2, 0.45)} e={l(3, 0)} color={C.violet} size={44}>same for every prime</Chip>
      <Svg>
        <g opacity={win(useCurrentFrame(), l(2, 0.55), l(3, 0))}>
          <rect x={300} y={575} width={520} height={190} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
          <rect x={1100} y={575} width={520} height={190} rx={24} fill="#fff" stroke={C.line} strokeWidth={4} />
          <text x={560} y={615} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.primary}>in a</text>
          <text x={1360} y={615} textAnchor="middle" fontSize={40} fontWeight={800} fill={C.violet}>in b</text>
          <text x={960} y={705} textAnchor="middle" fontSize={64} fontWeight={900} fill={C.ink}>:</text>
        </g>
        {[0, 1].map((i) => <Cluster key={i} cx={470 + 180 * i} cy={690} s={l(2, 0.6 + 0.08 * i)} e={l(3, 0)} color={C.primary} />)}
        {[0, 1, 2].map((i) => <Cluster key={i} cx={1180 + 180 * i} cy={690} s={l(2, 0.66 + 0.08 * i)} e={l(3, 0)} color={C.violet} />)}
      </Svg>
      <Lb x={960} y={785} w={1600} align="center" size={44} color={C.muted} s={l(2, 0.8)} e={l(3, 0)}>for example, ratio 2 : 3 (one group from each prime makes n)</Lb>
      <T x={960} y={110} s={l(3, 0.0)} tex={EQ} size={70} />
      <T x={960} y={280} s={l(3, 0.2)} tex={`${A} = ${N}^{x}`} size={110} />
      <T x={960} y={440} s={l(3, 0.5)} tex={`${B} = ${N}^{x+h}`} size={110} />
      <Chip x={960} y={620} w={1500} s={l(3, 0.75)} color={C.violet} size={46}>h ≥ 1: Solution 1 showed b ≥ 2a, so b &gt; a</Chip>
    </>
  );
};

// ============================================================ sol2-solve
export const SolSolve: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const e5 = l(5, 0);
  const R = (y: number, s: number, tex: string, o: { color?: string; size?: number; e?: number } = {}) => (
    <T x={1020} y={y} s={s} e={o.e ?? e5} tex={tex} size={o.size ?? 48} w={800} align="left" color={o.color} />
  );
  const grey = C.muted;
  return (
    <>
      <T x={60} y={150} s={l(0, 0.1)} e={e5} tex={`${N}^{x\\cdot ${B}} = ${N}^{(x+h)\\cdot 2${A}}`} size={56} w={900} align="left" />
      <T x={60} y={250} s={l(0, 0.4)} e={e5} tex={`x\\cdot ${B} = (x+h)\\cdot 2${A}`} size={56} w={900} align="left" />
      <T x={60} y={330} s={l(0, 0.55)} e={e5} tex={`b / a = ${N}^{x+h} / ${N}^{x} = ${N}^{h}`} size={48} w={900} align="left" color={C.muted} />
      <T x={60} y={415} s={l(0, 0.75)} e={e5} tex={`x\\cdot ${N}^{h} = 2x+2h`} size={56} w={900} align="left" />
      <T x={60} y={520} s={l(1, 0.15)} e={e5} tex={`\\boxed{x(${N}^{h}-2) = 2h}`} size={72} w={900} align="left" pop />
      <Lb x={60} y={700} w={950} size={46} color={C.muted} s={l(1, 0.6)} e={e5}>x ≥ 1, so 0 &lt; bracket ≤ 2h</Lb>
      {R(140, l(2, 0.05), `h=1:\\ x(${N}-2)=2`, { color: C.violet })}
      {R(195, l(2, 0.3), `${N}=3,\\ x=2:\\ (3^{2},3^{3})=(9,27)`)}
      {R(250, l(2, 0.65), `${N}=4,\\ x=1:\\ (4^{1},4^{2})=(4,16)`)}
      {R(325, l(3, 0.05), `h=2:\\ x(${N}^{2}-2)=4`, { color: C.violet })}
      {R(385, l(3, 0.3), `${N}=2,\\ x=2:\\ (2^{2},2^{4})=(4,16)`, { color: grey })}
      <Lb x={1020} y={440} w={500} size={38} color={C.muted} s={l(3, 0.4)} e={e5}>same pair</Lb>
      {R(485, l(3, 0.65), `${N}=3:\\ 3^{2}-2=7>4`, { color: grey })}
      {R(565, l(4, 0.05), `h=3:\\ x(${N}^{3}-2)=6`, { color: C.violet })}
      {R(625, l(4, 0.3), `${N}=2,\\ x=1:\\ (2^{1},2^{4})=(2,16)`)}
      {R(685, l(4, 0.5), `${N}=3:\\ 3^{3}-2=25>6`, { color: grey })}
      {R(750, l(4, 0.7), `h=4:\\ 2^{4}-2=14>8\\ \\text{worse}`, { color: C.red })}
      <PairChip x={420} y={250} s={l(5, 0.1)} a={9} b={27} />
      <PairChip x={960} y={250} s={l(5, 0.2)} a={4} b={16} />
      <PairChip x={1500} y={250} s={l(5, 0.3)} a={2} b={16} />
      <Lb x={960} y={380} w={1400} align="center" size={50} color={C.primary} s={l(5, 0.35)}>the same three pairs as Solution 1</Lb>
      <Card x={250} y={500} w={640} s={l(5, 0.5)} border={C.primary}><div style={{ fontSize: 52, textAlign: 'center' }}>test k: <span style={{ color: C.primary }}>quick</span></div></Card>
      <Card x={970} y={500} w={760} s={l(5, 0.7)} border={C.violet}><div style={{ fontSize: 52, textAlign: 'center' }}>shared base: <span style={{ color: C.violet }}>shows why</span></div></Card>
    </>
  );
};

// ============================================================ traps
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const g = (i: number, ...lost: number[]) => (lost.length ? ease(f, l(i, 0.35), 10) * (lost.includes(i) ? 1 : 1) : 0);
  // which pairs are greyed on which line: 0 -> p3, 1 -> p1, 2 -> p2, 3 -> p1 + p2
  const greyAt = (p: number) => {
    const sets: number[][] = [[3], [1], [2], [1, 2]];
    let v = 0;
    sets.forEach((st, i) => { if (st.includes(p)) v = Math.max(v, ease(f, l(i, 0.45), 10) * (1 - ease(f, l(i + 1, 0.0), 10))); });
    return v;
  };
  void g;
  const cards = [
    { c: 'D', tex: `36+20 = 56`, note: 'stopped at k = 4; k = 8 was waiting' },
    { c: 'B', tex: `20+18 = 38`, note: 'only powers of 2' },
    { c: 'C', tex: `36+18 = 54`, note: 'missed (4, 16)' },
    { c: 'A', tex: `18`, note: 'only (2, 16)' },
  ];
  return (
    <>
      <PairChip x={420} y={108} s={0} a={9} b={27} grey={greyAt(1)} w={400} />
      <PairChip x={960} y={108} s={4} a={4} b={16} grey={greyAt(2)} w={400} />
      <PairChip x={1500} y={108} s={8} a={2} b={16} grey={greyAt(3)} w={400} />
      <Lb x={420} y={236} w={400} align="center" size={44} color={C.muted} s={10}>sum 36</Lb>
      <Lb x={960} y={236} w={400} align="center" size={44} color={C.muted} s={10}>sum 20</Lb>
      <Lb x={1500} y={236} w={400} align="center" size={44} color={C.muted} s={10}>sum 18</Lb>
      {cards.map((c, i) => (
        <div key={c.c}>
          <Card x={200} y={308 + 125 * i} w={1500} s={l(i, 0.12)} border={C.red}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 30 }}>
              <span style={{ fontSize: 52, color: C.muted, width: 80 }}>{c.c}</span>
              <Tex tex={c.tex} size={56} />
              <span style={{ fontSize: 40, color: C.muted, fontWeight: 700 }}>{c.note}</span>
            </div>
          </Card>
          <Mk x={1730} y={328 + 125 * i} ok={false} s={l(i, 0.85)} size={56} />
        </div>
      ))}
    </>
  );
};

// ============================================================ variant
export const VariantQ: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const fade = ease(f, l(0, 0.3), 25);
  const bg = interpolateColors(fade, [0, 1], [C.ink, C.bg]);
  return (
    <>
      <T x={960} y={190} s={0} e={l(0, 0.75)} tex={`${A}^{${B}} = ${B}^{{\\color{${bg}}2}${A}}`} size={120} />
      <T x={960} y={190} s={l(0, 0.75)} tex={`${A}^{${B}} = ${B}^{${A}}`} size={120} pop />
      <T x={960} y={400} s={l(1, 0.1)} tex={`1 < ${A} < ${B},\\ \\text{whole numbers}`} size={72} />
      <Chip x={960} y={560} w={560} s={l(1, 0.6)} color={C.violet} solid size={60}>Find every pair</Chip>
    </>
  );
};

export const Try2: SceneComponent = ({ scene }) => (
  <>
    <Card x={150} y={200} w={1000} s={0}>
      <div style={{ textAlign: 'center' }}>
        <Tex tex={`${A}^{${B}} = ${B}^{${A}}`} size={110} />
        <br />
        <Tex tex={`1 < ${A} < ${B}`} size={72} />
        <div style={{ fontSize: 48, color: C.muted }}>whole numbers: find every pair</div>
      </div>
    </Card>
    <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
  </>
);

// ============================================================ variant-a
export const VariantA: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => L(scene, i, t);
  const e2 = l(2, 0);
  return (
    <>
      <T x={960} y={110} s={0} tex={`${A}^{${B}} = ${B}^{${A}}`} size={76} />
      <T x={960} y={215} s={l(0, 0.1)} e={e2} tex={`${A}^{${A}}\\ \\text{divides}\\ ${A}^{${B}} = ${B}^{${A}}`} size={60} />
      <T x={960} y={305} s={l(0, 0.5)} e={e2} tex={`${B} = ${K}\\cdot ${A}`} size={72} />
      <Lb x={960} y={395} w={1200} align="center" size={48} color={C.muted} s={l(0, 0.75)} e={e2}>k ≥ 2, since b &gt; a</Lb>
      <T x={960} y={490} s={l(1, 0.1)} e={e2} tex={`(${A}^{${K}})^{${A}} = (${K}${A})^{${A}}`} size={64} />
      <T x={960} y={590} s={l(1, 0.4)} e={e2} tex={`${A}^{${K}} = ${K}${A}`} size={64} />
      <T x={960} y={690} s={l(1, 0.7)} e={l(2, 0)} tex={`\\boxed{${A}^{${K}-1} = ${K}}`} size={72} />
      <T x={1560} y={95} s={l(2, 0)} tex={`\\boxed{${A}^{${K}-1} = ${K}}`} size={56} w={500} />
      <T x={960} y={235} s={l(2, 0.0)} tex={`${K} = 2:\\ \\ ${A}^{1} = 2,\\ \\text{so } ${A} = 2,\\ ${B} = 2\\times 2 = 4`} size={60} w={1700} />
      <T x={960} y={325} s={l(2, 0.6)} tex={`2^{4} = 16 = 4^{2}`} size={72} />
      <Mk x={1320} y={335} ok s={l(2, 0.8)} />
      <T x={960} y={420} s={l(3, 0.1)} tex={`${K} = 3:\\ \\ 2^{2} = 4 > 3`} size={60} />
      <T x={960} y={510} s={l(3, 0.35)} tex={`${K} = 4:\\ \\ 2^{3} = 8 > 4`} size={60} />
      <Lb x={960} y={600} w={1200} align="center" size={50} color={C.muted} s={l(3, 0.55)}>doubling beats +1</Lb>
      <Chip x={960} y={680} w={640} s={l(3, 0.75)} color={C.green} solid size={72}>(2, 4) only</Chip>
    </>
  );
};

// ============================================================ recap
export const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => L(scene, i, t);
  const phase = f < l(0, 0.5) ? 0 : 1;
  const outer = phase === 0 && f > l(0, 0.25);
  const oc = (s: string) => (outer ? amberc(s) : s);
  const cells = [3, 4, 5, 6, 7, 8, 9];
  const ok = [3, 4, 8];
  return (
    <>
      <T x={960} y={170} s={0} e={l(0, 0.5)} tex={`(\\,${A}^{${K}}\\,)^{${oc(A)}} = (\\,${K}^{2}${A}^{2}\\,)^{${oc(A)}}`} size={100} />
      {phase === 1 && <T x={960} y={170} s={l(0, 0.5)} tex={`(\\,\\boxed{${A}^{${K}}}\\,)^{${A}} = (\\,\\boxed{${K}^{2}${A}^{2}}\\,)^{${A}}`} size={100} />}
      <Lb x={960} y={390} w={1500} align="center" size={50} color={C.muted} s={l(0, 0.55)}>same outside exponent, so compare the insides</Lb>
      {cells.map((k, i) => {
        const s = l(1, 0.1 + 0.08 * i);
        const o = win(f, s);
        const good = ok.includes(k);
        const x = 190 + 230 * i;
        return (
          <div key={k} style={{ position: 'absolute', left: x - 90, top: 520, width: 180, height: 150, borderRadius: 24, background: '#fff', opacity: o, border: `5px solid ${k === 9 ? C.amber : good ? C.green : C.line}`, textAlign: 'center' }}>
            <Tex tex={`${K} = ${k}`} size={52} />
            <div style={{ marginTop: 6, fontSize: 52, fontWeight: 900, color: good ? C.green : k === 9 ? C.amber : C.red }}>{k === 9 ? '⚑' : good ? '✓' : '✗'}</div>
          </div>
        );
      })}
      <Lb x={190 + 230 * 6 - 110} y={700} w={440} align="center" size={44} color={C.amber} s={l(1, 0.75)}>why can we stop?</Lb>
      <SignOff start={L(scene, 2, 0.1)} text="Now go try the variant again without me!" />
    </>
  );
};
const amberc = (s: string) => `{\\color{${C.amber}}${s}}`;
void M; void N; void NEVER; void EQ;
