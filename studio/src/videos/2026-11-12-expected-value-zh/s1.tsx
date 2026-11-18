import { useCurrentFrame } from 'remotion';
import { clamp, ease, mulberry32, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chime, Eq, F, Mk, PriceTag, SP0, SP12, SP4, Say, SLATE_C, Spinner, Tag, TokRow, cw, pulse, tE, tP, tR, tT, tX, type Tok } from './parts';
import { interpolate } from 'remotion';

const AMB = C.amber;

/** F1 as tokens (E = x1 p1 + x2 p2 + ... + xn pn), shown from `show` offsets (0..1 each). */
export const f1Toks = (g: (k: number) => number, tail = ''): Tok[] => [
  { tex: tE('E'), show: g(0) },
  { tex: '=', show: g(0) },
  { tex: tX('x_1'), show: g(1) },
  { tex: tP('p_1'), show: g(2) },
  { tex: '+', show: g(3) },
  { tex: tX('x_2'), show: g(3) },
  { tex: tP('p_2'), show: g(3) },
  { tex: '+\\cdots+', show: g(3) },
  { tex: tX('x_n'), show: g(3) },
  { tex: tP('p_n'), show: g(3) },
  ...(tail ? [{ tex: tail, show: g(4) }] : []),
];

// =====================================================================================
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const a = at(scene, 0, 0.04);
  const b = at(scene, 0, 0.88);
  const rot = 720 * ease(f, a, b - a);
  const q = pop(f, cw(scene, 0, '你会玩吗？'));
  return (
    <>
      <Stage>
        <Spinner cx={480} cy={470} rot={rot} />
      </Stage>
      <PriceTag x={840} y={240} />
      {q > 0 && (
        <div style={{ position: 'absolute', left: 1050, top: 130, fontSize: 150, fontWeight: 900, color: AMB, transform: `scale(${q})`, opacity: Math.min(1, q * 2) }}>?</div>
      )}
      <Say x={1000} y={400} w={860} start={cw(scene, 2, '期望值')} size={96} weight={900}>期望值</Say>
    </>
  );
};

// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const gf = (k: number) => F(f, [cw(scene, 1, '公式是'), cw(scene, 1, '每个结果'), cw(scene, 1, '乘以它的概率'), cw(scene, 1, '再全部加起来'), 0][k], 10);
  const ch = F(f, at(scene, 2, 0.0), 12);
  const t4 = [cw(scene, 3, '0乘'), cw(scene, 3, '加4乘'), cw(scene, 3, '再加12'), at(scene, 3, 1)];
  const lit = [0, 1, 2].map((i) => pulse(f, t4[i], t4[i + 1])) as [number, number, number];
  const g5 = (a: number) => F(f, a, 8);
  const chipOut = at(scene, 1, 0);
  const row1: Tok[] = [
    { tex: tP('\\dfrac12'), show: g5(cw(scene, 2, '所以它们加起来')) },
    { tex: '+', show: g5(cw(scene, 2, '所以它们加起来')) },
    { tex: tP('\\dfrac14'), show: g5(cw(scene, 2, '所以它们加起来')) },
    { tex: '+', show: g5(cw(scene, 2, '所以它们加起来')) },
    { tex: tP('\\dfrac14'), show: g5(cw(scene, 2, '所以它们加起来')) },
    { tex: '= 1', show: g5(cw(scene, 2, '等于1')) },
  ];
  const row2: Tok[] = [
    { tex: `${tX('0')}\\cdot${tP('\\dfrac12')}`, show: g5(t4[0]) },
    { tex: '+', show: g5(t4[1]) },
    { tex: `${tX('4')}\\cdot${tP('\\dfrac14')}`, show: g5(t4[1]) },
    { tex: '+', show: g5(t4[2]) },
    { tex: `${tX('12')}\\cdot${tP('\\dfrac14')}`, show: g5(t4[2]) },
  ];
  const row3: Tok[] = [
    { tex: '= 0', show: g5(cw(scene, 4, '0加1')) },
    { tex: '+ 1', show: g5(cw(scene, 4, '加1加3')) },
    { tex: '+ 3', show: g5(cw(scene, 4, '加3')) },
    { tex: `= ${tE('4')}`, show: g5(cw(scene, 4, '4元')) },
  ];
  const lt = cw(scene, 4, '比5元少');
  const dp = cw(scene, 4, '别玩');
  return (
    <>
      <Stage>
        <Spinner cx={330} cy={480} r={220} size={62} csize={42} chance={ch} lit={lit} />
      </Stage>
      <PriceTag x={640} y={210} />
      <Tag x={640} y={330} start={at(scene, 0, 0.1)} out={chipOut} color={C.primary} size={46} style={{ borderRadius: 36, lineHeight: 1.25, padding: '12px 34px' }}>
        期望值 =<br />长期来看平均每次的结果
      </Tag>
      <div style={{ position: 'absolute', left: 625, top: 285, width: 1100, height: 125, background: C.card, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: gf(0) }} />
      <TokRow x={640} y={298} toks={f1Toks(gf)} size={72} pad={3} gap={0} />
      <Say x={640} y={422} w={1000} start={cw(scene, 1, '公式是')} size={40} weight={700} color={C.muted}>每个结果 × 它的概率，全部加起来</Say>
      <TokRow x={640} y={490} toks={row1} size={60} pad={4} gap={6} out={at(scene, 3, 0)} />
      <TokRow x={640} y={490} toks={row2} size={60} pad={4} gap={6} />
      <TokRow x={640} y={670} toks={row3} size={60} pad={4} gap={6} />
      <Eq x={1250} y={674} start={lt} tex={`${tE('4')} < 5`} size={64} />
      <Stage>
        <g opacity={F(f, dp, 8)}>
          <line x1={585} y1={170} x2={695} y2={250} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
          <line x1={695} y1={170} x2={585} y2={250} stroke={C.red} strokeWidth={14} strokeLinecap="round" />
        </g>
      </Stage>
    </>
  );
};

