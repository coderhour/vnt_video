import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, BLU, Card, F, FlowRow, GRN, RAD, RowStack, TL, TagEq, VIO, formTex, ta, tb, tc, tD, type RowDef, type TT } from './common';
import { Chime, Chips, Eq, Mk, Pg, Say, TICK, Tag, TokRow, view, type ChipState, type Tok } from './parts';

const fr = (n: string, d: string) => `\\dfrac{${n}}{${d}}`;
const RED = (s: string) => `{\\color{#ef4343}${s}}`;
const GREEN = (s: string) => `{\\color{#21c45d}${s}}`;
const DD = (s: string) => `{\\color{#0cc281}${s}}`;
const AMBT = (s: string) => `{\\color{#f59f0a}${s}}`;

// ======================================================================= disc: Figure G
const GM = view(215, 640, 75);
const parab = (k: number) => {
  const pts: string[] = [];
  for (let x = -0.2; x <= 4.2001; x += 0.1) {
    const p = GM([x, x * x - 4 * x + k]);
    pts.push(`${pts.length ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`);
  }
  return pts.join(' ');
};

export const Disc: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = 3 + F(f, at(scene, 3, 0.1), 40) + F(f, at(scene, 4, 0.1), 40);
  const gIn = F(f, at(scene, 1, 0.1), 14);
  const gOut = 1 - F(f, at(scene, 5, 0.0), 12);
  const g = gIn * gOut;
  const half = Math.sqrt(Math.max(0, 4 - k));
  const two = k < 3.999;
  const dotsO = F(f, at(scene, 1, 0.75), 10) * (k > 4.6 ? 0 : 1);
  const d1 = GM([2 - half, 0]);
  const d2 = GM([2 + half, 0]);
  const dPulse = 1 + 0.18 * Math.sin(f / 4);
  const lab = (i: number, t: string, sub: string) => {
    const o = F(f, at(scene, i, 0.08), 10) * (i < 4 ? 1 - F(f, at(scene, i + 1, 0.0), 8) : 1) * gOut;
    return (
      <div key={t} style={{ position: 'absolute', left: 850, top: 510, opacity: o, transform: `translateY(${(1 - o) * 16}px)` }}>
        <Tex tex={`${DD('D')} ${t}`} size={100} />
        <div style={{ fontSize: 56, fontWeight: 900, color: C.muted, marginTop: 4 }}>{sub}</div>
      </div>
    );
  };
  const toks = [
    { tex: `${DD('D')} =`, show: F(f, at(scene, 5, 0.05), 10) },
    { tex: '4^2 - 4 \\cdot 1 \\cdot 5', show: F(f, at(scene, 5, 0.08), 10) },
    { tex: '= 16 - 20', show: F(f, at(scene, 5, 0.4), 10) },
    { tex: `= ${DD('-4')}`, show: F(f, at(scene, 5, 0.6), 10) },
  ];
  const hookO = F(f, at(scene, 5, 0.0), 12);
  const none = F(f, at(scene, 5, 0.78), 10);
  const noPop = pop(f, at(scene, 5, 0.8));
  return (
    <>
      <Card x={800} y={110} tex={formTex(f >= at(scene, 0, 0.45) ? 'D' : 'plain')} size={64} o={gOut} pad={30} />
      <Stage>
        <g opacity={g}>
          <line x1={GM([-1, 0])[0]} x2={GM([5, 0])[0]} y1={GM([0, 0])[1]} y2={GM([0, 0])[1]} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <line x1={GM([0, -2])[0]} x2={GM([0, 6])[0]} y1={GM([0, -2])[1]} y2={GM([0, 6])[1]} stroke={C.muted} strokeWidth={3} />
          <path d={parab(k)} fill="none" stroke={C.violet} strokeWidth={8} strokeLinecap="round" />
          {dotsO > 0 && (
            <g opacity={dotsO}>
              <circle cx={d1[0]} cy={d1[1]} r={17 * (two ? dPulse : 1)} fill={C.green} />
              {two && <circle cx={d2[0]} cy={d2[1]} r={17 * dPulse} fill={C.green} />}
            </g>
          )}
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: GM([2, 0])[0] - 150, width: 300, top: GM([0, 0])[1] + 105, textAlign: 'center', fontSize: 44, fontWeight: 900, color: C.green, opacity: dotsO * g }}>{two ? 'solutions' : 'solution'}</div>
      {lab(2, '> 0', '2 solutions')}
      {lab(3, '= 0', '1 solution')}
      {lab(4, '< 0', 'no real solutions')}
      {/* back to the opening question */}
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 170, display: 'flex', justifyContent: 'center', opacity: hookO }}>
        <Tex tex="x^2 + 4x + 5 = 0" size={110} />
      </div>
      <div style={{ opacity: hookO, position: 'absolute', left: 0, width: 1920, top: 340, display: 'flex', justifyContent: 'center' }}>
        <FlowRow toks={toks} size={88} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 520, display: 'flex', justifyContent: 'center', gap: 40, opacity: hookO }}>
        {['2 solutions', '1 solution', 'none'].map((t, i) => {
          const win = i === 2 ? none : 0;
          return (
            <div key={t} style={{ width: 440, textAlign: 'center', borderRadius: 999, padding: '12px 0', fontSize: 58, fontWeight: 900, background: win > 0 ? C.green : C.card, color: win > 0 ? '#fff' : C.ink, opacity: i === 2 ? 1 : 1 - 0.5 * none, boxShadow: '0 6px 22px rgba(30,40,80,0.09)', transform: `scale(${i === 2 ? 1 + 0.08 * none : 1})` }}>
              {t}
            </div>
          );
        })}
      </div>
      {none > 0 && (
        <div style={{ position: 'absolute', left: 0, width: 1920, top: 650, textAlign: 'center', fontSize: 104, fontWeight: 900, color: C.green, transform: `scale(${noPop})`, opacity: Math.min(1, noPop * 2) }}>
          NO real solutions
        </div>
      )}
      <Chime at={at(scene, 5, 0.94)} />
    </>
  );
};

