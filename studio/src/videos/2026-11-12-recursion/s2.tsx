import { useCurrentFrame } from 'remotion';
import { ease } from '../../lib/anim';
import { at, type Scene, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Countdown } from '../../lib/PauseCard';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chime, Mk, Say, TICK } from './parts';
import {
  AMB, Arcs, At, BC, BLU, BraceUnder, ChoiceRow, F, GC, GRN, Legend, OneChip, PillC, RC, SLATE, Strip, Table, TableLabels, TokLine, VIO,
  pulse, t1, t2, t3, tl, tn, type TileSpec, type TokC,
} from './strips';

type P = [string, string | undefined, number]; // tex, colour, show frame
const toks = (f: number, ps: P[]): TokC[] => ps.map(([tex, color, t]) => ({ tex, color, show: F(f, t, 10) }));
const V = (s: string) => `{\\color{#7b61ff}${s}}`;
const A = (s: string) => `{\\color{#f59f0a}${s}}`;
const B = (s: string) => `{\\color{#3c83f6}${s}}`;
const G = (s: string) => `{\\color{#0cc281}${s}}`;

// ===================================================================== ex1
export const Ex1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tS = at(scene, 0, 0.12);
  const tL = at(scene, 0, 0.36);
  const tStrip = at(scene, 0, 0.58);
  return (
    <>
      <Stage>
        <Legend x={403} y={440} c={70} fs={48} kinds={['S', 'D']} o={F(f, tS, 10)} />
        <Legend x={1065} y={440} c={70} fs={48} kinds={['L']} o={F(f, tL, 10)} />
        <Strip x={645} y={200} c={90} L={7} />
      </Stage>
      <At cx={960} y={60} w={1200} out={at(scene, 0, 0.3)}><span style={{ fontSize: 76, fontWeight: 900 }}>Example 1: long tiles</span></At>
      <At cx={1400} y={185} w={200} start={tStrip + 10}>
        <span style={{ fontSize: 110, fontWeight: 900, color: AMB }}>?</span>
      </At>
      <At cx={960} y={620} w={1500} start={at(scene, 0, 0.62)}>
        <span style={{ fontSize: 64, fontWeight: 900 }}>How many ways to tile a strip of 7?</span>
      </At>
    </>
  );
};

// ===================================================================== ex1-solve
const X1 = 435; // table x0
const MINI = 34;
const stackY = (cnt: number, j: number) => 335 - (cnt - j) * 46;
const MiniStack: React.FC<{ cell: number; strs: string[]; ts: number[] }> = ({ cell, strs, ts }) => (
  <>
    {strs.map((s, j) => {
      const len = s.split('').reduce((a, k) => a + (k === 'L' ? 3 : k === 'D' ? 2 : 1), 0);
      return <Strip key={j} x={X1 + cell * 150 + (150 - len * MINI) / 2} y={stackY(strs.length, j)} c={MINI} L={len} cells={false} tiles={tl(s, 0, ts[j], 4)} />;
    })}
  </>
);

