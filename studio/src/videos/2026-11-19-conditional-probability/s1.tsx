import { useCurrentFrame } from 'remotion';
import { ease, pop, range } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { C } from '../../lib/theme';
import { Card, CText, CTex, DiceGrid, Die, FormulaCard, Frac, Struck, XStamp, AMB, GRN, VIO, GREY, tA, tB, tM, tG, tV, cellPos } from './fig';
import { Chime, cw, F, pulse } from './parts';

// Figure G geometry
export const G = { ox: 230, oy: 190, cell: 92, pitch: 98 };
export const gc = (c: number, r: number): [number, number] => {
  const [x, y] = cellPos(G.ox, G.oy, G.pitch, c, r);
  return [x + G.cell / 2, y + G.cell / 2];
};
const inCross = (c: number, r: number) => c === 6 || r === 6;
const isCorner = (c: number, r: number) => c === 6 && r === 6;

/** The grid's header labels (die 1 / die 2, or names). */
export const GridLabels: React.FC<{ a?: string; b?: string; o?: number }> = ({ a = 'die 1', b = 'die 2', o = 1 }) => (
  <>
    <CText x={865} y={150} start={-99} size={40} color={C.muted} style={{ opacity: o }}>← {a}</CText>
    <div style={{ position: 'absolute', left: 52, top: G.oy + 3 * G.pitch - 3, transform: 'translate(-50%,-50%) rotate(-90deg)', fontSize: 40, fontWeight: 800, color: C.muted, whiteSpace: 'nowrap', opacity: o }}>{b}</div>
  </>
);

// =====================================================================================
const IntroFig: React.FC<{ scene: Parameters<SceneComponent>[0]['scene']; done: boolean }> = ({ scene, done }) => {
  const f = useCurrentFrame();
  const W = (p: string) => (done ? -1000 : cw(scene, 0, p));
  const tCross = W('at least one six');
  const tBoth = W('Both sixes');
  const tNot = W('Not one in six');
  const tStrike = tNot + 16;
  const tEleven = W('ELEVEN');
  const tCard = done ? -1000 : at(scene, 1, 0.05);
  const diceO = 1 - ease(f, tCard, 10);
  const face1 = f >= tCross ? 6 : '?';
  const face2 = f >= tBoth ? 6 : '?';
  const pu = pulse(f, tBoth, tBoth + 14);
  return (
    <>
      <Stage>
        <DiceGrid
          ox={G.ox}
          oy={G.oy}
          cell={G.cell}
          pitch={G.pitch}
          hdr={56} hy={150}
          st={(c, r) => ({
            am: inCross(c, r) ? F(f, tCross, 10) : 0,
            gr: isCorner(c, r) ? F(f, tBoth, 8) : 0,
            pulse: isCorner(c, r) ? pu : 0,
          })}
        />
        <Die x={1320} y={260} s={130} face={face1 as 6} o={diceO} />
        <Die x={1500} y={260} s={130} face={face2 as 6} o={diceO} />
      </Stage>
      <GridLabels />
      {f >= tNot - 2 && (
        <div style={{ position: 'absolute', left: 1400, top: done ? 497 : 475, transform: `translate(-50%,-50%) scale(${pop(f, tNot)})`, background: C.card, border: `5px solid ${C.red}`, borderRadius: 26, padding: '6px 34px', fontSize: 84, fontWeight: 900 }}>
          <Struck s={ease(f, tStrike, 10)} color={C.red}>1/6</Struck>
        </div>
      )}
      {f >= tEleven - 2 && (
        <div style={{ position: 'absolute', left: 1400, top: done ? 675 : 655, transform: `translate(-50%,-50%) scale(${pop(f, tEleven)})`, background: GRN, color: '#fff', borderRadius: 26, padding: '8px 40px', fontSize: 84, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(12,194,129,0.35)' }}>
          1 in 11
        </div>
      )}
      <Card x={980} y={150} w={900} h={120} start={tCard} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 68, fontWeight: 900 }}>
        Conditional probability
      </Card>
      {!done && <Chime at={at(scene, 0, 0.9)} />}
    </>
  );
};

