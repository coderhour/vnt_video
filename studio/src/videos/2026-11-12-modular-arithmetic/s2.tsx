import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { Clock, StepTicks, walk } from './clock';
import { A, BLU, Chime, Eq, GRN, Say, Tag, TokRow, VIO, pm, tBig, tExp, tMod, tRem, type Tok } from './parts';
import { NUNITO } from '../../lib/fonts';

const F = (f: number, a: number, d = 12) => ease(f, a, d);

// ---------------------------------------------------------------- Figure R: the 17 x 20 rectangle
const U = 22;
const OX = 180;
const OY = 210;
const CUTC = 12;
const CUTR = 12;
type Piece = { id: string; c0: number; c1: number; r0: number; r1: number; sx: number; sy: number };
const PIECES: Piece[] = [
  { id: 'TL', c0: 0, c1: 12, r0: 0, r1: 12, sx: -1, sy: -1 },
  { id: 'TR', c0: 12, c1: 20, r0: 0, r1: 12, sx: 1, sy: -1 },
  { id: 'BL', c0: 0, c1: 12, r0: 12, r1: 17, sx: -1, sy: 1 },
  { id: 'BR', c0: 12, c1: 20, r0: 12, r1: 17, sx: 1, sy: 1 },
];

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, A(scene, i, t), d);
  const draw = g(0, 0.1, 30);
  const grid = g(0, 0.5, 24);
  const cutH = g(1, 0.12, 22);
  const cutV = g(1, 0.42, 22);
  const sep = g(1, 0.75, 30);
  const tint = [g(2, 0.28, 12), g(2, 0.52, 12), g(2, 0.78, 12)];
  const dim = g(4, 0.0, 14);
  const gc = g(4, 0.08, 14);
  const l6 = g(5, 0.0, 14);
  // L4: one column of the 12x8 piece lights, a mini clock runs one lap, then every 12-strip stripes
  const colOn = g(3, 0.1, 8);
  const lapT = A(scene, 3, 0.16);
  const lapV = walk(f, lapT, 12, 3);
  const strip0 = A(scene, 3, 0.42);
  const sepPx = 7 * sep;
  const px = (p: Piece) => p.sx * sepPx;
  const py = (p: Piece) => p.sy * sepPx;
  const W = 20 * U;
  const H = 17 * U;
  const sides = 1 - l6;
  // strips: TL 12 rows, TR 8 cols, BL 5 rows
  const strips: { p: Piece; i: number; n: number }[] = [];
  for (let i = 0; i < 12; i++) strips.push({ p: PIECES[0], i, n: strips.length });
  for (let i = 0; i < 8; i++) strips.push({ p: PIECES[1], i, n: strips.length });
  for (let i = 0; i < 5; i++) strips.push({ p: PIECES[2], i, n: strips.length });
  const lbl = (txt: string, x: number, y: number, color: string, o: number, size = 46, rot = 0) => (
    <text x={x} y={y} fill={color} opacity={o} fontFamily={NUNITO} fontWeight={900} fontSize={size} textAnchor="middle" dominantBaseline="central" transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>
      {txt}
    </text>
  );
  const outline = draw * (1 - sep > 0 ? 1 : 0);
  const perim = 2 * (W + H);
  const piecesO = g(1, 0.74, 4); // before the separation the rectangle is drawn whole
  void piecesO;
  const pieceLabel = (id: string) => {
    const k = id === 'TL' ? 0 : id === 'TR' ? 1 : 2;
    return ['12 × 12', '12 × 8', '5 × 12'][k];
  };
  return (
    <>
      <StepTicks t0={lapT} n={12} per={3} volume={0.12} />
      <Stage>
        {/* the whole rectangle (before it is cut) */}
        <g opacity={1 - sep > 0.001 ? 1 : 0}>
          <rect x={OX} y={OY} width={W} height={H} fill="none" stroke={BLU} strokeWidth={4} strokeDasharray={perim} strokeDashoffset={perim * (1 - draw)} />
        </g>
        {PIECES.map((p) => {
          const x0 = OX + p.c0 * U;
          const y0 = OY + p.r0 * U;
          const w = (p.c1 - p.c0) * U;
          const h = (p.r1 - p.r0) * U;
          const corner = p.id === 'BR';
          const k = corner ? -1 : p.id === 'TL' ? 0 : p.id === 'TR' ? 1 : 2;
          const t = corner ? gc : tint[k];
          const col = corner ? GRN : VIO;
          const op = corner ? 1 : 1 - 0.7 * dim;
          return (
            <g key={p.id} transform={`translate(${px(p)} ${py(p)})`} opacity={op}>
              <g opacity={grid}>
                {Array.from({ length: p.r1 - p.r0 }, (_, r) =>
                  Array.from({ length: p.c1 - p.c0 }, (_, c) => (
                    <rect key={`${r}-${c}`} x={x0 + c * U} y={y0 + r * U} width={U} height={U} fill="#fff" stroke="#d6dae6" strokeWidth={1} />
                  )),
                )}
              </g>
              {t > 0 && <rect x={x0} y={y0} width={w} height={h} fill={col} fillOpacity={0.2 * t} stroke={col} strokeWidth={5 * t} />}
              {sep > 0.001 && t <= 0 && <rect x={x0} y={y0} width={w} height={h} fill="none" stroke={BLU} strokeWidth={3} />}
              {/* L4: stripes */}
              {strips.filter((s) => s.p.id === p.id).map((s) => {
                const on = F(f, strip0 + s.n * 2, 6);
                if (on <= 0) return null;
                const alt = s.i % 2 === 0 ? 0.42 : 0.2;
                const rx = p.id === 'TR' ? x0 + s.i * U : x0;
                const ry = p.id === 'TR' ? y0 : y0 + s.i * U;
                const rw = p.id === 'TR' ? U : w;
                const rh = p.id === 'TR' ? h : U;
                return <rect key={s.n} x={rx} y={ry} width={rw} height={rh} fill={VIO} fillOpacity={alt * on} />;
              })}
              {p.id === 'TR' && colOn > 0 && (
                <rect x={x0 + 4 * U} y={y0} width={U} height={h} fill={VIO} fillOpacity={0.55 * colOn} stroke={VIO} strokeWidth={3} />
              )}
            </g>
          );
        })}
        {/* cut lines */}
        <g opacity={1 - sep}>
          <line x1={OX} y1={OY + CUTR * U} x2={OX + W * cutH} y2={OY + CUTR * U} stroke={VIO} strokeWidth={5} strokeDasharray="14 9" />
          <line x1={OX + CUTC * U} y1={OY} x2={OX + CUTC * U} y2={OY + H * cutV} stroke={VIO} strokeWidth={5} strokeDasharray="14 9" />
        </g>
        {/* side labels */}
        {lbl('20', OX + W / 2, OY - 36, BLU, g(0, 0.4) * (1 - cutV), 52)}
        {lbl('17', OX - 44, OY + H / 2, BLU, g(0, 0.4) * (1 - cutH), 52)}
        {lbl('12', OX + (CUTC * U) / 2 - px(PIECES[0]) * -1 + px(PIECES[0]), OY - 36 + py(PIECES[0]), VIO, cutV * sides, 50)}
        {lbl('8', OX + CUTC * U + ((20 - CUTC) * U) / 2 + px(PIECES[1]), OY - 36 + py(PIECES[1]), GRN, cutV * sides, 50)}
        {lbl('12', OX - 44 + px(PIECES[0]), OY + (CUTR * U) / 2 + py(PIECES[0]), VIO, cutH * sides, 50)}
        {lbl('5', OX - 44 + px(PIECES[2]), OY + CUTR * U + ((17 - CUTR) * U) / 2 + py(PIECES[2]), GRN, cutH * sides, 50)}
        {/* L3 piece labels */}
        {PIECES.slice(0, 3).map((p, k) => {
          const o = tint[k] * (1 - l6) * (1 - 0.7 * dim);
          const cxp = OX + ((p.c0 + p.c1) / 2) * U + px(p);
          const cyp = OY + ((p.r0 + p.r1) / 2) * U + py(p);
          return <g key={p.id}>{o > 0 && lbl(pieceLabel(p.id), cxp, cyp, '#4b34c9', o, 42)}</g>;
        })}
        {/* L5 corner label */}
        {lbl('5 × 8 = 40', 760, OY + 12 * U + (5 * U) / 2 + 7, GRN, g(4, 0.2) * (1 - l6), 46)}
        {/* L6 sides read laps + remainder */}
        <g opacity={l6}>
          {lbl('laps + remainder', OX + W / 2, OY - 36, VIO, 1, 44)}
          {lbl('laps + remainder', OX - 44, OY + H / 2, VIO, 1, 44, -90)}
          {lbl('remainder', 745, OY + 12 * U + 2.5 * U + 7 - 24, GRN, 1, 40)}
          {lbl('× remainder', 745, OY + 12 * U + 2.5 * U + 7 + 24, GRN, 1, 40)}
        </g>
        {/* mini clock for L4 */}
        <Clock cx={1450} cy={390} s={0.34} m={12} spot={lapV} o={g(3, 0.12)} labelSize={0} rings={1} ringV={lapV} />
      </Stage>
      <Eq x={940} y={190} start={A(scene, 0, 0.35)} tex={`${tBig('17')} \\times ${tBig('20')}`} size={84} />
      <Tag x={940} y={330} start={A(scene, 3, 0.62)} color={VIO} size={50}>whole laps</Tag>
      <Eq x={940} y={470} start={A(scene, 4, 0.6)} tex={`${tBig('17')} \\times ${tBig('20')} \\equiv ${tRem('5')} \\times ${tRem('8')} ${pm('12')}`} size={66} />
    </>
  );
};