export const Ex1Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sOut = 1 - F(f, at(scene, 2, 0.0), 10);
  const tt = [at(scene, 0, 0.42), at(scene, 0, 0.58), at(scene, 0, 0.78)];
  const rows = [200, 330, 460];
  const kinds = ['S', 'D', 'L'];
  const ln = [1, 2, 3];
  const vt = [at(scene, 2, 0.5), at(scene, 2, 0.85), at(scene, 3, 0.9), at(scene, 4, 0.5), at(scene, 4, 0.93), at(scene, 5, 0.45), at(scene, 5, 0.82)];
  const vals = [1, 2, 4, 7, 13, 24, 44];
  const boom = vt[6];
  return (
    <>
      <div style={{ opacity: sOut }}>
        <Stage>
          {rows.map((y, i) => (
            <Strip key={i} x={645} y={y} c={90} L={7} id={`h${i}`} hatch={[0, 7 - ln[i]]} hatchO={F(f, tt[i] + 4, 8)} o={F(f, at(scene, 0, 0.3), 10)} tiles={[{ s: 7 - ln[i], len: ln[i], col: kinds[i] === 'S' ? VIO : kinds[i] === 'D' ? AMB : BLU, t: tt[i], glow: pulse(f, tt[i] + 10, tt[i] + 30) }]} />
          ))}
        </Stage>
        {[1, 2, 3].map((k, i) => (
          <At key={i} cx={645 + ((7 - ln[i]) * 90) / 2} y={rows[i] + 14} w={400} start={at(scene, 1, 0.12 + i * 0.12)}>
            <Tex tex={`n-${k}`} size={54} />
          </At>
        ))}
        <TokLine cx={960} y={625} size={84} toks={toks(f, [
          ['a_n', GRN, at(scene, 1, 0.56)], ['=', undefined, at(scene, 1, 0.6)], ['a_{n-1}', VIO, at(scene, 1, 0.64)], ['+', undefined, at(scene, 1, 0.7)], ['a_{n-2}', AMB, at(scene, 1, 0.74)], ['+', undefined, at(scene, 1, 0.8)], ['a_{n-3}', BLU, at(scene, 1, 0.84)],
        ])} />
      </div>
      <Stage>
        <Table x0={X1} w={150} yN={380} yA={480} n={7} vals={vals} at={vt} nAt={at(scene, 2, 0.04)} boom={boom} boomIdx={6} />
        <Arcs x0={X1} w={150} yB={530} dst={3} srcs={[{ i: 2, col: VIO }, { i: 1, col: AMB }, { i: 0, col: BLU }]} t={vt[3] - 6} out={vt[4]} />
        <Arcs x0={X1} w={150} yB={530} dst={4} srcs={[{ i: 3, col: VIO }, { i: 2, col: AMB }, { i: 1, col: BLU }]} t={vt[4] - 6} out={vt[5]} />
        <Arcs x0={X1} w={150} yB={530} dst={5} srcs={[{ i: 4, col: VIO }, { i: 3, col: AMB }, { i: 2, col: BLU }]} t={vt[5] - 6} out={vt[6]} />
        <Arcs x0={X1} w={150} yB={530} dst={6} srcs={[{ i: 5, col: VIO }, { i: 4, col: AMB }, { i: 3, col: BLU }]} t={vt[6] - 6} out={at(scene, 5, 1.0) + 60} />
        <g opacity={F(f, at(scene, 2, 0.3), 8) * (1 - F(f, at(scene, 4, 0.0), 10))}>
          {[['1:', 150, 2, 0.3], ['2:', 420, 2, 0.6], ['3:', 750, 3, 0.12]].map(([t, x, li, fr]) => (
            <text key={t as string} x={x as number} y={702} fontFamily="inherit" fontWeight={800} fontSize={56} fill={SLATE} opacity={F(f, at(scene, li as number, fr as number), 8)}>{t}</text>
          ))}
          <Strip x={215} y={650} c={80} L={1} cells={false} tiles={tl('S', 0, at(scene, 2, 0.34), 4)} />
          <Strip x={500} y={650} c={80} L={2} cells={false} tiles={tl('SS', 0, at(scene, 2, 0.64), 4)} />
          <Strip x={500} y={740} c={80} L={2} cells={false} tiles={tl('D', 0, at(scene, 2, 0.7), 4)} />
          <Strip x={815} y={650} c={80} L={3} cells={false} tiles={tl('SSS', 0, at(scene, 3, 0.3), 4)} />
          <Strip x={1115} y={650} c={80} L={3} cells={false} tiles={tl('SD', 0, at(scene, 3, 0.5), 4)} />
          <Strip x={815} y={740} c={80} L={3} cells={false} tiles={tl('DS', 0, at(scene, 3, 0.66), 4)} />
          <Strip x={1115} y={740} c={80} L={3} cells={false} tiles={tl('L', 0, at(scene, 3, 0.82), 4)} />
        </g>
      </Stage>
      <At cx={960} y={80} w={1400} out={at(scene, 0, 0.4)}><span style={{ fontSize: 70, fontWeight: 900 }}>Look at the <span style={{ color: VIO }}>last tile</span></span></At>
      <TableLabels x={355} yN={380} yA={480} start={at(scene, 2, 0.04)} />
      <At cx={1290} y={262} w={800} start={at(scene, 2, 0.1)}>
        <Tex tex={tn('a_n')} size={64} />
        <span style={{ fontSize: 50, fontWeight: 800, marginLeft: 16 }}>= tilings with long tiles</span>
      </At>
      <TokLine cx={640} y={680} size={60} out={at(scene, 5, 0.0)} toks={toks(f, [[B('1'), undefined, at(scene, 4, 0.12)], ['+', undefined, at(scene, 4, 0.2)], [A('2'), undefined, at(scene, 4, 0.26)], ['+', undefined, at(scene, 4, 0.33)], [V('4'), undefined, at(scene, 4, 0.38)], ['=', undefined, at(scene, 4, 0.44)], [G('7'), undefined, at(scene, 4, 0.5)]])} />
      <TokLine cx={1290} y={680} size={60} out={at(scene, 5, 0.0)} toks={toks(f, [[B('2'), undefined, at(scene, 4, 0.56)], ['+', undefined, at(scene, 4, 0.62)], [A('4'), undefined, at(scene, 4, 0.68)], ['+', undefined, at(scene, 4, 0.75)], [V('7'), undefined, at(scene, 4, 0.8)], ['=', undefined, at(scene, 4, 0.86)], [G('13'), undefined, at(scene, 4, 0.93)]])} />
      <TokLine cx={640} y={680} size={60} toks={toks(f, [[B('4'), undefined, at(scene, 5, 0.06)], ['+', undefined, at(scene, 5, 0.1)], [A('7'), undefined, at(scene, 5, 0.14)], ['+', undefined, at(scene, 5, 0.19)], [V('13'), undefined, at(scene, 5, 0.23)], ['=', undefined, at(scene, 5, 0.3)], [G('24'), undefined, at(scene, 5, 0.45)]])} out={undefined} />
      <TokLine cx={1290} y={680} size={60} toks={toks(f, [[B('7'), undefined, at(scene, 5, 0.52)], ['+', undefined, at(scene, 5, 0.57)], [A('13'), undefined, at(scene, 5, 0.62)], ['+', undefined, at(scene, 5, 0.69)], [V('24'), undefined, at(scene, 5, 0.73)], ['=', undefined, at(scene, 5, 0.79)], [G('44'), undefined, at(scene, 5, 0.82)]])} />
      <At cx={1500} y={135} w={500} start={boom}>
        <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '6px 40px', fontSize: 76, fontWeight: 900, boxShadow: '0 14px 36px rgba(12,194,129,0.35)' }}>44 ways</div>
      </At>
      <Chime at={at(scene, 5, 0.99)} />
    </>
  );
};

