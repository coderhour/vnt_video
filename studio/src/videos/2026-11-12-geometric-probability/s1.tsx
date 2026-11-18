import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage, type Pt } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { AMB, board, Brace, Ctr, cue, Dart, F, FAV, FAV_FILL, FormulaCard, GridLines, halton, Hatch, lerp, PillC, Rc, RED, rangeN, TOT, TOT_FILL, tF, tT, tX, tY, VIO } from './common';
import { Chime, Eq, Lbl, Pg, Say, Tag } from './parts';

// =====================================================================================
export const BOARD_DARTS: Pt[] = [[1.8, 2.3], [0.6, 3.2], [2.4, 1.7], [3.5, 0.5]];

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = board(200, 740, 150);
  const dartT = [-99, at(scene, 0, 0.08), at(scene, 0, 0.17), at(scene, 0, 0.26)];
  const brace = F(f, cue(scene, 0, 'half as wide'), 10);
  const brace2 = F(f, cue(scene, 0, 'half as wide', true) - 4, 10);
  const chip = F(f, cue(scene, 0, 'one-half'), 8);
  const no = cue(scene, 0, 'NO!');
  const dt = f - no;
  const shake = dt >= 0 && dt < 16 ? Math.sin(dt * 2.4) * 16 * (1 - dt / 16) : 0;
  const strike = F(f, no + 3, 8);
  const chipOut = 1 - F(f, at(scene, 1, 0.0), 8);
  const s0 = at(scene, 1, 0.05);
  const quad: Pt[] = [[1, 1], [2, 2], [0, 2], [2, 0]]; // [0] = the original, which moves last
  const slideAt = [s0 + 3 * 15, s0, s0 + 15, s0 + 30];
  const tiles = quad.map((q, i) => {
    const p = F(f, slideAt[i], 20);
    return { x: lerp(1, i === 0 ? 0 : q[0], p), y: lerp(1, i === 0 ? 0 : q[1], p), show: i === 0 || f >= slideAt[i] };
  });
  const darts = F(f, s0 - 6, 8);
  const q4 = F(f, cue(scene, 1, 'quarter'), 10);
  return (
    <>
      <Stage>
        <Rc m={m} x0={0} y0={0} x1={4} y1={4} fill={TOT} fo={0.08} stroke={TOT} w={5} />
        {tiles.map((t, i) => t.show && <Rc key={i} m={m} x0={t.x} y0={t.y} x1={t.x + 2} y1={t.y + 2} fill={FAV} fo={0.45} stroke={FAV} w={4} />)}
        {BOARD_DARTS.map((p, i) => <Dart key={i} p={m(p)} t={dartT[i]} o={1 - darts} />)}
        <Brace a={[m([0, 0])[0], m([0, 0])[1] + 18]} b={[m([4, 0])[0], m([0, 0])[1] + 18]} color={TOT} o={brace} />
        <Brace a={[m([1, 1])[0], m([0, 1])[1] + 16]} b={[m([3, 1])[0], m([0, 1])[1] + 16]} color={FAV} o={brace2 * (1 - darts)} />
        <Lbl p={[m([2, 0])[0], m([0, 0])[1] + 82]} text="width" size={46} color={TOT} o={brace} />
        <Lbl p={[m([2, 1])[0], m([0, 1])[1] + 80]} text="½ width" size={46} color={FAV} o={brace2 * (1 - darts)} />
      </Stage>
      <div style={{ position: 'absolute', left: 1180, top: 300, transform: `translateX(${shake}px)`, opacity: chip * chipOut }}>
        <div style={{ position: 'relative', background: C.card, borderRadius: 40, padding: '10px 50px', boxShadow: '0 10px 36px rgba(239,67,67,0.25)', border: `6px solid ${RED}` }}>
          <Tex tex={`{\\color{#ef4343}\\tfrac{1}{2}\\ ?}`} size={190} />
          <div style={{ position: 'absolute', left: -16, top: '50%', height: 14, width: `calc(${strike * 100}% + 32px)`, background: RED, borderRadius: 7, transform: 'rotate(-14deg)' }} />
        </div>
      </div>
      <Ctr cx={1380} cy={400} tex={`${tF('\\tfrac{1}{4}')}`} start={cue(scene, 1, 'quarter')} size={220} bg />
      <PillC cx={1380} cy={640} start={s0 + 3 * 15 + 20} color={FAV} size={44}>4 copies fill the board</PillC>
      <Say x={1000} y={720} start={cue(scene, 1, 'area counts')} w={800} size={64} weight={900} color={C.ink} align="left">
        <span style={{ color: FAV }}>Area</span> counts.
      </Say>
      <div style={{ display: 'none' }}>{q4}</div>
    </>
  );
};

