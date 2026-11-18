import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { SignOff } from '../../lib/Brand';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chime, Mk, Say, TICK } from './parts';
import {
  AMB, Arcs, At, BraceUnder, ChoiceRow, F, GRN, NEUTRAL, OneChip, PillC, SLATE, Strip, Table, TableLabels, TokLine, VIO,
  lerp, pulse, tl, tn, type TileSpec, type TokC,
} from './strips';

type P = [string, string | undefined, number];
const toks = (f: number, ps: P[]): TokC[] => ps.map(([tex, color, t]) => ({ tex, color, show: F(f, t, 10) }));
const V = (s: string) => `{\\color{#7b61ff}${s}}`;
const A = (s: string) => `{\\color{#f59f0a}${s}}`;
const G = (s: string) => `{\\color{#0cc281}${s}}`;
const R = (s: string) => `{\\color{#ef4343}${s}}`;

/** Odd-sum pieces as numbered bars (neutral), with optional overrides per piece. */
const pieces = (ks: number[], o: (i: number) => Partial<TileSpec> = () => ({}), fs?: number): TileSpec[] => {
  let s = 0;
  return ks.map((k, i) => {
    const sp: TileSpec = { s, len: k, col: SLATE, fillCol: NEUTRAL, text: String(k), fs, ...o(i) };
    s += k;
    return sp;
  });
};

// ===================================================================== ex3
const EX3_CH = ['10', '34', '55', '89', '512'];

export const Ex3: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ks = [3, 1, 5, 1];
  const t0 = [0.55, 0.62, 0.7, 0.78].map((t) => at(scene, 1, t));
  return (
    <>
      <Stage>
        <Strip x={510} y={200} c={90} L={10} tiles={pieces(ks, (i) => ({ t: t0[i], fs: 52 }))} />
        <Strip x={340} y={470} c={90} L={4} o={F(f, at(scene, 2, 0.3), 10)} tiles={pieces([1, 3], (i) => ({ t: at(scene, 2, 0.34 + i * 0.06), fs: 52 }))} />
        <Strip x={1160} y={470} c={90} L={4} o={F(f, at(scene, 2, 0.55), 10)} tiles={pieces([3, 1], (i) => ({ t: at(scene, 2, 0.59 + i * 0.06), fs: 52 }))} />
      </Stage>
      <TokLine cx={960} y={325} size={72} toks={toks(f, [['3 + 1 + 5 + 1 = 10', undefined, at(scene, 1, 0.85)]])} />
      <PillC cx={930} y={485} start={at(scene, 2, 0.8)} color={VIO} size={46}>different</PillC>
      <ChoiceRow x={300} y={690} items={EX3_CH} start={(i) => at(scene, 3, [0.14, 0.3, 0.48, 0.64, 0.82][i])} size={64} />
    </>
  );
};

export const Try3: SceneComponent = ({ scene }) => (
  <>
    <Stage>
      <Strip x={150} y={200} c={90} L={10} tiles={pieces([3, 1, 5, 1], () => ({ fs: 52 }))} />
    </Stage>
    <Say x={150} y={330} w={1150} size={44} start={0}>Ordered sums of odd positive numbers that make 10</Say>
    <ChoiceRow x={150} y={600} items={EX3_CH} start={() => 0} size={60} />
    <Countdown scene={scene} seconds={5} x={1560} y={520} tick={TICK} />
  </>
);

// ===================================================================== ex3-solve
const X3 = 210;
const OMINI = 48;
const oStack = (cnt: number, j: number) => 365 - (cnt - j) * 56;
const Odd: React.FC<{ cell: number; ks: number[]; t: number; red?: number; y?: number }> = ({ cell, ks, t, red, y }) => {
  const len = ks.reduce((a, b) => a + b, 0);
  return (
    <Strip
      x={X3 + cell * 150 + (150 - len * OMINI) / 2}
      y={y ?? 0}
      c={OMINI}
      L={len}
      cells={false}
      tiles={pieces(ks, () => (red ? { col: C.red, dashed: true, fillCol: '#fff', tcol: C.red, t, fs: 34 } : { t, fs: 34 }))}
    />
  );
};