// ===================================================================== ex2 helpers
const LCOL: Record<string, string> = { R: RC, G: GC, B: BC };
export const cellT = (s: number, ch: string, o: { col?: string; t?: number; dy?: number; noStroke?: boolean; fs?: number; glow?: number } = {}): TileSpec => ({
  s, len: 1, col: o.col ?? '#475569', fillCol: LCOL[ch], text: ch, tcol: '#1f2937', t: o.t, dy: o.dy, noStroke: o.noStroke, fs: o.fs ?? 48, glow: o.glow,
});
const word = (str: string, c: number, y: number, x: number, t0: number | undefined, dt = 8, opts: { col?: string; fs?: number } = {}) => (
  <Strip x={x} y={y} c={c} L={str.length} cells={false} tiles={str.split('').map((ch, i) => cellT(i, ch, { t: t0 === undefined ? undefined : t0 + i * dt, col: opts.col, fs: opts.fs }))} />
);
const LetterChip: React.FC<{ ch: string; size?: number }> = ({ ch, size = 64 }) => (
  <span style={{ display: 'inline-flex', width: size, height: size, borderRadius: size * 0.2, background: LCOL[ch], border: '4px solid #475569', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.7, fontWeight: 900, color: '#1f2937', margin: '0 6px' }}>{ch}</span>
);
const RulePill: React.FC<{ cx: number; y: number; start: number }> = ({ cx, y, start }) => (
  <PillC cx={cx} y={y} start={start} color={C.ink} hollow size={46}>
    every&nbsp;<LetterChip ch="R" size={56} />&nbsp;<Tex tex="\rightarrow" size={46} color={C.ink} />&nbsp;<LetterChip ch="G" size={56} />&nbsp;right after it
  </PillC>
);
const RGB: React.FC<{ cx: number; y: number; start: number }> = ({ cx, y, start }) => (
  <At cx={cx} y={y} w={600} start={start}>
    <LetterChip ch="R" size={80} />
    <LetterChip ch="G" size={80} />
    <LetterChip ch="B" size={80} />
  </At>
);

