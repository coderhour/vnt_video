import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AB, DOWN, Dim, DimM, DimWide, F, FigP, LEFT, PM, R2Dims, RIGHT, TRow, UP, fin, lshape, start as startS, type PS, type TT } from './figp';
import { AMB, Chime, Eq, Mk, Say, Seg, Tag, Ticks, VIO, pulse, tA, tB, win } from './parts';

export const FORM = `${tA('a')}^2 - ${tB('b')}^2 = (${tA('a')}-${tB('b')})(${tA('a')}+${tB('b')})`;
export const FORM_TOKS = (g: (t: number) => number): TT[] => [
  { tex: `${tA('a')}^2`, show: g(0) },
  { tex: '-', show: g(0.17) },
  { tex: `${tB('b')}^2`, show: g(0.3) },
  { tex: '=', show: g(0.55) },
  { tex: `(${tA('a')}-${tB('b')})`, show: g(0.7) },
  { tex: `(${tA('a')}+${tB('b')})`, show: g(0.88) },
];

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a1 = f >= at(scene, 0, 0.4);
  const r2 = F(f, at(scene, 0, 0.68));
  const a2 = f >= at(scene, 1, 0.04);
  const tt = F(f, at(scene, 1, 0.45));
  const bub = pop(f, at(scene, 1, 0.55));
  const g = (c: string) => `{\\color{#21c45d}${c}}`;
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 95, display: 'flex', justifyContent: 'center', fontSize: 104, fontWeight: 900, ...fadeUp(f, at(scene, 1, 0.45)), opacity: tt }}>
        Difference of <span style={{ color: C.violet, marginLeft: 24 }}>Squares</span>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 290, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap' }}>
        <Tex tex={`21 \\times 19 = ${a1 ? g('399') : '\\;?'}`} size={132} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 500, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', opacity: r2, transform: `translateY(${(1 - r2) * 24}px)` }}>
        <Tex tex={`31 \\times 29 = ${a2 ? g('899') : '\\;?'}`} size={132} />
      </div>
      {bub > 0 && (
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', transformOrigin: '1690px 470px', transform: `scale(${bub})` }}>
          <g fill="#fff" stroke={C.violet} strokeWidth={6}>
            <circle cx={1540} cy={560} r={14} />
            <circle cx={1580} cy={522} r={22} />
            <ellipse cx={1690} cy={430} rx={170} ry={90} />
          </g>
          <ellipse cx={1690} cy={430} rx={164} ry={84} fill="#fff" />
          <text x={1690} y={432} textAnchor="middle" dominantBaseline="central" fontSize={52} fontWeight={900} fill={C.violet}>in my head</text>
        </svg>
      )}
    </>
  );
};

// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (t: number) => F(f, at(scene, 1, 0.08 + t * 0.78), 10);
  const toks = FORM_TOKS(g);
  toks[1].sub = { t: 'square − square', show: F(f, at(scene, 2, 0.1)), size: 48 };
  toks[4].sub = { t: 'difference', show: F(f, at(scene, 2, 0.45)), size: 48 };
  toks[5].sub = { t: 'sum', show: F(f, at(scene, 2, 0.7)), size: 48 };
  const l5 = [
    { tex: '7^2', tag: { t: 'a', color: VIO, show: F(f, at(scene, 4, 0.1)) } },
    { tex: '-' },
    { tex: '3^2', tag: { t: 'b', color: AMB, show: F(f, at(scene, 4, 0.25)) } },
    { tex: '= 49 - 9' },
    { tex: '= 40' },
  ];
  const l6: TT[] = [{ tex: '(7-3)(7+3)' }, { tex: '= 4 \\times 10' }, { tex: '= 40' }];
  return (
    <>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 105, display: 'flex', justifyContent: 'center', gap: 28, alignItems: 'center', ...fadeUp(f, at(scene, 0, 0.02)) }}>
        <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 60, fontWeight: 900 }}>Difference of Squares</div>
        <div style={{ background: C.card, color: C.ink, borderRadius: 999, padding: '10px 32px', fontSize: 40, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', opacity: F(f, at(scene, 0, 0.5)) }}>shows up on the AMC 8</div>
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: 0.5 * (1 - F(f, at(scene, 1, 0.0), 12)), color: C.muted }}>
        <Tex tex="21 \times 19 = 399" size={100} color={C.muted} />
        <Tex tex="31 \times 29 = 899" size={100} color={C.muted} />
      </div>
      <div style={{ position: 'absolute', left: 270, width: 1380, top: 235, height: 245, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, at(scene, 1, 0.02), 8) }} />
      <TRow x={0} center={960} y={262} toks={toks} size={100} />
      {/* L4 pill */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 505, display: 'flex', justifyContent: 'center', opacity: win(f, at(scene, 3, 0.3), at(scene, 4, 0.02)) }}>
        <div style={{ background: C.primary, color: '#fff', borderRadius: 999, padding: '10px 40px', fontSize: 50, fontWeight: 900 }}>
          any two numbers <span style={{ color: '#d9ccff' }}>a</span>, <span style={{ color: '#ffe3a3' }}>b</span> ✓
        </div>
      </div>
      <TRow x={0} center={960} y={615} toks={l5.map((t, i) => ({ ...t, show: i === 3 ? F(f, at(scene, 4, 0.66)) : i === 4 ? F(f, at(scene, 4, 0.92)) : F(f, at(scene, 4, 0.02 + i * 0.1)) }))} size={76} />
      <TRow x={0} center={960} y={730} toks={l6.map((t, i) => ({ ...t, show: F(f, at(scene, 5, [0.1, 0.57, 0.81][i])) }))} size={80} />
      <Mk x={1640} y={752} ok start={at(scene, 5, 0.9)} />
    </>
  );
};

