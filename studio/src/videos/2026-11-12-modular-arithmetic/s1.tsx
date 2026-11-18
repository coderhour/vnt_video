import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Clock, StepTicks, ang, walk } from './clock';
import { A, BLU, Chime, Eq, GRN, Say, Tag, TokRow, VIO, AMB, pm, tBig, tMod, tRem, type Tok, pulse } from './parts';

export const F = (f: number, a: number, d = 12) => ease(f, a, d);

/** Row of tokens, each with an optional label under it (for `congruent` / `mod 12`). */
const UnderRow: React.FC<{ x: number; y: number; items: { tex: string; label?: string; color?: string; show: number }[]; size?: number }> = ({ x, y, items, size = 88 }) => (
  <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'flex-start', gap: 14, whiteSpace: 'nowrap' }}>
    {items.map((it, i) => (
      <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: it.show, transform: `translateY(${(1 - it.show) * 18}px)` }}>
        <Tex tex={it.tex} size={size} color={it.color} />
        <div style={{ fontSize: 40, fontWeight: 800, color: it.color ?? C.muted, height: 50, marginTop: 4 }}>{it.label ?? ''}</div>
      </div>
    ))}
  </div>
);

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = A(scene, 0, 0.26);
  const per = 8;
  const w = walk(f, t0, 8, per);
  const v = 7 + w;
  const land = A(scene, 0, 0.68);
  const hl3 = pulse(f, land, land + 26);
  const g = (i: number, t: number) => F(f, A(scene, i, t), 10);
  const out = A(scene, 1, 0);
  const row: Tok[] = [
    { tex: tBig('7'), show: g(0, 0.78) },
    { tex: '+', show: g(0, 0.78) },
    { tex: tBig('8'), show: g(0, 0.8) },
    { tex: '=', show: g(0, 0.88) },
    { tex: tRem('3'), show: g(0, 0.9) },
    { tex: '\\color{#f59f0a}?!', show: g(0, 0.95) },
  ];
  return (
    <>
      <StepTicks t0={t0} n={8} per={per} />
      <Stage>
        <Clock cx={520} cy={450} m={12} spot={v} trail={[7, v]} hl={[{ k: 3, o: hl3 }]} />
      </Stage>
      <Tag x={130} y={750} start={2} color={BLU} out={t0 + 8 * per}>7 o'clock</Tag>
      <Tag x={900} y={230} start={A(scene, 0, 0.2)} color={BLU} out={out}>+ 8 hours</Tag>
      <TokRow x={900} y={380} toks={row} size={110} out={out} />
      <Say x={880} y={330} start={A(scene, 1, 0.02)} size={96} weight={900} w={980}>Modular Arithmetic</Say>
      <Tag x={1580} y={120} start={A(scene, 1, 0.1)} color={VIO} size={40}>clock math</Tag>
    </>
  );
};

// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, A(scene, i, t), 10);
  const CX = 520;
  const CY = 410;
  // L1: 12 steps (one lap), then 3 green steps
  const tA = A(scene, 0, 0.4);
  const tB = Math.max(tA + 64, A(scene, 0, 0.74));
  const v1 = walk(f, tA, 12, 5) + walk(f, tB, 3, 7);
  // L4 morph to mod 7, L5 run
  const mo = F(f, A(scene, 3, 0.0), 16);
  const tC = A(scene, 4, 0.02);
  const tD = tC + 44 * 2 + 4;
  const v5 = walk(f, tC, 44, 2) + walk(f, tD, 2, 9);
  const inL5 = f >= A(scene, 4, 0);
  const inL4 = f >= A(scene, 3, 0);
  const m = inL4 ? 7 : 12;
  void m;
  let spot: number;
  let ringV: number;
  let rings: number;
  let trail: [number, number] | null = null;
  if (inL5) {
    spot = v5;
    ringV = Math.min(v5, 42);
    rings = 6;
    trail = v5 > 42.05 ? [42, v5] : null;
  } else if (inL4) {
    spot = mo < 0.5 ? 3 : 0;
    ringV = 0;
    rings = 0;
  } else {
    spot = v1 % 12 === 0 && v1 > 1 ? 12 : v1 >= 12 ? v1 - 12 + 0 : v1;
    spot = v1; // angle repeats every 12
    ringV = Math.min(v1, 12);
    rings = 1;
    trail = v1 > 12.05 ? [12, v1] : null;
  }
  const laps12 = v1 >= 12 ? 1 : 0;
  const laps7 = Math.min(6, Math.floor(v5 / 7));
  const hl3 = inL4 ? 0 : g(1, 0.3);
  const lapChip = inL5 ? laps7 : laps12;
  const showChip = inL5 ? f >= tC + 14 : laps12 > 0 && !inL4;
  const out4 = A(scene, 3, 0);
  const rowsOut = 1 - F(f, out4, 10);
  const l1a: Tok[] = [
    { tex: tBig('7'), show: g(0, 0.02) },
    { tex: '+', show: g(0, 0.06) },
    { tex: tBig('8'), show: g(0, 0.1) },
    { tex: '=', show: g(0, 0.2) },
    { tex: tBig('15'), show: g(0, 0.26) },
  ];
  const l1b: Tok[] = [
    { tex: tBig('15'), show: g(0, 0.42) },
    { tex: '=', show: g(0, 0.46) },
    { tex: tMod('12'), show: g(0, 0.6) },
    { tex: '+', show: g(0, 0.8) },
    { tex: tRem('3'), show: g(0, 0.86) },
  ];
  const big = [
    { tex: tBig('15'), show: g(1, 0.46) },
    { tex: '\\equiv', label: 'congruent', show: g(1, 0.6) },
    { tex: tRem('3'), show: g(1, 0.76) },
    { tex: pm('12'), label: 'mod 12', show: g(1, 0.86) },
  ];
  const boxed = (s: number) => ({ boxShadow: `0 0 0 ${4 * s}px ${GRN}`, borderRadius: 14 });
  const d1 = g(2, 0.36);
  const r1 = g(2, 0.58);
  const d2 = g(2, 0.5);
  const r2 = g(2, 0.7);
  const big5 = [
    { tex: tBig('44'), show: g(4, 0.62) },
    { tex: '\\equiv', show: g(4, 0.7) },
    { tex: tRem('2'), show: g(4, 0.8) },
    { tex: pm('7'), show: g(4, 0.84) },
  ];
  return (
    <>
      {/* L1 ticks: one per step; L5 is muted */}
      <StepTicks t0={tA} n={12} per={5} />
      <StepTicks t0={tB} n={3} per={7} />
      <Stage>
        <Clock cx={CX} cy={CY} m={12} m2={7} morph={mo} spot={spot} rings={rings} ringV={ringV} trail={trail} zero={g(2, 0.8) * (1 - mo)} hl={[{ k: 3, o: hl3 }]} twelve />
      </Stage>
      {showChip && (
        <div style={{ position: 'absolute', left: CX - 150, width: 300, top: inL5 ? 756 : 725, display: 'flex', justifyContent: 'center' }}>
          <div style={{ background: VIO, color: '#fff', borderRadius: 999, padding: '4px 36px', fontSize: 50, fontWeight: 900 }}>laps: {lapChip}</div>
        </div>
      )}
      <div style={{ opacity: rowsOut }}>
        <TokRow x={940} y={130} toks={l1a} size={78} />
        <TokRow x={940} y={235} toks={l1b} size={78} />
        <UnderRow x={940} y={350} items={big} />
        <div style={{ position: 'absolute', left: 940, top: 560, display: 'flex', alignItems: 'center', gap: 16, opacity: g(2, 0.3) }}>
          <Tex tex={`${tBig('15')}\\div${tMod('12')}=1\\ `} size={68} />
          <span style={{ ...boxed(r1), opacity: r1, padding: '0 12px' }}><Tex tex={`\\text{R}\\ ${tRem('3')}`} size={68} /></span>
        </div>
        <div style={{ position: 'absolute', left: 940, top: 680, display: 'flex', alignItems: 'center', gap: 16, opacity: d2 }}>
          <Tex tex={`${tRem('3')}\\div${tMod('12')}=0\\ `} size={68} />
          <span style={{ ...boxed(r2), opacity: r2, padding: '0 12px' }}><Tex tex={`\\text{R}\\ ${tRem('3')}`} size={68} /></span>
        </div>
      </div>
      <Eq x={940} y={170} start={A(scene, 3, 0.2)} out={A(scene, 4, 0.0)} tex={`${tMod('m')}\\text{ spots: } 0, 1, \\ldots, ${tMod('m')}-1`} size={72} />
      <Say x={940} y={300} start={A(scene, 3, 0.74)} out={A(scene, 4, 0.0)} size={96} weight={900} w={900} color={VIO}>mod 7</Say>
      <div style={{ opacity: F(f, A(scene, 4, 0.0), 8) }}>
        <div style={{ position: 'absolute', left: 900, top: 150, display: 'flex', alignItems: 'flex-start', gap: 14, whiteSpace: 'nowrap' }}>
          <span style={{ opacity: g(4, 0.02) }}><Tex tex={`${tBig('44')} =`} size={76} /></span>
          <span style={{ opacity: g(4, 0.2) }}><Tex tex={`\\underbrace{${tMod('6')}\\times${tMod('7')}}_{${f >= A(scene, 4, 0.35) ? tBig('42') : '\\color{transparent}42'}}`} size={76} /></span>
          <span style={{ opacity: g(4, 0.46) }}><Tex tex={`+ ${tRem('2')}`} size={76} /></span>
        </div>
        <TokRow x={900} y={400} toks={big5} size={92} />
      </div>
      <Chime at={A(scene, 4, 0.9)} />
    </>
  );
};

