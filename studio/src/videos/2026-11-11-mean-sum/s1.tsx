import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { F, TLabels, TV, tintStyle } from './common';
import { BLU, Chime, Eq, GRN, Lbl, Mk, Say, Tag, TokRow, VIO, AMB, pulse, tM, tN, tS, tV, view, win, type Tok } from './parts';
import { Brace, HFig, Level, Lock, NEUTRAL, SLATE, Towers, labelAt, type Mv } from './towers';

const T0 = [3, 7, 4, 6];
const XS4 = [0, 2, 4, 6];
const SUM_FORM = `${tS()} = ${tM('\\text{mean}')} \\times ${tN('\\text{count}')}`;

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const grow = F(f, at(scene, 0, 0.3), 40);
  const lift = F(f, at(scene, 0, 0.7), 20);
  const q = pulse(f, at(scene, 1, 0.05), at(scene, 1, 0.3));
  const q2 = pulse(f, at(scene, 1, 0.3), at(scene, 1, 0.55));
  return (
    <>
      <Stage>
        <HFig ox={150} oy={740} unit={80} k={5} grow={grow} lift={lift} q={Math.max(q, q2)} />
      </Stage>
      <div style={{ position: 'absolute', left: 150, top: 130, display: 'flex', alignItems: 'center', gap: 28, fontSize: 104, fontWeight: 900, opacity: F(f, at(scene, 1, 0.1)) }}>
        <span style={{ color: GRN }}>Mean</span>
        <Tex tex="\rightleftarrows" size={100} />
        <span style={{ color: BLU }}>Sum</span>
      </div>
    </>
  );
};

// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const b0 = at(scene, 1, 0.1);
  const idx = (i: number, j: number) => T0.slice(0, i).reduce((a, b) => a + b, 0) + j;
  const flash = (i: number) => pulse(f, at(scene, 3, 0.08 + i * 0.09), at(scene, 3, 0.15 + i * 0.09));
  const lab = [0.5, 0.62, 0.75, 0.88].map((t) => F(f, at(scene, 1, t), 10));
  return (
    <>
      <Stage>
        <Towers m={TV} heights={T0} appear={(i, j) => b0 + idx(i, j) * 2} style={(i) => tintStyle(VIO, flash(i))} />
        <TLabels m={TV} xs={XS4} vals={T0} o={lab} />
        <Brace x0={TV([0, 7])[0]} x1={TV([7, 7])[0]} y={TV([0, 7])[1] - 24} dir={-1} color={BLU} o={F(f, at(scene, 2, 0.3))} />
      </Stage>
      <Tag x={800} y={150} start={at(scene, 0, 0.55)} color={GRN} size={56}>average = mean</Tag>
      <Eq x={800} y={260} start={at(scene, 2, 0.35)} tex={`3 + 7 + 4 + 6 = ${tS('20')}`} size={64} />
      <Eq x={800} y={370} start={at(scene, 3, 0.22)} tex={`${tN('\\text{count} = 4')}`} size={64} />
      <Eq x={800} y={480} start={at(scene, 3, 0.5)} tex={`${tM('\\text{mean}')} = \\dfrac{${tS()}}{${tN('\\text{count}')}} = \\dfrac{${tS('20')}}{${tN('4')}} = ${tM('5')}`} size={64} />
    </>
  );
};