const EX2_CH = ['31', '64', '169', '239', '729'];

export const Ex2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sample = 'GRGBRG';
  const ts = at(scene, 1, 0.78);
  return (
    <>
      <Stage>
        <Strip x={630} y={200} c={110} L={6} tiles={sample.split('').map((ch, i) => cellT(i, ch, { t: ts + i * 7, fs: 55 }))} />
        {word('RG', 80, 565, 625, at(scene, 1, 0.45))}
        {word('RB', 80, 565, 1135, at(scene, 1, 0.6))}
      </Stage>
      <RGB cx={960} y={345} start={at(scene, 0, 0.72)} />
      <RulePill cx={960} y={455} start={at(scene, 1, 0.15)} />
      <Mk x={810} y={580} ok start={at(scene, 1, 0.5)} />
      <Mk x={1320} y={580} ok={false} start={at(scene, 1, 0.64)} />
      <Mk x={1330} y={228} ok start={ts + 6 * 7 + 4} />
      <ChoiceRow x={330} y={700} items={EX2_CH} start={(i) => at(scene, 2, [0.14, 0.3, 0.45, 0.65, 0.85][i])} />
    </>
  );
};

const Pause: React.FC<{ scene: Scene; strip: React.ReactNode; children?: React.ReactNode; choices: string[]; cy?: number }> = ({ scene, strip, children, choices, cy = 520 }) => (
  <>
    {strip}
    {children}
    <ChoiceRow x={150} y={600} items={choices} start={() => 0} size={60} />
    <Countdown scene={scene} seconds={5} x={1560} y={cy} tick={TICK} />
  </>
);

export const Try2: SceneComponent = ({ scene }) => (
  <Pause scene={scene} choices={EX2_CH} strip={<Stage><Strip x={150} y={190} c={100} L={6} /></Stage>}>
    <At cx={450} y={320} w={600} start={0}><LetterChip ch="R" size={80} /><LetterChip ch="G" size={80} /><LetterChip ch="B" size={80} /></At>
    <RulePill cx={640} y={440} start={0} />
  </Pause>
);

