import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import type { SceneComponent } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { C } from '../../lib/theme';
import { BAD, Chime, Choices, FRIEND, INF, NumLine, OVER, PC, QC, RC, Pill, Row, Say, Snap, STEPS, Tex, TICK, UNDER, ls, wf, tile } from './kit';

const X3 = (v: number) => 220 + ((Math.log10(v) + 4) / 4) * 1480;
const XS3 = [0.0001, 0.01, 0.08, 0.5, 1].map(X3);
const CH3 = ['0.0001', '0.01', '0.08', '0.5', '1'];
const TRAIN = '\\dfrac{1}{2}\\times\\dfrac{3}{4}\\times\\cdots\\times\\dfrac{99}{100}';
const LO0 = 190;
const HI_FULL = 1730;
const HI_CUT = X3(3 / 8); // known so far: P < 3/8
const HI_10 = X3(0.1);
const LO_07 = X3(0.07);
const lerp = (f: number, a: number, from: number, to: number, d = 22) => from + (to - from) * ease(f, a, d);

// ---------------------------------------------------------------- ex3
export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = ease(f, 0, 12);
  return (
    <>
      <Say x={960} y={140} start={0} size={56}>Which is closest to…</Say>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 225, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
        <Tex tex={TRAIN} size={92} />
      </div>
      <Choices y={500} items={CH3.map((t) => ({ t, start: 8 }))} />
      <NumLine xs={XS3} y={700} x0={190} x1={1730} lo={LO0} hi={HI_FULL} o={ease(f, wf(scene, 0, 'one half'), 14)} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Say x={120} y={150} center={false} start={0} size={56}>Which is closest to…</Say>
    <div style={{ position: 'absolute', left: 120, top: 270 }}><Tex tex={TRAIN} size={84} /></div>
    <Choices y={720} items={CH3.map((t) => ({ t, start: 0 }))} />
    <Countdown scene={scene} seconds={5} x={1560} y={400} tick={TICK} />
  </>
);

// ---------------------------------------------------------------- ex3-cut
export const Ex3Cut: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const callIt = wf(scene, 1, 'call it p', 2);
  return (
    <>
      <Row x={960} y={140} center size={76} parts={[['\\textcolor{#7b61ff}{P=}', callIt], [TRAIN, 0]]} />
      <Row x={960} y={375} center size={84} parts={[['\\dfrac{1}{2}\\times\\dfrac{3}{4}', wf(scene, 0, 'one half')], ['=\\dfrac{3}{8}', wf(scene, 0, 'three eighths')]]} />
      <Say x={960} y={600} start={wf(scene, 0, 'every other fraction')} size={56}>every other fraction shrinks it more</Say>
      <Choices
        y={705}
        items={CH3.map((t, i) => ({ t, start: 0, red: i === 4 ? wf(scene, 1, 'cross out one', 2) : i === 3 ? wf(scene, 1, 'zero point five') : undefined }))}
      />
      {void f}
    </>
  );
};

// ---------------------------------------------------------------- tile rows (ex3-upper / ex3-lower)
const COLX = [400, 700, 1000, 1230, 1500];
type Tl = [string, string] | null; // null = dots
const RowTiles: React.FC<{ y: number; tiles: Tl[]; color: string; label: string; starts: number[]; dy?: number; o?: number; labelAt?: number }> = ({ y, tiles, color, label, starts, dy = 0, o = 1, labelAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ opacity: o, transform: `translateY(${dy}px)` }}>
      <div style={{ position: 'absolute', left: 130, top: y + 36, fontSize: 96, fontWeight: 900, color, opacity: ease(f, labelAt, 10) }}>{label}</div>
      {tiles.map((t, k) => {
        const p = ease(f, starts[k], 10);
        return t ? (
          <div key={k} style={{ position: 'absolute', left: COLX[k], top: y + (1 - p) * 16, transform: 'translateX(-50%)', opacity: p }}>
            <Tex tex={`\\dfrac{${t[0]}}{${t[1]}}`} size={72} color={color} />
          </div>
        ) : (
          <div key={k} style={{ position: 'absolute', left: COLX[k], top: y + 40, transform: 'translateX(-50%)', opacity: p }}>
            <Tex tex="\cdots" size={80} color={color} />
          </div>
        );
      })}
    </div>
  );
};
const Sign: React.FC<{ y: number; k: number; at: number; ch: string; o: number }> = ({ y, k, at, ch, o }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 8) * o;
  return <div style={{ position: 'absolute', left: COLX[k], top: y, transform: `translateX(-50%) ${ch === '=' ? '' : 'rotate(90deg)'}`, opacity: p, fontSize: 64, fontWeight: 900, color: C.muted, lineHeight: 1 }}>{ch}</div>;
};