// =====================================================================================
export const Backwards: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const out1 = at(scene, 2, 0.0);
  const sz = 74;
  return (
    <>
      <div style={{ position: 'absolute', left: 560, width: 800, top: 95, height: 100, background: C.card, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 110, display: 'flex', justifyContent: 'center' }}>
        <Tex tex={FORM} size={56} />
      </div>
      {/* L1 */}
      <TRow x={0} center={960} y={285} out={out1} size={sz} toks={[
        { tex: '21 =', show: F(f, at(scene, 0, 0.12)) },
        { tex: '20', tag: { t: 'a', color: VIO, show: F(f, at(scene, 0, 0.28)) }, show: F(f, at(scene, 0, 0.2)) },
        { tex: '+', show: F(f, at(scene, 0, 0.2)) },
        { tex: '1', tag: { t: 'b', color: AMB, show: F(f, at(scene, 0, 0.3)) }, show: F(f, at(scene, 0, 0.24)) },
      ]} />
      <TRow x={0} center={960} y={440} out={out1} size={sz} toks={[
        { tex: '19 =', show: F(f, at(scene, 0, 0.45)) },
        { tex: '20', tag: { t: 'a', color: VIO, show: F(f, at(scene, 0, 0.58)) }, show: F(f, at(scene, 0, 0.55)) },
        { tex: '-', show: F(f, at(scene, 0, 0.55)) },
        { tex: '1', tag: { t: 'b', color: AMB, show: F(f, at(scene, 0, 0.6)) }, show: F(f, at(scene, 0, 0.58)) },
      ]} />
      <TRow x={0} center={960} y={580} out={out1} size={sz} toks={[{ tex: '21 \\times 19 = (20+1)(20-1)', show: F(f, at(scene, 0, 0.75)) }]} />
      <TRow x={0} center={960} y={705} out={out1} size={sz} toks={[{ tex: '= 20^2 - 1^2', show: F(f, at(scene, 1, 0.03)) }, { tex: '= 400 - 1', show: F(f, at(scene, 1, 0.46)) }, { tex: '= {\\color{#21c45d}399}', show: F(f, at(scene, 1, 0.76)) }]} />
      <Mk x={1560} y={722} ok start={at(scene, 1, 0.92)} out={out1} />
      {/* L3 */}
      <TRow x={0} center={960} y={350} size={sz} toks={[{ tex: '31 \\times 29 = (30+1)(30-1)', show: F(f, at(scene, 2, 0.1)) }]} />
      <TRow x={0} center={960} y={475} size={sz} toks={[{ tex: '= 30^2 - 1^2', show: F(f, at(scene, 2, 0.45)) }]} />
      <TRow x={0} center={960} y={600} size={sz} toks={[{ tex: '= 900 - 1 = {\\color{#21c45d}899}', show: F(f, at(scene, 2, 0.75)) }]} />
      <Mk x={1480} y={622} ok start={at(scene, 2, 0.92)} />
    </>
  );
};