// ---------------------------------------------------------------- proof3
export const Proof3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number, d = 10) => F(f, A(scene, i, t), d);
  const t1 = A(scene, 1, 0.06);
  const t2 = A(scene, 1, 0.33);
  const t3 = A(scene, 1, 0.64);
  const t4 = A(scene, 2, 0.04);
  const v = walk(f, t1, 2, 10) + walk(f, t2, 2, 10) + walk(f, t3, 4, 8) + walk(f, t4, 1, 10);
  const out = 1 - g(3, 0.0, 10);
  const strip = ['2', '4', '1', '2', '4', '1', '2', '4', '1'];
  const arrow = g(2, 0.35, 16);
  return (
    <>
      <StepTicks t0={t1} n={2} per={10} />
      <StepTicks t0={t2} n={2} per={10} />
      <StepTicks t0={t3} n={4} per={8} />
      <StepTicks t0={t4} n={1} per={10} />
      <Stage>
        <Clock cx={520} cy={450} m={7} spot={v} rings={1} ringV={Math.min(v, 7)} hl={[]} />
        <g opacity={arrow * out}>
          <path d="M 925 560 C 820 560 820 260 915 260" fill="none" stroke="#f59f0a" strokeWidth={8} strokeLinecap="round" />
          <path d="M 940 260 L 905 238 M 940 260 L 903 288" fill="none" stroke="#f59f0a" strokeWidth={8} strokeLinecap="round" />
        </g>
      </Stage>
      <div style={{ opacity: out }}>
        <Eq x={940} y={130} start={A(scene, 0, 0.7)} tex={`\\text{powers of } 2,\\ \\text{mod } ${tMod('7')}`} size={68} />
        <Eq x={980} y={225} start={A(scene, 1, 0.05)} tex={`${tBig('2')}`} size={72} />
        <Eq x={980} y={325} start={A(scene, 1, 0.22)} tex={`${tBig('2')} \\times 2 = ${tRem('4')}`} size={72} />
        <Eq x={980} y={425} start={A(scene, 1, 0.55)} tex={`${tRem('4')} \\times 2 = 8 \\equiv ${tRem('1')}`} size={72} />
        <Eq x={980} y={525} start={A(scene, 2, 0.04)} tex={`${tRem('1')} \\times 2 = ${tRem('2')}`} size={72} />
        <div style={{ position: 'absolute', left: 940, top: 665, whiteSpace: 'nowrap', display: 'flex', gap: 22, fontSize: 70, fontWeight: 900, opacity: g(2, 0.5) }}>
          {strip.map((s, i) => (
            <span key={i} style={{ color: i < 3 ? C.ink : C.muted, opacity: i < 3 ? 1 : 0.55 }}>{s}{i < 8 ? ',' : ''}</span>
          ))}
          <span style={{ color: C.muted }}>…</span>
        </div>
        <div style={{ position: 'absolute', left: 930, top: 757, width: 215, height: 22, borderLeft: `7px solid ${C.amber}`, borderRight: `7px solid ${C.amber}`, borderBottom: `7px solid ${C.amber}`, borderRadius: '0 0 14px 14px', opacity: g(2, 0.62) }} />
      </div>
      <div style={{ position: 'absolute', left: 900, top: 330, width: 940, background: C.card, borderRadius: 36, padding: '30px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', border: `5px solid ${VIO}`, textAlign: 'center', fontSize: 68, fontWeight: 900, lineHeight: 1.25, ...fadeUp(f, A(scene, 3, 0.25)), opacity: g(3, 0.25) }}>
        Full laps of the clock never move the hand.
      </div>
    </>
  );
};

