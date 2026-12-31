import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop, range } from '../../lib/anim';
import { BrandMark } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { C } from '../../lib/theme';
import { Mark } from '../../lib/ui';
import { AMB, BLU, BRK, Eq, EqSplit, F, Mk, Say, Tag, VAL, wf, win } from './parts';
import { PairRow, PairsPill, type Seg, StepsCard, DivRow, Tex, chipH } from './kit';

// ---------------------------------------------------------------- intro
export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const tFifteen = W(1, 'fifteen');
  const tIdea = W(1, 'one idea');
  const jig = ease(f, tFifteen, 6) * (1 - ease(f, tFifteen + 34, 8));
  const arcs = range(7).map((k) => ease(f, tIdea + 3 * k, 10) * (1 - ease(f, tIdea + 40 + 2 * k, 12)));
  const outO = 1 - ease(f, L(2, 0), 10);
  const titleO = F(f, L(3, 0.0), 14);
  return (
    <>
      <div style={{ opacity: outO }}>
        <DivRow y={340} size={56} appear={2} jig={jig} arcs={arcs} hBase={50} hStep={20} />
        <Tag x={960} y={440} center start={tFifteen} color={BRK} size={56}>15 numbers</Tag>
        <Eq y={535} tex="\text{product}=2^x\times3^y" size={92} start={W(0, 'two to the x')} />
        <Eq y={655} tex="x+y=?" size={112} color={BRK} start={W(0, 'what is x')} />
      </div>
      <Say x={960} y={190} w={1200} align="center" start={L(2, 0)} out={L(3, 0)} size={110} color={C.ink} weight={900}>Hi!</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 380, display: 'flex', justifyContent: 'center', opacity: ease(f, L(2, 0.05), 12) * (1 - ease(f, L(3, 0), 10)), transform: `scale(${pop(f, L(2, 0.05))})` }}>
        <BrandMark size={150} />
      </div>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 250, textAlign: 'center', opacity: titleO, transform: `translateY(${(1 - titleO) * 30}px)` }}>
        <div style={{ fontSize: 190, fontWeight: 900, color: BRK, lineHeight: 1.1 }}>Pairing</div>
        <div style={{ fontSize: 84, fontWeight: 800, color: C.ink, marginTop: 30 }}>
          <span style={{ color: BRK }}>pair</span> → <span style={{ color: BLU }}>count</span> → <span style={{ color: VAL }}>multiply</span>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- signals