// ======================================================================= ex1: Figure R
const RX = 130;
const RY = 300;
const RW = 520;
const RH = 280;
const RectFig: React.FC<{ wLbl: string; lenLbl: string; o?: number; q?: number; rot?: boolean }> = ({ wLbl, lenLbl, o = 1, q = 1, rot = false }) => (
  <>
    <Stage>
      <g opacity={o}>
        <rect x={RX} y={RY} width={RW} height={RH} rx={6} fill={C.primarySoft} stroke={C.primary} strokeWidth={8} />
      </g>
    </Stage>
    <TL p={[RX + RW / 2, RY + RH / 2]} tex="\text{area} = 10" size={64} o={o} />
    <TL p={[RX + RW / 2, RY + RH + 52]} tex={lenLbl} size={60} o={o} />
    <TL p={[RX - 70, RY + RH / 2]} tex={wLbl} size={rot ? 56 : 64} o={o} rot={rot ? -90 : 0} />
    <TL p={[RX + RW / 2, RY - 60]} tex="w = \,?" size={64} o={o * q} />
  </>
);

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return <RectFig wLbl="w" lenLbl="w + 2" o={F(f, at(scene, 0, 0.35), 16)} q={F(f, at(scene, 0, 0.8), 10)} />;
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const fin = F(f, at(scene, 6, 0.55), 12);
  const rows: RowDef[] = [
    { tex: 'w(w + 2) = 10', start: at(scene, 0, 0.6) },
    { tex: 'w^2 + 2w = 10', start: at(scene, 1, 0.1) },
    { tex: 'w^2 + 2w - 10 = 0', start: at(scene, 1, 0.55) },
    { tex: `${ta}=1,\\;\\; ${tb}=2,\\;\\; ${tc}=-10`, start: at(scene, 2, 0.5) },
    { tex: `${DD('D')} = 2^2 - 4 \\cdot 1 \\cdot (-10) = 4 + 40 = ${DD('44')}`, start: at(scene, 3, 0.2), size: 50 },
    { tex: '\\sqrt{44} = \\sqrt{4}\\,\\sqrt{11} = 2\\sqrt{11}', start: at(scene, 4, 0.2) },
    { tex: `w = ${fr('-2 \\pm 2\\sqrt{11}', '2')} = -1 \\pm \\sqrt{11}`, start: at(scene, 5, 0.25), size: 50 },
    { tex: `${RED('-1 - \\sqrt{11} < 0')}`, start: at(scene, 6, 0.1), size: 50 },
    { tex: `${GREEN('w = \\sqrt{11} - 1')} \\approx 2.32`, start: at(scene, 6, 0.55), size: 56 },
  ];
  return (
    <>
      <RectFig wLbl={f >= at(scene, 6, 0.55) ? '\\sqrt{11} - 1' : 'w'} lenLbl="w + 2" q={1 - fin} rot={f >= at(scene, 6, 0.55)} />
      <Tag x={RX} y={700} start={at(scene, 2, 0.1)} out={at(scene, 3, 0.0)} color="#9aa0ad" size={38}>{'× = −10 and + = 2? no whole numbers ✗'}</Tag>
      <RowStack x={790} y={110} gap={150} rows={rows} slots={5} />
      <Chime at={at(scene, 6, 0.95)} />
      <Confetti x={RX + RW / 2} y={RY} start={at(scene, 6, 0.95)} seed={5} />
    </>
  );
};