export const Ex3Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  // strip A (lines 1-2)
  const lastA = at(scene, 1, 0.12);
  const slide = F(f, at(scene, 1, 0.4), 16);
  const aO = 1 - F(f, at(scene, 2, 0.0), 10);
  const A0: TileSpec[] = pieces([3, 1, 5, 1], (i) => (i === 3 ? { col: VIO, fillCol: f >= lastA ? 'rgba(123,97,255,0.25)' : NEUTRAL, dx: slide * 150, o: 1 - slide, glow: pulse(f, lastA, at(scene, 1, 0.38)) } : {}), 52);
  // strip B (lines 3-4)
  const tShrink = at(scene, 2, 0.35);
  const tGrow = at(scene, 3, 0.15);
  const sc = 1 - 0.4 * F(f, tShrink, 14) + 0.4 * F(f, tGrow, 14);
  const lastTxt = f >= tGrow + 8 ? '5' : f >= tShrink + 8 ? '3' : '5';
  const B0: TileSpec[] = pieces([1, 3, 1, 5], (i) => (i === 3 ? { col: AMB, fillCol: f >= at(scene, 2, 0.1) ? 'rgba(245,159,10,0.25)' : NEUTRAL, scaleX: sc, text: lastTxt, bright: pulse(f, tShrink - 4, tShrink + 14) + pulse(f, tGrow - 4, tGrow + 14) } : {}), 52);
  const bIn = F(f, at(scene, 2, 0.0), 10) * (1 - F(f, at(scene, 5, 0.0), 10));
  const bFade = 1 - F(f, at(scene, 5, 0.0), 10);
  // table
  const vals = [1, 1, 2, 3, 5, 8, 13, 21, 34, 55];
  const vt: (number | undefined)[] = [at(scene, 5, 0.34), at(scene, 5, 0.9), at(scene, 6, 0.5), at(scene, 7, 0.12), at(scene, 7, 0.2), at(scene, 7, 0.28), at(scene, 7, 0.38), at(scene, 7, 0.5), at(scene, 7, 0.64), at(scene, 7, 0.8)];
  const boom = vt[9]!;
  const tabO = F(f, at(scene, 5, 0.04), 8);
  const g8 = F(f, at(scene, 8, 0.0), 6) * (1 - F(f, at(scene, 9, 0.0), 8));
  const g9 = F(f, at(scene, 9, 0.0), 6);
  return (
    <>
      <div style={{ opacity: aO }}>
        <Stage>
          <Strip x={510} y={200} c={90} L={10} tiles={A0} />
          <BraceUnder x0={510} x1={1320} y={304} o={F(f, at(scene, 1, 0.62), 10)} />
        </Stage>
        <At cx={915} y={348} w={1200} start={at(scene, 1, 0.68)}>
          <span style={{ fontSize: 50, fontWeight: 800 }}>odd sum for 9&nbsp;&nbsp;</span><Tex tex="(n-1)" size={54} color={VIO} />
        </At>
        <PillC cx={960} y={340} start={at(scene, 0, 0.55)} out={at(scene, 1, 0.0)} color={SLATE} size={46}>pieces of odd length</PillC>
      </div>
      <div style={{ opacity: bIn }}>
        <Stage>
          <Strip x={510} y={200} c={90} L={10} tiles={B0} />
          <BraceUnder x0={510} x1={lerp(1410, 1230, F(f, tShrink + 14, 10) * (1 - F(f, tGrow, 6)))} y={304} o={F(f, at(scene, 2, 0.62), 10) * (1 - F(f, tGrow, 8))} />
          <g opacity={F(f, tGrow - 4, 8) * bFade} stroke={AMB} strokeWidth={7} strokeLinecap="round" fill="none">
            <path d="M 1245 312 Q 1320 372 1395 312 M 1372 312 L 1397 312 L 1388 336" />
          </g>
        </Stage>
        <At cx={870} y={348} w={1200} start={at(scene, 2, 0.66)} out={tGrow}>
          <span style={{ fontSize: 50, fontWeight: 800 }}>odd sum for 8&nbsp;&nbsp;</span><Tex tex="(n-2)" size={54} color={AMB} />
        </At>
        <PillC cx={1330} y={120} start={at(scene, 2, 0.82)} out={tGrow} color={GRN} size={42}>still odd</PillC>
        <At cx={1320} y={365} w={300} start={tGrow + 6}><span style={{ fontSize: 60, fontWeight: 900, color: AMB }}>+2</span></At>
        <At cx={960} y={450} w={1500} start={at(scene, 4, 0.02)}>
          <Tex tex={tn('a_n')} size={60} />
          <span style={{ fontSize: 48, fontWeight: 800, marginLeft: 16 }}>= odd sums of n</span>
        </At>
        <TokLine cx={960} y={540} size={92} toks={toks(f, [['a_n', GRN, at(scene, 4, 0.15)], ['=', undefined, at(scene, 4, 0.22)], ['a_{n-1}', VIO, at(scene, 4, 0.3)], ['+', undefined, at(scene, 4, 0.6)], ['a_{n-2}', AMB, at(scene, 4, 0.7)]]).map((t, i) => ({ ...t, color: [GRN, undefined, VIO, undefined, AMB][i] }))} />
      </div>
      {/* table, lines 5-9 */}
      <Stage>
        <Table x0={X3} w={150} yN={420} yA={520} n={10} vals={vals} at={vt} nAt={at(scene, 5, 0.04)} boom={boom} boomIdx={9} ring={{ idx: 8, t: at(scene, 8, 0.82) }} />
        {vt.map((t, i) => (i >= 2 ? <Arcs key={i} x0={X3} w={150} yB={572} dst={i} srcs={[{ i: i - 1, col: VIO }, { i: i - 2, col: AMB }]} t={t! - 6} out={i < 9 ? vt[i + 1] : at(scene, 8, 0.0)} /> : null))}
        <g opacity={F(f, at(scene, 5, 0.2), 8) * (1 - F(f, at(scene, 8, 0.0), 10))}>
          {[['1:', 150, 5, 0.26], ['2:', 450, 5, 0.46], ['3:', 850, 6, 0.1]].map(([t, x, li, fr]) => (
            <text key={t as string} x={x as number} y={702} fontFamily="inherit" fontWeight={800} fontSize={56} fill={SLATE} opacity={F(f, at(scene, li as number, fr as number), 8)}>{t}</text>
          ))}
          <Strip x={215} y={650} c={80} L={1} cells={false} tiles={pieces([1], () => ({ t: at(scene, 5, 0.28), fs: 52 }))} />
          <Strip x={515} y={650} c={80} L={2} cells={false} tiles={pieces([1, 1], () => ({ t: at(scene, 5, 0.5), fs: 52 }))} />
          <Strip x={515} y={740} c={80} L={2} cells={false} tiles={pieces([2], () => ({ col: C.red, dashed: true, fillCol: '#fff', tcol: C.red, t: at(scene, 5, 0.7), fs: 52 }))} />
          <line x1={525} y1={745} x2={665} y2={815} stroke={C.red} strokeWidth={7} strokeLinecap="round" opacity={F(f, at(scene, 5, 0.72), 8)} />
          <Strip x={915} y={650} c={80} L={3} cells={false} tiles={pieces([3], () => ({ t: at(scene, 6, 0.12), fs: 52 }))} />
          <Strip x={915} y={740} c={80} L={3} cells={false} tiles={pieces([1, 1, 1], () => ({ t: at(scene, 6, 0.38), fs: 52 }))} />
        </g>
      </Stage>
      <TableLabels x={130} yN={420} yA={520} start={at(scene, 5, 0.04)} />
      <At cx={1180} y={300} w={1200} start={at(scene, 5, 0.1)}>
        <Tex tex={tn('a_n')} size={60} />
        <span style={{ fontSize: 48, fontWeight: 800, marginLeft: 16 }}>= odd sums of n</span>
      </At>
      <At cx={790} y={765} w={240} start={at(scene, 5, 0.72)} out={at(scene, 8, 0.0)}><span style={{ fontSize: 42, fontWeight: 900, color: C.red }}>not odd</span></At>
      <TokLine cx={1500} y={690} size={64} toks={toks(f, [[V('1'), undefined, at(scene, 6, 0.62)], ['+', undefined, at(scene, 6, 0.68)], [A('1'), undefined, at(scene, 6, 0.72)], ['=', undefined, at(scene, 6, 0.76)], [G('2'), undefined, at(scene, 6, 0.8)], ['\\checkmark', undefined, at(scene, 6, 0.9)]]).map((t, i) => (i === 5 ? { ...t, color: C.green } : t))} out={at(scene, 7, 0.0)} />
      <div style={{ opacity: F(f, boom, 4) }}>
        <OneChip x={1470} y={225} letter="C" label="55" start={boom} state="right" stateAt={boom} size={72} />
      </div>
      <Chime at={at(scene, 7, 0.99)} />
      {/* lines 8-9 wrong choices */}
      <div style={{ opacity: g8 * (1 - g9) }}>
        <OneChip x={140} y={650} letter="D" label="89" start={at(scene, 8, 0.02)} state="grey" />
        <Stage>
          <Strip x={480} y={650} c={84} L={6} cells={false} tiles={[0, 1, 2, 3, 4, 5].map((i) => ({ s: i, len: 1, col: C.red, fillCol: '#fff', text: ['1', '2', '3', '5', '…', '89'][i], fs: 40, t: at(scene, 8, 0.12 + i * 0.06) }))} />
        </Stage>
        <At cx={564 + 42} y={738} w={400} start={at(scene, 8, 0.4)}><span style={{ fontSize: 42, fontWeight: 900, color: C.red }}>2 is not odd</span></At>
        <OneChip x={1180} y={650} letter="B" label="34" start={at(scene, 8, 0.72)} state="grey" />
      </div>
      <At cx={X3 + 8 * 150 + 75} y={588} w={300} start={at(scene, 8, 0.82)} out={at(scene, 9, 0.0)}><span style={{ fontSize: 44, fontWeight: 900, color: AMB }}>n = 9</span></At>
      <div style={{ opacity: g9 }}>
        <OneChip x={200} y={650} letter="E" label="512" start={at(scene, 9, 0.02)} state="grey" tag="2^9" tagAt={at(scene, 9, 0.35)} tag2="even parts too" tag2At={at(scene, 9, 0.42)} />
        <OneChip x={1050} y={650} letter="A" label="10" start={at(scene, 9, 0.62)} state="grey" tag="" tagAt={at(scene, 9, 0.75)} tag2="order ignored" tag2At={at(scene, 9, 0.75)} />
      </div>
    </>
  );
};

