import { useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Chime, Eq, F, Say, SLATE_C, TokRow, cw, pulse, tE, tP, tT, tX, type Tok } from './parts';

const COLX = [215, 455, 695]; // centres of 1st, 2nd, total
const ROWS = [
  [1, 2, 3],
  [1, 3, 4],
  [2, 1, 3],
  [2, 3, 5],
  [3, 1, 4],
  [3, 2, 5],
];
const RY = (k: number) => 246 + k * 62;

const Card: React.FC<{ x: number; y: number; n: number | string; o?: number; ghost?: boolean }> = ({ x, y, n, o = 1, ghost }) =>
  o <= 0 ? null : (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 110,
        height: 150,
        borderRadius: 16,
        background: ghost ? 'transparent' : C.card,
        border: `4px ${ghost ? 'dashed' : 'solid'} ${ghost ? '#b8c0cc' : SLATE_C}`,
        boxShadow: ghost ? 'none' : '0 6px 18px rgba(30,40,80,0.10)',
        fontSize: 64,
        fontWeight: 900,
        color: C.ink,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: o,
        boxSizing: 'border-box',
      }}
    >
      {ghost ? '' : n}
    </div>
  );

// =====================================================================================
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number) => F(f, a, 8);
  // L1: F2
  const a1 = cw(scene, 0, 'The expected value of a sum');
  const a2 = cw(scene, 0, 'is the sum');
  const a3 = cw(scene, 0, 'of the expected values');
  const f2Glow = pulse(f, cw(scene, 5, 'It still works'), cw(scene, 5, 'It still works') + 45);
  const sw = F(f, at(scene, 4, 0.0), 10);
  const f2: Tok[] = [
    { tex: `${tE('E')}[X+Y]`, show: g(a1) * (1 - sw), hl: f2Glow },
    { tex: '=', show: g(a2) * (1 - sw) },
    { tex: `${tE('E')}[X]`, show: g(a2) * (1 - sw) },
    { tex: '+', show: g(a3) * (1 - sw) },
    { tex: `${tE('E')}[Y]`, show: g(a3) * (1 - sw) },
  ];
  const f2b: Tok[] = [
    { tex: `${tE('E')}[\\text{1st}+\\text{2nd}]`, show: sw, hl: f2Glow },
    { tex: '=', show: sw },
    { tex: `${tE('E')}[\\text{1st}]`, show: sw },
    { tex: '+', show: sw },
    { tex: `${tE('E')}[\\text{2nd}]`, show: sw },
  ];
  // L2: deck
  const mv1 = cw(scene, 1, 'Draw two cards');
  const mv2 = cw(scene, 1, 'without putting');
  const deckOut = 1 - F(f, at(scene, 2, 0.0), 10);
  const p1 = ease(f, mv1, 30);
  const p2 = ease(f, mv2, 30);
  const S1: [number, number] = [140, 450];
  const S2: [number, number] = [300, 450];
  const lerp = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const c2 = lerp([280, 200], S1, p1);
  const c3 = lerp([420, 200], S2, p2);
  // L3: table
  const tr = cw(scene, 2, 'all six orders');
  const plus = cw(scene, 2, 'the first card plus');
  const hdr = g(at(scene, 2, 0.0)) * 1;
  const dep = cw(scene, 5, 'And the second card');
  const plusO = (k: number) => g(plus + k * 8) * (1 - g(dep + k * 6));
  const neqO = (k: number) => g(dep + k * 6);
  const totP = (k: number) => pulse(f, plus + k * 8, plus + k * 8 + 16);
  // L4: sums
  const s1 = cw(scene, 3, 'twelve plus');
  const s2 = cw(scene, 3, 'plus twelve', true) - 8;
  const s3 = cw(scene, 3, 'twenty-four');
  const avgv = [cw(scene, 4, 'average two', true), cw(scene, 4, 'average two', true, 1), cw(scene, 4, 'average four', true)];
  return (
    <>
      {/* F2 */}
      <div style={{ position: 'absolute', left: 1000, top: 210, width: 860, height: 118, background: C.card, borderRadius: 30, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: g(a1), outline: f2Glow > 0 ? `${6 * f2Glow}px solid ${C.primary}` : undefined }} />
      <TokRow x={1020} y={226} toks={f2} size={64} pad={4} gap={6} />
      <TokRow x={1020} y={226} toks={f2b} size={50} pad={3} gap={4} />
      <Say x={1020} y={340} w={840} start={a1} size={40} weight={700} color={C.muted}>linearity: no independence needed</Say>
      {/* deck */}
      <div style={{ opacity: deckOut }}>
        <Card x={140} y={200} n={1} />
        <Card x={280} y={200} n={2} o={1 - p1} />
        <Card x={280} y={200} n="" ghost o={p1} />
        <Card x={420} y={200} n={3} o={1 - p2} />
        <Card x={420} y={200} n="" ghost o={p2} />
        <Card x={c2[0]} y={c2[1]} n={2} o={p1 > 0 ? 1 : 0} />
        <Card x={c3[0]} y={c3[1]} n={3} o={p2 > 0 ? 1 : 0} />
        <Say x={140} y={410} w={140} start={mv1} size={38} weight={800} color={C.muted}>1st</Say>
        <Say x={300} y={410} w={140} start={mv1} size={38} weight={800} color={C.muted}>2nd</Say>
        <Say x={140} y={620} w={640} start={mv2 + 25} size={46} weight={900} color={C.violet}>no putting back</Say>
      </div>
      {/* table */}
      {['1st', '2nd', 'total'].map((h, i) => (
        <div key={h} style={{ position: 'absolute', left: COLX[i] - 80, width: 160, top: 184, textAlign: 'center', fontSize: 48, fontWeight: 900, color: i === 2 ? C.blue : C.muted, opacity: hdr * g(tr - 10) }}>{h}</div>
      ))}
      {ROWS.map((r, k) => {
        const o = g(tr + k * 10);
        return (
          <div key={k} style={{ position: 'absolute', left: 0, top: RY(k), width: 900, height: 62, opacity: o, transform: `translateY(${(1 - o) * 14}px)` }}>
            {[0, 1].map((i) => (
              <div key={i} style={{ position: 'absolute', left: COLX[i] - 60, width: 120, height: 56, borderRadius: 12, background: C.card, border: `3px solid ${C.line}`, textAlign: 'center', lineHeight: '50px', fontSize: 48, fontWeight: 900 }}>{r[i]}</div>
            ))}
            <div style={{ position: 'absolute', left: COLX[2] - 60, width: 120, height: 56, borderRadius: 12, background: `rgba(60,131,246,${0.1 + 0.3 * totP(k)})`, border: `3px solid ${C.blue}`, textAlign: 'center', lineHeight: '50px', fontSize: 48, fontWeight: 900, color: C.blue }}>{r[2]}</div>
            <div style={{ position: 'absolute', left: 316, width: 60, textAlign: 'center', lineHeight: '56px', fontSize: 44, fontWeight: 900, color: C.blue, opacity: plusO(k) }}>+</div>
            <div style={{ position: 'absolute', left: 316, width: 60, textAlign: 'center', lineHeight: '56px', fontSize: 44, fontWeight: 900, color: C.violet, opacity: neqO(k) }}>≠</div>
          </div>
        );
      })}
      {/* sums row */}
      <div style={{ position: 'absolute', left: 150, top: 636, width: 640, height: 5, background: C.ink, borderRadius: 3, opacity: g(s1 - 6) }} />
      {[
        [s1, '12', C.blue, 0],
        [s2, '12', C.blue, 1],
        [s3, '24', C.blue, 2],
      ].map(([t, v, c, i]) => (
        <div key={String(i)} style={{ position: 'absolute', left: COLX[i as number] - 70, width: 140, top: 650, textAlign: 'center', fontSize: 60, fontWeight: 900, color: c as string, opacity: g(t as number) }}>{v}</div>
      ))}
      <Eq x={1000} y={450} start={s3} tex={`${tT('24')} = ${tT('12')} + ${tT('12')}`} size={72} />
      {/* averages row */}
      <div style={{ position: 'absolute', left: 800, top: 706, opacity: g(cw(scene, 4, 'Divide by six')), background: C.violet, color: '#fff', borderRadius: 999, padding: '2px 26px', fontSize: 46, fontWeight: 900 }}>÷ 6</div>
      {[
        [avgv[0], '2', 0],
        [avgv[1], '2', 1],
        [avgv[2], '4', 2],
      ].map(([t, v, i]) => (
        <div key={String(i)} style={{ position: 'absolute', left: COLX[i as number] - 70, width: 140, top: 722, textAlign: 'center', fontSize: 60, fontWeight: 900, color: C.primary, opacity: g(t as number) }}>{v}</div>
      ))}
      <Eq x={1000} y={560} start={avgv[2]} tex={`${tE('4')} = ${tE('2')} + ${tE('2')}`} size={72} />
      <Say x={1000} y={672} w={860} start={dep} size={46} weight={800} color={C.violet}>2nd depends on 1st:<br />never the same card</Say>
    </>
  );
};