// =====================================================================================
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const m = PM;
  const kSlide = T(1, 0.5);
  const ks = ease(f, kSlide, 44);
  const m0 = T(5, 0.03);
  const mv = [ease(f, m0, 30), ease(f, m0 + 33, 30), 0.385 * ease(f, m0, 30) + 0.615 * ease(f, m0 + 66, 30), ease(f, m0 + 99, 30)];
  const landed = m0 + 99 + 30;
  const fl3 = pulse(f, T(2, 0.0), T(2, 0.35));
  const s: PS = {
    o: ease(f, 2, 10),
    tint: 1 + 2.2 * fl3,
    sq: 1 - ease(f, kSlide, 20),
    l: ease(f, kSlide, 20),
    amb: ease(f, T(1, 0.08), 12),
    ks,
    ko: 1 - ease(f, T(1, 0.8), 16),
    ghost: ease(f, kSlide + 30, 10) * (1 - ease(f, m0 + 33, 8)),
    cut: ease(f, T(3, 0.1), 22),
    cut2: ease(f, T(4, 0.06), 14),
    mv,
    blue: ease(f, m0 - 2, 6) * (1 - ease(f, landed, 8)),
    green: ease(f, T(7, 0.2), 14),
    gridO: 1,
    count: ease(f, T(9, 0.0), 14),
    rows: [0, 1, 2, 3].map((i) => pulse(f, T(9, 0.58 + i * 0.075), T(9, 0.63 + i * 0.075))),
  };
  const u = (i: number, t: number) => F(f, T(i, t), 10);
  // K's edge labels ride with it
  const kx = 4.5 * ks;
  const kLab = (1 - ease(f, T(1, 0.8), 14)) * u(1, 0.3);
  // glows in line 7
  const gl = pulse(f, T(6, 0.45), T(6, 0.92));
  const ftick = u(6, 0.5);
  const a1 = m([7, 0]);
  const a2 = m([7, 4]);
  const b1 = m([10, 0]);
  const b2 = m([10, 4]);
  // line 8 labels
  const l8 = (t: number) => u(7, t);
  const L9 = T(8, 0.18);
  const big = pop(f, L9);
  return (
    <>
      <Stage>
        <FigP m={m} s={s} />
        {/* line 1: a, a, a^2 */}
        <DimM m={m} a={[0, 0]} b={[7, 0]} n={DOWN} t="a" size={48} d={20} o={u(0, 0.25)} />
        <DimM m={m} a={[0, 0]} b={[0, 7]} n={LEFT} t="a" size={48} d={20} o={u(0, 0.3) * (1 - ease(f, T(3, 0.05), 8))} />
        <AB p={m([3.5, 3.5])} t="a²" size={96} o={u(0, 0.5) * (1 - ease(f, T(2, 0.0), 8))} />
        {/* line 2: b on K */}
        <DimM m={m} a={[4 + kx, 7]} b={[7 + kx, 7]} n={UP} t="b" size={48} d={20} o={kLab} />
        <DimM m={m} a={[7 + kx, 4]} b={[7 + kx, 7]} n={RIGHT} t="b" size={48} d={20} o={kLab} />
        {/* line 3: a^2 - b^2 */}
        <AB p={m([3.2, 1.6])} t="a²-b²" size={70} o={u(2, 0.4) * (1 - ease(f, T(3, 0.05), 8))} />
        {/* line 4: R1 right edge */}
        <DimM m={m} a={[7, 0]} b={[7, 4]} n={RIGHT} t="a-b" size={48} d={20} o={u(3, 0.55) * (1 - ease(f, m0 + 62, 8))} />
        {/* line 5+: R2 edge labels ride with it */}
        <R2Dims m={m} mv={mv} size={48} o={u(4, 0.3) * (1 - ease(f, T(7, 0.2), 8))} />
        {/* line 7: equal heights glow + ticks */}
        {gl > 0 && (
          <g opacity={gl} stroke={C.blue} strokeWidth={16} strokeLinecap="round">
            <line x1={a1[0]} y1={a1[1]} x2={a2[0]} y2={a2[1]} />
            <line x1={b1[0]} y1={b1[1]} x2={b2[0]} y2={b2[1]} />
          </g>
        )}
        <Ticks p={a1} q={a2} n={2} color={C.blue} o={ftick * (1 - ease(f, T(7, 0.2), 8))} />
        <Ticks p={b1} q={b2} n={2} color={C.blue} o={ftick * (1 - ease(f, T(7, 0.2), 8))} />
        {/* line 8: bottom a / b, a+b brace, left a-b */}
        <DimM m={m} a={[7, 0]} b={[10, 0]} n={DOWN} t="b" size={48} d={20} o={l8(0.4)} />
        <DimM m={m} a={[0, 4]} b={[10, 4]} n={UP} t="a+b" size={50} d={20} o={l8(0.6)} />
        <DimM m={m} a={[0, 0]} b={[0, 4]} n={LEFT} t="a-b" size={48} d={20} o={l8(0.8)} />
        {/* L10 tags are in the panel */}
      </Stage>
      <Chime at={T(8, 0.97)} />
      {/* line 9: the big formula */}
      {big > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 130, display: 'flex', justifyContent: 'center' }}>
          <div style={{ whiteSpace: 'nowrap', transform: `scale(${0.5 + 0.5 * big})`, opacity: Math.min(1, big * 1.5), background: C.card, borderRadius: 30, padding: '10px 40px', boxShadow: '0 12px 36px rgba(30,40,80,0.14)' }}>
            <Tex tex={FORM} size={96} />
          </div>
        </div>
      )}
      <Stage>
        <Confetti x={960} y={230} start={L9 + 2} seed={4} />
      </Stage>
      {/* line 10 */}
      <Tag x={950} y={405} start={T(9, 0.0)} color={VIO} size={46}>a = 7</Tag>
      <Tag x={1180} y={405} start={T(9, 0.06)} color={AMB} size={46}>b = 3</Tag>
      <Eq x={950} y={510} start={T(9, 0.14)} tex="49 - 9 = 40" size={80} />
      <Eq x={950} y={650} start={T(9, 0.82)} tex="4 \times 10 = 40" size={80} />
      <Mk x={1480} y={672} ok start={T(9, 0.95)} />
    </>
  );
};