// =====================================================================================
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, A(scene, i, t), 10);
  const sh = F(f, 4, 26);
  const cx = 520 + (215 - 520) * sh;
  const cy = 430 + (300 - 430) * sh;
  const s = 1 + (0.5 - 1) * sh;
  const mo = F(f, 0, 14);
  const body = 1 - F(f, A(scene, 4, 0.0), 10); // rules fade for the check
  const card: Tok[] = [
    { tex: tBig('a'), show: g(0, 0.1) },
    { tex: '\\equiv', show: g(0, 0.2) },
    { tex: tRem('b'), show: g(0, 0.34) },
    { tex: ',', show: g(0, 0.42) },
    { tex: tBig('c'), show: g(0, 0.5) },
    { tex: '\\equiv', show: g(0, 0.6) },
    { tex: tRem('d'), show: g(0, 0.76) },
    { tex: pm('m'), show: g(0, 0.88) },
  ];
  const r = (s1: string, s2: string, op: string) => `${tBig(s1)} ${op} ${tBig(s2)} \\equiv ${tRem(s1 === 'a' ? 'b' : 'b')} ${op} ${tRem('d')}`;
  void r;
  const pill = (i: number, t: number) => g(3, t) * body;
  const hl5 = g(4, 0.2);
  const hl8 = g(4, 0.4);
  const four = g(4, 0.78);
  return (
    <>
      <Stage>
        <Clock cx={cx} cy={cy} s={s} m={7} m2={12} morph={mo} spot={mo < 0.5 ? 2 : 0} labelSize={52} hl={[{ k: 5, o: hl5 * (f >= A(scene, 4, 0) ? 1 : 0) }, { k: 8, o: hl8 * (f >= A(scene, 4, 0) ? 1 : 0) }]} />
      </Stage>
      <div style={{ position: 'absolute', left: 470, top: 130, width: 1360, height: 140, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, A(scene, 0, 0.0), 8) }} />
      <TokRow x={520} y={150} toks={card} size={96} />
      <div style={{ opacity: body }}>
        <Eq x={520} y={300} start={A(scene, 1, 0.05)} tex={`${tBig('a')} + ${tBig('c')} \\equiv ${tRem('b')} + ${tRem('d')}`} size={76} />
        <Eq x={520} y={410} start={A(scene, 1, 0.6)} tex={`${tBig('a')} - ${tBig('c')} \\equiv ${tRem('b')} - ${tRem('d')}`} size={76} />
        <Eq x={520} y={520} start={A(scene, 1, 0.8)} tex={`${tBig('a')} \\times ${tBig('c')} \\equiv ${tRem('b')} \\times ${tRem('d')}`} size={76} />
        <Eq x={520} y={630} start={A(scene, 2, 0.15)} tex={`${tBig('a')}^{\\color{#f59f0a}n} \\equiv ${tRem('b')}^{\\color{#f59f0a}n}`} size={76} />
        <Say x={1100} y={648} start={A(scene, 2, 0.45)} size={48} w={760} color={C.muted}>
          <Tex tex={`${tBig('a')}^{${tAmb('n')}} = ${tBig('a')} \\times ${tBig('a')} \\times \\cdots`} size={52} />
        </Say>
        <Tag x={520} y={770} start={A(scene, 3, 0.08)} color={VIO} size={44} out={A(scene, 4, 0)}>whole numbers</Tag>
        <Tag x={960} y={770} start={A(scene, 3, 0.3)} color={VIO} size={44} out={A(scene, 4, 0)}>same m</Tag>
        <Tag x={1230} y={770} start={A(scene, 3, 0.5)} color={VIO} size={44} out={A(scene, 4, 0)}>+ − × only</Tag>
        <div style={{ position: 'absolute', left: 1620, top: 770, opacity: pill(0, 0.74), background: C.red, color: '#fff', borderRadius: 999, padding: '10px 30px', fontSize: 44, fontWeight: 900, whiteSpace: 'nowrap' }}>
          ÷ ✗
        </div>
      </div>
      <Eq x={520} y={320} start={A(scene, 4, 0.1)} tex={`${tBig('17')} \\equiv ${tRem('5')}, \\quad ${tBig('20')} \\equiv ${tRem('8')} ${pm('12')}`} size={76} />
      <div style={{ position: 'absolute', left: 520, top: 440, whiteSpace: 'nowrap', opacity: g(4, 0.48) }}>
        <Tex tex={`${tRem('5')} \\times ${tRem('8')} = 40 = {\\color{#b4b9c6}36} + ${four > 0.2 ? tRem('4') : '\\color{transparent}4'} \\equiv ${four > 0.2 ? tRem('4') : '\\color{transparent}4'}`} size={76} />
      </div>
      <Eq x={520} y={580} start={A(scene, 5, 0.04)} tex={`${tBig('17')} \\times ${tBig('20')} = 340 = 28 \\times ${tMod('12')} + ${g(5, 0.84) > 0.2 ? tRem('4') : '\\color{transparent}4'} \\equiv ${g(5, 0.84) > 0.2 ? tRem('4') : '\\color{transparent}4'}`} size={66} />
      <div style={{ position: 'absolute', left: 1740, top: 590, opacity: g(5, 0.9) }}>
        <svg width={60} height={60} viewBox="0 0 54 54">
          <circle cx={27} cy={27} r={27} fill={C.green} />
          <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </>
  );
};
const tAmb = (s: string) => `\\color{#f59f0a}${s}`;

