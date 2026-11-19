import { useCurrentFrame } from 'remotion';
import { SignOff } from '../../lib/Brand';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { A, Bq, Brace, CardBg, Chime, Chips, Eq, F, GMc, AMc, GRN, Mk, OK, Parts, RD, Say, Stage, Tag, TICK, Tk, VIO, type ChipState, type Part } from './kit';
import { FormulaCard } from './s1';
import { NEUTRAL, Pinwheel, mapper } from './pin';

const T = (s: string, size = 48) => <span style={{ whiteSpace: 'nowrap' }}><Tex tex={s} size={size} /></span>;

// =============================================================================================
// Example 3
// =============================================================================================
const EQ3 = (s: number[]): Part[] => [
  { tex: '(x^2 + 1)', start: s[0] },
  { tex: '(y^2 + 9)', start: s[1] },
  { tex: '(z^2 + 4)', start: s[2] },
  { tex: '= 48xyz', start: s[3] },
];
const ch3 = (start: (i: number) => number): ChipState[] => ['1', '4', '6', '8', '12'].map((l, i) => ({ label: T(l), start: start(i) }));

const Q3: React.FC<{ p1: number; p2: number; eq: number[]; ch: (i: number) => number }> = ({ p1, p2, eq, ch }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 300, top: 118, ...fadeUp(f, p1), background: C.violet, color: '#fff', borderRadius: 999, padding: '6px 30px', fontSize: 46, fontWeight: 900 }}>Example 2 · challenge</div>
      <div style={{ position: 'absolute', left: 300, top: 205, width: 1320, ...fadeUp(f, p2), fontSize: 52, fontWeight: 700, lineHeight: 1.3 }}>
        How many ordered triples {T('(x, y, z)', 52)} of real numbers make this true?
      </div>
      <Parts x={300} y={380} size={68} parts={EQ3(eq)} gap={14} />
      <Chips x={300} y={540} items={ch3(ch)} />
    </>
  );
};

export const Ex3: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  return <Q3 p1={a(0, 0.05)} p2={a(0, 0.4)} eq={[a(1, 0.12), a(1, 0.32), a(1, 0.52), a(1, 0.72)]} ch={(i) => a(2, 0.1 + i * 0.17)} />;
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Q3 p1={-20} p2={-20} eq={[-20, -20, -20, -20]} ch={() => -20} />
    <div style={{ position: 'absolute', left: 0, top: 0, transform: 'scale(0.58)', transformOrigin: '0 0' }}>
      <Countdown scene={scene} seconds={5} x={2830} y={1130} tick={TICK} />
    </div>
  </>
);