// ======================================================================= ex2
const CH2 = ['2', '4', '5', '6', '7'];
const CH3 = ['3', '4', '6', '8', '9'];
const chipList = (labels: string[], start: (i: number) => number, extra: Partial<ChipState>[] = []): ChipState[] => labels.map((label, i) => ({ label, start: start(i), ...(extra[i] ?? {}) }));

const Ex2Card: React.FC<{ y?: number; x?: number; size?: number; o?: number }> = ({ y = 190, x = 0, size = 100, o = 1 }) => {
  const f = useCurrentFrame();
  const toks: TT[] = [
    { tex: `${ta}x^2`, tag: undefined },
    { tex: '{}+{}' },
    { tex: '6x', tag: { text: 'b', color: AMB, start: 4 } },
    { tex: '{}+{}' },
    { tex: 'a', tag: { text: 'c', color: BLU, start: 8 } },
    { tex: '{}={}0' },
  ];
  return <div style={{ opacity: o * F(f, 2, 10) }}><TagEq x={x} y={y} toks={toks} size={size} center={x === 0} /></div>;
};

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Ex2Card y={200} o={F(f, at(scene, 0, 0.5), 10)} />
      <Say x={960} y={390} w={1500} align="center" start={at(scene, 1, 0.1)} size={62} weight={900}>How many integers <span style={{ color: VIO }}>a</span> give two different real solutions?</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 560, display: 'flex', justifyContent: 'center' }}>
        <Chips x={625} y={0} items={chipList(CH2, (i) => at(scene, 1, 0.55 + i * 0.08))} />
      </div>
    </>
  );
};

const PauseQ: React.FC<{ scene: Scene; card: React.ReactNode; q: React.ReactNode; labels: string[] }> = ({ scene, card, q, labels }) => (
  <>
    {card}
    <Say x={130} y={400} w={1100} start={0} size={52} weight={900}>{q}</Say>
    <Chips x={130} y={560} items={chipList(labels, () => 0)} />
    <Countdown scene={scene} seconds={5} x={1500} y={560} tick={TICK} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <PauseQ
    scene={scene}
    card={<Ex2Card x={130} y={200} size={84} />}
    q={<>How many integers <span style={{ color: VIO }}>a</span> give two different real solutions?</>}
    labels={CH2}
  />
);

const MiniCard: React.FC<{ x: number; y: number; tex: string }> = ({ x, y, tex }) => (
  <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 24, padding: '8px 30px', boxShadow: '0 6px 22px rgba(30,40,80,0.08)', whiteSpace: 'nowrap' }}>
    <Tex tex={tex} size={58} />
  </div>
);