// ===================================================================== traps
/** 2-row board of `cols` columns; cells white. */
const Board: React.FC<{ x: number; y: number; c: number; cols: number; o?: number }> = ({ x, y, c, cols, o = 1 }) => (
  <g opacity={o}>
    {[0, 1].flatMap((r) => Array.from({ length: cols }, (_, k) => <rect key={`${r}-${k}`} x={x + k * c} y={y + r * c} width={c} height={c} fill="#fff" stroke={SLATE} strokeWidth={2} />))}
  </g>
);
/** A domino on a board: top-left cell (col, row), w x h cells. */
const Dom: React.FC<{ x: number; y: number; c: number; col: number; row: number; w: number; h: number; color?: string; o?: number; dy?: number }> = ({ x, y, c, col, row, w, h, color = AMB, o = 1, dy = 0 }) =>
  o <= 0 ? null : <rect x={x + col * c + 5} y={y + row * c + 5 + dy} width={w * c - 10} height={h * c - 10} rx={c * 0.14} fill="rgba(245,159,10,0.25)" stroke={color} strokeWidth={Math.max(3, c * 0.05)} opacity={o} />;

type DomSpec = [number, number, number, number]; // col,row,w,h
const Mini: React.FC<{ x: number; y: number; c: number; cols: number; doms: DomSpec[]; o?: number }> = ({ x, y, c, cols, doms, o = 1 }) => (
  <g opacity={o}>
    <Board x={x} y={y} c={c} cols={cols} />
    {doms.map((d, i) => <Dom key={i} x={x} y={y} c={c} col={d[0]} row={d[1]} w={d[2]} h={d[3]} />)}
  </g>
);

