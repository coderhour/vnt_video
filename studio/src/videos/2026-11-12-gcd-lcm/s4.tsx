import { useCurrentFrame } from 'remotion';
import { ease, fadeUp } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Confetti } from '../../lib/ui';
import { AMB, BLU, Chime, Chips, Eq, GRN, Mk, Say, Tag, SRow, TICK, TokRow, VIO, mkT, pulse, tA, tB, tG, tL, tR, type ChipState, type Tok } from './parts';
import { Blinks, type BDot } from './s1';
import { Card, VGroup, VennBase, VennCards } from './venn';

const F = (f: number, a: number, d = 12) => ease(f, a, d);

// =====================================================================================
// Figure E3: the challenge
// =====================================================================================
const Q3: React.FC<{ scene: Scene }> = ({ scene }) => {
  const f = useCurrentFrame();
  const on = scene.id === 'ex3';
  return (
    <div style={{ position: 'absolute', left: 110, top: 170, width: 1330, background: C.card, borderRadius: 34, padding: '28px 44px', fontSize: 62, fontWeight: 600, lineHeight: 1.45, boxShadow: '0 8px 30px rgba(30,40,80,0.07)', ...fadeUp(f, 0) }}>
      <div style={{ opacity: on ? F(f, at(scene, 0, 0.3), 10) : 1 }}>Two positive whole numbers add up to <b>99</b>.</div>
      <div style={{ opacity: on ? F(f, at(scene, 1, 0.1), 10) : 1 }}>
        Their <span style={{ color: VIO, fontWeight: 900 }}>LCM</span> is 10 times their <span style={{ color: GRN, fontWeight: 900 }}>GCD</span>.
      </div>
      <div style={{ opacity: on ? F(f, at(scene, 1, 0.7), 10) : 1 }}>What is their product?</div>
    </div>
  );
};
const CH3 = ['490', '810', '891', '900', '990'];