/** the zipped product row, with domino cancels: pairs [i, j] strike tile i's denominator and tile j's numerator at frame c; -1 = the partner is hidden in the dots */
type Tk = [number | string, number | string, string] | null;
const Zipped: React.FC<{ y: number; toks: Tk[]; pairs: [number, number, number][]; o: number; size?: number }> = ({ y, toks, pairs, o, size = 68 }) => {
  const f = useCurrentFrame();
  if (o <= 0) return null;
  const R = (s: string | number) => `\\textcolor{${BAD}}{\\cancel{${s}}}`;
  const tex = toks
    .map((t, i) => {
      if (!t) return '\\cdots';
      const dd = pairs.some(([a, , c]) => a === i && f >= c);
      const nn = pairs.some(([, b, c]) => b === i && f >= c);
      return tile(nn ? R(t[0]) : t[0], dd ? R(t[1]) : t[1], t[2]);
    })
    .join('\\times');
  return <div style={{ position: 'absolute', left: 0, width: 1920, top: y, textAlign: 'center', opacity: o, whiteSpace: 'nowrap' }}><Tex tex={tex} size={size} /></div>;
};

// ---------------------------------------------------------------- ex3-upper
export const Ex3Upper: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => ls(scene, i, t);
  const qs = wf(scene, 0, 'two thirds');
  const qt = [qs, wf(scene, 0, 'four fifths'), wf(scene, 0, 'four fifths', 0, 8), wf(scene, 0, 'four fifths', 0, 14), wf(scene, 0, 'four fifths', 0, 20)];
  const zipAt = L(2, 0.02);
  const zip = ease(f, zipAt, 14);
  const rowsO = 1 - zip;
  const c0 = wf(scene, 3, 'cancels');
  const pairs: [number, number, number][] = [[0, 1, c0], [1, 2, c0 + 14], [2, 3, c0 + 24], [3, 4, c0 + 32], [4, -1, c0 + 37], [-1, 6, c0 + 37], [6, 7, c0 + 42]];
  const toks: Tk[] = [[1, 2, PC], [2, 3, QC], [3, 4, PC], [4, 5, QC], [5, 6, PC], null, [99, 100, PC], [100, 101, QC]];
  const hi = lerp(f, wf(scene, 4, 'one tenth'), HI_CUT, HI_10);
  return (
    <>
      <RowTiles y={130} tiles={[['1', '2'], ['3', '4'], ['5', '6'], null, ['99', '100']]} color={PC} label="P" starts={[0, 0, 0, 0, 0]} dy={zip * 70} o={rowsO} />
      <RowTiles y={395} tiles={[['2', '3'], ['4', '5'], ['6', '7'], null, ['100', '101']]} color={QC} label="Q" starts={qt} dy={-zip * 70} o={rowsO} labelAt={wf(scene, 1, 'make q', 2)} />
      {[0, 1, 2, 4].map((k) => <Sign key={k} y={320} k={k} at={qt[k] + 4} ch="<" o={rowsO} />)}
      <Say x={960} y={582} start={wf(scene, 1, 'multiply')} end={zipAt} size={64}><Tex tex="P\times Q" size={64} /></Say>
      <Zipped y={135} toks={toks} pairs={pairs} o={zip} />
      <Row x={960} y={335} center size={64} parts={[['P\\times P<', wf(scene, 4, 'p squared')], ['P\\times Q=', L(2, 0.3)], ['\\dfrac{1}{101}', wf(scene, 3, 'one over one hundred one')], ['<\\dfrac{1}{100}', wf(scene, 4, 'under')]]} />
      <Row x={960} y={515} center size={64} parts={[['\\Rightarrow\\ P<\\dfrac{1}{10}', wf(scene, 4, 'one tenth')]]} lastColor={C.green} />
      <NumLine xs={XS3} y={745} x0={190} x1={1730} lo={LO0} hi={hi} />
    </>
  );
};