const NL = (v: number) => 180 + (v + 3) * 150; // number line x for integer v
const NY = 545;
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rev = at(scene, 4, 0.68);
  const lit = F(f, at(scene, 2, 0.55), 10);
  const zeroRed = F(f, at(scene, 3, 0.4), 8);
  const four = F(f, rev - 6, 8);
  const pm3 = F(f, at(scene, 6, 0.36), 10);
  const ints = [-2, -1, 0, 1, 2];
  const rows: RowDef[] = [
    { tex: `${DD('D')} > 0`, start: at(scene, 0, 0.5), size: 64 },
    { tex: `${DD('D')} = 6^2 - 4 \\cdot ${ta} \\cdot ${ta} = 36 - 4a^2`, start: at(scene, 1, 0.55), size: 54 },
    { tex: '36 - 4a^2 > 0 \\;\\Rightarrow\\; a^2 < 9', start: at(scene, 2, 0.12), size: 54 },
  ];
  const chipX = 130;
  const items = chipList(CH2, () => -20, [{ dim: at(scene, 5, 0.5) }, { right: rev }, { dim: at(scene, 5, 0.15) }, { dim: at(scene, 6, 0.55) }, { dim: at(scene, 6, 0.8) }]);
  return (
    <>
      <RowStack x={130} y={130} gap={110} rows={rows} slots={3} />
      <Eq x={1100} y={290} start={at(scene, 3, 0.1)} tex={`a = 0:\\;\\; 6x = 0`} size={62} />
      <Say x={1100} y={365} start={at(scene, 3, 0.6)} size={50} weight={900} color={C.red} w={700}>one solution</Say>
      <Eq x={1100} y={420} start={at(scene, 6, 0.36)} tex={`a = \\pm 3:\\;\\; ${DD('D')} = 36 - 36 = 0`} size={54} />
      <Stage>
        <line x1={NL(-3) - 60} x2={NL(3) + 60} y1={NY} y2={NY} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={F(f, at(scene, 2, 0.4), 10)} />
        {[-3, -2, -1, 0, 1, 2, 3].map((v) => (
          <line key={v} x1={NL(v)} x2={NL(v)} y1={NY - 10} y2={NY + 10} stroke={C.ink} strokeWidth={4} opacity={F(f, at(scene, 2, 0.4), 10)} />
        ))}
        {[-3, 3].map((v) => (
          <circle key={v} cx={NL(v)} cy={NY} r={22} fill={pm3 > 0 ? C.amber : C.card} stroke={pm3 > 0 ? C.amber : C.ink} strokeWidth={6} opacity={F(f, at(scene, 2, 0.5), 10)} />
        ))}
        {ints.map((v) => {
          const bad = v === 0;
          const col = bad && zeroRed > 0 ? C.red : four > 0 ? C.green : C.primary;
          return <circle key={v} cx={NL(v)} cy={NY} r={22} fill={col} opacity={lit * (bad && zeroRed > 0 ? 1 : 1)} />;
        })}
      </Stage>
      {[-3, -2, -1, 0, 1, 2, 3].map((v) => (
        <TL key={v} p={[NL(v), NY + 56]} tex={`${v < 0 ? '-' : ''}${Math.abs(v)}`} size={44} color={C.muted} o={F(f, at(scene, 2, 0.4), 10)} />
      ))}
      <Chips
        x={chipX}
        y={650}
        items={items}
        tags={{
          0: { text: 'positive only', start: at(scene, 5, 0.55), dy: 0 },
          2: { text: 'with 0', start: at(scene, 5, 0.2), dy: 52 },
          3: { text: 'D ≥ 0', start: at(scene, 6, 0.6), dy: 0 },
          4: { text: 'D ≥ 0, with 0', start: at(scene, 6, 0.85), dy: 52 },
        }}
      />
      <Chime at={at(scene, 4, 0.96)} />
      <MiniCard x={1100} y={130} tex={`${ta}x^2 + 6x + a = 0`} />
      <Confetti x={chipX + 250} y={650} start={rev + 4} seed={3} />
    </>
  );
};

