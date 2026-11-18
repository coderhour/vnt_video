import { useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { at, type SceneComponent } from '../../lib/Explainer';
import { Stage } from '../../lib/grid';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { Chime, Eq, Say } from './parts';
import {
  AMB, Arcs, At, BraceUnder, Cover, F, Frame, GRN, Glyph, Legend, PillC, RULE, SLATE, Strip, Table, TableLabels, TokLine, VIO,
  lerp, pulse, t1, t2, tl, tn, type TileSpec,
} from './strips';

// ===================================================================== intro
const INTRO_T = ['SDDSSDS', 'DDSDSD', 'SSDSDDS', 'DSSSDDS'];

const Guess: React.FC<{ cx: number; y: number; label: string; t: number; glow?: number; size?: number }> = ({ cx, y, label, t, glow = 0, size = 72 }) => {
  const f = useCurrentFrame();
  const s = pop(f, t);
  if (s <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: cx - 160, width: 320, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${s * (1 + 0.1 * glow)})` }}>
      <div style={{ background: C.card, border: `5px solid ${glow > 0 ? AMB : C.line}`, color: C.ink, borderRadius: 999, padding: '6px 38px', fontSize: size, fontWeight: 900, boxShadow: glow > 0 ? `0 0 ${30 * glow}px rgba(245,159,10,0.6)` : '0 6px 20px rgba(30,40,80,0.08)' }}>{label}</div>
    </div>
  );
};

export const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1, 0);
  const n = Math.max(0, Math.floor((L2 - 12) / 36));
  const i = Math.min(Math.max(0, Math.floor((f - 12) / 36)), n);
  const k = (((i - n + 3) % 4) + 4) % 4;
  const tiles: TileSpec[] = f < 12 ? [] : tl(INTRO_T[k], 0, 12 + i * 36, 3);
  const last = tiles[tiles.length - 1];
  const glow = ease(f, L2 + 6, 8) * (0.65 + 0.35 * Math.sin(((f - L2) / 30) * Math.PI * 2));
  if (last && f >= L2) last.glow = glow;
  return (
    <>
      <Stage>
        <Strip x={360} y={340} c={120} L={10} tiles={tiles} />
        <Legend x={650} y={560} c={70} fs={48} kinds={['S', 'D']} />
      </Stage>
      <Guess cx={560} y={730} label="10?" t={at(scene, 0, 0.68)} />
      <Guess cx={960} y={730} label="100?" t={at(scene, 0, 0.78)} />
      <Guess cx={1360} y={730} label="1000?" t={at(scene, 0, 0.88)} />
      <At cx={960} y={110} start={at(scene, 1, 0.1)} w={1200}>
        <span style={{ fontSize: 120, fontWeight: 900, color: C.ink }}>Recursion</span>
      </At>
      <At cx={1500} y={255} w={500} start={at(scene, 1, 0.45)}>
        <span style={{ fontSize: 60, fontWeight: 900, color: VIO }}>LAST tile?</span>
      </At>
    </>
  );
};

// ===================================================================== says
export const Says: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const p = F(f, at(scene, 0, 0.04), 26);
  const topOut = 1 - F(f, at(scene, 2, 0.0), 10);
  const l2o = F(f, at(scene, 1, 0.1)) * (1 - F(f, at(scene, 2, 0.0), 10));
  const a1 = at(scene, 2, 0.1);
  const a2 = at(scene, 2, 0.56);
  const a3 = at(scene, 2, 0.72);
  return (
    <>
      <Stage>
        <Strip x={lerp(360, 100, p)} y={lerp(340, 175, p)} c={lerp(120, 44, p)} L={10} tiles={tl('DSSSDDS')} o={topOut} />
        <Legend x={lerp(650, 100, p)} y={lerp(560, 255, p)} c={lerp(70, 34, p)} fs={lerp(48, 34, p)} kinds={['S', 'D']} o={topOut} />
        <Strip x={660} y={400} c={100} L={6} o={l2o} />
        <BraceUnder x0={660} x1={1260} y={512} o={F(f, at(scene, 1, 0.55)) * (1 - F(f, at(scene, 2, 0.0), 10))} />
        <Strip x={560} y={300} c={100} L={1} tiles={[{ s: 0, len: 1, col: VIO, t: a1 }]} o={F(f, a1 - 8, 8)} />
        <Strip x={560} y={500} c={100} L={2} tiles={tl('SS', 0, a2, 8)} o={F(f, a2 - 10, 8)} />
        <Strip x={560} y={640} c={100} L={2} tiles={tl('D', 0, a3, 8)} o={F(f, a3 - 10, 8)} />
      </Stage>
      <At cx={960} y={160} w={800} start={at(scene, 0, 0.6)} out={at(scene, 2, 0.0)}>
        <div style={{ background: SLATE, color: '#fff', borderRadius: 999, padding: '8px 36px', fontSize: 46, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14, whiteSpace: 'nowrap' }}>
          big counts <Tex tex="\leftarrow" size={50} color="#fff" /> small counts
        </div>
      </At>
      <At cx={960} y={555} w={500} start={at(scene, 1, 0.6)} out={at(scene, 2, 0.0)}>
        <Tex tex="n" size={72} />
      </At>
      <At cx={960} y={650} w={1600} start={at(scene, 1, 0.12)} out={at(scene, 2, 0.0)}>
        <Tex tex={tn('a_n')} size={90} />
        <span style={{ fontSize: 56, fontWeight: 800, marginLeft: 22 }}>= ways to tile a strip of length n</span>
      </At>
      <Eq x={760} y={315} start={at(scene, 2, 0.34)} tex={tn('a_1 = 1')} size={84} />
      <Eq x={860} y={555} start={at(scene, 2, 0.84)} tex={tn('a_2 = 2')} size={84} />
    </>
  );
};

// ===================================================================== formula
export const Formula: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const g = (i: number, t: number) => F(f, at(scene, i, t), 10);
  const toks = [
    { tex: 'a_n', color: GRN, show: g(0, 0.14) },
    { tex: '=', show: g(0, 0.3) },
    { tex: 'a_{n-1}', color: VIO, show: g(0, 0.4) },
    { tex: '+', show: g(0, 0.62) },
    { tex: 'a_{n-2}', color: AMB, show: g(0, 0.68) },
  ];
  const tr = [
    at(scene, 3, 0.34),
    at(scene, 3, 0.56),
    at(scene, 3, 0.76),
  ];
  const ys = 520;
  const row = [
    { tex: 'a_2', color: VIO, show: g(4, 0.2) },
    { tex: '+', show: g(4, 0.28) },
    { tex: 'a_1', color: AMB, show: g(4, 0.34) },
    { tex: '= 2 + 1', show: g(4, 0.5) },
    { tex: '= 3', color: GRN, show: g(4, 0.7) },
    { tex: '\\checkmark', color: C.green, show: g(4, 0.86) },
  ];
  return (
    <>
      <div style={{ position: 'absolute', left: 430, top: 120, width: 1060, height: 205, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, at(scene, 0, 0.05), 8) }} />
      <TokLine cx={960} y={150} toks={toks} size={112} />
      <PillC cx={960} y={335} start={at(scene, 1, 0.35)} color={VIO} size={46}>
        needs&nbsp;<Tex tex="a_1" size={46} color="#fff" />&nbsp;and&nbsp;<Tex tex="a_2" size={46} color="#fff" />
      </PillC>
      <PillC cx={960} y={425} start={at(scene, 2, 0.2)} color={C.ink} hollow size={46}>
        last tile:&nbsp;<Glyph k="S" />&nbsp;OR&nbsp;<Glyph k="D" />, never both
      </PillC>
      <Stage>
        <Strip x={400} y={520} c={80} L={3} tiles={tl('SSS', 0, tr[0], 6)} o={F(f, tr[0] - 8, 8)} />
        <Strip x={840} y={520} c={80} L={3} tiles={tl('SD', 0, tr[1], 6)} o={F(f, tr[1] - 8, 8)} />
        <Strip x={1280} y={520} c={80} L={3} tiles={tl('DS', 0, tr[2], 6)} o={F(f, tr[2] - 8, 8)} />
      </Stage>
      <PillC cx={960} y={625} start={at(scene, 3, 0.88)} color={GRN} size={56}>3 ways</PillC>
      <TokLine cx={960} y={725} toks={row} size={72} />
    </>
  );
};

// ===================================================================== proof
const COL0 = 800;
const TOP0 = [170, 290, 410, 530, 650];
const ORDER = ['SSSS', 'SSD', 'SDS', 'DSS', 'DD'];
// final slot of each tiling: [x, y]
const SLOT: [number, number][] = [[260, 270], [1100, 270], [260, 390], [260, 510], [1100, 390]];

export const Proof: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const C80 = 80;
  const mv = (k: number) => F(f, at(scene, 1, 0.06) + k * 12, 20);
  const lastGlow = (k: number) => F(f, at(scene, 1, 0.06) + k * 12 + 18, 10);
  const lOut = F(f, at(scene, 4, 0.0), 12);
  const allOut = 1 - F(f, at(scene, 5, 0.0), 12);
  const coverL = [0.12, 0.3, 0.48].map((t) => at(scene, 2, t));
  const coverR = [0.12, 0.34].map((t) => at(scene, 3, t));
  const leftRows = [0, 2, 3];
  const rightRows = [1, 4];
  const sMove = at(scene, 4, 0.3);
  const dMove = at(scene, 4, 0.66);
  const mini = (str: string, x: number, y: number, c: number, tick: number) => (
    <g key={x}>
      <Strip x={x} y={y} c={c} L={str.length === 3 ? 3 : 2} cells={false} tiles={tl(str)} />
      {tick > 0 && (
        <g opacity={tick} transform={`translate(${x + (str === 'SSS' ? 3 : 2) * c + 14} ${y + c / 2})`}>
          <circle r={17} fill={C.green} />
          <path d="M-8 1 L-2 8 L9 -7" stroke="#fff" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
  const tk = (cv: number) => F(f, cv + 6, 8);
  return (
    <>
      <div style={{ opacity: allOut }}>
        <Stage>
          {ORDER.map((str, k) => {
            const td = at(scene, 0, 0.3 + k * 0.1);
            const p = mv(k);
            const x = lerp(COL0, SLOT[k][0], p);
            const y = lerp(TOP0[k], SLOT[k][1], p);
            const tiles = tl(str, 0, td + 10, 6);
            tiles[tiles.length - 1].glow = lastGlow(k);
            return <Strip key={k} x={x} y={y} c={C80} L={4} tiles={tiles} o={F(f, td, 8)} />;
          })}
          {leftRows.map((k, j) => (
            <g key={k}>
              <Frame x={260} y={SLOT[k][1]} c={C80} s={0} n={3} col={GRN} o={F(f, coverL[j] + 10, 8) * (1 - lOut)} />
              <Cover x={260} y={SLOT[k][1]} c={C80} s={3} n={1} col={VIO} t={coverL[j]} out={at(scene, 4, 0.0)} />
            </g>
          ))}
          {rightRows.map((k, j) => (
            <g key={k}>
              <Frame x={1100} y={SLOT[k][1]} c={C80} s={0} n={2} col={GRN} o={F(f, coverR[j] + 10, 8) * (1 - lOut)} />
              <Cover x={1100} y={SLOT[k][1]} c={C80} s={2} n={2} col={AMB} t={coverR[j]} out={at(scene, 4, 0.0)} />
            </g>
          ))}
          {/* reference chips */}
          <g opacity={(F(f, at(scene, 2, 0.02), 10)) * (1 - lOut)}>
            <rect x={80} y={715} width={700} height={100} rx={26} fill={C.card} stroke={C.line} strokeWidth={3} />
            {mini('SSS', 215, 743, 44, tk(coverL[0]))}
            {mini('SD', 390, 743, 44, tk(coverL[1]))}
            {mini('DS', 565, 743, 44, tk(coverL[2]))}
          </g>
          <g opacity={(F(f, at(scene, 3, 0.02), 10)) * (1 - lOut)}>
            <rect x={1120} y={715} width={480} height={100} rx={26} fill={C.card} stroke={C.line} strokeWidth={3} />
            {mini('SS', 1255, 743, 44, tk(coverR[0]))}
            {mini('D', 1430, 743, 44, tk(coverR[1]))}
          </g>
          {/* backwards demo */}
          <Strip x={260} y={670} c={C80} L={4} o={F(f, at(scene, 4, 0.14), 10)} tiles={[{ s: 3, len: 1, col: VIO, dx: (1 - F(f, sMove, 30)) * 120, dy: (1 - F(f, sMove, 30)) * -60, o: F(f, sMove - 10, 8) }]} />
          <Frame x={260} y={670} c={C80} s={0} n={3} col={GRN} o={F(f, at(scene, 4, 0.14), 10)} />
          <Strip x={1100} y={670} c={C80} L={4} o={F(f, at(scene, 4, 0.52), 10)} tiles={[{ s: 2, len: 2, col: AMB, dx: (1 - F(f, dMove, 30)) * 120, dy: (1 - F(f, dMove, 30)) * -60, o: F(f, dMove - 10, 8) }]} />
          <Frame x={1100} y={670} c={C80} s={0} n={2} col={GRN} o={F(f, at(scene, 4, 0.52), 10)} />
          {[420, 1260].map((x, i) => (
            <g key={x} opacity={F(f, at(scene, 4, i ? 0.5 : 0.12), 10)} stroke={i ? AMB : VIO} strokeWidth={7} strokeLinecap="round" fill="none">
              <path d={`M ${x} 598 L ${x} 650 M ${x - 18} 632 L ${x} 652 L ${x + 18} 632`} />
            </g>
          ))}
        </Stage>
        <At cx={960} y={380} w={1400} out={at(scene, 0, 0.3)}><span style={{ fontSize: 110, fontWeight: 900 }}>Why does it work?</span></At>
        <At cx={420} y={165} w={560} start={at(scene, 1, 0.1)} out={at(scene, 4, 0)}>
          <span style={{ fontSize: 50, fontWeight: 900, color: VIO }}>last tile: square</span>
        </At>
        <At cx={1260} y={165} w={560} start={at(scene, 1, 0.1)} out={at(scene, 4, 0)}>
          <span style={{ fontSize: 50, fontWeight: 900, color: AMB }}>last tile: domino</span>
        </At>
        <At cx={420} y={595} w={300} start={at(scene, 1, 0.52)} out={at(scene, 4, 0)}>
          <span style={{ fontSize: 100, fontWeight: 900, color: VIO }}>3</span>
        </At>
        <At cx={1260} y={595} w={300} start={at(scene, 1, 0.88)} out={at(scene, 4, 0)}>
          <span style={{ fontSize: 100, fontWeight: 900, color: AMB }}>2</span>
        </At>
        {[0, 1, 2].map((j) => (
          <Say key={j} x={600} y={SLOT[leftRows[j]][1] + 16} start={coverL[j] + 12} out={at(scene, 4, 0)} size={42} color={GRN} w={420}>= tiling of 3</Say>
        ))}
        {[0, 1].map((j) => (
          <Say key={j} x={1440} y={SLOT[rightRows[j]][1] + 16} start={coverR[j] + 12} out={at(scene, 4, 0)} size={42} color={GRN} w={420}>= tiling of 2</Say>
        ))}
        <At cx={925} y={725} w={300} start={at(scene, 2, 0.8)} out={at(scene, 4, 0)}>
          <Tex tex={tn('a_3 = 3')} size={60} />
        </At>
        <At cx={1735} y={725} w={300} start={at(scene, 3, 0.62)} out={at(scene, 4, 0)}>
          <Tex tex={tn('a_2 = 2')} size={60} />
        </At>
        <At cx={420} y={775} w={600} start={at(scene, 4, 0.2)}>
          <span style={{ fontSize: 44, fontWeight: 800 }}>tiling of 3 +&nbsp;<Glyph k="S" /></span>
        </At>
        <At cx={1260} y={775} w={600} start={at(scene, 4, 0.58)}>
          <span style={{ fontSize: 44, fontWeight: 800 }}>tiling of 2 +&nbsp;<Glyph k="D" /></span>
        </At>
      </div>
      <TokLine cx={960} y={170} size={120} toks={[
        { tex: '5', color: GRN, show: F(f, at(scene, 5, 0.06), 10) },
        { tex: '=', show: F(f, at(scene, 5, 0.17), 10) },
        { tex: '3', color: VIO, show: F(f, at(scene, 5, 0.2), 10) },
        { tex: '+', show: F(f, at(scene, 5, 0.27), 10) },
        { tex: '2', color: AMB, show: F(f, at(scene, 5, 0.3), 10) },
      ]} />
      <div style={{ position: 'absolute', left: 430, top: 370, width: 1060, height: 205, background: C.card, borderRadius: 36, boxShadow: '0 8px 30px rgba(30,40,80,0.08)', opacity: F(f, at(scene, 5, 0.4), 8) }} />
      <TokLine cx={960} y={390} size={108} toks={[
        { tex: 'a_n', color: GRN, show: F(f, at(scene, 5, 0.48), 10) },
        { tex: '=', show: F(f, at(scene, 5, 0.56), 10) },
        { tex: 'a_{n-1}', color: VIO, show: F(f, at(scene, 5, 0.6), 10) },
        { tex: '+', show: F(f, at(scene, 5, 0.76), 10) },
        { tex: 'a_{n-2}', color: AMB, show: F(f, at(scene, 5, 0.8), 10) },
      ]} />
      <At cx={905} y={590} w={500} start={at(scene, 5, 0.64)}>
        <span style={{ fontSize: 46, fontWeight: 900, color: VIO, display: 'flex', alignItems: 'center' }}>ends in&nbsp;<Glyph k="S" /></span>
      </At>
      <At cx={1300} y={590} w={500} start={at(scene, 5, 0.84)}>
        <span style={{ fontSize: 46, fontWeight: 900, color: AMB, display: 'flex', alignItems: 'center' }}>ends in&nbsp;<Glyph k="D" /></span>
      </At>
    </>
  );
};

// ===================================================================== proof2
const VALS = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89];

export const Proof2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const ts = [
    ...[0.38, 0.5, 0.62, 0.74, 0.85, 0.95].map((t) => at(scene, 0, t)),
    ...[0.04, 0.15, 0.26, 0.46].map((t) => at(scene, 1, t)),
  ];
  const boom = at(scene, 1, 0.58);
  return (
    <>
      <Stage>
        <Table x0={210} w={150} yN={380} yA={480} n={10} vals={VALS} at={ts} nAt={at(scene, 0, 0.04)} boom={boom} boomIdx={9} />
        {ts.map((t, i) => (i >= 2 ? <Arcs key={i} x0={210} w={150} yB={530} dst={i} srcs={[{ i: i - 1, col: VIO }, { i: i - 2, col: AMB }]} t={t - 6} out={i < 9 ? ts[i + 1] : at(scene, 2, 0)} /> : null))}
      </Stage>
      <TableLabels x={140} yN={380} yA={480} start={at(scene, 0, 0.04)} />
      <Chime at={at(scene, 1, 0.97)} />
      <At cx={1290} y={690} w={700} start={boom + 4}>
        <div style={{ background: GRN, color: '#fff', borderRadius: 999, padding: '6px 44px', fontSize: 80, fontWeight: 900, boxShadow: '0 14px 36px rgba(12,194,129,0.35)' }}>89 ways</div>
      </At>
      <Guess cx={380} y={700} label="10?" t={at(scene, 1, 0.74)} size={56} />
      <Guess cx={640} y={700} label="100?" t={at(scene, 1, 0.74)} size={56} glow={pulse(f, at(scene, 1, 0.78), at(scene, 2, 0.9))} />
      <Guess cx={930} y={700} label="1000?" t={at(scene, 1, 0.74)} size={56} />
      <At cx={960} y={170} w={1400} start={at(scene, 2, 0.1)}>
        <span style={{ fontSize: 88, fontWeight: 900 }}>Sort by the <span style={{ color: VIO }}>last tile</span>.</span>
      </At>
    </>
  );
};

void [Chime, RULE, Table, t1, t2, ease, fadeUp];