export const Ex3: SceneComponent = ({ scene }) => {
  const T = mkT(scene, { 2: 0.43 });
  return (
    <>
      <Q3 scene={scene} />
      <Chips x={110} y={640} items={CH3.map((label, i): ChipState => ({ label, start: T(2, 0.2 + i * 0.16) }))} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Q3 scene={scene} />
    <Chips x={110} y={640} items={CH3.map((label): ChipState => ({ label, start: -20 }))} />
    <Countdown scene={scene} seconds={5} x={1660} y={540} tick={TICK} />
  </>
);

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene, { 4: 0.48, 5: 0.58 });
  const draw = F(f, T(0, 0.0), 24);
  const violet = F(f, T(2, 0.05), 26);
  const hit = T(6, 0.86);
  const glow = F(f, hit, 10) * (1 - F(f, hit + 60, 20));
  const p1Out = T(2, 0.0); // g = GCD row + pill leave
  const r4Out = T(5, 0.0);
  const allOut = T(6, 0.0);
  const underOut = F(f, T(5, 0.8), 8);
  const val = (t: number) => F(f, T(5, t), 10);
  const chip = (x: number, y: number, tex: string, start: number) => (
    <div style={{ position: 'absolute', left: x, top: y, background: C.card, borderRadius: 22, padding: '4px 30px', boxShadow: '0 4px 14px rgba(30,40,80,0.09)', opacity: F(f, start, 8) * (1 - F(f, r4Out, 8)), transform: `translateY(${(1 - F(f, start, 8)) * 14}px)` }}>
      <Tex tex={tex} size={56} />
    </div>
  );
  const rowLCM: Tok[] = [
    { tex: '\\text{LCM}', color: VIO, show: F(f, T(2, 0.32), 8) },
    { tex: '{}={}', show: F(f, T(2, 0.36), 8) },
    { tex: 'g', color: GRN, show: F(f, T(2, 0.42), 8) },
    { tex: 'x', color: BLU, show: F(f, T(2, 0.47), 8) },
    { tex: 'y', color: AMB, show: F(f, T(2, 0.52), 8) },
    { tex: '{}={}', show: F(f, T(2, 0.62), 8) },
    { tex: '10', show: F(f, T(2, 0.66), 8) },
    { tex: 'g', color: GRN, show: F(f, T(2, 0.7), 8) },
  ];
  const rowXY: Tok[] = [
    { tex: 'x', color: BLU, show: F(f, T(2, 0.82), 8) },
    { tex: 'y', color: AMB, show: F(f, T(2, 0.85), 8) },
    { tex: '{}={}', show: F(f, T(2, 0.9), 8) },
    { tex: '10', show: F(f, T(2, 0.94), 8) },
  ];
  const sumA: Tok[] = [
    { tex: `${tG('g')}${tA('x')} + ${tG('g')}${tB('y')} = ${tG('g')}(${tA('x')} + ${tB('y')})`, show: F(f, T(4, 0.1), 8) },
    { tex: '= 99', show: F(f, T(4, 0.4), 8) },
  ];
  const sumB: Tok[] = [
    { tex: '2 + 5 =', show: F(f, T(4, 0.55), 8) },
    { tex: '7', show: F(f, T(4, 0.74), 8) },
  ];
  const r5a: Tok[] = [
    { tex: '1 + 10 =', show: F(f, T(5, 0.06), 8) },
    { tex: '11', show: F(f, T(5, 0.2), 8) },
  ];
  const r5b: Tok[] = [
    { tex: '99 \\div 11 =', show: F(f, T(5, 0.3), 8) },
    { tex: tG('9'), show: F(f, T(5, 0.52), 8) },
  ];
  const r6p: Tok[] = [{ tex: '\\text{product} =', show: F(f, T(6, 0.2), 8) }];
  const r6a: Tok[] = [{ tex: `${tG('\\text{GCD}')} \\times ${tL('\\text{LCM}')}`, show: F(f, T(6, 0.32), 8) }];
  const r6b: Tok[] = [
    { tex: `= ${tG('9')} \\times ${tL('90')} =`, show: F(f, T(6, 0.62), 8) },
    { tex: `${C.green ? '' : ''}810`, show: F(f, hit, 8), color: C.green },
  ];
  const chipS = F(f, hit, 10);
  return (
    <>
      <Stage>
        <VennBase draw={draw} violet={violet} />
        <g>
          <Card x={730} y={470} t="g" kind="M" o={F(f, T(0, 0.4), 8)} fs={64} glow={glow} s={1 + 0.1 * glow} />
          <Card x={430} y={470} t="x" kind="L" o={F(f, T(0, 0.78), 8)} fs={64} glow={glow} s={1 + 0.1 * glow} />
          <Card x={1030} y={470} t="y" kind="R" o={F(f, T(0, 0.9), 8)} fs={64} glow={glow} s={1 + 0.1 * glow} />
        </g>
        {/* values under the regions */}
        <g opacity={1}>
          <text x={730} y={578} fontFamily={NUNITO} fontWeight={900} fontSize={38} fill={GRN} textAnchor="middle" dominantBaseline="central" opacity={val(0.64)}>g = 9</text>
          <text x={430} y={578} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={BLU} textAnchor="middle" dominantBaseline="central" opacity={val(0.7)}>x = 1</text>
          <text x={1030} y={578} fontFamily={NUNITO} fontWeight={900} fontSize={46} fill={AMB} textAnchor="middle" dominantBaseline="central" opacity={val(0.76)}>y = 10</text>
          <text x={560} y={778} fontFamily={NUNITO} fontWeight={900} fontSize={80} fill={BLU} textAnchor="middle" dominantBaseline="central" opacity={val(0.86)}>9</text>
          <text x={900} y={778} fontFamily={NUNITO} fontWeight={900} fontSize={80} fill={AMB} textAnchor="middle" dominantBaseline="central" opacity={val(0.96)}>90</text>
        </g>
      </Stage>
      {/* gx, gy under the circles until the numbers replace them */}
      <div style={{ opacity: 1 - underOut }}>
        <Eq x={512} y={745} start={T(1, 0.17)} tex={`${tG('g')}${tA('x')}`} size={70} />
        <Eq x={852} y={745} start={T(1, 0.33)} tex={`${tG('g')}${tB('y')}`} size={70} />
      </div>
      <Eq x={1240} y={170} start={T(0, 0.5)} out={p1Out} tex={`${tG('g')} = ${tG('\\text{GCD}')}`} size={64} />
      <Tag x={1240} y={265} start={T(1, 0.55)} out={p1Out} color={VIO} size={40}>x, y share no prime</Tag>
      <div style={{ opacity: 1 - F(f, allOut, 10) }}>
        <TokRow x={1215} y={170} toks={rowLCM} size={44} />
        <TokRow x={1215} y={260} toks={rowXY} size={44} />
        {chip(1240, 350, '1 \\times 10', T(3, 0.45))}
        {chip(1570, 350, '2 \\times 5', T(3, 0.75))}
      </div>
      <div style={{ opacity: (1 - F(f, r4Out, 8)) }}>
        <TokRow x={1225} y={450} toks={sumA} size={44} />
        <TokRow x={1240} y={540} toks={sumB} size={56} />
        <Eq x={1240} y={630} start={T(4, 0.82)} tex="99 \div 7" size={56} />
        <Mk x={1480} y={642} ok={false} start={T(4, 0.9)} />
        <Say x={1550} y={638} w={300} start={T(4, 0.92)} size={40} color={C.red} weight={800}>not whole</Say>
      </div>
      <div style={{ opacity: (1 - F(f, allOut, 8)) * F(f, r4Out + 4, 8) }}>
        <TokRow x={1240} y={350} toks={r5a} size={56} />
        <TokRow x={1240} y={440} toks={r5b} size={56} />
        <Mk x={1640} y={452} ok start={T(5, 0.56)} />
      </div>
      <div style={{ opacity: F(f, allOut + 4, 8) }}>
        <TokRow x={1240} y={200} toks={r6p} size={56} />
        <TokRow x={1240} y={285} toks={r6a} size={56} />
        <TokRow x={1240} y={375} toks={r6b} size={56} />
      </div>
      {chipS > 0 && (
        <div style={{ position: 'absolute', left: 1320, top: 500, transform: `scale(${chipS})`, transformOrigin: 'left center', background: C.green, color: '#fff', borderRadius: 44, padding: '4px 54px', fontSize: 120, fontWeight: 900, boxShadow: '0 16px 40px rgba(33,196,93,0.4)' }}>810</div>
      )}
      <Confetti x={1480} y={540} start={hit + 4} seed={31} />
      <Chime at={T(6, 0.97)} />
    </>
  );
};