// ======================================================================= ex3
const Ex3Card: React.FC<{ x?: number; y?: number; size?: number; o?: number; start?: number }> = ({ x = 0, y = 200, size = 100, o = 1, start = 4 }) => {
  const f = useCurrentFrame();
  const toks: TT[] = [
    { tex: 'x^2', tag: { text: 'a = 1', color: VIO, start } },
    { tex: '{}+{}' },
    { tex: 'a', tag: { text: 'b', color: AMB, start: start + 6 } },
    { tex: 'x{}+{}' },
    { tex: '(a^2 - 13)', tag: { text: 'c', color: BLU, start: start + 12 } },
    { tex: '{}={}0' },
  ];
  return <div style={{ opacity: o * F(f, 2, 10) }}><TagEq x={x} y={y} toks={toks} size={size} center={x === 0} /></div>;
};

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Ex3Card y={200} start={at(scene, 0, 0.55)} o={F(f, at(scene, 0, 0.4), 10)} />
      <Say x={960} y={390} w={1500} align="center" start={at(scene, 1, 0.05)} size={58} weight={900}>How many integers <span style={{ color: VIO }}>a</span> make both solutions integers?</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 560, display: 'flex', justifyContent: 'center' }}>
        <Chips x={625} y={0} items={chipList(CH3, (i) => at(scene, 1, 0.5 + i * 0.09))} />
      </div>
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <PauseQ
    scene={scene}
    card={<Ex3Card x={130} y={200} size={78} start={-20} />}
    q={<>How many integers <span style={{ color: VIO }}>a</span> make both solutions integers?</>}
    labels={CH3}
  />
);

export const Ex3Solve1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rows: RowDef[] = [
    { tex: `x = ${fr(`-a \\pm \\sqrt{${DD('D')}}`, '2')}`, start: at(scene, 0, 0.55), size: 56 },
    { tex: `x_1 - x_2 = \\sqrt{${DD('D')}}`, start: at(scene, 1, 0.12), size: 56 },
    { tex: `${DD('D')} = \\text{perfect square}`, start: at(scene, 1, 0.6), size: 56 },
    { tex: `${DD('D')} = a^2 - 4(a^2 - 13)`, start: at(scene, 2, 0.3), size: 56 },
    { tex: `${DD('D')} = a^2 - 4a^2 + 52 = 52 - 3a^2`, start: at(scene, 3, 0.25), size: 52 },
    { tex: '52 - 3a^2 \\ge 0 \\;\\Rightarrow\\; 3a^2 \\le 52', start: at(scene, 4, 0.35), size: 52 },
    { tex: 'a^2 \\le 17', start: at(scene, 5, 0.12), size: 60 },
  ];
  const nlx = (v: number) => 1390 + v * 92;
  const o = F(f, at(scene, 5, 0.3), 12);
  return (
    <>
      <RowStack x={110} y={125} gap={158} rows={rows} slots={5} />
      <MiniCard x={1000} y={120} tex="x^2 + a x + (a^2 - 13) = 0" />
      <Tag x={1000} y={250} start={at(scene, 1, 0.3)} color={VIO} size={44}>integer − integer = integer</Tag>
      <Say x={1010} y={380} start={at(scene, 5, 0.25)} size={42} color={C.muted} weight={800} w={800}>
        <Tex tex="52 \div 3 \approx 17.3" size={44} color={C.muted} />
      </Say>
      <Stage>
        <line x1={nlx(-4) - 50} x2={nlx(4) + 50} y1={560} y2={560} stroke={C.ink} strokeWidth={6} strokeLinecap="round" opacity={o} />
        {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => (
          <circle key={v} cx={nlx(v)} cy={560} r={17} fill={C.primary} opacity={ease(f, at(scene, 5, 0.4 + (v + 4) * 0.03), 8)} />
        ))}
      </Stage>
      {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => (
        <TL key={v} p={[nlx(v), 612]} tex={`${v < 0 ? '-' : ''}${Math.abs(v)}`} size={42} color={C.muted} o={o} />
      ))}
    </>
  );
};