export const Intro: SceneComponent = ({ scene }) => <IntroFig scene={scene} done={false} />;

export const Why: SceneComponent = ({ scene }) => (
  <>
    <IntroFig scene={scene} done />
    <CText x={1380} y={348} start={at(scene, 0, 0.05)} size={44} w={900} color={C.ink} style={{ background: C.violetSoft, borderRadius: 28, padding: '10px 28px', boxSizing: 'border-box' }}>
      AMC 10: chances that change when you learn something
    </CText>
  </>
);

// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = 6;
  const tN36 = cw(scene, 0, 'thirty-six');
  const tCol = cw(scene, 1, 'six plus six');
  const tRow = cw(scene, 1, 'plus six');
  const tCorner = cw(scene, 1, 'shared corner');
  const tEleven = cw(scene, 1, 'Eleven rolls');
  const tGreen = cw(scene, 2, 'just the corner');
  const t11 = cw(scene, 2, 'one in eleven');
  const tOut = at(scene, 3, 0);
  const tA_ = cw(scene, 3, 'chance of A');
  const tB_ = cw(scene, 3, 'know B');
  const tPAB = cw(scene, 3, 'P of A given B');
  const tF0 = cw(scene, 4, 'P of A given B');
  const tF1 = cw(scene, 4, 'P of A and B');
  const tF2 = cw(scene, 4, 'over P of B');
  const tChip = cw(scene, 5, 'B must be possible');
  const pu = pulse(f, tCorner, tCorner + 14);
  const sweep = (c: number, r: number) => (r - 1) * 6 + (c - 1);
  return (
    <>
      <Stage>
        <DiceGrid
          ox={G.ox}
          oy={G.oy}
          cell={G.cell}
          pitch={G.pitch}
          hdr={56} hy={150}
          st={(c, r) => ({
            o: ease(f, t0 + sweep(c, r) * 2, 6),
            am: c === 6 && r < 6 ? F(f, tCol, 10) : r === 6 && c < 6 ? F(f, tRow, 10) : isCorner(c, r) ? F(f, tCorner, 10) * (1 - F(f, tGreen, 8)) : 0,
            gr: isCorner(c, r) ? F(f, tGreen, 8) : 0,
            pulse: isCorner(c, r) ? pu : 0,
            dash: isCorner(c, r) ? pulse(f, tCorner, tCorner + 18) : 0,
          })}
        />
      </Stage>
      <GridLabels />
      <CTex x={1380} y={225} tex={'36 \\text{ rolls, equally likely}'} size={56} start={tN36} out={tOut} />
      <CTex x={1380} y={340} tex={`6 + 6 - 1 = ${tM('11')}`} size={72} start={tEleven} out={tOut} />
      <CTex x={1380} y={510} tex={`\\dfrac{${tG('1')}}{${tM('11')}}`} size={84} start={t11} out={tOut} />
      <CText x={1380} y={215} start={tB_} size={50} color={AMB} style={{ textAlign: 'center' }}>B = at least one 6</CText>
      <CText x={1380} y={285} start={tA_} size={50} color={GRN}>A = both sixes</CText>
      <CTex x={1380} y={405} tex={`P(${tA()} \\mid ${tB()})`} size={72} start={tPAB} out={tF0} />
      <CText x={1380} y={470} start={tPAB + 8} out={tF0} size={40} color={C.muted}>↑ given</CText>
      <FormulaCard x={1385} y={505} size={74} t={[tF0, tF1, tF2]} />
      <CText x={1385} y={670} start={tF2 + 10} size={44} color={C.muted} weight={700}>the chance of A, once we know B</CText>
      <CTex x={1380} y={745} tex={'P(B) \\neq 0'} size={60} start={tChip} />
      <CText x={1380} y={815} start={tChip + 10} size={44} color={C.muted} weight={700}>B must be possible</CText>
    </>
  );
};