// 2 x 4 sign grid
const PATS: { s: string; minus: number }[] = [
  { s: '(+, +, +)', minus: 0 },
  { s: '(+, +, −)', minus: 1 },
  { s: '(+, −, +)', minus: 1 },
  { s: '(−, +, +)', minus: 1 },
  { s: '(+, −, −)', minus: 2 },
  { s: '(−, +, −)', minus: 2 },
  { s: '(−, −, +)', minus: 2 },
  { s: '(−, −, −)', minus: 3 },
];
const SignGrid: React.FC<{ y: number; start: number; good?: (i: number) => number; bad?: (i: number) => number; blink?: (i: number) => number; tags?: number; x?: number; final?: boolean }> = ({ y, start, good, bad, blink, tags = 1, x = 220, final }) => {
  const f = useCurrentFrame();
  return (
    <>
      {PATS.map((p, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const g = final ? (p.minus % 2 === 0 ? 1 : 0) : good ? ease(f, good(i), 8) : 0;
        const b = final ? (p.minus % 2 === 1 ? 1 : 0) : bad ? ease(f, bad(i), 8) : 0;
        const bl = blink ? blink(i) : 0;
        const fo = b > 0 ? 1 - 0.65 * ease(f, (bad?.(i) ?? 0) + 14, 10) : 1;
        return (
          <div key={i} style={{ position: 'absolute', left: x + col * 380, top: y + row * 140, width: 360, height: 120, borderRadius: 22, background: g > 0 ? OK : b > 0 ? '#fdecec' : C.card, border: `5px solid ${g > 0 ? OK : b > 0 ? RD : C.line}`, boxShadow: `0 4px 14px rgba(30,40,80,0.07)${bl > 0 ? `, 0 0 ${36 * bl}px ${C.amber}` : ''}`, opacity: ease(f, start + i * 3, 10) * (final ? (b > 0 ? 0.55 : 1) : fo), transform: `scale(${1 + 0.07 * bl})`, textAlign: 'center', paddingTop: 8 }}>
            <div style={{ fontSize: 50, fontWeight: 900, color: g > 0 ? '#fff' : b > 0 ? RD : C.ink, textDecoration: b > 0 ? 'line-through' : 'none' }}>{p.s}</div>
            <div style={{ fontSize: 34, fontWeight: 800, color: g > 0 ? '#fff' : C.muted, opacity: tags }}>{p.minus} minus {p.minus === 1 ? 'sign' : 'signs'}</div>
          </div>
        );
      })}
    </>
  );
};

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const sw = (k: number) => a(4, 0.4 + k * 0.09);
  const X = 340;
  const row = (y: number, n: number, parts: Part[], size = 60) => <Parts x={X} y={y} size={size} out={a(5, 0)} parts={parts} gap={14} />;
  const t0 = a(5, 0);
  void n0;
  return (
    <>
      <CardBg x={200} y={110} w={1520} h={740} out={a(5, 0)} />
      {/* L1-L2 detail rows (one at a time) */}
      <Parts x={X} y={160} size={56} out={a(1, 0)} parts={[{ tex: `${AMc('\\dfrac{x^2+1}{2}')}`, start: a(0, 0.12) }, { tex: '\\ge', start: a(0, 0.3) }, { tex: `${GMc('\\sqrt{x^2 \\cdot 1}')} = |x|`, start: a(0, 0.45) }]} gap={14} />
      <Tag x={X + 560} y={340} start={a(0, 0.55)} out={a(1, 0)} color={C.muted} size={48}>√(x²) = |x|, never negative</Tag>
      <Parts x={X} y={160} size={56} out={a(1, 0.5)} parts={[{ tex: `y^2 + 9 \\ge 2\\sqrt{9y^2} = 6|y|`, start: a(1, 0.08) }]} />
      <Parts x={X} y={160} size={56} out={a(2, 0)} parts={[{ tex: `z^2 + 4 \\ge 2\\sqrt{4z^2} = 4|z|`, start: a(1, 0.55) }]} />
      {/* the stack */}
      {row(325, 0, [{ tex: 'x^2 + 1', start: a(0, 0.7) }, { tex: '\\ge', start: a(0, 0.7), tex2: '=', swap: sw(0) }, { tex: '2|x|', start: a(0, 0.7) }])}
      {row(415, 0, [{ tex: 'y^2 + 9', start: a(1, 0.42) }, { tex: '\\ge', start: a(1, 0.42), tex2: '=', swap: sw(1) }, { tex: '6|y|', start: a(1, 0.42) }])}
      {row(505, 0, [{ tex: 'z^2 + 4', start: a(1, 0.88) }, { tex: '\\ge', start: a(1, 0.88), tex2: '=', swap: sw(2) }, { tex: '4|z|', start: a(1, 0.88) }])}
      <Tag x={X + 560} y={340} start={a(2, 0.05)} color={C.muted} size={48}>all ≥ 0, multiply</Tag>
      {row(610, 0, [{ tex: '(x^2+1)(y^2+9)(z^2+4)', start: a(2, 0.3) }, { tex: '\\ge', start: a(2, 0.3), tex2: '=', swap: sw(3) }, { tex: '48|xyz|', start: a(2, 0.3) }], 56)}
      <Parts x={X + 1040} y={625} size={48} out={a(5, 0)} parts={[{ tex: '2 \\cdot 6 \\cdot 4 = 48', start: a(2, 0.65) }]} />
      {row(720, 0, [{ tex: '\\text{left}', start: a(3, 0.05) }, { tex: '\\ge', start: a(3, 0.05), tex2: '=', swap: sw(4) }, { tex: '48|xyz|', start: a(3, 0.05) }, { tex: '\\ge', start: a(3, 0.45), tex2: '=', swap: sw(5) }, { tex: '48xyz', start: a(3, 0.45) }, { tex: '=', start: a(3, 0.45) }, { tex: '\\text{right}', start: a(3, 0.45) }], 56)}
      {/* L7, L8 */}
      <CardBg x={200} y={110} w={1520} h={740} start={t0} />
      <Parts centre={960} y={150} size={72} parts={[{ tex: 'x^2 = 1,', start: a(2, 0.2) }, { tex: 'y^2 = 9,', start: a(2, 0.5) }, { tex: 'z^2 = 4', start: a(2, 0.75) }]} gap={30} />
      <Parts centre={960} y={250} size={72} parts={[{ tex: 'x = \\pm 1,', start: a(6, 0.2) }, { tex: 'y = \\pm 3,', start: a(6, 0.5) }, { tex: 'z = \\pm 2', start: a(6, 0.75) }]} gap={30} />
      <Tag centre={960} y={355} start={a(7, 0.45)} color={C.muted} size={48}>xyz {'>'} 0 → even number of − signs</Tag>
      <SignGrid y={450} start={a(7, 0.05)} x={220} good={(i) => [a(8, 0.12), 1e9, 1e9, 1e9, a(8, 0.4), a(8, 0.5), a(8, 0.6), 1e9][i]} bad={(i) => [1e9, a(8, 0.72), a(8, 0.72), a(8, 0.72), 1e9, 1e9, 1e9, a(8, 0.72)][i]} tags={1} />
      <Parts centre={900} y={730} size={52} parts={[{ tex: '(1, 3, 2),\\ (1, -3, -2),\\ (-1, 3, -2),\\ (-1, -3, 2)', start: a(8, 0.8) }]} />
      <Tag x={1545} y={738} start={a(8, 0.9)} color={OK} size={50}>B   4</Tag>
      <Chime at={a(8, 0.95)} />
      <Tk at={a(8, 0.12)} />
    </>
  );
};
const n0 = 0;