// =====================================================================================
const TILE = 40;
const PITCH = 46;
const GX = 80;
const GY = 520;
const NT = 100;
const cellXY = (i: number): [number, number] => [GX + (i % 20) * PITCH, GY + Math.floor(i / 20) * PITCH];
const col = (i: number) => i % 20;

export type Plan = { v: number; p0: number; p1: number; p2: number; rank: number; off: number };
const makePlan = (): Plan[] => {
  const rnd = mulberry32(2026);
  const vals: number[] = [...Array(50).fill(0), ...Array(25).fill(4), ...Array(25).fill(12)];
  for (let i = NT - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [vals[i], vals[j]] = [vals[j], vals[i]];
  }
  const order = Array.from({ length: NT }, (_, i) => i);
  for (let i = NT - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const t: Plan[] = vals.map((v, i) => ({ v, p0: i, p1: i, p2: i, rank: order[i], off: 0 }));
  // move 1: greys into the left half (cols 0-9); displaced non-greys go to the cells the greys leave
  const gR = t.filter((x) => x.v === 0 && col(x.p0) >= 10);
  const nL = t.filter((x) => x.v !== 0 && col(x.p0) < 10);
  gR.forEach((g, k) => {
    g.p1 = nL[k].p0;
    nL[k].p1 = g.p0;
  });
  t.forEach((x) => (x.p2 = x.p1));
  // move 2: fours into cols 10-14, twelves into cols 15-19 (swap the misplaced ones)
  const f12 = t.filter((x) => x.v === 12 && col(x.p1) < 15 && col(x.p1) >= 10);
  const f4 = t.filter((x) => x.v === 4 && col(x.p1) >= 15);
  f12.forEach((a, k) => {
    a.p2 = f4[k].p1;
    f4[k].p2 = a.p1;
  });
  t.forEach((x) => (x.off = x.v === 4 ? 24 : x.v === 12 ? 48 : 0));
  return t;
};
export const PLAN = makePlan();
export const TFILL = { 0: SP0, 4: SP4, 12: SP12 } as Record<number, string>;

// =====================================================================================
export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tFill = cw(scene, 0, '想象转一百次');
  const tM1 = cw(scene, 0, '大约一半');
  const tM2 = cw(scene, 1, '四分之一停在4');
  const D = 36;
  const tilesO = 1 - 0.85 * F(f, at(scene, 5, 0.0), 12);
  const lowO = 1 - F(f, at(scene, 5, 0.0), 10);
  const m1 = (x: Plan) => ease(f, tM1, D);
  const m2 = (x: Plan) => ease(f, tM2, D);
  const posOf = (x: Plan): [number, number, boolean] => {
    const a = cellXY(x.p0);
    const b = cellXY(x.p1);
    const c = cellXY(x.p2);
    const e1 = m1(x);
    const e2 = m2(x);
    const x1 = a[0] + (b[0] - a[0]) * e1;
    const y1 = a[1] + (b[1] - a[1]) * e1;
    const px = x1 + (c[0] + x.off - b[0]) * e2 - (x.p1 === x.p2 ? 0 : 0);
    const py = y1 + (c[1] - b[1]) * e2;
    // x2 for tiles: from (x1) toward (c + off): handled linearly
    const moving = (x.p0 !== x.p1 && e1 > 0 && e1 < 1) || ((x.p1 !== x.p2 || x.off !== 0) && e2 > 0 && e2 < 1);
    return [px, py, moving];
  };
  const tiles = PLAN.map((x, i) => {
    const [px, py, moving] = posOf(x);
    const s = ease(f, tFill + Math.floor(x.rank / 3), 6);
    return { x, i, px, py, moving, s };
  }).filter((t) => t.s > 0);
  const tile = (t: (typeof tiles)[number]) => (
    <g key={t.i} transform={`translate(${t.px + TILE / 2} ${t.py + TILE / 2}) scale(${t.s})`} opacity={tilesO}>
      <rect x={-TILE / 2} y={-TILE / 2} width={TILE} height={TILE} rx={7} fill={TFILL[t.x.v]} stroke={t.moving ? C.violet : SLATE_C} strokeWidth={t.moving ? 4 : 1.5} />
      <text x={0} y={1} textAnchor="middle" dominantBaseline="central" fontSize={t.x.v === 12 ? 21 : 24} fontWeight={900} fill={C.ink}>{t.x.v}</text>
    </g>
  );
  const g = (a: number) => F(f, a, 8);
  // right panel rows
  const early = 1 - F(f, at(scene, 4, 0.0), 10);
  const row = (y: number, toks: Tok[], out?: number, size = 60) => <TokRow x={1075} y={y} toks={toks} size={size} pad={4} gap={6} out={out} />;
  const aOut = at(scene, 4, 0.0);
  const bOut = at(scene, 5, 0.0);
  const cOut = at(scene, 7, 0.0);
  const t2a = cw(scene, 2, '50乘0');
  const t2b = cw(scene, 2, '25乘4');
  const t2c = cw(scene, 2, '25乘12');
  const strike = F(f, cw(scene, 6, '次数就约掉了'), 12);
  const glow = pulse(f, cw(scene, 6, '剩下的就是'), cw(scene, 6, '剩下的就是') + 40);
  void early;
  const N = (k: number) => ({ tex: tT('N'), strike: k });
  const rowW: Tok[] = [
    { tex: '\\text{奖金}\\approx', show: g(cw(scene, 6, '把奖金除以')) },
    { tex: `${tX('x_1')}${tT('N')}${tP('p_1')}+${tX('x_2')}${tT('N')}${tP('p_2')}+\\cdots`, show: g(cw(scene, 6, '把奖金除以')) },
  ];
  const rowD: Tok[] = [
    { tex: '(', show: g(cw(scene, 6, '总次数')) },
    { tex: tX('x_1'), show: g(cw(scene, 6, '总次数')) },
    { ...N(strike), show: g(cw(scene, 6, '总次数')) },
    { tex: tP('p_1'), show: g(cw(scene, 6, '总次数')) },
    { tex: '+', show: g(cw(scene, 6, '总次数')) },
    { tex: tX('x_2'), show: g(cw(scene, 6, '总次数')) },
    { ...N(strike), show: g(cw(scene, 6, '总次数')) },
    { tex: tP('p_2'), show: g(cw(scene, 6, '总次数')) },
    { tex: '+\\cdots)', show: g(cw(scene, 6, '总次数')) },
    { tex: '\\div', show: g(cw(scene, 6, '总次数')) },
    { ...N(strike), show: g(cw(scene, 6, '总次数')) },
  ];
  const rowR: Tok[] = [
    { tex: tX('x_1'), show: g(cw(scene, 6, '结果乘以概率')), hl: glow },
    { tex: tP('p_1'), show: g(cw(scene, 6, '结果乘以概率')), hl: glow },
    { tex: '+', show: g(cw(scene, 6, '结果乘以概率')), hl: glow },
    { tex: tX('x_2'), show: g(cw(scene, 6, '结果乘以概率')), hl: glow },
    { tex: tP('p_2'), show: g(cw(scene, 6, '结果乘以概率')), hl: glow },
    { tex: '+\\cdots', show: g(cw(scene, 6, '结果乘以概率')), hl: glow },
  ];
  const f1small: Tok[] = [...f1Toks(() => g(at(scene, 3, 0.55))), { tex: `= ${tE('4')}`, show: g(cw(scene, 3, '正是公式的答案')) }];
  const sparkO = F(f, tFill - 5, 10) * lowO;
  const chip = (cx: number, text: string, start: number) => (
    <div style={{ position: 'absolute', left: cx - 135, width: 270, top: 764, display: 'flex', justifyContent: 'center', opacity: F(f, start, 10) * lowO }}>
      <div style={{ background: C.violet, color: '#fff', borderRadius: 999, padding: '4px 22px', fontSize: 36, fontWeight: 900, whiteSpace: 'nowrap' }}>{text}</div>
    </div>
  );
  const sub = (cx: number, text: string, start: number) => (
    <div style={{ position: 'absolute', left: cx - 135, width: 270, top: 468, display: 'flex', justifyContent: 'center', fontSize: 36, fontWeight: 800, color: C.violet, opacity: F(f, start, 10) * lowO }}>{text}</div>
  );
  const tCh2 = cw(scene, 1, '各25次');
  return (
    <>
      <Stage>
        <Spinner cx={300} cy={300} r={140} />
        {tiles.filter((t) => !t.moving).map(tile)}
        {tiles.filter((t) => t.moving).map(tile)}
      </Stage>
      <div style={{ position: 'absolute', left: 520, top: 235, opacity: sparkO }}>
        <div style={{ background: C.blue, color: '#fff', borderRadius: 999, padding: '6px 34px', fontSize: 52, fontWeight: 900, display: 'inline-block' }}>转 100 次</div>
      </div>
      {sub(307, '≈ 100 的 ½', cw(scene, 0, '大约一半'))}
      {sub(676, '≈ 100 的 ¼', tM2)}
      {sub(946, '≈ 100 的 ¼', cw(scene, 1, '四分之一停在12'))}
      {chip(307, '≈ 50 × 0元', cw(scene, 0, '50次'))}
      {chip(676, '≈ 25 × 4元', tCh2)}
      {chip(946, '≈ 25 × 12元', tCh2)}
      {/* L3 */}
      {row(190, [{ tex: `50\\times 0 = `, show: g(t2a) }, { tex: tT('0'), show: g(cw(scene, 2, '是0')) }], aOut)}
      {row(290, [{ tex: `25\\times 4 = `, show: g(t2b) }, { tex: tT('100'), show: g(cw(scene, 2, '一百')) }], aOut)}
      {row(390, [{ tex: `25\\times 12 = `, show: g(t2c) }, { tex: tT('300'), show: g(cw(scene, 2, '三百')) }], aOut)}
      {/* L4 */}
      {row(490, [{ tex: `0 + 100 + 300 = `, show: g(at(scene, 3, 0.04)) }, { tex: tT('400'), show: g(cw(scene, 3, '四百元')) }], aOut)}
      {row(590, [{ tex: `400 \\div 100 = `, show: g(cw(scene, 3, '转了一百次')) }, { tex: tE('4'), show: g(cw(scene, 3, '每次4元')) }], aOut)}
      <TokRow x={1075} y={700} toks={f1small} size={48} pad={3} gap={1} out={aOut} />
      <Mk x={1810} y={640} ok start={cw(scene, 3, '正是公式的答案')} out={aOut} />
      {/* L5 */}
      {row(220, [{ tex: `\\text{花了 } 100\\times 5 = `, show: g(cw(scene, 4, '你要花')) }, { tex: tT('500'), show: g(cw(scene, 4, '五百元')) }], bOut)}
      {row(340, [{ tex: `\\text{赢回}\\approx `, show: g(cw(scene, 4, '大约赢回')) }, { tex: tT('400'), show: g(cw(scene, 4, '四百元')) }], bOut)}
      {row(460, [{ tex: tR(`\\text{每次大约亏 } 1 \\text{ 元}`), show: g(cw(scene, 4, '大约亏1元')) }], bOut)}
      {/* L6 */}
      {row(220, [{ tex: `\\text{转 }${tT('N')}\\text{ 次}`, show: g(cw(scene, 5, '转多少次都一样')) }], cOut)}
      {row(340, [{ tex: `\\text{结果 } ${tX('x')} \\text{ 出现}\\approx ${tT('N')}${tP('p')}\\text{ 次}`, show: g(cw(scene, 5, '每个结果出现的次数')) }], cOut, 46)}
      {/* L7 */}
      <TokRow x={1075} y={470} toks={rowW} size={44} pad={4} gap={4} out={cOut} />
      <TokRow x={1075} y={590} toks={rowD} size={48} pad={2} gap={2} out={cOut} />
      <TokRow x={1075} y={710} toks={rowR} size={60} pad={4} gap={4} out={cOut} />
      {/* L8 */}
      <div style={{ position: 'absolute', left: 985, top: 230, width: 880, height: 440, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, cOut, 12) }} />
      <Say x={1030} y={270} w={800} start={cOut} size={58} weight={900} color={C.ink} align="left">
        <span style={{ color: C.primary }}>期望值</span> =<br />长期的平均值
      </Say>
      <TokRow x={1010} y={490} toks={f1Toks(() => F(f, cOut + 10, 10))} size={56} pad={3} gap={0} />
      <Chime at={cw(scene, 3, '正是公式的答案')} />
    </>
  );
};

void [Tex, clamp, interpolate];