// ---------------------------------------------------------------- ex3-lower
export const Ex3Lower: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => ls(scene, i, t);
  const r0 = wf(scene, 0, 'one half');
  const r1 = wf(scene, 0, 'two thirds');
  const rt = [r0, r1, r1 + 8, r1 + 14, r1 + 20];
  const zipAt = L(1, 0.02);
  const zip = ease(f, zipAt, 14);
  const rowsO = 1 - zip;
  const c0 = wf(scene, 1, 'p times r');
  const pairs: [number, number, number][] = [[1, 2, c0], [2, 3, c0 + 12], [3, 4, c0 + 22], [4, -1, c0 + 28], [-1, 6, c0 + 28], [6, 7, c0 + 34]];
  const toks: Tk[] = [[1, 2, PC], [1, 2, RC], [2, 3, RC], [3, 4, PC], [4, 5, RC], null, [98, 99, RC], [99, 100, PC]];
  const out2 = L(2, 0);
  const lo = lerp(f, wf(scene, 3, 'p is more than'), LO0, LO_07);
  return (
    <>
      <RowTiles y={130} tiles={[['1', '2'], ['3', '4'], ['5', '6'], null, ['99', '100']]} color={PC} label="P" starts={[0, 0, 0, 0, 0]} dy={zip * 70} o={rowsO} />
      <RowTiles y={395} tiles={[['1', '2'], ['2', '3'], ['4', '5'], null, ['98', '99']]} color={RC} label="R" starts={rt} dy={-zip * 70} o={rowsO} labelAt={wf(scene, 0, 'call that r', 2)} />
      {[0, 1, 2, 4].map((k) => <Sign key={k} y={320} k={k} at={rt[k] + 4} ch={k === 0 ? '=' : '>'} o={rowsO} />)}
      <Zipped y={135} toks={toks} pairs={pairs} o={zip * (1 - ease(f, out2, 8))} />
      <Row x={960} y={345} center size={70} end={out2} parts={[['\\dfrac{1}{2}\\times\\dfrac{1}{100}', wf(scene, 1, 'cancels', 0, 20)], ['=\\dfrac{1}{200}', wf(scene, 1, 'one over two hundred')]]} />
      <Say x={960} y={548} start={wf(scene, 1, 'r is less than p')} end={out2} size={64}><Tex tex="R<P" size={64} /></Say>
      <Row x={960} y={170} center size={90} parts={[['P\\times P>P\\times R=\\dfrac{1}{200}', L(2, 0.05)], ['=0.005', wf(scene, 2, 'zero point zero zero five')]]} />
      <Row x={960} y={435} center size={80} parts={[['0.07^2=0.0049', wf(scene, 3, 'zero point zero seven squared')], ['<0.005', wf(scene, 3, 'just under')], ['\\Rightarrow\\ P>0.07', wf(scene, 3, 'p is more than')]]} lastColor={C.green} />
      <NumLine xs={XS3} y={700} x0={190} x1={1730} lo={lo} hi={HI_10} />
    </>
  );
};

// ---------------------------------------------------------------- ex3-check
export const Ex3Check: SceneComponent = ({ scene }) => {
  const g = wf(scene, 0, 'the answer is c', 3);
  return (
    <>
      <Row x={960} y={150} center size={110} parts={[['0.07<P<0.1', wf(scene, 0, 'between')]]} />
      <Choices
        y={380}
        items={[
          { t: '0.0001', start: 0, red: wf(scene, 1, 'far too small'), note: 'far too small' },
          { t: '0.01', start: 0, red: wf(scene, 1, 'zero point zero one'), note: <>bound for P<sup style={{ fontSize: '0.62em' }}>2</sup>, not P</> },
          { t: '0.08', start: 0, green: g },
          { t: '0.5', start: 0, dim: true },
          { t: '1', start: 0, dim: true },
        ]}
      />
      <NumLine xs={XS3} y={745} x0={190} x1={1730} lo={LO_07} hi={HI_10} />
      <Chime at={g + 6} v={0.45} />
    </>
  );
};