export const Ex3Wrong: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const bl = (s: number, e: number) => ease(f, s, 6) * (1 - ease(f, e, 8));
  const items: ChipState[] = ch3(() => -10).map((c, i) => ({ ...c, start: -10, ...(i === 1 ? { right: -10 } : {}), ...(i === 0 ? { dim: a(0, 0.05) } : {}), ...(i === 3 ? { dim: a(0, 0.5) } : {}), ...(i === 2 || i === 4 ? { dim: a(1, 0.1) } : {}) }));
  const b1 = bl(a(0, 0.05), a(0, 0.4));
  const b8 = bl(a(0, 0.5), a(0, 1.0));
  return (
    <>
      <Chips x={300} y={150} items={items} />
      <Tag x={300} y={270} start={a(0, 0.12)} out={a(0, 0.45)} color={C.muted} size={48}>positives only</Tag>
      <Tag x={300} y={270} start={a(0, 0.55)} out={a(1, 0)} color={RD} size={48}>xyz {'<'} 0 too</Tag>
      <Tag x={300} y={270} start={a(1, 0.2)} color={C.muted} size={48}>only signs vary: 8 patterns, half work</Tag>
      <SignGrid y={400} start={-20} x={220} final blink={(i) => (i === 0 ? b1 : 0) + b8} />
    </>
  );
};