// =====================================================================================
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (t: number) => F(f, at(scene, 0, t), 10);
  const toks: Tok[] = [
    { tex: '\\text{sum}', color: BLU, show: g(0.42), hl: 0 },
    { tex: '=', show: g(0.55) },
    { tex: '\\text{mean}', color: GRN, show: g(0.66) },
    { tex: '\\times', show: g(0.78) },
    { tex: '\\text{count}', color: VIO, show: g(0.88) },
  ];
  return (
    <>
      <Stage>
        <Towers m={TV} heights={T0} />
        <TLabels m={TV} xs={XS4} vals={T0} />
      </Stage>
      <div style={{ position: 'absolute', left: 640, top: 185, background: C.card, borderRadius: 36, padding: '16px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, at(scene, 0, 0.35), 8) }}>
        <div style={{ width: 1130, height: 140 }} />
      </div>
      <TokRow x={680} y={205} toks={toks} size={96} />
      <Eq x={760} y={430} start={at(scene, 1, 0.3)} tex={`${tM('5')} \\times ${tN('4')} = ${tS('20')}`} size={84} />
      <Mk x={1250} y={450} ok start={at(scene, 1, 0.8)} />
      <Tag x={760} y={590} start={at(scene, 2, 0.35)} color={VIO} size={46}>count every number, repeats too</Tag>
      <Eq x={760} y={690} start={at(scene, 2, 0.6)} tex={`6,\\ 6 \\quad\\Rightarrow\\quad ${tN('\\text{count} = 2')}`} size={72} />
    </>
  );
};

// =====================================================================================
const P1_PX = 900;

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t2 = at(scene, 1, 0.1);
  const t3 = at(scene, 2, 0.1);
  const moves: Mv[] = [
    { from: [1, 6], to: [0, 3], t: t2 },
    { from: [1, 5], to: [0, 4], t: t2 + 40 },
    { from: [3, 5], to: [2, 4], t: t3 },
  ];
  const blueP = pulse(f, at(scene, 3, 0.02), at(scene, 3, 0.3));
  const vio = (i: number) => pulse(f, at(scene, 3, 0.42 + i * 0.1), at(scene, 3, 0.52 + i * 0.1));
  const lvl = F(f, at(scene, 4, 0.1));
  const labs = [
    labelAt(f, [[0, 3], [t2 + 35, 4], [t2 + 75, 5]]),
    labelAt(f, [[0, 7], [t2 + 35, 6], [t2 + 75, 5]]),
    labelAt(f, [[0, 4], [t3 + 35, 5]]),
    labelAt(f, [[0, 6], [t3 + 35, 5]]),
  ];
  // the inset (line 6): a block cut in half, one half moves to the shorter tower
  const insO = win(f, at(scene, 5, 0.0), at(scene, 6, 0.0));
  const cut = F(f, at(scene, 5, 0.12), 10);
  const sl = at(scene, 5, 0.3);
  const lift = F(f, sl, 8);
  const slide = F(f, sl + 8, 24);
  const drop = F(f, sl + 32, 10);
  const U = 80;
  const bx = 1500;
  const by = 640;
  const hx = bx + 140 * slide; // top half of the 4th block slides across
  const yTop = by - 4 * U - 0.5 * U * lift + U * drop; // lift 0.5 block, slide, drop onto the short tower
  const outP1 = at(scene, 5, 0.0);
  const out7 = at(scene, 6, 0.0);
  return (
    <>
      <Stage>
        <Towers m={TV} heights={T0} moves={moves} style={(i) => tintStyle(vio(i) > blueP ? VIO : C.blue, Math.max(blueP, vio(i)))} />
        <TLabels m={TV} xs={XS4} vals={labs} />
        <Level m={TV} y={5} x0={-0.4} x1={7.4} color="#94a3b8" o={0.7 * (1 - lvl) * F(f, 6, 14)} w={3} />
        <Level m={TV} y={5} x0={-0.4} x1={7.4} o={lvl} />
        {insO > 0 && (
          <g opacity={insO}>
            {/* tall tower: 3 full blocks + the cut block */}
            {[0, 1, 2].map((j) => (
              <rect key={j} x={bx + 2} y={by - (j + 1) * U + 2} width={U - 4} height={U - 4} rx={5} fill={NEUTRAL} stroke={SLATE} strokeWidth={2} />
            ))}
            {cut <= 0 ? (
              <rect x={bx + 2} y={by - 4 * U + 2} width={U - 4} height={U - 4} rx={5} fill={NEUTRAL} stroke={SLATE} strokeWidth={2} />
            ) : (
              <rect x={bx + 2} y={by - 3.5 * U + 1.5} width={U - 4} height={U / 2 - 3} rx={4} fill={NEUTRAL} stroke={SLATE} strokeWidth={2} />
            )}
            {/* short tower: 3 blocks */}
            {[0, 1, 2].map((j) => (
              <rect key={j} x={bx + 140 + 2} y={by - (j + 1) * U + 2} width={U - 4} height={U - 4} rx={5} fill={NEUTRAL} stroke={SLATE} strokeWidth={2} />
            ))}
            {/* the top half: slides across */}
            {cut > 0 && <rect x={hx + 2} y={yTop + 1.5} width={U - 4} height={U / 2 - 3} rx={4} fill={lift > 0 ? 'rgba(60,131,246,0.30)' : NEUTRAL} stroke={lift > 0 ? C.blue : SLATE} strokeWidth={lift > 0 ? 4 : 2} />}
            {cut > 0 && slide <= 0 && <line x1={bx - 12} x2={bx + U + 12} y1={by - 3.5 * U} y2={by - 3.5 * U} stroke={C.red} strokeWidth={4} strokeDasharray="10 7" opacity={cut} />}
          </g>
        )}
      </Stage>
      <div style={{ position: 'absolute', left: P1_PX, top: 150, opacity: F(f, t2 - 4, 10) }}>
        <svg width={460} height={90} viewBox="0 0 460 90">
          <rect x={0} y={5} width={460} height={80} rx={40} fill={BLU} />
          <Lock x={52} y={42} s={1.1} />
          <text x={90} y={46} dominantBaseline="central" fontFamily="inherit" fontWeight={900} fontSize={50} fill="#fff">total = 20</text>
        </svg>
      </div>
      <Stage>
        <Lbl p={TV([7.9, 5])} text="level = 5" color={GRN} anchor="start" size={52} o={lvl * (1 - F(f, out7, 8))} />
      </Stage>
      <Eq x={P1_PX} y={300} start={at(scene, 4, 0.35)} out={outP1} tex={`${tS('20')} = ${tM('5')} \\times ${tN('4')}`} size={64} />
      <Eq x={P1_PX} y={420} start={at(scene, 4, 0.7)} out={outP1} tex={`${tM('5')} = \\dfrac{${tS('20')}}{${tN('4')}} = ${tM('\\text{mean}')}`} size={64} />
      <Eq x={P1_PX} y={300} start={at(scene, 6, 0.1)} tex={`${tM('\\text{mean}')} = \\text{level height}`} size={72} bg />
      <Eq x={P1_PX} y={450} start={at(scene, 6, 0.45)} tex={SUM_FORM} size={84} bg />
      <GlowBox x={P1_PX - 10} y={440} w={1000} h={116} start={at(scene, 6, 0.5)} />
    </>
  );
};