// ---------------------------------------------------------------- Example 1
const Q1: React.FC<{ top: number; small?: boolean }> = ({ top, small }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap', fontWeight: 700, fontSize: small ? 54 : 70 }}>
    <span>Remainder when</span>
    <Tex tex={`${tBig('2025')}^{${tExp('2026')}}`} size={small ? 80 : 130} />
    <span>is divided by {small ? <Tex tex={tMod('7')} size={64} /> : <span style={{ color: VIO, fontWeight: 900 }}>7</span>}?</span>
    <span style={{ display: 'none' }}>{top}</span>
  </div>
);

export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: 'absolute', left: 130, top: 300, width: 1660, background: C.card, borderRadius: 40, padding: '60px 50px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', justifyContent: 'center', ...fadeUp(f, 0) }}>
        <Q1 top={0} />
      </div>
    </>
  );
};

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, A(scene, i, t), 10);
  const ans = A(scene, 4, 0.9);
  const r1: Tok[] = [
    { tex: tBig('2025'), show: g(0, 0.4) },
    { tex: `\\div ${tMod('7')} =`, show: g(0, 0.5) },
    { tex: '289', show: g(0, 0.68) },
    { tex: `\\text{R}\\ ${tRem('2')}`, show: g(0, 0.88) },
  ];
  return (
    <>
      <Chime at={A(scene, 4, 0.97)} />
      <div style={{ position: 'absolute', left: 130, top: 120, width: 1660, background: C.card, borderRadius: 32, padding: '14px 40px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', display: 'flex', justifyContent: 'center' }}>
        <Q1 top={0} small />
      </div>
      <Tag x={140} y={240} start={A(scene, 0, 0.15)} color={BLU} size={46}>shrink the base</Tag>
      <TokRow x={140} y={315} toks={r1} size={68} />
      <Eq x={140} y={410} start={A(scene, 1, 0.12)} tex={`${tBig('2025')} \\equiv ${tRem('2')} ${pm('7')}`} size={68} />
      <Eq x={140} y={505} start={A(scene, 1, 0.55)} tex={`${tBig('2025')}^{${tExp('2026')}} \\equiv ${tRem('2')}^{${tExp('2026')}}`} size={68} />
      <Eq x={1010} y={315} start={A(scene, 2, 0.06)} tex={`2^{${tExp('3')}} = 8 \\equiv ${tRem('1')}`} size={68} />
      <Eq x={1010} y={410} start={A(scene, 2, 0.5)} tex={`${tExp('2026')} = ${tExp('3')} \\times ${tExp('675')} + ${g(2, 0.9) > 0.2 ? '1' : '\\color{transparent}1'}`} size={68} />
      <Eq x={140} y={615} start={A(scene, 3, 0.05)} tex={`2^{${tExp('2026')}} = \\underbrace{(2^{${tExp('3')}})^{${tExp('675')}}}_{${tExp('675')}\\text{ copies}} \\times 2`} size={68} />
      <Eq x={1010} y={505} start={A(scene, 4, 0.1)} tex={`\\equiv ${tRem('1')}^{${tExp('675')}} \\times 2 = ${f >= ans ? tRem('2') : '\\color{transparent}2'}`} size={68} />
      {f >= ans && (
        <div style={{ position: 'absolute', left: 1720, top: 495, transform: `scale(${Math.min(1, 0.6 + (f - ans) / 8)})`, background: C.green, color: '#fff', borderRadius: 36, padding: '4px 44px', fontSize: 100, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>2</div>
      )}
      <Confetti x={1730} y={540} start={ans + 4} seed={5} />
    </>
  );
};
void [Say];