// =====================================================================================
// Proof: gray out, slide the eleven together, divide.
const STRIP = [
  ...range(5).map((r) => [6, r + 1] as [number, number]),
  ...range(5).map((c) => [c + 1, 6] as [number, number]),
  [6, 6] as [number, number],
];
const stripK = (c: number, r: number) => STRIP.findIndex(([a, b]) => a === c && b === r);

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // L0: gray out in a diagonal sweep
  const tGray = cw(scene, 0, 'Gray out');
  const grayOrder = range(5).flatMap((r) => range(5).map((c) => [c + 1, r + 1] as [number, number])).sort((p, q) => p[0] + p[1] - (q[0] + q[1]) || p[0] - q[0]);
  const grayAt = (c: number, r: number) => tGray + grayOrder.findIndex(([a, b]) => a === c && b === r) * 2;
  const tX = cw(scene, 0, "didn't happen");
  // L1: slide
  const tSlide = cw(scene, 1, 'Slide them together');
  const fly = (k: number) => ease(f, tSlide + k * 8, 20);
  const tNew = Math.max(cw(scene, 1, 'new world'), tSlide + 10 * 8 + 20);
  // L2
  const tPulse = cw(scene, 2, 'one of them');
  const t11 = cw(scene, 2, 'one over eleven');
  const tChip = cw(scene, 2, 'count inside B');
  // L3
  const t3 = at(scene, 3, 0);
  const tNum = cw(scene, 3, 'one over thirty-six');
  const tDen = cw(scene, 3, 'eleven over thirty-six');
  const tCancel = cw(scene, 3, 'cancels');
  // L4
  const t4 = at(scene, 4, 0);
  const tCol = cw(scene, 4, 'FIRST die');
  const t16 = cw(scene, 4, 'One in six');
  const tDash = cw(scene, 4, 'one column');
  // L5
  const t5 = at(scene, 5, 0);

  // grid state
  const back = ease(f, t4, 12); // 0 -> 1: everything returns
  const gridSt = (c: number, r: number) => {
    const k = stripK(c, r);
    const inB = k >= 0;
    const gray = inB ? 0 : F(f, grayAt(c, r), 10) * (1 - back);
    const started = inB ? fly(k) > 0 : false;
    const flown = inB ? fly(k) : 0;
    const homeO = started ? back : 1;
    const tintB = inB && !started ? 1 : 0;
    // proof start: B amber (11 cells), corner green
    const amStart = inB ? (1 - back) * (isCorner(c, r) ? 0 : 1) : 0;
    const amCol = c === 6 ? F(f, tCol, 10) * back : 0;
    const grCorner = isCorner(c, r) ? 1 : 0;
    const dashCross = inCross(c, r) && !(c === 6 && r === 6) ? pulse(f, tDash, tDash + 24) : 0;
    void tintB;
    void flown;
    return {
      o: homeO,
      am: Math.max(amStart, amCol),
      gr: grCorner ? Math.max(1 - back, F(f, tCol, 10) * back) : 0,
      gy: gray,
      ghost: inB && started ? 1 - back : 0,
      dash: dashCross,
      pulse: 0,
    };
  };

  // the strip (flown pieces); shrinks and moves under the formula at L5
  const sp = ease(f, t5, 24);
  const pitch = 80 - 40 * sp;
  const size = 74 - 40 * sp;
  const stripY = 420 + 300 * sp;
  const stripCx = 1360 + 20 * sp;
  const stripO = (1 - 0.7 * back) * (1 - sp) + sp * 1;
  const stripPos = (k: number): [number, number] => [stripCx + (k - 5) * pitch, stripY];
  const homeOf = (k: number): [number, number] => gc(STRIP[k][0], STRIP[k][1]);

  const fPulse = pulse(f, tPulse, tPulse + 14);
  const bigF = ease(f, t5 + 6, 24);
  const fScale = (56 / 74) * (1 - bigF) + bigF;
  const fx = 1380;
  const fy = 195 + (450 - 195) * bigF;
  return (
    <>
      <Stage>
        <DiceGrid ox={G.ox} oy={G.oy} cell={G.cell} pitch={G.pitch} hdr={56} hy={150} st={gridSt} />
        <XStamp x={gc(3, 3)[0]} y={gc(3, 3)[1]} size={330} o={ease(f, tX, 12) * (1 - back) * 0.45} />
        {STRIP.map(([c, r], k) => {
          const p = fly(k);
          if (p <= 0) return null;
          const [hx, hy] = homeOf(k);
          const [sx, sy] = stripPos(k);
          const x = hx + (sx - hx) * p;
          const y = hy + (sy - hy) * p;
          const s = G.cell + (size - G.cell) * p;
          const corner = isCorner(c, r);
          const pu = corner ? fPulse : 0;
          const ss = s * (1 + 0.14 * pu);
          return (
            <g key={k} opacity={stripO}>
              <rect x={x - ss / 2} y={y - ss / 2} width={ss} height={ss} rx={ss * 0.11} fill={corner ? 'rgba(12,194,129,0.45)' : 'rgba(245,159,10,0.28)'} stroke={corner ? GRN : AMB} strokeWidth={4} />
            </g>
          );
        })}
        {/* brace + 11 under the strip */}
        {f >= tNew - 1 && (
          <g opacity={ease(f, tNew, 10) * (1 - ease(f, t4, 8))}>
            <path d="M 930 475 Q 930 500 960 500 L 1340 500 Q 1360 500 1360 515 Q 1360 500 1380 500 L 1760 500 Q 1790 500 1790 475" fill="none" stroke={AMB} strokeWidth={6} strokeLinecap="round" />
          </g>
        )}
      </Stage>
      <GridLabels />
      <FormulaCard x={fx} y={fy} size={74} scale={fScale} t={[-1000, -1000, -1000]} />
      <CTex x={1360} y={545} tex={tM('11')} size={60} start={tNew} out={t4} />
      <CText x={1360} y={598} start={tNew + 4} out={t4} size={48} color={AMB}>the new world: B</CText>
      {/* L2: 1/11 and counting chip */}
      <CTex x={1360} y={696} tex={`\\dfrac{${tG('1')}}{${tM('11')}}`} size={60} start={t11} out={t3} />
      <CTex x={1360} y={816} tex={`\\#(${tA()} \\text{ and } ${tB()}) \\,/\\, \\#${tB()}`} size={48} start={tChip} out={t3} />
      {/* L3: probabilities */}
      <Frac
        x={1260}
        y={706}
        start={tNum}
        out={t4}
        size={60}
        num={<span style={{ color: VIO }}>1<Struck s={ease(f, tCancel, 8)}>/36</Struck></span>}
        den={
          <span style={{ color: VIO }}>
            <span style={{ opacity: ease(f, tDen, 10) }}>11</span>
            <span style={{ opacity: ease(f, tDen, 10) }}><Struck s={ease(f, tCancel + 6, 8)}>/36</Struck></span>
          </span>
        }
      />
      <CTex x={1560} y={706} tex={`= \\dfrac{${tG('1')}}{${tM('11')}}`} size={72} start={tCancel + 16} out={t4} />
      <CTex x={1380} y={824} tex={`P(${tA()} \\text{ and } ${tB()}) \\,/\\, P(${tB()})`} start={tNum} out={t4} size={48} color={C.muted} />
      {/* L4: one column */}
      <CTex x={1380} y={610} tex={`\\dfrac{${tG('1')}}{${tM('6')}}`} size={72} start={t16} out={t5} />
      <CText x={1380} y={735} start={tCol + 10} out={t5} size={44} color={AMB}>FIRST die = 6: one column</CText>
    </>
  );
};

void [GREY, tV];