export const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t1o = 1 - F(f, at(scene, 3, 0.0), 10);
  const l2 = F(f, at(scene, 1, 0.0), 10);
  const c1o = 1 - F(f, at(scene, 1, 0.0), 10);
  // trap 2 table
  const tt = [at(scene, 3, 0.36), at(scene, 3, 0.44), at(scene, 3, 0.52), at(scene, 3, 0.82)];
  const seven = at(scene, 4, 0.28);
  const vt = [tt[0], tt[1], tt[2], tt[3]];
  const four = f >= seven ? '7' : '8?';
  const arrowO = F(f, at(scene, 3, 0.6), 10) * (1 - F(f, seven, 8));
  const X4 = 660;
  return (
    <>
      <div style={{ opacity: t1o }}>
        <Stage>
          <g opacity={c1o}>
            <Board x={810} y={250} c={100} cols={3} />
          </g>
          {/* ending 1: standing domino */}
          <g opacity={l2}>
            <Board x={150} y={260} c={80} cols={3} o={F(f, at(scene, 1, 0.03), 8)} />
            <Dom x={150} y={260} c={80} col={2} row={0} w={1} h={2} o={F(f, at(scene, 1, 0.2), 8)} dy={-20 * (1 - F(f, at(scene, 1, 0.2), 8))} />
            <Mini x={540} y={270} c={60} cols={2} doms={[[0, 0, 1, 2], [1, 0, 1, 2]]} o={F(f, at(scene, 1, 0.26), 8)} />
            <Mini x={720} y={270} c={60} cols={2} doms={[[0, 0, 2, 1], [0, 1, 2, 1]]} o={F(f, at(scene, 1, 0.3), 8)} />
            {/* ending 2: two lying dominoes */}
            <Board x={1010} y={260} c={80} cols={3} o={F(f, at(scene, 1, 0.36), 8)} />
            <Dom x={1010} y={260} c={80} col={1} row={0} w={2} h={1} o={F(f, at(scene, 1, 0.5), 8)} dy={-20 * (1 - F(f, at(scene, 1, 0.5), 8))} />
            <Dom x={1010} y={260} c={80} col={1} row={1} w={2} h={1} o={F(f, at(scene, 1, 0.55), 8)} dy={-20 * (1 - F(f, at(scene, 1, 0.55), 8))} />
            <g opacity={F(f, at(scene, 1, 0.74), 10)} stroke={AMB} strokeWidth={7} strokeLinecap="round" fill="none">
              <path d="M 1262 268 Q 1292 268 1292 298 L 1292 322 Q 1292 340 1310 340 Q 1292 340 1292 358 L 1292 382 Q 1292 412 1262 412" />
            </g>
            <Mini x={1420} y={270} c={60} cols={1} doms={[[0, 0, 1, 2]]} o={F(f, at(scene, 1, 0.84), 8)} />
          </g>
        </Stage>
        <At cx={410} y={160} w={600} start={at(scene, 1, 0.05)}><span style={{ fontSize: 44, fontWeight: 900, color: SLATE }}>standing end</span></At>
        <At cx={1150} y={160} w={600} start={at(scene, 1, 0.38)}><span style={{ fontSize: 44, fontWeight: 900, color: SLATE }}>lying end</span></At>
        <At cx={900} y={300} w={200} start={at(scene, 1, 0.34)}><Tex tex={tn('2')} size={96} /></At>
        <At cx={1550} y={300} w={200} start={at(scene, 1, 0.92)}><Tex tex={tn('1')} size={96} /></At>
        <At cx={1155} y={430} w={400} start={at(scene, 1, 0.76)}><span style={{ fontSize: 46, fontWeight: 900, color: AMB }}>a pair</span></At>
        <PillC cx={960} y={140} start={at(scene, 0, 0.3)} out={at(scene, 1, 0.0)} color={C.red} size={46}>Trap 1: counting a case twice</PillC>
        {/* line 3 */}
        <TokLine cx={620} y={480} size={80} toks={toks(f, [[R('2'), undefined, at(scene, 2, 0.33)], [R('+'), undefined, at(scene, 2, 0.4)], [R('1'), undefined, at(scene, 2, 0.44)], [R('+'), undefined, at(scene, 2, 0.5)], [R('1'), undefined, at(scene, 2, 0.54)], [R('= 4'), undefined, at(scene, 2, 0.64)]])} />
        <Mk x={920} y={500} ok={false} start={at(scene, 2, 0.72)} />
        <At cx={360} y={590} w={300} start={at(scene, 2, 0.34)}><span style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>standing</span></At>
        <At cx={520} y={590} w={300} start={at(scene, 2, 0.45)}><span style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>top lying</span></At>
        <At cx={715} y={590} w={300} start={at(scene, 2, 0.55)}><span style={{ fontSize: 34, fontWeight: 800, color: C.muted }}>bottom lying</span></At>
        <Stage>
          <Mini x={150} y={670} c={50} cols={3} doms={[[0, 0, 1, 2], [1, 0, 1, 2], [2, 0, 1, 2]]} o={F(f, at(scene, 2, 0.8), 8)} />
          <Mini x={380} y={670} c={50} cols={3} doms={[[0, 0, 1, 2], [1, 0, 2, 1], [1, 1, 2, 1]]} o={F(f, at(scene, 2, 0.84), 8)} />
          <Mini x={610} y={670} c={50} cols={3} doms={[[0, 0, 2, 1], [0, 1, 2, 1], [2, 0, 1, 2]]} o={F(f, at(scene, 2, 0.88), 8)} />
        </Stage>
        <TokLine cx={1250} y={650} size={80} toks={toks(f, [[G('2 + 1 = 3'), undefined, at(scene, 2, 0.93)]])} />
        <Mk x={1520} y={670} ok start={at(scene, 2, 0.96)} />
      </div>
      {/* trap 2 */}
      <PillC cx={960} y={180} start={at(scene, 3, 0.05)} color={C.red} size={46}>Trap 2: guessing a pattern</PillC>
      <Stage>
        <Table x0={X4} w={150} yN={380} yA={480} n={4} vals={[1, 2, 4, four]} at={vt} nAt={at(scene, 3, 0.2)} vcol={(i) => (i === 3 ? (f >= seven ? GRN : C.red) : undefined)} />
        <g opacity={arrowO} stroke={C.red} strokeWidth={8} strokeLinecap="round" fill="none">
          <path d={`M ${X4 + 2 * 150 + 75} 540 Q ${X4 + 3 * 150} 600 ${X4 + 3 * 150 + 75} 540 M ${X4 + 3 * 150 + 55} 556 L ${X4 + 3 * 150 + 75} 538 L ${X4 + 3 * 150 + 90} 560`} />
        </g>
      </Stage>
      <TableLabels x={X4 - 80} yN={380} yA={480} start={at(scene, 3, 0.2)} />
      <At cx={X4 + 2.9 * 150} y={608} w={300} start={at(scene, 3, 0.6)} out={seven}><span style={{ fontSize: 60, fontWeight: 900, color: C.red }}>×2</span></At>
      <TokLine cx={800} y={650} size={72} toks={toks(f, [[V('1'), undefined, at(scene, 4, 0.1)], ['+', undefined, at(scene, 4, 0.16)], [A('2'), undefined, at(scene, 4, 0.2)], ['+', undefined, at(scene, 4, 0.24)], [V('4'), undefined, at(scene, 4, 0.26)], ['=', undefined, at(scene, 4, 0.28)], [G('7'), undefined, at(scene, 4, 0.3)]])} />
      <Mk x={1180} y={662} ok start={at(scene, 4, 0.4)} />
      <PillC cx={1500} y={655} start={at(scene, 4, 0.72)} color={VIO} size={46}>run the rule</PillC>
    </>
  );
};