// =====================================================================================
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t = 0) => at(scene, i, t);
  const hi = pulse(f, T(2, 0.2), T(2, 0.8));
  const strike = ease(f, T(2, 0.45), 14);
  const rowX = 960;
  const t3: TT[] = [
    { tex: `(${tA()}-${tB()})(${tA()}+${tB()}) =`, show: F(f, T(2, 0.0)) },
    { tex: `${tA()}^2`, show: F(f, T(2, 0.05)) },
    { tex: `+${tA()}${tB()}`, show: F(f, T(2, 0.08)), hl: hi, strike },
    { tex: `-${tA()}${tB()}`, show: F(f, T(2, 0.12)), hl: hi, strike },
    { tex: `-${tB()}^2`, show: F(f, T(2, 0.15)) },
  ];
  const xA = 1040;
  return (
    <>
      <Stage>
        <FigP m={PM} s={{ ...fin, gridO: 0.8 }} />
        <DimM m={PM} a={[0, 0]} b={[7, 0]} n={DOWN} t="a" size={48} d={20} />
        <DimM m={PM} a={[7, 0]} b={[10, 0]} n={DOWN} t="b" size={48} d={20} />
        <DimM m={PM} a={[0, 4]} b={[10, 4]} n={UP} t="a+b" size={50} d={20} />
        <DimM m={PM} a={[0, 0]} b={[0, 4]} n={LEFT} t="a-b" size={48} d={20} />
        {/* the split: two arrows from (a - b)(a + b) into the rows */}
        <g fill="none" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={F(f, T(0, 0.35), 10)}>
          <path d="M 1020 215 L 1020 322 M 1004 304 L 1020 324 L 1036 304" stroke={VIO} />
        </g>
        <g fill="none" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={F(f, T(1, 0.0), 10)}>
          <path d="M 985 215 L 985 455 M 969 437 L 985 457 L 1001 437" stroke={AMB} />
        </g>
      </Stage>
      <Eq x={xA} y={125} start={T(0, 0.02)} tex={`(${tA()}-${tB()})(${tA()}+${tB()})`} size={76} />
      <Eq x={xA} y={300} start={T(0, 0.45)} tex={`${tA()}(${tA()}+${tB()}) = ${tA()}^2 + ${tA()}${tB()}`} size={64} />
      <Eq x={xA} y={430} start={T(1, 0.12)} tex={`-${tB()}(${tA()}+${tB()}) = -${tA()}${tB()} - ${tB()}^2`} size={64} />
      <TRow x={940} y={565} toks={t3} size={52} />
      <Eq x={xA} y={690} start={T(2, 0.62)} tex={`= ${tA()}^2 - ${tB()}^2`} size={72} />
      <Mk x={xA + 400} y={706} ok start={T(2, 0.85)} />
      <Say x={xA} y={795} start={T(2, 0.88)} size={42} color={C.muted} w={880}>One L shape, cut up and moved.</Say>
    </>
  );
};

void [Seg, lshape, startS, RIGHT, UP];