const GlowBox: React.FC<{ x: number; y: number; w: number; h: number; start: number }> = ({ x, y, w, h, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 8) * (0.55 + 0.45 * Math.sin(((f - start) / 30) * Math.PI * 2));
  if (o <= 0) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, boxShadow: `0 0 0 6px rgba(12,194,129,${o}), 0 0 40px rgba(12,194,129,${o * 0.5})` }} />;
};

// =====================================================================================
const M2 = view(150, 730, 40);
const P2X = 700;

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e0 = at(scene, 2, 0.1);
  const dim = F(f, at(scene, 6, 0.0), 10) * 0.88;
  const n5 = F(f, at(scene, 4, 0.2));
  const glow = pulse(f, at(scene, 4, 0.1), at(scene, 4, 0.7));
  const st = F(f, at(scene, 5, 0.45), 14);
  const sw = F(f, at(scene, 5, 0.72), 12);
  const box = pop(f, at(scene, 6, 0.1), 30);
  const xs = [0, 2, 4, 6, 8];
  const slotO = F(f, at(scene, 0, 0.5)) * (1 - F(f, e0, 6));
  return (
    <>
      <Stage>
        <Towers
          m={M2}
          heights={[5, 5, 5, 5, 10]}
          xs={xs}
          appear={(i, j) => (i < 4 ? -30 : e0 + j * 3)}
          style={(i, j) => (i === 4 && j >= 5 ? { fill: 'rgba(245,159,10,0.38)', stroke: C.amber, sw: 3 } : j < 5 ? tintStyle(GRN, glow) : undefined)}
        />
        <Level m={M2} y={5} x0={-0.6} x1={9.7} o={F(f, 4, 10)} />
        <Lbl p={M2([-1.2, 5])} text="m" color={GRN} size={60} o={F(f, at(scene, 0, 0.3))} />
        <Brace x0={M2([0, 0])[0]} x1={M2([7, 0])[0]} y={M2([0, 0])[1] + 14} color={VIO} o={F(f, at(scene, 0, 0.55)) * (1 - n5)} />
        <Lbl p={M2([3.5, -1.9])} text="n" color={VIO} size={60} o={F(f, at(scene, 0, 0.6)) * (1 - n5)} />
        <Brace x0={M2([0, 0])[0]} x1={M2([9, 0])[0]} y={M2([0, 0])[1] + 14} color={VIO} o={n5} />
        <Lbl p={M2([4.5, -1.9])} text="n + 1" color={VIO} size={60} o={n5} />
        {slotO > 0 && <rect x={M2([8, 2])[0]} y={M2([8, 2])[1]} width={40} height={80} rx={5} fill="none" stroke={C.amber} strokeWidth={4} strokeDasharray="10 8" opacity={slotO} />}
        <Lbl p={M2([8.5, -2.0])} text="v" color={AMB} size={60} o={F(f, at(scene, 0, 0.8))} />
        {/* right-hand notes on E */}
        <Lbl p={M2([9.4, 2.5])} text="m" color={GRN} size={52} anchor="start" o={F(f, at(scene, 2, 0.45))} />
        <Lbl p={M2([9.4, 7.7])} text="v − m" color={AMB} size={52} anchor="start" o={F(f, at(scene, 2, 0.55))} />
        <Lbl p={M2([9.4, 6.5])} text="extra" color={AMB} size={40} anchor="start" o={F(f, at(scene, 2, 0.7))} />
      </Stage>
      <div style={{ opacity: 1 - dim }}>
        <Eq x={P2X} y={160} start={at(scene, 1, 0.15)} tex={`${tS('\\text{old sum}')} = ${tM()} \\times ${tN()}`} size={56} />
        <Eq x={P2X} y={255} start={at(scene, 1, 0.6)} tex={`${tS('\\text{new sum}')} = ${tM()} \\times ${tN()} + ${tV()}`} size={56} />
        <Eq x={P2X} y={350} start={at(scene, 2, 0.8)} tex={`${tV()} = ${tM()} + (${tV()} - ${tM()})`} size={56} />
        <Eq x={P2X} y={445} start={at(scene, 3, 0.4)} tex={`${tS('\\text{new sum}')} = ${tM()} \\times ${tN()} + ${tM()} + (${tV()} - ${tM()})`} size={56} />
        <Eq x={P2X + 150} y={540} start={at(scene, 4, 0.55)} tex={`= ${tM()} \\times (${tN()} + 1) + (${tV()} - ${tM()})`} size={56} />
        <div style={{ position: 'absolute', left: P2X, top: 640, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap', opacity: F(f, at(scene, 5, 0.1), 12) }}>
          <Tex tex={`${tS('\\text{new mean}')} =`} size={56} />
          <div style={{ position: 'relative', padding: '0 10px' }}>
            {sw < 0.5 ? (
              <>
                <Tex tex={`\\dfrac{${tM()}(${tN()} + 1)}{${tN()} + 1}`} size={56} />
                {st > 0 && <div style={{ position: 'absolute', left: 0, top: '50%', height: 7, width: `${st * 100}%`, background: C.red, borderRadius: 4 }} />}
              </>
            ) : (
              <Tex tex={tM()} size={72} />
            )}
          </div>
          <Tex tex={`+ \\dfrac{${tV()} - ${tM()}}{${tN()} + 1}`} size={56} />
        </div>
      </div>
      {box > 0 && (
        <div style={{ position: 'absolute', left: 740, width: 1120, top: 300, display: 'flex', justifyContent: 'center', whiteSpace: 'nowrap', transform: `scale(${0.5 + 0.5 * box})`, opacity: Math.min(1, box * 1.5) }}>
          <div style={{ background: C.card, borderRadius: 40, padding: '30px 44px', boxShadow: `0 0 0 8px ${C.primary}, 0 24px 80px rgba(12,194,129,0.35)` }}>
            <Tex tex={`${tS('\\text{new mean}')} = ${tM()} + \\dfrac{${tV()} - ${tM()}}{${tN()} + 1}`} size={80} />
          </div>
        </div>
      )}
      <Chime at={at(scene, 6, 0.95)} />
    </>
  );
};

// =====================================================================================
export const Proof3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const xs = [0, 2, 4, 6, 8];
  const t0 = at(scene, 1, 0.3);
  const D = 26;
  const mv: Mv[] = [9, 8, 7, 6].map((j, i) => ({ from: [4, j] as [number, number], to: [i, 5] as [number, number], t: t0 + i * 28, d: D, tint: 'amber' as const }));
  const land = (i: number) => t0 + i * 28 + D;
  const lvl = 5 + F(f, at(scene, 2, 0.1), 25);
  const ext = F(f, at(scene, 0, 0.55));
  const glow = pulse(f, at(scene, 1, 0.02), at(scene, 1, 0.28));
  const figO = 1 - F(f, at(scene, 3, 0.0), 10);
  const hO = F(f, at(scene, 3, 0.05), 12);
  const labs = [0, 1, 2, 3].map((i) => labelAt(f, [[0, 5], [land(i), 6]]));
  const eLab = labelAt(f, [[0, 10], [land(3), 6]]);
  const PX = 920;
  return (
    <>
      <div style={{ opacity: figO }}>
        <Stage>
          <Towers
            m={TV}
            heights={[5, 5, 5, 5, 10]}
            xs={xs}
            moves={mv}
            appear={(i, j) => (i < 4 ? -30 : j < 5 ? -30 : at(scene, 0, 0.45) + (j - 5) * 3)}
            style={(i, j) => (i === 4 && j >= 5 ? { fill: mix2(ext, glow), stroke: C.amber, sw: 3 + 3 * glow } : undefined)}
          />
          <Level m={TV} y={lvl} x0={-0.4} x1={9.4} />
        </Stage>
        <Stage>
          <TLabels m={TV} xs={xs} vals={[...labs, eLab]} />
          <Lbl p={TV([9.6, lvl])} text={f > at(scene, 2, 0.1) + 12 ? 'm = 6' : 'm = 5'} anchor="start" color={GRN} size={52} />
        </Stage>
      </div>
      <div style={{ opacity: hO }}>
        <Stage>
          <HFig ox={110} oy={700} unit={60} k={3} grow={1} lift={1} nameSize={44} nameShort labelSize={52} brace={F(f, at(scene, 3, 0.5))} braceN={5} label85={F(f, at(scene, 4, 0.78), 10)} />
        </Stage>
      </div>
      <Tag x={PX} y={160} start={at(scene, 1, 0.12)} out={at(scene, 3, 0)} color={AMB} size={54}>extra = 10 − 5 = 5</Tag>
      <Eq x={PX} y={290} start={at(scene, 2, 0.3)} out={at(scene, 3, 0.0)} tex={`\\dfrac{${tV('5')}}{${tN('5')}} = 1`} size={64} />
      <Eq x={PX} y={480} start={at(scene, 2, 0.65)} out={at(scene, 3, 0.0)} tex={`${tM('5')} + 1 = ${tM('6')}`} size={64} />
      <Eq x={PX} y={290} start={at(scene, 3, 0.3)} tex={`\\dfrac{${tV('\\text{extra}')}}{${tN('5')}} = 2`} size={64} />
      <Eq x={PX} y={470} start={at(scene, 4, 0.25)} tex={`${tV('\\text{extra}')} = 2 \\times ${tN('5')} = 10`} size={64} />
      <Eq x={PX} y={570} start={at(scene, 4, 0.62)} tex={`${tV('v')} = 75 + 10 = ${tV('85')}`} size={64} />
      <Say x={PX} y={690} start={at(scene, 5, 0.35)} size={56} w={900} weight={900}>Moving blocks around never changes the total.</Say>
    </>
  );
};

const mix2 = (ext: number, glow: number) => `rgba(245,159,10,${0.1 * ext + 0.35 * glow + 0.05})`;
void [Mk, Level, view];