// =====================================================================================
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = board(140, 740, 150);
  const dts = halton(18);
  const dartsOut = F(f, at(scene, 3, 0.0), 8);
  const dartsIn = F(f, at(scene, 1, 0.3), 8) * (1 - dartsOut);
  const titleOut = at(scene, 2, 0.0);
  const totPulse = ease(f, cue(scene, 3, 'Total'), 6) * (1 - ease(f, cue(scene, 3, 'Total') + 26, 8));
  const favPulse = ease(f, at(scene, 3, 0.02), 6) * (1 - ease(f, at(scene, 3, 0.02) + 40, 8));
  const flip = F(f, cue(scene, 4, 'four by four'), 8);
  const flip2 = F(f, cue(scene, 4, 'two by two'), 8);
  const t = (i: number, w: string) => cue(scene, 2, w) + 0 * i;
  const r4 = at(scene, 4, 0.0);
  const rowsOut = at(scene, 6, 0.0);
  const hit16 = cue(scene, 4, 'sixteen');
  const hit4 = cue(scene, 4, 'two by two, ', true) + 2;
  const hitQ = cue(scene, 5, 'one quarter');
  const c = (a: number, col: string, s: string) => `{\\color{${f >= a ? col : 'transparent'}}${s}}`;
  return (
    <>
      <Stage>
        <Hatch />
        <Rc m={m} x0={0} y0={0} x1={4} y1={4} fill={TOT} fo={0.08 + 0.2 * totPulse} stroke={TOT} w={5 + 4 * totPulse} />
        <Rc m={m} x0={1} y0={1} x1={3} y1={3} fill={FAV} fo={0.45 + 0.25 * favPulse} stroke={FAV} w={4 + 4 * favPulse} />
        {dts.map((p, i) => <Dart key={i} p={m(p)} t={at(scene, 1, 0.3 + i * 0.025)} s={0.85} o={1 - dartsOut} />)}
        <Brace a={[m([0, 0])[0], m([0, 0])[1] + 18]} b={[m([4, 0])[0], m([0, 0])[1] + 18]} color={TOT} />
        <Brace a={[m([1, 1])[0], m([0, 1])[1] + 16]} b={[m([3, 1])[0], m([0, 1])[1] + 16]} color={FAV} o={1 - dartsIn} />
        <Lbl p={[m([2, 0])[0], m([0, 0])[1] + 82]} text="width" size={46} color={TOT} o={1 - flip} />
        <Lbl p={[m([2, 0])[0], m([0, 0])[1] + 82]} text="4" size={50} color={TOT} o={flip} />
        <Lbl p={[m([2, 1])[0], m([0, 1])[1] + 80]} text="½ width" size={46} color={FAV} o={(1 - flip2) * (1 - dartsIn)} />
        <Lbl p={[m([2, 1])[0], m([0, 1])[1] + 80]} text="2" size={50} color={FAV} o={flip2 * (1 - dartsIn)} />
        {/* L7: the same idea on a segment */}
        {(() => {
          const o = F(f, at(scene, 6, 0.1), 10);
          const y = 560;
          return (
            <g opacity={o}>
              <line x1={900} y1={y} x2={1500} y2={y} stroke={TOT} strokeWidth={14} strokeLinecap="round" />
              <line x1={1020} y1={y} x2={1260} y2={y} stroke={FAV} strokeWidth={22} strokeLinecap="round" />
            </g>
          );
        })()}
      </Stage>
      <Say x={860} y={104} start={0} out={titleOut} w={1000} size={76} weight={900}>Geometric probability</Say>
      <PillC cx={1190} cy={265} start={cue(scene, 1, 'the point lands')} out={titleOut} color="#475569" size={46}>the point lands on the board</PillC>
      <PillC cx={1190} cy={350} start={cue(scene, 1, 'every spot')} out={titleOut} color="#475569" size={46}>every spot equally likely</PillC>
      <FormulaCard x={860} y={110} start={[t(0, 'the chance'), t(1, 'chance of'), t(2, 'favorable'), t(3, 'over'), t(4, 'the total')]} />
      <Eq x={860} y={450} start={cue(scene, 4, 'big square')} out={rowsOut} size={72} tex={`4 \\times 4 = ${c(hit16, '#3c83f6', '16')}`} />
      <Eq x={1340} y={450} start={cue(scene, 4, 'inner one')} out={rowsOut} size={72} tex={`2 \\times 2 = ${c(hit4, '#0cc281', '4')}`} />
      <Eq x={860} y={565} start={at(scene, 5, 0.0)} out={rowsOut} size={72} tex={`\\dfrac{${tF('4')}}{${tT('16')}} = ${c(hitQ, '#0cc281', '\\dfrac{1}{4}')}`} />
      <Tag x={1180} y={600} start={cue(scene, 5, 'Half as wide')} out={rowsOut} color={FAV} size={46}>½ as wide → ¼ of the area</Tag>
      <FormulaCard x={860} y={620} size={64} oneD start={[at(scene, 6, 0.2), at(scene, 6, 0.28), at(scene, 6, 0.4), at(scene, 6, 0.5), at(scene, 6, 0.62)]} />
      <Chime at={at(scene, 5, 0.97)} />
      <div style={{ display: 'none' }}>{r4}</div>
    </>
  );
};

