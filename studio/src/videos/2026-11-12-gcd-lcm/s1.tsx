import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, BLU, Eq, GRN, Lbl, Mk, SRow, Say, Tag, TokRow, VIO, mkT, pulse, tA, tB, tG, tL, tR, type Tok } from './parts';
import { Card, FlyCard, KCOL, VGroup, VennBase, VennCards, fly, slotsL, slotsM, slotsR, type P2 } from './venn';

const F = (f: number, a: number, d = 12) => ease(f, a, d);

// =====================================================================================
// Figure H: the blink timeline
// =====================================================================================
export type BDot = { row: 'A' | 'B'; t: number; at: number; label?: boolean; faint?: boolean; violet?: number };
export const Blinks: React.FC<{ dots: BDot[]; x0?: number; pxs?: number; yA?: number; yB?: number; r?: number; labelO?: number; lblSize?: number }> = ({ dots, x0 = 240, pxs = 20, yA = 380, yB = 560, r = 22, labelO = 1, lblSize = 44 }) => {
  const f = useCurrentFrame();
  const X = (t: number) => x0 + t * pxs;
  const Y = { A: yA, B: yB };
  const col = { A: BLU, B: AMB };
  return (
    <g>
      {(['A', 'B'] as const).map((k) => (
        <g key={k}>
          <line x1={X(0)} x2={X(72)} y1={Y[k]} y2={Y[k]} stroke={C.line} strokeWidth={8} strokeLinecap="round" />
          <text x={X(0) - 10} y={Y[k] - r - 34} fontFamily={NUNITO} fontWeight={900} fontSize={lblSize} fill={col[k]} opacity={labelO}>
            {k === 'A' ? 'every 12 s' : 'every 18 s'}
          </text>
        </g>
      ))}
      {dots.map((d, i) => {
        const s = pop(f, d.at);
        if (s <= 0.01) return null;
        const c = d.violet ? VIO : col[d.row];
        const o = d.faint ? 0.38 : 1;
        const glow = 0.55 + 0.45 * Math.sin((f - d.at) / 6);
        return (
          <g key={i} opacity={o}>
            <circle cx={X(d.t)} cy={Y[d.row]} r={r * 1.9 * s} fill={c} opacity={0.22 * glow} />
            <circle cx={X(d.t)} cy={Y[d.row]} r={r * s} fill={c} />
            {d.label && (
              <text x={X(d.t)} y={Y[d.row] + r + 40} fontFamily={NUNITO} fontWeight={900} fontSize={lblSize} fill={c} textAnchor="middle" dominantBaseline="central" opacity={ease(f, d.at, 8)} stroke={C.bg} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">
                {d.t}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
};

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene, { 1: 0.59 });
  const ph = F(f, T(0, 0.2), 130);
  const phX = 240 + 20 * 30 * ph;
  const q = F(f, T(0, 0.45), 10) * (1 - F(f, T(1, 0.0), 10));
  const red = F(f, T(1, 0.1));
  return (
    <>
      <Stage>
        <Blinks dots={[{ row: 'A', t: 0, at: -60, label: true }, { row: 'B', t: 0, at: -60, label: true }]} />
        <g opacity={ph > 0.02 ? 0.8 : 0}>
          <line x1={phX} x2={phX} y1={300} y2={640} stroke={C.muted} strokeWidth={5} strokeDasharray="14 10" />
          <path d={`M ${phX - 14} 292 L ${phX + 14} 292 L ${phX} 316 Z`} fill={C.muted} />
        </g>
        <g opacity={F(f, T(1, 0.1))}>
          <line x1={1150} x2={1830} y1={725} y2={725} stroke={C.red} strokeWidth={9} strokeLinecap="round" strokeDasharray={`${red * 680} 800`} />
          <path d="M 1800 695 L 1840 725 L 1800 755" fill="none" stroke={C.red} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={F(f, T(1, 0.3), 8)} />
        </g>
      </Stage>
      <div style={{ position: 'absolute', left: 960, top: 190, width: 140, height: 110, borderRadius: 55, background: C.card, boxShadow: '0 6px 22px rgba(30,40,80,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 90, fontWeight: 900, color: VIO, opacity: q }}>?</div>
      <Eq x={240} y={665} start={T(1, 0.08)} tex={`${tR('12 \\times 18 = 216')}`} size={72} />
      <Mk x={840} y={685} ok={false} start={T(1, 0.28)} />
      <Say x={1230} y={645} w={400} start={T(1, 0.3)} size={54} color={C.red} weight={900}>216 s</Say>
      <Say x={910} y={679} w={300} start={T(1, 0.34)} size={48} color={C.red} weight={800}>too late</Say>
      <div style={{ position: 'absolute', left: 110, top: 128, fontSize: 104, fontWeight: 900, opacity: F(f, T(1, 0.58)), transform: `translateY(${(1 - F(f, T(1, 0.58))) * 24}px)` }}>
        <span style={{ color: GRN }}>GCD</span> &amp; <span style={{ color: VIO }}>LCM</span>
      </div>
    </>
  );
};

// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l36 = at(scene, 2, 0.12);
  const violetOn = f >= l36;
  const T = (i: number, t: number) => at(scene, i, t);
  const dots: BDot[] = [
    { row: 'A', t: 0, at: -60, label: true },
    { row: 'B', t: 0, at: -60, label: true },
    { row: 'A', t: 12, at: T(1, 0.17), label: true },
    { row: 'A', t: 24, at: T(1, 0.3), label: true },
    { row: 'A', t: 36, at: T(1, 0.45), label: true, violet: violetOn ? 1 : 0 },
    { row: 'B', t: 18, at: T(1, 0.72), label: true },
    { row: 'B', t: 36, at: T(1, 0.88), label: true, violet: violetOn ? 1 : 0 },
    ...([48, 60, 72] as const).map((t, i): BDot => ({ row: 'A', t, at: T(2, 0.62 + i * 0.05), faint: true })),
    ...([54, 72] as const).map((t, i): BDot => ({ row: 'B', t, at: T(2, 0.64 + i * 0.05), faint: true })),
  ];
  const vl = F(f, l36, 14);
  const chip = (x: number, y: number, txt: string, start: number) => (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, background: C.card, border: `4px solid ${GRN}`, borderRadius: 999, padding: '6px 26px 6px 18px', fontSize: 44, fontWeight: 800, opacity: F(f, start, 8), transform: `translateY(${(1 - F(f, start, 8)) * 16}px)` }}>
      <svg width={44} height={44} viewBox="0 0 54 54">
        <circle cx={27} cy={27} r={27} fill={GRN} />
        <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {txt}
    </div>
  );
  return (
    <>
      <Stage>
        <line x1={960} x2={960} y1={300} y2={650} stroke={VIO} strokeWidth={6} strokeDasharray="16 10" strokeLinecap="round" opacity={vl} />
        <Blinks dots={dots} />
      </Stage>
      <Tag x={800} y={215} start={T(2, 0.55)} color={VIO} size={52}>LCM = 36</Tag>
      <Tag x={240} y={665} start={T(3, 0.1)} color={GRN} size={46}>GCD = greatest common divisor</Tag>
      <Say x={240} y={742} w={900} start={T(3, 0.3)} size={38} weight={700} color={C.muted}>(also: greatest common factor)</Say>
      {chip(1000, 745, '6 divides 12', T(3, 0.78))}
      {chip(1420, 745, '6 divides 18', T(3, 0.86))}
      <Eq x={1260} y={640} start={T(3, 0.9)} tex={`${tG('\\text{GCD} = 6')}`} size={80} />
    </>
  );
};

// =====================================================================================
// primes: factor trees -> Venn
// =====================================================================================
const A12: { t: string; p: P2 }[] = [{ t: '2', p: [400, 330] }, { t: '2', p: [480, 480] }, { t: '3', p: [640, 480] }];
const B18: { t: string; p: P2 }[] = [{ t: '2', p: [900, 330] }, { t: '3', p: [980, 480] }, { t: '3', p: [1140, 480] }];
const M1 = slotsM(2)[0];
const M2 = slotsM(2)[1];
const LS = slotsL(1)[0];
const RS = slotsR(1)[0];

const TNode: React.FC<{ p: P2; t: string; color: string; o: number }> = ({ p, t, color, o }) =>
  o <= 0.01 ? null : (
    <g opacity={o}>
      <circle cx={p[0]} cy={p[1]} r={46} fill="#fff" stroke={color} strokeWidth={5} />
      <text x={p[0]} y={p[1] + 3} fontFamily={NUNITO} fontWeight={900} fontSize={56} fill={C.ink} textAnchor="middle" dominantBaseline="central">
        {t}
      </text>
    </g>
  );
const Branch: React.FC<{ a: P2; b: P2; r: number; color: string; o: number }> = ({ a, b, r, color, o }) => {
  if (o <= 0.01) return null;
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy);
  const ux = dx / l;
  const uy = dy / l;
  return <line x1={a[0] + ux * 40} y1={a[1] + uy * 40} x2={b[0] - ux * r} y2={b[1] - uy * r} stroke={color} strokeWidth={6} strokeLinecap="round" opacity={o} />;
};

export const Primes: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t: number) => at(scene, i, t);
  const treeO = 1 - F(f, T(3, 0.02), 14);
  // 12's tree
  const a1 = F(f, T(1, 0.12), 10);
  const a2 = F(f, T(1, 0.42), 10);
  const b1 = F(f, T(2, 0.12), 10);
  const b2 = F(f, T(2, 0.42), 10);
  const root12: P2 = [480, 175];
  const root18: P2 = [980, 175];
  // flights, 35 frames each, one at a time
  const D = 35;
  const t0 = T(3, 0.22);
  const tA1 = t0;
  const tB1 = t0 + D;
  const tA2 = t0 + 2 * D;
  const tB2 = t0 + 3 * D;
  const mergedA = f >= tB1 + D;
  const mergedB = f >= tB2 + D;
  const tS1 = T(4, 0.2);
  const tS2 = T(4, 0.55);
  const lit = (i: number) => pulse(f, T(5, 0.62 + i * 0.07), T(5, 0.69 + i * 0.07));
  const glowM = F(f, T(5, 0.04), 10) * (1 - F(f, T(5, 0.55), 10));
  const draw = F(f, T(3, 0.02), 24);
  const violet = F(f, T(5, 0.55), 22);
  const cardAt = (arr: { t: string; p: P2 }[], i: number, kind: 'L' | 'R', appear: number) => <Card key={`${kind}${i}`} x={arr[i].p[0]} y={arr[i].p[1]} t={arr[i].t} kind={kind} o={appear} />;
  // 12's cards 0 and 2 and 18's cards 0 and 1 fly to the middle
  const fa1 = fly(f, tA1, D, A12[0].p, M1);
  const fb1 = fly(f, tB1, D, B18[0].p, M1);
  const fa2 = fly(f, tA2, D, A12[2].p, M2);
  const fb2 = fly(f, tB2, D, B18[1].p, M2);
  const fs1 = fly(f, tS1, D, A12[1].p, LS);
  const fs2 = fly(f, tS2, D, B18[2].p, RS);
  return (
    <>
      <Stage>
        <VennBase draw={draw} labels={['12', '18']} violet={violet} />
        {/* trees */}
        <Branch a={root12} b={A12[0].p} r={52} color={BLU} o={a1 * treeO} />
        <Branch a={root12} b={[560, 330]} r={46} color={BLU} o={a1 * treeO} />
        <TNode p={[560, 330]} t="6" color={BLU} o={a1 * treeO} />
        <Branch a={[560, 330]} b={A12[1].p} r={52} color={BLU} o={a2 * treeO} />
        <Branch a={[560, 330]} b={A12[2].p} r={52} color={BLU} o={a2 * treeO} />
        <Branch a={root18} b={B18[0].p} r={52} color={AMB} o={b1 * treeO} />
        <Branch a={root18} b={[1060, 330]} r={46} color={AMB} o={b1 * treeO} />
        <TNode p={[1060, 330]} t="9" color={AMB} o={b1 * treeO} />
        <Branch a={[1060, 330]} b={B18[1].p} r={52} color={AMB} o={b2 * treeO} />
        <Branch a={[1060, 330]} b={B18[2].p} r={52} color={AMB} o={b2 * treeO} />
        {/* leaf cards: appear with their tree; the flying ones are drawn separately */}
        {cardAt(A12, 0, 'L', 0)}
        {/* 12 */}
        <Card x={fa1.x} y={fa1.y} t="2" kind={mergedA ? 'M' : 'L'} o={a1} lift={fa1.u > 0 && fa1.u < 1 ? fa1.lift : 0} />
        <Card x={fly(f, tS1, D, A12[1].p, LS).x} y={fs1.y} t="2" kind="L" o={a2} lift={fs1.u > 0 && fs1.u < 1 ? fs1.lift : 0} />
        <Card x={fa2.x} y={fa2.y} t="3" kind={mergedB ? 'M' : 'L'} o={a2} lift={fa2.u > 0 && fa2.u < 1 ? fa2.lift : 0} />
        {/* 18 */}
        {!(f >= tB1 + D) && <Card x={fb1.x} y={fb1.y} t="2" kind="R" o={b1} lift={fb1.u > 0 && fb1.u < 1 ? fb1.lift : 0} />}
        {!(f >= tB2 + D) && <Card x={fb2.x} y={fb2.y} t="3" kind="R" o={b2} lift={fb2.u > 0 && fb2.u < 1 ? fb2.lift : 0} />}
        <Card x={fs2.x} y={fs2.y} t="3" kind="R" o={b2} lift={fs2.u > 0 && fs2.u < 1 ? fs2.lift : 0} />
        {/* glow + light-up on the finished diagram */}
        {f >= T(5, 0) && (
          <g>
            {slotsM(2).map((p, i) => <Card key={`g${i}`} x={p[0]} y={p[1]} t={['2', '3'][i]} kind="M" glow={Math.max(glowM, lit(i + 2))} s={1 + 0.12 * lit(i + 2)} />)}
            <Card x={LS[0]} y={LS[1]} t="2" kind="L" glow={lit(0)} s={1 + 0.12 * lit(0)} />
            <Card x={RS[0]} y={RS[1]} t="3" kind="R" glow={lit(1)} s={1 + 0.12 * lit(1)} />
          </g>
        )}
      </Stage>
      <Tag x={1240} y={150} start={T(0, 0.45)} color={VIO} size={44}>primes = building blocks</Tag>
      <Eq x={1240} y={260} start={T(1, 0.78)} tex={`${tA('12')} = 2 \\times 2 \\times 3`} size={64} />
      <Eq x={1240} y={370} start={T(2, 0.78)} tex={`${tB('18')} = 2 \\times 3 \\times 3`} size={64} />
      <SRow x={1240} y={500} size={64} parts={[[`${tG('\\text{GCD}')} = 2 \\times 3 =`, T(5, 0.2)], [tG('6'), T(5, 0.45)]]} />
      <Eq x={1240} y={620} start={T(5, 0.76)} tex={`${tL('\\text{LCM}')} = 36`} size={64} />
    </>
  );
};

// =====================================================================================
const FORM_TOKS = (g: (t: number) => number): Tok[] => [
  { tex: '\\text{GCD}', color: GRN, show: g(0.3) },
  { tex: '\\times', show: g(0.4) },
  { tex: '\\text{LCM}', color: VIO, show: g(0.5) },
  { tex: '=', show: g(0.62) },
  { tex: 'a', color: BLU, show: g(0.74) },
  { tex: '\\times', show: g(0.82) },
  { tex: 'b', color: AMB, show: g(0.9) },
];

export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t: number) => at(scene, i, t);
  const e = F(f, 0, 26);
  const s = 1 - 0.35 * e;
  const cx = 730 + (430 - 730) * e;
  const cy = 470 + (560 - 470) * e;
  const g = (t: number) => F(f, T(0, t), 10);
  return (
    <>
      <Stage>
        <VGroup cx={cx} cy={cy} s={s}>
          <VennBase labels={['12', '18']} violet={1} />
          <VennCards l={['2']} m={['2', '3']} r={['3']} />
        </VGroup>
      </Stage>
      <div style={{ position: 'absolute', left: 700, top: 150, width: 1180, height: 150, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, T(0, 0.25), 8) }} />
      <TokRow x={745} y={178} toks={FORM_TOKS(g)} size={90} />
      <Say x={1300} y={318} w={420} size={38} weight={700} color={C.muted} start={T(0, 0.9)}>the two numbers</Say>
      <SRow x={780} y={430} size={80} parts={[[`${tG('6')} \\times ${tL('36')} =`, T(1, 0.1)], ['216', T(1, 0.45)]]} />
      <Eq x={780} y={550} start={T(1, 0.66)} tex={`${tA('12')} \\times ${tB('18')} = 216`} size={80} />
      <Mk x={1420} y={575} ok start={T(1, 0.95)} />
      <Tag x={780} y={690} start={T(2, 0.1)} color={VIO} size={42}>two positive whole numbers</Tag>
      <Tag x={1500} y={690} start={T(2, 0.7)} color={C.red} size={42}>not three!</Tag>
    </>
  );
};