// =====================================================================================
export const Proof3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (a: number) => F(f, a, 8);
  const ev = [cw(scene, 0, 'one if it happens'), cw(scene, 0, 'zero if not'), cw(scene, 0, 'one if it happens', true)];
  const score = [1, 0, 1];
  const cx = [360, 720, 1080];
  const when = [ev[0], ev[1], ev[2]];
  const tCount = cw(scene, 2, 'Add the scores');
  const tExp = cw(scene, 2, 'So the expected count');
  const zeroT = cw(scene, 1, 'plus zero');
  const rowFade = 1 - g(tCount);
  
  const tF3 = cw(scene, 2, 'the sum of the chances');
  const bp = pop(f, tF3);
  const glow = pulse(f, tF3, tF3 + 50);
  const e1: Tok[] = [
    { tex: `${tE('E')}[\\text{score}]=`, show: g(at(scene, 1, 0.02)) },
    { tex: `1\\cdot ${tP('p')}`, show: g(cw(scene, 1, 'one times its chance')) },
    { tex: '+', show: g(zeroT) },
    { tex: `0\\cdot(1-${tP('p')})`, show: g(zeroT), strike: g(zeroT + 30) },
  ];
  const e2: Tok[] = [
    { tex: `${tE('E')}[\\text{score}]=`, show: 1 },
    { tex: `1\\cdot ${tP('p')}`, show: 1 },
    { tex: `=${tP('p')}`, show: g(cw(scene, 1, 'just its chance')) },
  ];
  const rowIn = g(at(scene, 1, 0.0)) * (1 - g(tCount));
  void rowIn;
  const c1: Tok[] = [
    { tex: `\\text{count}=`, show: g(tCount) },
    { tex: `${tT('\\text{score}_A')}+${tT('\\text{score}_B')}+${tT('\\text{score}_C')}`, show: g(tCount + 6) },
  ];
  const c2: Tok[] = [{ tex: `= ${tT('1')}+${tT('0')}+${tT('1')} = 2`, show: g(cw(scene, 2, 'you get the count')) }];
  const c3: Tok[] = [
    { tex: `${tE('E')}[\\text{count}]=${tE('E')}[\\text{score}_A]+${tE('E')}[\\text{score}_B]+${tE('E')}[\\text{score}_C]=${tP('p_A+p_B+p_C')}`, show: g(tExp) },
  ];
  return (
    <>
      {cx.map((x, i) => (
        <div key={i}>
          <div style={{ position: 'absolute', left: x - 90, top: 200, width: 180, height: 100, borderRadius: 28, background: SLATE_C, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: g(at(scene, 0, 0.05 + i * 0.04)) }}>{'ABC'[i]}</div>
          <div style={{ position: 'absolute', left: x - 70, top: 350, width: 140, height: 110, borderRadius: 20, background: 'rgba(60,131,246,0.12)', border: `5px solid ${C.blue}`, color: C.blue, fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: g(when[i]), transform: `scale(${0.7 + 0.3 * g(when[i])})` }}>{score[i]}</div>
          <div style={{ position: 'absolute', left: x - 140, width: 280, top: 308, textAlign: 'center', fontSize: 36, fontWeight: 800, color: C.muted, opacity: g(when[i]) }}>{score[i] ? 'happens' : "doesn't"}</div>
        </div>
      ))}
      <div style={{ opacity: rowFade }}>
        <TokRow x={250} y={540} toks={e1} size={72} pad={4} gap={4} out={zeroT + 46} />
        <div style={{ opacity: g(zeroT + 46) }}>
          <TokRow x={250} y={540} toks={e2} size={72} pad={4} gap={4} />
        </div>
      </div>
      <TokRow x={250} y={478} toks={c1} size={60} pad={4} gap={4} />
      <TokRow x={250} y={575} toks={c2} size={60} pad={4} gap={4} out={tExp} />
      <TokRow x={200} y={575} toks={c3} size={50} pad={3} gap={4} />
      {bp > 0 && (
        <div style={{ position: 'absolute', left: 250, top: 675, width: 1420, display: 'flex', justifyContent: 'center', transform: `scale(${bp})`, opacity: Math.min(1, bp * 2) }}>
          <div style={{ background: C.card, borderRadius: 36, padding: '6px 44px', boxShadow: `0 12px 40px rgba(30,40,80,0.14), 0 0 0 ${8 * glow}px ${C.violet}55`, border: `5px solid ${C.violet}` }}>
            <Tex80 />
          </div>
        </div>
      )}
      <Say x={960} y={795} w={1420} start={tF3 + 8} size={40} weight={800} color={C.muted} align="center">sum of the chances</Say>
      <Chime at={at(scene, 2, 0.93)} />
    </>
  );
};

import { Tex } from '../../lib/Tex';
const Tex80: React.FC = () => <Tex tex={`${tE('E')}[\\text{count}]=${tP('p_1+p_2+\\cdots+p_n')}`} size={64} />;
void [Eq, tX];