// ===================================================================== summary
export const Summary: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const rows: [string, number][] = [['SSSS', 0], ['SDS', 1], ['DSS', 2], ['SSD', 3], ['DD', 4]];
  const c = 70;
  const pos: [number, number][] = [[110, 400], [110, 490], [110, 580], [420, 400], [420, 490]];
  const cards: [string, string][] = [['Long tiles: 3 terms', SLATE], ['Red-green: glue a domino', SLATE], ['Odd sums: shrink by 2', SLATE]];
  return (
    <>
      <div style={{ position: 'absolute', left: 60, top: 130, width: 1800, height: 690, background: C.card, borderRadius: 40, boxShadow: '0 8px 30px rgba(30,40,80,0.07)' }} />
      <TokLine cx={960} y={160} size={112} toks={[
        { tex: 'a_n', color: GRN, show: g(0, 0.0) },
        { tex: '=', show: g(0, 0.02) },
        { tex: 'a_{n-1}', color: VIO, show: g(0, 0.04) },
        { tex: '+', show: g(0, 0.3) },
        { tex: 'a_{n-2}', color: AMB, show: g(0, 0.36) },
      ]} />
      <Stage>
        {rows.map(([str, k]) => {
          const tiles = tl(str);
          tiles[tiles.length - 1].glow = 0.7;
          return <Strip key={k} x={pos[k][0]} y={pos[k][1]} c={c} L={4} tiles={tiles} o={g(0, 0.4 + k * 0.05)} />;
        })}
      </Stage>
      <At cx={250} y={335} w={420} start={at(scene, 0, 0.45)}><span style={{ fontSize: 34, fontWeight: 900, color: VIO }}>ends in a square</span></At>
      <At cx={565} y={335} w={420} start={at(scene, 0, 0.5)}><span style={{ fontSize: 34, fontWeight: 900, color: AMB }}>ends in a domino</span></At>
      <Say x={830} y={380} start={at(scene, 0, 0.62)} size={50} w={1050}><span style={{ color: GRN }}>•</span> one term per kind of last tile</Say>
      <Say x={830} y={500} start={at(scene, 1, 0.1)} size={50} w={1050}><span style={{ color: GRN }}>•</span> starting values by hand</Say>
      {cards.map(([t, col], i) => (
        <PillC key={t} cx={[340, 960, 1560][i]} y={705} start={at(scene, 1, 0.45 + i * 0.2)} color={col} size={38}>{t}</PillC>
      ))}
      <SignOff start={at(scene, 2, 0.5)} text="Start small!" />
    </>
  );
};
void [ease, Arcs, BraceUnder];