// =====================================================================================
// powers: 40 and 36
// =====================================================================================
const P40: string[] = ['2', '2', '2', '5'];
const P36: string[] = ['2', '2', '3', '3'];
const COLX = { prime: 1260, a: 1380, b: 1495, g: 1615, l: 1740 };
const TAB: [string, number, number, number, number][] = [
  ['2', 3, 2, 2, 3],
  ['3', 0, 2, 0, 2],
  ['5', 1, 0, 0, 1],
];

export const Powers: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene, { 4: 0.48 });
  const c40: P2[] = [0, 1, 2, 3].map((i) => [1280 + i * 100, 290]);
  const c36: P2[] = [0, 1, 2, 3].map((i) => [1280 + i * 100, 490]);
  const cardsO = 1 - F(f, T(3, 0.0), 10);
  // flights in line 2: 8 flights, 22 frames each
  const D = 20;
  const t0 = T(2, 0.03);
  const st = (k: number) => t0 + k * (D + 1);
  const L2 = slotsL(2);
  const R2 = slotsR(2);
  const M = slotsM(2);
  const fl = [
    { a: c40[0], b: M[0], t: '2', k: 'L' as const, i: 0 },
    { a: c36[0], b: M[0], t: '2', k: 'R' as const, i: 1 },
    { a: c40[1], b: M[1], t: '2', k: 'L' as const, i: 2 },
    { a: c36[1], b: M[1], t: '2', k: 'R' as const, i: 3 },
    { a: c40[2], b: L2[0], t: '2', k: 'L' as const, i: 4 },
    { a: c40[3], b: L2[1], t: '5', k: 'L' as const, i: 5 },
    { a: c36[2], b: R2[0], t: '3', k: 'R' as const, i: 6 },
    { a: c36[3], b: R2[1], t: '3', k: 'R' as const, i: 7 },
  ];
  const landed = (i: number) => f >= st(i) + D;
  const merged = (pair: number) => landed(pair * 2 + 1);
  const tabIn = F(f, T(3, 0.02), 10);
  const gIn = (r: number) => F(f, T(3, 0.26 + r * 0.05), 10);
  const lIn = (r: number) => F(f, T(4, 0.2 + r * 0.06), 10);
  const hdrY = 260;
  const rowY = (r: number) => 340 + r * 80;
  const glowM = F(f, T(3, 0.3), 10);
  const violet = F(f, T(4, 0.35), 24);
  const sm = F(f, T(3, 0.22), 10) * (1 - F(f, T(4, 0.0), 10));
  const bg = F(f, T(4, 0.15), 10);
  return (
    <>
      <Stage>
        <VennBase labels={['40', '36']} violet={violet} />
        {/* the eight cards, flying one at a time */}
        {fl.map((c) => {
          const p = fly(f, st(c.i), D, c.a, c.b);
          const isSecondOfPair = c.i === 1 || c.i === 3;
          const isFirstOfPair = c.i === 0 || c.i === 2;
          const o = c.i < 4 ? (c.i < 2 ? F(f, T(0, 0.55) + 0, 1) : 1) : 1;
          void o;
          if (isSecondOfPair && landed(c.i)) return null;
          let kind: 'L' | 'R' | 'M' = c.k;
          if (isFirstOfPair && merged(c.i / 2)) kind = 'M';
          if (c.i >= 4 && landed(c.i)) kind = c.k;
          const appear = c.a[1] === 290 ? F(f, T(0, 0.5) + (c.a[0] - 1280) / 100 * 4, 10) : F(f, T(1, 0.5) + (c.a[0] - 1280) / 100 * 4, 10);
          return <Card key={c.i} x={p.x} y={p.y} t={c.t} kind={kind} o={appear} lift={p.u > 0 && p.u < 1 ? p.lift : 0} glow={kind === 'M' ? glowM : 0} />;
        })}
      </Stage>
      <div style={{ opacity: cardsO }}>
        <Eq x={1230} y={165} start={T(0, 0.08)} tex={`${tA('40')} = 8 \\times 5 = 2^3 \\times 5`} size={54} />
        <Eq x={1230} y={365} start={T(1, 0.08)} tex={`${tB('36')} = 4 \\times 9 = 2^2 \\times 3^2`} size={54} />
      </div>
      <Tag x={330} y={760} start={T(2, 0.1)} color={BLU} size={40}>three 2s</Tag>
      <Tag x={850} y={760} start={T(2, 0.3)} color={AMB} size={40}>two 2s</Tag>
      {/* exponent table */}
      <div style={{ opacity: tabIn }}>
        <svg viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {([['prime', COLX.prime, C.ink], ['40', COLX.a, BLU], ['36', COLX.b, AMB], ['GCD', COLX.g, GRN], ['LCM', COLX.l, VIO]] as [string, number, string][]).map(([t, x, col], j) => (
            <text key={t} x={x} y={hdrY} fontFamily={NUNITO} fontWeight={900} fontSize={j === 0 ? 40 : 48} fill={col} textAnchor="middle" dominantBaseline="central" opacity={j === 3 ? tabIn * (0.4 + 0.6 * gIn(0)) : j === 4 ? tabIn * (0.4 + 0.6 * lIn(0)) : tabIn}>
              {t}
            </text>
          ))}
          <line x1={1200} x2={1800} y1={hdrY + 40} y2={hdrY + 40} stroke={C.line} strokeWidth={4} />
          {TAB.map((row, r) => (
            <g key={r}>
              <text x={COLX.prime} y={rowY(r)} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={C.ink} textAnchor="middle" dominantBaseline="central">{row[0]}</text>
              <text x={COLX.a} y={rowY(r)} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={BLU} textAnchor="middle" dominantBaseline="central">{row[1]}</text>
              <text x={COLX.b} y={rowY(r)} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={AMB} textAnchor="middle" dominantBaseline="central">{row[2]}</text>
              <text x={COLX.g} y={rowY(r)} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={GRN} textAnchor="middle" dominantBaseline="central" opacity={gIn(r)}>{row[3]}</text>
              <text x={COLX.l} y={rowY(r)} fontFamily={NUNITO} fontWeight={900} fontSize={52} fill={VIO} textAnchor="middle" dominantBaseline="central" opacity={lIn(r)}>{row[4]}</text>
            </g>
          ))}
        </svg>
      </div>
      <Tag x={COLX.g - 85} y={160} start={T(3, 0.22)} out={T(4, 0.0)} color={GRN} size={36}>smaller</Tag>
      <Tag x={COLX.l - 70} y={160} start={T(4, 0.15)} color={VIO} size={36}>bigger</Tag>
      <SRow x={1230} y={590} size={56} parts={[[`${tG('\\text{GCD}')} = 2^2 =`, T(3, 0.62)], [tG('4'), T(3, 0.88)]]} />
      <SRow x={1190} y={700} size={46} parts={[[`${tL('\\text{LCM}')} = 2^3 \\times 3^2 \\times 5 =`, T(4, 0.4)], [tL('360'), T(4, 0.85)]]} />
      <div style={{ display: 'none' }}>{sm}{bg}</div>
    </>
  );
};

void [Lbl, KCOL, FlyCard, VennCards, tL, Tex];