// ===================================================================== ex2-solve
export const Ex2Solve: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const sample = 'GRGBRG';
  const gA = at(scene, 1, 0.4);
  const gB = at(scene, 1, 0.7);
  const bump = (t: number) => -16 * pulse(f, t, t + 16);
  const lift = [0, bump(gA), bump(gA), 0, bump(gB), bump(gB)];
  const glued = [false, f >= gA, f >= gA, false, f >= gB, f >= gB];
  const topTiles: TileSpec[] = [
    ...sample.split('').map((ch, i) => cellT(i, ch, { dy: lift[i], noStroke: glued[i], col: VIO, fs: 55 })),
    { s: 1, len: 2, col: AMB, fillCol: 'none', sw: 9, dy: lift[1], o: F(f, gA, 8) },
    { s: 4, len: 2, col: AMB, fillCol: 'none', sw: 9, dy: lift[4], o: F(f, gB, 8) },
  ];
  const topO = (1 - F(f, at(scene, 3, 0.0), 10));
  const sY = [190, 310, 430];
  const t3a = at(scene, 3, 0.25);
  const t3b = at(scene, 3, 0.4);
  const t4 = at(scene, 4, 0.05);
  const fadeS = 1 - F(f, at(scene, 5, 0.0), 10);
  const hs = (t: number) => F(f, t, 8);
  // table
  const vt = [at(scene, 5, 0.42), at(scene, 5, 0.96), at(scene, 6, 0.43), at(scene, 6, 0.9), at(scene, 7, 0.5), at(scene, 7, 0.83)];
  const vals = [2, 5, 12, 29, 70, 169];
  const X2 = 510;
  const mO = 1 - F(f, at(scene, 6, 0.0), 10);
  return (
    <>
      <div style={{ opacity: topO }}>
        <Stage>
          <Strip x={630} y={200} c={110} L={6} tiles={topTiles} />
        </Stage>
      </div>
      <Stage>
        {/* legend (line 2) */}
        <g opacity={F(f, at(scene, 2, 0.3), 10) * topO}>
          <Strip x={300} y={420} c={80} L={1} cells={false} tiles={[cellT(0, 'G', { col: VIO })]} />
          <Strip x={740} y={420} c={80} L={1} cells={false} tiles={[cellT(0, 'B', { col: VIO })]} />
          <Strip x={1170} y={420} c={80} L={2} cells={false} tiles={[{ s: 0, len: 2, col: AMB, fillCol: 'none' }, cellT(0, 'R', { noStroke: true }), cellT(1, 'G', { noStroke: true })]} />
        </g>
      </Stage>
      <Say x={400} y={438} w={400} size={42} start={at(scene, 2, 0.3)} out={at(scene, 3, 0.0)}>green square</Say>
      <Say x={840} y={438} w={400} size={42} start={at(scene, 2, 0.5)} out={at(scene, 3, 0.0)}>blue square</Say>
      <Say x={1360} y={438} w={450} size={42} start={at(scene, 2, 0.7)} out={at(scene, 3, 0.0)}>red-green domino</Say>
      {/* lines 3-4: strips by last tile */}
      <div style={{ opacity: fadeS }}>
        <Stage>
          <Strip x={660} y={sY[0]} c={100} L={6} id="e0" hatch={[0, 5]} hatchO={hs(t3a)} o={F(f, t3a - 10, 8)} tiles={[cellT(5, 'G', { t: t3a, col: VIO })]} />
          <Strip x={660} y={sY[1]} c={100} L={6} id="e1" hatch={[0, 5]} hatchO={hs(t3b)} o={F(f, t3b - 10, 8)} tiles={[cellT(5, 'B', { t: t3b, col: VIO })]} />
          <Strip x={660} y={sY[2]} c={100} L={6} id="e2" hatch={[0, 4]} hatchO={hs(t4)} o={F(f, t4 - 10, 8)} tiles={[{ s: 4, len: 2, col: AMB, fillCol: 'none', t: t4 }, cellT(4, 'R', { t: t4, noStroke: true }), cellT(5, 'G', { t: t4, noStroke: true })]} />
        </Stage>
        <At cx={910} y={sY[0] + 20} w={300} start={at(scene, 3, 0.62)}><Tex tex="n-1" size={50} /></At>
        <At cx={910} y={sY[1] + 20} w={300} start={at(scene, 3, 0.62)}><Tex tex="n-1" size={50} /></At>
        <At cx={860} y={sY[2] + 20} w={300} start={at(scene, 4, 0.25)}><Tex tex="n-2" size={50} /></At>
        <At cx={960} y={548} w={1400} start={at(scene, 4, 0.5)}>
          <Tex tex={tn('a_n')} size={60} />
          <span style={{ fontSize: 48, fontWeight: 800, marginLeft: 16 }}>= colorings of a 1 × n strip</span>
        </At>
        <TokLine cx={960} y={650} size={88} toks={[
          { tex: 'a_n', color: GRN, show: F(f, at(scene, 4, 0.56), 10) },
          { tex: '=', show: F(f, at(scene, 4, 0.62), 10) },
          { tex: '2a_{n-1}', color: VIO, show: F(f, at(scene, 3, 0.7), 10) },
          { tex: '+', show: F(f, at(scene, 4, 0.86), 10) },
          { tex: 'a_{n-2}', color: AMB, show: F(f, at(scene, 4, 0.9), 10) },
        ]} />
      </div>
      {/* lines 5-7: table */}
      <Stage>
        <Table x0={X2} w={150} yN={420} yA={520} n={6} vals={vals} at={vt} nAt={at(scene, 5, 0.04)} boom={vt[5]} boomIdx={5} />
      </Stage>
      <TableLabels x={430} yN={420} yA={520} start={at(scene, 5, 0.04)} />
      <At cx={960} y={140} w={1500} start={at(scene, 5, 0.1)}>
        <Tex tex={tn('a_n')} size={60} />
        <span style={{ fontSize: 48, fontWeight: 800, marginLeft: 16 }}>= colorings of a 1 × n strip</span>
      </At>
      <div style={{ opacity: mO }}>
        <Stage>
          <g opacity={F(f, at(scene, 5, 0.18), 8) * (1 - F(f, at(scene, 5, 0.55), 8))}>{word('G', 70, 235, 760, at(scene, 5, 0.28), 6, { fs: 44 })}{word('B', 70, 235, 870, at(scene, 5, 0.34), 6, { fs: 44 })}</g>
          <g opacity={F(f, at(scene, 5, 0.58), 8) * mO}>
            {word('GG', 70, 235, 400, at(scene, 5, 0.74), 5, { fs: 44 })}
            {word('GB', 70, 235, 590, at(scene, 5, 0.76), 5, { fs: 44 })}
            {word('BG', 70, 235, 780, at(scene, 5, 0.78), 5, { fs: 44 })}
            {word('BB', 70, 235, 970, at(scene, 5, 0.8), 5, { fs: 44 })}
            <Strip x={1160} y={235} c={70} L={2} cells={false} tiles={[{ s: 0, len: 2, col: AMB, fillCol: 'none', t: at(scene, 5, 0.88) }, cellT(0, 'R', { t: at(scene, 5, 0.88), noStroke: true, fs: 44 }), cellT(1, 'G', { t: at(scene, 5, 0.88), noStroke: true, fs: 44 })]} />
          </g>
        </Stage>
      </div>
      <TokLine cx={600} y={680} size={62} toks={toks(f, [[V('2 \\times 5'), undefined, at(scene, 6, 0.1)], ['+', undefined, at(scene, 6, 0.22)], [A('2'), undefined, at(scene, 6, 0.26)], ['=', undefined, at(scene, 6, 0.33)], [G('12'), undefined, at(scene, 6, 0.43)]])} out={at(scene, 7, 0.0)} />
      <TokLine cx={1320} y={680} size={62} toks={toks(f, [[V('2 \\times 12'), undefined, at(scene, 6, 0.52)], ['+', undefined, at(scene, 6, 0.66)], [A('5'), undefined, at(scene, 6, 0.7)], ['=', undefined, at(scene, 6, 0.8)], [G('29'), undefined, at(scene, 6, 0.9)]])} out={at(scene, 7, 0.0)} />
      <TokLine cx={600} y={680} size={62} toks={toks(f, [[V('2 \\times 29'), undefined, at(scene, 7, 0.06)], ['+', undefined, at(scene, 7, 0.2)], [A('12'), undefined, at(scene, 7, 0.26)], ['=', undefined, at(scene, 7, 0.34)], [G('70'), undefined, at(scene, 7, 0.42)]])} out={at(scene, 8, 0.0)} />
      <TokLine cx={1320} y={680} size={62} toks={toks(f, [[V('2 \\times 70'), undefined, at(scene, 7, 0.54)], ['+', undefined, at(scene, 7, 0.64)], [A('29'), undefined, at(scene, 7, 0.7)], ['=', undefined, at(scene, 7, 0.78)], [G('169'), undefined, at(scene, 7, 0.83)]])} out={at(scene, 8, 0.0)} />
      <div style={{ opacity: F(f, vt[5], 4) * 1 }}>
        <OneChip x={1190} y={235} letter="C" label="169" start={vt[5]} state="right" stateAt={vt[5]} size={80} />
      </div>
      <Chime at={at(scene, 7, 0.99)} />
      {/* lines 8-10: wrong choices */}
      <div style={{ opacity: F(f, at(scene, 8, 0.0), 4) * (1 - F(f, at(scene, 9, 0.0), 8)) }}>
      <OneChip x={300} y={640} letter="E" label="729" start={at(scene, 8, 0.02)} state="grey" tag="3^6" tagAt={at(scene, 8, 0.3)} tag2="no rule" tag2At={at(scene, 8, 0.45)} />
      <OneChip x={1000} y={640} letter="B" label="64" start={at(scene, 8, 0.58)} state="grey" tag="2^6" tagAt={at(scene, 8, 0.75)} tag2="only G and B" tag2At={at(scene, 8, 0.85)} />
      </div>
      <div style={{ opacity: F(f, at(scene, 9, 0.0), 6) * (1 - F(f, at(scene, 10, 0.0), 8)) }}>
        <OneChip x={240} y={640} letter="A" label="31" start={at(scene, 9, 0.45)} state="grey" />
        <At cx={1050} y={600} w={800} start={at(scene, 9, 0.05)}>
          <Tex tex="a_{n-1} + a_{n-2}" size={50} />
          <div style={{ position: 'absolute', left: 150, right: 150, top: 36, height: 7, background: C.red, borderRadius: 4, opacity: F(f, at(scene, 9, 0.16), 8) }} />
        </At>
        <Stage>
          <Strip x={580} y={680} c={92} L={6} cells={false} tiles={[0, 1, 2, 3, 4, 5].map((i) => ({ s: i, len: 1, col: C.red, fillCol: '#fff', text: String([2, 5, 7, 12, 19, 31][i]), fs: 48, t: [at(scene, 9, 0.08), at(scene, 9, 0.12), at(scene, 9, 0.24), at(scene, 9, 0.32), at(scene, 9, 0.4), at(scene, 9, 0.5)][i] }))} />
        </Stage>
      </div>
      <div style={{ opacity: F(f, at(scene, 10, 0.0), 4) }}>
      <OneChip x={240} y={640} letter="D" label="239" start={at(scene, 10, 0.02)} state="grey" />
      <Stage>
        <Strip x={640} y={645} c={90} L={4} o={F(f, at(scene, 10, 0.3), 10)} hatch={[0, 3]} tiles={[cellT(3, 'R', { col: C.red, t: at(scene, 10, 0.34), glow: 1 })]} />
      </Stage>
      <Mk x={1030} y={663} ok={false} start={at(scene, 10, 0.55)} />
      <At cx={1330} y={655} w={600} start={at(scene, 10, 0.55)}>
        <span style={{ fontSize: 50, fontWeight: 900, color: C.red }}>no G after it</span>
      </At>
      <TokLine cx={900} y={745} size={50} toks={toks(f, [['169 + 70\\ \\text{(end in red)} = 239', undefined, at(scene, 10, 0.7)]])} />
      </div>
    </>
  );
};
void [BLU, BraceUnder, t1, t2, t3, ease, SLATE, Arcs];