const ROOTS: [number, string][] = [[1, '3, \\;-4'], [-1, '4, \\;-3'], [3, '1, \\;-4'], [-3, '4, \\;-1'], [4, '-1, \\;-3'], [-4, '3, \\;1']];
export const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const rev = at(scene, 5, 0.9);
  const tx = [130, 330, 800];
  const tr = (y: number, a: string, d: string, ok: string, start: number, good: boolean, delay = 0) => {
    const e = F(f, start + delay, 10);
    return (
      <div key={y + a} style={{ position: 'absolute', left: 0, top: y, opacity: e }}>
        <div style={{ position: 'absolute', left: tx[0], whiteSpace: 'nowrap' }}><Tex tex={a} size={56} /></div>
        <div style={{ position: 'absolute', left: tx[1], whiteSpace: 'nowrap' }}><Tex tex={d} size={56} /></div>
        <div style={{ position: 'absolute', left: tx[2], whiteSpace: 'nowrap' }}>{<Tex tex={ok} size={52} color={good ? C.green : C.red} />}</div>
      </div>
    );
  };
  const hdr = F(f, at(scene, 0, 0.05), 12);
  const items = chipList(CH3, () => -20, [{ dim: at(scene, 6, 0.24) }, { dim: at(scene, 7, 0.65) }, { right: rev }, { dim: at(scene, 6, 0.58) }, { dim: at(scene, 6, 0.75) }]);
  return (
    <>
      <div style={{ position: 'absolute', left: 0, top: 130, opacity: hdr }}>
        <div style={{ position: 'absolute', left: tx[0], fontSize: 46, fontWeight: 900, color: C.muted }}>a</div>
        <div style={{ position: 'absolute', left: tx[1], fontSize: 46, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap' }}><Tex tex={`${DD('D')} = 52 - 3a^2`} size={46} color={C.muted} /></div>
        <div style={{ position: 'absolute', left: tx[2], fontSize: 46, fontWeight: 900, color: C.muted, whiteSpace: 'nowrap' }}>square?</div>
      </div>
      <Stage>
        <line x1={110} x2={1210} y1={205} y2={205} stroke={C.line} strokeWidth={4} opacity={hdr} />
      </Stage>
      {tr(215, '0', '52', '\\text{no}\\;\\times', at(scene, 0, 0.45), false)}
      {tr(297, '\\pm 2', '40', '\\text{no}\\;\\times', at(scene, 0, 0.7), false)}
      {tr(379, '\\pm 1', '49 = 7^2', '\\text{yes}\\;\\checkmark', at(scene, 1, 0.45), true)}
      {tr(461, '\\pm 3', '25 = 5^2', '\\text{yes}\\;\\checkmark', at(scene, 2, 0.45), true)}
      {tr(543, '\\pm 4', '4 = 2^2', '\\text{yes}\\;\\checkmark', at(scene, 3, 0.45), true)}
      {/* roots of the six good values */}
      <div style={{ position: 'absolute', left: 1330, top: 130, opacity: F(f, at(scene, 4, 0.2), 12), fontSize: 46, fontWeight: 900, color: C.muted }}>a → the two solutions</div>
      {ROOTS.map(([a, r], i) => (
        <div key={a} style={{ position: 'absolute', left: 1330, top: 200 + i * 72, opacity: F(f, at(scene, 4, 0.3 + i * 0.07), 10), whiteSpace: 'nowrap' }}>
          <Tex tex={`${a} \\to ${r}`} size={50} />
        </div>
      ))}
      <Say x={1330} y={640} start={at(scene, 4, 0.7)} size={38} color={C.muted} weight={800} w={540}>a, √D same parity: top is even</Say>
      <Chips
        x={110}
        y={650}
        items={items}
        tags={{
          0: { text: 'positive only', start: at(scene, 6, 0.26), dy: 0 },
          1: { text: 'missed 4 = 2²', start: at(scene, 7, 0.7), dy: 52 },
          3: { text: 'no square test', start: at(scene, 6, 0.6), dy: 52 },
          4: { text: '… and 0', start: at(scene, 6, 0.9), dy: 0 },
        }}
      />
      <Chime at={at(scene, 5, 0.96)} />
      <Confetti x={110 + 380} y={650} start={rev + 4} seed={8} />
    </>
  );
};

void [BLU, GRN, RAD, AMBT, Pg, tD];