// ---------------------------------------------------------------- traps
const TrapCard: React.FC<{ from: number; to: number; title: string; children: React.ReactNode }> = ({ from, to, title, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, from, 12) * (1 - ease(f, to - 8, 8));
  if (o <= 0) return null;
  return (
    <div style={{ opacity: o, transform: `translateY(${(1 - ease(f, from, 12)) * 24}px)` }}>
      <div style={{ position: 'absolute', left: 120, top: 135, width: 1680, height: 660, boxSizing: 'border-box', background: '#fff', border: `6px solid ${BAD}`, borderRadius: 30, boxShadow: '0 6px 22px rgba(30,40,80,0.08)' }} />
      <div style={{ position: 'absolute', left: 160, top: 160, background: BAD, color: '#fff', borderRadius: 999, padding: '2px 32px', fontSize: 52, fontWeight: 900, whiteSpace: 'nowrap' }}>{title}</div>
      {children}
    </div>
  );
};

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => ls(scene, i, t);
  const strikeP = ease(f, wf(scene, 1, 'five hundred', 0, 4), 14);
  const circ = ease(f, wf(scene, 1, 'one zero too many'), 12);
  const chipAt = wf(scene, 3, 'each factor adds');
  const sq = (k: number) => 960 + (k - 1) * 200;
  return (
    <>
      <TrapCard from={0} to={L(2, 0)} title="Trap 1: a lost decimal place">
        <Row x={960} y={262} center size={84} parts={[['\\dfrac{1}{0.0198}', wf(scene, 0, 'one over zero point zero one nine eight')], ['\\approx\\dfrac{1}{0.02}', wf(scene, 0, 'two hundredths')], ['=50', wf(scene, 0, 'fifty')]]} lastColor={C.green} />
        <div style={{ position: 'absolute', left: 300, top: 530, display: 'flex', alignItems: 'center', gap: 80, whiteSpace: 'nowrap', opacity: ease(f, wf(scene, 1, 'zero point zero zero two'), 10) }}>
          <div style={{ position: 'relative', fontSize: 110, fontWeight: 900, whiteSpace: 'nowrap' }}>
            0.0<span style={{ position: 'relative', display: 'inline-block' }}>0<span style={{ position: 'absolute', left: -10, top: 4, width: 76, height: 124, borderRadius: '50%', border: `8px solid ${BAD}`, boxSizing: 'border-box', opacity: circ, transform: `scale(${0.7 + 0.3 * circ})` }} /></span>2
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, opacity: ease(f, wf(scene, 1, 'five hundred', 0, -10), 10) }}>
            <Tex tex="\dfrac{1}{0.002}=" size={84} color={C.muted} />
            <div style={{ position: 'relative' }}><Tex tex="500" size={84} color={C.muted} />
            <div style={{ position: 'absolute', left: -10, top: '52%', height: 10, borderRadius: 5, background: BAD, width: `calc(${strikeP} * (100% + 20px))`, transform: 'rotate(-4deg)' }} /></div>
          </div>
        </div>
      </TrapCard>
      <TrapCard from={L(2, 0)} to={L(4, 0)} title="Trap 2: rounding too hard">
        <Row x={300} y={290} size={110} parts={[['1.01^{10}', wf(scene, 2, 'one point zero one')], [<span key="x" style={{ color: BAD, fontSize: 96 }}>≈ 1 ✗</span>, wf(scene, 2, 'not about one')]]} />
        {Array.from({ length: 10 }, (_, k) => (
          <div key={k} style={{ position: 'absolute', left: 170 + k * 124, top: 520, background: '#fff', border: `5px solid ${FRIEND}`, color: FRIEND, borderRadius: 18, padding: 0, fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: ease(f, chipAt + k * 5, 8), transform: `translateY(${(1 - ease(f, chipAt + k * 5, 8)) * -30}px)` }}>+1%</div>
        ))}
        <Row x={1440} y={500} size={90} parts={[['\\approx 1.1', wf(scene, 3, 'one point one', 0, 0, 0)]]} lastColor={C.green} />
      </TrapCard>
      <TrapCard from={L(4, 0)} to={INF} title="Trap 3: choices too close">
        {[24, 25, 26].map((n, k) => (
          <div key={n} style={{ position: 'absolute', left: sq(k), top: 270, transform: `translateX(-50%) scale(${pop(f, wf(scene, 4, ['twenty four', 'twenty five', 'twenty six'][k]))})`, background: '#fff', border: `5px solid ${C.line}`, borderRadius: 22, padding: '0 28px', fontSize: 100, fontWeight: 900 }}>{n}</div>
        ))}
        <Pill x={1330} y={270} start={wf(scene, 4, 'rough rounding')} color={OVER} size={100}>?</Pill>
        <Say x={960} y={430} start={wf(scene, 4, 'rough rounding')} size={56} color={BAD} weight={900}>too close to estimate</Say>
        <div style={{ position: 'absolute', left: 120, width: 1680, top: 520, display: 'flex', justifyContent: 'center' }}><div style={{ background: C.card, border: `5px solid ${C.line}`, borderRadius: 24, padding: '8px 40px', fontSize: 56, fontWeight: 800, whiteSpace: 'nowrap', ...fadeUp(f, wf(scene, 5, 'average speed'), 12) }}>average speed = total distance ÷ total time</div></div>
        <Pill x={960} y={650} center soft color={PC} start={wf(scene, 5, 'distance rate and time')} size={52}>Core Formula: Distance, Rate and Time</Pill>
      </TrapCard>
    </>
  );
};