export const Signals: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const mk = [W(0, 'flip'), W(1, 'climbs'), W(2, 'divisors')];
  const TX = [
    { pre: '…the signs ', mark: 'flip back and forth', post: '…' },
    { pre: '…a list that ', mark: 'climbs by the same step', post: '…' },
    { pre: '…the product of ', mark: 'all the divisors', post: ' of 144…' },
  ];
  return (
    <>
      {TX.map((s, i) => {
        const st = L(i, 0);
        const p = ease(f, st, 14);
        const sn = ease(f, st + 26, 10);
        return (
          <div key={i} style={{ position: 'absolute', left: 90, top: 118 + i * 232, width: 1740, height: 215, opacity: p, transform: `translateY(${(1 - p) * 30}px)`, background: C.card, borderRadius: 28, boxShadow: '0 6px 22px rgba(30,40,80,0.1)' }}>
            <div style={{ position: 'absolute', left: 30, top: 58, width: 100, height: 100, borderRadius: '50%', background: BRK, color: '#fff', fontSize: 60, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
            <div style={{ position: 'absolute', left: 170, top: 18, fontSize: 58, fontWeight: 600, whiteSpace: 'nowrap' }}>
              {s.pre}
              <Mark on={mk[i]}>{s.mark}</Mark>
              {s.post}
            </div>
            <div style={{ position: 'absolute', left: 170, top: 118, opacity: sn, transform: `translateY(${(1 - sn) * 10}px)`, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 70 }}>
              {i === 0 && <Tex tex="1-2+3-4+\cdots" size={64} />}
              {i === 1 && (
                <>
                  <Tex tex="1+2+3+\cdots+100" size={64} />
                  <span style={{ opacity: ease(f, W(1, 'first plus last'), 10) }}><Tex tex="1+100=2+99" size={64} color={BRK} /></span>
                </>
              )}
              {i === 2 && (
                <>
                  <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
                    {['2', '72'].map((t, k) => (
                      <span key={t} style={{ display: 'contents' }}>
                        {k === 1 && <span style={{ fontSize: 56, fontWeight: 900, color: BRK }}>↔</span>}
                        <div style={{ background: '#fff', border: `5px solid ${BRK}`, borderRadius: 18, padding: '0 20px', fontSize: 56, lineHeight: '68px', fontWeight: 800 }}>{t}</div>
                      </span>
                    ))}
                  </div>
                  <span style={{ opacity: ease(f, W(2, 'multiply'), 10) }}><Tex tex="2\times72=144" size={64} color={BRK} /></span>
                </>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- steps
export const Steps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const starts = [W(0, 'step one'), W(0, 'step two'), W(1, 'step three'), W(1, 'step four')];
  const segs: Seg[] = [{ k: 'g', m: ['3', '−4'], v: '−1', br: W(0, 'group'), co: W(0, 'find') }];
  const lo: Seg[] = [{ k: 'one', t: '?', amber: W(1, 'left over') }];
  return (
    <>
      <StepsCard x={60} y={140} w={1090} size={56} starts={starts} title o={F(f, 0, 12)} />
      <PairRow y={200} size={64} cx={1530} segs={segs} o={ease(f, starts[0], 10)} />
      <PairsPill x={1388} y={420} n="?" o={ease(f, W(1, 'count'), 10)} />
      <PairRow y={560} size={64} cx={1530} segs={lo} o={ease(f, W(1, 'check'), 10)} />
    </>
  );
};

// ---------------------------------------------------------------- demo
export const Demo: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => at(scene, i, t);
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const r0 = L(0, 0.2);
  const b0 = W(1, 'pair');
  const c1 = W(2, 'negative', 0);
  const c2 = W(2, 'negative', 1);
  const c3 = W(2, 'every');
  const segs: Seg[] = [
    { k: 'g', m: ['1', '−2'], v: '−1', show: r0, br: b0, co: c1, pulse: W(1, 'signs') },
    { k: 'g', m: ['+3', '−4'], v: '−1', show: r0 + 6, br: b0 + 8, co: c2, pulse: W(1, 'signs') + 10 },
    { k: 'dots', show: r0 + 12 },
    { k: 'g', m: ['+39', '−40'], v: '−1', show: r0 + 18, br: b0 + 16, co: c3, pulse: W(1, 'signs') + 20, lbl: ['(39 − 40)', '(39 − 40) = −1'] },
  ];
  const tF = W(3, 'forty');
  const tT = W(3, 'twenty');
  const n = Math.round(20 * ease(f, tF, tT - tF));
  return (
    <>
      <PairRow y={240} size={64} segs={segs} />
      <Tag x={960} y={126} center start={W(1, 'signal')} color={BRK} size={48}>signal one</Tag>
      <PairsPill x={1400} y={140} n={n} o={ease(f, W(3, 'how'), 10)} />
      <EqSplit y={480} left="40\div2" right="=20\text{ pairs}" start={tF} start2={tT} size={88} />
      <EqSplit y={650} left="20\times(-1)" right="=-20" start={W(4, 'twenty')} start2={W(4, 'negative', 1)} size={112} />
    </>
  );
};

// ---------------------------------------------------------------- safe
const GX = (p: number) => 150 + (p % 5) * 330;
const GY = (p: number) => 160 + Math.floor(p / 5) * 125;
const TXT = (i: number) => (i === 0 ? '1' : i % 2 === 0 ? `+${i + 1}` : `−${i + 1}`); // chip i holds the number i+1
export const Safe: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const W = (i: number, p: string, n = 0) => wf(scene, i, p, n);
  const size = 48;
  const bw = 300;
  const slot = (s: number) => {
    const p = s >> 1;
    const m = s & 1;
    return { x: GX(p) + 22 + m * 130, y: GY(p) + 14 };
  };
  const tB = W(0, 'exactly');
  const tS = W(1, 'different');
  const sh = ease(f, tS, 36);
  const brO = 1 - ease(f, tS - 6, 8);
  return (
    <>
      {range(20).map((p) => {
        const a = ease(f, tB + p * 2, 8) * brO;
        return a > 0 ? <div key={p} style={{ position: 'absolute', left: GX(p), top: GY(p), width: bw, height: chipH(size) + 28, boxSizing: 'border-box', border: `6px solid ${BRK}`, borderRadius: 60, background: 'rgba(123,97,255,0.07)', opacity: a, transform: `scale(${0.9 + 0.1 * a})` }} /> : null;
      })}
      {range(40).map((i) => {
        const a = slot(i);
        const b = slot((i * 7 + 3) % 40);
        const x = a.x + (b.x - a.x) * sh;
        const y = a.y + (b.y - a.y) * sh;
        return (
          <div key={i} style={{ position: 'absolute', left: x, top: y, opacity: ease(f, 4 + (i >> 1), 8), background: '#fff', border: `5px solid ${C.line}`, borderRadius: size * 0.3, padding: `0 ${size * 0.2}px`, fontSize: size, lineHeight: `${size * 1.3}px`, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(30,40,80,0.08)', width: 120, boxSizing: 'border-box', textAlign: 'center' }}>{TXT(i)}</div>
        );
      })}
      <div style={{ position: 'absolute', left: 960, top: 690, transform: 'translateX(-50%)', opacity: ease(f, tS, 10), whiteSpace: 'nowrap' }}>
        <Tex tex="\text{total}=-20" size={92} color={BRK} />
      </div>
      <Mk x={1330} y={700} ok start={W(1, 'nothing')} size={76} />
    </>
  );
};

void [Mark, fadeUp, AMB, win];