// =====================================================================================
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, A(scene, i, t), 10);
  const CX = 520;
  const CY = 450;
  const ring = A(scene, 1, 0.22);
  const rv = 24 * ease(f, ring, 40);
  const ghost = ease(f, A(scene, 2, 0.58), 50);
  const r1: Tok[] = [
    { tex: tBig('17'), show: g(0, 0.2) },
    { tex: '=', show: g(0, 0.26) },
    { tex: tMod('12'), show: g(0, 0.36) },
    { tex: '+', show: g(0, 0.42) },
    { tex: tRem('5'), show: g(0, 0.48) },
  ];
  const r2: Tok[] = [
    { tex: tBig('20'), show: g(0, 0.6) },
    { tex: '=', show: g(0, 0.64) },
    { tex: tMod('12'), show: g(0, 0.7) },
    { tex: '+', show: g(0, 0.78) },
    { tex: tRem('8'), show: g(0, 0.84) },
  ];
  const sum1 = g(1, 0.22);
  const five8 = g(1, 0.4);
  const ghostLine = (
    <g opacity={0.45 * ghost * (1 - ease(f, A(scene, 2, 0.95), 6))}>
      <line x1={0} y1={0} x2={150 * Math.cos((ang(0, 12) - 360 * ghost) * Math.PI / 180)} y2={150 * Math.sin((ang(0, 12) - 360 * ghost) * Math.PI / 180)} stroke={VIO} strokeWidth={13} strokeLinecap="round" />
    </g>
  );
  return (
    <>
      <Stage>
        <Clock cx={CX} cy={CY} m={12} spot={0} rings={2} ringV={rv} hl={[{ k: 5, o: g(0, 0.5) }, { k: 8, o: g(0, 0.86) }]} extra={ghostLine} />
      </Stage>
      <TokRow x={940} y={150} toks={r1} size={84} />
      <TokRow x={940} y={270} toks={r2} size={84} />
      <div style={{ position: 'absolute', left: 940, top: 410, whiteSpace: 'nowrap', opacity: g(1, 0.02) }}>
        <Tex tex={`${tBig('17')} + ${tBig('20')} = `} size={58} />
        <span style={{ opacity: sum1 }}>
          <Tex tex={`(${tMod('12')} + ${tMod('12')})`} size={58} />
        </span>
        <span style={{ opacity: five8, background: `rgba(12,194,129,${0.25 * five8})`, borderRadius: 14, padding: '0 8px' }}>
          <Tex tex={`+ (${tRem('5')} + ${tRem('8')})`} size={58} />
        </span>
      </div>
      <Tag x={940} y={560} start={A(scene, 2, 0.1)} color={GRN} size={50}>5 + 8 decides the spot</Tag>
      <Tag x={940} y={680} start={A(scene, 2, 0.62)} color={VIO} size={50}>− : laps backwards</Tag>
    </>
  );
};

void [AMB, tMod];