// ---------------------------------------------------------------- tips
export const Tips: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const far = wf(scene, 0, 'far apart');
  const close = wf(scene, 0, 'close together');
  const chip = (t: string) => (
    <span key={t} style={{ background: '#fff', border: `4px solid ${C.line}`, borderRadius: 16, padding: '0 22px', fontSize: 56, fontWeight: 900 }}>{t}</span>
  );
  const card = (x: number, at: number, label: React.ReactNode, items: string[], col: string) => (
    <div style={{ position: 'absolute', left: x, top: 215, width: 800, height: 270, boxSizing: 'border-box', background: C.card, borderRadius: 26, boxShadow: '0 6px 22px rgba(30,40,80,0.08)', padding: '22px 36px', ...fadeUp(f, at, 12) }}>
      <div style={{ fontSize: 54, fontWeight: 900, color: col, marginBottom: 26, whiteSpace: 'nowrap' }}>{label}</div>
      <div style={{ display: 'flex', gap: 24 }}>{items.map(chip)}</div>
    </div>
  );
  const t2 = wf(scene, 1, 'pro tip two');
  return (
    <>
      <Pill x={120} y={130} start={0} color={PC} size={48}>Tip 1</Pill>
      {card(120, far, 'far apart → round hard', ['6', '60', '600'], FRIEND)}
      {card(1000, close, 'close → keep digits', ['0.8', '0.9', '1'], UNDER)}
      <Pill x={120} y={525} start={t2} color={PC} size={48}>Tip 2</Pill>
      <Snap x={110} y={640} ugly="49" friendly="50" at={wf(scene, 1, 'to fifty')} dir={1} size={84} show={wf(scene, 1, 'forty nine')} />
      <Snap x={690} y={640} ugly="61" friendly="60" at={wf(scene, 1, 'fifty times sixty', 2)} dir={-1} size={84} show={wf(scene, 1, 'sixty one')} />
      <Row x={1270} y={640} size={88} parts={[['\\Rightarrow\\ 50\\times 60', wf(scene, 1, 'fifty times sixty', 2)]]} />
    </>
  );
};

// ---------------------------------------------------------------- summary
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number, t = 0) => ls(scene, i, t);
  const SIG = ['closest to', 'ugly numbers', 'choices far apart'];
  return (
    <>
      <div style={{ position: 'absolute', left: 100, top: 124, width: 1720, boxSizing: 'border-box', background: C.card, borderRadius: 36, boxShadow: '0 10px 34px rgba(30,40,80,0.1)', padding: '14px 50px 16px' }}>
        <div style={{ fontSize: 78, fontWeight: 900, color: PC, lineHeight: 1.1, ...fadeUp(f, 0, 12) }}>Estimate and Eliminate</div>
        <div style={{ display: 'flex', gap: 50, marginTop: 14 }}>
          <div style={{ flex: 0.8, ...fadeUp(f, L(0, 0.05), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: FRIEND, letterSpacing: 3, marginBottom: 6 }}>SIGNALS</div>
            {SIG.map((s, i) => (
              <div key={i} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.35, opacity: ease(f, wf(scene, 0, s), 10) }}>
                <span style={{ color: FRIEND }}>● </span>{s}
              </div>
            ))}
          </div>
          <div style={{ flex: 1.3, ...fadeUp(f, L(1, 0.05), 12) }}>
            <div style={{ fontSize: 48, fontWeight: 900, color: UNDER, letterSpacing: 3, marginBottom: 6 }}>STEPS</div>
            {STEPS.map((s, i) => (
              <div key={i} style={{ fontSize: 52, fontWeight: 800, lineHeight: 1.35, opacity: ease(f, wf(scene, 1, ['look at', 'round', 'work out', 'then check'][i]), 10) }}>
                <span style={{ color: UNDER }}>{i + 1}. </span>{s}
              </div>
            ))}
          </div>
        </div>
        <div style={{ marginTop: 18, display: 'inline-block', background: C.primarySoft, border: `5px solid ${C.primary}`, borderRadius: 24, padding: '2px 34px', fontSize: 56, fontWeight: 900, ...fadeUp(f, L(2, 0.0), 12) }}>Close choices → keep more digits</div>
        <div style={{ marginTop: 14, fontSize: 58, fontWeight: 900, ...fadeUp(f, wf(scene, 2, "you don't need"), 12) }}>You don't need the exact answer, just the closest one.</div>
      </div>
      <SignOff start={wf(scene, 2, 'round smart', 0, -4)} text="Round smart!" />
    </>
  );
};

void [Chime, QC, RC, OVER, Snap, Tex];
