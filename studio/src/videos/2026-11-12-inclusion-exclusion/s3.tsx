import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, FORMULA, GRN, Lbl, Mk, SLATE, VIO, tA, tB, tBoth, tU, view } from './parts';
import { bump, Chip, Ctr, Row } from './ui2';
import { DOTS_U, VBIG, Venn, inCat, inDog, isBoth, isCatOnly, isDogOnly, type DotSt } from './venn';

const F = (f: number, a: number, d = 12) => ease(f, a, d);
const PX = 1500;
const RED = C.red;

// =====================================================================================
const SX = 160;
const SY = 250;
const SC = 72;
const Strip60: React.FC<{ o: number; mult4: number; mult6: number; both: number; red24: number }> = ({ o, mult4, mult6, both, red24 }) => (
  <g opacity={o}>
    {Array.from({ length: 60 }, (_, i) => {
      const n = i + 1;
      const c = i % 10;
      const r = Math.floor(i / 10);
      const x = SX + c * SC;
      const y = SY + r * SC;
      const m4 = n % 4 === 0;
      const m6 = n % 6 === 0;
      const b = n % 12 === 0;
      return (
        <g key={n}>
          <rect x={x + 2} y={y + 2} width={SC - 4} height={SC - 4} rx={9} fill={b ? VIO : '#fff'} fillOpacity={b ? 0.6 * both : 1} stroke={C.line} strokeWidth={2} />
          {m4 && <rect x={x + 5} y={y + 5} width={SC - 10} height={SC - 10} rx={8} fill="none" stroke={BLU} strokeWidth={6} opacity={mult4} />}
          {m6 && <rect x={x + 1} y={y + 1} width={SC - 2} height={SC - 2} rx={11} fill="none" stroke={AMB} strokeWidth={5} opacity={mult6} />}
          {(n === 24 || n === 48) && <rect x={x - 3} y={y - 3} width={SC + 6} height={SC + 6} rx={13} fill="none" stroke={RED} strokeWidth={7} opacity={red24} />}
          <text x={x + SC / 2} y={y + SC / 2 + 2} fontFamily={NUNITO} fontWeight={900} fontSize={40} fill={b && both > 0.5 ? '#fff' : C.ink} textAnchor="middle" dominantBaseline="central">{n}</text>
        </g>
      );
    })}
  </g>
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const vennO = 1 - F(f, L(4, 0.0), 10) + F(f, L(8, 0.0), 12) * (f >= L(8, 0) ? 1 : 0);
  const vo = Math.min(1, Math.max(0, f >= L(8, 0) ? F(f, L(8, 0.0), 12) : 1 - F(f, L(4, 0.0), 10)));
  void vennO;
  const stripO = F(f, L(4, 0.1), 12) * (1 - F(f, L(8, 0.0), 10));
  const showDots = f >= L(8, 0);
  const dots = (i: number): DotSt | null =>
    !showDots
      ? null
      : {
          o: f >= L(9, 0.3) && isBoth(i) ? 1 - F(f, L(9, 0.3) + (i - 15) * 6, 10) : 1,
          glow: 0,
        };
  const slide = F(f, L(2, 0.15), 24);
  const BRX = 190;
  const lab20: [number, number] = [108, 470];
  const num = (v: string, p: [number, number], color: string, o: number, size = 64) => <Lbl p={p} text={v} color={color} size={size} o={o} />;
  const fix = F(f, L(3, 0.1), 12);
  const wrongO = 1 - fix;
  const dogP = VBIG([-3.2, 0]);
  const lensP = VBIG([0.2, 0]);
  const catP = VBIG([3.5, 0]);
  return (
    <>
      <Stage>
        <g opacity={vo}>
          <Venn m={VBIG} k={80} uid="t" names={1} dots={dots as never} />
          {/* L2 wrong numbers */}
          {!showDots && (
            <>
              {num('20', [dogP[0] + (lab20[0] - dogP[0]) * slide, dogP[1] + (lab20[1] - dogP[1]) * slide], slide > 0.5 ? BLU : RED, F(f, L(1, 0.1)) * wrongO)}
              {num('5', lensP, RED, F(f, L(1, 0.35)) * wrongO)}
              {num('15', catP, RED, F(f, L(1, 0.55)) * wrongO)}
              {/* L3 brace over the dog circle */}
              <path d={`M ${BRX + 16} 190 Q ${BRX} 190 ${BRX} 208 L ${BRX} 440 Q ${BRX} 470 ${BRX - 18} 470 Q ${BRX} 470 ${BRX} 500 L ${BRX} 732 Q ${BRX} 750 ${BRX + 16} 750`} fill="none" stroke={BLU} strokeWidth={6} strokeLinecap="round" opacity={F(f, L(2, 0.1), 10) * wrongO} />
              {num('5', lensP, VIO, bump(f, L(2, 0.5), L(2, 0.85)) * wrongO, 80)}
              {/* L4 corrected */}
              {num('15', dogP, BLU, F(f, L(3, 0.28), 10))}
              {num('5', lensP, VIO, fix)}
              {num('10', catP, AMB, F(f, L(3, 0.7), 10))}
            </>
          )}
        </g>
        <Strip60 o={stripO} mult4={F(f, L(5, 0.1), 40) } mult6={F(f, L(5, 0.35), 40)} both={F(f, L(6, 0.3), 12)} red24={bump(f, L(7, 0.6), L(8, 0.0))} />
        {/* L9-10 */}
        {showDots && <Lbl p={VBIG([-3.2, 0])} text="15" color={BLU} size={64} o={F(f, L(8, 0.2)) * 0} />}
      </Stage>
      {/* panel: L2-L4 rows */}
      <Row x={PX} y={140} start={L(1, 0.7)} out={L(2, 0.0)} tex="{\color{#ef4343}20 + 5 + 15 = 40}" size={60} />
      <Mk x={PX + 330} y={148} ok={false} start={L(1, 0.85)} out={L(2, 0.0)} />
      <Chip x={PX} y={150} start={L(2, 0.55)} out={L(4, 0.0)} color={VIO} size={46}>fill the middle first</Chip>
      <Row x={PX} y={250} start={L(3, 0.1)} out={L(4, 0.0)} tex={`20 - 5 =`} res={tA('15')} resAt={L(3, 0.28)} size={60} />
      <Row x={PX} y={335} start={L(3, 0.4)} out={L(4, 0.0)} tex={`15 - 5 =`} res={tB('10')} resAt={L(3, 0.7)} size={60} />
      <Row x={PX} y={420} start={L(3, 0.7)} out={L(4, 0.0)} tex={`15 + 5 + 10 =`} res="30" resAt={L(3, 0.9)} size={60} />
      <Mk x={PX + 270} y={430} ok start={L(3, 0.95)} out={L(4, 0.0)} />
      {/* strip */}
      <Chip x={1480} y={200} start={L(5, 0.15)} out={L(6, 0)} color={BLU} size={44}>multiples of 4</Chip>
      <Row x={1480} y={290} start={L(5, 0.4)} out={L(6, 0)} tex={`${tA('15')} \\quad ${tB('10')}`} size={64} />
      <Chip x={1480} y={380} start={L(5, 0.35)} out={L(6, 0)} color={AMB} size={44}>multiples of 6</Chip>
      <Ctr x={1480} y={470} start={L(5, 0.7)} out={L(6, 0.0)}><span style={{ fontSize: 72, fontWeight: 900, color: RED, textDecoration: 'line-through', textDecorationThickness: 8 }}>24?</span></Ctr>
      <Row x={1480} y={200} start={L(6, 0.75)} out={L(8, 0)} tex="4 \text{ AND } 6 \rightarrow \text{multiples of } 12" size={50} />
      <Chip x={1480} y={300} start={L(6, 0.88)} out={L(8, 0)} color={VIO} size={48}>both = 5</Chip>
      <Row x={1480} y={420} start={L(7, 0.1)} out={L(8, 0)} tex={`15 + 10 - 5 = 20`} size={60} />
      <Mk x={1480 + 265} y={432} ok start={L(7, 0.3)} out={L(8, 0)} />
      <Row x={1480} y={510} start={L(7, 0.55)} out={L(8, 0)} tex="15 + 10 - 2 =" res="23" resAt={L(7, 0.9)} color={RED} size={60} />
      <Mk x={1480 + 275} y={522} ok={false} start={L(7, 0.95)} out={L(8, 0)} />
      <Chip x={1480} y={610} start={L(7, 0.6)} out={L(8, 0)} color={RED} size={44}>24 and 48 only</Chip>
      {/* L9: nums back */}
      <Stage>
        <Lbl p={VBIG([-3.2, 2.3])} text="15" color={BLU} size={60} o={F(f, L(8, 0.1)) } />
        <Lbl p={VBIG([0.2, 2.3])} text="5" color={VIO} size={60} o={F(f, L(8, 0.2)) } />
        <Lbl p={VBIG([3.6, 2.3])} text="10" color={AMB} size={60} o={F(f, L(8, 0.3)) } />
      </Stage>
      <Row x={PX} y={200} start={L(8, 0.35)} tex="20 + 15 - 5 - 5 =" res="25" resAt={L(8, 0.89)} color={RED} size={52} />
      <Mk x={PX + 330} y={208} ok={false} start={L(8, 0.95)} />
      <Chip x={PX} y={300} start={L(9, 0.4)} color={RED} size={44}>the 5 with both are missing</Chip>
      <div style={{ display: 'none' }}>{[DOTS_U, inCat, inDog, isCatOnly, isDogOnly, SLATE, tBoth, tU, view].length}</div>
    </>
  );
};