// =====================================================================================
const CELLS: [number, number][] = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2]];

const discCells = (n: number): string => {
  const s = 4 / n;
  const m = board(180, 740, 150);
  let d = '';
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (((i + 1) * s) ** 2 + ((j + 1) * s) ** 2 <= 16) {
        const [x0, y1] = m([i * s, j * s]);
        const [x1, y0] = m([(i + 1) * s, (j + 1) * s]);
        d += `M ${x0} ${y1} L ${x1} ${y1} L ${x1} ${y0} L ${x0} ${y0} Z `;
      }
    }
  }
  return d;
};
const DISC = { 8: discCells(8), 16: discCells(16), 32: discCells(32) } as const;

export const Proof1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const m = board(180, 740, 150);
  const gridP = F(f, at(scene, 0, 0.18), 70);
  const flashT = (k: number) => at(scene, 1, 0.0) + k * 4;
  const labOut = F(f, cue(scene, 1, 'one over sixteen'), 10);
  const shT = (k: number) => at(scene, 2, 0.1) + k * 12;
  const counted = CELLS.filter((_, k) => f >= shT(k)).length;
  const stair = 1 - F(f, at(scene, 4, 0.0), 10);
  const disc = F(f, at(scene, 4, 0.02), 12);
  const n8 = F(f, at(scene, 4, 0.4), 10);
  const n16 = F(f, at(scene, 4, 0.8), 10);
  const n32 = F(f, at(scene, 5, 0.12), 10);
  const [ox, oy] = m([0, 0]);
  const arc = `M ${ox + 600} ${oy} A 600 600 0 0 0 ${ox} ${oy - 600} L ${ox} ${oy} Z`;
  const cardIn = F(f, cue(scene, 6, 'Equal pieces'), 10);
  return (
    <>
      <Stage>
        <Rc m={m} x0={0} y0={0} x1={4} y1={4} fill={TOT} fo={0.08} stroke={TOT} w={5} />
        <g opacity={stair}>
          {rangeN(16).map((k) => {
            const c = k % 4;
            const r = Math.floor(k / 4);
            const fl = ease(f, flashT(k), 3) * (1 - ease(f, flashT(k) + 5, 8));
            return fl > 0.01 ? <Rc key={k} m={m} x0={c} y0={r} x1={c + 1} y1={r + 1} fill={TOT} fo={0.4 * fl} /> : null;
          })}
          {CELLS.map(([c, r], k) => <Rc key={k} m={m} x0={c} y0={r} x1={c + 1} y1={r + 1} fill={FAV} fo={0.5 * F(f, shT(k), 6)} />)}
          <g>
            {[1, 2, 3].map((k) => {
              const a = F(f, at(scene, 0, 0.12 + k * 0.1), 14);
              return (
                <g key={k} stroke={C.ink} strokeWidth={2.5} opacity={0.4 * a}>
                  <line x1={m([k, 0])[0]} y1={m([k, 0])[1]} x2={m([k, 4 * a])[0]} y2={m([k, 4 * a])[1]} />
                  <line x1={m([0, k])[0]} y1={m([0, k])[1]} x2={m([4 * a, k])[0]} y2={m([4 * a, k])[1]} />
                </g>
              );
            })}
          </g>
          {rangeN(16).map((k) => {
            const c = k % 4;
            const r = Math.floor(k / 4);
            const sample = c === 3 && r === 3;
            const o = F(f, flashT(k) + 2, 6) * (sample ? 1 : 1 - labOut);
            return <Lbl key={k} p={m([c + 0.5, r + 0.5])} text="1/16" size={48} color={C.ink} o={o} />;
          })}
        </g>
        {/* L5: a curvy region, finer and finer cuts */}
        <g opacity={disc}>
          <path d={arc} fill={FAV} fillOpacity={0.12} stroke={FAV} strokeWidth={6} strokeLinejoin="round" />
          <path d={DISC[8]} fill={FAV} fillOpacity={0.5 * n8 * (1 - n16)} />
          <path d={DISC[16]} fill={FAV} fillOpacity={0.5 * n16 * (1 - n32)} />
          <path d={DISC[32]} fill={FAV} fillOpacity={0.5 * n32} />
          <GridLines m={m} n={8} x1={4} y1={4} o={0.35 * n8 * (1 - n16)} w={2.5} />
          <GridLines m={m} n={16} x1={4} y1={4} o={0.3 * n16 * (1 - n32)} w={2} />
          <GridLines m={m} n={32} x1={4} y1={4} o={0.28 * n32} w={1.5} />
        </g>
        <GridLines m={m} n={4} x1={4} y1={4} o={0} />
      </Stage>
      {/* counter + rows (L3, L4) */}
      <div style={{ position: 'absolute', left: 900, top: 130, display: 'flex', alignItems: 'center', gap: 24, opacity: F(f, shT(0) - 4, 8) * stair }}>
        <div style={{ width: 120, height: 120, borderRadius: 60, background: FAV, color: '#fff', fontSize: 84, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{counted}</div>
        <div style={{ fontSize: 52, fontWeight: 800, color: FAV }}>shaded cells</div>
      </div>
      <Eq x={900} y={285} start={cue(scene, 2, 'six over sixteen')} out={at(scene, 4, 0.0)} size={88} tex={`P = \\dfrac{${tF('6')}}{${tT('16')}}`} />
      <Eq x={900} y={530} start={at(scene, 3, 0.12)} out={at(scene, 4, 0.0)} size={76} tex={`= \\dfrac{${tF('\\text{shaded area}')}}{${tT('\\text{total area}')}}`} />
      <Tag x={900} y={775} start={at(scene, 3, 0.35)} out={at(scene, 4, 0.0)} color={TOT} size={46}>cell area = 1</Tag>
      <Say x={900} y={200} start={at(scene, 0, 0.3)} out={at(scene, 1, 0.0)} w={900} size={84} weight={900} color={TOT}>16 equal squares</Say>
      <Eq x={900} y={250} start={cue(scene, 1, 'one over sixteen')} out={at(scene, 2, 0.0)} size={110} tex={`\\text{each cell} = \\dfrac{1}{16}`} />
      <Eq x={900} y={330} start={at(scene, 4, 0.06)} out={at(scene, 6, 0.0)} size={120} tex={`${n32 > 0.5 ? '32 \\times 32' : n16 > 0.5 ? '16 \\times 16' : '8 \\times 8'}`} />
      <div style={{ position: 'absolute', left: 900, top: 330, width: 900, background: C.card, borderRadius: 36, padding: '30px 44px', boxShadow: '0 8px 30px rgba(30,40,80,0.08)', fontSize: 80, fontWeight: 900, lineHeight: 1.2, opacity: cardIn, transform: `translateY(${(1 - cardIn) * 20}px)` }}>
        <span style={{ color: TOT }}>Equal pieces,</span>
        <br />
        <span style={{ color: FAV }}>equal chances.</span>
      </div>
    </>
  );
};

// =====================================================================================
export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const U = board(300, 700, 500);
  const X = 0.62;
  const Y = 0.35;
  // violet number line (x) and amber number line (y), 500 px each
  const slide = F(f, at(scene, 0, 0.4), 36);
  const mv = F(f, at(scene, 1, 0.12), 38);
  const lineIn = F(f, at(scene, 0, 0.18), 12);
  const V0: Pt = [900, 330];
  const A0: Pt = [900, 540];
  const vA = (p: number): Pt => [lerp(V0[0], 300, mv) + 500 * p * lerp(1, 1, mv), lerp(V0[1], 700, mv)];
  const aA = (p: number): Pt => [lerp(A0[0] + 500 * p, 300, mv), lerp(A0[1], 700 - 500 * p, mv)];
  const dotV = vA(X * slide);
  const dotA = aA(Y * slide);
  const dartP = U([X, Y]);
  const guide = F(f, at(scene, 1, 0.55), 14);
  const dartT = at(scene, 1, 0.65);
  const sq = F(f, at(scene, 1, 0.1), 16);
  const gridP = F(f, at(scene, 2, 0.05), 30);
  const colT = cue(scene, 2, 'x picks');
  const rowT = cue(scene, 2, 'y picks');
  const col = F(f, colT, 10);
  const row = F(f, rowT, 10);
  const glow = F(f, rowT + 22, 10);
  const all = cue(scene, 3, 'one hundred');
  const flash = ease(f, all, 4) * (1 - ease(f, all + 8, 14));
  const lab = (a: Pt, off: Pt, off2: Pt, t: string, color: string, size = 44) => <Lbl p={[a[0] + lerp(off[0], off2[0], mv), a[1] + lerp(off[1], off2[1], mv)]} text={t} color={color} size={size} o={lineIn} />;
  return (
    <>
      <Stage>
        <Rc m={U} x0={0} y0={0} x1={1} y1={1} fill={TOT} fo={0.08 * sq} stroke={TOT} w={5} o={sq} />
        {gridP > 0 && <GridLines m={U} n={10} x1={1} y1={1} o={0.3} w={2} p={gridP} />}
        <Rc m={U} x0={0.6} y0={0} x1={0.7} y1={1} fill={VIO} fo={0.22 * col} />
        <Rc m={U} x0={0} y0={0.3} x1={1} y1={0.4} fill={AMB} fo={0.25 * row} />
        <Rc m={U} x0={0.6} y0={0.3} x1={0.7} y1={0.4} fill={FAV} fo={0.55 * glow} stroke={FAV} w={5 * glow} o={glow} />
        <Rc m={U} x0={0} y0={0} x1={1} y1={1} fill="#fff" fo={0.35 * flash} />
        {/* the two number lines */}
        <g opacity={lineIn}>
          <line x1={vA(0)[0]} y1={vA(0)[1]} x2={vA(1)[0]} y2={vA(1)[1]} stroke={VIO} strokeWidth={9} strokeLinecap="round" />
          <line x1={aA(0)[0]} y1={aA(0)[1]} x2={aA(1)[0]} y2={aA(1)[1]} stroke={AMB} strokeWidth={9} strokeLinecap="round" />
        </g>
        {lab(vA(0), [0, 44], [0, 44], '0', VIO, 40)}
        {lab(vA(1), [0, 44], [0, 44], '1', VIO, 40)}
        {lab(vA(1), [56, 0], [56, 0], 'x', VIO, 52)}
        {lab(aA(0), [0, 44], [-44, 0], '0', AMB, 40)}
        {lab(aA(1), [0, 44], [-44, 0], '1', AMB, 40)}
        {lab(aA(1), [56, 0], [0, -52], 'y', AMB, 52)}
        <circle cx={dotV[0]} cy={dotV[1]} r={17} fill={VIO} stroke="#fff" strokeWidth={4} opacity={lineIn} />
        <circle cx={dotA[0]} cy={dotA[1]} r={17} fill={AMB} stroke="#fff" strokeWidth={4} opacity={lineIn} />
        <g opacity={guide} strokeWidth={5} strokeDasharray="12 10" strokeLinecap="round">
          <line x1={dartP[0]} y1={700} x2={dartP[0]} y2={dartP[1]} stroke={VIO} />
          <line x1={300} y1={dartP[1]} x2={dartP[0]} y2={dartP[1]} stroke={AMB} />
        </g>
        <Dart p={dartP} t={dartT} s={1.2} />
        <Lbl p={[300 + 125, 700 + 40]} text="1/10" size={0} o={0} />
        {col > 0 && <Lbl p={[U([0.65, 0])[0], 700 + 42]} text="1/10" size={38} color={VIO} o={col} />}
        {row > 0 && <Lbl p={[218, U([0, 0.35])[1]]} text="1/10" size={38} color={AMB} o={row} />}
      </Stage>
      <Ctr cx={dartP[0] + 105} cy={dartP[1] - 50} tex={`(${tX('x')}, ${tY('y')})`} start={dartT + 8} size={52} bg out={at(scene, 2, 0.0)} />
      <Eq x={900} y={250} start={at(scene, 3, 0.08)} size={84} tex={`${tX('\\dfrac{1}{10}')} \\times ${tY('\\dfrac{1}{10}')} = ${tF('\\dfrac{1}{100}')}`} />
      <Tag x={900} y={540} start={cue(scene, 3, 'Two random')} color={FAV} size={48}>2 random numbers = 1 dart at a square</Tag>
      <Chime at={at(scene, 3, 0.98)} />
    </>
  );
};
void Pg;