// =============================================================================================
// Traps
// =============================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const a = (i: number, t = 0) => at(scene, i, t);
  const pill = (i: number, y: number, text: string, start: number, out: number) => (
    <Tag centre={960} y={y} start={start} out={out} color={RD} size={48}>{text}</Tag>
  );
  void pill;
  return (
    <>
      {/* trap 1 */}
      <CardBg x={260} y={110} w={1400} h={730} out={a(2, 0)} />
      <Tag x={330} y={135} start={a(0, 0.1)} out={a(2, 0)} color={RD} size={46}>Trap 1: negative numbers</Tag>
      <Parts x={340} y={260} size={76} out={a(2, 0)} parts={[{ tex: 'x + \\dfrac{1}{x} \\ge 2', start: a(1, 0.15) }]} />
      <Tag x={1000} y={290} start={a(1, 0.3)} out={a(2, 0)} color={OK} size={46}>only if x {'>'} 0</Tag>
      <Parts x={340} y={470} size={64} out={a(2, 0)} parts={[{ tex: '\\text{at } x = -1:', start: a(1, 0.55) }, { tex: `${'{\\color{#ef4343}-1 + \\dfrac{1}{-1} = -2}'}`, start: a(1, 0.7) }]} gap={20} />
      <Mk x={1480} y={500} ok={false} start={a(1, 0.85)} out={a(2, 0)} />
      <Tag x={340} y={640} start={a(1, 0.9)} out={a(2, 0)} color={RD} size={48}>−2 is less than 2!</Tag>
      {/* trap 3 */}
      <CardBg x={260} y={110} w={1400} h={730} start={a(2, 0)} />
      <Tag x={330} y={135} start={a(2, 0.02)} color={RD} size={46}>Trap 2: the equal case must be possible</Tag>
      <Parts x={340} y={235} size={72} parts={[{ tex: 't + \\dfrac{4}{t} \\ge 4', start: a(2, 0.15) }]} />
      <Parts x={340} y={430} size={64} parts={[{ tex: '\\text{equal only at } t = 2', start: a(2, 0.3) }]} />
      <Parts x={340} y={550} size={68} parts={[{ tex: `${'{\\color{#ef4343}t \\ge 3}'}`, start: a(2, 0.62) }]} />
      <Mk x={640} y={565} ok={false} start={a(2, 0.8)} />
      <Tag x={720} y={560} start={a(2, 0.8)} color={RD} size={44}>never reaches 4</Tag>
      <Tag x={340} y={690} start={a(2, 0.92)} color={GRN} size={46}>check the equal case</Tag>
    </>
  );
};
const OKc = (s: string) => `{\\color{${OK}}${s}}`;

// =============================================================================================
// Summary
// =============================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = (i: number, t = 0) => at(scene, i, t);
  const P = mapper(230, 470, 56);
  void P;
  const rem: [string, string, number][] = [
    ['20 m fence → 5 × 5 pen', GRN, 0.1],
    ['Tangent: AB ≥ 2', VIO, 0.4],
    ['Forced equal: 4 triples', C.blue, 0.7],
  ];
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, isolation: 'isolate' }}>
        <CardBg x={60} y={110} w={1800} h={740} />
        <FormulaCard cx={960} cy={285} size={96} t={{ p1: a(0, 0.12), p3: a(0, 0.3), ge: a(0, 0.5), b1: a(0, 0.65), b3: a(0, 0.75) }} labels={['AM', 'GM']} />
        <Parts x={1530} y={225} size={52} parts={[{ tex: `${A()},\\ ${Bq()} \\ge 0`, start: a(0, 0.8) }]} />
        <Stage>
          <g opacity={ease(f, a(1, 0.05), 12)}>
            <Pinwheel ox={230} oy={500} k={50} s={{ a: 3, neutral: 1, hole: 1, frame: 1 }} />
          </g>
        </Stage>
        <Parts x={560} y={590} size={64} parts={[{ tex: `= \\text{ only when } ${A()} = ${Bq()}`, start: a(1, 0.35) }]} />
        {rem.map(([t, c, d], i) => (
          <Tag key={t} centre={[400, 960, 1520][i]} y={765} start={a(2, d)} color={c} size={48}>
            {t}
          </Tag>
        ))}
      </div>
      <SignOff start={a(3, 0.6)} text="Make them equal!" />
    </>
  );
};
void [Chime, Eq, F, Say, Brace, pop, NEUTRAL];