// =====================================================================================
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const g = F(f, L(0, 0.25), 14);
  const dots = (i: number): DotSt => (isBoth(i) ? { o: 1 - 0.7 * g, fill: '#e5e7eb', stroke: '#9ca3af' } : { glow: 0, rings: [{ u: 0.3, color: GRN, o: g }] });
  const cx = 1570;
  const cy = 520;
  const rr = 95;
  const o3 = F(f, L(1, 0.15), 12);
  return (
    <>
      <Stage>
        <Venn m={VBIG} k={80} uid="tp" names={1} lens={0.3 * (1 - g) + 0 * g} dots={dots} />
        <circle cx={VBIG([0.2, 0])[0]} cy={VBIG([0.2, 0])[1]} r={0} />
        <g opacity={o3}>
          <circle cx={cx - 55} cy={cy - 30} r={rr} fill={BLU} fillOpacity={0.12} stroke={BLU} strokeWidth={6} />
          <circle cx={cx + 55} cy={cy - 30} r={rr} fill={AMB} fillOpacity={0.12} stroke={AMB} strokeWidth={6} />
          <circle cx={cx} cy={cy + 65} r={rr} fill={GRN} fillOpacity={0.12} stroke={GRN} strokeWidth={6} />
        </g>
      </Stage>
      <Row x={PX} y={130} start={L(0, 0.3)} tex="\text{exactly one}" size={60} />
      <Row x={PX} y={210} start={L(0, 0.45)} tex={`= ${tA()} + ${tB()} - 2 \\times ${tBoth()}`} size={60} />
      <Row x={PX} y={310} start={L(0, 0.75)} tex={`20 + 15 - 10 = 25`} size={60} />
      <Chip x={PX} y={720} start={L(1, 0.4)} color={GRN} size={44}>+ singles − pairs + middle</Chip>
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const m = view(440, 470, 56);
  const rem = (i: number, node: React.ReactNode, t: number) => (
    <div key={i} style={{ ...fadeUp(f, L(1, t), 12), background: C.bg, borderRadius: 24, padding: '8px 30px', fontSize: 54, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap' }}>
      <span style={{ width: 26, height: 26, borderRadius: 13, background: [BLU, AMB, GRN][i], display: 'inline-block' }} />
      {node}
    </div>
  );
  return (
    <>
      <div style={{ position: 'absolute', left: 70, top: 105, width: 1780, height: 730, background: C.card, borderRadius: 44, boxShadow: '0 12px 40px rgba(30,40,80,0.10)' }} />
      <Stage>
        <Venn m={m} k={56} uid="su" dots={null} names={1} nameSize={52} circleLabels={['A', 'B']} lens={1} />
        <Lbl p={m([0.2, 0])} text="both" color={VIO} size={44} o={1} />
      </Stage>
      <div style={{ position: 'absolute', left: 800, top: 130, ...fadeUp(f, L(0, 0.2), 14), whiteSpace: 'nowrap' }}>
        <Tex tex={FORMULA} size={74} />
      </div>
      <div style={{ position: 'absolute', left: 800, top: 262, ...fadeUp(f, L(0, 0.4), 14), whiteSpace: 'nowrap' }}>
        <Tex tex={`\\text{everyone} = ${tU()} + \\text{neither}`} size={60} />
      </div>
      <Chip x={1170} y={380} start={L(0, 0.55)} color={VIO} size={52}>the overlap is counted twice</Chip>
      <div style={{ position: 'absolute', left: 800, top: 500, display: 'flex', flexDirection: 'column', gap: 18 }}>
        {rem(0, <>Evens or fives: <Tex tex="15 + 6 - 3" size={54} /></>, 0.1)}
        {rem(1, <>Class of 40: find the neither</>, 0.4)}
        {rem(2, <>Codes: throw out the bad</>, 0.7)}
      </div>
      <SignOff start={L(2, 0.6)} text="Count each one once!" />
    </>
  );
};