export const Ex3Solve2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = (i: number, t: number) => at(scene, i, t);
  const chips: [string, string][] = [['A', '490'], ['B', '810'], ['C', '891'], ['D', '900'], ['E', '990']];
  const strike: (number | undefined)[] = [T(1, 0.97), undefined, T(0, 0.76), T(0, 0.85), T(0, 0.94)];
  return (
    <>
      {chips.map(([l, v], i) => {
        const st = strike[i] === undefined ? 0 : F(f, strike[i] as number, 8);
        const good = i === 1;
        const bg = good ? C.green : st > 0 ? C.red : C.card;
        const fg = good || st > 0 ? '#fff' : C.ink;
        return (
          <div key={l}>
            <div style={{ position: 'absolute', left: 110 + i * 250, top: 128, width: 220, height: 90, borderRadius: 22, background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)' }}>
              <span style={{ opacity: 0.6, fontSize: 38, marginRight: 14 }}>{l}</span>
              {v}
            </div>
            {i >= 2 && (
              <div style={{ position: 'absolute', left: 110 + i * 250, top: 226, width: 220, textAlign: 'center', fontSize: 32, fontWeight: 800, color: C.red, lineHeight: 1.15, opacity: st }}>
                not 10 ×<br />a square
              </div>
            )}
          </div>
        );
      })}
      <SRow x={110} y={350} size={64} parts={[[`\\text{product} =`, T(0, 0.12)], [`${tG('g')} \\times 10${tG('g')}`, T(0, 0.3)], [`= 10${tG('g')}^2`, T(0, 0.52)]]} />
      <Tag x={1000} y={365} start={T(0, 0.62)} color={VIO} size={60}>10 × a square</Tag>
      <SRow x={110} y={480} size={64} parts={[['490 =', T(1, 0.08)], ['10 \\times 7^2', T(1, 0.26)]]} />
      <Eq x={110} y={575} start={T(1, 0.52)} tex={`${tG('g')} = 7`} size={64} />
      <Eq x={110} y={670} start={T(1, 0.74)} tex={`99 \\div 7`} size={64} />
      <Mk x={420} y={688} ok={false} start={T(1, 0.86)} />
      <Say x={490} y={682} w={400} start={T(1, 0.88)} size={42} color={C.red} weight={800}>not whole</Say>
    </>
  );
};

// =====================================================================================
export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene, { 2: 0.24, 3: 0.2 });
  const s1 = 1 - F(f, T(2, 0.0), 12);
  const s2 = F(f, T(2, 0.04), 12) * (1 - F(f, T(3, 0.0), 12));
  const s3 = F(f, T(3, 0.0), 8);
  const dots: BDot[] = [
    ...[0, 12, 24, 36, 48, 60, 72].map((t, i): BDot => ({ row: 'A', t, at: T(0, 0.12 + i * 0.03) })),
    ...[0, 18, 36, 54, 72].map((t, i): BDot => ({ row: 'B', t, at: T(0, 0.18 + i * 0.03) })),
  ];
  const rowsCards = (y: number, label: string, col: string, cards: [string, 'L' | 'M' | 'R'][]) => (
    <g>
      <text x={1130} y={y} fontFamily={NUNITO} fontWeight={900} fontSize={64} fill={col} dominantBaseline="central">{label}</text>
      {cards.map(([t, k], i) => <Card key={i} x={1380 + i * 108} y={y} t={t} kind={k} o={F(f, T(0, 0.7 + i * 0.04), 8)} glow={k === 'M' ? 0.9 : 0} />)}
    </g>
  );
  const chipsT = [F(f, T(3, 0.02), 8), F(f, T(3, 0.08), 8), F(f, T(3, 0.14), 8)];
  return (
    <>
      <div style={{ opacity: s1 }}>
        <Stage>
          <Blinks dots={dots} x0={130} pxs={12} yA={270} yB={430} r={18} lblSize={44} labelO={F(f, T(0, 0.05), 10)} />
          {rowsCards(270, '12 =', BLU, [['2', 'L'], ['2', 'M'], ['3', 'M']])}
          {rowsCards(430, '18 =', AMB, [['2', 'M'], ['3', 'M'], ['3', 'R']])}
        </Stage>
        <Eq x={130} y={560} start={T(0, 0.52)} tex={tR('12 \\times 18 = 216')} size={100} />
        <Mk x={890} y={595} ok={false} start={T(0, 0.65)} />
        <Tag x={1130} y={520} start={T(0, 0.86)} color={GRN} size={44}>shared cards: used twice</Tag>
        <Tag x={130} y={730} start={T(1, 0.5)} color={VIO} size={48}>LCM = product only if no shared prime</Tag>
      </div>
      <div style={{ opacity: s2 }}>
        <Stage>
          <VGroup cx={470} cy={500} s={0.78}>
            <VennBase labels={['40', '36']} />
            <VennCards l={['2', '5']} m={['2', '2']} r={['3', '3']} />
          </VGroup>
        </Stage>
        <Eq x={980} y={250} start={T(2, 0.45)} tex={tR('\\text{GCD} \\ne 2^3')} size={84} />
        <Eq x={980} y={390} start={T(2, 0.78)} tex={tR("8 \\text{ doesn't divide } 36")} size={66} />
        <Mk x={1780} y={405} ok={false} start={T(2, 0.9)} />
        <Tag x={980} y={560} start={T(2, 0.93)} color={GRN} size={46}>GCD: smaller powers</Tag>
        <Tag x={980} y={650} start={T(2, 0.95)} color={VIO} size={46}>LCM: bigger powers</Tag>
      </div>
      <div style={{ opacity: s3 }}>
        {[2, 3, 4].map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: 130 + i * 150, top: 170, width: 120, height: 120, borderRadius: 26, background: C.card, border: `5px solid ${C.muted}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, opacity: chipsT[i], transform: `scale(${0.7 + 0.3 * chipsT[i]})` }}>{n}</div>
        ))}
        <Eq x={130} y={330} start={T(3, 0.6)} tex={`${tG('\\text{GCD} = 1')}`} size={84} />
        <Eq x={130} y={440} start={T(3, 0.76)} tex={`${tL('\\text{LCM} = 12')}`} size={84} />
        <TokRow x={130} y={550} toks={[{ tex: '1 \\times 12 =', show: F(f, T(3, 0.86), 8) }, { tex: '12', show: F(f, T(3, 0.95), 8) }]} size={84} />
        <TokRow x={130} y={690} toks={[{ tex: tR('2 \\times 3 \\times 4 ='), show: F(f, T(4, 0.1), 8) }, { tex: tR('24'), show: F(f, T(4, 0.55), 8) }, { tex: tR('\\ne 12'), show: F(f, T(4, 0.64), 8) }]} size={84} />
        <Mk x={1060} y={712} ok={false} start={T(4, 0.7)} />
        <Tag x={1180} y={705} start={T(4, 0.78)} color={VIO} size={52}>two numbers only</Tag>
      </div>
    </>
  );
};

// =====================================================================================
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const T = mkT(scene, { 1: 0.52 });
  const g = (t: number) => F(f, T(1, t), 10);
  const toks: Tok[] = [
    { tex: '\\text{GCD}', color: GRN, show: g(0.56) },
    { tex: '\\times', show: g(0.62) },
    { tex: '\\text{LCM}', color: VIO, show: g(0.68) },
    { tex: '=', show: g(0.78) },
    { tex: 'a', color: BLU, show: g(0.84) },
    { tex: '\\times', show: g(0.9) },
    { tex: 'b', color: AMB, show: g(0.94) },
  ];
  const violet = F(f, T(1, 0.28), 24);
  const gl = F(f, T(1, 0.05), 10) * (1 - F(f, T(1, 0.26), 10));
  const cards: [string, string][] = [
    ['Tiles: GCD', GRN],
    ['Mystery number: test g', BLU],
    ['Sum 99: g(x + y)', VIO],
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1800, height: 710, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <Stage>
        <VGroup cx={470} cy={430} s={0.7} o={F(f, T(0, 0.3), 14)}>
          <VennBase labels={['12', '18']} violet={violet} />
          <VennCards l={['2']} m={['2', '3']} r={['3']} glowM={gl} />
        </VGroup>
      </Stage>
      <TokRow x={800} y={190} toks={toks} size={84} />
      <Say x={800} y={340} w={1000} start={T(1, 0.1)} size={50} color={GRN}>GCD: shared primes, smaller powers</Say>
      <Say x={800} y={425} w={1000} start={T(1, 0.3)} size={50} color={VIO}>LCM: every prime, bigger powers</Say>
      <Eq x={800} y={520} start={T(1, 0.82)} tex={`${tG('6')} \\times ${tL('36')} = ${tA('12')} \\times ${tB('18')}`} size={72} />
      {cards.map(([t, c], i) => (
        <Tag key={t} x={[110, 600, 1300][i]} y={712} start={T(2, 0.0) + i * 6} color={c} size={42}>
          {t}
        </Tag>
      ))}
      <SignOff start={T(2, 0.6)} text="Keep breaking numbers into primes!" />
    </>
  );
};

void [pulse, Chime, Chips];
